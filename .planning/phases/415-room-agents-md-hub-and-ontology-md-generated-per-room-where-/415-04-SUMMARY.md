---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 04
subsystem: room-index
tags: [scaffold, hub, agents-md, ontology-md, claude-md, rebuildGraph, eureka-fts, part-9]

requires:
  - phase: 415-02
    provides: "lib/core/sentinel-block.cjs pairs and templates/room-hub/CLAUDE.md.tmpl"
provides:
  - "lib/core/scaffold-predicate.cjs: HUB_ROOT_BASENAMES, isGeneratedHubFile, root-only hub branch in isScaffoldFile"
  - "lib/core/lazygraph-ops.cjs: rebuildGraph root pass skips scaffold AGENTS.md, ONTOLOGY.md, CLAUDE.md (lazy require)"
affects: [415-05, 415-06, 415-07]

tech-stack:
  added: []
  patterns:
    - "Root-only rule: the hub branch applies only when the file's directory holds .room-root"
    - "Content wins: unbalanced sentinels, oversized or unreadable file, missing generated block or any throw read as content"

key-files:
  created:
    - tests/test-415-scaffold-hub-files.cjs
  modified:
    - lib/core/scaffold-predicate.cjs
    - lib/core/lazygraph-ops.cjs

key-decisions:
  - "415-04: a root AGENTS.md or ONTOLOGY.md is scaffold only when it holds its generated block; a file without the generated block reads as content (content wins), even when blank"
  - "415-04: the rebuildGraph skip covers the three hub basenames only; root USER.md and other scaffold basenames stay indexed by rebuildGraph as before"

patterns-established:
  - "rebuildGraph reaches scaffold-predicate.cjs only through a lazy require inside the root pass"

requirements-completed: [ROOMHUB-10]

duration: 10min
completed: 2026-12-16
---

# Phase 415 Plan 04: Root-only hub scaffold rule and the rebuild root-pass skip Summary

**At a room root, generated AGENTS.md and ONTOLOGY.md (generated block plus empty hand block) and a template-identical CLAUDE.md are scaffold, and rebuildGraph writes no node and no eureka_fts row for them; a hand block with text stays indexed.**

## Performance

- **Duration:** about 10 min
- **Started:** 2026-12-16T15:16Z
- **Completed:** 2026-12-16T15:27Z
- **Tasks:** 2 of 2
- **Files modified:** 3 (1 created, 2 modified)

## Accomplishments

- isScaffoldFile checks the hub rule first: basename in AGENTS.md, ONTOLOGY.md, CLAUDE.md AND the parent folder holds `.room-root`. Elsewhere the three names keep today's answer (content).
- isGeneratedHubFile: AGENTS.md uses HUB_GENERATED and HUB_HAND, ONTOLOGY.md uses the ONTOLOGY pairs. Strip the generated block, strip the hand block when it is blank, and the file is scaffold when nothing but whitespace is left. CLAUDE.md is scaffold when its bytes equal the template (read once from disk, cached). Size cap MAX_FEYNMAN_BYTES; any throw (sentinel_unbalanced included) is content.
- rebuildGraph root pass: after the _isIndexableArtifactFile filter, a root file named AGENTS.md, ONTOLOGY.md or CLAUDE.md is dropped when isScaffoldFile is true. The require is lazy inside rebuildGraph; a load fault keeps every file.
- Both source diffs are add-only (90 and 19 added lines, 0 deleted).

## Task Commits

1. **Task 1: red scaffold and rebuild legs** - `c8332b393` (test)
2. **Task 2: root-only hub rule and the rebuild root-pass skip** - `fe91e7710` (feat)

## Files Created/Modified

- `tests/test-415-scaffold-hub-files.cjs` - H1 to H8
- `lib/core/scaffold-predicate.cjs` - HUB_ROOT_BASENAMES, isGeneratedHubFile, root branch, two new exports
- `lib/core/lazygraph-ops.cjs` - root-pass skip with lazy require

## Verification

- tests/test-415-scaffold-hub-files.cjs 8/8; red before Task 2 (6 legs failed; H4 and H7 passed, as the plan allows).
- tests/test-363.1-scaffold-predicate.cjs, test-363.1-eureka-exclusion.cjs, test-369-writer-inventory.cjs, test-derive-backfill-acceptance.cjs: exit 0.
- Extra reruns: test-415-sentinel-block, test-367-artifact-set, test-244-fts-rebuild-reconcile, test-nested-artifact-indexing, test-369-hook-require-graph, test-369-installed-layout: exit 0.
- bash tests/run-all-415.sh: PASSED=9 FAILED=0 KNOWN=2 (pre-existing known reds).
- Acceptance greps: no top-level scaffold-predicate require in lazygraph-ops; 0 room-hub requires in the predicate; no em or en dash in either file.
- H6 FTS half ran on this build (fts5 present): the section artifact has an eureka_fts row, the three scaffold hub files have none.

## Decisions Made

- A root AGENTS.md or ONTOLOGY.md without its generated block reads as content. The design text says "the text outside the generated block ... is blank"; a file the generator never wrote has no generated block, so content wins.
- H5 carries a control (the balanced file is scaffold) so the leg is red before the fix and is not vacuous.

## Deviations from Plan

### Test adjustment

**1. [Rule 1 - Bug in test assumption] Root artifact rows read as type Section**
- **Found during:** Task 1
- **Issue:** for a root file, `_indexArtifactBody` gives artifact id and section id the same value (`AGENTS`), so the Section upsert overwrites the Artifact type. A leg that asserts `type === 'Artifact'` fails for every root file, before and after this plan.
- **Fix:** H6 to H8 use "node with the id plus its BELONGS_TO edge" as the indexed marker. The pre-existing collision is logged in deferred-items.md and is not changed (scope boundary).
- **Files modified:** tests/test-415-scaffold-hub-files.cjs
- **Commit:** c8332b393

## Deferred Issues

- Root artifact id equals section id in rebuildGraph (deferred-items.md).

## Known Stubs

None.

## Threat Flags

None. T-415-11 (H1 to H6), T-415-12 (H1, H2, H7) and T-415-13 (lazy require, acceptance greps) are mitigated as planned.

## Next Phase Readiness

- 415-05 (room-hub.cjs writer) can rely on the index skip: hub files it writes with an empty hand block do not enter room.db or eureka_fts.
- content-artifacts.cjs listContentArtifacts uses isScaffoldFile, so the catch-up runner and backfill skip scaffold hub files too (same answer, no change there).

## Self-Check: PASSED

- FOUND: tests/test-415-scaffold-hub-files.cjs, lib/core/scaffold-predicate.cjs, lib/core/lazygraph-ops.cjs
- FOUND: c8332b393, fe91e7710
