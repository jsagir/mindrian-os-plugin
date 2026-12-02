---
phase: 404
title: "Efficiency D: methodology commands as thin Theo recipes"
canon_parts: [3, 7, 8, 9, 11, 12]
status: CONTEXT; EGM design step (design r4 after the Codex review and OR-41 to OR-46), then /gsd-plan-phase
date: 2026-11-27
branch: work/405-desktop (worktree /home/jsagi/dev/MindrianOS-Plugin-405)
method: GSD frame with EGM design step (project CLAUDE.md "GSD with EGM", owner ruling 2026-11-25)
---

# Phase 404 CONTEXT

## Owner need

ROADMAP.md:4478-4482 (Phase 404 entry, quoted):
- Goal: "Methodology commands as thin Theo recipes that run in the terminal AND in the Desktop chat".
- Named parts: "a shim step tool that fails closed on any key other than framework; a field whitelist (29 KB to 6.4 KB per call); labelled local fallback for the 8 frameworks without Theo steps (R1); draft notice for the 29 draft frameworks (R2); recipe steps run inside the local room server so they work through the Desktop bridge; pilots challenge-assumptions and root-cause; scenario evals through Jev; rollout".
- Depends on: "Phase 400.1 (research, K7 and K8); Phase 405 foundation merged (bridge, write receipts, click-proof decisions, Theo cards); the overlapping parts of 401 and 402".

Plain picture. Today a methodology command is a page of prose that tells Larry "read the reference file and follow the phases". Theo already holds the method as numbered steps with a flow (any order, fixed order, a choice, a loop back). A recipe makes the command thin: it gets the steps from Theo, turns each decision moment into a Shape F shape, and lets the same shape show as terminal text, as an AskUserQuestion card, or as an MCP App card in the chat.

## Locked rulings that touch 404 (copied with their ids; not changed here)

From 400.1-CONTEXT.md ("Owner rulings already given (locked)"):
- R1 No Theo steps for a framework: labelled local fallback ("plugin reference, not Theo") plus an enrichment queue entry (theo-structure D-09 stands).
- R2 Draft Theo steps run by default; the navigator is told once that the method is a draft.
- "Brain = Theo (theo-mcp.onrender.com). mindrian-brain.onrender.com and pws-brain-mcp are retired."
- "Two sources of 'what runs next', no third: Theo gives steps and order; the decision model (399 table, 400 domain and move type) gives which capability next inside the one selector."

From 405-CONTEXT.md (LOCKED):
- OR-4: in the Desktop chat a decision counts only when the person clicks an interactive card that proves a human click. Until that exists, a typed choice counts for ordinary choices (recorded mcp_relayed), never for room creation or claim confirmation.
- OR-7: in the Desktop chat Larry may use the theo-context server openly for method. Part 8 still binds (no room content to any Theo server).
- OR-8: theo-context ships inside the plugin with no key now; the install-time entitlement stays as it is.
- OR-9: order is 405 foundation, then the overlapping parts of 401 and 402, then 404 recipes with chat as a named target, then the 405 end slice.
- OR-13: in the Desktop chat a recipe is delivered as generative UI cards, one step per card, with no helper agents; each card passes the Feynman chapter rule. The guarded Brain route stays for the CLI and the local Code tab. Part 8 unchanged.
- OR-17: the chat gets three components on the one MindrianOS server: a Shape F card, a framework player card, a next-move card.
- OR-18: the Feynman rule is the standard for every generative UI component; components are MCP Apps on the one server; no CopilotKit dependency.
- OR-19: the generative UI research rules (405-GENUI-RESEARCH.md) are the standard for the three chat components; a rule on a secondary source only stays UNVERIFIED.
- OR-20: order of authority for a chat component: job, then the Feynman rule, then the research rules.
- OR-21: the Shape F family is the one reference contract for interaction. (a) The 404 recipes declare and emit shapes, not ad-hoc prompts. (b) When recipes change a flow, the CLI rendering changes with it (same shape data, terminal renderer and AskUserQuestion card). One data contract, three renderers (terminal text, AskUserQuestion card, MCP App view).
- OR-22: the chat package stays host-neutral (a hypothesis for ChatGPT, not a fact).
- OR-23: Phase 405 writes the unified Shape F contract v2 and builds it (slice 12); Phase 404 adds recipe declarations and no new contract fields unless it returns to this contract.
- OR-24: Phase 400.2.1 moves the four persona and hat cards onto shape objects, before 403 Plan B.
- OR-25: the three provisional job sentences are the starting job statements of the decision card, the framework player and the next-move card.

Added 2026-11-27 night (ids with one line each; short form of 405-CONTEXT.md:87-98, which holds the full text and stays the authority; no ruling is changed here):
- OR-26: the MindrianOS MCP tools themselves are in scope of the 401 to 405 program (first named case: filing a meeting); it covers every MCP server that MindrianOS ships or plans to ship (the room server, the mindrian-brain shim, theo-context); a parity inventory lists all of them.
- OR-27 (O13): inside a method in the chat, a pick (basket, choice, go back) happens in the method card (the framework player), not on a separate decision card.
- OR-28 (O14): the method card does not fetch steps from Theo in Phase 405. The assistant copies the steps in; the card carries the label "relayed by the assistant". A server-side Theo fetch needs its own later ruling.
- OR-29: the spike kit commit gets a narrow guard exception for `.planning/spikes/405-desktop/` only (quick 261127-spx). No `--no-verify`.
- OR-30 (card answer "Run from own text, say so"): the goal is a working MindrianOS as one process of skills that Larry selects by context. Every skill carries its own method text in the plugin. When Theo answers, Larry uses the steps Theo gives. When Theo is not reachable, or has no steps for the method, the skill still runs from its own text and tells the person in one plain line that the steps are not from Theo this time. The rule is "run and label", not "refuse". What stays: no silent imitation (the label is mandatory, in the text and on the card); Part 8; where the PWS source and Theo differ, the PWS source wins. The label is one fixed sentence used by every renderer; the canon documents and the tests that pin the refusal behaviour are updated in a named slice (list them before any edit); no second selection path.

Added 2026-11-27 night, after the persona and working-set designs and the Codex reviews (ids with one line each; short form of 405-CONTEXT.md:105-121, which holds the full text and stays the authority; no ruling is changed here):
- OR-31: the first chat cut aims for all 29 recipe-ready methods on one shared mechanism (one loader of the method text, one planner, one label); a method joins only after an end to end run in the terminal and then in the chat.
- OR-32: the 2 pilot methods play from their own text, rewritten to the PWS source flow, with no Theo call until Theo serves that flow; the owner reads the 2 texts before the cut.
- OR-41: the voice of the persona and the way it operates skills, tools and MCP servers must not contradict; each clash gets one resolution and a check.
- OR-42: when the context clearly calls for a method and Theo answers, Larry starts it at once, framed as what Theo suggests; a material step still waits for its card.
- OR-43: when Theo does not answer, Larry asks first; after a yes, or when the person asks for the method, it runs from own text with the fixed label; never a refusal.
- OR-44: no rename. The persona keeps the name Larry in everything a person sees and in every file, test and detector. The role names of OR-40 are for planning text only; a person sees "Larry" and "Theo".
- OR-45: the Codex findings are fixed in the designs and plans, then the main session drives the build end to end on branches; nothing reaches main or a release without the owner.
- OR-46: every Codex finding is accepted. In the Desktop chat the only route to Theo is the theo-context server with its MCP Apps cards; the chat does not use the guarded Brain route; the terminal and the local Code tab keep it. Part 8 on the chat route cannot rest on prompt text: the check is in the input schemas of the theo-context tools, on that server.

Effect on 404 (404-DESIGN.md r4): the chat route to Theo is off by data until the theo-context server check is live (owner item O6); the label sentence does not change (OR-44); the 3 start cases are tested, not defined, in 404; 404 owns the loader contract of the shared loader (OR-31).

Effect on the rulings above: OR-30 changes how R1 is carried out (the fallback is a run with a fixed label, never a refusal; 404-DESIGN.md r3 section 3.3a). R1 and R2 are not edited.

Standing canon (project CLAUDE.md, Canon Compliance Core): Part 8 (no room content to the Brain or any Theo server), Part 3 (material choices through a Shape F gate), Part 7 (reuse before build), Part 9 (only a human confirms), Part 11 (born wired, declared HITL shape; R16 advisory lint), Part 12 (no grades or praise; invisibility). Connector Spine: one governed reach path `dispatchSensors` -> `decide()` -> resolver; no second selection brain.

## Not a ruling (recorded so no reader treats it as one)

- 400.1 K8 pilot design (5 lens-worker calls, gate placement, 2-return cap) is ASSUMED (400.1-RESEARCH.md:191 "ASSUMED until 404 builds and tests it"; Assumptions Log A4 "Planner may change; no locked decision"). This design changes it (404-DESIGN.md section 3.6).
- 405 O6 ("start 404 right after 405 slice 5") is superseded by OR-9.
- 401-405-PROGRAM.md section 2f table "Shape of each recipe moment" is marked GUESS in that file. 404-RESEARCH.md shows two of its rows do not fit the code (F.5 and F.9).

## Canon parts

| Part | Why it binds 404 |
|---|---|
| 3 | Every recipe decision moment is a Shape F shape; the filing gate is F.0. |
| 7 | Reuse: the resolver, the shared Theo result classifier, the reference phase parser, the ten lib/hmi renderers, contract v2, the framework player. No second resolver, no second gated loop. |
| 8 | Only `{framework: <canonical name>}` leaves the machine. Step text stays in memory; filed artifacts hold the person's answers, not Theo step bodies. Terminal and Code tab: enforced by code on the machine. Chat: no local hook runs, so the route to Theo is off until the theo-context server enforces the name check (OR-46). |
| 9 | Recipe state is in memory; filing goes through artifact_file with a receipt. |
| 11 | The pilots move from `hitl_shape` (Form A) to `hitl_stages` (Form B); a new shim tool must state its HITL shape. |
| 12 | One-sentence draft notice; no scores on step cards. |

## Evidence list (read these)

- .planning/ROADMAP.md:4478-4487 (Phase 404 entry).
- .planning/phases/400.1-efficiency-research-verify-the-2026-11-24-efficiency-finding/400.1-RESEARCH.md: K7 (:165-187), K8 (:189-211), "404 (Theo recipes)" inputs (:271-276), Pitfall 5 (:298).
- .planning/phases/405-claude-desktop-chat-and-code/401-405-PROGRAM.md: 1.5 (:115-131), 2a to 2h, 3 (:494-518).
- .planning/phases/405-claude-desktop-chat-and-code/401-405-E2E-PLAN.md: stages I and J, U1, U2, U3, U11.
- .planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md r5.1: 3.6, 3.10, 3.12 (3.12.2 contract v2, 3.12.3 components, 3.12.5 rules), 3.13, section 7 slices 11 to 14, section 8 rows 12 to 14.
- 404-RESEARCH.md (this folder): code facts with file and line.

## Coordination

- 405 elephant owns contract v2, the AskUserQuestion and MCP adapters, `framework_play`, the decision view and the next-move card (OR-23). 404 consumes them. Any input field 404 needs on a 405 tool is an owner item (404-DESIGN.md section 9, O1).
- 401: slices 3 (Brain names) and 5 (expired commands) land before 404 (401-DESIGN.md:199); 401 slice 6 (firing block) owns the firing-block text in every command, so 404 pilots do not edit that block.
- 402: owns the hot tool list; `framework_play` and `gate_render` are hot by rule H3 (402-DESIGN.md:56). 404 adds no mindrian-os tool.
- 403: no edge after this design (no fan-out in the pilots; 404-DESIGN.md 3.6). ROADMAP.md:4482 needs no 403 edge.
- 400.2.1: owns persona and hat cards (OR-24); 404 does not touch commands/persona.md or think-hats.
- Theo repo: authored steps for the 8 empty frameworks, and an optional lean result for theo-context `framework_steps` (owner item O2).
- theo-context repository (the owner's, outside this plugin): strict schemas, a canonical-name check and a length cap on the tools a recipe uses (owner item O6, 404-DESIGN.md section 9). The chat route to Theo stays off until that change is live.
- 405 persona design: owns the start rule (5A.3), `theo_state` and its time limit; 404 tests the 3 cases and gives the reason list (note X-404-4).
- 405 working-set design: owns the list of the 29 methods and the text edit per file; 404 owns the loader contract (404-DESIGN.md 3.3b); slice WS-L builds the server check `own_text_mismatch`.
- Jev: scenario evals run through Jev (developer rule "Evals use Jev"); the judge leg is default off and exits 77 with no key.
