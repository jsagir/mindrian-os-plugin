---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 02
subsystem: theo-additive-keys, brain-client projections
tags: [theo, part8, part12, wording, tag-lead, tag-miss, claims, job-key]
requires: []
provides:
  - THEO_NEST_KEYS, THEO_JOB_MATCH_KEYS, THEO_BY_STEP_KEYS, THEO_STATEMENT_KEYS, THEO_ANCHOR_MATCH_KEYS
  - widened THEO_CHAIN_ADDITIVE_KEYS (ranking), recipe, recipe step, offer turn, bias, claim and anatomy lists
  - JOB_FIT_WORDS, STATEMENT_TAGS, TAG_LEAD_WORDS, TAG_MISS_LINE, SOURCE_KIND_WORDS, CLAIM_LINE, CLAIM_LINE_PARTS, BIAS_LINE, BIAS_LINE_PARTS, FACE_JOB_LINES (design 5.4 exact text)
  - statementTag(s), the one chooser for STATEMENT_TAGS (JOBK-18)
  - tierWords(tier, counts) ignores counts (JOBK-31)
  - RANKING_RULES and a value rule in pickNamedKeys (ranking copied only as a known Theo order-rule name)
  - brain_ask lead rows (framework and recipe, matched_via anchor_text) carry anchor_kind and anchor_status
  - grounding.meaning tag_miss and tag_miss_reason
  - claim rows carry source_kinds, held_by, contested_by, holds_when, not_when
  - tool-router confidenceLine (no Theo confidence number in act text)
affects: [412-06, 412-09, 412-11, 412-12, 412-15]
tech-stack:
  added: []
  patterns:
    - per-key value rule inside the one named-key copier (NAMED_VALUE_RULES)
    - miss decision on raw rows, before the projection cap, so a returned row is never called a miss
key-files:
  created:
    - tests/test-412-wording.cjs
    - tests/test-412-tag-leads.cjs
    - tests/test-412-claims-evidence.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-02-codex.md
  modified:
    - lib/core/theo-additive-keys.cjs
    - lib/core/brain-client.cjs
    - lib/mcp/tool-router.cjs
    - docs/THEO-CONSUMPTION.md
    - tests/test-407-theo-sync.cjs
    - tests/test-396-compose-envelope.cjs
    - tests/fixtures/407/theo-chain-shapes.json
    - tests/test-411-directive.cjs
    - tests/test-fw-claims.cjs
decisions:
  - "412-02: ranking is copied only when it is a known Theo order-rule name (RANKING_RULES: Theo recommend-chain.ts:415 and the older 'pedagogical'); an unknown name is dropped, fail closed (Codex M1)"
  - "412-02: the F.1 option confidence reached person text through brain-router rec.confidence into the four act outputs; it is removed there for a Brain-ranked recommendation, fresh or cached; the local-route confidence line stays (deferred to the owner)"
  - "412-02: a recipe tag lead carries anchor_kind and anchor_status like a framework tag lead (Codex M2)"
  - "412-02: tag_miss is decided on raw rows: any framework row or framework or recipe lead is a hit, even when its name fails the projection cap (Codex M3, m1)"
  - "412-02: arm 8 of test-396, the 407 old-build fixture and two 411 legs were re-pinned to the design shape (ranking key, tag miss on anchor_unavailable, claim evidence fields); the canary rule is unchanged"
metrics:
  duration: 135min (two sessions; this session about 75min)
  completed: 2026-12-15
  tasks: 3
  files: 12
requirements-completed: [JOBK-14, JOBK-15, JOBK-17, JOBK-16, JOBK-18, JOBK-25, JOBK-31]
---

# Phase 412 Plan 02: Theo layer constants, tag leads, tag miss and claim evidence Summary

One module now holds every 412 pick-list and wording string with the exact design 5.4 text. brain_ask tag leads carry their anchor kind and status, a real tag miss is flagged, and claims carry source kind, holder, conditions and contest. No score, rank or count reaches a projected field or a wording string, and the Theo confidence number no longer reaches the act text.

## Resume note

An earlier session committed the red tests (55937d7c2, 0b1598c6d) and left an uncommitted Task 2 diff. This session checked that diff against design 5.4 (every string, every list, statementTag, tierWords). It matched, and test-412-wording, test-407-theo-sync and test-396 passed on it. It was kept in full and committed as f4686d960. It also held the follow-on re-pins that adding ranking needs (arm 8 key list, the 407 old-build fixture, docs/THEO-CONSUMPTION.md). `.planning/.mindrian/last-cascade.json` is a hook runtime stamp and was not staged.

## What was built

- **lib/core/theo-additive-keys.cjs**: the lists and constants of design 5.4. statementTag returns the draft tag for any draft status, whatever the backing flag says. tierWords ignores counts. pickNamedKeys applies one value rule: ranking is copied only when it is in RANKING_RULES.
- **BIAS_LINE prefix**: the kept prefix is the exact watch template of lib/core/theo-method-context.cjs:83, `Watch for: {warning_sign} Avoid it: {avoidance} ({words}).`. BIAS_LINE appends `{how}{quote}` to it.
- **brain-client _projectGroundingRow**: on a framework or recipe lead with matched_via anchor_text, copy anchor_kind (name, job, description) and anchor_status (ruled, draft) from match.fulltext only when in enum. The key names come from THEO_ANCHOR_MATCH_KEYS.
- **brain-client _meaningBlock**: on anchor_fulltext, `tag_miss: true` only when there is no framework row, no framework or recipe lead, and candidates.fulltext is 0 or absent. The value is read before HYBRID_TOP_KEYS strips it and is never projected. Lexical with anchor_unavailable gives `{search_mode: 'lexical', tag_miss: true, tag_miss_reason}` with reason anchor_index_missing, anchor_query_failed, anchor_read_timeout or other. A vector-only fallback stays exactly `{search_mode: 'lexical'}`.
- **brain-client _projectFrameworkClaims**: source_kinds (anchorLabel enum, at most 2), held_by and contested_by (cap 120, else null), holds_when and not_when (cap 200, omitted when absent). A string over its cap is dropped, not cut. _claimsTarget is unchanged.

## Confidence check (design 5.9): REACHED, removed

Traced path: `_blendConfidence` (lib/core/brain-client.cjs:1756) sets `next_gate.options[].confidence` (:2273). lib/mcp/brain-router.cjs:662 takes options[0].confidence as topConf, and :687 returns it as rec.confidence. lib/mcp/tool-router.cjs printed it as `**Confidence:** NN%` in act, act-chain, act-dry-run and act-swarm. The fix is the new `confidenceLine(rec)` at tool-router.cjs:770, used at :2191, :2208, :2211 and :2222. It returns '' for a Brain-ranked recommendation, source brain or a cached one with provenance.method brain_ask_ranked_options. Internal ordering is unchanged. Leg C3 proves the line has no digit. The envelope's next_gate.options[].confidence is model data, not person text, and was not changed.

## Commits

| Commit | Message |
|---|---|
| 55937d7c2 | test(412-02): red legs (earlier session) |
| 0b1598c6d | test(412-02): dash check with unicode escapes (earlier session) |
| f4686d960 | feat(412-02): pick-lists, wording constants, statementTag, tierWords without counts |
| 4b5ef6b66 | test(412-02): C3 confidence leg; re-pin two 411 legs |
| 316848eb2 | feat(412-02): tag lead anchors, tag miss, claim evidence; no Theo confidence in act text |
| d826da8f9 | test(412-02): red legs for Codex round 1 M1 to M3 |
| 20f2e98a4 | fix(412-02): close Codex round 1 M1 to M3 |
| 34d46f6b0 | test(412-02): red legs for Codex round 2 |
| 33b173a17 | fix(412-02): close Codex round 2 |

## Deviations from Plan

1. **[Rule 1 - plan-directed] tool-router.cjs edited.** It is not in files_modified. The plan's confidence check says to remove the number where it reaches person text, and it did. Commit 316848eb2.
2. **[Rule 3] Two 411 legs re-pinned.** test-411-directive leg 17 and test-fw-claims case 2 pinned the pre-412 shape, which the design changes: tag miss on anchor_unavailable, and claim evidence fields. They were re-pinned so run-all-411 stays at FAILED=0. Commit 4b5ef6b66.
3. **[Rule 2] Codex fixes beyond the plan text.** These are the ranking allowlist, recipe tag lead anchors, and the miss decision on raw rows. Commits d826da8f9, 20f2e98a4, 34d46f6b0, 33b173a17.
4. **Task commits split.** Task 2 and Task 3 each have their own feat commit instead of the plan's single feat commit.
5. **C3 was written after the fix.** It was not run red first. Before the fix, confidenceLine did not exist, so the leg could not pass.

## Codex review

The review file is reviews/412-02-codex.md. Round 1 returned FAIL with 0 Blockers and 3 Majors (M1 to M3). All three were fixed with tests first. Round 2 returned FAIL: M2 and M3 were closed, but M1 was still open because a token rule was not an allowlist, and it added one minor (m1). Both were fixed with tests first in 34d46f6b0 and 33b173a17. Plan 412-02 allows one re-review, so Codex has not re-reviewed the round 2 fixes. Status: fixed with tests, not re-reviewed. No item is UNRESOLVED.

## Verification

- test-412-wording (8 legs), test-412-tag-leads (11), test-412-claims-evidence (6), test-407-theo-sync, test-396-compose-envelope, test-261213-dnf and test-fw-claims all pass.
- run-all-411: PASSED=41 FAILED=0 KNOWN=2.
- Every suite that loads theo-additive-keys, theo-method-context or theo-face passes.
- Other suites that fail did the same at 0b1598c6d in a clean worktree, with the same failure lines. They are recorded in deferred-items.md.
- The grep for em and en dashes found none in the changed files.

## Known Stubs

None. The constants have no consumer yet by design: plans 06, 09, 11, 12 and 15 consume them.

## Threat Flags

None. No new wire call or outbound field. Projections read Theo's own answer.

## Self-Check: PASSED

STATUS: DONE
CHANGED: theo-additive-keys.cjs (lists, constants, statementTag, tierWords, ranking value rule); brain-client.cjs (anchor fields, tag_miss, claim evidence); tool-router.cjs (confidenceLine); three new 412 test files; re-pins in test-407, test-396, 407 fixture, test-411-directive, test-fw-claims; THEO-CONSUMPTION.md.
VERIFIED: the plan acceptance commands; run-all-411 FAILED=0; no new failing suite against the base.
UNVERIFIED: Codex has not re-reviewed the round 2 fixes. The live Theo ranking value was read from the Theo source, not from a live reply.
RISKS: a new Theo order-rule name is dropped until RANKING_RULES gets a line. The act text for a local route still shows a confidence number.
NEXT: plans 412-06, 09, 11, 12 and 15 consume the constants. The owner decides whether to remove the local-route confidence line.
