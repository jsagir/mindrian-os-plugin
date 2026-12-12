---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 09
subsystem: phase gate (runner, sweep with differential, live end-to-end run)
tags: [minto, opportunity-pyramid, phase-gate, differential, live-run, part-8]
requires:
  - plans 408-01 to 408-08 (every SUMMARY present; every tests/test-408-*.cjs exits 0 at 5b1f65e4c)
provides:
  - "tests/run-all-408.sh: 408 test list leg, 9 test-408 legs, 39 neighbour legs, 8 checks, 5 known-red wrappers"
  - "lib/mcp/tools/gate.cjs: door 1 reads opportunity properties in an added query (no deleted line)"
  - "the sweep table, the T1 to T24 map and the live-run check list (this file)"
affects: [main session phase verification, the rollback checkpoint minto-opportunity-mode]
tech-stack:
  added: []
  patterns: ["exact-signature wrapper for a machine-state red (only the named policy fails)", "network spy preload in every child process of a live driver"]
key-files:
  created:
    - tests/run-all-408.sh
  modified:
    - lib/mcp/tools/gate.cjs
decisions:
  - "408-09: test-369.26-registry-sync and test-341-payload-ceiling are wrapped as known reds with exact signatures (the framework-names asset drift is the one FAIL; gate-worktree-hygiene is the one failing harness policy); both are red with the same signature on the clean export of the start tag."
  - "408-09: test-400-domain-gate joins the runner, because its G8 leg caught the gate.cjs line deletion of plan 408-02."
  - "408-09: door 1 reads the opportunity properties in its own query; a failed read counts as not qualified."
metrics:
  duration: "about 125 min"
  completed: 2026-12-11
  tasks: 3
  commits: 3
---

# Phase 408 Plan 09: Phase gate Summary

The Phase 408 runner `tests/run-all-408.sh` ends `PASSED=57 FAILED=0 SKIPPED=0 KNOWN=5`. The differential sweep found one Phase 408 regression (G8 of test-400-domain-gate: plan 408-02 deleted 2 lines of gate.cjs). It is fixed test-first, with the same behaviour. The live run on a born scratch room passes every deterministic check: cards over MCP, reject then approve, filing, read-back, replay refusal, both doors, harvest and Part 8. The live model legs did NOT complete. Opus 5.5 safeguards refuse every dispatch of the opportunity-pyramid-reasoner agent ("reasoning_extraction"), and they also refuse the same-context fallback of S4. The deterministic legs ran on the record-3 fixture, so the run is PARTIAL.

## Task 1: tests/run-all-408.sh

- Commit 3df7eaf19 (test): the runner on the run-all-407 pattern. Legs: "408 test list" (the list equals `ls tests/test-408-*.cjs`), the 9 test-408 files, the neighbour list of the plan, the 7 generator and shape checks, and a leg that requires `agents 19/19` from `apply-job-sentences.cjs --check --require-all`.
- Known reds (run_known): the 3 job sentence reds of the plan (`framework_statements: 336`, `336 !== 184`, `computed framework-statements`), plus 2 wrappers that print a signature only in one exact case:
  - test-369.26-registry-sync: `7 passed, 1 failed` and the one FAIL is `assets/framework-names.json: differs from data/framework-names.json`. The same red occurs on the clean export of the tag.
  - test-341-payload-ceiling: `RESULT: PASS=5 FAIL=1`, the FAIL is arm 1, and gate-worktree-hygiene is the one failing policy of `run-harness.cjs --check`. The cause is 13 agent worktree folders under `.claude/worktrees` that git does not register (machine state). The same red occurs on the export, and the 408-01 BEFORE table shows the worktree-hygiene doctor regression.
- Commit 4a5d81ba1 (test, RED): test-400-domain-gate joins the neighbours (see Deviations).
- Final run after the fix: `PASSED=57 FAILED=0 SKIPPED=0 KNOWN=5`, exit 0, 112 s. No leg exits 77.

## Task 2: the full sweep and the differential

Step 1 ran at HEAD 3df7eaf19 (the gate.cjs fix landed during the run, before `run-all-400.5`). Step 2 ran each failing runner on `git archive rollback/minto-opportunity-mode-start` (1a3cf8da9) with the repo node_modules linked. For a leg that reads git history (the export has no .git), the check is a `git` command against the tag, marked "needs git". All outputs are in /tmp/claude-1000/s/295605194505/scratchpad/408-09/sweep/.

| Leg | HEAD result | Base (tag export) result | Class |
|-----|-------------|--------------------------|-------|
| run-all-408 | PASSED=56 FAILED=0 KNOWN=5 (after fix: 57/0/0/5) | not in the tag | pass |
| run-all-407 | PASSED=44 FAILED=0 KNOWN=4 | not run (green) | pass |
| run-all-261211-j90 | PASSED=22 FAILED=0 | not run (green) | pass |
| run-all-261211-k2m | PASSED=24 FAILED=0 | not run (green) | pass |
| run-all-261211-m7q | PASSED=37 FAILED=0 | not run (green) | pass |
| run-all-261211-n4v | PASSED=18 FAILED=0 | not run (green) | pass |
| run-all-389 | exit 0 | not run (green) | pass |
| run-all-355 | PASS=67 FAIL=4: direction-agreement (H one rule: rs-chain-feeder.cjs, test-rs-discovery-engine.cjs), doctor no-new-regression (worktree-hygiene, harness-policies, capability-ledger-fresh), 356 ledger and answer key (missing /mos:commit, /mos:eureka-portfolio, /mos:scientific-roadmap, /mos:session-report), 272-cache-probe (transformers ModelRegistry.is_pipeline_cached) | the same FAIL lines with the same text, plus 3 git-history legs | pre-existing |
| run-all-365: test-365-never-do-gate N12 | FAIL (gate.cjs differs from GATE_BASE 0d0a879d8) | SKIP in the export (needs git); `git diff --quiet 0d0a879d8 rollback/minto-opportunity-mode-start -- lib/mcp/tools/gate.cjs` exits 1, so N12 is red at the tag | pre-existing (needs git) |
| run-all-365: test-i2x-t2, test-198-contract-schema | FAIL (`fileArtifact: text is empty string...`; `eureka_capability_job_forget schema PARSES...`) | the same signatures | pre-existing |
| run-all-365: test-354-concurrency-surfaces | pass | FAIL at base (load flake K4) | env (flake) |
| run-all-223 | Phase 223 PASS=16 FAIL=3 (DESENSITIZE, Req 5, Req 7; 222 PASS=12 FAIL=1; 224 PASS=15 FAIL=2) | the same legs plus the dependency-diff legs (needs git) | pre-existing (equal to the 408-01 BEFORE table) |
| run-all-403 | PASSED=8 FAILED=2 KNOWN=1: S7 (4 agents changed beyond the 4 job lines: analogy-query-fetcher, competitor-watch-fetcher, framework-runner, reverse-salient-agent), harness check | the same 2 legs (S7 there needs git) | pre-existing: Phase 408 changed only agents/opportunity-pyramid-reasoner.md under agents/ (`git log tag..HEAD -- agents/`) |
| run-all-400 | test-400-job-sentence-lib L6 | the same | pre-existing |
| run-all-400.4: test-400-domain-gate G8 | FAIL: `deleted lines in gate.cjs: 601 2` | the export cannot run it (needs git); `git diff --numstat c1e496ae8 rollback/minto-opportunity-mode-start -- lib/mcp/tools/gate.cjs` prints `563 0` | **regression, fixed** in c0cb611d1 (numstat now `611 0`; 11/0) |
| run-all-400.4: the other 5 FAILED | job-sentence-lib, job-sentences, review-lists, 3551-tri-polar, nested run-all-400 | a superset (16 FAILED) | pre-existing |
| run-all-400.5 | PASSED=4 FAILED=2 (406 intent match, readers, egress E4; nested 400.4) | the same FAIL lines | pre-existing |
| run-harness --check | 11 pass, 1 fail (gate-worktree-hygiene) | the same policy fails | env (machine state) |
| doctor --acceptance | 21/25; failed verify-release-clean-tree, worktree-hygiene, harness-policies, capability-ledger-fresh | 16/25, 4 skipped; failed npx-roundtrip, working-tree-housekeeping, worktree-hygiene, harness-policies, capability-ledger-fresh | pre-existing, plus env: clean-tree fails on 1 tracked drift `.planning/.mindrian/last-cascade.json` of another session (skipped in the export) |
| bash scripts/verify-release | exit 0 | not run (green) | pass |

Differential result: a red at HEAD that is not red at the phase start tag has 1 entry, test-400-domain-gate G8. It is fixed and the leg is now in run-all-408. No other leg is a regression.

Post-fix guards (HEAD c0cb611d1): see the table in "Verification after the fix" below.

### T1 to T24 map (every row has a passing leg)

| Design test | Passing legs | Result |
|-------------|--------------|--------|
| T1 | test-408-surface U1, U2 | pass |
| T2 | test-408-surface U3; test-408-script-file K1 (gate_required) | pass |
| T3 | test-408-surface U4, U5 | pass |
| T4 | test-408-module M1 to M11 (rules 1 to 10) | pass |
| T5 | test-408-module M12 | pass |
| T6 | test-408-module M16 (and M17, M18); test-408-script-read S legs (card) | pass |
| T7 | test-408-script-file K1 to K12, K17, L3, L4, L7; test-407-door-events R5; live 5b, 7 | pass |
| T8 | test-408-writers W6 to W13; test-408-script-file L1, L5, L6; live 6b, 6c | pass |
| T9 | test-408-module M13 to M15; test-408-script-file K14, K15, L8, L9, L10; test-408-writers (preflight) | pass |
| T10 | test-408-script-file L1, L11; live 6a | pass |
| T11 | test-408-surface U6; test-408-reference F8 | pass |
| T12 | test-408-agent G1 to G9 | pass |
| T13 | test-408-part8 P2, P4; test-408-script-read (canary); live 10 (supporting) | pass |
| T14 | test-408-script-file L12; live 9 | pass |
| T15 | test-408-reference F13 | pass |
| T16 | test-408-doors D1-1 to D1-6; test-355 Case A; test-365-floor-gate G6; live 8a | pass |
| T17 | test-408-doors D2-1 to D2-9; live 8b | pass |
| T18 | test-408-writers W1 to W5 | pass |
| T19 | test-408-writers W14; test-223-close-loop, test-223-intel-pipeline, test-261006-0hl-close-loop-cli (unedited, green) | pass |
| T20 | test-408-module M28; test-408-reference F6; test-408-agent G10 to G12 | pass |
| T21 | test-408-surface U10, U11; check-shape-declaration --check | pass |
| T22 | test-408-doors D3-6 | pass |
| T23 | test-408-part8 P1 | pass |
| T24 | test-408-reference F10, F11 | pass |

Agent runs and tokens per plan: the earlier SUMMARYs record durations only (408-01 about 45 min, 408-02 about 50, 408-06 about 50, 408-08 about 75); no SUMMARY records agent runs or tokens, so the CLAUDE.md "GSD with EGM" count is not available from them.

## Task 3: the live end-to-end run

- Driver: /tmp/claude-1000/s/295605194505/scratchpad/408-09/driver.cjs (network spy preload: /tmp/claude-1000/s/295605194505/scratchpad/408-09/spy.cjs).
- Final run (on the fixed tree): world /tmp/claude-1000/s/295605194505/scratchpad/408-09/world-ZZNq2n, room `bakery-cafe-accounts`, transcript /tmp/claude-1000/s/295605194505/scratchpad/408-09/TRANSCRIPT.md, result /tmp/claude-1000/s/295605194505/scratchpad/408-09/result.json. Earlier runs: TRANSCRIPT-run1.md and TRANSCRIPT-run2.md in the same folder.
- The driver sets HOME, USERPROFILE and MINDRIAN_ROOMS_HOME to the world before any repo module loads. The transcript prints both paths. `grep -c MindrianRooms TRANSCRIPT.md` prints 0. The Brain URL is http://127.0.0.1:1.
- The room is born through the real path: `room_create` preview, then `gate_answer` approve over the MCP stdio server (it is not a hand-built fixture).

| # | Check | Result |
|---|-------|--------|
| 1 | World and room: born through room_create and gate_answer; room_bind effective; registry in the world; 2 synthetic notes indexed through views.indexFiledArtifact | PASS (1a, 1b, 1c) |
| 2 | S0 `sources` returns 2 room sources, none left out | PASS |
| 3 | Model legs S1 to S10, real `claude -p --model opus` runs (claude-opus-5-5) | **FAIL / NOT RUN after S3**. S1 to S3 ran (USD 0.089, 39 s). S4: dispatch 1 and the retry of the reasoner agent, then the same-context fallback, were each refused by the API (`stop_reason: refusal`, "safeguards flagged this message ... a request for Claude's internal reasoning", `[reasoning_extraction]`). Costs: USD 0.0086, 0.0014 and 0.0109. S5 to S10 did not run. No content was faked. Steps 4 to 9 used tests/fixtures/408/record-3.json with the room source id of step 2. |
| 4 | S11 `render`: method line once, no lexicon phrase | PASS |
| 5 | S12/S13 over MCP: card 1 a1 reject file-nothing; `file` refuses gate_not_approved and writes nothing; card 1 a2 approve [cand-1, pyramid-only]; card 2 a1 approve [cand-3]; `file` exit 0 | PASS (5a to 5d) |
| 6 | Read-back: opportunity-bank/<slug>/<slug>.md; 2 nodes opportunity, candidate, proposed, hypothesis; DERIVED_FROM and SUPPORTS proposed; SUPPORTS per own L3 category (Shift crew 1 of 1, Customers 0 of 0); marker; gate_answered_via mcp_relayed | PASS (6a to 6f) |
| 7 | Replay: `file` again refuses gate_already_used | PASS |
| 8 | Door 1: general card approve leaves the candidate proposed with opportunity_not_qualified; door 2: commit_decision open refuses about_node_not_qualified | PASS (8a, 8b) |
| 9 | harvestCandidates surfaces both filed candidates | PASS |
| 10 | Part 8: 0 spy records (net, tls, http, https, fetch, dns) in the MCP server and script processes; 0 server stderr lines naming Brain or Theo. The canary legs P1 to P5 are the proof; this run is supporting evidence | PASS |

Open risks of earlier plans, with evidence from the run:

- (a) Other readers of opportunity-bank, run against the filed room (none threw):
  - room-render-analyze: exit 0, `OPP_STATUS:unknown:3` before and after filing. It counts the 3 birth face files BRAIN, CONTEXT and FEYNMAN, not the pyramid folder. That count is a quirk older than Phase 408.
  - wiki page-renderer scanRoom: 52 pages; it lists the pyramid as page `opportunity-bank/<slug>/<slug>`.
  - vault room-scanner scanRoom: it names the pyramid in its content files.
  - quickview collectRoomData and buildDashboardHTML: they read the top-level section files only; the pyramid is not listed; the HTML builds (22054 chars).
- (b) The file preflight (steps 1 to 6, measured in process up to the first writer, which a stub refuses so nothing is written): 16.4 ms on the scratch room (15 memory_event rows). On a born room with 5013 memory_event rows (5000 synthetic rows through navigation.logMemoryEvent) it took 310.6 ms and 311.1 ms (run 2: 541.0 ms and 447.5 ms under sweep load). This is below the 5 s limit, so the preflight was not optimized.
- (c) agents/opportunity-pyramid-reasoner.md was dispatched live as a `claude -p` run with the agent body as system prompt. It was refused 3 of 3 for `job: complication` and 2 of 2 for `job: mece` (runs 1 to 3 and the probes in /tmp/claude-1000/s/295605194505/scratchpad/408-09/probe-agent/). The agent was not dispatched through the Claude Code Agent tool; that route is UNVERIFIED (no Agent tool in this executor).

Root cause of (c), with diagnostic probes on scratch copies (the repo is not changed):
- The agent body tells the model to "Write the seven thoughts in order" and "Write the eight thoughts in order", and to return them in a `thoughts` object. The reference text says the same (lines 53, 66 and the record skeletons). The Opus 5.5 safeguard classifies this as a request for internal reasoning.
- A scratch copy with `thoughts` renamed to `angles` made the complication job pass (1 of 1, valid JSON). The mece job was still refused (2 of 2). A scratch copy that also drops the eight-step trace object made the mece job pass (1 of 1).
- So the fix is a change of the agent output interface (408-CONTEXT section K, design revision 2 section 3): the module skeletons, the reference, the agent, the fixtures and the tests. That is a design decision beyond this plan, so it is reported and not made.

## Verification after the fix

Run at HEAD c0cb611d1, outputs in /tmp/claude-1000/s/295605194505/scratchpad/408-09/post/.

| Command | Exit | Summary line |
|---------|------|--------------|
| bash tests/run-all-408.sh | 0 | `PASSED=57 FAILED=0 SKIPPED=0 KNOWN=5` (112 s) |
| bash tests/run-all-407.sh | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` |
| bash tests/run-all-261211-n4v.sh | 0 | `PASSED=18 FAILED=0` |
| bash tests/run-all-261211-j90.sh | 0 | `PASSED=22 FAILED=0` |
| bash tests/run-all-261211-k2m.sh | 0 | `PASSED=24 FAILED=0` |
| bash tests/run-all-261211-m7q.sh | 0 | `PASSED=37 FAILED=0` |
| node tests/test-369-writer-inventory.cjs | 0 | `PASS=31 FAIL=0` |
| node tests/test-407-freeze-pin.cjs | 0 | `all passed` |
| bash tests/run-all-400.4.sh | 1 | `PASSED=103 FAILED=5 KNOWN=4`; test-400-domain-gate now passes; the 5 FAILED are the pre-existing set of the table above |
| plan acceptance | - | `test -x tests/run-all-408.sh` ok; `grep -c "test-408-"` prints 11; `rollback-checkpoint list` shows minto-opportunity-mode open (count 1); `git status --porcelain` names no 408-09 or live408 path |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] gate.cjs deleted 2 lines that test-400-domain-gate G8 pins**
- Found during: Task 2 (differential of run-all-400.4).
- Issue: plan 408-02 widened the Phase 355 subject row query to `SELECT id, type, review_status, properties` and reworded the comment line "is byte-identical to Phase 355.". G8 pins that every gate.cjs change since the Phase 400 base c1e496ae8 deletes no line (numstat `563 0` at the tag, `601 2` at HEAD).
- Fix: the row query and the comment line are byte-identical again; door 1 reads `properties` in its own query, and a failed read counts as not qualified (the same result as unreadable properties). Behaviour is unchanged: test-408-doors 23/0, test-355 39/0, test-365-floor-gate 59/0, test-365-baseline exit 0, test-408-script-file 33/0, test-407-commit-door 44/0.
- RED 4a5d81ba1 (the leg added to run-all-408; G8 red), GREEN c0cb611d1.

**2. [Rule 3 - Blocking] two neighbours of the plan list are red at the tag**
- test-369.26-registry-sync and test-341-payload-ceiling are red on the clean export of the tag with the same output, so plain `run` legs would end FAILED above 0. They are wrapped with exact-signature wrappers (Task 1), not with a loose signature.

**3. [Rule 3 - Interpretation] the room birth path and the folder**
- The plan names buildRoom369 and the scratch folder live408. The brief asks for the room birth code path and the folder 408-09. The driver births each room through `room_create` and `gate_answer` over MCP, in /tmp/claude-1000/s/295605194505/scratchpad/408-09/.

**4. [Rule 3] the driver follows the S4 and S6 fallback of the command**
- Run 1 stopped at the first refusal. Runs 2 and 3 do what the block says: retry once, then reason the step in the conversation and mark it same-context. The fallback was refused too.

### Not fixed (design gap, reported)

- The reasoner and the same-context fallback cannot run on Opus 5.5 as written (Task 3, risk c). The mode cannot reach S5 in a live model run. NEXT names the decision.

## Known Stubs

None.

## Threat Flags

None. The plan adds a runner and one additive query on an existing read path; no new endpoint, writer or trust boundary.

## TDD Gate Compliance

The fix: test 4a5d81ba1 (RED leg) before fix c0cb611d1 (GREEN).

## Self-Check: PASSED

- FOUND: tests/run-all-408.sh, lib/mcp/tools/gate.cjs.
- FOUND commits on main: 3df7eaf19, 4a5d81ba1, c0cb611d1.
- `grep -cP "[\x{2013}\x{2014}]"` prints 0 for tests/run-all-408.sh, lib/mcp/tools/gate.cjs, this SUMMARY, the driver and the spy.

## Report

STATUS: PARTIAL
CHANGED: tests/run-all-408.sh (3df7eaf19, 4a5d81ba1); lib/mcp/tools/gate.cjs (c0cb611d1); this SUMMARY.
VERIFIED: run-all-408 PASSED=57 FAILED=0 SKIPPED=0 KNOWN=5; run-all-407 44/0 KNOWN=4; n4v, j90, k2m and m7q FAILED=0; writer inventory 31/0; freeze pin all passed; the differential has 1 regression (G8), fixed; live checks 1, 2 and 4 to 10 PASS on the born scratch room.
UNVERIFIED: live model legs S4 to S10 (the API refused the reasoner and the same-context fallback); an Agent-tool dispatch of the reasoner inside Claude Code; the Desktop surfaces.
RISKS: the mode cannot finish a live Opus 5.5 run until the reasoner output wording changes; the record-3 fixture stood in for the model record in steps 4 to 9.
NEXT: the main session decides the reasoner output interface fix (rename `thoughts`, drop or restate the step trace), as a gap plan, then reruns this driver; close minto-opportunity-mode only after that.
