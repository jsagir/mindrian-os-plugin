#!/usr/bin/env node
'use strict';
/*
 * Phase 415 plan 10 (ROOMHUB-16): the context_assemble hub leg.
 *
 * The hub leg puts the room hub (the AGENTS.md generated body, the ONTOLOGY.md section outline and kind presence,
 * the room terms without meanings, the proposed term ids) into the context_assemble reply. With hub auto (the
 * default) the first call of a session sends the full hub and a repeat sends only {fingerprint, unchanged:true}
 * until the fingerprint changes. hub full always sends the body. A successful room_bind clears the session map.
 *
 * Legs:
 *   L1  the first call in a bound room returns hub.agents (holds the AGENTS.md purpose line) and a fingerprint
 *   L2  a repeat in the same session returns exactly {fingerprint, unchanged:true}
 *   L3  hub 'full' returns hub.agents on every call
 *   L4  after room_bind of the same room, the next auto call returns hub.agents again
 *   L5  after a proposed concept is confirmed by a person (navigation.confirmNode), the next auto call is full
 *   L6  a bound room with no AGENTS.md returns hub null and {leg:'hub', reason:'leg_failed', count:null, detail:'missing'}
 *   L7  estimate_only returns hub.agents null and {leg:'hub', reason:'estimate_only', count:null, detail:'body'};
 *       a following auto call still returns the full body
 *   L8  200 concepts: the hub is under 4609 bytes (HUB_LEG_CAP_BYTES 4608 since Phase 416 review round 3) and {leg:'hub', reason:'char_cap', count:>0, detail:'terms'}
 *   L9  a seeded claim text marker never appears in the hub field (the cortex leg returns claim properties by design)
 *   L10 every terms entry has term, aliases, status and no means; proposed_term_ids lists only proposed ids
 *   L11 two sessions keep separate fingerprints
 *   L13 a bias written through navigation.writeBiasNode plus ensureRoomHub gives the full hub with Bias yes in its kinds
 *       (Phase 416 L4: the 416 template has no AGENTS.md bias pointer row; the kinds table of ONTOLOGY.md carries it)
 *   L14 after a term_batch answer confirms 2 terms, the next auto call returns the full hub without their ids (415-17)
 *   L12 _meta.omitted is the last key of _meta in every reply
 *
 * Harness: the in-process fake server (tests/test-36925-rid-binding.cjs), rooms born in one isolated home
 * (tests/helpers/isolated-home-36925.cjs). Records are seeded through insertNode (the 415-16 term writer does not
 * exist yet). The hub state map is reset between cases (R2-m4). Synthetic text only. Hyphens only.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const F = require('./fixtures/415/hub-fixtures.cjs');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + String(detail).slice(0, 600) : '')); }
}

function makeFakeServer() {
  const tools = {};
  return {
    tools,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, _config, handler) { tools[name] = handler; },
    server: { getClientVersion() { return { name: 'claude-code', version: '2.1.0' }; }, getClientCapabilities() { return {}; } },
  };
}
function rawText(res) { return (res && res.content && res.content[0] && res.content[0].text) || ''; }
function parse(res) {
  const text = rawText(res);
  if (!text) return null;
  const marker = text.indexOf('\n\n## Suggested Next');
  try { return JSON.parse(marker === -1 ? text : text.slice(0, marker)); } catch (_e) { return null; }
}

const iso = H.mkIsolatedHome('415-hub-leg');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) SAVED[k] = process.env[k];
const SAVED_CWD = process.cwd();
function restoreEnv() {
  try { process.chdir(SAVED_CWD); } catch (_e) { /* best effort */ }
  for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; }
}

function born(slug) {
  const b = H.birthFixtureRoom({ iso, slug, ventureText: 'A synthetic venture for the 415 hub leg' });
  if (!b || b.ok !== true) throw new Error('birth failed for ' + slug + ': ' + JSON.stringify(b));
  return fs.realpathSync(b.roomDir);
}

function omittedOf(reply) {
  return (reply && reply._meta && Array.isArray(reply._meta.omitted)) ? reply._meta.omitted : [];
}
function hubEntry(reply, reason) {
  return omittedOf(reply).find((e) => e && e.leg === 'hub' && e.reason === reason) || null;
}
function omittedLast(reply) {
  const keys = reply && reply._meta ? Object.keys(reply._meta) : [];
  return keys.length > 0 && keys[keys.length - 1] === 'omitted';
}

async function main() {
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  process.env.HOME = iso.home;
  process.env.USERPROFILE = iso.home;
  process.env.MINDRIAN_ROOMS_HOME = iso.roomsHome;
  delete process.env.CLAUDE_CODE_SESSION_ID;
  delete process.env.MINDRIAN_ACTIVE_SESSION_ID;
  fs.mkdirSync(iso.roomsHome, { recursive: true });
  process.chdir(iso.home);

  let hubState = null;
  try { hubState = require(path.join(ROOT, 'lib', 'mcp', 'hub-leg-state.cjs')); } catch (_e) { hubState = null; }
  check('hub-leg-state module loads with its four exports', !!hubState
    && ['getHubFingerprint', 'setHubFingerprint', 'clearHubFingerprints', '_resetHubLegStateForTest'].every((k) => typeof hubState[k] === 'function'));
  function reset() { if (hubState && typeof hubState._resetHubLegStateForTest === 'function') hubState._resetHubLegStateForTest(); }

  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const nodeInsert = require(path.join(ROOT, 'lib', 'core', 'node-insert.cjs'));
  const roomHub = require(path.join(ROOT, 'lib', 'core', 'room-hub.cjs'));
  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const contextTool = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'context.cjs'));

  const ghost = path.join(iso.home, 'no-such-boot-room');
  const ctx = { fallbackRoomDir: ghost, surface: 'cli' };
  const server = makeFakeServer();
  toolRouter.registerRouterTools(server, ghost, ROOT, { compact: '' }, 'cli');
  contextTool.register(server, ctx);
  check('room_bind and context_assemble registered', typeof server.tools.room_bind === 'function' && typeof server.tools.context_assemble === 'function');

  async function bind(slug, sessionId) {
    return parse(await server.tools.room_bind({ room: slug }, { sessionId }));
  }
  async function ca(args, sessionId) {
    const res = await server.tools.context_assemble(args || {}, { sessionId });
    return { reply: parse(res), text: rawText(res) };
  }

  // ---- room A: hub files written at birth ----------------------------------------------------------------------
  const roomA = born('hub-leg-a');
  const purposeLine = 'Read this first: where to look in this room'; // Phase 416 L4 template
  F.seedConcept(roomA, { id: 'concept:alpha', name: 'alpha term', aliases: ['alpha'], means: 'MEANS-SECRET-ALPHA' });
  F.seedConcept(roomA, { id: 'concept:beta', name: 'beta term', aliases: [], means: 'MEANS-SECRET-BETA', review_status: 'confirmed' });
  F.seedNode(roomA, 'claim:zebra', 'claim', { text: 'ZEBRA-415-MARKER synthetic claim body', knowledge_type: 'fact', section: 'problem-definition' },
    { epistemic_type: 'extracted_fact' });
  roomHub.ensureRoomHub(roomA, { trigger: 'test' });
  const bA = await bind('hub-leg-a', 's-a');
  check('setup: room A bound (effective)', !!bA && bA.ok === true && bA.effective === true, JSON.stringify(bA));

  // L1
  reset();
  const r1 = await ca({}, 's-a');
  const h1 = r1.reply && r1.reply.hub;
  check('L1 first call returns hub.agents with the AGENTS.md purpose line', !!h1 && typeof h1.agents === 'string' && h1.agents.indexOf(purposeLine) !== -1, JSON.stringify(h1));
  check('L1 first call returns a sha256 fingerprint', !!h1 && /^[0-9a-f]{64}$/.test(String(h1.fingerprint)), h1 && h1.fingerprint);
  check('L1 the agents body holds no meta line', !!h1 && typeof h1.agents === 'string' && h1.agents.indexOf('mos:hub:meta') === -1);
  check('L1 ontology_sections are the "## " lines of ONTOLOGY.md', !!h1 && Array.isArray(h1.ontology_sections)
    && h1.ontology_sections.length >= 4 && h1.ontology_sections.every((s) => /^## /.test(s)), JSON.stringify(h1 && h1.ontology_sections));
  check('L1 kinds name Claim with present yes', !!h1 && Array.isArray(h1.kinds)
    && h1.kinds.some((k) => k.kind === 'Claim' && k.present === 'yes'), JSON.stringify(h1 && h1.kinds));
  check('L12 omitted is the last _meta key (L1)', omittedLast(r1.reply), JSON.stringify(r1.reply && Object.keys(r1.reply._meta || {})));

  // L2
  const r2 = await ca({}, 's-a');
  const h2 = r2.reply && r2.reply.hub;
  check('L2 a repeat returns exactly {fingerprint, unchanged:true}', !!h2 && h2.unchanged === true && h2.fingerprint === (h1 && h1.fingerprint)
    && Object.keys(h2).sort().join(',') === 'fingerprint,unchanged', JSON.stringify(h2));
  check('L12 omitted is the last _meta key (L2)', omittedLast(r2.reply));

  // L3
  const r3a = await ca({ hub: 'full' }, 's-a');
  const r3b = await ca({ hub: 'full' }, 's-a');
  check('L3 hub full returns hub.agents on every call', [r3a, r3b].every((r) => r.reply && r.reply.hub && typeof r.reply.hub.agents === 'string'),
    JSON.stringify([r3a.reply && r3a.reply.hub, r3b.reply && r3b.reply.hub]));
  check('L12 omitted is the last _meta key (L3)', omittedLast(r3a.reply) && omittedLast(r3b.reply));

  // L4
  const r4pre = await ca({}, 's-a');
  check('L4 setup: before the bind the auto call is unchanged', !!r4pre.reply && !!r4pre.reply.hub && r4pre.reply.hub.unchanged === true, JSON.stringify(r4pre.reply && r4pre.reply.hub));
  await bind('hub-leg-a', 's-a');
  const r4 = await ca({}, 's-a');
  check('L4 after room_bind the next auto call returns hub.agents again', !!r4.reply && !!r4.reply.hub && typeof r4.reply.hub.agents === 'string', JSON.stringify(r4.reply && r4.reply.hub));

  // L13 (plan 415-14, R-M12; Phase 416 L4): a bias written through the writer, then ensureRoomHub, gives the full hub with Bias yes.
  F.seedNode(roomA, 'decision:l13', 'decision', { text: 'Synthetic decision body for L13' }, { epistemic_type: 'decision' });
  const l13w = F.withDb(roomA, (adb) => navigation.writeBiasNode(adb, {
    name: 'Anchoring on the L13 estimate', text: 'The room may fix on its first estimate.', source: 'owner', concerns: ['decision:l13'],
  }));
  check('L13 setup: the bias write is ok', !!l13w && l13w.ok === true, JSON.stringify(l13w));
  roomHub.ensureRoomHub(roomA, { trigger: 'test' });
  const r13 = await ca({}, 's-a');
  const h13 = r13.reply && r13.reply.hub;
  check('L13 the next auto call returns the full hub', !!h13 && typeof h13.agents === 'string', JSON.stringify(h13));
  check('L13 the hub kinds hold Bias yes', !!h13 && Array.isArray(h13.kinds)
    && h13.kinds.some((k) => k.kind === 'Bias' && k.present === 'yes'), JSON.stringify(h13 && h13.kinds));

  // L10
  const terms = (h1 && h1.terms) || [];
  check('L10 terms carry term, aliases and status', terms.length === 2 && terms.every((t) => typeof t.term === 'string' && Array.isArray(t.aliases) && typeof t.status === 'string'), JSON.stringify(terms));
  check('L10 no term carries a means key', terms.every((t) => !Object.prototype.hasOwnProperty.call(t, 'means')), JSON.stringify(terms));
  check('L10 proposed_term_ids lists only the proposed concept', !!h1 && Array.isArray(h1.proposed_term_ids)
    && h1.proposed_term_ids.join(',') === 'concept:alpha', JSON.stringify(h1 && h1.proposed_term_ids));
  const h1text = JSON.stringify(h1 || null);
  check('L10 no meaning text in the hub field', h1text.indexOf('MEANS-SECRET-ALPHA') === -1 && h1text.indexOf('MEANS-SECRET-BETA') === -1);

  // L9: scoped to the hub field. The cortex leg (legD, Phase 270) returns claim properties by design on the local
  // wire, so the marker is in that leg already; the hub leg must add none (T-415-34).
  const hubTexts = [r1, r2, r3a, r3b, r4].map((r) => JSON.stringify((r.reply && r.reply.hub) || null));
  check('L9 the hub field never holds the claim marker', hubTexts.every((t) => t.indexOf('ZEBRA-415-MARKER') === -1), hubTexts.join('\n'));

  // L5
  const r5pre = await ca({}, 's-a');
  check('L5 setup: before the confirm the auto call is unchanged', !!r5pre.reply && !!r5pre.reply.hub && r5pre.reply.hub.unchanged === true);
  const db = navigation.openRoomDbForCaller(roomA);
  let conf;
  try { conf = navigation.confirmNode(db, 'concept:alpha', 'test-owner', 'L5 confirm'); } finally { navigation.closeRoomDbForCaller(db); }
  check('L5 setup: a person confirmed the concept', !!conf && conf.ok !== false, JSON.stringify(conf));
  const r5 = await ca({}, 's-a');
  const h5 = r5.reply && r5.reply.hub;
  check('L5 after the confirm the next auto call is full with a new fingerprint', !!h5 && typeof h5.agents === 'string' && h5.fingerprint !== (h1 && h1.fingerprint), JSON.stringify(h5));
  check('L5 the confirmed term reads confirmed', !!h5 && Array.isArray(h5.terms) && h5.terms.some((t) => t.term === 'alpha term' && t.status === 'confirmed')
    && Array.isArray(h5.proposed_term_ids) && h5.proposed_term_ids.length === 0, JSON.stringify(h5 && h5.terms));

  // L11
  // Session B binds first: the bind refreshes the hub files (415-08), which after L5 changes the fingerprint.
  const r11b0 = await bind('hub-leg-a', 's-b');
  reset();
  const r11a = await ca({}, 's-a');
  const r11b = await ca({}, 's-b');
  const r11a2 = await ca({}, 's-a');
  check('L11 session A gets the full hub', !!r11a.reply && !!r11a.reply.hub && typeof r11a.reply.hub.agents === 'string');
  check('L11 session B (bound to the same room) gets the full hub after A got it', !!r11b0 && r11b0.effective === true
    && !!r11b.reply && !!r11b.reply.hub && typeof r11b.reply.hub.agents === 'string', JSON.stringify(r11b.reply && r11b.reply.hub));
  check('L11 a call of session B does not clear session A', !!r11a2.reply && !!r11a2.reply.hub && r11a2.reply.hub.unchanged === true, JSON.stringify(r11a2.reply && r11a2.reply.hub));
  await bind('hub-leg-a', 's-b');
  const r11a3 = await ca({}, 's-a');
  check('L11 a rebind of session B does not clear session A', !!r11a3.reply && !!r11a3.reply.hub && r11a3.reply.hub.unchanged === true, JSON.stringify(r11a3.reply && r11a3.reply.hub));

  // L7
  reset();
  const r7 = await ca({ estimate_only: true }, 's-a');
  const h7 = r7.reply && r7.reply.hub;
  check('L7 estimate_only nulls hub.agents and keeps the fingerprint', !!h7 && h7.agents === null && /^[0-9a-f]{64}$/.test(String(h7.fingerprint)), JSON.stringify(h7));
  check('L7 estimate_only names {leg:hub, reason:estimate_only, count:null, detail:body}', (() => {
    const e = hubEntry(r7.reply, 'estimate_only');
    return !!e && e.count === null && e.detail === 'body';
  })(), JSON.stringify(omittedOf(r7.reply)));
  check('L12 omitted is the last _meta key (L7)', omittedLast(r7.reply));
  const r7b = await ca({}, 's-a');
  check('L7 a following auto call still returns the full body', !!r7b.reply && !!r7b.reply.hub && typeof r7b.reply.hub.agents === 'string', JSON.stringify(r7b.reply && r7b.reply.hub));

  // ---- room B: no AGENTS.md -----------------------------------------------------------------------------------
  const roomB = born('hub-leg-b');
  const bB = await bind('hub-leg-b', 's-c');
  check('setup: room B bound (effective)', !!bB && bB.effective === true, JSON.stringify(bB));
  fs.unlinkSync(path.join(roomB, 'AGENTS.md'));
  reset();
  const r6 = await ca({}, 's-c');
  check('L6 a room with no AGENTS.md returns hub null', !!r6.reply && r6.reply.ok === true && r6.reply.hub === null, JSON.stringify(r6.reply && r6.reply.hub));
  check('L6 the omitted entry is {leg:hub, reason:leg_failed, count:null, detail:missing}', (() => {
    const e = hubEntry(r6.reply, 'leg_failed');
    return !!e && e.count === null && e.detail === 'missing';
  })(), JSON.stringify(omittedOf(r6.reply)));
  check('L12 omitted is the last _meta key (L6)', omittedLast(r6.reply));

  // ---- room C: 200 concepts -------------------------------------------------------------------------------------
  const roomC = born('hub-leg-c');
  F.withDb(roomC, (cdb) => {
    for (let i = 0; i < 200; i += 1) {
      const n = String(i).padStart(3, '0');
      nodeInsert.insertNode(cdb, 'concept:many-' + n, 'concept',
        JSON.stringify({ name: 'synthetic term number ' + n, aliases: ['alias ' + n], means: 'synthetic meaning ' + n, kind: 'thing', from: 'owner' }),
        { epistemic_type: 'observation' });
    }
  });
  roomHub.ensureRoomHub(roomC, { trigger: 'test' });
  const bC = await bind('hub-leg-c', 's-d');
  check('setup: room C bound (effective)', !!bC && bC.effective === true, JSON.stringify(bC));
  reset();
  const r8 = await ca({}, 's-d');
  const h8 = r8.reply && r8.reply.hub;
  const h8bytes = h8 ? Buffer.byteLength(JSON.stringify(h8), 'utf8') : -1;
  check('L8 the hub is under 4609 bytes', !!h8 && h8bytes > 0 && h8bytes < 4609, String(h8bytes));
  check('L8 the omitted entry is {leg:hub, reason:char_cap, count:>0, detail:terms}', (() => {
    const e = hubEntry(r8.reply, 'char_cap');
    return !!e && Number.isInteger(e.count) && e.count > 0 && e.detail === 'terms'
      && Array.isArray(h8.terms) && h8.terms.length + e.count === 200;
  })(), JSON.stringify(omittedOf(r8.reply)));
  check('L12 omitted is the last _meta key (L8)', omittedLast(r8.reply));

  // L14 (plan 415-17, design S6): after a term_batch answer confirms 2 terms, the next auto call returns the full
  // hub and proposed_term_ids no longer holds the confirmed ids.
  {
    const gateTool = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'gate.cjs'));
    const gateRender = require(path.join(ROOT, 'lib', 'mcp', 'gate-render.cjs'));
    if (typeof gateRender._resetTermBatchForTest === 'function') gateRender._resetTermBatchForTest();
    if (!server.tools.gate_render) gateTool.register(server, ctx);
    const roomD = born('hub-leg-d');
    const dIds = F.withDb(roomD, (ddb) => ['aspen term', 'basil term', 'clove term'].map((name) => {
      const w = navigation.writeConceptNode(ddb, { name: name, kind: 'thing', from: 'framework_run' });
      if (!w || w.ok !== true) throw new Error('writeConceptNode: ' + JSON.stringify(w));
      return w.node_id;
    }));
    roomHub.ensureRoomHub(roomD, { trigger: 'test' });
    const bD = await bind('hub-leg-d', 's-e');
    check('setup: room D bound (effective)', !!bD && bD.effective === true, JSON.stringify(bD));
    reset();
    const r14a = await ca({}, 's-e');
    const r14b = await ca({}, 's-e');
    check('L14 setup: full then unchanged', !!r14a.reply && !!r14a.reply.hub && typeof r14a.reply.hub.agents === 'string'
      && !!r14b.reply && !!r14b.reply.hub && r14b.reply.hub.unchanged === true, JSON.stringify(r14b.reply && r14b.reply.hub));
    const card = parse(await server.tools.gate_render({ kind: 'term_batch', select_mode: 'multi',
      options: dIds.concat(['none']).map((id) => ({ id: id, label: 'x ' + id })) }, { sessionId: 's-e' }));
    check('L14 term_batch card drawn', !!card && card.ok === true && typeof card.gate_id === 'string', JSON.stringify(card));
    const ans = card && card.gate_id ? parse(await server.tools.gate_answer({ gate_id: card.gate_id, chosen: [dIds[0], dIds[1]], verdict: 'approve' }, { sessionId: 's-e' })) : null;
    check('L14 the answer confirms two terms', !!ans && ans.ok === true, JSON.stringify(ans));
    const r14 = await ca({}, 's-e');
    const h14 = r14.reply && r14.reply.hub;
    check('L14 the next auto call returns the full hub', !!h14 && typeof h14.agents === 'string', JSON.stringify(h14));
    check('L14 proposed_term_ids drops the confirmed ids', !!h14 && Array.isArray(h14.proposed_term_ids)
      && h14.proposed_term_ids.indexOf(dIds[0]) === -1 && h14.proposed_term_ids.indexOf(dIds[1]) === -1
      && h14.proposed_term_ids.indexOf(dIds[2]) !== -1, JSON.stringify(h14 && h14.proposed_term_ids));
  }

  // ---- pure read: the leg never writes the hub ------------------------------------------------------------------
  const ctxSrc = fs.readFileSync(path.join(ROOT, 'lib', 'mcp', 'tools', 'context.cjs'), 'utf8');
  check('the leg is a pure read: context.cjs never calls ensureRoomHub', ctxSrc.indexOf('ensureRoomHub') === -1);
  check('no long dashes in this test and the leg files', H.dashGuard([
    __filename,
    path.join(ROOT, 'lib', 'mcp', 'tools', 'context.cjs'),
    path.join(ROOT, 'lib', 'mcp', 'hub-leg-state.cjs'),
  ].filter((f) => fs.existsSync(f))).length === 0);
}

main()
  .catch((e) => { failed += 1; console.log('FAIL: unexpected throw :: ' + (e && e.stack || e)); })
  .finally(() => {
    restoreEnv();
    console.log('\n' + passed + ' passed, ' + failed + ' failed');
    process.exit(failed === 0 ? 0 : 1);
  });
