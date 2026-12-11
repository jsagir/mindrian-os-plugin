---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 06
subsystem: MCP gate tools and the door core (the commit refusal and the commit branch)
tags: [decision-audit, commit-door, gate-answer, part-3, part-9, rollback, refusal]
requires:
  - 407-03 (commitReadiness, readFindingAnswers, updateDoorProps, nodeDigest, revisionOrNull, CONSTANTS)
  - 407-04 (commit_decision, the kind commit card, override_mode on the ledger entry)
provides:
  - CommitRefused, _isCommitCard, _commitCheck, _commitCheckAt, _commitRefusedResponse in lib/mcp/tools/gate.cjs
  - the commit branch in _applyRatification (outside _softStep) and the gate_answer response field commitment
  - applyCommit in lib/core/navigation/decision-audit.cjs, re-exported as navigation.applyCommit
  - tests/test-407-commit-door.cjs legs U1 to U12 and W1 to W7
affects: [407-08, 407-09, 407-10, 407-11]
tech-stack:
  added: []
  patterns: [typed in-transaction refusal mapped after rollback (StaleSubject precedent), hard (non-soft) ratification branch that throws, test-process fault wraps on module objects]
key-files:
  created:
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/deferred-items.md
  modified:
    - lib/mcp/tools/gate.cjs
    - lib/core/navigation/decision-audit.cjs
    - lib/core/navigation.cjs
    - tests/test-407-commit-door.cjs
decisions:
  - "An override commitment writes no conditions, no open_conditions and no REJECTED_BECAUSE edges, even when a run was answered; only an audited commit carries answer-derived writes"
  - "commitment.rejected is the sorted list of rejected finding ids, beside conditions and open_conditions"
  - "_commitCheck passes any readiness reason through as it is (a missing draft gives commit_unknown, the 407-03 door input code); a subject that is not a door draft id gives audit_required"
  - "A commit refusal adds a next field: draw_findings for audit_unanswered, draw_commit with override no_audit for audit_attempts_exhausted, open for commit_confirmed_elsewhere, else draw_commit"
metrics:
  duration: "about 40 minutes of edits; the flake isolation runs added about 30 minutes"
  completed: 2026-12-11
  tasks: 2
  files: 4
---

# Phase 407 Plan 06: The commit refusal and the commit branch Summary

An approve of a kind commit card now passes the commit door twice: once before the transaction on a read-only handle, and once inside the transaction beside the stale check, where a failure throws `CommitRefused` and rolls the empty transaction back. On a pass, `_applyRatification` runs `navigation.applyCommit` outside `_softStep`: it confirms the draft and writes `commit_status: committed`, `audit_record_id` or `override`, the revisions and digests at commit, `conditions`, `open_conditions`, one REJECTED_BECAUSE edge per rejected finding and, for an override, one `decision_audit_override` event. Any fault in that branch rolls the whole answer back (persistence_failed, gate still answerable). No flag, setting or environment variable switches the refusal off (Q5).

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | 3fa381cb9 | test | legs U1 to U12; U1 to U9 FAIL, U10 to U12 pass (exemption legs, unchanged behaviour) |
| 1 GREEN | 427957f4e | feat | CommitRefused, _isCommitCard, _commitCheck, _commitCheckAt, _commitRefusedResponse; pre-transaction check, in-transaction throw, catch mapping |
| 2 RED | 93251ba84 | test | legs W1 to W7; 6 FAIL, W6 passes (the list already reads door drafts only) |
| 2 GREEN | a4cc1c109 | feat | applyCommit and its navigation wrapper; the commit branch in _applyRatification; response.commitment |

## What was built

- **Refusal (design 4.2 items 1 and 2).** In the gate_answer handler, after the stale block and only for an approve on a commit card: `_commitCheckAt(roomDir, live)` with the same `_answeredInRoom` guard as the stale block, so a replay is not masked. A read failure fails closed (`audit_required`). In `_answerInTx`, after the `StaleSubject` throw: `_commitCheck(db, live)` throws `CommitRefused(reason)`. The catch maps it beside `StaleSubject` to `_commitRefusedResponse`, which returns `{ok: false, reason, gate_id, message, next}` with one plain-English message per code. The gate is not released.
- **Commit branch (design 4.2 item 3, 4.6).** `applyCommit(db, roomDir, {commitId, overrideMode, decisionNodeId, answeredVia, confirmReason})` runs in withRoomTx (it nests). Order: draft open check (`commit_confirmed_elsewhere`), readiness again, `confirmMod.confirmNode(db, draftId, confirmMod.resolveByUser(roomDir), confirmReason)` through the module object, revisions and digests of draft and about node, `updateDoorProps`, REJECTED_BECAUSE edges with `properties: {reason}` (enum checked), override event with `dedupe_key decision_audit_override:<commit_id>`. Every failure throws. confirm-node.cjs is not edited.
- **Placement.** The branch sits directly after the decision node write check and the `gate_confirm_decision` soft step, before the `gate_promote_subject` soft step (which returns `kind_not_general` for a commit card, as before). `applied.commitment` starts null; the response adds `commitment` only when it is set.

The 5 lines above the one `navigation.applyCommit(` call (gate.cjs line 868), showing it is not inside a `_softStep(` call:

```
        const draftPrefix = navigation.decisionAuditConstants().DRAFT_PREFIX;
        const draftId = (live.card && typeof live.card.subjectNodeId === 'string') ? live.card.subjectNodeId : '';
        if (!draftId.startsWith(draftPrefix) || draftId.length === draftPrefix.length) {
          throw new Error('the commit card has no door draft subject');
        }
        applied.commitment = navigation.applyCommit(db, roomDir, {
```

## Acceptance checks (PROVEN, run 2026-12-11)

- `node tests/test-407-commit-door.cjs`: 38 ok (T1 to T19, U1 to U12, W1 to W7), `passed=38 failed=0`, exit 0.
- `grep -c "class CommitRefused" lib/mcp/tools/gate.cjs`: 1. `grep -c "instanceof CommitRefused" lib/mcp/tools/gate.cjs`: 1.
- `grep -cE "process\.env\.[A-Z_]*(COMMIT|AUDIT)" lib/mcp/tools/gate.cjs lib/core/navigation/decision-audit.cjs`: 0 and 0.
- `grep -n "navigation.applyCommit(" lib/mcp/tools/gate.cjs`: one line (868), not inside `_softStep(`.
- `git diff fc2192ec1 -- lib/core/navigation/confirm-node.cjs | wc -l`: 0.
- No em or en dash in any added line. decision-audit.cjs still requires no lib/mcp, Brain or network module.
- No tool description or input schema changed: test-270, test-267 registration and test-384 exit 0.

## Test results

BEFORE at 009e27592 (task start), AFTER-1 at 427957f4e (Task 1), AFTER-2 at a4cc1c109 (Task 2). Exit codes.

| Test | BEFORE | AFTER-1 | AFTER-2 | Note |
|------|--------|---------|---------|------|
| tests/test-407-commit-door.cjs | 0 (19 ok) | 0 (31 ok) | 0 (38 ok) | |
| tests/test-369-gate-hardening.cjs | 0 | 0 | 0 | |
| tests/test-369-gate-recovery.cjs | 0 | 0 | 1, then 0 on rerun | flake, see below |
| tests/test-369-gate-mirror.cjs | 0 | 0 | 0 | |
| tests/test-369-human-only.cjs | 0 | 1, then 0 and 1 on reruns | 0 | flake, see below |
| tests/test-238-chosen-validation.cjs | 0 | 0 | 0 | |
| tests/test-237-approve-executes.cjs | 1 | 1 | 1 | pre-existing (red at a55a93080^) |
| tests/test-345-gate-ratify.cjs | 1 | 1 | 1 | pre-existing (red at a55a93080^) |
| tests/test-354-gate-subject-promotion.cjs | 0 | 0 | 0 | |
| tests/test-355-gate-opportunity-promotion.cjs | 0 | 0 | 0 | |
| tests/test-400-domain-gate.cjs | 1 | 1 | 1 | G9 red since 407-04 (deferred-items.md item 1) |
| tests/test-av2-answered-via.cjs | 0 | 0 | 0 | |
| tests/test-365-baseline.cjs | 0 | | 0 | |
| tests/test-367-card-ledger.cjs | 0 | | 0 | |
| tests/test-367-catchup-cli.cjs | 0 | | 0 | |
| tests/test-367-catchup-mcp.cjs | 0 | | 0 | |
| tests/test-270-tool-schema-budget.cjs | 0 | | 0 | |
| tests/test-267-mcpv2-registration-api.cjs | 0 | | 0 | |
| tests/test-384-s7-mcp-start.cjs | 0 | | 0 | |
| tests/test-407-decision-audit-core.cjs | 0 | | 0 | |
| tests/test-149-navigation-only-invariant.cjs | 0 | | 0 | |
| tests/test-365-ladder-fence.cjs | 0 | | 0 | |
| tests/test-i2x-t2-node-write-back.cjs | 1 | | 1 | pre-existing (red at a55a93080^) |

Extra AFTER-2 runs, exit 0: test-407-door-events, test-navigation-chokepoint-hook. The pre-commit hook passed on every commit.

**Flake isolation (PROVEN).** Both flaking suites fail with "database is locked" from the test's own reader while the daemon or shell writes; the 407-06 code does not run on those legs (general claim cards; leg 5 returns stale_subject before the commit check). In a clean worktree, test-369-gate-recovery failed 6 of 8 runs at base code (3fa381cb9) and 3 of 8 with the 407-06 code; test-369-human-only passed 3 of 3 at base and 3 of 3 with the change. No gate suite turned from pass to fail because of this plan.

## Deviations from Plan

None in behaviour. Build notes:
- `gate.cjs` derives the commit id with `decisionAuditConstants().DRAFT_PREFIX` (navigation.cjs exports no `commitIdOfDraft` wrapper); this is the plan's stated route.
- `applyCommit` accepts `decisionNodeId` as the plan's signature names it, but does not use it: design 4.6 targets each REJECTED_BECAUSE edge at the decision node of the reason answer, which readiness returns per finding.
- The test file header line now names the 407-06 legs (in a4cc1c109).

## Gap rules chosen (the design does not state these; report to the main session)

1. Override commitments write no conditions, no open_conditions and no REJECTED_BECAUSE edges, even when an earlier run was answered. The override means the record does not count, so nothing derived from it is written. An earlier reject answer stays in the room as its anchor and its reason decision node.
2. `commitment.rejected` is a sorted list of finding ids. Lists sort as strings, so `finding:<run>:10` sorts before `finding:<run>:2`.
3. `_commitCheck` passes the readiness reason through as it is; for a commit card whose draft row is missing that is `commit_unknown` (a 407-03 door input code, not a design 4.2 code). No leg reaches it.
4. The refusal response adds a `next` field (the 407-04 draw_commit precedent).

## Known Stubs

None.

## Threat Flags

None beyond the register. T-407-23 is mitigated by U8 (and by the open-draft check inside applyCommit), T-407-24 by W3 and W4, T-407-25 by W2 and W7, T-407-27 by U1 to U10. T-407-26 stays accepted (W2 records answered_via mcp_relayed).

## TDD Gate Compliance

3fa381cb9 (RED) before 427957f4e (GREEN); 93251ba84 (RED) before a4cc1c109 (GREEN). No refactor commit. U10 to U12 and W6 pass at RED by design: they prove behaviour that must not change.

## Report

STATUS: DONE. Both tasks are done and every acceptance criterion is met.
CHANGED: 3fa381cb9, 427957f4e, 93251ba84, a4cc1c109; this SUMMARY, deferred-items.md, STATE.md and ROADMAP.md in the docs commit.
VERIFIED: test-407-commit-door 38 ok exit 0; the gate suites, the 367 card-leg suites, test-365-baseline and the wire pins keep their BEFORE result (table above); the greps above.
UNVERIFIED: the commit through a live MCP client in Claude Code or Desktop (in-process capture server only); a commit through a mirror of a commit card answered in the shell (the branch reads the mirror's card subject and override_mode; no leg drives it end to end).
RISKS: test-400-domain-gate G9 is red since 407-04 (not this plan; deferred-items.md item 1). Two gate suites flake with "database is locked" under load (deferred-items.md item 2). The 4 gap rules above are build choices the design does not state.
NEXT: Execute plan 407-07 (kill-test arms), or fix the test-400-domain-gate G9 pin in a quick task first.

## Self-Check: PASSED

- FOUND: lib/mcp/tools/gate.cjs (class CommitRefused, navigation.applyCommit call), lib/core/navigation/decision-audit.cjs (function applyCommit), lib/core/navigation.cjs (applyCommit wrapper), tests/test-407-commit-door.cjs (U1 to U12, W1 to W7)
- FOUND commits: 3fa381cb9, 427957f4e, 93251ba84, a4cc1c109
- No commit of this plan deletes a tracked file.
