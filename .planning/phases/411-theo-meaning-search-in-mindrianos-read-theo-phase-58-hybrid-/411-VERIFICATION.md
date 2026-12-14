---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
verified: 2026-12-15T00:00:00Z
status: human_needed
score: 15/15 must-haves verified
overrides_applied: 0
head_checked: 4f60f56c7 (code equals ca0d7446e; 4f60f56c7 changes only a planning file)
human_verification:
  - test: "In a local Claude Code session against a Theo with THEO_HYBRID_SEARCH=1, ask brain_ask a generic method question that gives a sure pick (for example: which method helps find the root cause of a recurring problem)."
    expected: "Larry runs the picked method in the same turn (method_view depth full or the attached method_context), and calls it a lead, not a match. Larry says no score, no rank, no vector or encoder word."
    why_human: "The envelope carries framework_source meaning (verified). The run in the same turn and the words Larry says are LLM behavior driven by the brain_ask description and move 4. A grep cannot prove LLM behavior."
  - test: "Ask a question that gives a pick that is not sure (for example: When a team sees a trend, it wants to push it to its extreme)."
    expected: "Larry shows the 2 or 3 choices on one choice card, with none of these last, and does not claim a match."
    why_human: "grounding.meaning.choices is present (verified on the live-unsure fixture). The card render is host and LLM behavior."
  - test: "Force a fallback (Theo with no encoder files) and ask a method question; separately, release a room word on an F.8 card that Theo does not know."
    expected: "Fallback: Larry claims no meaning match and says the footing is thin. Release miss: Larry says exactly: No method has that name. Close in meaning: A, B."
    why_human: "Envelope and chain_result keys are verified by tests. The spoken words are LLM behavior."
  - test: "Get a hybrid answer whose pick is a recipe row, then call brain_ask with method_view naming its recipe_id."
    expected: "The recipe is read. Note: viewContext resolves a recipe_id only through the local pin (lib/brain/method-context-reader.cjs lines 218 to 239); a Theo recipe that is not in the pin gives status unknown_name or no_pin."
    why_human: "No live fixture holds a recipe row (all 3 live replies hold framework rows only). The recipe path is tested with invented fixtures only."
  - test: "Owner real-room receipt on the final commit before the beta.111 cut (OR-411-3): node scripts/real-room-run.cjs --read-by NAME."
    expected: "The receipt passes on the 411 final commit."
    why_human: "Owner-run gate by ruling OR-411-3. The verifier does not cut, tag or release."
---

# Phase 411: Theo meaning search in MindrianOS Verification Report

**Phase Goal:** MindrianOS reads Theo Phase 58 answers right in all three kinds (lexical, hybrid, fallback): a meaning row is a lead, never a named method; one sure pick runs on the person's own ask (off switch MINDRIAN_MEANING_DIRECTIVE=0); unsure leads become one choice card; next methods come from Theo's neighbours; a fallback claims no meaning match; an unknown name gets did-you-mean leads; Larry asks in the generic job sentence Part 8 allows; an answer with no hybrid-only key stays byte-identical.
**Verified:** 2026-12-15
**Status:** human_needed
**Re-verification:** No (initial verification)

Method: goal-backward. Each truth was checked in the code at HEAD, by reading code, by running the 9 tests/test-411-*.cjs files, 9 neighbour tests, the 2 build checks, and a separate spot script that composed the 3 live fixtures through `_composeTheoAsk`. The SUMMARY claims were not used as evidence. The full sweep was not re-run (instruction of the caller).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| - | ----- | ------ | -------- |
| 1 | A meaning row is a lead, never a named mention, and never makes a tie (MEAN-03, fixes F1) | VERIFIED | brain-client.cjs:2036-2041 `_namedFrameworkMention` filters `matched_via !== 'meaning'` before the first row and the tie check. D7, D8 pass. |
| 2 | Framework and recipe meaning rows are projected by bounded keys; no `match`; a recipe row is never a chunk row; at most 5 meaning rows; unknown kind dropped (MEAN-01, MEAN-02) | VERIFIED | brain-client.cjs:1828-1880 and 2023-2030. P1 to P6 pass. Spot run on live-confident: meaning row keys `kind,name,tier,matched_via,definition,definition_from,job,read_next`, `match` absent, 5 rows. |
| 3 | An answer with no hybrid-only key and no meaning or recipe row is byte-identical to the base goldens (MEAN-04) | VERIFIED | Goldens were committed in f97a17b00. The first brain-client.cjs change is 1aa659d0b, a later commit. No golden file changed after f97a17b00. B1, B2, B4, B5, S1 pass. |
| 4 | The 8 hybrid top-level keys are removed on both compose paths; `search_mode` and raw `rows` stay (MEAN-05, fixes F3) | VERIFIED | brain-client.cjs:1884 `HYBRID_TOP_KEYS`, deleted at 2246 (success path) and 2295 (catch path). B6 passes. Spot run: 0 hybrid keys left on all 3 live fixtures. |
| 5 | `grounding.meaning` has only the keys of design 3.2, built by 3.3 to 3.5, placed after `option_order` and before `shape_source`; a fallback differs from lexical only by `{search_mode: 'lexical'}` (MEAN-06, MEAN-12) | VERIFIED | brain-client.cjs:1934-1960 `_meaningBlock`, `_confidentPick` 1895-1916 (rank 1 on both sources, strict margin, no draft anchor, finite scores). Set at 2287 and 2314 before `stampWireFacts`. M1 to M12, B3, S4 pass. |
| 6 | A sure framework pick takes the directive with `framework_source: 'meaning'` only on the person's own ask; a named method wins first; a recipe pick never does (MEAN-07, OR-411-1) | VERIFIED | brain-client.cjs:2043-2064 `_guidedDirective`. Spot run on live-confident with the opt: `framework: Root Cause Analysis, framework_source: meaning, chain_framework: Fixture Lens Alpha`; without the opt: chain shape. D1 to D10 pass. |
| 7 | Only the shim sets `meaningDirective`; it never goes on the wire (MEAN-08, Part 8) | VERIFIED | grep: `meaningDirective` only in lib/core/brain-client.cjs and scripts/mindrian-brain-mcp-client.cjs:323. `callTool('brain_ask', ...)` at brain-client.cjs:2394 sends `{question}` or `{question, shape}` only. S0, S5 pass. |
| 8 | `MINDRIAN_MEANING_DIRECTIVE=0` turns off the directive change, claims on a pick and the auto context change; `grounding.meaning` stays (MEAN-09) | VERIFIED | brain-client.cjs:2122 reads the env per call. Spot run with the switch: chain shape, `grounding.meaning` present. D4 passes. |
| 9 | Method claims attach to the named row, else to the pick the directive took, else nowhere; auto method context names the pick (MEAN-10, MEAN-17, fixes F4) | VERIFIED | brain-client.cjs:1990-1998 `_claimsTarget`; method-context-reader.cjs:175-179. C1 to C4, S6 pass. |
| 10 | Unsure leads become choices (2 or 3, pick first) for one choice card | VERIFIED (envelope) | Spot run on live-unsure: `choices` = 3 items, pick first, chain directive kept. M7, S3 pass. The card render is a human item. |
| 11 | Next methods come from Theo's neighbours (FEEDS_INTO and NEXT_IN_RECIPE out for a framework, FIRST_STEP out for a recipe), at most 5 | VERIFIED | brain-client.cjs:1918-1932 `_nextMethods`. Spot run: live-confident next_methods = 2 names, live-unsure = 3 names. M8, M9 pass. |
| 12 | An unknown name on the canon release path gets did-you-mean leads (at most 3), never written as a translation (MEAN-11) | VERIFIED | canon-release.cjs:309-332 `meaningLeads` and `interpret`; 474 `out.did_you_mean`. R1 to R7 pass (R7 goes through `mintReleaseGate` and gate_answer). |
| 13 | Larry asks in the generic job sentence Part 8 allows; the Larry text and brain_ask description hold the design lines; both wire snapshots match (MEAN-13 to MEAN-16) | VERIFIED | agents/larry-extended.md:101 and skills/larry-extended/SKILL.md:83 hold "named or sure pick"; brain-query.md:60-61, query-patterns.md:16 and 63, sprout-split-route.md:7, act.md:170 and its mirror, larry-personality:215 hold the 8.3 lines. scripts/mindrian-brain-mcp-client.cjs:291 holds the 8.2 text; both 267 snapshots hold it. test-411-part8-asks, test-359, test-3696-voice-first-budget, test-265, test-267 pair, test-386, build-larry-skill --check, build-skill-mirrors --check pass. data/harness-manifest.json digests equal sha256 of the 2 changed Larry files. |
| 14 | The live leg captured a confident, an unsure and a fallback reply from local Theo with the flag on (MEAN-18) | VERIFIED | tests/fixtures/411/live-*.json exist with keys question, captured_at, theo_build_stamp, reply. Fallback reply has `vector_unavailable.reason: encoder_files_missing`. No `/home/` in the fixtures or the capture script. test-411-contract: "PASS (3 live fixtures)". Caveat: the Theo dist was dirty and not equal to Theo HEAD (RISKS K-08, recorded). |
| 15 | run-all-411 is in RELEASE_GATE_SUITES, its test list equals `ls tests/test-411-*.cjs`, and no changed file has an em or en dash (MEAN-19, MEAN-20) | VERIFIED | scripts/release-lib/suite-gate.sh:35 holds run-all-411; test-366-suite-gate pins it and passes. `bash -n` OK; the TESTS_411 list diff against `ls` is empty. Dash grep on all 46 changed files and the added CHANGELOG and README lines: 0. |

**Score:** 15/15 truths verified (truths 10 and 13 also carry human items for the spoken behavior).

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| lib/core/brain-client.cjs | projection, `_meaningBlock`, key delete, directive, claims target, ask opt | VERIFIED | substantive, wired through `ask()` and `_composeTheoAsk` |
| lib/brain/method-context-reader.cjs | autoContext pick order | VERIFIED | wired from the shim `attachAuto` |
| lib/core/research-planner/canon-release.cjs | did_you_mean on a miss | VERIFIED | wired to releaseTerm output and gate_answer chain_result (R7) |
| scripts/mindrian-brain-mcp-client.cjs | opt-in and description | VERIFIED | line 323 and line 291 |
| agents, references, commands, skills text | design 8.1 and 8.3 lines | VERIFIED | generated skills match build scripts |
| tests/fixtures/411/* | invented fixtures, goldens at base, live fixtures | VERIFIED | goldens before code; live fixtures present |
| tests/test-411-*.cjs (9) | B, P, M, D, C, S, R, A, K, L cases | VERIFIED | 63 cases, 0 fail, 0 skip |
| tests/run-all-411.sh, suite-gate.sh, test-366-suite-gate.cjs | release gate leg | VERIFIED | static checks pass |

### Key Link Verification

| From | To | Via | Status |
| ---- | -- | --- | ------ |
| shim brain_ask handler | brain-client `ask()` | `Object.assign(shape opts, { meaningDirective: true })` | WIRED |
| `ask()` | `_composeTheoAsk` | `composeOpts.meaningDirective`, local only | WIRED |
| `_composeTheoAsk` | `_meaningBlock` | `grounding.meaning` on both paths | WIRED |
| `_guidedDirective` | `_claimsTarget` and autoContext | `framework_source === 'meaning'` | WIRED |
| canon-release `interpret` | `releaseTerm` `did_you_mean` | `got.leads` on a miss | WIRED |
| agents/larry-extended.md | skills/larry-extended/SKILL.md | build-larry-skill (check OK) | WIRED |
| commands/act.md | skills/act/SKILL.md | build-skill-mirrors (check OK) | WIRED |
| suite-gate.sh | tests/run-all-411.sh | RELEASE_GATE_SUITES | WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
| -------- | ---- | ------ | --------- | ------ |
| grounding.meaning | pick, choices, next_methods | raw Theo payload rows and neighbours | yes: live fixtures from local Theo give a confident pick, 3 choices and 2 to 3 next methods | FLOWING |
| directive.guided | framework_source meaning | `_meaningBlock` pick + shim opt | yes (live-confident) | FLOWING |
| did_you_mean | leads | Theo normalize_framework_name meaning_candidates | invented fixtures only (no live normalize capture) | FLOWING (fixture) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| All 411 tests | `node tests/test-411-*.cjs` (9 files) | all exit 0; 63 pass, 0 fail, 0 skip; contract "PASS (3 live fixtures)" | PASS |
| Neighbours | test-261213-dnf, test-359, test-3696-voice-first-budget, test-265, test-267 pair, test-386, test-366-suite-gate, test-fw-claims | all exit 0 | PASS |
| Build checks | build-larry-skill --check; build-skill-mirrors --check | OK (16417 B); OK (113 mirrors) | PASS |
| Live fixtures through compose | scratch spot script, success and catch paths, opt on and off, off switch | results as in truths 4 to 11 | PASS |
| Known red at base | `git show 272d8dbdb:agents/larry-extended.md` line 101 | already holds `method_view`; test-3696-persona-drift R1 is pre-411 | CONFIRMED |

### Probe Execution

No probe declared for this phase. SKIPPED.

### Requirements Coverage

REQUIREMENTS.md has no MEAN-* entries. The ids are defined in 411-DESIGN.md section 15 and in the plan frontmatter. All 20 ids are claimed by at least one plan.

| Requirement | Plans | Status | Evidence |
| ----------- | ----- | ------ | -------- |
| MEAN-01, 02 | 01, 04 | SATISFIED | truth 2 |
| MEAN-03 | 02, 05 | SATISFIED | truth 1 |
| MEAN-04 | 01, 02, 04 | SATISFIED | truth 3 |
| MEAN-05 | 01, 04 | SATISFIED | truth 4 |
| MEAN-06, 12 | 01, 02, 04 | SATISFIED | truth 5 |
| MEAN-07 | 02, 05 | SATISFIED | truth 6 |
| MEAN-08 | 02, 05 | SATISFIED | truth 7 |
| MEAN-09 | 02, 05 | SATISFIED | truth 8 |
| MEAN-10, 17 | 02, 05 | SATISFIED | truth 9 |
| MEAN-11 | 03, 06 | SATISFIED | truth 12 |
| MEAN-13, 14, 15, 16 | 03, 07, 08 | SATISFIED | truth 13 |
| MEAN-18 | 02, 09 | SATISFIED | truth 14 |
| MEAN-19, 20 | 03, 07, 10 | SATISFIED | truth 15 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| (added lines, all changed files) | n/a | TBD, FIXME, XXX, TODO, HACK | none | The only match is "JTBD" inside a live fixture method name (false positive). |
| tests/run-all-411.sh | persona drift leg | strict known wrapper for a pre-411 red | Info | test-3696-persona-drift R1 (method_view at agents/larry-extended.md:101) is red at base 272d8dbdb. The wrapper prints only on that exact signature. Drop it when R1 is fixed. |
| scripts/mindrian-brain-mcp-client.cjs | 291 | "read it with method_view by its recipe_id" | Warning | method_view resolves a recipe_id only through the local pin. A Theo recipe pick that is not pinned gives unknown_name or no_pin. See human item 4. |

### Human Verification Required

1. **Sure pick runs in the same turn.** Test: local session, Theo flag on, ask "which method helps find the root cause of a recurring problem". Expected: Larry runs the method now, calls it a lead, says no score or rank. Why human: LLM behavior.
2. **Unsure pick shows one choice card.** Test: ask "When a team sees a trend, it wants to push it to its extreme". Expected: one card, 2 or 3 choices, none of these last. Why human: host render and LLM behavior.
3. **Fallback and did-you-mean words.** Expected: fallback claims no meaning match; release miss says "No method has that name. Close in meaning: A, B." Why human: LLM speech.
4. **Recipe pick read.** Expected: method_view by recipe_id reads the recipe. Why human: no live recipe row exists; the read depends on the local pin.
5. **Owner real-room receipt before the beta.111 cut (OR-411-3).** Why human: owner-run gate.

### Gaps Summary

No gap. Every must-have truth holds in the code at HEAD, and every test-411 file passes. The open items are behavior checks of Larry's speech and one recipe-read path with no live data. Two recorded risks stay open and are not gaps of this phase: K-02 (4 of 5 live questions were unsure, so the confident rule is strict in practice) and K-08 (the live dist was dirty and not equal to Theo HEAD). The hosted Theo flag is still off by design (CONTEXT, out of scope).

---

_Verified: 2026-12-15_
_Verifier: Claude (gsd-verifier)_
