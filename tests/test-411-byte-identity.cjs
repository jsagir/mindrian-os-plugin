#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 9.2: byte identity of today's envelope.
 *
 *   B1 each of the 6 compose goldens equals the new output of the same seam, as JSON text.
 *   B2 a payload with no search_mode key equals the compose-chunk golden minus its top-level search_mode.
 *   B3 a fallback answer (6 reasons and 1 unknown reason, chunk and named bases): grounding.meaning is
 *      {search_mode: 'lexical'}; minus grounding.meaning the output equals the lexical golden; no top-level
 *      encoder or vector_unavailable (MEAN-12).
 *   B4 bc.ask with an incumbent reply is deep-equal to golden-ask-incumbent.
 *   B5 bc.ask with the lexical replies equals golden-ask-lexical.
 *   B6 a hybrid answer: none of the 8 hybrid top-level keys of design 6 remain; search_mode 'hybrid' and the raw
 *      rows remain; the same on the catch path (MEAN-05).
 *
 * The goldens were captured at base 272d8dbdb by tests/fixtures/411/capture-goldens.cjs (golden format: JSON
 * text with a 2-space indent plus one newline). Fixtures are invented. node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-bytes-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;

const REPO = path.resolve(__dirname, '..');
const FIX_DIR = path.join(__dirname, 'fixtures', '411');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const F = require('./fixtures/411/fixtures.cjs');
const capture = require('./helpers/brain-capture-server.cjs');

const goldenText = (name) => fs.readFileSync(path.join(FIX_DIR, 'golden-' + name + '.json'), 'utf8').replace(/\n$/, '');
const golden = (name) => JSON.parse(goldenText(name));
const asText = (v) => JSON.stringify(v, null, 2);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

const HYBRID_TOP_KEYS = [
  'encoder', 'vector_unavailable', 'fusion', 'candidates',
  'neighbours', 'neighbours_status', 'query_truncated', 'encoder_coverage',
];

function sse(payload) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }) + '\n';
}
const ERR_BODY = 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, error: { code: -32602, message: 'Unknown tool' } }) + '\n';

// The replies of the capture (tests/fixtures/411/capture-goldens.cjs step 5).
function setReplies(brainAskReply) {
  capture.resetCaptured();
  capture.resetToolScript();
  capture.resetToolList();
  capture.setToolReplies({
    brain_ask: { body: sse(brainAskReply) },
    recommend_chain: { body: sse(F.CHAIN_2) },
    brain_query: { body: sse({ records: F.COMMAND_RECORDS }) },
    theo_health: { body: sse({ ok: true }) },
    method_claims: { body: ERR_BODY },
    method_biases: { body: ERR_BODY },
    method_recipe: { body: ERR_BODY },
  });
}

let started = null;
let bc = null;

before(async () => {
  // The ordering contract of the capture server: URL and key first, then a fresh brain-client.
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-411-bytes-key';
  delete require.cache[BRAIN_CLIENT_PATH];
  bc = require(BRAIN_CLIENT_PATH);
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
  fs.rmSync(TMP, { recursive: true, force: true });
});

const compose = (payload, deps, opts) => bc._test._composeTheoAsk(payload, F.QUESTION, deps, opts || { rung: 'IllDefined' });

const COMPOSE_SEAMS = [
  ['compose-chunk', () => compose(F.chunkPayload(), F.depsChain2())],
  ['compose-named', () => compose(F.namedPayload(), F.depsChain2())],
  ['compose-alias', () => compose(F.aliasPayload(), F.depsChain2())],
  ['compose-shaped', () => compose(F.shapedPayload(), F.depsChain2(), {
    rung: 'IllDefined', shape: F.SHAPE_FIXTURE, shapeOnWire: true, shapeSource: 'room', lexiconScope: 'session',
  })],
  ['compose-catch', () => compose(F.chunkPayload(), F.depsCatch())],
  ['compose-unreachable', () => compose(F.chunkPayload(), F.depsUnreachable())],
];

test('B1: each compose golden equals the new output of the same seam as JSON text', async () => {
  for (const [name, run] of COMPOSE_SEAMS) {
    const out = await run();
    assert.equal(asText(out), goldenText(name), name + ': output differs from the base golden');
  }
});

test('B2: a payload with no search_mode key equals the compose-chunk golden minus its top-level search_mode', async () => {
  const payload = F.chunkPayload();
  delete payload.search_mode;
  const out = await compose(payload, F.depsChain2());
  assert.equal(has(out, 'search_mode'), false, 'no top-level search_mode');
  const g = golden('compose-chunk');
  delete g.search_mode;
  assert.equal(asText(out), asText(g));
});

test('B3: a fallback answer differs from the lexical golden only by grounding.meaning {search_mode: lexical}', async () => {
  const reasons = F.REASONS.concat(['fixture_unknown_reason']);
  const bases = [['compose-chunk', F.chunkPayload], ['compose-named', F.namedPayload]];
  for (const reason of reasons) {
    for (const [name, base] of bases) {
      const out = await compose(F.fallbackPayload(base(), reason), F.depsChain2());
      const label = name + ' / ' + reason;
      assert.deepStrictEqual(out.grounding.meaning, { search_mode: 'lexical' }, label + ': grounding.meaning');
      assert.equal(has(out, 'encoder'), false, label + ': top-level encoder removed');
      assert.equal(has(out, 'vector_unavailable'), false, label + ': top-level vector_unavailable removed');
      delete out.grounding.meaning;
      assert.equal(asText(out), goldenText(name), label + ': minus grounding.meaning equals the lexical golden');
    }
  }
});

test('B4: bc.ask with an incumbent reply is deep-equal to golden-ask-incumbent', async () => {
  setReplies(F.INCUMBENT_REPLY);
  const out = await bc.ask(F.QUESTION);
  assert.deepStrictEqual(out, golden('ask-incumbent'));
});

test('B5: bc.ask with the lexical replies equals golden-ask-lexical as JSON text', async () => {
  setReplies(F.namedPayload());
  const out = await bc.ask(F.QUESTION);
  assert.equal(asText(out), goldenText('ask-lexical'));
});

test('B6: a hybrid answer keeps none of the 8 hybrid top-level keys; search_mode and raw rows stay; same on the catch path', async () => {
  const rows = F.confidentRows();
  const payload = F.hybridPayload(rows, {
    neighbours: [F.neighbour('Fixture Meaning One', 'FEEDS_INTO', 'out', 'framework', ['Fixture Next A'])],
    neighboursUnavailable: true,
    englishOnly: true,
  });
  payload.vector_unavailable = { reason: 'encoder_timeout' };
  for (const [label, deps] of [['success path', F.depsChain2()], ['catch path', F.depsCatch()]]) {
    const out = await compose(structuredClone(payload), deps);
    for (const k of HYBRID_TOP_KEYS) {
      assert.equal(has(out, k), false, label + ': top-level ' + k + ' removed');
    }
    assert.equal(out.search_mode, 'hybrid', label + ': search_mode stays');
    assert.deepStrictEqual(out.rows, rows, label + ': raw rows stay, match objects included');
  }
});
