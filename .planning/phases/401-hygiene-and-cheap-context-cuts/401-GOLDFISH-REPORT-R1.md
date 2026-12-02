---
kind: goldfish consolidated report
phase: 401
round: 1 (narrow)
date: 2026-11-27
reviewers: implementation readiness (R), codebase details (C); both ran; 0 Blockers
target: 401-DESIGN.md r1 (kept as 401-DESIGN-r1.md); resolved in 401-DESIGN.md r2
result: Majors 14 (12 FIXED, 0 CONTESTED, 2 OWNER); Minors 16 (14 FIXED, 1 CONTESTED, 1 OWNER)
---

# 401 Goldfish round 1: consolidated findings and outcomes

Method: each reviewer claim was checked in code before an edit. New facts are in 401-RESEARCH.md section 9 (commit c857ee3d0). Duplicate findings are merged and keep both ids.

## Majors

| Id | Finding (short) | Verified in code | Outcome | Where in r2 |
|---|---|---|---|---|
| R-M1 | AC2.2 exact set misses Phase 401 files that hold `mcp-server-brain` | yes (the keep-list test and the measuring script hold the literal) | FIXED: EXPECTED_K names the 401 files | slice 2 AC2.2; 5.2 |
| R-M2, C-M5 | moving brain-admin.cjs to scripts/ ships it in the npm package | yes, package.json:28 ships `scripts`; brain-admin.cjs:22 reads `.env` beside itself | OWNER (O2 reopened). Safe default designed: tools/brain-admin/, `.env` at tools/brain-admin/.env (ignored by .gitignore:66), test tests/test-401-admin-tool-not-shipped.cjs | slice 2 class O; 9 O2 |
| R-M3 | typed refusal has no exit code, shape or test | yes, no shape in r1; admin-brain-write.cjs has no exports | FIXED: one stderr line `<script>: brain_backend_retired: ...`, exit 1, audit line; `code` on the curation-batch Error; tests/test-401-brain-backend-retired.cjs red before, green after | slice 2 class O, AC2.8 |
| R-M4 | no rule for guard rows; verify-phase-132.cjs; fixture 127.1 | yes | FIXED: rule G1; per-row outcome; verify-phase-132.cjs needs no edit; fixtures/127.1 stays | slice 2 "Pinned tests" |
| R-M5 | AC6.2 count 170 wrong after slice 5 | yes, all 6 expired files carry v2 | FIXED: AC6.2 relative to V (measured at slice start) | slice 6 |
| R-M6 | absolute counts in slice 5 | yes | FIXED: pins and AC5.1 relative to the pre-slice value | slice 5; rule 8 |
| R-M7 | two mechanisms for B1; run-step list open | yes, `--write-baseline` reads c1e496ae8 only; refresh script needs a private source | FIXED: S5-B1 (deprecation-aware file set, fixture unchanged, new leg B4); S5-RS (`--refilter` mode, new 399 leg) | slice 5 |
| R-M8, C-M2 | `descriptionOf` cannot be exported in 1 line | yes, test-400 exits at :77 and :127, no guard | FIXED: move to tests/helpers/surface-description.cjs | slice 7 Z1 |
| R-M9 | test-270 re-base owner; accessor fallback | yes | FIXED: slice 4 owns the 401 re-base after the 402 `_meta` merge (gate commit); task 0 accessor spike; failure means stop, no strip | slice 4; 7 |
| C-M1 | 7 or more tests load heal-command.cjs and hmi-status-command.cjs | yes, plus more readers (RESEARCH 9.6) | FIXED by scope: both scripts stay in 401 (keep-list D); doctor.cjs does not call them | slice 5; 5.4 |
| C-M3 | test-270 has 2 export lines | yes (:574, :676) | FIXED: "2 lines" | slice 7 Z3 |
| C-M4 | comment lines that the codemod rules miss | yes; F1 rewrites, does not delete, comment lines | FIXED: rule 4, 9 hand sites; N3 also covers `mcp__pinecone-brain__` | slice 3 |

## Minors

| Id | Outcome | Note |
|---|---|---|
| R-N1 | FIXED | slice 1 exempt from the F1 gate (rule 6) |
| R-N2 | FIXED | 12 r-and-d files listed; group "Phase 401 tooling" counted apart |
| R-N3 | FIXED | dev tools under tools/401/ (not in `files`) |
| R-N4 | FIXED | 5 sites; paragraph defined |
| R-N5 | FIXED | static regex over the shim file; N2 asserts 6 names found |
| R-N6 | FIXED | T4 stays red, recorded as a failure from before the slice; no edit |
| R-N7 | FIXED | byte leg in test-209; per-file outcome rule for Step 0 |
| R-N8 | FIXED with a correction | the gate_answer text is in lib/mcp/tools/gate.cjs:1616, not scripts/mindrian-mcp-server.cjs; added as a conditional file |
| R-N9 | FIXED | MOS_TEST_SCHEMA_STRIP_OFF, test only; test-384 run 2026-11-27: red on 1 leg (3 tools differ) |
| R-N10 | OWNER (O8) | no ruling covers the prompt removal; F1 threat T-401F1-01 defers it to this phase |
| C-m1 | FIXED | active rows run-all-127.sh:61 and run-feynman-tests.cjs:1714 |
| C-m2 | FIXED | tests/fixtures/127.1/ stays |
| C-m3 | FIXED | comments in curation-batch.cjs and admin-brain-write.cjs reworded or removed |
| C-m4 | FIXED | AC3.1 names test-391 APPLIED_TOOLS as the one exception |
| C-m5 | CONTESTED | `git grep -l pws-brain-mcp -- . ':!.planning' \| wc -l` = 75; `-- docs` = 34 on c857ee3d0; counts are now relative and L1 does not depend on them |
| C-m6 | FIXED | the reference table writes the user-scope form as a pattern in words, so N1 needs no exclusion |

## Owner rulings recorded (LOCKED 2026-11-27, 401-CONTEXT.md)

O1 YES, O3 YES, O4 YES, O5 YES, O6 300 B, O7 YES. O2 is REOPENED: the earlier "move to scripts/" answer is not used as approval.

## Open owner items

1. O2. Where does the admin key tool go, now that scripts/ ships to every user? Recommendation: A, tools/brain-admin/ (not shipped, proven by a payload test; keys in an ignored `.env` there). Options B (retire the key commands; choose it if Theo no longer reads the Supabase key table) and C (scripts/ with an exclude line; not recommended).
2. O8. After F1, may the 10 commands call the 5 Brain read tools without a permission prompt (the Part 8 hook still checks each call; the write tool is never listed)? Recommendation: accept.

## Ready for re-review

Ready for one narrow re-review of 401-DESIGN.md r2: section 4 slice 2 (class O, rule G1, AC2.2, AC2.7, AC2.8), slice 3 (rules 1 to 4, N1 to N3), slice 5 (S5-B1, S5-RS, rule S5-P list), slice 7 (helper move), sections 5.2 and 5.4, and section 9 (O2, O8).
