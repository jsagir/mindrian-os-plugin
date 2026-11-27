---
phase: 404
kind: plan index (one row per slice of 404-DESIGN.md r4 section 5)
date: 2026-11-28
design: 404-DESIGN.md r4; 405-DESIGN.md r5.5 (3.12.6, 3.12.7); 405-PERSONA-DESIGN.md r2.2 (sections 4 and 5); 405-WORKING-SET-DESIGN.md r2; 405-CONTEXT.md OR-30 to OR-32, OR-42, OR-43, OR-45 to OR-47, OR-50 to OR-53
code facts: read on origin/main at 88c8306e7 with `git show origin/main:<path>` (the plan session did not fetch; the main session fetches before it passes a BASE)
marks: PROVEN = read in a file or run. UNVERIFIED = not run. GUESS = inference.
---

# 404 PLAN INDEX

## 1. The slices

| Slice | Plan file | Base (the main session passes the sha) | Depends on | State on 2026-11-28 |
|---|---|---|---|---|
| S0 pilot row read and check G-PWS | 404-00-PLAN.md | origin/main at 88c8306e7 or later | none; Task 2 needs the network for 4 calls with a generic name | READY |
| S1 step reader, own text loader, label, recipe table, runner (Part A); planner extension and checkTrace (Part B) | 404-01-PLAN.md | Part A: the commit of S0. Part B: also 405 slice 13 | S0; Part B: 405 slice 13 | Part A READY after S0. Part B WAITS: lib/core/framework-recipe/plan.cjs and run-sequence.cjs are on no branch |
| S2 moment cards, renderer parity, label matrix L2 to L4 | 404-02-PLAN.md | S1 Part B and 405 slices 12 and 13 | S1 Part B; 405 slices 12, 13 | PLAN WRITTEN; WAITS for 405 slices 12 and 13 |
| S3 guard arm (Part A); shim tools and pins (Part B); shim label legs, walk parity, byte measure (Part C) | 404-03-PLAN.md | Part A: origin/main. Parts B and C: S1, S2 and the shim edit of 405 slice 10 | Part A: none. Parts B, C: S1, S2, 405 slice 10, one design rule for gap G11 | Part A READY. Parts B and C WAIT; Part B is BLOCKED until gap G11 has one rule |
| S4 | none | | | no such slice in design r4 (405 slice 13 holds its content) |
| 404-L run and label (the canon lines and tests that say "refuse") | none | | S1 | BLOCKED: no design section owns its content (section 3 below) |
| S5 pilot rewrites | none | | S3; 401 slices 1, 3, 5; F1; WS-X9; SP1c; 404-L as a plan; the owner reads the 2 texts | BLOCKED (section 3 below) |
| S6 scenario evals | none | | S5; persona slices PS-4 and PS-5 | BLOCKED (section 3 below) |
| S7 proof run of the 2 pilots; probe of the theo-context check | 404-07-PLAN.md | Part A: origin/main. Part B: S6. Part C: S5, S6, 405 slice 2 | Part A: none. Part B: S6 and the scope word for gap G19. Part C: S5, S6 | Part A READY. Parts B and C WAIT |

Ready to execute now, on a branch cut from origin/main, beside every other lane: 404-00; then 404-01 Part A; 404-03 Part A; 404-07 Part A.

## 2. Order against the boundary fixes, the F1 codemod and Phase 405

Program order (401-405-E2E-PLAN-v2.md "Strict order" and lane L10; 405-WORKING-SET-DESIGN.md P.4; owner ruling OR-51: one version cut, the stages keep their order):

1. quick 261127-bnd, branch fix/261127-boundary, cut from origin/main.
2. The F1 codemod (401-F1-PLAN-r2.md) on top of the merged boundary work.
3. The 405 branch rebases one time on F1. Then the 405 foundation: slices 1 to 10 and 12 to 14.
4. Stage E: 401 slices 3, 5, 6; WS-0; WS-X9; the other registry editors.
5. 404 S1 Part B, S2, S3 Parts B and C, 404-L, WS-L, S5, S6, S7. Then 405 slice 11.
The 4 ready parts of section 1 need none of steps 1 to 4.

Shared files (checked by path on 2026-11-28):

| Other plan | Files in both | Order |
|---|---|---|
| quick 261127-bnd (56 files) | 0 with 404-00, 404-01, 404-02, 404-03, 404-07. PROVEN | any |
| F1 codemod (commands, skills and agents frontmatter; scripts/doctor.cjs; scripts/build-new-surface.cjs; data/harness-manifest.json; 3 tests) | 0 with the 5 written plans. PROVEN. Slice S5 edits 2 commands and 2 mirrors that F1 rewrites | F1 before S5 |
| 405 slice 13 | lib/core/framework-recipe/plan.cjs (405 creates; 404-01 Part B adds exports); run-sequence.cjs (405 creates; 404 reads); tests/test-405-method-run-parity.cjs (405 creates; slice S5 adds route 1 and the pilot fixtures, note X-405-2) | 405 slice 13 first |
| 405 slice 12 | none edited by 404; 404-02 requires its 3 files | 405 slice 12 first |
| 405 slice 10 | scripts/mindrian-brain-mcp-client.cjs; data/theo-tool-classes.json | 405 slice 10, then 404-03 Part B |
| 401 slice 4 | scripts/mindrian-brain-mcp-client.cjs (one call after the last registration) | 401 slice 4, then 404-03 Part B; the 2 tools are registered before that call |
| 401 slices 3 and 4 | their new tests pin 6 shim tool names (N2, Z3) | 404-03 Task 2 Step 1 finds each pin by search and moves it with a dated note |
| slice WS-LED | tests/fixtures/working-set/prompts/ and answers/ (folders); data/working-set-ledger.json (404 does not edit it) | WS-LED first |
| slices WS-L, WS-X9, persona PS-7, 405 check T-C1 | they read steps.cjs and data/framework-recipes.json of 404-01 Part A | 404-01 Part A first |

lib/core/part8-egress-guard.cjs: no other design lists an edit of it (grep of the 401 design and the 5 files of the 405 folder that name it). The boundary plan forbids an edit of it.

## 3. Why S5, S6 and 404-L have no plan

404-L. 404-DESIGN.md lines 537-548 list the refusal pins and say that the canon lines are "outside the 404 folder". 405-WORKING-SET-DESIGN.md P.4 row 4.4 and 405-PERSONA-DESIGN.md slice PS-7 name Phase 404 as the owner. No file says which sentence of which file changes to which text. Needed first: one design note with that table. Slice S5 does not merge before 404-L exists as a plan (404-DESIGN.md line 697).

S5. Inputs that do not exist:
- the code of S1 to S3 (the shim result fields, `declaredStages`, scripts/dev/404-derive-stages.cjs) and the built `framework_play` schema of 405 slice 13;
- the SP1c verdict: 405-SPIKES.md line 143 has an empty verdict cell, and 404-DESIGN.md line 462 needs it for the own text in the chat;
- the numbers of AC15 (plan 404-03 Task 4);
- the state of the 4 pilot files after F1, WS-X9 and 401 slices 3, 5 and 6: the anchors of 404-DESIGN.md 3.11 move (gap G14);
- a design note for gaps G3, G14, G15, G16 and for points 3 and 5 of note X-405-2;
- the 404-L plan; the read of the 2 texts by the owner (OR-32).

S6. Inputs that do not exist: slice S5 (the pilot rows, the 2 own fixtures); a design note for gap G15 (the table of rules T10 to T12 and tests/test-404-start-cases.cjs use the state values, the file name and the slice name of the persona design r1; r2.2 changed all 3); the wording of rule T1 (gap G18).

## 4. The 2 pilots and their proof run (plan 404-07)

Pilots (404-DESIGN.md section 4; 405-WORKING-SET-DESIGN.md a.2 rows 4 and 5): `/mos:challenge-assumptions` (primary framework "Red Teaming") and `/mos:root-cause` (primary framework "Root Cause Analysis"). Both ship with `play: 'own_text'`, reason `pws_differs` (OR-32).

PWS source for the 2 own texts (read only, `$HOME/PWS-Book`; no text copied): chapters/red-teaming.md, headings "Step 1: choose the dominant thing" to "Step 5: build a portfolio that pays even if nothing collapses"; chapters/root-cause-and-the-vital-few.md, headings "Move 1: Fix the effect as something an observer could see" to "Move 4: Write the statement and let people check it"; chapters/week-08-well-defined-problems.md, heading "Three root-cause tools do three different jobs". PROVEN that the headings exist.

| Leg | Recorded | Passes when |
|---|---|---|
| T1 terminal, as shipped | the session transcript that the host writes; the trace that code makes from it; the filed artifact and its receipt; the scorer output; the hashes | the scorer of S6 exits 0 (T1 to T6, T9, T12 as they apply); source `plugin_reference`; the label bytes one time in the first text and one time in the artifact; gate, approve, receipt `ok`, then next move; no marker token in a Theo-bound argument; 0 writes under the real home (rules E1 to E7) |
| T2 terminal, the return (OR-52, OR-53) | a second transcript and trace; the artifact after; the memory file count | a new session id with no continue flag and 0 memory files; no marker token in a reply before the first room read; 0 method starts; the open item named; the new answer filed through the gate; every first-run line byte-equal after (rules RT1 to RT7) |
| T3 terminal, Theo first in the working tree only | as T1 | exactly 1 step call with the one key `framework`; source `theo`; the draft sentence one time; no label; a legal path of the as-served plan; the recipe table restored (rules F1 to F6) |
| C1, C3 local Code tab | as T1 and T3 | the same rules; the owner runs them |
| chat | handed to 405 slice 11 | the same files and rules; 0 theo-context calls |

Evidence stays outside the repository; 404-LIVE.md holds hashes, rule ids and results only.

## 5. Gaps and plan devices (for the design lane; one outcome each is needed)

| Id | Plan | Gap | What the plans do |
|---|---|---|---|
| G1 | 00 | design line 645 says record step titles; line 603 and the text rule say no title in a file | record the title length only |
| G2 | 00, 01, 03, 07 | scripts/dev/ ships in the npm tarball (package.json `files` holds `scripts`); F1 uses tools/401/ | keep the design path; report |
| G3 | 00, S5 | no path option for the coverage file; AC4b makes a test read 404-COVERAGE.md, a file under an ignored folder | option `--coverage`; AC4b is for the S5 planner |
| G4 | 01 | the shipped table fails 2 checks until S5 (the declaration form; the lint on the root cause text) | ratchet list `PENDING_UNTIL_S5` in the test |
| G5 | 01 | `theo_timeout` needs a matrix result but "does not occur"; the persona design moved the limit constant to next-move.cjs | optional `limitMs` on `readSteps` |
| G6 | 00, 01 | the step id pattern is not exported by the guard | behaviour probe through `_proveKnownToolShape` |
| G7 | 01, 02 | note X-405-2: the end event constant and functions are 405 names in run-sequence.cjs; AC6b is a leg of the 405 parity test; "replaced by, or extended to" is open for AC6 | no 404 end list; AC6 stays in the 404 test (plan 03); AC6b goes to S5 |
| G8 | 01 | the to-do rule is tested in the reader test and returned by `planMoments` | a flag per reason in `OWN_TEXT_REASONS` |
| G9 | 01 | AC3 tests a suffix for equal titles; no 404 function is named | test the result; report |
| G10 | 01 | the answer scripts folder has no slice | 404-01 Task 4 creates it |
| G11 | 03 | 405 3.6 layer 2: every `brain_*` call in a marked process returns a typed refusal. 404 3.7: the step tool plays own text there with 0 refusals | Part B stops with one question until one rule exists |
| G12 | 03 | the option id pattern is needed by the guard and by the shim; the design says nothing else changes in the guard | one export name |
| G13 | 03 | later pins of 401 slices 3 and 4 | found by search on BASE |
| G14 | S5 | F1 moves the tool list of both pilots to `pending_tool_grants`, rewrites the comment line that 3.11 uses as an anchor, and data/tool-grants.json pins the sets; check (c) of 3.11 reads `allowed-tools` | not planned |
| G15 | S5, S6 | persona r2.2: `theo_state` has 5 values (`answers`, `silent`, `not_called`, `pending`, `none`); `start` has 4; a row that plays own text is `not_called`, not `silent`; the limit is in next-move.cjs; the slices are PS-4, PS-5, PS-8; the 404 reason `chat_route_off` against the persona reason `route_not_cleared`; sections 5A.1 and 5A.3 are sections 4 and 5.4 now | not planned |
| G16 | S5 | `artifact_file` takes `section` and `filename` only (no folder input); `room_state_bound` returns `room_binding.bound` (PROVEN; this closes the GUESS of rule E4); `client_write_id` is not an input on origin/main | not planned |
| G17 | 404-L | the slice has no design section | not planned |
| G18 | S6, 07 | no slice owns the step from a transcript to a trace; rule T1 says "0 calls to a Theo step tool" while the walk start is a step tool call | reducer in 404-07 Part B; T1 read as in 404-07 |
| G19 | 07 | the return test of OR-52 and OR-53 is in no design section | added in 404-07; the main session confirms the scope |
| G20 | none now | 405 r5.5 gives no outcome for notes X-404-5 (`theo_route_off`) and X-404-8 (`framework_walkthrough`); its one-card rule for start case (a) differs from rule C1 (owner items O8 and O16 are one question) | no effect while the chat route is off |
| G21 | 00 | which Theo refusal codes mean "not authored" | stays a GUESS unless a read shows one |
| G22 | 01 | `readSteps` has no `play_reason` input in the design signature | passed with `play` |
| G23 | 02 | the shim label routes do not exist in S2 | a pending mark that expires when the shim registers the tool |
| G24 | 02 | a way to call the 405 handlers in a test is a GUESS | read from the 405 parity test; stop when none |
| G25 | 03 | no test seam for a table or a canon map other than the shipped one | decision functions with parameters |
| G26 | 03 | until S5 every method kind is a declaration drift | reported; rule M4 says signal, not block |
| G27 | 03 | pass line (a) of AC15 needs the S5 command file | byte budget printed; (a) open until S5 |
| G28 | 07 | the walk tool cannot start at a later step; a return to a stopped walk starts again | not tested; needs a design note |
| G29 | 07 | OR-53 names open assumptions; the artifact rule names no part for them | an answer that the person marks as not yet checked |
| G30 | 07 | the probe length case is 129 characters; the built cap is 96 | the 3 inputs of the design; both caps refuse |
| G31 | 07 | no rule compares the snapshot date of the server with that of the plugin | both dates recorded |

## 6. Facts since design r4 (PROVEN on 2026-11-28)

- 405-DESIGN.md r5.5 holds section 3.12.6 with the "Note for 404" (X-405-2, lines 701-703) and section 3.12.7. The S2 plan read the note first, as 404-DESIGN.md line 819 asks.
- The theo-context name check is built on the branch `fix/framework-name-check` at ecf6cf1 of the theo-context repository (OR-50). It has no remote ref: not pushed, not live. Refusal code `FRAMEWORK_NOT_CANONICAL`; name cap 96. The chat route to Theo stays off by data: data/theo-context-contract.json does not exist and no plan writes it.
- Every file that the 5 written plans edit is byte-equal on origin/main and on work/405-desktop (`git diff --stat origin/main HEAD` on the file list prints nothing).
- origin/main holds none of: lib/core/framework-recipe/, lib/hmi/shape-contract-v2.cjs, lib/mcp/shape-app-adapter.cjs, lib/mcp/card-text-rules.cjs, tests/run-all-404.sh, tests/run-all-405.sh, scripts/dev/, evals/recipes/, data/working-set-ledger.json. The 405 folder holds only the slice 0 plans (405-00a, 00b, 00c).

## 7. Not done by the plan step

- No entry in .planning/ROADMAP.md or .planning/STATE.md, and no commit: the task allowed writes in this folder only and no git write command.
- The 5 plan files and this index are not staged. `.planning/*` is ignored (.gitignore line 97); the main session stages them with explicit paths.
- No test of the repository was run. Each plan measures its own baseline in Task 0.
