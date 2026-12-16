---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 07
subsystem: hooks/hooks.json
tags: [hook-diet, m2-wiring, m5, write-scope, or-414-6]
requires: ["414-01", "414-06"]
provides: ["one PostToolUse Write|Edit|MultiEdit entry (posttool-write-dispatch.cjs, timeout 15)", "write-scope-check through node", "tests/test-414-write-scope-direct.cjs", "tests/fixtures/414/exit2-probe"]
affects: ["414-08 (audit scope reads the final hooks.json)"]
key-files:
  created: [tests/test-414-write-scope-direct.cjs, tests/fixtures/414/exit2-probe]
  modified: [hooks/hooks.json, data/arbitration-rule-catalogue.json, tests/test-414-posttool-dispatch.cjs, tests/test-run-hook-cmd.cjs, test/83-hook-dispatch.test.cjs, test/83-write-scope-check.test.cjs, tests/test-261029-qef-hook-timeouts.cjs, tests/test-389-hook-unwire.cjs, tests/test-auto-explore-fingerprint.cjs, tests/test-402-hook-stdout-shape.cjs, tests/fixtures/369/hook-cold-start-baseline.json]
  deleted: [scripts/write-scope-check]
decisions:
  - "test-402: the per-entry skip row of async-artifact-auto-commit moves to the dispatcher row (the check now runs inside it)."
  - "test-run-hook-cmd: the exit-code contract is probed with exit2-probe plus an inline exit-0 probe in a temp plugin tree."
  - "test-346 needed no edit: its normalizer maps the node command to scripts/write-scope-check.cjs, which the catalogue now names."
metrics: {completed: "2026-12-17", tasks: 3, commits: 2}
---
# Phase 414 Plan 07: write dispatcher wired, write-scope without the bash hop Summary

hooks.json has one PostToolUse Write|Edit|MultiEdit entry, `node "${CLAUDE_PLUGIN_ROOT}/scripts/posttool-write-dispatch.cjs"` with timeout 15 and no async key, in place of the 7 write entries. The PreToolUse write-scope entry runs `node "${CLAUDE_PLUGIN_ROOT}/scripts/write-scope-check.cjs"` (timeout 3). The bash wrapper is gone. The new command gives the 414-01 golden code, stdout and stderr for V1 to V4 (exit 2, OR-414-6 blocks kept) and A1 to A5 (exit 0). One Write or Edit now starts 1 node process for the write hooks, not 7.

Commits (branch work/414-hook-diet): f63647e66 test (red W1, W3, D1, D2; W2 green as expected), 9f62b462f feat (the one Wave 2 commit: hooks.json, wrapper deletion, catalogue line, probe, every re-pin, the 369 baseline).

Gate: 412-16-SUMMARY.md exists (Task 1 step 0). 413 has no executed plan (no W1 in flight).

## Ledger (BASE_414 c8332b393, committed)
Shipped +499, -502, net -3 (hooks.json +3 -63, wrapper -12). Tests +2639, -824. The 414-06 projection (P_D 510 > P_A 507) holds: deleted exceeds added by 3.

## Re-pins (design 7.2 Wave 2)
- tests/test-run-hook-cmd.cjs: temp tree with hooks/run-hook.cmd, scripts/exit2-probe and an exit-0 probe; 8/0.
- test/83-hook-dispatch.test.cjs: node on write-scope-check.cjs exits 0 on empty stdin; command is the node form; wrapper absent. 4/6, the same 2 legs red as at BASE_414 (timeout 2000 pin, UserPromptSubmit intent-classifier pin).
- test/83-write-scope-check.test.cjs: runs node on the .cjs file; 8/8.
- tests/test-261029-qef-hook-timeouts.cjs: P414 block (7 removed, 1 added at 15, write-scope command), applied in EXPECTED, A1 and the table. A2 to A9 green; A1 red as at BASE_414 (A1 does not apply P4005).
- tests/test-389-hook-unwire.cjs: PostToolUse and PostToolUse:Write minus 6; green.
- tests/test-auto-explore-fingerprint.cjs subtest 10: fingerprint is in the dispatcher CHECKS and the dispatcher entry is in hooks.json; subtest 11 red as at BASE_414 (known in run-all-3551).
- tests/test-402-hook-stdout-shape.cjs: reads hooks.json at run time; skip row re-keyed; 94 passed, 0 failed, 9 skipped; the dispatcher prints one JSON object on bound, unbound and no_room.
- tests/fixtures/369/hook-cold-start-baseline.json: 32 entries; dispatcher p50 100.3 ms p95 165.7 ms; write-scope p50 109.1 ms p95 161.4 ms; tree unchanged. Measured at load 8.18 (1-min) after a 30-minute wait with no idle window (load 1.6 to 8.5; other lanes ran tests). The timing values are not idle values.
- Grep of tests that read hooks.json and name a write hook: tests/test-370-hook.cjs, lib/memory/minto-debounce-consumer-census.test.cjs, lib/core/state-version.cjs and lib/memory/run-feynman-tests.cjs only name the scripts in comments or run them as CLIs; no re-pin needed. tests/test-3551-tri-polar.cjs was re-pinned by 414-02.

## Verification (worktree, both flag values unless stated)
- test-414-write-scope-direct 3/0; test-414-posttool-dispatch 15/0; test-414-stop-intake, stop-flag-gone, voice-cadence green; test-346 19/19; test-369-hook-require-graph 5/0; juq top-level green; test-198-adapter-budget 11/11; test-r1-posttooluse-interceptor-spike green.
- Known red, same as BASE_414: 83-hook-dispatch (4/6), qef A1, auto-explore subtest 11, 3551-tri-polar PreToolUse leg (Part 8 matcher and guard additions after a13ab61f1; recorded by 414-02).
- run-all-400.4 100/7/5 known (same 7 legs as BASE_414); run-all-400.5 5/1 (the 400.4 leg); run-all-3551 63/5 (same leg set as 7291d0553; the cli run had one extra sub-leg red, test-355-theo-capture 34/2, which passes alone 36/0: load flake).
- node scripts/build-connector-registry.cjs --check exit 0.

## Deviations
1. [Rule 3] test-run-hook-cmd: an exit-0 probe is written inline in the temp tree, so the allow-path assertion stays (the plan names only the exit-2 probe).
2. The 369 baseline was regenerated on a non-idle host (plan: idle, wait up to 30 minutes). The wait ran 30 minutes; the load is recorded above.

## Three surfaces
CLI and Desktop Code local: 1 node process per Write or Edit for the write hooks; write-scope without bash. Cowork: same as the CLI. Desktop chat: no hooks, no change. Windows without Git Bash: the write-scope guard now runs (decided, design 3.5, T-414-27).

STATUS: DONE
CHANGED: f63647e66, 9f62b462f (files above).
VERIFIED: the commands above.
UNVERIFIED: a live Claude Code session that fires the new entries (hooks.json change); Windows without Git Bash; idle timing of the 369 baseline.
RISKS: the dispatcher timeout is 15 s for all 7 checks together; a slow post-write plus a held write.lock uses most of it (P8 pins 12.6 s).
NEXT: 414-08 audit, aggregator and after-measure.

Self-Check: PASSED (f63647e66, 9f62b462f on work/414-hook-diet; tests/test-414-write-scope-direct.cjs and tests/fixtures/414/exit2-probe exist).
