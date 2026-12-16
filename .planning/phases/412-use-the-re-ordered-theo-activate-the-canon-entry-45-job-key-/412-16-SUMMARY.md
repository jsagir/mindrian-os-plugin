---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 16
subsystem: release-gate
tags: [aggregator, release-gate, sweep, differential]
requires: [412-01 to 412-15]
provides:
  - tests/run-all-412.sh (412 test list leg, every 412 test, the RESEARCH section 12 neighbours, the checks, the committed-bits leg)
  - run-all-412 in RELEASE_GATE_SUITES (scripts/release-lib/suite-gate.sh) and its pin (tests/test-366-suite-gate.cjs)
affects: [412-17, release cut]
key-files:
  created: [tests/run-all-412.sh]
  modified:
    - scripts/release-lib/suite-gate.sh
    - tests/test-366-suite-gate.cjs
    - tests/test-374-descriptions.cjs
    - tests/test-374-engine-busy.cjs
    - tests/fixtures/384-s7-tools-list-golden.json
    - tests/test-412-canon-text.cjs
    - tests/test-261006-0hl-close-loop-cli.cjs
decisions:
  - "412-16: the lexicon read cache, the disclosure log line and the Theo install id written by the log-only validation lookup (quick 261215-q02) are allowed side files in test-261006-0hl, not room content"
metrics:
  completed: 2026-12-16
---

# Phase 412 Plan 16: run-all-412 and the full sweep Summary

The executor agent committed Task 1 (11b065502) and ran the sweep, then stopped on a network error (EAI_AGAIN) before Task 2 was classed. The orchestrator finished Task 2.

## Sweep and differential (base: git archive of ea9c5bef2)

| Suite | First run | Final run |
|-------|-----------|-----------|
| run-all-366 | PASSED=79 FAILED=2 KNOWN=1 | PASSED=81 FAILED=0 KNOWN=1 |
| run-all-395 | exit 0 | not re-run (no file of it changed) |
| run-all-408 | PASSED=66 FAILED=2 KNOWN=3 | PASSED=68 FAILED=0 KNOWN=3 |
| run-all-411 | PASSED=43 FAILED=0 KNOWN=2 | PASSED=43 FAILED=0 KNOWN=2 |
| run-all-412 | PASSED=57 FAILED=0 KNOWN=2 | PASSED=57 FAILED=0 KNOWN=2 |
| verify-release | exit 0 | |
| doctor --acceptance | 4 FAIL, all env | |

Reds, each green at ea9c5bef2 and red at HEAD, so 412 regressions, fixed in fb035fb81:
- test-374-descriptions D7, test-374-engine-busy B9, test-384-s7-mcp-start P1: the plan 15 job_id input changed the tools/list bytes; re-pinned (growth bound 10231, budget line, golden regenerated with SPEED384_WRITE_GOLDEN=1; the golden diff is the job_id input only).
- test-389-renames Test 6: a literal dash character in the DASH_RE of test-412-canon-text; now written with escapes.
- test-261006-0hl A: quick 261215-q02 made the validation lookup go on past the guard, so the lexicon cache, the disclosure log line and the Theo install id are written; allowed with a dated reason.

KNOWN legs in run-all-412 (pre-existing, signature matched at ea9c5bef2): test-260906-fda-known-tool-shapes (find_bottlenecks), test-canon-entry-42-card-answer-confirm-floor.

doctor --acceptance FAIL rows, all env: version-of-record-published and npx-roundtrip (npm unreachable, EAI_AGAIN), verify-release-clean-tree (2 tracked files uncommitted: last-cascade.json and 412-SYNC.md), activation-reached-the-wire (skipped after the prior layer). Class O AgentShield: 0 flagged.

STATUS: DONE
CHANGED: tests/run-all-412.sh, scripts/release-lib/suite-gate.sh, tests/test-366-suite-gate.cjs (11b065502); five test pins and the 384 golden (fb035fb81).
VERIFIED: run-all-366, 408, 411, 412 FAILED=0; test-366-suite-gate PASS; both committed bits false.
UNVERIFIED: doctor --acceptance network rows (no network at sweep time); run-all-395 not re-run after fb035fb81.
RISKS: deferred-items "412 sweep at plan 16" (Codex Majors M9, M12 to M14 of plans 07 to 14) not fixed here; they do not fail a test. Owner to rule at plan 19 or 20.
NEXT: plan 412-17 Task 2: the owner sets theo-mcp Auto-Deploy to "After CI Checks Pass".
