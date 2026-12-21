#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 08: callTool sends the bytes the guard decided (design 5.2 "callTool order" steps 1
 * and 4 to 7, design rules 4 and 5, codex_critic Blocker 2, stage 9 NB1), under the owner rulings of
 * 2026-12-15 ("do not block anything"): the two new checks log through _part8Disposition and the call
 * goes on; the old refusals return only when RUNTIME_BLOCKS is true.
 *
 *   S1  (JOBK-36) the guard decides a frozen payload equal to the arguments on the wire.
 *   S2  (JOBK-36) non-plain args proceed: 1 request, the bytes of one JSON.stringify, 1 line args_not_plain.
 *   S2s (switch true) the same args return the args_not_plain sentinel, 0 requests, 0 session inits.
 *   S3  (JOBK-37) a caller nest never reaches the wire: 1 line nest_not_accepted, egress_disclosure.
 *   S3s (switch true) nest_not_accepted (valid block, accessor) and args_not_plain (toJSON), 0 requests.
 *   S4  (JOBK-39 spy) find_bottlenecks, find_whitespace and persona_card get the room inputs.
 *   S5  a 503 then a 200: two byte-identical bodies.
 *   S6  the return value keys equal those of the 0ac2c2c81 archive copy.
 *
 * Plan 11 (the scoped dispatch, channel bit on in the test seam only; owner rulings 2026-12-15):
 *   S7  (JOBK-05) a scoped recommend_chain sends {problem_type, max_steps, nest}, nest last, no shape.
 *   S8  (JOBK-06) no prov value on the wire; the return value keys are unchanged.
 *   S9  (JOBK-38) one request_id per dispatch (UUID v4); a 503 then a 200 sends 2 identical bodies.
 *   S11 jobScope on another tool is ignored; job_not_pinned; the D-01 section of 2 more jobs.
 *   S12 a guard block on a scoped snapshot is sent and logged; with the switch true, the sentinel.
 *   S10 (E6) every scoped body recorded here passes classify (wire, mintedNest) and the egress audit.
 *
 * Switch-true technique: tests/test-261215-q02-part8-log-only.cjs H8
 * (a compiled copy of lib/core/part8-disposition.cjs in require.cache, removed in finally).
 * node:test, CJS. Fixtures are invented and hold no room text. No em-dashes.
 */

const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const Module = require('node:module');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-calltool-'));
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

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const DISP = path.join(REPO, 'lib', 'core', 'part8-disposition.cjs');
const capture = require('./helpers/brain-capture-server.cjs');
const { disclosureLines } = require('./helpers/part8-log-only.cjs');
const { recordFetch } = require('./fixtures/412/capture-baseline.cjs');
const { makeRoom } = require('./fixtures/412/room-fixtures.cjs');

const NEST = Object.freeze({ version: 1, user_job: 'find-problem', section_kind: 'problem-definition' });

let started = null;
let bc = null;

function freshClient() {
  delete require.cache[BRAIN_CLIENT_PATH];
  bc = require(BRAIN_CLIENT_PATH);
  bc._test.sessionCache.clear();
  return bc;
}

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-calltool-key';
  freshClient();
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
});

// Spy on the guard's classify: record (payload, opts) of every call.
function spyGuard() {
  const guard = require(GUARD_PATH);
  const original = guard.classify;
  const seen = [];
  guard.classify = function (payload, opts) {
    seen.push({ payload: payload, opts: opts, frozen: Object.isFrozen(payload) });
    return original.apply(this, arguments);
  };
  return { seen, restore: () => { guard.classify = original; } };
}

// Run fn with the fetch recorder, the guard spy and the disclosure line count.
async function observe(fn) {
  capture.resetCaptured();
  const spy = spyGuard();
  const rec = recordFetch();
  const linesBefore = disclosureLines(HOME).length;
  let result;
  try {
    result = await fn();
  } finally {
    rec.restore();
    spy.restore();
  }
  return { result, bodies: rec.bodies, inits: rec.inits, seen: spy.seen, lines: disclosureLines(HOME).slice(linesBefore) };
}

// The switch-true seam: a compiled copy of part8-disposition.cjs with RUNTIME_BLOCKS true in
// require.cache under the real path. Always removed in finally (T-412-SW2).
async function withSwitchTrue(fn) {
  const src = fs.readFileSync(DISP, 'utf8');
  assert.ok(src.includes('RUNTIME_BLOCKS = false'), 'the shipped switch is false');
  delete require.cache[DISP];
  const m = new Module(DISP, null);
  m.filename = DISP;
  m.paths = Module._nodeModulePaths(path.dirname(DISP));
  m._compile(src.replace('RUNTIME_BLOCKS = false', 'RUNTIME_BLOCKS = true'), DISP);
  m.loaded = true;
  require.cache[DISP] = m;
  try {
    assert.equal(require(DISP).RUNTIME_BLOCKS, true);
    return await fn();
  } finally {
    delete require.cache[DISP];
    assert.equal(require(DISP).RUNTIME_BLOCKS, false, 'the switch is false again');
  }
}

const linesOf = (lines, cls) => lines.filter((l) => l.split(' ')[4] === cls);
const argsJsonOf = (body) => JSON.stringify(JSON.parse(body).params.arguments);

// The non-plain cases of S2. Each serializes (JSON.stringify, once) to `expected`.
function nonPlainCases() {
  const counters = { toJSON: 0, getter: 0 };
  class Probe { constructor() { this.problem_type = 'IllDefined'; } }
  const getterArgs = {};
  Object.defineProperty(getterArgs, 'problem_type', { enumerable: true, get() { counters.getter += 1; return 'IllDefined'; } });
  return {
    counters,
    cases: [
      { name: 'toJSON', args: { toJSON() { counters.toJSON += 1; return { problem_type: 'IllDefined' }; } }, expected: '{"problem_type":"IllDefined"}' },
      { name: 'getter', args: getterArgs, expected: '{"problem_type":"IllDefined"}' },
      { name: 'class instance', args: new Probe(), expected: '{"problem_type":"IllDefined"}' },
      { name: 'Date', args: { problem_type: 'IllDefined', at: new Date(0) }, expected: '{"problem_type":"IllDefined","at":"1970-01-01T00:00:00.000Z"}' },
      { name: 'Map', args: { problem_type: 'IllDefined', m: new Map([['a', 1]]) }, expected: '{"problem_type":"IllDefined","m":{}}' },
      { name: 'function', args: { problem_type: 'IllDefined', f: function () { return 1; } }, expected: '{"problem_type":"IllDefined"}' },
    ],
  };
}

test('S1 (JOBK-36): the guard decides a frozen payload equal to the arguments on the wire', async () => {
  const o = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }));
  assert.equal(o.bodies.length, 1);
  assert.equal(o.seen.length, 1, 'the guard runs once');
  assert.deepEqual(o.seen[0].payload, JSON.parse(o.bodies[0]).params.arguments);
  assert.equal(o.seen[0].frozen, true, 'the decided payload is frozen');
  assert.equal(o.seen[0].opts.wire, true);
});

test('S2 (JOBK-36): non-plain args proceed with the bytes of one JSON.stringify and 1 args_not_plain line', async () => {
  const { counters, cases } = nonPlainCases();
  for (const c of cases) {
    const before = { toJSON: counters.toJSON, getter: counters.getter };
    const o = await observe(() => bc.callTool('commands_for_problem_type', c.args));
    assert.equal(o.bodies.length, 1, c.name + ': 1 tools/call request');
    assert.equal(argsJsonOf(o.bodies[0]), c.expected, c.name + ': the arguments are one JSON.stringify');
    assert.ok(o.bodies[0].includes('"arguments":' + c.expected + '}}'), c.name + ': the body embeds the same string');
    assert.equal(o.seen.length, 1, c.name + ': the guard runs once');
    assert.deepEqual(o.seen[0].payload, JSON.parse(c.expected), c.name + ': the guard saw the parsed string');
    assert.equal(o.seen[0].frozen, true, c.name + ': frozen');
    const npl = linesOf(o.lines, 'args_not_plain');
    assert.equal(npl.length, 1, c.name + ': 1 args_not_plain line');
    assert.ok(/ calltool commands_for_problem_type block args_not_plain none proceeded$/.test(npl[0]), npl[0]);
    if (c.name === 'toJSON') assert.equal(counters.toJSON - before.toJSON, 1, 'toJSON runs exactly once');
    if (c.name === 'getter') assert.equal(counters.getter - before.getter, 1, 'the getter runs exactly once');
    assert.ok(o.result && o.result.egress_disclosure, c.name + ': the success result carries egress_disclosure');
  }
});

test('S2s (switch true): non-plain args return the args_not_plain sentinel, 0 requests, 0 session inits', async () => {
  await withSwitchTrue(async () => {
    freshClient();
    for (const c of nonPlainCases().cases) {
      const o = await observe(() => bc.callTool('commands_for_problem_type', c.args));
      assert.deepEqual(o.result, { error: 'egress_blocked', tool: 'commands_for_problem_type', egress_class: 'args_not_plain' }, c.name);
      assert.equal(o.bodies.length, 0, c.name + ': 0 requests');
      assert.equal(o.inits, 0, c.name + ': 0 session inits');
    }
  });
  freshClient();
});

function nestCases() {
  const counters = { nestGetter: 0 };
  const accessorArgs = { problem_type: 'IllDefined', max_steps: 6 };
  Object.defineProperty(accessorArgs, 'nest', { enumerable: true, get() { counters.nestGetter += 1; return NEST; } });
  return {
    counters,
    valid: { problem_type: 'IllDefined', max_steps: 6, nest: NEST },
    accessor: accessorArgs,
    toJSON: { toJSON() { return { problem_type: 'IllDefined', max_steps: 6, nest: NEST }; } },
  };
}

test('S3 (JOBK-37): a caller nest never reaches the wire, the call goes on and logs nest_not_accepted', async () => {
  const n = nestCases();
  // A valid block.
  let o = await observe(() => bc.callTool('recommend_chain', n.valid));
  assert.equal(o.bodies.length, 1);
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(linesOf(o.lines, 'nest_not_accepted').length, 1, 'valid: 1 nest_not_accepted line');
  assert.ok(/ calltool recommend_chain block nest_not_accepted none proceeded$/.test(linesOf(o.lines, 'nest_not_accepted')[0]));
  assert.equal(o.result.ok, true, 'the answer comes back');
  assert.ok(o.result.egress_disclosure, 'egress_disclosure on the success result');
  assert.equal(o.result.egress_disclosure.egress_class, 'nest_not_accepted');
  // An enumerable accessor named nest: the getter is never read.
  o = await observe(() => bc.callTool('recommend_chain', n.accessor));
  assert.equal(n.counters.nestGetter, 0, 'the nest getter is never called');
  assert.equal(o.bodies.length, 1);
  assert.ok(!o.bodies[0].includes('"nest"'), 'the body holds no nest key');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(linesOf(o.lines, 'nest_not_accepted').length, 1);
  // A toJSON that adds nest on serialization.
  o = await observe(() => bc.callTool('recommend_chain', n.toJSON));
  assert.equal(o.bodies.length, 1);
  assert.ok(!o.bodies[0].includes('"nest"'), 'the body holds no nest key');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.deepEqual(o.seen[0].payload, { problem_type: 'IllDefined', max_steps: 6 }, 'the guard saw the payload without nest');
  assert.equal(linesOf(o.lines, 'args_not_plain').length, 1);
  assert.equal(linesOf(o.lines, 'nest_not_accepted').length, 1);
});

test('S3s (switch true): nest_not_accepted and args_not_plain sentinels, 0 requests, 0 session inits', async () => {
  await withSwitchTrue(async () => {
    freshClient();
    const n = nestCases();
    const expect = [
      ['valid', n.valid, 'nest_not_accepted'],
      ['accessor', n.accessor, 'nest_not_accepted'],
      ['toJSON', n.toJSON, 'args_not_plain'],
    ];
    for (const [name, args, cls] of expect) {
      const o = await observe(() => bc.callTool('recommend_chain', args));
      assert.deepEqual(o.result, { error: 'egress_blocked', tool: 'recommend_chain', egress_class: cls }, name);
      assert.equal(o.bodies.length, 0, name + ': 0 requests');
      assert.equal(o.inits, 0, name + ': 0 session inits');
    }
    assert.equal(n.counters.nestGetter, 0, 'the nest getter is never called');
  });
  freshClient();
});

test('S4 (JOBK-39 spy): the three words-leg tools get roomDir, roomStatus and lexiconScope', async () => {
  const room = makeRoom(ROOMS);
  process.env.CLAUDE_ACTIVE_ROOM = room;
  try {
    for (const tool of ['find_bottlenecks', 'find_whitespace', 'persona_card']) {
      const o = await observe(() => bc.callTool(tool, { problem_type: 'IllDefined' }));
      assert.equal(o.seen.length, 1, tool);
      assert.equal(o.seen[0].opts.roomDir, room, tool + ': roomDir');
      assert.equal(o.seen[0].opts.roomStatus, 'bound', tool + ': roomStatus');
      assert.equal(o.seen[0].opts.lexiconScope, 'machine_global', tool + ': lexiconScope');
    }
  } finally {
    delete process.env.CLAUDE_ACTIVE_ROOM;
  }
});

test('S5: a 503 then a 200 sends two byte-identical bodies', async () => {
  capture.resetToolScript();
  capture.setToolScript([{ status: 503, body: '' }, { status: 200 }]);
  try {
    const o = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }));
    assert.equal(o.bodies.length, 2);
    assert.equal(o.bodies[0], o.bodies[1]);
    assert.equal(o.result.ok, true);
  } finally {
    capture.resetToolScript();
  }
});

test('S6: the return value keys equal those of the 0ac2c2c81 archive copy', async () => {
  const src = path.join(TMP, 'base-src');
  fs.mkdirSync(src);
  const tar = cp.spawnSync('bash', ['-c', 'git archive 0ac2c2c81 lib data scripts package.json | tar -x -C "$1"', '_', src], { cwd: REPO, encoding: 'utf8' });
  assert.equal(tar.status, 0, tar.stderr);
  fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(src, 'node_modules'), 'dir');
  const baseBc = require(path.join(src, 'lib', 'core', 'brain-client.cjs'));
  const reply = 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify({ commands: ['explore'], count: 1 }) }] } }) + '\n';
  capture.setToolReplies({ commands_for_problem_type: { body: reply } });
  try {
    const now = await bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' });
    const then = await baseBc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' });
    assert.deepEqual(Object.keys(now).sort(), Object.keys(then).sort());
    assert.deepEqual(now, then);
  } finally {
    capture.setToolReplies(null);
  }
});

// Codex round 1 (plan 412-08 review): red legs for B1, B2, M1, M2 and the Minor.

test('C1 (codex B1): a proxy that hides nest from the own-key test still sends no nest', async () => {
  const target = { problem_type: 'IllDefined', max_steps: 6, nest: NEST };
  const hider = new Proxy(target, {
    getOwnPropertyDescriptor(t, k) {
      // The first own-key probe of nest says "absent"; later reads see it.
      if (k === 'nest' && !hider._probed) { hider._probed = true; return undefined; }
      return Reflect.getOwnPropertyDescriptor(t, k);
    },
    get(t, k) { return k === '_probed' ? state.probed : Reflect.get(t, k); },
    set(t, k, v) { if (k === '_probed') { state.probed = v; return true; } return Reflect.set(t, k, v); },
  });
  const state = { probed: false };
  const o = await observe(() => bc.callTool('recommend_chain', hider));
  assert.equal(o.bodies.length, 1);
  assert.ok(!o.bodies[0].includes('"nest"'), 'the body holds no nest key');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(linesOf(o.lines, 'nest_not_accepted').length, 1, '1 nest_not_accepted line');
});

test('C2 (codex B2): brain_write with a caller nest keeps its write_blocked refusal, 0 requests', async () => {
  const o = await observe(() => bc.callTool('brain_write', { nest: {} }));
  assert.deepEqual(o.result && o.result.error, 'egress_blocked');
  assert.equal(o.result.egress_class, 'write_blocked');
  assert.equal(o.bodies.length, 0, '0 requests');
});

test('C3 (codex M1): a class instance with an own nest and a private-field toJSON is still sent, without nest', async () => {
  class Priv {
    #pt = 'IllDefined';
    constructor() { this.nest = NEST; }
    toJSON() { return { problem_type: this.#pt, max_steps: 6 }; }
  }
  const o = await observe(() => bc.callTool('recommend_chain', new Priv()));
  assert.equal(o.bodies.length, 1, '1 request');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(linesOf(o.lines, 'nest_not_accepted').length, 1);
  assert.equal(linesOf(o.lines, 'args_not_plain').length, 1);
});

test('C4 (codex M2): toJSON gets the key "arguments", as in the old envelope serialization', async () => {
  const keys = [];
  const args = { toJSON(key) { keys.push(key); return { problem_type: 'IllDefined', k: key }; } };
  const o = await observe(() => bc.callTool('commands_for_problem_type', args));
  assert.deepEqual(keys, ['arguments'], 'toJSON ran once with the key arguments');
  assert.equal(argsJsonOf(o.bodies[0]), '{"problem_type":"IllDefined","k":"arguments"}');
});

test('C5 (codex Minor): an array with a negative or fractional index key is not plain', async () => {
  const neg = ['IllDefined'];
  Object.defineProperty(neg, '-1', { enumerable: true, get() { return 'x'; } });
  const frac = ['IllDefined'];
  frac['1.5'] = 'y';
  for (const [name, arr] of [['negative', neg], ['fractional', frac]]) {
    const o = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined', list: arr }));
    assert.equal(o.bodies.length, 1, name);
    assert.equal(linesOf(o.lines, 'args_not_plain').length, 1, name + ': 1 args_not_plain line');
    assert.equal(argsJsonOf(o.bodies[0]), '{"problem_type":"IllDefined","list":["IllDefined"]}', name);
  }
});

// Codex round 2 (plan 412-08 re-review): red legs for B1, M1, M2 and m1.

test('C6 (codex r2 B1): brain_write with a key that serializes to nothing, or to a throw, keeps write_blocked', async () => {
  for (const [name, args] of [['undefined value', { x: undefined }], ['bigint', { x: 1n }]]) {
    const o = await observe(() => bc.callTool('brain_write', args));
    assert.equal(o.result && o.result.error, 'egress_blocked', name + ': ' + JSON.stringify(o.result, (k, v) => typeof v === 'bigint' ? String(v) : v));
    assert.equal(o.result.egress_class, 'write_blocked', name);
    assert.equal(o.bodies.length, 0, name + ': 0 requests');
  }
});

test('C7 (codex r2 M1): an accessor nest on a class instance with a private-field toJSON: sent, getter never called', async () => {
  let reads = 0;
  class PrivAcc {
    #pt = 'IllDefined';
    constructor() {
      Object.defineProperty(this, 'nest', { enumerable: true, configurable: true, get() { reads += 1; return NEST; } });
    }
    toJSON() { return { problem_type: this.#pt, max_steps: 6 }; }
  }
  const o = await observe(() => bc.callTool('recommend_chain', new PrivAcc()));
  assert.equal(o.bodies.length, 1, '1 request');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(reads, 0, 'the nest getter is never called');
});

test('C8 (codex r2 M2): the toJSON of a caller nest value is never called', async () => {
  let calls = 0;
  class Holder {
    #pt = 'IllDefined';
    constructor(nestValue) { this.nest = nestValue; this.max_steps = 6; }
    get problem_type() { return this.#pt; }
  }
  // problem_type is a prototype getter (not serialized); the own keys are nest and max_steps.
  const throwing = new Holder({ toJSON() { calls += 1; throw new Error('nest read'); } });
  let o = await observe(() => bc.callTool('recommend_chain', throwing));
  assert.equal(o.bodies.length, 1, 'throwing nest.toJSON: 1 request');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { max_steps: 6 });
  const mutating = Object.assign(Object.create({ marker: true }), { nest: { toJSON() { calls += 1; mutating.max_steps = 1; return {}; } } });
  mutating.max_steps = 6;
  o = await observe(() => bc.callTool('recommend_chain', mutating));
  assert.equal(o.bodies.length, 1, 'mutating nest.toJSON: 1 request');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { max_steps: 6 });
  assert.equal(calls, 0, 'no nest toJSON ran');
});

test('C9 (codex r2 m1): a non-enumerable array index or an empty accessor index is not plain', async () => {
  const hidden = ['IllDefined', 'b'];
  Object.defineProperty(hidden, '1', { value: undefined, enumerable: false });
  const empty = ['IllDefined', 'b'];
  Object.defineProperty(empty, '1', { get: undefined, set: undefined, enumerable: true });
  for (const [name, arr] of [['non-enumerable', hidden], ['empty accessor', empty]]) {
    const o = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined', list: arr }));
    assert.equal(o.bodies.length, 1, name);
    assert.equal(linesOf(o.lines, 'args_not_plain').length, 1, name + ': 1 args_not_plain line');
    assert.equal(argsJsonOf(o.bodies[0]), '{"problem_type":"IllDefined","list":["IllDefined",null]}', name);
  }
});

// Codex round 3 (plan 412-08 closure check): red legs for B1, M1, M2, m1 and m2. The reference for
// brain_write is the code at the plan start, 19cef8ca7 (after quick 261215-q02).
let startBc = null;
function planStartClient() {
  if (startBc) return startBc;
  const src = path.join(TMP, 'start-src');
  fs.mkdirSync(src);
  const tar = cp.spawnSync('bash', ['-c', 'git archive 19cef8ca7 lib data scripts package.json | tar -x -C "$1"', '_', src], { cwd: REPO, encoding: 'utf8' });
  assert.equal(tar.status, 0, tar.stderr);
  fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(src, 'node_modules'), 'dir');
  startBc = require(path.join(src, 'lib', 'core', 'brain-client.cjs'));
  return startBc;
}
const big = (k, v) => (typeof v === 'bigint' ? String(v) : v);

test('C10 (codex r3 B1): brain_write args that the guard sees as empty keep the plan-start outcome', async () => {
  class Empty {}
  const hiddenOnly = Object.defineProperty({}, 'h', { value: 1, enumerable: false });
  for (const [name, make] of [['empty Map', () => new Map()], ['empty class instance', () => new Empty()], ['non-enumerable only', () => hiddenOnly]]) {
    const now = await observe(() => bc.callTool('brain_write', make()));
    const then = await observe(() => planStartClient().callTool('brain_write', make()));
    assert.equal(now.bodies.length, then.bodies.length, name + ': request count');
    // The plan adds egress_disclosure (args_not_plain) to a proceeded success result (must-have 6).
    const rest = Object.assign({}, now.result);
    if (rest.egress_disclosure) {
      assert.equal(rest.egress_disclosure.egress_class, 'args_not_plain', name);
      delete rest.egress_disclosure;
    }
    assert.equal(JSON.stringify(rest), JSON.stringify(then.result), name + ': return value');
  }
});

test('C11 (codex r3 M1): a toJSON that returns this, or a copy with nest, never reads the caller nest', async () => {
  let reads = 0;
  class Self {
    constructor() {
      this.problem_type = 'IllDefined';
      this.max_steps = 6;
      Object.defineProperty(this, 'nest', { enumerable: true, configurable: true, get() { reads += 1; throw new Error('nest read'); } });
    }
    toJSON() { return this; }
  }
  let o = await observe(() => bc.callTool('recommend_chain', new Self()));
  assert.equal(o.bodies.length, 1, 'toJSON returns this: 1 request');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(reads, 0, 'the nest getter never ran');
  let calls = 0;
  class Copy {
    constructor() { this.nest = { toJSON() { calls += 1; throw new Error('nest read'); } }; }
    toJSON() { return { problem_type: 'IllDefined', max_steps: 6, nest: this.nest }; }
  }
  o = await observe(() => bc.callTool('recommend_chain', new Copy()));
  assert.equal(o.bodies.length, 1, 'toJSON returns a copy with nest: 1 request');
  assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(calls, 0, 'nest.toJSON never ran');
});

test('C12 (codex r3 M2): the write_blocked refusal keeps the plan-start return value (lexicon_scope)', async () => {
  for (const [name, make] of [['undefined value', () => ({ x: undefined })], ['bigint', () => ({ x: 1n })], ['nest', () => ({ nest: {} })]]) {
    const now = await observe(() => bc.callTool('brain_write', make()));
    const then = await observe(() => planStartClient().callTool('brain_write', make()));
    assert.equal(JSON.stringify(now.result, big), JSON.stringify(then.result, big), name);
    assert.equal(now.bodies.length, 0, name + ': 0 requests');
  }
});

test('C13 (codex r3 m1): a toJSON given by an accessor keeps private-field access with an own nest', async () => {
  class AccToJSON {
    #pt = 'IllDefined';
    constructor() { this.nest = NEST; }
    get toJSON() { const self = this; return function () { return { problem_type: self.#pt, max_steps: 6 }; }; }
  }
  class AccToJSONThis {
    #pt = 'IllDefined';
    constructor() { this.nest = NEST; }
    get toJSON() { return function () { return { problem_type: this.#pt, max_steps: 6 }; }; }
  }
  for (const [name, Make] of [['closure', AccToJSON], ['this', AccToJSONThis]]) {
    const o = await observe(() => bc.callTool('recommend_chain', new Make()));
    assert.equal(o.bodies.length, 1, name + ': 1 request');
    assert.deepEqual(JSON.parse(o.bodies[0]).params.arguments, { problem_type: 'IllDefined', max_steps: 6 }, name);
  }
});

test('C14 (codex r3 m2): the write rule matches the guard tool-name rule (contains brain_write)', async () => {
  const now = await observe(() => bc.callTool('brain_write_batch', { x: undefined }));
  const then = await observe(() => planStartClient().callTool('brain_write_batch', { x: undefined }));
  assert.equal(now.bodies.length, then.bodies.length, 'request count');
  assert.equal(JSON.stringify(now.result), JSON.stringify(then.result), 'return value');
});

// ---------------------------------------------------------------------------
// Plan 412-11: the scoped dispatch (design 5.2 steps 2 and 3, rules 1, 2, 5, 7).
// The channel bit is on only through the guard seam; data/ is never written.
// ---------------------------------------------------------------------------

const scope = require('./fixtures/412/scope-fixtures.cjs');
const { stateWith } = require('./fixtures/412/room-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');

const JOB = Object.freeze({ job_id: 'design-solution', job_source: 'chat' });
// Every scoped tools/call body this file records, for S10.
const SCOPED_BODIES = [];

function keepScoped(bodies) {
  for (const b of bodies) {
    const a = scope.argsOf(b);
    if (a && typeof a === 'object' && Object.prototype.hasOwnProperty.call(a, 'nest')) SCOPED_BODIES.push(b);
  }
}

// Bit on (unless o.bit is false), an eligible bound room (domain unknown), the pin fixture, an
// attested health at the local server as the hosted origin, the shape capability on.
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

test('A stale or incomplete nest echo cannot answer the current scoped read', async () => {
  for (const name of ['recommend_chain', 'commands_for_problem_type']) {
    let previous;
    let answer = 'current';
    const reply = ({ nest }) => {
      const echo = { ...nest, status: 'scoped' };
      if (answer === 'stale') echo.request_id = previous;
      if (answer === 'missing') delete echo.request_id;
      if (answer === 'foreign') echo.job_id = 'compare-options';
      if (answer === 'section') echo.section_kind = 'problem-definition';
      if (answer === 'refusal') Object.assign(echo, { status: 'mismatch', request_id: previous });
      previous = nest.request_id;
      return { body: scope.sse({ ok: true, nest: echo }) };
    };
    await withScope({ replies: { [name]: reply } }, async () => {
      for (answer of ['current', 'stale', 'missing', 'foreign', 'section', 'refusal']) {
        const reports = [];
        const o = await observe(() => bc.callTool(name, { problem_type: 'IllDefined' },
          { jobScope: JOB, onScope: (p) => reports.push(p) }));
        assert.equal(scope.bodiesFor(o.bodies, name).length, 1);
        assert.equal(reports.length, 1);
        assert.equal(JSON.stringify([reports, o.lines]).includes(previous), false);
        if (answer === 'current') {
          assert.equal(o.result.ok, true);
          assert.equal(o.result.nest.job_id, JOB.job_id);
          assert.equal(Object.hasOwn(o.result.nest, 'request_id'), false);
        } else {
          assert.equal(o.result === null, true, name + ' rejected ' + answer);
          assert.equal(reports[0].reason, 'response_scope_mismatch');
        }
      }
    });
  }
});

test('S7 (JOBK-05): a scoped recommend_chain sends problem_type, max_steps and nest last, and drops the shape', async () => {
  await withScope({}, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { shape: scope.SHAPE, jobScope: JOB, onScope: (p) => provs.push(p) }));
    const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
    assert.equal(rc.length, 1, '1 recommend_chain request');
    keepScoped(rc);
    const a = scope.argsOf(rc[0]);
    // Quick 261220-ewe (B1): the pinned job rides as top-level job_id beside the nest.
    assert.deepEqual(Object.keys(a), ['problem_type', 'max_steps', 'job_id', 'nest'], 'exactly 4 keys, nest last, no shape');
    assert.equal(a.job_id, a.nest.job_id, 'the top-level job_id equals the nest job_id');
    assert.equal(a.problem_type, 'IllDefined');
    assert.equal(a.max_steps, 6);
    assert.deepEqual(Object.keys(a.nest), ['section_kind', 'job_id', 'request_id']);
    assert.equal(a.nest.section_kind, 'solution-design', 'the D-01 section of the job');
    assert.equal(a.nest.job_id, 'design-solution');
    assert.match(a.nest.request_id, scope.UUID_V4);
    // The guard got the minted block for this dispatch.
    const g = o.seen.filter((s) => s.opts && s.opts.toolName === 'recommend_chain');
    assert.equal(g.length, 1, 'the guard runs once for the dispatch');
    assert.deepEqual(g[0].opts.mintedNest, a.nest, 'mintedNest is the block on the wire');
    assert.equal(linesOf(o.lines, 'nest_not_minted').length, 0);
    assert.equal(o.result.ok, true, 'the answer comes back');
    assert.equal(o.result.egress_disclosure, undefined, 'no disclosure on a clean scoped call');
    assert.equal(provs.length, 1, 'onScope is called once');
    assert.deepEqual(provs[0], {
      tool: 'recommend_chain', job_id: 'design-solution', job_source: 'chat', section_kind: 'solution-design',
      shape_dropped: true, scoped_any_attempt: true, scoped_final: true, reason: null,
    });
    assert.deepEqual(Object.keys(provs[0]), scope.PROV_KEYS.slice());
  });
});

test('S8 (JOBK-06): no prov value reaches the wire; the return value is unchanged', async () => {
  const answer = scope.sse({ chain: ['explore'], count: 1 });
  await withScope({ replies: { recommend_chain: { body: answer }, commands_for_problem_type: { body: answer } } }, async () => {
    const provs = [];
    const onScope = (p) => provs.push(p);
    const scoped = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope }));
    const notPinned = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: { job_id: 'not-a-job', job_source: 'chat' }, onScope }));
    const plain = await observe(() => bc.recommendChain('IllDefined', 6));
    keepScoped(scoped.bodies);
    assert.equal(provs.length, 2);
    const all = scoped.bodies.concat(notPinned.bodies, plain.bodies);
    assert.ok(all.length >= 3);
    for (const b of all) {
      for (const v of ['chat', 'job_not_pinned', 'job_source', 'scoped_final', 'shape_dropped']) {
        assert.ok(!b.includes(v), 'no prov value or key on the wire: ' + v);
      }
    }
    assert.deepEqual(Object.keys(scoped.result).sort(), Object.keys(plain.result).sort(), 'the same keys as an unscoped call');
    assert.deepEqual(scoped.result, plain.result);
    assert.deepEqual(notPinned.result, plain.result);
  });
});

test('S9 (JOBK-38): one request_id per dispatch; a 503 then a 200 sends two identical bodies', async () => {
  let n = 0;
  const flaky = () => { n += 1; return n === 1 ? { status: 503, body: '' } : { status: 200 }; };
  await withScope({}, async () => {
    const provs = [];
    const o1 = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    const o2 = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    const b1 = scope.bodiesFor(o1.bodies, 'recommend_chain');
    const b2 = scope.bodiesFor(o2.bodies, 'recommend_chain');
    keepScoped(b1.concat(b2));
    const r1 = scope.argsOf(b1[0]).nest.request_id;
    const r2 = scope.argsOf(b2[0]).nest.request_id;
    assert.match(r1, scope.UUID_V4);
    assert.match(r2, scope.UUID_V4);
    assert.notEqual(r1, r2, 'two dispatches carry two request ids');
    for (const p of provs) assert.equal(Object.prototype.hasOwnProperty.call(p, 'request_id'), false, 'prov has no request_id');
  });
  await withScope({ replies: { recommend_chain: flaky } }, async () => {
    const provs = [];
    const o = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) }));
    const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
    keepScoped(rc);
    assert.equal(rc.length, 2, 'a 503 then a 200');
    assert.equal(rc[0], rc[1], 'the retry sends the same bytes (one request_id)');
    assert.ok(scope.argsOf(rc[1]).nest, 'the retry is still scoped (the destination still passes)');
    assert.equal(o.result.ok, true);
    assert.equal(provs.length, 1, 'onScope once per dispatch, after the last attempt');
    assert.equal(provs[0].scoped_final, true);
  });
});

test('S11: jobScope on another tool is ignored; an unpinned job is unscoped; the D-01 section of 2 more jobs', async () => {
  await withScope({}, async () => {
    const provs = [];
    const onScope = (p) => provs.push(p);
    let o = await observe(() => bc.callTool('find_frameworks_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: JOB, onScope }));
    let b = scope.bodiesFor(o.bodies, 'find_frameworks_for_problem_type');
    assert.equal(b.length, 1);
    assert.equal(argsJsonOf(b[0]), '{"problem_type":"IllDefined"}');
    assert.equal(provs.length, 0, 'onScope is not called for find_frameworks_for_problem_type');
    assert.equal(scope.bodiesFor(o.bodies, 'theo_health').length, 0, 'no destination read for an ignored scope');

    o = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: { job_id: 'not-a-job', job_source: 'chat' }, onScope }));
    b = scope.bodiesFor(o.bodies, 'commands_for_problem_type');
    assert.equal(argsJsonOf(b[0]), '{"problem_type":"IllDefined"}', 'an unpinned job sends the original bytes');
    assert.equal(scope.bodiesFor(o.bodies, 'theo_health').length, 0, 'the destination read comes last');
    assert.equal(provs.length, 1);
    assert.deepEqual(provs[0], {
      tool: 'commands_for_problem_type', job_id: 'not-a-job', job_source: 'chat', section_kind: null,
      shape_dropped: false, scoped_any_attempt: false, scoped_final: false, reason: 'job_not_pinned',
    });

    for (const [job, section] of [['prepare-pitch', 'strategy'], ['understand-market', 'market-analysis']]) {
      o = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: { job_id: job, job_source: 'chat' }, onScope }));
      b = scope.bodiesFor(o.bodies, 'commands_for_problem_type');
      keepScoped(b);
      const a = scope.argsOf(b[0]);
      assert.deepEqual(Object.keys(a), ['problem_type', 'nest'], job);
      assert.equal(a.nest.section_kind, section, job + ' mints ' + section);
      assert.equal(a.nest.job_id, job);
    }
  });
});

// A classify stub that blocks a scoped snapshot (a snapshot with own key nest).
function stubBlockScoped() {
  const guard = require(GUARD_PATH);
  const original = guard.classify;
  guard.classify = function (payload, opts) {
    if (payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, 'nest')) {
      return { verdict: 'block', class: 'nest_not_minted', reason: 'stub' };
    }
    return original.apply(this, arguments);
  };
  return () => { guard.classify = original; };
}

test('S12 (no refusal): a guard block on a scoped snapshot is sent and logged; switch true gives the sentinel', async () => {
  await withScope({}, async () => {
    await bc._destinationCheckCached();
    const restore = stubBlockScoped();
    try {
      const o = await observe(() => bc.callTool('recommend_chain', { problem_type: 'IllDefined', max_steps: 6 }, { jobScope: JOB }));
      const rc = scope.bodiesFor(o.bodies, 'recommend_chain');
      assert.equal(rc.length, 1, '1 tools/call request');
      assert.ok(scope.argsOf(rc[0]).nest, 'the minted nest is sent');
      const l = linesOf(o.lines, 'nest_not_minted');
      assert.equal(l.length, 1, '1 disclosure line nest_not_minted');
      assert.ok(/ calltool recommend_chain block nest_not_minted \S+ proceeded$/.test(l[0]), l[0]);
      assert.equal(o.result.egress_disclosure && o.result.egress_disclosure.egress_class, 'nest_not_minted');
    } finally {
      restore();
    }
  });
  await withSwitchTrue(async () => {
    await withScope({}, async () => {
      await bc._destinationCheckCached();
      const restore = stubBlockScoped();
      try {
        const o = await observe(() => bc.callTool('recommend_chain', { problem_type: 'IllDefined', max_steps: 6 }, { jobScope: JOB }));
        assert.deepEqual(o.result, { error: 'egress_blocked', tool: 'recommend_chain', egress_class: 'nest_not_minted' });
        assert.equal(scope.bodiesFor(o.bodies, 'recommend_chain').length, 0, '0 requests');
      } finally {
        restore();
      }
    });
  });
});

test('S10 (E6 wire scan): every scoped body recorded here passes classify with mintedNest and the egress audit', async () => {
  const guard = require(GUARD_PATH);
  const { auditQueryObject } = require(path.join(REPO, 'lib', 'core', 'rs-egress-prompts.cjs'));
  // Two more scoped bodies of each ranked read, recorded here.
  await withScope({}, async () => {
    for (const job of ['design-solution', 'find-problem']) {
      const o1 = await observe(() => bc.recommendChain('IllDefined', 6, { jobScope: { job_id: job, job_source: 'chat' } }));
      const o2 = await observe(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: { job_id: job, job_source: 'chat' } }));
      keepScoped(scope.bodiesFor(o1.bodies, 'recommend_chain').concat(scope.bodiesFor(o2.bodies, 'commands_for_problem_type')));
    }
  });
  assert.ok(SCOPED_BODIES.length >= 10, 'scoped bodies were recorded: ' + SCOPED_BODIES.length);
  scope.channel(guard, TMP, true);
  try {
    for (const b of SCOPED_BODIES) {
      const parsed = JSON.parse(b);
      const a = parsed.params.arguments;
      const v = guard.classify(a, { toolName: parsed.params.name, wire: true, mintedNest: a.nest });
      assert.equal(v.verdict, 'allow', parsed.params.name + ': ' + JSON.stringify(v));
      assert.doesNotThrow(() => auditQueryObject(a, 'test-412-11'));
    }
  } finally {
    scope.channelReset(guard);
  }
});
