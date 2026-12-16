---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 08
subsystem: tests/phase-acceptance
tags: [hook-diet, m7, fail-closed, aggregator, after-measure, or-414-5]
requires: ["414-07"]
provides: ["tests/test-414-no-fail-closed.cjs", "tests/run-all-414.sh", "tests/fixtures/414/weight-after.json", "T1 to T8 result table"]
affects: ["414 verification", "cut gate: run-all-414"]
key-files:
  created: [tests/test-414-no-fail-closed.cjs, tests/run-all-414.sh, tests/fixtures/414/weight-after.json]
decisions:
  - "The audit also flags done(2) and HookExit(2): both refusal forms exist in scope (review-contract-hook, admin-command-gate); both hits are on the design 3.6 allowlist."
  - "The review-contract enforce path is the function main of scripts/review-contract-hook.cjs (line 189 done(2))."
  - "Comment-only lines are not scanned (a comment cannot refuse)."
  - "A declaration encloses a hit only when its block is still open after its own line (fixes one-line arrows such as note())."
metrics: {completed: "2026-12-17", tasks: 3, commits: 2}
---
# Phase 414 Plan 08: fail-closed audit, run-all-414 and the after-measure Summary

The audit scans 40 files (every hooks.json script and every CHECKS file of both dispatchers, minus the RESEARCH 9 exclusions) and finds 7 refusal sites, all on the design 3.6 allowlist. The PostToolUse dispatcher exits 0 when a check returns code 2. `bash tests/run-all-414.sh` exits 0: PASSED=40 FAILED=0 SKIPPED=0 KNOWN=6. The idle after-measure meets every T1 to T8 target.

Commits (branch work/414-hook-diet): 23878a5af test (audit and aggregator), 351d7d34f test (after-measure fixture).

## Fail-closed audit (T7)
| File | Line | Function | Form | Allowlist |
|---|---|---|---|---|
| scripts/admin-command-gate.cjs | 70 | block | throw new HookExit(2) | yes |
| scripts/card-before-answer-hook.cjs | 85 | deny | permissionDecision 'deny' | yes |
| scripts/check-card-fire.cjs | 884 | buildEnforcementEnvelope | decision 'block' | yes |
| scripts/review-contract-hook.cjs | 189 | main (enforce path, mode off) | done(2) | yes |
| scripts/userprompt-dispatch.cjs | 110 | mergeViews | code: 2 | yes |
| scripts/userprompt-dispatch.cjs | 223 | dispatch | code: 2 | yes |
| scripts/write-scope-check.cjs | 348 | block | process.exit(2) | yes |
A0 proves the scanner flags process.exit(2) in an unlisted function and passes it in an allowlisted one, and flags a bash `exit 2` but not a commented one. No NEEDS_HUMAN: no hit outside the list.

## Known reds in run-all-414 (each red at BASE_414 c8332b393, same signature)
| Leg | Signature | BASE_414 evidence |
|---|---|---|
| tests/run-all-400.4.sh | PASSED=100 FAILED=7 KNOWN=5 | full run at BASE_414: same 7 failed legs, 100/7/5 |
| tests/run-all-400.5.sh | PASSED=5 FAILED=1 | its one failed leg is run-all-400.4 (row above) |
| tests/test-3551-tri-polar.cjs | PASS: 8 FAIL: 1 | at BASE_414 it fails earlier (dry-run leg, fixed by 414-02); the PreToolUse leg compares against a13ab61f1 and fails on the Part 8 matcher and web guard additions, not on a 414 entry (recorded as pre-existing by 414-02, deferred-items.md) |
| tests/test-261029-qef-hook-timeouts.cjs | hook-timeouts: 1 FAILED | A1 red at BASE_414 (A1 does not apply P4005) |
| test/83-hook-dispatch.test.cjs | 83-hook-dispatch: 4/6 passed | same 2 legs red at BASE_414 (timeout 2000 pin, UserPromptSubmit pin) |
| tests/test-auto-explore-fingerprint.cjs | # fail 1 | subtest 11 red at BASE_414 (SessionStart preflight entry retired in Phase 121.5) |
Load-sensitive, green alone: tests/test-261030-8vd-onstop-wait.cjs (419 ms median against a 600 ms limit), tests/test-355-theo-capture.cjs.

## T1 to T8 (Wave 0 weight-before.json, idle 0.70; after weight-after.json, idle, load 0.73 to 0.81, n 10)
| id | metric | before | after | target | result |
|---|---|---|---|---|---|
| T1 | hook processes per 20-turn session | 302.5 | 212.5 | 212.5 or less (before minus 90) | PASS (PostToolUse 125 to 35; Write 9 to 3, Edit 8 to 2 per call; every other event unchanged). hooks.json has no non-414 commit since BASE_414 on the branch. |
| T2 | shipped lines, measured ledger | | +499 -502 (net -3) | deleted > added | PASS |
| T3 | Part 9 intake on every Stop | | test-414-stop-intake 9/0 on unset and cli | green on both flag values | PASS |
| T4 | Stop wait p50, flag cli, no room | 188.3 ms (flag unset) | 137.6 ms | at or below | PASS |
| T4 | Stop wait p50, flag cli, room | 1447.4 ms (flag unset) | 503.9 ms | at or below | PASS |
| T4 | Stop node children p50, cli, no room / room | 10 / 21 (flag unset) | 10 / 18 | at or below | PASS |
| T5 | dev-file write wait p50 | 53 ms (7 entries) | 23.9 ms (1 entry) | 100 ms or less | PASS |
| T6 | room .md write wait p50 / p95 | 1986.6 / 2348.2 ms | 900.4 / 963.4 ms | p50 at or below Wave 0 | PASS |
| T6 | held write.lock p95 | 6022.8 ms, 20 timeouts | 5988.6 ms, 0 timeouts | 12.5 s or less | PASS |
| T7 | fail-closed audit | | test-414-no-fail-closed 4/0 | green | PASS |
| T8 | voice reminder tokens per 20 turns | 1500 no room, 1500 room | 0 no room, 300 room (4 lines) | 0 and 300 | PASS |
| info | SessionStart coordinator p50 (M4 revert read) | 475.1 ms | 139.5 ms | none | information only |

A first after-measure run (started at load 0.99) ended at load 4.86 and was flagged idle false. Its values agree (T1 212.5, T5 23.8 ms, T6 905.1 / 1067.1 ms). It was replaced by the idle run above.

## Shipped ledger per file (BASE_414..HEAD, shipped files only)
data/hooks-markers.json +1 -6; hooks/hooks.json +3 -63; lib/hmi/larry-identity.cjs +13 -7; lib/hmi/voice-style-log.cjs +55 -1; lib/mcp/hook-adapter-audit.cjs +2 -31; lib/mcp/stop-gate-handler.cjs +3 -14; scripts/ambient-stop.cjs +0 -41; scripts/async-artifact-auto-commit.cjs +29 -37; scripts/auto-explore-fingerprint.cjs +33 -27; scripts/check-card-fire.cjs +0 -22; scripts/check-voice-style.cjs +13 -1; scripts/frontmatter-schema-validator.cjs +28 -36; scripts/gsd-artifact-graph-hook.cjs +35 -24; scripts/intent-classifier.cjs +36 -26; scripts/memory-artifact-graph-hook.cjs +35 -26; scripts/memory-completion-detector.cjs +29 -12; scripts/on-stop +7 -100; scripts/posttool-write-dispatch.cjs +133 -0; scripts/sessionstart-coordinator.cjs +15 -0; scripts/userprompt-dispatch.cjs +29 -16; scripts/write-scope-check +0 -12. Total +499 -502. Tests apart: +2968 -824.

## EGM record (from the phase files)
Design ran Elephant (414-RESEARCH.md, 414-DESIGN.md r1 to r4) and 3 Goldfish rounds (egm-review/414-goldfish-r1 to r3 with resolutions): r2 NOT READY from all 4 reviewers; r3 0 Blockers, 8 Majors, resolved to READY FOR PLAN (design r4). Agent token counts are not recorded in the phase files (UNVERIFIED). Execution: 8 plans, sequential executors; 414-06 Task 3 and 414-07 were resumed by a second executor after the first stopped mid-plan.

## Research filing (dev-research compositing)
~/MindrianOS/research/2026-12-15-harness-lightness/2026-12-17-phase-414-result.md and the same file in ~/MindrianRooms/rethinking-mindrianos/research/2026-12-15-harness-lightness/ (both written; the room copy is not committed to the room repository by this plan).

## Deviations
1. [Rule 2] Audit patterns extended with done(2) and HookExit(2); without them 2 of the 7 refusal sites were invisible to the audit.
2. run-all-414 legs run with the flag unset, plus the cli legs the plan names; scripts/release-lib/suite-gate.sh is not edited (412-16 and 413 W5 own it).

STATUS: DONE
CHANGED: 23878a5af, 351d7d34f (files above).
VERIFIED: bash tests/run-all-414.sh exit 0 (40/0/0/6); the verify command of Task 3 prints T1 302.5 -> 212.5 and T2 shipped +499 -502, exit 0.
UNVERIFIED: a live Claude Code session with the new hooks.json; Desktop Code local and Cowork; Windows without Git Bash; agent token counts of the EGM rounds.
RISKS: T2 holds by 3 lines; any later shipped addition on this branch before the merge flips it. The 6 known reds stay in the aggregator until their own phases fix them.
NEXT: add tests/run-all-414.sh to scripts/release-lib/suite-gate.sh in the plan that owns that file (412-16 or 413 W5).

Self-Check: PASSED (23878a5af, 351d7d34f on work/414-hook-diet; the 3 created files exist).
