---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 04
subsystem: brain-client envelope (brain_ask compose)
tags: [theo, meaning-search, envelope, part8, tdd-green]
requires:
  - 411-01 (fixtures, base goldens, red tests B, P, M)
provides:
  - meaning and recipe row projection with bounded keys (design 2)
  - grounding.meaning on the success path and the catch path (design 3)
  - removal of the 8 hybrid top-level keys on both paths (design 6)
affects: [411-05, 411-06, 411-07]
tech-stack:
  added: []
  patterns: [pure never-throw helpers computed from the raw payload once, before the compose try]
key-files:
  created: []
  modified:
    - lib/core/brain-client.cjs
decisions:
  - "A3 (narrower option, from the plan): a row with kind undefined or null keeps the chunk projection; any other kind that is not framework or recipe is dropped."
  - "_meaningBlock is computed once before the compose try, so the success path and the catch path carry the same block."
  - "The 5-row cap counts projected rows with matched_via 'meaning' (both kinds) in input order; name rows and chunk rows always pass."
  - "Directive and method claims are not changed here (plan 411-05)."
metrics:
  duration: about 20 min (plus about 10 min of regression sweeps)
  completed: 2026-12-15
  tasks: 2
  files: 1
---

# Phase 411 Plan 04: Meaning rows, hybrid key delete and grounding.meaning Summary

lib/core/brain-client.cjs now projects Theo meaning rows (framework and recipe) by bounded keys with no match numbers, caps them at 5, deletes the 8 hybrid top-level keys on both compose paths, and adds `grounding.meaning` (fallback `{search_mode: 'lexical'}`; hybrid search_mode, pick, choices, next_methods) after option_order and before shape_source. Lexical answers stay byte-identical to the base goldens.

## What was built

Task 1 (commit 1aa659d0b):
- Constants `MEANING_ROWS_MAX = 5`, `MEANING_TEXT_MAX = 400`.
- `_projectReadNextFramework(readNext)`: the name row read_next filter, moved unchanged. The name row output is byte-identical (P6, test-brain-client-theo-rows-shape).
- `_projectGroundingRow` branches in plan order: framework meaning row, framework name row (today), recipe row (meaning only), no kind (chunk row, today), other kind (dropped).
- `_projectGroundingRows` keeps at most 5 meaning rows.

Task 2 (commit 3f492772f):
- `HYBRID_TOP_KEYS`, `MEANING_CHOICES_MAX = 3`, `NEXT_METHODS_MAX = 5`.
- Pure helpers `_isMeaningRaw`, `_isNamedRaw`, `_confidentPick` (design 3.3 rules 2 to 4), `_nextMethods` (design 3.5), `_meaningBlock` (design 3.1 to 3.5, returns null on any error).
- `_composeTheoAsk`: `meaningBlock` computed once before the try. Both paths delete `HYBRID_TOP_KEYS` after `delete out.method_context` and set `grounding.meaning` right before `stampWireFacts`. The catch path builds its grounding into a const with today's keys in today's order.

## Verification (PROVEN, run after the commits)

| check | result |
|---|---|
| test-411-byte-identity | B1 to B6 pass (B3, B6 were red) |
| test-411-projection | P1 to P6 pass (P1, P2, P4, P5 were red) |
| test-411-meaning-block | M1 to M12 pass (all were red) |
| test-411-shim | S3, S4 now pass; S1, S5 still pass; S2, S6, S7 stay red (plans 411-05, 411-06, 411-07) |
| test-411-directive | same red set as at 411-02 (D2, D4, D6, D7, D9, D10, C3, C4, S0); plan 411-05 owns it |
| test-411-contract | exit 77, 3 live fixtures absent (unchanged) |
| neighbour suites of the plan verify loop (12 files) plus test-396-wire-shape | all exit 0 |
| test-339-theo-ask-compose | fails only Arm 3a with 'tripped_by'; output identical to base except timings |
| all 210 tests that name brain-client | 22 fail after the change; the same 22 fail with the pre-411-04 brain-client.cjs; the not-ok count of each of the 18 non-411 files is equal at base and after |
| `grep -c HYBRID_TOP_KEYS` | 3 |
| `grep -c MEANING_ROWS_MAX` | 4 |
| em dash or en dash in brain-client.cjs | none |
| goldens under tests/fixtures/411 | unchanged (git status clean for tests/) |

## Deviations from Plan

None in behavior. Notes:

1. Commit split: the plan success criteria name one commit. The executor protocol asks for one commit per task, so the work is in 2 commits (1aa659d0b, 3f492772f), as in plans 411-01 to 411-03.
2. A small private helper `_copyMeaningTexts(r, out)` holds the shared definition, definition_from and job copy of the framework meaning branch and the recipe branch. It is not in the plan symbol list. It has no behavior of its own.
3. The base comparison for the regression sweep swapped lib/core/brain-client.cjs to its c7b917260 content in the working tree and restored it with `git checkout -- lib/core/brain-client.cjs` after each run (no worktree, owner ruling). The file was confirmed equal to HEAD after each restore.

## Threat model

| id | result |
|---|---|
| T-411-10 | rows capped at 5, texts at 400, names and recipe_id at 128, tier at 32, choices at 3, next_methods at 5; M10 (block at most 1,700 bytes) passes |
| T-411-11 | `_FW_ROW_STR` and `_plainObject` checks on every field; unknown kinds dropped; `_meaningBlock` and `_confidentPick` catch and return null or false |
| T-411-12 | match is not projected (P1); the 8 hybrid top-level keys are deleted on both paths (B6) |
| T-411-13 | accepted: no new wire call and no new outbound field; the block is built from Theo's own answer |

## Known Stubs

None.

## Self-Check: PASSED

- lib/core/brain-client.cjs carries `_meaningBlock`, `HYBRID_TOP_KEYS`, `MEANING_ROWS_MAX` (PROVEN by grep).
- Commits 1aa659d0b and 3f492772f exist on main (PROVEN by `git log`).
