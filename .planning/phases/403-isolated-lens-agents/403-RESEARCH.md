---
phase: 403
kind: research (EGM elephant)
date: 2026-11-27
base: work/405-desktop at 63f3b303d (worktree ~/dev/MindrianOS-Plugin-405)
marks: PROVEN = read in a file or run here. CITED = doc or planning file. GUESS = inference. UNVERIFIED = not run.
rule: every code fact has a file and a line. No test suite was run. No probe was run.
update: 2026-11-27 resolve step added R-17 to R-24 and corrected R-3, R-5, R-10, R-12 and summary item 7 (each correction is marked "r2").
---

# Phase 403 RESEARCH

## Summary

1. All 17 agents set `model: inherit` and 0 set `omitClaudeMd` (R-1). The K5 probe was never run (R-2).
2. In all 17 agents the first `# ---` comment line sits after `tools:` and before `connector:`, the layer keys and the 4 job keys (R-3). So the host reads `tools:` today and drops everything after the comment line. After F1, those keys become host-read.
3. Test S7 of tests/test-400-job-sentences.cjs freezes every agent byte for byte against commit c1e496ae8, except the 4 job lines (R-4). Any new frontmatter line fails it. Plan A must re-base it.
4. `_dispatchFanOut` in lib/core/chain-executor.cjs dispatches no agent (R-6). The 400.1 K8 sentence "5 lens-worker calls ... through `_dispatchFanOut`" cannot work as written.
5. The repo has a written doctrine against repurposing an agent (R-8). A merge into one lens-worker goes against it.
6. Merging 8 narrow agents saves about 400 tokens per session (R-9). `omitClaudeMd` saves [measured on the owner's machine; not recorded] per spawn (R-10). Isolation is the large lever; the merge is a small one.
7. (r2) The planning rule "subagents cannot spawn subagents" is wrong for Claude Code today. Source of the correction: the official sub-agents doc, read through a summarizing fetch (CITED, exact quote UNVERIFIED), plus one host observation in this step (R-23, PROVEN for a general subagent that holds the Agent tool). Still UNVERIFIED: a spawn by a plugin agent with a `tools:` list, and the merged chat. No 403 design choice depends on nesting.
8. 400.2.1 edits no agent file in its draft scope (R-14). The overlap with 403 is commands/persona.md, not agents/.

## R-1 Agent inventory (PROVEN)

17 files in agents/, 2,478 lines. Each sets `model: inherit` at line 4 or 9. `grep -rn omitClaudeMd agents` gives 2 hits, both comments: agents/dominant-design-researcher.md:8 and agents/research-lane-analyst.md:8.

| Agent | Lines | Description chars | tools (frontmatter) | Wired or excluded (connector) | Class for 403 |
|---|---|---|---|---|---|
| chain-step-reviewer | 156 | 232 | Read (:7-8) | excluded (:33-35) | narrow, structured data |
| meeting-perspective-extractor | 101 | 226 | Read | excluded | narrow, structured data |
| research-lane-analyst | 125 | 260 | Read (:11-12), allowed-tools mirror (:13) | excluded | narrow, structured data |
| vault-section-reviewer | 114 | 251 | Read | excluded | narrow, structured data |
| grant-reviewer | 198 | 228 | Read, Glob | wired (agent:grant-reviewer) | narrow, structured data |
| analogy-query-fetcher | 126 | 305 | mcp__tavily__tavily-search, WebSearch, Read | excluded | approved-query fetcher |
| competitor-watch-fetcher | 101 | 246 | same as above | excluded | approved-query fetcher |
| dominant-design-researcher | 166 | 356 | Tavily, WebSearch, Read (:12), allowed-tools mirror (:17) | excluded | approved-query fetcher |
| investor | 148 | 122 | brain_ask, brain_search, pinecone, Read | wired | Brain reviewer |
| grading | 217 | 118 | brain_ask, brain_search, Read | wired | Brain reviewer |
| brain-query | 98 | 121 | brain_ask, brain_search, pinecone, Read | wired | Brain reader |
| persona-analyst | 208 | 110 | Read, Write, Glob, WebSearch, WebFetch, brain_search, brain_query | wired | hat reader (frozen, 400.2) |
| research | 110 | 116 | Tavily, Brain, Read, Write | wired | writer |
| opportunity-scanner | 123 | 116 | Read, Write, Glob, Bash, WebSearch, Tavily | wired | writer |
| framework-runner | 263 | 122 | Read, Write, Bash, Glob | excluded | the only methodology writer |
| larry-extended | 174 | 120 | none (inherits all); skills at :6-10; mcpServers at :13 | excluded | main-thread agent (settings.json:2) |
| reverse-salient-agent | 50 | 146 | none (inherits all); skills at :12 | wired | Larry sibling |

Sources: `awk` over each frontmatter (this session); data/connector-registry.json `connectors` holds 8 `agent:` rows (brain-query, grading, grant-reviewer, investor, opportunity-scanner, persona-analyst, research, reverse-salient-agent); the other 9 agents are excluded. Description total: 3,195 characters.

## R-2 K5 probe status (PROVEN not run)

400.1-RESEARCH.md:140-154 gives the probe design and marks it "not run here". No file under .planning/ or tests/ records a run (grep for CANARY-403: 0 hits outside 400.1-RESEARCH.md). Host facts that are CITED:
- `tools:` is honored on plugin agents: PROVEN by a host transcript of mos:meeting-perspective-extractor (400.1-RESEARCH.md:143-144).
- `omitClaudeMd` is supported for plugin agents from Claude Code 2.1.271 and ignored for the main-session agent (400.1-RESEARCH.md:142; claude-code-guide read of code.claude.com/docs/en/sub-agents, 2026-11-27).
- `omitClaudeMd` drops the user, project and local CLAUDE.md; managed policy files still load. The doc does not say whether auto memory (MEMORY.md), rules files or output styles are dropped (same read; NOT IN DOCS).
- The field `memory` is persistent agent memory (scopes user, project, local under agent-memory/<name>/), not auto memory (same read). It does not answer the MEMORY.md question.
- data/capability-ledger.json:511-517 holds the row `omitclaudemd-agent-frontmatter` with `status: dormant` and destination agents/research-lane-analyst.md.

## R-3 Frontmatter position of the keys (PROVEN)

The host closes frontmatter at the first `---` it finds (400.1-RESEARCH.md finding F1, rule A1 ASSUMED from 3 host records). Position of the first `# ---` line per agent, from `awk` in this session:

| Agent | tools at | first `# ---` at | keys after it (host does not read them today) |
|---|---|---|---|
| chain-step-reviewer | 7 | 9 | connector (:33), layer (:36), job keys (:38-41) |
| meeting-perspective-extractor | 7 | 9 | connector (:21), job keys (:26-29) |
| vault-section-reviewer | 7 | 9 | connector (:24), job keys |
| research-lane-analyst | 11 | 15 | connector (:24), job keys |
| grant-reviewer | 7 | 12 | connector (:21), job keys; hitl_shape at :10 is before it |
| dominant-design-researcher | 12 | 22 | connector (:31), job keys |
| larry-extended | none | 27 | connector (:28), hitl_shape (:31), job keys |
| all other 10 | 7 or 12 (r2: reverse-salient-agent has no `tools:`; its line 12 is `skills:`) | 9 to 31 | connector and job keys; hitl_shape in 6 of them |

Consequence (PROVEN by position): a line `omitClaudeMd: true` written directly under the `tools:` list is read by the host today, before F1. Consequence (CITED, 401-F1-PLAN-staged.md:165 and README "Measured baseline"): F1 rewrites each `# --- x ---` line to `# == x ==`; after F1 the host also reads `connector:`, `layer:`, `hitl_shape:` and the job keys. Whether unknown keys cause a host warning is UNVERIFIED; tests/test-391-agent-tools-naming.cjs:279-280 holds the supported-key set and prints unknown keys as a Tier B report only.

## R-4 Test S7 freezes the agent files (PROVEN)

tests/test-400-job-sentences.cjs:127 `const BASE = 'c1e496ae8';` and :174-190 (leg S7): the agent count must be 17 (:176), each agent must hold exactly 4 job lines, and `kept.join('\n') !== base` fails the leg when the file differs from `git show c1e496ae8:<file>` by anything other than the 4 job lines (:187-188).

Consequences:
- F1 changes 1 line in each agent, so F1 must re-pin S7. The staged F1 plan names the re-pin rule "(c) a byte compare with an older copy of a changed file" (401-F1-PLAN-staged.md:211) but does not name S7 by file. GUESS: the F1 executor finds it in the sweep.
- Plan A adds 1 line to each chosen agent: S7 fails again. A new agent (Plan B) changes the count 17 to 18: S7 fails at :176.

## R-5 Other pins on the agent files (PROVEN)

| File and line | What it pins | Moved by |
|---|---|---|
| tests/test-391-agent-tools-naming.cjs:46-60 `APPLIED_TOOLS` | the exact tools list of 13 agents | a merge or a tools change |
| tests/test-391-agent-tools-naming.cjs:86 `KEEP_ALLOWED_MIRROR` | dominant-design-researcher and research-lane-analyst keep `allowed-tools` | a merge of those two |
| tests/test-361-agent-contract.cjs (header :6) | frontmatter and body contract sentences of dominant-design-researcher | a merge of that agent |
| tests/test-363-runner-contract.cjs:365-411 (leg K7) | research-lane-analyst is Read-only, excluded, no shape, input and output contract | a merge of that agent |
| tests/test-347-layer-graph-declaration.cjs:94 | chain-step-reviewer declares `layer: graph` | a merge of that agent |
| tests/test-347-reviewer-honesty.cjs (behaviour 1, :85) and lib/core/chain-step-dispatcher.cjs:447 | the dispatch directive: agent name `chain-step-reviewer` and a null verdict. (r2) It does not pin the return shape; no test holds `criteria_checked` (grep). | a rename |
| tests/test-363.1-agent-isolation.cjs:36-60 | no agent declares `isolation: worktree` | none in this design |
| data/harness-manifest.json `runtime_surfaces` | digest of agents/larry-extended.md (and chain-executor.cjs) | an edit of larry-extended |
| data/subagent-dispatch-grants.json (rows for file-meeting :111, vault :124, find-analogies :137, dominant-designs :150, scout :98) | the Agent or Task pre-approval per command and its `dispatch_shape` text | a rename of a dispatched agent |
| commands/file-meeting.md:407, commands/vault.md:222, commands/find-analogies.md:226, commands/scout.md:174 and :203, commands/dominant-designs.md:137, commands/grade.md:138 | `subagent_type:` literals with the bare agent name | a rename |
| (r2) more `subagent_type` literals: commands/persona.md:172, :232, :352 (persona-analyst); commands/trending-to-absurd.md:95-108 (persona-analyst); commands/act.md:455, :467 and commands/mos-reason.md:178 (framework-runner); commands/deep-grade.md:137. commands/research.md:502 names no literal (prose only). | dispatch prose | a rename |
| tests that grep `subagent_type` (9 files, among them test-265-dispatch-shape-explicit.cjs, test-265-scout-competitor-fanout.cjs, test-361-command-contract.cjs, test-363-command-contract.cjs) | dispatch prose of commands | a rename |

Reference counts (grep -l per folder, this session): chain-step-reviewer tests 6, meeting-perspective-extractor tests 2, research-lane-analyst tests 4, vault-section-reviewer tests 2, grant-reviewer tests 2, dominant-design-researcher tests 6, analogy-query-fetcher tests 2, competitor-watch-fetcher tests 2. Total for the 8 narrow agents: 26 test files, plus 7 command files, 5 data files.

## R-6 The chain fan-out dispatches no agent (PROVEN)

lib/core/chain-executor.cjs:380-412 `_dispatchFanOut`: it builds `callParams` with `dispatchCell: function () { return Promise.resolve({ stance: 'supports', evidence: [], confidence: 1 }); }` (:391-393) and comments "A translation-only cell dispatch: no research/web leg, no per-cell model call -- the declared fan-out is a routing shape" (:386-390). The default `fanOutFn` is `runCellFanout` of lib/core/bono/cell-fanout.cjs (:362-368). lib/core/bono/cell-fanout.cjs:126-145 `defaultDispatchCell` makes a web call for a hat and derives a stance from the evidence count; it calls no model and no agent.

Consequence: no Node code in the plugin starts a Claude subagent. Every real agent run is started by the main thread through the Agent tool, from command prose (for example commands/grade.md:138, commands/deep-grade.md:136-141). The 400.1 K8 pilot line "5 lens-worker calls in framework-step mode, 1 per step, through `_dispatchFanOut` (chain-executor.cjs:380)" (400.1-RESEARCH.md:196, repeated in 04-mos-orchestration-theo-recipes.md:108) describes a mechanism that does not exist.

The independent reviewer on a chain step is already honest about this: lib/core/chain-step-dispatcher.cjs:440-453 returns `requires_host_dispatch: true`, `dispatch.agent: 'chain-step-reviewer'` and `verdict: null`. The identity guard in lib/core/chain-executor.cjs:628-668 refuses a verdict whose `reviewer_id` equals the worker or is absent.

## R-7 Existing review and panel patterns (PROVEN)

| Pattern | Where | Rounds | Synthesizer | Convergence |
|---|---|---|---|---|
| grade --full | commands/grade.md:102-157 | 1 | the main thread writes one review | none |
| deep-grade | commands/deep-grade.md:106-160 | 1 (4 fan-out agents plus 1) | main thread | none |
| grade-grant reviewer panel | commands/grade-grant.md:118, :192; lib/core/eureka/grade-grant-examine.cjs:50-53, :138; lib/core/bono/reviewer-governance.cjs:197, :262 | 1 panel plus 1 consolidator | grant-reviewer in consolidator role | none |
| file-meeting perspectives | commands/file-meeting.md:23, :407 | 1 (5 extractors) | main thread | none |
| persona deep run | commands/persona.md; scripts/persona-hats.cjs (400.2) | produce, handles, read, Blue, optional second reading | Blue agent plus the door `merge` | one follow-up pass only (400.2-DESIGN.md:315) |
| tension map | lib/core/synthesizers/tension-map.cjs:74 `synthesizeTensionMap` | n/a | deterministic, opposing lens pairs | n/a |
| review contract | lib/core/review-contract.cjs:202 `buildDenylist`, :367 `checkReview` | n/a | n/a | a code check of a grade body |

No module or skill holds finding ids, settled or fixed state, a clean-round rule or a round cap (grep for "clean round", "two clean", "review loop": 0 hits in lib, scripts, skills, commands). The convergence rules exist only in the external EGM plugin (~/.claude/plugins/marketplaces/egm/skills/egm-review-loop, cited by 01-egm-mechanisms.md:105-113). That plugin is not part of the MindrianOS package.

## R-8 The sibling doctrine (PROVEN)

agents/chain-step-reviewer.md:10-32 (comment block inside frontmatter): "A NEW SIBLING agent, never a repurposed agent (mirrors the vault-section-reviewer.md / meeting-perspective-extractor.md / grant-reviewer.md precedent already recorded in this repo)". The reason it gives: "Forcing this job onto framework-runner (or onto vault-section-reviewer / meeting-perspective-extractor, whose vocabularies are section-classification and extraction-perspective, not acceptance-criteria review) would corrupt a working agent for no gain". commands/scout.md:175-179 calls competitor-watch-fetcher "a purpose-built read-only sibling" by the same precedent.

## R-9 Saving of a merge (PROVEN measure, GUESS on host cost)

Agent descriptions load into the Agent tool listing of every session (GUESS: the listing holds name plus description for each agent; 02-mos-surface-audit.md:68 lists the same byte figures). Total for 17 agents: 3,195 characters. The 5 structured-data workers hold 1,197 characters; the 3 fetchers 907. One merged worker of about 250 characters for each group saves about 1,600 characters, about 400 tokens per session (bytes / 4 rule, 400.1-RESEARCH.md:7). Agent bodies load only on a spawn, so a merge saves no body bytes per session.

## R-10 Saving of omitClaudeMd (PROVEN size, GUESS on what loads)

On the owner's machine (wc -c, this session): ~/.claude/CLAUDE.md [measured on the owner's machine; not recorded]; ~/.claude/projects/<home slug>/memory/MEMORY.md [measured on the owner's machine; not recorded] (r2: [measured on the owner's machine; not recorded] at the resolve step; the file grows); the project CLAUDE.md of this repo 25,173 B plus 4 includes 10,392 B. A subagent run in a room loads the user CLAUDE.md and the MEMORY.md of the cwd project (400.1-RESEARCH.md:144, PROVEN for one transcript). GUESS: the memory folder for a room cwd is a different slug, so its size depends on the room. One 400.2 deep run is 16 to 28 agent runs (400.2-OWNER-REVIEW.md:289). At [measured on the owner's machine; not recorded] a run, a deep run carries [measured on the owner's machine; not recorded] of instruction text (16 to 28 times the value of one run). This is an estimate until the K5 probe measures it.

## R-11 The review-contract denylist reads agent names (PROVEN)

lib/core/review-contract.cjs:173-192 `readAgentNames` reads the `name:` line of every agents/*.md at each call; :202 `buildDenylist` builds forbidden terms from them. A new agent name enters the denylist of grade reviews with no edit. A removed agent name leaves it. Callers: scripts/review-contract-hook.cjs, scripts/check-review-contract.cjs, lib/mcp/tools/views.cjs, scripts/doctor.cjs.

## R-12 Nested subagents (CITED)

claude-code-guide read of code.claude.com/docs/en/sub-agents (2026-11-27, summarizing fetch): nesting is allowed; the default depth is three layers below the main conversation; `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1` turns nesting off; forks cannot spawn forks. The doc does not say whether a plugin subagent can spawn. 01-egm-mechanisms.md:124 says "Cowork subagents cannot spawn subagents"; the program review copies that rule. For Claude Code it is out of date; for plugin agents it is UNVERIFIED. (r2) Verification state: doc CITED through a summarizing fetch, exact quote UNVERIFIED; one host observation in R-23.

Also CITED from the same read: subagents do not see the conversation history (only forks do); the Agent tool takes `model` as an alias only; `disallowedTools` works for plugin agents; an omitted `tools` inherits every tool.

## R-13 Contract v2 does not exist yet (PROVEN)

`ls lib/hmi/shape-contract-v2.cjs`: no such file. The v1 card is lib/mcp/gate-render.cjs:76 `SUPERSET_SCHEMA`, normalized at :286 `normalizeCard`; it has no shape field (405-DESIGN 3.12.2). The terminal shape list is lib/hmi/selector-dispatcher.cjs:347 `F_SUBSHAPES`. 405 builds v2 in slice 12 (Cut 2); 403 Plan B is in Cut 3 (E2E plan, Version cuts), so v2 exists before Plan B builds if the order holds.

## R-14 400.2.1 and the agent files (PROVEN from its sweep; GUESS on its plan)

400.2.1 has 0 plans and one source file, 400.2.1-SOURCE-QA-SWEEP.md (81 lines). Its "Required changes" (:68-75) touch `status`, `accept-persona`, the persona domain, a relevance floor, a pre-send screen for reader self-searches ("PreToolUse hook on WebSearch inside a hat run) or a contract change"), a delegated ruling value, and commands/persona.md. None names an agents/ file. 400.2 owner resolution-6 keeps agents/persona-analyst.md frozen (400.2-OWNER-REVIEW.md:197). OR-24 adds the 4 persona cards (commands/persona.md:146, :188, :288 and the stage list :9-18). GUESS: the only path from 400.2.1 into agents/ is sweep item 5 if the fix removes WebSearch from persona-analyst `tools:`.

## R-15 Dispatch from the main thread: names and grants (PROVEN)

Commands pass bare names (`subagent_type: grading`, commands/grade.md:138). data/subagent-dispatch-grants.json:1-163 holds 12 command rows; a command may not carry the Task or Agent token without a row (:3). A new command that dispatches a new agent needs a new row, reviewed by the navigator (the `reviewed_by` and `ratified_in` fields).

## R-16 Larry main-thread voice (CITED, unowned)

400.1-RESEARCH.md:93: main-thread larry-extended runs without the larry-personality skill in context. The study's open question names a Jev voice run "in 402 or 403" (:319). `omitClaudeMd` is ignored for the main-session agent (R-2), so Plan A does not change Larry's voice. Plan B does not edit larry-extended. GUESS: 403 has no voice risk; the voice run stays unowned.

## Not verified here

- The K5 probe (all legs). Owner time is not needed; an executor can run it with `claude -p` in a scratch folder.
- Whether the host warns on unknown agent keys after F1.
- Whether a plugin subagent can spawn a subagent.
- Whether a subagent sees the plugin skills listing or the SessionStart hook output (NOT IN DOCS).
- Every number of 400.1 on today's tree.

## R-17 A subagent with no omitClaudeMd gets the user CLAUDE.md and MEMORY.md (PROVEN, second record)

The resolve step ran as a subagent (general type, Claude Code 2.1.332, 2026-11-27). Its context held the user file ~/.claude/CLAUDE.md, the index ~/.claude/projects/<home slug>/memory/MEMORY.md and the project CLAUDE.md of the worktree with its 4 includes. This agrees with the plugin-agent record of 400.1-RESEARCH.md:143-144. It is not a plugin agent record and it says nothing about `omitClaudeMd`.

## R-18 404 r1 needs nothing from 403 (CITED)

.planning/phases/404-theo-recipes/404-DESIGN.md:29 "Fan-out to subagents (section 3.6). No dependency on the Phase 403 lens-worker." :146-148: the pilot plays each chosen attack as one F.2 step card in the main thread; "the edge 403 -> 404 is gone". :235 order table: "403 | none (3.6)". :18 (G3): the Desktop chat plays steps "with no helper agents". Consequence: a `framework-step` mode has no caller. 403 r2 removes it and writes no contract file for 404.

## R-19 No dispatching command has a fix step between review rounds (PROVEN)

data/subagent-dispatch-grants.json holds 12 command rows (:7 act, :20 persona, :33 grade, :46 deep-grade, :59 opportunities, :72 research, :85 mos-reason, :98 scout, :111 file-meeting, :124 vault, :137 find-analogies, :150 dominant-designs). A case-insensitive grep of these 12 command files for "second round", "next round", "re-review", "revise the", "fix and re", "rounds" gives 0 hits in each. Their `dispatch_shape` texts (:10 to :153) each describe one fan-out, no loop. Consequence: no command that dispatches agents today edits its target between rounds. The review loop has no fitting first adopter.

## R-20 grade-grant dispatches no agent (PROVEN)

commands/grade-grant.md:34-39 `allowed-tools`: Read, Write, Bash, Glob, AskUserQuestion. No Agent or Task token; `grep subagent_type commands/grade-grant.md` gives 0 hits; no grant row (R-19). lib/core/eureka/grade-grant-examine.cjs:46-54: the default reviewer cell dispatch "stays MECHANICAL by default" and gives a neutral stub unless findings are injected or "a live agents/grant-reviewer.md dispatch [is] wired in by the host command". No command wires it. So R-7 row "grade-grant reviewer panel" describes a routing shape, like R-6, not agent runs. Plan B also has no measured saving: it adds context (ASSUMED 2 to 4 KB per lens per round).

## R-21 grant-reviewer is not a narrow data agent (PROVEN)

agents/grant-reviewer.md:10-11 `hitl_shape: "F.8"` (before the first comment line at :12, so host-read today); :21-31 connector `connects_to_spine: true`; :33 `layer_why` "closing with an F.8 fork"; body roles: per-category reviewer and ruling consolidator over local room content (:40-52). It belongs to the class of investor, grading and persona-analyst. No command dispatches it today (R-20), so `omitClaudeMd` on it changes nothing now.

## R-22 Measured values at the resolve step (PROVEN)

`claude --version`: 2.1.332 (2.1.271 or later is needed for `omitClaudeMd`). `wc -c`: user CLAUDE.md [measured on the owner's machine; not recorded]; MEMORY.md of project `<home slug>` [measured on the owner's machine; not recorded]; repo CLAUDE.md 25,173 B; the 4 includes 944 + 3,156 + 949 + 5,343 = 10,392 B. MEMORY.md is a share of the sum of the 2 owner files, the value that R-10 states per spawn (share and sum: [measured on the owner's machine; not recorded]). The doc does not say that `omitClaudeMd` removes MEMORY.md (R-2), so the saving has two cases (403-DESIGN.md 3.3). A scratch cwd has no memory folder of its own; the probe needs a canary MEMORY.md in `~/.claude/projects/<scratch slug>/memory/` to measure this (ASSUMED path form, from the path of the owner file).

## R-23 Nested subagents: host observation (PROVEN, narrow)

The subagent of R-17 held the Agent tool in its tool list, with the host text "If you are the fork, execute directly" and a list of agent types it can start. So the host gives a general subagent the means to spawn. It did not spawn one in this step (no need), so a completed nested run is UNVERIFIED here. A plugin agent with `tools: [Read]` holds no Agent tool by its own list (400.1-RESEARCH.md:143: tools were Read, SubagentHandback, advisor). Correct rule for planning: "a subagent can spawn a subagent in Claude Code when its tool list holds the Agent tool (doc CITED: default depth 3; `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1` turns it off); a plugin agent with a narrow `tools:` list cannot; the merged chat has no agents at all". Files that still hold the old rule and are outside the 403 write area: .planning/research/2026-11-24-plugin-efficiency/01-egm-mechanisms.md:124.

## R-24 Insert positions and pins checked at the resolve step (PROVEN by read; no test run)

- First comment line after the last host-read list key (awk, this tree, before F1): chain-step-reviewer :9; meeting-perspective-extractor :9; vault-section-reviewer :9; research-lane-analyst :15 (`allowed-tools` at :13-14); analogy-query-fetcher :11; competitor-watch-fetcher :11; dominant-design-researcher :22 (`allowed-tools` at :17-21); investor :12; grading :11; persona-analyst :15; grant-reviewer :12 (after `hitl_shape` :10).
- F1 is not on this tree: the `# ---` lines are present; no tests/test-401-* file exists; the 401 documents name no test "test-401-frontmatter-split" (grep).
- .gitignore:97 `.planning/*` (:98 keeps .planning/debug/). A test in tests/ that reads another .planning/ file fails on a clean clone.
- tests/test-400-job-sentences.cjs: :164 S6 `STANDALONE.length, 12`; :176 S7 `agents.length, 17`; :178 one regex for the job keys; :185 count `!== 4`; :186 `git show BASE:<rel>` (throws for a file absent at c1e496ae8); :187 byte compare; :306 totals `skills: 12, agents: 17`; :367 `skills 12/12, agents 17/17`. tests/test-400-job-sentence-lib.cjs:279 the same string. tests/test-400-review-lists.cjs:265-266 `sentences-standalone-skills: 12`, `sentences-agents: 17`.
- tests/test-400-description-budget.cjs:14 `BASE = 'c1e496ae8'`; :56-72 the fixture is written from the base only; :111 the disk file set must equal the fixture set; :115 total not above the base total. 401-DESIGN.md:216 defines a set-minus rule (S5-B1) for retired files; a new file needs the mirror rule.
- tests/test-391-agent-tools-naming.cjs:46-60 `APPLIED_TOOLS` 13 rows; :348 `ruleA13(tl, ALLOWED_BEFORE[name] || [])`; :355 `n !== 13`; :279-280 `SUPPORTED` holds `omitClaudeMd`.
- tests/test-265-capability-ledger-schema.cjs:41 status enum: dormant, adopting, shipped, superseded, no-op.
- lib/hmi/shape-f8-renderer.cjs:40 `MAX_TOGGLE_N = 4` (overflow pages); :129-131 `recommended: null`, `freeTextOffered: false`. 405-DESIGN.md 3.12.2: `recommended` null for multi; `closed_vocab` true for F.0; F.0 `shape_fields` `{reject_requires_reason, parent_decision_id}`; F.8 `shape_fields` `{confidence_by_option}`.
- lib/core/chain-executor.cjs:392-394 is the stub `dispatchCell` (R-6 said :391-393).
- tests/test-363-runner-contract.cjs:372-373 and tests/test-361-agent-contract.cjs pin the tools of research-lane-analyst and dominant-design-researcher; neither pins the full key set, so one added top-level key does not fail them (read only; UNVERIFIED by a run).
- dist/ holds BUNDLE-VERSION.json, README.md, generic-claude-dir, zed; dist/generic-claude-dir has no agents folder.
