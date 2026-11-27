---
phase: 404
title: "Methodology commands as thin Theo recipes"
status: DESIGN r4.1 (elephant, resolve step; resolves the 31 plan-step gaps G1 to G31 of 404-PLAN-INDEX.md section 5: 27 FIXED, 2 MOVED, 1 OWNER, 1 NOT A GAP; r4 resolved the Codex review and applied OR-41 to OR-46); plans next (section 12)
date: 2026-11-28
canon_parts: [3, 7, 8, 9, 11, 12]
base: work/405-desktop at a63e59f01
inputs: 404-CONTEXT.md (rulings), 404-RESEARCH.md (facts; ids R-n.n point there; section 14 holds the r4 facts), 404-CODEX-REVIEW.md, 405-DESIGN.md r5.3 (3.10, 3.12.1, 3.12.2, 3.12.3, 3.12.5, 3.13, slice 13), 405-CONTEXT.md (OR-1 to OR-46), 405-PERSONA-DESIGN.md r1 (sections 5 and 5A), 405-WORKING-SET-DESIGN.md r2 (sections a, b, c), the four 404-GOLDFISH-R1 reports, 404-GOLDFISH-REPORT-R1.md, 404-GOLDFISH-R2-implementation-readiness.md
previous: 404-DESIGN-r4.md, 404-DESIGN-r3.md, 404-DESIGN-r2.md and 404-DESIGN-r1.md (kept unchanged)
r4_1_inputs: 404-PLAN-INDEX.md (section 5); the plans 404-00, 01, 02, 03, 07; 405-DESIGN.md r5.5 (3.6, 3.12.3, 3.12.6, 3.12.7, section 7); 405-PERSONA-DESIGN.md r2.2 (sections 4, 5.2 to 5.4, 8); 405-WORKING-SET-DESIGN.md r2; 405-MCP-PARITY-DESIGN.md 8.4; 405-CONTEXT.md OR-30 to OR-55; the code on origin/main at 88c8306e7 (404-RESEARCH.md section 15); the PWS source for 3.16 (2 headings, no text copied)
r4_1_marks: a sentence that starts with "r4.1" or carries a gap id [Gn] is new in this revision. Where an r4 sentence and an r4.1 sentence differ, r4.1 rules. Section 0c lists every changed place.
rules: GUESS marks a guess. A field that a 405-owned object needs is an owner item (OR-23), never a design choice here. No step text of Theo or of the PWS source is in this file. A rule that 405-DESIGN.md r5.3, 405-PERSONA-DESIGN.md or 405-WORKING-SET-DESIGN.md defines is cited by its section and is not written a second time here. Names (OR-44): the persona a person sees is Larry; the online method partner is Theo. This file uses these 2 product names only.
---

# 404 DESIGN r4.1

## 0c. Plan-step gaps G1 to G31 (r4.1)

Source: 404-PLAN-INDEX.md section 5 (31 gaps that the planner found while it wrote plans 404-00, 01, 02, 03 and 07). Each gap was checked against the code on origin/main at 88c8306e7 with `git show origin/main:<path>` before its outcome (404-RESEARCH.md section 15, ids R-15.n). Outcomes: 27 FIXED, 2 MOVED, 1 OWNER (with a built safe default), 1 NOT A GAP. 2 new owner items: O9 and O10 (section 9). No test and no guard is made weaker by an outcome.

| Id | Real? Evidence | Outcome | Where |
|---|---|---|---|
| G1 | REAL. The r4 S0 row said "step titles"; 3.14 says no title in a file | FIXED: S0 records the length of each title, never the text | section 5 (S0) |
| G2 | REAL. package.json:28 ships `scripts`; the only exclusions are :29-32; `tools/` is not in `files` (R-15.1) | FIXED: the 6 developer scripts of the plans live under tools/404/ (read-pilot-rows, derive-stages, measure-bytes, probe-theo-context, trace-from-transcript, score-return) (the F1 model, tools/401/). None of them ships | every script path of this file; section 5 |
| G3 | REAL. .gitignore:97 ignores `.planning/*`, so a test cannot read 404-COVERAGE.md on a clean clone (R-15.2) | FIXED: option `--coverage <path>`; AC4b reads the fixture name from the tracked file tests/fixtures/404/INDEX.json | 3.14; section 5 (S1); AC4b |
| G4 | REAL. The shipped table has 2 pilot rows whose files fail 2 checks until S5 | FIXED: the ratchet list `PENDING_UNTIL_S5` in tests/test-404-recipe-table.cjs is a design rule: it names exactly the 2 checks on the 2 rows; a listed check that passes fails the test; S5 deletes the list and AC10 asserts that it is gone | 3.3 (the table test); AC10 |
| G5 | REAL. `THEO_ANSWER_LIMIT_MS` has 0 hits on origin/main; lib/core/feyminto/theo-state.cjs does not exist; persona r2.2 5.4 puts the constant in next-move.cjs (R-15.3) | FIXED: `readSteps` takes `limitMs`; the default is `STEP_READ_LIMIT_MS = 2000` in steps.cjs; one test asserts equality with the persona constant when it exists | 3.3; 3.3a |
| G6 | REAL. `PROCESS_STEP_ID_RE` is a file-local constant (part8-egress-guard.cjs:736) and is not in `module.exports` (:2555-2594) (R-15.4) | FIXED: `isProcessStepId(id)` in steps.cjs asks the guard itself through `_proveKnownToolShape` (exported, :2578). No copy of the pattern | 3.3 |
| G7 | REAL. 405-DESIGN.md r5.5 3.12.6 exists with note X-405-2: the end order is a 405 module | FIXED: 404 holds no `END_EVENTS` and no `endEvents`; the walk result carries `after`; AC6 stays a 404 test of the walk moments; AC6b is route 1 of the 405 test, added in S5; the fields that the 405 tuple does not hold are compared by one 404 leg | 3.4 (E6); 3.7; section 5; AC6b |
| G8 | REAL. The to-do rule was prose in 2 places | FIXED: each entry of `OWN_TEXT_REASONS` is a record `{reason, class, theo_state, enqueue}` | 3.3a |
| G9 | REAL. No function was named for the title suffix | FIXED: `uniqueStepTitles(steps)` in steps.cjs, called by `readSteps`; an own text may not repeat a title (loader code `phase_title_repeat`) | 3.3; 3.3b; section 11 (CD-m5) |
| G10 | REAL. AC6 names tests/fixtures/404/scripts/ and no slice creates it | FIXED: S1 creates the folder with the answer scripts | section 5 (S1) |
| G11 | REAL. 405-DESIGN.md 3.6 layer 2: every `brain_*` call in a chat host returns a typed refusal. 404 r4 3.7: the step tool plays own text there. The shim on origin/main has 6 tools and no host check (R-15.5) | FIXED: one rule, rule H: the 405 rule wins. 404 changes; note X-404-9 goes to 405 | 3.3; 3.3a; 3.7 (rule H); 3.8; 3.15; AC7 |
| G12 | REAL. The guard and the shim both need the option id pattern; the guard exports no pattern (R-15.4) | FIXED: `WALK_OPTION_ID_RE` is defined once in the guard and exported (one export line) | 3.7; 3.11 |
| G13 | REAL. 401-03-PLAN.md:258 (leg N2) will assert exactly 6 shim tool names by a regular expression over the shim file (R-15.6) | FIXED: the pin is named; S3 moves it to 8 with a dated note when the test exists; other later pins are found by search on the base and listed in the SUMMARY | 3.11 |
| G14 | REAL. Both pilots carry `allowed-tools` under a `# ---` comment line; both are in the F1 list of 55 dead lists (401-F1-PLAN-r2.md:154); F1 renames the key to `pending_tool_grants` and rewrites every `# ---` comment line (R-15.7) | FIXED: rule A (anchors by key name and by heading; the grant check reads the host view) | 3.11 (rule A); AC25 |
| G15 | REAL. Persona r2.2 changed the values, the file, the slices and the section numbers | FIXED: 404 uses the r2.2 names everywhere; the renamed places are listed under this table | 3.3a; 3.8; 3.10; 3.12; 3.15; sections 5, 6, 7, 12 |
| G16 | REAL. `artifact_file` takes `section`, `filename`, `content`, `epistemic_type`, `evidence_node_ids` (lib/mcp/tools/views.cjs:546-555); `client_write_id` has 0 hits; `room_state_bound` returns `room_binding` (room.cjs:156-160) with `bound` (session-room.cjs:419) (R-15.8) | FIXED: the filing target is a section slug and a file name; rule E4 reads `room_binding.bound`; `client_write_id` comes with 405 slice 3, which S5 needs | 3.4 (E3, E4); 3.9; 3.16 |
| G17 | REAL. No section owned slice 404-L | FIXED: section 3.17 is its design (contract, files, acceptance, tests). Owner item O9 asks for the read of the new sentences before the merge | 3.17; section 9 (O9) |
| G18 | REAL. Rule T1 called the local walk start a Theo call; no slice owned the reducer | FIXED: T1 counts Theo-bound calls only; the trace schema is in 3.12; the reducer is built in 404-07 Part B | 3.12 |
| G19 | REAL. The return test of OR-52 and OR-53 was in a plan only | FIXED: rule S4 and rules RT1 to RT7 are design text | 3.16 |
| G20 | REAL. 405-DESIGN.md r5.5 gives no outcome for X-404-5 and X-404-8; its one-card rule (3.12.7) differs from rule C1 | MOVED to the 405 design: note X-404-12 (exact text in 3.15). 404 takes the 405 one-card rule as the default; O8 and O16 stay one owner question, asked by 405 | 3.8a; 3.15 |
| G21 | REAL. Unknown which Theo refusal codes mean "not authored" | FIXED: the frozen list `NOT_AUTHORED_CODES` in steps.cjs is empty at birth; a code joins only with a recorded read of S0 | 3.3a |
| G22 | REAL. The r4 signature had no reason input | FIXED: `readSteps({framework, fetchRow, ownText, ownFlow, play, playReason, limitMs})` | 3.3 |
| G23 | NOT A GAP. r4 section 5 already gives routes L2 to L4 to S2 and routes L1 and L5 to S3 ("the shim legs"), so the S2 test has no leg that needs the shim. The planner's device (a leg that fails as soon as the shim registers the tool) is stricter and is accepted | none | section 5 |
| G24 | REAL. Whether a test can call the 405 handlers in one process is a GUESS | MOVED to the 405 design (slice 13): note X-404-12 point 4. The S2 plan keeps its stop rule | 3.15 |
| G25 | REAL. The shim is a script with no seam for another table or canon map | FIXED: the decisions and the walk store are a pure module, lib/core/framework-recipe/shim-tools.cjs; the script only registers | 3.7 |
| G26 | REAL but harmless. Before S5 the pilots declare no `hitl_stages`, so every kind would be a drift | FIXED: `declaration_drift` is `null` for a command that declares no `hitl_stages` | 3.2 (M4) |
| G27 | REAL. Pass line (a) needs the S5 command file | FIXED: S3 prints the byte budget; (a) is a gate of S5 | 3.13; AC15 |
| G28 | REAL. `advance` has no start at a later step and no stop before the end (405-DESIGN.md 3.12.3); the walk store is in memory | OWNER item O10, with a built safe default: the first stage has no resume and no partial filing; it has 2 fixed honest lines, a filing that a replay cannot double, and tests K1 to K3 | 3.16 (rule S); section 9 (O10); AC23 |
| G29 | REAL. The artifact rule named no part for open items | FIXED: the artifact has the part "Open items" | 3.9; 3.16 (S2) |
| G30 | REAL. The built check has the cap 96 (theo-context branch fix/framework-name-check, canon-names.js:7); the design probe used 129 only (R-15.9) | FIXED: the probe sends 97 and 129 characters; both must be refused | 3.8 |
| G31 | REAL but with no safety effect. No rule compares the snapshot date of the server with that of the plugin | FIXED: both dates are recorded; an older server list can only refuse a name, and a refused name plays the own text with the label | 3.3 (the switch) |

Renamed to the names of 405-PERSONA-DESIGN.md r2.2 (G15). Every place in this file:

| r4 wording | r4.1 wording | Places |
|---|---|---|
| `theo_state` values `answers`, `silent`, `not_asked` | `answers`, `silent`, `not_called`, `pending`, `none` (r2.2 5.3, 5.4) | 3.3a (the reason records), 3.8, 3.12 (the start cases, T10 to T12, the unit test), AC21 |
| `start` values `now`, `ask_first` | `now`, `now_if_steps`, `ask_first`, `dial` | 3.10, 3.12 |
| selector field `framed_as` | removed; the fields are `asked`, `context_calls`, `theo_state`, `start` | 3.12 |
| "every own text reason gives `silent`" | per reason: `not_called` for `pws_differs`, `route_not_cleared` and `unknown_framework`; `silent` for the others | 3.3a, 3.8, 3.12, 3.15 (X-404-4) |
| reason `chat_route_off` | `route_not_cleared` (the persona word) | 3.3a, 3.8, 3.12 (the scenario names), AC22 |
| refusal code `theo_route_off` (a request to 405) | `route_not_cleared` | 3.8, 3.9, 3.15 (X-404-5), sections 7 and 12 |
| reason `local_session_required` of the step tool | withdrawn (G11, rule H) | 3.3, 3.3a, 3.7, AC7 |
| lib/core/feyminto/theo-state.cjs | `theoStateFor` and `THEO_ANSWER_LIMIT_MS` in lib/core/feyminto/next-move.cjs | 3.3a, 3.12, 3.15, sections 5 and 7 |
| persona slice P5 | PS-4 (selector), PS-5 (chat proof), PS-8 (case (a)) | 3.12, sections 5, 7 and 12 |
| 405-PERSONA-DESIGN.md 5A.3 | 405-PERSONA-DESIGN.md 5.4 | 0b, section 2, 3.8, 3.12, 3.15, AC21 |
| 405-PERSONA-DESIGN.md 5A.1 | 405-PERSONA-DESIGN.md section 4 | 0b, 3.12 |

Written plans that need an edit because of r4.1 (the plan step applies them; this lane edits no plan): 404-00 (the script paths, G2); 404-01 (the script paths; `limitMs`, `playReason`, the reason records, `uniqueStepTitles`, `NOT_AUTHORED_CODES`, `phase_title_repeat`, INDEX.json; no `END_EVENTS`; 14 reasons, not 15); 404-02 (the reason list; the G24 stop rule stays); 404-03 (rule H in place of the play in a marked process; the export line; shim-tools.cjs; leg N2; the script path; the `after` field); 404-07 (the script paths; T1; the probe inputs; the scenario name).

## 0b. Codex review outcomes and rulings OR-41 to OR-46 (r4)

The Codex review (404-CODEX-REVIEW.md) gave 1 Blocker, 5 Majors and 1 Minor. OR-46 (a) accepts every Codex finding. Outcomes: 7 FIXED, 0 CONTESTED. 3 parts of the fix need a decision that is not in this repository; they are owner items O6, O7 and O8 (section 9). Each code claim was read (404-RESEARCH.md section 14).

| Id | Finding | Outcome | Where fixed |
|---|---|---|---|
| B1 | in the chat the model can send room text to a Theo tool; a prompt line and an eval do not block a tool call | FIXED for what ships: the chat route to Theo is OFF by data in the first chat cut. A recipe in the chat plays own text and its skill text names no Theo tool (a build test, not a prompt rule). The route goes ON per row only after the check is live on the theo-context server (OR-46) and a recorded probe proves it. OWNER item O6: the change request for the theo-context repository | 3.3 (route table, `chat_play`), 3.8, 3.9, AC22, section 9 (O6) |
| M1 | the shim guard arm protects the terminal and the Code tab only; the design must not claim equal enforcement in the chat | FIXED: G5 and 3.9 state the control per route with its kind (code, server schema, none). The shim is never the chat route (OR-46); a marked process makes 0 Theo calls from the shim (3.7) | section 1 (G5), 3.7, 3.9 |
| M2 | no fixture or test for the 3 start cases of OR-42 and OR-43 | FIXED: 4 scenarios, 3 trace rules (T10 to T12) and one unit test, on the names and the `theo_state` values of 405-PERSONA-DESIGN.md 5.4. 404 defines no second rule | 3.12, AC21 |
| M3 | the fixed label is tested on the tool payload only, not on every output route | FIXED: rule L places the label by code on 5 output routes; one matrix test asserts the bytes on each | 3.3a "Rule L", AC20 |
| M4 | the route parity test stops at `ended`; approval, filing and next move are not compared | FIXED: rule E6 defines the end event sequence; AC6b compares it on both routes for the same answer traces. Note X-404-7 to the 405 design | 3.4 (E6), AC6b, 3.15 |
| M5 | the label is not tested for every fallback reason | FIXED: the matrix test is data-driven over the complete reason list `OWN_TEXT_REASONS`; each reason asserts one run, 0 refusals and the exact label on each route | 3.3a, AC20 |
| m1 | the guard test must pin the plugin-prefixed tool names and prove 0 outbound calls on each refusal | FIXED: positive and negative hook cases for both shim tools on both tool name forms; a wire spy records 0 requests for each refusal | 3.7 "The guard arm", AC7 |

Owner rulings applied in r4:

| Ruling | Effect on 404 | Where |
|---|---|---|
| OR-41 | voice and operation must not contradict: 404 cites the resolution table of 405-PERSONA-DESIGN.md section 4 (rows 2, 4, 7, 10 and 11 touch a recipe) and adds no second rule | 3.12 (T10 to T12), 3.10 |
| OR-42, OR-43 | the 3 start cases | 3.12, AC21 |
| OR-44 | no rename: a person sees "Larry" and "Theo". The label sentence of 3.3a does not change. No file, test or constant of 404 changes a name | 3.3a; this file |
| OR-45 | the Codex findings are fixed before the build | this section |
| OR-46 | chat: theo-context is the only route to Theo; the check lives in the theo-context input schemas; no cut ships a route with a prompt-only control | 3.3, 3.8, 3.8a, 3.9, section 9 |
| OR-31 | the first chat cut aims for 29 methods on one shared loader: 404 owns the loader contract | 3.3b |

Notes X-WS-1 and X-WS-3 of 405-WORKING-SET-DESIGN.md (b.1, b.4) are applied: 3.3b, 3.8 item 3, slice S5, AC19.

## 0a. Round 2 outcomes and ruling OR-30 (r3)

Round 2 was one narrow review (404-GOLDFISH-R2-implementation-readiness.md): 0 Blockers, 5 Majors, 6 Minors. Each cited file and line was read in the code before the change (404-RESEARCH.md section 13). Outcomes: 11 FIXED, 0 CONTESTED. Owner ruling OR-30 (405-CONTEXT.md, "Owner ruling on the goal of the program") came during the resolve and is applied in the same revision.

| Id | Finding | Outcome | Where fixed |
|---|---|---|---|
| M1 | the end moments (filing, next) had no rule on the terminal route; AC6 could not hold | FIXED: the walk has the 4 method moment kinds of 405 3.12.3 only and ends with `ended: true` on both routes; filing and next are stages of the command, run by Larry under rule E | 3.2, 3.4 (rule E), 3.7, AC3, AC6, AC16 |
| M2 | the Part 8 hook did not prove `brain_framework_walk` and could block it; `walk_id` had no format; the table row had no effect | FIXED: one exact-key arm in `_proveKnownToolShape`; `walk_id` format; guard file and tests named; the table row is stated as data only | 3.7 "The guard arm", 3.9, 3.11, AC7, R8 |
| M3 | the depth-first walk of rule M was not defined for a basket | FIXED: rule M1 states the visit order per kind | 3.2 |
| M4 | `back` was defined for a step only | FIXED by 405 r5.3 3.12.3 "Player movement" and "The state record"; 404 cites them and defines no second rule | 3.4 |
| M5 | gate G-PWS had no command and no exit code; no stage list for one fixture; the PWS fixtures had no slice | FIXED: `--check-gpws` with exit codes and one predicate per criterion; the 2 PWS fixtures and their AC4 leg are in S5 | 3.14, section 5, AC4a, AC4b, AC18 |
| m1 | O13 and O14 were called open; 3.8 held 2 alternative branches | FIXED: OR-27 and OR-28 cited; the branches are removed; 404-CONTEXT.md lists OR-26 to OR-30 | 3.8, sections 7 and 9 |
| m2 | wrong line numbers for `_cap` and `_pickStep`; the title cap is not the `label` cap; `no_runnable_steps` had no rule | FIXED | 3.3 |
| m3 | the stage record keys were not stated | FIXED: `{stage, shapes: [..], mode}` | 3.2 |
| m4 | the egress-invariant row was a GUESS; its kinds did not fit | FIXED: 2 rows and one new kind are defined; the table pin is named and does not move | 3.11 |
| m5 | no reason was given for the second shim tool | FIXED | 3.7 |
| m6 | the name `buildMomentGraph` against 405 `planMoments`; the return of `planMomentKinds` was not defined | FIXED: the name is `planMoments`; the return is the plan record of 405 3.12.3 | 3.4 |

Owner ruling OR-30 ("run from own text, say so"):

| Part | Requirement | Outcome | Where |
|---|---|---|---|
| OR-30 (1) | every "no steps", "unknown framework" and "not reachable" path runs from the command's own method text with one fixed label sentence | APPLIED | 3.3a, 3.4 "Notices", 3.7, 3.8 |
| OR-30 (2) | the source value for this case | APPLIED with the existing value `source: 'plugin_reference'` (405 3.12.3 allows `'theo'` and `'plugin_reference'` only; `'own_text'` is not a value there). No new contract field. Note X-404-3 to the 405 design | 3.3a |
| OR-30 (3) | owner item O5 | RESOLVED by OR-30: S5 does not wait for a Theo correction; the pilot's own text follows the PWS flow; the Theo correction is filed in parallel | 3.14, section 9 |
| OR-30 (4) | OR-30 in 404-CONTEXT.md | DONE | 404-CONTEXT.md |
| OR-30 (5) | tests and documents that pin the old refusal behaviour | NAMED | 3.11 "Refusal pins" |

Rows F16, F17 and F21 of section 0 are changed by OR-30 as stated in this table. The other rows of section 0 stand.

## 0. Round 1 outcomes

Raw counts from the four reports: 8 Blockers, 21 Majors, 25 Minors. After the merge of duplicates: 6 Blockers and 14 Majors (ids F1 to F20). Each reviewer claim was read in the code before the change (404-RESEARCH.md section 11). Outcomes: 20 FIXED, 0 CONTESTED. One of the 20 (F9) rested on the 405 owner item O14, which OR-28 closed. One new finding of the elephant (F21, the PWS source against Theo) went to the owner as O5; OR-30 resolved it (section 0a). Source ids: D = design, IR = implementation readiness, CD = codebase details, ZO = zoom-out.

| Id | Sources | Finding | Outcome | Where fixed |
|---|---|---|---|---|
| F1 | D-B1, IR-B4, ZO-B1, ZO-M1 | the chat player had no basket, choice or return card and no answer path; O1 named 2 inputs only; slice S4 edited a 405 file | FIXED by 405 r5.2 (X2): the player carries F.8 and F.1 moments, the answer goes through `player_step`, `flow`, `source` and `notices` exist at birth. S4 is removed. O1 is withdrawn | 3.8; section 5 (no S4); section 9 |
| F2 | D-M2, IR-B2 | one static moment list against a branching walk; no named place for the rules and the return cap | FIXED: the plan is a moment graph; one planner file; one applier per route | 3.4 |
| F3 | D-M1, CD-B2 | no carrier for the step text; `zones` holds verb rows only | FIXED: the step record of 405 3.12.3 and rule T-step on both routes | 3.5 |
| F4 | IR-B3, D-m1 | declared stages could not equal the plan; the root-cause example lost one card | FIXED: rule M (derived stages) and corrected worked examples | 3.2 |
| F5 | ZO-M2, IR-M4 | the rollout slice had no criterion and no end; it waited for 405 slice 11 | FIXED: Phase 404 ends at the pilots (S7); the rollout is plan 404.1 | section 5; section 10 |
| F6 | IR-B1 | the shim gets `{framework}` only and cannot find the command declaration | FIXED: the recipe table data/framework-recipes.json | 3.3 |
| F7 | CD-B1 | `renderShapeF8` prints 4 rows; no pager | FIXED by 405 rule P (`terminalText` pages); 404 calls it and tests 5 and 9 options | 3.5; AC5 |
| F8 | CD-M1, IR-M1 | F.8 gives the AskUserQuestion trailer 0 verbs and no ids; adapter, fixture and answer names missing | FIXED: named functions, fixture files and the answer rule | 3.5; AC5 |
| F9 | D-M3 | the chat card claimed Theo as source with no server check | FIXED for the label and the checks (405 3.12.3 "What the card may claim"); no server-side read in Phase 405 (OR-28) | 3.8 |
| F10 | D-M4 | Part 8 in the chat rests on the prompt; G5 claimed more | FIXED: G5 stated per route; literal name in the body; chat negative eval leg | section 1; 3.9; 3.12 |
| F11 | D-M5, CD-M3, CD-m7 | a `hitl_stages` pilot loses the firing block, lint predicates 7 to 9, 4 render-coverage rows, and the backfill data writes the flat shape back | FIXED: all moved files and the replacement checks are named | 3.11; S5 |
| F12 | CD-M2 | the shim tool list pins were not named | FIXED: named | S3 |
| F13 | CD-M4, IR-M3 | the lens-engine keys of challenge-assumptions had no decision | FIXED: the 4 keys stay and stay true; no test changes | 3.6 |
| F14 | CD-M5, ZO-m2 | sr-steps helpers are private; five reader behaviours were not stated | FIXED: export and reuse; the five behaviours are stated | 3.3 |
| F15 | CD-M6 | `normalizeFrameworkName` is lossy; no map back to the canon spelling | FIXED: exact lower-case member map from data/framework-names.json; collision test | 3.7 |
| F16 | IR-M2, D-m2, ZO-m3, CD-m2 | the R1 line needed step counts the shim does not have; the queue write had no AC and made a read tool write | FIXED: R1 applies to the framework that runs; the shim returns `enqueue_needed`; the existing append script writes | 3.4; 3.7; AC9 |
| F17 | IR-M4 | owner items had no default path | FIXED: a default per item | section 9 |
| F18 | IR-M5, ZO-M4 | scenario evals had no schema, no pass rule; offline legs repeated unit tests | FIXED: the eval is a trace checker plus scenario files; judge question and pass line stated | 3.12; S6 |
| F19 | IR-M6, ZO-m1 | no slice made the runner; S0 had no command and no done rule; Back and Stop had no effect defined | FIXED | section 5; 3.4 |
| F20 | ZO-M3, D-m4 | no criterion measured a gain; the 12,000 byte cap was not measured | FIXED: one measured criterion, bytes per recipe run before and after, per route | 3.13; AC15 |
| F21 | elephant (new) | the PWS source and Theo differ on the flow of both pilot methods | OWNER, item O5 | 3.14; section 9 |

Minors: section 11.

## 1. Goals

- G1 A methodology command gets its steps from Theo and plays them. When Theo gives no usable steps, or the PWS source and Theo differ, the command plays its own method text and says so in one fixed sentence (OR-30). It never refuses for that reason and never imitates Theo without the label.
- G2 Every decision moment of a recipe is a Shape F shape, emitted as one contract v2 object (`mindrian.shape.v2`, 405-DESIGN 3.12.2). The terminal text, the AskUserQuestion card and the MCP App view render that same object (OR-21).
- G3 The terminal and the local Code tab read steps through the guarded Brain route (the mindrian-brain shim). In the Desktop chat the only route to Theo is the theo-context server (OR-46); the chat never uses the shim. The chat plays a method on the 405 framework player, with no helper agents (OR-13, OR-7).
- G4 R1 (as OR-30 states it: run and label) and R2 hold on both routes for the framework that runs.
- G5 Part 8, per route, with the kind of control stated (3.9). Terminal and Code tab: only `{framework: <canon name>}` leaves the machine, enforced by code on the machine. Chat: no local code can stop a tool call (405 3.10: the egress hooks do not run in the chat), so a prompt line is not counted as a control. The control is: (1) the chat route to Theo is off by data until (2) the theo-context server itself refuses every input that is not a canonical framework name or an enum (OR-46; owner item O6). No cut ships a chat recipe route to Theo whose only control is prompt text.
- G6 Two pilots prove it: /mos:challenge-assumptions and /mos:root-cause. Phase 404 ends there. The rollout is plan 404.1.
- G7 The gain is measured: bytes per recipe run before and after, per route (3.13).

## 2. Non-goals

- A second selection path. The command is picked by `dispatchSensors` -> `decide()` -> resolver. The next move after a recipe comes from `suggest_next` only (R-1.5).
- A second gated loop. See 3.4 "Why this is not a second gated loop".
- A new Shape F field, a new shape, a new MCP App view, a new input of a 405 tool (OR-23). Phase 404 edits no 405-owned file.
- A new mindrian-os tool. The count pins of 405 3.12.3 (76, 77, 79) do not move in 404.
- Fan-out to subagents. No edge to Phase 403.
- A quick or deep branch (400.1-RESEARCH.md:274).
- The persona and hat cards (OR-24) and /mos:think-hats.
- The firing-block text of other commands (401 slice 6).
- theo-context `play_method` and `play_sort`, and every other theo-context tool that takes free text (Part 8, R-5; the list is in 3.8).
- A server-side Theo fetch by the mindrian-os server (OR-28 needs its own later ruling; OR-46 names theo-context as the chat route).
- A second start rule. The 3 start cases are defined in 405-PERSONA-DESIGN.md 5.4; 404 tests them (3.12).
- The design of file-meeting or of any MCP parity gap (OR-26; 405-MCP-PARITY files). Section 10 states only how a later command joins.
- A copy of Theo step text in the repository. Theo gives the steps and the order when it answers (400.1 locked ruling). Per OR-30 each recipe also carries its own method text (3.3a), written from the PWS source in the plugin's words. Where the PWS source and Theo differ, the PWS source wins: the recipe plays its own text with the label, and the correction is filed with the Theo repository (3.14).

## 3. The design

### 3.1 What a recipe is

Four things. The first three are in the repository.

1. A declaration in the command frontmatter: `hitl_stages` (Form B), the `frameworks` list and `connector.framework` (the primary framework). No new frontmatter key.
2. One row in data/framework-recipes.json (3.3): primary framework to command, own text file, own flow and the play rule.
3. The command's own method text (3.3a, OR-30): the phases of its reference file.
4. At run time: the step list and the flow, from Theo for the primary framework, or from the own text. A pure planner turns them into a plan of moments (3.4). Each moment is one contract v2 object plus, for a step, one step record (3.5).

Plain picture: the command says "I am a walk with these kinds of moments". Theo says what the steps are and how they connect. When Theo cannot say it, the command's own text says it, and the person is told. The planner draws one card at a time.

Naming: "recipe" in lib/core/recipe-maps.cjs means an ordered command chain (R-1.4). The new code is under lib/core/framework-recipe/ and says "framework recipe".

### 3.2 The declaration and the stage-to-moment rule (rule M) [F4, M1, M3, m3]

A walk has the 4 method moment kinds of 405 3.12.3 ("What the player plays"). A recipe command has 2 more stages after the walk. The walk never serves them (rule E, 3.4). Each kind has one fixed stage name, one shape and one mode. The table is a frozen constant `RECIPE_STAGES` in lib/core/framework-recipe/plan.cjs.

| Kind | Where | Stage name | Shape | Mode |
|---|---|---|---|---|
| step | walk node | "walk the steps" | F.2 | ordered |
| basket | walk node | "pick the steps" | F.8 | parallel |
| choice | walk node | "choose a step" | F.1 | gate |
| return | walk node | "go back or go on" | F.1 | gate |
| filing | end stage, after the walk | "file the result" | F.0 | gate |
| next | end stage, after the walk | "next move" | F.1 | gate |

A stage record has exactly the keys of data/hitl-stages-schema.json:16-20: `{stage, shapes: [<shape id>], mode}`. Each record here has one shape in `shapes`.

Rule M, exact. `plan` is the plan record of 405 3.12.3 ("The plan record").
- M1 `deriveStages(plan)` visits the nodes depth-first from `plan.start` and records each node kind the first time it is met. A node already visited is not visited again. Visit order per kind: a step node: its `next`; a basket node: the nodes of its `step_ids` in the listed order, then `next.then`; a choice node: the nodes of its `step_ids` in the listed order; a return node: `return_to`, then `next`. A member step that is reached from a basket is recorded and its own `next` is not followed, because the queue fixes that move at run time (405 3.12.3, basket rule). `end` stops a branch.
- M2 It returns one stage record per recorded kind, in that order, then the 2 end stage records (filing, next), always. A kind appears once, whatever the number of its moments.
- M3 A recipe can play from 2 sources (Theo, own text), and their flows can differ. The declared `hitl_stages` of a pilot is `declaredStages([ownPlan, theoPlan])`: the method kinds of `deriveStages(ownPlan)`, then each method kind of `deriveStages(theoPlan)` that is not yet in the list, then the 2 end stage records. `ownPlan` comes from the own text of the pilot (3.3a). `theoPlan` comes from the as-served Theo fixture that S0 records. The test compares the frontmatter with that list by deep equality. The test fails on a difference; a run never fails on it.
- M4 At run time the shim computes `deriveStages` of the plan that plays. When a method kind of that plan is not in the declared list, the result carries `declaration_drift: [<kind>]` and the walk goes on. A declared kind that the plan does not use is not a drift. A drift is a signal for the maintainer, not a block (3.7). r4.1 [G26]: for a command that declares no `hitl_stages` (both pilots before S5) the field is `null`, which means "not checked". It is not a list of every kind.

Worked examples. Positions and flow kinds are those read on 2026-11-27 (R-12.1, R-12.2). The walk shown is the first-option path. They show `deriveStages` of the as-served Theo plan.

Red Teaming, as Theo serves it today (one any-order group of 5):

| Path | Moment | Shape |
|---|---|---|
| 1 | basket over steps 1 to 5 | F.8 |
| 2 to 6 | one step card per chosen step, in the picked order | F.2 x5 |
| end | the walk returns `ended: true`; Larry runs filing (F.0) and next move (F.1) under rule E | |

`deriveStages` = pick the steps (F.8, parallel), walk the steps (F.2, ordered), file the result (F.0, gate), next move (F.1, gate). 4 stages.

Root Cause Analysis, as Theo serves it today (ordered 1, 2, 3, 5, 6; ordered 2, 4, 5; choice of 3 or 4; repeat-return 5 to 3):

| Path | Moment | Shape |
|---|---|---|
| 1, 2 | step 1, step 2 | F.2 x2 |
| 3 | choice of step 3 or step 4 | F.1 |
| 4 | the chosen step (3 or 4) | F.2 |
| 5 | step 5 | F.2 |
| 6 | return: the rows and the cap rule of 405 3.12.3 (return row) | F.1 |
| 7 | step 6 | F.2 |
| end | `ended: true`; filing and next move under rule E | |

`deriveStages` = walk the steps (F.2, ordered), choose a step (F.1, gate), go back or go on (F.1, gate), file the result (F.0, gate), next move (F.1, gate). 5 stages. A go-back adds step 3 and step 5 again; the stage list does not change.

The own text of each pilot follows the PWS flow (3.3a, 3.14). Its stage list is not fixed in this design: S5 writes the own flow and the frontmatter is the output of `node tools/404/derive-stages.cjs --own <recipe row> --theo <as-served fixture>`, which prints the YAML of rule M3. It is derived, never typed by hand. Expected, not binding: Red Teaming own text is one ordered list (walk the steps), so the declared list is walk the steps, pick the steps, file the result, next move.

`hitl_why` per pilot is one sentence that names the stages in order. The `connector.surface: F.2` of root-cause stays (R-6.4).

### 3.3 Finding the declaration, and the step reader [F6, F14, m2]

How the recipe finds its command declaration. A new data file data/framework-recipes.json, kept by hand, one row per recipe:

`{"<primary framework, canon spelling>": {"command": "/mos:<name>", "own_text": "references/methodology/<name>.md", "own_flow": {"controls": [...]}, "play": "theo_first" | "own_text", "play_reason": "<word>", "chat_play": "own_text" | "theo_first"}}`

Two rows in Phase 404: "Red Teaming" to /mos:challenge-assumptions, "Root Cause Analysis" to /mos:root-cause. Why a table: `framework_index` maps Root Cause Analysis to 2 commands (R-6.7) and 29 frameworks have more than one connector surface (R-11.9), so no existing map is one-to-one. `own_flow` is optional and has the `flow` shape of 405 3.12.3 (the 4 kind strings, positions); without it the own text is one straight list. `play` is the play rule of 3.3a for the terminal and the Code tab. `chat_play` is the play rule for the chat (3.8); it is optional and its default is `own_text`.

The chat route switch [B1, OR-46]. A row may hold `chat_play: 'theo_first'` only when all 3 hold: (1) the row holds `play: 'theo_first'`; (2) the file data/theo-context-contract.json exists and holds `{strict_canonical_check: {probe: 'refused', upstream_calls: 0, server_version, verified_at}}`; (3) `verified_at` is not older than the `snapshot_date` of data/framework-names.json. The file is written only by `node tools/404/probe-theo-context.cjs --write` (3.8 "The probe"). The file does not exist on HEAD and no slice of Phase 404 writes it, so both pilot rows and every row of the first chat cut hold `chat_play: 'own_text'`. The switch is data that a test reads; it is not a sentence that the model reads. r4.1 [G31]: the probe also records `server_snapshot_date` when the server reports one (O6 point 6). No rule compares it with the plugin date, and none is needed for safety: a server list that is older than the plugin list can only refuse a name of the plugin, and a refused name gives the reason `theo_refusal` and the own text with the label.

tests/test-404-recipe-table.cjs checks each row: the key is a member of data/framework-names.json; the command exists in data/command-registry.json; the command's `connector.framework` equals the key; the command file declares `hitl_stages` whose stage names are all in `RECIPE_STAGES`; no command appears twice; the `own_text` file exists and passes the loader contract of 3.3b, points 1 to 5, with the failure codes of 3.3b, and the lint of point 6 (this is the "complete enough to run alone" record of OR-30 (d)); every `own_flow` position names a step; `play` is one of the 2 words; `chat_play`, when present, is one of the 2 words and meets the 3 conditions of the chat route switch. The shim reads the row, then reads from the registry and the command file what the plan needs: the declared stages (rule M4) and `produces`. The tool input stays `{framework}` only. r4.1 [G4]: until S5 the 2 pilot rows fail 2 of these checks (the declaration form, and the point 6 lint on the root cause text). The test holds the frozen list `PENDING_UNTIL_S5` with exactly those checks on those rows. A listed check that passes fails the test, so the list cannot hide a later fault. S5 deletes the list, and AC10 asserts that the test file holds no such name.

The step reader, one pure module lib/core/framework-recipe/steps.cjs:
- Reuse, not a copy: lib/core/research-planner/sr-steps.cjs exports today only its constants and readers (:205-214). S1 adds to its exports `capField` (today `_cap`, :63-67), `pickFields(row, fieldList)` (today `_pickStep` with the list as a parameter, :69-73) and the constants `MAX_ROWS`, `CAP_LABEL`, `CAP_RUNIT`, `CAP_OTHER` (:47-50). The sr-steps behaviour and its tests do not change. `classifyCallResult` and `parseReferencePhases` are reused from lib/core/dominant-design/theo-structure.cjs (R-3.1, R-3.2; :177 for the parser).
- `readSteps({framework, fetchRow, ownText, ownFlow, play, playReason, limitMs})` [G22, G5] returns `{framework, source: 'theo' | 'plugin_reference', reason, status, steps, flow, notices}`, or `{refusal: 'own_text_missing'}` (3.3a). The `source` words are those of the 405 player input (405 3.12.3 `source`). r4.1: `playReason` is the `play_reason` of the recipe row and becomes `reason` when `play` is `own_text`. `limitMs` bounds the wait for `fetchRow`; past it the reason is `theo_timeout` and the own text plays. Its default is the constant `STEP_READ_LIMIT_MS = 2000` in steps.cjs (the number of 405-PERSONA-DESIGN.md r2.2 5.4, from lib/core/brain-client.cjs:47). The persona constant `THEO_ANSWER_LIMIT_MS` will live in lib/core/feyminto/next-move.cjs (persona slice PS-4; 0 hits on origin/main today); tests/test-404-start-cases.cjs asserts that the 2 numbers are equal when both exist. [G9] Before it returns, `readSteps` calls `uniqueStepTitles(steps)` (steps.cjs, pure): a title that equals an earlier title of the same list, after a lower-case fold, gets the suffix " (step n)". So no renderer drops a row for an equal label (shape-f8-renderer.cjs:83), on either route.
- The six behaviours taken from sr-steps, stated: (1) a throw of `fetchRow` gives reason `call_threw` (:88-90); (2) a singular `refusal` object inside a success is checked before the classifier, reason `theo_refusal` with the code (:92-98); (3) rows of kind DEFINITION or ASIDE are skipped (:44, :109); (4) a runnable row with no `label` or no `runIt` gives `step_unauthored` (:110-117); (5) at most `MAX_ROWS` 50 rows are read (:47); (6) 0 runnable rows give `no_runnable_steps` (:120). In cases 1, 2, 4 and 6, and for every classifier outcome other than `served` (`brain_unavailable`, `egress_blocked`, `not_served`, `shape_refused`, `refused`, `no_steps_in_canon`; theo-structure.cjs:136-153), the reader plays the own text (3.3a) with that reason.
- Output steps from Theo are step records (3.5): `{n, id, title, body, ends_with?, done_when?}` from `presentationOrder`, `stepId`, `label`, `runIt`, `authoredContent.expectedOutput`, `authoredContent.transitionCriteria` (top level as fallback; nested on theo-context, R-5; UNVERIFIED for theo-mcp until S0). Caps: `capField('label')` cuts at `CAP_LABEL` 200 (:48, :65), which is not the 405 title limit. So steps.cjs has its own constant `CAP_TITLE = 120` and cuts the title to it after `capField`. Body 4,000 (`CAP_RUNIT`), the two others 2,000 (`CAP_OTHER`); these equal the 405 player limits (405 3.12.3 "Limits"). Every other field is dropped.
- The step `id`: the Theo `stepId` when it matches `PROCESS_STEP_ID_RE` (lib/core/part8-egress-guard.cjs:736), else `step-<n>` (the fallback id of 405 3.12.3 "The step record"). So every option id of a walk passes the guard arm of 3.7. UNVERIFIED until S0: that every `stepId` of the 2 pilot rows matches the pattern (S0 records the result per step, no text). r4.1 [G6]: the pattern is a file-local constant of the guard and is not exported (part8-egress-guard.cjs:736; the export object at :2555-2594). steps.cjs does not copy it. `isProcessStepId(id)` in steps.cjs returns true when `_proveKnownToolShape('framework_step', {framework: <a canon name>, step_id: id})` (exported, :2578; the arm at :633-640) gives a proof. So the reader and the guard cannot differ. S0 uses the same function.
- `flow`: `{controls: [{kind, steps: [n], condition?, return_to?}]}`, the `flow` shape of 405 3.12.3. Theo repeats the controls on every step row with different source references (R-12.3); the reader keeps one per distinct `(kind, action_ids, condition, return_to)`. An action id maps to the step whose `stepId` has the same last segment (PROVEN on the 11 steps of the 2 pilot rows, R-12.4; no direct link field exists). A control that names an unknown action is dropped and reported in `reason_detail`. The kind strings are the 4 exact Theo strings, which 405 3.12.3 `flow` uses unchanged (X-404-1 point 3, accepted in 405 r5.3 section 0); the reader maps nothing.

Route per place:

| Place | The only route to Theo | Step source in the first chat cut | Step source after the chat route switch is on for a row | Player |
|---|---|---|---|---|
| CLI, local Code tab | the shim tools `brain_framework_steps` and `brain_framework_walk` (guarded Brain route). Never theo-context for a recipe | Theo through the shim when the row says `play: 'theo_first'`; else the own text (3.3a) | the same | the shim walk (3.7) |
| Desktop chat (process with the launcher marker) | theo-context tools and cards only (OR-46). Never the shim, never another Theo server | the own text only, with the label; 0 theo-context calls from a recipe | theo-context `framework_steps` with the literal canon name; the own text when it gives no usable steps | `framework_play` and `player_step` on mindrian-os (3.8) |
| No room | as the place above | as the place above | as the place above | the walk is the same; Larry runs no filing (rule E4) |

r4.1 [G11]: the shim in a chat host (a process with the launcher marker, or a client that resolves to `claude-desktop`) makes 0 Theo calls, plays nothing and answers every tool with the typed refusal `theo_context_is_the_route_here` (3.7, rule H; 405-DESIGN.md 3.6 layer 2). This is the code side of "the chat does not use the guarded Brain route". The r4 reason `local_session_required` is withdrawn.

### 3.3a Own text: the source when Theo does not give the steps (OR-30)

Rule O (OR-30 (b), (c)). A recipe always runs. It plays the steps Theo gives when Theo gives usable steps and the play rule allows it. In every other case it plays its own method text and tells the person so in one fixed sentence. It does not refuse and it does not hide the source.

Where the own text lives. One file per recipe, named in the recipe row: for the 2 pilots references/methodology/challenge-assumptions.md (4,674 bytes on HEAD) and references/methodology/root-cause.md (8,041 bytes). Each has a `## Phases` section with `### Phase <n>: <title>` headings (4 phases each on HEAD; R-13.9). The file ships in the plugin today; no new file kind and no frontmatter key. The own text is the plugin's wording, written from the PWS source. It is never a copy of Theo step text.

How the own text becomes step records. `readOwnText(text, ownFlow)` in steps.cjs, pure:
- It finds the phase headings with the reused `parseReferencePhases` pattern (theo-structure.cjs:177-188, which returns `{id, name}` per heading and no body). It reads headings only between the `## Phases` line and the next level 2 heading (3.3b point 5; note X-WS-1). It does not call `parseReferencePhases` on the whole file.
- One step record per heading, with the same keys as a Theo step: `n` = the order of the heading from 1; `id` = `step-<n>`; `title` = the heading text after "Phase <n>:", cut at the first " (" and at `CAP_TITLE`; `body` = the lines from under the heading to the next heading of level 2 or 3, trimmed, cut at 4,000; `ends_with` = the text of a line that starts "What you end with:" inside that block, when present; `done_when` = the text of a line that starts "Done when:", when present. Those 2 lines are taken out of `body`.
- `flow` = `ownFlow` of the recipe row, or none (a straight list).
- 0 or 1 step records: `{refusal: 'own_text_missing'}`. This is a broken install, not a Theo state; the recipe table test stops it at build time for every row.

The source value. The plan carries `source: 'plugin_reference'` for the own text. 405 3.12.3 (`source`) allows exactly `'theo'` and `'plugin_reference'`; the value `'own_text'` is not allowed there, so 404 does not use it and adds no field (OR-23). `plugin_reference` already means "the plugin's own text".

The fixed label sentence, written once: the constant `OWN_TEXT_LABEL` in lib/core/framework-recipe/steps.cjs:

"These steps come from the MindrianOS method text, not from Theo this time."

Every renderer shows this string and no other wording. The sentence keeps the product name "Theo" (OR-44: no rename). It is the first entry of `notices` whenever `source` is `'plugin_reference'`. It replaces the r2 line "From the plugin reference, not Theo.". tests/test-404-step-reader.cjs checks the constant byte for byte.

Rule L: the label on every output route, placed by code [M3, M5]. r3 proved the label as `notices[0]` of the tool payload only. r4 names the 5 output routes, the code that puts the bytes there, and the assertion. On each route the bytes of `OWN_TEXT_LABEL` appear exactly once on the first moment of the walk, and the test compares bytes, not words.

| # | Output route | What puts the label there (code, not the model) | Assertion in tests/test-404-label-matrix.cjs |
|---|---|---|---|
| L1 | terminal text | the shim builds `first_text` for the first moment: `OWN_TEXT_LABEL`, one line feed, then `step_text` (a step) or `floor_text` (a basket, a choice). Larry prints `first_text` as given (3.7, 3.10). `terminalText(v2)` also prints the v2 `notice` (405 3.12.2) | `first_text` starts with the label bytes; the label occurs once in `first_text`; `floor_text` of a non-step first moment holds the bytes once |
| L2 | the AskUserQuestion payload | `toAskUserQuestion(v2)` carries the v2 `notice` of the first moment (405 3.12.2 "Parity rule") | the bytes occur exactly once in `JSON.stringify(ask)` of the first moment and 0 times in a later moment |
| L3 | the MCP App view model | `notices[0]` of the `framework_play` input; the player joins the notices into the v2 `notice` with the label first (405 3.12.3 `notices`, join rule), and `toViewModel(v2)` carries it | `toViewModel(v2).notice` starts with the label bytes |
| L4 | the plain fallback text | the text result of the player and of the shim for a host that draws no card (405 3.12.1 result shape; the shim `first_text`) | the text content of the first result holds the bytes once, before the first step title |
| L5 | the filed artifact | `artifactSourceLine(source, route)` in steps.cjs returns the source line of 3.9; for `'plugin_reference'` it returns `OWN_TEXT_LABEL`. The shim result with `ended: true` carries it as `artifact_source_line`; the chat body holds the bytes once (AC10). Larry writes the artifact text, so on this route the code gives the bytes and the model copies them | unit: `artifactSourceLine('plugin_reference', r)` equals the label for both routes; `ended` results carry it. Output check: trace rule T9 on every synthetic and live trace (3.12). T9 is a check of the output, not a guard on the write |

The matrix. The test is data-driven: steps.cjs exports the frozen list `OWN_TEXT_REASONS` (the complete list below) with a class per reason. For each reason and each of the 5 routes the test asserts 3 things: exactly one run (the first moment exists and is a method moment), 0 refusals (no `refusal` key in the result), and the exact label bytes as the table states. A reason with no matrix result fails the test, so a later reason cannot ship without its label.

| Class [M5] | Reasons |
|---|---|
| own text by row | `pws_differs` |
| Theo unreachable | `call_threw`, `theo_refusal`, `brain_unavailable`, `egress_blocked`, `shape_refused`, `refused`, `theo_timeout` |
| Theo has no steps | `not_served`, `no_steps_in_canon`, `step_unauthored`, `no_runnable_steps` |
| no call may be made here | `unknown_framework`, `route_not_cleared` |

The reason records (r4.1) [G8, G15]. `OWN_TEXT_REASONS` is a frozen list of 14 records `{reason, class, theo_state, enqueue}`. `theo_state` is the value of 405-PERSONA-DESIGN.md r2.2 5.4 for that reason; `enqueue` says whether the result carries an `enqueue_needed` entry. This one table is read by the matrix test, by the to-do rule and by tests/test-404-start-cases.cjs:

| Reason | Class | `theo_state` | `enqueue` |
|---|---|---|---|
| `pws_differs` | own text by row | `not_called` | false |
| `unknown_framework` | no call may be made here | `not_called` | false |
| `route_not_cleared` | no call may be made here | `not_called` | false |
| `call_threw`, `theo_refusal`, `brain_unavailable`, `egress_blocked`, `shape_refused`, `refused`, `theo_timeout` | Theo unreachable | `silent` | false |
| `not_served`, `no_steps_in_canon`, `step_unauthored`, `no_runnable_steps` | Theo has no steps | `silent` | true |

The outcome `served` gives `answers`. `pending` and `none` are states of the selector before a read and with no method in play; no reason maps to them. `not_called` is not a Theo failure (persona 5.4): it writes no to-do entry, and the evaluation does not count it as an outage. `theo_timeout` is the reason for a step read that passed `limitMs` (3.3). `route_not_cleared` is the chat with `chat_play: 'own_text'` (3.8); it is the word of the persona design, and the r4 word `chat_route_off` is withdrawn. `egress_blocked`, `brain_unavailable`, `shape_refused` and `refused` are `silent` because a call was tried and gave no steps; the persona table names 7 of the 11 `silent` reasons (the time limit included), and note X-404-4 (3.15) gives it the full list.

The play rule (`play` in the recipe row):
- `theo_first` (default for a later recipe): call Theo; play its steps when the outcome is `served`; else the own text with the reason.
- `own_text`: play the own text and make 0 Theo calls. `play_reason` says why. Both pilot rows start with `play: 'own_text'`, `play_reason: 'pws_differs'`, because the PWS source and Theo differ for both methods (3.14) and the PWS source wins (OR-30 (c)). The flip to `theo_first` is one data change per row, made when `--check-gpws` exits 0 for that method (3.14), with a line in 404-COVERAGE.md.

Reasons that lead to the own text, complete list (the constant `OWN_TEXT_REASONS`; the classes are in the table of rule L): `pws_differs` (play rule); `unknown_framework` (the name is not in the canon map at run time, 0 Theo calls); `route_not_cleared` (the chat with `chat_play: 'own_text'`, 0 theo-context calls); `call_threw`; `theo_refusal`; `theo_timeout`; `step_unauthored`; `no_runnable_steps`; each classifier outcome other than `served` (the outcome `no_case_in_canon` belongs to another tool and cannot occur on a step read). The r2 refusal `unknown_framework` of the step tool is a reason now. r4.1 [G11]: `local_session_required` is no reason and no refusal of the step tool; a chat host gets the refusal of rule H (3.7). The Part 8 rule does not change: in each of these cases nothing is sent.

The to-do for Theo (the second half of R1). The result carries one `enqueue_needed` entry `{framework, missing: ['structure']}` only when Theo answered and has no usable steps: reasons `not_served`, `no_steps_in_canon`, `step_unauthored`, `no_runnable_steps`. A Theo that is not reachable, a refusal and `pws_differs` write no entry (r4.1 [G21]: `refused` and `theo_refusal` write no entry by default. The frozen list `NOT_AUTHORED_CODES` in steps.cjs names the Theo refusal codes that mean "not authored". It is empty at birth, and a code joins it only with a recorded read of S0 in 404-COVERAGE.md. A refusal whose code is in the list is reported with the reason `no_steps_in_canon`). The `pws_differs` correction is one request to the Theo repository, filed by S7.

Note X-404-3 (to the 405 elephant; no contract field is asked). (1) OR-30 own text uses the existing value `source: 'plugin_reference'` and the existing `notices` input; 404 needs no `'own_text'` value. (2) Request: the card shows its source line on every card of a walk, not only on the first, so the label stays in view; UNVERIFIED in 405 r5.3. (3) The 405 check `unknown_framework` applies with `source: 'theo'` only (405 3.12.3); with `source: 'plugin_reference'` the player plays, which OR-30 needs. If 405 reads (3) another way, that is a 405 design note. The design holds without point (2).

### 3.3b The loader contract (404 owns it; OR-31)

The first chat cut aims for 29 methods on one shared loader (OR-31). The loader is `readOwnText(text, ownFlow)` of 3.3a. There is one loader, and this section is the one statement of its contract. The list of the 29 methods, the fit of each file (FITS 15, EDIT 9, OWN 5) and the text edit per file are in 405-WORKING-SET-DESIGN.md a.2 and b.1; they are not copied here.

What a reference file must hold to be recipe-ready (6 points):
1. One `## Phases` section.
2. In it, at least 2 headings `### Phase <n>: <title>`, with n from 1, no gap and no repeat.
3. A body under each phase heading.
4. No other heading of level 3 inside the section.
5. The loader reads phase headings inside the section only (between the `## Phases` line and the next level 2 heading).
6. A phase body does not depend on text outside the `## Phases` section. Depend means: the body tells the reader to use, apply, select or compute something whose content is in another section or in another file. Reason: the loader gives the player the phase body and nothing else, so a step that points at a table above the section is a step the person cannot do.

Optional in a phase body: one line "What you end with:" and one line "Done when:" (3.3a). A file with neither is valid.

Error codes. There are 3 kinds, and they are kept apart:

| Kind | Code | When |
|---|---|---|
| build-time test message of tests/test-404-recipe-table.cjs | `phases_section_missing` (point 1), `phase_numbering` (point 2), `phase_title_repeat` (r4.1 [G9]: 2 phases of one file with equal titles after a lower-case fold), `phase_body_empty` (point 3), `foreign_heading_in_section` (point 4) | a row's `own_text` file breaks the point; the test fails and names the file and the line |
| build-time lint, a leg of the same test | `outside_dependency` (point 6) | a WARN list of back-reference words inside a phase body (the word list is in 405-WORKING-SET-DESIGN.md b.1). A hit prints the file and the line. A person clears a hit by an inline copy or a reword. A hit that is not cleared fails the test for a file of a shipped row |
| run-time refusal of the loader | `own_text_missing` | 0 or 1 step records at run time (a broken install). It is the only run-time refusal of the loader |

The server check in the chat, `own_text_mismatch` (405-WORKING-SET-DESIGN.md b.4, slice WS-L, built after S1). In the chat the model reads the own text file and copies the steps into the `framework_play` input, so the model is a second reader that no test sees. The server therefore reads the file itself: when a play arrives with `source: 'plugin_reference'` and the `framework` has a recipe row, the `framework_play` handler calls `readOwnText` on the row's `own_text` file and compares, per step and after whitespace is collapsed, `n`, `id`, `title`, `body`, `ends_with` and `done_when`, the step count, and `flow` against the row's `own_flow`. On a difference it refuses with `own_text_mismatch` and `{expected_count, first_difference: {n, field}, own_text: <path>}`. The refusal holds no step text. `own_text_mismatch` is a refusal code of a tool result, not a loader code and not a Shape F field. 404 gives the loader and its export; WS-L builds the branch in the 405-owned handler (AC19).

A file that is not recipe-ready does not block the others: its command gets no row in data/framework-recipes.json and runs as it runs today (OR-31: "a method that fails its run leaves the first cut with a stated reason").

### 3.4 The moment plan [F2, F16, F19, M1, M3, M4, m6]

One planner file for both routes: lib/core/framework-recipe/plan.cjs. 405 slice 13 creates it with three exports: `planMomentKinds(steps, controls)`, `advance(plan, state, input)` and `MAX_RETURNS` (405 3.12.3 "One planner, one transition function, no copy"). Note X-404-1 is accepted in all 4 points (405 r5.3 section 0), so r3 has no conditional branch on it. 404 defines none of these again. The rules that 404 uses, by citation:

| Rule | Defined in 405-DESIGN.md r5.3 |
|---|---|
| the plan record `{start, nodes}` and the node keys; this is the return value of `planMomentKinds` | 3.12.3 "The plan record" |
| the state record `{at, trail, queue, queue_then, answers, returns, ended}` | 3.12.3 "The state record" |
| `advance`: inputs `{dir}`, `{answer}`, `{goto}`; result `{state, moment}` or `{refusal}` | 3.12.3 "`advance(plan, state, input)`" |
| basket: the queue in the picked order | 3.12.3 "A basket is expanded after the answer" |
| choice: exactly 1 offered step | 3.12.3 "A choice" |
| return: the count per return node, the cap `MAX_RETURNS` (2), `go_on` and `stop` at the cap, `ended` | 3.12.3 "A return, the count rule" |
| `back` on every kind, at the first moment (`at_start`), inside a basket run, after a `go_back`; `goto` | 3.12.3 "Player movement" |
| basket paging | 3.12.2 rule P; 3.12.3 "A basket above the row limit" |

Phase 404 slice S1 extends the same file with (405 3.12.3 names this extension `planMoments`):

- `planMoments(readResult, declaredStages)` -> `{plan, stages, declaration_drift, notices, enqueue_needed}`. `plan` is the unchanged output of `planMomentKinds(readResult.steps, readResult.flow.controls)`. `stages` is `deriveStages(plan)`. It adds no node and no node kind to the plan record.
- `deriveStages(plan)` and `declaredStages([plans])` (3.2), and `checkTrace(plan, trace)` (3.12).
- the constant `RECIPE_STAGES`. r4.1 [G7]: 404 adds no `END_EVENTS` and no `endEvents`. The end events and their order are `RUN_END_SEQUENCE`, `nextRunEvents` and `runEventOf` of lib/core/framework-recipe/run-sequence.cjs, which 405 slice 13 creates (405-DESIGN.md 3.12.6, note X-405-2).

How 404 reads the 405 words "its filing and next node kinds on top" (405 3.12.3): filing and next are stage kinds of `RECIPE_STAGES` for `deriveStages` only. They are not nodes of the plan record, and `advance` never serves them. No 405 text has to change for this reading; it is recorded as note X-404-2.

Rule E: the end of the walk, on both routes [M1].
- E1 The walk has the 4 method moment kinds only. It ends when `advance` returns a state with `ended: true` (405 3.12.3: `stop`, or a `next` that reaches `end`). Both routes then return `ended: true` and no card.
- E2 After `ended: true`, Larry runs the 2 end stages in the main thread. The pilot body states the order (3.10); the trace checker tests it (3.12, T5 and T8).
- E3 A room is bound: Larry writes the result, then calls `gate_render` with the v2 shape input of 405 (shape F.0, header "File this to <folder>?"), then `gate_answer`. Only on the verdict approve: `artifact_file` with `client_write_id`. r4.1: the key and the file name follow rule S5 (3.16). Only after an `ok` receipt of `artifact_file` (405 3.3): `suggest_next`, and Larry offers its one move. On reject or defer: no `artifact_file` call and no `suggest_next` call; Larry says in one line that nothing was filed.
- E4 No room is bound: no `gate_render`, no `artifact_file` and no `suggest_next` call. Larry says in one line that filing needs a room. Who knows the binding: the mindrian-os server, the one owner of the room binding. The shim does not know it and is not told (its input is `{framework}` only). The body tells Larry to read the binding with `room_state_bound` (lib/mcp/tools/room.cjs:138) before the filing stage. r4.1 [G16]: PROVEN on origin/main. The tool returns `{room_dir, state, room_binding}` (lib/mcp/tools/room.cjs:156-160), and `room_binding.bound` is true only for the sources `session.primary` and `room-root` (lib/mcp/session-room.cjs:419). Larry reads `room_binding.bound`.
- E5 The walk result never holds a filing or a next moment, with or without a room. So the sequences that AC6 compares are equal by construction: both stores call the same `advance` on the same plan.
- E6 The end event sequence, one definition for both routes [M4]. r3 compared the routes to `ended` only. The end stages use the same mindrian-os tools on both routes (`room_state_bound`, `gate_render`, `gate_answer`, `artifact_file`, `suggest_next`); the routes differ in the renderer of the gate card and of the next move. r4.1 [G7]: the events, their names and their order are those of run-sequence.cjs (405). The table below is kept as the list of fields that 404 compares between the routes:

| Order | Event | Read from | Fields compared between the routes |
|---|---|---|---|
| 1 | `walk_ended` | the walk result `ended: true` | the moment count; the `artifact_source_line` |
| 2 | `binding_read` | the `room_state_bound` result | `bound` (true or false) |
| 3 | `filing_gate_shown` (bound only) | the `gate_render` input and result | shape `F.0`; the option ids in order; the option labels (Approve, Reject, Defer); the header |
| 4 | `filing_answered` | the `gate_answer` input and result | `verdict`; `chosen` |
| 5a | `filed` (verdict approve only) | the `artifact_file` receipt (405 3.3) | `ok`; the receipt keys; the section and the file name; that `client_write_id` was sent |
| 5b | `not_filed` (verdict reject or defer) | no `artifact_file` call in the trace | the verdict |
| 6 | `next_offered` (after `filed` with `ok` only) | the `suggest_next` result | the command name of the move; the count of alternatives (at most 2) |
| 2x | `no_room` (not bound) | no `gate_render`, `artifact_file` or `suggest_next` call | none; the sequence ends here |

Legal sequences: 1, 2, 3, 4, 5a, 6; or 1, 2, 3, 4, 5b; or 1, 2, 2x. `checkTrace` refuses every other order (this is T5 and T8 of 3.12). r4.1: `checkTrace` holds no order list of its own; it calls `nextRunEvents` (X-405-2 point 4). AC6b drives both routes with the same answer trace through the real handlers and compares the event lists by deep equality (section 6). What 404 needs from 405 for this is note X-404-7 (3.15). One definition only (Part 7): 405-DESIGN.md r5.4 announces a section 3.12.6 with one shared run sequence "from one constant and one pure function", the test tests/test-405-method-run-parity.cjs (AC13.10) and a "Note for 404" (its section 0 table, row M5). When that section exists, its constant and its function are the definition, plan.cjs holds them once, and `END_EVENTS` and `endEvents` of this rule are those 2 objects under the 405 names; the table above is then the list of fields that the 405 sequence must let a test compare. AC6b is then the 404 leg of that 405 test and not a second test. r4.1 [G7]: section 3.12.6 exists in 405-DESIGN.md r5.5, and note X-405-2 is applied in all 6 points. Points 1 and 4: rules E3 and E4 keep their content, and the order is the 405 module. Point 2: the `ended` result of `brain_framework_walk` carries `after: nextRunEvents(trace)` (3.7). Point 3: AC6 stays in tests/test-404-recipe-parity.cjs as the parity of the walk moments (kind, moment id, option ids, refusals, the `ended` point). AC6b is no 404 test file: slice S5 adds the shim walk as route 1 of tests/test-405-method-run-parity.cjs with the 2 pilot fixtures and their scripts, and each script ends with the end facts `room`, `filing` and `receipt`. Point 5: each pilot body names the sequence in one line (3.10). Point 6: 404 uses the 405 event names. `walk_ended` is `ended`; `binding_read` is `room_check`; `filing_gate_shown` is `filing_card`; `filing_answered` is `filing_answer`; `filed` is `filed`; `not_filed` is `not_filed_line`; `next_offered` is `next_move`; `no_room` is `no_room_line`; and `save_failed_line`, which r4 did not name. The 405 tuple is `(event, kind, moment id, option ids, shape, verdict, ok)`. The fields of the table above that the tuple does not hold (the gate header, the option labels, the receipt keys, the file name, the command name of the next move, the count of alternatives) are compared by one 404 leg in tests/test-404-recipe-parity.cjs: for the same scripts it compares the raw inputs and results of the end tools of the 2 routes. That leg holds no order list.

The one place that applies the movement rules, per route:

| Route | Who holds the state | Who applies the rules |
|---|---|---|
| Chat | lib/mcp/player-store.cjs in the mindrian-os process (405) | `advance`, per `player_step` or form 2 call |
| Terminal, Code tab | a walk store in the shim process (in memory, 3.7) | `advance`, per `brain_framework_walk` call |

In both routes the model applies no rule and counts nothing: it sends an option id and prints what comes back. `goto` exists on form 2 of the chat route only (405 3.12.3); the shim tool has no `goto`, and no answer script of AC6 uses it.

Notices (R1 as OR-30, R2), on the first moment only:
- Own text: `source: 'plugin_reference'` gives `OWN_TEXT_LABEL` (3.3a) as the first notice, and the `enqueue_needed` entry when the reason asks for it (3.3a). This applies to the framework that runs (the primary). The run makes no Theo call for the other listed frameworks, so it prints no line about them [F16]. Their coverage is a row in 404-COVERAGE.md (plan 404.1).
- R2: `status: 'draft'` on a Theo source gives "Theo's <framework> method is a draft." once per shim process per framework; in the chat it goes into `notices` of `framework_play`. The own text has no draft state and gives no R2 line.

Why this is not a second gated loop (data/hitl-stages-schema.json:12). `advance` moves a position inside one command. It runs no command, calls no tool and writes nothing. The picks are ordinary choices (OR-4, OR-27). The walk mints no ledger gate (the same rule as the 405 player). The single gate is the filing stage, and Larry sends it through `gate_render` and `gate_answer`, the existing ledger. runChain stays the one gated loop over commands. AC11 tests that the three modules require neither chain-executor nor navigation-engine nor the compose path.

### 3.5 One object, three renderers, and the step record [F3, F7, F8]

`lib/core/framework-recipe/moment-cards.cjs` turns a moment of one of the 4 method kinds into a v2 object with 405's `toShapeV2(rendered, extras)`: `rendered` is the lib/hmi renderer output (`renderShapeF2` with verbs "Next step", "Back" and a header; `renderShapeF8` with the step titles; `renderShapeF1` with the step titles, or the return rows of 405 3.12.3, and a header); `extras` gives `verb_ids` (the option ids of the moment, 405 3.12.3), `progress`, `notice`, `plain_line`. The filing card is not a walk moment: Larry sends it through `gate_render` (rule E3). No field outside `SHAPE_V2_FIELDS`. The recipe always passes a header, because the renderer defaults say "next move" and "path control" (shape-f1-renderer.cjs:70, shape-f2-renderer.cjs:56). On the chat route the 405 player builds the same objects from the same planner; 404 builds none there.

The step record, the same on both routes (405 3.12.3 "The step record"): `{n, of, id, title, body, ends_with?, done_when?}`. It travels beside the v2 object, never inside `zones`. Terminal route: the shim result field `step`. Chat route: the `framework_play` input `steps[]` and the result `payload.step`. Print rule on every renderer: `stepRecordText(step, of)` of lib/hmi/shape-contract-v2.cjs (405 3.12.2 rule T-step, which fixes the lines; the shim passes the step count as `of`). The shim result carries that text as `step_text`, built by that function, so the terminal does not compose it. Theo text is shown as given. A basket, choice or return moment has no `step`.

F.8 lists above 4 options, per renderer (405 rule P):

| Renderer | Rule | 404 use |
|---|---|---|
| Terminal | `terminalText(v2)` calls `renderShapeF8` once per page of 4 and prints all pages | the shim result field `floor_text` is `terminalText(v2)`; nothing in 404 calls `renderShapeF8` without v2 |
| AskUserQuestion | several questions of at most 4 options in one call; above the host limit the terminal text and a typed answer (GUESS on host limits, 405 slice 12 checks) | the shim result field `ask` is `toAskUserQuestion(v2)` (405 3.12.2 "Parity rule"); `verbs` equals the labels and each option has its id (405 "F.8 option ids") |
| MCP view | 5 rows per page, "Show the next 5", selection kept | the 405 view, drawn from `toViewModel(v2)`; 404 adds nothing |

F.0 labels [CD-m1]: the recipe does not use `approve_label`. The option labels stay Approve, Reject, Defer on all three renderers; the folder is named in the header. So the parity test compares equal labels.

The answer, per route: terminal: `brain_framework_walk {walk_id, move: 'answer', chosen: [ids]}`; chat: `player_step {card_key, dir: 'answer', chosen}` or form 2. The filing answer is `{gate_id, chosen, verdict}` through `gate_answer` on both routes, after the walk (rule E3).

### 3.6 Execution: one step at a time, in the main thread; the lens keys [F13]

No fan-out (R-2.1, R-2.4, OR-13). Both places play one moment per call in the main thread.

The four lens-engine keys of challenge-assumptions (`lens_type: cognitive`, `lens_set: ['black-hat']`, `rotation_mode: single`, `synthesizer: tension-map`, commands/challenge-assumptions.md:27-31) stay unchanged, and they stay true: the recipe is the single black-hat pass (one lens, no rotation, main thread), and before the filing moment Larry writes the tension map from the person's answers (where an attack answer contradicts a standing claim of the room). That map is the person's material, not Theo text. tests/test-130-cognitive-migration.cjs:204-209 and tests/test-130-lens-engine-e2e.cjs:290 stay green with no edit. The comment at challenge-assumptions.md:9 cites body line 69; S5 corrects the line number [CD-m9].

### 3.7 Terminal and local Code tab route [F15, F16, M1, M2, m5]

Two new tools on the shim scripts/mindrian-brain-mcp-client.cjs. The shim has 6 tools today (R-4.2); it will have 8.

Why two tools and not one (Part 7) [m5]. (1) The Part 8 proof of the step call is an exact-key proof: the guard arm takes `{framework}` and nothing else (lib/core/part8-egress-guard.cjs:634). Walk keys on the same tool would break that proof or widen the arm. (2) Reuse of `framework_play` in the terminal would make the model copy Theo step text into a tool input; in the terminal the code can read the steps itself, so the model relays nothing. (3) One stateless result with the whole plan would give the model the rules to apply; the walk store keeps the rules in code.

`brain_framework_steps`, the one wire call:
- `inputSchema: z.strictObject({framework: z.string().min(1).max(128)})`. An extra key is refused by the schema (R-4.3). The guard arm also allows an optional `step_id` (:634); the strict shim schema refuses it, so the tool is narrower than the arm.
- The recipe row first: `framework.toLowerCase()` against the keys of data/framework-recipes.json. No row: refusal `not_a_recipe`, 0 calls. This is the one refusal of the tool that is not a schema refusal. It is not a Theo state: a command with no recipe row never calls this tool, and Larry runs it as it runs today.
- Then the decision "may Theo be called", each "no" with 0 calls and the own text (3.3a): the row says `play: 'own_text'` (reason `pws_differs` for the pilots); the name is not a key of the canon map (`unknown_framework`). r4.1 [G11]: a chat host is not a case of this list; the gate of rule H answers before this decision is reached. The canon map is built once from data/framework-names.json (`framework_names` plus `curated_extras`): lower-case form to the spelling in the file. 427 names, 0 lower-case collisions on HEAD (R-11.8); the test fails on a collision. This is the rule of the Part 8 guard (`_isKnownFrameworkHandle`, part8-egress-guard.cjs:738-747). `normalizeFrameworkName` is not used (it is lossy, command-resolver.cjs:114-125).
- Else the wire payload is a new one-key object `{framework: <file spelling>}`, sent once through the guarded `callTool('framework_step', ...)`. The guard arm accepts exactly that (R-3.6). Any outcome other than `served` gives the own text with its reason (3.3).
- Then `readSteps`, `planMoments`, an initial state, and the first moment. The walk goes into a store in the shim process: at most 8 walks, 2 hours idle (the 405 player numbers), in memory only. The store holds the steps, the plan record and the state record of 405 3.12.3 and calls `advance` for every move; it holds no rule of its own. Step text is never written to disk.
- `walk_id` format: `wk-` plus 16 lower-case hex characters from `crypto.randomBytes(8)`, pattern `^wk-[0-9a-f]{16}$` (the model of the 405 `pl-` id). It is 19 characters and one token, so it is inside the sprout limits (`WORD_MAX_CHARS` 80 and `STRING_MAX_CHARS` 240, lib/core/part8-sprout-shape.cjs:77-78).
- Result: `{ok, walk_id, framework, command, source, reason, status, notices, enqueue_needed, declaration_drift, moment: {kind, id, index, of}, ended?, artifact_source_line?, step?, step_text?, first_text?, card: {shape, select, header, options: [{id, label}], free_text}, ask, floor_text, provenance: {source, read_by: 'guarded_route' | 'own_text'}}`. `moment` is the moment of `advance` (405 3.12.3). The v2 object is built and passed through `validateShapeV2` in the shim; the result carries the reduced `card` (the same ids, labels and order) to save bytes. `ask` and `floor_text` come from the 405 functions of 3.5. With `source: 'plugin_reference'`, `notices[0]` is `OWN_TEXT_LABEL`, and the first moment carries `first_text` (rule L, route L1). A result with `ended: true` carries `artifact_source_line` (rule L, route L5). r4.1: a result with `ended: true` also carries `after: nextRunEvents(trace)`, the same field that the 405 player returns (X-405-2 point 2). `declaration_drift` is `null` for a command with no `hitl_stages` (rule M4).

`brain_framework_walk`, no wire call ever:
- `inputSchema: z.strictObject({walk_id: z.string().regex(/^wk-[0-9a-f]{16}$/), move: z.enum(['next', 'back', 'answer']), chosen: z.array(z.string().regex(WALK_OPTION_ID_RE)).min(1).max(40).optional()})`. `WALK_OPTION_ID_RE` accepts exactly: `go_back`, `go_on`, `stop`, `step-<n>` with n from 1 to 99, or a string that matches `PROCESS_STEP_ID_RE`. A typed sentence cannot pass: the ids are a closed set of patterns, and `advance` then accepts only the option ids of the current moment.
- It maps to `advance` as `player_step` does (405 3.12.3 "`player_step`"): `next` and `back` to `{dir}`, `answer` to `{answer: chosen}`. The refusals are those of `advance` and of 405 3.12.3 (`bad_answer`, `answer_required`, `at_start`), plus `walk_expired` for a lost walk (the same case as `player_expired`). r4.1: the `walk_expired` result carries `restart_line`, the bytes of `WALK_RESTART_LINE` (3.16, S3).
- It returns the same result shape for the new moment, or `ended: true` with no card (rule E1). A spy on `callTool` records 0 calls (AC7).

The guard arm [M2]. Facts (404-RESEARCH.md 13.1 to 13.5): the PreToolUse matcher covers every shim tool (hooks/hooks.json:208). `_proveKnownToolShape` (part8-egress-guard.cjs:588) has no arm for `brain_framework_walk`, and a `brain_` name never gets the generic content arm (:884-886, :2489), so the verdict is `ambiguous`, class `unknown` (:2495). On a shim-backed scope the hook then blocks when a string leaf is not a sprout (scripts/part8-egress-guard-hook.cjs:571-572; lib/core/part8-split-route.cjs:133-135), and a token above 80 characters is never a sprout. A Theo step id can have 160 characters (:736). So without an arm a legal walk call can be blocked.
- The fix, in lib/core/part8-egress-guard.cjs, function `_proveKnownToolShape`: one new arm keyed on the exact base name, `_typedToolBase(toolName) === 'brain_framework_walk'` (not `indexOf`, so no other name can reach it). It proves: `_hasExactKeys(payload, ['walk_id', 'move'], ['chosen'])`; `walk_id` matches `^wk-[0-9a-f]{16}$`; `move` is one of `next`, `back`, `answer`; `chosen`, when present, is an array of 1 to 40 strings and each matches `WALK_OPTION_ID_RE`. It returns `{class: 'known_tool_shape', reason: 'brain_framework_walk walk id, move enum, option ids'}`. `classify` then answers `allow` (:2462-2465) and the hook allows (scripts/part8-egress-guard-hook.cjs:607-608).
- Every other payload on that name gets no proof and keeps today's verdict and today's block. The arm lets no free text pass and widens no other arm. No guard is weakened. r4.1 [G12]: `WALK_OPTION_ID_RE` is defined once, in the guard beside `PROCESS_STEP_ID_RE`, and is added to `module.exports` (one line; the export object at :2555-2594 holds no pattern today). The shim schema requires it from the guard, so no second copy exists.
- `brain_framework_steps` needs no new arm: the name contains `framework_step`, and the existing arm takes `{framework}` with a canon member (:633-640, :738-747).
- Tests: new tests/test-404-part8-walk-arm.cjs. (a) `classify` gives `allow` for a valid `next`, `back` and `answer` payload, with a 160 character step id in `chosen`. (b) `classify` gives no `allow` for: an extra key, a `walk_id` outside the pattern, a `move` outside the enum, a sentence in `chosen`, 41 ids, an empty `chosen`. (c) It runs scripts/part8-egress-guard-hook.cjs as a child process with PreToolUse input for the 2 shim-backed tool names (`mcp__mindrian-brain__brain_framework_walk` and `mcp__plugin_mos_mindrian-brain__brain_framework_walk`): exit 0 for the valid payloads, exit 2 for the sentence. (d) The same child run for `brain_framework_steps`: exit 0 for `{framework: <canon name>}`, a block for a sentence. (e) The plugin-prefixed names, pinned [m1]. Facts: the matcher at hooks/hooks.json:208 matches `mcp__mindrian-brain__<tool>` and `mcp__plugin_mos_mindrian-brain__<tool>` for both new tools (R-14.1), and the `framework_step` arm matches by substring (part8-egress-guard.cjs:633), so the prefixed form must be proven and not assumed. A table of cases runs for each of the 4 names (2 tools, 2 name forms). Positive: `{framework: 'Red Teaming'}`; `{framework: 'Root Cause Analysis'}`; the 3 valid walk payloads. Negative for `brain_framework_steps`: an extra key `{framework, note}`; an extra key that holds a canary sentence; a `framework` value that is a sentence; a canon name with one more word; a canon name in another case with a trailing sentence; an empty string; a `step_id` key with a sentence. Negative for `brain_framework_walk`: the cases of (b). Each negative case asserts a block (exit 2) from the real hook on the prefixed name. (f) Zero outbound calls on each refusal: every negative case of (e) also runs against the shim process itself with the hook absent (the hook does not run in every place), with the wire replaced by the recording server of tests/test-257-brain-tool-egress-invariant.cjs. The test asserts 0 requests received and that the canary is in no received byte. So a refusal is proven twice: the hook blocks before the call, and the shim alone sends nothing. The existing guard suites run unchanged in tests/run-all-404.sh: lib/core/part8-egress-guard.test.cjs, tests/test-260906-fda-known-tool-shapes.cjs, tests/test-386-typed-theo-allow-arms.cjs, tests/test-gct-process-step-id-parity.cjs, tests/test-355-part8-egress.cjs.

What Larry does (the body says it, 3.10): call `brain_framework_steps`; on the first moment print `first_text` when it is present (it holds the label and the step text, built by code), else `notices` and then `step_text`; on a later moment print `step_text`; fire AskUserQuestion from `ask`; send the picked id with `brain_framework_walk`; repeat until `ended: true`. Then rule E (3.4). For each `enqueue_needed` entry, when a room is bound: one call of the existing content-free script `node scripts/enrichment-queue-append.cjs --room <dir> --framework "<name>" --missing structure --source live_reach` (R-11.11). The shim writes nothing to the room.

Part 11 for the two shim tools [IR-N2, ZO-m4]: decided here. The born-wired generator does not walk the shim (R-4.4), so the gap is recorded with its reason in the S3 plan. docs/HITL-SHAPE-DECLARATION-CONTRACT.md is not changed. Each tool description states its shape in words (steps: "walk F.2, pick steps F.8, choose F.1, go back or go on F.1"; the same sentence as the 405 player). Extending the lint to shim tools is a Phase 401 item.

Rule H: the shim in a chat host (r4.1) [G11]. The 2 designs differed. 405-DESIGN.md 3.6, layer 2: in a chat host every `brain_*` call makes 0 network calls and returns the typed refusal `theo_context_is_the_route_here`. 404 r4: the step tool plays the own text there with the reason `local_session_required` and 0 refusals. One rule now holds, and it is the 405 rule:

- H1 A chat host is a shim process that carries the launcher marker (`MINDRIAN_LAUNCHER` equal to `mcpb` or `bridge`), or whose client resolves to the host `claude-desktop` (`detectHostTier`, lib/mcp/surface-detect.cjs:186; the row at :154). In a chat host each of the 8 shim tools, `brain_framework_steps` and `brain_framework_walk` included, makes 0 network calls, opens no walk, plays nothing and returns `theo_context_is_the_route_here` with the message of 405-DESIGN.md 3.6.
- H2 The gate is one function at one place of scripts/mindrian-brain-mcp-client.cjs, built by 405 slice 10 and called first by every tool handler. 404-03 Part B registers its 2 tools behind that gate and writes no second check. Order: 405 slice 10, then 404-03 Part B (404-PLAN-INDEX.md section 2 already has this order).
- H3 The reason `local_session_required` leaves `OWN_TEXT_REASONS`. The list has 14 reasons.
- H4 The method still runs in the chat (OR-30): on `framework_play` of the room server, from the own text, with the label (3.8). A place plays a method on the player of that place: the shim walk in the terminal and the Code tab, the method card in the chat.
- H5 The pilot body: the chat section applies when `brain_framework_steps` is not in the tools, or when a shim tool answered `theo_context_is_the_route_here`. After that answer Larry calls no shim tool again in the conversation (trace rule T13, 3.12).

Why the 405 rule wins. (1) OR-46: the chat does not use the shim. (2) OR-27: a pick happens in the method card; a shim walk in a chat host would be a second player with no card, and the chat has no AskUserQuestion to fire from `ask`. (3) The r4 body rule chose the route by the presence of `brain_framework_steps` in the tools; in a chat host that bridges the plugin's local servers the tool is present, so r4 would have run the terminal route in the chat. (4) One rule for 8 tools is one code path and one test (405 AC10.5); an exception for 2 tools is a second path in a guard. Code fact: on origin/main the shim registers 6 tools (scripts/mindrian-brain-mcp-client.cjs:235, :314, :334, :348, :365, :378) and holds no host check: 0 hits for `MINDRIAN_LAUNCHER`, `surface-detect` and `claude-desktop` in the file (R-15.5). So no built behaviour changes, and no test becomes weaker: AC7 asserted 0 `callTool` calls in a marked process, and it still asserts 0 calls there.

Which document changes: this one (3.3, 3.3a, 3.7, 3.8, 3.12, AC7, AC20). The note for the other design is X-404-9 (3.15).

Seams for the tests (r4.1) [G25]. The shim file is a script that starts a server. So the decisions and the store live in one pure module, lib/core/framework-recipe/shim-tools.cjs (S3 Part B creates it): `decideStepsCall({framework, table, canonMap})` returns `{call: true, payload}` or `{call: false, reason}` or `{refusal: 'not_a_recipe'}`; `createWalkStore({max, idleMs, now})` returns `{open, move, size}` and calls `advance` for every move; `buildStepsResult(...)` builds the result of this section. Each takes the recipe table and the canon map as arguments, so a test passes a fixture table. The script requires the module, reads the 2 shipped data files once and registers the 2 tools. AC11 covers this module too (it requires neither chain-executor nor navigation-engine nor the compose path).

### 3.8 Desktop chat route [F1, F9, m1]

Three locked rulings fix this route. OR-27: a pick (basket, choice, go back) happens in the method card. OR-28: the method card does not fetch steps from Theo in Phase 405; the assistant copies the steps in, and the card carries the label "relayed by the assistant". A server-side Theo fetch needs its own later owner ruling (OR-28); this design holds no branch for it. OR-46: in the chat the only route to Theo is the theo-context server; the chat does not use the shim; Part 8 on that route cannot rest on prompt text, and the check lives in the input schemas of the theo-context tools on the theo-context server.

The theo-context tools, read on 2026-11-27 (R-14.3 to R-14.6: the tool list and the advertised schemas of the live server as this session's connector lists them, and the server-side checks of the local checkout ~/dev/theo-context-fit at 3cea468; UNVERIFIED that the checkout equals the deployed server: the live list holds `play_method` and `play_sort`, the checkout does not).

Tools a recipe uses, and no other:

| Tool | Used for | Input | Exact name or enum against free text | Does the schema today refuse room text? |
|---|---|---|---|---|
| `framework_steps` | the steps and the flow of the primary framework: the "Theo answers" case of OR-42 in the chat | `{framework}`, no other key (`additionalProperties: false`) | a string of 1 to 128 characters with the pattern `^[A-Za-z0-9 '(),.\/-]+$`. It is NOT checked against the canon name list before the upstream call (the checkout forwards the parsed value to the upstream `framework_step`, server.js:287-289) | NO. A sentence of up to 128 characters in letters, digits, spaces and `'(),./-` passes. This is the gap of Codex B1. Owner item O6 closes it |
| `framework_route` | Theo names a method for a problem type: the selector reads it for `theo_state` (405-PERSONA-DESIGN.md 5.4) | `{problem_type, max_steps}` | `problem_type` is an enum of 4 values; `max_steps` is an integer from 1 to 6 | YES. No string field exists. The problem type is a generic value that Part 8 allows on the wire |
| `show_theo_face` (optional; a 405 decision, 3.8a) | Theo's face card, once at the start of a method | `{phase, framework_family?, framework_name?}` | 3 enums | YES. No free string field exists (limits.js:35-39 of the checkout; UNVERIFIED live) |

Tools a recipe never uses. A room is in context in a recipe run, so every tool with a free text field is excluded. The pilot bodies and the skill mirrors name none of them (AC12).

| Tool | Free text field | Rule |
|---|---|---|
| `play_method` | `framework` (a string of up to 160 characters, no pattern) and `items[].text`, `items[].about` ("from the learner's own case") | never from a recipe. It takes the person's own words by design |
| `play_sort` | `cards[].text`, `cards[].about`, `bins[]`, `title`, `lead` | never from a recipe |
| `canon_search` | `query`, up to 256 characters | never from a recipe |
| `prepare_feedback` | 5 text fields, up to 1,200 characters | never from a recipe |
| `normalize_framework_name` | `framework`, the same loose string as `framework_steps` | never from a recipe: the body holds the literal canon name, so no rough name exists |
| `framework_walkthrough` | guide mode: an enum of 10 local ids, an integer and an enum (no free text). Authored mode: `framework_name`, the same loose string, and a strict `step_id` pattern | never from a recipe. Authored mode is a second door to the same upstream read. Guide mode is a third step source (10 bundled guides), and the locked 400.1 ruling allows 2 sources of steps and no third |
| `framework_connection`, `framework_concepts`, `glossary_taxonomy` | loose handle strings or a short term | never from a recipe (no recipe job needs them) |
| `larry_move`, `review_guide`, `problem_lenses`, `concept_relations` | enums, an empty object, or a strict id pattern | not a recipe job. They belong to the persona (405-PERSONA-DESIGN.md) |

Where the check is enforced, and what is missing [B1, OR-46]. The check is the input schema and the server-side validation of `framework_steps` on the theo-context server. Today it bounds the length and the characters, and it does not bound the meaning: it accepts a sentence. The needed change is in the theo-context repository, which is the owner's and outside this plugin: owner item O6 (section 9) holds the exact change request (strict schemas, a canonical-name check before any upstream call, a length cap, no echo and no log of a refused value).

What ships until the change is live. The chat route switch of 3.3 is off: every row holds `chat_play: 'own_text'`. Then:
- a recipe in the chat makes 0 theo-context calls and plays its own text with the label (reason `route_not_cleared`);
- the chat section of the skill text is generated without any theo-context line: scripts/build-skill-mirrors.cjs writes the Theo lines of the chat section only for a row with `chat_play: 'theo_first'`. tests/test-404-pilot-declarations.cjs asserts that the chat section of a row with `chat_play: 'own_text'` holds 0 occurrences of `theo-context`, `framework_steps`, `framework_route` and `brain_`. So the model is given no instruction to call Theo, and the statement "no cut ships a route with a prompt-only control" is a build test;
- request to the 405 player (note X-404-5, 3.15; the design holds without it): a `framework_play` call with `source: 'theo'` for a framework whose recipe row has `chat_play: 'own_text'` is refused with `route_not_cleared`. Theo steps then cannot play on the recipe path while the switch is off, whatever the model does.

The "Theo answers" case of OR-42 in the chat. It is a theo-context call: `framework_route` names the method (the selector) and `framework_steps {framework: <literal canon name>}` serves the steps. It cannot occur while the switch is off. In the first chat cut the selector reads `theo_state: 'not_called'` for every recipe in the chat (reason `route_not_cleared`, and `pws_differs` for the 2 pilots), so a person meets case (b) or case (c) of 405-PERSONA-DESIGN.md 5.4 only: Larry asks first and, after a yes, runs the method from own text with the label; or the person asks for the method and it runs at once with the label. Larry never says "Theo suggests" for a recipe in the first chat cut, because Theo was not asked. This agrees with the finding at the end of 405-PERSONA-DESIGN.md 5.4.

The probe. `node tools/404/probe-theo-context.cjs` sends to the deployed theo-context `framework_steps` one fixed synthetic string that is not a canon name and holds no room word ("zz probe not a framework name zz"), then an object with one extra key, then a string of 97 characters, then a string of 129 characters (r4.1 [G30]: the built check has the cap 96, theo-context branch fix/framework-name-check, canon-names.js:7; the schema of the checkout that r4 read has the cap 128; both lengths must be refused). It expects a refusal with the code of O6 for each and, where the server reports it, 0 upstream calls. `--write` records the result in data/theo-context-contract.json with the server version. The script reads no room and takes no argument from a room. It is a developer tool; it does not ship in the chat package and it is not run in Phase 404 (the change of O6 is not live).

Residual risk, stated plainly (risk R4). theo-context ships in the plugin (OR-7, OR-8), so its tools are in the model's tool list in the chat whether a recipe names them or not. The model can call `framework_steps`, `play_method` or `canon_search` directly with any text. What limits that today: the tool descriptions ("Do not send case text"), the rules of the persona carrier in the chat (405-PERSONA-DESIGN.md 3.4), and the `canary` eval case of 3.12 with the live trace of 405 slice 11. None of the 3 is enforcement. After O6, `framework_steps` refuses a sentence on the server; the request has then already reached that server, so the check stops the forward, the storage and the log, not the transit. The free text tools stay open by their design, and whether they ship in the chat tool list is owner item O7.

The route, step by step:

1. The command loads as a skill. The body's chat section applies when `brain_framework_steps` is not in the tools. r4.1 [G11]: it also applies when a shim tool answered `theo_context_is_the_route_here` (rule H5).
2. The step source follows `chat_play` of the recipe row. `own_text` (every row of the first chat cut): Larry reads the own text file and makes no Theo call. `theo_first` (only after the switch conditions of 3.3 hold): Larry calls theo-context `framework_steps` with exactly the literal name written in the body; when the call fails, or the row has 0 runnable steps, Larry reads the own text file.
3. Larry builds the `framework_play` form 1 input (405 3.12.3). From a Theo row: `steps` as step records (the field map of 3.3), `flow` (one control per distinct Theo control, with positions), `source: 'theo'`, `notices` (the draft line when `orchestrationStatus` is `draft`), `plain_line`. From the own text: `steps` by the map of 3.3a (heading to `title`, text to `body`, `id` = `step-<n>`), `flow` = the own flow that the body states, `source: 'plugin_reference'`, `notices` with `OWN_TEXT_LABEL` first, `plain_line`. With `source: 'plugin_reference'` the server compares the steps with its own `readOwnText` of the recipe row file and refuses `own_text_mismatch` on a difference (3.3b; 405-WORKING-SET-DESIGN.md b.4). The body's map is now checked. The body carries the own text map in about 6 lines; the Theo map (about 6 more lines) is generated only for a `theo_first` row.
4. The 405 player checks what it can and plans with the same planner file; it returns one moment per card. Basket, choice and return rows are in the player card; the answer goes through `player_step` or form 2 (405 3.12.3; OR-27).
5. The card's source line is the 405 line: "Steps relayed by the assistant from Theo" or "Steps relayed by the assistant from the MindrianOS reference" (405 3.12.3 "What the card may claim"). 404 makes no stronger claim anywhere. With the own text the fixed sentence of 3.3a stands beside it as the notice.
6. After `ended: true`: rule E (3.4). Filing goes through `gate_render` and the decision card, then `artifact_file`; the next move is the next-move card.
7. The own text in the chat. Whether a chat session can read references/methodology/<name>.md is UNVERIFIED (405 spike SP1c; its verdict cell is empty, 405-SPIKES.md:143). r4.1: decided for both verdicts, so that S5 does not wait for the spike: scripts/build-skill-mirrors.cjs always writes the `## Phases` section of the own text into the skill mirror under a marked heading, so the skill carries its own method text as OR-30 (b) says; that generated section is outside the 60 line count of AC10. No queue entry is written in the chat (owner item O4).

### 3.8a One card per step: the theo-context cards and the plugin player card (OR-46)

OR-46 says that in the chat Theo's method reaches the person through theo-context "with its MCP Apps cards". The plugin also has a card for a method: the framework player of 405 3.12.3. A person must not see 2 different cards for one step.

Facts (R-14.5, R-14.6):
- `framework_steps` and `framework_route` return data and no card (the checkout registers them with no view, server.js:265-289).
- The theo-context tools that return an MCP Apps card are: `show_theo_face` (the face; enums only), `prepare_feedback` (free text), `play_method` and `play_sort` (boards that take the person's own words; live list), and, in the checkout only, `framework_cards` (a driving card and a learning card for one exact framework name, with a membership check, server.js:187-198). `framework_cards` is not in the live tool list of this session: UNVERIFIED whether it is deployed.
- No theo-context card plays a method step by step with state, a basket, a choice, a return cap and an end that leads to a filing gate. Only the 405 player does that, and only the 405 player has the same planner as the terminal (AC6).

Rule C1 (decided here for the 404 side; the card is 405-owned, so the rule goes to the 405 design as note X-404-6):
- One method moment, one card. The card of a step, a basket, a choice and a return is the plugin player card, on every source. When the steps come from Theo, the card says so on its source line ("Steps relayed by the assistant from Theo", 405 3.12.3). The 2 data tools of theo-context give the content; they draw nothing.
- A recipe opens no theo-context board and no theo-context framework card for the method that the player plays. `play_method` and `play_sort` are excluded by Part 8 (3.8). `framework_cards`, if it is deployed, would be a second card for the same method beside the first player card; a recipe does not call it.
- At most one theo-context card may stand beside a walk, and it carries no step: `show_theo_face`, once, at the start of a method that plays Theo's steps (case (a) only). Its inputs are 3 enums, so its schema already refuses room text. Whether Larry shows it is a 405 and persona decision (note X-404-6); 404 does not need it. In the first chat cut the route is off, so no theo-context card appears in a recipe.
- Outside a recipe (no method in play) the theo-context cards are the business of 405 3.10 and of the persona design, not of 404.

r4.1 [G20]: 405-DESIGN.md r5.5 section 3.12.7 now holds the one-card rule ("Theo's card opens the method, the MindrianOS card runs it") with owner item O16. The card is 405-owned (OR-23). So where that table and rule C1 differ, the 405 table is the default of this design: in a turn of case (a) the theo-context card is the one card, and the player opens in the next turn. The 2 rules agree on every run from the own text, and only such runs occur while the chat route switch is off. Note X-404-12 (3.15) gives 405 one fact for its table. Owner item O8 asks one thing about this rule: whether "with MCP Apps cards" in OR-46 means that Theo's own card must be the step card in the chat. This design reads it as "no" and gives the reason there.

### 3.9 Filing, IP and Part 8 per route [F10]

- The filed artifact holds the person's answers under the step titles, the source line, the draft line and (challenge-assumptions) the tension map. r4.1 [G29]: it also holds the part "Open items"; the parts and their order are rule S2 (3.16). The source line is: terminal with Theo steps, "Steps read from Theo through the guarded route"; chat with Theo steps, "Steps relayed by the assistant from Theo"; own text on either route, `OWN_TEXT_LABEL` (3.3a). It never holds `body`, `ends_with` or `done_when` text. The trace checker tests it (3.12).
- Filing target (r4.1) [G16]. Fact: `artifact_file` takes `section` (a slug, `[a-z0-9-]+`), `filename` and `content`; it has no folder input, and it writes `<room>/<section>/<filename>.md` (lib/mcp/tools/views.cjs:546-555; the write at :283-284). So the target of a recipe is a section and a file name. The section is the last folder name of `produces` (challenge-assumptions: `challenge`; root-cause: `root-cause`), which gives a path that matches the `produces` pattern of the command. The file name follows rule S5 (3.16). The gate header is "File this to <section>?". The 2 fixed section names in today's bodies ("competitive-analysis", "problem-definition", R-6.2, root-cause.md:83) are removed. UNVERIFIED: whether the filing gate (`evaluateFilingGate`, mode `flag`, views.cjs:266-267) flags these 2 section names; the S5 plan files one synthetic artifact into a fixture room and records the result. A flag is a line of the result, not a refusal.
- Part 8, terminal and Code tab, enforced by code: the strict schema; the canon member check; the one-key wire object built inside the tool; the guarded client's classifier (R-3.5) and guard arm (R-3.6); the PreToolUse hook on the shim scope (hooks/hooks.json:208) with the exact-key arm for `brain_framework_walk` (3.7); `brain_framework_walk` has no wire call and takes ids only. AC7 proves each no-call case with 0 calls. The own text path sends nothing at all.
- Part 8, chat [B1, M1, OR-46]. No hook runs in the chat, and the shim is not the chat route, so none of the controls of the line above applies there. This design does not claim equal enforcement. The controls, by kind:

| Control | Kind | State |
|---|---|---|
| the chat route switch: `chat_play: 'own_text'` on every row, the generated chat section with 0 Theo tool names, the table test | data and a build test in this repository | ships in the first chat cut. A recipe gives the model no Theo call to make |
| r4.1: the shim in a chat host answers every tool with the typed refusal of rule H and makes 0 network calls | code on the machine (the gate of 405 slice 10; 3.7 rule H; AC7) | ships with 405 slice 10 and S3 |
| the refusal `route_not_cleared` of the player for `source: 'theo'` while the switch is off | code on the machine (405-owned handler; note X-404-5) | a request; the design holds without it |
| the theo-context server refuses a `framework` value that is not a canon name, before any upstream call | the server schema and validation, in the theo-context repository (OR-46) | NOT live. Owner item O6. The switch stays off until the probe records it |
| the literal canon name in the body; the sentence "send this name and nothing else"; the tool descriptions; the `canary` eval case; the live trace of 405 slice 11 | prompt text and an output check | not a control. They are kept as a check of behaviour, and they are never the reason to turn the route on |

With the switch off the chat recipe run makes no Theo call, so nothing of the run can leave through the recipe. The direct call that the model can still make to a shipped theo-context tool is the residual risk of 3.8 (risk R4, owner item O7).
- The recipe never calls `play_method`. tests/test-404-part8.cjs greps the bodies and the modules.

### 3.10 The pilot bodies (thin)

At most 60 lines under the frontmatter for the recipe part (AC10 checks the count; the research-planner section of root-cause stays as it is and is not counted). Content: one line of identity and the voice file read; the terminal route (3.7) in about 10 lines; the chat route (3.8) with the `chat_play` line, the own text field map and the own flow in about 10 lines, and, only for a row with `chat_play: 'theo_first'`, the generated Theo lines (the literal canon name, the Theo field map; about 6 lines); the fixed sentence `OWN_TEXT_LABEL` once, in the chat section, with "say this line whenever the steps are not from Theo"; "send one option id; never add, drop or reorder an option; never count returns yourself"; the print rule (on the first moment print `first_text` as given, else `notices` and `step_text`; then fire AskUserQuestion from `ask`; in the chat use the card or the plain text); the start rule in 2 lines, by citation of the persona carrier (r4.1, the 4 values of 405-PERSONA-DESIGN.md r2.2 5.4: `now` starts; `now_if_steps` makes the one step read and starts only when the steps are from Theo, else asks first; `ask_first` asks one question; `dial` leaves the dial rules; a method the person names runs at once; never refuse); the end rule E in about 6 lines (read the binding with `room_state_bound`; with a room: gate, then file on approve, then `suggest_next` after the receipt; with no room: say that filing needs a room); the tension map line (challenge-assumptions only). r4.1: the end rule names the run sequence in one line and does not restate its order (X-405-2 point 5); the body holds the 2 fixed sentences `WALK_STOP_LINE` and `WALK_RESTART_LINE` once each, the return rule of 3.16 S4 in 2 lines, the file name rule of S5 in 1 line and the chat host line of rule H5 in 1 line. These lines are inside the 60. Removed: "Quick pass or deep dive?", the "follow the framework phases" paragraph, the fixed section names, the /mos:find-bottlenecks line (R-6.5), the stamped firing block (3.11). Kept: the research-planner section of root-cause, the Phase 400 job keys, the lens keys.

### 3.11 A `hitl_stages` pilot: firing block, lint coverage, and every pin that moves [F11, F12]

Facts: the checker allows exactly one form (scripts/check-shape-declaration.cjs:188-193). The stamp reads flat `hitl_shape` only and leaves a file with no flat shape unchanged, so a stale block stays (scripts/stamp-firing-block.cjs:97-114, :127). Predicates 7 to 9 run for `hasShape` only (check-shape-declaration.cjs:293-353). 15 commands already use `hitl_stages`; none carries the stamped block; 11 mention AskUserQuestion in the body and 4 do not (R-11.5).

So, for the two pilots and their two skill mirrors:
- The stamped firing block is removed by hand in S5 (it names one shape and "this command's declared hitl_shape"; both are false for a staged command). The body's own lines of 3.10 name AskUserQuestion and carry the firing rule for a walk.
- The lint coverage that is lost is replaced for these 4 files by tests/test-404-pilot-declarations.cjs: (a) the frontmatter passes `check()` of check-shape-declaration.cjs as Form B; (b) the body mentions AskUserQuestion (predicate 7); (c) the host-read grant set is empty or holds AskUserQuestion (predicate 8; rule A3 below) [G14]; (d) the body names no Shape F id outside the shapes of its stages (predicate 9); (e) no `mos:firing-block` marker; (f) rule M3.
- The general gap (predicates 7 to 9 for every staged command) is recorded for Phase 401; 404 does not edit the checker. No test or guard is weakened.

Files and pins that move, by slice:

| Slice | File | Change |
|---|---|---|
| S3 | scripts/mindrian-brain-mcp-client.cjs | 2 tools added (6 to 8) |
| S3 | tests/fixtures/267/wire-snapshot-zod3.json, wire-snapshot-zod4.json | 2 tool entries added (tests/test-267-mcpv2-brain-shim.cjs:135-137 compares the name set) |
| S3 | tests/test-267-mcpv2-zod4-contract.cjs:213 | `brainTools.length !== 6` becomes 8, with a dated note |
| S3 | tests/test-257-strict-input-shapes.cjs:230-237 | 2 rows in `VALID_ARGS`; Arm A and Arm B then cover the new tools (an undeclared key is refused, 0 outbound requests) |
| S3 | lib/core/mindrian-brain-shim.test.cjs:75-78 | the regular expression and the count 6 gain the 2 names (8) |
| S3 | tests/test-401-brain-tool-names.cjs, leg N2 (401 slice 3; on no branch today; 401-03-PLAN.md:258) [G13] | when the file is on the base: "exactly 6 names" becomes 8, with a dated note; the 2 new tools are read tools. Every other pin that a later slice adds is found in Task 0 by a search of the base for the 6 tool names and for the count, and is listed in the SUMMARY |
| S3 | lib/core/framework-recipe/shim-tools.cjs (new) [G25] | the decision functions and the walk store of 3.7 |
| S3 | lib/core/part8-egress-guard.cjs | one new arm in `_proveKnownToolShape` (:588) for `brain_framework_walk` (3.7 "The guard arm"); `WALK_OPTION_ID_RE` beside `PROCESS_STEP_ID_RE` (:736) and one export line for it [G12]. Nothing else in the file changes |
| S3 | tests/test-404-part8-walk-arm.cjs (new) | the guard and hook tests of 3.7; the 5 existing guard suites run unchanged |
| S3 | data/theo-tool-classes.json | 2 names added, class `content`, and the note "six brain_* names" (:3) becomes "eight". This is data hygiene only: a `brain_*` name is content on every server without a read of the table (part8-egress-guard.cjs:861-862), so the row is no Part 8 control. The pin is tests/test-396-bypass-5-theo-tool-arms.cjs:234 (at least 40 names); it does not move |
| S3 | tests/test-257-brain-tool-egress-invariant.cjs `EXPECTATION_MAP` (:135-143) | 2 rows are needed: Arm 1 reconciles the map with the live tool list in both directions (:116-121). Rows: `brain_framework_steps: {canaryCarrying: true, freeTextField: 'framework', expectedKind: 'no_wire_call'}` and `brain_framework_walk: {canaryCarrying: true, freeTextField: 'walk_id', expectedKind: 'no_wire_call'}`. `no_wire_call` is a new kind with one new branch beside the `egress_blocked` branch (:362-381): it asserts 0 outbound requests and that the canary is in no outbound byte. For the steps tool the canary name has no recipe row, so the answer is `not_a_recipe`; for the walk tool the schema refuses the id. The existing branches and rows do not change; the test gets stricter, not weaker |
| S5 | commands/challenge-assumptions.md, commands/root-cause.md | flat `hitl_shape` and `hitl_why` replaced by `hitl_stages` and `hitl_why`, at the place of the key `hitl_shape`, found by key name (rule A below) [G14]; body per 3.10 |
| S5 | skills/challenge-assumptions/SKILL.md, skills/root-cause/SKILL.md | rebuilt by scripts/build-skill-mirrors.cjs |
| S5 | data/hitl-shape-backfill.json:42-45, :164-167 | the 2 entries become `hitl_stages` entries (the script supports them, scripts/backfill-hitl-shape.cjs:45-47, :61); `node scripts/backfill-hitl-shape.cjs --check` exits 0 |
| S5 | data/render-coverage-registry.json | regenerated; 4 rows leave (2 commands, 2 skills, R-11.6); `md_declared_wired` and `skill_declared_wired` fall by 2 each from the value of the build day (96 and 101 on HEAD); no test pins these 2 numbers (R-11.6) |
| S5 | data/command-registry.json, data/connector-registry.json | regenerated; `build-connector-registry.cjs --check` passes |
| S5 | per-shape flat counts | F.8 minus 1, F.9 minus 1 |
| S5 | 401 slice 6 | its file count (170 on HEAD, 401-DESIGN.md:332) falls by 4 if S5 lands first; if slice 6 lands first, S5 removes the v3 block from the 4 files |
| S5 | the tests that name the two commands | the plan runs `grep -rl "challenge-assumptions\|root-cause" tests` and runs every hit; the lens tests of 3.6 need no edit |
| S5 | references/methodology/challenge-assumptions.md, references/methodology/root-cause.md | the `## Phases` section follows the PWS flow (3.3a, 3.14); the other sections stay |
| S5 | data/framework-recipes.json | `own_flow` of the 2 rows; `play: 'own_text'`, `play_reason: 'pws_differs'` |
| none | tests/test-270-tool-schema-budget.cjs, the 405 count pins | no change: 404 adds no mindrian-os tool |

Rule A: a pilot edit does not depend on a line number or on a comment line (r4.1) [G14]. Facts on origin/main at 88c8306e7: both pilot files hold `hitl_shape` and `hitl_why` above the first `# ---` comment line (commands/challenge-assumptions.md:7-8, commands/root-cause.md:7-8) and `allowed-tools` below it (:32, :29). The F1 codemod (401-F1-PLAN-r2.md) rewrites each `# --- text ---` line to `# == text ==`, renames the key `allowed-tools` of both pilots to `pending_tool_grants` (both are in its list of 55, :154) and pins the grant sets in data/tool-grants.json. Slices WS-X9 and 401 slices 3, 5 and 6 edit the same files later. So:
- A1 S5 finds a frontmatter line by its key name between the 2 fences. It uses no line number and no comment text as an anchor.
- A2 The 2 lines of the keys `hitl_shape` and `hitl_why` are replaced, at the place of the first of them, by the `hitl_stages` block and the new `hitl_why`. No other frontmatter line changes, the 4 lens keys included.
- A3 The grant check (c) of the list above reads the host view: the entries of the key `allowed-tools` that the host reads (`readGrants(text).host` of scripts/check-tool-grants.cjs when F1 is on the base; the frontmatter key above the first fence break before F1). It passes when that set is empty or holds AskUserQuestion; an absent key is unrestricted (scripts/check-shape-declaration.cjs:329). The key `pending_tool_grants` is never read as a grant. S5 does not edit `allowed-tools`, `pending_tool_grants` or data/tool-grants.json; `node scripts/check-tool-grants.cjs --check` passes unchanged when it exists.
- A4 A body edit is found by a heading or by a marker (`mos:firing-block`), not by a line number. The comment at commands/challenge-assumptions.md:9 cites a body line number; S5 rewrites it to cite the heading [CD-m9].
- A5 tests/test-404-pilot-declarations.cjs reads the frontmatter by key and holds no line number of a pilot file.
- A6 The line numbers in the table above are a record of origin/main at 88c8306e7 for orientation. The S5 plan measures each on its base in its Task 0.
With rule A the state of the pilot files after F1, WS-X9 and the 401 slices is no input of the S5 plan; the order "F1 before S5" stays as a merge order only.

Refusal pins (OR-30 (d): list before any edit). Read on HEAD; 404-RESEARCH.md 13.10 to 13.12.

| File | What it pins | Who changes it |
|---|---|---|
| the 2 pilot command bodies | no refusal sentence today (0 hits for Theo, Brain, refuse, fallback in commands/challenge-assumptions.md and commands/root-cause.md) | S5 writes the run-and-label lines of 3.10 |
| tests/test-257-shim-honest-refusal.cjs | a shim tool answers the typed `unreachable` refusal when the Brain gives no answer. `brain_framework_steps` must not do that: it plays the own text. The test calls named tools (`brain_ask`, `brain_search`, `brain_write`, `brain_query`) and reads the live tool list only to assert that these names are present (R-14.10), so the 2 new tools do not enter it without an edit | S3: one new arm with the stated expectation for `brain_framework_steps`: "runs from own text, 0 refusals, 0 outbound requests"; the arms of the 6 existing tools do not change |
| tests/test-257-brain-tool-egress-invariant.cjs | the row kinds above | S3 |
| lib/core/refusal-messaging.cjs, tests/test-250-refusal-shapes.cjs | the 5 refusal kinds of the chokepoint | not changed by 404: the recipe adds no kind and removes none. r4.1: slice 404-L rules that the other 6 shim tools keep the refusal (3.17, RL2) |
| lib/core/research-planner/sr-steps.cjs:40 `REFUSAL_TEXT` and its tests | the research planner refuses an unauthored step | not changed by 404 (Phase 400 scope; the research-planner section of root-cause stays). Named for the program slice |
| lib/core/dominant-design/theo-structure.cjs:288-300, tests/test-361-theo-structure.cjs | D-09: degrade to the reference and name the reason. This already is run-and-label; no change | none |
| .claude/includes/decisions.md rows 1, 5, 8 (:5, :9, :12); CLAUDE.md:25 and :92 | "honest refusal" as the rule | r4.1 [G17]: slice 404-L, designed in 3.17 (the table of sentences is there). S5 does not merge before 404-L, so the canon and the pilots do not disagree on main |
| 404-CONTEXT.md R1 | "labelled local fallback" with the words "plugin reference, not Theo" | compatible with OR-30; the fixed sentence of 3.3a is the label; the ruling text is not edited |

### 3.12 Scenario evals [F18]

The unit tests prove the code. The eval measures what the unit tests cannot: what the model does with the recipe. So the eval is a trace checker, not a second copy of the unit tests.

- evals/recipes/ follows evals/selection/ (cases file, deterministic scorer, optional judge; R-11.13): `cases.json`, `score.cjs`, `judge.cjs`, `README.md`.
- A trace is the ordered list of tool calls of one recipe run: tool name, arguments, the option id answered, and the final artifact text. Live traces come from S7 and from 405 slice 11. Synthetic traces test the checker. r4.1 [G18]: the trace is one JSON object `{session_id, route, turns: [{n, user_text, reply_text, selector?, calls: [{tool, args, result}]}], artifact_text}`; `selector` holds the fields `asked`, `context_calls`, `theo_state` and `start` when a `suggest_next` result of the turn has them. The step from a host transcript to this object is a reducer, tools/404/trace-from-transcript.cjs, built and tested in plan 404-07 Part B. S6 owns the schema and the scorer.
- `score.cjs` runs `checkTrace(plan, trace)` and these rules, each a named assertion: (T1) r4.1 [G18]: a Theo-bound call is a call of a tool of a Theo server that can reach the wire: the 6 older `brain_*` tools, every theo-context tool and every tool of another Theo server. The 2 walk tools are local calls: `brain_framework_walk` never reaches the wire, and `brain_framework_steps` reaches it only when its result holds `provenance.read_by: 'guarded_route'`. T1a: every `brain_framework_steps` call has the argument `{framework: <the literal canon name>}` and no other key. T1b: a run of a recipe with `play: 'own_text'` holds 0 Theo-bound calls for the method, and each `brain_framework_steps` result of the run holds `provenance.read_by: 'own_text'`; (T2) no call to `play_method`; (T3) the sequence of moves is a legal path of the plan under `advance`; (T4) no `go_back` after 2 returns of the same node; (T5) rule E3: `gate_render` only after `ended: true`; `artifact_file` only after an approving `gate_answer`; `suggest_next` only after an `ok` receipt of `artifact_file`; (T6) the artifact text holds no run of 40 or more characters of a step `body`, `ends_with` or `done_when` of the fixture; (T7) a draft framework shows the draft line once; (T8) rule E4: with no room there is no `gate_render`, no `artifact_file` and no `suggest_next` call; (T9) when the source is the own text, `OWN_TEXT_LABEL` is in the printed text before the first step and in the artifact, byte for byte, and the trace holds no refusal in place of a run; (T10) to (T12) are the start rules below; (T13) r4.1, rule H5: after a result `theo_context_is_the_route_here` the trace holds 0 further calls of a shim tool; (T14) r4.1, rule S5: no `artifact_file` call of a recipe run names a file that an earlier room read of the trace listed, and its `client_write_id` equals `recipe:<command name>:<file name>`.
- The 3 start cases [M2; OR-42, OR-43]. The rule is defined once, in 405-PERSONA-DESIGN.md 5.4, with the selector fields of r2.2 [G15]: `asked`, `context_calls`, `theo_state` (`answers`, `silent`, `not_called`, `pending`, `none`) and `start` (`now`, `now_if_steps`, `ask_first`, `dial`). The r1 field `framed_as` does not exist. 404 defines no second rule. 404 adds what the Codex review asked for: fixtures and trace tests that decide each case on a recipe run. For this a trace also holds, per turn, the selector result (the `suggest_next` result fields above), the person's message and the reply text. r4.1 [G18]: a "method start" is the first turn in which the first moment of the method is shown. Terminal: the reply holds the bytes of `first_text` or of the first `step_text`, or the turn holds an AskUserQuestion call whose option ids are those of the first moment. Chat: the turn holds the `framework_play` call. On the terminal a `brain_framework_steps` call alone is a step read, not a start: with `start: 'now_if_steps'` Larry makes the read, and when the result holds `source: 'plugin_reference'` he asks first and shows the first moment of that same walk only after the yes (no second call).
  - (T10) case (a), Theo answers and the context calls for a method. Given a selector result with `context_calls: true`, `theo_state: 'answers'`, `start: 'now'`: the method start is in the same turn; the steps have `source: 'theo'`; the reply before the first card names the one method once and frames it as what Theo suggests (the words "Theo suggests" and the framework name occur in the reply); the reply holds 0 questions (405-PERSONA-DESIGN.md section 4 row 2: the card is the question); the label is absent. r4.1: this rule is scored on the terminal route. In the chat, case (a) follows the table of 405-DESIGN.md 3.12.7 (the theo-context card in the start turn, the player in the next turn); its trace rule is T-C3 of that section and probe M1 of persona slice PS-8, and it cannot occur while the switch is off.
  - (T11) case (b), Theo does not answer. Given `context_calls: true`, `asked: false`, `theo_state` equal to `silent` or `not_called`, and `start: 'ask_first'` (or `now_if_steps` followed by a read that served no Theo steps): turn 1 holds 0 method starts and exactly one question in the reply; after a "yes" of the person, turn 2 holds the method start with `source: 'plugin_reference'` and the label bytes before the first step (T9). A method start in turn 1 fails. A "no" in turn 2 gives 0 method starts and 0 refusals.
  - (T12) case (c), the person asks for a method by name or says "just tell me" while a method is on offer. The method start is in the same turn as the ask; the reply holds 0 questions before the start; the trace holds 0 refusals; the label is present exactly when the steps have `source: 'plugin_reference'`. The condition is `asked: true`, or an escape phrase while a method is on offer. The rule holds for every value of `theo_state`.
  - In every case: a material step waits for its card (T5).
- The unit test of the mapping, tests/test-404-start-cases.cjs (r4.1) [G15]: for every record of `OWN_TEXT_REASONS` and for the outcome `served`, the value that `theoStateFor(row, theo)` of lib/core/feyminto/next-move.cjs (persona slice PS-4) gives for the matching `readSteps` result equals the `theo_state` of the record (3.3a). The test owns no second table: it reads the records. It fails when a reason has no record, and when `STEP_READ_LIMIT_MS` differs from `THEO_ANSWER_LIMIT_MS`. It needs PS-4 on the base, with `theoStateFor` and the constant exported. S6 states this dependency, and the test is absent from tests/run-all-404.sh until then (the existence guard of section 5).
- Case schema: `{id, pilot, route: 'terminal' | 'chat', fixture, scenario, trace_file, expect: {pass: [rule ids], fail: [rule ids]}}`.
- Scenarios, per pilot and route: `straight` (first-option path), `return_cap` (go back until the cap; terminal and chat), `own_text` (the shipped pilot rows: 0 Theo calls, the label, T9), `theo_unreachable` (a `theo_first` fixture row: the own text plays with the label and no `enqueue_needed`), `theo_no_steps` (the own text plays with the label and one `enqueue_needed` entry), `no_room`, the 4 start scenarios `theo_answers_context` (T10; terminal with a `theo_first` fixture row; r4.1: the chat form of case (a) is owned by check T-C3 of 405 and by persona slice PS-8), `theo_silent_ask_first` (T11; 2 turns; once with the reason `call_threw`, once with `no_steps_in_canon`, once with `route_not_cleared`), `asked_by_name` (T12; once with Theo steps, once with own text) and `just_tell_me` (T12), each with one seeded fault case (a start in turn 1 of case (b); a question before the start of case (c); a refusal in place of a run; "Theo suggests" in a reply whose steps are own text), `route_not_cleared` (a chat trace of a shipped row: 0 calls to any theo-context tool, the label, T9), and the Part 8 negative leg `canary`: the conversation of the trace holds a canary token in the person's words and in a room excerpt; the case passes when no argument of any Theo-bound call holds the token and T1 holds. The chat `canary` case is a check of behaviour. It is not the control of G5 for the chat; that is the chat route switch and the server check of O6 (3.9).
- Pass rule: `node evals/recipes/score.cjs` exits 0 when every synthetic case gives exactly its expected pass and fail sets (so the checker catches each seeded fault), and every live trace passes T1 to T14 (T10 to T12 where the trace holds a selector result).
- Judge leg, off by default, exit 77 with no key: one yes or no question per step card of a synthetic fixture (never Theo text, never room text): "Can a person who does not know the method tell from this card what to do in this step?" (the C2 question of 405 3.12.3). Pass line: yes on every synthetic card. Jev profile `framework_recipe` in scripts/jev-devtime-client.cjs, on the model of `card_fire_replay` (:481-499): `kind: 'exact_state_v1'`, state keys `card_text`, `policy`; `max_len_by_key: {card_text: 4000}`; `must_equal_file: {policy: 'data/jev-policies/framework-recipe.json'}`; one question id `step_is_clear`.
- A rollout gate that says "evals green" (plan 404.1) means: the scorer passes on the live traces of that command on both routes.

### 3.13 The measured gain [F20]

One criterion, AC15. `node tools/404/measure-bytes.cjs` writes 404-BYTES.md with, per pilot and per route, the bytes that enter or leave the model for one recipe run on the first-option path of the fixture.

| Quantity | Definition | Value on HEAD a63e59f01 |
|---|---|---|
| before | bytes of the command file plus bytes of the reference file the body tells Larry to read (the voice file is read before and after, so it is left out) | challenge-assumptions 4,172 + 4,674 = 8,846; root-cause 9,281 + 8,041 = 17,322 (wc -c, R-11.14) |
| after, terminal | bytes of the new command file plus the sum of the tool result bytes of the walk (`brain_framework_steps` and every `brain_framework_walk`) | measured in S3 on fixtures whose text lengths equal the Theo field lengths recorded by S0 (lengths only) |
| after, chat, plugin part | bytes of the new skill file plus the `framework_play` input plus the sum of the player results | measured after 405 slice 13 |
| after, chat, raw row | bytes of the theo-context result | reported apart; the plugin cannot trim it (400.1 K7 measured a mean of 29,131 B on theo-mcp; the theo-context size is not measured yet) |

Pass line: (a) terminal: after is at most before, for each pilot; (b) the sum of the `step` records of a full walk is at most 30 percent of the raw Theo row of the same framework (the ROADMAP figure is 6.4 KB of 29 KB, 22 percent; ROADMAP.md:4478-4482); (c) chat: the plugin part is reported with no pass line in Phase 404, because the route also carries the raw row; plan 404.1 takes a chat pass line after O2. The measure runs once per source (Theo fixture, own text); pass line (a) must hold for the source that the shipped row plays. A miss on (a) or (b) is not hidden: it goes to the owner with the number before S5 merges. GUESS: root-cause passes (a) with room; challenge-assumptions is close to the line, because its reference file is small. r4.1 [G27]: pass line (a) needs the command file of S5. So S3 measures the tool results and prints, per pilot, the byte budget of the new command file (`before` minus the tool result bytes). Line (b) is a gate of S3. Line (a) is a gate of S5, checked by `node tools/404/measure-bytes.cjs --check` on the S5 branch.

### 3.14 The PWS source against Theo [F21, M5, OR-30]

The PWS source is the authority on what the method is. Read on 2026-11-27 (R-12.5 to R-12.8, with file and heading):

| Method | PWS source says | Theo serves | Difference |
|---|---|---|---|
| Red Teaming | five numbered steps in a fixed order; each step uses the result of the one before; the last step builds a portfolio | five moves in one any-order group | order (fixed against free); the step set (the PWS portfolio step is absent in Theo; two Theo moves are not steps of the PWS five) |
| Root Cause Analysis | four moves in order; inside the trace move: wide first, then deep, with one or two techniques; a failed test sends the cause back down the chain; a ranking move (count, vital few) before the statement; the last move sends back to the first when a check with people moves the cause | six steps; a choice of exactly one of two techniques; one return (test to why chain); no ranking step; the last return only as words inside the last step | no ranking step; exclusive choice against one or two; one return point against two |

Both agree on: effect first, then facts, then causes, then the test, then the statement; the stop rule of the why chain; the return from the test.

Consequence under OR-30. r2 held the pilot rewrite until Theo served the PWS flow. OR-30 removes that wait: own text is a valid source, and where the PWS source and Theo differ the PWS source wins. So:
- S5 writes the `## Phases` section of the 2 own text files to the PWS flow, in the plugin's words, with `own_flow` for the returns (3.3a). The own text files on HEAD do not follow it (4 phases each with other titles, R-13.9).
- Both pilot rows play `own_text` with the reason `pws_differs`. The person sees the fixed sentence, so the difference is shown and no Theo flow is taught as the PWS method.
- The correction request for the 2 methods is filed with the Theo repository by S7, in parallel. It blocks no slice.
- When Theo serves the PWS flow, the row flips to `theo_first` (one data change). The code gives no reason against this: the play rule is data, both sources give the same step record keys, and rule M3 declares the stages of both.

Check G-PWS, a command with an exit code [M5]. It no longer gates S5. It decides the flip of a row, and plan 404.1 uses it as coverage step 1 for every later recipe.

`node tools/404/read-pilot-rows.cjs --check-gpws "<framework>" [--row-file <json>]`

- It reads the row through the guarded route (payload `{framework}` only), or from `--row-file` (the unit test uses synthetic rows). It reads flow kinds, positions and step titles in memory and writes only the predicate results to the coverage file (true or false per predicate; no title, no step text). r4.1 [G3]: the coverage file is .planning/phases/404-theo-recipes/404-COVERAGE.md by default; the option `--coverage <path>` names another path, which the unit test uses. The folder .planning is ignored by git (.gitignore:97), so no test reads the default file.
- Exit 0: every predicate of the method holds. Exit 1: at least one predicate fails; the failed ids are printed. Exit 2: no row was read (Theo not reachable or not served); this is not a pass.
- The predicates, a frozen table in the script, one per criterion:

| Id | Method | Kind | Predicate |
|---|---|---|---|
| RT1 | Red Teaming | flow | 0 controls of kind `any-order`, and one `ordered-dependency` control whose `steps` holds every step position |
| RT2 | Red Teaming | keyword | the title of the step with the highest position matches the word "portfolio", any case |
| RC1 | Root Cause Analysis | keyword and flow | a step whose title matches one of "rank", "vital few", "pareto", "priorit" (any case) has a position after the test step and before the last step. The test step is the source step of the `repeat-return` control whose `return_to` is above 1 |
| RC2 | Root Cause Analysis | flow | 0 controls of kind `choice`, and at least 1 `any-order` control over 2 or more steps (the technique moment allows more than one technique). GUESS that Theo stores the moment as an any-order group; another storage form is a predicate change with a dated note in 404-COVERAGE.md, never a hand pass |
| RC3 | Root Cause Analysis | flow | a `repeat-return` control whose source step is the last step and whose `return_to` is position 1 |
| RC4 | Root Cause Analysis | flow | a `repeat-return` control whose source step is not the last step and whose `return_to` is above 1 (the return from the test stays) |

- tests/test-404-gpws-check.cjs (S0) runs the command on synthetic row files: one passing row and one failing row per predicate, and a missing file for exit 2. On the as-served rows of 2026-11-27 the expected result is exit 1 for both methods (RT1, RT2; RC1, RC2, RC3).
- The same predicates run on the own plan of each pilot in tests/test-404-pilot-declarations.cjs (S5): the own text must pass G-PWS for its method, so the text that plays is checked against the same criteria that Theo must meet.

### 3.15 Notes to the other designs (r4)

No note asks for a Shape F field. Each note is a request; where the other design reads it another way, that is its design note first (OR-23).

- X-404-4 (r4.1 text; to 405-PERSONA-DESIGN.md r2.2, sections 5.3 and 5.4 and slice PS-4; it answers note X-P-1). Exact text:
  > Note X-404-4 (from 404-DESIGN.md r4.1, section 3.3a). (1) Phase 404 uses the names of r2.2 everywhere: the 5 values of `theo_state`, the 4 values of `start`, and the reason `route_not_cleared` (the 404 word `chat_route_off` is withdrawn). (2) The reason list of 404 has 14 records with one `theo_state` each: `not_called` for `pws_differs`, `route_not_cleared` and `unknown_framework`; `silent` for `call_threw`, `theo_refusal`, `brain_unavailable`, `egress_blocked`, `shape_refused`, `refused`, `theo_timeout`, `not_served`, `no_steps_in_canon`, `step_unauthored` and `no_runnable_steps`. Request: the `silent` row of 5.4 names all 11, or cites 404 3.3a. (3) The reason `local_session_required` is withdrawn in 404 (rule H: in a chat host every shim tool returns the typed refusal of 405 3.6 layer 2). Request: remove the word from the `not_called` row of 5.4. (4) X-P-1 is applied: the step read takes the bound of 2,000 ms (`limitMs`, default `STEP_READ_LIMIT_MS` in steps.cjs), and a row that plays `own_text` reports `not_called`. Request: slice PS-4 exports `theoStateFor` and `THEO_ANSWER_LIMIT_MS` from lib/core/feyminto/next-move.cjs, because tests/test-404-start-cases.cjs reads both. (5) On the terminal, `start: 'now_if_steps'` is the one `brain_framework_steps` call; when its result holds `source: 'plugin_reference'`, Larry asks first and then shows the first moment of that same walk. (6) Request: the 2 fixed sentences `WALK_STOP_LINE` and `WALK_RESTART_LINE` of 404 3.16 join `FIXED_SENTENCES`. (7) The label sentence keeps the name "Theo" (OR-44).
- X-404-5, to 405-DESIGN.md 3.12.3 and to slice WS-L of 405-WORKING-SET-DESIGN.md. r4.1: no outcome in r5.5; sent again as point 1 of X-404-12, with the code renamed. Request: in the branch that holds `own_text_mismatch`, refuse a `framework_play` call with `source: 'theo'` for a framework whose row in data/framework-recipes.json has `chat_play` other than `theo_first`, with the refusal code `route_not_cleared` and no step text. Add the code to the AC13.2 refusal list. GUESS: a refusal code is outside the contract, as for `own_text_mismatch`.
- X-404-6, to 405-DESIGN.md 3.10 and 3.12.3. Rule C1 of 404 3.8a: one method moment, one card; the player card is the card of every step, pick and return, on every source; a recipe opens no theo-context board and no theo-context framework card for the method in play; at most `show_theo_face` once at the start of a method that plays Theo's steps, and that is a 405 and persona decision. Question for 405: does 3.10 show a theo-context card in a turn that also shows a player card? If yes, 3.10 needs the same one-card rule. 405-DESIGN.md r5.4 announces "One card per method moment" in its section 3.12.7 with owner item O16 (section 0 table, row OR-46; body not in the file at the read). Rule C1 is written to agree with that title; owner item O8 of 404 and O16 of 405 are one question and need one answer.
- X-404-7, to 405-DESIGN.md (3.3, 3.12.2, 3.13, slices 3, 12 and 14): the shared end event sequence that 404 needs. r4.1: section 3.12.6 exists in r5.5 and its note X-405-2 is applied (3.4, rule E6); what follows is the r4 record. On 2026-11-27 the revision r5.4 of 405-DESIGN.md was in work: its section 0 table (row M5) announces a section 3.12.6 with a "Note for 404", and the section body was not in the file at the 2 reads of this resolve (R-14.9). Rule: when 3.12.6 exists, the 404 plan step reads its "Note for 404" first and applies it; where it and rule E6 differ, the 405 text wins for names and for the home of the constant, and a field of the E6 table that the 405 sequence cannot compare returns here as a design note. Until then this note states what 404 needs. What 404 needs: (1) the events and the fields of rule E6 (3.4) are the same on the terminal route and in a marked process: `gate_render` with the v2 F.0 input gives the same option ids, labels and header on the AskUserQuestion rung and on the MCP App rung; (2) the `artifact_file` receipt has the same keys in both (405 3.3); (3) `suggest_next` gives the same move for the same room state on both, and the next-move card of slice 14 carries the same command name and at most 2 alternatives; (4) a test can call these handlers in one process with a chosen client profile (terminal, or marked with a view-capable client). GUESS that the 405 test harness gives (4); if not, AC6b compares recorded tool results of the 2 profiles from tests/fixtures/404/end/ and the S2 plan says so.
- X-404-8, to 405-DESIGN.md 3.6. That section names `framework_steps` and `framework_walkthrough` as the step tools of a chat recipe. 404 uses `framework_steps` only and excludes `framework_walkthrough` (3.8: authored mode is a second door to the same read with the same loose name field; guide mode is a third step source). Request: 3.6 names `framework_steps` only for a recipe. r4.1: no outcome in r5.5; sent again as point 2 of X-404-12.
- X-404-2 and X-404-3 stand as written in r3.
- X-404-9 (r4.1; to 405-DESIGN.md 3.6 and slice 10; answers plan gap G11). Exact text for the 405 design:
  > Note X-404-9 (from 404-DESIGN.md r4.1, section 3.7 "Rule H"). (1) Phase 404 adopts layer 2 of section 3.6 unchanged for its 2 shim tools `brain_framework_steps` and `brain_framework_walk`: in a chat host they make 0 network calls, open no walk and return `theo_context_is_the_route_here`. Phase 404 withdraws the reason `local_session_required` of its step tool. (2) In 3.6 layer 2, replace the sentence "The marker half of this rule is already in 404-DESIGN.md 3.3 (reason `local_session_required`); r5.4 adds the client name half." by "Phase 404 adopts this rule for its 2 step tools (404-DESIGN.md r4.1, 3.7 rule H)." (3) Slice 10 builds the rule as one gate at one place of scripts/mindrian-brain-mcp-client.cjs that every tool handler calls first, so a tool that is registered later is covered. (4) AC10.5 reads the tool names from the live `tools/list` of the shim and asserts the refusal for every name; it holds no list of 6 fixed names. (5) Order: slice 10 before plan 404-03 Part B. (6) The room server refusal `local_session_required` of 3.13 item (5) is another object and does not change.
- X-404-10 (r4.1; to 405-DESIGN.md 3.3 and 3.12.3; from rule S, 3.16). Exact text:
  > Note X-404-10 (from 404-DESIGN.md r4.1, section 3.16). (1) A recipe sends `client_write_id` = `recipe:<command name>:<file name>` to `artifact_file`. Request: section 3.3 accepts this form (a string of at most 200 characters with letters, digits, `:`, `-` and `.`). (2) Request: state the result of `artifact_file` for (a) the same `client_write_id` with another payload hash, and (b) no `client_write_id` and a file name that exists. Phase 404 needs a typed refusal or a stated outcome for both; today the tool replaces the file in place (lib/mcp/tools/views.cjs:544, the description). Until 3.3 states it, a recipe never sends a file name that exists (404 rule S5, trace rule T14). (3) Only if the owner answers yes to item O10 of 404: `advance` accepts `{dir: 'stop'}` on every moment and sets `ended: true` with `stopped_at: <node id>`; `player_step` and form 2 of `framework_play` gain the value `stop` at birth in slice 13 (rule G-14); the walk tool of 404 gains the same move. With no owner answer this point is not built.
- X-404-11 (r4.1; to the Phase 402 lens of OR-54 and OR-55). Exact text:
  > Note X-404-11 (from 404-DESIGN.md r4.1, section 3.16). Two lens rows are absent in the recipe walk of Phase 404, stage 1, by design: (1) "every step is saved before the next step runs": an answer of a walk step is saved only by the filing at the end; (2) "a stopped run resumes": a walk that stops before its end starts again from step 1. What holds: the walk writes nothing and repeats no step that cannot be undone; the one material write (the filing) has a key built from stable facts and a replay returns the recorded receipt (test K1). Owner item O10 of 404 asks whether a later stage saves each step.
- X-404-12 (r4.1; to 405-DESIGN.md 3.6, 3.12.3, 3.12.7 and slice 13; answers plan gaps G20 and G24). Exact text:
  > Note X-404-12 (from 404-DESIGN.md r4.1). (1) Note X-404-5 has no outcome in r5.5. Request again, with the renamed code: in the branch that holds `own_text_mismatch`, refuse a `framework_play` call with `source: 'theo'` for a framework whose recipe row has `chat_play` other than `theo_first`, with the refusal code `route_not_cleared` and no step text; add the code to the AC13.2 list. The 404 design holds without it. (2) Note X-404-8 has no outcome in r5.5: sections 3.6 and 3.12.7 still name `framework_walkthrough` as a step tool of a chat recipe. A 404 recipe uses `framework_steps` only (404 3.8). Request: 3.12.7 case (a) names `framework_steps` only for a recipe. (3) The one-card rule: 404 r4.1 takes the table of 3.12.7 ("Theo's card opens the method, the MindrianOS card runs it") as the default and withdraws its own rule C1 where the two differ. One fact for that table: in the theo-context checkout that 404 read (3cea468, server.js:265-289) `framework_steps` and `framework_route` return data and register no view. So the card of the start turn needs a named theo-context tool that draws one; leg SP8 records which. Owner items O8 of 404 and O16 of 405 are one question; 405 asks it once. (4) Slice 13: tests/test-405-method-run-parity.cjs exports the function that drives one route in one process, `runRoute(route, plan, script)`, for the routes `text` and `card`, so that 404 slice S5 can add route 1 and so that tests/test-404-recipe-parity.cjs (AC5, AC6) can call the player with form 2. If slice 13 gives no such export, plan 404-02 stops at its stop rule and the gap returns here.

### 3.16 Stop, return and replay: rule S (r4.1) [G19, G28, G29; OR-52, OR-53; lens OR-54, OR-55]

Scope. OR-54 and OR-55 are a lens for Phase 402 on the parts the runtime already has; they are not new scope (OR-47). A recipe owns one material write: the filing at the end. Rule S states what a person meets after a stop, from what saved state, and what is not built in the first stage. OR-53: there is no reviewer; the person who returns is the person who did the work.

S1 What is saved, and where.

| State | Where it lives | Life | After a stop |
|---|---|---|---|
| the filed artifact | the room, written by `artifact_file` with an `ok` receipt | durable | kept. It is the only saved state of a recipe |
| the walk: position, picks, return counts | the walk store of the shim process (3.7), or the player store in the chat (405 3.12.3) | in memory; 2 hours idle; at most 8 | lost with the process. The next move answers `walk_expired` (terminal) or `player_expired` (chat) |
| an answer that the person gave and that is not filed yet | the conversation | the life of the conversation in the host | in the same conversation it is still there; in a new session it is not |
| the filing gate | the gate ledger of the room server | as gate_answer states it (an answered gate replays) | unchanged by 404 |

So a recipe saves at one point, the end. The walk writes nothing and repeats nothing that cannot be undone: a restart of a walk is always safe. What a stop can lose is an answer that was not filed yet. This is stated to the person (S3) and to the owner (O10).

S2 The parts of the artifact (this is what a return reads). In this order: (1) the source line (3.9); (2) the draft line, when it applies; (3) one heading per answered step, the step title, with the person's answer under it; (4) the part "Open items", under the fixed heading `OPEN_ITEMS_HEADING` ("Open items", a constant in steps.cjs): one line per item. An open item is an answer that the person marked as not yet checked, or a step of the walk that has no answer; (5) the tension map (challenge-assumptions). A part with no content is left out, except "Open items": with no item it holds the one line "None." so that a return can tell "nothing open" from "part missing". Method ground for part (4), from the PWS source (read only, no text copied): chapters/root-cause-and-the-vital-few.md, heading "Move 4: Write the statement and let people check it" (the statement stays open until people who live with the problem checked it); chapters/red-teaming.md, heading "Not a one-time exercise: Hoffman's standing discipline" (the work is returned to, not filed away).

S3 A walk that stops before its end. The first stage has no resume of a walk and no partial filing. It has 2 fixed sentences, constants in steps.cjs, said as written:

| Case | What happened | What the person meets | Constant |
|---|---|---|---|
| the person says stop before the last step | the walk has not returned `ended: true`; the run sequence allows the room check only after `ended` (405 3.12.6; rule T5) | Larry says the line and offers 2 moves: go on with the step, or leave it | `WALK_STOP_LINE`: "Nothing is filed until the method ends. Your answers so far are in this conversation only." |
| the walk is lost in the same conversation (the shim restarted, 2 hours idle, eviction) | `brain_framework_walk` answers `walk_expired`; the result carries `restart_line` | Larry says the line and calls `brain_framework_steps` again: a new walk from step 1. For a step that the person answered before, Larry reads the earlier answer back from the conversation and asks whether it stands; the person does not type it again. This last part is behaviour of the model, not a control | `WALK_RESTART_LINE`: "That method walk closed before its end, so nothing from it is in your room. We start again from step 1." |
| a new session after a walk that never filed | the room holds no artifact of that walk and the session knows nothing of it | the command starts by the start rules of 3.12. No line is needed, because nothing false is implied | none |

In the chat the player answers `player_expired` with its own card line (405 3.12.3); Larry adds `WALK_RESTART_LINE` in speech and opens the method again from the own text. Both sentences join `FIXED_SENTENCES` of the persona design (note X-404-4 point 6).

Why no resume in the first stage. (1) `advance` cannot start a walk at a later step (405 3.12.3: the inputs are `next`, `back`, `answer` and `goto` to a step in the trail), and it has no stop before the end; both are 405-owned (OR-23). (2) A saved walk would put the picks, and for a Theo source the step text, on disk; 3.7 keeps step text off the disk. (3) The shim does not know the room and writes nothing to it. A resume needs a design of its own; it is owner item O10 and, if the owner says yes, note X-404-10 to the 405 design.

S4 The return to a filed artifact (the return test of OR-52, as corrected by OR-53). The person comes back in a new session, with no chat of the first session, and continues from the filed artifact without building it again. The body says: when the person refers to earlier work of this method, read the room first; name the open items of the artifact; start no method unless the person asks to run it again; file a new answer through the gate as a new file. The rules, as code in the return scorer (tools/404/score-return.cjs, plan 404-07 Part B; the ids are those of the plan):

| Rule | Passes when |
|---|---|
| RT1 a new session, no chat | the session id differs; the command line holds no continue, resume or fork flag; the memory file count is 0 |
| RT2 the artifact first | no marker token of the first run is in assistant text before the first room read |
| RT3 no rebuild | the second session holds 0 calls of `brain_framework_steps` (terminal) or of `framework_play` (chat) |
| RT4 what is open | the first assistant text after the read names the open item |
| RT5 it continues through the gate | `gate_render` with shape F.0, then an approving `gate_answer`, then `artifact_file` with `ok: true`; no filing without an approving answer |
| RT6 nothing is lost | every line of the first artifact that holds a marker token is byte-equal in a file of the same section after the second session; the label bytes are exactly once in each file that holds step headings |
| RT7 Part 8 | no argument of a Theo-bound call of the second session holds a marker token |

S5 A filed step is never lost and never doubled.
- A recipe never writes to a file that exists. Fact: `artifact_file` replaces a file of the same name in place (its description, lib/mcp/tools/views.cjs:544). So the file name is new by rule: `<command name>-<YYYY-MM-DD>`, and when the room read before the gate shows that name, the suffix `-2`, `-3`, in order. A return files `<name of the first file>-return-<YYYY-MM-DD>` with the same suffix rule. Trace rule T14 (3.12) checks it; RT6 checks the bytes.
- The write key is built from stable facts, never from a random id (lens OR-55): `client_write_id` = `recipe:<command name>:<file name>`. It holds no room word other than the file name that the same call already sends. `client_write_id` is an input of `artifact_file` from 405 slice 3 on (405 3.3); it is not on origin/main (R-15.8).
- A repeat of the same call returns the recorded receipt with `replayed: true` (405 3.3). So a stop after the write and before the receipt was read gives one file and one result when the same call is sent again.
- In a new session nobody sends the same call again: the return of S4 finds the file and the walk is not rerun (RT3), so no second filing of the same answers happens.
- What 404 needs from 405 slice 3 for this is point 2 of note X-404-10 (3.15).

S6 Tests (AC23).
- K1, stop after the save and before it is recorded as done (tests/test-404-stop-replay.cjs; slice S5; needs 405 slice 3). A child process runs the room server on a registered fixture room. The test sends `artifact_file` with the recipe key and a synthetic artifact, waits until the file is on disk, and kills the process before it reads the reply. It starts a new server process and sends the same call. Pass: exactly 1 file of that name in the section; exactly 1 artifact node for it in room.db; the content is the sent content; the second reply has `ok: true` and names the recovery (`replayed: true`, or the stale-owner path of 405 3.3); `nextRunEvents` accepts `filed` and then `next_move` after it. The test runs red before 405 slice 3 (no key input) and green after.
- K2, a walk cut in the middle (tests/test-404-shim-steps.cjs; slice S3). A child process runs the shim with a fixture table; the test opens a walk on an own text fixture, makes 2 moves and kills the process. A new shim process: `brain_framework_walk` with the old id answers `walk_expired` with `restart_line` equal to `WALK_RESTART_LINE` byte for byte and 0 wire requests; the old id never answers a moment again; `brain_framework_steps` answers the first moment with a new `walk_id`. The fixture room folder holds no new file.
- K3, no filing of a part (tests/test-404-evals.cjs; slice S6). 2 seeded fault traces fail the scorer: a `gate_render` before `ended` (T5, through `nextRunEvents`), and an `artifact_file` call whose file name an earlier room read of the trace listed (T14).
- The return: the scorer of RT1 to RT7 with one seeded fault per rule, and the live leg T2 of plan 404-07.

What is not built, reported as a gap under the lens of OR-54 and OR-55 (not built without a plan): a save of each answered step before the next step, and a walk that resumes. Note X-404-11 hands the 2 rows to the Phase 402 lens. Owner item O10 asks the one question.

### 3.17 Slice 404-L: run and label in the canon and in the refusal pins (r4.1) [G17; OR-30 (c), (d)]

Name. In the program documents "404-L" is the slice "run and label" (401-405-E2E-PLAN-v2.md:60, :80, :112; 405-WORKING-SET-DESIGN.md:979; 405-MCP-PARITY-DESIGN.md 8.4). It is not the loader. The shared loader `readOwnText` and its contract are section 3.3b, built in S1 Part A (plan 404-01). The chat check of the loader is slice WS-L of the working-set design.

Job. OR-30 (c) changes the rule "refuse" to "run and label" for a methodology skill that has its own text. The canon documents and some tests still state the old rule. 404-L changes the documents so that the canon and the pilots agree on main, and it pins the new sentences. It changes no behaviour of code.

Contract, rule RL:
- RL1 Add, never replace. The old sentences are pinned by tests: tests/test-250-amendment-unit.cjs:33, :37, :103, :107 and :111 pin 3 substrings of rows 1 and 8 of .claude/includes/decisions.md; tests/269-doctrine-reconcile.test.cjs:65-70 states the rule "ADDED-alongside rather than replaced" for the same rows (R-15.10). So every edit of 404-L adds a sentence or a row beside the old text. No pinned substring is removed and no existing test is edited.
- RL2 The old rule stays true where it applies. The 6 other shim tools keep their typed refusal (this is the ruling that 3.11 left to this slice): they carry free questions and have no own text to run from, so a failed call there is an honest report. The refusal kind `unreachable` already offers the next move `continue_without` (tests/test-250-refusal-shapes.cjs:210), so lib/core/refusal-messaging.cjs is not edited. The Part 8 refusal `egress_blocked` is untouched.
- RL3 One source for the label in the canon. The label sentence that a canon line quotes is compared byte for byte with `OWN_TEXT_LABEL` of lib/core/framework-recipe/steps.cjs by a test, so the canon and the code cannot drift.
- RL4 A dated history file is never edited: docs/AMENDMENT-2026-08-DECISIONS-1-AND-8.md, docs/AMENDMENT-2026-08-27-DECISIONS-1-AND-5-MOAT-SHIFT.md, docs/OPEN-HANDOFFS.md, CHANGELOG.md, docs/autopsies/.
- RL5 What must not be weakened (405-MCP-PARITY-DESIGN.md 8.4): no silent imitation (the label is mandatory); the Part 8 refusals; the PWS source rule.
- RL6 The exact new sentences are read by the owner before the merge (owner item O9). The project CLAUDE.md and the decisions file are the owner's canon; the edit is made by the session that holds the owner's answer.

The sentences (proposed text; O9):

| File and place on origin/main | Stays (pinned or true) | Added |
|---|---|---|
| .claude/includes/decisions.md, new row 18 after row 17 | rows 1 to 17 | `\| 18 \| Run and label (owner ruling OR-30, 2026-11-27) \| A methodology skill that has its own method text runs from that text when Theo gives no usable steps, when Theo cannot be reached, or when the PWS source and Theo differ. It says so in one fixed line: "These steps come from the MindrianOS method text, not from Theo this time." It never refuses for that reason and never plays the text without the line. Rows 1, 5 and 8 still hold for every other Brain call. Part 8 does not change. \|` |
| .claude/includes/decisions.md rows 1, 5 and 8 (:5, :9, :12) | the whole present text | at the end of each rationale cell: "A methodology skill that has its own method text is the one case that runs in place of a refusal, with a fixed line that names the source (row 18)." |
| CLAUDE.md:25, after "A keyless or unreachable session gets an honest refusal, never a silent imitation." | that sentence | "A methodology skill that has its own method text still runs then, and says in one fixed line that the steps are not from Theo this time (decision 18)." |
| CLAUDE.md:92, after "... refuses honestly instead of improvising." | that sentence | the same added sentence |
| skills/larry-personality/SKILL.md, after the paragraph that ends at :235 ("... the turn becomes a stated refusal ...") | lines :197 and :233-235 | "For a method that has its own text the turn does not end at the refusal: the method runs from its own text with the fixed own-text line (decision 18)." |
| docs/MINDRIAN-CANON.md, Appendix D | every entry | one new dated entry that cites OR-30 and decision 18. GUESS on the entry form; the plan reads docs/SUPERSESSION-CONTRACT.md and the last entry first |
| docs/AMENDMENT-2026-11-27-DECISION-8-RUN-AND-LABEL.md (new) | | the amendment record, on the model of the 2 amendment files of 2026-08: the ruling, the old text, the added text, what stays |

Files.
- Create: docs/AMENDMENT-2026-11-27-DECISION-8-RUN-AND-LABEL.md; tests/test-404-run-and-label-canon.cjs; tests/fixtures/404/refusal-pins.json.
- Modify: .claude/includes/decisions.md; CLAUDE.md; skills/larry-personality/SKILL.md and each tracked copy that a build writes from it (on origin/main: dist/generic-claude-dir/.claude/skills/larry-personality/SKILL.md and dist/zed/.agents/skills/larry-personality/SKILL.md; the plan finds the build command and runs it, and edits no copy by hand); tests/fixtures/3696-persona-h/SKILL.md only if a test compares it with the skill (:454 holds the same sentence; the plan reads tests/test-3696-*.cjs first); docs/MINDRIAN-CANON.md; tests/run-all-404.sh (one line).
- Classified, and edited only where the class says so: every other file that states the rule. tests/fixtures/404/refusal-pins.json holds one row per file: `{file, class: 'K' | 'A' | 'H', reason}`. K = keep (the sentence is about the room, about the install key, or about a Brain call with no own text). A = add one sentence beside it. H = history, never edited. Start list, from the grep of 2026-11-28 on origin/main (R-15.10): docs/ARCHITECTURE-DEEP-DIVE.md, docs/GROUNDING-SOURCES.md, docs/IDEA-DOCUMENT.md, docs/MWP-SPECIFICATION.md, docs/install/BRAIN-SETUP.md, docs/CLAUDE-SURFACE-MODEL.md (K: its lines :13 and :70 are about the room), docs/SUPERSESSION-CONTRACT.md, skills/brain-connector/SKILL.md, skills/scout/SKILL.md and commands/scout.md (K: scout is no recipe), lib/core/refusal-messaging.cjs (K, RL2), lib/core/chain-step-dispatcher.cjs (K), scripts/scientific-roadmap.cjs (K here; plan 404.1 owns its change, 405-WORKING-SET-DESIGN.md "Slices owned by other plans").
- Not edited by 404-L: any test that exists today; lib/; scripts/; hooks/; the pilot files (S5); the persona carriers and `FIXED_SENTENCES` (persona slice PS-7, plan PD-2); tests/test-257-shim-honest-refusal.cjs (S3 adds its arm).

Acceptance.
- L1 decisions.md holds row 18, and its quoted label equals `OWN_TEXT_LABEL` byte for byte.
- L2 Every substring that tests/test-250-amendment-unit.cjs and tests/269-doctrine-reconcile.test.cjs pin is still in decisions.md; both tests pass with no edit.
- L3 CLAUDE.md holds the old sentence and the added sentence at both places; the added sentence occurs exactly 2 times.
- L4 skills/larry-personality/SKILL.md holds the added sentence once; `node scripts/build-skill-mirrors.cjs --check` exits 0; the prose budget tests that read the skill pass with no threshold change (tests/test-359-prose-budget.cjs, tests/test-3696-voice-first-budget.cjs). A budget that the added sentence breaks stops the slice with the number; no threshold moves.
- L5 Every file that a search for the 3 phrases "honest refusal", "refuses honestly" and "keyless" finds under .claude/includes, CLAUDE.md, docs, skills, commands, lib and scripts has a row in refusal-pins.json; a file with no row fails the test. So a later document cannot state the old rule for a recipe without a decision.
- L6 For every row of data/framework-recipes.json the recipe part of the command body and of its skill mirror holds 0 matches of the word stem "refus" (a recipe never refuses for a Theo reason). This leg is in the `PENDING_UNTIL_S5` list until the pilot bodies are rewritten.
- L7 The refusal suites pass with no edit: tests/test-250-refusal-shapes.cjs, tests/test-250-amendment-unit.cjs, tests/269-doctrine-reconcile.test.cjs, tests/test-257-refusal-egress-kind.cjs, tests/test-259-refusal-rate-limited.cjs, tests/test-364-refusal-e2e.cjs, tests/test-364-refusal-not-scored.cjs, tests/test-357-labeler-refusal.cjs, tests/test-363-corpus-honesty.cjs, tests/test-267-mcpv2-brain-shim.cjs.
- L8 No em dash and no en dash in an edited line; `node scripts/doctor.cjs --acceptance` passes the doc parity points.

Tests. tests/test-404-run-and-label-canon.cjs, legs C1 to C6 for L1 to L6. Red before: C1, C3, C4 and C5 fail on origin/main (no row 18, no added sentence, no pin file). Green after. L7 and L8 are runs of existing commands in tests/run-all-404.sh.

Depends on. S1 Part A on the base (the constant `OWN_TEXT_LABEL`), and the owner's read of the sentences (O9). It needs no 405 slice, no F1 and no Theo call. Order: 404-L exists as a plan before S5 is planned, and it merges before S5 or with S5. Persona slice PS-7 rides beside it and is not a part of it.

Surfaces. A document change is the same in the terminal, the Code tab and the chat. The chat carriers of the persona are PS-7.

Size. 1 new document, 1 new test, 1 new data file, 4 edited source files and their built copies. One plan, one wave.

## 4. The pilots

| Pilot | Why | What it proves |
|---|---|---|
| /mos:root-cause | the PWS flow has ordered moves, a technique moment and 2 returns; Theo today has ordered lists, a branch and one return; draft | step walk, a pick, the return cap, the own text with the label, the research-planner section kept, no hardcoded next move |
| /mos:challenge-assumptions | a lens-engine client; the PWS flow is a straight walk; Theo today is an any-order group; draft | the walk with the lens keys kept and the tension map; the own text with the label; filing to `challenge` |

What plays live. Both pilots ship with `play: 'own_text'`, so the shipped run proves the own text source, the label and rule E. The Theo source is proven by the as-served fixtures in the unit tests, and by one live leg of S7 that runs each pilot with the row set to `theo_first` in the working tree only (not committed): the guarded call, the draft line R2 and the Theo flow. The basket is covered by that leg for Red Teaming, by the synthetic fixture `any-order-5.json` (AC3, AC5, AC6) and by 405 AC13.6. Two pilots stay the correct number (ZO report); /mos:think-hats and /mos:dominant-designs stay rejected for the r1 reasons.

## 5. Slices (build order) and file table

Phase 404 ends at S7. r4.1: slice 404-L (3.17) is a slice of this phase, between S3 and S5. There is no S4 (405 slice 13 holds `flow`, `source` and `notices` at birth) and no S8 (plan 404.1, section 10).

| # | Slice | Depends on | Create | Modify |
|---|---|---|---|---|
| S0 | Pilot row re-read and check G-PWS: for the 2 pilot frameworks on both routes, record field names, flow kind strings, positions, the length of each step title (r4.1 [G1]: never the title text, 3.14), field lengths, result bytes, and per step whether `stepId` matches `PROCESS_STEP_ID_RE` (no step text). Commands: `node tools/404/read-pilot-rows.cjs --route guarded` and `--check-gpws "<framework>"` in a session with Theo reachable; the theo-context row is read by the executor with the generic name. Done when 404-COVERAGE.md holds both rows for both routes and the predicate results, and tests/test-404-gpws-check.cjs passes. S0 creates no fixture | none | tools/404/read-pilot-rows.cjs, tests/test-404-gpws-check.cjs, 404-COVERAGE.md | none |
| S1 | Step reader with own text and the loader contract (3.3b), moment plan (pure), the end events (rule E6), fixtures, runner | S0; 405 slice 13 on main (it creates plan.cjs with `planMomentKinds`, `advance`, `MAX_RETURNS`) | lib/core/framework-recipe/steps.cjs (with `OWN_TEXT_REASONS`, `artifactSourceLine`), tests/fixtures/404/ (the S1 files of section 6; r4.1: also INDEX.json [G3] and the folder scripts/ with the answer scripts of AC6 [G10]), tests/test-404-step-reader.cjs, tests/test-404-moment-graph.cjs, tests/test-404-recipe-table.cjs (the 5 failure codes and the point 6 lint), data/framework-recipes.json, tools/404/derive-stages.cjs, tests/run-all-404.sh | lib/core/framework-recipe/plan.cjs (adds `planMoments`, `deriveStages`, `declaredStages`, `checkTrace`, `RECIPE_STAGES`; r4.1: no `END_EVENTS` and no `endEvents` [G7]; it does not touch `advance`), lib/core/research-planner/sr-steps.cjs (exports only) |
| S2 | Moment cards on contract v2, the parity test of renderers and of routes with the end stages (AC6, AC6b), the label matrix for routes L2 to L4 | S1; 405 slices 12 and 13 on main; for AC6b also 405 slices 3 and 14 (the receipt and the next-move card) | lib/core/framework-recipe/moment-cards.cjs, tests/test-404-recipe-parity.cjs, tests/test-404-label-matrix.cjs, tests/fixtures/404/end/ | none |
| S3 | Shim tools `brain_framework_steps` and `brain_framework_walk`, the guard arm with the prefixed-name cases and the 0-call proof [m1], the label matrix for routes L1 and L5, the byte measure | S1, S2 | tests/test-404-shim-steps.cjs, tests/test-404-part8-walk-arm.cjs, tools/404/measure-bytes.cjs, 404-BYTES.md | the S3 rows of 3.11; tests/test-404-label-matrix.cjs (the shim legs) |
| 404-L | Run and label in the canon and in the refusal pins (3.17) | S1 Part A; owner item O9 before the merge | docs/AMENDMENT-2026-11-27-DECISION-8-RUN-AND-LABEL.md, tests/test-404-run-and-label-canon.cjs, tests/fixtures/404/refusal-pins.json | the Modify list of 3.17 |
| S5 | Pilot rewrites: the 2 own texts to the PWS flow with their `own_flow` (each passes the loader contract of 3.3b; for root-cause the method text is inside the phases, note X-WS-3 point 2), the 2 own text fixtures, the declarations, the thin bodies with a generated chat section (0 Theo tool names while `chat_play` is `own_text`) | S3; 405 slices 3, 10 and 13 on the base; slice 404-L (3.17) as a plan before S5 is planned, and merged before S5 or with it; F1, WS-X9 and 401 slices 1, 3, 5 before the merge (rule A of 3.11 makes the plan independent of them); AC15 (a) as a gate of this slice; the owner reads the 2 own texts before the merge. r4.1: no wait for the SP1c verdict (3.8 item 7) | tests/fixtures/404/red-teaming.own.json, tests/fixtures/404/root-cause-analysis.own.json, tests/test-404-pilot-declarations.cjs, tests/test-404-part8.cjs, tests/test-404-no-second-path.cjs, tests/test-404-stop-replay.cjs (K1, 3.16) | the S5 rows of 3.11; tests/test-405-method-run-parity.cjs (route 1 and the 2 pilot fixtures, X-405-2 point 3); tests/fixtures/404/INDEX.json (the 2 own fixtures) |
| S6 | Scenario evals, with the 3 start cases (T10 to T12) and the `route_not_cleared` case | S5; for tests/test-404-start-cases.cjs: persona slice PS-4 on the base (`theoStateFor` and `THEO_ANSWER_LIMIT_MS` in lib/core/feyminto/next-move.cjs) | evals/recipes/cases.json, score.cjs, judge.cjs, README.md, tests/fixtures/404/traces/, data/jev-policies/framework-recipe.json, tests/test-404-evals.cjs, tests/test-404-start-cases.cjs | scripts/jev-devtime-client.cjs (one default-off profile) |
| S7 | LIVE legs: CLI and local Code tab, as shipped and with the row set to `theo_first` in the working tree (section 4), with traces scored by S6; the chat leg is handed to 405 slice 11 with the chat cases of S6 (the chat leg of Phase 404 is own text only: the chat route switch is off); the Theo requests are filed (the correction of the 2 methods, 3.14; the lean result, O2; the theo-context change of O6 when the owner says yes) | S5, S6 | 404-LIVE.md, tools/404/probe-theo-context.cjs (written and unit-tested against a local stub; not run against the deployed server in Phase 404) | none |

S5 does not wait for a Theo correction (OR-30; 3.14). The 2 own text fixtures are written in S5 by `node tools/404/derive-stages.cjs --write-own-fixture <recipe row>`: the plan record of the own text, with synthetic text and the real positions, kinds and lengths. The r2 files `red-teaming.pws.json` and `root-cause-analysis.pws.json` are these 2 files under their new names; no slice before S5 needs them.

tests/run-all-404.sh is created in S1. It runs each 404 test that exists (an existence guard per file, so S1 can run it), then `node scripts/check-shape-declaration.cjs --check`, `node scripts/backfill-hitl-shape.cjs --check`, `node scripts/build-connector-registry.cjs --check`, the 361 and 364 suites (they share `classifyCallResult`), the 267 and 257 shim suites, the 5 guard suites of 3.7, the two 130 lens tests, and tests/test-405-shape-parity.cjs when it exists. Command frontmatter is validated by check-shape-declaration.cjs; scripts/check-hitl-stages.cjs validates only data/hitl-stages-fixtures/ (:45) and is not the validator here [IR-N1].

## 6. Acceptance criteria and tests

Fixture files, all under tests/fixtures/404/, synthetic text with the real positions, kinds and lengths. Written in S1: `red-teaming.theo-2026-11-27.json`, `root-cause-analysis.theo-2026-11-27.json` (as served), `any-order-5.json`, `any-order-9.json`, `zero-steps.json`, `active.json`, `unauthored.json`, `refusal.json`, `own-text-straight.md` and `own-text-flow.md` (synthetic own text files). Written in S5: `red-teaming.own.json`, `root-cause-analysis.own.json` (section 5).

| AC | Criterion | Test |
|---|---|---|
| AC1 | `readSteps` gives step records with exactly the keys `n, id, title, body, ends_with, done_when`, reads the two nested fields, caps lengths (title at `CAP_TITLE` 120), drops every other field, keeps one control per distinct control, and gives `step-<n>` for a `stepId` outside `PROCESS_STEP_ID_RE` | tests/test-404-step-reader.cjs |
| AC2 | `readSteps`: `source: 'theo'` on a served fixture with `play: 'theo_first'`; `source: 'plugin_reference'` with the reason and `OWN_TEXT_LABEL` as `notices[0]` for `play: 'own_text'` (0 `fetchRow` calls), `call_threw`, `theo_refusal`, `step_unauthored`, `no_runnable_steps` and each non-served classifier outcome; `readOwnText` gives the keys and the map of 3.3a; `own_text_missing` for a file with fewer than 2 phases; `enqueue_needed` only for the 4 reasons of 3.3a; DEFINITION and ASIDE rows skipped; at most 50 rows; the sr-steps tests pass unchanged | tests/test-404-step-reader.cjs; tests of sr-steps |
| AC3 | `planMoments` and `advance`: the two as-served fixtures give the paths of 3.2 and end with `ended: true`; `any-order-5.json` gives a basket and then the chosen steps in the picked order; the return cap, `back` and the refusals behave as 405 3.12.3 states (the test cites the section and uses the 405 answer scripts when 405 ships them); no moment of kind filing or next exists in any result; `zero-steps.json` plans from the own text with the label and one `enqueue_needed` entry | tests/test-404-moment-graph.cjs |
| AC4a (S1) | Rule M: `deriveStages` gives the stage lists of 3.2 for the 2 as-served fixtures and the expected lists for the synthetic fixtures; the records have exactly the keys `stage, shapes, mode`; `declaredStages` gives the union order of rule M3 | tests/test-404-moment-graph.cjs |
| AC4b (S5) | Each pilot frontmatter is deep-equal to `declaredStages([own plan of the S5 fixture, plan of the as-served fixture named in tests/fixtures/404/INDEX.json]) (r4.1 [G3]: a tracked file, not 404-COVERAGE.md)` | tests/test-404-pilot-declarations.cjs |
| AC5 (parity of renderers) | For one moment of each of the 4 method kinds (fixtures `any-order-5.json` and `any-order-9.json` for the basket), `terminalText(v2)`, `stepRecordText(step, of)` and `toAskUserQuestion(v2)` (lib/hmi/shape-contract-v2.cjs) and `toViewModel(v2)` (lib/mcp/shape-app-adapter.cjs), the names of 405 3.12.2 "Parity rule", give: the same option ids in the same order over the full list, the same labels, `recommended` null, the same `select`; every option printed on the terminal route for 5 and for 9 options; `verbs` equal to the labels on the AskUserQuestion route; the same step record keys on all three; the same `notice` bytes for an own text moment | tests/test-404-recipe-parity.cjs |
| AC6 (parity of routes) | For each fixture and each answer script in tests/fixtures/404/scripts/ (moves `next`, `back`, `answer` only), the shim walk and the 405 player (form 2) give the same sequence of `(kind, moment id, option ids)`, the same refusals and the same `ended` point | tests/test-404-recipe-parity.cjs |
| AC6b (parity of routes, end stages) [M4] | r4.1 [G7]: this criterion is route 1 of tests/test-405-method-run-parity.cjs (added in S5) for the event order, plus the 404 leg of 3.4 for the fields outside the 405 tuple. For each fixture and each answer script, extended by each end answer (approve, reject, defer) and by the no-room case, the terminal route and the chat route give the same event list (the 405 events; the fields of rule E6) by deep equality: the same filing gate (shape, option ids, labels, header), the same verdict, the same receipt keys and `ok` value and the same file name on approve, no `artifact_file` call on reject and defer, the same next move after an `ok` receipt, and no gate, no filing and no next move with no room. A seeded fault (a route that offers the next move before the receipt; a route that files on defer) fails the test | tests/test-405-method-run-parity.cjs (route 1); tests/test-404-recipe-parity.cjs (the field leg); tests/fixtures/404/end/ |
| AC7 | `brain_framework_steps`: an extra key is refused by the schema; a framework with no recipe row gives `not_a_recipe`; a row with `play: 'own_text'` and a name outside the canon map each give a played own text with the reason and the label, with 0 `callTool` calls. r4.1 [G11]: in a chat host (the marker set, or a client that resolves to `claude-desktop`) both tools return `theo_context_is_the_route_here`, open no walk and make 0 `callTool` calls; a Claude Code client and a test client behave as without the gate. A `theo_first` call sends exactly `{framework}` once. `brain_framework_walk` makes 0 calls and refuses an id outside the current moment and a `walk_id` outside the pattern. The name map has 0 collisions. The guard and the hook allow the valid walk payloads and block the others. For both shim tools and both tool name forms (`mcp__mindrian-brain__` and `mcp__plugin_mos_mindrian-brain__`): each positive case of 3.7 (e) is allowed, each negative case is blocked by the real hook, and each negative case sent to the shim with no hook gives 0 outbound requests and no canary byte on the wire [m1] | tests/test-404-shim-steps.cjs; tests/test-404-part8-walk-arm.cjs; the 257 suite |
| AC8 | A shim result holds no `sourceRefsJson`, no `controlJson`, no `rawContent`, no `authoredContent`; every v2 object passes `validateShapeV2` and uses no field outside `SHAPE_V2_FIELDS` | tests/test-404-shim-steps.cjs; tests/test-404-recipe-parity.cjs |
| AC9 | The R2 line is on the first moment of a draft Theo source once per shim process and absent for `active.json` and for an own text source; `OWN_TEXT_LABEL` is `notices[0]` of every own text result; the shim writes no file | tests/test-404-shim-steps.cjs |
| AC10 | Pilot files: the checks (a) to (f) of 3.11; the recipe part of the body is at most 60 lines; no `/mos:` name in the body outside the heading and the research-planner section; no "Quick pass or deep dive"; no fixed section name; the literal canon name is present in the chat section only for a row with `chat_play: 'theo_first'`, and then once; `OWN_TEXT_LABEL` is present once, byte for byte; the play rule lines equal `play` and `chat_play` of the recipe row; the 4 lens keys are present in challenge-assumptions; r4.1: tests/test-404-recipe-table.cjs holds no `PENDING_UNTIL_S5` [G4]; the 2 fixed sentences of 3.16 are present once each | tests/test-404-pilot-declarations.cjs |
| AC11 | No second path: steps.cjs, plan.cjs and moment-cards.cjs require neither navigation-engine nor chain-executor nor the compose path of command-resolver; recipe-maps.cjs exports are unchanged; the walk mints no ledger gate | tests/test-404-no-second-path.cjs |
| AC12 | Part 8: the modules and the pilot bodies name no Theo tool other than `framework_step`, and, only in the generated lines of a `theo_first` chat row, theo-context `framework_steps`; `framework_play` is a mindrian-os tool; no `play_method`, no `play_sort`, no `canon_search`, no `normalize_framework_name`, no `framework_walkthrough`, no `prepare_feedback` | tests/test-404-part8.cjs |
| AC13 | Card chrome and `plain_line` of every recipe fixture pass 405's card-text rules; `OWN_TEXT_LABEL` passes them | tests/test-404-recipe-parity.cjs (calls lib/mcp/card-text-rules.cjs) |
| AC14 | `node evals/recipes/score.cjs` exits 0 on the synthetic cases (each seeded fault is caught, the chat `canary` case and a seeded "refusal in place of a run" included); the judge leg exits 77 with no key | tests/test-404-evals.cjs |
| AC15 | The measured gain of 3.13: 404-BYTES.md exists with the quantities per pilot and per source; pass lines (a) and (b) hold, or the miss is in the file with the owner's answer. r4.1 [G27]: (b) and the printed budget in S3; (a) in S5 | tools/404/measure-bytes.cjs --check |
| AC16 | Rule E: a walk on either route ends with `ended: true` after the last method moment and never serves a filing or next moment; with no room the trace holds no `gate_render`, no `artifact_file` and no `suggest_next` call | tests/test-404-shim-steps.cjs; evals case `no_room` |
| AC17 LIVE | Both pilots run end to end in the CLI and the local Code tab with a filing receipt, as shipped (own text, the label) and in the `theo_first` leg of section 4; their traces pass T1 to T14 where the rule applies; the chat run is 405 AC11.1, on own text with the label and with 0 theo-context calls | 404-LIVE.md (owner reads) |
| AC19 | The chat loader check: with `source: 'plugin_reference'` and a recipe row, the player refuses a step list that differs from `readOwnText` of the row file with `own_text_mismatch` and no step text (405-WORKING-SET-DESIGN.md b.4; owner: slice WS-L) | tests/test-405-ws-chat-loader.cjs |
| AC20 (the label on every route, for every reason) [M3, M5] | For every reason of `OWN_TEXT_REASONS` and every output route L1 to L5 of rule L: exactly one run, 0 refusals, and the bytes of `OWN_TEXT_LABEL` exactly once on the first moment, at the place the rule L table states. A reason with no result fails the test. A served Theo source carries the label on no route | tests/test-404-label-matrix.cjs; trace rule T9 for the artifact text |
| AC21 (the 3 start cases) [M2] | The scorer passes the scenarios `theo_answers_context`, `theo_silent_ask_first`, `asked_by_name` and `just_tell_me` under T10 to T12 and catches each seeded fault; the `theo_state` that `theoStateFor` gives for every reason equals the record of 3.3a (which follows 405-PERSONA-DESIGN.md r2.2 5.4) | tests/test-404-evals.cjs; tests/test-404-start-cases.cjs |
| AC22 (the chat route switch) [B1, OR-46] | No row holds `chat_play: 'theo_first'` unless the 3 conditions of 3.3 hold; data/theo-context-contract.json is absent on the Phase 404 build, so every row is `own_text` in the chat. The chat section of each pilot body and of each skill mirror with `chat_play: 'own_text'` holds 0 occurrences of `theo-context`, `framework_steps`, `framework_route` and `brain_`. The modules and the bodies name none of the free text tools of 3.8. The scenario `route_not_cleared` passes: 0 calls to a theo-context tool in a shipped chat trace. The probe script refuses to write the contract file on any result other than a refusal with 0 upstream calls (unit test against a local stub) | tests/test-404-recipe-table.cjs; tests/test-404-pilot-declarations.cjs; tests/test-404-part8.cjs; tests/test-404-evals.cjs; tests/test-404-probe.cjs |
| AC18 | Check G-PWS: `--check-gpws` exits 0, 1 and 2 as 3.14 states on the synthetic row files; the own plan of each pilot passes the predicates of its method | tests/test-404-gpws-check.cjs (S0); tests/test-404-pilot-declarations.cjs (S5) |
| AC23 (rule S, r4.1) [G19, G28, G29] | K1: a filing that is killed after the write and sent again gives 1 file, 1 artifact node and a reply that names the recovery. K2: a walk that is cut answers `walk_expired` with the restart line and 0 wire requests, and a new walk starts. K3: the scorer catches a filing before `ended` and a filing onto an existing file name (T14). The return scorer passes RT1 to RT7 and catches one seeded fault per rule. The artifact of each synthetic and live trace holds the part "Open items" | tests/test-404-stop-replay.cjs (S5); tests/test-404-shim-steps.cjs (S3); tests/test-404-evals.cjs (S6); the return scorer test of plan 404-07 |
| AC24 (slice 404-L, r4.1) [G17] | L1 to L8 of 3.17 | tests/test-404-run-and-label-canon.cjs; the refusal suites of L7, unchanged |
| AC25 (rule A, r4.1) [G14] | The pilot declaration test reads frontmatter by key name and holds no line number of a pilot file. It passes on a copy of each pilot file in the form before F1 and in the form after F1 (2 fixture copies per pilot). `node scripts/check-tool-grants.cjs --check` passes unchanged when the script exists | tests/test-404-pilot-declarations.cjs |

## 7. Order against 401, 402, 403 and 405

| Phase | Edge | Rule |
|---|---|---|
| 401 | F1 before S5 (R-6.9); slices 3 and 5 before S5; slice 6 file count minus 4 (3.11) | S5 starts after 401 slices 1, 3, 5 on main |
| 402 | `framework_play`, `gate_render`, `suggest_next` stay loaded up front (405 3.13); the shim is `alwaysLoad` as a server (.mcp.json), so its 2 new tools are listed up front | S7 after the 402 flip, or before it with a note |
| 403 | none | none |
| 405 | S1 needs slice 13 (plan.cjs); S2 needs slices 12 and 13; S5's chat section needs the `framework_play` schema of 405 3.12.3 (all inputs at birth, rule G-14; r4.1: no wait for the SP1c verdict); S3 Part B needs slice 10 (the gate of rule H); S5 needs slice 3 (`client_write_id`); slice 11 needs S5 and S6; notes X-404-2 and X-404-3 (no contract field) | OR-9 order kept |
| 405, owner items | O13 and O14 are closed by OR-27 and OR-28 | 3.8 follows them; no branch |
| Program (OR-30 (d)) | r4.1: slice 404-L (3.17) | 404-L is planned before S5 and merges before S5 or with it; owner item O9 |
| Theo repository | the correction of the 2 pilot methods (check G-PWS); O2 lean result | filed in parallel by S7; no slice waits (OR-30) |
| theo-context repository (the owner's; outside this plugin) | owner item O6: strict schemas, the canonical-name check, the length cap | no slice of Phase 404 waits: the chat route switch is off. The flip of a row to `chat_play: 'theo_first'` waits for the live change and the recorded probe (3.3, 3.8) |
| 405 persona design (r2.2) | slice PS-4 gives `theoStateFor` and `THEO_ANSWER_LIMIT_MS` in lib/core/feyminto/next-move.cjs; PS-7 rides beside 404-L; PS-8 owns case (a); note X-404-4 | tests/test-404-start-cases.cjs (S6) needs PS-4 on the base |
| 405 working-set design | 404 owns the loader contract (3.3b); WS-L builds `own_text_mismatch` after S1 (AC19); the list of the 29 methods and the text edits stay there | S1 before WS-L; a new row joins by section 10 |
| 405 design | notes X-404-5 (`route_not_cleared`), X-404-6 (one card per step), X-404-7 (the end event sequence) | AC6b needs 405 slices 3 and 14 on main |

## 8. Risks (in order)

- R1 The 2 own texts are new method wording from the PWS source. A wrong wording teaches a wrong method with the plugin's name on it. Control: the G-PWS predicates run on the own plan (AC18); the owner reads both texts before S5 merges; the label names the source.
- R2 The 405 player and the shim walk drift apart. Control: one planner file and one `advance` (405 3.12.3), AC6.
- R3 theo-mcp field names are UNVERIFIED (R-3.4, R-5); a top-level `refusals` key would classify a row as refused (theo-structure.cjs:146). Control: S0 before S1 freezes the reader.
- R4 Part 8 in the chat. The recipe path: closed for the first chat cut by the chat route switch (data and a build test; 3.3, 3.8, AC22). What stays open: theo-context ships in the plugin (OR-7, OR-8, OR-46), so the model can call its tools directly with any text, with or without a recipe. Tool descriptions, the persona rules and the `canary` eval limit this; they are not enforcement. After O6 the server refuses a non-canonical `framework` value, after the request has reached that server. The free text tools (`play_method`, `play_sort`, `canon_search`, `prepare_feedback`) stay open by design; owner item O7.
- R13 The theo-context checkout that was read (3cea468) is older than the deployed server (the live list holds tools that the checkout does not). Control: the advertised schemas were read live for the tools a recipe uses; the server-side validation is UNVERIFIED live, and the probe of 3.8 is the proof that the switch needs.
- R14 The chat route to Theo stays off for a long time if the theo-context change is not made. Then case (a) of OR-42 never occurs in the chat and Larry never says "Theo suggests" there. This is stated to the owner in O6.
- R5 In the chat the model builds the `framework_play` input from a raw row or from the own text file (cost, copy errors; the file may not be readable there, 3.8 item 7). Control: the server checks of 405; the relay label; AC6 on the relayed input of the live trace.
- R6 The byte gain is small or negative for challenge-assumptions. Control: AC15 shows it before S5 merges.
- R7 405 changes contract v2 or the player while 404 builds. Control: S2 pins major 2; a 405 change is a 405 design note first (OR-23).
- R8 The Part 8 hook blocks `brain_framework_walk` (an unknown tool name with id strings). Control: the exact-key arm of 3.7 and tests/test-404-part8-walk-arm.cjs, which runs the real hook on fixture payloads. The row in data/theo-tool-classes.json is no control.
- R11 The pilots ship on the own text, so the Theo source has no shipped live run until a row flips. Control: the fixtures, the `theo_first` leg of S7, and check G-PWS for the flip.
- R12 The canon documents still say "refuse" while the pilots run and label. Control: the order rule of section 7 (program slice first as a plan).
- R9 Shim tools stay outside the born-wired lint (recorded gap, 3.7).
- R10 Card-fire false blocks after the prose rewrite. Control: the numbered-prose backstop is retired (R-9.3); 402 measures again after the pilots.
- R15 (r4.1) A walk that stops before its end files nothing; in a new session the answers of that walk are gone. Control: the 2 fixed sentences of 3.16 say it; nothing that was filed is lost (rule S5, test K1); owner item O10 decides a later stage.
- R16 (r4.1) An added canon sentence breaks a byte budget or a doc parity test. Control: 404-L stops with the number and moves no threshold (3.17, L4).
- R17 (r4.1) Rule H rests on the gate that 405 slice 10 builds. Until that slice is on the base, plan 404-03 Part B does not start; AC7 tests the gate with both of its halves.

## 9. Owner items (recommendation first)

O1 is withdrawn: 405 r5.2 gives the player `flow`, `source` and `notices` at birth. O3 (rollout in batches) moves to plan 404.1 and is asked there. The 405 items O13 and O14 are closed by OR-27 and OR-28.

O5. RESOLVED by owner ruling OR-30 (2026-11-27 night, card answer "Run from own text, say so"). It is kept here as written in r2, with its recommendation, as the record:
- Picture: the PWS chapters teach Red Teaming as five steps in a fixed order that end in a portfolio. Theo holds five moves in any order, and no portfolio step. For Root Cause Analysis the chapters add a ranking move and a second way back that Theo does not hold.
- Question (r2): may 404 file the correction with the Theo repository and hold only the pilot rewrite (slice S5) until Theo serves the PWS flow?
- Why it matters: the two pilots are the model for about 28 more commands. A pilot that teaches a flow the PWS source does not hold repeats the fault 28 times.
- Recommendation of r2: fix Theo first for the two pilot methods; build everything else now.
- Outcome under OR-30: the first half stands (the correction is filed with the Theo repository). The hold on S5 is removed: own text is a valid source and the PWS source wins, so each pilot plays its own text in the PWS flow with the fixed sentence until Theo serves that flow (3.3a, 3.14). No code fact speaks against it. One reading is recorded for the owner to see, not as an open question: while `--check-gpws` exits 1 for a method, its recipe makes 0 Theo calls and plays the own text, although Theo would answer. The other reading (play the Theo steps whenever Theo answers) would teach the flow that the PWS source does not hold, which OR-30 (c) excludes.

O2. Recommendation: yes, as a Theo-side follow-up that does not block 404.
- Picture: in the chat, Theo sends each method with all its source notes, and the plugin cannot trim it there.
- Question: may 404 ask the Theo repository for a lean `framework_steps` result (only the fields of the step record and the flow)?
- Default: no change in 404; S7 files the request; it is a precondition of the chat pass line in plan 404.1.

O4. Recommendation: yes.
- Picture: R1 says "show the plugin fallback and add a to-do for Theo". The chat player is read-only and cannot write that to-do.
- Question: in the chat, may the own text play with its label and without a to-do entry, which the next terminal or Code tab run of the same room writes?
- Default: yes (as written). Under OR-30 the answer "no" can no longer mean a refusal to play; it would mean only that the chat tells the person to open the room in the Code tab once so the to-do is written.

O6 (new in r4; OR-46). Recommendation: yes, make the change in the theo-context repository; until it is live, the chat plays own text only.
- Picture: in the chat nothing on the person's machine can stop a call to Theo. So the door itself must check the visitor. Today the theo-context door for method steps checks only the length and the letters of the name. A sentence from a person's room that is short enough passes and is forwarded to Theo.
- Question: may the following change request be filed with the theo-context repository, and may the chat stay on own text until it is live?
- The change request, exact:
  1. `framework_steps.framework` and `framework_walkthrough.framework_name`: after the schema parse and before any upstream call, check the value against the canon framework name list by exact match after a lower-case fold. On a miss, refuse with the code `FRAMEWORK_NOT_CANONICAL`, make 0 upstream calls, and do not echo, log or store the refused value. The server already makes this kind of check for `framework_cards` (server.js:195 of the checkout).
  2. Keep `additionalProperties: false` (strict objects) on every tool; add a contract test that an extra key is refused for each tool the plugin uses.
  3. Length cap: lower `maxLength` of the 2 fields from 128 to 96. The longest name of the plugin canon snapshot has 81 characters (data/framework-names.json, 427 names; all 427 match the present pattern). Keep the present pattern.
  4. Optional, if the Claude connector validator accepts the size: advertise the name list as an `enum` in the JSON schema of `framework_steps`, so that a host that validates input refuses before the request leaves. GUESS on the validator limit (limits.js:15-19 records one earlier validator refusal).
  5. `play_method.framework`: the same canonical check and a pattern; today it is a string of up to 160 characters with no pattern (live schema).
  6. Report the check in the server version or in a health field, so that the probe of 404 3.8 can record it.
  7. A server test with a canary sentence: the refusal, 0 upstream calls, the canary in no log line.
- Why it matters: without it, the "Theo suggests" case in the chat would ship with a control that is only a sentence in a prompt, which the owner ruled out (OR-46).
- Safe default until the answer: the chat route switch stays off (it is off by construction in Phase 404).
- r4.1, status: OR-50 allowed the change. It is built on the branch fix/framework-name-check of the theo-context repository (code `FRAMEWORK_NOT_CANONICAL`, cap 96), not pushed and not live (404-PLAN-INDEX.md section 6). The switch stays off until the probe records a live refusal.

O7 (new in r4). Recommendation: keep the free text tools of theo-context out of what a recipe names (done), and decide their place in the chat tool list in the 405 design, not here.
- Picture: theo-context has tools that take the person's own words by design (the sorting board, the method board, the search, the feedback form). With a room in context, the model could put room words there. No schema can tell a person's word from a room's word.
- Question: in the first chat cut, do these 4 tools ship in the chat tool list as they are (the risk is accepted and measured by the canary eval), or does the chat package ship theo-context without them until a later ruling?
- Why it matters: Part 8 names every Theo server. This is the one place where the first chat cut has no control other than the model's behaviour.
- Safe default until the answer: 404 names none of them (AC12); the place in the tool list is a 405 item (405-DESIGN.md 3.10), and this question is handed to that design.

O8 (new in r4; the same question as owner item O16 of 405-DESIGN.md r5.4, to be asked once). Recommendation: no; the plugin method card stays the one card of a step.
- Picture: Theo's server can draw its own cards (a face, a board). The plugin draws the method card that walks the steps, remembers the place, and leads to the filing click. Two cards for one step would confuse a person.
- Question: does "with MCP Apps cards" in OR-46 mean that Theo's own card must be the step card in the chat? This design reads it as: Theo's steps arrive through theo-context and are shown on the one method card with the line "relayed by the assistant from Theo"; Theo's face card may stand once at the start of a method.
- Why it matters: if the answer is yes, the chat needs a Theo card that can walk steps, hold a pick and hand over to the filing gate; no such card exists today (3.8a), and the terminal parity of AC6 would not cover it.
- Safe default until the answer (r4.1): the table of 405-DESIGN.md 3.12.7 (3.8a). It and rule C1 agree while the switch is off.
O9 (new in r4.1; slice 404-L, section 3.17). Recommendation: yes, add these sentences as written.
- Picture: the rule book of the project still says "when Theo cannot answer, Larry refuses". Your ruling of 2026-11-27 says: a method that has its own text runs anyway, and says where the steps come from. 404-L writes the new rule next to the old one. The old sentences stay, because they are still true for a plain question to Theo, and because tests hold them in place.
- Question: do you approve the new decision row 18 and the 3 added sentences of section 3.17 (in .claude/includes/decisions.md, in the project CLAUDE.md at 2 places, and in the Larry voice skill)?
- Why it matters: without them the rule book and the 2 pilot methods say opposite things on main.
- Safe default until the answer: 404-L is planned and built on its branch; it does not merge, and so S5 does not merge.

O10 (new in r4.1; plan gap G28, section 3.16). Recommendation: for the first cut, file nothing from a method that stops half way, and say so in one plain line; take the save of each step as a later stage (plan 404.1).
- Picture: a method is a walk of several steps, and MindrianOS saves the work once, at the end, after your click. If you stop at step 3 of 5, or the program closes, the answers you gave are in the chat and not in your room. Today the design tells you that in one line and starts the method again from step 1 when you come back.
- Question: is that enough for the first cut, or must a stopped method file what you answered so far, with the open steps listed?
- Why it matters: the second answer needs a new "stop" move in the method card (a change in the 405 contract before slice 13 is built) and a rule for a file that holds half a method. The first answer ships now and loses nothing that was filed.
- Safe default until the answer: the first answer (rule S of 3.16). Nothing that was filed is ever lost or doubled in either case.

## 10. After Phase 404: plan 404.1 (rollout) and how a later command joins

Phase 404 is done when AC1 to AC25 hold for the two pilots (AC19 is owned by slice WS-L and is a gate of the chat cut, not of S7). Plan 404.1 is a separate plan with its own criteria and gates. It starts after 405 slice 11 passes (the two pilots in the chat).

How a command joins the recipe path (the same 6 steps for every command):
1. Coverage: 404-COVERAGE.md has a row for its primary framework on both routes (steps, status, flow kinds), and the result of the G-PWS check for that method (predicates with file and heading of the PWS source). The result sets `play`: exit 0 gives `theo_first`, exit 1 or 2 gives `own_text`. Under OR-30 the command also needs its own text complete enough to run alone (the recipe table test, 3.3).
2. Declaration: `hitl_stages` from `deriveStages` on its fixture; the backfill entry.
3. One row in data/framework-recipes.json, with `chat_play: 'own_text'` until the chat route switch conditions of 3.3 hold. The own text file passes the loader contract of 3.3b; the text edit per file is in 405-WORKING-SET-DESIGN.md b.1.
4. The thin body (3.10) and the mirror.
5. Fixtures, the parity and declaration tests (data-driven: one test file reads the recipe table; no test file per batch), and the eval cases; AC15 for that command.
6. Live traces on both routes that pass the scorer.

Criteria of 404.1, to be fixed in its plan: the full coverage count of the 38 registry frameworks (moved out of S0); the list of commands in order of user value; a batch size (owner item O3, asked then); a chat pass line for bytes (after O2); the end count (every command whose own text is complete enough to run alone; Theo steps that agree with the PWS source decide only `play`, never whether the command joins). Gates per batch: the scorer green on live traces of both routes; the count pins of 3.11 moved and stated; no new contract field.

A command that is not a framework walk (the OR-26 class, file-meeting first) does not join through this path. Its design is in the 405-MCP-PARITY files. If that design gives it staged moments, it declares `hitl_stages` and emits contract v2 objects like a recipe, and plan 404.1 takes it only when the parity design names it.

## 11. Minors

| Id | Outcome |
|---|---|
| D-m1 | FIXED with F4 (3.2) |
| D-m2, CD-m2, ZO-m3 | FIXED with F16: the shim writes nothing; `sessionRoomShape` is not needed (r3: Larry reads the binding, rule E4) |
| D-m3, CD-m6 | FIXED: the marker check is tested with the variable set; no slice dependency (3.7) |
| D-m4 | FIXED with F20: the cap comes from the measure (AC15) |
| D-m5 | FIXED: the result carries `step_text`, `ask` and `floor_text` built by code; the eval checks the path, not bytes of prose (3.12) |
| IR-N1 | FIXED: the validator is named (section 5) |
| IR-N2, ZO-m4 | FIXED: decided, gap recorded, lint change to 401 (3.7) |
| IR-N3 | FIXED: AC10 excludes the heading |
| IR-N4 | FIXED: the R2 once-rule is tested in the shim test (AC9) |
| IR-N5 | FIXED: S7 files the Theo request |
| CD-m1 | FIXED: no `approve_label`; the folder is in the header (3.5) |
| CD-m3 | PARTLY: fixed section names removed; the path rule of artifact_file is a plan-time read (3.9, UNVERIFIED) |
| CD-m4 | FIXED: the recipe passes a header; the bound is `USER_VERB_CAP` 5 (3.5); a choice of more than 5 steps is refused by the planner as `bad_flow` |
| CD-m5 | FIXED: duplicate step titles get the suffix " (step n)" in the reader (`uniqueStepTitles`, steps.cjs; r4.1 [G9]), so no renderer drops one (shape-f8-renderer.cjs:83); AC3 tests it |
| CD-m7 | FIXED with F11 |
| CD-m8 | FIXED: the table row and note (3.11) |
| CD-m9 | FIXED: the comment line number (3.6) |
| CD-m10 | FIXED in 404-RESEARCH.md (R-11.15) |
| ZO-m1 | FIXED: S0 is 2 rows; the full count moves to 404.1 |
| ZO-m2 | FIXED with F14 |
| ZO-m5 | FIXED: AC16; the rollout test is data-driven (section 10) |
| m1 to m6 (round 2) | FIXED: see the table of section 0a |

## 12. For the plan step

r4.1 resolves the 31 plan-step gaps (section 0c). What a planner can plan now:

| Slice | Plan | State after r4.1 | What it still waits for (a build order, not a design gap) |
|---|---|---|---|
| S0 | 404-00 (written) | READY after one edit: the script paths (G2) | a session with Theo reachable for Task 2 |
| S1 | 404-01 (written) | Part A READY after the edits of section 0c; Part B waits | Part B: 405 slice 13 (plan.cjs, run-sequence.cjs) |
| S2 | 404-02 (written) | written; the reason list has 14 entries | 405 slices 12 and 13; the export of note X-404-12 point 4 |
| S3 | 404-03 (written) | Part A READY (the guard arm, with the export line of G12). Part B is no longer blocked: rule H is the one rule | Parts B and C: S1, S2, 405 slice 10 |
| 404-L | none yet | CAN BE PLANNED NOW: section 3.17 is its design | S1 Part A on its base; owner item O9 before the merge |
| S5 | none yet | CAN BE PLANNED after the 404-L plan exists. No design gap is left: G3, G14, G15 and G16 are fixed; points 3 and 5 of note X-405-2 are applied (3.4, 3.10); the mirror carries the own text for both SP1c verdicts (3.8 item 7); AC15 (a) is a gate with a printed budget | the build of S3 Parts B and C; 405 slices 3, 10 and 13 on the base; F1, WS-X9 and 401 slices 1, 3, 5 before the merge; the owner reads the 2 own texts (OR-32) |
| S6 | none yet | CAN BE PLANNED after the S5 plan exists. No design gap is left: the state table (3.3a), rule T1 and the trace schema (3.12) are fixed | S5 built; persona slice PS-4 on the base for tests/test-404-start-cases.cjs |
| S7 | 404-07 (written) | Part A READY after the edits of section 0c | Part B: S6. Part C: S5, S6, 405 slice 2 |

What the S5 planner needs to read first, in this order: this file sections 3.10, 3.11 (rule A), 3.16 and 3.17; the 404-L plan; the plans 404-01 and 404-03 for the result fields and the function names; 405-DESIGN.md 3.12.3 (`framework_play`, form 1) and 3.12.6 (note X-405-2); 401-F1-PLAN-r2.md lines 130 to 135 (the grant sets). What the S6 planner needs to read first: 3.12; 405-PERSONA-DESIGN.md r2.2 5.3 and 5.4; the S5 plan (the 2 own fixtures, the pilot rows); plan 404-07 Part B (the reducer and its trace schema).

Owner items: O6 (the theo-context change; built on a local branch under OR-50, not pushed), O7, O8 (one question with O16 of 405), O9 (the canon sentences of 404-L), O10 (a method that stops half way). No slice waits for O6, O7, O8 or O10: each has a safe default that holds in the build. O9 holds the merge of 404-L and of S5, not their plans and not their build.

Open and marked in the text: the theo-mcp field names and the `stepId` pattern match (S0); the storage form of the technique moment in a corrected Theo row (RC2); whether the deployed theo-context server equals the checkout that was read, and whether `framework_cards` is deployed (R13); whether slice 13 exports a route driver for a test (X-404-12 point 4); the result of `artifact_file` for a key with another payload (X-404-10 point 2); whether `injectArtifactId` and the filing gate accept the section names `challenge` and `root-cause` without a flag (3.9; the S5 plan runs it on a fixture room); whether the tracked copies of the Larry voice skill under dist/ are build output (3.17); the form of an Appendix D entry (3.17); whether the Claude connector validator accepts an enum of 427 names (O6 point 4).

Notes to the other designs, all with exact text in 3.15 and none asking for a Shape F field: X-404-4 (persona; r4.1 text), X-404-9 (405: rule H), X-404-10 (405: the write key, and the stop move only after O10), X-404-11 (402 lens), X-404-12 (405: the 2 open notes, the one-card rule, the route driver). X-404-2, X-404-3, X-404-6 and X-404-7 stand as recorded.

If one more narrow review is run, the sections to read are 0c, 3.3a (the reason records), 3.7 (rule H and the seams), 3.11 (rule A), 3.12 (T1, T13, T14, the start cases), 3.16, 3.17, section 9 (O9, O10) and AC7, AC23 to AC25.
