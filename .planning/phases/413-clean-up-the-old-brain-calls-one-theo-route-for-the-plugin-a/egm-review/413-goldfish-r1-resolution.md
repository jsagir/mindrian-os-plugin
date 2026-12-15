---
phase: 413
kind: egm-resolution
round: r1
design_after: 413-DESIGN.md r2
date: 2026-12-15
---

# Phase 413 Goldfish r1: resolution

All 4 reviewers ran. Each Blocker and Major has exactly one outcome: FIXED (where in r2), CONTESTED (file:line evidence) or NEEDS_HUMAN. There is no NEEDS_HUMAN in this round: OR-413-7..10 answered r1's questions.

## Blockers

| ID | Outcome | Where in r2 / evidence |
|---|---|---|
| B-1 consent card kept | FIXED | C12 deletes releaseCard, pruneMinted, mintReleaseGate, answerRelease, the receipt loop and the navigator_released checks in canon-release.cjs; research.cjs basket runs the lookup itself and returns canon_confirm items; the CLI door drops --approved-via; guard arm 3c and `_proveNavigatorRelease` with its helpers are deleted. N3 replaced by R1 to R3. Part 11 re-declaration and check-shape-declaration in W2. Q3 removed. The translation confirm stays (room write, Part 9) |
| B-2 chapter search closed | FIXED | C6(c): query = the same cleaned excerpt brain_ask gets (scrubber, 240-char cap, off switch, sent display); words off sends the handle. Legs F2a to F2d replace F2. Section 5 sentence and Q2 removed |
| B-3 test-401-keep-list | FIXED | Section 4 row "test-401-keep-list": L1 rewritten to assert absence; KEEP_A and EXPECTED_K recomputed; header cites OR-413-2 and -3. C8 keeps `mcp-server-brain` in tools/401/measure.cjs because EXPECTED_K pins that folder name |

## Majors

| ID | Outcome | Where in r2 / evidence |
|---|---|---|
| M-1 thin logger | FIXED | C1b with keep and delete lists by line; expected size; legs H1 to H3; A1/A2 table and A2 rows removed (Section 3 decided) |
| M-2 framework_techniques re-creates root cause 1 | FIXED (by removal) | C5 dropped; no framework_techniques call from the plugin or a mod. The workspace mod uses brain_ask with method_view (C7) |
| M-3 new shipped tool for a dev-only mod | FIXED | C5 dropped. The shim keeps 6 tools. Reuse: brain_ask method_view resolves names on this machine (scripts/mindrian-brain-mcp-client.cjs:171-190; lib/brain/method-context-reader.cjs:86-94, :208-240) and returns `method_context.say` (lib/core/theo-method-context.cjs:121, :578-613). Cost stated in Section 0 item 5 (no alias resolution) |
| M-4 handler and gate fallout of C5 | FIXED (moot) | No new tool, so no asContent, count or schema fallout. Gate 19, verify-release section 18, check-brain-tool-liveness, test-234 and test-270 are still named in W1 and W2 for C1 and C12 |
| M-5 normalize row deletion changes canonical verdicts | FIXED | C2 now adds `genericFallback: true` (part8-egress-guard.cjs:1398-1403 semantics) instead of deleting the row. Canonical names keep the typed allow (:3150). N1 measures the bound-room case in W0. Section 0 item 4 and Section 8 state what reversibility means now |
| M-6 shim brain_search shape assumed | FIXED | C6(d) marked dependent on S1; S1 fixture recorded in W0 through the real shim handler, with `{text}` and `egress_disclosure` variants; the face parses `text` once when `rows` is absent |
| M-7 reply contract undefined | FIXED | C7 detail: `guidanceFromReply` signature, per-status mapping, exact UI strings, egress_disclosure ignored; W3 fixtures for served, unknown_name, unavailable, error. The brain_ask envelope contract is the existing method_context contract, not a new one |
| M-8 C7 underspecified | FIXED | C7 detail gives the new `planFor` signature and handle rule (`isHandleShape`), removed `HelpSlice.canon`, think.tsx and help-actions.tsx edits, the new closure body, and the test-369.26-part8 legs with their new assertions (Section 4) |
| M-9 T1 fails by design; job-key route undefined | FIXED | T1 excludes normalize_framework_name; payload set and snapshot paths named (tests/fixtures/413/t1-payloads.json, t1-before.json); job-key route = NEST_RANKED_READS (part8-egress-guard.cjs:829); diff required per wave |
| M-10 re-pin inventory incomplete | FIXED | Section 4 rule: one named grep (66 files at 9b7c2902e), a ledger row per file with keep, re-pin or delete and a reason; the reviewer's files are listed in the rows |
| M-11 C3 span removes CONTENT_STRING_CAP | FIXED | C3 names CONTENT_STRING_CAP (kept), KNOWN_SHAPE_TOOLS and `_hasTypedArm` (kept), TOOL_CLASSES export (deleted), stale comments, and the C1-before-C3 order |
| M-12 C4 trifecta, dead consumer, spans | FIXED | C4: spans corrected to :1523-1530 and :1548-1565; rs-brain-substrate branch and its Test 8 deleted; r-and-d mirror left (not shipped); trifecta floor 7 with a dated reason; comments listed |
| M-13 mos-face test and support files | FIXED | C6 lists every file and line the reviewer named |
| M-14 doctor RETIRED_BRAIN_HOSTS | FIXED | C8 keeps class-m-brain-smoke.cjs:133 (a host detector); per-file outcome for every other C8 file |
| M-15 W4 grep vague; G1 vague | FIXED | G2 gives the exact grep with exclusions and the expected remaining hits; G1 gives a literal regex that covers the three tavily keys |
| M-16 no runner, gate, release step | FIXED | tests/run-all-413.sh in W0; suite names in W1 to W3; suite-gate registration and CHANGELOG through scripts/release.sh in W5; user-visible changes stated (shim count unchanged after C5 drop) |
| M-17 stale against OR-413-7..10 | FIXED | Frontmatter reads OR-413-1..10; Section 3 decided; C10, C11, W5 folder work removed (Section 5 done); outside-repo rows removed from Section 7; 412-18 kept as a dependency because C7's method_view reads data/framework-names.json (method-context-reader.cjs:74-94) |

## Minors

| ID | Outcome |
|---|---|
| m-1 | FIXED: Section 8 rollback |
| m-2 | FIXED: C9 before and after text; Grounding rule kept |
| m-3 | FIXED: Section 1 scope paragraph; M1 case for another plugin's mindrian-brain |
| m-4 | FIXED: C1 names the PB1 replacement (BRAIN_TOOL_MATCHER string); leg CG1 |
| m-5 | FIXED: M1 retargets the two existing parity tests |
| m-6 | FIXED: M2 compares the parsed matcher; test-239-verify-release-section-18 in the re-pin rows |
| m-7 | FIXED: C1 lists use sites and comments |
| m-8 | FIXED: full paths; the method_view cite is now :171-190 |
| m-9 | FIXED: C6(a) one call, one-attempt deliveryOf |

## Still not verified (carried to W0)

- `_hasUnknownProperName` and lexicon behaviour on rough names in a bound room (N1 measures, logged either way).
- Live brain_search reply text (S1 fixture).
- canon-release.cjs:135 and :187 use of the guard helpers after arm 3c goes (W0 grep decides local copy or drop).
- Hook size after C1b (GUESS about 300 lines).
