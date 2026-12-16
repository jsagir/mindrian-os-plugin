
## From 414-02/03 (2026-12-16, all red at base)
- test-3551-tri-polar PreToolUse leg: re-base BASE_NON_STOP (a13ab61f1) past the later Part 8 matcher and guard additions.
- test-198-contract-schema: eureka_capability_job_forget schema leg.
- test-383-card-fork F4.
- test-127.3-sibling-sweep.
- 400 / 400.4 legs: one-voice, job-sentence, A8, S7, F1, V1, V2.

## From 414-04/05 (2026-12-16)
- test-3696-isolation B5b cites line 79 of scripts/check-pending-ambiguous.cjs; now line 105 (pre-existing, file unchanged since BASE_414).
- tests/test-114-turn-1-voice.sh runs a live claude --print with the real HOME and writes into ~/.mindrian (not hermetic).
- Empty <sid>.compact files are not pruned (pruneSessionDir prunes .json only).
