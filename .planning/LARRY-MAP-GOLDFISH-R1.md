---
kind: goldfish reports, round 1
target: .planning/LARRY-EXTENDED-PHASE-MAP.md (Elephant step, commit 60fa7ce01)
date: 2026-11-28
reviewers: egm implementation-readiness (fable), egm design (fable); egm codebase-details (fable) pending at the time of writing
---

# Larry skeleton map, Goldfish round 1

## Implementation readiness

Verdict: a planner can write P1 and the 404-04 change after 4 gaps are closed. A planner cannot write P3, P4 or P5 without guesses.

Blockers:
- B1. P3, base conflict. Step (0) needs "a marketplace install". J5 needs "a base that holds F1". The staging branch is local only, so a marketplace install holds no F1. Missing: the install method per step (marketplace or `--plugin-dir` on the stage tree), and which result decides.
- B2. P5, contradiction in the acceptance. Section 8.4 item 8 says "with no text the output is byte-identical to today". Section 8.6 item 3 applies the domain bonus on the default path, so a room with a domain changes with no text. Missing: which rule holds.
- B3. P5, conflict with 400.5. P5 changes the block of the classifier. 400.5 plan 03 keeps "the classifier output does not change", and G-4005 needs `CENSUS_COMPARE OK`. Plan 05 gates the merge of the 400.5 lane. Missing: the lane and base of P5, and whether it lands before or after the after-census and the load arms.
- B4. P1 and P5 rest on open owner items (O-A gates P1, O-C gates P5, O-D gates P3); section 10 does not mark any plan as blocked by them. (Note: O-A, O-C answered by OR-67.)

Majors:
- M1. Order, P1 against 404-04: P1 must come before 404-04 Task 0 (both budget tests green at Task 0). Missing: one order rule, and the stage slot of P1.
- M2. P1 item (3): runner choice open; the `report_only` line is at tests/run-all-402.sh:99, not :98.
- M3. P1 item (2), V7: missing the exact 5 lines, the commit of each, and the form of the list in the test. P1 item (4): missing the exact new sentence for agents/larry-extended.md:172 and its byte delta (17 free bytes).
- M4. 404-04 change incomplete: `files_modified` gains tests/test-359-prose-budget.cjs; truth line 31 changes; the Task 2 files line changes; item (4) names no text and no place; who edits the plan, and whether the plan check runs again.
- M5. P3 has no testable acceptance (cell choice, the 9 probe ids of 16, the rule for "lower", the skill marker line, expected host probe results, lane, credential step). Add P3 to CUT-1-SCOPE.md 3.2 item 5.
- M6. P4: missing test file names, the log field name, values N and M, the rubric item id, the re-pin of tests/test-3696-rubric-eval.cjs; `classifyCardFire` export UNVERIFIED; no probe that the Stop input on 2.1.332 gives the turn's tool calls.
- M7. P5 method differs: "token overlap" (8.4) against BM25 (5.1); missing the floor value, the time limit inside the 1,200 ms engine limit, the fixture path and count, and the owner task to write the sentences; claim 6 (per-turn line through the dispatcher) has no probe.
Minors: m1 P1 and 403-02 both regenerate data/harness-manifest.json with no first; m2 P4 "any time after stage 3" does not say if it waits for 402-09.

## Design

Verdict: not ready for a plan; 2 Blockers.

Blockers:
- B1. The classifier design (8.4, 8.6, P5) contradicts itself and has no pass line. Input: 8.4 item 1 says "the present message and no stored turn"; item 5 passes `turn.userText`, the seed of 3 turns. Domain bonus: PROVEN (lib/core/feyminto/next-move.cjs:277-307) it is read from the advisor shortlist; the default path has no shortlist: design it as new code or remove it from cut 1. One composition: `composeNextMove` takes 1 `jobId`; building a candidate list for 3 job ids before the composer is a second pool: the match must return job ids only and the composer builds the pool. Quality: no numeric gate; the held-out third is absent; BM25 cards need example sentences and none exist; state top-3 and false-offer thresholds, the split, who writes the sentences, the fallback when the gate fails. 400.5 plan 03 contract "classifier output does not change" against P5 changing the `next_move:` line: name the tests that move.
- B2. The voice mark "log only" does not meet OR-62 in cut 1: a default glyph on every reply fails OR-62 (a); P4 changes nothing a person sees; the fork rule stays broken (26 of 28). Fix: a decision rule (sample size, threshold, the change it starts); put the black-on-fork rule into a loaded carrier in cut 1, or state to the owner that OR-62 is measured in cut 1 and met in cut 2.

Majors:
- M1. The cut 1 list repairs tests and measurements, not what a person meets. Voice: P3 is research only, so the skill stays unloaded in cut 1 (OR-39): authorise a bounded change (if the true cell scores under a threshold, the voice core goes into output-styles/destijl.md with a byte budget). Deaf picker: 8.3 names 2 more causes (the line prints when the offer abstains; a session with no binding takes the machine-wide room): add both to P5, or a small plan that prints no line when no job matches.
- M2. The skeleton is a table of contents, not contracts: add a column "test that fails when the contract breaks" (or NONE); missing layer: measurement (pins, evaluations, release gates); missing dimension: place; order: the gate ledger is in S0 and the gates in S5; memory and claims have no layer; OR-64 (b) has no procedure.
- M3. Part 8: the reason line puts the person's words into the block and from there into a decision trace or log: state the reason is not stored and the egress guard covers it; confirm the job id sent to Theo is a closed-list handle.
- M4. Hidden decisions: 4 against 5 questions; not asked: the domain bonus on provisional labels; the plain "what MindrianOS is" line (7.4); whether P5 gates cut 1; the V-b meaning of black; a must-pass gate for the pins.
- M5. Scope: P5 needs a design, a Goldfish round, owner fixtures and a second load test: the largest cut 1 risk; P1 item 4 and the gate change are scope growth inside a quick.
Minors: m1 V-b false wrong when card and reply are separate blocks; m2 one term (BM25); m3 `claude --print` in an isolated home may not load the marketplace install path.

## Codebase details (read only; no shell in that reviewer, so no test ran)

Blocker: NONE. No wrong claim changes the cut 1 list. Claims 1, 3, 5, 8, 9, 10, 11, 12 CONFIRMED by reading; 2, 4, 6, 7, 13, 14 CANNOT DECIDE BY READING (host behaviour or other trees).
- Major 1. Section 8.6 step 2 is WRONG ("rows job|<type>|* ... No new lookup code"): lib/core/section-ruling-candidates.cjs:157-159 tries only `job|type|stage`, then `job|*|*`; the selector calls `buildLedgerCandidates({ jobId: sel.id })` with no type (lib/core/feyminto/next-move.cjs:866); `ledgerRating` reads only `jobId + '|*|*'` (next-move.cjs:162); the type goes in only at navigation-engine.cjs:1295-1298, a fallback when the selector set no list (:1273). The type part needs code.
- Major 2. Section 8.5 omits a live reader of the type with the advisor off: lib/brain/chain-recommender.cjs:194-215 maps `roomState.problemType` through problem-type-router to a seed framework; scripts/suggest-next-command.cjs:300-320 uses it to compose the command sequence. The design of P5 must read this path first (Canon Part 7).
- Major 3. The root cause of L15 is incomplete: both pin tests are already required legs (tests/run-all-3696.sh:147 and :242; tests/run-all-359.sh:66); P1 must state why these runners did not stop the 3 commits; UNVERIFIED whether a release gate calls run-all-3696.sh.
- Major 4. Section 8.4 step 5 ("one composition") misses the second path to `ctx.tierCandidates`: navigation-engine.cjs:1273-1304 is the ledger fallback, with no text; a match inside `composeNextMove` alone leaves that path deaf.
- Minors: tests/run-all-402.sh report-only line is :99; section 7.1 omits the line `brain_md_recommended_marker_rendered` (intent-classifier.cjs:1364); section 7.2: the Stop hook writes 1 denominator row per turn (check-voice-style.cjs:127-141), the color is not logged; section 0 says 3 red pins, L15 says 2.
