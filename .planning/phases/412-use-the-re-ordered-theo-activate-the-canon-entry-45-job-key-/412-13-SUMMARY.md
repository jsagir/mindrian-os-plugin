---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 13
subsystem: canon
tags: [canon, part8, job-key, need-text, counsel, jobk]
requires:
  - 412-07 (guard step 1f, needTextVerdict)
  - 412-11 (callTool scope decision, no redirects, unscoped fallback)
  - quick 261215-q02 (lib/core/part8-disposition.cjs, RUNTIME_BLOCKS false)
provides:
  - Appendix D entry 45 Amendment 1 (ACTIVATION PENDING CONDITIONS), DRAFT pending Canon Custodian signature (plan 412-20)
  - Appendix D entry 48, the need-text channel (ACTIVATION PENDING COUNSEL, not in force), DRAFT
  - Appendix D entry 49, the owner rulings of 2026-12-15 (the guard records, it does not stop a request), DRAFT
  - canon v1.31 (header, footer, phase map reference, Phase 412 row, v1.31 history row)
  - docs/legal/412-counsel-brief.md with Appendix A (12 section kinds, the job to section rule, the request_id pattern)
  - tests/test-412-canon-text.cjs X1 to X8
affects: [412-16, 412-19, 412-20]
tech-stack:
  added: []
  patterns:
    - "canon copy by script from design 7.1 to 7.3 with the R table read from the test (one source for the replacements)"
    - "a canon leg that also pins the code constant it names (X8 reads RUNTIME_BLOCKS and ALWAYS_REFUSED_CLASSES)"
key-files:
  created:
    - tests/test-412-canon-text.cjs
    - docs/legal/412-counsel-brief.md
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-13-codex.md
  modified:
    - docs/MINDRIAN-CANON.md
    - docs/CANON-PHASE-MAP.md
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/deferred-items.md
decisions:
  - "412-13: entry 49 (added by the main session) lists 4 kept refusals: brain_write, a real credential hit in an outgoing web query, a real room-detail hit in a persona reader search, and the OR-414-6 write-scope room isolation blocks. The persona reader hit was not in the brief; the code (quick 261215-q02) keeps it, so the canon names it."
  - "412-13: Appendix A lists the job to section map that the guard computes (_sectionForJob): the first section kind whose main job is the job id, else strategy. 3 section kinds (competitive-analysis, funding, personas) are on the closed list but no job gives them."
  - "412-13: Codex Blockers in plan draft text (R5, R9, R10, entry 49) were fixed in-plan, tests first. Blockers in verbatim design sentences were not rewritten (plan rule) and go to the owner at the plan 20 reading."
  - "412-13: continuation paragraphs of entries 45, 48 and 49 are indented 4 spaces so they stay inside the numbered item."
metrics:
  duration: about 70 min (2026-12-16)
  completed: 2026-12-16
  tasks: 3
  files: 6
requirements-completed: [JOBK-24]
---

# Phase 412 Plan 13: Canon text of Phase 412 Summary

The canon now holds entry 45 Amendment 1 (the job key on Theo's existing nest reads), entry 48 (the need-text channel, pending counsel) and entry 49 (the owner rulings of 2026-12-15 and the code that enforces them). Each passage carries the line "DRAFT pending Canon Custodian signature (plan 412-20)". The canon is v1.31. The counsel brief is in docs/legal/412-counsel-brief.md. The Part 8 text is byte-unchanged.

## Tasks

| # | Task | Commits |
|---|------|---------|
| 1 | Red canon text test (X1 to X7) | 2e17eccb5 |
| 2 | Canon entry 45 Amendment 1, entry 48, v1.31, phase map, counsel brief | b057f9a1f |
| 3 | (added by the main session) Draft Appendix D entry 49, the owner rulings of 2026-12-15 | e978fa401 (red X8), 732df00fc |
| 2b | Codex round 1, Blocker fixes in the plan draft text | 0e9b10ae9 (red), a487cf6ec (fix), 0efb5294c (review file, deferred items) |

## What the text says

- Entry 45 Amendment 1: design 7.1 verbatim, with R1 (a caller scope is not sent; the guard records and does not stop the request) and R2 (a scoped redirect is sent again without the scope). Marked ACTIVATION PENDING CONDITIONS.
- Entry 48: design 7.2 verbatim, with R3, R4, R5 and R6. Marked ACTIVATION PENDING COUNSEL, not in force.
- Entry 49: quotes "do not block anything" and "Part 8 cannot supersede the Mindrian world". Enforcement: lib/core/part8-disposition.cjs RUNTIME_BLOCKS = false; every would-be refusal sends the request and tries to write one disclosure line. Kept refusals: brain_write ("the Brain stores nothing", 2026-11-08), a real credential hit in an outgoing web query, a real room-detail hit in a persona reader search, the write-scope room isolation blocks (OR-414-6). Part 8 text unchanged.
- Counsel brief: design 7.3 verbatim with R7 to R10, Appendix A, the counsel signature block in the annex format. docs/legal/job-key-fixed-values-annex.md is unchanged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Accuracy] Appendix A section kinds with the computed job map**
- **Found during:** Task 2
- **Issue:** The first draft wrote "from the job X" beside each section kind. Three section kinds share understand-market, so the text did not say which kind is sent.
- **Fix:** Appendix A lists the 12 kinds in Theo order, then the rule and the 20-row job to section table computed by the guard's _sectionForJob from tests/fixtures/412/pin-nest-contract.json.
- **Commit:** b057f9a1f

**2. [Rule 1 - Accuracy] Codex round 1 Blockers in plan draft text (R5, R9, R10, entry 49)**
- **Found during:** Codex review
- **Issue:** R5 and R9 claimed a medicine-domain and state-file check on the words leg (the code checks a bound room whose folder can be read). R9 said each check records its result (the guard stops at the first failed check). R10 said the plugin never attaches room content to a Theo request (operational Theo tools carry room content by design). Entry 49 promised a written line (a failed write is swallowed).
- **Fix:** Tests first (0e9b10ae9), then the text (a487cf6ec). The R table in the test now holds the corrected R5, R9 and R10 texts.
- **Files modified:** docs/MINDRIAN-CANON.md, docs/legal/412-counsel-brief.md, tests/test-412-canon-text.cjs

**3. [Scope] Entry 49 added to plan 13 by the main session**
- Its own test leg (X8) and its own commit. The phase map v1.31 rows also name entry 49.

## Codex review

One round (owner speed rule). 7 Blockers, 2 Majors. 4 Blockers fixed in-plan. 3 Blockers sit in verbatim design sentences (B3, B4, B5, and the "each on its own" half of B1); the plan forbids rewriting them, so they go to the owner at the plan 20 reading. Majors M9 to M11 are in deferred-items.md under "412 sweep at plan 16". Full text: reviews/412-13-codex.md.

## Deferred Issues

- M9: the words-leg check has no medicine-domain check (design 7.2 asks for one). words_leg is off.
- M10: the Theo storage audit does not exercise the two finders.
- M11: the canon test checks wording, not runtime claims.
- Pre-existing failures, same lines before the first plan 13 edit: test-canon-crossref-completeness, test-canon-entry-42-card-answer-confirm-floor, test-252-guard-census census.1 and census.5b.

## Verification

- `node tests/test-412-canon-text.cjs`: 8 pass, 0 fail.
- Canon floors (31, 36, 38, 39, 40, 41), frozen scalars, Part 9 ratification, 195, 205, 250 (2), 344, 404, 411, cirs render coverage, bono verdict, 204, test-job-key-payload: PASS. test-canon-entry-42 fails as at baseline.
- tests/test-127-03-no-em-dashes.sh: PASS.
- `grep -c "^Version: 1.31$" docs/MINDRIAN-CANON.md`: 1. The fixed-values annex has no diff against ea9c5bef2.

## Known Stubs

None.

## Threat Flags

None. The plan adds text and one test only.

## Self-Check: PASSED

- Files: tests/test-412-canon-text.cjs, docs/legal/412-counsel-brief.md, reviews/412-13-codex.md exist.
- Commits: 2e17eccb5, b057f9a1f, e978fa401, 732df00fc, 0e9b10ae9, a487cf6ec, 0efb5294c are in git log.

STATUS: DONE
CHANGED: docs/MINDRIAN-CANON.md, docs/CANON-PHASE-MAP.md, docs/legal/412-counsel-brief.md, tests/test-412-canon-text.cjs, reviews/412-13-codex.md, deferred-items.md; commits 2e17eccb5 to 0efb5294c
VERIFIED: test-412-canon-text 8 of 8; canon floor and dash suites green except 3 pre-existing failures
UNVERIFIED: Codex did not re-review the Blocker fixes (one round only)
RISKS: 3 design-text Blockers stay in the draft until the owner reads it at plan 20
NEXT: the owner decides the wording of B1 (each on its own), B3, B4 and B5 at the plan 20 reading
