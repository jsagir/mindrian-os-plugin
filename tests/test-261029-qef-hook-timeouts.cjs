#!/usr/bin/env node
'use strict';

/**
 * Regression (quick 261029-qef, perf change B): hook timeouts in seconds with
 * measured budgets, and a fail-closed Part 8 egress guard.
 *
 * The fact: Claude Code reads the hooks.json "timeout" field in SECONDS
 * (docs: https://code.claude.com/docs/en/hooks, "Seconds before canceling").
 * The plugin wrote millisecond-scale numbers, so Claude Code read 3000 as 50
 * minutes and 120000 as 33 hours, and no slow hook was ever cancelled.
 *
 * DD-1: each of the 46 command hooks gets a budget in seconds. The rule is at
 * least 3 times the measured worst case, minimum 3 s, or the value the
 * orchestrator fixed (session-start 180, npm reconcile 150, coordinator 40,
 * on-stop 20). After the real-room measurement of Task 1, the raise rule moved
 * one row: post-compact (24,342 ms worst, so 74 s). The orchestrator ruling of
 * 2026-10-29 then set post-compact to 120 s (3 x 38,881 ms measured after the
 * change); the 100 s cap of the raise rule is lifted for that one hook.
 * DD-2: the Part 8 egress guard carries "onFailure": "block" so a timeout or a
 * crash blocks the Brain call. Since owner card C2 of Phase 391 (plan 391-08) the
 * web credential guard carries it too; no other hook entry has the key.
 * DD-3 / DD-4: scripts/measure-hook-cold-start.cjs and
 * scripts/check-session-start-verification.cjs read the timeout as seconds.
 *
 * Base commit for the shape check: a13ab61f1 (last change of hooks/hooks.json
 * before this quick task).
 *
 * Arms: A1 shape, A2 range, A3 three hooks above 100 s, A4 the DD-1 table,
 * A5 onFailure, A6 ambient-stop, A7 parseHookCommands unit rule,
 * A8 isNetworkCapable, A9 preflight budget check.
 *
 * Node built-ins only. CJS. No framework.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const HOOKS_JSON = path.join(ROOT, 'hooks', 'hooks.json');
const BASE_SHA = 'a13ab61f1';

// Phase 385 plan 08 removed one hooks.json entry on purpose (the operator-update
// Stop entry, a constant no-op). P385 is the one record of each deliberate change
// against the base commit. Plans 385-09, 385-10, 385-11, 385-13 and 385-14 add one item each.
const P385 = {
  removed: [
    { event: 'Stop', sub: 'operator-update.cjs' },
    { event: 'Stop', sub: 'jtbd-update.cjs" stop' },
    // Plan 385-11: the SlashCommand telemetry hook (the host sets no CLAUDE_TOOL_COMMAND, so it always skipped).
    { event: 'PostToolUse', sub: 'telemetry-command-invocation.cjs' },
    // Plan 385-13: the per-turn doctor poll Stop hook (owner ruling R1; its only effect was a side file no production code reads).
    { event: 'Stop', sub: 'hmi-compliance-poll.cjs' },
    // Plan 385-14: the operator-update PostToolUse and UserPromptSubmit hooks (owner ruling R2; the feature stays off, the script stays).
    { event: 'PostToolUse', sub: 'operator-update.cjs' },
    { event: 'UserPromptSubmit', sub: 'operator-update.cjs' },
  ],
  matcher: [
    // Plan 385-10: the query-efficiency hook no longer runs on Read (its Read result was always empty).
    { event: 'PostToolUse', sub: 'query-efficiency-telemetry.cjs', to: 'Grep|Glob' },
  ],
};
// Plan 386-36: one PreToolUse entry was ADDED on purpose (the credential-only
// hook for the web lines). P386 records it. EXPECTED stays relative: the base
// count minus the removals plus the additions, never an absolute number.
const P386 = {
  added: [
    { event: 'PreToolUse', sub: 'web-credential-guard-hook.cjs', timeout: 5 },
  ],
};
// Phase 389 plan 07 (owner card D1 APPROVE, 2026-11-08): the per-message venture hook
// (scripts/mva-detect.cjs) was REMOVED on purpose, after the first-install router was
// re-pointed to the Seed (D2). P389 records it; the count stays relative to the base.
const P389 = {
  removed: [
    { event: 'UserPromptSubmit', sub: 'mva-detect.cjs' },
  ],
};
// Phase 370 plan 06 (owner answers O6B LOG-ONLY and O8 FRONTMATTER, 2026-11-08): one
// PreToolUse entry was ADDED on purpose (the review contract hook for the Write tool).
// P370 records it. The hook runs in log-only mode: it logs rows and never blocks, and it
// carries no onFailure key. HOOK_BUDGET_REVIEW_MS is the stated latency budget of a review
// payload above the node start (arm H11 of tests/test-370-hook.cjs); it stays far below
// the timeout.
const P370 = {
  added: [
    { event: 'PreToolUse', sub: 'review-contract-hook.cjs', timeout: 3 },
  ],
};
// Plan 392-06 (owner ruling D-08, commit 25ee7a38a): the matcher of 2 entries was CHANGED
// on purpose, so the Part 8 guard and the response sanitizer also inspect the retired
// connector and every Theo route. P392 records the exact new matcher as a literal; it is
// never read from hooks/hooks.json. A lane that changes either matcher updates this literal.
const P392_MATCHER = 'mcp__(?:(?:plugin_[A-Za-z0-9_-]+_)?(?:mindrian-brain|pws-brain-mcp)__.*|[Tt]heo__.*|[Tt]heo-context__.*|claude_ai_[Tt]heo[A-Za-z0-9_-]*__.*|claude_ai_PWS_[Bb]rain__.*|[A-Za-z0-9_-]+__brain_[a-z0-9_]+)';
const P392 = {
  matcher: [
    { event: 'PreToolUse', sub: 'part8-egress-guard-hook.cjs', to: P392_MATCHER },
    { event: 'PostToolUse', sub: 'brain-response-sanitize-hook.cjs', to: P392_MATCHER },
  ],
};
// Plan 400.4-10 (QA-F11, commit 0a7cdd36a): the intent-classifier command was CHANGED on
// purpose to run node direct, with no cmd or bash step before node. P4004 records the exact
// new command as a literal; a lane that changes this command updates this literal.
const P4004 = {
  command: [
    { event: 'UserPromptSubmit', sub: 'run-hook.cmd" intent-classifier', to: 'node "${CLAUDE_PLUGIN_ROOT}/scripts/intent-classifier.cjs"' },
  ],
};
const HOOK_BUDGET_REVIEW_MS = 150;
// Phase 400.5 Path H (plan 13 contract): the six UserPromptSubmit hooks run in one dispatcher process.
// P4005 records the change against the base count: 6 entries removed, 1 entry added.
// The count stays relative to the base, never an absolute number.
const P4005 = {
  removed: [
    { event: 'UserPromptSubmit', sub: 'admin-command-gate.cjs' },
    { event: 'UserPromptSubmit', sub: 'intent-classifier.cjs"' },
    { event: 'UserPromptSubmit', sub: 'first-install-router.cjs' },
    { event: 'UserPromptSubmit', sub: 'brain-derivation-drain.cjs' },
    { event: 'UserPromptSubmit', sub: 'jtbd-update.cjs" userprompt' },
    { event: 'UserPromptSubmit', sub: 'auto-explore-drain.cjs' },
  ],
  added: [
    { event: 'UserPromptSubmit', sub: 'userprompt-dispatch.cjs', timeout: 3 },
  ],
};
// Phase 400.2.1 S5 (owner ruling 2026-11-26, "A: screen with a hook"): one PreToolUse entry was ADDED on purpose, the
// reader search guard of /mos:persona on WebSearch and WebFetch. It carries no onFailure key and fails closed inside.
const P40021 = {
  added: [
    { event: 'PreToolUse', sub: 'persona-reader-search-guard-hook.cjs', timeout: 5 },
  ],
};
// Phase 367 plan 04 (owner rulings OR-1 and OR-2, design section 6): one PostToolUse entry
// was ADDED on purpose, the host-attested card-answer hook (scripts/card-answer-ledger.cjs),
// matcher AskUserQuestion, timeout 3, no onFailure key. P367 records it.
const P367 = {
  added: [
    { event: 'PostToolUse', sub: 'card-answer-ledger.cjs', timeout: 3 },
  ],
};
// Phase 414 plan 07 (2026-12-16, M2 wiring and M5): the 7 PostToolUse write hooks run in one dispatcher
// process (scripts/posttool-write-dispatch.cjs CHECKS), and the write-scope guard runs node direct (no
// run-hook.cmd or bash step). P414 records the change against the base count: 7 entries removed, 1 added.
const P414 = {
  removed: [
    { event: 'PostToolUse', sub: 'run-hook.cmd" post-write' },
    { event: 'PostToolUse', sub: 'frontmatter-schema-validator.cjs' },
    { event: 'PostToolUse', sub: 'async-artifact-auto-commit.cjs' },
    { event: 'PostToolUse', sub: 'memory-completion-detector.cjs' },
    { event: 'PostToolUse', sub: 'auto-explore-fingerprint.cjs' },
    { event: 'PostToolUse', sub: 'gsd-artifact-graph-hook.cjs' },
    { event: 'PostToolUse', sub: 'memory-artifact-graph-hook.cjs' },
  ],
  added: [
    { event: 'PostToolUse', sub: 'posttool-write-dispatch.cjs', timeout: 15 },
  ],
  command: [
    { event: 'PreToolUse', sub: 'run-hook.cmd" write-scope-check', to: 'node "${CLAUDE_PLUGIN_ROOT}/scripts/write-scope-check.cjs"' },
  ],
};
// Phase 416 (code review F2): one SessionStart entry was ADDED on purpose, matcher resume. A resumed talk must record
// its id, or chat and the screens can read two different rooms after /clear.
const P416 = {
  added: [
    { event: 'SessionStart', sub: 'sessionstart-attach-room.cjs', timeout: 5 },
  ],
};
const EXPECTED = 46 - P385.removed.length - P389.removed.length + P386.added.length + P370.added.length + P40021.added.length
  - P4005.removed.length + P4005.added.length + P367.added.length - P414.removed.length + P414.added.length + P416.added.length;

let failed = 0;
function check(name, fn) {
  try {
    const r = fn();
    if (r && r.skip) { process.stdout.write('  SKIP ' + name + ': ' + r.skip + '\n'); return; }
    process.stdout.write('  ok ' + name + '\n');
  } catch (err) {
    failed += 1;
    process.stderr.write('  FAIL ' + name + '\n    ' + (err && err.message ? err.message : err) + '\n');
  }
}
function must(cond, msg) { if (!cond) throw new Error(msg); }

// DD-1 final table: [event, command substring, seconds]. Row 11 (post-compact)
// was raised from 8 to 74 by the measurement of Task 1, then set to 120 by the
// orchestrator ruling (3 x 38,881 ms).
const TABLE = [
  ['SessionStart', 'sessionstart-npm-reconcile.cjs', 150],
  ['SessionStart', 'sessionstart-post-update-preflight.cjs', 12],
  ['SessionStart', 'run-hook.cmd" session-start', 180],
  ['SessionStart', 'sessionstart-coordinator.cjs', 40],
  ['SessionStart', 'sessionstart-attach-room.cjs', 5],
  ['SessionStart', 'sessionstart-reference-now-seed.cjs', 5],
  ['SessionStart', 'check-pending-breakthrough.cjs', 3],
  ['SessionStart', 'check-pending-ambiguous.cjs', 3],
  ['SessionStart', 'gsd-graph-derive-drain.cjs', 5],
  ['SessionStart', 'agentshield-sessionstart-scan.cjs', 8],
  ['PreCompact', 'run-hook.cmd" pre-compact', 6],
  ['PostCompact', 'run-hook.cmd" post-compact', 120],
  ['Stop', 'run-hook.cmd" on-stop', 20],
  ['Stop', 'gsd-graph-derive-sweep.cjs', 5],
  ['Stop', 'check-card-fire.cjs', 5],
  ['Stop', 'check-voice-style.cjs', 5],
  ['Stop', 'ambient-stop.cjs', 5],
  ['SessionEnd', 'session-end-presence.cjs', 3],
  // Phase 414 plan 07: write-scope-check runs node direct (M5).
  ['PreToolUse', 'scripts/write-scope-check.cjs"', 3],
  ['PreToolUse', 'part8-egress-guard-hook.cjs', 5],
  ['PreToolUse', 'card-before-answer-hook.cjs', 3],
  ['PreToolUse', 'web-credential-guard-hook.cjs', 5],
  ['PreToolUse', 'review-contract-hook.cjs', 3],
  ['PreToolUse', 'persona-reader-search-guard-hook.cjs', 5],
  // Phase 414 plan 07 (M2 wiring): the 7 write rows (each 5) became one dispatcher row, 15.
  ['PostToolUse', 'posttool-write-dispatch.cjs', 15],
  ['PostToolUse', 'query-efficiency-telemetry.cjs', 3],
  ['PostToolUse', 'brain-response-sanitize-hook.cjs', 5],
  ['PostToolUse', 'card-answer-ledger.cjs', 3],
  // Phase 400.5 Path H (plan 13 contract): the six UserPromptSubmit hooks run in one dispatcher process.
  // The six rows (admin 3, intent-classifier 5, router 3, drain 3, jtbd userprompt 3, auto-explore 3)
  // became one dispatcher row; node direct, 400.3-15 pattern (no cmd or bash step before node).
  ['UserPromptSubmit', 'userprompt-dispatch.cjs', 3],
  ['FileChanged', 'run-hook.cmd" on-file-changed', 3],
  ['CwdChanged', 'run-hook.cmd" on-cwd-changed', 45],
  ['SubagentStop', 'run-hook.cmd" on-agent-complete', 45],
  ['TaskCompleted', 'run-hook.cmd" on-task-complete', 45],
];

function flatten(doc) {
  const out = [];
  for (const event of Object.keys(doc.hooks || {})) {
    for (const group of doc.hooks[event] || []) {
      for (const h of group.hooks || []) out.push({ event, group, h });
    }
  }
  return out;
}

function stripKeys(node) {
  if (Array.isArray(node)) return node.map(stripKeys);
  if (node && typeof node === 'object') {
    const o = {};
    for (const k of Object.keys(node)) {
      if (k === 'timeout' || k === 'onFailure') continue;
      o[k] = stripKeys(node[k]);
    }
    return o;
  }
  return node;
}

const doc = JSON.parse(fs.readFileSync(HOOKS_JSON, 'utf8'));
const entries = flatten(doc).filter((e) => e.h.type === 'command');

console.log('hook-timeouts (quick 261029-qef)');

check('A1 shape: only timeout and onFailure differ from ' + BASE_SHA, () => {
  const r = spawnSync('git', ['show', BASE_SHA + ':hooks/hooks.json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (r.error || r.status !== 0) return { skip: 'git unavailable' };
  const base = JSON.parse(r.stdout);
  // Apply the deliberate Phase 385, Phase 389, plan 392-06 and plan 400.4-10 changes
  // (P385, P389, P392, P4004) to the base before the comparison.
  const removedAll = P385.removed.concat(P389.removed).concat(P414.removed);
  for (const ev of Object.keys(base.hooks || {})) {
    base.hooks[ev] = (base.hooks[ev] || []).filter((group) => !(group.hooks || []).some((h) =>
      removedAll.some((x) => x.event === ev && typeof h.command === 'string' && h.command.indexOf(x.sub) !== -1)));
    for (const group of base.hooks[ev]) {
      for (const m of P385.matcher.concat(P392.matcher)) {
        if (m.event === ev && (group.hooks || []).some((h) => typeof h.command === 'string' && h.command.indexOf(m.sub) !== -1)) {
          group.matcher = m.to;
        }
      }
      for (const c of P4004.command.concat(P414.command)) {
        if (c.event !== ev) continue;
        for (const h of group.hooks || []) {
          if (typeof h.command === 'string' && h.command.indexOf(c.sub) !== -1) h.command = c.to;
        }
      }
    }
  }
  // Plan 386-36, plan 370-06 and plan 367-04: take the deliberate additions (P386, P370, P367) out of the
  // current document before the comparison, because the base commit does not hold them.
  const addedAll = P386.added.concat(P370.added).concat(P40021.added).concat(P367.added).concat(P414.added).concat(P416.added);
  const current = JSON.parse(JSON.stringify(doc));
  for (const ev of Object.keys(current.hooks || {})) {
    current.hooks[ev] = (current.hooks[ev] || []).filter((group) => !(group.hooks || []).some((h) =>
      addedAll.some((x) => x.event === ev && typeof h.command === 'string' && h.command.indexOf(x.sub) !== -1)));
  }
  must(JSON.stringify(stripKeys(current)) === JSON.stringify(stripKeys(base)),
    'hooks.json differs from ' + BASE_SHA + ' in more than timeout and onFailure');
});

check('A2 every command hook timeout is an integer from 1 to 180', () => {
  must(entries.length === EXPECTED, 'expected ' + EXPECTED + ' command hooks, found ' + entries.length);
  for (const e of entries) {
    const t = e.h.timeout;
    must(Number.isInteger(t) && t >= 1 && t <= 180, e.event + ' ' + e.h.command + ' has timeout ' + t);
  }
});

check('A3 exactly three hooks above 100 s: npm reconcile 150, session-start 180, post-compact 120', () => {
  const big = entries.filter((e) => e.h.timeout > 100).map((e) => e.h.command.replace(/^.*[\\/]/, '') + '=' + e.h.timeout).sort();
  must(big.length === 3, 'hooks above 100 s: ' + big.join(', '));
  const npm = entries.find((e) => e.h.command.indexOf('sessionstart-npm-reconcile.cjs') !== -1);
  const ss = entries.find((e) => e.h.command.indexOf('run-hook.cmd" session-start') !== -1);
  must(npm && npm.h.timeout === 150, 'npm reconcile timeout is ' + (npm && npm.h.timeout));
  must(ss && ss.h.timeout === 180, 'session-start timeout is ' + (ss && ss.h.timeout));
  const pc = entries.find((e) => e.h.command.indexOf('run-hook.cmd" post-compact') !== -1);
  must(pc && pc.h.timeout === 120, 'post-compact timeout is ' + (pc && pc.h.timeout));
});

check('A4 the DD-1 table matches every entry exactly once', () => {
  must(TABLE.length === EXPECTED, 'table has ' + TABLE.length + ' rows');
  const used = new Set();
  for (const [event, sub, secs] of TABLE) {
    const hit = entries.filter((e) => e.event === event && e.h.command.indexOf(sub) !== -1);
    must(hit.length === 1, 'row ' + event + ' ' + sub + ' matches ' + hit.length + ' entries');
    must(!used.has(hit[0]), 'entry matched twice: ' + sub);
    used.add(hit[0]);
    must(hit[0].h.timeout === secs, event + ' ' + sub + ' timeout is ' + hit[0].h.timeout + ', table says ' + secs);
  }
  must(used.size === entries.length, 'rows cover ' + used.size + ' of ' + entries.length + ' entries');
});

// Phase 400.5 Path H (plan 13 contract): the six UserPromptSubmit hooks run in one dispatcher process.
check('A4b the dispatcher CHECKS hold the six removed scripts with their argv', () => {
  const { CHECKS } = require('../scripts/userprompt-dispatch.cjs');
  const want = [
    ['admin-command-gate', 'scripts/admin-command-gate.cjs', []],
    ['intent-classifier', 'scripts/intent-classifier.cjs', []],
    ['first-install-router', 'scripts/first-install-router.cjs', []],
    ['brain-derivation-drain', 'scripts/brain-derivation-drain.cjs', []],
    ['jtbd-update', 'scripts/jtbd-update.cjs', ['userprompt']],
    ['auto-explore-drain', 'scripts/auto-explore-drain.cjs', []],
  ];
  must(CHECKS.length === want.length, 'CHECKS has ' + CHECKS.length + ' entries');
  want.forEach(([id, file, argv], i) => {
    must(CHECKS[i].id === id, 'CHECKS[' + i + '].id is ' + CHECKS[i].id + ', expected ' + id);
    must(CHECKS[i].file === file, id + ' file is ' + CHECKS[i].file);
    must(JSON.stringify(CHECKS[i].argv) === JSON.stringify(argv), id + ' argv is ' + JSON.stringify(CHECKS[i].argv));
  });
});

check('A5 no hook has onFailure; the three guard hooks are each wired once (log-only, 261215-q02)', () => {
  // Owner card C2 of Phase 391 (answer APPLY, 2026-11-08, plan 391-08) added the web
  // credential guard to the Part 8 egress guard. Phase 400.2.1 (owner ruling 2026-11-26,
  // "Fail closed, plus an off switch") added the persona reader search guard. No observer
  // hook carries the key. Quick 261215-q02 (owner ruling 2026-12-15, "do not block
  // anything"): onFailure block is removed from the three guard entries, so a guard
  // timeout or crash never blocks. No entry carries an onFailure key now.
  const withKey = entries.filter((e) => Object.prototype.hasOwnProperty.call(e.h, 'onFailure'));
  for (const tail of ['part8-egress-guard-hook.cjs', 'web-credential-guard-hook.cjs', 'persona-reader-search-guard-hook.cjs']) {
    const guard = entries.filter((e) => e.h.command.indexOf(tail) !== -1);
    must(guard.length === 1, tail + ' entries: ' + guard.length);
    must(!Object.prototype.hasOwnProperty.call(guard[0].h, 'onFailure'), tail + ' onFailure is ' + JSON.stringify(guard[0].h.onFailure));
  }
  must(withKey.length === 0, 'entries with an onFailure key: ' + withKey.length);
});

check('A5b P370 the review contract hook: Write matcher, timeout 3, no onFailure, budget far below the timeout', () => {
  const hit = entries.filter((e) => e.h.command.indexOf('review-contract-hook.cjs') !== -1);
  must(hit.length === 1, 'review-contract-hook entries: ' + hit.length);
  must(hit[0].event === 'PreToolUse', 'event is ' + hit[0].event);
  must(hit[0].group.matcher === 'Write', 'matcher is ' + hit[0].group.matcher);
  must(hit[0].h.timeout === 3, 'timeout is ' + hit[0].h.timeout);
  must(!Object.prototype.hasOwnProperty.call(hit[0].h, 'onFailure'), 'the hook must not carry onFailure');
  must(10 * HOOK_BUDGET_REVIEW_MS <= hit[0].h.timeout * 1000,
    'ten times the review budget (' + (10 * HOOK_BUDGET_REVIEW_MS) + ' ms) exceeds the timeout (' + (hit[0].h.timeout * 1000) + ' ms)');
});

// Phase 400.2.1: the stated latency budget of one reader search guard call on the worst-case room (12 reading-list
// files of 256 KiB, the largest reading list, plus 200 team files and 2,000 artifacts). Measured cold p95 373 to 615 ms
// on 2026-11-26 (three runs, n=10 to 20, WSL2), recorded in 400.2.1-RESEARCH.md; tests/test-40021-reader-search-hook.cjs
// H9 measures it again on every run. The margin is five times, not ten: the worst case reads about 3 MiB of text.
const HOOK_BUDGET_READER_MS = 1000;
check('A5c P40021 the reader search guard: WebSearch and WebFetch matcher, timeout 5, no onFailure (log-only, 261215-q02), budget far below the timeout', () => {
  const hit = entries.filter((e) => e.h.command.indexOf('persona-reader-search-guard-hook.cjs') !== -1);
  must(hit.length === 1, 'reader search guard entries: ' + hit.length);
  must(hit[0].event === 'PreToolUse', 'event is ' + hit[0].event);
  must(hit[0].group.matcher === '^(?:WebSearch|WebFetch)$', 'matcher is ' + hit[0].group.matcher);
  must(hit[0].h.timeout === 5, 'timeout is ' + hit[0].h.timeout);
  // Quick 261215-q02: onFailure block removed (a guard timeout never blocks).
  must(!Object.prototype.hasOwnProperty.call(hit[0].h, 'onFailure'), 'onFailure is ' + JSON.stringify(hit[0].h.onFailure));
  must(5 * HOOK_BUDGET_READER_MS <= hit[0].h.timeout * 1000,
    'five times the reader budget (' + (5 * HOOK_BUDGET_READER_MS) + ' ms) exceeds the timeout (' + (hit[0].h.timeout * 1000) + ' ms)');
});

check('A6 ambient-stop keeps timeout 5 and async true', () => {
  const a = entries.find((e) => e.h.command.indexOf('ambient-stop.cjs') !== -1);
  must(a, 'no ambient-stop entry');
  must(a.h.timeout === 5, 'ambient-stop timeout is ' + a.h.timeout);
  must(a.h.async === true, 'ambient-stop is not async');
});

const measure = require(path.join(ROOT, 'scripts', 'measure-hook-cold-start.cjs'));

check('A7 parseHookCommands reads the timeout as seconds', () => {
  const parsed = measure.parseHookCommands(HOOKS_JSON);
  must(parsed.length === EXPECTED, 'parsed ' + parsed.length + ' entries');
  for (const e of parsed) {
    must(e.timeout_ms === e.declared_timeout * 1000, e.command + ': timeout_ms ' + e.timeout_ms + ' for declared ' + e.declared_timeout);
    must(typeof e.timeout_unit_note === 'string' && e.timeout_unit_note.indexOf('read as seconds') !== -1, e.command + ': note ' + e.timeout_unit_note);
  }
  const synth = (n) => measure.parseHookCommands({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'x', timeout: n }] }] } })[0];
  must(synth(120).timeout_ms === 120000, '120 did not give 120000');
  must(synth(999).timeout_ms === 999000, '999 did not give 999000');
  const legacy = synth(1000);
  must(legacy.timeout_ms === 1000, '1000 did not stay 1000');
  must(String(legacy.timeout_unit_note).indexOf('legacy milliseconds') !== -1, 'legacy note missing: ' + legacy.timeout_unit_note);
  must(synth(3000).timeout_ms === 3000, '3000 did not stay 3000');
});

check('A8 isNetworkCapable is true only for the npm reconcile hook', () => {
  must(typeof measure.isNetworkCapable === 'function', 'isNetworkCapable is not exported as a function');
  const parsed = measure.parseHookCommands(HOOKS_JSON);
  const yes = parsed.filter((e) => measure.isNetworkCapable(e));
  must(yes.length === 1 && yes[0].command.indexOf('sessionstart-npm-reconcile.cjs') !== -1,
    'network-capable entries: ' + yes.map((e) => e.command).join(' | '));
  const ss = parsed.find((e) => e.command.indexOf('run-hook.cmd" session-start') !== -1);
  must(ss && measure.isNetworkCapable(ss) === false, 'session-start is wrongly network-capable');
});

check('A9 the preflight budget check reads seconds', () => {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'qef-a9-'));
  try {
    const verifyHome = path.join(tmpBase, 'verify-home');
    fs.mkdirSync(verifyHome, { recursive: true });
    function run(timeout) {
      const root = fs.mkdtempSync(path.join(tmpBase, 'root-'));
      fs.mkdirSync(path.join(root, 'hooks'), { recursive: true });
      const copy = JSON.parse(JSON.stringify(doc));
      if (timeout !== null) {
        for (const g of copy.hooks.SessionStart) {
          for (const h of g.hooks) if (h.command.indexOf('sessionstart-post-update-preflight.cjs') !== -1) h.timeout = timeout;
        }
      }
      fs.writeFileSync(path.join(root, 'hooks', 'hooks.json'), JSON.stringify(copy, null, 2));
      const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'check-session-start-verification.cjs'), '--json'], {
        cwd: ROOT, encoding: 'utf8',
        env: Object.assign({}, process.env, { CHECK_SESSION_START_ROOT: root, MOS_SESSION_VERIFY_HOME: verifyHome }),
      });
      let parsed;
      try { parsed = JSON.parse(r.stdout); } catch (e) { throw new Error('checker stdout is not JSON: ' + String(r.stdout).slice(0, 200) + ' stderr ' + String(r.stderr).slice(0, 200)); }
      return (parsed.violations || []).map((v) => v.id);
    }
    must(run(null).indexOf('preflight-timeout-budget') === -1, 'the real hooks.json trips preflight-timeout-budget');
    must(run(13).indexOf('preflight-timeout-budget') !== -1, 'timeout 13 does not trip preflight-timeout-budget');
    must(run(12000).indexOf('preflight-timeout-budget') !== -1, 'timeout 12000 does not trip preflight-timeout-budget');
  } finally {
    try { fs.rmSync(tmpBase, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  }
});

if (failed === 0) {
  console.log('hook-timeouts: ALL PASS');
  process.exit(0);
}
console.log('hook-timeouts: ' + failed + ' FAILED');
process.exit(1);
