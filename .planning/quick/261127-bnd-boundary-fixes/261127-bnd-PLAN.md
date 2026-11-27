---
phase: quick-261127-bnd
quick_id: 261127-bnd
plan: 01
type: execute
wave: 1
depends_on: []
canon_parts: [8, 9]
branch: "OWNER DECIDES. These fixes change code that ships today, so they are release-relevant and belong in the next cut. The plan can run on any branch that is cut from main. Owner ruling OR-33 (405-CONTEXT.md line 107): own branch cut from main, ships in Cut 1, the owner opens that session. The branch name is the owner's decision. The main session names the branch in the executor prompt."
files_modified:
  - tests/test-261127-bnd-rs-explain-local.cjs
  - scripts/rs-explain-command.cjs
  - lib/memory/test-rs-explain-command.cjs
  - commands/rs-explain.md
  - skills/rs-explain/SKILL.md
  - tests/test-261127-bnd-command-text.cjs
  - commands/compare-ventures.md
  - commands/find-connections.md
  - commands/find-analogies.md
  - commands/whitespace.md
  - commands/file-meeting.md
  - commands/update.md
  - skills/compare-ventures/SKILL.md
  - skills/find-connections/SKILL.md
  - skills/find-analogies/SKILL.md
  - skills/whitespace/SKILL.md
  - skills/file-meeting/SKILL.md
  - skills/update/SKILL.md
  - tests/test-261127-bnd-shell-text.cjs
  - references/personality/agent-operations.md
  - tests/test-261127-bnd-graph-query-readonly.cjs
  - lib/core/lazygraph-ops.cjs
  - lib/core/graph-ops.cjs
  - lib/mcp/tool-router.cjs
  - tests/test-261127-bnd-intel-no-gate.cjs
  - lib/core/intel-pipeline.cjs
  - tests/test-261127-bnd-admin-not-available.cjs
  - tests/run-all-261127-bnd.sh
autonomous: true
requirements: [QUICK-261127-bnd]

must_haves:
  truths:
    - "F1: /mos:rs-explain makes 0 network calls for a room question, with a bound room and with no bound room; a room question is answered from the room's own room.db"
    - "F2, F3: no command file and no skill file tells the model to send room content to a Brain tool; compare-ventures names only tools that exist"
    - "F7: a model-written UPDATE, DELETE, table removal or VACUUM INTO through room_graph graph-query changes no row and writes no file, and the answer says so"
    - "F8: runIntelPipeline with no gateFn fetches nothing and writes nothing"
    - "F10: orchestration admin returns one fixed line on every surface; the text of commands/admin.md does not leave through the MCP server"
    - "F12, F14: commands/whitespace.md and commands/file-meeting.md state what the code does"
    - "F16: commands/update.md and its skill mirror hold no personal name"
    - "F17: no instruction file puts the person's first input or a pasted document on a shell command line"
    - "No pinned fixture and no byte pin moves; exactly 1 existing assertion set moves (T3 of lib/memory/test-rs-explain-command.cjs)"
  artifacts:
    - path: "tests/test-261127-bnd-rs-explain-local.cjs"
      provides: "10 cases: the F1 deciding test (bound, unbound), the local answer, 3 static pins"
      contains: "261127-bnd rs-explain"
    - path: "tests/test-261127-bnd-command-text.cjs"
      provides: "10 cases: the Brain line rule over all command and skill files, tool names, 5 sentence pins"
      contains: "261127-bnd command-text"
    - path: "tests/test-261127-bnd-shell-text.cjs"
      provides: "7 cases: no person text in a quoted shell variable; 2 ratchet lists for the wider classes"
      contains: "261127-bnd shell-text"
    - path: "tests/test-261127-bnd-graph-query-readonly.cjs"
      provides: "13 cases: the F7 deciding test through the tool path, the read-only handle, writers not broken"
      contains: "261127-bnd graph-query"
    - path: "tests/test-261127-bnd-intel-no-gate.cjs"
      provides: "5 cases: no gate, no fetch, no write"
      contains: "261127-bnd intel-gate"
    - path: "tests/test-261127-bnd-admin-not-available.cjs"
      provides: "4 cases: the fixed admin line on 3 surfaces"
      contains: "261127-bnd admin"
    - path: "tests/run-all-261127-bnd.sh"
      provides: "one command that runs the 6 tests and the regression legs"
      contains: "261127-bnd"
  key_links:
    - from: "lib/mcp/tool-router.cjs (room_graph, case graph-query)"
      to: "lib/core/graph-ops.cjs queryGraph"
      via: "the typed result { success: false, reason } becomes a fixed line with the error flag"
      pattern: 'queryResult\.success === false'
    - from: "lib/core/graph-ops.cjs queryGraph"
      to: "lib/core/lazygraph-ops.cjs openGraph"
      via: "the option readOnly: true (no folder made, no schema run, no room.db made)"
      pattern: 'readOnly: true'
    - from: "lib/mcp/tool-router.cjs (orchestration handler)"
      to: "ADMIN_NOT_AVAILABLE_LINE"
      via: "a branch for the command admin before loadReference"
      pattern: 'ADMIN_NOT_AVAILABLE_LINE'
    - from: "commands/*.md"
      to: "skills/*/SKILL.md"
      via: "node scripts/build-skill-mirrors.cjs (write mode); never a hand edit"
      pattern: 'build-skill-mirrors'
---

<objective>
Fix 10 boundary defects in code and text that ship today. Each fix is a narrow edit. Each fix has a red test first.

Purpose: the command examination of Phase 405 found 16 boundary findings (Canon Part 8: no room content to a Brain or Theo server; Canon Part 9: a material write waits for an approval). The main session added finding F17 (pasted text on a shell command line). This quick plans the small, safe fixes only: F1, F2, F3, F7, F8, F10, F12, F14, F16, F17. The other findings need a design and have an owner slice (see the section "Not in this quick, with the owner slice").

Output:
1. 6 new test files and 1 aggregator under tests/.
2. Edits in 5 library or script files, 8 command or reference files, 7 generated skill mirrors, and 1 existing test.
3. 7 commits, each with explicit paths.

Branch: the owner decides the branch (frontmatter field `branch`, owner ruling OR-33). Do not start on `main`.

DDL note: this plan writes table-creation statements as CREATE-TABLE and table-removal statements as DROP-TABLE, with a hyphen. The schema guard scans every staged file. In test code, the keywords have a space.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
@$HOME/.claude/protocols/agent-interaction-protocol.md
</execution_context>

<context>
@CLAUDE.md
@scripts/rs-explain-command.cjs
@lib/memory/test-rs-explain-command.cjs
@lib/core/graph-ops.cjs
@lib/core/intel-pipeline.cjs
@scripts/build-skill-mirrors.cjs
@tests/test-kwl-meeting-mcp-honesty.cjs
@tests/run-all-261118-o1d.sh

This plan is self-contained. The examination files (EXAM-GOLDFISH-boundaries.md, 405-LARRY-EXAM.md, 405-CONTEXT.md) are tracked on work/405-desktop only. A branch cut from main does not hold them. The executor does not need them.

Run every command at the repository root. The folder .planning/ is ignored by git (`.planning/*`).

## Facts the planner checked on 2026-11-27 (PROVEN unless marked)

Where the facts were checked: the worktree of work/405-desktop at HEAD 76fa7a8cf. `git diff --stat main HEAD` over commands, skills, lib, scripts, tests, bin, hooks, references, pipelines, agents and data shows 5 changed files: lib/core/doctor/class-s-eureka-smoke.cjs, scripts/check-schema-aliases.cjs, scripts/check-substrate.cjs, tests/test-261127-spx-spike-scratch-exception.cjs and package.json. This plan edits none of them. So every file that this plan edits is byte-identical on main (88c8306e7) and on work/405-desktop.

The planner ran 6 probes in a scratch folder with a temp HOME, a temp room and a stubbed `fetch`. No repository file changed. No network call left the machine.

F1 rs-explain (scripts/rs-explain-command.cjs):
- Lines 122 to 136 are the remote Cypher leg. Line 125 calls `brainClient.query(bundle.cypher, bundle.cypher_params || {})`. lib/core/brain-client.cjs sends it as the tool `brain_query` with a direct `fetch` to the Brain origin (default: the remote Theo server). The comment at line 122 says "Aura local instance". That is false.
- `executeBundle` is exported, but it cannot run alone: `_lazyLoad` is private and only `main()` calls it. A direct call finds `brainClient` null and makes no call. The deciding test must drive `main()`.
- Deciding test, run by probe through `main()`. No bound room, question "Show me reverse salients in my solarlocker room": 2 `fetch` calls (`initialize`, then `tools/call` `brain_query` with `params.room_slug` = `solarlocker`). No bound room, question "Who are experts on perovskite cold storage?": 2 calls with `params.topic` = the topic words. Bound room whose folder name equals the slug (`CLAUDE_ACTIVE_ROOM` set): the slug question makes 0 calls (the room lexicon blocks the room name), and the topic question still makes 2 calls. Question "What frameworks chain into RS Discovery?": 0 calls in both modes.
- All 5 intents of lib/core/rs-nl-to-query.cjs have `brain_template: null`. So `bundle.brain_query` is null for every question, and the brain_ask leg (lines 138 to 201) never runs today. This plan does not edit that leg and does not edit the translator.
- The intent `experts_on_topic` has a Cypher template and no SQL template. After the fix it returns 0 rows here. The local expert search is `/mos:rs-experts` (scripts/rs-experts-command.cjs lines 8 to 9: it searches the room only).
- The SQL leg works: one seeded RSDiscovery node with `room_id` = `solarlocker` comes back through the view `rs_discoveries` with 0 `fetch` calls.
- lib/memory/test-rs-explain-command.cjs test T3 (lines 319 to 367) pins the removed leg: line 336 asserts `_cypher_degraded === 'aura_unreachable'`. This assertion set moves (see "Pins and baselines").
- commands/rs-explain.md states the removed leg at lines 65, 78, 90 and 143. The frontmatter comment at line 9 also holds the word Aura; do not edit frontmatter.

F2, F3 (command text):
- commands/compare-ventures.md lines 92 to 94: line 92 names `mcp__mindrian-brain__read_neo4j_cypher`; line 93 is `$search_text` = the venture description from the room; line 94 is `top_k`.
- The Brain shim registers exactly 6 tools: brain_ask, brain_query, brain_schema, brain_search, brain_stats, brain_write (scripts/mindrian-brain-mcp-client.cjs). `read_neo4j_cypher` does not exist. `brain_search` takes a strict object: `query`, `namespace`, `topK`. So `$search_text` and `top_k` are wrong keys too.
- commands/find-connections.md line 79 infers the concept from room state; line 86 sends "the user's concept or domain". commands/find-analogies.md line 184 sends "the abstract function description".
- references/brain/query-patterns.md lines 14 to 21 already hold the rule: a Brain call carries a framework name, a problem type or a few keywords, at most 12 words, with no names and no room terms.
- The text rule below, run over 113 command files and 125 skill files (238 files), checks 40 lines and hits exactly 6: the 3 lines above and their 3 skill mirrors.

Mirrors:
- The generator is scripts/build-skill-mirrors.cjs. No argument: write mode (it rewrites a stale mirror and leaves the others). `--check`: compare only. Baseline: `--check` prints OK for 112 mirrors. commands/ is the source. Never edit skills/<name>/SKILL.md by hand.
- The pre-commit hook runs these check gates when a command file or a skill file is staged: build-command-registry, build-connector-registry, build-orchestration-projection, build-skill-mirrors, check-shape-declaration, check-help-coverage, command-registration-check, check-reward-before-investment. All exit 0 at the baseline. They read frontmatter. This plan edits body lines only.
- Tests pin frontmatter bytes of command files (tests/test-3692-four-commands.cjs FC1, tests/test-363-command-contract.cjs P3). Frontmatter comments cite body line numbers. So: do not edit frontmatter, and replace one line with one line.

F7 graph-query:
- lib/mcp/tool-router.cjs line 1350 reads the model string and line 1373 passes it to `graphOps.queryGraph(roomDir, queryStr)`. lib/core/graph-ops.cjs lines 208 to 216 open the room.db read-write (line 209) and call `lazygraph.queryGraph`. lib/core/lazygraph-ops.cjs lines 1052 to 1064 run `conn.prepare(sql)` and `stmt.all()` and return `[]` on every error. `openGraph` (line 443) makes the folder, makes room.db, sets WAL and runs the schema.
- Deciding test, run by probe through the registered `room_graph` handler on a temp room with 2 Artifact nodes and 2 edges. An UPDATE changed 2 of 2 Artifact rows. A DELETE removed both. A DROP-TABLE statement on `edges` left 0 edges (the next open makes the table again, empty). `VACUUM INTO '<path>'` wrote a copy of room.db to the given path. A SELECT in a folder with no room.db made `.mindrian/room.db`. Every answer was `"success": true` with no error flag.
- node:sqlite on Node v22.23.1, by probe. A handle opened with `readOnly: true` refuses UPDATE, DELETE, INSERT, DROP-TABLE, CREATE-TABLE, `PRAGMA user_version = N` and `WITH x AS (SELECT 1) DELETE ...` with `errcode` 8. It runs only the first statement of a multi-statement text. It still runs `VACUUM INTO` and writes the copy. So the read-only handle alone is not enough: the first keyword must be checked too. A read-only open of a missing file throws `errcode` 14 and makes no file. A read-only handle reads while another handle holds a write transaction. After a read-only handle closes, `room.db-shm` and `room.db-wal` (0 bytes) stay in the folder until the next read-write handle closes; room.db bytes do not change.
- The Node 22 documentation lists the option `readOnly` ("If the database does not exist, opening it will fail"). ASSUMED: the option works on the floor v22.18.0. The test Q12 fails if the option is ignored.
- `StatementSync` has no property that tells a read statement from a write statement.
- Callers of graph-ops `queryGraph`: exactly 2 (lib/mcp/tool-router.cjs line 1373; scripts/mindrian-tools.cjs line 185, the CLI `graph query`). No command, agent, skill, reference, pipeline, hook or script uses `graph query` to write. `openGraph` has about 50 call sites; the new option is off by default.
- The substrate guard: lib/core/lazygraph-ops.cjs and tests/ are exempt. lib/core/graph-ops.cjs has a diff-only exemption for the rule `opengraph-bypass` (owner decision 2026-11-26), so a changed `openGraph(` line passes the `--diff` scan. The baseline count is 203 and line 209 is 1 of them. Do not add a second `openGraph(` line.

F8 intel-pipeline: lib/core/intel-pipeline.cjs line 318 is `const gateFn = typeof o.gateFn === 'function' ? o.gateFn : (() => ({ approved: true }));`. By probe, a call with stub seams and no gateFn runs all 7 stages: 3 research calls, 1 write, 1 JTBD write. No library, script or bin file calls `runIntelPipeline`; commands/intel-pipeline.md leaves the call to the model. Every existing test call without a gateFn uses `dryRun: true`, which returns before the first gate.

F10 admin: lib/mcp/tool-router.cjs line 537 lists `admin` in `ORCHESTRATION_COMMANDS`. No handler exists. The fallback at line 2180 returns commands/admin.md through `loadReference`. By probe the answer is 15,031 characters on the surfaces cli, desktop and cowork, and it holds `brain-admin.cjs`. `loadReference` is the only MCP code that reads a command file by name, and each tool limits the name by its enum; `admin` is in the orchestration enum only.

F12: scripts/query-semantic-scholar.cjs lines 91 to 125 build the searches from artifact titles and section names; line 218 uses the room folder name when no keyword exists; lines 514 to 524 refuse to send without the approval token. So the sentence at commands/whitespace.md line 527 ("No user-specific strings are ever sent to Semantic Scholar or Brain in this pipeline") is false for Semantic Scholar.

F14: commands/file-meeting.md line 681 writes each claim with `navigation.writeClaimNode` in Step 3 Pass 4, before the gate. Line 786 says "Nothing files until the navigator confirms." The claims are saved as `proposed`; that part is the Part 9 rule. Only the sentence is false.

F16: commands/update.md line 39 holds a personal name, a cohort label and a date. skills/update/SKILL.md line 37 is the mirror. No general real-name guard exists in the repository: the only name checks are 2 literal checks for one other name in tests/test-370-commands.cjs, a fixture-room guard (tests/test-355-fixture-rooms.cjs) and a fixture gate (scripts/check-abstraction-fixture-neutral.cjs). So there is no guard to add the file to.

F17 (added by the main session): references/personality/agent-operations.md line 63 tells the persona to classify the first input with a `node -e` command that takes the input as the argument `"$USER_INPUT"`. The first input can be a pasted document. Inside double quotes a shell runs `$(...)` and backticks. Line 69 names a "CLI shell-out" for the same pasted text. The MCP tool `detect_dual_path` and the MCP tool `extract_shallow` exist (lib/mcp/tools/dual-path.cjs; both are in the tool list fixtures) and are registered with no surface condition. ASSUMED: the tool is visible in a terminal session (the plugin registers the server `mindrian-os` there). The procedure already has a fallback with no tool: the question of the ambiguous path (line 80).
- No generator writes this file. The only copy of line 63 is tests/fixtures/3696-persona-h/larry-extended.md line 198, an immutable base snapshot of a test; it does not ship. Do not edit it.
- tests/test-359-prose-budget.cjs hashes the section `## Post-Gate Handoff` (lines 17 to 30) only. The Dual-Path Detection section (lines 58 to 82) is outside that hash.
- Recommendation R6 of 405-LARRY-EXAM.md placed this cut in Phase 401. The main session moved it to this quick. Phase 401 must not repeat it.

## Text rule for Brain lines (exact; used by tests/test-261127-bnd-command-text.cjs)

Scanned files: every `commands/*.md` and every `skills/<name>/SKILL.md`.

```
CALL        = /^\s*(?:\d+\.\s+)?(?:Call|Run)\s+`(?:mcp__mindrian-brain__)?brain_[a-z_]+`(.*)$/
BIND        = /^\s*-\s+`\$?[a-zA-Z_]+`\s*=\s*(.*)$/
BRAIN_TOKEN = /`(?:mcp__mindrian-brain__)?brain_[a-z_]+`/
ROOM        = /(venture description|description from (?:the )?room|from (?:the )?room(?! state)\b|the user's (?:concept|venture|idea)|room content|room text|artifact (?:text|content)|transcript|abstract function description)/i
```

- A CALL line is checked: the text after the tool token must not match ROOM.
- A BIND line is checked only inside a Brain block: the nearest previous line that is not a BIND line and not blank must hold a BRAIN_TOKEN. Then the value after `=` must not match ROOM.
- A checked line must not hold a ROOM phrase at all, also not in a negation. State a ban in words that are not in the list.

## Scan rule for shell lines (exact; used by tests/test-261127-bnd-shell-text.cjs)

Scanned folders, every `*.md` file, recursive: agents, commands, skills, references, pipelines, output-styles. Measured: 390 files, 882 shell lines.

```
RUNNER     = /(^|[\s`(!;|&])(node|bash|sh|python3?|npx|curl)\s/       a line that matches is a shell line
QVAR       = /"\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?"/g
TEXT_NAMES = USER_INPUT INPUT USER_TEXT TEXT PASTE PASTED CONTENT BODY MESSAGE PROMPT TRANSCRIPT DOCUMENT DOC QUERY QUESTION TOPIC ANSWER   (compare in upper case)
QPH        = /"(<[^>"]{1,40}>|\{[^}"$]{1,40}\}|\[[^\]"]{1,40}\])"/g
SAFE_PH    = <room dir> <room path> <run_id> <quick run_id> <deep run_id> <slug> <claim id>
ARGS       = /\$ARGUMENTS\b/
```

- Class P1 (strict, 0 allowed): on a shell line, a QVAR match whose name is in TEXT_NAMES. Measured: 1 hit, references/personality/agent-operations.md line 63.
- Class P2 (ratchet): on a shell line, a QPH match that is not in SAFE_PH. One entry is the pair (file, placeholder). Measured: 43 occurrences, 38 pairs: 18 pairs in 9 command files (admin, bono, dominant-designs, file-meeting, new-project, publish, room, rooms, rs-experts), their 18 mirror pairs, and 2 pairs in skills/conversation-mode/SKILL.md.
- Class P3 (ratchet): a shell line that matches ARGS. One entry is the file. Measured: 38 lines in 32 files (16 command files and their 16 mirrors).
- The other quoted shell variables on shell lines are paths or ids (12 names, 64 occurrences: ROOM_DIR, ROOMS_HOME, DRAFT, ARTIFACT_PATH, room_path, audio_path, meeting_id, STUB_PATH, SUMMARY_PATH, SCRATCHPAD_DATA, PWD, NEW_FILE_PATH). They are not in a class.

## New text (exact)

commands/compare-ventures.md, lines 92 to 94:
```
Call `mcp__mindrian-brain__brain_search` with framework names and the problem type only (nothing that the room holds crosses to the Brain):
- `query` = the framework names from step 2 and the problem type, in at most 12 words
- `topK` = 10
```

commands/find-connections.md, line 79 and line 86:
```
If no argument, do not take a concept from the room. The name of a framework in use is the only room-derived value that may go to the Brain; otherwise ask the question below.
- `$concept` = a generic domain handle only: one to three plain words that name a field or a framework (for example `healthcare`), never a venture name, a room name or room wording; when no generic handle exists, ask the person and send nothing
```

commands/find-analogies.md, line 184:
```
3. Run `brain_search_semantic` with a generic domain handle only as query text (the TRIZ parameter names, or one to three plain keywords that name a field); when no generic handle exists, ask the person and send nothing
```

commands/whitespace.md, line 527. Replace only the sentence "No user-specific strings are ever sent to Semantic Scholar or Brain in this pipeline. The query keywords are extracted from local artifact titles and framework names, sent to the public Semantic Scholar API over HTTPS, and the returned abstracts stay on disk in the room." with:
```
Nothing in this pipeline goes to the Brain. Semantic Scholar does receive words from this room: the searches are built from the titles and section names of the room's artifacts and from framework names, and when no keyword is found the room folder name is used. Nothing is sent until the navigator approves the exact search list (Step 0 of `external`). The searches go to the public Semantic Scholar API over HTTPS, and the returned abstracts stay on disk in the room.
```

commands/file-meeting.md, line 786. Replace only the bold sentence at the start of the line:
```
**4. No artifact files until the navigator confirms; the claims are already saved as proposed.**
```

commands/update.md, line 39 (the whole line):
```
This was confirmed by a field report on 2026-04-26 -- and matches multiple known Claude Code issues (#11357, #12457, #14815, #17832).
```

references/personality/agent-operations.md, lines 63, 64 and the first bullet at line 69 (keep the indentation):
```
   - **Every surface, the terminal included:** call the MCP tool `detect_dual_path` with the input as its `text` argument (registered in `lib/mcp/tools/dual-path.cjs`).
   - **Never put the person's input, or any pasted text, on a shell command line**, as an argument or inside quotes: a shell runs `$(...)` and backticks that pasted text holds. When the tool is not available, do not classify: ask the fallback question of the ambiguous path below.
     - Call the MCP `extract_shallow` tool (a pure parse that writes nothing; decision D-354-SYS05, `lib/mcp/tools/dual-path.cjs`), never a shell command with the pasted text; it returns an in-memory `{ user, venture, claims }` object (1 user + 1 venture + 1-3 claims) and nothing lands in room.db yet.
```

Fixed answer lines in code:
- ADMIN_NOT_AVAILABLE_LINE: `Not available here: this server does not run the admin command and does not return its text. Nothing ran and nothing changed.`
- graph-query, reasons `not_a_read_statement` and `read_only`: `graph-query reads only. Nothing was changed. Send one SELECT, WITH or EXPLAIN statement.`
- graph-query, reason `room_db_missing`: `This room has no graph database yet. Nothing was created.`
- rs-explain summary note for a bundle with a Cypher text, no SQL text and no Brain query: ` (not answered from this room: run /mos:rs-experts "<topic>" for a local expert search)`
- intel-pipeline stage disclosure when no gateFn is supplied: `no approval gate was supplied; nothing was fetched and nothing was written`

## What rs-explain answers after the change

- "Reverse salients in my <name> room" and the discovery history: from the SQL leg on the view `rs_discoveries` of the room's own room.db. The room is `MINDRIAN_ROOM` or the current folder.
- "Experts on <topic>": 0 rows, the fallback explanation, and the summary note that names `/mos:rs-experts`.
- The 2 methodology questions and an unknown question: the fallback text, as today (the translator emits no Brain query).
- The script makes 0 network calls for every question that the translator of today can build.

## Pins and baselines

Existing pins that move (exactly 1 assertion set):
- lib/memory/test-rs-explain-command.cjs test T3. Reason: it pins the removed leg. New values: the record name is `T3 a cypher-only bundle makes no remote call (Cypher leg removed, quick 261127-bnd)`; the explain mock asserts `query_results._cypher_degraded === undefined` and `query_results._cypher_error === undefined` and returns `Mapped 0 experts in this room. Run /mos:rs-experts for a local expert search.`; the brain mock `query` counts its calls and the test asserts the count is 0; the stdout assertion changes from `/Aura offline|Tier 0|rs-fetch/i` to `/rs-experts/`; the header comment for T3 (lines 30 to 33) states the new behaviour. The suite line stays `6/6 passed`. The assertions exit code 0, non-empty stdout and T6 stay as they are.

Pins that do NOT move (the plan forbids the edits that would move them):
- tests/fixtures/267/wire-snapshot-zod3.json, tests/fixtures/267/wire-snapshot-zod4.json, tests/fixtures/384-s7-tools-list-golden.json and the AFTER block of tests/test-270-tool-schema-budget.cjs (`toolCount: 76`, `totalDescBytes: 37764`, `totalSchemaBytes: 47835`, `totalBytes: 85599`, `approxTokens: 21400`). Reason: they hold the tool list (name, title, description, input schema), not answer text. F7 and F10 change answer text only. The enum `ORCHESTRATION_COMMANDS`, `ALL_TOOL_COMMANDS`, every tool description and every `describe` string stay byte-identical.
- If the owner later wants the word "admin" out of the orchestration description or the enum, the 3 fixtures and the AFTER block move. Slice PH of 405-MCP-PARITY-DESIGN.md already regenerates them for the same description (H6), so that change belongs there (`SPEED384_WRITE_GOLDEN=1 node tests/test-384-s7-mcp-start.cjs parity` writes the 384 golden).
- The substrate baseline count stays 203. `FROZEN_SHA.POST_GATE_HANDOFF` of tests/test-359-prose-budget.cjs stays.

New pins (added by the new tests): the 5 fixed answer lines above; `READ_STATEMENT_KEYWORDS` has exactly 3 entries; the P2 list has 38 pairs and the P3 list has 32 files (ratchet: an unknown entry fails; an entry that is gone prints a note).

Baselines, measured with the sandbox prefix of the verify commands. Tests that pass: lib/memory/test-rs-explain-command.cjs `6/6 passed`; tests/test-223-intel-pipeline.cjs `39 passed, 0 failed`; tests/test-265-intel-roster-fan.cjs `24 passed, 0 failed`; tests/test-quick-260910-dk1-intel-pipeline-lens-contract.cjs `34 passed, 0 failed`; tests/test-tool-router-grouped-reference.cjs `ALL PASS`; tests/test-205-surface-fence.cjs `20 checks passed`; tests/test-311-admin-visibility.cjs `GREEN`; tests/test-kwl-meeting-mcp-honesty.cjs `37 passed, 0 failed`; tests/test-rooms-open-actually-switches.cjs `10 passed, 0 failed`; tests/test-395-room-isolation.cjs `12 passed, 0 failed`; tests/test-400-3-room-db-opener.cjs `17 passed, 0 failed`; tests/test-sqlite-battle.cjs exit 0; lib/memory/index-artifact-transaction.test.cjs exit 0; lib/memory/lazygraph-rs-discoveries-view.test.cjs exit 0; tests/test-substrate-contract.cjs `10 passed, 0 failed`; tests/test-270-tool-schema-budget.cjs `5 passed, 0 failed`; tests/test-3692-four-commands.cjs `PASS: 13 FAIL: 0`; tests/test-265-file-meeting-gates.cjs `4 passed, 0 failed`; tests/test-386-semantic-scholar-approval.cjs exit 0; tests/test-363-baseline.cjs `PASSED=7 FAILED=0`; tests/test-update-restart-cue.cjs `29 passed, 0 failed`; tests/test-341-update-collapsed.cjs `PASS=8 FAIL=0`; tests/test-354-extract-shallow-contract.cjs `PASS (15 checks)`; tests/test-356-larry-contract.cjs `PASS (13 checks)`; tests/test-chain-executor-part8-leak.cjs `PASS`; tests/test-larry-handoff-seam.cjs `PASS (6/6)`; tests/test-115-persona-variants.sh `7/7 PASSED`.

Tests that are red BEFORE this quick. Do not repair them here. Their result must not change: lib/memory/test-rs-nl-to-query.cjs `14/16 passed (2 failed)`; tests/test-sqlite-ops.cjs `# pass 49`, `# fail 3`; tests/test-sqlite-concurrent.cjs `# pass 3`, `# fail 1`; tests/test-267-mcpv2-zod4-contract.cjs `RESULT: PASS=2 FAIL=2`; tests/test-363-command-contract.cjs `PASS: 5 FAIL: 3`; tests/test-359-prose-budget.cjs `16 passed, 2 failed`; tests/test-3696-voice-first-budget.cjs `PASS: 11 FAIL: 1`; tests/test-3696-operation-doctrine.cjs `PASS: 25 FAIL: 1`; tests/test-273-substrate-baseline-honest.cjs exit 1 (203 measured, 204 documented); `node scripts/build-harness-manifest.cjs --check` reports STALE; `node scripts/build-dist-bundles.cjs --check-stale` reports STALE (the bundle is from 2.0.0-beta.52).

## Design choices (planner discretion)

- F1: remove the leg, do not guard it. A room question has a local answer; the remote server holds methodology only.
- F1: a bundle with a Cypher text and no SQL text gets the kind `fallback` and a note, not the "0 differential pairs" text of a room discovery.
- F7: the read-only open is in `openGraph` as an option (the same DatabaseSync site; no new open site). The first-keyword rule is added because the probe proved that a read-only handle still runs `VACUUM INTO`. graph-ops runs the statement itself, so a refused write gives a typed result; `lazygraph.queryGraph` and its other callers do not change. A statement error that is not a read-only refusal keeps the result of today (`success: true`, 0 rows).
- F7: PRAGMA statements are refused. The tool help text gives the schema, so the model does not need them.
- F10: the fixed line is the answer on every surface, the CLI included, because lib/mcp has no identity check on any surface. The line gives no pointer to the hidden command.
- F16: the cohort label leaves with the name. A field report needs no cohort.
- F17: no CLI path stays. The MCP tool is the path on every surface; the fallback is a question, not a shell command.
- F17: the wider classes P2 and P3 get a ratchet, not a fix (see "Not in this quick").
- The frontmatter list `allowed-tools` of the command files still names `read_neo4j_cypher`. Phase 401 slice 3a owns that list. Do not edit it here.

## Limits (hard)

- No `--no-verify`. No `COMMIT_NO_VERIFY`. No merge, no rebase, no push, no `git stash`, no `git add -A`, no `git add .`, no `git commit -a`. Other sessions can write in the same worktree: stage explicit paths, and commit with the same explicit paths after `--`.
- Every test uses a temp HOME, a temp MINDRIAN_HOME, a temp MINDRIAN_ROOMS_HOME and a temp room, set before the first require of plugin code. No test writes to the live `~/.mindrian` or to a real room. No test opens a network socket: stub `globalThis.fetch`, and set `MINDRIAN_BRAIN_URL` to `http://127.0.0.1:9` before brain-client loads.
- Do not write the personal name of commands/update.md line 39 in a test, in a commit message, in the SUMMARY or in a report. The test matches a shape, not the name.
- Do not edit: any frontmatter; `ORCHESTRATION_COMMANDS`; `ALL_TOOL_COMMANDS`; a tool description; a zod schema; lib/core/rs-nl-to-query.cjs; lib/core/brain-client.cjs; lib/core/part8-egress-guard.cjs; agents/larry-extended.md; tests/fixtures/**; scripts/check-substrate.cjs; scripts/check-schema-aliases.cjs; dist/**; r-and-d/**; .planning/STATE.md; .planning/ROADMAP.md.
- Do not weaken an assertion of an existing test. The only existing test that changes is T3 (see "Pins and baselines").
- In lib/ and scripts/ files, do not add a line that the substrate guard counts: no second `openGraph(` line in a file, no `require('node:sqlite')`, no text `UPDATE nodes`, `DELETE FROM nodes`, `INSERT INTO edges` or the same for `edges` and `memory_event`.
- No em dash and no en dash in any file. No user name, no host name and no home path in a tracked file.
- End each commit message with the attribution lines that the system reminder of the executing session gives. Do not copy an attribution line or a model name from this plan.
- A failing check stops the task. Report it. Do not change an assertion to fit. A subagent does not address the owner; it returns `NEEDS_HUMAN: <one question>`.

## Test output contract (all 6 new tests)

Node built-in modules only. A passing case prints 2 spaces, `ok`, 3 spaces, the case id, 1 space, the case name. A failing case prints 2 spaces, `FAIL`, 1 space, the case id, 1 space, the case name. A thrown error in one case is counted and the next case still runs. The last summary line is exactly `261127-bnd <group>: <p> passed, <f> failed`. Failure messages come after the summary. Exit 1 when a case fails, else 0. Remove every temp folder at the end, also after a failure.

Red log: before a fix, run the new test and save its output to `.planning/quick/261127-bnd-boundary-fixes/red/<group>.txt` (make the folder; it is ignored by git). The verify command reads this file.

## Not in this quick, with the owner slice

- F4 futures: `runSignalResearch` fetches with no approval card. Needs an approval-token design. Owner slice: the futures repair of owner ruling OR-34 (a) (an entry point and an approval card for its web search).
- F5 rs-fetch: fetches and writes with no card. Needs an approval-token design. Owner ruling OR-34 (b) hides rs-fetch until it has a real entry point; the design goes with that work.
- F6 intelligence research in the chat: a web fetch with no card. Needs an approval-token design. Owner slice: slice PH of 405-MCP-PARITY-DESIGN.md, criterion H14 (in the chat the command answers the pointer to research_run and starts no web fetch).
- F9 the false completion step (`recordStep`): slice PH of 405-MCP-PARITY-DESIGN.md owns it (H1 to H4).
- F11 causal claim writer: route scripts/causal-to-graph.cjs through `writeClaimNode`. No owner slice is named yet.
- F13 wiki editor confirm: owner rulings OR-35 and OR-36 remove `/mos:wiki` from the command set; the confirm step goes with the working-set design.
- F15 scheduled-tasks: the examination did not confirm a defect. Nothing to plan.
- F17, wider classes P2 and P3: 40 source lines (20 lines with 18 placeholder pairs in 9 command files, 1 line in skills/conversation-mode/SKILL.md, 19 `$ARGUMENTS` lines in 16 command files; 81 occurrences with the mirrors) put person-typed text on a shell command line. None is fixed here. Reason: each line calls a script whose only text input is a command-line argument; the fix is a stdin or file input in about 20 scripts, each with a red test. That is more than one plan can hold. SPLIT RECOMMENDED: one slice with one rule (text goes by stdin or by a temp file path, never as an argument). First in that slice: commands/file-meeting.md lines 1204 to 1211 (a speaker name and a project context that come from a transcript) and skills/conversation-mode/SKILL.md line 162. The ratchet of this quick stops new lines until then.

## Observed during planning (not planned here)

- pipelines/analogy/03-search.md line 58 holds the same instruction as find-analogies line 184 (twin of F3).
- references/meeting/filing-protocol.md line 192 holds the same sentence as file-meeting line 786 (twin of F14). The MCP `meeting` tool returns this file.
- dist/: 2 bundles (273 tracked files), generated from 2.0.0-beta.52 by scripts/build-dist-bundles.cjs. They hold the old text of the 7 command files, and 2 copies of the personal name (dist/zed/.agents/skills/update/SKILL.md, dist/generic-claude-dir/.claude/skills/update/SKILL.md). dist/ is not in the npm package. A regeneration rewrites the whole bundle. The owner decides when.
- r-and-d/breakthrough-engines/engines/rs/rs-explain/scripts/rs-explain-command.cjs keeps the remote Cypher leg. r-and-d/ is not in the npm package.
- commands/grade.md line 74, commands/deep-grade.md line 74, commands/diagnose.md line 64 and commands/pipeline.md line 86 name `mcp__mindrian-brain__get_neo4j_schema`, a tool that does not exist.
- The orchestration description still says "handle admin" (see "Pins and baselines").
- rs-explain prints raw ROOM.md front matter inside the explanation; a question with no room name gives 0 rows (the slug comes from the words of the question, not from the room); the brain_ask leg cannot run.
- commands/graph.md line 122 tells the model to use the lazygraph functions from a shell; that path stays read-write.
- commands/new-project.md line 130 says the shallow parser "files 3-5 nodes"; the parser writes nothing (decision D-354-SYS05).
- agents/larry-extended.md line 172 names lib/core/dual-path-detector.cjs and no tool. The agent file has hash and budget pins; recommendation R6 of 405-LARRY-EXAM.md gives that line to Phase 401.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Check the branch, the tools and the baselines (no edit)</name>
  <files>(none)</files>
  <read_first>The sections "Facts the planner checked" and "Pins and baselines" of this plan</read_first>
  <action>
Make no edit in this task.

Step 1, branch. Run `git branch --show-current`. The main session names the branch in the executor prompt (owner ruling OR-33: a branch cut from main). If the output is `main`, stop. If the output differs from the named branch, stop. Record the branch name and `git rev-parse --short HEAD` for the SUMMARY.

Step 2, tools. Node must be v22.18.0 or later. `node -e "require('zod')"` must exit 0 (the router tests load zod and the MCP SDK from the root node_modules). If it fails, stop and report; do not install a package without the main session.

Step 3, baselines and anchors. Run the verify command of this task. It checks the substrate count 203, the mirror check, the 2 tests that this plan pins by count, the 8 red-before results, and 13 line anchors. If it does not print PREFLIGHT-OK, stop and report the first check that failed. Do not continue with a different baseline: the facts of this plan were measured on these values.

Step 4. Make the folder `.planning/quick/261127-bnd-boundary-fixes/red` (ignored by git).
  </action>
  <verify>
    <automated>SB=$(mktemp -d); mkdir -p "$SB/h/.mindrian" "$SB/rooms"; sbe() { env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$SB/h" USERPROFILE="$SB/h" MINDRIAN_HOME="$SB/h/.mindrian" MINDRIAN_ROOMS_HOME="$SB/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 "$@"; }; sb() { sbe node --no-warnings "$@"; }; pf() { sb "$1" 2>&1 | grep -E '^# (pass|fail) ' | tr '\n' ' '; }; at() { test "$(sed -n "$2p" "$1" | grep -cF -- "$3")" -eq 1 || { echo "ANCHOR MOVED: $1:$2"; return 1; }; }; test "$(git branch --show-current)" != main && node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=18)?0:1)" && node -e "require('zod')" && node scripts/check-substrate.cjs --baseline | grep -q '^Found 203 violation(s)' && node scripts/build-skill-mirrors.cjs --check >/dev/null && sb lib/memory/test-rs-explain-command.cjs | grep -q 'suite: 6/6 passed' && sb tests/test-270-tool-schema-budget.cjs 2>&1 | grep -q '5 passed, 0 failed' && sb lib/memory/test-rs-nl-to-query.cjs | grep -q 'suite: 14/16 passed (2 failed)' && test "$(pf tests/test-sqlite-ops.cjs)" = '# pass 49 # fail 3 ' && test "$(pf tests/test-sqlite-concurrent.cjs)" = '# pass 3 # fail 1 ' && sb tests/test-267-mcpv2-zod4-contract.cjs 2>&1 | grep -q '^RESULT: PASS=2 FAIL=2$' && sb tests/test-363-command-contract.cjs 2>&1 | grep -q '^PASS: 5 FAIL: 3$' && sb tests/test-359-prose-budget.cjs 2>&1 | grep -q '16 passed, 2 failed' && sb tests/test-3696-voice-first-budget.cjs 2>&1 | grep -q 'PASS: 11 FAIL: 1' && sb tests/test-3696-operation-doctrine.cjs 2>&1 | grep -q 'PASS: 25 FAIL: 1' && at lib/core/intel-pipeline.cjs 318 'approved: true' && at lib/core/graph-ops.cjs 209 'lazygraph.openGraph(roomDir);' && at lib/mcp/tool-router.cjs 537 "'admin'" && at lib/mcp/tool-router.cjs 1373 'graphOps.queryGraph(roomDir, queryStr)' && at lib/mcp/tool-router.cjs 2180 'loadReference(pluginRoot, command)' && at scripts/rs-explain-command.cjs 125 'brainClient.query(bundle.cypher' && at commands/compare-ventures.md 93 'search_text' && at commands/find-connections.md 86 'concept' && at commands/find-analogies.md 184 'brain_search_semantic' && at commands/whitespace.md 527 'No user-specific strings' && at commands/file-meeting.md 786 'Nothing files' && at commands/update.md 39 'confirmed in the field by' && at references/personality/agent-operations.md 63 'USER_INPUT' && mkdir -p .planning/quick/261127-bnd-boundary-fixes/red && echo PREFLIGHT-OK; rm -rf "$SB"</automated>
  </verify>
  <done>The branch is the named branch and is not main. Node is v22.18.0 or later and zod loads. The substrate count is 203, the mirror check passes, the 8 red-before results equal this plan, and the 13 anchors are at their lines. The command prints PREFLIGHT-OK. No file changed.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: F1 rs-explain: the deciding test, then remove the remote Cypher leg</name>
  <files>tests/test-261127-bnd-rs-explain-local.cjs, scripts/rs-explain-command.cjs, lib/memory/test-rs-explain-command.cjs, commands/rs-explain.md, skills/rs-explain/SKILL.md</files>
  <read_first>scripts/rs-explain-command.cjs (whole file), lib/memory/test-rs-explain-command.cjs (lines 160 to 195 and 317 to 367), commands/rs-explain.md (lines 63 to 145), tests/test-3692-theo-verdict.cjs (lines 43 to 56 and 267 to 270: the isolation and the room bind by `CLAUDE_ACTIVE_ROOM`), lib/memory/lazygraph-rs-discoveries-view.test.cjs (lines 43 to 62: how to seed an RSDiscovery node)</read_first>
  <behavior>
    Each case runs in a child process (the test file starts itself with `--case <id>`), so module state is clean. The child sets the isolation, stubs `globalThis.fetch` (it records the method, the tool name and the arguments, and answers `initialize` and `tools/call` with a 200 JSON response), makes a temp room folder named `solarlocker` (a synthetic word) with a ROOM.md and a room.db made by `lazygraph.openGraph` and `closeGraph`, sets `MINDRIAN_ROOM` to the room, drives `main()` in process (argv, a `process.exit` stub that throws a sentinel, captured stdout) and prints one JSON line.
    - D1 (deciding; red today): no bound room; "Show me reverse salients in my solarlocker room" with `--json`; 0 `fetch` calls. Today: 2 calls, and the second holds `room_slug` = `solarlocker`.
    - D2 (deciding; green today and after): bound room (`CLAUDE_ACTIVE_ROOM` = the room); the same question; 0 `fetch` calls.
    - D3 (red today): bound room; "Who are experts on perovskite cold storage?"; 0 `fetch` calls. Today: 2 calls with the topic.
    - D4 (red today): no bound room; the topic question; 0 `fetch` calls.
    - D5 (green today and after): no bound room; "What frameworks chain into RS Discovery?"; 0 `fetch` calls.
    - L1 (green today and after): bound room with 1 seeded RSDiscovery node (`room_id` = `solarlocker`, thesis `synthetic thesis`); the slug question with `--json`; `query_results.rows` holds exactly that thesis; `_sql_error` is undefined.
    - N1 (red today): no bound room; the topic question without `--json`; exit code 0; stdout holds `/mos:rs-experts`.
    - S1 (red today): the text of scripts/rs-explain-command.cjs holds none of `brainClient.query(`, `_cypher_degraded`, `_cypher_error`, `aura_unreachable`.
    - S2 (red today): `inferKindFromBundle({ cypher: 'x', sql: null, brain_query: null })` returns `fallback`. Today: `rs_discovery`.
    - S3 (red today): the body of commands/rs-explain.md (below the frontmatter) does not hold the word `Aura`.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-rs-explain-local.cjs with the Write tool. Follow the "Test output contract" and the "Limits" of this plan. The group name is `rs-explain`. Header comment: quick 261127-bnd, finding F1, Canon Part 8, and the fact that `executeBundle` cannot run alone. Set HOME, USERPROFILE, MINDRIAN_HOME, MINDRIAN_ROOMS_HOME and `MINDRIAN_BRAIN_URL` (`http://127.0.0.1:9`) in the child before the first require of plugin code; delete `CLAUDE_ACTIVE_ROOM`, `CLAUDE_CODE_SESSION_ID` and `MINDRIAN_ROOM` first. Implement the 10 cases of the behavior block. Run the test and save the output to `.planning/quick/261127-bnd-boundary-fixes/red/rs-explain.txt`. It must end with `261127-bnd rs-explain: 3 passed, 7 failed`; the red cases are D1, D3, D4, N1, S1, S2, S3. If the red set differs, stop and report.

Step 2, the script. Edit scripts/rs-explain-command.cjs with the Edit tool.
(a) Delete lines 122 to 136 (the comment and the whole `if` block that calls `brainClient.query`). Put a 3-line comment in its place: the remote Cypher leg was removed by quick 261127-bnd (Canon Part 8); the client was the remote methodology server, not a local instance; a room question is answered by the SQL leg above.
(b) `inferKindFromBundle`: return `rs_discovery` only when `bundle.sql` is set. A bundle with a Cypher text and no SQL text falls to `fallback`.
(c) `main()`: delete the constant `auraNote`. Add a constant that holds the fixed summary note of this plan when the bundle has a Cypher text, no SQL text and no `brain_query`, else an empty string. Append it to the `Query summary` line in the place of `auraNote`.
(d) Text: the header comment (lines 10 to 12) and the help line of `--tier` (line 80) must not name Aura or a Cypher run; `tier0` skips the Brain.
Do not edit the SQL leg (lines 104 to 120), the brain_ask leg, `parseArgs` or the exports.

Step 3, the moved assertion set. Edit test T3 of lib/memory/test-rs-explain-command.cjs to the exact new values of "Pins and baselines". Change nothing else in that file.

Step 4, the command text. Edit commands/rs-explain.md, body only, one line for one line: line 65 (the bundle is SQL for room.db and the allow-list Brain query; the Cypher text is not run), line 78 (`cypher` is not run; no remote graph is queried for a room question; an experts question gets 0 rows here, use `/mos:rs-experts`), line 90 (no "Aura rows"), line 143 ("Searched this room only"). Then run `node scripts/build-skill-mirrors.cjs` (write mode). `git status --short -- skills` must list exactly skills/rs-explain/SKILL.md.

Step 5, green. The new test must print `10 passed, 0 failed`. lib/memory/test-rs-explain-command.cjs must print `6/6 passed`.

Step 6, commit. `git add --` the 5 files by explicit path, then `git commit` with the same 5 paths after `--`. Subject: `fix(quick-261127-bnd): rs-explain answers a room question from the local SQL leg only (F1, Canon Part 8)`. Body: the remote Cypher leg is removed; what the command answers now (3 short lines); T3 moved with the reason. The pre-commit hook must run. If the hook refuses the commit, stop and report the hook output.
  </action>
  <verify>
    <automated>SB=$(mktemp -d); mkdir -p "$SB/h/.mindrian" "$SB/rooms"; sb() { env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$SB/h" USERPROFILE="$SB/h" MINDRIAN_HOME="$SB/h/.mindrian" MINDRIAN_ROOMS_HOME="$SB/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 node --no-warnings "$@"; }; Q=.planning/quick/261127-bnd-boundary-fixes; grep -q '^261127-bnd rs-explain: 3 passed, 7 failed$' "$Q/red/rs-explain.txt" && sb tests/test-261127-bnd-rs-explain-local.cjs | grep -q '^261127-bnd rs-explain: 10 passed, 0 failed$' && sb lib/memory/test-rs-explain-command.cjs | grep -q 'suite: 6/6 passed' && sb lib/memory/test-rs-nl-to-query.cjs | grep -q 'suite: 14/16 passed (2 failed)' && node scripts/build-skill-mirrors.cjs --check >/dev/null && node scripts/check-substrate.cjs --baseline | grep -q '^Found 203 violation(s)' && ! grep -q 'brainClient\.query(\|_cypher_degraded\|_cypher_error\|aura_unreachable' scripts/rs-explain-command.cjs && C=$(git log -1 --format=%H --grep='^fix(quick-261127-bnd): rs-explain') && test -n "$C" && test "$(git show --name-only --format= "$C" | sort | tr '\n' ' ')" = "commands/rs-explain.md lib/memory/test-rs-explain-command.cjs scripts/rs-explain-command.cjs skills/rs-explain/SKILL.md tests/test-261127-bnd-rs-explain-local.cjs " && test "$(git show "$C^:commands/rs-explain.md" | wc -l)" -eq "$(git show "$C:commands/rs-explain.md" | wc -l)" && diff <(git show "$C^:commands/rs-explain.md" | awk '/^---$/{n++} n<2') <(git show "$C:commands/rs-explain.md" | awk '/^---$/{n++} n<2') >/dev/null && echo TASK2-OK; rm -rf "$SB"</automated>
  </verify>
  <done>The red log shows `3 passed, 7 failed`. After the fix the new test prints `10 passed, 0 failed` and the 89.5-05 suite prints `6/6 passed`. The script holds no remote Cypher call. The mirror check passes. The substrate count is 203. The frontmatter and the line count of commands/rs-explain.md did not change. One commit holds exactly the 5 files. The command prints TASK2-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 3: F2, F3, F12, F14, F16: one text test, then 6 command files and their mirrors</name>
  <files>tests/test-261127-bnd-command-text.cjs, commands/compare-ventures.md, commands/find-connections.md, commands/find-analogies.md, commands/whitespace.md, commands/file-meeting.md, commands/update.md, skills/compare-ventures/SKILL.md, skills/find-connections/SKILL.md, skills/find-analogies/SKILL.md, skills/whitespace/SKILL.md, skills/file-meeting/SKILL.md, skills/update/SKILL.md</files>
  <read_first>The sections "Text rule for Brain lines" and "New text (exact)" of this plan; commands/compare-ventures.md (lines 80 to 96); commands/find-connections.md (lines 75 to 95); commands/find-analogies.md (lines 163 to 186); lib/core/mindrian-brain-shim.test.cjs (lines 70 to 90: how to read the 6 tool names from the shim source)</read_first>
  <behavior>
    - B1 (red today, 6 hits): the text rule over every `commands/*.md` and every `skills/<name>/SKILL.md` gives 0 hits. A hit prints as file:line.
    - B2 (green today and after): the scan is not blind and the rule works: at least 50 files and at least 10 checked lines; in a temp text the 3 old lines give 3 hits, the new lines of this plan give 0 hits, and a BIND line outside a Brain block is not checked.
    - B3 (red today): in the bodies (below the frontmatter) of the 3 command files compare-ventures, find-connections, find-analogies and of their 3 mirrors, every token `mcp__mindrian-brain__<name>` names a tool that scripts/mindrian-brain-mcp-client.cjs registers (read the names from the source at run time; expect exactly 6).
    - B4 (red today): commands/compare-ventures.md has a BIND line for `query` that holds `framework names` and `problem type`, and the line `- topK = 10` in its backticked form; the body holds no `$search_text`, no `top_k`, no `read_neo4j_cypher`.
    - B5 (red today): commands/find-connections.md holds no line that matches `infer from room state` (case-insensitive); its `$concept` line holds `generic domain handle`; the body holds `ask the person`.
    - B6 (red today): in commands/find-analogies.md the line that starts the step with `brain_search_semantic` holds `generic domain handle` and `ask the person`.
    - W1 (red today): commands/whitespace.md holds no `No user-specific strings are ever sent`; it holds `Semantic Scholar does receive words from this room`, `room folder name` and `approves`.
    - M1 (red today): commands/file-meeting.md has no line that starts with the old bold sentence of line 786; one line starts with the new bold sentence of this plan.
    - U1 (red today): commands/update.md and skills/update/SKILL.md have no line that matches the shape `confirmed in the field by` followed by 2 capitalised words; each holds `This was confirmed by a field report on 2026-04-26`. The test holds no personal name.
    - K1 (green today and after): the 6 mirrors exist and `node scripts/build-skill-mirrors.cjs --check` exits 0.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-command-text.cjs. The group name is `command-text`. Header comment: quick 261127-bnd; findings F2, F3, F12, F14, F16; the exact text rule; the scanned files; this rule: a case for a file that leaves the command set is removed in the commit that removes the file. The test reads files only; it needs no temp home, and it writes its B2 text to a temp folder that it removes. Implement the 10 cases. Run it and save the output to the red log `command-text.txt`. It must end with `261127-bnd command-text: 2 passed, 8 failed`; the red cases are B1, B3, B4, B5, B6, W1, M1, U1. If the red set differs, stop and report.

Step 2, the 6 command files. Use the Edit tool. Put in the exact text of "New text (exact)". Change only the named lines or sentences. Do not edit frontmatter. Keep the line count of each file (one line for one line).
- commands/compare-ventures.md lines 92, 93, 94 (F2).
- commands/find-connections.md line 79 and line 86 (F3). Line 81 (the question) and line 85 stay.
- commands/find-analogies.md line 184 (F3).
- commands/whitespace.md line 527: the 2 named sentences only (F12). The first 2 sentences of the line stay.
- commands/file-meeting.md line 786: the bold sentence only (F14). The rest of the line stays.
- commands/update.md line 39: the whole line (F16).

Step 3, the mirrors. Run `node scripts/build-skill-mirrors.cjs` (write mode). `git status --short -- skills` must list exactly the 6 mirrors of this task. Do not edit a mirror by hand. Do not run scripts/build-dist-bundles.cjs.

Step 4, green. The new test must print `10 passed, 0 failed`.

Step 5, commit. `git add --` the 13 files by explicit path, then `git commit` with the same 13 paths after `--`. Subject: `fix(quick-261127-bnd): Brain instructions carry generic handles only; three sentences made true (F2 F3 F12 F14 F16)`. Body: 5 short lines, one for each finding. For F16 write "a personal name is replaced by the words a field report"; do not write the name. The pre-commit hook must run. If it refuses the commit, stop and report.
  </action>
  <verify>
    <automated>SB=$(mktemp -d); mkdir -p "$SB/h/.mindrian" "$SB/rooms"; sb() { env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$SB/h" USERPROFILE="$SB/h" MINDRIAN_HOME="$SB/h/.mindrian" MINDRIAN_ROOMS_HOME="$SB/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 node --no-warnings "$@"; }; Q=.planning/quick/261127-bnd-boundary-fixes; grep -q '^261127-bnd command-text: 2 passed, 8 failed$' "$Q/red/command-text.txt" && sb tests/test-261127-bnd-command-text.cjs | grep -q '^261127-bnd command-text: 10 passed, 0 failed$' && node scripts/build-skill-mirrors.cjs --check >/dev/null && node scripts/build-command-registry.cjs --check >/dev/null && node scripts/build-connector-registry.cjs --check >/dev/null 2>&1 && node scripts/build-orchestration-projection.cjs --check >/dev/null && sb tests/test-3692-four-commands.cjs 2>&1 | grep -q 'PASS: 13 FAIL: 0' && sb tests/test-265-file-meeting-gates.cjs 2>&1 | grep -q '4 passed, 0 failed' && sb tests/test-kwl-meeting-mcp-honesty.cjs 2>&1 | grep -q '37 passed, 0 failed' && sb tests/test-386-semantic-scholar-approval.cjs >/dev/null 2>&1 && sb tests/test-363-baseline.cjs 2>&1 | grep -q 'PASSED=7 FAILED=0' && sb tests/test-363-command-contract.cjs 2>&1 | grep -q '^PASS: 5 FAIL: 3$' && sb tests/test-update-restart-cue.cjs 2>&1 | grep -q '29 passed, 0 failed' && sb tests/test-341-update-collapsed.cjs 2>&1 | grep -q 'PASS=8 FAIL=0' && C=$(git log -1 --format=%H --grep='^fix(quick-261127-bnd): Brain instructions') && test -n "$C" && test "$(git show --name-only --format= "$C" | wc -l)" -eq 13 && ! git log -1 --format=%B "$C" | grep -q 'in the field by' && for n in compare-ventures find-connections find-analogies whitespace file-meeting update; do f=commands/$n.md; git show --name-only --format= "$C" | grep -qxF "$f" && git show --name-only --format= "$C" | grep -qxF "skills/$n/SKILL.md" && test "$(git show "$C^:$f" | wc -l)" -eq "$(git show "$C:$f" | wc -l)" && diff <(git show "$C^:$f" | awk '/^---$/{n++} n<2') <(git show "$C:$f" | awk '/^---$/{n++} n<2') >/dev/null || echo "BAD: $n"; done | (! grep .) && echo TASK3-OK; rm -rf "$SB"</automated>
  </verify>
  <done>The red log shows `2 passed, 8 failed`. After the fix the new test prints `10 passed, 0 failed`. The 4 generator checks pass. The 8 regression tests equal their baselines (tests/test-363-command-contract.cjs keeps `PASS: 5 FAIL: 3`). One commit holds exactly the 6 command files, the 6 mirrors and the test. In each command file the frontmatter and the line count did not change. The commit message holds no name. The command prints TASK3-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 4: F17: the first input never goes on a shell command line</name>
  <files>tests/test-261127-bnd-shell-text.cjs, references/personality/agent-operations.md</files>
  <read_first>The sections "Scan rule for shell lines" and "New text (exact)" of this plan; references/personality/agent-operations.md (lines 58 to 82); lib/mcp/tools/dual-path.cjs (lines 41 to 73); tests/test-354-extract-shallow-contract.cjs (lines 213 to 231: the phrases that this reference must keep)</read_first>
  <behavior>
    - X1 (red today, 1 hit): class P1 over the 6 scanned folders gives 0 hits.
    - X2 (red today): in references/personality/agent-operations.md, the section from the heading `### Dual-Path Detection` to the next heading holds none of `node -e`, `shell out`, `shell-out`, `process.argv`; it holds `detect_dual_path`, `extract_shallow` and `Never put the person's input`.
    - X3 (green today and after): the file still holds `lib/core/dual-path-detector.cjs`, `claim_write`, `extract_shallow` and `writes nothing` (other tests pin them).
    - X4 (green today and after; ratchet): every class P2 pair of today is in the pinned list of the test (38 pairs). An unknown pair fails and prints file, line and placeholder. A pinned pair that is gone prints a note and does not fail.
    - X5 (green today and after; ratchet): every file with a class P3 line is in the pinned list of the test (32 files). An unknown file fails. A pinned file that is gone prints a note.
    - X6 (green today and after): the scanner works: in a temp text the old line 63 gives 1 P1 hit, the 3 new lines give 0 hits and are not shell lines, and a line `node x.cjs "<new text>"` gives 1 P2 pair.
    - X7 (green today and after): the scan is not blind: at least 100 files and at least 50 shell lines.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-shell-text.cjs. The group name is `shell-text`. Use the exact scan rule of this plan. Header comment: quick 261127-bnd, finding F17; the reason (inside double quotes a shell runs `$(...)` and backticks, so pasted text can run a command); the scanned folders; the 3 classes; the ratchet rule; this sentence: classes P2 and P3 wait for the slice that gives each script a stdin or file input, and an entry leaves the list in the commit that fixes its line. Build the 2 pinned lists from the scan itself: run the scanner once, check that it finds exactly 38 pairs and 32 files, and write both lists into the test as sorted literals. If a count differs, stop and report. The test reads files only; its X6 text goes to a temp folder that it removes. Run the test and save the output to the red log `shell-text.txt`. It must end with `261127-bnd shell-text: 5 passed, 2 failed`; the red cases are X1 and X2.

Step 2, the reference. Edit references/personality/agent-operations.md with the Edit tool. Replace line 63, line 64 and the first bullet at line 69 with the exact text of "New text (exact)". Line 62 stays (it names lib/core/dual-path-detector.cjs, which tests/test-115-persona-variants.sh needs). The file keeps 89 lines. Do not edit another line. Do not edit agents/larry-extended.md. Do not edit tests/fixtures/3696-persona-h/larry-extended.md.

Step 3, green. The new test must print `7 passed, 0 failed`. If tests/test-chain-executor-part8-leak.cjs turns red, change the wording of the new lines, not the rule and not the test; then report the final wording in the SUMMARY.

Step 4, commit. `git add --` the 2 files, then `git commit` with the same 2 paths after `--`. Subject: `fix(quick-261127-bnd): the first input is classified by the MCP tool, never on a shell command line (F17)`. Body: the reason in 1 line; the ratchet for the 2 wider classes with the counts 38 pairs and 32 files; no CLI path stays. The pre-commit hook must run.
  </action>
  <verify>
    <automated>SB=$(mktemp -d); mkdir -p "$SB/h/.mindrian" "$SB/rooms"; sbe() { env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$SB/h" USERPROFILE="$SB/h" MINDRIAN_HOME="$SB/h/.mindrian" MINDRIAN_ROOMS_HOME="$SB/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 "$@"; }; sb() { sbe node --no-warnings "$@"; }; Q=.planning/quick/261127-bnd-boundary-fixes; grep -q '^261127-bnd shell-text: 5 passed, 2 failed$' "$Q/red/shell-text.txt" && sb tests/test-261127-bnd-shell-text.cjs | grep -q '^261127-bnd shell-text: 7 passed, 0 failed$' && test "$(wc -l < references/personality/agent-operations.md)" -eq 89 && ! grep -q 'USER_INPUT\|process\.argv' references/personality/agent-operations.md && sb tests/test-354-extract-shallow-contract.cjs 2>&1 | grep -q 'PASS (15 checks)' && sb tests/test-356-larry-contract.cjs 2>&1 | grep -q 'PASS (13 checks)' && sb tests/test-chain-executor-part8-leak.cjs 2>&1 | grep -q 'PASS' && sb tests/test-larry-handoff-seam.cjs 2>&1 | grep -q 'PASS (6/6)' && sbe bash tests/test-115-persona-variants.sh 2>&1 | grep -q '7/7 PASSED' && sb tests/test-359-prose-budget.cjs 2>&1 | grep -q '16 passed, 2 failed' && sb tests/test-3696-voice-first-budget.cjs 2>&1 | grep -q 'PASS: 11 FAIL: 1' && sb tests/test-3696-operation-doctrine.cjs 2>&1 | grep -q 'PASS: 25 FAIL: 1' && C=$(git log -1 --format=%H --grep='^fix(quick-261127-bnd): the first input') && test -n "$C" && test "$(git show --name-only --format= "$C" | sort | tr '\n' ' ')" = "references/personality/agent-operations.md tests/test-261127-bnd-shell-text.cjs " && echo TASK4-OK; rm -rf "$SB"</automated>
  </verify>
  <done>The red log shows `5 passed, 2 failed`. After the fix the new test prints `7 passed, 0 failed`. The reference has 89 lines and holds no `USER_INPUT` and no `process.argv`. The 5 passing regression tests keep their results and the 3 red-before tests keep their counts. One commit holds exactly the 2 files. The command prints TASK4-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 5: F7 graph-query: the deciding test, then a read-only query path</name>
  <files>tests/test-261127-bnd-graph-query-readonly.cjs, lib/core/lazygraph-ops.cjs, lib/core/graph-ops.cjs, lib/mcp/tool-router.cjs</files>
  <read_first>lib/core/lazygraph-ops.cjs (lines 417 to 511 and 1044 to 1064), lib/core/graph-ops.cjs (lines 200 to 216 and line 373), lib/mcp/tool-router.cjs (lines 1348 to 1375), lib/core/room-root.cjs (lines 104 to 118, `roomDbPresent`), tests/test-kwl-meeting-mcp-honesty.cjs (lines 76 to 99: the stub server that captures `registerTool`), scripts/mindrian-tools.cjs (lines 182 to 188)</read_first>
  <behavior>
    Setup for each case: the isolation; a new temp room with a section folder and 2 markdown artifacts; `graphOps.rebuildGraph(room)` (it gives 2 Artifact nodes, 1 Section node and 2 edges). The tool path is the `room_graph` handler that `registerRouterTools(stubServer, room, repoRoot, { full: '' }, 'cli')` registers, called with `{ command: 'graph-query', query: <text> }` and `{}`. The snapshot reads nodes and the edge count through its own `lazygraph.openGraph` handle, not through the function under test.
    - Q1 (deciding; red today): an UPDATE of the `properties` of every Artifact node through the tool path; the node rows equal the rows before. Today: 2 rows changed.
    - Q2 (deciding; red today): a DELETE of every Artifact node through the tool path; the rows equal the rows before.
    - Q3 (red today): a DROP-TABLE statement on `edges` through the tool path; the edge count equals the count before (2). Today: 0.
    - Q4 (red today): `VACUUM INTO '<temp path>'` through the tool path; no file exists at the path.
    - Q5 (red today): `WITH x AS (SELECT 1) DELETE FROM nodes` through the tool path; the rows equal the rows before; the answer is the fixed read-only line with the error flag.
    - Q6 (red today): the answer of Q1 has `isError === true`, equals the fixed read-only line, and does not hold `"success": true`.
    - Q7 (green today and after): a SELECT of the Artifact nodes through the tool path returns 2 rows and `"success": true`.
    - Q8 (green today and after): a `WITH ... SELECT` statement, a SELECT after a `--` line comment and a SELECT after a block comment each return the count 2.
    - Q9 (red today): a folder with no room.db; a SELECT through the tool path; the answer is the fixed missing-database line with the error flag; `.mindrian/room.db` does not exist afterwards.
    - Q10 (red today): `graphOps.queryGraph(room, <the UPDATE>)` returns exactly `{ success: false, reason: 'not_a_read_statement', rows: [], count: 0 }`; the rows did not change; `graphOps.READ_STATEMENT_KEYWORDS` deep-equals `['SELECT', 'WITH', 'EXPLAIN']`.
    - Q11 (green today and after; writers not broken): after 2 reads through the tool path, `graphOps.indexArtifact(room, <a third artifact>)` succeeds and the Artifact count is 3; `lazygraph.openGraph(room)` with no option gives a handle that can write a row.
    - Q12 (red today): a handle from `lazygraph.openGraph(room, { readOnly: true })` throws on a write with `errcode & 255 === 8`; the same call on a folder with no room.db rejects with `code === 'ROOM_DB_MISSING'` and makes no `.mindrian` folder.
    - Q13 (green today and after): after a read through the tool path the file list of the room folder equals the list before, except that `.mindrian/room.db-shm` and `.mindrian/room.db-wal` may exist.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-graph-query-readonly.cjs. The group name is `graph-query`. Header comment: quick 261127-bnd, finding F7, Canon Part 9, and the probe fact that a read-only handle still runs VACUUM INTO. Apply the isolation before the first require of plugin code. Stub `globalThis.fetch` so that a call throws and is counted; assert 0 calls at the end of the run. Implement the 13 cases. Run it and save the output to the red log `graph-query.txt`. It must end with `261127-bnd graph-query: 4 passed, 9 failed`; the red cases are Q1, Q2, Q3, Q4, Q5, Q6, Q9, Q10, Q12. If the red set differs, stop and report.

Step 2, callers. Run a search for `queryGraph` over lib, scripts, bin, hooks, commands, agents, references and pipelines. The callers of the graph-ops function (2 arguments, a room folder first) must be exactly lib/mcp/tool-router.cjs and scripts/mindrian-tools.cjs. If another caller exists, stop and report.

Step 3, lib/core/lazygraph-ops.cjs `openGraph`. Add the option `opts.readOnly`. When it is `true`: (a) if `roomDbPresent(resolved)` is false, throw the same `ROOM_DB_MISSING` error as the `mustExist` branch, before any folder is made; (b) open `new DatabaseSync(dbPath, { readOnly: true, timeout: busyMs })`; an open error with `errcode & 255 === 14` becomes `ROOM_DB_MISSING`; (c) do not call `fs.mkdirSync`, do not set the journal mode and do not call `initSchema`; (d) return `{ db, conn: db }`. Put the branch after `busyMs` is computed and before the `fs.mkdirSync` call. Add the option to the doc comment with these facts: a read-only handle makes nothing; it leaves the 2 sidecar files until the next read-write close; it does not stop `VACUUM INTO`, so the caller checks the first keyword. When the option is absent, the function must behave exactly as before.

Step 4, lib/core/graph-ops.cjs `queryGraph(roomDir, sql)`. (a) Add a frozen constant `READ_STATEMENT_KEYWORDS` with exactly `SELECT`, `WITH`, `EXPLAIN`, and a small pure helper that skips leading white space, `--` line comments and `/* */` block comments and returns the first word in upper case. (b) When the first word is not in the list, return `{ success: false, reason: 'not_a_read_statement', rows: [], count: 0 }` and open nothing. (c) Change the existing line 209 so that it calls `lazygraph.openGraph(roomDir, { readOnly: true })`; keep exactly 1 `openGraph(` line in this function. On `ROOM_DB_MISSING` return `{ success: false, reason: 'room_db_missing', rows: [], count: 0 }`. (d) Run `conn.prepare(sql).all()` in the function itself. An error with `errcode & 255 === 8` returns `{ success: false, reason: 'read_only', rows: [], count: 0 }`. Any other statement error gives 0 rows with `success: true`, as before; say so in a comment. (e) Close the handle in `finally`. (f) Export `READ_STATEMENT_KEYWORDS`. Do not edit another function of this file. Do not edit `lazygraph.queryGraph`.

Step 5, lib/mcp/tool-router.cjs, the case `graph-query`. After the call at line 1373: when `queryResult.success === false`, return `textResponse(<fixed line>, true)` with the fixed line of this plan for the reason (`room_db_missing` has its own line; the 2 other reasons share the read-only line). Do not add a Suggested Next to a refusal. Do not edit the tool description, the `describe` strings, the enum or the help text for a missing query.

Step 6, green and regression. The new test must print `13 passed, 0 failed`. The substrate count must be 203.

Step 7, commit. `git add --` the 4 files, then `git commit` with the same 4 paths after `--`. Subject: `fix(quick-261127-bnd): graph-query opens room.db read-only and runs a read statement only (F7, Canon Part 9)`. Body: the 3 refusal reasons; a graph-query no longer makes room.db; scripts/mindrian-tools.cjs `graph query` gets the same result object. The pre-commit hook must run.
  </action>
  <verify>
    <automated>SB=$(mktemp -d); mkdir -p "$SB/h/.mindrian" "$SB/rooms"; sb() { env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$SB/h" USERPROFILE="$SB/h" MINDRIAN_HOME="$SB/h/.mindrian" MINDRIAN_ROOMS_HOME="$SB/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 node --no-warnings "$@"; }; pf() { sb "$1" 2>&1 | grep -E '^# (pass|fail) ' | tr '\n' ' '; }; Q=.planning/quick/261127-bnd-boundary-fixes; grep -q '^261127-bnd graph-query: 4 passed, 9 failed$' "$Q/red/graph-query.txt" && sb tests/test-261127-bnd-graph-query-readonly.cjs | grep -q '^261127-bnd graph-query: 13 passed, 0 failed$' && sb tests/test-400-3-room-db-opener.cjs 2>&1 | grep -q '17 passed, 0 failed' && sb tests/test-sqlite-battle.cjs >/dev/null 2>&1 && test "$(pf tests/test-sqlite-ops.cjs)" = '# pass 49 # fail 3 ' && test "$(pf tests/test-sqlite-concurrent.cjs)" = '# pass 3 # fail 1 ' && sb lib/memory/index-artifact-transaction.test.cjs >/dev/null 2>&1 && sb lib/memory/lazygraph-rs-discoveries-view.test.cjs >/dev/null 2>&1 && sb tests/test-substrate-contract.cjs 2>&1 | grep -q '10 passed, 0 failed' && sb tests/test-395-room-isolation.cjs 2>&1 | grep -q '12 passed, 0 failed' && sb tests/test-kwl-meeting-mcp-honesty.cjs 2>&1 | grep -q '37 passed, 0 failed' && sb tests/test-270-tool-schema-budget.cjs 2>&1 | grep -q '5 passed, 0 failed' && node scripts/check-substrate.cjs --baseline | grep -q '^Found 203 violation(s)' && C=$(git log -1 --format=%H --grep='^fix(quick-261127-bnd): graph-query') && test -n "$C" && test "$(git show --name-only --format= "$C" | sort | tr '\n' ' ')" = "lib/core/graph-ops.cjs lib/core/lazygraph-ops.cjs lib/mcp/tool-router.cjs tests/test-261127-bnd-graph-query-readonly.cjs " && git diff --quiet "$C^" "$C" -- tests/fixtures tests/test-270-tool-schema-budget.cjs && test "$(git show "$C:lib/core/graph-ops.cjs" | grep -c 'openGraph(')" -eq "$(git show "$C^:lib/core/graph-ops.cjs" | grep -c 'openGraph(')" && echo TASK5-OK; rm -rf "$SB"</automated>
  </verify>
  <done>The red log shows `4 passed, 9 failed`. After the fix the new test prints `13 passed, 0 failed`: a write statement through the tool path changes no row, VACUUM INTO writes no file, a query in a folder with no room.db makes nothing, and the default open path still writes. The 9 regression tests equal their baselines. The substrate count is 203 and graph-ops has the same number of `openGraph(` lines. No fixture and no byte pin changed. One commit holds exactly the 4 files. The command prints TASK5-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 6: F8 intel-pipeline default gate and F10 orchestration admin</name>
  <files>tests/test-261127-bnd-intel-no-gate.cjs, lib/core/intel-pipeline.cjs, tests/test-261127-bnd-admin-not-available.cjs, lib/mcp/tool-router.cjs</files>
  <read_first>lib/core/intel-pipeline.cjs (lines 286 to 334 and 384 to 389), tests/test-223-intel-pipeline.cjs (lines 52 to 62: the stub seams), lib/mcp/tool-router.cjs (lines 644 to 662 and 2178 to 2182), tests/test-kwl-meeting-mcp-honesty.cjs (lines 76 to 99)</read_first>
  <behavior>
    Intel group (`intel-gate`). Every call uses a temp room, stub seams that count their calls (jtbdFns with getCurrent and setCurrent, planFn, researchFn, computeFn, writeFn, bankRollupFn) and a `fetch` stub that counts.
    - G1 (red today): no gateFn; the result has `halted === true`, `halt_stage === 'calibrate'`, `ok === false`; the counts of research, compute, write, setCurrent and rollup are 0; `fetch` calls are 0; the file list of the temp room did not change; a stage entry is `calibrate` with status `halted` and a disclosure that holds `no approval gate was supplied`. Today: 3 research calls, 1 write, 1 setCurrent.
    - G2 (green today and after): `dryRun: true` and no gateFn returns `dry_run === true` with a plan; every count is 0.
    - G3 (green today and after): a gateFn that approves all; the run ends with `ok === true`; research ran at least once and write ran once.
    - G4 (green today and after): a gateFn that rejects at calibrate; the disclosure is `navigator rejected at the calibrate gate` (the text for a supplied gate does not change).
    - G5 (red today): the source line that assigns `gateFn` does not hold `approved: true`.
    Admin group (`admin`). The `orchestration` handler comes from `registerRouterTools` with a stub server, on a temp room.
    - A1 (red today): for each surface `cli`, `desktop`, `cowork`: `{ command: 'admin' }` returns a text that equals ADMIN_NOT_AVAILABLE_LINE exactly. Today: 15,031 characters of reference text.
    - A2 (red today): the answer holds no line of commands/admin.md that is 40 characters or longer (read the file at run time), and none of `brain-admin.cjs`, `### Reference`, `### Room State`.
    - A3 (red today): with `context: 'list keys'` and `room: 'x'` the answer is the same fixed line (no echo).
    - A4 (green today and after): `{ command: 'onboard' }` still returns its reference (the answer holds `### Reference`).
  </behavior>
  <action>
Step 1, red tests. Create tests/test-261127-bnd-intel-no-gate.cjs (group `intel-gate`, 5 cases) and tests/test-261127-bnd-admin-not-available.cjs (group `admin`, 4 cases). Apply the isolation before the first require of plugin code. Save the 2 outputs to the red logs `intel-gate.txt` and `admin.txt`. They must end with `261127-bnd intel-gate: 3 passed, 2 failed` (red: G1, G5) and `261127-bnd admin: 1 passed, 3 failed` (red: A1, A2, A3). If a red set differs, stop and report.

Step 2, lib/core/intel-pipeline.cjs. (a) At line 318 keep 1 line that assigns `gateFn`; the default returns `{ approved: false }`. Keep a boolean that tells whether the caller supplied a gate. (b) At the calibrate gate (lines 385 to 388): when no gate was supplied, record the stage with the fixed disclosure of this plan and return the halt with the reason `no approval gate supplied`; when a gate was supplied and rejects, keep the text of today. (c) In the doc comment (line 291) say that gateFn is required for a run that is not a dry run. Do not edit another line. The dry-run return stays before the first gate.

Step 3, lib/mcp/tool-router.cjs. (a) Near `NO_WRITE_MARKER` (line 651) add the constant `ADMIN_NOT_AVAILABLE_LINE` with the exact text of this plan and a 3-line comment: quick 261127-bnd, F10; lib/mcp has no identity check, so the admin text never leaves through this server; the enum and the description are unchanged on purpose (pinned fixtures). (b) In the orchestration handler, directly above the comment at line 2179 ("All other orchestration commands use reference-based pattern"), return `textResponse(ADMIN_NOT_AVAILABLE_LINE)` when the command is `admin`. No room state, no context echo, no Suggested Next. Do not edit `ORCHESTRATION_COMMANDS`, `ALL_TOOL_COMMANDS`, the description or the schema.

Step 4, green. The 2 new tests must print `5 passed, 0 failed` and `4 passed, 0 failed`.

Step 5, 2 commits, each with explicit paths and the hook. Commit A (2 files: the intel test and lib/core/intel-pipeline.cjs), subject: `fix(quick-261127-bnd): the intel pipeline halts at calibrate when no approval gate is supplied (F8, Canon Part 9)`. Commit B (2 files: the admin test and lib/mcp/tool-router.cjs), subject: `fix(quick-261127-bnd): orchestration admin returns one fixed line, not the command text (F10)`.
  </action>
  <verify>
    <automated>SB=$(mktemp -d); mkdir -p "$SB/h/.mindrian" "$SB/rooms"; sb() { env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$SB/h" USERPROFILE="$SB/h" MINDRIAN_HOME="$SB/h/.mindrian" MINDRIAN_ROOMS_HOME="$SB/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 node --no-warnings "$@"; }; Q=.planning/quick/261127-bnd-boundary-fixes; grep -q '^261127-bnd intel-gate: 3 passed, 2 failed$' "$Q/red/intel-gate.txt" && grep -q '^261127-bnd admin: 1 passed, 3 failed$' "$Q/red/admin.txt" && sb tests/test-261127-bnd-intel-no-gate.cjs | grep -q '^261127-bnd intel-gate: 5 passed, 0 failed$' && sb tests/test-261127-bnd-admin-not-available.cjs | grep -q '^261127-bnd admin: 4 passed, 0 failed$' && sb tests/test-223-intel-pipeline.cjs 2>&1 | grep -q '39 passed, 0 failed' && sb tests/test-265-intel-roster-fan.cjs 2>&1 | grep -q '24 passed, 0 failed' && sb tests/test-quick-260910-dk1-intel-pipeline-lens-contract.cjs 2>&1 | grep -q '34 passed, 0 failed' && sb tests/test-tool-router-grouped-reference.cjs 2>&1 | grep -q 'ALL PASS' && sb tests/test-205-surface-fence.cjs 2>&1 | grep -q '20 checks passed' && sb tests/test-311-admin-visibility.cjs 2>&1 | grep -q 'GREEN' && sb tests/test-rooms-open-actually-switches.cjs 2>&1 | grep -q '10 passed, 0 failed' && sb tests/test-kwl-meeting-mcp-honesty.cjs 2>&1 | grep -q '37 passed, 0 failed' && sb tests/test-270-tool-schema-budget.cjs 2>&1 | grep -q '5 passed, 0 failed' && sb tests/test-267-mcpv2-zod4-contract.cjs 2>&1 | grep -q '^RESULT: PASS=2 FAIL=2$' && node scripts/check-substrate.cjs --baseline | grep -q '^Found 203 violation(s)' && A=$(git log -1 --format=%H --grep='^fix(quick-261127-bnd): the intel pipeline') && B=$(git log -1 --format=%H --grep='^fix(quick-261127-bnd): orchestration admin') && test -n "$A" && test -n "$B" && test "$(git show --name-only --format= "$A" | sort | tr '\n' ' ')" = "lib/core/intel-pipeline.cjs tests/test-261127-bnd-intel-no-gate.cjs " && test "$(git show --name-only --format= "$B" | sort | tr '\n' ' ')" = "lib/mcp/tool-router.cjs tests/test-261127-bnd-admin-not-available.cjs " && git diff --quiet "$B^" "$B" -- tests/fixtures tests/test-270-tool-schema-budget.cjs && test "$(git show "$B:lib/mcp/tool-router.cjs" | sed -n "/^const ORCHESTRATION_COMMANDS/,/^];/p" | grep -c "'admin'")" -eq 1 && echo TASK6-OK; rm -rf "$SB"</automated>
  </verify>
  <done>The 2 red logs show `3 passed, 2 failed` and `1 passed, 3 failed`. After the fixes the tests print `5 passed, 0 failed` and `4 passed, 0 failed`: a call with no gate fetches nothing and writes nothing, and the admin answer is the fixed line on 3 surfaces. The 9 passing regression tests keep their results; the zod contract test keeps `PASS=2 FAIL=2`. No fixture and no byte pin changed; `admin` is still in the enum. 2 commits hold exactly 2 files each. The command prints TASK6-OK.</done>
</task>

<task type="auto">
  <name>Task 7: Aggregator, final regression, records</name>
  <files>tests/run-all-261127-bnd.sh</files>
  <read_first>tests/run-all-261118-o1d.sh (the form of a quick aggregator); the section "Pins and baselines" of this plan</read_first>
  <action>
Step 1. Create tests/run-all-261127-bnd.sh in the form of tests/run-all-261118-o1d.sh (a `run` function, PASS and FAIL counts, a last line `PASS=<n> FAIL=<n>`, exit 0 only when FAIL is 0). The script makes its own temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME, sets `MINDRIAN_BRAIN_URL` to `http://127.0.0.1:9`, unsets `CLAUDE_ACTIVE_ROOM`, `CLAUDE_CODE_SESSION_ID` and `MINDRIAN_ROOM` for its legs, and removes the temp folder at exit. Header comment: the 10 findings; the list of the tests that were red before this quick (the list of this plan, with their results) and the sentence that they are not legs.

Legs: the 6 new tests; lib/memory/test-rs-explain-command.cjs; every test in the "Tests that pass" baseline list of this plan; the 4 generator checks (build-skill-mirrors, build-command-registry, build-connector-registry, build-orchestration-projection, each with `--check`); `node scripts/check-render-coverage.cjs --check`; one leg that fails when `node scripts/check-substrate.cjs --baseline` does not print 203; one leg that fails when an em dash or an en dash is in a file that this quick created or edited (use the byte patterns of the o1d aggregator); one leg that fails when commands/update.md or skills/update/SKILL.md matches the shape `confirmed in the field by` plus 2 capitalised words.

Step 2. Run `bash tests/run-all-261127-bnd.sh`. The last line must have `FAIL=0`.

Step 3. Run each red-before test once more and compare with this plan: lib/memory/test-rs-nl-to-query.cjs `14/16`, tests/test-sqlite-ops.cjs 49 and 3, tests/test-sqlite-concurrent.cjs 3 and 1, tests/test-267-mcpv2-zod4-contract.cjs `PASS=2 FAIL=2`, tests/test-363-command-contract.cjs `PASS: 5 FAIL: 3`, tests/test-359-prose-budget.cjs `16 passed, 2 failed`, tests/test-3696-voice-first-budget.cjs `PASS: 11 FAIL: 1`, tests/test-3696-operation-doctrine.cjs `PASS: 25 FAIL: 1`. A changed result stops the task.

Step 4, commit. `git add -- tests/run-all-261127-bnd.sh`, then `git commit` with the same path after `--`. Subject: `test(quick-261127-bnd): aggregator for the boundary fixes`. The pre-commit hook must run.

Step 5. Run `git status --short -- commands skills lib scripts tests references`. It must print nothing for the files of this quick.
  </action>
  <verify>
    <automated>SB=$(mktemp -d); mkdir -p "$SB/h/.mindrian" "$SB/rooms"; sb() { env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$SB/h" USERPROFILE="$SB/h" MINDRIAN_HOME="$SB/h/.mindrian" MINDRIAN_ROOMS_HOME="$SB/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 node --no-warnings "$@"; }; pf() { sb "$1" 2>&1 | grep -E '^# (pass|fail) ' | tr '\n' ' '; }; bash tests/run-all-261127-bnd.sh 2>&1 | tail -1 | grep -qE '^PASS=[0-9]+ FAIL=0$' && sb lib/memory/test-rs-nl-to-query.cjs | grep -q 'suite: 14/16 passed (2 failed)' && test "$(pf tests/test-sqlite-ops.cjs)" = '# pass 49 # fail 3 ' && test "$(pf tests/test-sqlite-concurrent.cjs)" = '# pass 3 # fail 1 ' && sb tests/test-267-mcpv2-zod4-contract.cjs 2>&1 | grep -q '^RESULT: PASS=2 FAIL=2$' && sb tests/test-363-command-contract.cjs 2>&1 | grep -q '^PASS: 5 FAIL: 3$' && sb tests/test-359-prose-budget.cjs 2>&1 | grep -q '16 passed, 2 failed' && sb tests/test-3696-voice-first-budget.cjs 2>&1 | grep -q 'PASS: 11 FAIL: 1' && sb tests/test-3696-operation-doctrine.cjs 2>&1 | grep -q 'PASS: 25 FAIL: 1' && test "$(git log --format=%s --grep='(quick-261127-bnd)' | wc -l)" -eq 7 && ! git log --format=%B --grep='(quick-261127-bnd)' | grep -q 'in the field by' && test -z "$(git status --short -- tests/run-all-261127-bnd.sh tests/test-261127-bnd-rs-explain-local.cjs tests/test-261127-bnd-command-text.cjs tests/test-261127-bnd-shell-text.cjs tests/test-261127-bnd-graph-query-readonly.cjs tests/test-261127-bnd-intel-no-gate.cjs tests/test-261127-bnd-admin-not-available.cjs scripts/rs-explain-command.cjs lib/core/graph-ops.cjs lib/core/lazygraph-ops.cjs lib/core/intel-pipeline.cjs lib/mcp/tool-router.cjs references/personality/agent-operations.md)" && echo TASK7-OK; rm -rf "$SB"</automated>
  </verify>
  <done>The aggregator ends with `FAIL=0`. The 8 red-before tests keep their results. 7 commits have the subject scope `(quick-261127-bnd)`. No commit message holds the name shape. The files of this quick have no uncommitted change. The command prints TASK7-OK.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| room to the Brain or Theo server | room words must not cross (Canon Part 8); F1, F2, F3 |
| model text to room.db | a model-written statement must not change the room graph outside the navigation chokepoint (Canon Part 9); F7 |
| model call to a web fetch or a write | a fetch or a write waits for an approval; F8 |
| MCP server to a chat reader | operator text must not leave through a tool answer; F10 |
| pasted text to a shell | text that the person did not write must not reach a command line; F17 |
| repository to outside readers | the repository is public; no personal name; F16 |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-bnd-01 | Information disclosure | scripts/rs-explain-command.cjs remote Cypher leg | mitigate | the leg is removed; cases D1 to D5 assert 0 `fetch` calls with and without a bound room; S1 pins the absence |
| T-bnd-02 | Information disclosure | command and skill text that sends room content to a Brain tool | mitigate | the 3 command files are rewritten; case B1 scans 238 files with the exact rule; B3 checks tool names |
| T-bnd-03 | Information disclosure | a chat Theo connector with no shim has no Part 8 guard | accept | there the instruction text is the only control; B1 pins the text; a guard for that connector is not in this quick |
| T-bnd-04 | Tampering | room_graph graph-query, write statements | mitigate | read-only handle and the first-keyword rule; cases Q1, Q2, Q3, Q5, Q10, Q12 |
| T-bnd-05 | Tampering, Information disclosure | graph-query, `VACUUM INTO` copies room.db to a model-given path | mitigate | the first-keyword rule refuses it before any open; case Q4 |
| T-bnd-06 | Tampering | a read creates room.db in any folder | mitigate | the read-only open makes nothing; cases Q9, Q12 |
| T-bnd-07 | Denial of service | graph-query refuses PRAGMA and leaves 2 sidecar files | accept | the help text gives the schema; the sidecar files are normal SQLite state and the next read-write close removes them; case Q13 pins what may appear |
| T-bnd-08 | Tampering | commands/graph.md line 122, lazygraph from a shell | accept | a shell command that the person approves; not the MCP tool path; recorded in "Observed" |
| T-bnd-09 | Elevation of privilege | lib/core/intel-pipeline.cjs default gate approves | mitigate | the default does not approve; case G1 (0 fetch, 0 write, room tree unchanged) |
| T-bnd-10 | Information disclosure | orchestration admin returns the key-administration text | mitigate | one fixed line on every surface; cases A1 to A3 |
| T-bnd-11 | Repudiation | false sentences in whitespace.md and file-meeting.md | mitigate | the sentences state what the code does; cases W1, M1 |
| T-bnd-12 | Information disclosure | a personal name in commands/update.md and its mirror | mitigate | the line is replaced; case U1 matches a shape, not the name; residual: git history and 2 dist copies (owner item) |
| T-bnd-13 | Elevation of privilege | pasted first input inside a double-quoted shell argument | mitigate | the instruction uses the MCP tool on every surface; no CLI path stays; cases X1, X2 |
| T-bnd-14 | Elevation of privilege | 40 other source lines with person-typed text on a shell command line | transfer | a ratchet stops new lines (cases X4, X5); the fix is its own slice (SPLIT RECOMMENDED) |
| T-bnd-SC | Tampering | npm installs | accept | this plan installs no package |
</threat_model>

<verification>
Run at the repository root:
1. The 7 automated commands print PREFLIGHT-OK, TASK2-OK, TASK3-OK, TASK4-OK, TASK5-OK, TASK6-OK and TASK7-OK.
2. `bash tests/run-all-261127-bnd.sh` ends with `FAIL=0`.
3. `git log --oneline --grep='(quick-261127-bnd)'` shows 7 commits.
4. `git diff --stat <base>..HEAD -- tests/fixtures tests/test-270-tool-schema-budget.cjs` prints nothing (`<base>` is the HEAD that Task 1 recorded).
5. `node scripts/check-substrate.cjs --baseline` reports 203.
6. `node scripts/build-skill-mirrors.cjs --check` prints OK.
7. The 5 red logs under `.planning/quick/261127-bnd-boundary-fixes/red/` and the red log `shell-text.txt` hold the expected red summary lines.
</verification>

<success_criteria>
- F1: rs-explain makes 0 network calls for a room question, bound or unbound, and answers it from the room's own room.db.
- F2, F3: the text rule finds 0 lines in 238 command and skill files; compare-ventures names `brain_search` with `query` and `topK`.
- F7: a model-written write statement through graph-query changes no row, VACUUM INTO writes no file, and the answer is a refusal with the error flag.
- F8: a call with no gate fetches nothing and writes nothing.
- F10: orchestration admin answers one fixed line on 3 surfaces.
- F12, F14, F16: the 2 sentences are true; the name is gone from the command file and its mirror.
- F17: no instruction file puts the first input on a shell command line; the 2 wider classes cannot grow.
- No fixture and no byte pin moved. Exactly 1 existing assertion set moved (T3), with the stated values.
- No test of the baseline list changed its result. Every red-before test kept its result.
</success_criteria>

<output>
Create `.planning/quick/261127-bnd-boundary-fixes/261127-bnd-SUMMARY.md` when done, in STE-style English with the fixed report fields (STATUS, CHANGED, VERIFIED, UNVERIFIED, RISKS, NEXT). Record: the branch name and the base HEAD; the 7 commit ids; the 6 red summary lines and the 6 green summary lines; the results of the 2 deciding tests (F1: `fetch` calls for each of D1 to D5 before and after; F7: rows changed before and after); the moved assertion set T3; the statement that no fixture and no byte pin moved; the red-before list with unchanged results; the final wording of the 3 lines of agent-operations.md if Task 4 Step 3 changed it.

Record under UNVERIFIED: Windows (the read-only open and the sidecar files were proven on Linux only); a terminal session that shows the tool `detect_dual_path` (not run in a live session); Node v22.18.0 exactly (proven on v22.23.1).

Record under RISKS: the 2 dist copies of the old text and of the name; the 40 source lines of classes P2 and P3; the twins in pipelines/analogy/03-search.md and references/meeting/filing-protocol.md; the orchestration description that still says "handle admin".

Do not write the personal name in the SUMMARY. No em dash, no en dash, no user name, no host name, no home path. Write table statements with a hyphen (CREATE-TABLE, DROP-TABLE).

Do not commit this plan or the SUMMARY unless the main session says so; the quick workflow of the main session makes that commit (explicit paths, `git add -f`). Do not edit .planning/STATE.md.
</output>

## AMENDMENTS (plan checker, 2026-11-27 night; verdict PASS WITH CHANGES; binding; they override the text above where they differ)

- C1 (Task 3; goal 2). Add `pipelines/analogy/03-search.md` to `files_modified` and to Task 3. Its line 58 tells the model to run a vector search with the abstract function description as query text. Replace line 58 with: `2. **brain_search_semantic**: Vector search with a generic domain handle only as query text (the TRIZ parameter names, or one to three plain keywords that name a field); when no generic handle exists, ask the person and send nothing`. Add test case B7 that pins this line. First check that no test pins the old line; if one does, update it in the same task and say so.
- C2 (Task 1 Step 2; execution). A new worktree has no node_modules, so `require('zod')` fails there. The executor is authorised to run `npm ci --ignore-scripts` in the new worktree before Task 1. It installs from the shrinkwrap only; the root package.json and npm-shrinkwrap.json must not change.
- C3 (Facts). The planning branch HEAD moved after this plan was written, and it is 3 commits behind origin/main. scripts/check-substrate.cjs and lib/core/doctor/class-s-eureka-smoke.cjs differ on origin/main, so the substrate count 203 and the 8 red results are UNVERIFIED there. Task 1 Step 3: on a mismatch of any baseline, return the measured values and do not continue.
- C4 (Task 5 behaviour). Add cases: `ATTACH DATABASE '<temp path>' AS x` makes no file; `SELECT 1; DELETE FROM nodes` changes no row; a PRAGMA and an INSERT each get the fixed read-only line.
- C5 (Task 3). references/meeting/filing-protocol.md:192 holds the twin of the false sentence of F14, and the MCP `meeting` tool returns it. Fix it in Task 3 with the same wording, and add it to `files_modified`.
- C6 (F17 wider class; recorded, not built here). The 40 other source lines stay in this cut; they ship today and the model, not a script, builds each command. The dangerous lines (text not typed by the person, or free text) need script changes (stdin input) and go first in the follow-up slice: commands/file-meeting.md:1204, 1206, 1211; skills/conversation-mode/SKILL.md:162; commands/new-project.md:300; commands/rooms.md:245; commands/room.md:375 and 457; commands/bono.md:135; commands/rs-experts.md:93; commands/dominant-designs.md:166. The ratchet test of this plan stays.
- Recorded risk (not in this quick): a personal name also occurs in other tracked files, some shipped by npm (scripts/self-update, scripts/migrate-stale-user-settings.cjs, scripts/power-demo-prompt.md, CHANGELOG.md) and in docs and test fixtures. This quick fixes commands/update.md only. The owner decides the rest.
