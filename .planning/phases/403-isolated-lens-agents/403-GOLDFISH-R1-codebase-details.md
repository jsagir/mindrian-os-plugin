---
kind: goldfish report
phase: 403
round: 1
role: codebase details, model fable
target: 403-DESIGN.md r1
date: 2026-11-27
result: 0 Blockers, 5 Majors, 6 Minors
---

# 403 Goldfish round 1: codebase details

Each finding is PROVEN by a file read unless marked GUESS. No test was run.

## Major

**M1. Sections 3.3, 5, 6 (B1, B4).** Claim: the count pins that move are "S7: count 17 becomes 18". A new agent and a new standalone skill break more pins:
- tests/test-400-job-sentences.cjs:164 (S6, `STANDALONE.length, 12`), :176 (S7), :306 (F1, `skills: 12, agents: 17`), :367 (F3, `skills 12/12, agents 17/17`).
- tests/test-400-job-sentence-lib.cjs:279 (same string).
- tests/test-400-review-lists.cjs:265-266 (`sentences-standalone-skills: 12`, `sentences-agents: 17`), and V1 compares the review file lists with the computed set.
Fix: name these 3 test files and 7 pins in the file table, B1 for the agent count and B4 for the skill count.

**M2. Sections 3.3, 5.** No description budget effect is named. tests/test-400-description-budget.cjs:111 asserts the file set of commands, skills and agents equals the fixture set; :115 asserts the total is not above the base total. tests/fixtures/400/description-bytes-baseline.json is written only from base c1e496ae8 (:56-72). agents/lens-worker.md and skills/review-loop/SKILL.md fail B1 twice. Fix: add this test and its fixture to the file table with a written re-base rule.

**M3. Sections 3.3, 5.** Claim: "test-391 `APPLIED_TOOLS` gains one row." tests/test-391-agent-tools-naming.cjs:355 fails when the row count is not 13. Line :348 runs `ruleA13(tl, ALLOWED_BEFORE[name] || [])`; lens-worker has no `ALLOWED_BEFORE` row, so Read, Grep and Glob each fail A13. Fix: state the 3 edits (row, count 13 to 14, an A13 exemption or a second map for agents born after 391), or pin lens-worker tools only in tests/test-403-lens-worker.cjs.

**M4. Section 9 O3, 5 (B5).** Claim: grade-grant "already runs 7 reviewers and one judge"; a grant row is "+1 row if needed". commands/grade-grant.md:34-39 allowed-tools holds Read, Write, Bash, Glob, AskUserQuestion; no Agent or Task token; no `subagent_type` literal. data/subagent-dispatch-grants.json has 12 rows, none for grade-grant. lib/core/eureka/grade-grant-examine.cjs:46-54 says the default cell dispatch is mechanical and gives a stub unless the host command wires a live agent return. The panel runs through `runCellFanout`, the same engine that R-6 shows calls no agent. Fix: correct O3; state that the adopter needs a new Agent token, a new navigator-reviewed grant row and a pass of tests/test-265-swarm-task-grant.cjs, or choose an adopter that already dispatches (grade, deep-grade).

**M5. Section 3.2.** Claim: each of the 8 agents "returns structured data from inputs that arrive in its dispatch prompt", class "narrow". agents/grant-reviewer.md:10-11 declares `hitl_shape: "F.8"`; :21-31 is wired (`connects_to_spine: true`); :33 says it closes with an F.8 fork; :55-56 and :64-68 say it reads LOCAL room content with Read and Glob, and role (b) gives a holistic verdict. It is a reviewer of the same class as the O2 agents. Fix: move grant-reviewer to slice A3 (owner item O2) or give a separate reason for it.

## Minor

- m1 (3.2): S7 line :185 fails when removed lines are not exactly 4. Say the omitClaudeMd filter is a separate pass after the 4-line count.
- m2 (3.2): agents/dominant-design-researcher.md:6-11 and agents/research-lane-analyst.md:6-10 hold comment lines before `tools:`, and `allowed-tools:` follows `tools:` (:17, :13). State the rule as "after the last list key, before the first line that holds `---`"; say where the line goes for these 2 files.
- m3 (6, AC-A4): test-391 `APPLIED_TOOLS` covers 13 agents; it does not pin research-lane-analyst or dominant-design-researcher. Their pins are tests/test-363-runner-contract.cjs:372-373 and tests/test-361-agent-contract.cjs. Add both tests to AC-A4.
- m4 (3.2): tests/test-265-capability-ledger-schema.cjs:41 gives the status enum: dormant, adopting, shipped, superseded, no-op. Write `shipped` (or `adopting` before release).
- m5 (3.3): tests/test-347-reviewer-honesty.cjs pins the dispatch directive (:85, agent name, null verdict), not the return shape. No test holds `criteria_checked` or "Return Contract". Correct the sentence.
- m6 (RESEARCH R-3, R-5): R-3 row "all other 10: tools at 7 or 12" includes reverse-salient-agent, which has no `tools:` (line 12 is `skills:`). R-5 omits commands/research.md:502 (research-lane-analyst; agent name a GUESS from a count grep), commands/persona.md:172, :232, :352, commands/trending-to-absurd.md:95-108, commands/act.md:455, commands/mos-reason.md:178. Also: data/agent-isolation.json shares a name with tests/test-363.1-agent-isolation.cjs, where "isolation" means `isolation: worktree`; choose a distinct name.

## Reuse check

- No existing module holds finding ids, a clean-round rule or a round cap. The new lib module duplicates nothing found.
- `FAN_IN_REDUCERS` (lib/core/chain-executor.cjs:421-429) is not usable for dedupe. No reuse gap.

## Citations confirmed

chain-executor.cjs:380 `_dispatchFanOut` (stub dispatchCell :392-394), :437 `_applyFanIn`, :628-669 guard; chain-step-dispatcher.cjs:440-453; tension-map.cjs:74; gate-render.cjs:76, :286; selector-dispatcher.cjs:347; review-contract.cjs:173, :202, :367; capability-ledger.json:511-517; test-400-job-sentences.cjs:127, :174-190; test-391:46-60, :86, :279-280 (`omitClaudeMd` is in SUPPORTED); chain-step-reviewer.md:10-32, :36-37, :59-78; 17 agent files, 0 set omitClaudeMd, all `model: inherit`; grants file 12 rows; lib/hmi/shape-contract-v2.cjs absent; tests/test-401-frontmatter-split.cjs absent.

## Report fields

- STATUS: DONE
- UNVERIFIED: no test run; 405-DESIGN 3.12.2, 400.1, 400.2 and 401 planning citations not opened; whether skill mirrors of dispatching commands carry an Agent token; host behaviour of `omitClaudeMd`.
- RISKS: B1 and B4 go red in 5 test files that the design does not name (M1, M2, M3). The O3 adopter has no dispatch path today (M4). A2 can remove the user rules from a reviewer that reads room content without the O2 ruling (M5).
- NEXT: revise sections 3.2, 3.3, 5, 6 and O3 for M1 to M5, then round 2.
