---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 03
subsystem: database
tags: [edges, insights, verification, source-ledger, graph-export, part-4, part-9]

requires:
  - phase: 415-01
    provides: "EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO and REVERSE_SALIENT are members of ALLOWED_EDGE_TYPES"
provides:
  - "findUnsupportedClaims and the findTransitiveSupport direct check count SUPPORTS and EVIDENCES"
  - "SUPPORT_EDGE_TYPES (exported, frozen) = SUPPORTS, INSTANTIATES, EVIDENCES"
  - "EDGE_GLOSS entries EVIDENCES, DEPENDS_ON, ASSUMES; REVERSE_SALIENT gloss for the artifact pair and the section pair"
  - "Reader legs R1 to R6 in tests/test-415-edge-vocab-floor.cjs"
affects: [415-05, 415-12]

tech-stack:
  added: []
  patterns:
    - "Every gap and support reader in insights.cjs reads the pair SUPPORTS and EVIDENCES"

key-files:
  created: []
  modified:
    - lib/core/navigation/insights.cjs
    - lib/core/navigation/verification.cjs
    - lib/core/navigation/graph-export.cjs
    - lib/core/futures/orchestrator.cjs
    - lib/core/navigation/graph-integrity-counts.cjs
    - scripts/check-substrate.cjs
    - tests/test-415-edge-vocab-floor.cjs

key-decisions:
  - "415-03: findTransitiveSupport directlySupported reads SUPPORTS and EVIDENCES, so it stays computed the same way as findUnsupportedClaims (its own comment states that invariant)"
  - "415-03: PROVENANCE_EDGE_TYPES does not change; the floor counts DEPENDS_ON and ASSUMES only to a target with url and retrieved_at (ruling 10, pinned by R4 and R5)"

patterns-established:
  - "Reader legs seed nodes through insertNode and edges through writeEdge only (0 raw INSERT INTO edges in the test file)"

requirements-completed: [ROOMHUB-05, ROOMHUB-06]

duration: 12min
completed: 2026-12-16
---

# Phase 415 Plan 03: Reader agreement on EVIDENCES, floor pins, glosses and stale comments Summary

**findUnsupportedClaims, the findTransitiveSupport walk and its direct check now count an inbound EVIDENCES edge as support, the same as findUnratifiedUnsupportedClaims; legs R2 to R5 pin the blocking cascade, the source ledger and the ruling 10 floor in both directions; EDGE_GLOSS has plain glosses for the three new types.**

## Performance

- **Duration:** about 12 min
- **Started:** 2026-12-16T14:19Z (approximate)
- **Completed:** 2026-12-16T14:31Z (approximate)
- **Tasks:** 2 of 2
- **Files modified:** 7 (0 created, 7 modified)

## Accomplishments

- insights.cjs: findUnsupportedClaims NOT EXISTS reads `e.type IN ('SUPPORTS','EVIDENCES')`. SUPPORT_EDGE_TYPES is `['SUPPORTS', 'INSTANTIATES', 'EVIDENCES']` (already exported; the require-time loop passes). The stale comment that said EVIDENCES is not a member is replaced with the entry 50 rule.
- verification.cjs: the "inert until admitted" sentence is replaced with the live ruling 10 rule. PROVENANCE_EDGE_TYPES is unchanged.
- graph-export.cjs: EVIDENCES, DEPENDS_ON and ASSUMES glosses added; the REVERSE_SALIENT gloss now reads "marks a lagging spot between the two - where understanding trails ambition." (fits the rs-engine artifact pair and the hsi-to-graph section pair).
- Comments only in orchestrator.cjs (4 sites), graph-integrity-counts.cjs (1 paragraph added, the 2026-09-14 figures marked as history) and check-substrate.cjs (2 comment blocks). No regex, array or behaviour change in these three files.

## TDD split (as the plan predicted)

- Red before the insights.cjs edit (commit 2c1fb1cb5, run: 20 passed, 3 failed): R1 findUnsupportedClaims leg, R1 findTransitiveSupport leg, R6.
- Green at once (regression pins for raw-SQL readers that already held after 415-01): R1 findUnratifiedUnsupportedClaims leg, R2, R3, R4, R5.
- After the feat commit (280f316eb): 23 passed, 0 failed.

## Task Commits

1. **Task 1: red reader legs through the chokepoint** - `2c1fb1cb5` (test)
2. **Task 2: reader agreement, glosses, stale comments** - `280f316eb` (feat)

## Verification

- `node tests/test-415-edge-vocab-floor.cjs`: exit 0, 23 passed, 0 failed.
- The 12-suite S1 loop (test-navigation-insights, test-400.4-honest-gap-scan, test-400.4-two-way-neighbourhood, test-navigation-neighborhood, test-qa02-g-q16-source-ledger, test-seed103-eureka-perspective, test-b1-verification, test-futures-bank, test-futures-chaining, test-leverage-scan, test-issue-tree-edge-remap, test-273-ingestion-allowlist): no FAIL line.
- Extra suites that read the changed symbols, all exit 0: test-365-b5-renders, test-365-falsify-missing-five, test-348-contradictions-floor, test-reverse-salient-agent, test-343-room-graph-integrity, test-graph-derivation-verdict, test-415-ingestion-fence, test-canon-entry-50-edge-vocab-floor, test-348-traceability, test-201-graph-refine-loop, test-edges-domain-taxonomy-floor, test-breakthrough-edge-types.
- `bash tests/run-all-415.sh`: exit 0, `PASSED=8 FAILED=0 SKIPPED=0 KNOWN=2`.
- `node tests/test-131-substrate.cjs`: `Phase 131-01 research substrate: 12 passed, 2 failed` (pre-existing, unchanged).
- `node scripts/check-substrate.cjs`: exit 0 before the edit, exit 0 after.
- Acceptance greps: "inert until admitted" in verification.cjs: none. "NOT in ALLOWED_EDGE_TYPES" in orchestrator.cjs: none. EDGE_GLOSS node check for the five types: exit 0. En or em dash in the six files: none. Spaced double hyphen in added lines: none. `grep -c "R[1-6]"` on the test file: 22. Raw `INSERT INTO edges` outside comments in the test file: 0.
- `node scripts/doctor.cjs --acceptance`: DOCTOR_RESULT

## Decisions Made

See key-decisions in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] findTransitiveSupport directlySupported read SUPPORTS only**
- **Found during:** Task 1 (writing R1)
- **Issue:** The directlySupported comment says it is computed "the SAME WAY findUnsupportedClaims computes its own NOT EXISTS". After the findUnsupportedClaims edit, a SUPPORTS-only direct check would break that stated invariant: a claim with a direct EVIDENCES edge would be absent from the gap list but report directlySupported false.
- **Fix:** The direct check reads `IN ('SUPPORTS','EVIDENCES')`; the comment names the pair. INSTANTIATES stays walk-only, so the three-way distinction (direct, transitive only, unsupported) holds. R1 asserts directlySupported true for a direct EVIDENCES edge.
- **Files modified:** lib/core/navigation/insights.cjs, tests/test-415-edge-vocab-floor.cjs
- **Commit:** 2c1fb1cb5 (leg), 280f316eb (fix)

## Issues Encountered

None.

## Next Phase Readiness

- 415-05 can read EDGE_GLOSS for ONTOLOGY.md section 3: every declared type of entry 50 has a string gloss.

## Self-Check: PASSED

STATUS: DONE
CHANGED: 2c1fb1cb5 (tests/test-415-edge-vocab-floor.cjs); 280f316eb (lib/core/navigation/insights.cjs, lib/core/navigation/verification.cjs, lib/core/navigation/graph-export.cjs, lib/core/futures/orchestrator.cjs, lib/core/navigation/graph-integrity-counts.cjs, scripts/check-substrate.cjs)
VERIFIED: see the Verification section (edge-vocab 23/23, S1 loop no FAIL, run-all-415 exit 0 FAILED=0 KNOWN=2, test-131 12/14 unchanged, check-substrate exit 0 before and after).
UNVERIFIED: The effect on real rooms (fewer unsupported claims where EVIDENCES edges exist); no room was read.
RISKS: A caller that showed the findUnsupportedClaims list as a count now shows a lower count in a room with EVIDENCES edges (intended by ruling 9). No EVIDENCES row exists in a room unless a writer wrote it after 415-01.
NEXT: Run the next wave 2 plan of phase 415.
