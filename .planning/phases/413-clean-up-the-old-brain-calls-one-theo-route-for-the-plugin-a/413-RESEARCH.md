---
phase: 413
kind: research
role: Elephant (EGM)
date: 2026-12-15
base: main at 22c957064 (Phase 412 plans 05 to 20 not built yet)
canon_parts: [8, 11, 12]
---

# Phase 413 RESEARCH: every Brain and Theo call path, the retired names, the dead guard rules

Rule for this file: every fact has a file and line. A fact I did not see in code is marked GUESS. I ran no test suite (the machine is loaded). I called no Theo tool. I read 3 Theo tool schemas through ToolSearch only.

## 0. The short picture

1. The plugin registers 2 MCP servers and no more: `mindrian-os` and `mindrian-brain` (.mcp.json:3-12). It does not register `theo` or `theo-context`.
2. `theo` and `theo-context` are the owner's own user-level servers (~/.claude.json mcpServers: `theo` = stdio `node /home/jsagi/Theo/dist/index.js`; `theo-context` = http `https://theo-context.onrender.com/mcp`). A plugin user does not have them. GUESS: a plugin user has no `theo` key unless they add it by hand.
3. Every plugin path to Theo ends in one function: `callTool()` in lib/core/brain-client.cjs:452, which POSTs to `https://theo-mcp.onrender.com/mcp` (brain-client.cjs:41). The model reaches it through the `mindrian-brain` shim (6 tools, scripts/mindrian-brain-mcp-client.cjs:288-449). Library code reaches it directly.
4. The Part 8 PreToolUse hook matcher (hooks/hooks.json:208) and the PostToolUse sanitizer matcher (hooks/hooks.json:340) still cover the owner's `theo`, `theo-context`, the claude.ai Theo connectors, the retired `pws-brain-mcp` and `claude_ai_PWS_Brain`, and any `<server>__brain_*` name. OR-413-3 puts Theo and theo-context out of Part 8 scope.
5. Since quick 261215-q02 the guard only logs. One switch (`RUNTIME_BLOCKS = false`, lib/core/part8-disposition.cjs:45) decides every refusal; only class `write_blocked` still refuses (part8-disposition.cjs:54).
6. Two face mods call Theo by the owner-only server name `mcp__theo__*`: the shipped `ui/mos-face` and the stale copy `~/dev/mos-face-mod`. The workspace mod calls a tool the shim does not have, so its one lookup fails today.

## 1. Call paths

### 1.1 Servers and the wire

| Item | Fact | Where |
|---|---|---|
| Plugin MCP servers | `mindrian-os` (scripts/mindrian-mcp-server.cjs), `mindrian-brain` (scripts/mindrian-brain-mcp-client.cjs) | .mcp.json:3-12 |
| Shim tools | exactly 6: brain_ask, brain_query, brain_schema, brain_search, brain_stats, brain_write (`grep -c "server.registerTool("` = 6) | scripts/mindrian-brain-mcp-client.cjs:288, 377, 397, 411, 428, 441 |
| Shim back end | `const brainClient = require('../lib/core/brain-client.cjs')` | mindrian-brain-mcp-client.cjs:98 |
| Wire origin | `MINDRIAN_BRAIN_URL` or `https://theo-mcp.onrender.com` | brain-client.cjs:41 |
| One wire door | `async function callTool(toolName, args, opts)`; Part 8 belt is its first step | brain-client.cjs:452-460 |
| bin forwarder | 8-line file that only requires scripts/mindrian-brain-mcp-client.cjs; "Kept for one release" since Phase 369.1 | bin/mindrian-brain-mcp-client.cjs:1-8 |
| mcp-server-brain/ | NOT code. Untracked (`git ls-files` empty), not ignored (`git check-ignore` empty), 50 MB: node_modules, package-lock.json and a `.env` (not read) | directory listing |

### 1.2 In-process callers of callTool (library code, no model in the loop)

All go to theo-mcp.onrender.com by bare tool name. Guard rule applied: the callTool belt (classify, then `_part8Disposition`, brain-client.cjs:1168), which now sends and logs (site `calltool`) except write_blocked (brain-client.cjs:513, 1173).

| Caller | Theo tool | Arguments | Where |
|---|---|---|---|
| brain-client ask() | brain_ask | {question[, shape]} | brain-client.cjs:2504 |
| brain-client askOp() | brain_ask | {op, params} | brain-client.cjs:2618 |
| brain-client query() | brain_query | {cypher, params} | brain-client.cjs:918 |
| brain-client search() | brain_search | {query, namespace, topK} | brain-client.cjs:1517 |
| brain-client schema() | brain_schema | {} | brain-client.cjs:1609 |
| brain-client stats() | brain_stats | {} | brain-client.cjs:2630 |
| brain-client write() | brain_write | {cypher}, refused (write_blocked) | brain-client.cjs:3035; guard part8-egress-guard.cjs:3084 |
| normalizeFrameworkName() | normalize_framework_name | {raw} | brain-client.cjs:3066-3067 |
| loopSearch() | search | {query, topK} | brain-client.cjs:3076-3077 |
| discoverStructure() | discover_structure | {framework_name} | brain-client.cjs:3152 |
| feeds_into_chains, orchestration_readiness, recommend_chain (2) | as named | handle args | brain-client.cjs (grep `callTool('`) |
| brain-prewarm, doctor class-m smoke | theo_health | {} | lib/core/brain-prewarm.cjs:190; lib/core/doctor/class-m-brain-smoke.cjs:250 |
| research-planner sr-steps | framework_step | {framework} | lib/core/research-planner/sr-steps.cjs:89 |
| strategy taxonomy-climb | taxonomy_ladder | args | lib/core/strategy/taxonomy-climb.cjs:157 |
| dominant-design theo-structure | framework_step, framework_techniques, case_story | {framework} or {framework_name} | lib/core/dominant-design/theo-structure.cjs:68, 77, 317 |
| verification-stamp | find_connections | {from, to} | lib/core/verification-stamp.cjs:14 |
| refresh-framework-names | command_neighborhood, vocabulary_snapshot | {command} | scripts/refresh-framework-names.cjs:287 |
| canon-release (room word, F.8 consent) | normalize_framework_name | {raw[, intent, section, perspective]} | lib/core/research-planner/canon-release.cjs:56, 145, 346 |

24 files call `callTool(` (grep of lib and scripts, test files and built .next chunks included in that count). Literal tool names across them: brain_query 5, theo_health 4, find_connections 4, taxonomy_ladder 3, brain_ask 3, search 2, recommend_chain 2, command_neighborhood 2, brain_stats 2, brain_search 2, and 1 each for vocabulary_snapshot, orchestration_readiness, normalize_framework_name, method_recipe, framework_step, feeds_into_chains, discover_structure, brain_write, brain_schema.

None of these names is in the 8 `operational` rows of data/theo-tool-classes.json (room_bind, graph_write, gate_render, gate_answer, chain_run, suggest_next, context_assemble, claim_write). Measured with a python read of the table: 65 content, 8 operational, 0 auth.

### 1.3 Model-facing calls (the model calls an MCP tool)

| Route | Server | Guard rule today | Where |
|---|---|---|---|
| `mcp__plugin_mos_mindrian-brain__brain_*` | plugin shim | PreToolUse hook classify, then log; then the same classify again inside callTool, then log (2 lines per would-be refusal) | hooks/hooks.json:208; brain-client.cjs:452 |
| `mcp__theo__*` | owner's stdio Theo | PreToolUse hook classify, then log only | hooks/hooks.json:208 |
| `mcp__theo-context__*` | owner's http theo-context | PreToolUse hook classify, then log only | hooks/hooks.json:208 |
| `mcp__claude_ai_Theo*__*` | claude.ai connectors | same | hooks/hooks.json:208 |
| `mcp__pws-brain-mcp__*`, `mcp__claude_ai_PWS_Brain__*` | retired, no live server | same | hooks/hooks.json:208 |
| any `mcp__<x>__brain_<y>` | any server | same | hooks/hooks.json:208 |

The hook itself: scripts/part8-egress-guard-hook.cjs, 749 lines. It runs a parent process and a `--inner` child under a 5000 ms budget (runParent, part8-egress-guard-hook.cjs:666-715, through lib/core/hook-deadline.cjs). Its unique duties, which callTool does not do: the room-local telemetry queue row (bestEffortRecord, part8-egress-guard-hook.cjs:390; drained at Stop by scripts/part8-egress-telemetry-drain.cjs) and the paste cut planning for model-typed text (part8-egress-guard-hook.cjs:521-525). With the switch off, every `block(...)` exits 0 without stderr (part8-egress-guard-hook.cjs:238-259), so the F.1 gate text it renders on ambiguous (part8-egress-guard-hook.cjs:626-646, lib/hmi/part8-egress-gate.cjs) is built and then thrown away.

### 1.4 The face mods

| Mod | Ships? | Call | Server | Arguments | Guard rule | Where |
|---|---|---|---|---|---|---|
| ui/mos-face (source) to lib/mos-face/dist (built) | Yes. hooks/mos-face.json loads `../lib/mos-face/dist/register.js` | brain_ask, shim first | plugin shim | {question} (framework, problem type, optional 240-char excerpt) | hook + callTool, log only | ui/mos-face/hooks/advice.ts:311, 314, 387-391 |
| same | | brain_ask, fallback | `mcp__theo__brain_ask` (owner-only server) | {question} without excerpt (PROPOSALS.shimOnlyExcerpt true) | hook, log only | advice.ts:312-314; hooks/proposals.ts:9-12, 29-32 |
| same | | chapter search | `mcp__theo__search` (owner-only) | {query: one closed handle, topK: 12} | hook, log only | advice.ts:293-298 |
| same | | Theo-call counter (display only, no call) | regex `^mcp__(theo\|theo-context\|claude_ai_Theo-Claude\|plugin_mos_mindrian-brain)__` | n/a | n/a | ui/mos-face/hooks/register.tsx:147-160 |
| built copy | | same 3 calls | | | | lib/mos-face/dist/advice.js:236, 249-250, 312 |
| ui/mindrian-workspace-mod | No. Dev-only, `--plugin-dir` (README.md:127, OQ-12) | framework_techniques | `plugin:mos:mindrian-brain` (src/runtime/ids.ts:8) | {framework: handle}, sent only when the handle is an exact canon member | none reached: the shim has no such tool | src/registrars/pane.tsx:148-166; src/pane/think/lookup.ts:40-48 |
| ~/dev/mos-face-mod | No. Plain folder, untracked in the home repo (`git ls-files` empty), not a git repo of its own; last loaded as `mos-face@inline` (~/.claude.json usage counter, usageCount 0) | brain_ask then `mcp__theo__brain_ask` | shim then owner-only | {question} | hook | ~/dev/mos-face-mod/hooks/advice.ts:208, 230 |
| same | | `mcp__theo__search` | owner-only | {query: up to 8 words of the person's prompts, topK 12} | hook | ~/dev/mos-face-mod/hooks/advice.ts:191-195 |

Facts that decide the face mod change:
- The workspace mod lookup is broken now. Its own probe says so: "The guarded Brain shim registers only the six tools above. A framework_techniques call through it comes back as an unknown tool" (ui/mindrian-workspace-mod/scripts/gate-probe.cjs:259; README.md:130).
- Theo's `framework_techniques` resolves aliases itself: "The name is resolved through aliases first and the canonical name is returned as framework ... An unknown name refuses inside a success" (mcp__theo__framework_techniques schema, read through ToolSearch). So a rough name needs no separate normalize call; an unknown name is a clean empty answer.
- Theo's `brain_search` returns the same rows as `search`: "each chunk with chapterId, section, relevance score and a 200-character snippet" (mcp__theo__brain_search schema). The shim already exposes brain_search (mindrian-brain-mcp-client.cjs:411-426). GUESS: the shim's JSON text keeps `rows[].chapterId` unchanged (smartSearch passes the result through, brain-client.cjs:1538-1559); a test must prove it.
- The two normalize tools differ: Theo takes `{raw}` (maxLength 256); theo-context takes `{framework}` with pattern `^[A-Za-z0-9 '(),.\/-]+$` (ToolSearch schemas). The guard row knows only `{raw}` (part8-egress-guard.cjs:1066).
- ~/dev/mos-face-mod/hooks is a strict subset of ui/mos-face/hooks by file name (diff: ui/mos-face adds face-events, focus, gauge, job, jobs, overview, paths, proposals, sent, status, theo-face, tree). The 2026-10-21 handoff calls it a "Stable backup ... plain copy, not a git repo yet" (memory project_mos_face_mod_and_brand_skills_2026_10_21.md). Phase 380 shipped the mod inside the plugin (lib/mos-face, scripts/build-mos-face.cjs:8-10).

## 2. Retired names still referenced

Counted with `grep -rIE` over the repo, excluding node_modules, .planning, .git, .claude, dist, .next.

| Name | Occurrences / files | Live code and data (not tests, not dated docs) |
|---|---|---|
| `pws-brain-mcp` | 197 / 74 | hooks/hooks.json (2), lib/core/brain-response-sanitize.cjs (2), data/theo-tool-classes.json:14 (`retired_servers`), data/capability-ledger.json (1), lib/core/enrichment-queue.cjs (1), lib/core/doctor/class-m-brain-smoke.cjs (1), lib/mcp/brain-composition-census.cjs (3), scripts/part8-real-calls-extract.cjs (5), tools/401/measure.cjs (1), CLAUDE.md (1, Technology Stack row), commands/doctor.md (1), skills/doctor/SKILL.md (1) |
| `claude_ai_PWS_[Bb]rain` | 10 / 4 | lib/core/brain-response-sanitize.cjs:151 (1); the rest in tests/test-396-* and tests/fixtures/392-part8-replay/route-matrix.json |
| generic `[A-Za-z0-9_-]+__brain_[a-z0-9_]+` | 11 / 6 | hooks/hooks.json:208, 340; brain-response-sanitize.cjs:151; scripts/part8-real-calls-extract.cjs (2) |
| `neo4j-brain` | 25 / 16 | agents/brain-query.md:34, agents/grading.md:35, agents/investor.md:35, agents/research.md:39 (comments); skills/brain-connector/SKILL.md:33, 198; references/brain/*; lib/core/brain-client.cjs:15 (comment); scripts/seed-brain-commands.cjs:310 |
| `pinecone-brain` | 29 / 11 | agents/brain-query.md:10, agents/investor.md:10, agents/research.md:17 list `mcp__pinecone-brain__search-records` in `tools:`; brain-query.md:62 and research.md:68 tell the model to fall back to it |
| Pinecone code | | brain-client.cjs:1523-1530 (RESOURCE_EXHAUSTED check), :1545-1556 (smartSearch Neo4j fallback); shim describes brain_search as "Semantic search over the teaching graph" (mindrian-brain-mcp-client.cjs:414), while Theo says "KEYWORD SEARCH, not similarity search" |
| shim-era `mcp__theo__` | 198 / 47 | lib/core/part8-egress-guard.cjs, lib/core/brain-response-sanitize.cjs, scripts/brain-response-sanitize-hook.cjs, scripts/part8-egress-guard-hook.cjs, scripts/part8-real-calls-extract.cjs, scripts/check-theo-mcp-exposure.cjs, ui/mos-face (3 call sites), lib/mos-face/dist (3) |
| `mcp__theo-context__` | 41 / 9 | guard and sanitizer comments and the matcher |
| `claude_ai_[Tt]heo` | 19 / 8 | matcher, sanitizer, guard comments, ui/mos-face/hooks/register.tsx:147, 159 |
| `bin/mindrian-brain-mcp-client` | 12 src, 28 test, 18 doc files | forwarder only (bin/mindrian-brain-mcp-client.cjs:4-5) |

Agents and skills tell the model nothing about `mcp__theo__*` (grep of agents, skills, commands: no hit).

Ruling conflict to note: the 2026-11-18 owner ruling (quick 261118-q35, CLAUDE.md Technology Stack row) says "retired means blocked, not ignored" for pws-brain-mcp. OR-413-2 ("do not block anything") and the 413 scope draft (remove pws-brain-mcp from matchers) supersede it. The CLAUDE.md row must change with the code.

## 3. Guard rules that are dead weight under the log-only switch

"Dead weight" here means: the rule changes only the label on a disclosure line, never what is sent. The verdict still feeds 4 readers, so a rule is dead only when none of them needs it:
(a) the disclosure line (part8-disposition.cjs:26-29);
(b) the room telemetry row (hook only, section 1.3);
(c) in-process readers that act on a verdict themselves: canon-release.cjs:145-146, 346-351 (requires `allow` + `navigator_released`, else it refuses), and the readers the q02 summary lists (grill-engine, agentshield-scanner, huji scripts; I did not open them);
(d) the brain_write refusal (part8-egress-guard.cjs:466, 3084).

| Rule | Where | Effect now | Dead? |
|---|---|---|---|
| `TYPED_READ_TOOLS.normalize_framework_name` admits `raw` only when it is already canonical | part8-egress-guard.cjs:1066 | Every rough name logs `ambiguous` (RCA root cause 1). canon-release does not need it: the release arm 3c runs after it and before the generic arm (part8-egress-guard.cjs:3155-3158, 3169) | Yes. Delete the row; the generic content arm then decides `{raw}` like any content tool |
| theo-context `{framework}` key unknown | no row; row requires `raw` | Every theo-context normalize call logs `ambiguous` (RCA root cause 2) | Moot once the matcher drops theo-context (OR-413-3) |
| Theo tool class table: operational and auth allow branches | data/theo-tool-classes.json (90 lines); guard 1351-1442, 2975-2983 | Only `mcp__theo__room_bind` style names reach them, and only through the hook matcher; no in-process caller names an operational tool (section 1.2) | Yes once the matcher drops theo and claude.ai routes. An unknown name already resolves to content (part8-egress-guard.cjs:1434-1441) |
| Retired-server and generic `__brain_` scope | hooks.json:208, 340; sanitizer :151 | Scans calls to servers that do not exist or are not the plugin's | Yes |
| Hook ambiguous branch: F.1 gate render, split-route and paste-resend messages, `SHIM_BACKED_AMBIGUOUS_ALLOW_CLASSES`, `brainAvailable()` | part8-egress-guard-hook.cjs:207, 365-376, 593-646 | Message is built, then `block()` exits 0 and prints nothing | Yes for the message text. The classify call under it still feeds (a) and (b) |
| Hook on the shim route | hooks.json:208 for `mindrian-brain` | Same classify as callTool, run once more in 2 extra node processes; brain_write is also refused by callTool (q02 leg C10) | Duplicate except duty (b), the room telemetry row |
| Exact-key typed arms, KNOWN_SHAPE_TOOLS fail-closed | part8-egress-guard.cjs:1385-1404, 607-740 | A renamed key logs `ambiguous` | Label only. Keep: 412 plans 07, 08, 11, 14 build on these arms (section 5) |
| canon-release consent gate | canon-release.cjs:145-146, 346-351 | Still refuses a room word without a navigator yes; not routed through the switch | Not dead. It is a consent card, not a guard block. Owner question (DESIGN Q3) |
| brain_write refusal | part8-egress-guard.cjs:3084; brain-client.cjs:1173; hook block() :243 | Refuses | Kept by OR-413-2 |

## 4. Three-surface effect

| Surface | Hooks | Plugin MCP servers | Mods | Effect of 413 |
|---|---|---|---|---|
| Claude Code CLI | load | load | load (docs/CLAUDE-SURFACE-MODEL.md:21, 46) | All changes apply. The owner's `theo` and `theo-context` calls stop being scanned and logged. Face mod calls move to the shim |
| Desktop Code tab, local | load | load | load | Same as CLI (docs/CLAUDE-SURFACE-MODEL.md:22) |
| Desktop Code tab, cloud | only committed repo hooks; Projects threads skip hooks and .mcp.json | only if committed (:23) | GUESS: mods do not load | No room; no change a user sees |
| Desktop chat | ignored (:37) | only through the open Desktop app (:24, :38) | do not load | No change: the Part 8 hook never ran there. The claude.ai Theo connectors were never guarded there |

The in-process guard (callTool belt) runs wherever lib/core/brain-client.cjs runs: the shim and the mindrian-os server. It is the only guard that exists on a bridged Desktop chat call. GUESS: a bridged stdio shim runs on the user's computer (docs/CLAUDE-SURFACE-MODEL.md:97 lists it UNVERIFIED).

## 5. Phase 412 dependencies (412 is not finished)

Built: 412-01 to 412-04 (each has a SUMMARY). Not built: 412-05 to 412-20.

| 412 plan | Files 413 also touches | Why 413 waits |
|---|---|---|
| 412-07 | lib/core/part8-egress-guard.cjs, tests/test-260906-fda-known-tool-shapes.cjs | adds step 1f and needTextVerdict in the guard; 413 deletes rows and the class table from the same file |
| 412-05, 412-08, 412-11, 412-14 | lib/core/brain-client.cjs | callTool order, scoped dispatch, need_text; 413 deletes the Pinecone branches and edits search/smartSearch |
| 412-15 | lib/mcp/brain-composition-census.cjs | holds 3 pws-brain-mcp references 413 removes |
| 412-10 | lib/core/doctor/class-m-brain-smoke.cjs | holds 1 pws-brain-mcp reference |
| 412-18 | scripts/refresh-framework-names.cjs, data/framework-names.json | the workspace mod asset copy comes from data/framework-names.json (ui/mindrian-workspace-mod/scripts/sync-assets.cjs:26) |
| 412-16 | tests/run-all-412.sh, scripts/release-lib/suite-gate.sh | 413 adds its suite to the same gate list |
| 412-20 | data/part8-activations.json | activation; 413 must not change verdicts of the job-key route |

The q02 summary lists 412 must-haves that conflict with log-only (412-07, 412-08, 412-11, 412-14, 412-04 legs). That conflict belongs to 412. 413 must not add a new refusal on top of it.

## 6. Open facts (not verified)

- GUESS: the shim brain_search reply text keeps `rows[].chapterId` (needed by ui/mos-face chaptersToPicks).
- GUESS: nothing outside the hook reads the room telemetry rows except the Stop drain and lib/core/navigation/memory-events.cjs (grep shows those 2 plus the gate module).
- UNVERIFIED: the readers grill-engine, agentshield-scanner and huji scripts act on verdicts; I did not open them.
- UNVERIFIED: the content of mcp-server-brain/.env. I did not read it.
