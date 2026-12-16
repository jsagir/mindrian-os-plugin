---
phase: 413
kind: design
revision: r6
role: Elephant (EGM)
date: 2026-12-15
reads: 413-CONTEXT.md (OR-413-1..10 locked), 413-RESEARCH.md, egm-review/413-goldfish-r1.md and -r1-resolution.md, egm-review/413-goldfish-r2.md and -r2-resolution.md, egm-review/413-goldfish-r3.md and -r3-resolution.md, 413-REPIN-LEDGER.md
canon_parts: [8, 9, 11, 12]
status: r6 after Goldfish r4 (413-EGM-REVIEW.md); READY FOR PLAN; no code before Phase 412 is done (OR-413-4)
---

# Phase 413 DESIGN r6: one Theo route, delete the rest

Facts are in 413-RESEARCH.md (R1 to R6). GUESS marks a claim not seen in code. Every file:line is at main d1c4f219f unless marked. A span in a file that Phase 412 still edits (lib/core/brain-client.cjs, lib/core/part8-egress-guard.cjs) is marked "re-check at 412-20 HEAD"; W0 refreshes every span and a failed refresh is a stop before any deletion.

## Change log r5 to r6 (Goldfish r4: egm-design, egm-implementation-readiness, egm-zoom-out; table in 413-EGM-REVIEW.md)

| r5 | r6 | Finding |
|---|---|---|
| C12 added the site `lookup` and the verdict `allow` so each lookup wrote 1 disclosure line | Cut. Each lookup writes 1 audit row (the OR-413-9 log). The callTool belt writes its normal disclosure line when the verdict is not allow. No new token | ZO-1, DES-2, IR-2, IR-3 |
| C1c wrote `refused` with the switch true for a call the hook let through | The hook passes `log_only: true` in decide()'s meta. With it, decide() always writes the line, disposition `refused` only for write_blocked, else `proceeded`, and returns `refuse: false` except for write_blocked. callTool does not pass the flag and keeps the switch | DES-1, ZO-2 |
| The hook kept the parent and `--inner` child process; Section 0 sent the cost to Phase 414, which excludes this file | C1b is one process. `__brain_write` is refused by name before any require. classify runs in-process. The host timeout (hooks.json 5 s) is the deadline: a stall is killed by the host and the call proceeds with no line (fail-open, as the owner ruled) | DES-3 |
| The lookup step had no total budget and a failed lookup blocked its word forever | Total budget 8 s per basket call, retryMax 0, stop after the first transport failure. Once-per-word counts only `ok` and `empty_valid` audit rows. Leg R1d | DES-4, IR-16 |
| lib/hmi/part8-egress-gate.cjs became dead and stayed | Deleted in W1c with its runner row and test legs | DES-5 |
| 6.1 missed 3 shared files; start gate item 3 waited on 414-07 | Rows added (brain-composition-census, commands/research.md, arbitration-rule-catalogue). Item 3 replaced: the phase that lands second re-runs the ledger grep on the shared files. Gate commands written out | DES-6, ZO-9, IR-5 |
| Part 9 claim said confirm keeps "its approval check" | Accepted risk stated: the CLI confirm passes on `approved_via: 'cli'`; the basket confirm text tells the host to ask the navigator. Leg R2b | DES-7 |
| Credential refusal kept by omission | Stated: scripts/web-credential-guard-hook.cjs is unchanged; test-386-web-credential-hook in the W1c gate; the header keeps the web_hook and reader_hook clauses | DES-8 |
| Route claim had no check for direct connections | build-brain-census.cjs and probe-brain-contract.cjs named as dev-tool exceptions; grep G4 | DES-9 |
| No alternatives section | Section 11 | DES-10 |
| Leg W5 and the W0 wire-call measurement | Deleted (dev-only mod); critique 5 stays as a note | ZO-3, DES-11 |
| guidanceFromReply added up to 3 choices lines | `say` lines only | ZO-4, IR-9 |
| 2 live method_context recordings | Built from theo-method-context.cjs, labelled "derived from code". S1 is the only human action | ZO-5, ZO-6 |
| Renames offerItemsFor and releaseTerm | Names kept; docblocks change | ZO-7, IR-8 |
| Tag pairs per revert group | First and last SHA per group in the 413 SUMMARY | ZO-8 |
| Hook use sites :451, :685 only | Also :313 and :608 (isShimBackedBrainTool) switch to isBrainTool in W1a | IR-1 |
| Leg file had no CLI | `--wave <id>`, `--expect-w0`, `--strict` (Section 4) | IR-4 |
| R1 named a capture callTool | R1 uses the existing replay seam MOS_366_THEO_REPLAY; belt lines are covered by the callTool suites | IR-6 |
| Small cites | basketItemsFor deleted (IR-7); offerItemsFor item shape (IR-8); 4 exports (IR-10); repo-relative paths (IR-11); W3 gate commands (IR-12); C8 per-line actions (IR-13); trifecta title (IR-14); G2 `./` prefix (IR-15); measure.cjs :9 only (IR-17) | IR-7..17 |

## Change log r4 to r5

| r4 | r5 | Why |
|---|---|---|
| Section 6 named 412 only | Section 6.1 lists every file that 413 shares with open plans of 412, 414 and 415, and the order rule for each | orchestrator task 2026-12-16 (lanes 412, 414, 415 in flight) |
| W0 start gate was "412-20 done" | W0 start gate is checkable: 412-20-SUMMARY.md exists, branch work/412-close is merged into main, and 414-07-SUMMARY.md exists or 414 is parked by the orchestrator | Section 6.1 |

## Change log r3 to r4

| r3 | r4 | Why |
|---|---|---|
| C12 deleted the whole room-word lookup | C12 keeps the lookup and runs it by default with no card, no gate mint, no `_minted` check and no MOS_366_LIVE requirement; each lookup writes 1 audit row and 1 disclosure line; only the card and its gate machinery are deleted; a proposed translation still needs the existing confirm before it is used | r3 B1, OR-413-9 as written |
| decide() wrote no line with the switch true | C1c: decide() writes the line in both switch states (disposition `refused` when the switch is true) | r3 M2 |
| 412-07 G1c hook half had no row; disposition header unchanged | Ledger row for G1c; C1c edits the part8-disposition.cjs header | r3 M1 |
| W1 one commit; ledger cited but missing | W0 is its own plan and ends in a ledger review checkpoint; W1 is 4 commits (W1a to W1d); a revert group is a tagged run of consecutive commits; 413-REPIN-LEDGER.md written now (108 rows, preliminary) | r3 M3 |
| brain-client spans stale | C4 cited by function and string anchor with spans at d1c4f219f, marked re-check at 412-20 HEAD | r3 M4 |
| test-401 KEEP_A broken across waves; dist/generic-claude-dir missed | test-401 runs in W1a, W2c and W4 gates; C9 regenerates both dist trees; G2 gets a dist pass without the .claude exclusion | r3 M5, M6 |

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
| T1 snapshot of every in-process tool | T1 shrinks to the 8 operational names and the NEST_RANKED_READS legs; fixtures live in the phase folder and are deleted at 413 close (superseded r6 ZO-6: the 2 fixtures stay under tests/fixtures/413, run-all-413 needs them) | m10, m12 |
| test-401 L1 inverted | L1 deleted | m8 |

r1 to r2 log: see egm-review/413-goldfish-r1-resolution.md (A1 decided, card dropped, own words, C5 dropped, genericFallback, test-401 named, runner and release step).

## 0. Critique first

1. The thin hook still duplicates callTool on the shim route. One shim brain_ask can write up to 3 disclosure lines: site `ask_gate`, site `calltool`, site `hook` (m3). OR-413-7 keeps the hook for the entry 45 record. r6: the hook is one process (no `--inner` child), because Phase 414 excludes this file (414-RESEARCH.md OR-414-4) and 413 owns it.
2. C12 turns a lookup that never ran by default into one that always runs. Before 413 the live transport was off unless MOS_366_LIVE=1 or a replay file was set (canon-release.cjs:557-578), so no room word left the machine on this path. After 413 each research basket sends up to 5 new room words, inside an 8 s total budget, (carried `framework:` or `methodology:` values, never titles) to Theo's name lookup, once per room and word. That is OR-413-9 as written. The room owner's own egress policy (`theo` line) still turns it off for that room; that switch is the room owner's, not a Part 8 block.
3. The PostToolUse sanitizer stops on the owner's `theo` and `theo-context` routes (OR-413-3).
4. After 413 `RUNTIME_BLOCKS = true` restores refusals in callTool only. On the plugin route the hook refuses only brain_write, in both switch states; a brain_write on the owner's `theo` or a claude.ai connector no longer reaches the hook (m2). Both switch states write the disclosure line with the true disposition (C1c, `log_only`). The credential refusal (scripts/web-credential-guard-hook.cjs) is not changed by 413 (OR-413-2).
5. The workspace mod lookup sends one `brain_ask` per click, which composes several Theo reads and discards the envelope except `method_context` (M10). GUESS: up to 4 wire calls; not measured (r6 ZO-3), because the mod is dev-only (ui/mindrian-workspace-mod/README.md:127).
6. A shim call whose text holds a paste is now logged as `block` / `pasted_text` by the hook, where the old paste branch logged `allow` / `sent_without_paste` (hook :521-540). The wire is unchanged: brain-client still cuts the paste before sending (brain-client.cjs:1479-1495, :1511-1516). The entry 45 record reads the new label.

## 1. The one route

Plugin code and plugin mods reach Theo only through `callTool()` (brain-client.cjs:452). The model and the mods reach callTool only through the plugin's `mindrian-brain` shim. callTool's belt is the Part 8 guard of record. The thin hook (C1b) logs on the same name pattern, BRAIN_TOOL_MATCHER (brain-response-sanitize.cjs:70), which also matches a project-scope or other plugin's `mindrian-brain` server; such a call gets a hook log line only (leg M1). Accepted deviation from the literal "plugin's own route" of OR-413-7: those names were in hook scope before 413 too, and telling them apart needs the `ownPluginShimRoute` check that C1b deletes; logging them costs nothing. The owner's `theo`, `theo-context` and claude.ai Theo connectors are outside the route and outside Part 8 (OR-413-3, OR-413-7). Accepted exceptions (dev tools, never shipped to a room path): scripts/build-brain-census.cjs and scripts/probe-brain-contract.cjs open their own connection to BRAIN_URL; grep G4 pins that list.

## 2. Changes

| # | Change | Files |
|---|---|---|
| C1 | Matcher. The parsed matcher of the PreToolUse Part 8 entry (hooks.json:208) and of the PostToolUse sanitizer entry (:340) === BRAIN_TOOL_MATCHER. Delete BRAIN_SHAPED_TOOL_MATCHER (:151), SHIM_BACKED_BRAIN_TOOL_MATCHER (:263), isBrainShapedTool and isShimBackedBrainTool with their docblocks (:91-160, :228-301) and the 4 exports (:477, :478, :480, :481; keep BRAIN_TOOL_MATCHER, isBrainTool and the rest). Use sites change to isBrainTool: sanitizeBrainResponse (:455), scripts/brain-response-sanitize-hook.cjs, the hook isBrainShapedTool sites (:451, :685) and isShimBackedBrainTool sites (:313, :608). scripts/check-tool-grants.cjs:52 changes from BRAIN_SHAPED_TOOL_MATCHER to BRAIN_TOOL_MATCHER, so PB1 stops flagging grants on `mcp__theo__*` (leg CG1). Comments: brain-response-sanitize.cjs:54-59, :129-149; part8-egress-guard.cjs:1350, :2969-2974; brain-client.cjs:516-519 | as listed |
| C1b | Thin hook (OR-413-7). See C1b detail | scripts/part8-egress-guard-hook.cjs |
| C2 | `genericFallback: true` on TYPED_READ_TOOLS.normalize_framework_name (guard :1066). Canonical `raw` keeps the typed allow (:3150); a rough `raw` goes to the generic content arm (:1398-1403, :3169-3172) | lib/core/part8-egress-guard.cjs |
| C3 | Delete the class table: data/theo-tool-classes.json, TOOL_CLASS_TABLE_PATH, TOOL_CLASSES, `_loadToolClassTable`, `_resetToolClassTableForTest`, `_theoToolClass`, docblock (:1351-1378, :1406-1442), the two allow branches (:2975-2983), exports (:3350, :3352, :3357), DEFAULT_TOOL_CLASS_TABLE_PATH (:1376), step 0b comment (:2985-2993). Guard spans: re-check at 412-20 HEAD. Keep CONTENT_STRING_CAP (:1379, export :3358), KNOWN_SHAPE_TOOLS, `_hasTypedArm`. C1 and C3 are one revert group | lib/core/part8-egress-guard.cjs, data/theo-tool-classes.json |
| C4 | brain-client (spans at d1c4f219f, re-check at 412-20 HEAD; cite by anchor): in `async function search(` (:1522) delete only the `if (result && result.text && result.text.includes('RESOURCE_EXHAUSTED'))` block (:1534-1541) and keep the paste cut, gate and `callTool('brain_search', ...)` above it; replace the body of `async function smartSearch(` (:1549, through its closing brace) so `smartSearch` is an export alias of `search`; the comment anchors are the Pinecone lines above search and smartSearch and the `normalizeFrameworkName` docblock (now :3209). rs-brain-substrate.cjs: delete only the comment :254-255 and the branch :268-271; its Test 8 (lib/memory/test-rs-brain-substrate-shape.cjs:327-344). Trifecta floor 8 to 7 with a dated reason, and the test title at :278 from 7 sites to 6 sites (lib/memory/security-trifecta.test.cjs:278-289). Comments brain-client.cjs:15, :1508-1510, :1535-1537, :2433, :2627, :3055. 412 plans 05, 08, 11, 14 change callTool and ask(); none names search or smartSearch (grep of the 4 plans), so C4 stays | lib/core/brain-client.cjs, lib/core/rs-brain-substrate.cjs, 2 tests |
| C5 | Shim text only: brain_search description (mindrian-brain-mcp-client.cjs:414, comment :409-410) becomes "Keyword search over the book text: each row has chapterId, section, score and a short snippet. Send search terms."; the query field note (:416) drops "generic methodology language" (OR-413-8). No new tool | scripts/mindrian-brain-mcp-client.cjs |
| C6 | ui/mos-face, see C6 detail | ui/mos-face, lib/mos-face/dist |
| C7 | ui/mindrian-workspace-mod, see C7 detail | ui/mindrian-workspace-mod |
| C8 | Retired names, per file: data/capability-ledger.json:276 (evidence text quotes BRAIN_TOOL_MATCHER); lib/mcp/brain-composition-census.cjs:50, :61, :63 (one dated history line stays); lib/core/enrichment-queue.cjs:492 (comment); scripts/part8-real-calls-extract.cjs:14, :51-52, :199-200 (EXTRA_MATCHERS becomes `[]`; HOOK_MATCHER_FALLBACK becomes BRAIN_TOOL_MATCHER; the synthetic sample at :199-200 becomes `mcp__plugin_mos_mindrian-brain__brain_ask`); tools/401/measure.cjs:9 (drop `pws-brain-mcp` from LITERALS; keep `mcp-server-brain`, pinned by test-401 EXPECTED_K); agents/brain-query.md:10, :34, :62; agents/investor.md:10, :35; agents/research.md:17, :39, :68 (the `mcp__pinecone-brain__search-records` tool-list items at brain-query.md:10, investor.md:10, research.md:17 are deleted, Pinecone is retired; the prose fallback sentences at brain-query.md:62 and research.md:68 are deleted; other lines say "the Brain (Theo)"); agents/grading.md:35; skills/brain-connector/SKILL.md:33, :198; scripts/seed-brain-commands.cjs:310; references/brain/causal-enrichment.cypher:3, :13, :148, references/brain/query-patterns.md:13, :241, references/brain/schema.md:68, :77 (the legacy server names become "the Brain (Theo)"); data/arbitration-rule-catalogue.json Part 8 hook row (rung and floor text: log only, refuses brain_write), edited after 414-07 lands; lib/memory/run-feynman-tests.cjs:936-942 and lib/memory/brain-server-resolution.test.cjs (test-only resolution fixtures: excluded from G2 by name, reason "fixtures that prove an old name resolves to nothing"). KEEP class-m-brain-smoke.cjs:133 RETIRED_BRAIN_HOSTS (host detector) | as listed |
| C9 | Regenerate dist/zed and dist/generic-claude-dir (tracked, built by scripts/build-dist-bundles.cjs :12, :75) after the skills edits so their brain-connector and doctor copies match. CLAUDE.md Technology Stack row: delete "and the Part 8 hook matchers still inspect every pws-brain-mcp tool (owner ruling 2026-11-18, quick 261118-q35: retired means blocked, not ignored)"; add "the Part 8 hook logs only the plugin's own mindrian-brain route (Phase 413, OR-413-3, OR-413-7)". Keep the Grounding rule "never mcp__theo__* directly" and THEO-04. commands/doctor.md and skills/doctor/SKILL.md: 1 line each. Do not edit dated docs, CHANGELOG history or docs/MINDRIAN-CANON.md | CLAUDE.md, 2 doctor files |
| C12 | Cardless room-word lookup (OR-413-9), see C12 detail | lib/core/research-planner/canon-release.cjs, lib/core/research-planner/filing.cjs, lib/core/research-planner/planner.cjs, lib/mcp/tools/research.cjs, scripts/research-planner.cjs, lib/core/part8-egress-guard.cjs |

### C1b detail (B2, M7)

One process, one rule (r6, DES-3). The hook reads stdin and returns exit 0 for a name outside BRAIN_TOOL_MATCHER. A `__brain_write` name is refused at once, before any guard require: fixed stderr text, exit 2, and 1 line through decide() when the disposition module loads. For every other name the hook resolves the room lexicon, runs classify in the same process, and then:
- verdict `block` or `ambiguous`: write 1 disclosure line through `decide()` (site `hook`) and 1 queue row through `bestEffortRecord`; exit 0. The hook ignores `decide()`'s refuse flag.
- class `write_blocked` (a `__brain_write` name): write the line and the row; stderr gets the fixed text "Canon Part 8: Brain writes from this client are blocked (write_blocked)." (hook :583, today's text); exit 2.
- verdict `allow`: queue row as today; exit 0.
- guard unavailable (load or classify throws): 1 line with verdict `outage` and class `guard_unavailable`; exit 0. A provably empty payload writes no line and exits 0, as today.
- a stall: the host kills the hook at the hooks.json timeout (5 s); the call proceeds with no line (fail-open). The class `guard_deadline` is no longer written by the hook.
Every decide() call from the hook passes `meta.log_only = true` (C1c). No new disposition, no new site, no new class.

Minimum the hook needs: lib/core/brain-response-sanitize.cjs (isBrainTool), lib/core/part8-room-lexicon.cjs, lib/core/part8-egress-guard.cjs (which itself requires brain-client.cjs for SHIPPED_JOBS, guard :48-56; accepted, not changed in 413), lib/core/part8-disposition.cjs, lib/core/part8-egress-telemetry-queue.cjs, lib/core/part8-outage-log.cjs.

| Hook item | Keep or delete |
|---|---|
| header comment :1-175 | cut to about 15 lines (what it does, OR-413-7, OR-413-3, the one rule) |
| LIB_CORE, GUARD_PATH, LEXICON_PATH, TELEMETRY_QUEUE_PATH, SANITIZER_PATH, OUTAGE_LOG_PATH | keep |
| BRAIN_CLIENT_PATH :184, GATE_PATH :187, SPLIT_ROUTE_PATH :277, PLUGIN_ROOT :308, SHIM_SCRIPT :309 | delete |
| SHIM_BACKED_AMBIGUOUS_ALLOW_CLASSES :207 | delete |
| readStdinSync, allow, disclosureCtx, setDisclosureFromVerdict | keep |
| block() :238-259 | replace by `logOnly()` (decide() line, exit 0) and `refuseWrite()` (decide() line, fixed text, exit 2) |
| splitRouteMessage :279-285, pasteResendMessage :293-297 | delete |
| ownPluginShimRoute :311-325, carriesEdgeOrBody :327-333 | delete |
| isProvablyEmptyPayload :338 | keep (guardUnavailable and the deadline path use it) |
| guardUnavailable :344 | keep, reduced to the rule above |
| brainAvailable :365-374 | delete (also the PART8_FORCE_BRAIN_AVAILABLE seam) |
| bestEffortRecord :390-404 | keep |
| main(): paste branch :521-540, sprouts_required exits, per-class texts :548-588, ambiguous branch with the F.1 render :590-653 | delete; main() ends in the one rule |
| runParent, innerStall, failureExit, HOST_BUDGET_MS, INNER, DEADLINE_SENTENCE, the require of lib/core/hook-deadline.cjs :662-749 | delete (r6, DES-3): one process; Phase 414 excludes this file |
| `armed` :336 | delete with failureExit (its only reader) |
| lib/hmi/part8-egress-gate.cjs (149 lines, GATE_PATH's module), its F.1 legs in tests/part8-egress-guard-hook.test.cjs, tests/part8-egress-e2e-smoke.test.cjs, tests/run-all-196.sh:139 | delete (r6, DES-5); no other runtime user (lib/hmi/agentshield-drift-gate.cjs:14 is a comment) |

Size: from 749 to about 220 lines (GUESS) plus 149 lines of part8-egress-gate.cjs deleted.

C1c (lib/core/part8-disposition.cjs; r3 M1, M2; r6 DES-1): `decide()` reads `meta.log_only`. With it set: always write the line; disposition `refused` only for class write_blocked, else `proceeded`; return `refuse` true only for write_blocked. Without it (callTool): today's behaviour, unchanged. Today decide() returns before writing when the switch is true (:104). The header (:14-19, :35-36) gains the log_only clause and keeps the web_hook and reader_hook clauses. Leg H1s: switch true (412-07 copy-in-require.cache seam), shim payload with an email: hook exit 0 and exactly 1 line with `proceeded`.

### C6 detail (ui/mos-face; B-2 r1, M11, m1, m4, m9)

- askTheo: one call to SHIM (`mcp__plugin_mos_mindrian-brain__brain_ask`). Delete RAW (advice.ts:312), TOOLS (:314), the attempt loop and `carries` (:383-399).
- proposals.ts: delete `shimOnlyExcerpt` (:9-12, :24-32); `envSwitch` stays.
- searchChapters: query is `words` when words are on and non-empty (the cleaned excerpt from `sanitizeNoted` / `wordsForNoted`, advice.ts:191-236, 240-char cap, the `/mos-words` and MOS_FACE_WORDS off switch); otherwise `h.framework`, still only when it is in HANDLE_QUERIES (advice.ts:296). Tool `mcp__plugin_mos_mindrian-brain__brain_search`, `{query, topK: 12}`. Parse `rows`; if the parsed object has `text` and no `rows`, parse `text` once.
- Delivery: the chapter-search call is an Attempt in the same list `deliveryOf` reads (sent.ts:89), carried true when it sent the excerpt. If brain_ask fails and the search sent the excerpt, the panel says the excerpt went.
- wordsTexts (advice.ts:328-345): the on text adds "It also picks the book chapters."
- register.tsx:147 THEO_TOOL display regex stays.
- Files: hooks/advice.ts (:20, :318, :360), hooks/proposals.ts, hooks/sent.ts, tests/egress.test.ts (:11-12, :60, :134, :146, :158, :321-354), tests/support.ts:298-299, tests/sent.test.tsx (:7, :86-136, :362), tests/truth.test.tsx (:5, :85), README.md:99. Rebuild lib/mos-face/dist; `node scripts/build-mos-face.cjs --check` passes.

### C7 detail (workspace mod; M10)

- lookup.ts: delete parseCanon, inCanon, isCanonicalHandle (:19-48). Export `isHandleShape(handle: unknown): handle is string` (HANDLE_SHAPE :14). Replace `textFromReply` and its use at :83 by `guidanceFromReply(reply: unknown): GuidanceText`: first text block, JSON.parse, `method_context`; if `say` is a non-empty string array, `{kind: 'ok', text: say.join('\n')}`; otherwise `{kind: 'failed'}` (no choices lines, r6 ZO-4). The say lines come from lib/core/theo-method-context.cjs (templates at :89-90, :365-366); the mod writes no copy of its own. lookup.ts names no brain tool (test-369.26-part8.cjs:113).
- help-model.ts: `planFor(kind: HelpKind, facts: HelpFacts, lookup: LookupState | null)` (today :121 with `canon`); handle rule `facts.handle !== null && isHandleShape(facts.handle)` (:125); import line :19; delete the canon load (:138-150) and `HelpSlice.canon` (:51-59).
- src/pane/types.ts:34, :68-69 (canon field, comment); src/pane/bodies/think.tsx:20, :85-87; src/pane/think/help-actions.tsx:50.
- src/registrars/pane.tsx closure (:148-166): `if (!isHandleShape(handle)) return { kind: 'refused' }`; `$.mcp.call(BRAIN_SERVER, 'brain_ask', { question: handle, method_view: { name: handle, depth: 'next_step' } })`.
- Delete assets/framework-names.json (452 lines) and ui/mindrian-workspace-mod/scripts/sync-assets.cjs:26.
- Failed string, one only: "Couldn't look that up right now." README.md:99 (Part 8 claim) becomes "sends the method name as a question with method_view; no room text"; README.md:130, :146; scripts/gate-probe.cjs:243, :253-259.
- tests/think-help.test.tsx:31-73 (delete canon legs), :77-98 (re-pin to guidanceFromReply), :766, :817, :896 (call shape).

### C12 detail (cardless lookup; r3 B1, OR-413-9)

Names are kept (r6 ZO-7); only docblocks change. What stays and runs by default: the term selection `offerItemsFor` (item shape after 413: `{term, section, run_id}`; gate_id, intent, perspective, default_on and the card label go; `theoOn` stays as the egress-policy check), the one call `releaseTerm`, `interpret`, `meaningLeads`, `unwrap`, `auditRecord` (reduced), the egress-policy `theo` line check (the room owner's switch), `proposeRow` (writes a PROPOSED row), `confirmItemsFor`, `approved`, `confirmTranslation`, `releaseCounts`.

What goes (canon-release.cjs at d1c4f219f): `releaseCard` (:213-243), `pruneMinted` (:246-249), `mintReleaseGate` (:256-294), `_minted` (:73) and DUMMY_GATE (:67), `answerRelease` (:486-494), the gate check and receipt loop in releaseTerm (:396-399, :408-419), `buildEnvelope` (:337-354), `currentIntent` and the perspective filter (:131-138, :187), `termOfferable`'s classify with a receipt (:145-146), the MOS_366_LIVE refusal in `transportFromEnv` (:576-577), `basketItemsFor` (:587-596) and its export (:612) (filing.cjs:284 calls confirmItemsFor instead), the requires used only by these (gate-ledger, gate-render, jtbd-state, part8-egress-guard), the header rule "Nothing leaves without a yes".

New behaviour:
- `termOfferable(term)`: shape only (non-empty, trimmed, at most 80 chars, no newline, no dash, not `/mos:`). The guard is not asked here; callTool's belt classifies the wire payload.
- `releaseTerm(roomDir, {term, run_id, section}, deps)`: egress-policy check (off: no call, reason `egress_line_off`); `callTool('normalize_framework_name', {raw: term}, {signal, retryMax: 0, timeoutMs})` through `deps.callTool` or brain-client; `interpret`; 1 audit row with `grant_id: 'canon-lookup'`, filters `{section}` only, origin_ref `section:<s>`, and `part8_verdict`: `tripped` when the result carries `egress_disclosure`, `pass` when it succeeds without it, `unknown` when it returns `error`; on a hit in the shipped snapshot, `canonTranslations.proposeRow` writes a PROPOSED row (`ratified_at` null).
- Logging (r6, ZO-1): the audit row is the log of each lookup (OR-413-9). releaseTerm writes no disclosure line itself; the callTool belt writes its normal line (site `calltool`) when the verdict is not allow. No new site and no new verdict token in 413.
- `lookupTerms(roomDir, run, plan, deps)` (the one new function): for each term from `offerItemsFor` that has no audit row with `template_id: 'canon-translation'`, `q === term` and outcome `ok` or `empty_valid` (once per room and word; a failed lookup may run again on a later basket; read through auditLedger.readAudit as `releaseCounts` does), call `releaseTerm` in sequence, at most 5 terms per call (LOOKUP_CAP = 5), inside a total budget of 8000 ms (LOOKUP_BUDGET_MS) through one AbortController; stop after the first transport failure and mark the rest `skipped`. Returns `[{term, outcome, canon_name?, did_you_mean?}]`.
- `transportFromEnv(env)`: replay file when MOS_366_THEO_REPLAY is set (test seam), else `{ok: true, deps: {transport: 'live'}}`. It never refuses.
- Why an unattended PROPOSED row stays inside Part 9: `readTranslations` uses only rows with `ratified_at` set (lib/core/canon-translations.cjs:213-219), so a proposed row is not used until it is confirmed through `confirmTranslation` (canon-release.cjs:540-547). Accepted risk (r6 DES-7): the CLI `canon-confirm` passes `{approved_via: 'cli'}` (scripts/research-planner.cjs:144, :345), so the human step rests on the host asking the navigator first. Before 413 the release card was a second human step. The basket reply's confirm `next_step` text says: ask the navigator before running canon-confirm (leg R2b).

Callers:
- lib/mcp/tools/research.cjs opBasket (:442-513, async): before `planner.basketFor`, `await canonRelease.lookupTerms(env.dir, run, plan, transport.deps)` (8 s budget at most); the reply gains `lookups` and drops `release_offers`, the release cards and the gate_answer sentence; confirm items list the new proposed rows. Header :34-38 and DESCRIPTION :755: "op basket also asks Theo's name lookup for up to 5 room words (framework or methodology values, never titles) that name no canon framework, once per word, and lists any proposed translation to confirm."
- scripts/research-planner.cjs: the `basket` verb (:538-539) awaits `lookupTerms` first, the same way; the `canon-release` verb (:49-54, :143, :545) and the term half of `canonDoor` (:338-354) are deleted, because the basket runs the lookup; `canon-confirm` stays.
- lib/core/research-planner/filing.cjs:277-288 `basketWithCanon`: sync; adds `confirmItemsFor(roomDir)` only. planner.cjs:1175-1186 comment updated.
- Guard: delete arm 3c (:3155-3158), `_proveNavigatorRelease` (:1812-1864), RELEASE_* constants and helpers (:1787-1810), exports (:3359-3361), comments (:2908-2910, :3167-3168). Re-check at 412-20 HEAD.
- Stale cites: ui/mindrian-workspace-mod/src/pane/review/verdicts.ts:53, lib/mcp/room-readiness-gate.cjs:11, lib/mcp/gate-ledger.cjs:58.
- Part 11 (r3 m12): no declaration names a release gate; no declaration edit; run scripts/check-shape-declaration.cjs.
- W0 stop rule (r3 m15): a reader of a deleted name outside this list is added to this list in W0; if it is outside lib/, scripts/ and tests/, W0 returns NEEDS_HUMAN.

Commands that print the basket (commands/eureka.md:182, commands/find-bottlenecks.md:154, commands/research.md:534) get one line each: the basket asks Theo's name lookup for up to 5 room words and lists proposed translations to confirm (r3 m18).

## 3. Decided: the thin logger (OR-413-7)

C1b and C1c. On the plugin route the hook refuses only brain_write; it writes 1 disclosure line in both switch states.

## 4. Re-pins, proofs and waves

The W0 ledger is 413-REPIN-LEDGER.md in this phase folder (written 2026-12-15, 108 rows, preliminary waves; 94 rows marked review). The W0 plan re-runs this grep at the 412-20 HEAD, decides every review row, and ends in a ledger review checkpoint before the W1 plans are final:

```
grep -rlE 'isBrainShapedTool|isShimBackedBrainTool|BRAIN_SHAPED_TOOL_MATCHER|SHIM_BACKED_BRAIN_TOOL_MATCHER|_theoToolClass|_resetToolClassTableForTest|TOOL_CLASSES|theo-tool-classes|pws-brain-mcp|PWS_[Bb]rain|_proveNavigatorRelease|navigator_released|mintReleaseGate|releaseCard|releaseTerm|answerRelease|basketItemsFor|transportFromEnv|MOS_366_LIVE|MOS_366_THEO_REPLAY|isCanonicalHandle|inCanon|shimOnlyExcerpt|mcp__theo__|part8-egress-guard-hook|PART8_FORCE_BRAIN_AVAILABLE|operational_tool|auth_tool|smartSearch|RESOURCE_EXHAUSTED' tests lib/core/*.test.cjs lib/memory ui/mos-face/tests ui/mos-face/panel.test.tsx ui/mindrian-workspace-mod/tests
```

Rule: a re-pin lands in the commit of its change row. Add `part8-egress-gate|hook-deadline` to the grep above in W0 (r6 DES-5). Named rows (also in the ledger):
- W1a: test-261215-q02 H4 (delete: hook on `mcp__theo__brain_ask` is out of scope); test-412-guard-words G1b hook half; 412-04 N3 hook-scope legs (T-412-13 retired); test-260906-gr1 :224-266 and test-brain-response-sanitize :307-327 (retarget, leg M1); test-239-verify-release-section-18 :174-225; test-239-pii-sanitizer-liveness; test-396-theo-route-matrix; test-396-bypass-5-theo-tool-arms; test-261029-qef-hook-timeouts; fixtures 392-part8-replay/route-matrix.json and 369/hook-cold-start-baseline.json; test-401-keep-list (L1 delete, KEEP_A and EXPECTED_K recompute).
- W1b: test-412-guard-reserved-order (:74, :79-85, :122-124, :269-288), test-412-guard-nest (:273-280), test-412-guard-schemas, 412-04 auth-copy leg.
- W1c: test-261215-q02 H1 to H3, H5, H6, H9 (logOnly), H10 and H12 keep; test-412-guard-words G1c hook half (exit 0 with a `proceeded` line, log_only; 413 supersedes the hook clause of 412-07-PLAN.md:17); test-386-sprouts-required-outcome :207, :246; test-260917-dgf-part8-hook-disposition; part8-egress-guard-hook.test (F.1 gate legs deleted with lib/hmi/part8-egress-gate.cjs); tests/part8-egress-e2e-smoke.test.cjs (delete) and tests/run-all-196.sh:139 (edit); test-395-egress-leaks; test-395-egress-body; test-261118-vbv-hook-telemetry-queue; test-404-part8-walk-arm; test-386-guard-fails-closed and test-400-3-guard-deadline (deadline legs deleted: the hook has no inner deadline, the host timeout is the deadline); test-245-egress-contentless; test-386-web-credential-hook runs unchanged in the gate (DES-8).
- W1d: legs that pin `ambiguous` for a rough normalize name.
- W2c: delete test-366-guard-navigator-release (202 lines) and its runner rows (run-all-366.sh:115, run-all-3692.sh:147); re-pin test-366-gated-term-release (gate legs out, lookup and confirm legs in), test-366-mcp-release-route (release_offers out, lookups in), test-411-canon-release (card text out, lookup and did_you_mean in), test-365-never-do-gate, test-mux-card-before-answer, test-411-larry-text, test-research-run-session-binding, test-366-mcp-plan-only, test-seed104-room-check-tokens; test-401-keep-list KEEP_A (test-366-guard-navigator-release leaves the list).
- W2d: lib/memory/security-trifecta.test.cjs:278-289 (floor 8 to 7), lib/memory/test-rs-brain-substrate-shape.cjs:327-344 (Test 8 delete); test-354-egress-typed-question B2 and test-395-egress-body P6 (smartSearch alias, verify).
- W3: ui/mos-face tests (C6 list); ui/mindrian-workspace-mod tests/think-help.test.tsx; tests/test-369.26-part8.cjs (:20-23, :113, :118, :142, :148-155, :176, :255, :263, :273, :299-300, :319, :341-343, :484-486, :516); test-369.26-palette-sync; test-369.26-source-guards; test-369.26-body-kit; test-380-egress.
- W4: tests/test-391-agent-tools-naming (retarget); test-401-keep-list KEEP_A (test-391 retargeted).

Legs (file tests/test-413-one-route.cjs unless named; W0 state = expected result before the change). CLI (r6 IR-4): `--wave <W1a|W1b|W1c|W1d|W2c|W2d|W2e|W3a|W3b|W4>` runs only that wave's legs and fails on any red; `--pending <wave>` passes only when every leg of that wave and of all later waves still equals its W0 state; `--expect-w0` is `--pending W1a`; `--strict` runs every leg and fails on any red (W5 gate).

| Leg | Wave | W0 state | Asserts |
|---|---|---|---|
| M1 | W1a | red | isBrainTool true for plugin and project shim names and `mcp__plugin_other_mindrian-brain__brain_ask`; false for `mcp__theo__brain_ask`, `mcp__theo-context__normalize_framework_name`, `mcp__claude_ai_Theo-Claude__canon_search`, `mcp__pws-brain-mcp__brain_ask`, `mcp__x__brain_ask` (in the retargeted gr1 and sanitize tests) |
| M2 | W1a | red | `JSON.parse(hooks.json)` matcher of both entries === BRAIN_TOOL_MATCHER |
| CG1 | W1a | red | check-tool-grants PB1 flags a grant on `mcp__plugin_mos_mindrian-brain__brain_write` and not on `mcp__theo__brain_ask` |
| T1 | W1b | red | the 8 operational names (room_bind, graph_write, gate_render, gate_answer, chain_run, suggest_next, context_assemble, claim_write) classify as content tools; expected verdicts written into the leg in W0 (no fixture file). The NEST_RANKED_READS half is dropped (test-412-guard-nest covers it, r3 m8) |
| H1 | W1c | red | shim payload with an email: exit 0, exactly 1 new disclosure line (site hook, `proceeded`), 1 queue row, no stderr |
| H1s | W1c | red | the same with the switch true: exit 0, exactly 1 line with `proceeded` (log_only) |
| H2 | W1c | green (guard) | `__brain_write`: exit 2, stderr equals the fixed write text; the hook spawns no child process (r6) |
| H3 | W1c | red | the hook source has no `--inner`, `runParent` or `hook-deadline` reference, and lib/hmi/part8-egress-gate.cjs does not exist |
| N1 | W1d | red | normalize `{raw}` "Reverse Salient" and "Blended Finance" with no room: verdict allow. With a bound fixture room whose lexicon holds the name: the call is sent and at most 1 disclosure line is written; any verdict passes |
| N2 | W1d | green (guard) | an email, "Dr. Jane Smith, PhD" and a lexicon term give verdict block; "Nested Hierarchies" keeps the typed allow |
| R1 | W2c | red | default env (no MOS_366_LIVE) with the replay seam MOS_366_THEO_REPLAY: the basket op makes exactly 1 normalize call per new room word, at most 5, writes 1 audit row per lookup with `part8_verdict`, mints no gate, writes no disclosure line from canon-release.cjs, returns `lookups` and no `release_offers` |
| R1d | W2c | red | a transport that never answers: the basket returns within 8000 ms plus 1000 ms slack; the first term is `failed`, the rest `skipped`; a later basket call tries the failed term again |
| R1b | W2c | red | a second basket call for the same run makes 0 normalize calls |
| R1c | W2c | red | room egress policy with the `theo` line off: 0 calls, `lookups` say `egress_line_off` |
| R2 | W2c | green | a hit writes a PROPOSED row; it is not in readTranslations; confirmTranslation without approval returns approval_required; with approval it ratifies |
| R2b | W2c | red | the basket reply's confirm next_step text tells the host to ask the navigator before canon-confirm |
| R3 | W2c | red | `research-planner.cjs canon-release` is an unknown verb; the `basket` verb runs the lookup |
| S1 | W3 | red | the recorded Theo brain_search reply (tests/fixtures/413/brain-search-reply.json, human action in W0: the orchestrator records it live with a method-name query, no room text) through the real shim handler gives at least 1 pick; `{text}` and `egress_disclosure` variants (labelled synthesized) too |
| S2 | W2d | red | `smartSearch === search` |
| F1 | W3 | red | shim brain_ask denied: no second brain_ask call |
| F2a, F2b, F2d, F2e | W3 | red | words on: search query is the excerpt; words off: the handle, only from HANDLE_QUERIES; empty excerpt: the handle; ask fails and search answers with words on: the panel says the excerpt went (paste cut dropped, r3 m8) |
| W1 to W4 | W3 | red | rough name reaches the closure once with `{question, method_view}`; a name outside HANDLE_SHAPE makes no call; `guidanceFromReply` on replies (tests/fixtures/413/method-context-replies.json: built in W0 from lib/core/theo-method-context.cjs, labelled "derived from code") shows the say lines or the one failed string; CALL_LITERAL and the `isHandleShape(` rule in test-369.26-part8. (W5 deleted, r6 ZO-3) |
| G2, G3 | W4 | red | below |

G2 (retired names in live files) must print exactly `./lib/core/doctor/class-m-brain-smoke.cjs`:

```
grep -rlIE 'pws-brain-mcp|PWS_[Bb]rain|pinecone-brain|neo4j-brain|[A-Za-z0-9_-]+__brain_\[' . --exclude-dir=node_modules --exclude-dir=.planning --exclude-dir=.git --exclude-dir=.claude --exclude-dir=r-and-d --exclude-dir=tests --exclude-dir=docs --exclude-dir=dist --exclude=CHANGELOG.md --exclude=run-feynman-tests.cjs --exclude=brain-server-resolution.test.cjs
grep -rlIE 'pws-brain-mcp|PWS_[Bb]rain|pinecone-brain|neo4j-brain' dist
```

The second line (dist without the .claude exclusion, r3 M6) must print nothing. Today it prints 4 files: dist/zed/.agents/skills/{brain-connector,doctor}/SKILL.md and dist/generic-claude-dir/.claude/skills/{brain-connector,doctor}/SKILL.md (C9 regenerates them). Today the first line prints 22 files: CLAUDE.md, hooks/hooks.json, scripts/seed-brain-commands.cjs, scripts/part8-real-calls-extract.cjs, data/capability-ledger.json, data/theo-tool-classes.json, tools/401/measure.cjs, agents/{investor,brain-query,grading,research}.md, lib/core/enrichment-queue.cjs, lib/core/brain-response-sanitize.cjs, lib/core/brain-client.cjs, lib/core/doctor/class-m-brain-smoke.cjs (kept), lib/mcp/brain-composition-census.cjs, references/brain/{query-patterns.md,causal-enrichment.cypher,schema.md}, skills/{brain-connector,doctor}/SKILL.md, commands/doctor.md. docs/ is excluded as history; C9 edits the live doc lines by hand.

G3 (no plugin file calls the owner's servers; mentions, the register.tsx display regex and the advisory THEO-04 script scripts/check-theo-mcp-exposure.cjs are not calls) must print nothing:

```
grep -rnE "(tool: *'|callTool\(\s*'|mcp\.call\([^,]*, *')mcp__(theo|theo-context|claude_ai_Theo)|mcp\.call\(\s*'(theo|theo-context)'" ui lib scripts agents skills commands --exclude-dir=node_modules --exclude-dir=tests
```

Today it prints ui/mos-face/hooks/advice.ts:298 and lib/mos-face/dist/advice.js:236; the RAW brain_ask goes through a variable, so F1 covers it.

G4 (direct connections to the Brain outside brain-client, r6 DES-9) must print exactly the 2 accepted dev tools `scripts/build-brain-census.cjs` and `scripts/probe-brain-contract.cjs`:

```
grep -rlE 'BRAIN_URL|theo-mcp\.onrender\.com' lib scripts ui bin --include=*.cjs --include=*.ts --include=*.tsx --exclude-dir=node_modules --exclude-dir=tests | xargs grep -lE 'StreamableHTTPClientTransport|new Client\(' | grep -v 'lib/core/brain-client.cjs'
```

W0 records today's output; any other file found in W0 is added to the exception list with a reason or becomes NEEDS_HUMAN.

Gate commands (r3 m11): `node tests/test-239-verify-release-section-18.cjs`, `node scripts/check-brain-tool-liveness.cjs` (verify-release gate 19), `node tests/test-402-hook-stdout-shape.cjs` and `node tests/test-389-hook-unwire.cjs` in W1a; `node tests/test-386-web-credential-hook.cjs` in W1c; `node tests/test-234-tool-description-floor.cjs` and `node tests/test-270-tool-schema-budget.cjs` in W2c; W3: `node tests/test-380-engine-tests.cjs` (the capped wrapper; a raw `claude plugin test ui/mos-face` times out, tests/test-380-gate-wiring.cjs:236-247) and `claude plugin test ui/mindrian-workspace-mod` (ui/mindrian-workspace-mod/README.md:26); the full `bash scripts/verify-release` once in W5.

## 5. Folders

Done (OR-413-10). No 413 work.

## 6. Sequencing after 412

Revised 412-07, 08, 11, 14 (commit ef3d18631) add no refusal and route every would-be refusal through `_part8Disposition`. None names the release arm, the class table, the normalize row, search or smartSearch. 412-07 G1b and G1c run the hook on `mcp__theo__find_bottlenecks` (412-07-PLAN.md:98-99); both are re-pinned in W1a and W1c. 413 waits for 412-20 (OR-413-4) and reads 412-18's data/framework-names.json through method_view (lib/brain/method-context-reader.cjs:74-94).

Plans and commits. A revert group is a run of consecutive commits; the 413 SUMMARY records the first and last SHA of each group (r6 ZO-8, no tags).

| Plan | Commits (each with its re-pins) | Gate at the end |
|---|---|---|
| W0 | 1: refresh every span (stop on failure); record S1 live (the one human action); build method-context-replies.json from code; finish 413-REPIN-LEDGER.md; record G2, G3 and G4; create tests/run-all-413.sh and tests/test-413-one-route.cjs with the legs in their W0 state. Ends in a ledger review checkpoint | `node tests/test-413-one-route.cjs --expect-w0` |
| W1 | W1a C1 matcher and sanitizer; W1b C3 class table; W1c C1b thin hook and C1c disposition line; W1d C2 normalize | after each: `--wave <id>`, `--pending <next>`, test-261215-q02, run-all-196; after W1d: test-412-guard-words, test-412-guard-nest, test-412-guard-reserved-order, test-412-guard-schemas, run-all-3692, run-all-239, test-401-keep-list, the W1a gate commands |
| W2 | W2c C12; W2d C4; W2e C5 | `--wave W2c`, `--wave W2d`, `--wave W2e`, run-all-366, run-all-411, run-all-3692, lib/memory trifecta and rs-substrate tests, test-247-contract-client, test-401-keep-list, the W2c gate commands, check-shape-declaration |
| W3 | W3a C6 and the lib/mos-face/dist rebuild; W3b C7 | `--wave W3a`, `--wave W3b`, `node tests/test-380-engine-tests.cjs`, `claude plugin test ui/mindrian-workspace-mod`, `node scripts/build-mos-face.cjs --check`, run-all-369.26, run-all-380 |
| W4 | W4a C8; W4b C9 with the dist regeneration | `--wave W4` (G2, G3, G4), test-391 (retargeted: its retired-name list becomes the G2 pattern), test-401-keep-list, `node scripts/build-connector-registry.cjs --check`, check-shape-declaration |
| W5 | register tests/run-all-413.sh in scripts/release-lib/suite-gate.sh (after 412-16); CHANGELOG line through scripts/release.sh at the next cut | `node tests/test-413-one-route.cjs --strict`, `bash tests/run-all-413.sh`, `bash scripts/verify-release` |

### 6.1 Overlap with open phases (checked 2026-12-16 from files_modified)

Method: the files_modified lists of 412-01..20, 414-01..08 and 415-01..18 were compared with every file that Sections 2 and 4 name.

| Shared file | Other plan | Other plan's edit | 413 edit | Order rule |
|---|---|---|---|---|
| hooks/hooks.json | 414-07 | replaces the 7 PostToolUse write entries, changes the write-scope command; touches no Part 8 or sanitizer entry (414-07-PLAN.md Task 1) | W1a: the matcher of the Part 8 PreToolUse entry and of the sanitizer PostToolUse entry | disjoint entries; no hard order (r6 ZO-9). 413 finds entries by `command` text, never by line number. The phase that lands second re-runs the ledger grep on the shared files |
| tests/test-261029-qef-hook-timeouts.cjs | 414-07 | re-pins hook timeouts and the write-scope command | W1a: names of the Part 8 hook entry | the phase that lands second re-pins on top of the other |
| tests/fixtures/369/hook-cold-start-baseline.json | 414-07 | rewritten for the new write entries | W1a/W1c: Part 8 hook row | the phase that lands second regenerates only its own rows |
| tests/test-402-hook-stdout-shape.cjs, tests/test-389-hook-unwire.cjs | 414-07 | re-pinned | none planned; W1a runs both as a check because the hooks.json matcher changes | run in the W1a gate |
| lib/core/part8-room-lexicon.cjs | 415-12, 415-16 | lexicon changes | none; the thin hook requires it (C1b list) | no order rule; W1c runs the hook legs on the HEAD that holds 415 |
| agents/*.md, skills/*/SKILL.md (dist sources) | 415-11 | edits agents/larry-extended.md, agents/framework-runner.md, skills/larry-extended, skills/context-engine | W4a edits agents/brain-query, investor, research, grading and skills/brain-connector, skills/doctor (disjoint files) | W4b regenerates dist/zed and dist/generic-claude-dir after 415-11 lands, so the dist trees hold both edits |
| lib/core/doctor/class-m-brain-smoke.cjs | 412-10 (done) | doctor live module | KEEP (RETIRED_BRAIN_HOSTS); G2 expects it | none |
| lib/core/brain-client.cjs, lib/core/part8-egress-guard.cjs | 412-01..17 (done, SUMMARY present) | guard and job-key work | C2, C3, C4, C12 guard arm | W0 refreshes every span at the start HEAD (Section 4) |
| data/framework-names.json | 412-18 (committed on work/412-close, not on main) | refreshed name list | read only (method_view through method-context-reader.cjs) | W0 start gate requires the merge |
| lib/mcp/brain-composition-census.cjs | 412-15 (done) | census | C8 comment lines | W0 span refresh |
| commands/research.md | 412-03 (done) | job-key text | C12 adds 1 basket line | W0 span refresh |
| data/arbitration-rule-catalogue.json | 414-07 | line 48 mechanism text | C8: the Part 8 hook row (rung and floor text, about line 35-40) | disjoint rows; the phase that lands second re-runs tests/test-346-catalogue-schema.cjs |
| scripts/release-lib/suite-gate.sh | 412-16 (done) | suite gate | W5 registers tests/run-all-413.sh | none |
| README.md, docs/MINDRIAN-CANON.md, docs/CANON-PHASE-MAP.md | 412-20 (owner-held) | activation text | none (C9 does not edit docs/ or the root README) | none |

Files in the 414 hook diet that 413 does not touch: scripts/on-stop, scripts/ambient-stop.cjs, scripts/check-card-fire.cjs, lib/mcp/stop-gate-handler.cjs, lib/mcp/hook-adapter-audit.cjs, data/hooks-markers.json, the dispatchers of 414-03..06. 414-08 excludes scripts/part8-egress-guard-hook.cjs and lib/core/part8-*.cjs from its no-fail-closed scan, so the C1b rewrite does not change a 414 leg.

W0 start gate (all must hold, checked by commands in 413-01):
1. `.planning/phases/412-*/412-20-SUMMARY.md` exists (OR-413-4).
2. `git merge-base --is-ancestor work/412-close main` is true, or the branch no longer exists and 412-18-SUMMARY.md is on main.
3. (r6 ZO-9) No wait on 414. Instead, W0 records whether 414-07-SUMMARY.md exists; if not, 413-02 (W1a) and 413-10 (W4) re-run the ledger grep on the 4 shared files (hooks.json, test-261029-qef-hook-timeouts, hook-cold-start-baseline.json, arbitration-rule-catalogue.json) just before their commit.
Commands (`.planning/` is gitignored, so these are file checks in the main tree, not git facts; r6 IR-5):
```
ls .planning/phases/412-*/412-20-SUMMARY.md
git merge-base --is-ancestor work/412-close main || { ! git rev-parse -q --verify work/412-close && ls .planning/phases/412-*/412-18-SUMMARY.md; }
```
A failed check returns `NEEDS_HUMAN` and changes nothing.

## 7. Lightness (OR-413-5)

Source lines (not tests):

| Item | Removed | Added | Basis |
|---|---|---|---|
| C1 sanitizer | about 125 | about 3 | spans |
| C1b hook | about 530 | about 15 | GUESS (749 to about 220, one process) |
| C1b lib/hmi/part8-egress-gate.cjs | 149 | 0 | measured |
| C1c decide() log_only | about 3 | about 8 | |
| C2 | 0 | 1 | |
| C3 | 77 + 90 (json) | 0 | spans, measured |
| C4 | about 30 | 1 | spans |
| C5 | about 3 | about 3 | |
| C6 | about 40 | about 20 | GUESS |
| C7 | 452 (asset) + about 80 | about 25 | asset measured |
| C8, C9 | about 20 | about 10 | |
| C12 canon-release.cjs | about 190 (card, gate, minted, envelope, answerRelease, basketItemsFor, intent, MOS_366_LIVE refusal) | about 35 (lookupTerms, cap, budget, once-per-word) | spans |
| C12 callers, CLI verb, guard arm 3c | about 160 | about 15 | spans |
| Total source | about 1,950 | about 135 | GUESS for the hook |

Tests: test-366-guard-navigator-release deleted (202 lines, measured); card and gate legs of 3 release suites and test-401 L1 out (GUESS about 300); about 320 in (tests/test-413-one-route.cjs, tests/run-all-413.sh, mod legs). Net test lines about minus 180 (GUESS).

Files: removed 5 (data/theo-tool-classes.json, ui/mindrian-workspace-mod/assets/framework-names.json, tests/test-366-guard-navigator-release.cjs, lib/hmi/part8-egress-gate.cjs, tests/part8-egress-e2e-smoke.test.cjs). Added 4 (tests/run-all-413.sh, tests/test-413-one-route.cjs, tests/fixtures/413/brain-search-reply.json, tests/fixtures/413/method-context-replies.json). Net minus 1 file. 413-REPIN-LEDGER.md is a planning file.

## 8. Rollback

Revert groups (runs of consecutive commits; first and last SHA in the SUMMARY): G-a = W1a + W1b + W1c (C1, C3, C1b, C1c with their re-pins); G-b = W1d (C2); G-c = W2c (C12 with its guard edits and runner rows); G-d = W2d (C4); G-e = W2e (C5); G-f = W3a (C6 and dist); G-g = W3b (C7); G-h = W4a + W4b (C8, C9). Gone after 413 in both switch states: `operational_tool`, `auth_tool`, `navigator_released`, the hook's refusals other than brain_write on the plugin route, the release card and its gates, the workspace mod canon gate. `RUNTIME_BLOCKS = true` restores refusals in callTool only; the hook still logs (log_only) and the lookup still writes its audit row.

## 9. Three-surface effect

CLI and local Desktop Code tab: all changes apply; `scripts/research-planner.cjs basket` now runs the name lookup and lists proposed translations; the `canon-release` verb is gone. Cloud Code tab: no room, no visible change. Desktop chat: no hooks and no mods; a bridged research_run basket runs the lookup and returns `lookups` instead of release offers; the claude.ai Theo connectors were never guarded there.

## 10. Alternatives rejected (r6 DES-10)

| Option | Why not |
|---|---|
| Delete the Part 8 hook | OR-413-7 keeps it as the entry 45 record |
| Keep the hook's parent and `--inner` child for a deadline | Phase 414 excludes this file; the host timeout (5 s, fail-open) already bounds it; the child costs 1 process per shim call |
| C7 calls normalize_framework_name or framework_techniques (1 wire call) instead of brain_ask with method_view | brain_ask with method_view returns the `say` lines the mod shows, written once in theo-method-context.cjs; normalize returns only a name, so the mod would need its own copy text. The mod is dev-only, so the extra wire calls are accepted |
| Run the room-word lookup after the basket reply or in the background | The basket then lists no proposed translation for confirm in the same reply; a background job needs a scheduler the MCP host does not have. The 8 s budget bounds the inline cost |
| Keep the release card and add an "auto-yes" | OR-413-9 drops the card; an auto-yes keeps the gate machinery (OR-413-5) |
| A new disclosure site and verdict for allowed lookups | The audit row already logs each lookup (r6 ZO-1) |

## 11. Owner questions

None open. OR-413-7..10 answered every earlier question; r4 follows OR-413-9 as written.
