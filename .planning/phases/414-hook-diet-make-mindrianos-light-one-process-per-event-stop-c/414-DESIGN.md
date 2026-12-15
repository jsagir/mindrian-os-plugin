---
phase: 414
kind: EGM Elephant design
revision: r2 (Goldfish r1 resolved; see egm-review/414-goldfish-r1-resolution.md)
date: 2026-12-15
plugin_head: 5459f7d0d
reads: 414-CONTEXT.md (OR-414-1..7 and the CTO decision on Stop, LOCKED), 414-RESEARCH.md (R, F and section numbers below point there), egm-review/414-goldfish-r1.md
canon_parts: [8, 9, 11, 12]
status: design r2, waiting for Goldfish r2
---

# 414 Design: one process per event

## Change log r1 to r2

- Stop (3.1): no early exit on `stop_hook_active`; the card check gets the flag and runs its terminal pass (B2). The close-out child has two tiers: a per-turn tier on every Stop in a room session (transcript intake with `MINDRIAN_TRANSCRIPT_PATH`, Part 8 telemetry drain with the Stop payload, recipe offers, ambient, last-session.md, graph catch-up, track-analytics) and a change-gated tier (B1). Room resolution keeps the cwd `.room-root` leg (B3). The lock moves inside `closeOutRoom` and reuses `lib/core/job-lock.cjs` (M1). The change stamp is named (M2). A quiet Stop prints the `silentSuccess` envelope; no guardian "seen" state (M15). Desktop keeps subprocess timeouts (M8). Each close-out step has a surface condition (M7).
- SessionStart (3.3): no new boot file; the coordinator gains a sequential pre-phase and a reserved block (M3). The install race claim is narrowed (M4).
- Voice (3.4): automatic revert, a room field on voice rows, a turn index through run options, a compact reset (M5, M6, OR-414-7).
- New shared module `lib/core/hook-dispatch.cjs` with an event parameter (M11), on top of `lib/core/hook-io.cjs` (M12).
- No field rollback switch; rollback is a revert of the one wiring commit (M10).
- Every new hooks.json entry has its exact JSON, timeout and internal deadline (M9).
- Bash is resolved through `platform.resolveHookShell` (M14).
- The harness extends `scripts/measure-hook-cold-start.cjs` (M16).
- Corrected: entry counts (m1), untouched ranges (m2), rulings (m3), post-write line refs (M17, m12), token arithmetic (m9).

## 0. Read this first

### 0.1 Plain picture

Today every hook is its own program. One reply ends, and 5 programs start. One file is written, and 9 programs start. Each program pays a cold start (about 50 to 130 ms idle, seconds under load, RESEARCH 1.2). The fix is the one Phase 400.5 proved on the prompt event: one program per event, which loads each check as a module and runs them in a fixed order inside itself (RESEARCH F7). Work the user does not need to wait for runs after the turn, in one detached child.

### 0.2 Locked rulings, one line each

- OR-414-1: lightness first; MCP form second.
- OR-414-2: no hook blocks because it is slow, crashed or unsure. Kept refusals: a real credential in a web query, a Brain write, the write-scope room isolation.
- OR-414-3: EGM before plan.
- OR-414-4: do not touch the Part 8 guard files, brain-client, or the Phase 413 matchers.
- OR-414-5: measure before and after on an idle host; done only at the stated target.
- OR-414-6: keep all write-scope room-isolation blocks (bound room, sealed room, loose files in the rooms folder).
- OR-414-7: voice reminder only in room sessions, on prompt 1, after a compact and every 5th prompt; automatic revert if the glyph-miss rate doubles.
- CTO decision (Q1): the Stop close-out is one code path, run in a detached child after the turn on the CLI and through `stop_gate_check` on Desktop.

## 1. Goals and non-goals

Goals:
- G1. At most 1 hook process per event firing for Stop, PostToolUse write and PreToolUse write; 2 for SessionStart.
- G2. Stop parent wait (the time the host waits for the hook) under 250 ms median idle with no room, under 400 ms with a room, changed or not. The detached child is not in G2.
- G3. One card owner on Stop, the same on both values of `MINDRIAN_MCP_FIRST`.
- G4. One close-out code (`closeOutRoom`) for CLI and Desktop, with per-step surface conditions (section 3.1.3) and the skip rule.
- G5. One census harness in the repo that reports the CPU sum and the user wait.

Non-goals: Part 8 guard logic and its entries; a node port of the bash `session-start` or `post-write` (later phase); JAZ; Canon text; removing `MINDRIAN_MCP_FIRST` (section 7.3).

## 2. Target hook layout

### 2.1 Entries in hooks/hooks.json

| event | before | after | change |
|---|---|---|---|
| SessionStart | 9 | 2 | 8 node entries -> the extended `scripts/sessionstart-coordinator.cjs`; bash `session-start` stays |
| UserPromptSubmit | 1 | 1 | voice cadence (3.4) |
| PreToolUse | 6 | 5 | write-scope-check and review-contract-hook -> `scripts/pretool-write-dispatch.cjs` |
| PostToolUse | 10 | 4 | 7 write entries -> `scripts/posttool-write-dispatch.cjs` |
| Stop | 5 | 1 | 5 entries -> `scripts/stop-dispatch.cjs` |
| PreCompact, PostCompact, SessionEnd, FileChanged, CwdChanged, SubagentStop, TaskCompleted | 7 | 7 | unchanged |
| total | 38 | 20 | |

RESEARCH 0 and 3.5 said "11 PostToolUse entries"; the file holds 10 (`hooks/hooks.json` 258-359).

### 2.2 Top-level hook processes per typical session (RESEARCH 1.4 model)

| event | before | after |
|---|---|---|
| SessionStart | 9 | 2 |
| UserPromptSubmit | 20 | 20 |
| Stop | 100 | 20 |
| PreToolUse write (15 Write or Edit, 8 Write) | 23 | 15 |
| PreToolUse other | 12 | 12 |
| PostToolUse write | 105 | 15 |
| PostToolUse other | 20 | 20 |
| other events | 8 | 8 |
| total | 297 | 112 |

Children are counted separately (T4). A room-session Stop starts 1 detached child; a no-room Stop starts none (3.1.2). The legacy on-stop started up to 24 `node` children per Stop (RESEARCH 3.4).

### 2.3 hooks.json ranges

414 edits only 3-111 (SessionStart), 137-184 (Stop), 197-206 and 247-256 (PreToolUse write), 259-328 (PostToolUse write). Untouched: 112-136, 185-196, 207-246, 329-418.

## 3. The moves

### 3.0 Shared dispatch rules

- New `lib/core/hook-dispatch.cjs`, extracted from `scripts/userprompt-dispatch.cjs` (raceDeadline 141-150, restoreEnv 152-155, hostView 73-101, mergeViews 105-134) with an `event` parameter. Per event: UserPromptSubmit keeps today's rules (block = exit 2 with stderr). Stop: a check stdout of `{decision:'block', ...}` passes through as stdout with exit 0; it does not stop later checks. PreToolUse: a block writes the stdout line first, then stderr, then exits 2 (`write-scope-check.cjs` 331-349). PostToolUse and SessionStart: `additionalContext` joined in check order with `hookEventName` set per event, `systemMessage` joined with a newline. `userprompt-dispatch.cjs` imports the module; `tests/test-400.4-dispatch-parity.cjs` and `tests/test-400.5-dispatch-notes.cjs` guard that its output does not change.
- Every new `run()` uses `lib/core/hook-io.cjs` (HookExit, makeSink, finishCli, lines 5-55): `run()` never calls `process.exit` and never reads fd 0; the CLI `main()` is `finishCli(run(stdin))` behind `require.main === module`. Precedent: `scripts/intent-classifier.cjs` `run()` (400.4 plan 12, exports 3820-3825).
- Each dispatcher holds one string-literal `require` per check (for `tests/test-369-hook-require-graph.cjs`).
- A budget drops output, not time. A synchronous check cannot be preempted (`userprompt-dispatch.cjs` 18-20); the dispatcher deadline sits below the host timeout minus an output reserve so the envelope always goes out. Every spawned child has a spawn timeout with kill; the dispatcher waits on `exit`, never on stdout close.
- Each dispatcher states "hook plumbing only, not an invocable surface (Canon Part 11)" (as `userprompt-dispatch.cjs` 30), and enters `data/hooks-markers.json` for `lib/mcp/hook-adapter-audit.cjs`.
- Bash is found through `lib/core/platform.cjs` `resolveHookShell` (491+): Git Bash fixed paths first on Windows. With no bash, the bash step is skipped with a stderr note.
- Spawned children use `process.execPath`, `windowsHide: true`; detached children also `detached: true`, stdio ignore (except a stdin pipe when stated), `unref()`.

### 3.0.1 New hooks.json entries (exact)

| event | JSON | dispatcher deadline |
|---|---|---|
| SessionStart | `{"matcher":"startup|clear|compact","hooks":[{"type":"command","command":"node \"${CLAUDE_PLUGIN_ROOT}/scripts/sessionstart-coordinator.cjs\"","timeout":190,"async":false,"statusMessage":"Loading room context..."}]}` | pre-phase: npm reconcile its own 150 s budget only when out of sync, preflight 10 s; then the coordinator 35 s |
| SessionStart | the `session-start` entry, unchanged (timeout 180) | n/a |
| Stop | `{"hooks":[{"type":"command","command":"node \"${CLAUDE_PLUGIN_ROOT}/scripts/stop-dispatch.cjs\"","timeout":10}]}` | 8000 ms, reserve 200 ms |
| PreToolUse | `{"matcher":"Write|Edit|MultiEdit","hooks":[{"type":"command","command":"node \"${CLAUDE_PLUGIN_ROOT}/scripts/pretool-write-dispatch.cjs\"","timeout":5}]}` | 4000 ms, reserve 100 ms |
| PostToolUse | `{"matcher":"Write|Edit|MultiEdit","hooks":[{"type":"command","command":"node \"${CLAUDE_PLUGIN_ROOT}/scripts/posttool-write-dispatch.cjs\"","timeout":10}]}` | 8500 ms, reserve 200 ms; post-write child spawn timeout 5000 ms |

### 3.1 M1: Stop, 5 processes to 1

#### 3.1.1 `scripts/stop-dispatch.cjs` (parent; the host waits for it)

1. Read stdin once. No early exit on `stop_hook_active` (B2).
2. Card check: `run(input, {transcriptTail})` of `scripts/check-card-fire.cjs`, on both flag values. The `isMcpFirst('cli')` no-op (line 1845) stays in the legacy `main()` only. With `stop_hook_active: true` the terminal pass at 1865-1879 runs (clears both counters, consumes reached-gate records). A block yields `{decision:'block', reason, systemMessage}` with the 402 K4 texts; it does not cancel steps 3 to 5.
3. Voice log: `run()` of `scripts/check-voice-style.cjs`, on every Stop including `stop_hook_active` (today's behaviour, lines 259-322). The transcript tail is read once (`lib/hmi/turn-text.cjs`) and passed to steps 2 and 3. If the voice leg is skipped by the deadline, the dispatcher appends one `voice-turn-skipped` row so the rate (3.4) does not count it.
4. Resolve rooms once, before any use (B3):
   - derive room: `resolveRoomDir()` exported by `scripts/gsd-graph-derive-sweep.cjs` (77-90: cwd `.room-root` walk-up, then registry active), unchanged; then `enqueueDerive(roomDir)` (137).
   - close-out room: `resolveSessionRoom({sessionId, cwd: payload.cwd, requireOwnership: true})` of `lib/core/resolve-active-room.cjs` (legs: session binding, `.room-root` at or above cwd, registry active with the ownership gate; 450-500). This is the precedence the F.1 card already uses (400.4 plan 14). It differs from on-stop's bash `resolve-room "$PWD"` only when another live session owns the registry active room; then no close-out runs for this session, which is the bleed fix of that RCA.
5. If a close-out room resolved, spawn one detached child `scripts/stop-closeout.cjs --room <dir> --session <id> --transcript <path> --stop-hook-active <bool>` with the Stop payload piped on stdin, and return. If no room resolved, spawn nothing; queued Part 8 telemetry is drained by the `--sweep` that SessionStart already starts (`part8-egress-telemetry-drain.cjs` header 14-17). Decided timing change: in a no-room session the drain waits for the next session start.
6. Output: a card block prints the block envelope. Every other Stop prints exactly `{"continue":true,"suppressOutput":true}` (the `silentSuccess` shape, `check-card-fire.cjs` 1510-1511). No per-turn `systemMessage` (RESEARCH R11). Decided behaviour changes: the "session snapshot saved ..." line, the "SESSION SUMMARY" voice-tail line (on-stop 353-370, 655-667) and the per-turn guardian line are gone. The guardian report still reaches the user through SessionStart and heal (`feynman-minto-guardian.cjs` session-start check, `heal-command.cjs` 761-769).

#### 3.1.2 `scripts/stop-closeout.cjs` (detached child, CLI only)

Sets `MINDRIAN_TRANSCRIPT_PATH` from `--transcript` and calls `closeOutRoom(room, session, {surface:'cli', transcriptPath, stopHookActive, stopPayload})`. Exits 0 on every path.

#### 3.1.3 `closeOutRoom` in `lib/mcp/stop-gate-handler.cjs` (one code, two surfaces)

Tier A, every call, no lock (each step already writes through its own lock or is append-only):

| # | step | source today | CLI child | Desktop `stop_gate_check` |
|---|---|---|---|---|
| A1 | memory-lifecycle stop (transcript intake, summary upsert, voice_log row) | handler 119-128; on-stop 344-346 | spawn `memory-lifecycle.cjs stop <room>` with `MINDRIAN_TRANSCRIPT_PATH` set (the script has no exports and no `require.main` guard, so it stays a child; it holds no user wait) | `execFileSync` 2 s, as today (M8); intake is a no-op without a transcript |
| A2 | recipe offers | handler 407-423 | yes | yes |
| A3 | Part 8 telemetry drain, Stop payload on stdin | on-stop 53 | spawn `part8-egress-telemetry-drain.cjs --stop` (file not edited, OR-414-4) | no: the Part 8 hook that fills the queue runs only where hooks run |
| A4 | graph catch-up | on-stop 56 | detached spawn, as today | no: every governed MCP call already spawns it (`lib/mcp/graph-catchup-spawn.cjs` 4-7, 106) |
| A5 | last-session.md with the session baseline stamp | on-stop 228-337 | yes, node port `lib/core/closeout-last-session.cjs`, same template | yes (needs no transcript) |
| A6 | track-analytics session-stop | on-stop 160 | spawn via `resolveHookShell`; skip with no bash | no (bash) |
| A7 | ambient trigger | handler 247-255 | yes, skipped when `stopHookActive` (`ambient-stop.cjs` 134-137) | yes |
| A8 | Eureka fire-once | handler 280-302 | yes | yes |

Tier B, change-gated, under the lock:
- Lock: `lib/core/job-lock.cjs` `acquire(<room>/.mindrian/closeout.lock)` (O_EXCL, pid liveness, boot guard, heartbeat; no age reclaim, lines 14-30). Taken inside `closeOutRoom`, so the CLI child and `stop_gate_check` share it. Not acquired means skip tier B and leave the stamp unchanged; the next close-out sees the change and runs (M2). Tier B runs only when `<room>/.mindrian/` exists; no step creates `.mindrian` for the lock (on-stop-state DD-2, 64-69).
- Change check `lib/core/closeout-change.cjs`: one bounded walk with the prune list of `scripts/on-stop-state` 28-60 (hidden entries pruned; plugin-generated files FEYNMAN.md, MINTO.md, BRIEF.md, MEETINGS-INTELLIGENCE.md, action-items.md, TEAM-STATE.md ignored; ROOM.md and USER.md also ignored here because tier B itself rewrites ROOM.md through recompile, handler 304-318). Compared against the stamp `<room>/.mindrian/closeout-stamp.json` `{v:1, at_ms, session_id}`, written by tier B after success. Kept triggers from on-stop-state: STATE.md missing or empty, rooms registry newer than STATE.md, STATE.md older than 24 h (43-69).
- Order (on-stop order, m8): B1 STATE.md compute-state (CLI child: synchronous under the lock via `resolveHookShell`, no 2 s cap, no detach since the child is already detached; Desktop: synchronous `execFileSync` 2 s as today, but only when the check says changed); B2 recompile (in-process, 304-323); B3 folder-memory snapshot (336-390); B4 BRIEF.md render with `MINDRIAN_BRIEF_ONSTOP_BUDGET_MS` (on-stop 514-552; CLI child only, so Desktop is not slower); B5 student learning-progress and user archetype (on-stop 164-226; node port `lib/core/closeout-learning-progress.cjs`; both surfaces); B6 guardian (CLI child: in-process require of `feynman-minto-guardian.cjs` exports 676; Desktop: `execFileSync` 3 s as today, M8); write the stamp.
- Dropped, decided: the voice-tail summary line (no reader after the turn; m6).

Desktop latency: `stop_gate_check` on an unchanged room skips tier B, so it is faster than today; on a changed room it runs the same steps as today plus B5 (a few file reads). Row T7 in section 5.

#### 3.1.4 Risks, tests

- K1. STATE.md is written after the turn. on-stop-state already detaches it on the flag-off path (19-23). Test T-M1-4.
- K2. Owner machine loses the daemon in-memory dedup (handler 532-538, 712-724); the side-file caps of check-card-fire bound the blocks, as for every npm user.
- K4. Two sessions in one room: tier A runs for both; tier B runs once per change (lock plus stamp).
- K5. Windows: survival of a detached child after the hook process exits is UNVERIFIED (Phase 367 S1 covered the MCP server only). GUESS: it survives with `detached: true`. Test on the Windows leg before release; if it fails, the CLI child runs tier A and B synchronously on Windows only.

Tests (fixtures in `tests/fixtures/414/`):
- T-M1-1 parity: for each check-card-fire fixture transcript, the dispatcher's card result equals `check-card-fire.cjs main()` with the flag unset.
- T-M1-2 one owner: same card result with `MINDRIAN_MCP_FIRST=cli` and unset.
- T-M1-3 terminal pass: a block, then a `stop_hook_active: true` Stop clears both counters and consumes the reached-gate records (K4-R4).
- T-M1-4 chat-only turn: unchanged room, new transcript turns; the child ingests the turns into room.db, drains a queued telemetry row, writes last-session.md, and skips tier B.
- T-M1-5 changed room: tier B files (STATE.md, session-snapshot.json, minto-stale.json, BRIEF.md, invariant-report.json, learning-progress.md) match the legacy on-stop, timestamps masked.
- T-M1-6 Desktop: `stop_gate_check` on the same fixtures writes the tier A and B files of its surface column.
- T-M1-7 concurrency: the child and `stop_gate_check` on one room; tier B runs once, the stamp is written once, no error.
- T-M1-8 resolvers: cwd in room A with registry active B owned by another live session; no binding with cwd in a room; a sub-room cwd (derive enqueues the sub-room).
- T-M1-9 deadline: an async stub over budget and a sync stub over budget; exit 0, envelope present, no block.
- T-M1-10 quiet output: a non-block Stop prints exactly `{"continue":true,"suppressOutput":true}`.

Rollback: revert the one wiring commit (Wave 2). The old scripts stay in the tree, unwired, for 1 release.

### 3.2 M2: PostToolUse write, 7 processes to 1

`scripts/posttool-write-dispatch.cjs`:
1. Read stdin; take `tool_input.file_path`.
2. Classify once: `inRoom` (`.room-root` walk, 12 hops, drive and UNC stops, `post-write` 25-55); `hasStateMd` (the STATE.md walk, `post-write` 379-395; no hop cap, kept for parity, so in this repo a `.planning/*.md` write runs the cascade as it does today); `roomsPath` (`*/room/*` or `*/rooms/*`, `post-write` 360-373); `isPlanningMd`; `isMemoryMd`. All false: print `{}` and exit before any check module loads.
3. If `inRoom`, `hasStateMd` or `roomsPath`: spawn `bash scripts/post-write` (through `resolveHookShell`) with the same stdin, spawn timeout 5000 ms with kill, wait on `exit`. A killed post-write leaves its `pending` record; the completion detector skips a pending record (detector 56-59), so nothing is counted wrongly.
4. Then in order: frontmatter validator, auto-commit, memory-completion-detector, auto-explore fingerprint (`run()` each). The detector now reads the final record of the same write (fixes RESEARCH R5).
5. `isPlanningMd`: gsd-artifact-graph `run()`. `isMemoryMd`: memory-artifact-graph `run()`.
6. One envelope.

Risks: K6 the write wait is the sum of the checks in-process (GUESS under 300 ms idle for a room file; measured in Wave 3). K7 completions count at once (intended, Phase 103-05). post-write's foreground can wait 11 to 14 s on write.lock (m4); the 5 s kill bounds the hook.

Tests: T-M2-1 envelope parity against the 7 old scripts run in order, fixtures: room `.md`, room binary, STATE.md, `.planning/x.md` under a STATE.md, memory MD, a `*/rooms/*` path, a dev-repo source file (`scripts/x.cjs` in a git repo with no room and no STATE.md above). T-M2-2 the fast path loads no check module. T-M2-3 the detector sees the final record of the same write. T-M2-4 a throwing check does not stop later checks. T-M2-5 a post-write that hangs past 5 s is killed and the envelope still goes out.

### 3.3 M3: SessionStart, 9 processes to 2

Extend `scripts/sessionstart-coordinator.cjs` (no new boot file):
- Export `run(input)` that returns the envelope and never exits; `main()` wraps it (today `main()` exits at 232, 236).
- Pre-phase, sequential, on both flag values: npm reconcile (`run()` export; its own budget), then post-update preflight (`run()` export, 10 s). Preflight's `systemMessage` banner is kept in the envelope (preflight 317, 337).
- Then today's path: `runAll()` (contributors in parallel through `Promise.all`, 1500 ms cap each, 2000-char compressor, coordinator 121-152) or `runThinAdapter()` under the flag (189-223).
- Reserved block, on both flag values, outside the compressor, after the main body: pending breakthrough, pending ambiguous, agentshield (run only when the plugin version differs from the version of its last scan). Each is a `run()` with its 1500 ms cap, output kept byte for byte.
- Background, on both flag values: reference-now seed and the derive drain (both requireable today, 133 and 995) start after the envelope is computed and before exit, in-process, with a 3 s cap.
- `lib/sessionstart/precedence-ladder.cjs` is unchanged (the new legs are not ladder contributors).

M4 residual: the bash `session-start` stays a parallel entry, so on the first session after a version change it may load modules while `npm install` runs. The race between the 8 node hooks is fixed; the `session-start` race remains until its port (later phase). Section 6 says so.

Tests: T-M3-1 byte parity per old hook output (pre-phase, contributors, reserved block); T-M3-2 order trace (reconcile first); T-M3-3 agentshield skipped on an unchanged version; T-M3-4 the reserved block and the pre-phase appear under `MINDRIAN_MCP_FIRST=cli`.

### 3.4 M4: voice reminder (OR-414-7)

Rule (`lib/hmi/larry-identity.cjs` `shouldEmitVoiceReminder`, new inputs `roomBound`, `promptIndex`, `mode`):
- `mode` `every`: today's rule.
- `mode` `cadence` (default): emit when `roomBound` and `promptIndex % 5 === 1`. `promptIndex` counts non-command prompts of the session from 1. A compact resets it to 0, so the next prompt is 1 and emits.
- `promptIndex` null (no session id, marker write failed): emit when `roomBound`.
- `MINDRIAN_VOICE_REMINDER=0` turns it off; `=every` forces `every`.

Channels (M6):
- `scripts/userprompt-dispatch.cjs`: the turn marker gains `nc` (non-command prompt count), written by `writeMarker` (255-265) and read by `readMarker` (243-253, extra field tolerated); `beginTurn` increments `nc` only for a prompt whose first non-space character is not `/`; the dispatcher passes `{promptIndex: nc}` in the run options (199).
- Compact reset: the SessionStart coordinator, when the payload `source` is `compact`, sets `nc` to 0 in `~/.mindrian/userprompt-turns/<session>.json`.
- `roomBound`: `scripts/intent-classifier.cjs` already resolves the session room (resolveSessionRoomDir with cwd and ownership, line 1201, used near 3880). The voice line moves after that resolution and uses its result (null or the no-room sentinel means not bound).

Automatic revert (M5):
- Voice rows gain `room_bound: true|false` (`lib/hmi/voice-style-log.cjs` row builder 290-301), set by the Stop dispatcher from the close-out room resolution.
- Check: `lib/hmi/voice-reminder-guard.cjs`, run by the SessionStart coordinator as a background step. It reads `~/.mindrian/voice-style.jsonl` (tail 5 MB), takes room-bound rows since the mode switch time, needs at least 100 `voice-turn-evaluated` rows, and computes `voice-glyph-present / voice-turn-evaluated`. Baseline: the same ratio over the last 500 room-bound rows written under `every`, stored once in `~/.mindrian/voice-reminder-mode.json` at the switch; if fewer than 100 such rows exist, baseline 0.8 % (RESEARCH 6.4). If the rate is more than 2 times the baseline, it writes `mode: every` with the reason and the time. The mode file is read by the prompt hook (one small file read).
- Skipped voice evaluations are logged as `voice-turn-skipped` and never enter the rate.

Saving: a 20-turn room session sends 4 lines (prompts 1, 6, 11, 16), saving 16 x 75 = 1200 tokens; a no-room session sends 0, saving 1500.

Tests: T-M4-1 truth table (bound, index, null index, compact reset, modes, env); T-M4-2 the guard flips to `every` on a fixture log at 2.1 times baseline and not at 1.9 times, and not under 100 samples; T-M4-3 the larry-identity carrier tests and `tests/test-3696-operation-doctrine.cjs` stay green.

### 3.5 M5: no bash hop

M6 calls node directly for the write guard. Stop and PostToolUse lose the hop through M1 and M2; bash remains inside `post-write` and `compute-state`, resolved through `resolveHookShell`. Bash scripts of other events stay. Cross-platform effect: on Windows without Git Bash, write-scope-check starts to run and can block a cross-room write that was silently allowed (RESEARCH R7); this is OR-414-6 isolation working. The bash-only steps (post-write cascade, compute-state, track-analytics) skip with a note there.

### 3.6 M6: PreToolUse write, 2 processes to 1

`scripts/pretool-write-dispatch.cjs`: write-scope-check `run()` (all 4 verdicts kept per OR-414-6; output order stdout line, stderr, exit 2); on allow and tool `Write`, review-contract-hook `run()`. A throw in either check allows.

Tests: T-M6-1 the 4 verdicts and the allow paths give the same exit code, stdout and stderr as the old hook; T-M6-2 review-contract runs only for Write; T-M6-3 a throw allows.

### 3.7 M7: fail-closed audit

T-M7-1 scans the 3 new dispatchers and the coordinator for `exit(2)`, `exitCode = 2`, `permissionDecision` and `decision: 'block'` and allows them only on the named verdict paths: write-scope verdicts, review-contract enforce mode, card-fire intercept.

## 4. What keeps blocking, and why (OR-414-2, OR-414-6)

| site | stays | why |
|---|---|---|
| write-scope: sealed room, rooms-root file, outside bound set, not active room | yes | OR-414-6 |
| card-fire intercept (Stop `decision: block`) | yes | continues the turn so a card shows; refuses no call; capped; silent on error |
| card-before-answer deny | yes, untouched | Part 9 human answer; fail-open; no server record keyed by gate (RESEARCH 5) |
| admin-command gate | yes, untouched | positive verdict; fail-open |
| review-contract enforce | yes, off today | owner switch O6B |
| web credential hit, brain_write | yes, untouched | OR-414-2; q02 files |

## 5. Measurement plan and target (OR-414-5)

### 5.1 Harness

Extend `scripts/measure-hook-cold-start.cjs` (369 plan 03; it already reads hooks.json, sandboxes HOME and rooms home, spawns each command n times and reports p50, p95, max). Additions, as a contract (mechanics go to the plan):
- payloads and a fixture room committed in `tests/fixtures/414/`, including a 2 MiB fixture transcript and a no-room case;
- both values of `MINDRIAN_MCP_FIRST`;
- an idle gate with the load recorded before and after; a loaded run is marked, never reported as idle;
- child exec counts from a `NODE_OPTIONS=--require` preload that logs `child_process` spawns (catches `process.execPath`) plus a PATH shim for bash-launched commands;
- the session model of RESEARCH 1.4; output: top-level processes, child execs, CPU sum, user wait (max of parallel sync hooks per event, summed over firings), injected tokens (chars / 4);
- the Stop rows split into parent wait and child time.
- `tests/fixtures/369/hook-cold-start-baseline.json` is regenerated in the Wave 2 commit.

### 5.2 Targets

Wave 0 measures the baseline at HEAD, idle. The r2 column is a reference only (load 3.8, flag cli, no room).

| id | metric | r2 reference | target (idle, both flag values) |
|---|---|---|---|
| T1 | top-level hook processes per session | 297 | 115 or fewer |
| T2 | user wait per session, no room | 94.1 s | 30 % of the Wave 0 baseline or less |
| T3a | Stop parent wait, median, no room | 3841 ms (flag cli) | 250 ms or less |
| T3b | Stop parent wait, median, room unchanged | not measured | 400 ms or less |
| T3c | Stop parent wait, median, room changed | not measured | 400 ms or less (tier B is in the child) |
| T4 | child execs per session, room fixture | not measured | 40 % of the Wave 0 baseline or less |
| T5 | reminder tokens per 20-turn session | 1500 | 0 no room; 300 room |
| T6 | write wait, dev-repo source file | 132 ms | 100 ms or less |
| T7 | `stop_gate_check` latency, room unchanged | Wave 0 | at or below Wave 0 |

Done rule: T1, T2, T3a to T3c, T6 and T7 met on both flag values; T4 met on the room fixture; T5 checked once; every parity test green.

## 6. Three-surface effect

| move | CLI and Desktop Code local | Cowork | Desktop chat |
|---|---|---|---|
| M1 Stop | parent wait drops; one card owner; tier A every turn; tier B after the turn | same (GUESS: bash present in the VM) | `stop_gate_check` gains the skip rule, last-session.md, learning-progress and the shared lock; never slower on an unchanged room (T7) |
| M2 write | wait drops; completion race fixed | same | none |
| M3 boot | fewer processes; node-hook install race fixed; `session-start` race remains (M4 residual) | same | none |
| M4 reminder | fewer tokens; automatic revert | same | none |
| M5, M6 | node direct; Windows without bash gains the write guard | none | none |

## 7. Sequencing

### 7.1 Waves

- Wave 0: harness extension and the idle baseline. Touches `scripts/measure-hook-cold-start.cjs`, `tests/fixtures/414/`.
- Wave 1 (parallel with 412 and 413): `lib/core/hook-dispatch.cjs`, the `run()` exports, the 3 dispatchers, the coordinator extension, `stop-closeout.cjs`, `closeOutRoom` changes, the closeout helpers, the voice changes. No hooks.json edit. Before Wave 1, re-check the 413 plan file list for `stop-gate-handler.cjs`, `intent-classifier.cjs`, `userprompt-dispatch.cjs` and `sessionstart-coordinator.cjs`.
- Wave 2: one wiring commit on the ranges of 2.3, after q02 has its SUMMARY and its last hooks.json commit, and after the 413 commit that edits hooks.json lines 208 and 340. The same commit moves the hooks.json pins of the 70 tests (RESEARCH 8; the plan lists them from `grep -l hooks.json tests/*.cjs`), updates `data/hooks-markers.json`, `data/arbitration-rule-catalogue.json` (74, 87, 100, 126) and the 369 baseline.
- Wave 3: after-measure; the SUMMARY records T1 to T7.

### 7.2 Rollback

Revert the Wave 2 commit. The old scripts stay unwired for 1 release; their own unit tests stay (they now call `run()`); a later phase deletes them.

### 7.3 What `MINDRIAN_MCP_FIRST=cli` still controls after 414

The statusline dispatch and the coordinator thin adapter. On Stop it no longer changes anything: the on-stop flag branch (58-148) is unwired code, removed with on-stop in the later phase.

## 8. Files

Create: `lib/core/hook-dispatch.cjs`, `scripts/stop-dispatch.cjs`, `scripts/stop-closeout.cjs`, `scripts/posttool-write-dispatch.cjs`, `scripts/pretool-write-dispatch.cjs`, `lib/core/closeout-change.cjs`, `lib/core/closeout-last-session.cjs`, `lib/core/closeout-learning-progress.cjs`, `lib/hmi/voice-reminder-guard.cjs`, `tests/fixtures/414/*`, the tests of section 3, `tests/run-all-414.sh`.

Modify, add `run()` through hook-io and guard `main()`: `scripts/check-card-fire.cjs`, `scripts/check-voice-style.cjs`, `scripts/frontmatter-schema-validator.cjs`, `scripts/async-artifact-auto-commit.cjs`, `scripts/auto-explore-fingerprint.cjs`, `scripts/review-contract-hook.cjs`, `scripts/write-scope-check.cjs` (top-level `main()` at 459-464), `scripts/memory-completion-detector.cjs`, `scripts/gsd-artifact-graph-hook.cjs`, `scripts/memory-artifact-graph-hook.cjs`, `scripts/gsd-graph-derive-sweep.cjs` (export `resolveRoomDir` already; no change if `enqueueDerive` suffices), `scripts/gsd-graph-derive-drain.cjs`, `scripts/sessionstart-reference-now-seed.cjs`, `scripts/sessionstart-npm-reconcile.cjs`, `scripts/sessionstart-post-update-preflight.cjs`, `scripts/check-pending-breakthrough.cjs`, `scripts/check-pending-ambiguous.cjs`, `scripts/agentshield-sessionstart-scan.cjs`, `scripts/sessionstart-coordinator.cjs`.

Modify, logic: `lib/mcp/stop-gate-handler.cjs`, `scripts/userprompt-dispatch.cjs` (hook-dispatch import, `nc`, run options), `scripts/intent-classifier.cjs` (voice line placement), `lib/hmi/larry-identity.cjs`, `lib/hmi/voice-style-log.cjs` (`room_bound`), `hooks/hooks.json`, `data/hooks-markers.json`, `lib/mcp/hook-adapter-audit.cjs`, `data/arbitration-rule-catalogue.json`, `scripts/measure-hook-cold-start.cjs`, `tests/fixtures/369/hook-cold-start-baseline.json`.

Do not modify: RESEARCH 9 list.

## 9. Open questions

None. Q1 to Q3 of r1 are answered (OR-414-6, OR-414-7, CTO decision).
