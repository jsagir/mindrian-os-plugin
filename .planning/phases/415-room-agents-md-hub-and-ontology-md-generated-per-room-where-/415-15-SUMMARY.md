---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 15
subsystem: navigation-and-gate
tags: [assumption-change, gate, part-3, part-9, canon-entry-46]

requires:
  - phase: 415-14
    provides: "first add-only gate.cjs plan; G8 and N12 baseline"
provides:
  - "insights.cjs listChallengeEdges, findAssumptionsToChange, ASSUMPTION_CHANGE_STATES (re-exported by navigation.cjs)"
  - "lib/core/navigation/assumption-change.cjs CARD_KIND_ASSUMPTION_CHANGE, isAssumptionChangeCard, applyAssumptionChangeAnswer"
  - "gate.cjs: elicitation off for kinds assumption_change and term_batch; non-soft answer block; response key assumption_change"
  - "room-hub.cjs: kind assumption_to_change through findAssumptionsToChange"
affects: [415-17, 415-18]

tech-stack:
  added: []
  patterns:
    - "A card answer module under navigation/ requires siblings only; the cycle-prone supersession gate is required lazily"
    - "A gate answer branch that must be all-or-nothing runs outside _softStep (the commit-branch precedent)"

key-files:
  created:
    - lib/core/navigation/assumption-change.cjs
    - tests/test-415-assumption-change.cjs
  modified:
    - lib/core/navigation/insights.cjs
    - lib/core/navigation.cjs
    - lib/core/room-hub.cjs
    - lib/mcp/tools/gate.cjs
    - tests/test-415-room-hub-render.cjs

key-decisions:
  - "415-15: a challenge edge counts as resolved only when resolved_by names a gate decision node with a SOURCED_FROM edge to the assumption (design section 10)"
  - "415-15: replace follows canon entry 46 order: promote the replacement first; close or reject the old node only when the replacement is confirmed"
  - "415-15: the gate_answer reply carries the outcome under the key assumption_change"

requirements-completed: [ROOMHUB-21]

duration: 50min
completed: 2026-12-16
---

# Phase 415 Plan 15: Assumptions to Change Summary

**An assumption marked by an INVALIDATES revise or CONTRADICTS challenge edge now has a derived state (to_change, kept, replaced, replacement_pending) and the ids that rest on it; only a human approve on an assumption_change card keeps it or replaces it, in canon entry 46 order, and any fault rolls the whole answer back.**

## Performance

- Duration: about 50 min
- Tasks: 3 of 3
- Files: 2 created, 5 modified

## Accomplishments

- Reader (insights.cjs, add-only, 93 lines): `listChallengeEdges(db, id)` returns `{source, target, type, properties, open}`; `findAssumptionsToChange(db)` returns `[{id, state, rests_on_it}]` sorted by id. Assumption kind: type assumption, or claim or CausalClaim with knowledge_type assumption. json_extract calls are guarded with json_valid.
- Answer module (assumption-change.cjs): keep merges `{resolved:'kept', resolved_by}` into each open challenge edge (read, merge, write); a confirmed edge throws `challenge_edge_confirmed`. Replace promotes the replacement through the caller's `promoteClaim` (gate.cjs `_floorPromoteClaim`), then branches on the old node: confirmed (CONTRADICTS when absent, `supersedeOnGateAnswer`, SUPERSEDES when absent, merge 'replaced'), proposed (`promoteNodeStatus` proposed to rejected by `resolveByUser`, SUPERSEDES, merge 'replaced'), needs_evidence (SUPERSEDES only, replacement_pending). A replacement that is not confirmed gives replacement_held and nothing else is written. A malformed card gives not_an_assumption, no_replacement or no_choice and writes nothing. 0 raw INSERT or UPDATE lines.
- gate.cjs (add-only, 25 lines): `applied.assumptionChangeRatification` initialised to null; the elicitation-off line for assumption_change and term_batch; the non-soft block after the cause-effect block; the response key `assumption_change`.
- room-hub.cjs: the raw presence query for assumption to change is replaced by `findAssumptionsToChange` (yes when any state is to_change or replacement_pending; unknown on a read error). HUB_GENERATOR_VERSION unchanged.

## Gate checks before and after

| Check | Before (04f56ef38) | After (541cd9f0e) |
|-------|--------------------|-------------------|
| test-400-domain-gate G8 | pass, 11/0 | pass, 11/0 |
| test-365-never-do-gate N12 registration and description checks | pass | pass |
| test-365-never-do-gate N12 byte identity | FAIL (known) | FAIL (same, only failure) |
| test-365-never-do-gate totals | PASS 74 FAIL 1 | PASS 74 FAIL 1 |
| `git diff --numstat c1e496ae8 -- lib/mcp/tools/gate.cjs` | 638 added, 0 deleted | 663 added, 0 deleted |

## Residual risk (recorded, not closed)

Design section 10: a graph_write that copies a real decision id from an earlier gate answer on the same assumption into resolved_by passes the reader check. T-415-52 records it as accepted.

## Task Commits

1. Task 1 RED: `a879b9969` test(415-15): red legs for assumption-to-change marks, states and the keep or replace answer
2. Task 2: `04f56ef38` feat(415-15): assumption-to-change reader and the keep or replace answer module
3. Task 3: `541cd9f0e` feat(415-15): assumption_change card answer branch and elicitation off for answer-bound kinds

## Verification

- test-415-assumption-change: 13 passed, 0 failed (A1 to A13).
- test-415-room-hub-render: 25 passed, 0 failed. test-navigation-insights: 14/14.
- test-400-domain-gate, test-347-chokepoint-fence, test-navigation-chokepoint-hook, test-354-gate-subject-promotion, test-355-gate-opportunity-promotion, test-415-bias-kind: all exit 0.
- build-render-coverage: regenerated; data/render-coverage-registry.json unchanged (not staged). check-render-coverage exit 0: 17 covered, 0 gap. check-shape-declaration --check exit 0.
- run-all-415: PASSED 16, FAILED 0, KNOWN 2 (test-131-substrate, test-365-never-do-gate N12 byte check).

## Deviations from Plan

**1. [Rule 1 - Correctness] test-415-room-hub-render P6 (415-05 leg) changed.** P6 expected a bare `resolved: 'kept'` to close a challenge. Under the section 10 rule of this plan that edge stays open. P6 now checks both: a bare resolved word gives yes, and a resolved_by that names a gate decision node with a SOURCED_FROM edge gives none yet. Committed with Task 2 (04f56ef38).

**2. [Interface] Reply key.** The plan names `applied.assumptionChangeRatification`; the gate_answer reply exposes it as `assumption_change` (the `cause_effect` precedent). A4, A6 to A9, A11, A13 read that key.

**3. [Scope] CausalClaim counts as an assumption kind** when its knowledge_type is assumption, the same set the hub presence query used in 415-05.

**4. [Test harness] Reject and defer pick a third option.** gate_answer refuses a reject or defer that names an approving option (verdict_chosen_mismatch), so the cards carry keep, replace and later, with approving keep and replace.

## Known Stubs

None.

## Threat Flags

None. T-415-52 (A3, residual accepted), T-415-53 (A5, A9), T-415-54 (A11), T-415-55 (A4), T-415-56 (G8 and N12).

## Self-Check: PASSED

- FOUND: lib/core/navigation/assumption-change.cjs, tests/test-415-assumption-change.cjs
- FOUND: a879b9969, 04f56ef38, 541cd9f0e

STATUS: DONE
CHANGED: assumption-change.cjs (new), insights.cjs, navigation.cjs, room-hub.cjs, gate.cjs, 2 tests; commits a879b9969, 04f56ef38, 541cd9f0e
VERIFIED: assumption-change 13/0, hub-render 25/0, G8 pass, N12 registration pass, render coverage and shape checks exit 0, run-all-415 16/0/2 known
UNVERIFIED: a live card answer on a real room (no live host in this lane)
RISKS: the resolved_by copy residual (section 10); a replace on an old node in another status (superseded, rejected) replies subject_not_open and writes nothing
NEXT: execute 415-16 (concept records)
