---
kind: goldfish report
phase: 405
round: 7 (short re-check)
role: implementation readiness with code checks, model fable
target: 405-DESIGN.md r5.3 (sections 3.5, 3.12.3, leg SP7j, slices 4b and 13)
date: 2026-11-27
result: CLEAN. 0 Blockers, 0 Majors, 7 Minors
---

# 405 Goldfish round 7

## Round 6 Majors (all PROVEN fixed)

- R6M1: `verdictForChosen` has 5 ordered rules. Rules 2 to 4 equal `verdictFor` (lib/mcp/approval-gate.cjs:51-56). Rule 1 equals decision.html:148. No rule output can fail `checkVerdictAgainstApproving` (lib/mcp/gate-render.cjs:532-539). `rejecting` goes on the ledger entry at approval-gate.cjs:99; the value exists at :46. The defer option is defined (id `defer`).
- R6M2: `renderStoredCard` is defined: elicitation off, `pickRenderer`, no ledger write, no cap check. Every minter stores a normalized card (startup-operations.cjs:36-37, sensors.cjs:738, tool-router.cjs:1876, room-readiness-gate.cjs:102).
- R6M3: the 4-step view rule covers a result with no `card_key` and a `next` reply. The field `show_gate_id` removes the sentence parse. It agrees with `nextGate` (decision.html:59-64, :162-163).
- R6M4: the plan record, the state record and `advance` are defined. The basket expands in `advance`. The node table agrees with 404-DESIGN.md:165-172.
- R6M5: `back`, `goto` and a basket above 5 rows each have one rule and one AC13.9 script.

## Minor

- m1 (3.5 "Where `rejecting` is stored"): wrong claim "the other minters use the verdict words as option ids". Evidence: lib/mcp/tools/sensors.cjs:711-713 (`approve`, `skip`, `stop`), lib/core/research-planner/canon-release.cjs:232-233 (`release`, `not_now`), lib/mcp/room-readiness-gate.cjs:108-109 (`recover`, `defer`). Effect: rule 4 records "Stop the chain" as `defer`, never `reject`. Fix: correct the sentence, and state that `stop` on the sensors card is a `defer` or add `rejecting: ['stop']` at sensors.cjs:737.
- m2 (3.5 "The defer option"): the text does not say whether the `defer` option is also a row. Fix: state "the `defer` option is not drawn as a row when the button is shown".
- m3 (3.5 `rejecting` input of gate_render): no rule for `mirror_of`. A mirror takes `approving` from the room record (gate.cjs:1454-1455, :1472). Fix: state that `rejecting` with `mirror_of` is ignored, or is read from the record.
- m4 (3.12.3 state record): `queue` is one field. With 2 baskets, `back` into the run of basket 1 after the answer of basket 2 leaves `at` outside `queue`; `next` then has no rule. Fix: state "`advance` reads the queue from `answers[<basket that holds the step>]`", and add one script with 2 baskets to AC13.9.
- m5 (3.12.3 plan record): the mapping from `flow.controls` to nodes is given by AC13.6 examples only. Not stated: the place of a return node, the `next` of a basket or choice member step node, the order of steps in no control. Fix: one sentence for each.
- m6 (3.12.3 `advance`): no refusal is named for a call on a player with `ended: true`. Fix: name one code (for example `player_ended`).
- m7 (section 6 SP7j and 3.3): not covered: a stable name not recognised in the Code tab only; the chat part when SP7a = B; the rank when the two places differ. With A through `claude-ai`, the comment at surface-detect.cjs:150-153 ("Cowork is NOT listed") becomes stale. Fix: define B for either place, state that C wins over B, and add the SP7a = B line.

## Check answers

1. Each round 6 Major is fixed (PROVEN against the cited code).
2. No new contradiction. New gaps m1 to m6, all small.
3. SP7j: the three name cases are present; the slice per verdict is stated; edge cases in m7.
4. Slice 4b: one thin plan is possible now (the planner reads the saved-answer path of the three cards that 3.5 marks UNVERIFIED, gate.cjs:1724-1738). Slice 13: one thin plan is possible; m4 and m5 are best fixed first as a dated note.

## Report fields

- STATUS: DONE
- UNVERIFIED: no test run; never-do-gate.cjs card storage; the saved answer of the room creation, recovery and Eureka opt-in cards; wire snapshot files.
- RISKS: m1 records a stop as a defer on one card. m4 can leave the player with no move on a method with 2 any-order groups.
- NEXT: apply m1 to m7 as a dated r5.3 note, then plan slices 4b and 13 after their spike verdicts.
