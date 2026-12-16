---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
verified: 2026-12-17
status: PASS
branch: work/414-hook-diet rebased onto main 9907593ac (clean), main fast-forwarded to 777be7bd2
---
# Phase 414 Verification

Verdict: PASS. Every goal, target and owner ruling below has evidence; the gaps at the end are items not run or owned elsewhere, none is a failed criterion.

ROADMAP.md holds no success criteria for Phase 414 (its entry still says "Goal: To be planned", "Plans: 0 plans"). This check uses the phase's own acceptance set: design goals G1 to G4 with targets T1 to T8 (414-DESIGN.md sections 1 and 5.2) and the owner rulings OR-414-1 to OR-414-7 (414-CONTEXT.md). The ROADMAP entry needs its goal, requirements and the 8-plan list (orchestrator, after the merge).

## Goals and targets

| Criterion | Evidence | Result |
|---|---|---|
| G1 / T1 fewer hook processes per session | weight-before 302.5, weight-after 212.5 (idle, n 10); target 212.5 or less | PASS |
| G2 / T2 shipped deleted > added | ledger main..HEAD after the rebase (414 commits only): +499 -502 | PASS (margin 3 lines) |
| G3 / T3 Part 9 intake on every Stop, both flag values | test-414-stop-intake 9/0 unset and cli (run-all-414) | PASS |
| T4 Stop wait and children, flag cli | no room 137.6 ms / 10 children; room 503.9 ms / 18 children; limits 188.3 ms / 10 and 1447.4 ms / 21 | PASS |
| T5 dev-file write wait p50 | 23.9 ms (limit 100 ms) | PASS |
| T6 room .md write wait | p50 900.4 ms (Wave 0 1986.6); held write.lock p95 5988.6 ms (limit 12.5 s), 0 timeouts | PASS |
| G4 / T7 no fail-closed hook | test-414-no-fail-closed 4/0; 7 refusal sites, all on the design 3.6 allowlist | PASS |
| T8 reminder tokens per 20 turns | 0 no room, 300 room | PASS |

## Owner rulings

| Ruling | Evidence | Result |
|---|---|---|
| OR-414-1 lightness first | T1, T5, T6 above; the dispatcher is one node process | PASS |
| OR-414-2 no block for slowness, crash or doubt | T7; dispatcher turns code 2 into check_block_ignored (P5, A3) | PASS |
| OR-414-3 EGM | 414-RESEARCH.md, 414-DESIGN.md r4, Goldfish r1 to r3 with resolutions | PASS |
| OR-414-4 no collision with 412 and 413 | branch diff touches no part8, brain-client, web, persona or sanitizer file; hooks.json diff touches only the write entries and the write-scope line; 412-16 SUMMARY existed before 414-07; no 413 plan executed | PASS |
| OR-414-5 measured drop on an idle host | weight-before idle 0.70; weight-after idle 0.73 to 0.81 | PASS |
| OR-414-6 write-scope isolation blocks kept | test-414-write-scope-direct W2: V1 to V4 exit 2 with the golden text | PASS |
| OR-414-7 voice cadence with automatic revert | 414-04 and 414-05 SUMMARYs; test-414-voice-cadence 19/0; T8 | PASS |

## Phase suite
`bash tests/run-all-414.sh` on the worktree before the rebase: PASSED=40 FAILED=0 SKIPPED=0 KNOWN=6, exit 0.
On the rebased branch (head 777be7bd2): PASSED=40 FAILED=0 SKIPPED=0 KNOWN=6, exit 0. main was fast-forwarded to it with git merge --ff-only.
Known reds (each red at BASE_414 c8332b393 with the same signature; 414-08-SUMMARY.md): run-all-400.4 (100/7/5), run-all-400.5 (its 400.4 leg), test-3551-tri-polar (PreToolUse leg vs a13ab61f1), test-261029-qef-hook-timeouts (A1), test/83-hook-dispatch (4/6), test-auto-explore-fingerprint (subtest 11).

## Plan summaries on main
414-01 17cfc519f; 414-02 and 414-03 259b06184; 414-04 and 414-05 c8b3fafc6; 414-06 4604fd151; 414-07 41e88310f; 414-08 9907593ac.

## Gaps and open items
- Not run: a live Claude Code session with the new hooks.json (CLI, Desktop Code local); Cowork; Windows without Git Bash (the write-scope guard now runs there, decided in design 3.5).
- The 369 cold-start baseline was regenerated under load 8.18 after a 30-minute wait (timing values not idle).
- run-all-414 is not yet in scripts/release-lib/suite-gate.sh (owned by 412-16 or 413 W5).
- T2 margin is 3 lines.
- ROADMAP.md Phase 414 entry and STATE.md are not updated by this lane.
- Owner-held: push (review every commit ahead), real-room receipt, release.sh.
