---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 09
subsystem: tests (live contract leg against local Theo)
tags: [theo, meaning-search, live-leg, contract, part8, secrets-safe]
requires:
  - 411-02 (test-411-contract.cjs, red until the live fixtures exist)
  - 411-05 (meaning directive and the composer block)
  - 411-08 (brain_ask description and 267 pins)
provides:
  - tests/fixtures/411/capture-live.cjs (one-time live capture, not a test)
  - 3 live contract fixtures from real Theo bytes (confident, unsure, fallback)
  - test-411-contract PASS on real Theo bytes (MEAN-18)
affects: [411-10]
tech-stack:
  added: []
  patterns: [secrets in memory only and passed only in the child env; redaction of child text; forced encoder fallback through a scratch dist copy with no models folder]
key-files:
  created:
    - tests/fixtures/411/capture-live.cjs
    - tests/fixtures/411/live-confident.json
    - tests/fixtures/411/live-unsure.json
    - tests/fixtures/411/live-fallback.json
  modified: []
decisions:
  - "The plugin modules load with HOME and the rooms home in a scratch folder; the Theo child keeps the real env (built before the isolation), so Theo finds its own secrets file and models."
  - "Leg B polls theo_health until the encoder status is files_missing before the 1 brain_ask call, so the fallback reason is deterministic (no encoder_loading race)."
  - "A fixture body that holds any secret value is refused before the write (second guard beside the post-run secret check)."
metrics:
  duration: about 20 min
  completed: 2026-12-15
---

# Phase 411 Plan 09: Live leg against local Theo Summary

One live run of local Theo with THEO_HYBRID_SEARCH=1 gave a confident answer, a not-confident answer and a forced encoder_files_missing fallback; the contract test replays all 3 real replies and passes (exit 0).

## Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Live capture against local Theo, flag on, forced fallback | 2b3a5a8a7 | tests/fixtures/411/capture-live.cjs, tests/fixtures/411/live-*.json |
| 2 | Contract replay and the live leg record | 2b3a5a8a7 (same commit, per the plan) | this SUMMARY |

## Live leg (MEAN-18)

- Run: 1 run, 2026-12-15, no retry needed. Capture exit 0 (all 3 fixtures written).
- Theo build_stamp (from theo_health): sha 1eae3bc2dfac468604129bfd563aef96c53f1972, builtAt 2026-12-14T22:14:20.995Z, dirty true. Theo HEAD at the run was 67e22b6e. So the dist does not equal HEAD (RISKS K-08). The fixtures record the stamp.
- Encoder: leg A status ready within the 20 polls (no warm-up call). Leg B status files_missing.
- brain_ask calls: 6 in total. Leg A 5 (limit 6), leg B 1.

| # | Leg | Question (invented, guard verdict allow) | search_mode | Kind |
| - | --- | ---------------------------------------- | ----------- | ---- |
| 1 | A | When a team sees a trend, it wants to push it to its extreme | hybrid | unsure (captured) |
| 2 | A | what method helps a team decide | hybrid | unsure |
| 3 | A | what method helps test the riskiest assumption first | hybrid | unsure |
| 4 | A | When a team studies a market, it wants to find the job a customer hires a product for | hybrid | unsure |
| 5 | A | which method helps find the root cause of a recurring problem | hybrid | confident (captured) |
| 6 | B | what method helps a team decide | lexical | fallback, vector_unavailable.reason encoder_files_missing (captured) |

- Confident pick: Root Cause Analysis. Vector rank 1 (0.891 vs 0.874), fulltext rank 1 (6.01 vs 5.33), both anchors ruled.
- Unsure pick (question 1): Trending to the Absurd is M[0] with fulltext rank 1 but vector rank 2; Harnessing Trends Method has vector rank 1 by 0.0002 and a draft fulltext anchor. Rule 3.3 condition 2 fails, so confident is false.
- Contract test: `node tests/test-411-contract.cjs` exit 0, "PASS (3 live fixtures)". Compose and shim paths pass for all 3.
- Wire shape against RESEARCH 1.1: the hybrid reply keys are answer_mode, rows, search_mode, encoder, fusion, candidates, neighbours, query_truncated, query_terms, effective_top_k, diagnostics (the RESEARCH order; no shaped keys, no script_coverage on an English question). The fallback reply keys are the lexical keys plus encoder and vector_unavailable. No difference found.

## Observation for the owner (not a failure)

The canonical trend question (design 10 step 3, first question) is not confident on real Theo bytes: the two sources disagree on rank 1 by a vector margin of 0.0002. 4 of the 5 leg A questions were unsure. This is data for RISKS K-02 (the precision of the confident rule is a guess); the rule is strict in practice. No code change in this plan.

## Verification

- `node tests/fixtures/411/capture-live.cjs`: exit 0, 3 fixtures written.
- Secret check (node script in the session scratch folder; reads the env file in memory, scans every file in tests/fixtures/411/ and the capture output for every value of 8 or more characters): "secret check: clean".
- `grep -c '/home/' tests/fixtures/411/capture-live.cjs`: 0. No `/home/` and no personal name in the live fixtures.
- `grep -nP "\x{2013}|\x{2014}"` on the script and the 3 fixtures: no match.
- Each fixture has exactly the keys question, captured_at, theo_build_stamp, reply.
- `node tests/test-411-contract.cjs`: exit 0.
- `git log -1 --format=%s` at the task commit: "test(411-09): live leg against local Theo with meaning search on; contract fixtures".

## Deviations from Plan

### Auto-added

**1. [Rule 2 - Determinism] Leg B waits for encoder status files_missing**
- Found during: Task 1.
- Issue: a brain_ask call right after start can answer encoder_loading (RESEARCH 7 names the race).
- Fix: up to 20 theo_health polls (500 ms) until files_missing, then the 1 brain_ask call. theo_health is not a brain_ask call, so the call limit holds.
- Commit: 2b3a5a8a7.

**2. [Rule 2 - Security] Pre-write secret refusal and both delimiters redacted**
- Issue: Theo's own env parser accepts `KEY: value` lines as well as `KEY=value` (Theo src/connection/credentials.ts).
- Fix: the redaction list takes values from both line forms; a fixture body that holds any value is refused before the write.
- Commit: 2b3a5a8a7.

Otherwise the plan ran as written. Tasks 1 and 2 share one commit, as the plan says.

## Known Stubs

None.

## Threat Flags

None. The run sent only the 6 fixed invented questions; each passed guard.theoVerdict before the send; no room was bound.

## Self-Check: PASSED

- FOUND: tests/fixtures/411/capture-live.cjs, live-confident.json, live-unsure.json, live-fallback.json.
- FOUND: commit 2b3a5a8a7.
