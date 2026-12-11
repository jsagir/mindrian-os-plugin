#!/usr/bin/env node
'use strict';

/**
 * Phase 408 plan 02 -- the two candidate doors (OR-1), the reserved dedupe prefixes and
 * the pinned confirm call sites.
 * ==========================================================================
 * Legs D1-1 to D1-6 (door 1, the general card; T16; CTO-20, CTO-31, CTO-32),
 * D2-1 to D2-9 (door 2, the commit door; T17; CTO-28) and D3-1 to D3-8 (the reserved
 * prefixes gate_raised: and opportunity_pyramid_filed:, CTO-12, CTO-13; the pinned
 * confirmNode and promoteNodeStatus call sites, design 7.3, T22).
 *
 * The gate tools run in this process on a capture server (the tests/test-407-commit-door.cjs
 * pattern, copied here, not imported): a temp HOME, a hermetic rooms home, fixture rooms from
 * tests/helpers/fixture-room-369.cjs, sessions bound with writeSessionBinding. No network,
 * no Brain (Canon Part 8). Test writes to room.db go through the navigation writers, except
 * the two raw statements named in a leg (an unreadable properties value; a test-only setup).
 *
 * Output: one "ok <leg>" line per passing leg, one "FAIL <leg>" line per failing leg, then
 * one count line. Exit 0 when every leg passes, 1 otherwise. Hyphens only, no em or en dash.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos408-02-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;
delete process.env.MINDRIAN_DISABLE_MEMORY_EVENT;
process.chdir(TMP);

const REPO = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const nodeInsert = require(path.join(REPO, 'lib', 'core', 'node-insert.cjs'));
const gateModule = require(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'));
const { buildRoom369, writeRegistry } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));
const { writeSessionBinding } = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));

let passed = 0;
let failed = 0;
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('ok ' + name);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    console.log('FAIL ' + name);
    console.log('    ' + msg.split('\n').slice(0, 6).join('\n    '));
  }
}

// -- in-process gate tools on a capture server ------------------------------------
// caps: undefined for a plain client; { elicitation: true } for a recognized non-Claude
// host that declares elicitation (the tests/test-289-capability-ruling.cjs setup).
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
    captured: captured,
    elicitCalls: elicitCalls,
    registerTool: function (name, config, handler) {
      captured.set(name, { config: config || {}, description: (config || {}).description, handler: handler });
    },
    server: inner,
  };
}

function parse(raw) {
  const text = raw && raw.content && raw.content[0] && raw.content[0].text;
  try { return JSON.parse(text); } catch (_e) { return { _unparsed: String(text).slice(0, 300) }; }
}

function boot(roomDir, opts) {
  const o = opts || {};
  const server = makeServer(o.caps);
  const ctx = roomDir ? { fallbackRoomDir: roomDir } : {};
  if (o.surface) ctx.surface = o.surface;
  gateModule.register(server, ctx);
  const call = async function (tool, input, sid) {
    const entry = server.captured.get(tool);
    if (!entry) throw new Error('tool not registered: ' + tool);
    return parse(await entry.handler(input, { sessionId: sid }));
  };
  return {
    server: server,
    door: function (input, sid) { return call('commit_decision', input, sid); },
    render: function (input, sid) { return call('gate_render', input, sid); },
    answer: function (gateId, chosen, verdict, sid) { return call('gate_answer', { gate_id: gateId, chosen: chosen, verdict: verdict }, sid); },
  };
}

const REGISTRY = {};
function registerRoom(slug, dir) {
  REGISTRY[slug] = { slug: slug, abs_path: dir };
  writeRegistry(process.env.MINDRIAN_ROOMS_HOME, Object.values(REGISTRY), slug);
}
function bindSession(sessionId, slug) {
  writeSessionBinding(sessionId, { bound: [slug], primary: slug, sticky: false }, { home: process.env.MINDRIAN_ROOMS_HOME });
}

function withDb(roomDir, fn) {
  const db = roomDbMod.openRoomDb(roomDir);
  try { return fn(db); } finally { roomDbMod.closeRoomDb(db); }
}

let roomSeq = 0;
function newRoom(claimCount) {
  roomSeq += 1;
  const seed = [];
  for (let i = 0; i < (claimCount || 0); i += 1) {
    seed.push({ kind: 'claim', text: 'Doors 408-02 claim ' + roomSeq + '-' + i + ' stays in this fixture room only.', variant: roomSeq + '-' + i });
  }
  const built = buildRoom369({ tmpDir: path.join(TMP, 'rooms', 'd' + roomSeq), slug: 'd' + roomSeq, variant: 'wide', migrate: true, seed: seed });
  const claims = withDb(built.roomDir, (db) => db.prepare("SELECT id FROM nodes WHERE id LIKE 'claim:%' ORDER BY rowid").all().map((r) => r.id));
  registerRoom(built.slug, built.roomDir);
  return { roomDir: built.roomDir, slug: built.slug, claims: claims };
}

// The verification stamp makes _maybeLogGateOutcome eligible, so "no outcome event" is
// tested for the right reason (CTO-31, T16).
const STAMP = { verification: 'strong', backend: 'theo', direction: 'structural_transfer', judge: 'none' };

let oppSeq = 0;
function mintOpp(roomDir, lifecycle, extraProps) {
  oppSeq += 1;
  const params = { name: 'Doors 408-02 opportunity ' + oppSeq, sessionId: 'test-408-doors' };
  if (lifecycle !== undefined) params.lifecycle = lifecycle;
  if (extraProps) params.extraProps = extraProps;
  return withDb(roomDir, (db) => {
    const res = navigation.writeOpportunityNode(db, params);
    if (!res || res.ok !== true) throw new Error('mintOpp failed: ' + JSON.stringify(res));
    return res.node_id;
  });
}

function nodeRow(roomDir, id) {
  return withDb(roomDir, (db) => db.prepare('SELECT id, type, review_status, properties FROM nodes WHERE id = ?').get(id));
}

function outcomeEvents(roomDir, subjectId) {
  return withDb(roomDir, (db) => db.prepare(
    "SELECT properties FROM nodes WHERE type = 'memory_event' AND json_extract(properties, '$.event_type') = 'cross_connection_gate_outcome'"
  ).all().map((r) => JSON.parse(r.properties || '{}')).filter((p) => p.finding_id === subjectId));
}

function setLifecycle(roomDir, oppId, to) {
  return withDb(roomDir, (db) => navigation.advanceOpportunityStage(db, {
    node_id: oppId, axis: 'lifecycle', to: to, actor: 'test-408-doors', reason: 'test setup', evidence_ids: [],
  }));
}

// One general card on a subject, answered with one verdict on the same session.
async function cardVerdict(H, sid, subjectId, verdict) {
  const drawn = await H.render({
    subject_node_id: subjectId,
    kind: 'general',
    select_mode: 'single',
    options: [{ id: 'approve', label: 'Approve' }, { id: 'reject', label: 'Reject' }],
  }, sid);
  assert.equal(drawn.ok, true, 'gate_render: ' + JSON.stringify(drawn));
  const res = await H.answer(drawn.gate_id, [verdict], verdict, sid);
  assert.equal(res.ok, true, 'gate_answer: ' + JSON.stringify(res));
  return res;
}

const SID_D1 = 'sess-408-02-d1';
const SID_E = 'sess-408-02-elicit';

async function main() {
  // ==============================================================================
  // Task 1: door 1, the outcome-log skip and the opp-pyramid- elicitation switch
  // ==============================================================================
  const R1 = newRoom(1);
  bindSession(SID_D1, R1.slug);
  const H1 = boot(R1.roomDir);

  await leg('D1-1 approve on a candidate opportunity (verification prop) stays proposed, opportunity_not_qualified, no outcome event', async () => {
    const opp = mintOpp(R1.roomDir, 'candidate', STAMP);
    assert.equal(nodeRow(R1.roomDir, opp).review_status, 'proposed');
    const res = await cardVerdict(H1, SID_D1, opp, 'approve');
    const rn = res.reasoning_node;
    assert.ok(rn, 'reasoning_node present: ' + JSON.stringify(res));
    assert.equal(rn.subject_node_id, opp);
    assert.equal(rn.subject_confirmed, false);
    assert.equal(rn.subject_skip_reason, 'opportunity_not_qualified');
    assert.equal(nodeRow(R1.roomDir, opp).review_status, 'proposed');
    assert.deepEqual(outcomeEvents(R1.roomDir, opp), []);
  });

  await leg('D1-2 approve on parked, missing-lifecycle and unreadable-properties opportunities stays proposed with opportunity_not_qualified', async () => {
    const parked = mintOpp(R1.roomDir, 'parked', STAMP);
    const noLife = 'opportunity:test-408-doors-no-lifecycle';
    withDb(R1.roomDir, (db) => {
      nodeInsert.insertNode(db, noLife, 'opportunity', JSON.stringify(Object.assign({ name: 'No lifecycle opportunity' }, STAMP)), {
        created_by: 'system', epistemic_type: 'recommendation',
      });
    });
    const unreadable = mintOpp(R1.roomDir, 'qualified', STAMP);
    // Raw statement, test only: a properties value that is not valid JSON.
    withDb(R1.roomDir, (db) => db.prepare('UPDATE nodes SET properties = ? WHERE id = ?').run('{not json', unreadable));
    for (const id of [parked, noLife, unreadable]) {
      assert.equal(nodeRow(R1.roomDir, id).review_status, 'proposed', id + ' starts proposed');
      const res = await cardVerdict(H1, SID_D1, id, 'approve');
      const rn = res.reasoning_node;
      assert.ok(rn, 'reasoning_node present: ' + JSON.stringify(res));
      assert.equal(rn.subject_confirmed, false, id);
      assert.equal(rn.subject_skip_reason, 'opportunity_not_qualified', id + ': ' + JSON.stringify(rn));
      assert.equal(nodeRow(R1.roomDir, id).review_status, 'proposed', id + ' stays proposed');
      assert.deepEqual(outcomeEvents(R1.roomDir, id), [], id + ' logs no outcome event');
    }
  });

  await leg('D1-3 reject on a candidate opportunity (verification prop) logs exactly one outcome event with response reject (CTO-31)', async () => {
    const opp = mintOpp(R1.roomDir, 'candidate', STAMP);
    await cardVerdict(H1, SID_D1, opp, 'reject');
    const ev = outcomeEvents(R1.roomDir, opp);
    assert.equal(ev.length, 1, JSON.stringify(ev));
    assert.equal(ev[0].response, 'reject');
    assert.equal(nodeRow(R1.roomDir, opp).review_status, 'proposed');
  });

  await leg('D1-4 approve on qualified, explored and promoted opportunities confirms each and logs one outcome event', async () => {
    for (const life of ['qualified', 'explored', 'promoted']) {
      const opp = mintOpp(R1.roomDir, life, STAMP);
      const res = await cardVerdict(H1, SID_D1, opp, 'approve');
      const rn = res.reasoning_node;
      assert.ok(rn && rn.subject_confirmed === true, life + ': ' + JSON.stringify(rn));
      assert.equal(rn.subject_skip_reason, null, life);
      assert.equal(nodeRow(R1.roomDir, opp).review_status, 'confirmed', life);
      const ev = outcomeEvents(R1.roomDir, opp);
      assert.equal(ev.length, 1, life + ': ' + JSON.stringify(ev));
      assert.equal(ev[0].response, 'approve', life);
    }
  });

  await leg('D1-5 an opp-pyramid- card never takes the elicitation rung; a control card on the same server does (CTO-32)', async () => {
    const RE = newRoom(0);
    bindSession(SID_E, RE.slug);
    const E = boot(RE.roomDir, { caps: { elicitation: true }, surface: 'cli' });
    const caps = gateModule._internal.detectClientCapabilities(E.server, { surface: 'cli' });
    assert.equal(caps.elicitation, true, 'the fake client is elicitation-capable');
    const gateId = 'opp-pyramid-0123456789ab-c1-a1';
    const options = [
      { id: 'cand-1-aaaaaaaa', label: 'Candidate one' },
      { id: 'cand-2-bbbbbbbb', label: 'Candidate two' },
      { id: 'cand-3-cccccccc', label: 'Candidate three' },
      { id: 'cand-4-dddddddd', label: 'Candidate four' },
    ];
    const drawn = await E.render({
      gate_id: gateId,
      header: 'Which candidates go to the bank?',
      kind: 'general',
      select_mode: 'multi',
      options: options,
      approving: options.map((o) => o.id),
    }, SID_E);
    assert.equal(drawn.ok, true, JSON.stringify(drawn));
    assert.equal(drawn.gate_id, gateId);
    assert.notEqual(drawn.renderer, 'elicitation', 'renderer ' + drawn.renderer);
    assert.equal(drawn.answer, undefined, 'no inline answer');
    assert.equal(E.server.elicitCalls.length, 0, 'elicitInput was never called');
    const raised = withDb(RE.roomDir, (db) => navigation.readRaisedGate(db, gateId));
    assert.ok(raised, 'the raise row is readable');
    assert.equal(raised.gate_id, gateId);
    // Control: another gate id on the same server reaches elicitInput.
    const control = await E.render({
      gate_id: 'control-408-02-elicit',
      header: 'Control card',
      kind: 'general',
      select_mode: 'single',
      options: [{ id: 'approve', label: 'Approve' }, { id: 'reject', label: 'Reject' }],
    }, SID_E);
    assert.equal(control.ok, true, JSON.stringify(control));
    assert.equal(control.renderer, 'elicitation', 'control renderer ' + control.renderer);
    assert.equal(E.server.elicitCalls.length, 1, 'the control card called elicitInput once');
  });

  await leg('D1-6 the door 1 lifecycle set is qualified, explored, promoted', async () => {
    const set = gateModule._internal.OPPORTUNITY_CONFIRM_LIFECYCLES;
    assert.ok(Array.isArray(set), 'OPPORTUNITY_CONFIRM_LIFECYCLES is exported in _internal');
    assert.deepEqual(Array.from(set), ['qualified', 'explored', 'promoted']);
    assert.equal(Object.isFrozen(set), true);
  });

  console.log('test-408-doors: passed=' + passed + ' failed=' + failed);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => {
  console.log('UNCAUGHT ' + String((e && e.stack) || e));
  process.exit(1);
});
