---
kind: goldfish report
phase: 402
round: 1
role: simplicity and scope (egm zoom-out)
target: 402-DESIGN.md r1
date: 2026-11-27
result: 0 Blockers, 3 Majors, 6 Minors
---

# 402 Goldfish round 1: zoom-out

The token goal is delivered by slices 3 and 5. The card-block goal is delivered by slice 1. Slices 1, 2, 3 and 5 are necessary. The other slices are support work or work without a measured saving.

## Saving check per slice (from the design and 402-RESEARCH.md)

- Slices 1 and 2 are correctness fixes. They have no byte saving.
- Slice 3 saves 0 alone. Section 4 states this.
- Slice 5 saves 54,867 B, about 13.7k tokens. This is a measured value.
- Slices 4, 6 and 7 have no saving. They are support work.
- Slices 8 to 10 have no measured saving. G8 says only "fewer processes". The node-start counts are CITED and older than the tree.
- Slice 11 saves about 0 in the owner host (CITED). The 13.4 KB figure for a clean host is ASSUMED.

## Major

**M1. Section 8, slices 8 to 10 (group C).** These 3 slices change 3 census and budget test files and need parity tests on 12 fixtures. They wait on 400.5 plan 02, which is deferred to the next beta. No wall-time or token saving is stated. The only cost figure is on-stop at 1,137 to 1,259 ms (CITED). The goal table names lighter sessions and no false card blocks; the process count is not in it. The CONTEXT scope keeps consolidation in 402, so do not cut it. Fix: move group C into its own later plan wave, with a stated gain threshold in ms per event, and stop it if the AC8.1 base census shows a gain below that threshold.

**M2. Section 8, slice 11 (opt-in process skills).** The measured saving is about 0 in the owner host (402-RESEARCH section 10). The design states a risk of harm in the chat: a hidden skill may not be found from plain words. The slice needs 401 F1, SP9-d and owner item 4 first. Its cost is larger than its measured saving. Fix: defer slice 11 until SP9-d reads the chat skill list, and record a measured listing saving before any skill gets the flag.

**M3. Section 8, slice 6 (Eureka family rule and chat branch).** Slice 6 changes no file: AC6.1 restates AC3.5; AC6.2 restates AC3.8 and G3; AC6.3 is 1 LIVE call that fits in the slice 5 LIVE session; AC6.4 is a dated note. A separate slice adds a gate and a depends-on edge with no new result. Fix: put AC6.3 and the CH-B check into the slice 5 LIVE legs, put AC6.1 and AC6.2 into the slice 3 test and the runner, and remove slice 6.

## Minor

**m1. Section 8, slice 4 (doctor row).** The ROADMAP scope needs a declared floor. The capability-ledger entry declares it. AC4.1 adds a 3-number eager, deferred and total row. `TOTAL_SURFACE_TOKEN_BUDGET` is 8000 tokens (lib/core/doctor/mcp-surface-module.cjs:89). The eager set is about 7.8k tokens, so the WARN fires when `framework_play` joins. Fix: keep the ledger entry and the floor WARN, drop the 3-number row unless a test or a user needs it, and set the budget against the 36,000 B hot-list budget.

**m2. Section 8, slice 7 (K3 shape test).** The test depends only on slices 1 and 2 and on no group B fact. Fix: move slice 7 into group A, so it ships on the same branch and merges with K4 and F2.

**m3. Section 9, slice 9 AC9.3 (on-stop batch recompile and memory-lifecycle).** This changes the work inside scripts/on-stop. It is not a merge of host hook rows, which is the consolidation that 400.5-CONTEXT section 6 gives to 402. Fix: mark AC9.3 as a separate optional item with its own measured saving, or remove it.

**m4. Section 5.2 (SP9 procedure).** 402 writes the full probe and legs SP9-a to SP9-d. The probe runs in the 405 owner session, and section 10 says 402 edits no 405 file. Two copies of the spike text can drift. Fix: state the 4 questions that 402 needs answered, and give the probe text to the 405 elephant as the single source.

**m5. Section 3.3 (load-marks text).** The section gives code-level detail (the `Object.assign` line and "about 40 lines"). A code search found no existing hot-list or alwaysLoad helper in lib/, scripts/ or data/, so the new wrapper does not duplicate code. Fix: keep the interface (one data file, one wrapper call in `createServer`, marks true or absent) and move the code detail to the plan.

**m6. Goal number versus the E2E plan.** The table "What done means" says about 15.5k tokens saved. The design gives about 13.7k with 23 hot tools. Fix: change the E2E plan row to 13.7k, with the owner item 1 reference.

## Gaps against the goal

None. Slices 3 and 5 deliver the token goal on the terminal, if the SP9 verdict is CC-A. Slice 1 delivers "no false card blocks".

## Report fields

- STATUS: DONE
- VERIFIED: 402-DESIGN.md, 402-CONTEXT.md, the E2E plan goal rows, 402-RESEARCH.md sections 8 to 11; code search for hot-list and alwaysLoad code (none); `TOTAL_SURFACE_TOKEN_BUDGET = 8000` at lib/core/doctor/mcp-surface-module.cjs:89.
- UNVERIFIED: 402-RESEARCH.md sections 1 to 7 not read in full; 400.1-RESEARCH.md, 401-405-PROGRAM.md and 405-DESIGN.md not read; no test run; node-start counts and on-stop wall time are CITED.
- RISKS: without M1, group C can hold the phase close open behind the deferred 400.5 work; without m1, the doctor WARN fires when the hot list grows by 1 tool.
- NEXT: resolve M1, M2, M3 in design r2.
