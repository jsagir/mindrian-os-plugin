---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 07
subsystem: room-files
tags: [hub, agents-md, claude-md, seal, part-8, part-9]

requires:
  - phase: 415-02
    provides: "lib/core/room-seal.cjs isRoomSealed, isRoomArchived; templates/room-hub/CLAUDE.md.tmpl"
  - phase: 415-04
    provides: "a template-equal root CLAUDE.md counts as scaffold"
  - phase: 415-06
    provides: "writeHubFiles with per-file over_cap"
provides:
  - "lib/core/room-hub.cjs ensureRoomHub(roomDir, {trigger, slug}) and writeRoomClaudeMd(roomDir)"
  - "one seal rule: cross-room-aggregator and eureka-graph-projection delegate to room-seal.cjs"
  - "tests/test-415-ensure-room-hub.cjs helper legs E1 to E9 (415-08 appends call-site legs C)"
affects: [415-08, 415-09, 415-10]

tech-stack:
  added: []
  patterns:
    - "ensureRoomHub result {status, trigger, ok, files, claude_md, over_cap, reason?}; status sealed, written, unchanged or failed; never throws"
    - "Helpers called through module.exports so a test can stub them"
    - "CLAUDE.md line insert at Buffer level: no byte of the owner file is re-encoded"

key-files:
  created:
    - tests/test-415-ensure-room-hub.cjs
  modified:
    - lib/core/room-hub.cjs
    - lib/core/cross-room-aggregator.cjs
    - lib/mcp/tools/eureka-graph-projection.cjs

key-decisions:
  - "415-07: ensureRoomHub reports over_cap at the top level (from the AGENTS.md file entry), so a caller that reads only the top level sees an oversized block"
  - "415-07: status written wins over a partial failure; ok false and reason still name the failure of the other file"
  - "415-07: ensureRoomHub checks the seal with opts.slug before writeHubFiles; writeRoomClaudeMd checks again (defense in depth)"
  - "415-07: eureka-graph-projection without a slug now uses the directory basename as the registry key (room-seal rule); before, it skipped the registry"

patterns-established:
  - "Every seal decision in the plugin goes through lib/core/room-seal.cjs"

requirements-completed: [ROOMHUB-08, ROOMHUB-13]

duration: 30min
completed: 2026-12-16
---

# Phase 415 Plan 07: ensureRoomHub, the per-room CLAUDE.md line and one seal rule Summary

**ensureRoomHub is the one fail-soft helper every room-open path will call: it checks the seal first, writes AGENTS.md, ONTOLOGY.md and the per-room CLAUDE.md (template, or one @AGENTS.md line on top of a hand file), never throws, and reports an oversized AGENTS.md block; the aggregator and the eureka projection now use the one room-seal rule.**

## Performance

- **Duration:** about 30 min (includes a regression sweep of 40 neighbour tests)
- **Tasks:** 2 of 2
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments

- ensureRoomHub(roomDir, {trigger, slug}): sealed gives {status:'sealed', trigger} and no write. Else it calls writeHubFiles and writeRoomClaudeMd through module.exports. Every throw becomes {status:'failed', trigger, ok:false, reason}.
- writeRoomClaudeMd: absent file gets the template bytes (atomic). A file without an @AGENTS.md line gets that line plus its own line ending (CRLF when the first line ends with CRLF) and then the original bytes. A file that has the line on any line (CR removed, trimmed) is not changed.
- cross-room-aggregator isRoomSealed(roomPath, slug) delegates to room-seal; the 2 call sites pass r.slug. A registry-sealed room is now excluded from cross-room reads (before, only GUARDRAIL.md counted).
- eureka-graph-projection local isRoomSealed = room-seal isRoomSealed or isRoomArchived. The function name and call site are kept. The unused fs, os and path requires are removed.

## TDD record

- RED (1f76b1f3c): 0 passed, 9 failed. E1 to E8 failed on `ensureRoomHub is not a function` (E6 on writeRoomClaudeMd). E9 failed on the registry-sealed aggregator case only: `got {"e9-sealed":[false,true]}`.
- GREEN (95a3a301f): 9 passed, 0 failed.

## Task Commits

1. **Task 1: red helper legs** - `1f76b1f3c` (test)
2. **Task 2: ensureRoomHub, writeRoomClaudeMd, one seal rule** - `95a3a301f` (feat)

## Verification

- `node tests/test-415-ensure-room-hub.cjs`: 9 passed, 0 failed.
- `node lib/memory/cross-room-aggregator.test.cjs`: 18/18. `tests/test-cross-room-memory.cjs`: 28/28. `tests/test-195-xroom-relevance.cjs`: 24/24. `tests/test-eureka-373-02-room-refusal.cjs`: PASS. `tests/test-387-eureka-engine-states.cjs`: 9/0. `tests/test-400.4-eureka-excerpt.cjs`: PASS.
- `bash tests/run-all-415.sh`: PASSED=11 FAILED=0 SKIPPED=0 KNOWN=2 (known: test-131 exact Set delta, test-365 N12 GATE_BASE).
- `grep -c "isRoomSealed(r.path, r.slug)" lib/core/cross-room-aggregator.cjs`: 2. `grep -c "room-seal.cjs"`: 2 in each of the two files. Dash grep on the 3 code files: no output.
- `node scripts/build-connector-registry.cjs --check`: exit 0.
- Neighbour sweep (every test that names eureka-graph-projection or cross-room-aggregator, 40 files): 6 fail and 1 times out. Each of the 6 fails with the same failure lines when the 3 code files are put back to the base version, so they are pre-existing (test-eureka-live-bridge, test-rs-sqlite-mirror, test-memory-command, test-rs-fetcher-academic, test-rs-fetcher-patents, test-rs-fetcher-industry). lib/memory/run-feynman-tests.cjs (a runner that includes cross-room-aggregator.test.cjs, which passes alone) hit the 300 s timeout; not compared against base (UNVERIFIED). tests/helpers/part8-overblock-replay.cjs is a helper, exit 2 without arguments.

## Deviations from Plan

### Auto-added

**1. [Rule 2 - Missing critical functionality] over_cap at the top level of ensureRoomHub**
- **Found during:** Task 2 (carried risk from 415-05 and 415-06: the 3072-byte AGENTS.md cap)
- **Issue:** writeHubFiles reports over_cap per file only; a caller that reads the ensureRoomHub top level does not see it.
- **Fix:** ensureRoomHub returns over_cap (boolean) and leg E1 checks that the field exists.
- **Commit:** 95a3a301f

**2. [Rule 1 - Cleanup forced by the change] unused requires removed in eureka-graph-projection.cjs**
- fs, os and path were only used by the old local seal body. Removed with the delegation.

## Behaviour changes to note

- The cross-room aggregator now reads the fleet registry for the seal. A registry read or parse error counts as sealed for every room (fail closed), so a corrupt registry stops cross-room reads.
- The eureka projection with no slug now consults the registry under the directory basename.

## Known Stubs

None.

STATUS: DONE
CHANGED: tests/test-415-ensure-room-hub.cjs (1f76b1f3c); lib/core/room-hub.cjs, lib/core/cross-room-aggregator.cjs, lib/mcp/tools/eureka-graph-projection.cjs (95a3a301f); this SUMMARY
VERIFIED: test-415-ensure-room-hub 9/0; run-all-415 FAILED=0 KNOWN=2; 6 seal regression tests pass; connector check exit 0; 6 neighbour failures match base
UNVERIFIED: lib/memory/run-feynman-tests.cjs timed out at 300 s and was not compared against base
RISKS: a corrupt fleet registry now hides every room from the cross-room aggregator (fail closed by design)
NEXT: run 415-08 to call ensureRoomHub from birth, room_bind, openRoom and CLI session start
