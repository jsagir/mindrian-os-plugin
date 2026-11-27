---
kind: goldfish report
phase: 404
round: 1
role: codebase details, model fable
target: 404-DESIGN.md r1
date: 2026-11-27
result: 2 Blockers, 6 Majors, 10 Minors
---

# 404 Goldfish round 1: codebase details

Every finding is PROVEN by a file read unless marked GUESS. No command was run.

## Blocker

**B1. Sections 3.4, 3.5, R4.** Claim: the F.8 basket "shows 2 pages" in the terminal and the terminal prints `zones` byte-unchanged. Code: `renderShapeF8` has no page input. The body is `normalized.slice(0, MAX_TOGGLE_N)` only (lib/hmi/shape-f8-renderer.cjs:93, :107-110). `signals` says "page 1 of 2" (:121). No pager exists in lib/hmi. The fifth Red Teaming attack never prints. Fix: define who renders page 2 (a second render call with the remaining labels, or a 405 contract rule) and test it.

**B2. Section 3.5.** Claim: step card text (heading, `runIt`, "What you end with", "Done when") shows through the terminal renderer from `zones`. Code: `renderShapeF2`, `renderShapeF1` and `renderShapeF8` accept no body text. `zones.body` is the verb rows only (shape-f2-renderer.cjs:101-116; shape-f1-renderer.cjs:173-193). Only `renderShapeF0` takes `body` (shape-f0-renderer.cjs:43, :54). Fix: state where the step text is printed in the terminal (a v2 field plus a named terminal rule).

## Major

**M1. Section 3.5 table, AC5.** Claim: the AskUserQuestion card comes from `appendAskUserQuestionTrailer` with the same options. Code: the trailer reads `contract.verbs` (lib/hmi/selector-dispatcher.cjs:556). The F.8 contract has `options`, no `verbs`, and no option ids (shape-f8-renderer.cjs:124-142). Result for the basket: "verbs=0" and "the 0 options above". Fix: name the F.8 adapter path explicitly and add it to AC5.

**M2. S3, R-4.7.** The tool-list pins are not named. Red on a seventh shim tool: tests/test-267-mcpv2-brain-shim.cjs:135-137 (deepEqual against tests/fixtures/267/wire-snapshot-zod3.json and wire-snapshot-zod4.json); tests/test-267-mcpv2-zod4-contract.cjs:213 (`brainTools.length !== 6`); tests/test-257-strict-input-shapes.cjs:231-236, :370-401 (per-tool argument table; GUESS: red without a new row). Stays green: lib/core/mindrian-brain-shim.test.cjs:75-78, but its label becomes false. Fix: list these files and the two fixtures in S3 "Modify".

**M3. Section 3.2, S5, R9.** Claim: only the F.8 and F.9 flat counts move. Code: scripts/build-render-coverage.cjs:330 uses `stampFiring.parseShape`, which reads the flat `hitl_shape` line only (scripts/stamp-firing-block.cjs:97-107). The 4 rows leave data/render-coverage-registry.json (:179, :479, :659, :988). data/hitl-shape-backfill.json:42-44 and :164-166 still hold flat F.8 and F.9; `node scripts/backfill-hitl-shape.cjs` then rewrites the pilots back, and `--check` exits 1. Fix: add both data files to S5 and name the render-registry tests (tests/test-render-registry-*.cjs, tests/test-cirs-render-coverage-floor.cjs; red status is a GUESS).

**M4. Sections 3.6, 3.10.** The design drops the lens engine in the pilot and does not say what happens to `lens_type`, `lens_set`, `rotation_mode`, `synthesizer` (commands/challenge-assumptions.md:27-31). tests/test-130-cognitive-migration.cjs:204-209 asserts all three keys. lib/core/lens-engine.cjs:9 and :59 count this command as a client. Fix: state keep (then the frontmatter is false) or remove (then name the test and the engine comment).

**M5. Section 3.3.** Claim: reuse the sr-steps whitelist pattern and caps. Code: `_cap`, `_pickStep` and the cap constants are not exported (lib/core/research-planner/sr-steps.cjs:205-214). Behaviours the design omits: the singular `refusal` check before the classifier (:92-98; the classifier reads `refusals` only, theo-structure.cjs:146), the DEFINITION and ASIDE skip (:44, :109), `step_unauthored` (:110-117), MAX_ROWS 50 (:47), `call_threw` (:88-90). Fix: export the helpers from sr-steps (or move them to one shared module) and state each of the five behaviours in `readSteps`.

**M6. Section 3.7 step 2.** Claim: the name "must equal one entry of data/framework-names.json after `normalizeFrameworkName` (R-1.1); the canonical spelling is sent". Code: the function is lossy (drops a trailing "s" and " framework", lib/workflow/command-resolver.cjs:114-125). No function maps a normalized form back to the framework-names spelling: `_knownFrameworkNames` is a private Set (:150-167); `resolveFrameworkName` returns a registry key (:175-195). The guard needs an exact case-insensitive member (lib/core/part8-egress-guard.cjs:738-747). R-1.1 describes `composeWorkflow`, not this function. A second, async `normalizeFrameworkName` that calls Theo exists (lib/core/brain-client.cjs:2599). Fix: add a normalized-to-canonical map with a collision test, and name the resolver function by file.

## Minor

- m1 (3.4 filing row): `approve_label` already exists (lib/mcp/gate-render.cjs:113-115, :323-329, cap 80, relabels only option id `approve`). `renderShapeF0` verbs are fixed (shape-f0-renderer.cjs:24), so terminal text says "Approve" and the card says "File to ...". AC5 "same labels" fails for F.0 unless stated.
- m2 (3.7 room GUESS): confirmed for the CLI: `sessionRoomShape()` uses `resolveLexiconRoom({sessionId, requireOwnership: true})` and gets `room.roomDir` (scripts/mindrian-brain-mcp-client.cjs:127-149). No `CLAUDE_CODE_SESSION_ID` means no room. Reuse this function; the cited line :238 is only a description string.
- m3 (3.9): commands/root-cause.md:83 says "File this to problem-definition?" while `produces` is `room/**/root-cause/*` (:26). The glob names a folder, not a section.
- m4: the F.1 renderer bound is `USER_VERB_CAP = 5` (shape-f1-renderer.cjs:67), not MAX_K 3. Default headers are "next move -- pick a verb" and "path control -- choose path" (f1 :70, f2 :56); the recipe must pass a header.
- m5: F.8 drops a duplicate label without a notice (shape-f8-renderer.cjs:83).
- m6: `MINDRIAN_LAUNCHER` has 0 hits in lib, scripts, bin, hooks, tests. S3 depends on S1 and S2 only; name the 405 slice.
- m7: scripts/check-shape-declaration.cjs:293-315: the wired-body and tool-grant checks apply to flat `hitl_shape` only. The firing block says "matching this command's declared hitl_shape" (challenge-assumptions.md:57).
- m8: data/theo-tool-classes.json:3 says "six brain_* names"; the new name is absent (default class content, same behaviour).
- m9: challenge-assumptions.md:9 cites body line 69 (tension map) for `interactive_first_reward`; the rewrite makes it stale.
- m10: R-8.3 line drift: `normalizeGateAnswer` is at gate-render.cjs:351-357.

## Confirmed correct

R-2.1, R-2.2 (lib/core/chain-executor.cjs:380-454). R-3.1, R-3.2, R-3.3, R-3.6, R-3.7. R-4.2, R-4.3. R-6.1 to R-6.6, R-6.9. R-7 rows F.0, F.2, F.5, F.9. R-8.1, R-8.2, R-8.6 (pin 76 at tests/test-270-tool-schema-budget.cjs:535). `brainClient.callTool` is exported (brain-client.cjs:3293). The hook's `framework_step` arm also matches the name `brain_framework_steps` by `indexOf` (part8-egress-guard.cjs:633); an ambiguous verdict on the shim scope is allowed (scripts/part8-egress-guard-hook.cjs:574). `hitl_stages` modes and shapes in section 3.2 are valid (data/hitl-stages-schema.json:4, :10).

## Report fields

- STATUS: DONE
- UNVERIFIED: no test was executed, so each "red" is from reading the assertion. 405-DESIGN.md, docs/HITL-SHAPE-DECLARATION-CONTRACT.md, lib/core/recipe-maps.cjs and lib/core/lens-engine.cjs bodies not read in full. Collisions in the normalized framework names not computed. theo-mcp row shape unknown.
- RISKS: B1 and B2 break the terminal leg of both pilots. M3 lets a routine backfill run undo the pilot frontmatter.
- NEXT: resolve B1, B2 and M1 in section 3.5 first, then add the M2 and M3 files to the slice table.
