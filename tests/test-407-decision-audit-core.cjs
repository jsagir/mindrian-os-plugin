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

// <<TASK3>>

console.log('passed=' + passed + ' failed=' + failed);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
process.exit(failed === 0 ? 0 : 1);
