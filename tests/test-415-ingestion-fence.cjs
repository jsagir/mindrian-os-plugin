'use strict';
/*
 * Phase 415 plan 01 (design slice S1, D-B1): the Brain ingestion fence.
 *
 * Brain ingestion raw-inserts suggested edges (lib/core/navigation/ingestion.cjs),
 * so the writeEdge endpoint rule and review_status never apply there, and the
 * gap, open-question and floor readers do not filter by created_by. Owner ruling 9
 * declares EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO and REVERSE_SALIENT for the
 * room, so the Brain must not land any of the five.
 *
 * Leg F1: the export BRAIN_INGEST_EXCLUDED_EDGE_TYPES is a frozen Set holding
 * exactly the five names; one suggestion per type writes no row of that type and
 * names the type in rejectedEdgeTypes; a SUPPORTS suggestion in the same packet
 * still lands (control).
 *
 * Harness: tests/test-273-ingestion-allowlist.cjs (openRoomDb on a temp dir, a
 * hand-built packetResult). Canon Part 8: no Brain call. HOME and
 * MINDRIAN_ROOMS_HOME point at a temp dir before any plugin module loads.
 * Hyphens only, no em dash.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-415-fence-'));
process.env.HOME = SCRATCH;
process.env.MINDRIAN_ROOMS_HOME = path.join(SCRATCH, 'rooms');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });

const REPO = path.resolve(__dirname, '..');
const { openRoomDb, closeRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const ingestion = require(path.join(REPO, 'lib', 'core', 'navigation', 'ingestion.cjs'));

const FIVE = ['EVIDENCES', 'DEPENDS_ON', 'ASSUMES', 'BELONGS_TO', 'REVERSE_SALIENT'];

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try {
    fn();
    console.log('  ok - ' + name);
    passed += 1;
  } catch (e) {
    console.log('  FAIL - ' + name + ': ' + String(e && e.message ? e.message : e).split('\n')[0]);
    failed += 1;
  }
}

function main() {
  console.log('Phase 415-01 Brain ingestion fence (F1)');

  const excluded = ingestion.BRAIN_INGEST_EXCLUDED_EDGE_TYPES;
  leg('F1 BRAIN_INGEST_EXCLUDED_EDGE_TYPES is exported as a frozen Set', () => {
    assert.ok(excluded instanceof Set, 'BRAIN_INGEST_EXCLUDED_EDGE_TYPES is not exported as a Set');
    assert.ok(Object.isFrozen(excluded), 'BRAIN_INGEST_EXCLUDED_EDGE_TYPES is not frozen');
  });
  leg('F1 the excluded Set holds exactly the five names', () => {
    assert.ok(excluded instanceof Set, 'BRAIN_INGEST_EXCLUDED_EDGE_TYPES is not exported');
    assert.deepEqual([...excluded].sort(), [...FIVE].sort());
  });

  const roomDir = path.join(SCRATCH, 'room');
  fs.mkdirSync(path.join(roomDir, '.mindrian'), { recursive: true });
  const db = openRoomDb(roomDir);
  try {
    const graphUpdates = FIVE.map((t, i) => ({ source: 'fx:s' + i, target: 'fx:t' + i, type: t }));
    graphUpdates.push({ source: 'fx:ctl-s', target: 'fx:ctl-t', type: 'SUPPORTS' });
    const packetResult = {
      job_id: 'fixture-415',
      suggestions: [{ summary: 'fixture', suggestion_index: 0, graph_updates_proposed: graphUpdates }],
    };
    const res = ingestion.storeBrainSuggestions(db, packetResult, 'sess-415');

    leg('F1 the ingestion call succeeds', () => {
      assert.equal(res.ok, true, 'ingestion failed: ' + JSON.stringify(res));
    });
    for (const t of FIVE) {
      leg('F1 a Brain ' + t + ' suggestion writes no row and is named in rejectedEdgeTypes', () => {
        const n = db.prepare('SELECT COUNT(*) AS n FROM edges WHERE type = ?').get(t).n;
        assert.equal(n, 0, 'a Brain ' + t + ' row landed');
        assert.ok(Array.isArray(res.rejectedEdgeTypes) && res.rejectedEdgeTypes.includes(t),
          t + ' is not named in rejectedEdgeTypes');
      });
    }
    leg('F1 control: a SUPPORTS suggestion in the same packet still lands', () => {
      const row = db.prepare("SELECT type FROM edges WHERE source = 'fx:ctl-s' AND target = 'fx:ctl-t' AND type = 'SUPPORTS'").get();
      assert.ok(row, 'the SUPPORTS control row did not land');
    });
  } finally {
    closeRoomDb(db);
  }

  console.log('');
  console.log('test-415-ingestion-fence: ' + passed + ' passed, ' + failed + ' failed');
  fs.rmSync(SCRATCH, { recursive: true, force: true });
  process.exit(failed > 0 ? 1 : 0);
}

try {
  main();
} catch (e) {
  console.error(e);
  try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch (_e) { /* ignore */ }
  process.exit(1);
}
