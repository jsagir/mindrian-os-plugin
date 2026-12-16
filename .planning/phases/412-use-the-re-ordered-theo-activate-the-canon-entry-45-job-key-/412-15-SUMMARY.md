---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 15
subsystem: suggest-next
tags: [job-key, suggest_next, chain-offer, job-fit-words, census]
requires:
  - 412-12 (theo-ask jobScopeFor, scopedWithFallback)
  - 412-09 (theo-additive-keys wording constants)
provides:
  - readNestSection (sensors.cjs), shared by resolveNextMoveCore and suggest_next
  - suggest_next job_id input (pinned ids plus any string; an unpinned id is dropped by jobScopeFor, never refused)
  - job pick before the chain offer; nest_provenance in the reply only when a scope was picked
  - chainOfferForReach(reach, {jobScope, onScope}) through scopedWithFallback; narrowed nest; job_fit_words
affects: [412-16]
key-files:
  created:
    - tests/test-412-suggest-next-job.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-15-codex.md
  modified:
    - lib/mcp/tools/sensors.cjs
    - lib/brain/chain-recommender.cjs
    - lib/mcp/brain-composition-census.cjs
    - tests/test-270-tool-schema-budget.cjs
    - tests/test-412-wording.cjs
decisions:
  - "412-15: SN6 counts the room.db opens of the recipe-offer check (theo-recipe-offers.cjs, Phase 409) apart; the bound of 2 holds for the job pick and the next-move read"
  - "412-15: job-fit words are made digit-free for display (_digitFree: a parenthetical with a digit is dropped, a whole number below one hundred is spelled, other digit runs are dropped); the recommendation and the job pick do not change"
  - "412-15: clause order follows Theo's chain steps; by_step rows are matched by step name, by position only when a row has no step name"
metrics:
  completed: 2026-12-16
---

# Phase 412 Plan 15: suggest_next job by relevance and job-fit words Summary

The session was cut after the red commit with the implementation uncommitted. It resumed on 2026-12-16: the uncommitted work passed its tests, the sweep showed no new red, and the implementation was committed.

## TDD Gate Compliance

RED d82beb0a5 (test) before GREEN c7a51b178 (feat). Codex fixes b3932c73f.

## Sweep (77 files naming suggest_next, the census, the chain recommender, plus every test-412)

8 reds, each pre-existing with the same failure signature at d82beb0a5 (checked in a detached worktree): test-198-contract-schema, test-222-readonly-rank, test-252-guard-census, test-36925-next-move, test-3696-one-next-move, test-3696-operation-doctrine, test-400.4-one-voice (V1, V5, H2 to H4: the recipe offer takes next_move), test-larry-intent-match (killed at the 300 s timeout in both trees).

## Codex

1 round: 0 Blockers, M1 (digits reached the words through "5 Whys", "90 days", "Hughes 1983"), m1 (clause order followed the row order), m2 (chat-state coverage). All fixed in b3932c73f with legs W10c and SN1 m2.

STATUS: DONE
CHANGED: lib/mcp/tools/sensors.cjs; lib/brain/chain-recommender.cjs; lib/mcp/brain-composition-census.cjs; tests/test-270-tool-schema-budget.cjs; tests/test-412-suggest-next-job.cjs; tests/test-412-wording.cjs; reviews/412-15-codex.md. Commits d82beb0a5, c7a51b178, b3932c73f.
VERIFIED: every test-412 file PASS; test-c8j, test-270, test-254 PASS; sweep reds all pre-existing with the same signature; both committed bits false; no em or en dash in the changed files.
UNVERIFIED: no live Theo call; the channel bit was never true outside test seams.
RISKS: _digitFree drops a digit run inside a name ("Blue Ocean 2024 edition" reads "Blue Ocean edition"); words only, never the method pick.
NEXT: execute plan 412-16 (run-all-412 aggregator, release gate, full sweep with the differential check).
