---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 04
subsystem: voice-telemetry
tags: [OR-414-7, voice-reminder, revert, sessionstart]
requires: ["414-01"]
provides: ["room_bound on voice-style rows", "checkReminderRevert()", "SessionStart revert call on both flag values"]
affects: ["414-05"]
key-files:
  created: [tests/test-414-voice-cadence.cjs]
  modified: [lib/hmi/voice-style-log.cjs, scripts/check-voice-style.cjs, scripts/sessionstart-coordinator.cjs, tests/test-3696-voice-log-denominator.cjs]
decisions:
  - "checkReminderRevert counts with a local glyphRate() helper instead of computeRates (computeRates omits a policy with no rows, so it cannot report the evaluated count of a version with zero misses)."
  - "R3 simulates two log rotations, so the baseline is proven to come from the mode file, not recomputed."
metrics: {completed: "2026-12-16", tasks: 2, files: 5}
---
# Phase 414 Plan 04: Voice reminder automatic revert Summary

Every voice-style row now carries room_bound (one resolveSessionRoom call per Stop, requireOwnership true). checkReminderRevert() runs at SessionStart before the MINDRIAN_MCP_FIRST branch. First run stores the version 7 glyph-miss baseline (0.008 when version 7 has under 200 evaluated rows or a null rate) in ~/.mindrian/voice-reminder-mode.json (one writer, tmp+rename). It switches to mode every when version 8 room rows reach 200 evaluated, 5 misses and more than 2x the baseline; it never re-arms.

Commits (work/414-hook-diet): 8f8b5c48e test (R1-R10 red), 4c606b890 feat.

## Verification
- test-414-voice-cadence R1-R10 10/10; test-3696-voice-log-denominator 48/0; test-198-adapter-budget 11/11; test-261029-lx3 ALL PASS; test-298-voice-log 10/0; test-369-hook-require-graph 5/0.
- Coordinator prints one JSON envelope and exits 0; 252 lines (budget 280). Only voice-style-log.cjs names the mode file. build-connector-registry --check exit 0.
- Ledger: shipped +319 -283 (plan delta +70 -2).

## Deviations
1. [Rule 3] test-3696-voice-log-denominator B5 (schema keys): room_bound added to ALLOWED_KEYS plus a boolean leg.
2. [Rule 1] glyphRate() helper instead of computeRates; counting rules unchanged.

## Deferred
- PRE-EXISTING: test-3696-isolation B5b cites line 79 of scripts/check-pending-ambiguous.cjs; now line 105, file unchanged since BASE_414.

UNVERIFIED: a live daemon under MINDRIAN_MCP_FIRST=cli.
Self-Check: PASSED.
