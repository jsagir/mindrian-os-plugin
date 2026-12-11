---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 02
subsystem: navigation chokepoint, MCP memory_event tool, room projection reads
tags: [decision-audit, commit-door, memory-events, forged-anchors, part-8, part-9]
requires: []
provides:
  - EVENT_TYPES members decision_audit_requested and decision_audit_override (T2)
  - RESERVED_DEDUPE_PREFIXES and the reserved_dedupe_key refusal on the memory_event tool (T3)
  - readDoorEvent(handle, eventType, key) in room-projection.cjs, re-exported as navigation.readDoorEvent (T4)
  - tests/test-407-door-events.cjs legs E1 to E3, R1 to R5, D1 to D6
affects: [407-03, 407-04, 407-05, 407-06]
tech-stack:
  added: []
  patterns: [additive EVENT_TYPES extension, pure-string refusal before the chokepoint call, json_valid CASE guard on every json_extract]
key-files:
  created:
    - tests/test-407-door-events.cjs
  modified:
    - lib/core/navigation/memory-events.cjs
    - lib/mcp/tools/graph.cjs
    - lib/core/navigation/room-projection.cjs
    - lib/core/navigation.cjs
    - tests/test-4002-rulings.cjs
    - tests/test-353-filing-gate.cjs
decisions:
  - "readDoorEvent orders by created_at then rowid and returns the last row, so a row inserted later with an older created_at does not win (leg D4)"
  - "The reserved-prefix refusal returns {ok:false, reason:'reserved_dedupe_key', prefix}; the memory_event handler already sends any ok:false result as an error response, so no handler change was needed"
  - "test-353-filing-gate carries a second EVENT_TYPES size pin (a MOVING marker); it moved from 106 to 108 with the planned test-4002 pin"
metrics:
  duration: "about 15 minutes"
  completed: 2026-12-11
  tasks: 3
  files: 7
---

# Phase 407 Plan 02: Door foundations (event types, reserved dedupe prefixes, readDoorEvent) Summary

The commit door now has its two event types in `EVENT_TYPES` (size 108), the public `memory_event` tool refuses the dedupe prefixes `gate_answer:`, `decision_audit:` and `decision_audit_override:` on both input routes, and `navigation.readDoorEvent` reads a door row by event type and dedupe key with no time window. This closes the MCP-client route of the forged-anchor gap (design section 0) and gives plan 407-03 its request-store read (design 4.3).

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | cc8056633 | test | legs E1 to E3; E1 and E2 fail with invalid_event_type |
| 1 GREEN | cef0662e7 | feat | 2 EVENT_TYPES members; test-4002 G8 and test-353 size pins 106 to 108 |
| 2 RED | b463ebd12 | test | legs R1 to R5; R1, R2, R3 and R5 fail |
| 2 GREEN | 5f56d025f | feat | RESERVED_DEDUPE_PREFIXES and the reserved_dedupe_key refusal in memoryEvent |
| 3 RED | 5e006eac2 | test | legs D1 to D6; all 6 fail (readDoorEvent absent) |
| 3 GREEN | 35c796540 | feat | readDoorEvent and its navigation re-export |

## What was built

- **T2.** `lib/core/navigation/memory-events.cjs`: `decision_audit_requested` and `decision_audit_override` at the end of the Set, under one comment block (Phase 407, design 4.3 and 4.2, owner ruling Q3, Canon Part 8 and Part 9). `logEvent` is unchanged. `EVENT_TYPES.size` prints 108 (PROVEN).
- **T3.** `lib/mcp/tools/graph.cjs`: frozen `RESERVED_DEDUPE_PREFIXES`, a helper `reservedDedupePrefix(key)`, and a check in `memoryEvent` after `body` is built, so a key in `payload.dedupe_key` is seen too. The check is a string test only; it does not touch the db handle (test-198 legs 1 and 2 green). The tool description and input schema are unchanged: `git diff fc2192ec1 -- lib/mcp/tools/graph.cjs | grep -c "description:"` prints 0 (PROVEN). The handler already returns `textResponse(result, !result.ok)`, so the refusal reaches the client as an error result.
- **T4.** `lib/core/navigation/room-projection.cjs`: `readDoorEvent(handle, eventType, key)` beside `eventRowByDedupeKey`. Both `json_extract` calls sit behind `json_valid` in a CASE. Order is `created_at ASC, rowid ASC`; the last row wins; the return value is the parsed properties object or null. Null for a non-string or empty type or key. Exported, and re-exported in `lib/core/navigation.cjs` beside `readGateAnswerAnchor`. `readGateAnswerAnchor` and `eventRowByDedupeKey` are unchanged.

## Test results

`node tests/test-407-door-events.cjs`: 14 ok lines (E1 to E3, R1 to R5, D1 to D6), exit 0 (PROVEN).

Plan verification commands (all PROVEN, exit 0): test-407-door-events, test-4002-rulings, test-198-chokepoint-guard, test-365-ladder-fence, test-369-gate-raised; the three `node -e` export and size checks.

### BEFORE and AFTER

BEFORE = HEAD f3740f247 (no 407-02 change). AFTER = HEAD 35c796540. The set is every file from `grep -rln "EVENT_TYPES" tests` (the helper `tests/helpers/fixture-room-236.cjs` is not a test and was not run), every file from `grep -ln "tools/graph.cjs" tests/*.cjs`, and the two Task 3 files. Each ran once with `node` (or `bash` for `.sh`), output discarded, exit code kept.

| Test | BEFORE | AFTER |
|------|--------|-------|
| tests/run-all-130.7.sh | 0 | 0 |
| tests/run-all-183.sh | 1 | 1 |
| tests/test-116-00-scaffold.sh | 1 | 1 |
| tests/test-117-00-scaffold.sh | 1 | 1 |
| tests/test-119-00-scaffold.sh | 0 | 0 |
| tests/test-119-01-scaffold.sh | 0 | 0 |
| tests/test-120-00-scaffold.sh | 1 | 1 |
| tests/test-121-00-scaffold.sh | 0 | 0 |
| tests/test-129-spine-substrate.cjs | 0 | 0 |
| tests/test-130-lens-engine.cjs | 0 | 0 |
| tests/test-131-substrate.cjs | 1 | 1 |
| tests/test-198-chokepoint-guard.test.cjs | 0 | 0 |
| tests/test-198-local-only.test.cjs | 0 | 0 |
| tests/test-224-backfill-idempotent.cjs | 0 | 0 |
| tests/test-276-b6-parameter-describe.cjs | 0 | 0 |
| tests/test-276-theo-description-parity.cjs | 0 | 0 |
| tests/test-345-cadence.cjs | 0 | 0 |
| tests/test-346-arbitration-event.cjs | 0 | 0 |
| tests/test-348-contradiction-shape.cjs | 0 | 0 |
| tests/test-353-filing-gate.cjs | 0 | 0 |
| tests/test-354-registration-diagnostics.cjs | 0 | 0 |
| tests/test-365-floor-reader.cjs | 0 | 0 |
| tests/test-365-ladder-fence.cjs | 0 | 0 |
| tests/test-369-gate-raised.cjs | 0 | 0 |
| tests/test-4002-rulings.cjs | 0 | 0 |
| tests/test-89-07-00-scaffold.sh | 1 | 1 |
| tests/test-auto-explore-event-types.cjs | 1 | 1 |
| tests/test-auto-explore-fingerprint.cjs | 1 | 1 |
| tests/test-auto-explore-telemetry.cjs | 1 | 1 |
| tests/test-bch-04-shadow-log.cjs | 0 | 0 |
| tests/test-brain-canon-drift-event.cjs | 0 | 0 |
| tests/test-breakthrough-event-types.cjs | 0 | 0 |
| tests/test-dial-close-reach.cjs | 0 | 0 |
| tests/test-dial-memory-runner.cjs | 0 | 0 |
| tests/test-dogfood-emit-derive.cjs | 0 | 0 |
| tests/test-explored-materials-store.cjs | 0 | 0 |
| tests/test-feynman-timeline-runner.cjs | 0 | 0 |
| tests/test-graph-derive-health-stale-skip.cjs | 0 | 0 |
| tests/test-memory-events-birth-floor.cjs | 0 | 0 |
| tests/test-meter-event-types-floor.cjs | 0 | 0 |
| tests/test-meter-gate-reach.cjs | 1 | 1 |
| tests/test-navigation-memory-events.cjs | 0 | 0 |
| tests/test-room-auto-create-event-types.cjs | 0 | 0 |
| tests/test-selector-telemetry-dual-surface.cjs | 0 | 0 |
| tests/test-shape-f0.cjs | 0 | 0 |
| tests/test-shape-f6-plan-review.cjs | 0 | 0 |
| tests/test-temporal-blindness-sentinel.cjs | 0 | 0 |
| tests/test-tension-hook-detection.cjs | 1 | 1 |
| tests/test-tension-hook-telemetry.cjs | 0 | 0 |

49 files. No file that exited 0 at BEFORE exits non-zero at AFTER (PROVEN). The 4 files the plan names (test-4002-rulings, test-198-chokepoint-guard, test-365-ladder-fence, test-369-gate-raised) exit 0 at both.
An intermediate AFTER run (after the T2 edit, before the test-353 pin move) showed test-353-filing-gate at 1; the move in cef0662e7 brought it back to 0 (deviation 1).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A second EVENT_TYPES size pin in tests/test-353-filing-gate.cjs**
- Found during: Task 1 AFTER run.
- Issue: the plan said only test-4002-rulings may need a pin move. `tests/test-353-filing-gate.cjs` line 145 also pins `EVENT_TYPES.size === 106`, under a `MOVING` marker that says "Re-measure with node -e when another phase adds one". It passed BEFORE and failed AFTER (`FAIL: EVENT_TYPES.size is 106`).
- Fix: moved it to 108, label "(measured 2026-12-11)", with a one-line Phase 407 plan 02 comment. Exit 0 after the move.
- Files: tests/test-353-filing-gate.cjs. Commit: cef0662e7.

**2. [Rule 2 - Correctness] Ordering and frozen-export assertions added to the legs**
- D4 also inserts (raw, in the test only) a row with the same key and an older created_at after a newer row, and asserts the newer row wins. This pins the plan's "order by created_at and pick the last row" rule, which eventRowByDedupeKey does not do (it has no ORDER BY).
- R5 also asserts that `RESERVED_DEDUPE_PREFIXES` is exported, frozen and holds the 3 prefixes in order.

## Pre-existing reds (out of scope, not fixed)

11 files in the set exit 1 at BEFORE and at AFTER with the same exit code. Sampled causes: test-131-substrate (frozen pre-131 delta "must be exactly 3"), test-meter-gate-reach (gate_reached payload dedupe_key assert), test-auto-explore-fingerprint (hooks.json preflight-auto-explore entry), test-auto-explore-event-types and test-tension-hook-detection (historic size pins 32 and 26). None of them is in the plan's scope. The phase-400 framework-statement pins named in the brief are not in this plan's set.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, schema or Brain call. T-407-04 is mitigated by legs R1 to R3, T-407-05 by leg D2, T-407-07 by leg D5. T-407-06 (a local process that writes room.db directly) stays the accepted residual of design section 0.

## TDD Gate Compliance

Each task has a RED test commit before its GREEN feat commit: cc8056633 before cef0662e7, b463ebd12 before 5f56d025f, 5e006eac2 before 35c796540. No refactor commit.

## Self-Check: PASSED

- FOUND: tests/test-407-door-events.cjs, lib/core/navigation/memory-events.cjs, lib/mcp/tools/graph.cjs, lib/core/navigation/room-projection.cjs, lib/core/navigation.cjs
- FOUND commits: cc8056633, cef0662e7, b463ebd12, 5f56d025f, 5e006eac2, 35c796540
- No commit of this plan deletes a tracked file.

## Report

STATUS: DONE. All 3 tasks are done and every acceptance criterion is met.
CHANGED: cc8056633, cef0662e7, b463ebd12, 5f56d025f, 5e006eac2, 35c796540; this SUMMARY, STATE.md and ROADMAP.md in the docs commit.
VERIFIED: test-407-door-events 14 ok, exit 0; test-4002-rulings, test-353-filing-gate, test-198-chokepoint-guard, test-198-local-only, test-365-ladder-fence, test-369-gate-raised exit 0; EVENT_TYPES.size 108; navigation.readDoorEvent is a function; RESERVED_DEDUPE_PREFIXES length 3; no tool description changed; 49-file BEFORE and AFTER set has no pass-to-fail.
UNVERIFIED: requirements mark-complete reported DA407-02, DA407-03 and DA407-04 as not_found (REQUIREMENTS.md has no DA407 rows), so no requirement row was checked off. The refusal through a live MCP client over stdio (not run; the handler path textResponse(result, !result.ok) was read, not exercised in this plan).
RISKS: a local process that writes room.db directly can still forge a gate_answer: or decision_audit: row (accepted residual T-407-06, design section 0). Other tests with historic EVENT_TYPES pins were already red and stay red.
NEXT: Execute plan 407-03 (readAuditRequest over navigation.readDoorEvent).
