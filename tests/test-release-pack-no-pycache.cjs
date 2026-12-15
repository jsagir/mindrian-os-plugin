#!/usr/bin/env node
'use strict';

/*
 * tests/test-release-pack-no-pycache.cjs -- quick 261215-w5s.
 *
 * At the beta.111 cut the Step 2.45 pack-tracked gate aborted: `npm pack` would
 * publish scripts/lib/__pycache__/ensure_ml_deps.cpython-312.pyc. git ignores
 * __pycache__, but the package.json "files" allowlist included scripts/ with no
 * exclusion. The root-cause fix is two negations in "files":
 * "!**\/__pycache__" and "!**\/*.pyc".
 *
 * Arms:
 *   1. package.json "files" carries both negations.
 *   2. A synthetic tree that uses the REAL "files" array, with Python caches in
 *      scripts/lib/__pycache__/, lib/core/__pycache__/ and a stray scripts/x.pyc,
 *      packs no __pycache__ path and no .pyc file, and still packs the .py source.
 *   3. (quick 261215-x0l) The Step 2.45 pack-tracked gate (check-pack-tracked.cjs) passes on a
 *      git repo with the real "files" array and untracked caches; a control without the
 *      negations reports the caches, so the arm can fail.
 *
 * Offline: `npm pack --dry-run --json --ignore-scripts` in os.tmpdir().
 * House rule: hyphens only, no em-dashes.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));

let PASS = 0;
let FAIL = 0;
function check(name, cond, detail) {
  if (cond) { PASS++; console.log('  PASS: ' + name); }
  else { FAIL++; console.log('  FAIL: ' + name + (detail ? ' -- ' + detail : '')); }
}

check('arm 1: files excludes every __pycache__ folder', pkg.files.includes('!**/__pycache__'));
check('arm 1: files excludes every .pyc file', pkg.files.includes('!**/*.pyc'));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-pack-pyc-'));
try {
  fs.writeFileSync(path.join(dir, 'package.json'),
    JSON.stringify({ name: 'pack-pyc-probe', version: '0.0.0', files: pkg.files }, null, 2));
  const put = (rel, body) => {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), body);
  };
  put('scripts/lib/ensure_ml_deps.py', 'print(1)\n');
  put('scripts/lib/__pycache__/ensure_ml_deps.cpython-312.pyc', 'x');
  put('scripts/stray.pyc', 'x');
  put('lib/core/__pycache__/m.cpython-312.pyc', 'x');
  put('lib/core/m.cjs', 'module.exports = 1;\n');

  const r = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'],
    { cwd: dir, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  check('arm 2: npm pack --dry-run exits 0', r.status === 0, String(r.stderr).slice(0, 300));
  const files = r.status === 0 ? JSON.parse(r.stdout)[0].files.map((f) => f.path) : [];
  const bad = files.filter((f) => /(^|\/)__pycache__(\/|$)|\.pyc$/.test(f));
  check('arm 2: no __pycache__ path and no .pyc file in the pack', bad.length === 0, JSON.stringify(bad));
  check('arm 2: the .py source still ships', files.includes('scripts/lib/ensure_ml_deps.py'), JSON.stringify(files));
  check('arm 2: lib code still ships', files.includes('lib/core/m.cjs'), JSON.stringify(files));
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

// Arm 3 (quick 261215-x0l): the Step 2.45 pack-tracked gate itself. A git repo with the REAL
// "files" array, tracked sources and UNTRACKED Python caches (git ignores __pycache__, which is
// exactly the beta.111 shape): untrackedPacked() must report nothing. The control repeats the
// tree with the two negations removed and must report the caches, so this arm can fail.
const { untrackedPacked } = require(path.join(REPO_ROOT, 'scripts', 'release-lib', 'check-pack-tracked.cjs'));
const GIT_ENV = Object.assign({}, process.env, {
  GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid',
  GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid',
  GIT_CONFIG_NOSYSTEM: '1', GIT_TERMINAL_PROMPT: '0',
});
function gateTree(files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-pack-gate-'));
  const put = (rel, body) => {
    fs.mkdirSync(path.dirname(path.join(d, rel)), { recursive: true });
    fs.writeFileSync(path.join(d, rel), body);
  };
  put('package.json', JSON.stringify({ name: 'pack-gate-probe', version: '0.0.0', files }, null, 2));
  put('.gitignore', '__pycache__/\n*.pyc\n');
  put('scripts/lib/ensure_ml_deps.py', 'print(1)\n');
  put('lib/core/m.cjs', 'module.exports = 1;\n');
  const g = (args) => spawnSync('git', args, { cwd: d, encoding: 'utf8', env: GIT_ENV });
  g(['init', '--quiet']);
  g(['add', '.']);
  g(['commit', '--quiet', '-m', 'init']);
  put('scripts/lib/__pycache__/ensure_ml_deps.cpython-312.pyc', 'x');
  put('lib/core/__pycache__/x.pyc', 'x');
  return d;
}
{
  const d = gateTree(pkg.files);
  try {
    const bad = untrackedPacked(d);
    check('arm 3: pack-tracked gate passes with untracked Python caches present', bad.length === 0, JSON.stringify(bad));
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
  const ctl = gateTree(pkg.files.filter((f) => f !== '!**/__pycache__' && f !== '!**/*.pyc'
    && !/__pycache__|\.pyc/.test(f)));
  try {
    const bad = untrackedPacked(ctl);
    check('arm 3 control: without the negations the gate reports the caches',
      bad.some((f) => /__pycache__\/.*\.pyc$/.test(f)), JSON.stringify(bad));
  } finally {
    fs.rmSync(ctl, { recursive: true, force: true });
  }
}

console.log('\n' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
