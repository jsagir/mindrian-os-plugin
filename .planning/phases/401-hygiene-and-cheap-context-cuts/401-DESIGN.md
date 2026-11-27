---
phase: 401
kind: design (EGM Elephant, narrow)
revision: r4.1
date: 2026-11-27
status: r4.1 changes only the text on F1 and slice 3a (section 0.4): rule A1, its codemod and its test move into the F1 plan r2, and the 109 dead tool lists stay inert (Option A of 401-F1-PERMISSION-AUDIT.md). 1 OPEN owner item (O9, section 9.1): the F1 plan r2 is written for Option A and waits for the owner answer. The rest is r4 unchanged. State of r4: r4 applies the owner rulings of the card of 2026-11-27 night (O2 LOCKED as `tools/brain-admin/`; O8 not accepted, so the permission prompt on the Brain read tools stays). 0 open owner items. 1 deferred item (DF1). Ready for `/gsd-plan-phase`. State of r3: resolved after Goldfish round 2 (3 Majors and 4 Minors, all FIXED; 0 CONTESTED)
previous: 401-DESIGN-r4.md (unchanged copy of r4), 401-DESIGN-r3.md (unchanged copy of r3), 401-DESIGN-r2.md (unchanged copy of r2), 401-DESIGN-r1.md (unchanged copy of r1)
inputs: 401-CONTEXT.md (owner rulings, LOCKED 2026-11-27), 401-RESEARCH.md (sections 0 to 11), 401-GOLDFISH-R1-implementation-readiness.md, 401-GOLDFISH-R1-codebase-details.md, 401-GOLDFISH-REPORT-R1.md, 401-GOLDFISH-R2-implementation-readiness.md, 401-F1-PLAN-staged.md and 401-F1-PLAN-staged.README.md (r1 of the F1 plan; unchanged), 401-CODEX-REVIEW.md (2 Blockers, 4 Majors), 401-F1-PERMISSION-AUDIT.md, 401-F1-PLAN-r2.md
---

# Phase 401 DESIGN r4.1: hygiene and cheap context cuts (the rest, after F1)

## 0. Resolution of the Goldfish rounds

### 0.1 Round 1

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
| C-M3 test-270 has 2 export lines | FIXED (replaced in r3 by R2-M3: Z3 takes nothing from test-270) | slice 7 Z3 |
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

### 0.2 Round 2 (r3)

Reviewer: implementation readiness, narrow confirmation (401-GOLDFISH-R2-implementation-readiness.md). Each cited file and line was read in code before the edit (401-RESEARCH.md section 10). Every reviewer claim is true in code.

| Finding | Outcome | Where fixed |
|---|---|---|
| R2-M1 leg R3 cannot be green: the dead execute path of admin-brain-write.cjs and 5 comment lines of curation-batch.cjs keep `neo4j-driver` | FIXED | slice 2 class O (delete list D-ABW, reword list W-CB), leg R3, AC2.8 |
| R2-M2 the Pattern 3 sites have no edit rule | FIXED | slice 3 rule 5 (one outcome per site, exact text or "delete"), N3 scope, AC3.2; section 6 |
| R2-M3 `listToolsOverStdio` of test-270 cannot list the shim | FIXED (other mechanism: the exported helper tests/helpers/mcp-wire-267.cjs; test-270 gets no edit) | slice 7 Z3 and Z3-ENV; slice 4 T1; section 6 |
| R2-m1 P2 passes on a failed `measurePayload` | FIXED | slice 2 P2 |
| R2-m2 `runLive` checks the credentials before the refusal | FIXED | slice 2 class O (curation-batch), leg R4 |
| R2-m3 references/brain/causal-enrichment.cypher holds `mcp__neo4j-brain__` and ships | FIXED (added to Pattern 3; 3 comment lines reworded; N3 scans all of references/brain/) | slice 3 rule 5 row 9, N3 |
| R2-m4 `query` is at :92, not :87 | FIXED | slice 3 "Pinned tests" |

Totals round 2: Majors 3 FIXED. Minors 4 FIXED. 0 CONTESTED. 0 OWNER. One r2 statement is corrected by the code check: scripts/verify-phase-132.cjs does not call `execute()` (slice 2 class O).

### 0.3 Owner rulings of the card of 2026-11-27 night (r4)

Source: 401-CONTEXT.md, last section (LOCKED). Each fact below was read in code before the edit (401-RESEARCH.md section 11).

| Ruling or finding | Outcome | Where |
|---|---|---|
| O2 LOCKED: the admin key tool moves to `tools/brain-admin/` (option A) | APPLIED. The branches for options B and C are removed. | slice 2 (gate line, class O, P4, AC2.3); sections 6, 7, 8, 9.1 |
| O8 NOT accepted: the permission prompt on the Brain read tools stays | APPLIED. Phase 401 writes no Brain tool into an `allowed-tools` value. | new slice 3a; slice 3 (D3.1 row 1, rule 1, N2, AC3.5, AC3.6, Part 8 note); goal G9 |
| r3 slice 3 rule 1 rewrote 16 read entries to the plugin-scoped name | REMOVED. That rewrite is the act that removes the prompt in 10 commands. Rule A1 of slice 3a deletes the entries. | slice 3a rule A1; slice 3 rule 1 |
| r3 said that the lists become live "after F1" | CORRECTED. 2 of the 10 commands (scheduled-tasks, scout) and their 2 mirrors are host-read today; 8 commands and 8 mirrors become host-read with F1. | slice 3a; RESEARCH 11.1 |
| F1 as staged makes 14 old-name Brain read entries host-read in 8 more commands, and the same names in 8 more mirrors (2 of the 16 read entries are host-read today) | RISK, reported. The F1 plan file is not edited (a different session executes it). Slice 3a runs right after F1 and before the first release that holds F1. | section 7; section 8 risk 3; RESEARCH 11.2 |
| No test proved that no surface pre-approves a Brain tool | FIXED. New test tests/test-401-no-brain-preapproval.cjs (legs Q1 to Q6). It is a common gate of every later slice. | slice 3a; section 3 rule 6 |
| The pre-approval of the Brain read tools | DEFERRED item DF1 with an entry condition. It is not a slice of Phase 401. | section 9.2 |
| r3 AC3.6 let the codemod write a second prefix into every machine-read field | CHANGED. It now applies to the agent `tools:` lists only. | slice 3 AC3.6 |
| Count of RESEARCH 1.3: "23 entries; 7 are `read_neo4j_cypher`" | CORRECTED: 22 entries; 6 are `read_neo4j_cypher`; 16 name a read tool. | RESEARCH 11.1 |
| Agent `tools:` lists already hold 10 plugin-scoped Brain read entries in 5 agents (state before Phase 401) | RECORDED. Phase 401 adds none. Whether such an entry removes the prompt inside a subagent is UNVERIFIED; the live test AC3.5 part c records it. | slice 3 AC3.5; RESEARCH 11.3 |

Totals r4: 2 owner rulings APPLIED, 1 r3 rule REMOVED, 2 r3 statements CORRECTED, 1 new slice (3a), 1 new test, 1 deferred item, 0 open owner items.

### 0.4 Codex review of 2026-11-27 (r4.1: F1 and slice 3a only)

Source: 401-CODEX-REVIEW.md. Facts: 401-F1-PERMISSION-AUDIT.md and 401-RESEARCH.md section 12. r4.1 changes no other slice.

| Finding | Outcome | Where |
|---|---|---|
| Blocker 1: F1 makes `allowed-tools` host-read in 109 more files (Bash 105, Write 91, Read 109, AskUserQuestion 96, Glob 87, Task 12, WebFetch 6, WebSearch 4, Agent 4, MCP 40) | TRUE (PROVEN). FIXED for Option A: the F1 plan r2 gives the 109 lists the key `pending_tool_grants` before it rewrites a comment line, so no permission changes in this cut. The exact set per file is the generated fixture data/tool-grants.json. OWNER item O9 is open. | 401-F1-PLAN-r2.md tasks 1 and 2; section 9.1 O9 |
| Blocker 2: the design cannot enforce "no release with F1 and without slice 3a" | FIXED, with no edit of scripts/release.sh. Rule A1, its codemod and tests/test-401-no-brain-preapproval.cjs are now part of the F1 plan r2 (one branch, one merge). scripts/doctor.cjs runs scripts/check-frontmatter-split.cjs and scripts/check-tool-grants.cjs in its acceptance point coverage-gate, which scripts/release.sh:887 runs before the tag. tests/test-401-release-order.cjs proves it. | slice 3a (r4.1 note); section 3 rule 6; section 7; section 8 risk 3 |
| Major 1: no preflight for a fresh worktree | FIXED in the plan: task 0 (base sha, ancestry, required files, each pinned count). | 401-F1-PLAN-r2.md task 0 |
| Major 2: the pre-approval test is not in the F1 gate | FIXED: the test is created in task 1 of the plan and is in each verifier from task 2 on. | 401-F1-PLAN-r2.md |
| Major 3: the red-before verifier accepts a wrong failure | FIXED: each verifier compares the exact line of leg states. | 401-F1-PLAN-r2.md task 1 step 15 |
| Major 4: the 401 test is not an automatic guard | FIXED: tests/run-all-401.sh, and the 2 check scripts in the acceptance point coverage-gate (pre-tag and full). | 401-F1-PLAN-r2.md task 4 |
| Order against the boundary fixes (main session decision 2026-11-27) | APPLIED: quick 261127-bnd is built and merged first; F1 runs on top of it. 14 files are in both (7 commands and their mirrors; body there, frontmatter here). Each codemod is idempotent and a test proves it. | 401-F1-PLAN-r2.md context and legs T6, G5, G6 |

Totals r4.1: 2 Blockers FIXED (1 waits for owner item O9), 4 Majors FIXED, 1 order decision APPLIED, 1 open owner item.

## 1. Goals

- G1. No shipped command, skill, agent or reference names a Brain tool that does not exist on the surface where the text runs.
- G2. The folder `mcp-server-brain/` is gone and no live code path needs it (R4).
- G3. The MCP tool list does not send the same `$schema` line once per tool.
- G4. The 6 expired commands are gone, with their rows and pins moved in one commit set.
- G5. The firing block is short, and it has one source.
- G6. Size limits exist as tests, so the surface stays small.
- G7. The Part 8 matchers, their fixtures and the release guards stay byte-unchanged by this phase.
- G8. No operator tool and no Phase 401 dev tool enters the npm payload.
- G9. No command, skill or agent of the plugin pre-approves a Brain tool. The permission prompt on the Brain read tools stays (O8).

## 2. Non-goals

- F1 (separate plan, OR-14: 401-F1-PLAN-r2.md). r4.1: that plan also carries rule A1 and the test of slice 3a.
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
6. Common gates for every slice: `node scripts/build-skill-mirrors.cjs --check`, `node scripts/build-connector-registry.cjs --check`, `node scripts/build-orchestration-projection.cjs --check`, `node scripts/check-render-coverage.cjs`, `node scripts/check-shape-declaration.cjs`, `node scripts/run-harness.cjs --check`, `node scripts/doctor.cjs --acceptance`, tests/test-401-keep-list.cjs, tests/test-396-theo-route-matrix.cjs, tests/test-391-agent-tools-naming.cjs, tests/test-400-description-budget.cjs. Slices 2 to 7 also run `bash tests/run-all-401.sh` (from the F1 plan r2: tests/test-401-frontmatter-split.cjs, tests/test-401-tool-grants.cjs, tests/test-401-no-brain-preapproval.cjs, tests/test-401-release-order.cjs), `node scripts/check-frontmatter-split.cjs --check` and `node scripts/check-tool-grants.cjs --check`. Slice 1 is exempt from that gate, because it may run before F1 is on main. r4.1: a slice that changes a tool list of a command regenerates no fixture by itself; a change of data/tool-grants.json needs an owner record in the same commit.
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

Safe before the 405 foundation: YES, after F1 (O1, O2 and O3 are LOCKED). It touches no 405 file because scripts/release.sh stays as it is. GUESS: 405 r4.1 may reuse code in lib/core/doctor/mcp-surface-module.cjs; slice 2 changes only its comment at :35. The planner checks the 405 file matrix at plan time.

- Pattern: `mcp-server-brain`. Count on disk: 15 files in the folder, 57 files outside it (RESEARCH 2.2).
- Codemod: none. Hand edits by class (RESEARCH 2.2 and 9.2):
  - Folder: `git rm -r mcp-server-brain/`, after the class O move.
  - Class D: delete tests/127.1-query-embedder.test.cjs, tests/test-127.2-00-brain-edge-bundle.sh, lib/memory/mcp-server-brain-deps.test.cjs. Remove their active rows: lib/memory/run-feynman-tests.cjs:947-968 and :1714 (the comment at :1709 is reworded), tests/run-all-3696.sh:167, tests/fixtures/3696-known-failures.json:24-25, tests/run-all-127.sh:61 (the array entry; the runner counts a missing suite as FAILED at :98-106) and the comment at :22. Remove .gitignore:93-94 and .env.brain.template:31.
  - Class E: reword 5 comments and pointers so that they do not name the folder (lib/core/arbitration.cjs:65, lib/core/doctor/mcp-surface-module.cjs:35, lib/memory/test-rs-brain-substrate-shape.cjs:14, tests/test-brain-client-params.cjs:7-8 and :45, skills/brain-connector/SKILL.md:30).
  - Class O, the admin key tool (O2 LOCKED on 2026-11-27: the tool moves to `tools/brain-admin/`):
    - Move mcp-server-brain/brain-admin.cjs to tools/brain-admin/brain-admin.cjs with `git mv`. The only edit: replace its 4 em-dashes (:5, :8, :157, :254) with hyphens. The `.env` path needs no edit: the file reads `path.join(__dirname, '.env')` (:22), which is now tools/brain-admin/.env. The `.env` rule at .gitignore:66 ignores that path (`git check-ignore` PROVEN).
    - Create tools/brain-admin/.env.example with the 2 variable names of mcp-server-brain/.env.example:14-15 (SUPABASE_URL, SUPABASE_SERVICE_KEY), with no values.
    - In commands/admin.md change the 9 calls (:112, :116, :174, :219, :251, :271, :301, :320, :350) to `node "${CLAUDE_PLUGIN_ROOT}/tools/brain-admin/brain-admin.cjs"`. Add one first step: when the file is absent, print one line "This is an operator tool. It runs only from a dev checkout of MindrianOS." and stop. On an npm install the file is absent, which is the state today (RESEARCH 2.1).
  - Class O, the operator scripts (O3 LOCKED YES):
    - Delete scripts/export-pinecone-embeddings.cjs and scripts/load-embeddings-into-neo4j.cjs. No test or runner names them (RESEARCH 9.2).
    - tests/fixtures/127.1/ stays. 3 tests in tests/run-all-127.sh read it (RESEARCH 9.2). Its `produced_by` text names a deleted script; that text is history and does not change.
    - scripts/admin-brain-write.cjs: in `--execute` mode, after the usage check (:249-252) and before the key check at :254, write the refusal (below), append one audit line `{ outcome: 'refused', reason: 'brain_backend_retired' }` with the existing appendAudit, and exit 1. `--dry-run` keeps its current behaviour: the key check (:254-258), the pre-checks and the dry-run block (:310-330) do not change, so the `isAvailable(` guard that tests/test-252-guard-census.cjs classifies stays.
    - Delete list D-ABW (R2-M1). The refusal exits before :254, so the execute path is dead code. Delete it in the same commit (line numbers of 2026-11-27, RESEARCH 10.1):
      - :332-435, the execute path: from the comment `// EXECUTE path:` to the last `process.exit(0);` of `main`. The `}` at :436 that closes `main` stays. This removes the call of `loadNeo4jDriver()` at :344 and the string `neo4j-driver` at :346.
      - :82-88 `loadNeo4jDriver`, with its comments at :83-85.
      - :73-80 `getNeo4jCreds`. Its only caller is :336.
      - :58-71 `loadEnvFile`. Its only caller is :74.
      - :210-242 `directDriverWrite`, with its comment at :210-212. Its only callers are :362 and :400.
      - Keep: `toNumber`, `extractCount`, `normalizeRecords`, `appendAudit`, `buildSourceMergeCypher`, MERGE_CYPHER, POST_WRITE_CYPHER, ROLLBACK_EDGE_CYPHER and ROLLBACK_SOURCE_CYPHER. The dry-run path uses each one (:263-327).
      - Gate: `node --check scripts/admin-brain-write.cjs` passes, and `grep -c "loadNeo4jDriver\|getNeo4jCreds\|directDriverWrite\|loadEnvFile\|neo4j-driver\|mcp-server-brain" scripts/admin-brain-write.cjs` prints 0. If a deleted helper has another caller on the day of the slice, stop and report; do not keep a call to a deleted function.
      - Add one line to the header comment of the file: `--execute is retired (brain_backend_retired); --dry-run prints the plan.`
    - lib/brain/curation-batch.cjs:
      - `loadNeo4jDriver()` (:109-134) keeps its name and its export (:516). Its body becomes one statement: throw an Error with `code = 'brain_backend_retired'` and the refusal message. It builds no path. The comments inside the function (:110-124) are replaced by one line: `// Retired with the Neo4j Brain back end (Phase 401): the live path refuses.`
      - `runLive(isRollback)` (:458-507, R2-m2): the first statement is `loadNeo4jDriver();`, before the credentials check. The call throws at once, so a live call with credentials and a live call with no credentials give the same refusal. Delete the rest of the body (:459-506: the credentials check, the driver, the session and the write loop); it is dead code after the throw. `getNeo4jCreds` keeps its export (:515). Delete `toNumber` or `appendAudit` of this file only if `grep` shows 0 remaining callers (`toNumber` has a caller at :190, so it stays).
      - Reword list W-CB (R2-M1). After the slice the file holds neither `mcp-server-brain` nor `neo4j-driver`:
        - :8 `neo4j-driver call` becomes `direct driver call`.
        - :28-30 become: `Transport (retired in Phase 401): the live path refused to run without the direct driver of the old Neo4j Brain back end. That back end is retired; execute() and rollback() with no injected runner throw brain_backend_retired.` The next line (:31, getNeo4jCreds) stays.
        - :399-401 become: `When no runner is injected, execute() throws brain_backend_retired (the Neo4j Brain back end is retired). Wave 1 never called this path live.`
        - :454-457 become: `// Live path: retired. It throws brain_backend_retired before any credentials check.`
        - :111, :113, :125, :128, :130 and :132 are inside the replaced function body and leave with it.
    - Refusal shape, one line on stderr, no stdout: `<script>: brain_backend_retired: the Neo4j Brain back end is retired; Brain writes go through Theo. Nothing was written.` where `<script>` is `admin-brain-write` or `curation-batch`. For admin-brain-write the exit code is 1 (the existing code for a refused write, :340, :348). Exit 1 keeps the reason of tests/test-252-guard-census.cjs:173 true. curation-batch is a library: it throws, it writes nothing to stderr itself, and the Error message is the refusal line.
    - Callers of curation-batch keep their own non-zero exit, with no edit: scripts/curation-132-03-dedup-held-rename.cjs exits 2 or 3 on `--execute` and `--rollback` (:371, :377) and scripts/curation-132-05-pseudonymize.cjs exits 3 (:175), both before any library call. No file under scripts/, lib/ or tests/ calls `execute()` or `rollback()` with no runner (RESEARCH 10.1).
    - scripts/verify-phase-132.cjs: no edit. It names neither the folder nor the driver. Correction of r2: it does not call `execute()`; it uses `scanBatchForUserContent` only (:135) and exits `res.pass ? 0 : 1` (:324).
  - Class K and class H: no edit (O1 LOCKED YES).
- Pinned tests and fixtures that move. Rule G1: a guard row that names a deleted file becomes an absence assertion for that path; a row that names a kept file stays as it is. Rows today:
  - tests/fixtures/3696-known-failures.json (1 entry out), lib/memory/run-feynman-tests.cjs (2 rows out), tests/run-all-127.sh (1 array row out), tests/run-all-3696.sh (1 row out).
  - tests/test-252-guard-census.cjs:173, tests/test-l8g-theo-bare.cjs:168, tests/test-quick-260910-h32-no-brain-write-from-scripts.cjs:60, tests/run-all-132.sh:33, lib/memory/curation-batch.test.cjs: no change. They name kept files (admin-brain-write.cjs, curation-batch.cjs), and the refusal keeps each stated reason true.
  - No guard row names the 2 deleted scripts today (RESEARCH 9.2), so rule G1 adds 0 absence assertions there. AC2.4 covers them.
- Create tests/test-401-admin-tool-not-shipped.cjs:
  - P1 package.json `files` holds no entry that is `tools` or starts with `tools/`.
  - P2 (R2-m1) `const m = measurePayload(ROOT)` of scripts/check-release-payload-ceiling.cjs (defined :69, exported :277). First assert `m.ok === true`, with `m.reason` in the failure message, then `Array.isArray(m.payload.files)` and `m.payload.files.length > 0`. A failed measure returns `{ ok: false, reason }` (:80-108) and must fail P2. Then: no `m.payload.files[i].path` starts with `tools/` and none ends with `brain-admin.cjs`. P2 also gets a mutation arm: the leg, given the object `{ ok: false, reason: 'x' }`, fails.
  - P3 mutation arm: the pure helper `shippedOperatorFiles(paths)` of the test returns `['tools/brain-admin/brain-admin.cjs']` for a planted list that holds that path, and `[]` for the real payload.
  - P4 tools/brain-admin/brain-admin.cjs exists in the tree (the move happened).
- Create tests/test-401-brain-backend-retired.cjs:
  - R1 spawn `node scripts/admin-brain-write.cjs --execute` with HOME set to a temp folder and no MINDRIAN_BRAIN_KEY: exit code 1, stdout empty, stderr starts with `admin-brain-write: brain_backend_retired:`, and the temp audit file holds one line with `reason: "brain_backend_retired"`. Red before: today the run stops at :255 with "MINDRIAN_BRAIN_KEY not set".
  - R2 `require('lib/brain/curation-batch.cjs').loadNeo4jDriver()` throws an Error with `code === 'brain_backend_retired'` and a message that starts with `curation-batch: brain_backend_retired:`. Red before: today the Error has no code.
  - R3 neither file holds the string `mcp-server-brain` or `neo4j-driver`, and scripts/admin-brain-write.cjs holds none of `loadNeo4jDriver`, `getNeo4jCreds`, `directDriverWrite`. Red before (both files hold both strings). Green only with delete list D-ABW and reword list W-CB.
  - R4 (R2-m2) `makeBatch(<a valid batch, copied from lib/memory/curation-batch.test.cjs>).execute()` and `.rollback()` with no runner throw synchronously an Error with `code === 'brain_backend_retired'`, in 2 arms: (a) NEO4J_URI, NEO4J_USER and NEO4J_PASSWORD unset; (b) the 3 variables set to `bolt://127.0.0.1:9`, `x`, `x`. Record the red-before state with arm (a) only (today it throws the credentials Error with no `code`); do not run arm (b) before the edit, because the old code would open a driver.
- AC2.1 `git ls-files mcp-server-brain` is empty.
- AC2.2 `git grep -l mcp-server-brain -- . ':!docs' ':!CHANGELOG.md' ':!.planning'` returns exactly the set EXPECTED_K of tests/test-401-keep-list.cjs: the 10 class K files, data/capability-ledger.json, and the Phase 401 files that hold the literal by name: tests/test-401-keep-list.cjs, tools/401/measure.cjs and tests/test-401-brain-backend-retired.cjs (leg R3). Leg L3 becomes an exact-set compare against EXPECTED_K. A new file that holds the literal fails L3.
- AC2.3 `/mos:admin list` runs on a dev checkout with tools/brain-admin/.env present, and prints the one-line refusal on a checkout without the file.
- AC2.4 no file under lib/, scripts/, commands/, skills/, tools/ builds a path that contains `mcp-server-brain`, and scripts/export-pinecone-embeddings.cjs and scripts/load-embeddings-into-neo4j.cjs are absent.
- AC2.5 scripts/release.sh, scripts/check-release-payload-ceiling.cjs and both step-hash fixtures are byte-unchanged (`git diff --stat` shows none of them).
- AC2.6 tests/run-all-341.sh and tests/run-all-310.sh pass.
- AC2.7 tests/test-401-admin-tool-not-shipped.cjs passes (P1 to P4).
- AC2.8 tests/test-401-brain-backend-retired.cjs is red before the edit (R1, R2, R3, R4 arm a) and green after (R1 to R4).
- Extra gates: `bash tests/run-all-127.sh` (the 3 remaining 127.1 suites keep their state from before the slice), `bash tests/run-all-132.sh`, `bash tests/run-all-3696.sh`, `node lib/memory/run-feynman-tests.cjs`, `node tests/test-252-guard-census.cjs`, `node tests/test-l8g-theo-bare.cjs`, `node tests/test-quick-260910-h32-no-brain-write-from-scripts.cjs`, `node tests/test-341-payload-ceiling.cjs`.

### Slice 3a: no Brain tool in `allowed-tools` (O8: the permission prompt stays)

r4.1 (2026-11-27): the build of this slice moves into the F1 plan (401-F1-PLAN-r2.md, tasks 1 and 2). That plan creates tools/401/brain-name-codemod.cjs (rule A1) and tests/test-401-no-brain-preapproval.cjs (Q1 to Q6), deletes the 22 entries, and regenerates the mirrors. Reason: F1 and rule A1 on one branch cannot ship apart (Codex Blocker 2). What stays a separate step of Phase 401: the dist commit that makes leg Q3 green (it rides the first dist commit, slice 2, section 3 rule 7) and the live check AC3a.4. The facts, rules, pattern PB and legs below are the specification that the F1 plan builds, with 3 changes:

- Change 1. The 109 lists that are dead text today get the key `pending_tool_grants` in the same plan (Option A; owner item O9). Rule A1 and legs Q1, Q2, Q3 and Q6 also read that key. After the plan, 8 of the 10 commands hold their list under `pending_tool_grants`; scout and scheduled-tasks keep `allowed-tools`.
- Change 2. The rule of legs Q1, Q2 and Q4 (a) also lives in scripts/check-tool-grants.cjs (`brainFindings`), which the test requires and which the acceptance point coverage-gate of scripts/doctor.cjs runs. So the release train checks it.
- Change 3. AC3a.1 and AC3a.2 are measured inside the F1 plan: Q1 and Q2 red before its task 2 and green after; Q3 red before and after (known, dist); 22 deleted lines in commands/, plus 55 changed key lines.

Safe before the 405 foundation: YES. Gate (r4.1): none of its own; it runs inside the F1 plan, on the base that holds the boundary fixes (quick 261127-bnd). The slice writes no tool name, so it does not wait for SP8 or for 405 slice 10. It touches no 405 file (RESEARCH 1.3).

Facts (RESEARCH section 11):

1. The host reads the `allowed-tools` key of a command or a skill as a pre-approval list. A tool on the list runs with no permission prompt while the command is active (CITED: 401-F1-PLAN-staged.README.md:66; the host permissions doc).
2. 10 commands and their 10 mirrors hold Brain entries in `allowed-tools`: 22 entries in the commands, all with the old prefix `mcp__mindrian-brain__`. 16 name a read tool (brain_ask 3, brain_query 7, brain_search 6). 6 name `read_neo4j_cypher`.
3. In commands/scheduled-tasks.md and commands/scout.md and their mirrors the key is above the first `# ---` comment line. The host reads it today. In the other 8 commands and 8 mirrors the key is below that line and is dead text today. F1 makes it host-read.
4. A permission rule for a plugin server must use the plugin-scoped form (400.1-RESEARCH.md:160, CITED). So an old-name entry does not pre-approve the Brain tools of the plugin. It does pre-approve the same tool of a user-level or project-level server with the key `mindrian-brain`.
5. r3 rule 1 rewrote the 16 read entries to the plugin-scoped name. With F1 that rewrite removes the prompt for the Brain read tools in 10 commands. O8 does not accept that.

Rules:

- Rule A1 (exact). In the frontmatter of each file under commands/, delete each `allowed-tools` entry that pattern PB matches. Add no entry. Write no Brain tool name into an `allowed-tools` value: not the old name, not the plugin-scoped name, not a server-level name, not a wildcard. On 2026-11-27 the rule deletes 22 lines in 10 commands. The other entries of each list stay, in their order. No list becomes empty: each of the 10 lists keeps `Read`.
- Rule A2. The mirrors under skills/ follow by `node scripts/build-skill-mirrors.cjs` (10 mirrors; the value is a scalar string there, scripts/build-skill-mirrors.cjs:369-375). Do not edit a mirror by hand. Then make the dist commit (section 3 rule 7).
- Rule A3. This slice edits no body text, no comment line, no agent file, no hook, no matcher and no keep-list file. The prose and the fallback text that name the Brain tools change in slice 3. The model finds a Brain tool by the body text and by the tool list of the session, not by `allowed-tools`.
- Rule A4. A deleted entry adds a permission prompt. It removes no guard. The Part 8 hooks and the three matcher strings are byte-unchanged.

Pattern PB. A text pre-approves a Brain tool when one of these matches:

- PB1: the Part 8 inspection matcher, read at test time: `new RegExp(BRAIN_SHAPED_TOOL_MATCHER)` from lib/core/brain-response-sanitize.cjs (:151, exported at :480). The test holds no copy of the string, so it follows the edit of 405 slice 10.
- PB2: `/mcp__[A-Za-z0-9_-]*(?:brain|[Tt]heo)/`. It matches a server-level name with no tool part (`mcp__plugin_mos_mindrian-brain`), an unknown prefix, and a Theo server.
- PB3, on one `allowed-tools` entry: the entry is `*`, or it starts with `mcp__` and holds `*`.

Codemod: create tools/401/brain-name-codemod.cjs with rule A1 only (dev only, not shipped, `--check` and write modes, idempotent). It reads the 3 forms of the value: block sequence, flow sequence, scalar string. Slice 3 extends the same file.

Create tests/test-401-no-brain-preapproval.cjs and add it to tests/run-all-401.sh:

- Q1 scanned folders: commands/*.md and skills/*/SKILL.md (the mirrors and the hand-kept skills). No frontmatter line matches PB1 or PB2. Frontmatter is the repo view: line 2 to the first later line that is exactly `---`. The repo view holds the host view before F1 and equals it after F1. A line whose first non-blank character is `#` is a comment and is skipped.
- Q2 scanned folders: commands/*.md, skills/*/SKILL.md and agents/*.md. No entry of an `allowed-tools` value (3 forms) matches PB1, PB2 or PB3. For an agent, Q2 reads `allowed-tools` only. The agent `tools:` lists are availability lists; tests/test-391-agent-tools-naming.cjs APPLIED_TOOLS pins them, and N2 of slice 3 refuses `brain_write` there.
- Q3 scanned folder: every `*.md` file under dist/ (267 files on 2026-11-27). No line that starts with `allowed-tools:` matches PB1 or PB2, and no block-sequence line below such a line matches.
- Q4 other routes to a pre-approval: (a) the shipped root settings.json (package.json:17) and .claude-plugin/plugin.json hold no PB1 or PB2 match; (b) no file under hooks/, scripts/ or lib/ matches `/permissionDecision['"]?\s*:\s*['"]allow['"]/`. Both have 0 hits on 2026-11-27.
- Q5 the constant APPROVED_PREAPPROVAL of the test is an empty array. Only the plan of deferred item DF1 (section 9.2) may add a value, with the owner record in the same commit. Q1 to Q3 subtract the constant, so they subtract nothing in Phase 401.
- Q6 mutation arms. Each planted temp file must fail its leg: a block-sequence entry `mcp__plugin_mos_mindrian-brain__brain_ask`; the same name in the scalar string form of a mirror; the same name in a flow sequence; the old name `mcp__mindrian-brain__brain_query`; the server-level name `mcp__plugin_mos_mindrian-brain`; `mcp__*`; a Theo name `mcp__theo__brain_ask`; a hook text with `permissionDecision: "allow"`. Control arm: `mcp__tavily__tavily-search` and `mcp__pinecone__search-docs` pass.

Acceptance:

- AC3a.1 Q1 and Q2 are red before the slice (22 entries in 10 commands, 10 mirror lines) and green after. Q3 is red before (22 files under dist/) and green after the dist commit. Q4, Q5 and Q6 are green.
- AC3a.2 the edit commit changes the 10 commands and the 10 mirrors, plus the codemod, the test and the runner. `git diff --numstat` shows 22 deleted lines and 0 added lines in commands/. No other file under commands/, skills/ or agents/ changes.
- AC3a.3 tests/test-401-keep-list.cjs is green. tests/test-396-theo-route-matrix.cjs is green (the matchers are byte-unchanged). tests/test-391-agent-tools-naming.cjs is unchanged. lib/memory/brain-server-resolution.test.cjs is not edited and keeps its state from before the slice (T1 finds no Brain entry to judge; T1 and T4 are red before for 2 other reasons, RESEARCH 1.5).
- AC3a.4 LIVE, one terminal session on a build that holds F1 and this slice. Use the default permission mode and no user allow rule for a Brain tool; record the output of `/permissions`. Run /mos:scout or /mos:rs-explain until it calls a Brain read tool. Pass: the permission prompt appears, the call runs after the approval, and the Part 8 PreToolUse hook runs on the call. If the host refuses the call because the tool is absent from the list, stop the slice and report `NEEDS_HUMAN`; do not add the entry.
- AC3a.5 the common gates of section 3 rule 6 pass.

Release order (r4.1): enforced. Rule A1 and the comment fix are one plan and one merge. The acceptance point coverage-gate of scripts/doctor.cjs runs scripts/check-frontmatter-split.cjs and scripts/check-tool-grants.cjs with `--check`; scripts/release.sh:887 runs that point before the tag (`--acceptance --pre-tag`). A tree that holds the comment fix and a host-read tool entry outside data/tool-grants.json, or a Brain tool in a tool list, fails there. scripts/release.sh is not edited. tests/test-401-release-order.cjs (R1 to R4) proves the registration, the position of the call and the coupling.

### Slice 3: Brain tool names and stale server names

Safe before the 405 foundation: file-disjoint, but it WAITS for 405 slice 10 and the SP8 verdict. Reason: SP8 gives the real prefix on the Desktop Code tab, and slice 10 is the one edit of the matchers; then the machine-read names are written once. Waiting costs nothing: the model resolves the wrong prose name today (RESEARCH 1.1). Also after F1 and after slice 3a. O8 is answered: the prompt stays, so this slice adds no Brain tool to an `allowed-tools` value.

Decision D3.1, which name is right:

| Place | Form | Reason |
|---|---|---|
| `allowed-tools` in commands and mirrors | no Brain tool name in any form (O8; rule A1 of slice 3a; test legs Q1 to Q3) | a name there removes the permission prompt; the pre-approval is deferred item DF1 (section 9.2) |
| Agent `tools:` lists (availability lists) | `mcp__plugin_mos_mindrian-brain__<tool>`, only for the 5 read tools of the shim (brain_ask, brain_query, brain_schema, brain_search, brain_stats); `brain_write` is never written. Phase 401 adds no entry: the 10 entries of 5 agents are there today (RESEARCH 11.3) | the host matches the exact string; proven on the CLI; expected on the Desktop Code tab (SP8) |
| Prose and comments in commands, skills, agents, references | the bare tool name plus the server: "the `brain_ask` tool of the mindrian-brain server" | right under every prefix: plugin scope, user scope, a bridged chat server; no prefix to go stale |
| One reference table, references/brain/query-patterns.md | bare name, then the plugin-scoped name, then the user-scope and project-scope form written as a pattern in words ("`mcp__` plus the server key that the user chose plus `__` plus the tool"), and the line "in the Desktop chat this server is absent; say so" | one place holds the prefixes; the unscoped literal is not written, so N1 holds with no exclusion |
| Desktop chat | no mindrian-brain name is right there (the server does not load) | chat method comes from theo-context (405 section 3.6); chat behaviour of commands is the 405 end slice |

- Pattern 1: `mcp__mindrian-brain__([a-z_0-9]+|\*)`. Count on 2026-11-27: 115 files, 262 occurrences; in scope 41 files (16 commands, 17 skills, 6 agents, 2 references). Slice 3a removes the 22 `allowed-tools` entries of 10 commands and the same names in 10 mirror lines before this slice starts; the slice measures the count at its start (section 3 rule 1).
- Pattern 2 (dead tool names): `read_neo4j_cypher`, `get_neo4j_schema` in commands and skills (8 + 9 and 4 + 5 files).
- Pattern 3 (stale servers in shipped text): `mcp__neo4j-brain__`, `mcp__pinecone-brain__`, the "(Desktop/Cowork MCP)" and "(legacy)" lines of skills/brain-connector/SKILL.md:32-33 and :198, references/brain/schema.md:9-15 and :63-86, references/brain/query-patterns.md:12-13 and :224-232, references/brain/causal-enrichment.cypher:3, :13 and :148 (R2-m3), lib/core/rs-nl-to-query.cjs:13 (1 comment), and the HTML comments of agents/brain-query.md:34, grading.md:34, investor.md:34, research.md:39. Rule 5 gives one outcome per site; rule 4 covers the 4 agent comments.
- Codemod: extend tools/401/brain-name-codemod.cjs (slice 3a made it with rule A1; dev only, not shipped, `--check` and write modes, idempotent). Rules:
  1. `allowed-tools`: rule A1 of slice 3a already ran. The codemod keeps rule A1 as a `--check` assertion: 0 entries match pattern PB. The codemod never writes a Brain tool name into an `allowed-tools` value. (r3 rewrote the read entries to the plugin-scoped name here; r4 removes that rewrite, O8.)
  2. In prose of commands/, agents/, references/brain/ and skills/brain-connector/, rewrite `mcp__mindrian-brain__X` in backticks to the bare `` `X` `` and add "of the mindrian-brain server" once per paragraph. A paragraph is a run of non-blank lines between blank lines; each list item is its own paragraph; a fenced code block is one paragraph. The wildcard form `` `mcp__mindrian-brain__*` `` is not rewritten by rule 2; rule 4 handles its 1 site.
  3. By hand, not by the codemod: delete the fallback clause that names `read_neo4j_cypher` or `get_neo4j_schema` at 5 sites in command bodies (deep-grade.md:74, diagnose.md:64, grade.md:74, pipeline.md:86, compare-ventures.md:92). Review each site.
  4. By hand, the comment lines that rules 1 and 2 do not reach (9 sites, RESEARCH 9.4):
     - commands/rs-experts.md:31 and rs-thesis.md:32: rewrite to `# The Brain read tool is intentionally absent (BUG 2 fix):`; the 2 continuation lines stay.
     - agents/analogy-query-fetcher.md:13 and competitor-watch-fetcher.md:14: rewrite each unscoped name to the bare name plus "of the mindrian-brain server".
     - agents/brain-query.md:34, grading.md:34, investor.md:34, research.md:39: drop the server list in parentheses; the line reads "Phase 95.6 D-10: Brain access declared explicitly via the tools list; no implicit MCP inheritance." (research.md keeps "Brain + Tavily access").
     - commands/rs-thesis.md:98: "The frontmatter carries no mindrian-brain tool".
     - The mirrors (skills/rs-experts/SKILL.md:29, rs-thesis/SKILL.md:30 and :96) follow by `node scripts/build-skill-mirrors.cjs`.
  5. By hand, the Pattern 3 sites (R2-M2, R2-m3). One outcome per site. Each new text names only tools that scripts/mindrian-brain-mcp-client.cjs registers today (brain_ask :236, brain_query :315, brain_schema :335, brain_search :349, brain_stats :366; RESEARCH 10.2). No new text names `brain_write`. Line numbers are of 2026-11-27. Rule 5 wins over rule 2 on these lines: the codemod skips them (a fixed skip list of file and line text), and the executor writes the text below.

     | No | Site | Outcome | New text |
     |---|---|---|---|
     | 1 | skills/brain-connector/SKILL.md:30, from "the MCP path (steps 1-2 below)" to the end of that sentence | rewrite (slice 2 class E removes the folder name from the same line; this is the final clause) | `the MCP path (step 1 below) is the same Theo back end through the plugin's own mindrian-brain server.` |
     | 2 | skills/brain-connector/SKILL.md:32 | rewrite | ``1. The `brain_schema` tool of the mindrian-brain server (the MCP path)`` |
     | 3 | skills/brain-connector/SKILL.md:33 (`mcp__neo4j-brain__get_neo4j_schema`, legacy) | delete | none. Line :35 ("Any success = Brain active. All fail = visible refusal") stays as it is. |
     | 4 | skills/brain-connector/SKILL.md:198 (table row "neo4j-brain (legacy MCP)") | delete | none |
     | 5 | skills/brain-connector/SKILL.md:200, last sentence | rewrite | `The second row is the MCP path.` |
     | 6 | references/brain/schema.md:9-15 (the "Desktop/Cowork" paragraph, its 4 list lines, the note on `.mcp.json`) | rewrite. The old note is false: `.mcp.json`:8-12 registers mindrian-brain. | The 8 lines below this table (text T6). |
     | 7 | references/brain/schema.md:62-86 (the section `## .mcp.json Template` with its `mcpServers` snippet for neo4j-brain and pinecone-brain, to the end of the file) | delete | none. The file ends after :61. |
     | 8 | references/brain/query-patterns.md:12-13 | rewrite (the fallback clause leaves) | ``3. For `brain_search_semantic`, call the `brain_search` tool of the mindrian-brain server.`` |
     | 9 | references/brain/query-patterns.md:224-232 (the Purpose line and the fenced block of pattern 8) | rewrite | The 9 lines below this table (text T9). The parameter names are those of the shim schema (:351-353). |
     | 10 | references/brain/causal-enrichment.cypher:3 | rewrite | `// History: this file ran once against the retired Neo4j Brain back end (Phase 52). Do not run it; Brain writes go through Theo.` |
     | 11 | references/brain/causal-enrichment.cypher:13 | rewrite | `// SECTION 0: DISCOVERY (history; read queries of the retired back end)` |
     | 12 | references/brain/causal-enrichment.cypher:148 | rewrite | `// VERIFICATION QUERIES (history; read queries of the retired back end)` |
     | 13 | lib/core/rs-nl-to-query.cjs:13 (`mindrian-brain.onrender.com`, a retired host) | rewrite the host in the comment | ` *   The Brain (Theo, the remote teaching graph) is a generic methodology repository` |

     Text T6 (references/brain/schema.md, replaces :9-15):

     ```
     **MCP path (CLI and a local Desktop Code-tab session):** the plugin registers the `mindrian-brain` server in its own `.mcp.json`. No user config is needed. Tools of the mindrian-brain server:
     - `brain_ask` -- natural-language methodology question
     - `brain_query` -- read Cypher query
     - `brain_schema` -- introspect the schema
     - `brain_search` -- semantic search
     - `brain_stats` -- size and coverage counts

     **Desktop chat:** the mindrian-brain server is absent there; say so.
     ```

     Text T9 (references/brain/query-patterns.md, replaces :224-232):

     ````
     **Purpose:** Semantic search -- not Cypher. Semantic similarity across Brain embeddings.

     ```
     Tool: brain_search (mindrian-brain server)
     Parameters:
       query: $search_text
       topK: 10
       namespace: $namespace  (optional)
     ```
     ````

     Notes for rule 5:
     - Row 9 drops `filter: { type: $node_type }`: the shim schema is a strict object with `query`, `namespace` and `topK` only (:350-354), so a call with `filter` is refused today.
     - references/brain/causal-enrichment.cypher ships (package.json:35 lists `references`) and has no reader in lib/, scripts/, commands/, skills/, agents/, hooks/ or tests/ (RESEARCH 10.2). It stays as a record; only the 3 comment lines change. The Cypher statements do not change.
     - schema.md:7 (the CLI line that names MINDRIAN_BRAIN_KEY) and SKILL.md:37 (the Pinecone 429 line) hold no pattern of this slice. They are not edited here. Backlog line in the SUMMARY: both are stale text about a retired back end.
     - The mirrors and dist copies of skills/brain-connector/SKILL.md follow by the dist commit (the skill is hand-kept; it has no command source).
     - Tests that read these files keep their state: tests/test-386-sprout-guidance.cjs SG2 reads the "How to Use" section of query-patterns.md for the sprout rule, `sprouts_required` and `claim_write` (:70-74), which rows 8 and 9 do not touch; SG4 reads the "Primary Tool" section of the skill (:84-88), which rule 5 does not touch.
  F1 rewrites frontmatter comment lines and deletes none (401-F1-PLAN-staged.md:66), so AC3.2 does not depend on F1 for these sites.
- Then: `node scripts/build-skill-mirrors.cjs`, then the dist commit.
- Pinecone entries in 3 agent `tools:` lists (O4 LOCKED YES): remove `mcp__pinecone-brain__search-records` from agents/brain-query.md:10, investor.md:10, research.md:17 and the fallback clauses at brain-query.md:62 and research.md:68; tests/test-391-agent-tools-naming.cjs APPLIED_TOOLS (:48, :54, :58) moves in the same commit with the O4 record (401-CONTEXT.md, 2026-11-27). ALLOWED_BEFORE (:66-80) does not change, so keep-list leg L2 holds.
- Pinned tests that move:
  - lib/memory/brain-server-resolution.test.cjs: :100 CANONICAL_PREFIX becomes the plugin-scoped prefix (after slice 3a no command list holds a Brain entry, so T1 judges 0 entries; the constant then states the only form that deferred item DF1 may write; no assertion is removed); remove the entry `'query',` at :92 from AFFECTED_COMMANDS (the array is declared at :87; R2-m4), because /mos:query is retired (data/command-deprecations.json:4-11). T4 (docs/install/BRAIN-SETUP.md has no `mcpServers` snippet) is red before this slice for a reason outside the slice; it stays red with no edit, and the SUMMARY names it as a failure from before the slice with a backlog line. The test file is not weakened.
  - lib/core/mullins-scaffold.cjs:240 and lib/core/mullins-scaffold.test.cjs:82 move together to the plugin-scoped name (2 lines).
- Keep-list: section 5.1.
- Create tests/test-401-brain-tool-names.cjs:
  - N1 zero `mcp__mindrian-brain__` in commands/, skills/, agents/, references/.
  - N2 every `mcp__plugin_mos_mindrian-brain__X` in an agent `tools:` list has X in SHIM_TOOLS minus `brain_write`. No `allowed-tools` value holds a Brain name at all (legs Q1 to Q3 of tests/test-401-no-brain-preapproval.cjs, which this slice runs as a gate). SHIM_TOOLS comes from a static read of scripts/mindrian-brain-mcp-client.cjs: the regex `/server\.registerTool\(\s*'([a-z_]+)'/g` over the file text (no server start; RESEARCH 9.4). N2 also asserts that the regex finds 6 names, so a change of the registration form fails the test.
  - N3 zero `read_neo4j_cypher`, `get_neo4j_schema`, `mcp__neo4j-brain__`, `mcp__pinecone-brain__`, `"neo4j-brain"`, `"pinecone-brain"` in commands/, skills/, agents/ and every file under references/brain/ (all extensions, so causal-enrichment.cypher and schema.md are scanned). N3 also asserts that rule 5 held: skills/brain-connector/SKILL.md has no line that holds `(legacy`, and references/brain/schema.md has no line `## .mcp.json Template`.
  - N4 mutation arms for N1 to N3.
- AC3.1 the measuring script reports 0 in-scope files, and the keep-list files are unchanged (`git diff --stat` names none of them), with one named exception: tests/test-391-agent-tools-naming.cjs changes in APPLIED_TOOLS only (O4).
- AC3.2 tests N1 to N4 pass. N3 is red before the slice on each rule 5 site with a scanned literal (rows 3, 4, 7, 8, 9, 10, 11, 12) and green after.
- AC3.3 the three matcher strings are byte-identical to the state after 405 slice 10 (tests/test-396-theo-route-matrix.cjs).
- AC3.4 the registries and the harness manifest do not change (`--check` gates; `git diff --stat data/` is empty, except agent rows that O4 changes).
- AC3.5 LIVE, on the terminal (CLI), 3 parts. Record the host version, the date and the transcript path in the SUMMARY.
  - Part a (gate of this slice): in the default permission mode, with no user allow rule for a Brain tool, a command of the sweep (for example /mos:rs-explain) calls `mcp__plugin_mos_mindrian-brain__brain_ask`. Pass: the permission prompt appears, and the Part 8 PreToolUse hook runs on the call.
  - Part b (the live test that O8 names; not a gate of this slice; it is the entry condition of DF1): in a scratch project folder outside the repo, write `.claude/settings.local.json` with one allow rule, `mcp__plugin_mos_mindrian-brain__brain_ask`. Commit nothing. Call the tool 2 times: (1) with a generic methodology question; (2) with a synthetic input that the guard refuses in the fixtures of tests/test-396-theo-route-matrix.cjs (no room content, Canon Part 8). Pass: no permission prompt appears on either call; the debug log of the host shows that the PreToolUse command `part8-egress-guard-hook.cjs` ran on both calls; call 2 is blocked (exit 2) and does not reach the server. Fail: the hook did not run on a pre-approved call, or call 2 reached the server. On a fail, DF1 stays closed and the SUMMARY reports the fail to the owner.
  - Part c (record only): start one agent that holds a Brain read tool in its `tools:` list (for example brain-query) in the default permission mode. Record whether the prompt appears on its Brain call. Phase 401 did not create these entries (RESEARCH 11.3). If no prompt appears, report it to the owner as a state from before Phase 401; do not edit the agent in this slice.
- AC3.6 if SP8 reports another prefix on the Desktop Code tab, the codemod writes both names in the agent `tools:` lists only, tests/test-391-agent-tools-naming.cjs APPLIED_TOOLS moves in the same commit, and N2 accepts both. No `allowed-tools` value gets either name.
- AC3.7 tests/test-401-no-brain-preapproval.cjs (Q1 to Q6) is green before and after this slice.
- Part 8 note (O8): Phase 401 leaves no Brain tool in an `allowed-tools` value, so each Brain read from a command asks first. The guard hook is independent of the permission system and inspects every call. `brain_write` is in no `allowed-tools` list and in no agent `tools:` list; legs Q2 and N2 refuse one.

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
- Create tests/test-401-schema-strip.cjs. It lists the tools of both servers with `hermeticEnv` and `rpcOverStdio` of tests/helpers/mcp-wire-267.cjs, as slice 7 Z3 does (not with `wireSnapshot`, which drops `outputSchema`, :231-236). T1 no tool of either server has a top-level `$schema`; T2 the list of a server with MOS_TEST_SCHEMA_STRIP_OFF=1, minus the top-level key, deep-equals the list of a normal server; T3 a `tools/call` with a wrong argument type is still refused (validation unchanged); T4 the measured saving is at least the measured pre-slice inputSchema `$schema` bytes on the test-270 measure.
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
  - Z3 MCP tool description: every tool description of the mindrian-os and mindrian-brain servers is at most 2,048 B (half of the 4,096-character host limit for a tool loaded up front).
    - Mechanism (R2-M3): Z3 does not use `listToolsOverStdio` of tests/test-270-tool-schema-budget.cjs. That function has no parameter (:59) and spawns the fixed `SERVER` (:69). Z3 uses the exported helper module tests/helpers/mcp-wire-267.cjs (exports at :373-382): `hermeticEnv({})` (:59) for the env and `rpcOverStdio(entryPath, [{ method: 'tools/list' }], { env, timeoutMs: 30000 })` (:108) for the list; the tools are `responses.get(2).result.tools`. The helper is a module with no top-level run, so a `require` is safe. test-270 gets no edit in this slice.
    - Entry paths, the 2 files that `.mcp.json` names (:5, :10): scripts/mindrian-mcp-server.cjs and scripts/mindrian-brain-mcp-client.cjs. Z3 passes these paths itself; it does not use the constants LOCAL_SERVER and BRAIN_SHIM of the helper, which name the bin/ forwarders (:29-30).
    - Z3-ENV, the env that the shim needs to start: none of its own. The shim registers its 6 tools with no key and no network. `hermeticEnv` gives each child a temp HOME, MINDRIAN_ROOMS_HOME and MINDRIAN_ROOM (a fixture room), MINDRIAN_TRANSPORT=stdio and MINDRIAN_BRAIN_URL=http://127.0.0.1:9 (an unreachable loopback, so the start pre-warm of the shim reaches no Brain; Canon Part 8), and it deletes MINDRIAN_BRAIN_KEY, MINDRIAN_MCP_FIRST, MINDRIAN_MCP_DAEMON and CLAUDE_CODE_SESSION_ID (:59-79). Z3 calls `cleanup()` in a `finally`. PROVEN on 2026-11-27 with this exact call: the shim lists 6 tools (largest description 775 B), mindrian-os lists 76 (largest 2,028 B) (RESEARCH 10.3).
    - Guard against an empty or partial list: Z3 asserts that the shim list holds exactly the names that the static SHIM_TOOLS regex of slice 3 N2 finds in scripts/mindrian-brain-mcp-client.cjs, and that the mindrian-os list holds at least MIN_EXPECTED_TOOLS = 20 names (the floor of test-270:40). So the 1-tool install responder (`brain_install_status`, shim :73) or a timeout fails Z3; it does not pass with 0 descriptions.
  - Z4 mutation arms for Z1 to Z3.
- Trims for Z1 at 300 B: 5 hand-kept skills (trending-to-absurd, mullins-scaffold, mos-deck-engine, client-discovery-interview, intelligence-orchestrator) and 2 agents (dominant-design-researcher, analogy-query-fetcher). Each trimmed text keeps the "when to use" words, because the Desktop chat finds a skill by its description (program C22). No command or mirror needs a trim at 300 B on 2026-11-27; the slice measures again after 405.
- Relation to test-270: test-270 keeps the total (10 percent drift) and the exact count; Z3 adds the limit for one tool. test-270 is not re-based and not edited by this slice. Relation to test-400-description-budget: it keeps "no growth against the base"; Z1 adds the absolute limit. Trims lower the bytes, which leg B1 allows.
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
| 2 | tools/brain-admin/brain-admin.cjs (moved), tools/brain-admin/.env.example, tests/test-401-admin-tool-not-shipped.cjs, tests/test-401-brain-backend-retired.cjs | commands/admin.md and its mirror, lib/core/arbitration.cjs, lib/core/doctor/mcp-surface-module.cjs, lib/memory/test-rs-brain-substrate-shape.cjs, tests/test-brain-client-params.cjs, skills/brain-connector/SKILL.md, scripts/admin-brain-write.cjs, lib/brain/curation-batch.cjs, lib/memory/run-feynman-tests.cjs, tests/run-all-3696.sh, tests/run-all-127.sh, tests/fixtures/3696-known-failures.json, .gitignore, .env.brain.template, tests/test-401-keep-list.cjs, tests/run-all-401.sh, dist/ | mcp-server-brain/ (15), tests/127.1-query-embedder.test.cjs, tests/test-127.2-00-brain-edge-bundle.sh, lib/memory/mcp-server-brain-deps.test.cjs, scripts/export-pinecone-embeddings.cjs, scripts/load-embeddings-into-neo4j.cjs |
| F1 plan r2 (holds the build of 3a, r4.1) | scripts/check-frontmatter-split.cjs, scripts/check-tool-grants.cjs, tools/401/brain-name-codemod.cjs (rule A1), tools/401/tool-grants-codemod.cjs, data/tool-grants.json, tests/test-401-frontmatter-split.cjs, tests/test-401-tool-grants.cjs, tests/test-401-no-brain-preapproval.cjs, tests/test-401-release-order.cjs, tests/run-all-401.sh | 253 surface files (comment lines), 57 commands and 56 mirrors (22 Brain entries out; 55 lists get the key `pending_tool_grants`), scripts/build-new-surface.cjs, scripts/doctor.cjs (2 gate entries), data/harness-manifest.json, the re-pinned tests | none |
| 3a (what stays, r4.1) | none | dist/ (with the first dist commit; leg Q3 goes green) | none |
| 3 | tests/test-401-brain-tool-names.cjs | tools/401/brain-name-codemod.cjs (rules 2 to 5), 16 commands and their 16 mirrors, skills/brain-connector/SKILL.md, 6 agents (and the 4 agent HTML comments), references/brain/query-patterns.md, references/brain/schema.md, references/brain/causal-enrichment.cypher (3 comment lines), lib/core/rs-nl-to-query.cjs (1 comment line), lib/memory/brain-server-resolution.test.cjs, lib/core/mullins-scaffold.cjs and its test, tests/test-391-agent-tools-naming.cjs (APPLIED_TOOLS, O4), dist/ | none |
| 4 | lib/mcp/strip-schema-uri.cjs, tests/test-401-schema-strip.cjs | scripts/mindrian-mcp-server.cjs (1 call), scripts/mindrian-brain-mcp-client.cjs (1 call), tests/test-270-tool-schema-budget.cjs (AFTER), tests/fixtures/384-s7-tools-list-golden.json | none |
| 5 | none | data/command-deprecations.json, the generated registries and ledgers of the precedent, data/run-step-capabilities.json, scripts/refresh-run-step-capabilities.cjs (`--refilter`), scripts/help-renderer.cjs (1 comment), the tests and fixtures named in the slice, lib/mos-face/dist, ui/ command lists, dist/ | 6 commands, 6 skills |
| 6 | none | scripts/stamp-firing-block.cjs, the V files that carry the block, 4 tests (one with a new byte leg), data/render-coverage-registry.json, dist/ | none |
| 7 | tests/helpers/surface-description.cjs, tests/test-401-size-caps.cjs, tests/fixtures/401/size-exceptions.json | 5 skills, 2 agents, tests/test-400-description-budget.cjs (require the helper), lib/mcp/tools/gate.cjs (conditional), dist/ (tests/test-270-tool-schema-budget.cjs is not modified, r3) | none |

## 7. Order against Phase 405

| Slice | Before the 405 foundation | Gate |
|---|---|---|
| 1 keep-list guard | YES, any time | none (F1 not required) |
| 2 R4 removal | YES | F1 on main (O1, O2, O3 LOCKED); main not frozen |
| F1 plan r2 with rule A1 of slice 3a (r4.1) | YES | the boundary fixes (quick 261127-bnd) merged; owner item O9 answered |
| 3a rest: dist commit for leg Q3, live check AC3a.4 | YES | F1 plan r2 on main |
| 3 Brain names | WAITS | F1 on main; slice 3a done; 405 slice 10 merged; SP8 verdict (O8 answered: the prompt stays) |
| 4 `$schema` strip | WAITS | 405 foundation merged; the 402 `_meta` plan merged (its merge commit is the gate commit); task 0 spike green |
| 5 expired commands | WAITS | 405 foundation merged (O5 LOCKED) |
| 6 firing block | WAITS | 405 slice 12 merged (Shape F contract v2); slice 5 done |
| 7 caps and size test | WAITS | 405 foundation merged (O6 LOCKED); last slice of 401 |

Order (r4.1): the boundary fixes first, then the F1 plan r2 on top of them (it holds rule A1 of slice 3a), then slice 2 (one at a time). Order inside the waiting group: 3, 5, 6, 7 (each edits commands and regenerates mirrors and dist; one at a time); 4 is independent of them. Before Phase 404 starts: slices 3 and 5 are done, so recipes are written on clean names and on the reduced command set.

This differs from 401-405-PROGRAM.md note E6 in one point: R4 does not touch scripts/release.sh in this design, so it does not overlap 405 slice 9.

## 8. Risks

1. R4 breaks an operator tool that someone still uses (/mos:admin, the curation scripts). Control: O2 LOCKED (the tool moves and keeps working on a dev checkout); the typed refusal; AC2.3, AC2.8.
2. A sweep rewrites a Part 8 fixture. Control: slice 1 runs first; the codemod has a fixed folder scope; AC3.1.
3. A live `allowed-tools` list with a Brain name removes the permission prompt for a Brain read (Part 8 relevance; O8 forbids it). Three exposures. (a) Phase 401 itself: closed by rule A1, legs Q1 to Q6 and the gate of every later slice. (b) F1 alone: it makes 14 old-name read entries host-read in 8 more commands and 8 more mirrors (2 commands and 2 mirrors, with 2 read entries, are host-read today). The old name does not match the plugin's own tools, so the prompt stays on a normal install. On an install with a user-level or project-level server named `mindrian-brain`, those commands call that server with no prompt until slice 3a ships; the Part 8 guard inspects that route and treats it as untrusted (scripts/part8-egress-guard-hook.cjs:261-267). Control (r4.1): CLOSED. The F1 plan r2 deletes the 22 entries before it rewrites a comment line, keeps the 109 dead lists inert under `pending_tool_grants`, and adds the 2 checks to the acceptance point that the release runs before the tag (section 0.4). (c) A later phase (404 recipes, 405) writes a Brain name into `allowed-tools`: leg Q1 or Q2 fails. Residual: the claim that `allowed-tools` only pre-approves and does not restrict is CITED, not seen in a run; AC3a.4 proves it.
4. The bare-name prose form is resolved less well than a full name. GUESS, low. Control: AC3.5 and one more command; fallback: write the full CLI name in prose.
5. The `$schema` strip uses an SDK accessor that a later SDK version removes. Control: task 0 spike; the helper fails safe (no strip, a stderr line), and T1 fails the build.
6. The first dist regeneration is a large diff and may differ by machine. Control: its own commit; open check 4 of the RESEARCH is run in slice 2.
7. Count pins of Phase 400 move in slice 5 while 404 reads the same list. Control: slice 5 before 404; relative pins (rule 8).
8. The short firing block changes card behaviour. Control: AC6.5; the words come from the Shape F contract.
9. The description cap hurts skill discovery in the chat (C22). Control: 300 B (O6); AC7.3.
10. test-270 is re-based by 401, 402, 404, 405 and 400.5. Control: slice 4 is the only 401 re-base; it runs after the 402 `_meta` merge, in its own commit.
11. An operator tool enters the npm payload. Control: tools/ is not in `files`; tests/test-401-admin-tool-not-shipped.cjs P1 to P3.

## 9. Owner items and deferred items

### 9.1 Owner items

r4 items: all LOCKED (401-CONTEXT.md). r4.1 adds 1 OPEN item.

- O9 (OPEN, 2026-11-27): the state of the 109 tool lists that the frontmatter fix would make live. Question for the owner: "The frontmatter fix will make the tool lists of 55 more commands live. Keep those lists switched off in this cut, so that no permission prompt changes (recommended), or switch them on now, so that those commands stop asking before shell commands and file writes, as 57 commands already do today?" Options A, B and C with risk and cost: 401-F1-PERMISSION-AUDIT.md section 2.4. Recommended: A. The F1 plan r2 is written for A and does not start before the answer. A later slice per tool class turns pending entries on, each with an owner record and a change of data/tool-grants.json in the same commit; it is not a slice of this design yet.

- Card of 2026-11-27: O1 YES, O3 YES, O4 YES, O5 YES, O6 300 B, O7 YES.
- Card of 2026-11-27 night:
  - O2 LOCKED: the Brain admin key tool moves to `tools/brain-admin/` (brain-admin.cjs). Its keys stay in tools/brain-admin/.env, which git ignores. The npm package does not ship tools/, and tests/test-401-admin-tool-not-shipped.cjs proves it. The options "retire the key commands" and "keep it in scripts/ with an exclude line" are closed.
  - O8 NOT accepted as recommended: the permission prompt on the Brain read tools stays until a live test has shown that the host runs the Part 8 PreToolUse guard on a pre-approved call. Phase 401 applies it with slice 3a. The removal of the prompt is deferred item DF1.

### 9.2 Deferred items (not slices of Phase 401)

DF1: pre-approval of the 5 Brain read tools in the commands that call them.

- What it would do: add `mcp__plugin_mos_mindrian-brain__<tool>` entries (read tools only, never `brain_write`, never a server-level name or a wildcard) to the `allowed-tools` lists of the commands that call the Brain, so that a Brain read does not ask.
- Entry condition, all 3 parts:
  1. Slice 3 is done, and the live test AC3.5 passed on the terminal: part a and part b. The evidence (host version, date, transcript path, the hook lines of the debug log, the blocked call 2) is in the slice 3 SUMMARY.
  2. The owner gives a new answer on a new card after reading that evidence. The card of 2026-11-27 night is not that answer.
  3. A separate GSD plan carries the change, with tests. It is not a Phase 401 plan.
- What that later plan must do: fill the constant APPROVED_PREAPPROVAL of tests/test-401-no-brain-preapproval.cjs with the exact entries and the owner record, in the same commit as the frontmatter edit; keep legs Q2 (PB3), Q4 and Q6 as they are; keep N2 (no `brain_write`); run AC3.5 part b again on the release build. If SP8 gave another prefix for the Desktop Code tab, the plan repeats part b there before it writes that prefix.
- While the entry condition is not met: every slice of Phase 401 and every later phase keeps legs Q1 to Q6 green with an empty constant.
- A fail of AC3.5 part b closes DF1 until the host changes; the SUMMARY reports the fail to the owner.

## 10. Review state

Round 2 said that a third round is not necessary if the 3 fixes are literal (401-GOLDFISH-R2-implementation-readiness.md, NEXT). r3 makes them literal: delete list D-ABW and reword list W-CB (slice 2), rule 5 with 13 rows (slice 3), the Z3 mechanism and Z3-ENV (slice 7). If a reviewer reads r3, the points to attack are:

- Slice 2: does delete list D-ABW leave a caller of a deleted helper; does leg R4 cover every runner-less path.
- F1 plan r2 (r4.1): does a reader of the declared tool lists (401-F1-PERMISSION-AUDIT.md section 2.2) go vacuous after the key change; does the fixture generation fail safe when the split state is gone; is the acceptance point coverage-gate reached on every release path.
- Slice 3a: does pattern PB catch every form that the host reads as a pre-approval; does Q1 scan every folder that ships a command or a skill; is the claim "`allowed-tools` pre-approves and does not restrict" proven by AC3a.4.
- Slice 3: do rules 1 to 5 reach every site that N1 and N3 scan; is each new text of rule 5 true on the surface where it is read; is AC3.5 part b a valid proof for DF1.
- Slice 7: does the guard of Z3 fail on the install responder.
- Section 9: does any text of the design still depend on an open owner answer (r4 claims 0); is the entry condition of DF1 complete.
