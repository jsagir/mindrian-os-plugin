---
phase: quick-261212-u5k
plan: 01
subsystem: theo-consumption
tags: [theo, command-registry, filter, tdd]
requires: [data/command-registry.json kind field]
provides: [command-resolver.filterMethodCommands, command-resolver.isMethodCommand, command-resolver.METHOD_KINDS]
affects: [lib/core/brain-client.cjs _composeTheoAsk, lib/core/feyminto/theo-ask.cjs]
key-files:
  created:
    - tests/test-261212-u5k-utility-command-filter.cjs
  modified:
    - lib/workflow/command-resolver.cjs
    - lib/core/brain-client.cjs
    - lib/core/feyminto/theo-ask.cjs
    - tests/fixtures/407/theo-chain-shapes.json
    - tests/test-339-theo-ask-compose.cjs
    - tests/test-396-compose-envelope.cjs
    - tests/test-36925-brief.cjs
    - tests/test-36925-next-move.cjs
    - tests/test-36925-room-read.cjs
    - tests/test-36925-theo-wiring.cjs
    - CHANGELOG.md
decisions:
  - "Allow-list, not deny-list: keep kind methodology only; utility, meta, mechanical, unknown and any future kind are dropped (fail closed)."
  - "Filter the returned rows in code; the Cypher and the Theo egress shape do not change."
  - "theo-ask rows_returned.commands keeps the count of rows Theo returned (provenance); results.commands holds the kept rows."
completed: 2026-12-12
---

# Quick 261212-u5k: keep only method-running commands on a Theo framework

The plugin now offers a command for a Theo framework only when its own command registry gives that command the kind `methodology`.

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 (RED) | a9b58e9bd | test(quick-261212-u5k): add failing test for the method-command filter on Theo frameworks |
| 2 (GREEN) | 4a2f061aa | fix(quick-261212-u5k): offer only method-running commands on a Theo framework |

## Root cause

Theo's import from connector metadata made stray `(c:MindrianCommand)-[:USES_FRAMEWORK]->(f)` edges, for example
`/mos:dial-memory-refresh -> Reverse Salient Analysis` and `/mos:auto-explore -> Domain Selection`.
`_composeTheoAsk` (lib/core/brain-client.cjs, the COMMANDS read) kept every command on that edge.
Theo's `commands_for_problem_type` reads the same edge
(`/home/jsagi/Theo/src/mcp/content/commands-for-problem-type.ts` line 146), and lib/core/feyminto/theo-ask.cjs kept every row.
The plugin never checked the command kind that its own registry already holds.

## Registry kinds (data/command-registry.json, 114 rows, not changed)

| kind | count | result |
|------|-------|--------|
| methodology | 51 | kept |
| utility | 56 | dropped |
| meta | 5 | dropped |
| mechanical | 2 | dropped |

Non-method kind set: {utility, meta, mechanical}, 63 commands. A command not in the registry is dropped.

- `/mos:dial-memory-refresh`: kind utility. Dropped.
- `/mos:auto-explore`: kind utility. Dropped by the same rule; no special case. Domain Selection stays an option with `commands: []` when Theo returns only that command for it.

## Sites

| Site | Theo commands attached to a framework? | Action |
|------|----------------------------------------|--------|
| lib/core/brain-client.cjs `_composeTheoAsk` | yes (USES_FRAMEWORK read) | filter applied |
| lib/core/feyminto/theo-ask.cjs `commands_for_problem_type` | yes (row.command + row.framework) | filter applied; `rows_returned.commands` keeps the Theo row count |
| lib/core/feyminto/theo-ask.cjs `framework_neighborhood` commands | yes (stored, no reader today) | filter applied |
| lib/brain/chain-recommender.cjs `adaptChainToRunInput` | Brain step.commands used only for divergence telemetry; offered commands come from the local registry (composeWorkflow) | left |
| lib/mcp/tools/sensors.cjs framework_run | local registry only (composeWorkflow) | left |
| lib/core/feyminto/theo-face.cjs | reads theo-ask results; pure module (F14) | left; gets filtered rows from theo-ask |

Reuse (Part 7): the filter uses the existing cached registry read `_load()` in lib/workflow/command-resolver.cjs. No second reader.

## Changed test assertions

1. tests/test-396-compose-envelope.cjs Arm 1: `has_command` `[true, true, false]` -> `[false, true, false]`; `options[0].commands` `['four-lenses']` -> `[]` (`/mos:four-lenses` is not in the registry).
2. tests/test-339-theo-ask-compose.cjs Arm 1: `options[0].commands` `['diagnose', 'build-mvp']` -> `['diagnose']` (`/mos:build-mvp` is not in the registry).
3. tests/test-339-theo-ask-compose.cjs Arm DDD-3: stub input `/mos:cmd-beta` -> `/mos:root-cause` (methodology); assertions unchanged.
4. tests/fixtures/407/theo-chain-shapes.json `old_build_envelope` option Four Lenses: `commands ["four-lenses"]`, `has_command true` -> `commands []`, `has_command false` (used by test-407-theo-sync S5 and S6). The Theo reply in the fixture is unchanged.
5. tests/test-36925-brief.cjs, -next-move.cjs, -room-read.cjs, -theo-wiring.cjs: the canned Theo command `NAV_CMDS[0]` is now the first navigator command of kind methodology (was `/mos:act`, kind meta). Assertions unchanged.

## Deviations from Plan

**1. [Rule 1 - Bug] The new test named a retired token.** The first version of U5K-2 used `/mos:mva-option`; tests/test-389-retire-option.cjs Test 4 refuses that token in tracked files outside `.planning/`. Replaced by `/mos:build-mvp` (also graph-only). Found by the 366 suite. Fixed in 4a2f061aa.

## Verification

Baseline (before the edit) and after, same commands. Logs: /tmp/claude-1000/s/295605194505/scratchpad/u5k/.

- New test: 6/6 pass (RED at a9b58e9bd: 1 pass, 5 fail).
- test-261212-r7t-theo-tie-order, test-396-compose-envelope, test-407-theo-sync: exit 0.
- Every test from `grep -rl "_composeTheoAsk\|USES_FRAMEWORK" tests/` (19 test files): exit 0, except two with the same failing signature as baseline:
  test-339-theo-ask-compose (Arm 2, Arm 3a) and test-i2x-t2-node-write-back (fileArtifact empty text).
- Feyminto: test-36925-brief, -room-read, -theo-wiring, -theo-ask, -theo-face exit 0; test-36925-next-move keeps its baseline failure X5 only.
- lib/workflow/command-resolver.test.cjs: baseline failure kept ("Red Teaming must remain command-less").
- bash tests/run-all-408.sh: PASSED=59 FAILED=0 KNOWN=3 (2 known reds reported healed; total 62 = 57 + 5).
- bash tests/run-all-407.sh: PASSED=44 FAILED=0 KNOWN=4.
- bash tests/run-all-261211-n4v.sh: PASSED=18 FAILED=0.
- LC_ALL=C bash tests/run-all-366.sh: PASSED=81 FAILED=0 KNOWN=1 (after the deviation fix).
- bash tests/run-all-395.sh: exit 0, 15 of 15 files PASSED, 0 FAILED (the script prints no aggregate line; it exits 1 on the first failure).
- node tests/test-369-writer-inventory.cjs, test-407-freeze-pin.cjs, test-380-gate-wiring.cjs, test-369-hook-require-graph.cjs: exit 0.

## Known Stubs

None.

## Notes

- When every command Theo returns for the problem type is dropped, the Theo face says "Commands: Theo returned none." while the provenance row count still shows the Theo rows. The wording is not changed in this task.
- Out of scope, pre-existing: tests/test-252-guard-census.cjs census.1 (3 unclassified files) and census.5b fail; no file of this task is named.

## Self-Check: PASSED

- FOUND: tests/test-261212-u5k-utility-command-filter.cjs
- FOUND: a9b58e9bd, 4a2f061aa
