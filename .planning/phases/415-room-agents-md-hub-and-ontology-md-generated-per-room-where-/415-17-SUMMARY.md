---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 17
subsystem: gate-and-navigation
tags: [term-batch, concept, gate, part-3, part-9, part-11]

requires:
  - phase: 415-16
    provides: "writeConceptNode, proposed concept records"
provides:
  - "lib/core/navigation/term-batch.cjs CARD_KIND_TERM_BATCH, TERM_BATCH_MAX, buildTermBatchOptions, applyTermBatchAnswer (re-exported by navigation.cjs)"
  - "gate-render.cjs termBatchDrawn, markTermBatchDrawn, _resetTermBatchForTest (_termBatchSessions)"
  - "gate.cjs: term_batch render branch, post-mint mark, non-soft answer block, response key term_batch"
affects: [415-18]

tech-stack:
  added: []
  patterns:
    - "A server-authored card kind: the caller repeats the server's option ids in order; the server writes labels and approving ids"

key-files:
  created:
    - lib/core/navigation/term-batch.cjs
    - tests/test-415-term-batch-card.cjs
  modified:
    - lib/core/navigation.cjs
    - lib/mcp/gate-render.cjs
    - lib/mcp/tools/gate.cjs
    - tests/test-415-context-hub-leg.cjs
    - tests/test-415-assumption-change.cjs

key-decisions:
  - "415-17: one term_batch card per session, marked only after a successful mint"
  - "415-17: the card offers the 3 oldest proposed concepts not replaced by another term, plus none"
  - "415-17: GATE_BASE re-pin target for 415-18 is 4b5cddd3c195401c780ebe190c1a902d2c564272"

requirements-completed: [ROOMHUB-23]

duration: 45min
completed: 2026-12-17
---

# Phase 415 Plan 17: Term Batch Card Summary

**The owner confirms room terms on one server-authored term_batch card per session (3 oldest proposed terms plus none, multi-select); an agent can ask for the card but cannot write its options, and only the chosen terms become confirmed with the human byUser.**

## Performance

- Duration: about 45 min
- Tasks: 3 of 3
- Files: 2 created, 5 modified

## Accomplishments

- term-batch.cjs: `buildTermBatchOptions(db)` reads proposed concepts with no inbound SUPERSEDES, ordered by created_at then id, at most 3, then `{id:'none', label:'None of these'}`; `approving` holds the concept ids; `more` is true when more wait. `applyTermBatchAnswer` returns null for reject or defer; on approve it confirms each chosen card option that is still a proposed concept through `confirmNode(db, id, resolveByUser(roomDir), 'gate_answer approve (term batch)')` and lists the rest as ignored; a failed confirm throws. It requires confirm-node.cjs only.
- gate-render.cjs (add-only, 24 lines): `_termBatchSessions` Set with `termBatchDrawn`, `markTermBatchDrawn`, `_resetTermBatchForTest`.
- gate.cjs (add-only, 57 lines): the render branch refuses `term_card_already_drawn`, `term_room_unreadable`, `no_proposed_terms` and `term_batch_mismatch` (with `expected_option_ids`); then it writes the server options, approving ids and select_mode multi. The session is marked after `_mintLiveGate` succeeds. The answer block runs outside `_softStep`; the reply key is `term_batch`. No `_drawDoorCard` change; no description, title or schema change.

## GATE_BASE re-pin sha (for 415-18)

`4b5cddd3c195401c780ebe190c1a902d2c564272` (feat(415-17)), the last gate.cjs commit of phase 415 (`git log -1 --format=%H -- lib/mcp/tools/gate.cjs`).

## Gate checks before and after

| Check | Before (22460067a) | After (4b5cddd3c) |
|-------|--------------------|-------------------|
| test-400-domain-gate G8 | pass, 11/0 | pass, 11/0 |
| test-365-never-do-gate N12 registration and description checks | pass | pass |
| test-365-never-do-gate N12 byte identity | FAIL (known) | FAIL (same; 415-18 re-pins) |
| test-365-never-do-gate totals | PASS 74 FAIL 1 | PASS 74 FAIL 1 |
| `git diff --numstat c1e496ae8 -- lib/mcp/tools/gate.cjs` | 663 added, 0 deleted | 720 added, 0 deleted |

## Task Commits

1. Task 1 RED: `e3a7ab588` test(415-17): red legs for the term_batch card
2. Tasks 2 and 3 GREEN: `4b5cddd3c` feat(415-17): one server-authored term_batch card per session; the owner confirms room terms

## Verification

- test-415-term-batch-card: 13 passed, 0 failed (B1 to B13).
- test-415-context-hub-leg: 51 passed, 0 failed (L14 new). test-415-room-hub-render: 26 passed, 0 failed.
- test-415-assumption-change 13/0, test-415-bias-kind 17/0, test-400-domain-gate 11/0, test-347-chokepoint-fence, test-354-gate-subject-promotion, test-355-gate-opportunity-promotion: all exit 0.
- build-render-coverage: regenerated; data/render-coverage-registry.json unchanged (not staged). check-render-coverage exit 0. build-connector-registry --check exit 0.
- run-all-415: PASSED 18, FAILED 0, KNOWN 2 (test-131-substrate, test-365-never-do-gate N12 byte check).

## Deviations from Plan

**1. [Recorded behavior] B10.** gate_answer drops a chosen id that is not a card option (`validateChosenAgainstCard` keeps the valid ids) and refuses `chosen_not_in_card_options` only when no chosen id is an option. B10 asserts both cases; no node outside the card is confirmed.

**2. [Rule 3 - Blocking] test-415-assumption-change A11.** A11 drew a term_batch card with made-up option ids in a room with no concepts; the new branch refuses that with `no_proposed_terms`. A11 now writes one concept and draws the card with its id. Committed in 4b5cddd3c.

**3. [Rule 2 - Correctness] Two extra refusals and one filter.** `term_room_unreadable` when no room can be read for the session; a concept with an inbound SUPERSEDES (a replaced term) is not offered.

## Known Stubs

None.

## Threat Flags

None. T-415-62 (B6, B7), T-415-63 (B9 to B11), T-415-64 (B1, B8), T-415-65 (B2), T-415-66 accepted.

## Self-Check: PASSED

- FOUND: lib/core/navigation/term-batch.cjs, tests/test-415-term-batch-card.cjs
- FOUND: e3a7ab588, 4b5cddd3c

STATUS: DONE
CHANGED: term-batch.cjs (new), navigation.cjs, gate-render.cjs, gate.cjs, 3 tests; commits e3a7ab588, 4b5cddd3c
VERIFIED: term-batch 13/0, hub-leg 51/0, hub-render 26/0, G8 pass, N12 registration pass, render coverage and registry checks exit 0, run-all-415 18/0/2 known
UNVERIFIED: a live card render on Desktop (no live host in this lane)
RISKS: the once-per-session Set is in-process; a server restart allows a second card in the same session id
NEXT: execute 415-18 (re-pin GATE_BASE to 4b5cddd3c, README, roll-up)
