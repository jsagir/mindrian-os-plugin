'use strict';
/*
 * Phase 415 plan 01 (design slice S1, owner ruling 9 of 2026-12-16): the edge
 * vocabulary floor for EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO and
 * REVERSE_SALIENT, and the BELONGS_TO endpoint rule (R2-M1, CTO call option a).
 *
 * Legs:
 *   VT1 membership of the five types; the prior floor stays; the Set is a frozen
 *       Set instance. No leg reads the Set size (floor discipline).
 *   VT2 a writeEdge round trip for each of the five types on a migrated room.db.
 *   VT3 a made-up type is refused with invalid_edge_type.
 *   VT4 BELONGS_TO is refused with invalid_edge_endpoint unless the source is an
 *       Artifact node and the target is a Section node (room to room, Section to
 *       Artifact, Artifact to a missing node).
 *   VT5 a BELONGS_TO written through writeEdge is regenerable: after
 *       rebuildGraph only the row the indexer regenerated from the folders stays.
 *
 * Plan 415-03 appends the reader legs R1 and up to this file.
 *
 * Fixtures hold synthetic text only. HOME and MINDRIAN_ROOMS_HOME point at a
 * temp dir before any plugin module loads. Hyphens only, no em dash.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-415-vocab-'));
process.env.HOME = SCRATCH;
process.env.MINDRIAN_ROOMS_HOME = path.join(SCRATCH, 'rooms');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });

const REPO = path.resolve(__dirname, '..');
const { ALLOWED_EDGE_TYPES, writeEdge } = require(path.join(REPO, 'lib', 'core', 'navigation', 'edges.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const { insertNode } = require(path.join(REPO, 'lib', 'core', 'node-insert.cjs'));
const lazygraph = require(path.join(REPO, 'lib', 'core', 'lazygraph-ops.cjs'));

const FIVE = ['EVIDENCES', 'DEPENDS_ON', 'ASSUMES', 'BELONGS_TO', 'REVERSE_SALIENT'];

// The prior floor: every member tests/test-189-edge-floor.cjs names.
const PRIOR_FLOOR = [
  'DEFERRED', 'REJECTED', 'REJECTED_BECAUSE', 'STATES', 'SUPPORTS', 'UMBILICAL_TO',
  'REMEMBERED_AS', 'ATTRIBUTED_TO', 'NOT_REMEMBERED_BECAUSE',
];

let passed = 0;
let failed = 0;

async function leg(name, fn) {
  try {
    await fn();
    console.log('  ok - ' + name);
    passed += 1;
  } catch (e) {
    console.log('  FAIL - ' + name + ': ' + String(e && e.message ? e.message : e).split('\n')[0]);
    failed += 1;
  }
}

function newRoom(label) {
  const roomDir = path.join(SCRATCH, 'room-' + label);
  fs.mkdirSync(roomDir, { recursive: true });
  fs.writeFileSync(path.join(roomDir, '.room-root'), JSON.stringify({ slug: 'room-' + label }) + '\n', 'utf8');
  return roomDir;
}

function seedNode(db, id, type) {
  insertNode(db, id, type, JSON.stringify({ name: id }), { epistemic_type: 'observation' });
}

function belongsRows(db) {
  return db.prepare(
    "SELECT source, target, type, properties FROM edges WHERE type = 'BELONGS_TO' ORDER BY source, target"
  ).all().map((r) => ({ source: r.source, target: r.target, type: r.type, properties: r.properties }));
}

async function main() {
  console.log('Phase 415-01 edge vocabulary floor (VT1 to VT5)');

  await leg('VT1 the five owner types are members', () => {
    for (const t of FIVE) assert.ok(ALLOWED_EDGE_TYPES.has(t), t + ' is not a member of ALLOWED_EDGE_TYPES');
  });
  await leg('VT1 every prior floor member stays', () => {
    for (const t of PRIOR_FLOOR) assert.ok(ALLOWED_EDGE_TYPES.has(t), 'prior floor member missing: ' + t);
  });
  await leg('VT1 the Set is a frozen Set instance', () => {
    assert.ok(ALLOWED_EDGE_TYPES instanceof Set, 'ALLOWED_EDGE_TYPES is not a Set');
    assert.ok(Object.isFrozen(ALLOWED_EDGE_TYPES), 'ALLOWED_EDGE_TYPES is not frozen');
  });

  const roomDir = newRoom('roundtrip');
  const db = openRoomDb(roomDir);
  try {
    seedNode(db, 'sec-a/note-1', 'Artifact');
    seedNode(db, 'sec-a', 'Section');
    seedNode(db, 'room:a', 'room');
    seedNode(db, 'room:b', 'room');

    const pairs = {
      EVIDENCES: ['evidence:e1', 'claim:c1'],
      DEPENDS_ON: ['goal:g1', 'claim:c1'],
      ASSUMES: ['claim:c1', 'assumption:a1'],
      BELONGS_TO: ['sec-a/note-1', 'sec-a'],
      REVERSE_SALIENT: ['sec-a/note-1', 'sec-a/note-2'],
    };
    for (const t of FIVE) {
      await leg('VT2 writeEdge round trip for ' + t, () => {
        const [s, g] = pairs[t];
        const r = writeEdge(db, { source_id: s, target_id: g, edge_type: t, properties: { relation: 'fixture' } });
        assert.equal(r.ok, true, t + ' write refused: ' + JSON.stringify(r));
        assert.equal(r.written, true, t + ' write not written: ' + JSON.stringify(r));
        const row = db.prepare('SELECT source, target, type FROM edges WHERE source = ? AND target = ? AND type = ?').get(s, g, t);
        assert.ok(row, t + ' row does not read back');
      });
    }

    await leg('VT3 a made-up type is refused with invalid_edge_type', () => {
      const r = writeEdge(db, { source_id: 'x:1', target_id: 'x:2', edge_type: 'NOT_A_REAL_TYPE', properties: {} });
      assert.equal(r.ok, false);
      assert.equal(r.reason, 'invalid_edge_type');
    });

    const refused = { ok: false, reason: 'invalid_edge_endpoint', detail: 'BELONGS_TO' };
    await leg('VT4 BELONGS_TO room to room is refused invalid_edge_endpoint', () => {
      const r = writeEdge(db, { source_id: 'room:a', target_id: 'room:b', edge_type: 'BELONGS_TO', properties: {} });
      assert.deepEqual(r, refused);
    });
    await leg('VT4 BELONGS_TO Section to Artifact is refused invalid_edge_endpoint', () => {
      const r = writeEdge(db, { source_id: 'sec-a', target_id: 'sec-a/note-1', edge_type: 'BELONGS_TO', properties: {} });
      assert.deepEqual(r, refused);
    });
    await leg('VT4 BELONGS_TO Artifact to a missing target is refused invalid_edge_endpoint', () => {
      const r = writeEdge(db, { source_id: 'sec-a/note-1', target_id: 'no-such-section', edge_type: 'BELONGS_TO', properties: {} });
      assert.deepEqual(r, refused);
    });
    await leg('VT4 no refused BELONGS_TO row landed', () => {
      const n = db.prepare("SELECT COUNT(*) AS n FROM edges WHERE type = 'BELONGS_TO' AND source IN ('room:a', 'sec-a')").get().n;
      assert.equal(n, 0);
    });
  } finally {
    closeRoomDb(db);
  }

  // VT5: regenerable on rebuild (R2-M1).
  const rebuildRoom = newRoom('rebuild');
  const SECTION = 'business-model';
  fs.mkdirSync(path.join(rebuildRoom, SECTION), { recursive: true });
  fs.writeFileSync(path.join(rebuildRoom, 'ROOM.md'), '# Fixture room\n\nSynthetic fixture for phase 415.\n', 'utf8');
  fs.writeFileSync(
    path.join(rebuildRoom, SECTION, 'fixture-note.md'),
    '# Fixture note\n\nSynthetic artifact body with no links.\n',
    'utf8'
  );
  const ARTIFACT_ID = SECTION + '/fixture-note';

  await leg('VT5 a writeEdge BELONGS_TO on an indexed artifact equals the regenerated row after rebuild', async () => {
    const conn = openRoomDb(rebuildRoom);
    try {
      const r1 = await lazygraph.rebuildGraph(conn, rebuildRoom);
      assert.equal(r1.success, true, 'first rebuild failed: ' + JSON.stringify(r1));
      const regenerated = belongsRows(conn);
      assert.ok(regenerated.some((x) => x.source === ARTIFACT_ID && x.target === SECTION),
        'the indexer did not write the fixture BELONGS_TO row: ' + JSON.stringify(regenerated));
      const w = writeEdge(conn, { source_id: ARTIFACT_ID, target_id: SECTION, edge_type: 'BELONGS_TO', properties: { relation: 'fixture' } });
      assert.equal(w.ok, true, 'writeEdge refused an Artifact to Section BELONGS_TO: ' + JSON.stringify(w));
      const r2 = await lazygraph.rebuildGraph(conn, rebuildRoom);
      assert.equal(r2.success, true, 'second rebuild failed: ' + JSON.stringify(r2));
      assert.deepEqual(belongsRows(conn), regenerated, 'after rebuild the BELONGS_TO rows differ from the regenerated rows');
    } finally {
      closeRoomDb(conn);
    }
  });

  await leg('VT5 a writeEdge BELONGS_TO whose artifact file is not on disk is gone after rebuild', async () => {
    const conn = openRoomDb(rebuildRoom);
    try {
      seedNode(conn, 'ghost-section/ghost-note', 'Artifact');
      seedNode(conn, 'ghost-section', 'Section');
      const w = writeEdge(conn, { source_id: 'ghost-section/ghost-note', target_id: 'ghost-section', edge_type: 'BELONGS_TO', properties: {} });
      assert.equal(w.ok, true, 'writeEdge refused a seeded Artifact to Section BELONGS_TO: ' + JSON.stringify(w));
      const r = await lazygraph.rebuildGraph(conn, rebuildRoom);
      assert.equal(r.success, true, 'rebuild failed: ' + JSON.stringify(r));
      const n = conn.prepare("SELECT COUNT(*) AS n FROM edges WHERE type = 'BELONGS_TO' AND source = 'ghost-section/ghost-note'").get().n;
      assert.equal(n, 0, 'the writeEdge BELONGS_TO row survived the rebuild');
    } finally {
      closeRoomDb(conn);
    }
  });

  console.log('');
  console.log('test-415-edge-vocab-floor: ' + passed + ' passed, ' + failed + ' failed');
  fs.rmSync(SCRATCH, { recursive: true, force: true });
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch (_e) { /* ignore */ }
  process.exit(1);
});
