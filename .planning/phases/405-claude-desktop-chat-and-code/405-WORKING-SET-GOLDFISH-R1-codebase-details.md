---
kind: goldfish report
scope: working-set design
round: 1
role: codebase details, model fable
targets: 405-WORKING-SET-RESEARCH.md, 405-WORKING-SET-DESIGN.md r1
date: 2026-11-27
result: 2 Blockers, 7 Majors, 6 Minors. All claims PROVEN by read unless marked.
---

# Working-set design, Goldfish round 1: codebase details

## Blocker

**B1. Design e.5 row "new-project into ignite"; research section 5 "Start a room".** Claim: ignite holds the 3 gates; new-project is an older duplicate; the fold loses only Step 3. Code: ignite calls new-project as its backend. commands/ignite.md:57 ("the new-project scaffold delegation + birthRoom for B2"), :64 ("/mos:new-project is the scaffold backend invoked by ignite"), :188-190. Pins: tests/test-new-project-b2-gate.cjs, tests/test-115-surfaces-grep.sh:29-38, tests/run-all-289.sh:131, tests/run-all-383.sh:150. The fold table also omits new-project Steps 6.5, 7.5, 8, 8.5 (git and GitHub remote, commands/new-project.md:547-616). Fix: move the B2 block and the scaffold steps into ignite (or a reference) before the stub; list each new-project step with keep or drop.

**B2. Design e.5 row "deep-grade into grade"; research section 5 "Grade".** Claim: "grade already holds Full Parallel Mode"; "the same parallel grading". Code: different fan-out. deep-grade: calibrate once, then 1 agent per rubric component, 5 components (commands/deep-grade.md:88-104), Brain required (:233). grade --full: 1 subagent per room SECTION (commands/grade.md:151; :28); no calibrate step inside --full (only :93, Brain mode). Outputs differ: room/**/deep-grades/* against room/**/grades/*. A pipeline depends on deep-grade: pipelines/PWS_grading/CHAIN.md:10, :43; 01-deep-grade.md:25; 02-mullins.md:14 reads room/deep-grades/. Pins: tests/test-265-deep-grade-rubric.cjs:38, :224-242; tests/run-all-370.sh:101; lib/mcp/tool-router.cjs:400, :1728-1735. Fix: mark the fold OWNER or NOT SUPPORTED; name the pipeline and the tests.

## Major

**M1. Design e.2 "What follows the flag".** `visibility: hidden` has no reader. scripts/check-help-coverage.cjs:139-150 puts each non-admin command in the set that MUST be in data/help-groups.json; removal of 9 rows fails the gate (also tests/test-help-selector-lanes.cjs, tests/test-help-cards-render.cjs, lib/memory/help-renderer.test.cjs:90-95). lib/core/feyminto/next-move.cjs:467 and lib/workflow/f-selector-ranker.cjs:990-992 filter `admin` only, so a hidden command with a `serves_jtbd` is still offered. commands/help.md:35, :139 name `admin` only. Fix: add these 6 files to e.2 and e.8 with the `hidden` rule for each.

**M2. Design e.8 (pins of 113).** Named pins are correct: tests/test-400-job-sentences.cjs:78, :89, :145-152, :292, :306, :367; data/harness-manifest.json:11. Pins NOT named: tests/test-400-job-sentence-lib.cjs:279, :287; tests/test-400-review-lists.cjs:264 plus its review file of ids; data/orchestration-command-ledger.json:7 (`total: 113`); data/command-irreversibility-ledger.json:26 (`jev_calls: 113`); scripts/build-command-registry.cjs:101-113, :460-466: `INTERNAL_SURFACE_COMMANDS` holds `hmi-status` and `memory-cortex-reach`; the build THROWS when either file is deleted. Fix: add all to e.8.

**M3. Design e.8 row "description budget ... no fixture edit".** tests/test-400-description-budget.cjs:109-111 asserts the file set equals the fixture set. The file holds no read of deprecation entries. "Already reads" is false on HEAD; it rests on 401 slice 5, not built. Fix: state the dependency; if absent, the fixture changes at each delete.

**M4. Design e.8: name pins for hidden, folded and removed commands are missing.** Grep found 105 test files. Examples that fail on a body replacement or delete: tests/run-all-223.sh:171 (greps `SENS-05` in commands/bono.md); tests/run-all-164.sh:305, :379; 6 files tests/test-bono-*.cjs; tests/test-209-declared-implies-wired.cjs:157-178 (also pins export, mos, publish, scheduled-tasks, snapshot, command and skill); tests/test-130-cognitive-migration.cjs:199, :221 (hat-briefing); tests/test-150-spine-connector.cjs:51, :161 (memory-cortex-reach); tests/test-265-mos-reason-fanout.cjs:24; tests/test-358-b1-cli.cjs:21, :369-394 and test-358-b2-cli.cjs:22 (commands/room.md); tests/test-121-04-silent-observability.sh:47; tests/run-all-365.sh:294 (status); tests/run-all-237.sh:140 (snapshot); tests/run-all-252.sh:117-118 (rs-fetch, rs-explain); tests/run-all-163.sh:80-235, tests/run-all-265.sh:114-115, 5 files tests/test-trending-to-absurd-*.cjs with lib/core/trending-to-absurd/ (3 modules left without a caller). Data files not named: hitl-shape-backfill.json, layer-backfill.json, subagent-dispatch-grants.json, section-command-ledger.json, connector-coverage-ledger.json, mcp-tool-connectors.json, jev-labels/command-irreversibility.json, hitl-stages-fixtures/bono.json, tests/fixtures/341-registry-drift-baseline.json, tests/fixtures/400/domain-table.json. Fix: generate the pin list by grep per command name in the plan; do not hand-list.

**M5. Design e.1.3 deck.** The repair can run in the terminal, but 3 statements are wrong or missing:
(a) "`--sections` ... in its existing page shell ... the only new code": scripts/generate-deck.cjs is one top-level script; argv at :72-74; fixed section folders at :86-93; one template literal from :118. No shell function exists. A refactor is necessary. The page loads Chart.js from a CDN and Google Fonts (:126-127), against commands/deck.md:107.
(b) Frontmatter not named: `produces: ""` (:21), `connector.filing: memory_event_only` (:39), `frameworks: []` (:20), `connector.framework: null` (:36), `spine_consumed` and `explanation` name the resolver and runChain (:48, :50). GUESS: a recipe row keyed by primary framework has no key for deck.
(c) e.3 removes data/publish-needs.json; tests/test-deck-consolidation.cjs:158-171 requires a `make-land` job that resolves to `/mos:deck` in that file. The same test pins 3 distinct `routes_to` (:69-74), the skill file (:181-187) and the Part 8 sentences in deck.md (:196-205).
Also missed: deck.md:86 (prompts in skills/mos-deck-engine), :58, :60, :118, :122; mirror skills/deck/SKILL.md; scripts/check-deck-design.cjs exists and is not used by the repair.
Fix: add (a) to (c) to e.1.3 and e.8.

**M6. Design a.2 row 28 and e.2.** diffusion step 4 hands the roster to `/mos:intel-pipeline` (commands/diffusion.md:108-117), a command that e.2 hides. Fix: name the replacement (`research_run`) in row 28.

**M7. Design e.8 tool text row.** Not named: lib/mcp/session-room.cjs:355 (`/mos:graph --derive`); run-time strings lib/mcp/tool-router.cjs:1983, :1999, :2001, :2003 (`run /mos:${command}`), not only the description at :1961; lib/mcp/tools/room.cjs:109. Fix: add the 5 lines.

## Minor

- m1 (a.2 against b.1): b.1 lists a reference edit for diagnose and grade and a decision for systems-thinking; a.2 counts diagnose and systems-thinking as AS-IS. "AS-IS 20" is true for the loader only.
- m2 (b.3): "cannot reach by framework name" is true for the primary name only. root-cause is alone under "5 Whys Technique"; structure-argument under "MECE ..." (data/command-registry.json:3784-3792). The resolver (:188-193) also resolves a command id.
- m3: S-4 says "alphabetical"; the order is file-name sort (scripts/build-command-registry.cjs:343). Same result today.
- m4 (e.3 status row): lib/mcp/tools/status.cjs holds no reference to scripts/mos-status.cjs. Reword.
- m5 (V-7 "dark theme"): scripts/generate-deck.cjs:119 sets `data-theme="light"` with dark CSS variables.
- m6: commands/trending-to-absurd.md:145 says explore-trends has 6 stages; the reference has 5.

## Confirmed (no defect)

- a.2: all 23 reference rows: file, heading line, phase count correct. 0 end lines in references/methodology. All 29 `frameworks:` values correct.
- Split 20/4/5: reasons real for mullins, build-knowledge, build-thesis, diffusion, grade, discover, pipeline, causal and find-analogies.
- b.3: all 10 first commands match data/command-registry.json:3654-3796; the resolver takes `cmds[0]` (lib/workflow/command-resolver.cjs:433). "Six Thinking Hats" gives /mos:bono first (:3679-3684). Relabel names exist in data/framework-names.json:92, :259, :402.
- OR-36 parts exist: lib/mcp/app-views.cjs:324-326, :352-354, :383-385; views.cjs:454, :476-485, :522; `room_state` (tool-router.cjs:1031), `room_graph` graph-query (:1317, :1348), `export` instructions only (:1958-1983), `status_read`, `room_search`, `room_artifact`, `context_assemble`; all named scripts and lib/ui-shell/launch.cjs exist.
- Clusters Hats and Trends: the texts support both folds.

## Report fields

- STATUS: DONE
- UNVERIFIED: "bono cannot run" (commands/bono.md holds 8 steps and a `node` line at :103; no run); find-analogies Brain search; agents/grading.md tool grants; a write or egress inside publish-ops, room-question.cjs, generate-presentation.cjs; 404 and 401 design texts not read; whether references/deck/ is a path the 404 loader accepts.
- RISKS: B1 breaks process skill P1 of the first cut. B2 breaks pipeline PWS_grading. M1 fails the help gate at the first hide. M2 fails the registry build at the delete of hmi-status or memory-cortex-reach.
- NEXT: resolve B1, B2 and M1 to M7 in r2; replace the hand list of e.8 with a grep-derived pin list per command.
