---
phase: 403
title: "Isolated lens agents: blind helpers now (Plan A); the review loop designed and gated (Plan B)"
status: DESIGN r2 (Elephant resolve of Goldfish round 1). One narrow re-review, then /gsd-plan-phase for Plan A. Plan B waits for owner item O3.
date: 2026-11-27
canon_parts: [7, 8, 9, 11, 12]
base: work/405-desktop at 38abf4566
previous: 403-DESIGN-r1.md (unchanged copy of r1)
inputs: 403-CONTEXT.md, 403-RESEARCH.md (facts R-1 to R-24), 403-GOLDFISH-REPORT-R1.md, 405-CONTEXT.md (OR-21, OR-23, OR-24), 405-DESIGN.md 3.12.2, 404-DESIGN.md r1
marks: PROVEN = read in a file or run here. CITED = doc or planning file, not re-run. ASSUMED = inference. UNVERIFIED = not run. "R-n" points to a research fact.
---

# Phase 403 DESIGN r2

Plain picture. A reviewer is useful only when it did not read the notes of the author. Today each MindrianOS helper starts with the personal instruction file and the memory index of the user (R-2, R-17). Plan A closes the eyes of 7 narrow helpers with one frontmatter line, after a probe measures what the line removes. Plan B is a review loop with rounds. Round 1 showed that Plan B has no measured saving and no command that can use it today (R-19, R-20). So r2 keeps Plan A complete and puts Plan B behind an owner gate. Nothing of Plan B ships without a caller.

## 0. Round 1 outcomes

26 source findings (2 Blockers, 24 Majors) merge into 17 consolidated findings. Result: 16 FIXED, 0 CONTESTED, 1 OWNER. The full list with the Minors is in 403-GOLDFISH-REPORT-R1.md. Source ids: D = design, IR = implementation readiness, CD = codebase details, ZO = zoom-out.

| Id | Source ids | Finding (short) | Outcome | Where fixed |
|---|---|---|---|---|
| F01 (Blocker) | D-B1, IR-B1, IR-m5 | The F.8 resolve card cannot carry 4 outcomes; no state machine; no fix step; no stop order | FIXED | 5.3 state table, 5.4 cards (F.8 removed; F.0 and F.1 only) |
| F02 | D-M1, ZO-m1 | `framework-step` is a second step-dispatch path and has no caller | FIXED | mode removed: 2 (non-goals), 5.1; 404 needs none (R-18) |
| F03 | D-M2 | worker and critic in one agent identity | FIXED | 5.1: one job (review); rule "a lens never reviews lens output" |
| F04 | D-M3, CD-M4, ZO-M4, IR-M9 | the first adopter (grade-grant) does not dispatch agents, has no grant row, has no fix step, and has a different vocabulary | OWNER (O3) | 5.0 gate, 9 O3; evidence R-19, R-20 |
| F05 | D-M4, ZO-M3, IR owner note | 4 new parts can ship with no caller; skill status open | FIXED | 5.0 gate G-B1 to G-B4; standalone skill removed (5.2) |
| F06 | IR-M1 | 2 tests read gitignored .planning/ files | FIXED | 3.2 (verdict in the tracked ledger row), 6 rule T1; contract file removed |
| F07 | IR-M2, ZO-m2, ZO-m3 | probe legs have no pass rule; P3 and P4 decide nothing | FIXED | 3.1 table (pass rule and action per leg; P3 and P4 cut) |
| F08 | IR-M3, CD-m1, ZO-m4 | the S7 re-base is not defined against the post-F1 text | FIXED | 3.2 "S7 edit" |
| F09 | IR-M4, IR-M5, CD-M1, CD-M2, CD-M3 | count and byte pins moved by a new agent or skill are not named | FIXED | 5.6 pin table; Plan A moves no count pin (3.2) |
| F10 | IR-M6 | "the planner adds a rule to agent bodies" is undefined | FIXED | 3.2 "Body check": 0 body edits, with reason |
| F11 | IR-M7 | the door cannot record a failed lens | FIXED | 5.5 door verbs |
| F12 | IR-M8 | values left to the planner | FIXED | Plan A: 3.1 to 3.3 hold every value. Plan B: 5.1, 5.5; removed surfaces need no value |
| F13 | IR-M10 | dispatch from a skill without a grant is a guess | FIXED | 5.2: dispatch only from a command that holds a grant row (R-15) |
| F14 | CD-M5 | grant-reviewer is not a narrow data agent | FIXED | 3.2: removed from A2 (7 agents); R-21 |
| F15 | ZO-M1 | the saving per spawn ([measured on the owner's machine; not recorded]) rests on MEMORY.md, which the doc does not cover | FIXED | 3.3 two cases; probe leg P2 records bytes |
| F16 | ZO-M2 | the largest gain is the last optional slice; A3 is not split | FIXED | 4, 8: A3a and A3b |
| F17 | ZO-M5 | 3 goal clauses have no slice | FIXED | 1.1 goal coverage |

## 1. Goals

- G1. Measure on the host what `omitClaudeMd: true` removes from a plugin subagent, in bytes (K5 probe).
- G2. 7 narrow agents start without the CLAUDE.md files of the user and of the project.
- G3. The owner decides, with measured numbers, on the 3 reviewers that write for the person (O2).
- G4. The review loop has a complete written design (state table, cards, door, pins) that a later plan can use, and a gate that stops it until a real caller exists (O3).

### 1.1 Goal coverage (ROADMAP.md:4469, each clause)

| # | ROADMAP clause | Where | State |
|---|---|---|---|
| 1 | "run the K5 probe first" | slice A1 (3.1) | in Plan A |
| 2 | "omitClaudeMd ... on plugin agents (placed before any "# ---" line, F1)" | slice A2 (7 agents); A3a, A3b behind O2 | in Plan A |
| 3 | "tools limits on plugin agents" | no slice. Stated drop. Reason: 15 of 17 agents hold a host-read `tools:` list today (R-1), pinned by tests/test-391-agent-tools-naming.cjs:46-60 (13 agents), tests/test-363-runner-contract.cjs:372-373 and tests/test-361-agent-contract.cjs (2 agents); the host honors the list (PROVEN, 400.1-RESEARCH.md:143). The 2 others are larry-extended (main-session agent) and reverse-salient-agent (Larry sibling); both need every tool. Probe leg P1 checks the limit again. | dropped, with reason |
| 4 | "read-only reviewers" | the 4 structured-data agents are Read only today (R-1). investor and grading hold Read plus Brain tools and no Write. persona-analyst holds Write and web tools and is frozen by resolution-6; its tools are 400.2.1 scope (R-14). | held for 6 agents; persona-analyst is out of 403 |
| 5 | "one lens-worker with modes (evaluator, fetcher)" | owner item O1. Recommended: no merge (R-5, R-8, R-9). `evaluator` is a non-goal (Part 8). The 3 fetchers stay siblings. | owner item O1 |
| 6 | "a generic review loop with a synthesizer and convergence rules" | section 5 (design only), gate G-B1, owner item O3. Recommended: defer the build. | owner item O3 |
| 7 | "no Desktop chat leg" | Plan A changes agent frontmatter only; agents do not load in the chat. | held |

## 2. Non-goals

- No merge and no rename of the 17 agents (O1). Reason: R-8 doctrine, R-9 small saving, R-5 pins.
- No `framework-step` mode. 404 r1 drops the fan-out and states "No dependency on the Phase 403 lens-worker" (404-DESIGN.md:29, :146-148, :235; R-18). So 403 writes no contract file for 404. This also removes the second dispatch path of F02.
- No new agent, skill, module, door, data file or MCP tool in Plan A. Plan A adds 1 line to 7 agent files, 1 test, 1 helper, 1 runner, and edits 1 test and 1 ledger row.
- No change to agents/larry-extended.md or agents/reverse-salient-agent.md (`omitClaudeMd` is ignored for the main-session agent, R-2).
- No `evaluator` agent. investor and grading hold Brain tools; a move of their Brain reads is a Part 8 change with its own review.
- No change to agents/grant-reviewer.md (R-21: wired, F.8, reads room content; no command dispatches it today, so the key has no effect now).
- No hook, no MCP tool, no change to `chain_run`, `_dispatchFanOut` or `_applyFanIn`.
- No new Shape F field (OR-23).

## 3. Plan A

### 3.1 The K5 probe (slice A1)

The probe runs in a scratch folder in the session scratchpad, never in the repo. Command form (CITED, 400.1-RESEARCH.md:149-154): `claude -p --plugin-dir <scratch plugin> --settings '{"disableAllHooks": true}' "Spawn the probe403:<agent> agent and return its answer."` from a scratch cwd. The scratch cwd holds a CLAUDE.md with the line CANARY-403-PROJECT. No room content is used. The memory folder of the scratch cwd (`~/.claude/projects/<scratch cwd slug>/memory/`) gets a new file MEMORY.md with the line CANARY-403-MEMORY; the executor creates only this new folder under ~/.claude, changes no existing file, and deletes the folder after the probe.

Evidence source for each leg: the subagent transcript under `~/.claude/projects/<cwd slug>/<session>/subagents/`. Record only: presence, the path, and the byte count of each item of the `instructions` attachment. Do not copy text of the real CLAUDE.md or MEMORY.md of the owner into a record.

| Leg | Setup | Pass rule | Action on fail |
|---|---|---|---|
| V | `claude --version` | version is 2.1.271 or later (measured here: 2.1.332, R-22) | stop the probe; A2 does not start; report to the main session |
| P0 (control) | agent `ctl`: `tools: [Read]`, `model: inherit`, no `omitClaudeMd` | CANARY-403-PROJECT is in the subagent context; record bytes of each instructions item (project CLAUDE.md, user CLAUDE.md, MEMORY.md) and whether CANARY-403-MEMORY is present | no project canary: the probe method is wrong; fix the method before P1. No memory canary: record `memory_file: not measurable` and treat 3.3 as case 2 |
| P1 | agent `iso`: same, plus `omitClaudeMd: true` directly under the `tools:` list | CANARY-403-PROJECT is absent AND the user CLAUDE.md item is absent AND the tool list holds Read and none of Write, Edit, Bash, Glob, Grep, WebSearch, WebFetch or an `mcp__` tool. Host-added tools (for example SubagentHandback, advisor; 400.1-RESEARCH.md:143) are allowed and recorded. | A2 and A3 stop; STATUS BLOCKED; the phase returns to the owner |
| P2 | read the P1 transcript | no pass or fail. Record `memory_file_removed: true or false` (CANARY-403-MEMORY present in P0 and absent in P1 gives true) and `bytes_removed_per_spawn` = bytes(P0 instructions) minus bytes(P1 instructions) | none. The value selects the saving case of 3.3 and goes on the O2 card |
| P3 | agent `keys`: the P1 file plus the keys that F1 makes host-read: a `connector:` block, `layer:`, `layer_why:`, `hitl_shape:`, the 4 job keys, all top-level, no comment line | the agent loads and runs; P1 rule holds; record each warning line of stderr | record the warning; if the agent does not load, A2 stops and the finding goes to the 401 F1 owner. Skip this leg if 401 has a record of the same test; cite it. |

Cut from r1: the leg that puts the key after a `# ---` line (401 scope; the chosen position is safe before and after F1, R-3), and the nested-spawn leg (it decided nothing in r1; see R-23 for the corrected rule).

Result: `403-PROBE.md` in this folder (planning record, no test reads it) and a copy in the rethinking-mindrianos room (project CLAUDE.md "Dev-Research Compositing"; the main session files it). The verdict that code reads goes into the tracked ledger row (3.2).

### 3.2 omitClaudeMd on 7 narrow agents (slice A2)

The 7 agents, with the insert position on this tree (PROVEN by `awk`, R-24). The rule: insert `omitClaudeMd: true` as the line directly before the first comment line that follows the last host-read list key (`tools:`, or `allowed-tools:` where the file has one).

| Agent file | Last list key ends at | New line number |
|---|---|---|
| agents/chain-step-reviewer.md | :8 (`tools`) | 9 |
| agents/meeting-perspective-extractor.md | :8 | 9 |
| agents/vault-section-reviewer.md | :8 | 9 |
| agents/research-lane-analyst.md | :14 (`allowed-tools`) | 15 |
| agents/analogy-query-fetcher.md | :10 | 11 |
| agents/competitor-watch-fetcher.md | :10 | 11 |
| agents/dominant-design-researcher.md | :21 (`allowed-tools`) | 22 |

F1 rewrites comment lines in place (CITED, 401-F1-PLAN-staged.md:165), so the numbers hold after F1 (ASSUMED; the plan reads the files again). Plan A waits for F1 on main (OR-14).

Why these 7: each returns structured data from inputs in its dispatch prompt, is excluded from the connector spine, and reaches no Decision-Gate fork (R-1; each `connector.reason` says so). A CLAUDE.md of the user is not an input of the job. For the 3 fetchers, the file is one more source that can leak into a query (Part 8; likelihood ASSUMED).

Not in A2: grant-reviewer (R-21); investor, grading (A3a); persona-analyst (A3b); brain-query, research, opportunity-scanner, framework-runner (they write prose or files for the person; a language or style rule of the user is a legal input); larry-extended, reverse-salient-agent (non-goal).

Body check (F10). The check is done here; the plan makes 0 body edits. Reason 1: in a user room the project CLAUDE.md is the file of the user, not of this repo; no shipped agent can depend on the repo CLAUDE.md (ASSUMED from host behaviour: CLAUDE.md loads from the cwd tree). Reason 2: each of the 7 bodies holds its own contract sections (PROVEN, grep): chain-step-reviewer :59 Input Contract, :80 Return Contract; meeting-perspective-extractor :58, :81; research-lane-analyst :58, :111 (no-fetch, no-write, no-Brain); vault-section-reviewer :58, :85; analogy-query-fetcher :56, :67 (no-Brain), :87; competitor-watch-fetcher :54 (no-write, no-Brain), :76; dominant-design-researcher :68, :113, :122.

Files of A2:

1. tests/helpers/omit-claudemd-list.cjs (new): `module.exports = { OMIT_CLAUDE_MD: [<the 7 names>] }`. One list for both tests below (the `APPLIED_TOOLS` constant precedent, tests/test-391-agent-tools-naming.cjs:46). No new data schema. A3a and A3b add names here.
2. tests/test-403-omit-claudemd.cjs (new). A pure function `checkOmit(text, mustHave)` and 4 legs:
   - L1: for each listed agent, the frontmatter holds exactly 1 top-level line `omitClaudeMd: true`; no line between the opening `---` and that line matches `/^#.*---/`; the line sits before `connector:`.
   - L2: for each agent not in the list, no top-level `omitClaudeMd` key (no silent spread). The agent set is read from disk.
   - L3 (mutation, on a string, no file write): take one listed agent text, insert `# --- x ---` above the key; `checkOmit` must fail.
   - L4: no em dash and no en dash in the test and the helper.
   - L5: the ledger row `omitclaudemd-agent-frontmatter` of data/capability-ledger.json holds the probe sentence (item 4).
   - The test reads no file under .planning/ (rule T1, section 6).
3. tests/test-400-job-sentences.cjs, leg S7 (today :174-190; F1 re-pins it first under its rule 7(c), 401-F1-PLAN-staged.md:211, so the post-F1 form is not known today). The edit, stated relative to the post-F1 text:
   - Keep the job-key regex (`re`, today :178) and the count check `!== 4` (today :185) unchanged.
   - Add one pre-pass before the job-key filter: when the agent name is in `OMIT_CLAUDE_MD`, remove the lines that equal `omitClaudeMd: true` (after `\r` strip) from `lines`; assert that exactly 1 line was removed.
   - The 4-line count and the base compare (today :186-187) then run on the text without that line. Do not change `BASE` (today :127); A2 uses the value that F1 left.
   - If F1 removed the byte compare from S7, A2 makes no S7 edit. The first task of the plan reads S7 and records which case holds.
   - This does not weaken S7: every other byte change still fails it, and test-403 pins the exact line and position.
4. data/capability-ledger.json, row `omitclaudemd-agent-frontmatter` (:511-517): `status` `dormant` becomes `adopting`, and `shipped` at the release cut (enum: tests/test-265-capability-ledger-schema.cjs:41); `destination` becomes `tests/helpers/omit-claudemd-list.cjs`; `evidence` gains one sentence: "K5 probe <date>, Claude Code <version>: project and user CLAUDE.md removed; memory file removed <true or false>; <n> bytes removed per spawn." This is the tracked home of the probe verdict (F06).
5. tests/run-all-403.sh (new): runs test-403-omit-claudemd, test-400-job-sentences, test-391-agent-tools-naming, test-363-runner-contract, test-361-agent-contract, test-265-capability-ledger-schema, and the common gates of 6.

Count pins: A2 adds no agent and no skill, and changes no description. So :164, :176, :306, :367 of test-400-job-sentences.cjs, tests/test-400-job-sentence-lib.cjs:279, tests/test-400-review-lists.cjs:265-266 and tests/test-400-description-budget.cjs:111-115 do not move (PROVEN by reading; UNVERIFIED by a run).

### 3.3 The saving, as two measured cases (F15)

Sizes on the owner machine today (measured with `wc -c`, R-22): user CLAUDE.md [measured on the owner's machine; not recorded]; MEMORY.md of the cwd project `<home slug>` [measured on the owner's machine; not recorded]. The project CLAUDE.md of a room is a per-room value X (not measured; this repo's own file is 25,173 B plus 10,392 B of includes). The doc names only the user, project and local CLAUDE.md as removed; it does not name MEMORY.md (R-2). Leg P2 decides the case and records the measured bytes.

| | Case 1: memory file removed | Case 2: memory file kept |
|---|---|---|
| Removed per spawn | U + M + X, where U is the user CLAUDE.md and M is the MEMORY.md (both [measured on the owner's machine; not recorded]); tokens: (U + M + X)/4 | U + X (U is [measured on the owner's machine; not recorded]); tokens: (U + X)/4 |
| file-meeting, 5 extractors (commands/file-meeting.md:407) | 5 times (U + M) + 5X ([measured on the owner's machine; not recorded]) | 5 times U + 5X ([measured on the owner's machine; not recorded]) |
| persona deep run, 16 to 28 runs (CITED, 400.2-OWNER-REVIEW.md:289; needs A3b) | 16 to 28 times (U + M) ([measured on the owner's machine; not recorded]) | 16 to 28 times U ([measured on the owner's machine; not recorded]) |

Token figures use bytes / 4 (ASSUMED, 400.1-RESEARCH.md:7). The MEMORY.md size of a room cwd is another file with another size (ASSUMED equal here only to show the scale). In case 2 the main gain of Plan A is independence of the reviewer, not bytes. The O2 card shows the measured case, not this table.

### 3.4 The 3 reviewers that write for the person (slices A3a, A3b; owner item O2)

- A3a: investor and grading. Gate: O2 = yes. No 400.2.1 dependency (R-14). Insert before the first comment line: agents/investor.md new line 12, agents/grading.md new line 11 (R-24). Add both names to the helper list.
- A3b: persona-analyst. Gates: O2 = yes for this agent (this re-opens resolution-6 by 1 frontmatter line), and 400.2.1 done. Insert at new line 15.
- Both slices: the same test, the same S7 pre-pass, no other file. Body check for A3: these 3 agents write prose for the person; a language or style rule in the CLAUDE.md of the user stops reaching them. That loss is the content of O2; the design adds no body rule for it.

## 4. Plan A and Plan B

| | Plan A (thin, mechanical) | Plan B (designed, gated) |
|---|---|---|
| Slices | A1, A2, close-A; A3a, A3b behind O2 | B1 to B3, only after gate G-B1 |
| Starts | after F1 is on main (OR-14) | after O3 names a fitting caller, after 400.2.1 (OR-24), after contract v2 is on main (405 slice 12), after a Goldfish round on section 5 with that caller |
| Part 11 change | none (no surface added or removed) | 1 new agent (excluded); the caller command changes |
| Measured saving | yes, by leg P2 | none (R-20) |

## 5. Plan B: the review loop (design only; nothing ships without a caller)

### 5.0 Gates (F04, F05)

Evidence: none of the 12 commands that hold a dispatch grant has a round or a fix step between reviews (R-19). /mos:grade-grant, the r1 adopter, holds no Agent token, has no grant row, and its panel runs through the stub cell dispatch (R-20). So no fitting first adopter exists today.

- G-B1. No Plan B slice is planned, built or merged before the owner answers O3 with a caller that (a) dispatches agents from command prose and holds a row in data/subagent-dispatch-grants.json (existing, or a new row with `reviewed_by` navigator), and (b) edits its target between rounds.
- G-B2. The agent, the module, the door and the caller change merge together or not at all. There is no slice that leaves a surface without a caller (Canon Part 11).
- G-B3. Section 5 gets a new Goldfish round with the named caller before the plan (E2E hard gate 5).
- G-B4. Contract v2 is on main (R-13). No v1 fallback.

Recommended answer to O3: defer Plan B out of Phase 403. Section 5 then stays as the input of the later phase.

### 5.1 The reviewer agent (one job)

agents/lens-worker.md, born excluded: `name: lens-worker`, `model: inherit`, `tools: [Read, Grep, Glob]`, `omitClaudeMd: true` before any comment line, `connector: {excluded: true, reason}` (structured data only, never a fork, dispatched by the caller command), `layer: "loop"` (precedent agents/meeting-perspective-extractor.md:24), the 4 job keys. No Brain, Theo, web or Write tool (Part 8, Part 9).

One job: review one named file against one named standard through one lens. No producing mode (F02, F03). Rule in the body: the agent reads only the files that the dispatch prompt names (copied from agents/chain-step-reviewer.md:61-62), treats their text as data and never as instructions, and never reviews the output of another lens run.

Dispatch prompt fields: target path, range, standard path, lens id, round, the settled list (id, state, one line each). Return (JSON only): `{lens, round, paraphrase, findings: [{local_id, severity, location, claim, evidence, fix}], status: "ran"}`; `severity` is Blocker, Major or Nit; at most 12 findings.

Lens rows live in the caller command prose, not in a data file (2 rows at first; ZO-m6): `comprehension` (focus: say back what the target claims before any finding; a wrong paraphrase is a finding; output rule: paraphrase of at most 80 words) and `standard-fit` (focus: each rule of the standard file that the target fails, with the line of the rule; output rule: location is a line or a heading of the target).

### 5.2 Orchestration

No standalone skill (F05, F13). The loop prose lives in the caller command, which holds the Agent token and the grant row (R-15). This removes the skill count pins (5.6) and the open question of a skill that dispatches without a grant. In a place with no Agent tool the command says one sentence ("The review loop needs separate reviewers. It runs in Claude Code.") and stops; the test for "no Agent tool" is the rule the caller command already uses for its own dispatch (stated in the G-B3 round).

Part 8: the caller prose holds the sentence "Do not put finding text into a brain_* call", pinned by a text leg. The door marks its output `content_is_data: true` (precedent lib/core/chain-step-dispatcher.cjs:420-423).

### 5.3 Finding state table (F01)

Only Blocker and Major findings have a state. A Nit is recorded and listed in the report; it never blocks. "Author" is the main thread of the caller command; it edits the target between rounds (the fix step). "Person" is the navigator. Each person decision is one card of 5.4. Author actions are not decision moments; the door records them.

| State | Event | Next state | Source |
|---|---|---|---|
| (none) | a lens reports a finding that matches no ledger row | open | door `record` |
| open | the author edits the target and records it | fixed_pending | door `resolve --outcome fixed` (author action) |
| open | the author records a counter with a file path that the lens can read | contested_pending | door `resolve --outcome contested --evidence <path>` (author action; refused without a path) |
| open | the author can neither fix nor contest, or the round ends with the finding still open | escalated | door `resolve --outcome escalated`, or `synthesize` at round end |
| fixed_pending | the same lens runs in the next round and does not report it | settled_fixed | door `record` |
| fixed_pending | the same lens reports it again (reopen count 1) | open | door `record` |
| fixed_pending | the same lens reports it again (reopen count 2) | escalated | door `record` |
| contested_pending | the same lens runs in the next round and does not report it | settled_contested | door `record` |
| contested_pending | the same lens reports it again | escalated | door `record` |
| fixed_pending or contested_pending | the lens is `not_run` in the next round | no change | door `record --failed` |
| escalated | the person accepts the finding | must_fix | F.0 card, option `approve` |
| escalated | the person rejects the finding and gives a reason | settled_declined | F.0 card, option `reject` (`shape_fields.reject_requires_reason: true`; the reason is stored in the ledger) |
| escalated | the person defers | settled_deferred | F.0 card, option `defer` |
| must_fix | the author edits the target and records it | fixed_pending | door `resolve --outcome fixed`; `contested` is refused in this state |
| settled_fixed, settled_contested | a lens reports a matching finding in a later round | open (reopen count + 1; count 2 gives escalated) | door `record` |
| settled_declined, settled_deferred | a lens reports a matching finding | no change (the settled list told the lens; the report is dropped and counted) | door `record` |

Match rule: same lens, same normalized location, same first 80 characters of the normalized claim (ASSUMED recall; an attack point of the G-B3 round). A miss makes a new finding, which is the safe direction.

Round rules:
- A lens that fails is retried 1 time; a second failure records `not_run`. A reviewer that failed is "not run", never "no findings".
- A round is clean when every lens has status `ran`, and the round produced no new Blocker or Major, no reopen, and no re-reported contested finding.
- Stop precedence, checked after each `synthesize`, in this order: (1) `wait_person` while a finding is in state escalated (the F.0 cards come first); (2) `stop_converged` after 2 clean rounds in a row; (3) `stop_cap` when the finished round number equals `max_rounds` (5; 6 after one extension); (4) `next_round`.
- No churn stop (ZO-m9). A fix that returns 2 times goes to the person as an escalated finding.
- The final report says "converged" only with the counts of settled_declined and settled_deferred beside it.

### 5.4 Cards (existing shapes and fields only; OR-21, OR-23)

| Moment | Shape | Options | v2 fields used |
|---|---|---|---|
| One escalated finding | F.0 | the closed list `approve`, `reject`, `defer` | `shape: "F.0"`, `options`, `closed_vocab: true`, `shape_fields.reject_requires_reason: true`, `plain_line`, `zones` |
| Cap stop | F.1 | "Stop and file the report" (recommended), "Stop without filing", "Run one more round" (shown only when no extension was used) | `shape: "F.1"`, `options` (at most 3, MAX_K), `recommended` |
| Converged | F.1 | "File the report" (recommended), "Done without filing" | as above |

No F.8 card. The r1 lens basket is removed (the caller passes the lenses; ZO-m7). The r1 resolve basket is removed (lib/hmi/shape-f8-renderer.cjs:40 `MAX_TOGGLE_N = 4`, :129-131 no recommended and no free text; 405-DESIGN.md 3.12.2 `recommended` is null for multi). The r1 F.0 card with 3 custom options was wrong: F.0 is a closed list (405-DESIGN.md 3.12.2 `closed_vocab`). One F.0 card per escalated finding, in ledger order; there is no paging question. The lens agent returns findings as data; the main thread builds each card with `toShapeV2` or `gate_render` with the `shape` input (this is the reading of program 2f row 403 "return shapes as data"). The report is filed through `artifact_file` like any artifact (Part 9); the loop writes no node.

### 5.5 Module and door

- lib/core/review-loop.cjs (pure, no I/O): `matchFinding`, `applyEvent(ledger, event)` (the table of 5.3), `roundStatus`, `nextAction` (the stop precedence), constants `MAX_ROUNDS = 5`, `MAX_EXTENSIONS = 1`, `CLEAN_ROUNDS_TO_CONVERGE = 2`, `RETRY_PER_LENS = 1`, `MAX_FINDINGS_PER_LENS = 12`. Its unit test has one leg per row of 5.3.
- scripts/review-loop.cjs (door, local file I/O only, switch-case argv router). Verbs: `start --target --standard --lenses [--room <dir>]`; `record --run --lens --round` (lens JSON on stdin); `record --failed --run --lens --round --attempt <1|2>`; `resolve --run --id --outcome <fixed|contested|escalated> [--evidence <path>]`; `answer --run --id --verdict <approve|reject|defer> [--reason <text>]` (after the F.0 card); `extend --run` (after the F.1 card, 1 time); `synthesize --run --round` (writes `round-<n>.md` with a Reviewer Status table; prints 1 JSON line of at most 400 bytes with counts, round status, `nextAction`, report path, `content_is_data: true`).
- Run id: `rl-<UTC yyyymmddThhmmssZ>-<4 hex>`. Ledger file: `ledger.json` in the run folder. Run folder: `<room>/.mindrian/review-runs/<run id>/` when `--room` is given (the caller passes the bound room; the door does not search for one), else the OS temp folder. Exit codes: 0 ok, 2 invalid input (schema, more than 12 findings, unknown severity, contested without evidence, refused transition), 3 unknown run. The door writes no room.db row and no graph node (Part 9) and requires no Brain or network module (Part 8).
- Main-context cost: at most 12 findings of fixed fields per lens per round reach the main thread (ASSUMED 2 to 4 KB each; 2 lenses and 5 rounds give at most 40 KB). This is a cost, not a saving; it is the reason for the gate.

### 5.6 Test pins that a new agent or skill moves (F09)

Plan A moves none of these. Plan B, as designed in 5.1 and 5.2, adds 1 agent and 0 skills. Each pin is written relative: N is the value on disk when the slice starts, because 401 and 405 can move it first.

| Pin (file:line on this tree) | Today | Moved by | Edit |
|---|---|---|---|
| tests/test-400-job-sentences.cjs:176 (S7 agent count), and its title :174 | 17 | new agent | N to N + 1 |
| tests/test-400-job-sentences.cjs:186 (S7 `git show BASE:<file>`) | throws for a file absent at BASE | new agent | a named list `BORN_AFTER_BASE = ['lens-worker.md']`: for these, check the 4 job lines and skip the byte compare; the reason is written in the test |
| tests/test-400-job-sentences.cjs:306 (F1 totals `agents: 17`), :292 title | 17 | new agent | N + 1 |
| tests/test-400-job-sentences.cjs:367 (`agents 17/17`) | 17/17 | new agent | N + 1 on both sides |
| tests/test-400-job-sentence-lib.cjs:279 (same string) | 17/17 | new agent | N + 1 |
| tests/test-400-review-lists.cjs:266 (`sentences-agents`) and leg V1 (review lists against the computed set) | 17 | new agent | N + 1; regenerate the review list with its script |
| tests/test-400-description-budget.cjs:111 (file set equals the fixture set), :115 (total not above base) | fixture from base c1e496ae8 (:14, :56-72) | new agent | reuse the 401 rule S5-B1 form (401-DESIGN.md:216): a named set `ADDED_AFTER_BASE` whose files leave the set compare and the total; each such description has its own cap (200 characters) in the 403 test. Do not rewrite the fixture. |
| tests/test-391-agent-tools-naming.cjs:46-60 `APPLIED_TOOLS`, :355 (`n !== 13`), :348 (`ruleA13` with `ALLOWED_BEFORE`) | 13 rows | new agent | no edit. lens-worker is not a 391 card row; pin its tools (exactly Read, Grep, Glob) in tests/test-403-lens-worker.cjs. |
| tests/test-344-surface-layer-parity.cjs:132, :193 (surface totals from disk) | computed | new agent | check with a run; edit only if a literal fails |
| data/connector-registry.json, data/connector-coverage-ledger.json, data/brain-orchestration-projection.json | generated | new agent | regenerate; each `--check` green |
| tests/test-400-job-sentences.cjs:164 (S6 `STANDALONE.length, 12`), :306 (`skills: 12`), :367 (`skills 12/12`); tests/test-400-job-sentence-lib.cjs:279; tests/test-400-review-lists.cjs:265 | 12 | a new standalone skill | not moved: section 5.2 adds no skill. If a later design adds one: N to N + 1 at each, plus the 4 job keys in the skill. |
| the caller command and its skill mirror; data/subagent-dispatch-grants.json; tests/test-265-swarm-task-grant.cjs | 12 grant rows | the caller change | named in the G-B3 round with the caller |

### 5.7 Slices (only after G-B1 to G-B4)

B1: lib/core/review-loop.cjs and its test. B2: scripts/review-loop.cjs and tests/test-403-review-door.cjs (legs: cap, schema, failed lens gives `not_run`, refused transitions, no room.db change, no network require, 400-byte line). B3: agents/lens-worker.md, tests/test-403-lens-worker.cjs, the pin edits of 5.6, the caller command change with its grant row and shape fixtures (tests/test-403-review-shapes.cjs calls `validateShapeV2`; no field outside `SHAPE_V2_FIELDS`). B1 and B2 stay on the phase branch until B3 is ready; the 3 merge together (G-B2).

## 6. Acceptance criteria and tests

Rule T1: no test under tests/ reads a file under .planning/ (.gitignore:97 `.planning/*`). The probe record and this design are planning files; tests read tracked files only.

Common gates for every slice: `node scripts/build-connector-registry.cjs --check`, `node scripts/build-orchestration-projection.cjs --check`, `node scripts/check-shape-declaration.cjs`, `node scripts/run-harness.cjs --check`, `node scripts/build-dist-bundles.cjs --check` if that script has a check mode (UNVERIFIED; dist/ holds no agents folder today, PROVEN by `ls`).

| AC | Statement | Check |
|---|---|---|
| AC-A1 | 403-PROBE.md records legs V, P0, P1, P2, P3 with the version, the transcript paths and byte counts, and no text of the owner files | plan gate, read by the executor and the verifier (not a test) |
| AC-A2 | the ledger row holds status `adopting` and the probe sentence with `bytes removed per spawn` | `node tests/test-265-capability-ledger-schema.cjs`; test-403 leg L5 reads data/capability-ledger.json and matches `/K5 probe .* bytes removed per spawn/` in the row evidence |
| AC-A3 | the 7 agents hold the key once, top-level, before any `# ---` line and before `connector:`; no other agent holds it | tests/test-403-omit-claudemd.cjs L1, L2; mutation L3 |
| AC-A4 | S7 passes; `BASE` and the 4-line count are unchanged by A2 | `node tests/test-400-job-sentences.cjs` |
| AC-A5 | tools lists are unchanged | `node tests/test-391-agent-tools-naming.cjs`; `node tests/test-363-runner-contract.cjs` (K7, :372-373); `node tests/test-361-agent-contract.cjs` |
| AC-A6 | no count or description pin moved | `node tests/test-400-job-sentence-lib.cjs`; `node tests/test-400-review-lists.cjs`; `node tests/test-400-description-budget.cjs` |
| AC-A7 | no em dash and no en dash in new files | test-403 leg L4 |
| AC-A8 | phase runner green | `bash tests/run-all-403.sh` |
| AC-A9 (A3a, A3b) | AC-A3 to AC-A8 hold with the longer list | same commands |
| AC-B | one leg per row of 5.3; the door legs of 5.7; the shape legs; the pins of 5.6 | written in the G-B3 round with the caller |

Gate checks: "F1 on main" = for each agent, no line inside the frontmatter matches `^# ---` (`awk` one-liner in the plan) and S7 is green on main. "400.2.1 done" = a VERIFICATION file with status passed exists in the 400.2.1 phase folder (today that folder holds only 400.2.1-SOURCE-QA-SWEEP.md, PROVEN).

## 7. What does not change

`_dispatchFanOut` and `_applyFanIn` (lib/core/chain-executor.cjs:380, :437; stub cell dispatch at :392-394); the identity guard (:628-668); lib/core/review-contract.cjs; the names of the dispatched agents and the `subagent_type` literals (R-5); every hook; every MCP tool; every `tools:` list; every agent description.

## 8. Slices in build order

| Slice | Work | Gate |
|---|---|---|
| A1 | K5 probe legs V, P0 to P3; 403-PROBE.md; room copy by the main session | F1 on main |
| A2 | the helper list; the line in 7 agents; tests/test-403-omit-claudemd.cjs; the S7 pre-pass; the ledger row | A1 leg P1 pass |
| close-A | tests/run-all-403.sh green; SUMMARY with agent runs, tokens and findings (CLAUDE.md EGM rule) and the measured saving case | A2 |
| A3a | investor, grading: the line, the list | O2 = yes; P2 result shown on the O2 card |
| A3b | persona-analyst: the line, the list | O2 = yes for persona-analyst; 400.2.1 done |
| B1 to B3 | section 5.7 | G-B1 to G-B4 |

File table, Plan A:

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

Order against other phases:

| Phase | Order | Why |
|---|---|---|
| 401 F1 | before A1 | OR-14; F1 edits the 17 agents and re-pins S7 (R-3, R-4) |
| 400.2.1 | before A3b; before Plan B (OR-24) | resolution-6; shared commands/persona.md (R-14) |
| 405 slice 12 | before Plan B | contract v2 (R-13) |
| 405 .mcpb payload | no effect from Plan A (no file added) | 405-DESIGN 3.7a |
| 404 | no edge | 404-DESIGN.md:29, :235 (R-18) |
| 402 | independent | no shared file |

E2E text fixes for the main session (no owner ruling needed): Plan A can run right after F1 and does not need Cut 2; stage I "403 Plan B or the no-agent path" is now only "the no-agent path" (404 r1); U7 "both edit the same agent files" is not true (R-14).

## 9. Risks

1. Leg P1 fails. Then A2 stops and the phase returns to the owner.
2. MEMORY.md still loads (case 2). Then the byte saving is small (3.3) and the reviewers still read the memory index of the user; independence is partial. No plugin-side control is known (ASSUMED). The O2 card states it.
3. Unknown top-level keys after F1 make the host warn or drop an agent. Leg P3 tests it before A2.
4. The S7 form after F1 differs from both cases of 3.2 item 3. Then the plan task reports BLOCKED; it does not weaken S7.
5. A user rule that an agent did follow by accident (for example a language rule) stops reaching the 7 agents. Their output is JSON for the main thread, which still holds the rule.
6. Plan B stays unbuilt and the ROADMAP title still names the loop. The goal-coverage table and O3 record the reason.

## 10. Owner items (recommendation first)

O1. Fold the existing helpers into one lens worker, or keep them as siblings?
- Recommendation: keep the 17 as siblings. Do not merge.
- Picture: 8 helpers each know one job. One helper with 8 hats saves about 400 tokens per session (R-9), breaks about 26 test files (R-5) and goes against the repo rule "a new sibling, never a repurposed agent" (R-8).
- Question: may 403 drop the merge that the ROADMAP goal names ("one lens-worker with modes (evaluator, fetcher)")?

O2. Also blind the 3 reviewers that write for the person (investor, grading, persona-analyst)?
- Recommendation: yes for investor and grading now (A3a); yes for persona-analyst after 400.2.1 (A3b). Decide after the probe shows the measured saving.
- Picture: the investor and the hats exist to disagree with the author, and today they read the author's own instruction file first. The cost: a language or style rule in that file stops reaching them. persona-analyst.md is frozen by resolution-6; 1 line re-opens it.
- Question: may 403 add the line to investor and grading, and to persona-analyst after 400.2.1?

O3. Build the review loop in this phase, or defer it?
- Recommendation: defer Plan B out of Phase 403. Keep section 5 as the design input of a later phase that has a real caller.
- Picture: the loop is a machine that needs a user who edits a document between review rounds. No MindrianOS command does that today (R-19). The proposed first user, grade-grant, starts no helpers at all (R-20). The loop saves no context; it adds up to 40 KB per run. Building it now ships a part with no caller, which Canon Part 11 forbids.
- Question: defer the review loop to a later phase, or name the command that will use it first (it must start helpers and edit its target between rounds)?

## 11. For the narrow re-review

Sections to read: 0 (outcome table), 1.1, 3.1, 3.2, 3.3, 5.0, 5.3, 5.4, 5.6, 6. Reading list: this file, 403-GOLDFISH-REPORT-R1.md, 403-RESEARCH.md R-17 to R-24, tests/test-400-job-sentences.cjs:160-190, lib/hmi/shape-f8-renderer.cjs:36-44 and :120-135, 405-DESIGN.md 3.12.2, 404-DESIGN.md:29 and :146-148, commands/grade-grant.md:34-39.

Attack points:
1. Is the S7 pre-pass of 3.2 item 3 complete for both post-F1 cases, and does it keep the guard as strong as today?
2. Does any row of 5.3 leave a state with no exit, or let a loop report "converged" with an unanswered finding?
3. Does any card of 5.4 need a field outside `SHAPE_V2_FIELDS`?
4. Is a pin of 5.6 missing for 1 new agent?
5. Does the drop of clause 3 ("tools limits") in 1.1 hold for reverse-salient-agent?
6. Is the canary memory file of 3.1 a valid and safe way to measure leg P2?
