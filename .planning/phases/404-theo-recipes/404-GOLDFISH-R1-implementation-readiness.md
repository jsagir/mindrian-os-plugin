---
kind: goldfish report
phase: 404
round: 1
role: implementation readiness, model fable
target: 404-DESIGN.md r1
date: 2026-11-27
result: 4 Blockers, 6 Majors, 5 Minors
verdict: S0 and S1 near ready; S2 to S8 need design decisions
---

# 404 Goldfish round 1: implementation readiness

## Blocker

**B1. Sections 3.7 item 2, 3.4.** The shim tool input is `{framework}` only, but `planMoments(stepsResult, declaration)` needs the command declaration, `referencePath`, the `frameworks` list and the `produces` folder. Root Cause Analysis maps to 2 commands (R-6.7). The shim cannot select the declaration. Fix: state how the shim gets the command (a local-only `command` key that never goes on the wire, or planning outside the shim).

**B2. Sections 3.4, 3.7 item 3, 3.10, AC3.** The shim returns one static `moments` list from one call, but the walk is dynamic (basket pick and order, choice, return with a cap of 2 and changed verbs). "Never add, drop or reorder" conflicts with "play each chosen attack in the order picked". No state holder is named for the terminal. Fix: define the moment list as a graph with `next` rules per option id, and name who applies the rules and counts returns.

**B3. AC3, AC4, section 3.2.** The Root Cause Analysis plan in AC3 (F.2, F.2, F.1, F.2, F.1, F.2, F.0, F.1) does not equal the declared stages (F.2, F.1, F.1, F.0, F.1), also after collapse of runs. AC3 shows 1 card between the choice and the return, but the flow has 2 (chosen step, then step 5). AC4 cannot be green. Fix: write the exact stage-to-moment mapping rule and correct the stage list or AC3.

**B4. Section 3.8, S4, O1.** 405 AC13.2 gives the player F.2, F.3 and F.5 controls, a last F.4 card, input steps `{n, title, prompt}` and `player_step` Next and Back only. 404 needs F.8 and F.1 controls, 9 step fields, an answer path for basket and choice, and an F.0 end. The `flow` and `source` schemas are not written. O1 names 2 inputs, not the view change. S4 edits 405-owned view behaviour without a ruling. Fix: write the `flow` schema and list every 405 player change, then put all of them in O1.

## Major

- **M1 (AC5, 3.5).** The AskUserQuestion adapter and the MCP view-model function have no name (405 3.12.2 names only `toShapeV2`, `fromSupersetV1`, `validateShapeV2`). The answer payload `{gate_id, chosen, verdict}` has no source for the terminal or for step cards without a gate. F.8 pages at 4 in the terminal and shows 5 rows in the view. Fixture files are not named. Fix: name the 3 functions, the fixture file per shape, and the paging and answer rule.
- **M2 (3.4 R1, 3.7).** The R1 line needs step counts of the other listed frameworks, but the shim calls Theo once. The enqueue has no AC and no test. Fix: state the count source and add one AC with a test for the notice and the queue entry.
- **M3 (S5, 3.10).** Not in the file table: the lens-engine keys of challenge-assumptions (pinned by tests/test-130-cognitive-migration.cjs:204 and test-130-lens-engine-e2e.cjs:290), the artifact template file that AC12 tests, the root-cause "problem-definition" filing line, and the position of `hitl_stages` relative to the `# ---` line. scripts/stamp-firing-block.cjs reads only `hitl_shape`. Fix: list each key kept or removed, each pinned test, and the template path.
- **M4 (9, S8).** O1 = no has no defined pilot body for the chat. O4 = no has no designed path. O3 requires a chat pass, so S8 depends on 405 slice 11; the table says S7 only. Fix: add a default row per owner item and add 405 slice 11 to the S8 gate.
- **M5 (S6, AC14).** The scenario JSON schema, the pass rule and the `framework_recipe` profile fields are not defined. Fix: give one scenario example with fields and the assertion per negative leg.
- **M6 (5).** tests/run-all-404.sh has no creating slice and includes the 405 parity test that does not exist. S0 has no script, no check command, no AC, and needs a live Brain route. "Back" and "Stop here" have no defined effect. Fix: assign the runner to S1 with existence guards, give S0 a command and a done rule, and define the 2 verbs.

## Minor

- N1 (5): scripts/check-hitl-stages.cjs validates only data/hitl-stages-fixtures/; command frontmatter is validated by check-shape-declaration.cjs. Name the correct validator.
- N2 (3.7 item 4, R5): the Part 11 choice (declare or record a gap) is left to the slice. Decide it in the design.
- N3 (AC10): the body heading holds `/mos:<name>`; exclude it in the rule.
- N4 (AC9): the once-per-process set is in the shim, but the test is the pure plan test. Move the AC to the shim test.
- N5 (O2): no slice files the Theo request. Add one step.

Owner items: O1 real, but incomplete (B4). O2 real, safe default (no change). O3 real, safe default (no batch). O4 real, the default is the recommendation only.

## Report fields

- STATUS: DONE
- VERIFIED (read): 404-DESIGN.md, 404-CONTEXT.md, 404-RESEARCH.md; 405-DESIGN.md 3.12.2, 3.12.3 and slice rows 11 to 14; data/hitl-stages-schema.json; both pilot commands; lib/hmi/shape-contract-v2.cjs, lib/mcp/shape-app-adapter.cjs, lib/mcp/tools/framework-play.cjs and tests/test-405-shape-parity.cjs do not exist; the shim resolves a bound room (scripts/mindrian-brain-mcp-client.cjs:107-143).
- UNVERIFIED: lib/hmi renderers, part8-egress-guard.cjs, chain-executor.cjs, theo-structure.cjs and sr-steps.cjs not opened (RESEARCH facts ASSUMED); 405-DESIGN 3.0, 3.6, 3.12.5 and 3.13 not read in full; no test run.
- RISKS: the review is partial on the reading list. B4 and M1 depend on 405 text that can change before slices 12 and 13 are built.
- NEXT: resolve B1 to B4 in r2, send the enlarged O1 to the owner, then round 2.
