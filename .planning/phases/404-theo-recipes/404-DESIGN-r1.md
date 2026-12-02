---
phase: 404
title: "Methodology commands as thin Theo recipes"
status: DESIGN r1 (elephant); Goldfish round 1 next
date: 2026-11-27
canon_parts: [3, 7, 8, 9, 11, 12]
base: work/405-desktop at c857ee3d0
inputs: 404-CONTEXT.md (rulings), 404-RESEARCH.md (code facts; ids R-n.n below point there), 405-DESIGN.md r5.1 (3.6, 3.12, 3.13, slices 11 to 14), 401-405-PROGRAM.md, 400.1-RESEARCH.md K7 and K8
rules: GUESS marks a guess. A field that a 405-owned object needs is an owner item (OR-23), never a design choice here.
---

# 404 DESIGN r1

## 1. Goals

- G1 A methodology command gets its steps from Theo and plays them; it no longer carries the method as prose.
- G2 Every decision moment of a recipe is a Shape F shape, emitted as one contract v2 object (`mindrian.shape.v2`, 405-DESIGN 3.12.2). The terminal text, the AskUserQuestion card and the MCP App view render that same object (OR-21).
- G3 The terminal and the local Code tab read steps through the guarded Brain route; the Desktop chat reads them from theo-context and plays them as step cards with no helper agents (OR-13, OR-7).
- G4 R1 and R2 are honoured on both routes: a framework with no Theo steps gets a labelled plugin-reference fallback; a draft framework gets one sentence, once.
- G5 Only `{framework: <canonical name>}` leaves the machine (Part 8). The step tool refuses any other payload before the wire.
- G6 Two pilots prove it: /mos:challenge-assumptions and /mos:root-cause. Scenario evals through Jev. Then a gated rollout.

## 2. Non-goals

- A second selection path. The command is still picked by `dispatchSensors` -> `decide()` -> resolver; the recipe runs inside the picked command. The next move after a recipe comes from `suggest_next` only (R-1.5).
- A second gated loop. A recipe composes shapes (`hitl_stages`); it never chains commands; runChain stays the one gated loop over commands (R-1.8).
- A new Shape F field, a new shape, a new MCP App view (OR-23; 405 owns the views).
- A new mindrian-os tool. The tool count pin 76 (R-8.6) is moved only by 405 and 400.5.
- Fan-out to subagents (section 3.6). No dependency on the Phase 403 lens-worker.
- A quick or deep branch built on Theo marks (400.1-RESEARCH.md:274: only 2 frameworks mark optional steps).
- The persona and hat cards (OR-24, Phase 400.2.1) and /mos:think-hats.
- The firing-block text in commands (401 slice 6 owns it, 401-DESIGN.md:192).
- theo-context `play_method` (it takes the person's own items; R-5, Part 8).

## 3. The design

### 3.1 What a recipe is

A recipe is three things, and only the first lives in the command file:

1. A declaration in the command frontmatter: the existing `hitl_stages` record (Form B of docs/HITL-SHAPE-DECLARATION-CONTRACT.md), plus the existing `frameworks` list and `connector.framework` (the primary framework). No new frontmatter key.
2. A step list, read at run time from Theo for the primary framework, never stored in the repo (Brain IP rule, 400.1-RESEARCH.md:191).
3. A moment plan: a pure local function turns the step list and its Theo flow controls into an ordered list of moments, and each moment into one contract v2 object.

Plain picture: the command says "I am a Red Teaming walk; my moments are a basket, then step cards, then a filing gate, then a next move". Theo says what the steps are. The planner draws the cards.

Naming: the code word "recipe" already means an ordered command chain in lib/core/recipe-maps.cjs (R-1.4). The new code lives under `lib/core/framework-recipe/` and its functions say "framework recipe", so a reader never confuses the two.

### 3.2 The declaration (per pilot)

The pilots move from `hitl_shape` (Form A) to `hitl_stages` (Form B). The stage list is the recipe declaration. Each stage maps to one moment kind of 3.4.

challenge-assumptions:
```yaml
hitl_stages:
  - stage: "pick the attacks"
    shapes: ["F.8"]
    mode: "parallel"
  - stage: "play each attack"
    shapes: ["F.2"]
    mode: "ordered"
  - stage: "file the brief"
    shapes: ["F.0"]
    mode: "gate"
  - stage: "next move"
    shapes: ["F.1"]
    mode: "gate"
hitl_why: "Pick which attacks to run in any order, play each one as a step card, approve the filing, then pick one next move."
```

root-cause:
```yaml
hitl_stages:
  - stage: "walk the steps"
    shapes: ["F.2"]
    mode: "ordered"
  - stage: "pick a technique"
    shapes: ["F.1"]
    mode: "gate"
  - stage: "go back or go on"
    shapes: ["F.1"]
    mode: "gate"
  - stage: "file the statement"
    shapes: ["F.0"]
    mode: "gate"
  - stage: "next move"
    shapes: ["F.1"]
    mode: "gate"
hitl_why: "Walk the steps in order, pick one of two techniques, choose to go back or go on after the test, approve the filing, then pick one next move."
```

The `connector.surface: F.2` of root-cause stays (it names the decision surface of the reach, R-6.4) and now agrees with the first stage. The flat `hitl_shape` lines are removed, so the per-shape counts move: F.8 minus 1, F.9 minus 1. 401 F1 freezes counts only for its own slice; 404 states the move in its plan.

### 3.3 Step source and the step reader

One pure module, `lib/core/framework-recipe/steps.cjs`, used by both routes.

- Reuse: `classifyCallResult` (R-3.1), `parseReferencePhases` (R-3.2), the sr-steps whitelist pattern and caps (R-3.3). sr-steps and theo-structure are not changed.
- `pickSteps(row)` keeps 9 fields per step: `stepId`, `label`, `flowKind`, `stepKind`, `runIt`, `artifactRubric`, `expectedOutput`, `transitionCriteria`, `presentationOrder`. `expectedOutput` and `transitionCriteria` are read from `authoredContent` first, then the top level (R-5: they are nested on theo-context; GUESS for theo-mcp). Caps as sr-steps. `controlJson` is parsed once into `controls[]` (`kind`, ordered step positions, `condition`, `return_to` position) and the string itself is dropped. Every other field is dropped (`sourceRefsJson`, `rawContent`, copies, `basis`, `diagnostics`, `frameworkIdentities`).
- Positions, not Theo ids, link controls to steps (action ids map to the step whose `stepId` ends with the action slug; GUESS on the slug rule, tested on the two pilot fixtures).
- `readSteps({framework, fetchRow, referencePath})` returns `{framework, source: 'theo' | 'reference' | 'none', reason, status: 'draft' | 'active' | null, steps, controls}`. `source: 'reference'` when the classifier gives anything but `served` and the command reference has `### Phase` headings (R1). `source: 'none'` when neither exists.
- `fetchRow` is injected: the shim passes the guarded `callTool`; the chat path passes nothing (the model already has the theo-context row, 3.8).

Route per place (OR-13, program C7 left item):

| Place | Step tool | Why |
|---|---|---|
| CLI, local Code tab | `brain_framework_steps` on the mindrian-brain shim (guarded route) | OR-13: the guarded route stays there; when the shim tool is listed it wins, also in the Code tab where theo-context is listed too |
| Desktop chat (hookless place, launcher marker `mcpb` or `bridge`) | theo-context `framework_steps`, then `framework_play` on mindrian-os | 405-DESIGN 3.6: no guarded route in the extension |
| No room (P3, P5) | theo-context cards only (405 3.10); no filing | 405 G7 |

### 3.4 The moment plan (`lib/core/framework-recipe/plan.cjs`)

`planMoments(stepsResult, declaration)` returns an ordered list of moments. The shape of each moment is fixed by this table and is checked against the declared stage list; a mismatch fails the test, not the run.

| Theo flow | Moment | Shape | Renderer and options (R-7) |
|---|---|---|---|
| any-order group | basket | F.8 | `renderShapeF8`, options = step labels, no recommended, no pre-check; more than 4 pages in the terminal |
| ordered-dependency step, or a step chosen from a basket | step card | F.2 | `renderShapeF2`, verbs "Next step", "Back", "Stop here" (Free-Text is appended by the renderer) |
| choice between steps | choice | F.1 | `renderShapeF1`, verbs = the two step labels; the Theo condition line goes to `notice` |
| repeat-return | go back or go on | F.1 | verbs "Go back to <label>", "Go on"; after 2 returns: "Go on", "Stop here" (the 2-return cap of K8; never an automatic loop) |
| end of the walk | filing gate | F.0 | through `gate_render` (ledger, `gate_answer`); approve label "File to <section>" where section = the command's `produces` folder |
| after filing | next move | F.1 | `suggest_next` (405 C3 next-move card); no command name in the recipe |
| R1 reference phase | step card | F.2 | as a step card; `notice` = "From the plugin reference, not Theo." |

Why not F.9 and F.5 (program 2f proposal): F.9 renders an APPROVE / REJECT / DEFER question per item, and F.5 drops every verb outside a closed set, so step labels vanish (R-7). F.2 and F.1 take open verbs and say the right thing.

R2 notice: the first moment of a framework with `status: 'draft'` carries `notice` = "Theo's <framework> method is a draft." Once per session per framework (the shim process keeps a set; in the chat the player store keeps it per binding).

R1 notice: for each listed framework other than the primary with 0 Theo steps, one line, once, before the first moment: "<names> have no Theo steps yet; this run uses Theo's <primary> steps and the plugin reference." Listed frameworks with steps (Systems Thinking for root-cause) are not run and not named; the next-move card may offer them through `suggest_next` (400.1 K8 pilot 2).

### 3.5 One object, three renderers

`lib/core/framework-recipe/moment-shapes.cjs` turns a moment into a v2 object with 405's `toShapeV2(rendered, extras)` (405-DESIGN 3.12.2): `rendered` is the lib/hmi renderer output of 3.4; `extras` gives `verb_ids` (stable ids: step `stepId` slugs, or `next`, `back`, `stop`, `go_back`, `go_on`), `progress {stage, step, of, title}`, `notice`, `plain_line`, `defs`. Every field used exists in contract v2: no new field (OR-23).

| Renderer | Input | Output |
|---|---|---|
| Terminal text | `zones` of the v2 object (the lib/hmi renderer output, byte-unchanged) | printed text |
| AskUserQuestion card | the v2 object through 405's AskUserQuestion adapter (`appendAskUserQuestionTrailer` today, R-7) | one AskUserQuestion call with the same option ids and labels |
| MCP App view | the v2 object in `structuredContent` of `framework_play` (step, basket, choice, return) or `gate_render` (filing) | the 405 framework-player view or decision view |

Step card text (Feynman rules of 405 3.12.4 apply to MindrianOS chrome and to `plain_line`): heading = step label; body = Theo `runIt`, folded after 60 words; "What you end with" = `expectedOutput`; "Done when" = `transitionCriteria`. Theo text is shown as Theo gave it.

### 3.6 Execution: one step at a time, in the main thread, everywhere

K8 pilot 1 planned 5 lens-worker calls through `_dispatchFanOut`. That path calls no agent (R-2.1), the lens-worker does not exist (R-2.4), and the chat has no agents (OR-13). So both places run the same way: the person picks the attacks on the F.8 basket, then each chosen attack plays as one F.2 step card in the main thread, in the order picked. The tension-map synthesis of the lens engine (R-2.5) is not reused in the pilot: the filed brief lists the attacks and the person's answers.

Effect: the edge 403 -> 404 is gone; gate G1 of K8 ("material: 5 parallel workers") is no longer material (picking steps is an ordinary choice under OR-4), so no moment of the pilots needs the click proof. The filing approval is an ordinary choice too (OR-4 names room creation and claim confirmation only).

### 3.7 Terminal and local Code tab path

1. The command body tells Larry: "If `brain_framework_steps` is in your tools, call it with the primary framework."
2. New shim tool `brain_framework_steps` in scripts/mindrian-brain-mcp-client.cjs:
   - `inputSchema: z.strictObject({ framework: z.string().min(1).max(128) })` (the shim pattern, R-4.3).
   - Before `callTool`: the name must equal one entry of data/framework-names.json after `normalizeFrameworkName` (R-1.1); the canonical spelling is what is sent. Else refuse `unknown_framework`, no call.
   - On a marked process (`MINDRIAN_LAUNCHER` is `mcpb` or `bridge`, 405-DESIGN 3.0) refuse `local_session_required`, no call. This holds even if 405 SP7e puts the shim in the extension.
   - Calls `callTool('framework_step', {framework})` once. The wire payload is exactly `{framework}` (R-3.6 accepts it as `known_tool_shape`).
   - Returns `{framework, source, reason, status, notices, moments: [v2 objects]}`: the steps are whitelisted (3.3), the moments planned (3.4) and shaped (3.5) inside the shim. The model does not copy steps.
   - R1 queue entry: one `enqueue(roomDir, {framework, source: 'live_reach', missing_dimensions: ['structure']})` per empty framework when the shim knows the room. GUESS: the shim resolves the room the way brain_ask builds its shape "from the room bound to this session" (scripts/mindrian-brain-mcp-client.cjs:238); the slice confirms it or the AC is re-scoped.
3. Larry walks `moments` in order: prints `zones`, fires AskUserQuestion with the same options, records the answer locally; on the filing moment calls `gate_render` with the v2 object (405's optional `shape` input), then `artifact_file` with `client_write_id` (405 receipts); then `suggest_next`.
4. Part 11: the shim exports no `connectors` today (R-4.4). The slice adds the tool's `hitl_shape: "F.2"` and `hitl_why` where the shape lint reads MCP tools, or records it as a born-wired gap with a reason (see risk R5).

### 3.8 Desktop chat path (no helper agents)

1. The command loads as a skill. The body tells Larry: "If `brain_framework_steps` is not in your tools, call theo-context `framework_steps` with the primary framework name only, then `framework_play`."
2. theo-context gives the raw row (R-5). Larry calls `framework_play` once with the framework, the steps, and (owner item O1) the flow controls. The player runs `planMoments` and `moment-shapes` server side (the same modules as the shim) and returns the first moment as a v2 card; `player_step` moves Next and Back (405 G-9).
3. A basket, choice or return moment shows as the framework player card with the F.8 or F.1 controls; the filing moment goes to `gate_render` and the decision card; the next move to the next-move card.
4. Every card result text is a complete answer (405 H3, G-1), so the recipe still works as text if a card does not paint (405 decision rule, 3.12.5).
5. Without O1 the chat recipe can play only a straight list of steps: no basket, no choice, no go-back card. That breaks OR-21 (b) parity for both pilots, so O1 blocks the chat leg, not the terminal leg.

### 3.9 Filing, IP and Part 8

- The filed artifact holds the person's answers under the step labels, the source line (Theo or plugin reference) and the draft line; it never holds `runIt`, `expectedOutput` or `transitionCriteria` text (Brain IP rule: step text in memory only).
- Filing target: the command's `produces` folder (challenge-assumptions files to `challenge/`, not "competitive-analysis", R-6.2).
- Nothing from the room enters a Theo call. The recipe never calls `play_method`. A test greps the pilot bodies and the three modules.

### 3.10 What the pilot command bodies say (thin)

About 20 lines each: who Larry is (one line, voice file read stays), which step tool to call per place (3.7, 3.8), "walk the moments in order; never add, drop or reorder an option", the filing rule (3.9), "after filing call suggest_next". Removed: "Quick pass or deep dive?", the "follow the framework phases" paragraph, the hardcoded /mos:find-bottlenecks line (R-6.5). Kept unchanged: the firing block (401 slice 6), the root-cause research-planner section, the job keys of Phase 400.

## 4. The pilots

| Pilot | Why it is a pilot | What it proves |
|---|---|---|
| /mos:challenge-assumptions | Theo flow is one any-order group of 5 (R-5); 3 of 4 listed frameworks have 0 steps; draft | F.8 basket then F.2 step cards; R1 line for 3 frameworks; R2; filing to `challenge/` |
| /mos:root-cause | Theo flow has ordered sequences, a choice and a repeat-return (R-5); 5 Whys has 0 steps; Systems Thinking has steps but is secondary; draft | F.2 walk, F.1 choice, F.1 go back or go on with the 2-return cap; R1 for 5 Whys; no hardcoded next move |

Rejected as a third pilot: /mos:think-hats. It is the only `active` framework (no R2) but it is a lens-engine client of the hat family that OR-24 gives to 400.2.1. The `active` path is covered by an eval fixture instead. Rejected: /mos:dominant-designs (its own Theo reader exists, R-3.4; a second reader would be duplicated, not reused).

Between them the two pilots cover all four Theo flow kinds, R1 and R2.

## 5. Slices (build order) and file table

| # | Slice | Depends on | Create | Modify |
|---|---|---|---|---|
| S0 | Coverage re-read: count steps, status and flow kinds for the 38 registry frameworks on both routes (generic names only, counts only, no step text kept) | none | .planning/phases/404-theo-recipes/404-COVERAGE.md | none |
| S1 | Step reader and moment plan (pure) | S0 | lib/core/framework-recipe/steps.cjs, lib/core/framework-recipe/plan.cjs, tests/fixtures/404/ (synthetic step text, real positions and flow kinds), tests/test-404-step-reader.cjs, tests/test-404-step-plan.cjs | none |
| S2 | Moment shapes on contract v2 and the parity test | S1; 405 slice 12 on main | lib/core/framework-recipe/moment-shapes.cjs, tests/test-404-recipe-parity.cjs | none (405 files are read, not edited) |
| S3 | Shim step tool | S1, S2 | tests/test-404-shim-step-args.cjs | scripts/mindrian-brain-mcp-client.cjs; the shim tool-list tests that pin the list (R-4.7, enumerated in the plan); docs/HITL-SHAPE-DECLARATION-CONTRACT.md only if the lint gains MCP shim tools |
| S4 | Player flow input (only if O1 = yes) | S2; 405 slice 13 on main | tests/test-404-player-flow.cjs | lib/mcp/tools/framework-play.cjs (input: optional `flow`, `source`), wire snapshot, tests/test-270-tool-schema-budget.cjs bytes (count unchanged) with a dated block |
| S5 | Pilot rewrites | S3 (and S4 for the chat leg) | tests/test-404-pilot-declarations.cjs, tests/test-404-part8.cjs, tests/test-404-no-second-path.cjs | commands/challenge-assumptions.md, commands/root-cause.md, their skill mirrors (scripts/build-skill-mirrors.cjs), data/command-registry.json and data/connector-registry.json (regenerated), dist/ (regenerated) |
| S6 | Scenario evals | S5 | evals/recipes/challenge-assumptions.json, evals/recipes/root-cause.json, evals/recipes/run.cjs, evals/recipes/README.md | scripts/jev-devtime-client.cjs (one default-off `framework_recipe` profile) |
| S7 | LIVE legs: CLI, local Code tab; chat handed to 405 slice 11 | S5, S6 | 404-LIVE.md | none |
| S8 | Rollout in batches (after O3) | S7 green; O3 | per batch: tests/test-404-rollout-<n>.cjs | per batch: up to 5 commands whose primary framework has Theo steps (from 404-COVERAGE.md), mirrors, registries |

`tests/run-all-404.sh` runs S1 to S6 tests plus `node scripts/check-shape-declaration.cjs`, `node scripts/check-hitl-stages.cjs`, `node scripts/build-connector-registry.cjs --check`, the 361 and 364 suites (they share `classifyCallResult`), and the 405 parity test.

## 6. Acceptance criteria and tests

| AC | Criterion | Test |
|---|---|---|
| AC1 | `pickSteps` keeps exactly the 9 fields, reads `expectedOutput` and `transitionCriteria` from `authoredContent`, caps lengths, drops `controlJson` after parsing it into `controls` | tests/test-404-step-reader.cjs |
| AC2 | `readSteps` gives `source: 'theo'` on a served fixture, `'reference'` with the classifier reason on each non-served outcome, `'none'` with no reference; `status` copies `orchestrationStatus` | tests/test-404-step-reader.cjs |
| AC3 | Plan of the Red Teaming fixture = 1 F.8 basket, then one F.2 card per chosen step, F.0, F.1; plan of the Root Cause Analysis fixture = F.2 x2, F.1 choice, F.2, F.1 return (cap 2, then "Go on" and "Stop here"), F.2, F.0, F.1; a 0-step fixture plans from reference phases with the R1 notice on each card | tests/test-404-step-plan.cjs |
| AC4 | The plan's shapes equal the declared `hitl_stages` shapes in order for both pilots | tests/test-404-step-plan.cjs |
| AC5 (parity) | One F.8 moment object (the Red Teaming basket fixture) through the terminal renderer, the AskUserQuestion contract and the MCP App view model (405 adapter) gives the same option ids in the same order, the same labels, `recommended` null, `select` multi, and the same answer payload `{gate_id, chosen, verdict}`. The same check runs for the F.2, F.1 and F.0 recipe moments | tests/test-404-recipe-parity.cjs |
| AC6 | Every recipe v2 object passes `validateShapeV2` and uses no field outside `SHAPE_V2_FIELDS` | tests/test-404-recipe-parity.cjs |
| AC7 | `brain_framework_steps` refuses an extra key (schema), a non-canonical name and a marked process, each before `callTool` (a spy records 0 calls); a canonical call sends exactly `{framework}` once | tests/test-404-shim-step-args.cjs |
| AC8 | The shim result carries whitelisted steps only (no `sourceRefsJson`, no `controlJson` string) and is under 12,000 bytes for every fixture | tests/test-404-shim-step-args.cjs |
| AC9 | R2 notice appears on the first moment of a draft framework once per process; not for an `active` fixture | tests/test-404-step-plan.cjs |
| AC10 | Pilot files: `hitl_stages` valid, no flat `hitl_shape`, `check-shape-declaration.cjs` passes; no `/mos:` command name in the body outside the research-planner section; no "Quick pass or deep dive"; the filing section equals `produces` | tests/test-404-pilot-declarations.cjs |
| AC11 | No second path: the three modules do not require navigation-engine, command-resolver's compose path or chain-executor, and do not change recipe-maps.cjs exports | tests/test-404-no-second-path.cjs |
| AC12 | Part 8: the modules and the pilot bodies name no Theo tool other than `framework_step`, theo-context `framework_steps` and `framework_play`; no `play_method`; the artifact template holds no `runIt` text | tests/test-404-part8.cjs |
| AC13 | Card chrome and `plain_line` of every recipe fixture pass 405's card-text rules F1 to F8 | tests/test-404-recipe-parity.cjs (calls lib/mcp/card-text-rules.cjs) |
| AC14 | `node evals/recipes/run.cjs --offline` green with the negative legs (Theo unreachable, 0 steps, draft, egress blocked, extra wire key refused); the Jev leg exits 77 with no key | evals/recipes/run.cjs |
| AC15 (if O1 = yes) | `framework_play` with `flow` plays the same moment list as the shim for both fixtures; without `flow` it plays a straight list and says so in `notice` | tests/test-404-player-flow.cjs |
| AC16 LIVE | Both pilots run end to end in the CLI and the local Code tab with a filing receipt; the chat run is 405 AC11.1 | 404-LIVE.md (owner reads) |

## 7. Order against 401, 402, 403 and 405

| Phase | Edge | Rule |
|---|---|---|
| 401 | F1 before S5 (frontmatter keys after a `# ---` line are not parsed, R-6.9); slices 3 and 5 before S5 (401-DESIGN.md:199); slice 6 owns the firing block | S5 starts after 401 slices 1, 3, 5 on main. If 401 slice 6 lands after S5, it edits the pilot block like every other command |
| 402 | `framework_play`, `gate_render`, `suggest_next` stay loaded up front (H1, H3, 402-DESIGN.md:54-56); the shim is not in 402's mindrian-os hot list | S7 runs after the 402 flip, or before it with the note "deferral not yet on" |
| 403 | none (3.6) | ROADMAP.md:4482 needs no 403 edge |
| 405 | S2 needs slice 12 (contract v2, adapters); S4 and the chat leg need slice 13 (`framework_play`); the next-move card needs slice 14; 405 slice 11 needs S5 and S7 | OR-9 order kept: 405 foundation, 401 and 402 overlap, 404, 405 slice 11 |
| 400.5 | both 400.5 and 405 slice 13 change scripts/mindrian-mcp-server.cjs; 404 does not edit it | none |

S0 and S1 are pure and may be built any time after this design is clean (no shared file). S2 onward wait for 405 slice 12.

## 8. Risks (in order)

- R1 Model copying in the chat. The model passes theo-context steps into `framework_play`; a step can change on the way (program C8). Control: the player whitelists and plans server side; AC15 compares the plan; a digest check is not possible without a server-side Theo read (see Goldfish point 3).
- R2 Chat payload. theo-context returns the full row (R-5); no plugin code can trim it in the chat. Control: owner item O2 (a lean result on the Theo side).
- R3 theo-mcp field shape is UNVERIFIED (R-3.4, R-5). If it differs from theo-context, `pickSteps` reads the wrong keys. Control: S0 reads one row shape on the guarded route (field names only) before S1 freezes the whitelist.
- R4 F.8 pages at 4 in the terminal; Red Teaming has 5 moves, so the basket shows 2 pages. Control: accepted; the MCP view shows 5 rows (405 G-5 limit is 5).
- R5 Part 11 gap: shim tools are outside the born-wired generator (R-4.4). Control: S3 states the HITL shape where the lint can read it, or records the gap with its reason in the plan.
- R6 The R1 queue entry in the terminal depends on the shim knowing the room (GUESS, 3.7). In the chat no queue entry is written (O4).
- R7 405 changes contract v2 or `framework_play` while 404 builds. Control: S2 pins `contract_version.major` 2; any 405 change is a 405 design note first (OR-23).
- R8 Card-fire false blocks after the prose rewrite (program C29). Control: the numbered-prose backstop is retired (R-9.3); 402 re-measures after the pilots.
- R9 Shape count drift: F.8 and F.9 flat counts drop by 1 each. Control: stated in the S5 plan; no other phase pins them after 401 F1.

## 9. Owner items (recommendation first)

O1. Recommendation: yes. Let `framework_play` take two optional inputs, `flow` (the step kinds, groups, choices and go-back points) and `source` (Theo or plugin reference).
- Picture: the chat player today gets a plain list of steps. It cannot know that Red Teaming's five moves can go in any order, or that Root Cause Analysis offers a choice and a way back.
- Question: may the 405 framework player gain these two optional inputs (a tool input, not a new Shape F field), built by 404 after 405 slice 13?
- Why it matters: without it the chat shows a straight list while the terminal shows a basket and a choice, which breaks OR-21 (b).

O2. Recommendation: yes, as a Theo-side follow-up that does not block 404.
- Picture: in the chat, Theo sends each method with all its source notes, about 29 KB a call (measured on the guarded route), and the plugin cannot trim it there.
- Question: may 404 ask the Theo repo for a lean `framework_steps` result (only the 9 fields the recipe uses)?
- Why it matters: every chat recipe pays this size on the first step.

O3. Recommendation: yes, with the eval gate.
- Picture: after the two pilots, about 28 more commands have Theo steps. Asking you before each one is slow.
- Question: after both pilots pass in the CLI, the Code tab and the chat, may rollout go in batches of up to 5 commands, each batch only when its evals are green, without a card per batch?
- Why it matters: it sets the pace of the rollout slice S8.

O4. Recommendation: yes for the pilots; look again at rollout.
- Picture: R1 says "show the plugin fallback and add a to-do for Theo". In the chat the player cannot write that to-do without becoming a writing tool.
- Question: in the chat, may the "no Theo steps yet" line show without a to-do entry, which the next terminal or Code tab run of the same room then writes?
- Why it matters: it keeps the chat player read-only (the 405 count of read-only tools) at the cost of a later to-do.

## 10. For the Goldfish round

Reading list (in order): 404-CONTEXT.md; this file; 404-RESEARCH.md; 405-DESIGN.md sections 3.0, 3.6, 3.12.2, 3.12.3, 3.12.5, 3.13 and section 7 rows 11 to 14; data/hitl-stages-schema.json; docs/HITL-SHAPE-DECLARATION-CONTRACT.md; lib/hmi/shape-f1-renderer.cjs, shape-f2-renderer.cjs, shape-f5-renderer.cjs, shape-f8-renderer.cjs, shape-f9-renderer.cjs; lib/core/dominant-design/theo-structure.cjs; lib/core/research-planner/sr-steps.cjs; scripts/mindrian-brain-mcp-client.cjs; lib/core/part8-egress-guard.cjs:600-760; lib/core/chain-executor.cjs:340-460; commands/challenge-assumptions.md; commands/root-cause.md.

Attack points:
1. Is the moment planner a second gated loop under the hitl-stages `dispatch_rule` (R-1.8)? The design says it composes shapes and holds no gate of its own except the filing gate through gate_render.
2. Does any field used in 3.5 fall outside contract v2 (OR-23)? Check `verb_ids`, `progress`, `notice`, `plain_line`, `defs` against 405-DESIGN 3.12.2.
3. Should `framework_play` read theo-context itself (server side, `{framework}` only) instead of taking model-copied steps? That would close R1 and R2 but adds an egress path to the extension that 405 3.6 did not design. Is O1 the smaller change?
4. The shim refuses on a marked process. Is that enough to keep the guarded Brain out of a one-click install if 405 SP7e puts the shim in the extension?
5. F.1 is used for a choice and for go back or go on. Is F.1 ("next move", MAX_K 3) the right shape for a choice inside a method, given the closed F.5 vocabulary? Is a new verb set needed, and is that a contract change?
6. Dropping the fan-out and the tension-map synthesis: does the pilot still do the job "attack the claims that carry the most weight" (commands/challenge-assumptions.md:12-14)?
7. The R1 queue entry: is the GUESS in 3.7 about the shim knowing the room true? If not, where does the entry come from?
8. Part 11: the pilots drop flat `hitl_shape`; does any generated registry, label list or count pin read the flat field for these two commands?
9. The step-id slug rule linking `controlJson` action ids to steps (3.3) is a GUESS. Is there a field that links them directly?
10. Parity AC5: does the 405 AskUserQuestion adapter exist as a function the test can call, or only as a rung inside gate-render?
