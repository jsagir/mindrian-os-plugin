---
phase: 367-newborn-room-graph-connected-no-repair
plan: 10
subsystem: doctor
tags: [g3, doctor, catchup-state, card-spool, warn, seed-074]
requires:
  - "367-05 (the status file and job lock of the runner)"
  - "367-04 (room-key.cjs cardSpoolDirFor)"
  - "367-08 (the card spool drain)"
provides:
  - "room-graph-integrity: five per-room fields and measureCatchup(roomPath, db), resolveRoomPath exported"
  - "lib/core/doctor/graph-catchup-health-module.cjs: the design 7 warn rule"
  - "tests/test-367-catchup-mcp.cjs groups doctor and warn (plan 367-12 adds ac2 and ac8mcp)"
affects:
  - "plan 367-12 (adds groups to tests/test-367-catchup-mcp.cjs)"
tech-stack:
  added: []
  patterns: ["null for unknown, never 0", "warn module reads the never-warn module's numbers"]
key-files:
  created:
    - lib/core/doctor/graph-catchup-health-module.cjs
    - tests/test-367-catchup-mcp.cjs
  modified:
    - lib/core/doctor/room-graph-integrity-module.cjs
    - data/doctor-modules.json
    - tests/test-343-room-graph-integrity.cjs
    - tests/test-353-doctor-section-ruling.cjs
decisions:
  - "Task 2 checkpoint answered by the owner: 'New small check (Rec.)' (367-OWNER-RULINGS-2026-11-27.md ruling 3), option warn-module. room-graph-integrity keeps never-warn and its four status 'ok' arms."
  - "room_files_without_artifact_node is measured only on a migrated or partial schema (schemaVariant); a legacy three-column room.db gives null (design 7: null for a legacy schema). The doctor fixtures of tests/test-367-catchup-mcp.cjs therefore build a migrated room.db (room-db.cjs openRoomDb), the schema a born room has."
  - "graph-catchup-health calls measureCatchup with db null: its warn fields (catchup_state, card_ledger_oldest_age_s) need no room.db, so it opens none."
metrics:
  duration: "about 40 min"
  completed: 2026-11-27
  tasks: 3
  files: 6
---

# Phase 367 Plan 10: doctor counts and the catch-up warn Summary

The doctor now shows, per room, how many content files have no Artifact node, how many card answers wait in the spool and for how long, and whether the last catch-up run finished, failed or died (state 5 when the status file says running but the job lock shows a dead or reused pid); a new small module, graph-catchup-health, warns on a failed or dead run or a card answer older than 24 h, while room-graph-integrity stays never-warn.

BASE = bd41a63b6585575d75e299c72af060741ff15ceb.

## Owner answer (Task 2 checkpoint)

- Answered before this run: 367-OWNER-RULINGS-2026-11-27.md ruling 3, "New small check (Rec.)" = option `warn-module`. No warn code was written before Task 1 finished; Task 3 applied the choice.
- Planner finding recorded as the plan asks: design 7 puts the warn in room-graph-integrity, but that module is pinned never-warn (header contract, SEED-074, four `assert.equal(r.status, 'ok')` arms in tests/test-343-room-graph-integrity.cjs). The Goldfish rounds did not record this conflict.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| RED | N1-N4 and the doctor and warn groups | 67694db64 | tests/test-343-room-graph-integrity.cjs, tests/test-367-catchup-mcp.cjs |
| 1 | the five per-room fields, measureCatchup | 9c6a1fd8e | lib/core/doctor/room-graph-integrity-module.cjs, tests/test-367-catchup-mcp.cjs |
| 2 | owner checkpoint (answered by ruling 3) | none | none |
| 3 | graph-catchup-health module, registry row, 353 pin | 3514eab6b | lib/core/doctor/graph-catchup-health-module.cjs, lib/core/doctor/room-graph-integrity-module.cjs, data/doctor-modules.json, tests/test-353-doctor-section-ruling.cjs, tests/test-367-catchup-mcp.cjs |

## The fields (per room record, outside totals)

- `room_files_without_artifact_node`: ids of `listContentArtifacts(room).files` with no `type = 'Artifact'` node; null with no room.db or a legacy or unreadable schema.
- `card_ledger_pending`: `*.json` files in `cardSpoolDirFor(room)`; 0 when the folder does not exist; null when the room key cannot be made.
- `card_ledger_oldest_age_s`: from the oldest mtime; null when there is no file.
- `catchup_state`: complete 0, partial 1, deferred 2, failed 3, running 4, run_pid_dead 5; null with no or an unreadable status file.
- `catchup_age_s`: from `last_run_at`, else `started_at`; null when absent.
- No string from the status file reaches the payload (N4 checks the reason string and every path).

## Verification

- `node tests/test-343-room-graph-integrity.cjs`: 25 passed, 0 failed (N1-N4 new; the four status 'ok' arms unchanged).
- `node tests/test-367-catchup-mcp.cjs all`: 23 passed, 0 failed (doctor: AC6a, AC6b, AC6c, AC5d, P1, C1; warn: W1-W3 plus the fleet arm). `node tests/test-367-catchup-mcp.cjs doctor` and `warn` each pass alone.
- `node tests/test-doctor-module-contract-parity.cjs`: exit 0 (34 rows, nine rules).
- `node tests/test-353-doctor-section-ruling.cjs`: PASS=49 FAIL=0 (it was FAIL at BASE on the stale 29 pin).
- The Task 1 verify grep `! grep -nE "lazygraph-ops|node:sqlite|room-db\.cjs" lib/core/doctor/room-graph-integrity-module.cjs` exits 1 at BASE and after: 4 pre-existing header comments name node:sqlite and room-db.cjs (they state the ban). The require-level form `grep -nE "require\([^)]*(lazygraph|node:sqlite|room-db)"` finds nothing.
- `node scripts/doctor.cjs --acceptance` (temp HOME): exit 1, 19/25 at BASE and 19/25 after the commit, the same 6 failed points (install-state, deployment-surfaces, version-of-record-published, session-start-active-version, harness-policies, activation-reached-the-wire). A run before the commit showed 18/25 with verify-release-clean-tree added (the uncommitted tree), which cleared after the commit.
- `node scripts/check-substrate.cjs --diff`: 0 before each commit.

## Regression runs (base-red rule)

List: every file of `grep -l "room-graph-integrity\|doctor-modules.json" tests/*.cjs` plus test-doctor-module-contract-parity, test-343-room-graph-integrity, test-353-doctor-section-ruling (18 files at BASE; 19 after with tests/test-367-catchup-mcp.cjs), temp HOME, timeout 300 s each, run in this worktree before the edit and after.

- BASE: 15 PASS, 3 FAIL: tests/test-341-retired-classes-a-h.cjs, tests/test-341-retired-topology-halves.cjs, tests/test-353-doctor-section-ruling.cjs (module count pin 29 against 33).
- After 3514eab6b: 17 PASS, 2 FAIL: the two test-341 files. test-353 now passes. The failing set did not grow.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug in the plan reading] legacy schema null versus the lazygraph fixture**
- **Found during:** Task 1
- **Issue:** a room.db made only by `lazygraph.openGraph` has the 3-column nodes table (schemaVariant 'legacy'), so the N2 rule (legacy gives null) and the AC6a/AC5d legs (counted values) disagree on such fixtures.
- **Fix:** the field is measured only on a migrated or partial schema; the 367-10 doctor fixtures create a migrated room.db first (a born room has that schema). The runner's files leg indexes into it normally.
- **Commit:** 9c6a1fd8e

**2. [Rule 1 - Stale pin] tests/test-353-doctor-section-ruling.cjs module count**
- **Issue:** the pin read 29 while the registry held 33 at BASE (base-red); the plan said to re-pin to the measured count.
- **Fix:** 34 (measured after the new row), with a comment.
- **Commit:** 3514eab6b

**3. [Rule 3 - Test harness] warn group standalone**
- **Issue:** `node tests/test-367-catchup-mcp.cjs warn` threw when run alone (no registry yet).
- **Fix:** the group writes an empty registry first.
- **Commit:** 3514eab6b

## Known Stubs

None.

## Threat Flags

None. The new module reads a status file, a lock and file stats; the payload holds room names and integers.

## Self-Check: PASSED

- FOUND: lib/core/doctor/graph-catchup-health-module.cjs, tests/test-367-catchup-mcp.cjs; room-graph-integrity-module.cjs contains catchup_state and listContentArtifacts(
- FOUND commits: 67694db64, 9c6a1fd8e, 3514eab6b
