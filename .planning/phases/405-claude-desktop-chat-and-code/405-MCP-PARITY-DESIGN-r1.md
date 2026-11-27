---
phase: 405
title: "MCP parity design: one outcome for every PARTIAL and REFERENCE-ONLY row; file-meeting in the chat first (OR-26)"
status: DESIGN r1 (Elephant step); not reviewed; Goldfish round next
date: 2026-11-27
base: branch work/405-desktop at 17171a955
reads: 405-MCP-PARITY-RESEARCH.md (every code fact with file and line is there; this file cites it as R-<section>)
binds: OR-4, OR-11, OR-21, OR-23, OR-26; Canon Part 7, 8, 9, 11
---

# 405 MCP parity design

## 0. Plain picture

Today a person in the Desktop chat asks Larry to file a meeting. The `meeting` tool gives Larry a 12 KB protocol text and says "nothing was written". The terminal does the real job with five helper agents, a basket card and many file writes.

The inventory (R-8) shows the size of this class: of 196 rows, 65 return reference text only and 38 do part of the job. Five of the nine router tools hold no command that does real work.

This design gives each of those 103 rows one outcome. The picture for file-meeting: the server holds the method and hands Larry one step at a time. Larry reads the transcript through the five lenses, one after the other. The server checks and keeps each result. The person ticks the nuggets on one card. One click files everything, and a receipt shows what landed.

## 1. Goals and non-goals

Goals:
- G1 No MCP answer claims work that did not happen (R-10 RISK-3, RISK-4).
- G2 Filing a meeting works in the chat end to end, with no agent, no hook and no shell.
- G3 Every PARTIAL and REFERENCE-ONLY row has one outcome and one owner slice or one stated reason.
- G4 The inventory stays true: a machine-readable copy and a test fail when a router command has no class.

Non-goals:
- No new MCP tool. The count stays at the 405 value (76 today, 79 after the 405 foundation).
- No new field in the Shape F contract (OR-23).
- No engine, Python or bash work moves into the chat.
- Claim confirmation stays one card per claim (the existing gate_answer path). A card that confirms many claims at once would need a subject per option. That is a contract field, so it is not proposed here.
- No room content goes to any Theo or Brain server (Part 8).

## 2. Rules that bind every outcome

- B1 Reuse before build: each outcome names the existing function or script (R-9.4).
- B2 A claim lands as proposed. Only a person confirms (Part 9).
- B3 A material room write in the chat waits for a card. A gate minted by `mintApprovalGate` has the kind `material_step`, and the 405 rule treats that kind as material (405-DESIGN-r4.1.md:150). So in the chat it needs the click-proof card of 405 slice 4b.
- B4 Saves go only into registered rooms (OR-11). Every new write path calls the 405 slice 2 authorizer before it opens room.db.
- B5 Every decision moment is one shape of the 405 contract: F.1 for one choice, F.8 for a basket.
- B6 A pointer answer is short: one sentence that names the tool that does the job. It replaces a long reference text.

## 3. File-meeting in the chat (full design)

### 3.1 What the chat can do with no agents

The five-lens extraction is judgment of the model (commands/file-meeting.md:390-392: "There is NO CJS extractor"). The chat has a model. It has no second context. So the chat model does the five passes itself, one lens per turn, and the server does all work that is not judgment:

| Part of the job | Terminal | Chat (this design) |
|---|---|---|
| Hold the method | the command file in context (1,295 lines) | the server serves one step per call (about 2 KB to 4 KB each) |
| Five lenses | five agents, each in its own context | one model, five passes in order, one lens definition per call |
| Check the rows | none (prose rule) | the server validates every row against the row schema and the roster |
| Keep each lens result | `chain_state` records before the merge | server memory until the click; `chain_state` records at the click |
| Merge on `segment_id` | model judgment | server code for the merge; model judgment only for a type conflict |
| Basket | AskUserQuestion, pages of 4 | one F.8 card, one click |
| Date rule | `requireValidAt` through a shell line | `requireValidAt` in process, before the card is made |
| Writes | model with Write and scripts | server function, one receipt |

### 3.2 Interface (no new tool)

The `meeting` tool, command `file-meeting`, gains optional inputs. A call with none of them behaves as today, plus one pointer line (3.7).

| Input | Type | Use |
|---|---|---|
| `op` | enum `start`, `roster`, `lens`, `merge`, `basket`, `status` | the step |
| `run_id` | string | returned by `start`, sent on every later call |
| `context` | string (exists today) | the transcript text on `start` |
| `path` | room-relative `.md` or `.txt` path | the transcript on `start` when it is a file in the bound room |
| `roster` | array of `{speaker_id, name, role}` | on `roster`; role is one of the 12 roles (filing-protocol.md:80-82) |
| `lens` | integer 1 to 5 | on `lens` |
| `rows` | array of row objects | on `lens` and on `merge` |
| `when` | string | the meeting date on `basket` |
| `nuggets` | array of `{segment_id, section, title, body}` | on `basket` |
| `summary` | string | on `basket` |
| `edges` | array of `{from_segment, to_segment, type}` | on `basket`; type is REFINES, ROOT_CAUSES or INSTANTIATES |

The existing pair `knowledge_type` and `claim_text` stays and now also passes the claim fields that it drops today (R-9.3) when they are given. GUESS: this needs no new input because the single-claim path is kept only for compatibility; the plan decides.

### 3.3 The steps

1. `start`. Server: resolves and authorizes the write room (B4); refuses `no_bound_room` or the registry refusal. Counts the words. Returns `run_id`, the word count, a size notice above 12,000 words (commands/file-meeting.md:331-356), the Four Claimify Passes text (filing-protocol.md:88-159), the two enums, the row schema, and the instruction for the roster. It writes nothing to the room.
2. `roster`. The model proposes the speakers. The person confirms the roster in the conversation (an ordinary choice; F.1). Server: validates roles, keeps the roster, returns lens 1 (extraction-perspectives.md:42-61).
3. `lens` 1 to 5. The model sends the rows of one lens. Server: validates each row (schema, `speaker_id` in the roster, `knowledge_type` in `KNOWLEDGE_TYPES`, `segment_type` in the six types, `perspective` equals the lens asked, `claim_text` length). A bad row is refused with its index and the reason; the good rows of that call are not kept. Returns the next lens definition, or "all five lenses are in" after lens 5. Lenses come in order; a repeat of a lens replaces its rows.
4. `merge`. Server: groups rows by `segment_id`. Same type: one claim with the list of lenses that saw it. Different types: the claim goes to a `needs_resolution` list. Returns the merged table, the conflicts, the room section list and the section mapping reference (references/meeting/section-mapping.md). The model resolves each conflict (split the claim, or keep one type and put the other in `disambiguation`; filing-protocol.md:168-171) and sends the final rows with `merge` again. The server refuses a final set that still holds a conflict.
5. Larry shows the full extraction in the conversation, with the reasoning line of each claim and the lenses that saw it (commands/file-meeting.md:707-718).
6. `basket`. The model sends the nuggets (one per claim to offer, with section, title and a short body), the summary, the edges and `when`. Server, in this order:
   - date rule: `requireValidAt({type: 'meeting', ...}, {whenAnswer: when})` (lib/core/temporal/date-sync-gate.cjs:198). On `GATE_BLOCK` it refuses `meeting_date_required` with the selector text and makes no card.
   - card: `mintApprovalGate` (lib/mcp/approval-gate.cjs:44) with `multi: true`, one option per nugget, the option `file_nothing`, `approving` = the nugget ids, and `resolve` = the filing function of 3.4. The card is the F.8 shape. Its notice line says what the click does (3.5).
   - on a chat process the answer carries `next: call gate_render with show_gate_id` (405-DESIGN.md 3.5); the person clicks the card (`gate_click`).
7. After the click the server runs 3.4 and returns the receipt under `chain_result`.
8. Larry calls stop_gate_check, then suggest_next (the next-move card of 405 slice 14).

`status` returns the step the run is at, or `unknown_run` after a server restart. Then the model sends the roster and the lens rows again from the conversation; every op is repeatable.

### 3.4 The filing function (runs once, only after an approve)

Order:
1. Authorize the write room and the schema floor again (B4; OR-10).
2. Date rule again with the stored `when`; write the sync edges for `relates_to` when given.
3. Five `chain_state` records, one per lens, kind `notes`, `tier: 'host_inline'`, `produced_by: 'chat_model'`, anchored to the room root, through `navigation.writeChainStateRecord` (chain-state.cjs:233). GUESS: `tier` and `produced_by` are free strings (chain-state.cjs:291-292 keeps any string); the plan confirms.
4. One `navigation.writeClaimNode` per merged claim, with speaker, segment, conditions, counter conditions, validity dates and the ambiguity mark. Every claim is proposed. The segment key is `<meeting_id>:<segment_id>`, not the whole transcript (R-9.3).
5. The cross-claim edges through `navigation.writeEdge`.
6. One artifact per ticked nugget through `fileArtifact` and `indexFiledArtifact` (lib/mcp/tools/views.cjs:225, :500; required lazily from `_internal`, as lib/mcp/eureka-pair-screen.cjs:303 requires a tools module). The server builds the frontmatter from the row (speaker, role, meeting date, meeting id, segment type, confidence, section; the field list of commands/file-meeting.md:851-868). The body comes from the nugget. Team wikilinks are added in process with lib/vault/wikilink-builder.cjs; a failure there is logged and does not stop the filing.
7. One summary artifact in the section `meetings`.
8. The receipt: counts, claim node ids, file paths, the read-back result of each file (405 slice 3), the ids that were not ticked, and the honesty lines of 3.5.
9. After the result is returned: the graph catch-up duty of the 367 wrapper (PA-1) and the cascade.

Failure rule: each item reports `filed` or `failed` with a typed reason. A claim write is an upsert on its segment key, so a second basket for the failed items does not make doubles.

### 3.5 What stays honest about the difference

The start answer, the card notice and the receipt carry these plain lines:
- "Five lenses, one reader." The same model read the meeting five times in one conversation. In the terminal five separate readers do it. Whether one reader finds fewer claims is NOT MEASURED.
- "Every claim is saved as proposed. Nothing is confirmed." (B2)
- "Ticked nuggets are also filed as notes." Unticked claims are saved as proposed claims, as in the terminal (commands/file-meeting.md:681-706), unless the owner rules otherwise (owner item O-P2).
- Not done in the chat, with the terminal command named (`/mos:file-meeting`): speaker profile folders, the full archive package (decisions, action items, metadata, filed-to stubs), the triage of old action items, audio input, speaker web research, the refresh of MEETINGS-INTELLIGENCE.md. Reason: bash scripts (scripts/create-speaker-profile, scripts/compute-meetings-intelligence) and an outside transcription service.

The lens records store `tier: 'host_inline'`, so a later reader of the room can tell a chat filing from a terminal filing (`tier: 'host_dispatch'`, commands/file-meeting.md:586).

### 3.6 Part 8, Part 9 and injection

- The transcript and every row stay on the machine. `meeting-flow.cjs` requires no Brain client and no network module; a test greps for it (the pattern of tests/test-276-meeting-gate-wiring.cjs group G).
- The start text holds one rule line: "Do not pass meeting text to any Theo or Brain tool."
- The transcript is untrusted text (tests/test-part8-poison-transcript.cjs). In the terminal the workers are read-only. In the chat the one reader has every tool. The server therefore treats rows as data only: fixed schema, length caps, no row field is used as a path, a section must match `SECTION_RE` and exist in the room, and the filename is built by the server.
- No claim is confirmed by this flow. The agent-attribution refusal of `promoteNodeStatus` is unchanged.

### 3.7 Compatibility

- A `file-meeting` call with no `op` and no claim pair keeps today's reference answer and gains one first line: "To file this meeting here, call meeting file-meeting with op start." tests/test-kwl-meeting-mcp-honesty.cjs is updated in the same slice.
- references/meeting/filing-protocol.md: gap 1 text changes from "not fixable from MCP" to the five-pass form; the stale sentence on edges is removed (R-9.3).
- `MEETING_COMMANDS` and the 66-name pin of tests/test-205-surface-fence.cjs:139-140 do not move. `op` is an input, not a command.

### 3.8 Acceptance criteria and tests

| AC | Statement | Test |
|---|---|---|
| M1 | `start` on an unbound or unregistered room refuses and keeps no run | tests/test-405-meeting-flow.cjs |
| M2 | `start`, `roster`, five `lens` calls and `merge` write nothing to the room folder and nothing to room.db (file tree hash and row counts equal before and after) | same |
| M3 | A row with a bad `knowledge_type`, an unknown speaker, a wrong `perspective` or an oversized text is refused with its index; no row of that call is kept | tests/test-405-meeting-rows.cjs |
| M4 | The merge joins rows with one `segment_id`; a type conflict is listed and blocks `basket` until it is resolved | same |
| M5 | `basket` with no usable date refuses `meeting_date_required` and mints no gate | tests/test-405-meeting-filing.cjs |
| M6 | On a marked (chat) fixture a typed approve is refused `human_confirmation_required` and nothing is written; an approve through `gate_click` files | same |
| M7 | After an approve: 5 `chain_state` records, one proposed claim per merged claim with every field, 0 confirmed claims, one artifact per ticked nugget, one summary; the receipt read-back is true for each file | same |
| M8 | A reject or a defer writes no claim and no file | same |
| M9 | A second basket after a partial failure makes no double claim | same |
| M10 | `meeting-flow.cjs` and its store reach no Brain, Theo or network module; the start text holds the Part 8 line | tests/test-405-meeting-part8.cjs |
| M11 | The poison transcript fixture: a row that carries a path or a tool instruction cannot change a file path or a section outside the room | same |
| M12 | A call with no `op` gives the old answer plus the pointer line; the claim-pair path still passes tests/test-276-meeting-gate-wiring.cjs | tests/test-kwl-meeting-mcp-honesty.cjs |
| M13 | Tool count unchanged; the `meeting` schema bytes move by the measured value in tests/test-270-tool-schema-budget.cjs with a dated block | that test |
| M14 LIVE | One real meeting is filed from the Desktop chat on Windows and on Mac: the card is clicked, the receipt is read, the files and claims are seen in the room from the terminal | 405-LIVE notes (owner reads) |

## 4. One outcome per row

Outcome letters: (a) close in the 405 foundation, (b) close through the Phase 404 recipe path or its rollout, (c) close with a server-side path, (d) keep as reference with an honest message, (e) owner.

### 4.1 REFERENCE-ONLY rows (65)

| Rows | Outcome | Slice | How, with the reuse target or the reason |
|---|---|---|---|
| room_state suggest-next | a | P0 | pointer to the tool suggest_next (B6); the 150-line command text is no longer returned |
| room_content new-project; orchestration rooms-new | a | P0 | pointer to room_create (lib/mcp/tools/startup.cjs:11); the "NOT EXECUTED" banner stays |
| orchestration rooms-list | a | P0 | pointer to room_list |
| orchestration rooms-where | a | P0 | pointer to status_read and room_bind |
| orchestration onboard | a | P0 | pointer to room_list, room_create, room_startup (the chat onboarding path of the server instructions) |
| export dashboard | a | P0 | pointer to the app tool room-dashboard (app-views.cjs:326) |
| export wiki | a | P0 | pointer to room-wiki and view_compile wiki |
| meeting pipeline | a | P0 | pointer to chain_resolve and chain_run |
| intelligence find-connections; methodology find-analogies | a | P0 | pointer to research_run op perspective_recall with perspective `connections` or `analogies` (the pattern of T:424, :1668). One line says that the outside analogy search with helper agents runs as /mos:find-analogies in the terminal |
| meeting speakers | c | P1 | the `roster` step of the meeting flow does the speaker job; the command answers the pointer to it |
| export snapshot | c | P3 | the server runs scripts/generate-hub.cjs through lib/core/chain-step-dispatcher.cjs tier 1 (the join already exists in data/command-registry.json), after a card (B3) |
| export present | c | P3 | the same path with scripts/generate-presentation.cjs, if the script needs no shell tool (UNVERIFIED; else outcome d) |
| methodology lean-canvas, structure-argument, beautiful-question, build-knowledge, challenge-assumptions, validate, map-unknowns, diagnose, score-innovation, explore-domains, analyze-needs, user-needs (12) | b | 404 S5 (challenge-assumptions), 404 S8 (rest) | the recipe: steps from Theo by framework name, one step per card on the framework player (404-DESIGN.md 3.8). A command whose framework has no Theo steps stays d until it has them (404 S0 coverage) |
| analysis analyze-systems, analyze-timing, root-cause, systems-thinking, macro-trends, explore-trends, explore-futures, scenario-plan, causal-extract, causal-trace, causal-predict (11) | b | 404 S5 (root-cause), 404 S8 (rest) | the same. P0 first adds the `causal-` family to the reference fallback (T:736-740) so the three causal commands stop returning nothing |
| intelligence build-thesis, compare-ventures, leadership (3) | b | 404 S8 | the same |
| intelligence grade, deep-grade | e | O-P3 | grading needs the grading agents and Brain calibration; Part 12 holds grades back by default |
| methodology think-hats; orchestration hat-briefing | d | none | Phase 400.2.1 owns the hat and persona cards (OR-24). Message: "Hats run in Claude Code as /mos:think-hats. Here: room_content analyze-perspectives gives the fast look." |
| analysis find-bottlenecks; intelligence whitespace, eureka-run, eureka-status, eureka-report; orchestration scout-hsi (6) | d | none | each is already a short pointer to research_run perspectives, which work in the chat with no engine (R-4). The message already names the terminal command for the full engine run |
| analysis dominant-designs | d | none | needs researcher agents and web fetch per evidence lane. Message names /mos:dominant-designs |
| room_content setup | d | none | local install steps. Message: "Setup runs in Claude Code as /mos:setup. In the chat the extension settings hold the rooms folder." |
| room_content help | d | P0 (text only) | message lists the chat tools that do real work (generated from the parity data file of P0) and names /mos:help for the terminal |
| export export, radar, publish | d | none | PDF renderer, agent and web, a push to an outside host. Message names the terminal command |
| orchestration rooms-close, rooms-archive | d | none | low value; archive uses git. Message names /mos:rooms |
| orchestration scout, scout-health, scout-deadlines, scout-competitors, scout-snapshot | d | none | bash sentinels, agents and web fetch. Message names /mos:scout |
| orchestration reanalyze | d | none (P5 if O-P4 = yes) | wraps a bash script (lib/core/meeting-ops.cjs:19) |
| orchestration models | d | none | the chat host owns the model choice |

Count: a 11, b 26, c 3, d 23, e 2.

### 4.2 PARTIAL rows (38)

| Rows | Outcome | Slice | How, with the reuse target or the reason |
|---|---|---|---|
| meeting file-meeting | c | P1, P2 | section 3 |
| chain_run; framework_run | a | P4 | on a chat process the host-dispatch answer names `framework_play` (405 slice 13) beside agents/framework-runner.md, so the model can play the step as cards |
| intelligence research | a | P0 | on a chat process the command answers the pointer to research_run (plan, approval card, quick run, filing). Elsewhere it is unchanged. Reason: R-10 RISK-6 |
| decision view | a | 405 slice 4b and 12 | already designed (`gate_click`, contract v2) |
| orchestration act, act-chain, act-swarm | b | 404 S8 with P4 | the recommendation stays; the answer names `framework_play` for the first framework. P0 removes the "will execute" line (T:2096) |
| room_content generate-personas, invoke-persona, analyze-perspectives | d | none | Phase 400.2 chose the fast look for a place with no agents (T:1302-1304); 400.2.1 owns the persona cards |
| methodology scientific-roadmap | d | none | Phase 364 chose: status here, plan filing in Claude Code (T:796) |
| intelligence eureka-portfolio | d | none | a new run needs the local measuring tool (T:442) |
| view_compile | d | P0 (text only) | the note is honest today; for `dashboard` and `graph` it adds the pointer to the app tools |
| research_run | d | none | the deep run needs the lane agents; the tool says so (research.cjs:359) |
| 23 Eureka engine tools | d | none | the engine needs Python and uv, and the enable step is a terminal command. The fix line exists. One rule with 405 3.8 and 402 section 6: a chat process refuses an engine start with `local_session_required`. The message names research_run perspectives as the path that works in the chat |

Count: a 4, b 3, c 1, d 30, e 0.

All 103 rows: a 15, b 29, c 4, d 53, e 2.

### 4.3 Rows with no gap that still need a line

- Brain shim (6 rows, NOT-APPLICABLE): stays out of the chat (405-DESIGN.md 3.6). The chat method route is theo-context.
- theo-context (16 rows): no outcome needed for parity. Part 8 work is in section 7 (risk X3).
- Honesty fix for all 28 methodology and analysis rows (P0): the line "Output filed" (lib/mcp/pipeline-state.cjs:398) becomes "Step recorded (nothing filed yet)". The methodology tool description (T:1572) stops saying that it files results.

## 5. Slices in build order

| # | Slice | Depends on | Acceptance (short) |
|---|---|---|---|
| P0 | Honesty and pointers | 405 slice 2 on the branch (same file: tool-router.cjs) | the pointer rows of 4.1 and 4.2 answer in one or two sentences; no "Output filed"; no "will execute"; the causal commands return the causal reference; the parity data file exists and the inventory test passes |
| P1 | Meeting flow without a room write (`start`, `roster`, `lens`, `merge`, `status`) | P0; 405 slice 2 | M1 to M4, M10 to M13 |
| P2 | Meeting one-click filing (`basket` and the filing function) | P1; 405 slices 3, 4, 4b, 12; SP6a to SP6c = A | M5 to M9, M14 |
| P3 | Server-side snapshot (and present if clean) | 405 slices 3 and 4; 401 F1 for a new frontmatter join | a card, then a real file at exports/hub.html verified on disk; a reject writes nothing |
| P4 | Host dispatch names the player | 405 slice 13; 404 S4 | on a chat fixture chain_run, framework_run and act name `framework_play`; on a terminal fixture the answer is unchanged |
| P5 | Meeting archive and speaker profiles in CJS (only if O-P4 = yes) | P2 | the archive package and profile folders are written by a lib function used by both paths |

If SP6 = B (no click proof in the chat): P2 does not ship as designed. The fallback goes to the owner with 405 slice 11 (program C10): Larry files each ticked nugget himself through claim_write and artifact_file after a typed basket choice, with no date rule in code. This design does not build that fallback.

### 5.1 File table

| Slice | Create | Modify |
|---|---|---|
| P0 | data/mcp-parity.json (one record per tool and router command: class, outcome, slice), tests/test-405-parity-inventory.cjs (every enum member of the 9 routers and every registered tool has a record), tests/test-405-parity-honesty.cjs | lib/mcp/tool-router.cjs (pointers, `causal-` fallback, T:1572 text, T:2096 line, the chat rule for `research`), lib/mcp/pipeline-state.cjs (:398), lib/mcp/tools/views.cjs (the note at :485), references/meeting/filing-protocol.md |
| P1 | lib/mcp/meeting-flow.cjs, lib/mcp/meeting-run-store.cjs, tests/test-405-meeting-flow.cjs, tests/test-405-meeting-rows.cjs, tests/test-405-meeting-part8.cjs | lib/mcp/tool-router.cjs (the `meeting` schema and the delegate call), tests/test-270-tool-schema-budget.cjs, the wire snapshot of `meeting`, tests/test-kwl-meeting-mcp-honesty.cjs, references/meeting/filing-protocol.md |
| P2 | tests/test-405-meeting-filing.cjs | lib/mcp/meeting-flow.cjs, tests/test-405-gate-human-check.cjs (one AC4.1 row for the new caller of `mintApprovalGate`), tests/run-all-405.sh |
| P3 | tests/test-405-export-snapshot.cjs | lib/mcp/tool-router.cjs (the `export` branch for snapshot and present), commands/present.md frontmatter and the regenerated registries (only if the script is clean) |
| P4 | tests/test-405-host-dispatch-player.cjs | lib/mcp/tools/chain.cjs, lib/mcp/tools/sensors.cjs, lib/mcp/tool-router.cjs (act branches) |
| P5 | lib/core/meeting-archive.cjs, tests | lib/mcp/meeting-flow.cjs, commands/file-meeting.md |

The run store keeps a run for 60 minutes in memory, per session, with a cap on runs and on bytes (values set in the plan). It never writes to disk.

## 6. Order against the 405 foundation, 402 and 404

- 405 foundation order with the new slices: 0, 1, 2a, 2, P0, 3, 4, 4b, 5a, 6, 7, 10, 12, P1 (may start after 2, in parallel with 3 to 12), P2, P3, 13, 14, P4, 8, 9. Slice 8 (parity and live proof) gains leg M14. Slice 9 releases what was built.
- Contract notes for 405-DESIGN.md (this agent does not edit that file): (1) section 3.5 minter list gains the caller `meeting-flow.cjs` of `mintApprovalGate`; (2) the wire snapshot list of section 7 gains "`meeting` gains optional inputs (P1)"; (3) the 12 wrapper callers of slice 2 should be checked against R-10 RISK-1.
- 402: `meeting`, `methodology`, `analysis`, `intelligence` and `export` are not on the hot list of 23 tools (402-DESIGN.md:114-136). After the 402 flip a host that defers shows only their names, and the server instructions have 1 byte left (405-DESIGN.md 3.6). Request to 402: put `meeting` on the hot list, or prove in SP9-a that the chat finds it from "file this meeting". No pin moves from this design in 402.
- 404: the 26 rows with outcome b follow the 404 rollout (S8) in the value order of R-2 (V1 first: analyze-needs, user-needs, validate, diagnose, map-unknowns, beautiful-question, build-knowledge, lean-canvas, structure-argument, analyze-systems, build-thesis). 404 adds no contract field for them. The P0 honesty fix does not wait for 404.
- E2E plan and the "done" table gain three lines: "no MCP answer claims work that did not happen (P0)", "a meeting is filed from the chat with one click and a receipt (P2, M14)", "every router command has a parity record and an outcome (data/mcp-parity.json)".

Tool count and pins: no tool is added or removed. `ALL_TOOL_COMMANDS` stays 66. The `meeting` schema grows (GUESS: under 1,500 bytes; measured in P1). The census class of the `meeting` tool is read again in the P1 plan (UNVERIFIED here).

## 7. Risks (in order)

- X1 Recall. One reader may find fewer claims than five readers. Not measured. Control: the honest line; a later eval through Jev compares both paths on one fixture transcript.
- X2 A long basket. A meeting can give 40 nuggets. The terminal pages by 4. The F.8 card of contract v2 prints every option (405 AC12.0d). Whether a 40-row card passes the Feynman card rule is open. Control: the card groups rows by segment type; the plan sets a cap and a second card above it.
- X3 Part 8 in the chat. No hook runs, and theo-context is remote. Four theo-context names look able to take user text (R-6), and two are absent from data/theo-tool-classes.json. Control: the meeting start text and the receipt carry the rule line; slice 10's review lists `play_method` and `play_sort`.
- X4 A large transcript as a tool argument through the device bridge. The size limit is UNVERIFIED. Control: one leg in the slice 0 spike session (a 100 KB argument); the `path` input is the second route.
- X5 A server restart loses a run before the click. Control: `status` says so; the conversation still holds the rows.
- X6 Injection through the transcript (3.6).
- X7 `fileArtifact` is reached through `_internal` of a tools module. A refactor there breaks the flow without a type error. Control: test M7 calls the real function.
- X8 Bash on Windows. Any outcome c that wraps a bash script would fail on Windows Desktop (GUESS). This design wraps none; P5 ports to CJS.
- X9 The pointer rows change wire text that a test may pin. Control: P0 runs the full suite; the plan lists the pinned strings first.
- X10 Two slices edit lib/mcp/tool-router.cjs while 405 slice 2 edits it. Control: P0 starts after slice 2 is on the branch.

## 8. Owner items (recommendation first)

O-P1. Recommendation: yes.
- Picture: in the terminal five readers each read the whole meeting. In the chat there is one reader.
- Question: may the chat read the meeting five times with the one reader and say so on the receipt ("five lenses, one reader"), instead of sending the person to the terminal?
- Why it matters: it is the whole chat path for filing a meeting.

O-P2. Recommendation: save them as proposed, as the terminal does, and say so on the card.
- Picture: the person unticks a nugget on the card.
- Question: is the claim behind an unticked nugget still saved as "proposed", or is it not saved at all?
- Why it matters: with "saved" a room looks the same from both places; with "not saved" the card promise is simpler.

O-P3. Recommendation: keep grading in the terminal for now; the chat says so in one line.
- Picture: grading uses helper graders and calibrated teaching data.
- Question: should the chat get a one-reader grade, or does grading stay a terminal job?
- Why it matters: a weak grade in the chat can mislead more than no grade.

O-P4. Recommendation: not in the first cut; decide after the first chat filings are seen.
- Picture: the terminal also builds speaker folders and a full meeting archive with shell scripts. The chat cannot run them.
- Question: should those parts be rewritten so the chat builds them too (slice P5)?
- Why it matters: without them a chat filing has the claims, the notes and the summary, and no speaker folders.

## 9. For the Goldfish round

Reading list:
1. This file and 405-MCP-PARITY-RESEARCH.md.
2. 405-CONTEXT.md (OR-4, OR-11, OR-21, OR-23, OR-26).
3. lib/mcp/tool-router.cjs: :825-838, :1568-1612, :1753-1953, :2044-2100, :2180-2232.
4. lib/mcp/pipeline-state.cjs:392-421.
5. commands/file-meeting.md:360-880; references/meeting/filing-protocol.md; references/meeting/extraction-perspectives.md.
6. lib/mcp/approval-gate.cjs; lib/mcp/tools/research.cjs:420-460 (the basket precedent).
7. lib/mcp/tools/views.cjs:225-300, :500-600; lib/core/temporal/date-sync-gate.cjs:198-250.
8. lib/core/chain-step-dispatcher.cjs:1-130; data/command-registry.json (the one `executable` join).
9. 405-DESIGN.md 3.5, 3.6, 3.12.2, 7; 404-DESIGN.md 3.6 to 3.9, 5; 402-DESIGN.md section 3 and 6.

Attack points:
1. Is the class of each row right? Pick 15 rows at random from R-2 and R-3 and read the handler. The D rows of R-3 were classed from the registration and the description only.
2. Section 3.4 step 6: does `fileArtifact` accept a server-built frontmatter and a section named `meetings`, and does its review-contract check (views.cjs:250) refuse meeting notes?
3. Section 3.3 step 6: is the meeting basket material (B3), while 404-DESIGN.md 3.6 calls a filing approval an ordinary choice? One rule must hold for both.
4. Does saving every claim as proposed at the click (3.4 step 4) break the rule "every material write waits for a card", or meet it?
5. The run store in memory: a shared server process and two chat conversations (405-DESIGN.md 3.9). Can one conversation read or overwrite the run of another?
6. Is the merge in server code a second method (a fork of commands/file-meeting.md:634-656), and who keeps the two in step? Is a drift test needed like tests/test-kwl-meeting-mcp-honesty.cjs?
7. P0 turns `intelligence research` into a pointer on a chat process. Is that a loss for a person who used it, and does `runSourceLens` already meet the egress rule (source-lens-driver.cjs:544)?
8. R-10 RISK-1: which router write branches pass the registered-rooms rule after 405 slice 2, and which do not?
9. R-10 RISK-2: three room_content writes have no card. Does this design need a row for them, although their class is FULL?
10. Part 11: does the `meeting` tool need a declared shape change (F.8 and F.1 stages) when the flow lands, and where do router tools declare a shape (only room_bind is in `MCP_TOOL_CONNECTORS`, T:2545-2556)?
11. Outcome d for 53 rows: is each message true and does each name a command that exists? Is d used where a pointer to a working chat tool was possible?
12. The 26 rows with outcome b depend on Theo steps that 404 S0 has not counted yet. What does the person see in the chat for those rows between P0 and the rollout?
13. Simplicity: can P1 and P2 be one slice, and can the `roster` step be cut for a first version?
