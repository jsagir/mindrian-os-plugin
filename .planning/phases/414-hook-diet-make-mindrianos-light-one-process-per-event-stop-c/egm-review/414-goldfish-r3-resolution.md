# 414 Goldfish r3: resolution

This file resolves the Goldfish round 3 findings in 414-DESIGN.md r4. Section numbers refer to r4. Blockers in r3: 0.

| ID | Outcome | Where and how |
|---|---|---|
| MJ-1 | Fixed | The CTO amendment is in 414-CONTEXT.md line 45. r4 section 0 and 3.1 match it. The "meets the CTO decision" claim is removed. The detached child is listed in section 6. |
| MJ-2 | Fixed | 3.3: exact hooks.json JSON (timeout 15 s, synchronous). deadlineMs 12000. Each of the 7 checks has its own budgetMs. The busy cap is set once (as userprompt-dispatch line 378). The post-write child gets a spawn timeout with SIGKILL, resolves on exit, and waits at most 200 ms for stdout close. T6 adds a p95 and a held write.lock fixture. Whether the host waits on stdout close is marked UNVERIFIED. |
| MJ-3 | Fixed | 3.4: `checkReminderRevert()` lives in voice-style-log.cjs and runs from coordinator `main()` before the flag branch, so it runs on both flag values. It reads the live file and `.1`. The baseline is persisted in the mode file on the first run. If version 7 has fewer than 200 rows or a null rate, the baseline is 0.008. Only version 8 rows with `room_bound: true` are counted, so a `room_bound` field is added to the rows. Mode `every` still requires a bound room. No re-arm, stated. precedence-ladder.cjs stays unchanged because the check is not a contributor (contributors do not run under the flag, coordinator line 230). |
| MJ-4 | Fixed | 3.3 run() contract: no `process.exit`, no process handlers, no direct stdout or stderr writes, no fd 0 reads; returns through `hook-io.cjs` `makeSink`; early return is `sink.take`, not a thrown HookExit. The CLI `main()` keeps the old handlers. The auto-commit `--worker` path stays. A test loads all modules in one process and counts the handlers. |
| MJ-5 | Fixed (move dropped) | D2 moved to section 6 with the reason (active-room-only reconcile, bash-only on Windows). gsd-artifact-graph-hook stays as a dispatcher check. |
| MJ-6 | Fixed | 7.2 names each test and data file with its commit and line refs, including catalogue line 48 and test-346 lines 271-293. The `grep MINDRIAN_MCP_FIRST` selector is replaced by an explicit list plus a per-move grep. |
| MJ-7 | Fixed | 3.5: the golden file `tests/fixtures/414/write-scope-golden.json` is captured at the base commit before M5. test-run-hook-cmd moves to a fixture script `exit2-probe` in a temp plugin tree. |
| MJ-8 | Fixed | 3.4 signature chain: beginTurn `nc` and the compact file -> dispatch `opts.runOpts` -> check run options (line 199) -> intent-classifier `TURN_PROMPT_INDEX` -> room resolution moved after `main()` -> `emitVoiceReminder({roomBound, promptIndex})`. The mode file is read in emitVoiceReminder, so the rule stays pure. |

## Minors

| ID | Outcome |
|---|---|
| m-01 | Fixed: check-card-fire 1829-1849; hooks-markers 15-19 with the comma at 14 and the `_note` text; adapter-audit 50-76 and 80. |
| m-02 | Fixed: 28 entries run node directly; total 38 to 32; the gsd entry is counted once. |
| m-03 | Fixed: the 5.2 ledger is recounted (about 302 deleted, about 295 added) and has a fallback rule. The harness is a test helper, so it is not shipped. |
| m-04 | Fixed: the claim is limited to no-room sessions on a flag-on host; the room leg is measured in T4. |
| m-05 | Fixed: the post-write path fallbacks are used before the fast-path exit. |
| m-06 | Fixed: the audit adds `code: 2` and pins that the PostToolUse dispatcher never exits 2. |
| m-07 | Fixed: a win32-path fixture is added to the golden set. |
| m-08 | Fixed: the allowlist is keyed by file and function; the scan follows the CHECKS arrays. |
| m-09 | Fixed: three-surface lines added per move. |
| m-10 | Fixed: T3 uses a fresh fixture per flag value, with the session pointer and a registered room. |
| m-11 | Fixed: the D1 wording now states the inherited, stale transcript path. |
| m-12 | Fixed in DESIGN ([9, 11, 12]); the orchestrator adds 9 to CONTEXT. |
| m-13 | Fixed by the MJ-7 fix. |
| m-14 | Fixed: no release, version bump or files-list edit is in scope (section 1). |
| m-15 | Fixed: the content of run-all-414.sh is listed in 5.2. |

New in r4: D3 removes 3 redundant `node -e` calls from on-stop. It needs no behaviour change and adds 1 test leg.

Verdict: 0 Blockers, and every Major and Minor has an outcome. READY FOR PLAN. Residual risk: the T2 line margin is thin; section 5.2 gives the plan a counted fallback.
