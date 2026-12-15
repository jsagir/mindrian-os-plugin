---
phase: 414
kind: EGM Elephant design
revision: r4 (Goldfish r3 resolved in egm-review/414-goldfish-r3-resolution.md)
date: 2026-12-15
plugin_head: 5459f7d0d
reads: 414-CONTEXT.md (OR-414-1..7, CTO decision and CTO amendment), 414-RESEARCH.md, egm-review/414-goldfish-r1..r3.md with their resolutions
canon_parts: [9, 11, 12]
status: design r4
---

# 414 Design r4: a small hook diet, deletion first

## Change log r3 to r4

- MJ-1: text matches the CTO amendment (414-CONTEXT.md line 45): the detached-child Stop close-out is deferred; 414 deletes the CLI `MINDRIAN_MCP_FIRST` Stop branch so one close-out path remains on the CLI. The "meets the CTO decision" claim is removed.
- MJ-5: D2 (delete `gsd-artifact-graph-hook.cjs`) is dropped and moved to Deferred, because the session-start reconcile does not cover the same rooms or platforms (r3 review V2).
- MJ-2: the PostToolUse entry, deadline, per-check budgets, busy cap and stdout rule are stated (3.3).
- MJ-3: the voice revert runs on both flag values from coordinator `main()`, reads the rotated file, keeps a persisted baseline, has a null-rate rule, and counts room rows only (3.4).
- MJ-4: the `run()` contract forbids `process.exit`, process handlers and direct stdout writes (3.3).
- MJ-6: every breaking test and data file is named with its commit (section 7.2).
- MJ-7: the M5 test compares with golden fixtures captured at the base commit (3.5).
- MJ-8: the M4 signature chain is stated (3.4).
- New small move D3: on-stop reuses the session id it already parsed and stops 2 `node -e` clock calls (3.2).
- Minors: ranges, counts, ledger, fast-path fields, audit scope, three-surface lines, T3 fixture, D1 wording, canon_parts, release scope, run-all content (see resolution).

## 0. Rulings

OR-414-1 lightness first. OR-414-2 no block for slowness, a crash or doubt. OR-414-3 EGM. OR-414-4 no Part 8 guard files, no brain-client, no 413 matchers. OR-414-5 measure before and after. OR-414-6 keep write-scope room isolation. OR-414-7 voice reminder in room sessions on prompt 1, after a compact and every 5th prompt, automatic revert if the glyph-miss rate doubles. CTO amendment: the detached child is deferred; 414 deletes the CLI flag Stop branch so one close-out path remains on the CLI (Desktop keeps `stop_gate_check` -> `closeOutRoom`).

Canon: Part 9 (D1 restores Stop conversation intake), Part 11 (hook plumbing stays non-invocable), Part 12 (voice). 414-CONTEXT.md lists [8, 11, 12]; the orchestrator should add 9 there. 414 changes no Part 8 code.

## 1. Goals

- G1. Fewer hook processes per session, measured (T1).
- G2. Shipped lines deleted greater than shipped lines added (T2; ledger in 5.2).
- G3. Part 9 conversation intake runs on every Stop of a room session, on both values of `MINDRIAN_MCP_FIRST` (T3).
- G4. No hook in scope refuses a call for slowness, a crash or doubt (T7).

Out of scope: any release, version bump or `package.json` "files" edit (it ships `scripts` and `hooks` whole).

## 2. Layout

| event | entries before | after | change |
|---|---|---|---|
| SessionStart | 9 | 9 | coordinator gains the voice revert call and the compact marker (3.4) |
| UserPromptSubmit | 1 | 1 | voice cadence |
| PreToolUse | 6 | 6 | write-scope-check runs `node` directly |
| PostToolUse | 10 | 4 | 7 write entries -> 1 dispatcher (the gsd hook is one of the 7 checks it runs) |
| Stop | 5 | 5 | flag branches deleted inside on-stop, check-card-fire, ambient-stop; on-stop loses 3 `node -e` calls |
| other 7 events | 7 | 7 | none |
| total | 38 | 32 | |

Top-level hook processes per typical session (RESEARCH 1.4 model): PostToolUse write 105 -> 15; total 297 -> 207. Stop children: on a flag-on host with no room, the daemon wake and query (3 `node` launches plus an HTTP round trip, `on-stop` 70-95) no longer run; every room Stop runs 3 fewer `node -e` calls (D3). Room-session child counts before and after are measured in Wave 0 and Wave 3 (T4); no claim is made before that.

hooks.json entries are located by command string (`grep -n`) at the start of each commit that edits the file.

## 3. The moves

### 3.1 D1: delete the CLI flag Stop branch

What:
- `scripts/on-stop` lines 58-148 (the `MINDRIAN_MCP_FIRST` thin adapter).
- `scripts/check-card-fire.cjs` `main()` lines 1829-1849 (comment, `try`, flag check, `catch`).
- `scripts/ambient-stop.cjs` header lines 26-53 (CR-04 ownership note) and code 108-118 (stand-down).
- `data/hooks-markers.json` the on-stop entry (lines 15-19 and the comma at 14) and the sentences of `_note` (line 3) that name 198-09 and the check-card-fire no-op.
- `lib/mcp/hook-adapter-audit.cjs` the on-stop parts (comment 50-76, budget 80).
- `lib/mcp/stop-gate-handler.cjs` `_closeOutAmbientTrigger` doc 222-236 (CLI ownership text that D1 makes false) shrinks to 3 lines: ambient-stop owns the CLI evaluator; this helper serves `stop_gate_check`.

Why:
- Measured: flag branch 1181 to 3237 ms per Stop against 417 to 1123 ms for the legacy body, no room (RESEARCH 1.3).
- Part 9, PROVEN in code: on the flag branch the daemon's `_closeOutMemoryLifecycle` spawns `memory-lifecycle.cjs stop` with the daemon environment (`lib/mcp/stop-gate-handler.cjs` 119-128), and intake reads only `process.env.MINDRIAN_TRANSCRIPT_PATH` (`scripts/memory-lifecycle.cjs` 271). The handler receives `transcript_path` but passes it only to recipe offers (629, 458). A daemon that a Stop hook started inherits that hook's environment (`lib/mcp/daemon-lifecycle.cjs` 297; `on-stop` 44 exports before 75 and 83), so it carries the transcript path of the session that woke it, stale for every later Stop and wrong for any other session. A daemon started any other way has none. The legacy body sets the path for its own Stop and runs intake (`on-stop` 44, 344-346).
- One close-out path on the CLI: the legacy on-stop body for every user. Desktop keeps `stop_gate_check` -> `closeOutRoom`, unchanged.

Effect on a flag-on host: Stop behaves as for every npm user. check-card-fire owns the card; ambient-stop owns the evaluator. The statusline and the SessionStart coordinator keep their flag branches (Deferred).

Risk: a model that also calls `stop_gate_check` on the CLI (`lib/mcp/runtime-instructions.cjs` 37) runs a second card predicate; this already holds for every user with the flag unset (r2 M-01 contest, confirmed by r3).

Three surfaces: CLI and Desktop Code local: as above. Cowork: same as CLI. Desktop chat: none.

Tests:
- T3 `tests/test-414-stop-intake.cjs`: for each flag value (`cli`, unset), a fresh fixture: a temp rooms home with a registered active room, `.mindrian/current-session.json` present (memory-lifecycle returns early without it, 408-409), a transcript with 2 new turns. Pipe the Stop payload into `bash scripts/on-stop`. Assert room.db gains the 2 user and assistant fragments. Run Stop again with no new turns; assert no new fragment.
- `tests/test-414-stop-flag-gone.cjs`: with `MINDRIAN_MCP_FIRST=cli`, check-card-fire gives the same verdict as unset on the existing card-fire fixtures; ambient-stop `--dry-run` reaches the evaluator.

### 3.2 D3: on-stop drops 3 redundant `node -e` calls

- Line 242: `KAIROS_SID` re-parses stdin with a new `node -e`. Line 40 already parsed `session_id` into `HOOK_SESSION` with the same string check and `\r\n` stripping. Use `KAIROS_SID="$HOOK_SESSION"`. The `grep -Eq` safety check at 244 stays.
- Lines 384 and 557: `node -e "process.stdout.write(String(Date.now()))"` only feeds the elapsed time written to `session-close.log`. Use `${EPOCHREALTIME:-}` (bash 5) converted to ms, else `$(date +%s)000`. The log line format stays; on bash 3.2 the precision drops to seconds (log only).

Test: `tests/test-414-stop-intake.cjs` also asserts `.context/.session-baseline` line 1 equals the session id (tests/test-386-last-session-baseline.cjs stays green), and `session-close.log` gains one `elapsed_ms=` line.

Three surfaces: CLI and Cowork only.

### 3.3 M2: PostToolUse write, 7 processes to 1, by reuse

New `scripts/posttool-write-dispatch.cjs` on the exported `dispatch()` of `scripts/userprompt-dispatch.cjs` (393-397). No new shared module.

`scripts/userprompt-dispatch.cjs` changes, byte-identical for UserPromptSubmit (guarded by `tests/test-400.4-dispatch-parity.cjs`, `tests/test-400.5-dispatch-notes.cjs`):
- `opts.event` (default `'UserPromptSubmit'`), passed to `mergeViews` as `hookEventName` (today hard-coded at 131).
- `opts.deadlineMs` (default `DEADLINE_MS`) for `stopAt` (168).
- `opts.runOpts` (object), merged into each check's run options at 199 (used by M4).

hooks.json entry (replaces the 7 write entries, 259-328 today):
`{"matcher":"Write|Edit|MultiEdit","hooks":[{"type":"command","command":"node \"${CLAUDE_PLUGIN_ROOT}/scripts/posttool-write-dispatch.cjs\"","timeout":15}]}` (no `async`; synchronous as today).

Dispatcher:
1. Read stdin. Target path: `tool_input.file_path`, else `tool_response.filePath`, else env `TOOL_INPUT_PATH` (the `post-write` fallbacks 223-231); normalise backslashes (258-271).
2. Classify once: inside a `.room-root` tree (`post-write` 25-55); a STATE.md above (379-395); a `*/room/*` or `*/rooms/*` path (360-373); a memory basename; a strict `.planning/*.md` path. None true: print `{}`, exit, no check loaded.
3. `hookBusyCap.setHookBusyCap(HOOK_BUSY_MS)` once (as `userprompt-dispatch.cjs` 378).
4. `dispatch(stdin, {checks, event:'PostToolUse', deadlineMs: 12000})`; output reserve stays 100 ms. Checks, in order, with `budgetMs`:

| check | budgetMs | gate |
|---|---|---|
| post-write (bash child) | 6000 | room, STATE.md or rooms path |
| frontmatter-schema-validator | 1000 | room |
| async-artifact-auto-commit | 1500 | room |
| memory-completion-detector | 800 | room |
| auto-explore-fingerprint | 800 | room |
| gsd-artifact-graph-hook | 1500 | `.planning/*.md` |
| memory-artifact-graph-hook | 1500 | memory basename |

Sum 13100 ms over all gates; one write meets at most the room set (10100 ms) or one graph hook; deadline 12000 ms; host timeout 15 s. A check that starts after the deadline is skipped with a note (`userprompt-dispatch.cjs` 177-183).

The post-write check: spawn `bash scripts/post-write` (bash from `lib/core/platform.cjs` `resolveHookShell`; skipped for kind `wsl-launcher` or no bash) with the same stdin, `timeout: 5500`, `killSignal: 'SIGKILL'`. It resolves on the child `exit` event, then waits at most 200 ms for stdout `close` and returns what it has (post-write leaves background subshells that can hold stdout, 321-371). A killed post-write leaves its `pending` record; the detector skips it (detector 56-59). Whether the host itself waits for stdout close or process exit is UNVERIFIED; the dispatcher exits as soon as it prints.

`run()` contract for the converted scripts (frontmatter validator, auto-commit, auto-explore fingerprint have top-level code; memory-completion-detector, gsd-artifact-graph-hook, memory-artifact-graph-hook already have guards and exports):
- `run(input, opts)` returns `{code, stdout, stderr}` through `lib/core/hook-io.cjs` `makeSink` (5-55). It never calls `process.exit`, never installs `process.on` handlers, never writes to `process.stdout` or `process.stderr`, never reads fd 0.
- Early returns use `return sink.take(0)`, not a thrown `HookExit`, so no `try/catch` can swallow them.
- The CLI `main()` behind `require.main === module` keeps the old behaviour: it may keep its `uncaughtException` handler and exits (`auto-explore-fingerprint.cjs` 56-64, `frontmatter-schema-validator.cjs` 73, 82, 330, 339, `async-artifact-auto-commit.cjs` 89, 479, 485).
- auto-commit keeps its `--worker` argv path (420) in `main()`; `run()` spawns that worker detached with `process.execPath` as today.

Wait model: the host waited for the slowest of 7 parallel hooks (132 ms p50 at load 3.8, RESEARCH 1.4); now it waits for the in-process sum. T5 and T6 guard it.

Three surfaces: CLI and Cowork: fewer processes, completion race fixed (RESEARCH R5). Desktop Code local: same as CLI. Desktop chat: none.

Tests `tests/test-414-posttool-dispatch.cjs`: envelope parity against the 7 scripts run one by one in order, fixtures in `tests/fixtures/414/`: room `.md`, room binary, STATE.md, memory MD, `.planning/x.md`, `*/rooms/*` path, a dev-repo source file, a Windows-style path, a `tool_response.filePath`-only payload; the fast path loads no check module; all 7 modules load in one process with no process handler added (count `process.listeners('uncaughtException')` before and after); a throw in check 3 does not stop checks 4 to 7; the detector sees the final record of the same write; a post-write that hangs is killed and the envelope still goes out; a held `write.lock` fixture for the room-write p95.

### 3.4 M4: voice cadence (OR-414-7) with an automatic revert

Rule, `lib/hmi/larry-identity.cjs`, stays pure:
`shouldEmitVoiceReminder(promptText, env, ctx)` with `ctx = {roomBound, promptIndex, mode}`:
- empty prompt, slash command, or `env.MINDRIAN_VOICE_REMINDER === '0'`: false (today).
- `roomBound` false: false.
- `mode === 'every'` or `env.MINDRIAN_VOICE_REMINDER === 'every'`: true.
- else true when `promptIndex` is null or `promptIndex % 5 === 1` (prompts 1, 6, 11, 16; "every 5th prompt" read as every 5 prompts from prompt 1).
- `VERSION` 7 -> 8 in the same commit.

Signature chain (MJ-8):
1. `scripts/userprompt-dispatch.cjs` main: `beginTurn` (272-292) returns `info` with `nc`, the count of prompts whose first non-space character is not `/`. Before counting, if `~/.mindrian/userprompt-turns/<session>.compact` exists, `nc` resets to 0 and the file is deleted. `writeMarker` (255-265) and `endTurn` (301-308) write `nc`; `readMarker` (243-253) treats a missing `nc` as 0.
2. main calls `dispatch(input, {skipNote, onTrace, runOpts: {promptIndex: info ? info.nc : null}})` (391).
3. `dispatch` passes `Object.assign({argv, deadlineAt}, opts.runOpts)` to `mod.run` (199).
4. `scripts/intent-classifier.cjs` `runOnce(input, opts)` (4280) sets a new module variable `TURN_PROMPT_INDEX` from `opts.promptIndex` next to `TURN_DEADLINE_AT`; `setTurnInput` (498) resets it to null.
5. `runTurn()` (3847): the session room resolution block (`resolveActiveRoomDir`, `resolveSessionId`, `resolveSessionRoomDir(..., {requireOwnership, cwd, recordSource})`, today 3896-3900 inside `if (STDIN_MESSAGE ...)`) moves to just after `main()` in its own `try`; the navigation block reuses `roomDir`. Then `emitVoiceReminder({roomBound, promptIndex: TURN_PROMPT_INDEX})`. The line keeps its D-16 place: after `main()`, before GRAPH FINDINGS (3828-3831).
6. `emitVoiceReminder(ctx)` reads `~/.mindrian/voice-reminder-mode.json` (absent or unreadable = cadence) and calls the rule.
7. SessionStart: `scripts/sessionstart-coordinator.cjs` `main()` (225) reads stdin; when `source` is `compact` and `session_id` is safe, it creates the empty `.compact` file (its only writer). This runs before the flag branch at 230.

Automatic revert:
- Rows: `scripts/check-voice-style.cjs` resolves `resolveSessionRoom({sessionId, cwd, requireOwnership: true})` once per Stop and writes `room_bound: true|false` on each row; `lib/hmi/voice-style-log.cjs` adds `room_bound` to the row whitelist (250).
- Check: new `checkReminderRevert()` in `lib/hmi/voice-style-log.cjs`, called from coordinator `main()` before the flag branch, in a `try`. It reads the live file and `.1` (`readVoiceStyleRows` 268 on each; rotation keeps one `.1`, 166-172, 208-217).
  - Baseline: the first run that finds no mode file computes the version 7 glyph-miss rate over all version 7 rows (version 7 rows have no `room_bound`; stated limit) with `computeRates` (295-323). If version 7 has fewer than 200 evaluated rows or the rate is null, the baseline is 0.008 (RESEARCH 6.4). It writes `{mode:'cadence', baseline_rate, baseline_n, at}`. Later runs reuse the stored baseline, so rotation cannot lose it.
  - Rate: version 8 rows with `room_bound: true` only. Revert when evaluated is at least 200, misses are at least 5, and the rate is more than 2 times the baseline: write `mode:'every'`, `reverted_at`, `v8_rate`. Mode `every` still requires a bound room (the rule above).
  - No automatic re-arm; deleting the file re-arms. The file has one writer.
- `lib/sessionstart/precedence-ladder.cjs` is unchanged: the check is not a contributor (contributors do not run under the flag, 230).
- Coordinator size after: about 263 lines, under its 280 budget (`hook-adapter-audit.cjs` 79).

Saving: a 20-turn room session sends 4 lines, saving 1200 tokens; a no-room session sends 0, saving 1500.

Three surfaces: CLI, Desktop Code local, Cowork: fewer tokens. Desktop chat: none (MCP instructions carry the voice).

Tests `tests/test-414-voice-cadence.cjs`: rule truth table (bound or not, index 1 to 20, null index, modes, env 0 and every); compact file reset; `nc` survives `endTurn`; the D-16 order (voice line before GRAPH FINDINGS); the revert on fixture logs: baseline stored on first run, reused after the live file rotates, null baseline -> 0.008, no-room rows ignored, revert at 2.1 times and not at 1.9 times, not under 200 evaluated or 5 misses; the revert runs with `MINDRIAN_MCP_FIRST=cli`.

### 3.5 M5: write-scope-check without the bash hop

hooks.json PreToolUse command `"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd" write-scope-check` -> `node "${CLAUDE_PLUGIN_ROOT}/scripts/write-scope-check.cjs"` (timeout 3 unchanged). Delete the 12-line bash wrapper `scripts/write-scope-check`. `write-scope-check.cjs` is unchanged. `data/arbitration-rule-catalogue.json` line 48 mechanism becomes `scripts/write-scope-check.cjs`.

Windows: 28 entries already run `node` directly. On Windows without Git Bash the guard runs for the first time (`run-hook.cmd` 54-56 exited 0) and can block a cross-room write: OR-414-6 working, a decided cross-platform change.

Test `tests/test-414-write-scope-direct.cjs`: the plan's first task, at the base commit before M5, runs the old command over the 4 verdict fixtures and the allow fixtures (including a win32-style path fixture) and stores `tests/fixtures/414/write-scope-golden.json` (exit code, stdout, stderr). The test compares the new command with the golden file.

Three surfaces: CLI, Desktop Code local, Cowork only.

### 3.6 M7: fail-closed audit

`tests/test-414-no-fail-closed.cjs`:
- Scope: each script named in hooks.json, plus each check module listed in the `CHECKS` arrays of `userprompt-dispatch.cjs` and `posttool-write-dispatch.cjs` (the scan follows dispatched checks). Excluded: the q02 and 412 files of RESEARCH 9.
- Patterns: `exit(2)`, `exitCode = 2`, `code: 2`, `permissionDecision`, `decision: 'block'`.
- Allowed, keyed by file plus function name: `write-scope-check.cjs` `block`; `review-contract-hook.cjs` enforce path; `check-card-fire.cjs` `buildEnforcementEnvelope`; `card-before-answer-hook.cjs` `deny`; `admin-command-gate.cjs` `block`; `userprompt-dispatch.cjs` `hostView`, `mergeViews`, `dispatch` (block plumbing for UserPromptSubmit).
- Pin: the PostToolUse dispatcher never exits 2 (a check returning code 2 is reported as `check_block_ignored` and passes).

## 4. What keeps blocking

write-scope verdicts (OR-414-6); card-fire intercept; card-before-answer deny; admin-command gate; review-contract enforce (off); web credential hit and brain_write (q02 files).

## 5. Measurement and acceptance

### 5.1 Harness

A test helper `tests/helpers/hook-weight-414.cjs` (not shipped) built on the exports of `scripts/measure-hook-cold-start.cjs` (491: `payloadFor`, `parseHookCommands`, `makeSandbox`, `hookEnv`, `spawnHook`, `statsOf`). It adds the fixtures of `tests/fixtures/414/`, both flag values, a room-bound leg, the session model of RESEARCH 1.4, and records the 1-minute load average; a run counts as idle only at 1.0 or less on 12 cores. `tests/fixtures/369/hook-cold-start-baseline.json` is regenerated in the Wave 2 commit.

### 5.2 Targets

| id | metric | target |
|---|---|---|
| T1 | top-level hook processes per session | Wave 0 value minus 90 or more (expected 297 -> 207) |
| T2 | shipped lines (non-test files, `git diff --numstat`) | deleted greater than added |
| T3 | Part 9 intake on Stop | `tests/test-414-stop-intake.cjs` green on both flag values |
| T4 | Stop wait p50 and child execs, no room and room, flag cli | at or below the flag-unset Wave 0 values |
| T5 | write wait p50, dev-repo file | 100 ms or less |
| T6 | write wait, room `.md` file | p50 at or below Wave 0; p95 12.5 s or less with a held write.lock |
| T7 | fail-closed audit | green |
| T8 | reminder tokens per 20-turn session | 0 no room, 300 room |

Line ledger (estimates; the plan counts exactly before Wave 1):

| change | shipped added | shipped deleted |
|---|---|---|
| D1 on-stop 58-148 | 0 | 91 |
| D1 check-card-fire 1829-1849 | 0 | 21 |
| D1 ambient-stop 26-53, 108-118 | 0 | 39 |
| D1 hooks-markers entry and note | 0 | 6 |
| D1 hook-adapter-audit on-stop parts | 0 | 28 |
| D1 handler ambient doc 222-236 | 3 | 15 |
| D3 on-stop clock and session reuse | 4 | 6 |
| M5 bash wrapper, catalogue line | 1 | 13 |
| hooks.json: 7 write entries out, 1 in | 10 | 70 |
| M2 dispatcher | about 95 | 0 |
| M2 `run()` for 6 scripts, net of moved lines | about 70 | 0 |
| M2 and M4 userprompt-dispatch options, `nc`, compact read | about 25 | 0 |
| M4 intent-classifier chain and mode read | about 20 | about 4 |
| M4 larry-identity rule | about 12 | about 4 |
| M4 voice-style-log revert and whitelist | about 35 | 0 |
| M4 check-voice-style room field | about 8 | 0 |
| M4 coordinator stdin, compact file, revert call | about 12 | 0 |
| total | about 295 | about 302 |

The margin is thin. Rule for the plan: count exactly before Wave 1. If added is not less than deleted, M2 converts only the 3 scripts that already have guards (detector, gsd hook, memory hook) and leaves frontmatter, auto-commit and auto-explore as their own entries (PostToolUse write 7 -> 4 processes, about 50 fewer added lines).

Tests are reported apart: removed flag-branch and wrapper legs; added 6 test files and a helper.

`tests/run-all-414.sh` runs: the 6 `tests/test-414-*.cjs` files, `tests/run-all-400.4.sh`, `tests/run-all-400.5.sh`, `tests/test-369-hook-require-graph.cjs`, `tests/test-386-last-session-baseline.cjs`, `tests/test-3696-voice-reminder.cjs`, `tests/test-3696-identity-parity.cjs`, `tests/test-346-catalogue-schema.cjs`, `tests/test-389-hook-unwire.cjs`, and every file in 7.2.

## 6. Deferred (not in 414)

- D2, delete `scripts/gsd-artifact-graph-hook.cjs`: the session-start reconcile resolves only the active room (`scripts/session-start-reconcile.cjs` 29-43) while the hook resolves from the file's `.room-root` (hook 103-130), and the reconcile runs through bash, which does not run on Windows without Git Bash (`run-hook.cmd` 54-56). It stays, as a dispatcher check.
- The detached-child Stop close-out, the Stop merge, the close-out tiers, lock and stamp (CTO amendment).
- The SessionStart merge and the npm reconcile order (RESEARCH R6).
- The in-process derive drain; the agentshield once-per-version gate.
- A shared dispatch module; the PreToolUse write merge.
- Node ports of `session-start` and `post-write`.
- The `MINDRIAN_MCP_FIRST` branches of the statusline and the SessionStart coordinator.

## 7. Sequencing, tests to change, rollback

### 7.1 Waves

- Wave 0: the harness helper and the idle baseline; the write-scope golden fixture at the base commit.
- Wave 1, one commit per move: D1, D3, M2 code (unwired), M4. Each rolls back by its own revert.
- Wave 2: one hooks.json commit (M2 wiring, M5 command, wrapper deletion, catalogue line 48), after q02 has its SUMMARY. If 413 has not landed, go ahead.
- Wave 3: after-measure; the SUMMARY records T1 to T8 and the exact ledger.

### 7.2 Tests and data that change, by commit

| commit | file | change |
|---|---|---|
| D1 | `tests/test-198-adapter-budget.test.cjs` (96, 237-281) | drop the on-stop leg and budget |
| D1 | `tests/test-198-local-only.test.cjs` | re-pin if it names the on-stop marker |
| D1 | `tests/test-198-stop-gate-retry-ceiling.test.cjs` | retarget CLI-flag legs to the `stop_gate_check` tool path |
| D1 | `tests/test-3551-concurrency.cjs` | drop the flag legs for on-stop and ambient-stop |
| D1 | `tests/test-3551-tri-polar.cjs` (338-345, 365) | re-pin to the legacy CLI body |
| D1 | `tests/test-402-card-fire-envelope.cjs` | drop the flag no-op leg |
| D1 | `tests/test-tr-tripwire.cjs` (774-798) | re-pin the `MINDRIAN_MCP_FIRST: 'all'` leg if it runs on-stop |
| D1 | `tests/test-261030-8vd-onstop-wait.cjs`, `tests/test-quick-260911-juq-hooks-json-top-level.cjs` | re-pin to the new hooks-markers content |
| M4 | `tests/test-3696-voice-reminder.cjs` (7, 110, 134-140), `tests/test-3696-identity-parity.cjs`, `lib/memory/userpromptsubmit-integration.test.cjs` | new rule and VERSION 8 |
| Wave 2 | `tests/test-261029-qef-hook-timeouts.cjs` (180 and the PostToolUse rows) | new commands and timeouts |
| Wave 2 | `tests/test-run-hook-cmd.cjs` (147, 156) | use a fixture script `exit2-probe` in a temp copy of the plugin tree in place of `write-scope-check` |
| Wave 2 | `test/83-hook-dispatch.test.cjs` (29-35, 66, 86-93), `test/83-write-scope-check.test.cjs` (31) | point at `scripts/write-scope-check.cjs` |
| Wave 2 | `tests/test-346-catalogue-schema.cjs` (271-293), `data/arbitration-rule-catalogue.json` (48) | mechanism path |
| Wave 2 | `tests/test-402-hook-stdout-shape.cjs`, `tests/test-389-hook-unwire.cjs` census, `tests/fixtures/369/hook-cold-start-baseline.json` | new entry counts and shapes |

Before each commit, the plan runs `grep -rlnE "<old command or symbol>" tests test lib` for that move and adds any file not in this table.

### 7.3 Rollback

Revert the commit of the move. The Wave 2 revert restores the 7 write entries, the wrapper and the catalogue line together.

## 8. Files

Delete: `scripts/write-scope-check` (bash wrapper).
Create: `scripts/posttool-write-dispatch.cjs`, `tests/test-414-*.cjs` (6), `tests/helpers/hook-weight-414.cjs`, `tests/fixtures/414/*`, `tests/run-all-414.sh`.
Modify: `scripts/on-stop`, `scripts/check-card-fire.cjs`, `scripts/ambient-stop.cjs`, `data/hooks-markers.json`, `lib/mcp/hook-adapter-audit.cjs`, `lib/mcp/stop-gate-handler.cjs` (doc only), `scripts/userprompt-dispatch.cjs`, `scripts/frontmatter-schema-validator.cjs`, `scripts/async-artifact-auto-commit.cjs`, `scripts/auto-explore-fingerprint.cjs`, `scripts/memory-completion-detector.cjs`, `scripts/gsd-artifact-graph-hook.cjs`, `scripts/memory-artifact-graph-hook.cjs`, `lib/hmi/larry-identity.cjs`, `lib/hmi/voice-style-log.cjs`, `scripts/check-voice-style.cjs`, `scripts/intent-classifier.cjs`, `scripts/sessionstart-coordinator.cjs`, `hooks/hooks.json`, `data/arbitration-rule-catalogue.json`, the tests of 7.2.
Do not modify: RESEARCH 9 list; `lib/sessionstart/precedence-ladder.cjs`.

## 9. Open questions

None.
