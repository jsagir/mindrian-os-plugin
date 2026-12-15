---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 10
subsystem: doctor-class-m
tags: [doctor, brain-smoke, theo-method-pin, destination-verdict, d-04, r4, o1, jobk-13]
requires:
  - 412-05 (brain-client destinationVerdict, callTool opts redirect 'error' and toolErrorNull)
  - quick 261215-q02 (log-only Part 8 guard; a doctor check reports and never blocks)
provides:
  - "class-m checkBrainSmoke result: destination_verified ('pass' or the destinationVerdict reason code) and points {'theo-method-pin-live', 'section-job-canon-drift'}; L0 payload.destination_verified"
  - "class-m opts seams: mockVocabularySnapshot, mockCallTool, pinCheckCtx, liveReadCapMs, sectionCanonPath"
  - "theo-method-pin-module: compareVocabularySha, compareCanonSha, checkSectionCanon, readPin, RETRY_LINE, SECTION_CANON_PATH; check(ctx) reads ctx.theoVocabularySha256, ctx.theoCanonSha256, ctx.theoVocabularyUnavailable, ctx.theoCanonUnavailable, ctx.theoHealthUnavailable, ctx.pinRead"
  - "doctor --brain-smoke prints destination_verified and both points; combined runs add both points as report.checks rows"
affects: [412-18, 412-19]
tech-stack:
  added: []
  patterns:
    - "a capped read: Promise.race with an AbortController aborted at the cap, timer not unref'd"
    - "missing evidence gets a retry line; real drift gets the re-pin line"
key-files:
  created:
    - tests/test-412-doctor-live.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-10-codex.md
  modified:
    - lib/core/doctor/class-m-brain-smoke.cjs
    - lib/core/doctor/theo-method-pin-module.cjs
    - scripts/doctor.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/deferred-items.md
decisions:
  - "412-10: the live reads are direct callTool calls with {} (retryMax 0, rateLimitRetries 0, timeoutMs = cap, redirect 'error', toolErrorNull true, aborted at the cap), not the cached vocabularySnapshot wrapper (Codex B1, M2, M3)"
  - "412-10: the vocabulary read runs only when theo_health answered (a plain object with no own error key); an unreachable Theo is reported once"
  - "412-10: a compare that did not run (vocabulary read failed, no live canon sha) is a WARN in theo-method-pin-live with a retry line, not the re-pin line (Codex M1, M5, m2)"
  - "412-10: Codex B2 (room-status resolution in callTool) contested and accepted: it is the Part 8 guard's own local classification on every Theo call; both reads send {}"
  - "412-10: the points live on the result (result.points), not as new layers: LAYERS ids and order are wire-locked"
metrics:
  duration: "about 15 min wall clock by the shell clock (21:56Z to 22:10Z, 2026-12-15)"
  completed: 2026-12-15
  tasks: 2
  files: 6
  agent_runs: "1 executor, 2 Codex review rounds (codex exec -s read-only)"
---

# Phase 412 Plan 10: doctor live checks Summary

doctor --brain-smoke now shows whether the serving Theo is attested (destination_verified) and whether the pin matches it on build, vocabulary and canon sha (theo-method-pin-live). The known personas drift is a separate point (section-job-canon-drift).

## What was built

- **class-m L0.** The existing theo_health read is now capped (default 10,000 ms, `opts.liveReadCapMs` in tests) and makes 1 request. When Theo answers, 1 vocabulary_snapshot read follows. Both send `{}`. `destinationVerdict(health, resolved origin)` gives `destination_verified`. The module fills `theoBuildSha`, `theoVocabularySha256` and `theoCanonSha256` and runs the pin module. `checkBrainSmoke` lifts `destination_verified` and `points` to the result. The smoke verdict (`ok`, layer results) does not change.
- **Pin module.** `compareVocabularySha` and `compareCanonSha` follow the `compareBuildSha` idiom. The canon compare reads `pin.nest_contract.section_job_canon.sha256`; a pin without it gives "is not pinned". `check()` lists every drift reason. A compare that did not run gives a WARN with `RETRY_LINE`. `checkSectionCanon(pin)` compares each pinned section `job_id` with `data/section-job-canon.json` by section kind. Today only personas differs (pinned understand-market, plugin validate-idea). With no pinned sections it gives ok "not comparable (no pinned sections)".
- **scripts/doctor.cjs.** The standalone printer shows `destination_verified` and both points. The combined path (`--all`) adds both points as `report.checks` rows (design 5.6). The exit code does not change.

## Commits

| Step | Commit | Message |
|---|---|---|
| Task 1 red | 49697bdc9 | test(412-10): red legs for the doctor destination and pin drift checks |
| Task 2 green | 936fc6df7 | feat(412-10): doctor live checks for the verified destination and pin drift |
| Codex round 1 red | 53b98f11a | test(412-10): red legs for codex round 1 |
| Codex round 1 fix | 7ce1c1c69 | fix(412-10): live reads capped, aborted and uncached; a failed vocabulary read is reported; one pin read |
| Codex round 2 red | fc8ec5f9c | test(412-10): red legs for codex round 2 |
| Codex round 2 fix | d22bc16cf | fix(412-10): a sentinel health is no answer, a missing canon sha is reported, retry line for missing evidence |
| Review record | 79cb7f2ad | docs(412-10): codex review rounds 1 and 2 with resolution |
| Deferred items | 742ea6cbc | docs(412-10): record the two pre-existing class-m sweep failures and the pre-plan-18 pin state |

## Codex review

Round 1 HOLD: B1 retries and no cancellation, B2 room-status resolution, M1 silent vocabulary failure, M2 isError accepted, M3 30 minute cache, M4 test gaps, m1 two pin reads. Round 2 HOLD: B2 contest accepted; M4 real transport, M5 missing canon sha, m1 to m3. Each finding except B2 was fixed tests first. The plan allows one re-review, so round 3 did not run. Full text: `reviews/412-10-codex.md`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Critical] Capped, cancelled, uncached live reads (Codex B1, M2, M3)**
- **Issue:** The plan text uses `brainClient.vocabularySnapshot()` and the plain theo_health callTool. The plain call retries and is not cancelled at a cap. The wrapper caches for 30 minutes, so a deploy between 2 doctor runs is not seen. An isError reply could pass the destination check.
- **Fix:** `_liveTool` calls `callTool(tool, {}, {signal, retryMax: 0, rateLimitRetries: 0, timeoutMs: cap, redirect: 'error', toolErrorNull: true})`. `_cappedRead` aborts the signal at the cap. Seam `opts.mockCallTool`.
- **Commits:** 53b98f11a, 7ce1c1c69 (L8, L10)

**2. [Rule 2] Missing evidence is visible (Codex M1, M5, m2, m3)**
- A failed vocabulary read and a theo_health without a canon sha give a WARN that the compare did not run, with a retry line. A callTool sentinel (own error key) counts as no answer.
- **Commits:** 7ce1c1c69, d22bc16cf (L6b, L11, L12, L10)

**3. [Rule 1] Cap timer not unref'd**
- The first green version unref'd the cap timer. A hung read then let the event loop drain before the cap fired. The timer is now a normal timer.

**4. Test fix:** L12 first asserted that the retry line has no word "refresh"; the retry line says "refresh the pin only when a compare shows a real drift". The assertion now compares with `RETRY_LINE` (d22bc16cf).

**5. Codex tool form:** `codex exec review --commit` refuses a custom prompt in codex-cli 0.177.4, so both rounds ran as `codex exec -s read-only` (as in 412-04 and 412-05).

### scripts/doctor.cjs

Changed, because the `--brain-smoke` printer did not show the new fields and design 5.6 names `report.checks['theo-method-pin-live']`.

### The no-block ruling (quick 261215-q02)

No refusal was added. Every new path reports. `out.ok` and the layer verdicts are equal with a healthy, a rejected and a hung Theo (L6, L6b).

## Verification

- `node tests/test-412-doctor-live.cjs`: 16 pass, 0 fail (L1 to L12, L3b, L6b, L9b; L7 re-runs L1 to L6 and the other in-memory legs under net-guard-381 with an empty log; L10 runs only in the parent).
- `node tests/test-tr-pin.cjs`: 10 checks passed (M8 included).
- Sweep of every tests/*.cjs naming class-m-brain-smoke or theo-method-pin, plus all tests/test-412-*.cjs: 2 failures, test-252-guard-census (census.1, census.5b) and test-l8g-theo-bare (A4). Both show the same failure lines in a clean worktree at 49697bdc9 (deferred-items.md).
- tests/test-127-03-canon-part-8-adversarial.sh and tests/test-127-03-no-em-dashes.sh pass.
- Offline run: `node scripts/doctor.cjs --brain-smoke` under the net guard prints `destination_verified: health_unreachable`, theo-method-pin-live ok "live compares not run (theo_health unreachable)", section-job-canon-drift ok "not comparable (no pinned sections)", exit 0.
- No em dash or en dash in the 4 touched code and test files or in the review record.

## Known Stubs

None. The committed pin has no nest_contract until plan 18, so a live run warns "canon sha not pinned" and the section point says "not comparable". Both are true states, recorded in deferred-items.md.

## Threat Flags

None. The two reads were already in the threat model (T-412-39 to T-412-42).

## Self-Check: PASSED

Files: tests/test-412-doctor-live.cjs, reviews/412-10-codex.md, lib/core/doctor/class-m-brain-smoke.cjs, lib/core/doctor/theo-method-pin-module.cjs, scripts/doctor.cjs exist. Commits 49697bdc9, 936fc6df7, 53b98f11a, 7ce1c1c69, fc8ec5f9c, d22bc16cf, 79cb7f2ad, 742ea6cbc exist in git log.

STATUS: DONE
CHANGED: lib/core/doctor/class-m-brain-smoke.cjs, lib/core/doctor/theo-method-pin-module.cjs, scripts/doctor.cjs, tests/test-412-doctor-live.cjs, reviews/412-10-codex.md, deferred-items.md (commits above)
VERIFIED: test-412-doctor-live 16/16, test-tr-pin 10/10, class-m sweep with 2 pre-existing failures proven at 49697bdc9, offline doctor --brain-smoke under the net guard
UNVERIFIED: a live doctor --brain-smoke against hosted Theo (E9 needs the plan 18 pin and the attested Theo deploy); Codex round 3 not run (plan allows 1 re-review)
RISKS: on a cold Theo the 10 s cap can report health_unreachable; theo-method-pin-live warns "canon sha not pinned" until plan 18
NEXT: plan 18 writes nest_contract into data/theo-method-pin.json after the Theo deploy; then run doctor --brain-smoke for the E9 evidence
