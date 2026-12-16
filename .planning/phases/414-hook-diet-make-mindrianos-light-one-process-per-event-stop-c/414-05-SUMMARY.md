---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 05
subsystem: voice-reminder
tags: [OR-414-7, OR-414-1, 414-T8, cadence, VERSION-8]
requires: ["414-03", "414-04"]
provides: ["nc counter in the turn marker", ".compact reset", "TURN_PROMPT_INDEX", "shouldEmitVoiceReminder(text, env, ctx)", "larry-identity VERSION 8"]
affects: ["414-06", "414-07", "414-08"]
key-files:
  modified: [lib/hmi/larry-identity.cjs, scripts/userprompt-dispatch.cjs, scripts/intent-classifier.cjs, scripts/sessionstart-coordinator.cjs, tests/test-414-voice-cadence.cjs, tests/test-3696-voice-reminder.cjs, tests/test-400.4-hook-budget.cjs, tests/test-400.5-dispatch-notes.cjs, tests/helpers/hook-weight-414.cjs]
decisions:
  - "emitVoiceReminder reads the mode file through the same resolver as its writer; .compact uses the markerPath resolver."
  - "test-400.4-hook-budget K5 gets a room cwd; other fixtures already bind a room."
metrics: {completed: "2026-12-16", tasks: 3, files: 9}
---
# Phase 414 Plan 05: Voice reminder cadence Summary

The per-turn voice line now goes only to room sessions: non-command prompts 1, 6, 11, 16 (promptIndex % 5 === 1) and the first prompt after a compact. Mode every (414-04 revert) or MINDRIAN_VOICE_REMINDER=every gives every room prompt; =0 turns it off. larry-identity VERSION 8 splits old and new rows for the revert. T8 per 20 turns: no room 0 lines / 0 tokens; room 4 lines / 300 tokens (measured).

Commits (work/414-hook-diet): 268f803de test (C1-C9 red), e8488aaab refactor (plumbing: nc, .compact, promptIndex, room resolved once before the voice line), 4d443487a feat (rule, VERSION 8, re-pins).

## Signature chain
1. beginTurn resets nc on <sid>.compact (file deleted); nc advances only for non-blank, non-slash prompts.
2. main passes runOpts {promptIndex}; dispatch merges it; intent-classifier sets TURN_PROMPT_INDEX.
3. runTurn resolves machineWideDir, sessionId and roomDir once; the duplicate resolution is deleted.
4. emitVoiceReminder({roomBound, promptIndex}) runs before GRAPH FINDINGS.
5. sessionstart-coordinator reads stdin when not a TTY; on source compact with a SAFE_SESSION_RE id it writes the empty .compact file (only writer).

## Verification
- test-414-voice-cadence 19/0; test-3696-voice-reminder 34/0; test-3696-identity-parity 28/0; userpromptsubmit-integration 15/15; test-400.4-cold-start-replay 13/0; test-400.4-hook-budget and test-400.5-dispatch-notes ALL PASS; test-3696-voice-log-denominator 48/0; test-198-adapter-budget 11/11.
- run-all-400.5: 5 pass, 1 fail (400.4 sub-suite 100/7, known 5); failure lines unchanged across tasks; test-400.4-one-voice V2-V6, H2-H4 fail the same at base 839fc9988.
- Coordinator 265 lines; build-connector-registry --check exit 0; no em or en dash.
- Ledger: shipped +400 -308 (plan delta +81 -25).

## Deviations
1. [Rule 3] test-3696-voice-reminder B4c/B7c re-pinned in Task 2 (signature change).
2. test-400.5-dispatch-notes M8: nc added to marker keys.
3. [Rule 1] hook-weight-414 T8 ran both legs in one session id; each leg now has its own; measureT8 exported.
4. C5 passed at red (old rule already emitted first); C5 requires the GRAPH FINDINGS block.

## Deferred
- tests/test-114-turn-1-voice.sh runs a live claude with the real HOME and wrote ~/.mindrian/voice-reminder-mode.json (deleted after). Not hermetic.
- An empty .compact file of a session with no later prompt is never pruned.

## Risks
- Room resolution sits inside the 200 ms findings budget; C5 can flake under load.
- The coordinator blocks if a caller never closes stdin (all test spawns pass input or /dev/null).
- Behaviour change (intended, OR-414-7): no-room CLI sessions get no voice line.

UNVERIFIED: Desktop Code local and Cowork; live 20-host load; base run of full run-all-400.4.
Self-Check: PASSED.
