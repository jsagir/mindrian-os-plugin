---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 04
subsystem: MCP gate tools (the commit door tool)
tags: [decision-audit, commit-door, mcp-tool, part-3, part-8, part-9, part-11, pins]
requires:
  - 407-03 (the door core lib/core/navigation/decision-audit.cjs and its 12 navigation wrappers)
provides:
  - MCP tool commit_decision (ops open, file_audit, draw_findings, draw_commit, list) in lib/mcp/tools/gate.cjs
  - _drawDoorCard (door cards minted with elicitation off)
  - gate_render refusal commit_door_only; override_mode on the ledger entry, raised record, contract and mirror
  - navigation.readDoorNodeRow (one lazy wrapper)
  - tests/test-407-commit-door.cjs legs T1 to T19
affects: [407-05, 407-06, 407-08, 407-09, 407-11]
tech-stack:
  added: []
  patterns: [tool handlers as glue over navigation wrappers, door cards always on a non-elicitation rung, door bookkeeping evidence left out of the stale check]
key-files:
  created:
    - tests/test-407-commit-door.cjs
  modified:
    - lib/mcp/tools/gate.cjs
    - lib/mcp/gate-raised.cjs
    - lib/core/navigation/room-projection.cjs
    - lib/core/navigation.cjs
    - tests/test-270-tool-schema-budget.cjs
    - tests/test-374-descriptions.cjs
    - tests/test-374-engine-busy.cjs
    - tests/test-384-s7-mcp-start.cjs
    - tests/fixtures/267/wire-snapshot-zod4.json
    - tests/fixtures/267/zod4-accepted-deltas.json
    - tests/fixtures/384-s7-tools-list-golden.json
    - tests/test-400-job-sentences.cjs
    - tests/test-400-review-lists.cjs
    - data/mcp-tool-job-sentences.json
    - data/mcp-tool-connectors.json
    - data/connector-registry.json
    - data/harness-manifest.json
decisions:
  - "Finding and reason cards cite the draft as evidence but do not record its revision for the stale check: the door writes finding_gates on the draft after each mint, so otherwise every approve on those cards was stale_subject (PROVEN by a disabled-fix run)"
  - "The commit card header reads the about node text through one new lazy wrapper navigation.readDoorNodeRow (gate.cjs never opens the store)"
  - "commit_decision carries gateApp.TOOL_META, as gate_render does"
metrics:
  duration: "about 75 minutes"
  completed: 2026-12-11
  tasks: 3
  files: 18
---

# Phase 407 Plan 04: The commit door tool Summary

One MCP tool `commit_decision` now drives the commit door through the 407-03 core: `open` writes the draft and returns the audit_request with a host dispatch directive (verdict null; the server never runs the audit), `file_audit` stores the auditor record, `draw_findings` mints one F.9 card per body finding plus a reason card after a reject, `draw_commit` checks readiness and mints the kind `commit` F.0 card (override `no_audit` sets `override_mode` on the ledger entry), and `list` returns recorded commitments. Every door card is minted with elicitation off. `gate_render` refuses a caller kind `commit` or `commit_reason` with `commit_door_only`, and a mirror of a commit card keeps `override_mode`. Every tool-count and wire pin moved with measured values.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | a55a93080 | test | legs T1 to T14; 14 FAIL (no tool) |
| 1 GREEN | e36bf8e08 | feat | `_drawDoorCard`, the five ops, connectors entry, header paragraph, `navigation.readDoorNodeRow` |
| 2 RED | 1c28e7568 | test | legs T15 to T19; T15 to T18 FAIL, T19 ok (behaviour unchanged) |
| 2 GREEN | 5f99f41e0 | feat | `commit_door_only` guard; `override_mode` in raisedRecordFrom, mirrorCardFrom, the contract and `_prepareMirror` |
| 3 pins | 34ddeb06c | test | test-270 AFTER, test-374 D7 and budget line, 267 snapshot and accepted delta, 384 golden and P1 count, test-400 counts |
| 3 data | 33ee5ae5c | chore | job sentence; regenerated mcp-tool-connectors, connector-registry, harness-manifest |

## What was built

- **Tool (T7).** `commit_decision`, title `Commit Decision`, description 890 bytes ASCII. Input: `op` enum, `about_node_id`, `commit_verb` enum, `statement`, `run_id` (`dar_` regex), `record` (`z.record(z.any())`, the graph.cjs pattern), `commit_id` (`cmt_` regex), `override` enum `no_audit`. The handlers are glue: `openCommitDraft`, `fileAuditRecord`, `findingsToDraw` (with `gateLedger.isGateLive`), `recordFindingGates`, `readFindingAnswers`, `prepareCommitDraw`, `listCommitments`, all through `navigation.cjs`. `grep -cE "openRoomDb\(|new DatabaseSync|require\('node:sqlite'\)" lib/mcp/tools/gate.cjs` prints 0.
- **Refusals.** A missing argument is `bad_input` with `argument` naming it. Write ops with no bound room return the `resolveMcpWriteRoom` refusal as it is. `list` with no bound room is `room_unbound` (the gate_list rule). `draw_findings` on a draft with no filed run is `audit_required`; an unknown draft is `commit_unknown`. `draw_commit` passes the core result and adds `next: 'draw_findings'` for `audit_unanswered` and `next: 'draw_commit with override no_audit'` for `audit_attempts_exhausted`.
- **Cards.** Finding card: kind `general`, header the finding text cut to 200, options `approve` "Accept as a condition", `reject`, `defer` "Defer, leave open", approving `['approve']`, subject the finding, evidence the draft; the floor-notice step of gate_render runs for it. Reason card: kind `commit_reason`, header "Why reject this finding? " plus the text cut to 160, options `reject_not_true`, `reject_not_material`, `reject_already_answered`, approving all three (so the reason is answered with verdict approve). Commit card: kind `commit`, header "Record this commitment: " (or the override header) plus the verb and the about node text cut to 120, options approve, reject, defer, approving `['approve']`, subject the draft, evidence the about node and, when audited, the audit node.
- **Guard and carrier (T8).** The guard is the first check after the session id, tests only the caller's `kind` when `mirror_of` is undefined, and takes the two kinds from `navigation.decisionAuditConstants()`. The gate_render description and schema are unchanged.
- **Connectors.** `{tool: 'commit_decision', surface: 'commit_decision', connector: 'mcp-tool', hitl_shape: 'F.0', layer: 'harness'}` with both why lines.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Finding and reason cards could never be approved (stale_subject)**
- **Found during:** Task 1 (leg T6).
- **Issue:** The plan puts the draft in the evidence of every finding and reason card. `_mintContext` records each evidence node's revision, and gate_answer refuses an approve when an evidence revision rose (`_changedSinceMint`, plan 369-38 WR-04). `draw_findings` writes `finding_gates` on the draft after the mint, so the draft revision always rises after the card exists. PROVEN: with the fix disabled, T6 failed with `stale_subject`, `changed_node_id: decision:commit:<id>`, on the reason card answer, and T8 then failed `audit_unanswered`.
- **Fix:** `_drawDoorCard` takes `bookkeeping_evidence_ids`; for finding and reason cards it is `[draft id]`, and those ids are removed from `evidenceRevisions` before the mint. The draft stays evidence (the SOURCED_FROM edge is kept). The finding subject keeps its stale check. The commit card keeps the full check (subject draft, evidence about node and audit node). A real change of the draft or about node still makes the audit stale at readiness (the digest excludes door props, design 4.6).
- **Files:** lib/mcp/tools/gate.cjs. **Commit:** e36bf8e08.

**2. [Rule 3 - Blocking] About node text has no read through navigation.cjs**
- **Issue:** The commit card header needs the about node text; `prepareCommitDraw` returns only its id, and gate.cjs must not open the store.
- **Fix:** One lazy wrapper `readDoorNodeRow` in lib/core/navigation.cjs over the core's `readNodeRow`. test-149 navigation-only invariant and test-365 ladder fence exit 0.
- **Commit:** e36bf8e08.

**3. [Rule 3 - Blocking] Two pins the plan did not name**
- `tests/test-400-job-sentences.cjs` M1 pins `MCP_SURFACES.length` 63 (a second count of the same thing as F1). Moved to 64 with F1, or M1 fails after the registry is regenerated.
- `tests/test-384-s7-mcp-start.cjs` P1 pins the tool count literal 73 (the golden holds the router-free count). Moved to 74, the c5e436289 (374-13) precedent.
- **Commit:** 34ddeb06c.

**4. Job sentence shortened.** The plan's example slots render to 43 words; leg M2 caps a sentence at 40. Used: when "I am ready to stand behind one move in my room", want "to record that commitment only after a critic has argued against it", so "show that each commitment I export was audited or knowingly overridden" (40 words, slotErrors empty, distinct).

**5. test-270 doc block appended, not replaced.** The new dated block sits above AFTER; the 374-13 block is kept, as every earlier re-baseline in the file did. BASELINE is not edited (`git diff fc2192ec1` has one hunk, at AFTER).

### Literal reading of one acceptance line

`node tests/test-400-job-sentences.cjs` still prints the F1 FAIL line, and its label says "MCP tools 64". The only diff in that line is `framework_statements: 336` against 184 (pre-existing). No FAIL line is about MCP tools or commit_decision.

## Test results

Gate suites (Task 1 and Task 2). BEFORE at f1f9e5916, AFTER at 33ee5ae5c:

| Test | BEFORE | AFTER |
|------|--------|-------|
| tests/test-407-commit-door.cjs | absent | 0 (19 ok) |
| tests/test-369-gate-hardening.cjs | 0 | 0 |
| tests/test-369-gate-mirror.cjs | 0 | 0 |
| tests/test-369-gate-raised.cjs | 0 | 0 |
| tests/test-198-gate-renderers.test.cjs | 0 | 0 |
| tests/test-289-capability-ruling.cjs | 0 | 0 |
| tests/test-354-gate-subject-promotion.cjs | 0 | 0 |
| tests/test-365-floor-gate.cjs | 0 | 0 |
| tests/test-369-gate-web-mapping.cjs | 0 | 0 |

Extra AFTER runs, exit 0: test-407-decision-audit-core, test-407-door-events, test-407-auditor-agent, test-149-navigation-only-invariant, test-365-ladder-fence, test-365-floor-notice, test-365-floor-reader, test-369-gate-mirror-shell, test-connector-coverage-ledger, scripts/check-render-coverage.cjs. No test pins the contract key list, so no contract pin moved.

`grep -c "elicitation: false" lib/mcp/tools/gate.cjs`: 2 at BASE, 3 after.

Pin suites (Task 3). BEFORE after Tasks 1 and 2 (tool added, no pin moved), AFTER at 33ee5ae5c:

| Leg | BEFORE | AFTER | Note |
|-----|--------|-------|------|
| test-270-tool-schema-budget | 1 | 0 | AFTER toolCount |
| test-374-descriptions | 1 | 0 | D7 tool count 77 |
| test-374-engine-busy | 1 | 0 | B9 budget line |
| test-267-mcpv2-registration-api | 1 | 0 | live 77 vs snapshot 76 |
| test-267-mcpv2-zod4-contract | 1 | 0 | membership delta |
| test-384-s7-mcp-start | 1 | 0 | P1 count and golden |
| test-400-job-sentences | 1 | 1 | pre-existing S7 (4 agents) and F1 framework_statements only |
| test-400-job-sentence-lib | 1 | 1 | pre-existing L6 (named in the brief) |
| test-257-strict-input-shapes | 1 | 1 | pre-existing Arm B (brain_query reaches theo_health); PROVEN red with the BASE gate.cjs |
| test-366-mcp-plan-only | 0 | 0 | |
| test-367-catchup-mcp | 1 | 0 | AC8 (3) follows test-267 and the committed snapshot |
| lib/mcp/no-instructions.test | 0 | 0 | RUNTIME_INSTRUCTIONS not grown |
| test-400-review-lists | 1 | 1 | pre-existing V1 and V2 (first failure computed framework-statements) |
| build-connector-registry --check | 1 | 0 | regenerated |
| build-orchestration-projection --check | 0 | 0 | no change needed |
| build-harness-manifest --check | 0 | 0 | regenerated (registry digest, source_count 245) |
| check-shape-declaration --check | 0 | 0 | |
| check-tool-honesty --check | 0 | 0 | 2 WARN (room_list, room_search), none names commit_decision |

Measured budget line: `budget: 77 tools, 39026 desc bytes, 53957 schema bytes, 92983 total, ~23246 approx tokens (router 9 / atomic 68)`. Growth +2005 bytes over 90978 (+2.20 percent). test-374 GROWTH_MAX 7300 to 9305; ceiling 93160; headroom 177 bytes. The 384 golden diff is the count line and the new entry only; the 267 snapshot diff is the new entry and the refreshed_by note only.

data/connector-coverage-ledger.json and data/brain-orchestration-projection.json did not change: their checks exit 0 without a rewrite.

## Known Stubs

None. The commit branch of gate_answer for a kind `commit` card (the transition, conditions, REJECTED_BECAUSE edges, the refusal at approve) is plan 407-06.

## Threat Flags

None beyond the plan's register. T-407-13 is mitigated by T15 and T16, T-407-14 by T10 (an elicitation-capable client; `elicitInput` never called), T-407-15 by T3, T-407-16 by T17 and T18, T-407-17 by the handlers calling navigation only (no Brain module required by the new code).

## TDD Gate Compliance

a55a93080 (RED) before e36bf8e08 (GREEN); 1c28e7568 (RED) before 5f99f41e0 (GREEN). Task 3 is not a TDD task.

## Report

STATUS: DONE. All 3 tasks are done. Every acceptance criterion is met, with the F1 label note above.
CHANGED: a55a93080, e36bf8e08, 1c28e7568, 5f99f41e0, 34ddeb06c, 33ee5ae5c; this SUMMARY, STATE.md and ROADMAP.md in the docs commit.
VERIFIED: test-407-commit-door 19 ok, exit 0; 8 gate suites exit 0 BEFORE and AFTER; the pin suites and 5 generator checks in the table above; the connectors node -e check exit 0; store-access grep 0; commit_door_only grep 2; override_mode greps 2 and 1; gate_render description line unchanged; no em or en dash in added lines.
UNVERIFIED: the tool over a live MCP client in Claude Code or Desktop (the wire snapshot proves registration only); the approve of a commit card (plan 407-06).
RISKS: the stale check of finding and reason cards no longer covers the draft (deviation 1); a real draft or about-node edit is caught at readiness, not at the card answer. A reason card is answered with verdict approve; a host that sends reject on it gets verdict_chosen_mismatch.
NEXT: Execute plan 407-05.

## Self-Check: PASSED

- FOUND: tests/test-407-commit-door.cjs, lib/mcp/tools/gate.cjs commit_decision, data/mcp-tool-connectors.json commit_decision row
- FOUND commits: a55a93080, e36bf8e08, 1c28e7568, 5f99f41e0, 34ddeb06c, 33ee5ae5c
- No commit of this plan deletes a tracked file.
