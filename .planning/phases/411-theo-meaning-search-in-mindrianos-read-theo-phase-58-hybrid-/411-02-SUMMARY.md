---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 02
subsystem: brain-client directive, method claims, brain_ask shim, live contract tests
tags: [theo, meaning-search, tdd-red, part8, shim, directive]
requires: [411-01]
provides:
  - tests/test-411-directive.cjs (D1 to D10, C1 to C4, S0; drives plan 411-05)
  - tests/test-411-shim.cjs (S1 to S7; drives plans 411-04, 411-05, 411-08 and the description text plan)
  - tests/test-411-contract.cjs (live contract replay; exit 0, 1 or 77)
affects: [411-04, 411-05, 411-08, 411-09, 411-10]
tech-stack:
  added: []
  patterns: [one shared stdio shim per node:test file with a before hook, a plain CJS script for exit 77, an optional fixture folder argument to check the replay on invented copies]
key-files:
  created:
    - tests/test-411-directive.cjs
    - tests/test-411-shim.cjs
    - tests/test-411-contract.cjs
  modified: []
decisions:
  - "The shim child env equals the golden capture env (HOME, USERPROFILE, PATH, MINDRIAN_BRAIN_URL, MINDRIAN_BRAIN_KEY, MINDRIAN_ROOMS_HOME), so S1 compares against golden-shim-lexical.json with no env drift."
  - "S6 builds the pin fixture with pinDigest and asserts validateMethodPin gives no error, so the fixture has the loadPin shape. The target field of the method context is `framework`."
  - "test-411-contract accepts an optional folder argument (default tests/fixtures/411). It is used only to check the replay path on invented copies."
  - "S7 checks that the description contains the H13 sentence, not that it ends with it."
metrics:
  duration: about 25 min
  completed: 2026-12-15
  tasks: 2
  files: 3
---

# Phase 411 Plan 02: Directive, claims, shim path and live contract red tests Summary

Three test files: the directive and claims rules of design 4 and 5 with the S0 source check, the brain_ask shim path over stdio against the capture server, and the live contract replay that skips with exit 77 while the live fixtures are absent.

## What was built

- `tests/test-411-directive.cjs`: node:test, top-level `test()` calls only. It drives `bc._test._composeTheoAsk` with the 411 fixtures, OPT `{rung: 'IllDefined', meaningDirective: true}` and BARE `{rung: 'IllDefined'}`. The claims cases call `bc._test._attachFrameworkClaims` with a spy that answers one served owner claim. S0 runs `git grep -l -F meaningDirective -- lib scripts bin hooks`.
- `tests/test-411-shim.cjs`: node:test with one shim process and one capture server (before and after hooks). The method reads answer ERR_BODY. S5 collects every brain_ask argument object and every captured call over S1 to S4. S6 runs `methodContextForAsk` in process with an invented valid pin and a stub brain client. S7 holds the design 8.2 text as one constant.
- `tests/test-411-contract.cjs`: a plain CJS script. For each present live fixture it composes in process and replays through the shim. It checks the envelope kind and the design 3.2 shape. Exit 1 on a failed check, else 77 when a file is absent, else 0.

## Red state at the plan commits (PROVEN, run at 1d428b65f)

| file | pass at base | fail at base |
|---|---|---|
| test-411-directive | D1, D3, D5, D8, C1, C2 | D2, D4, D6, D7, D9, D10, C3, C4, S0 |
| test-411-shim | S1, S5 | S2, S3, S4, S6, S7 |
| test-411-contract | exit 77, 3 SKIPPED lines | none |

Failure points (PROVEN by the logs): D2 gets the chain shape; D6 and D9 get `framework_source: 'named'` from a meaning row; D7 gets the chain shape from a false tie; D10 first fails on D2 (catch); C3 and C4 make 1 read; S0 finds no file; D4, S2, S3 and S4 find no `grounding.meaning` (plan 411-04); S6 targets 'Fixture Lens Alpha'; S7 does not find the 8.2 text. No failure comes from a fixture or setup error.

D4, D6, D9, C2, S3 and S4 are not named in the plan red check. Their state at base is recorded above.

## Acceptance checks (PROVEN)

- `node tests/test-411-directive.cjs`: exit 1; `not ok` count for D2, D7, S0, C3, C4 is 5; none for D1, D3, D8, C1.
- `node tests/test-411-shim.cjs`: exit 1; `not ok` count for S2, S6, S7 is 3; none for S1, S5.
- `node tests/test-411-contract.cjs`: exit 77; the output names live-confident.json, live-unsure.json and live-fallback.json as absent.
- `grep -c "Close in meaning: A, B." tests/test-411-shim.cjs`: 1.
- `grep -nP "\x{2013}|\x{2014}"` over the 3 new files: nothing. test-411-larry-text L3 is ok.
- `git diff --quiet 272d8dbdb -- lib scripts bin hooks`: exit 0 (no product change).
- Replay path check: 3 invented copies (built from fixtures.cjs) in a scratchpad folder, passed as the folder argument: exit 1, each file fails on "top-level hybrid key encoder is absent" (plan 411-04 behavior). The copies were deleted after the run.

## Deviations from Plan

None in behavior. Notes:

1. Commit split: the plan success criteria name one commit. The executor protocol asks for one commit per task, so the work is in 2 commits (97b3dc581 directive, 1d428b65f shim and contract). Same split as plans 411-01 and 411-03.
2. The verify logs were written to the session scratchpad, not `${TMPDIR:-/tmp}`. The grep checks are the same.
3. test-411-contract takes an optional fixture folder argument. The plan does not name it. It lets the replay path run on invented copies; the default behavior is as specified.

## Observations for later plans

- tests/test-tr-shim.cjs H13 asserts that the brain_ask description ENDS WITH the branch Y sentence. Design 8.2 appends text after that sentence, so H13 goes red when the description plan lands. That plan must change H13 to a contains check. S7 here already uses a contains check.
- S6 at base: the auto method context takes the first chain option. After plan 411-08 it must put `guided.framework` first when `framework_source` is 'meaning'.
- C2 passes at base because the first framework row is the meaning pick. After plan 411-05 it must still pass through the new target rule (design 5 step 2).
- The shim legs show no `method_context`: the method reads answer ERR_BODY, so the auto context is null.

## Threat model

| id | result |
|---|---|
| T-411-07 | S5 asserts the brain_ask arguments are exactly {question} or {question, shape} and no captured call holds meaningDirective (PROVEN green at base) |
| T-411-08 | D4 pins the off switch; D1 and D7 pin that a named method wins over a lead (D1 green, D7 red at base, as planned) |
| T-411-09 | D7 and C3 pin that a lead is never a named mention and gets no claims without the opt (red at base, as planned) |

All wire calls go to tests/helpers/brain-capture-server.cjs; the directive test sets MINDRIAN_BRAIN_URL to 127.0.0.1:9 (PROVEN by read). All names are invented (`Fixture ...`); a grep for personal names and email shapes found nothing.

## Known Stubs

None.

## Self-Check: PASSED

- 3 created files exist (PROVEN by the test runs).
- Commits 97b3dc581 and 1d428b65f exist on main (PROVEN by `git log`).
- No em dash or en dash in any created file (PROVEN by grep).
- No product file change against 272d8dbdb (PROVEN).
