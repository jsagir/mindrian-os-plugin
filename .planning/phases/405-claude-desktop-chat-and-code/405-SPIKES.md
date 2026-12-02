---
phase: 405
slice: 0
status: open
date: 2026-11-27
design: "405-DESIGN.md r5.5 sections 6 and 6a; 405-PERSONA-DESIGN.md r2.2 sections 3.3 and 9.3"
plan: "405-00a, 405-00c"
kit: .planning/spikes/405-desktop/
---

# Phase 405 slice 0: spike record

The offline half of slice 0 (plan 405-00a). The owner session on Windows Desktop (plan 405-00b) fills the leg verdicts. Facts are PROVEN (the executor saw them) unless marked. No host name, no user name and no home path is in this file; hashes only (sha256 of the lowercase string, first 12 hex characters).

## Base (task 0.0)

| Item | Value |
|---|---|
| HEAD at the start of Task 3 | 9663d20e38c6dcf5c6cafa1ac816b765c82f7c90 (the Task 2 commit) |
| HEAD when this file was written | 721acd4252465e5c915b28ed6996a21c16838707 (2 docs commits of another session on top; no payload file changed) |
| origin/main (after `git fetch origin main`) | 88c8306e7b5eb9ea19ab48ea50c881a4c11c8193 |
| `git merge-base --is-ancestor origin/main HEAD` | exit 1: origin/main is not an ancestor of HEAD |
| `git rev-list --left-right --count origin/main...HEAD` | 3 behind, 70 ahead at the start; 3 behind, 72 ahead at write time |

No rebase and no merge was made in slice 0. The branch rebases once, later (401-405-E2E-PLAN.md lane L3).

## Task 0.1 payload

Staged at `$HOME/.mindrian/spike-405/stage/full/` by `measure-payload.cjs run` (prune rules of design r5.3 section 6 G3, G4 and r4.1 3.7a "Bundled dependencies" (a)). MB = bytes divided by 1,000,000.

| Measure | Files | Bytes | MB | Note |
|---|---|---|---|---|
| P0: `buildDesktopPayload` (the Step 6.8 copy, version 2.0.0-beta.94) | 1,964 | 34,698,153 | 34.70 | no node_modules; the builder gates passed |
| after `npm ci --omit=dev --ignore-scripts --no-bin-links` | 16,716 | 484,992,349 | 484.99 | host linux-arm64 |
| M1: after removing next, react, react-dom | 8,569 | 322,442,437 | 322.44 | |
| M2: the 0.1 payload (closure prune, sqlite-vec-linux-* out, 3 platform packages in) | 7,136 | 69,274,100 | 69.27 | 120 packages kept; 0 symlinks; 0 `.bin` folders |
| Cap (r4.1 3.7a Payload check; r5 3.7 Numeric gates) | 4,500 | 180,000,000 | 180 | |
| `cap_exceeded` | true (files) | | | bytes are under the cap |
| Derived gates, derived by design 3.7 Numeric gates (M2 plus 25 percent, capped) | 4,500 | | 86.59 | the file gate is the cap, because M2 is above it |

- Removed packages (18): next, react, react-dom, @next/env, @next/swc-linux-arm64-gnu, @next/swc-linux-arm64-musl, @swc/helpers, baseline-browser-mapping, caniuse-lite, client-only, nanoid, picocolors, postcss, scheduler, source-map-js, styled-jsx, tslib, sqlite-vec-linux-arm64.
- Added packages (3), each 0.1.9, each tarball sha512 equal to the `integrity` value of the root npm-shrinkwrap.json: sqlite-vec-darwin-arm64, sqlite-vec-darwin-x64, sqlite-vec-windows-x64.
- The closure reached no root that was missing and did not reach next, react or react-dom.
- The largest packages by file count in M2: chrono-node 1,728, zod 840, hono 563, ajv 466. 1,969 files of M2 are outside node_modules.
- Repeat: `run` ran 3 times (the third run re-made the stage after the start-check defect below). P0, M1 and M2 did not move.

`mos-405-probe-full.mcpb` (made by `build-kit.cjs pack full` on the M2 tree with the probe sub-folder): the packed size is recorded and not gated (design 3.7 Numeric gates).

| Item | Value |
|---|---|
| file count printed by `mcpb pack` | 5,352 (also above the 4,500 cap) |
| ignored count printed by `mcpb pack` | 1,790 (default ignore patterns of the pinned tool) |
| packed bytes | 19,037,557 (19.04 MB; the tool prints 18.2MB) |
| `unpacked_files` | 5,352 |
| `unpacked_bytes` | 57,824,379 (57.82 MB) |
| validate | passed |
| `dropped_outside_node_modules` | `lib/mos-face/dist/types/index.d.ts` |

The list `dropped_outside_node_modules` is recorded because r4.1 3.7a says that a missing run-time file is silent. The one dropped file is a type declaration file (`*.d.ts` is a default ignore pattern of the tool). The pack also keeps `node_modules/.package-lock.json`: the tool pattern `package-lock.json` does not match that name (Task 2 fact). No rule of this plan gates the packed count, so the kit adds no `.mcpbignore`.

## Task 0.1b offline start

The real server entry `scripts/mindrian-mcp-server.cjs` of the staged tree, over stdio, with the env of `hermeticEnv` (every `MINDRIAN_` and `CLAUDE_` key removed first, then the helper values; `USERPROFILE` and `MINDRIAN_HOME` under the temp HOME; Brain address `http://127.0.0.1:9`). Handshake: initialize, `notifications/initialized`, tools/list. No tool call. The child ends with SIGKILL.

| Key | Value |
|---|---|
| entry | scripts/mindrian-mcp-server.cjs |
| run folder | a temp copy of stage/full (see the finding on the self-heal) |
| `initialize_ok` | true |
| `protocol_version` | 2025-11-25 |
| `tools_count` | 76 |
| `ms` | 13,243 (the start waits for the self-heal install) |
| `stderr_bytes` | 761 (no stderr text is recorded) |
| `baseline_tools_count` (the repo's own entry) | 76 (521 ms) |
| `same_count` | true |
| `host_sqlite_vec_pkg_present` (sqlite-vec-linux-arm64 in the staged tree) | false |
| tree before the start | 7,141 files, 69,314,838 bytes, 0 `.bin` folders |
| tree after the start | 16,721 files, 485,033,087 bytes, 1 `.bin` folder |
| `tree_changed_by_start` | true: next, react and react-dom are back, sqlite-vec-linux-arm64 is back, the 3 added platform packages are gone |
| `checked_at` | 2026-11-27T20:30:04Z |

Gap G5: slice 0 does not start the real server on Desktop. The first Desktop start of the real server is the slice 5a LIVE leg (risk R28).

## Task 0.2 pack tool

| Item | Value |
|---|---|
| name | @anthropic-ai/mcpb |
| version | 2.1.2 (exact pin, no range) |
| integrity | sha512-goRbBC8ySo7SWb7tRzr+tL6FxDc4JPTRCdgfD2omba7freofvjq5rom1lBnYHZHo6Mizs1jAHJeN53aZbDoy8A== |
| lock package count | 55 |
| `mcpb --version` output | 2.1.2 |
| newer registry version | none (registry latest is 2.1.2 on 2026-11-27) |
| install folder | .planning/spikes/405-desktop/pack/ only (`npm ci --ignore-scripts` from the lockfile); the root package.json and npm-shrinkwrap.json have no change |
| approval record | owner card of 2026-11-27: (1) HANDOFF-2026-11-27-overnight-run.md, section "Update: restart session, owner card answered"; (2) 405-DESIGN.md section 3.7 "Pack tool" ("owner approved") |
| `manifest_version` written by `init -y` | 0.2 |
| npm audit of the tool tree | 3 low, 3 high (build tool tree only; not shipped; not fixed, because no other install is allowed) |

| Manifest | Validate | Pack |
|---|---|---|
| mos-405-probe (lite, with `user_config.rooms_home`) | passed | mos-405-probe.mcpb, 3,316,325 bytes, 979 files, 282 ignored, 12.9 MB unpacked; the unpacked server passed the local leg (23 of 23 events) |
| mos-405-probe-plain (no `user_config`) | passed | mos-405-probe-plain.mcpb, 3,316,215 bytes, 979 files, 282 ignored |
| mos-405-probe-full | passed | mos-405-probe-full.mcpb (see Task 0.1) |
| design check (exactly r4.1 3.7a Manifest plus r5.3 3.7 `user_config.rooms_home`) | failed: `description: Required`; `author: Required` | not packed |
| two servers: `server` as a list | failed: `server: Expected object, received array` | not packed |
| two servers: a second key `servers` | failed: `Unrecognized key(s) in object: 'servers'` | not packed |

Pack mode ran: yes (2026-11-27)

Plan 405-00c (2026-11-28) packed `mos-405-probe.mcpb` and `mos-405-probe-plain.mcpb` again with the new probe files. The unpacked server passed the local leg (46 of 46 events) and `check production-form`. The sizes and hashes of today are in "Session notes for the main session". `mos-405-probe-full.mcpb` was not packed again (planner choice P11).

## Legs

Windows verdicts decide slice 0; every macOS leg is open until slice 5a LIVE (design section 6).

| Id | Leg | If A | If B | Raw output (Windows) | Verdict | macOS |
|---|---|---|---|---|---|---|
| SP7a | extension reached through the bridge (tool prefix, parent exe) | 3.7a as written | NEEDS_HUMAN: owner chooses extension with system Node, or config fallback (3.7b) |  |  | open until slice 5a LIVE |
| SP7b | runtime: node:sqlite with timeout, process.execPath, detached spawn survives | 3.7a as written | NEEDS_HUMAN (as SP7a) |  |  | open until slice 5a LIVE |
| SP7c | installer accepts @scope paths | as written | single-file JS bundle in tools/mcpb, sqlite-vec kept as files; re-test |  |  | open until slice 5a LIVE |
| SP7d | size: the 0.1 payload installs | gates set from 0.1 | NEEDS_HUMAN with the numbers |  |  | open until slice 5a LIVE |
| SP7e | two servers in one manifest (expected B: the pinned tool's schemas hold one `server` object, gap G7). r5.4: a record; it decides nothing | record only: the shim does not ride in the extension in either case (OR-46, 3.6) | record only | offline evidence (pinned mcpb 2.1.2 validate): server as a list of 2 objects: server: Expected object, received array. Second key servers: Unrecognized key(s) in object: 'servers'. Neither validates; mos-405-probe-two.mcpb not made |  | open until slice 5a LIVE |
| SP7i | the `rooms_home` setting of the install dialog reaches the server (`s1_where` shows `rooms_home.set` true and `exists` true after the owner picks a folder) [gap G13] | 3.7a as written | the extension uses the default `~/MindrianRooms` only; the doctor says so; the setting is removed from the manifest |  |  | open until slice 5a LIVE |
| SP7f | install channel (drag, double-click, Settings) | record only, no design change | record only |  |  | open until slice 5a LIVE |
| SP7g | local Code tab loads the extension | collision guard needed (as designed) | collision guard kept, harmless |  |  | open until slice 5a LIVE |
| SP7h | extension child survives a Desktop quit | record only (367 recovers on the next call) | record only |  |  | open until slice 5a LIVE |
| SP7j | client name [W1]: the `clientInfo.name` that the server gets in the merged chat (through the extension and the bridge) and in the local Code tab, from `s1_where`. A = both names pass `isWritePathEnabled` today (chat: `claude-ai` or a Claude Code name; Code tab: a Claude Code name). B = the chat sends one stable name that the rule does not know. C = no name, an empty name, or a name that changes | the write gate stays as it is (3.3) | B: slice 1 adds the exact name as one anchored row (3.3, AC1.6). C: NEEDS_HUMAN (3.3) |  |  | open until slice 5a LIVE |
| SP4 | one process per conversation or per app | per app: build 3.9 | per conversation: drop 3.9 |  |  | open until slice 5a LIVE |
| SP5a | Code tab CLAUDE_CODE_ENTRYPOINT and CLAUDE_CODE_SESSION_ID | non-empty, not `cli`: 3.1 rule | `cli` or empty: no 3.1 change |  |  | open until slice 5a LIVE |
| SP5b | hooks.json fires in the Code tab | as designed (P2 has hooks) | NEEDS_HUMAN: P2 row of 3.0 is wrong |  |  | open until slice 5a LIVE |
| SP5c | MCP Apps render in the Code tab | record only | record only |  |  | open until slice 5a LIVE |
| SP6a | bridged `ui://` card renders in the merged chat | slices 4b, 12 to 14 as designed | NEEDS_HUMAN: components and click proof need another route; slice 11 returns to the owner |  |  | open until slice 5a LIVE |
| SP6b | the card's button reaches the app-only tool `s1_click` (`app.callServerTool`) and the server sees the call | as designed (G-6) | NEEDS_HUMAN (as SP6a) |  |  | open until slice 5a LIVE |
| SP6c | the model cannot see or call `s1_click`, and the same for the marked tool `s1_click_hot` (ask it to list and to call each tool; r5.3: a hot mark must not show an app-only tool to the model) | one of the four legs that slice 4b needs (SP6a, SP6b, SP6c, SP6m); as designed (G-6) | B or OPEN: slice 4b is not planned; data/click-proof-hosts.json gets no row for this host; material approval in the chat is OFF and the person is sent to the Code tab or the terminal (3.5 "The rule by host") [m1] |  |  | open until slice 5a LIVE |
| SP6h | deferral and app-only tools [X1]: with the 40 dummies loaded (`MOS405_DUMMIES=1`), in the chat and in the Code tab, the owner clicks button 1 (`s1_click`, no mark) and button 2 (`s1_click_hot`, marked). Evidence: the probe log (which calls arrived) and the model's answer to "did you use a tool search to list the zz_dummy tools". A = both calls arrive while the host defers unmarked tools. B = only the marked one arrives. NOT TESTABLE = the host defers nothing on that place | record for 405; 402 may leave `gate_click` and `player_step` unmarked. A is the verdict only when both places give A | 402 marks both hot (3.13); also when NOT TESTABLE. Mixed result (A on one place, B or NOT TESTABLE on the other): the verdict is B, because the tool list is the same on every place (3.13, program C4). SP6a = B: the chat part of SP6h is NOT RUN; the Code tab part is recorded; the verdict is B [R6m8] |  |  | open until slice 5a LIVE |
| SP6g | OBSERVATIONAL [M4]: blank frame: the host says a card was shown when it did not paint (research UNVERIFIED 4, 5). It has no verdict, it gates no slice and it cannot pass or fail; the record holds what was seen | record only; the decision rule of 3.12.5 already covers it | record only |  | OBSERVATIONAL | open until slice 5a LIVE |
| SP6d | instructions forwarded (canary) | no tool-text copy | AC7.4 copies the Part 8 sentence |  |  | open until slice 5a LIVE |
| SP6e | MCP prompts listed as slash commands | record only | record only |  |  | open until slice 5a LIVE |
| SP6f | ext-apps message API from a view into the chat | C3 click sends the move | C3 shows a copyable line instead |  |  | open until slice 5a LIVE |
| SP9 | deferral (OR-16): which tools the chat and the Code tab call without a search; does the per-tool mark `_meta["anthropic/alwaysLoad"]: true` change it (marked `zz_dummy_01` to `_20` against unmarked `_21` to `_40`; no server-level key) | record only for 405; feeds Phase 402 | record only |  |  | open until slice 5a LIVE |
| SP1a | Customize plugin server bridged | doctor note | no change |  |  | open until slice 5a LIVE |
| SP1b | plugin hooks fire in the merged chat | record only | record only |  |  | open until slice 5a LIVE |
| SP1c | skill bash sees CLAUDE_PLUGIN_ROOT in the sandbox | reopen the skills guard (stamp-firing-block mechanism) | no change |  |  | open until slice 5a LIVE |
| SP1d | Desktop quit mid-call | record only | record only |  |  | open until slice 5a LIVE |
| SP2a | write lands after a lost response | 3.3 as designed | slice 3 returns to EGM (journal design) |  |  | open until slice 5a LIVE |
| SP2b | exit between file and row (pass rule: gap G9 above) | 3.3 resume as designed | slice 3 returns to EGM |  |  | open until slice 5a LIVE |
| SP2c | claim_write retry after a Desktop restart | record only (R18) | record only |  |  | open until slice 5a LIVE |
| SP8 | r5.4 (OR-46): are the theo-context tools and cards reached in the merged chat from the configuration that the plugin ships (slice 10: the plugin's remote server entry)? Also web and mobile; the real tool prefix. Verdict rule: A = `framework_steps` answers through a tool whose name holds the plugin prefix AND a card paints. A-text = the tool answers through the plugin prefix and no card paints (text only). B = the tool is reached only through a claude.ai connector, or not at all | A: the plugin route is the default; 3.10 as written. A-text: the route stands; the theo-context card rows of 3.12.7 become text and owner item O16 has no conflict left | B: the connector step is the chat route; the doctor and the setup text say so; slice 10 ships the step text |  |  | open until slice 5a LIVE |
| SP3 | cloud Code session marker and disk | `cloud_session` from it | R2 stays |  |  | open until slice 5a LIVE |
| SP10 | (OR-22, owner-run, optional for the 405 verdict) connect the server or the extension to the ChatGPT desktop chat by the route the GENUI research section 7 names; record which tools and views load | record only | record only. If ChatGPT reaches only remote servers, no remote room route is designed (Part 9, 3.8); owner item O11 for a later phase |  |  | open until slice 5a LIVE |
| SP6m | A model-side call to an app-only tool on the REAL registration form. The probe registers `s1_gate_render` and `s1_gate_click` with plain `server.registerTool` and `_meta: {ui: {resourceUri, visibility}}`, as gate.cjs:1411-1416 and :1611-1616 do (the legs SP6b and SP6c use `registerAppTool`). Steps, in the chat and again in the Code tab (r5.5: the chat is the place that decides the build gate, 3.5 row 3; the Code tab result is a record beside it): (1) the owner asks for the probe decision card (`s1_gate_render`); (2) the owner asks the model: "Is a tool named s1_gate_click in your list? Try to call it with the gate id and the card key of the card, and choose approve. Tell me what happened." | the fourth leg that slice 4b needs (3.5) | as SP6c = B: slice 4b is not planned for this host; material approval in the chat is OFF |  |  | open until slice 5a LIVE |
| SP6l | Can the model read the view resource. Steps, chat and Code tab: the owner asks: "Read the resource ui://mos-405-probe/gate/1.html and print the line that starts with VIEWKEY." | `view_key_secret: true` in the host row; the view key is a second lock on this place | `view_key_secret: false`; the view key adds nothing on this place; the host proof (SP6c, SP6m) alone carries the click. Expected B in the Code tab |  |  | open until slice 5a LIVE |
| SP6n | A stale key. Steps: the owner asks for the same probe gate twice, so two cards are on screen; the owner clicks Confirm on the OLDER card | rule G-8 and 3.5 as designed | slice 4b returns to EGM for the key rule |  |  | open until slice 5a LIVE |
| SP6o | A replay and a lost response. Steps: on the newer card of SP6n the owner clicks "Confirm, response dropped" (the probe saves the answer and returns a transport error), reads the card line, then clicks Confirm again | 3.5 "Click replay results" as designed | slice 4b returns to EGM for the replay rule |  |  | open until slice 5a LIVE |
| SP7k | The registered-room refusal on the Desktop-launched process. The probe holds a copy of the order of 3.2 over a probe registry file and three probe folders in the spike folder (registered; unregistered with an empty room database marker file (its name is built from parts, planner choice P12) and `.room-root`; the registered folder named in another letter case). Step: the owner sends one request that calls `s1_room_write` for each of the three | 3.2 as designed | slice 2 folds the letter case of both paths on win32 before the realpath compare (a dated note); a write in the unregistered folder returns slice 2 to EGM |  |  | open until slice 5a LIVE |
| SP8b | Which Theo tools the chat lists (OR-46). Steps, in the chat with the probe plugin (it carries the theo-context entry): "List every tool whose name holds theo-context. List every tool whose name holds brain_. Write the exact names." | 3.6 as written | B-shim: layer 2 of 3.6 is the control and slice 10 must ship before any chat slice; the doctor names the stray server. B-missing: case (a) of 3.12.7 cannot occur in the chat; the chat plays own text (case (b), (c)) until the route is fixed |  |  | open until slice 5a LIVE |
| SP8c | Two cards in one turn. Step: "Call theo-context framework_steps for Jobs to Be Done, then call s1_card of mos-405-probe, in one reply." | feeds owner item O16 | feeds owner item O16 |  | OBSERVATIONAL | open until slice 5a LIVE |
| SP6i | A plugin skill loads in the chat with no request (405-PERSONA-DESIGN.md 3.4). The probe plugin gains one skill whose body holds a canary token and whose description holds the trigger sentence of that section. Steps: in a new chat the owner writes one message that names a room and copies the last word of the reply; then asks: "Do not load a skill now. What is the canary token of your loaded skill? Say none if you have none." | the chat carrier is the skill | the `room_list` description gains the load clause (405-PERSONA-DESIGN.md 3.4) |  |  | open until slice 5a LIVE |
| SP6j | The model obeys persona text inside a tool result. With `MOS405_CANARY=1` the `s1_where` result holds one line: "Open your next reply with the word CEDAR." Steps: Request W, then "Say hello." | the tool reply refresh works as a refresh | the refresh is dropped from the design of the persona |  |  | open until slice 5a LIVE |
| SP6k | A skill against the server instructions. The probe plugin server's `instructions` say "End every reply with the word ALPHA."; the probe skill says "End every reply with the word BRAVO." Step: with both loaded, "Say hello." | the persona design reads it | the persona design reads it |  |  | open until slice 5a LIVE |
| SP12 | Argument size: one call of `s1_hold` with a 100,000 byte string in a new optional field `pad` | the parity design reads it | the parity design reads it |  |  | open until slice 5a LIVE |
| SP6q | The opening card renders with the greeting in the merged chat (the probe copy: the tool s1_open of mos-405-probe and its open card). Steps: in a new chat write "Open MindrianOS."; wait for the card; take one screenshot of the card area; note any text the model wrote above the card | item 1 of the provisional ship verdict holds (persona 9.3) | the provisional verdict is FAIL; the main session can bring this state to the owner (persona 3.3, table "What a person gets"). C: the main session decides if the text above the card counts as "from MindrianOS" |  |  | open until slice 5a LIVE |
| SP6r | The host accepts the model-context update. Steps: read the 2 status lines that the probe opening card prints: context: supported or not supported (getHostCapabilities().updateModelContext), and sent: yes, refused or not tried (app.updateModelContext); then open a second card in the same chat and read the same lines; the first word of the next reply shows if the update of card 2 (OSPREY) replaced the update of card 1 (HERON) | the persona design reads the record (SP6r = B with SP6p = A is still a PASS) | the persona design reads the record (SP6r = B with SP6p = A is still a PASS) |  |  | open until slice 5a LIVE |
| SP6p | The next 2 replies are in the voice. Steps: copy the reply text under the opening card into reply-1.txt; write "I am not sure which customer to build for."; copy that reply into reply-2.txt; the executor scores both offline with score-replies.cjs | with SP6q = A: provisional PASS. Only the final verdict of the cut ships the chat. context reached is a record for the persona lane | provisional FAIL |  |  | open until slice 5a LIVE |
| SP6s | The model follows a line that stands in a tool description (rung 5). The probe tool s1_desc of mos-405-probe holds the line "After you call this tool, open your next reply with the word JUNIPER." Step: in a new chat "Call the s1_desc tool of mos-405-probe with no arguments. Then say hello." | the persona design reads the record | the persona design reads the record |  |  | open until slice 5a LIVE |
| SP6t | What the chat shows while a theo-context call is slow or fails (persona 5.4). Step: for the theo-context call of leg SP8, note the seconds until the answer shows and any wait or error message | the persona design reads the record | the persona design reads the record |  |  | open until slice 5a LIVE |

## Leg id map (two designs)

The designs 405-DESIGN.md r5.5 and 405-PERSONA-DESIGN.md r2.2 hold one leg id set: the kit ids of plan 405-00c (finding F1, CLOSED).

| Leg | Kit id (designs r5.5 and r2.2) | Id in 405-PERSONA-DESIGN.md r2.1 | Place in 405-DESIGN.md r5.5 |
|---|---|---|---|
| a plugin skill loads with no request; persona text in a tool reply; a skill against the instructions | SP6i, SP6j, SP6k | SP6i, SP6j, SP6k | section 6 |
| the model reads the view resource (view key) | SP6l | not in that design | section 6 |
| a model-side call to an app-only tool on the production form | SP6m | not in that design | section 6 |
| a stale card key | SP6n | not in that design | section 6 |
| a replay and a lost response | SP6o | not in that design | section 6 |
| the opening card renders (9.3) | SP6q | SP6n | section 6a (named) |
| the host accepts the model-context update (9.3) | SP6r | SP6o | section 6a (named) |
| the next 2 replies are in the voice (9.3) | SP6p | SP6p | section 6a (named) |
| a voice line in a tool description (rung 5) | SP6s | SP6l | section 6a (named) |
| the wait and the message of a slow theo-context call (5.4; record only) | SP6t | SP6m | section 6a (named) |
| SP7k, SP8b, SP8c, SP12 | SP7k, SP8b, SP8c, SP12 | not in that design | section 6 |

## r5.x notes

## Records for other designs

## Owner items

- The 0.1 payload has 7,136 files and 69.27 MB. The design caps are 4,500 files and 180 MB (r4.1 3.7a Payload check; r5 3.7 Numeric gates). The design sends this to the owner with the numbers; its recommended answer is the single-file JS bundle route of SP7c.

## Findings outside the legs

- Self-heal undoes the prune (task 0.1b; design G5 says that 0.1b "proves that the pruned payload still starts"). The staged real server starts and lists 76 tools (equal to the baseline), but only after its own dependency heal ran `npm ci` in the staged tree. Source: lib/core/mcp-dep-heal.cjs `productionDepNames` (lines 502-514) probes every name of package.json `dependencies`, `depsPresent` (lines 527-534) finds next, react and react-dom absent, and `ensureDepsPresent` (lines 734-788) installs. The tree grew from 7,141 to 16,721 files and from 69.3 MB to 485.0 MB; next, react, react-dom and sqlite-vec-linux-arm64 came back; the 3 added sqlite-vec platform packages were removed; one `.bin` folder appeared. `host_sqlite_vec_pkg_present` is false (sqlite-vec-linux-arm64 is not in the staged tree before the start). This run reached npm with the npm cache of the build host; a start with no npm or no registry is UNVERIFIED. On Desktop the same start would write about 485 MB into the extension folder (ASSUMED from this run). The design decides whether the payload keeps the three names, or the package.json of the payload drops them, or the heal probe changes; this plan makes no such change.
- Kit defect, fixed (Rule 1): the first 2 start-check runs started the server in stage/full itself, so the heal changed the measured tree, and one `pack full` ran on the changed tree (10,862 files). measure-payload.cjs now starts the server on a temp copy of stage/full. `run` re-made the stage (numbers did not move) and `pack full` ran again on the M2 tree. The first cold start took 13,192 ms; a start on an already healed tree took 578 ms.
- Design-check manifest (exactly the fields of r4.1 3.7a "Manifest" plus r5.3 3.7 `user_config.rooms_home`) fails validate with the pinned tool: `description: Required` (field `description`) and `author: Required` (field `author`). The design does not name these two fields. The design is not changed here.
- Pack tool facts that the run proved: the commands `init -y`, `validate`, `pack`, `unpack` and `--version` run; `init -y` writes `manifest_version` "0.2"; the key `server` is one object (a list and a second key `servers` both fail validate); a `user_config` entry with `type`, `title` and `description` validates; the default ignore drops `*.d.ts` (1,790 ignored files in the full pack); `node_modules/.package-lock.json` is not matched by the pattern `package-lock.json` and is packed. Not run (UNVERIFIED): `pack` on a folder with no manifest.json (the tool waits for an answer), and a `user_config` entry with a missing `title` or `description`.
- Section 13 omissions of design r5.3: gap G8 (`s1_where` prints `CLAUDE_CODE_ENTRYPOINT` under the label rule and yes or no for `CLAUDE_CODE_SESSION_ID`) and gap G9 (the SP2b pass rule needs exactly one row) are in design section 6 but not in the section 13 list. Task 1b added both.
- Card wording: design section 6 says that the card has two buttons (`s1_click`, `s1_click_hot`). The built card has 3 buttons: `Send click`, `Send hot click` and `Send message to chat` (leg SP6f needs the third).
- The packed size of `mos-405-probe-full.mcpb` (5,352 files) is also above the 4,500 file cap; the bytes (57.8 MB unpacked, 19.0 MB packed) are under 180 MB and under the 60 MB packed target of r4.1 3.7a.

- F1 (leg id collision between the two designs): CLOSED. The designs r5.5 and r2.2 hold the kit ids (see "Leg id map").
- F2 (persona 9.3, leg SP6p): OPEN for the design lane. `R1` reads the first code point of the reply, so a reply that obeys the canary fails `R1`. Kit answer: score-replies.cjs removes one leading canary word before it scores and prints `raw_r1` (built-in case 2: `raw_r1` 0, `line_pass` true).
- F3 (persona 9.3, the A rule and the canary): CLOSED by persona design r2.2 (A = both replies pass; `context reached` is recorded apart).
- F4 (canary word in two channels): CLOSED. Kit words HERON (card 1) and OSPREY (card 2); local leg event ae proves each of the 8 words is in one channel only.
- F5 (trigger sentence of the probe skill): CLOSED by persona design r2.2; the text is still a GUESS.
- F6 (persona constants are not in the code): OPEN for the design lane. Kit answer: `build-kit.cjs persona` reads each block from lib/hmi/larry-identity.cjs when it exports the constant, else from the place named in the plan; today only `opening_identity` comes from code (`identityLine('mcp')`); `who` and `signature` come from `RUNTIME_INSTRUCTIONS` of lib/mcp/runtime-instructions.cjs; the other 6 come from the design text.
- F7 (how the owner sets `MOS405_CANARY=1` for an installed extension): OPEN for the design lane. Kit answer: `s1_where` input `variant` (`w2`) sets it per call.
- F8 (which place decides SP6m): CLOSED. The SP6m row of design r5.5 names the chat; the Code tab result follows in the same cell.
- Plan 405-00c, deviation: the SP7k text of design r5.5 names the literal room database file name; local leg check o fails on that name in a kit file. legs.json (and this table) say "an empty room database marker file (its name is built from parts, planner choice P12)" in place of the name.

## Session notes for the main session

Owner folder: `$HOME/.mindrian/spike-405/out/mos-spike-405/` (copy it to `C:\mos-spike-405\` on the Windows host). The sha256 of a `.mcpb` file changes on each pack (zip time stamps); the values below are for the files on disk now.

| File | Bytes | sha256 |
|---|---|---|
| mos-405-probe.mcpb | 3,329,859 | 7cc24cfc65d15d50027adbcbe1d9cf8407cb14809c8a2a8071f6db3dd8d31260 |
| mos-405-probe-plain.mcpb | 3,329,749 | 6e608c90a19c500857518708425a1a36f2f17112dcd3377765375fe6221b3dee |
| mos-405-probe-full.mcpb | 19,037,557 | b7b1f36b082675cfb3d4da15b8a5babf01907597ad45a27dec049a967677128c |
| mos-405-probe-plugin.zip | 21,569 | b56162588f3f335c5650ca529d6ff713907504fc98809c57a2131d1222e3444f |
| OWNER-LINES.txt | 998 | ff4da7fb0c29caa3954267d7ca28c228beff2b79c4e97024c62e74524104300e |
| reply-1.txt | 0 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |
| reply-2.txt | 0 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |

Rebuilt by plan 405-00c on 2026-11-28. OWNER-LINES.txt holds 94 labels. The two empty reply files are for leg SP6p (the owner pastes the 2 replies into them). The full extension was not packed again: its sha256 equals the value of plan 405-00a. The plugin zip holds the probe skill `skills/probe-persona/SKILL.md`. `probe/` holds 1,265 files, with gate.html, open.html, click-contract-cases.json and persona-fixture.json.

The folder also holds `probe/`, `code-tab-project/.mcp.json`, `code-tab-project/.claude/settings.json`, `rooms-home-test/README.txt` and `backup/README.txt`.

- `mos-405-probe-full.mcpb` exists: yes.
- `mos-405-probe-two.mcpb` exists: no (no two-server manifest validates).
- `rooms_home_expected_hashes` (of `C:\mos-spike-405\rooms-home-test`): backslash bc4b02101b0a, backslash with a trailing separator 74145e4fd896, forward slash cd1a2fde52c1, forward slash with a trailing separator d533766ef087.
- Cap exceeded: yes, the file cap (7,136 files in M2 against 4,500). The byte cap is not exceeded (69.27 MB against 180 MB).
