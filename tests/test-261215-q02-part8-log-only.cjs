#!/usr/bin/env node
'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Quick 261215-q02: the Part 8 guard blocks nothing (owner ruling 2026-12-15,
 * "do not block anything"). The guard still runs classify(). It keeps the
 * verdict in the audit record and in a disclosure line. It never refuses a
 * call, with 1 carve-out: a Brain write (class write_blocked) keeps its
 * refusal (owner ruling 2026-11-08, "the Brain stores nothing").
 *
 * Legs H1 to H10: the PreToolUse hook (spawned as a child, HOME in a temp
 * folder, no bound room, no session id).
 * Legs C1 to C10: the in-process belts in lib/core/brain-client.cjs, against
 * the local capture server only. No leg reaches the real Theo.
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
const DISP = path.join(ROOT, 'lib', 'core', 'part8-disposition.cjs');
const GUARD = path.join(ROOT, 'lib', 'core', 'part8-egress-guard.cjs');
const BRAIN_CLIENT_PATH = path.join(ROOT, 'lib', 'core', 'brain-client.cjs');
const LOG_REL = path.join('.mindrian', 'telemetry', 'part8-egress-disclosure.log');

const EMAIL_Q = 'Ask jane.doe@example.com about the pilot';
const JOB_PAYLOAD = { question: 'How do I run a jobs to be done interview', job: { job_id: 'j1' } };
const ISO = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z';

// No room, no session: the leg must not depend on the machine it runs on.
for (const k of ['CLAUDE_ACTIVE_ROOM', 'MINDRIAN_ROOM', 'CLAUDE_CODE_SESSION_ID']) delete process.env[k];
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';

function tempHome() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'q02-home-'));
}

function readLines(home) {
  try {
    return fs.readFileSync(path.join(home, LOG_REL), 'utf8').split('\n').filter(Boolean);
  } catch (_e) {
    return [];
  }
}

function hookEnv(home, extra) {
  const env = Object.assign({}, process.env, { HOME: home, MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9' }, extra || {});
  for (const k of ['CLAUDE_ACTIVE_ROOM', 'MINDRIAN_ROOM', 'CLAUDE_CODE_SESSION_ID']) delete env[k];
  return env;
}

function runHook(toolName, toolInput, extraEnv) {
  const home = tempHome();
  const res = spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ tool_name: toolName, tool_input: toolInput }),
    env: hookEnv(home, Object.assign({ PART8_FORCE_BRAIN_AVAILABLE: '1' }, extraEnv || {})),
    encoding: 'utf8',
    timeout: 30000,
  });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '', lines: readLines(home) };
}

function assertProceeded(r, expectedLineRe, label) {
  assert.equal(r.status, 0, label + ': hook status (stderr: ' + r.stderr.slice(0, 200) + ')');
  assert.equal(r.stdout, '', label + ': stdout is empty');
  assert.ok(!/Canon Part 8/.test(r.stderr), label + ': stderr holds no Canon Part 8 card');
  assert.ok(!/zones/.test(r.stderr), label + ': stderr holds no F.1 card');
  assert.equal(r.lines.length, 1, label + ': exactly 1 disclosure line, got ' + JSON.stringify(r.lines));
  assert.match(r.lines[0], expectedLineRe, label + ': line shape');
}

function freshGuard() {
  delete require.cache[GUARD];
  return require(GUARD);
}

// ---------------------------------------------------------------------------
// Hook legs H1 to H10.
// ---------------------------------------------------------------------------

test('H1: theo normalize_framework_name {raw: Reverse Salient} proceeds and logs 1 line', () => {
  const r = runHook('mcp__theo__normalize_framework_name', { raw: 'Reverse Salient' });
  assertProceeded(r, new RegExp('^' + ISO + ' hook normalize_framework_name ambiguous unknown none proceeded$'), 'H1');
});

test('H2: theo normalize_framework_name {raw: Blended Finance} proceeds and logs 1 line', () => {
  const r = runHook('mcp__theo__normalize_framework_name', { raw: 'Blended Finance' });
  assertProceeded(r, new RegExp('^' + ISO + ' hook normalize_framework_name ambiguous unknown none proceeded$'), 'H2');
});

test('H3: theo-context normalize_framework_name {framework} proceeds and logs 1 line each', () => {
  for (const name of ['Reverse Salient', 'Nested Hierarchies']) {
    const r = runHook('mcp__theo-context__normalize_framework_name', { framework: name });
    assertProceeded(r, new RegExp('^' + ISO + ' hook normalize_framework_name ambiguous unknown none proceeded$'), 'H3 ' + name);
  }
});

test('H4: a job key on brain_ask proceeds on the plugin scope and on theo', () => {
  const guard = freshGuard();
  for (const tool of ['mcp__plugin_mos_mindrian-brain__brain_ask', 'mcp__theo__brain_ask']) {
    const v = guard.classify(JOB_PAYLOAD, { toolName: tool });
    assert.equal(v.verdict, 'block', 'H4 precondition verdict on ' + tool);
    assert.equal(v.class, 'schema_invalid', 'H4 precondition class on ' + tool);
    const r = runHook(tool, JOB_PAYLOAD);
    assertProceeded(r, new RegExp('^' + ISO + ' hook brain_ask block schema_invalid [a-z0-9_]+ proceeded$'), 'H4 ' + tool);
  }
});

test('H5: the email canary proceeds on every matched scope; no line holds a payload byte', () => {
  const tools = [
    'mcp__plugin_mos_mindrian-brain__brain_ask',
    'mcp__mindrian-brain__brain_ask',
    'mcp__theo__brain_ask',
    'mcp__claude_ai_Theo__brain_ask',
    'mcp__pws-brain-mcp__brain_ask',
    'mcp__plugin_mos_pws-brain-mcp__brain_ask',
    'mcp__someserver__brain_ask',
  ];
  const cases = tools.map(function (t) { return [t, { question: EMAIL_Q }, 'brain_ask']; });
  cases.push(['mcp__theo-context__normalize_framework_name', { framework: 'jane.doe@example.com' }, 'normalize_framework_name']);
  for (const [tool, input, base] of cases) {
    const r = runHook(tool, input);
    assertProceeded(r, new RegExp('^' + ISO + ' hook ' + base + ' [a-z_]+ [a-z0-9_]+ [a-z0-9_]+ proceeded$'), 'H5 ' + tool);
    assert.ok(!/jane|example|@/.test(r.lines[0]), 'H5 ' + tool + ': the line holds no payload byte');
  }
});

test('H6: H1 with the Brain forced unavailable still exits 0', () => {
  const r = runHook('mcp__theo__normalize_framework_name', { raw: 'Reverse Salient' }, { PART8_FORCE_BRAIN_AVAILABLE: '0' });
  assert.equal(r.status, 0);
  assert.ok(!/Canon Part 8/.test(r.stderr));
});

test('H7: classify() is unchanged: the email canary on theo is still block content_set', () => {
  const v = freshGuard().classify({ question: EMAIL_Q }, { toolName: 'mcp__theo__brain_ask' });
  assert.equal(v.verdict, 'block');
  assert.equal(v.class, 'content_set');
});

test('H8: RUNTIME_BLOCKS is false, and 1 text change restores the refusals', () => {
  delete require.cache[DISP];
  const disp = require(DISP);
  assert.equal(disp.RUNTIME_BLOCKS, false);
  const src = fs.readFileSync(DISP, 'utf8');
  assert.ok(src.includes('RUNTIME_BLOCKS = false'), 'the switch text is present');
  const home = tempHome();
  const prevHome = process.env.HOME;
  process.env.HOME = home;
  try {
    const m = new Module(DISP, null);
    m.filename = DISP;
    m.paths = Module._nodeModulePaths(path.dirname(DISP));
    m._compile(src.replace('RUNTIME_BLOCKS = false', 'RUNTIME_BLOCKS = true'), DISP);
    assert.equal(m.exports.RUNTIME_BLOCKS, true);
    const out = m.exports.decide({ tool: 'mcp__theo__brain_ask', egress_class: 'content_set' }, { site: 'hook', verdict: 'block' });
    assert.equal(out.refuse, true);
    assert.equal(out.disclosure, null);
    assert.equal(readLines(home).length, 0, 'the reversed switch writes no line');
    // The shipped module (false) proceeds and writes 1 line.
    const live = disp.decide({ tool: 'mcp__theo__brain_ask', egress_class: 'content_set' }, { site: 'hook', verdict: 'block' });
    assert.equal(live.refuse, false);
    assert.equal(live.disclosure.disposition, 'proceeded');
    assert.equal(readLines(home).length, 1);
  } finally {
    process.env.HOME = prevHome;
  }
});

test('H9: block() holds the only non-comment process.exit(2) in the hook', () => {
  const lines = fs.readFileSync(HOOK, 'utf8').split('\n')
    .filter(function (l) { return !/^\s*(\/\/|\*)/.test(l); })
    .filter(function (l) { return l.indexOf('process.exit(2)') !== -1; });
  assert.equal(lines.length, 1, JSON.stringify(lines));
});

test('H10: brain_write keeps its refusal (owner ruling 2026-11-08) and logs 1 refused line', () => {
  const r = runHook('mcp__plugin_mos_mindrian-brain__brain_write', { cypher: 'CREATE (n:X)' });
  assert.equal(r.status, 2, 'brain_write still exits 2');
  assert.match(r.stderr, /write_blocked/);
  assert.equal(r.lines.length, 1, JSON.stringify(r.lines));
  assert.match(r.lines[0], new RegExp('^' + ISO + ' hook brain_write block write_blocked none refused$'));
});


test('H11: no hooks.json entry carries onFailure block (a guard timeout or crash never blocks a call)', () => {
  // Orchestrator revision of D3 (quick 261215-q02, owner ruling 2026-12-15):
  // a host timeout or crash of a guard hook must not refuse the call. The
  // timeouts stay; the guard's own verdict logic is unchanged.
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'hooks', 'hooks.json'), 'utf8'));
  const blockers = [];
  for (const [event, groups] of Object.entries(doc.hooks || {})) {
    for (const g of groups || []) {
      for (const h of g.hooks || []) {
        if (h && h.onFailure === 'block') blockers.push(event + ' ' + String(h.command || '').slice(-50));
      }
    }
  }
  assert.deepEqual(blockers, [], 'entries with onFailure block: ' + JSON.stringify(blockers));
});
// ---------------------------------------------------------------------------
// In-process legs C1 to C10 (lib/core/brain-client.cjs).
// ---------------------------------------------------------------------------

let captureServer;
let captureUrl;
let cHome;

function freshBrainClient(url) {
  process.env.MINDRIAN_BRAIN_URL = url;
  process.env.MINDRIAN_BRAIN_KEY = 'test-key-not-real';
  delete require.cache[BRAIN_CLIENT_PATH];
  return require(BRAIN_CLIENT_PATH);
}

function calls(name) {
  return captured.filter(function (c) { return !name || c.name === name; });
}

before(async () => {
  const started = await startCaptureServer();
  captureServer = started.server;
  captureUrl = started.url;
  cHome = tempHome();
});

after(async () => {
  await stopCaptureServer(captureServer);
});

beforeEach(() => {
  resetCaptured();
});

function withHome(fn) {
  return async () => {
    const prev = process.env.HOME;
    process.env.HOME = cHome;
    try {
      await fn();
    } finally {
      process.env.HOME = prev;
    }
  };
}

test('C1: callTool brain_ask with the email canary is sent and carries egress_disclosure', withHome(async () => {
  const v = freshGuard().classify({ question: EMAIL_Q }, { toolName: 'brain_ask', wire: true });
  assert.equal(v.verdict, 'block', 'C1 precondition');
  const brain = freshBrainClient(captureUrl);
  const res = await brain.callTool('brain_ask', { question: EMAIL_Q });
  assert.equal(calls('brain_ask').length, 1, 'C1: 1 tools/call');
  assert.ok(res && typeof res === 'object', 'C1: a result');
  assert.notEqual(res.error, 'egress_blocked');
  assert.ok(res.egress_disclosure, 'C1: disclosure attached');
  assert.equal(res.egress_disclosure.verdict, 'block');
  assert.equal(res.egress_disclosure.egress_class, 'content_set');
  assert.equal(res.egress_disclosure.disposition, 'proceeded');
  assert.ok(!/jane|@/.test(JSON.stringify(res.egress_disclosure)), 'C1: no payload byte in the disclosure');
}));

test('C2: callTool brain_ask with a job key is sent; disclosure class schema_invalid', withHome(async () => {
  const v = freshGuard().classify(JOB_PAYLOAD, { toolName: 'brain_ask', wire: true });
  assert.equal(v.verdict, 'block', 'C2 precondition');
  const brain = freshBrainClient(captureUrl);
  const res = await brain.callTool('brain_ask', JOB_PAYLOAD);
  assert.equal(calls('brain_ask').length, 1);
  assert.equal(res.egress_disclosure.egress_class, 'schema_invalid');
  assert.equal(res.egress_disclosure.disposition, 'proceeded');
}));

test('C3: ask() with the email canary reaches the wire', withHome(async () => {
  const v = freshGuard().theoVerdict({ question: EMAIL_Q }, { toolName: 'brain_ask' });
  assert.notEqual(v.verdict, 'allow', 'C3 precondition');
  const brain = freshBrainClient(captureUrl);
  const res = await brain.ask(EMAIL_Q);
  assert.ok(calls().length >= 1, 'C3: at least 1 tools/call');
  assert.ok(!(res && res.error === 'egress_blocked'), 'C3: not an egress_blocked sentinel');
}));

test('C4: askOp framework_lookup with an email is sent with {op, params}', withHome(async () => {
  const v = freshGuard().classify({ op: 'framework_lookup', params: { name: 'jane.doe@example.com' } }, { toolName: 'brain_ask', wire: true });
  assert.equal(v.verdict, 'block', 'C4 precondition');
  const brain = freshBrainClient(captureUrl);
  await brain.askOp('framework_lookup', { name: 'jane.doe@example.com' });
  const sent = calls('brain_ask');
  assert.equal(sent.length, 1);
  assert.deepEqual(Object.keys(sent[0].arguments).sort(), ['op', 'params']);
}));

test('C5: query() with an email in the cypher is sent as brain_query', withHome(async () => {
  const cy = 'MATCH (n) WHERE n.email = "jane.doe@example.com" RETURN n';
  const v = freshGuard().classify({ cypher: cy }, { toolName: 'brain_query' });
  assert.equal(v.verdict, 'block', 'C5 precondition');
  const brain = freshBrainClient(captureUrl);
  await brain.query(cy);
  assert.equal(calls('brain_query').length, 1);
}));

test('C6: search() with an email is sent as brain_search', withHome(async () => {
  const v = freshGuard().theoVerdict({ query: 'jane.doe@example.com pilot' }, { toolName: 'brain_search' });
  assert.notEqual(v.verdict, 'allow', 'C6 precondition');
  const brain = freshBrainClient(captureUrl);
  await brain.search('jane.doe@example.com pilot');
  assert.equal(calls('brain_search').length, 1);
}));

test('C7: non-guard refusals are unchanged (transport null, shape_invalid)', withHome(async () => {
  let brain = freshBrainClient('http://127.0.0.1:9');
  const r1 = await brain.callTool('brain_stats', {});
  assert.equal(r1, null, 'C7: the transport-null contract');
  brain = freshBrainClient(captureUrl);
  const r2 = await brain.ask('What is JTBD', { shape: { bogus: 1 } });
  assert.equal(r2 && r2.error, 'shape_invalid');
  assert.equal(calls().length, 0, 'C7: shape_invalid sends nothing');
}));

test('C8: the disclosure log has calltool and ask_gate lines; no line holds a payload byte', withHome(async () => {
  const lines = readLines(cHome);
  assert.ok(lines.some(function (l) { return / calltool /.test(l); }), 'C8: a calltool line');
  assert.ok(lines.some(function (l) { return / ask_gate /.test(l); }), 'C8: an ask_gate line');
  assert.ok(lines.every(function (l) { return !/jane|example|@/.test(l); }), 'C8: no payload byte');
}));

test('C9: suggestValidationSteps with an email domain no longer stops before the wire', withHome(async () => {
  const v = freshGuard().classify({ question: 'jane.doe@example.com' }, { toolName: 'brain_ask' });
  assert.notEqual(v.verdict, 'allow', 'C9 precondition');
  const before = readLines(cHome).filter(function (l) { return / validation /.test(l); }).length;
  const brain = freshBrainClient(captureUrl);
  await brain.suggestValidationSteps({ domain: 'jane.doe@example.com', problem: 'pilot study' });
  const after = readLines(cHome).filter(function (l) { return / validation /.test(l); }).length;
  assert.ok(calls().length >= 1, 'C9: at least 1 tools/call');
  assert.ok(after > before, 'C9: a validation disclosure line');
}));

test('C10: callTool brain_write keeps its refusal (owner ruling 2026-11-08), 0 tools/call', withHome(async () => {
  const brain = freshBrainClient(captureUrl);
  const res = await brain.callTool('brain_write', { cypher: 'CREATE (n:X)' });
  assert.equal(res && res.error, 'egress_blocked');
  assert.equal(res.egress_class, 'write_blocked');
  assert.equal(calls().length, 0);
}));

// C11 (orchestrator decision, 2026-12-15, implements D1): a brain_write whose
// payload trips CONTENT-SET first (an email in the cypher) must refuse too.
// classify() names it content_set, not write_blocked; callTool must still
// refuse it with 0 requests, the same rule as the hook block().
test('C11: callTool brain_write with an email in the cypher refuses write_blocked, 0 requests', withHome(async () => {
  const brain = freshBrainClient(captureUrl);
  const res = await brain.callTool('brain_write', { cypher: 'CANARY7F3A2B dana@acme.io' });
  assert.equal(res && res.error, 'egress_blocked', JSON.stringify(res));
  assert.equal(res.egress_class, 'write_blocked', JSON.stringify(res));
  assert.equal(calls().length, 0, JSON.stringify(captured));
  assert.equal(JSON.stringify(res).indexOf('dana'), -1, 'the refusal must not echo the payload');
}));

// ---------------------------------------------------------------------------
// Orchestrator addition (quick 261215-q02): the deadline, outage and crash
// paths of the web-credential guard and the persona reader search guard are
// log-only. A real credential hit still blocks.
// ---------------------------------------------------------------------------
const WEB_HOOK = path.join(ROOT, 'scripts', 'web-credential-guard-hook.cjs');
const READER_HOOK = path.join(ROOT, 'scripts', 'persona-reader-search-guard-hook.cjs');

function spawnGuard(script, payload, extraEnv, preArgs) {
  const home = tempHome();
  const res = spawnSync(process.execPath, (preArgs || []).concat([script]), {
    input: JSON.stringify(payload),
    env: hookEnv(home, extraEnv || {}),
    encoding: 'utf8',
    timeout: 30000,
  });
  return { status: res.status, stderr: res.stderr || '', lines: readLines(home), home: home };
}

function throwingPreload(pattern) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'q02-pre-'));
  const file = path.join(dir, 'throw.cjs');
  fs.writeFileSync(file, [
    "const M = require('node:module');",
    'const orig = M._load;',
    'M._load = function (request) {',
    '  if (' + pattern + '.test(String(request))) throw new Error(\'double: load\');',
    '  return orig.apply(this, arguments);',
    '};',
    '',
  ].join('\n'));
  return file;
}

test('W1: a forced deadline of the web-credential guard exits 0 and logs 1 line', () => {
  const r = spawnGuard(WEB_HOOK, { tool_name: 'WebSearch', tool_input: { query: 'graph databases' } },
    { MOS_HOOK_DEADLINE_TEST_STALL_MS: '10000', MOS_HOOK_DEADLINE_TEST_MS: '1500' });
  assert.equal(r.status, 0, 'stderr: ' + r.stderr.slice(0, 200));
  assert.ok(!/Canon Part 8/.test(r.stderr));
  assert.equal(r.lines.length, 1, JSON.stringify(r.lines));
  assert.match(r.lines[0], new RegExp('^' + ISO + ' web_hook websearch outage web_credential_check_deadline none proceeded$'));
});

test('W2: an outage of the web-credential guard (gate cannot load) exits 0 and logs 1 line', () => {
  const pre = throwingPreload('/web-path-gate(\\.cjs)?$/');
  const r = spawnGuard(WEB_HOOK, { tool_name: 'WebSearch', tool_input: { query: 'graph databases' } }, {}, ['--require', pre]);
  assert.equal(r.status, 0, 'stderr: ' + r.stderr.slice(0, 200));
  assert.ok(!/Canon Part 8/.test(r.stderr));
  assert.ok(r.lines.some(function (l) { return / web_hook websearch outage web_credential_check_unavailable none proceeded$/.test(l); }), JSON.stringify(r.lines));
});

test('W3: a real credential hit still blocks (unchanged)', () => {
  const key = ['sk', 'ant', 'api03', 'Zq8Lm2Vx9Rt4Wc7Bn5Yd1Hf3'].join('-');
  const r = spawnGuard(WEB_HOOK, { tool_name: 'WebSearch', tool_input: { query: 'topic ' + key } }, {});
  assert.equal(r.status, 2);
  assert.match(r.stderr, /credential_shaped/);
  assert.equal(r.lines.length, 0);
});

// W5 (orchestrator decision 2026-12-15, the WH3 finding): a real credential
// must refuse even when the slow child step misses its deadline. The forced
// stall makes the --inner child miss the 1500 ms deadline; the credential scan
// must already have run in the parent, so the hook exits 2 credential_shaped
// and writes no disclosure line.
test('W5: a real credential under a forced deadline still refuses (exit 2, credential_shaped)', () => {
  const key = ['sk', 'ant', 'api03', 'Zq8Lm2Vx9Rt4Wc7Bn5Yd1Hf3'].join('-');
  const r = spawnGuard(WEB_HOOK, { tool_name: 'mcp__tavily-mcp__tavily-search', tool_input: { query: 'topic', options: { nested: [{ deep: 'x ' + key }] } } },
    { MOS_HOOK_DEADLINE_TEST_STALL_MS: '10000', MOS_HOOK_DEADLINE_TEST_MS: '1500' });
  assert.equal(r.status, 2, 'stderr: ' + r.stderr.slice(0, 200));
  assert.match(r.stderr, /credential_shaped/);
  assert.equal(r.stderr.indexOf('Zq8Lm2Vx'), -1, 'the refusal must not echo key bytes');
  assert.equal(r.lines.length, 0, JSON.stringify(r.lines));
});

test('W4: an outage of the persona reader search guard (screen cannot load, run open) exits 0 and logs 1 line', () => {
  const pre = throwingPreload('/persona-reader-screen(\\.cjs)?$/');
  const home = tempHome();
  const mhome = path.join(home, '.mindrian');
  const dir = path.join(mhome, 'persona-hats', 'reader-search');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '20261215-120000-abcd.json'), '{}');
  const res = spawnSync(process.execPath, ['--require', pre, READER_HOOK], {
    input: JSON.stringify({ tool_name: 'WebSearch', tool_input: { query: 'graph databases' } }),
    env: hookEnv(home, { MINDRIAN_HOME: mhome }),
    encoding: 'utf8',
    timeout: 30000,
  });
  const lines = readLines(home);
  assert.equal(res.status, 0, 'stderr: ' + String(res.stderr).slice(0, 200));
  assert.ok(!/Canon Part 8/.test(String(res.stderr)));
  assert.equal(lines.length, 1, JSON.stringify(lines));
  assert.match(lines[0], new RegExp('^' + ISO + ' reader_hook websearch outage reader_search_screen_unavailable none proceeded$'));
});

test('H12: brain_write keeps its refusal on the deadline path too (owner ruling 2026-11-08)', () => {
  const r = runHook('mcp__plugin_mos_mindrian-brain__brain_write', { cypher: 'CREATE (n:X)' },
    { MOS_HOOK_DEADLINE_TEST_STALL_MS: '10000', MOS_HOOK_DEADLINE_TEST_MS: '1500' });
  assert.equal(r.status, 2, 'a stalled brain_write check still refuses');
  assert.equal(r.lines.length, 1, JSON.stringify(r.lines));
  assert.match(r.lines[0], / hook brain_write outage write_blocked none refused$/);
});
