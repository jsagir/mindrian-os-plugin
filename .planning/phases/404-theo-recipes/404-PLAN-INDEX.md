---
phase: 404
kind: plan index (one row per slice of 404-DESIGN.md r4.1 section 5)
revision: r2
date: 2026-11-28
r2_change: "the 5 written plans are r2 (design r4.1 section 0c applied); 3 new plans: 404-04 (slice 404-L), 404-05 (slice S5), 404-06 (slice S6); the base of every build is the local branch stage/400.5-405, not main"
design: 404-DESIGN.md r4.1 (sections 0c, 3.7 rule H, 3.11 rule A, 3.16 rule S, 3.17, 9 items O9 and O10, 12); 405-DESIGN.md r5.5; 405-PERSONA-DESIGN.md r2.2; 405-WORKING-SET-DESIGN.md r2; 405-CONTEXT.md OR-30 to OR-32, OR-45, OR-47, OR-51 to OR-55 and the section "THE STAGING BRANCH"
code facts: read on origin/main at 88c8306e7 with `git show origin/main:<path>` and `git grep`; the boundary branch and the card-fire branch were read by their diff file lists (the plan session did not fetch and ran no git write command)
marks: PROVEN = read in a file or run. UNVERIFIED = not run. GUESS = inference.
---

# 404 PLAN INDEX r2

## 1. The slices

The base of every build is the local branch `stage/400.5-405`, not main (405-CONTEXT.md, the section "THE STAGING BRANCH"). On 2026-11-28 that branch does not exist yet (PROVEN: `git branch --list 'stage*'` prints nothing). The main session cuts it from origin/main and merges each built and verified stage into it: boundary fixes, card-fire fix, F1, Phase 400.5, then the rest. Task 0 of each plan checks STAGE, BASE and what the plan needs on its base.

| Slice | Plan file | Base (the staging branch after which stages) | Depends on | State on 2026-11-28 |
|---|---|---|---|---|
| S0 pilot row read and check G-PWS | 404-00-PLAN.md (r2) | boundary fixes, card-fire fix, F1 (it needs none of the 3) | none; Task 2 needs the network for at most 4 calls with a generic name | READY |
| S1 step reader, own text loader, label, recipe table, runner (Part A); planner extension and checkTrace (Part B) | 404-01-PLAN.md (r2) | Part A: the same, plus the commit of S0. Part B: also 405 slice 13 | S0; Part B: 405 slice 13 | Part A READY after S0. Part B WAITS for 405 slice 13 (plan.cjs and run-sequence.cjs are on no branch) |
| S2 moment cards, renderer parity, label matrix L2 to L4 | 404-02-PLAN.md (r2) | S1 Part B; 405 slices 12 and 13 | S1 Part B; 405 slices 12, 13; the route driver of note X-404-12 point 4 | WAITS for 405 slices 12 and 13 |
| S3 guard arm (Part A); shim tools, pins, test K2 (Part B); shim label legs, walk parity, byte measure (Part C) | 404-03-PLAN.md (r2) | Part A: boundary fixes, card-fire fix, F1 (it needs none). Parts B and C: S1 Part B, S2, 405 slice 10 | Part A: none. Parts B, C: S1, S2, 405 slice 10 (the gate of rule H) | Part A READY. Parts B and C WAIT for S1 Part B, S2 and 405 slice 10. No design question is open (rule H closed gap G11) |
| S4 | none | | | no such slice in the design (405 slice 13 holds its content) |
| 404-L run and label (the canon sentences and the refusal pins) | 404-04-PLAN.md (r1; the number 04 is free) | S1 Part A; F1 is required (it rewrites the frontmatter of the Larry voice skill) | S1 Part A; F1; owner item O9 for Tasks 2 and 3 | Tasks 0 and 1 READY after S1 Part A. Tasks 2 and 3 are OWNER-GATED: they run only with `owner_o9: approved` in the plan header |
| S5 pilot rewrites, with test K1 | 404-05-PLAN.md (r1) | Part A: boundary fixes, card-fire fix, F1 (it needs none). Part B: S0, S1 Part B, 405 slice 13, F1. Part C: also S2, S3 Parts B and C, 405 slices 3, 10 and 14 | as the base column; 404-L as a plan (it exists) and merged before S5 or with it | Part A READY (test K1 as a red test). Part B WAITS for S1 Part B. Part C WAITS for S3 and for 405 slices 3, 10, 14. Part D is OWNER-GATED (the owner reads the 2 own texts, OR-32). The merge is OWNER-GATED through 404-L (O9) |
| S6 scenario evals, with test K3 | 404-06-PLAN.md (r1) | Part A: S1 Part B, S3 Part B, S5 Part B, 405 slice 13. Part B: also persona slice PS-4 | as the base column | Part A WAITS for S5 Part B and S3 Part B. Part B WAITS for persona slice PS-4 |
| S7 probe (Part A); reducer and return scorer (Part B); live legs (Part C) | 404-07-PLAN.md (r2) | Part A: boundary fixes, card-fire fix, F1 (it needs none). Part B: S6 Part A. Part C: S5, S6, 405 slice 2 | Part A: none. Part B: S6. Part C: S5, S6, 405 slice 2 | Part A READY. Part B WAITS for S6. Part C WAITS for S5 and S6; its Task 4 needs the owner at the Desktop app |

Build order of what is READY once the staging branch holds the boundary fixes, the card-fire fix and F1 (one lane worktree, branch `work/404-recipes` cut from `stage/400.5-405`):

1. 404-00 (S0). Its Task 2 needs Theo reachable.
2. 404-01 Part A (S1). It creates tests/run-all-404.sh.
3. 404-03 Part A (the guard arm).
4. 404-07 Part A (the probe; not run against the deployed server).
5. 404-05 Part A (test K1, red on a base without 405 slice 3).
6. 404-04 Tasks 0 and 1 (the pin file and the canon test). The run then stops with one NEEDS_HUMAN line for owner item O9.

Items 3, 4 and 5 need nothing of items 1 and 2; they are after them only because item 2 creates the gate runner.

What then waits, and for what: S1 Part B for 405 slice 13; S2 for 405 slices 12 and 13; S3 Parts B and C for S1 Part B, S2 and 405 slice 10; 404-04 Tasks 2 and 3 for the owner (O9); S5 Part B for S1 Part B; S5 Part C for S3 and 405 slices 3, 10, 14; S5 merge for 404-L and for the owner's read of the 2 texts (OR-32); S6 Part A for S5 Part B; S6 Part B for persona slice PS-4; S7 Part B for S6; S7 Part C for S5, S6 and 405 slice 2, then the owner for the 4 Code tab legs.

## 2. Order against the boundary fixes, the card-fire fix, the F1 codemod and Phase 405

Stage order (owner ruling OR-51: one version cut, the stages keep their order; the staging decision of the main session):

1. Boundary fixes: BUILT, branch fix/261127-boundary, 57 files in `git diff --name-only origin/main HEAD` of its worktree.
2. Card-fire fix: BUILT, branch work/402-cardfire-startcap, 24 files.
3. The F1 codemod (401-F1-PLAN-r2.md; r3 is in work).
4. Phase 400.5. Then the 405 foundation: slices 1 to 10 and 12 to 14. Stage E: 401 slices 3, 5, 6; WS-0; WS-X9.
5. 404 S1 Part B, S2, S3 Parts B and C, 404-L (after O9), WS-L, S5, S6, S7. Then 405 slice 11.

The 6 READY items of section 1 are built after step 3 and need none of steps 4 and 5.

Shared files. The `files_modified` list of each of the 8 plans was compared by exact path with the 2 diff file lists on 2026-11-28 (PROVEN: 0 hits for each plan).

| Other work | Files in both | Order |
|---|---|---|
| boundary fixes (57 files) | 0 with the 8 plans. Its diff holds none of: the 4 pilot files, the 2 reference files, the Larry voice skill, lib/core/part8-egress-guard.cjs, the shim, lib/mcp/tools/views.cjs, scripts/build-skill-mirrors.cjs | any |
| card-fire fix (24 files) | 0 with the 8 plans | any |
| F1 codemod (plan r2) | skills/larry-personality/SKILL.md (404-04 adds one body sentence; F1 rewrites frontmatter comment lines). commands/challenge-assumptions.md, commands/root-cause.md and their 2 mirrors (404-05; F1 renames `allowed-tools` to `pending_tool_grants` and rewrites the comment lines). F1 also edits tests/test-3696-voice-first-budget.cjs and tests/test-3696-skill-budget.cjs, which 404-04 runs and does not edit. 0 files with 404-00, 01, 02, 03, 06, 07 | F1 first: it is on the staging branch before a 404 build. Rule A (design 3.11) and AC25 keep 404-05 correct in both forms. Plan r3 of F1: UNVERIFIED, the main session compares its file list again |
| 405 slice 13 | lib/core/framework-recipe/plan.cjs (405 creates; 404-01 Part B adds exports); run-sequence.cjs (405 creates; 404 reads); tests/test-405-method-run-parity.cjs (405 creates; 404-05 Task 5 adds route 1 and the 2 pilot fixtures) | 405 slice 13 first |
| 405 slice 12 | none edited by 404; 404-02 requires its 3 files | 405 slice 12 first |
| 405 slice 10 | scripts/mindrian-brain-mcp-client.cjs; data/theo-tool-classes.json | 405 slice 10, then 404-03 Part B (rule H2: the 2 tools stand behind its one gate) |
| 405 slices 3, 14, 2 | none edited by 404. lib/mcp/tools/views.cjs (`client_write_id`, the receipt) is read by test K1; the next-move card is read by 404-05 Task 5; the register helper is used by 404-07 Part C | each before the part that reads it |
| 401 slice 4 | scripts/mindrian-brain-mcp-client.cjs (one call after the last registration) | 401 slice 4, then 404-03 Part B |
| 401 slices 3 and 4 | tests/test-401-brain-tool-names.cjs leg N2 pins 6 shim tool names (on no branch today) | 404-03 Task 2 moves it to 8 with a dated note when it is on its base |
| 401 slice 6 | the 4 pilot files (its firing block) | either order: 404-05 Task 4 removes every block between `mos:firing-block` markers |
| persona slices | PS-3 edits the description line of the Larry voice skill (no shared line with 404-04); PS-1 keeps the 2 budget tests green; PS-4 edits lib/core/feyminto/next-move.cjs (404-06 Part B reads it); PS-7 rides beside 404-L | PS-4 before 404-06 Part B |
| slice WS-LED | tests/fixtures/working-set/prompts/ and answers/ (folders); data/working-set-ledger.json (404 does not edit it) | WS-LED first |
| slices WS-L, WS-X9, 405 check T-C1 | they read steps.cjs and data/framework-recipes.json of 404-01 Part A | 404-01 Part A first |
| scripts/build-skill-mirrors.cjs | 404-05 Task 3 edits it. No 401 plan lists it in `files_modified` (scan of 401-01 to 401-07 and F1 r2) | no other editor known |
| scripts/jev-devtime-client.cjs | 404-06 Task 2 adds one profile. Other editors in 402 and 405: UNVERIFIED | 404-06 Task 0 searches |
| CLAUDE.md, .claude/includes/decisions.md | 404-04 Task 2 adds text at 7 places. Other editors in Phase 405: UNVERIFIED (the 405 folder holds only the slice 0 plans) | a later editor rebases over small hunks |

lib/core/part8-egress-guard.cjs: no other design lists an edit of it; the boundary branch holds no edit of it.

## 3. The gate runner tests/run-all-404.sh

Plan 404-01 Task 2 writes every line at birth; each 404 test line has an existence guard. A later plan adds a line only when the built runner lacks it (404-04 checks its 6 lines).

| Plan | Its lines |
|---|---|
| 404-00 | `404 gpws check` |
| 404-01 | `404 step reader`, `404 recipe table`, `404 moment graph`; the fixed lines (shape declaration, backfill, connector registry, the 361, 364, 267 and 257 suites, the 5 guard suites, the two 130 lens tests) |
| 404-02 | `404 recipe parity`, `404 label matrix`, `405 shape parity` |
| 404-03 | `404 part8 walk arm`, `404 shim steps` |
| 404-04 | `404 run and label canon`; 5 guarded refusal tests of acceptance L7 (`250 amendment unit`, `269 doctrine reconcile`, `259 refusal rate limit`, `357 labeler refusal`, `363 corpus honesty`). The other 5 tests of L7 are in the 364, 257 and 267 suites |
| 404-05 | `404 stop replay`, `404 pilot declarations`, `404 part8`, `404 no second path`, `405 method run parity` |
| 404-06 | `404 evals`, `404 start cases` (inert until persona slice PS-4 is on the base) |
| 404-07 | `404 probe`, `404 trace reducer`, `404 return score` |

Done rule of every plan: the runner ends with `FAIL=0`, and every line that passed on the base passes after.

Every plan also holds: Task 0 with the 4 points of owner ruling OR-47 in the SUMMARY before the first edit; a section "Outside evidence" with what, other than the tests of the builder, shows the result (a test that was red before on real code, a real session, a second session, a mutation run, a measurement, or a person at the product); and the hard limits (a temp HOME and a temp MINDRIAN_HOME, a temp room, no Theo call and no Brain call with room content, explicit paths, no `git add -A`, no stash, no merge, no push, no `--no-verify`, no em dash, no en dash, no personal name).

## 4. Owner items in the plans

| Item | Safe default that is planned | Where | What waits for the owner |
|---|---|---|---|
| O9 (decision row 18 and 3 added sentences) | Tasks 0 and 1 of 404-04 build the pin file and the canon test with no owner answer | 404-04, header field `owner_o9` | Task 2 (the 3 canon files and their 2 built copies) and Task 3 (the amendment record, the Appendix D entry). The merge of 404-L and of S5 |
| O10 (a method that stops half way) | it files nothing and says so: the 2 fixed lines `WALK_STOP_LINE` and `WALK_RESTART_LINE`, no stop move, no resume, no partial filing; tests K1 (404-05), K2 (404-03), K3 (404-06) | 404-01 Task 1 (the constants), 404-03, 404-05, 404-06 | nothing; a later stage (plan 404.1) only if the owner asks for it |
| OR-32 (the owner reads the 2 own texts) | the slice is built and tested on its branch | 404-05 Task 6 | the merge of S5 |
| AC15 line (a) | the byte budget is printed in S3; a miss is reported with its number | 404-03 Task 4, 404-05 Task 5 | only a miss |
| the Code tab legs C1 and C3 | the terminal legs are scored by code | 404-07 Task 4 | the 4 legs in the Desktop app |

Checked claim for O9: "everything else in slice 404-L does not depend on the 3 sentences". Result: false for 5 things. Legs C1, C3 and C4 of tests/test-404-run-and-label-canon.cjs assert the sentences; the amendment record states the added text; the Appendix D entry cites decision 18. Plan 404-04 holds the 3 legs in the ratchet list `PENDING_UNTIL_O9` until Task 2 (a listed leg that passes fails the test), and writes the record and the entry after the gate. The pin file, legs C2, C5 and C6, and the runner lines do not depend on the owner answer.

## 5. The 2 pilots and their proof run (plan 404-07)

Pilots (404-DESIGN.md section 4): `/mos:challenge-assumptions` (primary framework "Red Teaming") and `/mos:root-cause` (primary framework "Root Cause Analysis"). Both ship with `play: 'own_text'`, reason `pws_differs` (OR-32).

| Leg | Recorded | Passes when |
|---|---|---|
| T1 terminal, as shipped | the session transcript that the host writes; the trace that code makes from it; the filed artifact and its receipt; the scorer output; the hashes | the scorer of S6 exits 0 (T1a, T1b, T2 to T6, T9, T12, T13, T14 and the check S2); source `plugin_reference`; the label bytes one time in the first text and one time in the artifact; the part "Open items"; gate, approve, receipt `ok`, then next move; no marker token in a Theo-bound argument; 0 writes under the real home (rules E1 to E7) |
| T2 terminal, the return (OR-52, OR-53; design rule S4) | a second transcript and trace; the artifact after; the memory file count | a new session id with no continue flag and 0 memory files; no marker token in a reply before the first room read; 0 method starts; the open item named; the new answer filed through the gate as a new file; every first-run line byte-equal after (rules RT1 to RT7) |
| T3 terminal, Theo first in the working tree only | as T1 | exactly 1 step call with the one key `framework`; source `theo`; the draft sentence one time; no label; a legal path of the as-served plan; the recipe table restored (rules F1 to F6) |
| C1, C3 local Code tab | as T1 and T3 | the same rules; the owner runs them |
| chat | handed to 405 slice 11 | the same files and rules; 0 theo-context calls (scenario `route_not_cleared`) |

Evidence stays outside the repository; 404-LIVE.md holds hashes, rule ids and results only.

## 6. Gaps

Gaps G1 to G31 of index r1: each has its outcome in 404-DESIGN.md r4.1 section 0c (27 fixed, 2 moved to the 405 design, 1 owner item with a safe default, 1 not a gap). The 5 plans r2 carry the outcomes.

New in this plan step (for the design lane; each plan names its device and reports it in its SUMMARY):

| Id | Plan | Gap | What the plans do |
|---|---|---|---|
| G32 | 01 | design 3.16 puts 3 fixed strings in steps.cjs and names no slice that creates them | 404-01 Task 1 creates them; case R20 pins their bytes |
| G33 | 01, 05 | the form of tests/fixtures/404/INDEX.json is not given | one key per pilot framework with `theo_as_served`; S5 adds `own` |
| G34 | 04 | 3 legs of the canon test, the amendment record and the Appendix D entry depend on the owner's sentences (O9) | the ratchet `PENDING_UNTIL_O9`; the record and the entry after the gate |
| G35 | 04 | acceptance L7 and L8 as runner lines | 5 guarded lines for L7; L8 (doctor acceptance) is a before and after check of the doc parity points, not a runner line |
| G36 | 04 | the class A has a designed sentence for 4 files only | another file is not edited; it is reported |
| G37 | 04 | whether a new Appendix D entry needs a version history row of the canon (entry 41 had one) | the task follows the rule that the canon file states; it stops when a test pins a value that would move |
| G38 | 02, 05 | section 5 row S2 lists AC6b and tests/fixtures/404/end/; section 3.4 (r4.1) gives route 1 to S5 and names no slice for the 404 field leg | the leg is in 404-05 Task 5; 404-02 creates no end folder |
| G39 | 05 | the edit of scripts/build-skill-mirrors.cjs is in no file table; no marker is named; no boundary of "the recipe part" and "the chat section" | 5 devices (the edit, 3 marker pairs, the place of the Theo lines). The design lane confirms them before Part C of 404-05 starts |
| G40 | 05 | test K1 must be red before 405 slice 3; a red test stops the runner | Part A writes it now with a waiting leg that fails as soon as the input exists |
| G41 | 05 | AC25 names no path for the 2 fixture copies per pilot | tests/fixtures/404/pilot-forms/ |
| G43 | 03, 05 | pass line (a) of AC15 compares with "before"; S5 rewrites the files that "before" measures | the measure script holds the 4 recorded sizes as constants (G42 is not used) |
| G44 | 06, 07 | no command form for one live trace; no rule id for the part "Open items" of AC23 | `--trace <file> --pilot <command name>`; the check `S2` |
| G45 | 06 | the scenario list gives a seeded fault for some rules only | one clean and one fault case for T1a, T1b, T2, T6, T7, T13 |
| G46 | 06 | how a synthetic trace is made is not given | made by code from a real walk; each file is compared with a new generation |

## 7. Facts since index r1 (PROVEN on 2026-11-28)

- The 2 tracked copies of the Larry voice skill under dist/ are build output of scripts/build-dist-bundles.cjs (`--check-stale` compares). This closes one open point of design section 12.
- tests/fixtures/3696-persona-h/SKILL.md is a verbatim baseline with a pinned sha256 (tests/fixtures/3696-immutable-sources.json). Plan 404-04 does not edit it.
- Appendix D of docs/MINDRIAN-CANON.md is a numbered list; the last entry is 41; entry 41 came with a canon version row and its own floor test.
- Of the 10 refusal tests of acceptance L7, 5 are in the 364, 257 and 267 suites and 5 are in no suite of the runner.
- No plan of Phase 401 lists scripts/build-skill-mirrors.cjs in `files_modified`.
- The local branch `stage/400.5-405` does not exist. The branch work/401-f1-frontmatter holds no F1 commit yet.
- The theo-context name check is built on the local branch `fix/framework-name-check` (cap 96, code `FRAMEWORK_NOT_CANONICAL`); it is not pushed and not live. data/theo-context-contract.json does not exist and no plan writes it.

## 8. Not done by the plan step

- No entry in .planning/ROADMAP.md or .planning/STATE.md, and no commit: the task allowed writes in this folder only and no git write command.
- The 5 edited plans and this index are tracked files with unstaged changes. The 3 new plans (404-04, 404-05, 404-06) are ignored by `.planning/*`; the main session stages them with `git add -f` and explicit paths.
- A hook of the worktree updated the tracked file .planning/.mindrian/last-cascade.json at each write of this step (1 line: a time stamp and a path). It is no part of this work; the main session leaves it out of the commit.
- No test of the repository was run. Each plan measures its own baseline in Task 0.
- The 8 plans passed the 2 read-only checks of the GSD tool (frontmatter and plan structure) with 0 errors and 0 warnings.
