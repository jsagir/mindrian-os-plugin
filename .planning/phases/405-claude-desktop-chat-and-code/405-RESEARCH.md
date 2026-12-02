---
phase: 405
kind: EGM elephant research (facts only)
date: 2026-11-27
base: main 1331fdeca (worktree /home/jsagi/dev/MindrianOS-Plugin-release), repo version 2.0.0-beta.94 (node lib/core/repo-version.cjs)
also_read: branch work/367-graph-writes-itself at 8cb094add (worktree /home/jsagi/dev/MindrianOS-Plugin-367, not on main, 32 commits ahead); marketplace repo ~/dev/mindrian-marketplace at 1ea4383 (beta.93)
corrections: r1 rows corrected after Goldfish round 1 are marked CORRECTED with the reviewer id
rules: every fact has a file:line or a source URL. GUESS marks a guess. UNVERIFIED marks a claim not run here.
---

# 405 RESEARCH: MindrianOS on the Desktop merged chat and the Desktop Code tab

## 0. Correction carried into 405 (not edited in 367)

`.planning/phases/367-newborn-room-graph-connected-no-repair/367-CONTEXT.md:35` says "Three surfaces: CLI (hooks), Desktop and Cowork (MCP only, no hooks)". This is wrong for the Desktop Code tab in a local session: that session is full Claude Code and runs plugin hooks (https://code.claude.com/docs/en/desktop; https://support.claude.com/en/articles/13837440, radar Q3). The correct split for 405 is by place, not by app: local Claude Code (CLI, local Code tab, Remote Control) has hooks; the merged chat, web and mobile have no plugin hooks; cloud Code sessions have no local disk. 367-DESIGN.md section 13 (branch) already treats the merged chat as the Desktop bridge row. This correction is recorded here only, per the coordinator.

## 1. How the plugin reaches Desktop today

| Fact | Evidence |
|---|---|
| Two marketplace entries: `mos` (npm source, CLI) and `mos-desktop` (relative path `./plugins/mos-desktop`), plus `get-mindrian` (installer skill only). | ~/dev/mindrian-marketplace/.claude-plugin/marketplace.json (read with python, entries 0-2) |
| Release Step 6.8 builds the Desktop copy from `npm pack` minus `bin/` and `lib/ui-shell/dist`. | scripts/release.sh:1022-1029, :1085; scripts/release-lib/build-desktop-artifact.cjs:91-94 (DESKTOP_DROPS) |
| The builder refuses a top-level `bin/`, a runtime `bin/` reference, more than 4,500 files, more than 180 MB, a deflate ratio over 50:1, and a version mismatch. | build-desktop-artifact.cjs:156-221 (checkPayload), :66-79 (six bin patterns) |
| The Desktop copy keeps `hooks/`, `agents/`, `.mcp.json` and the mod (`hooks/mos-face.json`). Only `bin/` and the UI dist are dropped. | build-desktop-artifact.cjs:94; ls ~/dev/mindrian-marketplace/plugins/mos-desktop (agents, hooks, scripts, skills present) |
| The repo still has a top-level `bin/` with forwarding shims (8 lines each) and `bin/cli.js` (291 lines). The real executables live in `scripts/`. | bin/mindrian-mcp-server.cjs:4-8; `wc -l bin/*` |
| `.mcp.json` declares `mindrian-os` (scripts/mindrian-mcp-server.cjs) and `mindrian-brain` (scripts/mindrian-brain-mcp-client.cjs), both `alwaysLoad: true`. The Desktop copy has the same file. | .mcp.json:3-12 (alwaysLoad at :6 and :11); ~/dev/mindrian-marketplace/plugins/mos-desktop/.mcp.json |
| plugin.json names two hook files, `hooks/hooks.json` and `hooks/mos-face.json` (a mod with `modules`). | .claude-plugin/plugin.json:13-16 |
| 369.1 observed on a real Desktop: `mos-desktop` installs; rooms listed in Cowork; servers connected in the Code tab; Chat shows skills without room tools. No Desktop log line proves the install. | ~/MindrianRooms/rethinking-mindrianos/research/2026-10-04-phase-369.1-desktop-plugin-install-close-out.md ("What was and was not proven") |
| 369.1 D-09 scope truth: tools in Cowork and the Code tab, skills and commands in Chat; a `.mcpb` extension for Chat was named as a follow-up seed. No such seed exists in `.planning/seeds/`, and no `.mcpb` code exists in `scripts/` or `lib/`. | same close-out, follow-on (9); `grep -rli mcpb .planning/seeds scripts lib` (no hit) |
| First connection on a fresh machine self-installs dependencies (11 to 26 s on the 369.1 host); until then the server answers one status tool. | 369.1 close-out ("What was measured"); scripts/mindrian-mcp-server.cjs:103-113 (install responder) |
| `/mos:setup` already has a Desktop route: it prints a `claude_desktop_config.json` snippet for `mindrian-os` only, with `env.MINDRIAN_ROOM` set to `{cwd}/room`, and offers to merge it into the Linux or macOS config path. No Windows path. No `mindrian-brain` entry. | commands/setup.md:68-83, :121 |
| The get-mindrian installer routes every Desktop user to Customize > Plugins > `mos-desktop` and to the Code tab or Cowork with a local folder ("Use an existing folder"). On a merged account new Cowork tasks run in the cloud (radar 2026-10-06 row), so the Cowork leg of that copy is out of date. | ~/dev/mindrian-marketplace/plugins/get-mindrian/skills/get-mindrian/SKILL.md:189-198 (B0-B9) |

## 2. How the MCP server learns its surface and its room

### 2.1 Surface

- `detectSurface()` runs once at module load (scripts/mindrian-mcp-server.cjs:180). Order: `MINDRIAN_TRANSPORT`, `CLAUDE_SURFACE`, `COWORK_SESSION_ID` or a `/sessions` directory, `CLAUDE_CODE_ENTRYPOINT === 'cli'`, non-TTY stdin with `argv.length <= 2` (desktop), TTY (cli), default desktop. lib/mcp/surface-detect.cjs:39-84.
- Capability map: `cli {hooks: true, apps: false}`, `desktop {hooks: false, apps: true}`, `cowork {hooks: false, apps: true, tasks: true}`. lib/mcp/surface-detect.cjs:26-30.
- The enum has three values only: `cli | desktop | cowork`. It cannot name the merged chat bridge, the local Code tab, or a cloud Code session. Same three values in lib/core/memory-ops.cjs:572 (scaffold_log surface) and lib/core/research-planner/sr-entry.cjs:60 (`SURFACES`). A second, two-value axis `cli | mcp` exists in lib/core/feyminto/next-move.cjs:201, :231, :462, :542 and lib/core/navigation-engine.cjs:1212, :1242.
- A second detection axis, `detectHostTier(clientInfo)` (lib/mcp/surface-detect.cjs:186-207, map HOST_TIER_MAP :135-164), runs per call after initialize; it maps `claude-ai` to `claude-desktop` tier0 and any `claude.?code` name to tier1. The no-second-detector rule is at :102-106. On 2026-era connections `getClientVersion` is null; the identity reader is `readClientIdentity` (:250-270).
- Write path flag: every governed write first calls `isWritePathEnabled` (lib/mcp/mcp-first-flag.cjs:131-145). It returns false for an unknown client name unless `MINDRIAN_MCP_FIRST` names the surface. `HINT_SURFACES` knows only cli, desktop, cowork (:148). The client name a bridged server receives is UNVERIFIED; if it is not `claude-ai` or a Claude Code name, every bridged write returns `write_path_disabled` (Goldfish IR-M6, CD-M2).
- GUESS: a local Code-tab session does not set `CLAUDE_CODE_ENTRYPOINT=cli` (the statusline detector carries the same assumption, lib/statusline/surface-detect.cjs:63-70; it also reads `CLAUDE_DESKTOP=1`, :57-59). If so, the server in the local Code tab resolves to rule 5 `desktop` with `hooks: false`. CORRECTED (Goldfish CD-M1): lib/core/arbitration.cjs:152-160 is not reached in production: navigation-engine.cjs:1598 passes `ctx.arbitration_inputs`, and no caller sets it. The real consumer of the capability map is lib/mcp/capability-registry.cjs:20-24, :50-56: `apps: true` registers the MCP App views (room-dashboard and others) through scripts/mindrian-mcp-server.cjs:288. A Code-tab misdetect therefore keeps the app views on; it does not switch off hooks (hooks are the host's). UNVERIFIED (spike SP5).
- Server stderr prints the detected surface at start: scripts/mindrian-mcp-server.cjs:658 (normal stdio start; :409 is the express-missing fallback). This is the cheapest probe for SP5.
- `fallbackRoomDir` is `path.resolve(MINDRIAN_ROOM || './room')` (scripts/mindrian-mcp-server.cjs:190), so `boot-fallback` exists even with no pin: it is `<cwd>/room`.

### 2.2 Room

- One resolver: `resolveMcpSessionRoom` (lib/mcp/session-room.cjs:158-203). Sources: `session.primary`, `room-root` (write only, cwd walk-up), `reg.active`, `boot-fallback` (`MINDRIAN_ROOM`), `cwd`, `none`.
- Write authority: `resolveMcpWriteRoom` (lib/mcp/session-room.cjs:285-377) refuses `reg.active` when the session has an id (typed `no_bound_room`, :143-145), accepts `boot-fallback` when the directory exists, refuses `none`.
- Session id: `resolveEffectiveSessionId` = explicit, then `extra.sessionId`, then `CLAUDE_CODE_SESSION_ID`, then the stdio process key. lib/core/session-binding.cjs:176-182.
- Desktop exports no session id. The stdio server mints one process key `stdio-<pid>-<hex>` at serve time. lib/core/session-binding.cjs:194-203; registered on the stdio serve paths only, scripts/mindrian-mcp-server.cjs:147-155, :406, :655.
- The test of that rule assumes one server process per Desktop window ("two Desktop windows (two server processes, one rooms home)"). tests/test-desktop-stdio-session-binding.cjs:35, :514-528. GUESS: in the merged chat the Desktop app may spawn one config server process and share it across conversations; then every conversation on that computer shares one binding. UNVERIFIED (spike SP4).
- The `/mos:setup` snippet pins `MINDRIAN_ROOM` (commands/setup.md:77). A pin makes `boot-fallback` a write target for every conversation that has not bound (session-room.cjs:248-262 comment, :296-300). SEED-039 records the global-active-room race (.planning/seeds/SEED-039-per-session-room-binding-and-multi-session-reconciliation.md).
- `room_bind` is registered at lib/mcp/tool-router.cjs:2272. `room_list` at lib/mcp/tools/room.cjs:104-109 (its description scripts the first-activation loop).

### 2.3 Server instructions

- The server sends one instructions text at initialize: lib/mcp/runtime-instructions.cjs:35-39, wired at scripts/mindrian-mcp-server.cjs:230-240. It says "assume no hooks, shell or subagents" on every surface, the CLI included, and scripts the loop: room_list, room_bind, context_assemble, room_startup, room-dashboard, suggest_next after work, gate_render for forks, stop_gate_check after filing.
- UNVERIFIED: whether the merged chat forwards a bridged server's `instructions` to the cloud model (spike SP6).

## 3. Hooks: what the CLI gets and what the merged chat lacks

All rows read from hooks/hooks.json (parsed with python on 2026-11-27). Purpose from the script header lines. "MCP equivalent" names a tool the model must call; none of them runs without a model call.

| Event, matcher | Script | What it does | MCP-side equivalent today | Gap in the merged chat |
|---|---|---|---|---|
| SessionStart | scripts/session-start (via hooks/run-hook.cmd) | Loads room context into additionalContext; spawns the 367 runner (scripts/session-start:135, on main) | context_assemble (lib/mcp/tools/context.cjs:99), room_startup (lib/mcp/tools/startup.cjs:21) | Pull only, and only when the model follows the instructions at first activation |
| SessionStart | sessionstart-coordinator.cjs | One owner of SessionStart output, 2000-char budget (header lines 4-10) | none | No budgeted push |
| SessionStart | sessionstart-npm-reconcile, post-update-preflight, reference-now-seed, check-pending-breakthrough, check-pending-ambiguous, gsd-graph-derive-drain, agentshield-sessionstart-scan | Update, seed, pending-card and derive-drain chores | install responder covers first install only (mindrian-mcp-server.cjs:103-113) | No pending-card surfacing at start |
| UserPromptSubmit | intent-classifier.cjs | Per-turn NAVIGATION DECISION block (:1050, budget 1100 B at :1413); memory_event rows `reach_presented` and `gate_reached` (:2791, :2852) | suggest_next (lib/mcp/tools/sensors.cjs:466), reach_candidates (:548), memory_event (lib/mcp/tools/graph.cjs:260) | No per-turn push; no per-turn memory row |
| UserPromptSubmit | admin-command-gate, first-install-router, brain-derivation-drain, jtbd-update, auto-explore-drain | Admin gate, first-contact moment, Brain derive drain, JTBD inference, auto-explore offers | none | Missing |
| PreToolUse Write/Edit | write-scope-check | Write-scope guard into rooms | resolveMcpWriteRoom refusal on MCP writes (session-room.cjs:285) | Covers MCP writes only; host file writes in the cloud sandbox are not guarded |
| PreToolUse brain matchers (incl. `claude_ai_Theo*`, `pws-brain-mcp`) | part8-egress-guard-hook.cjs | Part 8 egress classifier before a Brain call | In-process guard in lib/core/brain-client.cjs:484-500 (callTool), :821, :1361, :1397, used by scripts/mindrian-brain-mcp-client.cjs | See section 4 |
| PreToolUse gate_answer | card-before-answer-hook.cjs | Stops the model answering a gate for the navigator | CORRECTED (Goldfish CD-M6): not hook-only. gate_answer refuses a relayed answer to an elicitation card that the navigator dismissed, reason `card_pending` (lib/mcp/tools/gate.cjs:1652-1675), unless the answer came by browser nonce or equals the accepted dialog choice; it records `answered_via` (`browser_nonce` or `mcp_relayed`, lib/mcp/answer-route.cjs:39; gate.cjs:1719) | Open gap: a card drawn on the text rung (no elicitation, no browser) has no server-side check that a human chose |
| PreToolUse WebSearch/WebFetch/Tavily | web-credential-guard-hook.cjs | Credential guard on web egress | none | Missing |
| PreToolUse Write | review-contract-hook.cjs | Review contract on writes | artifact_file pre-write review contract (lib/mcp/tools/views.cjs:248-251, Phase 370 comment) | Covered for artifact_file |
| PostToolUse Write/Edit | post-write, frontmatter-schema-validator, async-artifact-auto-commit, memory-completion-detector, auto-explore-fingerprint, gsd-artifact-graph-hook, memory-artifact-graph-hook | Classify, validate, commit, index host-tool writes | artifact_file indexes its own filing (views.cjs:592-597) | Host-tool writes in chat are not indexed (and land in the cloud VM, GUESS) |
| PostToolUse brain matchers | brain-response-sanitize-hook.cjs | Redacts user-data echo in Brain responses | none found in the shim path (not searched in full) | Missing in chat |
| PostToolUse AskUserQuestion (branch only) | scripts/card-answer-ledger.cjs | 367 OR-1: an answered CLI card lands as a confirmed decision | gate_answer approve writes a decision node (gate.cjs:1612) | Branch only; CLI only by design |
| Stop | on-stop | STATE.md, close-out, spawns 367 runner (scripts/on-stop:56, on main) | stop_gate_check (lib/mcp/tools/stop-gate.cjs:43; "owns the server-side business close-out" in its description) | Pull only |
| Stop | check-card-fire, check-voice-style, ambient-stop, gsd-graph-derive-sweep | Card-fire enforcement, voice log, ambient trigger, derive enqueue | none (arbitration says not_applicable, arbitration.cjs:152-160) | Missing |
| SessionEnd, PreCompact, PostCompact, FileChanged, CwdChanged, SubagentStop, TaskCompleted | session-end-presence and run-hook.cmd handlers | Presence, compaction memory, file and cwd events | session-catchup registerShutdownHandler (mindrian-mcp-server.cjs:146) | Missing |
| Mod | hooks/mos-face.json `modules` | Side panel / face mod | none | Missing |

367 on branch (to land before 405): lib/mcp/graph-catchup-spawn.cjs wraps `s.registerTool` and spawns scripts/graph-catchup.cjs detached after every GOVERNED call (graph-catchup-spawn.cjs:40 GOVERNED, :113 PURE_READ, :138-146 spawnRunner, :175-182 room via classifyMcpWriteRoom, skip on `source === 'cwd'`, :208-235 install). Installed in the server by plan 12 (commit f8670d246). S1 verdict "detached" for Desktop legs A1 and A2 (commit bb7baab1f; 367-DESIGN.md section 13 on the branch). This is the only MCP-side duty that runs without the model asking for it.

## 4. Part 8 egress guard

- Hook: scripts/part8-egress-guard-hook.cjs, PreToolUse with matchers for mindrian-brain, pws-brain-mcp, theo, theo-context, claude_ai_Theo*, claude_ai_PWS_Brain, and any `__brain_*` tool (hooks/hooks.json, PreToolUse row 2).
- In-process: lib/core/brain-client.cjs requires lib/core/part8-egress-guard.cjs on the callTool path (:491), the query path (:821), the Theo verdict path (:1361, :1397), hats (:2336) and validation (:2449). The `ambiguous` disposition differs by a stated decision: the hook renders a card, the in-process guard discloses and proceeds or returns `sprouts_required` (:475-487).
- The guarded shim is scripts/mindrian-brain-mcp-client.cjs. Without `CLAUDE_CODE_SESSION_ID` it builds no shape packet and checks the lexicon against the machine-global active room, `lexicon_scope: machine_global` (doc comment :110-125, function `sessionRoomShape` :127-149; lexicon resolver lib/core/part8-room-lexicon.cjs:276). brain-client also requires the guard at :3217. The stdio process key is module state and is deliberately not inherited by children (lib/core/session-binding.cjs:184-187), so a sibling server cannot read it.
- Server instructions budget: lib/mcp/runtime-instructions.cjs:10-27 sets 2000 bytes; the served length measured on 2026-11-27 is exactly 2000 bytes (`node -e "...Buffer.byteLength(RUNTIME_INSTRUCTIONS)"`). lib/mcp/no-instructions.test.cjs freezes BOUNDARIES; tests/test-359-prose-budget.cjs guards the budget; scripts/build-harness-manifest.cjs:172, :186-189 digests the file. Any added byte needs a trim.
- In the merged chat: the shim is a plugin local MCP server, so the chat ignores it (radar Q1, https://claude.com/docs/plugins/platform-support). It reaches the chat only as a `claude_desktop_config.json` server or an extension, and `/mos:setup` does not offer that entry (commands/setup.md:68-83). Account connectors such as a claude.ai Theo connector run with no MindrianOS code on the path, so neither guard applies there. Conclusion: in the merged chat today, Part 8 holds only by instruction text (runtime-instructions.cjs:39), not by code.

## 5. Skills and commands that assume a shell, hooks or the plugin root

Counts on main (125 skills/*/SKILL.md, 113 commands/*.md), `grep -l`:

| Pattern | Skills | Commands |
|---|---|---|
| `Bash` anywhere | 111 | 109 |
| `allowed-tools` line naming Bash | 110 | 9 |
| `${CLAUDE_PLUGIN_ROOT}` path | 104 | 98 |
| a fenced bash block | 70 | not counted |
| `node -e` | 15 | 14 |
| `./lib/core` | 2 | 2 |
| `AskUserQuestion` | 112 | not counted |
| any of Bash, node -e, ./lib/core, CLAUDE_PLUGIN_ROOT | 120 | 111 |
| names a mindrian-os MCP tool (room_bind, artifact_file, the tool prefix, "MCP tool") | 22 | 19 |

Examples:
- skills/lean-canvas/SKILL.md:28 `allowed-tools: Read Write Bash Glob AskUserQuestion`; :63-64 read `references/` through `${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?... or run from Claude Code.}}`.
- skills/ignite/SKILL.md:70-73 reads the registry with `node -e "require('${CLAUDE_PLUGIN_ROOT}/lib/core/room-chooser.cjs')..."`; :84 runs `bash .../scripts/room-registry set-active`.
- skills/rooms/SKILL.md:83, :175, :241, :251, :258 run `scripts/room-registry`, `resolve-room`, `update-icm-index`, `compute-state` in bash.

What this means, by place:
- Merged chat: the cloud sandbox has a shell (Cowork work runs there, https://support.claude.com/en/articles/13364135), but it is not the user's computer. GUESS: `CLAUDE_PLUGIN_ROOT` is unset there, so the `:?` guard stops the command with "run from Claude Code" (an honest failure). If it is set (a synced plugin in a cloud session, Claude Code 2.1.304 changelog), `scripts/room-registry create` would build a room inside the cloud VM that the user never sees. UNVERIFIED (spike SP1).
- Only 22 of 125 skills name an MCP room tool. So at least 98 skills have no written MCP path for room work in a hookless place (125 minus 22, by grep; the exact number of skills that need a room is not counted).

## 6. Write path to room.db and read-back

- One SQL door: lib/core/navigation.cjs (`logMemoryEvent` :143, `openRoomDbForCaller` :655, `confirmNode` :718, `fileEvidenceWithReadback` :805).
- `artifact_file` (lib/mcp/tools/views.cjs:537-600): calls `writePathRefusal` first (:559), resolves the write room (:564), opens room.db with `probeWrite` (:576), writes the file through `writeFileContained` (:284), then rewrites its frontmatter with `injectArtifactId` (:287-292), logs `mcp_client_event_logged` (:319), writes a reasoning claim node (:335-415), then indexes the artifact (:592-597) and sets `partial: true` when the index or the claim failed. It does not read the file or the rows back. No content hash is returned. The bytes on disk differ from the bytes sent whenever frontmatter is present (Goldfish CD-B1).
- A read-back primitive exists: lib/core/navigation/file-evidence-readback.cjs (header :1-44, function :72-166) writes an EvidenceClaim plus an INFORMS edge in one transaction and reads the row back, returning `{ok: false, reason}` when it did not land. Its assertions are inline and EvidenceClaim-specific (:118-148), not exported (:246). Callers: lib/workflow/dial-close-reach.cjs:169, lib/core/research-planner/filing.cjs:655, lib/core/recovery/controller.cjs:417, scripts/dominant-design-research.cjs:305. Not used by artifact_file, claim_write, memory_event, graph_write or gate_answer.
- Other writer locations (Goldfish CD-M12): `room_create` is lib/mcp/tools/startup.cjs:11 (birth through lib/mcp/startup-operations.cjs:44-86, which already returns a creation receipt with `answered_via`); `graph_write` is lib/mcp/tools/graph.cjs:217; `memory_event` graph.cjs:260; `claim_write` lib/mcp/tools/claim.cjs:97 (write room :132). `resolveMcpWriteRoom` has 13 call sites. `room_create` and `room_bind` do not call it (Goldfish CD-B2).
- `room_changes` (lib/mcp/tools/feed.cjs:152) needs `collection` (:157), carries an `epoch` guard (:133, :159) and answers only a bound or operator-pinned room (:60-70). The change-log head is readable with `navigation.readChangeLogMeta` (lib/core/navigation.cjs:681).
- `logMemoryEvent` accepts only the frozen EVENT_TYPES set (lib/core/navigation/memory-events.cjs:10).
- `set-active` in room switching has a registry read-back (lib/mcp/tool-router.cjs:2120-2140).
- A change feed exists for a later check: `room_changes` (MCP tool; collections nodes, relations, artifacts, decisions, activity, cursor `change_seq`). A model can use it to confirm a write after a lost response.
- Radar fact: Claude Code 2.1.300 fixed cloud-session Write/Edit that reported success for a local path where the file never arrived (https://code.claude.com/docs/en/changelog). That defect was in the host file tools. An MCP server on the user's computer writes with its own `fs` calls; GUESS: the bridge risk for it is a lost or late tool response, not a false success. UNVERIFIED (spike SP2).

## 7. Capability matrix

Legend: WORKS, DEGRADED (partial or pull-only), MISSING. "Bridge" = a `claude_desktop_config.json` server (or extension) reached through the open Desktop app, field-observed as `mcp__remote-devices__<server>__<tool>` (radar "Field evidence"). Web and mobile assume a linked computer with Desktop open where noted.

| Capability | CLI | Desktop Code, local | Desktop Code, cloud | Merged chat with bridge | Web / mobile |
|---|---|---|---|---|---|
| Larry voice and first reply | WORKS: SessionStart context + runtime-instructions.cjs:35-36; voice log Stop hook | WORKS (same hooks; GUESS that hooks.json loads, radar Q3) | DEGRADED: only synced skills, if any (support 13837440) | DEGRADED: instructions only if the bridge forwards them (UNVERIFIED, SP6); skills load | DEGRADED: as merged chat when linked; skills only when not |
| Room bind | WORKS: CLAUDE_CODE_SESSION_ID (session-binding.cjs:176-182) | WORKS (GUESS: CLAUDE_CODE_SESSION_ID exported, SP5) | MISSING: no local disk (cloud-environments page) | DEGRADED: one stdio process key (session-binding.cjs:194-203); may be shared across chats (SP4) | DEGRADED if linked, else MISSING |
| Context at turn start | WORKS: session-start, coordinator | WORKS | MISSING | DEGRADED: pull via context_assemble, room_startup at first activation only (runtime-instructions.cjs:37) | as merged chat |
| Per-turn memory_event | WORKS: intent-classifier.cjs:2791, :2852 | WORKS | MISSING | MISSING: only when the model calls memory_event or artifact_file (views.cjs:319) | MISSING |
| Navigation block | WORKS: intent-classifier.cjs:1050 | WORKS | MISSING | DEGRADED: suggest_next on request (sensors.cjs:466) | as merged chat |
| Gate cards | WORKS: gate_render + AskUserQuestion + card-before-answer hook + check-card-fire | WORKS (GUESS) | MISSING (no room to record) | DEGRADED: gate_render ladder (gate.cjs:1412); an elicitation card is protected (card_pending, gate.cjs:1652-1675); a text-rung card has no human check | as merged chat |
| Filing with read-back | DEGRADED: filing + index, no read-back (views.cjs:592-597) | DEGRADED (same) | MISSING | DEGRADED: same, plus a lost-response risk (SP2) | as merged chat |
| Graph catch-up (367) | WORKS: on-stop:56, session-start:135 (main) | WORKS (same hooks) | MISSING | DEGRADED until 367 plans 11-12 merge; then WORKS on governed calls while Desktop is open (graph-catchup-spawn.cjs:175-235) | as merged chat |
| Part 8 guard | WORKS: hook + in-process | WORKS | MISSING on account connectors | DEGRADED: in-process only if mindrian-brain is a config server (not offered, setup.md:68-83); MISSING on account Theo connectors | MISSING on connectors |
| Theo calls | WORKS (guarded shim) | WORKS | DEGRADED: account connector, unguarded | DEGRADED: as Part 8 row | DEGRADED |
| Statusline / side panel | WORKS: statusline + mos-face mod (plugin.json:13-16) | DEGRADED (GUESS: no terminal statusline; mods UNVERIFIED) | MISSING | MISSING: status_read on request only | MISSING |
| Dashboards | DEGRADED: CLI apps false (surface-detect.cjs:27); browser shell | DEGRADED: the misdetect (2.1) keeps app views registered (capability-registry.cjs:50-56); rendering in the Code tab UNVERIFIED | MISSING | DEGRADED: room-dashboard MCP App (app-views.cjs:324-326) through the bridge UNVERIFIED (SP6) | DEGRADED: mobile renders MCP Apps from remote connectors (radar 2026-03-25); bridged UNVERIFIED |
| Research runs | WORKS: quick in server, deep in Claude Code (research_run description) | WORKS | MISSING (nowhere to file) | DEGRADED: quick only; deep needs Claude Code | as merged chat |
| Eureka | WORKS (uv, /mos:eureka enable) | WORKS | MISSING | DEGRADED: engine tools run on the Desktop host only if enabled earlier from a shell | as merged chat |

## 8. UNVERIFIED list

Carried from the radar (.planning/quick/261127-hdl-surface-model-cowork-merged-into-chat/claude-surface-radar.md, "UNVERIFIED"):
1. Which component column (Chat or Cowork) the merged consumer conversation follows after it starts a Cowork task.
2. Whether a plugin-bundled stdio server runs on the user's computer (bridge) or in the cloud VM in a merged-chat cloud task.
3. The tool prefix `mcp__remote-devices__<server>__<tool>` and the names "remote devices" and "device bridge" (one Windows machine only).
4. The behaviour of a merged-chat task when Desktop quits mid-tool-call (two primary pages differ).
5. to 10. Dates and undated pages (radar items 5-10); not load-bearing for 405.
11. The MindrianOS install shape on claude.ai (no upload test run).

New in 405:
12. Whether one config stdio server process serves all merged-chat conversations on a computer, or one per conversation (decides SEED-039 exposure on the bridge). SP4.
13. Whether the local Code tab sets `CLAUDE_CODE_ENTRYPOINT=cli` and exports `CLAUDE_CODE_SESSION_ID` to plugin MCP children, and whether hooks.json fires there. SP5.
14. Whether the merged chat forwards a bridged server's `instructions` and renders its MCP Apps (`ui://`). SP6.
15. Whether a bridged tool call that loses its response leaves the write on disk (expected yes, since the server writes locally) and whether the model sees an error or a hang. SP2.
16. Whether `CLAUDE_PLUGIN_ROOT` is set inside the merged-chat sandbox, and so whether skill bash blocks would run against cloud-VM files. SP1.
17. Where Desktop's Customize install puts the `mos-desktop` files on disk, and whether lib/core/active-plugin-root.cjs (precedence at its header :14-25, which looks for `mos@mindrian-marketplace`) finds it. SP5.
18. Whether a `.mcpb` desktop extension appears through the bridge with the same prefix and survives a Desktop quit. SP7.
19. 367 plan 11 census and wrapper behaviour on the bridge: proven by unit tests on the branch (commits cb0dacf40, f2a867be4); not observed end to end in a merged chat. jsagi-42 owns it.
20. The count of brain-response-sanitize equivalents in the shim path (searched only for `sanitize` in scripts/mindrian-brain-mcp-client.cjs; no hit found).

## 9. Facts added for design r5.2 (read on 2026-11-27 in the 405 worktree; PROVEN unless marked)

Tool result shape:
- `textResponse` in lib/mcp/tools/gate.cjs:79-83 returns `content: [{type: 'text', text: JSON.stringify(payload, null, 2)}]` and `structuredContent: payload`. In lib/mcp/tools/sensors.cjs:219-223 it returns the same `content` and no `structuredContent`.
- 43 files under tests/ run `JSON.parse` on `content[0].text` (grep `JSON\.parse\([^)]*content\[0\]\.text`).
- The views read `structuredContent` first, else the first text item parsed as JSON: lib/mcp/app-html/decision.html:54-58, lib/mcp/app-identity.js:32-33. No repo code reads `content[0]` as prose.
- The gate_render ok payload is `{ok, gate_id, renderer, rendered, card, approving}` plus `mirror_of` and `answer` when present (gate.cjs:1590-1607).
- The decision view calls gate_answer itself today and derives the verdict in the view (decision.html:142-155); gate-app.cjs:5-7 registers `ui://mindrian-os/decision/v1.html` with `visibility: ['model', 'app']`.

Gate path:
- gate_render: `options` is `z.array(...).min(1)`, required (gate.cjs:1427); a live caller-given `gate_id` returns `gate_id_in_use` (:1463-1465).
- gate_answer: the handler is an inline closure (gate.cjs:1623); `verdict` is required (:1620); `answeredVia = answerRoute.routeOf(extra, gate_id)` (:1630); the `card_pending` test is at :1661.
- `_answerWithoutLiveGate` (gate.cjs:700) returns `ok: true, replayed: true, already_answered: true` with the recorded verdict, chosen ids and the recorded `answered_via` for an answered gate. A second answer is a replay, not a refusal.
- `routeOf` returns `browser_nonce` or `mcp_relayed` only (lib/mcp/answer-route.cjs:88-105); `confirmReason` has two branches (:110-113).
- lib/mcp/gate-ledger.cjs exports `mintGate` (:114), `liveCountFor`, `isGateLive`, `consumeGate`, `peekGate`, `releaseGate`, `ledgerSessionKey` (:91). It holds no card key.
- `detectGateCapabilities` computes `appDeclared` (gate-render.cjs:179) and returns `{elicitation, elicitation_declared, claudeCode}` only (:199-202). gate-render.cjs requires the F.8 and F.9 renderers and the selector dispatcher (:48-50). Its AskUserQuestion rung sets `contract.verbs` and `contract.superset_options` with ids on top of the F.8 renderer output (:552-588).
- Minters, re-read: approval-gate.cjs:44 (ledger mint :99; callers research.cjs:229, :402, :436 and tools/eureka-capability-jobs.cjs:321); never-do-gate.cjs:183; room-readiness-gate.cjs:85 `mintRecoveryGate` (mint :140); chain.cjs:635 through `_mintResumeLedger` (:189-191); startup-operations.cjs:29 `mintCard` (mint :40; callers :54, :97); tool-router.cjs:1882; sensors.cjs:737; lib/core/research-planner/canon-release.cjs:286.
- `select_mode` is emitted at chain.cjs:225, sensors.cjs:709, never-do-gate.cjs:93 and :239, approval-gate.cjs:86, gate-raised.cjs:109 and :160.

Room resolution:
- `resolveMcpWriteRoom` (lib/mcp/session-room.cjs:285) calls `resolveMcpSessionRoom({sessionId, ctx, forWrite: walkUp, quiet: true})` first (:289), then the readiness check (:323-328), and mints a recovery gate for a not-ready room with an identity (:333-338) before it returns the refusal (:340-363).
- room_bind (lib/mcp/tool-router.cjs:2271-2391) calls `addSessionRoom` for the explicit `room` (:2372) or for the basename of the cwd room (:2384-2386) and reads back through `resolveMcpSessionRoom` (:2315). It never calls `resolveMcpWriteRoom`.
- `registryRoomPath` falls back to `<home>/<slug>` for a slug with no registry entry (lib/core/resolve-active-room.cjs:144-149).
- A session binding file holds `{bound, primary, sticky, updated}`, slugs only (lib/core/session-binding.cjs:11).
- `listRoomRoots(home)` is at lib/core/icm-forest.cjs:231; tests/test-270-no-second-walker.cjs guards against a second walker. `.room-root` is written by the room birth (lib/core/navigation/room-birth.cjs:1129).

room.db open:
- The migration chain, `installChangeLog` and the stamp are at lib/core/room-db.cjs:374-414 (chain :376-401, `installChangeLog` :404, stamp :405-414). `installChangeLog` is defined in lib/core/navigation/room-change-log.cjs:136.
- scripts/on-stop and scripts/post-write are bash files; their room.db writers are node children: scripts/graph-catchup.cjs (on-stop:56), scripts/memory-lifecycle.cjs (on-stop:343), scripts/stamp-artifact-write.cjs (post-write:331).
- lib/core/repo-version.cjs exports `resolveRepoRoot` and `readRepoVersion` (:118).

Pins:
- tests/test-270-tool-schema-budget.cjs:535 pins `toolCount: 76` exactly (AFTER block :532-541).
- tests/test-400-job-sentences.cjs:197 builds the surface list from data/mcp-tool-connectors.json; :223 pins 63 surfaces; :224 requires the keys of data/mcp-tool-job-sentences.json to equal the surfaces.
- suggest_next declares `hitl_shape: 'none'` (sensors.cjs:778).
- UNVERIFIED in this worktree: GOVERNED 69, PURE_READ 7 and tests/test-367-governed-census.cjs (the file is on the 367 branch).

Shapes and views:
- `renderShapeF7Breakthrough` returns `{zones: {header, body, footer}, contract}` with no `signals`, or `{error}` (lib/hmi/shape-f7-breakthrough-renderer.cjs:143-166).
- `renderShapeF8` prints `normalized.slice(0, MAX_TOGGLE_N)` (4 rows) and writes "page 1 of N" in `signals`; the contract holds all labels under `options` with no ids (lib/hmi/shape-f8-renderer.cjs:93, :107-110, :121, :124-142). No pager exists in lib/hmi.
- `appendAskUserQuestionTrailer` counts `contract.verbs` (lib/hmi/selector-dispatcher.cjs:553-557).
- `loadTemplate` puts lib/mcp/app-identity.js into every view (lib/mcp/app-views.cjs:39-48); app-identity.js:4 holds the jsdelivr URL of `@modelcontextprotocol/ext-apps@2.0.3`. The same bundle is on disk at node_modules/@modelcontextprotocol/ext-apps/dist/src/app-with-deps.js.
- The server is built at scripts/mindrian-mcp-server.cjs:232 (`new McpServer`). No server-side declaration of the UI extension capability exists.

Packages and pack tool:
- package.json:68-72 lists `@modelcontextprotocol/client`, `core`, `node`, `server` at ^2.1.0 and `ext-apps` at ^2.0.3; npm-shrinkwrap.json:63-149 pins 2.1.0 and 2.0.3. There is no `@modelcontextprotocol/sdk` entry. `next`, `react`, `react-dom` are root dependencies (package.json:80-82); `semver` :83; `sqlite-vec` :84.
- CITED from 405-00a-PLAN.md (the planner read the 2.1.2 tarball source; not run): `@anthropic-ai/mcpb` 2.1.2; `init -y` writes `manifest_version` "0.2"; the manifest key `server` is one object in schemas 0.1 to 0.4; each `user_config` entry needs `type`, `title` and `description`; `pack` drops `package-lock.json`, `*.map`, `*.d.ts`, `.npmrc` and similar files by default.
- CITED from 402-RESEARCH.md fact 5 (host document re-read 2026-11-27): with tool search on, every MCP tool is deferred by default; `_meta["anthropic/alwaysLoad"]: true` loads one tool up front; a server-level `alwaysLoad: true` loads all tools and overrides the marks.

Other phases (CITED from their files):
- 404-RESEARCH.md section R-5: Red Teaming has 5 steps in one any-order group; Root Cause Analysis has 6 steps with ordered lists, a choice with a condition line and a repeat-return with a condition line. Theo step fields include `stepId`, `label`, `runIt`, and `expectedOutput` and `transitionCriteria` inside `authoredContent`.
- data/framework-names.json is the local canon name snapshot (snapshot_date 2026-11-27).

UNVERIFIED, new in r5.2:
21. Whether a card view can call an app-only tool that the host defers (leg SP6h).
22. Whether the install dialog value of `user_config.rooms_home` reaches the server process (leg SP7i).
23. Whether `@modelcontextprotocol/server` 2.1.0 takes `capabilities.extensions` in the `McpServer` options (the slice 12 planner checks with Context7).
24. The host limits of AskUserQuestion (options per question, questions per call) used by rule P of 3.12.2.
25. The exact `controlJson` kind strings of Theo flow controls (the slice 13 planner reads them from 404-RESEARCH.md and a fixture).

## 10. Facts added for design r5.3 (read on 2026-11-27 in the 405 worktree; PROVEN unless marked)

Source: the round 6 report 405-GOLDFISH-R6-implementation-readiness.md. Every claim of that report was read in the code. No claim was wrong.

Verdict and the approving list (R6M1):
- `mintApprovalGate` builds `approving` and `rejecting` from its spec (lib/mcp/approval-gate.cjs:45-46) and a local `verdictFor(ids)`: an approving id gives `approve`, else a rejecting id gives `reject`, else `defer` (:51-56). `verdictFor` goes into the render context only (:90).
- Its `mintGate` call stores `card`, `sessionId`, `kind`, `resumeFn`, `approving` and `renderer` (:99-110). It does not store `rejecting`.
- Callers with a `rejecting` list: lib/mcp/tools/research.cjs:406 (`['stop']`, approving `['run']`), :441 (`[FILE_NOTHING]`, a multi card), lib/mcp/tools/eureka-capability-jobs.cjs:328 (`['stop']`, approving `['approve_run']`). research.cjs:233 passes `rejecting: []`.
- Minters that use the verdict words as option ids: lib/mcp/tools/chain.cjs:227-229; lib/mcp/never-do-gate.cjs:96-101 and :241-243. The room creation gate stores `approving: ['approve']` (lib/mcp/startup-operations.cjs:61).
- `checkVerdictAgainstApproving(entry, chosenIds, verdict)` (lib/mcp/gate-render.cjs:532-539): with an `approving` array, `approve` needs an approving id (`chosen_not_approving`), and `reject` or `defer` must name none (`verdict_chosen_mismatch`). An entry with no `approving` array is not checked.
- The decision view has a verdict select (lib/mcp/app-html/decision.html:35; hidden when every option id is a verdict word, :132-134). Confirm reads it (:147), takes a single verdict-word id as the verdict (:148), and refuses in the view when "approve" and "holds an approving id" disagree (:149-152). It calls gate_answer (:155).
- gate_render has an `approving` input with the refusal `bad_approving` (lib/mcp/tools/gate.cjs:1433). It has no `rejecting` input.

Render of a stored card (R6M2):
- A ledger entry holds `card` and `renderer`, not `rendered` (approval-gate.cjs:99-110; startup-operations.cjs:37-38).
- `renderGate` calls `normalizeCard` and, for a binding card, the fire-once check `shouldFireBindingCard` (gate-render.cjs:673-679). `normalizeCard` keeps a given `gate_id` and mints one only when it is absent (:288-290). gate-render.cjs has no ledger call.
- A mirror sets `elicitation: false` (gate.cjs:1510). The open-gate cap is checked at gate.cjs:1456. `pickRenderer` is at gate-render.cjs:123; `ledgerRenderer` at :717.

View and the next card (R6M3):
- `nextGate(data)` reads `chain_result.gate`, `gate`, or the result itself when it holds `card` and `gate_id` (decision.html:59-64). After an answer the view draws that gate (:162-163). No field named `card_key` exists in the code today.
- The decision view is registered with `visibility: ['model', 'app']` (lib/mcp/gate-app.cjs:7).

Ledger and replay (R6m1 to R6m3):
- `mintGate` refuses only a live entry of another session; for the same session it replaces the entry with `_ledger.set` (lib/mcp/gate-ledger.cjs:114-131). A counter on the entry would restart.
- The binding card with no bound room is consumed with no room write and returns `room_write: 'skipped_no_bound_room'` (gate.cjs:1747-1764). `_answerWithoutLiveGate` returns `replay_lookup_failed` for an unbound session, else `gate_expired` or `unknown_gate`, when no saved answer is found (:695-735).
- The room creation card (:1724), the recovery card (:1730) and the Eureka opt-in card (:1736) are answered before the write room is resolved (:1747). UNVERIFIED: whether each leaves an answer record that `_lookupAnswerAnchor` finds.

room_bind (R6m8):
- The cwd leg takes the folder basename at lib/mcp/tool-router.cjs:2386 and binds it at :2387.

Tool loader (round 6 UNVERIFIED item):
- lib/mcp/register-core-tools.cjs discovers every lib/mcp/tools/*.cjs file, sorted (:77); each module exports a `connectors` array (:15). scripts/mindrian-mcp-server.cjs:11 names this loader.

Phase 404 note X-404-1 (CITED from 404 files, not edited):
- 404-DESIGN.md r2 lines 165 to 185: the node table (step, basket with `{rule: 'queue', then}`, choice, return, filing, next); `back` goes to the node the walk came from and keeps answers; the return count is `state.returns[<return node id>]`, cap `MAX_RETURNS` 2, per return node.
- 404-RESEARCH.md fact 12.2 (PROVEN there, theo-context `framework_steps`, 2026-11-27): the Theo control kind strings are `any-order`, `ordered-dependency`, `choice`, `repeat-return`. This closes UNVERIFIED item 25 of section 9.
- 404-DESIGN.md AC5 (line 371) needs the names of the AskUserQuestion adapter and of the view model function; r5.3 names them `toAskUserQuestion` and `toViewModel`.

Write gate by client name (W1; source 405-MCP-PARITY-GOLDFISH-R1-codebase-details.md finding MA-1, read in code):
- `isWritePathEnabled({surface, clientVersion})` (lib/mcp/mcp-first-flag.cjs:131-145): true for the hand-set flag (`isMcpFirst`, :41), for host `claude-code`, and for a tier 0 host; false for an unknown host.
- `writePathRefusal` returns `write_path_disabled` with a hint (lib/mcp/tools/claim.cjs:85-93; graph.cjs:96-103). First-step callers: claim.cjs:123 (claim_write), graph.cjs:232 and :274 (graph_write, memory_event), views.cjs:559 (artifact_file; refusal text at :118), claim-verify.cjs:91, question.cjs:127.
- `HOST_TIER_MAP` (lib/mcp/surface-detect.cjs:137-164): tier 1 `claude-code` by `/claude.?code/i`; tier 0 `claude-desktop` only by `/^claude-ai$/i` (:154); the comment at :144-153 says Cowork is not listed until a live probe confirms its client name. `detectHostTier` is at :186.
- lib/mcp/tools/gate.cjs and chain.cjs hold no call of `isWritePathEnabled` (grep; chain.cjs:45-50 is a comment that says why).
- UNVERIFIED: the `clientInfo.name` that the merged chat sends through the device bridge, and the one of the Desktop Code tab (leg SP7j). Before r5.3 the probe printed `clientInfo`, but no leg recorded the name with a verdict.

UNVERIFIED, new in r5.3:
26. Whether the room creation, recovery and Eureka opt-in gates leave an answer record for a replay (the slice 4b planner reads each).
27. Whether a test compares a whole gate_render payload, so that the new fields `card_key` and `rejecting` break it (the slice 4b planner greps the wire snapshot files and the gate suites).
28. Whether a host shows an app-only tool to the model when the tool carries the hot mark (leg SP6c, extended in r5.3 to `s1_click_hot`).
29. Whether every material minter's card holds an option that is not approving (AC4b.9 lists them; tool-router.cjs:1882, sensors.cjs:737 and canon-release.cjs:286 were not read for this).
30. No test was run for r5.3; it is a design change only.

## 11. Facts added for design r5.4 (read on 2026-11-27 in the 405 worktree; PROVEN unless marked)

Source of the questions: 405-CODEX-REVIEW.md (B1, M1 to M6, m1), 405-GOLDFISH-R7-implementation-readiness.md (m1 to m7), rulings OR-41 to OR-46 and OR-49.

### 11.1 What the server can know about the caller of a click (B1)

- A tool handler gets `(args, extra)`. gate_answer reads the session id with `resolveEffectiveSessionId(undefined, extra)` and the route with `answerRoute.routeOf(extra, gate_id)` (lib/mcp/tools/gate.cjs:1623-1630).
- `routeOf` returns `browser_nonce` only for a request `_meta` proof: an HMAC over the gate id, keyed from a control token file that must be owned by the user and closed to others (lib/mcp/answer-route.cjs:52-71 `readControlToken`, :73-83 `proofFrom`, :88-105 `routeOf`). Every other caller is `mcp_relayed`. `confirmReason` has two branches (:110-113).
- The client name and version come from `getClientVersion()` of the connection, else from the request envelope (lib/mcp/surface-detect.cjs:250-270). They belong to the connection, so they are equal for every call on it.
- The decision view sends its answer with `view.callTool('gate_answer', ...)` (lib/mcp/app-html/decision.html:155). `callTool` is `app.callServerTool({name, arguments}, {timeout: 60000})` (lib/mcp/app-identity.js:52-55).
- The host side of that call: the bridge handler `oncalltool` gets the view's `tools/call` and, in the package example, forwards it with `mcpClient.request({method: "tools/call", params})` (node_modules/@modelcontextprotocol/ext-apps/dist/src/app-bridge.d.ts:657-672). No field of the forwarded request names the view as the origin. So the server cannot tell a view call from a model call.
- `visibility` is tool metadata for the host: "model: Tool visible to and callable by the agent; app: Tool callable by the app from this server only"; default `["model", "app"]` (ext-apps dist/src/spec.types.d.ts:619-640). The helper `isToolVisibilityAppOnly` is a host-side helper (app-bridge.d.ts:38-44). The server has no enforcement point.
- The host context that a view receives holds `toolInfo` (the id and definition of the call that opened the view), theme, display mode, dimensions, locale, time zone, `userAgent`, platform, device capabilities and safe area (spec.types.d.ts:222-280). It holds no secret from the server and no proof of a user action.
- The view resource is served by a callback that runs per read: `registerAppResource(server, 'mindrian-decision', URI, {...}, async () => ({contents: [{uri, mimeType, text: loadTemplate('decision.html'), _meta}]}))` (lib/mcp/gate-app.cjs:13-18). `loadTemplate` builds the HTML from the template, the face script and the identity script at each call (lib/mcp/app-views.cjs:39-52). So a per-read value can be written into the HTML.
- A view can read a server resource through the host: `readServerResource(params, options)` (ext-apps dist/src/app.d.ts:714).
- The gate tools register with plain `server.registerTool` and `_meta: gateApp.TOOL_META` (gate.cjs:1411-1416 gate_render, :1611-1616 gate_answer); `TOOL_META` is `{ui: {resourceUri, visibility: ['model', 'app']}}` (gate-app.cjs:7). The spike probe registers its app-only tools with `registerAppTool` (.planning/spikes/405-desktop/probe-server.cjs:178-183, :195-200). The two registration forms differ; leg SP6m uses the production form.
- The ledger: `mintGate` stores the entry under a session key and replaces an entry of the same session (lib/mcp/gate-ledger.cjs:114-131); `consumeGate` checks the session before the one delete (:202-215).
- S (not read from a primary document in this session): Claude Code gives the model tools that list and read MCP resources. UNVERIFIED: whether the merged chat gives the model any way to read a `ui://` resource (leg SP6l).
- UNVERIFIED: whether a host forwards request `_meta` from a view call; whether a host caches the view HTML across server restarts.

### 11.2 The meeting write and the other write paths (M1)

- `resolveWriteTargetOrRefusal(sessionId, fallbackRoomDir, surface)` is defined at lib/mcp/tool-router.cjs:114-120; its body is one call of `sessionRoom.resolveMcpWriteRoom` at :115 with `walkUp: true`. It is exported at :2569.
- It has 4 callers: :1205 (file-opportunity), :1229 (create-funding), :1248 (update-funding-stage), :1797 (the meeting claim). The meeting branch then opens room.db (:1799), writes with `meetingNavigation.writeClaimNode` (:1811), builds a card with the option ids `approve`, `reject`, `defer` (:1833-1835) and mints the gate (:1882).
- So r5.3 site "tool-router.cjs:115" already was the body that the meeting branch calls. The Codex finding is right that the design did not name the branch and had no fixture for it; r5.4 adds both (OR-46: the finding is accepted).
- `resolveMcpWriteRoom` is at lib/mcp/session-room.cjs:285; its first step is the read-only `resolveMcpSessionRoom` at :289. It holds no registry check today.
- `resolveWriteTargetDir` (tool-router.cjs:94-100) returns a directory and never refuses; it is exported at :2568. Its callers were not all read (UNVERIFIED).
- `resolveToolRoomDir` (tool-router.cjs:139-148) returns the bound room or the boot room and never refuses; 8 router handlers take their `roomDir` from it (:1122, :1331, :1583, :1637, :1698, :1770, :1972, :2034). The writes behind it are listed with lines in 405-MCP-PARITY-DESIGN.md section 3 (slice PG; PROVEN there, not re-read here).
- Other calls of the read resolution in lib/mcp and scripts (grep of `resolveMcpSessionRoom` and `resolveSessionRoomDir`): gate.cjs:336, :485, :668, :1130, :1272, :1370, :1533, :1639; stop-gate-handler.cjs:84, :588; app-views.cjs:313; tools/room.cjs:147, :181; status.cjs:145; context.cjs:134; sensors.cjs:479, :561, :589, :634, :684; graph.cjs:198; graph-reason.cjs:81; question.cjs:75; claim-verify.cjs:155; chain.cjs:968; views.cjs:531; artifact-read.cjs:51; feed.cjs:67; rs-thesis-read.cjs:45; rs-experts-find.cjs:41; eureka-graph-projection.cjs:52; eureka-capability-jobs.cjs:87; resources.cjs:73; scripts/graph-catchup.cjs:181. UNVERIFIED per site: which of the gate.cjs sites write a card record to the room.

### 11.3 Replay (M3) and the minters (Goldfish m1, m3)

- `_answerWithoutLiveGate` (gate.cjs:695-737): a found answer record returns `ok: true, replayed: true, already_answered: true` with the recorded verdict, `chosen`, `decision_node_id` and the RECORDED `answered_via` (:699-711); a different requested verdict adds `requested_verdict` and a note (:713-716); with no record it returns `replay_lookup_failed` for an unbound session (:721), `gate_expired` (:722-729) or `unknown_gate` (:730-735).
- Option ids and lists per minter: the sensors card has `approve`, `skip`, `stop` (lib/mcp/tools/sensors.cjs:711-713) and stores `approving: ['approve']` (:742); the recovery card stores `approving: ['recover']` (lib/mcp/room-readiness-gate.cjs:145); the chain halt stores `approving: ['approve']` (lib/mcp/tools/chain.cjs:593, :648); the room creation card stores `approving: ['approve']` (lib/mcp/startup-operations.cjs:61); the never-do card stores `approving: ['approve']` (lib/mcp/never-do-gate.cjs:283); the canon release mint is at lib/core/research-planner/canon-release.cjs:286 and its approve check names `release` (:281). The meeting mint (tool-router.cjs:1876-1882) stores no `approving`; its option ids are the verdict words.
- CITED from Goldfish round 7, not re-read: canon-release.cjs:232-233 (`release`, `not_now`), room-readiness-gate.cjs:108-109 (`recover`, `defer`), gate.cjs:1454-1455 and :1472 (a mirror takes `approving` from the room record).

### 11.4 The spike kit as built (M2, M4)

- .planning/spikes/405-desktop/legs.json holds 33 legs; SP7j is one of them; SP6g has `kind: "record"`; SP6c has the lines `SP6c` and `SP6c-hot`.
- The probe server has no tool that mints a gate, checks a card key, replays an answer or applies a registry rule (probe-server.cjs:106-220: `s1_where`, `s1_hold`, `s1_spawn`, `s1_status`, `s1_write`, `s1_card`, `s1_click`, `s1_click_hot`, the 40 dummies).
- The probe plugin (.planning/spikes/405-desktop/plugin/) carries a local server and a remote `theo-context` entry (kit README, kit files table). Part I of the owner script (405-00b-PLAN.md steps 67 to 69) is leg SP8.
- The owner script has 87 numbered steps in parts A to M and 3 stop points (405-00b-PLAN.md:162-206).
- 405-00a-SUMMARY.md: the kit is built (4 commits), the local leg has 23 events, 405-SPIKES.md has 33 empty verdict rows; open owner item: the 0.1 payload has 7,136 files against a cap of 4,500.

### 11.5 The Theo route in the chat (OR-46)

- .mcp.json on this branch declares two servers: `mindrian-os` and `mindrian-brain` (the shim, .mcp.json:8-12). It holds no theo-context entry; slice 10 adds it (405-MCP-PARITY-RESEARCH.md section 1, lines 30 to 37).
- The shim is one `McpServer` named `mindrian-brain` (scripts/mindrian-brain-mcp-client.cjs:187) with 6 tools (:235, :314, :334, :348, :365, :378).
- 404-DESIGN.md r3 line 221 (CITED): a shim in a marked process makes 0 Theo calls, reason `local_session_required`.
- theo-context input schemas, as served to this session's tool list on 2026-11-27 (16 tools; read with a schema lookup, no call was made):
  - closed input: `framework_steps` (`framework`: pattern `^[A-Za-z0-9 '(),.\/-]+$`, 1 to 128 characters; no other key); `framework_walkthrough` (enums, a step number, a pattern-bound `framework_name` and `step_id`); `framework_route` (enum and an integer); `framework_concepts`, `framework_connection`, `normalize_framework_name` (the same name pattern); `concept_relations` (an id pattern); `glossary_taxonomy` (enum; `term` pattern, 64 characters); `problem_lenses` (no input); `larry_move`, `review_guide`, `show_theo_face` (enums).
  - free text: `canon_search` (`query`, 1 to 256 characters, no pattern); `play_method` (`framework` 160 characters with no pattern; `items[].text` 160 characters, up to 12 items, "in their words"); `play_sort` (`cards[].text`, `title`, `lead`, bin titles); `prepare_feedback` (three fields of 700 characters, an excerpt of 1,200, a title).
  - A name pattern is not a member check: a 128 character sentence of letters and spaces passes it.
  - The tool text of `show_theo_face` says that "useful framework cards already include Theo beside their content". S for "a theo-context framework tool paints a card in the chat" (leg SP8).
- data/theo-tool-classes.json holds the class table that the hook reads; its default class is `content`.

### 11.6 Phase 404 and the persona design (CITED, not edited)

- 404-DESIGN.md r3: the walk has the 4 method moment kinds only and ends with `ended: true` on both routes (rule E1, E5); the end stages run in the main thread (E2): with a room, gate_render F.0, gate_answer, artifact_file on approve, suggest_next only after an `ok` receipt (E3); with no room, none of these calls and one line (E4). AC6 compares `(kind, moment id, option ids)`, the refusals and the `ended` point only.
- 405-PERSONA-DESIGN.md r2 (in revision): 5A.1 holds 12 voice against operation rows; 5A.2 defines `context_calls`; 5A.3 defines `theo_state` and the 3 start cases; in the first cut every recipe row plays its own text, so case (a) does not occur; 3.4 proposes legs SP6i, SP6j and SP6k. Its text still holds the role names and a skill name that OR-44 withdraws; the revision owns that.
- The room picker view: room_list is registered at lib/mcp/tools/room.cjs:104; the view rooms.html is registered in lib/mcp/room-app.cjs:11.

### 11.7 UNVERIFIED, new in r5.4

31. Whether the merged chat lets the model read a `ui://` resource (SP6l).
32. Whether a host lists or accepts an app-only tool that was registered in the production form (SP6m); r5.3 tested only the `registerAppTool` form.
33. Whether `ratifyGate` can yield between the peek and the commit (case R8).
34. Whether the room creation, recovery and Eureka opt-in cards leave a room record (item 26 of section 10; it decides which gates need the live answer record).
35. The client version string of Claude Desktop, and so the form of the version rule of `clickProofHolds` (owner item O15).
36. Whether the chat bridges the local shim of the Customize plugin copy (SP1a) and which Theo tools the chat lists (SP8b).
37. Whether a theo-context card and a MindrianOS card both paint in one turn (SP8c).
38. Which of the six gate.cjs sites of 11.2 write a room record; the callers of `resolveWriteTargetDir`.
39. The rules "From controls to nodes" of design 3.12.3 against the as-served Theo flows (404 slice S0).
40. No test was run for r5.4; it is a design change only.

