# EXAM-BATCH-3: commands 39 to 57 (find-bottlenecks to map-unknowns)

Examiner: Elephant, batch 3. Date: 2026-11-27. Repository: /home/jsagi/dev/MindrianOS-Plugin-405, branch work/405-desktop. Method: read-only. No room was changed. No network call was made. No Brain or Theo tool was called.

## Scope note (read first)

`ls commands/*.md | sort` gives 113 files. Lines 39 to 57 are: find-bottlenecks, find-connections, funding, futures, grade-grant, grade, graph, hat-briefing, heal, help, hmi-status, ignite, ingest-methodology, intel-pipeline, jtbd, leadership, lean-canvas, macro-trends, map-unknowns (19 files).

`commands/file-meeting.md` is line 37. It belongs to batch 2, not to this batch. The brief named it for this batch. This file gives a short addendum for file-meeting (MCP route in depth, command file by outline only). The full read of its 1295 lines is the task of batch 2.

Shared facts used by many sections (cited one time here):

- F-A. `buildContext` returns reference text plus room state. It runs no method. lib/mcp/tool-router.cjs:824-836. It reads `references/methodology/<command>.md` first, then `commands/<command>.md`: tool-router.cjs:747-754.
- F-B. The `methodology` and `analysis` tools write `.mindrian/pipeline-state.json` in the room on each call. The record says the tool "completed" and names an `output_path` that no code writes. tool-router.cjs:1592-1595 and 1639-1642; lib/mcp/pipeline-state.cjs:161-203 and 118-122. The room comes from `resolveToolRoomDir` (tool-router.cjs:139), not from `resolveWriteTargetOrRefusal` (tool-router.cjs:114). The registered-rooms write rule (OR-11) does not guard this write.
- F-C. The `methodology` tool description says "Larry guides you through the selected framework and files results to your Data Room" (tool-router.cjs:1571). The handler files nothing. No "NOT EXECUTED" line is added for this tool (the banner exists only for the set at tool-router.cjs:576-586).
- F-D. `formatSuggestedNext` no longer shows the rationale of the call site (tool-router.cjs:686-692). Old rationale strings such as "Operation complete" (tool-router.cjs:2232) do not reach the person.
- F-E. Stale Brain tool names in command files: `mcp__mindrian-brain__*`. The agents use `mcp__plugin_mos_mindrian-brain__*` (agents/grading.md:8-9). `read_neo4j_cypher` and `get_neo4j_schema` are not tools of the shim (the shim has brain_ask, brain_query, brain_schema, brain_search, brain_stats, brain_write).
- F-F. Repo version by `node lib/core/repo-version.cjs`: 2.0.0-beta.94.

---

## 1. find-bottlenecks

1. Job: "Find the lagging component blocking your venture" (commands/find-bottlenecks.md:4). Kind: methodology for a person, with an intelligence engine in front.
2. Terminal path: (a) resolve room (`scripts/resolve-room`, :74). (b) `node -e` calls `detectAndSurface` of lib/agents/reverse-salient-agent.cjs:477 (:75). Default backend is in-process lib/core/rs-engine.cjs (reverse-salient-agent.cjs:72, 304); the Python path is `scripts/rs-engine.py` (reverse-salient-agent.cjs:270). (c) F.0 card; approve writes typed edges, reject writes REJECTED_BECAUSE, defer writes a memory event (:76-80). (d) Fallback: read references/methodology/find-bottlenecks.md, 5 phases (:105-113). (e) Plan-run route: `scripts/research-planner.cjs` perspective-recall rs, review approve, run-quick, basket, file-run (:124-160). (f) Artifact, question "File this to solution-design?" (:169).
3. Decision moments: F.0 finding gate (:76), "Quick pass or deep dive?" (:111), F.6 plan review (:131), F.0 reask (:145), F.8 basket (:157), file question (:169). Declared: `hitl_shape: "F.8"` only (:7); connector says `surface: F.0` (:47). MISMATCH: five shapes in the body, one declared.
4. MCP route today: `analysis` command `find-bottlenecks`. Deciding line: `const response = command === 'find-bottlenecks' ? '## Command: find-bottlenecks\n\n' + perspectivePointer('rs') : buildContext(...)` (tool-router.cjs:1671-1673). The chat gets a pointer to `research_run` op perspective_recall rs. The `research_run` tool does real local work. The method dialogue (5 phases) is not returned.
5. Chat blockers: `node -e` shell call; F.0 surfacing by the agent module; edge writes on approve.
6. Honesty: :94 names Python dependency install as the failure path, but the default backend is CJS. F-B applies: a pointer answer is recorded as a completed step.
7. Boundaries: Part 8 good (agent reads local BRAIN.md, :100; planner arguments are ids and enums, :119). Part 9: planner files only on a card yes (:157). Write path: planner CLI with `--room`.
8. Framework: "Reverse Salient Analysis" (:25). Ordered phases exist in the reference (references/methodology/find-bottlenecks.md:32-57): fits a recipe. PWS source: /home/jsagi/PWS-Book/chapters/nested-hierarchies.md, headings "Where the constraint lives: Hughes's reverse salient" (:195) and "The method: map up and down, then find the reverse salient" (:209).
9. Verdict: PARTIAL. Outcome: recipe path for the 5 phases, with the engine step on the existing `research_run` perspective ops. Defects: (D1) :75 uses `require('./lib/agents/...')`, relative to the working directory, not `${CLAUDE_PLUGIN_ROOT}`; it fails outside the plugin root. (D2) :75 uses `roomDir` and `sessionId` with no definition. (D3) `produces: room/**/reverse-salients/*` (:26) against the file question "solution-design" (:169). (D4) hitl mismatch.
10. Runs without Theo: (a) No step calls a Brain tool directly. The stamp is absent on Desktop: "Not yet checked; run the CLI to verify." (:87). (b) Own text: PARTLY. The command says "follow the framework phases from the reference file" (:113); the phases are in references/methodology, not in the command. (c) Ship the reference phases as the recipe steps and add the one-line source label.

## 2. find-connections

1. Job: "Surface non-obvious connections in your room's graph" (commands/find-connections.md:4). Kind: intelligence.
2. Terminal path: read references/brain/query-patterns.md (:70); pick target from argument or room state (:77-81); Brain pattern `brain_concept_connect` (:85) and `brain_cross_domain` (:92), both Cypher templates (query-patterns.md:134-166); `node scripts/stamp-connections.cjs --pair` (:102); present; plan-run route with `scripts/research-planner.cjs` perspective `connections` (:128-164).
3. Decision moments: free-text target question (:81), F.6 plan review (:135), F.0 reask (:149), F.8 basket (:161). Declared F.8 (:7); connector `surface: F.1` (:45). MISMATCH.
4. MCP route today: `intelligence` command `find-connections`. It falls to the last line: `return textResponse(buildContext(pluginRoot, roomDir, command, context) + assessmentExtra + suggestedNext)` (tool-router.cjs:1741). No methodology reference exists, so the chat gets the full text of commands/find-connections.md, with shell commands it cannot run. Reference text only. The sibling commands find-bottlenecks and whitespace got a pointer to `research_run` (tool-router.cjs:1671, 1723); find-connections did not, though perspective `connections` exists (lib/mcp/tools/research.cjs:728).
5. Chat blockers: shell for stamp and planner; Brain Cypher call (the chat can call `brain_query` on the shim if connected).
6. Honesty: the MCP answer shows "On Desktop or Cowork, write exactly: Not yet checked" (:104), which is honest. The answer shows CLI commands as if they were steps for the chat.
7. Boundaries: Part 8 RISK. `$concept` is "the user's concept or domain" or is "infer from room state" (:79, :86). A room term can go to the Brain. The shim guard is the only control. Planner route is clean (:123).
8. Frameworks: "Usher's Model of Cumulative Synthesis", "Extensive Searching" (:23). The body runs neither as a method; it runs a graph lookup. Not a recipe. PWS source: /home/jsagi/PWS-Book/chapters/week-01-a-framework-for-innovation.md mentions cumulative synthesis (no heading with the name found). "Extensive Search" is found only in corpus decks, no chapter heading.
9. Verdict: REFERENCE-ONLY. Outcome: real work on existing tool `research_run` (op perspective_recall, perspective "connections"); reuse `perspectivePointer('connections')` at tool-router.cjs:424. Defects: (D1) allowed-tools name `mcp__mindrian-brain__read_neo4j_cypher` does not exist (:31, F-E). (D2) `produces: room/**/analogies/*` (:24) but the body has no artifact step outside the planner. (D3) :66 sends the person to `/mos:setup brain`; Brain registers silently by design (project CLAUDE.md, "What Is This?"). (D4) hitl mismatch.
10. Runs without Theo: (a) Steps 2 and 3 call the Brain. On failure: "This command needs Larry's Brain connected ... Then stop." (:66). This is a refusal; OR-30 changes it. (b) Own text: NO. There is no local method. (c) Run the local `connections` perspective and the Usher steps from own text when the Brain does not answer, with the label.

## 3. funding

1. Job: "See the grants and funding paths matching your room" (commands/funding.md:4). Kind: room operation.
2. Terminal path: the body is prose. It names no script. Real code: `scripts/mindrian-tools.cjs` funding list, create, advance, status, outcome, compute-state (mindrian-tools.cjs:45-50, 244) over lib/core/opportunity-ops.cjs (`listFunding` :197, `createFunding` :796, `updateFundingStage` :873, `setFundingOutcome` :939). GUESS: the assistant finds this CLI by itself. Writes: `room/funding/<slug>/STATUS.md` and `metadata.yaml` (funding.md:73-79); `scripts/compute-opportunity-state` writes `room/funding/STATE.md` (:124).
3. Decision moments: "Larry confirms the transition and asks for a note" on advance (:85). Declared F.8 (:9). MISMATCH: the body has one confirm (F.0 shape), no basket.
4. MCP route today: `room_content` commands `list-funding`, `create-funding`, `update-funding-stage`. Deciding line: `const createResult = opportunityOps.createFunding(targetDir, fundData.slug, fundData.source);` (tool-router.cjs:1232). Real work for 3 of 5 subcommands. No route for `status` and `outcome` (`setFundingOutcome` has no MCP caller).
5. Chat blockers: none for list, create, advance. Input is JSON inside the `section` parameter (tool-router.cjs:1220-1226), which is hard for a person to see.
6. Honesty: none found in the MCP answers (JSON result).
7. Boundaries: no Brain call. Write path: `resolveWriteTargetOrRefusal` (tool-router.cjs:1229, 1248), correct door. The MCP write runs with no card; the command promises a confirm before advance (:85). `fs.mkdirSync` direct in opportunity-ops.cjs:801.
8. Framework: none (`framework: null`, :35).
9. Verdict: PARTIAL. Outcome: real work on existing tool `room_content`: add `funding-status` (reuse `getFundingState`, opportunity-ops.cjs:248) and `set-funding-outcome` (reuse `setFundingOutcome`), plus a gate card before advance and outcome. Defects: (D1) `argument-hint: "[list|add|update]"` (:5) against the body subcommands list, create, advance, status, outcome (:63-101). (D2) the body names no executable path. (D3) hitl mismatch.
10. Runs without Theo: (a) no Brain step. (b) own_text: n/a. (c) none.

## 4. futures (extra care)

1. Job: "Trace the 1st/2nd/3rd-order consequences of a change and locate the hidden opportunities" (commands/futures.md:4). Kind: methodology for a person, with engine support.
2. Terminal path: the command names the orchestrator lib/core/futures/orchestrator.cjs (:91) and its functions, but gives NO call line: no `node -e`, no script. `grep` finds no script under scripts/ or bin/ that requires the orchestrator. GUESS: the assistant writes its own `node -e` each run. Intended order from the body and the code:
   - `seedGrounding(roomDir, seed)` one time: a web fetch to OpenAlex (orchestrator.cjs:1182, 1244, 1260).
   - Ring loop (:99-104): the assistant writes the consequences; `generateRing` only validates and clamps a batch that the caller supplies (orchestrator.cjs:190-262). Caps: depth 3, fan-out 5 (orchestrator.cjs:39-40).
   - `registerConsequenceArtifacts` writes `room/opportunity-bank/futures-<seed>/<slug>/<slug>.md` and ROOM.md files, `review_status: proposed`, then Artifact nodes (orchestrator.cjs:334-372, 399).
   - `writeCascadeEdges` through `navigation.writeEdge` (orchestrator.cjs:290-301).
   - `runHsiScan`: in-process hsi-engine by default, or `python3 scripts/compute-hsi.py --tier 1`, then a child process for hsi-to-graph (orchestrator.cjs:477-573).
   - Per-ring gate: `confirmRingDecisions` calls `navigation.confirmNode(db, id, byUser)` on APPROVE, writes REJECTED_BECAUSE or DEFERRED edges (orchestrator.cjs:739-780).
   - `bankCandidateWithProvenance` (orchestrator.cjs:834); `surfaceChainingHandoffs` top 3 of 8 partners (orchestrator.cjs:1028, :112); optional `runRSReverseSalient` (orchestrator.cjs:1102); optional `perRingResearch` web fetch (orchestrator.cjs:1294).
3. Decision moments: per-ring gate with APPROVE, REJECT, DEFER (:104); F.1 chaining handoff (:112); depth and fan-out override (:94-95); on-demand research (:128). Declared: `hitl_shape: "F.2"` (:7); connector `surface: F.1` (:56). MISMATCH: the ring gate uses the F.0 verbs on a batch, plus an F.1 gate; one shape declared. The body has no seed question, no "When Complete", no file question: it ends at Voice rules (:135-137).
4. MCP route today: NO MCP ROUTE. `futures` is not in any router enum (tool-router.cjs:364-400) and not in `ALL_TOOL_COMMANDS` (tool-router.cjs:596-619). `explore-futures` is a different command. `chain_run` with "Futures Wheel" returns a host-dispatch directive for a prompt-backed step, not execution (lib/mcp/tools/chain.cjs:164-170).
5. Chat blockers: shell for every orchestrator call; child process in `runHsiScan` (orchestrator.cjs:573); web fetch; many file writes; `confirmNode` needs a human click (OR-4).
6. Honesty: (a) :101 "Generate the next ring" and :91 "Larry calls the orchestrator" read as if the engine generates; the code only validates what the assistant wrote. (b) :126 calls the search string "ONLY a generic domain/concept handle". `genericDomainHandle` keeps the first 6 words of the person's seed (orchestrator.cjs:1195-1200). The seed is the person's own text.
7. Boundaries: Part 8 good for the Brain (orchestrator.cjs:12; the gate carries the framework name only, orchestrator.cjs:710). WEB EGRESS DEFECT: `seedGrounding` fires with no card. lib/core/research-corpus.cjs:27-28 states the web sources "send the string the navigator approved on the grant card"; futures calls `fetchCorpus` with no grant (orchestrator.cjs:1244). Part 9: consequences land proposed (orchestrator.cjs:399); confirmation only at the gate with `resolveByUser` (orchestrator.cjs:741, 757). Files are written before the gate (orchestrator.cjs:367). Write path: direct `fs` writes into the room, no registered-room check (orchestrator.cjs:340-367).
8. Framework: "Futures Wheel" (:25). Ordered steps: seed, ring 1, gate, ring 2, gate, ring 3, gate, bridges, bank. Fits the method card well (OR-27: pick inside the card). PWS source: /home/jsagi/PWS-Book/chapters/fast-diagnostic-moves.md, heading "The Futures Wheel: a fast map of ripples, with a low ceiling" (:210).
9. Verdict: NO ROUTE. Outcome: recipe path. The ring loop is model work plus picks; play it in the method card and file each approved ring through `artifact_file` and `claim_write` (proposed). HSI bridge scan, banking with provenance and the RS handoff stay a pointer to Claude Code until a server-side path exists. Defects: (D1) no call syntax in the command (whole file). (D2) web fetch with no approval card (orchestrator.cjs:1244, 1260). (D3) hitl mismatch (:7 against :104, :112). (D4) no opening and no closing step. (D5) files written before approval (orchestrator.cjs:367).
10. Runs without Theo: (a) No step calls a Brain tool. `surfaceChainingHandoffs` resolves partners locally; "A registry miss degrades to a manual 'run X' line" (:112). (b) Own text: PARTLY. The loop steps and tags are present (:99-104). Missing: how to start (seed), what each ring ends with on disk, how to call the engine, how to finish. (c) Add the start step, the per-ring end state and the finish step to the command text; add the source label.

## 5. grade-grant

1. Job: "Grade your room or a pasted draft against a real grant rubric, see exactly which room section to build next" (commands/grade-grant.md:4). Kind: intelligence (frontmatter says methodology, `frameworks: []`, :29-30).
2. Terminal path: read references/opportunities/tnufa-rubric.md (:124); `node -e` `listPrograms()` (:125) and `loadRubric('tnufa')` (:152) from lib/core/eureka/grade-grant.cjs (:118, :154); the assistant reads room or draft and builds `findings[]` (:157-164); `scoreApplication` (grade-grant.cjs:227); `buildRoadmap` (grade-grant.cjs:360); optional coaching handles (grade-grant.cjs:297, 423); file: `writeGradingResult` (grade-grant.cjs:478), `navigation.writeGrantRubricGraph`, `navigation.writeGradingSectionEdges` (:243-248), plus a room artifact. Panel mode: `runReviewerFanout` in lib/core/eureka/grade-grant-examine.cjs:223-237 dispatches agents/grant-reviewer.md per category (Read and Glob only, grant-reviewer.md:6-8), then `runDebate`, `consolidatePanel`, `deriveRulingVerb` (grade-grant.cjs:544). Decompose mode: `navigation.birthRoom` under `~/MindrianRooms/` (:263-265).
3. Decision moments: mode gate with 3 options (:132-133); single read or panel (:153-154); hypothesis-confirm F.1 (:178); ruling F.5 (:203); file question (:239); room birth approval (:260). Declared stages: file-verdict F.8, hypothesis-confirm F.1, ruling F.5 (:7-16). MISMATCH: mode gate, panel choice and birth approval are not declared; file-verdict is one yes or no, not a basket.
4. MCP route today: NO MCP ROUTE (no match for `grade-grant` in lib/mcp).
5. Chat blockers: `node -e` for pure functions; 7-agent fan-out in panel mode; direct db handle for filing; room birth.
6. Honesty: :234 says both Brain helpers "return `brain_available:false` by design" and then tells the assistant to fire handles itself. Honest but confusing. No false claim found.
7. Boundaries: Part 8 strong (rubric is local, :115-122; handles are categories only, :235-236). Part 9: verdict node lands proposed (:244; grade-grant.cjs:468). Write path: `navigation.openRoomDbForCaller` (:242); decompose uses `birthRoom`, which registers the room.
8. Framework: none. The 9 session steps are ordered (:135-249) and could play as step cards.
9. Verdict: NO ROUTE. Outcome: server-side path: one new command `grade-grant` on the existing `intelligence` tool that runs `loadRubric`, `scoreApplication` and `buildRoadmap` with findings from the assistant; file with `artifact_file` and `claim_write`. Panel mode and decompose: pointer (agent fan-out; room birth goes through `room_create`). Defects: (D1) hitl stages mismatch. (D2) `kind: methodology` with `frameworks: []` (:29-30).
10. Runs without Theo: (a) Step 8 only; the helpers never call the Brain; "If Brain is not connected, the roadmap's weakest-first ordering ... already carry the coaching" (:237). Continue. (b) Own text: YES. (c) Nothing but the label line when step 8 is skipped.

## 6. grade

1. Job: "Get a fast grade on your room with feedback" (commands/grade.md:4). Kind: intelligence (assessment).
2. Terminal path: Brain probe (:69). If Brain: `node lib/core/model-profiles.cjs resolve <roomDir> grading` (:74), dispatch agents/grading.md (:80), write the review from the reference "Review contract" (:82; references/methodology/grade.md:143). `--full`: up to 8 agents, `subagent_type: grading` (:115), notes-file check (:144-148), `scripts/compute-hsi.py room` (:157), roll-up in chat. No Brain: read reference, score 6 components, 5 phases (:188-200). Always: pre-file check `node scripts/check-review-contract.cjs check "$DRAFT" --source ...` (:206), at most 3 tries (:210), then file question (:214).
3. Decision moments: file question (:186, :214). Declared F.8 "six components scored independently" (:7-8). MISMATCH: the person picks nothing in a basket; the only choice is one file yes or no.
4. MCP route today: `intelligence` command `grade`. Deciding line: `return textResponse(buildContext(pluginRoot, roomDir, command, context) + assessmentExtra + suggestedNext)` (tool-router.cjs:1741); reference text plus assessment philosophy (tool-router.cjs:1728-1731). Reference only. Filing works in chat: `artifact_file` runs the same review contract (lib/mcp/tools/views.cjs:197; grade.md:211).
5. Chat blockers: agent dispatch (single and `--full`), `mktemp` and shell check, Python HSI.
6. Honesty: (a) :81 says the agent calibrates "against 100+ real projects"; agents/grading.md:149 says "the 6 graded submissions in the Brain". (b) :81 says the agent runs `brain_grade_calibrate` and `brain_gap_assess`; these are Cypher templates (references/brain/query-patterns.md:59-75) and the agent has only `brain_ask` and `brain_search` (agents/grading.md:7-9). (c) Tool description: "Larry evaluates with calibrated assessment" (tool-router.cjs:1689), but the answer is reference text.
7. Boundaries: Part 8: the agent asks generic questions (agents/grading.md:51-60). Part 9: review is an artifact, filed after a yes. Write path: Write tool on CLI, `artifact_file` in chat.
8. Framework: "PWS Triple Validation Compass" (:23). The body scores 6 components (PR, PD, FI, MT, CW, IW; references/methodology/grade.md:45-89); the name and the method do not match (GUESS: naming drift). 5 ordered phases exist (reference :113-139). PWS source: the term appears in /home/jsagi/PWS-Book/chapters/bono-validation.md; no heading with the name found.
9. Verdict: REFERENCE-ONLY. Outcome: recipe path: 5 phases, then `artifact_file` with the review contract door. `--full`: pointer (8-agent fan-out). Defects: (D1) `scripts/compute-hsi.py` is run as an executable (:157) but its git mode is 100644; the call fails with "permission denied". (D2) `mcp__mindrian-brain__get_neo4j_schema` does not exist (:69, F-E). (D3) :81 claims, see field 6. (D4) :186 and :214 file to "problem-definition" against `produces: room/**/grades/*` (:24). (D5) hitl mismatch.
10. Runs without Theo: (a) Brain probe at :69: "If it fails or errors, skip this section entirely and proceed to Setup below"; ":85 If Brain is NOT connected, the existing 6-component rubric below runs exactly as before". Continue, with no label for the person. (b) Own text: PARTLY. Phase names are in the command (:195-200); weights and scale are in the reference. (c) Add the one-line label when the static rubric runs.

## 7. graph

1. Job: "Ask your room a question; get the answer as graph paths" (commands/graph.md:4). Kind: room operation (read), plus maintenance (`--derive`).
2. Terminal path: check `room/.mindrian/room.db` (:58); `node -e` with `openGraph('room/')`, `graphStats`, `queryGraph`, `closeGraph` from lib/core/lazygraph-ops.cjs (:68-79, :101-112; lazygraph-ops.cjs:443, 1052, 1072); the assistant writes SQL from the guide (:91-98); cards (:121-127). `--derive`: `runDeriveBackfill` of lib/core/graph-backfill.cjs (:142-156), per-folder gate (:161-170), heal by `birthRoom`, rebuild, derive, report; edges land proposed (:159).
3. Decision moments: per-folder APPROVE, REJECT, DEFER on `--derive` (:170). Declared F.1 (:8). MISMATCH: the real gate is an F.0 per folder; the query mode has no decision.
4. MCP route today: `room_graph` commands `graph-stats` and `graph-query`. Deciding line: `const queryResult = await graphOps.queryGraph(roomDir, queryStr);` (tool-router.cjs:1372). Real work for stats and queries. No route for `--derive`.
5. Chat blockers: `--derive` needs shell, room birth and an encoder.
6. Honesty: :140 says `--derive` "is the surface that works on the hook-less surfaces (Desktop / Cowork)"; in the Desktop chat no shell exists and no MCP route serves it. False for the chat.
7. Boundaries: no Brain call (:178). RISK (UNVERIFIED by run): `lazygraph.queryGraph` does `conn.prepare(sql)` then `stmt.all()` with no read-only check (lazygraph-ops.cjs:1052-1064), and the router passes the model's SQL with no check (tool-router.cjs:1348-1373). A write statement can change room.db outside lib/core/navigation.cjs. Part 9: derived edges proposed (:159).
8. Framework: none.
9. Verdict: PARTIAL (query and stats FULL; derive NO ROUTE). Outcome: real work on existing tool `room_graph` (keep); add a read-only guard; `--derive` is a pointer (shell, room birth). Defects: (D1) `openGraph('room/')` is relative to the working directory and ignores the active room (:71, :104). (D2) unguarded SQL, see field 7. (D3) :140 false for the chat. (D4) hitl mismatch.
10. Runs without Theo: (a) no Brain step. (b) own_text: n/a. (c) none.

## 8. hat-briefing

1. Job: "Get a per-hat briefing from the AI team on your venture" (commands/hat-briefing.md:4). Kind: methodology output (consolidation view).
2. Terminal path: `node -e` loads `loadAllHatStates`, `getRecentLogs`, `HAT_LABELS` from `./lib/core/hat-persistence.cjs` (:82-91; hat-persistence.cjs:232, 268-273); build 6 panels (:100-117); synthesis strip (:119-136); optional `brain.hatAwareRecommend(roomDir, 'general')` (:145-149; brain-client.cjs:2299); render (:159-172).
3. Decision moments: none in the body. Declared F.8 (:7). MISMATCH: no decision exists. `autonomous_safe: false` (:27) has no gate behind it.
4. MCP route today: `orchestration` command `hat-briefing`. It reaches the generic fallback: `if (ref) parts.push(\`\n### Reference\n${ref}\`);` (tool-router.cjs:2208). The chat gets the text of commands/hat-briefing.md. No hat state is loaded. Reference only.
5. Chat blockers: shell call for the hat states. The data is a local read; nothing else blocks.
6. Honesty: :75 "Cowork: Shared briefing filed to room"; no step files anything and `allowed-tools` has no Write (:46-50), though `produces` and `filing: fileEvidenceWithReadback` are declared (:25, :38). The MCP answer has no "NOT EXECUTED" line for this command.
7. Boundaries: Part 8: `hatAwareRecommend` sends problem type "general" (:148); guards are in brain-client.cjs:441, 811. No write.
8. Framework: "Six Thinking Hats" (:24). Ordered steps 1 to 4 exist. PWS source: /home/jsagi/PWS-Book/chapters/bono-validation.md, headings "BONO: Six Hats, One Verdict" (:22) and "Write one falsifiable what-if, then run six hats" (:108).
9. Verdict: REFERENCE-ONLY. Outcome: real work on existing tool `orchestration`: a `hat-briefing` branch that calls `loadAllHatStates` and `getRecentLogs` (read only) and returns the data; the assistant writes the briefing. No new tool. Defects: (D1) `require('./lib/core/...')` relative path (:83, :146). (D2) default room `./room` ignores the active room (:84, :91). (D3) filing declared, never done. (D4) hitl mismatch.
10. Runs without Theo: (a) Step 4 only: "If Brain MCP tools are not available, skip this step entirely" (:140). Continue. (b) Own text: YES. (c) Add the label only if the Brain section is dropped; the main method does not need Theo.

## 9. heal

1. Job: "Repair drift in your room's structure (deprecated: use /mos:doctor --heal-room)" (commands/heal.md:4). Kind: developer or maintenance.
2. Terminal path: print the deprecation line (:58); `node scripts/soft-alias-runner.cjs --from heal --to "doctor --heal-room"` (:63); then the doctor behavior.
3. Decision moments: none in this file (the doctor owns them). Declared F.0 (:9).
4. MCP route today: no MCP route.
5. Chat blockers: shell; doctor.
6. Honesty: `deprecated_removal: "v1.14.0"` (:20); the repo is at 2.0.0-beta.94 (F-F). The removal is overdue.
7. Boundaries: connector excluded (:29-31). No Brain.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Reason: deprecated alias of a maintenance command. Defect: (D1) overdue removal (:20).
10. Runs without Theo: no Brain step; own_text n/a.

## 10. help

1. Job: "Pick a card, arrow to a command, run it" (commands/help.md:4). Kind: view (command map).
2. Terminal path: read data/help-groups.json (11 families, verified by node) and data/command-registry.json (:41); AskUserQuestion card 1 of 3 (:43-46); run the pick with the Skill tool (:64); text view by `node scripts/help-renderer.cjs` with `--group` (:82, :92); per-command card (:117-137); admin detection (:151-155).
3. Decision moments: command pick on 3 cards. Declared F.1 (:9). Match.
4. MCP route today: `room_content` command `help`. Deciding lines: `const ref = loadReference(pluginRoot, command);` and `if (ref) parts.push(\`\n### Reference\n${ref}\`);` (tool-router.cjs:1133, 1150). The chat gets the text of commands/help.md: instructions for AskUserQuestion, the Skill tool and node scripts. No command list. Reference only.
5. Chat blockers: AskUserQuestion, Skill tool, shell renderer. The data is two local JSON files.
6. Honesty: the chat answer explains a selector that the chat cannot fire, and lists no command. :169 gives "rm -f .mcp.json" as the first fix for Brain issues; :165 names Pinecone and Neo4j, both retired (project CLAUDE.md stack table).
7. Boundaries: no Brain, no write.
8. Framework: none.
9. Verdict: REFERENCE-ONLY. Outcome: real work on existing tool `room_content` `help`: return the family list from data/help-groups.json with each `help_jtbd`, and mark which commands run in the chat. Defects: (D1) admin detection hardcodes a user name and a home path (:153-155). (D2) stale troubleshooting advice (:165-169). (D3) the MCP answer gives no help.
10. Runs without Theo: no Brain step; own_text n/a.

## 11. hmi-status

1. Job: "Audit UI Ruling System compliance (deprecated: use /mos:doctor --ui-compliance --json)" (commands/hmi-status.md:4). Kind: developer or maintenance.
2. Terminal path: deprecation line (:57); `node scripts/soft-alias-runner.cjs --from hmi-status --to "doctor --ui-compliance --json"` (:62); doctor output.
3. Decision moments: none. Declared F.1 (:9). MISMATCH (no decision).
4. MCP route today: no MCP route.
5. Chat blockers: shell; doctor.
6. Honesty: removal "v1.14.0" overdue (:20, F-F).
7. Boundaries: local only (:75). Connector excluded (:30-32).
8. Framework: none.
9. Verdict: NOT FOR CHAT. Reason: deprecated developer alias. Defect: (D1) overdue removal.
10. Runs without Theo: no Brain step; own_text n/a.

## 12. ignite

1. Job: "Start (or excavate) a room through one front door" (commands/ignite.md:4). Kind: room operation.
2. Terminal path: brief reward check `resolveFromBrief` (:68; lib/core/pyramid-seed-record.cjs); B0 room chooser: `node -e` `listRegisteredRooms`, `renderRoomChooserCard`, `resolvePick` (lib/core/room-chooser.cjs; :77-90), resume by `scripts/room-registry set-active` (:88); B1 persona two-step card (:123-144), CV path with `extract_shallow` and `extractDomains` (:148-150), hypothesis path with `writeClaimNode` at proposed (:162) and abstraction gate (:164); `writeScratchpadBirthAnswer` (:172); auto-fire `/mos:explore-domains` (:180); B2 blueprint, routing table, `birthRoom` with the real session id (:192-194); B3 first move via `pickShape('F.1')` (:206); `sweepDomainInsights` (:241).
3. Decision moments: B0 (F.1), B1 step 1 and step 2 (F.1), domain multi-select (checkbox, :150), abstraction gate (F.1, :164), Door 4 routing (:168), B2 approve, adjust, defer (F.0, :186-198), B3 (F.1, :202). Declared: `hitl_shape: "F.1"` only (:8). MISMATCH: an F.0 and a multi-select exist; `hitl_stages` is the right form.
4. MCP route today: dedicated tools, not the router: `room_list`, `room_create` ("Returns an F.0 approval gate; no room folder is created until the navigator answers that gate with gate_answer"), `room_bind`, `room_startup`; also `detect_dual_path`, `extract_shallow`, `claim_write`, `identity_write`, `suggest_next`. Part of the work: B0 and B2 are real; B1 persona capture, the hypothesis gates and B3 are not composed.
5. Chat blockers: `node -e` chooser, scratchpad writes, explore-domains auto-fire, `pickShape` dial. Room creation in chat needs the click-proof card (OR-4).
6. Honesty: :51-60 states the three gates "run under runChain". Search finds the birth chain only in tests/test-ignite-on-runchain.cjs; no script or lib builds it at run time (GUESS from grep of scripts/ and lib/). At run time the assistant walks the prose.
7. Boundaries: Part 8 good (:162, :184). Part 9: hypothesis lands proposed (:162); `birthRoom` only after approval (:194). Write path: `birthRoom` registers the room (:194). Engine findings wait for B3 (:182).
8. Framework: none. Ordered steps B0 to B3: a recipe of gates.
9. Verdict: PARTIAL. Outcome: recipe path over existing tools (`room_list`, `detect_dual_path`, `extract_shallow`, `room_create`, `gate_answer`, `claim_write`, `suggest_next`); no new tool. Defects: (D1) hitl declaration (:8). (D2) runtime claim with no runtime caller (:51-60). (D3) :49 puts a personal name on the persona, against the owner rule on names. (D4) Tri-Polar text fallbacks let a typed word count for room creation (:200), against OR-4.
10. Runs without Theo: (a) B3 dial: "Tier-0 slate (Brain unreachable or brand new room): Run Methodology / Reformulate / Free-Text" (:219). Continue. (b) own_text: n/a (room operation). (c) Add the label on the Tier-0 slate.

## 13. ingest-methodology

1. Job: "Add a new methodology to the Brain so every user can reach it" (commands/ingest-methodology.md:4). Kind: developer or maintenance.
2. Terminal path: `ingestPlan(spec)`; `auditSpecPart8(spec)` hard halt (:88-91); graph write by the `my-neo4j` MCP tool `write_neo4j_cypher` (:93-96); vector write by the `pinecone` MCP `upsert-records` (:98-101); connector block and sensor files (:103-113); registration files (:115-119); `bash scripts/methodology-ingest-local.sh` (:122). Engine: lib/core/methodology-ingest.cjs.
3. Decision moments: boundary halt (machine), end gate "verify retrieval, or run the release lockstep" (:133-134). Declared F.9 (:14). Match in spirit.
4. MCP route today: no MCP route. `disable-model-invocation: true` (:20).
5. Chat blockers: maintainer write access, shell, repo edits.
6. Honesty: STALE BACKEND. The file writes to Neo4j and Pinecone (:69, :93-101; methodology-ingest.cjs:11-12). The Brain is Theo since 2026-09-03 and Pinecone is retired (project CLAUDE.md stack table). The pipeline as written cannot reach the live Brain.
7. Boundaries: Part 8 gate is step 2 (:88). No room.
8. Framework: none (pipeline is method-agnostic).
9. Verdict: NOT FOR CHAT. Reason: maintainer pipeline with write access to shared IP. Defect: (D1) stale backend, :93-101.
10. Runs without Theo: the whole job is a Brain write; own_text n/a.

## 14. intel-pipeline

1. Job: "Turn one question about your venture into evidenced claims in the graph" (commands/intel-pipeline.md:4). Kind: intelligence or research.
2. Terminal path: `runIntelPipeline` in lib/core/intel-pipeline.cjs:301, 7 stages (:98): calibrate (JTBD read by lib/hmi/jtbd-state.cjs, one write), decompose, plan-fan (`dispatch-optimizer.planDispatch`), fan (`extractContext`, `runSourceLens`, `wireAccept`: web fetch), compute (`scoreMeasured`, `scripts/eureka-room-report.cjs`), synthesize, close (`writeCloseLoop`; then `bash scripts/compute-opportunity-state`, :126). Hand close: `node scripts/close-loop.cjs close --room ... --surface intel-pipeline --payload ...` (:128). The command gives no call line for `runIntelPipeline`; no script under scripts/ or bin/ calls it (grep: only the lib file).
3. Decision moments: calibrate F.1, fan-approve F.1, synthesize F.5 (:100, :108, :120). Declared stages: the same three (:8-17). Match.
4. MCP route today: no MCP route. The command says so: "no MCP tool wraps this spine today" (:128).
5. Chat blockers: shell, long job, web fetch, close-loop writer.
6. Honesty: the command says "the three gates are blocking" (:140). In code the default gate approves: `const gateFn = typeof o.gateFn === 'function' ? o.gateFn : (() => ({ approved: true }));` (intel-pipeline.cjs:318). A call with no `gateFn` runs web fetches and the close with no human answer. A synchronous `gateFn` cannot wait for a card in a later turn (GUESS on how the assistant bridges this).
7. Boundaries: Part 8 good (:106, :133; `egressGuard.classify`, intel-pipeline.cjs:316). Part 9 good: "Everything this pipeline writes is BORN PROPOSED" (:132). Write path: `writeCloseLoop`, one room transaction (:128).
8. Framework: none. 7 ordered stages; 3 are person steps.
9. Verdict: NO ROUTE. Outcome: server-side path, staged: each gate as a `gate_render` halt on the `chain_run` spine, fan through `research_run` quick runs with their own grant. Until then: pointer with the blocker (long job, web fetch, no staged entry). Defects: (D1) default-approve gate (intel-pipeline.cjs:318). (D2) no executable entry for the staged run. (D3) `allowed-tools` has no AskUserQuestion though 3 cards are required (:38-44). (D4) stale Brain tool names (:43-44, F-E).
10. Runs without Theo: (a) Decompose: an optional Brain dimension "rides ONLY through part8-egress-guard.classify ... anything else fails closed" (:106). Continue with local dimensions. (b) own_text: n/a (not a methodology; `frameworks: []`). (c) none.

## 15. jtbd

1. Job: "Surface the job-to-be-done you are in right now" (commands/jtbd.md:4). Kind: room operation (state view and set).
2. Terminal path: `node scripts/jtbd-command.cjs $ARGUMENTS` (:79). The script resolves the active room from the registry (:90), reads `<roomDir>/.mindrian/jtbd-state.json` by lib/hmi/jtbd-state.cjs `getCurrent`, renders, or writes by `setCurrent` (scripts/jtbd-command.cjs:702) and `clear`.
3. Decision moments: `set` with no argument is a 13-option pick (:118-120). Declared F.1 (:8). MISMATCH: the body prints a "STRUCTURAL marker block" and waits for typed words; no card fires (:120, :250).
4. MCP route today: no MCP route (no match for `jtbd` in lib/mcp tools or router enums).
5. Chat blockers: shell only. The work is one JSON read and one JSON write.
6. Honesty: :120 and :250 say "Phase 88.2 ... will replace the marker block". Other commands cite Phase 88.2 as shipped (commands/ignite.md:115). The note is stale.
7. Boundaries: Part 8 local only (:267). Write path: the script writes into the room from the registry; no session binding check seen (scripts/jtbd-command.cjs:197, 534).
8. Framework: "Jobs to Be Done (JTBD)" (:23), but the command runs no JTBD method; it shows a state label. `kind: methodology` (:22) is wrong. PWS source for the method: /home/jsagi/PWS-Book/chapters/week-03-jobs-to-be-done.md, heading "Jobs To Be Done: From What They Say to What They're Actually Doing" (:51).
9. Verdict: NO ROUTE. Outcome: real work on existing tool `room_state`: add commands `jtbd-get` and `jtbd-set` that reuse `getCurrent` and `setCurrent` of lib/hmi/jtbd-state.cjs; the set goes through a card. No new tool. Defects: (D1) hitl mismatch and stale deferral note (:120, :250). (D2) `kind: methodology` (:22). (D3) fallback path `~/.claude/plugins/mindrian-os/` (:85) is the install cache path of old versions (GUESS: stale).
10. Runs without Theo: no Brain step; own_text n/a.

## 16. leadership

1. Job: "Apply adaptive leadership (Heifetz) to your venture stage" (commands/leadership.md:4). Kind: methodology for a person.
2. Terminal path: read references/methodology/leadership.md and voice file (:67-68); read STATE.md and team folders (:69-74); optional Brain queries (:75-78); adapted opening (:83-101); "Quick pass or deep dive?" (:105); turn-based coaching; artifact; "File this to team-execution?" (:112); optional Brain next step (:118-122).
3. Decision moments: quick or deep (:105); file question (:112). Declared F.1 (:7). Acceptable match.
4. MCP route today: `intelligence` command `leadership`: `buildContext` (tool-router.cjs:1741), reference text plus room state. Reference only. The team-folder read is not done by the tool.
5. Chat blockers: none hard. Team files need `room_search` or `room_artifact`; filing needs `artifact_file`.
6. Honesty: tool description "Larry evaluates with calibrated assessment" (tool-router.cjs:1689) does not fit a coaching reference. F-C class.
7. Boundaries: Part 8 RISK in wording: "Get the FEEDS_INTO chain from the user's current team state" (:77). Team state must not go to the Brain; only the framework name may. Write: one artifact after a yes.
8. Framework: "Adaptive Leadership" (:23). The reference is broad leadership coaching in 4 phases (references/methodology/leadership.md:83-107) with 7 knowledge domains; the words "Heifetz" or "adaptive" occur 2 times in it. The method named in the job line is thin in the reference. PWS source: /home/jsagi/PWS-Book/chapters/adaptive-leadership.md, headings "Adaptive Leadership: Technical Problems, Adaptive Challenges" (:56) and "On an adaptive problem, strong leadership makes things worse" (:94).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (4 phases, file by `artifact_file`). Defects: (D1) job line and framework name promise Heifetz; the reference does not center on it. (D2) :77 wording against Part 8.
10. Runs without Theo: (a) Setup step 5 and the end section: "If Brain MCP tools are not available, skip Brain enrichment and continue with local data only" (:79); same at :118. Continue. (b) Own text: PARTLY. Openings are in the command; the phases are in the reference. (c) Move the phase list into the recipe and add the label.

## 17. lean-canvas

1. Job: "Lay out the 9-block Lean Canvas for your room" (commands/lean-canvas.md:4). Kind: methodology for a person.
2. Terminal path: read reference and voice (:67-68), STATE.md (:69); quick or deep (:73); 9 boxes in dialogue (:75); artifact from the template; "File this to business-model?" (:80).
3. Decision moments: quick or deep; file question. Declared F.8 "nine canvas blocks are an independent any-order set" (:7-8). MISMATCH with the reference, which fixes 4 ordered phases (references/methodology/lean-canvas.md:30-56).
4. MCP route today: `methodology` command `lean-canvas`: `let response = buildContext(pluginRoot, roomDir, command, context);` (tool-router.cjs:1583). Reference only. F-B and F-C apply.
5. Chat blockers: none hard; filing by `artifact_file`.
6. Honesty: F-C (description says it files) and F-B (a "completed" step with `methodology/lean-canvas-output.md` that no code writes).
7. Boundaries: no Brain call in the command file. Write: after a yes.
8. Framework: "Lean Canvas" (:23). Ordered phases: recipe fits. PWS source: /home/jsagi/PWS-Book/chapters/business-model-canvas.md, heading "The Lean Canvas: built to be wrong in public, early" (:145).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path. Defects: (D1) shape declaration against the phase order. (D2) F-B write.
10. Runs without Theo: (a) no Brain step in the file. (b) Own text: PARTLY. The command does not list the 9 boxes; the reference has the phases and the template. (c) Use the reference as the own text; add the label.

## 18. macro-trends

1. Job: "Identify the macro trends shaping your venture's window" (commands/macro-trends.md:4). Kind: methodology for a person.
2. Terminal path: read reference and voice (:81-82), STATE.md; quick or deep (:87); 6 phases from the reference (references/methodology/macro-trends.md:35-88); offer `/mos:research` when evidence is thin (:89); artifact; "File this to market-analysis?" (:94).
3. Decision moments: quick or deep; research offer; file question. Declared F.8 (:7). MISMATCH: the reference phases are ordered.
4. MCP route today: `analysis` command `macro-trends`: `buildContext(pluginRoot, roomDir, command, context)` (tool-router.cjs:1673). Reference only. F-B applies.
5. Chat blockers: none hard. The research offer maps to `research_run`.
6. Honesty: F-B. Line :97 offers "/mos:research" as "another methodology"; it is the research runner.
7. Boundaries: no Brain call in the file. `requires_evidence` only offers research (:36-39). Write: after a yes.
8. Frameworks: "PEST Analysis", "Macro Trends/Macro Trending" (:25). Recipe fits (6 ordered phases). PWS source: /home/jsagi/PWS-Book/chapters/week-04-trend-analysis-s-curves.md, headings "Move one: sort the trends with PEST" (:173) and "Run PEST, pick the strongest trend, place it on an S-curve" (:317).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path. Defects: (D1) hitl mismatch. (D2) `produces: room/**/trends/*` (:26) against the file question "market-analysis" (:94). (D3) F-B write.
10. Runs without Theo: (a) no Brain step. (b) Own text: PARTLY (phases in the reference). (c) Use the reference as the own text; add the label.

## 19. map-unknowns

1. Job: "Map the unknowns your venture has not yet addressed" (commands/map-unknowns.md:4). Kind: methodology for a person, with a research-plan exit.
2. Terminal path: read reference and voice (:69-70); quick or deep (:75); 4 quadrant phases (references/methodology/map-unknowns.md:46-72); artifact; "File this to problem-definition?" (:82). Planner exit: `node scripts/research-planner.cjs pending --room` (:94); Write `question-set.json` in a scratch folder (:97); `research-planner.cjs plan ... --mode quick|deep --section` (:108); show the card; hand to `/mos:research --plan <run_id>` (:111).
3. Decision moments: quick or deep; file question; one-line plan offer (:91); plan card. Declared F.8 (:7). MISMATCH: the command says "one quadrant at a time" (:77), which is an order.
4. MCP route today: `methodology` command `map-unknowns`: `buildContext` (tool-router.cjs:1583). Reference only for the matrix. The planner exit has a real chat path: `research_run` op `plan` with a `question_set` (:112). F-B and F-C apply.
5. Chat blockers: none hard. Deep runs execute only in Claude Code (:112).
6. Honesty: F-B, F-C. The methodology reference is returned, so the planner section of the command (:87-112) does not reach the chat.
7. Boundaries: Part 8 good: "the question is never sent anywhere to decide it" (:105). The planner fetches nothing (:89). Write: scratch file outside the room, then the planner.
8. Framework: "Knowns and Unknowns Matrix Framework" (:25). Recipe fits (4 phases). PWS source: /home/jsagi/PWS-Book/chapters/quadrant-tools.md, heading "The Known/Unknown Matrix has two parents, and the fourth box is not Rumsfeld's" (:120). Note: the command description says "(Rumsfeld)" (:3); the source heading corrects that attribution for the fourth box.
9. Verdict: PARTIAL. Outcome: recipe path for the matrix; the plan exit uses existing tool `research_run` op `plan`. Defects: (D1) hitl mismatch. (D2) the planner section is lost in the chat answer because the reference wins over the command file (tool-router.cjs:749-754). (D3) `produces: room/**/unknowns/*` (:26) against "problem-definition" (:82). (D4) F-B write.
10. Runs without Theo: (a) no Brain step. (b) Own text: PARTLY. Quadrant names and the planner steps are in the command; the phases are in the reference. (c) Use the reference as the own text; add the label.

---

## Addendum: file-meeting (line 37; batch 2 owns the full read)

Depth: MCP route read in full; command file read by outline only (headings and call lines). Facts:

- Terminal path (outline): action-item triage (commands/file-meeting.md:82); input by paste, file, `--audio` via `scripts/transcribe-audio`, which sends the audio to a vendor (:146-148), or `--latest`; speaker table and `scripts/create-speaker-profile` (:316); Step 3a dispatches 5 agents, `subagent_type: meeting-perspective-extractor` (:396-407); consolidation (:624); F.8 filing gate (:751-774); date gate before any write (:812); artifacts and `scripts/wikilink-file.cjs` (:874); archive package (:899-1091); cross-relationship scan (:1126); speaker research with listed searches and a token (:1204-1211); F.1 next move (:1230).
- MCP route: `meeting` command `file-meeting`. Default answer: `'## File Meeting (reference only, nothing written)'` with `noWriteBanner('Nothing is written here; call artifact_file to actually file this content into the room.')` (tool-router.cjs:1901-1904). With `knowledge_type` and `claim_text`: one claim written at proposed plus a gate card (tool-router.cjs:1790-1893), write door `resolveWriteTargetOrRefusal` (tool-router.cjs:1797).
- Class: PARTIAL. The chat can file one claim per call and one artifact per `artifact_file` call. It has no extraction, no speaker step, no archive package, no date gate, no batch basket.
- Honesty: the banner is correct. `fireCascade` still runs on the no-write path (tool-router.cjs:1917), and `file-meeting` is in `WRITE_TOOLS` (tool-router.cjs:622-626).
- Recommended outcome: recipe path. Five perspective passes run in sequence by the assistant (no agents), then one F.8 basket card, then a batch of `claim_write` and `artifact_file` calls. The archive package needs a server-side step (one router branch that writes the meeting folder from supplied parts).

---

## Summary table

| Command | Kind | Class | Outcome | Defects | own_text |
|---|---|---|---|---|---|
| find-bottlenecks | methodology + engine | PARTIAL | recipe path; engine on `research_run` | 4 | PARTLY |
| find-connections | intelligence | REFERENCE-ONLY | real work on `research_run` (perspective connections) | 4 | NO |
| funding | room operation | PARTIAL | real work on `room_content` (add status, outcome, card) | 3 | n/a |
| futures | methodology + engine | NO ROUTE | recipe path; engine parts pointer | 5 | PARTLY |
| grade-grant | intelligence | NO ROUTE | server-side path on `intelligence` | 2 | YES |
| grade | intelligence | REFERENCE-ONLY | recipe path; `--full` pointer | 5 | PARTLY |
| graph | room operation | PARTIAL | keep `room_graph`; add read guard; derive pointer | 4 | n/a |
| hat-briefing | methodology view | REFERENCE-ONLY | real work on `orchestration` (hat-persistence read) | 4 | YES |
| heal | maintenance | NOT FOR CHAT | not for the chat (deprecated alias) | 1 | n/a |
| help | view | REFERENCE-ONLY | real work on `room_content` help (family list) | 3 | n/a |
| hmi-status | maintenance | NOT FOR CHAT | not for the chat (deprecated alias) | 1 | n/a |
| ignite | room operation | PARTIAL | recipe path over existing tools | 4 | n/a |
| ingest-methodology | maintenance | NOT FOR CHAT | not for the chat (maintainer write) | 1 | n/a |
| intel-pipeline | intelligence | NO ROUTE | server-side staged path; pointer until then | 4 | n/a |
| jtbd | room operation | NO ROUTE | real work on `room_state` (jtbd-state get, set) | 3 | n/a |
| leadership | methodology | REFERENCE-ONLY | recipe path | 2 | PARTLY |
| lean-canvas | methodology | REFERENCE-ONLY | recipe path | 2 | PARTLY |
| macro-trends | methodology | REFERENCE-ONLY | recipe path | 3 | PARTLY |
| map-unknowns | methodology | PARTIAL | recipe path; plan exit on `research_run` | 4 | PARTLY |

Count per class: FULL 0; PARTIAL 5; REFERENCE-ONLY 7; NO ROUTE 4; NOT FOR CHAT 3. (file-meeting addendum: PARTIAL, not counted.)

## Top defects of the batch, sorted by harm to a person

1. intel-pipeline: the default gate approves. lib/core/intel-pipeline.cjs:318. A run with no `gateFn` fetches from the web and writes the close with no human answer, while commands/intel-pipeline.md:140 says the gates are blocking.
2. futures: web search with the person's seed words and no approval card. lib/core/futures/orchestrator.cjs:1244 and 1260; rule stated at lib/core/research-corpus.cjs:27-28.
3. graph (MCP): model-written SQL runs with no read-only check. lib/core/lazygraph-ops.cjs:1052-1064; lib/mcp/tool-router.cjs:1348-1373. A write can pass around navigation.cjs. UNVERIFIED by run.
4. methodology and analysis tools: each reference read writes a "completed" step into the room, with an output path that does not exist, through a door with no registered-room check. lib/mcp/tool-router.cjs:1595 and 1642; lib/mcp/pipeline-state.cjs:161-203. The tool description says it files results (tool-router.cjs:1571).
5. find-connections: refusal with no fallback when the Brain is absent (commands/find-connections.md:66), room-derived concept sent to the Brain (:79, :86), and no chat pointer to the existing `connections` perspective (tool-router.cjs:1741).
6. grade: `scripts/compute-hsi.py` called as an executable with mode 100644 (commands/grade.md:157); calibration claim "100+ real projects" against "6 graded submissions" (commands/grade.md:81; agents/grading.md:149).
7. futures: the command has no call line, no start step and no finish step (commands/futures.md, whole file); the engine cannot be reached in a repeatable way.
8. ingest-methodology: writes to Neo4j and Pinecone, both retired (commands/ingest-methodology.md:93-101).
9. help (MCP): the chat answer holds no command list (tool-router.cjs:1133-1150).
10. Relative `require('./lib/...')` and `./room` in find-bottlenecks (:75), hat-briefing (:83-84, :146) and graph (:71): wrong room or module-not-found outside the plugin root.
11. ignite: runtime claim with no runtime caller (commands/ignite.md:51-60); typed word accepted for room creation on text surfaces (:200) against OR-4.
12. Shape declarations do not match the body in 13 of 19 commands (fields 3 above). OR-21 needs correct declarations before recipes emit shapes.

## Report fields

STATUS: DONE

CHANGED: .planning/phases/405-claude-desktop-chat-and-code/command-exam/EXAM-BATCH-3.md (new). No commit.

VERIFIED: PROVEN by read: all 19 command files in full; lib/mcp/tool-router.cjs lines 360-432, 590-1000, 1128-1262, 1346-1380, 1560-1745, 1770-1932, 2040-2246; lib/mcp/pipeline-state.cjs 60-260; lib/core/futures/orchestrator.cjs (outline plus 190-262, 334-372, 739-762, 1186-1300); lib/core/intel-pipeline.cjs 301-330. PROVEN by command: `ls commands/*.md | sort` positions; file existence of 63 referenced paths (1 missing: scripts/rs-engine.cjs, which lives at lib/core/rs-engine.cjs); `git ls-files -s scripts/compute-hsi.py` gives 100644; data/help-groups.json has 11 families; `node lib/core/repo-version.cjs` gives 2.0.0-beta.94; no route match for futures, grade-grant, jtbd, intel-pipeline, heal, hmi-status, ingest-methodology in lib/mcp.

UNVERIFIED: No command was run against a room. Not run: whether a write SQL statement passes `room_graph graph-query`; whether the host resolves `subagent_type: grading` without the `mos:` prefix; how the assistant in practice calls the futures orchestrator and `runIntelPipeline` (no call line exists; marked GUESS); whether `birth chain on runChain` has a runtime caller outside tests (grep only). file-meeting command body was read by outline only. PWS source: headings cited from grep; chapter bodies not read. The Brain tool list of the shim is taken from the tool names available to this session, not from bin/mindrian-brain-mcp-client.cjs source.

RISKS: Line numbers move with any edit of tool-router.cjs. The batch boundary differs from the brief (file-meeting is in batch 2); if batch 2 did not give it extra care, the owner-named command has only the addendum here. Defect 3 can be a false alarm if a lower layer rejects writes.

NEXT: Decide defects 1 to 4 first (three touch egress or unguarded writes); confirm that batch 2 examined file-meeting in depth.
