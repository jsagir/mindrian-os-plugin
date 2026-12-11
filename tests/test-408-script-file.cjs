#!/usr/bin/env node
'use strict';

/**
 * Phase 408 plan 07: legs for the file subcommand of scripts/opportunity-pyramid-run.cjs.
 * Design docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4, sections 4.3, 5.2,
 * 5.3, 5.4 and 6; tests T2 (script half), T7, T8, T9, T10, T14.
 *
 * K1 to K19: every check runs before any write, and every refusal writes nothing.
 * L1 to L14: the writes (pyramid, candidates, per-category SUPPORTS, marker), the resume path,
 *   the rollback, the receipt, the listing and the harvest.
 *
 * Gates are raised and answered in process on a capture server (the tests/test-407-commit-door.cjs
 * pattern): the room is registered and bound, gate_render records the raise in the room and
 * gate_answer records the answer. Every scenario uses its own fixture room and its own record
 * variant (a topic suffix), so the gate ids never collide in the in-process gate ledger.
 * Hermetic HOME and rooms home; fixture rooms only; no network.
 * Output: one "ok" line per passing leg, one "FAIL" line per failing leg, then passed= failed=.
 * Hyphens only, no em or en dash. CJS.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos408-07-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;

const REPO = path.resolve(__dirname, '..');
const SCRIPT = path.join(REPO, 'scripts', 'opportunity-pyramid-run.cjs');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const gateModule = require(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'));
const graphTools = require(path.join(REPO, 'lib', 'mcp', 'tools', 'graph.cjs'));
const views = require(path.join(REPO, 'lib', 'mcp', 'tools', 'views.cjs'));
const op = require(path.join(REPO, 'lib', 'core', 'opportunity-pyramid.cjs'));
const { buildRoom369, writeRegistry } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));
const { writeSessionBinding } = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));

let script = null;
try {
  script = require(SCRIPT);
} catch (e) {
  console.log('FAIL the script loads: ' + (e && e.message));
  process.exit(1);
}

let passed = 0;
let failed = 0;
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('ok   ' + name);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    console.log('FAIL ' + name);
    console.log('    ' + msg.split('\n').slice(0, 10).join('\n    '));
  }
}

const copy = (x) => JSON.parse(JSON.stringify(x));
const REC3 = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', '408', 'record-3.json'), 'utf8'));
const REC2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', '408', 'record-2.json'), 'utf8'));
const ROOM_SOURCE = 'research/absence-log';

// -- records -------------------------------------------------------------------------
let variantSeq = 0;
function variant(base, mutate) {
  variantSeq += 1;
  const r = copy(base);
  r.topic = base.topic + ' variant ' + variantSeq;
  if (mutate) mutate(r);
  return r;
}
function writeRecord(r) {
  const dir = path.join(TMP, 'records');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'rec-' + variantSeq + '-' + Math.random().toString(16).slice(2, 8) + '.json');
  fs.writeFileSync(f, JSON.stringify(r, null, 2));
  return f;
}

// -- in-process gate tools on a capture server (tests/test-407-commit-door.cjs pattern) --
function makeServer(caps) {
  const captured = new Map();
  const elicitCalls = [];
  const inner = caps && caps.elicitation
    ? {
      getClientCapabilities: function () { return { elicitation: {} }; },
      getClientVersion: function () { return { name: 'Visual Studio Code', version: '1.99.0' }; },
      elicitInput: function (params) {
        elicitCalls.push(params);
        return Promise.resolve({ action: 'accept', content: { choice: 'approve' } });
      },
    }
    : { getClientCapabilities: function () { return {}; } };
  return {
    captured,
    elicitCalls,
    registerTool: function (name, config, handler) { captured.set(name, { config: config || {}, handler }); },
    server: inner,
  };
}
function parse(raw) {
  const text = raw && raw.content && raw.content[0] && raw.content[0].text;
  try { return JSON.parse(text); } catch (_e) { return { _unparsed: String(text).slice(0, 300) }; }
}
function boot(roomDir, caps) {
  const server = makeServer(caps);
  gateModule.register(server, { fallbackRoomDir: roomDir });
  const call = async (tool, input, sid) => {
    const entry = server.captured.get(tool);
    if (!entry) throw new Error('tool not registered: ' + tool);
    return parse(await entry.handler(input, { sessionId: sid }));
  };
  return {
    server,
    render: (input, sid) => call('gate_render', input, sid),
    answer: (gateId, chosen, verdict, sid) => call('gate_answer', { gate_id: gateId, chosen, verdict }, sid),
  };
}

const REGISTRY = {};
function registerRoom(slug, dir) {
  REGISTRY[slug] = { slug, abs_path: dir };
  writeRegistry(process.env.MINDRIAN_ROOMS_HOME, Object.values(REGISTRY), slug);
}
function bindSession(sessionId, slug) {
  writeSessionBinding(sessionId, { bound: [slug], primary: slug, sticky: false }, { home: process.env.MINDRIAN_ROOMS_HOME });
}

let roomSeq = 0;
async function freshRoom(opts) {
  const o = opts || {};
  roomSeq += 1;
  const slug = 'opp-r' + roomSeq;
  const built = buildRoom369({ tmpDir: path.join(TMP, 'rooms', 'r' + roomSeq), slug, variant: 'wide', migrate: true });
  const room = fs.realpathSync(built.roomDir);
  fs.mkdirSync(path.join(room, 'research'), { recursive: true });
  const src = path.join(room, 'research', 'absence-log.md');
  fs.writeFileSync(src, '# Absence log\n\nFixture text: Monday gaps in the crew roster.\n');
  const idx = await views._internal.indexFiledArtifact(room, src);
  assert.ok(idx && idx.ok === true && idx.node_id === ROOM_SOURCE, 'room source indexed: ' + JSON.stringify(idx));
  registerRoom(slug, room);
  const sid = 'sess-408-07-' + roomSeq;
  bindSession(sid, slug);
  return { room, slug, sid, g: boot(room, o.caps) };
}

function withDb(roomDir, fn) {
  const db = roomDbMod.openRoomDb(roomDir);
  try { return fn(db); } finally { roomDbMod.closeRoomDb(db); }
}
function withRo(roomDir, fn) {
  const db = navigation.openRoomDbReadOnlyForCaller(roomDir);
  if (!db) throw new Error('read-only open failed for ' + roomDir);
  try { return fn(db); } finally { navigation.closeRoomDbForCaller(db); }
}

let lastDraw = 0;
async function tick() {
  // Card order is decided by minted_at in ms; make each draw land on a later ms.
  while (Date.now() <= lastDraw + 1) await new Promise((r) => setTimeout(r, 2));
  lastDraw = Date.now();
}
async function draw(ctx, record, card, attempt, override) {
  await tick();
  const built = op.buildCard(record, card, attempt);
  assert.ok(built.ok, 'buildCard ' + card + '/' + attempt + ': ' + JSON.stringify(built));
  const args = Object.assign(copy(built.args), override || {});
  const res = await ctx.g.render(args, ctx.sid);
  assert.equal(res.ok, true, 'gate_render: ' + JSON.stringify(res).slice(0, 300));
  return args.gate_id;
}
async function answer(ctx, gateId, chosen, verdict) {
  const res = await ctx.g.answer(gateId, chosen, verdict, ctx.sid);
  assert.equal(res.ok, true, 'gate_answer: ' + JSON.stringify(res).slice(0, 300));
  return res;
}
function candId(record, n) {
  return op.candidates(record)[n - 1].option_id;
}

// -- snapshots (nothing written) ---------------------------------------------------------
function listTree(dir) {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = path.relative(dir, p);
      if (e.isDirectory()) { out.push(rel + '/'); walk(p); continue; }
      // SQLite keeps room.db-wal and room.db-shm after a read-only connection (it may not delete them); they are
      // journal files of the reader, not room content, so they are left out. The node and edge counts cover room.db.
      if (/room\.db-(wal|shm)$/.test(rel)) continue;
      if (rel.startsWith('.mindrian' + path.sep)) out.push(rel); // db pages: names only
      else out.push(rel + ':' + fs.statSync(p).size);
    }
  })(dir);
  return out.sort();
}
function counts(roomDir) {
  if (!fs.existsSync(path.join(roomDir, '.mindrian', 'room.db'))) return { nodes: null, edges: null };
  return withRo(roomDir, (db) => ({
    nodes: db.prepare('SELECT COUNT(*) AS n FROM nodes').get().n,
    edges: db.prepare('SELECT COUNT(*) AS n FROM edges').get().n,
  }));
}
function snapshot(roomDir) {
  return { tree: listTree(roomDir), counts: counts(roomDir) };
}

const refusalSnaps = []; // { label, before, after }
async function fileRun(ctx, recordFile, gates, deps, label) {
  const args = ['file', '--room', ctx.room, '--record', recordFile];
  for (const g of gates || []) args.push('--gate', g);
  const before = snapshot(ctx.room);
  const res = await script.run(args, deps);
  const after = snapshot(ctx.room);
  if (label && res && res.code !== 0) refusalSnaps.push({ label, before, after });
  return res;
}
function refused(res, reason) {
  assert.equal(res.code, 2, 'exit code: ' + JSON.stringify(res).slice(0, 400));
  assert.equal(res.json.ok, false);
  assert.equal(res.json.subcommand, 'file');
  assert.equal(res.json.reason, reason, 'reason: ' + JSON.stringify(res.json).slice(0, 400));
}
// The gate checks passed: the run reached the writes (task 2) or the task 1 end.
function passedChecks(res) {
  return res.code === 0 || (res.json && res.json.reason === 'not_implemented');
}

// A record-3 flow: card 1 approved with the given ids; card 2 answered when given.
async function approvedFlow(ctx, record, c1Chosen, c2) {
  const g1 = await draw(ctx, record, 1, 1);
  await answer(ctx, g1, c1Chosen, 'approve');
  const gates = [g1];
  if (c2) {
    const g2 = await draw(ctx, record, 2, 1);
    await answer(ctx, g2, c2.chosen, c2.verdict);
    gates.push(g2);
  }
  return gates;
}

async function main() {
  // ------------------------------------------------------------------ K19 first (no room)
  await leg('K19 views.fileArtifact and views.indexFiledArtifact are top-level functions equal to the _internal ones', async () => {
    assert.equal(typeof views.fileArtifact, 'function');
    assert.equal(typeof views.indexFiledArtifact, 'function');
    assert.equal(views.fileArtifact, views._internal.fileArtifact);
    assert.equal(views.indexFiledArtifact, views._internal.indexFiledArtifact);
  });

  await leg('K1 file with no --gate gives gate_required (in process and as a command); a gate id never raised gives gate_required', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const f = writeRecord(r);
    const a = await fileRun(ctx, f, [], undefined, 'K1 no gate');
    refused(a, 'gate_required');
    const child = spawnSync(process.execPath, [SCRIPT, 'file', '--room', ctx.room, '--record', f], { cwd: REPO, encoding: 'utf8', env: process.env });
    assert.equal(child.status, 2, child.stderr);
    assert.equal(child.stderr, '');
    const cj = JSON.parse(child.stdout);
    assert.equal(cj.reason, 'gate_required');
    const b = await fileRun(ctx, f, [op.gateId(op.identity(r).record12, 1, 1)], undefined, 'K1 never raised');
    refused(b, 'gate_required');
  });

  await leg('K2 a raised, unanswered card 1 gives gate_not_answered', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const g1 = await draw(ctx, r, 1, 1);
    refused(await fileRun(ctx, writeRecord(r), [g1], undefined, 'K2'), 'gate_not_answered');
  });

  await leg('K3 a raised card with a gate_closed row gives gate_closed', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const g1 = await draw(ctx, r, 1, 1);
    const w = withDb(ctx.room, (db) => navigation.logMemoryEvent(db, 'mcp_client_event_logged', { label: 'gate_closed', gate_id: g1, dedupe_key: 'gate_closed:' + g1 }));
    assert.equal(w.ok, true);
    refused(await fileRun(ctx, writeRecord(r), [g1], undefined, 'K3'), 'gate_closed');
  });

  await leg('K4 a raised, unanswered card with deps.now 31 minutes after its raise gives gate_expired', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const g1 = await draw(ctx, r, 1, 1);
    refused(await fileRun(ctx, writeRecord(r), [g1], { now: Date.now() + 31 * 60 * 1000 }, 'K4'), 'gate_expired');
  });

  await leg('K5 card 1 answered reject or defer with file-nothing gives gate_not_approved', async () => {
    for (const verdict of ['reject', 'defer']) {
      const ctx = await freshRoom();
      const r = variant(REC3);
      const g1 = await draw(ctx, r, 1, 1);
      await answer(ctx, g1, ['file-nothing'], verdict);
      refused(await fileRun(ctx, writeRecord(r), [g1], undefined, 'K5 ' + verdict), 'gate_not_approved');
    }
  });

  await leg('K6 card 1 answered approve with cand-1 and file-nothing gives gate_mixed_answer', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const g1 = await draw(ctx, r, 1, 1);
    await answer(ctx, g1, [candId(r, 1), 'file-nothing'], 'approve');
    refused(await fileRun(ctx, writeRecord(r), [g1], undefined, 'K6'), 'gate_mixed_answer');
  });

  await leg('K7 a card raised with one changed label, with select_mode single, or with a subject_node_id gives gate_mismatch', async () => {
    const overrides = {
      label: (args) => ({ options: args.options.map((o, i) => (i === 0 ? { id: o.id, label: o.label + ' changed' } : o)) }),
      single: () => ({ select_mode: 'single' }),
      subject: () => ({ subject_node_id: ROOM_SOURCE }),
    };
    for (const [name, mk] of Object.entries(overrides)) {
      const ctx = await freshRoom();
      const r = variant(REC3);
      const base = op.buildCard(r, 1, 1).args;
      const g1 = await draw(ctx, r, 1, 1, mk(base));
      await answer(ctx, g1, [candId(r, 1)], 'approve');
      const g2 = await draw(ctx, r, 2, 1);
      await answer(ctx, g2, ['skip-these'], 'reject');
      refused(await fileRun(ctx, writeRecord(r), [g1, g2], undefined, 'K7 ' + name), 'gate_mismatch');
    }
  });

  await leg('K8 a forged later gate_raised row through the public memory_event tool is refused, and file reads the real raise row', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const g1 = await draw(ctx, r, 1, 1);
    const forged = await withDb(ctx.room, (db) => graphTools.memoryEvent(db, {
      label: 'gate_raised',
      dedupeKey: 'gate_raised:' + g1,
      payload: { gate_id: g1, gate_kind: 'general', select_mode: 'multi', options: [{ id: 'cand-9-00000000', label: 'Forged' }], minted_at: Date.now() + 1000 },
    }));
    assert.equal(forged.ok, false);
    assert.equal(forged.reason, 'reserved_dedupe_key');
    const raised = withRo(ctx.room, (db) => navigation.readRaisedGate(db, g1));
    assert.deepEqual(raised.options.map((o) => o.id), op.buildCard(r, 1, 1).args.options.map((o) => o.id));
    await answer(ctx, g1, [candId(r, 1)], 'approve');
    const g2 = await draw(ctx, r, 2, 1);
    await answer(ctx, g2, ['skip-these'], 'reject');
    const res = await fileRun(ctx, writeRecord(r), [g1, g2]);
    assert.ok(passedChecks(res), 'the checks pass on the real raise row: ' + JSON.stringify(res.json).slice(0, 300));
  });

  await leg('K9 record-3: card 1 approved with cand-1 or with pyramid-only and no card 2 gate gives gate_required (CTO-25)', async () => {
    for (const chosen of [['cand'], ['pyramid-only']]) {
      const ctx = await freshRoom();
      const r = variant(REC3);
      const ids = chosen[0] === 'cand' ? [candId(r, 1)] : chosen;
      const g1 = await draw(ctx, r, 1, 1);
      await answer(ctx, g1, ids, 'approve');
      const res = await fileRun(ctx, writeRecord(r), [g1], undefined, 'K9 ' + ids.join(','));
      refused(res, 'gate_required');
      assert.match(String(res.json.hint), /card 2/);
    }
  });

  await leg('K10 record-2: a card 2 gate id gives gate_mismatch', async () => {
    const ctx = await freshRoom();
    const r = variant(REC2);
    const g1 = await draw(ctx, r, 1, 1);
    await answer(ctx, g1, ['pyramid-only'], 'approve');
    const id2 = op.gateId(op.identity(r).record12, 2, 1);
    refused(await fileRun(ctx, writeRecord(r), [g1, id2], undefined, 'K10'), 'gate_mismatch');
  });

  await leg('K11 an older attempt of card 1, and a card 2 raised before the used card 1, give gate_superseded (CTO-15, CTO-30)', async () => {
    {
      const ctx = await freshRoom();
      const r = variant(REC3);
      const a1 = await draw(ctx, r, 1, 1);
      await answer(ctx, a1, [candId(r, 1)], 'approve');
      await draw(ctx, r, 1, 2);
      const g2 = await draw(ctx, r, 2, 1);
      await answer(ctx, g2, ['skip-these'], 'reject');
      const res = await fileRun(ctx, writeRecord(r), [a1, g2], undefined, 'K11 attempt');
      refused(res, 'gate_superseded');
    }
    {
      const ctx = await freshRoom();
      const r = variant(REC3);
      const g2 = await draw(ctx, r, 2, 1);
      const g1 = await draw(ctx, r, 1, 1);
      await answer(ctx, g1, [candId(r, 1)], 'approve');
      await answer(ctx, g2, [candId(r, 3)], 'approve');
      refused(await fileRun(ctx, writeRecord(r), [g1, g2], undefined, 'K11 order'), 'gate_superseded');
    }
  });

  await leg('K12 a gate id with another record12, and two card 1 gate ids, give gate_mismatch', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const f = writeRecord(r);
    const other = op.gateId('0123456789ab', 1, 1);
    refused(await fileRun(ctx, f, [other], undefined, 'K12 record12'), 'gate_mismatch');
    const rec12 = op.identity(r).record12;
    refused(await fileRun(ctx, f, [op.gateId(rec12, 1, 1), op.gateId(rec12, 1, 2)], undefined, 'K12 two card 1'), 'gate_mismatch');
    refused(await fileRun(ctx, f, ['not-a-gate-id'], undefined, 'K12 not an id'), 'gate_mismatch');
  });

  await leg('K13 a record whose room source has no node gives room_source_unknown', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3, (x) => {
      x.room_sources = [{ node_id: 'research/ghost-notes', label: 'research/ghost-notes.md' }];
      for (const g of x.pyramid.l3) for (const p of g.points) if (p.tag === 'room:' + ROOM_SOURCE) p.tag = 'room:research/ghost-notes';
    });
    assert.equal(op.checkRecord(r).ok, true, JSON.stringify(op.checkRecord(r).failures));
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    const res = await fileRun(ctx, writeRecord(r), gates, undefined, 'K13');
    refused(res, 'room_source_unknown');
  });

  await leg('K14 a pre-created node with the cand-1 node id gives candidate_exists with review_status and lifecycle', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const id = op.identity(r);
    const name = op.candidates(r)[0].name;
    const w = withDb(ctx.room, (db) => navigation.writeOpportunityNode(db, { name, sessionId: id.session_id, lifecycle: 'candidate', epistemic_type: 'hypothesis', section: 'opportunity-bank', extraProps: {} }));
    assert.equal(w.ok, true, JSON.stringify(w));
    assert.equal(w.node_id, navigation.OPPORTUNITY_NODE_ID(id.session_id, name));
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    const res = await fileRun(ctx, writeRecord(r), gates, undefined, 'K14');
    refused(res, 'candidate_exists');
    assert.equal(res.json.node_id, w.node_id);
    assert.equal(res.json.review_status, 'proposed');
    assert.equal(res.json.lifecycle, 'candidate');
  });

  await leg('K15 a file at the target path whose record_sha256 differs gives pyramid_exists', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const id = op.identity(r);
    const target = path.join(ctx.room, id.rel_path);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, '---\nrecord_sha256: ' + '0'.repeat(64) + '\n---\n# Opportunity pyramid: other\n');
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    refused(await fileRun(ctx, writeRecord(r), gates, undefined, 'K15'), 'pyramid_exists');
  });

  await leg('K16 a record that fails checkRecord gives check_failed; a room with no room.db gives room_db_open_failed', async () => {
    const ctx = await freshRoom();
    const bad = variant(REC3, (x) => { x.pyramid.l3[1].points[0].text = 'You should lock the run plan later in the week'; });
    const res = await fileRun(ctx, writeRecord(bad), ['x'], undefined, 'K16 check');
    refused(res, 'check_failed');
    assert.ok(Array.isArray(res.json.failures) && res.json.failures.some((f) => f.rule === 2));
    const bare = path.join(TMP, 'bare-room-' + roomSeq);
    fs.mkdirSync(bare, { recursive: true });
    const r = variant(REC3);
    const res2 = await fileRun({ room: bare }, writeRecord(r), [op.gateId(op.identity(r).record12, 1, 1)], undefined, 'K16 no db');
    refused(res2, 'room_db_open_failed');
    assert.equal(fs.existsSync(path.join(bare, '.mindrian')), false);
    const res3 = await script.run(['file', '--room', path.join(TMP, 'no-such-room'), '--record', writeRecord(r), '--gate', 'x']);
    refused(res3, 'room_not_found');
  });

  await leg('K17 gate_render of the card 1 arguments never calls elicitInput on a client that declares elicitation (CTO-32)', async () => {
    const ctx = await freshRoom({ caps: { elicitation: true } });
    const r = variant(REC3);
    const g1 = await draw(ctx, r, 1, 1);
    assert.equal(ctx.g.server.elicitCalls.length, 0);
    const state = withRo(ctx.room, (db) => navigation.readGateState(db, g1));
    assert.equal(state.state, 'open');
  });

  await leg('K18 after every refusal of K1 to K16 the room file list, the node count and the edge count are unchanged', async () => {
    assert.ok(refusalSnaps.length >= 18, 'refusals recorded: ' + refusalSnaps.length);
    const changed = refusalSnaps.filter((s) => JSON.stringify(s.before) !== JSON.stringify(s.after)).map((s) => s.label + JSON.stringify({ c: [s.before.counts, s.after.counts], b: s.before.tree.filter((x) => !s.after.tree.includes(x)), a: s.after.tree.filter((x) => !s.before.tree.includes(x)) }));
    assert.deepEqual(changed, []);
  });

  // ================================================================== L legs: the writes
  const { computeArtifactId } = require(path.join(REPO, 'lib', 'core', 'artifact-id.cjs'));
  const { getArtifactId } = require(path.join(REPO, 'lib', 'core', 'content-artifacts.cjs'));
  const oppOps = require(path.join(REPO, 'lib', 'core', 'opportunity-ops.cjs'));
  const harvest = require(path.join(REPO, 'lib', 'core', 'eureka', 'opportunity-harvest.cjs'));

  function nodeOf(room, id) {
    return withRo(room, (db) => {
      const row = db.prepare('SELECT id, type, review_status, properties FROM nodes WHERE id = ?').get(id);
      if (!row) return null;
      let props = {};
      try { props = JSON.parse(row.properties || '{}'); } catch (_e) { props = {}; }
      return { id: row.id, type: row.type, review_status: row.review_status, props };
    });
  }
  function edgesFrom(room, id) {
    return withRo(room, (db) => db.prepare('SELECT source, target, type, review_status FROM edges WHERE source = ? ORDER BY type, target').all(id)
      .map((e) => ({ source: e.source, target: e.target, type: e.type, review_status: e.review_status })));
  }
  function oppIds(room) {
    return withRo(room, (db) => db.prepare("SELECT id FROM nodes WHERE type = 'opportunity' ORDER BY id").all().map((r) => r.id));
  }
  function markerOf(room, sha) {
    return withRo(room, (db) => navigation.readDoorEvent(db, 'mcp_client_event_logged', 'opportunity_pyramid_filed:' + sha));
  }
  function expectedArtifactId(room, r) {
    const id = op.identity(r);
    return computeArtifactId(room, id.slug, id.h1.replace(/^# /, ''), r.created);
  }
  function claimIdOf(room, r) {
    return navigation.REASONING_NODE_ID('claim:artifact', expectedArtifactId(room, r));
  }
  function candNodeId(r, n) {
    return navigation.OPPORTUNITY_NODE_ID(op.identity(r).session_id, op.candidates(r)[n - 1].name);
  }
  function ok0(res) {
    assert.equal(res.code, 0, 'exit code: ' + JSON.stringify(res.json).slice(0, 600));
    assert.equal(res.json.ok, true);
    assert.equal(res.json.subcommand, 'file');
  }
  const failSupports = (db, e) => (e.edge_type === 'SUPPORTS' ? { ok: false, reason: 'injected_edge_failure' } : navigation.writeEdge(db, e));

  // L1 shared state for L11, L12 and L13.
  const L1 = {};
  await leg('L1 record-3, card 1 [cand-1, pyramid-only], card 2 [cand-3]: the pyramid, its nodes, two candidates with per-category SUPPORTS, the marker (T8)', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const id = op.identity(r);
    L1.bankBefore = oppOps.computeOpportunityBankState(ctx.room);
    L1.listBefore = oppOps.listOpportunities(ctx.room);
    const gates = await approvedFlow(ctx, r, [candId(r, 1), 'pyramid-only'], { chosen: [candId(r, 3)], verdict: 'approve' });
    const f = writeRecord(r);
    const res = await fileRun(ctx, f, gates);
    ok0(res);
    Object.assign(L1, { ctx, r, f, gates, res });
    const abs = path.join(ctx.room, id.rel_path);
    assert.ok(fs.existsSync(abs), 'pyramid at ' + id.rel_path);
    const text = fs.readFileSync(abs, 'utf8');
    const artifactId = expectedArtifactId(ctx.room, r);
    assert.match(text, new RegExp('^---\\nartifact_id: ' + artifactId + '\\n'));
    assert.ok(text.indexOf('record_sha256: ' + id.record_sha256) !== -1);
    const claimId = navigation.REASONING_NODE_ID('claim:artifact', artifactId);
    const claim = nodeOf(ctx.room, claimId);
    assert.ok(claim, 'claim node ' + claimId);
    assert.equal(claim.props.epistemic_type, 'hypothesis');
    const claimEdges = edgesFrom(ctx.room, claimId).filter((e) => e.type === 'SOURCED_FROM').map((e) => e.target);
    assert.ok(claimEdges.includes(ROOM_SOURCE), 'claim SOURCED_FROM the room source: ' + JSON.stringify(claimEdges));
    const artifactNodeId = getArtifactId(abs, ctx.room);
    assert.equal(artifactNodeId, 'opportunity-bank/' + id.slug + '/' + id.slug);
    assert.ok(nodeOf(ctx.room, artifactNodeId), 'Artifact node ' + artifactNodeId);
    const want = { 1: [ROOM_SOURCE], 3: [] };
    for (const n of [1, 3]) {
      const node = nodeOf(ctx.room, candNodeId(r, n));
      assert.ok(node, 'cand-' + n + ' node');
      assert.equal(node.type, 'opportunity');
      assert.equal(node.review_status, 'proposed');
      assert.equal(node.props.lifecycle, 'candidate');
      assert.equal(node.props.epistemic_type, 'hypothesis');
      for (const k of ['pipeline', 'run_id', 'pyramid_artifact_id', 'record_sha256', 'mece_category', 'evidence_ids', 'engine_mode', 'posture', 'isolation', 'gate_answered_via']) {
        assert.ok(Object.prototype.hasOwnProperty.call(node.props, k), 'cand-' + n + ' holds ' + k);
      }
      assert.equal(Object.prototype.hasOwnProperty.call(node.props, 'artifact_id'), false, 'no artifact_id key');
      assert.equal(node.props.pipeline, 'structure-argument');
      assert.equal(node.props.run_id, 'opp-pyramid-' + id.record12);
      assert.equal(node.props.pyramid_artifact_id, artifactId);
      assert.equal(node.props.record_sha256, id.record_sha256);
      assert.equal(node.props.mece_category, op.candidates(r)[n - 1].category);
      assert.equal(node.props.engine_mode, 'navigator');
      assert.equal(node.props.posture, 'hypothesis');
      assert.equal(node.props.isolation, r.transparency.isolation);
      assert.equal(node.props.gate_answered_via, 'mcp_relayed');
      assert.deepEqual(node.props.evidence_ids, want[n]);
      const edges = edgesFrom(ctx.room, node.id);
      const derived = edges.filter((e) => e.type === 'DERIVED_FROM');
      const supports = edges.filter((e) => e.type === 'SUPPORTS');
      assert.deepEqual(derived.map((e) => e.target), [claimId]);
      assert.deepEqual(supports.map((e) => e.target), want[n]);
      assert.ok(edges.every((e) => e.review_status === 'proposed'), 'every candidate edge proposed: ' + JSON.stringify(edges));
    }
    assert.equal(nodeOf(ctx.room, candNodeId(r, 2)), null, 'cand-2 has no node');
    assert.deepEqual(oppIds(ctx.room), [candNodeId(r, 1), candNodeId(r, 3)].sort());
    const marker = markerOf(ctx.room, id.record_sha256);
    assert.ok(marker, 'marker row');
    assert.equal(marker.label, 'opportunity_pyramid_filed');
  });

  await leg('L13 the receipt: artifact path and id, candidates read back, edges, gates with answered_via, resumed false', async () => {
    const { ctx, r, gates, res } = L1;
    assert.ok(res, 'L1 ran');
    const j = res.json;
    const id = op.identity(r);
    assert.equal(j.resumed, false);
    assert.equal(j.record_sha256, id.record_sha256);
    assert.equal(j.pyramid.rel_path, id.rel_path);
    assert.equal(j.pyramid.artifact_id, expectedArtifactId(ctx.room, r));
    assert.equal(j.pyramid.claim_node_id, claimIdOf(ctx.room, r));
    assert.equal(j.pyramid.artifact_node_id, 'opportunity-bank/' + id.slug + '/' + id.slug);
    assert.deepEqual(j.candidates.map((c) => [c.node_id, c.option_id, c.review_status, c.lifecycle]),
      [[candNodeId(r, 1), candId(r, 1), 'proposed', 'candidate'], [candNodeId(r, 3), candId(r, 3), 'proposed', 'candidate']]);
    const edgeKeys = j.edges.map((e) => e.source_id + ' ' + e.edge_type + ' ' + e.target_id + ' ' + e.review_status).sort();
    assert.deepEqual(edgeKeys, [
      candNodeId(r, 1) + ' DERIVED_FROM ' + claimIdOf(ctx.room, r) + ' proposed',
      candNodeId(r, 1) + ' SUPPORTS ' + ROOM_SOURCE + ' proposed',
      candNodeId(r, 3) + ' DERIVED_FROM ' + claimIdOf(ctx.room, r) + ' proposed',
    ].sort());
    assert.deepEqual(j.gates.map((g) => [g.gate_id, g.card, g.attempt, g.answered_via]), [[gates[0], 1, 1, 'mcp_relayed'], [gates[1], 2, 1, 'mcp_relayed']]);
    assert.equal(j.marker.dedupe_key, 'opportunity_pyramid_filed:' + id.record_sha256);
  });

  await leg('L11 the pyramid folder is not listed by listOpportunities, and computeOpportunityBankState counts are unchanged (T10)', async () => {
    const { ctx, r } = L1;
    const id = op.identity(r);
    const listed = oppOps.listOpportunities(ctx.room);
    assert.equal(listed.count, L1.listBefore.count);
    assert.ok(listed.opportunities.every((o) => String(o.filename || '').indexOf(id.slug) === -1), JSON.stringify(listed.opportunities));
    const after = oppOps.computeOpportunityBankState(ctx.room);
    assert.equal(after.total, L1.bankBefore.total);
    assert.deepEqual(after.by_status, L1.bankBefore.by_status);
  });

  await leg('L12 harvestCandidates surfaces the cand-1 and cand-3 nodes (T14)', async () => {
    const { ctx, r } = L1;
    const h = harvest.harvestCandidates(ctx.room, {});
    assert.equal(h.ok, true, JSON.stringify(h).slice(0, 300));
    const handles = h.candidates.map((c) => c.node_handle).filter(Boolean);
    for (const n of [1, 3]) assert.ok(handles.includes(candNodeId(r, n)), 'harvest holds cand-' + n + ': ' + JSON.stringify(handles));
  });

  await leg('L3 a rerun of L1 gives gate_already_used and writes nothing (CTO-13)', async () => {
    const { ctx, f, gates } = L1;
    const before = snapshot(ctx.room);
    const res = await fileRun(ctx, f, gates);
    refused(res, 'gate_already_used');
    assert.deepEqual(snapshot(ctx.room), before);
  });

  await leg('L2 record-2, card 1 [pyramid-only]: the pyramid is filed, no opportunity node, the marker exists', async () => {
    const ctx = await freshRoom();
    const r = variant(REC2);
    const gates = await approvedFlow(ctx, r, ['pyramid-only']);
    const res = await fileRun(ctx, writeRecord(r), gates);
    ok0(res);
    assert.ok(fs.existsSync(path.join(ctx.room, op.identity(r).rel_path)));
    assert.ok(nodeOf(ctx.room, claimIdOf(ctx.room, r)));
    assert.deepEqual(oppIds(ctx.room), []);
    assert.deepEqual(res.json.candidates, []);
    assert.ok(markerOf(ctx.room, op.identity(r).record_sha256));
  });

  await leg('L4 card 1 attempt 1 rejected gives gate_not_approved; attempt 2 drawn and approved files', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const f = writeRecord(r);
    const a1 = await draw(ctx, r, 1, 1);
    await answer(ctx, a1, ['file-nothing'], 'reject');
    refused(await fileRun(ctx, f, [a1]), 'gate_not_approved');
    const a2 = await draw(ctx, r, 1, 2);
    await answer(ctx, a2, [candId(r, 2)], 'approve');
    const c2 = await draw(ctx, r, 2, 1);
    await answer(ctx, c2, ['skip-these'], 'defer');
    const res = await fileRun(ctx, f, [a2, c2]);
    ok0(res);
    assert.deepEqual(oppIds(ctx.room), [candNodeId(r, 2)]);
  });

  await leg('L5 an injected SUPPORTS failure rolls the transaction back (candidates_rolled_back, pyramid_filed); a rerun writes each candidate once (CTO-27)', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const f = writeRecord(r);
    const gates = await approvedFlow(ctx, r, [candId(r, 1), candId(r, 2)], { chosen: [candId(r, 3)], verdict: 'approve' });
    const res = await fileRun(ctx, f, gates, { edgeWriter: failSupports });
    refused(res, 'candidates_rolled_back');
    assert.equal(res.json.pyramid_filed, true);
    assert.ok(Array.isArray(res.json.failures) && res.json.failures.some((x) => x.reason === 'injected_edge_failure'), JSON.stringify(res.json.failures));
    assert.deepEqual(oppIds(ctx.room), []);
    assert.equal(markerOf(ctx.room, op.identity(r).record_sha256), null);
    assert.ok(fs.existsSync(path.join(ctx.room, op.identity(r).rel_path)), 'the pyramid file stays');
    assert.ok(nodeOf(ctx.room, claimIdOf(ctx.room, r)), 'the claim node stays');
    const again = await fileRun(ctx, f, gates);
    ok0(again);
    assert.equal(again.json.resumed, true);
    assert.deepEqual(oppIds(ctx.room), [1, 2, 3].map((n) => candNodeId(r, n)).sort());
    assert.ok(markerOf(ctx.room, op.identity(r).record_sha256));
  });

  await leg('L6 an injected marker failure rolls the whole transaction back; a rerun succeeds (CTO-27)', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const f = writeRecord(r);
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    const res = await fileRun(ctx, f, gates, { logMemoryEvent: () => ({ ok: false, reason: 'injected_marker_failure' }) });
    refused(res, 'candidates_rolled_back');
    assert.deepEqual(oppIds(ctx.room), []);
    assert.equal(markerOf(ctx.room, op.identity(r).record_sha256), null);
    const again = await fileRun(ctx, f, gates);
    ok0(again);
    assert.deepEqual(oppIds(ctx.room), [candNodeId(r, 1)]);
  });

  await leg('L7 a marker written after the preflight is caught inside the transaction: gate_already_used and no candidate (CTO-33)', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const sha = op.identity(r).record_sha256;
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    const beforeTx = () => {
      const w = withDb(ctx.room, (db) => navigation.logMemoryEvent(db, 'mcp_client_event_logged', { label: 'opportunity_pyramid_filed', dedupe_key: 'opportunity_pyramid_filed:' + sha }));
      assert.equal(w.ok, true);
    };
    const res = await fileRun(ctx, writeRecord(r), gates, { beforeTx });
    refused(res, 'gate_already_used');
    assert.deepEqual(oppIds(ctx.room), []);
  });

  await leg('L8 an index failure gives pyramid_index_failed and keeps the file; a rerun runs the index and writes the candidates once (CTO-26)', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const f = writeRecord(r);
    const id = op.identity(r);
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    const res = await fileRun(ctx, f, gates, { indexFiledArtifact: async () => ({ ok: false, reason: 'injected_index_failure' }) });
    refused(res, 'pyramid_index_failed');
    assert.ok(fs.existsSync(path.join(ctx.room, id.rel_path)));
    assert.equal(nodeOf(ctx.room, 'opportunity-bank/' + id.slug + '/' + id.slug), null, 'no Artifact node yet');
    assert.deepEqual(oppIds(ctx.room), []);
    const again = await fileRun(ctx, f, gates);
    ok0(again);
    assert.equal(again.json.resumed, true);
    assert.ok(nodeOf(ctx.room, 'opportunity-bank/' + id.slug + '/' + id.slug), 'the Artifact node after the resume');
    assert.deepEqual(oppIds(ctx.room), [candNodeId(r, 1)]);
  });

  await leg('L9 after a rollback and a deleted claim node, a rerun rebuilds the claim with the same artifact id and writes the candidates once (CTO-26)', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const f = writeRecord(r);
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    refused(await fileRun(ctx, f, gates, { edgeWriter: failSupports }), 'candidates_rolled_back');
    const claimId = claimIdOf(ctx.room, r);
    assert.ok(nodeOf(ctx.room, claimId));
    // A raw statement in this test only, to simulate a lost claim node.
    withDb(ctx.room, (db) => db.prepare('DELETE FROM nodes WHERE id = ?').run(claimId));
    assert.equal(nodeOf(ctx.room, claimId), null);
    const again = await fileRun(ctx, f, gates);
    ok0(again);
    assert.equal(again.json.resumed, true);
    assert.equal(again.json.pyramid.artifact_id, expectedArtifactId(ctx.room, r));
    assert.ok(nodeOf(ctx.room, claimId), 'the claim node is rebuilt');
    assert.deepEqual(oppIds(ctx.room), [candNodeId(r, 1)]);
  });

  await leg('L10 a changed artifact id from fileArtifact gives artifact_id_mismatch and no candidate', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const gates = await approvedFlow(ctx, r, [candId(r, 1)], { chosen: ['skip-these'], verdict: 'reject' });
    const fileArtifact = (db, room, params) => Object.assign({}, views.fileArtifact(db, room, params), { artifact_id: 'ffffffffffff' });
    const res = await fileRun(ctx, writeRecord(r), gates, { fileArtifact });
    refused(res, 'artifact_id_mismatch');
    assert.deepEqual(oppIds(ctx.room), []);
  });

  await leg('L14 record-3, card 1 [cand-1, cand-2], card 2 rejected: cand-1 SUPPORTS its own category source only; cand-2 has none and is still harvested (B.4)', async () => {
    const ctx = await freshRoom();
    const r = variant(REC3);
    const gates = await approvedFlow(ctx, r, [candId(r, 1), candId(r, 2)], { chosen: ['skip-these'], verdict: 'reject' });
    const res = await fileRun(ctx, writeRecord(r), gates);
    ok0(res);
    const claimId = claimIdOf(ctx.room, r);
    const e1 = edgesFrom(ctx.room, candNodeId(r, 1));
    const e2 = edgesFrom(ctx.room, candNodeId(r, 2));
    assert.deepEqual(e1.filter((e) => e.type === 'SUPPORTS').map((e) => e.target), [ROOM_SOURCE]);
    assert.deepEqual(e2.filter((e) => e.type === 'SUPPORTS'), []);
    assert.deepEqual(nodeOf(ctx.room, candNodeId(r, 2)).props.evidence_ids, []);
    assert.deepEqual(e2.filter((e) => e.type === 'DERIVED_FROM').map((e) => [e.target, e.review_status]), [[claimId, 'proposed']]);
    const h = harvest.harvestCandidates(ctx.room, {});
    assert.ok(h.ok && h.candidates.some((c) => c.node_handle === candNodeId(r, 2)), 'harvest holds cand-2');
  });

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  console.log('passed=' + passed + ' failed=' + failed);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.log('FAIL main ' + (err && err.stack ? err.stack : String(err)));
  process.exit(1);
});
