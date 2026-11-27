---
phase: quick-261127-spx
plan: 01
subsystem: pre-commit guards
tags: [schema-guard, substrate-guard, spike, 405-desktop]
requires: []
provides:
  - "SCRATCH_DDL_PATH_PREFIXES in scripts/check-schema-aliases.cjs"
  - "DIFF_ONLY_PREFIX_RULE_EXEMPTIONS in scripts/check-substrate.cjs"
  - "tests/test-261127-spx-spike-scratch-exception.cjs (19 cases)"
affects: [405-00a]
key-files:
  created:
    - tests/test-261127-spx-spike-scratch-exception.cjs
  modified:
    - scripts/check-schema-aliases.cjs
    - scripts/check-substrate.cjs
decisions:
  - "Owner ruling 2026-11-27 (OR-29): narrow exception for the exact prefix .planning/spikes/405-desktop/ only; no --no-verify"
metrics:
  completed: 2026-11-27
  tasks: 4
  commits: 2
---

# Quick 261127-spx: narrow scratch exception for the 405 Desktop spike folder

One-liner: the schema guard excludes `.planning/spikes/405-desktop/` from its staged scan with a git exclude pathspec, the substrate guard exempts only the m3 rule for that prefix in the `--diff` scan, and the 405-00a Task 1 kit is committed through the pre-commit hook.

STATUS: DONE

CHANGED:
- c83d85148 `fix(quick-261127-spx): narrow scratch exception for the 405 Desktop spike folder in the schema guard and the substrate guard` (scripts/check-schema-aliases.cjs, scripts/check-substrate.cjs, tests/test-261127-spx-spike-scratch-exception.cjs).
- fa65d170d `spike(405-00): probe kit and local leg results (405-00a Task 1)` (the 10 kit files, unchanged, `git add -f`, explicit paths).
- This SUMMARY (not committed; the main session commits it).

VERIFIED (PROVEN):
- Task 1 red: the new test exited 1 with `12 passed, 7 failed`. The red set was exactly A1, A2, E1, G1, G2, M1, X1. The 12 controls (B1 B2 C1 C2 D1 D2 H1 H2 J1 J2 F1 G3) were green. TASK1-RED-OK.
- Task 2 green: `19 passed, 0 failed`. TASK2-GREEN-OK.
- Task 3 regression: test-precommit-hook-aliases 7 PASS lines; test-substrate-contract 10 passed, 0 failed; test-400-selection-domain 6 passed, 0 failed; test-239-sendpacket-parked 6 passed, 0 failed; test-3551-chokepoint exit 0; test-400-domain-store 8 checks passed; test-273-substrate-baseline-honest exit 1 with `203 !== 204` (unchanged, from before this quick). Private index run on the 10 kit files: schema guard 0, substrate `--diff` 0, `--check-sendpacket` 0. Privacy check (amendment C4) found nothing. TASK3-OK.
- Task 4: 10 files exist; privacy search (user name, host name, `/home/`) found nothing; no em dash or en dash; results.json has 2 runs, 32 events, all `pass`. The pre-commit hook ran and accepted the commit (the installed hook is byte-identical to scripts/hooks/pre-commit). TASK4-OK.
- Overall: `git status --short -- scripts tests .planning/spikes/405-desktop` is empty; 0 node_modules paths are tracked; `--baseline` reports 203.

UNVERIFIED: NONE.

RISKS:
- tests/test-273-substrate-baseline-honest.cjs is red before and after this quick: 203 measured against 204 documented. It is out of scope here. Because it is red, no second net exists today for a renamed file (T-spx-04): the `--diff` scan skips renamed files (`--diff-filter=ACM`), and 1 moved m3 line gives 204 and turns that test green without a real fix.
- T-spx-08 (accept): a symlink from another folder to a kit file passes both guards. The same gap exists today for `tests/` sources.
- The schema guard also skips removed lines in the spike folder. To remove the exception, delete the folder first in its own commit while the entry is present, then remove the entry and the test in a later commit.
- Another session committed 4567d0708 on this branch between the 2 commits of this quick. It holds no file of this quick.

NEXT: Commit this SUMMARY and the plan with explicit paths; plan 405-00a continues at its Task 2.

## Deviations from Plan

None. The plan executed as amended (19 cases, F1 with 5 rules, the C4 privacy check).

## Self-Check: PASSED
- FOUND: tests/test-261127-spx-spike-scratch-exception.cjs
- FOUND: c83d85148
- FOUND: fa65d170d
