---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 01
subsystem: hooks / test harness
tags: [hooks, measurement, wave-0, golden, write-scope]
requires: []
provides:
  - tests/helpers/hook-weight-414.cjs (--measure, --ledger, --selftest)
  - tests/helpers/hook-weight-414-preload.cjs (node process counter)
  - tests/helpers/write-scope-414.cjs (buildCases, runCase, --capture)
  - tests/fixtures/414/write-scope-golden.json (M5 contract)
  - tests/fixtures/414/weight-before.json (Wave 0 values, BASE_414)
affects: [414-02, 414-03, 414-04, 414-05, 414-06, 414-07, 414-08]
tech-stack:
  added: []
  patterns: [reuse of scripts/measure-hook-cold-start.cjs exports, NODE_OPTIONS --require preload exec log]
key-files:
  created:
    - tests/helpers/hook-weight-414.cjs
    - tests/helpers/hook-weight-414-preload.cjs
    - tests/helpers/write-scope-414.cjs
    - tests/fixtures/414/write-scope-golden.json
    - tests/fixtures/414/weight-before.json
  modified: []
decisions:
  - "BASE_414 = c8332b3934db94d4941c4e093598591fa1f73dd8 (HEAD of work/414-hook-diet when Task 1 started)."
  - "T1 tool names (ASSUMED, held fixed): mcp__plugin_mos_mindrian-brain__brain_query and mcp__plugin_mos_mindrian-os__gate_answer."
  - "One commit for the whole plan, as the plan states (Tasks 1 and 2 do not commit)."
metrics:
  duration: "about 11 min"
  completed: 2026-12-16
  tasks: 3
  files: 5
---

# Phase 414 Plan 01: Wave 0 measurement base Summary

A test-only weight harness on the measure-hook-cold-start exports, a node process counter, a write-scope golden of the old `run-hook.cmd write-scope-check` command, and an idle Wave 0 baseline at BASE_414 c8332b393.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Weight harness and node process counter | 462767372 | tests/helpers/hook-weight-414.cjs, tests/helpers/hook-weight-414-preload.cjs |
| 2 | Write-scope case builder and golden capture | 462767372 | tests/helpers/write-scope-414.cjs, tests/fixtures/414/write-scope-golden.json |
| 3 | Idle Wave 0 measurement and the commit | 462767372 | tests/fixtures/414/weight-before.json |

Work ran in the worktree /home/jsagi/dev/MindrianOS-Plugin-414, branch work/414-hook-diet (lane rule, not main). The commit parent is BASE_414.

## Wave 0 values (weight-before.json, n=10)

Load: 1-minute load 0.70 at start, 0.57 at end, 12 cores, idle true. A 15 s load trace during the run peaked at 1.71 in the middle of the run (the harness itself runs up to 7 hooks in parallel); start and end were below 1.0.

**T1** (RESEARCH 1.4 session model): total 302.5 top-level hook processes per session (census reference 297; T1 compares this helper's own values).

| event | processes |
|---|---|
| Stop | 100 (20 x 5) |
| PostToolUse | 125 (Write 8 x 7, Edit 7 x 7, Grep 8, Glob 7, Brain 4, AskUserQuestion 1) |
| PreToolUse | 36 (Write 8 x 2, Edit 7 x 1, Brain 4, WebSearch 4 x 2, gate_answer 1) |
| UserPromptSubmit | 20 |
| SessionStart | 13.5 (9 startup + 4.5 compact) |
| SubagentStop, TaskCompleted, FileChanged | 2 each |
| SessionEnd | 1 |
| PreCompact, PostCompact | 0.5 each |
| CwdChanged | 0 (not in the model) |

Per tool call: Write 9, Edit 8, Grep 1, Glob 1, Brain 2, WebSearch 2, gate_answer 1, AskUserQuestion 1.

**T4** Stop wait (max sync exit time of the 5 Stop entries in parallel) and node children (exec log lines, async included):

| flag | room | wait p50 ms | wait p95 ms | node children p50 (max) |
|---|---|---|---|---|
| unset | no | 188.3 | 232.0 | 10 (10) |
| unset | yes | 1447.4 | 1735.8 | 21 (23) |
| cli | no | 1408.5 | 1588.6 | 14 (14) |
| cli | yes | 1940.5 | 2586.7 | 16 (17) |

Each flag cli firing starts a cold daemon (the harness kills it by the sandbox pidfile after each firing, as the plan says). No timeouts. Reap found 0 leftover processes in every leg.

**T5** write wait, dev-repo file (7 PostToolUse write entries, n=20): p50 53.0 ms, p95 69.8 ms, max 101.6 ms.

**T6** write wait, room .md file (n=20): p50 1986.6 ms, p95 2348.2 ms. With a live held `write.lock`: p50 6015.8 ms, p95 6022.8 ms, 20 of 20 firings killed at the harness limit (5 s declared + 1 s grace). A single-entry probe shows `run-hook.cmd post-write` is the entry that waits on the lock (6027 ms, killed); the other 6 entries finish in 62 to 411 ms.

**T8** reminder lines per 20-turn session: 20 with no room, 20 with a room (1500 tokens each at the ASSUMED 75 tokens per line). No dispatch notes (no skipped_deadline).

**info_coordinator** (not a target): SessionStart coordinator alone, p50 475.1 ms over 10 runs.

## Write-scope golden (BASE_414)

Command: `"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd" write-scope-check`. V1 (rooms-root file), V2 (sealed room), V3 (outside the bound set), V4 (not the active room) exit 2 with the expected stdout envelope and stderr text. A1, A2, A4 (Edit), A5 (MultiEdit) exit 0 with empty output. A3 (the A1 path as `C:\...` with backslashes) exits 0 with empty output on Linux; the golden file records that as the contract. Two captures gave byte-identical files. No /home/ or /tmp/ path in the file. A sanity run of the planned M5 command `node "${CLAUDE_PLUGIN_ROOT}/scripts/write-scope-check.cjs"` matched all 9 golden cases already (information for 414-07).

## Exact deleted-line counts at BASE_414 (grep anchors)

| anchor | file and lines | lines |
|---|---|---|
| on-stop flag branch (`# Phase 198-09 (SPEC-5` to `# END-MCP-FIRST-STOP-THIN-ADAPTER`) | scripts/on-stop 58-148 | 91 |
| check-card-fire main() flag check (`// Phase 198-09 (D-05)` to the closing brace of its catch) | scripts/check-card-fire.cjs 1829-1849 | 21 |
| ambient-stop header CR-04 note | scripts/ambient-stop.cjs 27-54 | 28 |
| ambient-stop stand-down block (`// CR-04 fix (355.1 review): stand down` to the brace of `if (isMcpFirst('cli'))`) | scripts/ambient-stop.cjs 107-118 | 12 |
| hooks-markers on-stop entry | data/hooks-markers.json 15-19, plus the `},` comma line 14 | 5 + 1 |
| hook-adapter-audit on-stop comment and budget | lib/mcp/hook-adapter-audit.cjs 50-76 (27) and 80 (1) | 28 |
| stop-gate-handler CR-04 doc | lib/mcp/stop-gate-handler.cjs 222-235 (14), plus the ` *` separator line 236 | 14 (15 with the separator) |
| 7 PostToolUse write entries | hooks/hooks.json 259-328 | 70 |
| wrapper | scripts/write-scope-check | 12 |

`--ledger c8332b393` after the commit prints shipped_added 0, shipped_deleted 0, tests_added 821.

## Deviations from Plan

1. [Rule 3 - Blocking] The plan says "work on main"; the lane rules of the orchestrator put this plan in the worktree branch work/414-hook-diet. The commit is there, and BASE_414 is that branch HEAD.
2. [Rule 2 - Missing check] The harness records `tree_unchanged` (git status before and after) and reaps every process whose environ or command line holds the sandbox root (pidfile, exec log pids, pgrep), not only the daemon pid (T-414-01, T-414-02).
3. [Rule 2] Write legs (T5, T6) also record `timeouts`, so a reader sees that the held-lock p95 is the kill time, not a finish time.
4. write-scope-414.cjs carries a `--capture --out` mode so the capture is one command (no extra file).
5. The weight helper is 382 lines (plan: about 350).
6. This SUMMARY is in the worktree path .planning/phases/414-.../414-01-SUMMARY.md (gitignored, not committed). A PreToolUse worktree path guard refused the Write to the main tree path and to the scratchpad.

## Known Stubs

None.

## Threat Flags

None. Test files only; no shipped file changed.

## Self-Check: PASSED

- FOUND: the 5 files in commit 462767372 (git log -1 --stat).
- FOUND: commit 462767372, parent c8332b393 (BASE_414).

STATUS: DONE
CHANGED: tests/helpers/hook-weight-414.cjs, tests/helpers/hook-weight-414-preload.cjs, tests/helpers/write-scope-414.cjs, tests/fixtures/414/write-scope-golden.json, tests/fixtures/414/weight-before.json; commit 462767372 on work/414-hook-diet.
VERIFIED: Task 1 verify command (selftest sections, T1.total > 0, --ledger HEAD 0/0) passed; Task 2 verify passed, 2 captures byte-identical, 0 home or tmp paths; Task 3 verify passed (idle true, load 0.70 / 0.57); pgrep hw414 empty after every run; no em or en dash in the 5 files.
UNVERIFIED: the 75 tokens per reminder line and the Brain and gate_answer tool names are ASSUMED; whether Claude Code matchers are anchored regexes is ASSUMED (plan rule); the harness exec log can miss a detached grandchild that starts after the process group kill.
RISKS: each flag cli firing measures a cold daemon (the plan kills it after each firing), so T4 cli values include daemon start; the harness load peaked at 1.71 mid-run although start and end were idle.
NEXT: copy this file to the phase folder of the main tree, then start Wave 1 plans (414-02 to 414-06) against BASE_414 c8332b393.
