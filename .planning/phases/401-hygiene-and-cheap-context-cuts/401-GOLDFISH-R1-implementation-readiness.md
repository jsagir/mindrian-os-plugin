---
kind: goldfish report
phase: 401
round: 1 (narrow)
role: implementation readiness
target: 401-DESIGN.md r1 (scope: section 10)
date: 2026-11-27
result: 0 Blockers, 9 Majors, 10 Minors
verdict: NOT READY for slices 2, 5, 6, 7; slices 1, 3, 4 need small fixes
---

# 401 Goldfish round 1: implementation readiness

## Major

- **M1. Section 4, slice 2, AC2.2 and L3.** AC2.2 requires `git grep -l mcp-server-brain` to return exactly the class K files plus data/capability-ledger.json. Slice 1 creates tests/test-401-keep-list.cjs (leg L3 holds the literal) and scripts/dev/401-measure.cjs (it holds the pattern). AC2.2 fails as written. Fix: add the Phase 401 files that hold the pattern to the exact set, or exclude them by name in the AC2.2 command.
- **M2. Section 9 O2 and slice 2 class O.** package.json `files` includes `scripts` (package.json:28). A move of brain-admin.cjs to scripts/ ships an operator tool that uses a Supabase service key in every npm tarball. Today the release.sh and payload-ceiling guards keep that tool out. The `.env` path for the moved file is not given. Open check 7 (does Theo still read the key table) is not resolved. The recommended MOVE is not a safe default; it is a payload change that no AC tests. Fix: move the file to a path that does not ship (for example tools/), name the `.env` path, or make RETIRE the default until check 7 is answered.
- **M3. Section 4, slice 2, class O refusal.** The typed refusal `brain_backend_retired` in scripts/admin-brain-write.cjs has no exit code, no output shape and no test. Fix: specify the exit code and the stdout or stderr shape, and add an AC with a red-before, green-after test.
- **M4. Section 4, slice 2, pinned guard tests.** "The planner reads each one and lists the exact row" gives no rule for a guard test that names a deleted script (drop the row, assert absence, or assert the refusal). Examples: test-quick-260910-h32, test-252-guard-census. scripts/verify-phase-132.cjs is in RESEARCH 2.2 but not in the slice or the file table. The deletion of tests/fixtures/127.1/ is conditional. Fix: state the rule (a guard row on a deleted file becomes an absence assertion), and add verify-phase-132.cjs and the fixture decision to the slice.
- **M5. Section 4, slice 6, AC6.2, and section 7 order.** All 6 expired commands carry `mos:firing-block v2` (grep). The order is 3, 5, 6, 7, so slice 6 runs on 158 files, not 170. Fix: express AC6.2 as "all files that carry the marker before the slice carry v3 and 0 carry v2".
- **M6. Section 4, slice 5, AC5.1 and the count pins.** The absolute numbers (107 commands, 119 skills, 113 to 107, 73 to 70) assume that the 405 foundation and F1 add or remove no command or skill. Fix: express each count as "the pre-slice count minus 6 (or minus 3)".
- **M7. Section 4, slice 5, test-400-description-budget.** Two mechanisms are given: a new B1 rule and a manual drop of 12 fixture rows. `--write-baseline` reads base commit c1e496ae8 only, so a regeneration brings the rows back. The run-step-capabilities.json removal is also left open. Fix: choose one mechanism for B1 and one for run-step-capabilities.json, and name the red-before and green-after test for each.
- **M8. Section 4, slice 7, Z1 helper reuse.** tests/test-400-description-budget.cjs runs at top level and calls `process.exit` (:77, :127), with no `require.main` guard. "Export it; 1 line" is not possible. test-270 has the guard (:581). Fix: move `descriptionOf` to a helper under tests/helpers/, or wrap test-400 in a `require.main` guard, and state the choice.
- **M9. Section 4, slice 4, and section 7.** The order "runs after or with the Phase 402 `_meta` change" does not state which plan re-bases test-270 AFTER. The accessor fallback is a design decision left to the planner. Fix: name the owner of the test-270 re-base and the gate commit; name the fallback mechanism, or make an accessor spike the first task.

## Minor

- **N1.** Common gates include tests/test-401-frontmatter-split.cjs (from F1), but slice 1 is "any time". Fix: exempt slices 1 and 2 from that gate until F1 is on main, or gate slice 1 on F1.
- **N2.** Section 5.1 and L2: the 12 r-and-d files are not listed; the new 401 files that hold `mcp__mindrian-brain__` break the 115 total. Fix: enumerate the files and add a group for the 401 tooling.
- **N3.** scripts/dev/ does not exist, and package.json ships `scripts`: the "dev only" codemod and measuring script ship to users. Fix: add `!scripts/dev` to `files`, or place the scripts under tools/.
- **N4.** Slice 3 rule 3 says "4 command bodies" and lists 5 sites; "once per paragraph" has no boundary definition. Fix: correct to 5 and define a paragraph.
- **N5.** Slice 3 N2: the method to read the tool names from scripts/mindrian-brain-mcp-client.cjs is not given. Fix: name the method.
- **N6.** Slice 3, brain-server-resolution.test.cjs T4: "repaired or named as an old failure" leaves a choice. Fix: choose one.
- **N7.** Slice 6 AC6.3: the 400 B limit has no test; Step 0 has no outcome rule for each cause of the 11 pending files. Fix: add a byte assertion to test-209; state "stop and report" for an unexplained cause.
- **N8.** Slice 7: the gate_answer trim edits scripts/mindrian-mcp-server.cjs (a 405 file), not in the file table. Fix: add it as conditional.
- **N9.** Slice 4 T2: the env switch has no name or scope; the 384 golden expects 73 tools but the live count is 76. Fix: name the variable, limit it to the test, run test-384 first to record its state.
- **N10.** Section 9: risk 3 (removal of the permission prompt for Brain reads in 10 commands) is a behaviour change with Part 8 relevance, but is not an owner item. Fix: add an owner item, or cite the ruling that covers it.

Owner items O3 to O7 are real owner decisions with safe defaults. O2 is not safe as a default (M2).

## Report fields

- STATUS: DONE
- VERIFIED: 401-DESIGN.md, 401-CONTEXT.md, 401-RESEARCH.md; firing block in the 6 expired command files (grep); `process.exit` at test-400-description-budget.cjs:77 and :127 with no `require.main` guard; test-270 guard at :581; package.json `files` includes `scripts` with no `!scripts/dev`; scripts/dev/ does not exist.
- UNVERIFIED: no test or gate was run; whether brain-admin.cjs in scripts/ fails check-release-payload-ceiling.cjs; whether 405 adds commands.
- RISKS: an AC with a fixed count that is false at run time (M1, M5, M6) can make an executor force a pin; a shipped operator key tool (M2).
- NEXT: fix M1 to M9 in 401-DESIGN.md r2; send the revised O2 to the owner.
