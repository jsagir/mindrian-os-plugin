---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 03
subsystem: hooks/PostToolUse
tags: [hook-diet, dispatcher, posttool, m2]
requires: [414-01]
provides: [scripts/posttool-write-dispatch.cjs (unwired), dispatch() options event/deadlineMs/runOpts, run() for 3 guarded scripts]
affects: [414-05 (userprompt-dispatch runOpts), 414-06 (extends CHECKS), 414-07 (wires hooks.json)]
key-files:
  created: [scripts/posttool-write-dispatch.cjs, tests/test-414-posttool-dispatch.cjs, tests/fixtures/414/posttool-cases.json]
  modified: [scripts/userprompt-dispatch.cjs, scripts/memory-completion-detector.cjs, scripts/gsd-artifact-graph-hook.cjs, scripts/memory-artifact-graph-hook.cjs]
decisions:
  - "Dispatcher exports CHECKS, classify, targetPath, runChecks, handle; runChecks turns code 2 or a block decision into check_block_ignored <id>."
  - "post-write child: spawn() timeout 5500 with SIGKILL, 200 ms stdout grace, post_write_killed <ms> note; MOS_414_POST_WRITE_CMD honoured only when NODE_ENV=test."
  - "CLI of the 3 scripts keeps a synchronous process.exit(0) (runSync), not finishCli."
metrics: {completed: 2026-12-16, commits: 2, dispatcher_lines: 130}
---
# Phase 414 Plan 03: PostToolUse write dispatcher (M2 core, unwired) Summary

One node process classifies the written path once. With no gate true it prints {} and loads no check module; otherwise it runs post-write (bash child), the detector and the 2 graph hooks in order under a 12000 ms deadline, on dispatch() of userprompt-dispatch.cjs. hooks.json is not wired yet (414-07).

Commits (branch work/414-hook-diet): 5792212a6 test (red P1 to P10), 839fc9988 feat.

Ledger: this plan shipped +236, -68. Cumulative against BASE_414: +249, -281, net -32.

## Deviations
1. [Rule 1] The plan asked the 3 script CLIs to call finishCli; its async exit let the node:sqlite ExperimentalWarning reach stderr (test-400-3-room-db-scripts K3 red). The CLI now uses runSync, fs.writeSync and a synchronous process.exit(0).
2. [Rule 2] Added the post_write_killed <ms> note so P7 can measure the kill time.

## Verification
- test-414-posttool-dispatch 10/10 on both flag values; test-369-hook-require-graph 5/5.
- 400.4/400.5 dispatch tests pass alone; run-all-400.5 fail set equals base except timing legs D4 and C5, which pass alone.
- hooks.json unwired (count 0). No en or em dash.
- Known risk: P7 is load sensitive (one kill at 8445 ms under a parallel load test; envelope still sent).
- UNVERIFIED: native Windows bash resolution, host wait semantics (design 3.3).

Self-Check: PASSED (commits 5792212a6, 839fc9988 exist).
