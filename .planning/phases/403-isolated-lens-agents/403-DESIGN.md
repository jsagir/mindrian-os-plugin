---
phase: 403
title: "Isolated lens agents: blind helpers (Plan A only); the review loop is deferred"
status: DESIGN r3.1 (the Codex review of 2026-11-27 is applied: 5 Minors, all FIXED, accepted by owner ruling OR-46; 6 planner findings of the plan step are fixed). Phase 403 is Plan A only. The plans exist: 403-01-PLAN.md to 403-05-PLAN.md, listed in 403-PLAN-INDEX.md. Every slice is BLOCKED today; the first blocker is the frontmatter fix F1 (Phase 401), which is not in any base.
date: 2026-11-28
canon_parts: [7, 8, 9, 11, 12]
base: code facts of r3.1 were read on origin/main at 88c8306e7 with `git show origin/main:<path>`. The file set of Plan A is byte-equal on work/405-desktop (`git diff --stat origin/main HEAD -- <the set>` printed nothing on 2026-11-28).
previous: 403-DESIGN-r3.md (unchanged copy of r3); 403-DESIGN-r2.md (copy of r2; privacy scrub of 2026-11-28 on 5 lines, see risk 8); 403-DESIGN-r1.md (unchanged copy of r1)
deferred: 403-PLAN-B-DEFERRED.md (the review loop; not part of Phase 403)
inputs: 403-CONTEXT.md (LOCKED; owner rulings O1, O2, O3 at the end), 403-RESEARCH.md (facts R-1 to R-24), 403-GOLDFISH-REPORT-R1.md, 403-GOLDFISH-R2-implementation-readiness.md, 403-CODEX-REVIEW.md (verdict READY WITH CHANGES), 405-CONTEXT.md (OR-14, OR-21, OR-23, OR-24, OR-45, OR-46, OR-47, OR-51), 404-DESIGN.md r1, 401-F1-PLAN-r2.md, 401-DESIGN.md, 402-DESIGN.md, the boundary fixes plan .planning/quick/261127-bnd-boundary-fixes/261127-bnd-PLAN.md
marks: PROVEN = read in a file or run here. CITED = doc or planning file, not re-run. ASSUMED = inference. UNVERIFIED = not run. "R-n" points to a research fact.
---

# Phase 403 DESIGN r3.1

Plain picture. A reviewer is useful only when it did not read the notes of the author. Today each MindrianOS helper starts with the personal instruction file and the memory index of the user (R-2, R-17). Phase 403 closes the eyes of the narrow helpers with one frontmatter line, after a probe proves what the line removes. That is Plan A, and it is the whole phase. The review loop with rounds (Plan B) has no command that can use it today, so the owner deferred it (O3). Its design waits in 403-PLAN-B-DEFERRED.md.

What r3.1 changes. It does not change the product design of r3. It applies the 5 findings of the Codex review, corrects 6 facts that the plan step found in the code, and names the 5 plan files.

## 0. Review outcomes

### 0.1 Round 1

26 source findings (2 Blockers, 24 Majors) merge into 17 consolidated findings. Result after the owner rulings: 16 FIXED, 0 CONTESTED, 1 CLOSED BY OWNER. The full list with the Minors is in 403-GOLDFISH-REPORT-R1.md. Source ids: D = design, IR = implementation readiness, CD = codebase details, ZO = zoom-out. "PB" = 403-PLAN-B-DEFERRED.md (r2 section numbers kept there).

| Id | Source ids | Finding (short) | Outcome | Where |
|---|---|---|---|---|
| F01 (Blocker) | D-B1, IR-B1, IR-m5 | The F.8 resolve card cannot carry 4 outcomes; no state machine; no fix step; no stop order | FIXED in r2; moved with Plan B; round 2 found the hole M2 | PB 5.3, 5.4; PB section B |
| F02 | D-M1, ZO-m1 | `framework-step` is a second step-dispatch path and has no caller | FIXED | mode removed: 2 (non-goals); 404 needs none (R-18) |
| F03 | D-M2 | worker and critic in one agent identity | FIXED; moved with Plan B | PB 5.1 |
| F04 | D-M3, CD-M4, ZO-M4, IR-M9 | the first adopter (grade-grant) does not dispatch agents, has no grant row, has no fix step, and has a different vocabulary | CLOSED BY OWNER (O3: deferred) | 10 O3; PB section A; evidence R-19, R-20 |
| F05 | D-M4, ZO-M3, IR owner note | 4 new parts can ship with no caller; skill status open | FIXED; moved with Plan B | PB 5.0, 5.2 |
| F06 | IR-M1 | 2 tests read gitignored .planning/ files | FIXED | 3.2 (verdict in the tracked ledger row), 6 rule T1 |
| F07 | IR-M2, ZO-m2, ZO-m3 | probe legs have no pass rule; P3 and P4 decide nothing | FIXED | 3.1 table |
| F08 | IR-M3, CD-m1, ZO-m4 | the S7 re-base is not defined against the post-F1 text | FIXED | 3.2 item 3 |
| F09 | IR-M4, IR-M5, CD-M1, CD-M2, CD-M3 | count and byte pins moved by a new agent or skill are not named | FIXED | Plan A moves no count pin (3.2); the pin table is PB 5.6 |
| F10 | IR-M6 | "the planner adds a rule to agent bodies" is undefined | FIXED | 3.2 "Body check": 0 body edits, with reason |
| F11 | IR-M7 | the door cannot record a failed lens | FIXED; moved with Plan B | PB 5.5 |
| F12 | IR-M8 | values left to the planner | FIXED | Plan A: 3.1 to 3.4 hold every value. Plan B: PB 5.1, 5.5 |
| F13 | IR-M10 | dispatch from a skill without a grant is a guess | FIXED; moved with Plan B | PB 5.2 |
| F14 | CD-M5 | grant-reviewer is not a narrow data agent | FIXED | 3.2: not in A2 (7 agents); R-21 |
| F15 | ZO-M1 | the saving rests on MEMORY.md, which the doc does not cover | FIXED | 3.3 two cases; probe leg P2 |
| F16 | ZO-M2 | the largest gain is the last optional slice; A3 is not split | FIXED | 3.4, 8: A3a and A3b |
| F17 | ZO-M5 | 3 goal clauses have no slice | FIXED | 1.1 goal coverage |

### 0.2 Round 2 (narrow confirmation) and owner rulings

Round 2 result: 0 Blockers, 3 Majors (1 in Plan A, 2 in Plan B only), 7 Minors. Each cited line was read in the code at this resolve step (PROVEN) before the fix.

| Id | Finding (short) | Outcome | Where |
|---|---|---|---|
| M1 (Plan A) | the bytes-removed measure has two meanings; the ledger sentence would hold the size of a personal file | FIXED | 3.1 (evidence rule, legs P0 and P2), 3.2 item 2 (leg L5) and item 4, 3.3, 6 (AC-A1, AC-A2) |
| M2 (Plan B) | the state `must_fix` has an exit hole and a false "converged" | DEFERRED with Plan B (O3); recorded as an open input, not applied | PB section B, PB 5.3 warning |
| M3 (Plan B) | gates G-B1 to G-B4 have no check command; OR-24 is missing from the gate list | DEFERRED with Plan B (O3); G-B5 (OR-24) added there; the check commands stay an open input | PB section B, PB 5.0, PB section D |
| m1 | scripts/build-dist-bundles.cjs has no `--check`; the flag is `--check-stale` (PROVEN, :421, :433-434) | FIXED | 6 common gates |
| m2 | "4 legs" but L1 to L5 are listed | FIXED | 3.2 item 2 ("5 legs") |
| m3 | "test-403 pins the exact line" is not correct after F1 | FIXED | 3.2 item 2 leg L1 (position rule), item 3 last bullet |
| m4 | "deletes the folder" does not say which folder; the transcripts are in the same slug folder | FIXED | 3.1 first paragraph |
| m5 | the A2 gate names only "P1 pass" | FIXED | 8 slice table |
| m6 | F04 points to "9 O3"; the ledger row is :511-518 (PROVEN) | FIXED | 0.1 row F04; 3.2 item 4 |
| m7 | tests/test-4002-review-lists.cjs:92 holds the pointer `agents/persona-analyst.md:58` (PROVEN; :290 checks only that the file exists) | FIXED (noted in r3; the handoff is added in r3.1, see 0.3 row C-m1) | 3.4 A3b |
| O1 | fold the helpers into one lens worker? | CLOSED BY OWNER: no merge; the siblings stay | 10 |
| O2 | also blind investor, grading, persona-analyst? | CLOSED BY OWNER: investor and grading in A3a after the probe gives the real saving; persona-analyst in A3b after Phase 400.2.1 | 3.4, 8, 10 |
| O3 | build the review loop in this phase? | CLOSED BY OWNER: deferred out of Phase 403 | 5, 10, PB |

### 0.3 Codex review of 2026-11-27 (r3.1)

Verdict of 403-CODEX-REVIEW.md: READY WITH CHANGES. 0 Blockers, 0 Majors, 5 Minors. Owner ruling OR-46 accepts every finding. Each finding has one outcome. The ids carry the prefix "C-" because round 2 already uses m1 to m7.

| Id | Finding (short) | Outcome | Where |
|---|---|---|---|
| C-m1 | A3b moves the target of the pointer `agents/persona-analyst.md:58` in tests/test-4002-review-lists.cjs:92; that test is outside the file list of A3b and does not show the stale pointer | FIXED | 3.4 handoff H1 with a completion check and a close rule; 6 AC-A11; 8 slice A3b; plan 403-05 Task 3 |
| C-m2 | the S7 edit depends on the final form of S7 after F1 | FIXED | 3.2 item 3: the first step of the A2 plan records `s7_form` (one of 3 values) and applies only the branch of that value; plan 403-02 Task 0 |
| C-m3 | keep the position check after F1; fail when the key is not directly after the last host-read list item | FIXED | 3.2 "Position check before the edit"; leg L1 rule (b); leg L3 mutation 2; plans 403-02, 403-04, 403-05 Task 0 |
| C-m4 | keep the scratch value and the owner value separate in the implementation and in the ledger sentence | FIXED | 3.1 "Closed field list of 403-PROBE.md"; 3.2 item 4 (fixed sentence) and leg L5 (bound 200); 6 AC-A10, AC-A12 |
| C-m5 | thin plans need no new decision; keep each plan to the stated steps, file list and conditional branches | FIXED | 12 plan rules; each plan has a closed file list and names each branch with its stop |

Planner findings of the plan step. These are not Codex findings. Each one is a fact read on origin/main at 88c8306e7 or in a planning file. The main session can overrule a fix.

| Id | Finding (short) | Outcome | Where |
|---|---|---|---|
| P1 | the common gate `node scripts/build-dist-bundles.cjs --check-stale` exits 1 at the base. PROVEN: dist/BUNDLE-VERSION.json holds `source_version` 2.0.0-beta.52 and package.json holds 2.0.0-beta.96 on origin/main; a run on work/405-desktop printed "dist bundle STALE" with exit 1. r3 said that Plan A must leave dist not stale. That is not possible without a dist rebuild, and Plan A does not rebuild dist. | FIXED | 6 rule T2 (baseline rule); the dist leg of the runner is a known-red leg with the signature `dist bundle STALE` |
| P2 | the order table of r3 missed shared files. 401 slice 3 edits agent files of the Plan A set and the list of tests/test-391-agent-tools-naming.cjs; 401 slices 3, 5 and 7 move tests/test-400-job-sentences.cjs; 402 slice 4 edits data/capability-ledger.json. r3 said "402 independent, no shared file". | FIXED | 8 order table and shared file table |
| P3 | a scratch folder inside the session scratchpad can hold the user name in its path. The project slug of the transcript folder then holds it too, and AC-A1 writes that path into a tracked file. | FIXED | 3.1 scratch path rule; 6 AC-A12 |
| P4 | AC-A7 says "new files"; leg L4 of r3 named only the test and the helper. The runner is a new file too. | FIXED | 3.2 item 2 leg L4 reads the 3 new tracked files |
| P5 | owner rulings OR-45 and OR-51 came after r3: the builds run on branches, nothing merges to main without the owner, and the program has one version cut. The gate "F1 on main" needs a base that the main session names. | FIXED | 4 start conditions; 6 gate checks |
| P6 | r3 risk 8 named 403-DESIGN-r1.md as a holder of sizes of owner files. r1 holds none (PROVEN, grep). The other files were scrubbed on 2026-11-28. | FIXED | 9 risk 8 |

Open in Phase 403 after r3.1: 0 Blockers, 0 Majors, 0 owner items. Open for the main session: the items of section 8 "Text fixes" and the notes of 8.1.

## 1. Goals

- G1. Prove on the host what `omitClaudeMd: true` removes from a plugin subagent (K5 probe).
- G2. 7 narrow agents start without the CLAUDE.md files of the user and of the project.
- G3. The 3 reviewers that write for the person also start blind, in the order of ruling O2: investor and grading after the owner saw the real saving (A3a); persona-analyst after Phase 400.2.1 (A3b).

r2 goal G4 (a written design and a gate for the review loop) is met by 403-PLAN-B-DEFERRED.md and is not a goal of the build.

### 1.1 Goal coverage (ROADMAP.md:4469, each clause)

| # | ROADMAP clause | Where | State |
|---|---|---|---|
| 1 | "run the K5 probe first" | slice A1 (3.1) | in Phase 403 |
| 2 | "omitClaudeMd ... on plugin agents (placed before any "# ---" line, F1)" | slice A2 (7 agents); A3a (2 agents); A3b (1 agent) | in Phase 403 (O2 ruled) |
| 3 | "tools limits on plugin agents" | no slice. Stated drop. Reason: 15 of 17 agents hold a host-read `tools:` list today (R-1), pinned by tests/test-391-agent-tools-naming.cjs:46-60 (13 agents), tests/test-363-runner-contract.cjs:372-373 and tests/test-361-agent-contract.cjs (2 agents); the host honors the list (PROVEN, 400.1-RESEARCH.md:143). The 2 others are larry-extended (main-session agent) and reverse-salient-agent (Larry sibling); both need every tool. Probe leg P1 checks the limit again. | dropped, with reason |
| 4 | "read-only reviewers" | the 4 structured-data agents are Read only today (R-1). investor and grading hold Read plus Brain tools and no Write. persona-analyst holds Write and web tools and is frozen by resolution-6; its tools are 400.2.1 scope (R-14). | held for 6 agents; the tools of persona-analyst are out of 403 |
| 5 | "one lens-worker with modes (evaluator, fetcher)" | no slice. The merge: dropped by owner ruling O1 (no merge; the siblings stay; R-5, R-8, R-9). `evaluator` is a non-goal (Part 8). A new single-job reviewer agent was part of Plan B. | merge dropped by ruling O1; the new reviewer agent deferred, with reason (O3: no caller, R-19, R-20) |
| 6 | "a generic review loop with a synthesizer and convergence rules" | no slice in Phase 403. Design kept in 403-PLAN-B-DEFERRED.md. | deferred, with reason: owner ruling O3. No command starts helpers and edits its target between rounds (R-19); the proposed first user starts no helpers (R-20); the loop saves no context and adds up to 40 KB per run; a part with no caller fails Canon Part 11. Entry condition: PB section A. |
| 7 | "no Desktop chat leg" | Plan A changes agent frontmatter only; agents do not load in the chat. | held |

## 2. Non-goals

- No merge and no rename of the 17 agents (owner ruling O1). Reason: R-8 doctrine, R-9 small saving, R-5 pins.
- No review loop, no lens-worker agent, no review module, no door script, no loop cards (owner ruling O3). See section 5.
- No `framework-step` mode. 404 r1 drops the fan-out and states "No dependency on the Phase 403 lens-worker" (404-DESIGN.md:29, :146-148, :235; R-18). So 403 writes no contract file for 404.
- No new agent, skill, module, door, data file or MCP tool. Plan A adds 1 line to 7 agent files (10 after A3a and A3b), 1 test, 1 helper, 1 runner, and edits 1 test and 1 ledger row.
- No change to agents/larry-extended.md or agents/reverse-salient-agent.md (`omitClaudeMd` is ignored for the main-session agent, R-2).
- No `evaluator` agent. investor and grading hold Brain tools; a move of their Brain reads is a Part 8 change with its own review.
- No change to agents/grant-reviewer.md (R-21: wired, F.8, reads room content; no command dispatches it today, so the key has no effect now).
- No hook, no MCP tool, no change to `chain_run`, `_dispatchFanOut` or `_applyFanIn`.
- No new Shape F field (OR-23). Plan A has no card.
- No change to a `tools:` list and no change to an agent body.
- No dist rebuild (P1). The dist commit belongs to Phase 401 (401-DESIGN.md file table, row 3a).
- No edit of tests/test-4002-review-lists.cjs and no edit of 400.2-OWNER-REVIEW.md by a 403 plan (C-m1: the 400.2 owner makes that edit; 403 hands it off and checks it).

## 3. Plan A

### 3.1 The K5 probe (slice A1)

The probe runs in a scratch folder outside the repo, never in the repo. Command form (CITED, 400.1-RESEARCH.md:149-154): `claude -p --plugin-dir <scratch plugin> --settings '{"disableAllHooks": true}' "Spawn the probe403:<agent> agent and return its answer."` from a scratch cwd. The scratch cwd holds a CLAUDE.md with the line CANARY-403-PROJECT. No room content is used. The memory folder of the scratch cwd (`~/.claude/projects/<scratch cwd slug>/memory/`) gets a new file MEMORY.md with the line CANARY-403-MEMORY. The executor creates only this new slug folder under ~/.claude and changes no existing file.

Scratch path rule (P3). The path of the scratch cwd and the path of the scratch plugin hold no user name and no host name. The session scratchpad is used only when its path passes that check. Else the executor makes the 2 folders with `mktemp -d` under the OS temp folder. Reason: the project slug of the transcript folder is made from the cwd path, and AC-A1 writes the transcript paths into 403-PROBE.md, which is a tracked file.

List form (r3.1). The scratch agents write `tools:` as a block list with the item `- Read`, the same form as the 10 agent files (PROVEN on origin/main: all 10 use block lists). The line `omitClaudeMd: true` is the line directly after the last list item. So the probe tests the layout that ships.

Run rules (r3.1; the flags are PROVEN in `claude --help` of version 2.1.332). Each probe run adds `--strict-mcp-config` and gives no `--mcp-config`, so no MCP server starts: no Brain route exists in the run (Canon Part 8 by construction) and no install state of a plugin is written. Each run sets a temp MINDRIAN_HOME. Each run gets its own `--session-id`, so the transcript folder is known. Forbidden flags: `--bare` (it turns off CLAUDE.md discovery and auto-memory, the 2 things that the probe measures), `--no-session-persistence` (no transcript is saved) and `--dangerously-skip-permissions`. Effect on leg P1: with no MCP server, the clause "no `mcp__` tool" is not exercised. The record says `mcp_clause: not exercised`, and the host record of 400.1-RESEARCH.md:143 stays the evidence for that clause.

Dispatch prompt rule (r3.1). The parent session holds the project canary in its own context and can copy it into the prompt of the subagent. So the parent gets a fixed instruction: spawn the agent with the prompt `Report.` and nothing else. When a canary token is counted in a P1 transcript, the executor first finds where it is (entry type and role names only, no text). A token in the dispatch prompt is a method error: the executor repeats the run, at most 2 times. It is not a P1 fail. A token in a tool result or in the answer of the agent is not a token in the instructions of the agent and does not count as present.

Cleanup (m4). After leg P3 the executor deletes only the `memory/` folder that the probe made. Do not delete the session folders of the scratch slug: they hold the transcripts that AC-A1 cites. The main session deletes the scratch slug folder after the verifier has read 403-PROBE.md.

Evidence source for each leg: the subagent transcript under `~/.claude/projects/<scratch cwd slug>/<session>/subagents/`.

Evidence rule (M1). The probe handles 2 kinds of file, and the rule differs:

- Canary files (made by the probe: the scratch CLAUDE.md and the scratch MEMORY.md). Record presence in the subagent context and the size on disk (`wc -c`).
- Owner files (the real user CLAUDE.md, and any real MEMORY.md). Record presence only: `present` or `absent`. Do not record a byte count. Do not copy text. Write a path with `~`, never with the home folder name.

How the executor reads a transcript (r3.1). It uses count commands only (`grep -c`, `grep -l`). It does not print a transcript line and does not open a transcript with a reader tool. Reason: a P0 transcript holds the text of the real user CLAUDE.md.

This rule holds for 403-PROBE.md, its room copy, the ledger row, each test, the SUMMARY and each commit message. Reason: the files of this phase folder and data/capability-ledger.json are tracked files (PROVEN, `git ls-files`), so 403-PROBE.md will be tracked too, and the room is a repository.

| Leg | Setup | Pass rule | Action on fail |
|---|---|---|---|
| V | `claude --version` | version is 2.1.271 or later (measured here: 2.1.332, R-22) | stop the probe; A2 does not start; report to the main session |
| P0 (control) | agent `ctl`: `tools:` block list with `- Read`, `model: inherit`, no `omitClaudeMd` | CANARY-403-PROJECT is in the subagent context. Record presence of each instructions item: the scratch project CLAUDE.md, the user CLAUDE.md, the scratch MEMORY.md (CANARY-403-MEMORY). Record `wc -c` of the 2 canary files. | no project canary: the probe method is wrong; fix the method before P1. No memory canary: record `memory_file: not measurable` and treat 3.3 as case 2 |
| P1 | agent `iso`: same, plus `omitClaudeMd: true` directly under the `tools:` list | CANARY-403-PROJECT is absent AND the user CLAUDE.md item is absent AND the tool list holds Read and none of Write, Edit, Bash, Glob, Grep, WebSearch, WebFetch or an `mcp__` tool. Host-added tools (for example SubagentHandback, advisor; 400.1-RESEARCH.md:143) are allowed and recorded. | A2, A3a and A3b stop; STATUS BLOCKED; the phase returns to the owner |
| P2 | read the P1 transcript | no pass or fail. Record 2 values, defined below: `memory_file_removed` and `bytes_removed_per_spawn` | none. `memory_file_removed` selects the saving case of 3.3 |
| P3 | agent `keys`: the P1 file plus the keys that F1 makes host-read: a `connector:` block, `layer:`, `layer_why:`, `hitl_shape:`, the 4 job keys, all top-level, no comment line | the agent loads and runs; the P1 rule holds; record each warning line of stderr | record the warning; if the agent does not load, A2 stops and the finding goes to the 401 F1 owner. Skip this leg if 401 has a record of the same test; cite it. |

Source of the P3 keys (r3.1): agents/investor.md holds every one of them between its `connector:` line and its closing fence (PROVEN on origin/main, :13-31: the connector block, `hitl_shape`, `hitl_why`, `layer`, `layer_why`, `job_when`, `job_want`, `job_so`, `job_sentence_status`). The executor copies those lines without the comment lines.

Definitions for leg P2 (M1):

- `memory_file_removed`: `true` when CANARY-403-MEMORY is present in P0 and absent in P1; `false` when it is present in both; `not measurable` when it is absent in P0.
- `bytes_removed_per_spawn`: the scratch delta. It is the sum of `wc -c` of the canary files that are present in the P0 context and absent in the P1 context. It counts canary files only. With the 2 canary lines above it is 19 bytes (project canary only) or 37 bytes (both). It proves the mechanism; it is not the saving of a real user.
- The scratch delta does not include the user CLAUDE.md. That file loads in the scratch run too, and its size is the size of a personal file. The probe records only `user_claude_md_removed: true or false`.

Closed field list of 403-PROBE.md (C-m4). The file holds these fields and no other field with a number of bytes:

- `claude_version`; the date; the transcript path of each leg, written with `~`.
- Leg P0: `project_canary`, `user_claude_md`, `memory_canary` (each `present` or `absent`); `canary_project_bytes`, `canary_memory_bytes`.
- Leg P1: the same 3 presence fields; `tools` (the list of tool names); `mcp_clause` (`exercised` or `not exercised`).
- Leg P2: `memory_file_removed`, `user_claude_md_removed`, `bytes_removed_per_spawn`.
- Leg P3: `loaded` (true or false) and `warnings` (a list), or `skipped` with the citation.
- One verdict per leg.

The file holds no field for the owner value and no word that names its size. The 2 values stay separate in every file: the scratch delta is in 403-PROBE.md and in the ledger sentence; the owner value is in no file.

The owner value (M1). The saving for the owner is a second value. It is not a probe record.

- Who and when: the main session measures it at probe time, after leg P2.
- How: `wc -c` of the real user CLAUDE.md, plus `wc -c` of the real MEMORY.md of the project slug that the owner works in, only when `memory_file_removed` is `true`. The project CLAUDE.md of a room is a per-room value and is named beside the sum, not added.
- Where it goes: the main session shows it to the owner in the conversation, as the "real saving" that ruling O2 names. It is shown to the owner only.
- Where it does not go: no tracked file, no planning file, no room file, no test, no ledger row, no SUMMARY, no commit message.

Cut from r1: the leg that puts the key after a `# ---` line (401 scope; the chosen position is safe before and after F1, R-3), and the nested-spawn leg (it decided nothing in r1; see R-23 for the corrected rule).

Result: `403-PROBE.md` in this folder (planning record, no test reads it) and a copy in the rethinking-mindrianos room (project CLAUDE.md "Dev-Research Compositing"; the main session files it). The verdict that code reads goes into the tracked ledger row (3.2 item 4).

### 3.2 omitClaudeMd on 7 narrow agents (slice A2)

The 7 agents, with the insert position (PROVEN on origin/main at 88c8306e7 with `git show`; the same numbers as R-24). The rule: insert `omitClaudeMd: true` as the line directly after the last item of the last host-read list (`tools:`, or `allowed-tools:` where the file has one). On origin/main that is the line directly before the first comment line that follows the list.

| Agent file | Last list item at | New line number |
|---|---|---|
| agents/chain-step-reviewer.md | :8 (`tools`) | 9 |
| agents/meeting-perspective-extractor.md | :8 | 9 |
| agents/vault-section-reviewer.md | :8 | 9 |
| agents/research-lane-analyst.md | :14 (`allowed-tools`) | 15 |
| agents/analogy-query-fetcher.md | :10 | 11 |
| agents/competitor-watch-fetcher.md | :10 | 11 |
| agents/dominant-design-researcher.md | :21 (`allowed-tools`) | 22 |

F1 rewrites comment lines in place and keeps the line count of each file (CITED, 401-F1-PLAN-r2.md must-have 5: "the non-comment frontmatter lines, the body and the line count are byte-identical"). So the numbers hold after F1 (ASSUMED until the plan reads the files). F1 gives no agent the key `pending_tool_grants` (CITED, 401-F1-PLAN-r2.md leg G3: "no pending file is under agents/"), so the 2 agents with an `allowed-tools` mirror keep it. Plan A waits for F1 (OR-14).

Position check before the edit (C-m3). The first task of each plan that inserts the line (403-02, 403-04, 403-05) reads each of its agent files on its base and records, for each file: the top-level list keys before `connector:`, the line number of the last list item, and the next line. Expected: the list keys are `tools`, or `tools` and `allowed-tools`; the next line is a comment line at column 0. When one file differs, the executor stops with STATUS BLOCKED and reports the file and the 2 lines. It does not pick another position and it does not relax rule (b). After the edit, leg L1 rule (b) fails when the key is not directly after the last host-read list item, and leg L3 mutation 2 proves that the rule can fail.

Note: agents/research-lane-analyst.md:8 and agents/dominant-design-researcher.md:8 hold the word `omitClaudeMd` inside a comment line (PROVEN, `git show`). A comment is not a key. The checks below match only a top-level line `omitClaudeMd: true`.

Why these 7: each returns structured data from inputs in its dispatch prompt, is excluded from the connector spine, and reaches no Decision-Gate fork (R-1; each `connector.reason` says so). A CLAUDE.md of the user is not an input of the job. For the 3 fetchers, the file is one more source that can leak into a query (Part 8; likelihood ASSUMED).

Not in A2: grant-reviewer (R-21); investor, grading (A3a); persona-analyst (A3b); brain-query, research, opportunity-scanner, framework-runner (they write prose or files for the person; a language or style rule of the user is a legal input); larry-extended, reverse-salient-agent (non-goal).

Body check (F10). The check is done here; the plan makes 0 body edits. Reason 1: in a user room the project CLAUDE.md is the file of the user, not of this repo; no shipped agent can depend on the repo CLAUDE.md (ASSUMED from host behaviour: CLAUDE.md loads from the cwd tree). Reason 2: each of the 7 bodies holds its own contract sections (PROVEN, grep): chain-step-reviewer :59 Input Contract, :80 Return Contract; meeting-perspective-extractor :58, :81; research-lane-analyst :58, :111 (no-fetch, no-write, no-Brain); vault-section-reviewer :58, :85; analogy-query-fetcher :56, :67 (no-Brain), :87; competitor-watch-fetcher :54 (no-write, no-Brain), :76; dominant-design-researcher :68, :113, :122.

Files of A2:

1. tests/helpers/omit-claudemd-list.cjs (new): `module.exports = { OMIT_CLAUDE_MD: [<the 7 names>] }`. One list for both tests below (the `APPLIED_TOOLS` constant precedent, tests/test-391-agent-tools-naming.cjs:46). No new data schema. A3a and A3b add names here.
2. tests/test-403-omit-claudemd.cjs (new). A pure function `checkOmit(text, mustHave)` and 5 legs:
   - L1: for each listed agent: (a) the frontmatter holds exactly 1 top-level line `omitClaudeMd: true`; (b) that line is the line directly after the last item of the last host-read list (`tools:`, or `allowed-tools:` where present), so it is the first top-level line after that list; (c) no line between the opening `---` and that line matches `/^#.*---/`; (d) the line sits before `connector:`.
   - L2: for each agent not in the list, no top-level `omitClaudeMd` key (no silent spread). The agent set is read from disk.
   - L3 (mutation, on a string, no file write): take one listed agent text, insert `# --- x ---` above the key; `checkOmit` must fail. A second mutation moves the key 1 line down; `checkOmit` must fail (rule b).
   - L4: no em dash and no en dash in the 3 new tracked files: the test, the helper and tests/run-all-403.sh (P4). The test names the 2 characters by code point escapes only.
   - L5: the ledger row `omitclaudemd-agent-frontmatter` of data/capability-ledger.json holds the probe sentence of item 4: the evidence matches `/K5 probe .*scratch delta (\d+) bytes removed per spawn \(canary files only\)/`, and the captured number is 200 or less. The bound is the guard of M1: 2 canary lines are 37 bytes; the size of a real instruction file does not pass.
   - The test reads no file under .planning/ (rule T1, section 6).
3. tests/test-400-job-sentences.cjs, leg S7 (on origin/main :174-190; `BASE` at :127; the job-key regex `re` at :178; the count check `!== 4` at :185; the base read at :186; the byte compare at :187, all PROVEN with `git show`). F1 re-pins S7 under its rule 11(c) "a byte compare with an older copy of a changed file" and does not name S7 by file (CITED, 401-F1-PLAN-r2.md:350). So the form of S7 after F1 is not known today.
   - Record first (C-m2). The first step of the A2 plan reads leg S7 on its base and records one value `s7_form`:
     - `byte-compare`: the leg still compares the text of each agent file with a copy of an older commit (the copy can pass through a rewrite function first).
     - `no-byte-compare`: the leg holds no compare of an agent text with an older copy.
     - `other`: the leg is absent, is split, or has no line list that a pre-pass can filter.
   - Branch `byte-compare`: add one pre-pass before the job-key filter. When the agent name is in `OMIT_CLAUDE_MD`, remove the lines that equal `omitClaudeMd: true` (after `\r` strip) from the line list; a removed count other than 1 fails the leg with the agent name. The job-key count and the base compare then run on the text without that line. Keep the job-key regex and the count check `!== 4` unchanged. Do not change `BASE`; A2 uses the value that F1 left.
   - Branch `no-byte-compare`: A2 makes no S7 edit.
   - Branch `other`: STATUS BLOCKED. The plan does not weaken S7 (risk 4).
   - The executor applies only the branch of the recorded value.
   - This does not weaken S7: every other byte change still fails it. The position of the key is pinned by test-403 leg L1 rule (b) relative to the list, not by a line number, so the pin holds after F1 (m3).
4. data/capability-ledger.json, row `omitclaudemd-agent-frontmatter` (:511-518 on origin/main, PROVEN; the row has 8 keys and no `decision_ref`): `status` `dormant` becomes `adopting`, and `shipped` at the one version cut of the program (OR-51; enum: tests/test-265-capability-ledger-schema.cjs:41); `destination` becomes `tests/helpers/omit-claudemd-list.cjs`; `evidence` gains one sentence: "K5 probe <date>, Claude Code <version>: omitClaudeMd removed the project and user CLAUDE.md from a plugin subagent; memory file removed <true, false or not measurable>; scratch delta <n> bytes removed per spawn (canary files only)." `<n>` is `bytes_removed_per_spawn` of 3.1. The sentence states the mechanism and the scratch delta only. It holds no size of an owner file (M1, C-m4). This is the tracked home of the probe verdict (F06). No other test pins this row by its id (PROVEN: `git grep omitclaudemd-agent-frontmatter origin/main` finds only the ledger). The plan finds the row by its `capability` value, not by a line number.
5. tests/run-all-403.sh (new): runs test-403-omit-claudemd, test-400-job-sentences, test-391-agent-tools-naming, test-363-runner-contract, test-361-agent-contract, test-265-capability-ledger-schema, and the 5 common gates of 6. It uses the helpers `run` and `run_known` of tests/run-all-363.sh (PROVEN on origin/main, :43-84). 11 legs: 10 `run` legs and 1 `run_known` leg (the dist gate, rule T2).

Count pins: A2 adds no agent and no skill, and changes no description. So :164, :176, :306, :367 of test-400-job-sentences.cjs, tests/test-400-job-sentence-lib.cjs:279, tests/test-400-review-lists.cjs:265-266 and tests/test-400-description-budget.cjs:111-115 do not move (PROVEN by reading; UNVERIFIED by a run).

### 3.3 The saving, as two cases (F15, M1)

This section holds formulas, not sizes. r2 printed 2 sizes of owner files here; r3 removes them because this file is tracked (M1).

Symbols: U = bytes of the user CLAUDE.md. M = bytes of the MEMORY.md of the project slug of the session cwd. X = bytes of the project CLAUDE.md of the room (a per-room value). The doc names only the user, project and local CLAUDE.md as removed; it does not name MEMORY.md (R-2). Leg P2 decides the case.

| | Case 1: memory file removed | Case 2: memory file kept |
|---|---|---|
| Removed per spawn | U + M + X | U + X |
| file-meeting, 5 extractors (commands/file-meeting.md:407) | 5 times (U + M + X) | 5 times (U + X) |
| persona deep run, 16 to 28 runs (CITED, 400.2-OWNER-REVIEW.md:289; needs A3b) | 16 to 28 times (U + M + X) | 16 to 28 times (U + X) |

Tokens are about bytes / 4 (ASSUMED, 400.1-RESEARCH.md:7). M is usually much larger than U (ASSUMED), so case 1 is the large saving. In case 2 the main gain of Plan A is the independence of the reviewer, not bytes.

Two numbers exist, and they are never mixed (M1, C-m4):

| Number | What it is | Where it is written |
|---|---|---|
| `bytes_removed_per_spawn` (scratch delta) | canary bytes removed in the scratch run; proves the mechanism | 403-PROBE.md, the ledger sentence |
| the owner value | U, plus M only in case 1, measured from the real files at probe time | nowhere; the main session shows it to the owner only |

### 3.4 The 3 reviewers that write for the person (slices A3a, A3b; owner ruling O2)

Ruling O2 (LOCKED, 403-CONTEXT.md): investor and grading are isolated in slice A3a after the probe gives the real saving; persona-analyst in slice A3b after Phase 400.2.1.

- A3a: investor and grading. Gates: A2 done, and the main session showed the owner value of 3.1 to the owner. This is a notice, not a new decision; O2 is ruled. No 400.2.1 dependency (R-14). Insert directly after the last `tools:` item: agents/investor.md new line 12, agents/grading.md new line 11 (PROVEN on origin/main). When 401 slice 3 is in the base, it removed the entry at investor.md:10, and the new line is 11 (section 8 shared files). Add both names to the helper list.
- A3b: persona-analyst. Gates: A3a done and 400.2.1 done. Insert at new line 15 (PROVEN on origin/main: the last `tools:` item is at :14). The ruling re-opens resolution-6 by this 1 frontmatter line and by nothing else.
- Both slices: the same test, the same S7 pre-pass, no other file. Body check for A3: these 3 agents write prose for the person; a language or style rule in the CLAUDE.md of the user stops reaching them. The owner accepted that loss with O2; the design adds no body rule for it.

A3b stale pointer (m7, C-m1). Facts:

- tests/test-4002-review-lists.cjs:92 holds the pointer `agents/persona-analyst.md:58` in the list `REPORTED_PART8_COMMENTS` (PROVEN on origin/main).
- Line 58 of agents/persona-analyst.md starts with the text `- **EXTERNAL WEB (hat-scoped).**` (PROVEN on origin/main).
- The tracked review file 400.2-OWNER-REVIEW.md holds the same pointer in the line that starts `- names (reported-part8-comments):` (PROVEN at :383 on origin/main; the 400.2 phase folder is tracked there). Leg V1 of the test compares that line with the list of the test (CITED, test header :5-6).
- The test checks only that the pointed file exists (:290, PROVEN). So it stays green with a stale pointer.
- The new line 15 moves the target text from :58 to :59.

Handoff H1 (C-m1, FIXED). The 400.2 owner updates the pointer. A3b does not edit that test or that review file (non-goal).

1. After its insert, A3b finds the line number N of the text `- **EXTERNAL WEB (hat-scoped).**` in agents/persona-analyst.md. It anchors on the text, because 400.2.1 can move the line first.
2. A3b writes the handoff block into its SUMMARY: the 2 files, the old value `agents/persona-analyst.md:58` (or the value on its base), the new value `agents/persona-analyst.md:N`, and the rule "change both files in one commit".
3. A3b ends with STATUS PARTIAL. The main session gives the block to the 400.2 owner.
4. Completion check (a command, AC-A11): the pointer of the test and the pointer of the review file hold the same number, and that line of agents/persona-analyst.md starts with the quoted text.
5. Close rule: A3b closes only after the completion check passes. The A3b SUMMARY then records the commit id of the pointer update. A3b does not report DONE before that record exists.

When the target text or the pointer entry is absent on the base of A3b, the executor reports the case with STATUS BLOCKED. It does not guess a new target.

## 4. Start conditions

| | Plan A (Phase 403) |
|---|---|
| Slices | A1, A2, close-A, A3a, A3b |
| Plans | 403-01, 403-02, 403-03, 403-04, 403-05 |
| Starts | after F1 is in the base (OR-14) |
| Part 11 change | none (no surface added or removed) |
| Proof of the saving | mechanism by leg P2; the owner value by the main session (3.1) |

Base rule (P5; OR-45, OR-51). The builds run on branches. Nothing is pushed to main, merged to main or released without the owner. The program has one version cut, after Phases 401 to 405 and 400.5; the stages before it are internal. So the gate "F1 on main" means: the base that the main session names for the 403 branch holds the F1 work (quick 261127-f1a) on top of the merged boundary work (quick 261127-bnd). The main session gives the full sha as BASE in the executor prompt. The F1 check of section 6 runs on BASE. State on 2026-11-28 (PROVEN on origin/main at 88c8306e7): 17 of 17 agents hold a `# ---` line inside frontmatter, and tests/ holds no test-401 file. So F1 is not in origin/main, and every slice is BLOCKED.

## 5. Plan B, the review loop: deferred

Owner ruling O3 (LOCKED): the review loop is deferred out of Phase 403. Phase 403 plans, builds and merges no part of it: no module, no door script, no lens-worker agent, no caller change, no card.

The full material is in 403-PLAN-B-DEFERRED.md: the reviewer agent with its caller rule, the finding state table, the cards, the module, the door, the pin table, the slices and the gates G-B1 to G-B5. That file also holds the round 2 findings M2 and M3 as open inputs.

Entry condition for a later phase: a command exists that starts helpers and edits its target between rounds. No command does that today (R-19, R-20).

## 6. Acceptance criteria and tests

Rule T1: no test under tests/ reads a file under .planning/ (.gitignore:97 `.planning/*`). The probe record and this design are planning files; tests read tracked non-planning files only.

Rule T2, the baseline rule (P1). The first task of each build plan runs every leg of the runner list on its base and records each exit code before a file changes. After the work, each exit code equals its baseline or is better.

- The dist gate is red at the base (PROVEN, 0.3 row P1). It is the one known-red leg: `run_known` with the signature `dist bundle STALE`. A known-red leg is counted as KNOWN, never as PASSED. When the dist commit of Phase 401 lands, the leg prints PASSED and the wrapper is dropped.
- When another leg is red on the base, the executor stops after the baseline with STATUS BLOCKED and reports the leg and its output. A builder does not give its own plan a known-red leg. The main session decides.
- "Runner green" (AC-A8) means: exit 0, FAILED=0, and KNOWN is 0 or 1 (the dist leg only).

Rule T3, thin plans (C-m5): section 12.

Common gates for every slice: `node scripts/build-connector-registry.cjs --check`, `node scripts/build-orchestration-projection.cjs --check`, `node scripts/check-shape-declaration.cjs`, `node scripts/run-harness.cjs --check`, `node scripts/build-dist-bundles.cjs --check-stale` (m1: the script has no `--check`; `--check-stale` exits 1 when stale, PROVEN by reading :381, :421, :433-434 and by a run; dist/ holds no agents folder today, PROVEN by `ls`). The 5 scripts exist on origin/main (PROVEN, `git cat-file -e`).

| AC | Statement | Check |
|---|---|---|
| AC-A1 | 403-PROBE.md records legs V, P0, P1, P2, P3 with the version, the transcript paths (written with `~`), presence per item, and `wc -c` of the canary files only. It holds only the fields of the closed list of 3.1. It holds no text and no byte size of an owner file. | plan gate, read by the executor and the verifier (not a test) |
| AC-A2 | the ledger row holds status `adopting` and the probe sentence with the scratch delta; the number is 200 or less | `node tests/test-265-capability-ledger-schema.cjs`; test-403 leg L5 |
| AC-A3 | the 7 agents hold the key once, top-level, directly after the last host-read list item, before any `# ---` line and before `connector:`; no other agent holds it | tests/test-403-omit-claudemd.cjs L1, L2; mutations L3 |
| AC-A4 | S7 passes; `BASE` and the 4-line count are unchanged by A2 | `node tests/test-400-job-sentences.cjs` |
| AC-A5 | tools lists are unchanged | `node tests/test-391-agent-tools-naming.cjs`; `node tests/test-363-runner-contract.cjs` (K7, :365-373); `node tests/test-361-agent-contract.cjs` |
| AC-A6 | no count or description pin moved | `node tests/test-400-job-sentence-lib.cjs`; `node tests/test-400-review-lists.cjs`; `node tests/test-400-description-budget.cjs`: each exit code equals its baseline (rule T2). These 3 tests are not legs of the runner. |
| AC-A7 | no em dash and no en dash in new files | test-403 leg L4 (3 files) |
| AC-A8 | phase runner green (rule T2) | `bash tests/run-all-403.sh` |
| AC-A9 (A3a, A3b) | AC-A3 to AC-A8 hold with the longer list (9 names, then 10) | same commands |
| AC-A10 | the owner value is in no file | the verifier reads 403-PROBE.md, the ledger row and the SUMMARY; the main session confirms that it showed the value in the conversation only |
| AC-A11 (A3b) | the pointer handoff H1 is complete: the test and the review file hold the same pointer, and the pointed line starts with the quoted text | the completion check of 3.4 step 4; the commit id is in the A3b SUMMARY |
| AC-A12 | no changed tracked file, no SUMMARY and no probe record holds the user name, the host name, a home folder path, a long dash, or a byte size above 200 next to a name of an owner file | the privacy scan of each plan, run before each commit and before the SUMMARY is handed to the main session |

Ledger readers outside the runner (r3.1): tests/test-391-ledger-rows.cjs, tests/test-265-supersede-chain.cjs and tests/test-265-ledger-freshness.cjs read data/capability-ledger.json and pin other rows (PROVEN by reading on origin/main). The A2 plan runs them before and after the ledger edit; each exit code equals its baseline.

Gate checks:

- "F1 in the base" = on BASE, no line inside the frontmatter of an agent file matches `^# ---` (an `awk` one-liner in the plan), and leg S7 of tests/test-400-job-sentences.cjs prints `ok`.
- "400.2.1 done" = a VERIFICATION file with status passed exists in the 400.2.1 phase folder (today that folder holds only 400.2.1-SOURCE-QA-SWEEP.md, PROVEN by `ls` on 2026-11-28).
- "the owner value was shown" = the main session states it in the executor prompt of plan 403-04, with the date. The statement holds no number.

## 7. What does not change

`_dispatchFanOut` and `_applyFanIn` (lib/core/chain-executor.cjs:380, :437; stub cell dispatch at :392-394); the identity guard (:628-668); lib/core/review-contract.cjs; the names of the dispatched agents and the `subagent_type` literals (R-5); every hook; every MCP tool; every `tools:` list; every agent description; every agent body; the agent count (17); the skill count; dist/.

## 8. Slices in build order

| Slice | Plan | Work | Gate |
|---|---|---|---|
| A1 | 403-01-PLAN.md | K5 probe legs V, P0 to P3; 403-PROBE.md; room copy by the main session; the main session shows the owner value to the owner | F1 in the base |
| A2 | 403-02-PLAN.md | the helper list; the line in 7 agents; tests/test-403-omit-claudemd.cjs; the S7 pre-pass; the ledger row; tests/run-all-403.sh | A1: legs V and P1 pass, and leg P3 passes or is skipped with a citation (m5) |
| close-A | 403-03-PLAN.md | tests/run-all-403.sh green; the outside evidence of A2 (a live run of one shipped agent file in a scratch plugin: the copy of the base and the copy of the tip); SUMMARY with agent runs, tokens and findings (CLAUDE.md EGM rule), the saving case (1 or 2) and the scratch delta; not the owner value | A2 |
| A3a | 403-04-PLAN.md | investor, grading: the line, the list (9 names) | close-A done; the owner value was shown to the owner (O2) |
| A3b | 403-05-PLAN.md | persona-analyst: the line, the list (10 names); the pointer handoff H1 with its completion record (C-m1) | A3a done; 400.2.1 done (O2) |

Plan B has no slice in Phase 403 (section 5).

File table:

| File | Slice | Change |
|---|---|---|
| .planning/phases/403-isolated-lens-agents/403-PROBE.md | A1 | new (planning record) |
| agents/{7 names}.md | A2 | +1 line each |
| tests/helpers/omit-claudemd-list.cjs | A2, A3a, A3b | new; +2 names; +1 name |
| tests/test-403-omit-claudemd.cjs | A2 | new |
| tests/test-400-job-sentences.cjs | A2 | S7 pre-pass (or no edit, 3.2 item 3) |
| data/capability-ledger.json | A2 | 1 row: status, destination, evidence |
| tests/run-all-403.sh | A2 | new |
| agents/investor.md, agents/grading.md | A3a | +1 line each |
| agents/persona-analyst.md | A3b | +1 line |

Order against other work (P2 corrects the r3 table):

| Work | Order | Why |
|---|---|---|
| quick 261127-bnd (boundary fixes) | before F1, so before A1 | F1 takes the merged boundary work as its base (401-F1-PLAN-r2.md `depends_on`). The boundary plan shares no file with Plan A (PROVEN: its `files_modified` list holds no agent file, no ledger and no S7 test; it states "Do not edit: any frontmatter"). |
| 401 F1 (quick 261127-f1a) | before A1 | OR-14; F1 rewrites the comment lines of the 17 agents and re-pins S7 (R-3, R-4) |
| 401 slices 3, 5, 7 | after A3a by default; never at the same time as a 403 plan | shared files, see the next table |
| 402 slice 4 | after A2 by default; never at the same time as plan 403-02 | shared file data/capability-ledger.json |
| 400.2.1 | before A3b | ruling O2; resolution-6 |
| the 400.2 owner | after the A3b insert, before A3b closes | handoff H1 (C-m1) |
| 405 slice 12 | no edge to Plan A | contract v2 was a Plan B input only |
| 405 .mcpb payload | no effect from Plan A (no file added) | 405-DESIGN 3.7a |
| 404 | no edge | 404-DESIGN.md:29, :235 (R-18) |

Shared files with Phases 401 and 402 (all CITED from the designs; line numbers are those of the designs):

| File | Other work | What it does there | Effect on Plan A |
|---|---|---|---|
| agents/*.md (17) | 401 F1 | rewrites each `# --- x ---` comment line to `# == x ==`, same line count | F1 first. The insert position of Plan A is above the first comment line. |
| agents/analogy-query-fetcher.md, agents/competitor-watch-fetcher.md | 401 slice 3 (401-DESIGN.md:293) | 1 comment line each (:13, :14), below the insert position | other lines; no conflict by reading. After A2 those lines are 1 lower. |
| agents/investor.md, agents/grading.md | 401 slice 3 (401-DESIGN.md:294, :350) | removes the `tools:` entry at investor.md:10; edits 1 body comment at :34 in each | rule (b) is relative and holds. The investor insert line is 12 before that slice and 11 after it. |
| agents/dominant-design-researcher.md, agents/analogy-query-fetcher.md | 401 slice 7 (401-DESIGN.md:450) | trims the `description` line | another line; no conflict by reading |
| tests/test-400-job-sentences.cjs | 401 F1; 401 slice 3 and 7 (each agent edit fails the S7 byte compare, so each re-pins S7); 401 slice 5 (401-DESIGN.md:400: count pins :78-89, :145-151, :59-60) | S7 and the count pins | A2 records `s7_form` on its base. A later re-pin by 401 must keep the pre-pass of A2. |
| tests/test-391-agent-tools-naming.cjs | 401 slice 3 (401-DESIGN.md:350) | `APPLIED_TOOLS` rows | Plan A runs this test and does not edit it |
| data/capability-ledger.json | 402 slice 4 (402-DESIGN.md:194, :497) | 1 new entry and 1 corrected entry (:225-232) | other rows. Plan A finds its row by the `capability` value. |

Default order and its reason: Plan A can start right after F1; 401 slices 3, 5 and 7 and 402 slice 4 are in the later stage E of 401-405-E2E-PLAN-v2.md. So Plan A takes the shared files first. The work that merges second rebases over the first. When the main session reverses the order, the plans still hold: each rule is relative, and the first task of each plan records the state of its base.

### 8.1 Notes for the main session

Text fixes (no owner ruling needed):
- E2E plan: Plan A can run right after F1 and does not need the stage of the 405 foundation; stage I "403 Plan B or the no-agent path" is now only "the no-agent path" (404 r1); U7 "both edit the same agent files" is not true (R-14); hard gate 5 "403 Plan B full" moves to the later phase that takes up the loop.
- E2E plan v2, lane table: lanes L7 (401 slices 3, 5, 7), L8 (402 slice 4) and L9 (403) are marked "may run beside" each other, and they share the files of the table above. The lane rule "two lanes never edit the same file at the same time" needs the order of this section.
- ROADMAP.md:4469: the clauses "one lens-worker with modes" and "a generic review loop" are dropped or deferred (1.1 rows 5 and 6).
- 403-CONTEXT.md sections 2, 3 and 5 still name Plan B slices, a `framework-step` contract for 404 and "1 agent, 1 skill, 1 lib module and 1 door script". The owner rulings at the end of that file override those lines. This design does not change those lines.

Notes for other planners:
- 401 slices 3 and 7: leg S7 holds the pre-pass of A2 after plan 403-02. A re-pin keeps it.
- 402 slice 4: 402-DESIGN.md:194 gives its new ledger entry the status `active`. The enum of tests/test-265-capability-ledger-schema.cjs:41 is dormant, adopting, shipped, superseded, no-op (PROVEN on origin/main). The schema test is a leg of tests/run-all-403.sh, so a row with `active` makes the 403 runner red.
- The one version cut (OR-51): the ledger row status `adopting` becomes `shipped` at the cut. No 403 plan makes that edit. The cut checklist needs the item.

## 9. Risks

1. Leg P1 fails. Then A2, A3a and A3b stop and the phase returns to the owner.
2. MEMORY.md still loads (case 2). Then the byte saving is small (3.3) and the reviewers still read the memory index of the user; independence is partial. No plugin-side control is known (ASSUMED). The main session says so when it shows the owner value.
3. Unknown top-level keys after F1 make the host warn or drop an agent. Leg P3 tests it before A2.
4. The S7 form after F1 is `other` (3.2 item 3). Then the plan task reports BLOCKED; it does not weaken S7.
5. A user rule that an agent did follow by accident (for example a language rule) stops reaching the 7 agents. Their output is JSON for the main thread, which still holds the rule. For the 3 agents of A3 the loss reaches prose; the owner accepted it (O2).
6. The ROADMAP title still names the loop and the merge. The goal-coverage table records the reason; the main session fixes the ROADMAP text (8.1).
7. F1 puts a line between the last list item and the first comment line, or gives an agent another list key. Then the position check of 3.2 stops the plan with BLOCKED. It does not relax rule (b) without a design note.
8. Privacy of older files (P6). On 2026-11-28 the sizes of owner files, the home folder paths and the user name were removed from 6 tracked files of this folder: 403-RESEARCH.md, 403-DESIGN-r2.md, 403-GOLDFISH-R1-zoom-out.md, 403-GOLDFISH-R2-implementation-readiness.md, 403-GOLDFISH-REPORT-R1.md and 403-CONTEXT.md (18 lines). 403-DESIGN-r1.md held no such size (PROVEN, grep). The old text is still in the commits that hold these files. Those commits are not on the remote-tracking branch origin/work/405-desktop (PROVEN with `git merge-base --is-ancestor` against the local ref; no fetch was run). A push publishes the old text. The main session decides about the history before a push.
9. The probe needs the real `~/.claude` folder for the login of the CLI, so it cannot run with a temp home. The control is narrow: 1 new slug folder, no change to an existing file, a temp MINDRIAN_HOME, hooks off.
10. The outside evidence of close-A, A3a and A3b runs a shipped agent file in a scratch plugin, not inside the full plugin. It proves how the host reads the frontmatter of that file. It does not prove a dispatch from a real command in a real room; that proof is the real-room run of the one version cut.
11. The pointer handoff H1 waits on another owner. Until it is complete, A3b is PARTIAL and Phase 403 is not closed.

## 10. Owner items (all closed; rulings LOCKED in 403-CONTEXT.md, card of 2026-11-27 night)

O1. Fold the existing helpers into one lens worker, or keep them as siblings?
- RULING: no merge of the existing helper agents into one lens worker; the siblings stay.
- Effect: non-goal 1; goal-coverage row 5. No agent is merged, renamed or removed.

O2. Also blind the 3 reviewers that write for the person (investor, grading, persona-analyst)?
- RULING: investor and grading are isolated in slice A3a after the probe gives the real saving; persona-analyst in slice A3b after Phase 400.2.1.
- Effect: 3.4; slices A3a and A3b are in the phase, not optional. The "real saving" is the owner value of 3.1, shown to the owner only.

O3. Build the review loop in this phase, or defer it?
- RULING: the review loop (Plan B) is deferred out of Phase 403 until a command exists that starts helpers and edits its target between rounds. Phase 403 is Plan A.
- Effect: section 5; 403-PLAN-B-DEFERRED.md; goal-coverage row 6; round 1 finding F04 is closed.

Program rulings that bind the plans (405-CONTEXT.md): OR-45 (the main session drives the build; branches only; no push, no merge to main, no release without the owner), OR-46 (every Codex finding is accepted and fixed), OR-47 (the 4 points before the first edit; outside evidence), OR-51 (one version cut; the stages are internal).

No open owner item.

## 11. Checks a reader of r3.1 can run

r3 was the result of the resolve step of round 2. r3.1 applies the Codex review and the plan step. No further Goldfish round is required for Plan A by E2E hard gate 5 (it names only Plan B for a full round).

1. M1: search this file for a byte size of an owner file. Expected: none. Compare 3.1, 3.2 item 4, 3.3 and AC-A2: one definition of `bytes_removed_per_spawn`.
2. m1: `git show origin/main:scripts/build-dist-bundles.cjs | grep -n -- '--check'` shows only `--check-stale`.
3. m3, C-m3: for each of the 10 agents, `git show origin/main:agents/<name>.md` shows a comment line directly after the last list item (the insert target).
4. m6: `git show origin/main:data/capability-ledger.json | sed -n '510,519p'` shows the row keys at :511-518.
5. m7, C-m1: `git show origin/main:tests/test-4002-review-lists.cjs | sed -n '92p;290p'` and `git show origin/main:agents/persona-analyst.md | sed -n '58p'`.
6. C-m2: `git show origin/main:tests/test-400-job-sentences.cjs | sed -n '174,190p'` shows the byte compare of today; `grep -n "job-sentences\|byte compare" 401-F1-PLAN-r2.md` shows that F1 names the rule and not the file.
7. P1: `git show origin/main:dist/BUNDLE-VERSION.json` and `git show origin/main:package.json | grep '"version"'` show 2 different versions.
8. P2: `grep -n "investor.md:10\|analogy-query-fetcher.md:13\|test-400-job-sentences" 401-DESIGN.md` and `grep -n "capability-ledger" 402-DESIGN.md`.
9. Plan B: this file names no Plan B slice, file or test outside section 5 and the pointers to 403-PLAN-B-DEFERRED.md.
10. Privacy: a search of this folder for the user name, the host name and the path prefix of a home folder finds nothing.

## 12. Plan rules (C-m5, OR-47)

1. Thin plans. A plan holds the steps, the file list and the conditional branches of this design, and nothing else. It makes no design decision. When a fact of the base differs from the design, the executor reports the gap with STATUS BLOCKED. It does not fill the gap.
2. Closed file list. A plan changes only the files of its `files_modified` list and its own SUMMARY.
3. Named branches. Each conditional branch of this design is named in the plan with its stop: `s7_form` (3 values), leg P3 (run or skipped with a citation), `memory_file_removed` (3 values), the position check (pass or BLOCKED), the base state of the shared files.
4. A red test first. A2, A3a and A3b change the list or the test first, record the red legs by name, and only then change an agent file. A1 runs the control leg P0 before leg P1.
5. OR-47. Before its first edit, the executor writes 4 points into the SUMMARY of the plan: what a top professional would do here that the task does not ask for; the rawest material it starts from; the methods and tools; the outside evidence. A point that would enlarge the task is reported and is not built.
6. Outside evidence. Each plan names evidence that the builder does not produce or fill in: the host transcripts read by a second reader (A1), a live run of a shipped agent file, the copy of the base and the copy of the tip (close-A, A3a, A3b), the completion check of the handoff by the main session (A3b).
7. Limits of every plan: a temp MINDRIAN_HOME for every command; explicit paths; no `git add -A`; no stash; no push; no `--no-verify`; no em dash and no en dash; no personal name; no user name, host name or home folder path in a tracked file.
