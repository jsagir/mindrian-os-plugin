# EXAM-BATCH-2: commands 20 to 38 (diagnose to find-analogies)

Examiner: Elephant (EGM). Date: 2026-11-27. Repository: /home/jsagi/dev/MindrianOS-Plugin-405, branch work/405-desktop, version 2.0.0-beta.94 (`node lib/core/repo-version.cjs`).
Method: each command file was read in full. Each script, lib function, agent and reference that the file names was checked on disk. No Theo or Brain tool was called. No room was changed. No network call was made.

Short names used below:
- ROUTER = lib/mcp/tool-router.cjs
- "reference echo" = the router answer built by `buildContext` (ROUTER:825-838): room STATE.md text, a reference file, the focus text. `loadReference` (ROUTER:749-771) reads `references/methodology/<command>.md` first, then `commands/<command>.md`.
- Field 10 = "Runs without Theo" (owner ruling OR-30).
- Tool name fact: the Brain shim registers `brain_ask`, `brain_query`, `brain_schema`, `brain_search` (scripts/mindrian-brain-mcp-client.cjs:236, 315, 335, 349). In a plugin session the host names them `mcp__plugin_mos_mindrian-brain__*`. A command that names `mcp__mindrian-brain__*` uses a name that the plugin install does not register.

Three facts of the MCP path apply to many sections. They are stated once here.
- M1. The `methodology` tool says "Larry guides you through the selected framework and files results to your Data Room" (ROUTER:1570). The handler returns a reference echo only (ROUTER:1586). It files nothing.
- M2. The `methodology` and `analysis` handlers call `pipelineState.recordStep` (ROUTER:1597, 1639). This writes `.mindrian/pipeline-state.json` in the room with a `completed_at` time (lib/mcp/pipeline-state.cjs:180-184, 201) for a step that did not run. The room comes from `resolveToolRoomDir` (ROUTER:139), the read resolver, not from `resolveWriteTargetOrRefusal` (ROUTER:114). The write does not pass the registered-rooms refusal.
- M3. The answer then prints "**Output filed:** `methodology/<command>-output.md`" (lib/mcp/pipeline-state.cjs:398). No such file is written.

---

## 20. diagnose

1. Job: "See where your room is weakest and what to do next" (diagnose.md:4). Kind: methodology for a person.
2. Terminal path: optional Brain probe (:64); read references/methodology/diagnose.md and problem-types.md, voice-dna.md, `room/STATE.md` (:80-83); one question, silent classification, 3 to 5 ranked commands (:91-93); artifact from the reference template with the Write tool (:97); F.1 card (:101-114). Second mode issue-tree: the model writes branches, lib/core/issue-tree.cjs `build()` validates, edges go through `navigation.writeEdge` as proposed (:135-137).
3. Decision moments: declared `hitl_stages` F.0 and F.1 (:7-10). Body: one clarifying question, the F.1 next move, the issue-tree offer (F.1). MISMATCH: no F.0 moment exists in the body. `allowed-tools` (:30-34) has no AskUserQuestion, but :114 orders its use.
4. MCP route: `methodology` command `diagnose` (ROUTER:383). The chat gets the reference echo of references/methodology/diagnose.md. Deciding line: ROUTER:1586 `let response = buildContext(pluginRoot, roomDir, command, context);`.
5. Chat blockers: none for the classification (pure reasoning). The issue-tree needs `issue-tree.cjs` and `writeEdge`; no MCP tool calls them.
6. Honesty: M1, M2, M3. diagnose.md:114 promises a `CHOSE` edge. `CHOSE` is not in `ALLOWED_EDGE_TYPES` (lib/core/navigation/room-birth.cjs:52 states this); no code writes it.
7. Boundaries: Part 8: `brain_framework_chain` takes a problem type and framework names only (:69-72); generic. Part 9: issue-tree edges land proposed (:137). Rooms rule: the artifact uses the Write tool; no registry check.
8. Framework: "Problem Definition Transformation Framework". Ordered steps: YES, 5 phases (references/methodology/diagnose.md:56-84). PWS source: bundle/toolbox/adapters/problem-definition-transformation-framework/ (FEYNMAN.md heading "in plain words").
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (5 step cards, then a next-move card). Defects: diagnose.md:64 stale tool names (`mcp__mindrian-brain__brain_schema`; `get_neo4j_schema` is not a shim tool); :114 `CHOSE` edge; :30-34 missing AskUserQuestion; :83 `room/STATE.md` legacy path.
10. Runs without Theo: (a) Brain step at :64-74; on failure "skip this section entirely and proceed to Setup" (:64): continue. (b) Command file: NO. Reference file: YES. (c) Move the 5 phases behind one loader and add the label "from the plugin's own method text" when the Brain step is skipped.

## 21. diagnostics

1. Job: run four local metrics on the room (diagnostics.md:4). Kind: intelligence (frontmatter says `kind: methodology`, :24).
2. Terminal path: print the rename note (:65-69); `bash scripts/resolve-room` (:91); `node scripts/diagnostics-command.cjs ROOM_DIR` (:111), which runs 4 Python scripts with `python3` (scripts/diagnostics-command.cjs:109) and needs `.mindrian/whitespace-embeddings.json` (:171); writes JSON files in `.mindrian/`; prints a Shape E table.
3. Decision moments: declared F.1 (:7). Body: none; a footer of 3 commands (:159-163). MISMATCH (report only, no card).
4. MCP route: no MCP route.
5. Chat blockers: bash, Python 3, a prior `/mos:whitespace map` run (embeddings).
6. Honesty: :65 says "/mos:diagnostics is being renamed to /mos:fingerprint in v1.14.0 ... use /mos:fingerprint going forward". commands/fingerprint.md does not exist and the version is 2.0.0-beta.94. :197 "Desktop: Larry narrates" gives numbers that the chat cannot compute.
7. Boundaries: Part 8: local only (:204). Part 9: no claim. Rooms rule: the script writes `.mindrian/*.json` in the path it is given; no registry check.
8. Framework: "HSI Semantic Surprise Analysis Assistant" (:25). Not a method with steps. PWS source: bundle/toolbox/adapters/hsi-semantic-surprise-analysis-assistant/.
9. Verdict: NO ROUTE. Outcome: pointer with the technical blocker (Python engine and embeddings; run in Claude Code). Defects: :65-67 dead rename target; :24 wrong kind; :197-198 surface claims.
10. Runs without Theo: (a) no Brain or Theo call. (b) n/a. (c) nothing.

## 22. dial-memory-refresh

1. Job: "Refresh the human-readable Dial Memory section rendered from the graph" (dial-memory-refresh.md:3). Kind: developer or maintenance.
2. Terminal path: `node scripts/dial-memory-refresh-command.cjs $ARGUMENTS` (:94). The script resolves the registry active room (scripts/dial-memory-refresh-command.cjs:107), reads room.db through navigation.cjs, and rewrites the sentinel block of each section memory file.
3. Decision moments: declared F.0 "approve or defer" (:6-7). Body: none. The script runs at once. MISMATCH.
4. MCP route: no MCP route.
5. Chat blockers: bash. No session-start hook runs in the chat, so the automatic refresh also does not run there.
6. Honesty: :115 "Desktop: the same slash command runs when the plugin is connected" is false for the Desktop chat.
7. Boundaries: Part 8 local only (:88). Part 9: no claim. Rooms rule: writes in the registry active room, not in a session-bound room.
8. Framework: none (`frameworks: []`).
9. Verdict: NOT FOR CHAT. Reason: maintenance refresh with no person decision; GUESS: the server close-out in `stop_gate_check` is the right home. Defects: :6 false shape; :115 surface claim; no `name:` key.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 23. diffusion

1. Job: "Judge whether your technology will spread, who moves first, and how long the first-mover window stays open" (diffusion.md:4). Kind: methodology for a person.
2. Terminal path: pull framework context from the Brain (:91); 6 steps: innovation package, demonstration point, FI and OC coding, actor capacity, fit and path, system forecast (:98-128); offer `/mos:intel-pipeline` with the actor roster (:108-117); file under `room/**/timing/` with the Write tool (:138); optional research plan: `node scripts/research-planner.cjs pending` and `plan` with a question set in a scratch folder (:147-161); hand off to `/mos:research --plan <run_id>` (:164).
3. Decision moments: declared F.9 (:7). Body: the intel-pipeline F.1 fan approval (:111-113), the F.5 gate there (:115), the research offer (:144), the plan card (:163), the closing Decision Gate (:138). MISMATCH: 4 moments are not in the declaration.
4. MCP route: no MCP route (`diffusion` is in no router list, ROUTER:380-401). The plan part has one: `research_run` op `plan` (:165).
5. Chat blockers: none for the 6 steps. intel-pipeline needs the terminal. Deep research runs in Claude Code (:165).
6. Honesty: :91 "Local-Only mode still works" is not backed by a local method text; the local projection holds names and edges (data/brain-orchestration-projection.json), GUESS: not the scoring rules.
7. Boundaries: Part 8 stated (:123-125, :134): only actor handles go to the web; scores stay local. Part 9: evidence claims born proposed (:114). Rooms rule: Write tool.
8. Framework: "Adoption-Capacity Theory". Ordered steps: YES, 6. PWS source: corpus/research/toolbox-all-inputs/1837947960d9af99/adoption-capacity-theory.md (heading "adoption-capacity theory").
9. Verdict: NO ROUTE. Outcome: recipe path (6 step cards; the research plan through `research_run` op `plan`). Defects: :7 shape; no reference file for the method.
10. Runs without Theo: (a) :91; on failure "fall back to the local orchestration projection and the framework's local registry entry": continue. (b) PARTLY: the 6 steps and their order are present; the FI and OC rating scales, the rule that picks one of the 5 response paths, and the time-band rule are missing. (c) Add a reference file with those rules and print the own-text label when the Brain pull fails.

## 24. discover

1. Job: "Run a Larry-led six-movement discovery conversation that lands a scaffolded Data Room plus a Discovery Brief" (discover.md:4). Kind: methodology for a person.
2. Terminal path: read skills/client-discovery-interview/SKILL.md and question-bank.md (:53); mode detection on `$ROOMS_HOME/.rooms/registry.json` (:80-85); 6 movements, one question at a time, an F.1 card between movements (:91-127); synthesis: brief from templates/discovery/discovery-brief-template.md, sections from discovery-scaffold.json, personas, all through `navigation.fileEvidenceWithReadback` (:170-174); FEYNMAN.md through lib/core/folder-memory.cjs (:182); deck on request through the `mos-deck-engine` skill (:186); route to `/mos:ignite --from-brief` (:208-214).
3. Decision moments: declared F.1 (:7). Body: F.1 at each movement change, after synthesis, and for the deck (:149); the room choice in WARM mode (:84). Match in shape; many moments.
4. MCP route: no MCP route.
5. Chat blockers: `node` calls for filing (:176), skill dispatch, `/mos:ignite`. The conversation needs nothing.
6. Honesty: :69-71 says Desktop and Cowork file a scaffolded room; no chat path does this. :151 promises a `CHOSE` edge (not an allowed edge type).
7. Boundaries: Part 8 stated (:204): only the framework name crosses. Part 9: guesses are `review_status: proposed` (:173). Rooms rule: `fileEvidenceWithReadback`; room birth goes to `/mos:ignite`.
8. Framework: "Jobs to Be Done (JTBD)". Ordered steps: YES, 6 movements (order may adapt, :91). PWS source: bundle/toolbox (folder jobs-to-be-done-jtbd) and corpus/lectures/larry-lectures-full-1.0.md heading "Jobs To Be Done". GUESS: the six-movement interview and the Hooked loop are not PWS-originated.
9. Verdict: NO ROUTE. Outcome: recipe path (6 movement cards; brief filed with `artifact_file`; guesses with `claim_write`; room birth with `room_create`). Defects: :30 `WebFetch` allowed while :43 and :204 say discovery never reaches the web; :151 `CHOSE`; no `produces:` key; no script named for the filing step (:176 gives an idiom only).
10. Runs without Theo: (a) no direct Brain call; the Brain only sets the RECOMMENDED mark; Mode B "Still run the full conversation and file everything LOCALLY" (:85): continue. (b) YES (movements in the file, questions in the skill). (c) Add the own-text label in Mode B; today Mode B only removes the mark.

## 25. doctor

1. Job: "Diagnose and optionally repair an off-feeling install" (doctor.md:4). Kind: developer or maintenance.
2. Terminal path: parse flags (:126-165); `node scripts/doctor.cjs $ARGUMENTS` (:170); the script walks data/doctor-modules.json and prints one row per check; `--fix` runs module fixes; `--clean-doubled-rooms=<digest>` deletes folders only after an F.0 card (:147-153).
3. Decision moments: declared F.0 (:9). Body: F.0 for the doubled-folder delete (:150) and an F.1 next-move selector when drift exists (:13, example :236-240). MISMATCH: F.1 is not declared.
4. MCP route: no MCP route. `status_read` reports the capability floor only.
5. Chat blockers: bash, local install files, child test runners, network probes (`--brain-smoke`).
6. Honesty: none found in the file. The example shows version 1.12.0 (:226), stale.
7. Boundaries: Part 8: `--icm-walk` and `--bind-check` are local (:145, :139). Part 9: no claim. Rooms rule: `--fix` writes sentinels and ROOM.md in registered rooms.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Reason: it repairs the local install with shell commands; the chat has no shell. Defects: :176 fallback path `~/.claude/plugins/mindrian-os/scripts/doctor.cjs`, a folder that :90 says no longer exists; :9 against :13 shape.
10. Runs without Theo: (a) only `--brain-smoke` probes Theo; it reports and exits 0 (:181). (b) n/a. (c) nothing.

## 26. dogfood-flush

1. Job: "Manually flush captured plugin edits into the mindrian dataroom" (dogfood-flush.md:4). Kind: developer or maintenance (admin).
2. Terminal path: the UserPromptSubmit hook scripts/admin-command-gate.cjs blocks a non-admin (:58-63); `node scripts/dogfood-emit.cjs` then `node scripts/dogfood-derive.cjs` (:107-108); memory events through `navigation.logMemoryEvent`; STATE.md sentinel block rewritten in `~/MindrianRooms/mindrian/`.
3. Decision moments: declared F.0 (:7). Body: none. MISMATCH.
4. MCP route: no MCP route.
5. Chat blockers: a hook (the admin gate), bash, one fixed room path.
6. Honesty: :128 "Desktop: the same slash command runs when the plugin is connected" is false for the chat. In the chat no hook runs, so the admin gate would not exist there.
7. Boundaries: Part 8 none. Part 9: memory events through navigation.cjs (:95). Rooms rule: fixed path, no registry check.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Reason: maintainer tool for one room; its only access control is a hook. Defects: :7 false shape; :128 surface claim; no `name:` key.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 27. dominant-designs

1. Job: "Identify the dominant designs in your market" (dominant-designs.md:4). Kind: methodology for a person.
2. Terminal path: read references/methodology/dominant-designs.md, voice-dna.md, `room/STATE.md` (:81-83); ask quick pass or deep dive (:87). Deep dive research mode: `node scripts/dominant-design-research.cjs compose-queries` (:110); query card (:117); Agent tool, `subagent_type: dominant-design-researcher`, at most 4 lanes (:137), one `tavily-search` per query (:139); `theo-structure` in the same turn (:144); `validate-lane` (:154); six phases with row ids; `file-pack` after a yes (:166) writes lane artifacts under `<room>/competitive-analysis/dominant-designs/` through `fileEvidenceWithReadback`; then the analysis artifact (:171).
3. Decision moments: declared F.1 (:7). Body: quick or deep (:87); research mode offer (:97); query gate with edit and drop (:117-120); filing yes (:163, :182). MISMATCH: 4 moments, 1 declared.
4. MCP route: `analysis` command `dominant-designs` (ROUTER:393). Reference echo. Deciding line: ROUTER:1665-1667 (`buildContext` for every command except find-bottlenecks).
5. Chat blockers: agent fan-out, bash composer and validator, Tavily fetch. The six phases need none.
6. Honesty: M2, M3. The file is honest on surfaces (:194).
7. Boundaries: Part 8: only "Dominant Design" goes to Theo (:147); composer audits queries (:113-115). Part 9: sourced rows only; filing after a yes. Rooms rule: `file-pack --room <dir>`; analysis artifact by Write tool.
8. Frameworks: "Dominant Design", "Era of Ferment Analysis". Ordered steps: YES, 6 phases (reference :55-104). PWS source: corpus/lectures/larry-lectures-full-1.0.md headings "Dominant Designs: When Standards Emerge" (:876) and "The Era of Ferment" (:892).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path for the six phases; research mode stays a pointer (agents and Tavily). Defects: :7 shape; :83 legacy path.
10. Runs without Theo: (a) `theo-structure` (:144); on failure the JSON says the structure came from the reference and why (:147, :159): continue with a stated reason. (b) Command file: NO. Reference: YES. (c) The label exists as `structure_source_reason` in research mode; add the same label to the quick pass and the no-web deep dive.

## 28. eureka-portfolio

1. Job: "Rank the linked ideas in your room with measured numbers and see what moved since the last run" (eureka-portfolio.md:4). Kind: intelligence.
2. Terminal path: `bash scripts/resolve-room` (:89); `node scripts/eureka-portfolio.cjs run --room ROOM_DIR` (:109); render by status ok, degraded or error (:116-182); `seen --id` after display (:189); card with the top 3 pairs (:196). `show` re-reads the stored run (:210). Writes only `.mindrian/eureka-portfolio/` (:70).
3. Decision moments: declared F.8 (:9). Body: one single-pick card plus Stop (:196). MISMATCH in kind: F.8 is a multi-select basket; the body picks one.
4. MCP route: `intelligence` command `eureka-portfolio` (ROUTER:420, 1709-1712). Deciding line: ROUTER:1710 `return textResponse(eurekaPortfolioView(roomDir, context)`: a real read of the stored run; no new run.
5. Chat blockers for `run`: bash, the local embedding stack (about 380 MB, :228), a long job.
6. Honesty: good. The MCP view says where to refresh (ROUTER:442) and marks a stub run (ROUTER:441).
7. Boundaries: Part 8: nothing leaves the machine (:71). Part 9: no claim; graph unchanged. Rooms rule: MCP view writes the seen marker (ROUTER:509) in the room from `resolveToolRoomDir`; no write refusal check.
8. Framework: null.
9. Verdict: PARTIAL (read works, run does not). Outcome: pointer with the technical blocker for a new run (local measuring tool); keep the read. Defects: :9 shape; seen-marker write without the write resolver (ROUTER:509).
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 29. eureka

1. Job: "Rank cross-domain opportunity pairs and surface the weak-signal tail" (eureka.md:4). Kind: intelligence or research.
2. Terminal path, `run`: resolve-room; `research-planner.cjs eureka-recall` (:124); `eureka-judge --judge none` (:132); F.6 plan card then `review approve` (:139-142); `status`, F.0 search card (:149-158); `run-quick` (:162); prose from the evidence card; `basket`, F.8 card, `file-run` (:176-185). `screen`: MCP tools `eureka_capability_start`, `gate_answer`, job status and result (:199-204). `enable`: `node lib/core/eureka/eureka-enable.cjs` (:218). `enable engine`: `eureka-engine-enable.cjs` with `--check`, `--path`, `--sync`, `--setup` behind F.0 cards (:239-290).
3. Decision moments: declared 5 stages: F.6, F.6, F.0, F.0, F.8 (:9-24). Body: the same, plus the forget confirm (:206). Match.
4. MCP route: `research_run` ops `perspective_recall`, `perspective_judge`, `run_quick`, `basket`, `file` with `gate_answer` (lib/mcp/tools/research.cjs:769-771 keep the old op names). `intelligence eureka-run` answers a pointer only (ROUTER:1702-1704). The screen uses the same MCP tools on every surface (:383).
5. Chat blockers: `enable` and `enable engine` need a shell, `uv`, network to package hosts, a model download. The quick run needs none of these.
6. Honesty: good. It states what is written and what leaves (:103-108).
7. Boundaries: Part 8: only approved queries leave; no room text in argv (:105). Part 9: pairs file as proposed after an F.8 yes (:104, :187). Rooms rule: planner with `--room`; MCP path through `research_run` for the bound room.
8. Framework: null.
9. Verdict: PARTIAL (run and screen have real MCP work; setup does not). Outcome: real work on the existing tool `research_run` (already present); setup stays a pointer. Defects: none of weight; the connector `sub_mode: eureka-portfolio` (:49) names the other command and can confuse a reader.
10. Runs without Theo: (a) none; recall is local (:89). (b) n/a. (c) nothing.

## 30. explain-decision

1. Job: "See why Larry recommended what he recommended" (explain-decision.md:3). Kind: developer or maintenance (audit view).
2. Terminal path: `node scripts/explain-decision-command.cjs $ARGUMENTS` (:109). It reads `.mindrian/decision-traces/*.json` of the registry active room (script :57, :128-131). The UserPromptSubmit hook scripts/intent-classifier.cjs writes those traces (hooks/hooks.json:356).
3. Decision moments: declared F.1 (:7). Body: none; a read-only print. MISMATCH.
4. MCP route: no MCP route.
5. Chat blockers: a hook writes the data; no hook runs in the chat, so a chat turn has no trace. Bash for the reader.
6. Honesty: :144 "Desktop: the same slash command runs" is false for the chat.
7. Boundaries: Part 8: local read only (:102). Part 9: none. Rooms rule: read only.
8. Framework: null.
9. Verdict: NO ROUTE. Outcome: pointer with the technical blocker (the trace is written by a hook; chat turns leave no trace). `reach_candidates` already shows the live candidate set in the chat. Defects: :7 shape; :144 surface claim; no `name:` key.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 31. explore-domains

1. Job: "Get the 5-lens decomposition of your problem domain" (explore-domains.md:4). Kind: methodology for a person.
2. Terminal path: read references/methodology/explore-domains.md, voice-dna.md, `room/STATE.md` (:69-71); ask quick pass or deep dive (:75); follow the phases; artifact from the template; ask "File this to problem-definition?" (:84); Write tool.
3. Decision moments: declared F.8 (:7). Body: quick or deep (:75), file yes or no (:84), next-method offer (:87). MISMATCH: no multi-select basket in the body.
4. MCP route: `methodology` command `explore-domains` (ROUTER:383). Reference echo (ROUTER:1586).
5. Chat blockers: none.
6. Honesty: M1, M2, M3. :4 says "5-lens" but the reference holds 5 phases with IKA scoring, not 5 lenses (reference :34-76).
7. Boundaries: Part 8: no Brain call. Part 9: no claim node; a plain artifact. Rooms rule: Write tool.
8. Framework: "Domain Selection". Ordered steps: YES, 5 phases. PWS source: corpus/ai-derived/ai-materials/nested-hierarchies/complete-innovation-workbook.md heading "PHASE 1: DOMAIN SELECTION AND FOUNDATION"; bundle/toolbox (command-explore-domains).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (5 step cards; file with `artifact_file`). Defects: :7 shape; :71 legacy path; :4 wording.
10. Runs without Theo: (a) none. (b) Command file: NO. Reference: YES. (c) Nothing for Theo; the recipe must carry the reference phases.

## 32. explore-futures

1. Job: "Branch into future scenarios from where you stand today" (explore-futures.md:4). Kind: methodology for a person.
2. Terminal path: read references/methodology/explore-futures.md, voice-dna.md, `room/STATE.md` (:60-62); quick or deep (:66); 6 phases; artifact; ask "File this to market-analysis?" (:73); Write tool.
3. Decision moments: declared stages F.2 and F.9 (:7-13). Body: quick or deep, file yes or no. MISMATCH: no dependency-path or ordered-walk card in the body. `allowed-tools` (:35-39) has no AskUserQuestion.
4. MCP route: `analysis` command `explore-futures` (ROUTER:392). Reference echo (ROUTER:1665-1667).
5. Chat blockers: none.
6. Honesty: M2, M3. :76 always points to `/mos:research` whatever was found.
7. Boundaries: Part 8 none. Part 9 none. Rooms rule: Write tool. `produces: room/**/futures/*` (:32) against "File this to market-analysis" (:73).
8. Framework: "Scenario Planning" (the body calls it "Futures Exploration", :56). Ordered steps: YES, 6 phases (reference :34-82). PWS source: bundle/toolbox (scenario-planning); corpus/notion-export/user-experience-and-trend-arc/appendix-1-comprehensive-guide-to-scenario-planning... heading "Overview of Scenario Planning".
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (6 step cards). Defects: :7-13 shapes; :35-39 missing AskUserQuestion; :62 legacy path.
10. Runs without Theo: (a) none. (b) Command file: NO. Reference: YES. (c) Nothing for Theo.

## 33. explore-opportunity

1. Job: "Turn a qualified opportunity into a deep-researched, Minto-shaped, evidence-backed analysis" (explore-opportunity.md:4). Kind: intelligence or research.
2. Terminal path as written: `lib/core/eureka/explore-chain.cjs::exploreOpportunity(roomDir, opportunityNodeId, opts)` (:76); 4 legs (:82-85); probe first, then 3 legs in an in-process `Promise.all` (:93-107); the filing step halts at a gate; on approve: research corpus artifact, Minto artifact, edges, stage advance, extraction (:132-144). FACT: the file names no script and no command line. No file under scripts/, bin/ or lib/mcp/ calls `exploreOpportunity` (grep). The function refuses without a caller-made `onStep` callback (explore-chain.cjs:565-566).
3. Decision moments: declared F.1 (:9). Body: the filing gate with approve verbs (:130), the engine-absent offer (:157). MISMATCH: approve gate (F.0 kind) and an offer, not one F.1.
4. MCP route: no MCP route.
5. Chat blockers: a host that builds `onStep`; web fetch (WebSearch, WebFetch in `allowed-tools`, :31-32); a long job.
6. Honesty: the file describes a working chain ("The chain composes through the SHIPPED machinery only", :72), but ships no entry point. A person who runs the command depends on code that the model writes at run time.
7. Boundaries: Part 8: generic handles only (:82, :178). Part 9: entities land proposed; filing waits for the approve verb (:121, :180). Rooms rule: writes through navigation.cjs (:179).
8. Frameworks: none in frontmatter; the legs resolve Hypothesis-Driven Problem Solving, Adoption-Capacity Theory, Four Lenses of Innovation, JTBD. Recipe: an ordered chain of 4 methods plus filing. PWS source: bundle/toolbox/methods/hypothesis-driven-problem-solving/.
9. Verdict: NO ROUTE. Outcome: pointer with the technical blocker, after the terminal entry point exists (a script that supplies `onStep` and the gate). Defects: :72-76 no invocation; no `kind:` and no `frameworks:` keys; :9 shape.
10. Runs without Theo: (a) none stated; legs resolve from the local registry (:73). (b) n/a (it chains other methods). (c) nothing.

## 34. explore-trends

1. Job: "Surface the macro trends your venture is riding" (explore-trends.md:4); the body runs "Trending to the Absurd" (:65). Kind: methodology for a person.
2. Terminal path: read references/methodology/explore-trends.md, voice-dna.md, `room/STATE.md` (:69-71); quick or deep (:75); 5 phases; artifact; ask "File this to market-analysis?" (:84); Write tool.
3. Decision moments: declared F.3 depth budget (:7). Body: quick or deep, file yes or no. PARTIAL MATCH: "quick or deep" is a depth choice; no F.3 card is drawn.
4. MCP route: `analysis` command `explore-trends` (ROUTER:392). Reference echo.
5. Chat blockers: none.
6. Honesty: M2, M3. :4 (macro trends you ride) and :3 (push trends to extremes) describe two different jobs.
7. Boundaries: Part 8 none. Part 9 none. Rooms rule: Write tool.
8. Framework: declared "S-Curve Analysis" (:25); the method run is Trending to the Absurd. Ordered steps: YES, 5 phases (reference :37-67). PWS source: corpus/larry-course-decks-2026-11-25/s-03-undefined/deck.md headings "METHOD 1: TRENDING TO THE ABSURD" and "The Process for Using Trending to the Absurd"; bundle/toolbox (trending-to-the-absurd).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (5 step cards). Defects: :25 framework name does not match the method; :4 job text; :71 legacy path.
10. Runs without Theo: (a) none. (b) Command file: NO. Reference: YES. (c) Fix the framework name so that a Theo answer, when present, serves the same method as the own text.

## 35. export

1. Job: package a room view as a self-contained page (export.md:15-17). Kind: export or view.
2. Terminal path: pick the type (:48-62). hub: `node scripts/generate-hub.cjs ./room` (:72), output `room/exports/hub.html`. dashboard: `bash scripts/generate-standalone ./room` (:88). PDF types: `python3 scripts/render-pdf {type} --room room/` (:103); the script imports weasyprint, jinja2, markdown2 (scripts/render-pdf:20-24).
3. Decision moments: declared F.1 "confirm the export scope" (:10-11). Body: none; no argument means hub at once (:66). MISMATCH.
4. MCP route: `export` command `export` (ROUTER:529). Deciding line: ROUTER:1984 `noWriteBanner('Nothing is rendered here; run /mos:${command} on the CLI ...')`. Reference text only, and honest.
5. Chat blockers: bash; Python with weasyprint for PDF. The hub generator is plain Node and could run in the MCP server process.
6. Honesty: three texts disagree: "De Stijl HTML" (:3), "investor-ready PDF or Obsidian vault" (:4), "professional PDF document" (:46). No step makes an Obsidian vault. :126 says the PDF "opens automatically" (not checked).
7. Boundaries: Part 8 none. Part 9 none. Rooms rule: none; every path is the legacy `./room` or `room/` (:68, :72, :84, :98, :103).
8. Framework: none.
9. Verdict: REFERENCE-ONLY. Outcome: real work on the existing MCP tool `export`: for command `export` call the hub generator (scripts/generate-hub.cjs main, :2478-2522) on the bound room and return the file path; no new tool. Defects: :68-103 no `resolve-room`; a person with a registered room under `~/MindrianRooms` is told "You don't have a Data Room yet" (:99); :3, :4, :46 conflict; :10 shape.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 36. feynman-timeline-refresh

1. Job: "Refresh the human-readable Timeline section in FEYNMAN.md" (feynman-timeline-refresh.md:3). Kind: developer or maintenance.
2. Terminal path: `node scripts/feynman-timeline-refresh-command.cjs $ARGUMENTS` (:83); wraps lib/core/feynman/timeline-runner.cjs; reads room.db through navigation.cjs; rewrites the sentinel block of each FEYNMAN.md.
3. Decision moments: declared F.0 (:6). Body: none. MISMATCH.
4. MCP route: no MCP route.
5. Chat blockers: bash; the automatic path is a session-start cascade (a hook).
6. Honesty: :104 "Desktop: the same slash command runs" is false for the chat.
7. Boundaries: Part 8 local (:75). Part 9: renders the memory_event log; no claim. Rooms rule: registry active room.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Reason: maintenance refresh with no person decision. Defects: :6 false shape; :104 surface claim; no `name:` key.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 37. file-meeting

1. Job: "Turn a meeting recording into structured room intelligence" (file-meeting.md:4). Kind: room operation.
2. Terminal path: read 11 references (:64-74); Step 0 triage (:88); Step 1 input: paste, `--file`, `--audio` through `bash scripts/transcribe-audio` (audio goes to Modulate, :146-148), `--latest` through a meeting MCP (:158-203); date question (:248); Step 2 speakers, `bash scripts/create-speaker-profile` (:316); Step 3a: 5 agents in one message, `subagent_type: meeting-perspective-extractor` (:406-407); `navigation.writeChainStateRecord` per perspective (:579); Step 3b: merge, `writeEdge` (:659), `writeClaimNode` per claim, born proposed (:681-702); Step 4: `renderShapeF8`, AskUserQuestion, `consumeF8Fanout` (:770-777); date gate `requireValidAt` (:828); artifacts by Write tool at `room/{section}/YYYY-MM-DD-{slug}.md` (:849); Step 5 archive under `room/meetings/<id>/` (:904-1110); Step 6 cross scan; speaker web research after a yes (:1204-1211); F.1 next move (:1245).
3. Decision moments: declared F.8 only (:8). Body: 13 moments: triage (:102), metadata (:242), date (:248), speakers (:309), long-transcript offer (:338), F.8 basket (:774), rejection reasons (:798), action item done (:808), date gate F.1 (:834), name (:891), search approval (:1205), profile update (:1210), F.1 next move (:1251). MISMATCH.
4. MCP route: `meeting` command `file-meeting` (ROUTER:524, 1773). With `knowledge_type` and `claim_text`: one proposed claim plus a gate (ROUTER:1789-1892). Without: "## File Meeting (reference only, nothing written)" (ROUTER:1896-1897). Also the MCP prompt `file-meeting` (lib/mcp/prompts.cjs:102). Part of the work: one claim per call; no artifacts, no archive, no speakers.
5. Chat blockers: 5-agent fan-out; bash scripts; node lib calls; audio upload; meeting MCP servers; file output of the archive.
6. Honesty: :786 "Nothing files until the navigator confirms", but 5 chain_state records (:579) and every claim (:681) are in room.db before the card. The MCP prompt says Larry "files artifacts" (prompts.cjs:105) and names no filing tool. The router path is honest.
7. Boundaries: Part 8: no Brain call; transcript stays local (:538-540). Speaker research sends a name and project words to the web after a yes (:1205). Part 9: claims proposed; `confirmNode` needs a non-agent user (:789-791). Rooms rule: the router path uses `resolveWriteTargetOrRefusal` (ROUTER:1794); the terminal path writes to legacy `room/` with the Write tool.
8. Framework: null. The 6-step pipeline is a recipe by nature. PWS source: not a PWS method (GUESS: plugin-originated).
9. Verdict: PARTIAL. Outcome: real work on the existing MCP tool `meeting`: accept a claim list in one call, write each with `writeClaimNode` (lib/core/navigation/typed-claim.cjs), draw one multi-select F.8 card through gate-render.cjs, file confirmed artifacts through the `artifact_file` path; one host extraction pass replaces the 5 agents, with the lower recall stated. Defects: :828 `require('./lib/...')` relative to the working folder; :1250 `require('lib/hmi/selector-dispatcher.cjs')` cannot resolve; :579, :681, :771-776 lib calls with no script wrapper; :849 flat path against the nested-folder rule and against `filing: fileEvidenceWithReadback` (:48); :10 `argument-hint` (`--paste`, `<file>`) differs from the body flags (`--file`, `--audio`, `--join`); :75-76, :88, :904 legacy `room/`; :231, :1147 stale version text; :98, :291, :304 a real person name in examples.
10. Runs without Theo: (a) none. (b) YES (complete steps in the file and its references). (c) nothing for Theo.

## 38. find-analogies

1. Job: match the structure of a problem against solutions from other fields (find-analogies.md:11). Kind: methodology for a person with a research mode.
2. Terminal path: check `room/` (:106); read `room/STATE.md` (:120); decomposition with sapphire-encoding.md and triz-principles.md (:130-136); default: 3 to 5 analogies by reasoning (:153). `--brain`: `brain_analogy_search` Cypher and `brain_search_semantic` (:169-184). `--external`: pattern file in the room, `node scripts/analogy-fitness-report.cjs compose-queries` (:204), approval card (:211), Agent tool `subagent_type: analogy-query-fetcher` per query (:226), merge, `score` (:272, :305), matrix (:322). Plan-run route: `research-planner.cjs perspective-recall --perspective analogies`, F.6, `run-quick`, F.8 `basket`, `file-run` (:350-394). F.1 close (:412). Write-back by `graph-refine-loop` dry run (:419).
3. Decision moments: declared F.8 (:7). Body: web approval (:211), F.6 (:365), F.0 re-ask (:379), F.8 (:391), F.1 (:412), write-back confirm (:419). MISMATCH: 6 moments, 1 declared.
4. MCP route: `methodology` command `find-analogies` (ROUTER:384). No references/methodology/find-analogies.md exists, so the chat gets the whole CLI command file (ROUTER:754-755), with bash and agent steps that it cannot run. Real work exists elsewhere: `research_run` op `perspective_recall` with perspective `analogies`.
5. Chat blockers: agent fan-out, bash, the local encoder for measured fitness, Tavily.
6. Honesty: :4 "from 1,427 methodology embeddings": the default mode is model reasoning (:90, :153); no step reads 1,427 embeddings. M1, M2, M3. The file is honest on fitness numbers (:161, :310).
7. Boundaries: Part 8 RISK: :184 sends "the abstract function description" to Brain search; that text is derived from the venture and is longer than a name; safety depends on the shim guard. External queries pass the composer (:207). Part 9: write-back is a dry run until confirmed (:419). Rooms rule: the pattern file is written in the room before any approval (:201); planner with `--room`.
8. Frameworks: "Four Lenses of Innovation", "TRIZ / Genrich Altshuller Innovation Algorithm". Ordered steps: YES. PWS source: corpus/notion-export/reference-library/the-four-lenses-of-innovation.md; corpus/larry-course-decks-2026-11-25/s-04-illdefined/deck.md heading "INTENSIVE SEARCHING: THE FOUR LENSES OF INNOVATION". GUESS: SAPPhIRE and TRIZ are not PWS-originated.
9. Verdict: REFERENCE-ONLY. Outcome: recipe path for the default mode (decompose card, candidates card with band words, next move); the literature route on `research_run` perspective `analogies`. Defects: :44-47 stale tool names (`mcp__mindrian-brain__read_neo4j_cypher` is no shim tool; `mcp__tavily__tavily-search` depends on a user server); :106-113 legacy `room/` check stops a person with a registered room; :350 `ROOM_DIR` is never resolved in this file; :167-169 reads two patterns and runs a third; :404 "fitness > 0.6" has no source field; :437 files to `room/competitive-analysis/` against `produces` (:27); :7 shape.
10. Runs without Theo: (a) `--brain` only (:163-186); the file states no behaviour for a failed call. Default mode makes no call. (b) YES for the default mode (steps in the file; SAPPhIRE and TRIZ in references). (c) State "on a failed Brain call, continue with the default mode and say so".

---

## Summary table

| # | Command | Kind | Class | Outcome | own_text | Defects |
|---|---------|------|-------|---------|----------|---------|
| 20 | diagnose | methodology | REFERENCE-ONLY | recipe path | YES (reference file; command file NO) | 4 |
| 21 | diagnostics | intelligence | NO ROUTE | pointer (Python, embeddings) | n/a | 3 |
| 22 | dial-memory-refresh | maintenance | NOT FOR CHAT | not for the chat | n/a | 3 |
| 23 | diffusion | methodology | NO ROUTE | recipe path | PARTLY | 2 |
| 24 | discover | methodology | NO ROUTE | recipe path | YES | 4 |
| 25 | doctor | maintenance | NOT FOR CHAT | not for the chat | n/a | 2 |
| 26 | dogfood-flush | maintenance | NOT FOR CHAT | not for the chat | n/a | 3 |
| 27 | dominant-designs | methodology | REFERENCE-ONLY | recipe path; research mode pointer | YES (reference file) | 2 |
| 28 | eureka-portfolio | intelligence | PARTIAL | pointer for a new run | n/a | 2 |
| 29 | eureka | research | PARTIAL | existing `research_run`; setup pointer | n/a | 1 |
| 30 | explain-decision | maintenance | NO ROUTE | pointer (hook-written data) | n/a | 3 |
| 31 | explore-domains | methodology | REFERENCE-ONLY | recipe path | YES (reference file) | 3 |
| 32 | explore-futures | methodology | REFERENCE-ONLY | recipe path | YES (reference file) | 3 |
| 33 | explore-opportunity | research | NO ROUTE | pointer, after a terminal entry point exists | n/a | 3 |
| 34 | explore-trends | methodology | REFERENCE-ONLY | recipe path | YES (reference file) | 3 |
| 35 | export | export | REFERENCE-ONLY | real work on existing `export` tool (hub generator) | n/a | 3 |
| 36 | feynman-timeline-refresh | maintenance | NOT FOR CHAT | not for the chat | n/a | 3 |
| 37 | file-meeting | room operation | PARTIAL | real work on existing `meeting` tool (claim list, one F.8 card) | YES | 8 |
| 38 | find-analogies | methodology | REFERENCE-ONLY | recipe path; `research_run` analogies | YES (default mode) | 7 |

Count per class: FULL 0. PARTIAL 3. REFERENCE-ONLY 7. NO ROUTE 5. NOT FOR CHAT 4.
Shape declaration against body: 16 of 19 commands do not match. Match: discover, eureka. Partial match: explore-trends.

## Top defects, sorted by harm to a person

1. explore-opportunity has no entry point. commands/explore-opportunity.md:72-76 names only a lib function; no script or MCP tool calls it; lib/core/eureka/explore-chain.cjs:565 refuses without a caller-made callback. The research spend and the filing depend on code the model writes at run time.
2. MCP `methodology` and `analysis` answers state work that did not happen. ROUTER:1570 ("files results to your Data Room"), lib/mcp/pipeline-state.cjs:398 ("Output filed:"), and a `completed_at` record written to the room (pipeline-state.cjs:183) through the read resolver (ROUTER:1597, 1639, 139). This reaches 7 commands of this batch.
3. export tells a person with a registered room that no room exists. commands/export.md:68, :84, :98-99 test `room/` in the working folder; :72, :88, :103 pass `./room`. The job text also promises an Obsidian vault that no step makes (:4).
4. diagnostics sends the person to a command that does not exist. commands/diagnostics.md:65 ("use /mos:fingerprint going forward"); commands/fingerprint.md is absent.
5. file-meeting has broken code lines in its own steps. commands/file-meeting.md:828 (relative `./lib` require), :1250 (bare `lib/` require), and lib calls with no wrapper (:579, :681, :771-776). The date gate can fail outside the plugin folder.
6. file-meeting writes before its card and files flat. :786 says nothing files before the confirm, while :579 and :681 already wrote to room.db; :849 writes `room/{section}/<date>-<slug>.md` against the nested-folder rule and outside `fileEvidenceWithReadback`.
7. find-analogies stops or misleads at three points. :106-113 legacy `room/` check; :350 `ROOM_DIR` never resolved; :4 "1,427 methodology embeddings" for a mode that uses none. Part 8 risk at :184.
8. Stale Brain tool names. commands/diagnose.md:64; commands/find-analogies.md:44-46. The pre-approval list and the instructions name tools that the plugin install does not register.
9. A `CHOSE` graph edge is promised and cannot be written. commands/diagnose.md:114; commands/discover.md:151; lib/core/navigation/room-birth.cjs:52.
10. Four utility commands claim that the slash command runs on Desktop. dial-memory-refresh.md:115, dogfood-flush.md:128, explain-decision.md:144, feynman-timeline-refresh.md:104. For dogfood-flush the only access control is a hook that the chat does not run.
11. The find-analogies chat answer is the whole CLI file (ROUTER:754-755), with bash and agent steps the chat cannot do.
12. doctor fallback path points at a folder the same file calls retired. commands/doctor.md:176 against :90.

## Report fields

STATUS: DONE

CHANGED: .planning/phases/405-claude-desktop-chat-and-code/command-exam/EXAM-BATCH-2.md (new). No other file. No commit.

VERIFIED:
- `ls commands/*.md | sort | sed -n '20,38p'`: 19 files, diagnose.md to find-analogies.md. All 19 read in full.
- Existence check of 66 named scripts, libs, agents and references: 65 present, 1 absent (commands/fingerprint.md).
- `grep` for each command name in lib/mcp/tool-router.cjs and lib/mcp/tools/*.cjs: routes as stated in field 4.
- `grep` for `exploreOpportunity` in scripts, bin, lib/mcp: no caller.
- `grep` for `writeChainStateRecord`, `consumeF8Fanout`, `renderShapeF8` in scripts: no wrapper.
- `grep` for `CHOSE` in lib: only comments that say it is not an allowed edge type.
- `node lib/core/repo-version.cjs`: 2.0.0-beta.94.
- PWS source searched read only by framework name; file and heading cited; no text copied.

UNVERIFIED:
- No command or script was run against a room (read-only rule). Script behaviour is from source reading.
- Whether the Desktop chat shows MCP prompts (lib/mcp/prompts.cjs `file-meeting`, `run-methodology`): not tested.
- Whether the Cypher in find-analogies.md:171-181 matches the Theo schema: no Theo call was allowed.
- Whether the local projection holds enough Adoption-Capacity text for diffusion "Local-Only mode": marked GUESS.
- Whether `research_run` op `plan` accepts `template_id: "diffusion"`: not traced.
- `python3 scripts/render-pdf` and its "opens automatically" claim: not run.
- Tool name mismatch (`mcp__mindrian-brain__*`): proven for a plugin install; a user-level server with that name would match.

RISKS:
- A recipe built from references/methodology/*.md makes those files the method of record; explore-trends declares a framework name that differs from the method its reference runs.
- A batch claim path on `meeting` with one host pass has lower recall than the 5-agent path; the answer must say so.
- Closing defect 2 changes text that tests may pin (the `## Pipeline Context` block).
- Line numbers refer to branch work/405-desktop at examination time.

NEXT: Merge this file with the other batch files, then decide the order of the four cross-cutting fixes (defect 2, the legacy `room/` path family, the stale tool names, the shape declarations) before the per-command recipe work.
