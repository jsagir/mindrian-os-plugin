---
phase: 413
kind: design
revision: r1
role: Elephant (EGM)
date: 2026-12-15
reads: 413-CONTEXT.md (OR-413-1..6 locked), 413-RESEARCH.md (facts with file:line)
canon_parts: [8, 11, 12]
status: draft for Goldfish review; no code before Phase 412 is done (OR-413-4)
---

# Phase 413 DESIGN r1: one Theo route, delete the rest

Facts are in 413-RESEARCH.md; this file cites its sections as R1 to R6. GUESS marks a claim not seen in code.

## 0. What is wrong with this design first (critique before merits)

1. It removes inspection of the owner's own `theo` and `theo-context` calls. That is what OR-413-3 orders, but it also stops the PostToolUse response sanitizer on those routes (R1.3). A room string that Theo echoes back on an owner-only route is no longer redacted. The owner is the only person with those routes (R0 item 2), so the exposure is the owner's own session.
2. It keeps one duplicate: the PreToolUse Part 8 hook still runs on the shim route, where callTool runs the same classify again (R1.3). Deleting it is the largest lightness win, but it also deletes the only writer of the room telemetry rows. Section 3 gives both options; Q1 asks the owner.
3. The workspace mod lookup still needs one new shim tool. That is an addition. No existing shim tool returns a method's techniques for a rough name: brain_ask method_view matches the name on this machine against the pin (mindrian-brain-mcp-client.cjs:161-162), which is again an exact-name gate.
4. The verdict logic of the guard stays almost whole. Under log-only most of it only labels log lines (R3), but Phase 412 builds on it now and the switch must stay reversible. 413 deletes only what no reader and no 412 plan needs.

## 1. The one route

**Rule.** Plugin code and plugin mods reach Theo only through `callTool()` in lib/core/brain-client.cjs:452. The model and the mods reach `callTool()` only through the plugin's `mindrian-brain` shim (`mcp__plugin_mos_mindrian-brain__*`, mod server id `plugin:mos:mindrian-brain`). Part 8 runs on this route and nowhere else.

**What is not the route.** The owner's user-level `theo` and `theo-context` servers and the claude.ai Theo connectors. The plugin does not register them (.mcp.json:3-12; R0). Part 8 does not govern them (OR-413-3). No plugin file calls them after 413.

**Why this route and not a direct Theo route.** A plugin user has only the shim (R0 item 2). The shim already carries the in-process guard, the brain_write refusal and the disclosure line (R1.1). Any other route works only on the owner's machine, which is the defect the face mods have today (R1.4).

**The matcher after 413.** Both hook entries (hooks/hooks.json:208, 340) use the trust matcher that already exists:
`mcp__(?:plugin_[a-z0-9_-]+_)?mindrian-brain__.*` (BRAIN_TOOL_MATCHER, lib/core/brain-response-sanitize.cjs:70).
The three matcher constants collapse into this one (BRAIN_TOOL_MATCHER, BRAIN_SHAPED_TOOL_MATCHER :151, SHIM_BACKED_BRAIN_TOOL_MATCHER :263). `isBrainShapedTool` and `isShimBackedBrainTool` become `isBrainTool`.

## 2. Changes

| # | Change | Files |
|---|---|---|
| C1 | Matcher: hooks.json:208 and :340 become BRAIN_TOOL_MATCHER. Delete BRAIN_SHAPED_TOOL_MATCHER, SHIM_BACKED_BRAIN_TOOL_MATCHER, isBrainShapedTool, isShimBackedBrainTool and their docblocks; callers use isBrainTool | hooks/hooks.json; lib/core/brain-response-sanitize.cjs; scripts/part8-egress-guard-hook.cjs; scripts/brain-response-sanitize-hook.cjs; scripts/check-tool-grants.cjs:52-53 |
| C2 | Guard: delete the `normalize_framework_name` row (part8-egress-guard.cjs:1066). The generic content arm then decides `{raw}` (part8-egress-guard.cjs:3169-3172); the navigator release arm still runs first (:3155-3158). This is fix A of the RCA by deletion. Fix B (theo-context `{framework}`) is moot: that route leaves the matcher | lib/core/part8-egress-guard.cjs |
| C3 | Guard: delete the Theo tool class table and its two allow branches (data/theo-tool-classes.json; part8-egress-guard.cjs:1351-1442 except KNOWN_SHAPE_TOOLS and _hasTypedArm; :2975-2983; export `_theoToolClass` :3352; `_resetToolClassTableForTest`). Every name is content, which is the table's own default for an unknown name (:1434-1441). No in-process caller names an operational tool (R1.2) | lib/core/part8-egress-guard.cjs; data/theo-tool-classes.json |
| C4 | brain-client: delete the Pinecone RESOURCE_EXHAUSTED check (brain-client.cjs:1523-1530) and the smartSearch Neo4j fallback (:1545-1556). `smartSearch` stays as a 1-line export alias of `search` (lib/memory tests mock it). This also removes the double paste-cut and double gate that smartSearch then search run today (:1539-1542 and :1513-1516). Fix the stale comment at :15 | lib/core/brain-client.cjs |
| C5 | Shim: correct the brain_search description (mindrian-brain-mcp-client.cjs:414) to Theo's words: keyword search over the book text. Add ONE tool, `framework_techniques {framework}` (string, 1 to 128, pattern `^[A-Za-z0-9 '(),./-]+$`, the same schema Theo publishes), handler `honestRefusal(await brainClient.callTool('framework_techniques', {framework}), 'framework_techniques')`. The guard already has its typed arm (part8-egress-guard.cjs:654-657) | scripts/mindrian-brain-mcp-client.cjs |
| C6 | ui/mos-face: `TOOLS = [SHIM]` (delete RAW, advice.ts:312-314); delete the `shimOnlyExcerpt` proposal (proposals.ts) because only one route is left; chapter search calls `mcp__plugin_mos_mindrian-brain__brain_search` with the same `{query, topK: 12}` (advice.ts:298). Keep the THEO_TOOL display regex (register.tsx:147): it counts calls, it sends nothing. Rebuild lib/mos-face/dist with scripts/build-mos-face.cjs; `--check` must pass | ui/mos-face/hooks/advice.ts, proposals.ts, tests/egress.test.ts; lib/mos-face/dist |
| C7 | ui/mindrian-workspace-mod: the closure sends any name that fits HANDLE_SHAPE (lookup.ts:14) to `framework_techniques` on BRAIN_SERVER; Theo resolves aliases and refuses an unknown name inside a success (R1.4). Delete parseCanon, inCanon, isCanonicalHandle (lookup.ts:19-48), the canon read in the closure (pane.tsx:152-158), the canon load in help-model.ts:125, 141, the asset assets/framework-names.json (452 lines) and its sync row (scripts/sync-assets.cjs:26). Add a small reply map in lookup.ts: Theo's JSON text to a list of technique names; a refusal reads "Theo has no method by that name." The literal call `$.mcp.call(BRAIN_SERVER, 'framework_techniques', { framework: handle })` does not change, so tests/test-369.26-part8.cjs CALL_LITERAL (:118) still holds | ui/mindrian-workspace-mod/src/pane/think/lookup.ts, help-model.ts, src/registrars/pane.tsx, assets/, scripts/sync-assets.cjs, tests/think-help.test.tsx |
| C8 | Retired names in live files: drop `pws-brain-mcp`, `claude_ai_PWS_Brain` and the generic `__brain_` rule from data/capability-ledger.json, lib/core/enrichment-queue.cjs, lib/core/doctor/class-m-brain-smoke.cjs, lib/mcp/brain-composition-census.cjs, scripts/part8-real-calls-extract.cjs, tools/401/measure.cjs; drop `mcp__pinecone-brain__search-records` from the `tools:` lists and the fallback sentences of agents/brain-query.md:10, 62, agents/investor.md:10, agents/research.md:17, 68; drop the neo4j-brain legacy row in skills/brain-connector/SKILL.md:33, 198 | as listed |
| C9 | Docs: CLAUDE.md Technology Stack row (the pws-brain-mcp "retired means blocked" sentence) and the Grounding line about `mcp__theo__*`; commands/doctor.md and skills/doctor/SKILL.md (1 line each). Do not edit dated handoffs, autopsies, CHANGELOG history or docs/MINDRIAN-CANON.md (the owner signs Canon text) | as listed |
| C10 | Retire ~/dev/mos-face-mod (Section 5) | outside the repo |
| C11 | mcp-server-brain/: untracked 50 MB folder with node_modules and a `.env` (R1.1). It is not code. Remove it from disk after the owner confirms the `.env` holds nothing needed (Q4). No repo change | outside git |

Not in 413: the bin/ forwarder (12 source, 28 test and 18 doc files name it; it is a path alias, not a Brain call); the hook process structure (Phase 414); the Canon text.

## 3. The duplicate hook on the shim route (author decision, Q1)

Mechanism today: a shim call runs classify in the hook (2 node processes, R1.3), then classify again in callTool. Both only log, except brain_write, which both refuse.

| Option | Mechanism | Trade-off | Fails when |
|---|---|---|---|
| A1: keep the hook on the shim matcher | C1 only narrows the matcher | Keeps the room telemetry row and the hook paste-cut plan; keeps 2 node processes per shim call and 2 log lines per would-be refusal | Fails the lightness goal for every shim call; nothing breaks |
| A2: delete the PreToolUse Part 8 hook | Remove the hooks.json:208 entry, scripts/part8-egress-guard-hook.cjs (749 lines), the telemetry queue and drain (only the hook writes them, R1.3); keep lib/hmi/part8-egress-gate.cjs (agentshield-drift-gate.cjs needs it) and lib/core/part8-split-route.cjs (brain-client, guard and pyramid-seed need it) | Removes the largest weight; the callTool belt still classifies, logs and refuses brain_write; the room loses its Part 8 verdict rows | Fails if something reads those rows that R6 did not find; fails 48 test files that spawn the hook (R3 count), which must be deleted or moved to callTool legs |

Elephant default for planning if the owner does not answer: A1 in 413, because A2 removes an audit trail (a trust question the CTO ruling sends to the owner) and touches 48 test files. A2 can follow as its own quick task once answered.

## 4. Delete list with what breaks and the proof

| Delete | What it breaks | Test that proves it is safe (write red first) |
|---|---|---|
| Matcher scope for theo, theo-context, claude.ai, pws-brain-mcp, PWS_Brain, generic `__brain_` | Every test that expects the hook or the sanitizer to fire on those names: test-260906-gr1-brain-shaped-tool-gate, test-396-theo-route-matrix, test-396-bypass-5-theo-tool-arms, test-brain-response-sanitize, test-239-brain-tool-liveness, test-239-verify-release-section-18, test-261029-qef-hook-timeouts, tests/fixtures/392-part8-replay/route-matrix.json, tests/fixtures/369/hook-cold-start-baseline.json | New leg M1: `isBrainTool` is true for the shim in plugin and project scope and false for `mcp__theo__brain_ask`, `mcp__theo-context__normalize_framework_name`, `mcp__claude_ai_Theo-Claude__canon_search`, `mcp__pws-brain-mcp__brain_ask`, `mcp__x__brain_ask`. M2: hooks.json:208 and :340 equal BRAIN_TOOL_MATCHER byte for byte. Re-pin the listed legs to "out of scope, hook exits 0 and writes no line" or delete a leg whose only subject is a retired route (reason in the re-pin ledger) |
| normalize row | The typed allow for canonical names; tests that pin `ambiguous` for rough names | N1: classify({raw:"Reverse Salient"}), ({raw:"Blended Finance"}), ({raw:"Nested Hierarchies"}) on normalize_framework_name give allow. N2 canaries stay block: an email, "Dr. Jane Smith, PhD", a room-lexicon term with a bound fixture room. N3: canon-release still gets `navigator_released` for a released room term (tests/test-366-guard-navigator-release.cjs unchanged and green) |
| Class table and operational/auth branches | 412-04 legs that call `_resetToolClassTableForTest` with an auth copy; tests that pin `operational_tool` | T1: every in-process tool name of R1.2 classifies the same before and after on a fixed payload set (snapshot diff). Delete the 412-04 auth leg with reason "route removed by OR-413-3" |
| Pinecone branches | Nothing live (Theo has no Pinecone; GUESS for the message text never arriving) | S1: shim brain_search returns Theo rows unchanged, `rows[0].chapterId` present (recorded fixture, no live call). S2: smartSearch === search |
| RAW fallback and shimOnlyExcerpt in ui/mos-face | egress.test.ts legs that call RAW | F1: with the shim denied, askTheo makes no second call and says Theo was not asked. F2: chapter search calls only the shim brain_search with one HANDLE_QUERIES string. F3: `build-mos-face.cjs --check` passes |
| Workspace mod canon gate and asset | think-help.test.tsx:31-73 (isCanonicalHandle legs), test-369.26-part8 legs that load lookup.ts for canon agreement, test-369.26-palette-sync asset pair | W1: a rough name ("reverse salient analysis") reaches the closure call once with `{framework}` only. W2: a name outside HANDLE_SHAPE (newline, email, over 128) makes no call. W3: a Theo refusal shows the plain line, never JSON. W4: CALL_LITERAL and "BRAIN_SERVER appears twice in pane.tsx" (test-369.26-part8.cjs:118, 142) still pass |
| Retired names in agents | test-391-agent-tools-naming (pins agent tool names) | G1: no agent `tools:` entry names a server that .mcp.json does not register (mindrian-os, mindrian-brain) or a known external tool (tavily) |

## 5. Retire or migrate ~/dev/mos-face-mod: retire

Reason: it is a plain backup folder, not a repo (R1.4), its hook files are a strict subset of ui/mos-face/hooks by name, and Phase 380 shipped the mod from ui/mos-face (scripts/build-mos-face.cjs:8-10, hooks/mos-face.json). Migrating it would create a second face mod to keep in step. One behaviour differs: the old copy searches chapters with up to 8 words of the person's prompts (advice.ts:191-195); ui/mos-face sends one closed handle (ui/mos-face/hooks/advice.ts:293-298). 413 does not carry the old behaviour over; whether the person's words may now drive the chapter search is a product question (Q2).

Step: the main session moves the folder to the trash after the owner says yes (it has no git history; deletion is not reversible from git).

## 6. Sequencing after 412

OR-413-4: no code before 412 is done. 412 output 413 depends on: 412-07 (guard rows and step 1f), 412-05, 412-08, 412-11, 412-14 (callTool order and scope), 412-10 (doctor smoke), 412-15 (census), 412-16 (suite gate list), 412-18 (framework-names refresh), 412-20 (activation; 413 must not change any verdict on the job-key route).

| Wave | Work | Gate before the next wave |
|---|---|---|
| W0 | Re-read the guard and brain-client at the 412-20 HEAD; refresh every file:line in this design; write red legs M1, M2, N1 to N3, T1, S1, S2, F1, F2, W1 to W3, G1 | legs fail for the right reason |
| W1 | C1, C2, C3 (sanitizer, hooks.json matcher strings only, guard) | run-all-196, test-261215-q02, test-366-guard-navigator-release, test-412 guard suites, the re-pinned matcher legs |
| W2 | C4, C5 (brain-client, shim) | run-all-412.sh, test-247-contract-client, S1, S2 |
| W3 | C6, C7 (mods), rebuild lib/mos-face/dist | `claude plugin test ui/mos-face`, workspace mod tests, build-mos-face `--check`, run-all-369.26 |
| W4 | C8, C9 (names in data, agents, skills, docs) | build-connector-registry `--check`, check-shape-declaration, G1, a grep that finds 0 retired names in live files (R2 list) |
| W5 | C10, C11 after owner yes; Q1 answer A2 as a follow-on quick task if chosen | none in the repo |

Phase 414 depends on 413 (ROADMAP). 413 changes only the two matcher strings in hooks.json, not the entry structure, so 414 starts from a stable file.

## 7. Lightness (OR-413-5)

| Item | Removed lines | Added lines | Basis |
|---|---|---|---|
| data/theo-tool-classes.json | 90 | 0 | measured (wc) |
| Guard class table, branches, normalize row | about 110 | 0 | GUESS from line spans 1351-1442, 2975-2983 |
| Sanitizer: 2 matchers, 2 predicates, docblocks | about 110 | 0 | GUESS from spans 91-160, 228-300 |
| brain-client Pinecone branches and duplicate gate | about 25 | 1 | measured spans 1523-1530, 1545-1556 |
| Shim tool framework_techniques | 0 | about 20 | GUESS |
| ui/mos-face RAW, proposal, test legs (and the dist mirror) | about 80 | 0 | GUESS |
| Workspace mod canon gate and asset | 452 asset + about 50 | about 20 (reply map) | asset measured, rest GUESS |
| Agents, skills, data, scripts names | about 25 | 0 | count from R2 |
| New red legs | 0 | about 200 | GUESS |
| Total in repo (A1) | about 940 | about 240 | |
| If Q1 = A2, add | 749 hook + queue and drain + about 48 test files | about 60 callTool legs | hook measured |
| Outside the repo | ~/dev/mos-face-mod (1715 hook lines + 694 test lines), mcp-server-brain (50 MB) | 0 | measured |

Process weight: every owner call to `theo` or `theo-context` stops paying 2 hook processes for Part 8 and 1 for the sanitizer (R1.3). Under A2 every shim call also stops paying 2. Measure with the 414 census harness, not here.

## 8. Three-surface effect

CLI and local Desktop Code tab: all changes apply. Cloud Code tab: no room, no change seen. Desktop chat: no hooks, no mods, no local shim unless bridged; no change; the claude.ai Theo connectors were never guarded there and stay so (R4).

## 9. Owner questions

NEEDS_HUMAN: Q1. May the Part 8 PreToolUse hook be deleted (A2), which ends the room's Part 8 verdict rows, or keep it on the shim route only (A1)?
NEEDS_HUMAN: Q2. May the face mod's chapter search use the person's own recent words again (the old copy did), or stay on one closed method name?
NEEDS_HUMAN: Q3. The research release card still asks the navigator before a room word goes to Theo's name lookup (canon-release.cjs:145, 346). Keep that consent card, or drop it under "do not block anything"?
NEEDS_HUMAN: Q4. May the untracked folders ~/dev/mos-face-mod and ~/dev/MindrianOS-Plugin/mcp-server-brain (with its .env) be deleted from disk?
