---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 11
subsystem: commit door verification (Part 8 canary, Phase 407 runner, full-run differential)
tags: [part-8, canary, runner, differential, DA407-13, rollback-tag]
status: complete
requires: [407-08, 407-09, 407-10, 407-12]
provides:
  - tests/test-407-part8.cjs legs Z0 to Z6 (Z1 to Z5 of the plan plus a spy control and a restore check)
  - tests/run-all-407.sh (the "407 test list" leg, 9 test-407 legs, 26 neighbours, 7 checks, 4 run_known)
  - data/decision-advisor-table.json rebuilt after the 407-10 registry change (regression fix)
affects: [phase 407 verification, rollback checkpoint decision-audit-v1]
tech-stack:
  added: []
  patterns: [spies installed before the door modules load so destructured bindings are spied, positive spy control before the flow, canary in every room-text input, base export by git archive of the rollback tag]
key-files:
  created:
    - tests/test-407-part8.cjs
    - tests/run-all-407.sh
  modified:
    - data/decision-advisor-table.json
decisions:
  - "test-400-job-sentence-lib L6 runs under run_known with signature `336 !== 184` (red at the rollback tag with the same line), not as a plain neighbour"
  - "test-399-table B2 was a Phase 407 regression (407-10 changed the registry labels, the advisor table hash was not rebuilt); fixed by a rebuild that changes only the hash line, and test-399-table is now a leg of run-all-407"
  - "The Part 8 canary spies also cover net.connect, net.createConnection and tls.connect, and check that no child_process call carries the canary"
metrics:
  duration: "about 40 minutes (2026-12-11T07:58Z to 08:38Z)"
  completed: 2026-12-11
  tasks: "2 of 2"
  files: 3
---

# Phase 407 Plan 11: Part 8 canary, Phase 407 runner and full-run differential Summary

The commit door sends no room text anywhere, by runtime evidence. A canary `CANARY407<16 hex>` sits in the about node, the statement and every text field of the auditor record. Spies sit on every brain-client function export, fetch, http, https, net and tls before the door modules load. Both door paths (audited and override) record zero calls. `tests/run-all-407.sh` is green (PASSED=43 FAILED=0 SKIPPED=0 KNOWN=4), and all 141 legs of the 9 test-407 files pass. The full-run differential against `rollback/decision-audit-v1-start` found 1 regression: test-399-table B2, caused by 407-10. It is fixed. Every other failing leg is red at the tag with the same signature, or it is an environment state of this machine.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 | 3a3745605 | test | tests/test-407-part8.cjs, legs Z0 to Z6 |
| 2 | 6b4dac866 | test | tests/run-all-407.sh |
| 2 (Step 3 fix) | d763c567c | fix | rebuild data/decision-advisor-table.json; test-399-table leg added to run-all-407 |

## Task 1: Part 8 legs

| Leg | What it proves | Result |
|-----|----------------|--------|
| Z1 | decision-audit.cjs, lib/core/commitment-licence.cjs and scripts/commitment-licence.cjs require nothing that matches brain-client, mindrian-brain, theo, http or https, and hold no `fetch(`. The commit_decision registration of gate.cjs and all 7 `_door*` helpers hold no `brain_`, `brainClient`, `brain-client` or `fetch(` | ok |
| Z0 | Control: the brain-client spy and the fetch spy each record 1 call, then reset (a spy that records nothing cannot pass Z2 by accident) | ok |
| Z2 | Audited path: open, file_audit (3 body findings and 1 backup, canary in every text field), draw_findings, approve, reject, defer, reason card answer, draw_commit, gate_answer approve, list, checkLicence. Positive control: the canary is in the local audit packet. 0 egress spy calls; no child_process call carries the canary | ok |
| Z3 | Override path: open, draw_commit override no_audit, gate_answer approve, list. 0 egress spy calls | ok |
| Z4 | The decision_audit_override event (1 row) and the decision_audit_requested events (2 rows) hold no canary and no `CANARY407` prefix | ok |
| Z5 | agents/decision-auditor.md tools list equals `[Read]` with no mcp__ or brain_; the open dispatch is `requires_host_dispatch true, agent decision-auditor, verdict null` and names no brain, theo, http, mcp__ or onrender | ok |
| Z6 | Every wrapped function is restored (the restore runs in a finally) | ok |

Mutation check (PROVEN, not committed): a temporary `require('../../core/brain-client.cjs').getBrainUrl(String(args.statement))` line in `_doorOpen` made Z1 fail (`gate.cjs _doorOpen: token brain-client`) and Z2 fail (egress spy calls). The file was restored with `git checkout -- lib/mcp/tools/gate.cjs`.

Acceptance: exit 0; `grep -c CANARY407` prints 3; `grep -c finally` prints 3; 430 lines (min 120).

## Task 2: the runner

`tests/run-all-407.sh` follows the run-all-403.sh pattern. Its first leg, "407 test list", compares the explicit list of 9 files with `ls tests/test-407-*.cjs`. A probe with an unlisted file `tests/test-407-zz-probe.cjs` made that leg exit 1 and name the file (PROVEN; the probe file was removed). After it come the 9 test-407 legs, 26 neighbours (the 26 of the plan, minus test-400-job-sentence-lib, plus test-399-table), the 7 checks, and 4 run_known legs.

Final run: `PASSED=43 FAILED=0 SKIPPED=0 KNOWN=4`, exit 0. SKIPPED is 0 because the PDF stack is installed.

### Phase 407 legs (all pass)

| File | Legs |
|------|------|
| test-407-auditor-agent.cjs | 9 (A1 to A9) |
| test-407-door-events.cjs | 14 |
| test-407-decision-audit-core.cjs | 24 |
| test-407-commit-door.cjs | 38 |
| test-407-export-licence.cjs | 15 |
| test-407-export-licence-pdf.cjs | 8 |
| test-407-commit-command.cjs | 12 |
| test-407-part8.cjs | 7 |
| test-407-theo-sync.cjs | 14 |
| **Total** | **141 passed, 0 failed** |

## Full run: BEFORE/AFTER table

HEAD = d763c567c (after the fix). A peer commit 71382fe94 landed during the rerun; it adds 2 seed documents only and changes no code or test. Base = a clean `git archive` of tag `rollback/decision-audit-v1-start` (eb20bfb9d), extracted to a scratch folder outside the repo, with the repo's node_modules linked in. Only failing legs were run at base, as the plan says. Classes: pass, pre-existing (same signature at base), fixed, env (a state of this machine, not of the code).

| Run | HEAD result |
|-----|-------------|
| bash tests/run-all-407.sh | PASSED=43 FAILED=0 SKIPPED=0 KNOWN=4, exit 0 |
| bash tests/run-all-403.sh | PASSED=8 FAILED=2 SKIPPED=0 KNOWN=1, exit 1 |
| bash tests/run-all-400.sh | 1 failing leg (test-400-job-sentence-lib), exit 1 |
| bash tests/run-all-400.4.sh | PASSED=103 FAILED=5 KNOWN=4, exit 1 (was 102/6 before the fix) |
| bash tests/run-all-400.5.sh | PASSED=4 FAILED=2, exit 1 |
| node scripts/run-harness.cjs --check | 11 pass, 1 fail, 2 ghost, 5 declared, 19 total, exit 1 |
| node scripts/doctor.cjs --acceptance | 21/25, exit 1 |
| bash scripts/verify-release (verification only) | 35 passed, 0 failed, 3 warnings, "CLEAR TO RELEASE v2.0.0-beta.102", exit 0 |

Every failing leg:

| Leg (runner) | HEAD | Base (tag export) | Class |
|--------------|------|-------------------|-------|
| test-399-table B2 (400.4) | red before the fix: `DRIFT at built_from.registry_labels_sha256`; exit 0 after d763c567c | exit 0 | **fixed** (Phase 407 regression, see deviation 1) |
| test-400-job-sentence-lib L6 (400, 400.4, run_known in 407) | `336 !== 184` | `336 !== 184`, exit 1 | pre-existing |
| test-400-job-sentences F1 (403, 400.4, run_known in 407) | `framework_statements: 336` | `framework_statements: 336`, exit 1 | pre-existing |
| test-400-job-sentences S7 (403, 400.4) | 4 agents fail: analogy-query-fetcher, competitor-watch-fetcher, framework-runner, reverse-salient-agent | S7 needs git (`git show c1e496ae8:...` fails in an archive) | pre-existing; needs git, compared by the 407-01 BEFORE-BASE table (the same 4 agents) |
| test-400-review-lists V1, V2 (400.4, run_known in 407) | V1 `framework-want-exempt` (6 missing) and `job-lines-not-after-comment` (missing agents/decision-auditor.md); V2 `computed framework-statements` | V1 `framework-want-exempt` (the same 6); V2 `computed framework-statements`; exit 1 | pre-existing leg; one extra V1 line from 407-01 (see Risks) |
| test-339-theo-ask-compose (run_known in 407) | `# fail 2` (not ok 6 Arm 2, not ok 7 Arm 3a) | the same 2 lines, `# fail 2` | pre-existing |
| test-3551-tri-polar (400.4) | `dry-run must print exactly one JSON line, got:` | the same line, exit 1 | pre-existing |
| test-larry-intent-match "406 intent match" (400.5) | readers and egress: `undefined` vs `'intent_match'`, E4 on-arm | the same 2 failures, exit 1 (same temp HOME setup as the runner) | pre-existing |
| dist bundle stale check (403, run_known) | `dist bundle STALE` | `dist bundle STALE: bundle was generated from 2.0.0-beta.98` | pre-existing |
| run-all-400.sh inside 400.4 and 400.5 | red because of L6 only | not run as a whole | pre-existing (L6) |
| harness gate-worktree-hygiene (403, harness, doctor harness-policies) | 1 unregistered checkout `.claude/worktrees/agent-ab7fdf6d6e8c978c7`, status safe-orphan | needs git | env: the folder dates from 2026-12-02 09:39 (UTC+2), before the phase; not touched |
| doctor worktree-hygiene | the same folder | needs git | env |
| doctor verify-release-clean-tree | tracked drift of 1 file: `.planning/.mindrian/last-cascade.json` | needs git | env: a hook runtime file, modified at 07:52Z, before this plan started (07:58Z); not touched |
| doctor capability-ledger-fresh | installed claude 2.1.345 is 24 versions past the ledger (threshold 20) | needs the installed CLI | env: `git diff rollback/decision-audit-v1-start HEAD -- data/capability-ledger.json` is empty |

No leg is an unexplained regression. The pre-existing reds named in the brief that are not in these runners (test-257 Arm B, test-237, test-345, test-i2x-t2, the 11 of 407-02, the test-369 "database is locked" flakes) were not reached by this run. test-369-gate-recovery passed in both run-all-407 runs.

`bash scripts/rollback-checkpoint list | grep decision-audit-v1` still prints `decision-audit-v1  open  08995dee5afc` (PROVEN after the last run). This plan did not close it.

## Agent runs and tokens per plan

The earlier SUMMARYs record durations, not agent runs or tokens. Recorded durations: 01 about 45 min, 02 about 15 min, 03 about 45 min, 04 about 75 min, 05 about 25 min, 06 about 40 min plus about 30 min of flake isolation, 07 about 10 min, 08 about 35 min, 09 about 30 min, 10 about 45 min, 12 about 40 min, 11 about 40 min. 1 executor agent run for each plan (ASSUMED from the GSD flow, not counted in the transcripts). Token counts: not recorded. To measure them, run `python3 ~/.claude/scripts/cut-usage-report.py` over the phase session ids.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] test-399-table B2 was red because of Phase 407**
- Found during: Task 2 Step 3 (the differential check).
- Root cause: plan 407-10 (ce8b1da68) added /mos:commit to data/command-registry.json. data/decision-advisor-table.json stores a hash of the registry labels in `built_from.registry_labels_sha256`. 407-10 did not rebuild the table, so `build-decision-advisor-table.cjs --check` reported drift. The leg exits 0 at the tag.
- Fix: `node scripts/build-decision-advisor-table.cjs`. The diff is the hash line only (no row, value or threshold change). The 11 tests that read the table exit 0 afterwards. test-399-table is now a leg of run-all-407, so the drift cannot return unseen.
- Files: data/decision-advisor-table.json, tests/run-all-407.sh. Commit: d763c567c.

**2. [Rule 3 - Blocking] test-400-job-sentence-lib ran as a plain neighbour**
- Issue: the plan lists it as a plain neighbour, but its L6 is a recorded pre-existing red (407-01 BEFORE-BASE: `336 !== 184`). As a plain leg it gave FAILED=1, which conflicts with the acceptance criterion FAILED=0.
- Fix: proved the same line at the tag export (exit 1, `336 !== 184`), then moved it to run_known with that signature (the plan's must-have: pre-existing reds run under run_known with a recorded signature).
- Commit: 6b4dac866.

**3. [Rule 2 - Correctness] Wider spies and controls in the Part 8 test**
- Added net.connect, net.createConnection and tls.connect spies, a child_process canary check, a positive spy control (Z0), a canary-in-packet control and a restore check (Z6). The 7 `_door*` helpers of gate.cjs are scanned with the registration block, because the registration only delegates to them.
- Commit: 3a3745605.

## Known Stubs

None.

## Threat Flags

None. No new endpoint or schema. T-407-45 is mitigated by Z1 to Z3, T-407-46 by the "407 test list" leg, run_known signatures and the tag differential, and T-407-47 because the plan never ran `rollback-checkpoint close`.

## Self-Check: PASSED

- FOUND: tests/test-407-part8.cjs, tests/run-all-407.sh, data/decision-advisor-table.json
- FOUND commits: 3a3745605, 6b4dac866, d763c567c
- No commit of this plan deletes a tracked file.

## Report

STATUS: DONE. Both tasks are done. Every acceptance criterion is met.
CHANGED: 3a3745605 (tests/test-407-part8.cjs), 6b4dac866 (tests/run-all-407.sh), d763c567c (data/decision-advisor-table.json, tests/run-all-407.sh); this SUMMARY, STATE.md and ROADMAP.md in the docs commit.
VERIFIED: `node tests/test-407-part8.cjs`: 7 ok, exit 0. `bash tests/run-all-407.sh`: PASSED=43 FAILED=0 SKIPPED=0 KNOWN=4, exit 0. 141 of 141 test-407 legs pass. Full-run table above: 1 regression found and fixed (test-399-table B2); every other failing leg is pre-existing at the tag with the same signature, or env. verify-release exits 0. The checkpoint decision-audit-v1 is still open.
UNVERIFIED: the S7 leg, the worktree and harness legs, and the doctor points at base, because they need git or this machine's state; S7 is compared through the 407-01 BEFORE-BASE table. Agent runs and tokens per plan were not recorded. Deferred items (not failures): the kill-test owner blind scoring (2027-06-18), the Theo P2 recipe id, the hosted Theo probe (owner push), the /mos:commit tool-grant owner record.
RISKS: test-400-review-lists V1 has one extra line since 407-01: `job-lines-not-after-comment` is missing agents/decision-auditor.md. The leg was already red and its signature still matches, so run_known hides this line. The fix is one id in the Phase 400 owner review file 400-LABEL-REVIEW.md (a .planning file of another phase; this plan did not edit it). The orphan worktree folder and the stale capability ledger keep doctor --acceptance at 21/25 on this machine.
NEXT: The main session verifies Phase 407, then runs `bash scripts/rollback-checkpoint close decision-audit-v1`.
