---
kind: goldfish report
phase: 403
round: 2 (narrow confirmation)
role: implementation readiness with code checks, model fable
target: 403-DESIGN.md r2 (sections 0, 1.1, 3.1, 3.2, 3.3, 5.0, 5.3, 5.4, 5.6, 6)
date: 2026-11-27
result: NOT CLEAN. 0 Blockers, 3 Majors (1 in Plan A, 2 in Plan B only), 7 Minors
---

# 403 Goldfish round 2

Each round 1 fix that Plan A rests on holds in the code. The Plan A Major is one definition.

## Major

**M1 (Plan A; 3.1 leg P2, 3.2 item 4, 3.3, AC-A2). The bytes-removed measure has two meanings.** P2 computes `bytes_removed_per_spawn` in the scratch cwd, where the project CLAUDE.md and MEMORY.md are one canary line each: the user CLAUDE.md ([measured on the owner's machine; not recorded]) plus about 40 B in both cases of 3.3. Section 3.3 says P2 "records the measured bytes" and the O2 card "shows the measured case"; case 1 is [measured on the owner's machine; not recorded]. The ledger sentence writes this number into the tracked file data/capability-ledger.json; it is the size of the owner's personal file. Evidence: 403-DESIGN.md:75, :84, :129, :136-144, :271. Fix: define `bytes_removed_per_spawn` as the scratch delta, and add a second value for the O2 card: `wc -c` of the real user CLAUDE.md, plus the real MEMORY.md only when `memory_file_removed` is true. Do not write the size of a personal file into a tracked file.

**M2 (Plan B only; 5.3). The state `must_fix` has an exit hole and a false "converged".** No row covers a lens report that matches a row in state `must_fix` or `escalated`. No rule covers `must_fix` at the end of a round; two clean rounds give `stop_converged` with an accepted finding that the author did not fix. A `must_fix` finding that returns goes to `open`, where `contested` is permitted again. Evidence: 403-DESIGN.md:206, :209, :217-220. Fix: add the rows, and make `stop_converged` require 0 rows in `must_fix`, `fixed_pending` and `contested_pending`.

**M3 (Plan B only; 5.0, 6). The gates G-B1 to G-B4 have no check command, and one locked gate is missing.** Section 6 defines only "F1 on main" and "400.2.1 done" (:281). OR-24 (400.2.1 before Plan B) is in section 4 (:157) but not in the G-B list (:167-170). Fix: add 4 check lines to section 6 and add OR-24 as G-B5.

## Minor

- m1 (6, :266): scripts/build-dist-bundles.cjs has no `--check`; it has `--check-stale` (:421, :434).
- m2 (3.2 item 2, :116): the text says "4 legs" and lists L1 to L5. Write 5.
- m3 (3.2 item 3, :128): "test-403 pins the exact line" is not correct after F1. Add to L1 "the key is the first top-level line after the last `tools:` or `allowed-tools:` item".
- m4 (3.1, :75): "deletes the folder after the probe" does not say which folder; the transcripts that AC-A1 cites are in the same slug folder. Delete only `memory/` and keep the transcripts until the verifier has read 403-PROBE.md.
- m5 (8, :292): the A2 gate names only "P1 pass"; legs V and P3 also stop A2. Write "V, P1 and P3 pass or P3 skipped with a citation".
- m6 (0, :26): F04 points to "9 O3"; the owner items are in section 10. The ledger row is :511-518, not :511-517 (:129).
- m7 (3.4, A3b): tests/test-4002-review-lists.cjs:92 holds the pointer `agents/persona-analyst.md:58`; the new line 15 moves it to :59. The test checks only that the file exists (:290). Note the stale pointer in A3b.

## Answers to the checks

1. FIXED items for Plan A hold: F06, F07, F08, F09, F10, F14, F15 (except M1), F17. F01 has the hole M2. F05 holds in text.
2. New gaps: M1, M2, M3.
3. Thin plan for A1, A2, close-A, A3a, A3b: possible after the M1 fix.
4. Plan B: gated in text; not checkable by a command (M3).
5. O1, O2, O3 are real owner decisions with safe defaults.

## Report fields

- STATUS: DONE
- VERIFIED (read in code): insert lines 9, 9, 9, 15, 11, 11, 22 and A3 lines 12, 11, 15; tests/test-400-job-sentences.cjs :127, :164, :174-190, :292, :306, :367; tests/test-391-agent-tools-naming.cjs :46-60, :280, :348, :355; tests/test-400-description-budget.cjs :14, :56-72, :111, :115; tests/test-400-review-lists.cjs :265-266; list parsers accept a key line after the list (tests/test-363-runner-contract.cjs:101-109, :372-373; tests/test-361-agent-contract.cjs:119-127, :151-156); data/capability-ledger.json:511-518; no `omitClaudeMd` key in a file under agents/.
- UNVERIFIED: no test or probe run; the S7 form after F1; the memory slug path; the host warning on unknown keys.
- RISKS: without the M1 fix, the O2 card can show the case 2 value where 3.3 states the case 1 value, or the reverse (both values: [measured on the owner's machine; not recorded]). The S7 text after F1 can match neither case of 3.2 item 3.
- NEXT: apply M1 and m1 to m5, then plan Plan A; keep M2 and M3 as inputs of the G-B3 round.
