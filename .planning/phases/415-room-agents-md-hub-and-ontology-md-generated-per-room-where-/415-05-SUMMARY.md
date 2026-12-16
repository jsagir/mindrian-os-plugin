---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 05
subsystem: room-files
tags: [hub, agents-md, ontology-md, renderer, presence, part-8, part-9]

requires:
  - phase: 415-02
    provides: "sentinel-block.cjs pairs, metaLine, readMeta"
  - phase: 415-03
    provides: "EDGE_GLOSS for EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO, REVERSE_SALIENT"
provides:
  - "lib/core/room-hub.cjs: readHubInputs, renderAgentsMd, renderOntologyMd, hubFingerprint, readHubTerms, HUB_GENERATOR_VERSION (1), HUB_BLOCK_CAP_BYTES (3072)"
  - "templates/room-hub/AGENTS.md.tmpl and ONTOLOGY.md.tmpl (fixed text, {{SLOT}} markers)"
  - "lib/core/feyminto/brief.cjs exports scrub"
  - "tests/fixtures/415/hub-fixtures.cjs (isolated-home 11-section room, chokepoint-only seeding)"
affects: [415-06, 415-10, 415-14, 415-15]

tech-stack:
  added: []
  patterns:
    - "Render result is {block, body, fingerprint}; block = start sentinel, body, metaLine(v, fp), end sentinel; fp = sha256 hex of body"
    - "Template slot fill: a line that is only a slot with an empty value is dropped; an unknown slot throws"
    - "Presence is yes, none yet or unknown (room.db not readable); SELECT 1 ... LIMIT 1 per kind"

key-files:
  created:
    - lib/core/room-hub.cjs
    - templates/room-hub/AGENTS.md.tmpl
    - templates/room-hub/ONTOLOGY.md.tmpl
    - tests/fixtures/415/hub-fixtures.cjs
    - tests/test-415-room-hub-render.cjs
  modified:
    - lib/core/feyminto/brief.cjs

key-decisions:
  - "415-05: AGENTS.md and ONTOLOGY.md point to ONTOLOGY sections by name (ONTOLOGY.md kinds, ONTOLOGY.md terms), not by number, so no digit follows a kind name (P6 regex); the bias row reads What may bias this room's reasoning? | ONTOLOGY.md kinds, Bias | same"
  - "415-05: the routing table follows the sample 7.1 compact form with 12 rows; the two self-referential v3 3.3 rows (the room's question, which job a nest serves) are left out because This room and Find your job answer them in the same file; plain-words and Theo rows are merged into the How a nest works row"
  - "415-05: the job table label is the jobOffer label up to its first ' - ', without a parenthesis and the full stop; the goal line keeps the full jobOffer label"
  - "415-05: read first is one face name when every nest of the row has the same face (BRIEF.md, else FEYNMAN.md, else CONTEXT.md, else no face yet)"
  - "415-05: owner role is canonical_role from USER.md frontmatter; the template stub (no frontmatter) and null, none, unknown give no role line"
  - "415-05: governingQuestion has a fourth state unknown (room.db not readable); a person-name read failure hides the question (fail closed)"
  - "415-05: a concept whose name or alias holds a person name is left out of the term table (fail closed, v3 4.8)"

patterns-established:
  - "Undeclared edge types in fixtures are seeded through lazygraph-ops upsertEdge, never raw SQL"

requirements-completed: [ROOMHUB-09, ROOMHUB-11]

duration: 25min
completed: 2026-12-16
---

# Phase 415 Plan 05: Deterministic AGENTS.md and ONTOLOGY.md renderer Summary

**lib/core/room-hub.cjs reads a room's own records read-only (identity, stage, sub-rooms, USER.md role, governing question through scrub and the person-name rule, goal job through resolveSelectionJob, nest jobs and faces, kind presence, distinct edge types, concept terms) and renders both generated blocks as a pure function with a sha256 body fingerprint; no claim text, counts or names reach either block.**

## Performance

- **Duration:** about 25 min
- **Started:** 2026-12-16T15:19Z (approximate)
- **Completed:** 2026-12-16T15:44Z
- **Tasks:** 3 of 3
- **Files modified:** 6 (5 created, 1 modified)

## Accomplishments

- readHubInputs never throws. With no room.db, every room.db kind is unknown, dbReadable is false and the question is unknown. room.db opens only through navigation.openRoomDbReadOnlyForCaller and closes in finally. Identity uses readRoomIdentity with door in_place (no temp copy).
- renderAgentsMd: title and the v3 3.1 purpose statement, This room (stage, parent, sub-rooms, owner role when set, governing question, goal job), the 12-row routing table, Find your job (one row per declared job), Words and kinds, How to act (3 host lines), Rules here (7 do-not lines, each with a do), Owner's routing heading, meta line.
- renderOntologyMd: title and the v3 4.2 purpose statement, 1 Kinds of knowledge (8 kinds, presence only), 2 Room terms (confirmed and proposed tables; superseded rows say "superseded; use instead <term>"), 3 Relations (declared or undeclared, gloss or no gloss yet), 4 Jobs to nests (id, label, job sentence, nests; the goal job marked), 5 Owner notes heading, meta line.
- A rendered AGENTS.md or ONTOLOGY.md with an empty hand pair reads as scaffold under the 415-04 rule (checked by a scratch run of isScaffoldFile).

## Block sizes (11-section fixture)

- AGENTS.md generated block: 3063 bytes (fixture with a 64-character governing question and goal job validate-idea; the I2 leg). About 2920 bytes with no question and no goal.
- ONTOLOGY.md generated block: 5687 bytes (same fixture, no concepts, two edge types).

## Task Commits

1. **Task 1: fixture builder and red render legs** - `cc27fef0c` (test)
2. **Task 2 and Task 3: templates, scrub export, readHubInputs, both renderers, fingerprint** - `a3bb7df68` (feat; the plan says Task 2 commits with Task 3)

## Files Created/Modified

- `lib/core/room-hub.cjs` - inputs reader, two pure renderers, fingerprint, readHubTerms
- `templates/room-hub/AGENTS.md.tmpl` - fixed AGENTS.md text with slots
- `templates/room-hub/ONTOLOGY.md.tmpl` - fixed ONTOLOGY.md text with slots
- `lib/core/feyminto/brief.cjs` - `scrub` added to module.exports (1 added, 0 deleted)
- `tests/fixtures/415/hub-fixtures.cjs` - birth, insertNode, writeEdge, upsertEdge, setGoverningQuestion, goal file, custom nest, USER.md variants
- `tests/test-415-room-hub-render.cjs` - P1 to P11, I1 to I3 (14 legs)

## Decisions Made

See key-decisions in the frontmatter.

## Deviations from Plan

### Wording changes inside the plan (Rule 1, test contract conflict)

**1. Bias row and ONTOLOGY pointers without section numbers**
- **Found during:** Task 3
- **Issue:** The planned bias row "ONTOLOGY.md section 1, kind Bias" puts a digit within 40 characters after the kind name Bias, so the planned P6 regex `/(claim|fact|assumption|bias|job|decision|term)[^\n]{0,40}\d/i` matches it. The same holds for "claim_read | ONTOLOGY.md section 1".
- **Fix:** Pointers name the ONTOLOGY section ("ONTOLOGY.md kinds", "ONTOLOGY.md terms"). The bias question text is kept word for word; P8 checks it.
- **Files modified:** templates/room-hub/AGENTS.md.tmpl
- **Commit:** a3bb7df68

### Compaction to meet the 3072-byte cap (the plan's compaction rule)

**2. Routing table rows and fixed text shortened**
- **Found during:** Task 3 (first render: 3863 bytes)
- **Fix:** compact two-column table in the sample 7.1 form; the room's question row and the which-job row left out (This room and Find your job answer them in the same file); plain-words and Theo rows merged into How a nest works; short job labels; one line per host case and per rule pair in shorter words; the Words section folded into its heading; "(owner's words)" dropped from the question line; the slug shown only when the title is a venture name. No v3 3.3 question lost its answer. Result 3063 bytes.
- **Files modified:** templates/room-hub/AGENTS.md.tmpl, lib/core/room-hub.cjs
- **Commit:** a3bb7df68

### Additions inside the contract (Rule 2)

- governingQuestion state unknown when room.db cannot be read; a failed person-name read hides the question.
- A concept whose name or alias holds a person name is not rendered (v3 4.8: people never in the term table).
- Owner role must match a short role token pattern; any other value renders no role line.
- Every owner value is one line, pipes replaced, long dashes replaced by hyphens.

## Issues Encountered

None.

## Known Stubs

None. The bias row has no tool pointer yet (plan 415-14 adds it); assumption to change uses the planned edge query (plan 415-15 replaces it with findAssumptionsToChange). Both are planned follow-ups, not stubs.

## Threat Flags

None. T-415-14 (P6, P10, I1), T-415-15 (I1, I3), T-415-16 (P1) and T-415-17 (P4) are mitigated as planned.

## Verification

- `node tests/test-415-room-hub-render.cjs`: 14 passed, 0 failed (red before the module: 13 legs "Cannot find module", I3 child exit 1).
- `node tests/test-415-sentinel-block.cjs` 26/26; `node tests/test-415-scaffold-hub-files.cjs` 8/8; `node tests/test-36925-brief.cjs` 19/19; `node tests/test-395-job-shown.cjs` PASSED.
- `bash tests/run-all-415.sh`: exit 0, PASSED=10 FAILED=0 SKIPPED=0 KNOWN=2 (test-131 and test-365 N12, signatures matched).
- Acceptance greps: no en or em dash in room-hub.cjs or the two templates; no lib/mcp, sensors.cjs or loadRoomLexicon string in room-hub.cjs; purpose statement grep 1 and 1; "method library" 0; brief.cjs numstat 1 0; fixtures "INSERT INTO" 0.
- The pre-commit render-coverage hook printed OK.

## Next Phase Readiness

- 415-06 (writer) reads {block, body, fingerprint}; the meta line is readMeta-compatible (`v=1 fp=<hex>`), and the same fp serves skip-when-unchanged and the hand-edit check.
- 415-10 can call readHubTerms(db) on a read-only handle.

## Self-Check: PASSED

- FOUND: lib/core/room-hub.cjs, templates/room-hub/AGENTS.md.tmpl, templates/room-hub/ONTOLOGY.md.tmpl, tests/fixtures/415/hub-fixtures.cjs, tests/test-415-room-hub-render.cjs
- FOUND: cc27fef0c, a3bb7df68

STATUS: DONE
CHANGED: cc27fef0c (tests/fixtures/415/hub-fixtures.cjs, tests/test-415-room-hub-render.cjs); a3bb7df68 (lib/core/room-hub.cjs, templates/room-hub/AGENTS.md.tmpl, templates/room-hub/ONTOLOGY.md.tmpl, lib/core/feyminto/brief.cjs)
VERIFIED: render test 14/14; run-all-415 exit 0 (PASSED=10, KNOWN=2); sentinel-block, scaffold-hub-files, 36925-brief, 395-job-shown exit 0; acceptance greps clean.
UNVERIFIED: no render on a scratch copy of a fleet room (design S2 acceptance); node scripts/doctor.cjs --acceptance not run (no surface or registry change).
RISKS: The 3072-byte cap holds on the fixture with 9 bytes to spare; a long governing question (up to 1000 characters), many sub-rooms or more job rows will exceed it. The writer (415-06) or doctor must report an oversize block. The name rule hides a question that shares any 3+ letter word with a person node name (fail closed).
NEXT: Run plan 415-06 (writer).
