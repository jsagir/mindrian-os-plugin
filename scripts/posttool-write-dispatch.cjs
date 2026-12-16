#!/usr/bin/env node
'use strict';
/*
 * Phase 414 M2 (design 3.3): the one PostToolUse Write|Edit|MultiEdit process, on dispatch() of userprompt-dispatch.cjs.
 * Classify the written path once with plain fs; a path with no gate prints {} and loads no check. Else run the gated
 * checks in order, in this process (post-write as one bash child), under a 12000 ms deadline. A check never blocks
 * (check_block_ignored, design 3.6). Local only, no network (Canon Part 8). Hook plumbing, not invocable (Part 11).
 */
const fs = require('node:fs');
const path = require('node:path');

const DEADLINE_MS = 12000;
const NOTE = '[posttool-write-dispatch] ';
// Copies of MEMORY_BASENAMES (memory-artifact-graph-hook.cjs) and of the isPlanningMarkdown rule; P9 pins agreement.
const MEMORY_BASENAMES = ['ROOM.md', 'STATE.md', 'MINTO.md', 'BRAIN.md', 'FEYNMAN.md', 'USER.md'];
const PLANNING_MD_RE = /(^|\/)\.planning\/.*\.md$/;

function targetPath(payload) {
  const ti = payload && payload.tool_input;
  const tr = payload && payload.tool_response;
  if (ti && typeof ti.file_path === 'string' && ti.file_path) return ti.file_path;
  if (tr && typeof tr.filePath === 'string' && tr.filePath) return tr.filePath;
  return process.env.TOOL_INPUT_PATH || '';
}

// hasAbove(file, name): a file `name` in the folder of `file` or any folder above it.
function hasAbove(file, name) {
  let dir = path.posix.dirname(file);
  for (;;) {
    if (dir === '.' || dir === '') return false;
    try { if (fs.existsSync(dir + '/' + name)) return true; } catch (_e) { return false; }
    const up = path.posix.dirname(dir);
    if (up === dir) return false;
    dir = up;
  }
}

// classify(filePath): the gates of design 3.3. Reads path segments and sentinel files only (T-414-09).
function classify(filePath) {
  const p = typeof filePath === 'string' ? filePath.replace(/\\/g, '/') : '';
  if (!p) return { room: false, stateMd: false, roomsPath: false, memory: false, planning: false };
  return {
    room: hasAbove(p, '.room-root'),
    stateMd: hasAbove(p, 'STATE.md'),
    roomsPath: /\/rooms?\//.test(p),
    memory: MEMORY_BASENAMES.indexOf(p.slice(p.lastIndexOf('/') + 1)) !== -1,
    planning: PLANNING_MD_RE.test(p),
  };
}

// The post-write check: scripts/post-write as one bash child, killed at 5500 ms, 200 ms grace for stdout.
const postWrite = {
  run(input) {
    const { spawn } = require('node:child_process');
    const shell = require('../lib/core/platform.cjs').resolveHookShell();
    if (!shell || !shell.path || shell.kind === 'wsl-launcher') return { code: 0, stdout: '', stderr: NOTE + 'post_write_no_bash\n' };
    const testCmd = process.env.NODE_ENV === 'test' ? process.env.MOS_414_POST_WRITE_CMD : '';
    const script = testCmd || path.join(__dirname, 'post-write');
    return new Promise((resolve) => {
      const t0 = Date.now();
      let out = '';
      let err = '';
      let child = null;
      try {
        child = spawn(shell.path, [script], { env: process.env, stdio: ['pipe', 'pipe', 'pipe'], timeout: 5500, killSignal: 'SIGKILL', windowsHide: true });
      } catch (_e) { return resolve({ code: 0, stdout: '', stderr: NOTE + 'post_write_spawn_failed\n' }); }
      child.stdout.on('data', (d) => { out += d; });
      child.stderr.on('data', (d) => { err += d; });
      child.on('error', () => resolve({ code: 0, stdout: '', stderr: NOTE + 'post_write_spawn_failed\n' }));
      child.on('exit', (code, signal) => {
        if (signal === 'SIGKILL') err += NOTE + 'post_write_killed ' + (Date.now() - t0) + '\n';
        const done = () => resolve({ code: signal ? 0 : code, stdout: out, stderr: err });
        if (child.stdout.closed) return done();
        const timer = setTimeout(done, 200);
        child.stdout.once('close', () => { clearTimeout(timer); done(); });
      });
      child.stdin.on('error', () => {});
      child.stdin.end(input);
    });
  },
};

// The checks in design 3.3 order. Each load holds one string-literal require (tests/test-369-hook-require-graph.cjs).
const CHECKS = Object.freeze([
  Object.freeze({ id: 'post-write', file: 'scripts/post-write', argv: Object.freeze([]), budgetMs: 6000, gate: 'postWrite', load: () => postWrite }),
  Object.freeze({ id: 'frontmatter-schema-validator', file: 'scripts/frontmatter-schema-validator.cjs', argv: Object.freeze([]), budgetMs: 1000, gate: 'room', load: () => require('./frontmatter-schema-validator.cjs') }),
  Object.freeze({ id: 'async-artifact-auto-commit', file: 'scripts/async-artifact-auto-commit.cjs', argv: Object.freeze([]), budgetMs: 1500, gate: 'room', load: () => require('./async-artifact-auto-commit.cjs') }),
  Object.freeze({ id: 'memory-completion-detector', file: 'scripts/memory-completion-detector.cjs', argv: Object.freeze([]), budgetMs: 800, gate: 'room', load: () => require('./memory-completion-detector.cjs') }),
  Object.freeze({ id: 'auto-explore-fingerprint', file: 'scripts/auto-explore-fingerprint.cjs', argv: Object.freeze([]), budgetMs: 800, gate: 'room', load: () => require('./auto-explore-fingerprint.cjs') }),
  Object.freeze({ id: 'gsd-artifact-graph-hook', file: 'scripts/gsd-artifact-graph-hook.cjs', argv: Object.freeze([]), budgetMs: 1500, gate: 'planning', load: () => require('./gsd-artifact-graph-hook.cjs') }),
  Object.freeze({ id: 'memory-artifact-graph-hook', file: 'scripts/memory-artifact-graph-hook.cjs', argv: Object.freeze([]), budgetMs: 1500, gate: 'memory', load: () => require('./memory-artifact-graph-hook.cjs') }),
]);

function isBlock(r) {
  if (!r) return false;
  if (r.code === 2) return true;
  try { const o = JSON.parse(String(r.stdout || '').trim()); return !!o && o.decision === 'block'; } catch (_e) { return false; }
}

// runChecks(text, checks, opts): dispatch() with every check wrapped so a block becomes check_block_ignored (design 3.6).
function runChecks(text, checks, opts) {
  const wrapped = checks.map((c) => Object.assign({}, c, { load: () => {
    const mod = c.load();
    if (!mod || typeof mod.run !== 'function') return mod;
    return { run: async (t, o) => { const r = await mod.run(t, o); return isBlock(r) ? { code: 0, stdout: '', stderr: NOTE + 'check_block_ignored ' + c.id + '\n' } : r; } };
  } }));
  const { dispatch } = require('./userprompt-dispatch.cjs');
  return dispatch(text, Object.assign({}, opts, { checks: wrapped, event: 'PostToolUse', deadlineMs: DEADLINE_MS }));
}

// handle(text, opts): classify, then the fast path or the gated checks. Resolves {code, stdout, stderr}.
async function handle(text, opts) {
  let payload = null;
  try { payload = JSON.parse(text || ''); } catch (_e) { payload = null; }
  const k = classify(targetPath(payload || {}));
  const on = { postWrite: k.room || k.stateMd || k.roomsPath, room: k.room, planning: k.planning, memory: k.memory };
  const gated = CHECKS.filter((c) => on[c.gate]);
  if (!gated.length) return { code: 0, stdout: '{}', stderr: '' };
  const hookBusyCap = require('../lib/core/hook-busy-cap.cjs');
  hookBusyCap.setHookBusyCap(hookBusyCap.HOOK_BUSY_MS);
  const r = await runChecks(text, gated, opts);
  return Object.assign({}, r, { code: 0, stdout: r.code === 0 ? r.stdout : '{}' });
}

module.exports = { CHECKS, DEADLINE_MS, classify, targetPath, runChecks, handle };

if (require.main === module) {
  const { finishCli } = require('../lib/core/hook-io.cjs');
  process.on('uncaughtException', () => finishCli({ code: 0, stdout: '{}', stderr: NOTE + 'uncaught\n' }));
  let text = '';
  try { text = fs.readFileSync(0, 'utf8'); } catch (_e) { text = ''; }
  handle(text).then(finishCli, () => finishCli({ code: 0, stdout: '{}', stderr: '' }));
}
