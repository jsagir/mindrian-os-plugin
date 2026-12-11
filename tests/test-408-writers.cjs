'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 408 plan 01 -- the two writer changes of the Minto opportunity mode.
 * ==========================================================================
 * SECTION A (Task 2, MOM-01, CTO-5, T18): writeOpportunityNode takes an
 *   optional epistemic_type.
 *   W1 'hypothesis' is stored; the node stays proposed at lifecycle candidate.
 *   W2 no epistemic_type stores 'recommendation' (the default is unchanged).
 *   W3 an explicit 'recommendation' stores 'recommendation'.
 *   W4 'conclusion' (allowed by insertNode, not by this writer) refuses
 *      invalid_epistemic_type and writes no row.
 *   W5 a non-string value refuses invalid_epistemic_type and writes no row.
 *
 * The writer legs live in this file and not in tests/test-223-close-loop.cjs:
 * an unchanged test-223 file that stays green is the T19 proof that the bono
 * path is unchanged (408-CONTEXT.md section E reason 3).
 *
 * Hermetic: a temp HOME, a temp rooms home, fixture rooms from
 * buildFixtureRoom224. No network, no model download.
 * PASS line + non-zero exit on failure. No em dash and no en dash.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't408w-'));
process.env.HOME = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });

const REPO_ROOT = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO_ROOT, 'lib', 'core', 'navigation.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO_ROOT, 'lib', 'core', 'room-db.cjs'));
const { buildFixtureRoom224 } = require(path.join(REPO_ROOT, 'tests', 'helpers', 'fixture-room-224.cjs'));

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; console.log('  ok - ' + name); } else { failed += 1; console.log('  NOT OK - ' + name); }
}

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(TMP, prefix));
}

function selectNode(db, id) {
  return db.prepare('SELECT id, type, properties, review_status FROM nodes WHERE id = ?').get(id);
}

function propsOf(row) {
  try { return JSON.parse((row && row.properties) || '{}'); } catch (_e) { return {}; }
}

function nodeCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM nodes').get().n;
}

function edgeCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM edges').get().n;
}

// ===========================================================================
// SECTION A -- writeOpportunityNode epistemic_type (Task 2).
// ===========================================================================
async function sectionA() {
  console.log('--- Section A: writeOpportunityNode epistemic_type (W1 to W5) ---');
  const fx = await buildFixtureRoom224(mkTmp('a-'), { artifactCount: 3 });
  const db = openRoomDb(fx.roomDir);
  try {
    // W1: hypothesis on request.
    const w1 = navigation.writeOpportunityNode(db, { name: 'W1 candidate', sessionId: 'w1', epistemic_type: 'hypothesis' });
    check('W1a ok true', w1 && w1.ok === true && typeof w1.node_id === 'string');
    const r1 = w1 && w1.node_id ? selectNode(db, w1.node_id) : null;
    const p1 = propsOf(r1);
    check('W1b properties.epistemic_type hypothesis', p1.epistemic_type === 'hypothesis');
    check('W1c review_status proposed', r1 && r1.review_status === 'proposed');
    check('W1d lifecycle candidate', p1.lifecycle === 'candidate');

    // W2: no epistemic_type stores the unchanged default.
    const w2 = navigation.writeOpportunityNode(db, { name: 'W2 candidate', sessionId: 'w2' });
    check('W2a ok true', w2 && w2.ok === true);
    check('W2b default epistemic_type recommendation', propsOf(selectNode(db, w2.node_id)).epistemic_type === 'recommendation');

    // W3: explicit recommendation.
    const w3 = navigation.writeOpportunityNode(db, { name: 'W3 candidate', sessionId: 'w3', epistemic_type: 'recommendation' });
    check('W3a ok true', w3 && w3.ok === true);
    check('W3b explicit recommendation stored', propsOf(selectNode(db, w3.node_id)).epistemic_type === 'recommendation');

    // W4: a type insertNode allows but this writer does not.
    const before4 = nodeCount(db);
    const w4 = navigation.writeOpportunityNode(db, { name: 'W4 candidate', sessionId: 'w4', epistemic_type: 'conclusion' });
    check('W4a refuses invalid_epistemic_type', w4 && w4.ok === false && w4.reason === 'invalid_epistemic_type');
    check('W4b detail names the value', w4 && w4.detail === 'conclusion');
    check('W4c node count unchanged', nodeCount(db) === before4);
    check('W4d no row for the node id', !selectNode(db, navigation.OPPORTUNITY_NODE_ID('w4', 'W4 candidate')));

    // W5: a non-string value.
    const before5 = nodeCount(db);
    const w5 = navigation.writeOpportunityNode(db, { name: 'W5 candidate', sessionId: 'w5', epistemic_type: 7 });
    check('W5a refuses invalid_epistemic_type', w5 && w5.ok === false && w5.reason === 'invalid_epistemic_type');
    check('W5b node count unchanged', nodeCount(db) === before5);
  } finally {
    closeRoomDb(db);
  }
}

(async () => {
  try {
    await sectionA();
  } catch (e) {
    failed += 1;
    console.log('  NOT OK - unexpected throw: ' + (e && e.stack ? e.stack : e));
  }
  console.log('test-408-writers: passed=' + passed + ' failed=' + failed);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  process.exit(failed === 0 ? 0 : 1);
})();
