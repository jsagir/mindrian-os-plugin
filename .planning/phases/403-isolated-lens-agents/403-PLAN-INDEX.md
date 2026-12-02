---
phase: 403-isolated-lens-agents
kind: plan index
date: 2026-11-28
design: 403-DESIGN.md r3.1 (Plan A only; the review loop is deferred, 403-PLAN-B-DEFERRED.md)
facts_from: origin/main at 88c8306e7, read with `git show origin/main:<path>`; the file set of Plan A is byte-equal on work/405-desktop
state_of_phase: every slice is BLOCKED on 2026-11-28
---

# Phase 403 plan index

One row for each slice of Plan A. The plans run in this order, one after the other, on one build branch.

| Slice | Plan file | Base | Depends on | State |
|---|---|---|---|---|
| A1, the K5 probe | 403-01-PLAN.md | BASE: the commit that holds F1 (quick 261127-f1a) on the merged boundary work (quick 261127-bnd). Read with `git show`; no checkout; no code change. Runs in the planning worktree. | F1 in the base | BLOCKED: F1 is in no base. On origin/main 17 of 17 agent files hold a `# ---` line inside frontmatter, and tests/ holds no test-401 file. |
| A2, the key on 7 narrow agents | 403-02-PLAN.md | a fresh worktree and a new branch, cut from BASE | 403-01 (legs V and P1 pass; leg P3 passes or is skipped with a citation; the second reader step is done); F1 in the base | BLOCKED: 403-01 is not run; F1 is in no base. |
| close-A | 403-03-PLAN.md | the tip of 403-02; a new executor context | 403-02 | BLOCKED: 403-02 is not built. |
| A3a, investor and grading | 403-04-PLAN.md | the tip of 403-03 (the same commit as the tip of 403-02) | 403-03; the main session showed the owner value to the owner (a notice, ruling O2) | BLOCKED: 403-03 is not done; the owner value is not shown. |
| A3b, persona-analyst | 403-05-PLAN.md | a commit that holds the tip of 403-04 and the verified work of Phase 400.2.1 | 403-04; Phase 400.2.1 with a VERIFICATION file of status passed; after the build, the pointer update by the 400.2 owner (handoff H1) | BLOCKED: Phase 400.2.1 has no plan (its folder holds only its source file); 403-04 is not done. |

## What blocks, in order

1. The boundary fixes (quick 261127-bnd) are not merged. F1 takes them as its base.
2. F1 (quick 261127-f1a) is not built. Every 403 plan waits for it.
3. The owner value needs the main session and the owner, after leg P2 of plan 403-01. It blocks only plan 403-04.
4. Phase 400.2.1 is not planned. It blocks only plan 403-05.
5. Handoff H1 needs the 400.2 owner. Plan 403-05 stays PARTIAL until the pointer update is recorded.

Observation, not a change: the legs of plan 403-01 use only a scratch plugin and read no agent file of the repo. Its gate on F1 is a rule of the design (OR-14, 403-CONTEXT.md section 2), not a technical need. A start of plan 403-01 before F1 needs a decision of the main session or the owner.

## Order against other work (design section 8)

| Work | Order | Shared files |
|---|---|---|
| quick 261127-bnd | before F1 | none with Plan A |
| 401 F1 | before 403-01 | the 17 agent files (comment lines); leg S7 of tests/test-400-job-sentences.cjs (re-pin) |
| 401 slice 3 | after 403-04 by default | agents/analogy-query-fetcher.md, agents/competitor-watch-fetcher.md, agents/investor.md, agents/grading.md; leg S7 |
| 401 slice 5 | after 403-02 by default | tests/test-400-job-sentences.cjs (count pins) |
| 401 slice 7 | after 403-02 by default | agents/dominant-design-researcher.md, agents/analogy-query-fetcher.md (description); leg S7 |
| 402 slice 4 | after 403-02 by default | data/capability-ledger.json (other rows) |
| Phase 400.2.1 | before 403-05 | agents/persona-analyst.md only when 400.2.1 changes its tools |
| the 400.2 owner | after the insert of 403-05, before 403-05 closes | tests/test-4002-review-lists.cjs and 400.2-OWNER-REVIEW.md (the pointer; not edited by a 403 plan) |

Rule: a 403 plan never runs at the same time as a work of this table that shares a file with it. The work that merges second rebases. When the main session reverses a default order, the 403 plans still hold: their rules are relative, and Task 0 of each plan records the state of its base.

## Gate runner

`bash tests/run-all-403.sh` (made by plan 403-02). 11 legs:

1. `node tests/test-403-omit-claudemd.cjs`
2. `node tests/test-400-job-sentences.cjs`
3. `node tests/test-391-agent-tools-naming.cjs`
4. `node tests/test-363-runner-contract.cjs`
5. `node tests/test-361-agent-contract.cjs`
6. `node tests/test-265-capability-ledger-schema.cjs`
7. `node scripts/build-connector-registry.cjs --check`
8. `node scripts/build-orchestration-projection.cjs --check`
9. `node scripts/check-shape-declaration.cjs`
10. `node scripts/run-harness.cjs --check`
11. `node scripts/build-dist-bundles.cjs --check-stale`, as a known-red leg with the signature `dist bundle STALE` (PROVEN red at the base; Plan A does not rebuild dist)

Green means: exit 0, FAILED=0, SKIPPED=0, KNOWN 1 (leg 11) or 0.

## Actions of the main session that the plans need

- Give each executor its base as a full sha (BASE, TIP, BASE4, BASE5).
- Make the 403 build worktree and its branch from BASE. Place the planning files that each plan names in that worktree, at the same relative paths.
- After 403-01, 403-03, 403-04 and 403-05: read the host transcripts as the second reader.
- After leg P2 of 403-01: measure the owner value and show it to the owner in the conversation only. It goes in no file.
- File the room copy of 403-PROBE.md.
- Scan each SUMMARY, then stage it by its explicit path.
- After the insert of 403-05: give handoff H1 to the 400.2 owner, then start the resume step.
- Not done by the planner (no git write and no write outside this folder was allowed): the plan list of Phase 403 in .planning/ROADMAP.md, and the commit of the files of this folder.

## Notes for other planners (design section 8.1)

- 401 slices 3 and 7: after plan 403-02, leg S7 holds a pre-pass for the listed agents. A re-pin keeps it.
- 402 slice 4: 402-DESIGN.md gives its new ledger entry the status `active`. The enum of tests/test-265-capability-ledger-schema.cjs is dormant, adopting, shipped, superseded, no-op. That schema test is leg 6 of the 403 runner.
- The one version cut (OR-51): the ledger row `omitclaudemd-agent-frontmatter` changes from `adopting` to `shipped` at the cut. No 403 plan makes that edit.
