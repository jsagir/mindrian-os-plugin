#!/usr/bin/env node
'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Quick 261223-5bs: strict mode, a user opt-in switch that turns the Part 8
 * refusals back on (owner ruling 2026-12-23). The default stays log-only
 * (owner ruling 2026-12-15, "do not block anything").
 *
 * The setting: ~/.mindrian/privacy.json, key part8_strict (boolean). The
 * environment value MINDRIAN_PART8_STRICT wins over the file. A file that is
 * there but cannot be read counts as on.
 *
 * Legs, selectable with --test-name-pattern:
 *   N  the default is unchanged          S  the setting and decide()
 *   H  the PreToolUse hook, strict on    W  the 2 other guard hooks, strict on
 *   C  the in-process route, strict on   U  the user control
 *   D  the doctor line
 *
 * Every leg uses a temp HOME. The only server is the local capture server. No
 * leg reaches the real Theo or the real ~/.mindrian.
 *
 * No em-dashes. License: BSL 1.1.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const { spawnSync } = require('node:child_process');
const { test, before, after, beforeEach } = require('node:test');

const {
  startCaptureServer,
  captured,
  resetCaptured,
  stopCaptureServer,
} = require('./helpers/brain-capture-server.cjs');

const ROOT = path.join(__dirname, '..');
const HOOK = path.join(ROOT, 'scripts', 'part8-egress-guard-hook.cjs');
const WEB_HOOK = path.join(ROOT, 'scripts', 'web-credential-guard-hook.cjs');
const READER_HOOK = path.join(ROOT, 'scripts', 'persona-reader-search-guard-hook.cjs');
const DISP = path.join(ROOT, 'lib', 'core', 'part8-disposition.cjs');
const GUARD = path.join(ROOT, 'lib', 'core', 'part8-egress-guard.cjs');
const SPLIT = path.join(ROOT, 'lib', 'core', 'part8-split-route.cjs');
const BRAIN_CLIENT_PATH = path.join(ROOT, 'lib', 'core', 'brain-client.cjs');
const SETTING = path.join(ROOT, 'lib', 'core', 'part8-strict-setting.cjs');
const DOCTOR_MODULE = path.join(ROOT, 'lib', 'core', 'doctor', 'theo-privacy-check-module.cjs');
const LOG_REL = path.join('.mindrian', 'telemetry', 'part8-egress-disclosure.log');
const PRIVACY_REL = path.join('.mindrian', 'privacy.json');

const EMAIL_Q = 'Ask jane.doe@example.com about the pilot';
const LONG_RAW = 'Jane Doe got a grade of 62 on the exam and her essay was weak because she did not cite any source';
const ISO = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z';
const ASK = 'mcp__theo__brain_ask';
const NORMALIZE = 'mcp__theo__normalize_framework_name';
const RECORDS_LINE = 'Theo privacy check: records only';
const STRICT_LINE = 'Theo privacy check: blocks flagged questions (strict mode)';
const ON = '{"part8_strict":true}\n';
const OFF = '{"part8_strict":false}\n';

// No room, no session, no strict override: a leg must not depend on the machine it runs on.
const CLEARED = ['CLAUDE_ACTIVE_ROOM', 'MINDRIAN_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_PART8_STRICT'];
for (const k of CLEARED) delete process.env[k];
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';

const TMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), '5bs-'));
const FLOOR_HOME = path.join(TMP_ROOT, 'floor-home');
const ROOMS_HOME = path.join(TMP_ROOT, 'rooms');
fs.mkdirSync(FLOOR_HOME, { recursive: true });
fs.mkdirSync(ROOMS_HOME, { recursive: true });
process.env.HOME = FLOOR_HOME;
process.env.USERPROFILE = FLOOR_HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS_HOME;

function tempHome(setting) {
  const home = fs.mkdtempSync(path.join(TMP_ROOT, 'home-'));
  if (typeof setting === 'string') writeSetting(home, setting);
  return home;
}

function writeSetting(home, text) {
  fs.mkdirSync(path.join(home, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(home, PRIVACY_REL), text);
}

function readSetting(home) {
  return JSON.parse(fs.readFileSync(path.join(home, PRIVACY_REL), 'utf8'));
}

function hasSetting(home) {
  return fs.existsSync(path.join(home, PRIVACY_REL));
}

function readLines(home) {
  try {
    return fs.readFileSync(path.join(home, LOG_REL), 'utf8').split('\n').filter(Boolean);
  } catch (_e) {
    return [];
  }
}

function childEnv(home, extra) {
  const env = Object.assign({}, process.env);
  for (const k of CLEARED) delete env[k];
  return Object.assign(env, { HOME: home, USERPROFILE: home, MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9' }, extra || {});
}

function spawnGuard(script, payload, opts) {
  const o = opts || {};
  const res = spawnSync(process.execPath, (o.pre ? ['--require', o.pre] : []).concat([script], o.args || []), {
    input: JSON.stringify(payload),
    env: childEnv(o.home, o.env),
    encoding: 'utf8',
    timeout: 30000,
  });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '', lines: readLines(o.home) };
}

function runHook(home, toolName, toolInput, opts) {
  const o = opts || {};
  return spawnGuard(HOOK, { tool_name: toolName, tool_input: toolInput }, {
    home: home,
    pre: o.pre,
    args: o.args,
    env: Object.assign({ PART8_FORCE_BRAIN_AVAILABLE: '1' }, o.env || {}),
  });
}

// 1 preload with 2 doubles: a module name that throws when it loads, and the
// first `exits` calls of process.exit throw instead of ending the process.
function preload(pattern, exits) {
  const file = path.join(fs.mkdtempSync(path.join(TMP_ROOT, 'pre-')), 'throw.cjs');
  fs.writeFileSync(file, [
    "const M = require('node:module');",
    'const orig = M._load;',
    'M._load = function (request) {',
    '  if (' + pattern + ".test(String(request))) throw new Error('double: load');",
    '  return orig.apply(this, arguments);',
    '};',
    'let left = ' + String(exits || 0) + ';',
    'const exit = process.exit;',
    'process.exit = function (code) {',
    "  if (left > 0) { left -= 1; throw new Error('double: exit'); }",
    '  return exit.call(process, code);',
    '};',
    '',
  ].join('\n'));
  return file;
}

// Run fn with HOME in `home`; the caller's environment comes back in a finally.
function withHome(home, env, fn) {
  const keys = ['HOME', 'USERPROFILE', 'MINDRIAN_PART8_STRICT'];
  const saved = {};
  for (const k of keys) saved[k] = process.env[k];
  process.env.HOME = home;
  process.env.USERPROFILE = home;
  if (env === null) delete process.env.MINDRIAN_PART8_STRICT;
  else process.env.MINDRIAN_PART8_STRICT = env;
  const restore = () => {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  };
  let out;
  try {
    out = fn();
  } catch (e) {
    restore();
    throw e;
  }
  if (out && typeof out.then === 'function') return out.finally(restore);
  restore();
  return out;
}

function strictWith(setting, env) {
  const home = tempHome(setting);
  return withHome(home, env === undefined ? null : env, () => require(DISP).strictMode());
}

let captureServer;
let captureUrl;

before(async () => {
  const started = await startCaptureServer();
  captureServer = started.server;
  captureUrl = started.url;
});

after(async () => {
  await stopCaptureServer(captureServer);
  try { fs.rmSync(TMP_ROOT, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
});

beforeEach(() => {
  resetCaptured();
});

function freshBrainClient() {
  process.env.MINDRIAN_BRAIN_URL = captureUrl;
  process.env.MINDRIAN_BRAIN_KEY = 'test-key-not-real';
  delete require.cache[BRAIN_CLIENT_PATH];
  return require(BRAIN_CLIENT_PATH);
}

// ---------------------------------------------------------------------------
// N: with no setting, every result is the same as before this task.
// ---------------------------------------------------------------------------

test('N1: no setting, the hook lets a content_set question go on and logs 1 proceeded line', () => {
  const r = runHook(tempHome(), ASK, { question: EMAIL_Q });
  assert.equal(r.status, 0, r.stderr.slice(0, 200));
  assert.equal(r.stdout, '');
  assert.ok(!/Canon Part 8/.test(r.stderr));
  assert.equal(r.lines.length, 1, JSON.stringify(r.lines));
  assert.match(r.lines[0], new RegExp('^' + ISO + ' hook brain_ask block content_set [a-z0-9_]+ proceeded$'));
});

test('N2: no setting, the hook lets an ambiguous call go on', () => {
  const r = runHook(tempHome(), NORMALIZE, { raw: 'Reverse Salient' });
  assert.equal(r.status, 0);
  assert.equal(r.lines.length, 1);
  assert.match(r.lines[0], / ambiguous unknown none proceeded$/);
});

test('N3: no setting, callTool with an email sends 1 request', () => withHome(tempHome(), null, async () => {
  const res = await freshBrainClient().callTool('brain_ask', { question: EMAIL_Q });
  assert.equal(captured.filter((c) => c.name === 'brain_ask').length, 1);
  assert.equal(res.egress_disclosure.disposition, 'proceeded');
}));

test('N4: no setting, a brain_write is still refused at the hook', () => {
  const r = runHook(tempHome(), 'mcp__plugin_mos_mindrian-brain__brain_write', { cypher: 'CREATE (n:X)' });
  assert.equal(r.status, 2);
  assert.equal(r.lines.length, 1);
  assert.match(r.lines[0], / write_blocked none refused$/);
});

test('N5: the constant line is in the source once and unchanged', () => {
  const src = fs.readFileSync(DISP, 'utf8');
  assert.equal(src.split('\n').filter((l) => l === 'const RUNTIME_BLOCKS = false;').length, 1);
  assert.equal(src.split('RUNTIME_BLOCKS = false').length - 1, 1, 'no comment repeats the text that 5 test files replace');
});

test('N6: no setting, a broken disposition module still lets the call go on', () => {
  const r = runHook(tempHome(), ASK, { question: EMAIL_Q }, { pre: preload('/part8-disposition(\\.cjs)?$/') });
  assert.equal(r.status, 0, r.stderr.slice(0, 200));
});

// ---------------------------------------------------------------------------
// S: the setting and decide().
// ---------------------------------------------------------------------------

test('S1: no file is off', () => {
  assert.equal(strictWith(undefined), false);
});

test('S2: true is on; false and a missing key are off', () => {
  assert.equal(strictWith(ON), true);
  assert.equal(strictWith('\uFEFF' + ON), true, 'a leading byte order mark is ignored');
  assert.equal(strictWith(OFF), false);
  assert.equal(strictWith('\uFEFF' + OFF), false, 'a byte order mark does not make a good file broken');
  assert.equal(strictWith('{}'), false);
  assert.equal(strictWith('{"other":1}'), false);
});

test('S3: a file that is there but broken is on', () => {
  for (const bad of ['{not json', '', '[]', 'null', '"on"', '{"part8_strict":"true"}', '{"part8_strict":null}', '{"part8_strict":0}']) {
    assert.equal(strictWith(bad), true, 'broken setting: ' + JSON.stringify(bad));
  }
  const home = tempHome();
  fs.mkdirSync(path.join(home, PRIVACY_REL), { recursive: true });
  assert.equal(withHome(home, null, () => require(DISP).strictMode()), true, 'a folder at that path');
});

test('S4: the environment wins in both directions; an unknown value is ignored', () => {
  for (const v of ['1', 'true', 'TRUE', ' 1 ']) assert.equal(strictWith(OFF, v), true, 'on: ' + v);
  for (const v of ['0', 'false', 'False', ' 0 ']) assert.equal(strictWith(ON, v), false, 'off: ' + v);
  assert.equal(strictWith('{not json', '0'), false, 'the environment wins over a broken file too');
  for (const v of ['yes', '', '2']) {
    assert.equal(strictWith(ON, v), true, 'the file decides on: ' + JSON.stringify(v));
    assert.equal(strictWith(OFF, v), false, 'the file decides off: ' + JSON.stringify(v));
  }
});

test('S5: the setting is read on each call', () => {
  const home = tempHome();
  withHome(home, null, () => {
    const disp = require(DISP);
    assert.equal(disp.strictSettingPath(), path.join(home, PRIVACY_REL));
    assert.equal(disp.strictMode(), false);
    writeSetting(home, ON);
    assert.equal(disp.strictMode(), true);
    writeSetting(home, OFF);
    assert.equal(disp.strictMode(), false);
  });
});

test('S6: with strict on, decide() refuses and writes 1 refused line of 7 fields', () => {
  const cases = [
    [{ tool: ASK, egress_class: 'content_set', token_class: 'email' }, { site: 'hook', verdict: 'block' }],
    [{ tool: NORMALIZE, egress_class: 'unknown' }, { site: 'hook', verdict: 'ambiguous' }],
    [{ tool: ASK, egress_class: 'guard_unavailable' }, { site: 'calltool', verdict: 'outage' }],
    [{ tool: 'brain_write', egress_class: 'write_blocked' }, { site: 'calltool', verdict: 'block' }],
  ];
  for (const [refusal, meta] of cases) {
    const home = tempHome(ON);
    const out = withHome(home, null, () => require(DISP).decide(Object.assign({ reason: EMAIL_Q }, refusal), meta));
    assert.deepEqual(out, { refuse: true, disclosure: null }, refusal.egress_class);
    const lines = readLines(home);
    assert.equal(lines.length, 1, JSON.stringify(lines));
    const fields = lines[0].split(' ');
    assert.equal(fields.length, 7, lines[0]);
    assert.match(fields[0], new RegExp('^' + ISO + '$'));
    assert.deepEqual(fields.slice(3), [meta.verdict, refusal.egress_class, refusal.token_class || 'none', 'refused']);
    assert.ok(!/jane|example|@/.test(lines[0]), 'no payload byte');
  }
});

// ---------------------------------------------------------------------------
// H: the PreToolUse hook with strict on.
// ---------------------------------------------------------------------------

function assertRefused(r, lineRe, messageRe, label) {
  assert.equal(r.status, 2, label + ': exit 2 (stderr: ' + r.stderr.slice(0, 200) + ')');
  assert.match(r.stderr, messageRe, label + ': the existing message');
  assert.ok(!/jane\.doe/.test(r.stderr), label + ': the message holds no payload byte');
  assert.equal(r.lines.length, 1, label + ': 1 line, got ' + JSON.stringify(r.lines));
  assert.match(r.lines[0], lineRe, label + ': the line');
}

test('H1: strict on, a content_set question is refused', () => {
  const r = runHook(tempHome(ON), ASK, { question: EMAIL_Q });
  assertRefused(r, / hook brain_ask block content_set [a-z0-9_]+ refused$/, /Canon Part 8/, 'H1');
});

test('H2: strict on, an ambiguous call is refused', () => {
  const r = runHook(tempHome(ON), NORMALIZE, { raw: 'Reverse Salient' });
  assertRefused(r, / hook normalize_framework_name ambiguous unknown none refused$/, /\S/, 'H2');
});

test('H3: strict on, a guard that cannot load is refused', () => {
  const r = runHook(tempHome(ON), ASK, { question: 'What is a job' }, { pre: preload('/part8-egress-guard(\\.cjs)?$/') });
  assertRefused(r, / hook brain_ask outage guard_unavailable none refused$/, /guard_unavailable/, 'H3');
});

test('H4: strict on, a check that misses its deadline is refused', () => {
  const r = runHook(tempHome(ON), ASK, { question: 'What is a job' },
    { env: { MOS_HOOK_DEADLINE_TEST_STALL_MS: '10000', MOS_HOOK_DEADLINE_TEST_MS: '1500' } });
  assertRefused(r, / hook brain_ask outage guard_deadline none refused$/, /guard_deadline/, 'H4');
});

test('H5: strict on, the last exit of the parent mode refuses; off, it lets the call go on', () => {
  const arm = (setting) => runHook(tempHome(setting), ASK, { question: 'What is a job' }, { pre: preload('/hook-deadline(\\.cjs)?$/', 1) });
  const on = arm(ON);
  assert.equal(on.status, 2, on.stderr.slice(0, 200));
  assert.match(on.stderr, /guard_unavailable/);
  assert.equal(arm(undefined).status, 0);
});

test('H6: strict on, the last exit of the inner mode refuses; off, it lets the call go on', () => {
  const arm = (setting) => runHook(tempHome(setting), ASK, { question: 'What is a job' },
    { args: ['--inner'], pre: preload('/part8-egress-guard(\\.cjs)?$/', 2) });
  const on = arm(ON);
  assert.equal(on.status, 2, on.stderr.slice(0, 200));
  assert.match(on.stderr, /guard_unavailable/);
  assert.equal(arm(undefined).status, 0);
});

test('H7: a broken disposition module follows the setting', () => {
  const pre = preload('/part8-disposition(\\.cjs)?$/');
  const arm = (setting, env) => runHook(tempHome(setting), ASK, { question: EMAIL_Q }, { pre: pre, env: env }).status;
  assert.equal(arm(OFF), 0, 'off');
  assert.equal(arm(ON), 2, 'on');
  assert.equal(arm('{not json'), 2, 'unreadable');
  assert.equal(arm('{"part8_strict":"true"}'), 2, 'not a boolean');
  assert.equal(arm(ON, { MINDRIAN_PART8_STRICT: '0' }), 0, 'the environment says off');
  assert.equal(arm(undefined, { MINDRIAN_PART8_STRICT: 'true' }), 2, 'the environment says on');
});

test('H8: the environment value 0 over a file with true lets the call go on', () => {
  const r = runHook(tempHome(ON), ASK, { question: EMAIL_Q }, { env: { MINDRIAN_PART8_STRICT: '0' } });
  assert.equal(r.status, 0);
  assert.match(r.lines[0], / proceeded$/);
});

test('H9: strict on, a brain_write is refused', () => {
  const r = runHook(tempHome(ON), 'mcp__plugin_mos_mindrian-brain__brain_write', { cypher: 'CREATE (n:X)' });
  assertRefused(r, / hook brain_write block write_blocked none refused$/, /write_blocked/, 'H9');
});

// ---------------------------------------------------------------------------
// W: the 2 other guard hooks with strict on.
// ---------------------------------------------------------------------------

const WEB_CALL = { tool_name: 'WebSearch', tool_input: { query: 'graph databases' } };

test('W1: strict on, a web check that misses its deadline is refused', () => {
  const r = spawnGuard(WEB_HOOK, WEB_CALL, { home: tempHome(ON), env: { MOS_HOOK_DEADLINE_TEST_STALL_MS: '10000', MOS_HOOK_DEADLINE_TEST_MS: '1500' } });
  assertRefused(r, / web_hook websearch outage web_credential_check_deadline none refused$/, /web_credential_check_deadline/, 'W1');
});

test('W2: strict on, a web check that cannot load is refused', () => {
  const r = spawnGuard(WEB_HOOK, WEB_CALL, { home: tempHome(ON), pre: preload('/web-path-gate(\\.cjs)?$/') });
  assertRefused(r, / web_hook websearch outage web_credential_check_unavailable none refused$/, /web_credential_check_unavailable/, 'W2');
});

test('W3: strict on, the crash exit of the web check refuses; off, it lets the call go on', () => {
  const arm = (setting) => spawnGuard(WEB_HOOK, WEB_CALL, { home: tempHome(setting), pre: preload('/hook-deadline(\\.cjs)?$/', 1) });
  const on = arm(ON);
  assert.equal(on.status, 2, on.stderr.slice(0, 200));
  assert.match(on.stderr, /web_credential_check_unavailable/);
  assert.equal(arm(undefined).status, 0);
});

test('W4: strict on, a reader search check that cannot load is refused', () => {
  const home = tempHome(ON);
  const mhome = path.join(home, '.mindrian');
  const dir = path.join(mhome, 'persona-hats', 'reader-search');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '20261223-120000-abcd.json'), '{}');
  const r = spawnGuard(READER_HOOK, WEB_CALL, { home: home, pre: preload('/persona-reader-screen(\\.cjs)?$/'), env: { MINDRIAN_HOME: mhome } });
  assertRefused(r, / reader_hook websearch outage reader_search_screen_unavailable none refused$/, /reader_search_screen_unavailable/, 'W4');
});

// ---------------------------------------------------------------------------
// C: the in-process route (the only check that Desktop has) with strict on.
// ---------------------------------------------------------------------------

test('C1: strict on, callTool with an email sends 0 requests', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const res = await freshBrainClient().callTool('brain_ask', { question: EMAIL_Q });
    assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
    assert.equal(res.egress_class, 'content_set');
    assert.equal(captured.length, 0);
    const lines = readLines(home);
    assert.equal(lines.length, 1, JSON.stringify(lines));
    assert.match(lines[0], / calltool brain_ask block content_set [a-z0-9_]+ refused$/);
  });
});

test('C2: strict on, an ambiguous call that carries a body sends 0 requests', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    delete require.cache[GUARD];
    const v = require(GUARD).classify({ raw: LONG_RAW }, { toolName: 'normalize_framework_name', wire: true });
    assert.equal(v.verdict, 'ambiguous', 'C2 precondition: ' + JSON.stringify(v));
    assert.equal(require(SPLIT).carriesEdgeOrBody('normalize_framework_name', { raw: LONG_RAW }), true, 'C2 precondition: a body');
    const res = await freshBrainClient().callTool('normalize_framework_name', { raw: LONG_RAW });
    assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
    assert.equal(res.egress_class, 'sprouts_required');
    assert.equal(captured.length, 0);
    const lines = readLines(home);
    assert.equal(lines.length, 1, JSON.stringify(lines));
    assert.match(lines[0], / calltool normalize_framework_name ambiguous sprouts_required none refused$/);
  });
});

test('C3: strict on, a guard that cannot load sends 0 requests', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const brain = freshBrainClient();
    const orig = Module._load;
    Module._load = function (request) {
      if (/part8-egress-guard(\.cjs)?$/.test(String(request))) throw new Error('double: load');
      return orig.apply(this, arguments);
    };
    let res;
    try {
      res = await brain.callTool('brain_ask', { question: 'What is a job' });
    } finally {
      Module._load = orig;
    }
    assert.equal(res && res.error, 'egress_guard_unavailable', JSON.stringify(res));
    assert.equal(captured.length, 0);
    const lines = readLines(home);
    assert.ok(lines.length >= 1 && lines.every((l) => / calltool brain_ask outage guard_unavailable none refused$/.test(l)), JSON.stringify(lines));
  });
});

test('C4: strict on, ask() with an email is refused at the ask gate', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const res = await freshBrainClient().ask(EMAIL_Q);
    assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
    assert.equal(captured.length, 0);
    const lines = readLines(home);
    assert.ok(lines.some((l) => / ask_gate brain_ask .* refused$/.test(l)), JSON.stringify(lines));
  });
});

test('C5: strict on then off in 1 process: the next call goes out', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const brain = freshBrainClient();
    await brain.callTool('brain_ask', { question: EMAIL_Q });
    assert.equal(captured.length, 0, 'on: nothing is sent');
    writeSetting(home, OFF);
    await brain.callTool('brain_ask', { question: EMAIL_Q });
    assert.equal(captured.filter((c) => c.name === 'brain_ask').length, 1, 'off: 1 request');
  });
});

// ---------------------------------------------------------------------------
// U: the user control, on the CLI and through room_content.
// ---------------------------------------------------------------------------

function cli(home, word, env) {
  const res = spawnSync(process.execPath, [SETTING].concat(word === undefined ? [] : [word]), {
    env: childEnv(home, env), encoding: 'utf8', timeout: 30000,
  });
  return { status: res.status, out: (res.stdout || '') + (res.stderr || '') };
}

test('U1: the CLI turns strict on and off, shows the state and keeps the other keys', () => {
  const home = tempHome('{"keep":{"a":1}}');
  let r = cli(home, 'on');
  assert.equal(r.status, 0, r.out);
  assert.equal(r.out.split('\n')[0], STRICT_LINE);
  assert.deepEqual(readSetting(home), { keep: { a: 1 }, part8_strict: true });
  r = cli(home, 'status');
  assert.equal(r.status, 0);
  assert.equal(r.out.trim(), STRICT_LINE);
  r = cli(home, 'off');
  assert.equal(r.status, 0, r.out);
  assert.equal(r.out.trim(), RECORDS_LINE);
  assert.deepEqual(readSetting(home), { keep: { a: 1 }, part8_strict: false });
  assert.deepEqual(fs.readdirSync(path.join(home, '.mindrian')), ['privacy.json'], 'no temp file stays');
  r = cli(tempHome(), 'status');
  assert.equal(r.out.trim(), RECORDS_LINE, 'no file');
  const fresh = tempHome();
  r = cli(fresh, 'maybe');
  assert.equal(r.status, 1, 'an unknown word');
  assert.match(r.out, /status[\s\S]*on[\s\S]*off/);
  assert.equal(hasSetting(fresh), false);
  withHome(fresh, null, () => {
    const bad = require(SETTING).setStrict('true');
    assert.equal(bad.ok, false);
    assert.equal(bad.reason, 'bad_value');
  });
  assert.equal(hasSetting(fresh), false, 'a value that is not a boolean writes nothing');
});

test('U2: on and off repair a broken file; a failed write is reported', () => {
  for (const [bad, want] of [['{not json', true], ['[]', false]]) {
    const home = tempHome(bad);
    const out = withHome(home, null, () => require(SETTING).setStrict(want));
    assert.equal(out.ok, true, JSON.stringify(out));
    assert.equal(out.repaired, true);
    assert.equal(out.strict, want);
    assert.equal(out.source, 'file');
    assert.deepEqual(readSetting(home), { part8_strict: want });
  }
  const home = tempHome();
  fs.mkdirSync(path.join(home, PRIVACY_REL, 'x'), { recursive: true });
  const out = withHome(home, null, () => require(SETTING).setStrict(false));
  assert.equal(out.ok, false, 'a folder at that path cannot be replaced');
  assert.equal(out.reason, 'write_failed');
  assert.equal(cli(home, 'off').status, 1);
});

test('U3: with an environment override the CLI says that the environment decides', () => {
  const home = tempHome();
  const r = cli(home, 'on', { MINDRIAN_PART8_STRICT: '0' });
  assert.equal(r.status, 0, r.out);
  assert.equal(r.out.split('\n')[0], RECORDS_LINE, 'the line shows what is active now');
  assert.match(r.out, /MINDRIAN_PART8_STRICT decides this for now/);
  assert.deepEqual(readSetting(home), { part8_strict: true });
  const st = withHome(home, '0', () => require(SETTING).state());
  assert.deepEqual(st, { strict: false, source: 'env', saved: true });
});

let mcp = null;
function mcpHandlers() {
  if (mcp) return mcp;
  process.env.MINDRIAN_MCP_FIRST = 'all';
  process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
  const { registerRouterTools } = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const gateModule = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'gate.cjs'));
  const roomDb = require(path.join(ROOT, 'lib', 'core', 'room-db.cjs'));
  const binding = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs'));
  const roomDir = path.join(ROOMS_HOME, 'room-x');
  const noDbDir = path.join(ROOMS_HOME, 'room-nodb');
  fs.mkdirSync(roomDir, { recursive: true });
  fs.mkdirSync(noDbDir, { recursive: true });
  roomDb.closeRoomDb(roomDb.openRoomDb(roomDir));
  fs.mkdirSync(path.join(ROOMS_HOME, '.rooms'), { recursive: true });
  fs.writeFileSync(path.join(ROOMS_HOME, '.rooms', 'registry.json'), JSON.stringify({
    active: 'room-x',
    rooms: {
      'room-x': { slug: 'room-x', abs_path: roomDir },
      'room-nodb': { slug: 'room-nodb', abs_path: noDbDir },
    },
  }, null, 2));
  binding.writeSessionBinding('S1', { bound: ['room-x'], primary: 'room-x' });
  binding.writeSessionBinding('S4', { bound: ['room-nodb'], primary: 'room-nodb' });
  const tools = {};
  const server = {
    registerTool(name, _config, handler) { tools[name] = handler; },
    server: { getClientCapabilities() { return {}; } }, // no elicitation: the card is answered through gate_answer
  };
  registerRouterTools(server, roomDir, ROOT, 'You are Larry.', 'cli');
  if (!tools.gate_answer) gateModule.register(server, { surface: 'cli' });
  mcp = { tools: tools, roomDir: roomDir };
  return mcp;
}

async function setup(sessionId, context) {
  const args = { command: 'setup' };
  if (context !== undefined) args.context = context;
  const res = await mcpHandlers().tools.room_content(args, { sessionId: sessionId });
  return res.content[0].text;
}

async function answerGate(sessionId, gateId, chosen, verdict) {
  const res = await mcpHandlers().tools.gate_answer({ gate_id: gateId, chosen: chosen, verdict: verdict }, { sessionId: sessionId });
  return JSON.parse(res.content[0].text);
}

test('U4: room_content "privacy on" draws a card and writes nothing', () => {
  const home = tempHome();
  return withHome(home, null, async () => {
    const out = JSON.parse(await setup('S1', 'privacy on'));
    assert.equal(out.ok, true, JSON.stringify(out));
    assert.equal(typeof out.gate_id, 'string');
    assert.equal(hasSetting(home), false, 'no write before the yes');
    assert.match(JSON.stringify(out), /gate_answer/, 'the next step names gate_answer');
    assert.match(JSON.stringify(out), /does not catch every private detail/, 'the card states the limit');
    assert.ok(!/Part 8|egress|belt|disposition|guard/i.test(JSON.stringify(out)), 'plain words only: ' + JSON.stringify(out));
  });
});

test('U5: gate_answer approve writes the setting; reject writes nothing', () => {
  const home = tempHome();
  return withHome(home, null, async () => {
    const optionIds = (out) => {
      const live = require(path.join(ROOT, 'lib', 'mcp', 'gate-ledger.cjs')).peekGate(out.gate_id, 'S1');
      const ids = live.card.options.map((o) => o.id);
      assert.equal(ids.length, 2, JSON.stringify(ids));
      assert.equal(live.approving.length, 1);
      return { yes: live.approving[0], no: ids.find((id) => live.approving.indexOf(id) === -1) };
    };
    let out = JSON.parse(await setup('S1', 'privacy on'));
    let ids = optionIds(out);
    let r = await answerGate('S1', out.gate_id, [ids.no], 'reject');
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(hasSetting(home), false, 'a no writes nothing');

    out = JSON.parse(await setup('S1', 'Privacy ON'));
    ids = optionIds(out);
    r = await answerGate('S1', out.gate_id, [ids.yes], 'approve');
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(r.chain_result.ok, true, JSON.stringify(r.chain_result));
    assert.deepEqual(readSetting(home), { part8_strict: true });

    const again = JSON.parse(await setup('S1', 'privacy on'));
    assert.equal(again.gate_id, undefined, 'the asked state is active and saved: no card');
    assert.equal(again.ok, true);

    out = JSON.parse(await setup('S1', 'privacy off'));
    ids = optionIds(out);
    r = await answerGate('S1', out.gate_id, [ids.yes], 'approve');
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.deepEqual(readSetting(home), { part8_strict: false });
  });
});

test('U6: no open room: no card, no write, the plain sentence', () => {
  const home = tempHome();
  return withHome(home, null, async () => {
    for (const sid of ['S3', 'S4']) {
      const out = JSON.parse(await setup(sid, 'privacy on'));
      assert.equal(out.ok, false, sid + ' ' + JSON.stringify(out));
      assert.equal(out.reason, 'no_open_room', sid);
      assert.equal(out.message, 'Open a room first, then ask again. In Claude Code you can also run /mos:setup privacy.');
      assert.equal(out.gate_id, undefined);
    }
    assert.equal(hasSetting(home), false);
  });
});

test('U7: "privacy status" gives the plain line with no room; another word gives the 3 choices', () => {
  const home = tempHome();
  return withHome(home, null, async () => {
    for (const word of ['privacy status', 'privacy']) {
      const out = JSON.parse(await setup('S3', word));
      assert.equal(out.ok, true);
      assert.equal(out.line, RECORDS_LINE);
      assert.equal(out.strict, false);
    }
    writeSetting(home, ON);
    assert.equal(JSON.parse(await setup('S3', 'privacy status')).line, STRICT_LINE);
    const bad = JSON.parse(await setup('S1', 'privacy maybe'));
    assert.equal(bad.ok, false);
    assert.equal(bad.reason, 'unknown_choice');
    assert.match(JSON.stringify(bad), /privacy on[\s\S]*privacy off[\s\S]*privacy status/);
  });
});

test('U8: room_content setup with no privacy word still holds NOT EXECUTED', () => withHome(tempHome(), null, async () => {
  assert.match(await setup('S1'), /NOT EXECUTED/);
  assert.match(await setup('S1', 'connect my graph'), /NOT EXECUTED/);
}));

// ---------------------------------------------------------------------------
// D: the doctor line.
// ---------------------------------------------------------------------------

function doctorWith(setting) {
  return withHome(tempHome(setting), null, () => require(DOCTOR_MODULE).check({}));
}

test('D1: off gives ok and the records only line', () => {
  for (const s of [undefined, OFF]) assert.deepEqual(doctorWith(s), { status: 'ok', detail: RECORDS_LINE });
});

test('D2: on gives ok and the strict line', () => {
  assert.deepEqual(doctorWith(ON), { status: 'ok', detail: STRICT_LINE });
});

test('D3: a broken file gives warn, the strict line and 1 repair line', () => {
  assert.deepEqual(doctorWith('{not json'), {
    status: 'warn',
    detail: STRICT_LINE,
    action_lines: ['The saved privacy choice cannot be read, so flagged questions are blocked. Run /mos:setup privacy to save it again.'],
  });
});
