---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 05
subsystem: opportunity mode method references
tags: [minto, opportunity-pyramid, reference, mcp-prompt, canon-part-7, canon-part-8, canon-part-12]
requires:
  - lib/core/opportunity-pyramid.cjs RECORD_SKELETON and AGENT_SKELETONS (plan 408-03)
  - agents/opportunity-pyramid-reasoner.md (plan 408-04)
provides:
  - references/methodology/structure-argument-opportunity.md (the method; record-skeleton, agent-complication and agent-mece markers)
  - references/methodology/structure-argument.md closing section "Opportunity mode"
  - tests/test-408-reference.cjs (legs F1 to F14)
affects: [408-06, 408-07, 408-08, 408-09]
tech-stack:
  added: []
  patterns: [record skeleton printed from the module RECORD_SKELETON, so the reference and the validator share one key tree]
key-files:
  created:
    - references/methodology/structure-argument-opportunity.md
    - tests/test-408-reference.cjs
  modified:
    - references/methodology/structure-argument.md
decisions:
  - "408-05: the record skeleton in the reference is generated from the module RECORD_SKELETON (type hints as leaves), so its key tree equals the validator's (checked once by hand at authoring; plan 408-08 owns the standing leg)."
  - "408-05: F11 pins the existing run-methodology behaviour (a free string name loads the new file); it was green before the base closing section, as expected."
metrics:
  completed: 2026-12-11
  tasks: 2
  commits: 4
---

# Phase 408 Plan 05: the opportunity method references Summary

The opportunity method now exists once, as a restyled house reference (`references/methodology/structure-argument-opportunity.md`): it opens with "Where this runs" (nothing is filed over MCP), then the posture rules, Phase 0 to Phase 4, opportunity framing, the two isolation points, the regenerate-not-patch rule, the three JSON skeletons between named markers, and the provenance (owner text sha256, the recipe as an authoring check, the six 8.3 notes, the decision 18 line once). The base reference closes with "Opportunity mode", which keeps its answer-first rules out of the mode and names both MCP routes.

## Tasks

| Task | RED | GREEN | Legs |
|------|-----|-------|------|
| 1 The new reference (T11 reference half, T20 reference half) | c2c0d918b | 925e79bbf | F1 to F9 |
| 2 Base closing section, prompt routes, planner doors (T15, T24) | bc967734f | c197fdb07 | F10 to F14 |

`node tests/test-408-reference.cjs`: `passed=67 failed=0`. RED runs: Task 1 failed 38 legs (the file was missing; the 11 vacuous legs, F8 and the "independent" leg, passed on empty text); Task 2 failed the 6 F10 legs (the last section was "Quick Pass vs Deep Dive"). F11, F12, F13 and F14 were green at RED, because they pin behaviour that already holds (see the decision above).

Measured values:
- `PLANNER_TEMPLATE_IDS.length` before this plan (at 6dd79fa46): 12. F13 pins 12.
- `METHODOLOGY_NAMES.length`: 25, unchanged; it does not hold `structure-argument-opportunity`.
- Reference: 322 lines; `grep -c` of the decision 18 line prints 1; `grep -cP "[\x{2013}\x{2014}\x{2500}-\x{257F}]"` prints 0.
- Base reference: `git diff 6dd79fa46 -- references/methodology/structure-argument.md | grep -c "^-[^-]"` prints 0 (lines only added); `tail -n 20 ... | grep -c "^## Opportunity mode"` prints 1.
- Key trees of the three reference skeletons equal the module skeletons (one node check at authoring: `true true true`).
- `git diff --name-only 6dd79fa46 -- lib/mcp/prompts.cjs lib/mcp/tool-router.cjs agents/decision-auditor.md` prints nothing.

## BEFORE and AFTER (Task 2)

Output in `/tmp/claude-1000/s/295605194505/scratchpad/p408-05/before/` and `.../after/`.

| Test | BEFORE (6dd79fa46) | AFTER (c197fdb07) |
|------|--------------------|-------------------|
| tests/test-389-seed-structure.cjs | 0, `91 passed, 0 failed` | 0, `91 passed, 0 failed` (no FAIL line) |
| tests/test-389-retire-core.cjs | 0, `42 passed, 0 failed` | 0, `42 passed, 0 failed` |
| tests/test-389-full-pyramid.cjs | 0, `passed 15 failed 0` | 0, `passed 15 failed 0` |
| tests/test-267-mcpv2-prompts.cjs | 0, `PASS=26 FAIL=0` | 0, `PASS=26 FAIL=0` |
| tests/test-408-reference.cjs | absent | 0, `passed=67 failed=0` |

## Guards (rule I.6 and the orchestrator list), AFTER table at c197fdb07

Output in `/tmp/claude-1000/s/295605194505/scratchpad/p408-05/guards/`.

| Guard | Exit | Summary line | Compared with the 408-04 AFTER table |
|-------|------|--------------|----------------------|
| `bash tests/run-all-407.sh` | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` | same 4 KNOWN (job sentences S7 F1, job sentence lib L6, review lists V1 V2, theo ask compose); the gate recovery lock flake passed |
| `bash tests/run-all-261211-n4v.sh` | 0 | `PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1` | same (KNOWN test-234-plugin-root-migrated); the test-354 K4 flake of the 408-04 run 1 did not recur |
| nested: j90, k2m, m7q | 0 | j90 `PASSED=22 FAILED=0 KNOWN=1`; k2m `PASSED=24 FAILED=0 KNOWN=1`; m7q `PASSED=37 FAILED=0 KNOWN=0` | same |
| `node tests/test-369-writer-inventory.cjs` | 0 | `PASS=31 FAIL=0` | same |
| `node tests/test-408-writers.cjs` | 0 | `passed=58 failed=0` | same |
| `node tests/test-408-doors.cjs` | 0 | `passed=23 failed=0` | same |
| `node tests/test-408-module.cjs` | 0 | `passed=183 failed=0` | same |
| `node tests/test-408-agent.cjs` | 0 | `passed=66 failed=0` | same |
| `node tests/test-408-reference.cjs` | 0 | `passed=67 failed=0` | new |
| `node scripts/check-render-coverage.cjs` | 0 | exit 0 | same |
| connector registry, orchestration projection, harness manifest `--check` | 0 | green | same (this plan changes no surface the generators read) |

## Deviations from Plan

None in the build. Notes:
- The method text is restyled, not copied: the owner text's emoji headings, box-drawing templates and em dashes are gone; the restyled chains keep the owner order and steps. The owner text stays the authority (design 8.3); only its sha256 is in the file.
- The reference says the reader is "a separate context of the same model" and never uses the word "independent" (Canon Part 12, T-408-20 of plan 04).
- Phase 2 uses the owner's transformation table as one example in plain text ("How do we reduce this cost?" becomes "How can this cost become a point of difference?"); the record holds no example.

## Known Stubs

None.

## Threat Flags

None. T-408-21 (F8 static scan), T-408-22 (F1, F11), T-408-23 (F10) and T-408-24 (F12) are mitigated.

## Self-Check: PASSED

- Files: references/methodology/structure-argument-opportunity.md, tests/test-408-reference.cjs exist; references/methodology/structure-argument.md ends with "## Opportunity mode".
- Commits: c2c0d918b, 925e79bbf, bc967734f, c197fdb07 exist on main.

## Report

STATUS: DONE
CHANGED: c2c0d918b, 925e79bbf, bc967734f, c197fdb07 (references/methodology/structure-argument-opportunity.md, references/methodology/structure-argument.md, tests/test-408-reference.cjs); this SUMMARY.
VERIFIED: the BEFORE and AFTER table and the guard table above; acceptance commands of both tasks; no raw U+2013, U+2014 or box-drawing character in the new or changed files.
UNVERIFIED: the Desktop chat rendering of the reference through the run-methodology prompt on a real host (F11 proves the stdio wire only); the standing skeleton cross-check leg (plan 408-08).
RISKS: test-354-concurrency-surfaces K4 (browser banner timing) can flake inside the m7q sweep, as in the 408-04 run 1; F11 and F14 spawn child processes (the stdio server and two 389 tests), so the file takes about 1 minute.
NEXT: run plan 408-06.
