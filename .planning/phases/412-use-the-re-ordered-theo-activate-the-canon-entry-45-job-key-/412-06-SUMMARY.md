---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 06
subsystem: theo-method-context (Larry say lines)
tags: [theo, part12, wording, claim-line, bias-line, recipe-offer, next-move-line, or-412-7]
requires:
  - 412-02 (CLAIM_LINE, CLAIM_LINE_PARTS, BIAS_LINE, BIAS_LINE_PARTS, SOURCE_KIND_WORDS; widened THEO_BIAS_ROW_KEYS, THEO_CLAIM_ADDITIVE_KEYS, THEO_ANATOMY_KEYS, THEO_RECIPE_OFFER_TURN_KEYS)
provides:
  - "theo-method-context claimLine(pick): one CLAIM_LINE after the warning line (full view, where claims are read)"
  - "theo-method-context biasLine(watchRow): BIAS_LINE with Theo's how, else quote; byte-identical to the old watch line with neither"
  - "readOfferSay returns {lines, next}; next_move_line said word for word after the say lines; missing reason next_move_line_refused"
  - "CAPS held_by 120, holds_when 200, not_when 200, contested_by 120, how 200, quote 200 (dropped whole)"
affects: [412-09, 412-12, 412-15]
tech-stack:
  added: []
  patterns:
    - "an optional line part filled only from a checked Theo string, else empty (linePart)"
    - "Theo's say lines win over a refusal record at the byte cap (retry without the record before the local fallback)"
key-files:
  created:
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-06-codex.md
  modified:
    - lib/core/theo-method-context.cjs
    - tests/test-412-claims-evidence.cjs
    - tests/test-412-wording.cjs
    - tests/test-tr-context.cjs
    - tests/test-tr-offer-read.cjs
    - tests/fixtures/409-theo-readers/goldens/offer.json
    - tests/fixtures/409-theo-readers/goldens/fw.json
    - tests/fixtures/409-theo-readers/goldens/fwShort.json
    - tests/fixtures/409-theo-readers/goldens/full.json
    - tests/run-all-411.sh
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/deferred-items.md
decisions:
  - "412-06: OR-412-7 replaces the 2026-12-13 no-claim rule; the claim line shows on the full view only, because the reader reads method_claims only there (no new wire call)"
  - "412-06: a how that fails the Theo text check is treated as absent, so the quote stands in"
  - "412-06: how and quote caps are 200 (ASSUMED; the design names none); each part is dropped whole over its cap"
  - "412-06: a null or absent next_move_line is not a refusal; any other value that fails the checks is dropped alone and recorded as next_move_line_refused"
  - "412-06: when the refusal record does not fit the byte cap, Theo's say lines go without it (Codex round 1 M2)"
  - "412-06: the words ', one source' (row_count 1, phase 409) stay; Codex B1 is sent to the owner"
metrics:
  duration: "about 45 min (ended 21:31 +0200, 2026-12-15)"
  completed: 2026-12-15
  tasks: 2
  files: 12
  agent_runs: "1 executor, 2 Codex review rounds (38,965 and 25,085 tokens)"
requirements-completed: [JOBK-17, JOBK-19, JOBK-25]
---

# Phase 412 Plan 06: sourced claim line, bias line parts and next_move_line Summary

Larry's method context now says one sourced claim line (CLAIM_LINE), a warning that carries Theo's how or quote (BIAS_LINE), and Theo's recipe next_move_line word for word. Every string comes from theo-additive-keys.cjs, and no number from Theo reaches a say line.

## What was built

- **Claim line (JOBK-17 render half, OR-412-7).** `claimLine` fills CLAIM_LINE: `{claim}` is the checked claim text, `{source_tag}` the claim source words, `{source_kind}` the words of the first anchorLabel in SOURCE_KIND_WORDS (else unknown). The held, holds, not_holds and contested parts appear only when held_by, anatomy.conditions, anatomy.counter_conditions or anatomy.contested_by passes the text check under its cap. The line follows the warning line. pickClaim is unchanged, so there is at most one claim line. It shows on the full view only, because lib/brain/method-context-reader.cjs reads method_claims only for the full view.
- **Bias line.** `biasLine` fills BIAS_LINE. With Theo's how: ` How it works: {how}.`. Else with quote: ` Source: "{quote}".`. With neither, the line equals the 2026-12-13 watch line byte for byte (W5).
- **next_move_line (JOBK-19, D-06).** readOfferSay reads the turn's next_move_line through checkTheoText, the dash rule and the 420-character line cap, like a say line. The say-count guard counts say lines only. A bad next_move_line is dropped alone and recorded as `{part: 'recipe', reason: 'next_move_line_refused'}`. When the line does not fit the byte cap, it is dropped alone too.

## Commits

| Step | Commit | Message |
|---|---|---|
| Pre-task re-pin | 7fdb6d832 | test(412-06): re-pin the test-339 KNOWN signature in run-all-411 |
| Task 1 red | f629c415b | test(412-06): red legs for the sourced claim line, bias line parts and next_move_line |
| Task 2 green | 853c4451e | feat(412-06): sourced claim line, bias line parts and next_move_line in the method context |
| Codex r1 red | 78929631b | test(412-06): red leg for codex round 1; counts on the said claim and bias rows |
| Codex r1 fix | 9e23a885c | fix(412-06): Theo's offer lines win over the next_move_line refusal record at the byte cap |
| Review record | d5fed5ecd | docs(412-06): codex review rounds 1 and 2; the one-source open item for the owner |

## Changed legs (old-rule pins)

tests/test-tr-context.cjs:
- C1 (canary): the bias row quote and how left the canary set (named since 412-02, said by BIAS_LINE). Claim quote, decidedBy, claimId and anchorId stay banned. A claim held_by may appear only in the one claim line, on the full view. Cites OR-412-7.
- C2 (goldens): all four goldens (offer, fw, fwShort, full) changed in `say` only (checked: every non-say key is equal). The warning line gains the how part; full gains the claim line. Bytes 1,471 / 1,622 / 1,341 / 3,776 (1,356 / 1,507 / 1,226 / 3,506 before). The "no claim line since 2026-12-13" comment now cites OR-412-7.
- C6 (caps): the longest real watch line is 312 B (218 before). The worst-case view under the full how_to now also drops expected_output of the shown step (11.4 drop order); the short how_to keeps it. No say line is cut. Bytes 1,781 / 1,562 / 1,423.
- C14 (composer): the full composeSayLines array gains the claim line.

tests/test-tr-offer-read.cjs:
- "The ask reader uses the checked offer for both views", "The pull reader finds the recipe and Step 1", "The reader ignores unknown keys": expected say now ends with turn1 next_move_line (JOBK-19).
- "The fixture matches the local composer byte for byte" became "... up to the OR-412-7 parts": the Theo lines before the warning equal the local lines, the local warning line starts with Theo's warning line plus " How it works: ", and the full view adds one claim line.

## Deviations from Plan

**1. [Orchestrator directive] test-339 KNOWN re-pin before the plan tasks.** tests/run-all-411.sh now pins the leg-7 failure line of test-339 (`not ok 7 - Arm 3a: an egress_blocked sentinel passes through ask() unchanged, zero network`) in place of the stale `'tripped_by'`. 412-05 proved the same output at c53f2de66. run-all-411 moved from FAILED=1 to PASSED=41 FAILED=0 KNOWN=2. Commit 7fdb6d832.

**2. [Rule 3 - Blocking] Leg names C4 and C5.** Plan 02 already used C2 and C3 in test-412-claims-evidence. The plan legs C2 and C3 are named "C4 (plan 06 leg C2 ...)" and "C5 (plan 06 leg C3 ...)" so the plan's grep still finds them.

**3. [Rule 3 - Blocking] More test-tr re-pins than the plan listed.** The plan named the full-view golden, the comment and the canary leg. The how part also changes the offer, fw and fwShort goldens, C6 byte numbers and the worst-case expected_output, C14, and four test-tr-offer-read legs. Each change is listed above with a citation.

**4. [Rule 2 - Critical] Codex round 1 M2.** A refusal record could push a fitting Theo offer into the local composer at the byte cap. Fixed tests first (W6b). Commits 78929631b, 9e23a885c.

**5. Codex tool form.** `codex exec review --commit` refuses a custom prompt in codex-cli 0.177.4 (as in 412-04 and 412-05). Both rounds ran as `codex exec -s read-only`.

**6. A how that fails the text check falls back to the quote.** The plan text does not cover this case. W5 pins it.

## Codex review

Round 1 HOLD: B1, M1, M2, m1. Round 2 HOLD on B1 only: M1 contest accepted, M2 and m1 fixed and accepted. B1 is UNRESOLVED and goes to the owner: ", one source" (row_count 1, phase 409) is a count in words under rule 8, and Theo's verbatim recipe-offer@2 line carries the same words. Full text: reviews/412-06-codex.md.

## Verification

- `node tests/test-412-claims-evidence.cjs`: 8 pass, 0 fail. `node tests/test-412-wording.cjs`: 11 pass, 0 fail.
- Every tests/test-tr-*.cjs passes (7 files). Every tests/test-411-*.cjs and tests/test-412-*.cjs passes.
- Other suites that use the offer or the method context pass: test-353-filing-gate, test-navigation-memory-events, test-meter-event-types-floor, test-4002-rulings.
- `bash tests/run-all-411.sh`: PASSED=41 FAILED=0 SKIPPED=0 KNOWN=2.
- `grep -c "no claim line" lib/core/theo-method-context.cjs` prints 0. No em or en dash in the changed files (the dash test legs use \u escapes).
- tests/test-252-guard-census.cjs fails census.1 and census.5b, as recorded under 412-01 (unrelated files).

## Known Stubs

None.

## Threat Flags

None. No wire call changed. T-412-23 (W5, C4 digit checks), T-412-24 (W6, W6b), T-412-25 (C5) are covered.

## Self-Check: PASSED

STATUS: DONE
CHANGED: lib/core/theo-method-context.cjs; tests/test-412-claims-evidence.cjs, test-412-wording.cjs, test-tr-context.cjs, test-tr-offer-read.cjs, 4 goldens, run-all-411.sh; reviews/412-06-codex.md, deferred-items.md; commits 7fdb6d832, f629c415b, 853c4451e, 78929631b, 9e23a885c, d5fed5ecd
VERIFIED: the plan acceptance commands; run-all-411 FAILED=0; all test-tr, 411 and 412 suites green
UNVERIFIED: no live Theo run of the new lines; Codex B1 open
RISKS: Theo's recipe-offer@2 wording has no how part and no claim line, so an offer turn and a framework view now use two wordings; next_move_line and the sensors next_move (recipeStepLine) can say the same step twice
NEXT: owner rules on ", one source" (rule 8) for both surfaces, then run plan 412-07
