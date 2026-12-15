# 414 Goldfish r2: resolution

Design revision: 414-DESIGN.md r3, which is smaller and deletes code first (orchestrator CTO decision, OR-414-1). Each finding below gets exactly 1 outcome: Fixed, Moot (the feature was dropped, and the line names the dropped feature), Contested (with file and line), or NEEDS_HUMAN. Section numbers refer to r3.

| ID | Outcome | Where and how |
|---|---|---|
| B-01 | Moot | The SessionStart merge was dropped (r3 section 6), so the npm reconcile stays its own built-in-only process. |
| B-02 | Moot | The in-process derive drain was dropped (r3 section 6). `gsd-graph-derive-drain.cjs` keeps its entry and its `--sweep` spawn (937-944). |
| M-01 | Contested | The CLI `stop_gate_check` tool can already act as a second card predicate. This is true today for every user with the flag unset: the runtime instructions ask Larry to call it (`lib/mcp/runtime-instructions.cjs` 37), and check-card-fire runs as its own Stop entry (`hooks/hooks.json` 160). D1 (r3 3.1) only moves the flag-on machine to that same state. It adds no new owner. The second-owner question is listed for the Stop follow-up phase (r3 section 6). |
| M-02 | Moot | Tier B was dropped. on-stop-state is unchanged. |
| M-03 | Moot | The SessionStart merge was dropped. The timeouts are unchanged. |
| M-04 | Fixed | r3 5: T5 (write wait for a dev-repo file) and T6 (write wait for a room `.md` file, at or below Wave 0). SessionStart is unchanged, so it needs no T9. |
| M-05 | Fixed | r3 3.4: the revert uses the existing `computeRates` per template version (`voice-style-log.cjs` 289-323). The version moves from 7 to 8 at the switch, and the baseline is the live rate of version 7. There is no new row field and no stored baseline. Minimums: 200 evaluated rows and 5 misses. The mode file has a single writer, the revert. The known limit (no room field) is stated. |
| M-06 | Fixed | r3 3.4: the room resolution (intent-classifier 3898) moves above `emitVoiceReminder` (3856). The voice line keeps its D-16 place (3828-3831). An order test is added. |
| M-07 | Fixed | r3 7: one commit per move, and each move rolls back with its own revert. The M2 code lands unwired. The cadence default changes only in the M4 commit, together with the VERSION bump. There are no coordinator legs to duplicate. |
| M-08 | Moot | Tier A was dropped. Stop intake keeps today's on-stop path. A pre-existing concurrency risk in memory-lifecycle is noted for the Stop follow-up. |
| M-09 | Moot | The change stamp and the lock were dropped. |
| M-10 | Moot | The detached child and the Windows fallback were dropped. |
| M-11 | Moot | No resolver changes. on-stop keeps `resolve-room` (151-152). |
| M-12 | Moot | write-scope-check gets no `run()` conversion. r3 3.5 changes only its hooks.json command. The 5 scripts that do get `run()` have no try/catch around a verdict (r3 3.3). |
| M-13 | Moot | The agentshield gate was dropped. The scan still runs once per session. |
| M-14 | Fixed | The Stop entries and their scripts stay, so `data/arbitration-rule-catalogue.json` line 7 and test-346 (221-230) still hold (r3 7). |
| M-15 | Moot | The shared transcript tail was dropped (the Stop merge was dropped). |
| M-16 | Moot | The close-out order change was dropped. Ambient keeps its Stop entry. After D1 it runs on both flag values. |
| M-17 | Fixed | r3 3.1, 3.2, 3.5 and 5: D1 deletes the flag branch (on-stop 58-148, check-card-fire 1829-1846, ambient-stop 26-53 and 108-118, the hooks-markers entry, the audit budget). D2 deletes gsd-artifact-graph-hook.cjs (219 lines). M5 deletes the bash wrapper (12 lines). No unwired code remains. Ledger: about 476 lines deleted, about 285 added. |
| M-18 | Moot | `lib/core/hook-dispatch.cjs` was dropped. M2 reuses the exported `dispatch()` (userprompt-dispatch 393-397) with 2 new options. |
| M-19 | Moot | Tier A last-session.md was dropped. on-stop is unchanged. |
| M-20 | Fixed | r3 2 and 7: entries are found by command string with `grep -n` at the start of Wave 2. Wave 2 waits for the q02 SUMMARY only. |

Minors: m-01 moot (Stop output unchanged). m-02 moot. m-03 fixed (r3 3.x test file names, r3 5 idle gate at load 1.0 or less, the regression suites named). m-04 moot (ambient keeps its CLI seam). m-05 fixed (r3 3.3: wsl-launcher skipped). m-06 fixed (stdout collected on `close`). m-07 fixed (backslash normalising and a Windows-path fixture). m-08 moot. m-09 moot. m-10 fixed (the reading of the ruling is stated in r3 3.4). m-11 fixed (`nc` is carried by `writeMarker` and `endTurn`; the compact signal is a separate file with one writer; the coordinator stdin read is stated). m-12 moot (no helpers). m-13 moot (memory-lifecycle stays as today inside on-stop). m-14 deferred (r3 changes injected tokens only through the reminder, which T8 covers). m-15 fixed (lines 1201, 3898). m-16 fixed (r3 uses no line ranges; it uses command strings). m-17 fixed (r3 5 line ledger).

New finding from the r3 work (PROVEN): on the flag-on CLI Stop path, conversation intake never runs. The daemon's `_closeOutMemoryLifecycle` (stop-gate-handler 119-128) spawns memory-lifecycle without `MINDRIAN_TRANSCRIPT_PATH`. Intake reads only that variable (memory-lifecycle 271). A grep finds no code in lib/mcp or lib/core that sets it. D1 fixes this. T3 proves the fix.

Owner lines: none.
