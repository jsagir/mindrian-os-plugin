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

// <<TASK2>>

console.log('passed=' + passed + ' failed=' + failed);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
process.exit(failed === 0 ? 0 : 1);
