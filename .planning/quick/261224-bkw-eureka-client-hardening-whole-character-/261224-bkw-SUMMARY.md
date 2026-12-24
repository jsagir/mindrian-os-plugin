---
phase: quick-261224-bkw
quick_id: 261224-bkw
plan: 01
subsystem: eureka-client
tags: [eureka, mcp-client, wording, unicode]
status: complete
completed: 2026-12-24
canon_parts: [7, 8, 9, 11]
requirements: [BKW-WHOLE-CHARACTERS, BKW-UNREADABLE-REQUEST, BKW-KEPT-SESSION, BKW-REFUSAL-MESSAGE]
key-files:
  created:
    - lib/core/safe-slice.cjs
    - tests/test-374-bkw-whole-characters.cjs
    - tests/test-374-bkw-unreadable-request.cjs
    - tests/test-374-bkw-kept-session.cjs
    - tests/test-374-bkw-refusal-message.cjs
  modified:
    - lib/core/session-context-envelope.cjs
    - lib/core/navigation/engine-projection.cjs
    - lib/core/room-path-containment.cjs
    - lib/mcp/eureka-tool-contract.cjs
    - lib/mcp/tools/eureka-capability-jobs.cjs
    - lib/mcp/tools/eureka-capability-run.cjs
    - lib/mcp/tools/eureka-graph-analyze.cjs
    - lib/mcp/tools/eureka-graph-discovery-signals.cjs
    - tests/test-374-pair-screen-approval.cjs
    - docs/integrations/mindrian-eureka-engine.md
    - CHANGELOG.md
    - .planning/STATE.md
decisions:
  - The sentence of part B is said only for a rejected call with code -32700 or -32600; every other failed pair-screen start stays start_unknown
  - onerror ends a held session only for 4 dead-pipe codes; onclose always ends it
  - A known typed need is checked on the text and on the structured message before any engine sentence is shown
---

# Quick 261224-bkw: Eureka client hardening Summary

Four changes on the client side of the Eureka bridge: whole-character cuts, one true sentence for a request that the engine could not read, a held job that survives an unreadable reply, and a readable refusal. Not pushed, not released.

## Commits

| Part | Commit | Content |
|------|--------|---------|
| A | 59cce8621 | the cut helper moves to lib/core/safe-slice.cjs; 7 cuts use it; half of a pair in a stored property becomes U+FFFD |
| B | 4809b7843 | engine_request_unreadable with the fixed sentence, on every one-shot route and on a start |
| C | 9d0f5dcb5 | onerror drops a held job only for a dead pipe |
| D | 767bca38e | engineRejection: one isError branch for both decoders |
| documents | the commit of this file | engine guide, CHANGELOG lines, STATE.md row, plan and summary |

The dist bundles did not change (test-234-dist-bundle exit 0), so there is no bundle commit.

## Failing output before the code

| Test | Failed before the code | Passed before the code |
|------|------------------------|------------------------|
| whole-characters | A1, A2, A3 (transform has length 1000), A4, A5 (string 0 ends with half of a pair), A7, A8 (the helper file is missing) | A6 |
| unreadable-request | U1 and U3 (engine_unavailable, "The engine did not start."), U2, U4, U5 | U6, U7, U8 |
| pair-screen-approval | U9 (start_unknown, expected engine_request_unreadable) | U10, run from a temporary copy without U9, because U9 stops that file |
| kept-session | K1, K3 (dropped before onclose), K5, K6 (real child), K7 | K2, K4 |
| refusal-message | R2 (the message is the JSON text), R3 (need in the structured message only), R4 | R1, R5, R6 |

All legs pass after the code.

## Suites against the base

| Command | Base at 3da4fa24f | After |
|---------|-------------------|-------|
| run-all-374.sh | 21 pass, 0 fail, 1 skipped | 25 pass, 0 fail, 1 skipped (the 4 new files) |
| run-all-387.sh | 12 pass, 1 fail (I1), 1 skipped | the same, the same red leg I1 |
| run-all-400.4.sh | 99 pass, 8 fail, 5 known | 100 pass, 7 fail, 5 known; no new red; 400-3-legacy-cascade-steps passed this time (cause not examined) |
| run-all-366.sh | no base in the plan | 81 pass, 0 fail, 0 skipped, 1 known (pin 355 direction agreement) |
| test-402-session-start-cap | 10 pass, 1 fail (S14) | exit 1, the only red leg is S14 |
| each test in the verify lines of tasks 1 to 5 | exit 0 where the plan gives a base | exit 0 each |
| connector registry, render coverage and tool honesty checks | OK where the plan gives a base | exit 0 each |

The suites ran on the 4 code commits, with the guide and the CHANGELOG lines in the working tree.

## Open items, left as they are

1. **A waiting call stays open until its deadline.** When an error reply with no usable id arrives while a call waits, that call now waits for its own answer or its deadline (15 minutes by default). Before part C the eviction ended the call at once, together with the job.
2. **A lifecycle call with one of the 2 codes frees the busy guard.** A status, result or cancel call that fails with -32700 or -32600 marks the session unreachable. The guard then allows a second engine child while the job may still run.

## What the plan got wrong

- The plan lists K1, K3, K5 and K6 as failing before the code. K7 fails too: its child writes the same reply first, so the old code dropped the job before the child was ended.
- The plan expects U10 to pass before the code in the same file. U9 stops the file first, so U10 needed a separate run.
- The verify lines of the plan held a home path, which verification step 6 of the plan forbids. The path was removed from the plan before its commit. The commands run from the repository root.

## Deviations from Plan

- **Commit trailer.** The brief named another model in the co-author line. The commits name the model that did the work (Claude Opus 5.6), as the attribution setting of this session states.
- The control characters that part D replaces include the C1 range (U+0080 to U+009F).
- Nothing else. No product behaviour was changed outside the plan.

## UNVERIFIED

- The promise that the engine starts nothing for a request line that it answers with -32700 or -32600. The real engine was not run. U7 proves only the client half: a reply rejects a call only by the id of that call.
- A real dead pipe. K4 calls the handler with the 4 codes. The planner saw EPIPE with a real child; this run did not repeat it.
- K6 and K7 on Windows. They are skipped there.
- A live conversation in which Larry shows the new sentence.

## Phase 6 critical path

The plugin candidate of the services hub is already part of main, and `integration/theo-handoffs` holds no commit that main does not have. The task keeps the approval card, the single dispatch and the receipt check after an uncertain start. It narrows start_unknown only for the 2 codes above.

## Self-Check: PASSED

The 4 code commits are in `git log` and the created files exist. No push, no release, no version change, no tag.
