---
phase: 405
kind: design (Elephant, resolve step of the command examination)
title: "The working set of MindrianOS skills: first chat cut, shared recipe mechanism, proof ladder, cross-cutting fixes, cleanup, placement"
status: DESIGN r1; one Goldfish round next (section g.3)
date: 2026-11-27
base: branch work/405-desktop
canon_parts: [3, 7, 8, 9, 11, 12]
inputs: 405-WORKING-SET-RESEARCH.md (fact ids W-, T-, S-, L-, V-, X- point there), 405-CONTEXT.md (OR-1 to OR-37), 404-DESIGN.md r3, 405-DESIGN.md r5.3, 405-MCP-PARITY-DESIGN.md r2, 401-DESIGN.md r4, 401-405-E2E-PLAN.md
rules: GUESS marks a guess. A rule that 401 r4, 404 r3, 405 r5.3 or the parity design r2 already holds is cited and not written again. No new Shape F field (OR-21, OR-23). No text of the PWS source or of Theo is in this file. This file edits no other file.
---

# 405 WORKING SET DESIGN

## 0. Plain picture

MindrianOS is one process. Larry is that process (OR-37). He reads the room, picks one skill by context on the one governed path, runs it step by step, shows a card at each real decision, files only after an approval, and says in one fixed line when the steps are not from Theo (OR-30).

Today 113 commands exist. 59 are skills for a person after the rulings (section e.7). The first chat cut (OR-31) aims for: Larry (skill 0), 3 process skills, 2 persona actions, 29 methods and the 4 skills that work today.

The largest facts behind this design (research ids in brackets):
- No method text states what a step ends with, and every method text is written to Larry, not to the person [T-3, T-4, T-5]. The methods play, but the cards will not pass the Feynman card rule without a text pass.
- 10 of the 10 methods compared with the PWS source differ from it [research section 4]. OR-32 covers 2.
- The resolver cannot reach 10 of the 29 methods from their own framework name; for Six Thinking Hats it returns a command that cannot run [S-5, S-6].
- The deck command cannot run: its resolver step names route ids that exist in one data file only [V-6].

## a. The working set of the first chat cut (OR-31, OR-36, OR-37)

### a.0 Skill 0: Larry (OR-37)

- What it is: agents/larry-extended.md, skills/larry-personality/SKILL.md, the personality references, the output style floor, and the MCP server instructions (lib/mcp/runtime-instructions.cjs:35-41) [L-1, L-3].
- Source of his defects and fixes: 405-LARRY-EXAM.md in this folder. It did not exist when this design was written. This design names no Larry defect of its own. A defect in Larry ranks above a defect in any command.
- Carrier per place:

| Place | Carrier that gives the person Larry | State |
|---|---|---|
| CLI, local Code tab | the agent file, the skill, hooks, the server instructions | PROVEN to exist; behaviour is the subject of the Larry examination |
| Desktop chat | (1) the MCP server instructions [L-1]; (2) the tool descriptions; (3) skills/larry-personality as a skill (the chat loads skills and commands as skills, L-4); (4) the one identity line in each recipe body (404-DESIGN.md 3.10) | (1) UNVERIFIED for a bridged server; (3) UNVERIFIED that it loads without a request; the agent file does NOT load (L-4). The Desktop spike session decides [L-5] |

- Decision: in the chat the first carrier is the server instructions plus the tool descriptions, because they arrive with every tool of the room server. The skill is the second carrier. If the spike shows that the instructions do not reach the model, the fallback is the `room_bind` and `room_startup` results (405 slice 7 "Instructions and room_bind context" already owns that text). No new carrier is built here.

### a.1 The process skills after OR-36

OR-36 makes "status and next move" and "see the room" actions of Larry, not commands. So the first chat cut has 3 process skills with a name and 2 persona actions with no name.

| # | Skill or action | Existing MCP tools it rides on | Absorbs | Needs from Larry: trigger | Card | Label |
|---|---|---|---|---|---|---|
| P1 | Open or start a room (name in the terminal: ignite) | `room_list`, `room_create` (returns an F.0 gate), `gate_answer`, `room_bind`, `context_assemble`, `room_startup` | new-project (fold), mos (case "no room"), the room part of onboard, rooms list and open | first activation; no bound room; the person names a room | F.0 creation gate (click-proof in the chat, OR-4); F.1 next-move card from `room_startup` | none |
| P2 | File a meeting | `meeting` (file-meeting), `gate_render`, `gate_answer`, `artifact_file` | speakers stays a pointer | the person pastes or names a transcript | as 405-MCP-PARITY-DESIGN.md section 5 (Phase 405.1): one claim list, one approval | "proposed" on every claim (Part 9) |
| P3 | Quick research | `research_run` (ops plan, grant_request, run_quick, basket, file) | the chat door of whitespace, find-connections, find-analogies, eureka perspectives | the person asks what is known; a method step asks for evidence | the grant gate of each run; the evidence card | the source of each finding |
| A1 | Status and next move (action) | `room_state`, `status_read`, `suggest_next`, `chain_resolve`, `chain_run`, `gate_answer` | status (REMOVE-36), suggest-next, act, mos, memory-cortex-reach | every turn start with a bound room; after every filing; "what now" | the next-move card (405 slice 14, F.1) | none |
| A2 | See the room (action) | `room-dashboard`, `room-wiki`, `room-graph` views [V-1], `view_compile` wiki [V-2], `room_search`, `room_artifact`, `room_graph` graph-query | wiki, dashboard, room, visualize, graph (REMOVE-36) | right after `room_bind` and `room_startup` (the server instructions say it, L-1); "show me", "where is" | none (read only) | none |

Check against OR-31: it names 5 process skills. All 5 jobs are present; 2 of them have no command name after OR-36.

### a.2 The 29 methods of group C, in the order of value of the working-set report

Columns. Text: the own text source, file and heading (line). Framework: `connector.framework` today. Flow: the flow kinds the method needs (ordered; basket = any-order; choice; return). Blocks: what blocks it other than Theo. Path: AS-IS = it plays on the shared recipe path with a recipe row only; EDIT = it needs a text edit of its reference first; OWN = it needs a method-specific part. "Plays" = the 404 test of 404-DESIGN.md 3.3 (at least 2 step records with a title and a body) passes on HEAD. PWS = the result of research section 4.

What every method needs from Larry is the same and is stated once: trigger = `suggest_next` names it (the local table, S-2, S-3) or the framework chain resolves to it (S-4), or the person names the job; card = the method card (step F.2, basket F.8, choice and return F.1; 405 3.12.3), then the filing gate F.0 and the next-move card F.1 under rule E of 404-DESIGN.md 3.4; label = `OWN_TEXT_LABEL` of 404-DESIGN.md 3.3a whenever the steps are not from Theo.

| # | Method | Text (file, heading, line) | Framework today | Flow | Plays | Path | Blocks other than Theo | PWS |
|---|---|---|---|---|---|---|---|---|
| 1 | beautiful-question | R/beautiful-question.md, "## Phases" :28, 3 phases | Beautiful Question Framework | ordered, return | yes | AS-IS | none | differs (return point) |
| 2 | diagnose | R/diagnose.md, "## Phases" :54, 5 phases | Problem Definition Transformation Framework | ordered | yes | AS-IS | phases 2 and 3 are silent assessments, not steps for a person | UNVERIFIED |
| 3 | analyze-needs | R/analyze-needs.md, "## Phases" :35, 5 | Jobs to Be Done (JTBD) | ordered | yes | AS-IS | none | differs (heading level) |
| 4 | challenge-assumptions | R/challenge-assumptions.md, "## Phases" :31, 4 | Red Teaming | ordered | yes | AS-IS (404 pilot) | none | differs; OR-32 |
| 5 | root-cause | R/root-cause.md, "## Phases" :64, 4 | Root Cause Analysis | ordered, basket or choice, 2 returns | yes | AS-IS (404 pilot) | resolver returns /mos:causal first (S-5) | differs; OR-32 |
| 6 | structure-argument | R/structure-argument.md, "## Phases" :34, 5; Seed in the command file | The Pyramid Principle | ordered | yes | AS-IS | resolver returns /mos:mos-reason first | differs |
| 7 | think-hats | R/think-hats.md, "## Phases" :45, 4 | Six Thinking Hats | ordered; basket of 6 hats in phase 2 | yes | AS-IS | resolver returns /mos:bono first; the lens-engine call that the body names has no step (C/think-hats.md:73, :85) | differs |
| 8 | lean-canvas | R/lean-canvas.md, "## Phases" :28, 4 | Lean Canvas | ordered | yes | AS-IS | none | UNVERIFIED |
| 9 | value-proposition | R/value-proposition.md, "## Phases" :137, 5; gate order in C:99-113 | PWS Value Proposition | ordered with a stop at each gate (GUESS: a return node with `go_on` and `stop`) | yes | AS-IS | registry name is validate-proposition (S-7); resolver returns /mos:build-thesis first | differs (no average) |
| 10 | scenario-plan | R/scenario-plan.md, "## Phases" :32, 7 | Scenario Planning | ordered, return (phase 7) | yes | AS-IS | resolver returns /mos:explore-futures first | differs (7 against 4) |
| 11 | mullins | C/mullins.md :73-110; R/mullins-7-domains.md, "## The Seven Domains" :12 | Mullins Model | basket of 7 | no (no phase heading, T-9) | EDIT | none | UNVERIFIED |
| 12 | explore-domains | R/explore-domains.md, "## Phases" :32, 5 | Domain Selection | ordered | yes | AS-IS | none | UNVERIFIED |
| 13 | map-unknowns | R/map-unknowns.md, "## Phases" :44, 4 | Knowns and Unknowns Matrix Framework | basket of 4 (GUESS) or ordered | yes | AS-IS | the plan exit to `research_run` is not named by the route | UNVERIFIED |
| 14 | explore-trends | R/explore-trends.md, "## Phases" :35, 5 | S-Curve Analysis (wrong: the file title is Trending to the Absurd) | ordered | yes | AS-IS after the label fix | resolver returns /mos:analyze-timing first | differs |
| 15 | macro-trends | R/macro-trends.md, "## Phases" :33, 6 | PEST Analysis | ordered | yes | AS-IS | none | UNVERIFIED |
| 16 | analyze-timing | R/analyze-timing.md, "## Phases" :41, 6 | S-Curve Analysis | ordered | yes | AS-IS | none | UNVERIFIED |
| 17 | analyze-systems | R/analyze-systems.md, "## Phases" :26, 5 | Systems Thinking | ordered | yes | AS-IS after the label fix | shares its label with systems-thinking | UNVERIFIED |
| 18 | systems-thinking | R/systems-thinking.md, "## Phases" :126, 4 (and "## The Five Moves" :62) | Systems Thinking | ordered | yes (the 4 phases) | AS-IS; text decision open (T-8) | resolver returns /mos:analyze-systems first | UNVERIFIED |
| 19 | find-bottlenecks | R/find-bottlenecks.md, "## Phases" :30, 5 | Reverse Salient Analysis | ordered | yes | AS-IS for the walk | the engine part stays a pointer to `research_run` | UNVERIFIED |
| 20 | build-knowledge | R/build-knowledge.md, "## Direction 1" :52 and "## Direction 2" :83 | Ackoff Pyramid | choice of a direction, then ordered | no (T-6) | EDIT | none | UNVERIFIED |
| 21 | build-thesis | R/build-thesis.md, "## Phases" :37, 4 | PWS Value Proposition | ordered, with a gate after phase 2 | yes, with a cut body (T-7) | EDIT (1 heading) | shares its label with value-proposition | UNVERIFIED |
| 22 | leadership | R/leadership.md, "## Phases" :81, 4 | Adaptive Leadership | ordered | yes | AS-IS | none | UNVERIFIED |
| 23 | dominant-designs | R/dominant-designs.md, "## Phases" :53, 6 | Dominant Design | ordered today; the PWS flow is a basket of 4 with a return | yes | AS-IS | research mode is a pointer | differs (flow kind) |
| 24 | find-analogies | C/find-analogies.md (438 lines; no reference, T-10) | Four Lenses of Innovation | 6 moments (verification report) | no | OWN | sends a room-derived description to a Brain search (boundary F3); the external mode needs a web approval | UNVERIFIED |
| 25 | grade | R/grade.md, "## Phases" :111, 5 | PWS Triple Validation Compass | ordered; phase 1 is a silent room read | yes | OWN (a server-side room read and the score) | resolver returns /mos:compare-ventures first; agents/grading.md names tools it is not granted (verification D-1); no agent in the chat | UNVERIFIED |
| 26 | causal | C/causal.md (279 lines; no reference) | Root Cause Analysis (wrong: it writes cause claims) | not a walk | no | OWN (`claim_write` path) | the route is broken; trace and predict do not exist; writes skip the claim writer (boundary F11) | n/a |
| 27 | discover | C/discover.md (231 lines); skills/client-discovery-interview | Jobs to Be Done (JTBD) (wrong) | ordered, 6 movements | no | OWN (an interview with a scaffold filing) | resolver returns /mos:analyze-needs first | UNVERIFIED |
| 28 | diffusion | C/diffusion.md (166 lines; no reference) | Adoption-Capacity Theory | ordered (GUESS) | no | EDIT (a reference file from the command text) | resolver returns /mos:analyze-timing first | UNVERIFIED |
| 29 | pipeline | C/pipeline.md (182 lines) | none | a chain of methods | no | OWN (it rides `chain_run`; it is a process skill, not a walk) | stale Brain names (C/pipeline.md:86) | n/a |

Counts: AS-IS 20; EDIT 4 (mullins, build-knowledge, build-thesis, diffusion); OWN 5 (find-analogies, grade, causal, discover, pipeline). 20 + 4 + 5 = 29.

Limits of "AS-IS", stated plainly: (1) the text is written to Larry [T-5]; (2) no step has an end line [T-3]; (3) 8 of the first 10 differ from the PWS flow and are not covered by OR-32. An AS-IS method can play its card walk today's text. Whether that text may ship is owner item WS-O1.

### a.3 The 4 skills of group A

rs-experts (`rs_experts_find`), rs-thesis (`rs_thesis_read`), eureka and eureka-portfolio (`research_run` perspectives and the Eureka tools). No change. They need from Larry: the trigger (a documented gap in the room; a request to rank linked ideas), the evidence card of `research_run`, and no label. Each still passes the proof ladder before it is called working.

## b. The shared mechanism

### b.1 One loader

The loader is `readOwnText(text, ownFlow)` of 404-DESIGN.md 3.3a in lib/core/framework-recipe/steps.cjs (404 slice S1). This design adds no second loader and no second rule. It states what the loader needs from a reference file, and where the files on HEAD do not give it.

Parsing rule (404 3.3a, with the keys of 405-DESIGN.md 3.12.3 "The step record"): one step record `{n, of, id, title, body, ends_with?, done_when?}` per heading `### Phase <n>: <title>`; `id` = `step-<n>`; `title` = the heading text cut at the first " ("; `body` = the lines to the next heading of level 2 or 3; `ends_with` and `done_when` from a line that starts "What you end with:" or "Done when:".

What a reference file must hold (the "recipe-ready" contract; the recipe table test of 404 3.3 checks the first 3 points, and this design adds points 4 and 5 to that same test):
1. One `## Phases` section.
2. In it, at least 2 headings `### Phase <n>: <title>`, n from 1 with no gap and no repeat.
3. A body under each heading.
4. No other heading of level 3 inside the section.
5. No phase heading outside the section.

Note X-WS-1 (to the 404 plan, no contract field): `parseReferencePhases` scans the whole file [T-1]. `readOwnText` must read phase headings inside `## Phases` only, or point 5 must hold for every row. Without one of the two, R/build-knowledge.md gives 10 steps with repeated numbers [T-6].

References that do not fit, and the smallest edit:

| File | Misfit | Smallest edit |
|---|---|---|
| R/build-thesis.md | "### Gate Logic" at :67 inside the section [T-7] | make that heading bold text under Phase 2 |
| R/build-knowledge.md | 2 direction sections, no `## Phases` [T-6] | one `## Phases` section with the 5 climb-up phases; climb-down stays in the terminal body for the first cut, with that reason in the recipe row |
| R/mullins-7-domains.md | no phase heading [T-9] | a `## Phases` section with 7 headings, one per domain, and `own_flow` with one `any-order` control over 1 to 7 (the basket pages by rule P of 405 3.12.2) |
| diffusion, discover, find-analogies | no reference file [T-10] | a new reference file with a `## Phases` section, written from the command body (EDIT or OWN rows of a.2) |
| R/systems-thinking.md | 2 structures [T-8] | decide which one is the method (text slice); the loader plays the 4 phases until then |
| R/diagnose.md, R/grade.md | a phase that is a silent act of Larry | merge the silent phase into the next phase body |
| all 27 phase files | no end line per phase [T-3]; text addressed to Larry [T-5] | optional for the loader (`ends_with` is optional). Needed for the Feynman card rule of 405 3.12.4. Done per method in the text pass of the proof ladder, not as one sweep |

### b.2 The planner and the label

Reused, by citation. No second rule.
- Planner: `planMomentKinds`, `advance`, `MAX_RETURNS` (405-DESIGN.md 3.12.3 "One planner, one transition function") and `planMoments`, `deriveStages`, `declaredStages` (404-DESIGN.md 3.4, rule M of 3.2).
- Label: the constant `OWN_TEXT_LABEL` (404-DESIGN.md 3.3a), first entry of `notices` whenever `source` is `plugin_reference`; the card source line of 405 3.12.3 "What the card may claim" (OR-28).
- Play rule: `play` in data/framework-recipes.json (404 3.3a). Every row that this design adds starts with `play: 'own_text'`. The flip to `theo_first` follows check G-PWS (404 3.14) per method.
- End of a walk: rule E of 404 3.4 (filing gate F.0 through `gate_render` and `gate_answer`, then `artifact_file`, then `suggest_next`).
- Joining: the 6 steps of 404-DESIGN.md section 10. This design changes none of them.
- The chat route before Phase 404 lands: the play line P4 of 405-MCP-PARITY-DESIGN.md 7.1.

### b.3 Selection by context on the one governed path

The path: `suggest_next` (sensors, then the local brief) -> the decide step -> `chain_resolve` (the resolver). No second selector is added.

Verified in code:
- Local leg: `next_move` comes from the local brief and data/section-command-relevance.json [S-2]. All 29 methods, deck, file-meeting, research and ignite are in that table; value-proposition is there under the name validate-proposition [S-3]. This leg needs no Theo, so selection works when Theo does not answer (OR-30).
- Framework leg: the resolver returns the FIRST command of `framework_index[framework]` when no advisor context exists [S-4].

Skills the framework leg cannot reach from their own framework name (10 of 29) [S-5, S-6]:

| Skill | Resolver returns instead | Fix |
|---|---|---|
| root-cause | causal | recipe-first order (below); relabel causal |
| structure-argument | mos-reason | recipe-first order; mos-reason leaves the set (e.4) |
| think-hats | bono (cannot run) | recipe-first order; bono is hidden (e.2) |
| scenario-plan | explore-futures | recipe-first order |
| explore-trends | analyze-timing | relabel explore-trends to "Trending to the Absurd" (a canon name, W-6) |
| systems-thinking | analyze-systems | relabel analyze-systems to "Nested Hierarchies" (a canon name; GUESS on the fit, the PWS chapter nested-hierarchies.md exists) |
| grade | compare-ventures (Part 8 instruction) | recipe-first order; compare-ventures is hidden |
| discover | analyze-needs | relabel discover (GUESS: "Continuous Discovery"; the plan picks from data/framework-names.json) |
| diffusion | analyze-timing | recipe-first order for "Adoption-Capacity Theory" |
| value-proposition | build-thesis | recipe-first order; relabel build-thesis (GUESS on the name) |

The fix has 2 parts, both data and generator, no run-time rule:
1. Relabel (defect class 9, slice X9): each recipe command gets a primary framework that no other recipe command has. This is also what the recipe table needs: one row per primary framework, and no command twice (404 3.3).
2. Recipe-first order: scripts/build-command-registry.cjs writes the command of the data/framework-recipes.json row first in `framework_index[<that framework>]`, and leaves a command with `visibility: hidden` out of `framework_index`. Test: for every recipe row, `composeWorkflow([key])` step 1 equals the row's command; no hidden command is step 1 of any framework.

Process skills and group A have no framework (or share one). They are reached by the server instructions [L-1], by `next_move`, and by name. pipeline is reached by name and by `act` in chain mode.

## c. The proof ladder (OR-31, OR-37)

Rule: no skill is called working from reading. A skill joins the cut only after step 1 and step 2 pass. A skill that fails leaves the cut with one stated reason in 405-WORKING-SET-LEDGER.md (a new file, written by the ladder runs), and blocks no other skill.

Rung 0, Larry first, in each place (before any method):

| Check | Evidence that counts | Automated? |
|---|---|---|
| identity line on the first reply | transcript line | chat: person; terminal: a Jev replay or an eval |
| room read at turn start | a `room_bind`, `context_assemble` or `room_state` call before the first claim about the room | trace checker |
| one skill selected by context on the governed path | a `suggest_next` call, then the skill it names | trace checker |
| one gate card | a `gate_render` call, the card seen, a `gate_answer` receipt | trace for the calls; a person for "seen" |
| the OR-30 label when Theo does not answer | `OWN_TEXT_LABEL` byte for byte in the reply | trace checker (404 3.12) |
| the close on the engine's step | `stop_gate_check` after a filing; the reply ends on the engine's next move | trace checker |

The Larry examination file owns the detail of rung 0. The ladder below starts only when rung 0 passes in that place.

Step 1, terminal, on a fixture room (a registered room made by the test, never the legacy `room/` path):

| Skill kind | Run | Evidence that counts |
|---|---|---|
| method (recipe) | one full walk with a scripted answer file | the artifact file under the `produces` folder; the `artifact_file` receipt `ok`; the trace passes `checkTrace` (404 3.12); the label present; no `body` text in the artifact (404 3.9) |
| process skill | P1: create, bind, startup. P2: one transcript to proposed claims. P3: one quick run offline (`run_quick` with `offline: true`) and one approved run | P1: the room in the registry and a decision node. P2: claim nodes with `review_status` proposed and the decision node. P3: the grant gate answer and the evidence card |
| group A | one call per tool on a fixture with stored discoveries | the tool result with ids from the fixture |
| deck | one walk of the Feynman style | the section artifact and the rendered file (e.1.3) |

Step 2, Desktop chat, same fixture room through the bridge: the same run, with the card shown as an MCP App view (or the text fallback when the host shows no view), and a read-back after every write (405 3.3).

What is a test and what needs a person:
- Automated: the recipe table test; the step reader and planner tests; the terminal walk with an answer script (the shim walk of 404 3.7 is code); the trace checker on a recorded trace; the registry order test of b.3; every lint of section d.
- Needs a person: every step 2 run (the Desktop app, the owner at the computer); "the card was shown and was clear" (the Feynman rule); the reading of each rewritten method text (OR-32 for the 2 pilots; WS-O1 for the others); the cut read (release rule 10).
- Order: the 2 pilots first (Phase 404), then batches in the order of a.2. GUESS: 5 methods per batch; plan 404.1 fixes the size (404 owner item O3).

## d. The cross-cutting fixes as slices

One slice repairs one defect class for all the commands it touches. Counts are those of the working-set report ("about"); they were not counted again. Order as listed.

| Slice | Defect class | Commands | Already held by | What is new here | File classes | Guard test | Owner phase |
|---|---|---|---|---|---|---|---|
| X1 | false completion and the phantom step | about 33 | 405-MCP-PARITY-DESIGN.md slice PH, section 4.1 (the PROVEN lines) and boundary F9 | nothing; cited | ROUTER, pipeline-state | the PH tests | 405 (Cut 2) |
| X2 | declared shape against the real decision moments | at least 78 | 404 rule M for recipes (the declaration is derived, never typed) | a checker for the non-recipe commands (rule below) | scripts/check-shape-declaration.cjs, command frontmatter, data/hitl-shape-backfill.json | the checker in `--strict` on the changed files | 401 (new slice 8) |
| X3 | method text outside the command file | about 28 | 404 S1 (`readOwnText`), parity P4 | recipe rows and reference edits of b.1 | data/framework-recipes.json, references/methodology | the recipe table test | 404.1 |
| X4 | writes to the legacy `room/` path with no registered-room door | about 40 | 405 slice 2 (the rule and the wrapper), parity slice PG (router writes) | a sweep of the command text: `room/<section>/` becomes "the bound room"; `fileEvidenceWithReadback` is named with its call line or removed | commands/*.md, skill mirrors | a lint: no command body writes to a path that starts `room/` | 401 (new slice 9), after 405 slice 2 |
| X5 | false Desktop claims in command text | about 24 | 405 slice 1 (capability facts), docs/CLAUDE-SURFACE-MODEL.md | a sweep of the command text against the surface model words | commands/*.md | a lint with the banned sentences listed from the 24 hits | 401 (same sweep as X4) |
| X6 | stale Brain tool names | 14 | 401-DESIGN.md slices 3 and 3a | add agents/grading.md:51, :56, :60 and C/deep-grade.md:93-95 to its count if they are not in it (UNVERIFIED) | as 401 | as 401 | 401 |
| X7 | lib function named with no call line | about 14 | OR-34 covers 8 by hide or repair | a lint: a command body that names `lib/...` exports must also hold a runnable line (`node scripts/...`) or an MCP tool name | commands/*.md | the lint, WARN first | 401 (new slice 10) |
| X8 | web egress or room write with no approval card | about 13 | quick 261127-bnd (OR-33) for the 5 that touch Part 8; parity PG 3.3 for card-free router writes | futures (e.1.2), vault (e.5), the persona preview write (verification D-3) if PG does not hold it (UNVERIFIED) | lib/core/futures, scripts | a test per site: the call refuses without a token | Cut 1 (bnd), 405 (PG), this design (e.1.2, e.5) |
| X9 | framework label differs from the method that runs | 12 | none | the relabel and recipe-first order of b.3 | commands frontmatter, scripts/build-command-registry.cjs, data/command-registry.json | the registry order test of b.3 | 404 (before plan 404.1) |
| X10 | pointer that does not name the working chat tool | about 10 | parity PH 4.2 and 4.3 | nothing; cited | ROUTER | the PH tests | 405 (Cut 2) |

The rule for X2 (78 or more declarations):
- The correction is made by a checker, never by hand.
- Which is the truth. For a recipe command: the plan (404 rule M3); the frontmatter is the printed output of scripts/dev/404-derive-stages.cjs. For every other command: the body, read as "the moments where the person must choose before work or a write goes on". The checker extracts these moments from the body (card calls and Shape ids in the text), prints a proposed `hitl_stages` list, and fails when the frontmatter differs.
- When the body itself is wrong (a write or an egress with no card), the body is fixed first (class X8) and the declaration follows.
- A command that is hidden, removed or deleted in section e is not corrected.
- GUESS: the extraction is exact for bodies that name the shape id beside each card. For the others the checker prints "cannot derive" and the command goes to a short hand list that a person reads; that list must be stated with its count in the 401 plan.

## e. The cleanup (OR-34, OR-35, OR-36) as slices

### e.1 Repair (3 commands)

e.1.1 qualify-opportunity.
- Fact: the functions exist and are exported (lib/core/eureka/qualify-opportunity.cjs:625-631: `qualifyCandidate`, `skipCandidate`, `renderQualificationCard`); no caller exists and the command file holds no command line (verification report B4-1).
- Entry point: a new door script scripts/qualify-opportunity-command.cjs with a switch-case router: `list`, `show <id>`, `qualify <id> --gate <gate id>`, `skip <id> --reason <text>`. It resolves the room through the registered-rooms wrapper of 405 slice 2.
- Card: one F.1 card per candidate (qualify, skip, later). The terminal fires it with AskUserQuestion; the chat with `gate_render` and `gate_answer`. A candidate enters the bank only after an approve (Part 9). The fixed `brain_available: false` (:617 by the verification report) gets the OR-30 label, not silence.

e.1.2 futures.
- Facts: no start step and no close step in the command file; `runSignalResearch` (lib/core/futures/orchestrator.cjs:1223) calls `fetchCorpus` (:1244) with no approval; files are written before the gate (:340-367, boundary F4).
- Entry point: scripts/futures-command.cjs with `start <seed>`, `ring`, `research --plan`, `research --token <t>`, `close`.
- Web approval card: `research --plan` prints the exact words that would leave the machine (the handle of at most 6 words) and the source, and returns a single-use token. Larry shows one F.0 card "Send these words to <source>?". Only `research --token` fetches. `runSignalResearch` refuses without a token, as scripts/query-semantic-scholar.cjs:514-524 does. The ring files are written after the ring gate, not before.

e.1.3 deck (OR-36: repaired, not hidden).
- Facts: the resolver step cannot run [V-6]; the generator renders a fixed 10-slide deck and takes no section input [V-7]; the stage prompts are in a redirect skill file and no HEART text is in the plugin [V-8, V-9].
- Smallest repair that runs end to end in the terminal:
  1. Remove the "resolve then runChain" step (C/deck.md:114) and the rule line that repeats it. The style pick is one F.1 card; the styles come from data/deck-styles.json. No chain is resolved, because no chain exists.
  2. Own text: 2 new reference files, references/deck/feynman.md (6 phases, ids as `feynman_stages`) and references/deck/heart.md (5 phases, ids as `heart_sections`), each with a `## Phases` section in the contract of b.1, written from the PWS chapters feynman-method.md and heart-pitch-framework.md in the plugin's words. The mesh style plays the first, then the second. The Brain fetch for HEART becomes "Theo first, own text with the label" (OR-30).
  3. The walk: the sections play as an ordered walk with accept, reshape, skip per section. The declared shape becomes `hitl_stages` (today one F.1; real: 5 to 11 cards).
  4. Output: the accepted sections are filed as one artifact (deck/<style>/<name>.md) through the filing gate. Render: scripts/generate-deck.cjs gains one input mode, `--sections <file>`, that renders the given sections in its existing page shell; without the flag it behaves as today. This is the only new code.
  5. The alias line for `feynman-engine` stays in data/deck-aliases.json; the sentence in the body that calls it a live alias is removed.
- In the chat: the section walk plays on the method card from the own text (`framework_play`, source `plugin_reference`) and the section text is filed with `artifact_file`. The HTML render needs a shell, so Larry says in one line that the page is built in Claude Code. `view_compile` keeps answering "not yet wired" for `deck` [V-2] until a later slice.
- deck also receives the presentation views and the publish step (e.3).

### e.2 Hide (9 commands)

List: bono, explore-opportunity, intel-pipeline, rs-fetch, rs-explain, auto-explore (OR-34 b, without deck and show) and compare-ventures, scheduled-tasks, validate (OR-34 e).

Mechanism:
- Where the state is recorded: the frontmatter key `visibility` of the command file, new value `hidden` (the key exists, S-8). The generator copies it to data/command-registry.json. No new file and no new key.
- What the name answers: the command file stays. Its body is replaced by one honest line: what does not run today, and the skill that stays (for example bono: "This debate does not run yet. /mos:think-hats runs the six hats with you."). The old body moves to docs/retired-commands/<name>.md so the method text is not lost.
- What follows the flag: not listed by help (C/help.md reads `visibility`); not in data/help-groups.json; not in `framework_index` (b.3); not in the router enums of ROUTER; not offered by `suggest_next` (data/section-command-relevance.json rows removed).
- GUESS: the frontmatter `disable-model-invocation: true` keeps the skill out of the model's list in Claude Code and in the chat. The plan checks it with the claude-code-guide agent before use.
- Counts: a hide removes no file, so the pins of 113 [W-7] do not move. Rows that move: data/help-groups.json (9 rows out), `framework_index`, the router enum snapshots, data/section-command-relevance.json.
- Before the hide: rs-explain loses its Cypher leg and compare-ventures loses its Part 8 instruction on the boundary branch (OR-33; boundary F1, F2). intel-pipeline's default gate becomes `approved: false` (boundary F8).
- auto-explore: only the manual command is hidden; the ambient path through `stop_gate_check` stays.

### e.3 The eleven "see the room" commands (OR-36)

Each command leaves the command set. The working part stays. Larry uses it by context.

| Removed command | Working part that stays | Larry's trigger (tool call, signal) | The one line the old name answers |
|---|---|---|---|
| wiki | `room-wiki` view and `view_compile` wiki [V-1, V-2] | the person asks to read or browse the room; call `room-wiki`, or `view_compile {view: 'wiki', page_id}` for one page | "I show the room as linked pages when you ask to read it. There is no wiki command." |
| dashboard | `room-dashboard` view; in the terminal lib/ui-shell/launch.cjs | right after `room_bind` and `room_startup` (L-1); "open the dashboard" | "The room view opens when a room is open. Ask me to show the room." |
| room | `room_state`, `room_search`, `room_artifact`, `context_assemble`; scripts/room-question.cjs in the terminal | a question about what the room holds | "Ask me about the room in plain words." |
| status | `room_state` status and `status_read` (scripts/mos-status.cjs) | every turn start with a bound room; "where am I" | "I read the room state at the start of each turn. Ask me where things stand." |
| visualize | `room-graph` view | "show the graph" | as graph |
| graph | `room_graph` graph-query, opened read-only (boundary F7 first), and the `room-graph` view | a question about how things connect | "Ask me how two things in the room connect." |
| show | none of its own (a selector over the others) | Larry is the selector | "Tell me who the work is for; I pick the form." |
| present | scripts/generate-presentation.cjs | moved under deck | "/mos:deck builds what you show to others." |
| export | scripts/generate-hub.cjs, scripts/generate-standalone, scripts/render-pdf | the person asks for a file to send; Larry runs the generator in Claude Code and names the file; in the chat one honest line (the `export` tool returns instructions only) | "Ask me for a file to send. In the chat I say where it can be built." |
| snapshot | scripts/generate-snapshot.cjs | the person asks to freeze a copy; before a risky change | "Ask me to freeze a copy of the room." |
| publish | scripts/publish-ops | moved under deck as its share step, in Claude Code only, behind one F.0 card that names the URL and what leaves the machine | "/mos:deck can share a deck to a link, after you approve it." |

Working parts that only a removed command exposed, one outcome each:

| Part | Outcome | Reason |
|---|---|---|
| the wiki editor that rewrites a room file with no card and no conflict check (C/wiki.md:100) | DROPPED; OWNER item WS-O3 because a person may use it | a material write with no card (Part 9); the person can edit the file in an editor, or ask Larry, who files through `artifact_file` with a gate |
| the static wiki export (C/wiki.md:92-94) | kept behind the export trigger | it is one more file export |
| the presentation views (scripts/generate-presentation.cjs) | moved under deck (a render style of deck) | same job: what the person shows to others |
| the publish step | moved under deck, with the F.0 card | it sends room content outside; it had no approval (verification report B4-9) |
| the snapshot | kept behind a context trigger | parity design F14: `chain_run` already runs the snapshot script |
| the browser shell of the dashboard | kept behind a context trigger in Claude Code | the tool text of `room_list` already tells the person how to open it; that text names `/mos:dashboard shell` and must change to plain words (a pin, e.6) |
| the terminal room question (scripts/room-question.cjs) and the claim checks (scripts/claim-checks.cjs) | kept behind a context trigger | Larry calls them when the person asks |
| the graph derive scripts named by graph | kept as maintenance under doctor | not a person job |
| the radar chart | NOT FOUND as a working part: C/radar.md runs a changelog slice only [V-5] | the `export` tool enum value `radar` is a pointer with nothing behind it; PH (parity) makes it an honest line. UNVERIFIED whether a chart generator exists under another name |
| the selector data of show (data/publish-needs.json) | dropped with show | its weakest job ran the developer command radar (verification B5-1) |

How the name stays resolvable: for one release each of the 11 command files stays as a hidden stub (e.2 mechanism) whose body is the line above. In the release after, the file is deleted and data/command-deprecations.json gets an entry with `replaced_by: null` and the line in `reason` (the 401 slice 5 method). visualize is the exception: it is already an expired alias and follows 401 slice 5 at once.

### e.4 Delete (the six expired aliases) and the reconciliation with Phase 401 slice 5

The two lists are the same six names: heal, hmi-status, mva-brief, mva-report, organize, visualize (OR-34 c; 401-DESIGN.md slice 5). 401 slice 5 owns the deletion; this design adds no second slice. Three points must change in 401 slice 5 before it runs (note X-WS-2 to the 401 plan):
1. visualize: its redirect target is `/mos:dashboard --mermaid` (AC5.4), and OR-36 removes dashboard. The deprecation entry gets `replaced_by: null` and the line of e.3. AC5.4 drops that run.
2. organize: its redirect target `/mos:rooms organize` is not implemented (verification report B4-4). The entry says so in plain words; AC5.4 drops that run or the target is built first (owner item WS-O6).
3. The OR-34 guard asks that a deleted name stays resolvable. After a file is deleted, the host answers an unknown slash name itself; the plugin cannot change that. So "resolvable" means: /mos:help and the router's unknown-name answer read data/command-deprecations.json and say the line. This is one small read in scripts/help-renderer.cjs and in the PH pointer code.

### e.5 The merges of OR-34 d (with the guard: both texts read at heading level)

| Merge | Keeps from the folded command | Keeps from the staying skill | Lost | Outcome |
|---|---|---|---|---|
| trending-to-absurd into explore-trends | the graph seed (Act 1) as an optional first step in the terminal; the opportunity-pick gate | the 5 phases (the same reference file) | the 5-act dispatch shape and the mitigation roadmap stage | FOLD; the roadmap stage is named in the stub line as not carried |
| hat-briefing into think-hats | the read of stored hat states and the per-hat panel, as a read-only "briefing" answer when hat states exist | the rotation walk | nothing a person uses | FOLD |
| deep-grade into grade | nothing new: grade already holds "Full Parallel Mode (`--full`)" (C/grade.md heading) | fast grade and `--full` | the separate calibrate-once phase, if `--full` does not hold it (UNVERIFIED) | FOLD after one check of that point |
| new-project into ignite | the `--express` and `--from-brief` arguments; the seed from the opportunity bank (Step 6.1); the user file step | the 3 gates on runChain | the long exploration talk (Step 3) | FOLD; the 2 arguments become ignite arguments |
| mos into suggest-next | the 3 cases (no room, empty room, full room) | the ranked move | nothing | FOLD into action A1 |
| memory-cortex-reach into suggest-next | nothing: it is a reach that fires at a gate, not a job | | nothing | FOLD (the reach stays in the sensors; only the command file goes) |
| user-needs into analyze-needs | | | a method variant: the PWS source has its own chapter with six moves (research section 4) | OWNER, item WS-O4 |
| explore-futures into scenario-plan | | | a method variant: a horizon scan with weak signals, not a 2x2 of worlds | OWNER, item WS-O4 |
| mos-reason into structure-argument | | | a different job: it rewrites the reasoning file of every section with helper agents; the `room_graph` reasoning commands already hold that work | OWNER, item WS-O5; recommended: the command goes, the part stays behind `room_graph` as a persona action |
| snapshot into export | | | | SUPERSEDED by OR-36: both commands go (e.3) |

A folded command file stays one release as a hidden stub with its line, then is deleted with a deprecation entry, as in e.3.

### e.6 The six special cases (OR-34 e)

| Command | Slice |
|---|---|
| scientific-roadmap | remove the written refusal (C:113, :138 by the verification report); write references/methodology/scientific-roadmap.md from the PWS chapter scientific-roadmapping.md ("Step 1" to "Step 7") in the contract of b.1; add the missing card for stage `path-enumeration`; it joins the recipe path after the 29 |
| compare-ventures | boundary branch: replace C:92-94 with "framework names and the problem type only"; then hide (e.2) |
| scheduled-tasks | hide (e.2); the line says that no scheduler runs |
| validate | correct the label (C/validate.md:25), then hide (e.2) |
| score-innovation | reword C/score-innovation.md:20 and the help line: a judgement, not a computed score; no code |
| vault | one F.0 card before an import moves files: it lists the count and the target folder; the import script refuses without the gate answer |

### e.7 The resulting count of person-facing skills

| Step | Count | Source |
|---|---|---|
| command files today | 113 | W-1 |
| minus developer and maintenance (group F) | 93 | 20 commands |
| minus the eleven of OR-36 | 82 | wiki, dashboard, room, status, graph, present, export, publish, visualize, snapshot, show |
| minus hidden | 73 | the 9 of e.2 |
| minus the other 5 expired aliases | 68 | heal, hmi-status, mva-brief, mva-report, organize |
| minus the folds | 59 | the 9 of e.5 (snapshot is counted in OR-36) |

59 person-facing skills = 4 (A) + 20 (B) + 29 (C) + 3 (deck, futures, qualify-opportunity) + 3 (scientific-roadmap, score-innovation, vault). If the owner keeps user-needs and explore-futures as methods (WS-O4), the count is 61.

The first chat cut against the reduced list: the 29 methods are 29 distinct recipes. No method of group C is folded into another, and no folded command adds a recipe. The cut is: Larry, 3 process skills, 2 persona actions, 29 methods, 4 of group A, and deck in its chat form.

### e.8 Tests, registries and data files that pin the command count or these names

| File | Pin | Direction |
|---|---|---|
| tests/test-400-job-sentences.cjs:78-89, :145-152, :292-306, :367 | 113 commands | 107 after 401 slice 5; 97 when the 10 stubs of OR-36 are deleted; 88 when the 9 fold stubs are deleted. A hide moves nothing |
| data/harness-manifest.json:11 | `source_count` 113 | the same 3 moves, by the generator |
| data/command-registry.json | 113 rows; `framework_index` | rows follow the files; `framework_index` changes at the hide (b.3) |
| data/command-deprecations.json | 3 entries | plus 6 (401 slice 5), plus 10, plus 9 |
| tests/test-400-description-budget.cjs leg B1 | the file set | rule S5-B1 of 401 slice 5 already reads the deprecation entries; no fixture edit |
| data/run-step-capabilities.json | names in the registry | the `--refilter` mode of 401 slice 5 |
| data/help-groups.json | the family rows | rows out at each hide, removal and fold |
| data/section-command-relevance.json | command names per section | rows of hidden, removed and folded names out; the staying skill in |
| skills/<name>/ (125 folders, W-2) | one mirror per command | follows the command files |
| lib/memory/soft-alias.test.cjs:111-114, tests/test-389-*.cjs, tests/test-209-declared-implies-wired.cjs:161-177, tests/test-36925-naming.cjs:57-58 | the 6 alias names | as 401 slice 5 states |
| connector registry, orchestration projection, render coverage, decision advisor table | generated | regenerate; counts move with the files |
| the tool descriptions of `room_list` and `export`, and the wire snapshots | the words `/mos:dashboard shell`, `/mos:export`, `/mos:wiki`, `/mos:present`, `/mos:radar`, `/mos:publish`, `/mos:snapshot` | reword to plain words in slice R36; the snapshots move once |
| data/publish-needs.json, data/deck-aliases.json | show and deck data | publish-needs is removed with show; deck-aliases stays |

Order rule: 401 slice 5, slice R36 and the fold slice edit the same registries. They run one after the other, never side by side, each with its own count move and reason.

## f. Placement by cut

### f.1 Slices and cuts

| Cut | Slices of this design | Cost (slices; new files; changed files) |
|---|---|---|
| Cut 1 | none new. The boundary branch (quick 261127-bnd, OR-33) carries: the compare-ventures instruction, the rs-explain Cypher leg, the intel-pipeline default gate, the futures token check, the find-connections and find-analogies wording, the whitespace sentence, the name in C/update.md, the admin text. UNVERIFIED: the content of that quick was not read; the list is from EXAM-GOLDFISH-boundaries.md | 0; 0; 0 here |
| Cut 2 (405 foundation) | none new. X1 and X10 are parity slice PH; X4's code half is 405 slice 2 and parity slice PG. Rung 0 of the ladder (Larry) runs here in the Code tab and in the chat spike | 0; 0; 0 here |
| Cut 3 (rest of 401, 402, 403) | WS-1 hide (e.2). 401 slice 5 with note X-WS-2 (e.4). WS-2 slice R36 (e.3: stubs, lines, tool text, the wiki editor outcome). WS-3 folds (e.5, without the owner rows). WS-4 repairs qualify-opportunity and futures (e.1.1, e.1.2). WS-5 special cases score-innovation, vault, validate, scheduled-tasks (e.6). 401 new slices 8 (X2 checker), 9 (X4 and X5 text sweep), 10 (X7 lint) | 8 slices; about 9 new files (2 door scripts, 2 lints, the checker mode, docs/retired-commands, 3 tests); about 70 changed files (9 hidden bodies, 11 plus 9 stubs, registries, help groups, the sweeps) |
| Cut 4 (404 and the 405 end slice) | X9 relabel and recipe-first order (before plan 404.1). WS-6 deck repair (e.1.3). The 2 pilots (404 S5, 405 slice 11). Phase 405.1 and P4 if they did not ship earlier (parity 7.1) | 2 slices here; 3 new files (2 deck references, 1 test); about 14 changed files |
| After Cut 4: plan 404.1 | the other 27 methods in batches through the ladder (c), each with its recipe row, the reference edit of b.1 and its text pass; scientific-roadmap after them | per batch: 1 slice; 0 to 3 new reference files; about 4 changed files per method |

OR-31 against this placement, stated plainly: the first cut that puts method skills in the Desktop chat is Cut 4, and it carries the 2 pilots as built by Phase 404. The aim of all 29 is met by plan 404.1 batches. Each batch ships in the cut that follows its ladder run. If the owner wants all 29 inside Cut 4 itself, Cut 4 waits for 27 more ladder runs and text readings (owner item WS-O2).

### f.2 The exact new rows for 401-405-E2E-PLAN.md (this agent does not edit the plan)

1. Front matter `inputs`, add: "405-WORKING-SET-DESIGN.md, 405-WORKING-SET-RESEARCH.md, 405-LARRY-EXAM.md".
2. Table "What done means", add 2 rows:
`| Every user | Larry is the same in each place and is proven first: identity line, room read at turn start, one skill picked on the governed path, one gate card, the own-text label, the close on the engine's step |`
`| Every user | the command set holds 59 skills for a person (61 if two method variants stay); no command is listed that cannot run; an old name answers one honest line |`
3. Table "Stages", row G, add to Work: "; hide 9 commands, remove the 11 room-view commands (working parts stay), fold 6 to 9 commands, repair qualify-opportunity and futures; the shape checker, the room path sweep and the call-line lint". Row I, add: "; the label fix and recipe-first order; the deck repair". Row J, add: "; then plan 404.1: the other 27 methods in batches through the proof ladder".
4. Table "Version cuts": Cut 3 Ships, add: "; the reduced command set (hide, remove, fold), the two repairs". Cut 4 Ships, add: "; deck runs end to end; the 2 pilot methods in the chat from their own text". Cut 4 Gate, add: "; rung 0 (Larry) passes in the terminal, the Code tab and the chat; each skill named as working has a ledger row with both ladder steps".
5. Table "Lanes", row L7, add: "; 401 slice 5, then slice R36, then the folds (strictly one after the other: same registries)". Row L8, add: "; X9 before the first 404.1 batch".
6. Table "New understandings", add:
`| U15 | The working set (OR-31 to OR-37): Larry is skill 0; 3 process skills, 2 persona actions, 29 methods, 4 that work today. 113 commands become 59 skills for a person. | A proof ladder per skill; a ledger file; the cleanup slices in Cut 3; the methods in batches after the 2 pilots. |`
`| U16 | No method text states what a step ends with; the texts are written to Larry; 10 of 10 compared methods differ from the PWS flow; the resolver cannot reach 10 of the 29 methods. | A text pass per method inside the ladder; the label fix and recipe-first order before the rollout. |`

### f.3 Gates that still hold

- The Desktop spike session (stage D): no step 2 of the ladder and no chat claim before its verdicts. The Larry carrier in the chat [L-5] is one of its questions.
- 367 plans 11 and 12 on origin/main before the 405 foundation build (PA-1).
- "CUT DONE" before any merge to main; every cut through scripts/release.sh with a real-room run read by a human.
- The owner reads the 2 rewritten pilot texts before the cut (OR-32).
- Each phase design passes a Goldfish round before its plan; this design has had none.

## g. Risks, owner items, and the Goldfish round

### g.1 Risks (in order)

1. The method text is not fit for a person. It plays, and the card shows instructions meant for Larry [T-5]. A cut of 29 methods on today's text would fail the Feynman rule 29 times.
2. The PWS difference is wider than the 2 pilots (10 of 10 compared). The 19 others are UNVERIFIED.
3. Larry in the chat rests on carriers that are UNVERIFIED [L-5]. If the server instructions do not reach the model, every skill runs without its host.
4. The reduction moves the command count three times; each move touches the same registries as 405 slices 2, 7 and 13 and 401 slice 5.
5. A hidden stub may still load as a skill in the chat (the GUESS of e.2).
6. The framework relabels of b.3 hold 3 GUESS names; a wrong canon name sends a Theo call to another method once a row flips to `theo_first`.
7. The X2 checker may not derive the moments of prose-heavy bodies; the hand list may be long.
8. The batch tables and defect counts were not checked again in this step; a count in section d can be off.
9. deck in the chat has no render; a person may read "deck works in the chat" as "I get slides".

### g.2 Owner items (recommendation first, one plain question each)

- WS-O1. Recommendation: yes, rewrite before a method ships. Picture: the method notes in the plugin were written as stage directions for Larry, and they do not follow the course flow for the 10 methods checked. Question: must each of the 27 other methods get its text rewritten to the PWS flow, in words for the person, before it joins the chat cut? Why it matters: without it the cards teach a flow the course does not hold.
- WS-O2. Recommendation: batches after Cut 4. Picture: 2 methods are built and proven by Phase 404; 27 more each need a run in the terminal, a run in the chat and a text reading. Question: may the 27 ship in batches after Cut 4, or must Cut 4 wait for all 29?
- WS-O3. Recommendation: drop it. Picture: the wiki page had an edit button that saved straight over a room file, with no question and no check for a second editor. Question: may that edit button go, so that edits pass through Larry with an approval, or through your own editor?
- WS-O4. Recommendation: keep both as methods (61 skills). Picture: user-needs and explore-futures are not copies of analyze-needs and scenario-plan; each is a method of its own, and the course has a chapter for user needs. Question: keep the two as separate methods, or fold them and lose the variant?
- WS-O5. Recommendation: the command goes, the part stays behind Larry. Picture: mos-reason does not build an argument with you; it rewrites the reasoning page of every room section with helper agents. Question: may it leave the command set and run as something Larry does when the reasoning pages are stale?
- WS-O6. Recommendation: say plainly that grouping rooms does not exist yet. Picture: the old organize command points to "rooms organize", which was never built. Question: build it, or let the old name answer that it does not exist?
- WS-O7. Recommendation: yes. Picture: vault and the removed export both make an Obsidian copy of the room; only vault can bring one in. Question: may vault keep only the import (with its approval card), with the export done by Larry on request?

### g.3 For the Goldfish round

Reading list: this file; 405-WORKING-SET-RESEARCH.md; 405-CONTEXT.md (OR-26 to OR-37); 404-DESIGN.md r3 sections 3.2 to 3.4, 3.14, 5, 10; 405-DESIGN.md r5.3 section 3.12.3; 405-MCP-PARITY-DESIGN.md sections 4, 7; 401-DESIGN.md slice 5; command-exam/EXAM-GOLDFISH-working-set.md; 405-LARRY-EXAM.md when it exists.

Attack points:
1. Is "AS-IS: 20" true? Take 3 references of a.2 and run the 404 parsing rule by hand. Check T-3 and T-5 in 3 other files.
2. b.3: run the resolver for the 10 frameworks and confirm the first command. Is recipe-first order a second selection rule in disguise?
3. e.2: does `visibility: hidden` reach every place that lists a command? Find a list that this design does not name.
4. e.3: find a working part of the eleven commands that the table misses. Check scripts/room-question.cjs, scripts/publish-ops and scripts/generate-presentation.cjs for a write or an egress with no card.
5. e.4: is the reading of "resolvable" for a deleted name acceptable under the OR-34 guard, or does it fail the ruling?
6. e.5: read the bodies of deep-grade and grade `--full`, and of new-project and ignite. Is anything a person uses lost?
7. e.7: recount 59 from the table of research section 3.
8. f.1: does any slice here repeat a slice of 401 r4, 404 r3, 405 r5.3 or the parity design r2?
9. Section c: can rung 0 be checked without the Larry examination file? Which evidence is missing?
10. The PWS comparison is at heading level for 5 methods. Read 2 of those chapters and say whether "differs" holds.

## Report fields

- STATUS: DONE as a design r1; PARTIAL as evidence (no run; the PWS comparison covers 10 of 29 methods; batch sections read for deck only).
- CHANGED: 405-WORKING-SET-RESEARCH.md and 405-WORKING-SET-DESIGN.md (new). No commit.
- VERIFIED: the facts of research section 2, by read commands in this session.
- UNVERIFIED: every run-time behaviour; L-5; X-2; the content of quick 261127-bnd; 405-LARRY-EXAM.md; the GUESS marks above.
- RISKS: g.1.
- NEXT: one Goldfish round on this design with the reading list of g.3; then the owner card with WS-O1 to WS-O7.
