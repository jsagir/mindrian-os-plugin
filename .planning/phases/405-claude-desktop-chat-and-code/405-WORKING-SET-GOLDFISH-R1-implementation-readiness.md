---
kind: goldfish report
scope: working-set design
round: 1
role: implementation readiness, model fable
target: 405-WORKING-SET-DESIGN.md r1 (with 405-WORKING-SET-RESEARCH.md)
date: 2026-11-27
result: NOT READY. 5 Blockers, 12 Majors, 6 Minors. The program does not have one clear order to a last cut.
---

# Working-set design, Goldfish round 1: implementation readiness

## Blocker

**B1. Sections d, e, f.1. No slice has an acceptance list.** Missing for X2, X4, X5, X7, X9 and WS-1 to WS-6: the test file name, the red-before and green-after leg, the check command, the start gate. Fix: add one row per slice in the form of 401-DESIGN.md slice 5 (files, steps, AC, tests, WAITS line).

**B2. Section f.2 against OR-38.** The closing stage for Larry is absent: no stage row, no gate on the last cut, no harness check. The design inputs stop at OR-37. 405-LARRY-EXAM.md now exists (section 10.4) and is not cited. Fix: add the closing stage as a stage row, a lane step and a gate of the last cut.

**B3. Section f.2 items 3 and 4.** Plan 404.1 is added to stage J. The gate of Cut 4 is "stages I and J done". Cut 4 then waits for all 27 methods, which contradicts f.1 and WS-O2. No cut is named for the batches. Fix: add a stage K and a named Cut 5 (batches, stub deletion, closing stage) or state that Cut 4 waits.

**B4. Sections b.3, e.2, f.1.** The hide (WS-1, Cut 3) needs the generator rule "a hidden command is not in `framework_index`". That rule is part of X9, placed in Cut 4. Fix: move the generator change to WS-1 or move X9 before WS-1.

**B5. Section c.** Rung 0 runs in Cut 2 (f.1) but its checks need `checkTrace` and `OWN_TEXT_LABEL` (404 S1, Cut 4). The ledger has no row format, no committed path and no checker, so the Cut 4 gate "a ledger row with both ladder steps" is not checkable by a command. No run command is named for process skills, group A or deck. Fix: define the ledger schema, one check script, and the run command per skill class; state the rung 0 dependency.

## Major

- **M1 (b.1).** The loader states no error code for points 4 and 5 (only `own_text_missing` exists in 404 3.3a). Note X-WS-1 leaves a choice between two fixes. Fix: choose one and name the refusal codes.
- **M2 (a.2, b.1).** "EDIT 4" is not the edit set. The table also edits diagnose and grade and leaves systems-thinking open. Mullins phase titles, the build-knowledge phase source and the diffusion headings (UNVERIFIED) are not stated. `own_flow` is GUESS for value-proposition and map-unknowns. Fix: state each edit as heading text and line, and one `own_flow` value per row.
- **M3 (b.3).** Three relabel names are GUESS; the validate-proposition name has no fix. A wrong canon name changes a Theo call. Fix: fix the names from data/framework-names.json in the design or make one owner item.
- **M4 (f.1 against 405-MCP-PARITY-DESIGN.md 7.1 and row :466).** qualify-opportunity is in Cut 3 here (door script) and in plan 404.1 there (`room_content` route). Two owners, two mechanisms. Fix: one owner; cite the other.
- **M5 (d X8, e.1.2, f.1).** The futures token check is in quick 261127-bnd (Cut 1) and in WS-4 (Cut 3). Fix: read the quick and split the work by line.
- **M6 (e.3, e.5).** Deletion of the 10 and 9 stubs "in the release after" has no slice, no owner phase and no cut. Count pins 97 and 88 have no owner. Fix: name the slice and its cut.
- **M7 (e.4 point 3, X-WS-2).** The deprecation read in "the PH pointer code" edits a Cut 2 slice from Cut 3. The three changes to 401 slice 5 (AC5.4) have no editor; 401 r4 is a reviewed design. Fix: name a slice for the read and issue a 401 r4.1 note with the exact AC5.4 text.
- **M8 (e.8, f.2 item 5).** The strict order names 401 slice 5, R36 and the folds. The hide (WS-1), WS-5, X9 and 401 slice 6 (stamps 170 files; a stub body loses the block) edit the same registries or files and have no place in the order. Fix: one full order line for all registry editors.
- **M9 (d).** The 401 new slices 8, 9, 10 are not in 401-DESIGN.md r4. X9 is given to Phase 404, which "ends at S7". X2 extraction rule, X4 and X5 file lists and banned sentences are not stated. Fix: add the slices to the owner designs with exact lists.
- **M10 (e.1.3).** Deck text is under references/deck/. No statement says that it has a recipe row, a framework key, or how the mesh style plays 2 files. Parity row :469 says `terminal_only`. Fix: state the row, the key and the parity outcome.
- **M11 (c).** No rule states what a rung 0 failure or a pilot failure does to Cut 2 or Cut 4. Fix: one line per case.
- **M12 (g.2).** WS-O2 reads locked OR-31; the default changes the ruling if no answer comes. WS-O3 and WS-O7 default to a removal; state "stub hidden, code stays" as the default. Missing owner items under the OR-34 guard: the lost roadmap stage (trending-to-absurd), the lost Step 3 (new-project), the deep-grade calibrate phase (UNVERIFIED). WS-O1, O4, O5, O6 are real with a safe default; WS-O4 lacks labels and rows for the 2 kept methods.

## Minor

- m1: f.2 assumes U13 and U14 (step PH-9, not applied; the plan stops at U12). State the order of the two edits.
- m2: f.2 does not add rung 0 to the Cut 2 gate.
- m3: the "59 skills" done row has no count command.
- m4: Group B FIX (20 commands), group A and P1, P3 ladder runs have no cut. UNVERIFIED whether parity 6.3 owns them.
- m5: e.2 `disable-model-invocation` GUESS overlaps 402 slice 11 and 401 F1.
- m6: R36 rewords tool descriptions after the 405 slice 14 freeze (G-14). State that descriptions are outside the freeze.

## Slices per cut (C = conflict mark)

| Cut | 401 | 402 | 403 | 404 | 405 r5.3 | Parity r2 | Working set |
|---|---|---|---|---|---|---|---|
| 1 | F1 | 1, 2 | - | - | - | - | quick bnd [C-M5; not read] |
| 2 | - | - | - | - | 0, 1, 2a, 2, 3, 4, 4b, 5a/5b, 6, 7, 8, 10, 12, 13, 14, 9 | PG, PH; ride-along 405.1, P4 | rung 0 [C-B5]; X1, X10 = PH |
| 3 | 1, 2, 3a, 3, 4, 5 [C-M7], 6 [C-M8], 7; new 8, 9, 10 [C-M9, not in r4] | 3, 4, 5, 7 | A1, A2, close-A, A3a, A3b | - | - | 405.1, P4 if late | WS-1 [C-B4], WS-2 R36, WS-3, WS-4 [C-M4, C-M5], WS-5 |
| 4 | - | - | - | S0, S1, S2, S3, S5, S6, S7; X9 [C-B4, C-M9]; "404-L" refusal pins | 11 | - | WS-6 deck [C-M10]; rung 0 gate |
| after 4, no cut named [C-B3] | - | 8, 9, 10; 11 deferred | Plan B deferred | plan 404.1 (27 methods, scientific-roadmap) | - | new routes of 6.5; qualify-opportunity [C-M4] | stub deletion [C-M6, no owner]; closing stage OR-38 [C-B2, no owner] |

Two owners: qualify-opportunity; futures token check. No owner: stub deletion; closing stage; deprecation read; 401 slices 8 to 10; X9 in 404; 400.2.1 and 400.5 (in lane L7, in none of the 7 designs). Unstated order: WS-1 before X9 generator; rung 0 before 404 S1; hide and 401 slice 6. Gate not checkable: Cut 4 (ledger rows, rung 0, "59"); the last cut (not defined).

## Report fields

- STATUS: DONE (verdict NOT READY)
- VERIFIED (read): the target design and 405-WORKING-SET-RESEARCH.md in full; 401-405-E2E-PLAN.md in full; 405-CONTEXT.md OR-30 to OR-38; 401-DESIGN.md slices 5 to 7; 402-DESIGN.md section 8; 403-DESIGN.md section 8; 404-DESIGN.md sections 5, 6, 10; 405-DESIGN.md section 7; 405-MCP-PARITY-DESIGN.md sections 7 and 9.
- UNVERIFIED: 405-LARRY-EXAM.md body; quick 261127-bnd; 401 slices 1 to 4 placement (ASSUMED Cut 3); no code read; no command run.
- RISKS: Cut 3 breaks the resolver order if WS-1 lands before the X9 generator change. Cut 4 has no checkable gate. OR-38 is unmet.
- NEXT: resolve B1 to B5 in a design r2 that cites 405-LARRY-EXAM.md and names the last cut; then a narrow second round.
