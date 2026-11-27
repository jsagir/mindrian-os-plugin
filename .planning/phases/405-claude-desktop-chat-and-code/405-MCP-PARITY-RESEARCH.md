---
phase: 405
title: "MCP parity inventory: every MindrianOS MCP tool and router command, terminal path against chat path (OR-26)"
status: RESEARCH (Elephant step); the design is 405-MCP-PARITY-DESIGN.md
date: 2026-11-27
base: branch work/405-desktop at 17171a955
method: every row is read from code on this branch; a guess is marked GUESS; a fact that was not run is marked UNVERIFIED
---

# 405 MCP parity research

## 0. How to read this file

Scope (OR-26 and the coordinator addition of 2026-11-27 night): every MCP server that MindrianOS ships or plans to ship.

Places:
- P1 terminal (Claude Code CLI) and P2 local Desktop Code tab: the full plugin runs (commands, agents, hooks, shell, both local MCP servers).
- P4 Desktop chat: a cloud sandbox. No plugin agent, no hook, no shell command. Only MCP tools and MCP App views work. The local server is reached through the open Desktop app.

Parity classes (the class is for P4, the chat):
- FULL: the MCP path does the real work of the job.
- PARTIAL: the MCP path does real work, but a named part of the terminal job is missing.
- REFERENCE-ONLY: the MCP path returns reference text, a protocol, or a pointer to another tool or command. It does no work of the job.
- NOT-APPLICABLE: the job has no meaning in the chat. The reason is stated.

Evidence marks in the "MCP path today" column: H = the handler body was read; D = the registration and the tool description were read, the handler body was not read in full.

File short names: T = lib/mcp/tool-router.cjs; PS = lib/mcp/pipeline-state.cjs; C = commands/<name>.md; JS = data/mcp-tool-job-sentences.json.

User value rank: V1 = a core job in the chat (capture knowledge, run a method, decide); V2 = frequent support job; V3 = occasional job; V4 = admin or rare job. The job text comes from JS for a standalone tool and from the `job_when`, `job_want`, `job_so` frontmatter of the command file for a router command. The router tools have no row in JS (63 rows; the 9 routers, eureka_critic and the 3 app tools are absent).

## 1. Server list (from config and code)

| Server | Where declared | Tools | In P1 and P2 | In P4 chat |
|---|---|---|---|---|
| mindrian-os (room server) | .mcp.json:3-7 (`scripts/mindrian-mcp-server.cjs`, `alwaysLoad: true`) | 76 (measured, section 1.1) | yes | through the Desktop app bridge; 405 slice 5a ships it as a `.mcpb` extension (405-DESIGN.md 3.7) |
| mindrian-brain (guarded shim) | .mcp.json:8-12 (`scripts/mindrian-brain-mcp-client.cjs`, `alwaysLoad: true`) | 6 (`brain_ask` :236, `brain_query` :315, `brain_schema` :335, `brain_search` :349, `brain_stats` :366, `brain_write` :379) | yes | not shipped to the chat by the 405 design (one server per extension manifest, 405-DESIGN.md 3.7; shim only in the config fallback, 405-DESIGN-r4.1.md:163) |
| theo-context | NOT in .mcp.json on this branch; planned by 405 slice 10 (405-DESIGN-r4.1.md:219: `{"type": "http", "url": "https://theo-context.onrender.com/mcp"}`) | 16 names seen in this session's tool list (section 5) | planned | planned: plugin route or a claude.ai custom connector (405-DESIGN-r4.1.md:220) |

No other MCP server is declared. `.claude-plugin/plugin.json` holds no `mcp` key (grep, 0 lines). The Desktop copy is the npm payload minus the top-level `bin/` folder (scripts/release-lib/build-desktop-artifact.cjs:11-20); it carries the same `.mcp.json`.

### 1.1 Count of the room server (measured)

Method: a stub server that records `registerTool` names ran `registerRouterTools` (T:1016), which also calls `registerCoreTools` (T:2534-2535), then `registerAppViews` (lib/mcp/app-views.cjs:322).

Result: 76 unique tool names.
- 9 router tools (T:1030, :1107, :1316, :1568, :1622, :1685, :1753, :1957, :2012).
- room_bind (T:2271) and eureka_critic (T:2443).
- contract_version (lib/mcp/contract-version.cjs:46).
- 61 tools from lib/mcp/tools/*.cjs (auto-discovery, lib/mcp/register-core-tools.cjs:79-105): 37 core and 24 Eureka.
- 3 app tools (app-views.cjs:326, :354, :385). They register only when `capabilities.apps` is true (lib/mcp/capability-registry.cjs:50-52); it is true for the surfaces `desktop` and `cowork` and false for `cli` (lib/mcp/surface-detect.cjs:27-29).

Router commands: 105 enum members (5 + 15 + 13 + 15 + 13 + 12 + 3 + 7 + 22). The `intelligence` enum is 8 + 3 Eureka compute names + eureka-portfolio (T:1691).

## 2. Group A: router commands of the room server (105 rows)

Shared code facts for this group:
- A1. `buildContext` (T:825-838) returns the command name, STATE.md, the reference file and the caller's focus text. It does no work.
- A2. `loadReference` (T:749-767) reads references/methodology/<cmd>.md, else commands/<cmd>.md, else a family file for the prefixes `rooms-`, `scout-`, `act-` only (T:736-740).
- A3. Every `methodology` and `analysis` response ends with the text of `formatPipelineContext`, which holds the line `**Output filed:** <section or methodology>/<cmd>-output.md` (PS:398). No code writes that file. `recordStep` (PS:161) writes only room/.mindrian/pipeline-state.json (PS:64-65, :118-121). No test reads the string "Output filed" (grep over tests/, lib/, scripts/: only PS).
- A4. `formatSuggestedNext` (T:679-685) ignores its rationale argument. So the old rationale strings ("Operation complete", "Swarm complete") do not reach the wire. The fixed footer points to suggest_next.
- A5. The router tools resolve the room with `resolveToolRoomDir` (T:139), a read resolution. Only the branches that call `resolveWriteTargetOrRefusal` (T:114) can refuse an unbound or wrong room: file-opportunity (T:1203), create-funding (T:1229), update-funding-stage (T:1248), file-meeting with a claim (T:1798).

### 2.1 room_state (T:1030)

| Command | Terminal path | MCP path today | Class | Blocks parity | Value |
|---|---|---|---|---|---|
| status | C status:21 runs scripts/mos-status.cjs, then an F.1 selector (:43) | H: `stateOps.getState` plus the node and edge count line (T:1072-1076) | FULL | none | V2 |
| analyze | C room (621 lines; scripts/claim-checks.cjs :65, room-question.cjs :66) | H: `roomOps.analyzeRoom(activeRoomDir)` (T:1077-1080) | FULL | none | V2 |
| compute-state | scripts/compute-state (bash) | H: `stateOps.computeState` (T:1081-1084). It writes STATE.md through a read resolution (A5) | FULL | none (see RISK-1 in section 10) | V3 |
| get-state | reads room/STATE.md | H: `stateOps.getState` (T:1085-1088) | FULL | none | V2 |
| suggest-next | C suggest-next:68 runs scripts/suggest-next-command.cjs; F.1 card (:133) | H: "const ref = loadReference(pluginRoot, 'suggest-next')" (T:1090); returns STATE.md plus the command file | REFERENCE-ONLY | nothing: the standalone tool suggest_next (lib/mcp/tools/sensors.cjs:465) does the real work | V1 |

### 2.2 room_content (T:1107)

| Command | Terminal path | MCP path today | Class | Blocks parity | Value |
|---|---|---|---|---|---|
| new-project | C new-project (653 lines): scripts/resolve-room :111, scripts/room-registry :300, an agent call :128 | H: reference plus the "NOT EXECUTED" banner (T:1129-1166, banner :1143) | REFERENCE-ONLY | shell scripts; the chat path is the tool room_create (lib/mcp/tools/startup.cjs:11) | V1 |
| setup | C setup: scripts/check-hsi-deps :214, scripts/migrate-rooms :456 | H: same branch, banner | REFERENCE-ONLY | shell scripts, local install steps | V4 |
| update | C update: scripts/self-update :37 | H: same branch, banner | NOT-APPLICABLE | the chat cannot update a local plugin install; an extension updates through Desktop | V4 |
| help | C help:41 runs scripts/help-renderer.cjs | H: returns commands/help.md, no banner (T:1132-1166) | REFERENCE-ONLY | the renderer is a script; the reference text tells the terminal how to render | V3 |
| detect-integrations | lib/core/integration-registry.cjs | H: `integrationRegistry.detectIntegrations` (T:1168-1172) | FULL | none | V4 |
| scan-opportunities | C opportunities (web search :29) | H: `opportunityOps.scanOpportunities` with an approval token (T:1173-1181) | FULL | none | V3 |
| list-opportunities | C opportunities | H: `opportunityOps.listOpportunities` (T:1182-1186) | FULL | none | V3 |
| file-opportunity | C opportunities | H: validates, resolves the write room, `opportunityOps.fileOpportunity` (T:1187-1211). No gate card before the write | FULL | none (see RISK-2) | V3 |
| list-funding | C funding | H: `opportunityOps.listFunding` (T:1212-1216) | FULL | none | V3 |
| create-funding | C funding | H: `opportunityOps.createFunding` (T:1217-1235). No gate card | FULL | none (RISK-2) | V3 |
| update-funding-stage | C funding | H: `opportunityOps.updateFundingStage` (T:1236-1254). No gate card | FULL | none (RISK-2) | V3 |
| generate-personas | C persona (621 lines): scripts/persona-hats.cjs :81, agent dispatch :114-116 | H: `personaOps.generatePersonas(roomDir, genOpts)` (T:1272); the default is a route answer that writes nothing and names /mos:persona --parallel (T:1257-1263) | PARTIAL | agent fan-out (persona-analyst) | V2 |
| list-personas | C persona | H: `personaOps.listPersonas` (T:1274-1278) | FULL | none | V3 |
| invoke-persona | C persona, agent persona-analyst | H: `personaOps.invokePersona` reads a stored persona document (T:1279-1293; description T:1111 "performs no write of its own") | PARTIAL | agent | V2 |
| analyze-perspectives | C persona --parallel (agents) | H: "this surface has no shell and no agents, so it gives the fast look" (T:1302-1304); `personaOps.quickLook` | PARTIAL | agent fan-out | V2 |

### 2.3 room_graph (T:1316)

All 13 commands call a lib function in process. Terminal twins: C graph, C visualize, C mos-reason.

| Command | MCP path today (H) | Class | Value |
|---|---|---|---|
| graph-index | `graphOps.indexArtifact` (T:1333-1341) | FULL | V3 |
| graph-rebuild | `graphOps.rebuildGraph` (T:1342-1347) | FULL | V3 |
| graph-query | `graphOps.queryGraph` (T:1348-1375) | FULL | V2 |
| graph-stats | `graphOps.graphStats` (T:1376-1380) | FULL | V3 |
| reasoning-get | `reasoningOps.getReasoning` (T:1381-1386) | FULL | V3 |
| reasoning-generate | `reasoningOps.generateReasoning` (T:1387-1392) | FULL | V3 |
| reasoning-verify | `reasoningOps.verifyReasoning` (T:1393-1398) | FULL | V3 |
| reasoning-run | `reasoningOps.createRun` (T:1399-1404) | FULL | V3 |
| reasoning-list | `reasoningOps.listReasoning` (T:1405-1409) | FULL | V3 |
| reasoning-frontmatter | get, set, merge (T:1410-1435) | FULL | V4 |
| visualize-room | Mermaid text from `visualOps.generateMermaidRoom` (T:1436-1467) | FULL | V3 |
| visualize-graph | Mermaid text (T:1468-1482) | FULL | V3 |
| visualize-chain | reads the recorded chain run; honest "No chain run has been recorded" (T:1483-1553) | FULL | V3 |

Blocks parity: none. Note: the write commands (graph-index, graph-rebuild, reasoning-generate, reasoning-run, reasoning-frontmatter set and merge) use the read resolution A5 (T:1331). See RISK-1.

### 2.4 methodology (T:1568)

Handler (H): `let response = buildContext(pluginRoot, roomDir, command, context)` (T:1584), then `recordStep` and `formatPipelineContext` (T:1594-1595). The tool description says "Larry guides you through the selected framework and files results to your Data Room" (T:1572). The handler files nothing (A1, A3).

| Command | Terminal path | Class | Blocks parity | Value |
|---|---|---|---|---|
| lean-canvas | C lean-canvas (83 lines), F.1 selector :51 | REFERENCE-ONLY | no step player in the chat; a false "Output filed" line (A3) | V1 |
| think-hats | C think-hats: lib/core/lens-engine.cjs :73, tension-map :85 | REFERENCE-ONLY | lens engine and hat agents (Phase 400.2.1 owns the hat cards, OR-24) | V1 |
| structure-argument | C structure-argument: scripts/pyramid-seed-run.cjs :85 | REFERENCE-ONLY | script; step player | V1 |
| beautiful-question | C beautiful-question | REFERENCE-ONLY | step player | V1 |
| build-knowledge | C build-knowledge: typed-claim.cjs :58 | REFERENCE-ONLY | step player | V1 |
| challenge-assumptions | C challenge-assumptions: lens-engine :68 (404 pilot 1) | REFERENCE-ONLY | step player | V1 |
| validate | C validate | REFERENCE-ONLY | step player | V1 |
| map-unknowns | C map-unknowns: scripts/research-planner.cjs :94 | REFERENCE-ONLY | step player | V1 |
| diagnose | C diagnose: lib/core/issue-tree.cjs :135 | REFERENCE-ONLY | step player | V1 |
| score-innovation | C score-innovation | REFERENCE-ONLY | step player | V2 |
| explore-domains | C explore-domains | REFERENCE-ONLY | step player | V2 |
| analyze-needs | C analyze-needs | REFERENCE-ONLY | step player | V1 |
| user-needs | C user-needs | REFERENCE-ONLY | step player | V1 |
| find-analogies | C find-analogies (437 lines): agents :226-227, web :47, scripts/analogy-fitness-report.cjs :204 | REFERENCE-ONLY | agent fan-out, network fetch | V2 |
| scientific-roadmap | C scientific-roadmap:107 runs scripts/scientific-roadmap.cjs | PARTIAL: H `scientificRoadmapStatus` computes the entry check and reads Theo step status (T:794-822, :1587-1588) | filing research-plan/PLAN.md "runs in Claude Code" (T:796) | V2 |

### 2.5 analysis (T:1622)

Handler (H): `buildContext` for every command except find-bottlenecks (T:1668-1670); same A3 tail (T:1640-1641).

| Command | Terminal path | Class | Blocks parity | Value |
|---|---|---|---|---|
| analyze-systems | C analyze-systems | REFERENCE-ONLY | step player; A3 | V1 |
| analyze-timing | C analyze-timing: sensor-diffusion-adoption.cjs :50 | REFERENCE-ONLY | step player | V2 |
| find-bottlenecks | C find-bottlenecks: scripts/rs-engine.py :94, reverse-salient-agent :75 | REFERENCE-ONLY: "'## Command: find-bottlenecks\n\n' + perspectivePointer('rs')" (T:1668-1669) | Python engine; the pointer names research_run op perspective_recall, which works in the chat | V1 |
| root-cause | C root-cause: scripts/research-planner.cjs :95 (404 pilot 2) | REFERENCE-ONLY | step player | V1 |
| systems-thinking | C systems-thinking: lib/core/leverage-scan.cjs :177 | REFERENCE-ONLY | step player | V2 |
| macro-trends | C macro-trends | REFERENCE-ONLY | step player | V2 |
| explore-trends | C explore-trends | REFERENCE-ONLY | step player | V2 |
| explore-futures | C explore-futures | REFERENCE-ONLY | step player | V2 |
| dominant-designs | C dominant-designs: agents :137, scripts/dominant-design-research.cjs :110 | REFERENCE-ONLY | agent fan-out, network fetch | V2 |
| scenario-plan | C scenario-plan | REFERENCE-ONLY | step player | V2 |
| causal-extract | C causal (278 lines): scripts/causal-to-graph.cjs :223 | REFERENCE-ONLY with NO reference: no references/methodology/causal-extract.md, no commands/causal-extract.md, no `causal-` prefix in the fallback map (T:736-740). The answer is the note "No reference file found" (T:835) | missing fallback; script | V2 |
| causal-trace | same | REFERENCE-ONLY with NO reference (same cause) | same | V2 |
| causal-predict | same | REFERENCE-ONLY with NO reference (same cause) | same | V2 |

### 2.6 intelligence (T:1685)

| Command | Terminal path | MCP path today (H) | Class | Blocks parity | Value |
|---|---|---|---|---|---|
| find-connections | C find-connections: scripts/stamp-connections.cjs :102 | `buildContext` (T:1737) | REFERENCE-ONLY | script | V2 |
| build-thesis | C build-thesis | `buildContext` | REFERENCE-ONLY | step player | V1 |
| compare-ventures | C compare-ventures | `buildContext` | REFERENCE-ONLY | step player | V3 |
| research | C research (688 lines): agents :502, :567; filing selector | `runResearchPipeline` runs stages 1 to 4 (context extraction and a web fetch) and files nothing (T:865-930, :1714-1718) | PARTIAL | filing stages 6 and 7 need a human decision; the governed route with approvals is research_run | V1 |
| deep-grade | C deep-grade: agents :100, :117; grade-grant-examine.cjs :170 | `buildContext` plus references/personality/assessment-philosophy.md (T:1725-1729) | REFERENCE-ONLY | grading agents, Brain calibration | V1 |
| grade | C grade: agents :92, :138; scripts/compute-hsi.py :190 | same (T:1725-1737) | REFERENCE-ONLY | grading agents, Python | V1 |
| leadership | C leadership | `buildContext` | REFERENCE-ONLY | step player | V3 |
| whitespace | C whitespace (631 lines): scripts/whitespace-command.cjs :148 | pointer to research_run perspective whitespace (T:1720-1723) | REFERENCE-ONLY | Python HSI engine; the pointer target works in the chat | V2 |
| eureka-run | C eureka: scripts/research-planner.cjs :130 | pointer: "return textResponse(EUREKA_PERSPECTIVE_POINTER)" (T:1700-1702) | REFERENCE-ONLY | none; the pointer target works in the chat | V2 |
| eureka-status | same | same pointer | REFERENCE-ONLY | none | V3 |
| eureka-report | same | same pointer | REFERENCE-ONLY | none | V3 |
| eureka-portfolio | C eureka-portfolio:109 runs scripts/eureka-portfolio.cjs | `eurekaPortfolioView` reads the stored run; a new run needs Claude Code (T:442, :454, :1707-1710) | PARTIAL | local measuring tool (engine) | V3 |

### 2.7 meeting (T:1753)

| Command | Terminal path | MCP path today (H) | Class | Blocks parity | Value |
|---|---|---|---|---|---|
| file-meeting | C file-meeting (1,295 lines), six steps; section 9 of this file | default: the protocol text and "**filed: false**" (T:1895-1913). With `knowledge_type` and `claim_text`: ONE claim through `writeClaimNode` (T:1809-1814) and ONE confirmation card (T:1827-1873) | PARTIAL | agent fan-out (5 workers), F.8 basket, date gate, artifact and archive writes, bash scripts | V1 |
| pipeline | C pipeline:77 runs scripts/pipeline-command.cjs; lib/core/chain-executor.cjs :63 | reference text and "**filed: false**" (T:1916-1931) | REFERENCE-ONLY | script; the chat tools chain_resolve and chain_run cover part of the job | V2 |
| speakers | C speakers (124 lines) | reference text and "**filed: false**" (T:1933-1949) | REFERENCE-ONLY | no speaker tool in the chat | V3 |

### 2.8 export (T:1957)

Handler (H): one branch for all 7 commands: reference plus the banner "Nothing is rendered here; run /mos:<command> on the CLI" (T:1971-1990).

| Command | Terminal path | Class | Blocks parity | Value |
|---|---|---|---|---|
| export | C export: scripts/generate-hub.cjs :72, generate-standalone :88, render-pdf :103 | REFERENCE-ONLY | scripts, a PDF renderer | V2 |
| radar | C radar: agent :92, web :24 | REFERENCE-ONLY | agent, network | V3 |
| dashboard | C dashboard: scripts/serve-dashboard-live :61, lib/ui-shell/launch.cjs :123 | REFERENCE-ONLY | a local web server and a browser; the chat twin is the app tool room-dashboard (app-views.cjs:326) | V1 |
| wiki | C wiki:73 runs scripts/serve-wiki | REFERENCE-ONLY | a local web server; chat twins: app tool room-wiki (app-views.cjs:354) and view_compile wiki | V2 |
| present | C present: scripts/generate-presentation.cjs :80 | REFERENCE-ONLY | script | V2 |
| publish | C publish: scripts/publish-ops :68 | REFERENCE-ONLY | script, a push to an outside host | V3 |
| snapshot | C snapshot: scripts/generate-hub.cjs :21 | REFERENCE-ONLY | script. Fact: /mos:snapshot is the ONLY command with a server-executable join in data/command-registry.json (`scripts/generate-hub.cjs`, produces `exports/hub.html`), so chain_run can run it through lib/core/chain-step-dispatcher.cjs (:263-309) while `export snapshot` cannot | V2 |

### 2.9 orchestration (T:2012)

| Command | Terminal path | MCP path today (H) | Class | Blocks parity | Value |
|---|---|---|---|---|---|
| act | C act (538 lines): scripts/act-command.cjs :295, agents :266, :299, chain-executor | `brainRouter.recommend`, `validateChain`, `pipelineState.initChain`, then the reference of the first framework (T:2044-2069) | PARTIAL | execution needs the agent framework-runner | V1 |
| act-chain | same | recommendation and chain list, no execution (T:2071-2079) | PARTIAL | same | V1 |
| act-swarm | same | recommendation, then the wire text "Swarm mode: all frameworks in the chain will execute sequentially with automatic artifact filing." (T:2096). Nothing executes | PARTIAL | same; the line is a false promise on this path | V2 |
| act-dry-run | same | recommendation and "Dry run. No frameworks executed." (T:2080-2082) | FULL | none | V2 |
| rooms-list | C rooms: scripts/room-registry :87 | fallback: commands/rooms.md (T:2180-2232) | REFERENCE-ONLY | none: the tool room_list is real | V2 |
| rooms-new | C rooms | fallback with "NOT EXECUTED" (T:2193-2198) | REFERENCE-ONLY | none: the tool room_create is real | V1 |
| rooms-open | C rooms | `openRoom` executes and verifies (T:2124-2177) | FULL | none | V1 |
| rooms-close | C rooms | fallback, "NOT EXECUTED" | REFERENCE-ONLY | no handler | V3 |
| rooms-archive | C rooms: scripts/git-ops :511 | fallback, "NOT EXECUTED" | REFERENCE-ONLY | no handler; git | V4 |
| rooms-where | C rooms: scripts/resolve-room :179 | fallback | REFERENCE-ONLY | none: status_read and room_bind report the binding | V3 |
| scout | C scout (448 lines): agents :174-175, web :35 | fallback, "NOT EXECUTED" (T:576-590) | REFERENCE-ONLY | agent, network | V2 |
| scout-health | scripts/sentinel-health-check :126 | same | REFERENCE-ONLY | bash script | V3 |
| scout-deadlines | scripts/sentinel-deadline-monitor :139 | same | REFERENCE-ONLY | bash script | V3 |
| scout-competitors | agent competitor-watch-fetcher, web | same | REFERENCE-ONLY | agent, network | V2 |
| scout-hsi | scripts/compute-hsi.py :278 | same, plus the pointer to research_run perspective hsi (T:2202-2204) | REFERENCE-ONLY | Python | V3 |
| scout-snapshot | scripts/sentinel-snapshot :114 | same | REFERENCE-ONLY | bash script | V4 |
| reanalyze | C reanalyze:93 runs scripts/compute-meetings-intelligence | fallback | REFERENCE-ONLY | bash script; lib/core/meeting-ops.cjs:19 wraps it | V3 |
| onboard | C onboard (499 lines): scripts/banner :85 | fallback | REFERENCE-ONLY | the chat onboarding is room_list, room_create, room_startup and the server instructions | V2 |
| models | C models: lib/core/model-profiles.cjs :85 | fallback | REFERENCE-ONLY | the chat host owns the model choice | V4 |
| admin | C admin: scripts/admin-command-gate.cjs :64, admin-brain-write.cjs :393 | fallback | NOT-APPLICABLE | an operator job with a local identity check; not a chat job | V4 |
| hat-briefing | C hat-briefing: lens-engine :69, hat-persistence :83 | fallback | REFERENCE-ONLY | lens engine; Phase 400.2.1 owns the hat cards (OR-24) | V2 |
| scheduled-tasks | C scheduled-tasks: lib/core/scheduled-scanner.cjs :141, scripts/scout-cadence-runner.cjs :270 | fallback | NOT-APPLICABLE | needs a local scheduler and a long-lived session | V4 |

## 3. Group B: core standalone tools of the room server (39 rows)

Terminal note: these tools are MCP-native. In P1 and P2 the model calls the same tool; where a /mos command covers the same job it is named.

| Tool | Registration | MCP path today | Class | Blocks parity | Value (job from JS) |
|---|---|---|---|---|---|
| room_bind | T:2271 | H: writes the session binding, runs the health check in process (T:2260-2270) | FULL | none | V1 |
| room_list | lib/mcp/tools/room.cjs:103 | D: lists rooms; carries the rooms view (`roomApp.TOOL_META`, :107) | FULL | none | V1 |
| room_state_bound | room.cjs:137 | D: reads STATE.md | FULL | none | V2 |
| room_search | room.cjs:167 | D: literal search in the bound room | FULL | none | V2 |
| room_create | lib/mcp/tools/startup.cjs:11 | D: preview plus an F.0 gate; creation on approve | FULL | OR-4: creation needs the click-proof card (405 slice 4b) | V1 |
| room_startup | startup.cjs:21 | D: workday briefing and an F.1 card | FULL | none | V1 |
| room_artifact | lib/mcp/tools/artifact-read.cjs:141 | D: reads one markdown file of the room | FULL | none | V2 |
| room_changes | lib/mcp/tools/feed.cjs:151 | D: change feed | FULL | none | V3 |
| context_assemble | lib/mcp/tools/context.cjs:98 | D: four local legs | FULL | none | V1 |
| artifact_file | lib/mcp/tools/views.cjs:540 | H: refuses an unbound room (:566-567), `fileArtifact` (:582), then the graph index (:594) | FULL | none; receipts come with 405 slice 3 | V1 |
| view_compile | views.cjs:518 | H: only `wiki` compiles; other views answer "View registered but not yet wired to a compiler in this build." (:485) | PARTIAL | no compiler for dashboard, deck, insights, diagrams, graph | V2 |
| claim_write | lib/mcp/tools/claim.cjs:96 | H: `navigation.writeClaimNode` (:171), proposed only | FULL | none | V1 |
| claim_read | lib/mcp/tools/claim-verify.cjs:140 | D | FULL | none | V2 |
| claim_verify | claim-verify.cjs:63 | D: records a check; review_status does not change | FULL | none | V2 |
| gate_render | lib/mcp/tools/gate.cjs:1411 | D: 3-rung ladder; carries the decision view (:1415) | FULL | the click proof is 405 slice 4b | V1 |
| gate_answer | gate.cjs:1611 | D: ratifies; runs a `resumeFn` when the gate has one (:1098-1101, :1889) | FULL | OR-4 limits a typed answer | V1 |
| gate_list | gate.cjs:1353 | D | FULL | none | V2 |
| graph_query | lib/mcp/tools/graph.cjs:182 | D | FULL | none | V2 |
| graph_write | graph.cjs:216 | D: typed edge through navigation.cjs; the edge type must be one of `ALLOWED_EDGE_TYPES`, which holds REFINES, ROOT_CAUSES and INSTANTIATES (lib/core/navigation/edges.cjs:339-341) | FULL | none | V2 |
| memory_event | graph.cjs:259 | D | FULL | none | V3 |
| graph_reason | lib/mcp/tools/graph-reason.cjs:59 | D | FULL | none | V2 |
| identity_write | lib/mcp/tools/identity.cjs:87 | D | FULL | none | V3 |
| question_read | lib/mcp/tools/question.cjs:65 | D | FULL | none | V2 |
| question_set | question.cjs:106 | D | FULL | none | V2 |
| suggest_next | lib/mcp/tools/sensors.cjs:465 | D: `dispatchSensors` reach path | FULL | the next-move card is 405 slice 14 | V1 |
| reach_candidates | sensors.cjs:547 | D | FULL | none | V2 |
| contradiction_check | sensors.cjs:575 | D | FULL | none | V2 |
| whitespace_scan | sensors.cjs:620 | D: open questions and unsupported claims; the description says it is not the /mos:whitespace HSI engine | FULL (for its own job) | none | V2 |
| framework_run | sensors.cjs:668 | D: resolves a chain to a plan; halts at a material step with a gate; executes nothing | PARTIAL | no step execution; the framework player is 405 slice 13 | V1 |
| chain_resolve | lib/mcp/tools/chain.cjs:929 | H: read only | FULL | none | V2 |
| chain_run | chain.cjs:945 | H: a script-backed step runs as a child process and its artifact is verified; a methodology step returns `requires_host_dispatch` that names agents/framework-runner.md (chain.cjs:84-96, :160-170; lib/core/chain-step-dispatcher.cjs:33-41). Only 1 of 113 commands has a script join (/mos:snapshot) | PARTIAL | the chat cannot dispatch an agent | V1 |
| research_run | lib/mcp/tools/research.cjs:731 | H: quick runs execute in the server (:306); "The deep research run itself executes in Claude Code, not in this chat." (:359) | PARTIAL | the deep run needs agents (research-lane-analyst) | V1 |
| rs_experts_find | lib/mcp/tools/rs-experts-find.cjs:76 | D: local read | FULL | none | V3 |
| rs_thesis_read | lib/mcp/tools/rs-thesis-read.cjs:104 | D: local read | FULL | none | V3 |
| detect_dual_path | lib/mcp/tools/dual-path.cjs:42 | D: pure classifier | FULL | none | V2 |
| extract_shallow | dual-path.cjs:57 | D: in-memory parse, writes nothing by design | FULL | none | V2 |
| status_read | lib/mcp/tools/status.cjs:126 | D | FULL | none | V3 |
| stop_gate_check | lib/mcp/tools/stop-gate.cjs:42 | D: the server-side Stop close-out | FULL | none; it replaces the Stop hook in the chat | V2 |
| contract_version | lib/mcp/contract-version.cjs:46 | D | FULL | none | V4 |

## 4. Group C: Eureka tools on the room server (25 rows)

Shared facts:
- Engine rule: "Requires the Eureka engine (set up with /mos:eureka enable engine) and uv." (lib/mcp/eureka-tool-contract.cjs:58). The engine is a local Python project started through `uv` (lib/mcp/tools/eureka-capability-run.cjs:133-141; eureka-graph-analyze.cjs:28-33).
- Engine-free tools: `eureka_graph_project` (eureka-tool-contract.cjs:53). The four job life-cycle tools skip the gate and answer from the session table (:54-56).
- When the engine is absent the answer is the fixed sentence "The Eureka engine is not set up on this machine." with the enable fix line (lib/core/eureka/eureka-engine-resolver.cjs:216, :233; eureka-graph-discovery-signals.cjs:70).
- Enable step: /mos:eureka enable engine is a terminal command (C eureka:225, :249). The 405 design adds: on a marked chat process an engine start refuses `local_session_required` (405-DESIGN.md 3.8, program C4). That rule is design, not code on this branch.
- 402-DESIGN.md section 6 counts "27 names" for the family. This inventory counts 25 names that start with `eureka_`. The 2 other names of that count are not identified here (UNVERIFIED).
- Engine-free twin in the chat: research_run op perspective_recall (research.cjs:60, "no embeddings, no network").

| Tool | Registration file | Needs engine and uv | Class in chat | Value |
|---|---|---|---|---|
| eureka_critic | T:2443 | no (pure function, lib/core/eureka-critic.cjs) | FULL | V4 |
| eureka_graph_project | tools/eureka-graph-projection.cjs:109 | no | FULL | V3 |
| eureka_capability_start | tools/eureka-capability-jobs.cjs | yes | PARTIAL | V3 |
| eureka_capability_job_status | same | job from an engine run | PARTIAL | V3 |
| eureka_capability_job_result | same | same | PARTIAL | V3 |
| eureka_capability_job_cancel | same | same | PARTIAL | V4 |
| eureka_capability_job_forget | same | same | PARTIAL | V4 |
| eureka_capability_run | tools/eureka-capability-run.cjs | yes | PARTIAL | V3 |
| eureka_graph_analyze | tools/eureka-graph-analyze.cjs | yes | PARTIAL | V3 |
| eureka_graph_backtest | tools/eureka-graph-backtest.cjs | yes | PARTIAL | V4 |
| eureka_graph_compare_topics | tools/eureka-graph-compare-topics.cjs | yes | PARTIAL | V3 |
| eureka_graph_find_shared_neighbor_gaps | tools/eureka-graph-discovery-signals.cjs | yes | PARTIAL | V3 |
| eureka_graph_find_network_holes | same | yes | PARTIAL | V3 |
| eureka_graph_find_community_bridge_pairs | same | yes | PARTIAL | V3 |
| eureka_graph_assess_category_edge_patterns | same | yes | PARTIAL | V4 |
| eureka_graph_find_similar_unlinked_items | same | yes | PARTIAL | V3 |
| eureka_graph_genesis_plan | tools/eureka-graph-genesis-plan.cjs | yes | PARTIAL | V3 |
| eureka_graph_map_neighbourhoods | tools/eureka-graph-map.cjs | yes | PARTIAL | V4 |
| eureka_graph_opportunity_scout | tools/eureka-graph-opportunity-scout.cjs | yes | PARTIAL | V2 |
| eureka_graph_package_relationships | tools/eureka-graph-package-relationships.cjs | yes | PARTIAL | V3 |
| eureka_graph_prepare_artifacts | tools/eureka-graph-prepare-artifacts.cjs | yes | PARTIAL | V4 |
| eureka_graph_propose_relationships | tools/eureka-graph-propose.cjs | yes | PARTIAL | V3 |
| eureka_graph_rank_paths | tools/eureka-graph-rank-paths.cjs | yes | PARTIAL | V4 |
| eureka_graph_score_surprise | tools/eureka-graph-score-surprise.cjs | yes | PARTIAL | V4 |
| eureka_hsi_interpret_whitespace | tools/eureka-hsi-interpret-whitespace.cjs | yes | PARTIAL | V3 |

Why PARTIAL: the tool does real work when the engine is on the machine, but a chat-only person cannot set the engine up from the chat. What the chat gets when the engine is absent: the fixed sentence and the fix line that names a terminal command.

## 5. Group D: the mindrian-brain shim (6 rows)

Facts:
- The shim is a local stdio server (scripts/mindrian-brain-mcp-client.cjs:187). It proxies to the remote Brain through lib/core/brain-client.cjs.
- Part 8 has two guards. Guard 1 is in process: brain-client.cjs:491 requires lib/core/part8-egress-guard.cjs and returns the `egress_blocked` object (:525); the shim maps it to a typed refusal (shim :160-175, :291-297). Guard 2 is the host PreToolUse hook (hooks/hooks.json:208, :332).
- In P4 no hook runs. Guard 2 is absent there. Guard 1 runs wherever the shim process runs.
- The 405 design does not put the shim in the chat extension (405-DESIGN.md 3.6, 3.7). The chat method route is theo-context.
- `brain_ask` builds its shape from the room bound to the session, never from the model (tool description, shim :238).

| Tool | P1 terminal | P2 local Code tab | P4 chat | Class in chat | Value |
|---|---|---|---|---|---|
| brain_ask (:236) | `mcp__plugin_mos_mindrian-brain__brain_ask`, both guards | same as P1 | not shipped (design); if a person adds the shim to claude_desktop_config.json it is reached with guard 1 only (UNVERIFIED) | NOT-APPLICABLE (by the 405 design decision) | V1 |
| brain_query (:315) | same | same | same | NOT-APPLICABLE | V3 |
| brain_schema (:335) | same | same | same | NOT-APPLICABLE | V4 |
| brain_search (:349) | same | same | same | NOT-APPLICABLE | V2 |
| brain_stats (:366) | same | same | same | NOT-APPLICABLE | V4 |
| brain_write (:379) | same; "The remote may refuse writes unconditionally" (:381) | same | same | NOT-APPLICABLE | V4 |

Gap that this group shows: in the chat the method question has no guarded route. The person depends on theo-context (group E).

## 6. Group E: theo-context (16 rows, planned server)

Facts:
- Not in .mcp.json on this branch (section 1). 405 slice 10 adds it key-free (OR-8).
- Tool names: the 405 design names `framework_steps`, `framework_walkthrough` (405-DESIGN.md 3.6) and the 404 design names `framework_steps` and forbids `play_method` (404-DESIGN.md 3.8, 3.9). The full list below is the tool list that this session shows for the user-level server `theo-context` (16 names; a session fact, not a repository fact).
- data/theo-tool-classes.json classes 14 of the 16 names as `content`. `play_method` and `play_sort` are ABSENT from the file; the `default_class` is `content`.
- Part 8 rule: generic framework names and problem types only. In P1 and P2 the hook matcher covers `[Tt]heo-context__.*` (hooks/hooks.json:208) but not the plugin-prefixed name; the 405 design extends the matcher (405-DESIGN-r4.1.md:222). In P4 no hook runs and theo-context is a remote server, so no local code sees the call. Only instruction text and tool text protect Part 8 there.
- Chat reachability: a remote HTTP server. Reach through the plugin route in the chat is UNVERIFIED (405 spike SP8). The fallback is a claude.ai custom connector (405-DESIGN-r4.1.md:220).

| Tool | Input kind (from the tool names; GUESS where marked) | Class in chat | Part 8 note | Value |
|---|---|---|---|---|
| framework_steps | framework name | FULL (UNVERIFIED reach) | generic handle | V1 |
| framework_walkthrough | framework name | FULL (UNVERIFIED reach) | generic handle | V1 |
| framework_route | problem description (GUESS) | FULL (UNVERIFIED reach) | RISK: free text input | V1 |
| framework_concepts | framework name | FULL (UNVERIFIED reach) | generic handle | V2 |
| framework_connection | two framework names (GUESS) | FULL (UNVERIFIED reach) | generic handle | V3 |
| concept_relations | concept name | FULL (UNVERIFIED reach) | generic handle | V3 |
| canon_search | search text | FULL (UNVERIFIED reach) | RISK: free text input | V2 |
| glossary_taxonomy | term | FULL (UNVERIFIED reach) | generic handle | V3 |
| normalize_framework_name | name | FULL (UNVERIFIED reach) | generic handle | V3 |
| problem_lenses | problem type (GUESS) | FULL (UNVERIFIED reach) | RISK if free text | V2 |
| larry_move | move name (GUESS) | FULL (UNVERIFIED reach) | generic handle | V3 |
| show_theo_face | none (GUESS) | FULL (UNVERIFIED reach) | none | V4 |
| play_method | method name plus user text (GUESS) | FULL (UNVERIFIED reach) | RISK: not in theo-tool-classes.json; 404 forbids it in a recipe | V2 |
| play_sort | items to sort (GUESS) | FULL (UNVERIFIED reach) | RISK: not in theo-tool-classes.json; may take user text | V3 |
| prepare_feedback | case text (GUESS) | FULL (UNVERIFIED reach) | RISK: the name implies user work as input | V2 |
| review_guide | none or a topic (GUESS) | FULL (UNVERIFIED reach) | generic handle | V3 |

No Theo tool was called for this inventory.

## 7. Group F: MCP App views (5 rows) and MCP prompts (note)

| View | Code | What it does | Class in chat | Blocks parity | Value |
|---|---|---|---|---|---|
| room-dashboard (tool plus `ui://mindrian-os/room-dashboard`) | app-views.cjs:326-352 | read-only room data as `structuredContent` and a view | FULL (render in the merged chat UNVERIFIED until spike SP6a) | none | V1 |
| room-wiki | app-views.cjs:354-383 | read-only wiki view | FULL (same mark) | none | V2 |
| room-graph | app-views.cjs:385-414 | read-only graph view | FULL (same mark) | none | V2 |
| decision view `ui://mindrian-os/decision/v1.html` | lib/mcp/gate-app.cjs:5-19; attached to gate_render (gate.cjs:1415), gate_answer (:1615), chain_run (chain.cjs:949) | "Presentation adapter only" (gate-app.cjs:2); visibility `['model', 'app']` (:7), so the model can call the same tools | PARTIAL | no proof of a human click (OR-4); 405 slice 4b adds the app-only `gate_click` | V1 |
| rooms view `ui://mindrian-os/rooms/v4.html` | lib/mcp/room-app.cjs:5-16; attached to room_list (room.cjs:107) and room_create (startup.cjs:16) | entry view: pick or create a room | FULL (same UNVERIFIED mark) | room creation needs the click proof | V1 |

Planned views (405 slices 13 and 14, not counted): the framework player and the next-move card.

MCP prompts: lib/mcp/prompts.cjs registers 9 prompts (file-meeting :102, analyze-room :156, grade-venture :184, run-methodology :223, suggest-next :262, reason-section :287, bind-room :359, status :379, act :399). Whether the merged chat lists the prompts of a bridged local server is UNVERIFIED. They are not classed here. One code fact matters for file-meeting: the only caller of the date gate `requireValidAt` in lib/, scripts/ and bin/ is the `file-meeting` PROMPT (prompts.cjs:29, :126). No TOOL calls it.

## 8. Counts

| Group | Rows | FULL | PARTIAL | REFERENCE-ONLY | NOT-APPLICABLE |
|---|---|---|---|---|---|
| A. Router commands (room server) | 105 | 27 | 10 | 65 | 3 |
| B. Core standalone tools (room server) | 39 | 35 | 4 | 0 | 0 |
| C. Eureka tools (room server) | 25 | 2 | 23 | 0 | 0 |
| D. mindrian-brain shim | 6 | 0 | 0 | 0 | 6 |
| E. theo-context (planned) | 16 | 16 (reach UNVERIFIED) | 0 | 0 | 0 |
| F. MCP App views | 5 | 4 | 1 | 0 | 0 |
| Total | 196 | 84 | 38 | 65 | 9 |

Per server: room server 174 rows (groups A, B, C, F): FULL 68, PARTIAL 38, REFERENCE-ONLY 65, NOT-APPLICABLE 3. mindrian-brain 6 rows: NOT-APPLICABLE 6. theo-context 16 rows: FULL 16 (reach UNVERIFIED).

Router detail (group A): room_state 4 FULL, 1 REFERENCE-ONLY. room_content 8 FULL, 3 PARTIAL, 3 REFERENCE-ONLY, 1 NOT-APPLICABLE. room_graph 13 FULL. methodology 1 PARTIAL, 14 REFERENCE-ONLY. analysis 13 REFERENCE-ONLY. intelligence 2 PARTIAL, 10 REFERENCE-ONLY. meeting 1 PARTIAL, 2 REFERENCE-ONLY. export 7 REFERENCE-ONLY. orchestration 2 FULL, 3 PARTIAL, 15 REFERENCE-ONLY, 2 NOT-APPLICABLE.

Tool level: of the 9 router tools, 5 hold no FULL command at all (methodology, analysis, intelligence, meeting, export).

## 9. File-meeting: the two paths in detail

### 9.1 Where the method comes from

The PWS source at /home/jsagi/PWS-Book holds no chapter that defines a meeting filing method. A search of chapters/ for the method terms found no method text. The one hit is a stored copy of this plugin's own command (corpus/research/toolbox-all-inputs/ef597ed4cd1cd49e/file-meeting.md, heading "Step 3: Claimify Extraction (Five-Perspective Parallel Dispatch + Consolidation)"). So the steps of the meeting method are an engineering method of this plugin (Phase 150.8 and Phase 265, per references/meeting/filing-protocol.md:5-9), and the authority for their order is commands/file-meeting.md. No Theo lookup was run for this point (UNVERIFIED on the Theo side).

### 9.2 Terminal pipeline (commands/file-meeting.md)

| Step | What it does | Machinery | Line |
|---|---|---|---|
| Setup | reads 11 reference files and STATE.md, scans team profiles | Read | :60-76 |
| 0 | triage of open action items from room/action-items.md | prompt | :82-110 |
| 1 | transcript input: paste, file, audio, latest, join | scripts/transcribe-audio sends an audio file to an outside service (:146-148); a meeting-source MCP for `--latest` (:152) | :114-232 |
| 1c | meeting date and time, pre-fills the date gate | chrono through the date gate | :246-270 |
| 2 | speaker identification, roster table, new profiles | scripts/create-speaker-profile (bash, :316) | :273-330 |
| size probe | a 12,000-word threshold, told to the person | prompt | :331-356 |
| 3a | FIVE agents in one message, each with the full transcript and one lens | Agent tool, `subagent_type: meeting-perspective-extractor` (:406-407); agents/meeting-perspective-extractor.md (tools: Read only, :6-7) | :396-466 |
| 3a passes | Selection, Disambiguation, Decomposition, Typing inside each worker | LLM judgment; "There is NO CJS extractor" (:391) | :468-540 |
| 3a persist | one `chain_state` record per lens before the merge | `navigation.writeChainStateRecord` (:579-590) | :558-620 |
| 3b | merge on `segment_id`, reconcile types, cross-claim edges, contradictions, ONE `writeClaimNode` per claim (proposed), reasoning lines | `navigation.readChainState`, `navigation.writeEdge`, `navigation.writeClaimNode` | :624-726 |
| 4 | section mapping; ONE F.8 basket over all nuggets; rejection reasons | lib/hmi/shape-f8-renderer.cjs `renderShapeF8` (:69), AskUserQuestion, lib/workflow/f8-fanout-consumer.cjs `consumeF8Fanout` (:174); `MAX_TOGGLE_N` = 4, pages (shape-f8-renderer.cjs:40) | :730-802 |
| 4 date gate | no artifact write before `GATE_PASS` | lib/core/temporal/date-sync-gate.cjs `requireValidAt` (:198) through `node -e` | :812-843 |
| 4 file | one artifact per chosen nugget, wikilinks | Write; scripts/wikilink-file.cjs (:874) | :845-880 |
| 5 | meeting archive: transcript, speakers, summary, decisions, action items, metadata, filed-to stubs | Write; scripts/file-asset (:1052) | :884-1124 |
| 6 | cross-relationship and cross-meeting scan | LLM judgment | :1126-1188 |
| post | speaker research with an approval token | scripts/research-speaker (:1204-1211) | :1190-1216 |
| close | F.1 next-move selector | selector | :1230-1286 |

Key rule of the terminal path: every claim is written as proposed BEFORE the F.8 basket (:681-706). The basket decides which nuggets become filed artifacts (:770-791). The pipeline does not confirm a claim.

### 9.3 MCP path today (T:1753-1953)

- Default call: protocol text (references/meeting/filing-protocol.md, 12,279 bytes) plus STATE.md plus the transcript echo, marked "**filed: false**" (T:1895-1913).
- Claim call (`knowledge_type` and `claim_text`): one proposed claim and one single-select card with approve, reject, defer (T:1827-1838); the card subject is that one claim (T:1837).
- Fields that the claim call drops: `sourceSpeaker`, `conditions`, `counter_conditions`, `valid_from`, `valid_until`, `disambiguation`. The call passes only `knowledge_type`, `text`, `sessionId`, `sourceSegment` (T:1809-1814). The tool claim_write accepts all of them (claim.cjs:104-121).
- The whole transcript in `context` becomes the `sourceSegment` idempotency key of the claim (T:1813).
- No speaker step, no lens record, no merge, no basket, no date gate, no artifact, no archive.
- The protocol text says an MCP caller has no write path for cross-claim edges (filing-protocol.md:181-185). That sentence is stale: the tool graph_write accepts REFINES, ROOT_CAUSES and INSTANTIATES (edges.cjs:339-341).

### 9.4 Reuse targets that exist today

| Need | Existing code | Note |
|---|---|---|
| A multi-select approval card whose approve runs a server function | lib/mcp/approval-gate.cjs `mintApprovalGate` (:44; spec `multi`, `approving`, `resolve`) | research_run op basket uses it for a filing basket (research.cjs:436-439) |
| Claim write | `navigation.writeClaimNode` (lib/core/navigation.cjs:255) | proposed only |
| Per-lens durable record | `navigation.writeChainStateRecord` (lib/core/navigation/chain-state.cjs:233); kinds `task, draft, notes, judgment, gate_decision` (:78) | the CLI uses kind `notes` |
| Artifact write with index | `fileArtifact` and `indexFiledArtifact` (views.cjs:225, :500), exported under `_internal` (:635) | views.cjs requires tool-router for `safeResolveSection`, so tool-router must not require views.cjs at load time |
| Date gate | `requireValidAt` (date-sync-gate.cjs:198) | in process, no shell |
| Edge write | `navigation.writeEdge`; tool graph_write | exists |
| Server spawn of a script | lib/core/chain-step-dispatcher.cjs (argv array, no shell, containment checks, :263-309) | precedent for a bounded child process |
| Meeting intelligence | lib/core/meeting-ops.cjs `computeMeetingsIntel` (:19) | wraps a bash script through `execSync`; bash is not sure on Windows Desktop (GUESS) |
| Lens definitions | references/meeting/extraction-perspectives.md sections 1 to 5 (:42-140) | the server can serve one lens per call |

## 10. Risks that the inventory found (inputs to the design)

- RISK-1 (registered rooms, OR-11): the router write branches that use the read resolution (A5) do not pass through the write-room refusal: compute-state (T:1081), graph-index, graph-rebuild, reasoning-generate, reasoning-run, reasoning-frontmatter (T:1331), `recordStep` on every methodology and analysis call (T:1594, :1640), `initChain` on act (T:2057). Whether 405 slice 2 lists them among its 12 wrapper callers is not checked here (UNVERIFIED).
- RISK-2 (gate before a material write): file-opportunity, create-funding and update-funding-stage write with no gate card (section 2.2).
- RISK-3 (false success): the "Output filed" line on 28 commands (A3) and the "Swarm mode ... will execute" line (T:2096).
- RISK-4 (empty answer): the three causal commands return no reference (section 2.5).
- RISK-5 (Part 8 in the chat): theo-context is reached with no local guard (section 6); four tool names look able to take user text.
- RISK-6 (egress with no card): `intelligence research` runs a web fetch (T:885-894) with no approval card in the router branch. `runSourceLens` loads the room egress policy (lib/lens-engine/source-lens-driver.cjs:544) and uses the shared pre-egress audit (:16-17); it shows no card. Whether that policy is enough for the chat is a design question.
- RISK-7 (date gate): no tool calls `requireValidAt` (section 7).

## 11. Corrected facts after Goldfish round 1 (added 2026-11-27 by the resolve step; base ddecf218a)

Each fact was read in code on this branch. Sections 1 to 10 are not rewritten; where a line below differs from them, this section is right.

### 11.1 Line drift and counts

| Where | Was | Is (PROVEN) |
|---|---|---|
| A1, section 2.5 | the "No reference file found" note at T:835 | T:833 |
| section 2.9 act-swarm, RISK-3 | the "will execute" line at T:2096 | T:2098; the header "Autonomous Swarm Execution" is at T:2090 |
| section 2.4 | `recordStep` and `formatPipelineContext` at T:1594-1595 | T:1595-1596 (methodology); T:1642-1643 (analysis) |
| section 2.5 | find-bottlenecks at T:1668-1670 | T:1671-1673 |
| section 9.3 | the claim call at T:1809-1814 | T:1811-1816 |
| A5 | file-opportunity at T:1203 | T:1205 |
| A5 | file-meeting claim at T:1798 | T:1797 |
| section 1 | `brain_ask` at shim :236 | :235 (codebase reviewer; not re-read) |
| section 8 note | "37" D rows | the table of section 3 holds 32 D rows and 7 H rows |
| section 2.9 | the orchestration description is not listed as a false statement | T:2021 says act, act-chain and act-swarm "execute multi-step work with little supervision"; no step runs |

### 11.2 FULL rows that need bash on the host

| Row | Call | Line |
|---|---|---|
| room_state analyze | `execFileAsync('bash', [scripts/analyze-room, dir])` | lib/core/room-ops-async.cjs:69 |
| room_state compute-state | `execSync('bash "scripts/compute-state" ...')` | lib/core/state-ops.cjs:55 |
| orchestration rooms-open | `platform.spawnRoomRegistry` (bash and Python) | lib/core/room-open.cjs:165-175 |
| room_graph graph-rebuild | `rebuildGraph` (graph-ops.cjs:189) uses the SQLite path; the file-scan fallback `buildGraph` runs bash (graph-ops.cjs:113). Whether `rebuildGraph` reaches it is UNVERIFIED | lib/core/graph-ops.cjs |

Correction to section 2.3: "all 13 commands call a lib function in process" is not exact. These rows stay FULL with the condition "needs bash on the host". On Windows Desktop that can fail (GUESS). The class does not move until a live leg shows it.

### 11.3 The write-gate condition on the write rows of section 3

- claim_write (claim.cjs:85-93, :123), graph_write and memory_event (graph.cjs:232, :274), artifact_file (views.cjs:559), claim_verify (claim-verify.cjs:94) and question_set (question.cjs:130) refuse `write_path_disabled` unless the host is recognised.
- `isWritePathEnabled` (mcp-first-flag.cjs:131-140): true for the explicit flag `MINDRIAN_MCP_FIRST`, for Claude Code, and for a tier 0 host.
- Only the exact client name `claude-ai` maps to `claude-desktop` (surface-detect.cjs:154). Cowork is not listed (comment :150-152).
- The client name that the merged chat sends through the device bridge is UNVERIFIED. If it is not `claude-ai`, every one of these 6 rows refuses in the chat and its class is not FULL there.
- The router has no host gate: the claim pair of file-meeting (T:1790-1799) and the 3 room_content writes write without it.
- `resolveMcpWriteRoom` holds no `write_path_disabled` refusal (grep of lib/mcp/session-room.cjs: 0 matches of `write_path`).
- identity_write (identity.cjs:110-158) writes ~/.mindrian-user.md with no host gate, no room and no card. RISK-2 of section 10 omitted it.

### 11.4 RISK-1, complete list of router writes through a read resolution

RISK-1 and A5 were incomplete. The full list (lines PROVEN):
- room_state compute-state: T:1082. room_state resolves with `resolveMcpSessionRoom` (T:1066), so a session with no binding can write STATE.md into the active room of the registry.
- room_graph: graph-index T:1338; graph-rebuild T:1344; reasoning-generate T:1389; reasoning-run T:1402; reasoning-frontmatter `set` T:1424 and `merge` T:1427.
- room_content generate-personas with `{"mode":"preview"}`: T:1270; the write is persona-ops.cjs:494-501. The default route answer writes nothing.
- methodology `recordStep` T:1595; analysis `recordStep` T:1642. The file is .mindrian/pipeline-state.json (PS:118-121).
- orchestration `initChain`: T:2057, T:2075, T:2087 (each inside `try {} catch {}`).
- intelligence eureka-portfolio: `snapshotStore.markSeen` at T:510.
- `fireCascade` (T:937-945) runs `runCascade` after branches that are not writes: T:1156 (new-project, setup, update), T:1291 (invoke-persona), T:1912 (the file-meeting reference answer). `runCascade` can write a file (intelligence-cascade.cjs:162) and start a detached process (:489). What it does for an empty file path is UNVERIFIED.
- 405 slice 2 lists tool-router.cjs:115 among its 12 call sites. That covers only the 4 branches that already call `resolveWriteTargetOrRefusal`.

More honesty facts for RISK-3: PS:409 prints "Pipeline complete"; PS:416 prints `tool -> output_path` for files that no code writes; the methodology and orchestration descriptions are in tests/fixtures/267/wire-snapshot-zod3.json, wire-snapshot-zod4.json and tests/fixtures/384-s7-tools-list-golden.json; tests/test-270-tool-schema-budget.cjs:535-536 pins `toolCount: 76` and `totalDescBytes: 37764`. `recordStep` has 3 callers outside the router (chain-executor.cjs:1841, recovery/controller.cjs:952, bono/debate-composition.cjs:332); `formatPipelineContext` has none.

Claim node facts for section 9: the node id is `claim:<sessionId>:<hash of the segment key>` (typed-claim.cjs:114-122, :217-219), so 2 claims with one segment key in one session share one node, and the same key under a new session id gives a new node. `fileArtifact` writes one node of type `claim` per artifact (views.cjs:335-360) and creates a missing section folder (views.cjs:278).

### 11.5 Group G: commands with no MCP route (48 rows)

Method: commands/ holds 113 files. `ALL_TOOL_COMMANDS` (T:596) holds 66 names; a node run on this branch found 64 command files in it and 49 not in it. Of the 49, `eureka-portfolio` is a member of the `intelligence` enum (T:1691). So 48 command files have no route by their name: the 47 names of the coordinator list and `organize` (removed from the room_content enum; comment at T:354-362). Evidence mark for every row: D (frontmatter, and a grep of the body for scripts, agents, Python and web tools). No command body was read in full. `runs_without_theo` is "pending examination" for every methodology row.

| Command | Kind | Framework (frontmatter) | Machinery found by grep | Another MCP tool does the job |
|---|---|---|---|---|
| futures | methodology | Futures Wheel | lib/core/futures/orchestrator.cjs; shape F.2; Bash and an HSI bridge scan (coordinator) | none |
| mullins | methodology | Mullins Model; Macro Trends | no script, no agent | none |
| value-proposition | methodology | PWS Value Proposition | no script, no agent | none |
| diffusion | methodology | Adoption-Capacity Theory | scripts/research-planner.cjs; lib/core/intel-pipeline.cjs | research_run (research part) |
| discover | methodology | Jobs to Be Done (JTBD) | a web tool is named once | none |
| trending-to-absurd | methodology | Trending to the Absurd; S-Curve Analysis | agents (4 hits); lib/core/bono/cell-fanout.cjs | none |
| explore-opportunity | methodology | none | lib/core/chain-executor.cjs; lib/core/eureka/explore-chain.cjs; web | chain_resolve, chain_run |
| bono | methodology | Six Thinking Hats | lib/core/bono/*; web; scripts | room_content analyze-perspectives (fast look) |
| grade-grant | methodology | none | agents; reviewer governance | none |
| eureka | room operation | none | Python (7 hits); engine enable | intelligence eureka-run; research_run perspective eureka |
| funding | room operation | none | none | room_content list-funding, create-funding, update-funding-stage |
| ignite | room operation | none | scripts; 1 agent | room_list, room_create, room_startup |
| intel-pipeline | room operation | none | scripts (one bash) | research_run |
| memory | room operation | none | scripts/memory-command.cjs | context_assemble, memory_event |
| memory-cortex-reach | room operation | none | lib/core/sensors/sensor-memory-cortex.cjs | context_assemble |
| mos | room operation | none | lib/core/state-aware-router.cjs | suggest_next |
| mos-reason | room operation | The Pyramid Principle | agents (5 hits); scripts/compute-hsi.py | room_graph reasoning-generate, reasoning-get, reasoning-verify |
| rs-experts | room operation | Reverse Salient Analysis | scripts/rs-experts-command.cjs | rs_experts_find |
| rs-thesis | room operation | Reverse Salient Analysis | none | rs_thesis_read |
| rs-explain | room operation | Reverse Salient Analysis | lib/core/rs-nl-to-query.cjs | room_graph graph-query, graph_query, graph_reason |
| rs-fetch | room operation | Reverse Salient Analysis | scripts/rs-discovery-engine.cjs | research_run perspective rs (recall only) |
| show | room operation | none | lib/core/chain-executor.cjs | room-dashboard, room-wiki |
| qualify-opportunity | room operation | none | lib/core/eureka/qualify-opportunity.cjs (in process) | none |
| session-report | room operation | none | none (`allowed-tools: []`) | none needed |
| auto-explore | room operation | none | 3 scripts; 1 agent | none |
| deck | room operation | none | scripts/generate-deck.cjs, generate-presentation.cjs | none |
| diagnostics | room operation | none | being renamed to fingerprint | room_state analyze (part) |
| explain-decision | room operation | none | Bash(node); the turn trace of the hooks | none |
| jtbd | room operation | Jobs to Be Done (JTBD) | scripts/jtbd-command.cjs; lib/hmi/jtbd-state.cjs | none |
| skill | room operation | none | scripts/build-new-surface.cjs | none |
| vault | room operation | none | scripts; agents (3 hits) | none |
| agentshield, brain-derive, correct-reference-now, dial-memory-refresh, doctor, dogfood-flush, feynman-timeline-refresh, ingest-methodology, new-surface, operator, splash, stance | developer or maintenance | none | local install, local memory files, or state that only hooks read | none needed |
| heal, hmi-status, mva-brief, mva-report, organize | expired | none | each description starts with "[Deprecated]" | the redirect in the description |

Counts: methodology 9, room operation 22, developer or maintenance 12, expired 5. Phase 401 removes 6 expired commands (401-CONTEXT.md O5: hmi-status, organize, heal, visualize, mva-report, mva-brief); 5 of them are in this group, and `visualize` has a route (room_graph).

Example pair (owner question): `explore-futures` is a router command of `analysis` and is REFERENCE-ONLY in the chat; `futures` (commands/futures.md, framework "Futures Wheel") has no MCP route.

Outcomes per row: 405-MCP-PARITY-DESIGN.md section 6.5.

### 11.6 Facts for OR-30

- `framework_play` accepts `source: 'plugin_reference'` in the 405 design (405-DESIGN.md 3.12.3); the card then shows a source line. The tool does not exist in code on this branch.
- The reference answer of the methodology, analysis and intelligence routers is the text of the command or reference file (`buildContext`, T:825-836). It is the carrier of a method's own text in the chat.
- Two label wordings exist in the designs: "Steps relayed by the assistant from the MindrianOS reference" (405-DESIGN.md 3.12.3) and "From the plugin reference, not Theo." (404-DESIGN.md:189).
- The old refusal rule is pinned in .claude/includes/decisions.md rows 1, 5 and 8 and in CLAUDE.md :25 and :92. The list of candidate documents and tests is in 405-MCP-PARITY-DESIGN.md section 8.4.
- The folder command-exam/ did not exist when this section was written.
