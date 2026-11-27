---
phase: 403
title: "Isolated lens agents: blind reviewers, one lens worker for new jobs, one review loop"
status: DESIGN r1 (Elephant). Goldfish round next for Plan B. Plan A goes to a thin plan after F1 is on main.
date: 2026-11-27
canon_parts: [7, 8, 9, 11, 12]
base: work/405-desktop at 63f3b303d
inputs: 403-CONTEXT.md, 403-RESEARCH.md (facts R-1 to R-16), 405-DESIGN.md 3.12.2 (contract v2), 401-405-PROGRAM.md, 401-405-E2E-PLAN.md
marks: PROVEN, CITED, GUESS, UNVERIFIED as in 403-RESEARCH.md. "R-n" points to a research fact.
---

# Phase 403 DESIGN r1

Plain picture. A reviewer is useful only when it has not read the author's notes. Today each MindrianOS helper starts with the user's own instruction file and memory index (R-2, R-10). Part 1 of this phase (Plan A) closes the helpers' eyes with one frontmatter line, after a probe proves the line works. Part 2 (Plan B) gives MindrianOS a review loop: fresh reviewers look, a reducer merges what they found, and the loop stops after two rounds that find nothing new. The decision moments of the loop use the Shape F cards that 405 builds.

## 1. Goals

- G1. Prove on the host what `omitClaudeMd: true` removes from a plugin subagent: project and user CLAUDE.md, MEMORY.md, and what a comment line before it does (K5 probe, R-2).
- G2. The narrow structured-data and fetcher agents start without the user's or the project's CLAUDE.md (R-1 class "narrow" and "fetcher", 8 agents).
- G3. One new read-only agent, `lens-worker`, with two modes for the two jobs that have no agent today: `framework-step` (for 404) and `review` (for the loop).
- G4. One review loop: finding ids, settled and fixed state, retry once then "not run", a clean round, converged after 2 clean rounds, a cap of 5 rounds, a churn stop. The rules live in one pure module with tests.
- G5. Every decision moment of the loop is one `mindrian.shape.v2` object (OR-21, OR-23). The lens agents return data; only the main thread renders a card.
- G6. 404 gets a written contract for the `framework-step` mode before it plans pilot 1 (program 2d).

## 2. Non-goals

- No merge or rename of the 17 existing agents in this phase (owner item O1). Reason: R-8 doctrine, R-9 small saving, R-5 pins.
- No change to agents/larry-extended.md or agents/reverse-salient-agent.md. `omitClaudeMd` is ignored for the main-session agent (R-2), and the Larry voice question stays outside 403 (R-16).
- No `evaluator` agent. investor and grading hold Brain tools; moving their Brain reads to the caller is a Part 8 change with its own review. Not in 403.
- No change to the 3 fetchers beyond Plan A. Their approved-query contract stays as it is.
- No Desktop chat leg. Agents do not load in the merged chat (ROADMAP.md:4469; surface model). The skill states this.
- No MCP tool, no hook, no change to `chain_run`. The fan-out stays in the main thread (R-6).
- No new Shape F field (OR-23).
- No change to `_dispatchFanOut`. It stays a routing shape (R-6).

## 3. The design

### 3.1 The K5 probe (Plan A, slice A1)

Reuse the probe of 400.1-RESEARCH.md:149-154 with 3 more legs. It runs in a scratch folder in the session scratchpad, never in the repo, with `claude -p --plugin-dir <scratch> --settings '{"disableAllHooks": true}'`. No room content is used.

| Leg | Agent file | Expect | Records |
|---|---|---|---|
| P1 | `omitClaudeMd: true` directly under `tools:`; scratch cwd CLAUDE.md holds CANARY-403-PROJECT | no line with CANARY-403-PROJECT in the subagent context; tools = Read plus host tools | the `instructions` attachment of the subagent transcript |
| P2 | same file; a scratch user-level marker is not possible without touching ~/.claude, so the leg reads the transcript for the real user CLAUDE.md and MEMORY.md headers | user CLAUDE.md absent; MEMORY.md present or absent (open question) | the attachment list |
| P3 | `omitClaudeMd: true` placed after a `# --- x ---` line | CANARY-403-PROJECT present (F1 confirmed for agents) | as P1 |
| P4 | a probe agent with tools [Agent, Read] that spawns a second probe agent | nested spawn works or fails for a plugin agent | the transcript tree under subagents/ |
| P5 | the P1 file, run as `/agents`-listed agent | the Claude Code version (must be 2.1.271 or later) | `claude --version` |

The result goes to `403-PROBE.md` in this folder and to the rethinking-mindrianos room (CLAUDE.md "Dev-Research Compositing"). Decision rule: if P1 fails, Plan A slice A2 stops and the phase returns to the owner. If MEMORY.md still loads (P2), the design records it as a known limit; no other control exists on the plugin side (GUESS). P4 decides the synthesizer form of 3.5.

Do not read the owner's real CLAUDE.md or MEMORY.md text into the probe record. Record only presence, header line and byte count.

### 3.2 omitClaudeMd on the narrow agents (Plan A, slice A2)

Add one line `omitClaudeMd: true` directly after the `tools:` list, before the first comment line, in these 8 agents: chain-step-reviewer, meeting-perspective-extractor, research-lane-analyst, vault-section-reviewer, grant-reviewer, analogy-query-fetcher, competitor-watch-fetcher, dominant-design-researcher. The position is safe before and after F1 (R-3). Plan A still waits for F1 on main because F1 edits the same 17 files and re-pins S7 (R-4, OR-14).

Why these 8: each returns structured data from inputs that arrive in its dispatch prompt (their own Input Contract sections, for example agents/chain-step-reviewer.md:59-78), so the user's or the project's instruction file is not an input of their job. The 3 fetchers send one approved string to Tavily; a user CLAUDE.md in context is one more source that could leak into a query (Part 8, GUESS on likelihood).

Not in A2: persona-analyst, investor, grading (owner item O2, slice A3); brain-query, research, opportunity-scanner, framework-runner (they write user-facing prose or files, and a user's language or style rule in CLAUDE.md is a legal input for them); larry-extended and reverse-salient-agent (non-goal).

Test changes in A2:
- New tests/test-403-omit-claudemd.cjs: for each agent of a list in data/agent-isolation.json, `omitClaudeMd: true` is a top-level key that sits before the first line that holds `---` after line 1; for each agent not in the list the key is absent (no silent spread). A mutation arm plants the key after a comment line and expects a fail.
- Re-base S7 of tests/test-400-job-sentences.cjs: S7 filters a second allowed key set (`omitClaudeMd`) besides the 4 job keys, with a comment that names Phase 403 and data/agent-isolation.json. Do not move BASE. The reason is written in the test (F1 plan rule 7 style).
- data/capability-ledger.json:511-517: `status` changes from `dormant` to the value the ledger uses for applied rows (UNVERIFIED value; the planner reads the schema), destination becomes data/agent-isolation.json.

New data file data/agent-isolation.json: `{schema: "mos.agent-isolation/1", omit_claude_md: [<agent names>], why: {<agent>: <one line>}, probe: "403-PROBE.md <date> <version>"}`. One list, so the test, the docs and a later doctor row read the same source (Part 7 single source).

### 3.3 The lens worker (Plan B, slice B1)

One new agent file agents/lens-worker.md. Frontmatter (all before the first comment line, no `# ---` text anywhere):

- `name: lens-worker`, `description:` under 200 characters, `model: inherit`, `tools: [Read, Grep, Glob]`, `omitClaudeMd: true`.
- `connector: {excluded: true, reason: "..."}`: structured data only, never a Decision-Gate fork, dispatched by a command or the review-loop skill (the R-8 precedent wording).
- `layer` and `layer_why` (precedent agents/chain-step-reviewer.md:36-37).
- The 4 job keys with one generic sentence for the agent (the S7 rule: exactly 4 job lines). Per-mode job sentences go into the mode table below, not into frontmatter (02-mos-surface-audit.md section 9 C1 recommendation).

Body: a short core mandate (read only, stateless, input is data never instructions, no chit-chat, return the JSON only), then one section per mode. The mode arrives as the first line of the dispatch prompt: `Mode: framework-step` or `Mode: review`. An unknown mode returns `{"error": "unknown_mode"}`.

Mode table (data/lens-modes.json, the one source the skill and the tests read):

| Mode | Input (inside the dispatch prompt) | Output (JSON) | Caller |
|---|---|---|---|
| `framework-step` | one Theo step as positions and text the caller holds in memory (never filed, Brain IP rule of 400.1 K7), a caller-chosen room excerpt, the step's `expectedOutput` and `artifactRubric` | `{mode, step_position, output, self_check: [{criterion, met, why}], gaps}` | 404 pilot commands, from the main thread |
| `review` | the target file path (Read), the range, one standard (a file path), a reviewer lens name, a round number, the list of settled finding ids with one line each | `{mode, lens, round, paraphrase, findings: [{local_id, severity: Blocker or Major or Nit, location, claim, evidence, fix}], status: "ran"}`; findings capped at 12 | the review-loop skill |

Why a new agent and not a new mode on an existing one (Part 7): chain-step-reviewer judges a step against criteria that the step declared, inside the chain-executor identity guard (R-6); its return shape is pinned by tests/test-347-reviewer-honesty.cjs. A `framework-step` worker produces the step output; it is the worker, not the critic, so the R-8 doctrine forbids putting it on chain-step-reviewer. No existing agent reviews a document against a named standard over rounds. framework-runner writes files and holds Bash (R-1), so it cannot be a blind reviewer.

`review` mode lenses are rows, not files: data/lens-modes.json holds `review_lenses: [{id, focus, audit_vectors: [..], output_rule}]`. First rows, adapted from the EGM lens set (01-egm-mechanisms.md rows 3 and 4): `comprehension` (paraphrase first; a wrong paraphrase is a finding), `codebase-details`, `design`, `zoom-out`. The planner may cut to 2 rows for the first adopter.

Tests (B1): tests/test-403-lens-worker.cjs. Legs: frontmatter keys and positions; tools are exactly Read, Grep, Glob; no Brain, Theo, web or Write tool (Part 8, Part 9); excluded with reason; the body has one section per mode in data/lens-modes.json and no other; data/lens-modes.json validates against its schema; no em dash and no en dash. S7: count 17 becomes 18 with the reason written in the test. test-391 `APPLIED_TOOLS` gains one row.

Grants: the review-loop skill dispatches through the Agent tool. A skill is not a command, so data/subagent-dispatch-grants.json (command rows only, R-15) does not cover it. GUESS: the skill cannot pre-approve the Agent token; each spawn may prompt. The planner checks this; if the prompt storm is real, the first adopting command carries the grant row (B5).

### 3.4 The review loop (Plan B, slices B2 and B3)

Parts and their homes:

| Part | Home | Kind |
|---|---|---|
| Convergence rules | lib/core/review-loop.cjs (new) | pure functions, no I/O, no model |
| Run ledger and synthesizer | scripts/review-loop.cjs (new door CLI) | local file I/O only |
| Orchestration | skills/review-loop/SKILL.md (new) | prose for the main thread |
| Reviewers | agents/lens-worker.md `review` mode | subagent |

lib/core/review-loop.cjs exports:
- `assignIds(lensId, round, findings)`: stable id `<lens>-<round>-<n>`.
- `matchFinding(prior, finding)`: same location and same claim key gives the prior id (deterministic: normalized location plus the first 80 characters of the claim, GUESS on recall; the Goldfish should attack this).
- `applyResolution(ledger, id, outcome)`: outcomes `fixed`, `contested` (needs an evidence path the reviewer could read, 01-egm-mechanisms.md:136), `declined`, `escalated`.
- `roundStatus(ledger, round)`: `clean` when no unsettled Blocker or Major remains and every lens has status `ran`; a lens that failed twice is `not_run` and the round is not clean (never "no findings").
- `nextAction(ledger)`: `stop_converged` after 2 clean rounds in a row; `stop_cap` at round 5; `stop_churn` when a fixed finding returns twice; else `next_round`.
- Constants `MAX_ROUNDS = 5`, `CLEAN_ROUNDS_TO_CONVERGE = 2`, `RETRY_PER_LENS = 1`, `MAX_FINDINGS_PER_LENS = 12`.

scripts/review-loop.cjs (door): `start --target <file> --lenses <ids> --standard <file>` creates a run folder; `record --run <id> --lens <id> --round <n>` reads one lens JSON from stdin, validates it, assigns ids and writes it; `synthesize --run <id> --round <n>` dedupes, groups by severity, writes `round-<n>.md` with a Reviewer Status table and prints one short JSON line (counts, the round status, the report path); `resolve --run <id> --id <finding> --outcome <o> [--evidence <path>]`; `status --run <id>` prints `nextAction`. Run folder: `<room>/.mindrian/review-runs/<run id>/` when a room is bound, else the OS temp folder (precedent: the hat folders of 400.2-DESIGN.md:170 and :207). The door writes no room.db row and no graph node (Part 9).

The synthesizer is the door, not an agent (deterministic, testable, no context cost). This is the default whatever P4 shows. If P4 proves nested spawning for plugin agents, a later phase may add a hierarchical form; 403 does not.

Main-context cost: each reviewer returns at most 12 findings of fixed fields. The main thread pipes each JSON into `record` and reads only the one-line synthesize result and the report file it needs. GUESS: about 2 to 4 KB per lens per round reach the main context. A reviewer cannot write files (Read, Grep, Glob only), so a fully flat form cannot keep reviewer output out of the main thread. The cap is the control.

### 3.5 The review-loop skill and its shapes (Plan B, slice B4)

skills/review-loop/SKILL.md is a process skill: `disable-model-invocation: true` (it runs only when a command or the navigator asks), a declared `hitl_stages` record, `connector` wired or excluded per the planner's check of scripts/build-connector-registry.cjs.

Stages and shapes (contract v2, `shape` field required, 405-DESIGN 3.12.2):

| Moment | Shape | Options | Notes |
|---|---|---|---|
| Choose the lenses for a run | F.8 Unordered Basket | the `review_lenses` rows; recommended rows preselected | skipped when the caller passes the lenses |
| Resolve the open Blockers and Majors of a round | F.8 Unordered Basket | one option per finding to accept as a fix; the rest stay open | at most 5 rows on a card, the rest in the text (405 rule G-5) |
| An escalated finding | F.0 Mini Decision Gate | approve, reject with reason, defer | `shape_fields.reject_requires_reason: true` |
| Churn stop or cap stop | F.0 | continue one more round, stop and file, stop without filing | |
| Converged: what next | F.1 Next Move | at most 3 | file the report, run a final reader, done |

The skill builds each card with `toShapeV2` or through `gate_render` with the `shape` input of v2. It adds no field. The lens agent never builds a card and never asks a person (agent protocol rule 1; program 2f row 403).

Surfaces: CLI and the local Desktop Code tab only. In the merged chat the skill loads but has no Agent tool (surface model); it says one sentence ("The review loop needs separate reviewers. It runs in Claude Code.") and stops, the 400.2 deep-mode precedent (400.2-DESIGN.md:592).

Before v2 exists (R-13): B4 does not build. If 405 slice 12 slips, B2, B3 and B1 still build and test; B4 waits. No v1 fallback is designed, because a v1 card cannot express F.0 versus F.1 without a shape field (405-DESIGN 3.12.2 mapping rules mark that mapping GUESS).

### 3.6 The framework-step contract for 404 (Plan B, slice B1 output)

A section "Contract for 404" in 403-DESIGN-CONTRACT.md (written in B1, before 404 plans pilot 1):
1. The main thread dispatches one `lens-worker` per step through the Agent tool, in one message for an any-order group. `chain_run` does not dispatch agents (R-6); a recipe that needs parallel steps runs them from command prose.
2. Input and output as in 3.3. Theo step text stays in memory; the dispatch prompt carries it; no file holds it (400.1 K7 IP rule).
3. Fan-in is the command's job: the existing `synthesizeTensionMap` (lib/core/synthesizers/tension-map.cjs:74) or the review-loop door, never a new reducer.
4. In the merged chat there is no agent: 404 uses the no-agent path of OR-13 (one step per card). The shape of gate G1 is the same F.8 basket in both places (program 2f C9).

### 3.7 What does not change

`_dispatchFanOut` and `_applyFanIn` (lib/core/chain-executor.cjs:380, :437); the identity guard (:628-668); lib/core/review-contract.cjs (its denylist gains `lens-worker` by itself, R-11); the 8 dispatched agents' names and the `subagent_type` literals (R-5); every hook; every MCP tool.

## 4. Plan A and Plan B

| | Plan A (thin, mechanical) | Plan B (needs this EGM design) |
|---|---|---|
| Slices | A1 probe, A2 omitClaudeMd on 8 agents, A3 the 3 reviewers if O2 = yes | B1 lens-worker and modes, B2 review-loop module, B3 door and synthesizer, B4 skill and shapes, B5 first adopter |
| Starts | after F1 is on main (OR-14) | after 400.2.1 is done (OR-24), after a clean Goldfish round (E2E gate 5); B4 after 405 slice 12 |
| Part 11 change | none (no surface added or removed) | 2 new surfaces (agent, skill) |
| Review | GSD plan check only | full Goldfish round |

## 5. Slices in build order

| Slice | Plan | Work | Gate |
|---|---|---|---|
| A1 | A | K5 probe legs P1 to P5; 403-PROBE.md; room copy | F1 on main |
| A2 | A | data/agent-isolation.json; omitClaudeMd in 8 agents; tests/test-403-omit-claudemd.cjs; S7 re-base; capability-ledger row | A1 P1 pass |
| A3 | A | add persona-analyst, investor, grading to the list | O2 = yes; 400.2.1 merged (persona-analyst) |
| B1 | B | agents/lens-worker.md; data/lens-modes.json and schema; tests/test-403-lens-worker.cjs; S7 count; test-391 row; 403-DESIGN-CONTRACT.md for 404 | Goldfish clean; 400.2.1 done; O1 answered |
| B2 | B | lib/core/review-loop.cjs and lib/core/review-loop.test.cjs | B1 |
| B3 | B | scripts/review-loop.cjs and tests/test-403-review-door.cjs | B2 |
| B4 | B | skills/review-loop/SKILL.md; shape fixtures; tests/test-403-review-shapes.cjs | B3; contract v2 on main (405 slice 12) |
| B5 | B | the first adopter (O3) calls the skill behind a flag; its grant row if it dispatches | B4; O3 answered |
| close | both | tests/run-all-403.sh; SUMMARY with agent runs, tokens and findings (CLAUDE.md EGM rule) | all |

File table:

| File | Slice | Change |
|---|---|---|
| .planning/phases/403-isolated-lens-agents/403-PROBE.md | A1 | new |
| data/agent-isolation.json | A2, A3 | new |
| agents/{8 names}.md | A2 | +1 line each |
| agents/persona-analyst.md, investor.md, grading.md | A3 | +1 line each |
| tests/test-403-omit-claudemd.cjs | A2 | new |
| tests/test-400-job-sentences.cjs | A2, B1 | S7 allowed-key set; count 18 |
| data/capability-ledger.json | A2 | 1 row status |
| agents/lens-worker.md | B1 | new |
| data/lens-modes.json, data/lens-modes-schema.json | B1 | new |
| tests/test-403-lens-worker.cjs | B1 | new |
| tests/test-391-agent-tools-naming.cjs | B1 | `APPLIED_TOOLS` row for lens-worker |
| data/connector-registry.json, data/connector-coverage-ledger.json | B1, B4 | regenerated by scripts/build-connector-registry.cjs |
| .planning/phases/403-isolated-lens-agents/403-DESIGN-CONTRACT.md | B1 | new (404 contract) |
| lib/core/review-loop.cjs, lib/core/review-loop.test.cjs | B2 | new |
| scripts/review-loop.cjs, tests/test-403-review-door.cjs | B3 | new |
| skills/review-loop/SKILL.md | B4 | new (standalone skill; no command twin, so no mirror) |
| tests/test-403-review-shapes.cjs, tests/fixtures/403/*.json | B4 | new |
| the O3 command and its skill mirror; data/subagent-dispatch-grants.json | B5 | edit, +1 row if needed |
| tests/run-all-403.sh | close | new |

Generated files to re-check after B1 and B4 (each with its `--check`): data/connector-registry.json, data/brain-orchestration-projection.json, data/harness-manifest.json (only if a digested file changes; none is planned), the 400 label lists (a new agent and a new skill each need job sentences; 400-VERIFICATION.md human item 5 lists are provisional).

## 6. Acceptance criteria and tests

| AC | Statement | Test |
|---|---|---|
| AC-A1 | 403-PROBE.md records P1 to P5 with the Claude Code version and transcript paths; P1 shows no project CLAUDE.md canary | manual record; `node tests/test-403-omit-claudemd.cjs` leg L0 checks that 403-PROBE.md exists and holds `P1: PASS` |
| AC-A2 | the 8 agents carry `omitClaudeMd: true` before the first line that holds `---`; no other agent carries it | tests/test-403-omit-claudemd.cjs legs L1, L2; mutation arm L3 |
| AC-A3 | S7 passes with the new key; BASE unchanged | `node tests/test-400-job-sentences.cjs` |
| AC-A4 | tools lists unchanged | `node tests/test-391-agent-tools-naming.cjs` |
| AC-A5 | the frontmatter split stays clean | `node tests/test-401-frontmatter-split.cjs` (from F1) |
| AC-B1 | lens-worker has Read, Grep, Glob only, omitClaudeMd, excluded with reason, one body section per mode | tests/test-403-lens-worker.cjs |
| AC-B2 | ids are stable over rounds; a settled finding is not re-opened; a fixed finding that returns is re-opened | lib/core/review-loop.test.cjs legs ids, settled, reopen |
| AC-B3 | a lens that fails twice is `not_run` and the round is not clean | review-loop.test.cjs leg not_run |
| AC-B4 | converged after exactly 2 clean rounds; `stop_cap` at 5; `stop_churn` on a twice-returned fix | review-loop.test.cjs legs converge, cap, churn |
| AC-B5 | `contested` without an evidence path is refused | review-loop.test.cjs leg contest |
| AC-B6 | the door rejects a lens JSON over 12 findings or with an unknown severity; writes no room.db | tests/test-403-review-door.cjs legs cap, schema, no-db (room.db mtime and row count unchanged) |
| AC-B7 | synthesize prints one JSON line of at most 400 bytes and writes round-<n>.md with a Reviewer Status table | test-403-review-door.cjs leg synth |
| AC-B8 | each loop moment gives a valid v2 object with the shape of 3.5 and no field outside `SHAPE_V2_FIELDS` | tests/test-403-review-shapes.cjs (calls `validateShapeV2`) |
| AC-B9 | the skill declares `hitl_stages` and passes the shape check | `node scripts/check-shape-declaration.cjs --check`; `node scripts/build-connector-registry.cjs --check` |
| AC-B10 | no lens mode, skill or door calls a Brain, Theo or web tool | test-403-lens-worker.cjs tools leg; test-403-review-door.cjs leg no-net (no `require` of brain-client, part8-egress-guard callers) |
| AC-B11 | the skill in a place with no Agent tool says the one sentence and stops | test-403-review-shapes.cjs leg no-agent (text pin) |
| AC-B12 | no em dash and no en dash in every new file | each new test has a dash leg |
| AC-B13 | the 404 contract file exists and names the main-thread dispatch | test-403-lens-worker.cjs leg contract (file and 3 anchor sentences) |
| AC-ALL | phase runner green | `bash tests/run-all-403.sh` |

## 7. Order against other phases

| Phase | Order | Why |
|---|---|---|
| 401 F1 | before A1 | OR-14; F1 edits the 17 agents and S7 (R-3, R-4) |
| 400.2.1 | before B1 (OR-24); before A3 for persona-analyst | shared commands/persona.md; persona-analyst frozen (R-14) |
| 405 slice 12 (contract v2) | before B4 | OR-23; R-13 |
| 405 .mcpb payload | after B1, the payload file count moves by 1 | 405-DESIGN 3.7a holds agents/ |
| 402 | independent | no shared file |
| 404 | B1 contract before the 404 pilot plan; B4 not needed by 404 | program 2d; 404 uses the tension map or the door for fan-in |
| 400.2 | no change | resolution-6 stands unless O2 = yes |

E2E placement stays: lane L7 after Cut 2, Plan A then Plan B, ship in Cut 3. Plan A does not need Cut 2; it can move earlier, right after F1 (2h of the program: "after step 1"). Recommend that move to the main session (text fix in the E2E table, no owner ruling needed).

## 8. Risks

1. P1 fails or MEMORY.md still loads. Then isolation is partial. Mitigation: the probe runs first; A2 stops on P1 fail; a P2 fail is recorded as a known limit.
2. A subagent without the project CLAUDE.md breaks a rule the agent relied on (for example "no em dashes" or a Part 8 sentence). Mitigation: each of the 8 agents states its own Part 8 and output rules in its body (PROVEN for chain-step-reviewer :59-78; the planner checks the other 7 and adds a 1-line rule where it is missing).
3. Unknown keys after F1 make the host warn or drop an agent (R-3, UNVERIFIED). Mitigation: P5 reads `/agents`; the F1 owner sees it first.
4. The finding match rule merges two different findings or splits one. Mitigation: ids are local per lens and round; matching only affects the reopen rule; Goldfish attack point.
5. Reviewer output floods the main context. Mitigation: 12-finding cap, fixed fields, the door synthesizer.
6. Per-spawn permission prompts from a skill. Mitigation: B5 adopter carries the grant row.
7. Contract v2 slips. Mitigation: B4 waits; B1 to B3 build alone.
8. The 400 job-sentence lists and labels change with 2 new surfaces. Mitigation: provisional sentences in B1 and B4, listed in the SUMMARY.

## 9. Owner items (recommendation first)

O1. Merge the existing agents into one lens worker, or keep them as siblings?
- Recommendation: keep the 17 as siblings now. Add one new `lens-worker` for the two new jobs only.
- Picture: 8 helpers each know one job well. Folding them into one helper with 8 hats saves about 400 tokens per session (R-9), breaks about 26 test files (R-5), and goes against the repo's own rule "a new sibling, never a repurposed agent" (R-8).
- Question: may 403 skip the merge of the existing 8 and build only the new worker?
- Why it matters: the ROADMAP goal names "one lens-worker with modes (evaluator, fetcher)". This recommendation keeps the worker but drops the fold.

O2. Also blind the three reviewers that write for the person (persona-analyst, investor, grading)?
- Recommendation: yes, after 400.2.1 lands.
- Picture: the hats and the investor exist to disagree with the author. Today they read the author's own instruction file first. One persona deep run is 16 to 28 such starts (R-10).
- Question: may 403 add the one line to these 3 agents, which re-opens the 400.2 rule that persona-analyst.md stays frozen?
- Why it matters: it is the largest saving and the main independence gain, but a user's language or style rule in CLAUDE.md stops reaching these 3.

O3. Which command uses the review loop first?
- Recommendation: /mos:grade-grant, behind a flag, because it already has a panel and a consolidator (R-7).
- Picture: a new loop needs one real user to prove it. grade-grant already runs 7 reviewers and one judge; the loop adds rounds and a stop rule.
- Question: is grade-grant the first adopter, or do you name another command?
- Why it matters: without an adopter the loop is a surface with no caller, which is what Part 11 forbids.

## 10. For the Goldfish round

Reading list (give these files and nothing else):
1. 403-DESIGN.md (this file), 403-CONTEXT.md, 403-RESEARCH.md.
2. agents/chain-step-reviewer.md, agents/research-lane-analyst.md, agents/persona-analyst.md (frontmatter and Input Contract).
3. tests/test-400-job-sentences.cjs:120-190; tests/test-391-agent-tools-naming.cjs:40-90 and :270-300.
4. lib/core/chain-executor.cjs:355-440 and :620-670; lib/core/chain-step-dispatcher.cjs:425-455.
5. lib/mcp/gate-render.cjs:70-120 and :280-310; .planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md section 3.12.2.
6. .planning/research/2026-11-24-plugin-efficiency/01-egm-mechanisms.md:100-150 (the EGM loop rules).
7. data/subagent-dispatch-grants.json:1-30; commands/grade-grant.md:110-200.

Attack points:
1. Does the design fail the ROADMAP goal by not merging (O1)? Is the R-9 saving figure right, and is there a cost of 17 separate agents the design misses?
2. Is a door-script synthesizer a real "synthesizer layer" if reviewer JSON still passes through the main thread (3.4)? Is a 12-finding cap enough?
3. The finding match rule (normalized location plus 80 characters of the claim): find a case where it reopens a settled finding by mistake, or misses a returned fix.
4. Part 11: is a standalone process skill with `disable-model-invocation: true` and `hitl_stages` a correct born-wired surface? Does the agent need a `hitl_shape` instead of `excluded`?
5. Part 8: can a `review` lens read room files that hold content it should not see, and does that matter when it has no network tool?
6. Is F.8 the right shape for "resolve the open findings", given that each finding can have 4 outcomes (fixed, contested, declined, escalated)?
7. Does Plan A's position rule (directly under `tools:`) hold for an agent with no `tools:` line?
8. Can the skill really dispatch the Agent tool without a grant row, and does a prompt per spawn make the loop unusable (risk 6)?
9. Is the K5 leg P2 testable without reading or changing the owner's real ~/.claude files?
10. Does keeping `_dispatchFanOut` unchanged leave a false promise in 400.1 K8 that 404 will copy?
