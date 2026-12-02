---
phase: 367-newborn-room-graph-connected-no-repair
plan: 09
subsystem: canon
tags: [or-1, canon-amendment, part-9, appendix-d-42, v1.29, cascade-rule]
requires:
  - "367-08 (the card leg that confirms decisions from answered cards)"
provides:
  - "docs/MINDRIAN-CANON.md v1.29: Part 9 widening paragraph and Appendix D entry 42"
  - "docs/CANON-PHASE-MAP.md: v1.29 history row, Phase 367 Part 9 row"
  - "tests/test-canon-entry-42-card-answer-confirm-floor.cjs (registered in tests/run-all-340.sh)"
affects:
  - "every later canon amendment (the triaged floors no longer pin the live version)"
tech-stack:
  added: []
  patterns: ["monotonic version floor at the landing version of a past amendment"]
key-files:
  created:
    - tests/test-canon-entry-42-card-answer-confirm-floor.cjs
  modified:
    - docs/MINDRIAN-CANON.md
    - docs/CANON-PHASE-MAP.md
    - tests/run-all-340.sh
    - tests/test-205-elevation-doctrine-floor.cjs
    - tests/test-canon-entry-31-two-gauge-floor.cjs
    - tests/test-canon-entry-36-shape-declaration-floor.cjs
    - tests/test-canon-entry-38-sourced-claims-floor.cjs
    - tests/test-canon-entry-39-graph-substrate-floor.cjs
    - tests/test-canon-entry-40-corpus-figures-floor.cjs
    - tests/test-canon-entry-41-supersession-narrowing-floor.cjs
    - tests/test-cirs-render-coverage-floor.cjs
    - .planning/phases/367-newborn-room-graph-connected-no-repair/367-CONTEXT.md
decisions:
  - "Task 1 checkpoint answered by the owner: Full amendment (Rec.) (367-OWNER-RULINGS-2026-11-27.md ruling 2): Version 1.29, a Part 9 paragraph, Appendix D entry 42, a floor test, the anchor moves. The proposed texts were used as written, plus one sentence naming the two chokepoint files in the Part 9 paragraph."
  - "Every version-pinned test was a guard of a PAST amendment, so none moved forward to 1.29; each now asserts a monotonic floor at its own landing version (header and footer must agree)."
  - "The Phase 367 row in the Part 9 map table has status planned, not shipped: the map defines shipped as code in main, and the 367 code is on branch work/367-graph-writes-itself."
metrics:
  duration: "about 30 min"
  completed: 2026-11-27
  tasks: 3
  files: 13
---

# Phase 367 Plan 09: canon amendment for OR-1 Summary

OR-1 is in the canon: Part 9 role 5 gains a one-input widening paragraph (an AskUserQuestion card the navigator answered in the CLI is the human approve; it lands confirmed through confirmNode, only from a host-hook record signed for that room), Appendix D entry 42 records it, and the canon steps 1.28 -> 1.29 with its map rows, a new floor test and the cascade triage, in one atomic commit.

BASE = d703d89bf2a0d428f60bde05fc6dc0381fcc0975.

## Owner answer (Task 1 checkpoint)

- The checkpoint of Task 1 was answered before this run: 367-OWNER-RULINGS-2026-11-27.md ruling 2, "Full amendment (Rec.)". No canon byte was written before that answer existed. The option ids of the plan map to `full`.
- Planner note (recorded as the plan asks): design r7 section 9 names only the Appendix D entry and a phase-map row; the repo's Amendment cascade rule and the entry 41 precedent make an amendment a version step with three obligations. The owner chose the full form.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | owner checkpoint (answered by ruling 2) | none | none |
| 2 + 3 | amendment, map rows, floor test, anchor triage (one atomic wave) | b69a96a83 | the 13 files above |

## Cascade obligations

1. Grep (`grep -l 'MINDRIAN-CANON' tests/*.cjs | xargs grep -lE 'Version:[^0-9]*1\\?\.[0-9]|Mindrian Canon v1\\?\.[0-9]'`): the same 10 files the plan lists; no new file.
2. Triage. After the version step 8 of the 10 failed, all for the live 1.28 pin. Every one guards a PAST amendment, so each pin became a monotonic floor at that amendment's landing version (from the CANON-PHASE-MAP history table), with a one-line "moved by 367-09" comment:

| File | Bucket | Before | After |
|------|--------|--------|-------|
| test-205-elevation-doctrine-floor | past (entry 34, v1.21) | `Version:\s*1\.28` | header = footer, >= 1.21 |
| test-canon-entry-31-two-gauge-floor | past (v1.19) | header/footer == 1.28 | header = footer, >= 1.19 |
| test-canon-entry-36-shape-declaration-floor | past (R16, v1.23) | == 1.28 | >= 1.23 |
| test-canon-entry-38-sourced-claims-floor | past (v1.25) | == 1.28 | >= 1.25 |
| test-canon-entry-39-graph-substrate-floor | past (v1.26) | == 1.28 | >= 1.26 |
| test-canon-entry-40-corpus-figures-floor | past (v1.27) | == 1.28 | >= 1.27 |
| test-canon-entry-41-supersession-narrowing-floor | past (v1.28) | == 1.28; map reference line == v1.28 | >= 1.28; reference line names some version (its own v1.28 history row assertion stays) |
| test-cirs-render-coverage-floor | past (R15, v1.16) | == 1.28 | >= 1.16 |
| test-canon-part-9-ratification | already a floor (>= 1.4) | unchanged | PASS |
| test-bono-verdict | already a floor (>= 1.13) | unchanged | PASS |

3. Date moved with Version: `Version: 1.29`, `Date: 2026-11-27`; footer `_Mindrian Canon v1.29 - MindrianOS Plugin_`; map reference line v1.29; the v1.29 history row is dated 2026-11-27.

## Verification

- `node tests/test-canon-entry-42-card-answer-confirm-floor.cjs`: PASS, 75 assertions (Part 9 slice, order after the entry 41 paragraph, role 5 byte-present, entry 42 body, entries 1-41 per number, frozen scalars, version >= 1.29, map rows).
- Task 2 verify (floor, `^Version: 1.29$`, no em-dash in the three files): exit 0.
- Task 3 verify loop over the 10 anchored files: 10 PASS. `bash tests/run-all-340.sh`: Passed 10, Failed 0, Skipped 0 (BASE: Passed 9; the new leg is the 10th).
- Frozen scalars MAX_K=3, DIAL_REACH_K=6, 0.70/0.15 byte-present (floor Test 6; tests/test-canon-frozen-scalars-floor.cjs in run-all-340 PASS).
- `node scripts/check-substrate.cjs --diff`: 0 before the commit.

## Regression runs (base-red rule)

List: every file of `grep -l 'MINDRIAN-CANON' tests/*.cjs` (21 at BASE, 22 after with the new floor), temp HOME, timeout 300 s each, run in this worktree before the edit and after.

- BASE: 19 PASS, 2 FAIL: tests/test-252-guard-census.cjs (census.1, census.5b), tests/test-canon-crossref-completeness.cjs (Phase 108 era assertions about Part 9 being unratified).
- After b69a96a83: 20 PASS, the same 2 FAIL with the same messages. The failing set did not grow.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Atomicity] Tasks 2 and 3 in one commit**
- **Issue:** a Task 2 commit alone would leave 8 canon floors red (the plan's own entry text and the entry 41 precedent say the wave lands as one atomic lockstep so CI never goes red).
- **Fix:** one commit b69a96a83 holds both tasks.

**2. [Rule 1 - Honest status] Phase 367 map row status planned**
- **Issue:** the plan text says status shipped "because plans 367-04 and 367-08 are on main when this plan runs"; they are on branch work/367-graph-writes-itself (not merged, not pushed). The map defines shipped as code in main.
- **Fix:** status `planned`, with a sentence that it becomes shipped at the merge. NEXT action for the merge: change the row to shipped.

**3. [Rule 1 - Bucket] no anchor moved forward**
- **Issue:** the plan expected some current-doctrine anchors to move to 1.29. Each of the 8 pinned files guards a past amendment; a forward move would repeat the defect the cascade rule describes.
- **Fix:** monotonic floors at each landing version (table above).

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

- FOUND: tests/test-canon-entry-42-card-answer-confirm-floor.cjs; docs/MINDRIAN-CANON.md contains "Version: 1.29" and "card-answer-ledger"
- FOUND commit: b69a96a83
