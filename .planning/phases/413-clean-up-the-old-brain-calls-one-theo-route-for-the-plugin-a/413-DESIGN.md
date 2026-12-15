---
phase: 413
kind: design
revision: r3
role: Elephant (EGM)
date: 2026-12-15
reads: 413-CONTEXT.md (OR-413-1..10 locked), 413-RESEARCH.md, egm-review/413-goldfish-r1.md and -r1-resolution.md, egm-review/413-goldfish-r2.md and -r2-resolution.md
canon_parts: [8, 9, 11, 12]
status: r3 after Goldfish r2; no code before Phase 412 is done (OR-413-4)
---

# Phase 413 DESIGN r3: one Theo route, delete the rest

Facts are in 413-RESEARCH.md (R1 to R6). GUESS marks a claim not seen in code. Every file:line is at main 9b7c2902e and is refreshed in W0 at the 412-20 HEAD.

## Change log r2 to r3

| r2 | r3 | Why |
|---|---|---|
| C12 patched the release machinery around a deleted card | C12 deletes the whole room-word release path (offers, gates, releaseTerm, answerRelease, the CLI `canon-release` verb, transportFromEnv). The confirm of an already proposed translation stays | B1, M1, M2, M3, orchestrator direction (OR-413-5, OR-413-9) |
| C1b thin hook had open dispositions; H1 asserted brain-client is not loaded | C1b is one rule: classify, 1 disclosure line, 1 queue row, exit 0; exit 2 only for brain_write with its fixed text. Full keep/delete list of helpers. H1 no longer checks require-cache | B2, M7, m11 |
| Re-pin grep missed hook-running suites; no waves | Extended grep (108 files today); ledger in the phase folder with a wave per row; rule "a re-pin lands in the commit of its change row"; runner edits named | M4, M5, M6, m10 |
| C4 spans would delete pullFromBrain's header | C4 deletes only rs-brain-substrate.cjs:254-255 and :268-271; Test 8 is :327-344 | M8 |
| G1, G2 loose | G2 and G3 in fenced blocks with exact expected hits; G1 dropped (test-391 retargeted); H3 dropped | M9, m9 |
| C7 wrote its own strings; planFor signature wrong; cost unstated | C7 shows `method_context.say` for every status, one failed string; `planFor(kind, facts, lookup)`; missed sites added; wire cost stated and counted by a leg | M10 |
| Chapter-search excerpt not in the "sent" classification | The chapter-search attempt joins `deliveryOf`; leg F2e | M11 |
| T1 snapshot of every in-process tool | T1 shrinks to the 8 operational names and the NEST_RANKED_READS legs; fixtures live in the phase folder and are deleted at 413 close | m10, m12 |
| test-401 L1 inverted | L1 deleted | m8 |

r1 to r2 log: see egm-review/413-goldfish-r1-resolution.md (A1 decided, card dropped, own words, C5 dropped, genericFallback, test-401 named, runner and release step).

## 0. Critique first

1. The thin hook still duplicates callTool on the shim route. One shim brain_ask can write up to 3 disclosure lines: site `ask_gate` (brain-client.cjs:1439-1465), site `calltool`, site `hook` (m3). OR-413-7 keeps the hook for the entry 45 record. Process cost stays until Phase 414.
2. C12 removes a feature: the per-word Theo name lookup for research pairings (Phase 366 plan 11). No default install used it: the live transport is off unless MOS_366_LIVE=1 or a replay file is set (canon-release.cjs:557-578), and no command, skill or agent tells a user to set it (grep of commands/, skills/, agents/: no hit). After 413 no room word reaches Theo through this path; new proposed translations stop. Rows already proposed can still be confirmed. If the owner wants an automatic lookup, that is a new feature (Section 10).
3. The PostToolUse sanitizer stops on the owner's `theo` and `theo-context` routes (OR-413-3).
4. After 413 `RUNTIME_BLOCKS = true` restores refusals in callTool only. The hook refuses only brain_write in every switch state (Section 8).
5. The workspace mod lookup sends one `brain_ask` per click, which composes several Theo reads and discards the envelope except `method_context` (M10). GUESS: up to 4 wire calls; leg W5 measures it in W0. The mod is dev-only (README.md:127).
6. A shim call whose text holds a paste is now logged as `block` / `pasted_text` by the hook, where the old paste branch logged `allow` / `sent_without_paste` (hook :521-540). The wire is unchanged: brain-client still cuts the paste before sending (brain-client.cjs:1479-1495, :1511-1516). The entry 45 record reads the new label.

## 1. The one route

Plugin code and plugin mods reach Theo only through `callTool()` (brain-client.cjs:452). The model and the mods reach callTool only through the plugin's `mindrian-brain` shim. callTool's belt is the Part 8 guard of record. The thin hook (C1b) logs on the same name pattern, BRAIN_TOOL_MATCHER (brain-response-sanitize.cjs:70), which also matches a user-level or other plugin's `mindrian-brain` server; such a call gets a hook log line only (leg M1). The owner's `theo`, `theo-context` and claude.ai Theo connectors are outside the route and outside Part 8 (OR-413-3, OR-413-7).

## 2. Changes

| # | Change | Files |
|---|---|---|
| C1 | Matcher. The parsed matcher of the PreToolUse Part 8 entry (hooks.json:208) and of the PostToolUse sanitizer entry (:340) === BRAIN_TOOL_MATCHER. Delete BRAIN_SHAPED_TOOL_MATCHER (:151), SHIM_BACKED_BRAIN_TOOL_MATCHER (:263), isBrainShapedTool and isShimBackedBrainTool with their docblocks (:91-160, :228-301) and the 3 exports (:477-481 keep only BRAIN_TOOL_MATCHER, isBrainTool and the rest). Use sites change to isBrainTool: sanitizeBrainResponse (:455), scripts/brain-response-sanitize-hook.cjs, the hook (:451, :685). scripts/check-tool-grants.cjs:51-57 uses the BRAIN_TOOL_MATCHER string (leg CG1). Comments: brain-response-sanitize.cjs:54-59, :129-149; part8-egress-guard.cjs:1350, :2969-2974; brain-client.cjs:516-519 | as listed |
| C1b | Thin hook (OR-413-7). See C1b detail | scripts/part8-egress-guard-hook.cjs |
| C2 | `genericFallback: true` on TYPED_READ_TOOLS.normalize_framework_name (guard :1066). Canonical `raw` keeps the typed allow (:3150); a rough `raw` goes to the generic content arm (:1398-1403, :3169-3172) | lib/core/part8-egress-guard.cjs |
| C3 | Delete the class table: data/theo-tool-classes.json, TOOL_CLASS_TABLE_PATH, TOOL_CLASSES, `_loadToolClassTable`, `_resetToolClassTableForTest`, `_theoToolClass`, docblock (:1351-1378, :1406-1442), the two allow branches (:2975-2983), exports (:3350, :3352, :3357), step 0b comment (:2985-2993). Keep CONTENT_STRING_CAP (:1379, export :3358), KNOWN_SHAPE_TOOLS, `_hasTypedArm`. C1 and C3 are one revert group | lib/core/part8-egress-guard.cjs, data/theo-tool-classes.json |
| C4 | brain-client: delete the RESOURCE_EXHAUSTED check (:1523-1530) and the smartSearch fallback (:1548-1565); `smartSearch` becomes an export alias of `search`. rs-brain-substrate.cjs: delete only the comment :254-255 and the branch :268-271; its Test 8 (lib/memory/test-rs-brain-substrate-shape.cjs:327-344). Trifecta floor 8 to 7 with a dated reason (lib/memory/security-trifecta.test.cjs:278-289). Comments brain-client.cjs:15, :1508-1510, :1535-1537, :2433, :2627, :3055. 412 plans 05, 08, 11, 14 change callTool and ask(); none names search or smartSearch (grep of the 4 plans), so C4 stays | lib/core/brain-client.cjs, lib/core/rs-brain-substrate.cjs, 2 tests |
| C5 | Shim text only: brain_search description (mindrian-brain-mcp-client.cjs:414, comment :409-410) becomes "Keyword search over the book text: each row has chapterId, section, score and a short snippet. Send search terms."; the query field note (:416) drops "generic methodology language" (OR-413-8). No new tool | scripts/mindrian-brain-mcp-client.cjs |
| C6 | ui/mos-face, see C6 detail | ui/mos-face, lib/mos-face/dist |
| C7 | ui/mindrian-workspace-mod, see C7 detail | ui/mindrian-workspace-mod |
| C8 | Retired names, per file: data/capability-ledger.json:276 (evidence text quotes BRAIN_TOOL_MATCHER); lib/mcp/brain-composition-census.cjs:50, :61, :63 (one dated history line stays); lib/core/enrichment-queue.cjs:492 (comment); scripts/part8-real-calls-extract.cjs:14, :51-52, :199-200 (EXTRA_MATCHERS and HOOK_MATCHER_FALLBACK become BRAIN_TOOL_MATCHER); tools/401/measure.cjs:9, :67 (drop `pws-brain-mcp`; keep `mcp-server-brain`, pinned by test-401 EXPECTED_K); agents/brain-query.md:10, :34, :62; agents/investor.md:10, :35; agents/research.md:17, :39, :68; agents/grading.md:35; skills/brain-connector/SKILL.md:33, :198; scripts/seed-brain-commands.cjs:310; references/brain/causal-enrichment.cypher:3, :13, :148, references/brain/query-patterns.md:13, :241, references/brain/schema.md:68, :77 (the legacy server names become "the Brain (Theo)"); lib/memory/run-feynman-tests.cjs:936-942 and lib/memory/brain-server-resolution.test.cjs (test-only resolution fixtures: excluded from G2 by name, reason "fixtures that prove an old name resolves to nothing"). KEEP class-m-brain-smoke.cjs:133 RETIRED_BRAIN_HOSTS (host detector) | as listed |
| C9 | Regenerate dist/zed (tracked, 131 files, built by scripts/build-dist-bundles.cjs) after the skills edits so its brain-connector and doctor copies match. CLAUDE.md Technology Stack row: delete "and the Part 8 hook matchers still inspect every pws-brain-mcp tool (owner ruling 2026-11-18, quick 261118-q35: retired means blocked, not ignored)"; add "the Part 8 hook logs only the plugin's own mindrian-brain route (Phase 413, OR-413-3, OR-413-7)". Keep the Grounding rule "never mcp__theo__* directly" and THEO-04. commands/doctor.md and skills/doctor/SKILL.md: 1 line each. Do not edit dated docs, CHANGELOG history or docs/MINDRIAN-CANON.md | CLAUDE.md, 2 doctor files |
| C12 | Delete the room-word release path (OR-413-9), see C12 detail | canon-release.cjs, filing.cjs, planner.cjs, research.cjs, research-planner.cjs, guard |

### C1b detail (B2, M7)

One rule. The hook reads stdin, returns exit 0 for a name outside BRAIN_TOOL_MATCHER, resolves the room lexicon, runs classify, and then:
- verdict `block` or `ambiguous`: write 1 disclosure line through `decide()` (site `hook`) and 1 queue row through `bestEffortRecord`; exit 0. The hook ignores `decide()`'s refuse flag.
- class `write_blocked` (a `__brain_write` name): write the line and the row; stderr gets the fixed text "Canon Part 8: Brain writes from this client are blocked (write_blocked)." (hook :584, today's text); exit 2.
- verdict `allow`: queue row as today; exit 0.
- guard unavailable (load or classify throws) and the deadline path: 1 line with verdict `outage`; exit 0, except a `__brain_write` name, which gets the write text and exit 2.
No new disposition, no new site, no new class.

Minimum the hook needs: lib/core/brain-response-sanitize.cjs (isBrainTool), lib/core/part8-room-lexicon.cjs, lib/core/part8-egress-guard.cjs (which itself requires brain-client.cjs for SHIPPED_JOBS, guard :48-56; accepted, not changed in 413), lib/core/part8-disposition.cjs, lib/core/part8-egress-telemetry-queue.cjs, lib/core/part8-outage-log.cjs, lib/core/hook-deadline.cjs.

| Hook item | Keep or delete |
|---|---|
| header comment :1-175 | cut to about 15 lines (what it does, OR-413-7, OR-413-3, the one rule) |
| LIB_CORE, GUARD_PATH, LEXICON_PATH, TELEMETRY_QUEUE_PATH, SANITIZER_PATH, OUTAGE_LOG_PATH | keep |
| BRAIN_CLIENT_PATH :184, GATE_PATH :187, SPLIT_ROUTE_PATH :277, PLUGIN_ROOT :308, SHIM_SCRIPT :309 | delete |
| SHIM_BACKED_AMBIGUOUS_ALLOW_CLASSES :207 | delete |
| readStdinSync, allow, disclosureCtx, setDisclosureFromVerdict | keep |
| block() :238-259 | replace by `logOnly()` (line and exit 0) and `refuseWrite()` (line, fixed text, exit 2) |
| splitRouteMessage :279-285, pasteResendMessage :293-297 | delete |
| ownPluginShimRoute :311-325, carriesEdgeOrBody :327-333 | delete |
| isProvablyEmptyPayload :338 | keep (guardUnavailable and the deadline path use it) |
| guardUnavailable :344 | keep, reduced to the rule above |
| brainAvailable :365-374 | delete (also the PART8_FORCE_BRAIN_AVAILABLE seam) |
| bestEffortRecord :390-404 | keep |
| main(): paste branch :521-540, sprouts_required exits, per-class texts :548-588, ambiguous branch with the F.1 render :590-653 | delete; main() ends in the one rule |
| runParent, innerStall, failureExit, HOST_BUDGET_MS, INNER, DEADLINE_SENTENCE :662-749 | keep (process structure is Phase 414); DEADLINE_SENTENCE is deleted, the deadline path follows the one rule |

Size: from 749 to about 230 lines (GUESS: about 160 header lines and about 360 code lines out).

### C6 detail (ui/mos-face; B-2 r1, M11, m1, m4, m9)

- askTheo: one call to SHIM (`mcp__plugin_mos_mindrian-brain__brain_ask`). Delete RAW (advice.ts:312), TOOLS (:314), the attempt loop and `carries` (:383-399).
- proposals.ts: delete `shimOnlyExcerpt` (:9-12, :24-32); `envSwitch` stays.
- searchChapters: query is `words` when words are on and non-empty (the cleaned excerpt from `sanitizeNoted` / `wordsForNoted`, advice.ts:191-236, 240-char cap, the `/mos-words` and MOS_FACE_WORDS off switch); otherwise `h.framework`, still only when it is in HANDLE_QUERIES (advice.ts:296). Tool `mcp__plugin_mos_mindrian-brain__brain_search`, `{query, topK: 12}`. Parse `rows`; if the parsed object has `text` and no `rows`, parse `text` once.
- Delivery: the chapter-search call is an Attempt in the same list `deliveryOf` reads (sent.ts:89), carried true when it sent the excerpt. If brain_ask fails and the search sent the excerpt, the panel says the excerpt went.
- wordsTexts (advice.ts:328-345): the on text adds "It also picks the book chapters."
- register.tsx:147 THEO_TOOL display regex stays.
- Files: hooks/advice.ts (:20, :318, :360), hooks/proposals.ts, hooks/sent.ts, tests/egress.test.ts (:11-12, :60, :134, :146, :158, :321-354), tests/support.ts:298-299, tests/sent.test.tsx (:7, :86-136, :362), tests/truth.test.tsx (:5, :85), README.md:99. Rebuild lib/mos-face/dist; `node scripts/build-mos-face.cjs --check` passes.

### C7 detail (workspace mod; M10)

- lookup.ts: delete parseCanon, inCanon, isCanonicalHandle (:19-48). Export `isHandleShape(handle: unknown): handle is string` (HANDLE_SHAPE :14). Replace `textFromReply` and its use at :83 by `guidanceFromReply(reply: unknown): GuidanceText`: first text block, JSON.parse, `method_context`; if `say` is a non-empty string array, `{kind: 'ok', text: say.join('\n') + choices}` where choices are up to 3 `method_context.choices` lines (unknown_name); otherwise `{kind: 'failed'}`. The say lines for unknown_name, unavailable and no_pin come from theo-method-context.cjs (:578-613); the mod writes no copy of its own. lookup.ts names no brain tool (test-369.26-part8.cjs:113).
- help-model.ts: `planFor(kind: HelpKind, facts: HelpFacts, lookup: LookupState | null)` (today :121 with `canon`); handle rule `facts.handle !== null && isHandleShape(facts.handle)` (:125); import line :19; delete the canon load (:138-150) and `HelpSlice.canon` (:51-59).
- src/pane/types.ts:34, :68-69 (canon field, comment); src/pane/bodies/think.tsx:20, :85-87; src/pane/think/help-actions.tsx:50.
- src/registrars/pane.tsx closure (:148-166): `if (!isHandleShape(handle)) return { kind: 'refused' }`; `$.mcp.call(BRAIN_SERVER, 'brain_ask', { question: handle, method_view: { name: handle, depth: 'next_step' } })`.
- Delete assets/framework-names.json (452 lines) and ui/mindrian-workspace-mod/scripts/sync-assets.cjs:26.
- Failed string, one only: "Couldn't look that up right now." README.md:99 (Part 8 claim) becomes "sends the method name as a question with method_view; no room text"; README.md:130, :146; scripts/gate-probe.cjs:243, :253-259.
- tests/think-help.test.tsx:31-73 (delete canon legs), :77-98 (re-pin to guidanceFromReply), :766, :817, :896 (call shape).

### C12 detail (delete the release path; B1, M1, M2, M3, M5, m5)

Delete from lib/core/research-planner/canon-release.cjs: `_minted`, DUMMY_GATE, `termOfferable`, `theoOn`, `currentIntent`, `planSection`, `pairsOf`, `carriedOf`, `offerItemsFor`, `releaseCard`, `pruneMinted`, `mintReleaseGate`, `unwrap`, `meaningLeads`, `interpret`, `buildEnvelope`, `auditRecord`, `releaseTerm`, `answerRelease`, `releaseCounts`, `transportFromEnv`, `basketItemsFor`, the requires they alone use (audit-ledger, egress-policy, families, part8-egress-guard, verification-stamp, navigation, jtbd-state, gate-ledger, gate-render), and the header text about the release. Keep: `confirmItemsFor`, `approved`, `confirmTranslation`, `isCanonItemId`, `confirmItemId`, the item regexes. GUESS: 614 to about 110 lines. W0 greps each deleted name across lib/ and scripts/; a reader outside this list is a stop.

Callers:
- lib/core/research-planner/filing.cjs:270-288: `basketWithCanon` returns the filing items plus `canonRelease.confirmItemsFor(roomDir)`; sync; no opts.
- lib/core/research-planner/planner.cjs:1175-1186: `basketFor` drops the sessionId and deps comment.
- lib/mcp/tools/research.cjs: opBasket (:442-513) drops transportFromEnv, releaseItems, release_offers and the release sentence of next_step; header :34-38; DESCRIPTION :755 drops "op basket can also list release offers ... gate_answer yes".
- scripts/research-planner.cjs: delete the `canon-release` verb (:49, :143, :545), `canonTransport` (:332-337), and the term half of `canonDoor` (:338-354); `canon-confirm` stays.
- Guard: delete arm 3c (:3155-3158), `_proveNavigatorRelease` and docblock (:1812-1864), RELEASE_GATE_ID_RE and RELEASE_SECTION_RE (:1787-1788), `_releaseIntentVocabulary` and `_releasePerspectiveIds` (:1792-1810), exports (:3359-3361), comments (:2908-2910, :3167-3168).
- Stale cites: ui/mindrian-workspace-mod/src/pane/review/verdicts.ts:53; lib/mcp/room-readiness-gate.cjs:11; lib/mcp/gate-ledger.cjs:58.
- Part 11: the research_run basket and the CLI door lose their release gates; update their HITL shape declarations and run scripts/check-shape-declaration.cjs.
- Room writes keep their confirm: `confirmTranslation` still needs `{approved_via: 'cli'}` or an approve answer (canon-release.cjs:529-547); filing keeps its basket gate.

Runner edits (M5): tests/run-all-366.sh:115, :117 (delete rows), :116 (keep, file re-pinned to its confirm legs); tests/run-all-3692.sh:147 (delete row); tests/run-all-411.sh:55, :95 (delete rows), :94 (keep).

## 3. Decided: the thin logger (OR-413-7)

Section C1b. The hook never refuses except brain_write.

## 4. Re-pins, proofs and waves

Re-pin rule (M4, M6). In W0, at the 412-20 HEAD, run:

```
grep -rlE 'isBrainShapedTool|isShimBackedBrainTool|BRAIN_SHAPED_TOOL_MATCHER|SHIM_BACKED_BRAIN_TOOL_MATCHER|_theoToolClass|_resetToolClassTableForTest|TOOL_CLASSES|theo-tool-classes|pws-brain-mcp|PWS_[Bb]rain|_proveNavigatorRelease|navigator_released|mintReleaseGate|releaseCard|releaseTerm|answerRelease|basketItemsFor|transportFromEnv|MOS_366_LIVE|MOS_366_THEO_REPLAY|isCanonicalHandle|inCanon|shimOnlyExcerpt|mcp__theo__|part8-egress-guard-hook|PART8_FORCE_BRAIN_AVAILABLE|operational_tool|auth_tool|smartSearch|RESOURCE_EXHAUSTED' tests lib/core/*.test.cjs lib/memory ui/mos-face/tests ui/mos-face/panel.test.tsx ui/mindrian-workspace-mod/tests
```

It finds 108 files at 9b7c2902e; they appear in about 40 run-all runners. Write `413-REPIN-LEDGER.md` in this phase folder (not under tests/), one row per file: keep (mock name), re-pin (old, new assertion), or delete (reason citing OR-413-2, -3, -7, -9), and the wave. A re-pin lands in the same commit as its change row, so each wave gate is green at its end.

Named rows the ledger must hold:
- W1: test-261215-q02-part8-log-only H1 to H3, H5, H6 (re-pin to a shim tool name, cite OR-413-3); H10 and H12 keep (`/write_blocked/` text kept by C1b); test-412-guard-words G1b (412-07; hook half moves to `mcp__plugin_mos_mindrian-brain__brain_ask`); test-386-sprouts-required-outcome :207, :246 (label from the deleted sprouts path: re-pin to `block` line); 412-04 N3 hook-scope legs (T-412-13 retired by OR-413-3 and OR-413-7); test-260906-gr1 :224-266 and test-brain-response-sanitize :307-327 (retarget to BRAIN_TOOL_MATCHER, these are leg M1); test-239-verify-release-section-18 :174-225; test-239-pii-sanitizer-liveness; test-396-theo-route-matrix; test-396-bypass-5-theo-tool-arms; test-261029-qef-hook-timeouts; test-260917-dgf-part8-hook-disposition; part8-egress-guard-hook.test; test-395-egress-leaks; test-395-egress-body; test-261118-vbv-hook-telemetry-queue; test-404-part8-walk-arm; test-386-guard-fails-closed; test-245-egress-contentless; test-412-guard-nest; test-412-guard-reserved-order; test-412-guard-schemas; test-401-keep-list (delete L1, recompute KEEP_A and EXPECTED_K); fixtures 392-part8-replay/route-matrix.json and 369/hook-cold-start-baseline.json.
- W2: delete test-366-guard-navigator-release (202 lines), test-366-mcp-release-route (334), test-411-canon-release (243); re-pin test-366-gated-term-release to its confirm legs; test-365-never-do-gate, test-mux-card-before-answer, test-411-larry-text, test-research-run-session-binding, test-366-mcp-plan-only, test-seed104-room-check-tokens (drop the release env and items); lib/memory security-trifecta and test-rs-brain-substrate-shape; test-354-egress-typed-question B2 and test-395-egress-body P6 (smartSearch alias, verify).
- W3: ui/mos-face tests (C6 list); ui/mindrian-workspace-mod tests/think-help.test.tsx; tests/test-369.26-part8.cjs (:20-23, :113, :118, :142, :148-155, :176, :255, :263, :273, :299-300, :319, :341-343, :484-486, :516), test-369.26-palette-sync (asset pair), test-369.26-source-guards, test-369.26-body-kit, test-380-egress.
- W4: tests/test-391-agent-tools-naming (retarget to the C8 agent lists).

New legs, in one file tests/test-413-one-route.cjs plus the mods' own suites:

| Leg | Asserts |
|---|---|
| M1 | isBrainTool true for plugin and project shim names and `mcp__plugin_other_mindrian-brain__brain_ask`; false for `mcp__theo__brain_ask`, `mcp__theo-context__normalize_framework_name`, `mcp__claude_ai_Theo-Claude__canon_search`, `mcp__pws-brain-mcp__brain_ask`, `mcp__x__brain_ask` (in the retargeted gr1 and sanitize tests) |
| M2 | `JSON.parse(hooks.json)` matcher of both entries === BRAIN_TOOL_MATCHER |
| H1 | a shim payload with an email: exit 0, exactly 1 new disclosure line with site hook, 1 queue row, no stderr; the hook source holds no `brainAvailable` and no `part8-egress-gate` |
| H2 | a `__brain_write` name: exit 2 and stderr equals the fixed write text, also on the deadline path |
| N1 | normalize `{raw}` "Reverse Salient" and "Blended Finance" with no room: verdict allow. With a bound fixture room whose lexicon holds the name: the call is sent (callTool capture) and at most 1 disclosure line is written; any verdict passes |
| N2 | an email, "Dr. Jane Smith, PhD" and a lexicon term on normalize give verdict block; "Nested Hierarchies" keeps class of the typed allow |
| T1 | the 8 operational names (room_bind, graph_write, gate_render, gate_answer, chain_run, suggest_next, context_assemble, claim_write) now classify as content tools; recommend_chain and commands_for_problem_type give the same verdicts as the 412-20 HEAD on the 412 nest fixtures (fixture list in 413-REPIN-LEDGER.md; no new fixture file) |
| R1 | the basket op returns no release_offers key, mints no gate, makes 0 calls to normalize_framework_name, and still lists confirm items for proposed rows |
| R2 | confirmTranslation without approval returns approval_required; with approval it ratifies |
| R3 | `research-planner.cjs canon-release` is an unknown verb; check-shape-declaration passes |
| S1 | recorded Theo brain_search reply (fixture tests/fixtures/413/brain-search-reply.json, recorded in W0 by the orchestrator, no room text) through the real shim handler gives at least 1 pick; variants with `{text}` wrapping and `egress_disclosure` also give picks |
| S2 | `smartSearch === search` |
| F1 | shim brain_ask denied: no second brain_ask call |
| F2a to F2e | words on: search query is the excerpt; words off: the handle, only from HANDLE_QUERIES; empty excerpt: the handle; a quoted paste in the excerpt is cut before the wire (brain-client leg); ask fails, search answers with words on: the panel says the excerpt went |
| W1 to W5 | rough name reaches the closure once with `{question, method_view}`; a name outside HANDLE_SHAPE makes no call; `guidanceFromReply` on recorded replies (fixture tests/fixtures/413/method-context-replies.json: served, unknown_name, unavailable, no_pin, error, with egress_disclosure) shows the say lines or the one failed string; CALL_LITERAL and the `isHandleShape(` rule in test-369.26-part8; W5 counts wire calls of one lookup through a capture transport |
| CG1 | check-tool-grants PB1 flags a grant on `mcp__plugin_mos_mindrian-brain__brain_write` and not on `mcp__theo__brain_ask` |
| G2, G3 | below |

G2 (retired names in live files) must print exactly `lib/core/doctor/class-m-brain-smoke.cjs`:

```
grep -rlIE 'pws-brain-mcp|PWS_[Bb]rain|pinecone-brain|neo4j-brain|[A-Za-z0-9_-]+__brain_\[' . --exclude-dir=node_modules --exclude-dir=.planning --exclude-dir=.git --exclude-dir=.claude --exclude-dir=r-and-d --exclude-dir=tests --exclude-dir=docs --exclude=CHANGELOG.md --exclude=run-feynman-tests.cjs --exclude=brain-server-resolution.test.cjs
```

(docs/ is excluded as history: dated handoffs, autopsies and the Canon; C9 edits the live doc lines by hand.)

G3 (no plugin file calls the owner's servers; mentions in comments, the register.tsx display regex and the advisory THEO-04 script scripts/check-theo-mcp-exposure.cjs are not calls) must print nothing:

```
grep -rnE "(tool: *'|callTool\(\s*'|mcp\.call\([^,]*, *')mcp__(theo|theo-context|claude_ai_Theo)" ui lib scripts agents skills commands --exclude-dir=node_modules --exclude-dir=tests
```

Today it prints ui/mos-face/hooks/advice.ts:298 and lib/mos-face/dist/advice.js:236 (the RAW brain_ask goes through a variable, so the F1 leg covers it); C6 removes them.

Today (9b7c2902e) G2 prints 24 files: CLAUDE.md, hooks/hooks.json, scripts/seed-brain-commands.cjs, scripts/part8-real-calls-extract.cjs, data/capability-ledger.json, data/theo-tool-classes.json, tools/401/measure.cjs, agents/investor.md, agents/brain-query.md, agents/grading.md, agents/research.md, lib/core/enrichment-queue.cjs, lib/core/brain-response-sanitize.cjs, lib/core/brain-client.cjs (comment :15, C4), lib/core/doctor/class-m-brain-smoke.cjs (kept), lib/mcp/brain-composition-census.cjs, references/brain/query-patterns.md, references/brain/causal-enrichment.cypher, references/brain/schema.md, dist/zed/.agents/skills/brain-connector/SKILL.md, dist/zed/.agents/skills/doctor/SKILL.md, skills/brain-connector/SKILL.md, skills/doctor/SKILL.md, commands/doctor.md. Every one is a C1, C3, C4, C8 or C9 target except the kept doctor file. W0 re-records both outputs at the 412-20 HEAD.

Gates also named: scripts/verify-release section 18 and gate 19, scripts/check-brain-tool-liveness.cjs (W1); tests/test-234-tool-description-floor.cjs and tests/test-270-tool-schema-budget.cjs (W2, research_run description).

## 5. Folders

Done (OR-413-10). No 413 work.

## 6. Sequencing after 412

Revised 412-07, 08, 11, 14 (commit ef3d18631) add no refusal and route every would-be refusal through `_part8Disposition` (412-07 :44-55; 412-08 :39-51; 412-11 :49-61; 412-14 :37-48). None names the release arm, the class table, the normalize row, search or smartSearch. 412-07 leg G1b uses a hook run on `mcp__theo__find_bottlenecks` (412-07-PLAN.md:98): it is re-pinned in W1. 413 waits for 412-20 (OR-413-4) and reads 412-18's data/framework-names.json through method_view (method-context-reader.cjs:74-94).

| Wave | Work | Gate at the end |
|---|---|---|
| W0 | refresh lines; record S1 and W3 fixtures; run the re-pin grep, write 413-REPIN-LEDGER.md; record G2 and G3; create tests/run-all-413.sh and tests/test-413-one-route.cjs with red legs | legs red for the stated reason |
| W1 | C1, C1b, C3, C2 with their W1 re-pins | run-all-413 (W1 legs), run-all-196, test-261215-q02 after re-pin, test-412-guard-words, test-412-guard-nest, test-412-guard-reserved-order, test-412-guard-schemas, run-all-3692, run-all-239, verify-release section 18 and gate 19, check-brain-tool-liveness |
| W2 | C12, C4, C5 with their W2 re-pins and runner edits | R1 to R3, S2, run-all-366, run-all-411, run-all-3692, lib/memory trifecta and rs-substrate tests, test-247-contract-client, test-234, test-270, check-shape-declaration |
| W3 | C6, C7, rebuild lib/mos-face/dist, W3 re-pins | S1, F1, F2a to F2e, W1 to W5, `claude plugin test ui/mos-face`, the workspace mod tests, build-mos-face `--check`, run-all-369.26, run-all-380 |
| W4 | C8, C9, W4 re-pins | G2, G3, test-391, build-connector-registry `--check`, check-shape-declaration |
| W5 | register tests/run-all-413.sh in scripts/release-lib/suite-gate.sh (after 412-16); delete the W0-only notes from the ledger; CHANGELOG line through scripts/release.sh at the next cut | release gate at the cut |

## 7. Lightness (OR-413-5)

Source lines (not tests):

| Item | Removed | Added | Basis |
|---|---|---|---|
| C1 sanitizer | about 125 | about 3 | spans |
| C1b hook | about 520 | about 15 | GUESS (749 to about 230) |
| C2 | 0 | 1 | |
| C3 | 77 + 90 (json) | 0 | spans, measured |
| C4 | about 30 | 1 | spans |
| C5 | about 3 | about 3 | |
| C6 | about 40 | about 20 | GUESS |
| C7 | 452 (asset) + about 80 | about 25 | asset measured |
| C8, C9 | about 20 | about 10 | |
| C12 canon-release.cjs | about 500 | 0 | GUESS (614 to about 110) |
| C12 callers and guard arm | about 190 | about 5 | spans |
| Total source | about 2,100 | about 85 | GUESS for the hook and canon-release |

Tests: about 780 lines in 3 deleted files (measured) plus the release legs of test-366-gated-term-release and L1 of test-401 (GUESS about 330) out; about 300 lines in (tests/test-413-one-route.cjs, tests/run-all-413.sh, mod legs). Net test lines about minus 800 (GUESS).

Files: removed 5 (data/theo-tool-classes.json, ui/mindrian-workspace-mod/assets/framework-names.json, 3 test files). Added 4 (tests/run-all-413.sh, tests/test-413-one-route.cjs, tests/fixtures/413/brain-search-reply.json, tests/fixtures/413/method-context-replies.json). Net minus 1 file. The re-pin ledger is a planning file in the phase folder.

## 8. Rollback

Revert groups (one commit each, reverted together): G-a = C1 + C1b + C3 (+ W1 re-pins); G-b = C2; G-c = C12 + its guard edits + runner edits; G-d = C4; G-e = C5; G-f = C6 + dist; G-g = C7; G-h = C8 + C9. Gone after 413 in every switch state: `operational_tool`, `auth_tool`, `navigator_released`, the hook's refusals other than brain_write, the room-word release offers, the workspace mod canon gate. `RUNTIME_BLOCKS = true` restores refusals in callTool only.

## 9. Three-surface effect

CLI and local Desktop Code tab: all changes apply. Cloud Code tab: no room, no visible change. Desktop chat: no hooks and no mods; a bridged research_run basket stops listing release offers; the claude.ai Theo connectors were never guarded there.

## 10. Owner questions

NEEDS_HUMAN: Should a room word that names no canon framework be looked up at Theo automatically during the research basket (a new feature, not in 413), now that 413 deletes the gated path that was off by default?
This question does not block 413.
