---
phase: 414
kind: EGM Elephant design
revision: r3 (small, deletion first; Goldfish r2 resolved in egm-review/414-goldfish-r2-resolution.md)
date: 2026-12-15
plugin_head: 5459f7d0d
reads: 414-CONTEXT.md (OR-414-1..7, CTO decision), 414-RESEARCH.md, egm-review/414-goldfish-r1.md and r2.md with their resolutions
canon_parts: [9, 11, 12]
status: design r3, waiting for Goldfish r3
---

# 414 Design r3: a smaller hook diet, deletion first

## Change log r2 to r3

Orchestrator decision 2026-12-15 (CTO, OR-414-1): r2 was too big (0 lines deleted, about 9 new files, 1065 unwired lines kept). r3 keeps 5 moves and drops the rest to a Deferred section.
- Kept and reshaped: the PostToolUse write dispatcher (now a reuse of `scripts/userprompt-dispatch.cjs` `dispatch()`, no new shared module); the voice cadence with an automatic revert computed from existing per-version rates (no new row field, no stored baseline); the bash hop dropped for write-scope-check by a command-line change only; the fail-closed audit.
- New: deletion of the Stop `MINDRIAN_MCP_FIRST` branch (measured slower, and it skips conversation intake, section 3.1); deletion of `scripts/gsd-artifact-graph-hook.cjs` (a per-write full reconcile that the session-start reconcile already runs).
- Dropped (section 6): the Stop close-out rewrite and the detached child, tier A and tier B, the close-out lock and stamp, the SessionStart merge, the in-process derive drain, the agentshield gate, `lib/core/hook-dispatch.cjs`, the close-out helpers, the PreToolUse merge, `run()` on check-card-fire, check-voice-style and write-scope-check.

## 0. Rulings

OR-414-1 lightness first. OR-414-2 no block for slowness, a crash or doubt. OR-414-3 EGM. OR-414-4 no Part 8 guard files, no brain-client, no 413 matchers. OR-414-5 measure before and after. OR-414-6 keep the write-scope room isolation. OR-414-7 voice reminder in room sessions on prompt 1, after a compact and every 5th prompt, with an automatic revert. CTO decision on Stop: one close-out code path; r3 meets it by deleting the second (daemon) path on the CLI.

## 1. Goals

- G1. Fewer hook processes per session, measured (T1).
- G2. Net shipped lines deleted greater than shipped lines added (T2).
- G3. Part 9 conversation intake runs on every Stop of a room session, on both values of `MINDRIAN_MCP_FIRST` (T3).
- G4. No hook in scope refuses a call for slowness, a crash or doubt (T7).

## 2. Layout

| event | entries before | after | change |
|---|---|---|---|
| SessionStart | 9 | 9 | none |
| UserPromptSubmit | 1 | 1 | voice cadence |
| PreToolUse | 6 | 6 | write-scope-check runs `node` directly |
| PostToolUse | 10 | 4 | 7 write entries -> 1 dispatcher; gsd-artifact-graph-hook deleted |
| Stop | 5 | 5 | the flag branches inside on-stop, check-card-fire and ambient-stop are deleted |
| other 7 events | 7 | 7 | none |
| total | 38 | 32 | |

Top-level hook processes per typical session (RESEARCH 1.4 model): PostToolUse write 105 -> 15; everything else unchanged. Total 297 -> 207. Stop children on the owner machine fall because the daemon wake and query (`on-stop` 70-95, 3 `node` launches plus an HTTP round trip) no longer run.

hooks.json entries are found by command string, not by line number, at the start of the wiring commit (`grep -n` on each command string), so a 413 edit that shifts lines does not matter.

## 3. The moves

### 3.1 D1: delete the Stop flag branch (CLI)

What: delete `scripts/on-stop` lines 58-148 (the `MINDRIAN_MCP_FIRST` thin adapter); delete the flag no-op in `scripts/check-card-fire.cjs` `main()` (comment 1829-1841, check 1842-1846); delete the stand-down in `scripts/ambient-stop.cjs` (header 26-53, code 108-118); delete the on-stop entry of `data/hooks-markers.json` `_mcpFirst198Migrated` (16-18) and the on-stop budget of `lib/mcp/hook-adapter-audit.cjs` (37-80, the on-stop parts).

Why:
- Measured: the flag branch costs 1181 to 3237 ms per Stop against 417 to 1123 ms for the legacy body, no room (RESEARCH 1.3).
- Part 9 defect, PROVEN in code: on the flag branch the close-out runs in the daemon. `_closeOutMemoryLifecycle` spawns `memory-lifecycle.cjs stop` with the daemon's environment (`lib/mcp/stop-gate-handler.cjs` 119-128), and conversation intake reads only `process.env.MINDRIAN_TRANSCRIPT_PATH` (`scripts/memory-lifecycle.cjs` 271). The daemon never sets it; the Stop hook sets it only in its own process (`on-stop` 44). So on a flag-on CLI no conversation turn reaches room.db from Stop. The legacy body sets it and runs intake (`on-stop` 44, 344-346).
- One code path per surface: the CLI Stop runs the legacy body for every user; Desktop keeps `stop_gate_check` -> `closeOutRoom` unchanged.

Effect on the owner machine (the only known host with the flag): Stop behaves as it does for every npm user. check-card-fire owns the card (its side-file caps bound the blocks); ambient-stop owns the evaluator. The statusline and the SessionStart coordinator keep their flag branches (out of scope).

Risk: a model that also calls the `stop_gate_check` tool on the CLI (`lib/mcp/runtime-instructions.cjs` 37) runs a second card predicate. This already happens for every user with the flag unset; D1 does not add it (Goldfish r2 M-01, contested in the resolution).

Rollback: revert the D1 commit.

Tests:
- T3 (Part 9, G3), new `tests/test-414-stop-intake.cjs`: a fixture room, a fixture transcript with 2 new turns, the Stop payload piped into `bash scripts/on-stop` with `MINDRIAN_MCP_FIRST=cli` and then unset; both runs add the new user and assistant fragments to room.db; a third Stop with no new turns adds none.
- `tests/test-414-stop-flag-gone.cjs`: with `MINDRIAN_MCP_FIRST=cli`, check-card-fire returns the same verdict as with the flag unset on the existing card-fire fixtures, and ambient-stop reaches its evaluator (dry-run capture).
- The test-198 legs that pin the CLI flag branch are deleted or re-pinned to the legacy body; the plan lists them from `grep -ln MINDRIAN_MCP_FIRST tests/*.cjs` (RESEARCH and r2 review name test-198-stop-gate-retry-ceiling, test-241-guardian-tripolar-parity, test-3551-concurrency among 10).

### 3.2 D2: delete `scripts/gsd-artifact-graph-hook.cjs`

What: delete the file (219 lines) and its hooks.json entry (PostToolUse, command `node "${CLAUDE_PLUGIN_ROOT}/scripts/gsd-artifact-graph-hook.cjs"`), and its legs in `tests/test-261029-qef-hook-timeouts.cjs` and `tests/test-224-resolver-fallback.cjs`.

Why: on every `.planning/*.md` write it runs the FULL idempotent planning reconcile (its header lines 16-23). The session-start reconcile runs the same `reconcilePlanningArtifacts` in one process (`scripts/session-start` 1569-1573, `scripts/session-start-reconcile.cjs`) and is the "universal net" by the hook's own header (12-13). It works only in a repo with `.planning/` (census class C). Effect: planning nodes reach the graph at the next session start, not at the write.

`scripts/memory-artifact-graph-hook.cjs` stays: the room cortex is read mid-session (context_assemble cortex leg), so its immediacy has a reader.

Rollback: revert the D2 commit.

### 3.3 M2: PostToolUse write, 7 processes to 1, by reuse

New `scripts/posttool-write-dispatch.cjs`, about 90 lines, built on the exported `dispatch()` of `scripts/userprompt-dispatch.cjs` (export line 393-397). No new shared module.

Changes to `scripts/userprompt-dispatch.cjs` (byte-identical output for UserPromptSubmit, guarded by `tests/test-400.4-dispatch-parity.cjs` and `tests/test-400.5-dispatch-notes.cjs`):
- `dispatch(input, opts)` accepts `opts.event` (default `'UserPromptSubmit'`) and passes it to `mergeViews`, which writes it as `hookEventName` (today hard-coded at 131).
- `dispatch` accepts `opts.deadlineMs` (default `DEADLINE_MS`, 2500) for `stopAt` (168).

The dispatcher:
1. Reads stdin, takes `tool_input.file_path`, normalises backslashes as `post-write` does (258-271).
2. Classifies once: inside a `.room-root` tree (walk as `post-write` 25-55); a STATE.md above (379-395, no hop cap, kept for parity); a `*/room/*` or `*/rooms/*` path (360-373); a memory basename. None true: prints `{}` and exits before any check loads.
3. Calls `dispatch(stdin, {checks, event:'PostToolUse', deadlineMs: 8500})` with checks in this order:
   - `post-write`: a check whose `run()` spawns `bash scripts/post-write` (bash through `lib/core/platform.cjs` `resolveHookShell`; skipped for kind `wsl-launcher` or no bash) with the same stdin, spawn timeout 5000 ms with kill, stdout collected on `close`; returns `{code:0, stdout, stderr}`.
   - frontmatter validator, auto-commit, memory-completion-detector, auto-explore fingerprint, memory-artifact-graph-hook: each a `run(input)` export that returns `{code, stdout, stderr}`.
4. Prints the envelope.

`run()` exports: `frontmatter-schema-validator.cjs`, `async-artifact-auto-commit.cjs`, `auto-explore-fingerprint.cjs` have top-level code today (no `require.main` guard); each moves its body into `run(input)` and keeps a guarded CLI `main()`. `memory-completion-detector.cjs` and `memory-artifact-graph-hook.cjs` already have a guard and exports (224, 254); each gains a small `run()`. None of these five has a `try { } catch` around a verdict, so no HookExit hazard (Goldfish r2 M-12 applied only to write-scope-check, which r3 does not convert).

Effect: the completion detector now reads the final `last-cascade.json` of the same write (RESEARCH R5 fixed). A killed post-write leaves its `pending` record; the detector skips a pending record (detector 56-59).

Wait model: the host waited for the slowest of 7 parallel hooks (RESEARCH 1.4: 132 ms); now it waits for the sum of in-process checks. T5 and T6 guard both cases.

Rollback: revert the M2 wiring commit (the 5 scripts keep working as CLIs).

Tests (`tests/test-414-posttool-dispatch.cjs`): envelope parity against the 6 remaining scripts run one by one in order, for fixtures in `tests/fixtures/414/`: room `.md`, room binary, STATE.md, memory MD, `*/rooms/*` path, a dev-repo source file (no room, no STATE.md above), a Windows-style path; the fast path loads no check module; the detector sees the final record of the same write; a throwing check does not stop later checks; a post-write that hangs past 5 s is killed and the envelope still goes out. Regression: `tests/run-all-400.4.sh`, `tests/run-all-400.5.sh`, `tests/test-369-hook-require-graph.cjs` (one string-literal `require` per check).

### 3.4 M4: voice cadence (OR-414-7) with an automatic revert from existing data

Rule, `lib/hmi/larry-identity.cjs` `shouldEmitVoiceReminder(promptText, env, ctx)`:
- `ctx.mode === 'every'` or `env.MINDRIAN_VOICE_REMINDER === 'every'`: today's rule.
- Default: emit when `ctx.roomBound` is true and `ctx.promptIndex % 5 === 1` (prompts 1, 6, 11, 16: this design reads "every 5th prompt" as every 5 prompts starting at prompt 1). `promptIndex` null: emit when `roomBound`.
- `MINDRIAN_VOICE_REMINDER=0`: off.
- `VERSION` moves from 7 to 8 in the same commit (the template version is the cadence marker for the revert).

Channels:
- `promptIndex`: the turn marker of `scripts/userprompt-dispatch.cjs` gains `nc`, the count of prompts whose first non-space character is not `/`. `beginTurn` increments it; `writeMarker` (255-265) and `endTurn` (301-308) carry it; `readMarker` tolerates its absence (old markers). `dispatch` passes `{promptIndex: nc}` in the run options (199).
- Compact reset: the SessionStart coordinator, when its stdin payload has `source: 'compact'`, creates the empty file `~/.mindrian/userprompt-turns/<session>.compact` (its only writer). `beginTurn` sees it, sets `nc` to 0 before incrementing, and deletes it. The coordinator reads stdin for this (today it reads none, 225-237).
- `roomBound`: in `scripts/intent-classifier.cjs` the session room resolution (`resolveSessionRoomDir`, 1201, called at 3898) moves above `emitVoiceReminder` (3856), and its result is reused by the navigation block. The voice line keeps its D-16 place (right after `main()`, before GRAPH FINDINGS, 3828-3831). Null or the no-room sentinel means not bound.

Automatic revert:
- `lib/hmi/voice-style-log.cjs` already computes per-template-version rates (`computeRates`, 289-323) from `readVoiceStyleRows` (268).
- One check at SessionStart, as a coordinator contributor that returns no text (about 30 lines, in `scripts/sessionstart-coordinator.cjs`): read the rows, take `voice-glyph-present` for version 8 and version 7. Revert when version 8 has at least 200 evaluated turns and at least 5 glyph misses, and its rate is more than 2 times the version 7 rate. Revert = write `~/.mindrian/voice-reminder-mode.json` `{mode:'every', at, v8_rate, v7_rate}`; the prompt hook reads it (absent file = cadence). The file has one writer and no stored baseline; the baseline is the live version 7 rate from rows that exist today (RESEARCH 6.4: 487 + 6246 evaluated, 0.6 to 0.8 %).
- Known limit, stated: version 7 rows mix room and no-room sessions; there is no room field and r3 adds none. A wrong revert costs only the old 75 tokens per prompt.

Saving: a 20-turn room session sends 4 lines, saving 1200 tokens; a no-room session sends 0, saving 1500.

Tests (`tests/test-414-voice-cadence.cjs`): truth table (bound, index 1 to 20, null index, compact reset, modes, env); revert at 2.1 times and not at 1.9 times; not under 200 evaluated or under 5 misses; the D-16 order (voice line before GRAPH FINDINGS); `tests/test-3696-operation-doctrine.cjs` and the larry-identity carrier tests stay green.

### 3.5 M5: write-scope-check without the bash hop

hooks.json PreToolUse command `"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd" write-scope-check` -> `node "${CLAUDE_PLUGIN_ROOT}/scripts/write-scope-check.cjs"`; delete the 12-line bash wrapper `scripts/write-scope-check`. No code change in `write-scope-check.cjs`.

Windows: `node` direct is the form 30 other entries already use. On Windows without Git Bash the guard runs for the first time (`run-hook.cmd` 54-56 exited 0 there) and can block a cross-room write: this is OR-414-6 isolation working. Stated as a decided cross-platform change.

Test: `tests/test-414-write-scope-direct.cjs` runs the 4 verdict fixtures and the allow fixtures through the new command and the old one and compares exit code, stdout and stderr.

### 3.6 M7: fail-closed audit

`tests/test-414-no-fail-closed.cjs` scans every script named in hooks.json (excluding the q02 and 412 files of RESEARCH 9) for `exit(2)`, `exitCode = 2`, `permissionDecision` and `decision: 'block'`, and allows them only on named verdict paths: write-scope verdicts, review-contract enforce mode, card-fire intercept, card-before-answer deny, admin-command gate. RESEARCH 7 found no other path today.

## 4. What keeps blocking

Unchanged from r2 section 4: write-scope verdicts (OR-414-6), card-fire intercept, card-before-answer deny, admin-command gate, review-contract enforce (off), web credential hit and brain_write (q02 files).

## 5. Measurement and acceptance

Harness: `scripts/measure-hook-cold-start.cjs` (reads hooks.json, sandboxes HOME, n runs, p50 and p95). Additions for 414 (contract; mechanics in the plan): the payloads and fixtures of `tests/fixtures/414/`; both flag values; the 1-minute load average recorded, and a run counts as idle only at 1.0 or less on 12 cores; the session model of RESEARCH 1.4. `tests/fixtures/369/hook-cold-start-baseline.json` is regenerated in the wiring commit.

| id | metric | target |
|---|---|---|
| T1 | top-level hook processes per session | before (Wave 0, expected 297) minus 90 or more; after expected 207 |
| T2 | shipped lines | deleted greater than added; both reported from `git diff --numstat` over non-test files |
| T3 | Part 9 intake | `tests/test-414-stop-intake.cjs` green on both flag values |
| T4 | Stop wait p50, no room, flag cli | at or below the flag-unset Wave 0 value |
| T5 | write wait p50, dev-repo file | 100 ms or less |
| T6 | write wait p50, room `.md` file | at or below Wave 0 (today the slowest of 7) |
| T7 | fail-closed audit | green |
| T8 | reminder tokens per 20-turn session | 0 no room, 300 room |

Line ledger (ASSUMED estimates; the plan counts exactly):

| change | shipped lines added | shipped lines deleted |
|---|---|---|
| D1 on-stop branch, check-card-fire no-op, ambient-stop stand-down, hooks-markers entry, adapter-audit budget | 0 | about 175 |
| D2 gsd-artifact-graph-hook.cjs | 0 | 219 |
| M5 bash wrapper | 0 | 12 |
| hooks.json (7 write entries and the gsd entry out, 1 in) | about 10 | about 70 |
| M2 dispatcher, 5 `run()` exports, 2 options in userprompt-dispatch | about 200 | 0 |
| M4 rule, marker `nc`, compact file, resolution move, revert contributor | about 75 | 0 |
| total | about 285 | about 476 |

Tests are reported apart: deleted flag-branch and gsd-hook legs, added 5 test files.

## 6. Deferred (not in 414)

- The Stop merge into one process, the close-out rewrite, the detached child, tiers, lock and stamp (r1 and r2 3.1).
- The SessionStart merge and the npm reconcile order (r2 3.3), including the R6 install race.
- The in-process derive drain; the agentshield once-per-version gate.
- A shared dispatch module; the PreToolUse write merge.
- The node ports of `session-start` and `post-write`.
- The `MINDRIAN_MCP_FIRST` branches of the statusline and the SessionStart coordinator.

## 7. Sequencing and rollback

- Wave 0: harness additions and the idle baseline.
- Wave 1, one commit per move (D1, D2, M2 code, M4, M5): each is independent and each rolls back by its own revert. M2 code lands without wiring.
- Wave 2: the hooks.json commit (M2 wiring, D2 entry, M5 command), after q02 has its SUMMARY. If 413 has not landed, go ahead; entries are found by command string. The same commit re-pins the hooks.json tests and regenerates the 369 baseline. `data/arbitration-rule-catalogue.json` needs no change: the Stop entries and their scripts stay (test-346 lines 221-230 still hold).
- Wave 3: after-measure; SUMMARY records T1 to T8 and the line ledger.

## 8. Files

Delete: `scripts/gsd-artifact-graph-hook.cjs`, `scripts/write-scope-check` (bash wrapper).
Create: `scripts/posttool-write-dispatch.cjs`, `tests/test-414-*.cjs` (5), `tests/fixtures/414/*`, `tests/run-all-414.sh`.
Modify: `scripts/on-stop`, `scripts/check-card-fire.cjs`, `scripts/ambient-stop.cjs`, `data/hooks-markers.json`, `lib/mcp/hook-adapter-audit.cjs`, `scripts/userprompt-dispatch.cjs`, `scripts/frontmatter-schema-validator.cjs`, `scripts/async-artifact-auto-commit.cjs`, `scripts/auto-explore-fingerprint.cjs`, `scripts/memory-completion-detector.cjs`, `scripts/memory-artifact-graph-hook.cjs`, `lib/hmi/larry-identity.cjs`, `scripts/intent-classifier.cjs`, `scripts/sessionstart-coordinator.cjs`, `hooks/hooks.json`, `scripts/measure-hook-cold-start.cjs`, `tests/fixtures/369/hook-cold-start-baseline.json`, the pinned tests.
Do not modify: RESEARCH 9 list.

## 9. Open questions

None.
