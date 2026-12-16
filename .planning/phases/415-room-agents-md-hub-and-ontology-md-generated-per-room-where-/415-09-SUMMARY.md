---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 09
subsystem: doctor
tags: [hub, agents-md, doctor, part-11]

requires:
  - phase: 415-07
    provides: "ensureRoomHub, readHubInputs, renderAgentsMd, renderOntologyMd, hubFingerprint, HUB_BLOCK_CAP_BYTES"
provides:
  - "lib/core/doctor/room-hub-module.cjs check(ctx) and fix(ctx), sync, room-map contract"
  - "data/doctor-modules.json row room-hub (cadence always, flag null, fix_supported true, introduced_version 2.0.0-beta.112)"
  - "tests/test-415-doctor-hub.cjs D1 to D9"
affects: [415-10]

tech-stack:
  added: []
  patterns:
    - "Doctor drift entries {kind, file, detail}; kinds missing, stale, hand_edit, over_cap, claude_md_no_import"
    - "A sealed room is checked in check and again in fix (fail closed), then ensureRoomHub checks a third time"

key-files:
  created:
    - lib/core/doctor/room-hub-module.cjs
    - tests/test-415-doctor-hub.cjs
  modified:
    - data/doctor-modules.json
    - tests/test-353-doctor-section-ruling.cjs

key-decisions:
  - "415-09: check results are recoverable true (unlike room-map), per the plan contract; --fix only goes through ensureRoomHub, which is hand-block safe and seal-checked"
  - "415-09: stale also covers a generator version change (meta v differs from HUB_GENERATOR_VERSION)"
  - "415-09: an unbalanced or unreadable generated sentinel reports as hand_edit with the reason in detail"

patterns-established:
  - "A new doctor module is born wired: runner, registry row, test, count pin moved in test-353-doctor-section-ruling"

requirements-completed: [ROOMHUB-15]

duration: 35min
completed: 2026-12-16
---

# Phase 415 Plan 09: room-hub doctor module Summary

**A cadence-always doctor module compares the active room's AGENTS.md, ONTOLOGY.md and CLAUDE.md with a fresh render, names five kinds of drift, skips a sealed room, and repairs through ensureRoomHub without touching a hand block.**

## Performance

- **Duration:** about 35 min
- **Tasks:** 2 of 2
- **Files modified:** 4 (2 created, 2 modified) plus deferred-items.md

## Accomplishments

- check(ctx): room from ctx.roomPath (test seam), else the registry active room (resolveActiveRoomPath copied from room-map-module, with the .room-root gate). Sealed room: `{status:'skip', detail:'sealed room; the hub is never written here'}`. Else it renders both files from readHubInputs and compares, without a write.
- Findings: `missing` (absent file or no generated block), `stale` (on-disk body hash equals its meta fp, fresh fp or generator version differs), `hand_edit` (on-disk body hash differs from its meta fp), `over_cap` (rendered AGENTS.md block bytes above 3072), `claude_md_no_import` (CLAUDE.md absent or without an `@AGENTS.md` line). A finding gives `{status:'warn', detail, roomPath, drift, recoverable:true}`; none gives ok. Every return path has a non-empty detail.
- fix(ctx): uses ctx.check_result (or runs check), checks the seal again, calls `ensureRoomHub(roomPath, {trigger:'doctor_fix', slug})`, then re-checks. ok when 0 drift remains; partial with `remaining` (for example over_cap, which fix cannot shrink); error when ensureRoomHub fails; skip for a sealed room.
- Registry row after room-map: id room-hub, introduced_version 2.0.0-beta.112 (`node lib/core/repo-version.cjs`), cadence always, flag null, fix_supported true, one plain description paragraph.

## TDD record

- RED (fef017eef): 0 passed, 9 failed (D1 to D7 on the missing module, D8 row count 0, D9 no room-hub line).
- GREEN (65d16ab1b): 9 passed, 0 failed.

## Task Commits

1. **Task 1: red doctor legs** - `fef017eef` (test)
2. **Task 2: module and registry row** - `65d16ab1b` (feat)

## Verification

- `node tests/test-415-doctor-hub.cjs`: 9 passed, 0 failed (D9 spawns a bare `node scripts/doctor.cjs` on an isolated home; the room-hub line is not a failure).
- `node tests/test-139-acceptance.cjs`: 5 checks passed. `node tests/test-353-doctor-room-map.cjs`: exit 0. JSON parse of data/doctor-modules.json: ok. The plan node -e row check: exit 0.
- `bash tests/run-all-415.sh`: PASSED=12 FAILED=0 SKIPPED=0 KNOWN=2.
- `node scripts/doctor.cjs --acceptance`: 24/25; failed only verify-release-clean-tree (tracked-file drift from planning files in progress). 415-01 record was 23/25 (npx-roundtrip and clean-tree). No blocker names room-hub or a 415 file.
- `node scripts/build-connector-registry.cjs --check`: exit 0.
- `grep -n "async \|await " lib/core/doctor/room-hub-module.cjs`: no output. Dash grep on the module and the registry: no output.
- Registry readers sweep (12 tests that read data/doctor-modules.json): 9 pass; test-353-doctor-section-ruling moved by this plan (fixed, 49/0); test-341-retired-classes-a-h and test-341-retired-topology-halves pin 29 entries and failed before this plan (registry was 35).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Pin moved by the planned behaviour] doctor registry count**
- **Found during:** Task 2 registry readers sweep
- **Issue:** tests/test-353-doctor-section-ruling.cjs pins the measured registry count at 35; the room-hub row makes it 36.
- **Fix:** pin 36 with a dated comment line, in the style of the 409 move.
- **Commit:** 65d16ab1b

## Known Stubs

None.

## Deferred Issues

Recorded in deferred-items.md: the two test-341 arms that pin 29 registry entries (pre-existing).

## Threat Flags

None beyond the plan threat model. D7 covers T-415-31 (sealed skip, fix writes nothing); D6 covers T-415-32 (hand block bytes unchanged); the sync grep covers T-415-33.

STATUS: DONE
CHANGED: tests/test-415-doctor-hub.cjs (fef017eef); lib/core/doctor/room-hub-module.cjs, data/doctor-modules.json, tests/test-353-doctor-section-ruling.cjs, deferred-items.md (65d16ab1b); this SUMMARY
VERIFIED: test-415-doctor-hub 9/0; test-139-acceptance 5 checks; test-353-doctor-room-map exit 0; run-all-415 FAILED=0 KNOWN=2; doctor --acceptance 24/25 (clean-tree only); connector check exit 0
UNVERIFIED: a real fleet room was not checked (the plan uses temp rooms only); the doctor run time added by the module on a large room was not measured
RISKS: `doctor --fix` now rewrites hub generated blocks in the active real room (recoverable true), unlike room-map which refuses outside the fixtures; ensureRoomHub keeps a hand-edit copy under .mindrian/hub-previous
NEXT: run 415-10

## Self-Check: PASSED

- FOUND: lib/core/doctor/room-hub-module.cjs, tests/test-415-doctor-hub.cjs, this SUMMARY; commits fef017eef and 65d16ab1b.
- STATE.md frontmatter clobber (last_activity "execution started", percent 48) corrected by hand to "continuing (415-09 complete)" and 93 (1104/1187).
