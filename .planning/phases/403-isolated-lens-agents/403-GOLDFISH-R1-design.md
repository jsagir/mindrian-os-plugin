---
kind: goldfish report
phase: 403
round: 1
role: architecture and design critic, model fable
target: 403-DESIGN.md r1
date: 2026-11-27
result: 1 Blocker, 4 Majors, 4 Minors
---

# 403 Goldfish round 1: design

## Blocker

**B-1. Section 3.5 (resolve card, lens card). The F.8 cards cannot carry what the design gives them without a new field.**
- A finding has 4 outcomes (fixed, contested, declined, escalated; 3.4). The F.8 card offers only "accept as a fix; the rest stay open". No shape carries contested or declined. Those 2 outcomes are then decided by the main thread with no card (fails G5 and OR-21), or they need a per-option outcome field (fails OR-23).
- `contested` needs an evidence path, but F.8 has no free text.
- "Recommended rows preselected" has no v2 field; `recommended` is null for multi.
- "At most 5 rows" exceeds the F.8 bound.
- Evidence: 405-DESIGN.md:204 (recommended null for multi), :212 (F.8 `shape_fields` is only `confidence_by_option`); lib/hmi/shape-f8-renderer.cjs:40 (`MAX_TOGGLE_N = 4`), :129-131 (no recommended, no free text).
- Fix: make resolution one F.0 card per escalated finding and state that fixed, contested and declined are author actions recorded by the door, not decision moments; remove "preselected" and use 4 rows.

## Major

**M-1. Sections 3.3 and 3.6 (framework-step). The mode adds a second step-dispatch path beside the governed one.** The governed path already names the host-dispatched worker for a methodology step: framework-runner. A lens-worker step started from command prose passes no material-step gate, no reviewer identity guard, and writes no `chain_step_dispatched` event. Evidence: lib/core/chain-step-dispatcher.cjs:13-14, :33-41, :343-348 (tier 2 names `framework-runner`), :61-63 (the memory event); lib/core/chain-executor.cjs:618-624 (material rule); 403-DESIGN.md:143 ("runs them from command prose"). Fix: state in the 404 contract that a lens-worker dispatch occurs only as the host answer to a `chain_run` tier-2 directive, or state why framework-step is not a chain step and which gate covers a material step.

**M-2. Section 3.3 (one agent, 2 modes). The worker and the critic have the same identity.** The design uses R-8 against the merge (O1), then puts a producing mode and a reviewing mode in one agent. If the loop reviews framework-step output, the reviewer equals the worker. The design does not define `reviewer_id` per mode. Evidence: 403-DESIGN.md:87; lib/core/chain-executor.cjs:644-655 (same identity is refused); agents/chain-step-reviewer.md:10-14, :26-32. Fix: split into 2 agents (a step worker and a reviewer), or define a distinct identity per mode and forbid a review of framework-step output by the same agent.

**M-3. Sections 9 (O3) and 3.4. The first adopter does not fit the loop.** The grade-grant panel dispatches `grant-reviewer` under reviewer-governance. Its findings are evidenced, asserted or absent. The loop hard-wires `lens-worker`, the severities Blocker, Major, Nit, and one target file plus one standard file. Adoption then puts a second reviewer panel beside the first. Evidence: commands/grade-grant.md:112-123 ("not a second fan-out engine"), :170-171, :189-193; lib/core/eureka/grade-grant-examine.cjs:50-53, :223; 403-DESIGN.md:104. Fix: make the reviewer agent and the finding vocabulary inputs of the loop, or name an adopter that reviews one document against one standard.

**M-4. Sections 3.5, 4 and 5 (simplest design; Part 11). 4 new parts ship with no caller, and the skill status is not decided.** B1 to B4 build the agent, the module, the door and the skill; the only caller (B5) waits for O3. The design itself says a surface with no caller fails Part 11 (403-DESIGN.md:268). `connector` is "wired or excluded per the planner's check" (:122). A wired skill with `disable-model-invocation: true` cannot be reached by the governed path. Evidence: 403-DESIGN.md:122, :171-172, :268; scripts/build-connector-registry.cjs:86. Fix: declare the skill `excluded` with a reason now and gate the merge of B4 on B5, or fold the orchestration prose into the adopter command and drop the standalone skill.

## Minor

- m-1 (3.3, Part 8): held for the lens agent (Read, Grep, Glob; no Brain, Theo or web tool). Gaps: `review` mode can read any file (the prompt-named-file rule of agents/chain-step-reviewer.md:61-62 is not copied); findings return to the main thread, which holds Brain tools, with no `content_is_data` mark (lib/core/chain-step-dispatcher.cjs:420-423). Copy the named-file rule and mark the findings as data in the door output.
- m-2 (6, AC-B10): the check is a `require` text search; it does not prove the skill prose sends no finding text to a Brain tool. Add one skill sentence and a pin: "Do not put finding text into a brain_* call."
- m-3 (3.5, chat): the design fits the chat (no agent, one sentence, stop). The detection rule ("no Agent tool") is not defined, and AC-B11 is a text pin only. Define the test the skill applies before it starts a run.
- m-4 (1 G5, 3.3): program 2f row 403 says "Lens agents return shapes as data" (401-405-PROGRAM.md:409). The design returns findings, and the skill builds the shape. Record this reading. Line note: the `dispatchCell` stub is at lib/core/chain-executor.cjs:392-394.

## Answers to the task questions

- Simplest design: no (M-2, M-4). The pure module and the door are sound.
- Second selection or dispatch path: yes for framework-step (M-1); not for the review loop.
- Shape F v2 with no new field: not as written (B-1).
- Part 8: held (m-1, m-2 are hardening).
- Chat surface: fits (m-3).

## Report fields

- STATUS: DONE
- VERIFIED (read): 403-DESIGN.md, 403-CONTEXT.md, 403-RESEARCH.md, 405-CONTEXT.md, 405-DESIGN.md 3.12.2 (:187-224); lib/core/chain-executor.cjs:355-444 and :618-672; lib/core/chain-step-dispatcher.cjs:1-110 and :420-455; lib/core/review-contract.cjs:173-228 (the denylist gains `lens-worker` with no edit: design claim correct); lib/hmi/shape-f8-renderer.cjs; agents/chain-step-reviewer.md:1-90; commands/grade-grant.md:100-204; data/subagent-dispatch-grants.json:1-30.
- UNVERIFIED: lib/mcp/gate-render.cjs, tests/test-400-job-sentences.cjs, tests/test-391-agent-tools-naming.cjs, agents/research-lane-analyst.md, agents/persona-analyst.md, scripts/check-shape-declaration.cjs, 400.2-DESIGN.md:170 and :592 not read; no test or probe run; R-13 not checked; attack points 3, 7, 8, 9 not examined.
- RISKS: B-1 and M-1 change the 404 contract; 404 can copy a wrong path if B1 ships first. M-3 can leave the loop with no adopter in Cut 3.
- NEXT: resolve B-1 and M-1 to M-4 in r2, then round 2.
