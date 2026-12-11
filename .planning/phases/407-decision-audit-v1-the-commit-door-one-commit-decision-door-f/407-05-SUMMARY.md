---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 05
subsystem: evaluation (kill test of the decision auditor, design 4.9, T14 first half)
tags: [decision-audit, kill-test, pre-registration, part-8, privacy]
status: complete (Codex froze the slot values at the Task 3 owner gate)
requires:
  - 407-01 (agents/decision-auditor.md, arm 1)
  - 407-03 (decision-audit.cjs buildAuditPacketFrom, CONSTANTS.PACKET_SCHEMA)
provides:
  - 407-KILL-TEST-PREREG.md (slots frozen by Codex, freeze record, corpus manifest)
  - kill-test/build-corpus.cjs (build, label, manifest)
  - kill-test/arm2-challenge-assumptions.prompt.md, triage.prompt.md, labeller.prompt.md
affects: [407-07]
tech-stack:
  added: []
  patterns: [room-derived files outside git under $HOME/.mindrian/kill-test-407, opaque room ids in tracked files, sealed outcomes mode 0600]
key-files:
  created:
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/407-KILL-TEST-PREREG.md
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/kill-test/build-corpus.cjs
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/kill-test/arm2-challenge-assumptions.prompt.md
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/kill-test/triage.prompt.md
    - .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/kill-test/labeller.prompt.md
  modified: []
decisions:
  - "Tracked files name rooms by opaque id (R01 to R45), not by folder name; the map is sealed at $HOME/.mindrian/kill-test-407/sealed/room-map.json with its SHA-256 in the pre-registration (CLAUDE.md no real names in repo: some folder names hold personal names)"
  - "The item rule reads decisions now at confirmed, superseded or stale, because a failed item has left confirmed; reading confirmed only would drop every failed item"
  - "A later door commitment on the same about node keeps the item open with its ids for the scorer; whether it reverses the item is a judgement the plan does not mechanise (reported gap)"
metrics:
  duration: "about 25 minutes"
  completed: 2026-12-11
  tasks: "3 of 3 (Task 3 was the owner gate, resolved by the Codex freeze)"
  files: 5
---

# Phase 407 Plan 05: Kill-test pre-registration and corpus Summary

The kill test is pre-registered with every slot named and empty, the three prompt files
are written and hashed, and the retro corpus builder ran over 45 room folders read only.
The retro corpus is empty: 14 items match the item rule and all 14 are excluded, so the
labeller ran 0 times. At the Task 3 owner gate Codex froze every slot value (owner ruling
Q4); the freeze hash was checked and committed. The retro replay is NOT RUN. The
prospective verdict waits for N_failed_min 10 and N_held_min 20 door commitments by
window_end 2027-06-11.

## The owner gate (Task 3, resolved)

- Codex (owner proxy, ruling Q4) wrote every slot value and the Freeze record at 2026-12-11T06:45:19Z. The main session sent the resume signal `frozen 553b9ee35470e024216ae5f25a9fb3723eb63ea2d391075df45d6972d2b4c00a`.
- PROVEN 2026-12-11 by the executor: the recorded hash command prints `553b9ee35470e024216ae5f25a9fb3723eb63ea2d391075df45d6972d2b4c00a`, equal to the Freeze record; `frozen_by: Codex` is present; no slot row is empty; the Decision rule section is unchanged by the freeze diff (only the Slots table, one rationale paragraph inside the Slots section and the Freeze record changed); `$HOME/.mindrian/kill-test-407/arms/` is absent, so no arm ran before the freeze.
- Frozen values: N_failed_min 10 items, N_held_min 20 items, R 3 runs per item per arm, M 3 hits, H 0.5 body findings per held item, V 0.70, L 60 seconds, T 12000 tokens, window_end 2027-06-11, prospective_replay_date 2027-06-18, model claude-opus-5-5, Q3_override_rate 0.10 overrides per door commitment for each of the 6 classes.

## Verdict status

- **Retro replay: NOT RUN.** The retro corpus has 0 items with a packet, so 0 failed and 0 held items, below N_failed_min 10 and N_held_min 20. It is never reported as passed.
- **Prospective replay: pending.** It needs at least 10 failed and 20 held door commitments labelled commitment by window_end 2027-06-11; the replay date is 2027-06-18. Below either minimum the result is NOT RUN.
- **Q5:** the block stays armed in every case.

## Commits

| Task | Commit | What |
|------|--------|------|
| 1 | 9ba2c6591 | pre-registration (slots empty) and the three prompt files; snapshot source per room |
| 2 | 74a055a7e | build-corpus.cjs; corpus built outside git; corpus manifest in the pre-registration |
| 3 | 1b54e73c3 | owner gate: Codex froze the slot values; freeze hash verified and committed |
| docs | 048c287a8 | partial summary and STATE at the gate |

## What was built

- **Snapshot source per room (PROVEN 2026-12-11).** 45 room folders. No room has its own `.git`; every room sits in the home folder repository; no room tracks room.db. Every packet is text-only, or the item is excluded. This closes the design 4.9 UNVERIFIED item.
- **Pre-registration.** Sections in the plan order: Purpose and rulings (Q3, Q4, Q5, Q9 quoted), Arms (decision-auditor.md git blob `87d6a6b9c243`, file sha256 and body sha256; arm 2 prompt sha256; the dispatch line; model `claude-opus-5-5`), Shared blind triage (with the stated limit: blind to arm, not to outcome), Corpus (with the room table), Labeller, Outcomes, Prospective corpus, Slots (17 rows, every value empty), Scoring, Decision rule (PASS, FAIL, NOT RUN in slot names), Q9 handling, Freeze record (empty), Corpus manifest.
- **build-corpus.cjs.** `build`, `label`, `manifest`, `--help` (argv switch, no dependency). Opens each room through `navigation.openRoomDbReadOnlyForCaller`; snapshot packets through `decisionAudit.buildAuditPacketFrom` on a temp copy; text packets from `git show <filing commit>:<source_path>`; outcomes and the item map sealed at mode 0600; `items.jsonl` holds only token, packet_mode, packet_file. Smoke-tested on a scratch fixture room (one held item, one failed item with its recorded cause, both text packets); the fixture was deleted.
- **Corpus manifest (PROVEN by the run).** 14 items found in 4 rooms; 11 excluded `no_file_at_source_path` (every item's `source_path` is a gate id or card id, not a file), 3 excluded `no_filing_commit` (rooms with 0 tracked files); 0 qualified opportunities; 0 door drafts; 3 rooms with an old schema (no review_status column) and 5 folders without room.db. `items.jsonl` and `labels.jsonl` are empty files.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The item rule as written drops every failed item**
- **Found during:** Task 2 (fixture smoke test)
- **Issue:** a query for `review_status = 'confirmed'` in the CURRENT room.db cannot find an item that later reached superseded or stale, so no item could ever be failed.
- **Fix:** read decisions at confirmed, superseded or stale (the last two are reachable only from confirmed in `transitions.cjs`). The pre-registration Corpus section states it.
- **Files modified:** kill-test/build-corpus.cjs, 407-KILL-TEST-PREREG.md
- **Commit:** 74a055a7e

**2. [Rule 2 - Privacy, CLAUDE.md] Opaque room ids instead of room slugs**
- **Found during:** Task 1
- **Issue:** the plan says the pre-registration holds room slugs, but several room folder names hold personal names (CLAUDE.md "No real names in repo").
- **Fix:** rooms are R01 to R45 in every tracked file; the id map is sealed outside git (mode 0600) and its SHA-256 is recorded, so the scope is still fixed.
- **Commit:** 9ba2c6591

**3. [Rule 3 - Blocking for plan 407-07, recorded only] `--bare` needs an API key**
- **Found during:** Task 1 (`claude --help`)
- **Issue:** `--bare` reads auth only from `ANTHROPIC_API_KEY` or an `apiKeyHelper` through `--settings`; OAuth is never read. `ANTHROPIC_API_KEY` was not set on 2026-12-11. Every arm, triage and labeller run with the plan's dispatch line fails on auth without it.
- **Fix:** none in this plan (the labeller had 0 items, so no run was needed). The precondition is written in the pre-registration Arms section.

### Reported gaps (not filled)

- **The retro corpus is empty.** With the written item rule and the room history that exists, no item has a packet. For any positive N_failed_min or N_held_min the retro replay is NOT RUN. Only the prospective corpus can give a result. Codex sees this in the Corpus manifest before it freezes.
- **Reversal by a later door commitment** is not mechanised: such an item stays `open` with the later commitment ids, for the scorer. 0 door drafts exist today, so the gap has no effect now.
- **Item text that matches the verbs.** ASSUMED from one inspected item and the equal text length of 13 gate items: most matches come from a system gate prompt that names the job id `decide-pursue`, not from an owner choice. The labeller would decide this; it did not run.

## Threat Flags

None. No new endpoint, auth path or schema. All room-derived files are under `$HOME/.mindrian/kill-test-407` (0700; sealed files 0600); `git ls-files` lists none of them.

## Known Stubs

None. The slot values and the Freeze record are filled by Codex.

## Self-Check

- FOUND: 407-KILL-TEST-PREREG.md, kill-test/build-corpus.cjs, kill-test/arm2-challenge-assumptions.prompt.md, kill-test/triage.prompt.md, kill-test/labeller.prompt.md
- FOUND: commits 9ba2c6591, 74a055a7e, 048c287a8, 1b54e73c3
- Task 3 verify block: frozen_by Codex present, no empty slot row, arms/ absent: PASS
- FOUND: $HOME/.mindrian/kill-test-407/{items.jsonl (empty), labels.jsonl (empty), packets/, sealed/outcomes.json (0600), sealed/item-map.json (0600), sealed/room-map.json (0600)}
- Plan verify for Task 2: `test -s items.jsonl` and `test -s labels.jsonl` FAIL because the corpus is empty (a finding, not a defect); every other check passes.

## Self-Check: PASSED (with the empty-corpus finding above)

STATUS: DONE
CHANGED: 407-KILL-TEST-PREREG.md (frozen), kill-test/build-corpus.cjs, three kill-test prompt files, 407-05-SUMMARY.md, STATE.md, ROADMAP.md; commits 9ba2c6591, 74a055a7e, 048c287a8, 1b54e73c3, and the final docs commit
VERIFIED: Task 1 and Task 3 verify blocks pass; freeze hash recomputed equal; personal data grep prints 0; no em or en dash; build-corpus.cjs --help exits 0; items.jsonl key check exits 0; outcomes.json mode 600; no file under $HOME/.mindrian is tracked; arms/ absent
UNVERIFIED: the labeller and the arm dispatch line on a real item (0 items; `--bare` needs ANTHROPIC_API_KEY, not set); the snapshot packet path (no room tracks room.db)
RISKS: the retro replay is NOT RUN; the prospective verdict needs 10 failed and 20 held door commitments by 2027-06-11, which can also end NOT RUN; plan 407-07 fails on auth unless an API key or apiKeyHelper is supplied
NEXT: plan 407-07 runs only what the frozen pre-registration allows, after the build; supply ANTHROPIC_API_KEY or an apiKeyHelper first
