---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 01
subsystem: database
tags: [edges, allowlist, writeEdge, ingestion, canon, part-4, part-8, part-9]

requires: []
provides:
  - "EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO and REVERSE_SALIENT are members of ALLOWED_EDGE_TYPES"
  - "writeEdge BELONGS_TO endpoint rule: Artifact to Section only, else {ok:false, reason:'invalid_edge_endpoint', detail:'BELONGS_TO'}"
  - "BRAIN_INGEST_EXCLUDED_EDGE_TYPES (frozen, exported from lib/core/navigation/ingestion.cjs)"
  - "Canon Appendix D entry 50 (DRAFT), Part 4 prose, canon v1.32, CANON-PHASE-MAP v1.32 row and Phase 415 Part 4 row"
  - "tests/run-all-415.sh phase runner (glob discovery of tests/test-415-*.cjs, two known reds)"
affects: [415-03, 415-05, 415-12, 415-15]

tech-stack:
  added: []
  patterns:
    - "Endpoint rule after the type gate in writeEdge, one nodes read per endpoint, for one type only"
    - "Brain ingestion exclusion Set checked beside the allowlist before the raw INSERT"

key-files:
  created:
    - tests/test-415-edge-vocab-floor.cjs
    - tests/test-415-ingestion-fence.cjs
    - tests/test-canon-entry-50-edge-vocab-floor.cjs
    - tests/run-all-415.sh
  modified:
    - lib/core/navigation/edges.cjs
    - lib/core/navigation/ingestion.cjs
    - docs/MINDRIAN-CANON.md
    - docs/CANON-PHASE-MAP.md
    - tests/test-343-room-graph-integrity.cjs
    - tests/test-graph-derivation-verdict.cjs

key-decisions:
  - "415-01: BELONGS_TO endpoint rule reads nodes.type of both endpoints; a missing node or a read error refuses with invalid_edge_endpoint (fail closed)"
  - "415-01: canon entry 50 uses the entry 48/49 multi-line DRAFT form; header Date set to 2026-12-16; version 1.31 to 1.32"
  - "415-01: run-all-415.sh wraps test-131 and test-365 in run_known functions that match only when the recorded lines are the only failures"

patterns-established:
  - "Phase 415 runner discovers tests/test-415-*.cjs by glob, so later 415 plans add tests without a runner edit"

requirements-completed: [ROOMHUB-01, ROOMHUB-02, ROOMHUB-03, ROOMHUB-04]

duration: 35min
completed: 2026-12-16
---

# Phase 415 Plan 01: Five edge types, BELONGS_TO endpoint rule, Brain ingestion fence and canon entry 50 Summary

**writeEdge now accepts EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO (Artifact to Section only, regenerable on rebuild) and REVERSE_SALIENT; Brain ingestion refuses all five; canon Appendix D entry 50 (DRAFT) and v1.32 landed in the same commit as the Set move.**

## Performance

- **Duration:** about 35 min
- **Started:** 2026-12-16T13:35Z (approximate)
- **Completed:** 2026-12-16T14:15Z (approximate)
- **Tasks:** 2 of 2
- **Files modified:** 10 (4 created, 6 modified)

## Accomplishments

- ALLOWED_EDGE_TYPES gains five members in one additive block with the direction contract comment (edges.cjs: 81 lines added, 0 deleted).
- writeEdge refuses BELONGS_TO unless the source is an Artifact node and the target is a Section node. A room to room BELONGS_TO is refused with invalid_edge_endpoint, so room lineage stays NESTED_WITHIN.
- A BELONGS_TO written through writeEdge does not survive rebuildGraph unless the indexer regenerates it from the folders (test VT5).
- storeBrainSuggestions puts the five types into rejectedEdgeTypes and writes no row; SUPPORTS still lands (test F1).
- Canon Part 4 prose, Appendix D entry 50 (DRAFT pending Canon Custodian signature), header and footer v1.32, CANON-PHASE-MAP reference v1.32, a v1.32 version-history row and a Phase 415 Part 4 row.

## Task Commits

1. **Task 1: red tests and the phase runner** - `e820c7bd4` (test)
2. **Task 2: the frozen-set move with the endpoint rule, the fence, canon entry 50 and the two pin rewrites** - `70d3279cb` (feat)
3. **Runner fix (deviation 3)** - `eded5ca00` (fix)

## Files Created/Modified

- `lib/core/navigation/edges.cjs` - five types, comment lines on D-168, D-169-11 and CONCERNS (bias may_distort use), BELONGS_TO endpoint rule
- `lib/core/navigation/ingestion.cjs` - BRAIN_INGEST_EXCLUDED_EDGE_TYPES, the check, the export
- `docs/MINDRIAN-CANON.md` - Part 4 sentences, entry 50, Version 1.32, Date 2026-12-16
- `docs/CANON-PHASE-MAP.md` - v1.32 reference, Part 4 row, version-history row
- `tests/test-343-room-graph-integrity.cjs` - WHITESPACE_DETECTED in place of BELONGS_TO at every pinned site
- `tests/test-graph-derivation-verdict.cjs` - NESTED_WITHIN member and lineage row; room to room BELONGS_TO refused invalid_edge_endpoint
- `tests/test-415-edge-vocab-floor.cjs` - VT1 to VT5 (15 legs)
- `tests/test-415-ingestion-fence.cjs` - F1 (9 legs)
- `tests/test-canon-entry-50-edge-vocab-floor.cjs` - C1 (83 legs)
- `tests/run-all-415.sh` - the phase runner

## Known-red signatures (recorded on main at 3c806f40e, before any 415 code change)

- `tests/test-131-substrate.cjs` exit 1: `FAIL test1_researchEdgeTypesPresentAdditively: edge-type net-new delta over the pre-131 Set must be exactly 2`, `FAIL test2_researchEventTypesPresentAdditively: event-type net-new delta over the pre-131 Set must be exactly 3`, `Phase 131-01 research substrate: 12 passed, 2 failed`. Unchanged after the Set move.
- `tests/test-365-never-do-gate.cjs` exit 1: `FAIL: N12 lib/mcp/tools/gate.cjs is byte-identical to GATE_BASE`, `PASS: 74 FAIL: 1`.

## Doctor --acceptance

- Before (started at HEAD 3c806f40e, read HEAD e820c7bd4 at its receipt step; the Task 2 edits were in progress in the tree): `Acceptance full: 23/25 points passed; failed: npx-roundtrip, verify-release-clean-tree.` exit 1.
- After (HEAD 70d3279cb): `Acceptance full: 23/25 points passed; failed: npx-roundtrip, verify-release-clean-tree.` The same two points as before: npx-roundtrip is an npm install of the published CLI (network and registry, not this code); verify-release-clean-tree counts uncommitted tracked files (planning state and the work in progress). No blocker names an edge type or a file of this plan.

## Decisions Made

- The endpoint rule fails closed: a missing endpoint node or a nodes read error gives invalid_edge_endpoint.
- Canon entry 50 follows the entry 48 and 49 form (heading, DRAFT line, italic-labelled paragraphs) and cites entries 22 and 23 as amended in part and entry 44 as unchanged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Spaced double hyphen in new comment lines and a phase-map row**
- **Found during:** Task 2
- **Issue:** The first draft of the edges.cjs direction-contract lines and the Part 4 phase-map row used a spaced double hyphen (the house comment idiom), which the task rules forbid in written lines.
- **Fix:** Replaced with a colon before the commit. The added-line scan of the commit shows 0 spaced double hyphens.
- **Files modified:** lib/core/navigation/edges.cjs, docs/CANON-PHASE-MAP.md
- **Commit:** 70d3279cb

**2. [Rule 1 - Bug] Entry 50 wording did not meet two C1 legs**
- **Found during:** Task 2 first green run
- **Issue:** Sentence-initial "Room lineage" and "Owner ruling 10" did not match the lower-case floor patterns.
- **Fix:** Reworded the two sentences ("The room lineage edge stays NESTED_WITHIN"; "The D-03 floor stays under owner ruling 10"). The test was not weakened.
- **Commit:** 70d3279cb

**3. [Rule 1 - Bug] Runner signature match used a spaced double hyphen**
- **Found during:** final scan of written files
- **Issue:** `grep -qF` with the end-of-options marker before the signature (copied from run-all-412.sh) is a spaced double hyphen.
- **Fix:** `grep -qF -e "$signature"` (same behaviour). Runner rerun: PASSED=6 FAILED=0 SKIPPED=0 KNOWN=2, exit 0.
- **Files modified:** tests/run-all-415.sh
- **Commit:** eded5ca00

None of the deviations changed scope.

## Issues Encountered

- `tests/test-canon-crossref-completeness.cjs` fails 2 checks: a missing `### Part 9 (proposed)` heading in CANON-PHASE-MAP and a Phase 108 rule that the canon must not hold Part 9. Both concern Part 9 text this plan does not touch (ASSUMED pre-existing; a HEAD archive run could not reproduce the full tree because .planning is not tracked).
- `tests/test-canon-entry-42-card-answer-confirm-floor.cjs` fails on "entry 42 names Phase 367 and OR-1" (pre-existing since 412-13, run_known in run-all-412.sh).

## Next Phase Readiness

- 415-03 (reader agreement on EVIDENCES, floor pins, glosses, stale comments) can start: the five types are writable through the chokepoint.
- Wave sharing: plan 415-02 runs in the same wave. When its committed tests/test-415-*.cjs files are red, run-all-415.sh shows them as FAILED; rerun the runner after both plans finish.

## Self-Check: PASSED

STATUS: DONE
CHANGED: eded5ca00 (tests/run-all-415.sh grep -e); e820c7bd4 (tests/test-415-edge-vocab-floor.cjs, tests/test-415-ingestion-fence.cjs, tests/test-canon-entry-50-edge-vocab-floor.cjs, tests/run-all-415.sh); 70d3279cb (lib/core/navigation/edges.cjs, lib/core/navigation/ingestion.cjs, docs/MINDRIAN-CANON.md, docs/CANON-PHASE-MAP.md, tests/test-343-room-graph-integrity.cjs, tests/test-graph-derivation-verdict.cjs)
VERIFIED: Task 1 red run: edge-vocab exit 1 (11 of 15 legs red), fence exit 1 (2 red), canon 50 exit 1. Task 2 verify line: the 8 node tests exit 0; bash tests/run-all-415.sh exit 0, PASSED=6 FAILED=0 SKIPPED=0 KNOWN=2. Design acceptance suites exit 0: test-navigation-insights, test-400.4-honest-gap-scan, test-400.4-two-way-neighbourhood, test-navigation-neighborhood, test-qa02-g-q16-source-ledger, test-seed103-eureka-perspective, test-b1-verification, test-futures-bank, test-futures-chaining, test-leverage-scan, test-348-traceability, test-201-graph-refine-loop, test-edges-domain-taxonomy-floor, test-breakthrough-edge-types, lib/memory/orchestration-projection.test.cjs, tests/run-all-163.sh (Failed: 0). edges.cjs numstat 81 added, 0 deleted. Membership node -e exit 0. grep entry 50 count 1; line 3 "Version: 1.32". No en or em dash in the touched files.
UNVERIFIED: The fleet effect on real rooms (integrity counts "outside allowlist" drop for BELONGS_TO and REVERSE_SALIENT rows); not run, no room was read.
RISKS: A caller that wrote BELONGS_TO through writeEdge for a non-Artifact or non-Section pair now gets ok false (none found in lib/). The canon entry 50 is DRAFT until the Canon Custodian signs.
NEXT: Run plan 415-03, then rerun bash tests/run-all-415.sh after 415-02 finishes.
