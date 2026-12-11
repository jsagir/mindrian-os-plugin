---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 03
subsystem: navigation chokepoint (the commit door core)
tags: [decision-audit, commit-door, part-8, part-9, readiness, licence]
requires:
  - 407-01 (agents/decision-auditor.md RECORD_KEYS and REFUSAL_CODES lines; T5 problem-type source)
  - 407-02 (EVENT_TYPES decision_audit_requested; readDoorEvent)
provides:
  - lib/core/navigation/decision-audit.cjs (the door core, 34 exports)
  - 12 lazy wrappers in lib/core/navigation.cjs
  - tests/test-407-decision-audit-core.cjs legs C1 to C24
affects: [407-04, 407-05, 407-06, 407-08, 407-09]
tech-stack:
  added: []
  patterns: [one owner module behind lazy navigation wrappers, collaborators called through module objects, revision then digest freshness, durable anchors as the answer carrier]
key-files:
  created:
    - lib/core/navigation/decision-audit.cjs
    - tests/test-407-decision-audit-core.cjs
  modified:
    - lib/core/navigation.cjs
decisions:
  - "commitReadiness answers the door input refusal commit_unknown for a missing draft; it is not one of the 9 codes of design 4.2"
  - "prepareCommitDraw returns a stored unfiled request again (audit_required, no new row) when its rebuilt packet hashes the same, also after a stale re-request; any other new request costs one attempt, cap 2"
  - "openCommitDraft on an existing open draft returns audit_request only for a pending request with an equal hash, else null; the stored statement is kept"
  - "fileAuditRecord refuses a different record for a run already filed with the door input refusal audit_already_filed"
metrics:
  duration: "about 45 minutes"
  completed: 2026-12-11
  tasks: 3
  files: 3
---

# Phase 407 Plan 03: The commit door core Summary

`lib/core/navigation/decision-audit.cjs` now holds every door rule that reads or writes room.db: frozen constants tied to the auditor contract lines, `dar_` and `cmt_` ids, canonical JSON and the SHA-256 packet hash, the node digest without door props, the draft writer and the partial-update writer, the packet builder, the request store, the record validator, the audit writer, the finding answers, readiness in one fixed code order, the draw planner with the 2-attempt cap, the commitment list and the licence predicate. `lib/core/navigation.cjs` reaches it through 12 lazy wrappers. Legs C1 to C24 pass.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | 49a4152cc | test | legs C1 to C9; 9 FAIL (module absent) |
| 1 GREEN | ae142797c | feat | CONSTANTS, ids, canonicalJson, packetHash, nodeDigest, revisionOrNull, writeDraft, findOpenDraft, updateDoorProps |
| 2 RED | f9c1a938c | test | legs C10 to C18; 9 FAIL |
| 2 GREEN | 9d653e90d | feat | readProblemType, buildAuditPacketFrom, buildAuditPacket, request store, validateRecord, writeDecisionAudit, openCommitDraft, fileAuditRecord |
| 3 RED | 732811cd9 | test | legs C19 to C24; 6 FAIL |
| 3 GREEN | 49185fe0e | feat | isRecordFresh, readFindingAnswers, commitReadiness, findingsToDraw, recordFindingGates, prepareCommitDraw, listCommitments, readCommitment, isLicensedCommitment; 12 navigation wrappers |

## What was built

- **Writes (Canon Part 9).** Nodes only through `nodeInsert.insertNode` (`grep -cE "INSERT INTO nodes|UPDATE nodes"` prints 0), edges only through `edges.writeEdge`, request rows only through `memoryEvents.logEvent`. The module never passes `review_status` on a re-upsert; `updateDoorProps` refuses any key outside the 10 door-written props before any read. The audit node is the one system node born confirmed (design 4.5 carve-out). Findings are claims born proposed; leg C17 proves the about node is byte-equal after filing.
- **No egress (Canon Part 8).** The module requires no network, Brain or `lib/mcp` module (both acceptance greps print 0). `readProblemType` reads the room's own `jtbd-state.json` and `STATE.md`; `classifyProblemType` is not used (grep prints 0).
- **Packet (design 4.4).** `{schema, statement, commit_verb, about {id, type, text, review_status, properties without door props}, neighbours, neighbours_omitted, problem_type}`. No time value, so an unchanged room rebuilds the same hash (C10, C13). Neighbours: INFORMS, SOURCED_FROM, SUPPORTS in both directions, memory_event rows left out, sorted by edge type, id, direction, cap 40.
- **Request store (design 4.3).** `recordAuditRequest` stores `{run_id, commit_id, about_node_id, subject_revision {draft, about}, subject_digest {draft, about}, packet_hash, requested_at, dedupe_key}`; `readAuditRequest` reads through `roomProjection.readDoorEvent` (key link pattern `readDoorEvent(` present). `readLatestRequestForCommit` orders by `created_at DESC, rowid DESC`.
- **Validator (design 4.5).** Order: no request or another run (`audit_run_unknown`), another hash (`audit_packet_mismatch`), then structure (`audit_incomplete` with a `detail` naming the first broken rule). C15 covers all 10 structural rules of the plan plus the na forms.
- **Readiness (design 4.2).** Fixed order: `commit_confirmed_elsewhere`, override ok, `audit_required`, `audit_run_unknown`, `audit_packet_mismatch`, `audit_incomplete`, `audit_stale` or `audit_attempts_exhausted`, `audit_unanswered`, ok audited with `answers`. C21 has one sub-leg per code. `commit_door_only` is a gate_render code (design 4.8, plan 407-04) and is not a readiness result.
- **Licence (design 4.7).** `isLicensedCommitment` reads only the props written at the transition: `commit_status: committed` and an `audit_record_id` under `audit:decision:` or `override: no_audit`. `review_status` is not read (C24 passes with the draft still proposed).

## Deviation from design 4.6 card shape

Design 4.6 names one finding card with 5 options: `approve`, `reject_not_true`, `reject_not_material`, `reject_already_answered`, `defer`. PROVEN host limit (code.claude.com/docs/en/agent-sdk/user-input, section "Limitations", read by the planner 2026-12-11): "each AskUserQuestion call supports 1-4 questions with 2-4 options each". A 5-option card does not fit the Claude Code card.

The build carries the same 5 chosen ids on 2 cards:
- The finding card is the Canon F.9 per-item verb set `approve`, `reject`, `defer` (`CONSTANTS.FINDING_OPTION_IDS`, 3 options).
- A `reject` is followed by one reason card, kind `commit_reason`, with `reject_not_true`, `reject_not_material`, `reject_already_answered` (`CONSTANTS.REJECT_REASON_IDS`, 3 options).
- The reason is still carried in `chosen`, and `REJECT_REASON_ENUM` maps it to `not_true`, `not_material`, `already_answered`. `readFindingAnswers` returns the reason answer's decision node id as `reason_decision_node_id`, the target of the REJECTED_BECAUSE edge (design 4.6, "the decision node of that answer"; the edge itself is written by plan 407-06).
- `finding_gates` holds `{gate_id, reason_gate_id}` per finding. A rejected finding with no reason answer is `reason_pending` and counts as unanswered.
- `readFindingAnswers` also accepts a reject reason id on the finding card itself (the one-card form), so a host that can show 5 options needs no change here.

This is a build adaptation forced by the host limit. What is recorded does not change.

## Gaps filled with the narrowest rule (report to the main session)

The design does not state these cases. Each choice is the smallest rule that keeps legs C12 to C23 consistent. None is a refusal code of design 4.2.
1. `commitReadiness` on a missing draft returns `commit_unknown` (a door input refusal of the plan's artifact table).
2. `prepareCommitDraw`: a stored request with no filed record whose rebuilt packet hashes the same is returned again as `audit_required` with no new row. This also holds after a stale re-request (attempts 2), so a second draw before the new run is filed does not read as `audit_attempts_exhausted` (pinned in C23). A pending request whose packet changed, or no request at all, gets a new request at the cost of one attempt; at 2 the result is `audit_attempts_exhausted`.
3. `openCommitDraft` on an existing open draft returns `audit_request` and `dispatch` only for a pending request with an equal hash; otherwise both are null and `draw_commit` asks for the next audit. The stored statement is kept; a new statement in a second `open` is ignored.
4. `fileAuditRecord` refuses a different record for a run already filed with `audit_already_filed`; a missing draft gives `commit_unknown`.
5. Packet: an edge whose other end has no node row is kept with `type: null` (a dangling edge is legal per lib/core/navigation/CONTEXT.md). `has_sourced_from` reads outbound SOURCED_FROM edges only.
6. Validator: `consistency` has no na form (the plan's accepted forms list none); `findings` may be an empty array; gate fields, headline values, `failure.driver` and `failure.threshold` accept a non-empty string or a finite number; `alternative.tested_on` accepts a non-empty string or a non-empty list of strings.
7. `readProblemType` passes the whole STATE.md text to `extractExplicitProblemType`, as the T5 record states. A matching line in the body also counts (the 407-01 scope note).

## Test results

`node tests/test-407-decision-audit-core.cjs`: 24 ok lines (C1 to C24), `passed=24 failed=0`, exit 0 (PROVEN).

| Test | BEFORE (b9c6cd7f0) | AFTER (49185fe0e) |
|------|--------|-------|
| tests/test-407-decision-audit-core.cjs | absent | 0 |
| tests/test-365-ladder-fence.cjs | 0 | 0 |
| tests/test-369-gate-hardening.cjs | 0 | 0 |
| tests/test-navigation-chokepoint-hook.cjs | 0 | 0 |

Extra AFTER runs (PROVEN, exit 0): test-407-door-events, test-407-auditor-agent, test-149-navigation-only-invariant, and all 13 `tests/test-navigation-*.cjs` files. The 12-wrapper `node -e` check exits 0. The pre-commit hook passed on every commit.

Pre-existing reds named in the brief (test-400 F1, L6, review-lists V1 and V2, and the 11 reds of the 407-02 set) were not run again and not changed by this plan: it touches no file they read.

## Deviations from Plan

None in behaviour. Two build notes:
- `edges`, `memory-events` and `source-ledger` are required at the top of the module and called through their module objects (`edges.writeEdge`, `memoryEvents.logEvent`), as the plan asks; `rung-vocabulary` and `ambient-framing` load lazily inside `readProblemType`.
- The module exports 34 names: the 30 of the plan frontmatter plus the 4 helpers the artifact table names (`sha256Hex`, `readNodeRow`, `draftIdOf`, `commitIdOfDraft`). No name matches the ladder-fence pattern (test-365 exit 0).

## Known Stubs

None.

## Threat Flags

None. No new endpoint, network path or Brain call. T-407-08 is mitigated by C15 and C18, T-407-09 by C6, C16 and C17, T-407-10 by C19 and C21, T-407-11 by the Task 2 greps. T-407-12 stays accepted (run_id and record_hash are stored on the audit node).

## TDD Gate Compliance

Each task has a RED test commit before its GREEN feat commit: 49a4152cc before ae142797c, f9c1a938c before 9d653e90d, 732811cd9 before 49185fe0e. No refactor commit.

## Report

STATUS: DONE. All 3 tasks are done and every acceptance criterion is met.
CHANGED: 49a4152cc, ae142797c, f9c1a938c, 9d653e90d, 732811cd9, 49185fe0e; this SUMMARY, STATE.md and ROADMAP.md in the docs commit.
VERIFIED: test-407-decision-audit-core 24 ok exit 0; test-365-ladder-fence, test-369-gate-hardening, test-navigation-chokepoint-hook exit 0 BEFORE and AFTER; the 12 navigation wrappers exist; the node-write, classifyProblemType, network and lib/mcp greps print 0; no em or en dash in the 3 files.
UNVERIFIED: the door through a live MCP client (no tool exists until plan 407-04); the commit branch, conditions and REJECTED_BECAUSE edges (plan 407-06).
RISKS: the audit node keeps process facts only (design 4.5), so the constraints, headline, alternative, failure and consistency sections live only as record_hash; plans 407-05 and 407-07 must keep the raw record elsewhere if they need it. The 7 gap rules above are build choices the design does not state.
NEXT: Execute plan 407-04 (commit_decision tool over these wrappers).

## Self-Check: PASSED

- FOUND: lib/core/navigation/decision-audit.cjs (1114 lines), tests/test-407-decision-audit-core.cjs (879 lines), lib/core/navigation.cjs wrappers
- FOUND commits: 49a4152cc, ae142797c, f9c1a938c, 9d653e90d, 732811cd9, 49185fe0e
- No commit of this plan deletes a tracked file.
