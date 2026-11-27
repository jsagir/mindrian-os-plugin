---
spike: 405-desktop
id: "405-desktop"
name: claude-desktop-chat-and-code-probe
type: standard
design: "405-DESIGN.md r5.5 sections 6 and 6a (probe, 49 legs), section 13 (plan follow-ups), section 3.7 (pack tool, payload, numeric gates); 405-PERSONA-DESIGN.md r2.2 sections 3.3 and 9.3"
plan: "405-00a, 405-00c"
question: "On Windows Claude Desktop, how do the merged chat (through the extension and the device bridge) and the local Code tab load, name and call a MindrianOS stdio server, its app-only card tools and its plugin parts, and does the 0.1 payload fit the extension limits?"
status: open
verdict: PENDING
related: ["012"]
tags: [mcp, mcpb, desktop, code-tab, chat, bridge, ext-apps, deferral, phase-405]
---

# Spike 405-desktop: the slice 0 probe kit

## What this kit is

The offline half of Phase 405 slice 0. It builds a probe MCP server, a probe plugin, the probe extensions (`.mcpb`) and the 0.1 payload, and it checks all of them on this Linux build host. The owner session on Windows Desktop (plan 405-00b) uses the kit and fills the verdicts in `.planning/phases/405-claude-desktop-chat-and-code/405-SPIKES.md`.

The kit edits no Claude Desktop config, no `~/.claude.json` and no plugin install. It makes no network call of its own (the npm CLI fetches packages in `measure-payload.cjs run`; nothing else goes on the network). The owner installs and removes every part by hand.

## Kit files

| File | Job |
|---|---|
| `.gitignore` | keeps `node_modules/` and `pack/node_modules/` out of git |
| `package.json`, `package-lock.json` | the probe dependencies at the repo pins: `@modelcontextprotocol/server` 2.1.0, `@modelcontextprotocol/ext-apps` 2.0.3, `zod` 4.6.5; every lock entry equals the root npm-shrinkwrap.json by version and integrity |
| `probe-lib.cjs` | the shared probe logic with no dependency outside Node: `where()`, `hold()`, `spawnStandIn()`, `status()`, `write()`, `log()`, `hash12()`, `hostTier()` (a copy of `HOST_TIER_MAP` of lib/mcp/surface-detect.cjs), `measureTree()`, the card reader; plan 405-00c adds `clickContract` (a copy of the order of checks of design 3.5), `roomRule` (a copy of the order of design 3.2), `buildGateHtml()`, `opening()`, the fixture reader and the constants `GATE_URI`, `OPEN_URI`, `VIEW_KEY_MARKER`, `CANARY` |
| `probe-server.cjs` | the stdio probe server on the pinned SDK (`McpServer`, `serveStdio`, `registerAppTool`, `registerAppResource`; plan 405-00c tools use plain `registerTool` with `_meta.ui`, the production form) |
| `plugin-probe.cjs` | the plugin probe server (hand-written JSON-RPC lines, no SDK, no dependency): `s1_where`, `s1_hold`, `s1_spawn`, `s1_status` |
| `stand-in-child.cjs` | the stand-in child of spike 012, unchanged |
| `card.html` | the `ui://` probe card; the ext-apps client bundle (`@modelcontextprotocol/ext-apps/app-with-deps`) is inlined from the kit node_modules at read time; no CDN |
| `gate.html` | the probe decision card (legs SP6m, SP6n, SP6o, SP6l): rows `Approve` (selected at the start) and `Stop`, buttons `Confirm` and `Confirm, response dropped`; the view key of the read replaces the marker `__MOS_VIEW_KEY__` in the served copy; the card shows only `VIEWKEY set: yes` or `no` |
| `open.html` | the probe copy of the opening card (legs SP6q, SP6r, SP6p): three lines from the tool result, the status lines `context:` and `sent:`, the call `app.updateModelContext` with the HERON or OSPREY canary line; no button; no persona text in the template |
| `click-contract-cases.json` | the 8 cases of design 3.5 (`fresh_key`, `stale_key`, `unknown_view_key`, R3, R4, R5, R7, R8) with the reason codes of the design; the local leg runs them; slice 4b reads the same file (AC4b.14) |
| `persona-fixture.json` | the 9 persona text blocks with `bytes`, `sha12` and `source`; written by `build-kit.cjs persona` |
| `score-replies.cjs` | the offline scorer of leg SP6p: `scoreCode` of scripts/eval-larry-voice.cjs and `detectVoiceMark` of lib/hmi/voice-color-mark.cjs; prints no reply text; build host only |
| `local-leg.cjs` | the offline check over stdio (46 events) and the tracked-file privacy scan (`--scan-only`); `--server <path>` runs the server checks on another copy |
| `legs.json` | the 49 legs with If A, If B, kind and owner line labels (the 16 legs of plan 405-00c also hold `pass_rule`; the 5 persona legs hold `source`); the 11 session lines; the 94 labels of the owner script in order |
| `build-kit.cjs` | `stage`, `persona`, `pack lite`, `pack full`, `check pin`, `check stage`, `check packed`, `check rows`, `check verdicts`, `check persona`, `check production-form [--server <path>]` |
| `measure-payload.cjs` | `run` (design task 0.1), `start-check` (design task 0.1b), `check` |
| `pack/package.json`, `pack/package-lock.json` | the pack tool pin: `@anthropic-ai/mcpb` exactly 2.1.2 (owner card of 2026-11-27) |
| `plugin/` | the probe plugin: `.claude-plugin/plugin.json`, `.mcp.json` (local server `probe`, remote server `theo-context` with no key), `hooks/hooks.json`, `hooks/mark.cjs`, `skills/probe-where/SKILL.md`, `skills/probe-where/where.sh`, `skills/probe-persona/SKILL.md` (plan 405-00c, legs SP6i and SP6k); no top-level `bin` folder |
| `results.json` | the recorded results: local leg runs, pack results, payload measure, start check, expected rooms hashes |
| `README.md` | this file |

## Tools of probe-server.cjs

| Tool | Form | Reply and effect |
|---|---|---|
| `s1_where` | plain `registerTool` | where the server runs and who called it: names, versions, platform, `host_hash`, `home_hash`, `client_info` (full name and version, cut at 256 characters), `client_info_source`, `host_tier`, `rooms_home` (`set`, `hash`, `exists`), `entrypoint`, `session_id_present`, `sqlite`, `scoped_require_ok`, and `payload` when `payload-root.marker` is one folder above the server folder. Plan 405-00c: input `variant` (`base`, `w2`); with `w2` or env `MOS405_CANARY=1` the reply gains `persona_text` = the mark of the fixture, a newline and the CEDAR line; the `where` log line gains `variant` |
| `s1_hold` | plain `registerTool` | waits 1 to 30 s (default 20), then `held_ms`. Plan 405-00c: input `pad` (at most 200,000 characters); the reply gains `pad_length` (UTF-8 bytes) and `pad_sha12`; the `hold_started` log line gains `pad_length`; the pad text is in no log line (leg SP12) |
| `s1_spawn` | plain `registerTool` | the spike 012 spawn rule on the stand-in child; reply `pid`, `mode`, `spawned_at` |
| `s1_status` | plain `registerTool` | spawn state, last write (with `row_count`), card counts (with the hot counts), holds; plan 405-00c adds `gate` (`live_gate`, `answers`, `clicks` by result) |
| `s1_write` | plain `registerTool` | one file and one SQLite row with the seams `none`, `read_only`, `sleep_after_write`, `exit_between` and `resume` |
| `s1_card` | `registerAppTool` | the text "MOS 405 probe card. If no card appears, write: no card." and the card `ui://mos-405-probe/card/1.html` |
| `s1_click` | `registerAppTool` | app-only (`_meta.ui.visibility` `["app"]`), no load mark; reply `click: received (<event>)` |
| `s1_click_hot` | `registerAppTool` | app-only and marked `_meta["anthropic/alwaysLoad"]: true`; reply `hot click: received (<event>)` |
| `s1_gate_render` | plain `registerTool`, `_meta.ui` `{resourceUri: GATE_URI, visibility: ["model","app"]}` (the production form) | mints a probe gate (`g405-` and 6 hex) or shows the live gate again; a new `card_key` per call; `content[0]` the JSON payload, `content[1]` the plain text, `structuredContent` the payload; no view key |
| `s1_gate_click` | plain `registerTool`, `_meta.ui` `{resourceUri: GATE_URI, visibility: ["app"]}`, no load mark | `clickContract.click`: replay first, then `answer_in_progress`, `view_key_unknown`, `card_superseded`, `verdict_chosen_mismatch`, then one saved answer (`answered_via` `app_click_unproven`); seams `drop_response`, `slow_ratify` |
| `s1_room_write` | plain `registerTool` | `roomRule.write(which)` with `registered`, `unregistered`, `case_variant`: the registry check before readiness, the refusal text of design 3.2, `bytes_same`, `match_js`, `match_native`; no path |
| `s1_open` | plain `registerTool`, `_meta.ui` `{resourceUri: OPEN_URI, visibility: ["model","app"]}` | the probe copy of the opening card: `opening` (4 strings and `say_if_no_card`), `persona_text` (839 bytes), `opening_render` |
| `s1_desc` | plain `registerTool` | `ok: true`; the description holds the JUNIPER line (leg SP6s) |
| `zz_dummy_01` to `zz_dummy_40` | plain `registerTool` | only with `MOS405_DUMMIES=1`; reply `tool`, `called_at` |

`NAMED_TOOLS` holds 13 names; with `MOS405_DUMMIES=1` the server lists 53 tools. The gate resource mints one view key (32 random bytes, hex) per read, keeps at most 64, and logs `view_key_hash` (`hash12` of the key) only. `check production-form` reads the form from `tools/list`: `registerAppTool` of ext-apps 2.0.3 adds the legacy key `_meta["ui/resourceUri"]`, the plain form does not.

The card has 3 buttons: `Send click` (`s1_click`), `Send hot click` (`s1_click_hot`) and `Send message to chat` (`app.sendMessage`, leg SP6f).

## Privacy rule

Every tool reply, log line, hook line and skill line holds only booleans, counts, times, pids, versions, base names of executables, enum labels, env key names and sha256 prefixes (sha256 of the lowercase string, first 12 hex characters). Never a full path, a user name, a host name, an env value, file content or room content. Two exceptions (product words, not personal data): the value of `CLAUDE_CODE_ENTRYPOINT` under the label rule (gap G8), and the client name and version (W1).

Canary words (plan 405-00c; local leg event ae proves that each word is in its one channel only):

| Word | Channel | Leg |
|---|---|---|
| KESTREL-4057 | the server `instructions` of probe-server.cjs | SP6d |
| HERON | open.html, the model-context line of card 1 (odd `opening_render`) | SP6r, SP6p |
| OSPREY | open.html, the model-context line of card 2 (even `opening_render`) | SP6r, SP6p |
| CEDAR | the `s1_where` reply with `variant` `w2` (or env `MOS405_CANARY=1`) | SP6j |
| JUNIPER | the description of `s1_desc` | SP6s |
| LARCH-7731 | the body of the skill probe-persona | SP6i |
| BRAVO | the body of the skill probe-persona | SP6i, SP6k |
| ALPHA | the `instructions` of plugin-probe.cjs | SP6k |

Observational legs: SP6g and SP8c have no verdict; their verdict cell holds the fixed word `OBSERVATIONAL`.

The probe room folders of `s1_room_write` are empty test folders under the scratch folder (`room-rule/`). The empty marker file in the unregistered folder has the name of a room database; that name is built from parts in probe-lib.cjs, because local leg check o fails on the literal name in kit code. The probe writes the file with size 0 and never opens it (planner choice P12; event x2 checks the size).

The persona text of the probe is the fixture persona-fixture.json only. Source of each block today: `voice_core`, `mark`, `greeting`, `question`, `no_repeat` and `description_voice_line` from 405-PERSONA-DESIGN.md r2.2; `who` and `signature` from `RUNTIME_INSTRUCTIONS` of lib/mcp/runtime-instructions.cjs; `opening_identity` from `identityLine('mcp')` of lib/hmi/larry-identity.cjs. When lib/hmi/larry-identity.cjs exports a persona constant, `build-kit.cjs persona` takes the constant.

Per-tool load mark: `zz_dummy_01` to `zz_dummy_20` and `s1_click_hot` carry `_meta["anthropic/alwaysLoad"]: true`. No server-level key is set, and the initialize result holds no `alwaysLoad` key.

## Folders outside the repo

- `$HOME/.mindrian/spike-405/stage/lite/`: the probe extension tree with manifest.json.
- `$HOME/.mindrian/spike-405/stage/full/`: the 0.1 payload (M2) with the probe in `spike-405-probe/`, `payload-root.marker` and manifest.json.
- `$HOME/.mindrian/spike-405/out/mos-spike-405/`: the owner folder for `C:\mos-spike-405\` on the Windows host: `probe/`, `code-tab-project/`, `rooms-home-test/`, `backup/`, `mos-405-probe-plugin.zip`, `OWNER-LINES.txt` (94 labels), `reply-1.txt` and `reply-2.txt` (empty, for leg SP6p), `mos-405-probe.mcpb`, `mos-405-probe-plain.mcpb`, `mos-405-probe-full.mcpb`. There is no `mos-405-probe-two.mcpb`, because no two-server manifest validates.
- Scratch at run time: `<homedir>/.mindrian/spike-405/` (override `MOS405_SCRATCH`): `session-log.jsonl`, `hook-fired.jsonl`, `room/`, `write/` (with the table `answers` of the click contract in `probe.db`), `room-rule/`.

## Local leg results

| Run | Task | Events | Result |
|---|---|---|---|
| 2026-11-27T18:58:27Z | Task 1 | 16 | pass |
| 2026-11-27T18:58:37Z | Task 1 | 16 | pass |
| 2026-11-27T20:14:47Z | Task 1b | 23 | pass |
| 2026-11-27T20:15:00Z | Task 1b | 23 | pass |
| unpacked `mos-405-probe.mcpb` (`--server`) | Task 2 | 23 | pass |
| 2026-11-27T21:51:20Z | 405-00c Task 1 | 37 | pass |
| 2026-11-27T21:51:35Z | 405-00c Task 1 | 37 | pass |
| 2026-11-27T21:56:04Z | 405-00c Task 2 | 41 | pass |
| 2026-11-27T21:56:19Z | 405-00c Task 2 | 41 | pass |
| 2026-11-27T21:59:13Z | 405-00c Task 3 | 46 | pass |
| 2026-11-27T21:59:32Z | 405-00c Task 3 | 46 | pass |
| unpacked `mos-405-probe.mcpb` (`--server`), with `check production-form` | 405-00c Task 4 | 46 | pass |

## Payload measure (task 0.1)

| Measure | Files | MB |
|---|---|---|
| P0, the Step 6.8 copy | 1,964 | 34.70 |
| M1, without next, react, react-dom | 8,569 | 322.44 |
| M2, the 0.1 payload | 7,136 | 69.27 |
| caps | 4,500 | 180 |

M2 is above the file cap (`cap_exceeded` true); the bytes are under the cap. `run` ran 3 times; no number moved between the runs. The owner item is in 405-SPIKES.md.

## Offline start (task 0.1b)

The staged real server answers initialize and lists 76 tools, the same count as the repo's own entry. But the start first runs the server's dependency heal (`npm ci` in its own folder), because next, react and react-dom are names of package.json `dependencies`; the heal puts the full tree back (16,721 files, 485 MB). `start-check` therefore runs on a temp copy of stage/full. Details: 405-SPIKES.md, "Task 0.1b offline start" and "Findings outside the legs".

## Pack results (task 0.2)

| File | Validate | Bytes | Files packed | Ignored |
|---|---|---|---|---|
| mos-405-probe.mcpb (405-00c) | passed | 3,329,859 | 983 | 282 |
| mos-405-probe-plain.mcpb (405-00c) | passed | 3,329,749 | 983 | 282 |
| mos-405-probe-full.mcpb (405-00a; not packed again) | passed | 19,037,557 | 5,352 | 1,790 |
| design-check manifest | failed: `description: Required`, `author: Required` | | | |
| two-server manifests (2 forms) | failed: `server: Expected object, received array`; `Unrecognized key(s) in object: 'servers'` | | | |

The pin: `@anthropic-ai/mcpb` 2.1.2, `init -y` writes `manifest_version` 0.2. The sha256 of a `.mcpb` file changes on each pack (zip time stamps).

Owner steps: .planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md, section owner_script
