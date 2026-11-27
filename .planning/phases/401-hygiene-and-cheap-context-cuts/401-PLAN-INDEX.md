---
phase: 401
kind: plan index (one row per slice of 401-DESIGN.md r4.1)
date: 2026-11-28
planner_base: "origin/main at 88c8306e7 (plugin 2.0.0-beta.96). Every code fact of the 8 plans was read with `git show origin/main:<path>`, or measured on an export of that commit."
inputs: "401-DESIGN.md r4.1, 401-CONTEXT.md, 401-RESEARCH.md, 401-CODEX-REVIEW.md, 401-F1-PLAN-r2.md, 401-F1-PERMISSION-AUDIT.md, 405-CONTEXT.md (OR-45, OR-46, OR-47, OR-51), quick 261127-bnd plan"
status: "8 plan files written. No code changed. No git write command was run. 3 plans READY (after their base), 5 plans BLOCKED."
---

# Phase 401 plan index

Protocol: $HOME/.claude/protocols/agent-interaction-protocol.md applies to every plan and every report.
Marks: PROVEN (seen in a file or a run), ASSUMED (taken from a plan text of a branch that is not built), UNVERIFIED (not run).

## 1. Order

1. Quick 261127-bnd (boundary fixes) is built first, on its own branch, from origin/main.
2. The F1 plan r2 (401-F1-PLAN-r2.md; it holds the build of slice 3a) runs on top of it.
3. The other 401 slices follow F1: 401-01, then 401-02. Plan 401-03a (a live check) may run beside them.
4. Plans 401-03 to 401-07 wait for other phases (section 2).
5. OR-51: there is ONE version cut at the end of the whole program. Each slice is built and merged on a branch as an internal stage. No plan pushes, merges to main or releases.

"Stage branch" in the plans is the branch that holds the merged stages. No document names it yet; each plan takes its base as a full sha from the main session and proves by a preflight what that base holds.

## 2. One row per slice

| Slice | Plan file | Base | Depends on | Shares files with (order) | State |
|---|---|---|---|---|---|
| F1 (frontmatter split) and the build of 3a (rule A1, pre-approval test) | 401-F1-PLAN-r2.md (exists; not rewritten) | the tip of the boundary branch (built from origin/main at 88c8306e7) | quick 261127-bnd | 27 surface files of the boundary plan (body there, frontmatter here); tests/test-363-command-contract.cjs; creates tests/run-all-401.sh, tools/401/, data/tool-grants.json | WAITS: the boundary branch does not exist on 2026-11-28. 11 edits listed in section 4 (E1 to E11). E9 must be applied, or the executor stops at Task 0 step 1 |
| 1 keep-list guard and measuring script | 401-01-PLAN.md | BASE-01: stage tip after F1 | F1 plan r2 | tests/run-all-401.sh (after F1; before 02); tests/test-401-keep-list.cjs (02 changes L3); tools/401/measure.cjs (07 changes 1 require) | READY (after F1). The design permits it before F1; the F1 preflight forbids that (it stops when tools/401/ exists) |
| 2 remove mcp-server-brain/ (R4), with the first dist regeneration (leg Q3 green) | 401-02-PLAN.md | BASE-02: stage tip after 401-01 | 401-01 | runner and keep-list test (after 01); skills/brain-connector/SKILL.md (before 03; 404-L later); lib/memory/run-feynman-tests.cjs (405 WS-0 edits other lines); commands/admin.md (boundary ratchet pins its placeholders); dist/ (first of 5 regenerations) | READY (after 401-01). O1, O2, O3 LOCKED. 1 open item: PA-1 (admin.md step 10), applied only with `PA-1: APPLY` in the prompt |
| 3a rest: live check AC3a.4 | 401-03a-PLAN.md (the dist part of 3a is Task 4 of 401-02) | BASE-03a: stage tip after F1, or later | F1 plan r2 | none (no tracked file changes) | READY (after F1). Needs one terminal session with a logged-in host: the main session or the owner. Not autonomous |
| 3 Brain tool names and stale server names | 401-03-PLAN.md | BASE-03: stage tip with 401-02 and 405 slice 10 | 401-02; 405 slice 10; SP8 verdict | tools/401/brain-name-codemod.cjs (after F1); runner (after 02); skills/brain-connector/SKILL.md (after 02); 6 command and mirror files that the boundary plan wrote; tests/test-391-agent-tools-naming.cjs; dist/ | BLOCKED: (1) 405 slice 10 not merged (the one edit of the Part 8 matchers); (2) SP8 has no verdict (owner session on Windows Desktop); (3) open item D-1 (pipelines/) |
| 4 strip the repeated `$schema` | 401-04-PLAN.md | BASE-04: stage tip with 401-02, the 405 foundation and GATE_COMMIT | 401-02; 405 foundation; the 402 `_meta` plan | scripts/mindrian-mcp-server.cjs (after 405 slices 1, 5a and 402); tests/test-270-tool-schema-budget.cjs (the only 401 re-base, after GATE_COMMIT); runner (1 leg; keep both on a conflict) | BLOCKED: (1) 405 foundation not merged; (2) the 402 `_meta` plan is not written, so its merge commit GATE_COMMIT is not known; (3) the accessor spike (Task 0) must pass |
| 5 remove the 6 expired commands | 401-05-PLAN.md | BASE-05: stage tip with 401-03 and the 405 foundation | 401-03; 405 foundation | data/tool-grants.json, scripts/check-tool-grants.cjs, tests/test-401-tool-grants.cjs (after F1); tests/test-400-description-budget.cjs (before 07); the command registries and data/harness-manifest.json (405 slices 2, 7, 13; lane L7, one after the other); dist/ | BLOCKED: (1) 405 foundation not merged; (2) lane L7 order (after WS-X9 and 401-03); (3) input CUT_VERSION for `retired_in` |
| 6 short firing block | 401-06-PLAN.md | BASE-06: stage tip with 401-05 and 405 slice 12 | 401-05; 405 slice 12; decision D-2 | commands/rooms.md, commands/doctor.md (405 slices 2, 5a, 10 first); every stamped command and mirror; 2 hand-kept skills (07 trims their description later); dist/ | BLOCKED: (1) 405 slice 12 not merged: the block words are missing information; (2) open item D-2: a stamp run removes the block from 11 commands |
| 7 caps and the size test | 401-07-PLAN.md | BASE-07: stage tip with 401-06 and the 405 foundation | 401-06; 405 foundation | tests/test-400-description-budget.cjs (after 05); tools/401/measure.cjs (after 01); runner (last leg); lib/mcp/tools/gate.cjs (conditional; after 405 slices 4b, 12); dist/ | BLOCKED: (1) 405 foundation not merged (405 adds description bytes); (2) last slice of 401 |

Waves: 1 = 401-01 and 401-03a; 2 = 401-02; 3 = 401-03; 4 = 401-04 and 401-05; 5 = 401-06; 6 = 401-07. Plan 401-04 edits no command, skill or agent file; it may run beside lane L7.
Plan numbers equal slice numbers. The letter form `03a` follows the precedent 405-00a.

## 3. The gate runner tests/run-all-401.sh

The F1 plan r2 creates the runner (helpers `run` and `run_known` of tests/run-all-363.sh). Each later plan adds its leg at the end of the leg list.

| After | Legs of the runner |
|---|---|
| F1 plan r2 | test-401-frontmatter-split, test-401-tool-grants, test-401-no-brain-preapproval (known red on Q3: stale dist), test-401-release-order |
| 401-01 | plus test-401-keep-list (L1 to L4) |
| 401-02 | plus test-401-admin-tool-not-shipped (P1 to P4), test-401-brain-backend-retired (R1 to R4); the pre-approval leg becomes a plain leg (Q3 green after the dist commit); 0 KNOWN legs from here on |
| 401-03 | plus test-401-brain-tool-names (N1 to N5) |
| 401-04 | plus test-401-schema-strip (T1 to T5) |
| 401-05 | no new 401 test file (new legs: B4 in tests/test-400-description-budget.cjs, 1 leg in tests/test-399-run-steps.cjs, 1 arm in tests/test-401-tool-grants.cjs) |
| 401-06 | no new 401 test file (new legs in tests/test-209-stamp-firing-block.cjs) |
| 401-07 | plus test-401-size-caps (Z1 to Z4) |

Every plan from 401-01 on runs the runner as a common gate, with `node scripts/check-frontmatter-split.cjs --check` and `node scripts/check-tool-grants.cjs --check`. The release train holds the 2 check scripts through the acceptance point `coverage-gate` of scripts/doctor.cjs (PROVEN: the point is at line 1244, severity blocker, applies to pre-tag and full; scripts/release.sh line 887 runs it before the tag at line 1080). The runner itself is in no required runner (section 4, E7).

## 4. The F1 plan r2 against the Codex Majors

Facts checked on origin/main at 88c8306e7: the 5 preflight counts of Task 0 step 7 hold (113, 125, 17; `253 files 383 lines`; 227; `22 entries in 10 files`; 0; 7). The required files of step 5 exist. scripts/build-new-surface.cjs lines 208 and 253 are the 2 comment writers. tests/test-348-doctrine-present.cjs line 52 and 400-LABEL-REVIEW.md lines 81 to 84 are as the plan says.

| Codex Major | Verdict | Gaps |
|---|---|---|
| 1. Not ready for a fresh worktree from origin/main | PARTLY CLOSED. Task 0 exists and its counts hold. | E1, E2, E3 |
| 2. The pre-approval test is missing from the F1 gate | PARTLY CLOSED. The test is created in Task 1 and checked in Task 2. | E4, E5 |
| 3. The red-before verifier accepts a wrong failure | CLOSED for the leg states (exact leg line). | E6 (small) |
| 4. The 401 test is not an automatic guard | CLOSED for rule F1, rule G and the Brain rule of legs Q1, Q2, Q4 (a): they run in the release gate. | E5, E7, E8 |

Exact edits (file: 401-F1-PLAN-r2.md):

- E1 (Major 1; the base is not on main). OR-45 and OR-51: no branch merges to main before the one cut.
  - Frontmatter `base:`: replace `The commit on main that holds the merged boundary work` with `The tip commit of the stage branch that holds the boundary work`.
  - Context "Base and order", bullet 2: replace `BASE is the commit on main that holds the boundary merge.` with `BASE is the tip commit of the stage branch that holds the boundary work.`
  - Task 0 step 3: replace the step with: `3. Ancestry. git merge-base --is-ancestor 88c8306e7 <BASE> must exit 0. git merge-base --is-ancestor <tip of fix/261127-boundary> <BASE> must exit 0. The main session gives both shas.` Reason: the check `--is-ancestor <BASE> main` cannot pass, and its fallback is a statement, not a check.
- E2 (Major 1; the shared file list is wrong). The boundary plan edits 27 surface files, not 14: 13 commands (the 7 named, plus new-project, rooms, room, rs-experts, bono, dominant-designs), their 13 mirrors, and skills/conversation-mode/SKILL.md (PROVEN: its `files_modified` list). tests/test-363-command-contract.cjs is in both plans.
  - Context "Base and order": replace `Files that both plans touch (14): ...` with the 27 files; replace `No other file is in both plans.` with `tests/test-363-command-contract.cjs is in both plans (leg P1 there; cause (d) here).`
  - Task 0 step 8: replace the step with: `8. Shared files. For each path of git diff --name-only 88c8306e7 <BASE> -- commands skills agents (expected 27): git diff 88c8306e7 <BASE> -- <path> must show no changed line above the closing fence. If one frontmatter line changed, stop.`
- E3 (Major 1; 2 pinned counts are not in the preflight). Task 0 step 7, add: `awk 'FNR==1{inb=($0=="---"); s=0; next} inb&&$0=="---"{inb=0;next} inb&&index($0,"---"){s=1} inb&&/^allowed-tools:/{ if(s) dead++; else live++ } END{print "host-read " live " dead " dead}' commands/*.md skills/*/SKILL.md agents/*.md` prints `host-read 118 dead 109`. (PROVEN on origin/main.)
- E4 (Major 2; Task 3 does not run the test). The table of Codex findings says "in each verifier from Task 2 on". The `<automated>` line of Task 3 has no call of it. Append to that line: ` && test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 "`.
- E5 (Majors 2 and 4; the runner leg hides new failures). Task 1 step 13 gives the leg `run_known` with the signature `Q3 dist`. `run_known` (tests/run-all-363.sh lines 71 to 82, PROVEN) counts ANY failing run whose output holds the signature as KNOWN. While dist is stale, the output always holds it. So a new failure of Q1, Q2, Q4 or Q6 gives exit 0 of the runner, in Task 4 and in every later gate.
  - Step 13: replace the `run_known` sentence with: `The leg of tests/test-401-no-brain-preapproval.cjs is a run leg that compares the exact leg line: bash -c 'test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE "^(ok|FAIL): [A-Z][0-9]+" | tr "\n" " ")" = "ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 "'. Plan 401-02 makes it a plain leg after the dist commit.`
  - Task 4 step 2 and verification item 1: replace `3 legs PASSED and 1 leg KNOWN (Q3 dist)` with `4 legs PASSED`.
- E6 (Major 3; the cause of a red leg is prose only). Step 15 says that G1 names exactly 4 files, G2 exactly 109, and Q1 and Q2 count 22 entries in 10 commands. The `<automated>` line does not check it. Edit the behavior block: `Each of G1, G2, Q1 and Q2 prints, when it fails, one more line: count: <leg id> <n>.` Append to the `<automated>` line of Task 1 a compare of those 4 lines with the values of step 15.
- E7 (Major 4; one rule is outside the release gate). `brainFindings` holds legs Q1, Q2 and Q4 (a). Leg Q4 (b) (a hook or a script that sets `permissionDecision` to `allow`) runs only from tests/run-all-401.sh, and no required runner calls that file (scripts/release-lib/suite-gate.sh line 35 holds run-all-366 and run-all-395 only). Task 1 step 9: replace `and the files of leg Q4 (a)` with `and the files of leg Q4 (a) and (b)`.
- E8 (Major 4; the gate script must not depend on the working directory). scripts/doctor.cjs line 1326 starts each gate script with no `cwd` option. Task 1 steps 7 and 9: after `an optional --root <dir>` add `; the default root is path.resolve(__dirname, '..'), not the working directory`. Leg G7: add arm `(f) --check started from another working directory gives the same result`.
- E9 (not a Codex item; without it the executor stops). 401-CONTEXT.md, last section: Option A is a decision of the main session under OR-45, OR-46 and OR-47; the owner can overrule. The plan still says that the owner has not ruled.
  - Frontmatter `written_for`: replace `The owner has NOT ruled yet. Do not start the executor before the owner answers the question below.` with `Decided: Option A, by the main session on 2026-11-27 (401-CONTEXT.md, last section); the owner can overrule.`
  - Task 0 step 1: replace the step with: `1. Decision record. The executor prompt must hold the Option A record: the owner answer "keep them switched off", or the decision of the main session of 2026-11-27 (401-CONTEXT.md, last section). If it holds neither, stop and return NEEDS_HUMAN with the question of the objective.`
- E10 (not a Codex item; OR-47). No task asks for the 4 answers before the first edit, and the output section names no outside evidence. Task 1 step 1: add `Write the 4 answers of the OR-47 pass in the SUMMARY notes before the first edit.` Output section: add `Outside evidence: the live check AC3a.4 (plan 401-03a); a run of both check scripts on a clean export of the branch by a session that is not the builder; a host-view census by a second parser.`
- E11 (not a Codex item; later slices). `--write-fixture --target-from-split-state` refuses to run when 0 files offend (step 9). After this plan no mode can change data/tool-grants.json. Plan 401-05 deletes 12 files that the fixture names as host-read (PROVEN), and each new command or skill of Phases 404 and 405 with a tool list fails `check-tool-grants --check` at the release gate until its row exists. Task 1 step 9: add the mode `--prune-missing --owner-record <text>` (delete the rows of absent files and the sets that no row uses; add nothing; exit 2 with no record) with one arm in leg G7. Plan 401-05 builds this mode itself when F1 does not (its item PA-1). Open for the main session: how a NEW surface file gets its row (item D-4).

## 5. Open items for the main session (found while planning)

| Id | Item | Evidence | Plan |
|---|---|---|---|
| D-1 | After the boundary fixes, pipelines/analogy/03-search.md holds the unscoped name `mcp__mindrian-brain__brain_search`. The folder ships (package.json line 22). The scope of slice 3 and leg N1 do not reach pipelines/. In scope, or keep-list? | ASSUMED from the boundary plan text (its "New text (exact)" section) | 401-03 (blocked_by); 401-01 reports the measured count |
| D-2 | 11 commands carry the firing block and also name the card tool in their body. `stampBody` treats such a body as pre-wired and returns the file with no block. A stamp run removes the block from them and from their mirrors (22 files). This is the cause of the 11 pending files of `--check`. Step 0 of the design has no outcome for it; AC6.2 cannot hold as written; tests/test-219-qualify.cjs line 493 pins the marker in one of them. | PROVEN on an export of origin/main: for doctor, scout and room the output of `stampBody` has no marker and is 999 bytes shorter | 401-06 (blocked_by; input D-2) |
| D-3 | commands/admin.md step 10 (lines 384 to 437) tells the person that `--execute` mutates the Brain. After ruling O3 the script refuses. The design names no edit of that text. | PROVEN (file text) | 401-02 item PA-1 (applied only with `PA-1: APPLY`) |
| D-4 | The tool grant fixture has no maintenance mode after F1 (see E11). Who adds the row of a new command or skill, with which owner record? | PROVEN from the F1 plan text | 401-05 item PA-1 covers removals only |
| D-5 | CUT_VERSION: the version of the one cut is the value of `retired_in` for the 6 removed commands (scripts/check-registry-drift.cjs line 36). | PROVEN (rule); the value is not decided | 401-05 input |
| D-6 | The program plan v2 puts slice 2 in stage 3. The design permits it before the 405 foundation, and it is the first dist regeneration (it heals leg Q3 and the runner). | 401-405-E2E-PLAN-v2.md lines 57 to 59 | 401-02 is marked READY; the main session sets the stage |

Corrections of the design that the plans apply (each one PROVEN on origin/main; no design decision):

- Slice 2, leg R1: on the base, `--execute` does not stop at the key check. lib/core/brain-client.cjs `isAvailable()` (lines 244 to 246) is true for any Brain address that is not empty, so the old code goes on to a network read. Every run in plan 401-02 sets `MINDRIAN_BRAIN_URL=http://127.0.0.1:9`, and the red run is refused when a root `.env` or the driver folder exists.
- Slice 2: the reword of lib/brain/curation-batch.cjs lines 28 to 30 must end with `getNeo4jCreds reads`, or line 31 loses its subject. .gitignore line 92 and one sentence of .env.brain.template go with the deleted lines.
- Slice 4: the golden of test-384 changes only by removed `$schema` keys; when the write switch would also write an older drift, the keys are removed by a transform (reading DC-1).
- Slice 6: AC6.3 measures the constant: 941 B today, not 998 B (998 B is the block with its 2 marker lines).
- Slice 7: by the rule of `descriptionOf` the 7 files above 300 B are 924, 762, 640, 549, 530, 357 and 306 B; the totals are 7,265, 12,178 and 3,212 (sum 22,655, the fixture total). The design numbers used the parsed value.
- Slice 1: the group "Phase 401 tooling" is a path rule, because the F1 tests also hold the patterns in their arms.

## 6. Limits that every plan states

Temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME for each test, script and gate, with the Brain address at a closed loopback port (the live checks use the real HOME for the host login only, and say so); explicit paths in `git add` and `git commit`; no `git add -A`; no stash; no push; no merge; no rebase; no `--no-verify` and no `COMMIT_NO_VERIFY=1`; no em dash; no en dash; no personal name, user name, host name or home path in a tracked file or a commit message; no test weakened; a pin moves only when the plan names it. Each plan has a red test first for each behaviour change, checked by the exact line of leg states. Each output section requires the 4 points of OR-47 in the SUMMARY before the first edit of each task and names outside evidence that the builder does not write.

## 7. Report fields

STATUS: DONE (plans only).
CHANGED: 401-01-PLAN.md, 401-02-PLAN.md, 401-03a-PLAN.md, 401-03-PLAN.md, 401-04-PLAN.md, 401-05-PLAN.md, 401-06-PLAN.md, 401-07-PLAN.md, 401-PLAN-INDEX.md in this folder. No commit.
VERIFIED: code facts with `git show origin/main:<path>` and on an export of origin/main at 88c8306e7 (counts of the F1 preflight; `stamp-firing-block --check`; `stampBody` on 3 files; description bytes; the run_known helper; the coverage-gate point). The read-only queries `frontmatter.validate --schema plan` and `verify.plan-structure` of gsd-tools give valid for 8 of 8 plan files. No file of this set holds an em dash, an en dash, a personal name or a home path (scan).
UNVERIFIED: the state of the tree after the boundary fixes and after F1 (neither branch is built); the host flags of plan 401-03a; the SDK accessor from plugin code (spike of 401-04); no plan checker agent read the plans.
RISKS: the F1 runner leg hides new failures until E5 is applied; a stamp run of slice 6 removes 22 blocks until D-2 is decided; BLOCKED plans hold line hints that Phases 402 and 405 move (each has a Task 0 that measures again).
NEXT: apply E1 to E11 to the F1 plan (E9 first), then run a plan checker on 401-01 and 401-02.
