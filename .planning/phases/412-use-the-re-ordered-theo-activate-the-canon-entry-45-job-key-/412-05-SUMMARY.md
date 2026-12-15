---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 05
subsystem: part8-egress-guard
tags: [part8, job-key, clinical-rule, room-predicate, verified-destination, theo-health, attestation]
requires:
  - 412-02 (brain-client callTool with opts {signal, retryMax, rateLimitRetries, timeoutMs})
  - quick 261215-q02 (lib/core/part8-disposition.cjs, RUNTIME_BLOCKS false)
provides:
  - "brain-shape-packet readFrontmatterStrict(text) -> {ok, fm} | {ok: false, reason: no_block | skipped_line}"
  - "brain-shape-packet roomEligibility(roomStatus, roomDir) -> {ok} | {ok: false, reason: room_unbound | room_no_state | room_state_malformed | clinical_room}"
  - "brain-client HOSTED_THEO_ORIGIN, destinationVerdict(health, brainUrl) with codes origin, health_unreachable, not_hosted, dirty, not_attested, attestation_sha"
  - "brain-client _destinationCheckCached(): capped theo_health read, one 1500 ms deadline over the whole check, 60 s pass or fail cache, shared in-flight read"
  - "brain-client _resetDestinationForTest({now, hostedOrigin})"
  - "callTool opts.redirect 'error' and opts.toolErrorNull (both off by default)"
  - "tests/fixtures/412/room-fixtures.cjs makeRoom(baseDir, {state, name}), stateWith(lines)"
affects: [412-10, 412-11, 412-14]
tech-stack:
  added: []
  patterns:
    - "a strict twin of a lenient parser: same grammar, the skip becomes a failure"
    - "one deadline over the whole operation with Promise.race and an AbortController"
    - "a shared in-flight promise plus a generation counter so a stale read never fills a reset cache"
key-files:
  created:
    - tests/test-412-destination.cjs
    - tests/test-412-clinical-off.cjs
    - tests/fixtures/412/health-7e28c4ad.json
    - tests/fixtures/412/health-attested.json
    - tests/fixtures/412/room-fixtures.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-05-codex.md
  modified:
    - lib/core/brain-shape-packet.cjs
    - lib/core/brain-client.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/deferred-items.md
decisions:
  - "412-05: roomEligibility and destinationVerdict are verdicts only; they refuse no call. Plan 11 routes any would-be refusal through decide() (owner ruling 2026-12-15, q02)"
  - "412-05: the destination check covers the session init with one 1500 ms deadline; callTool timeoutMs alone covers only the tools/call fetch (Codex M1)"
  - "412-05: a callTool sentinel (own error key) and a non-plain object are health_unreachable; only own properties count (Codex M3, m3)"
  - "412-05: the destination read sets callTool opts.redirect 'error' and opts.toolErrorNull; both are off by default for every other caller (Codex round 2 M3, M4)"
  - "412-05: a non-hosted origin fails origin before any theo_health read; the verdict checks origin first, so the result is the same"
metrics:
  duration: "about 25 min (20:50 to 21:15 +0200, 2026-12-15)"
  completed: 2026-12-15
  tasks: 2
  files: 8
  agent_runs: "1 executor, 2 Codex review rounds (42,791 tokens round 1; round 2 token count in the scratch log only)"
---

# Phase 412 Plan 05: room predicate and verified Theo destination Summary

roomEligibility (a strict STATE.md parse plus the medicine-only clinical rule) and destinationVerdict with a capped, cached, redirect-proof theo_health check. The hosted 7e28c4ad build fails not_attested.

## What was built

- **Room predicate.** `readFrontmatterStrict` parses the block with the same grammar as `readFrontmatter`. A line that `readFrontmatter` skips makes the parse fail. `roomEligibility` returns the first failure in this order: `room_unbound`, `room_no_state` (missing, unreadable or no block), `room_state_malformed`, `clinical_room` (`deriveDomainTag` gives medicine). It does not call the shape packet builder, so an unreadable room and an unknown domain stay separate (A20). Near-synonyms (healthcare, biotech, pharma) are ok. An empty domain with industry medicine is clinical.
- **Verified destination.** `destinationVerdict` checks the origin, then a plain health object, `served_as` hosted, `build_stamp.dirty` false, `nest_no_forwarding.attested` true, and `build_sha` equal to `build_stamp.sha`. `HOSTED_THEO_ORIGIN` is a module constant. A `MINDRIAN_BRAIN_URL` override fails origin, and no read is made (D9f).
- **Cached check.** `_destinationCheckCached` reads `theo_health` with `{signal, retryMax: 0, rateLimitRetries: 0, timeoutMs: 1500, redirect: 'error', toolErrorNull: true}` inside one 1500 ms deadline. It caches a pass or a fail for 60,000 ms. Overlapping checks share one read.

## Fixture source

`tests/fixtures/412/health-7e28c4ad.json` was **recorded** from the live hosted Theo on 2026-12-15 (build_stamp.sha 7e28c4ad5f14f1ba16118588abece1d4f1bcb858, served_as hosted, dirty false, no nest_no_forwarding). It has no `_constructed` key. `health-attested.json` is **constructed** (`_constructed: true`): the recorded payload with sha 43fff39d7e9028a7b0e5f550aebf078053654ee4 and `nest_no_forwarding {attested: true, test: "tests/unit/storage-audit.test.ts", build_sha: same sha}`, which are the field values from Theo `src/mcp/health.ts:561-565`.

## Commits

| Step | Commit | Message |
|---|---|---|
| Task 1 red | 68b71a875 | test(412-05): red legs for the verified destination and room eligibility |
| Task 2 green | 2176badff | feat(412-05): room eligibility with a strict STATE.md parse and the verified Theo destination |
| Codex round 1 red | 680a13898 | test(412-05): red legs for codex round 1 |
| Codex round 1 fix | 3ed2edf03 | fix(412-05): one 1500 ms deadline over the whole destination check, a shared in-flight read, sentinels unreachable |
| Codex round 2 red | c1b0bb05b | test(412-05): red legs for codex round 2 |
| Codex round 2 fix | df3f79041 | fix(412-05): the destination read refuses a redirect and an MCP tool error result |
| Review record | b1c80001f | docs(412-05): codex review resolution after round 2 |
| Deferred items | ac0e33b9e | docs(412-05): record three pre-existing failures proven at c53f2de66 |

## Codex review

Round 1 (HOLD): M1 the 1500 ms cap did not cover the session init; M2 concurrent misses could cache a stale pass; M3 403 and 429 sentinels gave not_hosted and an isError result could pass; m1 to m3 test and contract gaps. Round 2 (HOLD): M1, M2, m1 to m3 resolved; the isError contest was rejected; new M4 a redirected health reply could attest another origin. Each finding was fixed tests first (D9h to D9l). The plan allows one re-review, so round 3 did not run. Full text: `reviews/412-05-codex.md`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Name collision with an existing `_isPlainObject` in brain-client.cjs**
- **Found during:** Codex round 1 fix (leg D7 stayed green for a class instance)
- **Issue:** The first version declared `function _isPlainObject` a second time. Function hoisting made the later, older declaration (line about 3465) win, so the new stricter check never ran.
- **Fix:** The plan 05 helpers are now `_destStripSlash`, `_destPlainObject`, `_destOwn`. Each new name has 1 declaration.
- **Commit:** 3ed2edf03

**2. [Rule 2 - Critical] Whole-check deadline, shared in-flight read, sentinel and redirect handling (Codex M1 to M4)**
- **Issue:** The plan text passes `timeoutMs: 1500` to callTool. That timer does not cover the session init. The plan did not name concurrent misses, transport sentinels, isError results or redirects. Each one could cache a wrong verdict or exceed the 1500 ms budget of T-412-21.
- **Fix:** `_destinationHealthRead` (one deadline), `_destInflight` with `_destGeneration`, own-property and plain-object checks, and two opt-in callTool options (`redirect: 'error'`, `toolErrorNull: true`). Both options are off by default. Plain callTool keeps its contract (D9l last assert).
- **Files:** lib/core/brain-client.cjs, tests/test-412-destination.cjs
- **Commits:** 680a13898, 3ed2edf03, c1b0bb05b, df3f79041

**3. [Rule 2] Origin short-circuit**
- `_destinationCheckCached` makes no theo_health read when the origin fails. The verdict checks origin first, so the result is the same, and a non-hosted override gets no request (D9f).

**4. Codex tool form**
- `codex exec review --commit` refuses a custom prompt in codex-cli 0.177.4 (same as 412-04). Both rounds ran as `codex exec -s read-only` with a prompt that reads the commits through git show.

### The no-block ruling (quick 261215-q02)

Plan 05 text says the predicate "fails closed" and the check "refuses" a build. Both functions return verdicts only. Neither refuses a call, and neither calls decide(). Plan 11 (already revised in ef3d18631) uses the verdicts to decide what a call carries and routes any would-be refusal through `_part8Disposition` and decide(). No code change was needed here for the ruling.

## Verification

- `node tests/test-412-destination.cjs`: 20 pass, 0 fail (D1 to D8, D9a to D9l).
- `node tests/test-412-clinical-off.cjs`: 5 pass, 0 fail (K1 to K5).
- `tests/test-396-shape-packet.cjs` (the only shape-packet suite): pass.
- Neighbours pass: all tests/test-412-*.cjs, test-261215-q02-part8-log-only, test-c8j-brain-wire, test-brain-client-params, test-247-contract-client, test-250-transport-retry, test-259-brain-client-429, test-259-refusal-rate-limited, test-363-filing, test-261118-x1g-multilingual-typed-proof, test-396-loop-l1-wire-bytes, test-396-typed-shape-arm, test-396-wire-shape.
- The 7e28c4ad acceptance one-liner exits 0. `grep -c buildShapePacket lib/core/brain-shape-packet.cjs` is 6 at HEAD and at the base. No em dash or en dash in the touched files.
- `bash tests/run-all-411.sh`: PASSED=41 FAILED=1 KNOWN=1. The 1 failure is test-339-theo-ask-compose (signature 'tripped_by' not found). Its output is identical in a clean worktree at c53f2de66, so it is pre-existing (deferred-items.md). The plan criterion FAILED=0 is not met for this reason only.

## Deferred Issues

Three pre-existing failures, each proven with identical output in a clean worktree at c53f2de66: test-339-theo-ask-compose leg 7 (run-all-411 KNOWN signature needs a re-pin), test-261006-0hl-close-loop-cli leg A, test-259-brain-call-errorkind leg 2. See deferred-items.md.

## Known Stubs

None. callTool does not use the new functions yet; plan 11 wires them (planned, not a stub).

## Threat Flags

None. The two new callTool options narrow behaviour (they only turn a reply into null) and are off by default. theo_health is a generic read with no room data.

## Self-Check: PASSED

STATUS: DONE
CHANGED: lib/core/brain-shape-packet.cjs, lib/core/brain-client.cjs, tests/test-412-destination.cjs, tests/test-412-clinical-off.cjs, tests/fixtures/412/{health-7e28c4ad.json, health-attested.json, room-fixtures.cjs}, reviews/412-05-codex.md, deferred-items.md; commits 68b71a875, 2176badff, 680a13898, 3ed2edf03, c1b0bb05b, df3f79041, b1c80001f, ac0e33b9e
VERIFIED: the two plan tests green (20 and 5 legs); 19 neighbour suites green; run-all-411 FAILED=1 (pre-existing, proven at c53f2de66)
UNVERIFIED: no Codex round 3 on the round 2 fixes (the plan allows one re-review); no live attested Theo exists yet, so the pass path is proven only on a constructed fixture
RISKS: the run-all-411 KNOWN signature for test-339 is stale, so that runner reports FAILED=1 until it is re-pinned
NEXT: re-pin the test-339 KNOWN signature in tests/run-all-411.sh, then run plan 412-06
