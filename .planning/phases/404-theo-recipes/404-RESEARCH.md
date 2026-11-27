---
phase: 404
kind: EGM elephant research (facts verified in code)
date: 2026-11-27
tree: worktree /home/jsagi/dev/MindrianOS-Plugin-405, branch work/405-desktop, HEAD c857ee3d0
marks: PROVEN = read in a file or run here. CITED = a planning file says it, not re-run. GUESS = inference. UNVERIFIED = not run.
part8: the only Theo calls made here are 3 theo-context `framework_steps` calls with the generic names "Red Teaming", "Root Cause Analysis", "Pre-mortem Analysis". No room content. No step text is copied into this file (Brain IP rule); only counts, flow kinds and field names.
---

# 404 RESEARCH

## 1. The selection path (reuse, Part 7)

| # | Fact | Where | Mark |
|---|---|---|---|
| 1.1 | `composeWorkflow(frameworkChain, opts)` is the only framework-to-command door. A framework with no command gives `{command: null, optional: true}`; an unknown name gives `unresolved: true, reason: 'unknown_framework_name'`. | lib/workflow/command-resolver.cjs:418-471, :441-447 | PROVEN |
| 1.2 | The resolver makes zero network calls and reads only data/command-registry.json and data/framework-names.json. | command-resolver.cjs:8-10, :22-27, :154 | PROVEN |
| 1.3 | `validateChainAutonomy` is the one posture authority; `postureForCommand` reuses it. | command-resolver.cjs:481-493; lib/core/recipe-maps.cjs:181-199 | PROVEN |
| 1.4 | The word "recipe" is already taken in code: `SENS10_CAUSE_RECIPES` and `NAMED_RECIPES` are ordered COMMAND chains (for example `PWS_grading`), not framework step plans. | recipe-maps.cjs:286-319, :355-362, :373-377 | PROVEN |
| 1.5 | `framework_run` (MCP) wraps composeWorkflow and declares `hitl_shape: 'F.1'`; `suggest_next` and `reach_candidates` declare `none` and pull through `dispatchSensors`. | lib/mcp/tools/sensors.cjs:667-700, :784-820, :35 | PROVEN |
| 1.6 | `decide()` lives in the navigation engine. | lib/core/navigation-engine.cjs:993 | PROVEN |
| 1.7 | In chain_run, a methodology step (prompt-backed) returns a null verdict plus `requires_host_dispatch` naming agents/framework-runner.md, because the server cannot start a subagent. | lib/mcp/tools/chain.cjs:153-173, :466; lib/core/chain-step-dispatcher.cjs:13, :38-39, :346 | PROVEN |
| 1.8 | data/hitl-stages-schema.json `dispatch_rule`: "hitl_stages COMPOSES F-shapes; it does NOT chain commands. runChain ... is the ONE shared gated loop over COMMANDS ... Any second gated execution loop is a Part-11 scope breach." | data/hitl-stages-schema.json:12 | PROVEN |

Consequence: a recipe walks framework steps inside ONE command. It is a shape composition (hitl_stages), not a chain. It must not become a second gated loop and must not reuse the name "recipe" for a new map in recipe-maps.cjs.

## 2. The fan-out of 400.1 K8 does not exist as written

| # | Fact | Where | Mark |
|---|---|---|---|
| 2.1 | `_dispatchFanOut` is "translation-only": it fans out over declared CHAIN STEP ids, and each cell's `dispatchCell` returns the constant `{stance: 'supports', evidence: [], confidence: 1}`. No agent and no model is called. | lib/core/chain-executor.cjs:370-412, :392-393 | PROVEN |
| 2.2 | `_applyFanIn` reduces with a closed table: `first`, `concat`, `merge`. | chain-executor.cjs:421-457 | PROVEN |
| 2.3 | 400.1 K8 says pilot 1 is "5 lens-worker calls in framework-step mode, 1 per step, through `_dispatchFanOut` (chain-executor.cjs:380)". | 400.1-RESEARCH.md:196 | CITED; contradicted by 2.1 |
| 2.4 | The lens-worker does not exist (Phase 403 has no files). | .planning/phases/403-isolated-lens-agents/ is empty | PROVEN |
| 2.5 | challenge-assumptions is a thin client of `lib/core/lens-engine.cjs` `rotate()` with `lens_set: ['black-hat']`, `rotation_mode: single`, `synthesizer: tension-map`. | commands/challenge-assumptions.md:27-31, :68; lib/core/lens-engine.cjs:294, :434 | PROVEN |

## 3. Theo step readers that already exist (reuse)

| # | Fact | Where | Mark |
|---|---|---|---|
| 3.1 | `classifyCallResult(toolName, result)` is shared: `brain_unavailable`, `egress_blocked`, `not_served`, `shape_refused`, `refused`, `no_steps_in_canon`, `served`. | lib/core/dominant-design/theo-structure.cjs:135-169 | PROVEN |
| 3.2 | `parseReferencePhases(text)` parses `### Phase N: Name` headings from a reference file; theo-structure degrades to it and names the reason (the R1 pattern, "D-09"). | theo-structure.cjs:177-189, :300-318 | PROVEN |
| 3.3 | sr-steps reads `framework_step` for one constant handle, reuses `classifyCallResult`, and keeps a 7-field whitelist `stepId, label, stepKind, runIt, thinkingMode, researchDirective, artifactRubric` with caps (label 200, runIt 4000, other 2000). | lib/core/research-planner/sr-steps.cjs:35, :38, :45-52, :69-73, :82-125 | PROVEN |
| 3.4 | theo-structure `_pickStep` maps `{id, name or title}`. The live theo-context row has `stepId` and `label` and no `id`, `name` or `title` (section 5). Its test fixture uses `{id, name}`. | theo-structure.cjs:191-195; tests/test-361-theo-structure.cjs:186-190 | PROVEN for theo-context; GUESS that theo-mcp has the same row shape, so a served Dominant Design would give empty ids and names |
| 3.5 | The guarded client's `callTool` classifies every payload first; an `ambiguous` verdict proceeds. | lib/core/brain-client.cjs:429-450 | PROVEN |
| 3.6 | The Part 8 guard's `framework_step` arm accepts exact keys `framework` (required) and `step_id` (optional), the framework must be in CANONICAL_PHRASES (lower-cased data/framework-names.json), `step_id` must match PROCESS_STEP_ID_RE. Any other shape returns null and falls through (400.1 K7: ends `ambiguous`, which proceeds). | lib/core/part8-egress-guard.cjs:633-640, :735-745, :1389-1397, :504 | PROVEN (arm); CITED (fall-through verdict, 400.1-RESEARCH.md:183-186) |
| 3.7 | The enrichment queue takes `{framework, source}` with `source` in `live_reach`, `refusal`, `census_seed`; dimensions in `pattern_type, structure, techniques, flow`; it writes a file in the room. | lib/core/enrichment-queue.cjs:69, :74, :350-375 | PROVEN |

## 4. The guarded Brain shim

| # | Fact | Where | Mark |
|---|---|---|---|
| 4.1 | The real shim is scripts/mindrian-brain-mcp-client.cjs; bin/ forwards to it. | bin/mindrian-brain-mcp-client.cjs:1-8 | PROVEN |
| 4.2 | It registers 6 tools: brain_ask, brain_query, brain_schema, brain_search, brain_stats, brain_write. No step tool exists. | scripts/mindrian-brain-mcp-client.cjs:235-390 | PROVEN |
| 4.3 | Shim inputs use `z.strictObject`, so an extra key is refused by the schema. | mindrian-brain-mcp-client.cjs:239, :318, :383 | PROVEN |
| 4.4 | The born-wired generator walks lib/mcp/tools/*.cjs (plus tool-router.cjs and contract-version.cjs). Shim tools carry no `connectors` export and are not in data/mcp-tool-connectors.json. | scripts/build-connector-registry.cjs:90, :104, :328, :387-403; grep of data/mcp-tool-connectors.json for brain_ask: 0 hits | PROVEN |
| 4.5 | .mcp.json has 2 servers (mindrian-os, mindrian-brain), both `alwaysLoad: true`; no theo-context entry on this branch (405 slice 10 adds it). | .mcp.json:1-14 | PROVEN |
| 4.6 | The Part 8 hook matcher covers `mcp__(plugin_*_)?mindrian-brain__.*` and bare `mcp__theo-context__.*`. | hooks/hooks.json:208, :332 | PROVEN |
| 4.7 | 20 test files name the shim file; which of them pin the tool count or list is not checked. | grep -rln mindrian-brain-mcp-client tests | PROVEN (list); UNVERIFIED (pins) |

## 5. theo-context steps (the chat route)

Three calls, generic names only.

| Framework | Steps | Status | Flow (from controlJson) | Mark |
|---|---|---|---|---|
| Red Teaming | 5 | draft | one any-order group of all 5 | PROVEN |
| Root Cause Analysis | 6 | draft | ordered [1,2,3,5,6]; ordered [2,4,5]; choice {3,4} with a condition line; repeat-return 5 -> 3 with a condition line | PROVEN |
| Pre-mortem Analysis | 0 | draft | none | PROVEN |

- These counts and flows match 400.1 K7 and K8 for theo-mcp (400.1-RESEARCH.md:171-176, :194-206). Step text was not compared. PROVEN for counts on theo-context; CITED for theo-mcp.
- Row fields on theo-context: `name`, `orchestrationStatus`, `steps[]`. Step fields: `stepId`, `label`, `runIt`, `artifactRubric`, `flowKind`, `stepKind`, `thinkingMode`, `researchDirective`, `presentationOrder`, `controlJson` (a JSON string), `sourceRefsJson` (a JSON string), `rawContent`, `authoredContent` (holds `expectedOutput`, `transitionCriteria`, `recoveryGuidance`, `prompts`, `basis`). PROVEN.
- `expectedOutput` and `transitionCriteria` live inside `authoredContent`, not at the top level. The 400.1 7-field whitelist names them as top-level fields (400.1-RESEARCH.md:181). GUESS: theo-mcp has the same nesting.
- The theo-context result carries the bulk fields (`controlJson`, `sourceRefsJson`, copies in `authoredContent`). Size was not measured here; 400.1 K7 measured a mean of 29,131 B on theo-mcp. In the chat no plugin code sits between theo-context and the model, so the whitelist cannot apply there. GUESS: about the same size per call.
- `play_method` on theo-context takes `items` "from the learner's own case". A recipe that passes room text there sends room content to a Theo server (Part 8). PROVEN (tool schema read).
- theo-context `framework_steps` schema: `{framework}` only, `additionalProperties: false`, pattern `^[A-Za-z0-9 '(),.\/-]+$`. PROVEN.

## 6. The two pilot commands today

| # | Fact | Where | Mark |
|---|---|---|---|
| 6.1 | challenge-assumptions: `hitl_shape: "F.8"`; frameworks Red Teaming, Pre-mortem Analysis, CIAs approach..., Black Hat Thinking; connector framework Red Teaming, reach_id contradiction, filing fileEvidenceWithReadback; `autonomous_safe: true`. | commands/challenge-assumptions.md:7-8, :23, :26, :39-49 | PROVEN |
| 6.2 | Its body asks "Quick pass or deep dive?" (a depth choice, F.3, not declared) and "File this to competitive-analysis?" while `produces` is `room/**/challenge/*`. | challenge-assumptions.md:78, :85, :24 | PROVEN |
| 6.3 | Its firing block says to compose with the shape of `renderShapeF1`, while it declares F.8. The same block text is in every command. | challenge-assumptions.md:52-64 | PROVEN |
| 6.4 | root-cause: `hitl_shape: "F.9"`, while its connector declares `surface: F.2` (registry `decision_surface: "F.2"`). Two declarations disagree. | commands/root-cause.md:7, :47; data/connector-registry.json row /mos:root-cause | PROVEN |
| 6.5 | root-cause hardcodes a next move: "The root cause you found connects to /mos:find-bottlenecks." That is a selection outside dispatchSensors and the resolver. | root-cause.md:85-86 | PROVEN |
| 6.6 | Both bodies say "Read references/methodology/<command>.md ... follow the framework phases". The reference files have `### Phase N:` headings: challenge-assumptions 4 (Phase 3 is Pre-Mortem), root-cause 4 (plus 5 "Method" sections). | challenge-assumptions.md:72; root-cause.md:70, :78; references/methodology/challenge-assumptions.md:33-58; references/methodology/root-cause.md:36-101 | PROVEN |
| 6.7 | Registry: Root Cause Analysis maps to /mos:causal and /mos:root-cause; Systems Thinking to 3 commands; 5 Whys and Pre-mortem only to their pilot. | data/command-registry.json framework_index (node read) | PROVEN |
| 6.8 | Both have skill mirrors (skills/challenge-assumptions/SKILL.md, skills/root-cause/SKILL.md). | ls | PROVEN |
| 6.9 | In both files the line `# --- Phase 122 workflow-layer frontmatter ---` sits inside the frontmatter, so the host ends frontmatter there (400.1 F1); `frameworks`, `allowed-tools` and `connector` sit after it. `hitl_shape` sits before it. | challenge-assumptions.md:21; root-cause.md:23 | PROVEN (position); CITED (host rule, 400.1 F1) |

## 7. The Shape F renderers (what each can express)

| Shape | Renderer facts | Where | Fit for a recipe moment |
|---|---|---|---|
| F.0 | closed verbs Approve, Reject, Defer | lib/hmi/shape-f0-renderer.cjs:24, :38 | filing gate: yes |
| F.1 | open verbs, at most 5 caller verbs, Free-Text appended last | shape-f1-renderer.cjs:67, :97-118, :134 | choice between two steps: yes; loop back or go on: yes |
| F.2 | open verbs, at most 5, Free-Text appended; default verbs are path verbs (Run Methodology, Reformulate, Scenario Plan, Defer) | shape-f2-renderer.cjs:44-53, :67-76, :78 | one step card with Next / Back / Stop: yes |
| F.5 | verbs filtered to the closed set Continue, Merge, Compare, Park, Drop, Free-Text; unknown verbs dropped silently | shape-f5-renderer.cjs:45-52, :63-80 | choice between two named steps: NO (the step labels are dropped) |
| F.8 | option labels, MAX_TOGGLE_N 4, overflow pages, no single recommended | shape-f8-renderer.cjs:40, :69 | any-order group: yes (5 steps give 2 pages in the terminal) |
| F.9 | one APPROVE / REJECT / DEFER question per item, PAGE_CEILING 4 | shape-f9-renderer.cjs:47, :66, :107-180 | a step walk: NO (it is an ordered approval of claims) |

- 401-405-PROGRAM.md 2f proposed F.9 for ordered steps and F.5 for a choice. The code does not support either. PROVEN by the rows above.
- `appendAskUserQuestionTrailer` builds the AskUserQuestion marker and the FIRE-IF-FORK line from `contract.verbs`. | lib/hmi/selector-dispatcher.cjs:553-612 | PROVEN
- Parity tests exist for 2 shapes only. | lib/hmi/shape-f3-parity.test.cjs, shape-f4-parity.test.cjs | PROVEN

## 8. The MCP card side today

| # | Fact | Where | Mark |
|---|---|---|---|
| 8.1 | The MCP card is `mindrian.gate.superset.v1`: selectMode single or multi, options `{id, label, description, rank, preview, recommended}`, `notice` (one line, at most 400 characters), no shape field. | lib/mcp/gate-render.cjs:76-116 | PROVEN |
| 8.2 | `select_mode` from chain.cjs `_buildMaterialStepCard` and the sensors.cjs halt card is dropped by `normalizeCard`. | gate-render.cjs:300-305; chain.cjs:218-225 | PROVEN |
| 8.3 | One answer shape `{gate_id, chosen, verdict}`. | gate-render.cjs:340-352 | PROVEN |
| 8.4 | The decision view is `ui://mindrian-os/decision/v1.html`, CSP allows cdn.jsdelivr.net only. | lib/mcp/gate-app.cjs:5-17 | PROVEN |
| 8.5 | lib/hmi/shape-contract-v2.cjs, lib/mcp/shape-app-adapter.cjs, lib/mcp/card-text-rules.cjs, `framework_play`, `player_step`, `gate_click` do not exist on this branch. | ls; grep -rn framework_play lib scripts: 0 hits | PROVEN |
| 8.6 | mindrian-os tool count pin is 76. | tests/test-270-tool-schema-budget.cjs:532-542 | PROVEN |
| 8.7 | The 405 design gives `framework_play` the input `{framework, steps: [{n, title, prompt}], plain_line}`. It has no field for a step's flow kind, a group, a choice or a loop back. | 405-DESIGN.md 3.12.3 "C2 contract" | CITED (design text; no code yet) |
| 8.8 | 405-DESIGN.md declares `framework_play` as F.2 in 3.12.3 and as `hitl_shape: none` in AC13.1. The design disagrees with itself. | 405-DESIGN.md 3.12.3 table row "Shapes"; section 7 row 13 | CITED |

## 9. Evals and budgets

| # | Fact | Where | Mark |
|---|---|---|---|
| 9.1 | evals/ holds eureka, icm, larry-voice, plurai, selection; no evals/recipes/. | ls evals | PROVEN |
| 9.2 | Jev `EGRESS_PROFILES` is a frozen object; `card_fire_replay` is the pattern for a default-off profile. | scripts/jev-devtime-client.cjs:414-422, :481-482 | PROVEN |
| 9.3 | The card-fire numbered-prose backstop is retired; only the bracket-box forms and "type 1, 2, or 3" intercept. | scripts/check-card-fire.cjs:268-302 | PROVEN |

## 10. Open items not closed here

- UNVERIFIED: theo-mcp row and step field names (3.4, section 5); the size of a theo-context result; theo-context coverage of all 38 registry frameworks (only 3 read).
- UNVERIFIED: whether any test pins the shim tool list (4.7).
- UNVERIFIED: whether the chat can read references/methodology files (405 SP1c, CLAUDE_PLUGIN_ROOT in the sandbox).
- UNVERIFIED: whether Claude Code CLI renders an MCP App view (405 SP5c covers the Code tab only).

## 11. Resolve of Goldfish round 1: reviewer claims checked in code (2026-11-27, HEAD a63e59f01)

Part 8 note for this section: 2 more theo-context `framework_steps` calls were made, with the generic names "Red Teaming" and "Root Cause Analysis" only. No room content. No step text is copied here; only counts, kinds, field names and titles of flow facts.

| # | Fact | Where | Mark |
|---|---|---|---|
| 11.1 | `renderShapeF8` has no page input; the body is `normalized.slice(0, MAX_TOGGLE_N)` with `MAX_TOGGLE_N = 4`; `signals` says "page 1 of n"; the contract holds `options` as labels, no ids, no `verbs`; a duplicate label is dropped with no notice. (CD-B1, CD-M1, CD-m5 confirmed) | lib/hmi/shape-f8-renderer.cjs:40, :76-84, :93, :121, :124-142 | PROVEN |
| 11.2 | `renderShapeF2` and `renderShapeF1` take header, verbs, tier, recommendedVerb, personaContext; `zones.body` is the verb rows; only `renderShapeF0` takes `body`; F.0 verbs are the fixed list Approve, Reject, Defer; the F.1 and F.2 bound is `USER_VERB_CAP = 5`. (CD-B2, D-M1, CD-m1, CD-m4 confirmed) | shape-f2-renderer.cjs:53, :78-116; shape-f1-renderer.cjs:67, :134-205; shape-f0-renderer.cjs:24, :38-68 | PROVEN |
| 11.3 | sr-steps exports `HANDLE, REFUSAL_TEXT, NON_RUNNABLE, STEP_FIELDS, COVERAGE_PROBLEM_TYPE, readSrSteps, readCoverage, renderStatus`; `_cap`, `_pickStep` and the 4 cap constants are private; the reader checks a singular `refusal` before the classifier, skips DEFINITION and ASIDE, returns `step_unauthored`, `call_threw`, reads at most 50 rows. (CD-M5 confirmed) | lib/core/research-planner/sr-steps.cjs:44-50, :61-71, :80-125, :205-214 | PROVEN |
| 11.4 | `normalizeFrameworkName` strips " framework" and one trailing "s"; `_knownFrameworkNames` is a private Set of normalized names; `resolveFrameworkName` returns a registry key; a second, async `normalizeFrameworkName` in brain-client calls Theo. (CD-M6 confirmed) | lib/workflow/command-resolver.cjs:114-125, :150-167, :175-195; lib/core/brain-client.cjs:2599-2601 | PROVEN |
| 11.5 | The shape checker allows exactly one form; predicates 7 to 9 run for `hasShape` only; the stamp reads flat `hitl_shape` only and returns a non-declaring file unchanged (a stale block stays). 15 commands declare `hitl_stages`; none holds the stamp marker; 4 of them (build-knowledge, intel-pipeline, explore-futures, rs-fetch) do not mention AskUserQuestion in the file. (D-M5, CD-m7 confirmed) | scripts/check-shape-declaration.cjs:188-193, :293-353; scripts/stamp-firing-block.cjs:53, :97-114, :123-127; grep of commands/ | PROVEN |
| 11.6 | The render coverage builder reads the flat shape through `stampFiring.parseShape`; the registry holds `declared_shape: "F.8"` rows for commands/challenge-assumptions.md and its skill; `render_counts` on HEAD: `md_declared_wired` 96, `skill_declared_wired` 101; no test or script outside the builder names these 2 keys. The backfill data holds flat F.8 and F.9 for the 2 pilots; the backfill script supports `hitl_stages` entries. (CD-M3 confirmed) | scripts/build-render-coverage.cjs:330-331; data/render-coverage-registry.json:20-27; data/hitl-shape-backfill.json:42-45, :164-167; scripts/backfill-hitl-shape.cjs:45-47, :61-63; grep md_declared_wired tests scripts | PROVEN |
| 11.7 | Shim tool list pins: name-set equality against the wire snapshots; `brainTools.length !== 6`; a per-tool `VALID_ARGS` table with arms over the live names; a 6-name regular expression and count. (CD-M2 confirmed) | tests/test-267-mcpv2-brain-shim.cjs:133-137; tests/test-267-mcpv2-zod4-contract.cjs:211-214; tests/test-257-strict-input-shapes.cjs:230-237, :369-402; lib/core/mindrian-brain-shim.test.cjs:75-78 | PROVEN (read); red on a new tool is from reading the assertion, not run |
| 11.8 | data/framework-names.json: 426 `framework_names` plus 1 `curated_extras`; 0 collisions of lower-case forms; "Root Cause Analysis", "Red Teaming", "Pre-mortem Analysis", "Systems Thinking", "Black Hat Thinking" are members; "5 Whys" is not (the registry name is "5 Whys Technique"). The guard exports `CANONICAL_PHRASES` and tests a lower-case member. | node run on data/framework-names.json; lib/core/part8-egress-guard.cjs:738-747, :1389, :2576 | PROVEN |
| 11.9 | `framework_index` maps Root Cause Analysis to /mos:causal and /mos:root-cause and Red Teaming to /mos:challenge-assumptions. In data/connector-registry.json (244 connectors) both /mos:causal and /mos:root-cause have `framework: "Root Cause Analysis"`; 29 frameworks have more than 1 connector surface. `frameworksForCommand(cmd)` and `commandRow(cmd)` exist. (IR-B1 confirmed: no one-to-one map exists) | node run on the 2 registries; command-resolver.cjs:203-207, :501-506 | PROVEN |
| 11.10 | challenge-assumptions holds the 4 lens keys; the migration test asserts 3 of them in the command file; the lens engine counts the command as a client in comments and in `client_count: 4`; the command body calls no engine script (the rotation is prose). (CD-M4 confirmed) | commands/challenge-assumptions.md:27-31, :68-80; tests/test-130-cognitive-migration.cjs:204-209; lib/core/lens-engine.cjs:9, :59-68 | PROVEN |
| 11.11 | A content-free append script for the enrichment queue exists for a one-line Bash call (`--room --framework --missing --source`); `enqueue` refuses an invalid name or source. `sessionRoomShape` gives a room only with `CLAUDE_CODE_SESSION_ID` and a session-owned room. (D-m2, CD-m2 confirmed) | scripts/enrichment-queue-append.cjs:1-33; lib/core/enrichment-queue.cjs:350-362; scripts/mindrian-brain-mcp-client.cjs:127-149 | PROVEN |
| 11.12 | `MINDRIAN_LAUNCHER` has 0 hits in lib, scripts, bin, hooks, tests. | grep | PROVEN |
| 11.13 | evals/selection/ is the model for a measuring eval: cases file, deterministic scorer, optional judge off by default. The Jev profile `card_fire_replay` shows the field set of a default-off profile. | evals/selection/README.md:1-20; scripts/jev-devtime-client.cjs:481-499 | PROVEN |
| 11.14 | Bytes today: commands/challenge-assumptions.md 4,172; references/methodology/challenge-assumptions.md 4,674; commands/root-cause.md 9,281; references/methodology/root-cause.md 8,041; references/personality/voice-dna.md 9,546. | wc -c | PROVEN |
| 11.15 | Line drift in 8.3: `approve_label` handling is at gate-render.cjs:113-115 and :323-329; it relabels only the option with id `approve`. `classifyCallResult` returns `refused` when the result has an own key `refusals` at the top level. | lib/mcp/gate-render.cjs:113-115, :320-329; lib/core/dominant-design/theo-structure.cjs:146 | PROVEN |
| 11.16 | scripts/check-hitl-stages.cjs validates data/hitl-stages-fixtures/ only; command frontmatter goes through check-shape-declaration.cjs, which delegates the stage array. (IR-N1 confirmed) | scripts/check-hitl-stages.cjs:10, :45; scripts/check-shape-declaration.cjs:240-247 | PROVEN |
| 11.17 | commands/root-cause.md asks "File this to problem-definition?" while `produces` is `room/**/root-cause/*`. (CD-m3 confirmed) | commands/root-cause.md:26, :83 | PROVEN |
| 11.18 | 405 r5.2 binds 404: the player carries step, basket, choice and return moments; `framework_play` has `flow`, `source`, `notices` at birth; the step record is `{n, of, id, title, body, ends_with, done_when}`; `stepRecordText` and `terminalText` are in lib/hmi/shape-contract-v2.cjs; slice 13 creates lib/core/framework-recipe/plan.cjs with `planMomentKinds`; a step card has Next and Back only. | 405-DESIGN.md 3.12.2 (rules T-step, P), 3.12.3 "C2 contract", section 8 rows 12 and 13 | CITED (design; no code yet) |

## 12. The two pilot methods: Theo as served, and the PWS source

Theo facts are from the 2 theo-context calls of section 11. PWS facts are from /home/jsagi/PWS-Book (read only), written in own words with the file and heading. Where they differ, the PWS source wins (task rule); the plugin does not correct a method locally (404-DESIGN.md 3.14, owner item O5).

| # | Fact | Where | Mark |
|---|---|---|---|
| 12.1 | Theo, Red Teaming: 5 steps, all `stepKind: STEP`, `orchestrationStatus: draft`, `presentationOrder` 1 to 5, `flowKind: any-order` on each; one control `{kind: "any-order", group_id, action_ids: [5]}`. The 5 moves in presentation order are about: playing the attacker; naming what holds the status quo; making the dominant thing disappear; asking what would end the opportunity; turning the attack on own biases. | theo-context `framework_steps`, 2026-11-27 | PROVEN |
| 12.2 | Theo, Root Cause Analysis: 6 steps, draft. Controls: `ordered-dependency` over steps 1, 2, 3, 5, 6; `ordered-dependency` over 2, 4, 5; `choice` of 3 or 4 with a `condition` line; `repeat-return` from 5 with `return_to` = the action of step 3 and a `condition` line. Step `flowKind` values: 1, 2, 6 `ordered-dependency`; 3, 4 `choice`; 5 `repeat-return`. The exact kind strings Theo uses are `any-order`, `ordered-dependency`, `choice`, `repeat-return` (for the 405 slice 13 planner, which marked its 4 kind words a GUESS). | the same call | PROVEN |
| 12.3 | `controlJson` is a JSON string on every step and repeats each control the step belongs to; the copies differ in `source_refs` (the `pws_chunk_id` differs per copy). A reader must de-duplicate on kind, action ids, condition and return target. Control keys: `action_ids`, `kind`, `group_id` (any-order), `condition`, `return_to`, `source_refs`. | the same calls | PROVEN |
| 12.4 | A step has no action id field. The action id form is `method::<framework slug>::action::<slug>` and the step id form is `phase42::framework::<framework slug>::<slug>`; the last segment is equal for all 11 steps of the 2 rows. r1 marked this link a GUESS; it is PROVEN for these 2 rows only. | the same calls | PROVEN (2 rows) |
| 12.5 | theo-context row keys: `rows[0].{name, orchestrationStatus, steps}`, plus top-level `frameworkIdentities` (with a nested `refusals` list) and `diagnostics`. `expectedOutput`, `transitionCriteria`, `recoveryGuidance`, `prompts`, `basis` are inside `authoredContent`; `runIt` and `artifactRubric` are at both levels. No top-level `refusals` key on theo-context. The byte size of the 2 results was not measured (this agent sees the text, not the bytes). | the same calls | PROVEN (fields); UNVERIFIED (bytes; theo-mcp shape) |
| 12.6 | PWS source, Red Teaming: the method runs in five numbered steps in a fixed order: choose the dominant thing; attack it on three separate levers (technology, social, economic); for each scenario name the new problems, opportunities and transitional solutions; examine own bias; build a portfolio that also pays if nothing collapses. Step 3 works on the scenarios of step 2 and step 5 on all results, so the order carries meaning. No branch and no return point. Ends per step: a named dominant thing; three scenarios, one per lever; per scenario the three lists; a written bias paragraph; a portfolio of at least three entries, one of which holds without the collapse. | /home/jsagi/PWS-Book/chapters/red-teaming.md, headings "The mechanic: build a second team whose only job is to break it", "Step 1" to "Step 5", "Run the five steps in writing"; chapters/week-02-nested-hierarchies-red-teaming.md, heading "What would have to become true for the thing you love to vanish?" (line 94: the process runs five steps, first to fifth) | PROVEN (read) |
| 12.7 | PWS source, Root Cause Analysis: four moves in order, and the last sends back to the first. Move 1: state the effect as something seen, and gather the facts, each marked checked or assumed. Move 2: go wide over the branches of the breakdown, then deep with a why chain per branch; stop when a further why teaches nothing; test the stop point in three parts (a process, changeable, still connected); a cause that fails goes back down the chain. Move 3: count the causes that passed, rank them, find the vital few. Move 4: write the statement around the vital few with no solution in it, and check it with people who have the problem; when the check moves the cause, go round again. Boundary: when no process turns up, it is a system and belongs to the systems method. Ends per move: an observable effect sentence with marked facts; why chains with marked links that end at tested causes; a ranked table with a running total and the vital few marked; a statement of two to four sentences checked in one conversation. | /home/jsagi/PWS-Book/chapters/root-cause-and-the-vital-few.md, headings "Move 1: Fix the effect as something an observer could see", "Move 2: Go wide, then deep", "Move 3: Count the causes and find the vital few", "Move 4: Write the statement and let people check it", "The boundary: when it is a system, not a process", "Build the one-page brief", "Count the causes and write the statement" | PROVEN (read) |
| 12.8 | PWS source, technique choice for root causes: three tools with different jobs (a deep why chain, an issue tree, a fishbone that goes wide), and the exercise says to pick one technique, or two. So the choice is not exclusive. | /home/jsagi/PWS-Book/chapters/week-08-well-defined-problems.md, headings "Three root-cause tools do three different jobs", "Gather the story first: the 5 W's and a mind map", and the exercise paragraph at line 148 | PROVEN (read) |
| 12.9 | Differences, Red Teaming: (a) order: PWS fixed, Theo any-order; (b) step set: the PWS portfolio step has no Theo step; the Theo moves about playing the attacker and about ending the own opportunity are not among the PWS five; PWS steps 2 and 3 are one Theo move. Same in both: the bias step, the dominant thing, the three levers. | 12.1 against 12.6 | PROVEN (comparison) |
| 12.10 | Differences, Root Cause Analysis: (a) Theo has no ranking step (PWS Move 3); (b) Theo makes the technique an exclusive choice of 1 of 2, PWS allows one or two and orders wide before deep; (c) Theo holds 1 return control (test to why chain), PWS has a second return (statement check to the first move), which Theo holds only as words inside its last step; (d) Theo step 1 includes the issue tree, which the PWS chapter treats as done in the chapter before. Same in both: effect, then facts, then why chain, then the process test, then the statement; the stop rule; the first return. | 12.2 against 12.7 and 12.8 | PROVEN (comparison) |
| 12.11 | Both Theo rows are `draft` and state in `basis` that the text is an AI-authored synthesis of cited sources. Ruling R2 lets a draft run with one notice. | the same calls; 404-CONTEXT.md R2 | PROVEN |

Open after the resolve: the theo-mcp row shape and sizes (S0); the names of the 405 AskUserQuestion adapter and view model functions (405 slice 12 gives them); how the 405 player counts returns (per node or per walk); the path rule of artifact_file for a `produces` folder; which tests pin data/theo-tool-classes.json.

## 13. Resolve of Goldfish round 2 and ruling OR-30: claims checked in code (2026-11-27, branch work/405-desktop)

Every code claim of 404-GOLDFISH-R2-implementation-readiness.md was read. Result: all PROVEN; 0 contested.

| Id | Fact | File and line | Status |
|---|---|---|---|
| 13.1 | The PreToolUse matcher of the Part 8 hook covers every tool of the mindrian-brain scopes and every `brain_*` name; the hook is scripts/part8-egress-guard-hook.cjs with `onFailure: block` | hooks/hooks.json:208-215 | PROVEN |
| 13.2 | `_proveKnownToolShape` has arms for find_connections, taxonomy_ladder, recommend_chain, framework_step, framework_techniques, case_story, find_frameworks_for_problem_type, commands_for_problem_type, framework_neighborhood. No arm names `brain_framework_walk`. The `framework_step` arm matches by `indexOf`, takes exact keys `framework` plus optional `step_id`, and needs a canon member | lib/core/part8-egress-guard.cjs:588-706, :633-640 | PROVEN |
| 13.3 | `_hasTypedArm` is true for every base name that starts with `brain_`, so the generic content arm is skipped; the terminal verdict is `ambiguous`, class `unknown` | lib/core/part8-egress-guard.cjs:884-886, :2489-2495 | PROVEN |
| 13.4 | A proof from `_proveKnownToolShape` gives verdict `allow`; the hook allows every verdict that is not block or ambiguous | lib/core/part8-egress-guard.cjs:2462-2465; scripts/part8-egress-guard-hook.cjs:607-608 | PROVEN |
| 13.5 | On a shim-backed scope an ambiguous call of class `unknown` is blocked when a string leaf is not a sprout, and allowed when every leaf is a sprout. A token above 80 characters or a string above 240 characters is never a sprout. `PROCESS_STEP_ID_RE` allows 160 characters | scripts/part8-egress-guard-hook.cjs:200, :571-575; lib/core/part8-split-route.cjs:133-135; lib/core/part8-sprout-shape.cjs:77-78, :767-784; lib/core/part8-egress-guard.cjs:736 | PROVEN |
| 13.6 | A `brain_*` name is content on every server without a read of data/theo-tool-classes.json. The table lists the six names (:15-20) and its note says "six brain_* names"; the pin is "40 or more" names | lib/core/part8-egress-guard.cjs:861-863; data/theo-tool-classes.json:3, :15-20; tests/test-396-bypass-5-theo-tool-arms.cjs:234 | PROVEN |
| 13.7 | sr-steps: `MAX_ROWS` 50, `CAP_LABEL` 200, `CAP_RUNIT` 4000, `CAP_OTHER` 2000 at :47-50; `_cap` at :63-67 (label cap 200); `_pickStep` at :69-73; `call_threw` :88-90; refusal check :92-98; skip of non-runnable kinds :44, :109; `step_unauthored` :110-117; `no_runnable_steps` :120; exports :205-214. r2 gave :61-65 and :67-71 for the two helpers; corrected | lib/core/research-planner/sr-steps.cjs | PROVEN |
| 13.8 | The stage record keys are `stage`, `shapes` (a list), `mode`. The egress-invariant map has six rows with the keys `canaryCarrying`, `freeTextField`, `expectedKind`; Arm 1 reconciles it with the live tool list in both directions; the kind switch is at :362-381 | data/hitl-stages-schema.json:16-20; tests/test-257-brain-tool-egress-invariant.cjs:116-121, :135-143, :362-381 | PROVEN |
| 13.9 | The own text of the pilots: references/methodology/challenge-assumptions.md is 4,674 bytes with a `## Phases` section (:31) and 4 `### Phase n:` headings (:33, :41, :50, :58); references/methodology/root-cause.md is 8,041 bytes with `## Phases` (:64) and 4 phase headings (:66, :83, :91, :101). The titles are not the PWS flow of 12.6 and 12.7. `parseReferencePhases` returns `{id: 'phase-<n>', name}` per heading and no body text | wc -c; grep of the headings; lib/core/dominant-design/theo-structure.cjs:177-188 | PROVEN |
| 13.10 | Classifier outcomes other than `served`: `brain_unavailable`, `egress_blocked`, `not_served`, `shape_refused`, `refused`, `no_steps_in_canon`, `no_case_in_canon`. The module already degrades to the reference and names the reason (D-09) | lib/core/dominant-design/theo-structure.cjs:136-166, :288-300 | PROVEN |
| 13.11 | The two pilot command files hold no line with Theo, Brain, refuse, unavailable or fallback. So no refusal sentence is pinned in the pilot bodies | grep on commands/challenge-assumptions.md and commands/root-cause.md, 0 hits | PROVEN |
| 13.12 | The refusal rule is pinned in: lib/core/refusal-messaging.cjs (five kinds; used by the shim at scripts/mindrian-brain-mcp-client.cjs:100, :169-171, :263-271); tests/test-257-shim-honest-refusal.cjs and tests/test-250-refusal-shapes.cjs (they require the module); lib/core/research-planner/sr-steps.cjs:40 (`REFUSAL_TEXT`); .claude/includes/decisions.md:5, :9, :12; CLAUDE.md:25, :92 | grep | PROVEN for the places; UNVERIFIED how test-257-shim-honest-refusal picks its tool list |
| 13.13 | 405-DESIGN.md r5.3 allows `source: 'theo' | 'plugin_reference'` only; it defines the plan record, the state record, `advance(plan, state, input)`, `MAX_RETURNS`, the return count per return node, the movement rules, basket paging, the four Theo kind strings, and the names `toAskUserQuestion` and `toViewModel`; it accepts note X-404-1 in 4 points | 405-DESIGN.md:36-39, :355-358, :365, :398, :403-416 | PROVEN |
| 13.14 | `room_state_bound` is a registered tool of the mindrian-os server | lib/mcp/tools/room.cjs:124-138 | PROVEN for the name; its reply for an unbound session is not read |
| 13.15 | OR-30 is in 405-CONTEXT.md under "Owner ruling on the goal of the program (2026-11-27 night, LOCKED)" | 405-CONTEXT.md:96-98 | PROVEN |

Closed by this resolve (were open in section 12): the names of the 405 AskUserQuestion adapter and view model functions; how the 405 player counts returns (per return node). Still open: the theo-mcp row shape and sizes, and whether each `stepId` matches `PROCESS_STEP_ID_RE` (S0); the path rule of artifact_file for a `produces` folder; the reply of `room_state_bound` for an unbound session; whether a chat session can read the own text file (405 SP1c).

## 14. Resolve of the Codex review and rulings OR-41 to OR-46: claims checked (2026-11-27, branch work/405-desktop)

Every code claim of 404-CODEX-REVIEW.md was read. Result: all PROVEN; 0 contested (OR-46 (a) accepts every finding). The theo-context facts come from 2 sources, and each row says which: "live" = the tool list and the advertised input schemas of the theo-context connector of the session that wrote r4 (schema read only; no call was made); "checkout" = the local repository ~/dev/theo-context-fit at 3cea468 (2026-10-16), the same head that data/theo-tool-classes.json:7 records.

| Id | Fact | File and line | Status |
|---|---|---|---|
| 14.1 | The Part 8 PreToolUse matcher matches `mcp__mindrian-brain__brain_framework_steps`, `mcp__plugin_mos_mindrian-brain__brain_framework_steps` and both forms of `brain_framework_walk`. It matches `mcp__theo-context__framework_steps`. It does NOT match `mcp__plugin_mos_theo-context__framework_steps`: the optional plugin prefix is inside the mindrian-brain and pws-brain-mcp branch only. The same pattern is used a second time at :332 | hooks/hooks.json:208, :332; checked with `new RegExp(matcher).test(name)`, as a search and as a full match | PROVEN. The prefixed theo-context form is owned by 405 slice 10 (OR-8: "the egress matchers are extended to the plugin-prefixed tool names") |
| 14.2 | theo-context is not a server of the plugin on HEAD: .mcp.json holds `mindrian-os` and `mindrian-brain` only | .mcp.json:2-13 | PROVEN |
| 14.3 | Live tool list of theo-context (16 tools): canon_search, concept_relations, framework_concepts, framework_connection, framework_route, framework_steps, framework_walkthrough, glossary_taxonomy, larry_move, normalize_framework_name, play_method, play_sort, prepare_feedback, problem_lenses, review_guide, show_theo_face. The checkout holds no `play_method` and no `play_sort`, and it holds `framework_cards`, which the live list does not. So the checkout is not the deployed server | live list; ~/dev/theo-context-fit/server.js:179-299 | PROVEN for both lists; UNVERIFIED which commit is deployed |
| 14.4 | Live advertised schemas. `framework_steps`: `{framework}` required, `additionalProperties: false`, string 1 to 128, pattern `^[A-Za-z0-9 '(),.\/-]+$`. `framework_route`: `{problem_type: enum of 4, max_steps: integer 1 to 6}`, both required, no string field. `framework_walkthrough`: `mode` enum (guide, authored), `framework` enum of 10 ids, `step` integer 1 to 7, `problem_type` enum, `framework_name` (the loose handle string), `step_id` (a strict id pattern). `normalize_framework_name`: `{framework}`, the loose handle string. `play_method`: `framework` string 1 to 160 with no pattern; `items[]` up to 12 of `{text: 1 to 160, about: up to 60}`, described as "from the learner's own case". `play_sort`: `cards[]` up to 12 of `{text, about}`, `bins[]`, `title` up to 110, `lead` up to 200 | live schemas | PROVEN |
| 14.5 | Checkout, server side. The handle is `z.string().min(1).max(128).regex(...)` with a non-empty refine and no membership check (limits.js:12-13). `framework_steps` parses with that schema and forwards the value to the upstream `framework_step` (limits.js:67; server.js:265-270, :287-289). `framework_route` forwards to `recommend_chain` (server.js:279-282). `framework_cards` is the one tool with a membership check before use: `FRAMEWORK_CARD_NAMES.includes(framework)`, else an error (server.js:195). `show_theo_face` takes 3 enums (limits.js:35-39). `canon_search` takes up to 256 characters of plain terms (limits.js:20-24, :63, :77). `prepare_feedback` takes 5 free text fields up to 1,200 characters (limits.js:27-34). The request body limit is 8,192 bytes (limits.js:8) | as cited | PROVEN for the checkout; UNVERIFIED for the deployed server |
| 14.6 | Checkout, cards. 3 tools register a view: `framework_cards` (theo-framework-cards-v4), `prepare_feedback` (theo-feedback-v3), `show_theo_face` (theo-face-v5). `framework_steps`, `framework_route`, `framework_walkthrough` and `normalize_framework_name` register no view. The live descriptions of `play_method` and `play_sort` say that they open a board in the conversation | server.js:109-111, :187-217, :265-289; live descriptions | PROVEN for the checkout and for the live descriptions |
| 14.7 | The canon snapshot holds 427 names (`framework_names` plus `curated_extras`). The longest has 81 characters. All 427 match the theo-context handle pattern. "Red Teaming" and "Root Cause Analysis" are members | data/framework-names.json (:307, :316); node count on HEAD | PROVEN |
| 14.8 | The `framework_step` guard arm matches by substring (`indexOf`), takes the exact keys `framework` plus optional `step_id`, and needs a canon member. A proof gives the verdict `allow`. The hook blocks an unproven call on a shim-backed scope when it carries an edge or a body string, and allows a verdict that is not block or ambiguous | lib/core/part8-egress-guard.cjs:633-640, :2462-2465; scripts/part8-egress-guard-hook.cjs:571-575, :607-608 | PROVEN (the Codex evidence lines of B1, M1 and m1) |
| 14.9 | 405-DESIGN.md r5.3 holds no subsection "Note for 404" (0 hits at the first read). At the second read the file was r5.4 in work (164,930 bytes): its section 0 table announces 3.12.6 "(with 'Note for 404')", tests/test-405-method-run-parity.cjs, AC13.10, 3.12.7 "One card per method moment" and owner item O16 (rows M5 and OR-46, :28, :42), and no heading 3.12.6 or 3.12.7 was in the body. 3.6 of that file still says that a chat recipe takes its steps from theo-context `framework_steps` and `framework_walkthrough` | grep on 2026-11-27, 2 reads | PROVEN at the time of the reads; another agent revises that file |
| 14.10 | tests/test-257-shim-honest-refusal.cjs drives named tools (`brain_ask` :265, :313; `brain_search`, `brain_write`, `brain_query` :333-338) and reads the live tool list only to assert that named tools are present (:324-358). It does not walk the list. This closes the UNVERIFIED part of 13.12 | as cited | PROVEN |
| 14.11 | The start rule and its fields: `context_calls` (5A.2), `theo_state` with the values `answers`, `silent`, `not_asked`, the limit `THEO_ANSWER_LIMIT_MS = 2000`, and the 3 cases with `start: 'now'` or `'ask_first'`. The design states that in the first cut every recipe row plays `own_text`, so case (a) does not occur | 405-PERSONA-DESIGN.md:351-383 (sections 5A.2, 5A.3) | PROVEN as design text; the module lib/core/feyminto/theo-state.cjs does not exist on HEAD |
| 14.12 | The working-set design gives the recipe-ready contract in 6 points, 5 build-time failure codes, the scope fix of `readOwnText` (note X-WS-1), the server check `own_text_mismatch` (b.4) and the fit of the 29 methods (FITS 15, EDIT 9, OWN 5) | 405-WORKING-SET-DESIGN.md:123-161 (a.2), :184-241 (b.1), :274-294 (b.4) | PROVEN as design text |
| 14.13 | OR-41 to OR-46 are in 405-CONTEXT.md. OR-44: no rename. OR-46: the chat reaches Theo through theo-context only; the check is in the theo-context input schemas | 405-CONTEXT.md:116-121 | PROVEN |
| 14.14 | `MINDRIAN_LAUNCHER` has 0 hits in lib, scripts and hooks on HEAD (as R-11.12) | grep | PROVEN |

Consequence of 14.4 and 14.5 for Part 8: the one theo-context tool that a recipe needs for steps, `framework_steps`, accepts any string of up to 128 characters in the handle alphabet and forwards it upstream. A sentence of room text in plain letters passes. So the schema is strict in shape (one key) and loose in meaning. The tools `framework_route` and `show_theo_face` have no string field and cannot carry room text.

No methodology question was answered in this resolve, so no PWS source file was read for r4. The PWS facts of section 12 stand.

Still open after this resolve: the theo-mcp row shape and sizes, and the `stepId` pattern match (S0); the path rule of artifact_file for a `produces` folder; the reply of `room_state_bound` for an unbound session; whether a chat session can read the own text file (405 SP1c); which theo-context commit is deployed, and whether its server-side validation equals the checkout (the probe of 404-DESIGN.md 3.8); whether the Claude connector validator accepts an enum of 427 names.
