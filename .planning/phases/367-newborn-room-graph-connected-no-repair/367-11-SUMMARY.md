---
phase: 367-newborn-room-graph-connected-no-repair
plan: 11
subsystem: mcp
tags: [g1, mcp-trigger, wrapper, debounce, census, s1-detached]
requires:
  - "367-07 (S1 verdict detached)"
  - "367-05 (scripts/graph-catchup.cjs, --trigger mcp_call)"
provides:
  - "lib/mcp/session-room.cjs classifyMcpWriteRoom (side-effect free; resolveMcpWriteRoom calls it first)"
  - "lib/mcp/graph-catchup-spawn.cjs installCatchupWrapper, flushPending, GOVERNED, PURE_READ"
  - "tests/test-367-governed-census.cjs groups classify, wrapper, census"
affects:
  - "367-12 (installs the wrapper in scripts/mindrian-mcp-server.cjs)"
key-files:
  created:
    - lib/mcp/graph-catchup-spawn.cjs
    - tests/test-367-governed-census.cjs
  modified:
    - lib/mcp/session-room.cjs
decisions:
  - "S1 branch built: detached only (367-S1-RESULT.md verdict detached). No worker_threads code."
  - "GOVERNED 69, PURE_READ 7 (chain_resolve, contract_version, detect_dual_path, eureka_capability_run, extract_shallow, room_list, status_read), by the plan's classification rule."
  - "The wrapper honours MOS_NO_GRAPH_CATCHUP=1 (spawns nothing), the same kill switch as the runner."
metrics:
  completed: 2026-11-27
  tasks: 2
  files: 3
---

# Phase 367 Plan 11: the MCP catch-up trigger as a module Summary

Every governed mindrian-os tool call can now start one debounced, detached catch-up run for the room it
touched: a registerTool wrapper (config forwarded untouched) spawns after the handler settles, and a
side-effect-free classifier picks the room with the same refusal rule as the write path.

BASE = bb7baab1f (after the 367-07 docs commit).

## S1 branch

Detached (design 5.3 spawn rule: process.execPath, env process.env, detached true, stdio ignore,
windowsHide true, child.on('error'), unref). Source: 367-S1-RESULT.md `verdict: detached`. The
worker_threads fallback is not built. `spawnRunner(room, sessionId)` stays a named internal function
(`_internal.spawnRunner`) for the later 400.3 cascade work.

## Tasks

| Task | Name | Commits | Files |
|------|------|---------|-------|
| 1 | classifyMcpWriteRoom | 6aec2560a (RED), e739d708c (GREEN) | lib/mcp/session-room.cjs, tests/test-367-governed-census.cjs |
| 2 | wrapper, debounce, flush, census | f2a867be4 (RED), 14d04ecd5 (GREEN) | lib/mcp/graph-catchup-spawn.cjs, tests/test-367-governed-census.cjs |

## Classification (live tools: 76 on each of CLI stdio, Desktop stdio and Cowork HTTP)

- PURE_READ (7): chain_resolve, contract_version, detect_dual_path, eureka_capability_run, extract_shallow, room_list, status_read.
- GOVERNED (69): every other live tool; each entry names its handler file in the module.
- Planner fact corrected: the plan said 44 tools in the snapshot; the live list has 76. The census reads the live list.
- Eureka graph tools are GOVERNED (they project the bound room). The Eureka job tools are GOVERNED because callerIdentity resolves the bound room (the rule is mechanical; the 10 s debounce bounds a status poll).

## Verification

- `node tests/test-367-governed-census.cjs all`: 39 passed, 0 failed (classify 15, wrapper 16, census 8). The Cowork HTTP leg ran (port 3847 was free).
- `MOS_NO_GRAPH_CATCHUP=1 node tests/test-367-governed-census.cjs all`: 39 passed (the wrapper group clears the switch).
- Plan verify node one-liner (status_read PURE_READ, lists disjoint) and the no-network grep: pass.
- Session-room regression list (`grep -l "session-room" tests/*.cjs`, 25 files at BASE, temp HOME, MOS_NO_GRAPH_CATCHUP=1): BASE FAIL set = test-237-approve-executes, test-237-autonomy-parity, test-360-r3-suites, test-270-resource-session-room. After Task 1: the same 4 FAIL; test-367-governed-census added as PASS. The set did not grow.
- Tests that enumerate lib/mcp (test-254-composition-census, test-267-mcpv2-registration-api, test-261118-vbv-eureka-deadline-sites, test-248-resolver-census, test-369.1-review-fixes, test-400-problem-axes-wording): all PASS after Task 2.
- `node scripts/check-substrate.cjs --diff`: 0 before each commit. `git config --get core.worktree`: empty before and after.

## Deviations from Plan

1. [Rule 2 - Missing critical] The wrapper honours `MOS_NO_GRAPH_CATCHUP=1`. Without it, every hermetic test that drives the real server with that switch set would still fork one runner per governed call (the runner then exits at once). Files: lib/mcp/graph-catchup-spawn.cjs. Commit 14d04ecd5.
2. [Rule 3 - Test seam] `_internal.reset()` clears the module debounce map between test arms; production never calls it.
3. The commit message of 14d04ecd5 says "GOVERNED (70) and PURE_READ (6)". The correct counts are 69 and 7 (extract_shallow moved to PURE_READ before the commit). Not amended.
4. The BASE run of the session-room list overlapped about 10 s of the Task 1 edit window (the edit was parked and restored around the RED commit). The change is behaviour-identical, and the after run gives the same FAIL set.

## Risks

- The census needs port 3847 for its HTTP leg; when the port is held it prints SKIP (ENV GAP) and checks the two stdio surfaces only.
- Every governed call on the CLI MCP path also spawns (design intent); the debounce bounds it to one run per room per 10 s.

## Self-Check: PASSED

- lib/mcp/graph-catchup-spawn.cjs (260 lines) and tests/test-367-governed-census.cjs (430 lines) exist.
- Commits 6aec2560a, e739d708c, f2a867be4, 14d04ecd5 exist on work/367-graph-writes-itself.
