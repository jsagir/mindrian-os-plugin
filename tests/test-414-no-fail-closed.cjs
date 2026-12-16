#!/usr/bin/env node
'use strict';
/*
 * Phase 414 plan 08: the fail-closed audit (M7, design 3.6, G4, T7, OR-414-2).
 *
 *   A0  self-check: the scanner flags process.exit(2) in a function that is not on the allowlist,
 *       and does not flag the same line inside an allowlisted file-plus-function pair.
 *   A1  scope: every script that hooks.json names and every `file` of the CHECKS arrays of
 *       userprompt-dispatch.cjs and posttool-write-dispatch.cjs, minus the RESEARCH 9 exclusions.
 *   A2  audit: no refusal pattern outside the design 3.6 allowlist.
 *   A3  pin: the PostToolUse dispatcher exits 0 when a check returns code 2 (check_block_ignored).
 *
 * Patterns: exit(2), exitCode = 2, code: 2, permissionDecision, decision: 'block', the JSON-quoted
 * "decision":"block", done(2), HookExit(2), and for bash files `exit 2`. Comment-only lines are not scanned (a comment
 * cannot refuse). A hit's function is the nearest preceding declaration at a lower indentation;
 * a top-level hit has function <top>.
 * Output "PASS <ID>: <text>" or "FAIL <ID>: <text> -- <why>"; exit 1 on any FAIL. Hyphens only.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const HOOKS_JSON = path.join(REPO, 'hooks', 'hooks.json');

// Design 3.6: the only places that may refuse, keyed by file plus function name.
const ALLOW = [
  ['scripts/write-scope-check.cjs', 'block'],
  ['scripts/review-contract-hook.cjs', 'main'],
  ['scripts/check-card-fire.cjs', 'buildEnforcementEnvelope'],
  ['scripts/card-before-answer-hook.cjs', 'deny'],
  ['scripts/admin-command-gate.cjs', 'block'],
  ['scripts/userprompt-dispatch.cjs', 'hostView'],
  ['scripts/userprompt-dispatch.cjs', 'mergeViews'],
  ['scripts/userprompt-dispatch.cjs', 'dispatch'],
];

// RESEARCH section 9, quick 261215-q02 and Phase 412 scope: not scanned here.
const EXCLUDED = new Set([
  'scripts/part8-egress-guard-hook.cjs',
  'scripts/web-credential-guard-hook.cjs',
  'scripts/persona-reader-search-guard-hook.cjs',
  'scripts/brain-response-sanitize-hook.cjs',
  'scripts/part8-egress-telemetry-drain.cjs',
  'scripts/brain-derivation-drain.cjs',
  'lib/core/brain-client.cjs',
]);
function excluded(rel) { return EXCLUDED.has(rel) || /^lib\/core\/part8-[^/]+\.cjs$/.test(rel); }

const JS_PATTERNS = [
  /\bexit\(\s*2\s*\)/,
  /\bexitCode\s*=\s*2\b/,
  /\bcode\s*:\s*2\b/,
  /\bpermissionDecision\b/,
  /\bdecision\s*:\s*['"]block['"]/,
  /"decision"\s*:\s*"block"/,
  // Two more refusal forms found in scope (414-08): a done(2) helper and a thrown HookExit(2).
  /\bdone\(\s*2\s*\)/,
  /\bHookExit\(\s*2\s*\)/,
];
const BASH_PATTERNS = [/(^|[\s;&|(])exit\s+2(?![\w.])/];

let passed = 0;
let failed = 0;
async function leg(id, text, fn) {
  try {
    await fn();
    passed += 1;
    console.log('PASS ' + id + ': ' + text);
  } catch (e) {
    failed += 1;
    const msg = e && e.message ? e.message.split('\n')[0] : String(e);
    console.log('FAIL ' + id + ': ' + text + ' -- ' + msg);
  }
}

function isBash(rel, text) {
  if (/\.(c|m)?js$/.test(rel)) return false;
  return /^#!.*\b(bash|sh)\b/.test(text) || !/\.\w+$/.test(rel);
}

function indentOf(line) { return line.match(/^\s*/)[0].replace(/\t/g, '  ').length; }

const DECL = [
  /^\s*(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/,
  /^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/,
  /^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*$/,
  /^\s*(?:function\s+)?([A-Za-z_][\w]*)\s*\(\)\s*\{/,
];
const NOT_A_NAME = new Set(['if', 'for', 'while', 'switch', 'catch', 'with', 'return', 'function']);

function functionOf(lines, idx) {
  const ind = indentOf(lines[idx]);
  for (let i = idx - 1; i >= 0; i -= 1) {
    const l = lines[i];
    if (!l.trim() || indentOf(l) >= ind) continue;
    // A declaration encloses the hit only when its block is still open after its own line.
    if ((l.match(/\{/g) || []).length <= (l.match(/\}/g) || []).length) continue;
    for (const re of DECL) {
      const m = re.exec(l);
      if (m && !NOT_A_NAME.has(m[1])) return m[1];
    }
  }
  return '<top>';
}

function isCommentLine(line, bash) {
  const t = line.trim();
  if (bash) return t.startsWith('#');
  return t.startsWith('//') || t.startsWith('*') || t.startsWith('/*');
}

function scanText(rel, text) {
  const bash = isBash(rel, text);
  const pats = bash ? JS_PATTERNS.concat(BASH_PATTERNS) : JS_PATTERNS;
  const lines = text.split('\n');
  const hits = [];
  lines.forEach((line, i) => {
    if (isCommentLine(line, bash)) return;
    if (pats.some((re) => re.test(line))) hits.push({ file: rel, line: i + 1, fn: functionOf(lines, i), text: line.trim().slice(0, 120) });
  });
  return hits;
}

function allowed(hit) { return ALLOW.some(([f, fn]) => f === hit.file && fn === hit.fn); }

function hookScripts() {
  const doc = JSON.parse(fs.readFileSync(HOOKS_JSON, 'utf8'));
  const out = new Set();
  for (const ev of Object.keys(doc.hooks || {})) {
    for (const g of doc.hooks[ev] || []) {
      for (const h of g.hooks || []) {
        const c = String(h.command || '');
        const rh = /run-hook\.cmd"?\s+([A-Za-z0-9_.-]+)/.exec(c);
        if (rh) { out.add('scripts/' + rh[1]); continue; }
        const m = /\$\{CLAUDE_PLUGIN_ROOT\}\/([^"\s]+)/.exec(c);
        if (m) out.add(m[1]);
      }
    }
  }
  return out;
}

function scope() {
  const files = hookScripts();
  for (const d of ['userprompt-dispatch.cjs', 'posttool-write-dispatch.cjs']) {
    for (const c of require(path.join(REPO, 'scripts', d)).CHECKS) files.add(c.file);
  }
  return Array.from(files).filter((f) => !excluded(f)).sort();
}

async function main() {
  await leg('A0', 'the scanner flags exit(2) outside the allowlist and passes the same line in an allowlisted function', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nfc414-'));
    try {
      const body = "'use strict';\nfunction helper() {\n  process.exit(2);\n}\nfunction block() {\n  process.exit(2);\n}\n";
      fs.writeFileSync(path.join(tmp, 'probe.cjs'), body);
      const text = fs.readFileSync(path.join(tmp, 'probe.cjs'), 'utf8');
      const a = scanText('scripts/probe-not-allowed.cjs', text);
      assert.equal(a.length, 2, 'hits ' + JSON.stringify(a));
      assert.equal(a.filter((h) => !allowed(h)).length, 2, 'an unlisted file must flag both');
      const b = scanText('scripts/write-scope-check.cjs', text);
      const flagged = b.filter((h) => !allowed(h));
      assert.deepStrictEqual(flagged.map((h) => h.fn), ['helper'], 'allowlisted block() must pass, helper() must flag');
      const sh = scanText('scripts/probe-sh', '#!/usr/bin/env bash\n# exit 2 in a comment\nexit 2\n');
      assert.equal(sh.length, 1, 'bash exit 2 ' + JSON.stringify(sh));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  let files = [];
  await leg('A1', 'scope holds every hooks.json script and every CHECKS file, minus the exclusions', () => {
    files = scope();
    const missing = files.filter((f) => !fs.existsSync(path.join(REPO, f)));
    assert.deepStrictEqual(missing, [], 'scope files missing on disk');
    assert.ok(files.length >= 30, 'scope count ' + files.length);
    for (const f of ['scripts/posttool-write-dispatch.cjs', 'scripts/write-scope-check.cjs', 'scripts/intent-classifier.cjs', 'scripts/post-write', 'scripts/auto-explore-fingerprint.cjs']) {
      assert.ok(files.includes(f), f + ' not in scope');
    }
    console.log('  scope: ' + files.length + ' files');
  });

  await leg('A2', 'no refusal pattern outside the design 3.6 allowlist', () => {
    const bad = [];
    for (const f of files) bad.push(...scanText(f, fs.readFileSync(path.join(REPO, f), 'utf8')).filter((h) => !allowed(h)));
    assert.deepStrictEqual(bad.map((h) => h.file + ':' + h.line + ' ' + h.fn + ' ' + h.text), []);
  });

  await leg('A3', 'the PostToolUse dispatcher exits 0 when a check returns code 2', async () => {
    const d = require(path.join(REPO, 'scripts', 'posttool-write-dispatch.cjs'));
    const checks = [{ id: 'fake2', file: 'fake', argv: [], budgetMs: 2000,
      load: () => ({ run: async () => ({ code: 2, stdout: '', stderr: 'blocked by fake2' }) }) }];
    const r = await d.runChecks('{}', checks, { processStartMs: Date.now() });
    assert.equal(r.code, 0, 'code ' + r.code);
    assert.ok(/check_block_ignored fake2/.test(r.stderr), 'stderr ' + r.stderr);
  });
}

main().then(() => {
  console.log('test-414-no-fail-closed: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
}, (e) => {
  console.log('FAIL harness: ' + (e && e.stack ? e.stack : e));
  process.exit(1);
});
