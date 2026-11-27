---
phase: 402
kind: design (EGM elephant, r2, resolve step after Goldfish round 1)
date: 2026-11-27
status: DESIGN r2. Goldfish round 1 resolved (402-GOLDFISH-REPORT-R1.md). One narrow re-review next (section 14). No code is written.
supersedes: 402-DESIGN-r1.md (kept unchanged beside this file)
inputs: 402-CONTEXT.md (locked rulings, with the owner card of 2026-11-27), 402-RESEARCH.md (facts; section 13 is new in r2), the four 402-GOLDFISH-R1-*.md reports, 401-405-PROGRAM.md, 405-DESIGN.md r5.1 (3.12.3, 3.13, 6, 7, 10, 11), 405-CONTEXT.md
marks: "PROVEN, CITED, GUESS, UNVERIFIED, ASSUMED as in 402-RESEARCH.md. A section number such as R2 points to 402-RESEARCH.md section 2. An id such as X-B1 points to 402-GOLDFISH-REPORT-R1.md."
---

# Phase 402 DESIGN r2: lighter runtime

## Resolution table (Goldfish round 1)

Outcomes: FIXED = changed in this file. CONTESTED = the finding does not hold; the evidence is a file and a line. OWNER = a real owner decision; see section 12.

| Id | Source ids | Severity | Outcome | Where fixed |
|---|---|---|---|---|
| X-B1 | DES-B1, CD-M1 | Blocker | OWNER (pins FIXED; list size goes to owner item O-5) | G3, 3.2, 3.5, 6, slice 3 AC3.8, 10 |
| X-B2 | CD-B1, IR-B1 | Blocker | FIXED | 7.2, slice 2 |
| X-B3 | IR-B2, CD-M3, DES-m4 | Blocker | FIXED | 7.1 (rules K4-R1 to K4-R6), slice 1 |
| X-M1 | CD-M2 | Major | FIXED | 7.1 (test table), slice 1 gates |
| X-M2 | CD-M4, IR-M1 | Major | FIXED | 7.1 (K4-R5 measure step), AC1.5 |
| X-M3 | CD-M5, IR-m2, ZO-m1 | Major | FIXED | 4.4, slice 4 AC4.1 |
| X-M4 | DES-M1, IR-M6, CD-N4 | Major | FIXED | 7.3 (Group C entry gate and merge rules) |
| X-M5 | DES-M2 | Major | CONTESTED (one text fix applied) | 4.1 |
| X-M6 | DES-M3 | Major | FIXED | 4.2, 4.5 (L5-3), AC5.5 |
| X-M7 | DES-M4, DES-m7, CD-N3 | Major | FIXED | 3.3, AC3.9, AC4.5 |
| X-M8 | IR-M2 | Major | FIXED | 7.1 (K4-R6), AC1.6 |
| X-M9 | IR-M3 | Major | FIXED | slice table "Depends on" |
| X-M10 | IR-M4 | Major | FIXED | 5.3 (one row per slice) |
| X-M11 | IR-M5, DES-m5 | Major | FIXED | slice 7 AC7.1, AC7.4 |
| X-M12 | IR-M7 | Major | FIXED | 7.3 (census table, relative values) |
| X-M13 | IR-M8, ZO-m3 | Major | FIXED (AC9.3 moved out of slice 9) | 7.3, candidate C-4 |
| X-M14 | IR-M9, ZO-M2 | Major | FIXED (slice 11 deferred behind a measured saving; selection rule written) | slice 11, 8.1 |
| X-M15 | ZO-M1 | Major | FIXED (Group C is a later plan wave with a gain threshold; not cut) | 7.3, 8 |
| X-M16 | ZO-M3 | Major | FIXED (slice 6 folded into slices 3 and 5) | 6, slices 3 and 5 |

Minor findings: 28 source ids, each listed in 402-GOLDFISH-REPORT-R1.md with its outcome. 8 are merged into a Major above. Of the other 20, 18 are fixed in this file and 2 are not done, with the reason (ZO-m2, ZO-m6).

## 0. Plain picture

Today every session carries the full manual of all mindrian-os tools (76 on a desktop surface at commit 142dec60a). Most tools are not used in most sessions. The host can keep a tool as a name only and fetch its manual when the model asks for it. Phase 402 marks the few tools that Larry needs in every session as "always on the desk" and lets the rest stay "on the shelf". Nothing is removed. The shelf is one search away.

The second half is about hooks. A hook is a small program that the host starts at a fixed moment. Phase 402 stops one hook from ending a turn by mistake, checks that the start-of-session text has its hard limit (it does already), makes each hook answer in one clean form, and later, only when a measure shows a real gain, starts fewer programs for each moment.

## 1. Goals

| Id | Goal | Measure |
|---|---|---|
| G1 | In local Claude Code (CLI and local Desktop Code tab) only the hot tools of mindrian-os load up front. | A host transcript shows the hot tools up front and the other mindrian-os names in the deferred list. Size at commit 142dec60a: 31,383 B up front in place of 86,250 B of description plus schema (R2). Saving: about 13.7k tokens with the 23 hot tools (R2 "Deferred 53" row; R13 item 18). |
| G2 | The hot list is made by a written rule, lives in one module and is checked by a test. | tests/test-402-hot-list.cjs |
| G3 | Phase 402 adds no tool and removes no tool. The tool names and counts are the values measured when Group B starts (76 desktop and 73 CLI at 142dec60a; 79 and 76 after 405 slices 13 and 4b, CITED 405-DESIGN.md 3.12.3), with a 402 delta of 0. | test-270, test-384-s7, the wire snapshot and the 367 census pass with the counts of their own last owner, unchanged by 402. |
| G4 | The Desktop chat gets the same marks on the wire. What the chat does with them is recorded by spike SP9 (405 slice 0), and each SP9 verdict has a written branch. | section 5 |
| G5 | The card-fire block no longer ends the turn (K4). The Stop wait fits its row (400.3-09). | tests/test-402-card-fire-envelope.cjs (Group A) |
| G6 | The session-start context cannot pass 10,000 characters (F2). Met by quick 261013-k1u (commit e3afaaca0); 402 adds a check only. | tests/test-k1u-session-start-envelope.cjs plus AC2.1 to AC2.3 |
| G7 | Every non-prompt hook prints one JSON object or plain text only (K3). | tests/test-402-hook-stdout-shape.cjs |
| G8 | Fewer processes per Write, per turn end and per session start, with the same outputs, only where the base census shows a wall-time gain above the threshold of 7.3. | the base census; parity tests |
| G9 | The doctor shows the eager size and warns when it passes the hot-list budget, and the capability-ledger organ warns below the host floor. | tests/test-402-doctor-eager.cjs |
| G10 | Process skills that no navigator asks for by name stop taking listing space, only after a measured listing saving. | slice 11 (deferred) |

## 2. Non-goals

1. No tool is added, removed, renamed or merged. No description or schema text changes (Phase 401 owns `$schema` and description trims).
2. No conditional registration of Eureka tools (owner item 2, LOCKED 2026-11-27: listed and deferred).
3. No change to the served instructions (405 contract 1).
4. No change to the mindrian-brain entry of `.mcp.json`. It keeps `alwaysLoad: true` (R3; tests/test-127-00-shim-handshake.sh:102-106).
5. No UserPromptSubmit hook work. Phase 400.5 owns the 6 prompt hooks and the K3 defect site (OR-15; 400.5-CONTEXT 5e).
6. No `mcp_tool` hook and no new MCP tool for hooks. The 400.5 server tier is parked.
7. No trim of the "preloaded skills" (saves 0; 400.1 K1).
8. No change to the 367 runner, its wrapper or its census lists.
9. No move of the post-write cascade off the foreground (400.3-08, outside this phase).
10. No Jev voice run (unowned item of the program; not a 402 lever).
11. No second session-start cap. lib/core/session-context-envelope.cjs is the cap (R13 item 1).
12. No new card-fire detector. The declared-fork arm and the ASCII-box glyph backstop stay as they are (R13 items 6 and 7).

## 3. The hot list

### 3.1 The rule

A tool is hot when at least one of H1 to H4 is true. A tool that fails L1 or L2 is never hot. The owner accepted the resulting list of 23 tools on 2026-11-27 (402-CONTEXT.md, LOCKED). A change of the list size is an owner item, never a design choice.

| Id | Rule | Why | Source of truth |
|---|---|---|---|
| H1 | The served instructions name the tool. | A hookless place has only the instructions. A named tool that needs a search first breaks the first step of the loop. | lib/mcp/runtime-instructions.cjs:35-39 |
| H2 | The tool is a 405 receipt writer, or the read-back route of a receipt. | A write and its proof must not wait for a search (405 contract 2). | 405-DESIGN-r4.1.md:100; 405-RESEARCH.md section 6 |
| H3 | The tool carries a 405 chat component (decision card, framework player, next-move card). | The card is the answer to "what now"; it must be there from turn 1. | 405-DESIGN.md 3.12.3 |
| H4 | The tool is in the R3 list of 18. | Locked ruling R3. | 400.1-CONTEXT.md; 03-mos-runtime-cost.md:56 |
| L1 | The description is at most 4,096 characters. | Above it the host cuts an up-front description (R5 item 8). | measured; largest hot today 2,028 |
| L2 | The tool is not in the Eureka and RS family (`eureka_*`, `rs_*`). | 27,890 B, 2 calls in 60 days (R3, R7). | name prefix |
| H5 (new, inactive until owner item O-5) | An app-only tool (`visibility: ["app"]`, 405 slices 4b and 13: `gate_click`, `player_step`) is hot only if the slice 5 LIVE leg L5-6 shows that a view cannot call it while it is deferred. | The model never calls an app-only tool (405 SP6c); only the view does. A mark matters only if deferral blocks the view call. | 405-DESIGN.md 3.12.3, SP6b, SP6c |

Budget: the hot set is at most 36,000 B of description plus schema (measured 31,383 B plus 15 percent). The same number, divided by 4, is the eager WARN budget of the doctor (section 4.4). A new hot tool needs an owner line (O-5 pattern) and a plan line with the measured bytes.

### 3.2 The list (PROVEN bytes, R2; LOCKED by owner item 1, 2026-11-27)

| # | Tool | Rules | Desc + schema B |
|---|---|---|---|
| 1 | gate_render | H1, H3, H4 | 4,020 |
| 2 | chain_run | H1, H3 | 3,101 |
| 3 | gate_answer | H1, H2, H3, H4 | 2,344 |
| 4 | context_assemble | H1, H4 | 2,327 |
| 5 | claim_write | H2, H4 | 2,265 |
| 6 | artifact_file | H2, H4 | 1,868 |
| 7 | orchestration | H4 | 1,766 |
| 8 | room_changes | H2 | 1,314 |
| 9 | room_search | H4 | 1,227 |
| 10 | room_graph | H4 | 1,164 |
| 11 | status_read | H1, H4 | 1,140 |
| 12 | graph_write | H2 | 1,027 |
| 13 | room_list | H1, H4 | 1,026 |
| 14 | claim_read | H4 | 885 |
| 15 | suggest_next | H1, H3, H4 | 833 |
| 16 | room_state | H4 | 829 |
| 17 | stop_gate_check | H1, H4 | 745 |
| 18 | room_create | H1, H2, H4 | 722 |
| 19 | memory_event | H2 | 681 |
| 20 | room_bind | H1, H4 | 584 |
| 21 | room_startup | H1, H4 | 575 |
| 22 | chain_resolve | H1, H4 | 513 |
| 23 | room-dashboard | H1 | 427 |

23 tools, 31,383 B of description plus schema; 7,913 tokens with names by the doctor estimator (R13 item 15). On the CLI surface the list is 22 tools and 30,956 B, because room-dashboard is not registered there (R2). Deferred: 53 tools, 54,867 B (about 13.7k tokens). The 2026-11-24 study figure of 15.5k tokens was for 18 hot tools; it is not the saving of this design.

Pending tools (not in the list; owner item O-5): `framework_play` meets H3 when 405 slice 13 builds it. The two app-only tools meet H5 only on a failed L5-6 leg. Until the owner answers O-5, slice 3 lists none of the three, and the slice 3 test reports each live pending tool as "pending O-5" (not a failure).

### 3.3 Where the list lives

Interface (code detail goes to the plan, ZO-m5):
- `lib/mcp/hot-tools.cjs` (new): exports one frozen object `{schema_version: 1, rules: {H1..H5, L1, L2 as text}, budget_bytes: 36000, tools: [{name, rules: [...]}], pending: [{name, rule, waits_on: 'O-5'}]}`. It is a `.cjs` module, not a JSON data file, so the require graph, the npm pack payload and the `.mcpb` payload scan (405 AC5a.3, "every folder the server reads") include it with no extra rule (X-M7). Node caches a required module, so the HTTP flag-OFF branch, which builds one server per request (scripts/mindrian-mcp-server.cjs:278-281), reads it once per process (DES-m7, CD-N3).
- `lib/mcp/load-marks.cjs` (new): `installLoadMarks(server)` wraps `server.registerTool` once per server object. For a name in `tools` it forwards `config` with `_meta` merged so that `_meta["anthropic/alwaysLoad"] === true` and every other `_meta` key is kept. For every other name it forwards the call unchanged. It never touches the handler.
- A missing `lib/mcp/hot-tools.cjs` is a broken install, the same class as any other missing `lib/` file: the require throws and the server does not start. r1 had a silent 0-mark path; r2 removes it, because 0 marks after the flip defers every loop tool with only a stderr line (DES-M4).
- One call in `createServer`, before `registerRouterTools` (scripts/mindrian-mcp-server.cjs:256 at 142dec60a; the plan re-reads the line). The 367 wrapper (`installCatchupWrapper`) wraps the handler only. The two wrappers compose in either order (R6).
- The mark is `true` or absent. No tool gets `false`: with the server key left out, an unmarked tool is deferred by default (R5 items 1 and 4).

### 3.4 The test of the rule (tests/test-402-hot-list.cjs)

1. Each name in `tools` is a live tool on at least one surface (CLI-surface list and desktop-surface list).
2. H1: each name of the H1 set appears in the served instructions as a whole word, and no live tool name that holds `_` or `-` appears in the instructions without being in the H1 set. The 6 plain-word tool names (analysis, export, intelligence, meeting, methodology, orchestration) are skipped by the second half and listed in the test with the reason.
3. H2 and H3: the fixed sets of section 3.1 are subsets of `tools`, except the names in `pending`.
4. H4: the 18 names of R3 are in `tools`.
5. L1, L2 and the budget hold on the measured wire. No `eureka_*` or `rs_*` name is in `tools` (the family rule of section 6; was AC6.1).
6. On the wire: the set of tools with `_meta["anthropic/alwaysLoad"] === true` equals the set of `tools` that is live on that surface. No tool carries the key with another value. Every tool that had a `_meta.ui` before still has it, unchanged; this covers suggest_next after 405 slice 14 adds `_meta.ui`.
7. Pending: each live name in `pending` prints "pending O-5"; a name in `pending` that is also in `tools` fails.

### 3.5 Tool counts and the 405 tools (X-B1)

- Order (OR-9): the 405 foundation (slices 0 to 10 and 12 to 14) merges before Group B. So at Group B start the counts are the 405 AFTER values: test-270 79 (desktop), GOVERNED 70, PURE_READ 9 (CITED 405-DESIGN.md 3.12.3, AC13.5). The CLI-surface count of test-384-s7 is the value that 405 leaves; the slice 3 plan measures it at slice start (it was 73 at 142dec60a; GUESS: 76 after 405, if `framework_play` and the two app-only tools register on the CLI surface).
- Rule for every count pin in Phase 402: the plan writes the value measured at slice start, and 402 moves it by 0. A 402 slice that needs to edit a count pin is wrong.
- 405 slice 13 cannot add a row to a 402 file, because Group B (which creates `lib/mcp/hot-tools.cjs`) starts after the 405 foundation. r1 section 10 said it could; r2 removes that line. Slice 3 creates the module with `framework_play` in `pending` until O-5 is answered.

## 4. The deferral mechanism in local Claude Code (P1 CLI, P2 local Code tab)

Two changes. Both are needed. The order matters. Both are Group B (section 8); nothing in this section lands early (IR-m1).

1. The marks (slice 3). With `.mcp.json` unchanged the server-level `alwaysLoad: true` overrides the marks, so this step changes nothing a user sees (400.1 Pitfall 2).
2. The flip (slice 5). Remove the key `alwaysLoad` from the `mcpServers["mindrian-os"]` entry of `.mcp.json`. Name the key, not a line number (405 slice 10 adds the theo-context entry to the same file; DES-m3). Leave the key out. Do not write `false`: `false` defers the marked tools too (R5 item 4). The mindrian-brain entry stays.

After the flip, in a host with tool search on: the 22 or 23 hot tools load up front, the other mindrian-os tools are names in the deferred list, and the model loads one through tool search when it needs it.

Hosts where nothing changes (R5 item 7): `ENABLE_TOOL_SEARCH=false`, a model before Claude Opus 4 / Sonnet 4 / Haiku 4.5, or a denied `ToolSearch` tool. All tools load up front there, as today.

### 4.1 The declared floor

- Floor: Claude Code 2.1.287. Reason: it is the highest version the host doc names for the alwaysLoad family (2.1.285 for the per-tool `false` value, 2.1.287 for the server-level `false`). The doc gives no version for per-tool `true` (R5 item 6, UNVERIFIED). The floor is re-read from the host doc on the day slice 5 is planned (the 400.1 research is valid until 2026-12-08).
- Where it is declared: one new entry in data/capability-ledger.json (`mcp-per-tool-alwaysload-hot-list`, version 2.1.287, status active), and the existing entry `mcp-alwaysload-per-server-eager-token-trade` (:225-232) is updated to say that it now holds for mindrian-brain only.
- Owner of the floor check: the capability-ledger organ, lib/core/doctor/capability-ledger-module.cjs (IR-m3). It already reads `claude --version` (:76-87) and has the test seam `ctx.installed_version`. The mcp-surface organ does not check the floor.
- What a host below the floor gets: all mindrian-os tools deferred, the hot ones too (GUESS, from R5 items 1 and 6). Larry still works; the first tool call costs one search. The doctor warns with the update line, and nothing is added at session start (owner item 3, LOCKED 2026-11-27).
- X-M5 (CONTESTED): the finding asks to compare the floor with the `clientInfo` version that the server records. The server does not record it. lib/mcp/client-identity-log.cjs writes the client name and version to stderr only (:4, :17-23, a Part 8 note), once per connection (scripts/mindrian-mcp-server.cjs:246-247). The doctor runs as its own process (scripts/doctor.cjs) and has no channel to a live server. To store clientInfo would be new local state, which this phase does not need. Text fix applied: the WARN names what it read ("claude on PATH reports X"), so a Code tab user is not misled. The Code tab bundles 2.1.330 (CITED, 400.1-RESEARCH.md:104), above the floor; the slice 5 LIVE leg L5-4 records the Code tab version from the session transcript.

### 4.2 The cold-start window

A per-tool mark does not make startup wait for the server (R5 item 3). The server-level key did (up to 5 s). So after the flip the first prompt can, in principle, reach the model before the mindrian-os tools exist (the Phase 114 window; program island 1.3 risk 3).

- Facts: cold `tools/list` 362 ms (PROVEN, R2). The SessionStart hooks run before the first prompt; the bash hook alone takes 1.86 s (CITED). GUESS: the server is connected before a person can send the first prompt.
- The design does not rest on the GUESS. Slice 5 has LIVE leg L5-3 (DES-M3): 5 cold starts of an interactive CLI session in a pseudo terminal (for example `script -q -c claude`), with the prompt typed at once after the input line shows. The transcript of each must show the hot tools in the first request, and the executor records the time from start to the first request. `claude -p` runs once as a sixth, non-gating record, because non-interactive mode may wait for servers (UNVERIFIED) and so cannot prove the window is closed. The owner runs one cold start in the Code tab (leg L5-4).
- The mindrian-brain entry keeps its 5 s wait, which can hide the window. The leg records whether the Brain was connected first; the verdict holds only for the mindrian-os tools.
- If 1 of the 5 interactive starts fails: rollback R-A (section 5.3), and the finding goes to the owner with the numbers.
- Gain in the same change: a cloud Code session with a synced plugin no longer waits for mindrian-os on the first turn (SEED-173 item d; Claude Code 2.1.304). The Brain entry still waits.

### 4.3 What stays true for hooks, views and subagents

- The PreToolUse matcher on gate_answer (hooks/hooks.json:219) matches a tool call by name. gate_answer is hot, so the question "does a matcher fire for a deferred tool" does not arise for it.
- The 9 tools with an MCP App view: 7 are hot. room-wiki and room-graph are deferred. GUESS: a deferred tool shows its view after tool search loads it. Slice 5 leg L5-4 checks room-graph once in the Code tab.
- No command, skill or agent pre-approves a mindrian-os tool by prefixed name (R2, 0 hits). Deferral breaks no `allowed-tools` line.
- Subagents (DES-m8): slice 5 leg L5-5 runs one subagent that calls one deferred mindrian-os tool (room_artifact) and records whether it reaches it through tool search.

### 4.4 The eager budget of the doctor (X-M3)

- "Eager" means a tool whose manual loads up front: every marked mindrian-os tool, plus every tool of a server entry with a server-level `alwaysLoad: true` (today mindrian-brain).
- Today (key present): the mcp-surface organ keeps its rule unchanged: the combined estimate of both servers against `TOTAL_SURFACE_TOKEN_BUDGET = 8000` (lib/core/doctor/mcp-surface-module.cjs:89, :325-345). It WARNs today (21.6k tokens for mindrian-os alone, R2), as before.
- After the flip (key absent on mindrian-os): the organ compares the mindrian-os eager estimate (marked tools: name, description and schema, the estimator at :230-245) with `budget_bytes / 4` from lib/mcp/hot-tools.cjs (9,000 tokens). The Brain eager estimate is printed on the same line and has no WARN of its own here (the Brain entry is out of 402 scope, R3). One budget, one source: the hot-list budget. `TOTAL_SURFACE_TOKEN_BUDGET` keeps its meaning for the key-present state only, and its comment says so.
- The detail line names three numbers (mindrian-os eager, mindrian-os deferred, Brain eager). It is one line of the existing row, not a new row (ZO-m1).

### 4.5 The LIVE legs of slice 5

Each leg writes its raw record (transcript path, counts, times) into the slice 5 SUMMARY. The read method is the `api-request-shape` records of the session transcript under `~/.claude/projects/` (400.1-RESEARCH.md:45). Expected counts are the values measured at slice start (3.5), not fixed numbers.

| Leg | Who | Place | Pass condition |
|---|---|---|---|
| L5-1 | executor | CLI | one session: exactly the CLI-surface hot tools up front, every other mindrian-os name in the deferred list |
| L5-2 | executor | CLI | "run eureka_graph_backtest" reaches the tool through one search step and, on a machine with no engine, gets the engine refusal with its fix line (was AC6.3) |
| L5-3 | executor | CLI | 5 of 5 interactive cold starts show the hot tools in the first request (4.2); `claude -p` once, recorded, not gating |
| L5-4 | owner, one session | Code tab, local | the hot count of the surface that SP5a gives (5.2); room-graph renders its view after a search; the Code tab Claude Code version is recorded |
| L5-5 | executor | CLI | one subagent calls room_artifact (deferred) and reaches it |
| L5-6 | owner | Code tab and merged chat | only when 405 slices 4b or 13 are built: a card button reaches `gate_click` or `player_step` while the tool is unmarked; the result answers the conditional half of O-5 |
| L5-7 | owner | merged chat | only on verdict CH-B: "bind my room" reaches room_bind in one search step (was AC6.4) |

## 5. The Desktop chat (P4) and the spike leg (OR-16)

### 5.1 What reaches the chat

The chat reaches the room server through the `.mcpb` extension (405 3.7). There is no `.mcp.json` there. The wire marks of section 3.3 are in `tools/list` on every surface, so the chat receives the same marks. Whether the chat reads them is not written on any page (R5 item 11). The chat also has a "Tool access" mode per conversation.

Correction for 405-DESIGN.md section 6 (the probe text marks the mark name as GUESS): the mark is `_meta["anthropic/alwaysLoad"]: true` on the tools that must load up front; an unmarked tool is the deferred case. This is a note for the 405 elephant. Phase 402 edits no 405 file.

### 5.2 Spike leg SP9: the questions 402 needs (ZO-m4)

The probe text and the click steps belong to the 405 spike (405-DESIGN.md section 6, task 0.6). 402 does not keep a second copy. 402 needs these 4 answers, each with the raw record:

| Q | Question | Where | What to record |
|---|---|---|---|
| SP9-a | With half of the probe tools marked, which tools does the merged chat call without a search, in each Tool access mode? | merged chat, probe as an extension | mode shown; the model's list of callable tools; a search step before a marked call and before an unmarked call |
| SP9-b | Does the local Code tab honour the mark when the server entry has no `alwaysLoad` key, and the control with `alwaysLoad: true`? | Code tab, local session. Load the probe through a project `.mcp.json` in a temp project folder, not `--plugin-dir` (the Code tab may not take CLI flags; DES-m1) | count of probe tools up front and probe names in `deferred_tools_delta`, from the `api-request-shape` records of the session transcript under `~/.claude/projects/` (IR-m8; the method of 400.1-RESEARCH.md:45) |
| SP9-c | The same as SP9-b in the terminal CLI. The executor runs it; no owner needed. | CLI | the same counts |
| SP9-d | Does a skill with `disable-model-invocation: true` show in the chat skill list, and does the chat run it from a plain request? | merged chat | yes or no for each; feeds slice 11 |

Expected in SP9-b and SP9-c (host doc): the marked half up front, the unmarked half deferred. SP9-a and SP9-d have no expected value.

The probe and the slice 5 legs derive the expected Code tab counts from the 405 SP5a verdict (DES-m2): if the Code tab reports surface `cli` (lib/mcp/surface-detect.cjs:65-69, `CLAUDE_CODE_ENTRYPOINT=cli`), the expected counts are the CLI-surface counts; else the desktop-surface counts.

### 5.3 Verdict branches, one line per slice (X-M10)

| Verdict | Meaning | Slice 3 | Slice 4 | Slice 5 | Slice 7 | Slice 11 |
|---|---|---|---|---|---|---|
| CC-A (SP9-b and SP9-c) | Claude Code honours the mark. | ships | ships | ships as designed | ships (no SP9 link) | stays deferred (8.1) |
| CC-B | Claude Code ignores the mark (all deferred with the key left out). | ships (marks are harmless) | ships; the after-flip rule of 4.4 is not reached | not built; `.mcp.json` keeps the key; NEEDS_HUMAN with the counts | ships | stays deferred |
| CC-C | The mark works in one of CLI and Code tab only. | ships | ships | not built; NEEDS_HUMAN (one `.mcp.json` serves both places; no per-place switch on purpose) | ships | stays deferred |
| CH-A (SP9-a) | The chat honours the mark. | no change | no change | no extra leg | no change | no change |
| CH-B | The chat defers every extension tool. | no change | no change | add leg L5-7: in the merged chat, "bind my room" reaches room_bind in one search step (was AC6.4) | no change | no change |
| CH-C | The chat loads every extension tool up front. | no change | no change | record it in docs/CLAUDE-SURFACE-MODEL.md through the 405 phase; no saving in the chat; the Eureka family then costs the chat about 7k tokens (owner item 2 is LOCKED: listed and deferred; no further lever in 402) | no change | no change |
| CH-D | The Tool access mode decides, not the mark. | no change | no change | record the best mode; the 405 install text names it in one line | no change | no change |

Rollback R-A (any time after the flip): put `"alwaysLoad": true` back on the mindrian-os entry. The marks stay and do nothing. tests/test-114-mcp-alwaysload.sh gets one named constant for the expected state in slice 5 (AC5.2; today the check is inline at :19, CD-N2), so the rollback is a 2-line commit with its reason.

## 6. Eureka tools on enable (program C4; owner item 2 LOCKED 2026-11-27)

The ROADMAP words are "Eureka tools on enable". The owner accepted the reading "listed and deferred" on 2026-11-27. Conditional registration would break three pins on a machine with no engine (test-270 count, test-384-s7 count, the third census check, R4) and would make the tool list differ from machine to machine, which the 405 contract forbids for a marked process (405 3.13).

Design: the family is always registered and never hot (rule L2). In a host that defers, a family tool costs its name only: 742 B for 27 names (R7). A tool that needs the engine already refuses with the fix line when the engine is absent (R7).

- Pins: the count pins keep the values of section 3.5 (measured at slice start); the 402 delta is 0 (PA-2 met with a move of 0).
- One Eureka rule with 405 (program C4): 402 adds no enable check of its own. On a marked extension process the 405 refusal `local_session_required` (405 3.8) is the rule.
- Slice 6 of r1 is removed (X-M16). Its parts move: the family rule is check 5 of section 3.4 (slice 3); the "count unchanged" assert is AC3.8 plus one assert block in tests/run-all-402.sh; the LIVE call "run eureka_graph_backtest" is leg L5-2 of slice 5; the CH-B check is leg L5-7 of slice 5. The code gives no reason against the fold: r1 slice 6 changed no file (r1 section 9 has no slice 6 row).

## 7. Hook work and its owners (program C16, C17)

| Defect or work | File | Owner | Phase 402 part |
|---|---|---|---|
| K3: JSON line plus plain line on UserPromptSubmit | scripts/intent-classifier.cjs:3812-3833 | 400.5 (Path H dispatcher prints one envelope) | none in the file. Slice 7 adds the shape test for every event; its UserPromptSubmit leg turns on when the 400.5 dispatcher is on main. |
| The 6 UserPromptSubmit rows | hooks/hooks.json:342-392 | 400.5 | none |
| K4: `continue: false` in the block | scripts/check-card-fire.cjs:867-877 | 402 (OR-15) | slice 1 (Group A plan, run by another session) |
| Stop gate wait above its row (400.3-09) | scripts/check-card-fire.cjs:958-977; hooks/hooks.json:160-162 | 402 (folded in by OR-15) | slice 1 |
| F2: session-start cap | lib/core/session-context-envelope.cjs (already built) | 402 (OR-15) | slice 2: check only |
| Consolidation of SessionStart, Stop, PostToolUse | hooks/hooks.json, scripts | 402 (400.5-CONTEXT section 6) | Group C, a later plan wave (7.3) |
| The post-write cascade off the foreground (400.3-08) | scripts/post-write | nobody in this program | none; Group C must not move the cascade |
| The Part 8 guard hook shape (parent plus `--inner`) | scripts/part8-egress-guard-hook.cjs | 400.3-05a (done) | never merged into a dispatcher |

### 7.1 K4 rules (slice 1, Group A)

A small-fix plan for slices 1 and 2 exists on another branch, and another session executes it. This section states the rules that ANY correct fix meets. The slice 1 test and the Group A review use these rules; a fix that meets them is accepted even if its text differs from this section.

- K4-R1 (envelope). The intercept route of `buildEnforcementEnvelope` (scripts/check-card-fire.cjs:867-877 at c857ee3d0) returns `decision: 'block'` and a `reason`, and has no `continue` key and no `stopReason` key. The degrade route and the pass route keep `continue: true` (:859-866, :878-879). Reason: `continue: false` makes the host stop entirely, so 88 of 99 blocks gave no card (400.1 K4, PROVEN).
- K4-R2 (the `reason` string, CR-06). The host shows `reason` to the person ("Stop hook error: <reason>", :862-865; tests/test-ga4-card-fire-interceptor.cjs:196-199) and to the model ("Stop hook feedback: <reason>", 400.1 K4 host record). So `reason` must be: (a) one fixed string constant in the file, never built from the transcript, the verdict or the slug; (b) at most 80 characters; (c) plain words a person can read, with no tool name, no file path, no `_`, no internal slug, no word in capitals only, and no promise of a result the hook cannot make; (d) a statement of the next step that the model can act on. The present value "rendering your choices as a selectable card" meets (a) to (d) and may stay. The test asserts (a) to (c) by rule, not by exact string.
- K4-R3 (`systemMessage` on the block route). Either absent, or one fixed constant string (today "Re-rendering your choices as a selectable card...", :874). Both forms meet K4. r2 recommends absent, because the line promised a card that did not come (Part 12); with K4-R1 the model now continues, so the present string is no longer a broken promise. The Group A plan chooses; the test asserts only "absent, or equal to the one constant".
- K4-R4 (signals; reuse, no new detector; X-B3).
  - `stop_hook_active: true` on stdin: the hook never blocks. It prints `{continue: true, suppressOutput: true}`, exits 0 and writes one line to the local intercept log. Today no code reads the field (only the comment at :27).
  - The side file (lib/core/card-fire-sidechannel.cjs, `readReachedGates` :363, `TURN_FRESH_MS` :92) stays the first signal (OR-21). Freshness stays the existing rule: `sidechannelReachIsFresh` (scripts/check-card-fire.cjs:1533-1543) compares the most recent mint with `TURN_FRESH_MS` (2 min), and `gateIsFresh` (:1591-1617) uses it. Slice 1 adds no turn key. It adds one only if the K4-R6 replay shows a stale record that the existing rule lets block; then the turn key is the uuid of the last user record in the transcript (Stop stdin gives only `session_id`, `transcript_path`, `stop_hook_active`, :26-27), and the plan states it.
  - The declared-fork arm (lib/core/fork-declaration.cjs; `Your call: ` prefix :54, at least 3 labels :59; used at scripts/check-card-fire.cjs:578-605) stays as it is. r1 AC1.4 described this existing arm; it is not new work.
  - The ASCII-box glyph backstop (:42-44) is KEPT, unchanged. The file says it stays secondary permanently, as the only detector when the side-file writer fails (:55-58). r1 "blocks only on a literal fork line" is withdrawn. So tests/test-238-card-fire-corpus.cjs and tests/test-209-backstop-tuning.cjs do not move (R13 item 9).
- K4-R5 (the lock wait, 400.3-09; X-M2). Today `RETRY_LOCK_MAX_ATTEMPTS = 300` x 20 ms, about 6 s, under a 5 s row (:976-977; hooks/hooks.json:160-162). The comment names a 600 s budget (:958-967). The rule: the worst-case wait plus the hook's other work stays under the 5 s row, with at least 1 s margin. No attempt count is fixed before it is measured. Measure step (in the Group A plan, before the value is written): run tests/test-238-retry-counter-fence.cjs 20 times at each candidate count (start with 75, then 100, then 150) and record, per run, the exact final count (the test asserts exactly 200, :205-211) and the fence-exhaustion count. Choose the lowest count that gives 20 of 20 exact runs and a worst-case wait of at most 4,000 ms. If no count meets both, keep 300, cut the other work of the hook instead, and return NEEDS_HUMAN with the table. Do not edit test-238. The comment at :958-975 is corrected to name the 5 s row and the measured table.
- K4-R6 (replay of the local intercept log; X-M8). Who: the Group A executor, on the owner machine. What: the 7 records dated 2026-11-19 to 2026-11-20 of ~/.mindrian/card-fire-intercepts.log (the log now has 12 lines, R13 item 20; the 5 later lines are not in this set). Redaction before commit: a fixture keeps only `ts`, the reason slug, `ran_entries`, `gate_signature` (a hash), the length of `matched_glyph_span` and a session hash; the assistant text tail is replaced by a synthetic text of the same class (prose fork, open question, no fork), written by the executor; no navigator text is committed. Expected verdicts are written in the fixture file before the fix runs: 1 block for the record classed "real prose fork" in 400.1 K4 (the "send now ... or re-cut" record, named in the fixture by its `ts`), and 6 passes. If the existing signals cannot give the block for the real fork without a new detector, that record is expected to pass, the fixture says why, and the plan records it as a miss (no new detector in slice 1, non-goal 12).

Tests that move in slice 1 (X-M1, CD-M2), with the new expected assert. Each change follows the K4-R1 contract change and does not weaken a guard:

| Test | Line | Today | After |
|---|---|---|---|
| tests/test-ga4-card-fire-interceptor.cjs | :186-187 | `decision === 'block' && continue === false` | `decision === 'block' && !('continue' in env)` |
| same | :188-189, :207-208 | non-empty `systemMessage` | K4-R3: absent, or equal to the one constant |
| same | :209-210 | `reason` is calm and not the slug | unchanged; add the K4-R2 (b) and (c) checks |
| tests/test-ga4-card-fire-e2e-179.cjs | :121, :537, :576 | `continue === false` | no `continue` key |
| same | :132-133 | non-empty `systemMessage` | K4-R3 |
| tests/test-359-declared-arm.cjs | :543 | `envelope.continue === false` | no `continue` key |
| tests/test-238-retry-counter-fence.cjs | :205-211 | exact 200 | unchanged; it is the K4-R5 gate |

The Group A plan greps all tests for `continue === false`, `continue, false` and `systemMessage` beside a card-fire envelope at slice start, and adds any other hit to this table.

Measure after: the Jev profile `card_fire_replay` (scripts/jev-devtime-client.cjs:481), default off, exit 77 with no key. The 30-day transcript count is taken again one cut later and after the 404 pilots (program C29).

### 7.2 F2 (slice 2, Group A): check of the existing module (X-B2)

F2 is built. Quick 261013-k1u (commit e3afaaca0, an ancestor of HEAD, PROVEN) added lib/core/session-context-envelope.cjs: `CLAUDE_CODE_INLINE_LIMIT = 10000` (:48), `DEFAULT_BUDGET_CHARS = 9000` (:50), `BLOCK_POLICY` with a rank and a kind per block (:68-94), and `assembleContext` (:284-368). scripts/session-start calls it (:1872); its bash fallback cuts at 8,500 characters (:1917-1922). tests/test-k1u-session-start-envelope.cjs asserts the 9,000 pin (:339-344) and at most 9,000 characters on 6 runs (:346-351).

r1 named blocks that do not exist ("binding", "PENDING TENSION") and a drop order that the code does not use. r2 adopts the code as the rule:

- Kept in full (kind `required`): identity, room-identity, room-flag, room-state (head only), readiness, sealed-rooms, doctrine.
- Dropped or cut first (kind `optional`), highest rank first: unmarked 80, update-notice 75, integrations 71, ctx-budget 70, learnings 65, user-context 60, room-state-body 55, recent-sessions 50, proactive 45, nudges 40, scratchpad 32, returning-user 31, opp-bank 30, mode-behavior 25, room-memory 22, other-rooms 21, room-focus 20, cold-start 12 (`BLOCK_POLICY`, :68-94).
- When every optional block is gone and the text is still over: `assembleContext` step 8 cuts the joined required blocks at a line end and names "the end of the required blocks" in the Pointers block (:344-357).
- The "shortened" signal is the Pointers block (it lists each cut block), not a new line.

Slice 2 work: one test file only; no change to scripts/session-start or the module.

- AC2.1 on the large-room fixture (tests/fixtures/large-room/build-fixture.cjs) the `additionalContext` of session-start is at most 9,000 characters (test-k1u does not use this fixture, PROVEN by grep).
- AC2.2 the sessionstart-coordinator output is at most its own `BUDGET_CHARS = 2000` (scripts/sessionstart-coordinator.cjs:50, through lib/sessionstart/budget-compressor.cjs) on the same fixture. r1 said "its own 10,000 cap"; that was wrong (CD-N1).
- AC2.3 the 367 spawn line at scripts/session-start:135 is present (grep).
- Guard: tests/test-k1u-session-start-envelope.cjs passes unchanged.
- F2 and the 405 slice 2 line for an unregistered cwd room (405 AC2.8) both add to session start. The k1u test and AC2.1 are the shared guard; 405 must fit under them.

### 7.3 Group C: hook consolidation, a later plan wave (X-M15, X-M4, X-M12, X-M13)

The CONTEXT keeps consolidation in 402 (400.5-CONTEXT section 6). r2 does not cut it. It moves slices 8, 9 and 10 to a later plan wave with an entry gate, so it cannot hold the close of Groups A and B open.

Entry gate (all must hold before the Group C plan is written):
1. 400.5 plan 02 is on origin/main (`git merge-base --is-ancestor <its commit> origin/main`).
2. The Group C plan names each 400.5 dispatcher function it calls, with file and line, read on that day. 402 writes no second dispatcher (Part 7).
3. The base census (C-1) is measured on the tree at that day.
4. Gain threshold: an event is merged only if the base census shows that a merge can save at least 100 ms of p95 wall time per event (20 runs on the fixture room). 100 ms is ASSUMED (a design value: about the cost of 2 Node cold starts on the owner machine, not measured); the Group C plan states the measured cost of 1 Node start and may raise the threshold, never lower it without an owner line. An event below the threshold is not merged, and the reason is recorded.

Rules for a merged row (each event):
- Timeout of the merged row = the largest timeout of its members today (PostToolUse Write: 5 s; Stop: 5 s; SessionStart: 40 s; hooks/hooks.json:41-107, :150-170, :252-317). The sum of the member checks' deadlines is at most that timeout minus 1 s.
- A synchronous check (for example one that opens `node:sqlite`) cannot be stopped by an in-process deadline. A check whose p95 in the base census is above its deadline stays in its own row.
- Merge of outputs: Stop: the first `decision: 'block'` wins with its `reason`; the dispatcher adds no `continue` key (K4-R1); `stop_hook_active` is passed to each check. PostToolUse and SessionStart: one `hookSpecificOutput.additionalContext`, the members' texts joined in today's order, at most 9,000 characters in total (one cap assert per event; DES-m6).
- Fixed points: hooks/hooks.json matcher rows 208 and 332, the two `onFailure: block` guards, the bash post-write row, on-stop as its own row, ambient-stop async, the 367 spawns at scripts/session-start:135 and scripts/on-stop:56.

Candidate merges and census values. "Now" is the live census at c857ee3d0 (run here, R13 item 17). The Group C plan writes the values measured on its own base, and the after values relative to that base:

| Candidate | Members | Rows now, that event | After (relative) |
|---|---|---|---|
| C-2 PostToolUse Write | frontmatter-schema-validator, async-artifact-auto-commit, memory-completion-detector, auto-explore-fingerprint, gsd-artifact-graph-hook, memory-artifact-graph-hook | `PostToolUse:Write` 7, PostToolUse 9 | Write base minus 5; PostToolUse base minus 5 |
| C-3 Stop | gsd-graph-derive-sweep, check-card-fire, check-voice-style | Stop 5 | Stop base minus 2 |
| C-5 SessionStart | sessionstart-coordinator, sessionstart-reference-now-seed, check-pending-breakthrough, check-pending-ambiguous, gsd-graph-derive-drain, agentshield-sessionstart-scan | SessionStart 9 | SessionStart base minus 5 |
| total | | 41 | base minus 12 if all three pass the threshold |

tests/test-389-hook-unwire.cjs (BEFORE :16-22, expected :91-96), tests/test-385-hook-unwire.cjs and tests/test-261029-qef-hook-timeouts.cjs (one row per command, for example :120-128) move by these relative counts, with the reason in the test header.

C-4 (moved out of r1 AC9.3; optional, its own measured saving): inside scripts/on-stop the per-section recompile calls (each `timeout 0.4 node recompile-room-references.cjs <section>`, :420) and the two memory-lifecycle calls (subcommands `stop` :343 and `read-voice-tail` :352) could become fewer processes. These are different subcommands and a one-section CLI; a new argv form needs its own design. C-4 is not a host-row merge. It is built only with a measured saving and a new CLI shape written in its plan.

Parity per merge: for each of 12 fixtures the merged output equals the merge of the solo outputs. Each check that throws or times out is logged once and does not stop the others. tests/test-369-hook-require-graph.cjs, tests/test-198-adapter-budget.test.cjs, lib/memory/sessionstart-coordinator.test.cjs, tests/test-3551-tri-polar.cjs and the 400.3 hook budget tests pass unchanged.

## 8. Slices in build order

Group A runs now on branch work/402-cardfire-startcap through its own small-fix plan (OR-15), executed by another session; it merges after the beta.95 cut. Group B starts after the 405 foundation is merged, the SP9 verdict exists and the floors are re-read (OR-9; ROADMAP.md:4460), on branch work/402-lighter-runtime-b cut from origin/main on that day (IR-m5). Group C is a later plan wave (7.3) on its own branch. Slice 11 is deferred (8.1).

Common gates for every code slice: the slice's own test; `bash tests/run-all-402.sh` (new runner; one copy per branch, its own() list names only the tests of slices on that branch, and it holds the "402 count delta 0" assert block); `node tests/test-270-tool-schema-budget.cjs`; `node scripts/build-connector-registry.cjs --check`; `node scripts/check-shape-declaration.cjs`; `node scripts/run-harness.cjs --check`; `node scripts/doctor.cjs --acceptance`. A new test that writes to a room uses the 405 register helper once 405 slice 2 is on main (program C18).

| # | Slice | Group | Depends on | Acceptance criteria | Extra gates |
|---|---|---|---|---|---|
| 1 | K4 card-fire envelope, `stop_hook_active`, 400.3-09 wait | A | none | AC1.1 K4-R1 holds on every intercept fixture. AC1.2 K4-R2 (a) to (c) and K4-R3 hold. AC1.3 with `stop_hook_active: true` on stdin the output is `{continue: true, suppressOutput: true}` and exit 0 for every fixture. AC1.4 the existing signals of K4-R4 give the same verdicts as before on the existing card-fire fixtures (the declared arm, the glyph backstop, the freshness rule are unchanged). AC1.5 K4-R5: the measured table is in the plan SUMMARY; with the retry-store lock held by another process the hook exits within the chosen worst case plus 500 ms (20 runs); test-238-retry-counter-fence passes 20 of 20 runs unchanged. AC1.6 K4-R6: the 7 redacted fixtures give the verdicts written in the fixture file before the fix. | the 7.1 test table; tests/test-261029-qef-hook-timeouts.cjs unchanged; tests/test-238-card-fire-corpus.cjs and tests/test-209-backstop-tuning.cjs unchanged |
| 2 | F2 check of session-context-envelope.cjs | A | none | AC2.1 to AC2.3 of 7.2 | tests/test-k1u-session-start-envelope.cjs unchanged |
| 3 | Hot-list module, load marks on the wire, rule test (with the r1 slice 6 checks) | B | 367-12 on origin/main (same server file); every 400.5 commit that touches scripts/mindrian-mcp-server.cjs is on origin/main (`git log origin/main..<400.5 branch> -- scripts/mindrian-mcp-server.cjs` is empty; IR-m6); owner items 1 and 2 (LOCKED 2026-11-27); O-5 answered or `pending` used | AC3.1 to AC3.7 = the 7 checks of 3.4. AC3.8 test-270, test-384-s7 (golden not rewritten), the wire snapshot test and the 367 census pass with no edit; the counts are the values measured at slice start and 402 moves them by 0 (3.5). AC3.9 the module loads through `require`; the npm pack file list holds lib/mcp/hot-tools.cjs (`npm pack --dry-run`). AC3.10 with `.mcp.json` unchanged, tests/test-114-mcp-alwaysload.sh passes unchanged. | tests/test-gpt-plugin-ui.cjs, tests/test-larry-theo-face-apps.cjs |
| 4 | Doctor eager WARN, host floor, ledger | B | 3; owner item 3 (LOCKED 2026-11-27) | AC4.1 the mcp-surface organ follows 4.4: key present, today's rule; key absent, the mindrian-os eager estimate against `budget_bytes / 4`, with the three numbers on one detail line. AC4.2 the capability-ledger organ, with the seam `ctx.installed_version` below 2.1.287, returns WARN with the update line and names what it read; at or above the floor it adds nothing. AC4.3 data/capability-ledger.json holds the new entry and the corrected old entry; the ledger freshness check passes. AC4.4 the organ never returns `ok` for a server that lists 0 tools (existing rule kept). AC4.5 with no server-level key on mindrian-os and 0 marks on the wire, the mcp-surface organ returns `error` (X-M7); `doctor --acceptance` fails on it. | tests/test-265-mcp-surface-organ.cjs |
| 5 | The flip: no server key on mindrian-os; test-114 rewritten; LIVE proof (with the r1 slice 6 LIVE legs) | B | 3, 4; SP9 verdict CC-A; floors re-read; owner item 1 (LOCKED 2026-11-27) | AC5.1 `mcpServers["mindrian-os"]` has no `alwaysLoad` key; mindrian-brain keeps `true`. AC5.2 tests/test-114-mcp-alwaysload.sh has one named constant for the expected state and asserts: no key on mindrian-os, `command: node` kept, the wire carries the hot marks (it calls the slice 3 measure); the sub-test name AC-114-03 is kept and its text says "hot tools from turn 1". AC5.3 tests/test-127-00-shim-handshake.sh test 5 passes unchanged. AC5.4 the LIVE legs L5-1 to L5-6 (and L5-7 on CH-B) pass, each with its transcript record. AC5.5 = L5-3. AC5.6 the mos-desktop copy and the foreign bundles: tests/test-234-dist-bundle.cjs passes; the Desktop copy `.mcp.json` equals the source. AC5.7 CHANGELOG line and the capability-radar note state the trade in plain words. | rollback R-A written in the plan |
| 7 | K3 hook stdout shape test | B (may start as soon as Group A is on main; no SP9 link) | 1, 2 | AC7.1 tests/test-402-hook-stdout-shape.cjs runs every command of hooks/hooks.json except the UserPromptSubmit group, in a sandbox: mkdtemp HOME and MINDRIAN_HOME, a temp git repo as the project, `CLAUDE_PLUGIN_ROOT` at the repo, no network (proxy env set to an unused local port), a 10 s timeout per hook; on fixtures bound room, unbound, no room. It asserts: stdout is empty, or one JSON object with only whitespace around it, or text that does not start with `{`. Skip list, each with its reason in the test: sessionstart-npm-reconcile (runs npm, 150 s row), sessionstart-post-update-preflight (update path), async-artifact-auto-commit only when the temp repo cannot be made, post-compact (needs a compaction transcript; run with a fixture transcript if one exists). AC7.2 the test reads the hook list from hooks.json at run time, so a new hook is covered with no edit. AC7.3 the UserPromptSubmit leg runs when the 400.5 dispatcher file exists and is the only UserPromptSubmit node hook besides the invariant tier; before that it prints SKIP with the reason "owned by 400.5". AC7.4 a defect that the test finds is recorded in the plan SUMMARY with the hook name; the fix goes to a new plan with its own file list (no fix inside slice 7). The defect's assert is marked expected-fail with the plan id, never removed. | none |
| 8, 9, 10 | Consolidation candidates C-2, C-3, C-5 (and the optional C-4) | C (later wave) | the entry gate of 7.3; 7; 1 (for C-3); 2 (for C-5) | the rules of 7.3 per merged event: timeout, merge rule, cap assert, parity on 12 fixtures, census moves relative to base, p95 wall time per event lower by at least the threshold and not higher for any event | as 7.3 |
| 11 | Opt-in process skills | deferred (8.1) | 401 F1 on main; SP9-d recorded; a measured listing saving; owner item 4 (LOCKED 2026-11-27: narrow) | AC11.1 the flagged list is the output of the selection rule of 8.1, printed by a script. AC11.2 `disable-model-invocation: true` sits before any comment line in each flagged file (the F1 test passes). AC11.3 the 8 skills that set `false` on purpose are not changed: brain-derive, dial-memory-refresh, dogfood-flush, feynman-timeline-refresh, jtbd, memory, operator, session-report (PROVEN by grep, R13 item 19). AC11.4 the mirror builder check passes. | scripts/build-skill-mirrors.cjs check; data/harness-manifest.json if a digested file changes |

Slice count: 9 (2 in Group A, 4 in Group B, 3 candidates in Group C, 1 deferred). Slice number 6 is void (folded, X-M16).

Order rule (IR-m9): Groups A and B close the phase scope for tokens and card blocks. Group C and slice 11 can land after them, in any order, each behind its own gate.

### 8.1 Slice 11: deferred behind a measured saving (X-M14)

Measured saving in the owner host: about 0 (R10, CITED: the listing already shows names only). The 13.4 KB figure for a clean host is ASSUMED. A risk: in the chat a hidden skill may not be found from plain words (SP9-d).

Start condition: SP9-d is recorded, and a clean-host listing measure (a fresh HOME with only this plugin, the skill listing read from the session transcript) shows a saving. The plan records the measured bytes before any flag.

Selection rule (a script can run it; owner item 4 narrow): a skill is flagged only if all hold: (1) it has no `kind: methodology`; (2) no file under commands/ has the same name (no command mirror); (3) no file under commands/, agents/ or pipelines/ names it in the text; (4) it does not set `disable-model-invocation: false`; (5) on a SP9-d result of "a hidden skill is not run from a plain request in the chat", it is not user-facing in the chat (its SKILL.md description has no person-facing job sentence; a list kept in the plan with one reason each).

## 9. File table

| File | Slice | Change |
|---|---|---|
| scripts/check-card-fire.cjs | 1 | envelope, `stop_hook_active`, wait constant and comment |
| tests/test-402-card-fire-envelope.cjs (new), tests/fixtures/402-card-fire/ (new, redacted) | 1 | AC1.1 to AC1.6 |
| the tests of the 7.1 table | 1 | the asserts named there |
| tests/test-402-session-start-cap.cjs (new) | 2 | AC2.1 to AC2.3 |
| lib/mcp/hot-tools.cjs (new) | 3 | the list, the pending list and the rule text |
| lib/mcp/load-marks.cjs (new) | 3 | `installLoadMarks` |
| scripts/mindrian-mcp-server.cjs | 3 | one call in `createServer` before `registerRouterTools` |
| tests/test-402-hot-list.cjs (new) | 3 | section 3.4 |
| lib/core/doctor/mcp-surface-module.cjs | 4 | the 4.4 rule; AC4.5 |
| lib/core/doctor/capability-ledger-module.cjs | 4 | the floor WARN |
| data/capability-ledger.json | 4 | 1 new entry, 1 corrected entry |
| tests/test-402-doctor-eager.cjs (new) | 4 | AC4.1 to AC4.5 |
| .mcp.json | 5 | remove the `alwaysLoad` key of `mcpServers["mindrian-os"]` |
| tests/test-114-mcp-alwaysload.sh | 5 | one constant; rewritten assert |
| CHANGELOG.md, references/capability-radar/capabilities-index.md | 5 | the trade in plain words |
| tests/test-402-hook-stdout-shape.cjs (new) | 7 | AC7.1 to AC7.4 |
| tests/run-all-402.sh (new, one per branch) | all | the runner |
| Group C and slice 11 files | 8 to 11 | named by their own plans (7.3, 8.1) |

Files that Phase 402 does not edit: lib/mcp/runtime-instructions.cjs; any file under lib/mcp/tools/; lib/mcp/tool-router.cjs; lib/core/session-context-envelope.cjs; scripts/session-start; tests/test-k1u-session-start-envelope.cjs; tests/test-270-tool-schema-budget.cjs; tests/fixtures/384-s7-tools-list-golden.json; tests/fixtures/267/; lib/mcp/graph-catchup-spawn.cjs and the 367 tests; scripts/intent-classifier.cjs; the UserPromptSubmit rows; scripts/release.sh; scripts/verify-release; any 405 planning file.

## 10. Interaction with other phases

### 405 (Desktop chat and Code tab)

- 405 gives 402: the SP9 answers (slice 0), the place model (3.0), the SP5a verdict (expected Code tab counts), the marker `MINDRIAN_LAUNCHER`, the refusal `local_session_required`.
- 402 gives 405 (contracts of 402-CONTEXT): (1) instructions untouched. (2) All named tools, the 6 writers, room_changes and the component tools that exist at Group B start are hot (3.2); `framework_play` and the app-only tools wait on O-5 (405 R27 is open until then). (3) The tool list is constant (section 6). (4) Rows 208 and 332 untouched. (5) Only the `alwaysLoad` key of the mindrian-os entry of `.mcp.json` changes; the theo-context entry is not touched.
- Shared file scripts/mindrian-mcp-server.cjs: 405 slices 1 and 5a, 367-12, 400.5 and 402 slice 3 edit it. 402 adds one call line. Order: after 367-12 and after the 405 foundation.
- New tools of 405: they exist before Group B starts. Slice 3 lists them in `pending` until O-5 is answered; the slice 3 test then passes with no 405 edit. 405 slice 14 adds `_meta.ui` to suggest_next; `installLoadMarks` merges, so both keys stay (check 6 of 3.4).
- The `.mcpb` payload holds lib/mcp/hot-tools.cjs through the require graph (3.3). The doctor rule AC4.5 runs in `doctor --acceptance`, a release gate. Note for the 405 planner: the `verify-release --mcpb` scan of 405 AC5a.3 may add the same check; 402 does not edit scripts/verify-release.
- Session-start budget: 405 AC2.8 adds one line; the k1u test and AC2.1 are the guard.

### 400.5 (prompt hooks)

- 400.5 owns UserPromptSubmit and K3's site. 402 slice 7 tests the shape for all events and turns its prompt leg on when the dispatcher exists.
- Group C reuses the 400.5 dispatcher core, after the entry gate of 7.3.
- If the 400.5 server tier returns later (one `mcp_tool` hook, one new tool): the count moves by 1 in that phase, the tool is not hot, and program UNVERIFIED item 6 (can an `mcp_tool` hook call a deferred tool) is answered there.

### 367 (graph writes itself)

- No 367 file changes. The census passes unchanged. The two wrappers on `registerTool` compose (R6).
- The spawn lines at scripts/session-start:135 and scripts/on-stop:56 are fixed points (AC2.3 and Group C).
- No 402 build on the server file before 367-11 and 367-12 are on origin/main (PA-1).

### 401 (hygiene)

- 401 owns `$schema` and description trims. They lower the eager bytes further; the slice 3 budget test reads live bytes, so a 401 trim needs no 402 edit.
- 401 F1 must be on main before slice 11.
- The 401 description cap and 402 slice 11 both touch chat discovery (program C22). Slice 11 is deferred and narrow for that reason.

### 400.3 and 404

- 400.3-09 is slice 1 (K4-R5). 400.3-08 is not in 402.
- 404 rewrites command prose; the card-fire text backstop is measured again after the 404 pilots (program C29). 404 adds no tool to the hot list unless it meets H1 to H3 and the owner accepts it.

## 11. Risks (in order)

1. The host does not honour the mark as the doc says (CC-B, CC-C). Cost: no saving. Guard: slice 3 is harmless alone; the flip waits for SP9; rollback R-A.
2. The cold-start window reopens (4.2). Guard: L5-3 with interactive starts; rollback R-A.
3. A deferred router tool (methodology, analysis, meeting) is not found from a natural request in the chat. Guard: L5-7 for the loop tools; UNVERIFIED for the routers. A fix (for example `methodology` hot) is an owner item at that time.
4. The hot list grows without control. Guard: the 36,000 B budget, one module, and an owner line per added tool.
5. O-5 stays open when Group B starts. Effect: the 405 components that are not hot need one search in a deferring host. Guard: `pending` in the module and the test; 405 R27 stays open.
6. The Group A fix picks a lock count that passes once and flakes later. Guard: K4-R5 measures 20 runs per count; test-238 is not edited.
7. Group C never passes its gain threshold. Effect: no consolidation; 402 closes without it, with the census as the record. Guard: 7.3 entry gate.
8. The 30-day card-fire count cannot be compared at once. Guard: the K4-R6 replay now; the transcript count one cut later.
9. The floor is a GUESS for per-tool `true` (R5 item 6). Guard: re-read on the plan day; SP9-c on the oldest Claude Code the executor can install.
10. The research is valid until 2026-12-08. Group B is built after that date. Guard: slice 5 depends on "floors re-read".

## 12. Owner items

Items 1 to 4 were answered on the card of 2026-11-27 and are LOCKED in 402-CONTEXT.md: (1) hot list of 23 tools, accepted; (2) Eureka tools listed and deferred, accepted; (3) a host below the floor gets a doctor warning only, accepted; (4) opt-in process skills narrow, accepted.

Open item (one plain question, recommendation first):

O-5. Recommendation: add `framework_play` to the hot list (24 tools), and keep the two app-only tools (`gate_click`, `player_step`) off the list unless the slice 5 LIVE leg L5-6 shows that a card button cannot reach them while they are on the shelf; in that case add them too (26 tools).
- Picture: Phase 405 builds 3 more tools after you ruled on 23. One is the framework player that Larry opens from turn 1, so it belongs on the desk like the other card tools. The other two are buttons inside cards; Larry never picks them up, only the card does. They need the desk only if the card cannot reach the shelf.
- Question: may the hot list grow to 24 now, and to 26 only if the live test shows the card buttons fail from the shelf?
- Why it matters: your ruling fixes the list at 23, so the design may not add a tool by itself. Cost: `framework_play` adds its manual bytes (measured when 405 builds it); the hot budget (36,000 B) leaves 4,617 B of room at 142dec60a.

## 13. Record for the phase SUMMARY (EGM cost check)

Elephant r1: 1 agent run plus 1 fetch agent run; 3 files written. Goldfish round 1: 4 reviewer runs (design, codebase details, implementation readiness, zoom-out), 4 Blockers and 21 Majors in source ids, merged to 3 Blockers and 16 Majors. Resolve step: 1 agent run; 17 FIXED, 1 CONTESTED, 1 OWNER (merged ids); minors 18 fixed, 2 not done; no test suite run; files written: 402-DESIGN.md (r2), 402-DESIGN-r1.md (copy), 402-GOLDFISH-REPORT-R1.md, 402-RESEARCH.md (section 13 added), 402-CONTEXT.md (owner card recorded).

## 14. For the narrow re-review

Re-review only these sections: the resolution table, 3.1 (H5), 3.2 and 3.5 (counts and pending tools), 4.4 (eager budget), 5.3, 7.1 (K4-R1 to K4-R6 and the test table), 7.2, 7.3, the slice table rows 1 to 5 and 7, 8.1, and 12 (O-5). Reading list: this file; 402-GOLDFISH-REPORT-R1.md; 402-RESEARCH.md section 13; scripts/check-card-fire.cjs:20-80, :570-610, :850-990, :1520-1620; lib/core/session-context-envelope.cjs:40-100, :280-370; lib/core/doctor/mcp-surface-module.cjs:85-99, :225-350; 405-DESIGN.md 3.12.3.
