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
