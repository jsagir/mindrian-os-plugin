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
 *     G1 approve on a kind general card confirms a proposed bias; confirmed_by is
 *        navigation.resolveByUser(room). G2 reject and defer leave it proposed.
 *     G3 a confirmed bias subject gives subject_skip_reason subject_not_proposed.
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
//
// The bias_propose tool, called through its captured handler on a stub server
// (the tests/test-276-claim-write-primitive.cjs harness). The rooms home is a
// fresh empty folder, so no real registry can redirect a write. The bound room
// is the server's configured room (ctx.fallbackRoomDir, source boot-fallback).

const BIAS_TOOL_PATH = path.join(REPO_ROOT, 'lib', 'mcp', 'tools', 'bias.cjs');
let tHarness = null;
function tSetup() {
  if (tHarness) return tHarness;
  process.env.MINDRIAN_MCP_FIRST = 'all';
  process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-415-bias-roomshome-'));
  delete process.env.CLAUDE_ACTIVE_ROOM;
  const roomDir = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-415-bias-tool-'));
  const db = openRoomDb(roomDir);
  try { seedTargets(db); } finally { closeRoomDb(db); }
  const mod = require(BIAS_TOOL_PATH);
  function capture(ctx) {
    const tools = new Map();
    const stub = {
      tool: (name, _d, schema, handler) => tools.set(name, { schema, handler }),
      registerTool: (name, config, handler) => tools.set(name, { config: config || {}, handler }),
    };
    mod.register(stub, ctx);
    return tools;
  }
  const bound = capture({ fallbackRoomDir: roomDir, pluginRoot: REPO_ROOT, surface: 'cli' });
  const unbound = capture({ fallbackRoomDir: path.join(roomDir, 'no-such-room'), pluginRoot: REPO_ROOT, surface: 'cli' });
  tHarness = { mod, roomDir, bound, unbound };
  return tHarness;
}
async function callBias(tools, params, sessionId) {
  const reg = tools.get('bias_propose');
  assert.ok(reg, 'bias_propose registered');
  const raw = await reg.handler(params, { sessionId: sessionId });
  const text = raw && raw.content && raw.content[0] && raw.content[0].text;
  return { raw, text, result: text ? JSON.parse(text) : null };
}
function withRoomDb(roomDir, fn) {
  const db = openRoomDb(roomDir);
  try { return fn(db); } finally { closeRoomDb(db); }
}
const TOOL_PARAMS = {
  name: 'Anchoring on the first clinic quote',
  text: 'The team prices every clinic from the first quote it heard in the Haifa pilot.',
  source: 'framework_run',
  concerns: ['claim:pilot-works'],
};

check('T1 the connectors export has one bias_propose row with hitl_shape none', () => {
  const { mod } = tSetup();
  assert.ok(Array.isArray(mod.connectors));
  assert.equal(mod.connectors.length, 1);
  const row = mod.connectors[0];
  assert.equal(row.tool, 'bias_propose');
  assert.equal(row.surface, 'bias_propose');
  assert.equal(row.connector, 'mcp-tool');
  assert.equal(row.hitl_shape, 'none');
  assert.equal(row.hitl_why, 'proposes only; confirmation is a gate card');
});

check('T2 a bound room gets a proposed bias and its CONCERNS edge', async () => {
  const { bound, roomDir } = tSetup();
  const { raw, result } = await callBias(bound, TOOL_PARAMS, 'session-415-13-t2');
  assert.ok(!raw.isError, JSON.stringify(result));
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(result.review_status, 'proposed');
  assert.ok(typeof result.node_id === 'string' && result.node_id.startsWith('bias:'), result.node_id);
  assert.deepEqual(result.concerns, ['claim:pilot-works']);
  assert.equal(result.confirm_with, 'gate_render subject_node_id');
  withRoomDb(roomDir, (db) => {
    const row = db.prepare('SELECT type, review_status FROM nodes WHERE id = ?').get(result.node_id);
    assert.ok(row, 'the bias node exists');
    assert.equal(row.type, 'bias');
    assert.equal(row.review_status, 'proposed');
    const e = db.prepare("SELECT 1 AS x FROM edges WHERE type = 'CONCERNS' AND source = ? AND target = 'claim:pilot-works'").get(result.node_id);
    assert.ok(e, 'the CONCERNS edge exists');
  });
});

check('T3 an unbound session is refused and nothing is written', async () => {
  const { unbound, roomDir } = tSetup();
  const before = withRoomDb(roomDir, (db) => countNodes(db, 'bias'));
  const r1 = await callBias(unbound, Object.assign({}, TOOL_PARAMS, { name: 'Unbound bias attempt' }), 'session-415-13-t3');
  assert.equal(r1.result.ok, false, JSON.stringify(r1.result));
  assert.equal(r1.result.reason, 'no_bound_room');
  assert.equal(r1.raw.isError, true);
  const r2 = await callBias(unbound, Object.assign({}, TOOL_PARAMS, { name: 'No session bias attempt' }), undefined);
  assert.equal(r2.result.ok, false, JSON.stringify(r2.result));
  assert.equal(fs.existsSync(path.join(roomDir, 'no-such-room')), false, 'no room folder was created');
  const after = withRoomDb(roomDir, (db) => countNodes(db, 'bias'));
  assert.equal(after, before, 'no bias written');
});

check('T4 an Artifact target is refused invalid_concerns_target', async () => {
  const { bound } = tSetup();
  const { raw, result } = await callBias(bound, Object.assign({}, TOOL_PARAMS, {
    name: 'Artifact target bias', concerns: ['artifact:pilot-notes'],
  }), 'session-415-13-t4');
  assert.equal(result.ok, false, JSON.stringify(result));
  assert.equal(result.reason, 'invalid_concerns_target');
  assert.equal(result.detail, 'artifact:pilot-notes');
  assert.equal(raw.isError, true);
});

check('T5 the input schema keys are exactly the six bias fields', () => {
  const { bound } = tSetup();
  const reg = bound.get('bias_propose');
  const schema = reg.config.inputSchema;
  const shape = schema && schema.shape ? schema.shape : schema;
  assert.deepEqual(Object.keys(shape).sort(), ['concerns', 'name', 'source', 'sourced_from', 'text', 'warning_sign']);
  assert.equal(Object.prototype.hasOwnProperty.call(shape, 'review_status'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(shape, 'resolved'), false);
});

check('T6 the success reply never says confirmed', async () => {
  const { bound } = tSetup();
  const { text, result } = await callBias(bound, Object.assign({}, TOOL_PARAMS, {
    name: 'Survivor bias in the clinic list',
    text: 'The clinic list only holds clinics that answered the first survey.',
  }), 'session-415-13-t6');
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(/confirmed/i.test(text), false, text);
});

// ---------------------------------------------------------------- G legs (415-14)
//
// The owner confirms a bias on a kind general gate_render card whose
// subject_node_id is the bias (owner ruling 7, design 415 S5 "Bias" bullet 4).
// Harness: tests/test-355-gate-opportunity-promotion.cjs (registerRouterTools
// plus gate.register on a captured server, a scratch room as the boot room).
// Every check reopens room.db after the handler returns.

const { makeScratchRoom, captureToolServer } = require(path.join(REPO_ROOT, 'tests', 'helpers', 'fixture-room-354.cjs'));

function gJson(raw) {
  const t = (raw && raw.content && raw.content[0] && raw.content[0].text) || '';
  try { return JSON.parse(t); } catch (_e) { return null; }
}
function gHarness(label) {
  process.env.MINDRIAN_MCP_FIRST = 'all';
  delete process.env.CLAUDE_ACTIVE_ROOM;
  const scratch = makeScratchRoom(label);
  const { server, handlers } = captureToolServer();
  const { registerRouterTools } = require(path.join(REPO_ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const gateTool = require(path.join(REPO_ROOT, 'lib', 'mcp', 'tools', 'gate.cjs'));
  registerRouterTools(server, scratch.room, REPO_ROOT, { full: '' }, 'cli');
  gateTool.register(server, { fallbackRoomDir: scratch.room, pluginRoot: REPO_ROOT, surface: 'cli' });
  const biasId = withRoomDb(scratch.room, (db) => {
    seedTargets(db);
    const r = navigation.writeBiasNode(db, validParams());
    assert.equal(r.ok, true, JSON.stringify(r));
    return r.node_id;
  });
  return { scratch, handlers, biasId };
}
async function gRenderAnswer(h, sessionId, verdict) {
  const extra = { sessionId: sessionId };
  const rendered = gJson(await h.handlers.get('gate_render')({
    subject_node_id: h.biasId,
    kind: 'general',
    select_mode: 'single',
    options: [{ id: 'approve', label: 'Approve' }, { id: 'reject', label: 'Reject' }, { id: 'defer', label: 'Defer' }],
  }, extra));
  assert.ok(rendered && rendered.gate_id, 'gate_render minted a gate_id: ' + JSON.stringify(rendered));
  return gJson(await h.handlers.get('gate_answer')({ gate_id: rendered.gate_id, chosen: [verdict], verdict: verdict }, extra));
}
function gRow(roomDir, id) {
  return withRoomDb(roomDir, (db) => db.prepare('SELECT review_status, confirmed_by FROM nodes WHERE id = ?').get(id));
}

check('G1 approve on a general card confirms the bias with the human byUser', async () => {
  const h = gHarness('415-14-g1');
  try {
    assert.equal(gRow(h.scratch.room, h.biasId).review_status, 'proposed');
    const answered = await gRenderAnswer(h, 'session-415-14-g1', 'approve');
    assert.ok(answered && answered.ok === true, JSON.stringify(answered));
    const rn = answered.reasoning_node || {};
    assert.equal(rn.subject_node_id, h.biasId, JSON.stringify(rn));
    assert.equal(rn.subject_confirmed, true, JSON.stringify(rn));
    const row = gRow(h.scratch.room, h.biasId);
    assert.equal(row.review_status, 'confirmed');
    assert.equal(row.confirmed_by, navigation.resolveByUser(h.scratch.room));
  } finally {
    h.scratch.cleanup();
  }
});

check('G2 reject and defer leave the bias proposed', async () => {
  for (const verdict of ['reject', 'defer']) {
    const h = gHarness('415-14-g2-' + verdict);
    try {
      const answered = await gRenderAnswer(h, 'session-415-14-g2-' + verdict, verdict);
      assert.ok(answered && answered.ok === true, verdict + ' ' + JSON.stringify(answered));
      assert.equal(gRow(h.scratch.room, h.biasId).review_status, 'proposed', verdict);
    } finally {
      h.scratch.cleanup();
    }
  }
});

check('G3 a confirmed bias as subject gives subject_not_proposed', async () => {
  const h = gHarness('415-14-g3');
  try {
    withRoomDb(h.scratch.room, (db) => {
      const c = navigation.confirmNode(db, h.biasId, 'navigator', 'owner confirmed earlier');
      assert.equal(c.ok, true, JSON.stringify(c));
    });
    const answered = await gRenderAnswer(h, 'session-415-14-g3', 'approve');
    assert.ok(answered && answered.ok === true, JSON.stringify(answered));
    const rn = answered.reasoning_node || {};
    assert.equal(rn.subject_node_id, h.biasId);
    assert.equal(rn.subject_confirmed, false);
    assert.equal(rn.subject_skip_reason, 'subject_not_proposed', JSON.stringify(rn));
  } finally {
    h.scratch.cleanup();
  }
});

runAll().then(() => {
  console.log('');
  console.log('test-415-bias-kind: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed > 0 ? 1 : 0);
});
