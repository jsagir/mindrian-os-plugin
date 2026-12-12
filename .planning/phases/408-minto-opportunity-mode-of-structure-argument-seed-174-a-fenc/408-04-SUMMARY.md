---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 04
subsystem: opportunity mode reasoner agent and Theo citation
tags: [minto, opportunity-pyramid, agent, omitClaudeMd, canon-part-8, canon-part-11, canon-part-12]
requires:
  - lib/core/opportunity-pyramid.cjs AGENT_SKELETONS (plan 408-03)
provides:
  - agents/opportunity-pyramid-reasoner.md (jobs complication and mece; skeletons between agent-complication and agent-mece markers)
  - data/minto-opportunity-theo-recipe.json (authoring-time recipe citation)
  - docs/THEO-CONSUMPTION.md section "The Minto opportunity recipe"
  - tests/test-408-agent.cjs (legs G1 to G12)
affects: [408-06, 408-07, 408-08, 408-09]
tech-stack:
  added: []
  patterns: [agent JSON skeletons compared by key tree with the module skeletons]
key-files:
  created:
    - agents/opportunity-pyramid-reasoner.md
    - data/minto-opportunity-theo-recipe.json
    - tests/test-408-agent.cjs
  modified:
    - tests/helpers/omit-claudemd-list.cjs
    - tests/test-400-job-sentences.cjs
    - tests/test-400-job-sentence-lib.cjs
    - tests/test-400-review-lists.cjs
    - tests/fixtures/400/description-bytes-additions.json
    - data/connector-coverage-ledger.json
    - data/brain-orchestration-projection.json
    - data/harness-manifest.json
    - docs/THEO-CONSUMPTION.md
decisions:
  - "408-04: the Part 11 data is committed with the agent, because the pre-commit hook refuses an agent commit while the connector ledger is stale."
  - "408-04: the sidecar note and the doc section state the later hosted probe (hosted Theo serves the recipe as of 2026-12-11, build 098bae8a); read_at stays the local authoring read."
metrics:
  completed: 2026-12-11
  tasks: 3
  commits: 5
---

# Phase 408 Plan 04: the opportunity pyramid reasoner agent and the Theo recipe citation Summary

A new Read-only, omitClaudeMd, born-excluded sibling agent `opportunity-pyramid-reasoner` runs the two isolated steps of the opportunity mode (the Complication from the Situation only, the categories from the question only) and returns one JSON object whose key tree equals the module skeletons; every agent pin moved from 18 to 19 with measured values; the Theo recipe `minto-opportunity-pyramid` v1 is cited at authoring time only, in a sidecar and in docs/THEO-CONSUMPTION.md.

## Tasks

| Task | RED | GREEN | Legs |
|------|-----|-------|------|
| 1 The agent (T12) | 9e37da88e | 71ac76bb3 (with the Part 11 data, see deviation 1) | G1 to G9 |
| 2 Agent pins and Part 11 data | none (pin moves) | 1a3532ade (pins); data in 71ac76bb3 | test-400 and test-403 pins |
| 3 Sidecar and doc (T20 sidecar and doc half) | de8773dba | 738dde7a6 | G10 to G12 |

`node tests/test-408-agent.cjs`: `passed=66 failed=0`. Each RED run failed for the right reason (the agent file was missing; then the sidecar was missing and the doc section was absent).

Measured values:
- Description bytes of the agent: 162 by `node tests/test-400-description-budget.cjs --measure agents/opportunity-pyramid-reasoner.md` (design 3.1 said 161 by `Buffer.byteLength` of the bare string; the measure mode counts 1 more byte). 162 is set in `tests/fixtures/400/description-bytes-additions.json`.
- Job sentence: G6 passes (at most 40 words, no digit, quote or product name, valid slots).
- Part 11 data: connector ledger `excluded` 77 to 78 (wired 220, gap 0); projection gains `agent:opportunity-pyramid-reasoner` (398 to 399 sources); harness manifest projection digest moved. No other file changed when the 3 generators ran.
- `node scripts/apply-job-sentences.cjs --check --require-all`: `commands 114/114, skills 12/12, agents 19/19`.

## BEFORE table (agent file on disk, pins not moved, data not regenerated)

Output in `/tmp/claude-1000/s/295605194505/scratchpad/p408-04/before/`.

| Check | Exit | FAIL lines |
|-------|------|-----------|
| test-344-layer-gate, test-369.1-bin-relocation, test-370-contract-schema, test-370-denylist-from-disk, test-399-capability-labels, test-391-agent-tools-naming, test-361-agent-contract, test-401-tool-grants, test-359-prose-budget, test-407-auditor-agent, test-250-doctrine-fence | 0 | none |
| test-400-description-budget | 1 | B1 file set differs from the baseline joined with the additions |
| test-400-job-sentences | 1 | S7 agent count; F1 deep-equal; F3 regex agents 18/18 |
| test-400-review-lists | 1 | V1 framework-want-exempt (pre-existing); V2 computed sentences-agents |
| test-403-omit-claudemd | 1 | L2 unlisted agents do not hold the key |
| test-400-job-sentence-lib | 1 | L6 (pre-existing); W5 agents 19/19 output |
| build-connector-registry --check | 1 | ledger STALE |
| build-orchestration-projection --check | 1 | projection STALE |
| build-harness-manifest --check | 0 | none |
| check-shape-declaration --check | 0 | no line names the new agent |
| apply-job-sentences --check --require-all | 0 | prints agents 19/19 |

## AFTER table (at 1a3532ade, then rechecked at 738dde7a6)

Output in `/tmp/claude-1000/s/295605194505/scratchpad/p408-04/after/` and `.../guards/`.

| Check | Exit | Result |
|-------|------|--------|
| test-403-omit-claudemd, test-400-description-budget, test-391, test-361, test-401-tool-grants, test-359-prose-budget, test-407-auditor-agent, test-407-freeze-pin, test-250-doctrine-fence, test-344, test-369.1, test-370 (both), test-399 | 0 | green |
| build-connector-registry, build-orchestration-projection, build-harness-manifest --check | 0 | green |
| check-shape-declaration --check | 0 | no line names opportunity-pyramid-reasoner |
| apply-job-sentences --check --require-all | 0 | agents 19/19 |
| test-400-job-sentences | 1 | only S7 with the 4 pre-existing agents (analogy-query-fetcher, competitor-watch-fetcher, framework-runner, reverse-salient-agent) and F1 with a diff of framework_statements only (`framework_statements: 336`) |
| test-400-job-sentence-lib | 1 | only L6 `336 !== 184` |
| test-400-review-lists | 1 | V1 framework-want-exempt (pre-existing) and V2 `computed framework-statements` |
| test-407-theo-sync | 0 | all passed (S12, S13, S14 green) |
| test-408-agent | 0 | passed=66 failed=0 |

## Guards (rule I.6 and the orchestrator list), AFTER table at 738dde7a6

| Guard | Exit | Summary line | Compared with the 408-03 AFTER table |
|-------|------|--------------|----------------------|
| `bash tests/run-all-407.sh` | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` | same 4 KNOWN (job sentences S7 F1, job sentence lib L6, review lists V1 V2, theo ask compose); the gate recovery lock flake passed |
| `bash tests/run-all-261211-n4v.sh` (run 1) | 1 | `PASSED=17 FAILED=1 SKIPPED=0 KNOWN=1`; nested m7q `PASSED=36 FAILED=1` | m7q sweep leg `test-354-concurrency-surfaces` K4 (browser conflict banner hidden after the 409 save); a flake: the test run alone passed 26 of 26 twice, and it touches no file of this plan |
| `bash tests/run-all-261211-n4v.sh` (run 2, same HEAD) | 0 | `PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1` | same as 408-03 (KNOWN test-234-plugin-root-migrated) |
| nested in run 2: j90, k2m, m7q | 0 | j90 `PASSED=22 FAILED=0 KNOWN=1`; k2m `PASSED=24 FAILED=0 KNOWN=1`; m7q `PASSED=37 FAILED=0 KNOWN=0` | same |
| `node tests/test-369-writer-inventory.cjs` | 0 | `PASS=31 FAIL=0` | same |
| `node tests/test-408-writers.cjs` | 0 | `passed=58 failed=0` | same |
| `node tests/test-408-doors.cjs` | 0 | `passed=23 failed=0` | same |
| `node tests/test-408-module.cjs` | 0 | `passed=183 failed=0` | same |
| `node tests/test-408-agent.cjs` | 0 | `passed=66 failed=0` | new |
| `node scripts/check-render-coverage.cjs` | 0 | exit 0 | same |
| the 3 generator checks | 0 | green | regenerated in this plan |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The Part 11 data is committed with the agent, not in a separate chore commit**
- Found during: Task 1 GREEN.
- Issue: the pre-commit hook refuses a commit while `data/connector-coverage-ledger.json` is stale; the new agent makes it stale. The plan put the agent commit (Task 1) before the regeneration (Task 2 Step 3).
- Fix: ran the Task 2 BEFORE set with the agent on disk, ran the 3 generators, and committed the agent, the G7 test fix and the 3 data files together in 71ac76bb3. The pins followed in 1a3532ade (test prefix). No `--no-verify`. Every commit of the plan passes the generator checks.

**2. [Rule 1 - Bug] G7 key tree treated a string list as an array**
- Found during: Task 1 GREEN.
- Issue: the module writes a string list as the leaf `'string[]'`, so a key tree of `["string"]` did not match.
- Fix: `keyTree` maps a list of leaves to a leaf. Committed in 71ac76bb3.

### Interpretations (no design decision added)

- G11 and the doc section: design 8.2 and the plan say "hosted Theo does not serve it yet". The orchestrator fact of 2026-12-11 says hosted Theo now serves the recipe (build 098bae8a, the shared probe). The note and the doc section say that hosted Theo did not serve it at the design read and that a later probe on 2026-12-11 shows it serves it; `read_at` stays the local authoring read from the evidence file. G11 checks for "hosted Theo", "local Theo build", "The owner method text is the authority", "makes no Theo call at run time" and "design 8.3".
- G12 does not run `tests/test-407-theo-sync.cjs` as a child process; the plan verify command runs it (exit 0, PROVEN).
- The agent body forbids file reads, tool calls and questions; it adds no fallback output for an unknown job line (not in the design).

## Known Stubs

None.

## Threat Flags

None. T-408-17 (G2, G4, G8), T-408-18 (G8), T-408-19 (G10, G11; static sidecar) and T-408-20 (G9) are mitigated. Residual stated in the agent comment block: with Read declared, the agent could read room files; the body rule is the guard (host behaviour for an empty tools list is UNVERIFIED).

## Self-Check: PASSED

- Files: agents/opportunity-pyramid-reasoner.md, data/minto-opportunity-theo-recipe.json, tests/test-408-agent.cjs exist.
- Commits: 9e37da88e, 71ac76bb3, 1a3532ade, de8773dba, 738dde7a6 exist on main.

## Report

STATUS: DONE
CHANGED: 9e37da88e, 71ac76bb3, 1a3532ade, de8773dba, 738dde7a6 (agents/opportunity-pyramid-reasoner.md, tests/test-408-agent.cjs, tests/helpers/omit-claudemd-list.cjs, tests/test-400-job-sentences.cjs, tests/test-400-job-sentence-lib.cjs, tests/test-400-review-lists.cjs, tests/fixtures/400/description-bytes-additions.json, data/connector-coverage-ledger.json, data/brain-orchestration-projection.json, data/harness-manifest.json, data/minto-opportunity-theo-recipe.json, docs/THEO-CONSUMPTION.md); this SUMMARY.
VERIFIED: the AFTER and guard tables above; `git diff --name-only 62fbd4b79 -- agents/decision-auditor.md data/decision-audit-theo-recipe.json` prints nothing; no raw U+2013 or U+2014 in any file of the plan.
UNVERIFIED: whether the host honours an empty agent tools list (the agent keeps Read); a live dispatch of the agent (plan 408-09 runs the mode end to end); the skeleton cross-check with the reference (plan 408-08).
RISKS: test-354-concurrency-surfaces K4 (browser banner timing) failed once inside the m7q sweep and passed 3 times after; it can flake in a later guard run. The description byte count differs by 1 from the design figure (162 measured, set); the hosted Theo statement rests on the orchestrator probe, not on a read by this executor.
NEXT: run plan 408-05.
