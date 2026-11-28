---
kind: scope and build order of CUT 1 (documents only; no code change; no git write command)
date: 2026-11-28
rulings: "OR-56: cut 1 = Phases 400.5, 401, 402, 403, 404, only the parts that do not depend on a Phase 405 slice or on the owner's Desktop session; cut 2 = Phase 405 and every part that waits on it. OR-57: all of Phase 403 is in cut 1, with plans 403-04 and 403-05; Phase 400.2.1 joins cut 1; the Larry-extended work comes in only as far as a 403 plan needs it. OR-58: the 400.2.1 verification passes only after one live deep persona run by the owner; the rulings store schema 2 break is accepted and the CHANGELOG states it."
also_read: "405-CONTEXT.md: THE STAGING BRANCH, OR-45, OR-47, OR-53, OR-54, OR-55"
version_of_cut_1: "2.0.0-beta.97 (tag v2.0.0-beta.97)"
snapshot: "origin/main 88c8306e7 (2.0.0-beta.96). stage/400.5-405 db8610775. work/401-f1 db8610775 (0 commits). fix/261127-boundary 7d821bc03. work/402-cardfire-startcap 2d6933754. work/400.5-icm-routed-hooks 93b6550d3. work/400.2.1-persona-defects b999d160c. work/405-desktop 2e935301f."
marks: "PROVEN = read in a file or in a read-only git command of this step. CITED = a planning file says it. ASSUMED = inference. UNVERIFIED = not run."
protocol: "$HOME/.claude/protocols/agent-interaction-protocol.md applies."
---

# CUT 1: scope and build order

## 0. Facts that changed during this step (read first)

- The staging branch moved while this file was written. At the start its tip was 0901b2768 (card-fire fix only). At the end its tip is db8610775: the boundary fixes are merged, with their follow-up fix. PROVEN (`git merge-base --is-ancestor fix/261127-boundary stage/400.5-405` exits 0).
- UNVERIFIED by this step: that the gates were run again on db8610775 after that merge.
- The branch `work/401-f1` and its worktree `$HOME/dev/MindrianOS-Plugin-f1` now exist at db8610775, with 0 commits. PROVEN.
- OR-57 and OR-58 came during this step. Phase 400.2.1 and plans 403-04 and 403-05 are IN cut 1.
- Cut 1 takes the version 2.0.0-beta.97, not 2.0.0-beta.96. Section 4.1 holds the proof.
- Three dependency claims of the inputs do not hold in the plan files. See 1.4.

## 1. Scope

State words: BUILT, BUILT IN PART, READY, READY WITH CHANGES, BLOCKED (by a named item inside cut 1).
"Stage tip" = the tip of the local branch `stage/400.5-405` (worktree `$HOME/dev/MindrianOS-Plugin-stage`).

### 1.1 IN cut 1

| # | Phase | Plan or part | Plan file | State today | Base on the staging branch | Dependency check in the plan file |
|---|---|---|---|---|---|---|
| 1 | quick (OR-33) | Boundary fixes | .planning/quick/261127-bnd-boundary-fixes/261127-bnd-PLAN.md | BUILT, merged at db8610775. Follow-up fix (one read rule for every file flag) is in: commits 0b4338ddc, 7fc917334, 7d821bc03 | origin/main 88c8306e7 | `depends_on: []`. PROVEN |
| 2 | 402 | Slice 1 (K4 card-fire fix) and slice 2 (F2 session-start cap check) | quick 261127-k4f (plan and SUMMARY are on the staging branch); 402-K4F-PLAN-ADDENDUM.md | BUILT, merged at f1906f287. Follow-up (lock wait 50 attempts, load arm) merged at 0901b2768 | origin/main 88c8306e7 | Index row: depends on none. PROVEN |
| 3 | 401 | F1 frontmatter fix, with the build of slice 3a (rule A1) | 401-F1-PLAN-r3.md | READY WITH CHANGES. The checker edits C1 to C4 are appended and binding. The plan check ran at boundary commit e0269b08d, before the follow-up. The branch and the worktree exist; no commit yet | stage tip db8610775. It holds both needed stages (PROVEN by ancestry) | `depends_on`: boundary fixes and card-fire fix merged into the staging branch. Task 0 accepts "10 or more" boundary commits, so the follow-up does not stop it. PROVEN |
| 4 | 401 | 401-01 keep-list guard and measuring script | 401-01-PLAN.md | BLOCKED by F1 | stage tip after F1 | No 405 file, no owner step. The plan names "F1 plan r2"; its preflight checks files, not a commit count. PROVEN |
| 5 | 401 | 401-02 remove mcp-server-brain, first dist regeneration | 401-02-PLAN.md | BLOCKED by 401-01. One open item: PA-1 (see 3.1) | stage tip after 401-01 | "It edits no 405 file" (plan line 115). It accepts both forms of the F1 runner leg (line 416). PROVEN |
| 6 | 401 | 401-03a live check AC3a.4 | 401-03a-PLAN.md | BLOCKED by F1. `autonomous: false` | stage tip after F1 | It needs one terminal session with a logged-in host. No Desktop app. It changes no tracked file. PROVEN |
| 7 | 402 | 402-07 hook stdout shape test (K3) | 402-07-PLAN.md | READY WITH CHANGES: 1 change. The plan says "cut from origin/main after the Group A merge". The base is the stage tip (Group A is there) | stage tip db8610775, or later | Depends on slices 1 and 2 only. Its prompt leg prints SKIP until the 400.5 dispatcher is the one prompt hook. PROVEN |
| 8 | 400.5 | Plan 01 census and load harness | 400.5-01-PLAN.md (worktree `$HOME/dev/MindrianOS-Plugin-4005`) | BUILT (3 commits on work/400.5-icm-routed-hooks). The branch is idle and 10 commits behind origin/main | commit 6d3bd9345 | PROVEN |
| 9 | 400.5 | Plan 02 dispatcher and turn marker | 400.5-02-PLAN.md | READY WITH CHANGES (the 3 changes of 1.5). It waits for F1 on its base (staging decision) | stage tip after F1, merged into the 400.5 branch | No 405 slice. No Desktop step. No shared file with the boundary fixes or the card-fire fix (PROVEN by file lists) |
| 10 | 400.5 | Plan 03 classifier deadline check | 400.5-03-PLAN.md | READY WITH CHANGES (same). No shared file with plan 02 | the same | PROVEN |
| 11 | 400.5 | Plan 04 one hook entry, census pins, runner | 400.5-04-PLAN.md | BLOCKED by plans 02 and 03. One more change when 400.2.1 is on its base (see 1.7 item 5) | the 400.5 branch after 02 and 03 | It shares 4 files with Phase 400.2.1 and 3 files with the branch of Phase 367. PROVEN |
| 12 | 400.5 | Plan 05 live load test | 400.5-05-PLAN.md | BLOCKED by plan 04. Live run on the owner's machine | the 400.5 branch after 04 | The plan says "steps that need the owner's live CLI: none". A host that does not start gives a stop for the owner. A failed arm returns NEEDS_HUMAN. PROVEN |
| 13 | 400.2.1 (OR-57) | Persona deep-run defect fixes S3 to S10 | No PLAN.md file. 400.2.1-DESIGN.md (round 3), 400.2.1-RESEARCH.md, 400.2.1-SUMMARY.md in the worktree `$HOME/dev/MindrianOS-Plugin-40021`, folder .planning/phases/400.2.1-persona-deep-run-defects-from-the-first-live-run-critical-bu/ | BUILT IN PART, assessment pending (another agent assesses it now). 13 commits on work/400.2.1-persona-defects. No VERIFICATION file (PROVEN). OR-58: `status: passed` only after one live deep run by the owner | Not on the staging base: merge-base a594a682d, 208 commits behind origin/main. The branch must be brought onto the staging base: a merge of the staging branch into it, or a rebuild of its commits on a new branch cut from the stage tip. The assessment makes the choice | Its DESIGN and SUMMARY name no 405 slice and no Desktop step (PROVEN: 0 mentions). Shared files: 1.7 |
| 14 | 403 | 403-01 K5 probe | 403-01-PLAN.md | BLOCKED by F1. This is a rule of the design, not a technical need (index, observation) | read with `git show`; no checkout | No 405 slice. It runs `claude -p` with a scratch plugin. PROVEN |
| 15 | 403 | 403-02 key on 7 narrow agents | 403-02-PLAN.md | BLOCKED by 403-01 and F1 | a new branch from the stage tip after F1 | PROVEN |
| 16 | 403 | 403-03 close-A | 403-03-PLAN.md | BLOCKED by 403-02 | tip of 403-02 | PROVEN |
| 17 | 403 | 403-04 investor and grading | 403-04-PLAN.md | BLOCKED by 403-03. The owner value is a notice that the main session shows; it blocks nothing else (OR-57) | tip of 403-03 | Task 0 stops when the prompt lacks the sentence "the owner value was shown to the owner on <date>". PROVEN |
| 18 | 403 (OR-57) | 403-05 persona-analyst | 403-05-PLAN.md | BLOCKED by 403-04 and by Phase 400.2.1 (row 13). After its build it stays PARTIAL until the pointer update of handoff H1 | a commit of the 403 branch that holds 403-04 and the verified work of 400.2.1 | Task 1 Step 3 needs a VERIFICATION file with `status: passed` in the 400.2.1 folder. PROVEN |
| 19 | 404 | 404-00 (S0) pilot row read and check G-PWS | 404-00-PLAN.md | READY. Task 2 needs the network: at most 4 Theo calls with a generic framework name | stage tip (the plan needs none of the 3 first stages) | "Phase 405: 0 files of this plan". PROVEN |
| 20 | 404 | 404-01 Part A (Tasks 0 to 2) step reader, own text loader, label, recipe table, runner | 404-01-PLAN.md | BLOCKED by 404-00 | lane commit with 404-00 | "Part A needs no file of Phase 405" (plan line 91). PROVEN |
| 21 | 404 | 404-03 Part A (Task 1) guard arm | 404-03-PLAN.md | READY. Index order: after 404-01 Part A, for the runner file only | stage tip | PROVEN |
| 22 | 404 | 404-07 Part A (Task 1) probe of the theo-context name check | 404-07-PLAN.md | READY. Same order note. The probe is tested against a stub. It is not run against the deployed server | stage tip | It reads `$HOME/dev/theo-context-namecheck` (read only). PROVEN |
| 23 | 404 | 404-05 Part A (Task 1) test K1 with a waiting leg | 404-05-PLAN.md | READY. Same order note. The full assertions stay red until 405 slice 3; the waiting leg keeps the runner green | stage tip | PROVEN |
| 24 | 404 | 404-04 Tasks 0 and 1 pin file and canon test | 404-04-PLAN.md | BLOCKED by 404-01 Part A and F1 | lane commit with 404-01 Part A, on a stage tip with F1 | "This plan needs no 405 slice and no Theo call". PROVEN |
| 25 | 404 | 404-04 Tasks 2 and 3 canon sentences, amendment record, Appendix D entry | 404-04-PLAN.md | BLOCKED by owner item O9 and by the dist commit of 401-02 (see 1.4 item 3) | lane commit that also holds 401-02 | No 405 slice. PROVEN. Read risk 9 before the merge |
| 26 | 406 (OR-64, OR-67 O-A) | P1 Larry pin repair (B5 and V7 re-based to accepted post-F1 text; both legs required in G-402) | .planning/phases/406-larry-skeleton-cut-1/406-P1-PLAN.md | BLOCKED by F1 (row 3) | new branch `work/406-p1` from the stage tip after F1 merges | Blocks 404-04 Task 0 (row 24) and P3. Edits no file of 400.5 plan 04 (RT1 stays there). PROVEN by file lists |
| 27 | 406 | P2 patch list for 404-04 (exception E1: the 1 re-pin of `SKILL_OUTSIDE_ITEM5` in Task 2) | 406-P2-PLAN.md | READY (a planning change) | the planning branch work/405-desktop | The 404 plan owner applies it before the 404-04 executor starts (rows 24, 25) |
| 28 | 406 (OR-39, OR-62 b) | P3 loaded voice probe, cell `2t`, bounded voice correction | 406-P3-PLAN.md | BLOCKED by P1 and by a credential (owner item) | new branch `work/406-voice` from the stage tip with F1 and P1 | Shares output-styles/destijl.md and the 600-byte cap with P4 only |
| 29 | 406 (OR-62 a) | P4 black-square rule in the loaded style and the voice mark log | 406-P4-PLAN.md | BLOCKED by P3; live part needs the owner | the tip of `work/406-voice` after P3 | Before any Group C Stop-hook merge. Not while a 400.5 load arm runs |
| 30 | 406 (OR-63, OR-67 O-C, O-E) | P5 local intent classifier and method type lookup (plan r2, map r3.1) | 406-P5-PLAN.md | BLOCKED by 400.5 plan 04 and its census (400.5-04-after-census.txt). Goldfish round 3 resolved (406-P5-GOLDFISH-R3-RESOLUTION.md). The owner reads the held-out set before the held-out score only | new branch `work/406-p5` from the 400.5 lane tip after plan 04 and its census | P5 ships with `MINDRIAN_INTENT_MATCH` unset = off; the switch-on commit is a later owner item. Plan 05 (row 12) runs once, after P5, on the P5 tip, with 1 extra contention arm with the switch on. The 400.5 lane and P5 merge together after plan 05 passes. If plan 05 fails, cut 1 ships without the 400.5 lane and without P5 |

Count IN: quick 1; Phase 400.2.1: 1; Phase 400.5: 5; Phase 401: 4; Phase 402: 3; Phase 403: 5; Phase 404: 7 parts; Phase 406: 5 plans.

### 1.2 OUT of cut 1 (moves to cut 2)

| Phase | Plan or part | Plan file | Waits on (405 slice or owner session) | Checked in |
|---|---|---|---|---|
| 401 | 401-03 Brain tool names | 401-03-PLAN.md | 405 slice 10 (the one edit of the Part 8 matchers); spike verdict SP8 (owner session on Windows Desktop, plan 405-00b) | `blocked_by` of the plan |
| 401 | 401-04 strip `$schema` | 401-04-PLAN.md | 405 foundation (slices 1, 3, 5a, 13, 14 edit the same server file and test-270); the merge commit of 402-03, which is OUT | `blocked_by` |
| 401 | 401-05 remove the 6 expired commands | 401-05-PLAN.md | 405 foundation (slices 2, 7, 13 move the registries and count pins); 401-03 | `blocked_by` |
| 401 | 401-06 short firing block | 401-06-PLAN.md | 405 slice 12 (the contract v2 fixes the block words); 401-05 | `blocked_by` |
| 401 | 401-07 caps and size test | 401-07-PLAN.md | 405 foundation (405 adds description bytes); 401-06 | `blocked_by` |
| 402 | 402-03 hot list and load marks | 402-03-PLAN.md | 405 foundation (OR-9); also 367-12 on origin/main (another session) | `state` field |
| 402 | 402-04 doctor eager budget | 402-04-PLAN.md | 402-03 | `state` field |
| 402 | 402-05 the flip and LIVE proof | 402-05-PLAN.md | 402-03, 402-04; spike verdict SP9; the owner at the Desktop app for legs L5-4, L5-6, L5-7 | `state` field |
| 402 | 402-11 opt-in process skills | 402-11-PLAN.md | spike answer SP9-d (owner Desktop session). F1 is inside cut 1 | `state` field, Task 1 Step 1 |
| 404 | 404-01 Part B (Tasks 3, 4) | 404-01-PLAN.md | 405 slice 13 | plan line 91 |
| 404 | 404-02 moment cards, parity | 404-02-PLAN.md | 405 slices 12 and 13 | `depends_on` |
| 404 | 404-03 Part B and Part C | 404-03-PLAN.md | 405 slice 10; 404-01 Part B; 404-02 | plan line 96 |
| 404 | 404-05 Part B (Tasks 2, 3: the 2 own texts) | 404-05-PLAN.md | 404-01 Part B, so 405 slice 13 | Task 0 Step 1 |
| 404 | 404-05 Part C (Tasks 4, 5) | 404-05-PLAN.md | 405 slices 3, 10, 14; 404-02; 404-03 Parts B, C | `base` field |
| 404 | 404-05 Part D (Task 6: the owner reads the 2 texts, OR-32) | 404-05-PLAN.md | Parts B and C of the same plan | Task 6 |
| 404 | 404-06 Part A and Part B | 404-06-PLAN.md | 405 slice 13; persona slice PS-4 (Part B) | `depends_on` |
| 404 | 404-07 Part B and Part C | 404-07-PLAN.md | 404-06; 405 slice 2; the owner at the Desktop app (Task 4, Code tab legs) | `base` field, Task 4 |

Count OUT: Phase 400.2.1: 0; Phase 400.5: 0; Phase 401: 5; Phase 402: 4; Phase 403: 0; Phase 404: 11 parts.

### 1.3 UNCLEAR (the exact question)

| Id | Part | Question |
|---|---|---|
| U1 | 402-08, 402-09, 402-10 (Group C, hook consolidation) | The entry gate of 402-DESIGN.md section 7.3 names 400.5 plan 02, slice 7, slice 1 and slice 2. All are inside cut 1. The `base` field of 402-08 adds "after Groups A and B of Phase 402", and Group B (slices 3 to 5) waits on the 405 foundation. Question: does Group C need Group B on its base? Also open: contract item N6 (an envelope for an event that is not UserPromptSubmit), the measure of the 100 ms gain threshold, and a new planner run on the gate day (the 3 files are frames). |
| U2 | Phase 400.2.1, the card move of OR-24 | OR-24 gives Phase 400.2.1 the move of 4 persona and hat cards onto shape objects. The branch holds no such work (PROVEN: 0 mentions in its DESIGN and SUMMARY). The shape contract v2 is 405 slice 12 (OR-23). Question: is the card move outside the cut 1 scope of 400.2.1, so that the VERIFICATION file that plan 403-05 needs covers the defect fixes S3 to S10 only? |

Default of this document until the main session answers: U1 does not hold cut 1; a Group C part that is not ready at the gate of stage 6 moves to cut 2. For U2 the default answer is yes: the card move waits for 405 slice 12 in cut 2.

### 1.4 Corrections of the inputs (each PROVEN in a plan file)

1. The owner read of the 2 rewritten method texts (OR-32) is not a cut 1 item. The texts are written in 404-05 Task 2 (Part B). Part B needs `planMoments`, `declaredStages` and `RECIPE_STAGES` of plan.cjs, which 405 slice 13 creates. The read (Task 6) comes after Parts B and C.
2. 400.5 plans 02 to 05 share no file with the boundary fixes or the card-fire fix. Their place after F1 is a staging decision (the census is taken again on the merged base), not a file need.
3. 404-04 Task 2 has a dependency inside cut 1 that the 404 index does not list. Its Step 4 stops when `node scripts/build-dist-bundles.cjs --check-stale` is red. That check is red until 401-02 regenerates dist (the stamp holds 2.0.0-beta.52). So 401-02 merges before 404-04 Task 2.

### 1.5 Phase 400.5: the 3 changes before plans 02 to 05 start

1. Merge the base first (the stage tip with F1) into work/400.5-icm-routed-hooks. Take the base census again on that tree.
2. Read lib/core/hook-busy-cap.cjs again. Phase 400.3 wave 2 changed it after the plans were written.
3. Bind no live session to a real room during the live load arms of plan 05. The base run failed only on the check `real_rooms_touched` for this reason (400.5-CONTEXT.md 5f).

### 1.6 In no cut of this document

- 403 Plan B (the review loop): deferred by owner ruling O3 (403-PLAN-B-DEFERRED.md).
- The theo-context name check (quick 261127-tcx): BUILT in the theo-context repository, branch `fix/framework-name-check`, not pushed, not live. It is not part of the plugin cut. See 3.3 item 8.
- Phase 367 plans 11 and 12: another session owns them. OR-56 and OR-57 do not name them.
- Quick 261127-spx (spike kit guard exception) on work/405-desktop: it serves the 405 spike kit. Cut 2.

### 1.7 Phase 400.2.1 in cut 1 (OR-57, OR-58): facts for the assessment (each PROVEN, read only)

1. The branch changes 32 files outside .planning: 8 product files (commands/persona.md, skills/persona/SKILL.md, hooks/hooks.json, data/arbitration-rule-catalogue.json, lib/core/persona-ops.cjs, lib/core/persona-reader-screen.cjs, scripts/persona-hats.cjs, scripts/persona-reader-search-guard-hook.cjs) and 24 test files. It changes no agent file.
2. The stage tip differs from the merge-base of the branch in 4 of these files: hooks/hooks.json, data/arbitration-rule-catalogue.json, lib/core/persona-ops.cjs, tests/test-261029-qef-hook-timeouts.cjs. The step that brings the branch onto the base has real merges there.
3. F1: the branch changes no frontmatter byte of commands/persona.md or skills/persona/SKILL.md (sha compare of merge-base, branch and stage tip). F1 changes frontmatter only. So the 2 works meet in the same files and not in the same lines. The mirror is written by `node scripts/build-skill-mirrors.cjs`, never by a hand merge. After F1, 400.2.1 must pass G-401.
4. The branch adds 1 PreToolUse hook row (matcher WebSearch and WebFetch, timeout 5, `onFailure: block`). The hook census moves by 1.
5. 400.5 plan 04 edits the same 4 files: hooks/hooks.json, data/arbitration-rule-catalogue.json, tests/test-389-hook-unwire.cjs, tests/test-261029-qef-hook-timeouts.cjs. The 2 works never run in parallel. The second one takes its hook census on a tree that holds the first one. When 400.2.1 is on the base of 400.5 plan 04, the truth "every other hook event equals 6d3bd9345" of that plan must read "equals its base".
6. tests/test-391-hooks-contract.cjs is changed by the branch and is a must-pass line of the 402 runner.
7. tests/test-4002-review-lists.cjs is changed by the branch and is the pointer file of handoff H1 of plan 403-05. Order: 400.2.1, then the insert of 403-05, then the pointer update.
8. 402-07 reads the hook list at run time, so the new hook gets its 3 legs with no edit.
9. Runners on the branch: tests/run-all-40021.sh and tests/run-all-4002.sh. Their pass state on the staging base is UNVERIFIED.
10. OR-58 (a): the VERIFICATION file says `status: passed` only after one live deep persona run on a scratch room by the owner, with steps that the main session prepares. OR-58 (b): the rulings store schema 2 break is accepted.

### 1.8 The Larry-extended work (OR-57)

Superseded on 2026-11-28 by OR-62, OR-63, OR-64 and OR-67 (the old text said that cut 1 holds none of it). The Larry items of cut 1 are Phase 406, plans P1 to P5 (rows 26 to 30), planned from LARRY-EXTENDED-PHASE-MAP.md r3. The plan index is .planning/phases/406-larry-skeleton-cut-1/406-PLAN-INDEX.md. No 403 plan file names agents/larry-extended.md, and 403-DESIGN.md line 117 still says "No change to agents/larry-extended.md" (PROVEN); that does not change. F1 rewrites the comment lines of the agent file; that is F1 scope. P1 re-bases the 2 Larry pins after F1. Map item P6 (this alignment) is done in this file.

## 2. Build order on the staging branch

Rules of every stage (405-CONTEXT.md, THE STAGING BRANCH):
- The staging branch is local only. No push.
- A lane cuts its branch from the stage tip. A lane merges only after its gate passes and the main session ran the gate again.
- Merge one lane at a time. After each merge, run again the gate of every stage that is already merged.
- Each test, script and gate runs with a temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME, and the Brain address at a closed loopback port.
- Each build brief asks for the 4 points of OR-47 in the SUMMARY before the first edit.

Gate names:
- G-BND: `bash tests/run-all-261127-bnd.sh` (CITED at the branch tip: PASS=79 FAIL=0).
- G-402: `bash tests/run-all-402.sh` ends with FAIL=0.
- G-401: `bash tests/run-all-401.sh`; `node scripts/check-frontmatter-split.cjs --check`; `node scripts/check-tool-grants.cjs --check`.
- G-4005: `bash tests/run-all-400.5.sh`; `bash tests/census-400-5.sh --compare <base census> <after census>` prints `CENSUS_COMPARE OK`.
- G-40021: `bash tests/run-all-40021.sh`; `bash tests/run-all-4002.sh`; the VERIFICATION file of 400.2.1 with `status: passed`.
- G-403: `bash tests/run-all-403.sh` (FAILED=0, SKIPPED=0, KNOWN 1 or 0).
- G-404: `bash tests/run-all-404.sh` ends with `FAIL=0`.
- G-COMMON: `node scripts/build-connector-registry.cjs --check`; `node scripts/build-orchestration-projection.cjs --check`; `node scripts/check-render-coverage.cjs`; `node scripts/check-shape-declaration.cjs`; `node scripts/run-harness.cjs --check`; `node scripts/doctor.cjs --acceptance` in the same temp home as the record of the stage before. No point that passed before is red after.

| Stage | Work | Parallel work (no shared file) | Gate on the staging branch before the next merge |
|---|---|---|---|
| 1 | DONE. Staging branch cut from origin/main. Card-fire fix and its follow-up merged | | G-402 |
| 2 | DONE at db8610775. Boundary fixes and their follow-up merged | 402-07 can start now on a branch from the stage tip | G-BND, G-402, G-COMMON. UNVERIFIED: run them again on db8610775 before stage 3 merges |
| 3 | F1 on branch `work/401-f1` (plan r3, with C1 to C4). No other lane edits a frontmatter of commands, skills or agents before F1 merges | 402-07. Option: 404-00, then 404-01 Part A, 404-03 Part A, 404-07 Part A, 404-05 Part A (they need none of the first 3 stages; the 404 index puts them after F1 by default). The 400.2.1 assessment (read only) | G-401 (4 legs pass; the pre-approval leg compares the exact leg line with Q3 red), G-BND, G-402, G-COMMON; the body bytes proof of F1; `coverage-gate` passes in the acceptance record |
| 4 | Six lanes from the stage tip with F1. Lane 401: 401-01, then 401-02; 401-03a beside them. Lane 400.5: plan 02 and plan 03 together, then plan 04. Lane 400.2.1: bring the branch onto the stage tip (method by the assessment), finish what the assessment lists. Lane 402: 402-07. Lane 403: 403-01, then 403-02, then 403-03. Lane 404: 404-00, 404-01 Part A, then 404-03 Part A, 404-07 Part A and 404-05 Part A, then 404-04 Tasks 0 and 1 (with the patch of 406-P2 applied first). Lane 406: 406-P1 first (before 404-04 Task 0), then 406-P3 and 406-P4 on branch `work/406-voice` | The lanes run in parallel, with 1 exception: lane 400.2.1 and 400.5 plan 04 share 4 files and run one after the other (1.7 item 5). Inside a lane the order is serial, except where the row says "together" | Per lane, then all gates again after each merge: G-401 (7 plain legs after 401-02); G-4005; G-402 (the 402-07 line added); G-403; G-404; G-BND; G-COMMON. The verdict of 401-03a is recorded before 401-02 merges |
| 5 | Live and owner-gated parts. (a) 406-P5 on branch `work/406-p5` from the 400.5 lane tip after plan 04 and its census; then 400.5 plan 05 ONCE: the 2 load arms on the tip of `work/406-p5`; the 400.5 lane and P5 merge to the staging branch together, only after PASS. (b) 400.2.1: the live deep persona run by the owner (OR-58), then the VERIFICATION file, then the merge of the lane. (c) 403-04 after the owner notice. (d) 403-05 after (b) and (c), on a 403 branch that holds the stage tip with 400.2.1; then handoff H1 and the pointer update. (e) 404-04 Tasks 2 and 3 after O9, on a base that holds the dist commit of 401-02 | (a), (c) and (e) share no file. (b) before (d). Run no other test while a load arm runs (plan 05 Task 2) | (a) both arm files have verdict PASS and `cancel_total` 0. Then G-4005 and G-402 again: the prompt leg of 402-07 now runs the dispatcher and must pass. (b) G-40021, G-402, G-401. (c), (d) G-403; plan 403-05 reports DONE only after the pointer commit. (e) G-404 with no `PENDING_UNTIL_O9` entry; `node scripts/build-dist-bundles.cjs --check-stale` exits 0 |
| 6 | Integration on the stage tip: every gate above; the CHANGELOG entry; the README facts; the planning files as a fresh commit; the release suites `bash tests/run-all-366.sh` and `bash tests/run-all-395.sh`; `bash scripts/verify-release` | | Every gate green on one commit. No tracked change left. A part that is not merged is listed with its reason and moves to cut 2 |
| 7 | The cut, by the owner (section 4) | | `scripts/release.sh` runs to Step 9.8 green; the Step 9.9 question is answered |

Merge order in stage 4 and 5. The staging decision names "Phase 400.5, then the rest". Outside Group C and Phase 400.2.1, no cut 1 lane shares a file with the 400.5 plans (PROVEN by the `files_modified` lists of 401-01, 401-02, 402-07, 403-02, 403-04 and the 404 Part A tasks). So such a lane may merge while 400.5 waits for its load test. This is a recommendation; the main session decides.

Order rules between lanes (each PROVEN in a plan file or a file list):
- F1 before 403-02 and 403-04 (the same agent files) and before 404-04 (the Larry voice skill and 2 budget tests).
- 401-01 before 401-02 (the 401 runner and the keep-list test).
- 401-02 before 404-04 Task 2 (dist).
- 400.2.1 before 403-05 (OR-57; the VERIFICATION file; the pointer file of H1).
- 400.2.1 and 400.5 plan 04 one after the other. The one that is ready first merges first; the other takes its hook census again.
- 400.5 plan 04 before any Group C work (hooks/hooks.json and 3 census tests).
- The 400.5 lane does not merge the staging branch between its base census and its after census.
- F1 before 406-P1; 406-P1 before 404-04 Task 0 and before 406-P3 (the 2 Larry pins must be green and required first).
- 406-P3 before 406-P4 (one branch; one 600-byte cap on output-styles/destijl.md).
- 406-P4 before any Group C merge that changes the Stop hook.
- 400.5 plan 04 and its census before 406-P5; 406-P5 before 400.5 plan 05. Plan 05 runs once, after P5 (decision D-B1, 2026-11-28).

## 3. Owner items

### 3.1 Decisions with a safe default (default applied unless the owner says otherwise)

1. F1 permission state: Option A. The 109 tool lists that the host did not read stay inert under the key `pending_tool_grants`. No person gets fewer permission prompts.
2. The staging branch: all cut 1 work merges on the local branch `stage/400.5-405`; main is not touched before the owner says so.
3. O9 with no answer at the gate of stage 6: 404-04 Tasks 2 and 3 move to cut 2 with slice S5. Cut 1 is not held.
4. O10: a method that stops half way files nothing and says so in one line. In cut 1 only the 2 fixed text constants exist; no method plays yet.
5. 401-02 item PA-1: the plan leaves commands/admin.md step 10 as it is unless the prompt holds `PA-1: APPLY`. Recommendation: apply. Without it the text tells a person that `--execute` changes the Brain, and the script refuses.
6. Order of Phase 400.5 and Phase 367: OR-15 says "400.5 runs after 367-11 and 367-12". OR-56 puts 400.5 in cut 1 and does not name Phase 367. Default: 400.5 builds now. Fact: the 367 branch (32 commits, not on origin/main) shares hooks/hooks.json, tests/test-389-hook-unwire.cjs and tests/test-261029-qef-hook-timeouts.cjs with 400.5 plan 04 and with Phase 400.2.1. The branch that merges second rebases these files.
7. The Desktop leg of the real-room receipt: not recorded for cut 1. Step 2.6 passes with a loud WARN. The owner can record it with `--desktop-verified mac` or `win`.
8. Open fact of F1: 13 Brain entries are in the `tools:` key of 5 agent files. Rule A1 does not cover that key. Default: no change in cut 1; the fact is recorded for slice 3a and ruling O8.
9. Open items of the card-fire fix (402 index section 4, items a, b, c and risks 1 to 3): accepted for Phase 402 as recorded. The stopped-run gap (item "new") gets no fix without an owner answer; its test sits in Group C.
10. The dist stamp: after the version bump the stamp of dist reads one version behind. Default: accept. It was 44 versions behind before 401-02.
11. U2: the card move of OR-24 is not in cut 1; the 400.2.1 verification covers the defect fixes S3 to S10.

### 3.2 Owner items that block a part

1. O9 (blocks 404-04 Tasks 2 and 3): read and approve decision row 18 and the 3 added sentences (404-DESIGN.md section 3.17). Also say if they ship in cut 1 or with the 2 pilot methods in cut 2.
2. The live deep persona run of OR-58 (blocks the 400.2.1 verification, and so plan 403-05): the owner does one deep `/mos:persona` run on a scratch room, with steps that the main session prepares.
3. The live load test of 400.5 plan 05 (blocks the merge of the 400.5 lane): it runs on the owner's machine with the owner's logged-in CLI. No live session may be bound to a real room during the 2 arms. If an arm fails, the owner decides: reopen the server tier, or cut without 400.5.
4. The owner value (a notice, OR-57; it gates only the start of 403-04): after leg P2 of 403-01 the main session shows the owner the measured saving on the owner's own files, in the conversation only. It goes in no file.
5. Host runs that can stop for the owner: 401-03a, 403-01, 403-03, 403-04, 403-05 and 400.5 plan 05 start a real host from a session. If the host does not start there, the owner runs one printed command in a terminal.
6. Handoff H1 (closes 403-05): the owner of Phase 400.2 updates one line pointer in tests/test-4002-review-lists.cjs and 400.2-OWNER-REVIEW.md after the insert of 403-05.
7. Not in cut 1: the owner read of the 2 rewritten method texts (OR-32). It blocks the merge of slice S5 in cut 2 (see 1.4 item 1).

### 3.3 Release steps that only the owner can do

1. Say "go" for the merge of the staging branch into main. Nothing reaches main before that.
2. Apply the Theo sync line when Step 0.55 prints one (the release bridge in the Theo repository).
3. The real-room run read by a person: run `node scripts/real-room-run.cjs --read-by "<name of the reader>"` and read its report.
4. Run `bash scripts/release.sh --prerelease --allow-ahead`. Inside it: the push of main and the tag (Step 9), the npm publish (Step 9.5, needs the npm login), the marketplace commit and push (Steps 4, 6.8, 7, 9), the website push (Step 9.6b).
5. Answer the Step 9.9 question "Send the key-holder announcement now?". The default is No. A Yes needs a verified Resend sender.
6. Give the dev key for the ledger rebuild when Step 2.3 finds a stale ledger.
7. The website checkout: `$HOME/mindrian-website/website` is on branch `book-site` with 492 changed paths (PROVEN, read only). Step 9.6b commits there and pushes `main`. Decide before the cut: put that checkout on a clean `main`, or accept `--no-website` as an audited opt-out with a manual sync.
8. The theo-context name check go-live (push and deploy of branch `fix/framework-name-check`): owner item, outside the plugin cut. No cut 1 part waits on it.

## 4. Cut 1 release checklist

Sources: .claude/includes/release-process.md; docs/RELEASE-CEREMONY-RULING-SYSTEM.md RULE 5, RULE 8, RULE 10, RULE 11; scripts/release.sh on origin/main. No command of this section was run.

### 4.1 Version

- Cut 1 = 2.0.0-beta.97, tag `v2.0.0-beta.97`. After the cut main holds 2.0.0-beta.98 (Commit B, Step 7.5).
- Proof (PROVEN): plugin.json and package.json on origin/main hold 2.0.0-beta.96. `scripts/release.sh --prerelease` computes `semver.inc(current, "prerelease", "beta")` (Step 1). The tags are v2.0.0-beta.89, .91, .93, .95; after each one a commit "bump to ... (next pre-release)" follows.
- The CHANGELOG heading `## [Unreleased] -- v2.0.0-beta.96 (in progress)` names the open version. Step 6 renames it to `## [2.0.0-beta.97] - <date>`.
- The Theo leg (Step 0.55) and the 2 stamp gates (Steps 0.6, 0.6b) use the CURRENT version: 2.0.0-beta.96.
- Plan 401-05 (OUT) needs CUT_VERSION for `retired_in`. That is the version of cut 2: 2.0.0-beta.99 when no other cut comes between. ASSUMED.

### 4.2 Before the cut (main session, on the staging branch)

1. Run every gate of stage 6 on the stage tip.
2. Write the CHANGELOG entry (4.5) under `## [Unreleased]`. One commit.
3. Check the README facts (4.6). One commit only when a fact changed.
4. Add the planning files as one fresh commit (4.7).
5. Check: `EUREKA_SETUP_COMMIT` needs no change (cut 1 touches no engine file). Check: `node scripts/build-ui-shell.cjs --check` and `node scripts/release-lib/build-desktop-artifact.cjs --check` exit 0.

### 4.3 The cut (owner, or the main session with the owner's go for each line)

Run in the worktree that has `main` checked out. Today that is `$HOME/dev/MindrianOS-Plugin-release` (PROVEN by `git worktree list`; 2 untracked debug notes are there, no tracked change).

```
cd "$HOME/dev/MindrianOS-Plugin-release"
git fetch origin main
git status --short --untracked-files=no
git merge --ff-only stage/400.5-405
test -d node_modules/semver
bash scripts/release.sh --prerelease --allow-ahead --dry-run
node scripts/release-cut-listener.cjs theo --plugin-root "$PWD" --version "$(node lib/core/repo-version.cjs)" --ref "$(git rev-parse HEAD)"
node scripts/refresh-framework-names.cjs --live
git add -- data/framework-names.json
git commit -m "chore(release): refresh the canon snapshot after Theo command-sync 2.0.0-beta.96 (RULE 5 place 9)"
bash scripts/release.sh --ledger-only
node scripts/real-room-run.cjs --read-by "<name of the reader>"
bash scripts/release.sh --prerelease --allow-ahead
```

Notes on the lines:
- `git status` must print nothing. `git merge --ff-only` refuses when origin/main moved. Then merge origin/main into the staging branch, run every gate again, and repeat.
- The dry run changes nothing. Read its verdicts for Steps 0.55, 0.6, 0.6b and 2.6.
- The listener line is the same call that Step 0.55 makes. On a STOP, follow the printed lines (the apply line belongs to the owner), then go on.
- The snapshot refresh is necessary: `data/framework-names.json` holds `mapped_by: command-registry@2.0.0-beta.94` on origin/main (PROVEN) and Step 0.6b needs 2.0.0-beta.96.
- `--ledger-only` makes a commit only when the ledger is stale.
- Every commit comes BEFORE the real-room run. The receipt is for the exact HEAD sha. A later commit makes it void.
- A person reads the report that the real-room run prints. The receipt must hold the negative leg (refused 12 of 12) and the large room leg (ok).
- UNVERIFIED: whether Theo's bridge reads the commit from the local checkout or from origin. If it needs origin, the owner pushes main first, and `--allow-ahead` is then not necessary.

Flags that this plan expects NOT to use: `--no-cut-listener`, `--no-theo-check`, `--no-canon-snapshot-check`, `--no-suite-check`, `--no-ledger-check`, `--no-real-room-check`, `--no-website` (see 3.3 item 7), `--no-keyholder-notice`, `--no-next-bump`, `--minisite`, `--resend-keyholder-notice`, `--include-unknown`, `--repair-keyholder-ledger`. Also not used: `SKIP_TAG_VERIFY=1`, `MOS_TEST_DRY_RUN=1` on the real run, `--no-verify`, `COMMIT_NO_VERIFY=1`.
`--allow-ahead` is used. It is not a gate opt-out: RULE 8 names it for a chain of many commits, and the operator runbook uses it.

### 4.4 After the script

1. Answer Step 9.9 (RULE 11).
2. Check the places of RULE 5: `git ls-remote --tags origin v2.0.0-beta.97`; `npm dist-tag ls @mindrian_os/cli`; `marketplace.json` holds 2.0.0-beta.97 for `mos` and for `mos-desktop`.
3. Marketplace README: one separate commit in `$HOME/mindrian-marketplace` by a session with its working directory there (4.6).
4. The update path for a person stays: `/plugin marketplace update`, then `claude plugin update mos@mindrian-marketplace`.
5. Merge main (with Commit B) into the staging branch before the cut 2 work goes on.

### 4.5 CHANGELOG entry outline (plain words; a line is removed when its stage did not merge)

- Fixed: a decision card no longer blocks a turn by mistake; the check waits a bounded time for the room file (Phase 402, card-fire fix).
- Fixed: commands no longer put a person's text on a shell command line, and no fixed command sends room text to the Brain. A room question in `/mos:rs-explain` is answered from the room's own file. The graph query tool reads only (boundary fixes).
- Fixed: the settings block at the top of 253 command, skill and agent files is now read in full. Permission prompts do not change (Phase 401, F1).
- Fixed: the open items of deep `/mos:persona` that the 2.0.0-beta.93 entry listed as Known: persona files take their name from the room; off-topic findings are dropped and counted; a hat's own web search is screened before it is sent while a deep run is open; Larry can pick a tension ruling and the person confirms it (Phase 400.2.1).
- Known (OR-58 b; a required line when 400.2.1 merged): the rulings file of the hats uses a new format when a ruling is delegated. A plugin of 2.0.0-beta.92 or older cannot read that file.
- Changed: one process answers at each prompt in place of 6. When prompt help was skipped, the next prompt says so (Phase 400.5; only after the load test passed).
- Changed: 7 narrow helper agents, the investor and grading reviewers and the persona reader start without the project instruction file (Phase 403; each group only when its plan merged).
- Removed: the old `mcp-server-brain` folder and the 2 direct database write paths. The extra bundles under dist are built again (Phase 401 slice 2).
- Changed, only with O9 approved and merged: the rule "run and label" stands beside the refusal rule (decision 18).
- Known: methods as step cards, the Desktop chat work and the rest of Phases 401, 402 and 404 come in the next cut.
- Unchanged: the standing line on the /m:os face panel, as in the 2.0.0-beta.95 entry. tests/test-380-gate-wiring.cjs leg W4 reads it (PROVEN).
- No line (no change for a person): the keep-list guard, the hook output test, the 404 step reader and recipe table, the guard arm, the probe, test K1.

### 4.6 README version facts to refresh (not the rewrite of OR-48)

- Plugin README.md holds no version string (PROVEN: no `beta.N` in the file on origin/main). No version edit.
- Line 175: "113 commands, 125 skills, 17 agents and 4 pipelines, with hooks on 12 session events". Cut 1 removes no command, skill or agent; UserPromptSubmit keeps 1 hook; 400.2.1 adds a hook row on an event that exists. Expected: no change. Check on the cut commit: `ls commands/*.md | wc -l`, `ls skills/*/SKILL.md | wc -l`, `ls agents/*.md | wc -l`, `ls pipelines/*/CHAIN.md | wc -l`, and the count of event keys in hooks/hooks.json.
- Line 45 (the honest refusal sentence) stays: no method runs from its own text in cut 1.
- Marketplace README: its version badge reads 2.0.0-beta.41 (PROVEN). Set it to the released version.
- The surface wording (the table with "Cowork") belongs to the rewrite of OR-48 at cut 2.

### 4.7 Planning branch rule

- The planning files travel as ONE fresh commit of their final state. The history of work/405-desktop never reaches the staging branch or main: no merge, no rebase, no cherry-pick of that branch.
- Method: in the staging worktree, `git checkout work/405-desktop -- <explicit path> ...` for each file that travels; then the scan; then `git add -f -- <explicit path> ...`; then one commit `docs(cut-1): planning files of cut 1 (final state)`.
- Files that travel: the plan files that were built in cut 1, their SUMMARY files (from each lane worktree), the 4 plan indexes, 401-F1-PLAN-r3.md, and this file. The 405 folder waits for cut 2.
- The files of Phase 400.2.1 travel with their own branch. The same scan applies to them: its SUMMARY holds a session name with a user name (PROVEN).
- Scan before the commit, on the staged files: no personal name, no user name (`id -un`), no host name, no home path, no em dash, no en dash. A file that fails is corrected in its final state or left out and listed.
- .planning/ROADMAP.md and .planning/STATE.md are not copied from the planning branch (it is 3 commits behind origin/main). Write their rows for 400.2.1, 400.5 and 401 to 404 as a normal edit on the staging branch.
- Leave .planning/.mindrian/last-cascade.json out of the commit (a hook writes it).

## 5. Risks

| # | What can make cut 1 slip | Mitigation |
|---|---|---|
| 1 | F1 changes what the host reads in 253 of 255 surface files, in every place, the Desktop copy included | The grant fixture and the body bytes proof; the census by a second parser; the live check 401-03a before 401-02 merges; the owner can record the Desktop leg |
| 2 | The 400.5 load test fails, or cannot run (the host does not start; a live session is bound to a real room; other tests load the machine) | The 400.5 lane merges only after PASS; a quiet machine for the 2 arms; on FAIL cut 1 goes without 400.5 and without 406-P5, which is built on the 400.5 lane (the 2.0.0-beta.95 cut did the same), the prompt leg of 402-07 stays SKIP and Group C moves to cut 2 |
| 3 | Phase 400.2.1 is 208 commits behind, has no plan file and no VERIFICATION file, and needs a live run by the owner (OR-58). It adds a hook that fails closed on every web search while a deep run is open. Plan 403-05 waits on it | The assessment gives the state and the method to reach the staging base; the lane never runs beside 400.5 plan 04; the live run is asked for early (3.2 item 2); when 400.2.1 is not verified at the gate of stage 6, the owner decides: wait, or cut without 400.2.1 and 403-05 (OR-57 puts both in cut 1, so this is not a default) |
| 4 | origin/main moves before the cut (the 367 branch lands, or a hot fix) | `--ff-only` refuses; the staging branch merges origin/main; every gate runs again; 400.5 and 400.2.1 take the hook census again; 404-04 Task 3 reads the last Appendix D number at build time (the 367 branch adds entry 42) |
| 5 | The release ceremony stops late: the canon snapshot is 2 versions old, the Theo sync prints a STOP, the ledger needs the dev key, the website checkout is on another branch | The dry run first; all commits before the real-room run; the website decision of 3.3 item 7 before Step 9.5, because the publish cannot be undone |
| 6 | Timing tests fail under load when several lanes test at once (the lock-wait finding on the staging branch) | One live or timing run at a time; lanes pause during a load arm; a time breach is run again once on a quiet machine, never a functional failure |
| 7 | A hidden shared file between parallel lanes (a generated registry, data/harness-manifest.json, dist, the hook census) | One merge at a time; all gates again after each merge; Task 0 of each plan measures its base; 404-04 Task 2 after 401-02; the rules of 1.7 |
| 8 | Private facts reach main through planning history | The rule of 4.7. Fact: work/405-desktop has a head on origin (PROVEN by `git ls-remote`); what to do with that remote branch is an owner decision, not a cut 1 step |
| 9 | With O9 approved in cut 1, the canon and the Larry voice skill state "run and label" one cut before a method does it | The O9 card asks both questions (3.2 item 1); the default of 3.1 item 3 |
| 10 | A reader expects the tag v2.0.0-beta.96 | Section 4.1; the CHANGELOG entry and every notice name 2.0.0-beta.97 |
| 11 | U1 gets a late "yes" and adds work; an owner answer for O9 is late | A Group C part or 404-04 Tasks 2 and 3 that is not merged at the gate of stage 6 moves to cut 2; no gate waits for it |

## 6. Not done by this step

- No code change, no git write command, no test run, no release command.
- No edit of .planning/ROADMAP.md or .planning/STATE.md. No PLAN.md file was written or changed.
- The gates of stage 2 were not run again by this step.
- The state of Phase 400.2.1 was not assessed here; row 13 and section 1.7 hold only what read-only git commands show.

## Decisions of the main session on U1 and U2 (2026-11-28; the owner can overrule)

- U1: the default holds. Group C of Phase 402 (402-08, 402-09, 402-10) does not hold cut 1. It joins cut 1 only if, at the gate of stage 6, its entry gate is met on a base that does NOT need Group B, contract item N6 is designed, and the 100 ms gain threshold has a measured test; otherwise it moves to cut 2. Reason: the frames are not plans yet, and a hook consolidation that ships without its measured gain breaks owner rule OR-47.
- U2: yes. The card move of OR-24 waits for 405 slice 12 (the shape contract v2) and goes to cut 2. The 400.2.1 VERIFICATION of cut 1 covers the defect fixes S3 to S10 only, and says so in its first lines.
- D-B1 (2026-11-28, under OR-65): the load test of Phase 400.5 plan 05 runs ONCE, after 406-P5, on the tip of branch `work/406-p5` (cut from the 400.5 lane tip after plan 04 and its census). The 400.5 lane and 406-P5 merge to the staging branch together, only after plan 05 passes. Reason: P5 adds work inside the prompt hook time; a load test before P5 would not measure the shipped hook. File fact (PROVEN): the 400.5 lane tip 501a6bef4 holds db8610775 but not the stage tip 09beedc24 and not F1; row 9 still asks for F1 on the lane base.
- D-B1 addendum (2026-11-28, Goldfish round 3, under OR-65): P5 ships with the switch `MINDRIAN_INTENT_MATCH` off, so P5 changes no default behavior of the lane. Plan 05 adds 1 contention arm with the switch on; a FAIL of that arm alone keeps the switch off and does not block the merge. If the 2 base arms of plan 05 fail, cut 1 ships without the 400.5 lane and without P5 (risk row 2): P5 is built on the lane and cannot merge alone. The P5 census compare is `bash tests/census-400-5.sh --compare <400.5 phase dir>/400.5-04-after-census.txt .planning/phases/406-larry-skeleton-cut-1/406-P5-after-census.txt`.

## Website folder for the release (done by the main session, 2026-11-28)

Fact: the default website folder (~/mindrian-website, a link to ~/dev/mindrian-website) is on the branch book-site with 492 changed paths of work in progress. Step 9.6b of scripts/release.sh writes there: it commits the version bump on the CURRENT branch and runs `git push origin main`, which pushes the local main ref, not that commit. On book-site the bump would land on the wrong branch and the website would not get it.
Done: a clean worktree of the website repository on its main branch, fast-forwarded to origin/main (fa2b05c5): /home/jsagi/dev/mindrian-website-release. The book-site work is untouched (still 492 changed paths on book-site).
Release rule for cut 1: run the release with `MINDRIAN_WEBSITE_DIR=/home/jsagi/dev/mindrian-website-release/website` so Step 9.6b and the Step 9.6c listener both use the clean main worktree. Before the cut, `git -C /home/jsagi/dev/mindrian-website-release pull --ff-only` and check that `git status --porcelain` is empty.
