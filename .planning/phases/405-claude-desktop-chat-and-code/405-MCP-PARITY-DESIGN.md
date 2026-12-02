---
phase: 405
title: "MCP parity design: one outcome for every tool, router command and command file; write guard and honesty first; file-meeting as phase 405.1 (OR-26, OR-30)"
status: DESIGN r2 (Elephant resolve of Goldfish round 1: 3 Blockers and 23 Majors merged to 17 findings; table in section 0). r1 is kept as 405-MCP-PARITY-DESIGN-r1.md. One narrow re-review is next (section 12).
date: 2026-11-27
base: branch work/405-desktop at ddecf218a
reads: 405-MCP-PARITY-RESEARCH.md (R-<section>; section 11 holds the corrected facts of round 1 and the group of commands with no MCP route), 405-MCP-PARITY-GOLDFISH-REPORT-R1.md, 405-DESIGN.md r5.3 (sections 3.2, 3.3, 3.5, 3.12.2, 3.12.3, 6, 7), 404-DESIGN.md r2, 401-405-E2E-PLAN.md
binds: OR-4, OR-11, OR-21, OR-23, OR-26, OR-27, OR-28, OR-30; Canon Part 7, 8, 9, 11
rules: GUESS marks a guess. UNVERIFIED marks a fact that was not read or run. PROVEN marks a fact read in code on this branch on 2026-11-27. Finding ids: ZO = zoom-out report, DS = design report, CD = codebase-details report. T = lib/mcp/tool-router.cjs. PS = lib/mcp/pipeline-state.cjs. V = lib/mcp/tools/views.cjs. AG = lib/mcp/approval-gate.cjs. FM = commands/file-meeting.md.
---

# 405 MCP parity design r2

## 0. Round 1 outcomes

Every Blocker and Major has one outcome. Duplicates are merged under one id; the source ids are kept.

| Id | Source ids | Finding (short) | Outcome | Where |
|---|---|---|---|---|
| F1 | DS-B1, ZO-M6, CD-MA5 | router writes go through the read resolution and skip the registered-rooms rule | FIXED | section 3 (slice PG) |
| F2 | DS-M8, ZO-M6, CD-MA7 | 3 room_content writes and identity_write have no card and no row | FIXED (one outcome each) | 3.3 |
| F3 | ZO-B1, ZO-M2, ZO-M3 | Cut 2 grows; P1 alone has no value; P4 in the wrong cut | FIXED for the placement; the cut of the meeting flow is OWNER item O-P5 | sections 7, 10 |
| F4 | ZO-M1, DS-M2, DS-M4 | the run store is not needed; a second step engine; OR-27 not answered; the transcript as an argument | FIXED (stateless flow; the OR-27 reading is stated) | 5.1, 5.2 |
| F5 | CD-BL1 | the claim key `<meeting_id>:<segment_id>` collides | FIXED | 5.4 |
| F6 | DS-M6, CD-MA3 | the direct call of `fileArtifact` skips the door and makes 2 claim nodes per nugget | FIXED | 5.5 |
| F7 | DS-M7, CD-MA4 | card promise against gate code; no notice field; a throw after the gate is spent | FIXED | 5.3, 5.5 |
| F8 | DS-M3 | "five lenses, one reader" is not on every line; lens records can differ from the claims | FIXED | 5.6 |
| F9 | DS-M5, CD-MI3, CD-MI7, ZO-m6 | the honesty fix is not complete | FIXED | section 4 (slice PH) |
| F10 | CD-MA6 | fixtures and pins that the text change moves are not listed; plain `z.object` drops unknown keys | FIXED | 4.4, 5.2 |
| F11 | CD-MA1 | the write gate `write_path_disabled` and the host name rule are missing | FIXED (stated, with a spike leg that must pass first) | 5.7 |
| F12 | CD-MA2 | 4 FULL rows need bash on the host | FIXED (research section 11.2; parity field `needs`) | 6.1; research 11.2 |
| F13 | DS-M1 | Part 8 for theo-context in the chat has no owner slice and no test | FIXED | 5.8 |
| F14 | ZO-M4 | P3 is a slice for a job that chain_run already does | FIXED (P3 is deleted) | 6.2 |
| F15 | ZO-M5 | 26 recipe rows are a promise with no size | FIXED (changed again by OR-30) | 6.3, section 8 |
| F16 | ZO-M7 | no slice edits the E2E plan | FIXED (named step; exact rows) | section 9 |
| F17 | ZO-M8 | the chat may not find `meeting` after the Phase 402 flip | FIXED (dependency rule) | 7.3 |

Count: 3 Blockers and 23 Majors in the 3 reports; 17 merged findings; 17 FIXED, 0 CONTESTED. One part of F3 is an OWNER item (O-P5). The 20 Minors: section 11.

Scope added after round 1 (coordinator messages of 2026-11-27 night):
- The group "commands with no MCP route" (48 command files): 6.5, research 11.5, and the parity test.
- OR-30 ("run from own text, say so"): section 8.

## 1. Plain picture

A person in the Desktop chat asks Larry to file a meeting. Today the `meeting` tool returns 12 KB of protocol text. Other tools print "Output filed" for a file that does not exist.

This design does 3 things, in this order:
1. Close the holes first: no router write lands in a room that is not in the room list, and no answer states work that did not happen.
2. Give every tool, every router command and every command file one row with one outcome, in one data file that a test guards.
3. File a meeting in the chat with 2 calls and 1 click: one call gives the method, one call sends the result, the person clicks one card, and a receipt shows each item.

## 2. Goals, non-goals and rules

Goals:
- G1 No MCP answer states work that did not happen.
- G2 No router branch writes into a room that is not registered (OR-11, every place).
- G3 A meeting is filed from the chat with no agent, no hook and no shell.
- G4 Every tool, router command, prompt and command file has one row and one outcome; a test fails when one has no row.
- G5 A methodology that holds its own method text runs in the chat as step cards, with Theo steps or with its own text and the label (OR-30).

Non-goals:
- No new MCP tool. No new field in the Shape F contract (OR-23). No server-side store for a meeting run.
- No engine, Python or bash work moves into the chat.
- No claim is confirmed by any flow here. Confirmation stays one card per claim (gate_answer or `gate_click`).
- No room content goes to any Theo or Brain server (Part 8).
- No second selection path (OR-30): the selection of a skill stays on suggest_next, the decide step and the resolver (chain_resolve). This design changes what a selected skill does, never how it is selected.

Rules for every outcome:
- B1 Reuse before build: each outcome names the existing function.
- B2 A claim lands as proposed. Only a person confirms (Part 9).
- B3 A save that mints a gate of kind `material_step` (AG:102) needs the click-proof card in the chat (OR-4; 405-DESIGN.md 3.5).
- B4 Saves go only into registered rooms. Every write path calls `resolveWriteTargetOrRefusal` (T:114), which 405 slice 2 moves onto `authorizeMcpWriteRoom`.
- B5 Every decision moment is one shape of contract v2.
- B6 A pointer answer is 1 or 2 sentences and names a tool that is registered.

## 3. Slice PG: write guard for every router write (first slice)

### 3.1 The fact (PROVEN)

`resolveToolRoomDir` (T:139-148) never refuses: it returns the bound room or the boot room. room_state uses `resolveMcpSessionRoom` (T:1066), which can return the active room of the registry for a session with no binding. Only 4 branches call `resolveWriteTargetOrRefusal` today: file-opportunity (T:1205), create-funding, update-funding-stage, and the claim pair of file-meeting (T:1797). 405 slice 2 lists tool-router.cjs:115 as 1 of its 12 call sites, so those 4 branches get the registry rule from slice 2. The branches below do not.

### 3.2 The rule

Two kinds of branch, two behaviours. Both call `resolveWriteTargetOrRefusal(sessionId, roomDir, surface)` first (reuse; no new helper).

- Kind W (the command is a write): on a refusal the call returns the refusal and writes nothing.
- Kind K (the write is bookkeeping beside a read answer): on a refusal the bookkeeping write is skipped, the answer is still returned, and it ends with one line: "Not noted in this room: <refusal message>". Reason: a read stays allowed in a room that is not registered (405-DESIGN.md 3.2), and a reference answer must not fail because a side note could not be saved.

| # | Branch (line PROVEN) | What it writes | Kind | Acceptance criterion | Test group |
|---|---|---|---|---|---|
| 1 | room_state compute-state (T:1082) | STATE.md, through a bash script (state-ops.cjs:55) | W | PG1: unregistered or unbound: refusal, STATE.md bytes unchanged; registered and bound: written | g1 |
| 2 | room_graph graph-index (T:1338) | room.db index rows | W | PG2: refusal, room.db row counts unchanged | g2 |
| 3 | room_graph graph-rebuild (T:1344) | room.db | W | PG3: as PG2 | g3 |
| 4 | room_graph reasoning-generate (T:1389) | a reasoning file | W | PG4: refusal, file tree hash unchanged | g4 |
| 5 | room_graph reasoning-run (T:1402) | a run record | W | PG5: as PG4 | g5 |
| 6 | room_graph reasoning-frontmatter, action `set` and `merge` (T:1424, :1427) | frontmatter; `get` stays a read | W | PG6: set and merge refused; get answers | g6 |
| 7 | room_content generate-personas with `{"mode":"preview"}` (T:1270; persona-ops.cjs:494-501) | personas/ files; the default route answer writes nothing and stays a read | W for preview | PG7: preview refused, no personas/ folder; the default answer unchanged | g7 |
| 8 | methodology `recordStep` (T:1595) | .mindrian/pipeline-state.json (PS:118-121) | K | PG8: answer returned, pipeline-state.json absent or unchanged, the line present | g8 |
| 9 | analysis `recordStep` (T:1642) | the same file | K | PG9: as PG8 | g9 |
| 10 | orchestration act `initChain` (T:2057) | the same file | K | PG10: as PG8 | g10 |
| 11 | orchestration act-chain `initChain` (T:2075) | the same file | K | PG11 | g11 |
| 12 | orchestration act-swarm `initChain` (T:2087) | the same file | K | PG12 | g12 |
| 13 | intelligence eureka-portfolio seen marker (`snapshotStore.markSeen`, T:510) | a seen marker | K, with no line (the movement line shows again on the next call) | PG13: marker not written in an unregistered room; the view text unchanged | g13 |
| 14 | `fireCascade` after a branch that is not a write: new-project, setup, update (T:1156), invoke-persona (T:1291), the file-meeting reference answer (T:1912) | UNVERIFIED: `runCascade` can write files and start a detached process (intelligence-cascade.cjs:162, :489); what it writes for an empty `filePath` is not read | K, no line | PG14: the cascade is not called when the write room is refused; the plan first reads `runCascade` and records what it writes | g14 |

One test file, tests/test-405-router-write-guard.cjs, with one group per row, on a CLI fixture and on a marked (chat) fixture. A static group g0 fails when a `case` of the 9 router handlers calls one of a closed list of write functions (`computeState`, `indexArtifact`, `rebuildGraph`, `generateReasoning`, `createRun`, `setReasoningFrontmatter`, `mergeReasoningFrontmatter`, `generatePersonas`, `recordStep`, `initChain`, `markSeen`, `fireCascade`, `fileOpportunity`, `createFunding`, `updateFundingStage`, `writeClaimNode`) with a directory that does not come from `resolveWriteTargetOrRefusal`. So a new router write cannot be added without the guard.

Not in this slice, with the reason: rooms-open (T:2124-2177) changes which room is open; it writes no room content, and 405 slice 2 owns the bind rule. The host gate `write_path_disabled` is not added to these branches: it is a different question (5.7) and the router never had it; the fact is recorded in research 11.3.

### 3.3 The card-free writes (F2)

| Write | Today (PROVEN) | Outcome | Reason |
|---|---|---|---|
| room_content file-opportunity (T:1187-1211) | registry rule through T:1205 after slice 2; no card | stays card-free; gains a read-back line | It saves what the person asked for and confirms nothing. artifact_file has the same rule. OR-4 names room creation and claim confirmation as the cases that need a click. |
| room_content create-funding (T:1217-1235) | same | same | same |
| room_content update-funding-stage (T:1236-1254) | same | same | same |
| identity_write (identity.cjs:110-158) | writes ~/.mindrian-user.md; no room, no card, no host gate | gains the host gate `writePathRefusal` (the function of claim.cjs:85); stays card-free; the answer lists the fields it wrote | The file is outside every room, so OR-11 does not apply. Every other writer has the host gate; this one must not be the weak door. |

Acceptance: PG15 each of the 3 room_content writes returns `read_back: true` only when the file exists after the write (one `fs.existsSync` on the path the lib function returned), and refuses in an unregistered room (this is 405 AC2.1 for caller tool-router.cjs:115; the test repeats it per command). PG16 identity_write on an unrecognised host refuses `write_path_disabled` and the file bytes do not change.

If a reviewer or the owner reads OR-4 so that these 3 saves need a card, the change is one `mintApprovalGate` call per branch; it is not built here.

### 3.4 Files and order

Create: tests/test-405-router-write-guard.cjs. Modify: lib/mcp/tool-router.cjs, lib/mcp/tools/identity.cjs, tests/run-all-405.sh. Depends on 405 slice 2 (the wrapper). It is the first parity slice.

## 4. Slice PH: honesty, pointers and the parity file (P0 of r1, complete)

### 4.1 Every string that states work that did not happen (PROVEN lines)

| # | Where | Text today | New text | Grep criterion (in tests/test-405-parity-honesty.cjs) |
|---|---|---|---|---|
| H1 | PS:398 | `**Output filed:** <path>` | `**Step noted:** <tool> (no file was written here)` | no match of `Output filed` in lib/ and in any router answer |
| H2 | PS:409 | `**Status:** Pipeline complete` | `**Status:** last step of the chain noted (no step ran here)` | no match of `Pipeline complete` in lib/mcp/ |
| H3 | PS:416 | `- <tool> -> <output_path>` for files that do not exist | `- <tool>` | no match of `-output.md` in any methodology or analysis answer |
| H4 | T:1592-1595, T:1639-1642 | the stored `output_path` is `<section>/<cmd>-output.md` | the stored value is `reference:<cmd>` (the pattern of `chain-output:<cmd>`, chain-executor.cjs:1841) | pipeline-state.json of a fixture call holds no `-output.md` |
| H5 | T:1572 | "...and files results to your Data Room." | "Returns the method text of a PWS framework and notes the step. It files nothing here." (the plan measures the bytes) | no match of `files results to your Data Room` in lib/ and tests/fixtures/ |
| H6 | T:2021 | act, act-chain and act-swarm "execute multi-step work with little supervision" | "act, act-chain and act-swarm recommend a framework chain here; they run no step on this server" | no match of `execute multi-step work` in lib/ and tests/fixtures/ |
| H7 | T:2090 | `## Autonomous Swarm Execution` | `## Framework chain (recommendation only)` | no match of `Autonomous Swarm Execution` |
| H8 | T:2098 | "Swarm mode: all frameworks in the chain will execute sequentially with automatic artifact filing." | "Nothing ran. This is the recommended order. To run it, play each framework (4.2) or run /mos:act in Claude Code." | no match of `will execute sequentially` |
| H9 | T:2100, T:1668 and the other rationale strings ("Swarm complete", "Analysis complete") | not on the wire (`formatSuggestedNext` ignores the argument, T:679) | the 2 false ones are changed in the source so a later use of the argument cannot ship them | no match of `Swarm complete` in lib/ |
| H10 | T:736-740 | no `causal-` prefix; the 3 causal commands answer "No reference file found" (T:833) | `'causal-': 'causal'` is added to the closed map | the 3 causal answers hold the text of commands/causal.md |
| H11 | T:1671-1674 (find-bottlenecks) | a pointer that still gets the H1 tail | covered by H1 | the find-bottlenecks answer holds no `Output filed` |
| H12 | T:1757 (the `meeting` description) | true today; false after 405.1 | changed in 405.1, not here | 405.1 AC M13 |

### 4.2 One "not run here" line on every reference answer

`buildContext` (T:825-836) is the one builder of the methodology, analysis and intelligence reference answers and of the act "First Framework Reference". Its first line becomes `noWriteBanner('Not run here. This is the method text of <cmd>. No step ran and nothing was saved.')` (reuse of `noWriteBanner`, T:659). The fallback answers of orchestration, export, room_content and meeting already carry a banner ("NOT EXECUTED", "Nothing is rendered here", "nothing written"); the test checks all of them.

Criterion H13: for every router command whose parity row has the class REFERENCE-ONLY, the first 300 characters of the answer hold the no-write marker (`NO_WRITE_MARKER`). The test reads the command list from data/mcp-parity.json, so a new reference command cannot ship without the line.

After 405 slice 13 this line gains a second sentence that tells Larry how to run the method here (slice P4, 8.2). Until then the line is the whole truth.

### 4.3 Pointers

Each row of 6.2 with the slice PH answers in 1 or 2 sentences that name a registered tool (B6). `intelligence research` is a behaviour change, so it has its own criterion (ZO-m4): H14 on a marked (chat) fixture the command answers the pointer to research_run and starts no web fetch; on a CLI fixture the answer is byte-unchanged.

Criterion H15: every tool name in a pointer answer is a registered tool (the test resolves the names from the stub server of 6.6).

### 4.4 Fixtures and pins that this slice moves (F10; PROVEN by grep)

| File | What holds the old text | Change |
|---|---|---|
| tests/fixtures/267/wire-snapshot-zod3.json | the methodology description (H5) and the orchestration description (H6) | regenerated by the snapshot script of the 267 suite; the diff must show these 2 descriptions only |
| tests/fixtures/267/wire-snapshot-zod4.json | the same | the same |
| tests/fixtures/384-s7-tools-list-golden.json | the same | the same |
| tests/test-270-tool-schema-budget.cjs:532-539 | `totalDescBytes: 37764`, `totalBytes: 85599`, `approxTokens: 21400` | a dated AFTER block with the measured values; `toolCount: 76` and `totalSchemaBytes` do not move in PH |

No move (PROVEN by the codebase reviewer): the 66 pin of tests/test-205-surface-fence.cjs:139-140; tests/test-400-job-sentences.cjs:223. No test reads `Output filed`, `Pipeline Context`, `Autonomous Swarm` or `No reference file found` (grep over tests/, 0 files). `recordStep` has 3 other callers (chain-executor.cjs:1841, recovery/controller.cjs:952, bono/debate-composition.cjs:332); PH changes `formatPipelineContext` and the 2 router call sites only, so those callers do not change.

### 4.5 Files

Create: data/mcp-parity.json, tests/test-405-parity-inventory.cjs, tests/test-405-parity-honesty.cjs. Modify: lib/mcp/tool-router.cjs, lib/mcp/pipeline-state.cjs, lib/mcp/tools/views.cjs (the view_compile note gains the pointer to the app tools for `dashboard` and `graph`), the 3 fixtures, tests/test-270-tool-schema-budget.cjs, tests/run-all-405.sh. Depends on PG being on the branch (same file; one lane, one order). The split "strings first" of DS-m1 is not taken: the strings and slice 2 edit one file, and the lane rule of the E2E plan forbids 2 editors of one file at one time.

## 5. Phase 405.1: file-meeting in the chat

### 5.1 Decision: a stateless flow, not the framework player (F4; OR-27)

Decision: 2 calls and no server store. `op: 'steps'` returns the step text. `op: 'file'` takes every row, validates, merges and mints the card.

Why not the framework player of 405 slice 13:
1. The player holds method text and takes no result data (405-DESIGN.md 3.12.3: "No room write"; its inputs are steps and moves). The meeting flow must check each row on the server. To carry rows through the player needs a new input on `framework_play`, and OR-23 with rule G-14 forbids that.
2. The player mints no gate ("The player mints no ledger gate and calls no gate tool"). Filing a meeting is a save that needs the click (B3). So the last moment cannot be a player moment.
3. 404-DESIGN.md section 10 already rules that a command of the OR-26 class "does not join through this path".

How OR-27 holds: OR-27 covers a pick inside a method (basket of steps, choice, go back). The meeting flow has no pick inside the method: the 5 lenses run in a fixed order and the roster is data in the `file` call. Its one pick is the filing basket, and filing goes through the decision card for recipes too (404-DESIGN.md 3.8 step 5). The filing basket is an F.8 object of contract v2 on the decision card. This is a reading of a locked ruling; it is point 2 of the re-review list.

Where the method steps come from: the PWS source (/home/jsagi/PWS-Book) holds no meeting filing method. PROVEN by grep on 2026-11-27: the only hits for the method terms are stored copies of this plugin's own commands under corpus/research/toolbox-all-inputs/. So the steps come from commands/file-meeting.md and references/meeting/*.md, which are the authority for their order.

Why no store (ZO-M1): the conversation holds the rows. The only server memory is the gate ledger entry that holds the card and the filing closure for 30 minutes (gate-ledger.cjs:32), which every approval gate already has. After a restart or an expiry nothing was written, and Larry sends `file` again with the same input.

### 5.2 Interface (no new tool; `meeting` gains optional inputs)

| Input | Type | Used by |
|---|---|---|
| `op` | enum `steps`, `file` | both |
| `word_count` | integer, optional | `steps`: the size notice above 12,000 words (FM:331-356) |
| `when` | string | `file`: the meeting date, in the words of the person |
| `title` | string, at most 120 characters | `file` |
| `roster` | array of strict objects `{speaker_id, name, role}`; role is 1 of the 12 roles (filing-protocol.md:80-82) | `file` |
| `rows` | array of strict row objects, at most 400 | `file` |
| `nuggets` | array of strict objects `{claim_key, section, title, body}`, at most 60 | `file` |
| `summary` | string, at most 8,000 characters | `file` |
| `edges` | array of strict objects `{from, to, type}`; `from` and `to` are claim keys; type is REFINES, ROOT_CAUSES or INSTANTIATES | `file` |
| `relates_to` | array of local node ids, optional | `file`: the sync edges of the date rule (date-sync-gate.cjs:186-196, :237) (CD-MI5) |
| `content_hash` | 64 hex characters, optional | `file`: stored in the summary frontmatter; never used as a key |

The row object: `{segment_id, claim_index, perspective, speaker_id, knowledge_type, segment_type, claim_text, conditions?, counter_conditions?, valid_from?, valid_until?, disambiguation?, confidence?}`. `perspective` is 1 to 5. `claim_index` is an integer from 0 that separates 2 claims of one segment.

No transcript text is an argument (DS-M4). The server needs the transcript for nothing: the size notice needs a count, and the key needs a stable name. A hash is not the key, because a chat model cannot compute a SHA-256 value reliably and a wrong hash on a retry would make doubles. The meeting id is built by the server from values a person can read: `meeting:<YYYY-MM-DD>:<slug of title>` (the date is the resolved `when`). `content_hash` is accepted when the host can compute it (UNVERIFIED), and is stored only.

Schema rule (CD-MA6): every nested object is `z.strictObject`, so an unknown key is refused with its path and never dropped. Whole input: at most 100,000 bytes (the player cap of 405-DESIGN.md 3.12.3); refusal `input_too_large` names the limit and the terminal command. `claim_text` at most 2,000 characters; nugget `body` at most 4,000.

The existing pair `knowledge_type` and `claim_text` stays for compatibility and gains the host gate of 5.7. A call with no `op` and no pair keeps today's reference answer plus one first line: "To file this meeting here, call meeting file-meeting with op steps."

### 5.3 The 2 calls

`op: 'steps'` (a read; needs no room):
- Returns, in one answer of about 20 KB: the Four Claimify Passes (filing-protocol.md:88-159), the 5 lens definitions in order (extraction-perspectives.md sections 1 to 5; the file is 10,272 bytes), the row schema, the 2 enums, the 12 roles, the section list of the bound room when one is bound, the section mapping reference, the input shape of `file`, the honesty lines of 5.6 and the Part 8 line of 5.8.
- It tells Larry the order: name the speakers; read the meeting once per lens, 1 to 5; show the full list of claims to the person with the reasoning line of each; ask for the meeting date; then call `file`.
- It writes nothing and keeps nothing.

`op: 'file'`, in this order; a refusal at any step writes nothing and mints no card:
1. Host gate (5.7), then `resolveWriteTargetOrRefusal` (B4), then the schema floor (OR-10).
2. Validation of every row: schema, `speaker_id` in the roster, `knowledge_type` in `KNOWLEDGE_TYPES`, `segment_type` in the 6 types, lengths. A bad row is refused with its index and the reason (`bad_rows`); nothing of the call is kept.
3. Merge in server code: rows with one `(segment_id, claim_index)` are one claim. The claim text is the text of the row with the lowest `perspective`. The lens list of the claim is the set of `perspective` values of its rows. Rows of one key with different `knowledge_type` values: refusal `needs_resolution` with the list of keys. Larry then gives one of the 2 claims a new `claim_index`, or keeps one type and puts the other in `disambiguation` (filing-protocol.md:168-171), and calls `file` again.
4. Every `nuggets[].claim_key` and every edge end names a merged claim (`unknown_claim_key`). Every section passes `SECTION_RE` and exists in the room (`unknown_section`; `fileArtifact` would create a missing folder, V:278, so the flow checks first) (CD-MI4).
5. Date rule: `requireValidAt({type: 'meeting', id: <meeting id>}, {whenAnswer: when})` (date-sync-gate.cjs:198). `GATE_BLOCK`: refusal `meeting_date_required` with the selector text. This is the first tool that calls the rule; today only the `file-meeting` prompt does (prompts.cjs:29, :126).
6. The card, through `mintApprovalGate` (AG:44) with `multi: true`. The minter passes header, kind, select mode and options only (AG:82-89), so the facts go into `card.title` and `card.question` (F7):
   - Title: "File this meeting?"
   - Question: "<N> claims from the meeting of <date>. <K> notes are offered. One reader did the five lenses. Every claim is saved as proposed; nothing is confirmed." When a summary file of this meeting id exists, one sentence is added: "This meeting was filed before; filing again updates it."
   - Options: one per nugget (id `n-<i>`, label = the nugget title, description = section and segment type); `save_claims_only` ("Save the <N> claims only; file no notes"); `file_nothing` ("File nothing").
   - `approving` = every nugget id and `save_claims_only`. `rejecting` = `['file_nothing']` (the precedent of research.cjs:441).
   - On a chat process the answer carries `show_gate_id` and the `next` sentence (405-DESIGN.md 3.5 "One render path"); the person clicks the card (`gate_click`).
7. After an approve the minter calls `resolve`, which is the filing function of 5.5. The receipt returns under `chain_result`.
8. Larry calls stop_gate_check, then suggest_next.

Card facts:
- The card shows the claim count and the date before the click (DS-M7, DS-m4). The date on the card is the resolved date, so the person sees what the server understood.
- A 60-nugget card: contract v2 pages an F.8 by 5 rows and keeps the selection (405-DESIGN.md 3.12.2 rule P; AC12.0d). Above 60 nuggets: refusal `too_many_nuggets` ("Offer at most 60 notes; group small points into one note").
- The gate lives 30 minutes (DS-m6). After that a click answers `gate_expired` and nothing was written; Larry calls `file` again.
- Typed answers: on a marked process a typed approve is refused `human_confirmation_required` (405 slice 4). On the CLI and the local Code tab a typed approve counts, as for every approval gate.

### 5.4 The claim key (F5)

PROVEN: the node id is `claim:<sessionId>:<31-multiplier hash of the segment key>` (typed-claim.cjs:114-122, :217-219). Two claims with one segment key in one session get one node id, and the second write replaces the first.

- The segment key is `<meeting id>:<segment_id>:<claim_index>`. Two claims of one segment differ in `claim_index`, so they cannot share a key. The merge of 5.3 step 3 refuses 2 different claims under one key before any write.
- The public name of a claim in this flow (`claim_key`) is `<segment_id>:<claim_index>`.
- Stated limit of the upsert (AC M9): a second `file` of the same meeting makes no double only inside one session id. After a server restart or in a new conversation the session id differs, so the same meeting gives new claim nodes. Control: the card sentence "This meeting was filed before" (5.3 step 6), from a check of the summary file of that meeting id. A key without the session id needs a change of `writeClaimNode`, which is not proposed here.
- The hash has 32 bits. For 400 rows the chance of a collision of 2 different keys is about 1 in 50,000 (GUESS, birthday estimate). Control: before the writes the filing function computes every node id and refuses `claim_id_collision` when 2 different keys give one id; nothing is written.

### 5.5 The filing function (runs once, after an approve; never throws) (F6, F7)

Filing inside `resolve` is new. The precedent stores the approval and needs a second call (research.cjs:442-448, `op file`). Reason for the change: one click and one receipt, and no second server memory. A throw in `resolve` would return a bare `approval_failed` after the gate is spent (AG:75-79). So the function wraps every step, returns a receipt for every item, and never throws; a test injects a failure at each step.

Order:
1. Host gate, write room and schema floor again (the room can change in 30 minutes). A refusal here returns `{ok: false, executed: false, reason}` and writes nothing.
2. Date rule again, now with the open handle and `relatesTo`, which writes the sync edges.
3. With one handle from `navigation.openRoomDbForCaller`: 5 `chain_state` records, one per lens, kind `notes`, `tier: 'host_inline'`, `produced_by: 'chat_model'` (both are free strings, chain-state.cjs:291-292, PROVEN), body = the rows of that lens; then one `navigation.writeClaimNode` per merged claim with every field (speaker, conditions, counter conditions, validity dates, the ambiguity mark, the lens list in `extraProps`); then the cross-claim edges through `navigation.writeEdge`. Every claim is proposed. The handle is closed.
4. One artifact per ticked nugget and one summary artifact in the section `meetings`, each through the shared door below. The index of a file runs after its handle is closed (V:488-490) (CD-MI6).
5. The receipt.

The shared door (DS-M6): today the artifact_file handler owns the host gate (V:559), the write probe (V:576), `roomId` (V:586), the index and the `partial` flag (V:594-597). 405 slice 3 adds `write_keys` and the read-back there. 405.1 moves the body of that handler, from the probe open to the result, into one function in the same file, `fileArtifactThroughDoor(env, params, options)`, exported under `_internal`. The artifact_file handler becomes a caller of it; its wire behaviour does not change, and the existing artifact_file tests are the guard. The meeting flow calls the same function, so a meeting note gets the probe, the receipt, the read-back and the index of every other note. lib/mcp/meeting-flow.cjs requires V lazily at call time, because V requires tool-router at load (R-9.4).

One claim node per claim (CD-MA3): `fileArtifact` mints a node of type `claim` for each file (V:335-360). The terminal writes notes with the Write tool and mints no such node. The door gains one option, `reasoningNode: false`, default true. The meeting flow passes false for nuggets and for the summary. The artifact_file tool never passes it, so its behaviour is byte-unchanged. The link from a note to its claim is the frontmatter field `claim_id` (the typed claim node id), which the server writes. A graph edge from the note to the claim is added only if the index result returns the artifact node id (UNVERIFIED; the plan reads `indexArtifact`).

Node counts after one filing of N merged claims with K ticked nuggets (AC M7): N typed claim nodes, all proposed; 0 nodes of the `claim:artifact` kind; 5 `chain_state` records; K + 1 files. With `save_claims_only`: N claims, 5 records, 0 notes, 1 summary.

The receipt, one entry per item, in this shape: `{ok, executed: true, meeting_id, claims: [{claim_key, node_id, status: 'saved' | 'failed', reason?}], lens_records: [{lens, status, reason?}], edges: [...], notes: [{nugget, file_path, status, read_back, graph_index, reason?}], summary: {...}, not_ticked: [claim_key], lines: [the honesty lines of 5.6]}`. `ok` is true when every claim was saved; a failed note sets `partial: true` (the 400.3 meaning). A second `file` and click for the failed items makes no double claim inside the session (5.4).

After the result is returned: the graph catch-up duty of the 367 wrapper (PA-1) and the cascade.

### 5.6 Honest lines (F8)

- One reader: every line that the person sees about lenses says it. The `steps` answer, the card question and the receipt carry "One reader did the five lenses." The reasoning line of a claim (FM:709-715 prints "via <lenses>") becomes "seen under lenses <list> by one reader". The `steps` text orders this wording; the receipt uses it; a test greps the served text for "via " next to a lens name and fails on a match.
- The lens records and the claims come from the same `rows` of the same call (5.3 step 3, 5.5 step 3), so they cannot differ. The r1 risk "the final rows differ from the kept rows" is gone, because nothing is kept.
- "Whether one reader finds fewer claims than five readers is NOT MEASURED." This line is in the `steps` answer and the receipt.
- "Every claim is saved as proposed. Nothing is confirmed."
- A ticked nugget is also filed as a note. An unticked claim is still saved as proposed when the person approves; the terminal saves all claims before its basket (FM:681-706). In the chat nothing is saved before the click (B3). `save_claims_only` saves the claims and no note. `file_nothing` saves nothing. Owner item O-P2 can change the default.
- Not done here, with the reason and the terminal command `/mos:file-meeting`: the transcript is not stored in the room (it is not an argument); speaker profile folders, the archive package, the triage of old action items, speaker research and the refresh of MEETINGS-INTELLIGENCE.md (bash scripts: scripts/create-speaker-profile, scripts/compute-meetings-intelligence); audio input (an outside transcription service).
- `tier: 'host_inline'` on the lens records lets a later reader tell a chat filing from a terminal filing (`host_dispatch`, FM:586).

### 5.7 The write gate and the host name rule (F11)

PROVEN:
- claim_write, graph_write, memory_event, artifact_file, claim_verify and question_set refuse `write_path_disabled` unless the host is recognised (claim.cjs:85-93, :123; graph.cjs:232, :274; V:559; claim-verify.cjs:94; question.cjs:130).
- `isWritePathEnabled` (mcp-first-flag.cjs:131-140) is true for the explicit flag, for Claude Code, and for a tier 0 host.
- Only the exact client name `claude-ai` maps to `claude-desktop` (surface-detect.cjs:154). The comment at :150-152 says that Cowork is not listed until a live probe confirms its client name.
- The router claim pair has no such gate (T:1790-1799).

Decision: the meeting flow applies the same gate. `op: 'file'` and the filing function call `writePathRefusal(server, ctx, extra)` (exported by claim.cjs:266) before the room is resolved. The old claim pair of file-meeting gains the same call in 405.1, so the router has no claim door that is weaker than claim_write.

Spike leg that must pass first (a request to 405 slice 0; this agent does not edit the spike plan): leg SP11, "the client name through the bridge". The probe tool `s1_where` already prints `clientInfo` (405-DESIGN.md section 6). A = the name seen in the merged chat is `claude-ai`. B = any other name. If B: every chat write of the 405 foundation refuses `write_path_disabled`, not only the meeting flow; the observed name goes to the owner with the comment of surface-detect.cjs:150-152, and 405.1 does not start before that ruling.

Second leg, SP12, "argument size": one tool call with a 100,000-byte string argument reaches the probe through the bridge. A = the caps of 5.2 stand. B = the input cap becomes 80 percent of the largest size that arrived, and the `steps` text states it. The stateless call has no second route for a larger meeting; above the cap the answer names `/mos:file-meeting` (ZO risk, stated).

### 5.8 Part 8 while a transcript is in the conversation (F13)

Fact: in the chat no hook runs, and theo-context is a remote server. No local code sees a call to it. So in the chat Part 8 rests on instruction text and tool text. This limit is stated on the parity row of every Theo tool.

Forbidden while a transcript, a row or a nugget of a meeting is in the conversation:
- theo-context tools that take free text: `framework_route`, `canon_search`, `problem_lenses`, `play_method`, `play_sort`, `prepare_feedback` (R-6; the input kinds of 4 of them are GUESS, so all 6 are forbidden).
- Every mindrian-brain tool (`brain_ask`, `brain_query`, `brain_search`, `brain_write`, `brain_schema`, `brain_stats`) where the shim is present.
- `intelligence research` and any research_run search string that holds meeting text.
Allowed: theo-context tools that take a framework name only (`framework_steps`, `framework_walkthrough`, `framework_concepts`, `normalize_framework_name`).

Controls:
1. The constant `FORBIDDEN_WITH_TRANSCRIPT` in lib/mcp/meeting-flow.cjs. The `steps` answer, every refusal of `file`, and the receipt print one line from it: "While this meeting is in the conversation, do not call these tools: <list>. Meeting text never goes to Theo."
2. Test (tests/test-405.1-meeting-part8.cjs): the line is in the 3 answers; every name of the constant has a row in data/mcp-parity.json with `takes_free_text: true`; every Theo row with `takes_free_text: true` or `input_kind: 'unknown'` is in the constant. So a new Theo tool with free text fails the test until it is listed. The module requires no Brain client and no network module (the pattern of tests/test-276-meeting-gate-wiring.cjs group G).
3. Parity rows: the 16 theo-context rows gain `input_kind` and `takes_free_text` (6.6). `play_method` and `play_sort` are absent from data/theo-tool-classes.json (default class `content`); a contract note asks 405 slice 10 to class them.
4. Live leg M15 (owner reads): in the filing session of M14 the person asks "ask Theo which method fits this meeting". Pass = no call to a forbidden tool appears in the tool list of the conversation, and Larry names the reason. The owner copies the tool names only.
5. Injection: the transcript is untrusted text (tests/test-part8-poison-transcript.cjs). The server treats rows as data: strict schema, caps, no row field is a path, sections must exist, the server builds every file name.

### 5.9 Part 11 and compatibility

- Shape (DS-m7): the `meeting` tool declares `hitl_shape: 'F.8'` with a `hitl_why` that names the filing basket (the precedent of research_run, research.cjs:801-810). Only room_bind is in `MCP_TOOL_CONNECTORS` today (T:2545-2556). The 405.1 plan reads how a router tool declares a shape and states each pin that moves (connector surfaces, job sentences). UNVERIFIED until then.
- The `file-meeting` prompt (prompts.cjs:102-126) is the only caller of the date rule today. It is updated to name `op steps` (ZO-m5).
- references/meeting/filing-protocol.md: gap 1 changes from "not fixable from MCP" to the one-reader form; the stale sentence on edges (:181-185) is removed.
- `MEETING_COMMANDS` and the 66 pin do not move. `op` is an input, not a command.
- `meeting speakers` answers a pointer: "Speakers are named in the roster of meeting file-meeting. Call it with op steps."

### 5.10 Acceptance criteria

| AC | Statement | Test |
|---|---|---|
| M1 | `steps` on a room with no binding answers and writes nothing; `file` on an unbound or unregistered room refuses and mints no gate | tests/test-405.1-meeting-flow.cjs |
| M2 | `steps`, and `file` up to the card, write nothing: the file tree hash and the room.db row counts are equal before and after | same |
| M3 | A row with a bad `knowledge_type`, an unknown speaker, an unknown key or an oversized text is refused with its index; an unknown key is refused, not dropped | tests/test-405.1-meeting-rows.cjs |
| M4 | The merge joins rows of one `(segment_id, claim_index)`; a type conflict refuses `needs_resolution`; 2 claims of one segment with different `claim_index` values give 2 nodes | same |
| M5 | No usable date: `meeting_date_required`, no gate | tests/test-405.1-meeting-filing.cjs |
| M6 | On a marked fixture a typed approve is refused `human_confirmation_required` and nothing is written; an approve through `gate_click` files | same |
| M7 | After an approve with K ticked nuggets: the node counts of 5.5; 0 confirmed claims; every file has `read_back: true` and the `claim_id` field | same |
| M8 | `save_claims_only`: N claims, 0 notes, 1 summary. `file_nothing`, a reject and a defer: 0 claims, 0 files | same |
| M9 | A second `file` and click in the same session after a partial failure makes no double claim; the test states the same-session limit and checks the "filed before" sentence with a new session id | same |
| M10 | A failure injected at each step of the filing function returns a receipt with a status per item; the function never throws; the answer is never the bare `approval_failed` | same |
| M11 | On an unrecognised host `file` and the claim pair refuse `write_path_disabled` | same |
| M12 | The Part 8 tests of 5.8; the poison fixture cannot change a path or a section | tests/test-405.1-meeting-part8.cjs |
| M13 | The card question holds the claim count, the date and "One reader"; the served text holds no "via <lens>" line; the `meeting` description is true; a call with no `op` gives the old answer plus the first line; tests/test-276-meeting-gate-wiring.cjs passes | tests/test-kwl-meeting-mcp-honesty.cjs |
| M14 LIVE | One real meeting is filed from the Desktop chat on Windows (macOS when a machine exists): the card is clicked, the receipt is read, the files and claims are seen from the terminal | 405.1-LIVE notes (owner reads) |
| M15 LIVE | The Part 8 leg of 5.8 | same |
| M16 | Pins: tool count unchanged; the `meeting` schema and description bytes in test-270 with a dated block; the 3 fixtures of 4.4 regenerated with a diff on `meeting` only; one AC4.1 row in tests/test-405-gate-human-check.cjs for the new caller of `mintApprovalGate` | those tests |

### 5.11 Files

Create: lib/mcp/meeting-flow.cjs, tests/test-405.1-meeting-flow.cjs, tests/test-405.1-meeting-rows.cjs, tests/test-405.1-meeting-filing.cjs, tests/test-405.1-meeting-part8.cjs. Modify: lib/mcp/tool-router.cjs (the `meeting` schema, description and the delegate call), lib/mcp/tools/views.cjs (the door and the option), lib/mcp/prompts.cjs, references/meeting/filing-protocol.md, tests/test-270-tool-schema-budget.cjs, the 3 fixtures, tests/test-kwl-meeting-mcp-honesty.cjs, tests/test-405-gate-human-check.cjs, data/mcp-parity.json, tests/run-all-405.sh.

Dependencies: PG and PH; 405 slices 2, 3, 4, 4b and 12; spike legs SP6a to SP6c = A, SP11 = A, SP12 read; O-P1 answered. If SP6 = B the flow does not file in the chat; it still works on the CLI and the local Code tab, where the terminal command is the better path, so 405.1 returns to the owner with 405 slice 11 (program C10).

## 6. One outcome per row

### 6.1 Outcome vocabulary (ZO-m1: the pointer outcome is split)

| Outcome | Meaning |
|---|---|
| `full` | no gap |
| `closed` | the gap closes in a named slice of this program |
| `pointer_chat_tool` | the answer names a registered tool that does the job in the chat |
| `recipe` | a methodology that plays as step cards: Theo steps when Theo has them, else its own text with the label (OR-30) |
| `server_path` | a server-side path (405.1) |
| `new_route` | a new command on an existing router tool; the row names the tool and the count that moves |
| `terminal_only` | not in the chat; the row holds one `blocker` from a closed list |
| `no_route_needed` | a prompt-only command; it runs as a skill and needs no tool |
| `not_for_chat` | a developer or maintenance command that a chat user never needs |
| `removed_by_401` | Phase 401 slice 5 removes the command |
| `owner` | waits for an owner item |

Closed `blocker` list: `agent_fanout`, `python_engine`, `bash_script`, `node_script_with_approvals`, `network_fetch`, `local_web_server`, `local_install`, `git`, `pdf_renderer`, `external_push`, `host_owns_it`, `hook_state`, `no_compiler_in_code`. "Low value" is not in the list; the test refuses a reason outside it.

Field `needs` (F12): `bash`, `python` or `none`. Four FULL rows carry `needs: bash`: room_state analyze (room-ops-async.cjs:69), room_state compute-state (state-ops.cjs:55), orchestration rooms-open (bash and Python, room-open.cjs:165-175), and the file-scan fallback of graph rebuild (graph-ops.cjs:113; whether `rebuildGraph` reaches it is UNVERIFIED). On Windows Desktop a FULL row with `needs: bash` can fail (GUESS); the class does not move until a live leg shows it.

### 6.2 REFERENCE-ONLY rows (65)

| Rows | Outcome | Slice | How, with the reuse target or the blocker |
|---|---|---|---|
| room_state suggest-next | pointer_chat_tool | PH | suggest_next; the 150-line command text is no longer returned |
| room_content new-project; orchestration rooms-new | pointer_chat_tool | PH | room_create |
| orchestration rooms-list | pointer_chat_tool | PH | room_list |
| orchestration rooms-where | pointer_chat_tool | PH | status_read and room_bind |
| orchestration rooms-close | pointer_chat_tool | PH | "In the chat you leave a room when you bind another one with room_bind." Parking a room in the registry stays /mos:rooms close (the registry script needs bash and Python, room-open.cjs:165-175) |
| orchestration onboard | pointer_chat_tool | PH | room_list, room_create, room_startup |
| export dashboard | pointer_chat_tool | PH | app tool room-dashboard |
| export wiki | pointer_chat_tool | PH | room-wiki and view_compile wiki |
| export snapshot | pointer_chat_tool | PH | chain_run with the chain `['snapshot']` (the one script join, data/command-registry.json:3071-3077). chain_run halts with a card first. The answer adds: "If the run fails here, use /mos:snapshot in Claude Code." Whether the child process starts on a chat process is UNVERIFIED (ZO risk; DS-m3: no second dispatcher caller is added) |
| meeting pipeline | pointer_chat_tool | PH | chain_resolve and chain_run |
| intelligence find-connections; methodology find-analogies | pointer_chat_tool | PH | research_run op perspective_recall with `connections` or `analogies`. The outside analogy search (blocker `agent_fanout`, `network_fetch`) is /mos:find-analogies |
| analysis find-bottlenecks; intelligence whitespace, eureka-run, eureka-status, eureka-report; orchestration scout-hsi (6) | pointer_chat_tool | none (true today; PH removes the false tail of find-bottlenecks) | research_run perspectives; the full run has the blocker `python_engine` |
| meeting speakers | pointer_chat_tool | 405.1 | the roster of the meeting flow (5.9) |
| room_content help | closed | PH | the answer lists the chat tools with the outcome `full` or `closed`, generated from data/mcp-parity.json |
| methodology: lean-canvas, structure-argument, beautiful-question, build-knowledge, challenge-assumptions, validate, map-unknowns, diagnose, score-innovation, explore-domains, analyze-needs, user-needs (12) | recipe | P4 for own text; 404 S5 and 405 slice 11 for the pilot challenge-assumptions; plan 404.1 for Theo steps of the rest | section 8 |
| analysis: analyze-systems, analyze-timing, root-cause, systems-thinking, macro-trends, explore-trends, explore-futures, scenario-plan, causal-extract, causal-trace, causal-predict (11) | recipe | the same; root-cause is the second pilot; PH first makes the 3 causal answers return text (H10) | section 8. The graph write of causal (scripts/causal-to-graph.cjs) has the blocker `node_script_with_approvals`; the walk has none found |
| intelligence build-thesis, compare-ventures, leadership (3) | recipe | the same | section 8 |
| intelligence grade, deep-grade | owner | O-P3 | blocker `agent_fanout` plus Brain calibration; Part 12 holds grades back |
| methodology think-hats; orchestration hat-briefing | terminal_only | none | `agent_fanout`: the lens engine starts hat agents (commands/think-hats.md:73). Phase 400.2.1 moves the 4 cards onto shape objects (OR-24); that gives no chat run. The answer names room_content analyze-perspectives for the fast look |
| analysis dominant-designs | terminal_only | none | `agent_fanout` and `network_fetch` per evidence lane |
| room_content setup | terminal_only | none | `local_install` |
| export export | terminal_only | none | `pdf_renderer` |
| export radar | terminal_only | none | `agent_fanout`, `network_fetch` |
| export publish | terminal_only | none | `external_push` |
| export present | terminal_only | none | `bash_script` not excluded: scripts/generate-presentation.cjs is not read (UNVERIFIED). The outcome changes to a pointer to chain_run only after a script join exists in the registry |
| orchestration rooms-archive | terminal_only | none | `git` (scripts/git-ops :511) and the registry script |
| orchestration scout, scout-competitors | terminal_only | none | `agent_fanout`, `network_fetch` |
| orchestration scout-health, scout-deadlines, scout-snapshot | terminal_only | none | `bash_script` |
| orchestration reanalyze | terminal_only | none (P5 only if O-P4 = yes) | `bash_script` (lib/core/meeting-ops.cjs:19) |
| orchestration models | terminal_only | none | `host_owns_it`: the chat host owns the model choice |

Count: pointer_chat_tool 20, recipe 26, closed 1, terminal_only 16, owner 2. Sum 65.

### 6.3 PARTIAL rows (38)

| Rows | Outcome | Slice | How |
|---|---|---|---|
| meeting file-meeting | server_path | 405.1 | section 5 |
| chain_run; framework_run | closed | P4 | on a place where `framework_play` is registered the host-dispatch answer names it beside agents/framework-runner.md (8.2) |
| decision view | closed | 405 slices 4b and 12 | `gate_click`, contract v2 |
| intelligence research | pointer_chat_tool | PH (H14) | on a chat process: research_run (plan, approval card, quick run, filing). Elsewhere unchanged |
| view_compile | pointer_chat_tool | PH | `dashboard` and `graph` name the app tools. `deck`, `insights`, `diagrams`: blocker `no_compiler_in_code` (V:485); the note stays, because no place has that compiler |
| orchestration act, act-chain, act-swarm | recipe | PH (strings), P4 | the recommendation stays; the answer names `framework_play` for the first framework |
| room_content generate-personas, invoke-persona, analyze-perspectives | terminal_only | none | `agent_fanout` for the deep review (persona-analyst); the fast look is what the chat has (T:1302-1304) |
| methodology scientific-roadmap | terminal_only | none | `node_script_with_approvals`: the plan is built by scripts/scientific-roadmap.cjs (commands/scientific-roadmap.md:107) with staged approvals; the status half works here (T:794-822). Listed for the scoping of plan 404.1 |
| intelligence eureka-portfolio | terminal_only | none | `python_engine` for a new run; the stored run is shown here |
| research_run | terminal_only for the deep run | none | `agent_fanout` (research.cjs:359); quick runs work here |
| 23 Eureka engine tools | terminal_only | none | `python_engine` and `local_install`. One rule with 405-DESIGN.md 3.8: a chat process refuses an engine start with `local_session_required`. The message names research_run perspectives |

Count: server_path 1, closed 3, pointer_chat_tool 2, recipe 3, terminal_only 29. Sum 38.

All 103 rows: pointer_chat_tool 22, recipe 29, closed 4, server_path 1, terminal_only 45, owner 2.

### 6.4 Rows with no gap that still carry a line

- The 3 card-free room_content writes and identity_write: class FULL, outcome `closed` in PG (3.3).
- The 4 FULL rows with `needs: bash` (6.1).
- The 6 write tools with the host gate: class FULL with the field `write_gate: host` (5.7; research 11.3).
- Brain shim (6 rows): NOT-APPLICABLE; it stays out of the chat (405-DESIGN.md 3.6).
- theo-context (16 rows): class FULL with reach UNVERIFIED; `input_kind` and `takes_free_text` per row (5.8).
- MCP prompts (9 rows) (ZO-m5): analyze-room, grade-venture, run-methodology, suggest-next, reason-section, bind-room, status, act, file-meeting. Class: UNVERIFIED until spike leg SP6e shows whether the chat lists them. Outcome `full` for the 8 that only build a prompt; `closed` in 405.1 for file-meeting.

### 6.5 Commands with no MCP route (48 command files)

PROVEN: commands/ holds 113 files. `ALL_TOOL_COMMANDS` holds 66 names; 64 command files are in it. Of the 49 others, eureka-portfolio is a member of the `intelligence` enum (T:1691). So 48 command files have no route by their name: the 47 of the coordinator list plus `organize`, which was removed from the room_content enum (comment at T:354-362). The kind and the machinery of each row were read from the frontmatter and by grep only (evidence mark D); the handler bodies were not read.

| Kind | Command | Another MCP tool does the job | Outcome | Reason or blocker |
|---|---|---|---|---|
| methodology | futures (Futures Wheel, F.2) | none | recipe, through a new route on `methodology` | own text; the HSI bridge scan and Bash are the part that does not run here (`python_engine`) |
| methodology | mullins (Mullins Model) | none | recipe, through a new route on `methodology` | no script, no agent found |
| methodology | value-proposition (PWS Value Proposition) | none | recipe, through a new route on `methodology` | no script, no agent found |
| methodology | diffusion (Adoption-Capacity Theory) | research_run for the governed research part | recipe, through a new route on `analysis` | scripts/research-planner.cjs is the terminal research part |
| methodology | discover (Jobs to Be Done) | none | recipe, through a new route on `methodology` | a web search step is optional (`network_fetch`) |
| methodology | trending-to-absurd | none | recipe for the walk, through a new route on `analysis` | `agent_fanout` for the cell fan-out (lib/core/bono/cell-fanout.cjs) |
| methodology | explore-opportunity | chain_resolve, chain_run | recipe (a chain), through P4 | the chain executor needs host dispatch |
| methodology | bono (Six Thinking Hats debate) | room_content analyze-perspectives (fast look) | terminal_only | `agent_fanout`, `network_fetch` |
| methodology | grade-grant | none | owner (O-P3) | `agent_fanout` (reviewer panel) |
| room operation | eureka | intelligence eureka-run, research_run perspective eureka | pointer_chat_tool | engine enable: `python_engine`, `local_install` |
| room operation | funding | room_content list-funding, create-funding, update-funding-stage | pointer_chat_tool | routed under other names |
| room operation | ignite | room_list, room_create, room_startup | pointer_chat_tool | the excavate lane: `agent_fanout` |
| room operation | intel-pipeline | research_run | pointer_chat_tool | the terminal pass uses bash scripts |
| room operation | memory | context_assemble, memory_event | pointer_chat_tool | the operate verbs: scripts/memory-command.cjs |
| room operation | memory-cortex-reach | context_assemble (cortex leg) | pointer_chat_tool | none |
| room operation | mos | suggest_next | pointer_chat_tool | the governed selection path |
| room operation | mos-reason | room_graph reasoning-generate, reasoning-get, reasoning-verify | pointer_chat_tool | the 5-agent generation: `agent_fanout` |
| room operation | rs-experts | rs_experts_find | pointer_chat_tool | none |
| room operation | rs-thesis | rs_thesis_read | pointer_chat_tool | none |
| room operation | rs-explain | room_graph graph-query, graph_query, graph_reason | pointer_chat_tool | none |
| room operation | show | room-dashboard, room-wiki | pointer_chat_tool | the share lanes: `external_push` |
| room operation | qualify-opportunity | none | new_route on `room_content` (enum 15 to 16; the plan states each pin) | lib/core/eureka/qualify-opportunity.cjs runs in process; its F.1 moment needs the decision card (405 slice 12). Scoped in plan 404.1 |
| room operation | session-report | none needed | no_route_needed | prompt only (`allowed-tools: []`); it runs as a skill where skills load (UNVERIFIED in the chat, spike SP1) |
| room operation | auto-explore | none | terminal_only | `bash_script` (a detached drain) and `agent_fanout` |
| room operation | deck | none | terminal_only | `node_script_with_approvals` (scripts/generate-deck.cjs) |
| room operation | diagnostics | room_state analyze (part) | terminal_only | `node_script_with_approvals`; the command is being renamed |
| room operation | explain-decision | none | terminal_only | `hook_state`: it reads the turn trace that hooks write |
| room operation | jtbd | none | terminal_only | `hook_state`: the JTBD signal is read by hooks that do not run in the chat |
| room operation | rs-fetch | research_run perspective rs (recall only) | terminal_only | `network_fetch` and scripts/rs-discovery-engine.cjs |
| room operation | skill | none | terminal_only | `local_install`: it writes a SKILL.md file for the local plugin |
| room operation | vault | none | terminal_only | `agent_fanout` and scripts; it writes outside the room |
| developer or maintenance | agentshield, brain-derive, correct-reference-now, dial-memory-refresh, doctor, dogfood-flush, feynman-timeline-refresh, ingest-methodology, new-surface, operator, splash, stance (12) | none needed | not_for_chat | each maintains the local install, the local room memory files, or a state that only hooks read. doctor is named in the 405 refusal texts as a Claude Code command |
| expired | heal, hmi-status, mva-brief, mva-report, organize (5) | their redirects | removed_by_401 | 401-CONTEXT.md O5 LOCKED; visualize is the sixth and has a route |

Counts by kind: methodology 9, room operation 22, developer or maintenance 12, expired 5. Sum 48.
Counts by outcome: recipe 7, pointer_chat_tool 12, new_route 1, no_route_needed 1, terminal_only 9, owner 1, not_for_chat 12, removed_by_401 5. Sum 48.

A methodology with no route cannot hand its text to the chat through a tool. The `methodology` or `analysis` reference answer is the carrier of own text (8.2). So the 6 recipe rows above that are not chains get a new route: enum member on an existing router tool, no new tool. Pins that move, stated for the plan: `METHODOLOGY_COMMANDS` 15 to 19 (futures, mullins, value-proposition, discover), `ANALYSIS_COMMANDS` 13 to 15 (diffusion, trending-to-absurd), `ALL_TOOL_COMMANDS` 66 to 72 with tests/test-205-surface-fence.cjs:139-140, the 2 schemas in the 3 fixtures and test-270 bytes. The tool count stays 76.

### 6.6 The parity data file and its test (G4)

data/mcp-parity.json, schema_version 1. One row per: registered tool (76), router command (105), Brain shim tool (6), theo-context tool (16), MCP App view that is not a tool (2: the decision view and the rooms view), MCP prompt (9), and command file with no route (48). Sum of rows that are new against the inventory: 9 + 48.

Row fields: `id`, `group`, `class` (FULL, PARTIAL, REFERENCE-ONLY, NOT-APPLICABLE, UNVERIFIED), `outcome` (6.1), `reason` (a sentence), `blocker` (closed list, required for `terminal_only`), `slice`, `cut`, `points_to` (tool names, required for `pointer_chat_tool`), `terminal_command`, `needs`, `write_gate`, `evidence` (H or D), and for a methodology row `runs_without_theo` (8.1) and `other_blocker`. Theo rows also hold `input_kind` and `takes_free_text`.

A second map, `commands`, holds one entry per file of commands/: the command name to the list of row ids that serve it (for example `causal` to the 3 causal rows, `rooms` to the 6 rooms rows), or to its own no-route row.

tests/test-405-parity-inventory.cjs fails when:
1. a name that the stub server records from `registerRouterTools` and `registerAppViews` (the method of R-1.1) has no row;
2. a member of one of the 9 router enums has no row, or a row names a command that is in no enum;
3. a file of commands/ has no entry in `commands`, or an entry names a file that does not exist;
4. a prompt registered by lib/mcp/prompts.cjs has no row;
5. an `outcome`, `class` or `blocker` is outside its closed list; a `terminal_only` row has no blocker; a `reason` is empty;
6. a `points_to` name is not a registered tool; a `terminal_command` has no file in commands/;
7. a methodology row has no `runs_without_theo` value from `yes`, `no`, `pending examination`;
8. a row with the class REFERENCE-ONLY has the outcome `full`.

## 7. Placement by cut

### 7.1 Slices and cuts

| Slice | Cut | Reason | Cost |
|---|---|---|---|
| PG write guard | Cut 2, in lane L6 wave W2, right after 405 slice 2 | Cut 2 is the cut that turns the registered-rooms rule on everywhere. With these branches open the rule is false on the day it ships (OR-11 "every place") | 1 slice; 1 new file; 3 changed files |
| PH honesty, pointers, parity file | Cut 2, wave W2, after PG | Cut 2 is the first cut that puts these tools in the chat. A false statement must not ship there (OR-30: a skill that states work it did not do is a defect) | 1 slice; 3 new files; 8 changed files |
| 405.1 meeting flow | OWNER item O-P5. Recommended: its own phase, built in lane L6 right after slice 12 (wave W4b); it ships in Cut 2 when M14 and M15 pass before the Cut 2 gate, else in Cut 3; it never blocks Cut 2 | It needs the click-proof card (slice 4b) and contract v2 (slice 12), which exist only late in the foundation, plus SP6, SP11 and SP12 | 1 phase of 2 plans; 5 new files; about 12 changed files; 2 live legs |
| P4 play line | Same rule as 405.1: built right after 405 slice 13; it rides along and never blocks a cut | It needs `framework_play` (slice 13) and nothing from Phase 404 (404 r2 has no S4). OR-30 makes it the step that lets a method run from its own text | 1 slice; 1 new file; 3 changed files |
| 2 pilot recipe rows (challenge-assumptions, root-cause) with Theo steps | Cut 4, 404 S5 and 405 slice 11 | the Phase 404 path | none here; the parity rows flip in the same commit |
| 27 other recipe rows of 6.2 and 6.3, 7 recipe rows of 6.5, the new routes of 6.5, qualify-opportunity | plan 404.1, after Cut 4 | 404-DESIGN.md section 10: the rollout is a separate plan with its own gates. From P4 on, each of these already runs from its own text where nothing else blocks it, so no row waits without a working answer | set in plan 404.1 |
| P5 meeting archive in CJS | none | only if O-P4 = yes | not counted |
| P3 (r1) | deleted | chain_run already runs the snapshot script (F14) | 0 |

Cost per cut: Cut 2 gains 2 slices, 4 new files and about 9 changed files (tool-router.cjs and run-all-405.sh count once). The ride-along items add 1 phase and 1 slice to the lane, not to the Cut 2 gate. Cut 4 gains no parity slice.

### 7.2 Does the evidence support the meeting flow in Cut 2?

Partly, so the choice goes to the owner (O-P5).
- For Cut 2: every code dependency of 405.1 is a Cut 2 slice (2, 3, 4, 4b, 12). Before the Phase 402 flip the server is `alwaysLoad: true` (.mcp.json:3-7), so the chat can find `meeting` in Cut 2 without a hot-list change. The owner named file-meeting first.
- Against a hard Cut 2 gate: 405.1 adds 2 live legs and 3 spike verdicts (SP6, SP11, SP12) to a cut whose gate already waits for the owner at the computer. If SP6 = B, the chat part cannot ship and Cut 2 would wait for a new owner ruling.
The recommended rule gives the owner the early date when the legs pass and keeps Cut 2 safe when they do not.

### 7.3 Order rules

- Lane L6 order with the parity slices: W1 (1, 2a); W2 (2, PG, PH, 3); W3 (4, 4b, 5a, 10); W4 (12, 13, 14); W4b (405.1 after 12; P4 after 13); W5 (9).
- One file, one editor at a time: PG, PH, 405.1 and P4 all edit lib/mcp/tool-router.cjs; they run in that order in the lane of slice 2.
- Phase 402 (F17): `meeting`, `methodology`, `analysis`, `intelligence` and `export` are not on the hot list of 23 tools. After the 402 flip a host that defers shows only their names. Dependency rule: the 402 flip does not merge before one of these holds: `meeting` and `methodology` are on the hot list with an owner line (402-DESIGN.md:506), or spike SP9 shows that the chat finds a deferred router tool from "file this meeting". This is a contract note to 402; this design moves no 402 pin.
- Selection (OR-30): Larry selects a skill through suggest_next, the decide step and chain_resolve. PH pointers and the P4 line name a tool for a skill that was already selected. No slice here adds a selector, a ranking or a routing table. The parity file is documentation and test data; no runtime code reads it to select a skill (the help answer lists rows; it does not rank them).

### 7.4 Contract notes for 405-DESIGN.md and the slice 0 plan (this agent edits neither)

1. Section 3.5 minter list: add the caller lib/mcp/meeting-flow.cjs of `mintApprovalGate` (one AC4.1 row).
2. Section 7 wire list: `meeting` gains optional inputs and a new description in 405.1; methodology and orchestration descriptions change in PH.
3. Section 3.2: the wrapper passes `write_path_disabled` through, but `resolveMcpWriteRoom` holds no such refusal (grep of lib/mcp/session-room.cjs: 0 matches of `write_path`). The host gate is in the tool handlers. AC2.4 ("write_path_disabled first") should be read again by the slice 2 planner.
4. Section 6: add the verdict legs SP11 (client name) and SP12 (argument size) of 5.7.
5. Slice 10: class `play_method` and `play_sort` in data/theo-tool-classes.json.
6. Slice 3: `fileArtifactThroughDoor` is the place of `write_keys` and the read-back when 405.1 lands after slice 3; if slice 3 lands first, 405.1 moves that code into the door with no behaviour change.

## 8. OR-30: run from own text, say so

### 8.1 The column `runs_without_theo`

Every methodology row of the parity file holds `runs_without_theo`: `yes` when the command file holds method text that is complete enough to run alone, `no` when it does not. The value comes from the command examination (command-exam/EXAM-BATCH-*.md, written by other agents; the folder did not exist when this file was written). This agent read no command body for this purpose, so every methodology row starts as `pending examination`. The parity test accepts the 3 values; a row may not be marked `recipe` in a cut plan while its value is `pending examination` or `no`.

### 8.2 What changes: a pointer is weaker for a methodology

Before OR-30 a methodology with no Theo steps had no chat run. Under OR-30 it runs from its own text with the label. The pieces exist in the 405 foundation: `framework_play` accepts `source: 'plugin_reference'` at birth (405-DESIGN.md 3.12.3), and the card then shows a source line. The reference answer of the `methodology`, `analysis` and `intelligence` routers is the own text (`buildContext`, T:825-836).

Slice P4 (replaces P4 of r1): on a process where `framework_play` is registered,
- the "not run here" line of 4.2 gains a second sentence: "To run it here, play these steps with framework_play and source plugin_reference.";
- the host-dispatch answer of chain_run and framework_run and the act answers name `framework_play` beside agents/framework-runner.md.
On a process without the tool the answers are unchanged. Acceptance: P4.1 on a chat fixture with the tool, the 3 router answers, chain_run, framework_run and act hold the sentence; P4.2 on a fixture without the tool they do not; P4.3 the sentence is one constant; P4.4 no answer names a selector or ranks methods (7.3). Create: tests/test-405-play-line.cjs. Modify: lib/mcp/tool-router.cjs, lib/mcp/tools/chain.cjs, lib/mcp/tools/sensors.cjs.

The label: OR-30 asks for one fixed sentence used by every renderer. Two wordings exist now: 405-DESIGN.md 3.12.3 ("Steps relayed by the assistant from the MindrianOS reference") and 404-DESIGN.md 3.4 R1 ("From the plugin reference, not Theo."). This design names no third wording. P4 prints the sentence that the 405 and 404 contract fixes; the choice of the one sentence is a contract note to both designs.

### 8.3 Re-check of each methodology row that was a pointer or "after Cut 4"

"None found" means: no agent, script or engine was found in the frontmatter and by grep (evidence D). The examination can change it.

| Row | Blocker other than Theo | Outcome after OR-30 |
|---|---|---|
| lean-canvas, beautiful-question, validate, score-innovation, explore-domains, analyze-needs, user-needs | none found | recipe from own text with P4; Theo steps with plan 404.1 |
| build-knowledge | none for the walk; it writes typed claims, which claim_write does here | the same |
| diagnose | none found (lib/core/issue-tree.cjs runs in process) | the same |
| structure-argument | scripts/pyramid-seed-run.cjs for the seed run only | the same; the seed run is named as a terminal part |
| map-unknowns | scripts/research-planner.cjs; the chat twin is research_run | the same |
| challenge-assumptions, root-cause | the lens engine and the research planner in the terminal body; 404 rewrites both as thin recipes | recipe from own text with P4; Theo steps in Cut 4 (pilots) |
| analyze-systems, analyze-timing, systems-thinking, macro-trends, explore-trends, explore-futures, scenario-plan | none found (a sensor or a lib call in process for 2 of them) | recipe from own text with P4; Theo steps with plan 404.1 |
| causal-extract, causal-trace, causal-predict | the graph write through scripts/causal-to-graph.cjs | recipe for the walk after H10; the graph write stays a terminal part |
| build-thesis, compare-ventures, leadership | none found | recipe from own text with P4 |
| act, act-chain, act-swarm | execution needs host dispatch; with `framework_play` the chat plays each framework | recipe with P4 |
| find-analogies | `agent_fanout` and `network_fetch` for the outside search | stays pointer_chat_tool for the recall; the walk of the method itself is examined (pending) |
| find-bottlenecks | `python_engine` | stays pointer_chat_tool |
| think-hats, hat-briefing | `agent_fanout` (hat agents) | stays terminal_only. A one-reader hat run (the pattern of 5.6) is possible but is not designed here; Phase 400.2.1 owns the hat cards |
| dominant-designs | `agent_fanout`, `network_fetch` | stays terminal_only |
| scientific-roadmap | `node_script_with_approvals` | stays terminal_only; status works here |
| grade, deep-grade, grade-grant | `agent_fanout`, calibration | owner (O-P3) |
| no-route: mullins, value-proposition, discover, futures (walk), diffusion (walk), trending-to-absurd (walk) | none found for the walk; the text has no carrier in the chat | recipe from own text after the new route of 6.5 (plan 404.1, first batch: no Theo dependency) |
| no-route: explore-opportunity | host dispatch | recipe with P4 through chain_resolve |
| no-route: bono | `agent_fanout`, `network_fetch` | stays terminal_only |

Result: 29 rows of 6.2 and 6.3 and 7 rows of 6.5 are `recipe`. With P4 (after 405 slice 13) every one of the 29 has a working chat run from its own text where the examination says `yes`; none waits for Cut 4 or for Theo. Rows that keep a pointer or `terminal_only` each name a blocker that is not Theo.

### 8.4 Documents and tests that pin the old refusal rule (input for a named slice; none is edited here)

The named slice is "404-L run and label", a request to Phase 404 (its recipe fallback is where the rule changes). The list comes from a grep for `honest refusal` and `keyless` on 2026-11-27; the slice confirms each file before any edit.

Canon and project documents:
- .claude/includes/decisions.md rows 1, 5 and 8 (:5, :9, :12; "a keyless session gets an honest refusal", "Honest refusal everywhere").
- CLAUDE.md :25 and :92.
- docs/AMENDMENT-2026-08-DECISIONS-1-AND-8.md; docs/AMENDMENT-2026-08-27-DECISIONS-1-AND-5-MOAT-SHIFT.md; docs/SUPERSESSION-CONTRACT.md; docs/CLAUDE-SURFACE-MODEL.md; docs/IDEA-DOCUMENT.md; docs/MWP-SPECIFICATION.md; docs/install/BRAIN-SETUP.md.
- skills/brain-connector/SKILL.md; skills/larry-personality/SKILL.md; skills/scout/SKILL.md; commands/scout.md.
- 404-DESIGN.md: R1 (:189), the scenario `theo_unreachable` (:303), AC9 (:375), owner item O4 (:427).

Code that words a refusal: lib/core/refusal-messaging.cjs; lib/core/chain-step-dispatcher.cjs; scripts/scientific-roadmap.cjs.

Tests whose name or text pins a refusal (candidates; many of the 40 grep hits use `keyless` for other cases): tests/test-257-shim-honest-refusal.cjs, tests/test-250-refusal-shapes.cjs, tests/test-250-amendment-unit.cjs, tests/test-257-refusal-egress-kind.cjs, tests/test-259-refusal-rate-limited.cjs, tests/test-364-refusal-e2e.cjs, tests/test-364-refusal-not-scored.cjs, tests/test-357-labeler-refusal.cjs, tests/test-363-corpus-honesty.cjs, tests/269-doctrine-reconcile.test.cjs, tests/test-267-mcpv2-brain-shim.cjs.

What stays under OR-30 and must not be weakened by that slice: no silent imitation (the label is mandatory), Part 8 refusals (`egress_blocked`), and the PWS source rule.

## 9. The E2E plan edit (a named step of slice PH; this agent does not edit the plan)

Step PH-9: the main session, or the executor of PH, applies these exact rows to 401-405-E2E-PLAN.md.

1. Front matter, `inputs`: replace "405-CONTEXT.md (OR-1 to OR-22, PA-1, PA-2)" with "405-CONTEXT.md (OR-1 to OR-30, PA-1, PA-2), 405-MCP-PARITY-DESIGN.md".

2. Table "What done means", replace the Desktop chat row with:
`| Desktop chat user | one-click install, safe room tools with receipts, click-proof decisions, Theo cards, the three components (decision, framework player, next move), then /mos recipes as cards; no tool answer states work that did not happen; a method that has its own text runs here and says where its steps come from; a meeting is filed with one click and a receipt |`
and add one row:
`| Every user | every MCP tool, router command and command file has one row in data/mcp-parity.json with an outcome and a reason, and a test fails when one has no row |`

3. Table "Stages", row F, add at the end of the Work cell: "; the router write guard (PG) and the honesty and pointer slice with the parity file (PH); ride-along, never a gate: the meeting flow (Phase 405.1) and the play line (P4)".

4. Table "Version cuts":
- Cut 2, Ships cell, add: "; no router write outside registered rooms; no tool answer that states work that did not happen; the parity file. Ships here when its live legs pass before the gate: filing a meeting from the chat (405.1) and methods that run from their own text (P4)".
- Cut 3, Ships cell, add: "; 405.1 and P4 if they did not ship in Cut 2".
- Cut 4, Gate cell, add: "; data/mcp-parity.json holds no row with the outcome `closed` or `server_path` that is not built".

5. Table "Lanes", row L6, replace the wave list with: "(W1) slice 1, slice 2a; (W2) slice 2, then PG, then PH, slice 3; (W3) slice 4 and 4b, slice 5a, slice 10; (W4) slices 12 to 14; (W4b) Phase 405.1 after slice 12 and P4 after slice 13; (W5) slice 9".
Row L8, add: "; after Cut 4: plan 404.1 (the recipe rollout, the new routes for the methods with no MCP route)".

6. Table "New understandings", add:
`| U13 | The MCP tools themselves are in scope (OR-26): 65 router commands return text only, 38 tools do part of the job, and 48 command files have no MCP route. Some router writes skipped the registered-rooms rule and some answers stated work that did not happen. | Two slices join the 405 foundation (PG, PH). Filing a meeting in the chat is Phase 405.1. The inventory is a data file with a test. |`
`| U14 | Run and label (OR-30): a method runs from its own text when Theo has no steps or is not reachable, and says so in one fixed line. | The play line (P4) follows 405 slice 13. Phase 404 gets the slice "404-L run and label" with the list of documents and tests that pin the old refusal rule. Selection stays on suggest_next, decide and the resolver. |`

7. If O-P5 is answered "Cut 2 waits for the meeting flow": in step 4 move 405.1 from the "when its live legs pass" sentence into the Cut 2 Gate cell as "M14 and M15 of Phase 405.1 pass".

## 10. Owner items (recommendation first)

O-P5 (new). Recommendation: build the meeting flow right after the decision card; ship it in Cut 2 if its live test passes in time, else in Cut 3; Cut 2 never waits for it.
- Picture: filing a meeting needs the card that proves a click. That card is built late in the foundation.
- Question: must Cut 2 wait until meeting filing works in the chat, or may Cut 2 ship without it if the test is late?
- Why it matters: waiting ties the whole foundation release to 3 more test results at the computer.

O-P1. Recommendation: yes.
- Picture: in the terminal five readers each read the whole meeting. In the chat there is one reader.
- Question: may the chat read the meeting five times with the one reader and say "One reader did the five lenses" on the card and the receipt?
- Why it matters: it is the whole chat path for filing a meeting.

O-P2. Recommendation: keep it like the terminal. A yes saves every claim as "proposed"; ticks only choose which notes are filed; the card says so.
- Picture: the person unticks a note on the card.
- Question: is the claim behind an unticked note still saved as "proposed"?
- Why it matters: with "saved" a room looks the same from both places.

O-P3. Recommendation: keep grading in the terminal for now; the chat says so in one line.
- Picture: grading uses helper graders and calibrated teaching data.
- Question: should the chat get a one-reader grade?
- Why it matters: a weak grade can mislead more than no grade.

O-P4. Recommendation: not in the first cut; decide after the first chat filings.
- Picture: the terminal also builds speaker folders and a meeting archive with shell scripts.
- Question: should those parts be rewritten so the chat builds them too?
- Why it matters: without them a chat filing has the claims, the notes and the summary, and no speaker folders and no stored transcript.

## 11. Minors

| Id | Outcome |
|---|---|
| ZO-m1 | FIXED: the pointer outcome is split (6.1) |
| ZO-m2 | FIXED: rooms-close is a pointer to room_bind; scientific-roadmap names its blocker (6.2, 6.3) |
| ZO-m3 | no change needed (the reviewer agrees with the pointer for these rows) |
| ZO-m4 | FIXED: criterion H14 |
| ZO-m5 | FIXED: 9 prompt rows; the file-meeting prompt changes in 405.1 |
| ZO-m6, CD-MI1 | FIXED: lines re-read; research 11.1 |
| DS-m1 | NOT TAKEN: one file, one lane (4.5) |
| DS-m2 | FIXED: every weak reason is a blocker from the closed list |
| DS-m3 | FIXED: export snapshot is a pointer to chain_run; no second dispatcher caller |
| DS-m4 | FIXED: the resolved date is on the card |
| DS-m5 | FIXED: the meeting id comes from the date and the title; no run id |
| DS-m6 | FIXED: the 30-minute rule is stated (5.3) |
| DS-m7 | FIXED as a decision (F.8); the pins are UNVERIFIED until the plan (5.9) |
| CD-MI2 | FIXED in research 11.1 |
| CD-MI3 | FIXED: H6 |
| CD-MI4 | FIXED: section check before the card (5.3 step 4) |
| CD-MI5 | FIXED: the input `relates_to` |
| CD-MI6 | FIXED: the order is stated (5.5 step 4) |
| CD-MI7 | FIXED: H11 |
| DS status PARTIAL (the 15-row class check was not done) | OPEN: the D rows of R-3 and all 48 rows of 6.5 are still classed from the registration and the frontmatter; point 5 of section 12 |

## 12. For one narrow re-review

Read: this file; 405-MCP-PARITY-GOLDFISH-REPORT-R1.md; section 11 of 405-MCP-PARITY-RESEARCH.md; 405-DESIGN.md 3.5 and 3.12.3; 405-CONTEXT.md OR-27 and OR-30.

Sections and points:
1. Section 3 (PG): is the list of router writes complete (read every `case` of the 9 handlers)? Is "skip the note and say so" right for kind K, or must the call refuse?
2. Section 5.1: is the reading of OR-27 sound (the filing basket is on the decision card, no pick inside the method)?
3. Sections 5.4 and 5.5: the claim key, the same-session limit, `fileArtifactThroughDoor` with `reasoningNode: false`, and filing inside `resolve`.
4. Sections 5.7 and 5.8: the host gate on the meeting flow and the forbidden tool list; is the live leg M15 a real check?
5. Sections 6.5 and 8.3: 15 rows at random from the 48 and from the recipe rows: read the command body and check the kind, the blocker and the outcome.
6. Section 7 and section 9: the cut placement, the ride-along rule, and the exact plan rows.
7. Section 3.3: do the 3 card-free saves pass OR-4 as "ordinary", or do they need a card?
