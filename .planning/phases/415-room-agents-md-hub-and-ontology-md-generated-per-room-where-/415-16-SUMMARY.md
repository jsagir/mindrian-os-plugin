---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 16
subsystem: navigation-and-lexicon
tags: [concept, room-terms, part-8, part-9, lexicon]

requires:
  - phase: 415-15
    provides: "navigation export pattern for 415 modules"
provides:
  - "lib/core/navigation/typed-concept.cjs writeConceptNode, CONCEPT_KINDS, CONCEPT_FROM, CONCEPT_NODE_ID (re-exported by navigation.cjs)"
  - "typed-entity.cjs: add-only concept growth hook after each entity write"
  - "Part 8 lexicon: concept name and aliases as room_term"
  - "corpus-adapter deriveDomain ignores PART_OF broader_term"
affects: [415-17, 415-18]

tech-stack:
  added: []
  patterns:
    - "A hook that must never fail its host write calls a sibling through the module object inside try and catch (stubbable in tests)"

key-files:
  created:
    - lib/core/navigation/typed-concept.cjs
    - tests/test-415-concept-terms.cjs
  modified:
    - lib/core/navigation/typed-entity.cjs
    - lib/core/navigation.cjs
    - lib/core/part8-room-lexicon.cjs
    - lib/core/unknowns/corpus-adapter.cjs
    - tests/test-415-room-hub-render.cjs
    - tests/test-218-entity-writer.cjs

key-decisions:
  - "415-16: concept writes are idempotent by name; an existing concept is never overwritten (existed true)"
  - "415-16: writeEntityNode keeps its return shape (no concept key) so its diff stays add-only"
  - "415-16: no concept for a person entity, a team/ source or a name equal to a person node's name"

requirements-completed: [ROOMHUB-22]

duration: 35min
completed: 2026-12-16
---

# Phase 415 Plan 16: Concept Records Summary

**Room terms now have a home: framework runs grow proposed concept records (one per company, technology or market entity, never for a person), written through insertNode and writeEdge, recorded by the Part 8 lexicon as room terms, kept out of the corpus domain read, and shown in ONTOLOGY.md section 2.**

## Performance

- Duration: about 35 min
- Tasks: 2 of 2
- Files: 2 created, 6 modified

## Accomplishments

- `writeConceptNode(db, {name, aliases, means, kind, from, homeSectionId, broaderConceptId, sourcedFrom})`: validates name (1 to 80), aliases (up to 10, each up to 80), means (up to 300), kind (CONCEPT_KINDS), from (CONCEPT_FROM) before any write. Id `concept:` plus the slug. Type concept, created_by system, epistemic_type observation, review_status proposed (column default), source_path `concept:<from>`. Edges only to existing nodes: MAPS_TO_SECTION {relation:'home'}, PART_OF {relation:'broader_term'}, SOURCED_FROM {relation:'sourced_from'}. An existing id returns `{ok:true, existed:true}` and writes nothing.
- Entity hook (`_growConcept`, add-only, 44 lines, 0 deleted): after the entity insert; skips a person type, a `team/` source and a name equal to a person node's name (case-insensitive); kind from KIND_FOR_ENTITY (company actor-role, technology thing, market other); home section is the Section node named by the first folder of the source path when it exists; SOURCED_FROM the entity node. Wrapped in try and catch.
- Lexicon: `concept: 'room_term'` in NAME_TYPES and one line that pushes each alias as room_term (2 lines added).
- corpus-adapter: deriveDomain skips PART_OF rows whose relation is broader_term (COALESCE guard so a PART_OF with no relation still counts).

## Task Commits

1. Task 1 RED: `370ef4a0b` test(415-16): red legs for concept records, the entity growth hook and the lexicon
2. Task 2 GREEN: `dce77c1a8` feat(415-16): concept records grown from framework runs, guarded by the lexicon

## Verification

- test-415-concept-terms: 10 passed, 0 failed (N0 to N9).
- test-415-room-hub-render: 26 passed, 0 failed (P13 new).
- test-218-entity-writer, test-218-low-trust-exclusion, test-219-banking, part8-egress-guard-hook.test, test-415-bias-kind, test-3692-lexicon-generic-entries, test-396-session-owned-lexicon, test-400-3-lexicon-cache: all exit 0.
- run-all-415: PASSED 17, FAILED 0, KNOWN 2.
- `git diff HEAD~1 HEAD --numstat` on typed-entity.cjs, part8-room-lexicon.cjs, navigation.cjs: 44/0, 2/0, 10/0. No term tool file. No INSERT or UPDATE in typed-concept.cjs. No en or em dash added.

## Deviations from Plan

**1. [Rule 3 - Blocking] tests/test-218-entity-writer.cjs edge count.** The leg counted every edge in room.db and expected 2. The hook adds one SOURCED_FROM edge (concept to entity). The count now reads only the edges whose source is the entity. Committed in dce77c1a8.

**2. [Choice recorded] No `concept` key on the writeEntityNode result.** No test pins the shape, but keeping the original return line makes the typed-entity diff add-only (the acceptance criterion). The concept id is `CONCEPT_NODE_ID(name)`.

**3. [Correctness] Epistemic type lives in properties.** The nodes table has no epistemic_type column; insertNode merges it into properties. N1 reads it there.

## Deferred Issues

- tests/test-unknowns-corpus-adapter.cjs and tests/test-unknowns-proxy-oracle.cjs fail in their fixture setup with `evidence_claim_non_promotable` (the Phase 181 guard). Same failure at 55ecd8112, before any change of this session. Recorded in deferred-items.md. The 415-16 filter is proven by N8 instead.

## Known Stubs

None.

## Threat Flags

None. T-415-57 (N5, N6), T-415-58 (N7), T-415-59 (N3), T-415-60 (N8), T-415-61 (N9).

## Self-Check: PASSED

- FOUND: lib/core/navigation/typed-concept.cjs, tests/test-415-concept-terms.cjs
- FOUND: 370ef4a0b, dce77c1a8

STATUS: DONE
CHANGED: typed-concept.cjs (new), typed-entity.cjs, navigation.cjs, part8-room-lexicon.cjs, corpus-adapter.cjs, 3 tests; commits 370ef4a0b, dce77c1a8
VERIFIED: concept-terms 10/0, hub-render 26/0, entity and lexicon reruns exit 0, run-all-415 17/0/2 known
UNVERIFIED: test-unknowns-corpus-adapter and test-unknowns-proxy-oracle (pre-existing fixture failure)
RISKS: an entity name that only partly matches a person name still becomes a proposed term (the hub render filters person-name words)
NEXT: execute 415-17 (term_batch card)
