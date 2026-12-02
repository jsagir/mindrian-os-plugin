---
phase: 406-larry-skeleton-cut-1
kind: plan index (planning documents only; no code change)
date: 2026-11-28
source: "LARRY-EXTENDED-PHASE-MAP.md r3 (sections 6.1, 7, 8, 10, 12) and CUT-1-SCOPE.md rows 26 to 30"
rulings: "OR-39, OR-47, OR-53, OR-57, OR-62, OR-63, OR-64, OR-65, OR-67 (405-CONTEXT.md lines 98 to 143)"
marks: "PROVEN = read or run in the planning step. CITED = another file says it. UNVERIFIED = not run. GUESS = inference."
protocol: "$HOME/.claude/protocols/agent-interaction-protocol.md applies."
---

# Phase 406: the Larry items of cut 1

## Order

1. P1 (pins) after F1 merges. Then P2 is applied to 404-04 before its Task 0.
2. P3 then P4 on one branch (`work/406-voice`), after P1.
3. P5 (r3) on the 400.5 lane, after plan 04 and its census. Goldfish rounds 3 and 4 are resolved. P5 ships the local pick only; the Theo validation is deferred to cut 2. P5 ships with the switch `MINDRIAN_INTENT_MATCH` off. Then 400.5 plan 05 once, with 1 extra contention arm with the switch on. Then the 400.5 lane and P5 merge together. If plan 05 fails, cut 1 ships without the 400.5 lane and without P5.

P3 and P5 share no file (PROVEN by the `files_modified` lists). P4 and P5 share no file. P1 and P5 share no file.

## Plans

| Plan | Base | Gate | files_modified | Owner items | CUT-1-SCOPE row |
|---|---|---|---|---|---|
| 406-P1 pin repair | New branch `work/406-p1` from the stage tip after F1 merges | G-402 (line 99 `run`, a voice-first `run` line); tests/run-all-3696.sh; tests/run-all-359.sh | tests/test-359-prose-budget.cjs; tests/test-3696-voice-first-budget.cjs; tests/run-all-402.sh; tests/run-all-261127-bnd.sh | none | 26 |
| 406-P2 404-04 correction | The planning branch work/405-desktop | The plan check of 404-04 again | .planning/phases/404-theo-recipes/404-04-PLAN.md | none (the 404 plan owner applies it) | 27 |
| 406-P3 loaded voice probe | New branch `work/406-voice` from the stage tip with F1 and P1 | G-402; tests/test-261125-runtime-core-forced-style.cjs; tests/test-3696-rubric-eval.cjs; the byte cap leg | output-styles/destijl.md; scripts/eval-larry-voice.cjs; tests/test-3696-rubric-eval.cjs; tests/test-261125-runtime-core-forced-style.cjs; evals/larry-voice/README.md; new run records | the credential for isolated probes (NEEDS_HUMAN) | 28 |
| 406-P4 voice mark rule and log | The tip of `work/406-voice` after P3 | G-402 (with the new P4 line); tests/test-406-voice-mark-log.cjs; the caller tests of lib/hmi/turn-text.cjs | output-styles/destijl.md; lib/hmi/turn-text.cjs; lib/hmi/voice-style-log.cjs; scripts/check-voice-style.cjs; tests/test-406-voice-mark-log.cjs; tests/fixtures/406/voice-mark-turns/; tests/run-all-402.sh | the owner drives 40 live turns | 29 |
| 406-P5 intent classifier (r3) | New branch `work/406-p5` from the 4005 tree tip after plan 04 and its census | G-4005 (with the P5 line) and CENSUS_COMPARE OK of 400.5-04-after-census.txt against 406-P5-after-census.txt; the 23 pin tests of map 8.1; tests/run-all-402.sh; tests/run-all-395.sh | lib/core/intent/job-match.cjs; lib/core/intent/stop-words.cjs; data/method-problem-types.json; scripts/intent-classifier.cjs; lib/core/feyminto/next-move.cjs; lib/core/navigation-engine.cjs; lib/core/navigation-engine-offer.cjs; lib/core/section-ruling-candidates.cjs; lib/mcp/tools/sensors.cjs; tests/test-larry-intent-match.cjs; tests/fixtures/406/intent-match/; tests/run-all-400.5.sh | Goldfish rounds 3 and 4 resolved (406-P5-GOLDFISH-R3-RESOLUTION.md); the owner reads the held-out set before Task 5; the switch-on commit is a later owner item | 30 |

## The first failing test of each plan

- P1: tests/test-359-prose-budget.cjs (2 B5 legs) and tests/test-3696-voice-first-budget.cjs (V7), red on the F1 tree at b06180ac2 (PROVEN in the planning step).
- P2: none (a plan text change). The proof is the 404-04 plan check.
- P3: leg E2t of tests/test-3696-rubric-eval.cjs (`cell_unknown` before the script change).
- P4: tests/test-406-voice-mark-log.cjs (new; red before the detector change).
- P5: tests/test-larry-intent-match.cjs (new; red before each task).

## Rules for every build plan

- Temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME for every test, script and gate; the Brain address at a closed loopback port.
- No em dash, no en dash, no spaced double hyphen.
- No push. No merge. The main session merges a lane after its gate passes and runs the gate again on the stage tip.
- Each builder answers the 4 OR-47 points in its SUMMARY before the first edit.
- Builders run through Codex. Codex cannot write git metadata in a linked worktree, so a builder cannot commit. The orchestrating session (not Codex) commits each task by explicit path: `git add -f -- <paths>; git commit -m "<msg>" -- <paths>`.

## Open items for the owner

- NEEDS_HUMAN (P3, P4): a credential by variable name (CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY) for the isolated probes and the claude judge. Both are unset in the planning session (PROVEN).
- P4: 40 interactive turns driven by the owner (20 gate, 20 non-gate).
- P5: the owner reads and approves the held-out set before the held-out score (Task 5). Tasks 2 to 4 use the development set and do not wait.
- P5: the switch-on commit (default `on`) is a later owner item, after the held-out gate passed and the owner read the result.
- P5: the owner can overrule the O-C deviation (the Theo validation deferred to cut 2; map 8.3 item 6, round 4 N1).
- P5: 400.5 plan 05 needs 1 extra contention arm with `MINDRIAN_INTENT_MATCH=on`; the 400.5 plan owner applies that patch to 400.5-05-PLAN.md (it is in the 4005 tree, read only for this step).
- O-D (map section 12) stays open; it does not block a plan.
