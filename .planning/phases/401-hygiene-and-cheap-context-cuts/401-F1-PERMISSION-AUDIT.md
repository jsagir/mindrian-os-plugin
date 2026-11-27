---
phase: 401
kind: audit (EGM Elephant) for plan F1
date: 2026-11-27
subject: the `allowed-tools` entries that F1 as staged makes host-read (Codex Blocker 1 of 401-CODEX-REVIEW.md)
measured_tree: work/405-desktop at 1affaf0ab; the same script output (sha256 dd780e3b before the scalar fix, identical on 3 trees) on main at 88c8306e7 and on work/401-f1-frontmatter at acb4de477
method: one read-only node script, given to node on standard input; it wrote this file only; it changed no source file
---

# 401 F1 permission audit

## 1. Verdict on Codex Blocker 1

Codex Blocker 1 is TRUE (PROVEN from the files on disk, section 3).

- 227 of 255 surface files hold the key `allowed-tools`. 118 hold it above their first inner triple-dash line. 109 hold it below that line.
- The host ends the frontmatter at the first triple dash after line 1 (PROVEN from 3 host records, 400.1-RESEARCH.md:241; one record shows the text `allowed-tools: Read mcp__mindrian-brain__brain_query ...` as BODY text of a skill call).
- So the host reads the key in 118 files today and in 227 files after F1 as staged. The 109 new files are 55 commands and 54 skill mirrors. No agent changes state.
- `allowed-tools` is the ONLY host-read key that changes state (section 3.3). Each other key that gains host-read files (connector, kind, frameworks, produces, inputs, autonomous_safe, the job keys, the hitl keys, and 12 more) is a key of this repository. The host has no field with one of those names (CITED: the frontmatter reference of the skills doc lists 20 fields: name, description, when_to_use, argument-hint, arguments, disable-model-invocation, user-invocable, allowed-tools, disallowed-tools, model, effort, context, agent, background, hooks, paths, shell, metadata, license, compatibility).
- The counts of 401-F1-PLAN-staged.README.md:66 are CONFIRMED: Read 109, Bash 105, AskUserQuestion 96, Write 91, Glob 87, Task 12, WebFetch 6, WebSearch 4, Agent 4, MCP entries 40.

### 1.1 The 109 new files by tool class

| Class | Files | Commands | Skill mirrors | Entries | Note |
|---|---|---|---|---|---|
| read-only (Read, Glob, Grep) | 109 | 55 | 54 | 196 | Read 109, Glob 87, Grep 0 |
| interaction (AskUserQuestion) | 96 | 48 | 48 | 96 | |
| write (Write, Edit) | 91 | 46 | 45 | 91 | Write only; no Edit entry |
| shell (Bash) | 105 | 53 | 52 | 105 | all 105 are the BARE entry `Bash`; 0 entries have a pattern |
| network (WebFetch, WebSearch) | 6 | 3 | 3 | 10 | commands bono, discover, research |
| dispatch (Task, Agent) | 16 | 8 | 8 | 16 | commands act, deep-grade, dominant-designs, find-analogies, grade, mos-reason, persona, research |
| MCP | 16 | 8 | 8 | 40 | server key `mindrian-brain`: 38 entries in 16 files; server key `tavily`: 2 entries in 2 files |

The command with no dead mirror is trending-to-absurd (its skill is hand-kept and holds no such key below the split).

The 8 commands with MCP entries: act, compare-ventures, find-analogies, find-connections, intel-pipeline, rs-explain, rs-fetch, suggest-next. Their 19 Brain entries (and the same 19 in the mirrors) all use the old prefix `mcp__mindrian-brain__`: 14 name a read tool, 5 name `read_neo4j_cypher`. The design counts 22 entries in 10 commands: these 19 plus 3 in scheduled-tasks and scout, which are host-read today.

### 1.2 Baseline: what the product already ships (118 files, host-read today)

| Class | Files | Commands | Skills | Agents | Entries |
|---|---|---|---|---|---|
| read-only | 100 | 48 | 50 | 2 | 143 |
| interaction | 110 | 55 | 55 | 0 | 110 |
| write | 47 | 23 | 24 | 0 | 47 |
| shell, bare `Bash` | 100 | 49 | 51 | 0 | 100 |
| shell, with a pattern | 14 | 7 | 7 | 0 | 14 |
| network | 14 | 6 | 7 | 1 | 17 |
| dispatch | 9 | 4 | 5 | 0 | 9 |
| MCP | 6 | 2 | 3 | 1 | 13 |
| other (`Skill`) | 2 | 1 | 1 | 0 | 2 |

- The product ships a bare `Bash` pre-approval in 49 commands and 51 skills today. F1 as staged adds 53 commands and 52 mirrors. The number of commands with a bare `Bash` pre-approval goes from 49 to 102 of 113.
- The product ships a `Write` pre-approval in 23 commands today. F1 as staged adds 46: from 23 to 69.
- Live MCP entries today: `mcp__mindrian-brain__brain_query` and `mcp__mindrian-brain__read_neo4j_cypher` in scout and scheduled-tasks and their 2 mirrors (6 entries); `mcp__tavily__tavily-search` in 5 files; `mcp__pinecone__search-docs` in skills/intelligence-orchestrator/SKILL.md; `mcp__tavily-mcp__tavily-search` in agents/dominant-design-researcher.md.
- 2 agents hold an `allowed-tools` key (dominant-design-researcher, research-lane-analyst). The host does not apply that key for a plugin agent (agents/research.md:11, quick 261108-es3, SEED-147). All 15 agent `tools:` lists are above the split line and are host-read today. F1 changes no agent permission.

## 2. Mechanism (what the host does with the key)

| Claim | State | Source |
|---|---|---|
| `allowed-tools` in a skill pre-approves the listed tools: no permission prompt | CITED, not seen in a run here | code.claude.com/docs/en/skills, section "Pre-approve tools for a skill": "grants permission for the listed tools during the turn that invokes the skill, so Claude can use them without prompting you for approval" |
| The grant holds for the turn that invokes the skill; it clears at the next message of the person | CITED | same section: "The grant clears when you send your next message ... invoking the skill again re-applies it for that turn" |
| The key does not restrict | CITED | same section: "It does not restrict which tools are available: every tool remains callable" |
| A command file takes the same key | CITED | same page: "A command file in `.claude/commands/` accepts the same fields except `name` and `paths`" |
| The value may be a space-separated string, a comma-separated string or a YAML list | CITED | frontmatter reference of the same page |
| A bare `Bash` entry covers EVERY shell command | CITED | code.claude.com/docs/en/permissions, "Match all uses of a tool": "`Bash` Matches all Bash commands"; "`Bash(*)` is equivalent to `Bash`" |
| A bare `Write` or `Read` entry covers paths outside the working directories too | CITED | same doc: "To pre-approve paths outside them too, write the bare name of each tool" |
| A rule for a plugin server needs the plugin-scoped name | CITED | same doc, MCP rules: "`mcp__plugin_my-plugin_database-tools__*`" |
| An allow entry `*` or `mcp__*` approves nothing | CITED | same doc: "An unanchored allow glob such as `*`, `B*`, or `mcp__*` is skipped" |
| A PreToolUse hook runs before the permission prompt | CITED | same doc, "Extend permissions with hooks". Whether it runs on a call that a skill pre-approved is NOT stated: UNVERIFIED (this is the live test that owner ruling O8 names) |
| The key of a PLUGIN command or a PLUGIN skill is applied like the key of a project skill | ASSUMED. The doc does not name plugin skills in that section. Indirect evidence: commands/scout.md:23-30 (ledger T-265-71) was written on that assumption, and the 118 live files ship on it. No transcript was read for this audit. |
| The host split rule (first triple dash, also inside a line) | PROVEN from host records | 400.1-RESEARCH.md:241 |

Answer to the Bash question: a bare `Bash` entry pre-approves every shell command for the turn that invokes the command. State: CITED from the official permissions doc and the official skills doc on 2026-11-27. It is not PROVEN by a run in this audit. Deny rules, ask rules and managed settings of the person still apply (CITED, same doc).

Consequence for the old Brain names: `mcp__mindrian-brain__<tool>` does not match the tools of the plugin server (the plugin-scoped name is `mcp__plugin_mos_mindrian-brain__<tool>`). It matches a user-level or project-level server with the key `mindrian-brain`. `read_neo4j_cypher` is not a tool of the plugin server (the shim registers 6 tools; 261127-bnd-PLAN.md, facts F2 and F3).

## 2.1 What a person feels (default permission mode)

- Read, Glob in the working directory: no prompt today, no prompt after. Outside the working directory (a room under the home folder while the session runs in another folder): a prompt today; no prompt after, in the 55 commands.
- AskUserQuestion: no permission prompt in either state.
- Write: a prompt today on the first write of a session; no prompt after, in 46 more commands, for any path except the protected paths.
- Bash: a prompt today for each command that is not on the read-only list of the host; no prompt after, in 53 more commands, for any shell command, for the turn that invokes the command.
- WebFetch, WebSearch: a prompt today; no prompt after, in 3 more commands.
- Task, Agent: no prompt after, in 8 more commands.

## 2.2 Repository readers of the key (they read the repo view, so they see all 227 lists today)

scripts/build-skill-mirrors.cjs:369-377 (list to string in a mirror), scripts/check-shape-declaration.cjs:329-335 and :594 (a list that does not hold AskUserQuestion is a violation; an absent key passes), scripts/build-render-coverage.cjs:300 and :400 (the same grant predicate), scripts/stamp-firing-block.cjs:145-197 (adds AskUserQuestion to an existing list only), scripts/check-skill-spec.cjs:148-151, scripts/verify-release:151-159, tests/test-265-swarm-task-grant.cjs:61-80 with data/subagent-dispatch-grants.json, lib/memory/brain-server-resolution.test.cjs:118-140, tests/test-200-local-tier0.cjs:41-45, tests/test-361-command-contract.cjs, tests/test-363-command-contract.cjs, tests/test-364-command-contract.cjs, tests/test-4002-command-contract.cjs, lib/memory/mcp-stack-fallback.test.cjs.

Note: tests/test-200-local-tier0.cjs:42 splits the text at the first triple dash, like the host. So its "no Brain tool" check of rs-experts and rs-thesis reads only the top part today. It passes without a look at the real list.

## 2.3 Not verified

- No live run: no command was invoked to see a prompt appear or not appear.
- The plugin-skill case of the key (row ASSUMED above).
- The effect of each option on the gates G3 (shape declaration, 55 advisory violations) and G6 (render coverage): 401-F1-PLAN-r2.md measures them before and after.

## 2.4 Decision options for the owner

Purpose of F1 (401-F1-PLAN-staged.md:57-61; 400.1-RESEARCH.md:239-245): (1) the host parses the whole frontmatter block of each file; (2) an invocation stops carrying about 620 B of dead frontmatter as body text (165,546 B over the surface); (3) a key that a later plan adds below an old comment line is not lost (example: `omitClaudeMd` for Phase 403). None of the 3 needs a permission change. Section 3.3 shows that `allowed-tools` is the only host-read key in the moved part.

| | Option A: inert | Option B: read-only and interaction on | Option C: all on |
|---|---|---|---|
| What F1 does to the 109 lists | The key `allowed-tools` gets the name `pending_tool_grants` in the 55 commands; the 54 mirrors follow from the mirror builder. The host has no field with that name, so it grants nothing. Readers: the new check script, the tests that read a declared list, and the later slice that turns classes on. | The key stays. The codemod deletes each write, shell, network, dispatch and MCP entry from the 55 commands. Read, Glob and AskUserQuestion stay. | The key stays as written. A generated fixture pins the exact set per file. |
| What a person feels | No change. Each prompt of today stays. | Almost no change: reads outside the working directory stop asking in 55 commands. | Fewer prompts in 55 more commands: no prompt for any shell command (53), any file write (46), web calls (3), subagent starts (8). |
| Permission that turns on | none | bare `Read` and `Glob` in 109 files | all of section 1.1 |
| Risk | Low. The declared lists stay on disk under a new name; a reader that looks for the old name in the 55 commands sees no list. Known readers are in section 2.2; the plan sweeps for the rest. Gates G3 and G6 may move (an absent key passes the grant predicate). | Medium. The plan deletes declared data (132 entries in commands: Write 46, Bash 53, network 5, dispatch 8, MCP 20). The 8 dispatch rows of data/subagent-dispatch-grants.json lose their `Task` entry, so tests/test-265-swarm-task-grant.cjs needs a change of its data, not of its key name. A later turn-on must write the entries again from git history. | High for a cut that the plan called formatting. A web page or a pasted document that steers the model inside one of 53 more commands meets no shell prompt for that turn. The lists were never live, so no person has used these 55 commands in that state. Owner ruling O8 took the careful side on the Brain read tools for the same reason. |
| Files it adds | scripts/check-tool-grants.cjs, tools/401/tool-grants-codemod.cjs, tests/test-401-tool-grants.cjs, tests/fixtures/401/tool-grants.json, 1 gate entry in scripts/doctor.cjs; key-name edits in the readers of section 2.2 that fail | the same check, fixture and test; a larger codemod; edits of data/subagent-dispatch-grants.json and its test | the same check, fixture and test; no codemod |
| Tests | exact-set leg per file; idempotence leg; "no new host-read grant" leg against the 118 baseline | the same, with the reduced sets | the same, with the full sets; plus a live prompt check per class before a release |
| Later work | One slice per class turns entries on: it moves entries from `pending_tool_grants` to `allowed-tools`, with an owner record and a fixture change in the same commit. | A new plan per class. | none |
| Delivers the 3 purposes of F1 | yes | yes | yes |

Recommendation: Option A. It is the only option that changes no permission in this cut, it keeps every declared list on disk, and it delivers all 3 purposes of F1. Its cost is one renamed key in 55 commands and a small number of reader edits that the plan finds by a sweep. The 118 files that are live today stay as they are in every option (except the 3 Brain entries that slice 3a removes).

In every option the Brain entries leave in the same plan (rule A1 of slice 3a: 22 entries in 10 commands), because owner ruling O8 is locked.

Owner question (one): "The frontmatter fix will make the tool lists of 55 more commands live. Keep those lists switched off in this cut, so that no permission prompt changes (recommended), or switch them on now, so that those commands stop asking before shell commands and file writes, as 57 commands already do today?"

## 3. Generated tables (script output, 2026-11-27)

Files 255. Offending files 253. Files with `allowed-tools` 227. Host-read today 118. Host-read only after F1 109. Lists that straddle the split line 0.

### 3.1 Baseline: host-read today: 118 files (commands 57, skills 59, agents 2)

Value forms: {"block":50,"flow":2,"scalar":66}. Total entries: 455.

| Class | Files | Commands | Skills | Agents | Entries |
|---|---|---|---|---|---|
| read-only | 100 | 48 | 50 | 2 | 143 |
| interaction | 110 | 55 | 55 | 0 | 110 |
| write | 47 | 23 | 24 | 0 | 47 |
| shell-bare | 100 | 49 | 51 | 0 | 100 |
| shell-pattern | 14 | 7 | 7 | 0 | 14 |
| network | 14 | 6 | 7 | 1 | 17 |
| dispatch | 9 | 4 | 5 | 0 | 9 |
| mcp | 6 | 2 | 3 | 1 | 13 |
| other | 2 | 1 | 1 | 0 | 2 |

Files per built-in tool: Bash 114; AskUserQuestion 110; Read 100; Write 47; Glob 41; WebSearch 10; WebFetch 7; Task 6; Agent 3; Skill 2; Grep 2.

| MCP server key | Files | Entries | Tool names |
|---|---|---|---|
| mindrian-brain | 4 | 6 | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher |
| pinecone | 1 | 1 | mcp__pinecone__search-docs |
| tavily | 5 | 5 | mcp__tavily__tavily-search |
| tavily-mcp | 1 | 1 | mcp__tavily-mcp__tavily-search |

Bash entries with a pattern: `Bash(node *)` in 10 files; `Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/radar-changelog-slice.cjs" *)` in 2 files; `Bash(node scripts/mos-status.cjs:*)` in 2 files.

### 3.2 New: host-read only after F1 as staged: 109 files (commands 55, skills 54, agents 0)

Value forms: {"block":55,"scalar":54}. Total entries: 554.

| Class | Files | Commands | Skills | Agents | Entries |
|---|---|---|---|---|---|
| read-only | 109 | 55 | 54 | 0 | 196 |
| interaction | 96 | 48 | 48 | 0 | 96 |
| write | 91 | 46 | 45 | 0 | 91 |
| shell-bare | 105 | 53 | 52 | 0 | 105 |
| network | 6 | 3 | 3 | 0 | 10 |
| dispatch | 16 | 8 | 8 | 0 | 16 |
| mcp | 16 | 8 | 8 | 0 | 40 |

Files per built-in tool: Read 109; Bash 105; AskUserQuestion 96; Write 91; Glob 87; Task 12; WebFetch 6; WebSearch 4; Agent 4.

| MCP server key | Files | Entries | Tool names |
|---|---|---|---|
| mindrian-brain | 16 | 38 | mcp__mindrian-brain__brain_ask, mcp__mindrian-brain__brain_query, mcp__mindrian-brain__brain_search, mcp__mindrian-brain__read_neo4j_cypher |
| tavily | 2 | 2 | mcp__tavily__tavily-search |

Bash entries with a pattern: 0.

### 3.3 Top-level keys that gain host-read files with F1

| Key | Repo view | Host view today | Gain | Gain by class |
|---|---|---|---|---|
| connector | 255 | 2 | 253 | command 112, skill 124, agent 17 |
| kind | 121 | 12 | 109 | command 55, skill 54 |
| frameworks | 119 | 10 | 109 | command 55, skill 54 |
| allowed-tools | 227 | 118 | 109 | command 55, skill 54 |
| produces | 115 | 8 | 107 | command 54, skill 53 |
| inputs | 115 | 8 | 107 | command 54, skill 53 |
| autonomous_safe | 117 | 10 | 107 | command 54, skill 53 |
| job_when | 254 | 227 | 27 | skill 12, agent 15 |
| job_want | 254 | 227 | 27 | skill 12, agent 15 |
| job_so | 254 | 227 | 27 | skill 12, agent 15 |
| job_sentence_status | 254 | 227 | 27 | skill 12, agent 15 |
| ui_reference | 86 | 64 | 22 | command 11, skill 11 |
| layer | 246 | 225 | 21 | skill 4, agent 17 |
| layer_why | 129 | 110 | 19 | skill 3, agent 16 |
| hitl_why | 244 | 226 | 18 | skill 9, agent 9 |
| hitl_shape | 210 | 197 | 13 | skill 5, agent 8 |
| requires_evidence | 10 | 0 | 10 | command 5, skill 5 |
| lens_type | 8 | 0 | 8 | command 4, skill 4 |
| lens_set | 8 | 0 | 8 | command 4, skill 4 |
| rotation_mode | 8 | 0 | 8 | command 4, skill 4 |
| synthesizer | 6 | 0 | 6 | command 3, skill 3 |
| hitl_stages | 34 | 29 | 5 | skill 4, agent 1 |
| canon_parts | 15 | 11 | 4 | command 2, skill 2 |
| cirs_relationship | 2 | 0 | 2 | command 1, skill 1 |
| persistence | 2 | 0 | 2 | command 1, skill 1 |
| emits_evidence_claims | 2 | 0 | 2 | command 1, skill 1 |

### 3.4 Agents

| Agent | `tools:` state today | Entries | `allowed-tools` key |
|---|---|---|---|
| agents/analogy-query-fetcher.md | host-read | 3 | no |
| agents/brain-query.md | host-read | 4 | no |
| agents/chain-step-reviewer.md | host-read | 1 | no |
| agents/competitor-watch-fetcher.md | host-read | 3 | no |
| agents/dominant-design-researcher.md | host-read | 4 | yes: mcp__tavily__tavily-search, mcp__tavily-mcp__tavily-search, WebSearch, Read |
| agents/framework-runner.md | host-read | 4 | no |
| agents/grading.md | host-read | 3 | no |
| agents/grant-reviewer.md | host-read | 2 | no |
| agents/investor.md | host-read | 4 | no |
| agents/larry-extended.md | no key | 0 | no |
| agents/meeting-perspective-extractor.md | host-read | 1 | no |
| agents/opportunity-scanner.md | host-read | 7 | no |
| agents/persona-analyst.md | host-read | 7 | no |
| agents/research-lane-analyst.md | host-read | 1 | yes: Read |
| agents/research.md | host-read | 7 | no |
| agents/reverse-salient-agent.md | no key | 0 | no |
| agents/vault-section-reviewer.md | host-read | 1 | no |

### 3.5 Per file: the 109 files whose `allowed-tools` key is dead text today and becomes host-read with F1 as staged

| File | Read-only | Interaction | Write | Shell | Network | Dispatch | MCP |
|---|---|---|---|---|---|---|---|
| commands/act.md | Read, Glob | - | Write | Bash | - | Task | mcp__mindrian-brain__brain_ask, mcp__mindrian-brain__brain_search |
| commands/analyze-needs.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/analyze-systems.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/analyze-timing.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/beautiful-question.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/bono.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch, WebFetch | - | - |
| commands/build-knowledge.md | Read, Glob | - | Write | Bash | - | - | - |
| commands/build-thesis.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/causal.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/challenge-assumptions.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/compare-ventures.md | Read | AskUserQuestion | - | - | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher, mcp__mindrian-brain__brain_search |
| commands/deck.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/deep-grade.md | Read | AskUserQuestion | Write | Bash | - | Agent | - |
| commands/diagnose.md | Read, Glob | - | Write | Bash | - | - | - |
| commands/diagnostics.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/diffusion.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/discover.md | Read, Glob | AskUserQuestion | Write | Bash | WebFetch | - | - |
| commands/dominant-designs.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| commands/explore-domains.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/explore-futures.md | Read, Glob | - | Write | Bash | - | - | - |
| commands/explore-trends.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/find-analogies.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher, mcp__mindrian-brain__brain_search, mcp__tavily__tavily-search |
| commands/find-bottlenecks.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/find-connections.md | Read | AskUserQuestion | - | Bash | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher |
| commands/futures.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/grade.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| commands/hat-briefing.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - |
| commands/intel-pipeline.md | Read, Glob | - | Write | Bash | - | - | mcp__mindrian-brain__brain_ask, mcp__mindrian-brain__brain_search |
| commands/leadership.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/lean-canvas.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/macro-trends.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/map-unknowns.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/mos-reason.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| commands/mullins.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/persona.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| commands/pipeline.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/research.md | Read | AskUserQuestion | Write | Bash | WebSearch, WebFetch | Agent | - |
| commands/root-cause.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/rs-experts.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/rs-explain.md | Read | AskUserQuestion | - | Bash | - | - | mcp__mindrian-brain__brain_ask, mcp__mindrian-brain__brain_search |
| commands/rs-fetch.md | Read | - | Write | Bash | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher |
| commands/rs-thesis.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/scenario-plan.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/scientific-roadmap.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/score-innovation.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/show.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - |
| commands/structure-argument.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/suggest-next.md | Read | AskUserQuestion | - | - | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher, mcp__mindrian-brain__brain_search |
| commands/systems-thinking.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/think-hats.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/trending-to-absurd.md | Read, Glob | - | Write | Bash | - | - | - |
| commands/user-needs.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/validate.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/value-proposition.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/whitespace.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| skills/act/SKILL.md | Read, Glob | - | Write | Bash | - | Task | mcp__mindrian-brain__brain_ask, mcp__mindrian-brain__brain_search |
| skills/analyze-needs/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/analyze-systems/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/analyze-timing/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/beautiful-question/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/bono/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch, WebFetch | - | - |
| skills/build-knowledge/SKILL.md | Read, Glob | - | Write | Bash | - | - | - |
| skills/build-thesis/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/causal/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/challenge-assumptions/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/compare-ventures/SKILL.md | Read | AskUserQuestion | - | - | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher, mcp__mindrian-brain__brain_search |
| skills/deck/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/deep-grade/SKILL.md | Read | AskUserQuestion | Write | Bash | - | Agent | - |
| skills/diagnose/SKILL.md | Read, Glob | - | Write | Bash | - | - | - |
| skills/diagnostics/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/diffusion/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/discover/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | WebFetch | - | - |
| skills/dominant-designs/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| skills/explore-domains/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/explore-futures/SKILL.md | Read, Glob | - | Write | Bash | - | - | - |
| skills/explore-trends/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/find-analogies/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher, mcp__mindrian-brain__brain_search, mcp__tavily__tavily-search |
| skills/find-bottlenecks/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/find-connections/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher |
| skills/futures/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/grade/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| skills/hat-briefing/SKILL.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - |
| skills/intel-pipeline/SKILL.md | Read, Glob | - | Write | Bash | - | - | mcp__mindrian-brain__brain_ask, mcp__mindrian-brain__brain_search |
| skills/leadership/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/lean-canvas/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/macro-trends/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/map-unknowns/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/mos-reason/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| skills/mullins/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/persona/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| skills/pipeline/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/research/SKILL.md | Read | AskUserQuestion | Write | Bash | WebSearch, WebFetch | Agent | - |
| skills/root-cause/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/rs-experts/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/rs-explain/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | mcp__mindrian-brain__brain_ask, mcp__mindrian-brain__brain_search |
| skills/rs-fetch/SKILL.md | Read | - | Write | Bash | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher |
| skills/rs-thesis/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/scenario-plan/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/scientific-roadmap/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/score-innovation/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/show/SKILL.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - |
| skills/structure-argument/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/suggest-next/SKILL.md | Read | AskUserQuestion | - | - | - | - | mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher, mcp__mindrian-brain__brain_search |
| skills/systems-thinking/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/think-hats/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/user-needs/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/validate/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/value-proposition/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/whitespace/SKILL.md | Read | AskUserQuestion | Write | Bash | - | - | - |

### 3.6 Per file: the 118 files whose `allowed-tools` key is host-read today (the shipped baseline)

| File | Read-only | Interaction | Write | Shell | Network | Dispatch | MCP |
|---|---|---|---|---|---|---|---|
| commands/admin.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - |
| commands/agentshield.md | Read | - | - | Bash | - | - | - |
| commands/auto-explore.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/brain-derive.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| commands/correct-reference-now.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/dashboard.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/dial-memory-refresh.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| commands/doctor.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/dogfood-flush.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| commands/eureka-portfolio.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/eureka.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| commands/explain-decision.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| commands/explore-opportunity.md | Read | AskUserQuestion | - | Bash | WebSearch, WebFetch | - | - |
| commands/export.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| commands/feynman-timeline-refresh.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| commands/file-meeting.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| commands/funding.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/grade-grant.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/graph.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/heal.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| commands/help.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - OTHER: Skill |
| commands/hmi-status.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/ignite.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/ingest-methodology.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/jtbd.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/memory.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/models.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| commands/mos.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/mva-brief.md | - | AskUserQuestion | - | Bash | - | - | - |
| commands/mva-report.md | - | AskUserQuestion | - | Bash | - | - | - |
| commands/new-project.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/new-surface.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/onboard.md | Read | AskUserQuestion | Write | Bash | WebFetch | - | - |
| commands/operator.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/opportunities.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch | Agent | - |
| commands/organize.md | Read, Glob, Grep | AskUserQuestion | Write | Bash | - | - | - |
| commands/present.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/publish.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/qualify-opportunity.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/radar.md | Read, Glob | AskUserQuestion | Write | Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/radar-changelog-slice.cjs" *) | WebFetch | - | - |
| commands/reanalyze.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/room.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/rooms.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/scheduled-tasks.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch | - | mcp__tavily__tavily-search, mcp__mindrian-brain__brain_query |
| commands/scout.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch | Task | mcp__tavily__tavily-search, mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher |
| commands/session-report.md | - | - | - | - | - | - | - |
| commands/setup.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/skill.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| commands/snapshot.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/speakers.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/splash.md | - | AskUserQuestion | - | Bash | - | - | - |
| commands/stance.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/status.md | Read | AskUserQuestion | - | Bash(node scripts/mos-status.cjs:*) | - | - | - |
| commands/update.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/vault.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| commands/visualize.md | Read | AskUserQuestion | - | Bash | - | - | - |
| commands/wiki.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/admin/SKILL.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - |
| skills/agentshield/SKILL.md | Read | - | - | Bash | - | - | - |
| skills/auto-explore/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/brain-derive/SKILL.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| skills/correct-reference-now/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/dashboard/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/dial-memory-refresh/SKILL.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| skills/doctor/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/dogfood-flush/SKILL.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| skills/eureka/SKILL.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| skills/eureka-portfolio/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/explain-decision/SKILL.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| skills/explore-opportunity/SKILL.md | Read | AskUserQuestion | - | Bash | WebSearch, WebFetch | - | - |
| skills/export/SKILL.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| skills/feynman-timeline-refresh/SKILL.md | - | AskUserQuestion | - | Bash(node *) | - | - | - |
| skills/file-meeting/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| skills/funding/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/grade-grant/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/graph/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/heal/SKILL.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| skills/help/SKILL.md | Read, Glob | AskUserQuestion | - | Bash | - | - | - OTHER: Skill |
| skills/hmi-status/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/ignite/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/ingest-methodology/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/intelligence-orchestrator/SKILL.md | Read | - | - | Bash | WebSearch, WebFetch | Agent | mcp__pinecone__search-docs |
| skills/jtbd/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/memory/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/models/SKILL.md | Read | AskUserQuestion | Write | Bash | - | - | - |
| skills/mos/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/mva-brief/SKILL.md | - | AskUserQuestion | - | Bash | - | - | - |
| skills/mva-report/SKILL.md | - | AskUserQuestion | - | Bash | - | - | - |
| skills/new-project/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/new-surface/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/onboard/SKILL.md | Read | AskUserQuestion | Write | Bash | WebFetch | - | - |
| skills/operator/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/opportunities/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch | Agent | - |
| skills/organize/SKILL.md | Read, Glob, Grep | AskUserQuestion | Write | Bash | - | - | - |
| skills/present/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/publish/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/qualify-opportunity/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/radar/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/radar-changelog-slice.cjs" *) | WebFetch | - | - |
| skills/reanalyze/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/room/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/rooms/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/scheduled-tasks/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch | - | mcp__tavily__tavily-search, mcp__mindrian-brain__brain_query |
| skills/scout/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | WebSearch | Task | mcp__tavily__tavily-search, mcp__mindrian-brain__brain_query, mcp__mindrian-brain__read_neo4j_cypher |
| skills/session-report/SKILL.md | - | - | - | - | - | - | - |
| skills/setup/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/skill/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | - | - |
| skills/snapshot/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/speakers/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/splash/SKILL.md | - | AskUserQuestion | - | Bash | - | - | - |
| skills/stance/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/status/SKILL.md | Read | AskUserQuestion | - | Bash(node scripts/mos-status.cjs:*) | - | - | - |
| skills/trending-to-absurd/SKILL.md | Read, Glob | - | Write | Bash | - | - | - |
| skills/update/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/vault/SKILL.md | Read, Glob | AskUserQuestion | Write | Bash | - | Task | - |
| skills/visualize/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| skills/wiki/SKILL.md | Read | AskUserQuestion | - | Bash | - | - | - |
| agents/dominant-design-researcher.md | Read | - | - | - | WebSearch | - | mcp__tavily__tavily-search, mcp__tavily-mcp__tavily-search |
| agents/research-lane-analyst.md | Read | - | - | - | - | - | - |
