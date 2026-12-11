# Phase 407 deferred items

Out-of-scope findings recorded during plan execution. They are not fixed by the plan that found them.

## Found during 407-06 (2026-12-11)

1. **tests/test-400-domain-gate.cjs G9 is red since plan 407-04.** G9 pins the tool names that `lib/mcp/tools/gate.cjs` registers to `['gate_answer', 'gate_list', 'gate_render']`. Plan 407-04 added `commit_decision` to the same module and did not move this pin. PROVEN: the suite exits 0 at a55a93080^ (before 407-04) and exits 1 at 009e27592 with the diff line `+ 'commit_decision'`. The suite is not in the pre-existing red list of the brief. Fix: move the pin to the four names (and check that the shape check still names no cause_effect surface). Owner of the fix: a quick task or plan 407-11 (full run).
2. **tests/test-369-gate-recovery.cjs and tests/test-369-human-only.cjs flake with "database is locked".** The error comes from the test's own reader (`nodeRows`, `readNodes`) while the daemon or shell writes. PROVEN not caused by 407-06: in a clean worktree, test-369-gate-recovery failed 6 of 8 runs at base code (3fa381cb9) and 3 of 8 runs with the 407-06 code, always leg 5 (one run leg 2); test-369-human-only passed 3 of 3 at base and 3 of 3 with the change in the clean worktree, and failed 2 of 3 in the main tree. Load-dependent. Fix: add a busy timeout to the test readers.
3. **Pre-existing reds confirmed at a55a93080^ (before 407-04) and unchanged:** test-345-gate-ratify (line 429, strategy approve leg), test-237-approve-executes (leg 7 mutation needle), test-i2x-t2-node-write-back (fileArtifact empty text).

## Found during 407-09 (2026-12-11)

1. **scripts/render-pdf meeting-report exits 1 with KeyError 'sections' after it writes the PDF.** main() reports `len(room_data["sections"])`, and collect_meeting_data returns no "sections" key. PROVEN at fc2192ec1 (the base copy of the script and templates gives the same traceback and exit 1). The PDF is written before the crash. 407-09 keeps this exit code unchanged (R-E). Fix: report the meeting count for meeting-report. Owner of the fix: a quick task.

## Found during the 407 gap closure (2026-12-11)

1. **tests/test-369-gate-raised.cjs leg 4 flakes with "database is locked".** Seen in 1 of 3 runs of `bash tests/run-all-407.sh` at eb1f6b2ed; 5 of 5 isolated runs at HEAD pass. Root cause (from code, ASSUMED to be the failing call): the test reader opens room.db at line 101 with `new DatabaseSync(..., { readOnly: true })` and no busy timeout, so a concurrent writer gives SQLITE_BUSY at once. Same class as item 2 of 407-06. Pre-existence at the rollback tag is UNVERIFIED. Fix: add a busy timeout to the test readers of test-369-gate-raised, test-369-gate-recovery and test-369-human-only, or wrap gate-raised as a lock-only run_known leg. Owner of the fix: a quick task.
