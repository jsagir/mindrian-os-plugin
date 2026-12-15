---
phase: 413
kind: egm-review
round: r2
target: 413-DESIGN.md r2
date: 2026-12-15
verdict: NOT READY for /gsd-plan-phase
---

# Phase 413 Goldfish r2: consolidated review

**Target:** `.planning/phases/413-clean-up-the-old-brain-calls-one-theo-route-for-the-plugin-a/413-DESIGN.md` (r2, whole document)

Reading list given to each reviewer: 413-CONTEXT.md (OR-413-1..10 locked), 413-RESEARCH.md, 413-goldfish-r1.md, 413-goldfish-r1-resolution.md, 412-07/08/11/14-PLAN.md, CLAUDE.md, and the repo code the design names. Reviewers were fresh and did not read each other. No reviewer ran a test; every finding comes from reading files.

Notation: D:n = 413-DESIGN.md line n. Code paths are relative to /home/jsagi/dev/MindrianOS-Plugin.

## Reviewer status

| Reviewer | Status |
| --- | --- |
| egm-design | completed |
| egm-codebase-details | completed |
| egm-implementation-readiness | completed |
| egm-zoom-out | completed (with the OR-413-5 ledger charge) |

Reviewers not run: none.

## Counts

| Severity | Count |
| --- | --- |
| Blocker | 2 |
| Major | 11 |
| Minor | 12 |

## Findings

| ID | Severity | Reviewer | Finding | Evidence | Fix |
| --- | --- | --- | --- | --- | --- |
| B1 | Blocker | readiness, codebase, design, zoom-out | C12 does not cover the real basket path, so the canon lookup still does not run by default (fails OR-413-9, OR-413-2). Three gaps: (a) `basketItemsFor` calls `mintReleaseGate`, which C12 deletes; `basketWithCanon` catches the throw and silently drops every canon item, confirms included. (b) `releaseTerm` still refuses `gate_not_minted` when `_minted` is empty, and research-planner.cjs still calls the deleted `answerRelease`. (c) `transportFromEnv` returns `live_not_enabled` unless MOS_366_LIVE=1 or a replay file is set. The basket path is sync; `releaseTerm` is async. | D:62, D:91 (R1); lib/core/research-planner/canon-release.cjs:396-398, :557-578, :587-597; lib/core/research-planner/filing.cjs:280-288; lib/mcp/tools/research.cjs:448-449; scripts/research-planner.cjs:348-353 | Rewrite `basketItemsFor` and `basketWithCanon` (state sync or async and where the await sits before `confirmItemsFor`). Remove the `_minted` check. Delete the MOS_366_LIVE opt-in; keep replay as a test seam only. Name the replacement for the CLI door's `answerRelease` call. Add leg R1b: default env, exactly 1 live callTool. |
| B2 | Blocker | codebase, readiness, design, zoom-out | C1b thin hook is not buildable as written. (a) H1 asserts brain-client is not required by the hook process, but the guard requires it at module load, so H1 fails by design. (b) The `ambiguous` verdict and the pasted-text case have no stated disposition once :590-653 and :529-533 go. (c) "`block()` takes no message" leaves brain_write and guard_unavailable refusals with empty stderr, breaks test-261215-q02 H10 (`/write_blocked/`), and the hook still exits 2 via `decide()` under RUNTIME_BLOCKS, contradicting Section 8 ("refusals in callTool only"). | D:53, D:88 (H1), D:141; lib/core/part8-egress-guard.cjs:48-56; scripts/part8-egress-guard-hook.cjs:244-259, :355, :468, :529-533, :580-584, :622-623; tests/test-261215-q02*:196; 412-07-PLAN.md:17 | Drop the require-cache clause from H1 (assert `brainAvailable` and `_describeLexiconMatch` are gone), or move SHIPPED_JOBS to a small module and call it new scope. One rule: `block` or `ambiguous` goes to `block()` with 1 line and 1 queue row. Keep fixed stderr texts for write_blocked and guard_unavailable; H2 asserts the text. In the hook, exit 2 only on write_blocked; `decide()` writes the disclosure line only. |
| M1 | Major | design, zoom-out | The basket op becomes an unbounded egress on a read path. A miss is never written to canon-translations, so every basket call re-sends every missed room word to Theo, in sequence, and adds audit rows and disclosure lines each time. | D:62; lib/mcp/tools/research.cjs:442-513; canon-release.cjs:172, :184 | Look up once per (room, term): skip terms that already have a `canon-translation` audit row (releaseCounts already reads it). Cap terms per call, add a timeout. Leg: 2 basket calls give 1 wire call. |
| M2 | Major | design | C12 does not state what `releaseTerm` still checks or writes: whether the room's own egress-policy `theo` line still applies, the new `grant_id` (audit-ledger requires a string, today the gate id), and that `proposeRow` now writes canon-translations.md with no human step. | D:21, D:62; canon-release.cjs:364, :404-405, :448, :451-455; lib/core/audit-ledger.cjs:59 | Keep the egress-policy check (room owner's switch, not a Part 8 block). Name the `grant_id` value. State why an unattended proposed (not ratified) row stays inside Part 9. |
| M3 | Major | readiness, zoom-out | Items carried to W0 have no decision rule. `_releaseIntentVocabulary` and `_releasePerspectiveIds` (deleted by C12) feed audit fields intent, section, perspective; "W0 decides by grep" names no grep and no outcome. N1 "logged either way" has no pass condition, so it cannot be written red first. | D:62, D:89 (N1); canon-release.cjs:131-138, :187, :337-354, :356-386 | Decide now: delete `currentIntent`, the perspective filter and the `buildEnvelope` loop (they only served `_proveNavigatorRelease`, recorded locally, never sent :224); write null in the audit row. Give N1 a pass condition (for example: call sent, at most 1 line, any verdict) or move it to a W0 note. |
| M4 | Major | readiness, zoom-out, codebase, design | Re-pin inventory still misses suites that C1/C1b turn red: test-261215-q02 H1-H3, H5, H6 (named as a W1 gate); 412-07 leg G1b in test-412-guard-words (hook on `mcp__theo__find_bottlenecks` expects 1 line); test-386-sprouts-required-outcome (:207, :246, label set at hook :539, :619); about 48 tests that run the hook without any grep symbol (for example test-261118-vbv-hook-telemetry-queue, test-404-part8-walk-arm, test-386-guard-fails-closed, test-245-egress-contentless); 412-04 N3 hook-scope legs. Section 6 says there is no 412 interaction. | D:80-82, D:106, D:111; tests/test-261215-q02*:98-149; 412-07-PLAN.md:98; 412-04-PLAN.md:85, :177; scripts/part8-egress-guard-hook.cjs:451, :459 | Extend the W0 grep with `part8-egress-guard-hook\|PART8_FORCE_BRAIN_AVAILABLE\|operational_tool\|auth_tool\|smartSearch` and grep every 412 test for `mcp__theo__` used in a hook run. Ledger rows for q02 and test-412-guard-words (re-pin hook half to a shim name, cite OR-413-3). W1 gate reads "q02 after re-pin". List T-412-13 as retired by OR-413-3 and OR-413-7 in Section 0 or 8. |
| M5 | Major | codebase | Deleting the release tests breaks runners that W2 gates on. | tests/run-all-3692.sh:147 (`run`, not `run_if`); tests/run-all-411.sh:55, :94-95; tests/run-all-366.sh:115-117 | Name each runner edit in C12. |
| M6 | Major | readiness | Re-pins are not assigned to waves; W1 to W3 gates (run-all-196, -366, -411, -369.26) go red until their pins move. | D:80-82 | Add a wave column to the ledger. Rule: each re-pin lands in the same commit as its change row. |
| M7 | Major | codebase, readiness | C1b leaves dead code and silently changes a telemetry label. Not in the delete list: `carriesEdgeOrBody`, `SPLIT_ROUTE_PATH`, `splitRouteMessage`, `PLUGIN_ROOT`, `SHIM_SCRIPT`, `GATE_PATH`, `BRAIN_CLIENT_PATH`, the sprouts_required path. `isProvablyEmptyPayload` must stay (used by `guardUnavailable`). A shim call sent with the paste cut moves from allow/sent_without_paste to block/pasted_text. | D:53; scripts/part8-egress-guard-hook.cjs:184, :187, :277-285, :308-309, :327-333, :338, :532, :549-553 | List every helper and constant as keep or delete. State the telemetry label change for the entry 45 record. |
| M8 | Major | codebase | C4 span would delete the `pullFromBrain` header and its search call. Test 8 span is also short. | D:56 (C4); lib/core/rs-brain-substrate.cjs:254-271, :327-344 | Delete only the comment :254-255 and the branch :268-271; Test 8 is :327-344. |
| M9 | Major | codebase, design, readiness | G1 and G2 are not exact or runnable. G2 misses live hits not in C8 and not excluded; the `\|` and `\[...\]` escapes are markdown table escapes; G2 does not catch `mcp__theo__search` or `mcp__theo-context__*` and excludes dist, so D:46 ("no plugin file calls them") is untested. Two expected entries are open ("if any", "dated docs"). | D:46, D:95-96; references/brain/causal-enrichment.cypher:3, :13, :148; references/brain/query-patterns.md:13, :241; references/brain/schema.md:68, :77; tools/401/measure.cjs:67; scripts/part8-real-calls-extract.cjs:14; lib/memory/brain-server-resolution.test.cjs; lib/memory/run-feynman-tests.cjs:936-942 | Put G1 and G2 in fenced code blocks. Extend C8 to these files or exclude each by name with a reason. Make the expected-hit list exact. Add G3: `mcp__theo(-context)?__` over ui/, lib/mos-face/dist, agents, skills, commands, excluding the register.tsx display regex. |
| M10 | Major | design, codebase, zoom-out | C7 is under-specified and its cost is misstated. Each lookup sends `question: handle` through `brainClient.ask` (recommend_chain, query, method_claims; up to 4 Theo calls) and then discards the answer. method_context already carries `say` lines for unknown_name, unavailable and no_pin; the design writes its own different strings and maps no_pin to failed. `planFor` today is `planFor(kind, facts, canon, lookup)`, not `planFor(facts, lookup)`. Missed sites: README.md:99 (Part 8 claim "sends exactly `{ framework }`" becomes false), src/pane/types.ts:34, :68-69, lookup.ts:83, help-model.ts:19, tests/think-help.test.tsx:77-98. | D:38, D:59, D:66-69; scripts/mindrian-brain-mcp-client.cjs:320-323; lib/core/brain-client.cjs:2120-2128, :2186-2190, :2504, :2526; lib/core/theo-method-context.cjs:87-89, :354-355; lib/brain/method-context-reader.cjs:149-151; ui/mindrian-workspace-mod/src/pane/think/help-model.ts:19, :121 | Show `say` plus choices for every status; one failed string. Keep `kind` in the `planFor` signature. Add the missed sites. State the per-lookup wire cost in Section 0 item 5 and Section 7, or read the envelope's resolved framework on unknown_name (alias resolution at no extra cost). Add a leg that counts wire calls per lookup. |
| M11 | Major | design | C6(c) can make the face panel's "sent" text false: `deliveryOf` and `excerptOf` are built only from brain_ask attempts, so if ask fails and the chapter search sends the excerpt, the panel says nothing went. | D:58(c), (e); ui/mos-face/hooks/advice.ts:293-309, :383-401; ui/mos-face/hooks/sent.ts:89 | Put the chapter-search attempt in the same delivery classification. Leg F2e: ask fails, search answers with words on, panel says the excerpt went. Add sent.ts to the C6 list. |
| m1 | Minor | readiness, design | C6(c) does not say whether the `HANDLE_QUERIES` closed-set check stays when words are off. The shim's brain_search description ("generic methodology language") now contradicts OR-413-8. | ui/mos-face/hooks/advice.ts:296; scripts/mindrian-brain-mcp-client.cjs:416 | Decide both; pin in F2b. |
| m2 | Minor | readiness | Rollback "one commit per row, revert one row" ignores row dependencies. | D:141 | Name rows reverted together: C1 with C1b and C3; C12 with its guard edits. |
| m3 | Minor | design | Disclosure-line count understated: site `ask_gate` runs before the callTool belt, so one call writes up to 3 lines, not 2. | D:34; lib/core/brain-client.cjs:1439-1465 | Correct the count. |
| m4 | Minor | codebase | C6 citations wrong: advice.ts:336-338 is `wordsTexts` copy; the scrubber is `sanitizeNoted` / `wordsForNoted`. | D:58; ui/mos-face/hooks/advice.ts:191-236, :336-338 | Fix the cites. |
| m5 | Minor | codebase, design | C12 misses stale code and a reuse point: guard exports :3359-3361, step comments :2908-2910 and :3167-3168, research.cjs header :34-38, ui/mindrian-workspace-mod/src/pane/review/verdicts.ts:53 (cites canon-release.cjs:233), lib/mcp/room-readiness-gate.cjs:11 (cites `mintReleaseGate`). `termOfferable` can reuse exported `part8Guard._isSafeShortLabel`. | lib/core/part8-egress-guard.cjs:510, :3362 | Add to C12 comment and export edits; reuse the guard helper. |
| m6 | Minor | codebase | C1 and C3 lists incomplete: sanitizer exports :477-481; predicate span ends :301 not :300; step 0a comment :2969-2974. | lib/core/part8-egress-guard.cjs:477-481, :2969-2974 | Add them. |
| m7 | Minor | codebase | Line drift: `normalizeFrameworkName` is at brain-client.cjs:3077, not :3066. | lib/core/brain-client.cjs:3077 | W0 refresh. |
| m8 | Minor | zoom-out | test-401 L1 is inverted, against the design's own rule that a leg whose only subject is a retired route is deleted; G2 already asserts the absence. | D:82, D:87; tests/test-401-keep-list.cjs:21-39 | Delete L1; keep the KEEP_A and EXPECTED_K recompute. |
| m9 | Minor | zoom-out | Duplicate legs: G1 rewrites what test-391-agent-tools-naming checks; H3 repeats M1 and M2. | D:88, D:95; tests/test-391-agent-tools-naming.cjs | Retarget test-391; drop H3. |
| m10 | Minor | zoom-out | OR-413-5 ledger in Section 7 is incomplete: no test lines, no file counts, and the file count likely rises. repin-ledger.md is a planning record placed under tests/fixtures; t1-payloads.json and t1-before.json are migration-only. | D:Section 7 | Move the re-pin ledger to the phase folder; delete t1 fixtures at the end of 413 or keep them out of the permanent runner; add test lines and file counts to the ledger. |
| m11 | Minor | zoom-out | C1b size: "749 to about 300" needs the 175-line header comment cut; the named spans alone give about 580. | D:53 | Name the header-comment cut or restate the estimate. |
| m12 | Minor | zoom-out | Scope: C4 (Pinecone) is not required by any ruling and touches brain-client.cjs, which 412-05, 08, 11 and 14 also rewrite. T1 could shrink to the 8 operational names plus the NEST_RANKED_READS legs. | D:56, D:90 | Consider deferring C4 to cut merge risk; shrink T1. |

## OR-413-5 ledger (zoom-out, delete before you add)

| Item | Removed | Added | Basis |
| --- | --- | --- | --- |
| C1 sanitizer predicates, matchers, docblocks | about 110 to 140 | about 5 | spans :91-160, :228-300 |
| C1b hook thinning | about 170 (named spans) | about 10 | 450 only with the header cut; GUESS |
| C2 genericFallback | 0 | 1 key | guard :1398 |
| C3 class table + data/theo-tool-classes.json | about 77 + 90 | 0 | measured |
| C4 Pinecone, rs-brain-substrate branch, Test 8 | about 52 | 1 | spans |
| C6 mos-face | about 30 to 40 | about 15 | design says 100, GUESS |
| C7 workspace mod | 452 (asset) + about 80 | about 35 | measured asset |
| C8, C9 names and docs | about 10 net | | replacements |
| C12 canon-release, research.cjs, guard arm 3c | about 220 to 250 | about 25 | spans |
| Tests deleted or rewritten | GUESS 800 to 1,500 | | 6 named suites total 1,866 lines |
| New legs, runner, fixtures | 0 | about 350 | GUESS |

- Net source lines: about 1,300 to 1,450 removed, about 95 added. The design's 1,700 figure rests on the hook GUESS. Net test lines are probably negative but uncounted.
- Net files: removed for certain data/theo-tool-classes.json and assets/framework-names.json, plus 2 to 4 deleted test files (GUESS). Added: tests/run-all-413.sh, tests/fixtures/413/repin-ledger.md, t1-payloads.json, t1-before.json, the S1 fixture, 2 to 5 W3 fixtures, and an unnamed number of tests/test-413-*.cjs. File count probably rises.
- Additions not paid for by a removal: run-all-413.sh (needed, repo convention); S1 and W3 fixtures (needed); genericFallback (needed, 1 key); repin-ledger.md under tests/fixtures (not needed there, m10); t1 fixtures (migration only, m10); legs G1, H3 and rewritten L1 (duplicates, m8, m9); canon-release local vocabulary copies (not needed, M3); hand-written guidanceFromReply strings (not needed, M10).

## r1 fixes: confirmed or reopened

| r1 ID | Result | Reopened by |
| --- | --- | --- |
| B-1 consent card | REOPENED | B1, M1, M2 (card, gate and arm 3c go, but the basket path, `_minted`, MOS_366_LIVE and the CLI door are not handled) |
| B-2 chapter search | CONFIRMED | residuals M11, m1, m4 |
| B-3 test-401-keep-list | CONFIRMED | simpler fix m8 |
| M-1 thin logger | REOPENED | B2, M7 |
| M-2 framework_techniques | CONFIRMED | |
| M-3 new shipped tool | CONFIRMED | |
| M-4 C5 fallout | CONFIRMED | |
| M-5 normalize row | CONFIRMED | guard :1394-1403, :3150, :3169-3172 verified |
| M-6 brain_search shape | CONFIRMED | |
| M-7 reply contract | CONFIRMED | reuse gap in M10 |
| M-8 C7 detail | REOPENED | M10 (planFor signature, missed sites) |
| M-9 T1 | CONFIRMED | NEST_RANKED_READS at guard :829 |
| M-10 re-pin inventory | REOPENED | M4, M5, M6 |
| M-11 CONTENT_STRING_CAP | CONFIRMED | guard :1379, export :3358 |
| M-12 C4 spans | REOPENED | M8 |
| M-13 mos-face files | CONFIRMED | sent.ts residual (M11) |
| M-14 doctor hosts | CONFIRMED | |
| M-15 G1/G2 | REOPENED | M9 |
| M-16 runner, gate, release | CONFIRMED | runner edits for deleted tests in M5 |
| M-17 stale vs OR-413-7..10 | CONFIRMED | |

## Not verified

- No suite was run by any reviewer.
- Whether `$.mcp.call` from a mod fires the PreToolUse hook.
- The full 66-file grep count (55 found in tests/ alone).
- Whether test-354-egress-typed-question B2 and test-395-egress-body P6 pass once smartSearch is an alias of search.
- Line numbers in 412-11, 412-14 and the workspace mod src were spot-checked only.

## Verdict

NOT READY for /gsd-plan-phase. Two Blockers (B1 basket path, B2 thin hook) need design text before a planner can write plans without inventing behaviour.
