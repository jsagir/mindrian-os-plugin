---
phase: 406-larry-skeleton-cut-1
plan: P5
revision: r3
status: PARTIAL
reason: "Tasks 1 to 5 are built and committed. The switch MINDRIAN_INTENT_MATCH ships off. The held-out gate was scored once and FAILED. Per Task 5 Step 3 a revised design goes to a fresh Goldfish review; the floor was not retuned."
branch: work/406-p5
base: 997c80996
written: 2026-11-28
marks: "PROVEN = seen in a command of this lane. UNVERIFIED = not run. ASSUMED = not checked."
protocol: "agent-interaction-protocol (STE style) applies."
---

# 406-P5: local intent classifier (switch off)

## Orchestrator decisions that bind this build

1. The switch ships off. Unset means off. Only the exact value `on` enables the matcher.
2. No Theo call and no Theo validation. lib/core/feyminto/theo-ask.cjs and lib/mcp/brain-composition-census.cjs are not changed (PROVEN: `git diff 997c80996 -- <both>` is empty).
3. The held-out set was drafted and scored once in this lane, BEFORE the owner read it. This is a deviation from plan Task 1 Step 4 by orchestrator decision 3. The owner reads and approves held-out.json before any switch-on commit. Owner approval date: NOT YET.
4. Real phrasing was read only to see the style of a job request. No turn is copied. Every real row is rewritten with no name, no venture, no number of money and no personal fact.

## OR-47 (written before the first edit)

1. What a top professional would also do: freeze the floor on the development set only; keep a held-out set that the builder did not tune on; build part of it blind so that card words do not leak; report a per-job score and a confusion list; prove switch-off parity against a base copy and not only against the plan text.
2. The rawest material: the 20 job cards of data/job-vocabulary.json, the ledger data/section-command-ledger.json, real phrasing of user turns of session logs (read only, rewritten), and real decide() runs on born fixture rooms.
3. The methods and tools: BM25 (k1 1.2, b 0.75) over 1 card per job; the exact moved tokenizer; a one-sided 95 percent Clopper-Pearson lower bound (bisection on the binomial tail); process.hrtime.bigint over 200 runs; a fresh blind writer agent; a token-overlap audit.
4. What outside the builder shows the result is right: the held-out score (run once), the census compare against 400.5-04-after-census.txt, the pin tests against a base copy of the tree, and the plan 05 load arms (to run next by the orchestrator).

## Plan check (separate opus agent, read only), exact text changes followed

The checker found 2 blockers and 7 changes. All cited lines still matched the tree at 997c80996.

1. Task 5 Step 4: replace `run "406 intent match" node tests/test-larry-intent-match.cjs` with `run_one "tests/test-larry-intent-match.cjs" node tests/test-larry-intent-match.cjs`. FOLLOWED.
2. files_modified: add data/harness-manifest.json. Task 3 Step 2: add "Run `node scripts/build-harness-manifest.cjs`, then `--check` and `node scripts/run-harness.cjs --check`." FOLLOWED (both exit 0).
3. Task 3 Step 2: the hook sets `context.intentMatchIds = matchJobs(STDIN_MESSAGE).ids` and `context.intentRoomBound = (TURN_ROOM_SOURCE !== null)`; do not use `turn.userText`. FOLLOWED.
4. Task 3 Step 2: suggest_next does not call decide(); `resolveNextMove(sessionId, roomDir, section, opts)` with `{ jobIds }`; pass `jobId` to nextMoveForGoalJob and `jobIds` to nextMoveForSection. FOLLOWED.
5. Task 3 Step 2: on the 'intent_match' branch the trace writes `job_id = j1` and `nest_source = 'intent_match'`; it does not write `ctx.goalJobId` or `selNest.source`. FOLLOWED.
6. Task 3 Step 1: test selectorChainHold; with the switch on, a chain proposal for another command is held (intended). FOLLOWED (leg R-13).
7. Task 3 Step 2: place the matched pool before the goal-job path; with `intentRoomBound === false` skip the goal path and the section selector. FOLLOWED.
8. Task 2 Step 2: move only the 2 definitions; the classifier keeps its existing tokenize calls. FOLLOWED.
9. Inputs: replace "4005 tree 501a6bef4" with "the 406p5 tree, 997c80996". NOTED (plan file is read only here).

## Commits

| Commit | Task |
|---|---|
| 71b22a3ea | Task 1 Step 1: tests/fixtures/406/intent-match/dev.json |
| ff7dcddff | Task 2: lib/core/intent/stop-words.cjs, lib/core/intent/job-match.cjs, classifier move, test part matcher |
| 69cb8bf6c | Task 3: readers R1 to R5, type lookup data/method-problem-types.json, line rule, offer and trace source, harness manifest |
| 44532a184 | Task 4: egress and Brain call count legs (no product change) |
| 4540dd044 | Task 5: held-out.json, scorer `--part heldout`, runner line |
| (this file) | SUMMARY and 406-P5-after-census.txt |

Builder: Codex for each build step. Review fixes made by the orchestrating lane session: (a) the M8 timing loop ran with the switch off, fixed to pass `env: {MINDRIAN_INTENT_MATCH:'on'}`; (b) leg E-2 used a copied room where the hook did not run the engine, fixed to a born room plus an assert of the block header; (c) leg E-4 called decide() with no ids, fixed to call it with above-floor ids and to assert the 'intent_match' source on the on arm.

## Task 1: fixture

- dev.json: 60 match rows (3 per job, room flag bound and unbound), 36 no-match rows. Drafted by Codex. PROVEN.
- held-out.json: 58 match rows (2 to 4 per job, all 20 jobs), 22 no-match rows. Origins: 33 blind, 14 real, 11 drafted. Real plus blind share 47 of 58 (81 percent). PROVEN.
- Blind writer: a fresh agent with no tool use (0 tool calls) that got only a one-line topic per row. Every topic shares 0 tokens with the card of its job (checked with the moved tokenize before hand-over). The orchestrating session mapped each row to its job. PROVEN.
- Audit threshold (frozen before the score): a real or blind row with overlap above 0.5 is relabeled drafted. 1 row relabeled: h-b23 (plan-execution, overlap 0.6). PROVEN.
- Overlap distribution: blind n 33, min 0.071, median 0.2, max 0.375. real n 14, min 0, median 0.2, max 0.4. drafted n 11, min 0.286, median 0.833, max 1. PROVEN.

### Audit table (held-out match rows)

| row | origin | overlap | action |
|---|---|---|---|
| h-b01 | blind | 0.105 | keep |
| h-b02 | blind | 0.2 | keep |
| h-b03 | blind | 0.118 | keep |
| h-b04 | blind | 0.333 | keep |
| h-b05 | blind | 0.125 | keep |
| h-b06 | blind | 0.25 | keep |
| h-b07 | blind | 0.313 | keep |
| h-b08 | blind | 0.125 | keep |
| h-b09 | blind | 0.222 | keep |
| h-b10 | blind | 0.143 | keep |
| h-b11 | blind | 0.133 | keep |
| h-b12 | blind | 0.353 | keep |
| h-b13 | blind | 0.143 | keep |
| h-b14 | blind | 0.308 | keep |
| h-b15 | blind | 0.267 | keep |
| h-b16 | blind | 0.083 | keep |
| h-b17 | blind | 0.111 | keep |
| h-b18 | blind | 0.125 | keep |
| h-b19 | blind | 0.286 | keep |
| h-b20 | blind | 0.2 | keep |
| h-b21 | blind | 0.375 | keep |
| h-b22 | blind | 0.267 | keep |
| h-b23 | drafted | 0.6 | relabeled drafted |
| h-b24 | blind | 0.143 | keep |
| h-b25 | blind | 0.125 | keep |
| h-b26 | blind | 0.357 | keep |
| h-b27 | blind | 0.071 | keep |
| h-b28 | blind | 0.286 | keep |
| h-b29 | blind | 0.2 | keep |
| h-b30 | blind | 0.267 | keep |
| h-b31 | blind | 0.333 | keep |
| h-b32 | blind | 0.154 | keep |
| h-b33 | blind | 0.091 | keep |
| h-b34 | blind | 0.25 | keep |
| h-r01 | real | 0 | keep |
| h-r02 | real | 0.167 | keep |
| h-r03 | real | 0.071 | keep |
| h-r04 | real | 0.273 | keep |
| h-r05 | real | 0.1 | keep |
| h-r06 | real | 0 | keep |
| h-r07 | real | 0 | keep |
| h-r08 | real | 0.364 | keep |
| h-r09 | real | 0.4 | keep |
| h-r10 | real | 0.222 | keep |
| h-r11 | real | 0 | keep |
| h-r12 | real | 0.2 | keep |
| h-r13 | real | 0.25 | keep |
| h-r14 | real | 0.375 | keep |
| h-d01 | drafted | 0.286 | keep |
| h-d02 | drafted | 0.571 | keep |
| h-d03 | drafted | 0.375 | keep |
| h-d04 | drafted | 0.375 | keep |
| h-d05 | drafted | 0.9 | keep |
| h-d06 | drafted | 0.833 | keep |
| h-d07 | drafted | 0.833 | keep |
| h-d08 | drafted | 0.875 | keep |
| h-d09 | drafted | 1 | keep |
| h-d10 | drafted | 0.833 | keep |

## Task 2: matcher

- Floor INTENT_MATCH_FLOOR = 4.725, frozen on dev.json: 60 match rows, 36 no-match rows, 3 false offers (allowed floor(36/10) = 3), top-1 46/60, top-3 54/60. PROVEN.
- Common-word false offers on dev (shared tokens only common words): 0. PROVEN.
- Match p95 over 200 runs: 0.066 to 0.094 ms warm; first call excluded and included give the same p95 (1 cold value in 200 does not move the p95). One cold call in a fresh process, require included: 1.67 to 1.76 ms (3 runs). Node v22.23.1. PROVEN.
- STOP_WORDS and tokenize are byte-equal after the move (leg M4 over every dev row). tests/test-400.4-dispatch-parity.cjs: ALL PASS. PROVEN.

## Task 3: readers

- Pool p95 (R4 ledger pool): 0.030 ms. Bound pool p95: nextMoveForSection with jobIds 1.0 to 4.7 ms; nextMoveForGoalJob with jobId 0.08 to 0.09 ms. Match p95 plus the largest pool p95 is below 5 ms, under the 100 ms cap. PROVEN (machine loaded by other sessions).
- 23 pin tests of map 8.1 with the switch off, branch tip against a base copy (the tree with the 7 changed files restored from 997c80996 and the new files removed): 21 give the same result. 2 (test-400-advisor-consumers.cjs, test-400.4-advisor-alternatives.cjs) FAIL on the base copy only, because the copy has no git data and these tests load 399 references from git; both PASS on the branch. PROVEN. Base FAIL results that are the same on the branch: test-353-room-section-jobs, test-36925-brief-wiring, test-395-job-shown, test-395-truth-and-cost (pre-existing).
- Pin list of map 8.4 with the switch on: 1 test moves. tests/test-400.4-one-voice.cjs: PASS with the switch off, FAIL with the switch on (H2, H3, H4: the words of the test message pick another move than the stored goal job). The other 13 give the same result on and off. PROVEN. The switch-on commit must update this pin in the same commit.
- matched_no_runnable on dev.json (full decide() path): bound arm 2 of 39 matched (0.051; 37 with a non-empty pool); unbound arm 6 of 22 matched (0.273). On held-out (unbound, R4 only): 12 of 46 matched (0.261). PROVEN.

## Task 4: egress and Brain calls

- No message token and no reason token in the decision, the trace, any file written under the temp homes and the born room (room.db read as bytes), the hook block or the captured chainOfferForReach arguments. The hook leg runs the full engine (block header asserted). PROVEN.
- Brain call count: suggest_next off 0, on 0; decide() off 0, on 0 (fetch and the Brain client counted, Brain address at a closed port). PROVEN.
- No decision field holds user words, so no field needed a Part 8 user-content mark. The reason tokens are not placed on any persisted object. PROVEN.
- tests/test-decide-part8-invariant.cjs: 2 passed, 0 failed. PROVEN.

## Task 5: held-out gate (scored once, switch on in the test process only)

| Measure | Value | Bound | Needed |
|---|---|---|---|
| top-3, all match rows | 36 of 58 (top-1 28) | 0.504 | at least 52 of 58 (bound 0.806) |
| top-3, real plus blind | 25 of 47 (top-1 17) | 0.403 | at least 43 of 47 (bound 0.816) |
| false offers | 3 of 22 (0.136) | | at most 2 of 22 |
| matched_no_runnable | 12 of 46 (0.261) | | reported only |

Result: FAIL. PROVEN.

Per job top-3: compare-options 3/3, design-solution 2/2, model-business 2/2, model-finances 3/3, plan-execution 3/3; audit-room 2/4, connect-domains 2/3, explore 2/3, file-meeting 2/4, find-bottleneck 2/3, navigate 2/3, protect-assets 2/3, understand-market 2/3, validate-idea 2/3; build 1/3, decide-pursue 1/3, prepare-pitch 1/2, surface-contradiction 1/3, temporal-correction 1/3; find-problem 0/2.

Confusion (22 misses): 12 abstains below the floor (h-b17, h-b25, h-b29, h-b32, h-b33, h-r01, h-r05, h-r07, h-r10, h-r11, h-r12, h-r13) and 10 wrong top-3 lists (h-b02, h-b03, h-b08, h-b10, h-b13, h-b16, h-b18, h-b27, h-r03, h-r06). Full list: the `HELDOUT` line of `node tests/test-larry-intent-match.cjs --part heldout`.

Reading of the failure (ASSUMED, for the Goldfish): the dev set is close to the card words (dev top-3 54/60), and the held-out set is a paraphrase test (median overlap 0.2). Lexical BM25 over one card per job does not carry paraphrase: "canceling", "pitching to investors", "dates look wrong", "notes describe different customers" share no card token. The floor tuned on dev both drops paraphrase rows (12 abstains) and still lets 3 of 22 no-match rows through.

Revised design to return for a fresh Goldfish review (Task 5 Step 3; not built):
1. Widen each card with a synonym list per job (data, reviewed by the owner), and keep BM25. Measure on a NEW held-out set; this one is now spent.
2. Or a local embedding match (ASSUMED: a local e5 model can run on the machine with no egress; not checked in this lane), with the floor set on dev and a new held-out set.
3. Keep the switch off until one of these passes a fresh held-out gate read by the owner.

## Gate (switch off)

All with a temp HOME, MINDRIAN_HOME, MINDRIAN_ROOMS_HOME and MINDRIAN_BRAIN_URL=http://127.0.0.1:9; the switch unset. The machine was loaded by other sessions (load average 2 to 24).

| Gate | Result | Mark |
|---|---|---|
| bash tests/run-all-400.5.sh (with the new P5 line) | PASSED=5 FAILED=0; its 400.4 part PASSED=106 FAILED=0 KNOWN=6 | PROVEN |
| node tests/test-larry-intent-match.cjs (matcher, readers, egress) | ALL PASS | PROVEN |
| bash tests/run-all-402.sh | PASS=22 FAIL=2. The 2 FAIL legs: S12 (module @modelcontextprotocol/client not resolvable, ENV GAP) and the K3 coordinator D8, with the known B5 pins (fixed by plan P1) and the known A1 shape row of the base census. None names a P5 file. | PROVEN (classification ASSUMED from the leg text) |
| bash tests/run-all-401.sh | PASSED=3 FAILED=1: T3 gray-matter not resolvable (ENV GAP). Same result on the base copy. | PROVEN |
| bash tests/run-all-261127-bnd.sh | PASS=79 FAIL=0 | PROVEN |
| bash tests/run-all-395.sh | 94 passed, 0 failed (last suite line) | PROVEN |
| node scripts/build-connector-registry.cjs --check | exit 0 | PROVEN |
| node scripts/run-harness.cjs --check | exit 0; 12 pass, 0 fail, 2 ghost, 5 declared | PROVEN |
| node scripts/build-harness-manifest.cjs --check | harness-manifest: OK | PROVEN |
| node scripts/check-frontmatter-split.cjs --check | OK (255 files) | PROVEN |
| node scripts/check-tool-grants.cjs --check | OK (255 files) | PROVEN |
| census compare against 400.5-04-after-census.txt | NOT OK in any single run. Run 1: DIFF 1 (RUNALL400.4 FAILED=1). Run 2: DIFF 2 (lib/memory/debouncer-drain-at-prompt.test.cjs, tests/test-3551-concurrency.cjs). Run 3: DIFF 1 (scripts/vault-section-minto-generator.test.cjs, an unstable base row named in 400.5-04-SUMMARY). Each DIFF row PASSES in the other 2 runs. Alone: run-all-400.4 106/0, test-3551-concurrency PASS, vault-section-minto-generator PASS, debouncer Test 5 (a 1,500 ms hook wall-clock check) fails 1 in 3 on BOTH the branch and the base copy under the same load. The file 406-P5-after-census.txt is run 3. | PROVEN (that the rows are load flakes: ASSUMED from the reruns) |

P5 added cost in the hook with the switch off: the require of 2 small modules and the vocabulary JSON, 1.2 ms on a quiet machine, 12 to 13 ms at load average 24 (cold process, 3 runs). PROVEN.

## Not done in this lane

- The owner read of held-out.json (Task 1 Step 4). NEEDS the owner.
- The switch-on commit. Not made; the gate failed.
- The live load test (plan 400.5-05). MOS_LIVE_LOAD stays unset. The orchestrator runs it on this tip with the extra switch-on arm.
- Theo validation (deferred to cut 2 by decision 2).
