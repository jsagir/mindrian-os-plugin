# Goldfish Review Report, round 3

**Target:** `.planning/phases/414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c/414-DESIGN.md` (r3, whole document; section 6 Deferred is out of scope)
**Date:** 2026-12-15
**Reviewers:** fresh instances, run in parallel, each with the same reading list and nothing from any conversation.

## Reviewer Status

| Reviewer | Status | Own verdict |
| --- | --- | --- |
| `egm-design` | completed | NOT READY (0 B, 4 M, 4 m) |
| `egm-codebase-details` | completed | NOT READY (0 B, 6 M, 7 m) |
| `egm-implementation-readiness` | completed | NOT READY (0 B, 6 M, 8 m) |
| `egm-zoom-out` | completed | READY after its 2 Majors are fixed (0 B, 2 M, 8 m) |

Reviewers not run: none.

## Counts after deduplication

| Severity | Count |
| --- | --- |
| Blocker | 0 |
| Major | 8 |
| Minor | 15 |

Verdict: **NOT READY** for `/gsd-plan-phase`. No Blocker, but 8 Majors leave the planner guessing or would ship failing tests, and MJ-1 needs a CONTEXT amendment or an owner line.

## Mandatory verifications

| Check | Reviewer | Result | Evidence |
| --- | --- | --- | --- |
| V1: flag-on CLI Stop runs memory-lifecycle without `MINDRIAN_TRANSCRIPT_PATH`, so Part 9 intake is skipped | codebase-details (design agrees) | VERIFIED, with a nuance | `lib/mcp/stop-gate-handler.cjs`:119-128 calls `execFileSync('node',[script,'stop',roomDir],{timeout:2000,stdio:'ignore'})` with no env; `scripts/memory-lifecycle.cjs`:271 reads only the env var; `transcript_path` reaches the handler (`stop-gate.cjs`:49, handler 629) but goes only to `_closeOutRecipeOffers` (458). Nuance (m-11 below): a daemon spawned from on-stop inherits the env (`lib/mcp/daemon-lifecycle.cjs`:297, on-stop 44 exports before 75/83), so it can hold a stale path. The D1 fix is the same. |
| V2: session-start 1569-1573 already does the artifact-graph hook's job | codebase-details (design, zoom-out agree) | REFUTED as "loses nothing" | Same core call (`reconcilePlanningArtifacts`) and same dog-food rule (hook 178-183, reconcile 141-146); lines 1569-1573 cited correctly. Differs in trigger (every `.planning/*.md` write vs SessionStart), room resolution (`gsd-artifact-graph-hook.cjs`:103-130 vs `session-start-reconcile.cjs`:29-43), platform (node direct vs bash via `run-hook.cmd`, which exits 0 without Git Bash, `hooks/run-hook.cmd`:54-56) and write path (plain DatabaseSync vs `withRoomTx`). See MJ-5. |
| Net lines: about 476 deleted vs about 285 added | zoom-out | Deleted VERIFIED (about 486 counted); added UNDERSTATED (about 330 to 400) | Ledger omits `scripts/measure-hook-cold-start.cjs` additions (OR-414-5, about 40 to 100), the precedence-ladder entry, the catalogue line, the intent-classifier move on both sides, and the run() hardening. G2 (net deletion) still holds, margin about 90 to 150, not about 190. |
| No unpaid addition | zoom-out | VERIFIED | Dispatcher paid by the 7-to-1 cut; cadence, revert, mode file and compact file by OR-414-7; harness by OR-414-5; audit test by OR-414-2. Two paid additions are missing from the ledger (harness, precedence-ladder entry). |

## Findings table

| ID | Severity | Title | Design scope | Evidence (file:line) | Lenses | Recommendation |
| --- | --- | --- | --- | --- | --- | --- |
| MJ-1 | Major | r3 claims to meet the LOCKED CTO Stop decision but does not | DESIGN:16, 23, 57, 175 | `414-CONTEXT.md`:44 "one code path run in a detached child after the turn on the CLI"; after D1 two close-outs remain, `scripts/on-stop`:150-687 and `closeOutRoom` (`lib/mcp/stop-gate-handler.cjs`:436-461); RESEARCH 3.4/R4 lists 8 differing steps; the detached child is in Deferred; the 2026-12-15 CTO revision is not recorded in CONTEXT; resolution says "Owner lines: none" | all 4 | Record the revised CTO decision in CONTEXT (partial delivery, detached child deferred), or return NEEDS_HUMAN. Remove the "meets" claim. |
| MJ-2 | Major | M2 write dispatcher: host timeout, check budgets and stdout-close wait unspecified | DESIGN:91-92, 100; T6 | `hooks/hooks.json`:265-325 each entry `timeout: 5` vs `deadlineMs` 8500 and post-write cap 5000 ms; `scripts/userprompt-dispatch.cjs`:185 no `budgetMs` means deadline `t0`; :19-20 sync checks cannot be preempted; `scripts/post-write`:331, 348, 371 background subshells hold stdout open (371 not redirected), recompile may wait 11 to 14 s on the write lock (:321) | design, codebase, readiness, zoom-out | State matcher, timeout (at least 10 s, above deadline plus cold start), async flag, 6 `budgetMs` values, `setHookBusyCap` use. Resolve `run()` on `exit` with a short stdout drain. Add a p95 room-write target and a held-lock fixture to T6. |
| MJ-3 | Major | M4 automatic revert (OR-414-7) cannot run where it matters and has no defined baseline | DESIGN:119-122 | `scripts/sessionstart-coordinator.cjs`:230 runs contributors only with the flag off, so the owner machine (only v7 data) never checks; `PRECEDENCE_LADDER` (:123) and `lib/sessionstart/precedence-ladder.cjs` not in section 8; coordinator is 250 lines vs budget 280 (`lib/mcp/hook-adapter-audit.cjs`:79); `lib/hmi/voice-style-log.cjs`:268-287 reads only the live file, rotation keeps one `.1` (166-172, 208-217), v7 rate can be null (319); `scripts/check-voice-style.cjs`:259-322 logs no-room Stops into the v8 rate; revert to `mode:'every'` has no room check (`lib/hmi/larry-identity.cjs`:99-105) and no re-arm | all 4 | Call the check from `main()` before the flag branch (logic in voice-style-log.cjs, one call line in the coordinator), or use a contributor and add precedence-ladder.cjs to section 8. Read `.1` too. State the null-baseline rule (for example the 0.008 constant in RESEARCH 6.4). Make revert mode "every prompt in room sessions only" and count only room rows. |
| MJ-4 | Major | run() conversions keep process-level exit and handler hazards | DESIGN:96 | `scripts/auto-explore-fingerprint.cjs`:56-57 `process.exit(0)`, :64 top-level `uncaughtException` handler; `frontmatter-schema-validator.cjs`:73, 82, 330, 339; `async-artifact-auto-commit.cjs`:89, 479, 485, worker mode at 420 | design, readiness, zoom-out, codebase | Add to the run() contract: no `process.exit`, no process handlers, no direct stdout writes (name the `lib/core/hook-io.cjs` `makeSink`/`HookExit` pattern). Keep the auto-commit `--worker` argv path. Test a throw in a later check and loading all modules in one process. |
| MJ-5 | Major | D2 deletion loses reconcile coverage (V2 refuted) | DESIGN:74 | `scripts/gsd-artifact-graph-hook.cjs`:103-130 resolves from the file's `.room-root`, env, then `resolveWriteRoom`; `scripts/session-start-reconcile.cjs`:29-43 (also 15, 133, 219) uses only active room; `hooks/run-hook.cmd`:54-56 exits 0 on Windows without Git Bash, where the node hook was the only planning reconcile | codebase (Major), design, zoom-out (Minor) | State each loss (sub-room, non-active room, session-bound room, Windows without Git Bash, per-write timing) as a decided change, or make session-start-reconcile resolve the room the same way. |
| MJ-6 | Major | Tests and data that break are not named; the D1 test selector does not work | DESIGN:68, 186, 193 | `data/arbitration-rule-catalogue.json`:48 mechanism `hooks/run-hook.cmd write-scope-check` plus partition test `tests/test-346-catalogue-schema.cjs`:271-293 (DESIGN:186 says "needs no change"); `tests/test-3696-voice-reminder.cjs`:7, 110, 134-140; `tests/test-3551-tri-polar.cjs`:338-345, 365; `tests/test-261029-qef-hook-timeouts.cjs`:180; `test/83-hook-dispatch.test.cjs`:30, 86-87; `test/83-write-scope-check.test.cjs`:31; `tests/test-run-hook-cmd.cjs`:147, 156; `tests/test-402-hook-stdout-shape.cjs`; `tests/test-198-adapter-budget.test.cjs`:96, 237-281 (no `MINDRIAN_MCP_FIRST` string, so the selector misses it); `grep -ln MINDRIAN_MCP_FIRST tests/*.cjs` matches about 152 to 160 files, not about 10 | readiness, codebase, zoom-out | List every file in section 8 with delete, re-pin or retarget. Edit catalogue line 48 in the M5 commit. Replace the grep selector with a rule (sets `cli`/`all` and asserts thin-adapter behaviour, or names the markers and scripts) or an explicit list. |
| MJ-7 | Major | M5 equivalence test compares against a wrapper the same move deletes | DESIGN:130, 134 | `scripts/write-scope-check` (12-line wrapper) deleted in M5; `tests/test-run-hook-cmd.cjs`:147, 156 uses it as fixture | codebase (Major), readiness (Minor) | Capture old outputs as golden fixtures before the deletion, or run the comparison at the base commit; re-point test-run-hook-cmd to another verb. |
| MJ-8 | Major | M4 has no stated channel from the hook into the reminder rule | DESIGN:108-118 | `emitVoiceReminder()` (intent-classifier:3833-3842) takes no arguments; `runTurn()` (3847) gets nothing from `run(text,{argv,deadlineAt})`; `larry-identity.cjs`:97 rule is "Pure: no I/O" so the mode-file reader is unnamed; the room resolution to move sits inside `if (STDIN_MESSAGE...)` and its try (3869-3900); `nc` is in `info` from `beginTurn` (`userprompt-dispatch.cjs`:376) and `dispatch` cannot reach it, so DESIGN:115 "`{promptIndex: nc}` at 199" needs a new `opts` field | readiness (Major), codebase (Minor) | State the signatures from `run` through `runTurn` to `emitVoiceReminder`, the new `dispatch` opts field, and which file reads `voice-reminder-mode.json`. |
| m-01 | Minor | Wrong or loose D1 ranges | DESIGN:52 | check-card-fire try 1843, catch closes 1849, so "1842-1846" leaves a dangling catch (use 1829-1849); hooks-markers entry 15-19, comma at 14, `_note` at 3 names 198-09; adapter-audit on-stop parts 50-76 and 80, not "37-80" | zoom-out, readiness | Correct the ranges. |
| m-02 | Minor | Two counts wrong | DESIGN:132, 166 | hooks.json has 28 node-direct entries, not 30; ledger counts the gsd entry twice (38 to 32 total is right) | zoom-out, codebase | Fix the text. |
| m-03 | Minor | Line ledger incomplete | DESIGN section 5 ledger | see net-lines verification | zoom-out | Add the harness, precedence-ladder, catalogue line, intent-classifier move and run() hardening; restate the margin. |
| m-04 | Minor | "Stop children on the owner machine fall" unproven for room sessions | DESIGN:44 | legacy body up to 24 `node` launches (RESEARCH 3.4) vs 3 on the flag branch; RESEARCH 1.4 and U1: no room-bound run measured | zoom-out | Limit the claim to no-room sessions or add a room leg to T4. |
| m-05 | Minor | Classifier fast path reads fewer path fields than post-write | DESIGN:89 | `scripts/post-write`:223-231 falls back to `tool_response.filePath`, then `TOOL_INPUT_PATH` | design | Use the same fallbacks before the fast-path exit. |
| m-06 | Minor | T7 fail-closed audit misses the dispatcher's own block path | DESIGN 3.6 | `userprompt-dispatch.cjs`:79, 87, 110, 222 return `code: 2`; this path now exists in PostToolUse | design | Add the pattern to the scan; pin that the PostToolUse dispatcher never exits 2. |
| m-07 | Minor | Windows node-direct write-scope verdicts untested | DESIGN:132 | RESEARCH U5; `scripts/write-scope-check.cjs`:119-126, 371-388 use path.resolve and realpath only; guard now runs on Windows without Git Bash for the first time | design | Add a win32-path fixture to T7 or cite evidence. |
| m-08 | Minor | M7 allowlist keying and dispatcher reach unstated | M7 | `admin-command-gate` is not named in hooks.json | readiness | State the key (file plus function, or marker) and whether the scan follows dispatched checks. |
| m-09 | Minor | Three-surface effect not stated per move | D2, M2, M4 | `414-CONTEXT.md`:36 | readiness | Add a CLI / Desktop Code / Desktop chat line per move. |
| m-10 | Minor | T3 fixture underspecified | T3 | second run on the same fixture has no new turns; `scripts/memory-lifecycle.cjs`:408-409 returns early without `current-session.json`; `on-stop`:152 needs a registered active room | readiness, codebase | Fresh fixture per flag value, with the session pointer and a registered room. |
| m-11 | Minor | D1 rationale overstates "the daemon never sets it" | D1 rationale | `lib/mcp/daemon-lifecycle.cjs`:297 copies spawner env; on-stop 44 exports before 75/83 | codebase | Reword: a Stop-spawned daemon carries a stale transcript path; the fix is unchanged. |
| m-12 | Minor | canon_parts mismatch | frontmatter | CONTEXT [8,11,12] vs DESIGN [9,11,12] | codebase | Align (D1 touches Part 9 intake, so CONTEXT likely needs 9 added). |
| m-13 | Minor | M5 test command run time unstated relative to the deletion | DESIGN:134 | see MJ-7 | readiness | Covered by MJ-7 fix. |
| m-14 | Minor | Packaging and release scope not stated | section 8 | `package.json` "files" ships `scripts` and `hooks` whole | readiness | Say no files-list edit and no release or version bump is in scope. |
| m-15 | Minor | `run-all-414.sh` content not stated | section 5 | r2 m-03 follow-on | readiness | List the suites it runs. |

## r2 items: confirmed or reopened

| r2 ID | r2 resolution | r3 status | Evidence |
| --- | --- | --- | --- |
| B-01, B-02 | Moot | Confirmed | dropped in DESIGN section 6; derive-drain entry and `--sweep` (937-944) kept |
| M-01 | Contested | Contest holds | `lib/mcp/runtime-instructions.cjs`:37; `hooks/hooks.json`:160 |
| M-02, M-03, M-08, M-09, M-10, M-11, M-13, M-15, M-16, M-19 | Moot | Confirmed | each names a feature in section 6 |
| M-04 | Fixed | Confirmed, partly reopened | T5 and T6 exist; T6 is p50 only and misses the MJ-2 waits |
| M-05 | Fixed | Reopened | MJ-3 (no run under flag, no baseline rule, rotation) |
| M-06 | Fixed | Fixed in intent, signature missing | 3898 and 3856 confirmed; see MJ-8 |
| M-07 | Fixed | Confirmed | DESIGN:185 one commit per move |
| M-12 | Moot | Confirmed for write-scope-check; sibling hazard | MJ-4 |
| M-14 | Fixed | Confirmed for Stop rows; reopened for M5 | catalogue line 48 and test-346:271-293 (MJ-6) |
| M-17 | Fixed | Confirmed | deletions exist and ranges hold (see m-01 for check-card-fire end line) |
| M-18 | Moot | Confirmed | `dispatch` exported 393-397, `hookEventName` hard-coded 131 |
| M-20 | Fixed | Confirmed | DESIGN:46 |
| m-03 | Fixed | Confirmed, follow-on m-15 | |
| m-05, m-07, m-10, m-15 | Fixed | Confirmed (m-07 partly reopened by m-05 above) | |
| m-06 | Fixed | Reopened | stdout `close` wait, MJ-2 |
| m-11 | Fixed | Confirmed for `nc`; compact-file writer placement vs flag branch unstated | MJ-3 |
| m-12, m-13 | Moot | Confirmed | |
| m-17 | Fixed | Reopened | ledger incomplete, m-03 |
| r2-resolution new finding (flag-on intake skipped) | PROVEN | VERIFIED | V1 above, nuance m-11 |

## Notes

- UNVERIFIED (design lens): whether Claude Code waits for stdout `close` or process exit on a hook. This decides whether MJ-2's pipe hold also affects today's hooks.
- Zoom-out scope check: r3 is the smallest change that meets OR-414-1; nothing in scope should move to Deferred; of the deferred items only the detached child is required by locked text (MJ-1).
- Next: the Elephant resolves MJ-1 to MJ-8 in r4 (MJ-1 by CONTEXT amendment or NEEDS_HUMAN), then `/gsd-plan-phase`.
