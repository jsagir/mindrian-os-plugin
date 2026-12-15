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
 * Plan 11 appends the scoped legs. Switch-true technique: tests/test-261215-q02-part8-log-only.cjs H8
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
