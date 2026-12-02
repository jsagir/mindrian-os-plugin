---
kind: goldfish report
phase: 404
round: 2 (narrow confirmation)
role: implementation readiness with code checks, model fable
target: 404-DESIGN.md r2 (sections 0, 3.2, 3.3, 3.4, 3.5, 3.7, 3.11, 3.13, 3.14; AC3 to AC7, AC15)
date: 2026-11-27
result: NOT CLEAN. 0 Blockers, 5 Majors, 6 Minors
---

# 404 Goldfish round 2

Round 1 fixes F2, F3, F4, F6, F7, F8, F12, F14, F15, F16 and F20 are present in the text. The new code facts they rest on are PROVEN, except the items below.

## Major

**M1. Sections 3.4, 3.7, AC3, AC6, AC16. The end moments on the terminal route have no rule.**
- The 405 player has 4 moment kinds and no filing or next kind (405-DESIGN.md:326, :328-335). The 404 graph adds filing and next nodes, and `advance` serves them. So the AC6 sequences cannot be equal.
- Filing `approve` goes on "after the artifact_file receipt". `advance` is pure, and the Larry loop in 3.7 sends no filing result to the walk.
- The `next` options come "from suggest_next". The shim cannot call that tool.
- No room: the tool input is `{framework}` only and `sessionRoomShape` is not used. The shim cannot know that no room is bound.
- Fix: state that the walk ends after the last method moment on both routes, and that filing and next are graph nodes for `deriveStages` only, run by Larry.

**M2. Sections 3.7, 3.11, risk R8. The Part 8 hook does not prove `brain_framework_walk` and can block it.**
- The hook matcher covers every shim tool (hooks/hooks.json:208).
- The guard has no arm for the name. The `brain_` prefix skips the generic arm (lib/core/part8-egress-guard.cjs:884-886, :2489). The verdict is `ambiguous/unknown` (:2495).
- The hook then blocks when a string leaf is not a sprout (scripts/part8-egress-guard-hook.cjs:571-572; lib/core/part8-split-route.cjs:133-135). A token above 80 characters is not a sprout (lib/core/part8-sprout-shape.cjs:77, :769, :784).
- Option ids are Theo `stepId` values, which may reach 160 characters (part8-egress-guard.cjs:736). The `walk_id` format is not defined.
- The R8 control "table row" has no effect: a `brain_*` name never reads data/theo-tool-classes.json (part8-egress-guard.cjs:861-862).
- Fix: add an exact-key arm for `brain_framework_walk` in `_proveKnownToolShape` (`walk_id` pattern, `move` enum, `chosen` ids), and name the guard file and its tests in 3.11.
- `brain_framework_steps` is accepted: the name contains `framework_step`, and the arm takes `{framework}` with a canon member (:633-640, :738-747). The arm also allows an optional `step_id`; the strict shim schema refuses it. `brain_framework_walk` holds state in the in-memory walk store of the shim process (design 3.7).

**M3. Section 3.2, rule M1. The depth-first walk is not defined for a basket.** A basket has `next: {rule: 'queue', then}`, and its options map to no node. `@queue` and `@prev` are run-time targets. The Red Teaming example holds only if member steps are visited before `then`. Fix: add "for a basket, visit the member step nodes in listed order, then `then`; do not follow `@queue` or `@prev`".

**M4. Section 3.4, `next` table. `back` is defined for a step only.** The 405 basket and choice cards have Back (405-DESIGN.md:333-334). The walk schema allows `back` on every moment. No rule exists for `back` on a basket, choice or return, at the first node, or inside a queue. AC6 needs "the same refusals". Fix: add one `back` row per kind and name the `state` fields (position, history, queue index, returns).

**M5. Sections 3.14, 3.2, AC4, S0. Gate G-PWS is not checkable by a command.** No command and no exit code is named. Three criteria need the meaning of a title; the gate reads titles only and gives no match rule. AC4 asks for stage lists of 4 pilot fixtures; section 3.2 gives none for `root-cause-analysis.pws.json` (a GUESS, 404-DESIGN.md:130). The 2 PWS fixtures are "written in S0" (:363), but S0 creates no fixture (:351). Fix: add `404-read-pilot-rows.cjs --check-gpws` with exit 0 or 1 and one flow or keyword predicate per criterion, and move the 2 PWS fixtures and their AC4 leg to S5.

## Minor

- m1 (section 0 row F9, 3.8, sections 7 and 9): O13 and O14 are called open; they are locked as OR-27 and OR-28. Remove the 2 alternative branches of 3.8; keep one line that a server-side fetch needs a later ruling. 404-CONTEXT.md stops at OR-25.
- m2 (3.3): `_cap` is at sr-steps.cjs:63-67 and `_pickStep` at :69-73. `capField('label')` caps at 200 (:48, :65), not 120; name a separate constant. The outcome `no_runnable_steps` (:120) has no fallback rule.
- m3 (3.2, M2): state the record keys `{stage, shapes: [..], mode}` (data/hitl-stages-schema.json:16-20).
- m4 (3.11): the egress-invariant row is needed, not a GUESS (tests/test-257-brain-tool-egress-invariant.cjs:120-121, :135-143). Its kinds do not fit an `unknown_framework` refusal; define the 2 rows. The table pin is tests/test-396-bypass-5-theo-tool-arms.cjs:234 (at least 40; it does not move).
- m5 (3.7, Canon Part 7): the second tool is justified, but the text does not say why. Add: walk keys on one tool break the exact-key proof (part8-egress-guard.cjs:634), and reuse of `framework_play` in the terminal makes the model relay step text.
- m6 (3.4): 405 calls the S1 extension `planMoments` and returns an "ordered moment list" (405-DESIGN.md:353). 404 says `buildMomentGraph`. The return shape of `planMomentKinds` is not defined.

## Answers to the task checks

- Moment graph: one applier per route is named. Return with the cap and stop are complete. Basket and Back are not (M3, M4). End moments are not (M1).
- Pins (PROVEN): tests/test-267-mcpv2-brain-shim.cjs:133-137, tests/test-267-mcpv2-zod4-contract.cjs:213, tests/test-257-strict-input-shapes.cjs:230-237 and :369-406, lib/core/mindrian-brain-shim.test.cjs:75. The shim has 6 `registerTool` calls (scripts/mindrian-brain-mcp-client.cjs:235-378).
- O5: S0 to S3 can proceed without G-PWS, after the fixture move in M5.
- Section 3.8 branches: not needed.
- Thin plans: S0 and S2 yes. S1 no, until M1, M3, M4, M5. S3 no, until M1 and M2.

## Report fields

- STATUS: DONE
- UNVERIFIED: no test or hook run; the real lengths of the Theo step ids; the default-deny scan result on a `walk_id`; the two wire snapshot fixtures; tests/test-3696-persona-drift.cjs:213 and verify-release gate 19 can pin shim tool names.
- RISKS: M2 can stop every walk call in a live session while the unit tests pass. M1 makes AC6 fail by construction.
- NEXT: fix M1 to M5, then plan S0 and S2 first.
