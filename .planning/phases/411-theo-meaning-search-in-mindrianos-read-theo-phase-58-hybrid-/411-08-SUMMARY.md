---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 08
subsystem: brain MCP shim (brain_ask tool description) and 267 wire pins
tags: [theo, meaning-search, tool-description, part8, wire-snapshot, tdd-green]
requires:
  - 411-02 (red test S7 of test-411-shim)
  - 411-03 (Part 8 ask pins, test-411-part8-asks)
  - 411-05 (meaning directive and brain_ask shim opt-in)
provides:
  - brain_ask description with the design 8.2 ask forms, lead rules and did-you-mean line (MEAN-14)
  - both 267 wire snapshots pinned to the new brain_ask description, taken from the live wire
  - an example job sentence that passes the Part 8 guard (MEAN-16)
affects: [411-09, 411-10]
tech-stack:
  added: []
  patterns: [wire pin moved by an exact JSON-escaped string replace of the brain_ask description only (c80b51821 precedent)]
key-files:
  created: []
  modified:
    - scripts/mindrian-brain-mcp-client.cjs
    - tests/fixtures/267/wire-snapshot-zod3.json
    - tests/fixtures/267/wire-snapshot-zod4.json
    - tests/test-tr-shim.cjs
decisions:
  - "The design 8.2 text is appended after the method_view sentence with one space, in the same single-quoted string; the description is 1,785 bytes (cap 2,048)."
  - "test-tr-shim H13 checks that the branch Y sentence is present (includes), not that it is the last sentence (endsWith); S7 of test-411-shim pins the 8.2 text."
metrics:
  duration: about 10 min
  completed: 2026-12-15
  tasks: 2
  files: 4
---

# Phase 411 Plan 08: brain_ask description and 267 wire pins Summary

The brain_ask tool description in scripts/mindrian-brain-mcp-client.cjs now carries the design 8.2 text after the method_view sentence: the ask forms (method name, problem type, keywords, or one third-person job sentence of at most 30 words), the ban on I, we, my, our, names, numbers and places, the lead-not-verdict rule, the sure-pick and recipe-pick rules, the lexical rule, no score or rank, and the did-you-mean line. Every surface reads it at call time. Both Phase 267 wire snapshots hold the new description and nothing else changed in them.

## What was built

Task 1 (commit b7769bc42):
- scripts/mindrian-brain-mcp-client.cjs: the design 8.2 text appended to the brain_ask description (1 insertion, 1 deletion). The description is 1,785 bytes on the live wire.
- tests/fixtures/267/wire-snapshot-zod3.json and wire-snapshot-zod4.json: a scratch script (scratchpad, not committed) called `wireSnapshot(BRAIN_SHIM)`, read the brain_ask description, and replaced the old JSON-escaped description by the new one (exactly 1 occurrence per file; 1 insertion, 1 deletion per file).

Task 2 (no file change): the post-commit checks test-367-catchup-mcp (AC8 against HEAD) and test-365-floor-gate ran green.

Deviation commit (commit d80279b81): tests/test-tr-shim.cjs H13, see below.

## Verification (PROVEN, run after the commits)

| check | result |
|---|---|
| test-411-shim | 7 pass, 0 fail (S7 was the last red) |
| test-265-mcp-description-hygiene | 336 passed, 0 failed |
| test-234-tool-description-floor | 320 passed, 0 failed (coverage 77/77) |
| test-267-mcpv2-brain-shim | PASS=6 FAIL=0 |
| test-267-mcpv2-zod4-contract | PASS=4 FAIL=0 |
| test-tr-shim | PASS (H13 failed before the deviation fix, see below) |
| test-411-part8-asks | exit 0 |
| test-367-catchup-mcp (after commit) | 52 passed, 0 failed |
| test-365-floor-gate (after commit) | PASS 59, FAIL 0 |
| `git diff --numstat` before commit | 1/1 for each of the 3 plan files |
| `grep -c "Close in meaning: A, B."` | 1 in each of the 3 plan files |
| em dash or en dash in the 3 plan files | none |
| `git diff --quiet HEAD -- tests/fixtures/267/...` | exit 0 |
| other pins of the brain_ask description in tests | only test-tr-shim and test-411-shim (grep) |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] test-tr-shim H13 pinned the method_view sentence as the last sentence**
- **Found during:** Task 1 verify.
- **Issue:** H13 asserted `description.endsWith(' Optional method_view names ...')`. The design 8.2 text is appended after that sentence, so H13 failed. Design 8.2 requires that the description keeps the H13 sentence, not that it stays last.
- **Fix:** `endsWith` changed to `includes`; the leg title names that the 8.2 text follows. All other H13 checks (method_view strict, depth enum, extra key refused, no dash in the file) are unchanged.
- **Files modified:** tests/test-tr-shim.cjs (2 insertions, 2 deletions).
- **Commit:** d80279b81 (separate from the plan commit, so the plan commit holds the 3 plan paths only).

## Threat model

| id | result |
|---|---|
| T-411-24 | the description bans I, we, my, our, names, numbers and places in the job sentence; test-411-part8-asks passes, so the example sentence passes the guard and the recorded blocks still block |
| T-411-25 | accepted: 777 more bytes per tool list; 1,785 bytes, under the 2,048-byte cap (test-234 green) |
| T-411-26 | both snapshots taken from the live wire, brain_ask entry only, numstat 1/1 per file |

## Known Stubs

None. The "A, B" in "Close in meaning: A, B." is the design 8.2 template for the model, not a stub.

## Self-Check: PASSED

- scripts/mindrian-brain-mcp-client.cjs, wire-snapshot-zod3.json and wire-snapshot-zod4.json each hold "Close in meaning: A, B." (PROVEN by grep).
- Commits b7769bc42 and d80279b81 exist on main (PROVEN by `git log`).
