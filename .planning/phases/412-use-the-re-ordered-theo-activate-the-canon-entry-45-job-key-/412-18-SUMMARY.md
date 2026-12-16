---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 18
subsystem: theo-method-pin
tags: [theo, pin, part8, nest_contract, persona, refresh]
requires: ["412-17"]
provides: ["data/theo-method-pin.json schema mos.theo-method-pin/2 re-pinned from hosted b365daea", "--check requires nest_contract and persona_enums", "--live fails closed on JOB_VOCABULARY drift and on section rows without job keys"]
affects: ["412-19", "412-20", "lib/core/part8-egress-guard.cjs pinnedNestEnums (now non-empty in production)"]
tech-stack:
  added: []
  patterns: ["pin written by refresh --live only", "drift checks run before any write (same checks as --check)"]
key-files:
  created:
    - tests/test-412-pin-nest-contract.cjs
    - tests/fixtures/412/vocabulary-snapshot-v2.json
    - tests/fixtures/412/nest-contract.json
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-18-codex.md
  modified:
    - lib/core/theo-method-pin.cjs
    - scripts/refresh-framework-names.cjs
    - data/theo-method-pin.json
    - data/framework-names.json
    - data/framework-jobs.json
    - tests/test-tr-pin.cjs
    - tests/run-all-412.sh
    - tests/test-355-framework-names.cjs
    - tests/test-366-snapshot-gate.cjs
    - tests/test-411-shim.cjs
    - tests/test-412-guard-schemas.cjs
    - tests/test-412-guard-words.cjs
decisions:
  - "The pin is re-pinned from hosted b365daea (the accepted release sha from plan 17), not 43fff39d; vocabulary_sha256 and canon sha256 equal the 43fff39d values."
  - "--live runs pinDriftErrors (JOB_VOCABULARY and recipe sidecars) before any write, so it never writes a pin that --check rejects (Codex M1)."
  - "--live refuses a nest_contract section row that lacks section_kind, job_id or secondary_job_id; an explicit null stays valid (Codex m1)."
metrics:
  completed: 2026-12-16
  tasks: 3
requirements: [JOBK-12]
status: complete
---

# Phase 412 Plan 18: Re-pin Theo closed lists (nest_contract, persona enums) Summary

The Theo method pin now carries Theo's nest_contract subset and the persona enums (schema mos.theo-method-pin/2), `--check` requires them and fails closed, and data/theo-method-pin.json was written by `refresh --live` against hosted Theo b365daea with vocabulary_sha256 d16d17c0... equal to the plan 17 DEPLOYED line.

Tasks 1 and 2 ran in an earlier session (commits 99d48408c, 6ea977cb9). A closing session (2026-12-16) ran Task 3, fixed two guard legs that the re-pin made stale, and closed the Codex review findings.

## Tasks

| Task | Name | Commits | Result |
|------|------|---------|--------|
| 1 | Live fixtures and red pin test | 99d48408c | fixtures from hosted b365daea (vocabulary_snapshot version 2, nest_contract), PN1 to PN4 red |
| 2 | Refresh and pin builder write and validate the new fields | 6ea977cb9 | PN1 to PN4 green; --check exit 1 on the old committed pin |
| 3 | Live re-pin, sweep, Codex review | fbf036f32, aa6f1aeb7, 995b8880f, 9ee7d1c20 | --live wrote the pin; --check exit 0; run-all-412 FAILED=0; Codex PASS after fix |

## must_haves check

| # | Truth | Verdict | Evidence |
|---|-------|---------|----------|
| 1 | --live reads nest_contract {} once and writes nest_contract and persona_enums with Theo's names and order | MET | PN1, PN3 (nest_contract read exactly once, args {}); committed pin: nest_contract keys version, user_jobs, section_job_canon; persona_enums hats 6, archetypes 7 |
| 2 | --live refuses with a typed reason on no persona enums or no nest_contract | MET | PN3 four arms, exit 4, zero writes; PN6 adds the section-row arm |
| 3 | validateMethodPin requires user_jobs equal user_job_ids and JOB_VOCABULARY, 12 kinds, non-empty persona lists; --check 1 on old pin and broken cases, 0 on new | MET | PN2; `node scripts/refresh-framework-names.cjs --check` exit 0 on the committed pin |
| 4 | Pin written by refresh only, after the deploy; vocabulary_sha256 equals the plan 17 hosted value | MET (sha deviation) | aa6f1aeb7 holds exactly the three files --live wrote; vocabulary_sha256 d16d17c08530fe7486d36d1541fb27df7d4b2eff89d652a334e7a63ca34b7ac5; theo_stamp.build_sha b365daea5fc9bf94624a37a76eb8b61156d45225 (plan said 43fff39d; see deviation 1) |
| 5 | Plan 01 contract fixture nest_contract and persona_enums equal the live pin's | MET | PN4; deep-equal check of tests/fixtures/412/pin-nest-contract.json against data/theo-method-pin.json: true, true. The contract fixture did not change. |

## Live re-pin record

- Command: `node scripts/refresh-framework-names.cjs --live` (exit 0, 2026-12-16T16:11Z). Output: 434 live names via bucketed fallback; framework-jobs.json 361 frameworks; pin 3 recipes, 20 user jobs, 44 biases, digest 989d849e76c650a57e084bf37030d6b0ae2f63fc370c85a60b96065f275a7530.
- Files --live wrote: data/theo-method-pin.json, data/framework-names.json (snapshot_date and theo_stamp only), data/framework-jobs.json (snapshot_date only). tests/fixtures/412/pin-nest-contract.json was not touched (Theo canon unchanged since plan 01).
- Pin: schema mos.theo-method-pin/2; nest_contract.section_job_canon.sha256 198cffa85325413864f85087b425bd63fb08179bda3904e3aea61a15c615eb3c.

## doctor --brain-smoke (2026-12-16)

- destination_verified: pass
- [OK] theo-method-pin-live: 3 recipes, 20 user jobs equal JOB_VOCABULARY, digest verified; live build equal, live vocabulary sha equal, live canon sha equal
- [WARN] section-job-canon-drift: the pinned Theo sections differ from data/section-job-canon.json (known, O1, personas)

## test-tr-pin legs that turned green with Task 3

- M1 "the committed pin validates" (red after 6ea977cb9, green after aa6f1aeb7). All 10 test-tr-pin checks pass.

## Deviations from Plan

**1. [Rule 3 - Blocking] Release sha is b365daea, not 43fff39d**
- The plan names 43fff39d as the build to re-pin from. Plan 17 moved the release to b365daea (43fff39d plus one test-only Theo commit) so hosted Theo attests. The pin therefore holds build_sha b365daea. vocabulary_sha256 and canon sha256 equal the 43fff39d values. The chore commit message names b365daea.

**2. [Rule 1 - Bug] Two guard legs encoded the pre-re-pin state (commit fbf036f32)**
- Found during: Task 3 (run-all-412 FAILED=2 after --live).
- Root cause: test-412-guard-schemas P2 and test-412-guard-words G5 used the committed pin as the "no nest_contract, no persona enums" case. The re-pin made the committed pin carry both, so the fail-closed proof read a real enum set.
- Fix: P2 and G5 write an explicit schema-1 pin (contract fixture minus nest_contract and persona_enums) for the fail-closed proof. New legs P3 and G5 prove the committed pin gives 12 section kinds, 20 job mappings, 6 hats and 7 archetypes; an enum hat is allowed and a non-enum hat is blocked.

**3. [Rule 2 - Correctness] Codex M1: --live could write a pin that --check rejects (commits 995b8880f red, 9ee7d1c20 green)**
- Issue: validateMethodPin compares Theo's two job lists with each other; the JOB_VOCABULARY comparison lived only in pinDriftErrors, which --live did not run. Theo serving one new job in both lists passed --live and failed --check.
- Fix: runLive runs pinDriftErrors before any write (refuse, exit 4). PN5 proves zero writes on coordinated drift. tests/test-355-framework-names.cjs G6 now injects jobVocabulary and sidecarPaths for its one-job fixture.

**4. [Rule 2 - Correctness] Codex m1: an absent section key became a valid null (same commits)**
- Fix: readPinSources refuses a section row that lacks section_kind, job_id or secondary_job_id ("nest_contract unavailable (a section row lacks ...)"). An explicit null stays valid. PN6 proves all three keys.

**5. [Process] Codex command form**
- `codex exec review --commit <sha> "<prompt>"` is rejected by the installed codex CLI (prompt and --commit cannot be combined). The review ran as `codex exec -s read-only "<prompt naming the commits>"`. Round 1 verdict HOLD (M1), round 2 PASS. Saved to reviews/412-18-codex.md.

## Known Stubs

None.

## Threat Flags

None. The new --live refusals narrow the write path; no new network call (nest_contract {} was already in the plan).

STATUS: DONE
CHANGED: 99d48408c, 6ea977cb9 (earlier session); fbf036f32, aa6f1aeb7, 995b8880f, 9ee7d1c20 (closing session); reviews/412-18-codex.md and this summary in the docs commit.
VERIFIED: test-412-pin-nest-contract 7 pass 0 fail; test-tr-pin 10 checks pass; test-355 69 pass 0 fail; test-366, test-364, test-395, test-411-shim, test-386, test-353, test-289 pass; `--check` exit 0; bash tests/run-all-412.sh PASSED=59 FAILED=0 SKIPPED=0 KNOWN=2; doctor --brain-smoke points above (all PROVEN, 2026-12-16).
UNVERIFIED: --live was not re-run after 9ee7d1c20 (the fix only adds refusals; PN3 final arm proves the recorded live answers still pass and write the pin). The KNOWN=2 legs are pre-existing reds outside plan 412 (test-260906-fda-known-tool-shapes, canon entry 42 floor).
RISKS: data/framework-names.json theo_stamp now says plugin_version 2.0.0-beta.112 while mapped_by says command-registry@2.0.0-beta.110 (as --live wrote them). The pin build_sha is b365daea; plans 19 and 20 still name 43fff39d as the release sha.
NEXT: Owner confirms b365daea as the release sha for plans 19 and 20, then plan 19 Task 1 runs.

## Self-Check: PASSED
- tests/test-412-pin-nest-contract.cjs, tests/fixtures/412/vocabulary-snapshot-v2.json, tests/fixtures/412/nest-contract.json, reviews/412-18-codex.md: FOUND.
- Commits 99d48408c, 6ea977cb9, fbf036f32, aa6f1aeb7, 995b8880f, 9ee7d1c20: FOUND in work/412-close.
