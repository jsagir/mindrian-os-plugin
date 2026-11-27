---
kind: goldfish report
phase: 404
round: 1
role: simplicity and scope (egm zoom-out), model fable
target: 404-DESIGN.md r1
date: 2026-11-27
result: 1 Blocker, 4 Majors, 5 Minors
verdict: the terminal leg is close to minimal; the chat leg and the rollout are not correctly scoped
---

# 404 Goldfish round 1: zoom-out

## Blocker

**B1. Sections 3.8 item 3, 5 (S4), 9 (O1). The chat player cannot show the basket, the choice or the go-back card, and no slice delivers them.** 405-DESIGN.md:316 and :447 give `framework_play` the F.2, F.3 and F.5 controls, and `player_step` moves Next and Back only. 404 uses F.8 and F.1 in the player and rejects F.5. S4 edits framework-play.cjs only. The view (framework-player.html), player-store.cjs and `player_step` are not in a slice, and section 2 forbids a new view. O1 names "a tool input" and hides this cost. Fix: return to the 405 contract (OR-23) with one design note that adds F.8 and F.1 controls and a selection answer to the player, or state that both pilots fail OR-21 (b) in the chat.

## Major

**M1. Section 5 S4.** S4 edits a 405-owned file, its wire snapshot and its byte pin after 405 slice 13 builds them. Slice 13 is not built yet (lib/mcp/tools/framework-play.cjs does not exist). Fix: build S1 first and let 405 slice 13 take `flow` and `source` at birth; delete S4 from 404.

**M2. Sections 5 S8, 6, 9 (O3).** S8 has no acceptance criterion and no end count. It cannot start until 405 slice 11 passes (O3 needs the chat pass), so Phase 404 cannot close before stage J, which needs stage I. Fix: end Phase 404 at S7 and move the rollout to a follow-up plan (404.1) after 405 slice 11, with its own criteria.

**M3. Sections 1, 6 (AC8), 8 (R2).** The phase is "Efficiency D" and no criterion measures a gain. AC8 allows 12,000 bytes; the roadmap figure is 6.4 KB. In the chat the model reads about 29 KB and then writes the steps again as `framework_play` input; no number exists for that cost. AC10 does not check the "about 20 lines" body. Fix: add one criterion with bytes per recipe run before and after on each route, and a body line limit.

**M4. Sections 5 S6, 6 (AC14), 9 (O3).** The offline legs of S6 repeat AC2, AC3, AC7 and AC9. The Jev leg is default off and has no stated question, score or pass line. O3 gates the rollout on "evals green", which then means unit tests. S6 also creates a new runner (evals/recipes/run.cjs). Fix: keep 2 scenario files, state what the judge scores and the pass line, and drop the offline legs that repeat unit tests.

## Minor

- m1 (5 S0): S1 needs the field shape of 2 frameworks on theo-mcp (risk R3). The count of 38 frameworks on 2 routes serves S8 only. Reduce S0 to the 2 pilot rows and move the full coverage count to the rollout plan.
- m2 (3.3): steps.cjs is a third Theo step reader. `_pickStep`, `_cap` and `STEP_FIELDS` exist in lib/core/research-planner/sr-steps.cjs; the design reuses the "pattern", not the code. Export the whitelist helper from sr-steps.cjs with a field list parameter, or state why a copy is necessary.
- m3 (3.7 item 2, R1 queue entry): the enqueue in the shim adds room resolution to a guard client on a GUESS. Write the entry from the existing D-09 path or defer it to the rollout plan.
- m4 (5 S3, R5): extension of the shape lint to shim tools is Part 11 hygiene, not recipe work. Record the born-wired gap with its reason and give the lint change to Phase 401.
- m5 (3.3 route table, 6): no criterion covers the no-room place (P3, P5: cards only, no filing). Add one offline criterion. Replace the per-batch tests/test-404-rollout-<n>.cjs with one data-driven test.

## Pilot count

2 pilots are the correct number. root-cause covers ordered, choice, repeat-return, R1 and R2. challenge-assumptions alone adds the any-order F.8 basket. A third pilot adds no flow kind.

## Scope of other phases

400.2.1, 402, 403: no scope leak found. 401: firing block correctly excluded; see m4. 405: B1 and M1. Theo repository: O2 is correctly non-blocking for the pilots; make it a precondition of the rollout plan.

## Report fields

- STATUS: DONE
- VERIFIED: 404-DESIGN.md, 404-CONTEXT.md, 401-405-E2E-PLAN.md lines 1-95, 405-DESIGN.md lines 313-318 and 447-464, sr-steps.cjs and theo-structure.cjs function lists; lib/core/framework-recipe/, lib/mcp/tools/framework-play.cjs, lib/mcp/card-text-rules.cjs and evals/recipes/ do not exist; `toShapeV2` has no match in lib/ or scripts/.
- UNVERIFIED: 404-RESEARCH.md read by grep only; the rest of 405-DESIGN.md not read; the 29 KB and 6.4 KB figures are CITED; no test run.
- RISKS: if B1 stays open, the terminal leg ships and the chat leg fails parity for both pilots at 405 slice 11. If M2 stays open, Phase 404 has no closing point before Cut 4. ASSUMED: Cut 4 "done" needs the 2 pilots in chat, not the full rollout.
- NEXT: resolve B1 with the 405 elephant as one contract note, then decide M2 (rollout as 404.1).
