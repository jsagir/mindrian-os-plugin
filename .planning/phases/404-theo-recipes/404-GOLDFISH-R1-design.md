---
kind: goldfish report
phase: 404
round: 1
role: architecture and design critic, model fable
target: 404-DESIGN.md r1
date: 2026-11-27
result: 1 Blocker, 5 Majors, 5 Minors
---

# 404 Goldfish round 1: design

No ruling is contested. PROVEN = read in a file.

## Blocker

**B1. Sections 3.8, 9 (O1), 2. Owner item O1 understates the change to the 405 player.**
- O1 asks for 2 optional inputs. The chat basket, choice and go-back moments also need a 405 view change and an answer channel. Section 2 forbids a new view.
- Evidence (PROVEN): 405-DESIGN.md 3.12.5 rule G-9: "Next and Back only"; `player_step({card_key, dir})` has no `chosen` input. 405 AC13 fixes the player controls as F.2, F.3, F.5 and a last F.4 card; no F.8 or F.1 control exists there. 404-DESIGN.md:167 says the basket "shows as the framework player card with the F.8 or F.1 controls".
- Evidence 2 (PROVEN): 405 rule G-14 (OR-19): "tool names, titles and schemas frozen after slice 12 except by a contract major". S4 edits the `framework_play` schema after slice 13, in a file 405 owns (404-CONTEXT.md:76).
- OR-23 verdict: `flow` and `source` are tool inputs, not Shape F fields. The letter of OR-23 holds. The G-14 freeze and the 405 ownership rule do not hold.
- Fix: send the basket, choice and go-back moments through `gate_render` and `gate_answer` (C1 already carries F.8 and single select), or rewrite O1 with the full scope (view, `player_step` input, G-14) as a 405 design note.

## Major

**M1. Sections 3.5, 3.7. The step text has no defined carrier, so "one object, three renderers" does not hold for the main content.** lib/hmi/shape-f2-renderer.cjs:78-117 takes header, verbs, tier only; `zones.body` is the verb list. Contract v2 (405-DESIGN.md 3.12.2 table) has no step body field; `plain_line` is 20 words. 405 puts step text in `step: {n, of, title, prompt}` beside the card. 404-DESIGN.md:158 returns `moments` only; AC8 says the result "carries whitelisted steps". "What you end with" and "Done when" have no field on either path. Fix: define one `step` record beside each v2 object (same keys on shim and player), state that `zones` is not the carrier, and add the step body to AC5.

**M2. Sections 3.4, 3.7, 3.8. Two flow engines, and the terminal engine is the model.** `planMoments(stepsResult, declaration)` takes no answers, but the plan depends on the basket picks, the choice and the return count. The shim tool is one stateless call. In the terminal the model selects the branch and holds the 2-return cap; in the chat the server does. No AC tests the terminal cap. Evidence: 404-DESIGN.md:114, :121, :158-160; AC3. data/hitl-stages-schema.json:12 forbids "any second gated execution loop"; the server player with branch and return state needs a written argument that it is shape composition. Fix: return a moment graph (`next` moment id per option id, return counter rule) that both places follow, and add an eval leg for the cap in the terminal.

**M3. Sections 3.8, 8 (R1). Chat provenance is asserted by the model.** `source: 'theo'` and all step text arrive as model input. The card then says the steps are from Theo. No server check exists. This conflicts with decision 8 ("no surface serves methodology the graph did not give") and with "Theo text is shown as Theo gave it" (404-DESIGN.md:142). The model must also re-emit the full step text as tool input (cost, truncation). Evidence: 405-DESIGN.md 3.12.3 C2 "copied once from a theo-context result by the model"; 404-DESIGN.md:243. Fix: send attack point 3 to the owner as the recommended option (player reads theo-context server side, `{framework}` only, canonical check first); until then the card must label chat steps "relayed by the assistant" and the server must check step count, caps and flow positions.

**M4. Sections 1 (G5), 3.9. Part 8 on the chat path rests on the prompt only; G5 overclaims.** 404-RESEARCH.md:76: theo-context `framework_steps` accepts any string of the pattern; 405-DESIGN.md 3.10: "the egress hooks do not run in the chat". No canonical-name check runs before that call. AC12 is a source grep, not a runtime control. The terminal path is sound: lib/core/part8-egress-guard.cjs:633-640 accepts exact `{framework}`; strict schema pattern at scripts/mindrian-brain-mcp-client.cjs:239. Fix: scope G5 per path, write the literal canonical name in each pilot body, and add a chat eval negative leg (room text in the conversation, assert the call argument equals the literal).

**M5. Sections 3.2, 3.10. The pilots lose the firing-block and wiring checks when flat `hitl_shape` is removed.** scripts/stamp-firing-block.cjs:97-114, :127: a file with no `hitl_shape` is "not declaring" and is never stamped. scripts/check-shape-declaration.cjs:293-315: predicates 7 to 9 run for `hasShape` only. The kept block text says "matching this command's declared hitl_shape" (commands/root-cause.md:55). Fix: state in S5 how a `hitl_stages` pilot keeps its firing block and which lint covers its body, or record the gap as a 401 slice 6 edge.

## Minor

- m1 (AC4): declared stages (root-cause: F.2, F.1, F.1, F.0, F.1) cannot equal the plan in order. The R1 fallback plan has no F.8 for challenge-assumptions. Define the comparison as a collapse rule or a set.
- m2 (3.7 item 2): the room GUESS holds only with `CLAUDE_CODE_SESSION_ID` and a session-owned room (scripts/mindrian-brain-mcp-client.cjs:127-141). The enqueue makes a read tool write to the room outside the 405 write door. Return `enqueue_needed` and let a mindrian-os writer file it.
- m3 (3.7): `MINDRIAN_LAUNCHER` has 0 hits in lib, scripts, bin. The refusal depends on unbuilt 405 code. Name the 405 slice as a dependency of S3.
- m4 (AC8): a 12,000 byte cap with v2 objects for 9 moments and `runIt` up to 4,000 characters is not measured. Measure in S1 on the fixtures.
- m5 (3.5): in the terminal the model copies `zones` and options into AskUserQuestion; "byte-unchanged" is not enforceable there. State it as an eval check.

## Answers to the task questions

- Simplest thing: yes in the terminal (declaration, reader, planner). Not yet in the chat (B1).
- Second selection path: none found. Second loop: open (M2).
- Same shape data from one source: options yes, step body no (M1).
- Chat copy safety: not safe as written (M3).
- Part 8: held by code in the terminal; by prompt only in the chat (M4).
- O1 and OR-23: no Shape F field added; breaks G-14 and 405 ownership (B1).

## Report fields

- STATUS: DONE
- VERIFIED: 404-DESIGN.md, 404-CONTEXT.md, 404-RESEARCH.md, 405-DESIGN.md 3.6 and 3.10 to 3.13 and the slice 0 table, 405-CONTEXT.md OR lines, data/hitl-stages-schema.json, shape-f1, f2, f8 renderers, chain-executor.cjs:362-414, part8-egress-guard.cjs:600-747, the shim :96-390, sr-steps.cjs:30-127, stamp-firing-block.cjs:90-142, check-shape-declaration.cjs:286-355, commands/root-cause.md.
- UNVERIFIED: shape-f5 and f9 renderers, theo-structure.cjs, docs/HITL-SHAPE-DECLARATION-CONTRACT.md, commands/challenge-assumptions.md, 405-DESIGN.md 3.0 and section 7 rows 11 to 14 in full; no test run; theo-context not called.
- RISKS: the owner approves O1 on a partial scope; the chat leg then stalls at 405 slice 13. A model-relayed step is shown as Theo text.
- NEXT: resolve B1, then fix M1 to M5 in r2.
