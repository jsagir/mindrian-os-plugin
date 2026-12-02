---
kind: goldfish report
phase: 405
round: 6 (narrow confirmation)
role: implementation readiness with code checks, model fable
target: 405-DESIGN.md r5.2 (3.2, 3.5, 3.12.1 to 3.12.3, SP6h, SP7i, slices 4b and 13)
date: 2026-11-27
result: NOT CLEAN. 0 Blockers, 5 Majors, 8 Minors. All 12 round 5 fixes are present; the Majors are new gaps the fixes opened.
---

# 405 Goldfish round 6

## Round 5 fixes (PROVEN in code)

- R5B1: `textResponse` at lib/mcp/tools/gate.cjs:79-83. 43 test files parse `content[0].text`. The only `content.length` pin is tests/test-232-transforms.cjs:77 (another object). The view reads `structuredContent` first (decision.html:54-58). `content[1]` breaks no test.
- R5B2: room_bind at lib/mcp/tool-router.cjs:2372-2391 calls `addSessionRoom` only. The 3.2 text agrees.
- R5M6: read-only resolve at lib/mcp/session-room.cjs:289; readiness :323-328; recovery mint :333-338. The order in 3.2 is correct and mints nothing.
- R5M3: closure at gate.cjs:1623, peek :1634, `card_pending` :1661, replay :695-718. The closure body does not use `server`, so `ratifyGate` can be extracted with `ctx` only.
- R5M1: tests/test-270-tool-schema-budget.cjs:535 = 76; tests/test-400-job-sentences.cjs:197, :223 = 63.

## Major

**M1, 3.5 "gate_click contract" (verdict rule). The view cannot send `reject`.** The rule: Confirm sends `approve` and must hold an approving id. Approval gates use option ids that are not verdict words, with a `rejecting` list (lib/mcp/tools/research.cjs:406 `['stop']`, :441; eureka-capability-jobs.cjs:328). The ledger stores `approving` only (lib/mcp/approval-gate.cjs:99-110). Today a verdict select covers this (decision.html:147). "The card's `defer` option" has no definition. Fix: state the rule "chosen holds an approving id = approve; else reject (or store `rejecting` on the entry)", and define the defer option.

**M2, 3.5 `show_gate_id`. The rung is not defined.** The ledger entry holds `card` and `renderer`, not `rendered` (approval-gate.cjs:99-110; lib/mcp/startup-operations.cjs:37-40). The result must carry `renderer` and `rendered`. The design does not say whether `renderGate` runs again, whether elicitation is off (as for a mirror, gate.cjs:1510), or whether the open-gate cap (:1456) applies. Fix: state "elicitation off, text rung, no cap check, ledger `renderer` unchanged".

**M3, 3.5 and slice 4b (view behaviour). The view has no rule for a result with no `card_key`.** `nextGate` draws a card from `chain_result.gate` (decision.html:59-64, :162-163), and chain_run results carry no `card_key`. On a hookless place a resumed chain returns `next: call gate_render with show_gate_id` to the view, not to the model. Fix: state which tool the view calls without a `card_key`, and what the view does with a `next` reply.

**M4, 3.12.3 "One planner" and AC13.6.** `planMomentKinds(steps, controls)` is pure, but AC13.6 requires "the chosen steps in the picked order" after a basket. The function gets no answers. The output record of a moment is not defined, and Phase 404 extends this file. Fix: define the moment record and state that the store expands a basket after the answer.

**M5, 3.12.3 (player movement).** `goto: n` does not say moment index or step number; the moment list changes after a basket. `back` after a basket or return has no rule (keep or clear the answer and the return count). A basket of more than 5 steps has no rule: "at most 5 rows" against rule P paging. Fix: one sentence for each.

## Minor

- m1 (3.5 "card_key life"): `card_seq` restarts when a gate id is minted again (`mintGate` replaces the entry of the same session, lib/mcp/gate-ledger.cjs:124-131). An old card with `<gate_id>:1` then equals the latest key. Use a process-wide counter.
- m2 (3.5 replay claim): "a second click is not a refusal" is wrong for a gate that leaves no room record. A binding gate is consumed with no write (gate.cjs:1749-1764); a second click returns `unknown_gate` or `replay_lookup_failed` (:721-735). Add the view text for these.
- m3 (3.5): a click on a gate that gate_render never showed (no `card_seq`) has no code. State `card_superseded`.
- m4 (3.12.1 against rule T-step): the plain item starts "<framework>, step n of of: <title>"; `stepRecordText` starts "<title> (step n of of)". Choose one first line.
- m5 (3.12.3): `of` is "result only", but `stepRecordText` needs it on the 404 terminal route. Make `of` an argument.
- m6 (3.12.3): `player_step` has no `player_id`; the parse rule of `card_key` is not stated. `notices` (3 strings) plus the no-flow notice go to one v2 `notice` string; no join rule.
- m7 (3.12.2 parity): the player view is a second MCP view of F.1 and F.8; the text says the decision view model is the model of every shape. State that the player uses the same view model, or add the player to AC12.0.
- m8 (3.2): the basename line is tool-router.cjs:2386, not :2385. SP6h has no rule for a mixed result (A on one place, B on the other) or for SP6a = B.

## Check answers

- OR-23 holds: the step record and `flow`, `source`, `notices` are tool fields, not v2 fields. G-14 holds. G-9 is broken on purpose, recorded with a winner. The terminal print rule is stated (T-step).
- The moves 76 to 77 to 79 and 63 to 64 to 66 are consistent across 3.12.3, AC4b.7, AC13.5 and file table rows 4b and 13.
- Slice 4b: no thin plan before M1 to M3 are fixed. Slice 13: no thin plan before M4, M5 and owner item O13.

## Report fields

- STATUS: DONE
- UNVERIFIED: the file that loads lib/mcp/tools/*.cjs (file table 4b and 13 name none); the wire snapshot files; tests that compare whole gate_render payloads (a new `card_key` can break them); the census on the 367 branch; no test run.
- RISKS: M1 leaves a person unable to refuse a material card by click. M3 can stop a chain in the chat after the first click.
- NEXT: fix M1 to M5 as r5.3, then plan slices 4b and 13.
