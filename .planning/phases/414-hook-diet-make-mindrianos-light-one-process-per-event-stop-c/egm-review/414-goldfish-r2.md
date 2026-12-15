# Goldfish Review Report: 414 r2

**Target:** `.planning/phases/414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c/414-DESIGN.md` (r2, whole document)
**Round:** 2. The 4 reviewers were new. None of them saw the round 1 reasoning. The reading list was CONTEXT, RESEARCH, the r1 report and its resolution, CLAUDE.md, and the repo code.
**Verdict:** NOT READY for /gsd-plan-phase. All 4 reviewers returned NOT READY.

D = 414-DESIGN.md. Code paths are relative to `/home/jsagi/dev/MindrianOS-Plugin`.

## Reviewer Status

| Reviewer | Status | Raw counts (B / M / m) |
| --- | --- | --- |
| `egm-design` | completed | 2 / 7 / 4 |
| `egm-codebase-details` | completed | 3 / 7 / 8 |
| `egm-implementation-readiness` | completed | 1 / 7 / 6 |
| `egm-zoom-out` | completed | 0 / 5 / 5 |

Reviewers not run: none.

After the duplicates were merged: **Blockers 2, Majors 20, Minors 17.**

The synthesizer checked 3 findings in code: B-01 (`scripts/sessionstart-coordinator.cjs`:48 and `lib/mcp/adapter-client.cjs`:24), B-02 (D:194) and M-12 (`scripts/write-scope-check.cjs`:425-447). All 3 hold.

## Findings

| id | severity | reviewer | finding | evidence | fix |
| --- | --- | --- | --- | --- | --- |
| B-01 | Blocker | design, codebase-details | The npm reconcile pre-phase cannot run inside the coordinator. The coordinator loads an npm dependency at load time. If `node_modules` is missing or out of sync, the require throws before the reconcile starts, so the install is never repaired. Today the reconcile is its own process and loads only built-in modules. | D:191; `scripts/sessionstart-coordinator.cjs`:48 requires `lib/mcp/adapter-client.cjs`, which requires `@modelcontextprotocol/client` at line 24; `scripts/sessionstart-npm-reconcile.cjs`:49-50 | Load `adapter-client` lazily inside `runThinAdapter`, or start the pre-phase from an entry that uses only built-in modules and require the coordinator after it. Add a test that removes `node_modules` and checks that the reconcile still runs. |
| B-02 | Blocker | design, codebase-details, impl-readiness | The derive drain runs in-process with a "3 s cap". This brings back the 379.1 runaway drain, and a synchronous step cannot be capped (D:97). It also removes the telemetry `--sweep`. The no-room Stop rule (D:122) depends on that sweep, so the r1 B1 no-room leg fails. | D:194, D:122, D:97; `scripts/gsd-graph-derive-drain.cjs`:937-944 (`--sweep` spawn only in `main()`), 946-970 (detached `--worker`, 379.1 comment), 995-1014 (export is `drainDerive` only), 123 (240 s budget) | Export `startDetached()` built from `main()` 937-970. Call it from the coordinator. Never call `drainDerive` in-process. Add a test: a no-room session queues a telemetry row, and the next SessionStart drains it. |
| M-01 | Major | design, codebase-details, impl-readiness | `stop_gate_check` on the CLI is a second card owner, so G3 fails. Tier A also runs twice. The server cannot tell the CLI from Desktop, so the design cannot key its surface column on the surface. | D:48, D:133-141; `lib/mcp/runtime-instructions.cjs`:37; `lib/mcp/stop-gate-handler.cjs`:629, 633-695, 735-736; `lib/mcp/gate-render.cjs`:143-146; `tools/stop-gate.cjs`:58 (default `'cli'`) | Pass a caller value (`'hook-child'` or `'tool'`) to `closeOutRoom`. State the CLI tool policy, for example close-out only with no card predicate when a Stop hook ran this session. Add T-M1-11. |
| M-02 | Major | design, codebase-details, impl-readiness | The tier B gate on `.mindrian/` drops the synchronous STATE.md rebuild that on-stop-state runs when the room has no `.mindrian/` (DD-2) or no STATE.md. Desktop also changes, because the handler creates `.mindrian` today. | D:145; `scripts/on-stop-state`:25-27, 43-45, 64-69, 144-169; `lib/mcp/stop-gate-handler.cjs`:373 | With no `.mindrian/`, run B1 with no lock and no stamp, on the on-stop-state triggers. Gate only B2 to B6 on `.mindrian/`. |
| M-03 | Major | design, impl-readiness | The SessionStart timeout is shorter than the budgets. 150 + 10 + 35 = 195 s, plus up to 4.5 s for the reserved block and 3 s for the background steps, against a host timeout of 190 s. A host kill drops the whole envelope on an update session. | D:106, D:191-194 | Raise the timeout to 210 s or more, or set one global deadline with an output reserve below the timeout. |
| M-04 | Major | design, zoom-out | Moving parallel hooks into 1 process makes the wait a sum, not a maximum, for a room-file write and for SessionStart. The host waits for the background step too. No target guards either wait. T6 covers a dev-repo file only, and K6 is a GUESS. | D:183 (K6), D:191-194, D:274 (T6); RESEARCH 1.4 (today 132 ms write, 2432 ms SessionStart, maximum of parallel hooks) | Add T8 (room-file write wait p50 at or below Wave 0) and T9 (SessionStart wait p50 at or below Wave 0, background cap included). |
| M-05 | Major | zoom-out, impl-readiness, codebase-details | The automatic voice revert cannot be computed. No existing row has `room_bound`, so the "last 500 room-bound rows under `every`" baseline is always empty and the 0.8 % fallback always applies. The row whitelist drops `room_bound`. Voice rows are written in step 3, but the room is resolved in step 4. No file names a writer for the first mode file. With n = 100 and 0.8 %, 2 misses flip the mode. `computeRates` already gives the rate per template version. | D:118-119, D:215-216; `lib/hmi/voice-style-log.cjs`:235-262 (row builder), 250 (whitelist), 268 (`readVoiceStyleRows`), 295-323 (`computeRates`; D cites 290-301 as the row builder) | Bump the larry-identity `VERSION` at the cadence switch and use the live rate of the earlier version as the baseline (no stored baseline), or write `{mode, switched_at, baseline:0.008}` when the file is absent. Delete the 500-row rule. Resolve the room before the voice step. Add `room_bound` to line 250. Set a minimum miss count of 5 or more. Correct the line reference. |
| M-06 | Major | impl-readiness, codebase-details | Moving the voice line after the room resolution breaks the D-16 order. The line must come right after `main()` starts, before GRAPH FINDINGS. | D:212; `scripts/intent-classifier.cjs`:3828-3831 (D-16), 3856, 3896-3900 | Move the room resolution above `emitVoiceReminder` and reuse `roomDir` for the nav block. Add an order test. |
| M-07 | Major | impl-readiness, design | Wave 1 changes code that already runs: the coordinator legs (which duplicate reconcile, preflight, breakthrough, ambiguous and agentshield output beside their own entries), `closeOutRoom` tiers on Desktop, `check-card-fire` `main()`, and the voice cadence default. Rollback 7.2 reverts only Wave 2. Between the waves the voice revert has no `room_bound` data. | D:171, D:294 ("No hooks.json edit"), D:300; `hooks/hooks.json`:9, 21, 45, 69, 81, 105 | Put the new coordinator legs behind a `--merged` argv flag that only the Wave 2 command passes. Keep the cadence on `every` until the wiring commit. State the rollback for each Wave 1 change. |
| M-08 | Major | design | Tier A transcript intake is not locked. D:131 says each tier A step has its own lock or is append-only, but memory-lifecycle counts stored turns and then inserts `turns.slice(count)` with no lock or transaction. 2 children can run together (a card block followed by the `stop_hook_active` Stop, or the CLI child plus `stop_gate_check`). Both insert the same turns, the stored count passes the real count, and later turns are skipped for good (Part 9). | D:117, D:122, D:131; `scripts/memory-lifecycle.cjs`:274-295 | Serialize tier A per session with `job-lock` on `<room>/.mindrian/closeout-<session>.lock`. The loser waits up to N s or leaves a rerun flag. Add a test with 2 children running at the same time. |
| M-09 | Major | design, impl-readiness | The change stamp can miss changes and a hung tier B can freeze. (a) The stamp is written after tier B, so files written during tier B look older than the stamp. (b) ROOM.md is excluded, but on-stop-state keeps it on purpose. (c) B1 has no cap, and during a synchronous `compute-state` the lock heartbeat does not run, so the lock stays held for 6 h or more. | D:146-147; `scripts/on-stop-state`:30-32; `lib/core/job-lock.cjs`:21-29, 343-348 | Set `at_ms` at the start of the walk. Keep ROOM.md in the check. Give B1 a timeout of about 60 s and the child a hard exit timer (as in `part8-egress-telemetry-drain.cjs`:33-35). Release the lock in `finally`. |
| M-10 | Major | design | The Windows K5 fallback cannot meet G2. It runs tier A and B in a Stop parent with an 8000 ms deadline, but `compute-state` alone measured 8382 ms. `finishCli` calls `process.exit` after stdout and can drop a pending write to the child's stdin. The drain reads only `session_id`. | D:100, D:122, D:157; RESEARCH R3; `lib/core/hook-io.cjs`:46-52; `scripts/part8-egress-telemetry-drain.cjs`:64-70 | Pass `--session` in argv and build `{session_id}` in the child, with no stdin pipe. On a K5 failure, skip tier B on the Windows CLI and let `stop_gate_check` or SessionStart run it later. |
| M-11 | Major | codebase-details, design | The claim that the close-out room "differs from on-stop only when another live session owns the active room" is false. `resolve-room` puts the registry active room first, then a basename scan, a workspace registry and a legacy `room/` folder, with no session or `.room-root` leg. `resolveSessionRoom` checks the binding, then the cwd `.room-root`, then the active room. They differ for a bound session, a cwd inside a room, and basename or legacy layouts. | D:120-121 (3.1.1 step 4); `scripts/resolve-room`:50-197; `lib/core/resolve-active-room.cjs`:490-542 | List each difference as a decided change. Extend T-M1-8 to cover them. |
| M-12 | Major | codebase-details | The HookExit conversion breaks write-scope verdicts. `allow()` and `block()` are called inside `try {} catch (_) {}`. A thrown `HookExit` is caught and execution falls through to the equality check. An in-scope write to a room that is not the active room is then blocked, and an out-of-set write to the active room is allowed. This breaks OR-414-6. | `scripts/write-scope-check.cjs`:425-447 (checked by the synthesizer) | Rethrow `HookExit` in that catch. Add both cases to T-M6-1. |
| M-13 | Major | codebase-details | The agentshield version gate is a hidden behaviour change. Today the scan runs once per session, and `last-scan.json` stores no version. "Output kept byte for byte" cannot hold when the scan is skipped. | D:193; `scripts/agentshield-sessionstart-scan.cjs`:11-12, 27-31, 101-111 | Keep the scan once per session, or list the change as decided, name the version field and test it. |
| M-14 | Major | codebase-details | The catalogue and test coupling is incomplete. `stop_hook_gates` is missing from 7.1, and test-346 asserts that both gate scripts are in the hooks.json Stop block. That test fails after Wave 2. | D 7.1; `data/arbitration-rule-catalogue.json`:7; `tests/test-346-catalogue-schema.cjs`:221-230 | Decide the new mechanism paths. Edit line 7 and test-346 in the wiring commit. |
| M-15 | Major | codebase-details, impl-readiness | The shared transcript tail has no API. The readers take a file path, not a buffer, and check-voice-style reads the tail twice. `turn-text.cjs` is not in the section 8 Modify list. | D:117-118; `lib/hmi/turn-text.cjs`:59, 320, 430, 448; `scripts/check-voice-style.cjs`:276, 305 | Add raw-tail variants with a stated signature (for example `readTurnText(path, {tail})`). List the file in section 8. |
| M-16 | Major | codebase-details | The order of ambient (A7) against the STATE.md refresh is not stated. Ambient class (c) must read a fresh stage. | D 3.1.3 A7; `lib/mcp/stop-gate-handler.cjs`:214-217, 448-449 | Run A7 after B1 when tier B runs. State the order. |
| M-17 | Major | zoom-out | Old scripts stay unwired "for 1 release" with no later phase named, so the phase ends heavier: 0 lines deleted, 1065 lines left as dead code with tests that pin them. Rollback does not need the files, because a revert of the commit that deletes them brings them back. | D:171, D:300, D:304; on-stop 687, on-stop-state 176, ambient-stop 190, write-scope-check (bash) 12 lines | Delete on-stop, on-stop-state, the bash write-scope-check wrapper, the ambient-stop entry path and their pinned tests in the Wave 2 commit. Rollback stays 1 revert. |
| M-18 | Major | zoom-out | `lib/core/hook-dispatch.cjs` is not paid for by a removal. It defines 5 event modes, but the SessionStart mode has no caller (the coordinator keeps its own `withTimeout`, `runAll` and compressor), the Stop and PreToolUse block rules differ, and the extraction edits the pinned file userprompt-dispatch.cjs for 0 gain in lightness. | D:94; `scripts/sessionstart-coordinator.cjs`:80, 103; `scripts/userprompt-dispatch.cjs`:73-155, 141-155 | Do not create the module. Move `raceDeadline` and `restoreEnv` (about 15 lines) into `lib/core/hook-io.cjs`. Let each dispatcher keep its own short merge. Change userprompt-dispatch only for `nc`. |
| M-19 | Major | zoom-out | last-session.md is in tier A, so every room Stop runs 2 `find` walks over the whole room and reads every REASONING.md. It is the only tier A step whose cost grows with room size (the real-room fixture has more than 2,000 artifacts). | D:139 (A5); on-stop 244-251, 257-260, 276-279, 288-297 | Keep the session-baseline stamp in tier A. Move the last-session.md body to tier B. |
| M-20 | Major | impl-readiness | Wave 2 waits for "the 413 commit", but 413 has no plans, and a 413 edit shifts the hooks.json line numbers that D:88 uses. | D:88, D:295; RESEARCH:263 | If 413 has not landed when Wave 2 starts, go ahead. Find entries by command string, not by line. Re-check with a named `grep -n` at the start of Wave 2. |
| m-01 | Minor | design, impl-readiness | T-M1-10 says the quiet Stop output is exactly `{"continue":true,"suppressOutput":true}`. T-M1-1 says it matches `main()`. The degrade path adds `reason`. | D:123, D:160; `scripts/check-card-fire.cjs`:873-881 | State the degrade output. |
| m-02 | Minor | impl-readiness | `_closeOutMintoDrain` is in no tier. Desktop reads `minto_pending`, and the guardian needs it to run first. | `lib/mcp/stop-gate-handler.cjs`:147, 173-179, 440 | Put it in tier A, or before B3. |
| m-03 | Minor | impl-readiness | No test file names, no `run-all-414.sh` content, no regression suite list, no number for "idle", and no measurement command for T7. | D:159-169, 255, 275, 308 | Name 1 file for each test id. List `run-all-400.4.sh`, `run-all-400.5.sh` and `test-369-hook-require-graph.cjs`. Set an idle gate (for example a 1-minute load of 1.0 or less). Name the T7 script. |
| m-04 | Minor | impl-readiness, codebase-details | Ambient changes are not declared: the seam changes from `stop_hook` to `closeout`, A8 on the CLI reads `takeSurfaced` from server memory (empty) but still writes `recordAmbientCloseout`, and the `NO_ROOM_SENTINEL` and session-id checks are not carried over. | `scripts/ambient-stop.cjs`:139-142, 153, 183; `lib/mcp/stop-gate-handler.cjs`:250, 282-284 | List each as a decided change, or keep the CLI seam and checks. |
| m-05 | Minor | design | `resolveHookShell` can return `kind:'wsl-launcher'` and runs `where bash` on every call. | `lib/core/platform.cjs`:504-517 | Skip the bash step for `wsl-launcher`. Cache the result once per process. |
| m-06 | Minor | design | post-write collects stdout on `exit`, which can lose stdout that is not yet read. | D 3.2 | Collect stdout on `close`, with a fallback timer. |
| m-07 | Minor | codebase-details | The node classifier must normalise backslash paths. | `scripts/post-write`:258-271 | Normalise as post-write does, and test a Windows path. |
| m-08 | Minor | codebase-details | `job-lock.acquire` creates the parent directory. In the long-lived MCP server, release is not stated. | `lib/core/job-lock.cjs`:293 | Call `acquire` only after the `.mindrian` check. Release in `finally`. |
| m-09 | Minor | codebase-details | Section 8 lists `gsd-graph-derive-sweep.cjs` under "add run()" and also says "no change". | D 8 | Pick one. |
| m-10 | Minor | codebase-details | OR-414-7 says "every 5th prompt", but `promptIndex % 5 === 1` emits on prompts 1, 6, 11 and 16. | D 3.4 | State this reading of the ruling, or use `% 5 === 0`. |
| m-11 | Minor | codebase-details, zoom-out | The `nc` counter has 2 gaps. `endTurn` rewrites the marker and must carry `nc`. The coordinator compact reset adds a second writer to a file whose contract says it has 1 writer. The coordinator must also read stdin to see `source`, and today `main()` reads no stdin. | D:210-211; `scripts/userprompt-dispatch.cjs`:48, 255-265, 301-308; `scripts/sessionstart-coordinator.cjs`:225-237 | Carry `nc` through `endTurn`. Amend line 48 to name the coordinator. Use the atomic `writeMarker` for both writers. State the stdin read. |
| m-12 | Minor | zoom-out | 3 close-out helper files where 1 is enough. `lib/core/session-state.cjs` already writes a "last-session.md" (to `.mindrian/`), and `lib/core/user-archetype.cjs` holds the archetype logic. | D:308 | Merge into 1 `lib/core/closeout-room.cjs` or into stop-gate-handler.cjs. State why session-state.cjs is not reused. |
| m-13 | Minor | zoom-out | memory-lifecycle stays a child process on every room Stop. It exits at 598, 617, 629 and 638 and has no guard, but 19 other scripts get `run()`. It is not in the section 8 list. | D:135, D:310; `scripts/memory-lifecycle.cjs`:598-638 | Add a `require.main` guard and an export, and require it in the CLI child (about 20 fewer cold starts per room session). Desktop keeps `execFileSync`. |
| m-14 | Minor | zoom-out | No target for total injected tokens per session. T5 counts only the voice reminder. | D:257, D:273 | Add a target for total injected tokens per session against the Wave 0 baseline. |
| m-15 | Minor | codebase-details | Wrong line references. | D cites `resolveSessionRoom` 450-500 (code 490-542) and the intent-classifier room call "near 3880" (code 3898) | Correct the references. |
| m-16 | Minor | codebase-details | r1 m2 has residual range gaps. | D:257-258, D:419-420 | Correct the ranges. |
| m-17 | Minor | zoom-out | Net lightness is not shown in the design. Processes fall a lot (top-level processes per session 297 to 112, hooks.json entries 38 to 20). But the phase adds about 9 source files and 3 state files, deletes 0 lines, and cuts injected tokens only about 11 % (about 10884 to about 9684, from ASSUMED budgets). | D 2.2, D 8; RESEARCH 1.4 | Add a before and after ledger (processes, files, lines, tokens) to the design. Resolve M-17, M-18, m-12 and m-13 so that each addition is paid for by a removal. |

## Lightness ledger (zoom-out extra charge, OR-414-1)

| metric | before | after r2 | status |
| --- | --- | --- | --- |
| hooks.json entries | 38 | 20 | PROVEN |
| top-level hook processes per session | 297 | 112 | from D 2.2 |
| Stop, no room | 5 plus on-stop children | 1, 0 children | from D 3.1.1 |
| Stop, room | 5 plus up to 24 children | 1 plus 1 detached child plus 4 grandchildren, plus compute-state when the room changed | from D 3.1.3 |
| PostToolUse write | 7 | 1 (dev file), 2 (room file) | from D 3.2 |
| SessionStart | 9 | 2 (bash session-start keeps its 61 node launches) | RESEARCH 3.1 |
| wait model | maximum of parallel hooks | sum, for a room write and for SessionStart | see M-04 |
| new source files | 0 | about 9, 0 deleted | PROVEN from D 8 |
| new state files | 0 | 3 (mode file, closeout-stamp.json, closeout.lock) | from D |
| lines deleted | 0 | 0 (1065 stay unwired) | PROVEN |
| lines added | 0 | about 1000 to 1300 | ASSUMED |
| injected tokens per room session | about 10884 | about 9684 | ASSUMED budgets |

Additions not paid for by a removal: `lib/core/hook-dispatch.cjs` (M-18), the voice guard and its stored baseline (M-05), 3 close-out helpers (m-12), and the 1065 unwired lines that stay (M-17).

## r1 fixes: confirmed or reopened

| r1 id | status | where (r2 id) |
| --- | --- | --- |
| B1 | REOPENED, no-room leg only. The tier split holds (D:131-147). | B-02 |
| B2 | CONFIRMED by 4 of 4 (D:116-118; `check-card-fire.cjs`:1865-1879) | none |
| B3 | CONFIRMED (`resolveSessionRoom` keeps the cwd leg). The equivalence claim is wrong. | M-11 |
| M1 | REOPENED. The lock holds (D:145), but the CLI tool is a second owner, tier A has no lock, and MCP release is not stated. | M-01, M-08, m-08 |
| M2 | REOPENED. The stamp time and the ROOM.md exclusion are wrong. | M-09 |
| M3 | REOPENED | B-01, B-02, M-13 |
| M4 | CONFIRMED by 4 of 4 (D:197) | none |
| M5 | REOPENED (2 reviewers; 1 confirmed the design text only) | M-05, M-07 |
| M6 | REOPENED by 1 reviewer for the voice line order; others CONFIRMED with gaps | M-06, m-11 |
| M7 | REOPENED. A surface key cannot be used, and minto has no tier. | M-01, m-02 |
| M8 | CONFIRMED (D:135, D:147), if the caller key of M-01 is used | none |
| M9 | REOPENED. The SessionStart timeout is shorter than the budgets. | M-03 |
| M10 | REOPENED in part. The switch is dropped, but Wave 1 is not rolled back and the old scripts are not deleted. | M-07, M-17 |
| M11 | CONFIRMED as written. The module is contested on lightness. | M-18 |
| M12 | CONFIRMED (`hook-io.cjs`:5-55), with the HookExit hazard | M-12 |
| M13 | REOPENED. `turn-text.cjs` and memory-lifecycle are missing from section 8. | M-15, m-13 |
| M14 | REOPENED for the K5 fallback. The use of `resolveHookShell` holds. | M-10, m-05 |
| M15 | CONFIRMED (`check-card-fire.cjs`:1510-1511), with a gap in the degrade output | m-01 |
| M16 | CONFIRMED (D:252-259), with gaps in the test definitions | m-03, M-04 |
| M17 | CONFIRMED (D:177; `post-write` 360-373, 379-395) | none |
| m1 to m13 | CONFIRMED. Exceptions: m2 has residual range gaps, and m12 has line drift. | m-15, m-16 |

## Next step

The Elephant resolves B-01, B-02 and M-01 to M-20 in DESIGN r3: each one fixed, contested with checkable evidence, or sent to the owner. Then Goldfish r3 runs with fresh reviewers before /gsd-plan-phase. No finding challenges a locked owner ruling. M-12 and M-17 bear directly on OR-414-6 and OR-414-1.
