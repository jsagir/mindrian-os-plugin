---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 06
subsystem: room-files
tags: [hub, agents-md, ontology-md, writer, seal, part-8, part-9]

requires:
  - phase: 415-05
    provides: "renderAgentsMd, renderOntologyMd, hubFingerprint, HUB_BLOCK_CAP_BYTES"
  - phase: 415-02
    provides: "sentinel-block.cjs readBlock, spliceBlock, readMeta, HUB and ONTOLOGY pairs"
provides:
  - "lib/core/room-hub.cjs writeHubFiles(roomDir): the one writer of AGENTS.md and ONTOLOGY.md"
  - ".mindrian/hub-previous/<file> one-copy rule after a hand edit in the generated block"
  - "per-file over_cap and block_bytes report (AGENTS.md cap 3072 bytes, never cut)"
affects: [415-07, 415-10, 415-14, 415-15]

tech-stack:
  added: []
  patterns:
    - "Result {ok, status, reason?, files:{agents, ontology}}; status written, unchanged, sealed or failed; never throws"
    - "File entry {changed, adopted, hand_edit, previous_copy, reason, block_bytes, over_cap}"
    - "Atomic write: tmp file in the same directory plus rename (local copy of the room-map.cjs idiom)"

key-files:
  created: []
  modified:
    - lib/core/room-hub.cjs
    - tests/test-415-room-hub-render.cjs

key-decisions:
  - "415-06: an AGENTS.md generated block over 3072 bytes is written whole and reported per file as over_cap true with block_bytes; the writer never trims (leg W10)"
  - "415-06: unchanged needs fp equal, generator version equal and a hand pair present; a missing hand pair forces one write that adds the empty pair"
  - "415-06: a failed previous copy blocks the write of that file (reason previous_copy_failed), so a hand edit is never lost without its copy"
  - "415-06: no seal module or no roomDir returns ok false, status failed (fail closed); a sealed room returns ok true, status sealed"

patterns-established:
  - "Hub writers check isRoomSealed before any read for write"

requirements-completed: [ROOMHUB-12]

duration: 10min
completed: 2026-12-16
---

# Phase 415 Plan 06: writeHubFiles, the one writer of AGENTS.md and ONTOLOGY.md Summary

**writeHubFiles(roomDir) checks the seal first, renders both hub files once from readHubInputs, adopts hand files byte for byte, splices only the generated pair, skips unchanged files, keeps one previous copy after a hand edit, refuses unbalanced sentinels and reports an AGENTS.md block over 3072 bytes without cutting it.**

## Performance

- **Duration:** about 10 min of code work (17:44 to 17:51 +02:00), plus the close-out run after the orchestrator restart
- **Tasks:** 2 of 2
- **Files modified:** 2

## Accomplishments

- writeHubFiles in lib/core/room-hub.cjs, exported. A sealed room (GUARDRAIL.md or registry sealed) returns status sealed with no read for write and no write.
- AGENTS.md and ONTOLOGY.md are handled independently. Status failed only when both files fail.
- No file: generated block, blank line, empty hand pair. No sentinels: adoption, the original bytes go unchanged into a new hand block. Both pairs present: spliceBlock of the generated pair only.
- Hand edit (on-disk body fingerprint differs from the on-disk meta fp): the whole current file goes to .mindrian/hub-previous/<file> (one copy, overwritten), hand_edit true, previous_copy set.
- Unbalanced sentinels: the file keeps its bytes; reason sentinel_unbalanced.
- CLAUDE.md is never written here (leg W4).

## Carried risk from 415-05: the 3072-byte AGENTS.md cap

PROVEN. The writer does not trim. writeOneHubFile sets block_bytes and over_cap (block_bytes > HUB_BLOCK_CAP_BYTES) on the AGENTS.md entry and writes the whole block. Leg W10 sets a 700-character governing question: block_bytes is over 3072, over_cap is true, ok is true, and the end of the question is in the file. A small room reports over_cap false. The over_cap flag is per file only; the top-level status does not show it. 415-07 ensureRoomHub must surface it (see Next).

## TDD record

- RED (be75138f5): 14 passed, 10 failed. The failing legs are W1 to W10 only. First failure line: `FAIL: W1 ... TypeError: hub(...).writeHubFiles is not a function`.
- GREEN (b953f725e): 24 passed, 0 failed.
- Leg W10 is an addition to the plan list (W1 to W9) for the carried cap risk.

## Scratch render of a fleet room (design S2 acceptance)

- Room: tailings-dam-ip (not sealed: no GUARDRAIL.md, registry status parked, sealed not set). Copied with `cp -a` to a scratchpad dir with the same base name, so the registry seal check ran on the real registry entry.
- sha256 list before and after: 88 files before; the diff shows only `./AGENTS.md` and `./ONTOLOGY.md` added. No other file new or changed.
- Result: status written, AGENTS.md block 2897 bytes (over_cap false), ONTOLOGY.md block 5415 bytes.
- A second writeHubFiles call on the copy returned status unchanged, changed false for both files.
- The real room hash list was the same before and after the run. The scratch copy is deleted.

## Task Commits

1. **Task 1: red writer legs** - `be75138f5` (test)
2. **Task 2: writeHubFiles** - `b953f725e` (feat)

## Verification

- `node tests/test-415-room-hub-render.cjs`: 24 passed, 0 failed.
- `bash tests/run-all-415.sh`: PASSED=10 FAILED=0 SKIPPED=0 KNOWN=2 (the 2 known reds are pre-415: test-131 exact Set delta, test-365 N12 GATE_BASE).
- `grep -nP "\x{2013}|\x{2014}"` on both files: no output.

## Deviations from Plan

### Auto-added

**1. [Rule 2 - Missing critical functionality] W10 over-cap leg and over_cap report**
- **Found during:** Task 1 (carried risk from 415-05: the test room fits with 9 bytes to spare)
- **Issue:** the plan had no leg that proves an oversized AGENTS.md block is reported and not cut.
- **Fix:** leg W10, and block_bytes plus over_cap in each file entry.
- **Files modified:** tests/test-415-room-hub-render.cjs, lib/core/room-hub.cjs
- **Commits:** be75138f5, b953f725e

### Process

- The first orchestrator stopped after the feat commit. This SUMMARY, the scratch render and the state update were done in a close-out run. No code change in the close-out run.

## Known Stubs

None.

## Next

- 415-07 ensureRoomHub: carry over_cap and block_bytes into its own result so doctor and the host can show an oversized block.

STATUS: DONE
CHANGED: lib/core/room-hub.cjs, tests/test-415-room-hub-render.cjs (be75138f5, b953f725e); this SUMMARY
VERIFIED: node tests/test-415-room-hub-render.cjs 24 passed 0 failed; bash tests/run-all-415.sh FAILED=0 KNOWN=2; scratch render diff shows only AGENTS.md and ONTOLOGY.md
UNVERIFIED: NONE
RISKS: over_cap is per file only; a caller that reads only status does not see it
NEXT: run 415-07 and surface over_cap in ensureRoomHub
