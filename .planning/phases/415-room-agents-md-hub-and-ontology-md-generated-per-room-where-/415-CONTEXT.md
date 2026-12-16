---
phase: 415
created: 2026-12-16
canon_parts: [8, 9, 11, 12]
method: GSD with EGM (elephant design and goldfish review before /gsd-plan-phase)
---
# Phase 415 Context: room AGENTS.md hub and ONTOLOGY.md

## Goal

Every room carries two generated files that teach any agent how to work in this room:
- AGENTS.md answers "where do I look for this question?": room identity, a question-type routing table, the job table (job to nest), owner routing. Generated block under 3 KiB.
- ONTOLOGY.md answers "what does this word or record kind mean?": kinds of knowledge, room terms, relations the room records, jobs to nests, owner notes.

larry-extended loads the AGENTS.md hub first (full once on room open, then a short fingerprint until it changes) and opens ONTOLOGY.md when a question needs it.

## Owner rulings (locked; reviewers may say a design fails one, never that it is wrong)

1. Core room file: every room gets AGENTS.md as a core file (owner 2026-12-16, "as a core").
2. Hyper-relevant to the owner: routing comes from the room's own records (jobs, nests, kinds present), owner first.
3. Hand notes live inside AGENTS.md (and ONTOLOGY.md) between sentinels; the generator never touches them.
4. Backfill: an existing room gets the files the next time it opens.
5. Existing hand-written text (motj-ecosystem, mindrianOS) is wrapped into the hand block, never deleted.
6. Claims, facts, assumptions, biases, JTBD jobs and decisions are first-class kinds in the ontology (owner: "critical").
7. Biases: the room records its own biases as a room kind, linked to the claims and decisions they may distort, proposed until the owner confirms on a card. The room also records assumptions to be changed: an assumption marked for challenge or revision stays visible with its own state, linked to what rests on it, until the owner confirms its replacement or keeps it.
8. Terms: proposed as concept records; one batch confirmation card per session.
9. Edge types: declare EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO and REVERSE_SALIENT in ALLOWED_EDGE_TYPES (lib/core/navigation/edges.cjs, 44 types on 2026-12-16), with tests, so writes and the existing readers agree. This lands first: today nothing can write these links, so readers that look for them always find none.

## Design constraints carried from research

- Deterministic renderer from room records; no model writes the generated block (research found model-written context files lower agent results).
- Presence only for room knowledge in the generated block: no counts, no claim text, no personal names.
- Claude Code reads AGENTS.md through a per-room CLAUDE.md that holds `@AGENTS.md` (the fleet ~/MindrianRooms/CLAUDE.md sits above the rooms).
- New context_assemble leg `hub`; update larry-extended (line ~90), framework-runner and context-engine references.
- Part 8: nothing from these files goes to Theo. Part 9: writes go through navigation.cjs and node-insert only. Part 11: any new surface is born wired or excluded.
- Rejected: seeding terms from the Part 8 lexicon cache (it holds claim texts and file names, 0 terms in the sample room).

## Sources (read these, not the conversation)

- ~/MindrianOS/research/2026-12-16-room-agents-md/REPORT.md (section 7 sketch, section 9 decisions)
- ~/MindrianOS/research/2026-12-16-room-agents-md/DESIGN-v2-hyper-relevant.md
- ~/MindrianOS/research/2026-12-16-room-agents-md/DESIGN-v3-hub-and-ontology.md (sections 3, 4, 5, 8, 9)
- .planning/todos/pending/2026-12-16-room-agents-md-core.md
- Readers of the missing edge types: lib/research-planner/perspectives/eureka-recall.cjs, lib/core/navigation/source-ledger.cjs, verification.cjs, neighborhood.cjs, insights.cjs

## Open risks for the elephant step

- The room has no bias store yet; held_by and contested_by exist only Theo-side.
- Edge declaration may change readers that today return empty; their tests must be checked.
- Room open backfill must not write into a sealed room without its guard.

## Next

EGM design (elephant RESEARCH and DESIGN, goldfish review), then /gsd-plan-phase 415. Plan 1 = the five edge types with tests.

## Owner rulings added 2026-12-16 (design section 9 items)

10. Verification floor: keep the D-03 ruling. Corrected premise (design and readiness reviews M1/M2, verification.cjs:414-424): after the edge types land, an ASSUMES or DEPENDS_ON edge counts toward the floor only when its target carries url and retrieved_at (a sourced node); an edge to a bare assumption leaves the claim at standing none. The assumption stays visible as unchecked.
11. mindrianOS room: add one `@AGENTS.md` line at the top of its CLAUDE.md and keep every other byte.
12. Sealed rooms: never write AGENTS.md or ONTOLOGY.md into a sealed room, even when bound to it; fail closed.
