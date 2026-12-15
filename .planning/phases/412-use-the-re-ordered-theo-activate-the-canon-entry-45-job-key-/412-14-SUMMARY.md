---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 14
subsystem: brain-client
tags: [part8, words-leg, need-text, theo, log-only, inert]
requires:
  - 412-07 (needTextVerdict, step 1f, WORDS_LEG_TOOLS)
  - 412-11 (callTool scope decision, _decideBytes, onScope)
  - 412-05 (roomEligibility)
  - quick 261215-q02 (lib/core/part8-disposition.cjs: RUNTIME_BLOCKS false, decide())
provides:
  - callTool opts.need_text (room predicate first, needText to the one guard run)
  - needTextCall(tool, fields) exported (design 4.6 copy rules, paste cut)
  - ask(question, {need_text: true}) path (_askNeedText; answer handling in _finishAsk)
  - tests/test-412-words-callers.cjs (WC1 to WC6, WC1s), tests/test-412-no-words-surface.cjs (NS1, NS2), K11 in tests/test-412-clinical-off.cjs
affects: [412-15, 412-16, words_leg activation commit]
tech-stack:
  added: []
  patterns:
    - "a need-text would-be refusal goes to _part8Disposition (sites calltool and ask_gate); the sentinel returns only with RUNTIME_BLOCKS true"
key-files:
  created:
    - tests/test-412-words-callers.cjs
    - tests/test-412-no-words-surface.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-14-codex.md
  modified:
    - lib/core/brain-client.cjs
    - tests/test-412-clinical-off.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/deferred-items.md
decisions:
  - "412-14: needTextCall cuts pasted spans in question and mission with _cutPasteForTheo before the wire (the 412-07 carry), and adds the paste-cut disclosure to a success result"
  - "412-14: ask(question, {need_text: true}) ignores opts.shape; no shape rides on the need path, also with MINDRIAN_BRAIN_SHAPE=1 (leg WC2)"
  - "412-14: ask() answer handling moved to _finishAsk with no change in logic, so the need path composes its answer the same way"
metrics:
  duration: 15min
  completed: 2026-12-16
---

# Phase 412 Plan 14: Inert words-leg callers Summary

callTool need_text with the room predicate before the guard, needTextCall with the design 4.6 copy rules and a paste cut, and the ask need_text path. Every check is proceed-and-log through _part8Disposition, and words_leg stays false.

## Baseline (before Task 1, base 5dbe7ebb0)

| Suite | Start | End |
|---|---|---|
| tests/test-412-*.cjs (16 files at start) | PASS | PASS |
| tests/test-412-words-callers.cjs (new) | n/a | PASS 7/7 |
| tests/test-412-no-words-surface.cjs (new) | n/a | PASS 2/2 |
| tests/test-412-clinical-off.cjs | PASS 10/10 | PASS 11/11 (K11 added) |
| tests/test-411-byte-identity.cjs | PASS | PASS |
| tests/run-all-411.sh | PASSED=43 FAILED=0 KNOWN=2 | PASSED=43 FAILED=0 KNOWN=2 |
| neighbours: test-36925-theo-ask, test-brain-client-params, test-261215-q02-part8-log-only, test-250-transport-retry, test-c8j-brain-wire, test-239-query-egress-canary | n/a | PASS |

No regression. No new failure, so the plan needed no clean-worktree proof.

## What changed (lib/core/brain-client.cjs)

- **callTool opts.need_text.** `_needTextPrecheck` runs before the snapshot: a jobScope beside the mark gives need_text_refused (the scope is ignored: no nest, no onScope call); roomEligibility on `_resolveEgressRoomDir()` gives need_text_room (room_unbound, room_no_state, room_state_malformed) or need_text_clinical (clinical_room). Each code goes to `_part8Disposition(..., 'calltool', 'block')`. By default the call goes on; with RUNTIME_BLOCKS true the sentinel returns with no request and no guard run (WC4 guard spy: 0 runs). The one guard run gets `needText: true` and the room inputs.
- **needTextCall(tool, fields)** (exported). find_bottlenecks and find_whitespace: question (string) and limit (integer only). persona_card: hat, archetype, question, mission, in that key order. name, surname, shape and need_text are never copied. Each field is read once. question and mission get the paste cut. Any other tool: need_text_refused to _part8Disposition, then callTool(tool, fields) unmarked.
- **ask(question, {need_text: true})** goes to `_askNeedText`: the room predicate, the paste cut, `guard.needTextVerdict` (cap 240) in place of `_typedFreeformGate`, each failure to `_part8Disposition(..., 'ask_gate', ...)`, then `callTool('brain_ask', {question}, {need_text: true})`. No shape. Without the flag, ask() runs as before (run-all-411 and test-411-byte-identity green).

## Legs

- WC1: bit off, 8 need-text calls times 2 texts (one with an email): 1 tools/call each, a need_text_inactive proceeded line each, no need_text and no shape key on the wire.
- WC1s: switch true: every call returns need_text_inactive with 0 HTTP requests.
- WC2 (JOBK-30): bit on: the hook classify allows need_text; the simulated shim handler reaches the wire with exactly {question} and writes 0 lines; needTextCall bodies match design 4.6 (key order checked; name, surname, shape, a string limit never copied).
- WC3 (JOBK-39): passed at red (the guard route from plan 07 and the room inputs from plan 08); kept as the end-to-end pin.
- WC4, WC5, WC6 and K11 as in the plan behavior list. WC6 is new (the 412-07 paste-cut carry).
- NS1 and NS2 passed at red (exit 0). They guard against regressions.

## Acceptance checks

- `^const RUNTIME_BLOCKS = false;$`: 1. `git diff --stat 5dbe7ebb0` on part8-disposition.cjs, the shim, the three commands, the Larry skill and the hook: empty.
- data/part8-activations.json: words_leg false, job_key_channel false.
- AgentShield runAgentShieldScan().totalFlagged: 0.
- No em dash or en dash in brain-client.cjs, the 3 test files, the review file or deferred-items.md.

## Codex review

1 round (owner speed rule), `codex exec -s read-only` on 7d1049a2e and 33324f136, 50,527 tokens. 0 Blockers, 1 Major, 2 Minors, verdict HOLD on the Major. Logged in deferred-items.md under "412 sweep at plan 16":
- M12: a direct `callTool(tool, args, {need_text: true})` sends every caller field (name, surname, shape included); only needTextCall applies the 4.6 copy rules. The guard logs it. No production caller marks a need in 412.
- M13: K11 covers only an explicit medicine room.
- M14: the disclosure legs check existence, not count and site.
Codex confirmed: no new refusal outside _part8Disposition, the room predicate runs before the guard, 0 requests with the switch true, no model surface.

## Carries

- 412-07 NEXT: roomDir for the three tools was already passed since plan 08; plan 14 adds the room inputs for every need_text call. The paste cut now runs in needTextCall and in the ask need path. Closed for 412.
- 412-13 M9 (no medicine check in the guard sentence check): every plugin need sender now runs roomEligibility first (K11), but the hook path still has no medicine check. Kept open for the sweep.

## Commits

| Commit | Message |
|---|---|
| 33324f136 | test(412-14): red legs for the inert words-leg callers and the no-surface rule |
| 7d1049a2e | feat(412-14): inert words-leg callers (callTool need_text, needTextCall, ask need_text) behind words_leg false |
| e85ec2b8b | docs(412-14): codex review round 1 (0 Blockers; 1 Major and 2 Minors logged for the plan 16 sweep) |

## Deviations from Plan

1. **[Rule 2 - Carry] Paste cut in needTextCall and leg WC6.** The 412-07 NEXT asked the need sender to cut pasted spans. The plan text names the cut only for ask(). needTextCall now cuts question and mission too. Commit 7d1049a2e.
2. **[Rule 1 - Structure] _finishAsk.** The answer handling of ask() moved into `_finishAsk` with no logic change, so the need path reuses it.
3. **[Rule 3 - Tooling] Codex form.** `codex exec -s read-only` with stdin closed, as in 412-04 to 412-13.
4. **WC5 extra case.** WC5 also checks a ranked read (commands_for_problem_type) with the channel bit on and an attested destination, where a jobScope would mint a nest: with need_text no nest is sent and onScope is not called.

## Known Stubs

None. The words leg is built and off by design; the activation commit (shim field, skill rule, command calls) stays outside 412 (design 5.11).

## Threat Flags

None outside the register. M12 is T-412-60 on a direct marked call (logged, not reachable from a production caller in 412).

## TDD Gate Compliance

RED 33324f136 (test) before GREEN 7d1049a2e (feat). No REFACTOR commit.

## Self-Check: PASSED

- FOUND: tests/test-412-words-callers.cjs, tests/test-412-no-words-surface.cjs, reviews/412-14-codex.md, lib/core/brain-client.cjs.
- FOUND commits: 33324f136, 7d1049a2e, e85ec2b8b.

STATUS: DONE
CHANGED: lib/core/brain-client.cjs; tests/test-412-words-callers.cjs (new); tests/test-412-no-words-surface.cjs (new); tests/test-412-clinical-off.cjs (K11); reviews/412-14-codex.md; deferred-items.md. Commits 33324f136, 7d1049a2e, e85ec2b8b.
VERIFIED: 18 test-412 suites PASS; test-411-byte-identity PASS; run-all-411 PASSED=43 FAILED=0 KNOWN=2; 6 neighbour suites PASS; acceptance greps and AgentShield 0.
UNVERIFIED: no live Theo call; the words_leg bit was never true outside test seams.
RISKS: a direct marked callTool sends caller fields such as name and shape (M12, logged); no production caller marks a need in 412.
NEXT: execute plan 412-15; fix M12 to M14 and M9 at the plan 16 sweep.
