---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 07
subsystem: kill test (design 4.9, task T14 second half)
tags: [decision-audit, kill-test, pre-registration, blind-scoring, q3, q4, q5, q9]
status: complete for what can run now; owner blind-scoring gate (Task 2) deferred to the prospective replay on 2027-06-18
requires:
  - 407-05 (pre-registration, retro corpus builder, arm 2, triage and labeller prompts, sealed outputs)
  - the Codex freeze of the slot values (2026-12-11T06:45:19Z, slot table SHA-256 553b9ee3...c00a)
provides:
  - kill-test/run-arms.cjs (freeze gate, sample gate, key gate, arms 1 and 2, shared blind triage, blind score sheet)
  - kill-test/score.cjs (unseal after a complete score.json and a matching arm-key SHA-256; frozen Decision rule; q3 counts)
  - 407-KILL-TEST-RESULT.md (Verdict: NOT RUN)
  - the pre-registration "Run record" section
affects: [407-11, the prospective replay on 2027-06-18]
tech-stack:
  added: []
  patterns: [gate order freeze then sample then key, every refusal before any process starts, test-only stub flag refused on the default output folder]
key-files:
  created:
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/kill-test/run-arms.cjs
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/kill-test/score.cjs
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/407-KILL-TEST-RESULT.md
  modified:
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/407-KILL-TEST-PREREG.md (new section Run record only; frozen sections unchanged)
decisions:
  - "Retro replay is NOT RUN under the frozen Decision rule: 0 failed (minimum 10) and 0 held (minimum 20) labelled commitments; no arm, triage or score sheet ran"
  - "Owner blind-scoring gate (Q4) is deferred to the prospective replay on 2027-06-18; Q9 does not apply to NOT RUN; the block stays armed (Q5)"
  - "Q3: 0 override events and 0 door commitments in all six classes over the 45 rooms in scope; no owner review item"
  - "Nine scoring and dispatch readings that the pre-registration does not spell out are listed as UNRULED in the result file for a Codex ruling before 2027-06-18; no frozen value changed"
metrics:
  duration: "about 10 minutes (2026-12-11T07:00Z to 07:12Z)"
  completed: 2026-12-11
  tasks: "2 of 3 run (Task 1 and Task 3); Task 2 (owner gate) deferred"
  files: 4
---

# Phase 407 Plan 07: Kill-test arms, blind triage and verdict Summary

The kill-test runner and scorer exist and refuse in the right order, and the retro replay is recorded as NOT RUN exactly as the frozen Decision rule states: the retro corpus has 0 labelled commitments, so 0 failed (minimum 10) and 0 held (minimum 20). No arm ran, no triage ran, no key was used, and nothing was unsealed. The owner blind-scoring gate moves to the prospective replay on 2027-06-18.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 | c1658003e | docs | kill-test/run-arms.cjs; pre-registration Run record (NOT RUN, counts, hashes) |
| 2 | none | gate | owner blind scoring: deferred (no score sheet exists; the plan skips this gate on NOT RUN) |
| 3 | 3bc7f70f8 | docs | kill-test/score.cjs; 407-KILL-TEST-RESULT.md; result SHA-256 in the Run record |

## What was built

- **run-arms.cjs** (CommonJS, switch on `process.argv`): commands `check` and `run`, flags `--out`, `--dry-run`, `--stub-claude` (test only). Gates, each before any process starts: (1) freeze gate: Freeze record present, slot table SHA-256 by the awk rule of the Freeze record, arm 1 git blob and body SHA-256, arm 2 and triage prompt SHA-256 (T-407-29); (2) sample gate: labelled commitments by sealed outcome against N_failed_min and N_held_min, NOT RUN when below; (3) key gate: `ANTHROPIC_API_KEY`, because `--bare` reads no other auth. After the gates: R fresh processes per item per arm with the frozen dispatch line, one retry, failed_run counted; shared blind triage with opaque finding tokens, shuffled, arm label removed; arm key at `sealed/arm-key.json` mode 0600 with its SHA-256 in the run report; blind score sheet (failed items, body objections, random order, no arm label) and `score-template.json`, both mode 0600. Every output stays under `$HOME/.mindrian/kill-test-407/`.
- **score.cjs**: `score` returns NOT RUN from the run report; otherwise it refuses without `score.json`, refuses an incomplete score, refuses when the SHA-256 of `sealed/arm-key.json` differs from the Run record, then unseals and applies the frozen rule (M, H, V, L, T, minimums). `q3` counts `decision_audit_override` events per commit_verb x answered_via and committed door commitments per verb, read only through `navigation.openRoomDbReadOnlyForCaller`, against the frozen Q3 rates.
- **407-KILL-TEST-RESULT.md**: `Verdict: NOT RUN`, the slot table (frozen and measured), sample and run counts, Q3 counts, Q9 and Q5 consequence, deferred owner gate, stated limits, and 9 open readings.

## Verification

- Freeze gate on the real files: all 6 values equal (PROVEN, `node kill-test/run-arms.cjs check`). Slot table SHA-256 recomputed after each edit of the pre-registration: `553b9ee35470e024216ae5f25a9fb3723eb63ea2d391075df45d6972d2b4c00a` (PROVEN, unchanged).
- Empty corpus: `check`, `run --dry-run` and `run` all return `NOT_RUN` with exit 0 and start no process; `--dry-run` leaves the output folder unchanged (PROVEN, directory listing diff).
- Missing key: on a synthetic fixture (30 invented items, 10 failed, 20 held, no room text, under the session scratch folder) `run` with `ANTHROPIC_API_KEY` unset returns `BLOCKED missing_key`, exit 4, and writes no `arms/` folder (PROVEN).
- `--stub-claude` with the default output folder: refused, exit 2 (PROVEN).
- Stub pipeline on the fixture (a stand-in script, not the claude CLI, no API call): 90 runs per arm, 0 failed_run, 30 triage runs, arm key, score sheet and template at mode 600, the arm grep of the plan on the sheet prints 0 (PROVEN).
- score.cjs on the fixture: `score_json_missing`, `score_incomplete` (59 unscored), `arm_key_sha_mismatch` for a wrong hash and for the real pre-registration (no arm-key value), then a verdict with each slot comparison after a complete score (PROVEN).
- score.cjs on the real output folder: `NOT RUN`, `unsealed: false` (PROVEN). `q3`: 45 rooms, 5 without room.db, 0 overrides and 0 commitments in all 6 classes, no owner review item (PROVEN).
- Plan verify commands for Tasks 1, 2 and 3 pass (PROVEN). No em or en dash in the 4 files (PROVEN). `git ls-files` lists nothing under `.mindrian/kill-test` (PROVEN).
- Privacy review of the result file before the commit: it holds no room id, no room folder name and no room text; `grep -c "R[0-9][0-9]\|MindrianRooms"` prints 0 (PROVEN).

## Deferred

- **Task 2, owner blind scoring (Q4):** deferred to the prospective replay on 2027-06-18. No score sheet exists. The plan skips this gate on NOT RUN.
- **Arm, triage and envelope runs:** not run. The frozen rule forbids them on this sample, and no key is set. The envelope field names of the installed CLI (`claude` 2.1.345) are therefore UNVERIFIED. The runner reads `is_error`, `result`, `duration_ms` and `usage` (`input_tokens`, `output_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`) defensively and stores the whole envelope.
- **Room copy:** room copy pending. The executor brief forbids any write into `~/MindrianRooms`, so `rethinking-mindrianos/research/2026-12-11-decision-audit-kill-test/` was not written. The mirror is at `/home/jsagi/MindrianOS/research/2026-12-11-decision-audit-kill-test/RESULT.md` with a back-link to this phase. It is untracked in the home folder repository (not committed by this executor).

## Deviations from Plan

1. **[Rule 3 - Blocking] The Run record section did not exist.** The pre-registration had no `## Run record` heading. It was added after the Corpus manifest, outside the frozen Slots and Decision rule sections; the frozen SHA-256 was recomputed and is unchanged. The `Arm key sha256: (written before scoring)` line in the Scoring section was left as is, because no arm key exists.
2. **[Rule 2 - Missing functionality] Key gate.** The plan has no step for a missing key. run-arms.cjs refuses with `missing_key` before any process starts, because the frozen dispatch line (`--bare`) fails on auth without `ANTHROPIC_API_KEY`.
3. **[Rule 2 - Test seam] `--stub-claude` and `--expect-arm-key-sha`.** Both exist only to prove the code paths without an API key. Each one is refused with the default output folder, so a real run cannot use it.
4. **Open readings, not filled as design:** the pre-registration does not spell out hits per arm across R runs, the H and V denominators, the L and T fields, the arm 1 stdin shape, or the Q3 denominator per answered_via (the commitment row carries no `answered_via`). score.cjs implements one stated reading for each and labels it UNRULED; the result file lists them for a Codex ruling before 2027-06-18. No prospective corpus builder exists yet.

## Agent runs and tokens (CLAUDE.md, GSD with EGM)

- Executor: 1 agent (this run). Token count of this run: UNVERIFIED (not exposed to the executor).
- Kill-test processes: arm 1 0, arm 2 0, triage 0, labeller 0. No claude CLI process started. API tokens spent by the kill test: 0.

## Known Stubs

None. The `--stub-claude` flag is a test seam, not a stub of shipped behaviour.

## Self-Check: PASSED

- FOUND: kill-test/run-arms.cjs, kill-test/score.cjs, 407-KILL-TEST-RESULT.md, Run record in 407-KILL-TEST-PREREG.md
- FOUND: commits c1658003e and 3bc7f70f8

## Report

STATUS: DONE (Task 1 and Task 3 complete; Task 2 owner gate deferred to 2027-06-18 per the frozen rule)
CHANGED: kill-test/run-arms.cjs, kill-test/score.cjs, 407-KILL-TEST-RESULT.md, 407-KILL-TEST-PREREG.md (Run record only); commits c1658003e, 3bc7f70f8; outside git: ~/.mindrian/kill-test-407/run-report.json (mode 600), ~/MindrianOS/research/2026-12-11-decision-audit-kill-test/RESULT.md
VERIFIED: freeze gate equal on all 6 values; frozen SHA-256 unchanged; NOT RUN on the real corpus with no process started; missing_key refusal and the full stub pipeline on a synthetic fixture; score.cjs refusals and verdict; q3 0 in all classes; plan verify commands pass
UNVERIFIED: envelope field names of claude 2.1.345 (no run allowed); real arm and triage behaviour; the 9 open readings are not ruled
RISKS: the prospective replay needs a prospective corpus builder and a Codex ruling on the 9 readings before 2027-06-18; the room copy is pending; the research mirror is untracked in the home folder repository
NEXT: ask Codex to rule the 9 open readings in 407-KILL-TEST-RESULT.md before the prospective replay
