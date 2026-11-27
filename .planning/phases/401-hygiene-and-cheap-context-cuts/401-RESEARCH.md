# Phase 401 RESEARCH: facts from disk for the six sweeps

**Measured:** 2026-11-27, worktree /home/jsagi/dev/MindrianOS-Plugin-405, branch work/405-desktop, commit 08c1633aa, plugin 2.0.0-beta.94.
**Method:** `git grep` over tracked files; `.planning/` is excluded from every count unless a line says otherwise. Tool lists were read from the two local servers over stdio with a scratch script (no repo file written; `NODE_PATH` pointed at the node_modules of the main checkout, because this worktree has none).
**Marks:** PROVEN (seen in a file or a run), CITED (from 400.1-RESEARCH.md or a doc), UNVERIFIED (not run), GUESS (inference).
**Scratch files:** /tmp/claude-1000/-home-jsagi/804181bb-a061-4e73-9011-b268caba748f/scratchpad/e401/ (list-tools.cjs, measure.cjs, desc.cjs, fb.sh, tools-os.json, tools-brain.json).

## 0. Summary of corrected numbers

| Item | ROADMAP or 400.1 number | Disk today | Mark |
|---|---|---|---|
| Files with `mcp__mindrian-brain__` | 115 | 115 files, 262 occurrences | PROVEN |
| Files that name `mcp-server-brain` outside the folder | 53 | 57 | PROVEN |
| `$schema` bytes in the mindrian-os tool list | 4,332 B | 4,332 B (76 x 57 B) in inputSchema; 1,482 B more in 26 outputSchema; 342 B in the brain shim | PROVEN |
| mindrian-os tool surface (description + inputSchema) | 85,599 B (test-270 AFTER) | 86,250 B, 76 tools (plus 0.76 percent) | PROVEN |
| Expired commands | 6 | 6 | PROVEN |
| Firing block | 13 lines x 170 files | 170 files, 998 B each, 169,652 B, 1 variant | PROVEN |
| Description bytes commands / skills / agents | 7,122 / 11,887 / 3,195 | the same | PROVEN |

## 1. Sweep (a): the unscoped tool name

### 1.1 Which name exists on which surface

- The plugin name is `mos` (.claude-plugin/plugin.json:2). The server key is `mindrian-brain` (.mcp.json:8). PROVEN.
- CLI: the host name of each tool is `mcp__plugin_mos_mindrian-brain__<tool>`. CITED: 400.1-RESEARCH.md K6 (the unscoped name never appears as a tool or a call in the owner transcripts; the scoped name appears 2,472 to 2,653 times per tool). Also tests/test-391-agent-tools-naming.cjs:41-44 ("PROVEN on claude 2.1.319").
- Desktop Code tab, local session: full Claude Code (CITED: 400.1 K2). The Desktop copy `mos-desktop` has plugin.json name `mos` (CITED: 401-405-PROGRAM.md C6), so the expected prefix is the same. UNVERIFIED until 405 spike SP8 (405-DESIGN.md:166).
- Desktop chat: the plugin MCP servers do not load (CITED: 400.1 K2, platform-support table). The mindrian-brain shim is not in the chat extension (405-DESIGN.md section 3.6). A bridged local server shows as `mcp__remote-devices__<server>__<tool>` (405-DESIGN.md:166; field evidence, spike level). So no name with the `plugin_mos_` prefix exists in the chat.
- A user-level or project-level server named `mindrian-brain` gives `mcp__mindrian-brain__<tool>`. The Part 8 guard treats that route as untrusted for the paste branch (scripts/part8-egress-guard-hook.cjs:261-267). PROVEN.
- The shim registers 6 tools: brain_ask, brain_query, brain_schema, brain_search, brain_stats, brain_write (scripts/mindrian-brain-mcp-client.cjs:235, :314, :334, :348, :365, :378; run output). PROVEN.
- The names `read_neo4j_cypher` and `get_neo4j_schema` exist on no shipped server. They are in 8 commands and 9 skills (`read_neo4j_cypher`) and 4 commands and 5 skills (`get_neo4j_schema`). PROVEN.
- The model resolves a wrong prefix in prose to the right tool: commands/act.md:168 says `mcp__mindrian-brain__brain_ask` and the host records only the scoped call (CITED: 400.1 K6). So the exact string matters in machine-read fields (`allowed-tools`, agent `tools:`), not in prose. GUESS for the strength of this rule; one live check is an acceptance item.

### 1.2 Count by folder (115 files)

dist 36 (18 under dist/generic-claude-dir, 18 under dist/zed), skills 17, commands 16, tests 12, r-and-d 12, lib 6, agents 6, scripts 4, references 2, docs 2, tools 1, CHANGELOG.md 1. PROVEN.

### 1.3 Shipped surfaces (commands, skills, agents, references): 41 files

- Commands (16): act (3), compare-ventures (4), deep-grade (1), diagnose (1), find-analogies (3), find-connections (2), grade (1), intel-pipeline (2), pipeline (1), rs-experts (1), rs-explain (2), rs-fetch (2), rs-thesis (2), scheduled-tasks (1), scout (2), suggest-next (3).
- Use in `allowed-tools` lists: act.md:55-56, compare-ventures.md:29-31, find-analogies.md:44-46, find-connections.md:30-31, intel-pipeline.md:43-44, rs-explain.md:31-32, rs-fetch.md:38-39, scheduled-tasks.md:27, scout.md:37-38, suggest-next.md:29-31 (10 commands, 23 entries; 7 of the entries are `read_neo4j_cypher`).
- Use in frontmatter comments: rs-experts.md:31, rs-thesis.md:32.
- Use in body prose: act.md:168, compare-ventures.md:92, deep-grade.md:74, diagnose.md:64, grade.md:74, pipeline.md:86, rs-thesis.md:98.
- Skills (17): 16 are mirrors of the commands above (scripts/build-skill-mirrors.cjs; `--check` reports "112 mirrors match"). 1 is hand-kept: skills/brain-connector/SKILL.md:32.
- Agents (6): prose and comments only. analogy-query-fetcher.md:13, brain-query.md:34, :60, :62, competitor-watch-fetcher.md:14, grading.md:34, :51, :56, :60, investor.md:34, :66, :75, :77, :79, research.md:39, :68. The `tools:` lists already hold the scoped name (tests/test-391-agent-tools-naming.cjs:47-61 pins them).
- References (2): references/brain/query-patterns.md:9, :12, :31 and references/brain/schema.md:10-13. agents/investor.md:66 tells the agent to read query-patterns.md.
- None of these 41 files is commands/rooms.md, setup.md or doctor.md (the 405 files). None is digested by data/harness-manifest.json (it digests agents/larry-extended.md and skills/larry-personality/SKILL.md; 401-405-PROGRAM.md matrix row 5). PROVEN by the file lists.
- The generated registries hold no `allowed-tools` data and no Brain tool name: 0 hits in data/command-registry.json, connector-registry.json, render-coverage-registry.json, brain-orchestration-projection.json, harness-manifest.json. PROVEN.

### 1.4 Files that must keep the unscoped name

| File | Lines | Why it holds the name |
|---|---|---|
| tests/test-260906-gr1-brain-shaped-tool-gate.cjs | :99, :119-126, :212-214 | proves that the matcher catches the project-scope name |
| tests/test-260917-dgf-part8-hook-disposition.cjs | :31, :107 | project-scope disposition branch |
| tests/test-386-b2-brain-write-blocked.cjs | :83, :120 | both name forms are blocked |
| tests/test-386-web-credential-hook.cjs | :51 | hook input fixture |
| tests/test-395-egress-leaks.cjs | :380 | a name match alone does not open the paste branch |
| tests/test-396-theo-route-matrix.cjs | :47 | route matrix; this test also pins the 3 matchers byte-identical |
| tests/test-brain-response-sanitize.cjs | :259-260 | `isBrainTool` on the project-scope name |
| tests/test-366-guard-navigator-release.cjs | :164 | guard classify with a project-scope name |
| tests/test-245-brain-envelope-shape.cjs | :85 | constant PROJECT_SCOPED_STATS |
| tests/fixtures/392-part8-replay/route-matrix.json | :19 | replay fixture |
| tests/test-391-agent-tools-naming.cjs | :68-78, :351, :365 | ALLOWED_BEFORE history and rule A13 |
| tests/run-all-296.sh | :27 | comment |
| lib/core/brain-response-sanitize.cjs | :48, :214, :252 | comments that document the scopes the matcher covers |
| scripts/part8-egress-guard-hook.cjs | :40, :261, :388 | comments on the trust rule |
| scripts/brain-response-sanitize-hook.cjs | :12 | comment |
| scripts/measure-hook-cold-start.cjs | :174 | synthetic hook input for a matcher that holds `brain` |
| tools/perf/perf-harness.cjs | :70 | synthetic hook input |
| lib/core/security/agentshield-scanner.cjs | :173 | comment: both forms resolve the same |
| scripts/migrate-skill-frontmatter.cjs | :30 | comment on a past fix |
| lib/memory/run-feynman-tests.cjs | :935 | comment |
| docs/2026-05-12-brain-query-path-optimization.md, docs/257-NOTE-part8-enforcement-locus-rulings.md, CHANGELOG.md | | history |
| r-and-d/breakthrough-engines/ (12 files) | | an index of saved copies, "not yet wired" (r-and-d/breakthrough-engines/README.md:1-3); no generator and no test reads it (0 hits in scripts, tests, lib, package.json) |

### 1.5 Files that move with the sweep

- lib/memory/brain-server-resolution.test.cjs:100 pins `CANONICAL_PREFIX = 'mcp__mindrian-brain__'` for the `allowed-tools` lists of the commands. PROVEN. The test is red today for 2 other reasons: T1 "query: file missing" (the command /mos:query was retired, data/command-deprecations.json:4-11) and T4 (docs/install/BRAIN-SETUP.md has no `mcpServers` snippet). Run result: 3 of 5 pass. PROVEN.
- lib/core/mullins-scaffold.cjs:240 returns `tool: 'mcp__mindrian-brain__brain_ask'`; lib/core/mullins-scaffold.test.cjs:82 pins it. The only reader of the field is the test (grep for `buildBrainFolderQuery`); the skill text points to the function by name (skills/mullins-scaffold/SKILL.md:112). PROVEN.
- dist/ (36 files) is generated by scripts/build-dist-bundles.cjs. dist/BUNDLE-VERSION.json says `source_version: 2.0.0-beta.52`, so dist is stale by 42 betas today. PROVEN.

### 1.6 Other stale Brain names (same files or same job)

| Pattern | Files | Where | Finding |
|---|---|---|---|
| `pws-brain-mcp` | 75 | docs 34, tests 25, lib 4, dist 4, data 2, skills 1, scripts 1, hooks 1, commands 1, CLAUDE.md 1, CHANGELOG 1 | Must stay in hooks/hooks.json:208 and :332, lib/core/brain-response-sanitize.cjs:151 and data/theo-tool-classes.json:13 (`retired_servers`). scripts/part8-real-calls-extract.cjs:51-52 mirrors the matcher. commands/doctor.md:86 documents the brain-origin doctor point. No shipped file tells the model to call it. Edits needed: 0. |
| `mindrian-brain.onrender.com` | 32 | tests 14, docs 10, lib 6, r-and-d 1, CHANGELOG 1 | The 6 lib files are 5 tests (fixtures and negative assertions, for example lib/core/telemetry/validator.test.cjs:166-172) and 1 comment (lib/core/rs-nl-to-query.cjs:13). lib/core/brain-client.cjs:24 is the one source of the live URL. Edits needed: 1 comment. |
| `pinecone-brain` | 12 | agents 3, lib 3, references 2, dist 2, tests 1, CHANGELOG 1 | `mcp__pinecone-brain__search-records` is in the `tools:` list of agents/brain-query.md:10, investor.md:10, research.md:17 and in their prose (:62, :68). Pinecone is retired (project CLAUDE.md stack table). tests/test-391-agent-tools-naming.cjs:48, :54, :58 pins these lists from owner card C1 (APPLY-ALL, 2026-11-08). |
| `neo4j-brain` | 19 | dist 4, agents 4, lib 3, docs 3, references 2, skills 1, scripts 1, CHANGELOG 1 | agents: comment lines :34 and :39. skills/brain-connector/SKILL.md:33, :198. references/brain/schema.md:68, :77 and causal-enrichment.cypher:3, :13, :148. |

## 2. Sweep (b): mcp-server-brain/ (R4)

### 2.1 The folder

- 15 tracked files, 160 KB: .env.example, CLAUDE.md, brain-admin.cjs, lib/ (6 files), package.json, render.yaml, server.cjs, sql/ (2 files), test-brain.cjs. PROVEN.
- Its own guide says the deployment is historical and superseded (mcp-server-brain/CLAUDE.md:5). PROVEN.
- The folder is not in the npm payload: package.json `files` does not list it; scripts/release.sh:1137 and scripts/check-release-payload-ceiling.cjs:52 refuse a tarball that holds it. PROVEN.

### 2.2 The 57 referencing files, by class

Count by folder: docs 21, tests 10, lib 10, scripts 5, dist 4, skills 2, data 1, commands 1, CHANGELOG.md 1, .gitignore 1, .env.brain.template 1. PROVEN.

Class K, guards that block the folder from a release or from a require (keep):
- scripts/release.sh:1122, :1132, :1137, :1139, :1147 (Step 9.5 payload blacklist). Each `# --- Step` block of this file is hashed in tests/fixtures/341-release-step-block-hashes.txt and 310-release-step-block-hashes.txt (read by tests/run-all-341.sh and run-all-310.sh). 405 slice 9 edits the same script and both fixtures (405-DESIGN.md section 8).
- scripts/check-release-payload-ceiling.cjs:52 (FORBIDDEN_PREFIXES).
- tests/test-341-payload-shrinkwrap-present.cjs:130, :145.
- tests/test-267-mcpv2-sdk-era.cjs:80 (skips the folder in a scan).
- lib/core/room-auto-create.test.cjs:150, lib/core/venture-shape-nudge.test.cjs:149-152, tests/test-room-auto-create-fingerprint-integration.cjs:236 (assert "no require of mcp-server-brain").
- tests/test-render-v2-provenance.cjs:476 (token list).
- Comments that state the same rule: lib/core/room-auto-create.cjs:23, lib/core/breakthrough/detectors.cjs:11.

Class H, history (keep): docs/ (21 files), CHANGELOG.md, data/capability-ledger.json:350 (evidence text of a past entry).

Class D, files and rows that test or serve the folder itself (go with it):
- tests/127.1-query-embedder.test.cjs:39 (requires mcp-server-brain/lib/query-embedder.cjs).
- tests/test-127.2-00-brain-edge-bundle.sh:32-109 (greps mcp-server-brain/lib files).
- lib/memory/mcp-server-brain-deps.test.cjs (whole file); its rows in lib/memory/run-feynman-tests.cjs:947-968 and :1709, tests/run-all-3696.sh:167, tests/fixtures/3696-known-failures.json:24-25, tests/run-all-127.sh:22.
- .gitignore:93-94; .env.brain.template:31.

Class E, comments and pointers (edit): lib/core/arbitration.cjs:65, lib/core/doctor/mcp-surface-module.cjs:35, lib/memory/test-rs-brain-substrate-shape.cjs:14, tests/test-brain-client-params.cjs:7-8, :45, skills/brain-connector/SKILL.md:30 ("operators who bundle `mcp-server-brain/`").

Class O, operator tools that need the folder to work:
- commands/admin.md:112, :116, :174, :219, :251, :271, :301, :320, :350 run `mcp-server-brain/brain-admin.cjs` (9 calls). The mirror skills/admin/SKILL.md and 2 dist copies hold the same calls. brain-admin.cjs has zero npm dependencies and talks to a Supabase table through `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` (mcp-server-brain/brain-admin.cjs:8, :74-84). On an npm install the path does not exist (2.1). Whether Theo still reads this key table is UNVERIFIED.
- scripts/admin-brain-write.cjs:83-86 and lib/brain/curation-batch.cjs:110-132 load `neo4j-driver` from mcp-server-brain/node_modules. curation-batch.cjs already refuses with a message when the driver is absent (:125-132).
- scripts/export-pinecone-embeddings.cjs:81-97, :338 and scripts/load-embeddings-into-neo4j.cjs:66-98, :168 (the Phase 127.1 one-time migration to a Neo4j index; both back ends are retired).
- These 4 scripts are named by other tests and scripts: tests/test-quick-260910-h32-no-brain-write-from-scripts.cjs, tests/test-252-guard-census.cjs, tests/test-l8g-theo-bare.cjs, tests/run-all-132.sh, scripts/verify-phase-132.cjs, lib/memory/curation-batch.test.cjs, tests/fixtures/127.1/. PROVEN by grep. The effect of a removal on each is UNVERIFIED.

Generated: dist (4 files) follows skills/.

## 3. Sweep (c): `$schema`

- Source: the tool schemas are zod 4 objects; the SDK converts them at list time (`standardSchemaToJsonSchema`, node_modules/@modelcontextprotocol/server/dist/src-CgFsfg3E.cjs:5370; called in the `tools/list` handler, mcp-DUcCQSTW.cjs:1721-1732). Installed versions: @modelcontextprotocol/server 2.1.0, zod 4.6.5. No file under lib/mcp or scripts writes `$schema` for the tool list. PROVEN.
- Value: `"$schema":"https://json-schema.org/draft/2020-12/schema",` = 57 B, once per inputSchema (76) and once per outputSchema (26 tools). PROVEN by the run.
- The SDK reads a schema with no `$schema` as dialect 2020-12 (dialects-D8eXzoGv.cjs: `if (!("$schema" in schema) ...) return "2020-12"`). So a strip does not change the meaning. PROVEN for the SDK; the host rule is CITED from 400.1 (the host sends the key to the API, 73 of 73 tools).
- A handler can be replaced after registration: `Server.setRequestHandler` stores into `_requestHandlers` (src-CgFsfg3E.cjs:6853); a protected accessor `_getRequestHandler(method)` returns the stored handler (:6324-6326). PROVEN that the accessor exists; its use from plugin code is UNVERIFIED.
- Server construction: scripts/mindrian-mcp-server.cjs:232 (`new McpServer`), tools registered from :254 on. Shim: scripts/mindrian-brain-mcp-client.cjs:187. Both files are in the 405 matrix (row 11) for the first one only.
- Pins that see the key:
  - tests/test-270-tool-schema-budget.cjs: `measure()` counts `JSON.stringify(inputSchema)` (:152), so a strip lowers totalSchemaBytes by 4,332. AFTER = toolCount 76, totalSchemaBytes 47,835, totalBytes 85,599 (:532-541); tolerance 10 percent (:621-624). After a strip on today's tree: 81,918 B, minus 4.30 percent against AFTER. The count check is exact (:616). The file's rule: a re-base needs its plan and reason (:243-262).
  - tests/helpers/mcp-wire-267.cjs:268-285 `normalizeSchema` already deletes the top-level `$schema`, so the 267 wire tests do not move. PROVEN.
  - tests/fixtures/384-s7-tools-list-golden.json holds 99 `$schema` keys; tests/test-384-s7-mcp-start.cjs:175-181 compares the list to the golden and expects 73 tools. Its state today is UNVERIFIED (the live count is 76).
  - tests/fixtures/267/wire-snapshot-zod4.json holds 79 keys (normalised on read).
- outputSchema: 32,893 B over 26 tools. test-270 does not count it. Whether the host sends it to the model is UNVERIFIED.
- Repeated parameter text: 148 parameter descriptions, 13,316 B; only 5 strings repeat, 268 B in total. The node id item schema repeats 21 times (90 B each, in the Eureka tools). PROVEN. The server instructions have 0 free bytes today and 1 after 405 slice 7 (401-405-PROGRAM.md C14).

## 4. Sweep (d): repeated blocks

- The only large repeated block in commands is the firing block: 10 lines of 84 commands; next is one line in 27 files. PROVEN by a line count over commands/*.md (lines of 60 characters or more, 15 files or more).
- Firing block: marker `<!-- mos:firing-block v2 -->` to `<!-- /mos:firing-block -->`; 84 commands and 86 skills (84 mirrors plus client-discovery-interview and mullins-scaffold); 998 B each; 1 text variant. PROVEN.
- Generator: scripts/stamp-firing-block.cjs (CANONICAL_FIRING_BLOCK :66-78, STAMP_MARKER :53). The marker is the "wired" predicate for scripts/check-shape-declaration.cjs:78, :317-323 and scripts/build-render-coverage.cjs:56, :335, :444. Tests: tests/test-209-stamp-firing-block.cjs, test-209-declared-implies-wired.cjs, test-219-qualify.cjs, test-265-declaration-truth.cjs.
- `node scripts/stamp-firing-block.cjs --check` exits 1 today with 11 pending files (doctor, dominant-designs, eureka-portfolio, find-analogies, find-bottlenecks, find-connections, qualify-opportunity, radar, room, scout, skill). PROVEN. The cause is UNVERIFIED.
- The block text names AskUserQuestion and two lib/hmi files. It loads only when a command or skill is invoked (about 250 tokens per invocation). It costs 0 at session start.
- An include that the host expands in place gives the same bytes to the model. So an include saves disk lines, not tokens. Only a shorter text saves tokens. The text already has one source (the generator).
- The Shape F contract v2 is written by 405 slice 12 (lib/hmi/shape-contract-v2.cjs; OR-21). commands/rooms.md and doctor.md carry the block and are 405 files.
- Whether `CLAUDE_PLUGIN_ROOT` is set for a skill in the Desktop chat is UNVERIFIED (405 spike SP1; 401-405-PROGRAM.md island 1.2 risk 3).

## 5. Sweep (e): description cap and size test

- Surface descriptions (bytes of the `description` value): commands 7,122 (113 files), skills 11,887 (125), agents 3,195 (17). PROVEN.

| Cap | Commands over | Skills over | Agents over | Bytes above the cap |
|---|---|---|---|---|
| 200 B | 2 | 10 | 8 | 121 + 2,545 + 504 = 3,170 |
| 300 B | 0 | 5 | 2 | 0 + 1,824 + 61 = 1,885 |
| 500 B | 0 | 5 | 0 | 824 |

- Over 300 B: skills trending-to-absurd 901, mullins-scaffold 739, mos-deck-engine 619, client-discovery-interview 548, intelligence-orchestrator 517 (all hand-kept, not mirrors); agents dominant-design-researcher 356, analogy-query-fetcher 305. Over 200 B in commands: doctor 262 (a 405 file), scientific-roadmap 259.
- In the owner's host the skill listing shows 120 mos names with 0 descriptions (CITED: 400.1 K9 row "mos lines in the host skill listing"). So the cap saves 0 tokens there and up to the table value in a host that lists descriptions.
- Existing guard: tests/test-400-description-budget.cjs. Leg B1 (:111-118) requires the same file set as tests/fixtures/400/description-bytes-baseline.json (255 files, total 22,655), no growth per file and no growth of the total. `--write-baseline` reads the base commit c1e496ae8 only (:8, :60-76). So a removed or a new surface file fails B1 until the fixture rule changes. PROVEN.
- File sizes: commands total 1,330,775 B, 14 files over 24,000 B (largest commands/file-meeting.md 63,159). Skills total 1,606,229 B, 18 over 24,000 B (largest skills/file-meeting 68,196). Agents: 0 over 24,000 B (largest agents/larry-extended.md 15,848). No test holds a file size limit today (grep for 24000 in tests and scripts: 0 relevant hits). PROVEN. F1 changes these numbers by the comment-line edit.
- MCP tool descriptions (mindrian-os): 38,236 B over 76 tools; largest gate_answer 2,028 B, gate_render 1,681, research_run 1,308; 7 tools over 1,000 B; 0 over 2,048 B. Host limit for a tool loaded up front: 4,096 characters (CITED: 400.1 K2). 405 slice 3 adds 384 B to 8 descriptions (401-405-PROGRAM.md budget table). test-270 has a total drift alarm and an exact count, and no limit for one tool. tests/test-234-tool-description-floor.cjs holds a minimum, not a maximum (named in test-270:58).
- test-270 exports `BASELINE, AFTER, DELTA, measure` (:574, :676); it does not export `listToolsOverStdio` (:59).

## 6. Sweep (f): expired commands

| Command | `deprecated_removal` | Redirect | Lines (command / skill) |
|---|---|---|---|
| hmi-status | v1.14.0 (commands/hmi-status.md:18-20) | doctor --ui-compliance --json | 81 / 79 |
| organize | v1.14.0 (:22-24) | rooms organize | 84 / 79 |
| heal | v1.14.0 (:18-20) | doctor --heal-room | 80 / 77 |
| visualize | v1.14.0 (:18-20) | dashboard --mermaid | 77 / 75 |
| mva-report | v2.0.0-beta.86 (:22-24) | session-report | 76 / 77 |
| mva-brief | v2.0.0-beta.86 (:22-24) | structure-argument | 76 / 77 |

- The current version is 2.0.0-beta.94 (`node lib/core/repo-version.cjs`). All 6 are past their date. PROVEN.
- Precedent: commit d2b487fd7 (Phase 389 plan 08, /mos:mva-option), 39 files: the command, the skill, 12 data files, data/command-deprecations.json (+1 entry), data/harness-manifest.json, tests/fixtures/341-registry-drift-baseline.json, lib/mos-face/dist/commands.js and manifest.json, ui/mos-face/hooks/commands.ts, ui/mindrian-workspace-mod/assets/command-registry.json, docs, tests. PROVEN.
- data/command-deprecations.json is hand-kept; each entry needs `decided_by` and `record` (:2, :4-11). scripts/check-registry-drift.cjs:59 reads it.
- Each of the 6 names is in 11 to 13 data files (command-registry, connector-coverage-ledger, brain-orchestration-projection, help-groups, hitl-shape-backfill, layer-backfill, orchestration-command-ledger, render-coverage-registry, section-command-relevance, command-irreversibility-ledger, jev-labels/command-irreversibility; some also connector-out-of-spine-allowlist, run-step-capabilities, section-command-ledger) and in tests/fixtures/267/shape-violations-baseline.txt, 341-registry-drift-baseline.json, 400/description-bytes-baseline.json. PROVEN.
- Count pins that move:
  - 113 commands: tests/test-400-job-sentences.cjs:78-89, :145-151; data/harness-manifest.json `source_count: 113`.
  - 73 run-step commands: tests/test-400-capability-cynefin-labels.cjs:302-303, :350; tests/test-400-job-sentences.cjs:59-60. organize, mva-brief and mva-report are on data/run-step-capabilities.json (3 hits), which is made from the book inventory (`source`, `source_sha256`). tests/fixtures/399/recorded-job-command-yes-no.json holds the same 3 names.
  - Stub pins: tests/test-389-retire-brief.cjs:62-68 (both mva-brief stub files exist), :144-160 (allowed file list); tests/test-389-session-report.cjs:142-153 (has a branch for "both old files are absent").
  - tests/test-400-description-budget.cjs leg B1 (same file set).
- Code that serves an expired command: scripts/heal-command.cjs, scripts/hmi-status-command.cjs, lib/memory/heal-command.test.cjs, lib/memory/doctor-deprecation-surface.test.cjs, lib/hmi/jtbd-taxonomy.json, output-styles/destijl.md, scripts/build-orchestration-projection.cjs. Whether `doctor --heal-room` and `doctor --ui-compliance` call the two scripts is UNVERIFIED (the planner must read them before a delete).
- data/room-blueprints.json names none of the 6. PROVEN. So the room byte pins of tests/test-vi3-icm-walk.cjs (they measure ROOM.md and other room files, :230-250, :333-383) do not move with a command edit. This answers the GUESS of 401-405-PROGRAM.md C21 for the sweeps of this design; F1 must check it for itself.

## 7. Overlap with Phase 405 (file level)

| 401 sweep | 405 file it would touch | 405 slice |
|---|---|---|
| (a) names | none (41 surface files; no matcher; no fixture) | slice 10 edits the matchers; SP8 fixes the Desktop prefix |
| (b) R4 | none when scripts/release.sh stays as it is; commands/admin.md is not a 405 file | slice 9 owns release.sh and both hash fixtures |
| (c) `$schema` | scripts/mindrian-mcp-server.cjs; tests/test-270-tool-schema-budget.cjs | slices 1, 5a; 3, 13, 14 |
| (d) firing block | commands/rooms.md, doctor.md and mirrors; the Shape F text | slices 2, 10, 12 |
| (e) caps | commands/doctor.md (description 262 B); tool descriptions; test-270 | slices 2, 3, 13, 14 |
| (f) expired commands | data/command-registry.json, connector-registry.json, harness-manifest.json, help-groups.json | slice 2 (`/mos:rooms adopt`), 7, 13 |

dist/: 405 slice 9 writes its artifact outside the repo and does not change .gitignore (405-DESIGN.md slice 9 AC9.3; program C15 resolved). So dist/ stays tracked and 401 may regenerate it.

## 8. Open checks (not run)

1. test-270 and the 405 gates were not run in this worktree (no node_modules). The tool numbers come from the scratch run.
2. The cause of the 11 pending files of `stamp-firing-block --check`.
3. The state of tests/test-384-s7-mcp-start.cjs and tests/test-234-dist-bundle.cjs today.
4. Whether `node scripts/build-dist-bundles.cjs` gives the same output on every machine (it reads `~/.claude/plugins/` metadata, scripts/build-dist-bundles.cjs:36-40).
5. Whether a bare tool name in prose resolves as well as a full name (one live CLI check).
6. The Desktop Code tab prefix (405 SP8).
7. Whether Theo still uses the Supabase key table that brain-admin.cjs manages.

## 9. Facts added in the resolve step (2026-11-27, design r2)

Measured on branch work/405-desktop at commit c857ee3d0 (the tree moved from 08c1633aa by planning commits only). Marks as in the header.

### 9.1 Payload and the admin tool (O2)

- package.json `files` lists `scripts` (package.json:28) and excludes only `!scripts/release.sh`, `!scripts/build-ui-shell.cjs`, `!scripts/build-mos-face.cjs`, `!scripts/release-lib` (:29-32). It does not list `tools`. PROVEN.
- tools/ holds tools/perf/ and tools/ts-check/ today; neither ships (not in `files`). PROVEN.
- mcp-server-brain/brain-admin.cjs:22 reads `.env` from `path.join(__dirname, '.env')`. So a move to tools/brain-admin/brain-admin.cjs reads tools/brain-admin/.env with no code change. PROVEN.
- `git check-ignore -v tools/brain-admin/.env` prints `.gitignore:66:.env`. The `.env` rule covers that path. PROVEN.
- mcp-server-brain/.env.example:14-15 names SUPABASE_URL and SUPABASE_SERVICE_KEY. PROVEN.
- brain-admin.cjs holds 4 em-dashes (:5, :8, :157, :254); :157 is console output. PROVEN.
- scripts/check-release-payload-ceiling.cjs:277 exports `measurePayload(rootDir)`, which runs `npm pack --dry-run --json` and returns the file paths. FORBIDDEN_PREFIXES (:47-55) lists `mcp-server-brain/` and not `tools/`. tests/test-341-payload-ceiling.cjs reuses the runner. PROVEN.
- skills/admin/SKILL.md holds 12 lines with brain-admin or mcp-server-brain; dist holds 4 copies (dist/generic-claude-dir and dist/zed, skills admin and brain-connector). PROVEN.

### 9.2 The operator scripts (O3)

- scripts/admin-brain-write.cjs has no `module.exports` and no `require.main` guard; it runs at top level. Exit codes today: 2 for usage and pre-checks (:251, :267, :296, :307), 1 for a missing key (:257), missing creds (:340), driver load failure (:348) and write failures, 0 for success. The driver is loaded at :344 inside `--execute`, after a Brain pre-check that needs the network (:255-267). PROVEN.
- lib/brain/curation-batch.cjs exports `loadNeo4jDriver` (:516); it throws a plain Error with no `code` when the driver folder is absent (:125-133). Its comments name the folder at :29, :110, :113, :130, :132, :400, :455. PROVEN.
- scripts/admin-brain-write.cjs names the folder in comments at :83-84 and in the path at :86. PROVEN.
- tests/test-252-guard-census.cjs:173 keeps admin-brain-write.cjs with the reason "exits 1 loud plus audit trail". tests/test-l8g-theo-bare.cjs:168 excludes it by name. tests/test-quick-260910-h32-no-brain-write-from-scripts.cjs:60 names it only in a comment. A refusal with exit 1 and an audit line keeps all 3 rows true. PROVEN by reading; not run.
- scripts/export-pinecone-embeddings.cjs and scripts/load-embeddings-into-neo4j.cjs are named outside docs only by the 3 files of tests/fixtures/127.1/ (`produced_by` text) and by files inside mcp-server-brain/. No test and no runner names them. PROVEN by `git grep -ln`.
- tests/fixtures/127.1/ is read by tests/127.1-embedding-integrity.test.cjs:36, 127.1-index-config.test.cjs:33 and 127.1-graphrag-overlap.test.cjs:43, :50; none of them requires a script. PROVEN.
- scripts/verify-phase-132.cjs does not name the folder or the driver (0 hits). It reaches the driver only through curation-batch `execute()`. lib/memory/curation-132-05-pseudonymize.test.cjs:161 requires it for its exports. PROVEN.

### 9.3 Runner rows (slice 2)

- tests/run-all-127.sh:22 is a comment. The active row is the array entry at :61. The runner counts a missing suite as FAILED (:98-106). PROVEN.
- lib/memory/run-feynman-tests.cjs:1709 is a comment; the active row is :1714 (127.1-query-embedder). PROVEN.

### 9.4 Names in comments (slice 3)

- F1 rewrites frontmatter comment lines (`# --- x ---` to `# == x ==`); it deletes none (401-F1-PLAN-staged.md:66, :155). So the comment at commands/rs-experts.md:31 and rs-thesis.md:32 (`# mcp__mindrian-brain__read_neo4j_cypher intentionally removed (BUG 2 fix):`) and the mirrors skills/rs-experts/SKILL.md:29 and rs-thesis/SKILL.md:30 survive F1. PROVEN by reading the plan.
- agents/analogy-query-fetcher.md:13 and competitor-watch-fetcher.md:14 hold the name in `#` comment lines without backticks. PROVEN.
- agents/brain-query.md:34, grading.md:34, investor.md:34 and research.md:39 hold `mcp__neo4j-brain__*` (and `mcp__pinecone-brain__*`) in an HTML comment "Phase 95.6 D-10". The only other holder of that text is tests/fixtures/3696-persona-h/larry-extended.md (a copy of another agent). No test pins the agent lines. PROVEN.
- commands/rs-thesis.md:98 and skills/rs-thesis/SKILL.md:96 hold the backticked `mcp__mindrian-brain__*`. PROVEN.
- references/brain/query-patterns.md:9, :12, :31 hold the name, and :13, :227 hold `mcp__pinecone-brain__search-records`. PROVEN.
- The shim registers its tools as `server.registerTool(` followed by the quoted name on the next line (scripts/mindrian-brain-mcp-client.cjs:235-236, :314-315, :334-335, :348-349, :365-366, :378-379). A static regex over the file text gives the 6 names with no server start. PROVEN.
- The 12 r-and-d files with `mcp__mindrian-brain__` are under r-and-d/breakthrough-engines/engines/: analogies/agents/analogy-query-fetcher.md, analogies/commands/find-analogies.md, analogies/skills/find-analogies/SKILL.md, bono/agents/persona-analyst.md, and rs/{rs-experts,rs-explain,rs-fetch,rs-thesis}/ commands and skills (8 files). PROVEN.

### 9.5 Tests and helpers (slices 4, 5, 7)

- tests/test-400-description-budget.cjs defines `descriptionOf` at :19, calls `process.exit` at top level (:77, :127) and has no `module.exports` and no `require.main` guard. A `require` of it runs the test and ends the caller. PROVEN.
- tests/test-270-tool-schema-budget.cjs has a `require.main` guard (:581) and 2 export lines (:574, :676); the comment at :673-675 says the last assignment wins. `listToolsOverStdio` is at :59. PROVEN.
- tests/test-384-s7-mcp-start.cjs run on 2026-11-27 (NODE_PATH = main checkout): P1 tool count 73 ok; P1 "tools/list equals the golden" FAILS (differs: context_assemble, eureka_graph_project, whitespace_scan); the runner exits 0 with "1 FAILED". The test measures a 73-tool registration path, not the 76-tool live server. The golden is rewritten with SPEED384_WRITE_GOLDEN=1 (:32). PROVEN.
- The SDK keeps handlers in `_requestHandlers` and exposes `_getRequestHandler(method)` at node_modules/@modelcontextprotocol/server/dist/src-CgFsfg3E.cjs:6324 (main checkout); `setRequestHandler` stores at :6853. Use from plugin code is UNVERIFIED.
- All 6 expired command files carry `<!-- mos:firing-block v2 -->` (grep). The marker is in 84 command files and 86 skill files today. PROVEN.
- data/run-step-capabilities.json is built by scripts/refresh-run-step-capabilities.cjs, which needs `--source` (a private inventory, exit 2 without it; :14-15, :80-81) and keeps only names that are in data/command-registry.json (:46-47, :60-61). It writes `in_registry` and `not_in_registry`. PROVEN.
- tests/test-400-description-budget.cjs leg B1 (:111-118) requires the disk file set to deep-equal the fixture file set. `--write-baseline` reads base c1e496ae8 only (:14, :56-76). PROVEN.
- The lib/mcp/tools/gate.cjs:1616 string holds the gate_answer description, not scripts/mindrian-mcp-server.cjs. PROVEN.

### 9.6 Code and tests tied to the expired commands (slice 5)

- scripts/doctor.cjs handles `--ui-compliance` (:303) and `--heal-room` (:313) itself; it requires neither scripts/heal-command.cjs nor scripts/hmi-status-command.cjs. PROVEN.
- Readers of the two scripts: tests/test-139-acceptance.cjs:36 (requires heal-command.cjs), tests/test-386-registry-readers.cjs:57 (requires hmi-status-command.cjs), tests/test-385-hook-unwire.cjs:351 (exact list with hmi-status-command.cjs), tests/test-hmi-compliance-e2e.cjs:64, tests/test-hmi-status-command.cjs, tests/test-heal-command-room-validation.cjs, tests/test-heal-obs2-regression.cjs, lib/memory/heal-command.test.cjs, lib/memory/run-feynman-tests.cjs:1035 and :1240, tests/test-127.3-sibling-sweep.sh:77 and :104 (ALLOW list), and precedent comments in lib/core/graph-self-heal.cjs:11, :140, lib/core/lazygraph-ops.cjs:757, lib/core/room-root.cjs:40, tests/test-sentinel-self-heal.cjs:8. PROVEN.
- Tests and scripts that read the expired command files by path: lib/memory/soft-alias.test.cjs:111-114 (heal, organize, hmi-status, visualize), tests/test-209-declared-implies-wired.cjs:161-177 (a list that holds the 4 old names and their skills), tests/test-36925-naming.cjs:57-58 (commands/heal.md and skills/heal/SKILL.md), tests/test-hmi-status-command.cjs:391-393, scripts/help-renderer.cjs:230 (a comment on commands/visualize.md:8), tests/test-389-stale-text.cjs:22-30 (mva-brief), tests/test-389-retire-brief.cjs, tests/test-389-session-report.cjs. PROVEN.

### 9.7 Corrections to earlier sections

- Section 1.6: `pws-brain-mcp` is in 75 files outside .planning/, 34 of them in docs/ (`git grep -l pws-brain-mcp -- . ':!.planning' | wc -l` gives 75; with `-- docs` it gives 34). The Goldfish count of 74 and 33 is not reproduced. PROVEN.
- Section 2.2 class D: the active runner rows are tests/run-all-127.sh:61 and lib/memory/run-feynman-tests.cjs:1714 (9.3).
- Open check 3: test-384 is red today on 1 leg (9.5).

## 10. Facts for design r3 (Goldfish round 2 checks, 2026-11-27)

Each line was read in the worktree /home/jsagi/dev/MindrianOS-Plugin-405 (branch work/405-desktop). All 7 reviewer claims of 401-GOLDFISH-R2-implementation-readiness.md are true in code.

### 10.1 The operator scripts (R2-M1, R2-m2)

- scripts/admin-brain-write.cjs (442 lines) holds `neo4j-driver` at :84, :86 and :346, and `mcp-server-brain` at :83, :84 and :86. PROVEN by grep.
- `main` starts at :244 and closes at :436. The usage check is :249-252, the key check (`brainClient.isAvailable()`) is :254-258, the dry-run block is :310-330 and ends with `process.exit(0)`. The execute path is :332-435: comment `// EXECUTE path` (:332), `getNeo4jCreds()` (:336), `loadNeo4jDriver()` (:344), the string `neo4j-driver not loadable` (:346), `directDriverWrite` calls (:362, :400), `process.exit(0)` (:435). PROVEN.
- Helpers and their callers: `loadEnvFile` :58-71 (only caller :74); `getNeo4jCreds` :73-80 (only caller :336); `loadNeo4jDriver` :82-88 (only caller :344); `directDriverWrite` :213-242 with its comment at :210-212 (only callers :362, :400). `toNumber`, `extractCount`, `normalizeRecords` and `appendAudit` have callers in the pre-check and dry-run path (:256-327). The file has no `module.exports`. PROVEN by grep.
- Readers of the file by name: tests/test-252-guard-census.cjs:173 (a KEEP_SET row; census.1 classifies files that hold an executable `isAvailable(` call, :203-215), tests/test-l8g-theo-bare.cjs:168 (an exclusion by name), tests/test-quick-260910-h32-no-brain-write-from-scripts.cjs:60 (a comment). None reads the execute path text. PROVEN by reading; not run.
- lib/brain/curation-batch.cjs (519 lines) holds `neo4j-driver` at :8, :28, :30, :111, :125, :128, :130 and :399, and `mcp-server-brain` at :29, :110, :113, :125, :130, :132, :400 and :455. `loadNeo4jDriver` is :109-134. PROVEN by grep.
- `runLive(isRollback)` is :458-507. It checks the credentials at :459-465 and calls `loadNeo4jDriver()` at :466. The credentials check throws synchronously. `execute()` calls `runLive` at :411 and `rollback()` at :425, only when no runner is injected. PROVEN.
- `grep -rnE "\.(execute|rollback)\(\s*\)" --include=*.cjs scripts lib tests` gives 0 hits outside the library. scripts/curation-132-03-dedup-held-rename.cjs exits 2 or 3 on `--execute` or `--rollback` (:371, :377) and scripts/curation-132-05-pseudonymize.cjs exits 3 (:175), both before any library call. scripts/verify-phase-132.cjs uses `batchLib.scanBatchForUserContent` only (:135) and exits `res.pass ? 0 : 1` (:324); it does not call `execute()`. This corrects section 9.2, last line. PROVEN.
- `toNumber` of curation-batch.cjs has a caller outside `runLive` (:190). `appendAudit` (:150) is called at :483 inside `runLive`; other callers were not searched. UNVERIFIED for `appendAudit`.
- scripts/check-release-payload-ceiling.cjs: `measurePayload` is defined at :69 and exported at :277. On failure it returns `{ ok: false, reason }` (:80-113). On success it returns `{ ok: true, payload: entry }` (:116), and the paths are `payload.files[i].path` (:133). So the success value has no top-level `files` key. PROVEN.

### 10.2 The Pattern 3 sites (R2-M2, R2-m3, R2-m4)

- Hits of `read_neo4j_cypher|get_neo4j_schema|mcp__neo4j-brain__|mcp__pinecone-brain__` under commands/, skills/, agents/, references/ on 2026-11-27: 31 files. Outside rules 1, 3, 4 and O4 of the design they are: skills/brain-connector/SKILL.md:33 and :198; references/brain/query-patterns.md:13 and :227; references/brain/causal-enrichment.cypher:3, :13, :148. PROVEN by grep.
- skills/brain-connector/SKILL.md: :30 says "the MCP path (steps 1-2 below)" and names `mcp-server-brain/`; :32 is step 1 with the label "(Desktop/Cowork MCP)"; :33 is step 2 (`mcp__neo4j-brain__get_neo4j_schema`, legacy); :35 is "Any success = Brain active"; :197 is the table row of mindrian-brain; :198 is the row "neo4j-brain (legacy MCP)"; :200 says "The bottom two rows are the MCP-path alternatives." The skill has no command source (commands/brain-connector.md is absent). PROVEN.
- references/brain/schema.md (86 lines): :9-13 is the "Desktop/Cowork" paragraph with 4 tool lines (one is `brain_write`); :15 says that Brain is not in the plugin `.mcp.json`. That is false today: `.mcp.json`:8-12 registers `mindrian-brain` with scripts/mindrian-brain-mcp-client.cjs. :63 is the heading `## .mcp.json Template`; the snippet (`"neo4j-brain"` :68, `"pinecone-brain"` :77) runs to the end of the file (:86). The only reader by path is agents/brain-query.md:50 (node and relationship taxonomy). PROVEN.
- references/brain/query-patterns.md: :12-13 is step 3 with the pinecone fallback; :224 is the Purpose line of pattern 8 ("Pinecone vector search"); the fenced block is :226-232 with `Tool: mcp__pinecone-brain__search-records` (:227), `top_k` (:230) and `filter` (:231). PROVEN.
- The shim tool `brain_search` takes a strict object with `query`, `namespace` (optional) and `topK` (optional, 1 to 50) (scripts/mindrian-brain-mcp-client.cjs:350-354). It has no `filter` and no `top_k`. PROVEN.
- The shim registers 6 tools: brain_ask (:236), brain_query (:315), brain_schema (:335), brain_search (:349), brain_stats (:366), brain_write (:379). PROVEN.
- references/brain/causal-enrichment.cypher holds `mcp__neo4j-brain__write_neo4j_cypher` at :3 and `mcp__neo4j-brain__read_neo4j_cypher` at :13 and :148, all in `//` comments. package.json:35 lists `references`, so the file ships. A grep for `causal-enrichment` outside docs/, dist/, .planning/, node_modules and CHANGELOG.md gives 0 hits: it has no reader. PROVEN.
- lib/core/rs-nl-to-query.cjs:13 names `mindrian-brain.onrender.com` in a comment. The default origin today is `https://theo-mcp.onrender.com` (lib/core/brain-client.cjs:41). PROVEN.
- tests/test-386-sprout-guidance.cjs SG2 (:70-74) reads the "How to Use" section of query-patterns.md for the sprout rule, `sprouts_required` and `claim_write`; SG4 (:84-88) reads the "Primary Tool: brain_ask" section of the skill. Neither pins a line that rule 5 edits. PROVEN by reading; not run.
- lib/memory/brain-server-resolution.test.cjs: the array AFFECTED_COMMANDS is declared at :87, the entry `'query',` is at :92, CANONICAL_PREFIX is at :100. PROVEN.

### 10.3 The tool lister for both servers (R2-M3)

- tests/test-270-tool-schema-budget.cjs:59 declares `listToolsOverStdio()` with no parameter and spawns the fixed `SERVER` at :69. Its 2 export lines (:574, :676) export `BASELINE, AFTER, DELTA, measure`. PROVEN.
- tests/test-265-mcp-description-hygiene.cjs:134 has a 2-parameter copy `listToolsOverStdio(serverEntry, label)`, but the file has no `module.exports` and calls `process.exit` at :303, so a `require` of it runs the test. PROVEN.
- tests/helpers/mcp-wire-267.cjs is a module (exports :373-382: `hermeticEnv`, `rpcOverStdio`, `wireSnapshot`, `normalizeSchema`, `compareToSnapshot`, `killTree`, `LOCAL_SERVER`, `BRAIN_SHIM`). `hermeticEnv` (:59-97) deletes MINDRIAN_BRAIN_KEY, MINDRIAN_MCP_FIRST, MINDRIAN_MCP_DAEMON and CLAUDE_CODE_SESSION_ID and sets HOME, MINDRIAN_ROOMS_HOME, MINDRIAN_ROOM, MINDRIAN_TRANSPORT=stdio and MINDRIAN_BRAIN_URL=http://127.0.0.1:9. `rpcOverStdio(entryPath, requests, opts)` is at :108. `wireSnapshot` keeps name, title, description and inputSchema of each tool and drops outputSchema (:231-236). LOCAL_SERVER and BRAIN_SHIM name the bin/ forwarders (:29-30). PROVEN.
- Run on 2026-11-27 (scratch script, `hermeticEnv({})` plus `rpcOverStdio(path, [{ method: 'tools/list' }], { env, timeoutMs: 30000 })`): scripts/mindrian-brain-mcp-client.cjs lists 6 tools (brain_ask, brain_query, brain_schema, brain_search, brain_stats, brain_write), largest description 775 B, 0 with outputSchema; scripts/mindrian-mcp-server.cjs lists 76 tools, largest description 2,028 B, 26 with outputSchema. The shim needs no env of its own to start and to answer `tools/list`. PROVEN.
- The shim serves a 1-tool responder (`brain_install_status`) when its packages are absent (scripts/mindrian-brain-mcp-client.cjs:73, :81), and it fires a pre-warm at start (:407-408), never awaited. With MINDRIAN_BRAIN_URL at the loopback the pre-warm reaches no Brain. PROVEN by reading.
- `git check-ignore -v tools/brain-admin/.env` prints `.gitignore:66:.env` (run again on 2026-11-27; the round 2 reviewer had no shell). PROVEN.

## 11. Facts for design r4 (owner rulings O2 and O8 of the card of 2026-11-27 night)

Each line was read in the worktree /home/jsagi/dev/MindrianOS-Plugin-405 (branch work/405-desktop, HEAD 61726c3a1) on 2026-11-27. No repo file was run or written for these facts.

### 11.1 Brain entries in `allowed-tools` (O8)

- Entries with the prefix `mcp__mindrian-brain__` in the frontmatter of commands/: 22 lines in 10 files. act.md:55-56, compare-ventures.md:29-31, find-analogies.md:44-46, find-connections.md:30-31, intel-pipeline.md:43-44, rs-explain.md:31-32, rs-fetch.md:38-39, scheduled-tasks.md:27, scout.md:37-38, suggest-next.md:29-31. By tool: brain_ask 3, brain_query 7, brain_search 6, read_neo4j_cypher 6. PROVEN by an awk count over the frontmatter. This corrects section 1.3 ("23 entries; 7 of the entries are `read_neo4j_cypher`").
- The 10 mirrors hold the same names in one scalar line each: skills/act/SKILL.md:50, compare-ventures:28, find-analogies:40, find-connections:28, intel-pipeline:39, rs-explain:29, rs-fetch:35, scheduled-tasks:21, scout:31, suggest-next:28. The mirror generator writes the list as a string (scripts/build-skill-mirrors.cjs:369-375). PROVEN.
- No other non-comment frontmatter line of a command or a skill matches `mcp__[A-Za-z0-9_-]*(brain|[Tt]heo)`: the scan gives exactly these 20 files. The other MCP names in host-read `allowed-tools` today are `mcp__tavily__tavily-search` (3) and `mcp__pinecone__search-docs` (1). PROVEN.
- Position of the key against the first comment line that holds `---` (the line where the host ends the frontmatter today, 400.1-RESEARCH.md:47 and :242):
  - Host-read TODAY (the key is above that line): commands/scheduled-tasks.md (key :20, comment line :29), commands/scout.md (key :30, comment line :41), skills/scheduled-tasks/SKILL.md (key :21, comment line :22), skills/scout/SKILL.md (key :31, comment line :32). PROVEN.
  - Dead today, host-read after F1 (the key is below that line): act.md (key :49, line :36), compare-ventures.md (:27, :21), find-analogies.md (:39, :24), find-connections.md (:27, :21), intel-pipeline.md (:38, :31), rs-explain.md (:28, :21), rs-fetch.md (:34, :27), suggest-next.md (:27, :21), and their 8 mirrors. PROVEN.
- Each of the 10 lists keeps `Read` when the Brain entries leave (read of the 10 lists). PROVEN.
- Body text that names a Brain tool or the Brain MCP, by command (line numbers below the closing fence): act 166, 168, 524; compare-ventures 65, 69, 92; find-analogies 165, 167, 184; find-connections 66; rs-explain 75, 79; rs-fetch 98; scout 177; suggest-next 77. intel-pipeline and scheduled-tasks name no Brain tool in the body (intel-pipeline.md:106 and :133 state the Part 8 rule only). PROVEN by grep.
- The generated copies under dist/ hold the old names in an `allowed-tools` line in 22 files (`git grep -n allowed-tools -- dist | grep -c mindrian-brain`). dist/ holds 267 `*.md` files. PROVEN.
- No file under hooks/, scripts/ or lib/ sets `permissionDecision` to `allow` (0 hits; scripts/card-before-answer-hook.cjs:85 sets `deny`). The shipped root settings.json (package.json:17) holds `agent` and `statusLine` only, no `permissions` key. PROVEN.
- The Part 8 inspection matcher is exported: `BRAIN_SHAPED_TOOL_MATCHER` at lib/core/brain-response-sanitize.cjs:151, export at :480. It matches the plugin-scoped name, the unscoped name, the Theo servers and any `__brain_<tool>` name. PROVEN by reading.
- Meaning of the key in the host: a tool on the `allowed-tools` list of a command or a skill is pre-approved while the command is active. CITED (401-F1-PLAN-staged.README.md:66 "Tool totals that become pre-approved"; the host permissions doc). A permission rule for a plugin server must use the plugin-scoped form (400.1-RESEARCH.md:160, CITED). Whether a tool that is absent from the list stays callable (the list does not restrict) is CITED, UNVERIFIED in a run: design AC3a.4 checks it. scripts/check-shape-declaration.cjs:329-335 treats the list as restrictive for AskUserQuestion; that is a repo rule, not a host fact.
- Pinned readers of these lists: lib/memory/brain-server-resolution.test.cjs T1 (function `t1_canonical_prefix_in_frontmatter`, :164) judges only entries that match `/^mcp__\S+brain\S*__/`; with 0 Brain entries it has no violation from the lists. tests/test-314-command.cjs:85-88 pins the list of one other command (3 tools, no Brain). No test pins the Brain entries of the 10 commands outside the keep-list files. PROVEN by reading; not run.

### 11.2 The staged F1 plan and the Brain entries

- 401-F1-PLAN-staged.md does not edit a key or a value: "Not in this plan: a change of a frontmatter key or value; the unscoped tool-name sweep (K6)" (:66). PROVEN.
- F1 makes `allowed-tools` host-read in 109 files: host-read count 118 before, 227 after (:27, :107-108, :254, :266). The threat row T-401F1-01 has the disposition "accept" (:240). The SUMMARY note counts "MCP names 40" among the tools that become pre-approved (:216; README :66). PROVEN.
- Consequence for the Brain entries: F1 alone makes 14 old-name read entries and 5 old-name `read_neo4j_cypher` entries host-read in 8 more commands and their 8 mirrors. The other 3 entries are host-read today: scheduled-tasks.md:27 and scout.md:37 (brain_query), scout.md:38 (read_neo4j_cypher). The old name does not match the plugin-scoped tools (400.1-RESEARCH.md:160), so on a normal plugin install the permission prompt stays. On an install with a user-level or project-level server whose key is `mindrian-brain`, the name `mcp__mindrian-brain__<tool>` exists (section 1.1) and those commands pre-approve it. The Part 8 guard inspects that route and does not trust it (scripts/part8-egress-guard-hook.cjs:261-267). PROVEN for the file facts; the host effect is CITED.
- The F1 plan names no step that removes or checks a Brain entry. It gives that check to "the K6 plan of Phase 401" (:240). Design r4 slice 3a is that step.

### 11.3 Agent `tools:` lists (state before Phase 401)

- 10 plugin-scoped Brain read entries in 5 agents: agents/brain-query.md:8-9 (brain_ask, brain_search), grading.md:8-9 (brain_ask, brain_search), investor.md:8-9 (brain_ask, brain_search), persona-analyst.md:13-14 (brain_search, brain_query), research.md:15-16 (brain_ask, brain_search). No `brain_write`. tests/test-391-agent-tools-naming.cjs APPLIED_TOOLS pins them. PROVEN.
- No agent holds a Brain name under an `allowed-tools` key (2 agents have the key: research-lane-analyst.md:13, dominant-design-researcher.md:17; they list Read and Tavily names). scripts/check-brain-tool-liveness.cjs:312 records that the host does not apply `allowed-tools` for plugin agents. PROVEN by reading.
- Whether a Brain entry in an agent `tools:` list removes the permission prompt inside the subagent is UNVERIFIED. Phase 401 adds no such entry. Design AC3.5 part c records the behaviour.

### 11.4 O2 (LOCKED: `tools/brain-admin/`)

- No new code fact. Sections 9.1 and 10.3 hold the proof that `tools` is not in package.json `files` and that `tools/brain-admin/.env` is ignored (.gitignore:66).

## 12. Facts for design r4.1 (Codex review; F1 and the tool lists, 2026-11-27)

Method: one read-only node script on standard input over commands/*.md, skills/*/SKILL.md and agents/*.md. Trees: work/405-desktop at 1affaf0ab, main at 88c8306e7, work/401-f1-frontmatter at acb4de477. The 3 trees give the same result. Full tables: 401-F1-PERMISSION-AUDIT.md section 3. All facts PROVEN unless marked.

### 12.1 The key `allowed-tools` by state

- 255 surface files; 253 offend rule F1; 227 hold the key `allowed-tools`.
- Host-read today: 118 files (commands 57, skills 59, agents 2), 455 entries. Value forms: block 50, flow 2, scalar 66.
- Dead text today (below the first inner triple-dash line): 109 files (commands 55, skills 54), 554 entries. Value forms: block 55, scalar 54. No list straddles the split line.
- The 109 by class (files, entries): read-only 109, 196; AskUserQuestion 96, 96; Write 91, 91; bare `Bash` 105, 105; Bash with a pattern 0; WebFetch and WebSearch 6, 10; Task and Agent 16, 16; MCP 16, 40 (server key `mindrian-brain` 38 entries, `tavily` 2).
- The 118 by class (files): read-only 100; AskUserQuestion 110; Write 47; bare `Bash` 100; Bash with a pattern 14; network 14; dispatch 9; MCP 6; `Skill` 2.
- Commands with a bare `Bash` pre-approval: 49 today; 102 of 113 after F1 as staged. Commands with `Write`: 23 today; 69 after.
- The counts of 401-F1-PLAN-staged.README.md:66 are confirmed.

### 12.2 `allowed-tools` is the only host-read key that changes state

- Keys that gain host-read files with F1: connector 253, kind 109, frameworks 109, allowed-tools 109, produces 107, inputs 107, autonomous_safe 107, job_when, job_want, job_so and job_sentence_status 27 each, ui_reference 22, layer 21, layer_why 19, hitl_why 18, hitl_shape 13, requires_evidence 10, lens_type, lens_set and rotation_mode 8 each, synthesizer 6, hitl_stages 5, canon_parts 4, cirs_relationship, persistence and emits_evidence_claims 2 each.
- Of these, only `allowed-tools` is a field of the host (CITED 2026-11-27: code.claude.com/docs/en/skills, frontmatter reference, 20 fields). So F1 has 2 effects on the host: the dead text leaves the body, and the 109 lists become live.
- All 15 agent `tools:` lists are above the split line (host-read today). F1 changes no agent permission.

### 12.3 The mechanism (CITED from the official docs on 2026-11-27; no live run)

- Skills doc, "Pre-approve tools for a skill": the key "grants permission for the listed tools during the turn that invokes the skill, so Claude can use them without prompting you for approval. The grant clears when you send your next message". "It does not restrict which tools are available."
- Same doc: "A command file in `.claude/commands/` accepts the same fields except `name` and `paths`."
- Permissions doc, "Match all uses of a tool": "`Bash` Matches all Bash commands"; "`Bash(*)` is equivalent to `Bash`". A bare file-tool name also covers paths outside the working directories.
- Permissions doc: an unanchored allow glob (`*`, `mcp__*`) is skipped; a rule for a plugin server needs the plugin-scoped name; "PreToolUse hooks run before the permission prompt".
- UNVERIFIED: that the key of a PLUGIN command or skill is applied like the key of a project skill (the doc section names project and personal skills; commands/scout.md:23-30 was written on that assumption). UNVERIFIED: that a PreToolUse hook runs on a call that a skill pre-approved (owner ruling O8 asks for that live test).

### 12.4 Repository readers of the key

- Shipped scripts: scripts/build-skill-mirrors.cjs:369-377; scripts/check-shape-declaration.cjs:329-335 and :594; scripts/build-render-coverage.cjs:300 and :400; scripts/stamp-firing-block.cjs:145-197; scripts/check-skill-spec.cjs:148-151; scripts/verify-release:151-159; scripts/check-brain-tool-liveness.cjs:288-316 (agents).
- Tests: tests/test-265-swarm-task-grant.cjs:61-80 (with data/subagent-dispatch-grants.json), lib/memory/brain-server-resolution.test.cjs:118-140, tests/test-200-local-tier0.cjs:41-45, tests/test-361-command-contract.cjs, tests/test-363-command-contract.cjs, tests/test-364-command-contract.cjs, tests/test-4002-command-contract.cjs, lib/memory/mcp-stack-fallback.test.cjs.
- tests/test-200-local-tier0.cjs:42 splits the text at the first triple dash (`src.split('---')[1]`). Its "no Brain tool" check of rs-experts and rs-thesis reads only the top part of the frontmatter today and passes without a look at the list.
- `node scripts/check-shape-declaration.cjs --check` on 1affaf0ab prints 0 violation lines with the word "restrictive". So an absent `allowed-tools` key in 55 commands is not expected to move that gate. The effect on scripts/check-render-coverage.cjs is UNVERIFIED; the F1 plan r2 measures it (gate G6, in the middle and after).

### 12.5 Where a release runs a check without an edit of scripts/release.sh

- scripts/doctor.cjs: acceptance point `coverage-gate` (the `gates` array near :1253; `severity: 'blocker'`; `applies_to: ['pre-tag', 'full']`). It runs each listed script with `--check` (60 s limit) and fails on a non-zero exit.
- scripts/release.sh:724 runs `--acceptance --pre-flight`; :887 runs `--acceptance --pre-tag`; :1860 runs the full form.
- scripts/release-lib/suite-gate.sh:35 holds RELEASE_GATE_SUITES (tests/run-all-366.sh, tests/run-all-395.sh); tests/test-366-suite-gate.cjs:118 pins that list. The F1 plan r2 does not use this route.
- The pre-commit hook source is scripts/hooks/pre-commit with a byte-identical twin scripts/hooks/pre-commit-room-minto-guard.sh (tests/test-235-cirs-commit-gate-worktree.cjs). The F1 plan r2 does not edit it.
- package.json `files` holds `scripts` and `data`; it does not hold `tools`, `tests` or `dist`. So a check script and its fixture must live under scripts/ and data/ to work on an installed plugin.

### 12.6 Overlap with the boundary fixes (quick 261127-bnd)

- Files in both plans: commands/rs-explain.md, compare-ventures.md, find-connections.md, find-analogies.md, whitespace.md, file-meeting.md, update.md and their 7 mirrors. The boundary plan edits body lines there and states "do not edit frontmatter" for rs-explain. The F1 plan r2 edits frontmatter lines only.
- The branch fix/261127-boundary did not exist in the repository on 2026-11-27 (`git branch -a`). The base sha of the F1 plan is therefore a value that the main session gives.

### 12.7 Corrections

- 401-DESIGN.md r4 slice 3a fact 1 cited the staged README for the pre-approval mechanism. The source is now the official doc (12.3).
- r4 section 7 said that the design cannot enforce the release order. 12.5 gives a route that needs no edit of scripts/release.sh.
