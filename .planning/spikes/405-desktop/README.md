---
spike: 405-desktop
id: "405-desktop"
name: claude-desktop-chat-and-code-probe
type: standard
design: "405-DESIGN.md r5.3 section 6 (probe, 33 legs), section 13 (plan follow-ups), section 3.7 (pack tool, payload, numeric gates)"
plan: 405-00a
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
| `probe-lib.cjs` | the shared probe logic with no dependency outside Node: `where()`, `hold()`, `spawnStandIn()`, `status()`, `write()`, `log()`, `hash12()`, `hostTier()` (a copy of `HOST_TIER_MAP` of lib/mcp/surface-detect.cjs), `measureTree()`, the card reader |
| `probe-server.cjs` | the stdio probe server on the pinned SDK (`McpServer`, `serveStdio`, `registerAppTool`, `registerAppResource`) |
| `plugin-probe.cjs` | the plugin probe server (hand-written JSON-RPC lines, no SDK, no dependency): `s1_where`, `s1_hold`, `s1_spawn`, `s1_status` |
| `stand-in-child.cjs` | the stand-in child of spike 012, unchanged |
| `card.html` | the `ui://` probe card; the ext-apps client bundle (`@modelcontextprotocol/ext-apps/app-with-deps`) is inlined from the kit node_modules at read time; no CDN |
| `local-leg.cjs` | the offline check over stdio (23 events) and the tracked-file privacy scan (`--scan-only`); `--server <path>` runs the server checks on another copy |
| `legs.json` | the 33 legs with If A, If B, kind and owner line labels; the 11 session lines; the 69 labels of the owner script in order |
| `build-kit.cjs` | `stage`, `pack lite`, `pack full`, `check pin`, `check stage`, `check packed`, `check rows`, `check verdicts` |
| `measure-payload.cjs` | `run` (design task 0.1), `start-check` (design task 0.1b), `check` |
| `pack/package.json`, `pack/package-lock.json` | the pack tool pin: `@anthropic-ai/mcpb` exactly 2.1.2 (owner card of 2026-11-27) |
| `plugin/` | the probe plugin: `.claude-plugin/plugin.json`, `.mcp.json` (local server `probe`, remote server `theo-context` with no key), `hooks/hooks.json`, `hooks/mark.cjs`, `skills/probe-where/SKILL.md`, `skills/probe-where/where.sh`; no top-level `bin` folder |
| `results.json` | the recorded results: local leg runs, pack results, payload measure, start check, expected rooms hashes |
| `README.md` | this file |

## Tools of probe-server.cjs

| Tool | Reply and effect |
|---|---|
| `s1_where` | where the server runs and who called it: names, versions, platform, `host_hash`, `home_hash`, `client_info` (full name and version, cut at 256 characters), `client_info_source`, `host_tier`, `rooms_home` (`set`, `hash`, `exists`), `entrypoint`, `session_id_present`, `sqlite`, `scoped_require_ok`, and `payload` when `payload-root.marker` is one folder above the server folder |
| `s1_hold` | waits 1 to 30 s (default 20), then `held_ms` |
| `s1_spawn` | the spike 012 spawn rule on the stand-in child; reply `pid`, `mode`, `spawned_at` |
| `s1_status` | spawn state, last write (with `row_count`), card counts (with the hot counts), holds |
| `s1_write` | one file and one SQLite row with the seams `none`, `read_only`, `sleep_after_write`, `exit_between` and `resume` |
| `s1_card` | the text "MOS 405 probe card. If no card appears, write: no card." and the card `ui://mos-405-probe/card/1.html` |
| `s1_click` | app-only (`_meta.ui.visibility` `["app"]`), no load mark; reply `click: received (<event>)` |
| `s1_click_hot` | app-only and marked `_meta["anthropic/alwaysLoad"]: true`; reply `hot click: received (<event>)` |
| `zz_dummy_01` to `zz_dummy_40` | only with `MOS405_DUMMIES=1`; reply `tool`, `called_at` |

The card has 3 buttons: `Send click` (`s1_click`), `Send hot click` (`s1_click_hot`) and `Send message to chat` (`app.sendMessage`, leg SP6f).

## Privacy rule

Every tool reply, log line, hook line and skill line holds only booleans, counts, times, pids, versions, base names of executables, enum labels, env key names and sha256 prefixes (sha256 of the lowercase string, first 12 hex characters). Never a full path, a user name, a host name, an env value, file content or room content. Two exceptions (product words, not personal data): the value of `CLAUDE_CODE_ENTRYPOINT` under the label rule (gap G8), and the client name and version (W1).

Canary word: the server `instructions` say `KESTREL-4057` (leg SP6d). The word is in no tool name, description, reply or card.

Per-tool load mark: `zz_dummy_01` to `zz_dummy_20` and `s1_click_hot` carry `_meta["anthropic/alwaysLoad"]: true`. No server-level key is set, and the initialize result holds no `alwaysLoad` key.

## Folders outside the repo

- `$HOME/.mindrian/spike-405/stage/lite/`: the probe extension tree with manifest.json.
- `$HOME/.mindrian/spike-405/stage/full/`: the 0.1 payload (M2) with the probe in `spike-405-probe/`, `payload-root.marker` and manifest.json.
- `$HOME/.mindrian/spike-405/out/mos-spike-405/`: the owner folder for `C:\mos-spike-405\` on the Windows host: `probe/`, `code-tab-project/`, `rooms-home-test/`, `backup/`, `mos-405-probe-plugin.zip`, `OWNER-LINES.txt`, `mos-405-probe.mcpb`, `mos-405-probe-plain.mcpb`, `mos-405-probe-full.mcpb`. There is no `mos-405-probe-two.mcpb`, because no two-server manifest validates.
- Scratch at run time: `<homedir>/.mindrian/spike-405/` (override `MOS405_SCRATCH`): `session-log.jsonl`, `hook-fired.jsonl`, `room/`, `write/`.

## Local leg results

| Run | Task | Events | Result |
|---|---|---|---|
| 2026-11-27T18:58:27Z | Task 1 | 16 | pass |
| 2026-11-27T18:58:37Z | Task 1 | 16 | pass |
| 2026-11-27T20:14:47Z | Task 1b | 23 | pass |
| 2026-11-27T20:15:00Z | Task 1b | 23 | pass |
| unpacked `mos-405-probe.mcpb` (`--server`) | Task 2 | 23 | pass |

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
| mos-405-probe.mcpb | passed | 3,316,325 | 979 | 282 |
| mos-405-probe-plain.mcpb | passed | 3,316,215 | 979 | 282 |
| mos-405-probe-full.mcpb | passed | 19,037,557 | 5,352 | 1,790 |
| design-check manifest | failed: `description: Required`, `author: Required` | | | |
| two-server manifests (2 forms) | failed: `server: Expected object, received array`; `Unrecognized key(s) in object: 'servers'` | | | |

The pin: `@anthropic-ai/mcpb` 2.1.2, `init -y` writes `manifest_version` 0.2. The sha256 of a `.mcpb` file changes on each pack (zip time stamps).

Owner steps: .planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md, section owner_script
