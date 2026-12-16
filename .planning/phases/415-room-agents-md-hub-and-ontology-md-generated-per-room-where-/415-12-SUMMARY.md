---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 12
subsystem: navigation-and-canon
tags: [bias, truth-claim, part-8, part-9, canon, lexicon]

requires:
  - phase: 415-09
    provides: "Wave A complete"
  - phase: 415-11
    provides: "route-to-hub lines"
provides:
  - "lib/core/navigation/typed-bias.cjs writeBiasNode, BIAS_SOURCES, BIAS_NODE_ID (re-exported by lib/core/navigation.cjs)"
  - "TRUTH_CLAIM_TYPES gains bias"
  - "Canon Appendix D entry 51 (DRAFT), Part 9 sentence, v1.33; CANON-PHASE-MAP v1.33 row and Part 9 Phase 415 row"
  - "Part 8 lexicon: bias name as room_term, bias text as claim"
affects: [415-13, 415-14]

tech-stack:
  added: []
  patterns:
    - "A frozen-set move lands in one commit with its canon entry and floor test"

key-files:
  created:
    - lib/core/navigation/typed-bias.cjs
    - tests/test-415-bias-truth-claim-floor.cjs
    - tests/test-415-bias-kind.cjs
  modified:
    - lib/core/navigation.cjs
    - lib/core/navigation/transitions.cjs
    - lib/core/part8-room-lexicon.cjs
    - docs/MINDRIAN-CANON.md
    - docs/CANON-PHASE-MAP.md

key-decisions:
  - "415-12: bias joins TRUTH_CLAIM_TYPES (canon entry 51 DRAFT, v1.33); only a human confirms a bias"
  - "415-12: writeBiasNode refuses a CONCERNS target that is not claim, CausalClaim or decision before any write; duplicate targets collapse"
  - "415-12: a bias becomes a governance candidate (findGovernanceCandidates spreads TRUTH_CLAIM_TYPES); CANDIDATE_KINDS stays unchanged, so confirm goes through the 415-14 card"

requirements-completed: [ROOMHUB-18]

duration: 25min
completed: 2026-12-16
---

# Phase 415 Plan 12: Bias Node Kind Summary

**The room can hold proposed biases (one bias node plus CONCERNS may_distort edges, written through insertNode and writeEdge only); bias is a truth-claim type under canon entry 51, so only a human confirms it, and the Part 8 lexicon guards the bias name and text.**

## Performance

- Duration: about 25 min
- Tasks: 2 of 2
- Files: 3 created, 5 modified

## Accomplishments

- `writeBiasNode(db, params)`: validates name (1 to 120), text (one line, up to 300), warning_sign (up to 200), source (BIAS_SOURCES), concerns (1 to 10 nodes of type claim, CausalClaim or decision) before any write. Node id `bias:` plus 16 hex of sha256 of the lowercased trimmed name. Node: type bias, created_by larry, epistemic_type interpretation, review_status proposed (column default). Edges: CONCERNS {relation:'may_distort'} per target; SOURCED_FROM {relation:'sourced_from'} when sourced_from names an existing node (reply key `sourced_from_written`). Never throws on caller input.
- `TRUTH_CLAIM_TYPES` gains `bias` (additive; all prior members stay; still a frozen Set).
- Canon Appendix D entry 51 (DRAFT pending Canon Custodian signature; owner rulings 6, 7 and 8; bias a truth claim; concept a room term record confirmed only by a human gate answer; lexicon kinds; entry-31 release sentence). Part 9 truth-claim list gains one sentence naming SyntheticExpert (entry 24) and bias (entry 51). Header and footer 1.32 -> 1.33.
- Lexicon: `NAME_TYPES.bias = 'room_term'`; `_readDbEntries` pushes `props.text` as claim for a bias row.

## R-m6 governance record

- `lib/core/navigation/governance.cjs` findGovernanceCandidates spreads `TRUTH_CLAIM_TYPES` live, so a proposed bias with no decided edge is now a governance candidate. This is consistent with "proposed until the owner confirms" (PROVEN by code read, lines 48 to 60).
- `lib/core/memory/governance-candidate.cjs` CANDIDATE_KINDS stays `{claim, assumption, opportunity, decision}` (unchanged). A bias is confirmed only through the 415-14 card. test-189-governance-candidates and test-189-f8-governance-gate pass.

## Task Commits

1. Task 1 RED: `b6767a901` test(415-12): red legs for the bias truth-claim floor, canon entry 51 and the bias writer
2. Task 2 GREEN: `911acd0b5` feat(415-12): bias node kind as a truth claim with canon entry 51 and the lexicon branch (transitions.cjs, MINDRIAN-CANON.md and CANON-PHASE-MAP.md in the same commit)

## Verification

- tests/test-415-bias-truth-claim-floor.cjs: 17 passed, 0 failed.
- tests/test-415-bias-kind.cjs: K0 to K6, 8 passed, 0 failed.
- test-365-transitions, test-348-agent-supersede-refused, test-synthetic-expert-nodetype-floor, test-evidenceclaim-nonpromotable-floor, test-189-governance-candidates, test-189-f8-governance-gate, test-canon-entry-50-edge-vocab-floor: all exit 0.
- Other TRUTH_CLAIM_TYPES readers: test-365-ladder-fence, test-bono-verdict, test-synthetic-expert-writer, test-355-gate-opportunity-promotion: all exit 0.
- Lexicon suites: test-3692-lexicon-generic-entries, test-396-session-owned-lexicon, test-400-3-lexicon-cache: all exit 0.
- Canon floors 31, 36, 38, 39, 40, 41, 50: exit 0. Entry 42 floor, canon-crossref-completeness and 143.2 doctrine-presence fail with their pre-existing signatures (deferred-items.md).
- run-all-415: PASSED=15 FAILED=0 KNOWN=2.
- check-substrate exit 0; build-connector-registry --check exit 0.

## Deviations from Plan

**1. [Acceptance criterion wording] transitions.cjs numstat shows 1 deleted line.** The criterion asks for 0 deleted lines in transitions.cjs and the lexicon. The `TRUTH_CLAIM_TYPES` literal is one line, so adding a member changes that line (numstat 6 added, 1 deleted). No member was removed; F1 proves every prior member. The lexicon diff is 2 added, 0 deleted.

**2. [Rule 2 - Correctness] Extra refusal legs.** K2 also covers a missing target node, an empty concerns array, a 201-character warning_sign, a 121-character name and null params. K1b covers the SOURCED_FROM edge. K0 covers the three exports.

**3. [Rule 2 - Correctness] Duplicate concerns ids collapse** to one edge each, so `edges_written` counts distinct targets.

## Known Stubs

None.

## Deferred Issues

None new. Pre-existing failures stay in deferred-items.md.

## Threat Flags

None. T-415-41 to T-415-44 are mitigated by F2, K4, K2, K5, K6 and the single commit.

## Self-Check: PASSED

- FOUND: lib/core/navigation/typed-bias.cjs, tests/test-415-bias-truth-claim-floor.cjs, tests/test-415-bias-kind.cjs
- FOUND: b6767a901, 911acd0b5

STATUS: DONE
CHANGED: lib/core/navigation/typed-bias.cjs, lib/core/navigation.cjs, lib/core/navigation/transitions.cjs, lib/core/part8-room-lexicon.cjs, docs/MINDRIAN-CANON.md, docs/CANON-PHASE-MAP.md, two tests; commits b6767a901, 911acd0b5
VERIFIED: the floor and kind tests, the truth-claim and governance reruns, run-all-415 15/0/2 known, registry --check exit 0
UNVERIFIED: the bias_propose tool and the human card (415-13, 415-14)
RISKS: entry 51 is DRAFT until the Canon Custodian signs it
NEXT: execute 415-13 (bias_propose tool)
