---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 02
subsystem: gate tools and the commit door (door 1, door 2, reserved dedupe prefixes)
tags: [minto, opportunity-mode, or-1, part-9, part-3, commit-door, gate-render, memory-event]
requires: []
provides:
  - "door 1: _promoteCardSubject confirms an opportunity only at lifecycle qualified, explored or promoted (subject_skip_reason opportunity_not_qualified)"
  - "_maybeLogGateOutcome skips an approve on an unqualified opportunity; a reject is still logged (CTO-31)"
  - "gate_render turns elicitation off for gate ids with prefix opp-pyramid- (CTO-32)"
  - "gate.cjs _internal.OPPORTUNITY_CONFIRM_LIFECYCLES"
  - "door 2: openCommitDraft and commitReadiness refuse about_node_not_qualified, before the override branch (CTO-28)"
  - "decision-audit.cjs QUALIFIED_OPPORTUNITY_LIFECYCLES and opportunityNotQualified (exported)"
  - "COMMIT_REFUSAL_MESSAGES.about_node_not_qualified and next 'qualify the opportunity'"
  - "RESERVED_DEDUPE_PREFIXES gains gate_raised: and opportunity_pyramid_filed: (CTO-12, CTO-13)"
  - "tests/test-408-doors.cjs legs D1-1 to D3-8 (T16, T17, T22)"
affects: [408-07]
tech-stack:
  added: []
  patterns: ["one lifecycle set per door, checked equal by a test leg (D2-8)", "pinned call-site map measured by a scanner inside the test (T22)"]
key-files:
  created:
    - tests/test-408-doors.cjs
  modified:
    - lib/mcp/tools/gate.cjs
    - lib/core/navigation/decision-audit.cjs
    - lib/mcp/tools/graph.cjs
    - commands/commit.md
    - skills/commit/SKILL.md
    - tests/test-355-gate-opportunity-promotion.cjs
    - tests/test-365-floor-gate.cjs
    - tests/test-407-door-events.cjs
decisions:
  - "The commit.md sentence is an indented continuation line under item 1, so the numbered list keeps its numbers"
  - "D2-9 reaches the answer-time readiness check by recording the about node's current revision on the live ledger entry (test-only); without it the approve answers stale_subject first, which the leg also asserts"
  - "opportunityNotQualified is exported next to QUALIFIED_OPPORTUNITY_LIFECYCLES (plan 408-07 can reuse it)"
metrics:
  duration: "about 50 min"
  completed: 2026-12-11
  tasks: 3
  files: 9
---

# Phase 408 Plan 02: Doors and reserved keys Summary

Both candidate doors of OR-1 are closed with tests. A general card approve now confirms an opportunity only at lifecycle `qualified`, `explored` or `promoted`; the commit door refuses an unqualified opportunity as its about node at open and at readiness, also in override mode, with one plain message and the next step. The public `memory_event` tool refuses the `gate_raised:` and `opportunity_pyramid_filed:` prefixes, filing cards (`opp-pyramid-`) never take the inline elicitation rung, and the 13 files that call `confirmNode` or `promoteNodeStatus` in `lib/` are pinned.

Plan start commit (BASE): `655572794`. Preflight: `bash scripts/rollback-checkpoint list` showed `minto-opportunity-mode open` (start 1a3cf8da9c2f). `git status --porcelain` on every file of the plan printed nothing before the first edit. Files left by another session and not staged: `.planning/.mindrian/last-cascade.json` (M), `.planning/debug/379-1-1-10-large-room-drain-clock-breach.md`, `.planning/debug/beta-97-test-sweep-2026-11-28.md`, `mcp-server-brain/` (untracked).

## Task 1: door 1, the outcome-log skip, the opp-pyramid- switch (MOM-03, MOM-05)

- RED ccc1a194e: legs D1-1 to D1-6 and test-355 Case F. D1-1, D1-2, D1-5, D1-6 failed (`passed=2 failed=4`); test-355 `PASS: 35 FAIL: 4` (Case F).
- GREEN b811a9922: `OPPORTUNITY_CONFIRM_LIFECYCLES` (frozen) and `_opportunityQualified(propertiesText)` in gate.cjs. `_promoteCardSubject` selects `properties` and returns `opportunity_not_qualified` for an opportunity row right after the type check. `_maybeLogGateOutcome` returns on an approve for an unqualified opportunity (after the verification check); reject logging and the defer return are unchanged. `gate_render` sets `elicitation: false` when `gate_id` starts with `opp-pyramid-`. Pin moves: test-355 Case A and test-365 G6 mint at `lifecycle: 'qualified'`; the mintOpportunity helper takes an optional lifecycle. Case B is unedited (no diff hunk inside lines 190 to 220).
- D1-5 result: on the elicitation-capable capture server (surface cli) the `opp-pyramid-0123456789ab-c1-a1` card returned a non-elicitation renderer, no inline answer, 0 elicitInput calls, and a raise row readable by `navigation.readRaisedGate`; the control card on the same server returned renderer `elicitation` and 1 elicitInput call.

| Test | BEFORE (BASE) | AFTER (b811a9922) |
|------|------|------|
| test-408-doors | absent; RED `passed=2 failed=4` | 0 (`passed=6 failed=0`) |
| test-355-gate-opportunity-promotion | 0 (`PASS: 33`) | 0 (`PASS: 39 FAIL: 0`) |
| test-365-floor-gate | 0 (`PASS: 59`) | 0 (`PASS: 59 FAIL: 0`) |
| test-354-gate-subject-promotion | 0 (27/0) | 0 (27/0) |
| test-365-baseline | 0 (7/0) | 0 (7/0) |
| test-369-gate-raised | 0 (11/0) | 0 (11/0) |
| test-369-gate-hardening | 0 (20/0) | 0 (20/0) |
| test-400-cause-effect-axis | 0 (6/0) | 0 (6/0) |
| test-270-tool-schema-budget | 0 (5/0) | 0 (5/0) |
| test-384-s7-mcp-start | 0 (ALL PASS) | 0 (ALL PASS) |
| test-267-mcpv2-registration-api | 0 (`PASS=100`) | 0 (`PASS=100`) |

Acceptance: `git diff 655572794 -- lib/mcp/tools/gate.cjs | grep -E "^[-+].*description:" | wc -l` prints 0; `grep -c "opp-pyramid-" lib/mcp/tools/gate.cjs` prints 2.

## Task 2: door 2 and the commit.md sentence (MOM-04)

- RED e51ba655a: legs D2-1 to D2-9; D2-1, D2-2, D2-4, D2-5, D2-7, D2-8, D2-9 failed (`passed=8 failed=7`). On the old code the D2-9 approve recorded an override commitment about a parked opportunity (`commitment.mode override`).
- GREEN 6817c327d: `QUALIFIED_OPPORTUNITY_LIFECYCLES` (frozen, outside CONSTANTS) and `opportunityNotQualified(row)` in decision-audit.cjs. `openCommitDraft` refuses `about_node_not_qualified` right after `about_node_unknown`, inside the transaction. `commitReadiness` reads the about node with `readNodeRow` right after `commit_confirmed_elsewhere` and before `o.overrideMode === true`. Both comments updated. gate.cjs: one `COMMIT_REFUSAL_MESSAGES` entry (verbatim text) and one `_commitRefusedResponse` branch (`next: 'qualify the opportunity'`). commands/commit.md Step 1: the sentence as an indented line under item 1. `node scripts/build-skill-mirrors.cjs` overwrote 1 mirror (skills/commit/SKILL.md only); `--check` OK (113 mirrors).

| Test | BEFORE (BASE) | AFTER (6817c327d) |
|------|------|------|
| test-408-doors | RED `passed=8 failed=7` | 0 (`passed=15 failed=0`) |
| test-407-decision-audit-core | 0 (24/0) | 0 (24/0) |
| test-407-commit-door | 0 (44/0) | 0 (44/0) |
| test-407-commit-command | 0 (12/0) | 0 (12/0) |
| test-407-freeze-pin | 0 (all passed) | 0 (all passed) |
| test-407-part8 | 0 (`# fail 0`) | 0 (`# fail 0`) |
| test-270-tool-schema-budget | 0 | 0 |
| test-384-s7-mcp-start | 0 | 0 |
| test-267-mcpv2-registration-api | 0 | 0 |

Acceptance: `grep -c "Qualify the opportunity first, then open a new draft." lib/mcp/tools/gate.cjs` prints 1; the description and COMMIT_DECISION_DESCRIPTION diff count prints 0; the commit.md sentence grep prints 1 for commands/commit.md and 1 for skills/commit/SKILL.md; REFUSAL_CODES length check exits 0; `git diff --name-only 655572794 -- agents/` prints nothing.

## Task 3: reserved prefixes and the pinned confirm call sites (MOM-05)

- RED 5bab01e28: legs D3-1 to D3-8; D3-1 to D3-3 failed (`passed=20 failed=3`), D3-4 to D3-8 passed on the old code (as the plan expects).
- GREEN d6be56328: `RESERVED_DEDUPE_PREFIXES` = `['gate_answer:', 'decision_audit:', 'decision_audit_override:', 'gate_raised:', 'opportunity_pyramid_filed:']` with the CTO-3, CTO-12, CTO-13 comment; memoryEvent is otherwise unchanged. Pin move: test-407-door-events leg R5 lists the five prefixes.

Measured confirm call-site map (scanner of D3-6, measured at 6817c327d, then written into the test):

| File | Sites |
|------|------|
| lib/core/eureka/qualify-opportunity.cjs | 1 |
| lib/core/futures/orchestrator.cjs | 1 (residual) |
| lib/core/lens-engine.cjs | 1 (residual) |
| lib/core/navigation/confirm-node.cjs | 3 |
| lib/core/navigation/decision-audit.cjs | 1 |
| lib/core/navigation/room-birth.cjs | 1 |
| lib/core/navigation/transitions.cjs | 1 |
| lib/core/sensors/sensor-expert-skill.cjs | 1 (residual) |
| lib/core/strategy/goal-gate.cjs | 1 |
| lib/core/temporal/supersession.cjs | 1 |
| lib/mcp/tools/gate.cjs | 3 |
| lib/workflow/memory-governance-closer.cjs | 1 (residual) |
| lib/workflow/selector-decisions.cjs | 1 (residual) |

The map equals the planner's hint list. The scanner walks all of lib/ (also the gitignored lib/wiki/editor-src/node_modules, which holds no match; the result is the same with or without it).

| Test | BEFORE (BASE) | AFTER (d6be56328) |
|------|------|------|
| test-408-doors | RED `passed=20 failed=3` | 0 (`passed=23 failed=0`) |
| test-407-door-events | 0 (`PASSED=14`) | 0 (`PASSED=14 FAILED=0`) |
| test-198-chokepoint-guard.test | 0 (18 assertions) | 0 (18 assertions) |
| test-369-gate-raised | 0 (11/0) | 0 (11/0) |
| test-369-gate-mirror | 0 (10/0) | 0 (10/0) |
| test-369-gate-mirror-shell | 0 (10/0) | 0 (10/0) |
| test-367-catchup-cli | 0 (71/0) | 0 (71/0) |
| test-369-writer-inventory | 0 (`PASS=31 FAIL=0`) | 0 (`PASS=31 FAIL=0`) |

### AFTER table of the guards (rule I.6), at d6be56328

Output in `/tmp/claude-1000/s/295605194505/scratchpad/guards/` (outside the repo).

| Guard | Exit | Summary line | Compared with the 408-01 BEFORE table |
|-------|------|--------------|----------------------|
| `bash tests/run-all-407.sh` | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` (107 s) | same 4 KNOWN labels (job sentences, job sentence lib L6, review lists V1 V2, theo ask compose) |
| `bash tests/run-all-261211-j90.sh` | 0 | `PASSED=22 FAILED=0 SKIPPED=0 KNOWN=1` (33 s) | KNOWN test-i2x-t2-node-write-back as before; the writer-inventory KNOWN is gone (healed by quick 261211-n4v, now PASSED) |
| `bash tests/run-all-261211-k2m.sh` | 0 | `PASSED=24 FAILED=0 SKIPPED=0 KNOWN=1` (47 s) | KNOWN test-386-research-speaker-approval (`RS6: no token`) as before; writer-inventory now PASSED |
| `bash tests/run-all-261211-m7q.sh` | 1 | `PASSED=36 FAILED=1 SKIPPED=0 KNOWN=0` (214 s) | NEW red: leg "decision-audit.cjs and agents/decision-auditor.md unchanged since M7Q_BASE" FAILED. Caused by this plan (6817c327d). |
| `bash tests/run-all-261211-n4v.sh` (added by the main session) | 1 | `PASSED=16 FAILED=2 SKIPPED=0 KNOWN=1` (224 s) | NEW red: the nested run-all-261211-m7q (same cause) and leg "decision-audit.cjs and agents/decision-auditor.md unchanged since N4V_BASE". Caused by this plan (6817c327d). |

Root cause of the two new reds: the quick-task aggregators `tests/run-all-261211-m7q.sh` (line 114 to 118) and `tests/run-all-261211-n4v.sh` (line 98 to 102) hold a scope leg `git diff --quiet <BASE> HEAD -- lib/core/navigation/decision-audit.cjs agents/decision-auditor.md`. The leg was written to prove that the quick tasks did not touch the decision audit ("Phase 407 owns it"). This plan must edit `decision-audit.cjs` (door 2, design 7.2, plan files_modified). `git log 6388ed5d0..HEAD` and `git log 33a621a66..HEAD` on the two paths each list only 6817c327d. `agents/decision-auditor.md` is unchanged (`git diff --name-only 655572794 -- agents/` prints nothing; test-407-freeze-pin passes). Every other leg of both aggregators passes.

The leg was not edited: the aggregators are outside this plan's files, and narrowing the leg changes another task's guard. Proposed fix for the main session: in both aggregators, compare `decision-audit.cjs` over the quick task's own commit range (BASE to the last commit of that quick task, for example 655572794 for n4v) and keep `agents/decision-auditor.md` compared to HEAD; or keep the leg and wrap it as KNOWN with the signature naming Phase 408 plan 02. Plans 408-03 to 408-09 do not list decision-audit.cjs (ASSUMED from the 408-02 plan set; not re-read), so the fix is needed once.

## Deviations from Plan

1. **[Rule 3 - test setup] D2-9 setup.** As written, the D2-9 approve answers `stale_subject`, not `about_node_not_qualified`: the commit card cites the about node as evidence (gate.cjs `_doorDrawCommit`, `evidence = [ready.about_node_id]`), and the lifecycle move bumps its revision through the room change-log triggers, so `_changedSinceMintAt` refuses first. A raw properties update also fires the triggers. The leg now asserts that `stale_subject` answer first (the gate stays answerable), then records the about node's current revision on the live ledger entry (test-only, in memory; this is the case of a card drawn before door 2 existed, design 7.2, R14.18) and approves again: reason `about_node_not_qualified`, the exact message, next `qualify the opportunity`, the draft stays proposed, no `commit_status`. No assertion of the plan was dropped. Commit e51ba655a.
2. **commit.md placement.** The sentence is an indented line under item 1 (not a new list item), so the numbered list keeps 1, 2, 3. `grep -c` prints 1 in both files.
3. **Exported helper.** `opportunityNotQualified` is exported next to `QUALIFIED_OPPORTUNITY_LIFECYCLES`. No test pins the decision-audit export list (test-407 suites pass).
4. **Guard added by the main session.** `bash tests/run-all-261211-n4v.sh` was run as a sixth guard.

## Open acceptance item

Task 3 acceptance: "The guards of rule I.6 end FAILED=0, or every red leg is in the 408-01 BEFORE table with the same signature." Not met: run-all-261211-m7q (FAILED=1) and run-all-261211-n4v (FAILED=2) are red on the decision-audit scope leg, caused by the door 2 edit this plan requires. Not weakened, not fixed here. Reported as NEEDS_HUMAN.

## Known Stubs

None.

## Threat Flags

None. T-408-05 (D1-1, D1-2), T-408-06 (D2-1 to D2-5, D2-9), T-408-07 (D3-1 to D3-3), T-408-10 (D1-5) and T-408-11 (D3-6 to D3-8) are mitigated and tested. T-408-08 and T-408-09 stay accepted residuals (D3-5 shows `gate_closed:` is still accepted).

## Self-Check: PASSED

- FOUND: tests/test-408-doors.cjs (605 lines), lib/mcp/tools/gate.cjs, lib/core/navigation/decision-audit.cjs, lib/mcp/tools/graph.cjs, commands/commit.md, skills/commit/SKILL.md
- FOUND commits: ccc1a194e, b811a9922, e51ba655a, 6817c327d, 5bab01e28, d6be56328
- TDD gates: test(408-02) ccc1a194e before feat(408-02) b811a9922; test e51ba655a before feat 6817c327d; test 5bab01e28 before feat d6be56328

## Report

STATUS: NEEDS_HUMAN
CHANGED: ccc1a194e (test D1), b811a9922 (feat door 1, gate.cjs, test-355 Case A, test-365 G6), e51ba655a (test D2), 6817c327d (feat door 2, decision-audit.cjs, gate.cjs message, commit.md, skills/commit/SKILL.md), 5bab01e28 (test D3), d6be56328 (feat reserved prefixes, graph.cjs, test-407-door-events R5); this SUMMARY in the docs commit.
VERIFIED: node tests/test-408-doors.cjs passed=23 failed=0; test-355 PASS 39 FAIL 0 (Case B unedited); test-365-floor-gate 59/0; test-407 decision-audit-core, commit-door, commit-command, freeze-pin, part8, door-events all exit 0; test-270, test-384-s7, test-267 exit 0; test-369-writer-inventory PASS=31 FAIL=0 (0 new mutation sites); build-skill-mirrors --check OK, only skills/commit changed; REFUSAL_CODES length 9; agents/ unchanged; no description or schema diff; guards run-all-407, j90, k2m FAILED=0.
UNVERIFIED: whether plans 408-03 to 408-09 edit decision-audit.cjs again (ASSUMED no).
RISKS: run-all-261211-m7q and run-all-261211-n4v stay red on the decision-audit scope leg until the main session decides. On candidate opportunities the outcome metric counts rejects and no approves (known skew, CTO-31). A draft opened before door 2 on a candidate is refused at draw and at answer, so it can only be dismissed.
NEXT: NEEDS_HUMAN: accept the door 2 edit as legitimate and narrow the decision-audit scope leg in run-all-261211-m7q.sh and run-all-261211-n4v.sh to each quick task's own commit range, or wrap it as KNOWN?
