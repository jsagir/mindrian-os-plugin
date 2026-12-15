---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 04
subsystem: part8-egress-guard
tags: [part8, guard, job-key, nest, need-text, reserved-keys, theo]
requires:
  - 412-01 (activation(), pinnedNestEnums(), _proveKnownToolShapeWithReason, the exact-schema rule, tests/fixtures/412/guard-fixtures.cjs)
provides:
  - step R in _classifyUnscoped (reserved keys nest, need_text, job, packet_version decided before every early allow)
  - step 1e nest rules (wire only) and _proveNestBlock(nest) -> {ok} | {ok: false, code}
  - step 0d (need_text) and the verdict mark need_text true; a marked verdict keeps only closed fields
  - block classes nest_not_on_wire, nest_not_accepted, job_key_inactive, nest_with_shape, nest_invalid (code), nest_not_minted, need_text_inactive, need_text_refused
  - the nest allow {verdict allow, class known_tool_shape, reason "nest: closed handles"} after the step 1 scan
  - the exact-schema rule proves the raw payload (before step 0 normalization)
  - _resetToolClassTableForTest(path) test seam
  - trippedBy categories for the new classes
affects: [412-05, 412-07, 412-11, 412-12]
tech-stack:
  added: []
  patterns:
    - a reserved-key step that only blocks or marks, run before every allow
    - an out-parameter mark from _classifyUnscoped to classify (keeps the scan and the arms in one function body, test-366 G10)
    - an allow-list of closed fields for a marked verdict
key-files:
  created:
    - tests/test-412-guard-nest.cjs
    - tests/test-412-guard-reserved-order.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-04-codex.md
  modified:
    - lib/core/part8-egress-guard.cjs
    - tests/part8-egress-guard-hook.test.cjs
    - tests/test-260917-dgf-part8-hook-disposition.cjs
    - tests/test-386-job-key-shortcut.cjs
    - tests/test-396-bypass-2-sibling-key.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/deferred-items.md
decisions:
  - "412-04: a job or packet_version key on brain_ask (a words-leg tool) now blocks schema_invalid extra_key before every other rule; four suites that pinned the old E-JOB parity were re-pinned to design rule 3"
  - "412-04: step 0a (operational and auth allows) never allows a nest pending payload, whatever the class table says (Codex M2)"
  - "412-04: a verdict marked need text keeps only closed fields; leaf_path and the shape field name are dropped (Codex M1)"
  - "412-04: the need-text mark goes from _classifyUnscoped to classify through an out-parameter, so the scan and the arms stay in one function body"
  - "412-04: the guard gets a tool class table test seam, because the shipped table has no auth tool"
metrics:
  duration: 40min
  completed: 2026-12-15
  tasks: 3
  files: 9
requirements-completed: [JOBK-01, JOBK-02, JOBK-03, JOBK-04, JOBK-05, JOBK-36, JOBK-41]
---

# Phase 412 Plan 04: Step R, step 0d and the wire-only nest rules Summary

The guard now decides the reserved keys (nest, need_text, job, packet_version) in a new step R, before every early allow. A nest block allows only on the wire, only on recommend_chain and commands_for_problem_type, only with job_key_channel true, never beside a shape, only when it proves against the pin, and only when it equals the block callTool minted. The decisions read the raw payload, so a fullwidth or zero-width variant of a pinned id blocks.

## What was built

- **Step R** (right after the non-object check, before step 0a). It only blocks or marks.
  - Own key `nest` on any tool: step 1e now. A pass sets nestPending. No later arm can allow the payload; only the nest allow right after the step 1 scan and the exact schema can.
  - Own key `need_text` on any tool: step 0d now. Bit words_leg false gives need_text_inactive. A non-shim tool, wire true or a value other than true gives need_text_refused. Else the key is removed and the verdict carries `need_text: true`. The payload then goes through today's flow (plan 07 adds step 1f).
  - Own key `job` or `packet_version` on recommend_chain, commands_for_problem_type, find_frameworks_for_problem_type, brain_ask, find_bottlenecks, find_whitespace or persona_card: block schema_invalid code extra_key. Other tools keep the packet rule.
- **Step 1e**, checks in order: nest_not_on_wire; nest_not_accepted; job_key_inactive; nest_with_shape; nest_invalid with one code from `_proveNestBlock`; nest_not_minted; schema_invalid on the rest (a rest of `{}` gives problem_type).
- **_proveNestBlock**: not a plain data object gives not_object; a key outside the three gives extra_key; a missing key gives its name; keys out of order give extra_key; then job_id (pinned user jobs), section_kind (the D-01 map), request_id (lowercase UUID v4). It is exported.
- **Raw payload**: the exact-schema rule proves the raw payload and the normalized payload (without nest when nestPending). The old prenormal copy is gone. Step 0 normalization returns a copy and never changes raw.
- **Verdicts** carry a constant reason and at most a fixed code. No verdict carries a payload value or key name (legs N1, N2, R1, R3, R4).
- **trippedBy** maps the new classes to unexpected_key (nest_invalid with a range code maps to param_out_of_range), so a refusal does not say "a private detail".

## Commits

| Step | Commit | Message |
|------|--------|---------|
| Task 1 (RED) | 7661a40b5 | test(412-04): red legs for reserved-key order, step 0d and the nest rules |
| Tasks 2 and 3 (GREEN) | 56675d483 | feat(412-04): step R, step 0d and the wire-only nest rules decided on the raw payload |
| Review RED | 7fc01e008 | test(412-04): red legs for the Codex round 1 findings M1, M2, m1, m2 |
| Review GREEN | d00793063 | fix(412-04): close Codex round 1 findings M1 and M2 |
| Review file | c1e218389 | docs(412-04): Codex Goldfish review, round 1 FAIL (M1, M2, m1, m2), round 2 PASS |

Tasks 2 and 3 went into one feat commit; the plan names one feat commit after Task 3.

## Codex review (OR-412-6)

- Round 1 on 56675d483: FAIL. M1: a verdict marked need text kept a caller key name in `field` (shape arm) or `leaf_path` (sibling block). M2: the step 0a operational and auth allows did not check nestPending, so a ranked read reclassified in the table would skip the scan (latent; the shipped table classes both reads as content). m1: no test that the nest allow follows the scan. m2: three re-pinned legs did not check the code.
- Each finding got a red leg first (R4, R5, N7, J3/J7/J8). The fix is in d00793063.
- Round 2: PASS. M1, M2, m1 and m2 CLOSED. No new Blocker or Major.
- The first Codex run waited on stdin and hit the 1500 s timeout with no output. The rerun closed stdin.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Tool class table test seam**
- **Found during:** Task 1
- **Issue:** R1 needs an auth tool name. data/theo-tool-classes.json has no auth tool, and the guard had no seam for the table.
- **Fix:** `_resetToolClassTableForTest(path)` (same idiom as the activation and pin seams). The test writes a table copy with one auth probe name.
- **Commit:** 56675d483

**2. [Rule 3 - Blocking] Four existing suites pinned the old brain_ask job-key behaviour**
- **Found during:** Task 3
- **Issue:** The plan says every existing guard and hook suite stays green, but design rule 3 and the plan action block job and packet_version on brain_ask. Five legs pinned the old E-JOB parity (job key equals no job key). All four suites passed at 954b8e79c in a clean worktree, so the change is from this plan and is designed.
- **Fix:** tests/test-386-job-key-shortcut.cjs J1, J3, J7, J8 assert the block (J7b and J8b keep the plain verdicts). tests/test-396-bypass-2-sibling-key.cjs S4 asserts the block. tests/test-260917-dgf-part8-hook-disposition.cjs LEG0-P1 asserts the block. tests/part8-egress-guard-hook.test.cjs moves the ambiguous packet of PB8-07 and PB8-08 to brain_query and adds a leg that the brain_ask packet exits 2 with and without the Brain.
- **Commit:** 56675d483 (code checks added in 7fc01e008)

**3. [Rule 2 - Critical] trippedBy categories for the new classes**
- **Issue:** Without a mapping, a refusal for a nest or need_text block said "a private detail".
- **Fix:** the classes map to unexpected_key or param_out_of_range (leg T1).
- **Commit:** 56675d483

**4. [Rule 2 - Critical] Codex M1 and M2** (see the review section). Commit d00793063.

**5. The need-text mark uses an out-parameter**
- The plan says to record the mark on the verdict. Every return in `_classifyUnscoped` would need it, and tests/test-366-guard-navigator-release.cjs G10 needs the scan and the arms in that one function body. So `_classifyUnscoped(payload, opts, mark)` sets `mark.needText`, and `classify` adds the mark.

## Verification

- tests/test-412-guard-nest.cjs: 8 of 8 (N1 to N7, T1). tests/test-412-guard-reserved-order.cjs: 5 of 5 (R1 to R5). R2 sends each reserved-key payload through callTool against the capture server: every call returns egress_blocked and the server counts 0 requests.
- The plan verify set exits 0: test-412-guard-nest, test-412-guard-reserved-order, test-412-guard-schemas, test-361-egress-shapes, test-386-typed-theo-allow-arms, lib/core/part8-egress-guard.test.cjs, test-396-bypass-5-theo-tool-arms, test-3692-theo-verdict, part8-egress-guard-hook.test, test-260917-dgf-part8-hook-disposition, test-407-part8, test-408-part8. Also green after the fix: test-366-guard-navigator-release, test-386-job-key-shortcut, test-396-bypass-2-sibling-key, part8-egress-e2e-smoke, test-36925-theo-ask, test-396-compose-envelope, test-c8j-brain-wire, test-c8j-chain-consumer, test-411-byte-identity, test-412-file-a-source.
- Sweep: 288 test files that load the guard or brain-client, after the feat commit. 31 fail, and each also fails at 954b8e79c in a clean worktree. 29 have the same failure lines on both sides. See deferred-items.md.
- Acceptance: the class-name grep counts 7 lines (5 or more needed). Class O scan: totalFlagged 0. No em dash or en dash in the guard, the new tests, the re-pinned tests or the review file.

## Deferred Issues

See deferred-items.md, section "From plan 412-04". This plan adds two pre-existing failures to the list (llm-name-suggester, research-corpus). It fixed none.

## Known Stubs

None. The need-text mark has no reader until plan 07 (step 1f). This is by plan.

## Threat Flags

None. The surfaces changed are in the plan threat register (T-412-13 to T-412-17). The new test seam changes only a file path in a test process.

## TDD Gate Compliance

RED 7661a40b5 (test), then GREEN 56675d483 (feat). Review cycle: RED 7fc01e008 (test), then GREEN d00793063 (fix). No REFACTOR commit.

## Self-Check: PASSED

STATUS: DONE. Plan 412-04 is complete. Codex round 2 gave PASS.
CHANGED: lib/core/part8-egress-guard.cjs; tests/test-412-guard-nest.cjs and tests/test-412-guard-reserved-order.cjs (new); 4 suites re-pinned to design rule 3; reviews/412-04-codex.md; deferred-items.md. Commits 7661a40b5, 56675d483, 7fc01e008, d00793063, c1e218389.
VERIFIED: 13 of 13 new legs; the plan verify set and 10 neighbour suites exit 0; 288-file sweep with no new failure against 954b8e79c; Class O scan 0; Codex round 2 PASS.
UNVERIFIED: the sweep ran before the fix commit d00793063 (the fix only narrows; the verify set ran after it). No live Theo call. No release.
RISKS: a job or packet_version key on brain_ask, find_bottlenecks, find_whitespace or persona_card now blocks. Before, brain_ask decided the question and ignored the job key. A caller that adds a job key to these tools will be refused.
NEXT: plan 412-05 (callTool snapshot, mintedNest, front refusal of a caller nest) uses step 1e and _proveNestBlock. Plan 412-07 reads the need_text mark.
