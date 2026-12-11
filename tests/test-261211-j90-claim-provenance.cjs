'use strict';
// Quick 261211-j90 (handoff item 4, "claims born unconnected"): writer legs.
//
// A claim with a known source gets ONE SOURCED_FROM provenance edge to that
// source, in the same write unit as the claim node, through the navigation
// chokepoint. A claim with no resolvable source is written as before and the
// result says provenance none with a typed reason.
//
// Legs P1 to P16 pin writeClaimNode (lib/core/navigation/typed-claim.cjs).
// Legs R1 to R4 pin writeReasoningNode (lib/core/navigation/reasoning-write.cjs)
// and provenancePlain.
//
// Hermetic: in-memory node:sqlite only. No room directory, no network.
// SKIP 77 if node:sqlite is unavailable. No em or en dashes.

const assert = require('node:assert/strict');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-j90-claim-provenance.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const { DatabaseSync } = require('node:sqlite');
const REPO_ROOT = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO_ROOT, 'lib', 'core', 'navigation.cjs'));
const typedClaim = require(path.join(REPO_ROOT, 'lib', 'core', 'navigation', 'typed-claim.cjs'));
const { insertNode } = require(path.join(REPO_ROOT, 'lib', 'core', 'node-insert.cjs'));
const { runMigration } = require(path.join(REPO_ROOT, 'lib', 'core', 'migrations', 'phase-160-nodes-bitemporal.cjs'));
const { applySchema } = require(path.join(__dirname, 'claim-harness', 'build-fixture-room-db.cjs'));

const { writeClaimNode, writeReasoningNode, CLAIM_NODE_ID } = navigation;
const resolveClaimSource = typedClaim.resolveClaimSource;
const provenancePlain = typedClaim.provenancePlain;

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

function migratedDb() {
  const db = new DatabaseSync(':memory:');
  applySchema(db);
  runMigration(db);
  return db;
}

function seed(db, id, type) {
  insertNode(db, id, type || 'Artifact', '{}', {
    source_path: 'seed:' + id,
    created_by: 'system',
    confidence: 1.0,
    review_status: 'proposed',
    epistemic_type: 'observation',
  });
}

function sourcedFrom(db, claimId) {
  return db.prepare(
    "SELECT source, target, type, properties, review_status FROM edges WHERE source = ? AND type = 'SOURCED_FROM' ORDER BY target"
  ).all(claimId);
}

function nodeRow(db, id) {
  return db.prepare('SELECT id FROM nodes WHERE id = ?').get(id);
}

function addFailTrigger(db) {
  db.exec("CREATE TRIGGER j90_fail_edges BEFORE INSERT ON edges BEGIN SELECT RAISE(ABORT, 'j90 edge refused'); END;");
}

console.log('test-261211-j90-claim-provenance');
console.log('-- writeClaimNode (P1 to P16) --');

check('P0 the module exports resolveClaimSource and provenancePlain', () => {
  assert.equal(typeof resolveClaimSource, 'function', 'resolveClaimSource must be exported');
  assert.equal(typeof provenancePlain, 'function', 'provenancePlain must be exported');
  assert.equal(typeof navigation.provenancePlain, 'function', 'navigation.cjs must re-export provenancePlain');
});

check('P1 sourceNodeId names an existing node: one SOURCED_FROM edge, linked, target_found true', () => {
  const db = migratedDb();
  seed(db, 'artifact:a1');
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p1 text', sessionId: 's1', sourceSegment: 'seg-p1', sourceNodeId: 'artifact:a1' });
  assert.equal(r.ok, true, JSON.stringify(r));
  const rows = sourcedFrom(db, r.node_id);
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.equal(rows[0].target, 'artifact:a1');
  assert.deepEqual(JSON.parse(rows[0].properties), { relation: 'sourced_from', origin: 'claim_writer', via: 'source_node_id' });
  assert.deepEqual(r.provenance, { status: 'linked', edge_type: 'SOURCED_FROM', target_id: 'artifact:a1', via: 'source_node_id', target_found: true });
  db.close();
});

check('P2 re-file of the same claim with the same source keeps one node and one edge', () => {
  const db = migratedDb();
  seed(db, 'artifact:a1');
  const p = { knowledge_type: 'fact', text: 'p2 text', sessionId: 's1', sourceSegment: 'seg-p2', sourceNodeId: 'artifact:a1' };
  const r1 = writeClaimNode(db, p);
  const r2 = writeClaimNode(db, p);
  assert.equal(r1.ok, true, JSON.stringify(r1));
  assert.equal(r2.ok, true, JSON.stringify(r2));
  assert.equal(r2.node_id, r1.node_id);
  assert.equal(sourcedFrom(db, r1.node_id).length, 1);
  db.close();
});

check('P3 sourceNodeId with no node row: edge kept (legal dangling endpoint), target_found false', () => {
  const db = migratedDb();
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p3 text', sessionId: 's1', sourceSegment: 'seg-p3', sourceNodeId: 'artifact:not-filed' });
  assert.equal(r.ok, true, JSON.stringify(r));
  const rows = sourcedFrom(db, r.node_id);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].target, 'artifact:not-filed');
  assert.equal(r.provenance.status, 'linked');
  assert.equal(r.provenance.target_found, false);
  db.close();
});

check('P4 no sourceNodeId and no inferSource: no edge, provenance none no_source_named', () => {
  const db = migratedDb();
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p4 text', sessionId: 's1', sourceSegment: 'seg-p4' });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM edges WHERE source = ?').get(r.node_id).n, 0);
  assert.deepEqual(r.provenance, { status: 'none', reason: 'no_source_named' });
  db.close();
});

check('P5 inferSource with sourceSegment equal to an existing node id links via source_segment_node', () => {
  const db = migratedDb();
  seed(db, 'note:n1', 'note');
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p5 text', sessionId: 's1', sourceSegment: 'note:n1', inferSource: true });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.provenance.status, 'linked', JSON.stringify(r.provenance));
  assert.equal(r.provenance.via, 'source_segment_node');
  assert.equal(r.provenance.target_id, 'note:n1');
  assert.equal(r.provenance.target_found, true);
  assert.equal(sourcedFrom(db, r.node_id).length, 1);
  db.close();
});

check('P6 meeting key links to meetings/<id>/transcript, else meetings/<id>; meetingId alone works too', () => {
  let db = migratedDb();
  seed(db, 'meetings/mtg-1/transcript');
  seed(db, 'meetings/mtg-1');
  let r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p6a', sessionId: 's1', sourceSegment: 'mtg-1#t0004', inferSource: true });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.provenance.status, 'linked', JSON.stringify(r.provenance));
  assert.equal(r.provenance.via, 'meeting_artifact');
  assert.equal(r.provenance.target_id, 'meetings/mtg-1/transcript');
  db.close();

  db = migratedDb();
  seed(db, 'meetings/mtg-1');
  r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p6b', sessionId: 's1', sourceSegment: 'mtg-1#t0004', inferSource: true });
  assert.equal(r.provenance.status, 'linked', JSON.stringify(r.provenance));
  assert.equal(r.provenance.target_id, 'meetings/mtg-1');
  assert.equal(sourcedFrom(db, r.node_id).length, 1);

  r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p6c', sessionId: 's1', meetingId: 'mtg-1', inferSource: true });
  assert.equal(r.provenance.status, 'linked', JSON.stringify(r.provenance));
  assert.equal(r.provenance.via, 'meeting_artifact');
  assert.equal(r.provenance.target_id, 'meetings/mtg-1');
  db.close();
});

check('P7 meeting key with no meeting artifact: no edge, none meeting_artifact_not_found, meeting_id named', () => {
  const db = migratedDb();
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p7', sessionId: 's1', sourceSegment: 'mtg-1#t0004', inferSource: true });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.provenance.status, 'none');
  assert.equal(r.provenance.reason, 'meeting_artifact_not_found');
  assert.equal(r.provenance.meeting_id, 'mtg-1');
  assert.equal(sourcedFrom(db, r.node_id).length, 0);
  db.close();
});

check('P8 the 2026-12-11 shape opportunity-pyramid:<aid>:reallocate links to claim:artifact:<aid>', () => {
  const db = migratedDb();
  seed(db, 'claim:artifact:ea4c6eb44cd0', 'claim');
  const r = writeClaimNode(db, {
    knowledge_type: 'assumption', text: 'p8', sessionId: 's1',
    sourceSegment: 'opportunity-pyramid:ea4c6eb44cd0:reallocate', inferSource: true,
  });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.provenance.status, 'linked', JSON.stringify(r.provenance));
  assert.equal(r.provenance.via, 'source_segment_artifact');
  assert.equal(r.provenance.target_id, 'claim:artifact:ea4c6eb44cd0');
  const rows = sourcedFrom(db, r.node_id);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].target, 'claim:artifact:ea4c6eb44cd0');
  db.close();
});

check('P9 two distinct resolvable artifact tokens: none source_ambiguous, no edge', () => {
  const db = migratedDb();
  seed(db, 'claim:artifact:aaaaaaaaaaaa', 'claim');
  seed(db, 'claim:artifact:bbbbbbbbbbbb', 'claim');
  const r = writeClaimNode(db, {
    knowledge_type: 'fact', text: 'p9', sessionId: 's1',
    sourceSegment: 'compare:aaaaaaaaaaaa:bbbbbbbbbbbb', inferSource: true,
  });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.provenance.status, 'none');
  assert.equal(r.provenance.reason, 'source_ambiguous');
  assert.equal(sourcedFrom(db, r.node_id).length, 0);
  db.close();
});

check('P10 inferSource with free text that resolves to nothing: none source_segment_unresolved', () => {
  const db = migratedDb();
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p10', sessionId: 's1', sourceSegment: 'a loose remark in the hall', inferSource: true });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.deepEqual(r.provenance, { status: 'none', reason: 'source_segment_unresolved' });
  assert.equal(sourcedFrom(db, r.node_id).length, 0);
  db.close();
});

check('P11 atomic standalone: an edge failure rolls the claim node back, no open transaction', () => {
  const db = migratedDb();
  addFailTrigger(db);
  const sid = 's-atomic';
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p11', sessionId: sid, sourceSegment: 'seg-p11', sourceNodeId: 'artifact:a1' });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.reason, 'claim_provenance_write_failed');
  assert.equal(nodeRow(db, CLAIM_NODE_ID(sid, 'seg-p11')), undefined, 'the claim node must be rolled back');
  assert.equal(db.isTransaction, false);
  db.close();
});

check('P12 atomic nested: the failing call rolls back to its savepoint; the caller transaction survives', () => {
  const db = migratedDb();
  addFailTrigger(db);
  const sid = 's-nested';
  db.exec('BEGIN');
  seed(db, 'marker:p12', 'note');
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p12', sessionId: sid, sourceSegment: 'seg-p12', sourceNodeId: 'artifact:a1' });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.reason, 'claim_provenance_write_failed');
  assert.equal(db.isTransaction, true, 'the caller transaction must stay open');
  db.exec('COMMIT');
  assert.ok(nodeRow(db, 'marker:p12'), 'the caller marker must survive');
  assert.equal(nodeRow(db, CLAIM_NODE_ID(sid, 'seg-p12')), undefined, 'the claim must be rolled back');
  db.close();
});

check('P13 no inferSource: a sourceSegment equal to an existing node id writes no edge (opt-in)', () => {
  const db = migratedDb();
  seed(db, 'note:n1', 'note');
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p13', sessionId: 's1', sourceSegment: 'note:n1' });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM edges WHERE source = ?').get(r.node_id).n, 0);
  assert.equal(r.provenance.status, 'none');
  assert.equal(r.provenance.reason, 'no_source_named');
  db.close();
});

check('P14 sourceNodeId equal to the claim id: none self_source, no self edge', () => {
  const db = migratedDb();
  const selfId = CLAIM_NODE_ID('s1', 'seg-p14');
  const r = writeClaimNode(db, { knowledge_type: 'fact', text: 'p14', sessionId: 's1', sourceSegment: 'seg-p14', sourceNodeId: selfId });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.node_id, selfId);
  assert.equal(r.provenance.status, 'none');
  assert.equal(r.provenance.reason, 'self_source');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM edges WHERE source = ?').get(selfId).n, 0);
  db.close();
});

check('P15 Part 8: edge properties are relation, origin, via strings only, no claim text, review_status NULL', () => {
  const db = migratedDb();
  seed(db, 'artifact:a1');
  seed(db, 'meetings/mtg-9');
  seed(db, 'claim:artifact:cccccccccccc', 'claim');
  const texts = ['secret claim text alpha', 'secret claim text beta', 'secret claim text gamma'];
  writeClaimNode(db, { knowledge_type: 'fact', text: texts[0], sessionId: 's1', sourceSegment: 'p15a', sourceNodeId: 'artifact:a1', provenanceOrigin: 'claim_write' });
  writeClaimNode(db, { knowledge_type: 'fact', text: texts[1], sessionId: 's1', sourceSegment: 'mtg-9#t0001', inferSource: true });
  writeClaimNode(db, { knowledge_type: 'fact', text: texts[2], sessionId: 's1', sourceSegment: 'x:cccccccccccc', inferSource: true });
  const rows = db.prepare("SELECT properties, review_status FROM edges WHERE type = 'SOURCED_FROM'").all();
  assert.equal(rows.length, 3, JSON.stringify(rows));
  for (const row of rows) {
    const p = JSON.parse(row.properties);
    assert.deepEqual(Object.keys(p).sort(), ['origin', 'relation', 'via']);
    for (const k of Object.keys(p)) assert.equal(typeof p[k], 'string');
    for (const t of texts) assert.equal(row.properties.indexOf(t), -1, 'claim text must not ride an edge');
    assert.equal(row.review_status, null);
  }
  db.close();
});

check('P16 version path keeps one edge on the new version; a 301-char sourceNodeId is refused before any write', () => {
  const db = migratedDb();
  seed(db, 'artifact:a1');
  const base = { knowledge_type: 'fact', text: 'version one', sessionId: 's-v', sourceSegment: 'm1#t0007', sourceNodeId: 'artifact:a1' };
  const r1 = writeClaimNode(db, base);
  assert.equal(r1.ok, true, JSON.stringify(r1));
  db.prepare("UPDATE nodes SET review_status = 'confirmed', confirmed_by = 'user', confirmed_at = ? WHERE id = ?").run(Date.now(), r1.node_id);
  const r2 = writeClaimNode(db, Object.assign({}, base, { text: 'version two' }));
  assert.equal(r2.ok, true, JSON.stringify(r2));
  assert.notEqual(r2.node_id, r1.node_id);
  const rows = sourcedFrom(db, r2.node_id);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].target, 'artifact:a1');

  const before = db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim'").get().n;
  const bad = writeClaimNode(db, { knowledge_type: 'fact', text: 'too long', sessionId: 's-v', sourceSegment: 'p16-bad', sourceNodeId: 'x'.repeat(301) });
  assert.equal(bad.ok, false);
  assert.equal(bad.reason, 'invalid_source_node_id');
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim'").get().n, before);
  db.close();
});

console.log('-- writeReasoningNode and provenancePlain (R1 to R4) --');

const RN = { nodeType: 'claim', epistemicType: 'observation', text: 'filed artifact claim', origin: 'artifact_file' };

check('R1 provenanceNodeId writes one SOURCED_FROM edge via filed_artifact; edges_written does not count it', () => {
  const db = migratedDb();
  seed(db, 'artifact:file1');
  const r = writeReasoningNode(db, Object.assign({}, RN, { nodeId: 'claim:artifact:r1', provenanceNodeId: 'artifact:file1' }));
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.edges_written, 0);
  const rows = sourcedFrom(db, 'claim:artifact:r1');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].target, 'artifact:file1');
  assert.deepEqual(JSON.parse(rows[0].properties), { relation: 'sourced_from', origin: 'artifact_file', via: 'filed_artifact' });
  assert.deepEqual(r.provenance, { status: 'linked', edge_type: 'SOURCED_FROM', target_id: 'artifact:file1', via: 'filed_artifact', target_found: true });
  db.close();
});

check('R2 provenanceNodeId with a failing edge write rolls the reasoning node back', () => {
  const db = migratedDb();
  addFailTrigger(db);
  const r = writeReasoningNode(db, Object.assign({}, RN, { nodeId: 'claim:artifact:r2', provenanceNodeId: 'artifact:file2' }));
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.reason, 'claim_provenance_write_failed');
  assert.equal(nodeRow(db, 'claim:artifact:r2'), undefined);
  assert.equal(db.isTransaction, false);
  db.close();
});

check('R3 without provenanceNodeId the result has no provenance key and edges_written is as before', () => {
  const db = migratedDb();
  const r = writeReasoningNode(db, Object.assign({}, RN, {
    nodeId: 'claim:artifact:r3', subjectNodeId: 'subj:1', evidenceNodeIds: ['ev:1', 'ev:2'], framework: 'Jobs To Be Done',
  }));
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(Object.prototype.hasOwnProperty.call(r, 'provenance'), false);
  assert.equal(r.edges_written, 4);
  assert.deepEqual(Object.keys(r).sort(), ['edges_written', 'framework_edge', 'node_id', 'ok']);
  db.close();
});

check('R4 provenancePlain gives one ASCII sentence per none reason and for a dangling link, null for a found link', () => {
  const reasons = ['no_source_named', 'source_segment_unresolved', 'meeting_artifact_not_found', 'source_ambiguous', 'self_source'];
  for (const reason of reasons) {
    const s = provenancePlain({ status: 'none', reason: reason, meeting_id: 'mtg-1' });
    assert.equal(typeof s, 'string', reason);
    assert.ok(s.length > 0, reason);
    assert.ok(/^[\x20-\x7e]+$/.test(s), 'ASCII only: ' + reason);
  }
  const dangling = provenancePlain({ status: 'linked', edge_type: 'SOURCED_FROM', target_id: 'x', via: 'source_node_id', target_found: false });
  assert.equal(typeof dangling, 'string');
  assert.ok(dangling.length > 0 && /^[\x20-\x7e]+$/.test(dangling));
  assert.equal(provenancePlain({ status: 'linked', edge_type: 'SOURCED_FROM', target_id: 'x', via: 'source_node_id', target_found: true }), null);
  assert.ok(provenancePlain({ status: 'none', reason: 'no_source_named' }).indexOf('source_node_id') !== -1);
  assert.ok(provenancePlain({ status: 'none', reason: 'meeting_artifact_not_found', meeting_id: 'mtg-1' }).indexOf('mtg-1') !== -1);
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail > 0 ? 1 : 0);
