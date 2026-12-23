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
 *   MA1 to MA6, MI  the findings of the review of 2026-12-23
 *
 * Owner ruling 2026-12-23 ("Block them too"): with strict on, a question that
 * the check is only unsure about is refused too, in process and at the hook.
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
const UNSURE = 'Falcon Merger Acme'; // a made-up company name: the verdict is ambiguous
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

test('S4: the environment wins in both directions; an unknown value counts as on', () => {
  for (const v of ['1', 'true', 'TRUE', ' 1 ', 'on', 'yes', 'YES', 'enabled', '2']) assert.equal(strictWith(OFF, v), true, 'on: ' + v);
  for (const v of ['0', 'false', 'False', ' 0 ', 'off', 'no', 'Off']) assert.equal(strictWith(ON, v), false, 'off: ' + v);
  assert.equal(strictWith('{not json', '0'), false, 'the environment wins over a broken file too');
  for (const v of ['', '  ']) {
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
  assert.equal(r.out.split('\n')[0], STRICT_LINE);
  r = cli(home, 'off');
  assert.equal(r.status, 0, r.out);
  assert.equal(r.out.trim(), RECORDS_LINE);
  assert.deepEqual(readSetting(home), { keep: { a: 1 }, part8_strict: false });
  assert.deepEqual(fs.readdirSync(path.join(home, '.mindrian')).sort(), ['privacy.json', 'telemetry'], 'no temp file stays');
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

test('U7: "privacy status" gives the plain line with no room', () => {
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

// ---------------------------------------------------------------------------
// MA1: strict on, the switch module cannot load.
// ---------------------------------------------------------------------------

const DISP_RE = /part8-disposition(\.cjs)?$/;

// Run fn while a module name that matches re throws when it loads.
async function withLoadDouble(re, fn) {
  const orig = Module._load;
  Module._load = function (request) {
    if (re.test(String(request))) throw new Error('double: load');
    return orig.apply(this, arguments);
  };
  try {
    return await fn();
  } finally {
    Module._load = orig;
  }
}

test('MA1a: strict on, the switch module cannot load: the in-process route sends 0 requests; off, it sends', () => {
  const arm = (setting, call) => {
    const home = tempHome(setting);
    resetCaptured();
    return withHome(home, null, async () => {
      const brain = freshBrainClient();
      return withLoadDouble(DISP_RE, () => call(brain));
    });
  };
  const calls = [
    (b) => b.callTool('brain_ask', { question: EMAIL_Q }),
    (b) => b.ask(EMAIL_Q),
    (b) => b.callTool('normalize_framework_name', { raw: UNSURE }),
  ];
  return (async () => {
    for (const call of calls) {
      const res = await arm(ON, call);
      assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
      assert.equal(captured.length, 0, 'strict on: nothing is sent');
      await arm(undefined, call);
      assert.ok(captured.length >= 1, 'no setting: the call goes on');
    }
  })();
});

test('MA1b: strict on, the web check and the switch module cannot load: refused; off, it goes on', () => {
  const arm = (setting) => spawnGuard(WEB_HOOK, WEB_CALL, { home: tempHome(setting), pre: preload('/(part8-disposition|web-path-gate)(\\.cjs)?$/') });
  const on = arm(ON);
  assert.equal(on.status, 2, on.stderr.slice(0, 200));
  assert.match(on.stderr, /web_credential_check_unavailable/);
  assert.equal(arm('{not json').status, 2, 'a broken file is on');
  assert.equal(arm(undefined).status, 0);
  assert.equal(arm(OFF).status, 0);
});

test('MA1c: strict on, the reader search check and the switch module cannot load: refused; off, it goes on', () => {
  const arm = (setting) => {
    const home = tempHome(setting);
    const mhome = path.join(home, '.mindrian');
    const dir = path.join(mhome, 'persona-hats', 'reader-search');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, '20261223-120000-abcd.json'), '{}');
    return spawnGuard(READER_HOOK, WEB_CALL, { home: home, pre: preload('/(part8-disposition|persona-reader-screen)(\\.cjs)?$/'), env: { MINDRIAN_HOME: mhome } });
  };
  const on = arm(ON);
  assert.equal(on.status, 2, on.stderr.slice(0, 200));
  assert.match(on.stderr, /reader_search_screen_unavailable/);
  assert.equal(arm(undefined).status, 0);
});

test('MA1d: 1 file reads the setting, with Node built-ins only', () => {
  const src = fs.readFileSync(SETTING, 'utf8');
  const requires = (src.match(/require\((['"])[^'"]+\1\)/g) || []);
  assert.ok(requires.length > 0 && requires.every((r) => /require\('node:/.test(r)), requires.join(' '));
  for (const f of [DISP, BRAIN_CLIENT_PATH, HOOK, WEB_HOOK, READER_HOOK]) {
    const code = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*)/.test(l)).join('\n');
    assert.ok(!/env\.MINDRIAN_PART8_STRICT|'privacy\.json'/.test(code), path.basename(f) + ' holds its own copy of the rule');
  }
});

// ---------------------------------------------------------------------------
// MA2, MA3: a question that the check is only unsure about.
// ---------------------------------------------------------------------------

test('MA2: strict on, a direct Theo connector, an unsure call, brain-client cannot load: refused with 1 line', () => {
  const arm = (setting) => runHook(tempHome(setting), NORMALIZE, { raw: UNSURE },
    { pre: preload('/brain-client(\\.cjs)?$/'), env: { PART8_FORCE_BRAIN_AVAILABLE: '' } });
  assertRefused(arm(ON), / hook normalize_framework_name ambiguous unknown none refused$/, /\S/, 'MA2');
  const off = arm(undefined);
  assert.equal(off.status, 0);
  assert.equal(off.stderr, '');
});

test('MA3a: strict on, a plain unsure call sends 0 requests and writes 1 refused line', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const res = await freshBrainClient().callTool('normalize_framework_name', { raw: UNSURE });
    assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
    assert.equal(res.egress_class, 'unknown');
    assert.ok(!/Falcon|Merger|Acme/.test(JSON.stringify(res)), 'no payload byte in the refusal');
    assert.equal(captured.length, 0);
    const lines = readLines(home);
    assert.equal(lines.length, 1, JSON.stringify(lines));
    assert.match(lines[0], / calltool normalize_framework_name ambiguous unknown none refused$/);
  });
});

test('MA3b: no setting, a plain unsure call is sent with its disclosure and no line, as before', () => {
  const home = tempHome();
  return withHome(home, null, async () => {
    const res = await freshBrainClient().callTool('normalize_framework_name', { raw: UNSURE });
    assert.equal(captured.length, 1);
    assert.deepEqual(res.egress_disclosure, {
      verdict: 'ambiguous',
      egress_class: 'unknown',
      reason: 'neither proven move-set nor content hit',
      tool: 'normalize_framework_name',
      disposition: 'proceeded',
      ...(res.egress_disclosure.lexicon_scope ? { lexicon_scope: res.egress_disclosure.lexicon_scope } : {}),
    });
    assert.deepEqual(readLines(home), []);
  });
});

test('MA3c: the hook stops an unsure call on the plugin route too; with no setting it goes on with no line', () => {
  const tool = 'mcp__plugin_mos_mindrian-brain__normalize_framework_name';
  for (const avail of ['1', '0']) {
    const on = runHook(tempHome(ON), tool, { raw: UNSURE }, { env: { PART8_FORCE_BRAIN_AVAILABLE: avail } });
    assertRefused(on, / hook normalize_framework_name ambiguous unknown none refused$/, /was not sent/, 'MA3c');
    assert.ok(!/Falcon|Merger|Acme|"zones"/.test(on.stderr), 'a plain sentence with no payload byte');
  }
  const off = runHook(tempHome(), tool, { raw: UNSURE });
  assert.deepEqual([off.status, off.stdout, off.stderr, off.lines], [0, '', '', []]);
});

// ---------------------------------------------------------------------------
// MA6: the other in-process sites.
// ---------------------------------------------------------------------------

// 0 requests, and at least 1 line, every line refused and of this site.
function assertSiteRefused(home, site, label) {
  assert.equal(captured.length, 0, label + ': 0 requests, got ' + JSON.stringify(captured.map((c) => c.name)));
  const lines = readLines(home);
  assert.equal(lines.length, 1, label + ': 1 line, got ' + JSON.stringify(lines));
  assert.match(lines[0], new RegExp('Z ' + site + ' [a-z_]+ (block|ambiguous) [a-z0-9_]+ [a-z0-9_]+ refused$'), label);
}

test('MA6a: strict on, query() with an email sends 0 requests', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const res = await freshBrainClient().query('MATCH (f:Framework) WHERE f.owner = "jane.doe@example.com" RETURN f.name');
    assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
    assertSiteRefused(home, 'query', 'MA6a');
  });
});

test('MA6b: strict on, hatAwareRecommend() with an email or with an empty problem type (unsure) sends 0 requests', async () => {
  for (const problem of [EMAIL_Q, '']) {
    const home = tempHome(ON);
    resetCaptured();
    await withHome(home, null, async () => {
      const room = fs.mkdtempSync(path.join(TMP_ROOT, 'hat-room-'));
      assert.equal(await freshBrainClient().hatAwareRecommend(room, problem), null);
      assertSiteRefused(home, 'hat', 'MA6b ' + problem);
    });
  }
});

test('MA6c: strict on, suggestValidationSteps() with an email sends 0 requests', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const res = await freshBrainClient().suggestValidationSteps({ domain: 'jane.doe@example.com', problem: EMAIL_Q });
    assert.equal(res, null);
    assertSiteRefused(home, 'validation', 'MA6c');
  });
});

function packetWith(summary) {
  return {
    packet_version: '1.0', job: 'suggest_next_move', room_stage: 'unknown', origin: 'navigation_api', privacy_mode: 'local_summary_only',
    active_context: { jtbd: null, operator: 'JUST_TALK', focus_node: { id: 'decision:focus', type: 'decision', summary: summary } },
    local_graph_summary: { nearest_claims: [], nearest_assumptions: [], contradictions: [], unsupported_claims: [], recent_changes: [], banked_opportunities: { count: 0, items: [] } },
    constraints: { privacy: 'no_raw_artifact_text', max_tokens: 1200 },
  };
}

test('MA6d: strict on, sendPacket() with an email sends 0 requests', () => {
  const home = tempHome(ON);
  return withHome(home, null, async () => {
    const res = await freshBrainClient().sendPacket(packetWith('jane.doe@example.com'));
    assert.deepEqual(res, { advice: null, reason: 'egress_blocked' });
    assertSiteRefused(home, 'packet', 'MA6d');
  });
});

test('MA6e: strict on, sendPacket() with an unsure packet sends 0 requests; with no setting it is sent with no line', async () => {
  const packet = Object.assign(packetWith('short'), { job: 'select_methodology' });
  const v = require(GUARD).classify(packet, { toolName: 'brain_packet' });
  assert.equal(v.verdict, 'ambiguous', 'MA6e precondition: ' + JSON.stringify(v));
  let home = tempHome(ON);
  await withHome(home, null, async () => {
    const res = await freshBrainClient().sendPacket(packet);
    assert.deepEqual(res, { advice: null, reason: 'egress_blocked' });
    assertSiteRefused(home, 'packet', 'MA6e');
  });
  home = tempHome();
  await withHome(home, null, async () => {
    let sent = 0;
    await freshBrainClient().sendPacket(packet, { __transport: async () => { sent += 1; return null; } });
    assert.equal(sent, 1);
    assert.deepEqual(readLines(home), []);
  });
});

// ---------------------------------------------------------------------------
// MA4: 1 user text. MA5: each change leaves a trace.
// ---------------------------------------------------------------------------

test('MA4: the setup text, its mirror and the chat text are the same and state the limits', () => {
  const text = require(path.join(ROOT, 'lib', 'mcp', 'privacy-switch.cjs')).EXPLAIN.join(' ');
  for (const f of ['commands/setup.md', 'skills/setup/SKILL.md']) {
    assert.ok(fs.readFileSync(path.join(ROOT, f), 'utf8').includes('"' + text + '"'), f + ' holds the same text');
  }
  assert.ok(text.includes('The check looks for patterns. It does not catch every private detail: a name or a grade can pass.'));
  assert.match(text, /home folder of this computer account/);
  assert.match(text, /In Claude Code the check also sees a Theo connector that you added/);
  assert.match(text, /In Claude Desktop chat it covers only questions that go through MindrianOS/);
  assert.match(text, /unsure about is also stopped/);
  assert.match(text, /time limit[^.]*can still go out/);
  assert.ok(!/every session on this computer|can still go out, with a note/.test(text));
  assert.ok(!/[\u2013\u2014]|Part 8|egress|\bbelt\b|disposition|\bguard\b|\bhook\b/i.test(text), 'plain words');
  const log = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
  const entry = log.slice(log.indexOf('You can now stop flagged questions'), log.indexOf('## [2.0.0-beta.121]'));
  for (const re of [/unsure about is also stopped/, /connector that you added/, /go through MindrianOS/, /time limit/, /home folder of this computer account/, /a name or a grade can pass/]) {
    assert.match(entry, re);
  }
});

const CHANGES_REL = path.join('.mindrian', 'telemetry', 'privacy-changes.log');
function changeLines(home) {
  try { return fs.readFileSync(path.join(home, CHANGES_REL), 'utf8').split('\n').filter(Boolean); } catch (_e) { return []; }
}
const WHEN = '\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2} UTC';

test('MA5a: each change writes 1 line, and the status and the doctor show the last change', () => {
  const home = tempHome();
  assert.ok(!/Last change/.test(cli(home, 'status').out), 'no change yet');
  cli(home, 'on');
  cli(home, 'on');
  let lines = changeLines(home);
  assert.equal(lines.length, 1, 'the same choice again is not a change: ' + JSON.stringify(lines));
  assert.match(lines[0], new RegExp('^' + ISO + ' on setup_command$'));
  cli(home, 'off');
  lines = changeLines(home);
  assert.equal(lines.length, 2);
  assert.match(lines[1], / off setup_command$/);
  const re = new RegExp('Last change: turned off, ' + WHEN + ', with the setup command\\.');
  assert.match(cli(home, 'status').out, re);
  const d = withHome(home, null, () => require(DOCTOR_MODULE).check({}));
  assert.equal(d.status, 'ok');
  assert.ok(d.detail.startsWith(RECORDS_LINE + '. '), d.detail);
  assert.match(d.detail, re);
});

test('MA5b: a change in chat names the surface, and the chat status shows it', () => {
  const home = tempHome();
  return withHome(home, null, async () => {
    const out = JSON.parse(await setup('S1', 'privacy on'));
    assert.deepEqual(changeLines(home), [], 'a card is not a change');
    await answerGate('S1', out.gate_id, ['turn_on'], 'approve');
    const lines = changeLines(home);
    assert.equal(lines.length, 1);
    assert.match(lines[0], / on cli$/);
    const st = JSON.parse(await setup('S1', 'privacy status'));
    assert.match(st.last_change, new RegExp('^Last change: turned on, ' + WHEN + ', in chat in Claude Code\\.$'));
  });
});

test('MA5c: a file that was changed another way is said so; a log that cannot be written does not stop the choice', () => {
  const home = tempHome();
  cli(home, 'on');
  writeSetting(home, OFF);
  assert.match(cli(home, 'status').out, /The saved choice was changed in another way after that\./);
  const bad = tempHome();
  fs.mkdirSync(path.join(bad, CHANGES_REL), { recursive: true });
  const r = cli(bad, 'on');
  assert.equal(r.status, 0, r.out);
  assert.deepEqual(readSetting(bad), { part8_strict: true });
  assert.match(r.out, /could not be added to the list of changes/);
});

// ---------------------------------------------------------------------------
// MI: the minor findings that are fixed.
// ---------------------------------------------------------------------------

test('MI1: a broken link at the setting path, or at its folder, counts as on', () => {
  let home = tempHome();
  fs.mkdirSync(path.join(home, '.mindrian'), { recursive: true });
  fs.symlinkSync(path.join(home, 'not-there.json'), path.join(home, PRIVACY_REL));
  assert.equal(withHome(home, null, () => require(DISP).strictMode()), true);
  assert.equal(withHome(home, null, () => require(SETTING).state().source), 'broken_file');
  home = tempHome();
  fs.symlinkSync(path.join(home, 'not-there'), path.join(home, '.mindrian'));
  assert.equal(withHome(home, null, () => require(DISP).strictMode()), true, 'the folder');
  home = tempHome();
  fs.mkdirSync(path.join(home, '.mindrian'), { recursive: true });
  assert.equal(withHome(home, null, () => require(DISP).strictMode()), false, 'a folder with no file is off');
});

test('MI2: an environment value that is not known counts as on, and the status and the doctor say so', () => {
  const home = tempHome(OFF);
  const r = cli(home, 'status', { MINDRIAN_PART8_STRICT: 'enabled' });
  assert.equal(r.out.split('\n')[0], STRICT_LINE);
  assert.match(r.out, /MINDRIAN_PART8_STRICT has a value that MindrianOS does not know/);
  const d = withHome(home, 'enabled', () => require(DOCTOR_MODULE).check({}));
  assert.equal(d.status, 'warn');
  assert.match(d.action_lines[0], /does not know/);
});

test('MI3: strict on, a redirect answer writes 1 refused line and is not sent again', async () => {
  const cap = require('./helpers/brain-capture-server.cjs');
  const scope = require('./fixtures/412/scope-fixtures.cjs');
  const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
  const HATT = require('./fixtures/412/health-attested.json');
  const http = require('node:http');
  const seen = [];
  const target = http.createServer((req, res) => { seen.push(req.url); req.resume(); res.writeHead(200); res.end('{}'); });
  await new Promise((r) => target.listen(0, '127.0.0.1', r));
  const home = tempHome(ON);
  const guard = require(GUARD);
  try {
    await withHome(home, null, async () => {
      const brain = freshBrainClient();
      scope.channel(guard, TMP_ROOT, true);
      process.env.CLAUDE_ACTIVE_ROOM = makeRoom(ROOMS_HOME, { state: stateWith(['domain: unknown']) });
      process.env.MINDRIAN_BRAIN_RETRY_BASE_MS = '1';
      cap.setToolReplies({
        theo_health: { status: 200, body: 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(HATT) }] } }) + '\n' },
        recommend_chain: { status: 307, headers: { Location: 'http://127.0.0.1:' + target.address().port + '/mcp' }, body: '' },
      });
      brain._resetDestinationForTest({ hostedOrigin: captureUrl });
      const res = await brain.recommendChain('IllDefined', 6, { jobScope: { job_id: 'design-solution', job_source: 'chat' } });
      assert.equal(captured.filter((c) => c.name === 'recommend_chain').length, 1, 'the 1 call that got the redirect, and no other');
      assert.equal(seen.length, 0, 'the redirect target gets 0 requests');
      assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
      assert.equal(res.egress_class, 'scoped_redirect');
      const lines = readLines(home).filter((l) => / scoped_redirect /.test(l));
      assert.equal(lines.length, 1, JSON.stringify(lines));
      assert.match(lines[0], / calltool recommend_chain block scoped_redirect none refused$/);
    });
  } finally {
    scope.channelReset(guard);
    delete process.env.CLAUDE_ACTIVE_ROOM;
    delete process.env.MINDRIAN_BRAIN_RETRY_BASE_MS;
    cap.setToolReplies(null);
    await new Promise((r) => target.close(r));
  }
});

test('MI4: an empty HOME counts as on and never reads or writes the working folder', () => {
  const cwd = tempHome(OFF);
  const run = (word) => spawnSync(process.execPath, [SETTING, word], { cwd: cwd, env: childEnv('', {}), encoding: 'utf8', timeout: 30000 });
  assert.equal(run('status').stdout.split('\n')[0], STRICT_LINE);
  assert.equal(run('on').status, 1, 'nothing can be saved');
  assert.deepEqual(readSetting(cwd), { part8_strict: false });
  assert.deepEqual(fs.readdirSync(path.join(cwd, '.mindrian')), ['privacy.json']);
});

test('MI6: a refusal caused by strict mode names how to turn it off', () => {
  const note = /\/mos:setup privacy/;
  assert.match(runHook(tempHome(ON), ASK, { question: EMAIL_Q }).stderr, note, 'the hook, flagged');
  assert.match(runHook(tempHome(ON), NORMALIZE, { raw: UNSURE }).stderr, note, 'the hook, unsure');
  assert.match(spawnGuard(WEB_HOOK, WEB_CALL, { home: tempHome(ON), pre: preload('/web-path-gate(\\.cjs)?$/') }).stderr, note, 'the web check');
  const write = runHook(tempHome(ON), 'mcp__plugin_mos_mindrian-brain__brain_write', { cypher: 'CREATE (n:X)' });
  assert.ok(!note.test(write.stderr), 'a write is refused in both modes, so the note would be false');
  return withHome(tempHome(ON), null, async () => {
    const brain = freshBrainClient();
    const refusals = require(path.join(ROOT, 'lib', 'core', 'refusal-messaging.cjs'));
    for (const res of [await brain.ask(EMAIL_Q), await brain.callTool('brain_ask', { question: EMAIL_Q }), await brain.callTool('normalize_framework_name', { raw: UNSURE })]) {
      assert.match(String(res.strict_note), note, JSON.stringify(res));
    }
    assert.match(refusals.refusalResponse('egress_blocked', { tool: 'brain_ask', egress_class: 'unknown', strict_mode: true }).reason, note);
    assert.ok(!note.test(refusals.refusalResponse('egress_blocked', { tool: 'brain_ask', egress_class: 'unknown' }).reason));
  });
});

test('MI7: the chat status reports a broken file, and only the 4 exact words reach the switch', () => {
  const home = tempHome('{not json');
  return withHome(home, null, async () => {
    const out = JSON.parse(await setup('S3', 'privacy status'));
    assert.equal(out.line, STRICT_LINE);
    assert.match(out.note, /cannot be read/);
    for (const other of ['privacy-policy generator for my venture', 'privacy maybe', 'privacy on my site']) {
      assert.match(await setup('S1', other), /NOT EXECUTED/, other);
    }
  });
});
