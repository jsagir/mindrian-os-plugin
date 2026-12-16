'use strict';
/*
 * Phase 415 - the room BIAS kind (requirements ROOMHUB-18, ROOMHUB-19; owner
 * rulings 6 and 7 of 2026-12-16; design 415 slice S5 "Bias").
 *
 * Leg groups:
 *   K legs (plan 415-12): the writer navigation.writeBiasNode, the human-only
 *     confirm, the Part 8 lexicon branch and the no-network leg.
 *   T legs (plan 415-13): the bias_propose MCP tool.
 *   G legs (plan 415-14): the human confirm on a gate card.
 *
 *   K1 a valid write lands one bias node (proposed, interpretation, name, text,
 *      source) and one CONCERNS {relation:'may_distort'} edge per target.
 *   K2 refusals before any write: an Artifact target (invalid_concerns_target),
 *      a bad source, an empty name, a text with a newline, a 301-character text.
 *   K3 the same name gives the same node id.
 *   K4 an agent cannot confirm the bias; a human can.
 *   K5 the Part 8 lexicon holds the bias name as room_term and its text as claim.
 *   K6 with net.connect, http.request and https.request stubbed to throw, the
 *      write completes.
 *
 * Hyphens only. Canon Part 8: no Brain, no network.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO_ROOT, 'lib', 'core', 'navigation.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO_ROOT, 'lib', 'core', 'room-db.cjs'));
const lexicon = require(path.join(REPO_ROOT, 'lib', 'core', 'part8-room-lexicon.cjs'));

let passed = 0;
let failed = 0;
const pending = [];
function check(name, fn) {
  pending.push({ name, fn });
}
async function runAll() {
  for (const { name, fn } of pending) {
    try {
      await fn();
      console.log('  ok - ' + name);
      passed += 1;
    } catch (e) {
      console.log('  FAIL - ' + name + ' :: ' + String((e && e.message) || e).split('\n')[0]);
      failed += 1;
    }
  }
}

function makeRoom(prefix) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), prefix || 'phase-415-bias-kind-'));
  fs.mkdirSync(path.join(tmp, '.mindrian'), { recursive: true });
  const db = openRoomDb(tmp);
  return { tmp, db };
}
function cleanup(tmp, db) {
  try { if (db) closeRoomDb(db); } catch (_) { /* ignore */ }
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) { /* ignore */ }
}
function seedNode(db, id, type, props) {
  const nowMs = Date.now();
  db.prepare(
    'INSERT INTO nodes (id, type, properties, source_path, created_by, confidence, review_status, created_at, last_seen_at) '
    + "VALUES (?, ?, ?, 'fixture', 'larry', NULL, 'proposed', ?, ?)"
  ).run(id, type, JSON.stringify(props || {}), nowMs, nowMs);
}
function countNodes(db, type) {
  return db.prepare('SELECT COUNT(*) AS n FROM nodes WHERE type = ?').get(type).n;
}
function countEdges(db, type) {
  return db.prepare('SELECT COUNT(*) AS n FROM edges WHERE type = ?').get(type).n;
}

const BIAS_NAME = 'Sunk cost on the Haifa pilot';
const BIAS_TEXT = 'The team keeps the Haifa pilot because of the money already spent on clinic integration.';
function seedTargets(db) {
  seedNode(db, 'claim:pilot-works', 'claim', { text: 'The Haifa pilot proves clinic demand.' });
  seedNode(db, 'decision:keep-pilot', 'decision', { text: 'Keep the Haifa pilot for another quarter.' });
  seedNode(db, 'artifact:pilot-notes', 'Artifact', { title: 'pilot notes' });
}
function validParams(extra) {
  return Object.assign({
    name: BIAS_NAME,
    text: BIAS_TEXT,
    warning_sign: 'Talk about money already spent when the pilot data is weak.',
    source: 'owner',
    concerns: ['claim:pilot-works', 'decision:keep-pilot'],
  }, extra || {});
}

console.log('test-415-bias-kind');

// ---------------------------------------------------------------- K legs (415-12)

check('K0 navigation exports writeBiasNode, BIAS_SOURCES and BIAS_NODE_ID', () => {
  assert.equal(typeof navigation.writeBiasNode, 'function');
  assert.equal(typeof navigation.BIAS_NODE_ID, 'function');
  assert.deepEqual([...navigation.BIAS_SOURCES], ['owner', 'framework_run', 'theo_method_bias_seen']);
});

check('K1 a valid write lands a proposed bias node and one CONCERNS edge per target', () => {
  const { tmp, db } = makeRoom();
  try {
    seedTargets(db);
    const r = navigation.writeBiasNode(db, validParams());
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.ok(/^bias:[0-9a-f]{16}$/.test(r.node_id), 'node id shape ' + r.node_id);
    assert.equal(r.edges_written, 2);
    const row = db.prepare('SELECT type, review_status, created_by, properties FROM nodes WHERE id = ?').get(r.node_id);
    assert.equal(row.type, 'bias');
    assert.equal(row.review_status, 'proposed');
    const props = JSON.parse(row.properties);
    assert.equal(props.name, BIAS_NAME);
    assert.equal(props.text, BIAS_TEXT);
    assert.equal(props.source, 'owner');
    assert.equal(props.epistemic_type, 'interpretation');
    const edges = db.prepare("SELECT target, properties FROM edges WHERE type = 'CONCERNS' AND source = ? ORDER BY target").all(r.node_id);
    assert.deepEqual(edges.map((e) => e.target), ['claim:pilot-works', 'decision:keep-pilot']);
    for (const e of edges) assert.equal(JSON.parse(e.properties).relation, 'may_distort');
  } finally {
    cleanup(tmp, db);
  }
});

check('K1b sourced_from an existing node writes one SOURCED_FROM edge', () => {
  const { tmp, db } = makeRoom();
  try {
    seedTargets(db);
    const r = navigation.writeBiasNode(db, validParams({ source: 'framework_run', sourced_from: 'artifact:pilot-notes' }));
    assert.equal(r.ok, true, JSON.stringify(r));
    const e = db.prepare("SELECT properties FROM edges WHERE type = 'SOURCED_FROM' AND source = ? AND target = ?").get(r.node_id, 'artifact:pilot-notes');
    assert.ok(e, 'SOURCED_FROM edge');
    assert.equal(JSON.parse(e.properties).relation, 'sourced_from');
  } finally {
    cleanup(tmp, db);
  }
});

check('K2 refusals write nothing', () => {
  const { tmp, db } = makeRoom();
  try {
    seedTargets(db);
    const cases = [
      [validParams({ concerns: ['claim:pilot-works', 'artifact:pilot-notes'] }), 'invalid_concerns_target'],
      [validParams({ concerns: ['claim:missing'] }), 'invalid_concerns_target'],
      [validParams({ concerns: [] }), null],
      [validParams({ source: 'brain' }), null],
      [validParams({ name: '' }), null],
      [validParams({ name: '   ' }), null],
      [validParams({ text: 'First sentence.\nSecond sentence.' }), null],
      [validParams({ text: 'x'.repeat(301) }), null],
      [validParams({ warning_sign: 'w'.repeat(201) }), null],
      [validParams({ name: 'n'.repeat(121) }), null],
      [null, null],
    ];
    for (const [params, reason] of cases) {
      let r;
      assert.doesNotThrow(() => { r = navigation.writeBiasNode(db, params); });
      assert.equal(r.ok, false, 'must refuse ' + JSON.stringify(params && Object.keys(params)));
      if (reason) assert.equal(r.reason, reason);
    }
    const refused = navigation.writeBiasNode(db, validParams({ concerns: ['claim:pilot-works', 'artifact:pilot-notes'] }));
    assert.equal(refused.detail, 'artifact:pilot-notes');
    assert.equal(countNodes(db, 'bias'), 0, 'no bias node written');
    assert.equal(countEdges(db, 'CONCERNS'), 0, 'no CONCERNS edge written');
  } finally {
    cleanup(tmp, db);
  }
});

check('K3 the same name gives the same node id', () => {
  const { tmp, db } = makeRoom();
  try {
    seedTargets(db);
    const a = navigation.writeBiasNode(db, validParams());
    const b = navigation.writeBiasNode(db, validParams({ name: '  ' + BIAS_NAME.toUpperCase() + ' ' }));
    assert.equal(a.ok && b.ok, true);
    assert.equal(a.node_id, b.node_id);
    assert.equal(a.node_id, navigation.BIAS_NODE_ID(BIAS_NAME));
    assert.equal(countNodes(db, 'bias'), 1);
  } finally {
    cleanup(tmp, db);
  }
});

check('K4 an agent cannot confirm the bias; a human can', () => {
  const { tmp, db } = makeRoom();
  try {
    seedTargets(db);
    const r = navigation.writeBiasNode(db, validParams());
    const agent = navigation.confirmNode(db, r.node_id, 'larry', 'agent tries');
    assert.equal(agent.ok, false, JSON.stringify(agent));
    const st = db.prepare('SELECT review_status FROM nodes WHERE id = ?').get(r.node_id).review_status;
    assert.equal(st, 'proposed');
    const human = navigation.confirmNode(db, r.node_id, 'navigator', 'owner confirmed');
    assert.equal(human.ok, true, JSON.stringify(human));
  } finally {
    cleanup(tmp, db);
  }
});

check('K5 the Part 8 lexicon holds the bias name as room_term and its text as claim', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-415-bias-lex-'));
  fs.mkdirSync(path.join(tmp, '.mindrian'), { recursive: true });
  let db = openRoomDb(tmp);
  try {
    seedTargets(db);
    const r = navigation.writeBiasNode(db, validParams());
    assert.equal(r.ok, true);
    closeRoomDb(db);
    db = null;
    lexicon._resetLexiconCache();
    const lex = lexicon.loadRoomLexicon(tmp, { slug: 'bias-lex-room' });
    assert.equal(lex.ok, true, JSON.stringify(lex));
    const terms = lex.entries.filter((e) => e.kind === 'room_term').map((e) => e.text);
    const claims = lex.entries.filter((e) => e.kind === 'claim').map((e) => e.text);
    assert.ok(terms.includes(BIAS_NAME), 'bias name as room_term: ' + JSON.stringify(terms));
    assert.ok(claims.includes(BIAS_TEXT), 'bias text as claim');
    const hit = lexicon.matchLexicon('why do we keep the haifa pilot because of money already spent on clinic integration', lex);
    assert.ok(hit, 'the egress matcher sees the bias text');
  } finally {
    cleanup(tmp, db);
  }
});

check('K6 a bias write opens no network path', () => {
  const net = require('node:net');
  const http = require('node:http');
  const https = require('node:https');
  const saved = { connect: net.connect, createConnection: net.createConnection, hreq: http.request, sreq: https.request };
  const boom = () => { throw new Error('network call during a bias write'); };
  net.connect = boom; net.createConnection = boom; http.request = boom; https.request = boom;
  const { tmp, db } = makeRoom();
  try {
    seedTargets(db);
    const r = navigation.writeBiasNode(db, validParams());
    assert.equal(r.ok, true, JSON.stringify(r));
  } finally {
    net.connect = saved.connect; net.createConnection = saved.createConnection;
    http.request = saved.hreq; https.request = saved.sreq;
    cleanup(tmp, db);
  }
});

// ---------------------------------------------------------------- T legs (415-13)

runAll().then(() => {
  console.log('');
  console.log('test-415-bias-kind: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed > 0 ? 1 : 0);
});
