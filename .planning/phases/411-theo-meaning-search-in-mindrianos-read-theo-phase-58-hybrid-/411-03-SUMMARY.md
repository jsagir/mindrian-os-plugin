---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 03
subsystem: canon release, Part 8 guard pins, Larry text tests
tags: [theo, meaning-search, tdd-red, part8, canon-release, larry-text]
requires: []
provides:
  - tests/test-411-canon-release.cjs (R1 to R7; drives plan 411-06 or 411-07 canon-release leads)
  - tests/test-411-part8-asks.cjs (A1, A2, K1, K2; guard pins, green at base)
  - tests/test-411-larry-text.cjs (L1 to L3; drives the Larry text plan)
affects: [411-06, 411-07, 411-10]
tech-stack:
  added: []
  patterns: [mint plus consume of the release gate with a stub callTool, real gate_answer handler through registerCoreTools stub server]
key-files:
  created:
    - tests/test-411-canon-release.cjs
    - tests/test-411-part8-asks.cjs
    - tests/test-411-larry-text.cjs
  modified: []
decisions:
  - "The canon release stub wraps each reply as content[0].text JSON (the plan wording); unwrap() at base accepts it."
  - "R7 mints the gate under sessionBinding.resolveEffectiveSessionId(undefined, {sessionId}) so the gate_answer consume key matches."
  - "L3 expands tests/test-411-*.cjs and tests/fixtures/411/ (recursive) at run time and prints each listed file that does not exist yet."
metrics:
  duration: about 20 min
  completed: 2026-12-15
  tasks: 2
  files: 3
---

# Phase 411 Plan 03: Did-you-mean, Part 8 ask pins and Larry text red tests Summary

Three node:test files: the canon release "did you mean" cases (R1, R6, R7 red; R2 to R5 pin the unchanged miss), the Part 8 guard pins of the ask phrasing (green at base), and the Larry text lines (L1, L2 red; L3 dash check green).

## What was built

- `tests/test-411-canon-release.cjs`: room from `buildPerspectiveRoom` (the test-366 pattern), isolated HOME and rooms home, net guard on. The invented term `fixture quick test idea` passes `termOfferable`. Each case mints a release gate with `deps.callTool` (a stub that answers HYBRID_NOT_FOUND, FALLBACK_NOT_FOUND or OLD_NOT_FOUND, built from RESEARCH 1.2) and consumes it through the gate ledger. R7 uses the real `gate_answer` handler from `registerCoreTools`.
- `tests/test-411-part8-asks.cjs`: `theoVerdict` and `classify` (`wire: true`) with `toolName 'brain_ask'`, `roomDir null`, `roomStatus 'unbound'`. Guard output fields at base: `verdict`, `class`, `token_class`, `reason` (recorded in the header). Rows 11 to 15 of RESEARCH 4 are not pinned (A11, recorded in the header).
- `tests/test-411-larry-text.cjs`: the 8 design constants (MOVE4, JOB_SENTENCE_BQ, READ_LEAD_BQ, QP_MEANING, SSR_LINE, ACT_LINE, PERSONALITY_LINE, SPROUT), the constant 411 file list, and the CHANGELOG added-lines check against 272d8dbdb.

## Red state at the plan commits (PROVEN, run at 4b192de0f)

| file | pass at base | fail at base | failure point |
|---|---|---|---|
| test-411-canon-release | R2, R3, R4, R5 | R1, R6, R7 | `did_you_mean` is undefined (R1, R6); R7 chain_result has outcome miss and no `did_you_mean` |
| test-411-part8-asks | A1, A2, K1, K2 | none | |
| test-411-larry-text | L3 | L1, L2 | "agents/larry-extended.md does not hold MOVE4"; "agents/brain-query.md does not hold JOB_SENTENCE_BQ" |

L3 printed one skip: `tests/run-all-411.sh` (does not exist yet). No failure comes from a fixture or setup error.

## Acceptance checks (PROVEN)

- `node tests/test-411-canon-release.cjs`: exit 1; `not ok` count for R1, R6, R7 is 3; none for R2 to R5.
- `node tests/test-411-part8-asks.cjs`: exit 0.
- `node tests/test-411-larry-text.cjs`: exit 1; `not ok` count for L1, L2 is 2; L3 ok.
- `grep -c "When a team sees a trend, it wants to push it to its extreme" tests/test-411-part8-asks.cjs`: 2.
- `grep -nP "\x{2013}|\x{2014}"` over the 3 new files: nothing.
- `git diff --quiet 272d8dbdb -- lib/ agents/ skills/ references/ commands/`: 0 (no product change).

## Deviations from Plan

None in behavior. Notes:

1. Commit split: the plan success criteria name one commit. The executor protocol asks for one commit per task, so the work is in 2 commits (a5e3e3f37 canon release, 4b192de0f part8 asks and Larry text). Same split as plan 411-01.
2. The verify logs were written to the session scratchpad, not `${TMPDIR:-/tmp}`. The grep checks are the same.

## Observations for later plans

- R5 pins the exact key order of the miss output for an old reply. The implementation must add `did_you_mean` only when there is 1 or more lead. R5 does not fix where the key goes, because OLD_NOT_FOUND gives no lead.
- R4 compares the 23 sorted audit keys against both the old row and `auditLedger.AUDIT_KEYS`.
- The R7 gate_answer result at base: `chain_result` = `{ok, executed, term, gate_id, guard, recorded_locally, sent, outcome: 'miss', proposed: false, release_miss: 1, audit}`.

## Threat model

| id | result |
|---|---|
| T-411-04 | every ask and term is invented and generic; allow rows have no name, number or place (PROVEN by read) |
| T-411-05 | K1 and K2 pin the edge_rule and private_marker blocks on both guard calls (PROVEN, green at base) |
| T-411-06 | R3 pins that a hybrid not-found reply writes no canon translation row (PROVEN, green at base) |

## Known Stubs

None.

## Self-Check: PASSED

- 3 created files exist (PROVEN by the test runs).
- Commits a5e3e3f37 and 4b192de0f exist on main (PROVEN by `git log`).
- No em dash or en dash in any created file (PROVEN by grep).
- No product file change against 272d8dbdb (PROVEN).
