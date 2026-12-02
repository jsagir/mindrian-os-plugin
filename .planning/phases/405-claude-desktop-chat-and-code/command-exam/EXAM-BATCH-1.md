# EXAM-BATCH-1: commands/act.md to commands/deep-grade.md (19 commands)

Examiner: Elephant (EGM). Date: 2026-11-27. Branch: work/405-desktop. Read-only examination.

Short names in this file:
- `C:n` = line n of the command file of the section (commands/<name>.md).
- `T:n` = line n of lib/mcp/tool-router.cjs.
- `R/<name>` = references/methodology/<name>.md.
- PWS = /home/jsagi/PWS-Book (read only; no text copied).
- "the chat" = the Desktop chat (MCP tools and MCP App views only).

Facts that apply to many sections (each is cited one time here):
- F1. The `methodology`, `analysis` and `intelligence` router tools answer with `buildContext` (T:825-836): room STATE.md text plus one reference file. `loadReference` (T:746-768) reads references/methodology/<cmd>.md first, then commands/<cmd>.md. No step runs. No file is written.
- F2. The `methodology` tool description says "Larry guides you through the selected framework and files results to your Data Room" (T:1571 region, tool `methodology`). The handler files nothing. This is a false promise for every methodology command.
- F3. The `methodology` and `analysis` handlers call `pipelineState.recordStep(roomDir, command, outputPath)` (T:1595, T:1642). The call writes a history row with `completed_at` and an `output_path` such as `methodology/<cmd>-output.md` (lib/mcp/pipeline-state.cjs:180-184) into `<room>/.mindrian/pipeline-state.json`. No such output file exists. The room records a completed step that did not run.
- F4. The command files name Brain tools as `mcp__mindrian-brain__*`. The plugin tools are `mcp__plugin_mos_mindrian-brain__*` (agents/grading.md:5-8 states the plugin-scoped names). The old names are stale in `allowed-tools` and in body text.
- F5. The thin methodology commands write with the plain Write tool to `room/<section>/` after a typed question. The frontmatter says `filing: fileEvidenceWithReadback`; the body never calls it (lib/core/navigation/file-evidence-readback.cjs:72). No claim node is written. The registered-rooms rule (OR-11) has no code today (a search of lib and scripts for a registry refusal found none); the path `room/` is relative to the working directory.
- F6. The Brain shim holds a Part 8 guard in its own process (scripts/mindrian-brain-mcp-client.cjs:162-173, :291). A blocked call returns `egress_blocked`.

---

## 1. act

1. Job: "Run the next move Larry recommends, without typing the /mos: command yourself." (C:4). Kind: room operation (meta orchestrator).
2. Terminal path: check `room/` (C:111); read STATE.md, or run `scripts/compute-state` (C:128); read MINTO.md; intent calibration card and a `memory_event` (C:139-151); `brain_ask` with problem type and framework names (C:168), else local table R/problem-types.md (C:177-183); `lib/core/model-profiles.cjs resolve` (C:219); `dispatch-optimizer.cjs` cost (C:231); F.1 card; Agent dispatch `subagent_type: framework-runner` (C:268, C:457). `--chain`: `node scripts/act-command.cjs --chain` (C:295), then one framework-runner for each safe step. `--swarm`: N parallel agents (C:457), then `scripts/compute-hsi.py room` (C:495). The agent writes `{room_path}/{target_section}/` with Write (agents/framework-runner.md:107).
3. Decision moments: declared F.7, F.2 plus F.9, F.8. Real: intent confirm (C:147), run or pick or cancel (C:265), chain approve (C:330), typed checkpoint "(yes / skip / stop)" (C:346), swarm approve (C:445). MISMATCH: the body names every card F.1; the checkpoint is typed text, not a card.
4. MCP route: `orchestration` act, act-chain, act-swarm, act-dry-run (T:2044-2101). Real part: `brainRouter.recommend` plus `validateChain`, and `pipelineState.initChain`. Then reference text of the first framework. Deciding line: `parts.push(... First Framework Reference ...)` (T:2068). Dedicated tools `chain_run`, `chain_resolve`, `framework_run`, `suggest_next` exist; a methodology step returns `requires_host_dispatch` (lib/mcp/tools/chain.cjs:153-172).
5. Chat blockers: agent fan-out; bash; Python (`compute-hsi.py`); AskUserQuestion.
6. Honesty: T:2098 "Swarm mode: all frameworks in the chain will execute sequentially with automatic artifact filing." Nothing executes. C:520 says "all 3 agent assignments"; C:400 says N is dynamic.
7. Boundaries: Part 8 holds; the MCP question carries the problem type only (lib/mcp/brain-router.cjs:468-472). Part 9: the agent writes files; no claim node. Write path: Write tool, F5.
8. Framework: none (`frameworks: []`). Not a method. PWS: not applicable.
9. Verdict: PARTIAL. Outcome: real work on existing MCP tools: `chain_run` plus `gate_answer` (chainRun, lib/mcp/tools/chain.cjs) with the recipe player for each `requires_host_dispatch` step. Swarm: not for the chat. Defects: T:2098 false text; C:298 names `chain-recommender.cjs` and "[continue] [stop]" but the script uses `chain-source.cjs` and F.0 words (scripts/act-command.cjs:10, :57-60); C:520 "3 agents"; F4 at C:55, C:168.
10. Runs without Theo: (a) Step 3 (C:168). On failure: "If Brain is not available or returns no results" use the local table (C:177). Continue. (b) n/a (selector); the local table is complete. (c) Add the plain label to the "Source:" line when the local table is used.

## 2. admin

1. Job: "Inspect plugin internals when you suspect something is off." (C:4); real job: manage Brain API keys (C:3). Kind: developer or maintenance.
2. Terminal path: UserPromptSubmit hook `scripts/admin-command-gate.cjs` runs `scripts/check-admin-identity.cjs` (C:63-68); then `node mcp-server-brain/brain-admin.cjs list|requests|create|revoke|extend|usage` (C:105, C:109, C:222, C:271, C:303, C:327, C:357); `node scripts/admin-brain-write.cjs --dry-run|--execute` (C:392, C:401); audit log `~/.mindrian/admin-brain-write.jsonl`.
3. Decision moments: declared F.1. Real: typed "(yes/no)" for revoke (C:265); approve asks name, days, plan with no confirmation of the key creation (C:214-222); brain-write needs a second invocation with `--execute` (C:398). MISMATCH: no card; destructive steps use typed text.
4. MCP route: `orchestration` command `admin` (T:537). It falls to the generic fallback: `const ref = loadReference(pluginRoot, command)` (T:2180) returns the whole commands/admin.md. `admin` is not in `UNIMPLEMENTED_MUTATING_ORCHESTRATION` (T:575-586), so no "NOT EXECUTED" banner.
5. Chat blockers: hook identity gate; bash; network (Supabase key table, mcp-server-brain/brain-admin.cjs:183); admin secrets.
6. Honesty: C:50 "This command is invisible to non-admin users" and C:436 "Desktop MCP and Cowork users ... never see /mos:admin". False: the chat gets the full admin text from `orchestration admin` with no identity check, and the tool description names "admin" (T:2021). `help_jtbd` (C:4) does not match the job.
7. Boundaries: Part 8: brain-write sends two frozen canon ids only (C:428-430). Part 9: not a room claim. No room write.
8. Framework: none. Not a method. PWS: not applicable.
9. Verdict: NOT FOR CHAT (today REFERENCE-ONLY with a leak). Outcome: not for the chat; reason: operator job that needs the local identity gate and key secrets. Remove `admin` from the chat answer or answer one refusal line. Defects: leak at T:2180; C:83-92 subcommand list omits `brain-write` (C:382); C:200 raw `{default_days}` placeholder; step 3 "Total requests this month" (C:131) has no data source (the two commands at C:105, C:109 give keys and requests only) GUESS.
10. Runs without Theo: (a) every step calls the key service, not Theo; on failure "show `?` instead of a number" (C:142). (b) n/a. (c) nothing.

## 3. agentshield

1. Job: "Scan the plugin's own agent-config surfaces for known attack patterns before you trust a fresh MCP server, hook, or skill." (C:4). Kind: developer or maintenance.
2. Terminal path: C:38 "Invoke the `agentshield` Skill via the Skill tool". skills/agentshield/SKILL.md has the SAME body (diff of the two bodies: identical); its step 1 says to invoke the agentshield Skill again. No step names a script. The real scan is `runAgentShieldScan` (lib/core/security/agentshield-run.cjs) with the CLI `scripts/agentshield-scan-cli.cjs` (header lines 7-25). The model must find that script alone. GUESS: it runs the CLI through Bash.
3. Decision moments: declared none. Real: none. Match.
4. MCP route: no MCP route (a search of lib/mcp for "agentshield" found nothing).
5. Chat blockers: bash; reads plugin files (hooks, skills, package.json) that only the local install has.
6. Honesty: C:40-42 "The skill runs the shipped orchestrator `runAgentShieldScan()`". The skill text runs nothing; it points at itself.
7. Boundaries: Part 8: local only. No room write. Part 9: not applicable.
8. Framework: none. Not a method.
9. Verdict: NO ROUTE, NOT FOR CHAT. Outcome: not for the chat; reason: it scans the local plugin install for an operator or a release. Defects: self-reference loop (C:38 and skills/agentshield/SKILL.md step 1); `allowed-tools: [Bash, Read]` (C:19) omits the Skill tool that step 1 needs.
10. Runs without Theo: (a) no Brain call. (b) n/a. (c) nothing for Theo; name `scripts/agentshield-scan-cli.cjs` in step 1.

## 4. analyze-needs

1. Job: "Surface user needs that change the problem statement." (C:4). Kind: methodology for a person.
2. Terminal path: read R/analyze-needs.md, voice-dna.md, `room/STATE.md` (C:69-71); ask depth (C:75); run the 5 phases of the reference (R/analyze-needs.md:37-67); build the artifact from the template (R:73-117); ask (C:84); Write to `room/market-analysis/`.
3. Decision moments: declared F.8 (basket of needs). Real: "Quick pass or deep dive?" (C:75); "File this to market-analysis?" (C:84); next method offer (C:87). MISMATCH: no basket step exists in the body; the real moments are one F.1 choice and one F.0 filing approval.
4. MCP route: `methodology` command `analyze-needs` (T:383). Deciding line: `let response = buildContext(pluginRoot, roomDir, command, context);` (T:1585). The chat gets R/analyze-needs.md plus STATE.md. Reference text only. F3 applies.
5. Chat blockers: none technical; the method is a conversation. Filing needs `artifact_file`.
6. Honesty: F2, F3.
7. Boundaries: Part 8: no Brain call. Part 9: no claim node; a file write after a typed yes. Write path: F5. `produces: room/market-analysis/jtbd-analysis/*` (C:26) against "market-analysis" (C:84).
8. Framework: Jobs to Be Done (JTBD). Ordered steps: YES (5 phases, each with an end state); recipe fit is good. PWS: chapters/week-03-jobs-to-be-done.md, heading "Jobs To Be Done: From What They Say to What They're Actually Doing".
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (5 step cards, filing through `artifact_file`). Defects: hitl mismatch (C:7); produces path mismatch (C:26 against C:84); F2, F3.
10. Runs without Theo: (a) no step calls Brain or Theo. (b) command file: NO (it holds 3 lines of flow); the plugin reference file: YES. Rating PARTLY (the steps live in R/analyze-needs.md, not in the command). (c) Declare the reference phases as the recipe steps and add the "own text" label.

## 5. analyze-systems

1. Job: "See how subsystems connect, where they break, where they leverage each other." (C:4). Kind: methodology for a person.
2. Terminal path: read R/analyze-systems.md, voice-dna.md, STATE.md (C:67-69); ask depth (C:73); 5 phases (R:28-59: focal level, one level up, one level down, reverse salient, leverage test); artifact; ask (C:80); Write to `room/solution-design/`.
3. Decision moments: declared F.8. Real: depth choice (C:73); filing approval (C:80); offer of `/mos:find-bottlenecks` (C:82). MISMATCH: same as section 4.
4. MCP route: `analysis` command `analyze-systems` (T:391). Deciding line: `: buildContext(pluginRoot, roomDir, command, context);` (T:1672). Reference text only. F3 applies (T:1642).
5. Chat blockers: none technical.
6. Honesty: F3. Three names for one method: description "layers and leverage points" (C:3), `frameworks: ["Systems Thinking"]` (C:23), body "Nested Hierarchies analysis" (C:63).
7. Boundaries: no Brain call. Write path F5. `produces: room/**/systems/*` (C:24) against "solution-design" (C:80).
8. Framework: declared Systems Thinking; the method that runs is Nested Hierarchies. Ordered steps: YES (5 phases). PWS: chapters/nested-hierarchies.md, heading "Nested Hierarchies: Where the Problem Actually Lives"; chapters/week-06-systems-problems.md, heading "Nested hierarchies: find the level that holds your lever".
9. Verdict: REFERENCE-ONLY. Outcome: recipe path. Defects: framework name mismatch (C:23 against C:63); hitl mismatch (C:7); produces mismatch (C:24).
10. Runs without Theo: (a) no Brain call. (b) PARTLY: the steps live in R/analyze-systems.md. (c) Same as section 4; correct the framework name so a Theo lookup and the own text name the same method.

## 6. analyze-timing

1. Job: "Find the timing window your venture sits inside." (C:4). Kind: methodology for a person.
2. Terminal path: read R/analyze-timing.md, voice-dna.md, STATE.md (C:89-91); ask depth (C:95); 6 phases (R:43-74); offer `/mos:research` when evidence is thin (C:97); artifact; ask (C:104); Write to `room/market-analysis/`.
3. Decision moments: declared F.1. Real: depth choice (C:95); research offer (C:97); filing approval (C:104). Partial match: the research offer is F.1; the filing approval is F.0.
4. MCP route: `analysis` command `analyze-timing` (T:391), `buildContext` (T:1672). Reference text only. F3 applies.
5. Chat blockers: none for the method. The research offer needs `research_run` in the chat (the reference names `/mos:research`).
6. Honesty: F3.
7. Boundaries: no Brain call in the body. Write path F5. `produces: room/**/timing/*` (C:26) against "market-analysis" (C:104).
8. Framework: S-Curve Analysis; Adoption-Capacity Theory. Ordered steps: YES (6 phases, the last is a timing verdict). PWS: chapters/week-04-trend-analysis-s-curves.md, heading "The S-curve: which curve are you standing on?". Adoption-Capacity: named in body text of chapters/week-04-trend-analysis-s-curves.md and chapters/nested-hierarchies.md; no heading found. The reference file holds no Adoption-Capacity step.
9. Verdict: REFERENCE-ONLY. Outcome: recipe path. Defects: second declared framework has no method text (C:25); produces mismatch (C:26).
10. Runs without Theo: (a) no Brain call. (b) PARTLY: S-Curve steps are complete in R/analyze-timing.md; Adoption-Capacity steps are missing. (c) Declare the 6 phases as the recipe; add or remove the Adoption-Capacity claim.

## 7. auto-explore

1. Job: "Let Larry decompose your domain before you even ask." (C:3); real job: manual fallback for the ambient domain breakdown (C:2). Kind: intelligence or research.
2. Terminal path (body, C:43-80): check file `$1`; `store.computeMaterialId`; `store.findLatest`; `agent.surfaceFinding({finding: theComputedFinding, ...})`; F.1 card Explore, Skip, Later; `store.appendMaterial`; `agent.handleUserResponse` (INFORMS edge on Explore). Ambient path: PostToolUse `scripts/auto-explore-fingerprint.cjs` (hooks/hooks.json:296), drain (hooks/hooks.json:392), child `scripts/auto-explore-fire.cjs`.
3. Decision moments: declared F.3 (depth budget). Real: one F.1 card with three verbs (C:78). MISMATCH.
4. MCP route: no MCP route for the command. The ambient run starts from `stop_gate_check`: `require('../core/ambient-trigger.cjs')` (lib/mcp/stop-gate-handler.cjs:249).
5. Chat blockers: bash and node `require`; the hook path. The ambient trigger spawns a local child (lib/core/ambient-trigger.cjs header), which the local MCP server can do.
6. Honesty: the body never computes the finding. `theComputedFinding` (C:72) has no source step; the export `composeAutoExploreFinding` exists (lib/agents/auto-explore-agent.cjs:1139) and the body does not call it.
7. Boundaries: Part 8: ambient argv carries hashes and enums only (lib/core/ambient-trigger.cjs header). Part 9: edge on a human pick. Write path: JSONL ledger outside the room graph plus one edge.
8. Framework: "Domain Selection" (C:32). Not a step method. PWS: the name has no heading in chapters; it appears in corpus/notion-export/events-database/week-7-combining-tools.md.
9. Verdict: NO ROUTE (ambient part works through `stop_gate_check`). Outcome: server-side path that exists: keep `stop_gate_check` as the chat path; add no command route. Defects: missing compute step (C:72); `require('lib/...')` without the plugin root (C:51, C:70); hitl mismatch (C:7); no `name:` key in frontmatter (C:1-2).
10. Runs without Theo: (a) no Brain call in the body. (b) n/a (not a person method). (c) nothing.

## 8. beautiful-question

1. Job: "Reformulate the problem before solving the wrong one." (C:4). Kind: methodology for a person.
2. Terminal path: read R/beautiful-question.md, voice-dna.md, STATE.md (C:68-70); ask depth (C:74); 3 phases WHY, WHAT IF, HOW (R:30-55); artifact; ask (C:81); Write to `room/problem-definition/`.
3. Decision moments: declared F.9 (fixed-order walk). Real: depth choice (C:74); filing approval (C:81). The walk matches F.9, but C:76 says "You are NOT following a rigid script" and allows a skip. Partial mismatch.
4. MCP route: `methodology` command `beautiful-question` (T:381), `buildContext` (T:1585). Reference text only. F3 applies.
5. Chat blockers: none technical.
6. Honesty: F2, F3.
7. Boundaries: no Brain call. Write path F5. `produces: room/problem-definition/beautiful-question/*` (C:26) against "problem-definition" (C:81).
8. Framework: Beautiful Question Framework. Ordered steps: YES (3 phases and a final question). PWS: chapters/beautiful-question.md, heading "The Beautiful Question: From Good Answers to Good Questions".
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (best first recipe of the batch: 3 steps, one output). Defects: F2, F3; produces mismatch (C:26).
10. Runs without Theo: (a) no Brain call. (b) PARTLY: steps live in R/beautiful-question.md. (c) Declare the 3 phases as the recipe and add the label.

## 9. bono

1. Job: "Spawn a parallel research swarm, debate it as inter-hat arguments over a graph-proposed what-if, and land a navigator-confirmed synthesis." (C:4). Kind: intelligence or research (declared `kind: methodology`).
2. Terminal path: topic card with JTBD read `lib/hmi/jtbd-state.cjs getCurrent` (C:91); "Engine 1 decomposition" (C:95); `assembleTeam` (C:99); `runCellFanout` with `personaDispatchCell` and web research (C:103); hypothesis card, then `runDebate` (C:109); Minto synthesis JSON (C:115); ruling card, then `node scripts/close-loop.cjs close --room ... --surface bono --payload ...` (C:123); `version-log` (C:135); `offer-experts`, `file-expert` (C:150-152). Only the close-loop steps have a script. No script calls `runDebate` (search of scripts: none); `runCellFanout` is called only by scripts/persona-hats.cjs:3708. The body gives no command for steps 2 to 5. GUESS: the model simulates them or writes ad hoc node.
3. Decision moments: declared topic-confirm F.1, hypothesis-confirm F.1, ruling F.5. Real: those three, plus the expert-keep card (C:152) that is not declared. MISMATCH (one missing stage).
4. MCP route: no MCP route. The body says so: "no MCP tool wraps this spine today" (C:127).
5. Chat blockers: parallel fan-out; WebSearch and WebFetch; bash (`close-loop.cjs`); temp files outside the room (C:121); a long job.
6. Honesty: C:143 says Desktop renders the three gates "as a structured-prompt fallback"; C:127 says the close cannot run there. On Desktop the run can not finish; C:143 reads as a working path. C:76 states the command "SEQUENCES the shipped BONO substrate" with no door for the debate.
7. Boundaries: Part 8: generic handles only, guard `part8-egress-guard.classify` (C:103, C:141). Part 9: every node `proposed` (C:140); close waits for APPROVE (C:121). Write path: `writeCloseLoop` through navigation.cjs.
8. Framework: Six Thinking Hats. Ordered steps: YES (8 phases), but the steps are engine runs, not cards for a person. PWS: chapters/bono-validation.md, heading "BONO: Six Hats, One Verdict".
9. Verdict: NO ROUTE. Outcome: pointer with the technical blocker (fan-out, web legs, no door for `runDebate`, close-loop script). A later server-side path needs its own ruling. Defects: no runnable door for steps 2 to 5 (C:95-109); undeclared fourth gate (C:152); C:143 against C:127.
10. Runs without Theo: (a) "any hat's Brain leg" (C:141); no line says what happens on failure. (b) NO: the file names modules, not the method steps a person can follow. (c) Not possible as text; for a light run point to the Six Hats recipe of `/mos:think-hats`.

## 10. brain-derive

1. Job: "Pull the Brain's framework recommendations for your current section." (C:3). Kind: developer or maintenance (context refresh).
2. Terminal path: one command: `node ${CLAUDE_PLUGIN_ROOT}/scripts/brain-derive-command.cjs $ARGUMENTS` (C:117). The script reads the central registry for the active room (scripts/brain-derive-command.cjs:286-301), calls `brainDerivation.deriveSection` for each section (:536), writes BRAIN.md for each section, prints a Shape E report.
3. Decision moments: declared F.0 (one approve, reject or defer). Real: none; the script runs and writes on invocation. `--dry-run` is the only preview (C:74). MISMATCH.
4. MCP route: no MCP route (search of lib/mcp for "brain-derive" and "deriveSection": none).
5. Chat blockers: bash; a Brain network call from the script.
6. Honesty: C:140 "Desktop: the same slash command runs when the plugin is connected." False for the chat: no shell there. Error text "Set one with /mos:rooms switch <slug>" (C:104; scripts/brain-derive-command.cjs:424): commands/rooms.md has the subcommand `open`, not `switch` (commands/rooms.md:283).
7. Boundaries: Part 8: every call goes through `buildBrainQueryContext` and an allow-list (C:110; script header :56-57). Part 9: writes BRAIN.md files, no claim. Write path: the script uses the central registry (registered-rooms friendly).
8. Framework: none. Not a method.
9. Verdict: NO ROUTE. Outcome: server-side path: expose `deriveSection` (lib/core/brain-derivation.cjs) on an existing tool as a gated op (for example `room_state`), or keep it terminal-only with a pointer; this is a new op and needs a ruling. Defects: C:140 false surface claim; hitl mismatch (C:7); `switch` name (C:104); no `name:` key (C:1-2).
10. Runs without Theo: (a) the whole command is a Brain call. On failure: "Brain offline, no derivation possible ... exit 0 (soft-fail)" (C:100). Stop, no write. (b) n/a. (c) nothing; the soft-fail is honest.

## 11. build-knowledge

1. Job: "Turn your room into a knowledge graph you can query." (C:4); the body runs Ackoff's DIKW climb (C:66). Kind: methodology for a person.
2. Terminal path: read R/build-knowledge.md, voice-dna.md, STATE.md (C:70-72); read typed claims with the SQL at C:85-93 through `openRoomDb` (C:78) and group by rung (C:97-101); ask direction (C:118); 5 phases up or 5 down (R:52-93); Camera Test at each rung (R:42); artifact; ask (C:127); Write to `room/problem-definition/`.
3. Decision moments: declared one stage F.9 plus F.2. Real: "climbing up ... or climbing down" (C:118), a two-way choice that is not declared; filing approval (C:127). MISMATCH (missing choice and approval).
4. MCP route: `methodology` command `build-knowledge` (T:382), `buildContext` (T:1585). The chat gets R/build-knowledge.md only; the graph-reader part (C:74-114) is in the command file and never reaches the chat. F3 applies.
5. Chat blockers: the SQL read has no door script; in the chat `claim_read` gives the claims and the counts.
6. Honesty: `help_jtbd` promises "a knowledge graph you can query" (C:4); the command writes one markdown file. The SQL step names no command to run it (C:78-93); `allowed-tools` has no AskUserQuestion (C:32-36) though the body asks two questions.
7. Boundaries: Part 8: local read only (C:113). Part 9: shows proposed against confirmed (C:111). Write path F5.
8. Framework: Ackoff Pyramid. Ordered steps: YES (5 rungs, two directions, a verdict). PWS: chapters/week-01-a-framework-for-innovation.md, heading "Steps one and two: climb Ackoff's Pyramid up or down".
9. Verdict: REFERENCE-ONLY. Outcome: recipe path, with `claim_read` as step 0. Defects: no door for the SQL read (C:78); job text mismatch (C:4); hitl mismatch (C:7-10); `produces: room/**/knowledge/*` (C:29) against "problem-definition" (C:127).
10. Runs without Theo: (a) no Brain call. (b) PARTLY: steps live in R/build-knowledge.md. (c) Declare the two directions as two recipes and add the label.

## 12. build-thesis

1. Job: "Compose the investment-grade thesis from your room's evidence." (C:4). Kind: methodology for a person.
2. Terminal path: read R/build-thesis.md, voice-dna.md, STATE.md, the financial-model and business-model sections (C:81-84); 4 phases: problem validation, Ten Questions gate (6 of 10 to pass), deep dive of 6 categories, verdict (C:90-93; R:39-131); research offer (C:91); artifact with the investment disclaimer (C:95); ask (C:100); Write to `room/financial-model/`.
3. Decision moments: declared F.9. Real: research offer (C:91); the gate result (a rule, not a person choice); filing approval (C:100); next method offer (C:103). Partial match: the walk is ordered; the filing approval is not declared.
4. MCP route: `intelligence` command `build-thesis` (T:399). Deciding line: `return textResponse(buildContext(pluginRoot, roomDir, command, context) + assessmentExtra + suggestedNext);` (T:1740). Reference text R/build-thesis.md only.
5. Chat blockers: none technical; the research offer needs `research_run`.
6. Honesty: C:88 says "two-phase structured assessment"; the list has 4 phases (C:90-93). The `intelligence` description says "Larry evaluates with calibrated assessment" (T:1688 region); the handler evaluates nothing.
7. Boundaries: no Brain call in the body. Write path F5. `produces: room/**/thesis/*` (C:26) against "financial-model" (C:100).
8. Framework: declared "PWS Value Proposition" (C:25); the body runs the Investment Thesis with the Ten Questions gate. Ordered steps: YES (4 phases with a gate). PWS: "Ten Questions" appears in chapters/introduction-kinds-of-problems.md body text; "investment thesis" in chapters/heart-pitch-framework.md body text; no heading holds this method. The source of the method is corpus/research/toolbox-knowledge-thesis-foundations-2026-10-14/build-thesis-skill.md. Rating: the PWS source holds it only as toolbox material.
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (4 step cards, gate result on the card). Defects: framework name mismatch (C:25 against C:77); "two-phase" (C:88); produces mismatch (C:26).
10. Runs without Theo: (a) no Brain call. (b) PARTLY: steps live in R/build-thesis.md. (c) Declare the 4 phases as the recipe; correct the framework name; add the label.

## 13. causal

1. Job: "Trace cause-and-effect chains across your room's claims." (C:4). Kind: methodology for a person (extraction with a graph write).
2. Terminal path (`extract` only): get artifact path (C:97); read `room/<path>` and STATE.md (C:99-107); optional references/brain/query-patterns.md Pattern 11 (C:109); extract at most 5 cause, mechanism, effect rows (C:113-147); show table (C:153-167); wait for accept, edit or reject (C:173-183); Write `.causal-extract.json` in the room root (C:191); `node scripts/causal-to-graph.cjs "room/"` (C:223); report (C:235).
3. Decision moments: declared F.9. Real: one basket: accept all, accept some, edit, reject (C:162-166). MISMATCH: this is F.8 with an edit verb, not an ordered walk.
4. MCP route: `analysis` commands `causal-extract`, `causal-trace`, `causal-predict` (T:394). `loadReference` finds no file: no R/causal-extract.md, no commands/causal-extract.md, no `causal-` prefix in the fallback map (T:736-740). Deciding line: `if (!ref) parts.push('> Note: No reference file found for "' + command + '". Available commands in this group will still work.')` (T:833). The chat gets room state and that note.
5. Chat blockers: bash for the bridge; a Write of a dot file in the room root.
6. Honesty: C:78-79 and C:85 say trace and predict "ship in v1.7.0"; the product is v2.0.0-beta; nothing ships them. The `analysis` description lists causal-trace and causal-predict as analyses (T:1626). T:833 says the commands "will still work"; they do nothing. C:93 and C:220 say "confirmed claims".
7. Boundaries: Part 8: Pattern 11 is optional and generic. Part 9: the bridge inserts `CausalClaim` nodes with `insertNode(conn, claim.id, 'CausalClaim', props, { epistemic_type: 'derived_fact' })` (lib/core/lazygraph-ops.cjs:1263) through lazygraph-ops, not through the navigation.cjs claim writer; the node carries no `proposed` status in that call. UNVERIFIED what default `insertNode` sets. A typed accept is the only gate. Write path: Write tool plus script on `room/`.
8. Framework: Root Cause Analysis (declared); the body is causal claim extraction. Ordered steps: YES (read, extract, basket, write). PWS: chapters/root-cause-and-the-vital-few.md, heading "Root Cause and the Vital Few: 5 Whys and the 80/20 Rule" (a different method from this extraction).
9. Verdict: REFERENCE-ONLY with no reference (broken). Outcome: real work on an existing MCP tool: `claim_write` with `knowledge_type: causal` (writeClaimNode, lib/core/navigation/typed-claim.cjs), claims land proposed, the basket plays in the method card; no new tool. Defects: T:833 and T:736-740; stale "v1.7.0" (C:78-85); `/mos:setup graph` does not exist (C:268; commands/setup.md has brain, transcription, hsi, meetings, rooms); Part 9 path (lazygraph-ops.cjs:1263); hitl mismatch (C:7).
10. Runs without Theo: (a) C:109 only: "Never gate extraction on Brain availability". Continue. (b) YES: the extraction rules, the basket and the write are in the command file. (c) Nothing for the text; change the write to `claim_write` and add the label.

## 14. challenge-assumptions

1. Job: "Stress-test the assumptions your room is built on." (C:4). Kind: methodology for a person.
2. Terminal path: read R/challenge-assumptions.md, voice-dna.md, STATE.md (C:72-74); ask depth (C:78); 4 phases: status quo, four killing questions, pre-mortem, strengthen or kill (R:33-58); artifact; ask (C:85); Write to `room/competitive-analysis/`.
3. Decision moments: declared F.8. Real: depth choice (C:78); filing approval (C:85). MISMATCH: no basket step in the body.
4. MCP route: `methodology` command `challenge-assumptions` (T:382), `buildContext` (T:1585). Reference text only. F3 applies.
5. Chat blockers: none technical.
6. Honesty: C:80 "The engine runs the `black-hat` lens in `single` rotation mode ... and synthesizes with the `tension-map` synthesizer". No step calls `lib/core/lens-engine.cjs`; no script calls it for this command (the only script callers are scripts/persona-hats.cjs:2439 and scripts/mindrian-tools.cjs:363). The text states engine work that no code path of this command does. F2, F3.
7. Boundaries: no Brain call. Write path F5. `produces: room/**/challenge/*` (C:24) against "competitive-analysis" (C:85).
8. Framework: Red Teaming; Pre-mortem Analysis; "CIAs approach to challenging analytical assumptions"; Black Hat Thinking. Ordered steps: YES (4 phases, final verdict). PWS: chapters/week-02-nested-hierarchies-red-teaming.md, heading "How does red teaming break the map you just drew?"; chapters/red-teaming.md, heading "The Devil's Advocate: argue against sainthood while it can still be undone". Pre-mortem: no chapter heading (corpus/research toolbox inputs only).
9. Verdict: REFERENCE-ONLY. Outcome: recipe path (4 step cards; a ranked assumption list at the end can be a basket). Defects: engine claim with no call (C:68, C:80); hitl mismatch (C:7); produces mismatch (C:24).
10. Runs without Theo: (a) no Brain call. (b) PARTLY: steps live in R/challenge-assumptions.md. (c) Declare the 4 phases as the recipe; remove the engine sentence or wire it; add the label.

## 15. compare-ventures

1. Job: "Set two or more ventures side-by-side, scored." (C:4); the body finds similar past projects in the Brain (C:63). Kind: intelligence or research (declared methodology).
2. Terminal path: read references/brain/query-patterns.md and STATE.md (C:69-70); take the venture description, domain and frameworks from the room (C:76-79); run pattern `brain_find_patterns` with framework names (C:85); run `brain_search` with "`$search_text` = venture description from room" (C:92-93); synthesize aggregate lessons (C:100-111); privacy rules (C:115-118). No file is written.
3. Decision moments: declared F.5 (resolve among branches). Real: none; one closing question (C:126). MISMATCH.
4. MCP route: `intelligence` command `compare-ventures` (T:399), `buildContext` (T:1740). No R/compare-ventures.md, so the chat gets the whole command file, with step 3.
5. Chat blockers: none technical (the Brain shim tools exist in the chat); the blocker is the content of step 3.
6. Honesty: `help_jtbd` says "side-by-side, scored" (C:4); nothing is scored and no second venture is set beside the room. `produces: room/competitive-analysis/comparison/*` (C:24) but `allowed-tools` has no Write and the body files nothing. The patterns use labels `Example`, `CO_OCCURS`, `APPLIED_IN` (references/brain/query-patterns.md:113-128) of the earlier Brain; UNVERIFIED that Theo holds them.
7. Boundaries: Part 8 BREACH BY INSTRUCTION: C:93 tells the model to send the room's venture description to a Brain tool. It contradicts the sprouts rule of references/brain/query-patterns.md:14-21. On the terminal the shim guard (F6) can refuse it; the instruction still reaches the chat verbatim through T:1740. Part 9: no write.
8. Framework: declared "PWS Triple Validation Compass" (C:23); the body does not use it. Ordered steps: no person steps (two lookups and a summary). PWS: "Triple Validation" appears in body text of chapters/pws-value-proposition.md and chapters/bono-validation.md; no heading; no method for venture comparison found.
9. Verdict: REFERENCE-ONLY. Outcome: pointer with the technical blocker until step 3 is rewritten to sprouts (framework names and problem type only); then real work on the existing `brain_query` and `brain_search` shim tools. Defects: Part 8 instruction (C:93); stale and missing tools `mcp__mindrian-brain__read_neo4j_cypher` (C:30, C:92; the shim has no such tool, scripts/mindrian-brain-mcp-client.cjs:234-386); job text mismatch (C:4); framework mismatch (C:23); hitl mismatch (C:7); `/mos:setup brain` now says "nothing to configure" (C:65; commands/setup.md:128-132).
10. Runs without Theo: (a) every step. "If Brain is not available ... tell the user ... Then stop." (C:65). Refuse and stop. (b) NO: the file holds lookups, not a method. (c) Not possible as own text; without Theo the honest answer is a refusal line. A real side-by-side method would be a new text.

## 16. correct-reference-now

1. Job: "Keep one trustworthy now so time deltas never drift." (C:4). Kind: developer or maintenance.
2. Terminal path: read the date from the model context or `$ARGUMENTS` (C:64-66); `node -e` `readSeam()` of lib/core/temporal/reference-now.cjs (C:71); when the dates differ, `node -e` `applyCurrentDate` plus `writeSeam(undefined,{floorMs,source:'currentDate'})` (C:81), which writes `~/.mindrian/reference-now.json` (C:51); one confirmation line (C:84).
3. Decision moments: declared F.0 (approve or reject one correction). Real: none; step 3 writes with no question. MISMATCH.
4. MCP route: no MCP route (search of lib/mcp for "reference-now": none).
5. Chat blockers: bash; a file outside the room.
6. Honesty: none found. The file states its limits (C:57-60).
7. Boundaries: Part 8: local only, no room read (C:57). Part 9: no claim. Write path: one home-directory file, not a room.
8. Framework: none. Not a method.
9. Verdict: NO ROUTE, NOT FOR CHAT. Outcome: not for the chat; reason: the seam repairs a hook subprocess that has no date, and the chat runs no hook. Defects: hitl mismatch (C:8-9); the argument date at C:81 goes into a `node -e` string by hand substitution (injection risk when the argument is not a date) GUESS.
10. Runs without Theo: (a) no Brain call (C:58). (b) n/a. (c) nothing.

## 17. dashboard

1. Job: "Open your room as a browser dashboard, De Stijl grid + graph." (C:4). Kind: export or view.
2. Terminal path by argument: `live`: `node scripts/serve-dashboard-live` on 127.0.0.1:3131 (C:79-82); none: `bash scripts/serve-dashboard`, Python `http.server` on 8420 (C:89; scripts/serve-dashboard:66); `stop` and `open`: `lsof` loops (C:99-115); `shell`: `node lib/ui-shell/launch.cjs start|stop|status` (C:123-128). Pre-flight comes after the routing as "Step 1" (C:130-140).
3. Decision moments: declared F.1 ("one next move"). Real: none in the command (C:9 itself says "no fork in this command itself"). MISMATCH: declare none, or name the footer.
4. MCP route: `export` command `dashboard` (T:529). Deciding line: `noWriteBanner('Nothing is rendered here; run /mos:' + command + ' on the CLI to actually produce the artifact.')` (T:1983). Reference text only. A real chat twin exists and the answer does not name it: MCP App tool `room-dashboard` (lib/mcp/app-views.cjs:326). `view_compile` view `dashboard` is not wired.
5. Chat blockers: process spawn; a local port; a browser; Python; `lsof`.
6. Honesty: C:146 "No chat yet -- that arrives in the next release." A promise with no code. T:1983 sends the person to the terminal though `room-dashboard` works in the chat. C:154-156 and C:161 give two different fixed texts for Desktop.
7. Boundaries: Part 8: local only; `MOS_BIND_ALL=1` refused (C:82). No room write. Part 9: not applicable.
8. Framework: none. Not a method.
9. Verdict: REFERENCE-ONLY. Outcome: real work on an existing MCP tool: answer `export dashboard` with the `room-dashboard` app view (lib/mcp/app-views.cjs:326); no new tool. Defects: T:1983 wrong pointer; `lsof` does not exist on Windows (C:100, C:111); pre-flight after the action (C:130); C:146 promise; hitl mismatch (C:8).
10. Runs without Theo: (a) no Brain call. (b) n/a. (c) nothing.

## 18. deck

1. Job: "Pick a deck style; Larry builds it section by section from your room and binds the brand." (C:4). Kind: export or view (with a guided build).
2. Terminal path: read voice-dna.md and data/deck-styles.json (C:69-70); resolve the room, or a room card from `scripts/room-registry list` (C:71); style card Feynman, HEART, mesh, other (C:75); Feynman: 6 stages in order (C:86); HEART: 5 sections, method text "GENERIC from the Brain" (C:90); for each section a card accept, reshape, skip (C:100); "resolve the chosen path's chain through `lib/workflow/command-resolver.cjs`" then `runChain` (C:114); render with `scripts/generate-deck.cjs` and `scripts/generate-presentation.cjs` (C:60, C:110).
3. Decision moments: declared F.1 (one closing gate). Real: room card (C:71); style card (C:75); one card for each section, 5 to 11 cards (C:100). MISMATCH: an ordered walk with a gate at each step (F.9 class) is declared as one F.1.
4. MCP route: no MCP route. `view_compile` lists `deck` and answers that it is not wired (lib/mcp/tools/views.cjs:485 region).
5. Chat blockers: bash for the generators; HTML file output; the registry script.
6. Honesty: three statements have no code. (i) C:114: the route ids `feynman-pipeline`, `heart-structure`, `mesh-compose` exist only in data/deck-styles.json and the deck command and skill files; no resolver or registry file holds them (repo search), so the "resolve then runChain" step can not run. (ii) C:60, C:110: `scripts/generate-deck.cjs` builds a fixed 10-slide YC seed deck from room sections (its header, lines 5-19); it takes no Feynman or HEART section input, so the built sections are not what it renders. (iii) C:58: "feynman-engine" alias: no skills/feynman-engine in the repo.
7. Boundaries: Part 8: stated well (C:92, C:120): method name to the Brain, room content never. Part 9: no claim; the deck is a file. Write path: generator output; `produces: ""` (C:21).
8. Framework: `frameworks: []`; the body uses the Feynman method and HEART. Ordered steps: YES (6 stages; 5 sections); recipe fit is good. PWS: chapters/feynman-method.md, heading "The Feynman Test: Simplicity as Proof"; chapters/heart-pitch-framework.md, heading "The HEART Framework: Five Claims, Not a Good Story"; chapters/week-11-pre-mid-term-presentation.md, heading "Build the pitch with HEART".
9. Verdict: NO ROUTE. Outcome: recipe path: play the stages from data/deck-styles.json as step cards with the pick in the card; file the section text with `artifact_file`; point to the terminal for the HTML render. Defects: dead resolver step (C:114); generator mismatch (C:60); missing alias target (C:58); hitl mismatch (C:8); `allowed-tools` holds no Brain tool though HEART text comes from the Brain (C:24-29, C:90).
10. Runs without Theo: (a) the HEART path fetches method text from the Brain (C:90). No line says what to do on failure. (b) PARTLY: stage and section ids and order are in data/deck-styles.json; the stage prompts are in skills/mos-deck-engine/SKILL.md (C:86), a deprecated redirect file; HEART method text is not in the plugin. (c) Put a short own HEART text beside the data map and say "own text" on the card when the Brain does not answer.

## 19. deep-grade

1. Job: "Get the rigorous grading pass (Brain-enriched, 100+ student calibration)." (C:4). Kind: intelligence or research (declared methodology).
2. Terminal path: check Brain with `brain_schema`, then `get_neo4j_schema` (C:74); `node lib/core/model-profiles.cjs resolve <roomDir> grading` (C:81); orchestrator runs patterns `brain_grade_calibrate` and `brain_gap_assess` one time (C:93-95); read agents/grading.md (C:100); Agent tool: 4 parallel component agents (C:136-138; agent tools: brain_ask, brain_search, Read, agents/grading.md:6-9); orchestrator scores Completeness, lists disputes, computes aggregate and percentile (C:165-181); Larry writes the review by the contract of R/grade.md (C:200); `mktemp` draft plus `node scripts/check-review-contract.cjs check` at most 3 times (C:214-222); ask (C:227); Write to `room/competitive-analysis/`.
3. Decision moments: declared F.8. Real: one filing approval (C:227). MISMATCH: the five components are scored by agents, not picked by a person.
4. MCP route: `intelligence` command `deep-grade` (T:400). Deciding lines: T:1728-1731 add references/personality/assessment-philosophy.md; T:1740 returns `buildContext` (the whole command file; no R/deep-grade.md). Reference text only. Real part for the chat: `artifact_file` runs the same review check, `reviewContractRefusal` (lib/mcp/tools/views.cjs:175, :250), as C:223 says.
5. Chat blockers: agent fan-out; bash (model resolve, mktemp, check script); the Brain calibration data.
6. Honesty: "100+ real student projects" (C:4, C:18, C:66) against a calibration pattern with `LIMIT 20` over `Example` nodes (references/brain/query-patterns.md:59-76); UNVERIFIED that Theo holds graded examples. The `intelligence` description promises "calibrated assessment" (T:1688 region) and returns text.
7. Boundaries: Part 8: the two patterns take framework names (query-patterns.md:63, :199); the component agents hold Brain tools and read the room, so a room-text leak is possible in an agent call; guard F6 applies. Part 9: a review file, no claim; filing waits for a yes. Write path: Write on CLI, `artifact_file` in the chat.
8. Framework: declared "PWS Triple Validation Compass" (C:26); the body uses a 5-component rubric (C:100-102). Ordered steps: YES (calibrate, 5 components, consolidate, review, check, file). PWS: "Triple Validation" in body text of chapters/pws-value-proposition.md; no heading; the 5-component rubric is plugin text (agents/grading.md), not a PWS chapter method.
9. Verdict: PARTIAL (reference text plus a real, checked filing door). Outcome: recipe path: 5 component cards scored in order by the assistant, then `artifact_file` (reviewContractRefusal); state "no calibration data" when the Brain gives none. Defects: tool `get_neo4j_schema` does not exist (C:74); F4 (C:68, C:74); file target `room/competitive-analysis/` (C:227) against `produces: room/**/deep-grades/*` (C:27); framework mismatch (C:26); hitl mismatch (C:7); "100+" claim.
10. Runs without Theo: (a) steps 1 and 3 (C:74, C:93). On failure: "This command needs Larry's Brain connected ... Or use `/mos:grade` ... Then stop." (C:68). Refuse and stop. (b) PARTLY: the rubric is in agents/grading.md and the review contract in R/grade.md; the calibration anchors are missing without Theo. (c) Let it run from the rubric text with the label "own text, no calibration, no percentile" in place of the stop.

---

## Summary table

| command | kind | class | outcome | defects | own_text |
|---|---|---|---|---|---|
| act | room operation | PARTIAL | existing tools `chain_run` + `gate_answer`, recipe player for host steps | 4 | n/a |
| admin | maintenance | NOT FOR CHAT | not for chat; stop the reference leak | 4 | n/a |
| agentshield | maintenance | NO ROUTE, NOT FOR CHAT | not for chat | 2 | n/a |
| analyze-needs | methodology | REFERENCE-ONLY | recipe path | 4 | PARTLY |
| analyze-systems | methodology | REFERENCE-ONLY | recipe path | 3 | PARTLY |
| analyze-timing | methodology | REFERENCE-ONLY | recipe path | 2 | PARTLY |
| auto-explore | intelligence | NO ROUTE | server-side path that exists (`stop_gate_check`) | 4 | n/a |
| beautiful-question | methodology | REFERENCE-ONLY | recipe path | 3 | PARTLY |
| bono | intelligence | NO ROUTE | pointer with blocker | 3 | NO |
| brain-derive | maintenance | NO ROUTE | server-side path (needs ruling) | 4 | n/a |
| build-knowledge | methodology | REFERENCE-ONLY | recipe path + `claim_read` | 4 | PARTLY |
| build-thesis | methodology | REFERENCE-ONLY | recipe path | 3 | PARTLY |
| causal | methodology | REFERENCE-ONLY (no reference) | existing tool `claim_write` | 5 | YES |
| challenge-assumptions | methodology | REFERENCE-ONLY | recipe path | 3 | PARTLY |
| compare-ventures | intelligence | REFERENCE-ONLY | pointer until step 3 is rewritten | 6 | NO |
| correct-reference-now | maintenance | NO ROUTE, NOT FOR CHAT | not for chat | 2 | n/a |
| dashboard | view | REFERENCE-ONLY | existing app tool `room-dashboard` | 5 | n/a |
| deck | view | NO ROUTE | recipe path + `artifact_file` | 5 | PARTLY |
| deep-grade | intelligence | PARTIAL | recipe path + `artifact_file` | 6 | PARTLY |

Count for each class: PARTIAL 2; REFERENCE-ONLY 9; NO ROUTE 4; NO ROUTE and NOT FOR CHAT 2; NOT FOR CHAT 1; NOT FOR CHAT in total 3; FULL 0.
Commands with no MCP route that the first inventory did not list (0 rows in 405-MCP-PARITY-RESEARCH.md): agentshield, auto-explore, bono, brain-derive, correct-reference-now. `deck` appears there only as an unwired `view_compile` view.

## Top defects of the batch, sorted by harm to a person

1. compare-ventures tells the model to send the room's venture description to a Brain tool (commands/compare-ventures.md:93). The chat receives this instruction verbatim (lib/mcp/tool-router.cjs:1740). Part 8.
2. The router records a completed methodology or analysis step that never ran, with an output path that does not exist (lib/mcp/tool-router.cjs:1595, :1642; lib/mcp/pipeline-state.cjs:180-184). The `methodology` description promises that results are filed. A person and later tools read false room state.
3. `orchestration admin` returns the whole admin panel text to any chat user with no identity check (lib/mcp/tool-router.cjs:537, :2180), against commands/admin.md:50 and :436.
4. act-swarm in the chat states that all frameworks "will execute sequentially with automatic artifact filing" (lib/mcp/tool-router.cjs:2098). Nothing executes.
5. causal: the chat route has no reference at all and says the commands "will still work" (lib/mcp/tool-router.cjs:833, :736-740); the terminal text says trace and predict "ship in v1.7.0" (commands/causal.md:78-85); the bridge writes claim nodes outside the proposed-claim writer (lib/core/lazygraph-ops.cjs:1263).
6. agentshield points at itself: the command says invoke the skill, the skill has the same body (commands/agentshield.md:38). No step names the scan script.
7. deck: the resolver step can not run (commands/deck.md:114; route ids exist only in data/deck-styles.json) and the named generator renders a different, fixed deck (scripts/generate-deck.cjs header).
8. bono: steps 2 to 5 have no runnable door (commands/bono.md:95-109); only the close step has a script.
9. challenge-assumptions states lens-engine work that no code path of the command does (commands/challenge-assumptions.md:80).
10. `export dashboard` sends the person to the terminal although the chat app view `room-dashboard` exists (lib/mcp/tool-router.cjs:1983; lib/mcp/app-views.cjs:326).
11. deep-grade and compare-ventures name Brain tools that do not exist (`get_neo4j_schema`, commands/deep-grade.md:74; `read_neo4j_cypher`, commands/compare-ventures.md:30) and all Brain names in the batch are the stale `mcp__mindrian-brain__*` form.
12. brain-derive says the slash command runs on Desktop (commands/brain-derive.md:140); the chat has no shell.
13. Declared HITL shape does not match the body in 15 of 19 commands (all but agentshield, and partial match in analyze-timing, beautiful-question, build-thesis).
14. `produces:` path does not match the filing question in 8 methodology commands (sections 4, 5, 6, 8, 11, 12, 14, 19).

## Report fields

STATUS: DONE
CHANGED: one new file, .planning/phases/405-claude-desktop-chat-and-code/command-exam/EXAM-BATCH-1.md. No commit.
VERIFIED: PROVEN by read: all 19 command files in full; lib/mcp/tool-router.cjs lines 370-432, 520-836, 1540-1760, 1955-2230; lib/mcp/pipeline-state.cjs:118-203; existence of 62 referenced paths with a shell test (4 missing: references/methodology/deep-grade.md, references/methodology/compare-ventures.md, commands/causal-extract.md, skills/feynman-engine/SKILL.md); `diff` of the agentshield command body and skill body (identical); repo search for the deck route ids, `runDebate`, `lens-engine`, and the batch command names in lib/mcp; PWS headings by `grep` (read only).
UNVERIFIED: no command was run end to end (read-only rule). No Brain or Theo call was made, so the content of the calibration and pattern data in Theo is unknown. The exact line of the `methodology` and `intelligence` description strings was read from the tool text, not counted (marked "region"). The default status that `insertNode` sets for a `CausalClaim` was not read. The behavior of the old Brain tool names on a live install was not tested. Items marked GUESS are not proven. A coordinator message added field 10 (OR-30) during the run; the one-line OR-30 text at 405-CONTEXT.md:98 was read and field 10 is in every section.
RISKS: line numbers move when the files change. "REFERENCE-ONLY" for intelligence commands rests on `buildContext`; a later handler branch would change the class. The recipe outcome assumes that the reference phases are accepted as the recipe steps (OR-27, OR-28).
NEXT: decide the order of the fixes for top defects 1 to 4 (all four are text or small router changes), then give the 7 "recipe path" methodology commands to the Phase 404 recipe declaration work.
