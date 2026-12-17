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
const da = require(path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs'));
const gateLedger = require(path.join(REPO, 'lib', 'mcp', 'gate-ledger.cjs'));
const graphTools = require(path.join(REPO, 'lib', 'mcp', 'tools', 'graph.cjs'));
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
const SID_D2 = 'sess-408-02-d2';

const NOT_QUALIFIED_MESSAGE = 'This draft is about an opportunity that is still a candidate, so nothing was written. Qualify the opportunity first, then open a new draft.';

function draftCount(roomDir) {
  return withDb(roomDir, (db) => db.prepare('SELECT COUNT(*) AS n FROM nodes WHERE id LIKE ?').get(da.CONSTANTS.DRAFT_PREFIX + '%').n);
}

let verbSeq = 0;
function openDraft(roomDir, aboutId) {
  verbSeq += 1;
  return withDb(roomDir, (db) => navigation.openCommitDraft(db, roomDir, {
    aboutNodeId: aboutId, commitVerb: 'pursue', statement: 'We pursue fixture item ' + verbSeq + '.',
  }));
}

async function withDbAsync(roomDir, fn) {
  const db = roomDbMod.openRoomDb(roomDir);
  try { return await fn(db); } finally { roomDbMod.closeRoomDb(db); }
}

function memoryEventCount(db) {
  return db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'memory_event'").get().n;
}

// -- T22: the confirm call sites in lib/ ---------------------------------------------
// The scanner of design 7.3: every *.cjs and *.ts file under lib/, except files that end
// in .test.cjs; a line whose trimmed text starts with //, * or /* is a comment and is not
// counted. Matches of /\b(confirmNode|promoteNodeStatus)\s*\(/ are counted per file.
function scanConfirmCallSites() {
  const out = {};
  const re = /\b(confirmNode|promoteNodeStatus)\s*\(/g;
  const walk = (rel) => {
    let entries = [];
    try { entries = fs.readdirSync(path.join(REPO, rel), { withFileTypes: true }); } catch (_e) { return; }
    for (const e of entries) {
      const child = rel + '/' + e.name;
      if (e.isDirectory()) { walk(child); continue; }
      if (!(child.endsWith('.cjs') || child.endsWith('.ts')) || child.endsWith('.test.cjs')) continue;
      let n = 0;
      for (const line of fs.readFileSync(path.join(REPO, child), 'utf8').split('\n')) {
        const t = line.trim();
        if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) continue;
        const m = line.match(re);
        if (m) n += m.length;
      }
      if (n > 0) out[child] = n;
    }
  };
  walk('lib');
  return out;
}

// Measured with scanConfirmCallSites at the start of Phase 408 plan 02 Task 3 (HEAD 6817c327d).
// A new or removed call site fails D3-6 with the file name: review the new route first.
// Re-pinned 2026-12-17 (beta.112 joint checks): Phase 415 added three human-gated routes, reviewed:
// assumption-change.cjs (415-15, promoteNodeStatus after the owner's keep-or-replace gate answer),
// term-batch.cjs (415-17, confirmNode on the owner's term_batch card answer) and gate.cjs +1
// (415-14, confirmNode of a bias on the owner's general card). Each confirms only on a gate answer.
const PINNED_CONFIRM_CALL_SITES = Object.freeze({
  'lib/core/eureka/qualify-opportunity.cjs': 1,
  'lib/core/futures/orchestrator.cjs': 1,
  'lib/core/lens-engine.cjs': 1,
  'lib/core/navigation/confirm-node.cjs': 3,
  'lib/core/navigation/assumption-change.cjs': 1,
  'lib/core/navigation/decision-audit.cjs': 1,
  'lib/core/navigation/room-birth.cjs': 1,
  'lib/core/navigation/term-batch.cjs': 1,
  'lib/core/navigation/transitions.cjs': 1,
  'lib/core/sensors/sensor-expert-skill.cjs': 1,
  'lib/core/strategy/goal-gate.cjs': 1,
  'lib/core/temporal/supersession.cjs': 1,
  'lib/mcp/tools/gate.cjs': 4,
  'lib/workflow/memory-governance-closer.cjs': 1,
  'lib/workflow/selector-decisions.cjs': 1,
});

// stated residual, design 7.3, not closed in Phase 408
const RESIDUAL = Object.freeze([
  'lib/workflow/selector-decisions.cjs',
  'lib/core/sensors/sensor-expert-skill.cjs',
  'lib/core/lens-engine.cjs',
  'lib/core/futures/orchestrator.cjs',
  'lib/workflow/memory-governance-closer.cjs',
]);

function functionBody(relFile, name) {
  const text = fs.readFileSync(path.join(REPO, relFile), 'utf8');
  const start = text.indexOf('function ' + name + '(');
  assert.ok(start !== -1, name + ' found in ' + relFile);
  const end = text.indexOf('\n}\n', start);
  assert.ok(end !== -1, name + ' body end found in ' + relFile);
  return text.slice(start, end + 2);
}

function readiness(roomDir, commitId, opts) {
  return withDb(roomDir, (db) => navigation.commitReadiness(db, commitId, opts));
}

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

  // ==============================================================================
  // Task 2: door 2 in openCommitDraft and commitReadiness (T17, CTO-28)
  // ==============================================================================
  const R2 = newRoom(2);
  bindSession(SID_D2, R2.slug);
  const H2 = boot(R2.roomDir);

  await leg('D2-1 openCommitDraft on a candidate opportunity refuses about_node_not_qualified and writes no draft', async () => {
    const opp = mintOpp(R2.roomDir, 'candidate');
    const n0 = draftCount(R2.roomDir);
    const res = openDraft(R2.roomDir, opp);
    assert.equal(res.ok, false, JSON.stringify(res));
    assert.equal(res.reason, 'about_node_not_qualified');
    assert.equal(draftCount(R2.roomDir), n0);
  });

  await leg('D2-2 openCommitDraft on a parked opportunity refuses about_node_not_qualified and writes no draft', async () => {
    const opp = mintOpp(R2.roomDir, 'parked');
    const n0 = draftCount(R2.roomDir);
    const res = openDraft(R2.roomDir, opp);
    assert.equal(res.ok, false, JSON.stringify(res));
    assert.equal(res.reason, 'about_node_not_qualified');
    assert.equal(draftCount(R2.roomDir), n0);
  });

  await leg('D2-3 a qualified opportunity and a claim about node each open a draft', async () => {
    const opp = mintOpp(R2.roomDir, 'qualified');
    const a = openDraft(R2.roomDir, opp);
    assert.equal(a.ok, true, JSON.stringify(a));
    const b = openDraft(R2.roomDir, R2.claims[0]);
    assert.equal(b.ok, true, JSON.stringify(b));
  });

  await leg('D2-4 a draft on a qualified opportunity that moves to parked: commitReadiness refuses about_node_not_qualified', async () => {
    const opp = mintOpp(R2.roomDir, 'qualified');
    const open = openDraft(R2.roomDir, opp);
    assert.equal(open.ok, true, JSON.stringify(open));
    const moved = setLifecycle(R2.roomDir, opp, 'parked');
    assert.equal(moved.ok, true, JSON.stringify(moved));
    const r = readiness(R2.roomDir, open.commit_id);
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.equal(r.reason, 'about_node_not_qualified');
  });

  await leg('D2-5 overrideMode true cannot pass door 2; a qualified opportunity in override mode is ok with mode override (CTO-28)', async () => {
    const opp = mintOpp(R2.roomDir, 'qualified');
    const open = openDraft(R2.roomDir, opp);
    assert.equal(open.ok, true, JSON.stringify(open));
    const ok = readiness(R2.roomDir, open.commit_id, { overrideMode: true });
    assert.equal(ok.ok, true, JSON.stringify(ok));
    assert.equal(ok.mode, 'override');
    assert.equal(setLifecycle(R2.roomDir, opp, 'parked').ok, true);
    const r = readiness(R2.roomDir, open.commit_id, { overrideMode: true });
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.equal(r.reason, 'about_node_not_qualified');
  });

  await leg('D2-6 order: a missing draft is commit_unknown; commit_status set is commit_confirmed_elsewhere before the lifecycle check', async () => {
    const unknown = readiness(R2.roomDir, 'cmt_00000000000000ff');
    assert.equal(unknown.ok, false);
    assert.equal(unknown.reason, 'commit_unknown', JSON.stringify(unknown));
    const opp = mintOpp(R2.roomDir, 'qualified');
    const open = openDraft(R2.roomDir, opp);
    assert.equal(open.ok, true, JSON.stringify(open));
    assert.equal(setLifecycle(R2.roomDir, opp, 'parked').ok, true);
    withDb(R2.roomDir, (db) => da.updateDoorProps(db, da.CONSTANTS.DRAFT_PREFIX + open.commit_id, { commit_status: 'committed' }));
    for (const opts of [undefined, { overrideMode: true }]) {
      const r = readiness(R2.roomDir, open.commit_id, opts);
      assert.equal(r.ok, false, JSON.stringify(r));
      assert.equal(r.reason, 'commit_confirmed_elsewhere');
    }
  });

  await leg('D2-7 commit_decision op open on a candidate opportunity returns about_node_not_qualified', async () => {
    const opp = mintOpp(R2.roomDir, 'candidate');
    const n0 = draftCount(R2.roomDir);
    const res = await H2.door({ op: 'open', about_node_id: opp, commit_verb: 'pursue', statement: 'We pursue the candidate.' }, SID_D2);
    assert.equal(res.ok, false, JSON.stringify(res));
    assert.equal(res.reason, 'about_node_not_qualified');
    assert.equal(draftCount(R2.roomDir), n0);
  });

  await leg('D2-8 the door 2 lifecycle set equals the door 1 set; REFUSAL_CODES keeps its 9 members without the new reason', async () => {
    assert.ok(Array.isArray(da.QUALIFIED_OPPORTUNITY_LIFECYCLES), 'QUALIFIED_OPPORTUNITY_LIFECYCLES is exported');
    assert.equal(Object.isFrozen(da.QUALIFIED_OPPORTUNITY_LIFECYCLES), true);
    assert.deepEqual(Array.from(da.QUALIFIED_OPPORTUNITY_LIFECYCLES), Array.from(gateModule._internal.OPPORTUNITY_CONFIRM_LIFECYCLES));
    assert.equal(da.CONSTANTS.REFUSAL_CODES.length, 9);
    assert.equal(da.CONSTANTS.REFUSAL_CODES.indexOf('about_node_not_qualified'), -1);
  });

  await leg('D2-9 an approve on a drawn override commit card whose opportunity left qualified refuses with the plain message and next step', async () => {
    const opp = mintOpp(R2.roomDir, 'qualified');
    const open = await H2.door({ op: 'open', about_node_id: opp, commit_verb: 'adopt', statement: 'We adopt the qualified opportunity.' }, SID_D2);
    assert.equal(open.ok, true, JSON.stringify(open));
    const drawn = await H2.door({ op: 'draw_commit', commit_id: open.commit_id, override: 'no_audit' }, SID_D2);
    assert.equal(drawn.ok, true, JSON.stringify(drawn));
    assert.equal(setLifecycle(R2.roomDir, opp, 'parked').ok, true);
    // The card cites the about node as evidence, so the move first reads as a change of the card's
    // evidence: stale_subject, which never consumes the gate (the order holds: stale before readiness).
    const stale = await H2.answer(drawn.gate_id, ['approve'], 'approve', SID_D2);
    assert.equal(stale.ok, false, JSON.stringify(stale));
    assert.equal(stale.reason, 'stale_subject', JSON.stringify(stale));
    // Test-only setup: record the about node's current revision on the live ledger entry, so the card
    // reads as drawn after the move (the case of a card drawn before door 2 existed, design 7.2, R14.18).
    // The answer then reaches the commit door's readiness check.
    const entry = gateLedger._internal._ledger.get(drawn.gate_id);
    assert.ok(entry && entry.evidenceRevisions && Object.prototype.hasOwnProperty.call(entry.evidenceRevisions, opp), 'the card recorded the about node revision');
    entry.evidenceRevisions[opp] = withDb(R2.roomDir, (db) => navigation.readEntityRevision(db, 'node', opp));
    const res = await H2.answer(drawn.gate_id, ['approve'], 'approve', SID_D2);
    assert.equal(res.ok, false, JSON.stringify(res));
    assert.equal(res.reason, 'about_node_not_qualified', JSON.stringify(res));
    assert.equal(res.message, NOT_QUALIFIED_MESSAGE);
    assert.equal(res.next, 'qualify the opportunity');
    const draft = withDb(R2.roomDir, (db) => da.readDraft(db, open.commit_id));
    assert.equal(draft.review_status, 'proposed');
    assert.equal(Object.prototype.hasOwnProperty.call(draft.properties, 'commit_status'), false, 'no commitment recorded');
  });

  // ==============================================================================
  // Task 3: the reserved prefixes (CTO-12, CTO-13) and the pinned confirm call sites (T22)
  // ==============================================================================
  await leg('D3-1 memory_event refuses dedupeKey gate_raised: (reserved_dedupe_key) and writes no row', () => withDbAsync(R1.roomDir, async (db) => {
    const n0 = memoryEventCount(db);
    const r = await graphTools.memoryEvent(db, { label: 'x', dedupeKey: 'gate_raised:opp-pyramid-0123456789ab-c1-a2' });
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.equal(r.reason, 'reserved_dedupe_key');
    assert.equal(r.prefix, 'gate_raised:');
    assert.equal(memoryEventCount(db), n0);
  }));

  await leg('D3-2 the same key inside payload.dedupe_key is refused the same way', () => withDbAsync(R1.roomDir, async (db) => {
    const n0 = memoryEventCount(db);
    const r = await graphTools.memoryEvent(db, { label: 'x', payload: { dedupe_key: 'gate_raised:opp-pyramid-0123456789ab-c1-a2' } });
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.equal(r.reason, 'reserved_dedupe_key');
    assert.equal(r.prefix, 'gate_raised:');
    assert.equal(memoryEventCount(db), n0);
  }));

  await leg('D3-3 dedupeKey opportunity_pyramid_filed: plus 64 hex is refused with that prefix', () => withDbAsync(R1.roomDir, async (db) => {
    const n0 = memoryEventCount(db);
    const r = await graphTools.memoryEvent(db, { label: 'x', dedupeKey: 'opportunity_pyramid_filed:' + 'ab'.repeat(32) });
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.equal(r.reason, 'reserved_dedupe_key');
    assert.equal(r.prefix, 'opportunity_pyramid_filed:');
    assert.equal(memoryEventCount(db), n0);
  }));

  await leg('D3-4 an in-process gate_render of a general card still writes its raise row', async () => {
    const drawn = await H1.render({
      header: 'D3-4 raise row check',
      kind: 'general',
      select_mode: 'single',
      options: [{ id: 'approve', label: 'Approve' }, { id: 'reject', label: 'Reject' }],
    }, SID_D1);
    assert.equal(drawn.ok, true, JSON.stringify(drawn));
    const raised = withDb(R1.roomDir, (db) => navigation.readRaisedGate(db, drawn.gate_id));
    assert.ok(raised, 'the raise row is readable');
    assert.equal(raised.gate_id, drawn.gate_id);
  });

  await leg('D3-5 dedupeKey gate_closed:g1 is still accepted (stated residual of CTO-3)', () => withDbAsync(R1.roomDir, async (db) => {
    const n0 = memoryEventCount(db);
    const r = await graphTools.memoryEvent(db, { label: 'x', dedupeKey: 'gate_closed:g1' });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(memoryEventCount(db), n0 + 1);
  }));

  await leg('D3-6 the confirmNode and promoteNodeStatus call sites in lib/ equal the pinned map (T22)', async () => {
    const measured = scanConfirmCallSites();
    const files = Array.from(new Set(Object.keys(measured).concat(Object.keys(PINNED_CONFIRM_CALL_SITES)))).sort();
    const diffs = [];
    for (const f of files) {
      if (measured[f] !== PINNED_CONFIRM_CALL_SITES[f]) {
        diffs.push(f + ': pinned ' + (PINNED_CONFIRM_CALL_SITES[f] || 0) + ', measured ' + (measured[f] || 0));
      }
    }
    assert.deepEqual(diffs, [], 'confirm call sites moved; review the route, then update the pin:\n' + diffs.join('\n'));
  });

  await leg('D3-7 the pinned map holds the five residual callers of design 7.3', async () => {
    assert.equal(RESIDUAL.length, 5);
    for (const f of RESIDUAL) {
      assert.ok(PINNED_CONFIRM_CALL_SITES[f] >= 1, f + ' is in the pinned map');
    }
  });

  await leg('D3-8 the two routes that name an opportunity: _promoteCardSubject and qualifyCandidate', async () => {
    const card = functionBody('lib/mcp/tools/gate.cjs', '_promoteCardSubject');
    assert.ok(card.indexOf("'opportunity'") !== -1, "_promoteCardSubject names 'opportunity'");
    assert.ok(card.indexOf('navigation.confirmNode') !== -1, '_promoteCardSubject calls navigation.confirmNode');
    const qualify = functionBody('lib/core/eureka/qualify-opportunity.cjs', 'qualifyCandidate');
    assert.ok(/\bconfirmNode\s*\(/.test(qualify), 'qualifyCandidate calls confirmNode');
  });

  console.log('test-408-doors: passed=' + passed + ' failed=' + failed);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => {
  console.log('UNCAUGHT ' + String((e && e.stack) || e));
  process.exit(1);
});
