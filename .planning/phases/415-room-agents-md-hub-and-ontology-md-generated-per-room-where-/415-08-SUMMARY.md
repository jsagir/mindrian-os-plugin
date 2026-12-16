---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 08
subsystem: room-files
tags: [hub, agents-md, room-birth, room-bind, open-room, graph-catchup, part-8, part-9, part-11]

requires:
  - phase: 415-07
    provides: "lib/core/room-hub.cjs ensureRoomHub(roomDir, {trigger, slug}); never throws; seal first"
provides:
  - "birthRoom result key hub (top level) and bornResult.hub (born-wired child, only after allWired)"
  - "room_bind honestBindResult key hub when effective is true"
  - "openRoom result key hub when ok and session_bound are true"
  - "scripts/graph-catchup.cjs hub step on --trigger session_start; run status key hub"
  - "tests/test-415-ensure-room-hub.cjs call-site legs C1 to C9 and M1"
affects: [415-09, 415-10]

tech-stack:
  added: []
  patterns:
    - "Every call site requires room-hub.cjs lazily and wraps the call in try and catch; a throw becomes hub {status:'failed', reason:'ensure_threw: ...'} and never changes ok"
    - "Fixture bornRoom removes the hub files birth now writes (opt in with keepHub), so a fixture room models a room born before 415-08"

key-files:
  created: []
  modified:
    - lib/core/navigation/room-birth.cjs
    - lib/mcp/tool-router.cjs
    - lib/core/room-open.cjs
    - scripts/graph-catchup.cjs
    - tests/test-415-ensure-room-hub.cjs
    - tests/fixtures/415/hub-fixtures.cjs
    - tests/test-vi3-icm-walk.cjs

key-decisions:
  - "415-08: graph-catchup reports the hub result as the `hub` key of the run status (test-367-catchup-cli checks the design fields are present, not an exact key set); no stderr line"
  - "415-08: fixture bornRoom strips the three hub files by default, so the writer and helper legs keep testing the backfill case"
  - "415-08: vi3 I5 root pin moved 4/1 to 7/1 (birth writes the three hub files; none matches the walk GENERATED_RE marker)"

patterns-established:
  - "A room-open path backfills the hub fail-soft; a sealed room returns hub status sealed and is not written"

requirements-completed: [ROOMHUB-14]

duration: 75min
completed: 2026-12-16
---

# Phase 415 Plan 08: ensureRoomHub at every room-open path Summary

**Birth, an effective room_bind, openRoom with a bound session and the CLI session-start catch-up now call ensureRoomHub through a lazy require in try and catch; a rolled-back child, a non-effective bind and a sealed room get no hub file, and no tool description changed.**

## Performance

- **Duration:** about 75 min (includes base comparisons in scratch worktrees for 4 neighbour failures)
- **Tasks:** 2 of 2
- **Files modified:** 7 (plus deferred-items.md)

## Accomplishments

- room-birth.cjs: `result.hub` on the top-level result; `bornResult.hub` set after `allWired` is true, before `return bornResult` (D-m2). Trigger `birth`, slug passed.
- tool-router.cjs honestBindResult: when `result.effective === true` and `check.dir` is set, `result.hub = ensureRoomHub(check.dir, {trigger:'room_bind', slug: boundSlug})` (D-m1, R-M10). The title, description and input schema are unchanged (`build-connector-registry --check` exit 0).
- room-open.cjs openRoom: on ok with `sessionBound === true`, `result.hub = ensureRoomHub(dir, {trigger:'open_room', slug: room})`; dir is abs_path, else the registry entry path (Z-M4).
- graph-catchup.cjs `_runRoom`: inside the job lock, after the running status and before the card leg, when `ctx.trigger === 'session_start'`, `counters.hub = ensureRoomHub(room, {trigger:'session_start'}).status`. The value lands in `.mindrian/graph-catchup.json` as `hub`. The run state never changes because of the hub (R-m11).
- All four edits are add-only (numstat: 16/0, 9/0, 12/0, 15/0).

## Decision: hub key, not a stderr line

tests/test-367-catchup-cli.cjs checks `STATUS_FIELDS.every((k) => k in s)` (presence), not an exact key set, and no other test or reader of graph-catchup.json pins the key set (test-367-catchup-mcp, test-367-card-ledger, room-graph-integrity-module, test-343). So the plan rule selects the `hub` key of the run status.

## D-m10 measurement (M1)

- A synthetic motj-shaped hand AGENTS.md of 6,705 bytes, after ensureRoomHub: **M1 bytes 9693** (hand block plus the generated block, sentinel lines and the empty-hand adoption wrapper). Growth: 2,988 bytes.
- A CLI session may load the hub twice: once through the per-room CLAUDE.md `@AGENTS.md` import and once through any hub leg that reads AGENTS.md (design section 10). A new CLAUDE.md is read from the next session only.

## TDD record

- RED (16017b844): 12 passed, 7 failed. The first failing leg is **C1** (`result.hub: undefined`). Also failing: C2, C4, C5, C6, C7, C9. C3, C8 and M1 pass before the change: they are guard legs (no hub files after a rollback, ok never changes, the helper size measure).
- GREEN (036a04679): 19 passed, 0 failed.

## Task Commits

1. **Task 1: red call-site legs** - `16017b844` (test)
2. **Task 2: four add-only call sites** - `036a04679` (feat)

## Verification

- `node tests/test-415-ensure-room-hub.cjs`: 19 passed, 0 failed.
- `node tests/test-36925-rid-binding.cjs`: PASS=40 FAIL=0. `node tests/test-36925-rft-binding.cjs`: 7 passed, 0 failed.
- `node tests/test-367-catchup-cli.cjs`: 71 passed, 0 failed. `node tests/test-367-catchup-mcp.cjs`: 52 passed, 0 failed.
- `node tests/test-367-governed-census.cjs`: 37 passed, 1 failed (`commit_decision` not in GOVERNED or PURE_READ). The same failure at 16017b844 in a scratch worktree: pre-existing (407-04).
- `bash tests/run-all-195.sh`: 13 passed, 1 failed (FCM-01/02, test-195-recursive-reconcile pass-2 `got 16`). The same failure at 16017b844: pre-existing; the test does not call any changed path.
- `bash tests/run-all-415.sh`: PASSED=11 FAILED=0 SKIPPED=0 KNOWN=2.
- `node scripts/build-connector-registry.cjs --check`: exit 0.
- `grep -c "ensureRoomHub(" lib/core/navigation/room-birth.cjs`: 2; tool-router, room-open, graph-catchup: 1 each. Dash grep on added lines: no output.
- Birth-neighbour sweep (21 tests that birth a room and inspect it): 18 pass, test-400.5-load-20 skips (live load leg off), test-36925-injection J6 flaky (fails 2 of 5 at base on `_meta.reply_bytes` timing digits), test-vi3-icm-walk I5 moved by this plan (fixed) and I8c pre-existing at base.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixture bornRoom removes the hub files birth now writes**
- **Found during:** Task 2
- **Issue:** after the birth call site, every fixture room already held AGENTS.md, ONTOLOGY.md and CLAUDE.md. E1 to E4, E8 and the 415-06 writer legs W1, W7 and W9 assumed a room without them and failed.
- **Fix:** tests/fixtures/415/hub-fixtures.cjs bornRoom unlinks the three files unless `{keepHub: true}`; it also returns `hub` (the birth hub result). HUB_FILE_NAMES exported.
- **Commit:** 036a04679

**2. [Rule 1 - Pin moved by the planned behaviour] vi3 I5 root count**
- **Found during:** Task 2 neighbour sweep
- **Issue:** tests/test-vi3-icm-walk.cjs pinned the root of a born room at 4 md files / 1 generated-marked. Birth now writes 3 more md files (ruling 1).
- **Fix:** root pin 7/1 for room a and room b, with a MOVING comment in the 369.25-17 style.
- **Commit:** 036a04679

## Known Stubs

None.

## Deferred Issues

Recorded in deferred-items.md: governed-census `commit_decision`, run-all-195 FCM-01/02, injection J6 flake, vi3 I8c (all pre-existing at 16017b844), and the ICM walk that counts the hub files as authored.

## Threat Flags

None beyond the plan threat model (T-415-26 to T-415-30). C7 covers T-415-26, C8 covers T-415-27, C3 covers T-415-28, C5 covers T-415-29.

STATUS: DONE
CHANGED: tests/test-415-ensure-room-hub.cjs (16017b844); lib/core/navigation/room-birth.cjs, lib/mcp/tool-router.cjs, lib/core/room-open.cjs, scripts/graph-catchup.cjs, tests/fixtures/415/hub-fixtures.cjs, tests/test-vi3-icm-walk.cjs, deferred-items.md (036a04679); this SUMMARY
VERIFIED: test-415-ensure-room-hub 19/0; rid-binding 40/0; rft-binding 7/0; catchup-cli 71/0; catchup-mcp 52/0; run-all-415 FAILED=0 KNOWN=2; connector check exit 0; census and run-all-195 failures match base
UNVERIFIED: a full repository test sweep was not run; only the 21 birth-neighbour tests and the named suites
RISKS: every new room now holds 3 more root md files, so any unswept test that pins a born-room listing can move; the room_bind description does not say that a bind can write hub files
NEXT: run 415-09 (the room-hub doctor module)

## Self-Check: PASSED

- FOUND: 415-08-SUMMARY.md; commits 16017b844 and 036a04679 in git log.
- STATE.md frontmatter clobber (stopped_at, last_activity, percent 48) corrected by hand to 415-08, "continuing (415-08 complete)" and 93 (1103/1187).
