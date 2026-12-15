---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 11
subsystem: brain-client
tags: [part8, calltool, nest, job-key, scoped-dispatch, log-only, jobk]
requires:
  - 412-01 (activation, pinnedNestEnums)
  - 412-04 (guard step 1e, check 6 nest_not_minted)
  - 412-05 (roomEligibility, destinationVerdict, _destinationCheckCached)
  - 412-08 (front check, _plainSnapshot, one guard run, one body)
  - quick 261215-q02 (RUNTIME_BLOCKS false, _part8Disposition)
provides:
  - callTool scope decision (channel bit, room rule, pinned job, verified destination; first failure wins)
  - the one nest minting point (crypto.randomUUID per dispatch, nest appended last, shape dropped)
  - _decideBytes (the plan 08 guard run and q02 disposition, re-runnable, with mintedNest)
  - retry re-check with restore of the original bytes; scoped_redirect fallback to unscoped
  - opts.onScope(prov) provenance; recommendChain(problemType, maxSteps, opts) pass-through
  - tests/fixtures/412/scope-fixtures.cjs
affects: [412-12, 412-14, 412-16, 412-20]
tech-stack:
  added: []
  patterns:
    - "scope on the bytes: the front-check argument string is parsed, the shape removed and the minted nest appended, so the restore path re-guards the exact original string and no caller toJSON or getter runs twice"
    - "redirect manual on scoped attempts only; a 3xx is a Part 8 disposition, not a fetch error"
key-files:
  created:
    - tests/fixtures/412/scope-fixtures.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-11-codex.md
  modified:
    - lib/core/brain-client.cjs
    - tests/test-412-calltool-scoped.cjs
    - tests/test-412-destination.cjs
    - tests/test-412-clinical-off.cjs
    - tests/test-412-byte-identity.cjs
decisions:
  - "412-11: a scoped attempt uses redirect 'manual' (not 'error'); a 3xx status is the redirect signal, proven by D13 and D13s against a local node:http 307 server"
  - "412-11: the scope and the restore work on the argument string of the plan 08 front check, not on a second _plainSnapshot of the caller args, so a toJSON or getter still runs exactly once"
  - "412-11: onScope is called only when the scope decision ran (a jobScope on a ranked read); a sentinel returned before the decision (RUNTIME_BLOCKS true) calls no onScope"
  - "412-11: ranked-read args that are not a plain object give the reason args_not_object (unscoped); a shape-packet module load failure gives room_no_state"
metrics:
  duration: about 45 min (2026-12-15T22:10Z to 2026-12-16)
  completed: 2026-12-16
  tasks: 3
  files: 7
requirements-completed: [JOBK-05, JOBK-06, JOBK-08, JOBK-27, JOBK-28, JOBK-32, JOBK-38]
---

# Phase 412 Plan 11: scoped job-key dispatch in callTool Summary

callTool now mints the entry 45 nest block itself, but only for recommend_chain and commands_for_problem_type, and only when the channel bit is on, the room is eligible, the job is pinned and the hosted Theo is attested. Every other path sends the original bytes. Nothing in this plan stops a call. The committed channel bit stays false, so production sends nothing new.

## What changed (lib/core/brain-client.cjs)

- **Scope decision** (`_wantsScope`, `_scopeDecision`). The order is fixed, and the first failure wins: `channel_off`, the roomEligibility reason (`room_unbound`, `room_no_state`, `room_state_malformed`, `clinical_room`), `job_not_pinned`, then `destination_unverified:<code>`. The theo_health read comes last, so a call with no bound room makes no read (K7).
- **Minting** (rule 2, JOBK-28). The function parses the argument string from the plan 08 front check, removes own key `shape` (`shape_dropped`, rule 7) and appends `nest = {section_kind, job_id, request_id}` last. `crypto.randomUUID()` runs once per dispatch, and every attempt sends the same body (S9).
- **`_decideBytes`**. The plan 08 guard run and the q02 disposition moved out of callTool with no change in logic. It passes `mintedNest` to classify on a scoped snapshot only. If the guard blocks a scoped snapshot, the call still goes out with 1 disclosure line. The sentinel returns only with RUNTIME_BLOCKS true (S12).
- **Retry re-check** (T-412-45). Before each retry of a scoped dispatch, the code calls `_destinationCheckCached()`. If the check fails, the original bytes come back (shape included), the guard runs again on a new snapshot, and the rest of the dispatch goes unscoped (D12).
- **Redirect fallback** (T-412-44). A scoped attempt uses `redirect: 'manual'`. A 3xx answer goes to `_part8Disposition({tool, egress_class: 'scoped_redirect'}, 'calltool', 'block')`. By default the dispatch turns unscoped, and the next attempt goes out at once with the default fetch options and uses no retry slot (D13 runs with retryMax 0). With RUNTIME_BLOCKS true the 3xx fails as a transport failure, and the redirect target gets 0 requests (D13s).
- **onScope** (JOBK-06). It is called once per dispatch, after the last attempt, inside try. A rejected promise from it is ignored. `prov` has the 8 design keys and no request_id. Nothing is written to disk. The return value of callTool does not change (S8).
- **recommendChain(problemType, maxSteps, opts)** passes `jobScope` and `onScope` through unchanged. With neither option, callTool gets no third argument, as before.

## Baseline rule (run before Task 1, at 2dc1f18f9)

| Suite | Start | End |
|---|---|---|
| tests/test-412-*.cjs (13 files) | PASS | PASS |
| test-411-byte-identity, test-brain-client-params, test-250-transport-retry, test-239-query-egress-canary, test-c8j-brain-wire, test-247-contract-client, test-c8j-suggest-next-offer, test-36925-theo-ask, test-261215-q02-part8-log-only | PASS | PASS |
| tests/run-all-411.sh | PASSED=43 FAILED=0 KNOWN=2 | PASSED=43 FAILED=0 KNOWN=2 |

No regressions. No new failure, so the plan needed no clean-worktree proof.

## Legs

- test-412-calltool-scoped: 28/28 (S7, S8, S9, S11, S12, S10 added).
- test-412-destination: 25/25 (D10 to D13, D13s added).
- test-412-clinical-off: 10/10 (K6 to K10 added; a local capture server is the hosted origin).
- test-412-byte-identity: 6/6 (B3 to B5 added).
- The Task 2 intermediate commit a52a79c37 passed S7 to S12, K6 to K10 and B3 to B5. Only D12, D13 and D13s failed there; Task 3 made them green.

## Acceptance checks

- `grep -c "crypto.randomUUID" lib/core/brain-client.cjs`: 1.
- `grep -cE "redirect: '(error|manual)'"`: 2. `grep -c scoped_redirect`: 4.
- data/part8-activations.json: job_key_channel false and words_leg false.
- `^const RUNTIME_BLOCKS = false;$`: 1. `git diff --stat 2dc1f18f9 -- lib/core/part8-disposition.cjs`: empty.
- AgentShield `runAgentShieldScan().totalFlagged`: 0.
- No em dash or en dash in brain-client.cjs, the 5 test files, the review file or deferred-items.md.

## Codex review

1 round (owner direction 2026-12-16: at most one round). The round covered both feat commits together, a52a79c37 and 738f6fae1, through `codex exec -s read-only`. Tokens: 52,913. Result: 0 Blockers, 3 Majors, 2 Minors, verdict HOLD on the Majors. Under the owner direction this plan fixed none of them. All 5 are in deferred-items.md under "412 sweep at plan 16":
1. M1: a getter that throws on opts.jobScope or opts.onScope can reject the call with 0 fetches. The defensive read happens once only.
2. M2: the redirect handler awaits the 3xx body before the fallback. A stalled body delays the fallback.
3. M3: the S10 wire scan does not cover the scoped bodies from S12, the destination suite or the clinical suite.
4. M4 and M5: S8 checks only selected prov strings, and the recommendChain docblock is stale.

The owner-proxy table passed every check except M1, M2 and M3. Codex found no bypass of the nest gate. File: reviews/412-11-codex.md.

## Deviations from Plan

1. **[Rule 3 - Tooling] Codex.** The plan asked for `codex exec review --commit` once per feat commit. codex-cli 0.177.4 refuses a custom prompt on that command (the 412-04 to 412-08 precedent). The owner direction also allows only 1 round. So 1 combined round ran through `codex exec -s read-only`. The first run waited on stdin, so it was stopped and run again with stdin closed.
2. **[Rule 1 - Design detail] Restore from the argument string.** The plan text says "rebuild from the original args, run _plainSnapshot". A second _plainSnapshot or serialization of the caller args would run a toJSON or getter twice (plan 08 C-legs). So the restore re-guards the exact string from the front check. The bytes are the same.
3. **Reasons outside the design list.** `args_not_object` is used for ranked-read args that are not a plain object, and `room_no_state` is used when the shape-packet module cannot load. Both are unscoped paths that no caller in the repository reaches.
4. **Shared test helper.** A new file, tests/fixtures/412/scope-fixtures.cjs, holds the seam setup and body filters that the 4 test files use. It is not in the plan file list.
5. **STATE.md.** The orchestrator changed the last_activity line before this plan's state update. The state update below overwrites it.

## Known Stubs

None.

## Threat Flags

None. The plan adds no endpoint and no file access. Its one new outbound field, `nest`, is in the threat register (T-412-43 to T-412-48 and T-412-SW3). The switch-true copy is only in require.cache and is removed in finally (D13s, S12).

## Commits

| Commit | Message |
|---|---|
| dc40d7dd0 | test(412-11): red legs for the scoped dispatch, retries, redirects and clinical outbound bytes |
| a52a79c37 | feat(412-11): callTool scope decision, nest minting, shape drop, mintedNest and onScope |
| 738f6fae1 | feat(412-11): scoped job-key dispatch in callTool with verified destination, retry restore and no redirects (channel still off) |
| de748f64c | docs(412-11): codex review round 1 (0 Blockers; 3 Majors and 2 Minors logged for the plan 16 sweep) |

## Report

STATUS: DONE
CHANGED: lib/core/brain-client.cjs; tests/test-412-calltool-scoped.cjs, test-412-destination.cjs, test-412-clinical-off.cjs, test-412-byte-identity.cjs, tests/fixtures/412/scope-fixtures.cjs; reviews/412-11-codex.md; deferred-items.md. Commits dc40d7dd0, a52a79c37, 738f6fae1, de748f64c.
VERIFIED: the 13 test-412 suites and 9 neighbours exit 0; run-all-411 PASSED=43 FAILED=0 KNOWN=2; AgentShield 0; bits false; RUNTIME_BLOCKS false with an empty diff.
UNVERIFIED: the live hosted Theo wire (every leg uses a local server); Codex M1 to M5 are not fixed.
RISKS: a throwing getter on the optional opts can reject a call (M1). A stalled 3xx body delays the fallback (M2). Neither path is reachable while the channel bit is false, except M1, which needs a hostile opts object.
NEXT: execute plan 412-12; fix M1 to M5 at the plan 16 sweep.

## Self-Check: PASSED

All 4 files and all 4 commits found.
