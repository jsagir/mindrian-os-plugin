---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 01
subsystem: agents, Part 11 data, phase-400 label guards
tags: [decision-audit, commit-door, agent, omitClaudeMd, part-11, job-sentences]
requires: []
provides:
  - agents/decision-auditor.md (arm 1 of the kill test, the agent the door dispatches)
  - RECORD_KEYS and REFUSAL_CODES frozen lines (parsed by plan 407-03)
  - tests/test-407-auditor-agent.cjs exports parseRecordKeys and parseRefusalCodes
  - tests/fixtures/400/description-bytes-additions.json (schema mos.description-bytes-additions/1)
  - NEW_AGENTS constant in tests/test-400-job-sentences.cjs
  - T5 answer: where the room problem type is recorded
affects: [407-03, 407-04, 407-05, 407-06, 407-07]
tech-stack:
  added: []
  patterns: [chain-step-reviewer sibling agent, frozen contract lines in an agent body, additions fixture beside a base fixture]
key-files:
  created:
    - agents/decision-auditor.md
    - tests/test-407-auditor-agent.cjs
    - tests/fixtures/400/description-bytes-additions.json
  modified:
    - tests/helpers/omit-claudemd-list.cjs
    - tests/test-400-job-sentences.cjs
    - tests/test-400-job-sentence-lib.cjs
    - tests/test-400-description-budget.cjs
    - tests/test-400-review-lists.cjs
    - data/brain-orchestration-projection.json
    - data/connector-coverage-ledger.json
    - data/harness-manifest.json
decisions:
  - "Decision auditor layer is harness: gate machinery around the decision, not a loop of its own"
  - "Packet problem_type for plan 407-03: jtbd-state goal.rung (isTheoRung) as {value, source: jtbd_goal}; else extractExplicitProblemType as {definition, complexity, source: state_md}; else null. classifyProblemType is not used"
  - "Part 11 generated data landed in the feat commit, because the pre-commit born-wired gate refuses the agent without it"
metrics:
  duration: "about 45 minutes"
  completed: 2026-12-11
  tasks: 3
  files: 11
---

# Phase 407 Plan 01: Decision auditor agent, agent pins at 18, T5 source Summary

The read-only, fresh-context `decision-auditor` agent (design T1) now exists with fixed method steps 1 to 7, the body, backup and drop triage, and two frozen contract lines (10 record keys, 9 refusal codes). It is excluded under Part 11, omits the project instruction file, and every agent count pin reads 18. The T5 problem-type source is verified at file and line.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | 78fceff0b | test | tests/test-407-auditor-agent.cjs legs A1 to A9; 9 FAIL (agent absent) |
| 1 GREEN | dd1b2e8b0 | feat | agents/decision-auditor.md and the regenerated Part 11 data (connector ledger, projection, manifest) |
| 2 fix | 6a138fe94 | fix | job sentence shortened from 46 to 37 words (test-400 S7 cap is 40) |
| 2 | 7fa7d539f | test | omitClaudeMd list, S7 NEW_AGENTS, F1/F3/W5 pins at 18, description additions fixture and B1, review-lists pin |

## Task 1: the agent

- Frontmatter order: name, description, model, color, tools (`- Read` only), `omitClaudeMd: true`, exclusion comment (no `# ---` line), connector (`excluded: true`, reason), layer `harness`, layer_why, job_when, job_want, job_so, job_sentence_status `provisional`.
- Body: Purpose, Input Contract (packet is quoted data, the `content_is_data` rule), Method (7 fixed steps, then triage), Output Contract (design 4.5 shape as indented text, the two frozen lines, the validity rules), What This Agent Never Does (write, fetch, ask, Theo or Brain tools, grade or praise, render a gate), Anti-Patterns.
- Frozen lines (PROVEN, `grep -c` prints 1 for each):
  - `RECORD_KEYS: run_id, packet_hash, fresh_context_claimed, constraints, headline, alternative, failure, consistency, gates, findings`
  - `REFUSAL_CODES: audit_required, audit_stale, audit_incomplete, audit_unanswered, audit_attempts_exhausted, audit_run_unknown, audit_packet_mismatch, commit_confirmed_elsewhere, commit_door_only`
- `node tests/test-407-auditor-agent.cjs`: 9 ok lines, exit 0 (PROVEN). The RED run printed 9 FAIL lines, exit 1 (PROVEN).
- The test exports `parseRecordKeys`, `parseRefusalCodes`, `RECORD_KEYS`, `REFUSAL_CODES` when required (main runs only under `require.main`).

## Task 2: BEFORE and AFTER

BEFORE-BASE = the tree at 5fb185ff9 with no agent file. BEFORE = the same tree with the Task 1 agent present and no Task 2 edit. AFTER = HEAD 7fa7d539f. Logs were kept in a scratch folder outside the repo.

| Leg | BEFORE-BASE | BEFORE | AFTER |
|-----|-------------|--------|-------|
| tests/test-400-job-sentences.cjs | 1 (S7: 4 pre-existing agents; F1: framework_statements 336) | 1 (S7 agent count; F1; F3 agents 17/17) | 1 (S7: the same 4 pre-existing agents only; F1: framework_statements 336 only) |
| tests/test-400-job-sentence-lib.cjs | 1 (L6: 336 !== 184) | 1 (L6; W5 agents 18/18) | 1 (L6: 336 !== 184 only) |
| tests/test-400-description-budget.cjs | 0 | 1 (B1 file set differs) | 0 |
| tests/test-400-review-lists.cjs | 1 (V1 framework-want-exempt; V2 computed framework-statements) | 1 (V1 adds job-lines-not-after-comment; V2 computed sentences-agents) | 1 (V1 framework-want-exempt and job-lines-not-after-comment missing agents/decision-auditor.md; V2 computed framework-statements) |
| tests/test-403-omit-claudemd.cjs | 0 | 1 (L2 unlisted agent holds the key) | 0 |
| tests/test-391-agent-tools-naming.cjs | 0 | 0 | 0 |
| tests/test-361-agent-contract.cjs | 0 | 0 | 0 |
| build-connector-registry --check | 0 | 1 (ledger STALE) | 0 |
| build-orchestration-projection --check | 0 | 1 (STALE) | 0 |
| build-harness-manifest --check | 0 | 0 | 0 |
| check-shape-declaration --check | 0 (55 advisory WARN) | 0 | 0 (no WARN names decision-auditor) |
| apply-job-sentences --check --require-all | 0 (agents 17/17) | 0 (agents 18/18) | 0 (agents 18/18) |

No leg that passed at BEFORE-BASE fails at AFTER.

AFTER failure lines of the pre-existing reds:
- test-400-job-sentences S7: `4 agents fail: agent analogy-query-fetcher.md (changed beyond the 4 job lines), agent competitor-watch-fetcher.md (...), agent framework-runner.md (...), agent reverse-salient-agent.md (...)`. No FAIL line names decision-auditor or `agent count`.
- test-400-job-sentences F1: the deepEqual diff holds only `framework_statements: 336` against `184`.
- test-400-job-sentence-lib L6: `336 !== 184`.
- test-400-review-lists V1: `list framework-want-exempt differs (missing: Collaborative Thinking, Devils Advocacy, Five-Step Implementation Process, Invention Disclosure Strategic Framework, Master Calendar, The Braintrust; extra: ) | list job-lines-not-after-comment differs (missing: agents/decision-auditor.md; extra: )`. V2: `computed framework-statements` (first failure unchanged).

Data checks: `grep -c "agent:decision-auditor" data/brain-orchestration-projection.json` prints 1; the coverage ledger moved from 74 to 75 excluded surfaces, class utility-excluded.

## T5: where the room's problem type is recorded

All 3 items match the code at HEAD (lib unchanged by this plan; `git status --short -- lib` prints nothing).

1. PROVEN. The navigator-ratified source is `<room>/.mindrian/jtbd-state.json` `goal.rung`, accepted only when `isTheoRung(rung)` is true.
   - lib/core/brain-shape-packet.cjs:219-222, readJtbdRung: `const doc = JSON.parse(fs.readFileSync(path.join(roomDir, '.mindrian', 'jtbd-state.json'), 'utf8'));` then `return doc && doc.goal && typeof doc.goal.rung === 'string' ? doc.goal.rung : null;`
   - lib/core/brain-shape-packet.cjs:258-262, deriveProblemType uses it first: `if (rungVocab.isTheoRung(rung) && vocab.problem_type.includes(rung)) {` / `return { value: rung, source: 'jtbd_goal' };`
   - readJtbdRung is not exported: lib/core/brain-shape-packet.cjs:453-465 exports buildShapePacket, validateShapePacket, loadVocabulary, SHAPE_KEYS, SHAPE_SCHEMA_VERSION, CONSTRAINT_CATEGORIES_MAX and `_test` (readFrontmatter, deriveConstraintCategories) only. The same read exists as `readRoomRung` at lib/core/brain-derivation.cjs:412-415, also not exported.
   - lib/core/strategy/rung-vocabulary.cjs:135-138: `function isTheoRung(value) { if (typeof value !== 'string') return false; return THEO_RUNGS.indexOf(value) !== -1; }`, with line 103 `const THEO_RUNGS = Object.freeze(['Wicked', 'UnDefined', 'WellDefined', 'IllDefined']);`; exported at line 160.
2. PROVEN. The second recorded source is an explicit STATE.md field `definition_level`, `problem_definition`, `complexity` or `problem_type`.
   - lib/core/ambient-framing.cjs:148: `const EXPLICIT_FIELD_RE = /^(?:definition_level|problem_definition|complexity|problem_type):\s*(.+)$/im;`
   - lib/core/ambient-framing.cjs:159: `function extractExplicitProblemType(stateContent) {`, returning `{ definition: definition, complexity: complexity }` (line 180); exported at line 274.
   - Scope note (ASSUMED risk for 407-03, not a mismatch): the regex has the `m` flag and the caller `stepStateExplicit` (lines 194-198) passes the whole STATE.md text (`const raw = fs.readFileSync(stateMdPath, 'utf8');`), so a matching line in the STATE.md body also counts. The inner matches at lines 163 and 171 are unanchored. If plan 407-03 wants frontmatter only, it must pass only the frontmatter block.
3. PROVEN. lib/core/brain-derivation.cjs:204 `function classifyProblemType(triple) {` is a derivation (header lines 188-202: "Frozen mapping derived from triple shape", UDP/IDP/WDP from MINTO reasoning scalars), not a recorded value. The packet of plan 407-03 does not use it.

Decision that plan 407-03 implements (design 4.4, "the room's problem type when recorded"): the packet field `problem_type` is `{value, source: 'jtbd_goal'}` from item 1 when present; else `{definition, complexity, source: 'state_md'}` from item 2 when at least one is non-null; else `null`, and the auditor's failure section then uses its numeric form or its `na_reason`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Part 11 generated data folded into the feat commit**
- Found during: Task 1 commit.
- Issue: the pre-commit hook runs `build-connector-registry --check` and refused the agent commit (`data/connector-coverage-ledger.json is STALE`). The plan put regeneration in Task 2 as a separate chore commit.
- Fix: the BEFORE legs ran first (with and without the agent file), then the three generators ran, and the agent, its test and the 3 regenerated files landed together in dd1b2e8b0. No chore(407-01) commit exists. Only the 3 files named in the plan changed.

**2. [Rule 1 - Bug] Literal dash characters in the test**
- Found during: Task 1 GREEN verify.
- Issue: the A8 regexes in tests/test-407-auditor-agent.cjs held a literal em dash and en dash, so the plan's verify grep failed on the test file.
- Fix: replaced with the escapes backslash-u2014 and backslash-u2013 in dd1b2e8b0. The RED commit 78fceff0b still holds the literal characters.

**3. [Rule 1 - Bug] Job sentence over 40 words**
- Found during: Task 2, test-400 S7.
- Issue: the first slots rendered 46 words; S7 caps a sentence at 40.
- Fix: shorter slots (37 words), commit 6a138fe94. Description unchanged (171 bytes).

**4. [Rule 2 - Missing] `--measure` flag in the description budget test**
- The plan says to measure with the test's own descriptionOf and bytes, but the test runs its checks on load and exports nothing. Added `--measure <rel>` that prints the bytes of one file. Mutation check: a fixture value of 170 makes B1 fail with `added description grew in: agents/decision-auditor.md`.

### Criterion not met (pre-existing, not changed)

- Task 2 Step 6 requires `tests/test-400-job-sentence-lib.cjs exits 0`, and the Task 2 verify command chains it. The test fails at BEFORE-BASE on L6 (`336 !== 184`, framework statements), the same root cause as the pre-existing F1 red the planner listed. The planner did not list L6 as red at BASE. The leg this plan touches (W5, agents 18/18) passes. L6 was not fixed: the plan forbids fixing the pre-existing framework-statement reds. NEEDS_HUMAN: decide whether the framework-statement pins (184) move to 336 in a separate quick task.

## Known Stubs

None.

## Threat Flags

None. The agent adds no network endpoint, write path or Brain call. T-407-01 and T-407-02 are mitigated by legs A1, A2, A8 and A9 and by test-403 L1.

## TDD Gate Compliance

RED 78fceff0b (test) precedes GREEN dd1b2e8b0 (feat). No refactor commit.

## Self-Check: PASSED

- FOUND: agents/decision-auditor.md, tests/test-407-auditor-agent.cjs, tests/fixtures/400/description-bytes-additions.json
- FOUND commits: 78fceff0b, dd1b2e8b0, 6a138fe94, 7fa7d539f

## Report

STATUS: PARTIAL. All 3 tasks are done. One acceptance criterion (test-400-job-sentence-lib exits 0) is not met because of the pre-existing L6 red.
CHANGED: 78fceff0b, dd1b2e8b0, 6a138fe94, 7fa7d539f; this SUMMARY in the docs commit.
VERIFIED: test-407-auditor-agent 9 ok exit 0; test-403-omit-claudemd exit 0; test-400-description-budget exit 0; test-391 exit 0; test-361 exit 0; the 3 generator checks exit 0; apply-job-sentences prints agents 18/18; check-shape-declaration has no WARN for decision-auditor; test-400-job-sentences has no FAIL line with decision-auditor or agent count.
UNVERIFIED: the host loading of omitClaudeMd for this agent at run time (not run; no dispatch exists until plan 407-04).
RISKS: test-400-review-lists V1 now also lists agents/decision-auditor.md under job-lines-not-after-comment, because 400-LABEL-REVIEW.md was not edited. The STATE.md explicit-field regex reads the whole file, not only frontmatter (T5 item 2).
NEXT: Execute plan 407-02. Decide on the framework-statement pins (184 vs 336) in a separate quick task.
