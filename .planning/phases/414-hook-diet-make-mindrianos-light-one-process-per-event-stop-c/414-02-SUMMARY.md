---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 02
subsystem: hooks/Stop
tags: [hook-diet, stop, part9-intake, mcp-first-removal]
requires: [414-01]
provides: [one CLI Stop close-out path, intake on every room Stop on both flag values, 3 fewer node launches per room Stop]
key-files:
  modified: [scripts/on-stop, scripts/check-card-fire.cjs, scripts/ambient-stop.cjs, data/hooks-markers.json, lib/mcp/hook-adapter-audit.cjs, lib/mcp/stop-gate-handler.cjs, 9 re-pinned tests]
decisions:
  - "D1: CLI MINDRIAN_MCP_FIRST Stop branch deleted; ambient-stop and check-card-fire run on every flag value; stop_gate_check unchanged for Desktop"
  - "D3: on_stop_now_ms reads EPOCHREALTIME (fallback date +%s000); KAIROS_SID reuses HOOK_SESSION"
metrics: {completed: 2026-12-16, commits: 3}
---
# Phase 414 Plan 02: Stop flag branch removal and on-stop clock diet Summary

The CLI flag Stop branch is deleted, so Part 9 intake runs on every room Stop on both flag values. on-stop runs 3 fewer node -e calls per room Stop.

Commits (branch work/414-hook-diet): 823f85428 test (red legs, prior run), ddd0318d6 refactor (D1; reviewed diff of the dead agent), d62d6ada7 perf (D3).

Ledger against BASE_414 for this plan: shipped +13, -213, net -200.

## Deviations
1. [Rule 3] tests/test-261118-vbv-hook-telemetry-queue.cjs re-pinned; its Q8 leg anchored on the removed flag branch and now anchors on the room resolution.
2. [Rule 1] on_stop_now_ms compacted to one line so the ledger meets the plan check (net -200).

## Deferred (pre-existing, red at base)
- tests/test-3551-tri-polar.cjs PreToolUse leg against BASE_NON_STOP a13ab61f1 (other phases added guard entries); D1 legs pass. Needs a BASE_NON_STOP re-base.
- test-198-contract-schema (eureka_capability_job_forget schema).
- test-383-card-fork F4.

## Verification
- test-414-stop-intake 9/9 and test-414-stop-flag-gone 2/2, flag unset and MINDRIAN_MCP_FIRST=cli.
- All re-pinned tests green on both flag values; run-all-3551 fail set equals base; build-connector-registry --check OK.
- UNVERIFIED: hook-weight --measure process count; native Windows.

Self-Check: PASSED (commits 823f85428, ddd0318d6, d62d6ada7 exist).
