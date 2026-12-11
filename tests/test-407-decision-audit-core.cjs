#!/usr/bin/env node
'use strict';

/**
 * Phase 407 plan 03 (task T6) -- the commit door core, lib/core/navigation/decision-audit.cjs.
 * ==========================================================================
 * Legs C1 to C24 (407-03-PLAN.md). Every leg runs on a hermetic fixture room under a temp
 * HOME (tests/helpers/fixture-room-369.cjs buildRoom369). No network, no Brain (Canon Part 8).
 * Test writes go through the navigation writers or lib/core/node-insert.cjs only (Canon Part 9).
 *
 * Output: one "ok <leg>" line per passing leg, one "FAIL <leg>" line per failing leg.
 * Exit 0 when every leg passes, 1 otherwise. Hyphens only, no em or en dash. CJS.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos407-03-'));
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
const nodeInsert = require(path.join(REPO, 'lib', 'core', 'node-insert.cjs'));
const { buildRoom369 } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));

const MODULE_PATH = path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs');
let da = null;
let loadError = null;
try {
  da = require(MODULE_PATH);
} catch (err) {
  loadError = err;
}

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try {
    if (!da) throw new Error('module not loaded: ' + String(loadError && loadError.message).split('\n')[0]);
    fn();
    passed += 1;
    console.log('ok ' + name);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    console.log('FAIL ' + name);
    console.log('    ' + msg.split('\n').slice(0, 6).join('\n    '));
  }
}

// -- fixture helpers -------------------------------------------------------------
let roomSeq = 0;
function newRoom(claimCount, opts) {
  roomSeq += 1;
  const o = opts || {};
  const seed = [];
  for (let i = 0; i < (claimCount || 0); i += 1) {
    seed.push({ kind: 'claim', text: 'Door core 407-03 claim ' + roomSeq + '-' + i + ' stays in this fixture room.', variant: roomSeq + '-' + i });
  }
  const built = buildRoom369({
    tmpDir: path.join(TMP, 'rooms', 'r' + roomSeq),
    slug: 'r' + roomSeq,
    variant: 'wide',
    migrate: o.migrate === false ? false : true,
    seed: o.migrate === false ? undefined : seed,
  });
  let claims = [];
  if (o.migrate !== false) {
    claims = withDb(built.roomDir, (db) => db.prepare("SELECT id FROM nodes WHERE id LIKE 'claim:%' ORDER BY rowid").all().map((r) => r.id));
  }
  return { roomDir: built.roomDir, claims: claims };
}

function withDb(roomDir, fn) {
  const db = roomDbMod.openRoomDb(roomDir);
  try { return fn(db); } finally { roomDbMod.closeRoomDb(db); }
}

function rawRow(db, id) {
  return db.prepare('SELECT id, type, review_status, properties, last_seen_at FROM nodes WHERE id = ?').get(id);
}

function propsOf(db, id) {
  const r = rawRow(db, id);
  return r ? JSON.parse(r.properties) : null;
}

function sleepMs(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { /* busy wait, test only */ }
}

function parseAgentLine(prefix) {
  const text = fs.readFileSync(path.join(REPO, 'agents', 'decision-auditor.md'), 'utf8');
  const line = text.split('\n').find((l) => l.startsWith(prefix));
  if (!line) throw new Error('agent line missing: ' + prefix);
  return line.slice(prefix.length).split(',').map((s) => s.trim()).filter((s) => s.length > 0);
}

// ================================================================================
// Task 1: C1 to C9
// ================================================================================

leg('C1 RECORD_KEYS and REFUSAL_CODES equal the agent file lines, in order', () => {
  assert.deepEqual(Array.from(da.CONSTANTS.RECORD_KEYS), parseAgentLine('RECORD_KEYS:'));
  assert.deepEqual(Array.from(da.CONSTANTS.REFUSAL_CODES), parseAgentLine('REFUSAL_CODES:'));
  assert.equal(Object.isFrozen(da.CONSTANTS), true, 'CONSTANTS frozen');
  assert.equal(Object.isFrozen(da.CONSTANTS.RECORD_KEYS), true, 'RECORD_KEYS frozen');
  assert.equal(da.CONSTANTS.DOOR_PROPS.length, 10);
});

leg('C2 run and commit ids have the fixed form and do not repeat', () => {
  const runs = new Set();
  const commits = new Set();
  for (let i = 0; i < 100; i += 1) {
    const r = da.newRunId();
    const c = da.newCommitId();
    assert.match(r, /^dar_[0-9a-f]{16}$/);
    assert.match(c, /^cmt_[0-9a-f]{16}$/);
    runs.add(r);
    commits.add(c);
  }
  assert.equal(runs.size, 100);
  assert.equal(commits.size, 100);
});

leg('C3 canonical JSON sorts keys recursively, keeps array order; packetHash is sha256 hex', () => {
  const a = da.canonicalJson({ b: 1, a: { d: [3, 1], c: 'x' } });
  const b = da.canonicalJson({ a: { c: 'x', d: [3, 1] }, b: 1 });
  assert.equal(a, b);
  assert.equal(a, '{"a":{"c":"x","d":[3,1]},"b":1}');
  assert.equal(da.canonicalJson([2, 1, { z: 1, y: undefined }]), '[2,1,{"z":1}]');
  const h = da.packetHash({ b: 1, a: { d: [3, 1], c: 'x' } });
  assert.match(h, /^[0-9a-f]{64}$/);
  assert.equal(h, crypto.createHash('sha256').update(Buffer.from(a, 'utf8')).digest('hex'));
});

function seedDraft(db, about, verb) {
  const commitId = da.newCommitId();
  const draftId = da.writeDraft(db, { commitId: commitId, aboutNodeId: about, commitVerb: verb || 'pursue', statement: 'We pursue the fixture opportunity.' });
  return { commitId: commitId, draftId: draftId };
}

leg('C4 the digest ignores door-written props and a last_seen_at re-upsert', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const d = seedDraft(db, r.claims[0]);
    const before = da.nodeDigest(db, d.draftId);
    assert.match(before, /^[0-9a-f]{64}$/);
    da.updateDoorProps(db, d.draftId, { current_run_id: 'dar_0000000000000001', finding_gates: { 'finding:x:1': { gate_id: 'g1', reason_gate_id: null } } });
    assert.equal(da.nodeDigest(db, d.draftId), before, 'door props change nothing');
    const row1 = rawRow(db, d.draftId);
    sleepMs(3);
    nodeInsert.insertNode(db, d.draftId, 'decision', row1.properties, { epistemic_type: 'recommendation' });
    const row2 = rawRow(db, d.draftId);
    assert.ok(Number(row2.last_seen_at) > Number(row1.last_seen_at), 'last_seen_at moved');
    assert.equal(da.nodeDigest(db, d.draftId), before, 'last_seen_at changes nothing');
    assert.equal(da.nodeDigest(db, 'claim:does-not-exist'), null);
  });
});

leg('C5 the digest changes when review_status changes (confirmNode on a claim)', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const before = da.nodeDigest(db, r.claims[0]);
    const res = navigation.confirmNode(db, r.claims[0], 'navigator', 'test 407-03 C5');
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(rawRow(db, r.claims[0]).review_status, 'confirmed');
    assert.notEqual(da.nodeDigest(db, r.claims[0]), before);
  });
});

leg('C6 updateDoorProps keeps review_status and epistemic_type and merges the patch', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const d = seedDraft(db, r.claims[0]);
    da.updateDoorProps(db, d.draftId, { audit_attempts: 2 });
    da.updateDoorProps(db, d.draftId, { current_run_id: 'dar_00000000000000aa' });
    const row = rawRow(db, d.draftId);
    const p = JSON.parse(row.properties);
    assert.equal(row.review_status, 'proposed');
    assert.equal(row.type, 'decision');
    assert.equal(p.epistemic_type, 'recommendation');
    assert.equal(p.audit_attempts, 2);
    assert.equal(p.current_run_id, 'dar_00000000000000aa');
    assert.equal(p.text, 'We pursue the fixture opportunity.');
    assert.equal(p.commit_id, d.commitId);
    assert.equal(p.about_node_id, r.claims[0]);
    // Nested in a caller's transaction: no second BEGIN.
    navigation.withRoomTx(db, () => { da.updateDoorProps(db, d.draftId, { conditions: [] }); });
    assert.deepEqual(propsOf(db, d.draftId).conditions, []);
  });
});

leg('C7 updateDoorProps refuses a key outside DOOR_PROPS and writes nothing', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const d = seedDraft(db, r.claims[0]);
    const before = rawRow(db, d.draftId).properties;
    assert.throws(() => da.updateDoorProps(db, d.draftId, { text: 'rewritten' }), /door/i);
    assert.throws(() => da.updateDoorProps(db, d.draftId, { current_run_id: 'dar_0000000000000002', review_status: 'confirmed' }), /door/i);
    assert.equal(rawRow(db, d.draftId).properties, before);
    assert.throws(() => da.updateDoorProps(db, 'decision:commit:cmt_missing', { audit_attempts: 2 }));
  });
});

leg('C8 writeDraft writes the draft shape; findOpenDraft finds it by about node and verb', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const d = seedDraft(db, r.claims[0], 'pursue');
    assert.equal(d.draftId, 'decision:commit:' + d.commitId);
    const row = rawRow(db, d.draftId);
    const p = JSON.parse(row.properties);
    assert.equal(row.type, 'decision');
    assert.equal(row.review_status, 'proposed');
    assert.equal(p.epistemic_type, 'recommendation');
    assert.equal(p.audit_attempts, 1);
    assert.equal(p.commit_verb, 'pursue');
    const found = da.findOpenDraft(db, r.claims[0], 'pursue');
    assert.ok(found, 'found');
    assert.equal(found.id, d.draftId);
    assert.equal(da.findOpenDraft(db, r.claims[0], 'adopt'), null);
    assert.equal(da.readDraft(db, d.commitId).id, d.draftId);
    assert.equal(da.draftIdOf(d.commitId), d.draftId);
    assert.equal(da.commitIdOfDraft(d.draftId), d.commitId);
    // A committed draft is not open.
    da.updateDoorProps(db, d.draftId, { commit_status: 'committed' });
    assert.equal(da.findOpenDraft(db, r.claims[0], 'pursue'), null);
  });
});

leg('C9 revisionOrNull is null with no change feed and a number with one', () => {
  const plain = newRoom(0, { migrate: false });
  const { DatabaseSync } = require('node:sqlite');
  const raw = new DatabaseSync(path.join(plain.roomDir, '.mindrian', 'room.db'), { readOnly: true });
  try {
    assert.equal(raw.prepare("SELECT COUNT(*) AS c FROM sqlite_master WHERE name = 'room_change_log'").get().c, 0, 'no feed');
    assert.equal(da.revisionOrNull(raw, 'claim:any'), null);
  } finally {
    raw.close();
  }
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const d = seedDraft(db, r.claims[0]);
    const rev = da.revisionOrNull(db, d.draftId);
    assert.equal(typeof rev, 'number');
    assert.ok(rev > 0, 'a feed row exists for the draft: ' + rev);
  });
});

// ================================================================================
// Task 2: C10 to C18
// ================================================================================

function edge(db, source, target, type) {
  const res = navigation.writeEdge(db, { source_id: source, target_id: target, edge_type: type, properties: { origin: 'test-407-03' } });
  if (!res || res.ok !== true) throw new Error('edge seed failed: ' + JSON.stringify(res));
}

function writeSource(db, tag) {
  const res = navigation.writeEvidenceClaim(db, {
    topic: 'fixture source ' + tag,
    source: 'fixture-407-03',
    url: 'https://example.org/fixture-407-03/' + tag,
    retrieved_at: '2026-12-11',
    evidence_tier: 'Academic',
    summary: 'fixture source ' + tag,
    sessionId: 'fixture-407-03-src-' + tag,
  });
  if (!res || res.ok !== true) throw new Error('source seed failed: ' + JSON.stringify(res));
  return res.node_id || res.id;
}

function countRequests(db) {
  return db.prepare(
    "SELECT COUNT(*) AS c FROM nodes WHERE type = 'memory_event' AND json_extract(properties, '$.event_type') = 'decision_audit_requested'"
  ).get().c;
}

function countLike(db, like) {
  return db.prepare('SELECT COUNT(*) AS c FROM nodes WHERE id LIKE ?').get(like).c;
}

function openDraft(db, roomDir, about, verb) {
  const res = da.openCommitDraft(db, roomDir, { aboutNodeId: about, commitVerb: verb || 'pursue', statement: 'We pursue the fixture opportunity.' });
  if (!res || res.ok !== true) throw new Error('openCommitDraft failed: ' + JSON.stringify(res));
  return res;
}

function validRecord(runId, hash, over) {
  const rec = {
    run_id: runId,
    packet_hash: hash,
    fresh_context_claimed: true,
    constraints: { items: [{ text: 'Budget is fixed', source_node_id: 'claim:x', gap: null }, { text: 'Lead time', source_node_id: null, gap: 'supplier quote; ask procurement' }] },
    headline: { low: 1, base: 2, high: '3 units' },
    alternative: { text: 'Do nothing', tested_on: 'the same budget' },
    failure: { driver: 'adoption rate', threshold: 'below 10 percent' },
    consistency: { holds: true, fix: null },
    gates: [
      { metric: 'pilot users', threshold: 20, when: 'week 4', action: 'stop' },
      { metric: 'cost per unit', threshold: 'under 5', when: 'month 2', action: 'rescope' },
    ],
    findings: [
      { text: 'The budget source is one estimate', kind: 'objection', triage: 'body', severity: 'blocker', reason: 'it decides the scale' },
      { text: 'No competitor data', kind: 'gap', triage: 'backup', severity: 'minor', reason: null },
      { text: 'Logo colour', kind: 'objection', triage: 'drop', severity: 'minor', reason: 'does not bear on the commitment' },
    ],
  };
  return Object.assign(rec, over || {});
}

leg('C10 buildAuditPacketFrom: about node, depth-1 neighbours over three edge types, ledger, cap', () => {
  const r = newRoom(4);
  withDb(r.roomDir, (db) => {
    const [about, c1, c2, c3] = r.claims;
    const src = writeSource(db, 'c10');
    edge(db, c1, about, 'SUPPORTS');
    edge(db, about, c2, 'INFORMS');
    edge(db, about, src, 'SOURCED_FROM');
    edge(db, c1, src, 'SOURCED_FROM');
    edge(db, c3, about, 'CONTRADICTS');
    const ev = navigation.logMemoryEvent(db, 'decision_audit_requested', { run_id: 'dar_c10', dedupe_key: 'decision_audit:dar_c10' });
    assert.equal(ev.ok, true);
    edge(db, about, ev.eventId, 'INFORMS');
    const packet = da.buildAuditPacketFrom(db, { aboutNodeId: about, statement: 'We pursue X.', commitVerb: 'pursue', problemType: null });
    assert.equal(packet.schema, 'mos.decision-audit-packet/1');
    assert.equal(packet.statement, 'We pursue X.');
    assert.equal(packet.commit_verb, 'pursue');
    assert.equal(packet.about.id, about);
    assert.equal(packet.about.type, 'claim');
    assert.equal(packet.about.review_status, 'proposed');
    assert.equal(typeof packet.about.text, 'string');
    assert.equal(packet.problem_type, null);
    const got = packet.neighbours.map((n) => n.edge_type + '|' + n.direction + '|' + n.id);
    const want = ['INFORMS|out|' + c2, 'SOURCED_FROM|out|' + src, 'SUPPORTS|in|' + c1];
    assert.deepEqual(got, want);
    const nc1 = packet.neighbours.find((n) => n.id === c1);
    assert.ok(Array.isArray(nc1.source_ledger), 'claim neighbour carries source_ledger');
    assert.ok(nc1.source_ledger.some((s) => s.node_id === src), 'ledger names the source');
    assert.equal(nc1.has_sourced_from, undefined);
    const nsrc = packet.neighbours.find((n) => n.id === src);
    assert.equal(nsrc.has_sourced_from, false);
    assert.equal(nsrc.source_ledger, undefined);
    assert.equal(packet.neighbours_omitted, 0);
    // Stable across calls.
    assert.equal(da.packetHash(packet), da.packetHash(da.buildAuditPacketFrom(db, { aboutNodeId: about, statement: 'We pursue X.', commitVerb: 'pursue', problemType: null })));
  });
  const big = newRoom(1);
  withDb(big.roomDir, (db) => {
    const about = big.claims[0];
    for (let i = 0; i < 45; i += 1) {
      const id = 'assumption:c10-cap-' + String(i).padStart(2, '0');
      nodeInsert.insertNode(db, id, 'assumption', JSON.stringify({ text: 'cap ' + i }), { epistemic_type: 'assumption' });
      edge(db, about, id, 'INFORMS');
    }
    const packet = da.buildAuditPacketFrom(db, { aboutNodeId: about, statement: 'S', commitVerb: 'adopt' });
    assert.equal(packet.neighbours.length, 40);
    assert.equal(packet.neighbours_omitted, 5);
    assert.equal(packet.neighbours[0].id, 'assumption:c10-cap-00');
  });
});

leg('C11 readProblemType: jtbd goal rung first, then an explicit STATE.md field, else null', () => {
  const a = newRoom(0);
  fs.mkdirSync(path.join(a.roomDir, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(a.roomDir, '.mindrian', 'jtbd-state.json'), JSON.stringify({ goal: { rung: 'IllDefined' } }));
  fs.writeFileSync(path.join(a.roomDir, 'STATE.md'), '# a\n\ncomplexity: wicked\n');
  assert.deepEqual(da.readProblemType(a.roomDir), { value: 'IllDefined', source: 'jtbd_goal' });
  const b = newRoom(0);
  fs.writeFileSync(path.join(b.roomDir, 'STATE.md'), '---\ncomplexity: wicked\n---\n# b\n');
  assert.deepEqual(da.readProblemType(b.roomDir), { definition: null, complexity: 'wicked', source: 'state_md' });
  const c = newRoom(0);
  fs.writeFileSync(path.join(c.roomDir, '.mindrian', 'jtbd-state.json'), JSON.stringify({ goal: { rung: 'not-a-rung' } }));
  assert.equal(da.readProblemType(c.roomDir), null);
  assert.equal(da.readProblemType(path.join(TMP, 'no-such-room')), null);
});

leg('C12 openCommitDraft writes one draft and one request and returns the audit request and dispatch', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const res = openDraft(db, r.roomDir, r.claims[0]);
    assert.equal(res.existing, false);
    assert.match(res.commit_id, /^cmt_[0-9a-f]{16}$/);
    assert.equal(res.draft_id, 'decision:commit:' + res.commit_id);
    assert.ok(rawRow(db, res.draft_id), 'draft written');
    assert.equal(countRequests(db), 1);
    const ar = res.audit_request;
    assert.match(ar.run_id, /^dar_[0-9a-f]{16}$/);
    assert.equal(ar.packet_hash, da.packetHash(ar.packet));
    assert.deepEqual(res.dispatch, { requires_host_dispatch: true, agent: 'decision-auditor', run_id: ar.run_id, verdict: null });
    const req = da.readAuditRequest(db, ar.run_id);
    assert.ok(req, 'request stored');
    assert.equal(req.commit_id, res.commit_id);
    assert.equal(req.about_node_id, r.claims[0]);
    assert.equal(req.packet_hash, ar.packet_hash);
    assert.equal(req.dedupe_key, 'decision_audit:' + ar.run_id);
    assert.equal(typeof req.subject_revision.draft, 'number');
    assert.equal(typeof req.subject_revision.about, 'number');
    assert.match(req.subject_digest.draft, /^[0-9a-f]{64}$/);
    assert.match(req.subject_digest.about, /^[0-9a-f]{64}$/);
    assert.equal(typeof req.requested_at, 'string');
    assert.equal(da.readLatestRequestForCommit(db, res.commit_id).run_id, ar.run_id);
  });
});

leg('C13 a second open for the same about node and verb is idempotent', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const first = openDraft(db, r.roomDir, r.claims[0]);
    const second = openDraft(db, r.roomDir, r.claims[0]);
    assert.equal(second.existing, true);
    assert.equal(second.commit_id, first.commit_id);
    assert.equal(second.audit_request.run_id, first.audit_request.run_id);
    assert.equal(second.audit_request.packet_hash, first.audit_request.packet_hash);
    assert.equal(countRequests(db), 1, 'no second request row');
    assert.equal(countLike(db, 'decision:commit:%'), 1);
  });
});

leg('C14 openCommitDraft refuses an unknown about node, a bad verb and a draft as about node', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    assert.equal(da.openCommitDraft(db, r.roomDir, { aboutNodeId: 'claim:nope', commitVerb: 'pursue', statement: 'S' }).reason, 'about_node_unknown');
    assert.equal(da.openCommitDraft(db, r.roomDir, { aboutNodeId: r.claims[0], commitVerb: 'decide', statement: 'S' }).reason, 'bad_verb');
    assert.equal(da.openCommitDraft(db, r.roomDir, { aboutNodeId: r.claims[0], commitVerb: 'pursue', statement: '  ' }).reason, 'bad_statement');
    const first = openDraft(db, r.roomDir, r.claims[0]);
    const refused = da.openCommitDraft(db, r.roomDir, { aboutNodeId: first.draft_id, commitVerb: 'adopt', statement: 'S' });
    assert.equal(refused.ok, false);
    assert.equal(refused.reason, 'about_node_is_draft');
    assert.equal(countRequests(db), 1);
  });
});

leg('C15 validateRecord refuses each broken rule with its code and accepts a complete record', () => {
  const req = { run_id: 'dar_00000000000000c1', packet_hash: 'a'.repeat(64) };
  const ok = validRecord(req.run_id, req.packet_hash);
  assert.deepEqual(da.validateRecord(ok, req), { ok: true });
  const inc = (mut, label) => {
    const rec = JSON.parse(JSON.stringify(ok));
    mut(rec);
    const res = da.validateRecord(rec, req);
    assert.equal(res.ok, false, label);
    assert.equal(res.reason, 'audit_incomplete', label + ': ' + JSON.stringify(res));
    assert.equal(typeof res.detail, 'string', label + ' names the rule');
  };
  inc((r) => { delete r.headline; }, 'missing section');
  inc((r) => { r.alternative = { na_reason: '' }; }, 'empty na_reason');
  inc((r) => { r.consistency = { holds: false, fix: null }; }, 'holds false without fix');
  inc((r) => { r.gates = r.gates.slice(0, 1); }, 'one gate');
  inc((r) => { r.gates = [0, 1, 2, 3, 4, 5].map((i) => ({ metric: 'm' + i, threshold: i, when: 'w', action: 'a' })); }, 'six gates');
  inc((r) => { delete r.gates[1].when; }, 'gate missing a field');
  inc((r) => { r.findings[0].reason = null; }, 'body finding without reason');
  inc((r) => { r.findings[2].reason = ''; }, 'drop finding without reason');
  inc((r) => { r.extra = 1; }, 'unknown top-level key');
  inc((r) => { r.constraints.items[1].gap = null; }, 'constraint with neither source nor gap');
  assert.equal(da.validateRecord(ok, null).reason, 'audit_run_unknown');
  assert.equal(da.validateRecord(validRecord('dar_00000000000000c2', req.packet_hash), req).reason, 'audit_run_unknown');
  assert.equal(da.validateRecord(validRecord(req.run_id, 'b'.repeat(64)), req).reason, 'audit_packet_mismatch');
  // The na forms are accepted.
  const na = validRecord(req.run_id, req.packet_hash, {
    constraints: { na_reason: 'no constraints recorded' },
    headline: { na_reason: 'no number' },
    failure: { tensions: ['speed against cost'] },
    findings: [],
  });
  assert.deepEqual(da.validateRecord(na, req), { ok: true });
});

leg('C16 fileAuditRecord writes the audit, finding and watch nodes and sets current_run_id', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const o = openDraft(db, r.roomDir, r.claims[0]);
    const ar = o.audit_request;
    const rec = validRecord(ar.run_id, ar.packet_hash);
    const res = da.fileAuditRecord(db, { runId: ar.run_id, record: rec });
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.replayed, false);
    const auditId = 'audit:decision:' + ar.run_id;
    const audit = rawRow(db, auditId);
    assert.ok(audit, 'audit node');
    assert.equal(audit.type, 'audit');
    assert.equal(audit.review_status, 'confirmed');
    const ap = JSON.parse(audit.properties);
    assert.equal(ap.commit_id, o.commit_id);
    assert.equal(ap.run_id, ar.run_id);
    assert.equal(ap.packet_hash, ar.packet_hash);
    assert.equal(ap.record_hash, da.packetHash(rec));
    assert.equal(ap.record_valid, true);
    assert.equal(ap.fresh_context_claimed, true);
    assert.equal(ap.counts.findings, 3);
    assert.equal(ap.counts.gates, 2);
    assert.equal(ap.counts.body, 1);
    assert.equal(db.prepare('SELECT COUNT(*) AS c FROM edges WHERE source = ? OR target = ?').get(auditId, auditId).c, 0, 'no edge on the audit node');
    for (let n = 1; n <= 3; n += 1) {
      const fid = 'finding:' + ar.run_id + ':' + n;
      const f = rawRow(db, fid);
      assert.ok(f, fid);
      assert.equal(f.type, 'claim');
      assert.equal(f.review_status, 'proposed');
      const fp = JSON.parse(f.properties);
      assert.equal(fp.epistemic_type, 'model_derived_assertion');
      assert.equal(fp.text, rec.findings[n - 1].text);
      assert.equal(fp.triage, rec.findings[n - 1].triage);
      const e = db.prepare("SELECT properties FROM edges WHERE source = ? AND target = ? AND type = 'INFORMS'").get(fid, o.draft_id);
      assert.ok(e, 'INFORMS edge for ' + fid);
      assert.equal(JSON.parse(e.properties).audit_stance, rec.findings[n - 1].kind);
    }
    for (let n = 1; n <= 2; n += 1) {
      const wid = 'watch:' + ar.run_id + ':' + n;
      const w = rawRow(db, wid);
      assert.ok(w, wid);
      assert.equal(w.type, 'assumption');
      const e = db.prepare("SELECT properties FROM edges WHERE source = ? AND target = ? AND type = 'INFORMS'").get(wid, o.draft_id);
      assert.ok(e, 'INFORMS edge for ' + wid);
      assert.equal(JSON.parse(e.properties).audit_stance, 'watch');
    }
    assert.equal(propsOf(db, o.draft_id).current_run_id, ar.run_id);
    assert.equal(rawRow(db, o.draft_id).review_status, 'proposed');
  });
});

leg('C17 filing writes no verification record on the about node', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const o = openDraft(db, r.roomDir, r.claims[0]);
    const before = rawRow(db, r.claims[0]);
    const res = da.fileAuditRecord(db, { runId: o.audit_request.run_id, record: validRecord(o.audit_request.run_id, o.audit_request.packet_hash) });
    assert.equal(res.ok, true, JSON.stringify(res));
    const after = rawRow(db, r.claims[0]);
    assert.equal(after.properties, before.properties);
    assert.equal(after.review_status, before.review_status);
  });
});

leg('C18 only the newest request of a commit can be filed; a same-record refile replays', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const o = openDraft(db, r.roomDir, r.claims[0]);
    const run1 = o.audit_request;
    sleepMs(3);
    const run2 = da.newRunId();
    da.recordAuditRequest(db, {
      run_id: run2,
      commit_id: o.commit_id,
      about_node_id: r.claims[0],
      subject_revision: { draft: null, about: null },
      subject_digest: { draft: da.nodeDigest(db, o.draft_id), about: da.nodeDigest(db, r.claims[0]) },
      packet_hash: run1.packet_hash,
      requested_at: new Date().toISOString(),
    });
    assert.equal(da.readLatestRequestForCommit(db, o.commit_id).run_id, run2);
    const stale = da.fileAuditRecord(db, { runId: run1.run_id, record: validRecord(run1.run_id, run1.packet_hash) });
    assert.equal(stale.ok, false);
    assert.equal(stale.reason, 'audit_run_unknown');
    assert.equal(countLike(db, 'audit:decision:%'), 0);
    const unknown = da.fileAuditRecord(db, { runId: 'dar_ffffffffffffffff', record: validRecord('dar_ffffffffffffffff', run1.packet_hash) });
    assert.equal(unknown.reason, 'audit_run_unknown');
    const rec = validRecord(run2, run1.packet_hash);
    const first = da.fileAuditRecord(db, { runId: run2, record: rec });
    assert.equal(first.ok, true, JSON.stringify(first));
    const nodes = db.prepare('SELECT COUNT(*) AS c FROM nodes').get().c;
    const edges = db.prepare('SELECT COUNT(*) AS c FROM edges').get().c;
    const again = da.fileAuditRecord(db, { runId: run2, record: JSON.parse(JSON.stringify(rec)) });
    assert.equal(again.ok, true, JSON.stringify(again));
    assert.equal(again.replayed, true);
    assert.equal(db.prepare('SELECT COUNT(*) AS c FROM nodes').get().c, nodes);
    assert.equal(db.prepare('SELECT COUNT(*) AS c FROM edges').get().c, edges);
  });
});

// ================================================================================
// Task 3: C19 to C24
// ================================================================================

function rewriteNode(db, id, mutate) {
  const row = rawRow(db, id);
  const p = JSON.parse(row.properties);
  mutate(p);
  nodeInsert.insertNode(db, id, row.type, JSON.stringify(p), { epistemic_type: p.epistemic_type });
}

function answerGate(db, gateId, chosen, verdict) {
  const res = navigation.logMemoryEvent(db, 'mcp_client_event_logged', {
    label: 'gate_answer',
    gate_id: gateId,
    chosen: chosen,
    verdict: verdict,
    answered_via: 'mcp_relayed',
    dedupe_key: 'gate_answer:' + gateId,
  });
  if (!res || res.ok !== true) throw new Error('anchor not written: ' + JSON.stringify(res));
}

function decisionNode(db, gateId) {
  nodeInsert.insertNode(db, 'decision:gate:' + gateId, 'decision', JSON.stringify({ text: 'answer ' + gateId }), { epistemic_type: 'decision' });
}

function bodyFinding(i) {
  return { text: 'Body finding ' + i, kind: 'objection', triage: 'body', severity: 'major', reason: 'reason ' + i };
}

// Open a draft and file a record with the given findings. Returns ids.
function filedDraft(db, roomDir, about, findings, verb) {
  const o = openDraft(db, roomDir, about, verb);
  const ar = o.audit_request;
  const res = da.fileAuditRecord(db, { runId: ar.run_id, record: validRecord(ar.run_id, ar.packet_hash, { findings: findings }) });
  if (!res || res.ok !== true) throw new Error('file failed: ' + JSON.stringify(res));
  const fids = findings.map((_f, i) => 'finding:' + ar.run_id + ':' + (i + 1));
  return { commitId: o.commit_id, draftId: o.draft_id, runId: ar.run_id, request: da.readAuditRequest(db, ar.run_id), fids: fids };
}

leg('C19 isRecordFresh: equal revisions, bookkeeping-only change, text change, status change, unknown revisions', () => {
  const r = newRoom(2);
  withDb(r.roomDir, (db) => {
    const about = r.claims[0];
    const f = filedDraft(db, r.roomDir, about, []);
    assert.equal(da.isRecordFresh(db, f.request, f.draftId, about), true, 'fresh after filing (door props only)');
    const revBefore = da.revisionOrNull(db, about);
    rewriteNode(db, about, () => {});
    assert.ok(da.revisionOrNull(db, about) > revBefore, 'about revision rose');
    assert.equal(da.isRecordFresh(db, f.request, f.draftId, about), true, 'a re-upsert with equal props is fresh');
    const unknown = Object.assign({}, f.request, { subject_revision: { draft: null, about: null } });
    assert.equal(da.isRecordFresh(db, unknown, f.draftId, about), true, 'unknown revisions use the digest');
    rewriteNode(db, about, (p) => { p.text = 'Edited after the audit.'; });
    assert.equal(da.isRecordFresh(db, f.request, f.draftId, about), false, 'text change is stale');
    assert.equal(da.isRecordFresh(db, unknown, f.draftId, about), false, 'digest alone sees the text change');

    const about2 = r.claims[1];
    const g = filedDraft(db, r.roomDir, about2, []);
    assert.equal(da.isRecordFresh(db, g.request, g.draftId, about2), true);
    assert.equal(navigation.confirmNode(db, about2, 'navigator', 'C19').ok, true);
    assert.equal(da.isRecordFresh(db, g.request, g.draftId, about2), false, 'review_status change is stale');
  });
});

leg('C20 readFindingAnswers: pending, approved, deferred, reason_pending, rejected with reason', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const findings = [bodyFinding(1), bodyFinding(2), bodyFinding(3), bodyFinding(4), bodyFinding(5),
      { text: 'Backup', kind: 'gap', triage: 'backup', severity: 'minor', reason: null },
      { text: 'Drop', kind: 'objection', triage: 'drop', severity: 'minor', reason: 'off topic' }];
    const f = filedDraft(db, r.roomDir, r.claims[0], findings);
    const [f1, f2, f3, f4, f5] = f.fids;
    da.recordFindingGates(db, f.commitId, [
      { finding_id: f2, role: 'finding', gate_id: 'g2' },
      { finding_id: f3, role: 'finding', gate_id: 'g3' },
      { finding_id: f4, role: 'finding', gate_id: 'g4' },
      { finding_id: f4, role: 'reason', gate_id: 'rg4' },
      { finding_id: f5, role: 'finding', gate_id: 'g5' },
    ]);
    decisionNode(db, 'g2');
    answerGate(db, 'g3', ['defer'], 'defer');
    answerGate(db, 'g4', ['reject'], 'reject');
    answerGate(db, 'rg4', ['reject_not_material'], 'approve');
    decisionNode(db, 'rg4');
    answerGate(db, 'g5', ['reject'], 'reject');
    const a = da.readFindingAnswers(db, f.commitId);
    assert.deepEqual(Object.keys(a).sort(), [f1, f2, f3, f4, f5].sort(), 'body findings only');
    assert.equal(a[f1].status, 'pending');
    assert.equal(a[f2].status, 'approved');
    assert.equal(a[f3].status, 'deferred');
    assert.equal(a[f4].status, 'rejected');
    assert.equal(a[f4].reason, 'not_material');
    assert.equal(a[f4].reason_decision_node_id, 'decision:gate:rg4');
    assert.equal(a[f5].status, 'reason_pending');
    for (const [label, reasonId, enumValue] of [['t', 'reject_not_true', 'not_true'], ['a', 'reject_already_answered', 'already_answered']]) {
      da.recordFindingGates(db, f.commitId, [{ finding_id: f5, role: 'reason', gate_id: 'rg5' + label }]);
      answerGate(db, 'rg5' + label, [reasonId], 'approve');
      const b = da.readFindingAnswers(db, f.commitId);
      assert.equal(b[f5].status, 'rejected');
      assert.equal(b[f5].reason, enumValue);
    }
  });
});

leg('C21 commitReadiness returns one code per check, in the fixed order', () => {
  const r = newRoom(12);
  withDb(r.roomDir, (db) => {
    const c = r.claims;
    // commit_confirmed_elsewhere: confirmed with no commit_status, and commit_status present.
    const a = openDraft(db, r.roomDir, c[0]);
    assert.equal(navigation.confirmNode(db, a.draft_id, 'navigator', 'C21').ok, true);
    assert.equal(da.commitReadiness(db, a.commit_id, {}).reason, 'commit_confirmed_elsewhere');
    assert.equal(da.commitReadiness(db, a.commit_id, { overrideMode: true }).reason, 'commit_confirmed_elsewhere', 'before override');
    const a2 = openDraft(db, r.roomDir, c[1]);
    da.updateDoorProps(db, a2.draft_id, { commit_status: 'committed' });
    assert.equal(da.commitReadiness(db, a2.commit_id, {}).reason, 'commit_confirmed_elsewhere');
    // override mode.
    const b = openDraft(db, r.roomDir, c[2]);
    const ov = da.commitReadiness(db, b.commit_id, { overrideMode: true });
    assert.equal(ov.ok, true);
    assert.equal(ov.mode, 'override');
    assert.equal(ov.run_id, null);
    // audit_required.
    assert.equal(da.commitReadiness(db, b.commit_id, {}).reason, 'audit_required');
    // audit_run_unknown: an audit node for a run with no stored request.
    const d = openDraft(db, r.roomDir, c[3]);
    nodeInsert.insertNode(db, 'audit:decision:dar_0000000000000ddd', 'audit', JSON.stringify({ run_id: 'dar_0000000000000ddd', packet_hash: 'x', record_valid: true }), { epistemic_type: 'observation', review_status: 'confirmed' });
    da.updateDoorProps(db, d.draft_id, { current_run_id: 'dar_0000000000000ddd' });
    assert.equal(da.commitReadiness(db, d.commit_id, {}).reason, 'audit_run_unknown');
    // audit_packet_mismatch.
    const e = filedDraft(db, r.roomDir, c[4], []);
    rewriteNode(db, 'audit:decision:' + e.runId, (p) => { p.packet_hash = 'f'.repeat(64); });
    assert.equal(da.commitReadiness(db, e.commitId, {}).reason, 'audit_packet_mismatch');
    // audit_incomplete.
    const g = filedDraft(db, r.roomDir, c[5], []);
    rewriteNode(db, 'audit:decision:' + g.runId, (p) => { p.record_valid = false; });
    assert.equal(da.commitReadiness(db, g.commitId, {}).reason, 'audit_incomplete');
    // audit_stale and audit_attempts_exhausted.
    const h = filedDraft(db, r.roomDir, c[6], []);
    rewriteNode(db, c[6], (p) => { p.text = 'Edited after the audit (C21).'; });
    assert.equal(da.commitReadiness(db, h.commitId, {}).reason, 'audit_stale');
    da.updateDoorProps(db, h.draftId, { audit_attempts: 2 });
    assert.equal(da.commitReadiness(db, h.commitId, {}).reason, 'audit_attempts_exhausted');
    // audit_unanswered: a pending body finding, then a reason_pending one.
    const u = filedDraft(db, r.roomDir, c[7], [bodyFinding(1)]);
    assert.equal(da.commitReadiness(db, u.commitId, {}).reason, 'audit_unanswered');
    da.recordFindingGates(db, u.commitId, [{ finding_id: u.fids[0], role: 'finding', gate_id: 'gu1' }]);
    answerGate(db, 'gu1', ['reject'], 'reject');
    assert.equal(da.commitReadiness(db, u.commitId, {}).reason, 'audit_unanswered');
    // ready, audited.
    const k = filedDraft(db, r.roomDir, c[8], [bodyFinding(1), { text: 'Backup', kind: 'gap', triage: 'backup', severity: 'minor', reason: null }]);
    da.recordFindingGates(db, k.commitId, [{ finding_id: k.fids[0], role: 'finding', gate_id: 'gk1' }]);
    decisionNode(db, 'gk1');
    const ready = da.commitReadiness(db, k.commitId, {});
    assert.equal(ready.ok, true, JSON.stringify(ready));
    assert.equal(ready.mode, 'audited');
    assert.equal(ready.run_id, k.runId);
    assert.equal(ready.answers[k.fids[0]].status, 'approved');
    // Every reason returned is a member of REFUSAL_CODES.
    for (const code of ['commit_confirmed_elsewhere', 'audit_required', 'audit_run_unknown', 'audit_packet_mismatch', 'audit_incomplete', 'audit_stale', 'audit_attempts_exhausted', 'audit_unanswered']) {
      assert.ok(da.CONSTANTS.REFUSAL_CODES.indexOf(code) !== -1, code);
    }
  });
});

leg('C22 findingsToDraw plans finding and reason cards; recordFindingGates merges entries', () => {
  const r = newRoom(1);
  withDb(r.roomDir, (db) => {
    const f = filedDraft(db, r.roomDir, r.claims[0], [1, 2, 3, 4, 5, 6, 7].map(bodyFinding));
    const [f1, f2, f3, f4, f5, f6, f7] = f.fids;
    da.recordFindingGates(db, f.commitId, [
      { finding_id: f2, role: 'finding', gate_id: 'g2' },
      { finding_id: f3, role: 'finding', gate_id: 'g3' },
      { finding_id: f4, role: 'finding', gate_id: 'g4' },
      { finding_id: f5, role: 'finding', gate_id: 'g5' },
    ]);
    da.recordFindingGates(db, f.commitId, [
      { finding_id: f6, role: 'finding', gate_id: 'g6' },
      { finding_id: f6, role: 'reason', gate_id: 'rg6' },
      { finding_id: f7, role: 'finding', gate_id: 'g7' },
      { finding_id: f7, role: 'reason', gate_id: 'rg7' },
    ]);
    const fg = propsOf(db, f.draftId).finding_gates;
    assert.deepEqual(fg[f2], { gate_id: 'g2', reason_gate_id: null }, 'earlier entry kept');
    assert.deepEqual(fg[f6], { gate_id: 'g6', reason_gate_id: 'rg6' });
    decisionNode(db, 'g4');
    for (const gid of ['g5', 'g6', 'g7']) answerGate(db, gid, ['reject'], 'reject');
    answerGate(db, 'rg7', ['reject_not_true'], 'approve');
    const live = new Set(['g2', 'rg6']);
    const plan = da.findingsToDraw(db, f.commitId, (id) => live.has(id));
    assert.deepEqual(plan.map((x) => x.finding_id + '|' + x.role), [f1 + '|finding', f3 + '|finding', f5 + '|reason']);
    assert.equal(plan[0].text, 'Body finding 1');
    // With nothing live, the live gates are drawn again.
    const plan2 = da.findingsToDraw(db, f.commitId, () => false);
    assert.deepEqual(plan2.map((x) => x.finding_id + '|' + x.role), [f1 + '|finding', f2 + '|finding', f3 + '|finding', f5 + '|reason', f6 + '|reason']);
    assert.throws(() => da.recordFindingGates(db, f.commitId, [{ finding_id: f1, role: 'other', gate_id: 'x' }]));
  });
});

leg('C23 prepareCommitDraw: ready, pending request, stale re-request, exhausted, committed, unknown', () => {
  const r = newRoom(5);
  withDb(r.roomDir, (db) => {
    const c = r.claims;
    // ready.
    const a = filedDraft(db, r.roomDir, c[0], []);
    const ready = da.prepareCommitDraw(db, r.roomDir, a.commitId, {});
    assert.deepEqual(ready, { ok: true, ready: true, draft_id: a.draftId, about_node_id: c[0], run_id: a.runId, override_mode: false });
    // override mode with no record.
    const ov0 = openDraft(db, r.roomDir, c[4]);
    const ov = da.prepareCommitDraw(db, r.roomDir, ov0.commit_id, { overrideMode: true });
    assert.equal(ov.ok, true);
    assert.equal(ov.override_mode, true);
    assert.equal(ov.run_id, null);
    // pending unfiled request with an equal hash.
    const b = openDraft(db, r.roomDir, c[1]);
    const n0 = countRequests(db);
    const pend = da.prepareCommitDraw(db, r.roomDir, b.commit_id, {});
    assert.equal(pend.ok, false);
    assert.equal(pend.reason, 'audit_required');
    assert.equal(pend.audit_request.run_id, b.audit_request.run_id);
    assert.equal(pend.audit_request.packet_hash, b.audit_request.packet_hash);
    assert.deepEqual(pend.dispatch, { requires_host_dispatch: true, agent: 'decision-auditor', run_id: b.audit_request.run_id, verdict: null });
    assert.equal(countRequests(db), n0, 'no new row');
    // stale with audit_attempts 1: a new request, attempts 2.
    const s = filedDraft(db, r.roomDir, c[2], []);
    rewriteNode(db, c[2], (p) => { p.text = 'Edited after the audit (C23).'; });
    const n1 = countRequests(db);
    const st = da.prepareCommitDraw(db, r.roomDir, s.commitId, {});
    assert.equal(st.ok, false);
    assert.equal(st.reason, 'audit_stale');
    assert.notEqual(st.audit_request.run_id, s.runId);
    assert.equal(st.audit_request.packet_hash, da.packetHash(st.audit_request.packet));
    assert.deepEqual(st.dispatch, { requires_host_dispatch: true, agent: 'decision-auditor', run_id: st.audit_request.run_id, verdict: null });
    assert.equal(countRequests(db), n1 + 1);
    assert.equal(propsOf(db, s.draftId).audit_attempts, 2);
    assert.equal(da.readLatestRequestForCommit(db, s.commitId).run_id, st.audit_request.run_id);
    // Drawn again before the new run is filed: the same pending request, no new row.
    const again = da.prepareCommitDraw(db, r.roomDir, s.commitId, {});
    assert.equal(again.reason, 'audit_required');
    assert.equal(again.audit_request.run_id, st.audit_request.run_id);
    assert.equal(countRequests(db), n1 + 1);
    // stale with audit_attempts 2: exhausted, nothing written.
    const x = filedDraft(db, r.roomDir, c[3], []);
    da.updateDoorProps(db, x.draftId, { audit_attempts: 2 });
    rewriteNode(db, c[3], (p) => { p.text = 'Edited after the audit (C23 x).'; });
    const n2 = countRequests(db);
    const before = rawRow(db, x.draftId).properties;
    const ex = da.prepareCommitDraw(db, r.roomDir, x.commitId, {});
    assert.equal(ex.ok, false);
    assert.equal(ex.reason, 'audit_attempts_exhausted');
    assert.equal(countRequests(db), n2);
    assert.equal(rawRow(db, x.draftId).properties, before);
    // committed and unknown.
    da.updateDoorProps(db, a.draftId, { commit_status: 'committed', audit_record_id: 'audit:decision:' + a.runId });
    assert.equal(da.prepareCommitDraw(db, r.roomDir, a.commitId, {}).reason, 'already_committed');
    assert.equal(da.prepareCommitDraw(db, r.roomDir, 'cmt_ffffffffffffffff', {}).reason, 'commit_unknown');
  });
});

leg('C24 listCommitments, readCommitment and isLicensedCommitment', () => {
  const r = newRoom(4);
  withDb(r.roomDir, (db) => {
    const c = r.claims;
    const a = openDraft(db, r.roomDir, c[0], 'pursue');
    const b = openDraft(db, r.roomDir, c[1], 'adopt');
    const p = openDraft(db, r.roomDir, c[2], 'recommend');
    const bad = openDraft(db, r.roomDir, c[3], 'pursue');
    da.updateDoorProps(db, a.draft_id, { commit_status: 'committed', audit_record_id: 'audit:decision:dar_00000000000000a1' });
    da.updateDoorProps(db, b.draft_id, { commit_status: 'committed', override: 'no_audit' });
    da.updateDoorProps(db, bad.draft_id, { commit_status: 'committed', audit_record_id: 'something:else' });
    nodeInsert.insertNode(db, 'decision:gate:g24', 'decision', JSON.stringify({ text: 'answer', commit_status: 'committed', audit_record_id: 'audit:decision:dar_x' }), { epistemic_type: 'decision' });
    const list = da.listCommitments(db);
    const ids = list.map((x) => x.commit_id).sort();
    assert.deepEqual(ids, [a.commit_id, b.commit_id, bad.commit_id].sort(), 'committed door drafts only');
    const la = list.find((x) => x.commit_id === a.commit_id);
    assert.equal(la.commit_verb, 'pursue');
    assert.equal(la.about_node_id, c[0]);
    assert.equal(la.mode, 'audited');
    assert.equal(list.find((x) => x.commit_id === b.commit_id).mode, 'override');
    assert.equal(da.isLicensedCommitment(da.readCommitment(db, a.commit_id)), true);
    assert.equal(da.isLicensedCommitment(da.readCommitment(db, b.commit_id)), true);
    assert.equal(da.isLicensedCommitment(da.readCommitment(db, p.commit_id)), false, 'proposed draft');
    assert.equal(da.isLicensedCommitment(da.readCommitment(db, bad.commit_id)), false, 'bad audit_record_id');
    assert.equal(da.isLicensedCommitment(da.readNodeRow(db, 'decision:gate:g24')), false, 'not a door node');
    assert.equal(da.isLicensedCommitment(null), false);
    assert.equal(da.readCommitment(db, 'cmt_ffffffffffffffff'), null);
    // The licence reads the props written at the transition, not review_status.
    assert.equal(rawRow(db, a.draft_id).review_status, 'proposed');
  });
});

console.log('passed=' + passed + ' failed=' + failed);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
process.exit(failed === 0 ? 0 : 1);
