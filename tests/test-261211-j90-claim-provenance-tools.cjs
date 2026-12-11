#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-j90 (handoff item 4, "claims born unconnected"): tool legs.
 *
 * claim_write takes an optional source_node_id and, through inferSource, finds
 * a source named in source_segment; the meeting tool's file-meeting branch
 * links a claim to the filed meeting artifact. Each reply says the provenance
 * outcome; a claim with no source says provenance none and why.
 *
 * HARNESS. The tests/test-36925-an01.cjs fake-server seam: the real tool
 * handlers are registered on a fake server and called directly. The fixture
 * room is born by the isolated-home helper and the session is bound through the
 * shipped room_bind handler, so writes resolve exactly as in production.
 *
 * Legs:
 *   T1  the 2026-12-11 reproduction: no focus, source_segment carries the
 *       artifact id; the claim links to claim:artifact:<aid>
 *   T2  source_node_id names the filed claim node: linked via source_node_id
 *   T3  source_node_id names an id not in the room: target_found false, plain
 *   T4  no source field: provenance none no_source_named, plain, no edge
 *   T5  meeting file-meeting after artifact_file into meetings: linked
 *   T6  meeting file-meeting with no meeting artifact: Provenance: none
 *   T7  the claim_write and meeting input schemas
 *   T8  claim_write descriptions are ASCII only
 *
 * No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-j90-claim-provenance-tools.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}

function makeFakeServer() {
  const tools = {};
  const configs = {};
  return {
    tools,
    configs,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, config, handler) { tools[name] = handler; configs[name] = config; },
    server: { getClientVersion() { return { name: 'claude-code', version: '2.1.0' }; }, getClientCapabilities() { return {}; } },
  };
}
function rawText(res) {
  return (res && res.content && res.content[0] && res.content[0].text) || '';
}
function parse(res) {
  const text = rawText(res);
  if (!text) return null;
  const marker = text.indexOf('\n\n## Suggested Next');
  try { return JSON.parse(marker === -1 ? text : text.slice(0, marker)); } catch (_e) { return null; }
}

const iso = H.mkIsolatedHome('j90tools');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

async function main() {
  const SLUG = 'j90-tools-room';
  const SESSION = 'sess-j90-tools';
  const room = H.birthFixtureRoom({ iso, slug: SLUG, sessionId: 'j90-birth' });
  check('fixture room born under the isolated rooms home', room && room.ok !== false && fs.existsSync(room.roomDir), JSON.stringify(room && { ok: room.ok, roomDir: room.roomDir }));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;

  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const views = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'views.cjs'));
  const claim = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'claim.cjs'));
  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));

  const server = makeFakeServer();
  const ctx = { fallbackRoomDir: null, surface: 'cli' };
  toolRouter.registerRouterTools(server, path.join(iso.home, 'boot-fallback'), ROOT, { compact: '' }, 'cli');
  views.register(server, ctx);
  claim.register(server, ctx);
  check('room_bind, artifact_file, claim_write, meeting registered', ['room_bind', 'artifact_file', 'claim_write', 'meeting'].every((n) => typeof server.tools[n] === 'function'));

  const bound = parse(await server.tools.room_bind({ room: SLUG }, { sessionId: SESSION }));
  check('room_bind binds the session to the fixture room', !!bound && bound.ok === true && bound.effective === true, JSON.stringify(bound));

  const extra = { sessionId: SESSION };
  const call = async (name, args) => parse(await server.tools[name](args, extra));
  const callRaw = async (name, args) => rawText(await server.tools[name](args, extra));

  function sourcedFrom(claimId) {
    const db = navigation.openRoomDbReadOnlyForCaller(room.roomDir);
    try {
      return db.prepare("SELECT target, properties FROM edges WHERE source = ? AND type = 'SOURCED_FROM' ORDER BY target").all(claimId);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  function claimIdForText(text) {
    const db = navigation.openRoomDbReadOnlyForCaller(room.roomDir);
    try {
      const rows = db.prepare("SELECT id, properties FROM nodes WHERE type = 'claim'").all();
      const hit = rows.find((r) => { try { return JSON.parse(r.properties).text === text; } catch (_e) { return false; } });
      return hit ? hit.id : null;
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }

  // ---- T1 -------------------------------------------------------------------------------------------------------
  const filed = await call('artifact_file', { section: 'opportunity-bank', filename: 'j90-pyramid', content: '---\ntitle: j90 pyramid\n---\n\nAn opportunity pyramid.\n' });
  const filedNodeId = filed && filed.reasoning_node && filed.reasoning_node.node_id;
  const aid = filed && filed.artifact_id;
  check('T1 setup artifact_file gives reasoning_node.node_id claim:artifact:<aid>', !!filedNodeId && filedNodeId === 'claim:artifact:' + aid && /^[0-9a-f]{12}$/.test(String(aid)), JSON.stringify(filed && { aid, filedNodeId }));

  const t1 = await call('claim_write', { knowledge_type: 'assumption', text: 'j90 t1 the budget can be reallocated.', source_segment: 'opportunity-pyramid:' + aid + ':reallocate' });
  check('T1 claim_write ok true', !!t1 && t1.ok === true, JSON.stringify(t1));
  check('T1 anchor_edge unchanged: section_job_unresolved, no_section',
    !!t1 && !!t1.anchor_edge && t1.anchor_edge.ok === false && t1.anchor_edge.reason === 'section_job_unresolved' && t1.anchor_edge.gate_reason === 'no_section',
    JSON.stringify(t1 && t1.anchor_edge));
  check('T1 provenance linked via source_segment_artifact to claim:artifact:<aid>',
    !!t1 && !!t1.provenance && t1.provenance.status === 'linked' && t1.provenance.via === 'source_segment_artifact' && t1.provenance.target_id === filedNodeId,
    JSON.stringify(t1 && t1.provenance));
  const t1rows = t1 && t1.node_id ? sourcedFrom(t1.node_id) : [];
  check('T1 room.db holds exactly 1 SOURCED_FROM row from the claim, to claim:artifact:<aid>', t1rows.length === 1 && t1rows[0].target === filedNodeId, JSON.stringify(t1rows));

  // ---- T2 -------------------------------------------------------------------------------------------------------
  const t2 = await call('claim_write', { knowledge_type: 'fact', text: 'j90 t2 a claim with a named source.', source_segment: 'seg-t2', source_node_id: filedNodeId });
  check('T2 provenance linked via source_node_id, target_found true',
    !!t2 && t2.ok === true && !!t2.provenance && t2.provenance.status === 'linked' && t2.provenance.via === 'source_node_id' && t2.provenance.target_found === true,
    JSON.stringify(t2 && t2.provenance));
  const t2rows = t2 && t2.node_id ? sourcedFrom(t2.node_id) : [];
  check('T2 exactly 1 SOURCED_FROM row from the claim to the named node', t2rows.length === 1 && t2rows[0].target === filedNodeId, JSON.stringify(t2rows));

  // ---- T3 -------------------------------------------------------------------------------------------------------
  const t3 = await call('claim_write', { knowledge_type: 'fact', text: 'j90 t3 a claim whose source is not filed yet.', source_segment: 'seg-t3', source_node_id: 'claim:artifact:000000000000' });
  check('T3 ok true, provenance target_found false, plain is a non-empty string',
    !!t3 && t3.ok === true && !!t3.provenance && t3.provenance.status === 'linked' && t3.provenance.target_found === false
      && typeof t3.provenance.plain === 'string' && t3.provenance.plain.length > 0,
    JSON.stringify(t3 && t3.provenance));

  // ---- T4 -------------------------------------------------------------------------------------------------------
  const t4 = await call('claim_write', { knowledge_type: 'fact', text: 'j90 t4 a claim with no source.' });
  check('T4 ok true, provenance none no_source_named with plain',
    !!t4 && t4.ok === true && !!t4.provenance && t4.provenance.status === 'none' && t4.provenance.reason === 'no_source_named'
      && typeof t4.provenance.plain === 'string' && t4.provenance.plain.length > 0,
    JSON.stringify(t4 && t4.provenance));
  const t4rows = t4 && t4.node_id ? sourcedFrom(t4.node_id) : null;
  check('T4 0 SOURCED_FROM rows from the claim', Array.isArray(t4rows) && t4rows.length === 0, JSON.stringify(t4rows));

  // ---- T5 -------------------------------------------------------------------------------------------------------
  const mtg = await call('artifact_file', { section: 'meetings', filename: 'mtg-j90', content: '---\ntitle: mtg-j90\n---\n\nDana: We closed three pilots.\n' });
  check('T5 setup artifact_file into meetings lands meetings/mtg-j90', !!mtg && mtg.ok === true && !!mtg.graph_index && mtg.graph_index.node_id === 'meetings/mtg-j90', JSON.stringify(mtg && mtg.graph_index));
  const t5Text = 'j90 t5 three pilots closed.';
  const t5 = await callRaw('meeting', { command: 'file-meeting', context: 'Dana: We closed three pilots.', knowledge_type: 'fact', claim_text: t5Text, meeting_id: 'mtg-j90', segment: 3 });
  check('T5 the text holds "Provenance: SOURCED_FROM meetings/mtg-j90"', t5.indexOf('Provenance: SOURCED_FROM meetings/mtg-j90') !== -1, t5.slice(0, 600));
  const t5id = claimIdForText(t5Text);
  const t5rows = t5id ? sourcedFrom(t5id) : [];
  check('T5 exactly 1 SOURCED_FROM row from the claim node to meetings/mtg-j90', t5rows.length === 1 && t5rows[0].target === 'meetings/mtg-j90', JSON.stringify({ t5id, t5rows }));

  // ---- T6 -------------------------------------------------------------------------------------------------------
  const t6Text = 'j90 t6 a meeting claim with no filed meeting.';
  const t6 = await callRaw('meeting', { command: 'file-meeting', context: 'Eli: churn is low.', knowledge_type: 'fact', claim_text: t6Text, meeting_id: 'mtg-none', segment: 1 });
  check('T6 the claim is written and the gate renders', t6.indexOf('**gate_id:**') !== -1 && t6.indexOf('claim written') !== -1, t6.slice(0, 400));
  check('T6 the text holds "Provenance: none (meeting_artifact_not_found)" and the artifact_file step',
    t6.indexOf('Provenance: none (meeting_artifact_not_found)') !== -1 && t6.indexOf('artifact_file (section meetings') !== -1, t6.slice(0, 900));
  const t6id = claimIdForText(t6Text);
  const t6rows = t6id ? sourcedFrom(t6id) : null;
  check('T6 0 SOURCED_FROM rows from that claim', !!t6id && Array.isArray(t6rows) && t6rows.length === 0, JSON.stringify({ t6id, t6rows }));

  // ---- T7 -------------------------------------------------------------------------------------------------------
  const cw = server.configs.claim_write;
  const cwShape = cw && cw.inputSchema && cw.inputSchema.shape;
  check('T7 claim_write inputSchema has source_node_id', !!cwShape && !!cwShape.source_node_id, JSON.stringify(cwShape ? Object.keys(cwShape) : null));
  const optionalOk = !!cw && cw.inputSchema.safeParse({ knowledge_type: 'fact', text: 'x' }).success === true;
  check('T7 source_node_id is optional', optionalOk);
  const longRefused = !!cw && cw.inputSchema.safeParse({ knowledge_type: 'fact', text: 'x', source_node_id: 'y'.repeat(301) }).success === false;
  check('T7 safeParse refuses a 301-character source_node_id', longRefused);
  const mt = server.configs.meeting;
  const mtKeys = mt && mt.inputSchema && mt.inputSchema.shape ? Object.keys(mt.inputSchema.shape).sort() : null;
  const wantMt = ['claim_index', 'claim_text', 'command', 'context', 'knowledge_type', 'meeting_date', 'meeting_id', 'segment', 'speaker'];
  check('T7 meeting inputSchema keys are unchanged', JSON.stringify(mtKeys) === JSON.stringify(wantMt), JSON.stringify(mtKeys));

  // ---- T8 -------------------------------------------------------------------------------------------------------
  const texts = [];
  if (cw) {
    texts.push(cw.description || '');
    if (cwShape) for (const k of Object.keys(cwShape)) texts.push(cwShape[k].description || '');
  }
  const nonAscii = texts.filter((t) => !/^[\x20-\x7e]*$/.test(t) || /[\u2013\u2014]/.test(t));
  check('T8 the claim_write description and field descriptions are ASCII only', texts.length > 1 && nonAscii.length === 0, JSON.stringify(nonAscii));
  check('T8 the claim_write description names the SOURCED_FROM provenance edge', !!cw && /SOURCED_FROM provenance/.test(cw.description || ''));
  const dashHits = H.dashGuard([__filename]);
  check('T8 dash guard: no em or en dash in this test', dashHits.length === 0, dashHits.join(','));
}

main().then(() => {
  restoreEnv();
  iso.cleanup();
  console.log('');
  console.log('PASS=' + passed + ' FAIL=' + failed);
  process.exit(failed === 0 ? 0 : 1);
}).catch((e) => {
  restoreEnv();
  try { iso.cleanup(); } catch (_e) { /* best effort */ }
  console.log('FAIL: test crashed :: ' + String((e && e.stack) || e));
  process.exit(1);
});
