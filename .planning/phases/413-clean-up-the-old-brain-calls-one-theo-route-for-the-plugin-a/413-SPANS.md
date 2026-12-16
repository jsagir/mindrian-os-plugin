BASE_413=d7cea321f38927bd54ce526212ae1e01bbebcfc1
414-07 landed: no

# Phase 413 span refresh at BASE_413

Date: 2026-12-17. Start gate (DESIGN 6.1): check 1 PASS (412-20-SUMMARY.md exists); check 2 PASS (`git merge-base --is-ancestor work/412-close main` exit 0; work/412-close = d7cea321f). 414-07-SUMMARY.md is absent (414 lane runs in worktree MindrianOS-Plugin-414), so 413-02 and 413-10 re-run the ledger grep on the 4 shared files before their commits.

Method: each anchor is a fixed string searched with a line scan at BASE_413 (script kept out of the repo). "Line at BASE_413" lists every hit line (first 6). Four design anchors were reworded because the design string was a paraphrase, not file text; the reworded anchor names the same item:
- C1 brain-client comment ":516-519" is now the `shim-backed call` comment at the `_cutPasteForTheo` block (412 moved it).
- C3 exports are `name: name` pairs, not shorthand.
- C4 rs-brain-substrate Pinecone branch has no `RESOURCE_EXHAUSTED` text; the anchor is `pinecone_quota_exhausted`.
- C6 register.tsx is ui/mos-face/hooks/register.tsx. C7 gate-probe anchor is the `framework_techniques` probe call (:243, :253-259). C8 brain-connector and seed-brain-commands hold `neo4j-brain`, not `pws-brain-mcp`.

## hooks.json matchers (found by command text)

| Entry | Line | Matcher at BASE_413 |
|---|---|---|
| PreToolUse, command runs part8-egress-guard-hook.cjs | 208 | the BRAIN_SHAPED_TOOL_MATCHER string (mindrian-brain, pws-brain-mcp, theo, theo-context, claude_ai_Theo, claude_ai_PWS_Brain, `*__brain_*`) |
| PostToolUse, command runs brain-response-sanitize-hook.cjs | 340 | the same BRAIN_SHAPED_TOOL_MATCHER string |

Target after W1a: `mcp__(?:plugin_[a-z0-9_-]+_)?mindrian-brain__.*` (BRAIN_TOOL_MATCHER, brain-response-sanitize.cjs:70).

## Anchors

| Change | File | Anchor | Line in design | Line at BASE_413 | Found |
|---|---|---|---|---|---|
| C1 | hooks/hooks.json | `part8-egress-guard-hook.cjs` | 208 | 212 | yes |
| C1 | hooks/hooks.json | `brain-response-sanitize-hook.cjs` | 340 | 344 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `const BRAIN_SHAPED_TOOL_MATCHER` | 151 | 151 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `const SHIM_BACKED_BRAIN_TOOL_MATCHER` | 263 | 263 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `function isBrainShapedTool(` | 91-160 | 299 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `function isShimBackedBrainTool(` | 228-301 | 283 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `  isBrainShapedTool,` | 477 | 477 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `  isShimBackedBrainTool,` | 478 | 478 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `  BRAIN_SHAPED_TOOL_MATCHER,` | 480 | 480 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `  SHIM_BACKED_BRAIN_TOOL_MATCHER,` | 481 | 481 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `function buildEnvelope(` | 455 (sanitizeBrainResponse use site) | 454 | yes |
| C1 | lib/core/brain-response-sanitize.cjs | `isBrainShapedTool(toolName)` | 455 | 288, 299, 455 | yes |
| C1 | scripts/brain-response-sanitize-hook.cjs | `isBrainShapedTool` | n/a | 86 | yes |
| C1 | scripts/part8-egress-guard-hook.cjs | `isBrainShapedTool(` | 451, 685 | 60, 451, 685 | yes |
| C1 | scripts/part8-egress-guard-hook.cjs | `isShimBackedBrainTool(` | 313, 608 | 47, 192, 313, 608 | yes |
| C1 | scripts/check-tool-grants.cjs | `BRAIN_SHAPED_TOOL_MATCHER` | 52 | 52, 53 | yes |
| C1 | lib/core/part8-egress-guard.cjs | `BRAIN_SHAPED_TOOL_MATCHER` | 1350, 2969-2974 | 1354 | yes |
| C1 | lib/core/brain-client.cjs | `shim-backed call` | 516-519 (moved; comment) | 2178 | yes |
| C2 | lib/core/part8-egress-guard.cjs | `normalize_framework_name:` | 1066 | 1070 | yes |
| C2 | lib/core/part8-egress-guard.cjs | `genericFallback` | 1398-1403, 3169-3172 | 1106, 1112, 1116, 1120, 1128, 1132 (+5) | yes |
| C3 | data/theo-tool-classes.json | `"` | file | 2, 3, 4, 5, 6, 7 (+80) | yes |
| C3 | lib/core/part8-egress-guard.cjs | `TOOL_CLASS_TABLE_PATH` | 1351-1378 | 1380, 1381, 1413, 1427 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `DEFAULT_TOOL_CLASS_TABLE_PATH` | 1376 | 1380, 1381, 1427 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `function _loadToolClassTable` | 1406-1442 | 1410 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `function _resetToolClassTableForTest` | 1406-1442 | 1426 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `function _theoToolClass` | 1406-1442 | 1438 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `operational_tool` | 2975-2983 | 1364, 3223 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `auth_tool` | 2975-2983 | 1366, 3226 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `  _theoToolClass: _theoToolClass,` | 3350 | 3610 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `  _resetToolClassTableForTest: _resetToolClassTableForTest,` | 3352 | 3608 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `  TOOL_CLASSES: TOOL_CLASSES,` | 3357 | 3617 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `CONTENT_STRING_CAP` | 1379 (keep) | 1383, 1453, 1469, 1470, 3618 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `KNOWN_SHAPE_TOOLS` | keep | 1389, 1399 | yes |
| C3 | lib/core/part8-egress-guard.cjs | `function _hasTypedArm` | keep | 1398 | yes |
| C4 | lib/core/brain-client.cjs | `async function search(` | 1522 | 2218 | yes |
| C4 | lib/core/brain-client.cjs | `result.text.includes('RESOURCE_EXHAUSTED')` | 1534-1541 | 2231 | yes |
| C4 | lib/core/brain-client.cjs | `async function smartSearch(` | 1549 | 2245 | yes |
| C4 | lib/core/brain-client.cjs | `function normalizeFrameworkName` | 3209 | 3970 | yes |
| C4 | lib/core/brain-client.cjs | `Pinecone` | 15, 1508-1510, 1535-1537, 2433, 2627, 3055 | 1428, 1438, 2215, 2230, 2234, 2243 (+5) | yes |
| C4 | lib/core/brain-client.cjs | `async function callTool(` | 452 | 1065 | yes |
| C4 | lib/core/rs-brain-substrate.cjs | `pinecone_quota_exhausted` | 254-255, 268-271 | 254, 269 | yes |
| C4 | lib/core/rs-brain-substrate.cjs | `function pullFromBrain` | header (keep) | 262 | yes |
| C4 | lib/memory/test-rs-brain-substrate-shape.cjs | `Test 8` | 327-344 | 327 | yes |
| C4 | lib/memory/security-trifecta.test.cjs | `7 sites` | 278-289 | 278 | yes |
| C5 | scripts/mindrian-brain-mcp-client.cjs | `generic methodology language` | 414-416 | 416 | yes |
| C5 | scripts/mindrian-brain-mcp-client.cjs | `  'brain_search',` | 414 | 412 | yes |
| C6 | ui/mos-face/hooks/advice.ts | `const RAW` | 312 | 312 | yes |
| C6 | ui/mos-face/hooks/advice.ts | `const TOOLS` | 314 | 314 | yes |
| C6 | ui/mos-face/hooks/advice.ts | `carries` | 383-399 | 14, 20, 218, 387, 388, 396 (+1) | yes |
| C6 | ui/mos-face/hooks/advice.ts | `HANDLE_QUERIES` | 296 | 22, 54, 127, 296 | yes |
| C6 | ui/mos-face/hooks/advice.ts | `function sanitizeNoted` | 191-236 | 191 | yes |
| C6 | ui/mos-face/hooks/advice.ts | `wordsTexts` | 328-345 | 328 | yes |
| C6 | ui/mos-face/hooks/advice.ts | `mcp__theo` | 298 | 298, 312 | yes |
| C6 | ui/mos-face/hooks/proposals.ts | `shimOnlyExcerpt` | 9-12, 24-32 | 8, 25, 30 | yes |
| C6 | ui/mos-face/hooks/proposals.ts | `envSwitch` | keep | 15, 26, 31 | yes |
| C6 | ui/mos-face/hooks/sent.ts | `deliveryOf` | 89 | 89 | yes |
| C6 | ui/mos-face/hooks/register.tsx | `THEO_TOOL` | 147 (keep) | 147, 1113 | yes |
| C6 | ui/mos-face/README.md | `Part 8` | 99 | 49, 189 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/lookup.ts | `HANDLE_SHAPE` | 14 | 14, 33, 41 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/lookup.ts | `parseCanon` | 19-48 | 21, 39, 47 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/lookup.ts | `function inCanon` | 19-48 | 40 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/lookup.ts | `isCanonicalHandle` | 19-48 | 46 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/lookup.ts | `textFromReply` | 83 | 54, 83 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/help-model.ts | `planFor` | 121 | 68, 121 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/help-model.ts | `canon` | 51-59, 125, 138-150 | 6, 11, 14, 51, 55, 59 (+12) | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/types.ts | `canon` | 34, 68-69 | 34, 68 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/bodies/think.tsx | `canon` | 20, 85-87 | 85, 86 | yes |
| C7 | ui/mindrian-workspace-mod/src/pane/think/help-actions.tsx | `canon` | 50 | 7, 50 | yes |
| C7 | ui/mindrian-workspace-mod/src/registrars/pane.tsx | `framework_techniques` | 148-166 | 160 | yes |
| C7 | ui/mindrian-workspace-mod/assets/framework-names.json | `"` | file | 2, 3, 4, 5, 6, 7 (+441) | yes |
| C7 | ui/mindrian-workspace-mod/scripts/sync-assets.cjs | `framework-names` | 26 | 26 | yes |
| C7 | ui/mindrian-workspace-mod/scripts/gate-probe.cjs | `framework_techniques` | 243, 253-259 | 16, 221, 243, 253, 258, 259 | yes |
| C7 | ui/mindrian-workspace-mod/README.md | `Part 8` | 99 | 99, 146 | yes |
| C7 | lib/core/theo-method-context.cjs | `say` | 89-90, 365-366 | 10, 16, 17, 19, 32, 33 (+32) | yes |
| C7 | tests/test-369.26-part8.cjs | `isCanonicalHandle` | 113 and others | 19, 149, 153, 263, 345, 348 (+3) | yes |
| C8 | data/capability-ledger.json | `pws-brain-mcp` | 276 | 276 | yes |
| C8 | lib/mcp/brain-composition-census.cjs | `pws-brain-mcp` | 50, 61, 63 | 50, 61, 63 | yes |
| C8 | lib/core/enrichment-queue.cjs | `pws-brain-mcp` | 492 | 492 | yes |
| C8 | scripts/part8-real-calls-extract.cjs | `EXTRA_MATCHERS` | 14, 51-52 | 51, 71 | yes |
| C8 | scripts/part8-real-calls-extract.cjs | `HOOK_MATCHER_FALLBACK` | 51-52 | 52, 61 | yes |
| C8 | tools/401/measure.cjs | `pws-brain-mcp` | 9 | 9 | yes |
| C8 | agents/brain-query.md | `pinecone-brain` | 10, 34, 62 | 10, 34, 62 | yes |
| C8 | agents/investor.md | `pinecone-brain` | 10, 35 | 10, 35 | yes |
| C8 | agents/research.md | `pinecone-brain` | 17, 39, 68 | 17, 39, 68 | yes |
| C8 | agents/grading.md | `brain` | 35 | 8, 9, 16, 35, 52, 57 (+3) | yes |
| C8 | skills/brain-connector/SKILL.md | `neo4j-brain` | 33, 198 | 33, 198 | yes |
| C8 | scripts/seed-brain-commands.cjs | `neo4j-brain` | 310 | 310 | yes |
| C8 | references/brain/causal-enrichment.cypher | `brain` | 3, 13, 148 | 3, 13, 148 | yes |
| C8 | references/brain/query-patterns.md | `brain` | 13, 241 | 9, 12, 13, 28, 32, 65 (+19) | yes |
| C8 | references/brain/schema.md | `brain` | 68, 77 | 7, 9, 10, 11, 12, 13 (+2) | yes |
| C8 | data/arbitration-rule-catalogue.json | `part8` | 35-40 | 33, 35 | yes |
| C8 | lib/core/doctor/class-m-brain-smoke.cjs | `RETIRED_BRAIN_HOSTS` | 133 (keep) | 129, 133, 767 | yes |
| C9 | CLAUDE.md | `pws-brain-mcp tool` | Technology Stack row | 117 | yes |
| C9 | commands/doctor.md | `pws-brain-mcp` | 1 line | 86 | yes |
| C9 | skills/doctor/SKILL.md | `pws-brain-mcp` | 1 line | 84 | yes |
| C9 | scripts/build-dist-bundles.cjs | `dist` | 12, 75 | 6, 12, 15, 18, 24, 46 (+31) | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function releaseCard` | 213-243 | 213 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function pruneMinted` | 246-249 | 246 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function mintReleaseGate` | 256-294 | 256 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `_minted` | 73 | 73, 248, 271, 396, 397, 398 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `DUMMY_GATE` | 67 | 67, 145 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function answerRelease` | 486-494 | 486 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function releaseTerm` | 396-419 | 393 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function buildEnvelope` | 337-354 | 337 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function currentIntent` | 131-138 | 131 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function termOfferable` | 145-146 | 141 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `MOS_366_LIVE` | 576-577 | 553, 576, 577 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function transportFromEnv` | 557-578 | 557 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function basketItemsFor` | 587-596 | 587 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function offerItemsFor` | keep | 162 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function confirmTranslation` | 540-547 | 540 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function confirmItemsFor` | keep | 512 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `function releaseCounts` | keep | 496 | yes |
| C12 | lib/core/research-planner/canon-release.cjs | `Nothing leaves without a yes` | header | 25 | yes |
| C12 | lib/core/research-planner/filing.cjs | `basketWithCanon` | 277-288 | 277, 280, 1002 | yes |
| C12 | lib/core/research-planner/filing.cjs | `basketItemsFor` | 284 | 284 | yes |
| C12 | lib/core/research-planner/planner.cjs | `canon` | 1175-1186 | 1176 | yes |
| C12 | lib/mcp/tools/research.cjs | `async function opBasket` | 442-513 | 442 | yes |
| C12 | lib/mcp/tools/research.cjs | `release_offers` | 442-513 | 508 | yes |
| C12 | lib/mcp/tools/research.cjs | `DESCRIPTION` | 755 | 755, 762 | yes |
| C12 | scripts/research-planner.cjs | `canon-release` | 49-54, 143, 545 | 49, 143, 334, 336, 340, 341 (+1) | yes |
| C12 | scripts/research-planner.cjs | `canonDoor` | 338-354 | 339, 547 | yes |
| C12 | scripts/research-planner.cjs | `canon-confirm` | 144, 345 (keep) | 50, 144, 546 | yes |
| C12 | lib/core/part8-egress-guard.cjs | `function _proveNavigatorRelease` | 1812-1864 | 1848 | yes |
| C12 | lib/core/part8-egress-guard.cjs | `RELEASE_` | 1787-1810 | 1791, 1792, 1854, 1863 | yes |
| C12 | lib/core/part8-egress-guard.cjs | `navigator_released` | 3155-3158 | 1868, 3137 | yes |
| C12 | lib/core/canon-translations.cjs | `ratified_at` | 213-219 | 12, 16, 45, 142, 170, 201 (+5) | yes |
| C12 | ui/mindrian-workspace-mod/src/pane/review/verdicts.ts | `release` | 53 | 24, 53 | yes |
| C12 | lib/mcp/room-readiness-gate.cjs | `release` | 11 | 11 | yes |
| C12 | lib/mcp/gate-ledger.cjs | `release` | 58 | 58, 68, 230, 244, 247, 256 (+2) | yes |
| C12 | commands/eureka.md | `basket` | 182 | 25, 182, 185, 210, 365 | yes |
| C12 | commands/find-bottlenecks.md | `basket` | 154 | 154, 157 | yes |
| C12 | commands/research.md | `basket` | 534 | 26, 531, 534, 537, 545 | yes |
| C1c | lib/core/part8-disposition.cjs | `function decide` | 104 | 102 | yes |
| C1c | lib/core/part8-disposition.cjs | `web_hook` | 14-19, 35-36 | 48, 50 | yes |
| C1c | lib/core/part8-disposition.cjs | `reader_hook` | 14-19, 35-36 | 48, 50 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `BRAIN_CLIENT_PATH` | 184 | 184, 370, 565 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `GATE_PATH` | 187 | 187, 633 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `SHIM_BACKED_AMBIGUOUS_ALLOW_CLASSES` | 207 | 207, 618, 622 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function block(` | 238-259 | 238 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `SPLIT_ROUTE_PATH` | 277 | 277, 281, 329 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function splitRouteMessage` | 279-285 | 279 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function pasteResendMessage` | 293-297 | 293 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `PLUGIN_ROOT` | 308 | 308, 314, 317 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `SHIM_SCRIPT` | 309 | 309, 321 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function ownPluginShimRoute` | 311-325 | 311 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function carriesEdgeOrBody` | 327-333 | 327 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `armed` | 336 | 336, 461, 729, 733, 735 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function isProvablyEmptyPayload` | 338 | 338 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function guardUnavailable` | 344 | 344 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function brainAvailable` | 365-374 | 365 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `function bestEffortRecord` | 390-404 | 390 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `write_blocked` | 583 | 11, 243, 254, 580, 583 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `runParent` | 662-749 | 670, 725 | yes |
| C1b | scripts/part8-egress-guard-hook.cjs | `hook-deadline` | 662-749 | 151, 662, 687 | yes |
| C1b | lib/hmi/part8-egress-gate.cjs | `module.exports` | file (149 lines) | 143 | yes |
| C1b | tests/run-all-196.sh | `part8-egress-e2e-smoke` | 139 | 140 | yes |

## Readers of deleted names outside the design lists (C12 stop rule)

Grep of every name that 413 deletes over the repo, without tests, docs, .planning and CHANGELOG. Every reader is in a DESIGN list, or is a comment:
- scripts/web-credential-guard-hook.cjs:40, :196, :244 require lib/core/hook-deadline.cjs. 413 does not delete hook-deadline.cjs; only the Part 8 hook stops requiring it. No action.
- lib/hmi/agentshield-drift-gate.cjs:14 names part8-egress-gate.cjs in a comment (DESIGN C1b table). No action.
- ui/mindrian-workspace-mod/src/registrars/pane.tsx:24, :158 read isCanonicalHandle (C7 closure). Joins C7.
- lib/mcp/gate-ledger.cjs:58, lib/mcp/room-readiness-gate.cjs:11, ui/mindrian-workspace-mod/src/pane/review/verdicts.ts:53 (C12 stale cites).
No reader outside lib/, scripts/, tests/ or the C6/C7 mod folders. No NEEDS_HUMAN.

## G2, G3, G4 at BASE_413

G2 line 1 (22 files, equals DESIGN Section 4): CLAUDE.md, agents/brain-query.md, agents/grading.md, agents/investor.md, agents/research.md, commands/doctor.md, data/capability-ledger.json, data/theo-tool-classes.json, hooks/hooks.json, lib/core/brain-client.cjs, lib/core/brain-response-sanitize.cjs, lib/core/doctor/class-m-brain-smoke.cjs, lib/core/enrichment-queue.cjs, lib/mcp/brain-composition-census.cjs, references/brain/causal-enrichment.cypher, references/brain/query-patterns.md, references/brain/schema.md, scripts/part8-real-calls-extract.cjs, scripts/seed-brain-commands.cjs, skills/brain-connector/SKILL.md, skills/doctor/SKILL.md, tools/401/measure.cjs.

G2 line 2 (4 files, equals DESIGN): dist/generic-claude-dir/.claude/skills/{brain-connector,doctor}/SKILL.md, dist/zed/.agents/skills/{brain-connector,doctor}/SKILL.md.

G3 (2 hits, equals DESIGN): ui/mos-face/hooks/advice.ts:298 and lib/mos-face/dist/advice.js:236 (`mcp__theo__search`).

G4: prints 1 file, `ui/mindrian-workspace-mod/scripts/gate-probe.cjs`. It does not print the 2 named dev tools: scripts/build-brain-census.cjs and scripts/probe-brain-contract.cjs use `fetch(BRAIN_URL ...)`, not `new Client(` or StreamableHTTPClientTransport, so the second grep does not select them.
Reason row for gate-probe.cjs: it is a dev probe of the mod; it spawns the local mindrian-os and shim servers over stdio and sets MINDRIAN_BRAIN_URL to `http://127.0.0.1:9` (a dead local port), so it opens no connection to Theo. Accepted exception (dev tool, never shipped to a room path).
Decision for the G4 leg (orchestrator decision under owner ruling 2026-12-16, CTO-decides-technical rule): G4 passes when its output is a subset of the accepted set {scripts/build-brain-census.cjs, scripts/probe-brain-contract.cjs, ui/mindrian-workspace-mod/scripts/gate-probe.cjs}; its W0 state is green, because no change of 413 adds or removes a direct connection and the leg pins that no new one appears.
