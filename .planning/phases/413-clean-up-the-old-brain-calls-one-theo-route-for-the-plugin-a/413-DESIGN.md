---
phase: 413
kind: design
revision: r2
role: Elephant (EGM)
date: 2026-12-15
reads: 413-CONTEXT.md (OR-413-1..10 locked; OR-413-7..10 answered after r1), 413-RESEARCH.md, egm-review/413-goldfish-r1.md, egm-review/413-goldfish-r1-resolution.md
canon_parts: [8, 9, 11, 12]
status: r2 after Goldfish r1; no code before Phase 412 is done (OR-413-4)
---

# Phase 413 DESIGN r2: one Theo route, delete the rest

Facts are in 413-RESEARCH.md (cited R1 to R6). GUESS marks a claim not seen in code. Every file:line here is at main 9b7c2902e and is refreshed in W0 at the 412-20 HEAD.

## Change log r1 to r2

| r1 | r2 | Why |
|---|---|---|
| Section 3 offered A1 or A2 | A1 decided, and the hook is thinned to a logger (C1b) | OR-413-7, M-1 |
| canon-release consent card kept (N3, Q3) | Card, gate mint and release arm deleted; the lookup runs and logs (C12) | OR-413-9, B-1 |
| Face chapter search stayed on one closed handle (Section 5, Q2) | Sends the person's cleaned excerpt when words are on (C6) | OR-413-8, B-2 |
| C5 added a shim tool `framework_techniques` | C5 dropped. The workspace mod uses the existing `brain_ask` with `method_view` (C7) | OR-413-5, M-3, M-2, M-4, M-7 |
| C2 deleted the normalize row | C2 sets `genericFallback: true` on the row (1 key) | M-5: canonical names keep the typed allow |
| tests/test-401-keep-list.cjs not named | Named; rewritten to the opposite assertion (Section 4) | B-3 |
| Re-pin list partial | W0 builds it from one grep; 66 files today, each gets keep, re-pin or delete (Section 4) | M-10, M-13 |
| C10, C11, W5, Q1 to Q4 open | Done or answered (OR-413-7..10); removed | M-17 |
| No runner, no release step | tests/run-all-413.sh in W0; suite-gate row after 412-16; CHANGELOG through scripts/release.sh (W5) | M-16 |
| Spans and keeps wrong in C3, C4, C8 | Corrected (CONTENT_STRING_CAP kept, smartSearch spans, RETIRED_BRAIN_HOSTS kept, trifecta count) | M-11, M-12, M-14 |
| No rollback section | Section 8 | m-1 |

## 0. Critique first

1. The thin hook on the shim route still duplicates callTool's classify and writes a second disclosure line (site `hook` beside site `calltool`). OR-413-7 keeps it on purpose (the counsel record of entry 45 and the room telemetry rows). Cost: 2 node processes per shim call until Phase 414 changes the process structure.
2. Dropping the release card (C12) sends a room word to Theo's name lookup with no human step. That is what OR-413-9 orders. The confirm of a translation into the room stays, because it is a room write (Part 9), not an egress.
3. The PostToolUse sanitizer stops on the owner's `theo` and `theo-context` routes (OR-413-3). A room string echoed back there is not redacted. Only the owner has those routes (R0).
4. After 413 the switch `RUNTIME_BLOCKS = true` no longer restores the old behaviour: the hook can refuse only brain_write, the class table, the release arm and the canon gate in the workspace mod are gone. Section 8 lists what is permanent.
5. The workspace mod lookup now depends on the method pin and data/framework-names.json (method-context-reader.cjs:74-94). An unknown name gets a plain "no method by that name" line and the pin's recipe titles, not an alias resolution. Theo's alias resolution is not used. That is the price of adding no tool.

## 1. The one route

**Rule.** Plugin code and plugin mods reach Theo only through `callTool()` (lib/core/brain-client.cjs:452). The model and the mods reach `callTool()` only through the plugin's `mindrian-brain` shim. callTool's belt is the Part 8 guard of record; the thin hook (C1b) only logs on the same route.

**Scope of the name pattern (m-3).** The hook matcher is a name pattern: `mcp__(?:plugin_[a-z0-9_-]+_)?mindrian-brain__.*` (BRAIN_TOOL_MATCHER, lib/core/brain-response-sanitize.cjs:70). It also matches a user-level entry or another plugin's server named `mindrian-brain`. Those calls get a hook log line only; callTool sits behind the plugin's own shim alone. M1 pins `mcp__plugin_other_mindrian-brain__brain_ask` as "in hook scope, logged".

**Not the route.** The owner's `theo` and `theo-context` servers and the claude.ai Theo connectors (OR-413-3, OR-413-7). No plugin file calls them after 413.

## 2. Changes

| # | Change | Files |
|---|---|---|
| C1 | Matcher. JSON.parse(hooks.json) matcher of the PreToolUse Part 8 entry (:208) and the PostToolUse sanitizer entry (:340) === BRAIN_TOOL_MATCHER. Delete BRAIN_SHAPED_TOOL_MATCHER (:151), SHIM_BACKED_BRAIN_TOOL_MATCHER (:263), isBrainShapedTool, isShimBackedBrainTool and their docblocks (:91-160, :228-300). Use sites change to isBrainTool: sanitizeBrainResponse (brain-response-sanitize.cjs:455), scripts/brain-response-sanitize-hook.cjs, scripts/part8-egress-guard-hook.cjs:451, :608, :685. scripts/check-tool-grants.cjs:51-57 (PB1) uses the BRAIN_TOOL_MATCHER string as its unanchored grant scan (m-4; leg CG1). Comments to update: brain-response-sanitize.cjs:54-59, :129-149; part8-egress-guard.cjs:1350; brain-client.cjs:516-519 | as listed |
| C1b | Thin the hook to a logger (OR-413-7). Keep: read stdin, `isBrainTool`, room resolve and classify, `bestEffortRecord` (:390-404), the `decide()` disclosure line through `block()` (:238-259), the brain_write refusal (:243), `guardUnavailable` (:344), the parent/inner deadline wrapper (:666-715; process structure is Phase 414). Delete: `SHIM_BACKED_AMBIGUOUS_ALLOW_CLASSES` (:207), paste-resend and split-route texts and the paste branch (:279-297, :521-540), `ownPluginShimRoute` (:311-325), `brainAvailable` (:365-374), per-class texts (:548-588), the ambiguous branch with the F.1 render (:590-653). `block()` takes no message. Expected size: from 749 to about 300 lines (GUESS). lib/hmi/part8-egress-gate.cjs stays (agentshield-drift-gate.cjs needs it); lib/core/part8-split-route.cjs stays (brain-client, guard, pyramid-seed need it) | scripts/part8-egress-guard-hook.cjs |
| C2 | Guard normalize row: add `genericFallback: true` to TYPED_READ_TOOLS.normalize_framework_name (part8-egress-guard.cjs:1066). A canonical `raw` keeps the typed allow (:3150); a rough `raw` declines the proof, `_hasTypedArm` answers false (:1398-1403) and the generic content arm decides (:3169-3172). Fix B (theo-context `{framework}`) is moot after C1 | lib/core/part8-egress-guard.cjs |
| C3 | Guard class table: delete data/theo-tool-classes.json, TOOL_CLASS_TABLE_PATH, TOOL_CLASSES, `_loadToolClassTable`, `_resetToolClassTableForTest`, `_theoToolClass` and their docblock (:1351-1378, :1406-1442), the operational and auth allow branches (:2975-2983), the exports (:3350, :3352, :3357). Keep CONTENT_STRING_CAP (:1379, used at :1449, :1465-1466, exported :3358), KNOWN_SHAPE_TOOLS (:1385) and `_hasTypedArm` (:1394). Update the step 0b comment (:2985-2993). C1 lands before C3 in the same wave: after C1 no hook call can carry an operational name | lib/core/part8-egress-guard.cjs; data/theo-tool-classes.json |
| C4 | brain-client: delete the RESOURCE_EXHAUSTED check (brain-client.cjs:1523-1530) and the smartSearch fallback (:1548-1565); `smartSearch` becomes a 1-line export alias of `search` (removes the second paste cut and gate, :1543-1547). Delete the dead consumer branch lib/core/rs-brain-substrate.cjs:254-269 and its Test 8 (lib/memory/test-rs-brain-substrate-shape.cjs:327-331); the r-and-d mirror (r-and-d/breakthrough-engines/engines/rs/shared/lib/core/rs-brain-substrate.cjs:257-272) is left alone (not shipped). Lower the trifecta floor in lib/memory/security-trifecta.test.cjs:278-289 from 8 to 7 `sanitizeCypherInput(` sites with a dated reason. Comments: brain-client.cjs:15, :1508-1510, :1535-1537, :2433, :2627, :3055 | as listed |
| C5 | Shim: only the brain_search description changes (mindrian-brain-mcp-client.cjs:414 and comment :409-410) to Theo's words: "Keyword search over the book text: each row has chapterId, section, score and a short snippet." No new tool; the shim keeps 6 tools | scripts/mindrian-brain-mcp-client.cjs |
| C6 | ui/mos-face: one route and the person's words (OR-413-8). (a) `askTheo` makes one call to SHIM; delete RAW (advice.ts:312), TOOLS (:314), the attempt loop and `carries` (:383-399), multi-attempt `deliveryOf` becomes one attempt (m-9). (b) Delete `shimOnlyExcerpt` from proposals.ts (:9-12, :24-32); `envSwitch` stays. (c) Chapter search: `searchChapters($, h, words, skip)` calls `mcp__plugin_mos_mindrian-brain__brain_search` with `{query: words !== '' ? words : h.framework, topK: 12}`, where `words` is the same cleaned excerpt brain_ask gets (scrubber advice.ts:336-338, 240-char cap, `/mos-words` and MOS_FACE_WORDS off switch, "sent" display). Words off sends the handle only. brain-client.search cuts a pasted quote before the wire (brain-client.cjs:1511-1516). (d) The reply: parse `rows` from the shim text; if the parsed object has `text` and no `rows`, parse `text` once (M-6). Depends on fixture S1. (e) `wordsTexts` (:328-345) says the excerpt also drives the chapter search. (f) Keep the THEO_TOOL display regex (register.tsx:147). Rebuild lib/mos-face/dist; `node scripts/build-mos-face.cjs --check` passes. Files to change, keep or re-pin: tests/egress.test.ts (:11-12, :60, :134, :146, :158, :321-354), tests/support.ts:298-299, tests/sent.test.tsx (:7, :86-136, :362), tests/truth.test.tsx (:5, :85), README.md:99, hooks/advice.ts:20, :318, :360 | ui/mos-face; lib/mos-face/dist |
| C7 | ui/mindrian-workspace-mod: no new tool (M-3). The closure calls `$.mcp.call(BRAIN_SERVER, 'brain_ask', { question: handle, method_view: { name: handle, depth: 'next_step' } })`. The shim resolves the name on this machine (method-context-reader.cjs:86-94, 208-240) and attaches `method_context` with `say` lines and a status (theo-method-context.cjs:578-613). Details below | see C7 detail |
| C8 | Retired names, per file (M-14, M-15): data/capability-ledger.json:276 (evidence text: replace the matcher quote with the BRAIN_TOOL_MATCHER string); lib/mcp/brain-composition-census.cjs:50, :61, :63 (comments: one dated history line stays, the "open surface" claim goes); lib/core/enrichment-queue.cjs:492 (comment); scripts/part8-real-calls-extract.cjs:51-52 (EXTRA_MATCHERS and HOOK_MATCHER_FALLBACK become BRAIN_TOOL_MATCHER), :199-200; tools/401/measure.cjs:9 (drop `pws-brain-mcp` from LITERALS; keep `mcp-server-brain` because tests/test-401-keep-list.cjs EXPECTED_K pins that folder name); agents/brain-query.md:10, :34, :62; agents/investor.md:10, :35; agents/research.md:17, :39, :68; agents/grading.md:35; skills/brain-connector/SKILL.md:33, :198; scripts/seed-brain-commands.cjs:310. KEEP lib/core/doctor/class-m-brain-smoke.cjs:133 RETIRED_BRAIN_HOSTS (`pws-brain-mcp.onrender.com`): it is a live host detector, not a matcher; only its comment may change | as listed |
| C9 | Docs, before and after (m-2). CLAUDE.md Technology Stack row: delete the clause "and the Part 8 hook matchers still inspect every pws-brain-mcp tool (owner ruling 2026-11-18, quick 261118-q35: retired means blocked, not ignored)"; add "the Part 8 hook logs only the plugin's own mindrian-brain route (Phase 413, OR-413-3, OR-413-7)". CLAUDE.md Grounding paragraph: keep "MUST go through the guarded mindrian-brain MCP shim ... never mcp__theo__* directly" and the THEO-04 note unchanged; it is now the only control on the raw route. commands/doctor.md and skills/doctor/SKILL.md: 1 line each. Do not edit dated handoffs, autopsies, CHANGELOG history or docs/MINDRIAN-CANON.md | CLAUDE.md, commands/doctor.md, skills/doctor/SKILL.md |
| C12 | canon-release without the card (OR-413-9). Delete `releaseCard` (canon-release.cjs:213), `pruneMinted` (:246), `mintReleaseGate` (:256-289), `answerRelease` (:486), the receipt loop in `buildEnvelope` (:337-354) and the `navigator_released` checks (:146, :348, :413-414). `termOfferable` (:141) checks only `_isSafeShortLabel`-style shape. `releaseTerm(roomDir, p, deps)` sends `{raw: term}` through callTool (normalizeFrameworkName, brain-client.cjs:3066), logs through the belt and writes the existing audit row with `part8_verdict` from the plain verdict. Callers: lib/mcp/tools/research.cjs basket op (:445-508) calls `releaseTerm` for each offered term itself and returns the results as `canon_confirm` items; `release_offers`, their cards and the gate_answer sentence (:500-501) go; the DESCRIPTION (:755) says "op basket also looks up each room word that names no canon framework at Theo's name lookup and offers the answer to confirm". scripts/research-planner.cjs `canon-release` door (:49, :143, :545) drops `--approved-via`. The translation confirm (`confirmTranslation`, :540) stays: it writes to the room (Part 9). Guard: delete arm 3c (part8-egress-guard.cjs:3155-3158), `_proveNavigatorRelease` (:1844-1864), RELEASE_GATE_ID_RE, RELEASE_SECTION_RE (:1787-1788), `_releaseIntentVocabulary`, `_releasePerspectiveIds` (:1792-1810) and their docblock (:1812-1843); canon-release.cjs:135, :187 use local copies or drop intent and perspective (W0 decides by grep at the 412-20 HEAD). Part 11: re-declare the HITL shape of the CLI door and of `research_run` basket and run scripts/check-shape-declaration.cjs | lib/core/research-planner/canon-release.cjs, filing.cjs comment :270-278, lib/mcp/tools/research.cjs, scripts/research-planner.cjs, lib/core/part8-egress-guard.cjs |

### C7 detail (workspace mod, M-8)

- `src/pane/think/lookup.ts`: delete `parseCanon`, `inCanon`, `isCanonicalHandle` (:19-48). Export `isHandleShape(handle: unknown): handle is string` = string and HANDLE_SHAPE (:14). Replace `textFromReply` with `guidanceFromReply(reply: unknown): GuidanceText`: read the first text block, JSON.parse it, take `method_context`; status served or partial gives `{kind: 'ok', text: say.join('\n')}` cut at GUIDANCE_MAX; status `unknown_name` gives `{kind: 'ok', text: 'Theo has no method by that name.'}` plus up to 3 `choices` lines; `unavailable`, `no_pin`, an error reply or no method_context gives `{kind: 'failed'}`. The `egress_disclosure` key, when present, is ignored. lookup.ts must not name a brain tool (tests/test-369.26-part8.cjs:113 BRAIN_WORDS), so the tool name stays in pane.tsx.
- `src/pane/think/help-model.ts`: `planFor(facts, lookup)` drops the `canon` parameter; `handle = facts.handle !== null && isHandleShape(facts.handle) ? facts.handle : null` (:125); `showLookup` and `showP91` (:130-131) keep their rule on that handle. Delete the canon load (:138-150) and `HelpSlice.canon` (:51-59).
- `src/pane/bodies/think.tsx:20, :85-87` and `src/pane/think/help-actions.tsx:50`: drop `loadCanon` and the canon argument.
- `src/registrars/pane.tsx` closure (:148-166): `guidance: async (handle) => { if (!isHandleShape(handle)) return { kind: 'refused' }; try { return { kind: 'reply', reply: await $.mcp.call(BRAIN_SERVER, 'brain_ask', { question: handle, method_view: { name: handle, depth: 'next_step' } }) } } catch { return { kind: 'failed' } } }`. BRAIN_SERVER still appears twice in pane.tsx.
- Delete assets/framework-names.json (452 lines) and its row in ui/mindrian-workspace-mod/scripts/sync-assets.cjs:26. src/model/fixtures.ts:86: comment only.
- UI strings: ok shows the say lines; unknown name shows "Theo has no method by that name." and the choices; failed keeps the current "Couldn't look that up right now. Nothing was sent from your data room." only when nothing was sent, else "Couldn't look that up right now."
- README.md:130 and :146 and scripts/gate-probe.cjs:243, :253-259: the probe calls brain_ask with method_view and the note says the lookup works through the shim.

## 3. Decided: the thin logger (OR-413-7)

The hook stays on the plugin's own route as a logger (C1b). It never refuses except brain_write. It still writes the disclosure line and the room telemetry row. The owner's `theo` and `theo-context` servers are out of its scope.

## 4. Delete list, what breaks, and the proof

Rule for the re-pin list (M-10). In W0 run, at the 412-20 HEAD:
`grep -rlE "isBrainShapedTool|isShimBackedBrainTool|BRAIN_SHAPED_TOOL_MATCHER|SHIM_BACKED_BRAIN_TOOL_MATCHER|_theoToolClass|_resetToolClassTableForTest|TOOL_CLASSES|theo-tool-classes|pws-brain-mcp|PWS_[Bb]rain|_proveNavigatorRelease|navigator_released|mintReleaseGate|releaseCard|isCanonicalHandle|inCanon|shimOnlyExcerpt|mcp__theo__" tests lib/core/*.test.cjs lib/memory ui/mos-face/tests ui/mos-face/panel.test.tsx ui/mindrian-workspace-mod/tests`
It finds 66 files at 9b7c2902e. Write tests/fixtures/413/repin-ledger.md with one row per file: keep (the hit is a mock name, for example ui/mos-face/tests/colors.test.tsx `mcp__theo__hold`), re-pin (old assertion, new assertion), or delete (reason citing OR-413-2, -3, -7, -9). A leg whose only subject is a retired route or the release card is deleted, not inverted.

| Delete | Named tests that break | Proof legs (red first, in tests/test-413-*.cjs) |
|---|---|---|
| Wide matcher scope | test-260906-gr1-brain-shaped-tool-gate (:224-266 retarget), test-brain-response-sanitize (:307-327 retarget), test-396-theo-route-matrix, test-396-bypass-5-theo-tool-arms, test-239-brain-tool-liveness, test-239-pii-sanitizer-liveness (:200, :228, :273-354), test-239-verify-release-section-18 (:174-225 mutates the live matcher literal), test-261029-qef-hook-timeouts, test-260917-dgf-part8-hook-disposition (:345-359), test-261118-q35-hebrew-typed-proof (:170), part8-egress-guard-hook.test (:11, :39-43, :242, :287), test-395-egress-leaks (:343), fixtures 392-part8-replay/route-matrix.json and 369/hook-cold-start-baseline.json | M1 (retarget the two existing parity tests, m-5): isBrainTool true for plugin and project shim names and for `mcp__plugin_other_mindrian-brain__brain_ask`; false for `mcp__theo__brain_ask`, `mcp__theo-context__normalize_framework_name`, `mcp__claude_ai_Theo-Claude__canon_search`, `mcp__pws-brain-mcp__brain_ask`, `mcp__x__brain_ask`. M2 (m-6): `JSON.parse(hooks.json)` matcher of both entries === BRAIN_TOOL_MATCHER |
| test-401-keep-list "retired means blocked" (B-3) | tests/test-401-keep-list.cjs:4, :12-14 (KEEP_A), :18, :26, :28-37, :61-70, :83-86 | Rewrite L1 to assert `pws-brain-mcp` is absent from hooks.json matchers, from brain-response-sanitize.cjs and from data/ (the table file no longer exists); drop the BRAIN_SHAPED_TOOL_MATCHER and retired_servers arms; recompute KEEP_A and EXPECTED_K after C1 and C8 (tools/401/measure.cjs keeps `mcp-server-brain`). Header line 4 cites OR-413-2 and OR-413-3 as superseding the 2026-11-18 ruling |
| Thin hook branches | tests that expect stderr text or the F.1 card from the hook on ambiguous; the q02 re-pinned legs that already expect exit 0 stay | H1: one would-be refusal on a shim name gives exit 0, exactly 1 disclosure line (site hook) and 1 queue row; brain-client is not required by the hook process (require-cache check). H2: brain_write gives exit 2. H3: a `mcp__theo__brain_ask` payload never reaches the hook body (matcher) |
| normalize genericFallback | legs that pin `ambiguous` for rough names | N1: `{raw}` "Reverse Salient", "Blended Finance" give allow with no room; with a bound fixture room whose lexicon holds each test name, the verdict is measured in W0 and recorded (logged either way). N2: canaries still give block (an email, "Dr. Jane Smith, PhD", a lexicon term). "Nested Hierarchies" keeps the typed allow |
| Class table | 412-04 legs that use `_resetToolClassTableForTest` with an auth copy; test-412-guard-reserved-order (:74, :79-85, :122-124, :269-288); test-412-guard-nest (:273-280); test-412-guard-schemas | T1 (M-9): a snapshot of classify verdicts for every in-process tool name of R1.2 except normalize_framework_name, on the fixed payload set tests/fixtures/413/t1-payloads.json, written to tests/fixtures/413/t1-before.json in W0 and compared after each wave. The job-key route tools (NEST_RANKED_READS, part8-egress-guard.cjs:829: recommend_chain, commands_for_problem_type) must not change |
| Release card and arm 3c | test-366-guard-navigator-release, test-366-gated-term-release, test-366-mcp-release-route, test-411-canon-release, test-365-never-do-gate, test-mux-card-before-answer, test-411-larry-text (only if they assert the card) | R1: the basket op with one offered room word makes exactly 1 normalize call through callTool, writes 1 disclosure line when the verdict is not allow, mints no gate and returns one canon_confirm item. R2: confirmTranslation still needs the navigator's approval to write. R3: check-shape-declaration passes |
| Pinecone branches | lib/memory/security-trifecta.test.cjs:278-289; lib/memory/test-rs-brain-substrate-shape.cjs:327-331 | S2: `smartSearch === search`. Trifecta floor 7 with the dated reason |
| mos-face RAW and closed chapter query | listed in C6 | S1 (M-6): a fixture recorded in W0 from a live Theo brain_search reply (owner or orchestrator records it; no room text), passed through the real shim handler, gives at least 1 pick from `chaptersToPicks`; a variant with `egress_disclosure` attached and a variant wrapped as `{text}` also give picks. F1: with the shim denied, no second call. F2a words on: the chapter query is the cleaned excerpt. F2b words off: the handle. F2c empty excerpt: the handle. F2d a quoted paste in the excerpt is cut before the wire (brain-client leg) |
| Workspace mod canon gate | tests/think-help.test.tsx (:31-73 isCanonicalHandle legs, :766, :817, :896 the call shape); tests/test-369.26-part8.cjs (:20-23, :113, :118 CALL_LITERAL, :142, :148-155, :176 `inCanon(` rule, :255 mutation, :263, :273, :299 TOOL, :300, :319, :341-343 lookup loader, :484-486, :516); tests/test-369.26-palette-sync.cjs (asset pair); tests/test-369.26-source-guards.cjs; tests/test-369.26-body-kit.cjs | W1: a rough name reaches the closure call once with `{question, method_view}` only. W2: a name outside HANDLE_SHAPE makes no call. W3: `guidanceFromReply` on recorded shim replies (served, unknown_name, unavailable, error, with egress_disclosure) gives the strings of C7. W4: CALL_LITERAL becomes the brain_ask literal; BRAIN_SERVER appears twice in pane.tsx; `inCanon(` rule (:176) becomes an `isHandleShape(` rule |
| Retired names in agents | tests/test-391-agent-tools-naming.cjs | G1: every agent `tools:` entry matches `^(mcp__plugin_mos_mindrian-(os\|brain)__[a-z_]+\|mcp__(tavily\|tavily-mcp\|claude_ai_Tavily)__[a-z_-]+\|[A-Z][A-Za-z]+)$` |
| Retired names, final sweep | none | G2: `grep -rIE "pws-brain-mcp\|PWS_[Bb]rain\|pinecone-brain\|neo4j-brain\|\[A-Za-z0-9_-\]\+__brain_" --exclude-dir={node_modules,.planning,.git,.claude,dist,.next,r-and-d,tests} --exclude=CHANGELOG.md --exclude=MINDRIAN-CANON.md --exclude='*HANDOFF*' --exclude-dir=autopsies --exclude-dir=brain-audit-2026-08-10 .` returns only lib/core/doctor/class-m-brain-smoke.cjs (RETIRED_BRAIN_HOSTS), tools/401/measure.cjs history line if any, and the dated docs in docs/ that predate 413 (listed by name in the ledger) |

Gates named in W1 and W4 (M-4): scripts/verify-release section 18 and gate 19, scripts/check-brain-tool-liveness.cjs, tests/test-234-tool-description-floor.cjs and tests/test-270-tool-schema-budget.cjs (the research_run description changes in C12).

## 5. ~/dev/mos-face-mod and mcp-server-brain

Done (OR-413-10): both deleted from disk on 2026-12-15; the .env archived to ~/.mindrian/archive/mcp-server-brain.env.2026-04. No 413 work. The old copy's behaviour (person's words in the chapter search) comes back through C6 from ui/mos-face, not from the deleted folder.

## 6. Sequencing after 412

OR-413-4: no code before 412 is done. Read at commit ef3d18631: the revised 412-07, 08, 11 and 14 add no refusal and route every would-be refusal through `_part8Disposition` (412-07 rev :46-55; 412-08 rev :41-51; 412-11 rev :51-61; 412-14 rev :39-48). None of them names the release arm, the framework_techniques arm, the class table or the normalize row (grep of the plans). 413 still waits for: 412-07 (guard step 1f), 412-05, 08, 11, 14 (callTool), 412-10 (doctor smoke), 412-15 (census), 412-16 (suite gate list), 412-18 (data/framework-names.json and the method pin, which C7's method_view reads, method-context-reader.cjs:74-94), 412-20 (activation).

| Wave | Work | Gate |
|---|---|---|
| W0 | Refresh every file:line at the 412-20 HEAD. Re-run the 412 plan grep. Record S1 and W3 fixtures, write t1-before.json, run the re-pin grep and write the ledger, create tests/run-all-413.sh, write all red legs | legs fail for the stated reason |
| W1 | C1, C1b, C3, C2 (sanitizer, hook, guard, hooks.json matcher strings) | run-all-413 W1 legs, run-all-196, test-261215-q02, run-all-412 guard suites by name (test-412-guard-words, test-412-guard-nest, test-412-guard-reserved-order, test-412-guard-schemas), T1 diff, verify-release section 18 and gate 19, check-brain-tool-liveness |
| W2 | C12 (canon-release, research.cjs, research-planner door, guard arm 3c); C4; C5 | R1 to R3, S2, trifecta, run-all-366, run-all-411, test-247-contract-client, T1 diff, check-shape-declaration, test-234, test-270 |
| W3 | C6, C7; rebuild lib/mos-face/dist | S1, F1, F2a to F2d, W1 to W4, `claude plugin test ui/mos-face`, workspace mod tests, build-mos-face `--check`, run-all-369.26 |
| W4 | C8, C9 | G1, G2, build-connector-registry `--check`, check-shape-declaration |
| W5 | Register tests/run-all-413.sh in scripts/release-lib/suite-gate.sh (after 412-16); CHANGELOG entry written by scripts/release.sh at the next cut (user-visible: the research basket no longer asks per word; the face mod chapter search uses the excerpt; the shim tool count stays 6) | full release gate at the cut |

Phase 414 depends on 413. 413 changes the two matcher strings and the hook body, not the hooks.json entry structure or the parent/inner wrapper.

## 7. Lightness (OR-413-5)

| Item | Removed | Added | Basis |
|---|---|---|---|
| data/theo-tool-classes.json | 90 | 0 | measured |
| Guard: class table, branches, exports | about 85 | 0 | GUESS from spans |
| Guard: release arm 3c and its helpers | about 80 | 0 | GUESS from :1787-1864, :3155-3158 |
| Guard: normalize row | 0 | 1 key | |
| Sanitizer matchers and predicates | about 110 | 0 | GUESS |
| Hook thinning | about 450 | 0 | GUESS (749 to about 300) |
| canon-release card, gate, research.cjs offers, CLI flag | about 200 | about 20 | GUESS |
| brain-client Pinecone, rs-brain-substrate branch | about 40 | 1 | measured spans |
| mos-face RAW, loop, proposal, test legs | about 100 | about 10 | GUESS |
| Workspace mod canon gate and asset | 452 + about 70 | about 30 | asset measured |
| Agents, skills, data, scripts names | about 25 | 0 | R2 |
| New legs, runner, fixtures | 0 | about 350 | GUESS |
| Total | about 1700 | about 410 | |

No new shipped tool. Every owner call to `theo` or `theo-context` stops paying 2 Part 8 hook processes and 1 sanitizer process. Measure with the Phase 414 census harness.

## 8. Rollback (m-1)

One commit per change row (C1, C1b, C2, C3, C4, C5, C6, C7, C8, C9, C12) so `git revert` undoes one row. After 413 these verdicts are gone for good, also with `RUNTIME_BLOCKS = true`: `operational_tool`, `auth_tool`, `navigator_released`, the hook's ambiguous-branch refusals and messages, the workspace mod canon gate. The switch then restores refusals in callTool only.

## 9. Three-surface effect

CLI and local Desktop Code tab: all changes apply. Cloud Code tab: no room, no visible change. Desktop chat: no hooks and no mods; the research_run basket (mindrian-os server, if bridged) stops asking per word (C12); the claude.ai Theo connectors were never guarded there (R4).

## 10. Owner questions

None open. OR-413-7..10 answered r1's Q1 to Q4.
