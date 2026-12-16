---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 11
subsystem: prompts-and-canon
tags: [hub, agents-md, ontology-md, larry, framework-runner, canon, part-8, part-12]

requires:
  - phase: 415-10
    provides: "context_assemble hub leg and the hub input auto or full"
provides:
  - "agents/larry-extended.md hub line outside the cli-only markers; skills/larry-extended/SKILL.md regenerated"
  - "agents/framework-runner.md Step 1 item 1: AGENTS.md first, hub full"
  - "skills/context-engine/SKILL.md Session Continuity: AGENTS.md, USER.md, STATE.md"
  - "Canon Appendix B paragraph 'Room hub files (Phase 415)'; CANON-PHASE-MAP Appendix B row; templates/icm/CLAUDE.md rule 7"
  - "room_bind description says an effective bind writes the room hub files"
affects: [415-12, 415-18]

tech-stack:
  added: []
  patterns:
    - "A prompt line that must reach Desktop chat goes outside the cli-only markers; build-larry-skill --check proves the skill copy"

key-files:
  created: []
  modified:
    - agents/larry-extended.md
    - skills/larry-extended/SKILL.md
    - agents/framework-runner.md
    - skills/context-engine/SKILL.md
    - docs/MINDRIAN-CANON.md
    - docs/CANON-PHASE-MAP.md
    - templates/icm/CLAUDE.md
    - data/harness-manifest.json
    - lib/mcp/tool-router.cjs
    - tests/fixtures/384-s7-tools-list-golden.json
    - tests/fixtures/267/wire-snapshot-zod3.json
    - tests/fixtures/267/wire-snapshot-zod4.json
    - tests/test-270-tool-schema-budget.cjs
    - tests/test-374-engine-busy.cjs
    - tests/test-359-prose-budget.cjs
    - tests/test-larry-skill.cjs
    - tests/test-3696-voice-first-budget.cjs
    - tests/run-all-411.sh

key-decisions:
  - "415-11: the two Larry size caps (agent body V3 13530 B, skill 16500 B) moved to the measured sizes 13866 B and 16763 B for the exact D-m8 line (+346 B); the line cannot be shortened without losing a rule; owner confirmation pending (the 2026-12-13 owner rule raises a cap only to the measured size)"
  - "415-11: room_bind description made honest about the hub write (carried risk from 415-08), with its born-wired copies and a 415-11 budget line"
  - "415-11: data/brain-orchestration-projection.json unchanged (build-orchestration-projection --check passed)"

patterns-established:
  - "A Larry prompt line moves four pins: test-359 B5 sha, test-larry-skill ceiling, test-3696-voice-first-budget V3, and any line-number signature in run-all scripts"

requirements-completed: [ROOMHUB-17]

duration: 95min
completed: 2026-12-16
---

# Phase 415 Plan 11: route every agent to the room hub Summary

Larry (agent and generated skill), framework-runner and context-engine now read the room hub first, and the canon and the fleet ICM template name AGENTS.md and ONTOLOGY.md as the two room routers. The room_bind description now says a bind can write the hub files.

## Performance

- Duration: about 95 min (most of it suite runs and base comparisons)
- Tasks: 2 planned, plus 1 honesty fix carried from 415-08
- Files: 18 modified

## Accomplishments

- larry-extended: the D-m8 line, exact text, directly after the cli-only Room Awareness line and outside the markers (awk prints 0). The cli-only sentence is byte-unchanged.
- skills/larry-extended/SKILL.md regenerated: the line is present once (grep prints 1); build-larry-skill --check OK (16763 B).
- framework-runner Step 1: new item 1 "Read `{room_path}/AGENTS.md` first. When you call context_assemble, pass hub full."; items 2 to 6 renumbered.
- context-engine Session Continuity: AGENTS.md, USER.md, STATE.md, then the reference item.
- Canon Appendix B paragraph after the Phase 275 paragraph; the Appendix B table, Appendix D and the version are unchanged. CANON-PHASE-MAP Appendix B: a Phase 415 row, status planned.
- templates/icm/CLAUDE.md rule 7, exact text.
- room_bind description: "An effective bind also writes or refreshes the room hub files (AGENTS.md, ONTOLOGY.md and the room CLAUDE.md line) unless the room is sealed, and reports that in hub." Budget: 77 tools, 39567 desc bytes, 55110 schema bytes, 94677 total (+167 bytes, +0.18 percent against the 415-10 line).

## Task Commits

1. Task 1, prompt edits and the regenerated skill: 479f8786a `feat(415-11): Larry, framework-runner and context-engine read the room hub first`
2. Task 2, canon, phase map and template: 49a718c83 `docs(415-11): canon Appendix B names AGENTS.md and ONTOLOGY.md as the room routers`
3. Honesty fix, room_bind description: eee672802 `fix(415-11): room_bind description says an effective bind writes the room hub files`

## Verification

- build-larry-skill --check: OK (16763 B). test-larry-skill: 6 passed. test-3696-voice-first-budget: 12 passed. test-359-prose-budget: 18 passed. check-first-touch-drift: clean. build-orchestration-projection --check: OK. build-harness-manifest --check: OK. build-connector-registry --check: exit 0.
- test-3696-persona-drift: R1 method_view (known) and R2 local-file (known); the run-all-411 signature matches.
- test-143.2-doctrine-presence: D-01 fails, the same at b0cba4143 (deferred).
- test-344-single-canonical-icm-map: 6 passed. test-canon-entry-50-edge-vocab-floor: 83 passed.
- run-all-340: Passed 9, Failed 1 (GCU367-11, fails at b0cba4143). run-all-354: the ledger drift and a K2 lock flake (K2 passed 2 of 2 alone). run-all-372: PASS=19 FAIL=0. run-all-408: one FAILED, test-369-gate-mirror-shell, a flake also at b0cba4143. Final run at eee672802: run-all-411 PASSED=43 FAILED=0 KNOWN=2; run-all-415 PASSED=13 FAILED=0 KNOWN=2; run-all-372 PASS=19 FAIL=0; test-367-catchup-mcp 52 passed.
- test-267: PASS=4. test-270: 5 passed. test-374: exit 0. test-36925-rid-binding: 40 passed. hub-leg test: 42 passed.
- Born-room listing pins: 25 candidate tests that list or count a born room root were run. 3 failed (36925-brief-wiring, 36925-practical, vi3-icm-walk I8c); all 3 fail at b0cba4143, and the first 2 also at 3c806f40e (before 415). No pin moved.
- No long dashes in the added lines (git diff grep printed nothing for both commits).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Pins moved by the hub line] four Larry text pins**
- test-359 B5 LARRY_OUTSIDE_GATES sha re-based (the Decision Gates span is unchanged).
- test-larry-skill ceiling 16500 to 16763 B (measured); test-3696-voice-first-budget V3 13530 to 13866 B (measured). The plan text is exact and adds 346 B; the design did not count these two caps. The owner rule of 2026-12-13 raises a cap only to the measured size, which these values follow. Owner confirmation is pending (see NEXT).
- run-all-411 persona-drift signature: method_view line 101 to 102 (the hub line moved it down one line).
- Commit: 479f8786a

**2. [Rule 3 - Blocking] harness manifest digests** for agents/larry-extended.md and the skill, regenerated (U13 of test-408-surface and the run-all-408 check). Commit: 479f8786a

**3. [Rule 2 - Honesty] room_bind description** (carried risk from 415-08): one sentence on the hub write, born-wired copies and budget moved. Commit: eee672802

## Known Stubs

None.

## Deferred Issues

Listed in deferred-items.md under "From 415-10 and 415-11".

## Threat Flags

None. T-415-38 (no hub text in a brain_* call) and T-415-39 (confirmed only when review_status is confirmed) are in the Larry line; T-415-40 is held by build-larry-skill --check.

## Self-Check: PASSED

- FOUND commits 479f8786a, 49a718c83, eee672802
- FOUND the hub line in agents/larry-extended.md and skills/larry-extended/SKILL.md; "Room hub files (Phase 415)" in docs/MINDRIAN-CANON.md; rule 7 in templates/icm/CLAUDE.md

STATUS: DONE
CHANGED: the files above; commits 479f8786a, 49a718c83, eee672802
VERIFIED: the gates in the Verification section, results as listed
UNVERIFIED: model behaviour with the new line (no live Larry turn was run); Desktop chat load of the regenerated skill
RISKS: the two Larry size caps moved to the measured sizes against a 2026-12-13 owner cap rule; if the owner refuses, 346 B must be cut from larry-extended or the line shortened against D-m8
NEXT: owner confirms the Larry cap moves (agent body 13866 B, skill 16763 B) or names a cut; then execute 415-12
