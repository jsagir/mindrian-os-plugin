---
phase: 402
kind: plan index (one row for each slice), with the state of Phase 400.5 and the open items of slice 1
date: 2026-11-28
planner_inputs: "402-DESIGN.md r3.1, 402-CONTEXT.md, 402-RESEARCH.md, 402-CODEX-REVIEW.md (every finding accepted, OR-46), 402-K4F-PLAN-ADDENDUM.md, the slice 1 SUMMARY (quick 261127-k4f, read only), 405-CONTEXT.md rulings OR-45, OR-46, OR-47, OR-51, OR-53, OR-54, OR-55, the Phase 400.5 worktree (read only)"
code_facts: "read on origin/main at 88c8306e7 with git show origin/main:<path> on 2026-11-28"
marks: "PROVEN = read in a file or run here. CITED = a planning file says it. ASSUMED = a stated assumption. UNVERIFIED = not run."
---

# Phase 402 plan index

## 1. One row for each slice

| Slice | What | Plan file | Base | Depends on | State |
|---|---|---|---|---|---|
| 1 | K4 card-fire fix (both routes), `stop_hook_active` pass, the lock wait | none (quick 261127-k4f, built) | d80d87c5b on branch work/402-cardfire-startcap | none | BUILT, not merged: commits 32d48b17c, 46472e20a, 12ee6c846 in worktree MindrianOS-Plugin-402small. Not planned again. Open items: section 4 |
| 2 | F2 session-start cap check | none (the same quick, built) | the same | none | BUILT, not merged (commit 46472e20a) |
| 3 | Hot list module, load marks on the wire, rule test | 402-03-PLAN.md | origin/main on the start day; branch work/402-lighter-runtime-b | 367-11 and 367-12 on origin/main; the 405 foundation on origin/main; Group A on origin/main; the runner line order after 402-07 | BLOCKED (3 reasons, section 6). Planned in full |
| 4 | Doctor eager budget, host floor, ledger | 402-04-PLAN.md | the last commit of 402-03 | 402-03 | BLOCKED by 402-03 only. Planned in full |
| 5 | The flip of `.mcp.json`, test-114 rewritten, LIVE proof | 402-05-PLAN.md | the last commit of 402-04 | 402-03, 402-04; spike verdict SP9 = CC-A; the floors read again; the owner at the Desktop for 3 legs | BLOCKED (4 reasons, section 6). Planned in full. `autonomous: false` |
| 6 | void (folded into slices 3 and 5 by design finding X-M16) | none | none | none | VOID |
| 7 | K3 hook stdout shape test | 402-07-PLAN.md | origin/main after the Group A merge; branch work/402-hook-shape | Group A on origin/main | WAITS for the Group A merge only. Planned in full. Its prompt leg prints SKIP until the 400.5 dispatcher is the one prompt hook |
| 8 | Group C: base census C-1 and the PostToolUse Write merge C-2 | 402-08-PLAN.md | origin/main on the gate day; branch work/402-hook-consolidation | the entry gate of design 7.3 (400.5 plans 02 and 04 on origin/main); 402-07 | BLOCKED. A frame: the planner runs again on the gate day |
| 9 | Group C: the Stop merge C-3, with the card-fire kill-and-replay test | 402-09-PLAN.md | the last commit of 402-08 | 402-08; slice 1 on origin/main | BLOCKED. A frame |
| 10 | Group C: the SessionStart merge C-5 | 402-10-PLAN.md | the last commit of 402-09 | 402-09; slice 2 on origin/main | BLOCKED. A frame |
| 11 | Opt-in process skills | 402-11-PLAN.md | origin/main on the start day; branch work/402-optin-skills | 401 F1 on origin/main; spike answer SP9-d; a measured listing saving | BLOCKED (deferred by design 8.1). A frame. Its first task can close the slice with no flag |

Other files of this planning run: 402-RUNTIME-LENS.md (owner rulings OR-54 and OR-55). No file 402-NEEDS-FROM-400.5.md was written, because Phase 400.5 has a design and 5 plans (section 5); the contract is section 5.3.

## 2. Waves, lanes and shared files

- Waves: 402-07 (1), 402-03 (2), 402-04 (3), 402-05 (4), 402-08 (5), 402-09 (6), 402-10 (7), 402-11 (8). No 2 plans run in the same wave, because every plan edits tests/run-all-402.sh.
- The order 402-07 before 402-03 exists only for the runner file. When 402-03 can start first, it adds its lines to the 23-line runner and 402-07 adds its line after. Each plan records the count at plan start.
- Lane (401-405-E2E-PLAN-v2.md line 78, lane L8 runtime): "400.5 -> 402 slice 3 -> 4 -> 5; 402 slice 7". Group C stands beside lane L11.

| Shared file | Plans of Phase 402 | Other owners | Rule |
|---|---|---|---|
| tests/run-all-402.sh | every plan | slice 1 created it | lines are added at the end of a group; no line is removed or changed |
| scripts/mindrian-mcp-server.cjs | 402-03 (1 call line) | 367-12, 405 slices 1 and 5a | 402-03 starts after 367-12 and after the 405 foundation |
| .mcp.json | 402-05 (1 key) | 405 slice 10 (the theo-context entry) | 402-05 names the key, never a line |
| hooks/hooks.json | 402-08, 402-09, 402-10 | 400.5 plan 04 (the UserPromptSubmit group) | Group C starts after 400.5 plan 04; the Part 8 rows, the 2 block guards, the on-stop row do not move |
| tests/test-389-hook-unwire.cjs, tests/test-385-hook-unwire.cjs, tests/test-261029-qef-hook-timeouts.cjs | 402-08, 402-09, 402-10 | 400.5 plan 04 | the same order; pins move by relative counts only |
| data/capability-ledger.json | 402-04 (and 402-05 only when the floor moved) | the radar tooling | 2 entries only |
| tests/test-402-merge-parity.cjs, tests/fixtures/402-merge/ | 402-08, 402-09, 402-10 | none | one test file, one leg group for each event |

## 3. Gate runner lines (tests/run-all-402.sh)

Base on branch work/402-cardfire-startcap: 23 must-pass lines and 4 report-only lines (PROVEN: the file was read; its last run printed PASS=23 FAIL=0 SKIP=0).

| Plan | Must-pass lines added | Report-only lines added | Must-pass total in the planned order |
|---|---|---|---|
| base (slices 1 and 2) | 23 | 4 | 23 |
| 402-07 | 1 (hook stdout shape) | 0 | 24 |
| 402-03 | 9 (hot list rule; test-270; test-384-s7; the 367 census; the 267 wire snapshot; test-114; the 2 `_meta.ui` tests; test-369 gate recovery) | 0 | 33 |
| 402-04 | 4 (doctor eager; the 3 tests of Phase 265) | 0 | 37 |
| 402-05 | 1 (test-234 dist bundle) | 1 (test-127 shim handshake) | 38 |
| 402-08 | 2 when C-2 is merged, else 0 (merge parity; test-389 census) | 0 | 40 or 38 |
| 402-09 | 1 (card-fire kill and replay) | 0 | 41 or 39 |
| 402-10 | 0 | 0 | the same |
| 402-11 | 1 when a skill is flagged, else 0 | 0 | plus 1 or the same |

A test that is red at the base of a plan goes to the report-only group with its base result, so a total can be lower. Each SUMMARY states the measured counts.

## 4. Open items of slice 1 (quick 261127-k4f SUMMARY section 9) and where each goes

| Item | What | Placement |
|---|---|---|
| a | The flag-on Stop route (`MINDRIAN_MCP_FIRST`) has no `stop_hook_active` guard | ACCEPTED for Phase 402, with a guard. Owner of the fix: the phase that turns the flag on by default (the Phase 198 line; design 7.1 and Codex M3). Leg R1 of tests/test-402-card-fire-envelope.cjs is line 1 of the gate runner and fails that phase at the 402 gate until the route has the guard. Plan 402-09 keeps the on-stop row a fixed point and keeps leg R1 green |
| b | Open case X1: a person stops the continued turn before its Stop arrives and types again inside 2 min; the gate record can block 1 more time | ACCEPTED (design K4-R4 "left open, by decision"; pinned by leg X1; bounded by the ceilings 3 and 12). Its evidence read is PLACED in plan 402-05 Task 2 (the card-fire record of the LIVE sessions, not a gate) |
| c | F2 fallback gaps (the bash fallback route only: a byte cut can split a character; no full context file is saved; the note names no file) | ACCEPTED for Phase 402. Reason: design section 9 forbids an edit of scripts/session-start in Phase 402; the route is rare; the measured size is 5,500 characters, under the cap. A phase that edits scripts/session-start could take it (405 slice 2 edits that file): a note for the main session, not a 402 task |
| d | The host effect of the fix is UNVERIFIED until a session runs the fixed hook | PLACED in plan 402-05 Task 2: the count of intercept log records by the field `stop_hook_active` in the temp home of the LIVE sessions. A real 1-day read of the owner's log stays owed after the cut |
| e | A CHANGELOG line for the fix under the open version | Owner: the session that merges Group A (the main session). Not a plan of this folder |
| f | After the merge of origin/main into the branch, 3 baseline rows can move (the manifest check, the acceptance point eureka-smoke-stack-ready, version pins) | Owner: the session that merges Group A: run the gate runner and the outside list again. Each later plan records its own base |
| g | The open debug file `.planning/debug/recurring-reach-card-defeats-relevance-gate-and-hsi-clamp-garbage.md` matches this defect | Owner: the main session (close it or link it after the host effect is read) |
| risk 1 | A 20 ms sleep can last longer on Windows; the 4,000 ms bound is not proven there | ACCEPTED as a recorded risk (UNVERIFIED on Windows and macOS). Plan 402-09 Task 1 Step 3 reads the lock time again for the merged row |
| risk 2 | A block by another Stop hook sets `stop_hook_active`, and a real fork on that Stop is consumed with no block | ACCEPTED today (only the flag-on route can block). PLACED as a rule of plan 402-09: `stop_hook_active` reaches each member unchanged (leg ST14) |
| risk 3 | On the declared-fork route 1 stale per-gate count can stay for 24 h | ACCEPTED (bounded by the 24 h drop) |
| new | A stopped intercept run leaves a counter and no log record (found by the runtime lens, R4) | PLACED in plan 402-09 Task 1 as leg KR-CF-1 (pinned, with gap id 402-09-G1). No fix in Phase 402 without an owner answer |

## 5. Phase 400.5 (prompt hooks): state, and what Phase 402 needs from it

### 5.1 Goal and what is written (PROVEN: read in the 400.5 worktree, branch work/400.5-icm-routed-hooks at 93b6550d3, and on origin/main)

- Goal (ROADMAP.md line 4307 on origin/main; the file is tracked): prompt-time help is made with no cold start and no lock wait, so a person on a loaded machine gets it on every prompt, and the safety checks stay command hooks that nothing can switch off. The problem: on 2026-11-26 all 6 UserPromptSubmit hooks timed out together on one prompt.
- Written: 400.5-CONTEXT.md (rulings G1 to G15, OR-1 to OR-9, sections 5a to 5f), 400.5-RESEARCH.md, 400.5-DESIGN.md r4 (the server tier), 4 rounds of Goldfish reports, plans 400.5-01 to 400.5-05.
- The ruled path is Path H (CONTEXT 5e, 2026-11-27): one command dispatcher, scripts/userprompt-dispatch.cjs, in place of the 6 prompt hooks; a one-file turn marker; a deadline check in the classifier. No MCP tool. No `mcp_tool` hook. The server tier of DESIGN r4 is parked and returns only when the load leg fails.
- Built: plan 01 only (3 commits: the census, the load harness, the base load results). Plans 02 to 05 are not built. Their base commit is 6d3bd9345; the branch is 10 commits behind origin/main.
- State by ruling: CONTEXT 5f moved plans 02 to 05 to the next beta. OR-51 (405-CONTEXT.md line 126) puts Phase 400.5 inside the one cut of the program and says that it needs a plan and a lane. ROADMAP.md on origin/main still shows "Plans: 0 plans" and the server-tier wording for 400.5.
- In the same folder of this worktree only the 2 INPUT files exist (the former plan 13 and one note).

### 5.2 Can the 402 slices be planned now

- Slices 3, 4 and 5: YES, planned now. They need 1 fact from 400.5, and it holds today: 400.5 changes no line of scripts/mindrian-mcp-server.cjs and adds no tool (PROVEN: `git log origin/main..work/400.5-icm-routed-hooks -- scripts/mindrian-mcp-server.cjs` prints nothing; the 5 plans list no server file). Stated assumption A-400.5-1: Path H stays the ruled path. Plan 402-03 Task 1 Step 1 checks it again. They do not wait for 400.5.
- Slice 7: YES, planned now. Its prompt leg waits for the 400.5 dispatcher by itself (SKIP until then).
- Slices 8, 9 and 10 (Group C): must WAIT. The entry gate of design 7.3 needs 400.5 plan 02 on origin/main and the dispatcher functions read with file and line on that day. The 3 plan files are frames.
- Slice 11: no link to 400.5.

### 5.3 The contract: what 402 needs from 400.5 (the smallest list)

| # | Need | For | Status today |
|---|---|---|---|
| N1 | No 400.5 commit that touches scripts/mindrian-mcp-server.cjs is open when slice 3 starts; a 400.5 tool, if one returns, is not hot and moves the count in that phase | slices 3, 4, 5 | holds (Path H) |
| N2 | The dispatcher file is scripts/userprompt-dispatch.cjs and it is the command of the only UserPromptSubmit hook (timeout 3) | slice 7 (AC7.3), Group C | planned in 400.5-02 and 400.5-04; not built |
| N3 | The dispatcher prints one JSON envelope, or nothing on a block (exit 2 with the text on stderr); never a JSON object and a plain line | slice 7 (the K3 rule for the prompt event) | planned (former plan 13 decisions); not built |
| N4 | `dispatch(input, opts)` runs the check list of `opts.checks` (entries `{id, file, argv, budgetMs, load}`), one at a time, each under a deadline | Group C | planned in 400.5-02 as a test seam; not built |
| N5 | `hostView(result)` and `finishDispatch(result, onFlushed)` are exports | Group C | planned; not built |
| N6 | An envelope for an event that is not UserPromptSubmit (PostToolUse context; a Stop block with `decision`, `reason`, `systemMessage` and exit 0) | Group C | ABSENT in the 400.5 plans: `mergeViews` builds a UserPromptSubmit envelope. This is the one open design point of Group C |
| N7 | 400.5 plan 04 is on origin/main before Group C edits hooks/hooks.json and the 3 census tests | Group C | not built |
| N8 | The busy cap rule of the dispatcher (one room.db wait for the process) is stated | Group C (members that write to the graph) | planned in 400.5-02; not built |

Phase 402 edits no 400.5 file and writes no 400.5 design.

## 6. What blocks each slice (one list)

- 402-07: the Group A branch is not on origin/main (tests/run-all-402.sh is ABSENT there).
- 402-03: 367-11 and 367-12 are not on origin/main (lib/mcp/graph-catchup-spawn.cjs is ABSENT; commit f8670d246 is on branch work/367-graph-writes-itself); the 405 foundation is not on origin/main; Group A is not on origin/main.
- 402-04: 402-03.
- 402-05: 402-03 and 402-04; the Desktop spike verdict SP9 (and SP6h, SP5a) is not recorded; the floors must be read again after 2026-12-08; the owner at the Desktop for legs L5-4, L5-6, L5-7.
- 402-08, 402-09, 402-10: 400.5 plans 02 and 04 are not built; contract item N6 is open; the gain threshold is not measured.
- 402-11: 401 F1 is not on origin/main; SP9-d is not recorded; no measured saving.

## 7. Notes for the main session (gaps reported, not filled)

1. N-03-1: design sections 3.2, 3.3 and 3.4 item 7 still say "pending O-5". O-5 is answered and LOCKED in 402-CONTEXT.md (24 tools with `framework_play`; 26 only on SP6h verdict B or NOT TESTABLE). Plan 402-03 follows the CONTEXT and uses the pending list only for an empty SP6h cell.
2. N-04-1 and N-04-2: the corrected ledger entry and the floor warn must be true before and after the flip (slice 4 lands before slice 5). Plan 402-04 states both states in the text. A warn only with the key absent is a change of AC4.2.
3. ROADMAP.md on origin/main shows Phase 402 with "Goal: [To be planned]", "Requirements: TBD" and "Plans: 0 plans". This planner wrote no file outside this folder and ran no git write command. The plans use the goal ids G1 to G10 of the design as requirement ids. The ROADMAP update and the commit of these files are owed by the main session.
4. 401-405-E2E-PLAN-v2.md line 83 and row U21 name "400.5's tool count pin". Under Path H Phase 400.5 adds no tool, so that pin does not move. The lane order "400.5 before 402 slice 3" is then a lane choice, not a code need.
5. The Group C plans carry 3 ASSUMED file names (scripts/posttooluse-write-dispatch.cjs, scripts/stop-dispatch.cjs, tests/census-402.sh) and 1 open point (the merge host of the SessionStart row: the coordinator or the 400.5 core). The gate-day planner confirms them.
6. Runtime lens (402-RUNTIME-LENS.md): 23 cells of the 5 jobs (13 PRESENT, 8 PARTIAL, 2 ABSENT); 8 rows of OR-55 (1 PRESENT, 6 PARTIAL, 1 ABSENT); 3 kill-and-replay tests placed in plans 402-03, 402-08 and 402-09; 3 gaps with an owner outside 402. No slice was added.
7. Every plan requires in its output section: the 4 points of OR-47 in the SUMMARY before the first edit, and named outside evidence beside the builder's tests.
</content>
</invoke>
