# EXAM-BATCH-5: commands 77 to 95 (radar to skill)

Examiner: Elephant (EGM). Date: 2026-11-27. Branch: work/405-desktop. Method: read-only. Each command file was read in full. Called scripts and MCP handlers were read at the cited lines. No script was run. No Brain or Theo tool was called.

Short names used below:
- ROUTER = lib/mcp/tool-router.cjs
- "echo" = the handler returns the command file text plus STATE.md and runs nothing.
- OR-30 field = field 10 (runs without Theo).

Facts that apply to many sections (cited once here):
- F-A. The `methodology` tool handler is an echo for every command: ROUTER:1582-1583 (`buildContext`), and its description says "Larry guides you through the selected framework and files results to your Data Room" (ROUTER:1572). No filing occurs in that handler.
- F-B. The `methodology` and `analysis` handlers record a pipeline step on every call, before any work: `pipelineState.recordStep(roomDir, command, outputPath)` (ROUTER:1595, ROUTER:1642). The recorded output path (`analysis/<command>-output.md`) is a file that no code writes. This is a room-state write with no card.
- F-C. Completion text after an echo: "Methodology complete - analyze room..." (ROUTER:1612), "Scenarios mapped..." (ROUTER:1658), "Root causes identified..." (ROUTER:1660), "Analysis complete..." (ROUTER:1668), "Room operation complete - check status" (ROUTER:2228), "Operation complete - check room status" (ROUTER:2230).
- F-D. Stale tool names in `allowed-tools`. The plugin Brain tools are named `mcp__plugin_mos_mindrian-brain__brain_*` (see agents/*.md). Command files use `mcp__mindrian-brain__*`, and `read_neo4j_cypher` does not exist on the shim. Effect: one more permission prompt, or a tool that cannot be called.
- F-E. CLI scripts take `--room <dir>` or `MINDRIAN_ROOM` or `process.cwd()`. No registered-room check was found in scripts/rs-*-command.cjs, scripts/scientific-roadmap.cjs, scripts/compute-meetings-intelligence, scripts/generate-export.cjs. OR-11 is not met on these paths. The write guard of each MCP tool was not traced (UNVERIFIED).

---

## 77. radar

1. Job: help_jtbd says "Get a radar view of where your room is strong + weak" (radar.md:4). The body tracks new Claude Code capabilities (radar.md:50). Kind: developer or maintenance.
2. Terminal path: read references/capability-radar/capabilities-index.md and changelog-cache.md (radar.md:62-63); optional STATE.md read. `--fetch`: `node scripts/radar-changelog-slice.cjs --list`, card, then `--approve <token>` (radar.md:76-78); fallback WebFetch of a fixed GitHub URL (radar.md:81). Writes data/capability-ledger.json and references/capability-radar/changelog-cache.md (radar.md:90-94); runs `node tests/test-265-capability-ledger-schema.cjs` (radar.md:110).
3. Decision moments: fetch go-ahead card (radar.md:77, an approve or reject); domain pick card (radar.md:119, F.1). Declared F.8 (radar.md:8). MISMATCH: no basket exists.
4. MCP route: `export` tool, command `radar`. Echo. Deciding line: `noWriteBanner('Nothing is rendered here; run /mos:radar on the CLI...')` (ROUTER:1984). The tool description calls radar "a scored-dimension chart" (ROUTER:1961).
5. Chat blockers: bash script, network fetch, writes into the plugin directory (not the room), a test file run.
6. Honesty: radar.md:4 and ROUTER:1961 promise a room strength view. No code delivers it. data/publish-needs.json:38 routes the job "show me where I'm weakest" to `/mos:radar`. A person who asks for the weak points of the room gets Claude changelog news.
7. Boundaries: Part 8: no Brain call; fetch sends no room data (radar.md:74). Part 9: no claim. Rooms rule: writes go to plugin files, not a room.
8. Framework: none. Not a method. PWS source: not applicable.
9. Verdict: NOT FOR CHAT. Reason: maintainer tool that edits plugin source files. Defects: (a) job text and job map point to the wrong capability (radar.md:4, data/publish-needs.json:38, ROUTER:1961); (b) declared F.8 is wrong (radar.md:8); (c) on a user install the ledger write lands in the plugin cache and tests/ may not ship (GUESS).
10. Runs without Theo: (a) no Theo call. (b) n/a. (c) nothing.

## 78. reanalyze

1. Job: "analyze that meeting again against the current room" (reanalyze.md:14-15). help_jtbd says "a single artifact or section" (reanalyze.md:4); the body re-runs ALL meetings (reanalyze.md:58). Kind: room operation.
2. Terminal path: check `room/meetings/` (reanalyze.md:68); read `room/MEETINGS-INTELLIGENCE.md`; run `bash scripts/compute-meetings-intelligence room/` (reanalyze.md:93), which executes python3 (scripts/compute-meetings-intelligence:11) and writes MEETINGS-INTELLIGENCE.md and action-items.md into the room (script lines 6, 242); show the before and after counts.
3. Decision moments: none in the body. Declared F.8 (reanalyze.md:8). MISMATCH. The script overwrites two room files with no card.
4. MCP route: `orchestration`, command `reanalyze`. Echo through the generic fallback. Deciding line: ROUTER:2230 "Operation complete - check room status". `reanalyze` is not in the NOT EXECUTED set (ROUTER:576-586).
5. Chat blockers: bash, python3.
6. Honesty: the chat answer says "Operation complete" and nothing ran (ROUTER:2230). help_jtbd scope is wrong (reanalyze.md:4).
7. Boundaries: Part 8: local only. Part 9: no claim node; a derived file is overwritten with no card. Rooms rule: hard-coded legacy `room/` path (reanalyze.md:68, 80, 93); a room under ~/MindrianRooms is not found unless the session cwd is that parent (F-E).
8. Framework: `framework: null`. Not a method.
9. Verdict: REFERENCE-ONLY. Outcome: real work on the existing `orchestration` tool: add a `reanalyze` branch that spawns scripts/compute-meetings-intelligence on the session-bound room (the pattern of the `rooms-open` branch, ROUTER:2124) and returns the real counts; until then add `reanalyze` to `UNIMPLEMENTED_MUTATING_ORCHESTRATION`. Defects: legacy path (reanalyze.md:68, 93); false completion (ROUTER:2230); wrong help_jtbd (reanalyze.md:4); F.8 with no fork (reanalyze.md:8); footer names `/mos:speakers` and `/mos:dashboard` (not checked).
10. Runs without Theo: (a) no Theo call. (b) n/a. (c) nothing.

## 79. research

1. Job: "gather sourced findings and match each to a place in my room; file only the findings I approve" (research.md:32-33). Kind: intelligence or research.
2. Terminal path, four modes.
   - Topic: `extractContext` (research.md:230-238), `runSourceLens` (research.md:263-272, cache first, then `fetchCorpus`), top 5, `buildFilingSelector` per finding (research.md:307-313), `wireAccept / wireReject / wireDefer` (research.md:336-349) writing a proposed EvidenceClaim node and edges.
   - URL: F.1 readback card, `ingestUrl` (research.md:160-166), degrade ladder to WebFetch, then a gated manual rung.
   - Plan-run quick: scripts/research-planner.cjs `pending`, `plan`, `status`, `grant approve`, `run-quick`, `basket`, `file-run` (research.md:403-534).
   - Plan-run deep: `review approve`, loop `deep-next`; at `dispatch_lanes` one Agent call per lane with `subagent_type: research-lane-analyst` (research.md:502); `deep-record`, `deep-followups`, `deep-extend`, `deep-counterevidence`, `deep-synthesize`.
3. Decision moments: declared hitl_stages F.6, F.3, F.0, F.8, F.1, F.1 (research.md:7-25). Found in the body and NOT declared: URL readback card F.1 (research.md:143-152); manual rung approval (research.md:197-200); topic-mode filing is one F.1 card per finding (research.md:301-329) while the declared filing stage is F.8; no approval card before the topic-mode fetch (research.md:257-272).
4. MCP route: three doors.
   - `intelligence` command `research`: real fetch, no filing. Deciding line: "Stage 6 ... and Stage 7 ... are NOT run here" (ROUTER:848-855) and the answer text "this pipeline surfaces findings, it does not auto-file them" (ROUTER:920).
   - `research_run` (lib/mcp/tools/research.cjs:752-768): plan, grant, run_quick, deep_plan, basket, file, pending. Deciding line for deep: "The deep research run itself executes in Claude Code, not in this chat" (research.cjs:359).
   - URL mode: no MCP route.
5. Chat blockers: agent fan-out (deep lanes); bash for `revise`, `escalate`, `never-do add`, `next-framework` (no op in research.cjs:752-768); Write of scratch JSON files.
6. Honesty: research.md:578-582 says on Desktop "the F.1 gate renders via AskUserQuestion; wiring lands in the shared `00_Context/` room state". No MCP path wires topic-mode findings. research.md:457 states a known limit plainly (good).
7. Boundaries: Part 8: only the generic `brain` lens (research.md:586-589); deep lane prompts carry four fields only (research.md:502). Part 9: EvidenceClaim lands proposed (research.md:337); plan-run filing needs a card (research.md:539). Topic-mode MCP fetch runs with no card. Rooms rule: CLI uses `MOS_ROOM_DIR` or `--room` (F-E).
8. Framework: "Hypothesis-Driven Problem Solving". The command is a pipeline, not that method. PWS source: the term appears in chapters/validate-the-problem.md and chapters/disaggregate-the-problem.md; no chapter of that name was found.
9. Verdict: PARTIAL. Outcome: real work on existing tools: add a filing leg for topic-mode findings to `research_run` op `file` or a `gate_answer` approve branch, reusing `wireAccept/wireReject/wireDefer` (lib/core/findings-wirer.cjs); add ops for `revise` and `escalate`; deep runs stay a pointer (blocker: lane analysts are agents). Defects: false Desktop text (research.md:578-582); undeclared gates (research.md:143, 197); no step tells how to set `MOS_ROOM_DIR` and `MOS_SESSION_ID` (research.md:233-235).
10. Runs without Theo: (a) only the `brain` lens; on failure "the research still runs; only the `brain` lens degrades" (research.md:610-611). (b) n/a as a method; the seven Scientific Roadmapping operations are listed at research.md:551-559. (c) nothing needed.

## 80. room

1. Job: "open the room with its governing question and the history of it" (room.md:16-17). Kind: room operation and view.
2. Terminal path, by subcommand: `view`: `bash scripts/resolve-room`, `bash scripts/serve-dashboard` (room.md:78, 92). `overview`: read STATE.md and each ROOM.md, render a tree. `<section>`: read ROOM.md, MINTO.md, entries. `checks / claim / check`: `node scripts/claim-checks.cjs portrait|list|show|options|record` (room.md:279-280, 318, 350, 375). `question`: `node scripts/room-question.cjs show|history|origins|set|cancel` (room.md:422, 445, 452-457, 473). `add`: `mkdir -p "room/{path}"` and Write ROOM.md (room.md:504). `linkify`: `node scripts/mindrian-tools.cjs room linkify` (room.md:554), edits room files in place. `export`: `node scripts/generate-export.cjs "./room"` (room.md:589).
3. Decision moments: claim pick card; four cards in `check` (room.md:353-356); disputed card (room.md:362); origin card (room.md:454); change-account card with three options (room.md:461); linkify typed `y/N` (room.md:546). Declared F.1 (room.md:9). MISMATCH: `check` is an ordered walk of cards; linkify is an approve or reject fork asked as plain text, not a card; `add` writes with no question.
4. MCP route: not in a router enum. Served under other names: `room_state` (status, analyze), `question_read` and `question_set` (lib/mcp/tools/question.cjs:65, 106), `claim_read` and `claim_verify` (lib/mcp/tools/claim-verify.cjs:63, 140), `room_artifact`, `view_compile`. `add`, `linkify`, `export`, `view`: no MCP route.
5. Chat blockers: local web server (`view`), bash, in-place file rewrite, HTML file output.
6. Honesty: `/mos:room view` says "Check your browser" with no check that the server started (room.md:97). The footer offers `/mos:open` (room.md:253); commands/open.md does not exist.
7. Boundaries: Part 8: local only. Part 9: `check` never changes review_status (room.md:386); the question account is the officer's own words (room.md:462). Rooms rule: `add` and `export` use the legacy `room/` and `./room` paths (room.md:504, 589), not the path that `resolve-room` returned.
8. Framework: none.
9. Verdict: PARTIAL. Outcome: real work on existing tools (question_*, claim_*, room_state, room-dashboard view); `add`, `linkify`, `export`, `view` become a pointer (blockers: in-place rewrite, local server). Defects: dead command `/mos:open` (room.md:253); legacy paths (room.md:504, 589); `argument-hint` omits view, add, linkify, export (room.md:5); linkify gate is text only (room.md:546).
10. Runs without Theo: (a) no Theo call. (b) n/a. (c) nothing.

## 81. rooms

1. Job: "list, switch and archive my rooms" (rooms.md:13). Kind: room operation.
2. Terminal path: `list`: `bash scripts/room-registry list` (rooms.md:87). `new`: slug check; legacy adopt card; `resolve-room $PWD --adopt` (rooms.md:179); copy ICM templates; then "routes to /mos:ignite" (rooms.md:237-239); Steps 3 to 6 remain in the file as "scaffold backend". `open`: `room-registry read`, `set-active` (rooms.md:289, 313). `close`: `room-registry update <name> status parked`, then an inline python3 block that rewrites registry.json (rooms.md:368-375). `archive`: `room-registry archive`. `where`: `get-active`, `read`. `git-setup`: `scripts/git-ops init`, `gh repo create --private --push` (rooms.md:549), `git commit`, `push`. `organize`: honest "not yet implemented" (rooms.md:662).
3. Decision moments: adopt card (rooms.md:174-176, approve or reject); archived-room confirm (rooms.md:305); archive-active confirm (rooms.md:417); GitHub repo offer (rooms.md:545); F.1 next-move cards on `list` and `where`. Declared F.1 (rooms.md:9). MISMATCH: three approve or reject forks; two of them are plain text.
4. MCP route: `orchestration` commands rooms-list, rooms-new, rooms-open, rooms-close, rooms-archive, rooms-where. Only `rooms-open` executes ("rooms-open EXECUTES", ROUTER:2105-2124). rooms-new, rooms-close, rooms-archive get "NOT EXECUTED" (ROUTER:2193). rooms-list and rooms-where are an echo that ends with "Room operation complete - check status" (ROUTER:2228). Dedicated tools do the real work: `room_list`, `room_create` (approval gate), `room_bind`.
5. Chat blockers: bash, python3, git, gh, network push.
6. Honesty: rooms-list and rooms-where return the manual and say "complete" (ROUTER:2228). The `new` section holds two paths (ignite routing and the old Steps 3 to 6 with "Room created") in one file (rooms.md:201-279).
7. Boundaries: Part 8: none. Part 9: none. Rooms rule: this command IS the registry. `close` Step 3 writes registry.json by hand with python3 (rooms.md:368-375); the same file forbids that ("do not write the registry by hand", rooms.md:250). `git-setup` pushes the whole room to GitHub after one text question.
8. Framework: none.
9. Verdict: PARTIAL. Outcome: real work on existing tools: make `rooms-list` and `rooms-where` call the functions behind `room_list` and the session binding; add `rooms-close` and `rooms-archive` branches on `orchestration` that reuse the `rooms-open` pattern (ROUTER:2124) with a gate card; `git-setup` stays a pointer. Defects: hand-written registry (rooms.md:368-375); contradictory `new` steps (rooms.md:237 against 241-279); argument-hint lists `switch` and `park`, which are not subcommands (rooms.md:5, 64).
10. Runs without Theo: (a) no Theo call. (b) n/a. (c) nothing.

## 82. root-cause

1. Job: "trace it back through repeated why questions and cause diagrams; treat the cause instead of the recurrence" (root-cause.md:11-12). Kind: methodology for a person.
2. Terminal path: read references/methodology/root-cause.md, voice-dna.md, STATE.md (root-cause.md:70-72); ask quick or deep (root-cause.md:76); follow the phases; write the artifact after "File this to problem-definition?" (root-cause.md:83). Optional research planner: `research-planner.cjs pending`, Write question-set.json to a scratch folder, `research-planner.cjs plan ... --mode quick|deep` (root-cause.md:95, 107), then hand the run id to `/mos:research`.
3. Decision moments: quick or deep; file approval; next-method offer; research offer; plan card. Declared F.9 (root-cause.md:7). PARTLY RIGHT: the walk is ordered, and the filing approval (F.0) and plan card are not declared.
4. MCP route: `analysis`, command `root-cause`. Echo: `buildContext(pluginRoot, roomDir, command, context)` (ROUTER:1673). It records a pipeline step first (F-B) and ends "Root causes identified - trace causal chains" (ROUTER:1660). The research part has a real route: `research_run` op `plan` (root-cause.md:111).
5. Chat blockers: none for the method (conversation plus one file write through `artifact_file`). The scratch-file step needs Write; `research_run` takes `question_set` as an argument, so that blocker is closed.
6. Honesty: F-B and F-C apply. root-cause.md:86 offers `/mos:find-bottlenecks` as "connects"; fine.
7. Boundaries: Part 8: no Brain call in the command; slots hold terms only (root-cause.md:98). Part 9: the artifact waits for a yes; no claim node. Rooms rule: filing path is Larry's Write tool into `room/` (F-E).
8. Framework: "Root Cause Analysis", "5 Whys Technique", "Systems Thinking". Ordered steps: YES. The reference holds four phases (DETECT, ANALYZE, CORRECT, EMBED; references/methodology/root-cause.md:66-101) and five methods. PWS source holds the method: chapters/root-cause-and-the-vital-few.md, heading "Root Cause and the Vital Few: 5 Whys and the 80/20 Rule" (line 93) and "5 Whys: walking down the chain" (line 119); chapters/fast-diagnostic-moves.md "Five Whys" (line 160).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (four step cards, file through `artifact_file`). Defects: false completion and phantom pipeline step (ROUTER:1642, 1660); `produces: room/**/root-cause/*` (root-cause.md:26) against "File this to problem-definition" (root-cause.md:83), consistent only if a subfolder is used (not stated).
10. Runs without Theo: (a) no step calls Theo. (b) PARTLY: the command file holds no steps; the shipped reference file holds them in full (phases, order, end state per phase, template). (c) Declare the reference file as the own-text source and print the label when Theo steps are absent.

## 83. rs-experts

1. Job: "find the authors in my local papers who link to that gap" (rs-experts.md:11). Kind: intelligence (local read).
2. Terminal path: `node scripts/rs-experts-command.cjs "<topic>" [--limit N] [--json]` (rs-experts.md:93). Audit of the topic, read-only open of room.db, match on Paper title and abstract, follow AUTHORED_BY and AFFILIATED_WITH (rs-experts.md:75-78). No write.
3. Decision moments: none. Declared F.8 with why "A synthetic expert panel is generated" (rs-experts.md:7-8). MISMATCH: the why text describes another feature; the command generates nothing.
4. MCP route: dedicated tool `rs_experts_find` (lib/mcp/tools/rs-experts-find.cjs:76), read-only door `openRoomDbReadOnlyForCaller` (line 53). Real work. Deciding line: "use `rs_experts_find` with a bound session and topic" (rs-experts.md:92).
5. Chat blockers: none.
6. Honesty: good. The file states that a match "does not establish current expertise" (rs-experts.md:65).
7. Boundaries: Part 8: local only; the Brain tool was removed on purpose (rs-experts.md:31-33). Part 9: no write. Rooms rule: MCP needs a bound or pinned room; CLI uses `MINDRIAN_ROOM` or cwd.
8. Framework: "Reverse Salient Analysis" is declared; the command is a lookup, not that method. `produces: room/**/rs-experts/*` (rs-experts.md:24) and `filing: fileEvidenceWithReadback` (rs-experts.md:43) are false: nothing is filed.
9. Verdict: FULL. Outcome: keep; add a result card. Defects: stale hitl_why (rs-experts.md:8); false `produces` and `filing` (rs-experts.md:24, 43); duplicate "CLI" bullet (rs-experts.md:91, 93).
10. Runs without Theo: (a) no Theo call. (b) n/a (lookup). (c) nothing.

## 84. rs-explain

1. Job: "ask in plain language and get an answer grounded in my graph" (rs-explain.md:13). Kind: intelligence.
2. Terminal path: the file gives a synopsis and no command line. The script is scripts/rs-explain-command.cjs (GUESS that Larry finds it). Steps in the script: `translate()` (line 234), SQL on room.db (lines 105-115), Cypher through `brainClient.query(bundle.cypher, bundle.cypher_params)` (lines 123-125), a generic `brainClient.ask` (line 161), then `explain()` renders one of 16 fixed templates.
3. Decision moments: none in the body. Declared F.1 (rs-explain.md:7). The footer verbs are text.
4. MCP route: no MCP route. rs-explain.md:96 says "Desktop MCP: structured JSON via `--json`"; no tool calls the script.
5. Chat blockers: bash.
6. Honesty: rs-explain.md:65 and :9 say the answer is "triangulated across room.db, Aura and the methodology Brain". The "Aura" leg calls the Brain client (script line 125); no Aura session exists in the script. The Brain holds no RSDiscovery or Author data, so that leg returns nothing or an error.
7. Boundaries: Part 8 RISK. The Cypher templates are room-scoped: `MATCH (rs:RSDiscovery {room_slug: $room_slug})` and `WHERE p.topic = $topic` (lib/core/rs-nl-to-query.cjs:206, 218-219). The script sends them, with the room slug and the user topic as params, to `brain_query` (script line 125; lib/core/brain-client.cjs:859-863). The first guard classifies the cypher text only (brain-client.cjs:825); the `callTool` belt classifies all args (brain-client.cjs:502) and blocks only a content-set hit. Whether a room slug passes was not run (UNVERIFIED). Part 9: no write. `produces` and `filing` are declared (rs-explain.md:24, 43) and nothing is filed.
8. Framework: "Reverse Salient Analysis". Not a method walk. PWS source: chapters/nested-hierarchies.md "The method: map up and down, then find the reverse salient" (line 209); chapters/week-07-combining-tools.md "Reverse Salient" (line 81).
9. Verdict: NO ROUTE. Outcome: pointer with the technical blocker (bash script), and remove the Cypher leg first. A later read tool can reuse `translate()` and `explain()` on the read-only door; that is a new tool and needs a ruling. Defects: room-scoped Cypher sent to the Brain (script 123-125); no invocation line in the command file; stale tool names (rs-explain.md:31-32, F-D); false Desktop claim (rs-explain.md:96).
10. Runs without Theo: (a) the Brain leg; on failure the script marks `_brain_degraded` and continues with local rows (script 183-200); for a Brain-only intent the file shows "Brain offline; methodology answer unavailable" (rs-explain.md:133). (b) n/a (query tool). (c) nothing; the local leg already runs alone.

## 85. rs-fetch

1. Job: "run the whole discovery from papers to cross field matches to a thesis" (rs-fetch.md:19). help_jtbd says "Fetch the latest reverse salient analysis for your room" (rs-fetch.md:4); the command takes a topic and fetches from the web. Kind: intelligence or research.
2. Terminal path: no command line in the file; the script is scripts/rs-fetch-command.cjs, which calls `runDiscovery` in scripts/rs-discovery-engine.cjs. Chain: input audit, `chainFeeder.lookupUpstream` (Brain), domain analysis, query matrix, fetchers (academic through `fetchCorpus`, patents, industry, experts; engine lines 96, 110-114), preprocess, score, classify, thesis, commercial, then write to Aura or to room.db through `rs-sqlite-mirror` (engine 606-644), mind map, chain feeder. Room dir: `MINDRIAN_ROOM || process.cwd()` (rs-fetch-command.cjs:137).
3. Decision moments: one, the pause state (rs-fetch.md:68). Declared F.2 and F.9 stages (rs-fetch.md:7-13). MISMATCH: the stages run with no card; `AskUserQuestion` is not in allowed-tools (rs-fetch.md:34-39); no approval before the web fetch or before the room write.
4. MCP route: no MCP route. rs-fetch.md:92 says "The MCP wrapper consumes the bundle"; no wrapper exists in ROUTER or lib/mcp/tools.
5. Chat blockers: bash, network fetch to several sources, a long job, an optional Aura driver.
6. Honesty: the MCP wrapper claim (rs-fetch.md:92); "17 phase modules" and "Three graphs queried" voice line (rs-fetch.md:97, 126) when Aura is absent (the engine then prints "no Aura driver available", engine 630).
7. Boundaries: Part 8: the topic is audited; Brain is reached only through `lookupUpstream` (rs-fetch.md:98). Topic-derived queries go to public indexes with no approval card; the plan-run mode of `/mos:research` requires one (research.md:429). Part 9: the discovery row is written with no card. Rooms rule: cwd fallback can create or write a room.db in any folder (rs-sqlite-mirror opens with `openRoomDb`, lib/core/rs-sqlite-mirror.cjs:385).
8. Framework: "Reverse Salient Analysis". The pipeline is automated, so step cards do not fit; a progress card fits. PWS source: as in section 84.
9. Verdict: NO ROUTE. Outcome: server-side path: a background job on the local MCP server (the `eureka_capability_start` job pattern) behind one approval card that lists the searches; until then a pointer. Defects: no approval before egress and write; false wrapper claim (rs-fetch.md:92); stale tools `brain_query`, `read_neo4j_cypher` (rs-fetch.md:38-39); no firing block and no card tool; wrong help_jtbd (rs-fetch.md:4).
10. Runs without Theo: (a) Phase 0 `lookupUpstream`; when Brain is unreachable "the chain-feeder returns `{state: 'ready'}` and the orchestrator continues without RECOMMENDED markers" (rs-fetch.md:87). (b) n/a (engine, not a text method). (c) nothing.

## 86. rs-thesis

1. Job: "read back its thesis in plain language" (rs-thesis.md:13). Kind: intelligence (local read).
2. Terminal path: scripts/rs-thesis-command.cjs reads `rs_discoveries` by id from room.db, tier0 only (rs-thesis.md:77). No write. The file has no command line (synopsis only).
3. Decision moments: none. Declared F.9, "assembled through ordered stages" (rs-thesis.md:7-8). MISMATCH: it is a lookup (the file says so at rs-thesis.md:9).
4. MCP route: dedicated tool `rs_thesis_read` (lib/mcp/tools/rs-thesis-read.cjs:104), read-only door (line 59). Real work. Deciding line: "call `rs_thesis_read` with `discovery_id`" (rs-thesis.md:93).
5. Chat blockers: none. A person must know the discovery id; no list tool was found (GUESS: `room_search` can find it).
6. Honesty: good. `produces` and `filing` are declared and nothing is filed (rs-thesis.md:24, 44).
7. Boundaries: Part 8: local only (rs-thesis.md:98). Part 9: no write. Rooms rule: MCP refuses an unbound session (rs-thesis.md:101).
8. Framework: "Reverse Salient Analysis"; a read, not a method.
9. Verdict: FULL. Outcome: keep; add a way to list discovery ids. Defects: wrong F.9 (rs-thesis.md:7-8); false `produces` (rs-thesis.md:24); `--tier` flag kept with one legal value (rs-thesis.md:72).
10. Runs without Theo: (a) no Theo call. (b) n/a. (c) nothing.

## 87. scenario-plan

1. Job: "build a grid of scenarios and name each one; plan for the world I do not expect" (scenario-plan.md:11-12). Kind: methodology for a person.
2. Terminal path: read references/methodology/scenario-plan.md, voice-dna.md, STATE.md (scenario-plan.md:72-74); quick or deep; walk the phases; write the artifact after "File this to market-analysis?" (scenario-plan.md:85); offer to add the top problems to the Opportunity Bank "with an HSI score" (scenario-plan.md:87).
3. Decision moments: quick or deep; pick two uncertainties; file approval; bank offer; next method. Declared F.5 (scenario-plan.md:7). MISMATCH in part: the four quadrants are built, not chosen among; the real forks are an ordered walk plus two approvals.
4. MCP route: `analysis`, command `scenario-plan`. Echo (ROUTER:1673), phantom pipeline step (ROUTER:1642), then "Scenarios mapped - identify root causes of key risks" (ROUTER:1658).
5. Chat blockers: none for the method. The bank add has a tool (`room_content` file-opportunity).
6. Honesty: F-B, F-C. The bank offer promises "an HSI score" (scenario-plan.md:87); no step computes one. The closing example names `/mos:research` as the connected method (scenario-plan.md:89) while the same paragraph says the chain feeds the Futures Wheel.
7. Boundaries: Part 8: no Brain call. Part 9: artifact waits for a yes. Rooms rule: Write tool into `room/` (F-E).
8. Framework: "Scenario Planning". Ordered steps: YES, seven phases (references/methodology/scenario-plan.md:34-96), each with an end state; a strong recipe candidate. PWS source holds it under the other name: chapters/week-02b-scenario-analysis.md, heading "Scenario Analysis: Four Futures Beat One Prediction" (line 161).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (seven step cards; file through `artifact_file`; bank through `room_content` file-opportunity). Defects: false completion (ROUTER:1658); HSI score promise (scenario-plan.md:87); `produces: room/**/scenarios/*` against filing to market-analysis (scenario-plan.md:26, 85); framework name differs from the PWS name (the file notes it at scenario-plan.md:66).
10. Runs without Theo: (a) no step calls Theo. (b) PARTLY: the command file lists the arc in one line (scenario-plan.md:68); the reference file holds the full steps. (c) Bind the reference file as own text and add the label.

## 88. scheduled-tasks

1. Job: "define a recurring job that runs on a schedule against the room" (scheduled-tasks.md:14). Kind: room operation (scheduler definition).
2. Terminal path: none. The file is a definition sheet of six tasks with code fragments: `writeBriefing` (scheduled-tasks.md:74-75), `getPredictionDeadlines`, `buildCompetitorQueries` plus WebSearch, `scanAndFileGrants`, `buildNewsQueries`, and `node scripts/scout-cadence-runner.cjs "$ROOM_DIR" --force` (scheduled-tasks.md:270). No step registers a task. The file says "These tasks don't run on CLI" (scheduled-tasks.md:288).
3. Decision moments: none in the body. Declared F.1 "confirm a schedule change" (scheduled-tasks.md:8-9). MISMATCH: no step changes a schedule; the config block is described, never written (scheduled-tasks.md:298-312).
4. MCP route: `orchestration`, command `scheduled-tasks`. Echo, then "Operation complete - check room status" (ROUTER:2230).
5. Chat blockers: no scheduler API is called by any code found; the cadence runner needs bash and python.
6. Honesty: "Tasks register in Cowork's built-in scheduler" (scheduled-tasks.md:292) and "Larry references these definitions to register and execute scheduled work" (scheduled-tasks.md:53): no code does this (GUESS based on the file and ROUTER; a repo-wide search was not run). Cowork merged into chat (decisions.md row 4), so `surface: cowork` (scheduled-tasks.md:19) names a surface that changed. "All tasks are enabled by default" (scheduled-tasks.md:314) is not backed by a step.
7. Boundaries: Part 8: Task 3 builds web queries from tracked competitor names (public handles). Task 4 sends room domain keywords to grant APIs (scheduled-tasks.md:183-184) with no card. Part 9: files land in `room/intelligence/` unattended. Rooms rule: not stated.
8. Framework: none.
9. Verdict: REFERENCE-ONLY. Outcome: not for the chat until a real scheduler path exists; the reason is that no code registers or runs a task from this command on any surface. Defects: false completion (ROUTER:2230); promise with no code (scheduled-tasks.md:53, 292); `PLUGIN_ROOT="$(dirname "$(readlink -f "$0")")/.."` (scheduled-tasks.md:269), a pattern that rooms.md:199 says resolves to the shell binary; stale tools (scheduled-tasks.md:26-27, F-D); help_jtbd says "View and manage" (scheduled-tasks.md:4) and nothing is managed.
10. Runs without Theo: (a) no Theo call (the cadence runner is zero-egress, scheduled-tasks.md:273). (b) n/a. (c) nothing.

## 89. scientific-roadmap

1. Job: "find the limits that are only assumed and rank them by what they unlock; turn the top limits into testable hypotheses" (scientific-roadmap.md:35-36). Kind: methodology for a person.
2. Terminal path: `node scripts/scientific-roadmap.cjs start --room <dir>` (scientific-roadmap.md:107); entry card; `stage --state --input` per step with outcome JSON written by the Write tool (scientific-roadmap.md:125, 135); systems-pass card; limiter basket; ranking card; `question-set` and `plan` (scientific-roadmap.md:166-167); F.6 card; hand-off to `/mos:research`; `basket` and `file` (scientific-roadmap.md:177, 183). Run state: `<room>/.mindrian/scientific-roadmap/<run_tag>.json` (scientific-roadmap.md:100).
3. Decision moments: declared hitl_stages F.1, F.9 with F.0, F.1, F.4, F.8, F.0, F.6, F.8 (scientific-roadmap.md:7-31). The body matches each stage. One more card is not declared: the bound-inputs offer (scientific-roadmap.md:151, F.1).
4. MCP route: `methodology`, command `scientific-roadmap`: echo plus a real read-only status block (`scientificRoadmapStatus`, ROUTER:795-823; called at ROUTER:1587-1588). Gates through `gate_render` and `gate_answer`; plan through `research_run` op `plan`. Deciding line: "Filing research-plan/PLAN.md runs in Claude Code" (ROUTER:796). No MCP route records a step outcome (`stage`), builds the `question-set`, or files.
5. Chat blockers: bash for `stage`, `question-set`, `basket`, `file`; Write of JSON files; Theo steps (see field 10 and OR-28).
6. Honesty: good. The file states the gap ("no MCP door files a plan", scientific-roadmap.md:200). F-A and F-B apply to the MCP answer (ROUTER:1595, 1612 "Methodology complete").
7. Boundaries: Part 8: "only the framework name crosses to Theo" (scientific-roadmap.md:204; ROUTER:787-788). Part 9: "everything lands as proposed" (scientific-roadmap.md:186); each step has an approve, reject or defer card. Rooms rule: CLI `--room` path (F-E).
8. Framework: "Scientific Roadmapping", "Hypothesis-Driven Problem Solving", "Reverse Salient Analysis". Ordered steps: YES, and already gate by gate; the best fit for the framework player card. PWS source holds it: chapters/scientific-roadmapping.md, heading "Scientific Roadmapping: From a Disputed Dream to a Ranked List of Bottlenecks" (line 88). references/methodology/scientific-roadmap.md does not exist; `loadReference` falls back to the command file (ROUTER:751-755).
9. Verdict: PARTIAL. Outcome: recipe path on the framework player card, with the run state written by a server-side call of the `stage` and `file` functions of scripts/scientific-roadmap.cjs (existing lib under lib/core/research-planner/); OR-28 applies (the assistant copies the steps, label "relayed by the assistant"). Defects: no MCP door for step outcomes (state is lost in chat); undeclared card (scientific-roadmap.md:151); comment says "two frameworks (dual-framework)" and the list has three (scientific-roadmap.md:49-53).
10. Runs without Theo: (a) `start` and every step read Theo (lib/core/research-planner/sr-steps.cjs). On failure the command REFUSES: "say exactly 'Theo has not authored this step yet'. Offer `/mos:research` directly ... and stop ... no step content is ever written from memory" (scientific-roadmap.md:113; constant at sr-steps.cjs:40). (b) NO for the command file: it names the stages and holds no step text. A seven-operation outline exists in research.md:551-559. (c) Ship a method text for the steps (own words, from the outline at research.md:551-559) and change the refusal at scientific-roadmap.md:113 and 138 to "run from own text with the label". This reverses a written rule of the file; OR-30 is the authority.

## 90. score-innovation

1. Job: "rank them by how surprising each combination is; back the one that is truly novel" (score-innovation.md:13-14). Kind: methodology for a person.
2. Terminal path: read references/methodology/score-innovation.md, voice-dna.md, STATE.md, all room sections (score-innovation.md:68-71); quick or deep; a conversation with "No computation, no algorithms" (score-innovation.md:77); write the artifact after "File this to problem-definition?" (score-innovation.md:84).
3. Decision moments: quick or deep; file approval; next-method offer. Declared F.8 "six HSI components are graded independently" (score-innovation.md:7-8). MISMATCH: the reference has five ordered phases (references/methodology/score-innovation.md:35-82) and no basket of six components appears in the body.
4. MCP route: `methodology`, command `score-innovation`. Echo (ROUTER:1582-1583), phantom step (ROUTER:1595), "Methodology complete" (ROUTER:1612).
5. Chat blockers: none.
6. Honesty: description "Score cross-domain innovation via HSI" (score-innovation.md:3) and teaching "runs HSI scoring ... The math reveals which idea is actually novel" (score-innovation.md:20). The body says no computation runs (score-innovation.md:77). A person gets a judgement that carries the name of a computed index. F-A to F-C apply.
7. Boundaries: Part 8: no Brain call. Part 9: artifact waits for a yes. `produces: room/opportunity-bank/hsi-scores/*` (score-innovation.md:24); the body files to problem-definition (score-innovation.md:84); the reference says default room "(all rooms)" (reference line 140-142). Three different targets.
8. Framework: "HSI Semantic Surprise Analysis Assistant". Ordered steps: YES, five phases. PWS source: no chapter or heading with this framework name was found; chapters/cross-domain-innovation.md exists on the topic. The name looks like an old bot name, not a method name (GUESS).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (five step cards), with the label "judgement, not computed" and a pointer to `research_run` op `perspective_recall` perspective `hsi` for the computed read. Defects: computed-score promise (score-innovation.md:3, 20); three filing targets (score-innovation.md:24, 84); wrong F.8 (score-innovation.md:7); `fits_domains: []` (score-innovation.md:16); framework name not in the PWS source.
10. Runs without Theo: (a) no step calls Theo. (b) PARTLY: steps live in the reference file, not the command file. (c) Bind the reference file as own text and add the label.

## 91. scout

1. Job: "start the watch checks across the room; learn about changes before I go looking" (scout.md:12-13). help_jtbd says "Scout the competitive landscape for a specific axis" (scout.md:4), which is one of seven modes. Kind: intelligence and room operation.
2. Terminal path: Step 0 resolves `PLUGIN_ROOT` from `$0` (scout.md:101-103). Then `sentinel-snapshot`, `sentinel-health-check`, `sentinel-deadline-monitor` (scout.md:114, 126, 139). Step 4: one Task call per competitor, `subagent_type: competitor-watch-fetcher`, at most 5 (scout.md:174, 202-203); `consolidateCompetitorFindings`; write `room/.intelligence/competitors-YYYY-MM-DD.md` (scout.md:224). Step 5: `check-hsi-deps`, `python3 scripts/compute-hsi.py`, `rs-engine.cjs runModeInternal`, `node scripts/hsi-to-graph.cjs --stamp` (scout.md:266-293). Step 5b: `scout-telemetry-aggregator.cjs`. Under `hsi` only: plan-run route with `perspective-recall`, F.6 card, `review approve`, `run-quick`, F.8 basket, `file-run` (scout.md:338-375).
3. Decision moments: F.6 plan card, F.0 re-ask card, F.8 basket, all in the `hsi` route. None before the competitor web searches (scout.md:168-200). Declared F.8 (scout.md:8). MISMATCH: three shapes are in the body; the competitor egress has no card.
4. MCP route: `orchestration` commands scout, scout-health, scout-deadlines, scout-competitors, scout-hsi, scout-snapshot. All are an echo with "NOT EXECUTED" (ROUTER:2193). scout-hsi adds a pointer: "call research_run with op perspective_recall and perspective hsi" (ROUTER:2203). `scout efficiency` has no enum member (ROUTER:536).
5. Chat blockers: bash, python3 with scikit-learn, agent fan-out, network search, file output.
6. Honesty: the MCP answer is honest. The file's Desktop note says "Larry narrates findings conversationally" (scout.md:412); nothing produces findings there.
7. Boundaries: Part 8: only the competitor name and a fixed query cross to the web (scout.md:198-200); `--stamp` checks HSI pairs "against the methodology graph" (scout.md:287-289); what crosses in that call was not traced (UNVERIFIED). Part 9: the competitor report is written with no card; findings from the `hsi` route file only on a card. Rooms rule: `resolve-room "$PWD"` (scout.md:103).
8. Framework: `framework: null`.
9. Verdict: REFERENCE-ONLY (scout-hsi PARTIAL through `research_run`). Outcome: server-side path for snapshot, health and deadlines (the local MCP server spawns the three sentinel scripts and returns their real status lines; reuse the `rooms-open` verified-result pattern, ROUTER:2124); competitors stay a pointer (blocker: agents). Defects: Step 0 `$(readlink -f "$0")` (scout.md:101-102), which rooms.md:199 says computes the wrong directory, so each `${PLUGIN_ROOT}/scripts/...` call can fail (not run; UNVERIFIED); mixed `${PLUGIN_ROOT}` and `${CLAUDE_PLUGIN_ROOT}` (scout.md:114, 338); stale tools (scout.md:36-38, F-D); `Task` tool name against `Agent` in research.md:55; wrong help_jtbd (scout.md:4); first line says "five automated tasks" and the list has seven modes (scout.md:78-87).
10. Runs without Theo: (a) only `hsi-to-graph.cjs --stamp`; on failure the stamp lines print "the unverified reason + advice line" and the run continues (scout.md:300); a failed step prints "ADVISORY ... scout continues in degraded mode" (scout.md:292). (b) n/a. (c) nothing.

## 92. session-report

1. Job: "get a structured report of which steps and gates fired; forward a clean account of the session" (session-report.md:14-15). Kind: developer or maintenance (tester report).
2. Terminal path: no tool at all (`allowed-tools: []`, session-report.md:19). Larry reads the conversation and prints five fixed sections (session-report.md:44-70). No file is written.
3. Decision moments: none. Declared "none" (session-report.md:7). MATCH.
4. MCP route: no MCP route (not in any enum, ROUTER:599-619).
5. Chat blockers: none. The whole command is prompt text.
6. Honesty: "It is LOCAL only - it runs on your own machine" (session-report.md:77-78): in the Desktop chat the model runs in the cloud, so the sentence is false there. The file names a real person twice (session-report.md:29, 74), against the no-real-names rule for the repo. `docs/testers/REPORT-PROMPT.md` (session-report.md:23) does not exist.
7. Boundaries: Part 8: no call. Part 9: no write. Rooms rule: no write.
8. Framework: none. It has a fixed five-part output, not steps.
9. Verdict: NO ROUTE. Outcome: real work with no new tool: serve this text through an existing echo door (the `room_content` `help` branch pattern, ROUTER:1128-1163, where returning text is the whole job and no completion is claimed); the chat model then writes the report. Defects: no `name:` key in frontmatter (session-report.md:1-2); dead reference (session-report.md:23); real name in a shipped file (session-report.md:29, 74); "LOCAL only" claim (session-report.md:77).
10. Runs without Theo: (a) no Theo call. (b) n/a; the file is complete in itself. (c) nothing.

## 93. setup

1. Job: "walk through their configuration step by step" (setup.md:13). Kind: developer or maintenance (install and configuration).
2. Terminal path, by subcommand. Bare: `detectSurface()` from lib/mcp/surface-detect.cjs (setup.md:58); offer to write `claude_desktop_config.json` (setup.md:70-83). `brain`: says nothing to configure (setup.md:130-132). `transcription`: collect a key; write a `velma` entry to `.mcp.json` (setup.md:162-174); run `scripts/transcribe-audio --help`. `hsi`: `bash scripts/check-hsi-deps`; tell the person to run `pip install -r requirements-hsi.txt` (setup.md:217, 233). `meetings`: provider choice; write `.mcp.json`; test call (setup.md:333-398). `rooms`: `bash scripts/migrate-rooms --dry-run`, then the interactive script, then `room-registry list` (setup.md:456, 472, 488).
3. Decision moments: config write offer; key entry; provider choice (three options); migrate confirm per room (inside an interactive bash script, setup.md:475). Declared F.8 (setup.md:9). MISMATCH: each subcommand is an ordered walk with approve steps, and the subcommands are chosen by argument, not from a basket.
4. MCP route: `room_content`, command `setup`. Echo with "NOT EXECUTED" (ROUTER:1139-1141). `detect-integrations` is real and points back to `setup` (ROUTER:1171).
5. Chat blockers: bash, pip, writes to host config files and `.mcp.json`, an interactive script, secrets typed into the conversation.
6. Honesty: (a) the `velma` entry has `env` and no `command` or `url` (setup.md:167-173); that is not a valid MCP server entry. (b) "Tier 2 ... Pinecone Brain embeddings" (setup.md:224, 245-251); project CLAUDE.md states Pinecone is retired; scripts/check-hsi-deps:28-33 still reports tier 2. (c) "every artifact you file triggers background HSI computation" (setup.md:263): not traced (UNVERIFIED). (d) `npx -y @anthropic/recall-mcp` (setup.md:377): package existence not checked (GUESS: it does not exist). (e) Desktop snippet sets `MINDRIAN_ROOM` to `{cwd}/room` (setup.md:77), the legacy layout, and predates the `mos-desktop` plugin copy. (f) argument-hint lists `brain|velma|graph` (setup.md:12); the sections are brain, transcription, hsi, meetings, rooms; no `graph` or `velma` section exists. (g) "Never echo full API keys - show only first 4 characters" (setup.md:124) against "Never echo API keys" (setup.md:194).
7. Boundaries: Part 8: no Brain call; the audio egress to Modulate is stated (setup.md:150). Part 9: none. Rooms rule: `setup rooms` is an adoption path for OR-11 (copies and registers legacy rooms); it runs as an interactive terminal script.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Reason: the job is to change host configuration and install packages; the chat reaches MindrianOS only after setup is done. One part is wanted in chat by OR-11: adoption of unregistered rooms; give that its own card later. Defects: items (a) to (g); the `$0` path trick (setup.md:58).
10. Runs without Theo: (a) no Theo call. (b) n/a. (c) nothing.

## 94. show

1. Job: "name my need in plain words and get the matching view" (show.md:14). Kind: export or view (router).
2. Terminal path: read voice-dna.md and data/publish-needs.json (show.md:52-53); read USER.md `role_blend`; `defaultLaneForRoleBlend` from lib/core/publish-needs-default-lane.cjs (show.md:54); one AskUserQuestion with four lanes (show.md:58-62); look up `resolves_to`; resolve through lib/workflow/command-resolver.cjs and hand the chain to `runChain` in lib/core/chain-executor.cjs (show.md:68). No file is written by this command.
3. Decision moments: one F.1 selector. Declared F.1 (show.md:8). MATCH. The file has no firing block.
4. MCP route: no router command named `show`. Close doors exist: `chain_resolve` and `chain_run` (wrap the same resolver and executor), `gate_render` for the selector.
5. Chat blockers: the targets. dashboard, wiki, present, publish, snapshot, radar are an echo in chat (ROUTER:1984); `/mos:graph` and `/mos:deck` were not examined in this batch. A selector that works would lead to "run it on the CLI" for most jobs.
6. Honesty: "Desktop renders it conversationally, Cowork shares the resolved view across the room" (show.md:77): no code path does this. The job "show me where I'm weakest" resolves to `/mos:radar` (data/publish-needs.json:38), which is the Claude capability tracker (section 77). This is the worst person-facing defect of the batch: the selector hides the command name, so the person cannot see the mismatch.
7. Boundaries: Part 8: none. Part 9: `runChain` halts at the first material step (show.md:68). Rooms rule: no write here.
8. Framework: none (`frameworks: []`).
9. Verdict: NO ROUTE. Outcome: real work on existing tools: a `gate_render` F.1 card built from data/publish-needs.json, then `chain_resolve`/`chain_run` (lib/workflow/command-resolver.cjs `composeWorkflow`); ship it only for jobs whose target does real work in chat (today: the room dashboard view and `view_compile` wiki), and print the pointer for the others. Defects: wrong target for the weakness job (data/publish-needs.json:38); false surface claim (show.md:77); the instruction to "call" a lib function gives no command line (show.md:54, 68), so Larry must improvise a `node -e` call (GUESS).
10. Runs without Theo: (a) no direct Theo call in the file; whether `runChain` reads Theo was not traced (UNVERIFIED). (b) n/a. (c) nothing known.

## 95. skill

1. Job: "turn that persona into a skill I can talk to in the room" (skill.md:15). Kind: developer or maintenance (surface generator).
2. Terminal path: pick a confirmed SyntheticExpert (card if needed, skill.md:79); `node scripts/build-new-surface.cjs --from-expert <surname|nodeId>` (skill.md:88); `--check --kind skill --name <expert>` (skill.md:101); report the path.
3. Decision moments: the expert pick card (F.1, skill.md:79). Declared F.0, "a single approve-or-reject decision" (skill.md:8-9). MISMATCH: the body says "the proposal itself stays the existing approve-or-reject decision" (skill.md:79) and then Step 2 emits the file at once (skill.md:83-89). No step fires the approval.
4. MCP route: no MCP route.
5. Chat blockers: bash; file output outside the room; a skill file loads only in Claude Code.
6. Honesty: skill.md:110 says the file is "room-scoped (Canon Part 8, LOCAL-only: this skill lives in the room, it is never committed to the plugin repo)". The code writes to `o.outDir || process.env.MINDRIAN_SURFACE_OUT_DIR || REPO_ROOT` (scripts/build-new-surface.cjs:462), and `runFromExpert` passes `{}` (line 741). With no env var the file lands in the plugin directory (`REPO_ROOT`, line 74): the dev repo for a developer, the install cache for a user (lost on update). skill.md:114 says "on Desktop the navigator talks to the persona through Larry; on Cowork the skill is shared room state": no code delivers either.
7. Boundaries: Part 8: no Brain call, but room-derived persona data is written into the plugin tree, which a developer can commit. Part 9: only a confirmed node materializes (script refusal at lines 746-749). With no `--room` flag the script opens room.db in `process.cwd()` (line 736) through `openRoomDb`, which creates a database when none exists (ROUTER:1009-1012 documents that behaviour). Rooms rule: not met.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Reason: the product is a skill file that only Claude Code loads. For the chat, the same persona is reachable through `room_content` invoke-persona. Defects: wrong output directory (build-new-surface.cjs:462, 741 against skill.md:110); the command line omits `--room` (skill.md:88); declared approval never fired (skill.md:79-89); `rankExpertsForSlot` is named with no command line to run it (skill.md:79).
10. Runs without Theo: (a) no Theo call. (b) n/a. (c) nothing.

---

## Summary table

| # | command | kind | class | outcome | defects | own_text |
|---|---------|------|-------|---------|---------|----------|
| 77 | radar | developer | NOT FOR CHAT | not for the chat (edits plugin files) | 3 | n/a |
| 78 | reanalyze | room operation | REFERENCE-ONLY | real work on `orchestration` (spawn the script) | 5 | n/a |
| 79 | research | research | PARTIAL | real work on `research_run` (filing leg, revise, escalate); deep is a pointer | 3 | n/a |
| 80 | room | room operation, view | PARTIAL | existing tools; pointer for add, linkify, export, view | 4 | n/a |
| 81 | rooms | room operation | PARTIAL | existing tools; close and archive branches on `orchestration` | 3 | n/a |
| 82 | root-cause | methodology | REFERENCE-ONLY | recipe path | 2 | PARTLY |
| 83 | rs-experts | intelligence | FULL | keep | 3 | n/a |
| 84 | rs-explain | intelligence | NO ROUTE | pointer; remove the Cypher leg first | 4 | n/a |
| 85 | rs-fetch | research | NO ROUTE | server-side path (job plus approval card) | 5 | n/a |
| 86 | rs-thesis | intelligence | FULL | keep | 3 | n/a |
| 87 | scenario-plan | methodology | REFERENCE-ONLY | recipe path | 4 | PARTLY |
| 88 | scheduled-tasks | room operation | REFERENCE-ONLY | not for the chat (no scheduler code) | 5 | n/a |
| 89 | scientific-roadmap | methodology | PARTIAL | recipe path plus server-side state calls | 3 | NO |
| 90 | score-innovation | methodology | REFERENCE-ONLY | recipe path, labelled "judgement" | 5 | PARTLY |
| 91 | scout | intelligence | REFERENCE-ONLY | server-side path for three local scans; pointer for competitors | 6 | n/a |
| 92 | session-report | developer | NO ROUTE | serve the text through an existing echo door | 4 | n/a |
| 93 | setup | developer | NOT FOR CHAT | not for the chat (host configuration) | 8 | n/a |
| 94 | show | view router | NO ROUTE | `gate_render` card plus `chain_resolve`/`chain_run` | 3 | n/a |
| 95 | skill | developer | NOT FOR CHAT | not for the chat (skill files load in Claude Code only) | 4 | n/a |

Count per class: FULL 2, PARTIAL 4, REFERENCE-ONLY 6, NO ROUTE 4, NOT FOR CHAT 3.

## Top defects of the batch, sorted by harm to a person

1. Wrong capability behind a hidden name. The job "show me where I'm weakest" runs `/mos:radar`, the Claude changelog tracker (data/publish-needs.json:38; commands/radar.md:4, 50; ROUTER:1961). The person asks about the room and gets product news.
2. Room-scoped Cypher goes to the Brain. scripts/rs-explain-command.cjs:123-125 sends `MATCH (rs:RSDiscovery {room_slug: $room_slug})` with the room slug or the user topic to `brain_query` (templates at lib/core/rs-nl-to-query.cjs:206, 218). Part 8 risk; guard outcome UNVERIFIED.
3. Expert skill written into the plugin tree. scripts/build-new-surface.cjs:462 and :741 default to `REPO_ROOT`; commands/skill.md:110 promises the room. The file is lost on update for a user, and room data can be committed by a developer.
4. False completion after an echo, plus a phantom pipeline step. ROUTER:1595, 1612, 1642, 1658, 1660, 1668, 2228, 2230. In chat a method "completes" and the room pipeline state says a step ran with an output file that does not exist. Hits root-cause, scenario-plan, score-innovation, scientific-roadmap, reanalyze, scheduled-tasks, rooms-list, rooms-where.
5. rs-fetch fetches from the web and writes a discovery to room.db with no approval card, and can open a database in any cwd (commands/rs-fetch.md:34-39, 65-70; scripts/rs-fetch-command.cjs:137).
6. score-innovation promises a computed HSI score and delivers a conversation (commands/score-innovation.md:3, 20 against :77).
7. scout Step 0 and scheduled-tasks Task 6 resolve the plugin root from `$0` (commands/scout.md:101-102; commands/scheduled-tasks.md:269); commands/rooms.md:199 states that this computes the wrong directory.
8. scientific-roadmap refuses without Theo and has no own text (commands/scientific-roadmap.md:113, 138); OR-30 requires a run from own text.
9. rooms close writes registry.json by hand with python3 (commands/rooms.md:368-375), against the rule in the same file (rooms.md:250).
10. Legacy `room/` paths in room add, room export and reanalyze (commands/room.md:504, 589; commands/reanalyze.md:68, 93).
11. setup writes an invalid `velma` MCP entry and offers a Pinecone tier that the project marks retired (commands/setup.md:167-173, 224).
12. Desktop claims with no code: research.md:578-582, rs-fetch.md:92, rs-explain.md:96, show.md:77, skill.md:114, scheduled-tasks.md:292.
13. Declared HITL shape does not match the body in 13 of 19 files (radar, reanalyze, room, rooms, rs-experts, rs-fetch, rs-thesis, scenario-plan, scheduled-tasks, score-innovation, scout, setup, skill).

## Report fields

STATUS: DONE

CHANGED: one new file, .planning/phases/405-claude-desktop-chat-and-code/command-exam/EXAM-BATCH-5.md. No commit.

VERIFIED: `ls commands/*.md | sort | sed -n '77,95p'` gave the 19 files examined. Each command file was read in full. Router lines were read at ROUTER:530-640, 720-960, 1120-1180, 1545-1830, 1955-2250. Existence of 70 referenced scripts, libs and references was checked with a file test: 3 are missing (references/methodology/scientific-roadmap.md, docs/testers/REPORT-PROMPT.md, commands/open.md). scripts/rs-explain-command.cjs:100-259, lib/core/brain-client.cjs:800-874 and scripts/build-new-surface.cjs:458-464, 733-760 were read. OR-30 was confirmed at 405-CONTEXT.md:98. The PWS source was searched by framework name (read only); headings are cited, no text was copied.

UNVERIFIED: No script was run, so the `$0` path failure (scout, scheduled-tasks), the Part 8 guard verdict on a room slug param, and the cwd room.db creation by rs-fetch and skill are read from code, not observed. The write guard of the MCP tools question_set, claim_verify and research_run against the registered-rooms rule was not traced. `runChain` Theo use, `hsi-to-graph.cjs --stamp` payload, the HSI background trigger claim in setup.md:263, and the npm package in setup.md:377 were not checked. The lib modules behind research topic mode (findings-wirer, url-ingest, source-lens-driver) were not read line by line; the section relies on the command file and ROUTER:837-925. `/mos:graph`, `/mos:deck`, `/mos:speakers`, `/mos:dashboard` are outside this batch.

RISKS: Line numbers are from branch work/405-desktop on 2026-11-27 and move with edits. Defect 2 can be a false alarm if the guard lexicon blocks room slugs. The class of `session-report` and `show` depends on a design choice (echo door, card), not on a missing engine. Defect counts per row count distinct items in field 9 and field 6 and are approximate.

NEXT: Decide two items before design: (1) the target of the "show me where I'm weakest" job (data/publish-needs.json:38); (2) whether the Cypher leg of rs-explain is removed now as a Part 8 fix outside Phase 405.
