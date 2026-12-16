#!/usr/bin/env node
'use strict';
/*
 * Phase 414 plan 07: the PreToolUse write-scope guard runs through node, with no bash hop (M5, design 3.5).
 *
 *   W1  the PreToolUse Write|Edit|MultiEdit command that names write-scope-check is exactly
 *       node "${CLAUDE_PLUGIN_ROOT}/scripts/write-scope-check.cjs" with timeout 3.
 *   W2  that command, parsed from hooks.json, gives the 414-01 golden exit code, stdout and stderr
 *       for every buildCases() case (V1 to V4 block, A1 to A5 allow; OR-414-6).
 *   W3  the bash wrapper scripts/write-scope-check is gone; scripts/write-scope-check.cjs is unchanged since BASE_414.
 *
 * Fixture rooms only (Canon Part 8). Output "PASS <ID>: <text>" or "FAIL <ID>: <text> -- <why>"; exit 1 on any FAIL.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const { buildCases, runCase } = require('./helpers/write-scope-414.cjs');
const GOLDEN = require('./fixtures/414/write-scope-golden.json');
const BASE_414 = require('./fixtures/414/weight-before.json').base_commit;
const NEW_COMMAND = 'node "${CLAUDE_PLUGIN_ROOT}/scripts/write-scope-check.cjs"';

let passed = 0;
let failed = 0;
function leg(id, text, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS ' + id + ': ' + text);
  } catch (e) {
    failed += 1;
    const msg = e && e.message ? e.message.split('\n')[0] : String(e);
    console.log('FAIL ' + id + ': ' + text + ' -- ' + msg);
  }
}

function writeScopeHooks() {
  const h = JSON.parse(fs.readFileSync(path.join(REPO, 'hooks', 'hooks.json'), 'utf8'));
  const out = [];
  for (const e of h.hooks.PreToolUse || []) {
    if (e.matcher !== 'Write|Edit|MultiEdit') continue;
    for (const x of e.hooks || []) if (/write-scope-check/.test(String(x.command))) out.push(x);
  }
  return out;
}

leg('W1', 'the write-scope PreToolUse command runs node on write-scope-check.cjs, timeout 3', () => {
  const found = writeScopeHooks();
  assert.equal(found.length, 1, 'write-scope entries: ' + found.length);
  assert.equal(found[0].command, NEW_COMMAND);
  assert.equal(found[0].timeout, 3);
});

leg('W2', 'the hooks.json write-scope command gives the golden code, stdout and stderr for every case', () => {
  const found = writeScopeHooks();
  assert.equal(found.length, 1, 'write-scope entries: ' + found.length);
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ws414d-'));
  try {
    const cases = buildCases(tmpRoot);
    assert.deepStrictEqual(cases.map((c) => c.id).sort(), Object.keys(GOLDEN.cases).sort(), 'case ids');
    for (const c of cases) {
      assert.deepStrictEqual(runCase(c, found[0].command), GOLDEN.cases[c.id], c.id + ' differs from the golden');
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

leg('W3', 'the bash wrapper is gone and write-scope-check.cjs is unchanged since BASE_414', () => {
  assert.ok(!fs.existsSync(path.join(REPO, 'scripts', 'write-scope-check')), 'scripts/write-scope-check still exists');
  const r = spawnSync('git', ['diff', '--quiet', BASE_414, '--', 'scripts/write-scope-check.cjs'], { cwd: REPO });
  assert.equal(r.status, 0, 'scripts/write-scope-check.cjs changed since ' + BASE_414);
});

console.log('test-414-write-scope-direct: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
