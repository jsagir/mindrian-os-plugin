---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 12
subsystem: feyminto
tags: [part8, feyminto, job-key, nest, face, jobk]
requires:
  - 412-02 (FACE_JOB_LINES in lib/core/theo-additive-keys.cjs)
  - 412-11 (callTool scope decision, nest minting, onScope prov)
provides:
  - jobScopeFor (the one job-key picker, design 5.3)
  - scopedWithFallback (one unscoped call on nest mismatch or refusal)
  - nest_provenance on the FeyMinto ask result; 'nest' in handles_on_wire
  - FACE_JOB_LINES choice in the Theo face (design 5.8)
affects: [412-15, 412-16]
tech-stack:
  added: []
  patterns:
    - "one record per ranked step: the callTool prov, else a picker reason (no_job, job_not_pinned), with a fallback code over the prov reason"
key-files:
  created:
    - tests/test-412-job-scope.cjs
    - tests/test-412-feyminto-nest.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-12-codex.md
  modified:
    - lib/core/feyminto/theo-ask.cjs
    - lib/core/feyminto/theo-face.cjs
    - lib/core/brain-derivation.cjs
    - tests/test-36925-theo-face.cjs
    - tests/fixtures/407/theo-chain-shapes.json
decisions:
  - "412-12: jobScopeFor tries 5 candidates in order (chatJobId, intentJobIds[0], nestJobId, goalJob.id when set, goalNestJobId); every invalid id falls through to the next candidate"
  - "412-12: nest_provenance has one record for each ranked step that ran; a step with no job scope says no_job, or job_not_pinned when the nest has a job outside the pin"
  - "412-12: {job_label} is the job vocabulary summary through section-registry jobOffer, without its final period (data/job-vocabulary.json has no label field)"
  - "412-12: a fallback dispatch counts as one more query in queries_sent"
metrics:
  duration: about 95 min (2026-12-16)
  completed: 2026-12-16
  tasks: 3
  files: 8
requirements-completed: [JOBK-07, JOBK-09, JOBK-11, JOBK-21, JOBK-28, JOBK-29]
---

# Phase 412 Plan 12: FeyMinto job key by relevance Summary

FeyMinto now picks the nest job with one picker (jobScopeFor), gives it to callTool only on commands_for_problem_type and recommend_chain, falls back once to an unscoped call when Theo answers with a nest mismatch or refusal, and the Theo face says in the exact FACE_JOB_LINES words whether Theo was told the job, and why not. The committed channel bit stays false, so in production every record says channel_off and nothing new goes on the wire.

## What changed

- **lib/core/feyminto/theo-ask.cjs**
  - `jobScopeFor(input)`: the 5.3 order, validity from the pinned user_job_ids (pin object or the guard pin reader), one return shape `{job_id, job_source, active_section}`. It reads no switch, mints nothing and writes nothing. A throwing getter gives the empty shape.
  - `scopedWithFallback(callScoped, callUnscoped)`: `nest.status` mismatch or refused gives exactly 1 unscoped call and `canon_mismatch:<code>` or `theo_refused:<code>` (codes unknown_section, job_not_in_canon, pair_not_primary, build_not_attested, else other).
  - `nestHandles`: the job comes from `getSectionJob(section, roomDir)` for any section. The core-section check is out of the wire path; `section_kind` stays a local display handle for core sections only (helper `localSectionKind`).
  - `askTheoForNest`: the job scope `{job_id, job_source}` goes to callTool on the 2 ranked reads only. find_frameworks_for_problem_type and framework_neighborhood are unchanged (JOBK-29). New result field `nest_provenance`; `'nest'` joins `handles_on_wire` when any record has `scoped_any_attempt` true. `handles_fingerprint` is unchanged (local handles only).
- **lib/core/feyminto/theo-face.cjs**: `faceJobLine(ask)` replaces the THEO-PREP item 1 sentences (provenance), the "which Theo was not sent" part of the job clause, and the lens line in Limitations. The item 2 line stays. No FACE_JOB_LINES text is copied into the file.
- **lib/core/brain-derivation.cjs**: passes `roomDir` to nestHandles and the nest `section` to askTheoForNest (2 lines).

## Verification

| Check | Result |
|---|---|
| test-412-job-scope (J1 to J3), test-412-feyminto-nest (F1 to F5) | red at 94b1ea4c2, green at 948b7cc34 |
| test-36925-theo-face (FACE arm, F6, F12 changed for R7) | green at 367e0a6b0 |
| test-36925-theo-ask, test-36925-theo-wiring, test-412-calltool-scoped and the other 13 test-412 suites, test-407-theo-sync, test-acpt-05-brain-derive-tier-rise, test-261212-u5k-utility-command-filter, test-room-home-vs-brain-derivation-regression, test-qa02-c-reason-plan | exit 0 |
| `grep -c activation lib/core/feyminto/theo-ask.cjs` | 0 |
| CORE_SECTIONS in the nestHandles body (comments excluded) | 0 |
| "Section and job were not sent" in lib/core/feyminto/ | 0 |
| brief.cjs, next-move.cjs, part8-disposition.cjs, data/part8-activations.json diff since 61ca761c5 | empty |
| em dash or en dash in the changed files | none |

Pre-existing failures (same arms at 61ca761c5 in a clean worktree, logged in deferred-items.md under "From plan 412-12"): test-36925-brief-wiring BW2 to BW5 (on-stop hook over its time budget on this machine), test-brain-md-tier-rise NAV-02, test-36925-next-move X5. Load-dependent and green alone: test-36925-injection J6, test-36925-practical P2 and P6, test-3692-theo-verdict V6.

## Codex review

1 round (owner direction 2026-12-16), `codex exec -s read-only` over 948b7cc34 and 367e0a6b0. Tokens: 49,851. 0 Blockers, 1 Major, 2 Minors, VERDICT HOLD on the Major. Codex confirmed D-01, the picker order, one fallback with no loop, no file write, the unscoped find_frameworks read, string handles and no request_id. None fixed here; all 3 are in deferred-items.md under "412 sweep at plan 16":
- M6 (Major): a scoped step whose answer is null or a refusal can keep `scoped_final: true, reason: null`, so the face can say the sent line with no kept answer. Unreachable while the channel bit is false.
- M7 (Minor): `scoped_redirect` has no FACE_JOB_LINES key, so the face prints no job line for it.
- M8 (Minor): the why-it-fits clause still names the job id (kept for the unchanged leg F5).

## Deviations from Plan

1. **[Rule 3 - Blocking] tests/fixtures/407/theo-chain-shapes.json.** test-407-theo-sync S5 froze the old-build ask result and face body, including the THEO-PREP item 1 line. The snapshot now has `nest_provenance` (2 no_job records), the no_job line in the provenance, and no lens line. This is the R7 change on a second pinned test. Commit 367e0a6b0.
2. **[Rule 2 - Correctness] lib/core/brain-derivation.cjs (not in the plan file list).** Without roomDir, a room-declared custom section never gives its job in production, so F4 would hold only in the test. 2 lines. Commit 948b7cc34.
3. **[Rule 1 - Honesty] job_not_pinned from the picker.** The plan says no_job when jobScopeFor gives no job. When the nest has a job that is not on the pin, the face says job_not_pinned instead, because "none is set for this nest" would be false.
4. **Records for unscoped ranked steps.** The plan describes nest_provenance as the prov of each scoped step. Records are also kept for ranked steps with no job scope (reason no_job or job_not_pinned), so the face reads one list. A callTool that does not call onScope (an injected stub) gives reason `not_reported` and no face line.
5. **{job_label}.** data/job-vocabulary.json has no `label` field. The label is the vocabulary summary through `section-registry.jobOffer(id).label`, without its final period.
6. **The why-it-fits job clause.** "; this nest's job is <id>" stays, without "which Theo was not sent", because leg F5 (not in the R7 list) checks that each line names the job. Codex M8.
7. **Codex.** One combined round through `codex exec -s read-only` (the 412-04 to 412-11 precedent), not `codex exec review --commit` per commit.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, file access or schema. The only new outbound value is the job scope handed to callTool, which plan 11 already gates (T-412-43 to T-412-48). T-412-50 to T-412-53 are covered by J2, J1, F2/F5 and the FACE arm; T-412-53 has the open Major M6.

## Commits

| Commit | Message |
|---|---|
| 94b1ea4c2 | test(412-12): red legs for jobScopeFor, the FeyMinto scope and the face job lines |
| 948b7cc34 | feat(412-12): jobScopeFor, scopedWithFallback and the scoped FeyMinto ranked reads |
| 367e0a6b0 | feat(412-12): FeyMinto job key by relevance with one fallback, and face lines that say whether the job was sent |
| c4d8fa8bc | docs(412-12): codex review round 1 (0 Blockers; 1 Major and 2 Minors logged for the plan 16 sweep) |

## Report

STATUS: DONE
CHANGED: lib/core/feyminto/theo-ask.cjs, lib/core/feyminto/theo-face.cjs, lib/core/brain-derivation.cjs; tests/test-412-job-scope.cjs, tests/test-412-feyminto-nest.cjs, tests/test-36925-theo-face.cjs, tests/fixtures/407/theo-chain-shapes.json; reviews/412-12-codex.md; deferred-items.md. Commits 94b1ea4c2, 948b7cc34, 367e0a6b0, c4d8fa8bc.
VERIFIED: the 2 new suites, test-36925-theo-face, theo-ask, theo-wiring, all test-412 suites, test-407-theo-sync and 4 brain-derivation neighbours exit 0; acceptance greps 0; channel bit false.
UNVERIFIED: the live hosted Theo answer with a nest status (local capture server only).
RISKS: Codex M6: the face can say "sent" when a scoped read failed. It is unreachable while the channel bit is false.
NEXT: execute plan 412-13; fix M6 to M8 at the plan 16 sweep.

## Self-Check: PASSED

All 3 created files and all 4 commits found.
