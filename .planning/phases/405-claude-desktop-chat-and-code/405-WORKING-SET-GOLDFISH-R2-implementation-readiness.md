---
kind: goldfish report
scope: working-set design r2 and the program plan v2
round: 2 (narrow confirmation)
role: implementation readiness with code checks, model fable
targets: 405-WORKING-SET-DESIGN.md r2; 401-405-E2E-PLAN-v2.md
date: 2026-11-27
result: NOT CLEAN. 0 Blockers, 7 Majors, 8 Minors. The round 1 fixes hold in the text and in the code. The Majors are new and come mostly from 405-PERSONA-DESIGN.md (r1), which neither target has read.
---

# Working-set design r2 and plan v2, Goldfish round 2

## Major

- **M1 (P.4 rows 2.10, 3.22, 4.4, 5.7; v2 lanes L5, L6, L10, L11).** The slice names PD-1, PD-2, PD-CLOSE do not exist. The persona design has slices P0 to P12 (405-PERSONA-DESIGN.md:484-500). P3 (visible name, own line in a cut), P8 and P10 have no row. P1 has owner phase 401 and P5 has owner phase 404, but both are "before chat: yes" (:487, :491, :500); v2 puts the persona work of Cut 2 under 405 and PD-2 in Cut 4. Rows 2.10, 2.18, 4.4, 4.8 each have 2 owners. Fix: replace PD-* with P0 to P12, one row and one owner each.
- **M2 (v2 rulings table; r2 a.0).** OR-41 and OR-42 are absent (and OR-43, ruled after r2). Both input lines stop at OR-40. No gate names the voice-against-operation check (persona P6, tests/test-405p-voice-operation.cjs). Fix: add the ruling rows, input 8 to a.0, and the check to G2.
- **M3 (P.3 G1 and the common gates of section h).** `node scripts/doctor.cjs --acceptance` and `run-harness --check` are reported red on main (HANDOFF-2026-11-27-overnight-run.md:53, :67: "22 of 25", manifest digest). No slice owns the repair; persona P1 covers 2 tests only. UNVERIFIED today (not run). Fix: add a base-green slice at the head of Cut 1.
- **M4 (e.2 and e.8).** lib/mos-face/dist/commands.js lists hidden names with teaching lines (:446 bono, :450 dashboard, :500 rs-fetch, :509 snapshot) and holds no visibility test. e.8 class 3 leaves out dist folders, so the G3 lint cannot see it. Fix: add the ui/mos-face source and its rebuild to WS-0 and to the lint.
- **M5 (v2 First actions 4 and 5; row 1.8).** Persona P0 adds legs SP6i, SP6j, SP6k to the owner session (:486). The kit has 0 hits for them (.planning/spikes/405-desktop/legs.json, README.md). The order given forces a second owner session. Fix: add the legs to the kit before the owner session.
- **M6 (b.4).** `source: 'theo'` with own text passes unchecked and shows a false source. Fix: for a recipe framework, refuse `source: 'theo'` when the steps equal `readOwnText` of the row.
- **M7 (P.4 rows 4.12, 5.1; v2 lanes L10, L11; OR-31).** Batch 1 waits for 4.9, the last build step of Cut 4, and each method needs step T first. No lane works on the other 27 methods before Cut 5, so the plan does not aim for all in the first chat cut. Fix: start step T and the b.1 edits in a side lane during Cut 3, or state this in WS-O2.

## Minor

- m1: v2 stage C says "45 to 60 minutes"; the session is 87 steps, estimated 3 to 3.5 hours.
- m2: 401 slice 2 is in Cut 1 in P.4 row 1.6, in Cut 3 in the v2 cut table, and absent from L1.
- m3 (c.3): `--count` uses `isListed` (WS-0, Cut 3), but WS-LED builds the script in Cut 2.
- m4: WS-3 waits for WS-O11, which has a default; it blocks rows 3.16 to 3.21.
- m5: WS-O12 is a lookup by "Theo's keeper" (no name), not an owner decision. The other 11 items are real and have a safe default.
- m6: First action 1 omits persona items O-1 to O-7 (O-1 gates P3) and parity O-P3, O-P5.
- m7: Done table: rows 5, 6, 8 have no named check; rows 4 and 9 do not name tests/test-405-parity-inventory.cjs and tests/test-closing-persona-harness.cjs. Rows 1 to 3 and 7 are checkable.
- m8 (G3): "the planned number" has no value (e.7); the F1 test has no name.

## Round 1 fixes: verified

All FIXED Blockers and Majors are present in the text. Code facts PROVEN by read: scripts/build-command-registry.cjs:101-113 (:104 hmi-status, :106 memory-cortex-reach), :460-466 throw; lib/workflow/f-selector-ranker.cjs:996; lib/core/feyminto/next-move.cjs:467; scripts/check-help-coverage.cjs:139-150; lib/workflow/command-resolver.cjs:334, :429-433; lib/core/futures/orchestrator.cjs:1223, :1244; lib/core/eureka/qualify-opportunity.cjs:626-630; tests/test-400-description-budget.cjs:109-111; data/command-registry.json:3692-3695. Method files: beautiful-question, analyze-needs, lean-canvas, macro-trends, explore-trends, structure-argument FIT; analyze-timing and build-thesis need an EDIT. "15 of 29" holds for the sample. The pin list command and the server compare are exact in the text; their scripts do not exist yet (WS-8, WS-L).

## Cuts

| Cut | Gate | Exists today or built by | Outside dependencies |
|---|---|---|---|
| 1 | tests/run-all-261127-bnd.sh; the F1 test; tests/run-all-402.sh; doctor --acceptance | 3 runners absent (built by the quick task 7, the F1 plan, the 402 branch). doctor exists, reported red (M3) | 3 owner sessions |
| 2 | tests/run-all-405.sh; check-working-set.cjs --cut 2; verify-release --mcpb | all absent (405-DESIGN.md section 9; WS-LED; `--mcpb` has 0 hits in scripts/verify-release and v2 names no slice) | the Desktop spike session (M5); 367 plans 11 and 12 on main (PLAN files only today; no session named); persona P1, P2, P4, P6, P7 (M1) |
| 3 | 401, 402, 403 runners; test-405-ws-removed-names.cjs --strict; check-help-coverage.cjs; --count | runners absent; lint by WS-8; the help gate exists, changed by WS-0 | 400.5 and 400.2.1: no plan, no named session. 402 slices 3 to 5 wait for 400.5 with no fallback |
| 4 | tests/run-all-404.sh; test-405-ws-chat-loader.cjs; --cut 4; the parity test | absent. No builder found for the 404 runner; WS-L; the WS-LED method leg; the parity test has no name | owner read of the 2 pilot texts; Theo reachable (404 S0) |
| 5 | --cut 5; the persona harness check; the lint --strict | absent. Harness: persona P12 | owner answers; the website session |

## Report fields

- STATUS: DONE
- UNVERIFIED: the git state; the check state of the boundary plan; today's result of doctor --acceptance; the remaining 9 FITS files; the 404 runner.
- RISKS: Cut 2 planning starts with slice names that do not exist (M1); gate G1 can fail on base-red checks; the face lists hidden commands after Cut 3.
- NEXT: reconcile section P and plan v2 with 405-PERSONA-DESIGN.md slices P0 to P12, and add OR-41 to OR-43, before the owner card.
