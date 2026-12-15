---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 07
subsystem: part8-egress-guard
tags: [part8, guard, words-leg, need-text, theo, log-only]
requires:
  - 412-04 (step R, step 0d, the need-text mark, _withoutKey, _isPlainDataObject, _schemaInvalidBlock)
  - 412-01 (activation(), the pin enums persona_hats and persona_archetypes, guard-fixtures.cjs)
  - quick 261215-q02 (lib/core/part8-disposition.cjs: RUNTIME_BLOCKS false, decide())
provides:
  - needTextVerdict(text, {toolName, cap, roomDir, roomStatus, lexicon}) exported, 12 ordered checks
  - WORDS_LEG_TOOLS exported (brain_ask, find_bottlenecks, find_whitespace, persona_card rows)
  - step R route for question or mission on find_bottlenecks, find_whitespace, persona_card (every scope prefix)
  - step 1f (the one decision point for need text); allow class need_text
  - block classes need_text_with_shape, need_text_empty, need_text_script, need_text_over_cap, need_text_confidential, need_text_name; schema_invalid codes hat, archetype, question
  - trippedBy categories for the new codes
affects: [412-11, 412-12, 412-14, 412-15]
tech-stack:
  added: []
  patterns:
    - "a need decision runs right after step R (bit first); its allow returns only after the step 1 scan with the text keys blanked"
    - "content checks read the text as received and its normalized view"
key-files:
  created:
    - tests/test-412-guard-words.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-07-codex.md
  modified:
    - lib/core/part8-egress-guard.cjs
    - tests/test-412-guard-reserved-order.cjs
decisions:
  - "412-07: step 1f runs right after step R, before step 0a, so the words_leg bit check comes before every other rule; its allow returns only after the step 1 scan (T-245-11)"
  - "412-07: needTextVerdict checks 3 to 11 read the raw text and its normalized view (Codex B1)"
  - "412-07: no grammar relaxation at check 12 for a text that needs a script-proof row (Codex B2, D-08 English need)"
  - "412-07: a bound room status without a readable room (no lexicon, no roomDir) fails closed as room_check_unavailable"
metrics:
  duration: 24min
  completed: 2026-12-15
  tasks: 3
  files: 4
requirements-completed: [JOBK-22, JOBK-23, JOBK-39]
---

# Phase 412 Plan 07: Step 1f and needTextVerdict for the words leg Summary

The guard now decides a person's need sentence in one place. A question or mission key on find_bottlenecks, find_whitespace or persona_card is need text, marked or not, and so is a marked shim brain_ask question. While words_leg is false (the committed state), every such payload gets the verdict need_text_inactive. Per the owner rulings of 2026-12-15 that verdict is a record: the hook and callTool send the call and write 1 disclosure line. The old refusal comes back only with RUNTIME_BLOCKS true.

## Baseline (before Task 1, base da4591c5a)

All suites of the plan verify list, plus 3 neighbours, ran before any edit.

| Suite | Start | End |
|---|---|---|
| tests/test-412-guard-nest.cjs | PASS | PASS |
| tests/test-412-guard-reserved-order.cjs | PASS | PASS (R3 re-pinned) |
| tests/test-412-guard-schemas.cjs | PASS | PASS |
| tests/test-361-egress-shapes.cjs | PASS | PASS |
| tests/test-386-typed-theo-allow-arms.cjs | PASS | PASS |
| lib/core/part8-egress-guard.test.cjs | PASS | PASS |
| tests/test-396-bypass-5-theo-tool-arms.cjs | PASS | PASS |
| tests/test-3692-theo-verdict.cjs | PASS | PASS |
| tests/part8-egress-guard-hook.test.cjs | PASS | PASS |
| tests/test-260917-dgf-part8-hook-disposition.cjs | PASS | PASS |
| tests/test-260906-fda-known-tool-shapes.cjs | FAIL | FAIL (same line) |
| tests/test-407-part8.cjs | PASS | PASS |
| tests/test-408-part8.cjs | PASS | PASS |
| tests/test-261215-q02-part8-log-only.cjs | PASS | PASS |
| tests/test-366-guard-navigator-release.cjs | PASS | PASS |
| tests/test-386-job-key-shortcut.cjs | PASS | PASS |
| tests/test-396-bypass-2-sibling-key.cjs | PASS | PASS |
| tests/test-412-guard-words.cjs (new) | n/a | PASS (11 of 11) |

test-260906-fda-known-tool-shapes is on the q02 BASE list. Its one failing line ("find_connections shape under wrong name mcp__plugin_mos_mindrian-brain__find_bottlenecks: must NOT be allow, got generic_question") is byte-identical at start and end. That payload ({from, to}) has no question key, so step R does not route it. No leg of that suite asserted the old find_bottlenecks question allow, so no leg there changed. After the end sweep, tests/test-245-brain-envelope-shape.cjs, tests/part8-egress-e2e-smoke.test.cjs and tests/test-36925-theo-ask.cjs also pass.

## What was built

- **needTextVerdict** (exported). The checks, in order: bit, non-empty string, Latin script only, cap, `_safeAudit` on the string, opaque credential token, protected word, unknown proper name, bound room, room lexicon, pasted text or body by shape, then theoVerdict with the one grammar relaxation. It never calls scanForContent (leg G3 spies on auditQueryObject: 0 calls). Every reason is a constant.
- **WORDS_LEG_TOOLS** (exported, frozen). brain_ask {question, cap 240}; find_bottlenecks and find_whitespace {question, cap 240, limit int 1 to 50 optional}; persona_card {question, mission, cap 200 each, hat pinned required, archetype pinned optional}.
- **Step R route.** An own question or mission key on the three non-ask tools, on every scope prefix, sets needText.
- **Step 1f.** It runs when needText comes from step 0d, the step R route or opts.needText. Checks: bit, tool row, shape key, extra key (name and surname included), closed keys (limit, hat, archetype; an empty pinned set fails every value), at least one text key, then needTextVerdict on each text key in row order. A pass allows class need_text only after the step 1 scan, which runs with the text keys blanked.
- **trippedBy.** need_text_with_shape maps to unexpected_key, need_text_empty to empty_payload, need_text_over_cap to question_too_long; schema_invalid hat and archetype map to param_out_of_range.

No exit, sentinel return or throw was added. lib/core/part8-disposition.cjs, scripts/part8-egress-guard-hook.cjs and lib/core/brain-client.cjs are unchanged (`git diff --stat da4591c5a` on the three files is empty; `RUNTIME_BLOCKS = false` count 1).

## Commits

| Step | Commit | Message |
|---|---|---|
| Task 1 (RED) | 1e1acd134 | test(412-07): red legs for step 1f and needTextVerdict |
| Tasks 2 and 3 (GREEN) | 866543711 | feat(412-07): step 1f and needTextVerdict for the words leg, inert while words_leg is false |
| Codex B1 RED | f58f1ba1c | test(412-07): red leg for codex round 1 B1 |
| Codex B1 GREEN | 9921dc910 | fix(412-07): needTextVerdict checks 3 to 11 also read the normalized text |
| Codex B2 RED | d98b92a57 | test(412-07): red leg for codex round 2 B2 |
| Codex B2 GREEN | 87602b863 | fix(412-07): no grammar relaxation for a need that needs a script row |
| Review file | d6bcdddeb | docs(412-07): codex review rounds 1 to 3 |

Tasks 2 and 3 share one feat commit, as the plan names one feat commit after Task 3.

## Codex review

- Round 1 (866543711, 1e1acd134): HOLD, B1. Checks 7 and 8 read the raw text, but theoVerdict at check 12 reads the normalized text, so a zero-width or fullwidth "secret" reached the grammar relaxation. Fixed in 9921dc910 (leg G2b).
- Round 2: HOLD, B2. The script-proof rows raise private_marker or edge_rule for a Latin-extended protected word ("confidencial") or an accented name, and check 12 relaxed them. Fixed in 87602b863 (leg G2c): no relaxation when any view needs a script row.
- Round 3 (narrow, B2 only): PASS. No open finding.
- Every round confirmed the bit-first rule on every route and prefix, the `_safeAudit` scan, the placement against design 5.1 and T-245-11, and no new runtime refusal.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Step 1f placement**
- **Found during:** Task 3
- **Issue:** The design places step 1f "before step 1d". Placed after the step 1 scan, an email in the need would give content_set, and step 0b would give room_check_unavailable, before the bit check. Must-have 1 needs need_text_inactive for every need while the bit is false.
- **Fix:** step 1f runs right after step R (so before step 1d too). Its blocks return there. Its allow returns only after the step 1 scan, run with the text keys blanked (needTextVerdict scanned them). The step 0a operational and auth allows also skip a need payload. Codex rounds 1 and 2 judged this to meet design 5.1 and T-245-11.
- **Commit:** 866543711

**2. [Rule 1 - Expected re-pin] R3 in tests/test-412-guard-reserved-order.cjs**
- R3 pinned the plan 04 interim rule: the need-text mark does not change the verdict of the question. Plan 04 said plan 07 adds step 1f. Now a marked question goes to step 1f: with no bound room it is room_check_unavailable (check 9); with a bound room and a clean need it allows need_text. The re-pin cites design 5.1 and OR-412-3. The unmarked question keeps today's flow.
- **Commit:** 866543711

**3. [Rule 2 - Critical] trippedBy categories for the new codes** (leg G7). Without them a new class mapped to "a private detail" or a schema_invalid code to unexpected_key. Commit 866543711.

**4. [Rule 1 - Bug] Codex B1 and B2** (see the review section). Commits 9921dc910 and 87602b863.

**5. Codex tool form and a third round.** `codex exec review --commit` refuses a custom prompt in codex-cli 0.177.4, so all rounds ran as `codex exec -s read-only`. The plan names one re-review. Round 2 found a new Blocker, so a narrow round 3 confirmed its fix.

**6. Bound status without a room.** needTextVerdict fails closed (room_check_unavailable) when roomStatus is bound but no lexicon and no roomDir is given. callTool today passes roomDir only for free-form and genericFallback tools, so with the bit on, find_bottlenecks, find_whitespace and persona_card through callTool would get room_check_unavailable until plan 14 passes roomDir for them (design 5.2 step 5). This is inert while words_leg is false.

## Deferred Issues

None new. test-260906-fda-known-tool-shapes stays on the q02 BASE list with the same failing line.

## Known Stubs

None. The guard half is complete. The senders (needTextCall, ask with need_text, the shim schema field) ship in later plans and the activation commit (design 5.11), by plan.

## Threat Flags

None. The changed surface is in the plan threat register (T-412-27 to T-412-31, T-412-SW1). Two notes for later plans:
- The hook's classifyAndCut path (owner ruling 37) can cut a pasted span from a marked shim brain_ask need and allow the rest (need_text). The paste stays local. The shim need sender (plan 14) must cut the same spans. Inert while words_leg is false.
- An accented Latin need (for example "cafe" with an accent) keeps its check 12 block (sprouts_required) after B2. This narrows what can go, by D-08.

## TDD Gate Compliance

RED 1e1acd134 (test) before GREEN 866543711 (feat). Review cycles: RED f58f1ba1c then GREEN 9921dc910; RED d98b92a57 then GREEN 87602b863. No REFACTOR commit.

## Self-Check: PASSED

- FOUND: tests/test-412-guard-words.cjs, lib/core/part8-egress-guard.cjs, reviews/412-07-codex.md.
- FOUND commits: 1e1acd134, 866543711, f58f1ba1c, 9921dc910, d98b92a57, 87602b863, d6bcdddeb.
- Acceptance: the classify probe `{question:'a@b.co'}` on mcp__theo__find_bottlenecks gives block need_text_inactive; `RUNTIME_BLOCKS = false` count 1; empty diff of the three runtime files since da4591c5a; Class O scan totalFlagged 0; no em dash or en dash in the guard, the new test, the re-pinned test or the review file.

STATUS: DONE. Plan 412-07 is complete. Codex round 3 gave PASS.
CHANGED: lib/core/part8-egress-guard.cjs; tests/test-412-guard-words.cjs (new); tests/test-412-guard-reserved-order.cjs (R3 re-pin); reviews/412-07-codex.md. Commits 1e1acd134, 866543711, f58f1ba1c, 9921dc910, d98b92a57, 87602b863, d6bcdddeb.
VERIFIED: test-412-guard-words 11 of 11; the plan verify sweep keeps its start state (only test-260906-fda fails, same line as at base); acceptance probes pass; Codex round 3 PASS.
UNVERIFIED: no live Theo call; no wide sweep beyond the targeted suites; the words_leg bit was never set true outside test seams.
RISKS: an unmarked question or mission on find_bottlenecks, find_whitespace or persona_card now has the verdict need_text_inactive (before: generic_question allow). The call is still sent; the disclosure log gets 1 line per call.
NEXT: plan 412-14 must pass roomDir for the three tools in callTool and cut pasted spans on the need sender before words_leg can turn on.
