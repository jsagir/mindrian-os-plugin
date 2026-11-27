---
phase: 403
title: "Efficiency C: isolated lens agents (omitClaudeMd read-only reviewers, a lens worker with modes, a generic review loop with a synthesizer and convergence rules)"
canon_parts: [7, 8, 9, 11, 12]
status: CONTEXT; EGM design step (Elephant done, Goldfish next), then /gsd-plan-phase for Plan B; Plan A goes to a thin plan after F1 is on main
date: 2026-11-27
base: worktree ~/dev/MindrianOS-Plugin-405, branch work/405-desktop at 63f3b303d
method: GSD frame with EGM design step (project CLAUDE.md "GSD with EGM", owner ruling 2026-11-25)
marks: PROVEN = read in a file or run here. CITED = official doc or planning file, not re-run. GUESS = inference. UNVERIFIED = not run.
---

# Phase 403 CONTEXT

## 1. Owner need

The owner gave no sentence of his own for Phase 403. The need comes from three recorded sources. Each is quoted, not paraphrased.

- ROADMAP.md:4469 (Phase 403 goal): "run the K5 probe first; omitClaudeMd and tools limits on plugin agents (placed before any "# ---" line, F1); read-only reviewers; one lens-worker with modes (evaluator, fetcher); a generic review loop with a synthesizer and convergence rules. Agents load only in local Claude Code (CLI, local Desktop Code tab), so this phase has no Desktop chat leg".
- The 2026-11-24 efficiency study, Phase C (.planning/research/2026-11-24-plugin-efficiency/00-SYNTHESIS.md:39-44): reviewer agents set omitClaudeMd, read-only tools, model inherit, no memory, with a live isolation probe; merge into lens-worker, evaluator and fetcher with a Mode; one generic review-loop engine with thin stage tables, a synthesizer layer, convergence rules and a paraphrase-first naive reader.
- 400.1-RESEARCH.md:268-269 (inputs for 403): "Run the K5 probe before the plan claims isolation. Today every plugin agent loads the user CLAUDE.md and MEMORY.md."

Plain picture. A reviewer that has read the author's notes agrees with the author. Today every MindrianOS helper agent starts with the user's personal instruction file and memory index in its head. Phase 403 makes the reviewers start blind, and gives MindrianOS one review loop that stops when fresh reviewers find nothing new.

## 2. Locked rulings that touch 403

A reviewer may say that the design fails a ruling. A reviewer may not say that a ruling is wrong. Each ruling is copied with its id and source.

| Id | Source | Text (copied) | How it binds 403 |
|---|---|---|---|
| OR-14 | 405-CONTEXT.md | "the mechanical frontmatter fix F1 (Phase 401) runs right after the beta.95 cut, before the 405 build." | Plan A starts only after F1 is on main (ROADMAP.md:4471 dependency). |
| OR-21 | 405-CONTEXT.md | "the Shape F family is the ONE reference contract for interaction across the program ... (c) the new hats and persona work of Phases 399, 400 and 400.2 ... uses the same shapes ... One data contract, three renderers (terminal text, AskUserQuestion card, MCP App view). A shape change is made once, in the contract, and every renderer follows." | Every decision moment of the review loop is a Shape F object. A lens agent returns data; the main thread renders the shape. |
| OR-23 | 405-CONTEXT.md | "Phase 405 writes the unified Shape F contract v2 now and builds it (slice 12); Phase 404 adds recipe declarations and no new contract fields unless it returns to this contract." | 403 uses `mindrian.shape.v2` (405-DESIGN 3.12.2) and adds no field. The same rule as for 404 applies by reading (GUESS that the owner means it for 403 too; the brief to this design states it as a rule). |
| OR-24 | 405-CONTEXT.md | "Phase 400.2.1 moves the four persona and hat cards onto shape objects, and runs before 403 Plan B." | Plan B starts after 400.2.1 is done. |
| OR-9 | 405-CONTEXT.md | "order is 405 foundation, then the overlapping parts of 401 and 402, then 404 recipes with chat as a named target, then the 405 end slice" | 403 is not in the OR-9 line. The E2E plan places 403 in lane L7 after Cut 2 and ships it in Cut 3. |
| R1 to R4 | 400.1-CONTEXT.md | R1 labelled local fallback; R2 draft steps run by default; R3 per-tool alwaysLoad; R4 delete mcp-server-brain/ | None binds 403 directly. R1 and R2 bind the 404 framework-step mode that 403 supplies. |
| "Brain = Theo" | 400.1-CONTEXT.md | "Brain = Theo (theo-mcp.onrender.com). mindrian-brain.onrender.com and pws-brain-mcp are retired." | Agents that hold Brain tools keep the plugin-scoped mindrian-brain names. |
| resolution-6 | 400.2-OWNER-REVIEW.md:197, 400.2-OWNER-ANSWERS.md:28 | "agents/persona-analyst.md stays frozen. The dispatch contracts override its conflicting lines by line range." | Scope of 400.2. Any 403 edit of persona-analyst.md re-opens it (owner item O2). |
| E2E hard gate 5 | 401-405-E2E-PLAN.md | "each phase design passes a clean Goldfish round first (401 narrow, 402 and 404 full, 403 Plan B full)" | Plan B needs a full Goldfish round. |
| E2E hard gate 6 | 401-405-E2E-PLAN.md | "Part 8: no room content to any Theo server, in any agent prompt." | No lens mode holds a Brain or Theo tool. |
| Developer rule | owner standing rule (the source is a personal file of the owner; it is not quoted here) | evals run through Jev (restated, not copied) | Any behaviour eval of a lens mode runs through Jev. |
| Developer rule | project CLAUDE.md, section "Writing and Structure" | "No em-dashes anywhere; use hyphens." | Agent and skill text. |

Not a ruling (do not treat as locked): the E2E plan understanding U7 ("both edit the same agent files"). 403-RESEARCH.md R-14 shows that 400.2.1 edits no agent file in its draft scope.

## 3. Canon parts

- Part 7 (reuse before build): each new surface is justified against agents/*.md, skills/*/SKILL.md and commands/*.md. The design adds 1 agent, 1 skill, 1 lib module and 1 door script, and removes none (403-DESIGN.md section 3.4).
- Part 8 (no room content to the Brain): lens modes hold no Brain, Theo or web tool. The fetcher agents keep their own approved-query contract.
- Part 9 (memory locality): review findings are not claims. The loop writes no node and confirms nothing. The final report is filed through `artifact_file` like any artifact.
- Part 11 (born wired or excluded, declared HITL shape): `lens-worker` is born EXCLUDED with a reason (structured data only, no fork). The review-loop skill reaches forks, so it declares `hitl_stages`.
- Part 12 (pedagogy): the loop shows no scores or grades to the navigator; severity words stay internal to the report.

## 4. Evidence list (read in this order)

1. .planning/ROADMAP.md:4467-4476 (403 entry) and the 404 entry (no 403 dependency).
2. .planning/phases/405-claude-desktop-chat-and-code/401-405-PROGRAM.md sections 1.4, 2a row 15, 2c C9, C12, C13, 2d ("What 403 must give 404"), 2f (403 row), 2h, 3.
3. .planning/phases/405-claude-desktop-chat-and-code/401-405-E2E-PLAN.md (stage H, lane L7, U7).
4. .planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md (OR-1 to OR-25) and 405-DESIGN.md 3.12.2 and 3.13.
5. .planning/phases/400.1-efficiency-research-verify-the-2026-11-24-efficiency-finding/400.1-RESEARCH.md K1, K5, K8, "Inputs for 403".
6. .planning/research/2026-11-24-plugin-efficiency/00-SYNTHESIS.md Phase C; 01-egm-mechanisms.md rows 2 to 9; 02-mos-surface-audit.md section 7 and rank 8; 04-mos-orchestration-theo-recipes.md section 3.
7. .planning/phases/400.2-*/400.2-DESIGN.md 4.6 and owner resolution-6; 400.2.1-SOURCE-QA-SWEEP.md.
8. .planning/phases/401-hygiene-and-cheap-context-cuts/401-F1-PLAN-staged.md (how F1 rewrites agents).
9. 403-RESEARCH.md (this folder): code facts with file and line.
10. Official doc https://code.claude.com/docs/en/sub-agents (fields, omitClaudeMd, nesting), read through the claude-code-guide agent on 2026-11-27 (summarizing fetch; exact quotes UNVERIFIED).

## 5. Coordination

| With | What 403 needs or gives | Owner of the other side |
|---|---|---|
| 401 F1 | F1 rewrites the `# ---` comment line in all 17 agents and must re-pin test S7 of tests/test-400-job-sentences.cjs. Plan A starts after F1 is on main. | Phase 401 lane L3 |
| 400.2.1 | OR-24: runs before Plan B. Shared files: commands/persona.md, scripts/persona-hats.cjs; agents/persona-analyst.md only if 400.2.1 changes its tools (sweep item 5). | 400.2.1 planner |
| 405 | Contract v2 (`lib/hmi/shape-contract-v2.cjs`, slice 12) must exist before Plan B slice B4. The `.mcpb` payload holds agents/ (405-DESIGN 3.7a); a new agent file changes the payload by 1 file. | 405 elephant |
| 404 | 403 gives the lens-worker `framework-step` mode contract before 404 plans pilot 1 (program 2d). The fan-out is dispatched by the main thread, not by `chain_run` (403-RESEARCH R-6). | 404 planner |
| 402 | None. 403 touches no hook and no MCP tool. | n/a |
| 367 | None. No MCP tool is added, so the census pins do not move. | the 367 session (another session) |
| Rethinking room | The K5 probe result is filed in both places (project CLAUDE.md "Dev-Research Compositing"). | main session |

## Owner rulings from the card of 2026-11-27 night (LOCKED)

- O1 (card "Accept all three"): no merge of the existing helper agents into one lens worker; the siblings stay.
- O2: the investor and grading agents are isolated (slice A3a) after the probe gives the real saving; persona-analyst (slice A3b) after Phase 400.2.1.
- O3: the review loop (Plan B) is deferred out of Phase 403 until a command exists that starts helpers and edits its target between rounds. Phase 403 is Plan A.
