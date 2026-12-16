---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 20
subsystem: part8-job-key-channel
tags: [part8, canon, activation, theo, job-key]
requires: [412-19]
provides: [job_key_channel true in data/part8-activations.json, canon entry 45 ACTIVE for Amendment 1, canon v1.34]
affects: [lib/core/brain-client.cjs scope decision, lib/core/part8-egress-guard.cjs step 1e check 3]
tech-stack:
  added: []
  patterns: [one plugin commit flips one committed activation bit after the owner signature]
key-files:
  created:
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/evidence/proofs/post-activation-check.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/evidence/post-activation-check.json
  modified:
    - data/part8-activations.json
    - docs/MINDRIAN-CANON.md
    - docs/CANON-PHASE-MAP.md
    - tests/test-412-canon-text.cjs
    - tests/test-412-no-words-surface.cjs
    - CHANGELOG.md
    - README.md
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-EVIDENCE-PACK.md
decisions:
  - "Canon version for the activation is 1.34, not 1.32: main used 1.32 (415-01) and 1.33 (415-12) first."
  - "main was merged into work/412-close before the activation, so the suites ran on the combined tree."
  - "The entry 45 DRAFT line became a SIGNED line, so the entry does not say DRAFT and ACTIVE at the same time."
metrics:
  started: 2026-12-16T22:04:01Z
  completed: 2026-12-16T22:30:00Z
  tasks: 2 of 3 by the agent (Task 3 is owner-held)
---

# Phase 412 Plan 20: Owner signature and activation of the entry 45 job key Summary

The owner signed the 412 evidence pack as Canon Custodian on 2026-12-17. One plugin commit (00201ed8f) turns job_key_channel on and keeps words_leg off. Canon entry 45 now reads ACTIVE for Amendment 1 (canon v1.34). A live recommend_chain with no seam came back `scoped` from hosted Theo b365daea.

## Task results

| Task | Result | Commit |
|---|---|---|
| 1 Owner signature (checkpoint) | Resumed by the owner decision card in the main session, 2026-12-17. The pack had no open row except the signature and the acceptance line. | none (signature recorded in the pack commit) |
| 2 Step A legacy call-count sweep | With the bit on in the working tree, no release-gate leg failed because a scoped path ran. No test was pinned with MINDRIAN_PART8_FORCE_OFF, so there is no `test(412-20)` commit. tests/test-412-no-words-surface.cjs NS1 asserted the committed bit false; it changed to true in the activation commit. | none |
| 2 Step B activation | job_key_channel true, words_leg false; entry 45 heading "ACTIVE for Amendment 1 from 2026-12-17"; Amendment 1 heading "ACTIVE 2026-12-17"; activation sentence with Theo sha b365daea5fc9bf94624a37a76eb8b61156d45225; v1.34 header, footer, phase-map reference and history row; X1 updated; CHANGELOG and README bullets. | 00201ed8f |
| 2 Step C post-activation check | PASS. Committed bits used, no seam, scratch room bound and deleted, nest.status `scoped`, prov.scoped_final true, 6 steps. evidence/post-activation-check.json. | 3ca54c25b |
| 2 Step D real-room run | Runs on the final HEAD after the merge to main (a later commit would change the sha). The report path goes to the main session. | none |
| 3 Owner reads the real-room run | OWNER-HELD. The owner reads the report; the main session runs `node scripts/real-room-run.cjs --read-by "<reader>"` on the same HEAD. | none |

## Verification

- Bits check: job_key_channel true, words_leg false (PROVEN).
- node tests/test-412-canon-text.cjs: 8 pass, 0 fail (PROVEN).
- Release-gate suites after the activation edits, on the tree with main merged:
  - run-all-366: PASSED=80 FAILED=1 KNOWN=1. The failure is tests/test-374-descriptions.cjs D7 (tools/list growth 12146 bytes above 11555). It fails the same way with the bit forced off and on the main tree.
  - run-all-395: 94 passed, 0 failed.
  - run-all-408: PASSED=66 FAILED=1 KNOWN=4. The failure is tests/test-408-doors.cjs D3-6 (confirmNode and promoteNodeStatus call-site map). It fails the same way with the bit forced off and on the main tree.
  - run-all-411: PASSED=43 FAILED=0 KNOWN=2.
  - run-all-412: PASSED=59 FAILED=0 KNOWN=2.
- Canon Part 8 PR gate: AgentShield 0 flagged (3 ambiguous, WARN only); tests/test-412-guard-schemas.cjs 19 pass.
- node scripts/build-connector-registry.cjs --check: exit 0.
- No added em dash or en dash in CHANGELOG.md, README.md or docs/MINDRIAN-CANON.md (count 0).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Canon version 1.34, not 1.32**
- Found during: Task 2 Step B.
- Issue: the plan names v1.32, but main already holds v1.32 (415-01) and v1.33 (415-12).
- Fix: main merged into work/412-close first (bcfd2c10a, no conflict); the activation takes v1.34 with its own history row after the v1.33 row.
- Commit: bcfd2c10a, 00201ed8f.

**2. [Rule 1 - Bug] Entry 45 draft line**
- Found during: Task 2 Step B.
- Issue: entry 45 would say "DRAFT pending Canon Custodian signature" above "Activated on 2026-12-17: the owner signed".
- Fix: the entry 45 line now reads "SIGNED by the owner as Canon Custodian on 2026-12-17 (plan 412-20)". X1 checks the signed line and that no DRAFT line or pending marker is left in entry 45. Entries 48 and 49 and the counsel brief keep their draft lines.
- Commit: 00201ed8f.

**3. [Rule 3 - Blocking] NS1 committed-bit assertion**
- tests/test-412-no-words-surface.cjs NS1 asserted job_key_channel false. This is the intended state change, not a legacy call-count test, so it changed to true in the activation commit with a comment.

## Pre-existing failures (out of scope)

Logged in deferred-items.md: test-374-descriptions D7, test-408-doors D3-6 (both red on main), test-369-gate-mirror-shell (failed once, passed in 3 single runs).

## Known Stubs

None.

## Self-Check: PASSED

- data/part8-activations.json, docs/MINDRIAN-CANON.md, evidence/post-activation-check.json: present.
- Commits bcfd2c10a, 00201ed8f, 3ca54c25b: present in git log.

STATUS: PARTIAL (Task 3 owner-held)
CHANGED: bcfd2c10a (merge main), 00201ed8f (activation), 3ca54c25b (signed pack and post-activation check), this summary commit
VERIFIED: suites listed above; post-activation live check PASS; Class O 0 flagged
UNVERIFIED: the real-room run read by a person (owner-held)
RISKS: entry 49 still says DRAFT pending Canon Custodian signature (plan 412-20); the owner signed the evidence pack, not entry 49. The CANON-PHASE-MAP Phase 412 row still says "planned" and "pending the owner signature at plan 20".
NEXT: the owner reads the real-room report on the final HEAD and the main session writes the --read-by receipt; then the release cut by the owner (scripts/release.sh); the words_leg activation commit after counsel (design 5.11 list); the fixed-values annex revision after counsel.
