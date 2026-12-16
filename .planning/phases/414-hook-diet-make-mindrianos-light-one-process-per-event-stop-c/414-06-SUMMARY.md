---
phase: 414-hook-diet-make-mindrianos-light-one-process-per-event-stop-c
plan: 06
subsystem: hooks/PostToolUse
tags: [hook-diet, dispatcher, m2, t2, dead-code]
requires: ["414-02", "414-03", "414-04", "414-05"]
provides: ["run() in frontmatter-schema-validator, async-artifact-auto-commit, auto-explore-fingerprint", "posttool-write-dispatch CHECKS with 7 entries", "T2 projection after proven-dead deletion"]
affects: ["414-07 (wires the 7-entry dispatcher in hooks.json)", "414-08 (measured T2)"]
key-files:
  modified: [scripts/frontmatter-schema-validator.cjs, scripts/async-artifact-auto-commit.cjs, scripts/auto-explore-fingerprint.cjs, scripts/posttool-write-dispatch.cjs, tests/test-414-posttool-dispatch.cjs, scripts/intent-classifier.cjs, scripts/on-stop]
decisions:
  - "CTO decision T1/T2 conflict: full applied; the design 5.2 fallback is not used."
  - "Dead code deleted only with the 4 grep proofs per candidate; the candidate set ran out at 19 deleted shipped lines (target G 23)."
metrics: {completed: "2026-12-17", tasks: 3, commits: 3}
---
# Phase 414 Plan 06: full write dispatcher (7 checks) and the T2 dead-code close Summary

frontmatter-schema-validator, async-artifact-auto-commit and auto-explore-fingerprint export run() under the design 3.3 contract (no process.exit, no listener, no fd 0 read); their CLI branch keeps the old behaviour. The dispatcher CHECKS hold the 7 design 3.3 ids in order with budgets 6000, 1000, 1500, 800, 800, 1500, 1500. Five proven-dead items in intent-classifier.cjs and on-stop are deleted. The T2 projection passes by 3 shipped lines.

Commits (branch work/414-hook-diet): 02b513c42 test (red X1 to X3), 7291d0553 feat (conversions, 7 CHECKS), bcb93e4b3 refactor (dead code).

## T2 projection (Step A and Step D)

BASE_414 = c8332b393. Ledger: `node tests/helpers/hook-weight-414.cjs --ledger c8332b393`.

| Value | Before deletion (7291d0553) | After deletion |
|---|---|---|
| A (shipped added) | 493 | 496 |
| D (shipped deleted) | 408 | 427 |
| E7 (7 PostToolUse write entries, hooks.json 259-328) | 70 | 70 |
| E1 (1 dispatcher entry, multi-line style) | 10 | 10 |
| write-scope command line | +1 -1 | +1 -1 |
| wrapper scripts/write-scope-check | -12 | -12 |
| P_A = A + E1 + 1 | 504 | 507 |
| P_D = D + E7 + 1 + 12 | 491 | 510 |
| G = P_A - P_D + 10 | 23 | |
| P_D - P_A | -13 | +3 |

Step D: P_D (510) is greater than P_A (507). T2 is projected to pass by 3 lines. The 10-line margin target (G 23) is not reached: the deletion gives 19 deleted and 3 added lines (net 16), and no further candidate passes the 4 proofs (scanner below). 414-08 touches no shipped file; 414-07 adds only the counted hooks.json lines and the catalogue line (+1 -1). Measured T2 is a 414-08 result, not this projection.

## Dead-code proof table

Proofs: (1) `grep -n "\bNAME\b" <file>`; (2) `grep -rnw NAME --include=*.cjs/js/mjs/ts/sh/json/md lib scripts bin hooks tests test commands skills agents pipelines data .claude-plugin` minus the own file; (3) `grep -rn "'NAME'\|\"NAME\"" lib scripts tests test`; (4) bash only: `grep -rn "source .*on-stop\|\. .*on-stop" scripts hooks`.

| # | File | Candidate | (1) in file at 7291d0553 | (2) other files | (3) string form | (4) | Lines |
|---|---|---|---|---|---|---|---|
| 1 | scripts/intent-classifier.cjs:1158 | function resolveRoomsRootForNav (with its doc comment) and its name in the "PRESERVED" comment at 216-217 | 2 (definition and the comment) | 0 | 0 | n/a | -13, comment -2 +2 |
| 2 | scripts/intent-classifier.cjs:1079 | const TRACE_KEEP_AFTER_ROTATE | 1 | 0 | 0 | n/a | -1 |
| 3 | scripts/intent-classifier.cjs:102 | STOP_WORDS in the destructured require of stop-words.cjs (tokenize kept) | 1 | 23, each the own STOP_WORDS of lib/core/intent/stop-words.cjs or its importers; module.exports of intent-classifier has no STOP_WORDS | 1: tests/test-3692-thin.cjs:249 reads content-tokens.cjs exports, not intent-classifier | n/a | -1 +1 |
| 4 | scripts/intent-classifier.cjs:3157 | local const sealedRooms in emitBindingGate | 1 inside emitBindingGate (hits at 717-903 are a separate function's own local) | 2: tests/test-209-engine-arm-contract.cjs passes `sealedRooms: []` as an argument field that emitBindingGate never read | 0 | n/a | -1 |
| 5 | scripts/on-stop:506 | ROOM_SLUG=$(basename ...) | 1 (never read; no export, no set -a) | 14, each another file's own variable | 0 | 7 hits, all comments or text; no source command | -1 |

Total: 19 deleted, 3 added (shipped). Scanner for more candidates, all 18 Task 3 files: top-level names used once (comments stripped) and function-local consts with no later use in the same top-level function. Result: no further candidate (one false positive, resolvePluginRoot in gsd-artifact-graph-hook.cjs, is called at line 173). The scanner finds candidate 4 on the 7291d0553 copy, so it detects this class.

## Verification

- 414 files, both flag values (unset, cli): test-414-posttool-dispatch 13/0, test-414-stop-intake 9/0, test-414-stop-flag-gone 2/0, test-414-voice-cadence 19/0, test-369-hook-require-graph 5/0, test-198-adapter-budget 11/11.
- Every test that loads intent-classifier or on-stop (127 files) plus the above, both flag values, 6 in parallel: 200 of 260 runs green. 26 files are red at 7291d0553 with the same exit (pre-existing, list below). 7 runs were red only under load; each passes when run alone (pre-compact-snapshot cli, skill-activation-router cli, test-241-guardian-tripolar-parity cli, test-261029-kqv-stop-skip-recompute cli, test-367-catchup-cli cli, test-36925-brief-wiring cli, test-400.4-hook-run-exports unset).
- run-all-400.4: PASSED=100 FAILED=7 KNOWN=5 on both flag values (same as the 414-05 record).
- run-all-400.5: PASSED=5 FAILED=1 (the 400.4 sub-suite) on both flag values (same as the 414-05 record).
- run-all-3551: PASS=63 FAIL=5 on both flag values; the failing leg set is byte-identical to a clean run at 7291d0553 (tri-polar, dependency-diff, 355-direction-agreement, 356 x3, 272 cache-probe, run-all-272/355/356, auto-explore-fingerprint subtest 11, connector-tier-d-hooks).
- Pre-existing reds at 7291d0553 (not caused by this plan): lib/memory debouncer-drain-at-prompt, feynman-minto-guardian, guardian-onstop-reaches-user, minto-debounce-consumer-census, offer-presenter, on-stop-snapshot, problem-type-router, session-start-triple-injection, userpromptsubmit-integration (cli); test/83-hook-dispatch, test/83-intent-classifier, test/84-smart-notebook-copilot; tests test-127.3-sibling-sweep, test-252-guard-census, test-260917-rooms-home-precedence (session-start-reconcile.cjs:32), test-261029-qef-hook-timeouts (A1), test-261030-8vd-onstop-wait, test-261030-a2s-classifier-parity, test-3696-isolation, test-384-perf-harness, test-400.4-one-voice, test-check-render-coverage, test-hmi-compliance-e2e, test-larry-intent-match, test-meter-gate-reach, test-render-registry-build. Whether each is red at BASE_414 is checked in 414-08 Task 2.

## Deviations

1. The previous executor stopped during Task 3 with the deletion uncommitted. This run checked each deleted item against the 4 proofs, kept all 5, and committed them. No edit was changed.
2. The orchestrator brief named the uncommitted files as 414-07 work. They are 414-06 Task 3 (both files are in the Task 3 list; 414-07 does not touch them).

## Known stubs

None.

STATUS: DONE
CHANGED: scripts/intent-classifier.cjs, scripts/on-stop (bcb93e4b3); earlier 02b513c42, 7291d0553.
VERIFIED: the commands above; T2 projection P_D 510 > P_A 507.
UNVERIFIED: Desktop Code local and Cowork (no behaviour change expected; hooks.json not touched here).
RISKS: the T2 margin is 3 lines. Any shipped line added in 414-07 beyond the counted hooks.json lines makes T2 fail at 414-08.
NEXT: 414-07 wires the dispatcher entry and the direct write-scope command.

Self-Check: PASSED (02b513c42, 7291d0553, bcb93e4b3 on work/414-hook-diet).
