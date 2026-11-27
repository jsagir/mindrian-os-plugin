---
phase: 405
slice: 0
status: open
date: 2026-11-27
design: "405-DESIGN.md r5.3 section 6"
plan: 405-00a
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

## Legs

Windows verdicts decide slice 0; every macOS leg is open until slice 5a LIVE (design section 6).

| Id | Leg | If A | If B | Raw output (Windows) | Verdict | macOS |
|---|---|---|---|---|---|---|
| SP7a | extension reached through the bridge (tool prefix, parent exe) | 3.7a as written | NEEDS_HUMAN: owner chooses extension with system Node, or config fallback (3.7b) |  |  | open until slice 5a LIVE |
| SP7b | runtime: node:sqlite with timeout, process.execPath, detached spawn survives | 3.7a as written | NEEDS_HUMAN (as SP7a) |  |  | open until slice 5a LIVE |
| SP7c | installer accepts @scope paths | as written | single-file JS bundle in tools/mcpb, sqlite-vec kept as files; re-test |  |  | open until slice 5a LIVE |
| SP7d | size: the 0.1 payload installs | gates set from 0.1 | NEEDS_HUMAN with the numbers |  |  | open until slice 5a LIVE |
| SP7e | two servers in one manifest (expected B: the pinned tool's schemas hold one `server` object, gap G7) | the shim may ride in the extension | shim only in 3.7b | offline evidence (pinned mcpb 2.1.2 validate): server as a list of 2 objects: server: Expected object, received array. Second key servers: Unrecognized key(s) in object: 'servers'. Neither validates; mos-405-probe-two.mcpb not made |  | open until slice 5a LIVE |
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
| SP6c | the model cannot see or call `s1_click`, and the same for the marked tool `s1_click_hot` (ask it to list and to call each tool; r5.3: a hot mark must not show an app-only tool to the model) | as designed (G-6) | NEEDS_HUMAN: the click proof is void on this host; material approvals stay Code tab only |  |  | open until slice 5a LIVE |
| SP6h | deferral and app-only tools [X1]: with the 40 dummies loaded (`MOS405_DUMMIES=1`), in the chat and in the Code tab, the owner clicks button 1 (`s1_click`, no mark) and button 2 (`s1_click_hot`, marked). Evidence: the probe log (which calls arrived) and the model's answer to "did you use a tool search to list the zz_dummy tools". A = both calls arrive while the host defers unmarked tools. B = only the marked one arrives. NOT TESTABLE = the host defers nothing on that place | record for 405; 402 may leave `gate_click` and `player_step` unmarked. A is the verdict only when both places give A | 402 marks both hot (3.13); also when NOT TESTABLE. Mixed result (A on one place, B or NOT TESTABLE on the other): the verdict is B, because the tool list is the same on every place (3.13, program C4). SP6a = B: the chat part of SP6h is NOT RUN; the Code tab part is recorded; the verdict is B [R6m8] |  |  | open until slice 5a LIVE |
| SP6g | blank frame: the host says a card was shown when it did not paint (research UNVERIFIED 4, 5) | record only; the decision rule of 3.12.5 already covers it | record only |  |  | open until slice 5a LIVE |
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
| SP8 | plugin remote server in chat, web, mobile; card renders; real prefix | plugin route is the default | connector step is the chat route |  |  | open until slice 5a LIVE |
| SP3 | cloud Code session marker and disk | `cloud_session` from it | R2 stays |  |  | open until slice 5a LIVE |
| SP10 | (OR-22, owner-run, optional for the 405 verdict) connect the server or the extension to the ChatGPT desktop chat by the route the GENUI research section 7 names; record which tools and views load | record only | record only. If ChatGPT reaches only remote servers, no remote room route is designed (Part 9, 3.8); owner item O11 for a later phase |  |  | open until slice 5a LIVE |

## r5.x notes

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

## Session notes for the main session

Owner folder: `$HOME/.mindrian/spike-405/out/mos-spike-405/` (copy it to `C:\mos-spike-405\` on the Windows host). The sha256 of a `.mcpb` file changes on each pack (zip time stamps); the values below are for the files on disk now.

| File | Bytes | sha256 |
|---|---|---|
| mos-405-probe.mcpb | 3,316,325 | 6d8a449c45306f58a3d801e17212f9b807af39e63e8d2bdfd10c13fb016bc765 |
| mos-405-probe-plain.mcpb | 3,316,215 | 5897917b9d8ec937d2bb16c939ee81224ff19112a8651e0ed855888437775abe |
| mos-405-probe-full.mcpb | 19,037,557 | b7b1f36b082675cfb3d4da15b8a5babf01907597ad45a27dec049a967677128c |
| mos-405-probe-plugin.zip | 15,875 | 4673f73590d14595038e8b92a2da55b59a8d7e253167c1082a1a2fc74973585e |
| OWNER-LINES.txt | 784 | 8fda475be9e644e1e7ceb6fffd81b7216a3119f22bc5d79e6dcf5af6f847fd49 |

The folder also holds `probe/`, `code-tab-project/.mcp.json`, `code-tab-project/.claude/settings.json`, `rooms-home-test/README.txt` and `backup/README.txt`.

- `mos-405-probe-full.mcpb` exists: yes.
- `mos-405-probe-two.mcpb` exists: no (no two-server manifest validates).
- `rooms_home_expected_hashes` (of `C:\mos-spike-405\rooms-home-test`): backslash bc4b02101b0a, backslash with a trailing separator 74145e4fd896, forward slash cd1a2fde52c1, forward slash with a trailing separator d533766ef087.
- Cap exceeded: yes, the file cap (7,136 files in M2 against 4,500). The byte cap is not exceeded (69.27 MB against 180 MB).
