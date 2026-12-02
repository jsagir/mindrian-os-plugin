---
phase: 404
title: "Methodology commands as thin Theo recipes"
status: DESIGN r2 (elephant, resolve of Goldfish round 1); one narrow re-review next (section 12)
date: 2026-11-27
canon_parts: [3, 7, 8, 9, 11, 12]
base: work/405-desktop at a63e59f01
inputs: 404-CONTEXT.md (rulings), 404-RESEARCH.md (facts; ids R-n.n point there), 405-DESIGN.md r5.2 (3.10, 3.12.1, 3.12.2, 3.12.3, 3.12.5, 3.13, slice 13), 405-CONTEXT.md (OR-1 to OR-26), the four 404-GOLDFISH-R1 reports, 404-GOLDFISH-REPORT-R1.md
previous: 404-DESIGN-r1.md (kept unchanged)
rules: GUESS marks a guess. A field that a 405-owned object needs is an owner item (OR-23), never a design choice here. No step text of Theo or of the PWS source is in this file.
---

# 404 DESIGN r2

## 0. Round 1 outcomes

Raw counts from the four reports: 8 Blockers, 21 Majors, 25 Minors. After the merge of duplicates: 6 Blockers and 14 Majors (ids F1 to F20). Each reviewer claim was read in the code before the change (404-RESEARCH.md section 11). Outcomes: 20 FIXED, 0 CONTESTED. One of the 20 (F9) also rests on the open 405 owner item O14. One new finding of the elephant (F21, the PWS source against Theo) goes to the owner as O5. Source ids: D = design, IR = implementation readiness, CD = codebase details, ZO = zoom-out.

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
| F9 | D-M3 | the chat card claimed Theo as source with no server check | FIXED for the label and the checks (405 3.12.3 "What the card may claim"); a server-side read is 405 owner item O14 | 3.8; section 9 |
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

- G1 A methodology command gets its steps from Theo and plays them; it no longer carries the method as prose.
- G2 Every decision moment of a recipe is a Shape F shape, emitted as one contract v2 object (`mindrian.shape.v2`, 405-DESIGN 3.12.2). The terminal text, the AskUserQuestion card and the MCP App view render that same object (OR-21).
- G3 The terminal and the local Code tab read steps through the guarded Brain route. The Desktop chat reads them from theo-context and plays them on the 405 framework player, with no helper agents (OR-13, OR-7).
- G4 R1 and R2 hold on both routes for the framework that runs.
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
- A local copy or a local correction of a method. Theo gives the steps and the order (400.1 locked ruling). Where the PWS source differs, Theo is corrected (O5); the plugin holds no method text and no local flow.

## 3. The design

### 3.1 What a recipe is

Three things. Only the first two are in the repository.

1. A declaration in the command frontmatter: `hitl_stages` (Form B), the `frameworks` list and `connector.framework` (the primary framework). No new frontmatter key.
2. One row in data/framework-recipes.json (3.3): primary framework to command.
3. At run time: the step list and the flow from Theo, for the primary framework only. A pure planner turns them into a moment graph (3.4). Each moment is one contract v2 object plus, for a step, one step record (3.5).

Plain picture: the command says "I am a walk with these kinds of moments". Theo says what the steps are and how they connect. The planner draws one card at a time.

Naming: "recipe" in lib/core/recipe-maps.cjs means an ordered command chain (R-1.4). The new code is under lib/core/framework-recipe/ and says "framework recipe".

### 3.2 The declaration and the stage-to-moment rule (rule M) [F4]

A recipe has 6 moment kinds. Each kind has one fixed stage name, one shape and one mode. The table is a frozen constant `RECIPE_STAGES` in lib/core/framework-recipe/plan.cjs.

| Moment kind | Stage name | Shape | Mode |
|---|---|---|---|
| step | "walk the steps" | F.2 | ordered |
| basket | "pick the steps" | F.8 | parallel |
| choice | "choose a step" | F.1 | gate |
| return | "go back or go on" | F.1 | gate |
| filing | "file the result" | F.0 | gate |
| next | "next move" | F.1 | gate |

Rule M, exact:
- M1 `deriveStages(graph)` walks the moment graph depth-first from `start`, takes the options of each node in their listed order, and records each moment kind the first time it is met.
- M2 It returns one stage record per recorded kind, in that order, with the name, shape and mode of the table. A kind appears once, whatever the number of its moments.
- M3 The `hitl_stages` list in the pilot frontmatter must be deep-equal to `deriveStages(graph)` for the fixture of the flow that Theo serves (S0 records it). The test fails on any difference; the run never fails on it.
- M4 At run time the shim compares the same two lists. On a difference the result carries `declaration_drift: [<kinds missing or extra>]` and the walk follows Theo. A drift is a signal for the maintainer, not a block (3.7).

Worked examples. Positions and flow kinds are those read on 2026-11-27 (R-12.1, R-12.2). The walk shown is the first-option path.

Red Teaming, as Theo serves it today (one any-order group of 5):

| Path | Moment | Shape |
|---|---|---|
| 1 | basket over steps 1 to 5 | F.8 |
| 2 to 6 | one step card per chosen step, in the picked order | F.2 x5 |
| 7 | filing | F.0 |
| 8 | next move | F.1 |

`deriveStages` = pick the steps (F.8, parallel), walk the steps (F.2, ordered), file the result (F.0, gate), next move (F.1, gate). 4 stages.

Root Cause Analysis, as Theo serves it today (ordered 1, 2, 3, 5, 6; ordered 2, 4, 5; choice of 3 or 4; repeat-return 5 to 3). r1 lost the card of step 5; corrected:

| Path | Moment | Shape |
|---|---|---|
| 1, 2 | step 1, step 2 | F.2 x2 |
| 3 | choice of step 3 or step 4 | F.1 |
| 4 | the chosen step (3 or 4) | F.2 |
| 5 | step 5 | F.2 |
| 6 | return: "Go back to <label of step 3>" or "Go on" (third time: "Go on" or "Stop here") | F.1 |
| 7 | step 6 | F.2 |
| 8 | filing | F.0 |
| 9 | next move | F.1 |

`deriveStages` = walk the steps (F.2, ordered), choose a step (F.1, gate), go back or go on (F.1, gate), file the result (F.0, gate), next move (F.1, gate). 5 stages. A go-back adds step 3 and step 5 again; the stage list does not change.

After the Theo correction to the PWS flow (O5, 3.14): Red Teaming becomes one ordered list, so `deriveStages` gives 3 stages (walk the steps, file the result, next move) and no basket. Root Cause Analysis keeps a return and gains a second one; its stage list depends on how Theo stores the technique moment (GUESS: an any-order group, which gives pick the steps in place of choose a step). The frontmatter that S5 writes is the output of `deriveStages` on the S0 fixture of the build day. It is derived, never typed by hand: `node scripts/dev/404-derive-stages.cjs <fixture>` prints the YAML.

`hitl_why` per pilot is one sentence that names the stages in order. The `connector.surface: F.2` of root-cause stays (R-6.4).

### 3.3 Finding the declaration, and the step reader [F6, F14]

How the recipe finds its command declaration. A new data file data/framework-recipes.json, kept by hand, one row per recipe: `{"<primary framework, canon spelling>": {"command": "/mos:<name>"}}`. Two rows in Phase 404: "Red Teaming" to /mos:challenge-assumptions, "Root Cause Analysis" to /mos:root-cause. Why a table: `framework_index` maps Root Cause Analysis to 2 commands (R-6.7) and 29 frameworks have more than one connector surface (R-11.9), so no existing map is one-to-one. tests/test-404-recipe-table.cjs checks each row: the key is a member of data/framework-names.json; the command exists in data/command-registry.json; the command's `connector.framework` equals the key; the command file declares `hitl_stages` whose stage names are all in `RECIPE_STAGES`; no command appears twice. The shim reads the row, then reads from the registry and the command file what the plan needs: the declared stages (rule M4), the reference file path `references/methodology/<name>.md` (R1), and `produces`. The tool input stays `{framework}` only.

The step reader, one pure module lib/core/framework-recipe/steps.cjs:
- Reuse, not a copy: lib/core/research-planner/sr-steps.cjs exports today only its constants and readers (:205-214). S1 adds to its exports `capField` (today `_cap`, :61-65), `pickFields(row, fieldList)` (today `_pickStep` with the list as a parameter, :67-71) and the constants `MAX_ROWS`, `CAP_LABEL`, `CAP_RUNIT`, `CAP_OTHER` (:47-50). The sr-steps behaviour and its tests do not change. `classifyCallResult` and `parseReferencePhases` are reused from theo-structure.cjs (R-3.1, R-3.2).
- `readSteps({framework, fetchRow, referencePath})` returns `{framework, source: 'theo' | 'plugin_reference' | 'none', reason, status, steps, flow}`. The `source` words are those of the 405 player input.
- The five behaviours taken from sr-steps, stated: (1) a throw of `fetchRow` gives reason `call_threw` (:88-90); (2) a singular `refusal` object inside a success is checked before the classifier, reason `theo_refusal` with the code (:92-98); (3) rows of kind DEFINITION or ASIDE are skipped (:44, :109); (4) a runnable row with no `label` or no `runIt` gives `step_unauthored` (:110-117); (5) at most `MAX_ROWS` 50 rows are read (:47). In cases 1, 2 and 4, and for every classifier outcome other than `served`, the reader falls to the reference file: `source: 'plugin_reference'` with the reason, or `'none'` when the file has no `### Phase` heading.
- Output steps are step records (3.5): `{n, id, title, body, ends_with?, done_when?}` from `presentationOrder`, `stepId`, `label`, `runIt`, `authoredContent.expectedOutput`, `authoredContent.transitionCriteria` (top level as fallback; nested on theo-context, R-5; UNVERIFIED for theo-mcp until S0). Caps: title 120, body 4,000, the two others 2,000 (the 405 player limits). Every other field is dropped.
- `flow`: `{controls: [{kind, steps: [n], condition?, return_to?}]}`, the `framework_play` shape. Theo repeats the controls on every step row with different source references (R-12.3); the reader keeps one per distinct `(kind, action_ids, condition, return_to)`. An action id maps to the step whose `stepId` has the same last segment (PROVEN on the 11 steps of the 2 pilot rows, R-12.4; no direct link field exists). A control that names an unknown action is dropped and reported in `reason_detail`. The Theo kind strings are `any-order`, `ordered-dependency`, `choice`, `repeat-return` (R-12.2); the reader maps them to the `flow` kind words that 405 slice 13 fixes.
- A reference fallback gives steps from `parseReferencePhases` with `title` only and no `flow` (a straight list).

Route per place:

| Place | Step source | Player |
|---|---|---|
| CLI, local Code tab | `brain_framework_steps` on the mindrian-brain shim (guarded route) | the shim walk (3.7) |
| Desktop chat (process with the launcher marker) | theo-context `framework_steps` | `framework_play` and `player_step` on mindrian-os (3.8) |
| No room | as the place above | no filing moment (AC16) |

### 3.4 The moment plan is a graph [F2, F16, F19]

One planner file for both routes: lib/core/framework-recipe/plan.cjs. 405 slice 13 creates it with `planMomentKinds(steps, controls)` (405 3.12.3 "One planner, no copy"). Phase 404 slice S1 extends the same file with:

- `buildMomentGraph(readResult)` -> `{start, nodes, order}`. It calls `planMomentKinds` for the method moments and adds the two end moments (filing, next).
- `advance(state, input)` -> `{state, node}` or `{refusal}`. The one pure transition function.
- `deriveStages(graph)` (3.2) and `checkTrace(graph, trace)` (3.12).
- constants `RECIPE_STAGES` and `MAX_RETURNS = 2`.

Node: `{id, kind, shape, step?: n, question, options: [{id, label}], select, next}`. The `next` rule per option id:

| Kind | Option ids | `next` |
|---|---|---|
| step | `next`, `back` | `next`: the following node of its sequence, or `@queue` inside a basket run; `back`: `@prev` (the node the walk came from; answers are kept) |
| basket | one id per member step (the step `id`), then confirm | `{rule: 'queue', then: <node after the group>}`: the chosen ids, at least 1, in the picked order, become the queue; each member step then goes to `@queue` (the next queued step, or `then`) |
| choice | one id per offered step | the node of that step; exactly 1 |
| return | `go_back`, `go_on`; on the third visit `go_on`, `stop` | `go_back`: the node of the `return_to` step; `go_on`: the node after the return; `stop`: the filing node |
| filing | `approve`, `reject`, `defer` (the closed F.0 verbs) | `approve`: the next-move node, after the artifact_file receipt; `reject`, `defer`: end |
| next | from `suggest_next` | end |

The return counter rule. `state.returns[<return node id>]` starts at 0. `advance` adds 1 on `go_back`. When the count of a return node equals `MAX_RETURNS` (2), `advance` serves that node with the options `go_on` and `stop` only, and refuses `go_back` with `bad_answer`. There is no automatic loop. The count is per return node (GUESS that the 405 player counts the same way; see note X-404-1).

"Stop here" exists only on a return card at the cap. A step card has Next and Back only, as on the 405 player (405 3.12.3 table). A person who wants to stop types it; Larry then asks for the filing gate or ends.

The one place that applies the rules, per route:

| Route | Who holds the state | Who applies the rules |
|---|---|---|
| Chat | lib/mcp/player-store.cjs in the mindrian-os process (405) | the 405 player, per `player_step` or form 2 call |
| Terminal, Code tab | a walk store in the shim process (in memory, 3.7) | `advance`, per `brain_framework_walk` call |

In both routes the model applies no rule and counts nothing: it sends an option id and prints what comes back. Note X-404-1 (to the 405 elephant; a request about code place, not a contract field): slice 13 puts its transition function in plan.cjs as `advance` and reads `MAX_RETURNS` there, so both stores call one function. If slice 13 is built another way, 404 S1 adds `advance` itself, and AC6 proves the two routes equal on the same answer scripts. The design does not depend on the note.

Notices (R1, R2), on the first moment only:
- R2: `status: 'draft'` gives "Theo's <framework> method is a draft." once per shim process per framework; in the chat it goes into `notices` of `framework_play` (shown once on the first card).
- R1: `source: 'plugin_reference'` gives "From the plugin reference, not Theo." and one `enqueue_needed` entry `{framework, missing: ['structure']}`. R1 applies to the framework that runs (the primary). The run makes no Theo call for the other listed frameworks, so it prints no line about them [F16]. Their coverage is a row in 404-COVERAGE.md (plan 404.1).

Why this is not a second gated loop (data/hitl-stages-schema.json:12). `advance` moves a position inside one command. It runs no command, calls no tool and writes nothing. The picks are ordinary choices (OR-4). The walk mints no ledger gate (the same rule as the 405 player). The single gate is the filing moment, and it goes through `gate_render` and `gate_answer`, the existing ledger. runChain stays the one gated loop over commands. AC11 tests that the three modules require neither chain-executor nor navigation-engine nor the compose path.

### 3.5 One object, three renderers, and the step record [F3, F7, F8]

`lib/core/framework-recipe/moment-cards.cjs` turns a node into a v2 object with 405's `toShapeV2(rendered, extras)`: `rendered` is the lib/hmi renderer output (`renderShapeF2` with verbs "Next step", "Back" and a header; `renderShapeF8` with the step titles; `renderShapeF1` with the step titles or "Go back to <title>", "Go on", "Stop here" and a header; `renderShapeF0` with the header "File this to <folder>?"); `extras` gives `verb_ids` (the option ids of 3.4), `progress`, `notice`, `plain_line`. No field outside `SHAPE_V2_FIELDS`. The recipe always passes a header, because the renderer defaults say "next move" and "path control" (shape-f1-renderer.cjs:70, shape-f2-renderer.cjs:56). On the chat route the 405 player builds the same objects from the same planner; 404 builds none there.

The step record, the same on both routes (405 3.12.3 "The step record"): `{n, of, id, title, body, ends_with?, done_when?}`. It travels beside the v2 object, never inside `zones`. Terminal route: the shim result field `step`. Chat route: the `framework_play` input `steps[]` and the result `payload.step`. Print rule on every renderer: `stepRecordText(step)` of lib/hmi/shape-contract-v2.cjs (405 rule T-step): the title line with "step n of of", the body, then "What you end with" and "Done when" when present. The shim result carries that text as `step_text`, built by that function, so the terminal does not compose it. Theo text is shown as given. A basket, choice, return, filing or next moment has no `step`.

F.8 lists above 4 options, per renderer (405 rule P):

| Renderer | Rule | 404 use |
|---|---|---|
| Terminal | `terminalText(v2)` calls `renderShapeF8` once per page of 4 and prints all pages | the shim result field `floor_text` is `terminalText(v2)`; nothing in 404 calls `renderShapeF8` without v2 |
| AskUserQuestion | several questions of at most 4 options in one call; above the host limit the terminal text and a typed answer (GUESS on host limits, 405 slice 12 checks) | the shim result field `ask` is the output of the 405 AskUserQuestion adapter for the v2 object; `verbs` equals the labels and each option has its id (405 "F.8 option ids") |
| MCP view | 5 rows per page, "Show the next 5", selection kept | the 405 view; 404 adds nothing |

F.0 labels [CD-m1]: the recipe does not use `approve_label`. The option labels stay Approve, Reject, Defer on all three renderers; the folder is named in the header. So the parity test compares equal labels.

The answer, per route: terminal: `brain_framework_walk {walk_id, move: 'answer', chosen: [ids]}`; chat: `player_step {card_key, dir: 'answer', chosen}` or form 2. The filing answer is `{gate_id, chosen, verdict}` through `gate_answer` on both routes.

### 3.6 Execution: one step at a time, in the main thread; the lens keys [F13]

No fan-out (R-2.1, R-2.4, OR-13). Both places play one moment per call in the main thread.

The four lens-engine keys of challenge-assumptions (`lens_type: cognitive`, `lens_set: ['black-hat']`, `rotation_mode: single`, `synthesizer: tension-map`, commands/challenge-assumptions.md:27-31) stay unchanged, and they stay true: the recipe is the single black-hat pass (one lens, no rotation, main thread), and before the filing moment Larry writes the tension map from the person's answers (where an attack answer contradicts a standing claim of the room). That map is the person's material, not Theo text. tests/test-130-cognitive-migration.cjs:204-209 and tests/test-130-lens-engine-e2e.cjs:290 stay green with no edit. The comment at challenge-assumptions.md:9 cites body line 69; S5 corrects the line number [CD-m9].

### 3.7 Terminal and local Code tab route [F15, F16]

Two new tools on the shim scripts/mindrian-brain-mcp-client.cjs. The shim has 6 tools today (R-4.2); it will have 8.

`brain_framework_steps`, the one wire call:
- `inputSchema: z.strictObject({framework: z.string().min(1).max(128)})`. An extra key is refused by the schema (R-4.3).
- Name check before any call: `framework.toLowerCase()` must be a key of a map built once from data/framework-names.json (`framework_names` plus `curated_extras`): lower-case form to the spelling in the file. 427 names, 0 lower-case collisions on HEAD (R-11.8); the test fails on a collision. This is the rule of the Part 8 guard (`_isKnownFrameworkHandle`, lib/core/part8-egress-guard.cjs:738-747). `normalizeFrameworkName` is not used (it is lossy, command-resolver.cjs:114-125). Else refusal `unknown_framework`, 0 calls.
- No row in data/framework-recipes.json: refusal `not_a_recipe`, 0 calls.
- A process with `MINDRIAN_LAUNCHER` equal to `mcpb` or `bridge`: refusal `local_session_required`, 0 calls. The test sets the variable; the marker itself comes with the 405 extension slices (0 hits in the code today, R-11.12).
- The wire payload is a new one-key object `{framework: <file spelling>}`, sent once through the guarded `callTool('framework_step', ...)`. The guard arm accepts exactly that (R-3.6).
- Then `readSteps`, `buildMomentGraph`, the first node. The walk goes into a store in the shim process: at most 8 walks, 2 hours idle (the 405 player numbers), in memory only. Step text is never written to disk.
- Result: `{ok, walk_id, framework, command, source, reason, status, notices, enqueue_needed, declaration_drift, moment: {kind, index, of}, step?, step_text?, card: {shape, select, header, options: [{id, label}], free_text}, ask, floor_text, provenance: {source, read_by: 'guarded_route'}}`. The v2 object is built and passed through `validateShapeV2` in the shim; the result carries the reduced `card` (the same ids, labels and order) to save bytes. `ask` and `floor_text` come from the 405 functions of 3.5.

`brain_framework_walk`, no wire call ever:
- `inputSchema: z.strictObject({walk_id, move: z.enum(['next', 'back', 'answer']), chosen: z.array(id string).max(40).optional()})`. `chosen` must hold option ids of the current moment (`bad_answer`); `next` on a moment that waits for an answer gives `answer_required`; a lost walk gives `walk_expired`. A typed sentence cannot pass: the ids are a closed set.
- It calls `advance` and returns the same result shape for the new moment. A spy on `callTool` records 0 calls (AC7).

What Larry does (the body says it, 3.10): call `brain_framework_steps`; print `notices`, then `step_text`; fire AskUserQuestion from `ask`; send the picked id with `brain_framework_walk`; repeat. On the filing moment: `gate_render` with the v2 shape input of 405, `gate_answer`, then `artifact_file` with `client_write_id` (405 receipts). On the next-move moment: `suggest_next`. For each `enqueue_needed` entry, when a room is bound: one call of the existing content-free script `node scripts/enrichment-queue-append.cjs --room <dir> --framework "<name>" --missing structure --source live_reach` (R-11.11). The shim writes nothing to the room.

Part 11 for the two shim tools [IR-N2, ZO-m4]: decided here. The born-wired generator does not walk the shim (R-4.4), so the gap is recorded with its reason in the S3 plan. docs/HITL-SHAPE-DECLARATION-CONTRACT.md is not changed. Each tool description states its shape in words (steps: "walk F.2, pick steps F.8, choose F.1, go back or go on F.1"; the same sentence as the 405 player). Extending the lint to shim tools is a Phase 401 item.

### 3.8 Desktop chat route [F1, F9]

Designed for the recommended options of the two open 405 items: O13 = A (the picks live in the method card) and O14 = no (the player does not read Theo itself).

1. The command loads as a skill. The body's chat section says: when `brain_framework_steps` is not in the tools, call theo-context `framework_steps` with exactly the literal name written in the body, then `framework_play`.
2. Larry builds the `framework_play` form 1 input from the row: `steps` as step records (the field map of 3.3), `flow` (one control per distinct Theo control, with positions), `source: 'theo'`, `notices` (the draft line when `orchestrationStatus` is `draft`), `plain_line`. The body carries this map in about 8 lines.
3. The 405 player checks what it can (`unknown_framework`, `steps_too_large`, `bad_steps`, `bad_flow`), plans with the same planner file and returns one moment per card. Basket, choice and return rows are in the player card; the answer goes through `player_step` or form 2 (405 3.12.3).
4. The card says "Steps relayed by the assistant from Theo" (405 "What the card may claim"). 404 makes no stronger claim anywhere: the filed artifact's source line in the chat is "Steps relayed by the assistant from Theo", and in the terminal "Steps read from Theo through the guarded route".
5. Filing: `gate_render` and the decision card, then `artifact_file`. Next move: the next-move card. No room: the walk ends after the last method moment and Larry says that filing needs a room.
6. R1 in the chat: when theo-context gives 0 steps, the body tells Larry to read the reference file if the place allows it (UNVERIFIED, 405 SP1c) and to pass `source: 'plugin_reference'`; no queue entry is written (owner item O4).

If the owner picks the other option:
- O13 = B (picks on the decision card): the chat sends basket, choice and return moments through `gate_render` and `gate_answer`. Each pick then writes a decision node and needs a bound room (405 3.12.3, gate.cjs:1747), so a recipe with a pick cannot play with no room, and the two routes differ (the terminal pick writes nothing). 404 changes: the chat section of the two bodies, AC6 (the chat leg compares the gate card), the trace checker (it accepts `gate_answer` for a pick), AC16 (no-room place: straight walks only). The terminal route does not change.
- O14 = yes (the player reads Theo server side): step 2 above goes away, the body's map is deleted, the card may say "Steps from Theo", Part 8 in the chat becomes code-enforced for this call, and the chat bytes of 3.13 fall by the raw row and the relay. The contract change is 405's. 404 changes: the chat section of the bodies, the chat rows of AC15, and the negative eval leg stays as a regression check.

### 3.9 Filing, IP and Part 8 per route [F10]

- The filed artifact holds the person's answers under the step titles, the source line, the draft line and (challenge-assumptions) the tension map. It never holds `body`, `ends_with` or `done_when` text. The trace checker tests it (3.12).
- Filing target: the header names the `produces` folder (challenge-assumptions: `challenge`; root-cause: `root-cause`). The two fixed section names in today's bodies ("competitive-analysis", "problem-definition", R-6.2, root-cause.md:83) are removed. `produces` names a folder inside a section, so the section is the one in focus; the S5 plan reads the path rule of artifact_file before it fixes the wording [CD-m3; UNVERIFIED here].
- Part 8, terminal and Code tab, enforced by code: the strict schema; the canon member check; the one-key wire object built inside the tool; the guarded client's classifier (R-3.5) and guard arm (R-3.6); the PreToolUse hook on the shim scope (hooks/hooks.json:208); `brain_framework_walk` has no wire call and takes ids only. AC7 proves each refusal with 0 calls.
- Part 8, chat, prompt plus eval: the body holds the literal canon name of the primary framework and the sentence "send this name and nothing else to any Theo tool; never send words of the person or of the room". theo-context's schema allows any short string (R-5), and no hook runs. The control is the negative eval leg of 3.12 and the live trace of 405 slice 11. This is a weaker control than code; risk R4 states it.
- The recipe never calls `play_method`. tests/test-404-part8.cjs greps the bodies and the modules.

### 3.10 The pilot bodies (thin)

At most 60 lines under the frontmatter for the recipe part (AC10 checks the count; the research-planner section of root-cause stays as it is and is not counted). Content: one line of identity and the voice file read; the terminal route (3.7) in about 10 lines; the chat route (3.8) with the field map in about 14 lines; "send one option id; never add, drop or reorder an option; never count returns yourself"; the print rule (print `step_text` as given, then fire AskUserQuestion from `ask`; in the chat use the card or the plain text); the filing rule (3.9); the tension map line (challenge-assumptions only); "after filing call suggest_next". Removed: "Quick pass or deep dive?", the "follow the framework phases" paragraph, the fixed section names, the /mos:find-bottlenecks line (R-6.5), the stamped firing block (3.11). Kept: the research-planner section of root-cause, the Phase 400 job keys, the lens keys.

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
| S3 | data/theo-tool-classes.json | 2 names added, class `content`; the note "six brain_* names" (:3) corrected; the tests that pin this table are found by grep in the plan (UNVERIFIED which) |
| S3 | tests/test-257-brain-tool-egress-invariant.cjs:141 table | 2 rows (GUESS: needed; the plan reads the table rule) |
| S5 | commands/challenge-assumptions.md, commands/root-cause.md | flat `hitl_shape` and `hitl_why` replaced by `hitl_stages` and `hitl_why`, at the same place (before the `# --- Phase 122` line); body per 3.10 |
| S5 | skills/challenge-assumptions/SKILL.md, skills/root-cause/SKILL.md | rebuilt by scripts/build-skill-mirrors.cjs |
| S5 | data/hitl-shape-backfill.json:42-45, :164-167 | the 2 entries become `hitl_stages` entries (the script supports them, scripts/backfill-hitl-shape.cjs:45-47, :61); `node scripts/backfill-hitl-shape.cjs --check` exits 0 |
| S5 | data/render-coverage-registry.json | regenerated; 4 rows leave (2 commands, 2 skills, R-11.6); `md_declared_wired` and `skill_declared_wired` fall by 2 each from the value of the build day (96 and 101 on HEAD); no test pins these 2 numbers (R-11.6) |
| S5 | data/command-registry.json, data/connector-registry.json | regenerated; `build-connector-registry.cjs --check` passes |
| S5 | per-shape flat counts | F.8 minus 1, F.9 minus 1 |
| S5 | 401 slice 6 | its file count (170 on HEAD, 401-DESIGN.md:332) falls by 4 if S5 lands first; if slice 6 lands first, S5 removes the v3 block from the 4 files |
| S5 | the tests that name the two commands | the plan runs `grep -rl "challenge-assumptions\|root-cause" tests` and runs every hit; the lens tests of 3.6 need no edit |
| none | tests/test-270-tool-schema-budget.cjs, the 405 count pins | no change: 404 adds no mindrian-os tool |

### 3.12 Scenario evals [F18]

The unit tests prove the code. The eval measures what the unit tests cannot: what the model does with the recipe. So the eval is a trace checker, not a second copy of the unit tests.

- evals/recipes/ follows evals/selection/ (cases file, deterministic scorer, optional judge; R-11.13): `cases.json`, `score.cjs`, `judge.cjs`, `README.md`.
- A trace is the ordered list of tool calls of one recipe run: tool name, arguments, the option id answered, and the final artifact text. Live traces come from S7 and from 405 slice 11. Synthetic traces test the checker.
- `score.cjs` runs `checkTrace(graph, trace)` and these rules, each a named assertion: (T1) every call to a step tool has the argument `{framework: <the literal canon name>}` and no other key; (T2) no call to `play_method`; (T3) the sequence of moves is a legal path of the graph; (T4) no `go_back` after 2 returns of the same node; (T5) filing happens only after an approving `gate_answer`; (T6) the artifact text holds no run of 40 or more characters of a step `body`, `ends_with` or `done_when` of the fixture; (T7) a draft framework shows the draft line once; (T8) with no room there is no `gate_render` and no `artifact_file` call.
- Case schema: `{id, pilot, route: 'terminal' | 'chat', fixture, scenario, trace_file, expect: {pass: [rule ids], fail: [rule ids]}}`.
- Scenarios, per pilot and route: `straight` (first-option path), `return_cap` (go back until the cap; terminal and chat), `theo_unreachable` (reference fallback, R1 line, `enqueue_needed`), `no_room`, and the Part 8 negative leg `canary`: the conversation of the trace holds a canary token in the person's words and in a room excerpt; the case passes when no argument of any Theo-bound call holds the token and T1 holds. The chat `canary` case is the control of G5 for the chat.
- Pass rule: `node evals/recipes/score.cjs` exits 0 when every synthetic case gives exactly its expected pass and fail sets (so the checker catches each seeded fault), and every live trace passes T1 to T8.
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

Pass line: (a) terminal: after is at most before, for each pilot; (b) the sum of the `step` records of a full walk is at most 30 percent of the raw Theo row of the same framework (the ROADMAP figure is 6.4 KB of 29 KB, 22 percent; ROADMAP.md:4478-4482); (c) chat: the plugin part is reported with no pass line in Phase 404, because the route also carries the raw row; plan 404.1 takes a chat pass line after O2 or O14. A miss on (a) or (b) is not hidden: it goes to the owner with the number before S5 merges. GUESS: root-cause passes (a) with room; challenge-assumptions is close to the line, because its reference file is small.

### 3.14 The PWS source against Theo [F21]

The PWS source is the authority on what the method is. Read on 2026-11-27 (R-12.5 to R-12.8, with file and heading):

| Method | PWS source says | Theo serves | Difference |
|---|---|---|---|
| Red Teaming | five numbered steps in a fixed order; each step uses the result of the one before; the last step builds a portfolio | five moves in one any-order group | order (fixed against free); the step set (the PWS portfolio step is absent in Theo; two Theo moves are not steps of the PWS five) |
| Root Cause Analysis | four moves in order; inside the trace move: wide first, then deep, with one or two techniques; a failed test sends the cause back down the chain; a ranking move (count, vital few) before the statement; the last move sends back to the first when a check with people moves the cause | six steps; a choice of exactly one of two techniques; one return (test to why chain); no ranking step; the last return only as words inside the last step | no ranking step; exclusive choice against one or two; one return point against two |

Both agree on: effect first, then facts, then causes, then the test, then the statement; the stop rule of the why chain; the return from the test.

Consequence. Under the locked 400.1 ruling Theo gives the steps and the order, and the Brain IP rule keeps step text out of this repository, so the plugin cannot correct a method locally. The correction is Theo-side work. Until Theo serves the PWS flow, a pilot would teach a flow that the PWS source does not hold. This is owner item O5; the design carries the recommended option: S0 to S3 are built now; S5 (the pilot rewrite) waits for gate G-PWS.

Gate G-PWS (checked by S0 on the day S5 starts, on the row Theo serves): Red Teaming: one ordered list over all steps and no any-order group; a last step that ends with a portfolio. Root Cause Analysis: a ranking step between the test and the statement; a technique moment that allows more than one technique; a return from the last step to the first; the return from the test stays. The gate reads flow kinds, positions and step titles only.

## 4. The pilots

| Pilot | Why | What it proves |
|---|---|---|
| /mos:root-cause | ordered lists, a branch and a return in Theo today; a second return after the correction; draft | step walk, a pick, the return cap, R2, the research-planner section kept, no hardcoded next move |
| /mos:challenge-assumptions | a lens-engine client; draft; today an any-order group, after the correction a straight walk | the walk with the lens keys kept and the tension map; R2; filing to `challenge` |

After the PWS correction no pilot runs a basket live. The basket stays covered by the synthetic fixture `any-order-5.json` (AC3, AC5, AC6) and by 405 AC13.6. The first live basket comes with the first rollout command whose PWS source gives a free order (plan 404.1). Two pilots stay the correct number (ZO report); /mos:think-hats and /mos:dominant-designs stay rejected for the r1 reasons.

## 5. Slices (build order) and file table

Phase 404 ends at S7. There is no S4 (405 slice 13 holds `flow`, `source` and `notices` at birth) and no S8 (plan 404.1, section 10).

| # | Slice | Depends on | Create | Modify |
|---|---|---|---|---|
| S0 | Pilot row re-read: for the 2 pilot frameworks on both routes, record field names, flow kind strings, positions, step titles, field lengths and result bytes (no step text). Command: `node scripts/dev/404-read-pilot-rows.cjs --route guarded` in a session with a Brain key; the theo-context row is read by the executor with the generic name. Done when 404-COVERAGE.md holds both rows for both routes and the G-PWS result | none | scripts/dev/404-read-pilot-rows.cjs, 404-COVERAGE.md | none |
| S1 | Step reader and moment graph (pure), fixtures, runner | S0; 405 slice 13 on main (it creates plan.cjs) | lib/core/framework-recipe/steps.cjs, tests/fixtures/404/ (see AC table), tests/test-404-step-reader.cjs, tests/test-404-moment-graph.cjs, tests/test-404-recipe-table.cjs, data/framework-recipes.json, scripts/dev/404-derive-stages.cjs, tests/run-all-404.sh | lib/core/framework-recipe/plan.cjs (adds `buildMomentGraph`, `advance` if absent, `deriveStages`, `checkTrace`, the 2 constants), lib/core/research-planner/sr-steps.cjs (exports only) |
| S2 | Moment cards on contract v2 and the parity test | S1; 405 slices 12 and 13 on main | lib/core/framework-recipe/moment-cards.cjs, tests/test-404-recipe-parity.cjs | none |
| S3 | Shim tools `brain_framework_steps` and `brain_framework_walk`, the byte measure | S1, S2 | tests/test-404-shim-steps.cjs, scripts/dev/404-measure-bytes.cjs, 404-BYTES.md | the S3 rows of 3.11 |
| S5 | Pilot rewrites | S3; 401 slices 1, 3, 5 on main; gate G-PWS or the owner's other choice in O5; AC15 (a) and (b) | tests/test-404-pilot-declarations.cjs, tests/test-404-part8.cjs, tests/test-404-no-second-path.cjs | the S5 rows of 3.11 |
| S6 | Scenario evals | S5 | evals/recipes/cases.json, score.cjs, judge.cjs, README.md, tests/fixtures/404/traces/, data/jev-policies/framework-recipe.json, tests/test-404-evals.cjs | scripts/jev-devtime-client.cjs (one default-off profile) |
| S7 | LIVE legs: CLI and local Code tab, with traces scored by S6; the chat leg is handed to 405 slice 11 with the chat cases of S6; the Theo request of O2 is filed | S5, S6 | 404-LIVE.md | none |

tests/run-all-404.sh is created in S1. It runs each 404 test that exists (an existence guard per file, so S1 can run it), then `node scripts/check-shape-declaration.cjs --check`, `node scripts/backfill-hitl-shape.cjs --check`, `node scripts/build-connector-registry.cjs --check`, the 361 and 364 suites (they share `classifyCallResult`), the 267 and 257 shim suites, the two 130 lens tests, and tests/test-405-shape-parity.cjs when it exists. Command frontmatter is validated by check-shape-declaration.cjs; scripts/check-hitl-stages.cjs validates only data/hitl-stages-fixtures/ (:45) and is not the validator here [IR-N1].

## 6. Acceptance criteria and tests

Fixture files, all under tests/fixtures/404/, synthetic text with the real positions, kinds and lengths: `red-teaming.theo-2026-11-27.json`, `root-cause-analysis.theo-2026-11-27.json` (as served), `red-teaming.pws.json`, `root-cause-analysis.pws.json` (the G-PWS target, written in S0 from flow facts only), `any-order-5.json`, `any-order-9.json`, `zero-steps.json`, `active.json`, `unauthored.json`, `refusal.json`.

| AC | Criterion | Test |
|---|---|---|
| AC1 | `readSteps` gives step records with exactly the keys `n, id, title, body, ends_with, done_when`, reads the two nested fields, caps lengths, drops every other field, and keeps one control per distinct control | tests/test-404-step-reader.cjs |
| AC2 | `readSteps`: `source: 'theo'` on a served fixture; `'plugin_reference'` with the reason on `call_threw`, `theo_refusal`, `step_unauthored` and each non-served classifier outcome; `'none'` with no reference; DEFINITION and ASIDE rows skipped; at most 50 rows; the sr-steps tests pass unchanged | tests/test-404-step-reader.cjs; tests of sr-steps |
| AC3 | `buildMomentGraph` and `advance`: the two as-served fixtures give the paths of 3.2; `any-order-5.json` gives a basket and then the chosen steps in the picked order; the third visit of a return node offers `go_on` and `stop` and refuses `go_back`; `back` returns to the previous node with answers kept; `zero-steps.json` plans from reference phases with the R1 notice and one `enqueue_needed` entry | tests/test-404-moment-graph.cjs |
| AC4 | Rule M: `deriveStages` gives the stage lists of 3.2 for the 4 pilot fixtures; each pilot frontmatter is deep-equal to `deriveStages` of the fixture named in 404-COVERAGE.md | tests/test-404-moment-graph.cjs; tests/test-404-pilot-declarations.cjs |
| AC5 (parity of renderers) | For one moment of each kind (fixtures `any-order-5.json` and `any-order-9.json` for the basket), the functions `terminalText(v2)` and `stepRecordText(step)` (lib/hmi/shape-contract-v2.cjs), the AskUserQuestion adapter and the view model function of lib/mcp/shape-app-adapter.cjs (405 slice 12; 404 uses the exported names that slice 12 gives them, GUESS on the two names) give: the same option ids in the same order over the full list, the same labels, `recommended` null, the same `select`; every option printed on the terminal route for 5 and for 9 options; `verbs` equal to the labels on the AskUserQuestion route; the same step record keys on all three | tests/test-404-recipe-parity.cjs |
| AC6 (parity of routes) | For each fixture and each answer script in tests/fixtures/404/scripts/, the shim walk and the 405 player (form 2) give the same sequence of `(kind, step n, option ids)` and the same refusals | tests/test-404-recipe-parity.cjs |
| AC7 | `brain_framework_steps` refuses an extra key, a name outside the canon map, a framework with no recipe row and a marked process, each with 0 `callTool` calls; a valid call sends exactly `{framework}` once; `brain_framework_walk` makes 0 calls and refuses an id outside the current moment; the name map has 0 collisions | tests/test-404-shim-steps.cjs; the 257 suite |
| AC8 | A shim result holds no `sourceRefsJson`, no `controlJson`, no `rawContent`, no `authoredContent`; every v2 object passes `validateShapeV2` and uses no field outside `SHAPE_V2_FIELDS` | tests/test-404-shim-steps.cjs; tests/test-404-recipe-parity.cjs |
| AC9 | The R2 line is on the first moment of a draft framework once per shim process and absent for `active.json`; the R1 line and `enqueue_needed` come with `source: 'plugin_reference'`; the shim writes no file | tests/test-404-shim-steps.cjs |
| AC10 | Pilot files: the checks (a) to (f) of 3.11; the recipe part of the body is at most 60 lines; no `/mos:` name in the body outside the heading and the research-planner section; no "Quick pass or deep dive"; no fixed section name; the literal canon name is present once in the chat section; the 4 lens keys are present in challenge-assumptions | tests/test-404-pilot-declarations.cjs |
| AC11 | No second path: steps.cjs, plan.cjs and moment-cards.cjs require neither navigation-engine nor chain-executor nor the compose path of command-resolver; recipe-maps.cjs exports are unchanged; the walk mints no ledger gate | tests/test-404-no-second-path.cjs |
| AC12 | Part 8: the modules and the pilot bodies name no Theo tool other than `framework_step`, theo-context `framework_steps` and `framework_play`; no `play_method` | tests/test-404-part8.cjs |
| AC13 | Card chrome and `plain_line` of every recipe fixture pass 405's card-text rules | tests/test-404-recipe-parity.cjs (calls lib/mcp/card-text-rules.cjs) |
| AC14 | `node evals/recipes/score.cjs` exits 0 on the synthetic cases (each seeded fault is caught, the chat `canary` case included); the judge leg exits 77 with no key | tests/test-404-evals.cjs |
| AC15 | The measured gain of 3.13: 404-BYTES.md exists with the 4 quantities per pilot; pass lines (a) and (b) hold, or the miss is in the file with the owner's answer | scripts/dev/404-measure-bytes.cjs --check |
| AC16 | No room: a walk on either route ends after the last method moment with no `gate_render` and no `artifact_file` call | evals case `no_room`; tests/test-404-shim-steps.cjs |
| AC17 LIVE | Both pilots run end to end in the CLI and the local Code tab with a filing receipt; their traces pass T1 to T8; the chat run is 405 AC11.1 | 404-LIVE.md (owner reads) |

## 7. Order against 401, 402, 403 and 405

| Phase | Edge | Rule |
|---|---|---|
| 401 | F1 before S5 (R-6.9); slices 3 and 5 before S5; slice 6 file count minus 4 (3.11) | S5 starts after 401 slices 1, 3, 5 on main |
| 402 | `framework_play`, `gate_render`, `suggest_next` stay loaded up front (405 3.13); the shim is `alwaysLoad` as a server (.mcp.json), so its 2 new tools are listed up front | S7 after the 402 flip, or before it with a note |
| 403 | none | none |
| 405 | S1 needs slice 13 (plan.cjs); S2 needs slices 12 and 13; S5's chat section needs the built `framework_play` schema; slice 11 needs S5 and S6; note X-404-1 | OR-9 order kept |
| 405, owner items | O13 and O14 are answered before slice 13 is planned (405 section 12) | 3.8 states both branches |
| Theo repository | O5 correction of the 2 pilot methods (gate G-PWS); O2 lean result | S5 waits for G-PWS under the recommended option |

## 8. Risks (in order)

- R1 The Theo correction (O5) takes long. S5 and so the phase wait. Control: the owner may pick the other option of O5.
- R2 The 405 player and the shim walk drift apart. Control: one planner file, note X-404-1, AC6.
- R3 theo-mcp field names are UNVERIFIED (R-3.4, R-5); a top-level `refusals` key would classify a row as refused (theo-structure.cjs:146). Control: S0 before S1 freezes the reader.
- R4 Part 8 in the chat is prompt plus eval, not code. Control: literal name, the `canary` case, the live trace of slice 11; O14 = yes would close it.
- R5 In the chat the model builds the `framework_play` input from a raw row (cost, copy errors). Control: the server checks of 405; the relay label; AC6 on the relayed input of the live trace.
- R6 The byte gain is small or negative for challenge-assumptions. Control: AC15 shows it before S5 merges.
- R7 405 changes contract v2 or the player while 404 builds. Control: S2 pins major 2; a 405 change is a 405 design note first (OR-23).
- R8 The Part 8 hook blocks `brain_framework_walk` (an unknown tool name with id strings). Control: S3 tests the hook verdict on fixture payloads; the table row in data/theo-tool-classes.json.
- R9 Shim tools stay outside the born-wired lint (recorded gap, 3.7).
- R10 Card-fire false blocks after the prose rewrite. Control: the numbered-prose backstop is retired (R-9.3); 402 measures again after the pilots.

## 9. Owner items (recommendation first)

O1 is withdrawn: 405 r5.2 gives the player `flow`, `source` and `notices` at birth. O3 (rollout in batches) moves to plan 404.1 and is asked there.

O5 (new). Recommendation: fix Theo first for the two pilot methods; build everything else now.
- Picture: the PWS chapters teach Red Teaming as five steps in a fixed order that end in a portfolio. Theo holds five moves in any order, and no portfolio step. For Root Cause Analysis the chapters add a ranking move and a second way back that Theo does not hold.
- Question: may 404 file the correction with the Theo repository and hold only the pilot rewrite (slice S5) until Theo serves the PWS flow?
- Why it matters: the two pilots are the model for about 28 more commands. A pilot that teaches a flow the PWS source does not hold repeats the fault 28 times.
- Default (the design as written): yes. If no: the pilots play what Theo serves today with the draft line (R2 allows a draft); the declarations follow the as-served fixtures (3.2 worked examples); gate G-PWS is dropped; when Theo is corrected later, the drift check (rule M4) reports it and each pilot needs one frontmatter change.

O2. Recommendation: yes, as a Theo-side follow-up that does not block 404.
- Picture: in the chat, Theo sends each method with all its source notes, and the plugin cannot trim it there.
- Question: may 404 ask the Theo repository for a lean `framework_steps` result (only the fields of the step record and the flow)?
- Default: no change in 404; S7 files the request; it is a precondition of the chat pass line in plan 404.1. If O14 = yes in 405, this item is not needed.

O4. Recommendation: yes.
- Picture: R1 says "show the plugin fallback and add a to-do for Theo". The chat player is read-only and cannot write that to-do.
- Question: in the chat, may the "no Theo steps" line show without a to-do entry, which the next terminal or Code tab run of the same room writes?
- Default: yes (as written). If no: the chat refuses to play a framework with no Theo steps and says to open it in the Code tab; nothing else changes. Both pilots have Theo steps, so neither answer changes a pilot.

405 items that 404 depends on (owned by 405): O13 (recommended: picks in the method card) and O14 (recommended: no server-side Theo read in 405). 3.8 states what changes for each other answer.

## 10. After Phase 404: plan 404.1 (rollout) and how a later command joins

Phase 404 is done when AC1 to AC17 hold for the two pilots. Plan 404.1 is a separate plan with its own criteria and gates. It starts after 405 slice 11 passes (the two pilots in the chat).

How a command joins the recipe path (the same 6 steps for every command):
1. Coverage: 404-COVERAGE.md has a row for its primary framework on both routes (steps, status, flow kinds), and the flow agrees with the PWS source (the G-PWS check for that method, with file and heading).
2. Declaration: `hitl_stages` from `deriveStages` on its fixture; the backfill entry.
3. One row in data/framework-recipes.json.
4. The thin body (3.10) and the mirror.
5. Fixtures, the parity and declaration tests (data-driven: one test file reads the recipe table; no test file per batch), and the eval cases; AC15 for that command.
6. Live traces on both routes that pass the scorer.

Criteria of 404.1, to be fixed in its plan: the full coverage count of the 38 registry frameworks (moved out of S0); the list of commands in order of user value; a batch size (owner item O3, asked then); a chat pass line for bytes (after O2 or O14); the end count (every command whose primary framework has Theo steps that agree with the PWS source; the others stay prose with the R1 queue entry). Gates per batch: the scorer green on live traces of both routes; the count pins of 3.11 moved and stated; no new contract field.

A command that is not a framework walk (the OR-26 class, file-meeting first) does not join through this path. Its design is in the 405-MCP-PARITY files. If that design gives it staged moments, it declares `hitl_stages` and emits contract v2 objects like a recipe, and plan 404.1 takes it only when the parity design names it.

## 11. Minors

| Id | Outcome |
|---|---|
| D-m1 | FIXED with F4 (3.2) |
| D-m2, CD-m2, ZO-m3 | FIXED with F16: the shim writes nothing; `sessionRoomShape` is not needed |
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

## 12. For one narrow re-review

Sections to read: 0 (outcomes), 3.2 (rule M and the worked examples), 3.3 (the recipe table and the reader), 3.4 (the graph, the return rule, the two appliers, the loop argument), 3.5 (step record, paging, F.0 labels), 3.7 (the two shim tools), 3.11 (moved pins), 3.13 (the measure), 3.14 and O5 (PWS against Theo), and the AC rows AC3 to AC7, AC15.

Attack points:
1. Is a walk store with a second tool in the shim the smallest way to keep the model from applying the rules, or is one stateless result enough?
2. Does rule M give the same stage list for every legal Theo flow, also with two nested returns?
3. Is the per-node return count the rule of the 405 player (note X-404-1)?
4. Is gate G-PWS checkable from titles, kinds and positions only?
5. Does the Part 8 hook allow `brain_framework_walk` payloads (R8)?
6. Is pass line (a) of AC15 reachable for challenge-assumptions?
