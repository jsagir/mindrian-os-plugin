#!/usr/bin/env node
'use strict';

/**
 * Phase 407 plan 04 (tasks T7 and T8) -- the commit door tool commit_decision, the
 * gate_render door-only guard and the override_mode mirror carrier.
 * ==========================================================================
 * Legs T1 to T19 of 407-04-PLAN.md (plan 407-06 adds more). The gate tools run in this
 * process on a capture server (the tests/test-369-gate-hardening.cjs house style): a
 * temp HOME, a hermetic rooms home, fixture rooms from tests/helpers/fixture-room-369.cjs,
 * sessions bound with writeSessionBinding. Cards are answered with the captured
 * gate_answer handler. No network, no Brain (Canon Part 8). Test writes to room.db go
 * through the navigation writers or the door core only (Canon Part 9).
 *
 * Output: one "ok <leg>" line per passing leg, one "FAIL <leg>" line per failing leg.
 * Exit 0 when every leg passes, 1 otherwise. Hyphens only, no em or en dash. CJS.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos407-04-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;
process.chdir(TMP);

const REPO = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const da = require(path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs'));
const gateLedger = require(path.join(REPO, 'lib', 'mcp', 'gate-ledger.cjs'));
const gateModule = require(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'));
const { resolveMcpWriteRoom } = require(path.join(REPO, 'lib', 'mcp', 'session-room.cjs'));
const { buildRoom369, writeRegistry } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));
const { writeSessionBinding } = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));
// Plan 407-06: direct card mints and test-process fault wraps (the test-369 house style).
const gateRender = require(path.join(REPO, 'lib', 'mcp', 'gate-render.cjs'));
const nodeInsert = require(path.join(REPO, 'lib', 'core', 'node-insert.cjs'));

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
    list: function (input, sid) { return call('gate_list', input, sid); },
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

let roomSeq = 0;
function newRoom(claimCount) {
  roomSeq += 1;
  const seed = [];
  for (let i = 0; i < (claimCount || 0); i += 1) {
    seed.push({ kind: 'claim', text: 'Commit door 407-04 claim ' + roomSeq + '-' + i + ' stays in this fixture room only.', variant: roomSeq + '-' + i });
  }
  const built = buildRoom369({ tmpDir: path.join(TMP, 'rooms', 'r' + roomSeq), slug: 'r' + roomSeq, variant: 'wide', migrate: true, seed: seed });
  const claims = withDb(built.roomDir, (db) => db.prepare("SELECT id FROM nodes WHERE id LIKE 'claim:%' ORDER BY rowid").all().map((r) => r.id));
  registerRoom(built.slug, built.roomDir);
  return { roomDir: built.roomDir, slug: built.slug, claims: claims };
}

function withDb(roomDir, fn) {
  const db = roomDbMod.openRoomDb(roomDir);
  try { return fn(db); } finally { roomDbMod.closeRoomDb(db); }
}

function draftOf(roomDir, commitId) {
  return withDb(roomDir, (db) => da.readDraft(db, commitId));
}

function answersOf(roomDir, commitId) {
  return withDb(roomDir, (db) => da.readFindingAnswers(db, commitId));
}

function entryOf(gateId) {
  return gateLedger._internal._ledger.get(gateId) || null;
}

function optionIds(card) {
  return (card && Array.isArray(card.options)) ? card.options.map((o) => o.id) : [];
}

// A valid auditor record for one request: two gates, one body objection, one body gap,
// one backup finding and one drop finding.
function validRecord(runId, hash) {
  return {
    run_id: runId,
    packet_hash: hash,
    fresh_context_claimed: true,
    constraints: { items: [{ text: 'Budget is fixed', source_node_id: null, gap: 'budget owner; ask finance' }] },
    headline: { low: 1, base: 2, high: '3 units' },
    alternative: { text: 'Do nothing this quarter', tested_on: 'the same budget' },
    failure: { driver: 'adoption rate', threshold: 'below 10 percent' },
    consistency: { holds: true, fix: null },
    gates: [
      { metric: 'pilot users', threshold: 20, when: 'week 4', action: 'stop' },
      { metric: 'cost per unit', threshold: 'under 5', when: 'month 2', action: 'rescope' },
    ],
    findings: [
      { text: 'The budget rests on one estimate', kind: 'objection', triage: 'body', severity: 'blocker', reason: 'it decides the scale' },
      { text: 'No data on the buyers who left', kind: 'gap', triage: 'body', severity: 'major', reason: 'churn decides the base case' },
      { text: 'No competitor price list', kind: 'gap', triage: 'backup', severity: 'minor', reason: null },
      { text: 'Logo colour', kind: 'objection', triage: 'drop', severity: 'minor', reason: 'does not bear on the commitment' },
    ],
  };
}

const SID_A = 'sess-407-04-a';
const SID_B = 'sess-407-04-b';
const SID_C = 'sess-407-04-c';
const SID_UNBOUND = 'sess-407-04-unbound';

const DOOR_OPTION_IDS = ['approve', 'reject', 'defer'];
const REASON_IDS = ['reject_not_true', 'reject_not_material', 'reject_already_answered'];

async function main() {
  const R = newRoom(4);
  bindSession(SID_A, R.slug);
  bindSession(SID_B, R.slug);
  const A = boot(R.roomDir);
  const about = R.claims[0];
  // Shared state across the ordered legs of the main room.
  const S = { commitId: null, runId: null, hash: null, findingIds: [], cards: {}, auditedCommitGate: null, overrideCommitGate: null, overrideCommitId: null };

  // ==============================================================================
  // Task 1: T1 to T14
  // ==============================================================================

  await leg('T1 open returns a draft, an audit_request and a host dispatch directive with verdict null', async () => {
    const res = await A.door({ op: 'open', about_node_id: about, commit_verb: 'pursue', statement: 'We pursue the fixture opportunity.' }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.match(res.commit_id, /^cmt_[0-9a-f]{16}$/);
    assert.equal(res.existing, false);
    assert.ok(res.audit_request, 'audit_request present');
    assert.match(res.audit_request.run_id, /^dar_[0-9a-f]{16}$/);
    assert.equal(typeof res.audit_request.packet, 'object');
    assert.match(res.audit_request.packet_hash, /^[0-9a-f]{64}$/);
    assert.deepEqual(res.dispatch, { requires_host_dispatch: true, agent: 'decision-auditor', run_id: res.audit_request.run_id, verdict: null });
    S.commitId = res.commit_id;
    S.runId = res.audit_request.run_id;
    S.hash = res.audit_request.packet_hash;
  });

  await leg('T2 a second open for the same node and verb is idempotent', async () => {
    const res = await A.door({ op: 'open', about_node_id: about, commit_verb: 'pursue', statement: 'Another wording.' }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.existing, true);
    assert.equal(res.commit_id, S.commitId);
    assert.ok(res.audit_request, 'pending request returned again');
    assert.equal(res.audit_request.run_id, S.runId);
  });

  await leg('T3 file_audit: valid record ok with the body count; missing section audit_incomplete; other run audit_run_unknown', async () => {
    const broken = validRecord(S.runId, S.hash);
    delete broken.failure;
    const bad = await A.door({ op: 'file_audit', run_id: S.runId, record: broken }, SID_A);
    assert.equal(bad.ok, false);
    assert.equal(bad.reason, 'audit_incomplete', JSON.stringify(bad));
    const other = await A.door({ op: 'file_audit', run_id: 'dar_00000000000000aa', record: validRecord('dar_00000000000000aa', S.hash) }, SID_A);
    assert.equal(other.ok, false);
    assert.equal(other.reason, 'audit_run_unknown', JSON.stringify(other));
    const res = await A.door({ op: 'file_audit', run_id: S.runId, record: validRecord(S.runId, S.hash) }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.audit_record_id, 'audit:decision:' + S.runId);
    assert.equal(res.body_finding_count, 2);
    S.findingIds = res.body_finding_ids.slice();
    assert.equal(S.findingIds.length, 2);
  });

  await leg('T4 draw_findings mints one F.9 card per body finding with elicitation off; a second call mints nothing', async () => {
    const res = await A.door({ op: 'draw_findings', commit_id: S.commitId }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.cards.length, 2);
    for (const c of res.cards) {
      assert.equal(c.role, 'finding');
      assert.ok(S.findingIds.indexOf(c.finding_id) !== -1);
      assert.equal(c.card.kind, 'general');
      assert.deepEqual(optionIds(c.card), DOOR_OPTION_IDS);
      assert.equal(c.card.subjectNodeId, c.finding_id);
      assert.ok((c.card.evidenceNodeIds || []).indexOf('decision:commit:' + S.commitId) !== -1, 'draft is evidence');
      const e = entryOf(c.gate_id);
      assert.ok(e, 'ledger entry live');
      assert.deepEqual(e.approving, ['approve']);
      assert.notEqual(e.renderer, 'elicitation');
      assert.equal(e.kind, 'general');
      S.cards[c.finding_id] = c.gate_id;
    }
    const fg = draftOf(R.roomDir, S.commitId).properties.finding_gates;
    for (const f of S.findingIds) assert.equal(fg[f].gate_id, S.cards[f]);
    const again = await A.door({ op: 'draw_findings', commit_id: S.commitId }, SID_A);
    assert.equal(again.ok, true, JSON.stringify(again));
    assert.equal(again.cards.length, 0);
  });

  await leg('T5 a reject on a finding card is followed by one reason card (kind commit_reason)', async () => {
    const f1 = S.findingIds[0];
    const ans = await A.answer(S.cards[f1], ['reject'], 'reject', SID_A);
    assert.equal(ans.ok, true, JSON.stringify(ans));
    const res = await A.door({ op: 'draw_findings', commit_id: S.commitId }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.cards.length, 1, JSON.stringify(res.cards.map((c) => [c.finding_id, c.role])));
    const c = res.cards[0];
    assert.equal(c.role, 'reason');
    assert.equal(c.finding_id, f1);
    assert.equal(c.card.kind, 'commit_reason');
    assert.deepEqual(optionIds(c.card), REASON_IDS);
    assert.deepEqual(entryOf(c.gate_id).approving, REASON_IDS);
    S.reasonGate = c.gate_id;
  });

  await leg('T6 an expired unanswered finding card is re-drawn; an answer given before persists', async () => {
    const f1 = S.findingIds[0];
    const f2 = S.findingIds[1];
    const reason = await A.answer(S.reasonGate, ['reject_not_true'], 'approve', SID_A);
    assert.equal(reason.ok, true, JSON.stringify(reason));
    const before = answersOf(R.roomDir, S.commitId);
    assert.equal(before[f1].status, 'rejected');
    assert.equal(before[f1].reason, 'not_true');
    assert.equal(gateLedger._internal.backdate(S.cards[f2], gateLedger.LEDGER_TTL_MS + 1000), true);
    const res = await A.door({ op: 'draw_findings', commit_id: S.commitId }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.cards.length, 1);
    assert.equal(res.cards[0].finding_id, f2);
    assert.equal(res.cards[0].role, 'finding');
    assert.notEqual(res.cards[0].gate_id, S.cards[f2]);
    const fg = draftOf(R.roomDir, S.commitId).properties.finding_gates;
    assert.equal(fg[f2].gate_id, res.cards[0].gate_id);
    S.cards[f2] = res.cards[0].gate_id;
    const after = answersOf(R.roomDir, S.commitId);
    assert.deepEqual(after[f1], before[f1]);
  });

  await leg('T7 draw_commit with a body finding unanswered refuses audit_unanswered and mints no card', async () => {
    const liveBefore = gateLedger.liveCountFor(SID_A);
    const res = await A.door({ op: 'draw_commit', commit_id: S.commitId }, SID_A);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'audit_unanswered', JSON.stringify(res));
    assert.equal(res.next, 'draw_findings');
    assert.equal(gateLedger.liveCountFor(SID_A), liveBefore);
  });

  await leg('T8 draw_commit when ready mints one kind commit card; override_mode not set', async () => {
    const f2 = S.findingIds[1];
    const ans = await A.answer(S.cards[f2], ['defer'], 'defer', SID_A);
    assert.equal(ans.ok, true, JSON.stringify(ans));
    const res = await A.door({ op: 'draw_commit', commit_id: S.commitId }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.card.kind, 'commit');
    assert.deepEqual(optionIds(res.card), DOOR_OPTION_IDS);
    assert.equal(res.card.subjectNodeId, 'decision:commit:' + S.commitId);
    assert.ok(res.card.evidenceNodeIds.indexOf(about) !== -1, 'about node is evidence');
    assert.ok(res.card.evidenceNodeIds.indexOf('audit:decision:' + S.runId) !== -1, 'audit node is evidence');
    const e = entryOf(res.gate_id);
    assert.ok(e, 'ledger entry');
    assert.equal(e.kind, 'commit');
    assert.deepEqual(e.approving, ['approve']);
    assert.notEqual(e.override_mode, true);
    S.auditedCommitGate = res.gate_id;
  });

  await leg('T9 draw_commit with override no_audit on a draft with no audit sets override_mode on the ledger entry', async () => {
    const open = await A.door({ op: 'open', about_node_id: R.claims[1], commit_verb: 'adopt', statement: 'We adopt the second fixture claim.' }, SID_A);
    assert.equal(open.ok, true, JSON.stringify(open));
    const res = await A.door({ op: 'draw_commit', commit_id: open.commit_id, override: 'no_audit' }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.card.kind, 'commit');
    assert.match(res.card.header, /without an audit/);
    const e = entryOf(res.gate_id);
    assert.equal(e.kind, 'commit');
    assert.equal(e.override_mode, true);
    S.overrideCommitGate = res.gate_id;
    S.overrideCommitId = open.commit_id;
  });

  await leg('T10 an elicitation-capable client still gets door cards on a non-elicitation rung', async () => {
    const R2 = newRoom(2);
    bindSession(SID_C, R2.slug);
    const C = boot(R2.roomDir, { caps: { elicitation: true }, surface: 'cli' });
    // Control: the same client gets the inline dialog for a plain gate_render card.
    const caps = gateModule._internal.detectClientCapabilities(C.server, { surface: 'cli' });
    assert.equal(caps.elicitation, true, 'the fake client is elicitation-capable');
    const open = await C.door({ op: 'open', about_node_id: R2.claims[0], commit_verb: 'recommend', statement: 'We recommend the fixture move.' }, SID_C);
    assert.equal(open.ok, true, JSON.stringify(open));
    const filed = await C.door({ op: 'file_audit', run_id: open.audit_request.run_id, record: validRecord(open.audit_request.run_id, open.audit_request.packet_hash) }, SID_C);
    assert.equal(filed.ok, true, JSON.stringify(filed));
    const drawn = await C.door({ op: 'draw_findings', commit_id: open.commit_id }, SID_C);
    assert.equal(drawn.ok, true, JSON.stringify(drawn));
    assert.ok(drawn.cards.length > 0);
    assert.equal(drawn.answer, undefined);
    for (const c of drawn.cards) {
      assert.equal(c.answer, undefined);
      assert.notEqual(c.renderer, 'elicitation');
      assert.equal(gateLedger.isGateLive(c.gate_id), true);
    }
    const commit = await C.door({ op: 'draw_commit', commit_id: open.commit_id, override: 'no_audit' }, SID_C);
    assert.equal(commit.ok, true, JSON.stringify(commit));
    assert.equal(commit.answer, undefined);
    assert.notEqual(commit.renderer, 'elicitation');
    assert.equal(gateLedger.isGateLive(commit.gate_id), true);
    assert.equal(C.server.elicitCalls.length, 0, 'elicitInput was never called');
  });

  await leg('T11 list returns only committed drafts; unbound is room_unbound', async () => {
    const empty = await A.door({ op: 'list' }, SID_A);
    assert.equal(empty.ok, true, JSON.stringify(empty));
    assert.deepEqual(empty.commitments, []);
    withDb(R.roomDir, (db) => {
      da.updateDoorProps(db, 'decision:commit:' + S.overrideCommitId, { commit_status: 'committed', override: 'no_audit' });
    });
    const res = await A.door({ op: 'list' }, SID_A);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.commitments.length, 1);
    const c = res.commitments[0];
    assert.equal(c.commit_id, S.overrideCommitId);
    assert.equal(c.commit_verb, 'adopt');
    assert.equal(c.about_node_id, R.claims[1]);
    assert.equal(c.mode, 'override');
    const U = boot(null);
    const unbound = await U.door({ op: 'list' }, SID_UNBOUND);
    assert.equal(unbound.ok, false);
    assert.equal(unbound.reason, 'room_unbound', JSON.stringify(unbound));
  });

  await leg('T12 a missing argument is bad_input naming it; a write op with no bound room gets the write-room refusal', async () => {
    const cases = [
      [{ op: 'open', commit_verb: 'pursue', statement: 'x' }, 'about_node_id'],
      [{ op: 'open', about_node_id: about, statement: 'x' }, 'commit_verb'],
      [{ op: 'open', about_node_id: about, commit_verb: 'pursue' }, 'statement'],
      [{ op: 'file_audit', record: {} }, 'run_id'],
      [{ op: 'file_audit', run_id: S.runId }, 'record'],
      [{ op: 'draw_findings' }, 'commit_id'],
      [{ op: 'draw_commit' }, 'commit_id'],
    ];
    for (const [input, arg] of cases) {
      const res = await A.door(input, SID_A);
      assert.equal(res.ok, false, JSON.stringify(input));
      assert.equal(res.reason, 'bad_input', JSON.stringify(res));
      assert.equal(res.argument, arg);
    }
    const U = boot(null);
    const expected = resolveMcpWriteRoom({ sessionId: SID_UNBOUND, ctx: {} });
    assert.equal(expected.ok, false, 'the unbound session has no write room');
    const writes = [
      { op: 'open', about_node_id: about, commit_verb: 'pursue', statement: 'x' },
      { op: 'file_audit', run_id: S.runId, record: {} },
      { op: 'draw_findings', commit_id: S.commitId },
      { op: 'draw_commit', commit_id: S.commitId },
    ];
    for (const input of writes) {
      const res = await U.door(input, SID_UNBOUND);
      assert.equal(res.ok, false);
      assert.equal(res.reason, expected.refusal.reason, JSON.stringify(res));
    }
  });

  await leg('T13 the connectors export declares commit_decision F.0 harness', async () => {
    const rows = gateModule.connectors.filter((x) => x.tool === 'commit_decision');
    assert.equal(rows.length, 1);
    const c = rows[0];
    assert.equal(c.surface, 'commit_decision');
    assert.equal(c.connector, 'mcp-tool');
    assert.equal(c.hitl_shape, 'F.0');
    assert.equal(c.layer, 'harness');
    assert.ok(typeof c.hitl_why === 'string' && c.hitl_why.length > 0);
    assert.ok(typeof c.layer_why === 'string' && c.layer_why.length > 0);
  });

  await leg('T14 the tool description is ASCII, has no en or em dash, and is at most 900 bytes', async () => {
    const entry = A.server.captured.get('commit_decision');
    assert.ok(entry, 'registered');
    const d = entry.description;
    assert.ok(typeof d === 'string' && d.length > 0);
    assert.ok(/^[\x20-\x7e]*$/.test(d), 'ASCII printable only');
    assert.equal(d.indexOf('\u2013'), -1);
    assert.equal(d.indexOf('\u2014'), -1);
    assert.ok(Buffer.byteLength(d, 'utf8') <= 900, 'bytes ' + Buffer.byteLength(d, 'utf8'));
  });

  // ==============================================================================
  // Task 2: T15 to T19
  // ==============================================================================

  const B = boot(R.roomDir);
  const doorOptions = [{ id: 'approve', label: 'Approve' }, { id: 'reject', label: 'Reject' }, { id: 'defer', label: 'Defer' }];

  await leg('T15 gate_render with caller kind commit and no mirror_of is commit_door_only and mints nothing', async () => {
    const before = gateLedger.liveCountFor(SID_A);
    const res = await A.render({ header: 'Forged commit', kind: 'commit', options: doorOptions, subject_node_id: 'decision:commit:' + S.commitId }, SID_A);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'commit_door_only', JSON.stringify(res));
    assert.equal(gateLedger.liveCountFor(SID_A), before);
  });

  await leg('T16 gate_render with caller kind commit_reason is commit_door_only too', async () => {
    const before = gateLedger.liveCountFor(SID_A);
    const res = await A.render({ header: 'Forged reason', kind: 'commit_reason', options: [{ id: 'reject_not_true', label: 'Not true' }, { id: 'reject_not_material', label: 'Not material' }] }, SID_A);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'commit_door_only', JSON.stringify(res));
    assert.equal(gateLedger.liveCountFor(SID_A), before);
  });

  await leg('T17 a mirror of an override commit card keeps override_mode (contract, then the mirror ledger entry)', async () => {
    const listed = await B.list({ gate_id: S.overrideCommitGate }, SID_B);
    assert.equal(listed.ok, true, JSON.stringify(listed));
    assert.equal(listed.gate.state, 'open', JSON.stringify(listed.gate));
    assert.equal(listed.gate.contract.override_mode, true);
    assert.equal(listed.gate.contract.kind, 'commit');
    const res = await B.render({ mirror_of: S.overrideCommitGate, options: doorOptions }, SID_B);
    assert.equal(res.ok, true, JSON.stringify(res));
    const e = entryOf(res.gate_id);
    assert.ok(e, 'mirror ledger entry');
    assert.equal(e.kind, 'commit');
    assert.equal(e.override_mode, true);
    assert.equal(e.mirrorOf, S.overrideCommitGate);
  });

  await leg('T18 a mirror of an audited commit card has override_mode not true', async () => {
    const listed = await B.list({ gate_id: S.auditedCommitGate }, SID_B);
    assert.equal(listed.ok, true, JSON.stringify(listed));
    assert.equal(listed.gate.contract.override_mode, false);
    const res = await B.render({ mirror_of: S.auditedCommitGate, options: doorOptions }, SID_B);
    assert.equal(res.ok, true, JSON.stringify(res));
    const e = entryOf(res.gate_id);
    assert.equal(e.kind, 'commit');
    assert.notEqual(e.override_mode, true);
  });

  await leg('T19 gate_render with kind general, strategy_goal or no kind behaves as before', async () => {
    const general = await A.render({ header: 'A general card', kind: 'general', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }] }, SID_A);
    assert.equal(general.ok, true, JSON.stringify(general));
    assert.equal(entryOf(general.gate_id).kind, 'general');
    const none = await A.render({ header: 'A card with no kind', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }] }, SID_A);
    assert.equal(none.ok, true, JSON.stringify(none));
    const goal = await A.render({ header: 'Pick the job', kind: 'strategy_goal', options: [{ id: 'a', label: 'Option A' }, { id: 'b', label: 'Option B' }] }, SID_A);
    assert.equal(goal.ok, true, JSON.stringify(goal));
    assert.equal(entryOf(goal.gate_id).kind, 'strategy_goal');
    assert.equal(entryOf(goal.gate_id).override_mode, undefined);
  });

  // ==============================================================================
  // Plan 407-06 Task 1: U1 to U12 (the commit refusal at approve)
  // ==============================================================================

  const Q = newRoom(20);
  const SID_D = 'sess-407-06-d';
  bindSession(SID_D, Q.slug);
  const QH = boot(Q.roomDir);
  let claimCursor = 0;
  let mintSeq = 0;

  // A fresh draft on the next unused fixture claim, opened through the tool.
  async function openQ(verb) {
    const about = Q.claims[claimCursor];
    claimCursor += 1;
    const res = await QH.door({ op: 'open', about_node_id: about, commit_verb: verb || 'pursue', statement: 'We commit on fixture claim ' + claimCursor + '.' }, SID_D);
    assert.equal(res.ok, true, JSON.stringify(res));
    return { commitId: res.commit_id, draftId: 'decision:commit:' + res.commit_id, runId: res.audit_request.run_id, hash: res.audit_request.packet_hash, about: about };
  }

  // A valid record with bodyCount body findings plus one backup and one drop finding.
  function recordWith(runId, hash, bodyCount) {
    const r = validRecord(runId, hash);
    const backupAndDrop = r.findings.filter((f) => f.triage !== 'body');
    const body = [];
    for (let i = 0; i < bodyCount; i += 1) {
      body.push({ text: 'Body finding ' + (i + 1) + ' of the 407-06 fixture', kind: i % 2 === 0 ? 'objection' : 'gap', triage: 'body', severity: 'major', reason: 'it conditions the commitment' });
    }
    r.findings = body.concat(backupAndDrop);
    return r;
  }

  async function fileQ(d, bodyCount) {
    const res = await QH.door({ op: 'file_audit', run_id: d.runId, record: recordWith(d.runId, d.hash, bodyCount) }, SID_D);
    assert.equal(res.ok, true, JSON.stringify(res));
    return res;
  }

  // Mint a card directly in the ledger (the plan's direct mint): subject the draft,
  // no evidence ids, approving ['approve'], override_mode only when asked.
  function mintCard(kind, subjectId, opts) {
    const o = opts || {};
    mintSeq += 1;
    const gateId = 'gate-407-06-' + kind + '-' + mintSeq;
    const card = gateRender.normalizeCard({
      gate_id: gateId,
      header: o.header || ('407-06 ' + kind + ' card ' + mintSeq),
      kind: kind,
      options: o.options || doorOptions,
      subject_node_id: subjectId || undefined,
    });
    const extra = { approving: o.approving || ['approve'] };
    if (o.override === true) extra.override_mode = true;
    assert.notEqual(gateModule._internal._mintLiveGate(gateId, card, SID_D, extra), false, 'minted');
    return gateId;
  }

  function rewriteNodeProps(id, patch) {
    withDb(Q.roomDir, (db) => {
      const row = da.readNodeRow(db, id);
      assert.ok(row, 'row ' + id);
      nodeInsert.insertNode(db, id, row.type, JSON.stringify(Object.assign({}, row.properties, patch)), { epistemic_type: row.properties.epistemic_type });
    });
  }

  function spyReadiness(impl) {
    const orig = navigation.commitReadiness;
    let calls = 0;
    navigation.commitReadiness = function (...args) {
      calls += 1;
      return impl ? impl(calls, orig, args) : orig(...args);
    };
    return { count: () => calls, restore: () => { navigation.commitReadiness = orig; } };
  }

  function assertRefused(res, code, gateId, d, opts) {
    const o = opts || {};
    assert.equal(res.ok, false, JSON.stringify(res));
    assert.equal(res.reason, code, JSON.stringify(res));
    const live = gateModule._internal._peekLiveGate(gateId, SID_D);
    assert.ok(live && live.ok !== false, 'the gate is still answerable');
    withDb(Q.roomDir, (db) => {
      assert.equal(navigation.readGateAnswerAnchor(db, gateId).found, false, 'no anchor written');
      assert.equal(da.readNodeRow(db, 'decision:gate:' + gateId), null, 'no decision node');
      const draft = da.readDraft(db, d.commitId);
      if (o.confirmedElsewhere !== true) assert.equal(draft.review_status, 'proposed');
      assert.equal(Object.prototype.hasOwnProperty.call(draft.properties, 'commit_status'), false, 'no commit_status');
    });
  }

  function assertDraftUntouched(d) {
    const draft = draftOf(Q.roomDir, d.commitId);
    assert.equal(draft.review_status, 'proposed');
    assert.equal(Object.prototype.hasOwnProperty.call(draft.properties, 'commit_status'), false);
  }

  await leg('U1 audit_required: a draft with no audit refuses the approve and writes nothing', async () => {
    const d = await openQ();
    const gateId = mintCard('commit', d.draftId);
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'audit_required', gateId, d);
    assert.ok(typeof res.message === 'string' && res.message.length > 0, 'plain message');
  });

  await leg('U2 audit_run_unknown: current_run_id names a dar id with no request row', async () => {
    const d = await openQ();
    const fake = 'dar_0123456789abcdef';
    withDb(Q.roomDir, (db) => {
      nodeInsert.insertNode(db, 'audit:decision:' + fake, 'audit', JSON.stringify({ commit_id: d.commitId, run_id: fake, packet_hash: d.hash, record_valid: true }), { epistemic_type: 'observation', review_status: 'confirmed', created_by: 'system' });
      da.updateDoorProps(db, d.draftId, { current_run_id: fake });
    });
    const gateId = mintCard('commit', d.draftId);
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'audit_run_unknown', gateId, d);
  });

  await leg('U3 audit_packet_mismatch: the audit node packet_hash differs from the request', async () => {
    const d = await openQ();
    await fileQ(d, 0);
    rewriteNodeProps('audit:decision:' + d.runId, { packet_hash: '0'.repeat(64) });
    const gateId = mintCard('commit', d.draftId);
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'audit_packet_mismatch', gateId, d);
  });

  await leg('U4 audit_incomplete: the audit node record_valid is false', async () => {
    const d = await openQ();
    await fileQ(d, 0);
    rewriteNodeProps('audit:decision:' + d.runId, { record_valid: false });
    const gateId = mintCard('commit', d.draftId);
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'audit_incomplete', gateId, d);
  });

  await leg('U5 audit_stale: the about node text changed after the audit, audit_attempts 1', async () => {
    const d = await openQ();
    await fileQ(d, 0);
    rewriteNodeProps(d.about, { text: 'The about node was rewritten after the audit (407-06 U5).' });
    assert.equal(draftOf(Q.roomDir, d.commitId).properties.audit_attempts, 1);
    const gateId = mintCard('commit', d.draftId);
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'audit_stale', gateId, d);
  });

  await leg('U6 audit_attempts_exhausted: the same with audit_attempts 2', async () => {
    const d = await openQ();
    await fileQ(d, 0);
    rewriteNodeProps(d.about, { text: 'The about node was rewritten after the audit (407-06 U6).' });
    withDb(Q.roomDir, (db) => { da.updateDoorProps(db, d.draftId, { audit_attempts: 2 }); });
    const gateId = mintCard('commit', d.draftId);
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'audit_attempts_exhausted', gateId, d);
  });

  await leg('U7 audit_unanswered: one body finding has no answer', async () => {
    const d = await openQ();
    await fileQ(d, 1);
    const gateId = mintCard('commit', d.draftId);
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'audit_unanswered', gateId, d);
    assert.match(res.message, /draw_findings/);
  });

  await leg('U8 commit_confirmed_elsewhere: another caller confirmed the draft; open then mints a new draft', async () => {
    const d = await openQ('adopt');
    withDb(Q.roomDir, (db) => {
      const c = navigation.confirmNode(db, d.draftId, 'navigator', 'confirmed by another caller (407-06 U8)');
      assert.equal(c.ok, true, JSON.stringify(c));
    });
    const gateId = mintCard('commit', d.draftId, { override: true });
    const res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    assertRefused(res, 'commit_confirmed_elsewhere', gateId, d, { confirmedElsewhere: true });
    const again = await QH.door({ op: 'open', about_node_id: d.about, commit_verb: 'adopt', statement: 'We adopt it again.' }, SID_D);
    assert.equal(again.ok, true, JSON.stringify(again));
    assert.equal(again.existing, false);
    assert.notEqual(again.commit_id, d.commitId);
  });

  await leg('U9 in-transaction refusal: readiness passes before the transaction and fails inside it', async () => {
    const d = await openQ();
    const gateId = mintCard('commit', d.draftId);
    const spy = spyReadiness((n) => (n === 1 ? { ok: true, mode: 'override', run_id: null, answers: {} } : { ok: false, reason: 'audit_unanswered' }));
    let res;
    try {
      res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    } finally {
      spy.restore();
    }
    assert.equal(spy.count(), 2, 'one pre-transaction and one in-transaction check');
    assertRefused(res, 'audit_unanswered', gateId, d);
  });

  await leg('U10 reject and defer verdicts on a commit card are not checked and write their anchor as before', async () => {
    const d = await openQ();
    const g1 = mintCard('commit', d.draftId);
    const g2 = mintCard('commit', d.draftId);
    const spy = spyReadiness(null);
    let rj;
    let df;
    try {
      rj = await QH.answer(g1, ['reject'], 'reject', SID_D);
      df = await QH.answer(g2, ['defer'], 'defer', SID_D);
    } finally {
      spy.restore();
    }
    assert.equal(rj.ok, true, JSON.stringify(rj));
    assert.equal(df.ok, true, JSON.stringify(df));
    assert.equal(spy.count(), 0, 'commitReadiness not called');
    withDb(Q.roomDir, (db) => {
      assert.equal(navigation.readGateAnswerAnchor(db, g1).found, true);
      assert.equal(navigation.readGateAnswerAnchor(db, g1).verdict, 'reject');
      assert.equal(navigation.readGateAnswerAnchor(db, g2).found, true);
      assert.equal(navigation.readGateAnswerAnchor(db, g2).verdict, 'defer');
    });
    assertDraftUntouched(d);
  });

  await leg('U11 a general card whose subject is the draft cannot confirm it (subject_not_claim)', async () => {
    const d = await openQ();
    const gateId = mintCard('general', d.draftId, { options: [{ id: 'approve', label: 'Approve' }, { id: 'reject', label: 'Reject' }] });
    const spy = spyReadiness(null);
    let res;
    try {
      res = await QH.answer(gateId, ['approve'], 'approve', SID_D);
    } finally {
      spy.restore();
    }
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.reasoning_node.subject_skip_reason, 'subject_not_claim', JSON.stringify(res.reasoning_node));
    assert.equal(res.commitment, undefined);
    assert.equal(spy.count(), 0);
    assertDraftUntouched(d);
  });

  await leg('U12 a kind general and a kind strategy_goal card approve as before; commitReadiness is never called', async () => {
    const spy = spyReadiness(null);
    let gen;
    let goal;
    try {
      const g1 = mintCard('general', null, { options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }], approving: ['yes'] });
      gen = await QH.answer(g1, ['yes'], 'approve', SID_D);
      const g2 = mintCard('strategy_goal', null, { options: [{ id: 'keep', label: 'Keep the job' }, { id: 'change', label: 'Change it' }], approving: ['keep'] });
      goal = await QH.answer(g2, ['keep'], 'approve', SID_D);
    } finally {
      spy.restore();
    }
    assert.equal(gen.ok, true, JSON.stringify(gen));
    assert.equal(gen.ratified, true);
    assert.equal(gen.commitment, undefined);
    assert.equal(goal.ok, true, JSON.stringify(goal));
    assert.equal(goal.ratified, true);
    assert.ok(goal.strategy_ratification, 'the strategy card keeps its own ratification key');
    assert.equal(spy.count(), 0);
  });

  console.log('\npassed=' + passed + ' failed=' + failed);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.log('FAIL harness: ' + (err && err.stack ? err.stack : String(err)));
  process.exit(1);
});
