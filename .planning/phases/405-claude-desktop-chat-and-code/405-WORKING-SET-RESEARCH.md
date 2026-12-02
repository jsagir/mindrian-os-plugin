---
phase: 405
kind: research (Elephant, resolve step of the command examination)
title: "The working set of MindrianOS skills: corrected table of the 113 commands, redundancy by job, facts for the design"
date: 2026-11-27
base: branch work/405-desktop
inputs: 405-CONTEXT.md (OR-1 to OR-37), command-exam/EXAM-BATCH-1 to 6 (summary tables), the four EXAM-GOLDFISH reports, 404-DESIGN.md r3, 405-DESIGN.md r5.3, 405-MCP-PARITY-DESIGN.md r2, 401-DESIGN.md r4, 401-405-E2E-PLAN.md
rules: every fact has a file and a line that was read in this session, or it is marked UNVERIFIED or GUESS. No text of the PWS source is in this file. No Theo or Brain tool was called. No command was run.
---

# 405 WORKING SET RESEARCH

Short names: `C/` = commands/; `R/` = references/methodology/; ROUTER = lib/mcp/tool-router.cjs; PWS = /home/jsagi/PWS-Book/chapters (read only).

## 1. How this file was made, and its limits

- The six batch files were read through their summary tables and the four review reports in full. The per-command sections of the batches were read for `deck` only. A defect count in section 3 is the count of the batch table; it was not counted again.
- Facts that the design relies on were read in the code in this session. They are in section 2 with file and line.
- No command was run (PROVEN: this agent ran read commands only). "Works in the terminal" stays ASSUMED for all 113, as the working-set report says (Blocker 2).

## 2. Facts read in code (PROVEN by read on 2026-11-27)

### 2.1 Counts

| Id | Fact | Source |
|---|---|---|
| W-1 | 113 command files | `ls commands/*.md` |
| W-2 | 125 skill folders | `ls skills` |
| W-3 | 17 agent files | `ls agents` |
| W-4 | 43 files in references/methodology/ (one is JSON) | `ls` |
| W-5 | data/command-registry.json: 113 command rows, 38 keys in `framework_index`, 23 curated chains | read with node |
| W-6 | data/framework-names.json: 427 names (`framework_names` plus `curated_extras`) | read with node |
| W-7 | The command count 113 is pinned at tests/test-400-job-sentences.cjs:78, :89, :145-152, :292, :306, :367 and data/harness-manifest.json:11 (`source_count`) | grep |

### 2.2 The method text (the loader input)

| Id | Fact | Source |
|---|---|---|
| T-1 | The phase heading pattern is `^### Phase (\d+):\s*([^(\n]+?)\s*(\(|$)`. `parseReferencePhases` scans the WHOLE file, not only the `## Phases` section, and returns `{id, name}` with no body | lib/core/dominant-design/theo-structure.cjs:85, :177-188 |
| T-2 | 27 reference files hold `### Phase <n>:` headings. Counts per file are in section 3 | grep per file |
| T-3 | 0 of the 43 reference files hold a line that starts "What you end with:" or "Done when:" (the 2 lines that 404 3.3a reads into `ends_with` and `done_when`) | grep, count 0 in every file |
| T-4 | Inside the `## Phases` sections of 24 references a search for a stated end of a phase (output, deliverable, exit, done when, by the end, move on when) gave 0 real hits. One line in R/scenario-plan.md names a bank step; it is not an end line | grep |
| T-5 | The phase text is written to Larry, not to the person: each heading carries a mode and a turn range, for example "(Investigative -- turns 1-3)", and the body holds lines such as "ONE question per response" | R/beautiful-question.md:30-63; R/diagnose.md:56-90 (read in full) |
| T-6 | R/build-knowledge.md has no `## Phases` section. It has 2 direction sections (:52, :83), each with Phase 1 to 5. The scan of T-1 gives 10 rows with 5 duplicate ids. The 5 headings of direction 2 (:87-91) have no body | read of headings |
| T-7 | R/build-thesis.md has a level 3 heading "### Gate Logic" at :67 between Phase 2 (:50) and Phase 3 (:78). The 404 body rule ("to the next heading of level 2 or 3") cuts the gate rule out of the Phase 2 body | read of headings |
| T-8 | R/systems-thinking.md holds 2 structures: "## The Five Moves" (:62, M1 to M5 at :66-94) and "## Phases" (:126, 4 phases). The loader reads the 4 phases only | read of headings |
| T-9 | R/mullins-7-domains.md has no phase heading. Its method is under "## The Seven Domains" (:12). The command holds the walk (C/mullins.md:73-110, from the verification report; not read again) | read of headings |
| T-10 | No reference file exists for: causal, discover, diffusion, find-analogies, pipeline, futures, scientific-roadmap, mos-reason, persona, bono, deck | `ls` against the name list |
| T-11 | Every one of the 27 phase files also holds "## Artifact Template" and "## Quick Pass vs Deep Dive" or "## Brain-Ready Interface". The artifact template names the output sections of the whole method, not the end of each phase | heading lists |

### 2.3 Selection on the governed path

| Id | Fact | Source |
|---|---|---|
| S-1 | `suggest_next` pulls `dispatchCandidateReaches`, takes the first reach, and makes at most one optional Brain call (`chainOfferForReach`) for a framework chain. A Brain absence gives a `grounded: false` disclosure, not an error | lib/mcp/tools/sensors.cjs:466, :480-512; lib/brain/chain-recommender.cjs:563, :613 |
| S-2 | The `next_move` of the same reply comes from the local brief (`resolveNextMove`), which reads data/section-command-relevance.json, a local table that is never sent to Theo | lib/mcp/tools/sensors.cjs:514-515; lib/core/feyminto/command-sources.cjs:77, :107 |
| S-3 | Every methodology of group C, the 2 pilots and the names `validate-proposition`, `deck`, `file-meeting`, `research`, `ignite` appear in that local table. `value-proposition` does not (its registry name is `validate-proposition`) | read with node |
| S-4 | The resolver turns a framework name into a command through `framework_index`. With no advisor context `_rankCommands` returns the list in registry order (alphabetical), so the first command wins | lib/workflow/command-resolver.cjs:334-335; data/command-registry.json |
| S-5 | `framework_index` rows where the first command is not the working-set skill (order as in the file): Root Cause Analysis: causal, root-cause. The Pyramid Principle: mos-reason, structure-argument. Six Thinking Hats: bono, hat-briefing, persona, think-hats. Scenario Planning: explore-futures, scenario-plan. S-Curve Analysis: analyze-timing, explore-trends, trending-to-absurd. Systems Thinking: analyze-systems, root-cause, systems-thinking. PWS Triple Validation Compass: compare-ventures, deep-grade, grade. Jobs to Be Done (JTBD): analyze-needs, discover, jtbd, user-needs, validate. Adoption-Capacity Theory: analyze-timing, diffusion. PWS Value Proposition: build-thesis, validate-proposition. Reverse Salient Analysis: find-bottlenecks, rs-experts, rs-explain, rs-fetch, rs-thesis, scientific-roadmap | read with node |
| S-6 | `composeWorkflow([framework])` with empty options returns, as step 1: Six Thinking Hats -> /mos:bono (a command with no runnable path); PWS Triple Validation Compass -> /mos:compare-ventures (a command with a Part 8 instruction); Root Cause Analysis -> /mos:causal; The Pyramid Principle -> /mos:mos-reason; Scenario Planning -> /mos:explore-futures; S-Curve Analysis -> /mos:analyze-timing | run of the resolver in node (read only) |
| S-7 | The command file C/value-proposition.md declares `name: validate-proposition` on purpose (:2-8). The registry holds `/mos:validate-proposition` and no `/mos:value-proposition` | C/value-proposition.md:3-8; registry read |
| S-8 | A frontmatter key `visibility` exists. The registry builder copies it (scripts/build-command-registry.cjs:357-365, :437). The only value in use is `admin` (C/admin.md:20, C/dogfood-flush.md:2). C/help.md:35 hides `visibility: admin` commands | grep |
| S-9 | data/command-deprecations.json is hand kept, has 3 entries, and each entry has `command`, `retired_in`, `replaced_by`, `reason`, `decided_by`, `date`, `record` | file read |

### 2.4 The persona carriers (OR-37)

| Id | Fact | Source |
|---|---|---|
| L-1 | The MCP server instructions start "You are Larry, MindrianOS's PwS thinking partner." and hold the loop (room_list, room_create, room_bind, context_assemble, room_startup, room-dashboard, suggest_next, gate_render, gate_answer, stop_gate_check) and the Part 8 rule | lib/mcp/runtime-instructions.cjs:35-41 |
| L-2 | 7 MCP prompts are registered | lib/mcp/prompts.cjs:101, :155, :183, :222, :261, :286, :358 |
| L-3 | agents/larry-extended.md has 174 lines; skills/larry-personality/SKILL.md has 288 lines and declares `connector.excluded: true` | `wc -l`; SKILL.md:1-12 |
| L-4 | The merged chat loads skills and commands as skills; it ignores agents, hooks and plugin local MCP servers; a local stdio server is reached through the open Desktop app only | 405-CONTEXT.md, known fact 1 (from the radar; not checked again here) |
| L-5 | UNVERIFIED: that the Desktop chat shows the server `instructions` to the model for a bridged server (`mcp__remote-devices__*`), and that a skill body of 288 lines loads in the chat without a request by the person. Both wait for the Desktop spike session |

### 2.5 The room views and the deck

| Id | Fact | Source |
|---|---|---|
| V-1 | 3 MCP App tools exist with views: `room-dashboard` (ui://mindrian-os/room-dashboard), `room-wiki` (ui://mindrian-os/room-wiki), `room-graph` (ui://mindrian-os/room-graph) | lib/mcp/app-views.cjs:324-326, :352-354, :383-385 |
| V-2 | `view_compile` registers 6 view names. Only `wiki` compiles (lib/wiki/page-renderer.cjs, no side effect). The other 5, `deck` included, answer "not yet wired" | lib/mcp/tools/views.cjs:454, :476-478, :485, :522 |
| V-3 | The wiki command starts a local server (scripts/serve-wiki) on port 8421. Its editor rewrites a room `.md` file in place with no confirmation and no conflict check. It also describes a static export of the wiki | C/wiki.md:92-100 |
| V-4 | Scripts behind the view commands: dashboard: lib/ui-shell/launch.cjs, scripts/serve-dashboard, scripts/serve-dashboard-live. status: scripts/mos-status.cjs. room: scripts/room-question.cjs, scripts/resolve-room, scripts/claim-checks.cjs, scripts/generate-export.cjs, scripts/vault-export-orchestrator.cjs. graph: lib/core/lazygraph-ops.cjs, lib/core/graph-backfill.cjs, 2 derive scripts. present: scripts/generate-presentation.cjs (988 lines), scripts/serve-presentation. export: scripts/generate-hub.cjs, scripts/generate-standalone, scripts/render-pdf. snapshot: scripts/generate-snapshot.cjs, scripts/generate-hub.cjs, scripts/generate-lobby.cjs. publish: scripts/publish-ops, scripts/generate-presentation.cjs. show: lib/core/publish-needs-default-lane.cjs, the resolver. visualize: scripts/soft-alias-runner.cjs | grep of script names in each command file |
| V-5 | C/radar.md names scripts/radar-changelog-slice.cjs only. Its `help_jtbd` promises a radar view of the room. The examination classes it as a developer command that edits plugin files (batch 5). No radar chart generator is named in the command file | grep; batch 5 table |
| V-6 | Deck: the 3 route ids `feynman-pipeline`, `heart-structure`, `mesh-compose` exist in data/deck-styles.json only (search of all .cjs and .json files gave that one file). So the step "resolve the chosen path's chain through command-resolver, then runChain" at C/deck.md:114 cannot run | grep; C/deck.md:114 |
| V-7 | scripts/generate-deck.cjs (322 lines) builds a fixed 10-slide seed deck from room section folders, in a dark theme, with arguments `<room dir>` and `--output` only (:5-25, :72-74). It takes no section input from the Feynman or HEART walk | file head and argv lines |
| V-8 | data/deck-styles.json holds `styles` (3), `feynman_stages` (6 ids and names) and `heart_sections` (5 ids, letters, names, `fill_source: local-room-content`). It holds no step text | read with node |
| V-9 | The stage prompts of the Feynman path are in skills/mos-deck-engine/SKILL.md (335 lines), a deprecation redirect file. data/deck-aliases.json:5 maps `feynman-engine` to /mos:deck; that skill is outside the repository | data/deck-aliases.json:2-5; `wc -l` |
| V-10 | The PWS source has a chapter for each deck style: chapters/feynman-method.md and chapters/heart-pitch-framework.md (headings named in batch 1, section 18) | `ls`; batch 1 |

### 2.6 False completion (for slice X1 of the design)

| Id | Fact | Source |
|---|---|---|
| X-1 | `recordStep` is called at ROUTER:1595 and ROUTER:1642 | grep in this session |
| X-2 | The other lines of this class (ROUTER:1612, 1658, 1660, 1668, 2228, 2230, 1305, 1096, 1391) are taken from the two verification reports and were not read again here. The parity design r2 section 4.1 holds the PROVEN list | UNVERIFIED here; cite 405-MCP-PARITY-DESIGN.md 4.1 |

## 3. The corrected table of the 113 commands

Legend.
- Class: F FULL, P PARTIAL, R REFERENCE-ONLY, N NO ROUTE, X NOT FOR CHAT. One rule is applied (verification reports C-1 to C-4 and C 1 to 5): a route that returns only a reference file is R; a route that is broken or absent is N; a command for a maintainer is X in every batch.
- own_text, ONE scale. YES: the command file or the reference file it names holds the ordered steps AND states what each step ends with. PARTLY: one of the two is missing; the cell says which. NO: no ordered steps in the plugin. "-": not a method.
  - `P-end` means: PARTLY. The ordered steps are present under `## Phases` of R/<name>.md at the line given, with the number of phases. No phase states what it ends with (facts T-3, T-4). The text is written to Larry, not to the person (T-5).
  - Result of the scale: no methodology command is YES. The 404 test "at least 2 step records, each with a title and a body" (404 3.3) is a different, weaker test; the column "plays" of design section a.2 records it.
- Group: A to G as ruled, with the outcome after OR-34, OR-35, OR-36. Outcome words: KEEP, FIX (small chat fix), RECIPE, REPAIR, HIDE, DELETE (expired alias), REMOVE-36 (OR-36: the command goes, the working part stays), FOLD into x, DEV (not a person skill).
- Defects: the count of the batch table (376 in total by the working-set report; not counted again).

| Command | Kind | Class | own_text | Group, outcome | Defects | Ruling |
|---|---|---|---|---|---|---|
| act | room operation | P | - | B, FIX (persona action "run the next move") | 4 | OR-31, OR-36 b |
| admin | maintenance | X | - | F, DEV | 4 | boundary F10 |
| agentshield | maintenance | X | - | F, DEV | 2 | |
| analyze-needs | methodology | R | P-end :35 (5) | C, RECIPE | 4 | OR-31 |
| analyze-systems | methodology | R | P-end :26 (5) | C, RECIPE | 3 | OR-31 |
| analyze-timing | methodology | R | P-end :41 (6) | C, RECIPE | 2 | OR-31 |
| auto-explore | intelligence | N | - | D, HIDE (ambient path stays) | 4 | OR-34 b |
| beautiful-question | methodology | R | P-end :28 (3) | C, RECIPE | 3 | OR-31 |
| bono | intelligence | N | NO | D, HIDE | 3 | OR-34 b |
| brain-derive | maintenance | N | - | F, DEV | 4 | |
| build-knowledge | methodology | R | PARTLY: 2 direction sections (:52, :83), no `## Phases`, duplicate phase numbers, 5 headings with no body (T-6); no end lines | C, RECIPE | 4 | OR-31 |
| build-thesis | methodology | R | P-end :37 (4); a level 3 heading at :67 cuts the body of Phase 2 (T-7) | C, RECIPE | 3 | OR-31 |
| causal | methodology | N (corrected from R: the answer holds no reference) | PARTLY: the extract flow is in the command file; trace and predict are stated as not available (C/causal.md:78-87); no reference | C, RECIPE with an own part | 5 | OR-31; boundary F11 |
| challenge-assumptions | methodology | R | P-end :31 (4); differs from the PWS flow | C, RECIPE (pilot) | 3 | OR-31, OR-32 |
| compare-ventures | intelligence | R | NO | G, HIDE; remove the Part 8 instruction now | 6 | OR-34 e; boundary F2 |
| correct-reference-now | maintenance | X | - | F, DEV | 2 | |
| dashboard | view | R | - | B, REMOVE-36 | 5 | OR-36 |
| deck | view with a guided build | N | PARTLY: ids and order in data/deck-styles.json; stage prompts in a redirect skill file; no HEART text (V-8, V-9) | D, REPAIR | 5 | OR-36 a (supersedes OR-34 b) |
| deep-grade | intelligence | R (corrected from P) | PARTLY (command file; 3 fan-out phases) | E, FOLD into grade | 6 | OR-34 d |
| diagnose | methodology | R | P-end :54 (5) | C, RECIPE | 4 | OR-31 |
| diagnostics | intelligence | N | - | B, FIX (honest line) | 3 | |
| dial-memory-refresh | maintenance | X | - | F, DEV | 3 | |
| diffusion | methodology | N | PARTLY: steps in the command file only (166 lines; headings not read again: UNVERIFIED); no reference | C, RECIPE | 2 | OR-31 |
| discover | methodology | N | PARTLY: six movements in the command file and in skills/client-discovery-interview (examination value YES; end lines not checked: UNVERIFIED) | C, RECIPE with an own part | 4 | OR-31 |
| doctor | maintenance | X | - | F, DEV | 2 | |
| dogfood-flush | maintenance | X | - | F, DEV | 3 | |
| dominant-designs | methodology | R | P-end :53 (6) | C, RECIPE | 2 | OR-31 |
| eureka-portfolio | intelligence | P | - | A, KEEP | 2 | OR-31 |
| eureka | research | P | - | A, KEEP | 1 | OR-31 |
| explain-decision | maintenance | N | - | F, DEV | 3 | |
| explore-domains | methodology | R | P-end :32 (5) | C, RECIPE | 3 | OR-31 |
| explore-futures | methodology | R | P-end :32 (6) | E, FOLD into scenario-plan: OWNER (a different method) | 3 | OR-34 d and guard |
| explore-opportunity | research | N | - | D, HIDE | 3 | OR-34 b |
| explore-trends | methodology | R | P-end :35 (5) | C, RECIPE | 3 | OR-31 |
| export | export | R | - | B, REMOVE-36 | 3 | OR-36 |
| feynman-timeline-refresh | maintenance | X | - | F, DEV | 3 | |
| file-meeting | room operation | P | PARTLY: the flow is in the command file (1,296 lines; examination value YES; end lines not checked) | B, process skill | 8 | OR-26, OR-31; parity 405.1 |
| find-analogies | methodology | R | PARTLY: default mode in the command file (438 lines); no reference | C, RECIPE with an own part | 7 | OR-31; boundary F3 |
| find-bottlenecks | methodology and engine | P | P-end :30 (5) | C, RECIPE (the walk); engine stays a pointer | 4 | OR-31 |
| find-connections | intelligence | R | NO | B, FIX | 4 | boundary F3 |
| funding | room operation | P | - | B, FIX | 3 | |
| futures | methodology and engine | N | PARTLY (ring loop in the command file; no start step, no close step) | D, REPAIR | 5 | OR-34 a; boundary F4 |
| grade-grant | intelligence | N | PARTLY (command file; examination value YES) | B, FIX | 2 | |
| grade | intelligence | R | P-end :111 (5); phase 1 is silent room analysis | C, RECIPE with an own part | 5 | OR-31 |
| graph | room operation | P | - | B, REMOVE-36 (read-only guard first) | 4 | OR-36; boundary F7 |
| hat-briefing | methodology view | R | PARTLY (4 steps in the command file) | E, FOLD into think-hats | 4 | OR-34 d |
| heal | maintenance | X | - | E, DELETE | 1 | OR-34 c; 401 slice 5 |
| help | view | R | - | B, FIX | 3 | |
| hmi-status | maintenance | X | - | E, DELETE | 1 | OR-34 c; 401 slice 5 |
| ignite | room operation | P | - | B, process skill | 4 | OR-31 |
| ingest-methodology | maintenance | X | - | F, DEV | 1 | |
| intel-pipeline | intelligence | N | - | D, HIDE | 4 | OR-34 b; boundary F8 |
| jtbd | room operation | N | - | B, FIX | 3 | |
| leadership | methodology | R | P-end :81 (4) | C, RECIPE | 2 | OR-31 |
| lean-canvas | methodology | R | P-end :28 (4) | C, RECIPE | 2 | OR-31 |
| macro-trends | methodology | R | P-end :33 (6) | C, RECIPE | 3 | OR-31 |
| map-unknowns | methodology | R (corrected from P) | P-end :44 (4) | C, RECIPE | 4 | OR-31 |
| memory-cortex-reach | room operation | P | - | E, FOLD into suggest-next | 2 | OR-34 d |
| memory | room operation | N | - | B, FIX | 1 | |
| models | maintenance | X | - | F, DEV | 4 | |
| mos-reason | methodology | P | PARTLY (command file :274-397 by the verification report; not read again) | E, FOLD: OWNER (its body is a room-wide rewrite of the reasoning files with one helper agent per section, not a Pyramid walk) | 5 | OR-34 d and guard |
| mos | room operation | P | - | E, FOLD into suggest-next | 2 | OR-34 d |
| mullins | methodology | N | PARTLY: 7 domains in C/mullins.md:73-110 and R/mullins-7-domains.md :12; no phase headings (T-9) | C, RECIPE | 2 | OR-31 |
| mva-brief | maintenance | X | - | E, DELETE | 2 | OR-34 c; 401 slice 5 |
| mva-report | maintenance | X | - | E, DELETE | 2 | OR-34 c; 401 slice 5 |
| new-project | room operation | P | - | E, FOLD into ignite | 4 | OR-34 d |
| new-surface | maintenance | X | - | F, DEV | 1 | |
| onboard | room operation | R | - | B, FIX | 4 | |
| operator | maintenance | X | - | F, DEV | 2 | |
| opportunities | intelligence | P | - | B, FIX | 7 | |
| organize | maintenance | X | - | E, DELETE | 2 | OR-34 c; 401 slice 5 |
| persona | methodology | P | PARTLY (hat texts come from door code, lib persona-ops.cjs:1021 by the verification report) | B, FIX | 3 | |
| pipeline | methodology (meta) | P | PARTLY | C, RECIPE with an own part (it rides chain_run) | 3 | OR-31 |
| present | view | R | - | B, REMOVE-36 | 2 | OR-36 |
| publish | export | R | - | B, REMOVE-36 | 3 | OR-36 |
| qualify-opportunity | room operation | N | - | D, REPAIR | 2 | OR-34 a |
| radar | developer | X | - | F, DEV | 3 | |
| reanalyze | room operation | R | - | B, FIX | 5 | |
| research | research | P | - | B, process skill | 3 | OR-31; boundary F6 |
| room | room operation, view | P | - | B, REMOVE-36 | 4 | OR-36 |
| rooms | room operation | P | - | B, FIX | 3 | |
| root-cause | methodology | R | P-end :64 (4); differs from the PWS flow | C, RECIPE (pilot) | 2 | OR-31, OR-32 |
| rs-experts | intelligence | F | - | A, KEEP | 3 | OR-31 |
| rs-explain | intelligence | N | - | D, HIDE; delete the Cypher leg first | 4 | OR-34 b; boundary F1 |
| rs-fetch | research | N | - | D, HIDE | 5 | OR-34 b; boundary F5 |
| rs-thesis | intelligence | F | - | A, KEEP | 3 | OR-31 |
| scenario-plan | methodology | R | P-end :32 (7) | C, RECIPE | 4 | OR-31 |
| scheduled-tasks | room operation | R | - | G, HIDE | 5 | OR-34 e |
| scientific-roadmap | methodology | P | NO (no reference; the command refuses at C:113 and :138 by the verification report) | G, own text from the PWS chapter, then RECIPE | 3 | OR-34 e |
| score-innovation | methodology | R | P-end :33 (5) | G, reword to "judgement"; RECIPE later | 5 | OR-34 e |
| scout | intelligence | R | - | B, FIX | 6 | |
| session-report | developer | N | - | F, DEV | 4 | |
| setup | developer | X | - | F, DEV | 8 | |
| show | view router | N | - | D, REMOVE-36 | 3 | OR-36 (supersedes OR-34 b) |
| skill | developer | X | - | F, DEV | 4 | |
| snapshot | export | R | - | E, REMOVE-36 | 3 | OR-36 a (supersedes OR-34 d) |
| speakers | room operation | R | - | B, FIX | 2 | |
| splash | maintenance | N (outcome: not for the chat) | - | F, DEV | 1 | |
| stance | maintenance | N (outcome: not for the chat) | - | F, DEV | 2 | |
| status | room operation | P | - | B, REMOVE-36 | 2 | OR-36 |
| structure-argument | methodology | R | P-end :34 (5); the Seed part is in the command file | C, RECIPE | 2 | OR-31 |
| suggest-next | room operation | P | - | B, FIX (persona action "next move") | 4 | OR-31, OR-36 b |
| systems-thinking | methodology | R | P-end :126 (4); a second structure of 5 moves at :62 (T-8) | C, RECIPE | 3 | OR-31 |
| think-hats | methodology | R | P-end :45 (4) | C, RECIPE | 4 | OR-31 |
| trending-to-absurd | methodology | R under the name explore-trends (corrected from N) | PARTLY (corrected from NO): act order in the command; the 5 phases in R/explore-trends.md :35 | E, FOLD into explore-trends | 4 | OR-34 d |
| update | maintenance | R (outcome: not for the chat) | - | F, DEV | 3 | boundary F16 |
| user-needs | methodology | R | P-end :51 (6) (corrected from NO) | E, FOLD into analyze-needs: OWNER (the PWS source has its own chapter for this method) | 2 | OR-34 d and guard |
| validate | methodology | R | P-end :31 (6) (corrected from NO); wrong framework label | G, HIDE | 4 | OR-34 e |
| value-proposition | methodology | N | P-end :137 (5); gate order and pass marks in C:99-113 | C, RECIPE | 3 | OR-31 |
| vault | export and import | N (outcome: not for the chat) | - | G, approval card before an import | 3 | OR-34 e |
| visualize | view | F | - | E, DELETE (also named in OR-36) | 3 | OR-34 c; OR-36; 401 slice 5 |
| whitespace | intelligence | P | NO | B, FIX | 4 | boundary F12 |
| wiki | view | P | - | B, REMOVE-36 | 4 | OR-35, OR-36 |

Group sizes after the corrections: A 4, B 28, C 29, D 10, E 16, F 20, G 6 = 113. The corrections change class and own_text values; they move no command between the groups that the owner ruled on.

Corrections applied from the two verification reports: deep-grade and map-unknowns to R; causal to N; trending-to-absurd to R and PARTLY; user-needs and validate to the same value as think-hats; futures field 3 (only the F.1 handoff at futures.md:112 is undeclared); scientific-roadmap field 3 (stage `path-enumeration` F.4 has no card and no section); persona (the route returns hat texts and the artifact; it computes no position); vault (the :141 claim is not confirmed); the lines for grade (probe :74, resolve :83, agent :92-93, `--full` :138, HSI :190) and graph (`openGraph('room/')` at :82 and :124); wiki save text at C/wiki.md:100; compare-ventures at :92-93.

## 4. The PWS source against the shipped method text (first-cut methods)

Method: the chapter headings were read for 10 chapters, and one passage per method where the flow is stated. No text is copied. "Heading level" means that only headings were compared.

| Method | PWS source (file, heading) | Shipped reference | Difference | Mark |
|---|---|---|---|---|
| beautiful-question | beautiful-question.md, "Three stages, in order" and "The sequence loops back to Why" | 3 phases; a return from HOW to WHAT IF (R:63) | the PWS return goes from the last stage to the first; the reference returns one stage | needs a text rewrite to the PWS flow |
| explore-trends | trending-to-the-absurd.md, "Five steps: one trend, pushed alone, then walked back" | 5 phases (:37-67) | the step sets differ: the reference has a research-the-velocity phase and ends with opportunity extraction; the PWS flow has a describe-the-world step and ends with a walk back to today | needs a text rewrite |
| structure-argument | pyramid-principle.md, "SCQA", "The pyramid: two kinds of logic at once", "MECE" | 5 phases: SCQA, issue tree, 80/20, root cause, workplan | phases 3 to 5 are not steps of the Pyramid chapter; they belong to other chapters (heading level) | needs a text rewrite |
| scenario-plan | week-02b-scenario-analysis.md, "Step 1" to "Step 4" | 7 phases | 7 against 4; the reference adds synthesis, implications and an iterate phase (heading level) | needs a text rewrite or an owner word that the superset is wanted |
| think-hats | bono-validation.md, "How PWS runs it on one hypothesis" | 4 phases: default hat, rotation, tension map, synthesis | the PWS flow starts with one falsifiable hypothesis and ends with a ruling of one of four outcomes; the reference has neither | needs a text rewrite |
| dominant-designs | dominant-design.md, "Four readings, in any order your evidence allows" | 6 ordered phases | flow kind: any-order group of 4 with a return, against a fixed order of 6 | needs a text rewrite |
| value-proposition | pws-value-proposition.md, "Move 1" to "Move 5" and "Do not average the answers" | 5 phases; a composite score (R:213) | the PWS source forbids an average; the reference computes a composite; the step sets differ (5 moves against 3 gates, a canvas and a synthesis) | needs a text rewrite |
| analyze-needs | week-03-jobs-to-be-done.md, "Move 1", "Move 2" | 5 phases | step sets differ (heading level) | needs a text rewrite (heading level; lower confidence) |
| user-needs | understanding-user-needs.md, "Move one" to "Move six" | 6 phases | phases 1 to 3 agree in topic; 4 to 6 differ (heading level) | needs a text rewrite |
| challenge-assumptions, root-cause | red-teaming.md; root-cause-and-the-vital-few.md | 4 phases each | as 404-DESIGN.md 3.14 | OR-32 covers both |
| scientific-roadmap | scientific-roadmapping.md, "Step 1" to "Step 7" | none | no own text exists | write from the PWS chapter (OR-34 e) |
| diagnose | introduction-kinds-of-problems.md, "How do you classify a live problem?" | 5 phases | not compared | UNVERIFIED |
| lean-canvas, mullins, macro-trends, analyze-timing, map-unknowns, explore-domains, leadership, build-knowledge, build-thesis, analyze-systems, systems-thinking, find-bottlenecks, diffusion | business-model-canvas.md, week-10-mullins-report-part-1.md, week-04-trend-analysis-s-curves.md, adaptive-leadership.md, nested-hierarchies.md, systems-thinking-loops.md, diffusion-of-innovation.md and others exist | as section 3 | not compared | UNVERIFIED; plan 404.1 coverage step 1 (404-DESIGN.md section 10) does this per method |

Result: of the 10 methods compared, 10 differ from the PWS flow. OR-32 covers 2. The other 8 are an owner item (design section g, item WS-O1).

## 5. Redundancy by job (OR-35): the cluster table

Sources: `help_jtbd`, `serves_jtbd` and `connector.framework` of every command file (read with a script over all 113 files), the body headings of the pairs, the batch tables. A fold was judged only after the headings of both files were read.

| Cluster (the job) | Commands | What each really does | Same job? |
|---|---|---|---|
| See the room | wiki, dashboard, room, status, visualize, graph, show, present, deck, export, snapshot, publish | wiki: local server of linked pages with an editor. dashboard: browser shell with grid and graph. room: terminal view and room question. status: section status. visualize: alias. graph: question to the room graph. show: a selector that routes to the others. present: slide views. export: PDF or hub file. snapshot: frozen hub copy. publish: push to a live URL. deck: guided build of a pitch deck | RULED by OR-36: only deck stays |
| Next move | suggest-next, act, mos, memory-cortex-reach, help | suggest-next shows the ranked move. act runs it. mos routes to onboard, status or next move. memory-cortex-reach is a reach that fires at a gate, not a job a person calls. help is the command map | suggest-next, mos and memory-cortex-reach: yes. act: a second job (run). help: its own job |
| Start a room | ignite, new-project, onboard, setup, rooms | ignite: one front door with 3 gates on runChain. new-project: the older 8-step creation. onboard: the first 15 minutes and the user file. setup: integrations (maintenance). rooms: list, switch, archive | ignite and new-project: yes. onboard: a different job (who the person is). rooms: a different job (manage rooms) |
| Grade | grade, deep-grade, grade-grant, score-innovation, validate, qualify-opportunity, compare-ventures | grade: fast grade, and its own `--full` parallel mode (C/grade.md, heading "Full Parallel Mode"). deep-grade: the same parallel grading as its own command. grade-grant: a grant rubric. score-innovation: a cross-domain judgement. validate: claim check with a wrong label. qualify-opportunity: the gate before the bank. compare-ventures: no method | grade and deep-grade: yes (grade already holds the full mode). The others: different jobs |
| Trends and futures | explore-trends, trending-to-absurd, macro-trends, analyze-timing, dominant-designs, diffusion, scenario-plan, explore-futures, futures | explore-trends and trending-to-absurd read one reference; the second adds a graph seed and 5 acts. macro-trends: PEST. analyze-timing: S-curve eras. dominant-designs: design cycle. diffusion: adoption. scenario-plan: 2x2 worlds. explore-futures: horizon scan and weak signals. futures: consequence rings | explore-trends and trending-to-absurd: yes. explore-futures and scenario-plan: no (two methods under one label). The others: one job each |
| Needs and jobs | analyze-needs, user-needs, jtbd, discover, value-proposition, lean-canvas | analyze-needs: job statement and scoring. user-needs: process map and rating. jtbd: reads and sets the job state of the room. discover: a six-movement interview. value-proposition: three gates. lean-canvas: 9 blocks | none is a pure duplicate; analyze-needs and user-needs overlap in the rating step but follow 2 PWS chapters |
| Argument and reasoning | structure-argument, mos-reason, mva-brief, build-thesis, build-knowledge | structure-argument: a Pyramid walk with the person. mos-reason: regenerates the reasoning file of every section with helper agents. mva-brief: alias. build-thesis: investment thesis. build-knowledge: the data-to-wisdom climb | mva-brief: yes (alias). mos-reason: no (a room operation under a method label) |
| Hats and personas | think-hats, hat-briefing, bono, persona | think-hats: a rotation with the person. hat-briefing: reads stored hat states and prints one panel per hat. bono: a research swarm debate (not runnable). persona: role-blend views | hat-briefing is a read view of the same hats: fold as a mode. bono holds the PWS flow that think-hats lacks |
| Systems and causes | analyze-systems, systems-thinking, root-cause, find-bottlenecks, causal, diagnose | analyze-systems: levels up and down. systems-thinking: loops, stocks, leverage. root-cause: why chains. find-bottlenecks: the lagging part. causal: writes cause claims to the graph. diagnose: problem type | no duplicate; 3 of them carry the same framework label (S-5) |
| Research and discovery | research, discover, explore-domains, explore-opportunity, auto-explore, scout, whitespace, find-connections, find-analogies, rs-experts, rs-thesis, rs-fetch, rs-explain, eureka, eureka-portfolio, opportunities, funding | each has its own engine or data; whitespace, find-connections, find-analogies and eureka all have a perspective on `research_run` in the chat | no fold now; the `research_run` perspectives are the one chat door for 4 of them |
| Memory and reports | memory, session-report, explain-decision, stance | 3 are developer or maintenance commands | no fold; group F |
| Export files | export, snapshot, vault, publish | vault exports and imports an Obsidian vault; export also offers a vault | vault and export overlap on the vault export; vault alone imports |

## 6. Report fields

- STATUS: DONE for the table and the facts; PARTIAL for the PWS comparison (10 of 29 methods) and for the per-command batch sections (read for deck only).
- UNVERIFIED: every run-time behaviour; the defect counts; rows X-2; L-5; the headings of diffusion, discover, find-analogies, mullins and mos-reason bodies; the content of quick 261127-bnd; the file 405-LARRY-EXAM.md (it did not exist when this file was written).

## 7. Corrected and added facts (resolve step after Goldfish round 1, 2026-11-27, HEAD cc695c951)

Every row was read or run in the resolve session. A row that corrects an earlier row names it. No Theo or Brain tool was called. No product command was run; the commands were `ls`, `grep`, `git grep`, `sed`, `awk`, `node -e` reads and `git tag`.

### 7.1 Corrections to sections 2 to 5

| Id | Corrects | Fact | Source |
|---|---|---|---|
| C-1 | section 5 "Start a room: ignite and new-project: yes" | NOT a duplicate. ignite calls new-project as its scaffold backend | commands/ignite.md:57, :64, :188-190 |
| C-2 | the same | new-project holds steps that ignite does not hold: room structure (:243), user file (:345), first entries (:383), opportunity seed (:405), context folder (:459), STATE.md (:481), file browser (:493), Cowork context (:536), git and GitHub remote (:547-637) | commands/new-project.md headings (653 lines); commands/ignite.md headings (241 lines) |
| C-3 | section 5 "Grade: grade already holds the full mode" | NOT the same. deep-grade: calibrate once (:88-102), 1 agent per rubric component, 5 components (:104), consolidate (:163), Theo required (:72), output `room/**/deep-grades/*` (:27). grade `--full`: 1 agent per room section, 8 agents (:100-104); the calibrated path is 1 agent (:90-93); output `room/**/grades/*` (:24) | commands/deep-grade.md; commands/grade.md |
| C-4 | the same | the pipeline PWS_grading depends on deep-grade | pipelines/PWS_grading/CHAIN.md:10, :43; 01-deep-grade.md:25; 02-mullins.md:14 |
| C-5 | section 5 "explore-trends and trending-to-absurd: yes" | trending-to-absurd is an engine with 3 gates and a roadmap stage: persona and path gate (:86), graph seed (:123), trend-selection gate (:127), rings (:131), filing with cascade edges (:135), opportunity-pick gate (:139), roadmap (:143). Lib: lib/core/trending-to-absurd/ holds orchestrator.cjs, stage7-roadmap.cjs, variance.cjs | commands/trending-to-absurd.md (160 lines); `ls` |
| C-6 | section 5 "memory-cortex-reach: not a job a person calls" | true, and it is also the connector surface of sensor SENS-08 (`connects_to_spine: true`, `sensor_triggers: [SENS-08]`); a test requires the connector | commands/memory-cortex-reach.md frontmatter; tests/test-150-spine-connector.cjs:69-83 |
| C-7 | W-7 | more pins of 113: tests/test-400-job-sentence-lib.cjs:279, :287; tests/test-400-review-lists.cjs:264; data/orchestration-command-ledger.json:7; data/command-irreversibility-ledger.json:26 | codebase report M2 (lines not read again; the file names were confirmed by the pin grep) |
| C-8 | S-4 "alphabetical" | the order is the file-name sort of the commands folder | scripts/build-command-registry.cjs:343 |
| C-9 | S-4, S-5 | `framework_index` is built from the `frameworks:` list of each command (`for (const fw of frameworks)`), not from `connector.framework` | scripts/build-command-registry.cjs:427-431 |
| C-10 | S-8 | readers of `visibility` that test the literal `admin`: lib/workflow/f-selector-ranker.cjs:996; lib/core/feyminto/next-move.cjs:467; scripts/check-help-coverage.cjs:139-150; tests/test-help-cards-render.cjs:80-81; lib/memory/help-renderer.test.cjs:90-95; lib/memory/run-feynman-tests.cjs:1937-1953 (comments and a derived set); commands/help.md:139, :157. scripts/help-renderer.cjs holds no `visibility` test | grep of `visibility` over lib, scripts, hooks, bin, commands/help.md and the help tests |
| C-11 | section 1 "the content of quick 261127-bnd: UNVERIFIED" | the quick plan exists (91,966 bytes, 7 tasks). In scope: rs-explain Cypher leg, command text of compare-ventures, find-connections, find-analogies, whitespace, file-meeting, update, the shell-line rule for the first input, read-only graph-query, the intel-pipeline default gate, orchestration admin. NOT in scope (its own list at :316-325): F4 futures, F5 rs-fetch, F6 chat research fetch, F9 `recordStep`, F11 causal claim writer, F13 wiki editor, F17 wider classes | .planning/quick/261127-bnd-boundary-fixes/261127-bnd-PLAN.md |
| C-12 | V-7 "dark theme" | scripts/generate-deck.cjs sets `data-theme="light"` with dark CSS variables; the file is one top-level script (322 lines) with no page function | codebase report m5, M5 (a); `wc -l` confirmed |
| C-13 | none | commands/trending-to-absurd.md:143 says explore-trends has 6 stages; R/explore-trends.md has 5 phases | read |
| C-14 | section 1 "405-LARRY-EXAM.md did not exist" | it exists (56,503 bytes); section 10 is the harness inventory | `ls`; read of section 10 |

### 7.2 New facts

| Id | Fact | Source |
|---|---|---|
| C-15 | `INTERNAL_SURFACE_COMMANDS` holds 11 names, among them `hmi-status` and `memory-cortex-reach`; the build throws when a name of the set has no command file | scripts/build-command-registry.cjs:101-113, :460-466 |
| C-16 | the registry builder copies any non-empty string of `visibility` | scripts/build-command-registry.cjs:363-365, :437 |
| C-17 | the resolver takes `ranked[0]` when an advisor context exists, else `cmds[0]` | lib/workflow/command-resolver.cjs:429-433; `_rankCommands` :334 |
| C-18 | tests/test-400-description-budget.cjs asserts that the file set equals the fixture set; no read of deprecation entries exists on HEAD | :109-111 |
| C-19 | `qualifyCandidate` has no caller in lib or scripts; the 4 other files that name the module hold comments or a dispatch slug | grep; lib/core/eureka/qualify-opportunity.cjs:625-634 |
| C-20 | `runSignalResearch` (:1223) calls `fetchCorpus` (:1244) with no approval check in the function | lib/core/futures/orchestrator.cjs |
| C-21 | mos routes: no room to /mos:onboard (:56), mostly empty to /mos:status (:68), else /mos:suggest-next | lib/core/state-aware-router.cjs |
| C-22 | hat-briefing reads hat states that `/mos:persona invoke` writes (:96); its Step 4 calls `hatAwareRecommend(roomDir, 'general')` | commands/hat-briefing.md:77-96, :138-155; lib/core/brain-client.cjs:2299 |
| C-23 | tool text that names a removed command: ROUTER:1961, :1983, :1999, :2001, :2003; lib/mcp/tools/room.cjs:109; lib/mcp/session-room.cjs:355 | grep of `/mos:` in lib/mcp |
| C-24 | canon names: "Continuous Discovery" (:92), "Nested Hierarchies" (:259), "The Mom Test" (:380), "Trending to the Absurd" (:402). No name holds "Thesis"; "Causal Loop Diagramming" (:63) is another method | data/framework-names.json |
| C-25 | the tag v2.0.0-beta.95 exists; tests/run-all-405.sh does not exist yet; the folders of Phases 400.2.1 and 400.5 hold no plan (400.5 holds 1 input file); branches work/401-f1-frontmatter, work/400.5-icm-routed-hooks, work/400.2.1-persona-defects, work/367-graph-writes-itself exist | `git tag`; `ls`; `git branch -a` |
| C-26 | data/help-groups.json has 11 families with 9, 10, 10, 8, 10, 19, 9, 5, 5, 13 and 7 commands (105 rows) | `node -e` read |
| C-27 | 405-PERSONA-DESIGN.md was absent from the phase folder at 22:35 | `ls` |

### 7.3 The loader contract: the recount of the 29 methods

Method: the `## Phases` section of the 23 phase files was listed (level 2 and 3 headings with lines). 13 sections were read line by line: think-hats, map-unknowns, analyze-timing, systems-thinking, dominant-designs, leadership, root-cause (phase 2), value-proposition, grade, diagnose (phases 2 to 5), explore-domains (phase 3), find-bottlenecks (phases 2 to 5), build-knowledge (headings). The other 10 were checked by the heading list and a pattern scan for back-reference words.

| Result | Count | Methods |
|---|---|---|
| FITS as it is | 15 | beautiful-question, analyze-needs, challenge-assumptions, structure-argument, think-hats (as a list of 4), lean-canvas, scenario-plan, explore-domains, map-unknowns, explore-trends, macro-trends, analyze-systems, find-bottlenecks, leadership, dominant-designs |
| EDIT first | 9 | diagnose, root-cause, value-proposition, mullins, analyze-timing, systems-thinking, build-knowledge, build-thesis, diffusion |
| OWN part | 5 | find-analogies, grade, causal, discover, pipeline |

Evidence per EDIT row: R/root-cause.md:83-89 against :34-62; R/value-proposition.md:144, :150, :156 against :34-133, and :168; R/grade.md:113, :124-126, :135-137 against :33, :43-93; R/diagnose.md:65-78, :92; R/analyze-timing.md:53 against :32-39; R/systems-thinking.md:144 against :44, and T-8; R/build-knowledge.md:52, :83 (T-6); R/build-thesis.md:67 (T-7); R/mullins-7-domains.md headings :12, :14, :33, :52 (T-9); no reference for diffusion (T-10).

This replaces the count "AS-IS 20, EDIT 4, OWN 5" of the design r1.

### 7.4 Pin counts per command name

The table of 405-WORKING-SET-DESIGN.md e.8 is the output of one grep per name on HEAD cc695c951: `git grep -lE "(/mos:NAME([^a-z0-9-]|$)|commands/NAME\.md|skills/NAME/)"` over 5 path classes. The numbers are file counts. They are a lower bound for data files, because a data file can hold the bare name as a JSON string; the second pattern of e.8 covers that and was not run here.

### 7.5 PWS source, for the fold questions (headings only; no text copied)

| Question | PWS file and heading | Reading |
|---|---|---|
| is user-needs a method of its own? | understanding-user-needs.md, "How do you run this? Six moves, assembled from the PWS sources" and "Move one" to "Move five" (and a sixth) | yes: its own chapter and procedure |
| is the trend method one procedure? | trending-to-the-absurd.md, "Five steps: one trend, pushed alone, then walked back" | one procedure of 5 steps; neither shipped text follows it yet |
| does explore-futures have a chapter apart from the 2x2? | introduction-presentism-and-alternative-futures.md and week-02b-scenario-analysis.md both exist | 2 chapters exist; the headings of the first were not read (UNVERIFIED) |

### 7.6 Report fields of the resolve step

- STATUS: DONE for the corrections; PARTIAL for the recount (10 sections by scan).
- UNVERIFIED: every run-time behaviour; the 7 mullins domain names; what `hatAwareRecommend` sends; C-7 line numbers; the second pin pattern.
