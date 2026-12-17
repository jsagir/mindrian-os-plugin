---
phase: 416
verified: 2026-12-17
verifier: orchestrator, with one independent code review (fresh reviewer, whole range)
head: c94e6a5e9 plus the test-reader fix in this commit
verdict: PASS; released as v2.0.0-beta.115 on 2026-12-17
---

# Phase 416 Verification

## Done when (416-CONTEXT)

| Claim | Evidence | Status |
|---|---|---|
| Two sessions, two rooms: every surface shows the right room | test-416-e2e-two-sessions (real stdio servers, real hooks, status line, /mos:status, built panel reader). Live Claude Code 2.1.351 window, attach script on its SessionStart hooks: resume, /clear and /resume keep the right room | PROVEN in test; live for the session link only |
| A fresh agent does the five tasks from the guides; a reviewer approves | Final fresh reader: APPROVE, no blocking defect, two real rooms | PROVEN |
| The warning clears after a passing check | test-416-warning-clears W1 to W6, W2b (an unfinished check keeps it) | PROVEN |
| F1 to F9 have a test or a recorded reason | 416-DESIGN section 2, SEED-177 | PROVEN |
| Release gates green | table below | PROVEN |
| Receipt signed by the owner; version cut | receipt for 33563b1a7; tag v2.0.0-beta.115 at origin, npm latest, marketplace; doctor --acceptance 25 of 25 | PROVEN |

## Code review (2026-12-17): 8 findings
- F1 blocker, F2, F3 major: a resumed talk could send chat writes to the room of another talk. Fixed: one record per
  window, SessionStart runs on resume. Tests R1 to R5 in test-416-session-follow.
- F4 major: an unfinished recheck hid the warning. Fixed. The cost of a recheck at each start: SEED-177 item 10.
- F5, F6, F7, F8 minor: fixed.

## Suites at the head above

| Suite | Result |
|---|---|
| 416 | 24 passed, 0 failed |
| 415 | 19 passed, 0 failed, 1 known |
| 412 | 59 passed, 0 failed, 2 known |
| 411 | 43 passed, 0 failed, 2 known |
| 408 | 68 passed, 0 failed, 3 known (first run 67 and 1: a raw test reader with no busy wait; fixed, 20 of 20) |
| 395 | exit 0 |
| 366 (holds 380 and 389) | 81 passed, 0 failed, 1 known |
| verify-release, panel, shell, connector, orchestration, render, TypeScript, Desktop payload | exit 0 |

## Not verified
- The panel inside a live window of the packed version, and native Windows (SEED-177 item 6).
- test-261029-qef A1 stays red from before this phase (SEED-177 item 7); it is in no release suite.

## Before the cut (v2.0.0-beta.115): all done 2026-12-17
1. Theo command layer stamp to beta.114 (live write, owner yes), then the two saved copies.
2. Section-command ledger and ICM ruling eval for the new version.
3. Real-room run, read and signed by the owner.
