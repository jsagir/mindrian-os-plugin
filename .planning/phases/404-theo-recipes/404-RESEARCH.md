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
