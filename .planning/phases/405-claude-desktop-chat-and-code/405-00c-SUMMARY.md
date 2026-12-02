---
phase: 405-claude-desktop-chat-and-code
plan: 00c
subsystem: spike-405-desktop
tags: [spike, mcpb, desktop, probe, mcp-apps, persona]
status: complete
requires: [405-00a]
provides:
  - "probe kit with 49 legs, 94 line labels, local leg of 46 events"
  - "click-contract-cases.json (8 cases of design 3.5) for slice 4b (AC4b.14)"
  - "rebuilt owner folder $HOME/.mindrian/spike-405/out/mos-spike-405/"
  - "405-00b-PLAN.md r3 owner script (115 steps, rule R10)"
affects: [405-00b]
tech-stack:
  added: []
  patterns: ["plain registerTool with _meta.ui (production form) checked from tools/list", "case table as the single source of a contract test", "red local leg run saved before each build"]
key-files:
  created:
    - .planning/spikes/405-desktop/click-contract-cases.json
    - .planning/spikes/405-desktop/gate.html
    - .planning/spikes/405-desktop/open.html
    - .planning/spikes/405-desktop/persona-fixture.json
    - .planning/spikes/405-desktop/score-replies.cjs
    - .planning/spikes/405-desktop/plugin/skills/probe-persona/SKILL.md
  modified:
    - .planning/spikes/405-desktop/probe-lib.cjs
    - .planning/spikes/405-desktop/probe-server.cjs
    - .planning/spikes/405-desktop/plugin-probe.cjs
    - .planning/spikes/405-desktop/local-leg.cjs
    - .planning/spikes/405-desktop/legs.json
    - .planning/spikes/405-desktop/build-kit.cjs
    - .planning/spikes/405-desktop/results.json
    - .planning/spikes/405-desktop/README.md
    - .planning/phases/405-claude-desktop-chat-and-code/405-SPIKES.md
    - .planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md
decisions:
  - "legs.json SP7k text names an empty room database marker file in place of the literal file name, because local leg check o fails on that name in a kit file"
  - "the drop_response seam reaches the caller as a result with isError true (wire form is_error_result) on the pinned SDK"
metrics:
  completed: 2026-11-28
  tasks: 6
---

# Phase 405 Plan 00c: kit additions for the owner session Summary

The probe now registers an app-only gate tool in the production form (checked from the wire), runs the 8 click contract cases and the room rule offline, carries the opening card copy, the persona fixture, the voice scorer and 8 single-channel canary words; 49 legs, 46 local leg events, and the owner script holds 115 steps ordered by rule R10.

## OR-47 pass (written before the first edit)

### (1) What a top professional adds that the plan does not ask

- Read the registration form from the wire, not from the source text only: `check production-form` and event y1 read `tools/list`, and the probe also proves the negative (no key `ui/resourceUri`), because `registerAppTool` of ext-apps 2.0.3 adds that key (PROVEN: the minified source of `dist/src/server/index.js` sets `_meta["ui/resourceUri"]` when `_meta.ui.resourceUri` is set and the key is absent).
- Prove each refusal leaves the state unchanged by a count from the store (answer rows, folder listing hash, marker size), not by the reply field alone.
- Make the case table the single source: the local leg reads click-contract-cases.json and checks each `expect` field against the reply, so the table and the probe cannot drift; slice 4b reads the same file.
- Keep a red run of each task on disk (the failing local leg output) as evidence that each new event tested something before the change.
- No scope added: these are methods inside the named tasks.

### (2) The raw material

- Kit code as built (read in full before the edit): probe-lib.cjs (637 lines), probe-server.cjs (253 lines), local-leg.cjs (624 lines), card.html; then build-kit.cjs, legs.json and plugin-probe.cjs before their tasks.
- The real registration code of the plugin: lib/mcp/gate-app.cjs (`TOOL_META` with `visibility: ['model', 'app']`, `registerAppResource` with the read callback), lib/mcp/tools/gate.cjs (`server.registerTool('gate_render', { title, _meta: gateApp.TOOL_META, description, inputSchema })` and the same for `gate_answer`), lib/mcp/tools/room.cjs (`room_list` with `roomApp.TOOL_META`), lib/core/resolve-active-room.cjs (`readRegistry` reads `<home>/.rooms/registry.json`; entry location from `abs_path`).
- The pinned package source: `@modelcontextprotocol/ext-apps` server entry (the legacy key rule of `registerAppTool`).
- Design text: 405-DESIGN.md sections 3.2 (order and refusal texts), 3.5 (gate_click order of checks, the 5 verdict rules, view key, card_key life, click replay table R1 to R8), 3.12.1 (two content items).

### (3) Methods and tools

- Tests first: each task adds its local leg events, runs the leg once, saves the red output to the scratch folder, then builds until two recorded runs pass.
- The local leg speaks JSON-RPC over stdio to the real probe process (no mock); it acts as the view (reads the resource, takes the key, calls the app-only tool).
- Store checks with `node:sqlite` on the scratch `probe.db`; folder checks with a listing hash before and after; letter case detection with a test file in the temp folder.
- The kit scans (`--scan-only`: checks o and u) before each commit; the repo pre-commit guards with the OR-29 exception.

### (4) Evidence from outside the builder and the reviewer

- The red local leg run before each change and the green recorded runs after it (results.json `local_leg_runs`).
- The probe reply on the wire (`tools/list`, `resources/read`, `tools/call`) from a real process, and the store row counts.
- `build-kit.cjs check production-form` on the unpacked extension (a second copy of the server, packed by the pinned pack tool).
- The owner session (plan 405-00b) on a real Desktop: the probe log `session-log.jsonl`, the canary tokens and the scorer values; a sentence of the model alone passes no leg.

### Per task (the same pass, applied to each task brief)

- Task 1: raw material = gate.cjs, gate-app.cjs, room.cjs, resolve-active-room.cjs and the ext-apps server source; outside evidence = the red run (b and 14 new events fail, 22 pass) and the store row counts.
- Task 2: raw material = 405-PERSONA-DESIGN.md sections 2.2 and 3.3a, runtime-instructions.cjs, larry-identity.cjs, the exports of eval-larry-voice.cjs, voice-color-mark.cjs, larry-reply-checks.cjs (probed offline before the scorer was written); outside evidence = the real detectors on 4 built-in cases (raw R1 0 for a canary-first reply proves F2).
- Task 3: raw material = plugin-probe.cjs, the probe-where skill form; outside evidence = event ae reads 11 channels (tool lists, replies, both instructions, 3 served cards, skill files, log).
- Task 4: raw material = the design leg tables, parsed by a script (no hand copy); outside evidence = the unpacked extension (pinned pack tool) passes 46 events and `check production-form`; a negative control (s1_gate_click on `registerAppTool`) fails the check with "holds the legacy key ui/resourceUri".
- Task 5a and 5b: raw material = 405-SPIKES.md, README.md, 405-00b-PLAN.md read in full; outside evidence = `check rows` (red at 33 rows, green at 49) and the verify line of Task 5b.

## Tasks

| Task | Name | Commit | Red run before the change |
|---|---|---|---|
| 1 | production-form click contract and registered-room rule (SP6m, SP6l, SP6n, SP6o, SP7k) | e2b2a225c | `$HOME/.mindrian/spike-405/red-00c/task1-red.json` (37 events, 15 fail) |
| 2 | opening card copy, persona fixture, voice scorer (SP6q, SP6r, SP6p) | 92bdcdf1c | `$HOME/.mindrian/spike-405/red-00c/task2-red.json` (41 events, 5 fail) |
| 3 | canary channels, pad argument, probe skill (SP6i, SP6j, SP6k, SP6s, SP12) | 9d79f2a01 | `$HOME/.mindrian/spike-405/red-00c/task3-red.json` (46 events, 6 fail) |
| 4 | 49 legs, build-kit.cjs checks, owner folder and probe extensions rebuilt | 8fb7f30fb | `check stage` exit 1: "legs.json does not hold 49 legs" (with the missing new files) |
| 5a | 405-SPIKES.md (49 rows) and the kit README | 50d470ef9 | `check rows` exit 1: "row ids differ from legs.json (count 33, want 49)" |
| 5b | 405-00b-PLAN.md r3 and this SUMMARY | ed4a78194 | not applicable (text only) |

Each task with kit code ended with 2 recorded local leg runs that pass (37, 41, 46 events; results.json `local_leg_runs`).

## Facts for the main session

- Wire form of the `drop_response` seam on the pinned SDK: `is_error_result` (a result with `isError` true and no `ok` key). The saved answer is in the store; the next click replays.
- Fixture sources (F6): `voice_core`, `mark`, `greeting`, `question`, `no_repeat`, `description_voice_line` = design text of 405-PERSONA-DESIGN.md r2.2; `who` and `signature` = `RUNTIME_INSTRUCTIONS` of lib/mcp/runtime-instructions.cjs (labelled `design_text`, because the plan reserves `constant` for an export of lib/hmi/larry-identity.cjs); `opening_identity` = `identityLine('mcp')` (`constant`). `persona_text` = 839 bytes; `voice_core` sha12 aaa53d2cbc68.
- Owner folder `$HOME/.mindrian/spike-405/out/mos-spike-405/` (rebuilt 2026-11-28):

| File | Bytes | sha256 |
|---|---|---|
| mos-405-probe.mcpb | 3,329,859 | 7cc24cfc65d15d50027adbcbe1d9cf8407cb14809c8a2a8071f6db3dd8d31260 |
| mos-405-probe-plain.mcpb | 3,329,749 | 6e608c90a19c500857518708425a1a36f2f17112dcd3377765375fe6221b3dee |
| mos-405-probe-full.mcpb (not packed again) | 19,037,557 | b7b1f36b082675cfb3d4da15b8a5babf01907597ad45a27dec049a967677128c |
| mos-405-probe-plugin.zip | 21,569 | b56162588f3f335c5650ca529d6ff713907504fc98809c57a2131d1222e3444f |
| OWNER-LINES.txt (94 labels) | 998 | ff4da7fb0c29caa3954267d7ca28c228beff2b79c4e97024c62e74524104300e |
| reply-1.txt, reply-2.txt | 0 each | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |

  Folders: `probe/` (1,265 files, with gate.html, open.html, click-contract-cases.json, persona-fixture.json), `code-tab-project/` (.mcp.json, .claude/settings.json), `rooms-home-test/README.txt`, `backup/README.txt`. No `mos-405-probe-two.mcpb` (no two-server manifest validates).

## Findings F1 to F8

- F1 CLOSED (one id set in the designs r5.5 and r2.2).
- F2 OPEN for the design lane: R1 reads the first code point, so a canary-first reply fails R1. Kit answer: the scorer strips one canary word and prints `raw_r1` (PROVEN: built-in case 2 gives `raw_r1` 0 and `line_pass` true).
- F3 CLOSED by persona design r2.2.
- F4 CLOSED: HERON and OSPREY; event ae proves one channel per word.
- F5 CLOSED by persona design r2.2; the trigger sentence stays a GUESS.
- F6 OPEN for the design lane: no persona constant is in the code; the fixture records the source per block (above).
- F7 OPEN for the design lane: kit answer `s1_where` input `variant`.
- F8 CLOSED: the chat decides SP6m.

## Planner choices P1 to P17 (each applied as written)

P1 kit ids SP6q, SP6r, SP6s, SP6t. P2 the canary strip of the scorer. P3 the words HERON, OSPREY, JUNIPER, LARCH-7731. P4 the trigger sentence (GUESS). P5 the fixture fallback to the design text. P6 the input `variant` of `s1_where`; `persona_text` = mark, newline, CEDAR line. P7 `s1_desc` with the conditional line. P8 "When you call this tool: " before the voice line of `s1_open`. P9 `Approve` selected at the start of the decision card. P10 lettered steps; today's numbers stay. P11 the full extension is not packed again (sha256 equal to 405-00a). P12 the marker file name built from parts (event x2: size 0). P13 `OBSERVATIONAL` in the cells of SP6g and SP8c. P14 steps 67b and 67c after step 67. P15 the tag LAST, rule R10, no step moved. P16 line SP6i in two parts. P17 `opening_render` of `open_called` when SP6b = B.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The SP7k design text holds the literal room database file name**
- Found during: Task 4 Step 2 (the scan of the commit rule failed: check o, file legs.json).
- Issue: the plan says to copy the design leg texts "as they are"; local leg check o fails on that name in any kit file, and the plan forbids a weaker check.
- Fix: legs.json and 405-SPIKES.md say "an empty room database marker file (its name is built from parts, planner choice P12)". The code wins over the plan text.
- Files modified: legs.json, 405-SPIKES.md (finding line added). Commits 8fb7f30fb, 50d470ef9.

**2. [Rule 3 - Blocking] Event ac pad letter**
- Issue: the check "no log line holds 50 or more equal letters in a row" fails on the built check s, whose 200 character client name (183 letters a) is in a `where` log line.
- Fix: the local leg sends 100,000 letters q and checks for a run of q. Owner step 66a keeps the letters a. Commit 9d79f2a01.

### Small additions inside the contract (no scope change)

- click-contract-cases.json holds the extra keys `cards`, `seams`, and the `expect` keys `answered_via`, `saved_lines`, `first_ok`, `recorded_verdict`, `note`; the local leg checks every key against the reply, the store and the log.
- `clickContract.click` returns `replay_lookup_failed` (a design 3.5 code) when the store cannot be read, and `persistence_failed` when the insert fails.
- open.html tries `updateModelContext` also when the host capability is not declared; `sent: not tried` is shown only when the client has no such function. The `context:` line still shows the capability.
- `check production-form` runs inside `pack lite` through a child process, because the pack modes are synchronous.
- 405-00b-PLAN.md: the old If line of steps 67 to 69 moved under step 67 as the A, A-text and B lines; steps 68 and 69 point to it.
- One executor context ran all 6 tasks (the plan says a new context per task, 405-00a amendment A2, a size rule). The caller asked for the plan in one run; the context did not run out.
- STATE.md and ROADMAP.md are not updated and this SUMMARY is not staged (405-00a amendment A1; plan Limits).

## Agent runs, tokens and findings (CLAUDE.md EGM section)

- 1 executor run (this context) for Tasks 1 to 5b. Tokens: not measured by the executor. Findings: 2 new (the SP7k text against check o; the pad check against check s), both fixed in the kit.

## Known Stubs

None. `reply-1.txt` and `reply-2.txt` are empty by design (the owner pastes into them); the empty verdict cells are for plan 405-00b.

## Threat Flags

None. `s1_room_write` writes only under the scratch folder `room-rule/` (in the threat model, T-405-00c-01 and T-405-00c-08).

## Self-Check: PASSED

- Commits found: e2b2a225c, 92bdcdf1c, 9d79f2a01, 8fb7f30fb, 50d470ef9, ed4a78194; no commit deletes a file; no commit touches a path outside `.planning/`.
- New kit files tracked: click-contract-cases.json, gate.html, open.html, persona-fixture.json, score-replies.cjs, plugin/skills/probe-persona/SKILL.md.
- `local-leg.cjs --scan-only` passes with this SUMMARY in the privacy scan.

STATUS: DONE
CHANGED: commits e2b2a225c, 92bdcdf1c, 9d79f2a01, 8fb7f30fb, 50d470ef9, ed4a78194 (kit files, 405-SPIKES.md, 405-00b-PLAN.md); this SUMMARY is written and not staged.
VERIFIED: local leg 46 of 46 events, 2 recorded runs per task; unpacked extension 46 events and `check production-form` pass; negative control fails; `check stage`, `persona`, `pin`, `packed`, `rows` exit 0; Task 5b verify line passes.
UNVERIFIED: every Desktop behaviour (plan 405-00b); the 405-00b time figures are GUESS.
RISKS: the `.mcpb` sha256 changes on each pack; findings F2, F6 and F7 stay open for the design lanes.
NEXT: The main session scans and commits this SUMMARY, then asks the owner the R10 question before the session.
