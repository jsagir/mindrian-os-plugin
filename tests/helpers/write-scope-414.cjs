#!/usr/bin/env node
'use strict';
/**
 * tests/helpers/write-scope-414.cjs (Phase 414 plan 01, design 3.5). Test helper, never shipped.
 *
 * The write-scope case builder shared by the golden capture (plan 01) and the M5 test (plan 07).
 * buildCases(tmpRoot) builds one sandbox per case (HOME, rooms home, rooms, registry, session
 * binding) and returns [{id, stdin, env, cwd, sandbox}]. runCase(caseObj, command) runs the
 * command through `bash -c` and returns {code, stdout, stderr} with sandbox paths replaced by
 * the token <SANDBOX>.
 *
 * Cases: V1 loose file in the rooms root, V2 sealed room, V3 room outside the session bound set,
 * V4 room that is not the active room (all exit 2); A1 file in the bound active room, A2 file
 * outside any room, A3 the A1 file as a win32-style path, A4 Edit payload, A5 MultiEdit payload.
 *
 * Capture: node tests/helpers/write-scope-414.cjs --capture --out <file>
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const OLD_COMMAND = '"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd" write-scope-check';
const SESSION_ID = 'sess-414-write-scope';
const ENV_DROP = ['CLAUDE_CODE_SESSION_ID', 'CLAUDE_SESSION_ID', 'MINDRIAN_ROOMS_ROOT', 'MINDRIAN_ROOMS_HOME',
  'MINDRIAN_ROOM', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_PROJECT_DIR', 'MINDRIAN_MCP_FIRST', 'NODE_OPTIONS'];

// One sandbox: rooms alpha (active), beta, gamma (sealed); optional binding of the session to alpha.
function makeCaseSandbox(tmpRoot, id, bound) {
  const root = fs.mkdtempSync(path.join(tmpRoot, 'ws414-' + id + '-'));
  const home = path.join(root, 'home');
  const rooms = path.join(root, 'rooms');
  const cwd = path.join(root, 'cwd');
  for (const d of [home, cwd, path.join(rooms, '.rooms', 'sessions')]) fs.mkdirSync(d, { recursive: true });
  for (const slug of ['alpha', 'beta', 'gamma']) {
    fs.mkdirSync(path.join(rooms, slug), { recursive: true });
    fs.writeFileSync(path.join(rooms, slug, '.room-root'), '');
    fs.writeFileSync(path.join(rooms, slug, 'STATE.md'), '# ' + slug + '\n');
  }
  fs.writeFileSync(path.join(rooms, 'gamma', 'GUARDRAIL.md'), '# sealed for test\n');
  fs.writeFileSync(path.join(rooms, '.rooms', 'registry.json'), JSON.stringify({
    active: 'alpha', rooms: { alpha: { path: 'alpha' }, beta: { path: 'beta' }, gamma: { path: 'gamma' } },
  }, null, 2));
  if (bound) {
    fs.writeFileSync(path.join(rooms, '.rooms', 'sessions', SESSION_ID + '.json'),
      JSON.stringify({ bound: ['alpha'], primary: 'alpha', sticky: false, updated: '2026-12-16T00:00:00.000Z' }));
  }
  const env = Object.assign({}, process.env);
  for (const k of ENV_DROP) delete env[k];
  Object.assign(env, { HOME: home, USERPROFILE: home, MINDRIAN_ROOMS_HOME: rooms, TMPDIR: root, MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9' });
  return { root, rooms, cwd, env };
}

function payload(tool, filePath, cwd) {
  const base = { session_id: SESSION_ID, transcript_path: os.devNull, cwd, hook_event_name: 'PreToolUse', tool_name: tool };
  if (tool === 'Edit') return Object.assign(base, { tool_input: { file_path: filePath, old_string: 'a', new_string: 'b' } });
  if (tool === 'MultiEdit') return Object.assign(base, { tool_input: { file_path: filePath, edits: [{ old_string: 'a', new_string: 'b' }] } });
  return Object.assign(base, { tool_input: { file_path: filePath, content: 'probe\n' } });
}

// A win32-style form of a POSIX path: drive letter, backslash separators.
function win32Form(p) { return 'C:' + p.split('/').join('\\'); }

function buildCases(tmpRoot) {
  const specs = [
    ['V1', false, 'Write', (s) => path.join(s.rooms, 'INDEX.md')],
    ['V2', true, 'Write', (s) => path.join(s.rooms, 'gamma', 'note.md')],
    ['V3', true, 'Write', (s) => path.join(s.rooms, 'beta', 'note.md')],
    ['V4', false, 'Write', (s) => path.join(s.rooms, 'beta', 'note.md')],
    ['A1', true, 'Write', (s) => path.join(s.rooms, 'alpha', 'note.md')],
    ['A2', true, 'Write', (s) => path.join(s.root, 'outside', 'note.md')],
    ['A3', true, 'Write', (s) => win32Form(path.join(s.rooms, 'alpha', 'note.md'))],
    ['A4', true, 'Edit', (s) => path.join(s.rooms, 'alpha', 'note.md')],
    ['A5', true, 'MultiEdit', (s) => path.join(s.rooms, 'alpha', 'note.md')],
  ];
  return specs.map(([id, bound, tool, target]) => {
    const s = makeCaseSandbox(tmpRoot, id, bound);
    return { id, stdin: JSON.stringify(payload(tool, target(s), s.cwd)), env: s.env, cwd: s.cwd, sandbox: s.root };
  });
}

function scrub(text, sandbox) {
  let out = String(text || '');
  const forms = new Set([sandbox]);
  try { forms.add(fs.realpathSync(sandbox)); } catch (_) { /* keep the given form */ }
  for (const f of Array.from(forms)) { forms.add(f.split('/').join('\\')); forms.add(win32Form(f)); }
  for (const f of Array.from(forms).sort((a, b) => b.length - a.length)) out = out.split(f).join('<SANDBOX>');
  return out.split(REPO_ROOT).join('<REPO>');
}

function runCase(caseObj, command) {
  const env = Object.assign({}, caseObj.env, { CLAUDE_PLUGIN_ROOT: REPO_ROOT });
  const r = spawnSync('bash', ['-c', command], { cwd: caseObj.cwd, env, input: caseObj.stdin, encoding: 'utf8', timeout: 10000 });
  return { code: r.status, stdout: scrub(r.stdout, caseObj.sandbox), stderr: scrub(r.stderr, caseObj.sandbox) };
}

function capture(command) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ws414-'));
  try {
    const cases = {};
    for (const c of buildCases(tmpRoot)) cases[c.id] = runCase(c, command);
    const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).stdout.trim();
    return { captured_at_commit: head, command, cases };
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function main(argv) {
  let out = null;
  let mode = null;
  for (let i = 0; i < argv.length; i += 1) {
    switch (argv[i]) {
      case '--capture': mode = 'capture'; break;
      case '--out': out = argv[++i]; break;
      default: process.stderr.write('unknown argument: ' + argv[i] + '\n'); return 2;
    }
  }
  if (mode !== 'capture') { process.stderr.write('usage: write-scope-414.cjs --capture [--out <file>]\n'); return 2; }
  const text = JSON.stringify(capture(OLD_COMMAND), null, 2) + '\n';
  if (out) fs.writeFileSync(path.resolve(out), text); else process.stdout.write(text);
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));

module.exports = { buildCases, runCase, OLD_COMMAND, SESSION_ID };
