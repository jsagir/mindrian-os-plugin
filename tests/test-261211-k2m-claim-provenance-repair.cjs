#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-k2m (handoff item 4, existing rooms): the claim provenance repair library.
 *
 * planRoomRepair reads a room and lists, for each claim with no provenance edge, the one source its stored
 * properties name with certainty (a linkable item) or a typed reason why nothing can be linked. applyRoomRepair
 * writes exactly the linkable edges in one write unit per room and changes no node.
 *
 * The owner SQLite graph mending rule (2026-12-02): fail closed, BEGIN IMMEDIATE with a busy timeout, one atomic
 * unit, tests first with the busy-lock, forced-error and post-condition cases, no json_extract on stored JSON.
 *
 * Legs:
 *   K1   planRoomRepair classifies the seeded cases (a) to (l)
 *   K2   the plan is read-only: nodes and edges hashes unchanged; it runs on a readOnly handle
 *   K3   apply writes exactly (a) to (d) with the 3-key properties and review_status NULL; nodes unchanged;
 *        every edge row that existed before is byte-identical
 *   K4   a second apply writes nothing
 *   K5   a forced edge failure writes nothing and leaves no transaction open
 *   K6   a held write lock gives room_db_busy, retryable, and writes nothing
 *   K7   a confirmed claim stays confirmed (Canon Part 9); every linked claim has exactly 1 edge to its target
 *   K8   edge properties carry relation, origin and via only, no claim text; no network or brain module
 *   K9   a CLI claim filed before its transcript was indexed becomes linkable once the node exists
 *   K10  writeProvenanceEdge refuses bad input and writes the exact 3-key properties
 *
 * Node built-ins only. No em or en dashes.
 */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-k2m-claim-provenance-repair.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const { DatabaseSync } = require('node:sqlite');
const ROOT = path.resolve(__dirname, '..');
const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
const { insertNode } = require(path.join(ROOT, 'lib', 'core', 'node-insert.cjs'));
const { runMigration } = require(path.join(ROOT, 'lib', 'core', 'migrations', 'phase-160-nodes-bitemporal.cjs'));
const { applySchema } = require(path.join(__dirname, 'claim-harness', 'build-fixture-room-db.cjs'));
const MODULE_PATH = path.join(ROOT, 'lib', 'core', 'claim-provenance-repair.cjs');

let repair = null;
let loadError = null;
try { repair = require(MODULE_PATH); } catch (e) { loadError = e; }

let pass = 0;
let fail = 0;
function check(label, fn) {
  try {
    fn();
    pass += 1;
    console.log('PASS: ' + label);
  } catch (e) {
    fail += 1;
    console.log('FAIL: ' + label + ' :: ' + String(e && e.message ? e.message : e).split('\n').slice(0, 6).join(' | '));
  }
}

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'k2m-repair-'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ } });

const AID1 = 'aaaaaaaaaaa1';
const AID2 = 'bbbbbbbbbbb2';
const AID3 = 'ccccccccccc3';
const AID4 = 'ddddddddddd4';
const SESSION = 'sess-k2m-repair';
const TEXTS = {
  a: 'k2m repair a: pilots closed in the first quarter.',
  b: 'k2m repair b: churn stayed under two percent.',
  c: 'k2m repair c: a filed note about the problem.',
  d: 'k2m repair d: the budget can be reallocated.',
  e: 'k2m repair e: a roundtable claim with no transcript filed.',
  f: 'k2m repair f: a claim keyed by a bare segment id.',
  g: 'k2m repair g: already linked through the graph writer.',
  h: 'k2m repair h: only a job link, not provenance.',
  i: 'k2m repair i: a claim with another source.',
  j: 'k2m repair j: two files carry this artifact id.',
  k: 'k2m repair k: no file carries this artifact id.',
  l: 'k2m repair l: properties are unreadable.',
};

function openFileDb(dir, opts) {
  fs.mkdirSync(path.join(dir, '.mindrian'), { recursive: true });
  return new DatabaseSync(path.join(dir, '.mindrian', 'room.db'), opts || { timeout: 5000 });
}
function seedNode(db, id, type) {
  insertNode(db, id, type || 'Artifact', '{}', {
    source_path: 'seed:' + id, created_by: 'system', confidence: 1.0, review_status: 'proposed', epistemic_type: 'observation',
  });
}
function writeFile(dir, rel, aid) {
  const f = path.join(dir, rel + '.md');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, '---\ntitle: ' + path.basename(rel) + '\nartifact_id: ' + aid + '\n---\n\nBody.\n');
}
function claim(db, text, segment, extraProps) {
  const p = { knowledge_type: 'fact', text: text, sessionId: SESSION, sourceSegment: segment };
  if (extraProps) p.extraProps = extraProps;
  const r = navigation.writeClaimNode(db, p);
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.provenance.status, 'none', 'seed claims are born with no provenance edge');
  return r.node_id;
}
function artifactClaim(db, aid, text) {
  const r = navigation.writeReasoningNode(db, {
    nodeId: 'claim:artifact:' + aid, nodeType: 'claim', epistemicType: 'conclusion', text: text,
    section: 'problem-definition', sourcePath: 'artifact:' + aid, origin: 'artifact_file',
  });
  assert.equal(r.ok, true, JSON.stringify(r));
  return r.node_id;
}

// A file-backed room with every K1 case. Returns { dir, db, ids }.
function seedRoom(name) {
  const dir = path.join(TMP, name);
  fs.mkdirSync(dir, { recursive: true });
  const db = openFileDb(dir);
  applySchema(db);
  runMigration(db);
  const ids = {};
  // (a) properties.meeting_id names a meeting whose transcript node exists.
  seedNode(db, 'meetings/mtg-a/transcript');
  ids.a = claim(db, TEXTS.a, 'seg-a', { meeting_id: 'mtg-a', meeting_date: '2026-12-01' });
  // (b) the segment key names the meeting; only the meeting folder node exists.
  seedNode(db, 'meetings/mtg-b');
  ids.b = claim(db, TEXTS.b, 'mtg-b#t0003');
  // (c) a claim:artifact node whose Artifact file carries its artifact id.
  seedNode(db, 'problem-definition/note-a');
  writeFile(dir, 'problem-definition/note-a', AID1);
  ids.c = artifactClaim(db, AID1, TEXTS.c);
  // (d) the segment names one 12-character artifact id with a claim:artifact node.
  seedNode(db, 'claim:artifact:' + AID2);
  ids.d = claim(db, TEXTS.d, 'opportunity-pyramid:' + AID2 + ':reallocate');
  // (e) a roundtable key whose meeting has no node.
  ids.e = claim(db, TEXTS.e, '2026-12-09-x#t00:13:37');
  // (f) a bare segment id.
  ids.f = claim(db, TEXTS.f, 's12');
  // (g) a (d)-shaped claim already linked by the graph writer.
  ids.g = claim(db, TEXTS.g, 'opportunity-pyramid:' + AID2 + ':keep');
  assert.equal(navigation.writeEdge(db, { source_id: ids.g, target_id: 'claim:artifact:' + AID2, edge_type: 'SOURCED_FROM', properties: { relation: 'sourced_from', origin: 'graph_write' } }).ok, true);
  // (h) only a job link.
  ids.h = claim(db, TEXTS.h, 's-h');
  assert.equal(navigation.writeEdge(db, { source_id: ids.h, target_id: 'jtbd:explore', edge_type: 'SOURCED_FROM', properties: { relation: 'sourced_from', origin: 'artifact_file' } }).ok, true);
  // (i) another provenance edge and nothing derivable.
  ids.i = claim(db, TEXTS.i, 's-i');
  assert.equal(navigation.writeEdge(db, { source_id: ids.i, target_id: 'problem-definition/other', edge_type: 'SOURCED_FROM', properties: { relation: 'sourced_from', origin: 'graph_write' } }).ok, true);
  // (j) two Artifact files carry one artifact id.
  seedNode(db, 'market-analysis/dup-1');
  seedNode(db, 'market-analysis/dup-2');
  writeFile(dir, 'market-analysis/dup-1', AID3);
  writeFile(dir, 'market-analysis/dup-2', AID3);
  ids.j = artifactClaim(db, AID3, TEXTS.j);
  // (k) no file carries the artifact id.
  ids.k = artifactClaim(db, AID4, TEXTS.k);
  // (l) properties that are not JSON (a direct statement: tests are outside the writer-inventory scan).
  ids.l = claim(db, TEXTS.l, 's-l');
  db.prepare('UPDATE nodes SET properties = ? WHERE id = ?').run('not json {', ids.l);
  return { dir, db, ids };
}

function hashRows(rows) {
  return crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
}
function nodesHash(db) { return hashRows(db.prepare('SELECT * FROM nodes ORDER BY id').all()); }
function edgesRows(db) { return db.prepare('SELECT * FROM edges ORDER BY source, target, type').all(); }
function edgesHash(db) { return hashRows(edgesRows(db)); }
function sourcedFrom(db, id) {
  return db.prepare("SELECT target, properties, review_status FROM edges WHERE source = ? AND type = 'SOURCED_FROM' ORDER BY target").all(id);
}
function findItem(list, id) { return (list || []).find((x) => x.claim_id === id) || null; }

console.log('test-261211-k2m-claim-provenance-repair');

check('K0 the module loads and exports planRoomRepair, applyRoomRepair, reasonText, REPAIR_ORIGIN', () => {
  assert.equal(loadError, null, String(loadError && loadError.message));
  assert.equal(typeof repair.planRoomRepair, 'function');
  assert.equal(typeof repair.applyRoomRepair, 'function');
  assert.equal(typeof repair.reasonText, 'function');
  assert.equal(repair.REPAIR_ORIGIN, 'claim_provenance_repair');
  assert.equal(typeof navigation.writeProvenanceEdge, 'function', 'navigation.cjs must re-export writeProvenanceEdge');
  assert.equal(typeof navigation.resolveClaimSource, 'function', 'navigation.cjs must re-export resolveClaimSource');
});

if (loadError) {
  console.log('');
  console.log('PASS=' + pass + ' FAIL=' + (fail + 10));
  process.exit(1);
}

const R = seedRoom('main');
const { db, ids } = R;
// K7 setup: a human confirmed claim (a) before the repair.
const confirmed = navigation.confirmNode(db, ids.a, 'k2m-test-human', 'k7 confirm before the repair');
const preConfirmedBy = db.prepare('SELECT review_status, confirmed_by FROM nodes WHERE id = ?').get(ids.a);

const preNodes = nodesHash(db);
const preEdgesRows = edgesRows(db);
const preEdges = hashRows(preEdgesRows);
let plan = null;

check('K1 planRoomRepair classifies (a) to (l)', () => {
  plan = repair.planRoomRepair(db, R.dir);
  assert.equal(plan.ok, true, JSON.stringify(plan));
  const want = {
    a: { target_id: 'meetings/mtg-a/transcript', via: 'meeting_artifact', basis: 'meeting_id' },
    b: { target_id: 'meetings/mtg-b', via: 'meeting_artifact', basis: 'source_segment' },
    c: { target_id: 'problem-definition/note-a', via: 'filed_artifact', basis: 'artifact_id' },
    d: { target_id: 'claim:artifact:' + AID2, via: 'source_segment_artifact', basis: 'source_segment' },
  };
  for (const k of Object.keys(want)) {
    const it = findItem(plan.linkable, ids[k]);
    assert.ok(it, '(' + k + ') must be linkable: ' + JSON.stringify(plan.linkable));
    assert.deepEqual({ target_id: it.target_id, via: it.via, basis: it.basis }, want[k], '(' + k + ')');
  }
  assert.equal(plan.linkable.length, 4, 'exactly (a) to (d) are linkable: ' + JSON.stringify(plan.linkable));
  const e = findItem(plan.unresolved, ids.e);
  assert.ok(e && e.reason === 'meeting_artifact_not_found' && e.meeting_id === '2026-12-09-x', '(e) ' + JSON.stringify(e));
  const f = findItem(plan.unresolved, ids.f);
  assert.ok(f && f.reason === 'source_segment_unresolved', '(f) ' + JSON.stringify(f));
  assert.equal(findItem(plan.linkable, ids.g), null, '(g) must not be linkable');
  assert.equal(findItem(plan.unresolved, ids.g), null, '(g) must not be unresolved');
  assert.equal(plan.already_linked, 1, '(g) is the one already linked claim');
  const h = findItem(plan.unresolved, ids.h);
  assert.ok(h, '(h) a job link is not provenance, so (h) is unresolved: ' + JSON.stringify(plan.unresolved));
  assert.equal(findItem(plan.unresolved, ids.i), null, '(i) must not be unresolved');
  assert.equal(plan.other_provenance, 1, '(i) is the one claim with other provenance');
  const j = findItem(plan.unresolved, ids.j);
  assert.ok(j && j.reason === 'source_ambiguous' && j.artifact_id === AID3, '(j) ' + JSON.stringify(j));
  const k = findItem(plan.unresolved, ids.k);
  assert.ok(k && k.reason === 'artifact_node_not_found' && k.artifact_id === AID4, '(k) ' + JSON.stringify(k));
  const l = findItem(plan.unresolved, ids.l);
  assert.ok(l && l.reason === 'properties_unreadable', '(l) ' + JSON.stringify(l));
  assert.equal(plan.claims_checked, 12, 'claims_checked counts every claim row');
  for (const it of plan.unresolved) {
    assert.equal(typeof repair.reasonText(it.reason, it), 'string');
    assert.ok(/^[\x20-\x7e]+$/.test(repair.reasonText(it.reason, it)), 'reasonText is one ASCII sentence: ' + it.reason);
  }
  assert.ok(repair.reasonText('meeting_artifact_not_found', e).indexOf('2026-12-09-x') !== -1, 'reasonText names the meeting id');
  assert.ok(repair.reasonText('meeting_artifact_not_found', e).indexOf('meetings/2026-12-09-x/transcript.md') !== -1, 'reasonText names the transcript path');
  assert.ok(repair.reasonText('artifact_node_not_found', k).indexOf(AID4) !== -1, 'reasonText names the artifact id');
});

check('K2 planRoomRepair is read-only and runs on a readOnly handle', () => {
  assert.equal(nodesHash(db), preNodes, 'nodes hash changed');
  assert.equal(edgesHash(db), preEdges, 'edges hash changed');
  const ro = new DatabaseSync(path.join(R.dir, '.mindrian', 'room.db'), { readOnly: true });
  try {
    const p = repair.planRoomRepair(ro, R.dir);
    assert.equal(p.ok, true, JSON.stringify(p));
    assert.equal(p.linkable.length, 4);
  } finally {
    ro.close();
  }
});

let applied = null;
check('K3 applyRoomRepair writes exactly (a) to (d); nodes unchanged; old edge rows byte-identical', () => {
  applied = repair.applyRoomRepair(db, R.dir);
  assert.equal(applied.ok, true, JSON.stringify(applied));
  assert.equal(applied.linked, 4, JSON.stringify(applied));
  assert.equal(applied.links.length, 4);
  assert.deepEqual(applied.recheck, { linkable: 0, unresolved: plan.unresolved.length });
  const want = { a: ['meetings/mtg-a/transcript', 'meeting_artifact'], b: ['meetings/mtg-b', 'meeting_artifact'], c: ['problem-definition/note-a', 'filed_artifact'], d: ['claim:artifact:' + AID2, 'source_segment_artifact'] };
  for (const k of Object.keys(want)) {
    const rows = sourcedFrom(db, ids[k]);
    assert.equal(rows.length, 1, '(' + k + ') ' + JSON.stringify(rows));
    assert.equal(rows[0].target, want[k][0]);
    assert.deepEqual(JSON.parse(rows[0].properties), { relation: 'sourced_from', origin: 'claim_provenance_repair', via: want[k][1] });
    assert.equal(rows[0].review_status, null, 'a repair edge carries no review_status');
  }
  assert.equal(nodesHash(db), preNodes, 'the nodes table changed');
  const after = edgesRows(db);
  assert.equal(after.length, preEdgesRows.length + 4, 'exactly 4 new edge rows');
  for (const old of preEdgesRows) {
    const same = after.find((r) => r.source === old.source && r.target === old.target && r.type === old.type);
    assert.deepEqual(same, old, 'an existing edge row changed: ' + old.source + ' -> ' + old.target);
  }
  const g = sourcedFrom(db, ids.g);
  assert.equal(JSON.parse(g[0].properties).origin, 'graph_write', '(g) keeps origin graph_write');
});

check('K4 a second apply writes nothing and the plan lists 0 linkable', () => {
  const before = edgesHash(db);
  const again = repair.applyRoomRepair(db, R.dir);
  assert.equal(again.ok, true, JSON.stringify(again));
  assert.equal(again.linked, 0);
  assert.equal(edgesHash(db), before);
  assert.equal(repair.planRoomRepair(db, R.dir).linkable.length, 0);
});

check('K7 a confirmed claim stays confirmed; every linked claim has exactly 1 edge to its target', () => {
  assert.equal(confirmed && confirmed.ok, true, 'setup: confirmNode ' + JSON.stringify(confirmed));
  const row = db.prepare('SELECT review_status, confirmed_by FROM nodes WHERE id = ?').get(ids.a);
  assert.equal(row.review_status, 'confirmed');
  assert.equal(row.confirmed_by, preConfirmedBy.confirmed_by);
  for (const l of applied.links) {
    const n = db.prepare("SELECT COUNT(*) AS n FROM edges WHERE source = ? AND target = ? AND type = 'SOURCED_FROM'").get(l.claim_id, l.target_id).n;
    assert.equal(n, 1, l.claim_id);
  }
});

check('K8 new edges carry relation, origin and via only, no claim text; no network or brain module', () => {
  const rows = db.prepare("SELECT properties FROM edges WHERE type = 'SOURCED_FROM'").all()
    .map((r) => JSON.parse(r.properties)).filter((p) => p.origin === 'claim_provenance_repair');
  assert.equal(rows.length, 4);
  for (const p of rows) {
    assert.deepEqual(Object.keys(p).sort(), ['origin', 'relation', 'via']);
    for (const v of Object.values(p)) {
      for (const t of Object.values(TEXTS)) assert.ok(String(v).indexOf(t) === -1, 'claim text in an edge property');
    }
  }
  const src = fs.readFileSync(MODULE_PATH, 'utf8');
  assert.ok(!/require\(['"](node:)?(https?|net)['"]\)/.test(src), 'a network module is required');
  assert.ok(!/brain/i.test(src), 'the module names brain');
});

check('K5 a forced edge failure writes nothing and leaves no transaction open', () => {
  const S = seedRoom('k5');
  const p = repair.planRoomRepair(S.db, S.dir);
  assert.equal(p.linkable.length, 4);
  const third = p.linkable[2].target_id;
  const before = edgesHash(S.db);
  S.db.exec("CREATE TRIGGER k2m_fail BEFORE INSERT ON edges WHEN NEW.target = '" + third.replace(/'/g, "''") + "' BEGIN SELECT RAISE(ABORT, 'k2m forced'); END;");
  const r = repair.applyRoomRepair(S.db, S.dir);
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.reason, 'repair_edge_write_failed');
  assert.equal(r.claim_id, p.linkable[2].claim_id);
  assert.equal(edgesHash(S.db), before, 'the edges table changed');
  assert.equal(S.db.isTransaction, false, 'a transaction was left open');
  S.db.exec('DROP TRIGGER k2m_fail');
  const ok = repair.applyRoomRepair(S.db, S.dir);
  assert.equal(ok.ok, true, JSON.stringify(ok));
  assert.equal(ok.linked, 4);
  S.db.close();
});

check('K6 a held write lock gives room_db_busy, retryable; nothing is written; after release apply works', () => {
  const S = seedRoom('k6');
  S.db.close();
  const holder = openFileDb(S.dir);
  const nodesBefore = nodesHash(holder);
  const edgesBefore = edgesHash(holder);
  holder.exec('BEGIN IMMEDIATE');
  const h = openFileDb(S.dir, { timeout: 50 });
  let r;
  try {
    r = repair.applyRoomRepair(h, S.dir);
  } finally {
    holder.exec('ROLLBACK');
  }
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.reason, 'room_db_busy');
  assert.equal(r.retryable, true);
  assert.equal(nodesHash(holder), nodesBefore);
  assert.equal(edgesHash(holder), edgesBefore);
  const ok = repair.applyRoomRepair(h, S.dir);
  assert.equal(ok.ok, true, JSON.stringify(ok));
  assert.equal(ok.linked, 4);
  h.close();
  holder.close();
});

check('K9 a CLI claim filed before its transcript was indexed becomes linkable once the node exists', () => {
  const dir = path.join(TMP, 'k9');
  const d = openFileDb(dir);
  applySchema(d);
  runMigration(d);
  // The Task 1 option set (commands/file-meeting.md Step 3b).
  const w = navigation.writeClaimNode(d, {
    knowledge_type: 'fact', text: 'k2m k9 a CLI claim.', sessionId: SESSION, sourceSegment: 'mtg-k9#ts01',
    meetingId: 'mtg-k9', inferSource: true, provenanceOrigin: 'file_meeting', eventTime: '2026-12-09',
    extraProps: { meeting_id: 'mtg-k9', meeting_date: '2026-12-09' },
  });
  assert.equal(w.ok, true);
  assert.equal(w.provenance.reason, 'meeting_artifact_not_found');
  const p0 = repair.planRoomRepair(d, dir);
  assert.equal(findItem(p0.unresolved, w.node_id).reason, 'meeting_artifact_not_found');
  // The indexer upserts the transcript as an Artifact node.
  insertNode(d, 'meetings/mtg-k9/transcript', 'Artifact', JSON.stringify({ section: 'meetings', title: 'transcript' }), {
    source_path: 'meetings/mtg-k9/transcript.md', created_by: 'system', confidence: 1.0, review_status: 'proposed', epistemic_type: 'observation',
  });
  const p1 = repair.planRoomRepair(d, dir);
  const it = findItem(p1.linkable, w.node_id);
  assert.ok(it && it.basis === 'meeting_id' && it.via === 'meeting_artifact' && it.target_id === 'meetings/mtg-k9/transcript', JSON.stringify(p1));
  const a = repair.applyRoomRepair(d, dir);
  assert.equal(a.ok, true, JSON.stringify(a));
  const rows = sourcedFrom(d, w.node_id);
  assert.equal(rows.length, 1);
  assert.deepEqual(JSON.parse(rows[0].properties), { relation: 'sourced_from', origin: 'claim_provenance_repair', via: 'meeting_artifact' });
  d.close();
});

check('K10 writeProvenanceEdge refuses bad input and writes the exact 3-key properties', () => {
  const d = new DatabaseSync(':memory:');
  applySchema(d);
  runMigration(d);
  const W = navigation.writeProvenanceEdge;
  const count = () => d.prepare('SELECT COUNT(*) AS n FROM edges').get().n;
  assert.deepEqual(W(d, 'claim:x', 'claim:x', 'meeting_artifact', 'claim_provenance_repair'), { ok: false, reason: 'invalid_provenance_link' });
  assert.deepEqual(W(d, 'claim:x', 'meetings/m', 'made_up_via', 'claim_provenance_repair'), { ok: false, reason: 'invalid_provenance_link' });
  assert.deepEqual(W(d, 'y'.repeat(301), 'meetings/m', 'meeting_artifact', 'claim_provenance_repair'), { ok: false, reason: 'invalid_provenance_link' });
  assert.deepEqual(W(d, 'claim:x', '', 'meeting_artifact', 'claim_provenance_repair'), { ok: false, reason: 'invalid_provenance_link' });
  assert.equal(count(), 0, 'a refused call wrote an edge');
  const ok = W(d, 'claim:x', 'problem-definition/n', 'filed_artifact', 'claim_provenance_repair');
  assert.equal(ok.ok, true, JSON.stringify(ok));
  const row = d.prepare("SELECT properties FROM edges WHERE source = 'claim:x'").get();
  assert.deepEqual(JSON.parse(row.properties), { relation: 'sourced_from', origin: 'claim_provenance_repair', via: 'filed_artifact' });
  const fallback = W(d, 'claim:z', 'meetings/m', 'meeting_artifact', 'Not An Origin!');
  assert.equal(fallback.ok, true);
  assert.equal(JSON.parse(d.prepare("SELECT properties FROM edges WHERE source = 'claim:z'").get().properties).origin, 'claim_writer');
  d.close();
});

check('dash guard: no em or en dash in this test or the module', () => {
  for (const f of [__filename, MODULE_PATH]) {
    const t = fs.readFileSync(f, 'utf8');
    assert.ok(t.indexOf(String.fromCharCode(0x2013)) === -1 && t.indexOf(String.fromCharCode(0x2014)) === -1, f);
  }
});

db.close();
console.log('');
console.log('PASS=' + pass + ' FAIL=' + fail);
process.exit(fail === 0 ? 0 : 1);
