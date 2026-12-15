---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 08
subsystem: brain-client
tags: [part8, calltool, byte-identity, nest, log-only, jobk]
requires:
  - 412-04 (step R, the nest rules on the wire, nest_not_accepted)
  - 412-05 (callTool opts redirect and toolErrorNull)
  - 412-07 (words-leg tools find_bottlenecks, find_whitespace, persona_card)
  - quick 261215-q02 (lib/core/part8-disposition.cjs RUNTIME_BLOCKS false, _part8Disposition)
provides:
  - callTool front check (own key nest never read or sent, logged nest_not_accepted)
  - _plainSnapshot(value, skipTopKey) and the logged args_not_plain path (one serialization)
  - one guard run with wire true on the deep-frozen object parsed from argsJson
  - _toolsCallBody(toolName, argsJson), one body string for every attempt
  - needsRoom for find_bottlenecks, find_whitespace, persona_card (JOBK-39 spy half)
  - tests/fixtures/412/baseline-requests.json (8 unscoped bodies from 0ac2c2c81) and its capture script
affects: [412-11, 412-14]
tech-stack:
  added: []
  patterns:
    - "decide on the bytes: argsJson once, snapshot = deepFreeze(JSON.parse(argsJson)), body embeds argsJson"
    - "a read-only proxy view over a fresh target hides one key without breaking private fields"
    - "a baseline captured from a git archive of an older commit, compared byte for byte"
key-files:
  created:
    - tests/fixtures/412/capture-baseline.cjs
    - tests/fixtures/412/baseline-requests.json
    - tests/test-412-byte-identity.cjs
    - tests/test-412-calltool-scoped.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-08-codex.md
  modified:
    - lib/core/brain-client.cjs
    - tests/test-412-guard-reserved-order.cjs
decisions:
  - "412-08: classify() does not change its input (it normalizes into a copy), so the guard gets the deep-frozen snapshot itself, not a structuredClone"
  - "412-08: non-plain args serialize once inside {arguments: ...}, so a toJSON gets the key arguments as in the old envelope"
  - "412-08: with a skipped caller nest, callTool applies toJSON once itself (this = caller, key arguments) and serializes through a view that hides nest and a second toJSON"
  - "412-08: brain_write is refused on the raw args by the guard rule (write_blocked unless a zero-key object), so an emptied snapshot or a serialization throw cannot send a write"
  - "412-08: args that JSON.stringify cannot serialize (a cycle, a bigint) return null with no request, the plan-start return value"
metrics:
  duration: 52min
  completed: 2026-12-15
  tasks: 2
  files: 7
requirements-completed: [JOBK-08, JOBK-36, JOBK-37, JOBK-39]
---

# Phase 412 Plan 08: callTool sends the bytes the guard decided Summary

callTool now builds one argument string per dispatch, runs the Part 8 guard once on the frozen object parsed from that string, and sends the same string on every attempt; a caller nest is never read or sent, and non-plain args are logged and sent, never refused (RUNTIME_BLOCKS stays false).

## What changed

- **Front check (JOBK-37).** An own key `nest` on the args is detected with hasOwnProperty (the value is never read). It goes to `_part8Disposition({tool, egress_class: 'nest_not_accepted'}, 'calltool', 'block')`. Default: 1 disclosure line, the call goes on without nest, and a success result carries `egress_disclosure`. With RUNTIME_BLOCKS true: the old sentinel, 0 requests, 0 session inits.
- **_plainSnapshot (JOBK-36).** Plain data is copied from property descriptors (no getter runs). Not plain: an accessor, an own toJSON, a non-enumerable property, a symbol key, another prototype, a function, a symbol, a bigint, NaN, Infinity, a cycle, a non-canonical array index. An undefined own value is skipped, an undefined array element is null (JSON.stringify bytes). Not plain goes to `_part8Disposition(args_not_plain)` and proceeds with one serialization.
- **One serialization on the proceed path.** `JSON.stringify({arguments: args})`, sliced, so toJSON gets the key "arguments" and runs once. With a skipped nest, callTool applies toJSON itself once and serializes through `_withoutNestView` (hides nest and a second top-level toJSON; reads go to the caller object, so private fields work).
- **Nest check on both paths.** A nest that appears only on serialization (a toJSON, a proxy) is removed from the parsed object and logged nest_not_accepted.
- **One guard run, one body.** `snapshot = deepFreeze(JSON.parse(argsJson))` goes to classify with wire true; `_edgeOrBodyOutcome` and the outage empty-payload test also read the snapshot. `_toolsCallBody` embeds argsJson once; the retry loop sends that string (no per-attempt JSON.stringify). An undefined argsJson leaves the arguments key out, as before.
- **needsRoom (JOBK-39).** find_bottlenecks, find_whitespace and persona_card get roomDir, roomStatus and lexiconScope on every call.
- **brain_write.** Refused on the raw args by the guard rule (name contains brain_write, not a zero-key object), with the plan-start sentinel (lexicon_scope included). The q02 carve-out is unchanged.
- **Disclosure slot.** When the belt sets no disclosure, the front-check or args_not_plain disclosure takes the slot, so a success result carries `egress_disclosure` as q02 does.

## Unserializable args (recorded as the plan asks)

At the plan start (19cef8ca7), args with a cycle or a bigint returned `null`: the guard ran, 1 disclosure line was written, a session init ran, and JSON.stringify threw inside the attempt loop, which caught it as a transport failure (no tools/call request). Now: 1 args_not_plain line, then `null` with no session init and no request. The return value is the same. With RUNTIME_BLOCKS true it is the args_not_plain sentinel. A brain_write with such args returns write_blocked, as at the plan start.

NaN and Infinity: no baseline leg sends one (the 8 baseline calls are plain), so the finite-number rule needed no widening.

## Baseline rule (run before Task 1, at 19cef8ca7)

| Suite | Start | End |
|---|---|---|
| tests/test-411-byte-identity.cjs | PASS | PASS |
| tests/test-brain-client-params.cjs | PASS | PASS |
| tests/test-250-transport-retry.cjs | PASS | PASS |
| tests/test-239-query-egress-canary.cjs | PASS | PASS |
| tests/test-c8j-brain-wire.cjs | PASS | PASS |
| tests/test-247-contract-client.cjs | PASS | PASS |
| tests/test-261215-q02-part8-log-only.cjs | PASS | PASS |
| tests/run-all-411.sh | PASSED=41 FAILED=0 KNOWN=2 | PASSED=41 FAILED=0 KNOWN=2 |
| tests/test-412-byte-identity.cjs (new) | B1, B2 PASS before the change | PASS (3/3) |
| tests/test-412-calltool-scoped.cjs (new) | S1 to S4, S2s, S3s red | PASS (22/22) |

Extra sweep after the change, all exit 0: test-412-guard-reserved-order (after the re-pin below), test-412-guard-nest, test-412-guard-words, test-412-guard-schemas, test-412-destination, test-412-claims-evidence, test-412-clinical-off, test-412-file-a-source, test-412-tag-leads, test-412-wording, test-198-local-only, test-36925-brief, test-36925-room-read, test-36925-theo-face, test-396-wire-shape, test-411-meaning-block.

Pre-existing failures seen in the sweep, same failing legs in a clean worktree at 003eb0ee1 (tests only, no code change): test-259-brain-call-errorkind leg 2, test-247-brain-client-403 test 8, test-339-theo-ask-compose leg 7 (all three in deferred-items.md).

One run-all-411 run showed test-3692-theo-verdict V6 (hook spawn p95 under 400 ms) at 875 ms, then 418 ms alone. Two paired runs in a clean worktree at 19cef8ca7 and at HEAD: base p95 275 and 283 ms, HEAD 262 and 326 ms, all PASS. A load-dependent timing leg, not a regression. The final run-all-411 is FAILED=0.

## Acceptance checks

- `grep -c "^const RUNTIME_BLOCKS = false;$" lib/core/part8-disposition.cjs`: 1. `git diff --stat 19cef8ca7 -- lib/core/part8-disposition.cjs scripts/part8-egress-guard-hook.cjs`: empty.
- `grep -c "_plainSnapshot" lib/core/brain-client.cjs`: 3.
- AgentShield scan (`runAgentShieldScan().totalFlagged`): 0.
- No em dash or en dash in lib/core/brain-client.cjs, the 4 new test files and the review file.
- Baseline fixture: `_base` 0ac2c2c81 and 8 body strings.

## Codex review

4 rounds (the plan asked for 1 re-review; rounds 2 and 3 were HOLD with new findings, so the 412-07 precedent of a closure round was followed). Round 4: PASS, no repository-reachable Blockers or Majors. Every Blocker and Major got a red leg first (C1 to C14) and a fix. Tokens: 181,918 over 4 rounds. File: reviews/412-08-codex.md.

Open Minors (not fixed; no repository caller reaches them):
1. The final write promotion keeps the q02 anchored regex; the raw-args rule uses the guard substring rule. A tool named brain_write_batch whose toJSON adds an email proceeds where the plan start refused.
2. brain_write with a zero-key object that serializes to a non-empty write (new Date(0), an empty class with a prototype toJSON) was sent at the plan start and is now refused, because the guard now decides the serialized bytes.
3. With an own nest skipped, a non-callable own toJSON data value is dropped.
4. With an own nest skipped, a toJSON that returns an array with its own toJSON gets that second toJSON applied.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Stale pin] test-412-guard-reserved-order R2 tail**
- **Found during:** Task 2
- **Issue:** R2 pinned that a caller nest (bit on) reaches the guard and is disclosed as nest_not_minted. JOBK-37 removes the caller nest before the guard, so it is now nest_not_accepted and not on the wire.
- **Fix:** Re-pinned the class to nest_not_accepted and added an assertion that the captured arguments hold no nest.
- **Files modified:** tests/test-412-guard-reserved-order.cjs
- **Commit:** d93251ac0

**2. [Rule 1 - Bug] Codex Blockers and Majors, rounds 1 to 3**
- **Found during:** Task 2 review
- **Issue:** a proxy could hide nest from the own-key test; brain_write lost or gained refusals against the plan start; a private-field toJSON broke the copy; toJSON got the key "" instead of "arguments"; a replacer read nest.toJSON; array descriptor gaps; the write sentinel lost lexicon_scope.
- **Fix:** see the review file; red legs C1 to C14, fixes cd16fc94c, e3a17af35, 46de9ff59.
- **Files modified:** lib/core/brain-client.cjs, tests/test-412-calltool-scoped.cjs

**3. [Rule 3 - Tooling] Codex invocation**
- `codex exec review --commit` refuses a custom prompt in codex-cli 0.177.4 (as in 412-04 to 412-07), so each round ran `codex exec -s read-only` with a prompt that reads the commits through git show.

**4. Test structure.** capture-baseline.cjs exports its CALLS list and the fetch recorder, so the byte-identity test makes exactly the captured calls. Request bodies are read from globalThis.fetch (the shared capture server records only parsed arguments and must not be edited). Leg C10 was refined after its red run: a proceeded brain_write carries the planned args_not_plain egress_disclosure (must-have 6), so the return value is compared without that key.

## Known Stubs

None.

## Threat Flags

None. The plan adds no endpoint, no file access and no refusal. T-412-32, T-412-33, T-412-34, T-412-35 and T-412-SW2 are covered by S1 to S6, S2s, S3s and C1 to C14; the switch-true copy lives only in require.cache and is removed in finally.

## Commits

| Commit | Message |
|---|---|
| 003eb0ee1 | test(412-08): baseline request bodies at 0ac2c2c81 and red legs for the callTool snapshot |
| d93251ac0 | feat(412-08): callTool sends the bytes the guard decided (front check, plain snapshot, one guard run, one body) |
| 5d5896bea | test(412-08): red legs for codex round 1 |
| cd16fc94c | fix(412-08): close codex round 1 |
| 108fd97c8 | test(412-08): red legs for codex round 2 |
| e3a17af35 | fix(412-08): close codex round 2 |
| 779e3385a | test(412-08): red legs for codex round 3 |
| 46de9ff59 | fix(412-08): close codex round 3 |
| bdc4e50b8 | docs(412-08): codex review rounds 1 to 4 (round 4 PASS, 4 Minors recorded) |

## Report

STATUS: DONE
CHANGED: lib/core/brain-client.cjs; tests/test-412-byte-identity.cjs, tests/test-412-calltool-scoped.cjs, tests/fixtures/412/capture-baseline.cjs, tests/fixtures/412/baseline-requests.json, tests/test-412-guard-reserved-order.cjs (R2 re-pin); reviews/412-08-codex.md. Commits 003eb0ee1 to bdc4e50b8.
VERIFIED: test-412-byte-identity 3/3, test-412-calltool-scoped 22/22, test-411-byte-identity, 6 transport neighbours and q02 suite exit 0, run-all-411 FAILED=0, AgentShield 0, RUNTIME_BLOCKS false with an empty diff, Codex round 4 PASS.
UNVERIFIED: the live Theo wire (the tests use the local capture server); the 4 Codex Minors are not fixed.
RISKS: callTool is the hottest plugin path; every unscoped body is proven byte-equal for 8 tools only. A brain_write zero-key object that serializes to a non-empty write is now refused (Minor 2).
NEXT: execute plan 412-09.

## Self-Check: PASSED

All 6 files and all 9 commits found.
