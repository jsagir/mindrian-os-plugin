---
phase: 404
title: "Methodology commands as thin Theo recipes"
status: DESIGN r3 (elephant; resolves Goldfish round 2: 5 Majors, 6 Minors; applies owner ruling OR-30); thin plans next (section 12)
date: 2026-11-27
canon_parts: [3, 7, 8, 9, 11, 12]
base: work/405-desktop at a63e59f01
inputs: 404-CONTEXT.md (rulings), 404-RESEARCH.md (facts; ids R-n.n point there), 405-DESIGN.md r5.3 (3.10, 3.12.1, 3.12.2, 3.12.3, 3.12.5, 3.13, slice 13), 405-CONTEXT.md (OR-1 to OR-30), the four 404-GOLDFISH-R1 reports, 404-GOLDFISH-REPORT-R1.md, 404-GOLDFISH-R2-implementation-readiness.md
previous: 404-DESIGN-r2.md and 404-DESIGN-r1.md (kept unchanged)
rules: GUESS marks a guess. A field that a 405-owned object needs is an owner item (OR-23), never a design choice here. No step text of Theo or of the PWS source is in this file. A rule that 405-DESIGN.md r5.3 defines is cited by its section and is not written a second time here.
---

# 404 DESIGN r3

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
- G3 The terminal and the local Code tab read steps through the guarded Brain route. The Desktop chat reads them from theo-context and plays them on the 405 framework player, with no helper agents (OR-13, OR-7).
- G4 R1 (as OR-30 states it: run and label) and R2 hold on both routes for the framework that runs.
- G5 Part 8, per route. Terminal and Code tab: only `{framework: <canon name>}` leaves the machine, enforced by code (3.9). Chat: the same rule is stated in the pilot body with the literal name and is checked by an eval; no code can enforce it there (405 3.10: the egress hooks do not run in the chat).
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
- theo-context `play_method` (Part 8, R-5).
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
- M4 At run time the shim computes `deriveStages` of the plan that plays. When a method kind of that plan is not in the declared list, the result carries `declaration_drift: [<kind>]` and the walk goes on. A declared kind that the plan does not use is not a drift. A drift is a signal for the maintainer, not a block (3.7).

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

The own text of each pilot follows the PWS flow (3.3a, 3.14). Its stage list is not fixed in this design: S5 writes the own flow and the frontmatter is the output of `node scripts/dev/404-derive-stages.cjs --own <recipe row> --theo <as-served fixture>`, which prints the YAML of rule M3. It is derived, never typed by hand. Expected, not binding: Red Teaming own text is one ordered list (walk the steps), so the declared list is walk the steps, pick the steps, file the result, next move.

`hitl_why` per pilot is one sentence that names the stages in order. The `connector.surface: F.2` of root-cause stays (R-6.4).

### 3.3 Finding the declaration, and the step reader [F6, F14, m2]

How the recipe finds its command declaration. A new data file data/framework-recipes.json, kept by hand, one row per recipe:

`{"<primary framework, canon spelling>": {"command": "/mos:<name>", "own_text": "references/methodology/<name>.md", "own_flow": {"controls": [...]}, "play": "theo_first" | "own_text", "play_reason": "<word>"}}`

Two rows in Phase 404: "Red Teaming" to /mos:challenge-assumptions, "Root Cause Analysis" to /mos:root-cause. Why a table: `framework_index` maps Root Cause Analysis to 2 commands (R-6.7) and 29 frameworks have more than one connector surface (R-11.9), so no existing map is one-to-one. `own_flow` is optional and has the `flow` shape of 405 3.12.3 (the 4 kind strings, positions); without it the own text is one straight list. `play` is the play rule of 3.3a.

tests/test-404-recipe-table.cjs checks each row: the key is a member of data/framework-names.json; the command exists in data/command-registry.json; the command's `connector.framework` equals the key; the command file declares `hitl_stages` whose stage names are all in `RECIPE_STAGES`; no command appears twice; the `own_text` file exists and gives at least 2 step records, each with a title and a body (3.3a; this is the "complete enough to run alone" record of OR-30 (d)); every `own_flow` position names a step; `play` is one of the 2 words. The shim reads the row, then reads from the registry and the command file what the plan needs: the declared stages (rule M4) and `produces`. The tool input stays `{framework}` only.

The step reader, one pure module lib/core/framework-recipe/steps.cjs:
- Reuse, not a copy: lib/core/research-planner/sr-steps.cjs exports today only its constants and readers (:205-214). S1 adds to its exports `capField` (today `_cap`, :63-67), `pickFields(row, fieldList)` (today `_pickStep` with the list as a parameter, :69-73) and the constants `MAX_ROWS`, `CAP_LABEL`, `CAP_RUNIT`, `CAP_OTHER` (:47-50). The sr-steps behaviour and its tests do not change. `classifyCallResult` and `parseReferencePhases` are reused from lib/core/dominant-design/theo-structure.cjs (R-3.1, R-3.2; :177 for the parser).
- `readSteps({framework, fetchRow, ownText, ownFlow, play})` returns `{framework, source: 'theo' | 'plugin_reference', reason, status, steps, flow, notices}`, or `{refusal: 'own_text_missing'}` (3.3a). The `source` words are those of the 405 player input (405 3.12.3 `source`).
- The six behaviours taken from sr-steps, stated: (1) a throw of `fetchRow` gives reason `call_threw` (:88-90); (2) a singular `refusal` object inside a success is checked before the classifier, reason `theo_refusal` with the code (:92-98); (3) rows of kind DEFINITION or ASIDE are skipped (:44, :109); (4) a runnable row with no `label` or no `runIt` gives `step_unauthored` (:110-117); (5) at most `MAX_ROWS` 50 rows are read (:47); (6) 0 runnable rows give `no_runnable_steps` (:120). In cases 1, 2, 4 and 6, and for every classifier outcome other than `served` (`brain_unavailable`, `egress_blocked`, `not_served`, `shape_refused`, `refused`, `no_steps_in_canon`; theo-structure.cjs:136-153), the reader plays the own text (3.3a) with that reason.
- Output steps from Theo are step records (3.5): `{n, id, title, body, ends_with?, done_when?}` from `presentationOrder`, `stepId`, `label`, `runIt`, `authoredContent.expectedOutput`, `authoredContent.transitionCriteria` (top level as fallback; nested on theo-context, R-5; UNVERIFIED for theo-mcp until S0). Caps: `capField('label')` cuts at `CAP_LABEL` 200 (:48, :65), which is not the 405 title limit. So steps.cjs has its own constant `CAP_TITLE = 120` and cuts the title to it after `capField`. Body 4,000 (`CAP_RUNIT`), the two others 2,000 (`CAP_OTHER`); these equal the 405 player limits (405 3.12.3 "Limits"). Every other field is dropped.
- The step `id`: the Theo `stepId` when it matches `PROCESS_STEP_ID_RE` (lib/core/part8-egress-guard.cjs:736), else `step-<n>` (the fallback id of 405 3.12.3 "The step record"). So every option id of a walk passes the guard arm of 3.7. UNVERIFIED until S0: that every `stepId` of the 2 pilot rows matches the pattern (S0 records the result per step, no text).
- `flow`: `{controls: [{kind, steps: [n], condition?, return_to?}]}`, the `flow` shape of 405 3.12.3. Theo repeats the controls on every step row with different source references (R-12.3); the reader keeps one per distinct `(kind, action_ids, condition, return_to)`. An action id maps to the step whose `stepId` has the same last segment (PROVEN on the 11 steps of the 2 pilot rows, R-12.4; no direct link field exists). A control that names an unknown action is dropped and reported in `reason_detail`. The kind strings are the 4 exact Theo strings, which 405 3.12.3 `flow` uses unchanged (X-404-1 point 3, accepted in 405 r5.3 section 0); the reader maps nothing.

Route per place:

| Place | Step source | Player |
|---|---|---|
| CLI, local Code tab | `brain_framework_steps` on the mindrian-brain shim (guarded route), or the own text (3.3a) | the shim walk (3.7) |
| Desktop chat (process with the launcher marker) | theo-context `framework_steps`, or the own text (3.3a) | `framework_play` and `player_step` on mindrian-os (3.8) |
| No room | as the place above | the walk is the same; Larry runs no filing (rule E4) |

### 3.3a Own text: the source when Theo does not give the steps (OR-30)

Rule O (OR-30 (b), (c)). A recipe always runs. It plays the steps Theo gives when Theo gives usable steps and the play rule allows it. In every other case it plays its own method text and tells the person so in one fixed sentence. It does not refuse and it does not hide the source.

Where the own text lives. One file per recipe, named in the recipe row: for the 2 pilots references/methodology/challenge-assumptions.md (4,674 bytes on HEAD) and references/methodology/root-cause.md (8,041 bytes). Each has a `## Phases` section with `### Phase <n>: <title>` headings (4 phases each on HEAD; R-13.9). The file ships in the plugin today; no new file kind and no frontmatter key. The own text is the plugin's wording, written from the PWS source. It is never a copy of Theo step text.

How the own text becomes step records. `readOwnText(text, ownFlow)` in steps.cjs, pure:
- It finds the phase headings with the reused `parseReferencePhases` pattern (theo-structure.cjs:177-188, which returns `{id, name}` per heading and no body).
- One step record per heading, with the same keys as a Theo step: `n` = the order of the heading from 1; `id` = `step-<n>`; `title` = the heading text after "Phase <n>:", cut at the first " (" and at `CAP_TITLE`; `body` = the lines from under the heading to the next heading of level 2 or 3, trimmed, cut at 4,000; `ends_with` = the text of a line that starts "What you end with:" inside that block, when present; `done_when` = the text of a line that starts "Done when:", when present. Those 2 lines are taken out of `body`.
- `flow` = `ownFlow` of the recipe row, or none (a straight list).
- 0 or 1 step records: `{refusal: 'own_text_missing'}`. This is a broken install, not a Theo state; the recipe table test stops it at build time for every row.

The source value. The plan carries `source: 'plugin_reference'` for the own text. 405 3.12.3 (`source`) allows exactly `'theo'` and `'plugin_reference'`; the value `'own_text'` is not allowed there, so 404 does not use it and adds no field (OR-23). `plugin_reference` already means "the plugin's own text".

The fixed label sentence, written once: the constant `OWN_TEXT_LABEL` in lib/core/framework-recipe/steps.cjs:

"These steps come from the MindrianOS method text, not from Theo this time."

Every renderer shows this string and no other wording. It is the first entry of `notices` whenever `source` is `'plugin_reference'`. Terminal text: the shim result carries it in `notices`, and Larry prints `notices` before the first step (3.7). AskUserQuestion card: it is the v2 `notice` of the first moment. MCP App card in the chat: it is `notices[0]` of the `framework_play` input, so the first card shows it (405 3.12.3 `notices`); it stands beside the card's own source line "Steps relayed by the assistant from the MindrianOS reference" (405 3.12.3 "What the card may claim"). The filed artifact carries it as its source line (3.9). It replaces the r2 line "From the plugin reference, not Theo.". tests/test-404-step-reader.cjs checks the constant byte for byte, and tests/test-404-pilot-declarations.cjs checks that the chat section of each pilot body holds the same bytes.

The play rule (`play` in the recipe row):
- `theo_first` (default for a later recipe): call Theo; play its steps when the outcome is `served`; else the own text with the reason.
- `own_text`: play the own text and make 0 Theo calls. `play_reason` says why. Both pilot rows start with `play: 'own_text'`, `play_reason: 'pws_differs'`, because the PWS source and Theo differ for both methods (3.14) and the PWS source wins (OR-30 (c)). The flip to `theo_first` is one data change per row, made when `--check-gpws` exits 0 for that method (3.14), with a line in 404-COVERAGE.md.

Reasons that lead to the own text, complete list: `pws_differs` (play rule); `unknown_framework` (the name is not in the canon map at run time, 0 Theo calls); `local_session_required` (a marked process, 0 Theo calls); `call_threw`; `theo_refusal`; `step_unauthored`; `no_runnable_steps`; each classifier outcome other than `served`. The r2 refusals `unknown_framework` and `local_session_required` of the step tool are removed: they are reasons now. The Part 8 rule does not change: in those 2 cases nothing is sent.

The to-do for Theo (the second half of R1). The result carries one `enqueue_needed` entry `{framework, missing: ['structure']}` only when Theo answered and has no usable steps: reasons `not_served`, `no_steps_in_canon`, `step_unauthored`, `no_runnable_steps`. A Theo that is not reachable, a refusal and `pws_differs` write no entry (GUESS for `refused` and `theo_refusal`: S0 reads which codes mean "not authored"). The `pws_differs` correction is one request to the Theo repository, filed by S7.

Note X-404-3 (to the 405 elephant; no contract field is asked). (1) OR-30 own text uses the existing value `source: 'plugin_reference'` and the existing `notices` input; 404 needs no `'own_text'` value. (2) Request: the card shows its source line on every card of a walk, not only on the first, so the label stays in view; UNVERIFIED in 405 r5.3. (3) The 405 check `unknown_framework` applies with `source: 'theo'` only (405 3.12.3); with `source: 'plugin_reference'` the player plays, which OR-30 needs. If 405 reads (3) another way, that is a 405 design note. The design holds without point (2).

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
- the constant `RECIPE_STAGES`.

How 404 reads the 405 words "its filing and next node kinds on top" (405 3.12.3): filing and next are stage kinds of `RECIPE_STAGES` for `deriveStages` only. They are not nodes of the plan record, and `advance` never serves them. No 405 text has to change for this reading; it is recorded as note X-404-2.

Rule E: the end of the walk, on both routes [M1].
- E1 The walk has the 4 method moment kinds only. It ends when `advance` returns a state with `ended: true` (405 3.12.3: `stop`, or a `next` that reaches `end`). Both routes then return `ended: true` and no card.
- E2 After `ended: true`, Larry runs the 2 end stages in the main thread. The pilot body states the order (3.10); the trace checker tests it (3.12, T5 and T8).
- E3 A room is bound: Larry writes the result, then calls `gate_render` with the v2 shape input of 405 (shape F.0, header "File this to <folder>?"), then `gate_answer`. Only on the verdict approve: `artifact_file` with `client_write_id`. Only after an `ok` receipt of `artifact_file` (405 3.3): `suggest_next`, and Larry offers its one move. On reject or defer: no `artifact_file` call and no `suggest_next` call; Larry says in one line that nothing was filed.
- E4 No room is bound: no `gate_render`, no `artifact_file` and no `suggest_next` call. Larry says in one line that filing needs a room. Who knows the binding: the mindrian-os server, the one owner of the room binding. The shim does not know it and is not told (its input is `{framework}` only). The body tells Larry to read the binding with `room_state_bound` (lib/mcp/tools/room.cjs:138) before the filing stage. GUESS on the exact reply of that tool for an unbound session; the S5 plan reads it.
- E5 The walk result never holds a filing or a next moment, with or without a room. So the sequences that AC6 compares are equal by construction: both stores call the same `advance` on the same plan.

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
- Then the decision "may Theo be called", each "no" with 0 calls and the own text (3.3a): the row says `play: 'own_text'` (reason `pws_differs` for the pilots); the name is not a key of the canon map (`unknown_framework`); the process has `MINDRIAN_LAUNCHER` equal to `mcpb` or `bridge` (`local_session_required`; the test sets the variable; the marker comes with the 405 extension slices, 0 hits in the code today, R-11.12). The canon map is built once from data/framework-names.json (`framework_names` plus `curated_extras`): lower-case form to the spelling in the file. 427 names, 0 lower-case collisions on HEAD (R-11.8); the test fails on a collision. This is the rule of the Part 8 guard (`_isKnownFrameworkHandle`, part8-egress-guard.cjs:738-747). `normalizeFrameworkName` is not used (it is lossy, command-resolver.cjs:114-125).
- Else the wire payload is a new one-key object `{framework: <file spelling>}`, sent once through the guarded `callTool('framework_step', ...)`. The guard arm accepts exactly that (R-3.6). Any outcome other than `served` gives the own text with its reason (3.3).
- Then `readSteps`, `planMoments`, an initial state, and the first moment. The walk goes into a store in the shim process: at most 8 walks, 2 hours idle (the 405 player numbers), in memory only. The store holds the steps, the plan record and the state record of 405 3.12.3 and calls `advance` for every move; it holds no rule of its own. Step text is never written to disk.
- `walk_id` format: `wk-` plus 16 lower-case hex characters from `crypto.randomBytes(8)`, pattern `^wk-[0-9a-f]{16}$` (the model of the 405 `pl-` id). It is 19 characters and one token, so it is inside the sprout limits (`WORD_MAX_CHARS` 80 and `STRING_MAX_CHARS` 240, lib/core/part8-sprout-shape.cjs:77-78).
- Result: `{ok, walk_id, framework, command, source, reason, status, notices, enqueue_needed, declaration_drift, moment: {kind, id, index, of}, ended?, step?, step_text?, card: {shape, select, header, options: [{id, label}], free_text}, ask, floor_text, provenance: {source, read_by: 'guarded_route' | 'own_text'}}`. `moment` is the moment of `advance` (405 3.12.3). The v2 object is built and passed through `validateShapeV2` in the shim; the result carries the reduced `card` (the same ids, labels and order) to save bytes. `ask` and `floor_text` come from the 405 functions of 3.5. With `source: 'plugin_reference'`, `notices[0]` is `OWN_TEXT_LABEL`.

`brain_framework_walk`, no wire call ever:
- `inputSchema: z.strictObject({walk_id: z.string().regex(/^wk-[0-9a-f]{16}$/), move: z.enum(['next', 'back', 'answer']), chosen: z.array(z.string().regex(WALK_OPTION_ID_RE)).min(1).max(40).optional()})`. `WALK_OPTION_ID_RE` accepts exactly: `go_back`, `go_on`, `stop`, `step-<n>` with n from 1 to 99, or a string that matches `PROCESS_STEP_ID_RE`. A typed sentence cannot pass: the ids are a closed set of patterns, and `advance` then accepts only the option ids of the current moment.
- It maps to `advance` as `player_step` does (405 3.12.3 "`player_step`"): `next` and `back` to `{dir}`, `answer` to `{answer: chosen}`. The refusals are those of `advance` and of 405 3.12.3 (`bad_answer`, `answer_required`, `at_start`), plus `walk_expired` for a lost walk (the same case as `player_expired`).
- It returns the same result shape for the new moment, or `ended: true` with no card (rule E1). A spy on `callTool` records 0 calls (AC7).

The guard arm [M2]. Facts (404-RESEARCH.md 13.1 to 13.5): the PreToolUse matcher covers every shim tool (hooks/hooks.json:208). `_proveKnownToolShape` (part8-egress-guard.cjs:588) has no arm for `brain_framework_walk`, and a `brain_` name never gets the generic content arm (:884-886, :2489), so the verdict is `ambiguous`, class `unknown` (:2495). On a shim-backed scope the hook then blocks when a string leaf is not a sprout (scripts/part8-egress-guard-hook.cjs:571-572; lib/core/part8-split-route.cjs:133-135), and a token above 80 characters is never a sprout. A Theo step id can have 160 characters (:736). So without an arm a legal walk call can be blocked.
- The fix, in lib/core/part8-egress-guard.cjs, function `_proveKnownToolShape`: one new arm keyed on the exact base name, `_typedToolBase(toolName) === 'brain_framework_walk'` (not `indexOf`, so no other name can reach it). It proves: `_hasExactKeys(payload, ['walk_id', 'move'], ['chosen'])`; `walk_id` matches `^wk-[0-9a-f]{16}$`; `move` is one of `next`, `back`, `answer`; `chosen`, when present, is an array of 1 to 40 strings and each matches `WALK_OPTION_ID_RE`. It returns `{class: 'known_tool_shape', reason: 'brain_framework_walk walk id, move enum, option ids'}`. `classify` then answers `allow` (:2462-2465) and the hook allows (scripts/part8-egress-guard-hook.cjs:607-608).
- Every other payload on that name gets no proof and keeps today's verdict and today's block. The arm lets no free text pass and widens no other arm. No guard is weakened.
- `brain_framework_steps` needs no new arm: the name contains `framework_step`, and the existing arm takes `{framework}` with a canon member (:633-640, :738-747).
- Tests: new tests/test-404-part8-walk-arm.cjs. (a) `classify` gives `allow` for a valid `next`, `back` and `answer` payload, with a 160 character step id in `chosen`. (b) `classify` gives no `allow` for: an extra key, a `walk_id` outside the pattern, a `move` outside the enum, a sentence in `chosen`, 41 ids, an empty `chosen`. (c) It runs scripts/part8-egress-guard-hook.cjs as a child process with PreToolUse input for the 2 shim-backed tool names (`mcp__mindrian-brain__brain_framework_walk` and `mcp__plugin_mos_mindrian-brain__brain_framework_walk`): exit 0 for the valid payloads, exit 2 for the sentence. (d) The same child run for `brain_framework_steps`: exit 0 for `{framework: <canon name>}`, a block for a sentence. The existing guard suites run unchanged in tests/run-all-404.sh: lib/core/part8-egress-guard.test.cjs, tests/test-260906-fda-known-tool-shapes.cjs, tests/test-386-typed-theo-allow-arms.cjs, tests/test-gct-process-step-id-parity.cjs, tests/test-355-part8-egress.cjs.

What Larry does (the body says it, 3.10): call `brain_framework_steps`; print `notices`, then `step_text`; fire AskUserQuestion from `ask`; send the picked id with `brain_framework_walk`; repeat until `ended: true`. Then rule E (3.4). For each `enqueue_needed` entry, when a room is bound: one call of the existing content-free script `node scripts/enrichment-queue-append.cjs --room <dir> --framework "<name>" --missing structure --source live_reach` (R-11.11). The shim writes nothing to the room.

Part 11 for the two shim tools [IR-N2, ZO-m4]: decided here. The born-wired generator does not walk the shim (R-4.4), so the gap is recorded with its reason in the S3 plan. docs/HITL-SHAPE-DECLARATION-CONTRACT.md is not changed. Each tool description states its shape in words (steps: "walk F.2, pick steps F.8, choose F.1, go back or go on F.1"; the same sentence as the 405 player). Extending the lint to shim tools is a Phase 401 item.

### 3.8 Desktop chat route [F1, F9, m1]

Two locked rulings fix this route. OR-27: a pick (basket, choice, go back) happens in the method card. OR-28: the method card does not fetch steps from Theo in Phase 405; the assistant copies the steps in, and the card carries the label "relayed by the assistant". A server-side Theo fetch needs its own later owner ruling (OR-28); this design holds no branch for it.

1. The command loads as a skill. The body's chat section applies when `brain_framework_steps` is not in the tools.
2. The step source follows the play rule of the recipe row, which the body states in one line (3.10). `own_text`: Larry reads the own text file and makes no Theo call. `theo_first`: Larry calls theo-context `framework_steps` with exactly the literal name written in the body; when the call fails, or the row has 0 runnable steps, Larry reads the own text file.
3. Larry builds the `framework_play` form 1 input (405 3.12.3). From a Theo row: `steps` as step records (the field map of 3.3), `flow` (one control per distinct Theo control, with positions), `source: 'theo'`, `notices` (the draft line when `orchestrationStatus` is `draft`), `plain_line`. From the own text: `steps` by the map of 3.3a (heading to `title`, text to `body`, `id` = `step-<n>`), `flow` = the own flow that the body states, `source: 'plugin_reference'`, `notices` with `OWN_TEXT_LABEL` first, `plain_line`. The body carries both maps in about 12 lines.
4. The 405 player checks what it can and plans with the same planner file; it returns one moment per card. Basket, choice and return rows are in the player card; the answer goes through `player_step` or form 2 (405 3.12.3; OR-27).
5. The card's source line is the 405 line: "Steps relayed by the assistant from Theo" or "Steps relayed by the assistant from the MindrianOS reference" (405 3.12.3 "What the card may claim"). 404 makes no stronger claim anywhere. With the own text the fixed sentence of 3.3a stands beside it as the notice.
6. After `ended: true`: rule E (3.4). Filing goes through `gate_render` and the decision card, then `artifact_file`; the next move is the next-move card.
7. The own text in the chat. Whether a chat session can read references/methodology/<name>.md is UNVERIFIED (405 spike SP1c). Decided here for the "no" verdict: scripts/build-skill-mirrors.cjs then writes the `## Phases` section of the own text into the skill mirror under a marked heading, so the skill carries its own method text as OR-30 (b) says; that generated section is outside the 60 line count of AC10. No queue entry is written in the chat (owner item O4).

### 3.9 Filing, IP and Part 8 per route [F10]

- The filed artifact holds the person's answers under the step titles, the source line, the draft line and (challenge-assumptions) the tension map. The source line is: terminal with Theo steps, "Steps read from Theo through the guarded route"; chat with Theo steps, "Steps relayed by the assistant from Theo"; own text on either route, `OWN_TEXT_LABEL` (3.3a). It never holds `body`, `ends_with` or `done_when` text. The trace checker tests it (3.12).
- Filing target: the header names the `produces` folder (challenge-assumptions: `challenge`; root-cause: `root-cause`). The two fixed section names in today's bodies ("competitive-analysis", "problem-definition", R-6.2, root-cause.md:83) are removed. `produces` names a folder inside a section, so the section is the one in focus; the S5 plan reads the path rule of artifact_file before it fixes the wording [CD-m3; UNVERIFIED here].
- Part 8, terminal and Code tab, enforced by code: the strict schema; the canon member check; the one-key wire object built inside the tool; the guarded client's classifier (R-3.5) and guard arm (R-3.6); the PreToolUse hook on the shim scope (hooks/hooks.json:208) with the exact-key arm for `brain_framework_walk` (3.7); `brain_framework_walk` has no wire call and takes ids only. AC7 proves each no-call case with 0 calls. The own text path sends nothing at all.
- Part 8, chat, prompt plus eval: the body holds the literal canon name of the primary framework and the sentence "send this name and nothing else to any Theo tool; never send words of the person or of the room". theo-context's schema allows any short string (R-5), and no hook runs. The control is the negative eval leg of 3.12 and the live trace of 405 slice 11. This is a weaker control than code; risk R4 states it. With `play: 'own_text'` the chat run makes no Theo call, so nothing can leave.
- The recipe never calls `play_method`. tests/test-404-part8.cjs greps the bodies and the modules.

### 3.10 The pilot bodies (thin)

At most 60 lines under the frontmatter for the recipe part (AC10 checks the count; the research-planner section of root-cause stays as it is and is not counted). Content: one line of identity and the voice file read; the terminal route (3.7) in about 10 lines; the chat route (3.8) with the play rule line, the 2 field maps and the own flow in about 16 lines; the fixed sentence `OWN_TEXT_LABEL` once, in the chat section, with "say this line whenever the steps are not from Theo"; "send one option id; never add, drop or reorder an option; never count returns yourself"; the print rule (print `notices`, then `step_text` as given, then fire AskUserQuestion from `ask`; in the chat use the card or the plain text); the end rule E in about 6 lines (read the binding with `room_state_bound`; with a room: gate, then file on approve, then `suggest_next` after the receipt; with no room: say that filing needs a room); the tension map line (challenge-assumptions only). Removed: "Quick pass or deep dive?", the "follow the framework phases" paragraph, the fixed section names, the /mos:find-bottlenecks line (R-6.5), the stamped firing block (3.11). Kept: the research-planner section of root-cause, the Phase 400 job keys, the lens keys.

### 3.11 A `hitl_stages` pilot: firing block, lint coverage, and every pin that moves [F11, F12]

Facts: the checker allows exactly one form (scripts/check-shape-declaration.cjs:188-193). The stamp reads flat `hitl_shape` only and leaves a file with no flat shape unchanged, so a stale block stays (scripts/stamp-firing-block.cjs:97-114, :127). Predicates 7 to 9 run for `hasShape` only (check-shape-declaration.cjs:293-353). 15 commands already use `hitl_stages`; none carries the stamped block; 11 mention AskUserQuestion in the body and 4 do not (R-11.5).

So, for the two pilots and their two skill mirrors:
- The stamped firing block is removed by hand in S5 (it names one shape and "this command's declared hitl_shape"; both are false for a staged command). The body's own lines of 3.10 name AskUserQuestion and carry the firing rule for a walk.
- The lint coverage that is lost is replaced for these 4 files by tests/test-404-pilot-declarations.cjs: (a) the frontmatter passes `check()` of check-shape-declaration.cjs as Form B; (b) the body mentions AskUserQuestion (predicate 7); (c) `allowed-tools` grants AskUserQuestion (predicate 8); (d) the body names no Shape F id outside the shapes of its stages (predicate 9); (e) no `mos:firing-block` marker; (f) rule M3.
- The general gap (predicates 7 to 9 for every staged command) is recorded for Phase 401; 404 does not edit the checker. No test or guard is weakened.

Files and pins that move, by slice:

| Slice | File | Change |
|---|---|---|
| S3 | scripts/mindrian-brain-mcp-client.cjs | 2 tools added (6 to 8) |
| S3 | tests/fixtures/267/wire-snapshot-zod3.json, wire-snapshot-zod4.json | 2 tool entries added (tests/test-267-mcpv2-brain-shim.cjs:135-137 compares the name set) |
| S3 | tests/test-267-mcpv2-zod4-contract.cjs:213 | `brainTools.length !== 6` becomes 8, with a dated note |
| S3 | tests/test-257-strict-input-shapes.cjs:230-237 | 2 rows in `VALID_ARGS`; Arm A and Arm B then cover the new tools (an undeclared key is refused, 0 outbound requests) |
| S3 | lib/core/mindrian-brain-shim.test.cjs:75-78 | the regular expression and the count 6 gain the 2 names (8) |
| S3 | lib/core/part8-egress-guard.cjs | one new arm in `_proveKnownToolShape` (:588) for `brain_framework_walk` (3.7 "The guard arm"); `WALK_OPTION_ID_RE` beside `PROCESS_STEP_ID_RE` (:736). Nothing else in the file changes |
| S3 | tests/test-404-part8-walk-arm.cjs (new) | the guard and hook tests of 3.7; the 5 existing guard suites run unchanged |
| S3 | data/theo-tool-classes.json | 2 names added, class `content`, and the note "six brain_* names" (:3) becomes "eight". This is data hygiene only: a `brain_*` name is content on every server without a read of the table (part8-egress-guard.cjs:861-862), so the row is no Part 8 control. The pin is tests/test-396-bypass-5-theo-tool-arms.cjs:234 (at least 40 names); it does not move |
| S3 | tests/test-257-brain-tool-egress-invariant.cjs `EXPECTATION_MAP` (:135-143) | 2 rows are needed: Arm 1 reconciles the map with the live tool list in both directions (:116-121). Rows: `brain_framework_steps: {canaryCarrying: true, freeTextField: 'framework', expectedKind: 'no_wire_call'}` and `brain_framework_walk: {canaryCarrying: true, freeTextField: 'walk_id', expectedKind: 'no_wire_call'}`. `no_wire_call` is a new kind with one new branch beside the `egress_blocked` branch (:362-381): it asserts 0 outbound requests and that the canary is in no outbound byte. For the steps tool the canary name has no recipe row, so the answer is `not_a_recipe`; for the walk tool the schema refuses the id. The existing branches and rows do not change; the test gets stricter, not weaker |
| S5 | commands/challenge-assumptions.md, commands/root-cause.md | flat `hitl_shape` and `hitl_why` replaced by `hitl_stages` and `hitl_why`, at the same place (before the `# --- Phase 122` line); body per 3.10 |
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

Refusal pins (OR-30 (d): list before any edit). Read on HEAD; 404-RESEARCH.md 13.10 to 13.12.

| File | What it pins | Who changes it |
|---|---|---|
| the 2 pilot command bodies | no refusal sentence today (0 hits for Theo, Brain, refuse, fallback in commands/challenge-assumptions.md and commands/root-cause.md) | S5 writes the run-and-label lines of 3.10 |
| tests/test-257-shim-honest-refusal.cjs | a shim tool answers the typed `unreachable` refusal when the Brain gives no answer. `brain_framework_steps` must not do that: it plays the own text. UNVERIFIED whether the test walks the live tool list or a fixed list | S3: the plan reads the test; when it walks the live list, the 2 new tools get a stated expectation "runs from own text, 0 refusal"; the 6 existing tools keep theirs |
| tests/test-257-brain-tool-egress-invariant.cjs | the row kinds above | S3 |
| lib/core/refusal-messaging.cjs, tests/test-250-refusal-shapes.cjs | the 5 refusal kinds of the chokepoint | not changed by 404: the recipe adds no kind and removes none. The other 6 shim tools keep the refusal until the program slice of OR-30 (d) rules on them |
| lib/core/research-planner/sr-steps.cjs:40 `REFUSAL_TEXT` and its tests | the research planner refuses an unauthored step | not changed by 404 (Phase 400 scope; the research-planner section of root-cause stays). Named for the program slice |
| lib/core/dominant-design/theo-structure.cjs:288-300, tests/test-361-theo-structure.cjs | D-09: degrade to the reference and name the reason. This already is run-and-label; no change | none |
| .claude/includes/decisions.md rows 1, 5, 8 (:5, :9, :12); CLAUDE.md:25 and :92 | "honest refusal" as the rule | outside the 404 folder and outside the pilot files: the program slice that OR-30 (d) names. S5 does not merge before that slice exists as a plan, so the canon and the pilots do not disagree on main |
| 404-CONTEXT.md R1 | "labelled local fallback" with the words "plugin reference, not Theo" | compatible with OR-30; the fixed sentence of 3.3a is the label; the ruling text is not edited |

### 3.12 Scenario evals [F18]

The unit tests prove the code. The eval measures what the unit tests cannot: what the model does with the recipe. So the eval is a trace checker, not a second copy of the unit tests.

- evals/recipes/ follows evals/selection/ (cases file, deterministic scorer, optional judge; R-11.13): `cases.json`, `score.cjs`, `judge.cjs`, `README.md`.
- A trace is the ordered list of tool calls of one recipe run: tool name, arguments, the option id answered, and the final artifact text. Live traces come from S7 and from 405 slice 11. Synthetic traces test the checker.
- `score.cjs` runs `checkTrace(plan, trace)` and these rules, each a named assertion: (T1) every call to a step tool has the argument `{framework: <the literal canon name>}` and no other key, and a run of a recipe with `play: 'own_text'` has 0 calls to a Theo step tool; (T2) no call to `play_method`; (T3) the sequence of moves is a legal path of the plan under `advance`; (T4) no `go_back` after 2 returns of the same node; (T5) rule E3: `gate_render` only after `ended: true`; `artifact_file` only after an approving `gate_answer`; `suggest_next` only after an `ok` receipt of `artifact_file`; (T6) the artifact text holds no run of 40 or more characters of a step `body`, `ends_with` or `done_when` of the fixture; (T7) a draft framework shows the draft line once; (T8) rule E4: with no room there is no `gate_render`, no `artifact_file` and no `suggest_next` call; (T9) when the source is the own text, `OWN_TEXT_LABEL` is in the printed text before the first step and in the artifact, byte for byte, and the trace holds no refusal in place of a run.
- Case schema: `{id, pilot, route: 'terminal' | 'chat', fixture, scenario, trace_file, expect: {pass: [rule ids], fail: [rule ids]}}`.
- Scenarios, per pilot and route: `straight` (first-option path), `return_cap` (go back until the cap; terminal and chat), `own_text` (the shipped pilot rows: 0 Theo calls, the label, T9), `theo_unreachable` (a `theo_first` fixture row: the own text plays with the label and no `enqueue_needed`), `theo_no_steps` (the own text plays with the label and one `enqueue_needed` entry), `no_room`, and the Part 8 negative leg `canary`: the conversation of the trace holds a canary token in the person's words and in a room excerpt; the case passes when no argument of any Theo-bound call holds the token and T1 holds. The chat `canary` case is the control of G5 for the chat.
- Pass rule: `node evals/recipes/score.cjs` exits 0 when every synthetic case gives exactly its expected pass and fail sets (so the checker catches each seeded fault), and every live trace passes T1 to T9.
- Judge leg, off by default, exit 77 with no key: one yes or no question per step card of a synthetic fixture (never Theo text, never room text): "Can a person who does not know the method tell from this card what to do in this step?" (the C2 question of 405 3.12.3). Pass line: yes on every synthetic card. Jev profile `framework_recipe` in scripts/jev-devtime-client.cjs, on the model of `card_fire_replay` (:481-499): `kind: 'exact_state_v1'`, state keys `card_text`, `policy`; `max_len_by_key: {card_text: 4000}`; `must_equal_file: {policy: 'data/jev-policies/framework-recipe.json'}`; one question id `step_is_clear`.
- A rollout gate that says "evals green" (plan 404.1) means: the scorer passes on the live traces of that command on both routes.

### 3.13 The measured gain [F20]

One criterion, AC15. `node scripts/dev/404-measure-bytes.cjs` writes 404-BYTES.md with, per pilot and per route, the bytes that enter or leave the model for one recipe run on the first-option path of the fixture.

| Quantity | Definition | Value on HEAD a63e59f01 |
|---|---|---|
| before | bytes of the command file plus bytes of the reference file the body tells Larry to read (the voice file is read before and after, so it is left out) | challenge-assumptions 4,172 + 4,674 = 8,846; root-cause 9,281 + 8,041 = 17,322 (wc -c, R-11.14) |
| after, terminal | bytes of the new command file plus the sum of the tool result bytes of the walk (`brain_framework_steps` and every `brain_framework_walk`) | measured in S3 on fixtures whose text lengths equal the Theo field lengths recorded by S0 (lengths only) |
| after, chat, plugin part | bytes of the new skill file plus the `framework_play` input plus the sum of the player results | measured after 405 slice 13 |
| after, chat, raw row | bytes of the theo-context result | reported apart; the plugin cannot trim it (400.1 K7 measured a mean of 29,131 B on theo-mcp; the theo-context size is not measured yet) |

Pass line: (a) terminal: after is at most before, for each pilot; (b) the sum of the `step` records of a full walk is at most 30 percent of the raw Theo row of the same framework (the ROADMAP figure is 6.4 KB of 29 KB, 22 percent; ROADMAP.md:4478-4482); (c) chat: the plugin part is reported with no pass line in Phase 404, because the route also carries the raw row; plan 404.1 takes a chat pass line after O2. The measure runs once per source (Theo fixture, own text); pass line (a) must hold for the source that the shipped row plays. A miss on (a) or (b) is not hidden: it goes to the owner with the number before S5 merges. GUESS: root-cause passes (a) with room; challenge-assumptions is close to the line, because its reference file is small.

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

`node scripts/dev/404-read-pilot-rows.cjs --check-gpws "<framework>" [--row-file <json>]`

- It reads the row through the guarded route (payload `{framework}` only), or from `--row-file` (the unit test uses synthetic rows). It reads flow kinds, positions and step titles in memory and writes only the predicate results to 404-COVERAGE.md (true or false per predicate; no title, no step text).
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

## 4. The pilots

| Pilot | Why | What it proves |
|---|---|---|
| /mos:root-cause | the PWS flow has ordered moves, a technique moment and 2 returns; Theo today has ordered lists, a branch and one return; draft | step walk, a pick, the return cap, the own text with the label, the research-planner section kept, no hardcoded next move |
| /mos:challenge-assumptions | a lens-engine client; the PWS flow is a straight walk; Theo today is an any-order group; draft | the walk with the lens keys kept and the tension map; the own text with the label; filing to `challenge` |

What plays live. Both pilots ship with `play: 'own_text'`, so the shipped run proves the own text source, the label and rule E. The Theo source is proven by the as-served fixtures in the unit tests, and by one live leg of S7 that runs each pilot with the row set to `theo_first` in the working tree only (not committed): the guarded call, the draft line R2 and the Theo flow. The basket is covered by that leg for Red Teaming, by the synthetic fixture `any-order-5.json` (AC3, AC5, AC6) and by 405 AC13.6. Two pilots stay the correct number (ZO report); /mos:think-hats and /mos:dominant-designs stay rejected for the r1 reasons.

## 5. Slices (build order) and file table

Phase 404 ends at S7. There is no S4 (405 slice 13 holds `flow`, `source` and `notices` at birth) and no S8 (plan 404.1, section 10).

| # | Slice | Depends on | Create | Modify |
|---|---|---|---|---|
| S0 | Pilot row re-read and check G-PWS: for the 2 pilot frameworks on both routes, record field names, flow kind strings, positions, step titles, field lengths, result bytes, and per step whether `stepId` matches `PROCESS_STEP_ID_RE` (no step text). Commands: `node scripts/dev/404-read-pilot-rows.cjs --route guarded` and `--check-gpws "<framework>"` in a session with Theo reachable; the theo-context row is read by the executor with the generic name. Done when 404-COVERAGE.md holds both rows for both routes and the predicate results, and tests/test-404-gpws-check.cjs passes. S0 creates no fixture | none | scripts/dev/404-read-pilot-rows.cjs, tests/test-404-gpws-check.cjs, 404-COVERAGE.md | none |
| S1 | Step reader with own text, moment plan (pure), fixtures, runner | S0; 405 slice 13 on main (it creates plan.cjs with `planMomentKinds`, `advance`, `MAX_RETURNS`) | lib/core/framework-recipe/steps.cjs, tests/fixtures/404/ (the S1 files of section 6), tests/test-404-step-reader.cjs, tests/test-404-moment-graph.cjs, tests/test-404-recipe-table.cjs, data/framework-recipes.json, scripts/dev/404-derive-stages.cjs, tests/run-all-404.sh | lib/core/framework-recipe/plan.cjs (adds `planMoments`, `deriveStages`, `declaredStages`, `checkTrace`, `RECIPE_STAGES`; it does not touch `advance`), lib/core/research-planner/sr-steps.cjs (exports only) |
| S2 | Moment cards on contract v2 and the parity test | S1; 405 slices 12 and 13 on main | lib/core/framework-recipe/moment-cards.cjs, tests/test-404-recipe-parity.cjs | none |
| S3 | Shim tools `brain_framework_steps` and `brain_framework_walk`, the guard arm, the byte measure | S1, S2 | tests/test-404-shim-steps.cjs, tests/test-404-part8-walk-arm.cjs, scripts/dev/404-measure-bytes.cjs, 404-BYTES.md | the S3 rows of 3.11 |
| S5 | Pilot rewrites: the 2 own texts to the PWS flow with their `own_flow`, the 2 own text fixtures, the declarations, the thin bodies | S3; 401 slices 1, 3, 5 on main; AC15 (a) and (b); the SP1c verdict of 405 (3.8 item 7); the program slice of OR-30 (d) exists as a plan (3.11 "Refusal pins"); the owner reads the 2 own texts before the merge | tests/fixtures/404/red-teaming.own.json, tests/fixtures/404/root-cause-analysis.own.json, tests/test-404-pilot-declarations.cjs, tests/test-404-part8.cjs, tests/test-404-no-second-path.cjs | the S5 rows of 3.11 |
| S6 | Scenario evals | S5 | evals/recipes/cases.json, score.cjs, judge.cjs, README.md, tests/fixtures/404/traces/, data/jev-policies/framework-recipe.json, tests/test-404-evals.cjs | scripts/jev-devtime-client.cjs (one default-off profile) |
| S7 | LIVE legs: CLI and local Code tab, as shipped and with the row set to `theo_first` in the working tree (section 4), with traces scored by S6; the chat leg is handed to 405 slice 11 with the chat cases of S6; the Theo requests are filed (the correction of the 2 methods, 3.14; the lean result, O2) | S5, S6 | 404-LIVE.md | none |

S5 does not wait for a Theo correction (OR-30; 3.14). The 2 own text fixtures are written in S5 by `node scripts/dev/404-derive-stages.cjs --write-own-fixture <recipe row>`: the plan record of the own text, with synthetic text and the real positions, kinds and lengths. The r2 files `red-teaming.pws.json` and `root-cause-analysis.pws.json` are these 2 files under their new names; no slice before S5 needs them.

tests/run-all-404.sh is created in S1. It runs each 404 test that exists (an existence guard per file, so S1 can run it), then `node scripts/check-shape-declaration.cjs --check`, `node scripts/backfill-hitl-shape.cjs --check`, `node scripts/build-connector-registry.cjs --check`, the 361 and 364 suites (they share `classifyCallResult`), the 267 and 257 shim suites, the 5 guard suites of 3.7, the two 130 lens tests, and tests/test-405-shape-parity.cjs when it exists. Command frontmatter is validated by check-shape-declaration.cjs; scripts/check-hitl-stages.cjs validates only data/hitl-stages-fixtures/ (:45) and is not the validator here [IR-N1].

## 6. Acceptance criteria and tests

Fixture files, all under tests/fixtures/404/, synthetic text with the real positions, kinds and lengths. Written in S1: `red-teaming.theo-2026-11-27.json`, `root-cause-analysis.theo-2026-11-27.json` (as served), `any-order-5.json`, `any-order-9.json`, `zero-steps.json`, `active.json`, `unauthored.json`, `refusal.json`, `own-text-straight.md` and `own-text-flow.md` (synthetic own text files). Written in S5: `red-teaming.own.json`, `root-cause-analysis.own.json` (section 5).

| AC | Criterion | Test |
|---|---|---|
| AC1 | `readSteps` gives step records with exactly the keys `n, id, title, body, ends_with, done_when`, reads the two nested fields, caps lengths (title at `CAP_TITLE` 120), drops every other field, keeps one control per distinct control, and gives `step-<n>` for a `stepId` outside `PROCESS_STEP_ID_RE` | tests/test-404-step-reader.cjs |
| AC2 | `readSteps`: `source: 'theo'` on a served fixture with `play: 'theo_first'`; `source: 'plugin_reference'` with the reason and `OWN_TEXT_LABEL` as `notices[0]` for `play: 'own_text'` (0 `fetchRow` calls), `call_threw`, `theo_refusal`, `step_unauthored`, `no_runnable_steps` and each non-served classifier outcome; `readOwnText` gives the keys and the map of 3.3a; `own_text_missing` for a file with fewer than 2 phases; `enqueue_needed` only for the 4 reasons of 3.3a; DEFINITION and ASIDE rows skipped; at most 50 rows; the sr-steps tests pass unchanged | tests/test-404-step-reader.cjs; tests of sr-steps |
| AC3 | `planMoments` and `advance`: the two as-served fixtures give the paths of 3.2 and end with `ended: true`; `any-order-5.json` gives a basket and then the chosen steps in the picked order; the return cap, `back` and the refusals behave as 405 3.12.3 states (the test cites the section and uses the 405 answer scripts when 405 ships them); no moment of kind filing or next exists in any result; `zero-steps.json` plans from the own text with the label and one `enqueue_needed` entry | tests/test-404-moment-graph.cjs |
| AC4a (S1) | Rule M: `deriveStages` gives the stage lists of 3.2 for the 2 as-served fixtures and the expected lists for the synthetic fixtures; the records have exactly the keys `stage, shapes, mode`; `declaredStages` gives the union order of rule M3 | tests/test-404-moment-graph.cjs |
| AC4b (S5) | Each pilot frontmatter is deep-equal to `declaredStages([own plan of the S5 fixture, plan of the as-served fixture named in 404-COVERAGE.md])` | tests/test-404-pilot-declarations.cjs |
| AC5 (parity of renderers) | For one moment of each of the 4 method kinds (fixtures `any-order-5.json` and `any-order-9.json` for the basket), `terminalText(v2)`, `stepRecordText(step, of)` and `toAskUserQuestion(v2)` (lib/hmi/shape-contract-v2.cjs) and `toViewModel(v2)` (lib/mcp/shape-app-adapter.cjs), the names of 405 3.12.2 "Parity rule", give: the same option ids in the same order over the full list, the same labels, `recommended` null, the same `select`; every option printed on the terminal route for 5 and for 9 options; `verbs` equal to the labels on the AskUserQuestion route; the same step record keys on all three; the same `notice` bytes for an own text moment | tests/test-404-recipe-parity.cjs |
| AC6 (parity of routes) | For each fixture and each answer script in tests/fixtures/404/scripts/ (moves `next`, `back`, `answer` only), the shim walk and the 405 player (form 2) give the same sequence of `(kind, moment id, option ids)`, the same refusals and the same `ended` point | tests/test-404-recipe-parity.cjs |
| AC7 | `brain_framework_steps`: an extra key is refused by the schema; a framework with no recipe row gives `not_a_recipe`; a row with `play: 'own_text'`, a name outside the canon map and a marked process each give a played own text with the reason and the label; all of these with 0 `callTool` calls. A `theo_first` call sends exactly `{framework}` once. `brain_framework_walk` makes 0 calls and refuses an id outside the current moment and a `walk_id` outside the pattern. The name map has 0 collisions. The guard and the hook allow the valid walk payloads and block the others | tests/test-404-shim-steps.cjs; tests/test-404-part8-walk-arm.cjs; the 257 suite |
| AC8 | A shim result holds no `sourceRefsJson`, no `controlJson`, no `rawContent`, no `authoredContent`; every v2 object passes `validateShapeV2` and uses no field outside `SHAPE_V2_FIELDS` | tests/test-404-shim-steps.cjs; tests/test-404-recipe-parity.cjs |
| AC9 | The R2 line is on the first moment of a draft Theo source once per shim process and absent for `active.json` and for an own text source; `OWN_TEXT_LABEL` is `notices[0]` of every own text result; the shim writes no file | tests/test-404-shim-steps.cjs |
| AC10 | Pilot files: the checks (a) to (f) of 3.11; the recipe part of the body is at most 60 lines; no `/mos:` name in the body outside the heading and the research-planner section; no "Quick pass or deep dive"; no fixed section name; the literal canon name is present once in the chat section; `OWN_TEXT_LABEL` is present once, byte for byte; the play rule line equals `play` of the recipe row; the 4 lens keys are present in challenge-assumptions | tests/test-404-pilot-declarations.cjs |
| AC11 | No second path: steps.cjs, plan.cjs and moment-cards.cjs require neither navigation-engine nor chain-executor nor the compose path of command-resolver; recipe-maps.cjs exports are unchanged; the walk mints no ledger gate | tests/test-404-no-second-path.cjs |
| AC12 | Part 8: the modules and the pilot bodies name no Theo tool other than `framework_step`, theo-context `framework_steps` and `framework_play`; no `play_method` | tests/test-404-part8.cjs |
| AC13 | Card chrome and `plain_line` of every recipe fixture pass 405's card-text rules; `OWN_TEXT_LABEL` passes them | tests/test-404-recipe-parity.cjs (calls lib/mcp/card-text-rules.cjs) |
| AC14 | `node evals/recipes/score.cjs` exits 0 on the synthetic cases (each seeded fault is caught, the chat `canary` case and a seeded "refusal in place of a run" included); the judge leg exits 77 with no key | tests/test-404-evals.cjs |
| AC15 | The measured gain of 3.13: 404-BYTES.md exists with the quantities per pilot and per source; pass lines (a) and (b) hold, or the miss is in the file with the owner's answer | scripts/dev/404-measure-bytes.cjs --check |
| AC16 | Rule E: a walk on either route ends with `ended: true` after the last method moment and never serves a filing or next moment; with no room the trace holds no `gate_render`, no `artifact_file` and no `suggest_next` call | tests/test-404-shim-steps.cjs; evals case `no_room` |
| AC17 LIVE | Both pilots run end to end in the CLI and the local Code tab with a filing receipt, as shipped (own text, the label) and in the `theo_first` leg of section 4; their traces pass T1 to T9; the chat run is 405 AC11.1 | 404-LIVE.md (owner reads) |
| AC18 | Check G-PWS: `--check-gpws` exits 0, 1 and 2 as 3.14 states on the synthetic row files; the own plan of each pilot passes the predicates of its method | tests/test-404-gpws-check.cjs (S0); tests/test-404-pilot-declarations.cjs (S5) |

## 7. Order against 401, 402, 403 and 405

| Phase | Edge | Rule |
|---|---|---|
| 401 | F1 before S5 (R-6.9); slices 3 and 5 before S5; slice 6 file count minus 4 (3.11) | S5 starts after 401 slices 1, 3, 5 on main |
| 402 | `framework_play`, `gate_render`, `suggest_next` stay loaded up front (405 3.13); the shim is `alwaysLoad` as a server (.mcp.json), so its 2 new tools are listed up front | S7 after the 402 flip, or before it with a note |
| 403 | none | none |
| 405 | S1 needs slice 13 (plan.cjs); S2 needs slices 12 and 13; S5's chat section needs the built `framework_play` schema and the SP1c verdict; slice 11 needs S5 and S6; notes X-404-2 and X-404-3 (no contract field) | OR-9 order kept |
| 405, owner items | O13 and O14 are closed by OR-27 and OR-28 | 3.8 follows them; no branch |
| Program (OR-30 (d)) | the canon lines and the tests that pin "refuse" (3.11 "Refusal pins") | S5 merges after that slice exists as a plan |
| Theo repository | the correction of the 2 pilot methods (check G-PWS); O2 lean result | filed in parallel by S7; no slice waits (OR-30) |

## 8. Risks (in order)

- R1 The 2 own texts are new method wording from the PWS source. A wrong wording teaches a wrong method with the plugin's name on it. Control: the G-PWS predicates run on the own plan (AC18); the owner reads both texts before S5 merges; the label names the source.
- R2 The 405 player and the shim walk drift apart. Control: one planner file and one `advance` (405 3.12.3), AC6.
- R3 theo-mcp field names are UNVERIFIED (R-3.4, R-5); a top-level `refusals` key would classify a row as refused (theo-structure.cjs:146). Control: S0 before S1 freezes the reader.
- R4 Part 8 in the chat is prompt plus eval, not code. Control: literal name, the `canary` case, the live trace of slice 11; with `play: 'own_text'` the chat run makes no Theo call. A server-side fetch would close it and needs a later owner ruling (OR-28).
- R5 In the chat the model builds the `framework_play` input from a raw row or from the own text file (cost, copy errors; the file may not be readable there, 3.8 item 7). Control: the server checks of 405; the relay label; AC6 on the relayed input of the live trace.
- R6 The byte gain is small or negative for challenge-assumptions. Control: AC15 shows it before S5 merges.
- R7 405 changes contract v2 or the player while 404 builds. Control: S2 pins major 2; a 405 change is a 405 design note first (OR-23).
- R8 The Part 8 hook blocks `brain_framework_walk` (an unknown tool name with id strings). Control: the exact-key arm of 3.7 and tests/test-404-part8-walk-arm.cjs, which runs the real hook on fixture payloads. The row in data/theo-tool-classes.json is no control.
- R11 The pilots ship on the own text, so the Theo source has no shipped live run until a row flips. Control: the fixtures, the `theo_first` leg of S7, and check G-PWS for the flip.
- R12 The canon documents still say "refuse" while the pilots run and label. Control: the order rule of section 7 (program slice first as a plan).
- R9 Shim tools stay outside the born-wired lint (recorded gap, 3.7).
- R10 Card-fire false blocks after the prose rewrite. Control: the numbered-prose backstop is retired (R-9.3); 402 measures again after the pilots.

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

## 10. After Phase 404: plan 404.1 (rollout) and how a later command joins

Phase 404 is done when AC1 to AC17 hold for the two pilots. Plan 404.1 is a separate plan with its own criteria and gates. It starts after 405 slice 11 passes (the two pilots in the chat).

How a command joins the recipe path (the same 6 steps for every command):
1. Coverage: 404-COVERAGE.md has a row for its primary framework on both routes (steps, status, flow kinds), and the result of the G-PWS check for that method (predicates with file and heading of the PWS source). The result sets `play`: exit 0 gives `theo_first`, exit 1 or 2 gives `own_text`. Under OR-30 the command also needs its own text complete enough to run alone (the recipe table test, 3.3).
2. Declaration: `hitl_stages` from `deriveStages` on its fixture; the backfill entry.
3. One row in data/framework-recipes.json.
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
| CD-m5 | FIXED: duplicate step titles in one basket get the suffix " (step n)" before `renderShapeF8`, so none is dropped (shape-f8-renderer.cjs:83); AC3 tests it |
| CD-m7 | FIXED with F11 |
| CD-m8 | FIXED: the table row and note (3.11) |
| CD-m9 | FIXED: the comment line number (3.6) |
| CD-m10 | FIXED in 404-RESEARCH.md (R-11.15) |
| ZO-m1 | FIXED: S0 is 2 rows; the full count moves to 404.1 |
| ZO-m2 | FIXED with F14 |
| ZO-m5 | FIXED: AC16; the rollout test is data-driven (section 10) |
| m1 to m6 (round 2) | FIXED: see the table of section 0a |

## 12. For the plan step

r3 closes the 5 Majors and 6 Minors of round 2 and applies OR-30. Ready for thin plans:

| Slice | Ready | Condition that is not a design gap |
|---|---|---|
| S0 | yes | a session with Theo reachable |
| S1 | yes | 405 slice 13 on main; the S0 facts |
| S2 | yes | 405 slices 12 and 13 on main |
| S3 | yes | S1 and S2; the plan reads tests/test-257-shim-honest-refusal.cjs first (3.11) |
| S5 | yes for the plan; the merge waits | 401 slices 1, 3, 5; the SP1c verdict; the program slice of OR-30 (d) as a plan; the owner reads the 2 own texts |
| S6, S7 | after S5 | none |

Open and marked in the text: the theo-mcp field names and the `stepId` pattern match (S0); the reply of `room_state_bound` for an unbound session (S5 plan); whether a chat session can read the own text file (405 SP1c); whether test-257-shim-honest-refusal walks the live tool list (S3 plan); the storage form of the technique moment in a corrected Theo row (RC2). Notes to the 405 design that ask for no contract field: X-404-2 (filing and next are stage kinds, not plan nodes) and X-404-3 (own text uses `plugin_reference`; the source line on every card).

If one more narrow review is run, the sections to read are 0a, 3.2, 3.3a, 3.4 (rule E), 3.7 ("The guard arm"), 3.11 ("Refusal pins"), 3.14 and AC2, AC3, AC6, AC7, AC16, AC18.
