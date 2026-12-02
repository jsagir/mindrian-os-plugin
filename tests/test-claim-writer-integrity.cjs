'use strict';
// Claim-writer integrity fixes (fix/claim-writer-integrity, 2026-12-02).
//
// Pins three defects that an independent audit confirmed:
//   Item 1 - VALID TIME ON INSERT: insertNode left nodes.valid_from NULL on a
//            Phase-160-migrated room, so queryAsOf never returned a new node.
//   Item 2 - HASH COLLISION: CLAIM_NODE_ID used an unsigned 32-bit polynomial
//            hash; the ASCII keys "Aa" and "BB" collide.
//   Item 3 - CONFIRMED-CLAIM TEXT CHANGE: a re-file with changed text replaced
//            the text of a confirmed claim under the same id and kept its
//            confirmation. Owner decision: keep the old text as a version; the
//            new text is a new proposed claim that waits for review.
//
// Hermetic: in-memory node:sqlite only. No room directory, no network.
// SKIP 77 if node:sqlite is unavailable. No em-dashes.

const assert = require('node:assert/strict');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-claim-writer-integrity.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const { DatabaseSync } = require('node:sqlite');
const REPO_ROOT = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO_ROOT, 'lib', 'core', 'navigation.cjs'));
const { insertNode } = require(path.join(REPO_ROOT, 'lib', 'core', 'node-insert.cjs'));
const { queryAsOf } = require(path.join(REPO_ROOT, 'lib', 'core', 'temporal', 'point-in-time.cjs'));
const { runMigration } = require(path.join(REPO_ROOT, 'lib', 'core', 'migrations', 'phase-160-nodes-bitemporal.cjs'));
const { applySchema } = require(path.join(__dirname, 'claim-harness', 'build-fixture-room-db.cjs'));

const { writeClaimNode, CLAIM_NODE_ID } = navigation;

let pass = 0;
let fail = 0;
function check(label, fn) {
  try {
    fn();
    pass += 1;
    console.log('  ok -', label);
  } catch (e) {
    fail += 1;
    console.log('  FAIL -', label);
    console.log('    ' + String(e && e.message ? e.message : e).split('\n').join('\n    '));
  }
}

// A production-shaped room.db: the Phase-109 wide nodes table plus the
// Phase-160 bitemporal columns (the migration runs on an empty table, so the
// backfill touches nothing and every later row depends on the writer).
function migratedDb() {
  const db = new DatabaseSync(':memory:');
  applySchema(db);
  runMigration(db);
  return db;
}

function legacyHash(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

console.log('test-claim-writer-integrity');

// ---------------------------------------------------------------- Item 1
console.log('-- item 1: valid time on insert --');

check('insertNode sets valid_from to the filing time when no event time is given', () => {
  const db = migratedDb();
  const before = Date.now();
  insertNode(db, 'n:1', 'claim', '{}', { epistemic_type: 'extracted_fact', source_path: 'meeting:s:k1' });
  const row = db.prepare('SELECT valid_from, created_at FROM nodes WHERE id = ?').get('n:1');
  assert.notEqual(row.valid_from, null, 'valid_from must not be NULL');
  assert.equal(row.valid_from, row.created_at, 'valid_from must equal the filing time');
  assert.ok(row.valid_from >= before);
  db.close();
});

check('insertNode sets valid_from to the event time when given', () => {
  const db = migratedDb();
  const eventMs = Date.parse('2026-11-30T00:00:00Z');
  insertNode(db, 'n:2', 'claim', '{}', { epistemic_type: 'extracted_fact', valid_from: eventMs });
  const row = db.prepare('SELECT valid_from FROM nodes WHERE id = ?').get('n:2');
  assert.equal(row.valid_from, eventMs);
  db.close();
});

check('insertNode upsert keeps the first valid_from', () => {
  const db = migratedDb();
  const eventMs = Date.parse('2026-11-30T00:00:00Z');
  insertNode(db, 'n:3', 'claim', '{}', { epistemic_type: 'extracted_fact', valid_from: eventMs });
  insertNode(db, 'n:3', 'claim', '{"x":1}', { epistemic_type: 'extracted_fact', valid_from: eventMs + 1000 });
  const row = db.prepare('SELECT valid_from FROM nodes WHERE id = ?').get('n:3');
  assert.equal(row.valid_from, eventMs);
  db.close();
});

check('writeClaimNode passes eventTime (ISO date) to nodes.valid_from', () => {
  const db = migratedDb();
  const r = writeClaimNode(db, {
    knowledge_type: 'fact', text: 'event-time claim', sessionId: 's-ev',
    sourceSegment: 'm1#t0001', eventTime: '2026-11-30',
  });
  assert.equal(r.ok, true, JSON.stringify(r));
  const row = db.prepare('SELECT valid_from FROM nodes WHERE id = ?').get(r.node_id);
  assert.equal(row.valid_from, Date.parse('2026-11-30'));
  db.close();
});

check('queryAsOf returns a newly written claim', () => {
  const db = migratedDb();
  const r = writeClaimNode(db, {
    knowledge_type: 'fact', text: 'as-of visible claim', sessionId: 's-asof', sourceSegment: 'seg-asof',
  });
  assert.equal(r.ok, true, JSON.stringify(r));
  const now = Date.now() + 1;
  const hit = queryAsOf(db, 'meeting:s-asof:seg-asof', now, now);
  assert.ok(hit, 'queryAsOf must return the new node');
  assert.equal(hit.id, r.node_id);
  db.close();
});

// ---------------------------------------------------------------- Item 2
console.log('-- item 2: claim id hash collision --');

check('legacy hash really collides for "Aa" and "BB" (precondition)', () => {
  assert.equal(legacyHash('Aa'), legacyHash('BB'));
});

check('CLAIM_NODE_ID gives different ids for "Aa" and "BB"', () => {
  assert.notEqual(CLAIM_NODE_ID('s', 'Aa'), CLAIM_NODE_ID('s', 'BB'));
});

check('CLAIM_NODE_ID is claim:<sid>:<32 hex> and stable', () => {
  const id = CLAIM_NODE_ID('s', 'seg-1');
  assert.match(id, /^claim:s:[0-9a-f]{32}$/);
  assert.equal(id, CLAIM_NODE_ID('s', 'seg-1'));
});

check('writeClaimNode with segments "Aa" and "BB" writes two rows', () => {
  const db = migratedDb();
  const a = writeClaimNode(db, { knowledge_type: 'fact', text: 'claim A', sessionId: 's-col', sourceSegment: 'Aa' });
  const b = writeClaimNode(db, { knowledge_type: 'fact', text: 'claim B', sessionId: 's-col', sourceSegment: 'BB' });
  assert.equal(a.ok && b.ok, true);
  assert.notEqual(a.node_id, b.node_id);
  const n = db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim'").get().n;
  assert.equal(n, 2);
  const textA = JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(a.node_id).properties).text;
  assert.equal(textA, 'claim A', 'claim A must not be overwritten by claim B');
  db.close();
});

check('a pre-fix row under the legacy id is re-used only when its segment matches', () => {
  const db = migratedDb();
  // A row written before the fix, under the legacy 32-bit id for segment "Aa".
  const legacyId = 'claim:s-leg:' + legacyHash('Aa');
  insertNode(db, legacyId, 'claim', JSON.stringify({ text: 'old A', source_segment: 'Aa', knowledge_type: 'fact' }), {
    epistemic_type: 'extracted_fact', source_path: 'meeting:s-leg:Aa', review_status: 'proposed',
  });
  // Same segment: the legacy row is updated, no duplicate.
  const same = writeClaimNode(db, { knowledge_type: 'fact', text: 'old A', sessionId: 's-leg', sourceSegment: 'Aa' });
  assert.equal(same.node_id, legacyId, 'same segment must re-use the legacy row');
  // Colliding segment "BB": the legacy row must NOT be re-used.
  const other = writeClaimNode(db, { knowledge_type: 'fact', text: 'B text', sessionId: 's-leg', sourceSegment: 'BB' });
  assert.notEqual(other.node_id, legacyId, 'a colliding segment must not take the legacy row');
  const textLegacy = JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(legacyId).properties).text;
  assert.equal(textLegacy, 'old A');
  db.close();
});

// ---------------------------------------------------------------- Item 3
console.log('-- item 3: confirmed claim text change makes a new version --');

function confirm(db, id) {
  db.prepare("UPDATE nodes SET review_status = 'confirmed', confirmed_by = 'user', confirmed_at = ? WHERE id = ?")
    .run(Date.now(), id);
}

check('re-file of a confirmed claim with changed text makes a new proposed node', () => {
  const db = migratedDb();
  const base = { knowledge_type: 'fact', text: 'version one', sessionId: 's-v', sourceSegment: 'm1#t0007' };
  const r1 = writeClaimNode(db, base);
  // A checking record on the old version: the new text was never checked.
  db.prepare("UPDATE nodes SET properties = json_set(properties, '$.verification', json('{\"records\":[]}')) WHERE id = ?")
    .run(r1.node_id);
  confirm(db, r1.node_id);
  const r2 = writeClaimNode(db, Object.assign({}, base, { text: 'version two' }));
  assert.equal(r2.ok, true, JSON.stringify(r2));
  assert.notEqual(r2.node_id, r1.node_id, 'changed text must get a new node id');
  assert.equal(r2.previous_version, r1.node_id, 'the result must name the old version');
  assert.equal(r2.supersedes, undefined, 'the writer must not report a supersession (SUPER-01)');

  const oldRow = db.prepare('SELECT * FROM nodes WHERE id = ?').get(r1.node_id);
  const newRow = db.prepare('SELECT * FROM nodes WHERE id = ?').get(r2.node_id);
  assert.equal(JSON.parse(oldRow.properties).text, 'version one', 'old text must be kept');
  assert.equal(oldRow.review_status, 'confirmed', 'old status must stay confirmed');
  assert.equal(oldRow.confirmed_by, 'user');
  assert.notEqual(oldRow.confirmed_at, null);
  assert.notEqual(oldRow.valid_to, null, 'old version must get valid_to');
  assert.notEqual(oldRow.invalidated_at, null, 'old version must get invalidated_at');

  assert.equal(JSON.parse(newRow.properties).text, 'version two');
  assert.equal(newRow.review_status, 'proposed', 'new version waits for review');
  assert.equal(newRow.confirmed_by, null);
  assert.equal(newRow.source_path, oldRow.source_path, 'both versions share the logical key');

  const newProps = JSON.parse(newRow.properties);
  assert.equal(newProps.version_of, r1.node_id, 'the new version names the base claim');
  assert.equal(newProps.previous_version, r1.node_id, 'the new version names the closed head');
  assert.equal(Object.prototype.hasOwnProperty.call(newProps, 'verification'), false,
    'the new version must not carry the old verification');
  assert.ok(Object.prototype.hasOwnProperty.call(JSON.parse(oldRow.properties), 'verification'),
    'the old version keeps its verification');

  // SUPER-01: only supersede() writes supersession. No SUPERSEDES edge here.
  const edges = db.prepare(
    "SELECT COUNT(*) AS n FROM edges WHERE type = 'SUPERSEDES' AND (source IN (?, ?) OR target IN (?, ?))"
  ).get(r1.node_id, r2.node_id, r1.node_id, r2.node_id).n;
  assert.equal(edges, 0, 'the version path must write no SUPERSEDES edge');
  db.close();
});

check('re-filing the same new text again is idempotent', () => {
  const db = migratedDb();
  const base = { knowledge_type: 'fact', text: 'v1', sessionId: 's-idem', sourceSegment: 'seg-idem' };
  const r1 = writeClaimNode(db, base);
  confirm(db, r1.node_id);
  const r2 = writeClaimNode(db, Object.assign({}, base, { text: 'v2' }));
  const r3 = writeClaimNode(db, Object.assign({}, base, { text: 'v2' }));
  assert.equal(r3.node_id, r2.node_id);
  const n = db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim'").get().n;
  assert.equal(n, 2);
  db.close();
});

check('a confirmed new version that changes again makes a third version linked to the second', () => {
  const db = migratedDb();
  const base = { knowledge_type: 'fact', text: 'v1', sessionId: 's-chain', sourceSegment: 'seg-chain' };
  const r1 = writeClaimNode(db, base);
  confirm(db, r1.node_id);
  const r2 = writeClaimNode(db, Object.assign({}, base, { text: 'v2' }));
  confirm(db, r2.node_id);
  const r3 = writeClaimNode(db, Object.assign({}, base, { text: 'v3' }));
  assert.notEqual(r3.node_id, r2.node_id);
  assert.notEqual(r3.node_id, r1.node_id);
  assert.equal(r3.previous_version, r2.node_id);
  assert.equal(JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(r3.node_id).properties).version_of,
    r1.node_id, 'version_of always names the first (base) claim');
  const v1 = JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(r1.node_id).properties).text;
  assert.equal(v1, 'v1');
  db.close();
});

check('queryAsOf returns the old text before the change and the new text after it', () => {
  const db = migratedDb();
  const base = { knowledge_type: 'fact', text: 'before', sessionId: 's-time', sourceSegment: 'seg-time' };
  const r1 = writeClaimNode(db, base);
  confirm(db, r1.node_id);
  // Move the first version back in time so the two cuts are distinct.
  db.prepare('UPDATE nodes SET created_at = created_at - 10000, valid_from = valid_from - 10000 WHERE id = ?').run(r1.node_id);
  const tBefore = Date.now() - 5000;
  const r2 = writeClaimNode(db, Object.assign({}, base, { text: 'after' }));
  assert.equal(r2.ok, true);
  const key = 'meeting:s-time:seg-time';
  const past = queryAsOf(db, key, tBefore, tBefore);
  const now = Date.now() + 1;
  const present = queryAsOf(db, key, now, now);
  assert.ok(past && present, 'both cuts must return a row');
  assert.equal(JSON.parse(past.properties).text, 'before');
  assert.equal(JSON.parse(present.properties).text, 'after');
  db.close();
});

check('a proposed (unconfirmed) claim still updates its text in place', () => {
  const db = migratedDb();
  const base = { knowledge_type: 'fact', text: 'draft', sessionId: 's-prop', sourceSegment: 'seg-prop' };
  const r1 = writeClaimNode(db, base);
  const r2 = writeClaimNode(db, Object.assign({}, base, { text: 'draft fixed' }));
  assert.equal(r2.node_id, r1.node_id);
  const row = db.prepare('SELECT properties, review_status FROM nodes WHERE id = ?').get(r1.node_id);
  assert.equal(JSON.parse(row.properties).text, 'draft fixed');
  assert.equal(row.review_status, 'proposed');
  db.close();
});

check('a confirmed claim re-filed with the same text stays one confirmed node', () => {
  const db = migratedDb();
  const base = { knowledge_type: 'fact', text: 'same', sessionId: 's-same', sourceSegment: 'seg-same' };
  const r1 = writeClaimNode(db, base);
  confirm(db, r1.node_id);
  const r2 = writeClaimNode(db, Object.assign({}, base, { conditions: 'c' }));
  assert.equal(r2.node_id, r1.node_id);
  const row = db.prepare('SELECT review_status, valid_to, invalidated_at FROM nodes WHERE id = ?').get(r1.node_id);
  assert.equal(row.review_status, 'confirmed');
  assert.equal(row.valid_to, null);
  assert.equal(row.invalidated_at, null);
  db.close();
});

check('insertNode upsert heals a NULL valid_from to created_at', () => {
  const db = migratedDb();
  insertNode(db, 'n:heal', 'claim', '{}', { epistemic_type: 'extracted_fact' });
  // Simulate a row a pre-fix writer left behind.
  db.prepare('UPDATE nodes SET valid_from = NULL WHERE id = ?').run('n:heal');
  insertNode(db, 'n:heal', 'claim', '{"x":1}', { epistemic_type: 'extracted_fact', valid_from: Date.parse('2030-01-01') });
  const row = db.prepare('SELECT valid_from, created_at FROM nodes WHERE id = ?').get('n:heal');
  assert.equal(row.valid_from, row.created_at, 'a NULL valid_from is healed with created_at, not with the new event time');
  db.close();
});

check('extraProps cannot forge version_of or previous_version', () => {
  const db = migratedDb();
  const r = writeClaimNode(db, {
    knowledge_type: 'fact', text: 'forge test', sessionId: 's-forge', sourceSegment: 'seg-forge',
    extraProps: { version_of: 'claim:evil', previous_version: 'claim:evil', pipeline: 'p' },
  });
  assert.equal(r.ok, true, JSON.stringify(r));
  const props = JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(r.node_id).properties);
  assert.equal(Object.prototype.hasOwnProperty.call(props, 'version_of'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(props, 'previous_version'), false);
  assert.equal(props.pipeline, 'p', 'an unprotected key still lands');
  db.close();
});

check('legacy 3-column nodes table: a changed-text re-file updates in place and keeps verification', () => {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE nodes (id TEXT PRIMARY KEY, type TEXT, properties TEXT)');
  const base = { knowledge_type: 'fact', text: 'legacy one', sessionId: 's-l3', sourceSegment: 'seg-l3' };
  const r1 = writeClaimNode(db, base);
  assert.equal(r1.ok, true, JSON.stringify(r1));
  db.prepare("UPDATE nodes SET properties = json_set(properties, '$.verification', json('{\"records\":[]}')) WHERE id = ?")
    .run(r1.node_id);
  const r2 = writeClaimNode(db, Object.assign({}, base, { text: 'legacy two' }));
  assert.equal(r2.ok, true, JSON.stringify(r2));
  assert.equal(r2.node_id, r1.node_id, 'no review_status column: updates in place');
  assert.equal(r2.previous_version, undefined);
  const props = JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(r1.node_id).properties);
  assert.equal(props.text, 'legacy two');
  assert.ok(props.verification, 'verification carry-forward must survive on a legacy table');
  db.close();
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail === 0 ? 0 : 1);
