---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 14
subsystem: gate-and-room-hub
tags: [bias, gate, part-3, part-9, room-hub]

requires:
  - phase: 415-13
    provides: "bias_propose tool"
provides:
  - "gate.cjs _promoteCardSubject: add-only bias branch (approve on a kind general card confirms a proposed bias through navigation.confirmNode with resolveByUser)"
  - "room-hub.cjs: the AGENTS.md bias row gains the graph_query pointer when the room holds a bias; HUB_GENERATOR_VERSION 2"
affects: [415-15, 415-17, 415-18]

tech-stack:
  added: []
  patterns:
    - "A row that depends on room presence is swapped after the template fill, so the template text stays one source"

key-files:
  created: []
  modified:
    - lib/mcp/tools/gate.cjs
    - lib/core/room-hub.cjs
    - tests/test-415-bias-kind.cjs
    - tests/test-415-room-hub-render.cjs
    - tests/test-415-context-hub-leg.cjs

key-decisions:
  - "415-14: a bias is confirmed only by an approve on a kind general gate card; reject and defer leave it proposed"
  - "415-14: the pointer row keeps the 415-05 route words 'ONTOLOGY.md kinds, Bias' and adds 'graph_query on the bias nodes'"

requirements-completed: [ROOMHUB-20]

duration: 30min
completed: 2026-12-16
---

# Phase 415 Plan 14: Bias Confirm on a Card Summary

**The owner confirms a room bias with an approve on a kind general gate_render card whose subject is the bias (navigation.confirmNode, human byUser), and the AGENTS.md bias row points agents to graph_query on the bias nodes once the room holds one.**

## Performance

- Duration: about 30 min
- Tasks: 2 of 2
- Files: 5 modified

## Accomplishments

- gate.cjs: one add-only block in `_promoteCardSubject`, directly before the claim and opportunity type check. A proposed bias is confirmed with `navigation.confirmNode(db, id, navigation.resolveByUser(roomDir), confirmReason('gate_answer approve (bias subject)', answeredVia))`. Any other bias status replies `subject_not_proposed`. No floor check (the floor is claim-only). 28 lines added, 0 deleted.
- room-hub.cjs: `BIAS_ROW_NEUTRAL` and `BIAS_ROW_POINTER`. When `kinds.bias` is yes, renderAgentsMd swaps the neutral row for the pointer row. `HUB_GENERATOR_VERSION` 1 -> 2.

## Gate checks before and after

| Check | Before (HEAD d2d706b19) | After (f91cd7067) |
|-------|-------------------------|-------------------|
| test-400-domain-gate G8 (0 deleted gate.cjs lines since c1e496ae8) | pass, 11/0 | pass, 11/0 |
| test-365-never-do-gate N12 registration and description checks | pass | pass |
| test-365-never-do-gate N12 byte identity to GATE_BASE | FAIL (known, re-pinned by 415-18) | FAIL (same, only failure) |
| test-365-never-do-gate totals | PASS 74 FAIL 1 | PASS 74 FAIL 1 |
| `git diff --numstat c1e496ae8 -- lib/mcp/tools/gate.cjs` | - | 638 added, 0 deleted |

## R2-m9 drift (recorded, accepted)

The pinned gate_render `subject_node_id` description still says "whose subject is a proposed claim node". It stays pinned to GATE_BASE (no description or schema change in this plan). The reply names the bias id in `reasoning_node.subject_node_id` with `subject_confirmed` true. T-415-51 is accepted.

## Task Commits

1. Task 1 RED: `d2d706b19` test(415-14): red legs for bias confirm on a card and the AGENTS.md bias pointer
2. Task 2 GREEN: `f91cd7067` feat(415-14): owner confirms a room bias on a general card; AGENTS.md points to the bias nodes

## Verification

- test-415-bias-kind: 17 passed, 0 failed (G1 to G3 new).
- test-415-room-hub-render: 25 passed, 0 failed (P12 new).
- test-415-context-hub-leg: 45 passed, 0 failed (L13 new).
- test-400-domain-gate: 11 legs passed. test-355-gate-opportunity-promotion: PASS 39 FAIL 0. test-354-gate-subject-promotion: 27 passed, 0 failed.
- run-all-415: PASSED 15, FAILED 0, KNOWN 2 (test-131-substrate, test-365-never-do-gate N12 byte check).
- No en or em dash in room-hub.cjs or in the added gate.cjs lines.

## Deviations from Plan

**1. [Consistency] Pointer row words.** The plan text gives "ONTOLOGY.md section 1, kind Bias". The 415-05 neutral row in templates/room-hub/AGENTS.md.tmpl says "ONTOLOGY.md kinds, Bias", and the design says the neutral row "gains" the pointer. The pointer row is `| What may bias this room's reasoning? | graph_query on the bias nodes; ONTOLOGY.md kinds, Bias | ONTOLOGY.md kinds, Bias |`. P12 and L13 check the pointer words. The template file is unchanged (it is not in files_modified); the swap runs in renderAgentsMd.

**2. [Test harness] The G2 card carries a defer option.** gate_answer refuses a chosen id that is not a card option, so the G legs draw approve, reject and defer options.

## Known Stubs

None.

## Threat Flags

None. T-415-49 (G1, G2; the branch runs only in the approve path), T-415-50 (G8 and N12 registration), T-415-51 accepted as recorded.

## Self-Check: PASSED

- FOUND: d2d706b19, f91cd7067

STATUS: DONE
CHANGED: lib/mcp/tools/gate.cjs, lib/core/room-hub.cjs, 3 tests; commits d2d706b19, f91cd7067
VERIFIED: bias-kind 17/0, hub-render 25/0, hub-leg 45/0, domain-gate G8 pass, N12 registration pass, run-all-415 15/0/2 known
UNVERIFIED: a live Desktop card answer on a bias (no live host in this lane)
RISKS: the pinned subject_node_id description names claims only (R2-m9) until a later plan re-pins GATE_BASE
NEXT: execute 415-15 (assumptions to change)
