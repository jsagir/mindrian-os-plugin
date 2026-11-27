---
kind: goldfish report
phase: 405
round: 5 (narrow)
role: codebase details
target: 405-DESIGN.md r5.1 (sections 3.2, 3.2b, 3.5, 3.11, 3.12.2, 3.12.3, 3.12.5; slices 4b and 12 to 14; section 8 rows)
date: 2026-11-27
result: 2 Blockers, 5 Majors, 13 Minors
---

# 405 Goldfish round 5: codebase details

## Blocker

**B1 (3.12.1 H3, 3.12.5 G-1, decision rule).** Claim: `content[0].text` is a complete plain-text answer ("the repo's `textResponse` pattern"), and every card result text ends with the "If no card appears..." line. Code: `textResponse` writes `JSON.stringify(payload)` into `content[0].text` (lib/mcp/tools/gate.cjs:79-83, sensors.cjs:219-223, chain.cjs:128-132). The house rule says the same (.claude/skills/mindrian-mcp-app/SKILL.md:54). 43 test files run `JSON.parse(...content[0].text)` (grep, 55 hits), for example tests/test-238-one-ledger.cjs, tests/helpers/one-week-365-child.cjs. A text line added after the JSON breaks all of them. Fix: keep `content[0]` as JSON and add the plain fallback as `content[1]`, or list the test migration in slices 12 to 14.

**B2 (3.2).** Claim: "room_bind (tool-router.cjs:2272) [calls] the wrapper instead of `resolveMcpWriteRoom`". Code: room_bind never calls `resolveMcpWriteRoom`. It calls `addSessionRoom` for the `room` argument or for the cwd `.room-root` room, then reads back through `resolveMcpSessionRoom` (tool-router.cjs:2304-2391). The wrapper would check the room bound before the call, not the room being bound. Fix: in room_bind, check the target (the `room` slug through `registryRoomPath`, or `cwdRoomDir`) before `addSessionRoom`, not through `authorizeMcpWriteRoom`.

## Major

**M1 (3.12.3, slices 4b and 13, section 8).** Slice 4b creates `gate_click`, but three pins break at 4b: tests/test-270-tool-schema-budget.cjs:535 pins `toolCount: 76` exactly; tests/test-400-job-sentences.cjs:221-225 pins 63 connector surfaces and needs the job-sentence keys to equal the surfaces; the inherited r4.1 AC4.5 asserts "tools added by 405 = 0". data/mcp-tool-job-sentences.json, tests/test-400-job-sentences.cjs and data/mcp-tool-connectors.json are in no row. Fix: give 4b its own count move (one tool) with these files, and give 13 the move for `framework_play` and `player_step`. Change the section 8 Part 11 line to three tools.

**M2 (3.12.3 against slice 13).** 3.12.3 declares `framework_play` as `hitl_shape: 'F.2'` ("not `none`"). AC13.1 says `hitl_shape: none`. AC13.5 says "declares F.2". Fix: change AC13.1 to F.2, on the precedent at research.cjs:801-810.

**M3 (3.5, AC4b.6).** Claim: `gate_click` "calls the gate_answer path" and a second click on the same `card_key` is refused. Code: the gate_answer path is an inline closure (gate.cjs:1623), and nothing exports it. After release, the same gate id returns `ok: true, replayed: true` (`_answerWithoutLiveGate`, gate.cjs:695-718); a refusal does not occur. Fix: name the extraction of the handler into an exported function, and put the `card_key` used or superseded check before the replay lookup.

**M4 (3.12.5 G-6, G-8, G-11).** Claim: the click proof is `gate_click` with `card_key`. Code: `textResponse` copies the whole payload into the model-visible text (gate.cjs:80). G-8 also puts `card_key` in `structuredContent`. So the model can read `card_key` on every host, and the proof rests only on host-side visibility (SP6c). Fix: state that `card_key` is not a secret and that the proof depends on SP6c = A, or keep `card_key` out of the text and `structuredContent`.

**M5 (3.2b, AC2.7).** Claim: candidate (b) finds workspace registries `<path>/.rooms/registry.json` "reachable from the session binding files". Code: a binding file holds slugs only: `{bound, primary, sticky, updated}` (lib/core/session-binding.cjs:11). GUESS on intent: unbound slugs fall back to `<home>/<slug>` (resolve-active-room.cjs:144-149), which candidate (c) already covers. Fix: remove (b), or name the real source of a workspace registry path.

## Minor

- m1 (3.5): "`routeOf` is unchanged" conflicts with "the order at gate.cjs:1630 is browser_nonce, app_click, mcp_relayed". `routeOf` returns two values only (answer-route.cjs:88-105). Fix: state that `gate_click` sets `app_click` outside `routeOf`, and write the old name.
- m2 (3.12.2): "requires only F.8 and F.9 renderers (:48-49)" is wrong. gate-render.cjs:50 also requires selector-dispatcher, used at :588.
- m3 (3.12.2): "Two internal builders emit `select_mode`" is low. Builders emit it at chain.cjs:225, sensors.cjs:709, never-do-gate.cjs:93 and :239, approval-gate.cjs:86, gate-raised.cjs:109 and :160.
- m4 (3.12.2): "ten renderers" lists 11 functions. F.7 returns zones without `signals`, or `{error}` (shape-f7-breakthrough-renderer.cjs:143-166). `toShapeV2` must handle both.
- m5 (G-2): `detectGateCapabilities` computes `appDeclared` but returns only `{elicitation, elicitation_declared, claudeCode}` (gate-render.cjs:199-202), so an app host gets the `text` rung today. No server-side capability declaration exists (only grep hit gate-render.cjs:179). Name the added return field.
- m6 (section 8, slice 12): lib/mcp/app-html/decision.html is listed under Create. It exists; move it to Modify.
- m7 (G-12): the CDN load sits in the shared lib/mcp/app-identity.js:4, which every view uses. "Older views keep theirs" needs a per-view switch. The bundle exists at node_modules/@modelcontextprotocol/ext-apps/dist/src/app-with-deps.js.
- m8 (3.11): the migration chain and stamp are at room-db.cjs:374-414, not :371-381. `installChangeLog` (:404) runs on every open; the design does not say whether a newer room skips it. State the rule.
- m9 (3.11): scripts/on-stop and scripts/post-write are bash dispatchers. Their room.db writes run in node children (on-stop:56, :343; post-write:331). Put `assertWriteFloor` in those children.
- m10 (3.2): `resolveMcpWriteRoom` mints a recovery gate (session-room.cjs:333-338) before the wrapper's registry check. Check the registry first for rooms with `.room-root`, or release the gate. (Same finding as IR5-M1.)
- m11 (3.2b reuse): candidate (c) should reuse `listRoomRoots` (icm-forest.cjs:231) and obey tests/test-270-no-second-walker.cjs. lib/core/doctor/cascade-rooms-module.cjs:59-101 already reads the registry.
- m12: AC12.0 leaves out `select`, which the 3.12.2 parity rule requires. AC14 leaves out the `suggest_next` shape change from `none` to `F.1` (sensors.cjs:778).
- m13: line drift. chain.cjs:589 should be :635 (`_mintResumeLedger`, :189-191). session-room.cjs:347-386 should be :323-372. The "recovery card" and room-readiness-gate.cjs:140 are one minter listed twice.

## Report fields

- STATUS: DONE
- VERIFIED: the design sections in scope, CONTEXT OR-4, OR-10, OR-11, OR-19 to OR-25 with PA-2, the R4 report, SKILL.md, gate-app.cjs, app-views.cjs, HITL-SHAPE-DECLARATION-CONTRACT.md; all 12 `resolveMcpWriteRoom` call sites; correct as cited: `readRegistry` :83-92, `registryRoomPath` :123-160, `isOperatorPinnedRoom` :231, room-registry create and status `parked` (:458-518), startup-operations.cjs:18-86, gate.cjs:1415, :1630, :1724, :1736, :1795, answer-route.cjs, room-birth.cjs:1363, cause-effect.cjs:33-37, gate-render.cjs:76-116, :169, :236, :286, :300-305, :552-588; the renderer start lines, the job sentences, `shape_vocabulary`, the coordinator budget of 2000, `semver` in package.json, the six helpers and the 14 test-400-3 suite files.
- UNVERIFIED: GOVERNED 69 and PURE_READ 7 and tests/test-367-governed-census.cjs:112-139 (the file is not in this worktree; 367 is not on main yet); host behaviour of app-only visibility (no host was run).
- RISKS: B1 breaks about 43 test files when slice 12 lands; M1 breaks test-270 and test-400 at slice 4b; M4 lets a model forge `app_click` on a host that does not hide app-only tools.
- NEXT: fix B1, B2 and M1 to M5 in r5.2, then a confirmation pass on 3.2 and 3.12 only.
