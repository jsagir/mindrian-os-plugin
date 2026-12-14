---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 01
subsystem: brain-client envelope tests
tags: [theo, meaning-search, goldens, tdd-red, part8]
requires: []
provides:
  - tests/fixtures/411/fixtures.cjs (shared invented fixtures for every 411 test)
  - 9 base goldens of today's brain_ask envelope (captured at code equal to 272d8dbdb)
  - red tests that drive plan 411-04 (B3, B6, P1, P2, P4, P5, M1 to M12)
affects: [411-04, 411-05, 411-06, 411-07]
tech-stack:
  added: []
  patterns: [base-guarded golden capture with a double-run determinism check, getter-based deep-copy fixture exports]
key-files:
  created:
    - tests/fixtures/411/fixtures.cjs
    - tests/fixtures/411/capture-goldens.cjs
    - tests/fixtures/411/golden-compose-chunk.json
    - tests/fixtures/411/golden-compose-named.json
    - tests/fixtures/411/golden-compose-alias.json
    - tests/fixtures/411/golden-compose-shaped.json
    - tests/fixtures/411/golden-compose-catch.json
    - tests/fixtures/411/golden-compose-unreachable.json
    - tests/fixtures/411/golden-ask-incumbent.json
    - tests/fixtures/411/golden-ask-lexical.json
    - tests/fixtures/411/golden-shim-lexical.json
    - tests/test-411-byte-identity.cjs
    - tests/test-411-projection.cjs
    - tests/test-411-meaning-block.cjs
  modified: []
decisions:
  - "Fixture copy uses structuredClone, not a JSON round trip, so the NaN score of case M3 reaches the composer as NaN."
  - "Fixture constants are exported as getters that return a fresh deep copy on every read."
  - "The projection and meaning-block tests point MINDRIAN_BRAIN_URL at 127.0.0.1:9, so a stray wire call stays local."
metrics:
  duration: about 25 min
  completed: 2026-12-14
  tasks: 2
  files: 14
---

# Phase 411 Plan 01: Fixtures, base goldens and red envelope tests Summary

Invented fixtures, 9 base goldens of today's brain_ask envelope (base-guarded against 272d8dbdb, double-run deterministic), and three node:test files whose byte-identity pins pass at base while every new-behavior case fails.

## What was built

- `tests/fixtures/411/fixtures.cjs`: the 24 exports of the plan (constants, deps builders, lexical, hybrid and fallback payload builders, `meaningRow`, `recipeRow`, `neighbour`, `confidentRows`). All names, texts and scores are invented. Key order follows RESEARCH 1.1.
- `tests/fixtures/411/capture-goldens.cjs`: a base guard (`git diff --quiet 272d8dbdb` on the 4 guarded files), an isolated HOME, the capture server, 6 compose seams, 2 `ask()` seams and the shim over stdio. It runs every seam twice and writes nothing on a difference.
- 9 goldens, JSON text with a 2-space indent and one final newline.
- `tests/test-411-byte-identity.cjs` (B1 to B6), `tests/test-411-projection.cjs` (P1 to P6), `tests/test-411-meaning-block.cjs` (M1 to M12). Top-level `test()` calls only; each name starts with its case id.

## Base check

`git diff --stat 272d8dbdb HEAD -- lib scripts bin tests` was empty before the capture (PROVEN). The guarded-file check printed 0 (PROVEN).

## Red state at the plan commit (PROVEN, run at b51c2e870)

| file | pass at base | fail at base |
|---|---|---|
| test-411-byte-identity | B1, B2, B4, B5 | B3, B6 |
| test-411-projection | P3, P6 | P1, P2, P4, P5 |
| test-411-meaning-block | none | M1 to M12 |

Each failure is on the new-behavior assertion (no `grounding.meaning`, hybrid top-level keys still present, recipe and concept rows still projected as chunk rows, 7 meaning rows kept, long fields kept). No failure comes from a fixture error.

## Deviations from Plan

None in behavior. Notes:

1. Commit split: the plan success criteria name one commit. The executor protocol asks for one commit per task, so the work is in 2 commits (f97a17b00 fixtures and goldens, b51c2e870 tests). The acceptance check "a second capture after the first commit gives the same bytes" was run after both commits: `git diff --exit-code -- tests/fixtures/411/` exited 0.
2. golden-compose-catch.json and golden-compose-unreachable.json are byte-identical (1,399 bytes each). Both paths give `chain_status: 'unreachable'`, empty options and the same grounding keys at base. They stay two seams, as A1 states. After plan 411-04 they can differ only if the catch path and the success path diverge.
3. The capture script also gives `theo_health` an `{ok: true}` reply, because the shim pre-warms with it (pattern of tests/test-tr-shim.cjs).

## Observations for later plans

- golden-shim-lexical.json has no `method_context` key: with no bound room, the shim's auto method context adds nothing. Plan 411-06 S6 needs a pin fixture to get one.
- At base, `ask()` infers the rung from QUESTION (`rung_source: 'inferred'`, `problem_type_source: 'heuristic'`). The ask goldens pin that.
- '/mos:fixture-alpha' is not in the plugin command registry, so `filterMethodCommands` drops it and every option has `commands: []`. This is base behavior and is pinned.

## Threat model

| id | result |
|---|---|
| T-411-01 | grep for real names and email shapes over tests/fixtures/411 and tests/test-411-*.cjs: nothing (PROVEN) |
| T-411-02 | base guard plus double-run check in capture-goldens.cjs; a third run after the commits gave no diff (PROVEN) |
| T-411-03 | HOME, USERPROFILE, MINDRIAN_ROOMS_HOME in a mkdtemp folder in the capture script and in all 3 tests (PROVEN by read) |

## Known Stubs

None.

## Self-Check: PASSED

- 14 created files exist (PROVEN by `ls`).
- Commits f97a17b00 and b51c2e870 exist on main (PROVEN by `git log`).
- No em dash or en dash in any created file (PROVEN by grep).
- No change under lib/ or scripts/mindrian-brain-mcp-client.cjs against 272d8dbdb (PROVEN).
