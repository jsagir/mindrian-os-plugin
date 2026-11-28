'use strict';

/**
 * Security Trifecta Tests (Phase 87-01)
 * ======================================
 *
 * BSL 1.1. Copyright (c) Mindrian 2026.
 *
 * Proves SEC-01 + SEC-02 + SEC-03 defences in brain-client.cjs and
 * intelligence-cascade.cjs. Runs inside the feynman harness.
 *
 * SEC-01: sanitizeCypherInput() strips every non-whitelist character before
 *         a user-origin string reaches a Cypher interpolation site.
 * SEC-02: checkFilePermissions() refuses .env files with any group/world bit
 *         set (mode & 0o077 != 0). Must allow 0600, reject 0644.
 * SEC-03: intelligence-cascade.cjs uses HSI_TIMEOUT_MS = 30000 at every
 *         HSI-path spawn site in the shared `_runCascadeSteps` helper
 *         (classify, check-deps, compute-hsi, detect-reverse-salients,
 *         hsi-to-graph, compute-state). After Phase 87-03 cascade deduplication
 *         this is 6 unique sites inside the single helper (down from 12
 *         duplicated sites across runCascade + queueCascade pre-refactor).
 *         The invariant that matters is structural: zero `timeout: 5000`
 *         sites remain; every HSI-path spawn reads HSI_TIMEOUT_MS; the
 *         1 intentional `timeout: 15000` site (presentation) stays intact.
 *
 * Exit 0 on pass, 1 on any failure.
 * Run: node lib/memory/security-trifecta.test.cjs
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const brainClient = require('../core/brain-client.cjs');
const { sanitizeCypherInput } = brainClient._test || {};
// Quick 261005-l8g (SEED-119): the Theo client resolves no key, so brain-client no longer carries a
// permission helper. The SEC-02 gate for local secret files lives in resolve-brain-key.cjs, which
// returns { ok, reason }; this adapter keeps the boolean assertions below readable.
const _permGate = require('../core/resolve-brain-key.cjs').checkFilePermissions;
const checkFilePermissions = (p) => _permGate(p).ok;

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    process.stdout.write('  ok  ' + name + '\n');
    passed++;
  } catch (err) {
    process.stdout.write('  FAIL  ' + name + '\n');
    process.stdout.write('        ' + (err.message || err) + '\n');
    failed++;
  }
}

// ---------------------------------------------------------------------------
// SEC-01: sanitizeCypherInput
// ---------------------------------------------------------------------------

test('sanitizeCypherInput exported via module.exports._test', () => {
  assert.equal(typeof sanitizeCypherInput, 'function');
});

test('sanitizeCypherInput passes clean alphanumerics through', () => {
  assert.equal(sanitizeCypherInput('hello'), 'hello');
  assert.equal(sanitizeCypherInput('Framework 42'), 'Framework 42');
});

test('sanitizeCypherInput strips Cypher injection payload', () => {
  // Classic injection attempt: quotes, semicolons, comment, backtick,
  // newline, curly braces, dollar sign, backslash. Spaces are in the
  // whitelist (CONTEXT.md: [a-zA-Z0-9 ._-]) so they survive; the danger
  // characters are the ones that must go.
  const payload = 'DROP TABLE; --"`\n${var}';
  const result = sanitizeCypherInput(payload);
  assert.equal(result, 'DROP TABLE --var');
  assert.ok(!result.includes(';'), 'semicolon must be stripped');
  assert.ok(!result.includes('"'), 'double quote must be stripped');
  assert.ok(!result.includes('`'), 'backtick must be stripped');
  assert.ok(!result.includes('\n'), 'newline must be stripped');
  assert.ok(!result.includes('$'), 'dollar sign must be stripped');
  assert.ok(!result.includes('{'), 'open brace must be stripped');
});

test('sanitizeCypherInput strips every forbidden metachar', () => {
  const hostile = 'a"b\'c`d{e}f$g\\h';
  const out = sanitizeCypherInput(hostile);
  assert.ok(!out.includes('"'), 'double quote survived');
  assert.ok(!out.includes("'"), 'single quote survived');
  assert.ok(!out.includes('`'), 'backtick survived');
  assert.ok(!out.includes('{'), 'open brace survived');
  assert.ok(!out.includes('}'), 'close brace survived');
  assert.ok(!out.includes('$'), 'dollar sign survived');
  assert.ok(!out.includes('\\'), 'backslash survived');
});

test('sanitizeCypherInput preserves whitelist: letters, digits, space, dot, underscore, dash', () => {
  const ok = 'Name-with_underscore.and-dash 42';
  assert.equal(sanitizeCypherInput(ok), ok);
});

test('sanitizeCypherInput handles null/undefined/non-string without crashing', () => {
  assert.equal(sanitizeCypherInput(null), '');
  assert.equal(sanitizeCypherInput(undefined), '');
  assert.equal(sanitizeCypherInput(42), '42');
  assert.equal(sanitizeCypherInput(false), 'false');
});

test('sanitizeCypherInput newline stripped (no Cypher comment injection)', () => {
  const out = sanitizeCypherInput('abc\n// injected\ndef');
  assert.ok(!out.includes('\n'));
  assert.ok(!out.includes('/'));
});

// ---------------------------------------------------------------------------
// SEC-02: checkFilePermissions
// ---------------------------------------------------------------------------

test('checkFilePermissions is exported by resolve-brain-key.cjs', () => {
  assert.equal(typeof checkFilePermissions, 'function');
});

// Linux/macOS-only semantics. On Windows the helper returns true (documented).
const isWin = process.platform === 'win32';

test('checkFilePermissions accepts 0600', () => {
  if (isWin) {
    process.stdout.write('        (skipped on win32)\n');
    return;
  }
  const tmpFile = path.join(os.tmpdir(), `sec-trifecta-0600-${Date.now()}.env`);
  fs.writeFileSync(tmpFile, 'MINDRIAN_BRAIN_KEY=test\n');
  fs.chmodSync(tmpFile, 0o600);
  try {
    assert.equal(checkFilePermissions(tmpFile), true);
  } finally {
    try { fs.unlinkSync(tmpFile); } catch (_e) {}
  }
});

test('checkFilePermissions rejects 0644 (group-readable)', () => {
  if (isWin) {
    process.stdout.write('        (skipped on win32)\n');
    return;
  }
  const tmpFile = path.join(os.tmpdir(), `sec-trifecta-0644-${Date.now()}.env`);
  fs.writeFileSync(tmpFile, 'MINDRIAN_BRAIN_KEY=test\n');
  fs.chmodSync(tmpFile, 0o644);
  try {
    assert.equal(checkFilePermissions(tmpFile), false);
  } finally {
    try { fs.unlinkSync(tmpFile); } catch (_e) {}
  }
});

test('checkFilePermissions rejects 0664 (group-writable too)', () => {
  if (isWin) {
    process.stdout.write('        (skipped on win32)\n');
    return;
  }
  const tmpFile = path.join(os.tmpdir(), `sec-trifecta-0664-${Date.now()}.env`);
  fs.writeFileSync(tmpFile, 'MINDRIAN_BRAIN_KEY=test\n');
  fs.chmodSync(tmpFile, 0o664);
  try {
    assert.equal(checkFilePermissions(tmpFile), false);
  } finally {
    try { fs.unlinkSync(tmpFile); } catch (_e) {}
  }
});

test('checkFilePermissions accepts 0400 (read-only owner)', () => {
  if (isWin) {
    process.stdout.write('        (skipped on win32)\n');
    return;
  }
  const tmpFile = path.join(os.tmpdir(), `sec-trifecta-0400-${Date.now()}.env`);
  fs.writeFileSync(tmpFile, 'MINDRIAN_BRAIN_KEY=test\n');
  fs.chmodSync(tmpFile, 0o400);
  try {
    assert.equal(checkFilePermissions(tmpFile), true);
  } finally {
    try {
      fs.chmodSync(tmpFile, 0o600);
      fs.unlinkSync(tmpFile);
    } catch (_e) {}
  }
});

test('checkFilePermissions returns false for nonexistent file', () => {
  const missing = path.join(os.tmpdir(), `sec-trifecta-missing-${Date.now()}.env`);
  assert.equal(checkFilePermissions(missing), false);
});

// ---------------------------------------------------------------------------
// SEC-03: HSI_TIMEOUT_MS is 30000 at every HSI-path cascade spawn site.
// Phase 87-03 cascade deduplication: the 12 duplicated sites collapsed to 6
// unique sites inside the shared _runCascadeSteps helper. The semantic
// invariant is preserved: zero timeout:5000 sites remain, every HSI-path
// spawn reads HSI_TIMEOUT_MS, the 1 intentional 15000ms site is intact.
// ---------------------------------------------------------------------------

test('intelligence-cascade.cjs defines HSI_TIMEOUT_MS = 30000', () => {
  const cascadePath = path.resolve(__dirname, '..', 'core', 'intelligence-cascade.cjs');
  const src = fs.readFileSync(cascadePath, 'utf8');
  assert.match(
    src,
    /const\s+HSI_TIMEOUT_MS\s*=\s*30000/,
    'HSI_TIMEOUT_MS = 30000 constant not found'
  );
});

// Product fact (checked 2026-11-28): commit b04bec07f (355-11) removed the
// detect-reverse-salients spawn from the cascade, so 5 HSI_TIMEOUT_MS sites remain.
test('intelligence-cascade.cjs uses HSI_TIMEOUT_MS at exactly 5 unique spawn sites (post 355-11 retire)', () => {
  const cascadePath = path.resolve(__dirname, '..', 'core', 'intelligence-cascade.cjs');
  const src = fs.readFileSync(cascadePath, 'utf8');
  const matches = src.match(/timeout:\s*HSI_TIMEOUT_MS/g) || [];
  assert.equal(
    matches.length,
    5,
    `expected 5 timeout: HSI_TIMEOUT_MS sites after the 355-11 retire, got ${matches.length}`
  );
});

test('intelligence-cascade.cjs has zero remaining timeout: 5000 sites', () => {
  const cascadePath = path.resolve(__dirname, '..', 'core', 'intelligence-cascade.cjs');
  const src = fs.readFileSync(cascadePath, 'utf8');
  const matches = src.match(/timeout:\s*5000/g) || [];
  assert.equal(
    matches.length,
    0,
    `expected 0 remaining timeout: 5000 sites, got ${matches.length}`
  );
});

test('intelligence-cascade.cjs preserves 1 intentional timeout: 15000 site (post 87-03 dedup)', () => {
  const cascadePath = path.resolve(__dirname, '..', 'core', 'intelligence-cascade.cjs');
  const src = fs.readFileSync(cascadePath, 'utf8');
  const matches = src.match(/timeout:\s*15000/g) || [];
  assert.equal(
    matches.length,
    1,
    `expected 1 preserved timeout: 15000 site after cascade dedup, got ${matches.length}`
  );
});

// Phase 87-03 structural invariants: the shared helper exists and is called
// by both public entry points.
test('intelligence-cascade.cjs defines _runCascadeSteps shared helper (87-03)', () => {
  const cascadePath = path.resolve(__dirname, '..', 'core', 'intelligence-cascade.cjs');
  const src = fs.readFileSync(cascadePath, 'utf8');
  const defMatches = src.match(/async function _runCascadeSteps/g) || [];
  assert.equal(
    defMatches.length,
    1,
    `expected 1 _runCascadeSteps definition, got ${defMatches.length}`
  );
});

test('intelligence-cascade.cjs: runCascade + queueCascade both call _runCascadeSteps (87-03)', () => {
  const cascadePath = path.resolve(__dirname, '..', 'core', 'intelligence-cascade.cjs');
  const src = fs.readFileSync(cascadePath, 'utf8');
  // 1 definition + 2 call sites = at least 3 occurrences of "_runCascadeSteps("
  const matches = src.match(/_runCascadeSteps\(/g) || [];
  assert.ok(
    matches.length >= 3,
    `expected >= 3 _runCascadeSteps occurrences (1 def + 2 callers), got ${matches.length}`
  );
});

// ---------------------------------------------------------------------------
// Integration cross-check: brain-client.cjs uses sanitizeCypherInput at 8 sites
// and zero legacy .replace(/"/g, '\\"') patterns remain.
// ---------------------------------------------------------------------------

test('brain-client.cjs calls sanitizeCypherInput at 7 sites (plus definition)', () => {
  const brainPath = path.resolve(__dirname, '..', 'core', 'brain-client.cjs');
  const src = fs.readFileSync(brainPath, 'utf8');
  const matches = src.match(/sanitizeCypherInput\s*\(/g) || [];
  // Product fact (checked 2026-11-28): commit efa4c7650 (252-01) removed one
  // caller (`safeEntry`) with its dead counterfeit-chain path. 1 definition + 7 call
  // sites = 8. A grep of brain-client.cjs found no Cypher `${...}` interpolation that
  // skips sanitizeCypherInput (checked 2026-11-28).
  assert.ok(
    matches.length >= 8,
    `expected >= 8 sanitizeCypherInput occurrences, got ${matches.length}`
  );
});

test('brain-client.cjs has zero legacy .replace(/"/g, ...) injection patterns', () => {
  const brainPath = path.resolve(__dirname, '..', 'core', 'brain-client.cjs');
  const src = fs.readFileSync(brainPath, 'utf8');
  const matches = src.match(/\.replace\(\/"\/g/g) || [];
  assert.equal(
    matches.length,
    0,
    `expected 0 legacy double-quote escape patterns, got ${matches.length}`
  );
});

test('SEC-02 permission gate lives in resolve-brain-key.cjs', () => {
  // Quick 261005-l8g: brain-client.cjs no longer requires the resolver (there is no key to
  // resolve), so the delegation arm is gone. The invariant that remains: the resolver module
  // still owns the POSIX 0o077 mask check and short-circuits it on Windows.
  const resolverPath = path.resolve(__dirname, '..', 'core', 'resolve-brain-key.cjs');
  const resolverSrc = fs.readFileSync(resolverPath, 'utf8');
  assert.ok(
    /0o077/.test(resolverSrc),
    'resolve-brain-key.cjs must contain the SEC-02 0o077 mask check'
  );
  assert.ok(
    /process\.platform/.test(resolverSrc),
    'resolve-brain-key.cjs must short-circuit the SEC-02 check on Windows (process.platform)'
  );
});

// ---------------------------------------------------------------------------

process.stdout.write('\n');
process.stdout.write(`${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.stdout.write('FAIL\n');
  process.exit(1);
}
process.stdout.write('PASS\n');
