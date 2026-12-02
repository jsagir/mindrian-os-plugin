# EXAM-BATCH-4: commands 58 to 76 (memory-cortex-reach to qualify-opportunity)

Examiner: Elephant, batch 4. Date: 2026-11-27. Repository: /home/jsagi/dev/MindrianOS-Plugin-405 (branch work/405-desktop, version 2.0.0-beta.94 from `node lib/core/repo-version.cjs`).
Method: each command file was read in full. Each called script, lib function and MCP handler was opened or searched. A fact has a file and a line. A guess has the mark GUESS.
Short names: `router` = lib/mcp/tool-router.cjs. `cmd` = commands/<name>.md. "The chat" = the Desktop chat (no agent, no hook, no shell; MCP tools and card views only).
Field 10 follows owner ruling OR-30 (405-CONTEXT.md:98): run with the steps of Theo when Theo answers; run from the own text with a plain label when Theo does not.

---

## 1. memory-cortex-reach

1. Job: bring a stale governing thought or a new contradiction to a decision point (cmd:4). Kind: room operation.
2. Terminal path: the file has no command line and no script call. It describes a sensor (lib/core/sensors/sensor-memory-cortex.cjs:82-91, reach `cross_room`) and says that the orchestrator reads the cortex after approval (cmd:65). The sensor fires only when `ctx.staleGoverningThought` or `ctx.freshContradictions` is set (sensor:55, :64). The string `memory-cortex-bridge` occurs only in two sensor files; no bridge function was found (grep of lib).
3. Decision moments: one F.1 approve before the cortex read (cmd:12, :65). Declared F.1 (cmd:8). Match.
4. MCP route today: no route by name. `suggest_next` and `reach_candidates` dispatch the sensors with `const ctx = { roomDir: roomDir, lowFillSections: null };` (lib/mcp/tools/sensors.cjs:242). The two cortex signals are never set there, so SENS-08 cannot fire in the chat. `context_assemble` (cortex leg) and `contradiction_check` give the same data as real reads.
5. Chat blockers: the signals come from the per-turn navigation engine (lib/core/navigation-engine.cjs), which hooks run.
6. Honesty: cmd:74-75 states that Desktop and Cowork surface the signal. No code does that for the chat.
7. Boundaries: Part 8 clean (enum and scalar only, cmd:61). Part 9: `memory_event_only`, no claim node (cmd:65). No room write.
8. Framework: none (cmd:26). Not a method.
9. Verdict: PARTIAL. Outcome: real work on existing tools: `context_assemble` + `contradiction_check`; set the two cortex signals in the `ctx` of sensors.cjs:242 so `suggest_next` can return this reach. Defects: (a) no executable step in the command file; (b) bridge named at cmd:65 has no code (GUESS: the orchestrator model does the read by hand).
10. Runs without Theo: (a) no Brain or Theo call. (b) n/a. (c) nothing.

## 2. memory

1. Job: inspect what the room remembers across sessions (cmd:4). Kind: room operation.
2. Terminal path: `node scripts/memory-command.cjs $ARGUMENTS` (cmd:101). The script reads the registry (script:131), `<room>/.mindrian/jtbd-state.json`, and `~/MindrianRooms/.memory/jtbd-history.json`; `park` and `complete` write through lib/hmi/across-session-memory.cjs (cmd:117); `--opt-out` writes a sentinel in the home folder (script:595). `cross-room` uses lib/hmi/cross-room-memory.cjs with one optional Brain call.
3. Decision moments: `resume` is a picker (cmd:79). Declared F.8 (cmd:9). Mismatch: the body has one F.1 or F.6 picker and direct writes for park and complete with no card.
4. MCP route today: no MCP route. `memory` is not in ALL_TOOL_COMMANDS (router:596-619).
5. Chat blockers: bash; state files written by hooks (SessionStart and Stop, cmd:212); files outside the room in the home folder.
6. Honesty: none found in the terminal path.
7. Boundaries: Part 8: the Brain call carries generic job identifiers, hashes and enums only (cmd:125; cross-room-memory.cjs:16-25). Part 9: no claim. Writes go to the home folder, not to a room: the registered-rooms rule does not cover them.
8. Framework: none.
9. Verdict: NO ROUTE. Outcome: pointer with the technical blocker (the across-session data exists only when hooks write it; a chat session writes none). `context_assemble` covers the within-session part. Defect: declared shape F.8 against a body with one picker (cmd:9, :79).
10. Runs without Theo: (a) `cross-room` Mode A calls the Brain; on failure it continues with the local view and the line "Brain unreachable; cross-room view local-only" (script:444-445). (b) n/a. (c) nothing; the label already exists.

## 3. models

1. Job: see and switch which model handles which kind of agent work (cmd:14-16). Kind: developer or maintenance.
2. Terminal path: view: `node lib/core/model-profiles.cjs table <roomDir>` (cmd:84; CLI at model-profiles.cjs:226). Set and override: the model edits `room/.config.json` with the Write tool (cmd:120-122). Set-default writes `~/.mindrian/defaults.json` (cmd:171). Reset runs `rm room/.config.json` (cmd:184).
3. Decision moments: none in the body; each subcommand writes at once. Declared F.1 (cmd:8). Mismatch.
4. MCP route today: `orchestration` command `models`: reference text only. The handler ends with `'Operation complete - check room status'` (router:2230).
5. Chat blockers: no agent runs in the chat, so a profile has no effect there; bash; a file in the home folder.
6. Honesty: `help_jtbd` says "Browse and apply 25 methodology models." (cmd:3); the command routes agent models. The MCP answer says "Operation complete" for an operation that did not run (router:2230; `models` is not in the NOT EXECUTED set, router:578-586).
7. Boundaries: no Brain call. No claim. Room path is `room/` under `$PWD` (cmd:59-61), not the registry.
8. Framework: none.
9. Verdict: NOT FOR CHAT (the chat host owns the model). Outcome: not for the chat; remove `models` from the `orchestration` enum or add the NOT EXECUTED line. Defects: router:2230 false completion; cmd:3 wrong job text; cmd:59 legacy `room/` path; cmd:46 "all 8 MindrianOS agents" against 17 agent files.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 4. mos-reason

1. Job: build one section pyramid from a governing thought down to its support (cmd:20-22). Kind: methodology.
2. Terminal path: optional `scripts/vault-regenerate-all.cjs` backup (cmd:119); enumerate sections; `node lib/core/dispatch-optimizer.cjs plan` (cmd:160); `model-profiles.cjs resolve` (cmd:169); one agent for each section, `subagent_type: framework-runner` (cmd:178); each agent runs `scripts/vault-section-minto-generator.cjs --plan`, reads the artifacts, applies 4 stage prompts, writes a temp JSON in `/tmp` (cmd:422), runs `--write` to make `MINTO.md` (cmd:440); then a coherence report and `scripts/compute-hsi.py room` (cmd:488).
3. Decision moments: none; the body asks nothing (cmd:10-16). Declared F.9 (cmd:8). The F.9 is a walk of stages, not a human choice.
4. MCP route today: `room_graph` `reasoning-generate` (CLI name `reason`, router:608). It runs `generateReasoning`, a template fill that writes `.reasoning/<section>/REASONING.md` (lib/core/reasoning-ops.cjs:443-460). It is a different artifact from `MINTO.md`. The answer says `'Reasoning filed - index for cross-reference discovery'` (router:1391).
5. Chat blockers: agent fan-out; bash; Python for `compute-hsi.py`; temp files outside the room.
6. Honesty: cmd:85 says the command "works identically" on Desktop and Cowork; it needs Task and Bash. Router:1391 says "Reasoning filed" for an empty template.
7. Boundaries: no Brain call. The governing thought is written as text in `MINTO.md`, not as a claim node. The write uses the working folder as room (cmd:144), not the registry.
8. Framework: "The Pyramid Principle" (cmd:31). Ordered steps exist: essence, plain language, mental model, sweet spot with governing thought and key claims. Recipe: yes. PWS source: /home/jsagi/PWS-Book/chapters/pyramid-principle.md, heading "Minto's pyramid: answer, grouped reasons, summaries".
9. Verdict: PARTIAL. Outcome: recipe path: 4 step cards for one section; the server validates with lib/memory/narrative-schema.cjs and writes through the module of vault-section-minto-generator.cjs. Defects: (a) cmd:83 names `/mos:feynman`; commands/feynman.md does not exist; (b) cmd:160, :169, :217 use paths relative to the plugin while cmd:144 sets the working folder to the room; (c) cmd:488 passes the literal `room`; (d) cmd:32 `produces: room/**/reasoning/*` against the real `MINTO.md`; (e) cmd:5 job text does not match the work.
10. Runs without Theo: (a) no Brain or Theo call. (b) YES: the 4 stage prompts, their order and each output shape are in the file (cmd:283-397). (c) add the label line only.

## 5. mos

1. Job: pick the right entry point for the state of the room (cmd:14-16). Kind: room operation (router).
2. Terminal path: bash reads `STATE.md` in the working folder (cmd:64-67); a call to lib/core/state-aware-router.cjs `resolveNextSurface` (cmd:78-91); print one envelope; continue with onboard, status or suggest-next in the same turn (cmd:113).
3. Decision moments: none of its own (cmd:166: "just run X"). Declared F.1 (cmd:8). The F.1 belongs to the target command.
4. MCP route today: no route by name (not in router:596-619). The server instructions give the same job with `room_list`, `room_bind`, `room_startup`, `suggest_next`.
5. Chat blockers: bash only.
6. Honesty: none.
7. Boundaries: no Brain call, no write.
8. Framework: none.
9. Verdict: PARTIAL (served under other names). Outcome: real work on existing tools: `room_list` (no room), `room_startup` (thin room), `suggest_next` (populated); reuse `resolveNextSurface` (state-aware-router.cjs:51) inside `room_startup` if one routing rule is wanted. Defects: (a) cmd:78-91 is a broken shell block: it starts `node <file> <<EOF` and then nests a second `node -e`; the file itself says "Not invokable as a CLI" (cmd:79); (b) cmd:64 reads `STATE.md` from the working folder, so a registered room in `~/MindrianRooms/` reads as "no room" from another folder.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 6. mullins

1. Job: screen an opportunity across market, industry and team before real resources are committed (cmd:12-14). Kind: methodology.
2. Terminal path: read references/methodology/mullins-7-domains.md (cmd:68), voice file, `room/STATE.md`, two sections; ask quick or deep (cmd:92); score 7 domains 1 to 5 with evidence; ask to file (cmd:148); write `room/business-model/mullins-7-domains/mullins-7-domains.md` with the Write tool (cmd:114).
3. Decision moments: depth choice (cmd:92); file approval (cmd:148). Declared F.8 (cmd:7); connector `surface: F.2` (cmd:45). Mismatch: the two real moments are an F.1 choice and an F.0 approval.
4. MCP route today: no route in the `methodology` router (router:380-387). `chain_resolve` maps "Mullins Model" to `/mos:mullins` (data/command-registry.json:2021-2026) and executes nothing.
5. Chat blockers: none technical; only the Write tool for the artifact.
6. Honesty: cmd:163 says Desktop "files via Write tool"; the chat has no Write tool.
7. Boundaries: no Brain call in the file. The verdict (GO, NO-GO, NOT-YET) is written as artifact text, not as a claim. Write path is `room/` relative (cmd:114), not the registry.
8. Framework: "Mullins Model", "Macro Trends/Macro Trending" (cmd:23). Ordered steps: 7 domains in 3 groups, then the scoring rule. Recipe: yes (7 step cards + verdict). PWS source: /home/jsagi/PWS-Book/chapters/week-10-mullins-report-part-1.md, heading "Mullins' Seven Domains: the full model". The source also teaches a one-week grid form (heading "The one-week version: four boxes around a Validation box") that the command does not offer.
9. Verdict: NO ROUTE. Outcome: recipe path; file with `artifact_file` (section `business-model`) after the approval card. Defects: cmd:24 `produces: room/**/mullins/*` against the real path at cmd:114; shape mismatch (cmd:7, :45).
10. Runs without Theo: (a) no call in the file (UNVERIFIED: whether a hook adds a Brain gate). (b) YES: the 7 domains, the questions, the 1 to 5 scale and the decision rule are in the file (cmd:73-110) and in the reference. (c) add the label line; add the grid form from the PWS source.

## 7. mva-brief

1. Job: deprecated alias; turn a venture sentence into a first argument (cmd:4). Kind: developer or maintenance (redirect).
2. Terminal path: print one deprecation line; `node scripts/soft-alias-runner.cjs --from mva-brief --to structure-argument` (cmd:61); then run `/mos:structure-argument` at Seed depth.
3. Decision moments: none in the body. Declared F.0 "approve-or-defer" (cmd:8-9). Mismatch.
4. MCP route today: no MCP route. The target `structure-argument` is in the `methodology` router (router:381).
5. Chat blockers: bash for the runner; none for the target.
6. Honesty: the runner prints "Scheduled removal: v1.14.0" by default (scripts/soft-alias-runner.cjs:56) because cmd:61 passes no `--removal`; the file says v2.0.0-beta.86 (cmd:24). Both versions are in the past (current 2.0.0-beta.94).
7. Boundaries: none of its own.
8. Framework: none declared.
9. Verdict: NOT FOR CHAT. Outcome: not for the chat; the removal date passed; delete the alias. Defects: cmd:24 and soft-alias-runner.cjs:56 (two different, both passed, removal versions); cmd:8 shape with no card.
10. Runs without Theo: (a) no call. (b) n/a (alias). (c) nothing.

## 8. mva-report

1. Job: deprecated alias; a clean report of how the conversation went (cmd:4). Kind: developer or maintenance (redirect).
2. Terminal path: the same runner with `--to session-report` (cmd:61); then `/mos:session-report`.
3. Decision moments: none. Declared F.0 (cmd:8). Mismatch.
4. MCP route today: no MCP route for the alias or for `session-report` (neither is in router:596-619).
5. Chat blockers: bash for the runner.
6. Honesty: the same removal-version conflict as section 7 (cmd:24; soft-alias-runner.cjs:56).
7. Boundaries: none of its own.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Outcome: not for the chat; delete the alias. Defects: as section 7.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 9. new-project

1. Job: create the room structure and register it (cmd:13-15). Kind: room operation.
2. Terminal path: resolve `ROOMS_HOME` (cmd:95); optional adopt card and `scripts/resolve-room --adopt` (cmd:106-112); 5 to 8 exchanges (cmd:125-150); `node lib/core/platform.cjs room-runtime` (cmd:177); B2 blueprint gate (cmd:186-227); make folders and `ROOM.md` files by hand (cmd:265-290); `scripts/room-registry create` (cmd:301); `scripts/update-icm-index` (cmd:309); `writeUserMdAtomic` (cmd:348); first entries (cmd:388); scratchpad migration (cmd:411-418); `scripts/compute-state` (cmd:487); optional git and `gh repo create` (cmd:585-602).
3. Decision moments: adopt or fresh (cmd:106); B2 approve, adjust, defer (cmd:214); git setup (cmd:552); local or GitHub (cmd:570). Declared F.1 (cmd:8). Mismatch: the main gate is F.0 (cmd:186).
4. MCP route today: `room_content` `new-project`: reference text with `**NOT EXECUTED.** This returns the \`new-project\` instructions, not a completed operation.` (router:1143). Real room birth is the dedicated tool `room_create`: F.0 gate, then `navigation.birthRoom` (lib/mcp/startup-operations.cjs:61-69).
5. Chat blockers: bash scripts; `gh` binary and network for the remote; a file browser command.
6. Honesty: none in the MCP answer (it is labelled). In the file, cmd:171 says the gate feeds `birthRoom`, but Step 4 builds the room with shell steps and `room-registry create`. Two birth paths exist.
7. Boundaries: no Brain call. Part 9: one B2 approve runs "a batch confirmNode on all extracted claims" (cmd:219-220): one click confirms many claims. OR-4 forbids a typed choice for room creation in the chat. Write path: registry through `room-registry create`.
8. Framework: none (cmd:30).
9. Verdict: PARTIAL (under the name `room_create`). Outcome: real work on existing tool `room_create` (reuse `navigation.birthRoom`, lib/core/navigation/room-birth.cjs:987); the nugget table of B2 goes on the same card; claims land as proposed. Defects: (a) cmd:265-301 hand-built birth beside `birthRoom`; router:2195 itself says "do not rebuild the room from shell steps"; (b) cmd:8 declares F.1 for an F.0 gate; (c) cmd:168 names `--from-opportunity`, which the argument section (cmd:52-86) does not define; (d) cmd:368 `require('lib/core/user-md-ops.cjs')` is a bare relative path.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 10. new-surface

1. Job: generate a new command, agent or skill file with its wiring (cmd:4). Kind: developer or maintenance.
2. Terminal path: collect 12 fields (cmd:73-86); write `/tmp/new-surface-spec.json`; `node scripts/build-new-surface.cjs --spec` (cmd:95), which writes into the plugin tree and rebuilds two registries (cmd:99-101); `--check` (cmd:110).
3. Decision moments: none; Step 2 writes at once. Declared F.0 "approve-or-reject" (cmd:8-9); connector `surface: F.1` (cmd:42). Mismatch on both.
4. MCP route today: no MCP route.
5. Chat blockers: bash; writes into the plugin repository, outside every room.
6. Honesty: none.
7. Boundaries: no Brain call, no room write.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Outcome: not for the chat; it changes the plugin source, which only a developer in the repository does. Defect: cmd:8 declares an approval that the body never asks.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 11. onboard

1. Job: guided tour and first room (cmd:13-15). Kind: room operation (first run).
2. Terminal path: `reset` removes two marker files (cmd:62); `scripts/banner` (cmd:85); mode card with 3 options (cmd:100-110); teaching text; profile by questions, paste, or WebFetch with consent (cmd:253-283); `CHANGELOG.md` read (cmd:360); F.1 next move (cmd:384-401); `writeUserMdAtomic` to `room/USER.md` or `~/.mindrian-user.md` (cmd:434-435); `scripts/check-onboard --write` (cmd:476).
3. Decision moments: mode (cmd:100); profile approach (cmd:253); consent to use fetched data (cmd:283); next move (cmd:390-398). Declared F.1 (cmd:8). The consent step is an F.0 approval, not declared.
4. MCP route today: `orchestration` `onboard`: reference text only, ending `'Operation complete - check room status'` (router:2230). The chat onboarding is in fact `room_list`, `room_create`, `room_bind`, `room_startup`; `identity_write` stores the profile.
5. Chat blockers: bash (banner, markers); WebFetch; marker files in the home folder.
6. Honesty: cmd:160 says opportunities are "banked automatically" while qualify-opportunity says nothing files without approval. cmd:401 says the choice "writes to STATE.md Decisions" and "creates a typed edge"; no call is named (GUESS: no code does it). cmd:298 says "26 available commands". cmd:313 names `/mos:export presentation`. Router:2230 says "Operation complete".
7. Boundaries: no Brain tool call. Web lookup of a person needs consent (cmd:281). USER.md goes to legacy `room/` or the home folder, not through the registry.
8. Framework: none.
9. Verdict: REFERENCE-ONLY. Outcome: real work on existing tools: `room_list` + `room_create` + `room_startup`, and `identity_write` for the profile (it already says "confirm the content with the user"). Defects: router:2230; cmd:401; cmd:298; cmd:434 legacy path.
10. Runs without Theo: (a) cmd:167 says Larry "follows a Brain framework chain"; no tool call and no failure rule are in the file. (b) n/a. (c) nothing.

## 12. operator

1. Job: view and set the conversation state (cmd:16-17). Kind: developer or maintenance.
2. Terminal path: `node scripts/operator-command.cjs $@` (cmd:67); it resolves the active room from the registry (cmd:72), reads `<room>/.mindrian/conversation-operator.json`, shows state, or performs a transition; `reset` needs `--confirm` (operator-command.cjs:739-745).
3. Decision moments: `set` picker F.1 (cmd:56); `reset` confirm F.4 (cmd:57). Declared F.1 (cmd:9). The pickers are text marker blocks, not cards (cmd:158-161).
4. MCP route today: no MCP route.
5. Chat blockers: bash; the state is kept current by hooks (cmd:43), and no hook runs in the chat.
6. Honesty: cmd:161 promises that "Phase 88.2" will replace the marker with a real card; the deferral is old.
7. Boundaries: no Brain call. Writes a state file in the registered active room.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Outcome: not for the chat; the state machine has no feeder there. Defects: cmd:67 uses `$@`, which is not the argument variable of a command file (`$ARGUMENTS` in the sibling memory.md:101); F.4 is not declared.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 13. opportunities

1. Job: see each banked opportunity with its score and decision state (cmd:15). Kind: intelligence or research.
2. Terminal path: `mindrian-tools.cjs opportunity scan` (cmd:100): first call returns the exact search strings and a token and sends nothing; the second call with `--approve TOKEN` posts to api.grants.gov and api.simpler.grants.gov (scripts/mindrian-tools.cjs:209-216; lib/core/opportunity-ops.cjs:388, :442, :594-600). `list` and `file` exist (mindrian-tools.cjs:218-236). `fileOpportunity` writes `opportunity-bank/`.
3. Decision moments: search approval (in code only); file all, review, skip (cmd:93-96); pursue or reject with reason (cmd:152-164). Declared F.8 (cmd:9). Mismatch: the body shows an F.0 approval and an F.1 choice. The file never names the search approval.
4. MCP route today: `room_content` `scan-opportunities`, `list-opportunities`, `file-opportunity`: real work. Quote: `'Approval needed - show the exact searches to the navigator, then call again with the token in the section argument'` (router:1178).
5. Chat blockers: none for scan, list, file (the local server makes the fetch). A typed token is the approval, not a click (OR-4).
6. Honesty: cmd:101, :129, :136, :158 name an MCP tool `data_room`; no such tool exists. cmd:157-158 name a `bank` subcommand; the CLI ends in "Unknown opportunity subcommand" (mindrian-tools.cjs:239) and `bank-opportunities` is not in the enum (router:364-369). cmd:128 promises filter flags; the CLI ignores them (mindrian-tools.cjs:218-221) although `filterOpportunities` exists (opportunity-ops.cjs:1355). cmd:68 says cascade items are "filed automatically with no user action" and cmd:98 says "Nothing is filed automatically". cmd:4 says "by HSI score"; the list has none.
7. Boundaries: no Brain call. The search strings come from room data and go to a public API after approval. `file-opportunity` uses the session write target (router:1204-1208).
8. Framework: none.
9. Verdict: PARTIAL. Outcome: real work on existing tool `room_content`: add reject through `opportunityOps.rejectOpportunity` (opportunity-ops.cjs:744; no caller in the CLI or the router) and filters through `filterOpportunities`; put the search approval on a card. Defects: listed in field 6; plus `Agent` and `WebSearch` in allowed-tools (cmd:28-29) with no use in the body.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 14. organize

1. Job: deprecated alias; arrange rooms into a parent and child structure (cmd:15). Kind: developer or maintenance (redirect).
2. Terminal path: `soft-alias-runner.cjs --from organize --to "rooms organize"` (cmd:67); then `/mos:rooms organize`, which prints "organize is not yet implemented" (commands/rooms.md:646-662).
3. Decision moments: none. Declared F.8 (cmd:9). Mismatch.
4. MCP route today: no MCP route. The router removed it: "the schema promised a capability the server did not have" (router:355-363).
5. Chat blockers: no implementation on any surface.
6. Honesty: cmd:72 promises to pass through "the room portfolio tree, the propose listing, or the move confirmation"; the target has none. cmd:24 gives removal v1.14.0; the product is at 2.0.0-beta.94.
7. Boundaries: none.
8. Framework: none.
9. Verdict: NOT FOR CHAT. Outcome: not for the chat; delete the alias, or build the feature first. Defects: cmd:72 (promise with no code); cmd:24 (removal overdue).
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 15. persona

1. Job: check a claim from several independent sides with fresh evidence (cmd:28-30). Kind: methodology.
2. Terminal path (deep): door script `scripts/persona-hats.cjs` with subcommands `status`, `start`, `write-persona`, `accept-persona`, `plan-research`, `run-research`, `check`, `merge`, `record-ruling`, `compare` (cmd:139-514). Agent runs with `subagent_type: persona-analyst`: builders (cmd:173), handle agents (cmd:233), 5 readers (cmd:353), Blue (cmd:409). The door fetches approved strings only (cmd:336), files the review, logs each ruling as a memory event (cmd:474). Quick mode: one pass in the main context, then `merge --quick-result` (cmd:502).
3. Decision moments: brief card F.6 (cmd:147); persona card F.8 (cmd:189); search cards F.0 (cmd:289); rulings F.5 (cmd:462). Declared `hitl_stages` (cmd:7-19) match the body.
4. MCP route today: `room_content` `analyze-perspectives`: real quick look, "this surface has no shell and no agents, so it gives the fast look" (router:1301-1304, `personaOps.quickLook`). `generate-personas` returns a route to the CLI by default (lib/core/persona-ops.cjs:481-484). `list-personas` and `invoke-persona` read.
5. Chat blockers: agent fan-out (isolation is the method); bash door script; web fetch by the door; host web search; temp folders outside the room.
6. Honesty: strong. The file fixes the refusal sentence (cmd:119) and states that reader web searches follow "a prompt rule only: no code checks them" (cmd:287, :383). One gap: the MCP quick look "files nothing" (cmd:520), so the chat run leaves no record.
7. Boundaries: Part 8: every contract bans `brain_search` and `brain_query` (cmd:222, :276, :385, :430). Part 9: "Every claim of a hat stays proposed" (cmd:456); a ruling "confirms no claim" (cmd:474). Room given by `--room`; not checked against the registry in the command file.
8. Framework: "Six Thinking Hats" (cmd:39). Ordered steps: brief, personas, handles, search approval, readings, Blue, merge, rulings. Recipe: quick mode yes (brief card, 6 hat cards, tension card). PWS source: /home/jsagi/PWS-Book/chapters/bono-validation.md, headings "The six lenses" and "How PWS runs it on one hypothesis".
9. Verdict: PARTIAL. Outcome: real work on existing tool `room_content` `analyze-perspectives` (`personaOps.quickLook`), extended to file the quick result and to take rulings on a card; deep mode stays a pointer (blocker: separate agent contexts). Defects: cmd:40 `produces: room/team/ai-personas/*` against the real `personas/` folder (persona-ops.cjs:494); contracts override the agent file by line number (cmd:212-216), which breaks on any edit of agents/persona-analyst.md; `generate-personas` is in WRITE_TOOLS (router:624) and is described as a write, but the default writes nothing.
10. Runs without Theo: (a) no step calls the Brain; the contracts forbid it. (b) YES for the process (all steps, order and outputs are in the file). PARTLY for the hat texts: the fixed discipline of each hat comes from the door output (cmd:173, :491), not from the file. (c) nothing for the terminal; for the chat, `quickLook` must return the hat texts (it does, per cmd:491) and the card must carry the label.

## 16. pipeline

1. Job: run several methods in sequence with each output feeding the next (cmd:22-24). Kind: methodology (meta).
2. Terminal path: optional Brain check (cmd:86); read references/pipeline/chains-index.md (cmd:101); selection card (cmd:120); `reconcileResume` from lib/mcp/pipeline-state.cjs (cmd:126); per stage: read `pipelines/<chain>/NN-*.md`, extract the previous output, run the method command, stamp provenance (cmd:136-155). Derived chains: `node scripts/pipeline-command.cjs --from-problem-type` (cmd:77), which calls `recommendFrameworkChain` and `composeWorkflow` and prints a run order.
3. Decision moments: chain choice F.1 (cmd:120); resume or fresh F.1 (cmd:130); continue after each stage, as plain text (cmd:158). Declared stages: chain-select F.1, build-path F.2, ordered-stages F.9 (cmd:7-16); connector `surface: F.0` (cmd:54). Mismatch: the resume card is not declared, and the per-stage stop has no card.
4. MCP route today: dedicated tools `chain_resolve`, `framework_run` and `chain_run` (halts at a material step; `gate_answer` resumes). The router command named `pipeline` is under `meeting` and returns reference text: it reads `references/pipeline/index.md` (missing) and falls back to `commands/pipeline.md` (router:1916-1918), with `'Pipeline reviewed - file a meeting to feed the intelligence pipeline'` (router:1930).
5. Chat blockers: bash for the helper; each stage is a full method session (long job); no named static chain in `chain_run` (it takes a framework list).
6. Honesty: the `meeting` tool describes `pipeline` as "the meeting-intelligence pipeline reference"; it returns the method-chain command file. cmd:94 says Brain chains "reflect what actually worked for similar ventures".
7. Boundaries: Part 8: framework names and problem-type enums only (cmd:80). State in `room/.mindrian/pipeline-state.json`; artifacts filed by each method. Helper takes `--room ./room` (cmd:77), a legacy path.
8. Framework: none declared (cmd:33); chains `discovery` and `thesis` exist as folders in pipelines/. Recipe: yes, a recipe of recipes. PWS source: not searched for the two chain names (UNVERIFIED).
9. Verdict: PARTIAL. Outcome: recipe path on `chain_run` (reuse lib/core/chain-executor.cjs `runChain` and `pipeline-state.cjs` `reconcileResume`); the static chains become named recipes. Defects: (a) cmd:86 names `mcp__mindrian-brain__brain_schema` and `mcp__mindrian-brain__get_neo4j_schema`; the live names have the prefix `mcp__plugin_mos_mindrian-brain__`, and no `get_neo4j_schema` tool exists there; (b) router:1916-1930 wrong reference under `meeting`; (c) cmd:54 against cmd:7-16.
10. Runs without Theo: (a) the Brain check: "If it fails or errors, skip this section entirely" (cmd:86): continue. The helper: on error it prints "pipeline chain could not be derived." (scripts/pipeline-command.cjs:259): stop. An unreachable Brain gives a seed-only chain with a note on stderr, "(seed-only chain served, not graph-grounded)" (lib/brain/chain-recommender.cjs:428): continue, label on stderr only. (b) PARTLY: the stage loop is complete; the chain content is in pipelines/*/ and not in the command file; the derived path has no own text. (c) show the stderr label to the person, and fall back from a derived chain to the static chain with the label.

## 17. present

1. Job: generate one presentation with six views to guide a person through the room (cmd:14-16). Kind: export or view.
2. Terminal path: check `room/STATE.md` (cmd:65); `node scripts/generate-presentation.cjs room/` (cmd:80), which writes 6 HTML files to `<room>/exports/presentation/` (script:13, :678); `bash scripts/serve-presentation` (cmd:109), which starts a local server on port 8422 to 8430 and opens a browser (serve-presentation:10-11, :58, :79).
3. Decision moments: none in the body. Declared F.1 "which view to open" (cmd:8-9). Mismatch.
4. MCP route today: `export` `present`: reference text only. Quote: `Nothing is rendered here; run /mos:${command} on the CLI to actually produce the artifact.` (router:1985). `view_compile` compiles `wiki` only; other views return "View registered but not yet wired to a compiler in this build." (lib/mcp/tools/views.cjs:485).
5. Chat blockers: bash; a long-lived local web server; a browser open on the machine.
6. Honesty: cmd:95 says "your investors can browse" a page that is on localhost. No false claim in the MCP answer.
7. Boundaries: no Brain call. Output stays in the room under `exports/`.
8. Framework: none.
9. Verdict: REFERENCE-ONLY. Outcome: server-side path on existing tool `view_compile`: wire `dashboard`, `deck`, `insights`, `diagrams`, `graph` to the exported functions of scripts/generate-presentation.cjs (module.exports at :977), and show the result in a room app view. Defects: cmd:80 literal `room/` path (publish.md:53 uses `scripts/resolve-room`); cmd:8 shape with no moment.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 18. publish

1. Job: deploy the presentation to a link that can be shared (cmd:14-16). Kind: export or view.
2. Terminal path: `scripts/resolve-room` (cmd:53); `scripts/publish-ops check-vercel` (cmd:68); generate the presentation if missing (cmd:84); `publish-ops link` (cmd:102); `publish-ops deploy` with optional `--sections` and `--private` (cmd:116-152); optional `publish-ops domain` (cmd:178); the deploy logs to `.exports-log.json` (publish-ops:266-273).
3. Decision moments: install or login wait (cmd:72-74); section confirmation (cmd:123); custom domain (cmd:174). Declared F.0 (cmd:8). Mismatch: a standard first deploy has no approve step in the flow (cmd:96-116), though cmd:230 says "Do not deploy without user confirmation on first setup".
4. MCP route today: `export` `publish`: reference text only (router:1985, the same branch as present).
5. Chat blockers: local `vercel` binary and login; network; bash; a long job.
6. Honesty: cmd:187 promises that every push to GitHub updates the site; no step links a Git repository to the Vercel project (GUESS: false for a CLI-linked folder). cmd:232 says Desktop "gets conversational flow"; nothing runs there.
7. Boundaries: no Brain call. Room content leaves the machine to a public host; this is the purpose and needs an explicit card. The private password is plain text in `.exports-log.json` (cmd:146) and is a client-side check (publish-ops:204-228).
8. Framework: none.
9. Verdict: REFERENCE-ONLY. Outcome: pointer with the technical blocker (local Vercel binary, login and network; `disable-model-invocation: true` at cmd:19 already keeps the model from starting it). Defects: no approval before the first public deploy (cmd:96-116 against cmd:230 and the declared F.0); cmd:187 promise; password stored in clear.
10. Runs without Theo: (a) no call. (b) n/a. (c) nothing.

## 19. qualify-opportunity

1. Job: see which tests a candidate passed and failed, then accept or skip it (cmd:15). Kind: room operation (decision gate).
2. Terminal path: the file has no command line and no script call. It names `lib/core/eureka/qualify-opportunity.cjs::renderQualificationCard` (cmd:67). The lib exports functions only (lib:625), has no CLI entry, and `qualifyCandidate` and `skipCandidate` have no caller in lib/, scripts/ or bin/ outside tests (grep). To act, the model must write its own `node -e` code and open the database itself. Input: `<room>/.mindrian/last-opportunity-harvest.json`, written by scripts/scout-cadence-runner.cjs:514.
3. Decision moments: one card with 5 verbs (cmd:80-86), plus an offer verb when the engine is absent (cmd:103). Declared F.1 (cmd:9). Match in kind; 5 to 6 verbs exceed MAX_K=3 of the Shape F rule (GUESS: the dial form is intended).
4. MCP route today: no MCP route.
5. Chat blockers: no door at all; the harvest file is made by a scout job on the CLI.
6. Honesty: the verb "Ask Brain" always returns `brain_available: false` (lib:617); no code sends a query. The command reads as a working gate, but no shipped path runs the verbs.
7. Boundaries: Part 8: generic handles only (lib:608-614). Part 9: correct by design: only Qualify calls `navigation.confirmNode` (lib:204); Skip writes a `REJECTED_BECAUSE` edge and the node stays proposed (lib:293). Files to the bank through `bankOpportunity` (lib:235). OR-4: a claim confirmation in the chat needs the click-proof card.
8. Framework: none (cmd:33). The Q1 to Q8 rubric is a house rubric; it has ordered checks but is not a method to play.
9. Verdict: NO ROUTE. Outcome: real work on existing tools `gate_render` + `gate_answer` with `subject_node_id` (an approve already confirms a proposed claim through `navigation.confirmNode`); reuse `renderQualificationCard`, `qualifyCandidate` and `skipCandidate` behind them. No new tool. Defects: (a) no executable step and no door script: the terminal path is not reproducible (cmd:62-76; lib:625); (b) "Ask Brain" is a stub (lib:606-622).
10. Runs without Theo: (a) "Ask Brain": no real call; "absent Brain, decide from the local rubric verdicts on the card" (lib:619-621): continue. (b) n/a (decision gate); the rubric names are in the file (cmd:70-76). (c) nothing; remove or wire the "Ask Brain" verb.

---

## Summary table

| # | command | kind | class | outcome | own_text | defects |
|---|---------|------|-------|---------|----------|---------|
| 1 | memory-cortex-reach | room operation | PARTIAL | existing tools: context_assemble, contradiction_check; feed signals to sensors.cjs:242 | n/a | 2 |
| 2 | memory | room operation | NO ROUTE | pointer (hook-written state, home-folder files) | n/a | 1 |
| 3 | models | maintenance | NOT FOR CHAT | not for the chat (host owns the model) | n/a | 4 |
| 4 | mos-reason | methodology | PARTIAL | recipe path (4 stage cards, server writes MINTO.md) | YES | 5 |
| 5 | mos | room operation | PARTIAL | existing tools: room_list, room_startup, suggest_next | n/a | 2 |
| 6 | mullins | methodology | NO ROUTE | recipe path (7 domain cards, artifact_file) | YES | 2 |
| 7 | mva-brief | maintenance | NOT FOR CHAT | not for the chat; delete the alias | n/a | 2 |
| 8 | mva-report | maintenance | NOT FOR CHAT | not for the chat; delete the alias | n/a | 2 |
| 9 | new-project | room operation | PARTIAL | existing tool room_create (navigation.birthRoom) | n/a | 4 |
| 10 | new-surface | maintenance | NOT FOR CHAT | not for the chat (writes plugin source) | n/a | 1 |
| 11 | onboard | room operation | REFERENCE-ONLY | existing tools: room_list, room_create, room_startup, identity_write | n/a | 4 |
| 12 | operator | maintenance | NOT FOR CHAT | not for the chat (hook-fed state) | n/a | 2 |
| 13 | opportunities | intelligence | PARTIAL | existing tool room_content; add reject and filters | n/a | 7 |
| 14 | organize | maintenance | NOT FOR CHAT | not for the chat; target not implemented | n/a | 2 |
| 15 | persona | methodology | PARTIAL | existing tool room_content analyze-perspectives (quickLook); deep is a pointer | YES (hat texts from the door) | 3 |
| 16 | pipeline | methodology (meta) | PARTIAL | recipe path on chain_run (runChain) | PARTLY | 3 |
| 17 | present | export or view | REFERENCE-ONLY | server-side path on view_compile | n/a | 2 |
| 18 | publish | export or view | REFERENCE-ONLY | pointer (Vercel binary, login, network) | n/a | 3 |
| 19 | qualify-opportunity | room operation | NO ROUTE | existing tools gate_render and gate_answer; reuse qualifyCandidate, skipCandidate | n/a | 2 |

Count per class: FULL 0; PARTIAL 7; REFERENCE-ONLY 3; NO ROUTE 3; NOT FOR CHAT 6.

## Top defects of the batch, by harm to a person

1. qualify-opportunity has no runnable path. commands/qualify-opportunity.md:62-76 has no command line; lib/core/eureka/qualify-opportunity.cjs:625 exports functions with no CLI and no caller. The one human gate before the Opportunity Bank depends on code that the model writes during the turn.
2. False completion in the MCP answer for `models` and `onboard`: lib/mcp/tool-router.cjs:2230 returns "Operation complete - check room status" after it returned reference text only. Neither command is in the NOT EXECUTED set (router:578-586).
3. opportunities.md names things that do not exist: MCP tool `data_room` (cmd:101, :129, :136, :158), CLI subcommand `opportunity bank` (cmd:157; scripts/mindrian-tools.cjs:239), filter flags (cmd:128; mindrian-tools.cjs:218-221). The reject path has no caller (lib/core/opportunity-ops.cjs:744).
4. /mos:organize promises a room tree and redirects to a target that prints "not yet implemented" (commands/organize.md:72; commands/rooms.md:646-662).
5. `meeting` command `pipeline` returns the wrong document and a wrong next step (lib/mcp/tool-router.cjs:1916-1930); the real chain tools are `chain_resolve` and `chain_run`.
6. `room_graph` `reasoning-generate` says "Reasoning filed" for an empty template (router:1391; lib/core/reasoning-ops.cjs:443-460), and it is listed as the route of /mos:reason, whose real output is `MINTO.md`.
7. mos-reason.md:160, :169, :217 use plugin-relative paths while the working folder is the room (cmd:144); cmd:83 points to a `/mos:feynman` command that does not exist.
8. mos.md:78-91 is a broken shell block; mos.md:64 treats any folder without `STATE.md` as "no room".
9. publish.md:96-116 deploys room content to a public host with no approval step on a standard first deploy; the private password is stored in clear (cmd:146).
10. new-project.md:265-301 builds a room with shell steps beside `birthRoom`; cmd:219-220 confirms all extracted claims with one approve.
11. pipeline.md:86 uses stale Brain tool names; a Brain failure label stays on stderr (lib/brain/chain-recommender.cjs:428).
12. Three aliases are past their removal version (mva-brief.md:24, mva-report.md:24, organize.md:24), and scripts/soft-alias-runner.cjs:56 prints a different version from the files.
13. Shape declarations do not match the body in 11 of 19 commands (memory, models, mos-reason, mos, mullins, mva-brief, mva-report, new-project, new-surface, opportunities, present; partial for pipeline and publish).

## Report fields

STATUS: DONE
CHANGED: .planning/phases/405-claude-desktop-chat-and-code/command-exam/EXAM-BATCH-4.md (new file; no commit)
VERIFIED: PROVEN by reading: all 19 command files in full; router handlers at lib/mcp/tool-router.cjs:364-369, :518-625, :1105-1312, :1387-1404, :1916-1930, :1955-2012, :2190-2232; existence of 66 referenced files by `[ -e ]` (2 missing: commands/feynman.md, commands/profile-user.md); CLI entries of dispatch-optimizer, model-profiles, operator-command, mindrian-tools; grep for callers of `qualifyCandidate`, `skipCandidate`, `rejectOpportunity`, `memory-cortex-bridge`; PWS source headings in 3 chapter files.
UNVERIFIED: no script was run against a room (read-only rule). Not checked: the inner steps of scripts/persona-hats.cjs and of `navigation.birthRoom`; whether a hook adds a Brain gate to mullins or mos-reason; whether the onboard F.1 choice writes an edge (cmd:401, GUESS); the Vercel auto-deploy claim (publish.md:187, GUESS); the PWS source for the `discovery` and `thesis` chains; behaviour of the Desktop chat itself (no session was opened).
RISKS: line numbers are from branch work/405-desktop on 2026-11-27 and move with edits. Defect counts include shape mismatches, which are advisory under Part 11. The class NOT FOR CHAT for `models` and `operator` assumes that no agent and no hook will ever run in the chat.
NEXT: decide the outcome of the 3 NO ROUTE commands first (qualify-opportunity, mullins, memory), then remove the false completion line at lib/mcp/tool-router.cjs:2230.
