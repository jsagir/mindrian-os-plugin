---
phase: 413
kind: egm-review
round: r3
target: 413-DESIGN.md r3
date: 2026-12-15
---

# Goldfish Review Report, Phase 413, round 3

**Target:** `.planning/phases/413-clean-up-the-old-brain-calls-one-theo-route-for-the-plugin-a/413-DESIGN.md` (r3, whole file)

Fresh reviewers, run in parallel, each with the reading list only. No suite was run by any reviewer. Code lines were checked at HEAD 2176badff (the design pins 9b7c2902e). 413-REPIN-LEDGER.md does not exist yet; the design has W0 write it, and the design and readiness reviewers accept that.

## Reviewer Status

| Reviewer | Status |
| --- | --- |
| `egm-design` | completed |
| `egm-codebase-details` | completed |
| `egm-implementation-readiness` | completed |
| `egm-zoom-out` | completed |

## Verdict

NOT READY for /gsd-plan-phase. 1 Blocker (owner ruling conflict), 6 Majors, 18 Minors.

## Required checks

| Check | Reviewer | Result | Evidence |
| --- | --- | --- | --- |
| No default install used the release path | codebase-details | PASS for egress, with a caveat | transportFromEnv returns live_not_enabled unless MOS_366_THEO_REPLAY is readable or MOS_366_LIVE is '1' (canon-release.cjs:557-578); opBasket passes {} when transport is not ok (research.cjs:448-449); CLI door returns early (scripts/research-planner.cjs:350-351); grep for MOS_366, canon-release, canon_term, release_offers: no hit in commands/, skills/, agents/, hooks/, bin/, package.json, .mcp.json, .claude-plugin. Caveat: default installs do compute and show offers (see m18), and the off note reaches the model (design F1, canon-release.cjs:577 to research.cjs:488) |
| Recount: about 2,100 source lines out, about 85 in, files net minus 1 | zoom-out | PASS | Reviewer count about 2,050 to 2,100 out (within about 3 percent); about 85 in not disputed; 5 removed, 4 added. The hook line is about 20 percent high and C1 and C3 are low, so the errors cancel (see m5) |

## Findings

| ID | Severity | Finding | Evidence | Fix | Lens |
| --- | --- | --- | --- | --- | --- |
| B1 | Blocker | C12 deletes the room word name lookup, but locked ruling OR-413-9 says "the lookup proceeds and logs". The basis is orchestrator direction, which is not owner consent. Section 10 calls the owner question non-blocking | 413-CONTEXT.md:36; DESIGN:20, :35, :59, :113, :239-240; r2 resolution line 11 | Record an owner amendment to OR-413-9 in CONTEXT before planning, or keep a minimal cardless lookup (one normalize call per term, logged) | design, codebase-details |
| M1 | Major | 412-07 leg G1c asserts the hook exits 2 with the switch true; C1b ignores the refuse flag, so G1c's hook half goes red. Only G1b has a named W1 row. part8-disposition.cjs header still says the switch governs the hook's block() | 412-07-PLAN.md:17, :99; DESIGN:64, :142, :231; part8-disposition.cjs:14-19 | Add a W1 ledger row for the G1c hook half (re-pin to exit 0 or delete citing OR-413-7); state 413 supersedes the hook clause of the 412-07 must-have; add the disposition header edit to C1b | design, readiness |
| M2 | Major | With RUNTIME_BLOCKS true, decide() returns refuse with disclosure null and writes nothing, so the thin hook logs no line in the rollback state. Calls not stopped by callTool (project scope or other plugin mindrian-brain) go unrecorded, which weakens the entry 45 record OR-413-7 keeps | part8-disposition.cjs:104; DESIGN:64, :153, :231 | Have logOnly() write the line through an exported writer when refuse is true, or state the gap in Section 8; add an H1 variant with the switch true | design, readiness |
| M3 | Major | W1 to W4 cannot be sized before W0: about 75 of 108 files get their decision only in W0. Revert group G-a is "one commit" and a re-pin must land in the same commit as its change, so C1, C1b, C3 and every W1 re-pin become one commit with no writable files_modified list | DESIGN:139, :231 | Make W0 its own plan ending in a ledger review checkpoint before W1 plans are final; define a revert group as a tagged run of consecutive commits | readiness |
| M4 | Major | C4 spans in brain-client.cjs are wrong at HEAD. RESOURCE_EXHAUSTED is at :1534-1541; :1523-1530 is now search()'s own paste cut, gate and callTool('brain_search'), so a literal delete removes live code. smartSearch starts at :1549 and runs past :1565. normalizeFrameworkName is at :3163, not :3077 | brain-client.cjs:1523-1541, :1549, :3163; DESIGN C4; r2 resolution m7 | Cite C4 by function and string anchors; make the W0 line refresh a hard stop before any deletion | codebase-details |
| M5 | Major | test-401 L2 breaks across waves. KEEP_A requires each listed file to exist and contain mcp__mindrian-brain__; it lists test-366-guard-navigator-release.cjs (deleted W2), test-391-agent-tools-naming.cjs (retargeted W4), and the hook and sanitizer (edited W1). The ledger re-pins test-401 only in W1 and no W2 to W4 gate runs it | tests/test-401-keep-list.cjs:12-14, :41-44 | Re-pin KEEP_A in each wave commit that touches a listed file, or add test-401 to the W2 and W4 gates | codebase-details |
| M6 | Major | G2 cannot see dist/generic-claude-dir: --exclude-dir=.claude also skips nested .claude folders, hiding two SKILL.md files that hold retired names today. Without the exclusion the pattern finds 26 live files, not 24. build-dist-bundles writes this tree but C9 names only dist/zed | dist/generic-claude-dir/.claude/skills/doctor/SKILL.md, .../brain-connector/SKILL.md; scripts/build-dist-bundles.cjs:12, :75; DESIGN G2, C9 | Name dist/generic-claude-dir in C9; add a G2 pass over dist/ without the .claude exclusion | codebase-details |
| m1 | Minor | BRAIN_TOOL_MATCHER also matches project scope and other plugins' mindrian-brain servers, wider than OR-413-7 "plugin's own Brain route only"; leg M1 asserts true for mcp__plugin_other_mindrian-brain__brain_ask. The deleted ownPluginShimRoute told them apart | brain-response-sanitize.cjs:70; CONTEXT:34; DESIGN:151; hook :311-325 | Pin the matcher to plugin_mos_ plus project scope, or record an accepted deviation | design |
| m2 | Minor | "The hook refuses only brain_write in every switch state" overstates: after C1, mcp__theo__brain_write and claude.ai connector writes no longer reach the hook | DESIGN:37, :231; hook :243 | Say brain_write stays refused on the plugin route only | design |
| m3 | Minor | G3 cannot catch the mod call form $.mcp.call('theo', 'search', ...) | DESIGN:106, :180 | Add mcp\.call\(\s*'(theo\|theo-context)' to the pattern | design |
| m4 | Minor | C12 keep/delete list incomplete: proposeRow and _defaultNames become dead (only caller canon-release.cjs:452); fs (:562); TERM_ITEM_RE, termItemId, samePath; TOOL, PROVIDER, OFF_NOTE exports (:56-62, :599-603); canon_term half of ANY_CANON_ITEM_RE (:64); sha12, noDash, isObj, list and crypto needed by kept confirm code (:79-81, :521); CLI header is scripts/research-planner.cjs:49-54, not :49 | canon-translations.cjs:221-262, :288; canon-release.cjs as cited | Decide each item; delete proposeRow and _defaultNames; say the confirm path serves legacy rows only | zoom-out, readiness, codebase-details |
| m5 | Minor | C1b estimate optimistic: kept spans add to about 320 to 345 lines, not about 230 | DESIGN:89; hook spans per zoom-out | Restate as about 749 to 320, removal about 430 | zoom-out |
| m6 | Minor | T1 fixtures: change log says fixtures live in the phase folder and are deleted at close, T1 says no new fixture file; no place stores the 412-20 HEAD verdicts T1 compares to | DESIGN:27, :157 | Keep "no new fixture file"; capture the expected verdicts in tests/test-413-one-route.cjs in W0 | zoom-out, readiness |
| m7 | Minor | Leg W5 counts wire calls but has no pass condition | DESIGN:38, :165 | Assert at most the count measured in W0, or make it a W0 note | zoom-out, readiness |
| m8 | Minor | Some legs repeat existing gates: T1 second half repeats test-412-guard-nest (already in W1 gate); F2c paste part tests existing brain-client behaviour; H1 source text checks | DESIGN:157, :200; brain-client.cjs:1479-1495 | Drop T1 second half and F2c paste part; keep H1 to behaviour | zoom-out |
| m9 | Minor | test-261215-q02 legs H4 (runs hook on mcp__theo__brain_ask, expects 1 line; none after C1) and H9 (names block()) are not in the W1 rows | tests/test-261215-q02-part8-log-only.cjs:115-124, :186-191 | Add H4 and H9 to the W1 rows | readiness |
| m10 | Minor | Legs M1, M2, H1, H2, N1, N2, T1, CG1 have no wave; W0 gate says "legs red" but R2, H2 and N2 likely pass today | DESIGN:199; canon-release.cjs:542 | Add a wave column and expected W0 state per leg | readiness |
| m11 | Minor | "verify-release section 18 and gate 19" cannot run as written; verify-release has no single-section mode | scripts/verify-release:692-698 | Name the exact commands | readiness |
| m12 | Minor | "Update their HITL shape declarations" has no target; no declaration names a release gate | DESIGN:122 | Say no edit; run check-shape-declaration only | readiness |
| m13 | Minor | C1b omits armed (hook :336), the deadline path class (today guard_deadline at :701; H12 expects write_blocked for brain_write), and whether a provably empty payload writes the outage line; C3 omits DEFAULT_TOOL_CLASS_TABLE_PATH (guard :1376) | hook :336, :701; guard :1376 | State each | readiness |
| m14 | Minor | W3 fixture includes unavailable and error replies that cannot be recorded live on demand | DESIGN:161, :165 | Mark the W0 recording a human action checkpoint; allow labelled synthesized rows | readiness |
| m15 | Minor | "A reader outside this list is a stop" does not say what happens next | DESIGN:113 | Stop returns NEEDS_HUMAN, or add the reader to the C12 callers | readiness |
| m16 | Minor | Fixed write text cite is hook :583 (block :580-584), not :584 | DESIGN:65 | Fix the cite | codebase-details |
| m17 | Minor | C1 says check-tool-grants.cjs:51-57 uses BRAIN_TOOL_MATCHER; :52 requires BRAIN_SHAPED_TOOL_MATCHER today | scripts/check-tool-grants.cjs:52 | Write it as a change; state PB1 stops flagging grants on mcp__theo__* | codebase-details |
| m18 | Minor | "No default install used it" holds for egress, but the CLI basket verb (commands/eureka.md:182, find-bottlenecks.md:154, research.md:534) returns canon_release items and the MCP basket returns release_offers with live_not_enabled; Section 9 states the visible change only for Desktop chat | scripts/research-planner.cjs:539; research.cjs:480 | State the visible change on the CLI too | codebase-details |

## r2 items: confirmed or reopened

| r2 ID | Result | Note |
| --- | --- | --- |
| B1 | CONFIRMED (mechanics), ruling conflict | Deletion mechanics verified by all four; the outcome conflicts with OR-413-9 (B1 above) |
| B2 | CONFIRMED | One rule is buildable; residuals M1, M2, m13 |
| M1 | MOOT agreed | No Theo call left on the basket path |
| M2 | MOOT agreed | releaseTerm and its proposeRow call deleted |
| M3 | CONFIRMED | Helpers deleted; N1 has a pass condition |
| M4 | REOPENED (partial) | G1c hook half and q02 H4, H9 missing (M1, m9); 108-file count reproduced |
| M5 | CONFIRMED | Runner lines exact |
| M6 | REOPENED | test-401 KEEP_A across waves (M5); commit shape (M3) |
| M7 | CONFIRMED | Keep/delete table matches the hook; gaps in m13 |
| M8 | CONFIRMED | rs-brain-substrate.cjs spans and Test 8 verified |
| M9 | REOPENED | dist/generic-claude-dir hidden from G2 (M6) |
| M10 | CONFIRMED | say lines, signature and sites verified; W5 limit missing (m7) |
| M11 | CONFIRMED | sent.ts:89 deliveryOf |
| m1 to m6, m8 to m10, m12 | CONFIRMED or MOOT agreed | m12 contest upheld: none of the 4 plans names search or smartSearch |
| m7 | REOPENED | normalizeFrameworkName now at :3163 (M4) |
| m11 | REOPENED (Minor) | Estimate restated but still low (m5) |

## Reviewers not run

None. All four requested reviewers completed.

## Open for the owner

NEEDS_HUMAN: Does the owner amend OR-413-9 to delete the room word name lookup, instead of running it without the card and logging?
