#!/usr/bin/env node
'use strict';

/**
 * Phase 85-04 (WIN-FIX-F-02): Regression test for hooks/run-hook.cmd exit-code
 * propagation on Windows.
 *
 * Background: In v1.10.7 and v1.10.8, run-hook.cmd used `exit /b %ERRORLEVEL%`
 * inside an `if ( ... )` block. cmd.exe parse-time expansion meant the variable
 * was read BEFORE bash.exe ran, so every hook returned the errorlevel from the
 * step before the bash invocation. PreToolUse hooks like write-scope-check
 * silently returned 0, which Claude Code treats as "allow", leaving the
 * sealed-room write guard security-inactive on Windows.
 *
 * Finding F-01 fix (already landed in commit 3bcf83d on main): use
 * `setlocal enabledelayedexpansion`, capture `set "RC=!ERRORLEVEL!"` after
 * every bash invocation, and exit with `endlocal & exit /b %RC%`.
 *
 * This test is the regression fence. It has three branches:
 *
 *   1. Linux/macOS CI: invoke tests/fixtures/cmd-shim.sh which does a
 *      structural check of the three required patterns and then behaviorally
 *      executes a probe hook (Phase 414: exit2-probe) with the same exit-propagation
 *      contract. Asserts exit code 2 and the probe line on stderr, and exit 0
 *      for the exit-0 probe.
 *
 *   2. Windows (win32): spawn cmd.exe /c hooks\run-hook.cmd exit2-probe
 *      with the same payload. Asserts the same exit codes.
 *
 *   3. Exotic CI with neither cmd.exe nor bash: SKIP with an explicit reason.
 *
 * Phase 414 plan 07 (2026-12-16): write-scope-check now runs through node directly
 * (hooks.json), and the bash wrapper scripts/write-scope-check is gone. The exit-code
 * contract of run-hook.cmd is now probed with tests/fixtures/414/exit2-probe (exits 2)
 * and an exit-0 probe, both copied into a temp plugin tree with run-hook.cmd.
 *
 * Constraints: CJS only, no new runtime deps, no em-dashes, skip-gated so
 * non-Windows CI stays green. Registered in lib/memory/run-feynman-tests.cjs.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const CMD_FILE = path.join(REPO_ROOT, 'hooks', 'run-hook.cmd');
const SHIM = path.join(REPO_ROOT, 'tests', 'fixtures', 'cmd-shim.sh');

let passed = 0;
let failed = 0;

function ok(name) {
  passed += 1;
  process.stdout.write('  ok ' + name + '\n');
}

function fail(name, detail) {
  failed += 1;
  process.stdout.write('  FAIL ' + name + '\n');
  if (detail) process.stdout.write('    ' + detail + '\n');
}

function skip(reason) {
  process.stdout.write('SKIP test-run-hook-cmd.cjs: ' + reason + '\n');
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Pre-flight: verify the Finding F-01 diff is still intact in run-hook.cmd.
// This is a cheap structural fence that runs on every platform.
// ---------------------------------------------------------------------------

function verifyCmdFileIntact() {
  if (!fs.existsSync(CMD_FILE)) {
    fail('run-hook.cmd exists', CMD_FILE + ' not found');
    return false;
  }
  const content = fs.readFileSync(CMD_FILE, 'utf8');
  const checks = [
    ['setlocal enabledelayedexpansion', /setlocal enabledelayedexpansion/],
    ['RC=!ERRORLEVEL! capture', /set "RC=!ERRORLEVEL!"/],
    ['endlocal & exit /b %RC%', /endlocal & exit \/b %RC%/]
  ];
  let allOk = true;
  for (const [name, re] of checks) {
    if (re.test(content)) {
      ok('run-hook.cmd contains ' + name);
    } else {
      fail('run-hook.cmd contains ' + name, 'pattern missing, F-01 has regressed');
      allOk = false;
    }
  }
  // Three RC captures + three endlocal exits expected (two Git-for-Windows
  // paths + one PATH fallback). Loosen to >=3 to allow future extra bash
  // locations without breaking the test.
  const rcCount = (content.match(/set "RC=!ERRORLEVEL!"/g) || []).length;
  if (rcCount >= 3) {
    ok('run-hook.cmd has ' + rcCount + ' RC captures (>=3)');
  } else {
    fail('run-hook.cmd has >=3 RC captures', 'found ' + rcCount);
    allOk = false;
  }
  const exitCount = (content.match(/endlocal & exit \/b %RC%/g) || []).length;
  if (exitCount >= 3) {
    ok('run-hook.cmd has ' + exitCount + ' endlocal-exit lines (>=3)');
  } else {
    fail('run-hook.cmd has >=3 endlocal-exit lines', 'found ' + exitCount);
    allOk = false;
  }
  return allOk;
}

// ---------------------------------------------------------------------------
// Build a temp plugin tree: hooks/run-hook.cmd plus scripts/exit2-probe and
// scripts/exit0-probe (Phase 414 plan 07).
// ---------------------------------------------------------------------------

function buildProbeTree() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-85-04-'));
  fs.mkdirSync(path.join(tmp, 'hooks'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'scripts'), { recursive: true });
  fs.copyFileSync(CMD_FILE, path.join(tmp, 'hooks', 'run-hook.cmd'));
  fs.copyFileSync(PROBE, path.join(tmp, 'scripts', 'exit2-probe'));
  fs.writeFileSync(path.join(tmp, 'scripts', 'exit0-probe'), '#!/usr/bin/env bash\ncat >/dev/null\nexit 0\n');
  fs.chmodSync(path.join(tmp, 'scripts', 'exit2-probe'), 0o755);
  fs.chmodSync(path.join(tmp, 'scripts', 'exit0-probe'), 0o755);
  return { tmp };
}

function rmrf(p) {
  try {
    fs.rmSync(p, { recursive: true, force: true });
  } catch (_) { /* ignore */ }
}

// ---------------------------------------------------------------------------
// Runners: one for Windows (real cmd.exe), one for everything else (bash shim).
// ---------------------------------------------------------------------------

// Phase 414 plan 07: a temp plugin tree holds run-hook.cmd and the two probes.
const PROBE = path.join(REPO_ROOT, 'tests', 'fixtures', '414', 'exit2-probe');

function runViaShim(tree, hook, payload) {
  return spawnSync('bash', [SHIM, path.join(tree, 'hooks', 'run-hook.cmd'), hook], {
    input: payload,
    env: process.env,
    encoding: 'utf8'
  });
}

function runViaCmdExe(tree, hook, payload) {
  return spawnSync('cmd.exe', ['/c', path.join('hooks', 'run-hook.cmd'), hook], {
    cwd: tree,
    input: payload,
    env: process.env,
    encoding: 'utf8'
  });
}

function hasBash() {
  const r = spawnSync('bash', ['-c', 'exit 0'], { encoding: 'utf8' });
  return r.status === 0;
}

function hasCmdExe() {
  if (process.platform !== 'win32') return false;
  const r = spawnSync('cmd.exe', ['/c', 'exit 0'], { encoding: 'utf8' });
  return r.status === 0;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

process.stdout.write('test-run-hook-cmd.cjs\n');

const intact = verifyCmdFileIntact();
if (!intact) {
  process.stdout.write('\nRESULT: ' + passed + ' passed, ' + failed + ' failed\n');
  process.exit(1);
}

if (!fs.existsSync(SHIM)) {
  skip('tests/fixtures/cmd-shim.sh missing');
}

const onWindows = process.platform === 'win32';
const canUseCmd = hasCmdExe();
const canUseBash = hasBash();

if (onWindows && !canUseCmd && !canUseBash) {
  skip('neither cmd.exe nor bash found, cannot verify run-hook.cmd exit propagation');
}
if (!onWindows && !canUseBash) {
  skip('bash not available on this non-Windows host');
}

const fixture = buildProbeTree();
try {
  const payload = JSON.stringify({ tool_name: 'Write', tool_input: { file_path: 'probe.md' } });
  const result = onWindows && canUseCmd
    ? runViaCmdExe(fixture.tmp, 'exit2-probe', payload)
    : runViaShim(fixture.tmp, 'exit2-probe', payload);

  if (result.error) {
    fail('exit2-probe invocation succeeded', String(result.error));
  } else {
    if (result.status === 2) {
      ok('exit2-probe exits with code 2 through run-hook.cmd');
    } else {
      fail(
        'exit2-probe exits with code 2 through run-hook.cmd',
        'got exit ' + result.status + ', stdout=' + JSON.stringify(result.stdout) +
        ', stderr=' + JSON.stringify(result.stderr)
      );
    }
    const combined = (result.stdout || '') + (result.stderr || '');
    if (combined.indexOf('exit2-probe') !== -1) {
      ok('probe message present in hook output');
    } else {
      fail('probe message present in hook output', 'combined=' + JSON.stringify(combined));
    }
  }

  // Negative control: the exit-0 probe returns 0, so the happy path is wired too.
  const allowResult = onWindows && canUseCmd
    ? runViaCmdExe(fixture.tmp, 'exit0-probe', payload)
    : runViaShim(fixture.tmp, 'exit0-probe', payload);
  if (allowResult.status === 0) {
    ok('exit0-probe exits with code 0 through run-hook.cmd');
  } else {
    fail(
      'exit0-probe exits with code 0 through run-hook.cmd',
      'got exit ' + allowResult.status + ', stderr=' + JSON.stringify(allowResult.stderr)
    );
  }
} finally {
  rmrf(fixture.tmp);
}

process.stdout.write('\nRESULT: ' + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed === 0 ? 0 : 1);
