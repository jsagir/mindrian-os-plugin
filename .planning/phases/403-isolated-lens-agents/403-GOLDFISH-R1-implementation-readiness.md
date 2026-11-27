---
kind: goldfish report
phase: 403
round: 1
role: implementation readiness, model fable
target: 403-DESIGN.md r1
date: 2026-11-27
result: 1 Blocker, 10 Majors, 5 Minors
verdict: not ready; Plan A needs 5 fixes, Plan B 1 Blocker and 6 Majors
---

# 403 Goldfish round 1: implementation readiness

## Blocker

**B-1. Sections 3.4, 3.5, AC-B2, AC-B4 (slices B2, B4). The resolution state machine is not defined.** The design does not say which outcomes make a finding "settled". The F.8 card gives only "accept as a fix" or "stay open"; no card gives `contested` or `declined`. The F.0 answers (approve, reject, defer) have no map to a ledger outcome. No step says who edits the target between rounds. "Continue one more round" at the cap has no input in `nextAction`. The stop order at round 5 is not stated. The planner cannot write the legs settled, reopen, converge, cap, churn without new design decisions. Fix: add one state table (state, event, next state, source card option) and the fix-application step, and state the stop precedence.

## Major

- **M-1 (3.2, 6: AC-A1 leg L0, AC-B13).** Two tests in tests/ read files in .planning/; .gitignore:97 holds `.planning/*`. The tests fail on a clean clone and in the release gate. Fix: put the probe verdict in data/agent-isolation.json and the 404 contract in a tracked path, or state `git add -f`.
- **M-2 (3.1, A1).** The K5 pass rule is complete only for P1. P3 has no rule for "canary absent". P4 has no pass rule and points to "3.5"; the synthesizer is in 3.4, which ignores P4. P5 mixes `/agents` with the version; `/agents` does not run in `claude -p`; no rule for a version below 2.1.271. "Read plus host tools" in P1 is not defined. The probe agent holds no `connector` or job keys, so risk 3 is not tested. Fix: add one column "pass rule and action on fail" per leg, and one leg with the post-F1 unknown keys.
- **M-3 (3.2, A2, S7 re-base).** tests/test-400-job-sentences.cjs:178-187: one regex does the filter and the count `!== 4`. A second key in the same regex makes the count 5. The form of S7 after F1 is unknown, so "Do not move BASE" is possibly not valid. Fix: state the exact S7 edit against the post-F1 text, with a separate filter for `omitClaudeMd`.
- **M-4 (3.3, B1, S7 with agent 18).** :186 runs `git show c1e496ae8:agents/lens-worker.md`, which throws for a new file; "17 becomes 18" does not make S7 green. Fix: state the rule for a file absent at BASE (named list, no byte compare).
- **M-5 (3.5, 5, B4).** :163-164: S6 pins 12 standalone skills and 4 job keys. The file table gives test-400 to A2 and B1 only; B4 turns S6 red. Fix: add the S6 count 13 and the 4 job keys of the skill to slice B4.
- **M-6 (8 risk 2, A2).** "The planner adds a 1-line rule where it is missing" is an agent body edit; agents, line and position are not named; S7 fails on each body change. Fix: do the check of the 7 agents in the design and list each edit, or state that there is none.
- **M-7 (3.4, B3).** The door has no command to record a failed lens or a retry; `record` reads only a valid lens JSON, so AC-B3 `not_run` is not reachable. Fix: add `record --failed` (or equal) with the retry count; state how the door finds the bound room, the run id format, the ledger file name and the exit codes.
- **M-8 (3.3, 3.5, B1, B4).** Values left to the planner: `layer` value, lens row text (`focus`, `audit_vectors`, `output_rule`), "may cut to 2 rows", the schema validator, the 3 anchor sentences of AC-B13, the skill `connector` state, the `hitl_stages` record, and how the skill detects that no Agent tool exists. Fix: write each value in the design.
- **M-9 (5, 6, B5).** B5 has no acceptance criterion and no test; the flag name is not given. data/subagent-dispatch-grants.json has no grade-grant row, and commands/grade-grant.md shows no Agent or Task token (grep). A new row needs `reviewed_by` navigator. B5 holds a hidden owner action. Fix: add AC-B14 with a test and the flag name, and add the grant row review to section 9.
- **M-10 (3.3 "Grants", risk 6).** The skill dispatch without a grant is a GUESS; "the planner checks this" is a host probe, not a plan task; no slice owns it. Fix: add probe leg P6 (a skill spawns an agent; count the prompts) to A1 or a B0 slice, with a decision rule.

## Minor

- m-1 (3.2): the ledger status value is open; valid values are adopting, no-op, dormant, shipped, superseded. Write `shipped` (or `adopting` until the cut).
- m-2 (3.2, AC-A2): after F1 no comment line holds `---`, so mutation arm L3 is not defined, and "directly after `tools:`" has no test; two agents have `allowed-tools:` after `tools:`. Define L3 as "plant a `# ---` line before the key" and state the position relative to `allowed-tools`.
- m-3 (5, 7): the gates "F1 on main" and "400.2.1 done" have no check command; tests/test-401-frontmatter-split.cjs is not in this tree. Name one command for each gate.
- m-4 (5): A3 waits for 400.2.1, and "close" covers both plans; Plan A has no own close or runner. Add a Plan A close row.
- m-5 (3.5): the F.8 card shows at most 5 rows; nothing says how row 6 and later are resolved. State paging or a second card.

## Owner items (section 9)

- O1: real decision; default (keep siblings) is safe.
- O2: real decision; default (A3 does not run) is safe. A3 does not say how risk 2 applies to the frozen persona-analyst.md.
- O3: real decision; no default stated: B1 to B4 ship a surface with no caller if O3 has no answer. State "B4 does not merge before O3".
- Missing: the grant row review (M-9), and the acceptance of the P2 known limit if MEMORY.md loads.

## Report fields

- STATUS: DONE
- VERIFIED: 403-DESIGN.md, 403-CONTEXT.md, 403-RESEARCH.md; tests/test-400-job-sentences.cjs:120-194; tests/test-391-agent-tools-naming.cjs:40-94, :265-304; 405-DESIGN.md 3.12.2; 2 agent frontmatters; data/capability-ledger.json:495-524; data/subagent-dispatch-grants.json:1-30; commands/grade-grant.md:110-199; .gitignore:97.
- UNVERIFIED: no test run; agents/persona-analyst.md, lib/core/chain-executor.cjs, lib/core/chain-step-dispatcher.cjs, lib/mcp/gate-render.cjs, 400.1-RESEARCH.md:149-154, 401-F1-PLAN-staged.md not read; count pins outside test-400 searched with one pattern only.
- RISKS: M-1 and M-3 to M-5 make the phase runner red on the first commit of A2, B1 and B4. B-1 can make a loop report "converged" with no second review of a fix.
- NEXT: resolve B-1 and M-1 to M-10 in r2, then round 2.
