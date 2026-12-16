---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 02
subsystem: room-files
tags: [sentinel, seal, hub, agents-md, ontology-md, claude-md, part-8, part-9]

requires: []
provides:
  - "lib/core/sentinel-block.cjs: spliceBlock, stripBlock, readBlock, HUB_GENERATED, HUB_HAND, ONTOLOGY_GENERATED, ONTOLOGY_HAND, metaLine, readMeta (requires nothing)"
  - "lib/core/room-seal.cjs: isRoomSealed (GUARDRAIL.md or registry sealed; fail closed) and isRoomArchived (separate)"
  - "templates/room-hub/CLAUDE.md.tmpl: @AGENTS.md plus one generator comment"
affects: [415-04, 415-05, 415-06, 415-07]

tech-stack:
  added: []
  patterns:
    - "Whole-line sentinel match (one trailing CR removed); block = start LF body LF end; readBlock removes the one separator line break"
    - "A malformed pair, or a body that holds a sentinel of the same pair, throws code sentinel_unbalanced; nothing is spliced"
    - "Seal check fails closed on any stat, read or parse error; archived is a separate answer"

key-files:
  created:
    - lib/core/sentinel-block.cjs
    - lib/core/room-seal.cjs
    - templates/room-hub/CLAUDE.md.tmpl
    - tests/test-415-sentinel-block.cjs
    - tests/test-415-room-seal.cjs
  modified: []

key-decisions:
  - "415-02: readBlock returns the bytes between the sentinel lines minus one separator line break (CRLF or LF); a body that ends in a lone CR loses that CR (documented limit)"
  - "415-02: spliceBlock refuses a body that holds a whole-line sentinel of the same pair (sentinel_unbalanced), so a splice can never make the file malformed"
  - "415-02: room-seal treats a parsed registry that is not an object, and a roomDir that is not a non-empty string, as sealed (fail closed; the projection copy returned false for a non-object registry)"
  - "415-02: object-form registry lookup is by key only (rooms[slug]); array form matches slug or name (the eureka-graph-projection rule)"

patterns-established:
  - "One source for the four hub sentinel pairs: room-hub.cjs and scaffold-predicate.cjs import from sentinel-block.cjs"

requirements-completed: [ROOMHUB-07, ROOMHUB-08, ROOMHUB-09]

duration: 8min
completed: 2026-12-16
---

# Phase 415 Plan 02: Sentinel helper, fail-closed seal module and the CLAUDE.md body template Summary

**A dependency-free sentinel-block helper (whole-line pairs, raw bytes, top or bottom splice, sentinel_unbalanced on a malformed pair) owns the four hub sentinel pairs; room-seal.cjs answers sealed and archived separately and fails closed; templates/room-hub/CLAUDE.md.tmpl holds the two-line @AGENTS.md body.**

## Performance

- **Duration:** about 8 min
- **Started:** 2026-12-16T14:12:41Z
- **Completed:** 2026-12-16T14:20Z
- **Tasks:** 3 of 3
- **Files modified:** 5 (5 created, 0 modified)

## Accomplishments

- spliceBlock inserts a block at the top (default) or the bottom, or replaces the bytes between an existing pair in place. Every byte outside the pair is kept. No trim, no line cap (a 10,000-line body passes).
- A sentinel matches only as a whole line. A sentinel quoted in a code span, indented, or with other text on the line is ignored, and a real pair is added.
- One start without an end, an end without a start, two starts, two pairs, an end before the start, or a body that holds a sentinel of the same pair throws an Error with code sentinel_unbalanced.
- metaLine(3, 'abc') gives `<!-- mos:hub:meta v=3 fp=abc -->`; readMeta returns {v, fp} from a whole-line meta comment, else null.
- isRoomSealed: top-level GUARDRAIL.md, or registry sealed true or status sealed. A registry read or parse error, an unreadable registry path, a non-object registry and an invalid roomDir all return true. A missing registry and no GUARDRAIL.md return false.
- isRoomArchived: status archived or archived true; a read or parse error returns true; GUARDRAIL.md does not make a room archived; an archived room is not sealed.
- With no slug, the slug is path.basename(path.resolve(roomDir)) (pinned by S5, including a trailing separator).
- The CLAUDE.md template is exactly two LF lines; no hub template exists under templates/room-skeleton/.

## Task Commits

1. **Task 1: red tests for the sentinel helper and the seal module** - `b65248533` (test)
2. **Task 2: lib/core/sentinel-block.cjs** - `750d6c96f` (feat)
3. **Task 3: lib/core/room-seal.cjs and the CLAUDE.md body template** - `df06c8500` (feat)

## Files Created/Modified

- `lib/core/sentinel-block.cjs` - splice, strip, read, the four frozen pairs, metaLine, readMeta; no require
- `lib/core/room-seal.cjs` - isRoomSealed, isRoomArchived; node:fs, node:os, node:path only
- `templates/room-hub/CLAUDE.md.tmpl` - `@AGENTS.md` and the generator comment
- `tests/test-415-sentinel-block.cjs` - B1 to B7 (26 legs)
- `tests/test-415-room-seal.cjs` - S1 to S5 (19 legs)

## Decisions Made

See key-decisions in the frontmatter. The wiring of room-seal.cjs into eureka-graph-projection.cjs and cross-room-aggregator.cjs is plan 415-07; this plan changes neither file.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Wrong expected value in the B2 other-pairs leg**
- **Found during:** Task 2 first green run (25 of 26 legs)
- **Issue:** The leg built a hand block as `start LF "my notes" LF end` and expected readBlock to return "my notes" plus LF. Under the contract the one LF before the end line is the separator line break, so the body is "my notes". The test was wrong, not the module.
- **Fix:** Expected value set to "my notes" with a comment that names the separator rule. No other leg changed.
- **Files modified:** tests/test-415-sentinel-block.cjs
- **Commit:** 750d6c96f

### Additions inside the contract (Rule 2)

- spliceBlock throws sentinel_unbalanced when the body holds a whole-line sentinel of the same pair (else the written file would be malformed; T-415-06).
- isRoomSealed returns true for a non-string or empty roomDir and for a parsed registry that is not an object (fail closed, ruling 12, T-415-05).

## Issues Encountered

None.

## Threat Flags

None. Both modules require node built-ins only; no network path, no write path.

## Verification

- Task 1 red run: both files exit 1 on "Cannot find module"; the verify loop printed no UNEXPECTED-GREEN line.
- `node tests/test-415-sentinel-block.cjs`: 26 passed, 0 failed, exit 0.
- `node tests/test-415-room-seal.cjs`: 19 passed, 0 failed, exit 0.
- Task 3 verify line printed template-ok; `wc -l < templates/room-hub/CLAUDE.md.tmpl` = 2; `ls templates/room-skeleton/ | grep -c "AGENTS\|ONTOLOGY\|CLAUDE"` = 0.
- `grep -c "require(" lib/core/sentinel-block.cjs` = 0.
- No en dash, em dash or spaced double hyphen in the five files.
- `bash tests/run-all-415.sh`: exit 0, PASSED=8 FAILED=0 SKIPPED=0 KNOWN=2 (test-131 and test-365 N12, signatures matched).
- `node scripts/build-connector-registry.cjs --check`: exit 0. The pre-commit render-coverage hook printed OK on both feat commits.

## Next Phase Readiness

- 415-04 (scaffold rule) and 415-05 (renderer) can import the pairs and readMeta from sentinel-block.cjs.
- 415-06 (writer) must catch code sentinel_unbalanced and report, never rewrite the file.
- 415-07 wires room-seal.cjs into the two old copies.

## Self-Check: PASSED

STATUS: DONE
CHANGED: b65248533 (tests/test-415-sentinel-block.cjs, tests/test-415-room-seal.cjs); 750d6c96f (lib/core/sentinel-block.cjs, tests/test-415-sentinel-block.cjs); df06c8500 (lib/core/room-seal.cjs, templates/room-hub/CLAUDE.md.tmpl)
VERIFIED: sentinel-block test exit 0 (26/26); room-seal test exit 0 (19/19); template-ok, 2 lines; run-all-415.sh exit 0 (PASSED=8, KNOWN=2); build-connector-registry --check exit 0; dash scan empty.
UNVERIFIED: node scripts/doctor.cjs --acceptance was not run (no surface, no doctor module and no registry change in this plan). No real room or real registry was read.
RISKS: The basename slug rule is a GUESS: a room whose folder name differs from its registry key is matched by basename only when no slug is passed. A body that ends in a lone CR loses that CR on read.
NEXT: Run plan 415-03.
