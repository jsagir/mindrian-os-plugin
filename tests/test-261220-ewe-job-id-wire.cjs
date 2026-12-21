#!/usr/bin/env node
'use strict';

/**
 * Quick 261220-ewe (B1, B4): the pinned job rides on the scoped recommend_chain wire as the top-level job_id
 * (Theo contract e3f20ea2), the Part 8 guard proves it as a closed handle, and a job_id refusal gets exactly one
 * retry without job_id.
 *
 *   W1  a scoped recommend_chain sends problem_type, max_steps, job_id and nest (nest last); job_id equals nest.job_id.
 *   W1b a shape is still dropped and job_id is still sent.
 *   W2  no pinned job, or the channel off: the bytes are today's bytes.
 *   W3  commands_for_problem_type gets a nest and no job_id.
 *   W4  an older Theo refuses the unknown key: one retry without job_id, the same nest, reason job_id_refused:unrecognized_key.
 *   W5  a new Theo refuses an unknown or a duplicate id: one retry, the matching reason.
 *   W6  no loop (2 bodies at most) and no retry on a refusal that is not about job_id.
 *   G1  the guard allows a pinned job_id (string, or 1 to 3 distinct ids) and blocks anything else with code job_id.
 *   G2  every scoped body recorded here passes classify (wire, mintedNest) and the egress audit.
 *   G3  a job_id beside a brain_ask question does not change the hook verdict.
 *
 * Harness copied from tests/test-412-calltool-scoped.cjs. node:test, CJS. Fixtures are invented and hold no room
 * text. No em dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-ewe-wire-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
process.env.MINDRIAN_BRAIN_RETRY_BASE_MS = '1';
process.env.MINDRIAN_BRAIN_RETRY_MAX = '2';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;
delete process.env.MINDRIAN_PART8_FORCE_OFF;

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const capture = require('./helpers/brain-capture-server.cjs');
const { recordFetch } = require('./fixtures/412/capture-baseline.cjs');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const scope = require('./fixtures/412/scope-fixtures.cjs');
const F = require('./fixtures/412/guard-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');

let started = null;
let bc = null;

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-ewe-wire-key';
  delete require.cache[BRAIN_CLIENT_PATH];
  bc = require(BRAIN_CLIENT_PATH);
  bc._test.sessionCache.clear();
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
  F.useSeams(require(GUARD_PATH), {});
  fs.rmSync(TMP, { recursive: true, force: true });
});

async function observe(fn) {
  capture.resetCaptured();
  const rec = recordFetch();
  let result;
  try {
    result = await fn();
  } finally {
    rec.restore();
  }
  return { result, bodies: rec.bodies };
}

// Bit on (unless o.bit is false), an eligible bound room, the pin fixture, an attested health at the local server
// as the hosted origin, the shape capability on.
async function withScope(o, fn) {
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, o.bit !== false);
  process.env.CLAUDE_ACTIVE_ROOM = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  process.env.MINDRIAN_BRAIN_SHAPE = '1';
  capture.setToolReplies(Object.assign({ theo_health: { status: 200, body: scope.sse(o.health || HATT) } }, o.replies || {}));
  bc._resetDestinationForTest({ hostedOrigin: started.url });
  try {
    return await fn();
  } finally {
    scope.channelReset(guard);
    delete process.env.CLAUDE_ACTIVE_ROOM;
    delete process.env.MINDRIAN_BRAIN_SHAPE;
    capture.setToolReplies(null);
    capture.resetToolScript();
    bc._resetDestinationForTest({});
  }
}

const JOB = Object.freeze({ job_id: 'design-solution', job_source: 'chat' });
const OK_ANSWER = Object.freeze({ tool: 'recommend_chain', grounded: true, chain: [{ step: 1, framework: 'Jobs to be Done' }] });
// An invented copy of the older-Theo strict-schema refusal (z.strictObject, SDK 1.30).
const OLD_THEO_TEXT = 'MCP error -32602: Input validation error: Invalid arguments for tool recommend_chain: [\n'
  + '  {\n    "code": "unrecognized_keys",\n    "keys": [\n      "job_id"\n    ],\n    "path": [],\n'
  + '    "message": "Unrecognized key: \\"job_id\\""\n  }\n]';
const UNKNOWN_TEXT = 'VALIDATION_FAILED: job_id_unknown: each job_id must be one of the 20 user job ids (nest_contract.user_jobs)';
const DUPLICATE_TEXT = 'VALIDATION_FAILED: job_id_duplicate: each job_id appears once';
const OTHER_TEXT = 'VALIDATION_FAILED: some other reason';

const SCOPED_BODIES = [];
function keepScoped(bodies) {
  for (const b of bodies) {
    const a = scope.argsOf(b);
    if (a && typeof a === 'object' && Object.prototype.hasOwnProperty.call(a, 'nest')) SCOPED_BODIES.push(b);
  }
}
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const argsJsonOf = (body) => JSON.stringify(JSON.parse(body).params.arguments);

function errSse(text) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { isError: true, content: [{ type: 'text', text: text }] } }) + '\n';
}
// A recommend_chain reply that refuses an own job_id with text, else answers OK_ANSWER.
function refusesJobId(text) {
  return (args) => ({ status: 200, body: own(args, 'job_id') ? errSse(text) : scope.sse(OK_ANSWER) });
}

test('W1 (B1): a scoped recommend_chain sends job_id beside the minted nest, nest last', async () => {
  await withScope({}, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
    assert.equal(rc.length, 1, '1 recommend_chain request');
    keepScoped(rc);
    const a = scope.argsOf(rc[0]);
    assert.deepEqual(Object.keys(a), ['problem_type', 'max_steps', 'job_id', 'nest']);
    assert.equal(a.job_id, 'design-solution');
    assert.equal(typeof a.job_id, 'string');
    assert.deepEqual(Object.keys(a.nest), ['section_kind', 'job_id', 'request_id']);
    assert.equal(a.nest.job_id, a.job_id, 'the top-level job_id equals the nest job_id');
    assert.match(a.nest.request_id, scope.UUID_V4);
    assert.equal(provs.length, 1, 'onScope once');
    assert.equal(provs[0].reason, null);
    assert.equal(provs[0].scoped_final, true);
    assert.deepEqual(Object.keys(provs[0]), scope.PROV_KEYS.slice(), 'no new prov key');
  });
});

test('W1b (B1): a shape is dropped as before and job_id is still sent', async () => {
  await withScope({}, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { shape: scope.SHAPE, jobScope: JOB, onScope: (p) => provs.push(p) }));
    const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
    assert.equal(rc.length, 1);
    keepScoped(rc);
    const a = scope.argsOf(rc[0]);
    assert.deepEqual(Object.keys(a), ['problem_type', 'max_steps', 'job_id', 'nest']);
    assert.equal(provs[0].shape_dropped, true);
  });
});

test('W2 (B1): no pinned job, an unpinned job or the channel off sends today\'s bytes', async () => {
  const want = '{"problem_type":"IllDefined","max_steps":6}';
  await withScope({}, async () => {
    let o = await observe(() => bc.recommendChain('IllDefined', 6));
    assert.equal(argsJsonOf(scope.bodiesFor(o.bodies, 'recommend_chain')[0]), want);
    const provs = [];
    o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: { job_id: 'not-a-job' }, onScope: (p) => provs.push(p) }));
    assert.equal(argsJsonOf(scope.bodiesFor(o.bodies, 'recommend_chain')[0]), want);
    assert.equal(provs[0].reason, 'job_not_pinned');
  });
  await withScope({ bit: false }, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    assert.equal(argsJsonOf(scope.bodiesFor(o.bodies, 'recommend_chain')[0]), want);
    assert.equal(provs[0].reason, 'channel_off');
  });
});

test('W3 (B1, DEC-2): commands_for_problem_type gets a nest and no job_id', async () => {
  await withScope({}, async () => {
    const o = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: JOB }));
    const b = scope.bodiesFor(o.bodies, 'commands_for_problem_type');
    assert.equal(b.length, 1);
    keepScoped(b);
    assert.deepEqual(Object.keys(scope.argsOf(b[0])), ['problem_type', 'nest']);
  });
});

test('W4 (B1, DEC-3): an older Theo refuses job_id; one retry without it keeps the nest', async () => {
  await withScope({ replies: { recommend_chain: refusesJobId(OLD_THEO_TEXT) } }, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
    assert.equal(rc.length, 2, 'exactly 2 recommend_chain requests');
    keepScoped(rc);
    const a1 = scope.argsOf(rc[0]);
    const a2 = scope.argsOf(rc[1]);
    assert.ok(own(a1, 'job_id'), 'body 1 has job_id');
    assert.deepEqual(Object.keys(a2), ['problem_type', 'max_steps', 'nest'], 'body 2 has no job_id');
    assert.deepEqual(a2.nest, a1.nest, 'the same nest (one request_id)');
    assert.deepEqual(o.result, OK_ANSWER, 'the answer of the retry comes back');
    assert.equal(provs.length, 1, 'onScope once per callTool');
    assert.equal(provs[0].reason, 'job_id_refused:unrecognized_key');
    assert.equal(provs[0].scoped_final, true);
    assert.deepEqual(Object.keys(provs[0]), scope.PROV_KEYS.slice());
  });
});

test('W4b a foreign echo on the compatibility retry cannot authorize a fallback or evidence', async () => {
  const reply = args => ({ status: 200, body: own(args, 'job_id') ? errSse(OLD_THEO_TEXT)
    : scope.sse({ ...OK_ANSWER, nest: { ...args.nest, status: 'mismatch', request_id: 'stale' } }) });
  await withScope({ replies: { recommend_chain: reply } }, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: p => provs.push(p) }));
    assert.equal(scope.bodiesFor(o.bodies, 'recommend_chain').length, 2);
    assert.equal(o.result, null);
    assert.deepEqual(provs.map(p => p.reason), ['response_scope_mismatch']);
    assert.doesNotMatch(JSON.stringify(provs), /stale|request_id/);
  });
});

test('a scoped reply cannot supply another job’s actions or gap, even without a nest', async () => {
  for (const [key, value] of [['job_id', 'compare-options'], ['no_method', { job_id: 'compare-options' }],
    ['job_gap', { job_id: 'compare-options' }]]) {
    for (const echo of [true, false]) {
      const reply = args => ({ status: 200, body: scope.sse({ ...OK_ANSWER, [key]: value,
        ...(echo ? { nest: { ...args.nest, status: 'scoped' } } : {}) }) });
      await withScope({ replies: { recommend_chain: reply } }, async () => {
        const provs = [];
        const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: p => provs.push(p) }));
        assert.equal(o.result, null, key);
        assert.deepEqual(provs.map(p => p.reason), ['response_scope_mismatch']);
      });
    }
  }
});

test('W5 (B1, DEC-3): a job_id_unknown or job_id_duplicate refusal gets one retry and its code', async () => {
  for (const [text, code] of [[UNKNOWN_TEXT, 'job_id_unknown'], [DUPLICATE_TEXT, 'job_id_duplicate']]) {
    await withScope({ replies: { recommend_chain: refusesJobId(text) } }, async () => {
      const provs = [];
      const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
      const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
      assert.equal(rc.length, 2, code + ': 2 requests');
      assert.equal(own(scope.argsOf(rc[1]), 'job_id'), false);
      assert.deepEqual(o.result, OK_ANSWER);
      assert.equal(provs[0].reason, 'job_id_refused:' + code);
      assert.ok(JSON.stringify(provs[0]).indexOf('nest_contract') === -1, 'no refusal text in prov');
    });
  }
});

test('W6 (T-ewe-04): no loop, and no retry on a refusal that does not name job_id', async () => {
  await withScope({ replies: { recommend_chain: () => ({ status: 200, body: errSse(UNKNOWN_TEXT) }) } }, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    assert.equal(scope.bodiesFor(o.bodies, 'recommend_chain').length, 2, 'exactly 2 requests, never a third');
    assert.deepEqual(o.result, { text: UNKNOWN_TEXT }, 'the second refusal comes back unchanged');
    assert.equal(provs.length, 1);
  });
  await withScope({ replies: { recommend_chain: () => ({ status: 200, body: errSse(OTHER_TEXT) }) } }, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    assert.equal(scope.bodiesFor(o.bodies, 'recommend_chain').length, 1, '1 request');
    assert.deepEqual(o.result, { text: OTHER_TEXT });
    assert.equal(provs[0].reason, null);
  });
});

test('G1 (B4): the guard proves job_id against the real pin and never echoes a value', () => {
  const guard = require(GUARD_PATH);
  F.useSeams(guard, {});
  try {
    const tools = ['recommend_chain', 'mcp__theo__recommend_chain'];
    for (const toolName of tools) {
      for (const wire of [true, false]) {
        const v = (job) => guard.classify({ problem_type: 'IllDefined', max_steps: 6, job_id: job }, { toolName, wire, roomDir: null });
        let r = v('find-problem');
        assert.equal(r.verdict, 'allow', JSON.stringify(r));
        assert.equal(r.class, 'known_tool_shape');
        assert.equal(r.reason, 'recommend_chain problem_type enum with job_id');
        r = v(['find-problem', 'explore']);
        assert.equal(r.verdict, 'allow', JSON.stringify(r));
        const bad = ['not-a-job', [], ['find-problem', 'explore', 'build', 'navigate'], ['explore', 'explore'],
          '\uFF46ind-problem', 'find\u200B-problem', 7, null];
        for (const job of bad) {
          r = v(job);
          const s = JSON.stringify(r);
          assert.equal(r.verdict, 'block', toolName + ' ' + JSON.stringify(job) + ': ' + s);
          assert.equal(r.class, 'schema_invalid', s);
          assert.equal(r.code, 'job_id', s);
          for (const val of ['not-a-job', 'find-problem', '\uFF46ind-problem', 'explore', 'navigate']) {
            assert.ok(s.indexOf(val) === -1, 'no value in the verdict: ' + s);
          }
        }
      }
    }
    for (const toolName of ['commands_for_problem_type', 'find_frameworks_for_problem_type']) {
      const r = guard.classify({ problem_type: 'IllDefined', job_id: 'find-problem' }, { toolName, roomDir: null });
      assert.equal(r.code, 'extra_key', toolName + ': ' + JSON.stringify(r));
    }
  } finally {
    F.useSeams(guard, {});
  }
});

test('G2 (B4): every scoped body recorded here passes classify with mintedNest and the egress audit', () => {
  const guard = require(GUARD_PATH);
  const { auditQueryObject } = require(path.join(REPO, 'lib', 'core', 'rs-egress-prompts.cjs'));
  assert.ok(SCOPED_BODIES.length >= 4, 'scoped bodies were recorded: ' + SCOPED_BODIES.length);
  assert.ok(SCOPED_BODIES.some((b) => own(scope.argsOf(b), 'job_id')), 'at least one body carries job_id');
  scope.channel(guard, TMP, true);
  try {
    for (const b of SCOPED_BODIES) {
      const parsed = JSON.parse(b);
      const a = parsed.params.arguments;
      const v = guard.classify(a, { toolName: parsed.params.name, wire: true, mintedNest: a.nest });
      assert.equal(v.verdict, 'allow', parsed.params.name + ': ' + JSON.stringify(v));
      assert.doesNotThrow(() => auditQueryObject(a, 'test-261220-ewe'));
    }
  } finally {
    scope.channelReset(guard);
  }
});

test('G3 (B4): a job_id beside a brain_ask question keeps the hook verdict', () => {
  const guard = require(GUARD_PATH);
  F.useSeams(guard, {});
  const toolName = 'mcp__plugin_mos_mindrian-brain__brain_ask';
  for (const question of ['Jobs to be Done', 'How does a reverse salient work', 'What is a minimum viable test']) {
    const a = guard.classify({ question }, { toolName, wire: false, roomDir: null });
    const b = guard.classify({ question, job_id: 'find-problem' }, { toolName, wire: false, roomDir: null });
    assert.equal(b.verdict, a.verdict, question);
    assert.equal(b.class, a.class, question);
  }
});
