---
phase: 401
kind: design (EGM Elephant, narrow)
revision: r2
date: 2026-11-27
status: for one narrow Goldfish re-review (sections 4 slice 2, slice 3, slice 5, slice 7; section 5; section 9)
previous: 401-DESIGN-r1.md (unchanged copy of r1)
inputs: 401-CONTEXT.md (owner rulings, LOCKED 2026-11-27), 401-RESEARCH.md (sections 0 to 9), 401-GOLDFISH-R1-implementation-readiness.md, 401-GOLDFISH-R1-codebase-details.md, 401-GOLDFISH-REPORT-R1.md
---

# Phase 401 DESIGN r2: hygiene and cheap context cuts (the rest, after F1)

## 0. Resolution of Goldfish round 1

Reviewer R = implementation readiness (M1 to M9, N1 to N10). Reviewer C = codebase details (M1 to M5, m1 to m6). Each claim was checked in code before the edit (401-RESEARCH.md section 9).

| Finding | Outcome | Where fixed |
|---|---|---|
| R-M1 AC2.2 exact set misses the 401 files | FIXED | slice 2 AC2.2; section 5.2 |
| R-M2 O2 move ships an operator key tool | OWNER (O2 reopened; safe default designed) | slice 2 class O; section 9 O2 |
| R-M3 refusal has no exit code, shape or test | FIXED | slice 2 class O, AC2.7, AC2.8 |
| R-M4 no rule for guard rows; verify-phase-132; fixture 127.1 | FIXED | slice 2 "Pinned tests" (rule G1) |
| R-M5 AC6.2 count 170 is wrong after slice 5 | FIXED | slice 6 AC6.2 |
| R-M6 absolute counts in slice 5 | FIXED | slice 5 pins and AC5.1 |
| R-M7 two mechanisms for B1; run-step list open | FIXED | slice 5 mechanisms S5-B1 and S5-RS |
| R-M8 descriptionOf cannot be exported in 1 line | FIXED | slice 7 Z1 (helper module) |
| R-M9 test-270 re-base owner and accessor fallback | FIXED | slice 4 task 0 and gate; section 7 |
| C-M1 tests that load heal-command.cjs and hmi-status-command.cjs | FIXED (scope: the 2 scripts stay in 401) | slice 5; section 5.4 |
| C-M2 descriptionOf export | FIXED (same as R-M8) | slice 7 Z1 |
| C-M3 test-270 has 2 export lines | FIXED | slice 7 Z3 |
| C-M4 comment lines that the codemod rules do not reach | FIXED | slice 3 rule 4 |
| C-M5 brain-admin.cjs in scripts/ ships | OWNER (same as R-M2) | slice 2 class O; section 9 O2 |
| R-N1 F1 gate on slice 1 | FIXED | section 3 rule 6 |
| R-N2 r-and-d list; 401 tooling breaks the total | FIXED | section 5.1 |
| R-N3 scripts/dev ships | FIXED (tools/401/) | slices 1, 3; section 6 |
| R-N4 "4 command bodies"; paragraph boundary | FIXED | slice 3 rules 2, 3 |
| R-N5 method to read shim tool names | FIXED | slice 3 N2 |
| R-N6 T4 choice | FIXED (stays red, recorded) | slice 3 "Pinned tests" |
| R-N7 400 B limit has no test; Step 0 rule | FIXED | slice 6 Step 0, AC6.3 |
| R-N8 gate_answer trim file | FIXED, file corrected (lib/mcp/tools/gate.cjs:1616, not scripts/mindrian-mcp-server.cjs) | slice 7; section 6 |
| R-N9 env switch name; test-384 state | FIXED | slice 4 T2, task 0 |
| R-N10 permission prompt change is not an owner item | OWNER (O8) | section 9 O8; section 8 risk 3 |
| C-m1 cited lines are comments | FIXED | slice 2 class D |
| C-m2 fixtures/127.1 stays | FIXED | slice 2 class O; section 5.2 |
| C-m3 comment lines that name the folder | FIXED | slice 2 class O |
| C-m4 AC3.1 against O4 | FIXED | slice 3 AC3.1 |
| C-m5 pws-brain-mcp count 74 and 33 | CONTESTED: `git grep -l pws-brain-mcp -- . ':!.planning' \| wc -l` gives 75, `-- docs` gives 34 (RESEARCH 9.7); the counts in section 5.3 are now relative | section 5.3 |
| C-m6 N1 against the reference table | FIXED | slice 3 D3.1 table row 3 |

Totals: Majors 12 FIXED, 0 CONTESTED, 2 OWNER (both are O2). Minors 14 FIXED, 1 CONTESTED, 1 OWNER (O8, a new owner item).

## 1. Goals

- G1. No shipped command, skill, agent or reference names a Brain tool that does not exist on the surface where the text runs.
- G2. The folder `mcp-server-brain/` is gone and no live code path needs it (R4).
- G3. The MCP tool list does not send the same `$schema` line once per tool.
- G4. The 6 expired commands are gone, with their rows and pins moved in one commit set.
- G5. The firing block is short, and it has one source.
- G6. Size limits exist as tests, so the surface stays small.
- G7. The Part 8 matchers, their fixtures and the release guards stay byte-unchanged by this phase.
- G8. No operator tool and no Phase 401 dev tool enters the npm payload.

## 2. Non-goals

- F1 (separate plan, OR-14).
- Any edit of hooks/hooks.json, lib/core/brain-response-sanitize.cjs:151, data/theo-tool-classes.json, scripts/release.sh or scripts/check-release-payload-ceiling.cjs.
- "State repeated parameter rules once in the server instructions" (study Phase A row 5). It is cut: only 268 B of parameter text repeats, and the instructions have 1 free byte after 405 (RESEARCH section 3).
- A new include mechanism for skills. An include that the host expands saves no tokens (RESEARCH section 4).
- Removal of history: docs/, CHANGELOG.md and r-and-d/ are not swept.
- Nav-block trims: O7 LOCKED, they move to Phase 402.
- A strip of frontmatter comment lines and phase-id lines in general (study Phase A row 4). F1 rewrites these lines. Slice 3 rule 4 edits only the 9 comment lines that hold a dead Brain name (RESEARCH 9.4).
- Deletion of scripts/heal-command.cjs and scripts/hmi-status-command.cjs. They stay in Phase 401 (section 5.4); a later quick task may remove them with their tests.

## 3. Rules for every sweep

1. Measure first. Each slice starts with `node tools/401/measure.cjs` (slice 1) and records the count in its SUMMARY. A count that differs from this design is reported, not forced.
2. Edit sources only. commands/ is the source of the mirrors; skills mirrors come from `node scripts/build-skill-mirrors.cjs`; dist/ comes from `node scripts/build-dist-bundles.cjs`. Do not edit a generated file by hand.
3. A slice that edits commands/, skills/ or agents/ starts after F1 is on main.
4. A pinned test or fixture moves only in the slice that names it, with the reason in the commit message. Do not weaken a check. A test may get a new leg; a leg may not lose an assertion except by rule G1 (slice 2) or S5-B1 (slice 5).
5. The keep-list test of slice 1 must be green before and after every slice.
6. Common gates for every slice: `node scripts/build-skill-mirrors.cjs --check`, `node scripts/build-connector-registry.cjs --check`, `node scripts/build-orchestration-projection.cjs --check`, `node scripts/check-render-coverage.cjs`, `node scripts/check-shape-declaration.cjs`, `node scripts/run-harness.cjs --check`, `node scripts/doctor.cjs --acceptance`, tests/test-401-keep-list.cjs, tests/test-396-theo-route-matrix.cjs, tests/test-391-agent-tools-naming.cjs, tests/test-400-description-budget.cjs. Slices 2 to 7 also run tests/test-401-frontmatter-split.cjs (from F1). Slice 1 is exempt from that gate, because it may run before F1 is on main.
7. A slice that changes skills/ ends with one separate commit "regenerate dist". The first such commit is large (dist is at beta.52).
8. Counts that a later phase can move are written relative to the value on disk before the slice ("the pre-slice count minus 6"). The SUMMARY records the measured value before and after.
9. Dev tools of this phase live under tools/401/. package.json `files` does not list `tools` (package.json:20-40), so they do not ship (RESEARCH 9.1).

## 4. Slices

### Slice 1: keep-list guard and the measuring script

Safe before the 405 foundation: YES (new files only). F1 is not a gate (rule 6).

- Create tools/401/measure.cjs: prints, from disk, the counts of RESEARCH section 0 (pattern, files, occurrences, by folder) and the tool-list bytes. Read only. `--json` for tests. It reports the files of the group "Phase 401 tooling" (section 5.1) on a separate line, so that the 401 files do not change the counts of the other groups.
- Create tests/test-401-keep-list.cjs with these legs:
  - L1 the literal `pws-brain-mcp` is in hooks/hooks.json (2 matcher lines), in BRAIN_SHAPED_TOOL_MATCHER and in `retired_servers` of data/theo-tool-classes.json. The leg checks the substring only, so 405 slice 10 can add its literal.
  - L2 each file of keep-list A (section 5.1) holds `mcp__mindrian-brain__` at least once.
  - L3 each file of keep-list B class K (section 5.2) holds `mcp-server-brain`. Slice 2 makes L3 an exact-set leg (AC2.2).
  - L4 a mutation arm: a planted copy with the literal removed fails L1, L2 and L3.
- Create tests/run-all-401.sh (F1 may have made it; then extend it).
- AC1.1 the test is green on main as it is today. AC1.2 the mutation arm fails for each leg. AC1.3 the script counts equal RESEARCH section 0 on the commit of the slice, or the SUMMARY lists each difference. AC1.4 slice 1 creates tools/401/measure.cjs and no file under scripts/.

### Slice 2: remove mcp-server-brain/ (R4)

Safe before the 405 foundation: YES, after F1 and after O2 is answered (O1 and O3 are LOCKED YES). It touches no 405 file because scripts/release.sh stays as it is. GUESS: 405 r4.1 may reuse code in lib/core/doctor/mcp-surface-module.cjs; slice 2 changes only its comment at :35. The planner checks the 405 file matrix at plan time.

- Pattern: `mcp-server-brain`. Count on disk: 15 files in the folder, 57 files outside it (RESEARCH 2.2).
- Codemod: none. Hand edits by class (RESEARCH 2.2 and 9.2):
  - Folder: `git rm -r mcp-server-brain/`, after the class O move.
  - Class D: delete tests/127.1-query-embedder.test.cjs, tests/test-127.2-00-brain-edge-bundle.sh, lib/memory/mcp-server-brain-deps.test.cjs. Remove their active rows: lib/memory/run-feynman-tests.cjs:947-968 and :1714 (the comment at :1709 is reworded), tests/run-all-3696.sh:167, tests/fixtures/3696-known-failures.json:24-25, tests/run-all-127.sh:61 (the array entry; the runner counts a missing suite as FAILED at :98-106) and the comment at :22. Remove .gitignore:93-94 and .env.brain.template:31.
  - Class E: reword 5 comments and pointers so that they do not name the folder (lib/core/arbitration.cjs:65, lib/core/doctor/mcp-surface-module.cjs:35, lib/memory/test-rs-brain-substrate-shape.cjs:14, tests/test-brain-client-params.cjs:7-8 and :45, skills/brain-connector/SKILL.md:30).
  - Class O, the admin key tool. Safe default (O2 option A; it runs only when the owner answers O2 = A):
    - Move mcp-server-brain/brain-admin.cjs to tools/brain-admin/brain-admin.cjs with `git mv`. The only edit: replace its 4 em-dashes (:5, :8, :157, :254) with hyphens. The `.env` path needs no edit: the file reads `path.join(__dirname, '.env')` (:22), which is now tools/brain-admin/.env. The `.env` rule at .gitignore:66 ignores that path (`git check-ignore` PROVEN).
    - Create tools/brain-admin/.env.example with the 2 variable names of mcp-server-brain/.env.example:14-15 (SUPABASE_URL, SUPABASE_SERVICE_KEY), with no values.
    - In commands/admin.md change the 9 calls (:112, :116, :174, :219, :251, :271, :301, :320, :350) to `node "${CLAUDE_PLUGIN_ROOT}/tools/brain-admin/brain-admin.cjs"`. Add one first step: when the file is absent, print one line "This is an operator tool. It runs only from a dev checkout of MindrianOS." and stop. On an npm install the file is absent, which is the state today (RESEARCH 2.1).
    - If O2 = B (retire): delete brain-admin.cjs with the folder; commands/admin.md loses the key sections and states in one line that key management is retired. If O2 = C: see section 9.
  - Class O, the operator scripts (O3 LOCKED YES):
    - Delete scripts/export-pinecone-embeddings.cjs and scripts/load-embeddings-into-neo4j.cjs. No test or runner names them (RESEARCH 9.2).
    - tests/fixtures/127.1/ stays. 3 tests in tests/run-all-127.sh read it (RESEARCH 9.2). Its `produced_by` text names a deleted script; that text is history and does not change.
    - scripts/admin-brain-write.cjs: in `--execute` mode, before the key check at :255, write the refusal (below), append one audit line `{ outcome: 'refused', reason: 'brain_backend_retired' }` with the existing appendAudit, and exit 1. Delete `loadNeo4jDriver` (:82-88) and its comments at :83-84. `--dry-run` keeps its current behaviour.
    - lib/brain/curation-batch.cjs: `loadNeo4jDriver()` (:109-134) throws an Error with `code = 'brain_backend_retired'` and the refusal message; it builds no path. Reword the comments at :29, :110-124, :400, :455 so that they do not name the folder.
    - Refusal shape, one line on stderr, no stdout: `<script>: brain_backend_retired: the Neo4j Brain back end is retired; Brain writes go through Theo. Nothing was written.` where `<script>` is `admin-brain-write` or `curation-batch`. Exit code 1 (the existing code for a refused write, :340, :348). Exit 1 keeps the reason of tests/test-252-guard-census.cjs:173 true.
    - scripts/verify-phase-132.cjs: no edit. It names neither the folder nor the driver; its live path reaches curation-batch `execute()`, which now refuses (RESEARCH 9.2).
  - Class K and class H: no edit (O1 LOCKED YES).
- Pinned tests and fixtures that move. Rule G1: a guard row that names a deleted file becomes an absence assertion for that path; a row that names a kept file stays as it is. Rows today:
  - tests/fixtures/3696-known-failures.json (1 entry out), lib/memory/run-feynman-tests.cjs (2 rows out), tests/run-all-127.sh (1 array row out), tests/run-all-3696.sh (1 row out).
  - tests/test-252-guard-census.cjs:173, tests/test-l8g-theo-bare.cjs:168, tests/test-quick-260910-h32-no-brain-write-from-scripts.cjs:60, tests/run-all-132.sh:33, lib/memory/curation-batch.test.cjs: no change. They name kept files (admin-brain-write.cjs, curation-batch.cjs), and the refusal keeps each stated reason true.
  - No guard row names the 2 deleted scripts today (RESEARCH 9.2), so rule G1 adds 0 absence assertions there. AC2.4 covers them.
- Create tests/test-401-admin-tool-not-shipped.cjs:
  - P1 package.json `files` holds no entry that is `tools` or starts with `tools/`.
  - P2 `measurePayload(ROOT)` of scripts/check-release-payload-ceiling.cjs:277 returns no path that starts with `tools/` and no path that ends with `brain-admin.cjs`.
  - P3 mutation arm: the pure helper `shippedOperatorFiles(paths)` of the test returns `['tools/brain-admin/brain-admin.cjs']` for a planted list that holds that path, and `[]` for the real payload.
  - P4 tools/brain-admin/brain-admin.cjs exists in the tree (the move happened) when O2 = A.
- Create tests/test-401-brain-backend-retired.cjs:
  - R1 spawn `node scripts/admin-brain-write.cjs --execute` with HOME set to a temp folder and no MINDRIAN_BRAIN_KEY: exit code 1, stdout empty, stderr starts with `admin-brain-write: brain_backend_retired:`, and the temp audit file holds one line with `reason: "brain_backend_retired"`. Red before: today the run stops at :255 with "MINDRIAN_BRAIN_KEY not set".
  - R2 `require('lib/brain/curation-batch.cjs').loadNeo4jDriver()` throws an Error with `code === 'brain_backend_retired'` and a message that starts with `curation-batch: brain_backend_retired:`. Red before: today the Error has no code.
  - R3 neither file holds the string `mcp-server-brain` or `neo4j-driver`.
- AC2.1 `git ls-files mcp-server-brain` is empty.
- AC2.2 `git grep -l mcp-server-brain -- . ':!docs' ':!CHANGELOG.md' ':!.planning'` returns exactly the set EXPECTED_K of tests/test-401-keep-list.cjs: the 10 class K files, data/capability-ledger.json, and the Phase 401 files that hold the literal by name: tests/test-401-keep-list.cjs, tools/401/measure.cjs and tests/test-401-brain-backend-retired.cjs (leg R3). Leg L3 becomes an exact-set compare against EXPECTED_K. A new file that holds the literal fails L3.
- AC2.3 with O2 = A: `/mos:admin list` runs on a dev checkout with tools/brain-admin/.env present, and prints the one-line refusal on a checkout without the file. With O2 = B: the command states that key management is retired.
- AC2.4 no file under lib/, scripts/, commands/, skills/, tools/ builds a path that contains `mcp-server-brain`, and scripts/export-pinecone-embeddings.cjs and scripts/load-embeddings-into-neo4j.cjs are absent.
- AC2.5 scripts/release.sh, scripts/check-release-payload-ceiling.cjs and both step-hash fixtures are byte-unchanged (`git diff --stat` shows none of them).
- AC2.6 tests/run-all-341.sh and tests/run-all-310.sh pass.
- AC2.7 tests/test-401-admin-tool-not-shipped.cjs passes (P1 to P4).
- AC2.8 tests/test-401-brain-backend-retired.cjs is red before the edit (R1, R2) and green after (R1 to R3).
- Extra gates: `bash tests/run-all-127.sh` (the 3 remaining 127.1 suites keep their state from before the slice), `bash tests/run-all-132.sh`, `bash tests/run-all-3696.sh`, `node lib/memory/run-feynman-tests.cjs`, `node tests/test-252-guard-census.cjs`, `node tests/test-l8g-theo-bare.cjs`, `node tests/test-quick-260910-h32-no-brain-write-from-scripts.cjs`, `node tests/test-341-payload-ceiling.cjs`.

### Slice 3: Brain tool names and stale server names

Safe before the 405 foundation: file-disjoint, but it WAITS for 405 slice 10 and the SP8 verdict. Reason: SP8 gives the real prefix on the Desktop Code tab, and slice 10 is the one edit of the matchers; then the machine-read names are written once. Waiting costs nothing: the model resolves the wrong prose name today (RESEARCH 1.1). Also after F1 (F1 makes the `allowed-tools` lines host-read). Also after owner item O8.

Decision D3.1, which name is right:

| Place | Form | Reason |
|---|---|---|
| Machine-read fields (`allowed-tools` in commands and mirrors; agent `tools:`) | `mcp__plugin_mos_mindrian-brain__<tool>`, only for the 5 read tools of the shim (brain_ask, brain_query, brain_schema, brain_search, brain_stats); `brain_write` is never written | the host matches the exact string; proven on the CLI; expected on the Desktop Code tab (SP8) |
| Prose and comments in commands, skills, agents, references | the bare tool name plus the server: "the `brain_ask` tool of the mindrian-brain server" | right under every prefix: plugin scope, user scope, a bridged chat server; no prefix to go stale |
| One reference table, references/brain/query-patterns.md | bare name, then the plugin-scoped name, then the user-scope and project-scope form written as a pattern in words ("`mcp__` plus the server key that the user chose plus `__` plus the tool"), and the line "in the Desktop chat this server is absent; say so" | one place holds the prefixes; the unscoped literal is not written, so N1 holds with no exclusion |
| Desktop chat | no mindrian-brain name is right there (the server does not load) | chat method comes from theo-context (405 section 3.6); chat behaviour of commands is the 405 end slice |

- Pattern 1: `mcp__mindrian-brain__([a-z_0-9]+|\*)`. Count: 115 files, 262 occurrences; in scope 41 files (16 commands, 17 skills, 6 agents, 2 references).
- Pattern 2 (dead tool names): `read_neo4j_cypher`, `get_neo4j_schema` in commands and skills (8 + 9 and 4 + 5 files).
- Pattern 3 (stale servers in shipped text): `mcp__neo4j-brain__`, `mcp__pinecone-brain__`, the "(Desktop/Cowork MCP)" and "(legacy)" lines of skills/brain-connector/SKILL.md:32-33 and :198, references/brain/schema.md:10-13 and :68-77, references/brain/query-patterns.md:13 and :227, lib/core/rs-nl-to-query.cjs:13 (1 comment), and the HTML comments of agents/brain-query.md:34, grading.md:34, investor.md:34, research.md:39.
- Codemod: create tools/401/brain-name-codemod.cjs (dev only, not shipped, `--check` and write modes, idempotent). Rules:
  1. In an `allowed-tools` list, rewrite an entry whose tool is one of the 5 read tools to the plugin-scoped name; delete an entry whose tool is not one of the 5 (this deletes each `read_neo4j_cypher` entry). Do not add an entry.
  2. In prose of commands/, agents/, references/brain/ and skills/brain-connector/, rewrite `mcp__mindrian-brain__X` in backticks to the bare `` `X` `` and add "of the mindrian-brain server" once per paragraph. A paragraph is a run of non-blank lines between blank lines; each list item is its own paragraph; a fenced code block is one paragraph. The wildcard form `` `mcp__mindrian-brain__*` `` is not rewritten by rule 2; rule 4 handles its 1 site.
  3. By hand, not by the codemod: delete the fallback clause that names `read_neo4j_cypher` or `get_neo4j_schema` at 5 sites in command bodies (deep-grade.md:74, diagnose.md:64, grade.md:74, pipeline.md:86, compare-ventures.md:92). Review each site.
  4. By hand, the comment lines that rules 1 and 2 do not reach (9 sites, RESEARCH 9.4):
     - commands/rs-experts.md:31 and rs-thesis.md:32: rewrite to `# The Brain read tool is intentionally absent (BUG 2 fix):`; the 2 continuation lines stay.
     - agents/analogy-query-fetcher.md:13 and competitor-watch-fetcher.md:14: rewrite each unscoped name to the bare name plus "of the mindrian-brain server".
     - agents/brain-query.md:34, grading.md:34, investor.md:34, research.md:39: drop the server list in parentheses; the line reads "Phase 95.6 D-10: Brain access declared explicitly via the tools list; no implicit MCP inheritance." (research.md keeps "Brain + Tavily access").
     - commands/rs-thesis.md:98: "The frontmatter carries no mindrian-brain tool".
     - The mirrors (skills/rs-experts/SKILL.md:29, rs-thesis/SKILL.md:30 and :96) follow by `node scripts/build-skill-mirrors.cjs`.
  F1 rewrites frontmatter comment lines and deletes none (401-F1-PLAN-staged.md:66), so AC3.2 does not depend on F1 for these sites.
- Then: `node scripts/build-skill-mirrors.cjs`, then the dist commit.
- Pinecone entries in 3 agent `tools:` lists (O4 LOCKED YES): remove `mcp__pinecone-brain__search-records` from agents/brain-query.md:10, investor.md:10, research.md:17 and the fallback clauses at brain-query.md:62 and research.md:68; tests/test-391-agent-tools-naming.cjs APPLIED_TOOLS (:48, :54, :58) moves in the same commit with the O4 record (401-CONTEXT.md, 2026-11-27). ALLOWED_BEFORE (:66-80) does not change, so keep-list leg L2 holds.
- Pinned tests that move:
  - lib/memory/brain-server-resolution.test.cjs: :100 CANONICAL_PREFIX becomes the plugin-scoped prefix; remove `query` from AFFECTED_COMMANDS (:87), because /mos:query is retired (data/command-deprecations.json:4-11). T4 (docs/install/BRAIN-SETUP.md has no `mcpServers` snippet) is red before this slice for a reason outside the slice; it stays red with no edit, and the SUMMARY names it as a failure from before the slice with a backlog line. The test file is not weakened.
  - lib/core/mullins-scaffold.cjs:240 and lib/core/mullins-scaffold.test.cjs:82 move together to the plugin-scoped name (2 lines).
- Keep-list: section 5.1.
- Create tests/test-401-brain-tool-names.cjs:
  - N1 zero `mcp__mindrian-brain__` in commands/, skills/, agents/, references/.
  - N2 every `mcp__plugin_mos_mindrian-brain__X` in a machine-read field has X in SHIM_TOOLS minus `brain_write`. SHIM_TOOLS comes from a static read of scripts/mindrian-brain-mcp-client.cjs: the regex `/server\.registerTool\(\s*'([a-z_]+)'/g` over the file text (no server start; RESEARCH 9.4). N2 also asserts that the regex finds 6 names, so a change of the registration form fails the test.
  - N3 zero `read_neo4j_cypher`, `get_neo4j_schema`, `mcp__neo4j-brain__`, `mcp__pinecone-brain__` in commands/, skills/, agents/, references/brain/query-patterns.md.
  - N4 mutation arms for N1 to N3.
- AC3.1 the measuring script reports 0 in-scope files, and the keep-list files are unchanged (`git diff --stat` names none of them), with one named exception: tests/test-391-agent-tools-naming.cjs changes in APPLIED_TOOLS only (O4).
- AC3.2 tests N1 to N4 pass.
- AC3.3 the three matcher strings are byte-identical to the state after 405 slice 10 (tests/test-396-theo-route-matrix.cjs).
- AC3.4 the registries and the harness manifest do not change (`--check` gates; `git diff --stat data/` is empty, except agent rows that O4 changes).
- AC3.5 LIVE, one CLI session: a command of the sweep (for example /mos:rs-explain) calls `mcp__plugin_mos_mindrian-brain__brain_ask`, and the Part 8 PreToolUse hook still runs on that call. The permission behaviour follows O8.
- AC3.6 if SP8 reports another prefix on the Desktop Code tab, the codemod writes both names in the machine-read fields and N2 accepts both.
- Part 8 note: with O8 = accept, a live `allowed-tools` entry removes the permission prompt for the 5 Brain read tools in 10 commands. The guard hook is independent of the permission system and still inspects every call. `brain_write` is in no `allowed-tools` list today, the codemod adds none, and N2 refuses one.

### Slice 4: strip the repeated `$schema`

WAITS for the 405 foundation (it touches scripts/mindrian-mcp-server.cjs and tests/test-270-tool-schema-budget.cjs) and for the Phase 402 plan that adds the per-tool `_meta` marks.

- Owner of the test-270 re-base: this slice. Order: the 402 `_meta` plan merges first and re-bases test-270 for its own change; this slice then re-bases test-270 AFTER once, in its own commit, with a dated comment block (the file's rule at :243-262). Gate commit: the merge commit of the 402 `_meta` plan; the 401 planner writes its sha into the slice 4 plan before execution.
- Pattern: the top-level key `$schema` of `inputSchema` and `outputSchema` in the `tools/list` result. Count today: 76 x 57 B = 4,332 B (mindrian-os, the measured unit of test-270), plus 26 x 57 B = 1,482 B in outputSchema, plus 6 x 57 B = 342 B in the brain shim. The slice measures again at its start (rule 1).
- Task 0, accessor spike (first task, before any other edit): in a scratch script, construct the server as scripts/mindrian-mcp-server.cjs does, read the stored `tools/list` handler with `server.server._getRequestHandler('tools/list')` (SDK src-CgFsfg3E.cjs:6324; RESEARCH 9.5), wrap it, and call `tools/list` over stdio. Record the result in the SUMMARY. If the accessor is absent or the wrap does not take effect, stop the slice and report: do not patch node_modules, do not fork the SDK, do not change the zod schemas. The saving is small; no strip is the fallback.
- Task 0 also runs `node tests/test-384-s7-mcp-start.cjs` and records its state. On 2026-11-27 it is red on 1 leg ("tools/list equals the golden", differs: context_assemble, eureka_graph_project, whitespace_scan; RESEARCH 9.5). The slice does not fix that drift; it rewrites the golden only for the `$schema` key and records the 3 tools as red before.
- Mechanism: create lib/mcp/strip-schema-uri.cjs with `stripSchemaUri(tools)` (pure; deletes only the top-level key whose value is the 2020-12 URI) and `install(mcpServer)` (wraps the stored `tools/list` handler with the accessor of task 0). Call `install` once after the last registration in scripts/mindrian-mcp-server.cjs and in scripts/mindrian-brain-mcp-client.cjs. A value other than the 2020-12 URI is left in place (fail safe). If `install` cannot read the handler at run time, it writes one stderr line and leaves the list as it is.
- Test switch: `install` does nothing when the env variable MOS_TEST_SCHEMA_STRIP_OFF is `1`. Only tests/test-401-schema-strip.cjs sets it, for the child server of T2. No user document names it.
- Keep-list: nested `$schema` text inside lib/core/pitch-feedback-schemas.cjs, skillopt-schemas.cjs, lib/import/manifest.schema.json and the UI bundles (not tool-list data); tests/fixtures/267/wire-snapshot-*.json (the helper normalises the key).
- Pinned tests and fixtures that move: tests/test-270-tool-schema-budget.cjs AFTER (totalSchemaBytes, totalBytes, approxTokens, with the dated comment block); tests/fixtures/384-s7-tools-list-golden.json (rewrite with `SPEED384_WRITE_GOLDEN=1`, test-384:32, after task 0; the diff of the golden must show only removed `$schema` keys; any other diff stops the slice).
- Create tests/test-401-schema-strip.cjs: T1 no tool of either server has a top-level `$schema`; T2 the list of a server with MOS_TEST_SCHEMA_STRIP_OFF=1, minus the top-level key, deep-equals the list of a normal server; T3 a `tools/call` with a wrong argument type is still refused (validation unchanged); T4 the measured saving is at least the measured pre-slice inputSchema `$schema` bytes on the test-270 measure.
- AC4.1 T1 to T4 pass. AC4.2 test-270 passes with the new AFTER, and this slice does not change the tool count. AC4.3 the 267 wire tests pass with their fixtures unchanged. AC4.4 LIVE or transcript check: one CLI session shows the tools without `$schema` in the request shape and one tool call works. AC4.5 test-384 is in the same state as in task 0, except the `$schema` keys.
- Saving: about 1.1k tokens per session while all tools load up front; less after 402 defers tools.

### Slice 5: remove the 6 expired commands

WAITS for the 405 foundation (registries, harness manifest, help groups and count pins move; 405 slices 2, 7 and 13 move the same files). O5 LOCKED YES.

- Pattern: per command `(/mos:NAME\b|commands/NAME\.md|skills/NAME/|"NAME"|'NAME')` for NAME in hmi-status, organize, heal, visualize, mva-report, mva-brief. Count: RESEARCH section 6 (11 to 13 data files each).
- Method: the precedent commit d2b487fd7, one commit per command or one per pair, in this order: mva-report, mva-brief (decided by D8), then visualize, organize, hmi-status, heal.
- Steps per command: delete commands/NAME.md and skills/NAME/; add one entry to data/command-deprecations.json (`retired_in` = the next release, `replaced_by` from `deprecated_redirect`, `decided_by: navigator`, `record` = this plan and the O5 ruling of 2026-11-27); run the generators (build-command-registry, build-connector-registry, build-orchestration-projection, build-render-coverage, build-harness-manifest, build-decision-advisor-table, the mos-face and workspace-mod command lists); edit the hand-kept ledgers the precedent edited.
- Code that serves an expired command: scripts/heal-command.cjs and scripts/hmi-status-command.cjs STAY in this phase (section 5.4). scripts/doctor.cjs handles `--heal-room` (:313) and `--ui-compliance` (:303) itself and calls neither script (RESEARCH 9.6), so the redirects work without them. A deletion would move at least 11 tests and the ALLOW list of tests/test-127.3-sibling-sweep.sh; that is a separate quick task.
- Mechanism S5-B1 (tests/test-400-description-budget.cjs leg B1): one rule, no fixture edit. B1 compares the disk file set with the fixture file set minus RETIRED, where RETIRED is the set of `commands/NAME.md` and `skills/NAME/SKILL.md` for each NAME that has an entry with `retired_in` in data/command-deprecations.json. The no-growth checks stay as they are, and the total is compared over the files that remain. The fixture tests/fixtures/400/description-bytes-baseline.json does not change, so `--write-baseline` from c1e496ae8 gives the same file. A new leg B4 is the red-before and green-after test: (a) a planted copy with a command file removed and no deprecation entry fails B1; (b) the same copy with the entry passes B1; (c) a planted file not in the fixture fails B1.
- Mechanism S5-RS (data/run-step-capabilities.json): one rule. Add a `--refilter` mode to scripts/refresh-run-step-capabilities.cjs. It reads the committed file, keeps `source`, `source_sha256` and `snapshot_date`, keeps the names that are in data/command-registry.json, moves the other names to `not_in_registry`, and recomputes `counts.in_registry`. It needs no private inventory (the source did not change). Run it after the registry regenerates. tests/test-399-run-steps.cjs gets a new leg: with a temp registry (MINDRIAN_COMMAND_REGISTRY, :24) that lacks one name, `--refilter --out <tmp>` drops that name, keeps `source_sha256`, and lists the name under `not_in_registry`. Red before: the mode does not exist (exit 2). tests/fixtures/399/recorded-job-command-yes-no.json drops the same 3 names (organize, mva-brief, mva-report) by hand with a dated note in the commit message; it is a recorded fixture with no generator.
- Keep-list: CHANGELOG.md, docs history, data/command-deprecations.json (the new entries), tests that name the command to prove it is gone, `.planning/`, r-and-d/, and the files of section 5.4.
- Pinned tests and fixtures that move. Rule S5-P: a test that reads a removed file to prove a redirect or a property of that file becomes an assertion that the file is absent and that its deprecation entry exists; a list that names the file loses the row. Per file:
  - tests/test-400-job-sentences.cjs: the command count pin (:78-89, :145-151) moves from N to N minus 6, and the run-step pin (:59-60) from M to M minus 3, where N and M are the values on disk before the slice.
  - tests/test-400-capability-cynefin-labels.cjs: the run-step pin (:302-303, :350) moves from M to M minus 3, and the Q5 tallies move by the counts of the 3 removed names.
  - tests/test-400-description-budget.cjs: S5-B1.
  - tests/test-389-retire-brief.cjs: test 1 becomes "both stub files are absent"; test 3 becomes "the deprecation entry exists". tests/test-389-session-report.cjs takes its "absent" branch. tests/test-389-stale-text.cjs:22-30 (mva-brief rows): rule S5-P.
  - lib/memory/soft-alias.test.cjs:111-114 (heal, organize, hmi-status, visualize): rule S5-P per row.
  - tests/test-209-declared-implies-wired.cjs:161-177: the rows of the removed files leave the list.
  - tests/test-36925-naming.cjs:57-58: commands/heal.md and skills/heal/SKILL.md leave DOCS and MIRRORS.
  - tests/test-hmi-status-command.cjs:391-393: the planner reads the leg; rule S5-P.
  - scripts/help-renderer.cjs:230: comment only; reword so that it does not cite commands/visualize.md:8.
  - tests/fixtures/341-registry-drift-baseline.json, tests/fixtures/267/shape-violations-baseline.txt, data/harness-manifest.json (`source_count` from N to N minus 6, by the generator).
- AC5.1 `ls commands | wc -l` is the pre-slice count minus 6, and `ls skills | wc -l` is the pre-slice count minus 6.
- AC5.2 `node scripts/check-registry-drift.cjs` passes with 6 new entries.
- AC5.3 the per-command pattern returns only keep-list files.
- AC5.4 each redirect target works: `/mos:doctor --heal-room`, `/mos:doctor --ui-compliance --json`, `/mos:rooms organize`, `/mos:dashboard --mermaid`, `/mos:session-report`, `/mos:structure-argument` (one run each, output in the SUMMARY).
- AC5.5 `bash tests/run-all-389.sh`, `run-all-399.sh`, `run-all-400.sh` pass; B4 and the new 399 leg are red before and green after.
- AC5.6 the count pins of 405 (GOVERNED, PURE_READ, test-270) do not move.
- AC5.7 the tests of section 5.4 keep their state from before the slice.
- Saving: about 870 lines on disk and 6 names in the skill listing.

### Slice 6: short firing block from the one generator

WAITS for 405 slice 12 (the Shape F contract v2 fixes the words) and for the 405 foundation (rooms.md and doctor.md carry the block). Runs after slice 5.

- Decision D6.1: no include file. The generator scripts/stamp-firing-block.cjs is the one source already. The slice shortens CANONICAL_FIRING_BLOCK and bumps the marker to v3.
- Pattern: the block between `<!-- mos:firing-block v2 -->` and `<!-- /mos:firing-block -->`. Count today: 170 files, 998 B each. After slice 5 the count is 170 minus the 12 files of the 6 commands (each carries v2, RESEARCH 9.5). The slice measures the count at its start and calls it V.
- Step 0: explain each of the pending files of `--check` (11 on 2026-11-27; RESEARCH section 4). Outcome rule per file: (a) the file is new or changed since the last stamp and only lacks the stamp: the stamp run of this slice covers it; (b) the file is on the generator skip list or carries a hand-kept block: record the reason, no stamp; (c) any other cause: stop the slice and report the file and the cause. Do not stamp before each file has an outcome.
- New text, at most 400 B, 4 rules: fire the declared shape as a card when the fork is real and unanswered; do not fire when the navigator already answered; never print the selector as text or build a widget; a text list is the floor where no card tool exists. It names no lib/ file and no host-specific tool, so that the chat reads it correctly; the exact words follow the Shape F contract v2 and the OR-20 order (job, Feynman rule, research rules).
- Codemod: `node scripts/stamp-firing-block.cjs` (strip any marker version, insert v3), then `node scripts/build-skill-mirrors.cjs`; the 2 hand-kept skills (client-discovery-interview, mullins-scaffold) get the same block by the same script or by hand, as the script decides today.
- Pinned tests that move: tests/test-209-stamp-firing-block.cjs, test-209-declared-implies-wired.cjs, test-219-qualify.cjs, test-265-declaration-truth.cjs (marker version and any text pin); scripts/check-shape-declaration.cjs and scripts/build-render-coverage.cjs follow the exported STAMP_MARKER with no edit; data/render-coverage-registry.json regenerates.
- AC6.1 `stamp-firing-block --check` exits 0.
- AC6.2 all V files that carried the v2 marker before the slice carry v3, and 0 files carry v2.
- AC6.3 tests/test-209-stamp-firing-block.cjs gets a new leg: `Buffer.byteLength(CANONICAL_FIRING_BLOCK, 'utf8') <= 400`. Red before (998 B), green after.
- AC6.4 the wired counts of `check-shape-declaration` and `check-render-coverage` equal the counts before the slice.
- AC6.5 a Jev replay or 3 live commands (one F.1, one F.8, one F.9) still fire the card on a real fork and stay silent on an answered one.
- Saving: about 600 B (150 tokens) per command or skill invocation; about 100 KB on disk; 0 at session start.

### Slice 7: caps and the size test

WAITS for the 405 foundation (405 adds description bytes and edits doctor.md; a cap set before it would block or be re-based). O6 LOCKED 300 B.

- Create tests/helpers/surface-description.cjs: move `descriptionOf` (tests/test-400-description-budget.cjs:19-36) into it, unchanged, with `module.exports = { descriptionOf }`. tests/test-400-description-budget.cjs requires it in place of its own copy. Reason: test-400 runs at top level and calls `process.exit` (:77, :127) with no `require.main` guard, so a `require` of test-400 would run it and end the caller (RESEARCH 9.5). Gate: test-400 output is identical before and after the move.
- Create tests/test-401-size-caps.cjs:
  - Z1 surface description cap: every `description` of a command, skill or agent is at most CAP_DESC = 300 B (O6). Uses `descriptionOf` of tests/helpers/surface-description.cjs.
  - Z2 file size: a command, skill or agent file is at most 24,000 B, except the files in tests/fixtures/401/size-exceptions.json, each with its byte ceiling taken at slice time; an exception may shrink, never grow; a new file gets no exception.
  - Z3 MCP tool description: every tool description of the mindrian-os and mindrian-brain servers is at most 2,048 B (half of the 4,096-character host limit for a tool loaded up front). Uses `listToolsOverStdio` of tests/test-270-tool-schema-budget.cjs. Add it to both export lines (:574 and :676; the comment at :673-675 says the last one wins). test-270 has a `require.main` guard (:581), so a `require` does not run it.
  - Z4 mutation arms for Z1 to Z3.
- Trims for Z1 at 300 B: 5 hand-kept skills (trending-to-absurd, mullins-scaffold, mos-deck-engine, client-discovery-interview, intelligence-orchestrator) and 2 agents (dominant-design-researcher, analogy-query-fetcher). Each trimmed text keeps the "when to use" words, because the Desktop chat finds a skill by its description (program C22). No command or mirror needs a trim at 300 B on 2026-11-27; the slice measures again after 405.
- Relation to test-270: test-270 keeps the total (10 percent drift) and the exact count; Z3 adds the limit for one tool. test-270 is not re-based by this slice. Relation to test-400-description-budget: it keeps "no growth against the base"; Z1 adds the absolute limit. Trims lower the bytes, which leg B1 allows.
- If the gate_answer description is above 2,048 B after 405 slice 3, this slice trims it in lib/mcp/tools/gate.cjs (:1616 on 2026-11-27; RESEARCH 9.5), and test-270 follows inside its tolerance. gate.cjs is a conditional file of this slice; the planner checks whether a 405 slice holds it at plan time.
- AC7.1 Z1 to Z4 pass. AC7.2 test-400-description-budget passes with its fixture unchanged and the same output as before the helper move. AC7.3 the 7 trimmed descriptions still name their trigger words (a row per file in the SUMMARY: before, after). AC7.4 dist regenerated; the Zed catalog budget check of tests/test-234-dist-bundle.cjs passes.
- Saving: up to 1,885 B in a host that lists descriptions; 0 in the owner's host today. The value is the limit, not the bytes.

## 5. Keep-lists

### 5.1 Keep-list A: files that keep `mcp__mindrian-brain__`

Today 35 files. With the 41 in-scope files, the 3 moved files and the 36 generated dist files this is 115 (RESEARCH 1.2). The group "Phase 401 tooling" is added by this phase and is counted apart (slice 1).

| Group | Files | Reason |
|---|---|---|
| Part 8 matcher and guard fixtures (10) | tests/test-260906-gr1-brain-shaped-tool-gate.cjs, test-260917-dgf-part8-hook-disposition.cjs, test-386-b2-brain-write-blocked.cjs, test-386-web-credential-hook.cjs, test-395-egress-leaks.cjs, test-396-theo-route-matrix.cjs, test-brain-response-sanitize.cjs, test-366-guard-navigator-release.cjs, test-245-brain-envelope-shape.cjs, tests/fixtures/392-part8-replay/route-matrix.json | they prove that the guard inspects the project-scope and user-scope name; a rewrite removes the proof |
| History constants (1) | tests/test-391-agent-tools-naming.cjs (ALLOWED_BEFORE, rule A13) | records the state before owner card C1 |
| Comments on the matcher scopes (4) | lib/core/brain-response-sanitize.cjs, scripts/part8-egress-guard-hook.cjs, scripts/brain-response-sanitize-hook.cjs, lib/core/security/agentshield-scanner.cjs | they document why the unscoped form is covered |
| Synthetic hook inputs (2) | scripts/measure-hook-cold-start.cjs:174, tools/perf/perf-harness.cjs:70 | any name that the matcher catches is correct there |
| Comments on past fixes (3) | scripts/migrate-skill-frontmatter.cjs:30, lib/memory/run-feynman-tests.cjs:935, tests/run-all-296.sh:27 | history |
| History (3) | CHANGELOG.md, docs/2026-05-12-brain-query-path-optimization.md, docs/257-NOTE-part8-enforcement-locus-rulings.md | records |
| Saved copies (12) | under r-and-d/breakthrough-engines/engines/: analogies/agents/analogy-query-fetcher.md, analogies/commands/find-analogies.md, analogies/skills/find-analogies/SKILL.md, bono/agents/persona-analyst.md, rs/rs-experts/commands/rs-experts.md, rs/rs-experts/skills/rs-experts/SKILL.md, rs/rs-explain/commands/rs-explain.md, rs/rs-explain/skills/rs-explain/SKILL.md, rs/rs-fetch/commands/rs-fetch.md, rs/rs-fetch/skills/rs-fetch/SKILL.md, rs/rs-thesis/commands/rs-thesis.md, rs/rs-thesis/skills/rs-thesis/SKILL.md | an index of copies, not wired, no reader |
| Phase 401 tooling (added by this phase) | tools/401/measure.cjs, tools/401/brain-name-codemod.cjs, tests/test-401-keep-list.cjs, tests/test-401-brain-tool-names.cjs | they hold the pattern to find it; counted apart by the measuring script |

Moves (not on the keep-list): lib/memory/brain-server-resolution.test.cjs, lib/core/mullins-scaffold.cjs and its test.

### 5.2 Keep-list B: files that keep `mcp-server-brain` (O1 LOCKED YES)

- Class K (exact set, pinned by the keep-list test): scripts/release.sh, scripts/check-release-payload-ceiling.cjs, tests/test-341-payload-shrinkwrap-present.cjs, tests/test-267-mcpv2-sdk-era.cjs, lib/core/room-auto-create.test.cjs, lib/core/venture-shape-nudge.test.cjs, tests/test-room-auto-create-fingerprint-integration.cjs, tests/test-render-v2-provenance.cjs, lib/core/room-auto-create.cjs, lib/core/breakthrough/detectors.cjs. Reason: each one blocks the folder from a release or from a require. They stay correct when the folder is gone, and they stop it from coming back.
- Class H: docs/ (21 files), CHANGELOG.md, data/capability-ledger.json. Reason: records of past work.
- Phase 401 files that name the folder to guard it: tests/test-401-keep-list.cjs (EXPECTED_K), tools/401/measure.cjs (the pattern), tests/test-401-brain-backend-retired.cjs (leg R3). They are in EXPECTED_K of AC2.2.
- tests/fixtures/127.1/ (3 files) does not name the folder; it names the 2 deleted scripts in `produced_by` text, which stays as history.

### 5.3 Keep-list C: `pws-brain-mcp` (all files stay)

hooks/hooks.json:208 and :332, lib/core/brain-response-sanitize.cjs:151, data/theo-tool-classes.json:13, scripts/part8-real-calls-extract.cjs:51-52, commands/doctor.md:86 with its mirror, the tests and the docs that hold it (75 files outside .planning/ on 2026-11-27, 34 of them in docs/; RESEARCH 9.7). Reason: owner ruling 2026-11-18. Phase 401 makes 0 edits for this pattern. Leg L1 guards the 4 matcher places; it does not depend on the file count.

### 5.4 Keep-list D: code of the expired commands that stays in Phase 401

scripts/heal-command.cjs, scripts/hmi-status-command.cjs, and their readers: tests/test-139-acceptance.cjs, tests/test-386-registry-readers.cjs, tests/test-385-hook-unwire.cjs, tests/test-hmi-compliance-e2e.cjs, tests/test-hmi-status-command.cjs (except the leg that reads commands/hmi-status.md, rule S5-P), tests/test-heal-command-room-validation.cjs, tests/test-heal-obs2-regression.cjs, lib/memory/heal-command.test.cjs, the rows of lib/memory/run-feynman-tests.cjs:1035 and :1240, tests/test-127.3-sibling-sweep.sh:77 and :104, and the precedent comments in lib/core/graph-self-heal.cjs, lib/core/lazygraph-ops.cjs, lib/core/room-root.cjs, tests/test-sentinel-self-heal.cjs (RESEARCH 9.6). Reason: doctor.cjs does not call the 2 scripts, so they cost nothing at run time; a deletion moves at least 11 tests and belongs to its own quick task.

## 6. File table

| Slice | Create | Modify | Delete |
|---|---|---|---|
| 1 | tools/401/measure.cjs, tests/test-401-keep-list.cjs, tests/run-all-401.sh (or extend) | none | none |
| 2 | tools/brain-admin/brain-admin.cjs (moved, if O2 = A), tools/brain-admin/.env.example (if O2 = A), tests/test-401-admin-tool-not-shipped.cjs, tests/test-401-brain-backend-retired.cjs | commands/admin.md and its mirror, lib/core/arbitration.cjs, lib/core/doctor/mcp-surface-module.cjs, lib/memory/test-rs-brain-substrate-shape.cjs, tests/test-brain-client-params.cjs, skills/brain-connector/SKILL.md, scripts/admin-brain-write.cjs, lib/brain/curation-batch.cjs, lib/memory/run-feynman-tests.cjs, tests/run-all-3696.sh, tests/run-all-127.sh, tests/fixtures/3696-known-failures.json, .gitignore, .env.brain.template, tests/test-401-keep-list.cjs, tests/run-all-401.sh, dist/ | mcp-server-brain/ (15), tests/127.1-query-embedder.test.cjs, tests/test-127.2-00-brain-edge-bundle.sh, lib/memory/mcp-server-brain-deps.test.cjs, scripts/export-pinecone-embeddings.cjs, scripts/load-embeddings-into-neo4j.cjs |
| 3 | tools/401/brain-name-codemod.cjs, tests/test-401-brain-tool-names.cjs | 16 commands and their 16 mirrors, skills/brain-connector/SKILL.md, 6 agents (and the 4 agent HTML comments), references/brain/query-patterns.md, references/brain/schema.md, lib/core/rs-nl-to-query.cjs, lib/memory/brain-server-resolution.test.cjs, lib/core/mullins-scaffold.cjs and its test, tests/test-391-agent-tools-naming.cjs (APPLIED_TOOLS, O4), dist/ | none |
| 4 | lib/mcp/strip-schema-uri.cjs, tests/test-401-schema-strip.cjs | scripts/mindrian-mcp-server.cjs (1 call), scripts/mindrian-brain-mcp-client.cjs (1 call), tests/test-270-tool-schema-budget.cjs (AFTER), tests/fixtures/384-s7-tools-list-golden.json | none |
| 5 | none | data/command-deprecations.json, the generated registries and ledgers of the precedent, data/run-step-capabilities.json, scripts/refresh-run-step-capabilities.cjs (`--refilter`), scripts/help-renderer.cjs (1 comment), the tests and fixtures named in the slice, lib/mos-face/dist, ui/ command lists, dist/ | 6 commands, 6 skills |
| 6 | none | scripts/stamp-firing-block.cjs, the V files that carry the block, 4 tests (one with a new byte leg), data/render-coverage-registry.json, dist/ | none |
| 7 | tests/helpers/surface-description.cjs, tests/test-401-size-caps.cjs, tests/fixtures/401/size-exceptions.json | 5 skills, 2 agents, tests/test-400-description-budget.cjs (require the helper), tests/test-270-tool-schema-budget.cjs (2 export lines), lib/mcp/tools/gate.cjs (conditional), dist/ | none |

## 7. Order against Phase 405

| Slice | Before the 405 foundation | Gate |
|---|---|---|
| 1 keep-list guard | YES, any time | none (F1 not required) |
| 2 R4 removal | YES | F1 on main; O2 answered (O1, O3 LOCKED); main not frozen |
| 3 Brain names | WAITS | F1 on main; 405 slice 10 merged; SP8 verdict; O8 answered |
| 4 `$schema` strip | WAITS | 405 foundation merged; the 402 `_meta` plan merged (its merge commit is the gate commit); task 0 spike green |
| 5 expired commands | WAITS | 405 foundation merged (O5 LOCKED) |
| 6 firing block | WAITS | 405 slice 12 merged (Shape F contract v2); slice 5 done |
| 7 caps and size test | WAITS | 405 foundation merged (O6 LOCKED); last slice of 401 |

Order inside the waiting group: 3, 5, 6, 7 (each edits commands and regenerates mirrors and dist; one at a time); 4 is independent of them. Before Phase 404 starts: slices 3 and 5 are done, so recipes are written on clean names and on the reduced command set.

This differs from 401-405-PROGRAM.md note E6 in one point: R4 does not touch scripts/release.sh in this design, so it does not overlap 405 slice 9.

## 8. Risks

1. R4 breaks an operator tool that someone still uses (/mos:admin, the curation scripts). Control: O2 before the slice; the typed refusal; AC2.3, AC2.8.
2. A sweep rewrites a Part 8 fixture. Control: slice 1 runs first; the codemod has a fixed folder scope; AC3.1.
3. Live `allowed-tools` (after F1) plus correct names removes permission prompts for Brain reads in 10 commands. This is a behaviour change with Part 8 relevance. Control: owner item O8 before slice 3; AC3.5; the guard hook still runs; N2 refuses `brain_write`.
4. The bare-name prose form is resolved less well than a full name. GUESS, low. Control: AC3.5 and one more command; fallback: write the full CLI name in prose.
5. The `$schema` strip uses an SDK accessor that a later SDK version removes. Control: task 0 spike; the helper fails safe (no strip, a stderr line), and T1 fails the build.
6. The first dist regeneration is a large diff and may differ by machine. Control: its own commit; open check 4 of the RESEARCH is run in slice 2.
7. Count pins of Phase 400 move in slice 5 while 404 reads the same list. Control: slice 5 before 404; relative pins (rule 8).
8. The short firing block changes card behaviour. Control: AC6.5; the words come from the Shape F contract.
9. The description cap hurts skill discovery in the chat (C22). Control: 300 B (O6); AC7.3.
10. test-270 is re-based by 401, 402, 404, 405 and 400.5. Control: slice 4 is the only 401 re-base; it runs after the 402 `_meta` merge, in its own commit.
11. An operator tool enters the npm payload. Control: tools/ is not in `files`; tests/test-401-admin-tool-not-shipped.cjs P1 to P3.

## 9. Owner items

LOCKED on 2026-11-27 (401-CONTEXT.md): O1 YES, O3 YES, O4 YES, O5 YES, O6 300 B, O7 YES. Open items:

- O2 (REOPENED). `/mos:admin` (key list, create, revoke) runs one file, brain-admin.cjs, inside the folder that R4 deletes. The earlier answer "move it to scripts/" would ship the file to every user, because the npm package ships the whole scripts/ folder. Where does the file go?
  - Recommendation: A. Move it to tools/brain-admin/brain-admin.cjs; its keys stay in tools/brain-admin/.env, which git ignores. The npm package does not ship tools/, and a new test proves that the file is not in the package. The command keeps working on your dev checkout and says "operator tool, dev checkout only" on a user install, as today.
  - B. Retire the key commands: delete the file with the folder and remove the key sections of /mos:admin. Choose B if Theo no longer reads that Supabase key table (open check 7 of the RESEARCH; not verified).
  - C. Keep it in scripts/ with an exclude line `!scripts/brain-admin.cjs` in package.json. Not recommended: one lost line ships a tool that holds a service key path, and the release guard does not check scripts/.
- O8 (new, from R-N10). After F1, the `allowed-tools` lists become live. In 10 commands they then let the 5 Brain read tools run without a permission prompt. The Part 8 hook still checks every Brain call, and the write tool is never listed. Accept that, or remove the Brain tools from `allowed-tools` so that each Brain read asks first?
  - Recommendation: accept. The prompt adds a click but no check; the Part 8 hook is the real guard, and it runs on every call either way.

## 10. What the re-review should attack

- Slice 2: is the refusal shape safe for every caller of the 2 scripts; is EXPECTED_K complete; does P2 prove the payload claim.
- Slice 3: do rules 1 to 4 reach every site that N1 and N3 scan.
- Slice 5: do S5-B1 and S5-RS keep each guard as strong as before; is the per-test list complete.
- Slice 7: is the helper move behaviour-neutral for test-400.
- Section 9: are O2 and O8 real owner decisions with a safe default.
