---
phase: quick-261212-r7t
quick_id: 261212-r7t
plan: 01
status: complete
subsystem: brain-client (Theo ask composition)
tags: [theo, recommend_chain, ordering, confidence, D-05, 392-10]
release: 2.0.0-beta.102
requires: []
provides:
  - "_composeTheoAsk keeps Theo's chain order for steps that share one rank"
  - "confidence tie-break by position inside the tie group"
affects: [lib/mcp/brain-router.cjs (reads options[0]), lib/core/rs-chain-feeder.cjs (reads options[].framework)]
key-files:
  created:
    - tests/test-261212-r7t-theo-tie-order.cjs
  modified:
    - lib/core/brain-client.cjs
    - tests/test-396-compose-envelope.cjs
    - CHANGELOG.md
key-decisions:
  - "Equal ranks keep the chain index (Theo's order). Degree is not compared between ranked steps, because Theo breaks a rank tie by stored PageRank, which the plugin does not receive."
  - "Unranked steps keep the old rule: last, degree descending, then chain index."
  - "_blendConfidence keeps its math. The composer passes standing = size - position and top = size, so the tie-break is 0.04 * position / size."
commits:
  - d4b39efd6 test (RED)
  - ea85a6737 fix (GREEN)
completed: 2026-12-12
---

# Quick 261212-r7t: framework recommendations keep Theo's order when ranks tie

One-liner: `_composeTheoAsk` sorts equal-rank Theo steps by chain index instead of degree, and the confidence tie-break reads the position inside the tie group, so the output order and the confidence series both follow Theo.

## Root cause

Theo `recommend_chain` orders steps by `r.rank, f.theo_pagerank IS NULL, f.theo_pagerank DESC, degree DESC, f.name`
(`/home/jsagi/Theo/src/mcp/content/recommend-chain.ts`, `RECOMMEND_CHAIN_RANKING`, line 377; read only).
The plugin does not receive `theo_pagerank`. The 392-10 (D-05) sort in `_composeTheoAsk` used rank, then degree descending, then chain index.
When ranks tied, the local degree key replaced Theo's PageRank key and overrode Theo's order.
The confidence blend used degree as the tie-break too, so the confidence followed degree and not Theo.

## Three-row example (fixture, offline)

| Theo position | Framework | rank | degree |
|---|---|---|---|
| 1 | MECE | 1 | 105 |
| 2 | The Pyramid Principle | 1 | 101 |
| 3 | Root Cause Analysis | 1 | 154 |

- Before (d4b39efd6, RED run): Root Cause Analysis, MECE, The Pyramid Principle.
- After (ea85a6737): MECE, The Pyramid Principle, Root Cause Analysis. Confidence 0.9, 0.89, 0.87.

## Changes

- `lib/core/brain-client.cjs`: the sort, the `rankCount` map (now also records the position inside each tie group), the call to `_blendConfidence`, the ORDER and CONFIDENCE comments, the `_composeTheoAsk` doc block and the `_blendConfidence` doc and parameter name (`degree` renamed `standing`). The unused `top` (maximum degree) variable is removed. `theo_rank` is unchanged (the rank, else the 1-based chain index). No other position field exists.
- `tests/test-261212-r7t-theo-tie-order.cjs` (new): R7T-1 the live three-row example; R7T-2 a rank-2 tie group after a rank-1 step plus 2 unranked steps.
- `CHANGELOG.md`: one line under `### Fixed` of the beta.102 Unreleased section.

## Changed assertions (old and new expectation)

All in `tests/test-396-compose-envelope.cjs` Arm 6 (fixture: Beta Low rank 2 degree 100 at index 0, No Rank degree 900, Beta High rank 2 degree 400 at index 2, Alpha rank 1).

| Assertion | Old expectation | New expectation |
|---|---|---|
| option order | Alpha, Beta High, Beta Low, No Rank | Alpha, Beta Low, Beta High, No Rank |
| `c[1]` | `expectedBlend(2, 400, 900, true)` (Beta High, 0.78) | `expectedBlend(2, 2, 2, true)` and `0.8` (Beta Low, position 0) |
| `c[2]` | `expectedBlend(2, 100, 900, true)` (Beta Low, 0.76) | `expectedBlend(2, 1, 2, true)` and `0.78` (Beta High, position 1) |
| `c[1] > c[2]` message | "the higher degree wins the tie" | "the earlier step in Theo order wins the tie, whatever its degree" |
| test title | "equal ranks break by degree within 0.04" | "equal ranks keep Theo chain order within 0.04" |

Unchanged in Arm 6: `theo_rank` [1, 2, 2, 2], `c[0] === 0.9`, `c[1] - c[2] <= 0.04`, `c[3] === 0.5`, non-increasing.
The file header comment (Order and Blend lines) was updated to the new rule. Arm 7 (`_blendConfidence` pure formula) is unchanged and passes: the math is the same.

## Consumer search (old rule repeated?)

| Place | Finding | Action |
|---|---|---|
| `lib/core/feyminto/*` | No `degree` reference. `theo-face.cjs:136` sorts route steps by `step` ascending (Theo's order). | None; correct. |
| `lib/mcp/tools/sensors.cjs` | No `degree` reference. | None. |
| `lib/core/chain-recommender*.cjs` | Does not exist. `lib/brain/chain-recommender.cjs:281-341` breaks a local label-priority tie by `edge_degree` from the local curation index. It does not re-sort Theo's chain; `chainOfferForReach` keeps the reply array. | None; not the same defect. |
| `lib/mcp/brain-router.cjs` | Reads `options[0].confidence` and `options[].framework`. No sort. | None; it now reads the first step in Theo's order. |
| `lib/core/rs-chain-feeder.cjs` | Reads `next_gate.options[].framework`. No sort. | None. |
| `docs/THEO-CONSUMPTION.md` | No sentence describes the order (lines 17 and 67 list the keys read). | None. |

## Verification

See the Self-Check section below for the suite counts.

## Deviations from Plan

None. The plan named the fix; the parameter rename `degree` to `standing` in `_blendConfidence` is a doc-level clarification with the same math.

## Known Stubs

None.

## Self-Check: PASSED

Logs: `/tmp/claude-1000/s/295605194505/scratchpad/r7t/`.

| Command | Before (HEAD d4b39efd6, before the edit) | After (ea85a6737) |
|---|---|---|
| `node tests/test-261212-r7t-theo-tie-order.cjs` | exit 1, 0 pass 2 fail (RED) | exit 0, 2 pass 0 fail |
| `node tests/test-396-compose-envelope.cjs` | exit 0 | exit 0, 8 pass 0 fail (Arm 6 re-pinned) |
| `node tests/test-339-theo-ask-compose.cjs` | exit 1, 10 pass 2 fail (Arm 2, Arm 3a) | exit 1, 10 pass 2 fail; output identical except duration_ms (diff empty). Pre-existing, not ordering. |
| `node tests/test-407-theo-sync.cjs` | exit 0 | exit 0 |
| `node tests/test-354-theo-journey.cjs` | exit 0, 15/0 | exit 0, 15/0 |
| `node tests/test-396-loop-l3-recombine.cjs` | exit 0 | exit 0 |
| `node tests/test-396-acceptance-jev.cjs` | exit 0 | exit 0 |
| `tests/test-339-theo-ask-e2e-live.cjs` | not run (live Theo network call) | not run |
| `bash tests/run-all-408.sh` | | PASSED=57 FAILED=0 SKIPPED=0 KNOWN=5 |
| `bash tests/run-all-407.sh` | | PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4 |
| `bash tests/run-all-261211-n4v.sh` | | PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1 |
| `node tests/test-369-writer-inventory.cjs` | | PASS=31 FAIL=0 |
| `node tests/test-407-freeze-pin.cjs` | | all passed |

Commits found: d4b39efd6, ea85a6737. Files found: the new test, the PLAN, this SUMMARY.
