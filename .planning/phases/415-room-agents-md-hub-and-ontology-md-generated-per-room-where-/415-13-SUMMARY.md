---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 13
subsystem: mcp-tools
tags: [bias, mcp-tool, part-8, part-9, part-11, born-wired]

requires:
  - phase: 415-12
    provides: "navigation.writeBiasNode, BIAS_SOURCES"
provides:
  - "lib/mcp/tools/bias.cjs bias_propose (register, connectors; hitl_shape none)"
  - "GOVERNED entry bias_propose in lib/mcp/graph-catchup-spawn.cjs"
  - "Regenerated wiring: connector registry, coverage ledger, harness manifest, MCP job sentence, golden tools/list, zod4 snapshot, budget AFTER 415-13"
affects: [415-14]

tech-stack:
  added: []
  patterns:
    - "A tool added after the zod 3 snapshot enters zod4-accepted-deltas as a membership delta (gate_list and commit_decision precedent), not into the frozen zod 3 snapshot"

key-files:
  created:
    - lib/mcp/tools/bias.cjs
  modified:
    - lib/mcp/graph-catchup-spawn.cjs
    - data/mcp-tool-connectors.json
    - data/connector-registry.json
    - data/connector-coverage-ledger.json
    - data/harness-manifest.json
    - data/mcp-tool-job-sentences.json
    - tests/fixtures/384-s7-tools-list-golden.json
    - tests/fixtures/267/wire-snapshot-zod4.json
    - tests/fixtures/267/zod4-accepted-deltas.json
    - tests/test-270-tool-schema-budget.cjs
    - tests/test-374-descriptions.cjs
    - tests/test-374-engine-busy.cjs
    - tests/test-384-s7-mcp-start.cjs
    - tests/test-400-job-sentences.cjs
    - tests/test-400-review-lists.cjs

key-decisions:
  - "415-13: bias_propose has no review_status or resolved input; it proposes only, confirm goes through the 415-14 gate card"
  - "415-13: the zod 3 snapshot stays frozen; bias_propose enters zod4-accepted-deltas as a membership delta"

requirements-completed: [ROOMHUB-19]

duration: 40min
completed: 2026-12-16
---

# Phase 415 Plan 13: bias_propose Tool Summary

**Larry can propose a room bias from every MCP surface: bias_propose writes one proposed bias node and its CONCERNS edges through navigation.writeBiasNode in the bound room only, declares hitl_shape none, and is born wired in every Part 11 gate (78 tools).**

## Performance

- Duration: about 40 min (the green work started in a prior executor session that stopped before the commit; this session reviewed, completed and committed it)
- Tasks: 2 of 2
- Files: 1 created, 15 modified

## Accomplishments

- `bias_propose` (title "Bias Propose"): input name, text, warning_sign, source (BIAS_SOURCES enum), concerns (1 to 10 local node ids), sourced_from. No other field. Handler on the claim.cjs pattern: write-path gate, session refusal, resolveMcpWriteRoom, openRoomDbForCaller, closeRoomDbForCaller in finally, room_db_busy reply on WriteUnitBusyError. Reply {ok, node_id, review_status 'proposed', concerns, edges_written, confirm_with 'gate_render subject_node_id', room_dir}. A writer refusal replies {ok:false, reason, detail}.
- connectors row: tool and surface bias_propose, connector mcp-tool, hitl_shape none, hitl_why 'proposes only; confirmation is a gate card', layer harness.
- GOVERNED entry in sorted position.
- Budget: 78 tools, 39901 desc bytes, 56100 schema bytes, 96001 total (router 9, atomic 69); +1324 bytes against the 415-11 line.

## Task Commits

1. Task 1 RED: `55ecd8112` test(415-13): red legs for the bias_propose tool
2. Task 2 GREEN: `e4b73519f` feat(415-13): bias_propose tool, born wired with hitl_shape none

## Verification

- tests/test-415-bias-kind.cjs: 14 passed, 0 failed (K and T legs).
- build-connector-registry --check: exit 0. check-shape-declaration --check: exit 0, no WARN line names bias_propose.
- test-384-s7-mcp-start parity: exit 0. test-267-mcpv2-zod4-contract: PASS 4, FAIL 0. test-270-tool-schema-budget: 5 passed. build-orchestration-projection --check: exit 0.
- test-367-governed-census: 38 passed, 1 failed on commit_decision only (pre-existing, deferred-items 415-08). bias_propose is not named.
- run-all-411: PASSED 42, FAILED 1, KNOWN 2. The 1 failure was tests/test-3692-theo-verdict.cjs, which passes alone (26/0) in the working tree and at HEAD: flaky under load.
- run-all-415: PASSED 15, FAILED 0, KNOWN 2.
- Acceptance greps: `toolCount: 78` count 1; no term tool file; no en or em dash in bias.cjs or graph-catchup-spawn.cjs; bias_propose present in connectors, golden and zod4 snapshot.

## Deviations from Plan

**1. [Rule 3 - Blocking] The zod 3 snapshot is not edited.** tests/test-267-mcpv2-zod4-contract.cjs compares the live list against the frozen zod 3 snapshot plus tests/fixtures/267/zod4-accepted-deltas.json. commit_decision (407-04) and gate_list follow the membership-delta precedent. bias_propose has a membership delta entry; zod4 has the full entry.

**2. [Rule 3 - Blocking] Count pins outside files_modified moved.** test-374-descriptions (78 tools, GROWTH_MAX 10231 to 11555, the bias delta only), test-374-engine-busy (budget line), test-384-s7-mcp-start (P1 count 74 to 75, P3 registered files 37 to 38), test-400-job-sentences and test-400-review-lists (MCP sentence count 64 to 65), data/mcp-tool-job-sentences.json (bias_propose sentence, status provisional), data/connector-coverage-ledger.json and data/harness-manifest.json (regenerated; the pre-commit hook required the manifest).

## Deferred Issues (pre-existing, not caused by 415-13; each checked at HEAD 55ecd8112 in a scratch worktree)

- test-374-descriptions D7: net growth 10822 above 10231 at HEAD (415-10 and 415-11 growth); now 12146 above 11555.
- test-400-job-sentences S7 (6 agents changed beyond the job lines) and F1 (framework statements 336, pin 184).
- test-400-review-lists V1 and V2 (doubtful-labels, framework-want-exempt, job-lines lists; framework-statements count).
- test-367-governed-census on commit_decision (415-08 record).

## Known Stubs

None.

## Threat Flags

None. T-415-45 (T5, T6), T-415-46 (T3), T-415-47 (registry, GOVERNED, golden, snapshot, budget and census gates) and T-415-48 (no network token in the module) are mitigated.

## Self-Check: PASSED

- FOUND: lib/mcp/tools/bias.cjs
- FOUND: 55ecd8112, e4b73519f

STATUS: DONE
CHANGED: lib/mcp/tools/bias.cjs, lib/mcp/graph-catchup-spawn.cjs, 5 data files, 3 fixtures, 6 tests; commits 55ecd8112, e4b73519f
VERIFIED: test-415-bias-kind 14/0; registry, shape, parity, zod4, budget, projection gates exit 0; run-all-415 15/0/2 known
UNVERIFIED: a live Desktop call of bias_propose (no live host in this lane)
RISKS: the description adds 1324 bytes to tools/list
NEXT: execute 415-14 (bias confirm on a card)
