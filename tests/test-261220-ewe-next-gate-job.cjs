#!/usr/bin/env node
'use strict';

/**
 * Quick 261220-ewe (B2, B3): the brain_ask next_gate recommend call uses the job scope, and next_gate carries
 * Theo's candidate_source and job_id echo.
 *
 *   N1  no job scope: the recommend call is today's call (3 arguments, the third undefined or {shape}).
 *   N2  a job scope rides as opts.jobScope on the recommend call (beside the shape when the shape rode).
 *   N3  a nest mismatch gets exactly one unscoped call (theo-ask scopedWithFallback, DEC-5).
 *   N4  candidate_source and job_id pass to next_gate and through wrapDirective; job_rows does not; no new wording.
 *   N5  without the two fields next_gate is {sub_shape, options}; buildNextGate drops values outside the rules.
 *   N6  end to end in process: the scoped recommend_chain wire carries job_id and a nest; brain_ask never does.
 *   N7  a job-row chain step with no rank and no degree is kept (live Theo e3f20ea2 finding).
 *
 * node:test, CJS. Fixtures are invented and hold no room text. No em dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-ewe-gate-'));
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
const HATT = require('./fixtures/412/health-attested.json');
const { wrapDirective } = require(path.join(REPO, 'lib', 'core', 'directive-envelope.cjs'));

let started = null;
let bc = null;

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-ewe-gate-key';
  delete require.cache[BRAIN_CLIENT_PATH];
  bc = require(BRAIN_CLIENT_PATH);
  bc._test.sessionCache.clear();
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
  fs.rmSync(TMP, { recursive: true, force: true });
});

const SHAPE = scope.SHAPE;
const JOB = Object.freeze({ job_id: 'find-problem', job_source: 'chat' });
const payload = () => ({ answer_mode: 'structured_rows', rows: [] });
const twoSteps = () => [
  { step: 1, rank: 1, framework: 'Four Lenses', degree: 10 },
  { step: 2, rank: 2, framework: 'Red Teaming', degree: 5 },
];
const queryStub = async () => ({ records: [] });

// A recommendChain spy: records the arguments of every call, answers with reply(callIndex, args).
function spyRecommend(reply) {
  const calls = [];
  const fn = async function () {
    const args = Array.prototype.slice.call(arguments);
    calls.push(args);
    return reply(calls.length - 1, args);
  };
  return { calls, fn };
}
const compose = (spy, opts) => bc._test._composeTheoAsk(payload(), 'q', { recommendChain: spy.fn, query: queryStub }, opts);

test('N1 (B2): without a job scope the recommend call is today\'s call', async () => {
  let spy = spyRecommend(() => ({ chain: twoSteps() }));
  await compose(spy, { rung: 'IllDefined' });
  assert.equal(spy.calls.length, 1);
  assert.equal(spy.calls[0].length, 3, '3 arguments');
  assert.equal(spy.calls[0][0], 'IllDefined');
  assert.equal(spy.calls[0][1], 4);
  assert.strictEqual(spy.calls[0][2], undefined);

  spy = spyRecommend(() => ({ chain: twoSteps() }));
  await compose(spy, { rung: 'IllDefined', shape: SHAPE, shapeOnWire: true });
  assert.deepEqual(spy.calls[0][2], { shape: SHAPE });

  for (const js of [{}, { job_id: '' }, 'find-problem', null]) {
    spy = spyRecommend(() => ({ chain: twoSteps() }));
    await compose(spy, { rung: 'IllDefined', jobScope: js });
    assert.equal(spy.calls.length, 1, JSON.stringify(js));
    assert.strictEqual(spy.calls[0][2], undefined, JSON.stringify(js));
  }
});

test('N2 (B2): a job scope rides on the recommend call', async () => {
  let spy = spyRecommend(() => ({ chain: twoSteps() }));
  await compose(spy, { rung: 'IllDefined', jobScope: JOB });
  assert.equal(spy.calls.length, 1);
  assert.deepEqual(spy.calls[0][2], { jobScope: { job_id: 'find-problem', job_source: 'chat' } });

  spy = spyRecommend(() => ({ chain: twoSteps() }));
  await compose(spy, { rung: 'IllDefined', shape: SHAPE, shapeOnWire: true, jobScope: JOB });
  assert.deepEqual(spy.calls[0][2], { shape: SHAPE, jobScope: { job_id: 'find-problem', job_source: 'chat' } });
});

test('N3 (B2, DEC-5): a nest mismatch gets exactly one unscoped call', async () => {
  const spy = spyRecommend((i) => (i === 0
    ? { chain: [{ step: 1, rank: 1, framework: 'Scoped Pick' }], nest: { status: 'mismatch', reason: 'job_not_in_canon' } }
    : { chain: twoSteps() }));
  const out = await compose(spy, { rung: 'IllDefined', jobScope: JOB });
  assert.equal(spy.calls.length, 2);
  assert.equal(spy.calls[1].length, 3);
  assert.equal(spy.calls[1][0], 'IllDefined');
  assert.equal(spy.calls[1][1], 4);
  assert.strictEqual(spy.calls[1][2], undefined);
  assert.deepEqual(out.next_gate.options.map((o) => o.framework), ['Four Lenses', 'Red Teaming']);
});

test('N4 (B3): candidate_source and job_id pass through to next_gate and wrapDirective; job_rows does not', async () => {
  const withFields = spyRecommend(() => ({
    chain: twoSteps(), candidate_source: 'job', job_id: 'find-problem', job_rows: [{ framework: 'Four Lenses', job_id: 'find-problem' }],
  }));
  const plain = spyRecommend(() => ({ chain: twoSteps() }));
  const a = await compose(withFields, { rung: 'IllDefined', jobScope: JOB });
  const b = await compose(plain, { rung: 'IllDefined' });
  assert.deepEqual(Object.keys(a.next_gate), ['sub_shape', 'options', 'candidate_source', 'job_id']);
  assert.equal(a.next_gate.candidate_source, 'job');
  assert.equal(a.next_gate.job_id, 'find-problem');
  assert.equal(Object.prototype.hasOwnProperty.call(a.next_gate, 'job_rows'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(a.grounding, 'job_rows'), false);
  assert.ok(JSON.stringify(a).indexOf('job_rows') === -1, 'job_rows is nowhere in the envelope');
  const w = wrapDirective(a, {});
  assert.equal(w.next_gate.candidate_source, 'job');
  assert.equal(w.next_gate.job_id, 'find-problem');
  assert.deepEqual(a.directive, b.directive, 'no new wording');
  assert.deepEqual(a.next_gate.options, b.next_gate.options);
});

test('N5 (B3): absent fields keep {sub_shape, options}; buildNextGate keeps only closed values', async () => {
  const spy = spyRecommend(() => ({ chain: twoSteps() }));
  const out = await compose(spy, { rung: 'IllDefined' });
  assert.deepEqual(Object.keys(out.next_gate), ['sub_shape', 'options']);
  assert.deepEqual(Object.keys(wrapDirective(out, {}).next_gate), ['sub_shape', 'options']);

  // buildNextGate is module-private; it is reached through wrapDirective.
  const ng = (extra) => wrapDirective({ next_gate: Object.assign({ sub_shape: 'F.1', options: [] }, extra) }, {}).next_gate;
  assert.deepEqual(ng({}), { sub_shape: 'F.1', options: [] });
  assert.deepEqual(ng({ candidate_source: 'problem_type', job_id: ['find-problem', 'explore'] }),
    { sub_shape: 'F.1', options: [], candidate_source: 'problem_type', job_id: ['find-problem', 'explore'] });
  assert.deepEqual(ng({ candidate_source: 'room text', job_id: 7 }), { sub_shape: 'F.1', options: [] });
  assert.deepEqual(ng({ candidate_source: null, job_id: ['find-problem', 3] }), { sub_shape: 'F.1', options: [] });

  // The compose side keeps the same value rules.
  const bad = spyRecommend(() => ({ chain: twoSteps(), candidate_source: 'other', job_id: { id: 'x' } }));
  const o2 = await compose(bad, { rung: 'IllDefined' });
  assert.deepEqual(Object.keys(o2.next_gate), ['sub_shape', 'options']);

  // The catch path: a step whose rank getter throws forces the outer catch; next_gate stays empty.
  const badStep = { framework: 'Four Lenses' };
  Object.defineProperty(badStep, 'rank', { enumerable: true, get() { throw new Error('invented failure'); } });
  const c = await compose(spyRecommend(() => ({ chain: [badStep], candidate_source: 'job', job_id: 'find-problem' })), { rung: 'IllDefined', jobScope: JOB });
  assert.equal(c.grounding.chain_status, 'unreachable', 'the catch path ran');
  assert.deepEqual(c.next_gate, { sub_shape: 'F.1', options: [] });
});

async function withScope(fn) {
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, true);
  process.env.CLAUDE_ACTIVE_ROOM = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  process.env.MINDRIAN_BRAIN_SHAPE = '0';
  capture.setToolReplies({
    theo_health: { status: 200, body: scope.sse(HATT) },
    brain_ask: { status: 200, body: scope.sse({ answer_mode: 'structured_rows', rows: [] }) },
    recommend_chain: (args) => ({
      status: 200,
      body: scope.sse(Object.prototype.hasOwnProperty.call(args, 'job_id')
        ? { tool: 'recommend_chain', grounded: true, chain: twoSteps(), candidate_source: 'job', job_id: args.job_id }
        : { tool: 'recommend_chain', grounded: true, chain: twoSteps() }),
    }),
  });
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

test('N6 (B2 end to end): the scoped recommend_chain carries job_id and a nest; brain_ask never carries job_id', async () => {
  await withScope(async () => {
    const o = await observe(() => bc.ask('Jobs to be Done', { jobScope: JOB }));
    const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
    assert.equal(rc.length, 1);
    const a = scope.argsOf(rc[0]);
    assert.equal(a.job_id, 'find-problem');
    assert.ok(a.nest && a.nest.job_id === 'find-problem', 'a minted nest');
    const ba = scope.bodiesFor(o.bodies, 'brain_ask');
    assert.equal(ba.length, 1);
    assert.deepEqual(Object.keys(scope.argsOf(ba[0])), ['question']);
    assert.equal(o.result.next_gate.candidate_source, 'job');
    assert.equal(o.result.next_gate.job_id, 'find-problem');

    const p = await observe(() => bc.ask('Jobs to be Done'));
    const rc2 = scope.bodiesFor(p.bodies, 'recommend_chain');
    assert.equal(rc2.length, 1);
    const rung = p.result.grounding.problem_type;
    assert.equal(JSON.stringify(scope.argsOf(rc2[0])), JSON.stringify({ problem_type: rung, max_steps: 4 }));
    assert.equal(Object.prototype.hasOwnProperty.call(p.result.next_gate, 'candidate_source'), false);
  });
});

test('N7 (live Theo e3f20ea2): a job-row step with no rank and no degree is kept, not dropped', async () => {
  const chain = [
    { step: 1, rank: 1, framework: 'Four Lenses', degree: 10 },
    { framework: 'Problem Framing Canvas' },
    { step: 3, framework: 'Red Teaming' },
  ];
  const spy = spyRecommend(() => ({ chain, candidate_source: 'job', job_id: 'find-problem' }));
  const out = await compose(spy, { rung: 'IllDefined', jobScope: JOB });
  const names = out.next_gate.options.map((o) => o.framework);
  assert.equal(names.length, 3, 'no step is dropped');
  assert.ok(names.includes('Problem Framing Canvas'), 'the step with no rank and no degree is kept');
  for (const opt of out.next_gate.options) {
    assert.ok(Number.isFinite(opt.confidence), opt.framework + ' has a numeric confidence');
    assert.ok(Number.isFinite(opt.theo_rank), opt.framework + ' has a numeric theo_rank');
  }
  assert.equal(out.grounding.chain_status, 'ok');
  const w = wrapDirective(out, {});
  assert.equal(w.next_gate.options.length, 3, 'wrapDirective keeps every option');
});

// ---------------------------------------------------------------------------
// Task 3 (B2 surface): the brain_ask job source and the shim.
//   J1  brainAskJobScope keeps a pinned chat job and drops anything else; it never throws.
//   J2  the room goal job is the room source; a chat job wins over it.
//   J3  the shim brain_ask schema has an optional job_id; the strict schema still refuses an unknown key.
//   J4  a shim brain_ask call with job_id: job_id never reaches Theo's brain_ask; no room means no job_id and no nest.
// ---------------------------------------------------------------------------

const cp = require('node:child_process');
const theoAsk = require(path.join(REPO, 'lib', 'core', 'feyminto', 'theo-ask.cjs'));
const SHIM = path.join(REPO, 'scripts', 'mindrian-brain-mcp-client.cjs');
const NONE = Object.freeze({ job_id: null, job_source: null, active_section: null });

test('J1 (B2): brainAskJobScope keeps a pinned chat job only, and never throws', () => {
  assert.deepEqual(theoAsk.brainAskJobScope({ chatJobId: 'find-problem' }), { job_id: 'find-problem', job_source: 'chat', active_section: null });
  for (const input of [{ chatJobId: 'not-a-job' }, { chatJobId: 7 }, { chatJobId: null }, {}, undefined, null]) {
    assert.deepEqual(theoAsk.brainAskJobScope(input), NONE, JSON.stringify(input));
  }
  const throwing = {};
  Object.defineProperty(throwing, 'chatJobId', { get() { throw new Error('invented failure'); } });
  assert.deepEqual(theoAsk.brainAskJobScope(throwing), NONE);
  assert.deepEqual(theoAsk.brainAskJobScope({ chatJobId: 'find-problem', roomDir: path.join(TMP, 'no-such-room'), sessionId: 'invented-session' }).job_id, 'find-problem');
});

test('J2 (B2): the room goal job is the room source; the chat job wins', () => {
  const room = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  const set = require(path.join(REPO, 'lib', 'hmi', 'jtbd-state.cjs')).setGoal(room, { jtbd: 'validate-idea' });
  assert.ok(set, 'the fixture goal is set');
  const r = theoAsk.brainAskJobScope({ roomDir: room });
  assert.equal(r.job_id, 'validate-idea');
  assert.equal(r.job_source, 'room');
  const c = theoAsk.brainAskJobScope({ roomDir: room, chatJobId: 'find-problem' });
  assert.equal(c.job_id, 'find-problem');
  assert.equal(c.job_source, 'chat');
});

function spawnShim(url) {
  const env = {
    HOME,
    USERPROFILE: HOME,
    PATH: process.env.PATH || '',
    MINDRIAN_BRAIN_URL: url,
    MINDRIAN_BRAIN_KEY: 'synthetic-ewe-gate-key',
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
    await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test-261220-ewe', version: '1.0.0' } });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  }
  return { proc, request, init };
}

let shim = null;
after(() => {
  if (shim && shim.proc && !shim.proc.killed) shim.proc.kill();
});

async function shimReady() {
  if (shim) return shim;
  shim = spawnShim(started.url);
  await shim.init();
  return shim;
}

test('J3 (B2): the shim brain_ask schema has an optional job_id and stays strict', async () => {
  const s = await shimReady();
  const list = await s.request('tools/list', {});
  const tool = list.result.tools.find((t) => t.name === 'brain_ask');
  assert.ok(tool, 'brain_ask is listed');
  assert.ok(tool.inputSchema.properties.job_id, 'job_id is a property');
  assert.ok(!(tool.inputSchema.required || []).includes('job_id'), 'job_id is optional');
  capture.setToolReplies({ brain_ask: { status: 200, body: scope.sse({ answer_mode: 'structured_rows', rows: [] }) } });
  try {
    const bad = await s.request('tools/call', { name: 'brain_ask', arguments: { question: 'Jobs to be Done', invented_key: 'x' } });
    const refused = !!bad.error || !!(bad.result && bad.result.isError === true);
    assert.ok(refused, 'an unknown key is refused: ' + JSON.stringify(bad).slice(0, 300));
  } finally {
    capture.setToolReplies(null);
  }
});

test('J4 (B2, B4): job_id never reaches Theo brain_ask; with no room no job_id and no nest go out', async () => {
  const s = await shimReady();
  capture.setToolReplies({
    brain_ask: { status: 200, body: scope.sse({ answer_mode: 'structured_rows', rows: [] }) },
    recommend_chain: { status: 200, body: scope.sse({ tool: 'recommend_chain', grounded: true, chain: twoSteps() }) },
  });
  try {
    for (const job of ['find-problem', 'not-a-job']) {
      capture.resetCaptured();
      const resp = await s.request('tools/call', { name: 'brain_ask', arguments: { question: 'Jobs to be Done', job_id: job } });
      assert.ok(resp.result && resp.result.isError !== true, job + ': a normal envelope: ' + JSON.stringify(resp).slice(0, 300));
      const env = JSON.parse(resp.result.content[0].text);
      assert.equal(env.packet_type, 'DirectiveEnvelope');
      const asks = capture.captured.filter((c) => c.name === 'brain_ask');
      assert.equal(asks.length, 1, job);
      assert.deepEqual(Object.keys(asks[0].arguments), ['question'], job + ': brain_ask carries the question only');
      const rcs = capture.captured.filter((c) => c.name === 'recommend_chain');
      assert.ok(rcs.length >= 1, job + ': the next_gate recommend call ran');
      for (const rc of rcs) {
        assert.equal(Object.prototype.hasOwnProperty.call(rc.arguments, 'job_id'), false, job + ': no job_id without a room');
        assert.equal(Object.prototype.hasOwnProperty.call(rc.arguments, 'nest'), false, job + ': no nest without a room');
      }
    }
  } finally {
    capture.setToolReplies(null);
  }
});
