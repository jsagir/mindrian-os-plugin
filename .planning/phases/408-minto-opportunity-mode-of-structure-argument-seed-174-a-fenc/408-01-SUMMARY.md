---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 01
subsystem: room graph writers (close-loop spine, typed opportunity)
tags: [minto, opportunity-mode, writeCloseLoop, candidateOnly, epistemic_type, part-9]
requires: []
provides:
  - "writeOpportunityNode optional epistemic_type (hypothesis | recommendation, default recommendation; invalid_epistemic_type)"
  - "writeCloseLoop candidateOnly option (candidate_only_mixed_payload, pyramid_source_missing, room_source_unknown, candidate_exists, invalid_opportunity)"
  - "OPPORTUNITY_EPISTEMIC_TYPES frozen constant (exported from typed-opportunity.cjs)"
  - "tests/test-408-writers.cjs legs W1 to W14"
  - "phase 408 BEFORE table of the guards"
affects: [408-07, 408-09]
tech-stack:
  added: []
  patterns: ["preflight over all items before the first write; caller owns the transaction and throws inside withRoomTx on summary.ok !== true"]
key-files:
  created:
    - tests/test-408-writers.cjs
  modified:
    - lib/core/navigation/typed-opportunity.cjs
    - lib/core/close-loop-writer.cjs
decisions:
  - "candidateOnly edge failure rows use section opportunity[i].edge and detail <EDGE_TYPE>:<target id> (cut to 80)"
  - "candidateOnly pushes a summary.opportunity entry for every item, with node_id null when the node write fails (the bono path does the same)"
  - "OPPORTUNITY_EPISTEMIC_TYPES is a frozen Set, like the other enums of typed-opportunity.cjs, and is exported"
metrics:
  duration: "about 45 min"
  completed: 2026-12-11
  tasks: 3
  files: 3
---

# Phase 408 Plan 01: Writers Summary

The opportunity writer now stores `hypothesis` on request (default `recommendation` unchanged, any other value refused with `invalid_epistemic_type`), and `writeCloseLoop` has a `candidateOnly` branch that refuses mixed payloads, checks every item and every target before the first write, files candidates at lifecycle `candidate`, `proposed`, `hypothesis` with proposed DERIVED_FROM and SUPPORTS edges, writes no bank `.md`, and reports every edge failure so the caller can roll back.

## Task 1: preflight (marks nothing)

| Check | Result |
|-------|--------|
| (a) `261211-m7q-SUMMARY.md` exists and its commits are on main | PROVEN: file exists; commits ed6a45bf2, a39d48d05, a2ac6d6f7, c1a4dc00e, b5795230a, b0effbb51 on main |
| (b) `git status --short -- lib commands tests scripts data` at start | PROVEN: printed nothing |
| (c) `meeting-flow-live-fixes` state | PROVEN: closed (start 5b9d1a957ae7, end c87003986347) |
| `minto-opportunity-mode` state | PROVEN: open (start 7ac582721d09); `grep -Ec "^minto-opportunity-mode +open"` prints 1, `grep -Ec "^meeting-flow-live-fixes +closed"` prints 1 |
| Ledger rows written by this plan | none: `git diff --stat HEAD -- docs/rollback` and `git diff --stat 7979a1b3b HEAD -- docs/rollback` print nothing |

Base commit (BASE): `7979a1b3b`.

`git status --porcelain` at start (files another session left uncommitted): `.planning/.mindrian/last-cascade.json` (M), `.planning/debug/379-1-1-10-large-room-drain-clock-breach.md` (??), `.planning/debug/beta-97-test-sweep-2026-11-28.md` (??), `mcp-server-brain/` (??). None of them is a file of the 408 plan set, so no rule I.4 check is needed for them.

### BEFORE table of the guards (phase 408 baseline, rule I.7)

Run at BASE 7979a1b3b, 2026-12-11, output in a scratch folder outside the repo.

| Guard | Exit | Summary line | FAILED or KNOWN labels (signature) |
|-------|------|--------------|------------------------------------|
| `bash tests/run-all-407.sh` | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` (103 s) | KNOWN job sentences (S7, F1); KNOWN job sentence lib (L6, `frameworkSentences gives counts.ruled_main ...`); KNOWN review lists (V1, V2, `computed framework-statements`); KNOWN theo ask compose (Arm 2, Arm 3a) |
| `bash tests/run-all-261211-j90.sh` | 0 | `PASSED=21 FAILED=0 SKIPPED=0 KNOWN=2` (44 s) | KNOWN test-i2x-t2-node-write-back; KNOWN test-369-writer-inventory |
| `bash tests/run-all-261211-k2m.sh` | 0 | `PASSED=23 FAILED=0 SKIPPED=0 KNOWN=2` (61 s) | KNOWN test-386-research-speaker-approval (`RS6: no token`); KNOWN test-369-writer-inventory (nested j90 also prints its 2 KNOWN) |
| `bash tests/run-all-261211-m7q.sh` | 0 | `PASSED=36 FAILED=0 SKIPPED=0 KNOWN=1` (197 s) | KNOWN test-369-writer-inventory (`PASS=28 FAIL=1`, typed-claim.cjs 1 unlisted site, eureka-portfolio-calibrate.cjs 2 unlisted sites); nested 407, j90 and k2m print their KNOWN rows |
| `node tests/test-223-close-loop.cjs` | 0 | `test-223-close-loop: passed=45 failed=0` | none |
| `node tests/test-223-intel-pipeline.cjs` | 0 | `39 passed, 0 failed` | none |
| `node tests/test-261006-0hl-close-loop-cli.cjs` | 0 | `passed=13 failed=0` | none |
| `node tests/test-355-gate-opportunity-promotion.cjs` | 0 | `PASS: 33 FAIL: 0` | none |
| `node tests/test-223-supersedes-chain.cjs` | 0 | `PASS` | none |
| `node tests/test-223-part8-egress.cjs` | 0 | `PASS (4 checks)` | none |
| `node tests/test-369-writer-inventory.cjs` | 1 | `PASS=28 FAIL=1` | FAIL scan: `lib/core/navigation/typed-claim.cjs: 1 unlisted mutation site(s) at line(s) 615` (commit e6a3dc6a5, 2026-12-02) and `scripts/eureka-portfolio-calibrate.cjs: 2 unlisted mutation site(s) at line(s) 283, 284` (commit 223d05fba, 2026-10-28). Pre-existing; every guard above carries it as KNOWN. |
| `bash tests/run-all-223.sh` | 1 | `Phase 223: PASS=16 FAIL=3 SKIP=0` (170 s) | DESENSITIZE asymmetry (`commands/bono.md lost its SENS-05 sensor trigger`); Req 5 and Req 7 doctor --acceptance (`NEW acceptance regression: worktree-hygiene, harness-policies, capability-ledger-fresh`); run-all-222 (`Phase 222: PASS=12 FAIL=1`, test-222-readonly-rank `TypeError: server.registerTool is not a function` at sensors.cjs 482); run-all-224 (`Phase 224: PASS=15 FAIL=2`). None touches an opportunity writer. Note: this run overlapped the first commit of tests/test-408-writers.cjs and the Task 2 edit; the AFTER run below has the identical signature. |

## Task 2: optional epistemic_type (MOM-01, CTO-5, T18)

- RED 2581f55e4: legs W1 to W5; W1b, W4 and W5 failed (`passed=7 failed=7`).
- GREEN a6a94f062: `epistemic_type` destructured; `undefined` or `null` gives `OPPORTUNITY_DEFAULT_EPISTEMIC_TYPE`; a value outside `OPPORTUNITY_EPISTEMIC_TYPES` returns `{ok:false, reason:'invalid_epistemic_type', detail}` next to the lifecycle check, before any read or write; the resolved type goes to `insertNode`.

| Test (every file of `grep -ln writeOpportunityNode tests/*.cjs`, plus test-223-close-loop) | BEFORE exit | AFTER exit |
|------|------|------|
| test-219-banking | 0 | 0 |
| test-219-explore-chain (16/16) | 0 | 0 |
| test-221-matrix (29 passed) | 0 | 0 |
| test-355-gate-opportunity-promotion (33) | 0 | 0 |
| test-364-compose-355 (21) | 0 | 0 |
| test-365-floor-gate (59) | 0 | 0 |
| test-223-close-loop (`passed=45 failed=0`) | 0 | 0 |
| test-408-writers (W1 to W5, 14 checks) | 1 (RED) | 0 |

BEFORE was run with the HEAD copy of typed-opportunity.cjs checked out for that one file, then the edited copy was put back.

## Task 3: candidateOnly on writeCloseLoop (MOM-02, OR-1, CTO-6, CTO-19, CTO-27, T19)

- RED 453ab124c: legs W6 to W14; W6 to W13 failed (`passed=21 failed=37`), W14 passed on the old code.
- GREEN 3c713c036: `options.candidateOnly === true` runs `writeCandidatesOnly` before the claims section and returns from it. Any other value runs the old code with no change.
  1. Mixed payload: an own key among `claims`, `conclusion`, `knowns`, `unknowns`, `killed`, `relations`, `priorConclusionId` gives `{section:'root', reason:'candidate_only_mixed_payload', detail:<key>}`.
  2. Preflight over all items: `invalid_opportunity` (not a plain object, empty `name` or `problem`, non-string `derived_from`, non-array `supports_node_ids` or a non-string entry), `pyramid_source_missing`, `room_source_unknown`, `candidate_exists` with detail `<review_status>/<lifecycle>`. One read helper: `db.prepare('SELECT id, review_status, properties FROM nodes WHERE id = ?')`. Any refusal returns ok false with nothing written.
  3. Writes per item: no bank call; `writeOpp` with `lifecycle:'candidate'`, `epistemic_type:'hypothesis'`, `section` (default `unknown`) and a copy of `extraProps` (no lens; the writer adds no `artifact_id`, `pipeline` or `run_id`); entry `{node_id, md_path:null, artifact_id:null}`; DERIVED_FROM then one SUPPORTS per room source through `edgeWriter`, each `review_status:'proposed'`, properties `{relation, opportunity_node}`. Every node or edge failure, returned or thrown, is pushed to `summary.failures`.
  4. `summary.ok = failures.length === 0`. No transaction is opened.

| Test | BEFORE exit | AFTER exit |
|------|------|------|
| test-408-writers | 1 (RED, W6 to W13) | 0 (`passed=58 failed=0`) |
| test-223-close-loop | 0 (45/0) | 0 (45/0) |
| test-223-intel-pipeline | 0 (39/0) | 0 (39/0) |
| test-223-supersedes-chain | 0 | 0 |
| test-223-part8-egress | 0 | 0 |
| test-261006-0hl-close-loop-cli | 0 (13/0) | 0 (13/0) |
| test-369-writer-inventory | 1 (`PASS=28 FAIL=1`) | 1 (`PASS=28 FAIL=1`, the same 3 sites in typed-claim.cjs and eureka-portfolio-calibrate.cjs; 0 sites in the two files of this plan) |
| run-all-223 | 1 (`PASS=16 FAIL=3`) | 1 (`PASS=16 FAIL=3`, identical labels) |

`git diff 7979a1b3b -- tests/test-223-close-loop.cjs tests/test-223-intel-pipeline.cjs tests/test-261006-0hl-close-loop-cli.cjs | wc -l` prints 0. The added lines of close-loop-writer.cjs do not match the writer-inventory regex of rule I.12.

### AFTER table of the guards (rule I.6), at 3c713c036

| Guard | Exit | Summary line | Compared with BEFORE |
|-------|------|--------------|----------------------|
| `bash tests/run-all-407.sh` | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` (111 s) | same 4 KNOWN labels |
| `bash tests/run-all-261211-j90.sh` | 0 | `PASSED=21 FAILED=0 SKIPPED=0 KNOWN=2` (31 s) | same |
| `bash tests/run-all-261211-k2m.sh` | 0 | `PASSED=23 FAILED=0 SKIPPED=0 KNOWN=2` (50 s) | same |
| `bash tests/run-all-261211-m7q.sh` | 0 | `PASSED=36 FAILED=0 SKIPPED=0 KNOWN=1` (218 s) | same |
| `bash tests/run-all-223.sh` | 1 | `Phase 223: PASS=16 FAIL=3 SKIP=0` (160 s) | same labels and signatures |

## Deviations from Plan

None in the code. One acceptance criterion is not met as written; see "Open acceptance item".

## Open acceptance item

Task 3 acceptance says `node tests/test-369-writer-inventory.cjs exits 0`. It exits 1 at BASE and after this plan, with the identical signature: 3 unlisted mutation sites in `lib/core/navigation/typed-claim.cjs` (line 615) and `scripts/eureka-portfolio-calibrate.cjs` (lines 283, 284). This plan adds 0 sites. The red is older than the phase (commits e6a3dc6a5 and 223d05fba) and the four guards carry it as KNOWN. Rule I.7 says record, do not fix; the files are outside this plan. The criterion was not weakened; it is reported as NEEDS_HUMAN.

## Known Stubs

None.

## Threat Flags

None. T-408-01 to T-408-04 are mitigated and tested: W6 (mixed payload), W9 to W12 and W13 (preflight and rollback), W7 (nodes born proposed at candidate, hypothesis; no confirm call), W14 plus the unedited test-223 files (default path).

## Self-Check: PASSED

- FOUND: tests/test-408-writers.cjs, lib/core/close-loop-writer.cjs, lib/core/navigation/typed-opportunity.cjs
- FOUND commits: 2581f55e4, a6a94f062, 453ab124c, 3c713c036
- TDD gates: test(408-01) 2581f55e4 before feat(408-01) a6a94f062; test(408-01) 453ab124c before feat(408-01) 3c713c036

## Report

STATUS: NEEDS_HUMAN
CHANGED: 2581f55e4 (test W1 to W5), a6a94f062 (feat epistemic_type, lib/core/navigation/typed-opportunity.cjs), 453ab124c (test W6 to W14), 3c713c036 (feat candidateOnly, lib/core/close-loop-writer.cjs); this SUMMARY in the docs commit.
VERIFIED: preflight checks (a), (b), (c) and checkpoint open, PROVEN; `node tests/test-408-writers.cjs` passed=58 failed=0; test-223-close-loop 45/0, test-223-intel-pipeline 39/0, test-261006-0hl-close-loop-cli 13/0, all writeOpportunityNode tests exit 0 before and after; the four guards FAILED=0 with the same KNOWN rows as BEFORE; the three test-223 files have a 0-line diff against BASE; no ledger row written.
UNVERIFIED: the BEFORE run of run-all-223 overlapped the first test-408 commit and the Task 2 edit (ASSUMED harmless: same signature after).
RISKS: test-369-writer-inventory stays red (pre-existing, not caused here). The candidateOnly preflight does not refuse two items in one payload with the same OPPORTUNITY_NODE_ID; the second write merges into the first. The design gives this check to the module `check` step of plan 408-03 (duplicate names), so the writer was not changed.
NEXT: Answer NEEDS_HUMAN: accept the pre-existing writer-inventory red (same signature, 0 new sites) for the 408-01 acceptance, or open a separate quick task to update tests/fixtures/369/writer-inventory.json?
