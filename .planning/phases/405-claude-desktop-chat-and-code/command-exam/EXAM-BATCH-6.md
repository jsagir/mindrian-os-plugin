# EXAM-BATCH-6: commands 96 to 113 (snapshot to wiki)

Examiner: Elephant (EGM). Date: 2026-11-27. Repository: /home/jsagi/dev/MindrianOS-Plugin-405, branch work/405-desktop, version 2.0.0-beta.94 (`node lib/core/repo-version.cjs`).
Method: each command file was read in full. Each script, lib function, agent and reference that a command names was checked on disk. The MCP route was read in `lib/mcp/tool-router.cjs` and `lib/mcp/tools/*.cjs`. No room was changed. No network call and no Theo or Brain call was made.
Short names: `router` = lib/mcp/tool-router.cjs. `cmd` = commands/<name>.md. "Echo" = the handler returns reference text plus STATE.md and does no work.

Facts that apply to many sections:
- F-A. The `methodology` and `analysis` router tools return `buildContext()` = room state plus reference text (router:825-836). `loadReference` reads `references/methodology/<command>.md` first, then `commands/<command>.md` (router:749-756).
- F-B. The `methodology` tool description says "Larry guides you through the selected framework and files results to your Data Room." (router:1572). The handler files nothing. It also records a pipeline step with an output path that no code writes (router:1592-1595; analysis: router:1642).
- F-C. Methodology commands write the artifact with the Write tool direct to `room/<section>/...` after a typed question. No command in this batch uses `artifact_file`, `claim_write` or a registry check for that write. The registered-rooms rule (OR-11) has no hook in these command files. UNVERIFIED: a global write hook.
- F-D. PWS source root: /home/jsagi/PWS-Book/bundle/toolbox (read only; no text copied).

---

## 1. snapshot (commands/snapshot.md)

1. Job: "Capture a snapshot of your room at this moment." (cmd:4). Kind: export or view.
2. Terminal path: check `room/` exists (cmd:137); run `node scripts/generate-hub.cjs ./room` then `node scripts/generate-lobby.cjs ./room` (cmd:140-141); write `<room>/exports/hub.html` (scripts/generate-hub.cjs:2518-2540) and `exports/index.html` (scripts/generate-lobby.cjs:695); with `--open`, run `open` or `xdg-open` or `explorer.exe` (cmd:146-152); report.
3. Decision moments: declared F.0 (cmd:9). The body has no approval point. Mismatch: the card is declared and never used.
4. MCP route: `export` tool, command `snapshot`. Echo only. Deciding line: `noWriteBanner('Nothing is rendered here; run /mos:${command} on the CLI to actually produce the artifact.')` (router:1983).
5. Chat blockers: bash; browser open. Both generators are plain Node with no dependency (cmd:167), so the MCP server process can run them.
6. Honesty: cmd:159 tells Desktop to say "I've created your Data Room lobby". No code creates it there. cmd:160 names a Cowork path `00_Context/exports/` that no script writes.
7. Boundaries: Part 8 none (local). Part 9 none (no claim). Write path: script writes inside `<room>/exports/`; `--output PATH` writes outside the room (generate-hub.cjs:2503). No registry check.
8. Frameworks: none. Not a methodology.
9. Verdict: REFERENCE-ONLY. Outcome: real work on the existing `export` tool (command `snapshot`): run the two generators in the server process against the bound room. GUESS: the scripts need a small exported entry function; today they parse argv (generate-hub.cjs:2478).
   Defects: hard-coded `./room` in every run line (cmd:102-103, 140-141) while rooms live under `~/MindrianRooms`; frontmatter `executable` lists only generate-hub (cmd:20-24) while the body requires both.
10. Runs without Theo: (a) no Brain or Theo step. (b) n/a. (c) nothing.

## 2. speakers (commands/speakers.md)

1. Job: "Surface speaker profiles from filed meetings." (cmd:4). Kind: room operation (read).
2. Terminal path: check `room/team/` for PROFILE.md (cmd:57); read each `room/team/{role}/{slug}/PROFILE.md` and `insights/` (cmd:69-88); render one card per speaker (cmd:96-106); print two text next steps (cmd:116-124). No script. Tools: Read only.
3. Decision moments: declared F.1 (cmd:7). The body ends with plain text suggestions, no card. Mismatch (minor).
4. MCP route: `meeting` tool, command `speakers`. Echo of this command file. Deciding line: `noWriteBanner('Nothing is written here; call artifact_file to file anything derived from this reference.')` and footer "Reference returned, no identification performed" (router:1937, 1948).
5. Chat blockers: file reads under `room/team/`. `room_search` and `room_artifact` can read them one by one, but the echo does not say so.
6. Honesty: the MCP answer is honest. The `meeting` description calls the reference a "speaker-identification reference"; the file is a display command, not an identification method.
7. Boundaries: Part 8 none. Part 9 none. No write.
8. Frameworks: none.
9. Verdict: REFERENCE-ONLY. Outcome: real work on the existing `meeting` tool (command `speakers`): the handler lists `team/**/PROFILE.md` of the bound room and returns the card fields. No lib function exists for this read today (GUESS: a small reader beside `scripts/create-speaker-profile`, which defines the layout at lines 7-8).
   Defects: `room/` relative path (cmd:57) ignores the room resolver.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 3. splash (commands/splash.md)

1. Job: "See the MindrianOS welcome panel + version." (cmd:4). Kind: developer or maintenance (display).
2. Terminal path: `bash scripts/banner` (cmd:45); print the fixed tagline (cmd:52); stop.
3. Decision moments: declared F.1 "offers one next move" (cmd:8-9). The body says "say nothing else" (cmd:61). Mismatch: no decision exists.
4. MCP route: no MCP route. The router comment excludes it on purpose ("minus splash (banner-only)", router:590).
5. Chat blockers: bash; ANSI terminal art.
6. Honesty: none found.
7. Boundaries: none. No write.
8. Frameworks: none.
9. Verdict: NO ROUTE. Outcome: not for the chat. Reason: a terminal banner has no job in the chat; the first-reply identity line of the MCP server instructions covers the opening.
   Defects: `AskUserQuestion` in allowed-tools (cmd:19) and the F.1 declaration have no use.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 4. stance (commands/stance.md)

1. Job: "Flip Larry's conversational stance with one reversible cycle-and-confirm pick." (cmd:4). Kind: developer or maintenance (session setting).
2. Terminal path: `readStance()` (lib/core/stance-state.cjs:78); `nextStance(current)` (:124); render F.0 by `pickShape('F.0', ...)` (lib/hmi/selector-dispatcher.cjs:973); on approve `writeStance(proposed)` (:98) to `~/.mindrian/stance-state.json` (cmd:53). The file gives no run line; GUESS: the model runs `node -e`.
3. Decision moments: one F.0 (approve, reject, defer). Declared F.0 (cmd:16). Match.
4. MCP route: no MCP route (no match for `stance` in the router or in lib/mcp/tools).
5. Chat blockers: bash; a home-directory state file; the stance is read by the terminal renderer (GUESS: hooks), which does not load in the chat.
6. Honesty: cmd:91 says the reject reason "is captured as the F.0 REJECTED_BECAUSE edge". The stance file is outside any room; UNVERIFIED that an edge is written with no room bound.
7. Boundaries: Part 8 clean (local file, cmd:99). Part 9 none. Write is outside the room, so the registered-rooms rule does not apply.
8. Frameworks: none.
9. Verdict: NO ROUTE. Outcome: not for the chat. Reason: the stance changes hook-driven voice in the terminal; the chat has no consumer for it. A later ruling can add an `identity_write`-style field.
   Defects: no executable step (no script, only function names).
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 5. status (commands/status.md)

1. Job: "See your room's section-by-section status at a glance." (cmd:4). Kind: room operation (read).
2. Terminal path: `node scripts/mos-status.cjs $ARGUMENTS` (cmd:73); the script reads each section triple and prints Shape E rows (scripts/mos-status.cjs:101-108 for args); output shown verbatim (cmd:104).
3. Decision moments: declared F.1 (cmd:9). The body forbids added text and has no card (cmd:104). Mismatch.
4. MCP route: `room_state` tool, command `status`. Part of the work. Deciding line: `const state = stateOps.getState(activeRoomDir);` (router:1073): the chat gets STATE.md plus a density line, not the governing thought per section, not the health marks, not `--checks`. The dedicated `status_read` tool is a different thing (spend and capability segments, lib/mcp/tools/status.cjs:93).
5. Chat blockers: bash only. The renderer is plain Node and local.
6. Honesty: none in the MCP answer.
7. Boundaries: Part 8 clean (cmd:55 "No BRAIN queries"). No write.
8. Frameworks: none.
9. Verdict: PARTIAL. Outcome: real work on the existing `room_state` tool (command `status`): call the mos-status renderer function for the bound room, with `section`, stale-only and checks options.
   Defects: `allowed-tools` grants `Bash(node scripts/mos-status.cjs:*)` (cmd:21) but the run line uses `"${CLAUDE_PLUGIN_ROOT}/scripts/mos-status.cjs"` (cmd:73); the pattern does not match the real call, so a permission prompt appears (GUESS on matcher behaviour).
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 6. structure-argument (commands/structure-argument.md)

1. Job: "Build a Minto-Pyramid argument from your room's evidence." (cmd:4). Kind: methodology for a person.
2. Terminal path: read `references/methodology/structure-argument.md`, voice file, `room/STATE.md` (cmd:82-84); ask quick, deep or seed (cmd:89); run phases from the reference (SCQA, MECE tree, 80/20, root cause, workplan; reference:36-88); ask "File this to problem-definition?" (cmd:126); Write the artifact. Seed branch: `scripts/pyramid-seed-run.cjs card`, `run --confirm HASH`, `save`, `show`, `upgrade` (cmd:110-118); `scripts/pyramid-seed-share.cjs card|send` (cmd:114). `run` sends up to 4 generic phrases to Theo `brain_search` and Tavily (lib/core/pyramid-seed-cells.cjs:33-36).
3. Decision moments: depth pick (cmd:89); outside-evidence offer (cmd:108); F.0 evidence card with hash (cmd:110); share card (cmd:114); F.1 decide (cmd:116); filing question (cmd:126). Declared stages: F.9, F.0, F.1 (cmd:7-16). Not declared: the depth pick, the share card, the filing question.
4. MCP route: `methodology` tool, command `structure-argument`. Echo of the methodology reference (F-A).
5. Chat blockers: bash for the Seed scripts (card hash, record save); Write for the artifact (replace with `artifact_file`); Vercel send.
6. Honesty: F-B. cmd:120 tells Desktop to "call the guarded Brain tools with the same generic phrases, only after the same card"; in the chat no script makes the card or checks the hash, so the guard is the model's word only.
7. Boundaries: Part 8: the Seed sends generic phrases only, checked against the person's sentence (pyramid-seed-run.cjs:8-12), behind a card. Part 9: no claim node; the artifact is a file. Write path: Write tool (F-C); Seed record to `~/.mindrian/pyramid-seed/briefs`.
8. Frameworks: "The Pyramid Principle", "MECE (Mutually Exclusive, Collectively Exhaustive)" (cmd:38). Ordered steps: yes, 5 phases; a recipe fits. PWS source: bundle/toolbox/methods/the-pyramid-principle/the-pyramid-principle.md, heading "The Pyramid Principle"; MECE: corpus/notion-export/innovation-tools-glossary/mece.md.
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (5 step cards; filing through `artifact_file`). The Seed evidence leg needs a server-side path later.
   Defects: F-B.
10. Runs without Theo: (a) only the Seed `run` calls Theo; a failed cell returns a status per cell and the method continues (cmd:112 "evidence ... status"). The main path calls no Brain. (b) PARTLY: the command file holds the Seed steps in full; the 5 phases live in the reference file, not in the command. (c) Bundle the reference phases into the recipe and add the plain label.

## 7. suggest-next (commands/suggest-next.md)

1. Job: "Get the next move Larry recommends, ranked." (cmd:4). Kind: room operation (navigation).
2. Terminal path: `node scripts/suggest-next-command.cjs --room ./room` (cmd:68): reads STATE.md, `recommendFrameworkChain`, `composeWorkflow` (script:15-20, 320); read `references/brain/query-patterns.md` (cmd:81); scan room folders for used frameworks (cmd:88-94); Brain patterns `brain_framework_chain`, `brain_find_patterns` (cmd:98-109); narrative; F.1 AskUserQuestion with the resolver commands (cmd:132-143).
3. Decision moments: one F.1 pick. Declared F.1 (cmd:7). Match.
4. MCP route: two. (i) `room_state` command `suggest-next`: echo (router:1089-1096, `loadReference(pluginRoot, 'suggest-next')`). (ii) dedicated `suggest_next` tool: real work through `dispatchSensors` plus the FeyMinto next move (lib/mcp/tools/sensors.cjs:35, 288, 466). The two engines differ from the terminal engine (chain recommender plus resolver).
5. Chat blockers: bash for the helper. `chain_resolve` already wraps `composeWorkflow` for the chat.
6. Honesty: the echo route returns terminal instructions with no "not executed" line (router:1091-1096).
7. Boundaries: Part 8: framework names and problem-type enums only (cmd:71). The "example projects" of pattern 3 (cmd:109) come from the Brain, not from the room. No write (memory_event only, cmd:41).
8. Frameworks: none (`frameworks: []`, cmd:23).
9. Verdict: PARTIAL. Outcome: real work on the existing `suggest_next` tool; change `room_state suggest-next` to return the same result (reuse the sensors.cjs handler) and add the resolver sequence through `composeWorkflow`.
   Defects: stale tool names in allowed-tools: `mcp__mindrian-brain__read_neo4j_cypher` does not exist in any shipped server; `mcp__mindrian-brain__brain_query` lacks the plugin prefix of the live name `mcp__plugin_mos_mindrian-brain__brain_query` (cmd:29-31). `--room ./room` hard-coded (cmd:68). Three different engines answer the same question on three surfaces.
10. Runs without Theo: (a) steps 2 and 3 call the Brain; on failure the command continues: "If Brain is not available, skip those queries -- the resolver-composed sequence above still stands." (cmd:77). (b) n/a (not a methodology). (c) Add the plain label when the Brain legs are skipped.

## 8. systems-thinking (commands/systems-thinking.md)

1. Job: "Apply systems-thinking lenses to a problem." (cmd:4). Kind: methodology for a person.
2. Terminal path: read reference, CLD reference on M2, voice, STATE.md (cmd:80-83); loop each turn: sense, rank locally, offer F.1, pick, execute one move, re-rank (cmd:109-128); M4 opens room.db through `navigation.openRoomDbForCaller` and runs `scanLeveragePoints` (cmd:176-181; lib/core/leverage-scan.cjs:75); reads `getNeighborhood`, `findContradictions`, `getActiveFocus` (lib/core/navigation.cjs:86-97) and `getSessionHistory` (lib/core/memory-ops.cjs:435); "File this to [active section]?" then Write (cmd:231); a typed edge per move (cmd:233).
3. Decision moments: F.1 move pick each turn; dial override; M4 leverage pick; chain offers; filing question. Declared `hitl_shape: F.8` "no ordering constraint" (cmd:7-8). The connector says `surface: F.2` (cmd:45). The body says F.1 (cmd:125, 160). Three shapes for one command. Mismatch.
4. MCP route: `analysis` tool, command `systems-thinking`. Echo of the methodology reference (router:1669-1671, F-A).
5. Chat blockers: local graph reads through navigation (server side can do them); Write; no run line for the lib calls (GUESS: `node -e`).
6. Honesty: cmd:233 "Every move selection files a typed edge": no step names the write call. `analysis` footer rationale is unused text now (router:663-685).
7. Boundaries: Part 8 stated clean (cmd:138, 202). Part 9: edges through navigation. Write path: Write tool (F-C).
8. Frameworks: "Systems Thinking" (cmd:23). Steps: five moves with a PREREQUISITE order M1 to M5 (cmd:140) offered as ranked picks; a recipe with a pick per step fits (OR-27). PWS source: bundle/toolbox/frameworks/systems-thinking/systems-thinking.md, heading "Systems Thinking".
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (five move cards, pick in card). M4 scan is a later server-side read.
   Defects: shape conflict above; no executable line for M4 (cmd:176 is a code sketch).
10. Runs without Theo: (a) Layer 1 ranking reads the Brain; on failure it continues: "Heuristic fallback - WHEN Brain is unreachable OR the seed is absent ... No hard fail." (cmd:153). (b) PARTLY: the command holds the move table and the rank order; what each move asks is in the reference (reference:62-87). (c) Bundle the five move texts into the recipe and label the heuristic path.

## 9. think-hats (commands/think-hats.md)

1. Job: "Get a six-thinking-hats pass from the AI team." (cmd:4). Kind: methodology for a person.
2. Terminal path: read reference, voice, STATE.md (cmd:77-79); ask quick or deep (cmd:83); diagnose the default hat, walk six hats, tension map, synthesis (reference:47-76); "File this to solution-design?" then Write (cmd:92). Research planner part: `scripts/research-planner.cjs pending` (cmd:104), Write `question-set.json` to a scratch folder (cmd:107), `research-planner.cjs plan` (cmd:120), show card, hand to `/mos:research --plan` (cmd:123).
3. Decision moments: depth pick; filing question; one-line offer of research lanes; plan card. Declared F.9 only (cmd:7). The filing gate and the plan card are not declared. Mismatch.
4. MCP route: `methodology` tool, command `think-hats`: echo (F-A). The planner part has real work: `research_run` op `plan` (cmd:124).
5. Chat blockers: Write; bash for the planner (covered by `research_run`).
6. Honesty: cmd:73 and cmd:85 say the lens engine runs the rotation, writes each hat finding, builds the tension map and emits the memory_event. No step in the file calls `rotate` (lib/core/lens-engine.cjs:294). Its real caller is `persona analyze` (scripts/mindrian-tools.cjs:363). The work the text assigns to the engine does not run from this command. Also F-B.
7. Boundaries: Part 8: none in the hat walk; the planner sends only approved terms later. Part 9: connector says `filing: memory_event_only` "no EvidenceClaim" (cmd:51) while the body files an artifact (cmd:92): conflict. Write path: Write tool (F-C).
8. Frameworks: "Six Thinking Hats" (cmd:27). Ordered steps: yes (4 phases, 6 hats in order). PWS source: bundle/toolbox/frameworks/six-thinking-hats/six-thinking-hats.md, heading "Six Thinking Hats".
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (one card per hat, tension map card, filing by `artifact_file`).
   Defects: engine claim with no call (cmd:73, 85); filing conflict (cmd:51 against cmd:92); job line "from the AI team" (cmd:4) against a person-led walk.
10. Runs without Theo: (a) no Brain step. (b) PARTLY: the command holds no hat text; phases are in the reference. (c) Bundle the reference phases into the recipe; add the label.

## 10. trending-to-absurd (commands/trending-to-absurd.md)

1. Job: "Surface the disruptive opportunities hiding past the edge of today's trends." (cmd:4). Kind: methodology for a person (graph-fed).
2. Terminal path: read `references/methodology/explore-trends.md`, voice, STATE.md (cmd:71-73); ask run mode (cmd:77); Act 0 `surfacePersonaPathGate`, `recordPersonaPathSelection` (lib/core/trending-to-absurd/variance.cjs); Act 1 `seedFromDomains`, `extractTrends`; Act 2 `surfaceTrendSelectionGate`; Act 3 `generateAbsurdRings`; Act 4 `registerTrendArtifacts`, `writeCascadeEdges`, optional `runHsiScan`; Act 5 `surfaceBridgesAtGate`, `confirmRingDecisions`, `bankCandidateWithProvenance`, `surfaceChainingHandoffs` (all in orchestrator.cjs); Stage 7 `generateStage7Roadmap` (stage7-roadmap.cjs). Expert path: 4 parallel agents, `subagent_type: persona-analyst` (cmd:95-96). Files to `room/opportunity-bank/trending-to-absurd-<seed>/` (cmd:137). No script entry exists; GUESS: `node -e`.
3. Decision moments: mode ask; Act 0 persona (F.1) and path (F.2); Act 2 trend selection; Act 5 opportunity pick. Declared: F.3 then F.9 (cmd:7-13). The body uses F.2 and F.1 and names no F.3 or F.9. Mismatch.
4. MCP route: no MCP route (no match in the router or tools).
5. Chat blockers: agent fan-out; lib calls with no script; local graph; optional Python HSI scan; signal research network leg (lib/core/futures/orchestrator.cjs:1223).
6. Honesty: cmd:155 says "zero Brain egress" and the same line names an external leg.
7. Boundaries: Part 8: generic handle only (cmd:155). Part 9: approve confirms through `navigation.confirmNode` with a human (cmd:141); roadmap steps land proposed (cmd:151). Write path: lib writes under the room; no registry check seen.
8. Frameworks: "Trending to the Absurd", "S-Curve Analysis" (cmd:34). Ordered steps: yes (reference phases 1 to 5, reference:37-67). PWS source: bundle/toolbox/methods/trending-to-the-absurd/trending-to-the-absurd.md, heading "Trending to the Absurd"; S-Curve: bundle/glossary/canonical (29 files name it).
9. Verdict: NO ROUTE. Outcome: recipe path from the reference phases (person names the trend); the graph seed and ring filing stay a pointer until a server-side path exists.
   Defects: `AskUserQuestion` and `Task` are absent from allowed-tools (cmd:38-42) while the body fires gates (cmd:129) and dispatches agents (cmd:95); cmd:116-119 states the Task grant is withheld, so the Expert path cannot run without a prompt. `produces` says `trending-to-absurd/*` (cmd:35); the code writes `trending-to-absurd-<seed>/` (cmd:137).
10. Runs without Theo: (a) no Brain step by design. (b) NO: the command holds function names, not the method; the method is in the explore-trends reference. (c) Give the recipe the five reference phases and the label; make the graph seed optional.

## 11. update (commands/update.md)

1. Job: "Update the plugin to the latest version." (cmd:4). Kind: developer or maintenance.
2. Terminal path: `node scripts/check-version-and-sha.cjs` (cmd:55; fetches the marketplace catalog, script:68); on a newer version `curl` the CHANGELOG from GitHub (cmd:81); AskUserQuestion with 3 options (cmd:89-94); `claude plugin marketplace update`, `claude plugin update mos@mindrian-marketplace` (cmd:114, 123); re-check; `node lib/hmi/mindrian-ascii-logo.cjs`; restart banner (cmd:178-190).
3. Decision moments: one confirm with 3 options. Declared F.0 (approve or defer) (cmd:8). The real card has a third option "Show me the manual commands first". Minor mismatch.
4. MCP route: `room_content` tool, command `update`. Echo of this file with the line "**NOT EXECUTED.** This returns the `update` instructions, not a completed operation." (router:1143).
5. Chat blockers: bash; the `claude` binary; network fetch; the plugin loader does not exist in the chat.
6. Honesty: the MCP answer is honest. The handler still calls `fireCascade(roomDir, command, section)` for this echo because `update` is in WRITE_TOOLS (router:624, 1155-1157): a room cascade fires for a plugin update that did not run.
7. Boundaries: none for rooms. No room write.
8. Frameworks: none.
9. Verdict: REFERENCE-ONLY. Outcome: not for the chat. Reason: the install lives in Claude Code; the chat answer must be one pointer line, not 190 lines of terminal steps.
   Defects: a real person's name and course are in the shipped file (cmd:39), against the no-real-names rule. `fireCascade` on an echo (router:1155). The `room_content` enum name `update` reads as "update the room" to a chat model (GUESS on confusion).
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 12. user-needs (commands/user-needs.md)

1. Job: "Map user needs against your value proposition." (cmd:4). Kind: methodology for a person.
2. Terminal path: read `references/methodology/user-needs.md`, voice, STATE.md (cmd:70-72); ask quick or deep (cmd:76); follow the reference phases (6 phases, reference:53-107); "File this to market-analysis?" then Write (cmd:83); suggest lean-canvas.
3. Decision moments: depth pick; filing question. Declared F.8 "any-order set" (cmd:7-8). The reference phases are ordered 1 to 6. Mismatch: the method is an ordered walk; only the rating of needs is unordered.
4. MCP route: `methodology` tool, command `user-needs`: echo (F-A).
5. Chat blockers: Write only.
6. Honesty: F-B. cmd:4 says "against your value proposition"; the method maps importance against satisfaction (cmd:3).
7. Boundaries: Part 8 none. Part 9: file artifact, no claim node. Write path F-C.
8. Frameworks: "Jobs to Be Done (JTBD)" (cmd:25). Ordered steps: yes, 6 phases. PWS source: bundle/toolbox/methods/jobs-to-be-done-jtbd/ (FEYNMAN.md heading "Jobs to Be Done / JTBD: in plain words").
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (6 step cards, a basket inside the rating step).
   Defects: shape and job line above.
10. Runs without Theo: (a) no Brain step. (b) NO: the command file holds 3 lines of flow; the method is in the reference. (c) Bundle the reference phases; add the label.

## 13. validate (commands/validate.md)

1. Job: "Validate a specific claim or hypothesis against evidence." (cmd:4). Kind: methodology for a person.
2. Terminal path: read `references/methodology/validate.md`, voice, STATE.md (cmd:70-72); ask quick or deep; follow 6 phases (claim inventory, evidence classes, importance and satisfaction, six hats cross-check, contradictions, confidence verdict; reference:33-81); "File this to competitive-analysis?" then Write (cmd:83).
3. Decision moments: depth pick; filing question. Declared F.8 (cmd:7). The phases are ordered. Mismatch.
4. MCP route: `methodology` tool, command `validate`: echo (F-A).
5. Chat blockers: Write only.
6. Honesty: three texts name three jobs: importance and satisfaction scoring of ideas (cmd:3), claim against evidence (cmd:4), "Evidence Validation framework" (cmd:66). F-B.
7. Boundaries: Part 8 none. Part 9: the method ends with a confidence verdict on claims (reference:81) written to a file, not as proposed claim nodes; in the chat, `claim_write` would land them as proposed. Write path F-C.
8. Frameworks: "Jobs to Be Done (JTBD)" (cmd:25). GUESS: this label serves the resolver; the method text is evidence validation and no PWS file under that name was found under bundle/toolbox. The JTBD source is as in section 12.
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (6 step cards; claims through `claim_write`, proposed).
   Defects: wrong framework label (cmd:25, 41); `body_shape: C` (cmd:5) for a methodology; `inputs: ["a customer segment defined"]` (cmd:27) is not checked by any step.
10. Runs without Theo: (a) no Brain step. With the JTBD label, a Theo step fetch returns the wrong method. (b) NO: the method is in the reference. (c) Bundle the reference phases and fix the framework label before any Theo step fetch.

## 14. value-proposition (commands/value-proposition.md)

1. Job: "Compose the value proposition canvas for your room." (cmd:10). Kind: methodology for a person.
2. Terminal path: read `references/methodology/value-proposition.md`, voice, STATE.md, three room sections (cmd:88-93); ask quick or deep; Gate 1 (pass at 6.0), Gate 2 (pass at 5.5), Gate 3, one dimension per exchange (cmd:99-101); value canvas and statement (cmd:103); "File this to business-model?" then Write (cmd:118).
3. Decision moments: depth pick; offer of `/mos:research` when evidence is thin (cmd:99); stop at a failed gate; filing question. Declared F.8 "unordered basket" (cmd:13-14). The body says "Gates are SEQUENTIAL" (cmd:99) and the job line says "in order" (cmd:17). Mismatch.
4. MCP route: no MCP route. Neither `value-proposition` nor `validate-proposition` is in METHODOLOGY_COMMANDS (router:380-386).
5. Chat blockers: Write; room section reads (`room_search` can do them).
6. Honesty: cmd:10 says "compose the canvas"; the command scores three gates and can end with no canvas.
7. Boundaries: Part 8 none. Part 9: scores go to a file. Write path F-C.
8. Frameworks: "PWS Value Proposition" (cmd:32). Ordered steps: yes (5 phases, reference:139-163). PWS source: bundle/toolbox/frameworks/pws-value-proposition/pws-value-proposition.md, heading "PWS Value Proposition".
9. Verdict: NO ROUTE. Outcome: recipe path (gate cards in order, stop card on a failed gate). Adding the name to the existing `methodology` enum is the small step; no new tool.
   Defects: the file is value-proposition.md but `name: validate-proposition` (cmd:8). The registry emits `/mos:validate-proposition` (data/command-registry.json:3493) and so does the body (cmd:82). The live session lists the command as `mos:value-proposition` and lists no `validate-proposition` (PROVEN from this session's command list; UNVERIFIED on other installs). The resolver can hand a person a command that does not resolve.
10. Runs without Theo: (a) no Brain step. (b) PARTLY: the command holds the gate order and pass marks; the dimensions and the formula are in the reference (reference:36-95). (c) Bundle the gate dimensions into the recipe; add the label.

## 15. vault (commands/vault.md)

1. Job: "Export your room as an Obsidian vault." (cmd:4). Kind: export or view; the import mode is a room operation.
2. Terminal path: export: `bash scripts/resolve-room` (cmd:102); `node scripts/mindrian-tools.cjs vault ...` (cmd:117) which runs `scripts/vault-export-orchestrator.cjs` (scripts/mindrian-tools.cjs:772-776); Shape E report. Import: `node scripts/vault-import.cjs --path --room` (cmd:172), 4 stages; review gate; at 40 rows or more, fan-out with `subagent_type: vault-section-reviewer` (cmd:222); `syncClassificationsToManifest` once (cmd:281); `.approved` marker; confirm; Stage 03 moves files; IMPORT-REPORT.md; `--undo`. In-place: y/N warning then `mindrian-tools.cjs vault --in-place` (cmd:317-325).
3. Decision moments: import review confirm; crossing-pair either-or choice (cmd:265); in-place y/N. Declared F.0 "one vault action" (cmd:10). The import has more than one gate and an either-or choice. Mismatch. Export has no gate at all.
4. MCP route: no MCP route.
5. Chat blockers: bash; agent fan-out; file output outside the room (`--path`); a source folder on the local disk; long job; transplant copies room.db.
6. Honesty: cmd:155 says `bin/mindrian-tools.cjs` "is currently broken"; that file is now a 9-line forwarding shim. cmd:141 offers `/mos:room view` "Launch the live dashboard"; commands/room.md has no `view` mode (argument-hint, room.md:5).
7. Boundaries: Part 8 none. Part 9: import moves many files after one confirm; `--yes` skips the gate (cmd:161). Write path: scripts write direct into the room; no registry check seen (UNVERIFIED).
8. Frameworks: none.
9. Verdict: NO ROUTE. Outcome: not for the chat. Reason: the output and the import source are folders on the local disk outside the room, and the review uses agents. Answer with a pointer.
   Defects: stale note (cmd:155) contradicts cmd:117; dead next step (cmd:141).
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 16. visualize (commands/visualize.md)

1. Job: "Generate visualizations of your room's graph (deprecated: use /mos:dashboard --mermaid)." (cmd:4). Kind: export or view.
2. Terminal path: print one deprecation line; `node scripts/soft-alias-runner.cjs --from visualize --to "dashboard --mermaid" --remaining-args $ARGUMENTS` (cmd:60); then act as `/mos:dashboard --mermaid` (cmd:63).
3. Decision moments: none in the body. Declared F.1 (cmd:9). Mismatch.
4. MCP route: `room_graph` tool, commands `visualize-room`, `visualize-graph`, `visualize-chain` (router:376). Real work for the chain view: `visualOps.generateMermaidChain(chainSteps)` (router:1553), with an honest empty answer (router:1549). The other two views were not read line by line (UNVERIFIED).
5. Chat blockers: none for Mermaid text. The browser viewer needs a local server.
6. Honesty: the redirect target flag does not exist in its own file: commands/dashboard.md holds no "mermaid" text (grep, 0 matches). The command tells the model to "proceed with /mos:dashboard --mermaid behavior" that is written nowhere.
7. Boundaries: none. No write.
8. Frameworks: none.
9. Verdict: FULL (through `room_graph`; chain view verified). Outcome: real work on the existing `room_graph` tool; no change needed for the chat beyond a card view of the Mermaid text.
   Defects: `deprecated_removal: "v1.14.0"` (cmd:20) is long past at 2.0.0-beta.94; the stub still ships. Redirect to an undocumented flag (cmd:57-60). commands/wiki.md:101 still sends people to `/mos:visualize`.
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

## 17. whitespace (commands/whitespace.md)

1. Job: "Map the whitespace zones in your domain." (cmd:4). Kind: intelligence or research.
2. Terminal path: `bash scripts/resolve-room` (cmd:116); `node scripts/whitespace-command.cjs ROOM_DIR <sub>`: `map` runs `python3 compute-whitespace-embeddings.py` and `compute-whitespace-gaps.py` (script:365, 391); `tree` runs `compute_topic_forest.py` (script:570); `external` prints the keyword list and a token, then `external --approve TOKEN` calls Semantic Scholar (cmd:451-464; script:724-771, 824); `discover` runs `discovery-cycle.cjs` (cmd:539); `research ZONE_ID` writes a question set and runs `research-planner.cjs plan` (cmd:588-605). Results go to `<room>/.mindrian/`.
3. Decision moments: approval of the outside keyword list (cmd:455-456); term confirm, bottleneck question and plan card in `research` (cmd:592, 602, 607). Declared F.8 (cmd:7). The token approval is a yes or no gate (F.0 in kind). Partial mismatch.
4. MCP route: `intelligence` tool, command `whitespace`: a pointer, no work. Deciding line: `return textResponse('## Command: whitespace\n\n' + perspectivePointer('whitespace')` (router:1723-1724). The pointed tool `research_run` op `perspective_recall` "reads the local graph and the ICM structure (no embeddings, no network)" (lib/mcp/tools/research.cjs:728): a different computation from the terminal pipeline. The `whitespace_scan` tool is a third thing (open questions and unsupported claims; lib/mcp/tools/sensors.cjs:619). `research ZONE_ID` maps to `research_run` op `plan` (cmd:609).
5. Chat blockers: Python 3 with sentence-transformers; bash; network fetch; long job.
6. Honesty: cmd:527 says "No user-specific strings are ever sent to Semantic Scholar"; cmd:447 says the searches are "built from the room's words". The two lines contradict each other; the second is true. cmd:630 says on Desktop "Larry describes the whitespace findings conversationally"; no code gives the chat any finding. Three tools carry the word whitespace with three meanings.
7. Boundaries: Part 8: no Brain egress stated (cmd:527); room-derived keywords go to a third party behind a token. Part 9: stamps print "unverified" honestly (cmd:195-198). Write path: scripts write under `<room>/.mindrian/`; no registry check seen.
8. Frameworks: "HSI Semantic Surprise Analysis Assistant" (cmd:23). Not a person-led ordered method; no step-card recipe. PWS source: bundle/toolbox/adapters/hsi-semantic-surprise-analysis-assistant/hsi-semantic-surprise-analysis-assistant.md.
9. Verdict: PARTIAL. Outcome: pointer with the technical blocker (the density map needs the local Python engine), plus the existing `research_run` perspective for a graph-only answer, each named for what it is.
   Defects: the privacy line (cmd:527); the Desktop promise (cmd:630); the pre-flight tells a person with no data to run the command they are in (cmd:134).
10. Runs without Theo: (a) the stamp check resolves names from a local list and "never calling Theo" for a miss (scripts/whitespace-command.cjs:136-137); no step stops on a Brain failure. (b) NO as a method for a person (it is an engine). (c) Nothing for OR-30; the label is not needed.

## 18. wiki (commands/wiki.md)

1. Job: "Open your room as a localhost wiki, hyperlinks via graph." (cmd:4). Kind: export or view.
2. Terminal path: `bash scripts/serve-wiki` starts `lib/wiki/wiki-server.cjs` (Express, lib/wiki/wiki-server.cjs:9) on port 8421 to 8430 and opens the browser (scripts/serve-wiki:8, 52); `--export` runs `lib/wiki/wiki-export.cjs` and writes `export/wiki/` relative to the working folder (scripts/serve-wiki:16-17; wiki-export.cjs:349).
3. Decision moments: none in the command. Declared F.1 (cmd:8). Mismatch. Inside the wiki, Save rewrites a room file with "no confirmation dialog and no conflict check" (cmd:99).
4. MCP route: two. (i) `export` tool, command `wiki`: echo with the no-write banner (router:1983). (ii) dedicated `view_compile` tool, view `wiki`: real compile through `compileWikiView` (lib/mcp/tools/views.cjs:476-478). The echo does not name `view_compile`.
5. Chat blockers: a local web server and a browser; Express dependency; long-running process.
6. Honesty: cmd:102 "Chat panel is present (stub - full Larry integration coming)": a promise with no date. cmd:101 sends people to the deprecated `/mos:visualize`.
7. Boundaries: Part 8 none. Part 9: the editor writes room files with no card (cmd:99); a material write with no gate. Write path: the wiki server writes direct; the export writes outside the room. `ROOM_DIR` defaults to `./room` (scripts/serve-wiki:7), not the resolver.
8. Frameworks: none.
9. Verdict: PARTIAL. Outcome: real work on the existing `view_compile` tool (view `wiki`); make `export wiki` answer with that tool's name in place of the CLI line.
   Defects: `./room` default (scripts/serve-wiki:7); export lands in the working folder, not in the room (wiki-export.cjs:349); ungated save (cmd:99).
10. Runs without Theo: (a) none. (b) n/a. (c) nothing.

---

## Summary table

| command | kind | class | outcome | defects | own_text |
|---|---|---|---|---|---|
| snapshot | export | REFERENCE-ONLY | real work on `export` (run generators server side) | 3 | n/a |
| speakers | room operation | REFERENCE-ONLY | real work on `meeting speakers` (read PROFILE.md) | 2 | n/a |
| splash | maintenance | NO ROUTE | not for the chat | 1 | n/a |
| stance | maintenance | NO ROUTE | not for the chat | 2 | n/a |
| status | room operation | PARTIAL | real work on `room_state status` (mos-status renderer) | 2 | n/a |
| structure-argument | methodology | REFERENCE-ONLY | recipe path | 2 | PARTLY |
| suggest-next | room operation | PARTIAL | real work on `suggest_next` | 4 | n/a |
| systems-thinking | methodology | REFERENCE-ONLY | recipe path | 3 | PARTLY |
| think-hats | methodology | REFERENCE-ONLY | recipe path | 4 | PARTLY |
| trending-to-absurd | methodology | NO ROUTE | recipe path (graph seed stays a pointer) | 4 | NO |
| update | maintenance | REFERENCE-ONLY | not for the chat | 3 | n/a |
| user-needs | methodology | REFERENCE-ONLY | recipe path | 2 | NO |
| validate | methodology | REFERENCE-ONLY | recipe path | 4 | NO |
| value-proposition | methodology | NO ROUTE | recipe path | 3 | PARTLY |
| vault | export and import | NO ROUTE | not for the chat | 3 | n/a |
| visualize | view | FULL | existing `room_graph` | 3 | n/a |
| whitespace | intelligence | PARTIAL | pointer with blocker plus `research_run` | 4 | NO |
| wiki | view | PARTIAL | real work on `view_compile` | 4 | n/a |

Count: FULL 1, PARTIAL 4, REFERENCE-ONLY 8, NO ROUTE 5. Outcome "not for the chat": 4 (splash, stance, update, vault).

## Top defects, sorted by harm to a person

1. A command name that does not resolve is handed out. `name: validate-proposition` in commands/value-proposition.md:8; data/command-registry.json:3493 emits `/mos:validate-proposition`; the live command is `/mos:value-proposition`. A person who follows the resolver gets "unknown command".
2. A false privacy line. commands/whitespace.md:527 says no user-specific string goes to Semantic Scholar; commands/whitespace.md:447 says the searches are built from the room's words.
3. The MCP `methodology` tool promises to guide and to file (lib/mcp/tool-router.cjs:1572). It returns text and records a pipeline step whose output file is never written (tool-router.cjs:1595, 1642). This affects 5 commands of this batch and every other methodology command.
4. think-hats states that the lens engine runs the rotation, the finding writes and the memory event (commands/think-hats.md:73, 85). No step calls it. The person gets a model-led walk with no engine record.
5. The wiki editor rewrites room files with no confirmation and no conflict check (commands/wiki.md:99). This is a material write with no card.
6. visualize redirects to `/mos:dashboard --mermaid` (commands/visualize.md:57-60); commands/dashboard.md has no such flag. Removal was set for v1.14.0 (visualize.md:20).
7. A real person's name is in a shipped command (commands/update.md:39).
8. trending-to-absurd needs AskUserQuestion and the agent tool and declares neither (commands/trending-to-absurd.md:38-42, 95, 116-119); it has no script entry for 14 lib calls.
9. Stale tool names in suggest-next allowed-tools (commands/suggest-next.md:29-31).
10. Hard-coded `./room` (commands/snapshot.md:102-103, 140-141; commands/suggest-next.md:68; scripts/serve-wiki:7) while rooms live under `~/MindrianRooms`.
11. vault: stale "currently broken" note (commands/vault.md:155) and a dead next step `/mos:room view` (commands/vault.md:141).
12. `fireCascade` runs for the `update` echo (lib/mcp/tool-router.cjs:1155-1157).
13. Shape declarations that do not match the body: systems-thinking (F.8, F.2, F.1), user-needs, validate, value-proposition (F.8 on ordered methods), splash, status, visualize, wiki, snapshot (a declared card that never fires), vault.
14. validate carries the JTBD framework label (commands/validate.md:25) while its method is evidence validation; a Theo step fetch by that label returns another method.

## Cross-batch notes for the design

- Field 10 result: no command of this batch stops when the Brain fails. Two commands (suggest-next, systems-thinking) hold an explicit continue line. For the 7 methodologies, the method text is in `references/methodology/*.md`, not in the command file; the `methodology` tool already returns that reference, so the recipe can take its steps from that file with the OR-30 label.
- Three commands have a real dedicated tool beside an echo route that does not name it: suggest-next (`suggest_next`), wiki (`view_compile`), whitespace (`research_run`). The echo routes need one line that names the real tool.
- value-proposition and trending-to-absurd are methodologies with no MCP route; the first inventory, built from the router, did not list them.

STATUS: DONE
VERIFIED: `ls commands/*.md | sort | sed -n '96,113p'` returned the 18 files; each was read in full. 55 referenced paths were checked with `[ -e ]`: 54 exist, `references/export` is missing (not referenced by this batch). Function names of trending-to-absurd, stance, navigation, memory-ops, leverage-scan and lens-engine were found by grep at the lines cited. Router lines were read at 340-405, 515-630, 749-768, 825-836, 1060-1170, 1505-1556, 1568-1752, 1925-2011.
UNVERIFIED: no script was run (rule: no room change, no network). Not read line by line: `visualize-room` and `visualize-graph` handlers; `research_run` perspective code; `vault-export-orchestrator.cjs` and `vault-import.cjs` beyond the gate lines; `generate-hub.cjs` body. Not checked: a global hook that enforces the registered-rooms rule on Write; whether `/mos:validate-proposition` resolves on an install other than this session; how the `Bash(node scripts/mos-status.cjs:*)` matcher treats an absolute path; who reads the stance file.
RISKS: line numbers are for branch work/405-desktop at examination time and move with edits. Items marked GUESS are not facts. The PWS source citations give file and heading only; the framework "evidence validation" has no confirmed PWS file.
NEXT: merge this file with the other batch files; decide the fix for defect 1 (command name) and defect 2 (privacy line) first, because both reach a person in the terminal today.
