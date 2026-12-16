#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 3.2, 4.3, 4.4, 8.2 and 9.2: the brain_ask shim path
 * (MEAN-04, MEAN-08, MEAN-12, MEAN-14, MEAN-17).
 *
 * The real shim (scripts/mindrian-brain-mcp-client.cjs) runs over stdio with MINDRIAN_BRAIN_URL at the shared
 * capture server (tests/helpers/brain-capture-server.cjs), the pattern of tests/test-tr-shim.cjs. No byte goes to
 * a real Brain. The method reads answer with an error at once, so no method_context is attached on the shim legs.
 *
 *   S1  lexical reply: the output equals golden-shim-lexical.json as JSON text.
 *   S2  hybrid confident reply: grounding.meaning pick confident, framework_source 'meaning', no top-level hybrid key.
 *   S3  hybrid reply that is not confident: 2 or 3 choices, the chain directive with no source key.
 *   S4  fallback reply: grounding.meaning is {search_mode: 'lexical'}; the rest equals the S1 output.
 *   S5  every captured brain_ask argument object is {question} or {question, shape}; no meaningDirective on the wire.
 *   S6  in process, with a pin fixture and a stub brain client, the auto method_context targets the pick when the
 *       directive took it, and the chain choice with the D3 directive.
 *   S7  the brain_ask description holds the design 8.2 text and keeps the tests/test-tr-shim.cjs H13 sentence.
 *
 * Fixtures are invented (tests/fixtures/411/fixtures.cjs). node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

const REPO = path.resolve(__dirname, '..');
const SHIM = path.join(REPO, 'scripts', 'mindrian-brain-mcp-client.cjs');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const GOLDEN_SHIM_LEXICAL = path.join(__dirname, 'fixtures', '411', 'golden-shim-lexical.json');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-shim-'));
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

const BRAIN_KEY = 'synthetic-411-shim-key';
const capture = require('./helpers/brain-capture-server.cjs');
const F = require('./fixtures/411/fixtures.cjs');

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const PICK = 'Fixture Meaning One';
const CHAIN1 = 'Fixture Lens Alpha';
// Design 6: the 8 hybrid-only top-level keys.
const HYBRID_KEYS = ['encoder', 'vector_unavailable', 'fusion', 'candidates', 'neighbours', 'neighbours_status', 'query_truncated', 'encoder_coverage'];

// Design 8.2: the text appended to the brain_ask description (one constant, copied word for word).
const DESIGN_82_TEXT = 'Ask with a method name, a problem type or a few keywords. When no method name fits, ask one general job sentence in the third person, at most 30 words, for example: When a team sees a trend, it wants to push it to its extreme. Never write I, we, my, our, a name, a number or a place. A meaning pick or choice is a lead, not a verdict. framework_source meaning is a sure pick: run it now with method_view depth full. A recipe pick: offer it once, then read it with method_view by its recipe_id. If method_context is absent, call method_view depth full. A pick that is not sure: show its choices on one card, with none of these last. search_mode lexical: claim no meaning match. Never say a score or a rank. For did_you_mean say: No method has that name. Close in meaning: A, B.';
// The sentence that tests/test-tr-shim.cjs H13 checks (branch Y of Phase 409).
const H13_SENTENCE = 'Optional method_view names a recipe title or a method name shown in an earlier method_context, to read that whole recipe or method; the name is matched on this machine, and only a pinned recipe id or a canonical method name is sent.';

function sse(payload) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }) + '\n';
}
// The error reply of tests/test-tr-shim.cjs: every method read ends at once.
const ERR_BODY = 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, error: { code: -32602, message: 'Unknown tool' } }) + '\n';

function setReplies(brainAskReply) {
  capture.resetCaptured();
  capture.resetToolScript();
  // A tool list without the shape field: the wire is {question}.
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

// ---- the shim over stdio (one process for every leg) ----------------------------------------------------------
let started = null;
let shim = null;
let bc = null;
// S5: every brain_ask argument object captured over the S1 to S4 calls, and every captured call body.
const askArgs = [];
const capturedCalls = [];
// The S1 output, reused by S4.
let s1Env = null;

function spawnShim(url) {
  // The same child env as the golden capture (tests/fixtures/411/capture-goldens.cjs).
  const env = {
    HOME,
    USERPROFILE: HOME,
    PATH: process.env.PATH || '',
    MINDRIAN_BRAIN_URL: url,
    MINDRIAN_BRAIN_KEY: BRAIN_KEY,
    MINDRIAN_ROOMS_HOME: ROOMS,
  };
  const proc = cp.spawn(process.execPath, [SHIM], { stdio: ['pipe', 'pipe', 'pipe'], env, cwd: REPO });
  let buf = '';
  let errBuf = '';
  const pending = new Map();
  let nextId = 1;
  proc.stdout.on('data', (c) => {
    buf += c.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let obj;
      try { obj = JSON.parse(line); } catch (_e) { continue; }
      if (obj && pending.has(obj.id)) { const p = pending.get(obj.id); pending.delete(obj.id); clearTimeout(p.t); p.resolve(obj); }
    }
  });
  proc.stderr.on('data', (c) => { errBuf += c.toString('utf8'); });
  function request(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { pending.delete(id); reject(new Error('timeout ' + method + '; stderr: ' + errBuf.slice(-400))); }, 30000);
      pending.set(id, { resolve, reject, t });
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }
  async function init() {
    await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test-411-shim', version: '1.0.0' } });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  }
  return { proc, request, init };
}

// One brain_ask call through the shim with the given Theo reply. Records the wire for S5.
async function shimAsk(reply) {
  setReplies(reply);
  const resp = await shim.request('tools/call', { name: 'brain_ask', arguments: { question: F.QUESTION } });
  for (const c of capture.captured) {
    capturedCalls.push(JSON.parse(JSON.stringify(c)));
    if (c.name === 'brain_ask') askArgs.push(JSON.parse(JSON.stringify(c.arguments)));
  }
  const content = resp && resp.result && resp.result.content && resp.result.content[0];
  assert.ok(content && content.type === 'text', 'the tool output is one text item: ' + JSON.stringify(resp));
  return { text: content.text, env: JSON.parse(content.text) };
}

before(async () => {
  started = await capture.startCaptureServer();
  // The ordering contract of the capture server: the URL and key are set before brain-client loads.
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = BRAIN_KEY;
  delete require.cache[BRAIN_CLIENT_PATH];
  bc = require(BRAIN_CLIENT_PATH);
  setReplies(F.namedPayload());
  shim = spawnShim(started.url);
  await shim.init();
  await wait(300); // the shim's start-up pre-warm lands before the first leg
});

after(async () => {
  if (shim) { try { shim.proc.kill('SIGKILL'); } catch (_e) { /* gone */ } }
  if (started) await capture.stopCaptureServer(started.server);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
});

// ---- cases ----------------------------------------------------------------------------------------------------

test('S1: a lexical reply gives the shim-lexical golden as JSON text', async () => {
  const r = await shimAsk(F.namedPayload());
  s1Env = r.env;
  const golden = JSON.parse(fs.readFileSync(GOLDEN_SHIM_LEXICAL, 'utf8'));
  assert.equal(JSON.stringify(r.env), JSON.stringify(golden));
});

test('S2: a confident hybrid reply gives grounding.meaning, framework_source meaning and no top-level hybrid key', async () => {
  const r = await shimAsk(F.hybridPayload(F.confidentRows()));
  const meaning = r.env.grounding && r.env.grounding.meaning;
  assert.ok(meaning && meaning.pick, 'grounding.meaning.pick is present: ' + JSON.stringify(meaning));
  assert.equal(meaning.pick.confident, true);
  assert.equal(r.env.directive.guided.framework_source, 'meaning', JSON.stringify(r.env.directive.guided));
  assert.equal(r.env.directive.guided.framework, PICK);
  for (const k of HYBRID_KEYS) assert.ok(!has(r.env, k), 'top-level hybrid key ' + k + ' is absent');
});

test('S3: a hybrid reply that is not confident gives 2 or 3 choices and the chain directive', async () => {
  const rows = F.confidentRows();
  rows[0].match.vector.rank = 2;
  const r = await shimAsk(F.hybridPayload(rows));
  const meaning = r.env.grounding && r.env.grounding.meaning;
  assert.ok(meaning && Array.isArray(meaning.choices), 'grounding.meaning.choices is a list: ' + JSON.stringify(meaning));
  assert.ok(meaning.choices.length >= 2 && meaning.choices.length <= 3, 'choices count ' + meaning.choices.length);
  assert.equal(r.env.directive.guided.framework, CHAIN1, JSON.stringify(r.env.directive.guided));
  assert.ok(!has(r.env.directive.guided, 'framework_source'));
});

test('S4: a fallback reply differs from the S1 output only by grounding.meaning', async () => {
  const r = await shimAsk(F.fallbackPayload(F.namedPayload(), 'encoder_timeout'));
  assert.deepEqual(r.env.grounding.meaning, { search_mode: 'lexical' });
  const rest = JSON.parse(r.text);
  delete rest.grounding.meaning;
  const base = s1Env || JSON.parse(fs.readFileSync(GOLDEN_SHIM_LEXICAL, 'utf8'));
  assert.equal(JSON.stringify(rest), JSON.stringify(base));
});

test('S5: the brain_ask wire carries {question} or {question, shape} only; no meaningDirective leaves', () => {
  assert.ok(askArgs.length >= 4, 'the S1 to S4 calls reached the capture server: ' + askArgs.length);
  for (const a of askArgs) {
    const keys = Object.keys(a);
    assert.ok(
      JSON.stringify(keys) === JSON.stringify(['question']) || JSON.stringify(keys) === JSON.stringify(['question', 'shape']),
      'brain_ask argument keys: ' + JSON.stringify(keys),
    );
  }
  assert.equal(JSON.stringify(capturedCalls).indexOf('meaningDirective'), -1, 'no captured call holds meaningDirective');
});

// ---- S6: the auto method context, in process -----------------------------------------------------------------

// A minimal invented pin in the loadPin shape (lib/core/theo-method-pin.cjs PIN_TOP_KEYS), checked below.
function pinFixture() {
  const P = require(path.join(REPO, 'lib', 'core', 'theo-method-pin.cjs'));
  const pin = {
    schema: 'mos.theo-method-pin/2',
    theo_stamp: { mapped_by: 'fixture', plugin_version: '0.0.0-fixture', refreshed_at: '2026-12-14T00:00:00Z', build_sha: 'fixture' },
    vocabulary_sha256: '0'.repeat(64),
    recipes: [{
      recipe_id: 'fixture-recipe-one',
      version: 1,
      status: 'approved',
      title: 'Fixture recipe one',
      user_jobs: ['fixture-job'],
      step_frameworks: [[PICK], [CHAIN1]],
    }],
    user_job_ids: ['fixture-job'],
    bias_ids: ['bias:human:fixture_bias'],
    claim_types_used: ['anatomy'],
    // Phase 412 plan 18 (JOBK-12): schema 2 carries the nest_contract subset (12 section kinds) and the persona enums.
    nest_contract: {
      version: 1,
      user_jobs: ['fixture-job'],
      section_job_canon: {
        sha256: '0'.repeat(64),
        plugin_tag: 'fixture',
        ratified: false,
        sections: Array.from({ length: 12 }, (_v, i) => ({ section_kind: 'fixture-kind-' + i, job_id: i === 0 ? 'fixture-job' : null, secondary_job_id: null })),
      },
    },
    persona_enums: { hats: ['fixture-hat'], archetypes: ['Fixture Archetype'] },
  };
  pin.digest = P.pinDigest(pin);
  assert.deepEqual(P.validateMethodPin(pin), [], 'the pin fixture is a valid pin');
  return pin;
}

const RECIPE_FIXTURE = {
  recipe_id: 'fixture-recipe-one',
  version: 1,
  title: 'Fixture recipe one',
  status: 'approved',
  purpose: 'An invented purpose.',
  chain_complete: true,
  steps: [
    {
      step_index: 0,
      step_id: 'fixture-recipe-one@v1#01',
      title: 'An invented first step',
      instruction: 'An invented instruction.',
      expected_output: 'An invented output.',
      frameworks: [{ name: PICK, provenance_tier: 'corpus', position: 0 }],
    },
    {
      step_index: 1,
      step_id: 'fixture-recipe-one@v1#02',
      title: 'An invented second step',
      instruction: 'An invented instruction.',
      expected_output: 'An invented output.',
      frameworks: [{ name: CHAIN1, provenance_tier: 'corpus', position: 0 }],
    },
  ],
};

// A stub brain client: the three method reads answer served invented data; no wire call.
function stubClient() {
  return {
    methodRecipe: async () => ({ status: 'served', data: { recipes: [JSON.parse(JSON.stringify(RECIPE_FIXTURE))] } }),
    methodBiases: async (name) => ({ status: 'served', data: { framework: name, found: true, resolved_framework: name, covered: true, targets: [] } }),
    methodClaims: async () => ({ status: 'served', data: { claims: [] } }),
  };
}

test('S6: the auto method_context targets the pick when the directive took it, else the chain choice', async () => {
  const reader = require(path.join(REPO, 'lib', 'brain', 'method-context-reader.cjs'));
  const pin = pinFixture();
  const envelope = await bc._test._composeTheoAsk(
    F.hybridPayload(F.confidentRows()), F.QUESTION, F.depsChain2(), { rung: 'IllDefined', meaningDirective: true },
  );
  assert.equal(envelope.grounding.chain_status, 'ok');
  const a = await reader.methodContextForAsk({ envelope, deps: { pin, brainClient: stubClient() } });
  assert.ok(a, 'a method_context is built');
  assert.equal(a.framework, PICK, 'the context targets the pick: ' + JSON.stringify(a.framework));
  const d3 = JSON.parse(JSON.stringify(envelope));
  d3.directive.guided = { questions: [], framework: CHAIN1, stage: 'IllDefined' };
  const b = await reader.methodContextForAsk({ envelope: d3, deps: { pin, brainClient: stubClient() } });
  assert.ok(b, 'a method_context is built');
  assert.equal(b.framework, CHAIN1, 'the context targets the chain choice: ' + JSON.stringify(b.framework));
});

// ---- S7: the brain_ask description --------------------------------------------------------------------------

test('S7: the brain_ask description holds the design 8.2 text and keeps the H13 sentence', async () => {
  const list = await shim.request('tools/list', {});
  const t = list.result.tools.find((x) => x.name === 'brain_ask');
  assert.ok(t, 'brain_ask is listed');
  assert.ok(t.description.indexOf(H13_SENTENCE) !== -1, 'the H13 sentence stays');
  assert.ok(t.description.indexOf(DESIGN_82_TEXT) !== -1, 'the design 8.2 text is in the description');
});
