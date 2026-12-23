#!/usr/bin/env node
'use strict';
/*
 * Quick 261223-c3x: helper for the suites that check the offer of the Eureka engine setup.
 *
 * The engine is private for now (owner ruling 2026-12-23), so ENGINE_DOWNLOAD_AVAILABLE is false in
 * lib/core/eureka/eureka-engine-enable.cjs. The product has no other switch (no variable, no flag). This helper
 * changes the constant to true in memory while the module is compiled. No file on disk changes.
 *
 *   loadOpen()                a copy of the enable module with the constant true
 *   writeOpenPreload(dir)     a file for "node -r", which does the same in a child (the installer)
 *   capture(repo, opts)       every text that can hold the offer, with the temp paths replaced by names
 *
 * The golden file tests/fixtures/261223-c3x-engine-offer-base.json is capture() of commit 4458d70a3:
 *   git archive 4458d70a3 | tar -x -C <dir>
 *   node tests/helpers/engine-offer-switch-c3x.cjs --golden <dir> tests/fixtures/261223-c3x-engine-offer-base.json
 *
 * No network: the setup command and curl are always fakes. Node built-ins only. Hyphens only.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const childProcess = require('node:child_process');

const REPO = path.resolve(__dirname, '..', '..');
const REL = path.join('lib', 'core', 'eureka', 'eureka-engine-enable.cjs');
const CLOSED = 'const ENGINE_DOWNLOAD_AVAILABLE = false;';
const OPEN = 'const ENGINE_DOWNLOAD_AVAILABLE = true;';

// Replaces the constant while the enable module compiles. Returns a function that removes the hook.
function installSwitch(repo) {
  const target = path.join(repo || REPO, REL);
  const original = Module.prototype._compile;
  Module.prototype._compile = function switchedCompile(content, filename, ...rest) {
    let text = content;
    if (filename === target) {
      // when the engine is public the source already holds the open line, and nothing is changed
      const source = String(content);
      if (source.split(CLOSED).length + source.split(OPEN).length !== 3) throw new Error('the line "' + CLOSED + '" must stand exactly once in ' + REL);
      text = source.replace(CLOSED, OPEN);
    }
    return original.call(this, text, filename, ...rest);
  };
  return () => { Module.prototype._compile = original; };
}

function loadOpen() {
  const target = path.join(REPO, REL);
  const cached = require.cache[target];
  delete require.cache[target];
  const remove = installSwitch(REPO);
  try { return require(target); } finally {
    remove();
    delete require.cache[target];
    if (cached) require.cache[target] = cached;
  }
}

function writeOpenPreload(dir) {
  const file = path.join(dir, 'open-preload.cjs');
  fs.writeFileSync(file, 'require(' + JSON.stringify(__filename) + ').installSwitch();\n');
  return file;
}

const homes = [];
process.on('exit', () => { for (const dir of homes) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_e) { /* best effort */ } } });
function tempHome(tag) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'c3x-' + tag + '-'));
  homes.push(dir);
  return dir;
}

// a small fixed environment: a variable of this computer (HF_HOME and others) must not change the texts
function cleanEnv(home, extraPath) {
  return { HOME: home, USERPROFILE: home, PATH: (extraPath ? extraPath + path.delimiter : '') + process.env.PATH, LANG: 'C' };
}

function fakeSpawnSync() {
  const calls = [];
  function spawnSync(command, args) {
    const a = Array.isArray(args) ? args : [];
    calls.push([command].concat(a));
    if (command === 'node' && a[0] === '--version') return { status: 0, stdout: 'v22.18.0\n', stderr: '' };
    if (a.length === 1 && a[0] === '--version') return { status: 0, stdout: 'uv 0.5.1\n', stderr: '' };
    if (a[0] === 'python' && a[1] === 'find') return { status: 0, stdout: '/usr/bin/python3.12\n', stderr: '' };
    return { status: 1, stdout: '', stderr: 'unknown shape' };
  }
  return { spawnSync, calls };
}

function makeEngine(home) {
  const root = path.join(home, 'own-engine');
  fs.mkdirSync(path.join(root, '.venv', 'lib', 'python3.12', 'site-packages', 'mcp-2.0.0.dist-info'), { recursive: true });
  fs.writeFileSync(path.join(root, 'pyproject.toml'), '[project]\nname = "mindrian-eureka"\nrequires-python = ">=3.11"\n\n[project.scripts]\neureka-mcp = "x:y"\n');
  return root;
}

function cleaner(home, repo) {
  return (text) => String(text === null || text === undefined ? '' : text).split(home).join('<HOME>').split(repo).join('<REPO>');
}

const MODULE_CASES = [
  ['check', ['--check'], 'linux'], ['check json', ['--check', '--json'], 'linux'], ['no flag', [], 'linux'],
  ['help', ['--help'], 'linux'], ['wrong flag', ['--nope'], 'linux'],
  ['setup linux', ['--setup'], 'linux'], ['setup json linux', ['--setup', '--json'], 'linux'],
  ['setup windows', ['--setup'], 'win32'], ['setup json windows', ['--setup', '--json'], 'win32'],
  ['setup wrong approval', ['--setup', '--approved-via', 'yes'], 'linux'],
  ['path', ['--path', '<engine>'], 'linux'], ['path json', ['--path', '<engine>', '--json'], 'linux'],
  ['path missing', ['--path', '/no/such/c3x-folder'], 'linux'],
];

function captureModule(mod, repo) {
  const result = {};
  for (const [label, argv, platform] of MODULE_CASES) {
    const home = tempHome('mod');
    try {
      const engine = argv.includes('<engine>') ? makeEngine(home) : null;
      const fake = fakeSpawnSync();
      const spawn = () => { throw new Error('a setup was started without approval'); };
      const r = mod.run(argv.map((a) => (a === '<engine>' ? engine : a)), { env: cleanEnv(home), spawnSync: fake.spawnSync, spawn, platform });
      const clean = cleaner(home, repo);
      result[label] = { exit: r.exitCode, stdout: clean(r.stdout), stderr: clean(r.stderr) };
    } finally { fs.rmSync(home, { recursive: true, force: true }); }
  }
  return result;
}

const CLI_CASES = [
  ['no flag, no terminal', [], false, ''], ['no flag, terminal, empty', [], true, '\n'], ['no flag, terminal, y', [], true, 'y\n'],
  ['--no-eureka', ['--no-eureka'], true, ''], ['--eureka, no terminal', ['--eureka'], false, ''],
  ['--eureka, terminal, empty', ['--eureka'], true, '\n'], ['--eureka, terminal, y', ['--eureka'], true, 'y\n'],
  ['--eureka --yes', ['--eureka', '--yes'], false, ''], ['--eureka --no-eureka', ['--eureka', '--no-eureka'], true, ''],
  ['usage', ['not-a-command'], false, ''],
];

// Runs the real installer with a fake claude and a fake curl first on PATH (curl exit 22: the setup stops at once).
function runInstaller(repo, args, opts) {
  const home = tempHome('cli');
  try {
    const bin = path.join(home, 'fakebin');
    fs.mkdirSync(bin);
    const curlLog = path.join(home, 'curl.log');
    const claudeLog = path.join(home, 'claude.log');
    fs.writeFileSync(path.join(bin, 'claude'), '#!/bin/sh\necho "$*" >> "' + claudeLog + '"\nexit 0\n', { mode: 0o755 });
    fs.writeFileSync(path.join(bin, 'curl'), '#!/bin/sh\necho "$*" >> "' + curlLog + '"\nexit 22\n', { mode: 0o755 });
    const pre = [];
    if (opts.open) pre.push('-r', writeOpenPreload(home));
    if (opts.tty) {
      const tty = path.join(home, 'tty.cjs');
      fs.writeFileSync(tty, 'process.stdin.isTTY = true;\nprocess.stdout.isTTY = true;\n');
      pre.push('-r', tty);
    }
    const r = childProcess.spawnSync(process.execPath, pre.concat([path.join(repo, 'bin', 'cli.js')], args), { env: cleanEnv(home, bin), encoding: 'utf8', input: opts.input || '', timeout: 60000 });
    const clean = cleaner(home, repo);
    return {
      exit: r.status, stdout: clean(r.stdout), stderr: clean(r.stderr), curl: fs.existsSync(curlLog),
      claude: fs.existsSync(claudeLog) ? fs.readFileSync(claudeLog, 'utf8') : '', wrote: fs.existsSync(path.join(home, '.mindrian')),
    };
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
}

function captureInstaller(repo, opts) {
  const result = {};
  for (const [label, args, tty, input] of CLI_CASES) result[label] = runInstaller(repo, args, { tty, input, open: opts && opts.open });
  return result;
}

module.exports = { REPO, installSwitch, loadOpen, writeOpenPreload, captureModule, captureInstaller, runInstaller, fakeSpawnSync, makeEngine, tempHome, cleanEnv };

if (require.main === module) {
  const at = process.argv.indexOf('--golden');
  if (at === -1 || !process.argv[at + 2]) { process.stderr.write('usage: --golden <folder of 4458d70a3> <file>\n'); process.exit(1); }
  const repo = path.resolve(process.argv[at + 1]);
  const golden = { base: '4458d70a3', module: captureModule(require(path.join(repo, REL)), repo), installer: captureInstaller(repo, {}) };
  fs.writeFileSync(process.argv[at + 2], JSON.stringify(golden, null, 1) + '\n');
}
