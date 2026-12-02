---
phase: quick-261127-bnd
quick_id: 261127-bnd
plan: 01
type: execute
wave: 1
depends_on: []
canon_parts: [8, 9]
branch: "fix/261127-boundary, cut from origin/main. Decision of the main session under owner ruling OR-45 (405-CONTEXT.md line 120): the main session drives the build end to end. OR-45 replaces the part of OR-33 that said that the owner opens the session. Nothing is pushed, merged to main or released without the owner."
worktree: "$HOME/dev/MindrianOS-Plugin-bnd (new; the executing session has its working directory there)"
base: "origin/main; 88c8306e7 when this plan was measured on 2026-11-27"
cut_order: "First cut, step 1 of 2. This boundary branch is built first, from origin/main. Step 2: the frontmatter fix F1 (a codemod over 253 command, skill and agent files) is applied on top of the merged boundary work. The card-fire fix (quick 261127-k4f) is a separate branch with no shared file."
files_modified:
  - tests/test-261127-bnd-rs-explain-local.cjs
  - scripts/rs-explain-command.cjs
  - lib/memory/test-rs-explain-command.cjs
  - commands/rs-explain.md
  - skills/rs-explain/SKILL.md
  - tests/test-261127-bnd-command-text.cjs
  - tests/test-363-command-contract.cjs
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
  - pipelines/analogy/03-search.md
  - references/meeting/filing-protocol.md
  - tests/test-261127-bnd-shell-args-bash.cjs
  - scripts/create-speaker-profile
  - scripts/research-speaker
  - scripts/room-registry
  - commands/new-project.md
  - commands/rooms.md
  - skills/new-project/SKILL.md
  - skills/rooms/SKILL.md
  - tests/test-261127-bnd-shell-args-text.cjs
  - scripts/claim-checks.cjs
  - scripts/room-question.cjs
  - scripts/rs-experts-command.cjs
  - commands/room.md
  - commands/rs-experts.md
  - skills/room/SKILL.md
  - skills/rs-experts/SKILL.md
  - tests/test-261127-bnd-shell-args-json.cjs
  - scripts/mindrian-tools.cjs
  - scripts/close-loop.cjs
  - scripts/dominant-design-research.cjs
  - skills/conversation-mode/SKILL.md
  - commands/bono.md
  - commands/dominant-designs.md
  - skills/bono/SKILL.md
  - skills/dominant-designs/SKILL.md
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
    - "F2, F3: no command file, no skill file and no pipeline step tells the model to send room content to a Brain tool; every Brain line that this plan writes names a registered tool"
    - "F7: a model-written UPDATE, DELETE, INSERT, PRAGMA, ATTACH, table removal or VACUUM INTO through room_graph graph-query changes no row and writes no file, and the answer says so"
    - "F8: runIntelPipeline with no gateFn fetches nothing and writes nothing"
    - "F10: orchestration admin returns one fixed line on every surface; the text of commands/admin.md does not leave through the MCP server"
    - "F12, F14: commands/whitespace.md, commands/file-meeting.md and references/meeting/filing-protocol.md state what the code does"
    - "F16: commands/update.md and its skill mirror hold no personal name"
    - "F17: no instruction file puts the person's first input or a pasted document on a shell command line"
    - "Shell lines: none of the 15 instruction lines that carried text not typed by the person, or free text, holds a text placeholder; each of the 9 scripts takes that text from a file in a private directory that the flow removes"
    - "Shell lines: a payload with a command substitution, backticks and both quote kinds reaches each of the 9 scripts as plain text and runs nothing"
    - "Shell lines: 2 strict scan classes have 0 hits, and 3 ratchet lists with a count for each entry stop a new unsafe line"
    - "Gate: every acceptance point that passed before the first edit passes after the last commit, in the same temp home"
    - "No pinned fixture and no byte pin moves; exactly 2 existing assertion sets move (T3 of lib/memory/test-rs-explain-command.cjs; the F12 allowance in leg P1 of tests/test-363-command-contract.cjs)"
  artifacts:
    - path: "tests/test-261127-bnd-rs-explain-local.cjs"
      provides: "10 cases: the F1 deciding test (bound, unbound), the local answer, 3 static pins"
      contains: "261127-bnd rs-explain"
    - path: "tests/test-261127-bnd-command-text.cjs"
      provides: "12 cases: the Brain line rule over all command and skill files, tool names, 7 sentence pins"
      contains: "261127-bnd command-text"
    - path: "tests/test-261127-bnd-shell-args-bash.cjs"
      provides: "15 cases: create-speaker-profile, research-speaker and room-registry take text from a file; a payload runs nothing"
      contains: "261127-bnd shell-args-bash"
    - path: "tests/test-261127-bnd-shell-args-text.cjs"
      provides: "13 cases: claim-checks, room-question and rs-experts take text from a file; a payload runs nothing"
      contains: "261127-bnd shell-args-text"
    - path: "tests/test-261127-bnd-shell-args-json.cjs"
      provides: "12 cases: bank-opportunity, version-log and file-pack take text from a JSON file; a payload runs nothing"
      contains: "261127-bnd shell-args-json"
    - path: "tests/test-261127-bnd-shell-text.cjs"
      provides: "10 cases: 2 strict classes with 0 hits; 3 ratchet lists with a count for each entry (16 pairs, 32 files, 12 pinned lines)"
      contains: "261127-bnd shell-text"
    - path: "tests/test-261127-bnd-graph-query-readonly.cjs"
      provides: "16 cases: the F7 deciding test through the tool path, the read-only handle, writers not broken"
      contains: "261127-bnd graph-query"
    - path: "tests/test-261127-bnd-intel-no-gate.cjs"
      provides: "5 cases: no gate, no fetch, no write"
      contains: "261127-bnd intel-gate"
    - path: "tests/test-261127-bnd-admin-not-available.cjs"
      provides: "4 cases: the fixed admin line on 3 surfaces"
      contains: "261127-bnd admin"
    - path: "tests/run-all-261127-bnd.sh"
      provides: "the runner of the gate of this branch: the 9 new tests and the regression legs"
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
    - from: "commands/file-meeting.md, commands/new-project.md, commands/rooms.md"
      to: "scripts/create-speaker-profile, scripts/research-speaker, scripts/room-registry"
      via: "the flags --role-file, --name-file, --context-file and --stage-file; the text is in a file that the Write tool made in a private directory"
      pattern: '--name-file'
    - from: "commands/room.md, commands/rs-experts.md"
      to: "scripts/claim-checks.cjs, scripts/room-question.cjs, scripts/rs-experts-command.cjs"
      via: "the flags --words-file, --against-file, --text-file, --account-file and --topic-file"
      pattern: '--(words|against|text|account|topic)-file'
    - from: "skills/conversation-mode/SKILL.md, commands/bono.md, commands/dominant-designs.md"
      to: "scripts/mindrian-tools.cjs, scripts/close-loop.cjs, scripts/dominant-design-research.cjs"
      via: "the flags --file, --topic-file and --header-file; the text is in a JSON file"
      pattern: '--(file|topic-file|header-file)'
    - from: "commands/*.md"
      to: "skills/*/SKILL.md"
      via: "node scripts/build-skill-mirrors.cjs (write mode); never a hand edit"
      pattern: 'build-skill-mirrors'
---

<objective>
Fix 10 boundary defects and 15 dangerous shell lines in code and text that ship today. Each fix is a narrow edit. Each fix has a red test first.

Purpose: the command examination of Phase 405 found 16 boundary findings (Canon Part 8: no room content to a Brain or Theo server; Canon Part 9: a material write waits for an approval). The main session added finding F17 (pasted text on a shell command line). The Codex program review (405-CODEX-REVIEW-PROGRAM.md, Blocker 2) found that a ratchet alone leaves proven shell injection paths in the first cut. So this quick fixes the small, safe findings (F1, F2, F3, F7, F8, F10, F12, F14, F16, F17) and the 15 instruction lines that put text not typed by the person, or free text, on a shell command line. The other findings need a design and have an owner slice (see the section "Not in this quick, with the owner slice").

Output:
1. 9 new test files and 1 runner under tests/.
2. Edits in 4 library files, 10 script files, 13 command files, 13 generated skill mirrors, 1 hand-written skill file, 2 reference files, 1 pipeline file and 2 existing tests.
3. 10 commits, each with explicit paths.

Branch: `fix/261127-boundary`, in the new worktree `$HOME/dev/MindrianOS-Plugin-bnd`, cut from origin/main. Do not work on `main`. Do not work in another worktree.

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

This plan is self-contained. The examination files (EXAM-GOLDFISH-boundaries.md, 405-LARRY-EXAM.md, 405-CONTEXT.md, 405-CODEX-REVIEW-PROGRAM.md) are tracked on work/405-desktop only. A branch cut from origin/main does not hold them. The executor does not need them.

## Execution facts (decisions of the main session, owner ruling OR-45)

- Worktree: `$HOME/dev/MindrianOS-Plugin-bnd`. Branch: `fix/261127-boundary`. Base: origin/main. The main session makes the worktree before it starts the executor: `git worktree add -b fix/261127-boundary "$HOME/dev/MindrianOS-Plugin-bnd" origin/main`. The executor is its own session with its working directory in that worktree. The executor does not write in another worktree.
- The plan file: the executor reads this plan by its absolute path in the worktree of work/405-desktop: `$HOME/dev/MindrianOS-Plugin-405/.planning/quick/261127-bnd-boundary-fixes/261127-bnd-PLAN.md`. The executor does not edit this file.
- First command in the new worktree: `npm ci --ignore-scripts`. A new worktree has no node_modules, and the router tests load zod and the MCP SDK from the root node_modules. The command installs from the shrinkwrap only. package.json and npm-shrinkwrap.json must not change.
- Records: the red logs, the 2 acceptance records, the temp home of the acceptance runs, the helper file of the verify commands and the SUMMARY are written inside the new worktree, in `.planning/quick/261127-bnd-boundary-fixes/`. Git ignores that folder there (`.planning/*`). In this plan the letter `Q` is that folder.
- Run every command at the root of the new worktree.
- One executor context may not hold 10 tasks. Each task ends in a commit, so the state is in git. Recommended parts: Tasks 1 to 3, Tasks 4 to 7, Tasks 8 to 10. An executor that is above 50 percent of its context after a task returns STATUS PARTIAL with the number of the next task. The next executor reads this plan, checks `git log --oneline origin/main..HEAD` against the commit subjects of this plan, and continues.

## Order of the first cut (decision of the main session, 2026-11-27)

1. This boundary branch is built FIRST, from origin/main.
2. The frontmatter fix F1 (401-F1-PLAN-staged.md: a mechanical codemod over 253 command, skill and agent files; not ready until its permission audit is done) is applied AFTER, on top of the merged boundary work. Reason: a codemod is rerun more safely than hand edits are rebased. The Codex review (Blocker 1) proposed the other order; the main session decided this order.
3. So this plan edits body lines only. It edits no frontmatter. The F1 codemod finds every frontmatter block as it is on origin/main today.
4. The card-fire fix (quick 261127-k4f, branch work/402-cardfire-startcap) is a separate branch.
5. Owner ruling OR-51 makes the cuts of the program internal stages of one version cut. In this plan "first cut" means the first of those stages; the gate and the order do not change.

## File overlap with the card-fire fix (checked 2026-11-27; PROVEN)

- The card-fire plan (commit d80d87c5b, frontmatter `files_modified`) edits 10 files: tests/test-402-card-fire-envelope.cjs, tests/test-ga4-card-fire-interceptor.cjs, tests/test-359-declared-arm.cjs, tests/test-ga4-card-fire-e2e-179.cjs, scripts/check-card-fire.cjs, lib/core/card-fire-sidechannel.cjs, scripts/replay-card-fire.cjs, tests/test-402-session-start-cap.cjs, scripts/session-start, tests/test-359-prose-budget.cjs.
- This plan edits the 56 files of the frontmatter list `files_modified`. The 2 lists share 0 files.
- origin/main tracks 30 files outside .planning/ whose path holds `card-fire`, `cardfire` or `on-stop` (among them scripts/check-card-fire.cjs, scripts/on-stop, scripts/on-stop-state, lib/core/card-fire-gate.cjs, lib/core/card-fire-sidechannel.cjs, lib/core/doctor/card-fire-health-module.cjs, 8 test or helper files and 11 fixtures). This plan edits none of them.
- One coupling that is not a shared file: the card-fire plan edits tests/test-359-prose-budget.cjs. This plan does not edit that test. This plan runs it and pins its result `16 passed, 2 failed` in the verify commands of Task 1, Task 7 and Task 10. The pin is correct for this branch, which is cut from origin/main. After the 2 branches are merged, the result of that test can differ. The runner of this quick has no leg for that test.

## The gate of this branch (Codex Major 3: exact commands; the runner is tests/run-all-261127-bnd.sh)

Run at the root of the new worktree, in this order. `Q` is the folder `.planning/quick/261127-bnd-boundary-fixes`.

```
G0  DH="$PWD/$Q/doctor-home"; mkdir -p "$DH/.mindrian"
        one temp home for the 2 acceptance runs (git ignores it)
G1  HOME="$DH" USERPROFILE="$DH" MINDRIAN_HOME="$DH/.mindrian" node scripts/doctor.cjs --acceptance > "$Q/doctor-before.txt" 2>&1
        before the first edit (Task 1)
G2  bash tests/run-all-261127-bnd.sh
        last line: PASS=78 FAIL=0 (Task 10)
G3  HOME="$DH" USERPROFILE="$DH" MINDRIAN_HOME="$DH/.mindrian" node scripts/doctor.cjs --acceptance > "$Q/doctor-after.txt" 2>&1
        after the last commit, with the same folder DH (Task 10)
G4  pts() { grep -E "^$1  [a-z0-9-]+:" "$2" | sed -E "s/^$1  ([a-z0-9-]+):.*/\1/" | sort -u; }; comm -23 <(pts PASS "$Q/doctor-before.txt") <(pts PASS "$Q/doctor-after.txt")
        prints nothing
G5  git log --format=%s origin/main..HEAD
        10 lines; each holds (quick-261127-bnd)
```

The done rule of the gate: every point that passed before passes after (G4 prints nothing), and G2 ends with `FAIL=0`. G4 compares the 2 PASS sets, so it also catches a point that goes from PASS to SKIP or that is absent after.

## Base-green preflight (the acceptance roll-up, in a temp home)

- The command `node scripts/doctor.cjs --acceptance` prints one line for each point: `PASS  <id>: <label>`, `FAIL  <id>: <label>  -- <finding>` or `SKIP  <id>: ...`, and then a line that starts with `Acceptance`. It exits 1 when a point fails. Save the output; do not stop on exit 1.
- Run it 2 times with the same temp home `DH`: before the first edit and after the last commit. Reason for the temp home: scripts/doctor.cjs line 3733 takes the home from `HOME`, and the run records `last_acceptance_run` in the install state of that home. The run of the executor must not write in the home of the person. Use a timeout of 600 seconds (measured: 35 seconds under the temp home).
- The command is the release roll-up. It is not a test of this quick. It makes its own reads of the npm registry (`npm view` and the point npx-roundtrip). The limit "no network" of this plan applies to the tests of this quick and to the script runs of this quick.
- The strength of the gate, measured one time on 2026-11-27 on a clone of origin/main (88c8306e7). In the session environment: 25 of 25 points pass. Under the temp home: 20 of 25 points pass. So the gate of the executor watches 20 points. It does not watch 5 points, because they are red before: install-state, deployment-surfaces, version-of-record-published, session-start-active-version and activation-reached-the-wire. Each of the 5 reads the MindrianOS install in the home of the person.
- Of the 5 points that the gate does not watch, only activation-reached-the-wire runs code that this quick edits (the start of the MCP server). The watched point mcp-surface-tool-count (the live tool count of both servers) and the router tests of the runner cover the server start. The main session watches the 5 points with record (d) of the section "Outside evidence".
- Record the red set of the before-run as it is. A red set that differs from the 5 points does not stop the plan. Only the done rule decides.
- Do not repair a point that is red before. Do not regenerate data/harness-manifest.json. Do not edit lib/core/doctor/**.

## Red before, not caused by this quick

Under the temp home, on a clone of origin/main (measured; cause PROVEN by the 2 runs: the temp home holds no MindrianOS install, and the same clone passes all 5 points in the session environment):

1. `install-state`: "install-state record absent".
2. `deployment-surfaces`: "3 surface(s) drifted".
3. `version-of-record-published`: "marketplace.json unreadable". The point reads the marketplace file in the home.
4. `session-start-active-version`: "installed_plugins.json absent".
5. `activation-reached-the-wire`: "L4 mcp_stdio_handshake did not succeed: skipped-prior-layer-failed".

On the planning branch work/405-desktop, in the session environment, the main session measured 21 of 25 on 2026-11-27. The 4 red points there come from the planning branch. On the clone of origin/main all 4 pass in the session environment (measured). Their causes:

1. `version-of-record-published`. The point takes the last tag that HEAD can reach (`git describe --tags --abbrev=0 --match=v*`, scripts/doctor.cjs lines 1024 to 1087) and compares it with the pin of the marketplace file. From the HEAD of work/405-desktop that tag is v2.0.0-beta.93. The marketplace file pins 2.0.0-beta.95. From origin/main the tag is v2.0.0-beta.95.
2. `verify-release-clean-tree`. The point runs `git status --porcelain --untracked-files=no`. The worktree of work/405-desktop has tracked files with uncommitted changes under .planning/. On the new worktree the list is empty before the first edit. This point must pass in the after-run: a FAIL after the last commit means that a tracked file has an uncommitted change.
3. `harness-policies`, policy `contract-parity-larry`. The policy file data/harness-policies/contract-parity-larry.json runs `scripts/build-harness-manifest.cjs --check`, and scripts/run-harness.cjs judges the policy by the exit code of that run. On work/405-desktop the check prints `STALE: the decide_engine runtime surface (lib/core/navigation-engine.cjs) digest in the manifest drifts from the on-disk file`. origin/main holds the regenerated manifest: the check prints `harness-manifest: OK`, and `node scripts/run-harness.cjs --check --json` gives 12 pass, 0 fail, 2 ghost, 5 declared, exit 0. This quick edits none of the 7 files that the manifest digests and no file in data/harness-policies/. The 3 registry files that the manifest digests come from frontmatter, and this quick edits no frontmatter.
4. `eureka-smoke-stack-ready`, finding "could not open the probe room.db through the navigation door". lib/core/doctor/class-s-eureka-smoke.cjs, function `_perspectiveProbe`: work/405-desktop holds the old probe, which writes a 0-byte `.mindrian/room.db` and opens it with `navigation.openRoomDbForCaller`. Since Phase 400.3 wave 2 the navigation door treats a 0-byte room.db as absent. origin/main holds the fix of the beta.95 cut (lines 363 to 369: the probe makes the file with `openRoomDb` of lib/core/room-db.cjs first).

## Outside evidence (owner ruling OR-47; the main session runs it; the executor does not write it)

A fix counts as proven from evidence that the builder and the reviewer did not write. The main session, or a session that is not the builder, makes these records in `$Q/evidence/`. Records (a) to (c) use a probe that is written BEFORE the build starts. The executor does not write a probe, does not edit a probe and does not fill a record.

- (a) The shell lines. The probe takes each of the 15 new command lines from the files at the HEAD of the branch (not from this plan). It writes a payload with `$(touch MARKER)` and with a backtick form of the same command to the files that the line names. It runs the line with `bash -c` in an empty folder, with a temp home. Result: 0 MARKER files. Control: the same payload, put in the line that origin/main has today, makes a MARKER file.
- (b) The remote leg of rs-explain. The probe runs scripts/rs-explain-command.cjs with the 5 questions of Task 2 under `node --require <a recorder of net, tls and fetch>`. Result: 0 recorded lines at the HEAD of the branch; 2 or more at origin/main.
- (c) The graph query. The probe takes the sha256 of a seeded room.db before and after an UPDATE, a DELETE and a `VACUUM INTO` through `node scripts/mindrian-tools.cjs graph query`. Result: the sha256 is equal, and no file exists at the path of the `VACUUM INTO`.
- (d) The 5 acceptance points that the temp home does not watch (planner addition for the gate strength). The main session runs `node scripts/doctor.cjs --acceptance` in its own environment at the HEAD of the branch. Expected: 25 of 25, as measured on a clone of origin/main before the build.

The builder answers the 4 points of OR-47 for its own task in the SUMMARY before the first edit (Task 1 Step 4).

## Facts the planner checked on 2026-11-27 (PROVEN unless marked)

Where the facts were checked. The first measurement was on the worktree of work/405-desktop. This revision measured again on a throwaway clone of origin/main (88c8306e7), with the installed packages of the planning worktree (the same shrinkwrap), a temp home, a stub `curl` and no network: the 15 line anchors of Task 3 and Task 7, the 18 line anchors of the shell lines, every test of the pass list, the red-before list, the substrate count and the shell scan. `git diff --stat origin/main work/405-desktop` over commands, skills, lib, scripts, tests, bin, hooks, references, pipelines, agents and data shows 6 changed files: data/harness-manifest.json, lib/core/doctor/class-s-eureka-smoke.cjs, package.json, scripts/check-schema-aliases.cjs, scripts/check-substrate.cjs and tests/test-261127-spx-spike-scratch-exception.cjs. This plan edits none of them.

The substrate count differs: `node scripts/check-substrate.cjs --baseline` reports 202 on origin/main (203 on the planning branch). Every count in this plan is the count of origin/main.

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
- commands/find-connections.md line 79 infers the concept from room state; line 86 sends "the user's concept or domain". commands/find-analogies.md line 184 sends "the abstract function description". pipelines/analogy/03-search.md line 58 holds the same instruction as find-analogies line 184.
- `brain_search_semantic` is not a tool. It is the name of pattern 8 of references/brain/query-patterns.md, and line 12 of that file says: for `brain_search_semantic`, call `mcp__mindrian-brain__brain_search`. No file in lib, scripts, bin or hooks holds `brain_search_semantic`. So the new text of find-analogies line 184 and of 03-search line 58 names the registered tool `mcp__mindrian-brain__brain_search`. That tool is in the `allowed-tools` list of commands/find-analogies.md, and the Part 8 hook guards it.
- references/brain/query-patterns.md lines 14 to 21 already hold the rule: a Brain call carries a framework name, a problem type or a few keywords, at most 12 words, with no names and no room terms.
- The text rule below, run over 113 command files and 125 skill files (238 files), checks 40 lines and hits exactly 6: the 3 lines above and their 3 skill mirrors.
- No file in tests, lib, scripts, data, hooks or bin holds the old text of 03-search line 58, of file-meeting line 786 or of filing-protocol line 192.

Mirrors:
- The generator is scripts/build-skill-mirrors.cjs. No argument: write mode (it rewrites a stale mirror and leaves the others). `--check`: compare only. Baseline: `--check` prints OK for 112 mirrors. commands/ is the source. Never edit a mirror skills/<name>/SKILL.md by hand.
- skills/conversation-mode/SKILL.md is not a mirror. No commands/conversation-mode.md exists. It is edited by hand in Task 6.
- The pre-commit hook runs these check gates when a command file or a skill file is staged: build-command-registry, build-connector-registry, build-orchestration-projection, build-skill-mirrors, check-shape-declaration, check-help-coverage, command-registration-check, check-reward-before-investment. All exit 0 at the baseline. They read frontmatter. This plan edits body lines only.
- Tests pin frontmatter bytes of command files (tests/test-3692-four-commands.cjs FC1, tests/test-363-command-contract.cjs P3). Frontmatter comments cite body line numbers. So: do not edit frontmatter, and replace one line with one line.

Measured effect of the text edits (PROVEN on the clone; measured again for r3 of this plan):
- A script read every entry of "New text (exact)" from this plan and applied it to a clone of origin/main: 38 line edits in 16 files and the P1 allowance of Task 3. The mirror generator then rewrote exactly 12 mirrors (13 with rs-explain, which the clone run did not edit). No file changed its line count.
- 380 tests ran before and after: every test in tests/ and lib/memory/ that names an edited file or one of the scripts, or that walks the folders commands, skills, references or pipelines (365 `.cjs` files and 15 `.sh` files; 5 at the same time, each with its own temp home).
- Result: 0 tests changed their exit code (334 pass, 39 red, 5 environment gaps and 2 time limits, before and after). The 5 generator checks, check-help-coverage, check-reward-before-investment and check-render-coverage passed after the edits.
- The scan on the clone after the edits: 881 shell lines; class P1 0 hits; class P2 16 pairs with 16 occurrences; class P3 32 files with 38 lines; class P4 0 hits; class P5 12 entries with 12 lines.
- Wording that moved a test in an earlier draft, and the wording that this plan holds. (1) tests/test-115-persona-variants.sh test 5 needs the text `lib/core/shallow-doc-parser.cjs` in the reference: line 69 keeps it. (2) tests/test-3696-operation-doctrine.cjs leg D7h counts a line that holds a tool id and one of the words say, tell, name, show, announce, mention, suggest, print, surface, offer: line 63 does not use the word "surface". (3) tests/test-363-command-contract.cjs leg P1 pins the section `## Subcommand: external` of commands/whitespace.md byte for byte against a base commit; the F12 sentence is in that section; so P1 gets 1 allowance (see "Pins and baselines").
- tests/test-240.1-hook-write-site.sh is sensitive to load: it passes alone and it failed when 5 tests ran at the same time, before and after. It is not a pin and not a leg.

F7 graph-query:
- lib/mcp/tool-router.cjs line 1350 reads the model string and line 1373 passes it to `graphOps.queryGraph(roomDir, queryStr)`. lib/core/graph-ops.cjs lines 208 to 216 open the room.db read-write (line 209) and call `lazygraph.queryGraph`. lib/core/lazygraph-ops.cjs lines 1052 to 1064 run `conn.prepare(sql)` and `stmt.all()` and return `[]` on every error. `openGraph` (line 443) makes the folder, makes room.db, sets WAL and runs the schema.
- Deciding test, run by probe through the registered `room_graph` handler on a temp room with 2 Artifact nodes and 2 edges. An UPDATE changed 2 of 2 Artifact rows. A DELETE removed both. A DROP-TABLE statement on `edges` left 0 edges (the next open makes the table again, empty). `VACUUM INTO '<path>'` wrote a copy of room.db to the given path. A SELECT in a folder with no room.db made `.mindrian/room.db`. Every answer was `"success": true` with no error flag.
- node:sqlite on Node v22.23.1, by probe. A handle opened with `readOnly: true` refuses UPDATE, DELETE, INSERT, DROP-TABLE, CREATE-TABLE, `PRAGMA user_version = N` and `WITH x AS (SELECT 1) DELETE ...` with `errcode` 8. It runs only the first statement of a multi-statement text. It still runs `VACUUM INTO` and writes the copy. So the read-only handle alone is not enough: the first keyword must be checked too. A read-only open of a missing file throws `errcode` 14 and makes no file. A read-only handle reads while another handle holds a write transaction. After a read-only handle closes, `room.db-shm` and `room.db-wal` (0 bytes) stay in the folder until the next read-write handle closes; room.db bytes do not change.
- The Node 22 documentation lists the option `readOnly` ("If the database does not exist, opening it will fail"). ASSUMED: the option works on the floor v22.18.0. The test Q12 fails if the option is ignored.
- `StatementSync` has no property that tells a read statement from a write statement.
- Callers of graph-ops `queryGraph`: exactly 2 (lib/mcp/tool-router.cjs line 1373; scripts/mindrian-tools.cjs line 185, the CLI `graph query`). No command, agent, skill, reference, pipeline, hook or script uses `graph query` to write. `openGraph` has about 50 call sites; the new option is off by default.
- The substrate guard: lib/core/lazygraph-ops.cjs and tests/ are exempt. lib/core/graph-ops.cjs has a diff-only exemption for the rule `opengraph-bypass` (owner decision 2026-11-26; the entry `DIFF_ONLY_RULE_EXEMPTIONS` is in scripts/check-substrate.cjs on origin/main), so a changed `openGraph(` line passes the `--diff` scan. The baseline count is 202 and line 209 is 1 of them. Do not add a second `openGraph(` line.

F8 intel-pipeline: lib/core/intel-pipeline.cjs line 318 is `const gateFn = typeof o.gateFn === 'function' ? o.gateFn : (() => ({ approved: true }));`. By probe, a call with stub seams and no gateFn runs all 7 stages: 3 research calls, 1 write, 1 JTBD write. No library, script or bin file calls `runIntelPipeline`; commands/intel-pipeline.md leaves the call to the model. Every existing test call without a gateFn uses `dryRun: true`, which returns before the first gate.

F10 admin: lib/mcp/tool-router.cjs line 537 lists `admin` in `ORCHESTRATION_COMMANDS`. No handler exists. The fallback at line 2180 returns commands/admin.md through `loadReference`. By probe the answer is 15,031 characters on the surfaces cli, desktop and cowork, and it holds `brain-admin.cjs`. `loadReference` is the only MCP code that reads a command file by name, and each tool limits the name by its enum; `admin` is in the orchestration enum only.

F12: scripts/query-semantic-scholar.cjs lines 91 to 125 build the searches from artifact titles and section names; line 218 uses the room folder name when no keyword exists; lines 514 to 524 refuse to send without the approval token. So the sentence at commands/whitespace.md line 527 ("No user-specific strings are ever sent to Semantic Scholar or Brain in this pipeline") is false for Semantic Scholar.

F14: commands/file-meeting.md line 681 writes each claim with `navigation.writeClaimNode` in Step 3 Pass 4, before the gate. Line 786 says "Nothing files until the navigator confirms." The claims are saved as `proposed`; that part is the Part 9 rule. Only the sentence is false. references/meeting/filing-protocol.md line 192 holds the twin sentence ("Nothing files without the navigator confirming."), and the MCP `meeting` tool returns that file.

F16: commands/update.md line 39 holds a personal name, a cohort label and a date. skills/update/SKILL.md line 37 is the mirror. No general real-name guard exists in the repository: the only name checks are 2 literal checks for one other name in tests/test-370-commands.cjs, a fixture-room guard (tests/test-355-fixture-rooms.cjs) and a fixture gate (scripts/check-abstraction-fixture-neutral.cjs). So there is no guard to add the file to.

F17 (added by the main session): references/personality/agent-operations.md line 63 tells the persona to classify the first input with a `node -e` command that takes the input as the argument `"$USER_INPUT"`. The first input can be a pasted document. Inside double quotes a shell runs a command substitution and backticks. Line 69 names a "CLI shell-out" for the same pasted text. The MCP tool `detect_dual_path` and the MCP tool `extract_shallow` exist (lib/mcp/tools/dual-path.cjs; both are in the tool list fixtures) and are registered with no surface condition. ASSUMED: the tool is visible in a terminal session (the plugin registers the server `mindrian-os` there). The procedure already has a fallback with no tool: the question of the ambiguous path (line 80).
- No generator writes this file. The only copy of line 63 is tests/fixtures/3696-persona-h/larry-extended.md line 198, an immutable base snapshot of a test; it does not ship. Do not edit it.
- tests/test-359-prose-budget.cjs hashes the section `## Post-Gate Handoff` (lines 17 to 30) only. The Dual-Path Detection section (lines 58 to 82) is outside that hash.
- Recommendation R6 of 405-LARRY-EXAM.md placed this cut in Phase 401. The main session moved it to this quick. Phase 401 must not repeat it.

The 15 dangerous shell lines (Codex Blocker 2 and plan check r2; each line read on origin/main):

| Line | Text on the command line today | Where the text comes from | Script and input today |
|------|-------------------------------|---------------------------|------------------------|
| commands/file-meeting.md 316 | `<speaker-role>` and `<display-name>`, no quotes | a role from a list of 12 values, and a speaker name from a transcript | scripts/create-speaker-profile, positional arguments 3 and 4 |
| commands/file-meeting.md 1204, 1206, 1211 | `<display-name>` (no quotes) and `"<project-context>"` | a speaker name and a project context from a transcript | scripts/research-speaker, positional arguments 3 and 4 |
| skills/conversation-mode/SKILL.md 162 | a JSON text in single quotes with `"<extracted>"` 2 times and `"<detected>"` | the words of the person, extracted by the model | scripts/mindrian-tools.cjs `bank-opportunity`, the JSON as an argument |
| commands/new-project.md 300 | `"<venture_name>"` and `"<venture_stage>"` | the conversation (line 196: "honest stage from conversation") | scripts/room-registry `create`, positional arguments 3 and 4 |
| commands/rooms.md 245 | `"<venture_name>"` | the conversation | scripts/room-registry `create`, positional argument 3 |
| commands/room.md 318, 346 | `<id or words>`, no quotes | a claim id or words that the person typed | scripts/claim-checks.cjs `show`, positional words |
| commands/room.md 375 | `--against "<answer>"` | a free answer to "What did you check it against?" | scripts/claim-checks.cjs `record`, flag `--against` |
| commands/room.md 457 | `"<question text>"` | the governing question, free text | scripts/room-question.cjs `set`, positional words |
| commands/room.md 462 | `--account "<the officer's words>"` | a free answer, passed verbatim | scripts/room-question.cjs `set`, flag `--account` |
| commands/bono.md 135 | `--topic "<topic>"` | the topic of a research debate | scripts/close-loop.cjs `version-log`, flag `--topic` |
| commands/rs-experts.md 93 | `"<topic>"` | the topic words | scripts/rs-experts-command.cjs, positional argument |
| commands/dominant-designs.md 166 | `--room-label "<room name>"` and `--stage "<stage>"` | the room name and the venture stage | scripts/dominant-design-research.cjs `file-pack`, 2 flags that only set the report header |

- The first plan check listed 11 lines. The planner found line 462 of commands/room.md while it read the script of line 457. Plan check r2 found 3 more lines with no quotes around the placeholder: commands/file-meeting.md line 316 (a ninth script) and commands/room.md lines 318 and 346.
- Completeness. A search over agents, commands, references, pipelines, output-styles and skills/conversation-mode for a call of one of the 9 scripts with text gives these 15 lines only. The strict class P4 of the scan (a keyword in a placeholder on a line that calls `scripts/`, with or without quotes) finds 12 of the 15 lines today (24 hits with the mirrors) and 0 hits after the text edits. The 3 other lines hold no keyword or no script path (skills/conversation-mode/SKILL.md 162, commands/dominant-designs.md 166, commands/room.md 462); the P2 pairs and the line pins of Tasks 5 and 6 hold them.
- Probe on the clone, each text passed by an argument array (no shell), payload with a command substitution, backticks and both quote kinds: no script of the 9 runs the payload. The danger is the shell that the Bash tool of the model starts, not the script. research-speaker printed the payload as plain text in its 3 searches, its credential check accepted the payload, and `--list-queries` made 0 `curl` calls. room-registry stored the payload unchanged in registry.json and in ROOM.md. create-speaker-profile wrote the line `name:` with the payload unchanged in PROFILE.md. room-question, close-loop `version-log`, rs-experts-command and `bank-opportunity` printed or stored the payload unchanged. 0 canary files.
- The behaviour of today for the new flags (so each new case is red first): research-speaker takes `--name-file` as the display name (the first search starts with `"--name-file"`); room-registry stores the name `--name-file` and the file path as the stage; create-speaker-profile takes `--role-file` as the role and exits 1 (`Invalid role '--role-file'`); room-question `--text-file` exits 2; claim-checks `--against-file` exits 2 and `show --words-file` exits 2; close-loop `--topic-file` exits 2 (`unknown flag`); rs-experts-command takes `--topic-file` as the topic and exits 0; `bank-opportunity --file` exits 1 (`Invalid JSON for bank-opportunity`); `file-pack --header-file` ignores the flag.
- The repository already has the safe pattern (Canon Part 7, reuse before build). scripts/dominant-design-research.cjs header lines 12 to 14: "navigator text never rides a shell command line"; its `compose-queries` reads a JSON file path. scripts/close-loop.cjs reads `--payload`, `--hats` and `--spec` from files with `readInput` (size limit, one BOM removed, JSON parse). commands/persona.md lines 160 and 463 write a JSON file into a private directory: "`mktemp -d` makes a directory only the user can read".
- The shipped Write hook (hooks/hooks.json: `write-scope-check` on Write, Edit and MultiEdit; scripts/write-scope-check.cjs) blocks a write into a room that is not the active room and a write into a sealed room. It allows a target that is outside the rooms folder. So the Write tool can write in a private directory outside the room.
- `mktemp -d` on Linux (probe): the directory has mode 700 and a random name. The fixed command of this plan printed the same path there.
- `allowed-tools` (Claude Code documentation, the skills page, read 2026-11-27): the list pre-approves tools for the turn; a tool that is not in the list stays callable under the permission settings of the person. 6 of the 7 command files of the shell lines list `Write`. commands/rs-experts.md lists Bash, Read and AskUserQuestion only. So in `/mos:rs-experts` the host can ask the person before it writes the topic file. That is safe. Adding `Write` to that list is a frontmatter edit and belongs to the F1 permission audit.
- tests/test-358-b2-cli.cjs case L13 allows scripts/room-question.cjs to require only node built-in modules (with the `node:` prefix), navigation.cjs and frame-provenance.cjs. tests/test-358-b1-cli.cjs forbids the word `brain` (any case) and the literal values of the option lists in scripts/claim-checks.cjs. So each script reads its file itself with `node:fs`; no shared helper module.
- No test in tests/ or lib/memory/ names scripts/create-speaker-profile. Its import form (`--layout=import`, lines 68 to 170) and its argument form have callers with an argument array; both stay.
- `os.homedir()` follows HOME (and USERPROFILE on Windows). lib/core/scratchpad-ops.cjs writes `<home>/.mindrian/scratchpad.json`. With HOME and USERPROFILE set to a temp folder, `bank-opportunity` wrote under the temp folder (probe).
- `closeLoop.topicHashOf` hashes the exact topic string with no trim. So the topic goes in a JSON file (the exact string), not in a text file with a line end.
- The lower-class lines that plan check r2 lists (each read on origin/main; each has a mirror): commands/skill.md lines 88 and 101 (`build-new-surface.cjs` with `<surname|nodeId>` and `<expert>`, no quotes); commands/find-connections.md line 102 (`stamp-connections.cjs --pair` with 2 framework names in one quoted string); commands/room.md line 554 (`room linkify` with a room name in braces, no quotes); commands/vault.md line 117 (`vault` with a room name, a path and a mode in braces, no quotes); commands/persona.md line 594 (`persona-override.cjs set <role>`, no quotes). The classes P2 and P3 of the scan do not see them. Class P5 pins them.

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

Tool names (case B3): a registered tool is one of the 6 names that scripts/mindrian-brain-mcp-client.cjs registers. In a line that this plan writes, every token that matches `(?:mcp__mindrian-brain__)?brain_[a-z_]+` must be a registered tool name after the prefix is removed, with or without backticks or bold marks around it. So a bare name such as `brain_search_semantic` is seen.

## Scan rule for shell lines (exact; used by tests/test-261127-bnd-shell-text.cjs)

Scanned folders, every `*.md` file, recursive: agents, commands, skills, references, pipelines, output-styles. Measured on origin/main: 390 files, 882 shell lines.

```
RUNNER     = /(^|[\s`(!;|&])(node|bash|sh|python3?|npx|curl)\s/       a line that matches is a shell line
QVAR       = /"\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?"/g
TEXT_NAMES = USER_INPUT INPUT USER_TEXT TEXT PASTE PASTED CONTENT BODY MESSAGE PROMPT TRANSCRIPT DOCUMENT DOC QUERY QUESTION TOPIC ANSWER   (compare in upper case)
QPH        = /"(<[^>"]{1,40}>|\{[^}"$]{1,40}\}|\[[^\]"]{1,40}\])"/g
SAFE_PH    = <room dir> <room path> <run_id> <quick run_id> <deep run_id> <slug> <claim id>
ARGS       = /\$ARGUMENTS\b/
PH         = /<[^>\n]{1,60}>|(?<!\$)\{[^}$\n]{1,60}\}|\[[^\]\n]{1,60}\]/g       a placeholder, with or without quotes
KEYWORD    = /display-name|words|text|answer|question|topic|context|venture_name/i
FILE_PH    = /\.(json|txt|md)$/i                                           tested on the text inside the placeholder
```

- Class P1 (strict, 0 allowed): on a shell line, a QVAR match whose name is in TEXT_NAMES. Measured today: 1 hit, references/personality/agent-operations.md line 63.
- Class P2 (ratchet with counts): on a shell line, a QPH match that is not in SAFE_PH. One entry is the pair (file, placeholder) with its count of occurrences. Measured today: 43 occurrences, 38 pairs. Tasks 4 to 6 remove 22 pairs (10 pairs in 7 command files, their 10 mirror pairs, 2 pairs in skills/conversation-mode/SKILL.md). Measured on the clone after every text edit of this plan: 16 pairs, 16 occurrences, each pair 1 time. They are: commands/admin.md `[name]`; commands/new-project.md `<remote_url_or_empty>`; commands/publish.md `{domain}`; commands/rooms.md `<existing_remote>`, `<mode>`, `<new_setting>`, `<remote>`, `<remote_url_or_empty>`; and the same 8 placeholders in the 4 mirrors skills/admin, skills/new-project, skills/publish, skills/rooms. An unknown pair fails. A count above the pinned count fails. A pair that is gone prints a note.
- Class P3 (ratchet with counts): a shell line that matches ARGS. One entry is the file with its count of lines. Measured today and after every text edit: 38 lines in 32 files: 2 lines in each of commands/doctor.md, commands/jtbd.md, commands/memory.md and their 3 mirrors; 1 line in each of the 26 other files. An unknown file fails. A count above the pinned count fails.
- Class P4 (strict, 0 allowed): on a shell line that holds `scripts/`, a PH match whose inner text matches KEYWORD and does not match FILE_PH. The placeholder can have quotes or no quotes. Measured today: 24 hits (12 of the 15 dangerous lines and their 12 mirror lines). Measured after every text edit: 0 hits. A file placeholder is not counted: commands/research.md lines 423 and 464 hold `<question-set.json>`, a file path.
- Class P5 (ratchet with counts): 6 command fragments that the classes P2 to P4 do not see, each a value that the person gives or a name, on a command line with no quotes around the placeholder. One entry is the pair (file, fragment) with the count 1. Measured: 12 entries (6 command files and their 6 mirrors), 12 lines. A file of the scanned folders that holds a fragment and is not in the list fails. A count above the pinned count fails. The fragments:
  - `build-new-surface.cjs" --from-expert <surname|nodeId>` in commands/skill.md and skills/skill/SKILL.md: a surname or a node id from `$ARGUMENTS`.
  - `build-new-surface.cjs" --check --kind skill --name <expert>` in the same 2 files: an expert name.
  - `stamp-connections.cjs" --pair "<A>|<B>"` in commands/find-connections.md and its mirror: 2 framework names in one quoted string.
  - `mindrian-tools.cjs" room linkify {room-name if provided}` in commands/room.md and its mirror: a room name that the person typed.
  - `mindrian-tools.cjs" vault {room-arg} {--path <dir> if provided} {--mode <value> if provided}` in commands/vault.md and its mirror: a room name, a folder path and a mode.
  - `persona-override.cjs set <role>` in commands/persona.md and its mirror: a role name.
- After every text edit: 881 shell lines, P1 has 0 hits, P4 has 0 hits.
- The new lines name a file as `"<dir>/words.txt"`. That is not a QPH match (the quote does not close after `>`), and the placeholder `<dir>` holds no keyword. So the classes P2 and P4 do not count the new lines.
- The other quoted shell variables on shell lines are paths or ids (12 names, 64 occurrences today: ROOM_DIR, ROOMS_HOME, DRAFT, ARTIFACT_PATH, room_path, audio_path, meeting_id, STUB_PATH, SUMMARY_PATH, SCRATCHPAD_DATA, PWD, NEW_FILE_PATH). The fixed command of the private directory adds the name `d`, which is a path. They are not in a class.
- A general rule for every placeholder with no quotes was measured and not chosen: it finds 300 pairs on 345 lines that call a plugin script, and most are paths, ids and flags. The repair of that set is not in this quick.

## New text (exact)

Rule for every entry: replace one line with one line. Keep the indentation that the block shows. Do not edit frontmatter. The line count of each file stays. Each text below was applied to a clone of origin/main by a script that read it from this section, and then measured (see "Measured effect of the text edits").

In the lines of Tasks 4 to 6 the mark `<dir>` is the path of a new private directory. One flow makes one directory, with the fixed command that the lines hold, and removes it at the end. The rule and its reason are in the section "The one rule for the text files".

### Task 3 (F2, F3, F12, F14, F16 and the 2 twins)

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

commands/find-analogies.md, line 184 (the line names the registered tool, not the pattern name `brain_search_semantic`):
```
3. Call `mcp__mindrian-brain__brain_search` with a generic domain handle only as `query` (the TRIZ parameter names, or one to three plain keywords that name a field); when no generic handle exists, ask the person and send nothing
```

pipelines/analogy/03-search.md, line 58 (the twin of find-analogies line 184):
```
2. **mcp__mindrian-brain__brain_search**: Vector search with a generic domain handle only as `query` (the TRIZ parameter names, or one to three plain keywords that name a field); when no generic handle exists, ask the person and send nothing
```

commands/whitespace.md, line 527. Replace only the 2 sentences "No user-specific strings are ever sent to Semantic Scholar or Brain in this pipeline. The query keywords are extracted from local artifact titles and framework names, sent to the public Semantic Scholar API over HTTPS, and the returned abstracts stay on disk in the room." with:
```
Nothing in this pipeline goes to the Brain. Semantic Scholar does receive words from this room: the searches are built from the titles and section names of the room's artifacts and from framework names, and when no keyword is found the room folder name is used. Nothing is sent until the navigator approves the exact search list (Step 0 of `external`). The searches go to the public Semantic Scholar API over HTTPS, and the returned abstracts stay on disk in the room.
```

commands/file-meeting.md, line 786. Replace only the bold sentence at the start of the line (`**4. Nothing files until the navigator confirms.**`):
```
**4. No artifact files until the navigator confirms; the claims are already saved as proposed.**
```

references/meeting/filing-protocol.md, line 192 (the twin; the MCP `meeting` tool returns this file). Replace only the bold sentence (`**Nothing files without the navigator confirming.**`); the list mark before it and the words `Every claim is born` after it stay:
```
**No artifact files until the navigator confirms; the claims are already saved as proposed.**
```

commands/update.md, line 39 (the whole line):
```
This was confirmed by a field report on 2026-04-26 -- and matches multiple known Claude Code issues (#11357, #12457, #14815, #17832).
```

tests/test-363-command-contract.cjs, leg P1, the branch for `whitespace` and `## Subcommand: external` (lines 249 to 256). After the call `.replace(' external --approve TOKEN', ' external')` add 1 more call in the same chain, with a 2-line comment above it (quick 261127-bnd, F12: the 2 base sentences were false; everything else stays byte for byte):
```
.replace(<the new text of whitespace.md line 527, as one string>, <the 2 old sentences, as one string>)
```

### Task 4 (shell lines: scripts/create-speaker-profile, scripts/research-speaker and scripts/room-registry)

commands/file-meeting.md, line 316:
```
Write the speaker's role and display name, each on one line, to files in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/speaker-role.txt` and `<dir>/speaker-name.txt`, each with the Write tool; a role or a name never goes on a command line. Then run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/create-speaker-profile" <room_dir> <speaker-slug> --role-file "<dir>/speaker-role.txt" --name-file "<dir>/speaker-name.txt"`. Then remove that directory, also when the person declines.
```

commands/file-meeting.md, lines 1204, 1206 and 1211 (the research step; the first 2 lines are between the approval markers):
```
2. Show the exact searches first. Write the speaker's display name and the project context to files in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/speaker-name.txt` and `<dir>/project-context.txt`, each with the Write tool; a name or a context never goes on a command line. Run: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/research-speaker" <room_dir> <speaker-slug> --name-file "<dir>/speaker-name.txt" --context-file "<dir>/project-context.txt" --list-queries`. It prints the 3 searches and an approval token, and it sends nothing.
4. After yes, run: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/research-speaker" <room_dir> <speaker-slug> --name-file "<dir>/speaker-name.txt" --context-file "<dir>/project-context.txt" --approve <token>`. A search that looks like it holds a credential is refused before it is sent, and each search that is sent gets one line in the room's audit record.
7. If confirmed, run: `bash "${CLAUDE_PLUGIN_ROOT}/scripts/research-speaker" <room_dir> <speaker-slug> --name-file "<dir>/speaker-name.txt" --context-file "<dir>/project-context.txt" --approve <token> --apply` (the same token as step 4). Then remove that directory, also when the person declines.
```

commands/new-project.md, line 297 and line 300:
```
**Room registration:** After creating the directory structure, write the venture name and the venture stage, each on one line, to files in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/venture-name.txt` and `<dir>/venture-stage.txt`, each with the Write tool; a name or a stage never goes on a command line. Register the room with the command below. Then remove that directory, also when the person declines.
bash "${CLAUDE_PLUGIN_ROOT}/scripts/room-registry" create <slug> "<slug>" --name-file "<dir>/venture-name.txt" --stage-file "<dir>/venture-stage.txt"
```

commands/rooms.md, line 243 and line 245:
```
Write the venture name, on one line, to a file in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/venture-name.txt`, with the Write tool; a name never goes on a command line. Run the command below (the stage is `Pre-Opportunity`, the default of the script). Then remove that directory, also when the person declines.
bash "${CLAUDE_PLUGIN_ROOT}/scripts/room-registry" create <slug> "<slug>" --name-file "<dir>/venture-name.txt"
```

### Task 5 (shell lines: scripts/claim-checks.cjs, scripts/room-question.cjs, scripts/rs-experts-command.cjs)

commands/room.md, lines 315, 318, 346, 352, 372, 375, 453, 457, 459 and 462:
```
Write the claim id or the words, exactly as given, to a file in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/words.txt`, with the Write tool; the words never go on a command line. Run the command below. Then remove that directory, also when the person declines.
node "${CLAUDE_PLUGIN_ROOT}/scripts/claim-checks.cjs" show --room "<room path>" --words-file "<dir>/words.txt"
Same as the `claim` subcommand: write the claim id or the words, exactly as given, to a file in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/words.txt`, with the Write tool; then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/claim-checks.cjs" show --room "<room path>" --words-file "<dir>/words.txt"`, resolve ambiguity the same way (AskUserQuestion over up to 4 candidates), and use the same not-found 3-line error. Keep the directory for Steps 3 and 5; when the flow stops here, remove it.
1. Ask in plain text: "What did you check it against?" (a document, a field note, a person, a source). Write the answer, exactly as given, to `<dir>/against.txt` in the private directory of Step 2, with the Write tool; the answer never goes on a command line. The file becomes `--against-file`.
Run the command below. Then remove that directory, also when the person declines.
node "${CLAUDE_PLUGIN_ROOT}/scripts/claim-checks.cjs" record --room "<room path>" --claim "<claim id>" --against-file "<dir>/against.txt" --against-kind <kind> --rung <N> --method <method> --result <result>
2. Take the officer's question text exactly as written after `set`. If none was given, ask in plain text: "What is the question this room's work serves?" Write the text, unchanged, to a file in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/question.txt`, with the Write tool; the text never goes on a command line.
   node "${CLAUDE_PLUGIN_ROOT}/scripts/room-question.cjs" set --room "<room path>" --origin <id> --based-on <current version, omitted when there is none> --text-file "<dir>/question.txt"
5. Branch on the result. When the flow has ended (recorded, cancelled or stopped), remove that directory, also when the person declines. The branches:
     - On "Write what it got wrong": ask in plain text "In your own words: what did the old question get wrong?", write the answer VERBATIM to `<dir>/account.txt` in the same private directory with the Write tool, and re-run Step 4.4 with `--account-file "<dir>/account.txt"` (the words never go on a command line; never compose, shorten or polish them; if the officer typed the answer into the card's free-text field, that text is the account).
```

commands/rs-experts.md, line 93:
```
- **CLI:** write the topic to a file in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/topic.txt`, with the Write tool; the topic never goes on a command line. Then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/rs-experts-command.cjs" --topic-file "<dir>/topic.txt" [--limit N] [--json]`; it reads `MINDRIAN_ROOM` or the current directory. Then remove that directory, also when the person declines.
```

### Task 6 (shell lines: scripts/mindrian-tools.cjs, scripts/close-loop.cjs, scripts/dominant-design-research.cjs)

skills/conversation-mode/SKILL.md, line 160 and line 162 (a hand-written skill; no generator writes it):
```
3. If user confirms, write this JSON to a file in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/opportunity.json`, with the Write tool; the words never go on a command line: `{"problem":"<extracted>","mirror_solution":"<extracted>","domain":"<detected>","evidence":"conversation with user","source_framework":"conversation","knight_position":"uncertainty","confidence":0.5}`. Run the command below. Then remove that directory, also when the person declines.
   node "${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?MindrianOS install root not found. Set MINDRIAN_OS_ROOT (see lib/core/active-plugin-root.cjs) or run from Claude Code.}}/scripts/mindrian-tools.cjs" bank-opportunity --file "<dir>/opportunity.json"
```

commands/bono.md, line 135:
```
Write a JSON object with the one key `topic` (its value is the topic text) to a file in a new private directory outside the room and the repository (run `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }` and use the path that it prints as `<dir>`; only the user can read it): `<dir>/topic.json`, with the Write tool; the topic never goes on a command line. Then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/close-loop.cjs" version-log --room <roomDir> --topic-file "<dir>/topic.json"`. It prints the chain newest first and names any same-topic conclusion left off the chain. It writes nothing. Then remove that directory, also when the person declines.
```

commands/dominant-designs.md, line 163 and line 166 (the header file goes in the scratch folder that the command already has):
```
Ask: "File this to competitive-analysis?" first. On yes, write a JSON object with the keys `room_label` (the room name) and `stage` (the venture stage) to `<scratch>/header.json` with the Write tool, then run:
node "${CLAUDE_PLUGIN_ROOT}/scripts/dominant-design-research.cjs" file-pack --pack <scratch> --room <room dir> --domain-slug <slug> --date <YYYY-MM-DD> --header-file <scratch>/header.json
```

### Task 7 (F17: the first input)

references/personality/agent-operations.md, lines 63, 64 and the first bullet at line 69:
```
   - **In every session, the terminal included:** call the MCP tool `detect_dual_path` with the input as its `text` argument (registered in `lib/mcp/tools/dual-path.cjs`).
   - **Never put the person's input, or any pasted text, on a shell command line**, as an argument or inside quotes: a shell runs `$(...)` and backticks that pasted text holds. When the tool is not available, do not classify: ask the fallback question of the ambiguous path below.
     - Call the MCP `extract_shallow` tool (a pure parse that writes nothing; it wraps `lib/core/shallow-doc-parser.cjs`; decision D-354-SYS05, `lib/mcp/tools/dual-path.cjs`), never a shell command with the pasted text; it returns an in-memory `{ user, venture, claims }` object (1 user + 1 venture + 1-3 claims) and nothing lands in room.db yet.
```

Fixed answer lines in code:
- ADMIN_NOT_AVAILABLE_LINE: `Not available here: this server does not run the admin command and does not return its text. Nothing ran and nothing changed.`
- graph-query, reasons `not_a_read_statement` and `read_only`: `graph-query reads only. Nothing was changed. Send one SELECT, WITH or EXPLAIN statement.`
- graph-query, reason `room_db_missing`: `This room has no graph database yet. Nothing was created.`
- rs-explain summary note for a bundle with a Cypher text, no SQL text and no Brain query: ` (not answered from this room: run /mos:rs-experts "<topic>" for a local expert search)`
- intel-pipeline stage disclosure when no gateFn is supplied: `no approval gate was supplied; nothing was fetched and nothing was written`

## The file inputs of the 9 scripts (exact contract; Tasks 4 to 6)

One rule for all 15 lines: the model writes the text to a file with the Write tool, and the command line holds the file path only. Each script keeps its old argument form, because tests and library code call it with an argument array and no shell.

Read rule for a text file (scripts 3 to 5): a regular file, at most 65536 bytes, read as UTF-8, one byte order mark removed, one line break at the end removed. A file that is absent, not readable, too large or empty is refused, and nothing is written.

| # | Script and call | New input | Refusals (nothing is written, nothing is sent) |
|---|-----------------|-----------|-----------------------------------------------|
| 1 | scripts/research-speaker `<room_dir> <speaker-slug> --name-file <file> --context-file <file> [--list-queries] [--approve TOKEN] [--apply]` | File form when argument 3 starts with `--`. Both flags are required. The text is the file content; each line break becomes a space; the ends are trimmed. | A flag with no readable file, or with an empty text: stderr holds `ERROR:` and the flag name; exit 1; before the node check and before any search. |
| 2 | scripts/room-registry `create <name> <path> --name-file <file> [--stage-file <file>]` | The text is the first line of the file, with a carriage return at its end removed. Without `--stage-file` the stage is `Pre-Opportunity`. | No readable file, or an empty first line: the 3-line error block of the script on stderr (the first line names `--name-file` or `--stage-file`); exit 1; before `_registry_leak_guard` and before `ensure_registry`. |
| 3 | scripts/claim-checks.cjs `record ... --against-file <file>` and `show ... --words-file <file>` | The read rule. `--against-file` gives the `against` value of `record`. `--words-file` gives the claim id or the words of `show`. | `--against` together with `--against-file`; positional words together with `--words-file`; a refused file: the usage text and a line that names the flag; exit 2. |
| 4 | scripts/room-question.cjs `set ... --text-file <file>` and `--account-file <file>` | The read rule. `--text-file` gives the question text; `--account-file` gives the account. | Positional words together with `--text-file`; `--account` together with `--account-file`; a refused file: the usage text and a line that names the flag; exit 2. |
| 5 | scripts/rs-experts-command.cjs `--topic-file <file> [--limit N] [--json]` | The read rule, then trim. | A positional topic together with `--topic-file`, or a refused file: `printError` with a text that names `--topic-file`; exit 1. |
| 6 | scripts/mindrian-tools.cjs `bank-opportunity [roomDir] --file <file.json>` | The file holds the JSON object (at most 65536 bytes, one byte order mark removed). | No readable file, or a text that is not JSON: `error(...)` with a text that names `--file`; exit code not 0. |
| 7 | scripts/close-loop.cjs `version-log --room <dir> --topic-file <file.json>` | The file holds a JSON object with the key `topic` (a string that is not empty). Read it with the existing `readInput(file, 'topic')`. | `--topic` together with `--topic-file`, or none of the 2: a usage error, exit 2. The refusals `topic_too_large`, `topic_unreadable`, `topic_not_json` (from `readInput`) and `topic_missing`: exit 1. Add the 4 reasons to `REFUSAL_REASONS`. |
| 8 | scripts/dominant-design-research.cjs `file-pack ... --header-file <file.json>` | The file holds a JSON object with the optional strings `room_label` and `stage`. They set the first line of the report, as `--room-label` and `--stage` do. | A file that is not readable or not a JSON object, or `--header-file` together with `--room-label` or `--stage`: code 2 with a text that names `--header-file`; checked before `filePack` runs. |
| 9 | scripts/create-speaker-profile `<room_dir> <speaker-slug> --role-file <file> --name-file <file>` | File form when argument 3 starts with `--`, in the path after the import branch (the import form `--layout=import` is not changed). Both flags are required. Each text is the first line of its file, with a carriage return at its end removed. The role then goes through the existing list of 12 roles. | A flag with no readable file, or with an empty first line: stderr holds `ERROR:` and the flag name; exit 1. A role that is not in the list: the error of today; exit 1. Both before any folder is made. |

## The one rule for the text files (every platform)

1. Make one new private directory for the flow with this fixed command, and use the path that it prints: `d=$(mktemp -d) && { cygpath -m "$d" 2>/dev/null || printf '%s\n' "$d"; }`. The command holds no text of the person. `mktemp -d` makes a directory with a random name that only the user can read. The directory is outside the room and outside the repository.
2. Write each text to a file in that directory with the Write tool, at the printed path.
3. Give the same printed path to the script, in double quotes.
4. Remove the directory when the flow ends, also when the person declines.

Why the Write tool, and not a here-document in the shell: the Write tool has no injection route. A here-document puts the text inside the shell command. A line of the text that equals the end mark closes the here-document, and the shell runs the lines after it. A quoted end mark does not stop that. With the Write tool the text is a parameter of the tool; no shell reads it; so no part of the text can become a command. The shell reads only the path, and a fixed command printed the path.

Why the command prints the path in 2 ways: the shell and the Write tool must name the same directory. On Linux, macOS and WSL the path of `mktemp` is correct for both. In Git Bash on Windows the path of `mktemp` starts with `/tmp`, and the Write tool does not read that form; `cygpath -m` prints the same directory as a drive path with forward slashes, which both read. Where `cygpath` does not exist, the command prints the path of `mktemp`. UNVERIFIED: the planner ran the command on Linux only. Git Bash on Windows is a record for the Desktop check of the owner.

Why a private directory, and not the shared temp folder: a file in the shared temp folder has a name that another program can guess, the default mode, and no removal (plan check r2).

Exception: commands/dominant-designs.md already has a scratch folder outside the room (lines 101 to 105), and its files hold the research pack of the same flow. The header file goes there. The mode and the name of that folder are in "Observed during planning".

## What rs-explain answers after the change

- "Reverse salients in my <name> room" and the discovery history: from the SQL leg on the view `rs_discoveries` of the room's own room.db. The room is `MINDRIAN_ROOM` or the current folder.
- "Experts on <topic>": 0 rows, the fallback explanation, and the summary note that names `/mos:rs-experts`.
- The 2 methodology questions and an unknown question: the fallback text, as today (the translator emits no Brain query).
- The script makes 0 network calls for every question that the translator of today can build.

## Pins and baselines (measured on origin/main, 88c8306e7)

Existing pins that move (exactly 2 assertion sets):
- lib/memory/test-rs-explain-command.cjs test T3. Reason: it pins the removed leg. New values: the record name is `T3 a cypher-only bundle makes no remote call (Cypher leg removed, quick 261127-bnd)`; the explain mock asserts `query_results._cypher_degraded === undefined` and `query_results._cypher_error === undefined` and returns `Mapped 0 experts in this room. Run /mos:rs-experts for a local expert search.`; the brain mock `query` counts its calls and the test asserts the count is 0; the stdout assertion changes from `/Aura offline|Tier 0|rs-fetch/i` to `/rs-experts/`; the header comment for T3 (lines 30 to 33) states the new behaviour. The suite line stays `6/6 passed`. The assertions exit code 0, non-empty stdout and T6 stay as they are.
- tests/test-363-command-contract.cjs leg P1. Reason: P1 compares the section `## Subcommand: external` of commands/whitespace.md byte for byte with a base commit, and the false sentence of F12 is in that section. Measured on the clone: with the new sentence and no allowance the test changes from `PASS: 5 FAIL: 3` to `PASS: 4 FAIL: 4` (P1 turns red); with the allowance of "New text (exact)" the result is `PASS: 5 FAIL: 3` again. The allowance replaces exactly the new text by exactly the 2 old sentences before the compare; every other byte of the section stays pinned. The same leg already has 2 allowances of this form (plan 386-05). The legs P2, P3 and P7 are red before and stay red.

Pins that do NOT move (the plan forbids the edits that would move them):
- tests/fixtures/267/wire-snapshot-zod3.json, tests/fixtures/267/wire-snapshot-zod4.json, tests/fixtures/384-s7-tools-list-golden.json and the AFTER block of tests/test-270-tool-schema-budget.cjs (`toolCount: 76`, `totalDescBytes: 37764`, `totalSchemaBytes: 47835`, `totalBytes: 85599`, `approxTokens: 21400`). Reason: they hold the tool list (name, title, description, input schema), not answer text. F7 and F10 change answer text only. The enum `ORCHESTRATION_COMMANDS`, `ALL_TOOL_COMMANDS`, every tool description and every `describe` string stay byte-identical.
- If the owner later wants the word "admin" out of the orchestration description or the enum, the 3 fixtures and the AFTER block move. Slice PH of 405-MCP-PARITY-DESIGN.md already regenerates them for the same description (H6), so that change belongs there (`SPEED384_WRITE_GOLDEN=1 node tests/test-384-s7-mcp-start.cjs parity` writes the 384 golden).
- The substrate baseline count stays 202. `FROZEN_SHA.POST_GATE_HANDOFF` of tests/test-359-prose-budget.cjs stays. The 12 frozen entries of leg D7h of tests/test-3696-operation-doctrine.cjs stay.
- data/command-registry.json, data/connector-registry.json, data/brain-orchestration-projection.json and data/harness-manifest.json stay byte-identical (no frontmatter edit).

New pins (added by the new tests): the 5 fixed answer lines above; `READ_STATEMENT_KEYWORDS` has exactly 3 entries; the P2 list has 16 pairs, the P3 list has 32 files and the P5 list has 12 entries, each entry with its count (ratchet: an unknown entry fails; a count above the pin fails; an entry that is gone prints a note); the classes P1 and P4 have 0 hits; the exact new instruction lines of Tasks 4 to 6.

Baselines, measured on the clone of origin/main with the sandbox of the verify commands. Tests that pass:
- The findings: lib/memory/test-rs-explain-command.cjs `6/6 passed`; tests/test-223-intel-pipeline.cjs `39 passed, 0 failed`; tests/test-265-intel-roster-fan.cjs `24 passed, 0 failed`; tests/test-quick-260910-dk1-intel-pipeline-lens-contract.cjs `34 passed, 0 failed`; tests/test-tool-router-grouped-reference.cjs `ALL PASS`; tests/test-205-surface-fence.cjs `20 checks passed`; tests/test-311-admin-visibility.cjs `GREEN`; tests/test-kwl-meeting-mcp-honesty.cjs `37 passed, 0 failed`; tests/test-rooms-open-actually-switches.cjs `10 passed, 0 failed`; tests/test-395-room-isolation.cjs `12 passed, 0 failed`; tests/test-400-3-room-db-opener.cjs `17 passed, 0 failed`; tests/test-sqlite-battle.cjs exit 0; lib/memory/index-artifact-transaction.test.cjs exit 0; lib/memory/lazygraph-rs-discoveries-view.test.cjs exit 0; tests/test-substrate-contract.cjs `10 passed, 0 failed`; tests/test-270-tool-schema-budget.cjs `5 passed, 0 failed`; tests/test-3692-four-commands.cjs `PASS: 13 FAIL: 0`; tests/test-265-file-meeting-gates.cjs `4 passed, 0 failed`; tests/test-386-semantic-scholar-approval.cjs exit 0; tests/test-363-baseline.cjs `PASSED=7 FAILED=0`; tests/test-update-restart-cue.cjs `29 passed, 0 failed`; tests/test-341-update-collapsed.cjs `PASS=8 FAIL=0`; tests/test-354-extract-shallow-contract.cjs `PASS (15 checks)`; tests/test-356-larry-contract.cjs `PASS (13 checks)`; tests/test-chain-executor-part8-leak.cjs `PASS`; tests/test-larry-handoff-seam.cjs `PASS (6/6)`; tests/test-115-persona-variants.sh `7/7 PASSED`.
- The scripts of the shell lines: tests/test-386-research-speaker-approval.cjs exit 0; tests/test-261030-eo7-research-speaker-apply-context.cjs `research-speaker-apply-context: ALL PASS`; tests/test-261030-eo7-research-speaker-urlencode.cjs `research-speaker-urlencode: ALL PASS`; tests/test-386-web-path-gate.cjs `All web path gate arms passed`; tests/test-36925-rid-registry-relative-path.cjs `5 passed, 0 failed`; tests/test-36925-rid-repair.cjs `17 passed, 0 failed`; tests/test-204-room-chooser.cjs `49 assertions passed`; lib/memory/statusline-active-room-write.test.cjs `7/7 tests passed`; tests/test-phase-56.sh `12 passed, 0 failed`; tests/test-127.2-04-windows-path-and-update-activation.sh `9 / 9 PASS`; tests/test-358-b1-cli.cjs `28 passed, 0 failed`; tests/test-358-b1-separation.cjs `4 passed, 0 failed`; tests/test-358-b1-refile.cjs `11 passed, 0 failed`; tests/test-358-b2-cli.cjs `16 passed, 0 failed`; tests/test-358-b2-persistence.cjs `33 passed, 0 failed`; tests/test-358-b2-core.cjs `passed=18 failed=0`; tests/test-358-b2-routing.cjs `41 passed, 0 failed`; tests/296-rs-experts-degrade.test.cjs exit 0; tests/test-rs-experts-find-mcp.cjs `rs experts find MCP: PASS`; tests/test-200-local-tier0.cjs `PASS test-200-local-tier0`; tests/test-261006-0hl-close-loop-cli.cjs `passed=13 failed=0`; tests/test-223-close-loop.cjs exit 0; tests/test-223-supersedes-chain.cjs exit 0; tests/test-348-one-supersession-door.cjs exit 0; tests/test-361-cli.cjs `All test-361-cli.cjs legs passed.`; tests/test-361-filing.cjs `All test-361-filing.cjs legs passed.`; tests/test-361-command-contract.cjs `PASSED=20 FAILED=0`; tests/test-361-agent-contract.cjs `PASSED (11 legs)`; tests/test-143.2-doctrine-presence.cjs exit 0; tests/test-227-frontdoor-restraint.cjs exit 0; tests/test-204-ignite-wiring-grep.cjs exit 0; tests/test-400-3-honest-status.cjs `15 passed, 0 failed`; lib/memory/post-write-triple.test.cjs `9/9 passed`.

Tests that are red BEFORE this quick. Do not repair them here. Their result must not change: lib/memory/test-rs-nl-to-query.cjs `14/16 passed (2 failed)`; tests/test-sqlite-ops.cjs `# pass 49`, `# fail 3`; tests/test-sqlite-concurrent.cjs `# pass 3`, `# fail 1`; tests/test-267-mcpv2-zod4-contract.cjs `RESULT: PASS=2 FAIL=2`; tests/test-363-command-contract.cjs `PASS: 5 FAIL: 3`; tests/test-359-prose-budget.cjs `16 passed, 2 failed`; tests/test-3696-voice-first-budget.cjs `PASS: 11 FAIL: 1`; tests/test-3696-operation-doctrine.cjs `PASS: 25 FAIL: 1`; tests/test-358-b2-part8.cjs `passed=6 failed=1`; tests/test-234-plugin-root-migrated.cjs `18 passed, 1 failed`; tests/test-273-substrate-baseline-honest.cjs exit 1 (202 measured, 204 documented); tests/test-209-declared-implies-wired.cjs exit 1; `node scripts/build-dist-bundles.cjs --check-stale` reports STALE (the bundle is from 2.0.0-beta.52). On origin/main `node scripts/build-harness-manifest.cjs --check` prints OK; it must still print OK at the end.

## Design choices (planner discretion)

- F1: remove the leg, do not guard it. A room question has a local answer; the remote server holds methodology only.
- F1: a bundle with a Cypher text and no SQL text gets the kind `fallback` and a note, not the "0 differential pairs" text of a room discovery.
- F3: the 2 rewritten search lines name the registered tool `mcp__mindrian-brain__brain_search`, not the pattern name `brain_search_semantic`. The other lines of those files that name a pattern as if it was a tool are not rewritten here (see "Observed during planning").
- F7: the read-only open is in `openGraph` as an option (the same DatabaseSync site; no new open site). The first-keyword rule is added because the probe proved that a read-only handle still runs `VACUUM INTO`. graph-ops runs the statement itself, so a refused write gives a typed result; `lazygraph.queryGraph` and its other callers do not change. A statement error that is not a read-only refusal keeps the result of today (`success: true`, 0 rows).
- F7: PRAGMA statements are refused. The tool help text gives the schema, so the model does not need them.
- F10: the fixed line is the answer on every surface, the CLI included, because lib/mcp has no identity check on any surface. The line gives no pointer to the hidden command.
- F16: the cohort label leaves with the name. A field report needs no cohort.
- F17: no CLI path stays. The MCP tool is the path in every session; the fallback is a question, not a shell command.
- Shell lines: a file input on the script, not an MCP tool. Reason: the script change has a deterministic red test, and the command keeps its output and its room rule. The MCP tools `claim_verify`, `question_set`, `rs_experts_find` and `room_create` exist, but they need a bound session and they answer in another form; a move to them is a behaviour change, not a narrow fix.
- Shell lines: a file path flag, not standard input. Reason: it is the pattern that 2 scripts and 3 command files of the repository use today, and a redirect would add shell syntax to the instruction line.
- Shell lines: the Write tool writes the file, not a here-document. Reason: the Write tool has no injection route (see "The one rule for the text files").
- Shell lines: one private directory for one flow, made by `mktemp -d`, removed at the end. The instruction names each file by a fixed file name behind the mark `<dir>`, so no placeholder of a command line holds a word of the keyword list.
- Shell lines: a JSON file where the text must be exact or where the script reads JSON today (`bank-opportunity`, `version-log`, `file-pack`); a plain text file for a role, a name, an answer, a question, claim words and a topic (no escape rule for the model).
- Shell lines: the role of a speaker goes in a file too (plan check r2, edit C1), although the script accepts 12 values only: the check of the script runs after the shell has read the line.
- Shell lines: the old argument form of each script stays. The danger is the instruction line, not the script (probe).
- Shell lines: no shared helper module (the require list of scripts/room-question.cjs is pinned by tests/test-358-b2-cli.cjs case L13).
- Scan: class P4 is a keyword rule with 0 allowed, so a new line with a text placeholder fails with or without quotes. The classes P2, P3 and P5 pin a count for each entry, so one more line with a known entry fails too.
- Scan: class P5 is a list of 6 fragments, not a general rule. A general rule for a placeholder with no quotes finds 300 pairs today; that set is hygiene work.
- The lower classes stay under the ratchet, with these reasons. (1) The 19 `$ARGUMENTS` lines in 16 command files: the host puts there what the person typed after the slash command in the person's own session; those commands take flags and subcommand words, not a document, a transcript or a web result; a fix needs a new input contract in about 10 scripts and in the soft-alias runner. (2) The 8 placeholder pairs of class P2 in 4 command files (admin, new-project, publish, rooms) hold one value that the person gives or picks: a git remote address, a domain, a mode, a setting, a name in an operator command. (3) The 6 fragments of class P5 hold a name, a role, a mode or a path that the person gives. None of the 3 groups holds text from a transcript, from a pasted document or from the model. The ratchet fails on a new line of each group. The ratchet does not make an old line safe; see "Not in this quick".
- The acceptance roll-up runs in a temp home (plan check r2, edit C4), so the executor writes nothing in the home of the person. The cost is known: 20 of 25 points are watched (see "Base-green preflight").
- The frontmatter list `allowed-tools` of the command files still names `read_neo4j_cypher`, and the list of commands/rs-experts.md has no `Write`. The F1 codemod and its permission audit own that list. Do not edit it here.

## Limits (hard)

- No `--no-verify`. No `COMMIT_NO_VERIFY`. No merge, no rebase, no push, no `git stash`, no `git add -A`, no `git add .`, no `git commit -a`. Stage explicit paths, and commit with the same explicit paths after `--`.
- Work only in the worktree `$HOME/dev/MindrianOS-Plugin-bnd` on the branch `fix/261127-boundary`. Do not make, move or remove a worktree. Do not write in the worktree of work/405-desktop. Do not switch off a permission check or a path guard.
- Every test uses a temp HOME, a temp USERPROFILE, a temp MINDRIAN_HOME, a temp MINDRIAN_ROOMS_HOME and a temp room, set before the first require of plugin code and in the environment of every child process. No test writes to the live `~/.mindrian` or to a real room. No test opens a network socket: stub `globalThis.fetch`, set `MINDRIAN_BRAIN_URL` to `http://127.0.0.1:9` before brain-client loads, and put a stub `curl` first on PATH for every run of scripts/research-speaker (the form of tests/test-386-research-speaker-approval.cjs lines 44 to 45). A case that runs scripts/research-speaker first checks that `command -v curl` gives the stub; if not, the case fails and does not run the script.
- A payload of a shell-line test holds only the harmless command `touch <canary name>` with a relative name. Every child process of those tests has a temp folder as its working directory.
- Do not write the personal name of commands/update.md line 39 in a test, in a commit message, in the SUMMARY or in a report. The test matches a shape, not the name.
- Do not edit: any frontmatter; `ORCHESTRATION_COMMANDS`; `ALL_TOOL_COMMANDS`; a tool description; a zod schema; lib/core/rs-nl-to-query.cjs; lib/core/brain-client.cjs; lib/core/part8-egress-guard.cjs; lib/core/doctor/**; agents/larry-extended.md; tests/fixtures/**; scripts/check-substrate.cjs; scripts/check-schema-aliases.cjs; scripts/check-card-fire.cjs; scripts/on-stop; scripts/session-start; data/**; dist/**; r-and-d/**; package.json; npm-shrinkwrap.json; .planning/STATE.md; .planning/ROADMAP.md.
- Do not weaken an assertion of an existing test. The only existing tests that change are T3 and leg P1 (see "Pins and baselines").
- In lib/ and scripts/ files, do not add a line that the substrate guard counts: no second `openGraph(` line in a file, no `require('node:sqlite')`, no text `UPDATE nodes`, `DELETE FROM nodes`, `INSERT INTO edges` or the same for `edges` and `memory_event`.
- No em dash and no en dash in any file. No user name, no host name and no home path in a tracked file.
- Install no package. `npm ci --ignore-scripts` in Task 1 is the only npm command.
- Run the acceptance roll-up only with the temp home `doctor-home` of the gate (commands G1 and G3). Do not run it with the home of the session.
- Do not write, edit or fill a probe or a record of the section "Outside evidence". The main session makes them.
- End each commit message with the attribution lines that the system reminder of the executing session gives. Do not copy an attribution line or a model name from this plan.
- A failing check stops the task. Report it with the measured values. Do not change an assertion to fit. A subagent does not address the owner; it returns `NEEDS_HUMAN: <one question>`.

## Test output contract (all 9 new tests)

Node built-in modules only. A passing case prints 2 spaces, `ok`, 3 spaces, the case id, 1 space, the case name. A failing case prints 2 spaces, `FAIL`, 1 space, the case id, 1 space, the case name. A thrown error in one case is counted and the next case still runs. The last summary line is exactly `261127-bnd <group>: <p> passed, <f> failed`. Failure messages come after the summary. Exit 1 when a case fails, else 0. Remove every temp folder at the end, also after a failure.

Red log: before a fix, run the new test with the helper `sb` and save its output to `$Q/red/<group>.txt`. The verify command reads this file.

## The helper file of the verify commands (Task 1 writes it; exact content)

Task 1 writes this text with the Write tool to `.planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh` in the new worktree (git ignores it). Every verify command starts with `. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh`.

```bash
# Quick 261127-bnd: helpers for the verify commands. Source this file at the root of the worktree.
Q=.planning/quick/261127-bnd-boundary-fixes
SB=$(mktemp -d); trap 'rm -rf "$SB"' EXIT
# sbe <command...>: run the command with its own new temp home; each call gets a new one.
sbe() { local d; d=$(mktemp -d -p "$SB"); mkdir -p "$d/h/.mindrian" "$d/rooms"; env -u CLAUDE_ACTIVE_ROOM -u CLAUDE_CODE_SESSION_ID -u MINDRIAN_ROOM HOME="$d/h" USERPROFILE="$d/h" MINDRIAN_HOME="$d/h/.mindrian" MINDRIAN_ROOMS_HOME="$d/rooms" MINDRIAN_BRAIN_URL=http://127.0.0.1:9 "$@"; }
sb() { sbe node --no-warnings "$@"; }
# has <label> <fixed text> <command...>: the output of the command must hold the text.
has() { local l="$1" pat="$2" out; shift 2; out=$("$@" 2>&1); printf '%s\n' "$out" | grep -qF -- "$pat" || { echo "MISMATCH: $l (want: $pat)"; printf '%s\n' "$out" | tail -3; return 1; }; }
# ok <label> <command...>: the command must exit 0.
ok() { local l="$1"; shift; "$@" >/dev/null 2>&1 || { echo "MISMATCH: $l (exit $?)"; return 1; }; }
# no <label> <command...>: the command must exit with a code that is not 0 (a test that is red before).
no() { local l="$1"; shift; if "$@" >/dev/null 2>&1; then echo "MISMATCH: $l (exit 0, was red before)"; return 1; fi; }
# pfq <label> <test file> <pass> <fail>: the counters of a node:test file.
pfq() { local got; got=$(sb "$2" 2>&1 | grep -E '^# (pass|fail) ' | tr '\n' ' '); test "$got" = "# pass $3 # fail $4 " || { echo "MISMATCH: $1 (got: $got)"; return 1; }; }
# at <file> <line> <fixed text>: the line must hold the text.
at() { test "$(sed -n "$2p" "$1" | grep -cF -- "$3")" -eq 1 || { echo "ANCHOR MOVED: $1:$2"; return 1; }; }
# red <group> <passed> <failed>: the red log of the group must hold the expected summary line.
red() { grep -qxF "261127-bnd $1: $2 passed, $3 failed" "$Q/red/$1.txt" || { echo "RED LOG MISMATCH: $1"; tail -1 "$Q/red/$1.txt" 2>/dev/null; return 1; }; }
# green <group> <test file> <count>: the new test must pass every case.
green() { has "green $1" "261127-bnd $1: $3 passed, 0 failed" sb "$2"; }
# cm <subject start>: the id of the newest commit whose subject starts with the text.
cm() { git log -1 --format=%H --grep="^$1"; }
# files <commit> <path...>: the commit holds exactly these files.
files() { local c="$1"; shift; test -n "$c" && test "$(git show --name-only --format= "$c" | sort | tr '\n' ' ')" = "$(printf '%s\n' "$@" | sort | tr '\n' ' ')" || { echo "COMMIT FILE LIST MISMATCH"; git show --name-only --format= "$c" 2>/dev/null; return 1; }; }
# same <commit> <file>: the line count and the frontmatter of the file did not change in the commit.
same() { test "$(git show "$1^:$2" | wc -l)" -eq "$(git show "$1:$2" | wc -l)" && diff <(git show "$1^:$2" | awk '/^---$/{n++} n<2') <(git show "$1:$2" | awk '/^---$/{n++} n<2') >/dev/null || { echo "LINE COUNT OR FRONTMATTER MOVED: $2"; return 1; }; }
# sameall <commit> <file...>: `same` for each file. linesall <commit> <file...>: the line count only.
sameall() { local c="$1" f; shift; for f in "$@"; do same "$c" "$f" || return 1; done; }
linesall() { local c="$1" f; shift; for f in "$@"; do test "$(git show "$c^:$f" | wc -l)" -eq "$(git show "$c:$f" | wc -l)" || { echo "LINE COUNT MOVED: $f"; return 1; }; done; }
# base: the checks that every task repeats.
base() { has substrate 'Found 202 violation(s)' node scripts/check-substrate.cjs --baseline && ok mirrors node scripts/build-skill-mirrors.cjs --check && ok command-registry node scripts/build-command-registry.cjs --check && ok connector-registry node scripts/build-connector-registry.cjs --check && ok projection node scripts/build-orchestration-projection.cjs --check && has harness-manifest 'harness-manifest: OK' node scripts/build-harness-manifest.cjs --check; }
```

## Not in this quick, with the owner slice

- F4 futures: `runSignalResearch` fetches with no approval card. Needs an approval-token design. Owner slice: the futures repair of owner ruling OR-34 (a) (an entry point and an approval card for its web search).
- F5 rs-fetch: fetches and writes with no card. Needs an approval-token design. Owner ruling OR-34 (b) hides rs-fetch until it has a real entry point; the design goes with that work.
- F6 intelligence research in the chat: a web fetch with no card. Needs an approval-token design. Owner slice: slice PH of 405-MCP-PARITY-DESIGN.md, criterion H14 (in the chat the command answers the pointer to research_run and starts no web fetch).
- F9 the false completion step (`recordStep`): slice PH of 405-MCP-PARITY-DESIGN.md owns it (H1 to H4).
- F11 causal claim writer: route scripts/causal-to-graph.cjs through `writeClaimNode`. No owner slice is named yet.
- F13 wiki editor confirm: owner rulings OR-35 and OR-36 remove `/mos:wiki` from the command set; the confirm step goes with the working-set design.
- F15 scheduled-tasks: the examination did not confirm a defect. Nothing to plan.
- Shell lines, the lower classes: the 19 `$ARGUMENTS` lines in 16 command files (class P3), the 6 lines with 8 placeholder pairs in commands/admin.md, commands/new-project.md, commands/publish.md and commands/rooms.md (class P2), and the 6 lines of class P5 (commands/skill.md lines 88 and 101, commands/find-connections.md line 102, commands/room.md line 554, commands/vault.md line 117, commands/persona.md line 594), with their mirrors. They stay, with the reasons of "Design choices". The person can also paste text after a slash command; then pasted text is on the `$ARGUMENTS` lines. The ratchet of Task 7 stops a new line; it does not fix an old line.
- Owner of the repair of the lower-class lines (classes P2, P3 and P5): Phase 401 hygiene, after F1. The rule of that repair is the rule of this quick: text goes in a file in a private directory, the command line holds the path.
- graph-query has no time limit and no row limit (plan check r2, a warning outside the goal of F7): a recursive WITH statement can keep the server busy. No owner slice is named yet.
- The list `allowed-tools` of commands/rs-experts.md has no `Write`. Until the F1 permission audit adds it, the host can ask the person before it writes the topic file.
- A personal name also occurs in other tracked files, some shipped by npm (scripts/self-update, scripts/migrate-stale-user-settings.cjs, scripts/power-demo-prompt.md, CHANGELOG.md) and in docs and test fixtures. This quick fixes commands/update.md only. The owner decides the rest.

## Observed during planning (not planned here)

- dist/: 2 bundles (273 tracked files), generated from 2.0.0-beta.52 by scripts/build-dist-bundles.cjs. They hold the old text of the command files of this quick, and 2 copies of the personal name (dist/zed/.agents/skills/update/SKILL.md, dist/generic-claude-dir/.claude/skills/update/SKILL.md). dist/ is not in the npm package. A regeneration rewrites the whole bundle. The owner decides when.
- r-and-d/breakthrough-engines/engines/rs/rs-explain/scripts/rs-explain-command.cjs keeps the remote Cypher leg. r-and-d/ is not in the npm package.
- commands/grade.md line 74, commands/deep-grade.md line 74, commands/diagnose.md line 64 and commands/pipeline.md line 86 name `mcp__mindrian-brain__get_neo4j_schema`, a tool that does not exist.
- Lines that this plan does not rewrite name a query pattern of references/brain/query-patterns.md as if it was a tool: commands/compare-ventures.md line 85 (`brain_find_patterns`), commands/find-connections.md lines 85 and 92 (`brain_concept_connect`, `brain_cross_domain`), commands/find-analogies.md line 169 (`brain_analogy_search`), pipelines/analogy/03-search.md lines 57 and 59. references/brain/query-patterns.md line 13 and line 227 still name a Pinecone tool; Pinecone is retired.
- The orchestration description still says "handle admin" (see "Pins and baselines").
- rs-explain prints raw ROOM.md front matter inside the explanation; a question with no room name gives 0 rows (the slug comes from the words of the question, not from the room); the brain_ask leg cannot run.
- commands/graph.md line 122 tells the model to use the lazygraph functions from a shell; that path stays read-write.
- commands/new-project.md line 130 says the shallow parser "files 3-5 nodes"; the parser writes nothing (decision D-354-SYS05).
- agents/larry-extended.md line 172 names lib/core/dual-path-detector.cjs and no tool. The agent file has hash and budget pins; recommendation R6 of 405-LARRY-EXAM.md gives that line to Phase 401.
- commands/file-meeting.md puts `<room_dir>` and `<speaker-slug>` on a command line with no quotes; those are a path and an id that the model makes from a name. A slug must hold lowercase letters, digits and hyphens only; no script checks that before the shell reads the line.
- scripts/room-registry writes `venture_name:` and the name into the frontmatter of ROOM.md with no quoting, and scripts/create-speaker-profile writes `name:` the same way. In the argument form a name with a line break or a colon gives a frontmatter that a reader can misread. The file forms of Task 4 take the first line only.
- commands/dominant-designs.md line 104 makes its scratch folder with `mkdir -p` under the shared temp folder, with a name from the clock and the default mode, and no step removes it. commands/bono.md line 121 writes its payload file "to a temp file outside the room (the OS temp directory)". Both are older than this quick.
- The fixed command of the private directory is not proven in Git Bash on Windows (see "The one rule for the text files").

</context>

<tasks>

<task type="auto">
  <name>Task 1: Check the worktree, install, write the helper file, start the SUMMARY with the 4 points of OR-47, record the acceptance run and the baselines (no edit of a tracked file)</name>
  <files>(no tracked file; in the ignored folder Q: verify-prelude.sh, 261127-bnd-SUMMARY.md, doctor-home, doctor-before.txt, red)</files>
  <read_first>The sections "Execution facts", "The gate of this branch", "Base-green preflight", "Outside evidence", "Pins and baselines" and "The helper file of the verify commands" of this plan</read_first>
  <action>
Make no edit of a tracked file in this task.

Step 1, worktree and branch. Run `pwd`, `git branch --show-current` and `git rev-parse --short HEAD`. The working directory must be the worktree `MindrianOS-Plugin-bnd`. The branch must be `fix/261127-boundary`. `git rev-list --count origin/main..HEAD` must print 0. If one of them differs, stop and report; do not make a worktree and do not change the branch. Record the base commit for the SUMMARY. If the base is not 88c8306e7, continue: Step 6 decides.

Step 2, install. Run `npm ci --ignore-scripts`. Then `git status --porcelain --untracked-files=no` must print nothing. If package.json or npm-shrinkwrap.json changed, stop and report. Node must be v22.18.0 or later and `node -e "require('zod')"` must exit 0.

Step 3, folders and helper file. Make the folder `.planning/quick/261127-bnd-boundary-fixes/red`. Write the helper file `.planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh` with the Write tool, with the exact content of the section "The helper file of the verify commands". `git status --short` must not list these files (git ignores the folder).

Step 4, owner ruling OR-47, before the first edit. Start the file `.planning/quick/261127-bnd-boundary-fixes/261127-bnd-SUMMARY.md` with the section `OR-47, the 4 points for this build`. Answer for this build: (1) what a top professional in this field does here that the tasks do not ask for; (2) the rawest material that the build starts from (the code, a real run, a real record), in the place of a summary by another agent; (3) the methods and the tools; (4) what, other than the builder and the reviewer, shows that the result is right. For point 4 name the records of the section "Outside evidence". An answer does not make a task larger: a task that grows goes back to the main session.

Step 5, the acceptance run before the first edit (gate commands G0 and G1). Make the temp home `DH="$PWD/.planning/quick/261127-bnd-boundary-fixes/doctor-home"` with the folder `.mindrian` in it. Run `node scripts/doctor.cjs --acceptance` with `HOME`, `USERPROFILE` set to `DH` and `MINDRIAN_HOME` set to `DH/.mindrian`, with a timeout of 600 seconds, and save standard output and standard error to `.planning/quick/261127-bnd-boundary-fixes/doctor-before.txt`. Do not run it with the home of the session. Exit 1 is expected (5 points are red under a temp home); do not stop on it. The file must hold a line that starts with `Acceptance`. Record the summary line and the ids of the FAIL lines for the SUMMARY. Do not repair a red point.

Step 6, baselines and anchors. Run the verify command of this task. It checks the substrate count 202, the 5 generator checks, 2 tests that this plan pins by count, the 12 red-before results and 52 line anchors. If it does not print PREFLIGHT-OK, stop and report the lines `MISMATCH` or `ANCHOR MOVED` with the measured values. Do not continue with a different baseline: the facts of this plan were measured on these values.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
test "$(git branch --show-current)" = fix/261127-boundary \
&& test "$(git rev-list --count origin/main..HEAD)" -eq 0 \
&& test -z "$(git status --porcelain --untracked-files=no)" \
&& node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=18)?0:1)" \
&& ok zod node -e "require('zod')" \
&& base \
&& has rs-explain-suite 'suite: 6/6 passed' sb lib/memory/test-rs-explain-command.cjs \
&& has 270 '5 passed, 0 failed' sb tests/test-270-tool-schema-budget.cjs \
&& has rs-nl 'suite: 14/16 passed (2 failed)' sb lib/memory/test-rs-nl-to-query.cjs \
&& pfq sqlite-ops tests/test-sqlite-ops.cjs 49 3 \
&& pfq sqlite-concurrent tests/test-sqlite-concurrent.cjs 3 1 \
&& has 267 'RESULT: PASS=2 FAIL=2' sb tests/test-267-mcpv2-zod4-contract.cjs \
&& has 363-contract 'PASS: 5 FAIL: 3' sb tests/test-363-command-contract.cjs \
&& has 359 '16 passed, 2 failed' sb tests/test-359-prose-budget.cjs \
&& has 3696-voice 'PASS: 11 FAIL: 1' sb tests/test-3696-voice-first-budget.cjs \
&& has 3696-doctrine 'PASS: 25 FAIL: 1' sb tests/test-3696-operation-doctrine.cjs \
&& has 358-b2-part8 'passed=6 failed=1' sb tests/test-358-b2-part8.cjs \
&& has 234 '18 passed, 1 failed' sb tests/test-234-plugin-root-migrated.cjs \
&& no 273 sb tests/test-273-substrate-baseline-honest.cjs \
&& no 209 sb tests/test-209-declared-implies-wired.cjs \
&& at lib/core/intel-pipeline.cjs 318 'approved: true' \
&& at lib/core/graph-ops.cjs 209 'lazygraph.openGraph(roomDir);' \
&& at lib/mcp/tool-router.cjs 537 "'admin'" \
&& at lib/mcp/tool-router.cjs 1373 'graphOps.queryGraph(roomDir, queryStr)' \
&& at lib/mcp/tool-router.cjs 2180 'loadReference(pluginRoot, command)' \
&& at scripts/rs-explain-command.cjs 125 'brainClient.query(bundle.cypher' \
&& at commands/compare-ventures.md 93 'search_text' \
&& at commands/find-connections.md 86 'concept' \
&& at commands/find-analogies.md 184 'brain_search_semantic' \
&& at pipelines/analogy/03-search.md 58 'abstract function description' \
&& at commands/whitespace.md 527 'No user-specific strings' \
&& at commands/file-meeting.md 786 'Nothing files until' \
&& at references/meeting/filing-protocol.md 192 'Nothing files without' \
&& at commands/update.md 39 'confirmed in the field by' \
&& at tests/test-363-command-contract.cjs 253 'external --approve TOKEN' \
&& at references/personality/agent-operations.md 63 'USER_INPUT' \
&& at references/personality/agent-operations.md 64 'Desktop / Cowork' \
&& at references/personality/agent-operations.md 69 'CLI shell-out' \
&& at commands/file-meeting.md 316 '<speaker-role> <display-name>' \
&& at commands/file-meeting.md 1204 '<display-name> "<project-context>" --list-queries' \
&& at commands/file-meeting.md 1206 '<display-name> "<project-context>" --approve <token>' \
&& at commands/file-meeting.md 1211 '"<project-context>" --approve <token> --apply' \
&& at commands/new-project.md 297 'Room registration' \
&& at commands/new-project.md 300 '"<venture_name>" "<venture_stage>"' \
&& at commands/rooms.md 243 'Run:' \
&& at commands/rooms.md 245 '"<venture_name>" "Pre-Opportunity"' \
&& at commands/room.md 315 'Run:' \
&& at commands/room.md 318 '<id or words>' \
&& at commands/room.md 346 '<id or words>' \
&& at commands/room.md 352 'The answer becomes' \
&& at commands/room.md 372 'Run:' \
&& at commands/room.md 375 '--against "<answer>"' \
&& at commands/room.md 453 'exactly as written after' \
&& at commands/room.md 457 '"<question text>"' \
&& at commands/room.md 459 'Branch on the result:' \
&& at commands/room.md 462 '--account "<the officer' \
&& at commands/bono.md 135 '--topic "<topic>"' \
&& at commands/rs-experts.md 93 '"<topic>" [--limit N]' \
&& at commands/dominant-designs.md 163 'On yes, run:' \
&& at commands/dominant-designs.md 166 '--room-label "<room name>" --stage "<stage>"' \
&& at skills/conversation-mode/SKILL.md 160 'If user confirms, run:' \
&& at skills/conversation-mode/SKILL.md 162 "bank-opportunity '{" \
&& at scripts/create-speaker-profile 186 'DISPLAY_NAME="$4"' \
&& at scripts/research-speaker 77 'DISPLAY_NAME="$3"' \
&& at scripts/room-registry 447 'VNAME="${3:-My Venture}"' \
&& at scripts/claim-checks.cjs 25 'REQUIRED_RECORD_FLAGS' \
&& at scripts/claim-checks.cjs 243 "if (!args.ref) return usageError(['ref']);" \
&& at scripts/room-question.cjs 198 'if (!args.text)' \
&& at scripts/rs-experts-command.cjs 47 'if (!args.topic)' \
&& at scripts/mindrian-tools.cjs 743 "case 'bank-opportunity'" \
&& at scripts/close-loop.cjs 69 "'version-log': { allowed: ['room', 'topic']" \
&& at scripts/dominant-design-research.cjs 515 "roomLabel: flags['room-label']" \
&& grep -q '^Acceptance ' "$Q/doctor-before.txt" \
&& test -d "$Q/doctor-home/.mindrian" \
&& grep -q 'OR-47' "$Q/261127-bnd-SUMMARY.md" \
&& test -d "$Q/red" \
&& echo PREFLIGHT-OK
    </automated>
  </verify>
  <done>The worktree is MindrianOS-Plugin-bnd, the branch is fix/261127-boundary and it has 0 commits on top of origin/main. The install changed no tracked file. Node is v22.18.0 or later and zod loads. The helper file and the folder red exist. The SUMMARY starts with the 4 points of OR-47. doctor-before.txt holds the acceptance run before the first edit, made with the temp home doctor-home. The substrate count is 202, the 5 generator checks pass, the 12 red-before results equal this plan, and the 52 anchors are at their lines. The command prints PREFLIGHT-OK. No tracked file changed.</done>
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
Step 1, red test. Create tests/test-261127-bnd-rs-explain-local.cjs with the Write tool. Follow the "Test output contract" and the "Limits" of this plan. The group name is `rs-explain`. Header comment: quick 261127-bnd, finding F1, Canon Part 8, and the fact that `executeBundle` cannot run alone. Set HOME, USERPROFILE, MINDRIAN_HOME, MINDRIAN_ROOMS_HOME and `MINDRIAN_BRAIN_URL` (`http://127.0.0.1:9`) in the child before the first require of plugin code; delete `CLAUDE_ACTIVE_ROOM`, `CLAUDE_CODE_SESSION_ID` and `MINDRIAN_ROOM` first. Implement the 10 cases of the behavior block. Run the test and save the output to the red log `rs-explain.txt`. It must end with `261127-bnd rs-explain: 3 passed, 7 failed`; the red cases are D1, D3, D4, N1, S1, S2, S3. If the red set differs, stop and report.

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
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red rs-explain 3 7 \
&& green rs-explain tests/test-261127-bnd-rs-explain-local.cjs 10 \
&& has rs-explain-suite 'suite: 6/6 passed' sb lib/memory/test-rs-explain-command.cjs \
&& has rs-nl 'suite: 14/16 passed (2 failed)' sb lib/memory/test-rs-nl-to-query.cjs \
&& base \
&& ! grep -q 'brainClient\.query(\|_cypher_degraded\|_cypher_error\|aura_unreachable' scripts/rs-explain-command.cjs \
&& C=$(cm 'fix(quick-261127-bnd): rs-explain') \
&& files "$C" commands/rs-explain.md lib/memory/test-rs-explain-command.cjs scripts/rs-explain-command.cjs skills/rs-explain/SKILL.md tests/test-261127-bnd-rs-explain-local.cjs \
&& same "$C" commands/rs-explain.md \
&& echo TASK2-OK
    </automated>
  </verify>
  <done>The red log shows `3 passed, 7 failed`. After the fix the new test prints `10 passed, 0 failed` and the 89.5-05 suite prints `6/6 passed`. The script holds no remote Cypher call. The 5 generator checks pass. The substrate count is 202. The frontmatter and the line count of commands/rs-explain.md did not change. One commit holds exactly the 5 files. The command prints TASK2-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 3: F2, F3, F12, F14, F16 and the 2 twins: one text test, then 6 command files, their mirrors, 1 pipeline step, 1 reference and the P1 allowance</name>
  <files>tests/test-261127-bnd-command-text.cjs, commands/compare-ventures.md, commands/find-connections.md, commands/find-analogies.md, commands/whitespace.md, commands/file-meeting.md, commands/update.md, skills/compare-ventures/SKILL.md, skills/find-connections/SKILL.md, skills/find-analogies/SKILL.md, skills/whitespace/SKILL.md, skills/file-meeting/SKILL.md, skills/update/SKILL.md, pipelines/analogy/03-search.md, references/meeting/filing-protocol.md, tests/test-363-command-contract.cjs</files>
  <read_first>The sections "Text rule for Brain lines", "New text (exact)" (Task 3) and "Pins and baselines" of this plan; commands/compare-ventures.md (lines 80 to 96); commands/find-connections.md (lines 75 to 95); commands/find-analogies.md (lines 163 to 186); pipelines/analogy/03-search.md (lines 54 to 60); references/meeting/filing-protocol.md (lines 188 to 196); tests/test-363-command-contract.cjs (lines 228 to 262: leg P1); references/brain/query-patterns.md (lines 5 to 21: a pattern name is not a tool name); lib/core/mindrian-brain-shim.test.cjs (lines 70 to 90: how to read the 6 tool names from the shim source)</read_first>
  <behavior>
    - B1 (red today, 6 hits): the text rule over every `commands/*.md` and every `skills/<name>/SKILL.md` gives 0 hits. A hit prints as file:line.
    - B2 (green today and after): the scan is not blind and the rule works: at least 50 files and at least 10 checked lines; in a temp text the 3 old lines give 3 hits, the new lines of this plan give 0 hits, and a BIND line outside a Brain block is not checked; the tool name rule of B3 gives 1 unknown name for a line that holds the bare name `brain_search_semantic` and 0 unknown names for a line that holds `mcp__mindrian-brain__brain_search`.
    - B3 (red today): (a) in the bodies (below the frontmatter) of the 3 command files compare-ventures, find-connections, find-analogies and of their 3 mirrors, every token `mcp__mindrian-brain__<name>` names a tool that scripts/mindrian-brain-mcp-client.cjs registers (read the names from the source at run time; expect exactly 6). (b) The Brain lines that this plan writes: the line that holds `framework names and the problem type only` in commands/compare-ventures.md and in its mirror, and the line that holds `generic domain handle only as` in commands/find-analogies.md, in its mirror and in pipelines/analogy/03-search.md. Each of the 5 files has exactly 1 such line; the line holds 1 token or more that matches `(?:mcp__mindrian-brain__)?brain_[a-z_]+`; every such token is a registered tool name after the prefix is removed. So a bare name is seen.
    - B4 (red today): commands/compare-ventures.md has a BIND line for `query` that holds `framework names` and `problem type`, and the line `- topK = 10` in its backticked form; the body holds no `$search_text`, no `top_k`, no `read_neo4j_cypher`.
    - B5 (red today): commands/find-connections.md holds no line that matches `infer from room state` (case-insensitive); its `$concept` line holds `generic domain handle`; the body holds `ask the person`.
    - B6 (red today): in commands/find-analogies.md the line that starts with `3. Call` holds `mcp__mindrian-brain__brain_search`, `generic domain handle` and `ask the person`; no line of the file starts with `3. Run`.
    - B7 (red today): in pipelines/analogy/03-search.md the line that holds `Vector search` holds `**mcp__mindrian-brain__brain_search**`, `generic domain handle` and `ask the person`; the file holds no `abstract function description as query text`.
    - W1 (red today): commands/whitespace.md holds no `No user-specific strings are ever sent`; it holds `Semantic Scholar does receive words from this room`, `room folder name` and `approves`.
    - M1 (red today): commands/file-meeting.md has no line that starts with the old bold sentence of line 786; one line starts with the new bold sentence of this plan.
    - M2 (red today): references/meeting/filing-protocol.md holds no `Nothing files without the navigator confirming`; one line holds the new bold sentence of this plan and the words `Every claim is born`.
    - U1 (red today): commands/update.md and skills/update/SKILL.md have no line that matches the shape `confirmed in the field by` followed by 2 capitalised words; each holds `This was confirmed by a field report on 2026-04-26`. The test holds no personal name.
    - K1 (green today and after): the 6 mirrors exist and `node scripts/build-skill-mirrors.cjs --check` exits 0.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-command-text.cjs. The group name is `command-text`. Header comment: quick 261127-bnd; findings F2, F3, F12, F14, F16 and the 2 twins; the exact text rule; the scanned files; this rule: a case for a file that leaves the command set is removed in the commit that removes the file. The test reads files only; it needs no temp home, and it writes its B2 text to a temp folder that it removes. Implement the 12 cases. Run it and save the output to the red log `command-text.txt`. It must end with `261127-bnd command-text: 2 passed, 10 failed`; the red cases are B1, B3, B4, B5, B6, B7, W1, M1, M2, U1. If the red set differs, stop and report.

Step 2, the 6 command files. Use the Edit tool. Put in the exact text of "New text (exact)". Change only the named lines or sentences. Do not edit frontmatter. Keep the line count of each file (one line for one line).
- commands/compare-ventures.md lines 92, 93, 94 (F2).
- commands/find-connections.md line 79 and line 86 (F3). Line 81 (the question) and line 85 stay.
- commands/find-analogies.md line 184 (F3). The new line names the registered tool `mcp__mindrian-brain__brain_search`; the name `brain_search_semantic` is a pattern of references/brain/query-patterns.md, not a tool.
- commands/whitespace.md line 527: the 2 named sentences only (F12). The first 2 sentences of the line stay.
- commands/file-meeting.md line 786: the bold sentence only (F14). The rest of the line stays.
- commands/update.md line 39: the whole line (F16).

Step 3, the 2 twins. pipelines/analogy/03-search.md line 58: the whole line (the twin of F3). references/meeting/filing-protocol.md line 192: the bold sentence only (the twin of F14). No test, library, script or data file pins the old text of these 2 lines (checked on origin/main). Keep the line count of both files.

Step 4, the mirrors. Run `node scripts/build-skill-mirrors.cjs` (write mode). `git status --short -- skills` must list exactly the 6 mirrors of this task. Do not edit a mirror by hand. Do not run scripts/build-dist-bundles.cjs.

Step 5, the second moved assertion set. Run tests/test-363-command-contract.cjs with the helper `sb`: it must now print `PASS: 4 FAIL: 4`, and the line of leg P1 must name `commands/whitespace.md: section changed: ## Subcommand: external`. If another leg moved, stop and report. Then add the allowance of "New text (exact)" to leg P1 with the Edit tool: one more `.replace(...)` call in the chain of the branch for `whitespace` and `## Subcommand: external`, with the 2 exact strings (the new text first, the 2 old sentences second) and the 2-line comment. Change nothing else in that file. The test must print `PASS: 5 FAIL: 3` again.

Step 6, green. The new test must print `12 passed, 0 failed`.

Step 7, commit. `git add --` the 16 files by explicit path, then `git commit` with the same 16 paths after `--`. Subject: `fix(quick-261127-bnd): Brain instructions carry generic handles only; three sentences made true (F2 F3 F12 F14 F16)`. Body: 5 short lines, one for each finding; 1 line for the 2 twins; 1 line for the P1 allowance with its reason. For F16 write "a personal name is replaced by the words a field report"; do not write the name. The pre-commit hook must run. If it refuses the commit, stop and report.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red command-text 2 10 \
&& green command-text tests/test-261127-bnd-command-text.cjs 12 \
&& base \
&& has 3692 'PASS: 13 FAIL: 0' sb tests/test-3692-four-commands.cjs \
&& has 265-gates '4 passed, 0 failed' sb tests/test-265-file-meeting-gates.cjs \
&& has kwl '37 passed, 0 failed' sb tests/test-kwl-meeting-mcp-honesty.cjs \
&& ok 386-scholar sb tests/test-386-semantic-scholar-approval.cjs \
&& has 363-baseline 'PASSED=7 FAILED=0' sb tests/test-363-baseline.cjs \
&& has 363-contract 'PASS: 5 FAIL: 3' sb tests/test-363-command-contract.cjs \
&& has update-cue '29 passed, 0 failed' sb tests/test-update-restart-cue.cjs \
&& has 341 'PASS=8 FAIL=0' sb tests/test-341-update-collapsed.cjs \
&& C=$(cm 'fix(quick-261127-bnd): Brain instructions') \
&& files "$C" tests/test-261127-bnd-command-text.cjs tests/test-363-command-contract.cjs commands/compare-ventures.md commands/find-connections.md commands/find-analogies.md commands/whitespace.md commands/file-meeting.md commands/update.md skills/compare-ventures/SKILL.md skills/find-connections/SKILL.md skills/find-analogies/SKILL.md skills/whitespace/SKILL.md skills/file-meeting/SKILL.md skills/update/SKILL.md pipelines/analogy/03-search.md references/meeting/filing-protocol.md \
&& sameall "$C" commands/compare-ventures.md commands/find-connections.md commands/find-analogies.md commands/whitespace.md commands/file-meeting.md commands/update.md \
&& linesall "$C" pipelines/analogy/03-search.md references/meeting/filing-protocol.md \
&& test "$(git diff "$C^" "$C" -- tests/test-363-command-contract.cjs | grep -c '^-[^-]')" -le 1 \
&& ! git log -1 --format=%B "$C" | grep -q 'in the field by' \
&& echo TASK3-OK
    </automated>
  </verify>
  <done>The red log shows `2 passed, 10 failed`. After the fix the new test prints `12 passed, 0 failed`. The 5 generator checks pass. The 8 regression tests equal their baselines; tests/test-363-command-contract.cjs prints `PASS: 5 FAIL: 3` with the one allowance in leg P1, and at most 1 old line of that test changed. One commit holds exactly the 16 files. In each command file the frontmatter and the line count did not change; the 2 twin files keep their line count. The commit message holds no name. The command prints TASK3-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 4: Shell lines A: a speaker role, a speaker name, a project context, a venture name and a venture stage go to the script in a file (scripts/create-speaker-profile, scripts/research-speaker, scripts/room-registry)</name>
  <files>tests/test-261127-bnd-shell-args-bash.cjs, scripts/create-speaker-profile, scripts/research-speaker, scripts/room-registry, commands/file-meeting.md, commands/new-project.md, commands/rooms.md, skills/file-meeting/SKILL.md, skills/new-project/SKILL.md, skills/rooms/SKILL.md</files>
  <read_first>The sections "The 15 dangerous shell lines", "The file inputs of the 9 scripts" (rows 1, 2 and 9), "The one rule for the text files" and "New text (exact)" (Task 4) of this plan; scripts/create-speaker-profile (lines 1 to 66 and 172 to 311); scripts/research-speaker (lines 1 to 126); scripts/room-registry (lines 1 to 40, 207 to 240 and 443 to 540); tests/test-386-research-speaker-approval.cjs (lines 36 to 110 and 219 to 234: the stub `curl`, the PATH, the room fixture, the run helper, case RS9); tests/test-261030-eo7-research-speaker-apply-context.cjs (the profile fixture with the placeholder line); tests/test-36925-rid-registry-relative-path.cjs (how a test runs the registry in a temp rooms home)</read_first>
  <behavior>
    Setup: the isolation in the environment of every child (HOME, USERPROFILE, MINDRIAN_HOME, MINDRIAN_ROOMS_HOME, MINDRIAN_BRAIN_URL; the 3 session variables removed); a temp folder W as the working directory of every child; a stub `curl` first on PATH that logs each URL and exits 1; a temp room with a speaker profile (`team/<role>/<slug>/PROFILE.md` with `research_status: pending` and the placeholder line `[To be filled after proactive research]`). A helper `sh(line)` runs `bash -c <line>` in W; the line is built from fixed text and temp paths only, and the helper throws when a path holds a character outside letters, digits, `_`, `.`, `/` and `-`. The payload text is written to files with `fs.writeFileSync`; it is never part of a line. A helper lists every file named `bnd-canary-*` under W, the temp room and the temp rooms home.
    Payloads (synthetic): the name `Dana O'Neil $(touch bnd-canary-1) ` + a backtick command `touch bnd-canary-2` + ` "q"`; the context `solar storage $(touch bnd-canary-3)`; the venture name `Acme $(touch bnd-canary-4) ` + a backtick command `touch bnd-canary-5` + ` "Q" O'Neil`; the stage `Pre-Opportunity $(touch bnd-canary-6)`.
    - K0 (green today and after; control): the one line of the test that puts a payload inside double quotes, `printf "%s" "x $(touch bnd-canary-0)" >/dev/null` through `sh`, makes the file `bnd-canary-0` in W. So the payload form is live and the canary check can see a run. The case removes the file.
    - S1 (red today): research-speaker in the file form with `--list-queries` through `sh`: exit 0; stdout holds `Searches that would be sent (3):`; the line that starts with `1. ` holds the name payload unchanged; stdout holds `Nothing was sent.`; the stub log has 0 lines; no canary file. Today: the first search starts with `"--name-file"`.
    - S2 (red today): the file form with `--approve <the token that S1 printed>`: the stub log has 3 lines and each holds `Dana`. Then the file form with `--approve <token> --apply`: stdout holds `Profile updated:` and PROFILE.md holds the context payload unchanged. No canary file.
    - S3 (red today): a `--name-file` path that does not exist: exit 1, stderr holds `--name-file`, 0 stub calls. An empty context file: exit 1, stderr holds `--context-file`, 0 stub calls. Today: exit 0.
    - S4 (green today and after): the argument form by an argument array with no shell (`Tyler Chen`, `EdTech tutoring`, `--list-queries`): the line that starts with `1. ` holds `"Tyler Chen"`.
    - S5 (red today): in commands/file-meeting.md exactly 3 lines hold `scripts/research-speaker"`, and 2 of them are between `approval-step-begin` and `approval-step-end`; each of the 3 holds `--name-file "<dir>/speaker-name.txt"` and `--context-file "<dir>/project-context.txt"`; none holds `<display-name>` or `"<project-context>"`; the block between the markers holds `--list-queries`, `--approve` and `mktemp -d`; the third line holds `--apply` and `remove that directory`. The line of the file that holds `scripts/create-speaker-profile"` holds `--role-file "<dir>/speaker-role.txt"`, `--name-file "<dir>/speaker-name.txt"`, `mktemp -d` and `remove that directory`, and holds no `<display-name>` and no `<speaker-role>`. The same for skills/file-meeting/SKILL.md.
    - R1 (red today): `room-registry create bnd-room-a bnd-room-a --name-file <f1> --stage-file <f2>` through `sh`: exit 0; in `<rooms home>/.rooms/registry.json` the room `bnd-room-a` has `venture_name` equal to the name payload and `venture_stage` equal to the stage payload; `<rooms home>/bnd-room-a/ROOM.md` holds the line `venture_name: ` and the name payload; no canary file. Today: the name is `--name-file`.
    - R2 (red today): a name file with 2 lines (`Acme Two`, then `room_id: injected`): the stored name is `Acme Two`; ROOM.md has exactly 1 line that starts with `room_id:`.
    - R3 (red today): a `--name-file` path that does not exist: exit 1, stderr holds `--name-file`; no folder `<rooms home>/bnd-room-c`; the registry has no room `bnd-room-c`. Today: exit 0 and the room is made.
    - R4 (green today and after): the argument form by an argument array (`New Room`, `Pre-Opportunity`): the stored name is `New Room` and the stored stage is `Pre-Opportunity`.
    - R5 (red today): the file form with `--name-file` only: the stored stage is `Pre-Opportunity`. Today: the stage is the file path.
    - R6 (red today): in commands/new-project.md the line with `room-registry" create` holds `--name-file "<dir>/venture-name.txt"` and `--stage-file "<dir>/venture-stage.txt"` and holds no `"<venture_name>"` and no `"<venture_stage>"`. In commands/rooms.md the line with `room-registry" create` holds `--name-file "<dir>/venture-name.txt"` and holds no `"<venture_name>"`. In each of the 2 files the nearest line above the command that is not blank and not a code fence (the write step) holds `mktemp -d` and `remove that directory`. The same for the 2 mirrors.
    - P1 (red today): `create-speaker-profile <room> bnd-speaker-a --role-file <f1> --name-file <f2>` through `sh`; the role file holds `advisor`; the name file holds the name payload: exit 0; stdout holds the path of the new profile folder; `<room>/team/advisors/bnd-speaker-a/PROFILE.md` holds the line `name: ` and the name payload; no canary file. Today: exit 1 (`Invalid role '--role-file'`).
    - P2 (red today): a `--name-file` path that does not exist, with a correct role file: exit 1, stderr holds `--name-file`, and no folder `<room>/team/advisors/bnd-speaker-b` exists. A role file with a word that is not one of the 12 roles: exit 1 and no new folder under `<room>/team`. Today: stderr does not hold `--name-file`.
    - P3 (green today and after): the argument form by an argument array (`researcher`, `Tyler Chen`): exit 0 and PROFILE.md holds the line `name: Tyler Chen`.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-shell-args-bash.cjs. The group name is `shell-args-bash`. Header comment: quick 261127-bnd, Codex Blocker 2 and plan check r2; the reason (a shell runs a command substitution and backticks in a line, inside double quotes and with no quotes, so text from a transcript can run a command); the rule (text goes in a file, the command line holds the path); the fact that the scripts do not run the payload themselves. Follow the "Test output contract" and the "Limits". Each case that runs scripts/research-speaker first checks that `command -v curl` under the test PATH gives the stub. Each room-registry case and each create-speaker-profile case uses its own name; wait for the script to exit before the temp folders are removed, and remove them with the force option (room-registry starts a background sync). Implement the 15 cases. Run it and save the output to the red log `shell-args-bash.txt`. It must end with `261127-bnd shell-args-bash: 4 passed, 11 failed`; the red cases are S1, S2, S3, S5, R1, R2, R3, R5, R6, P1, P2. If the red set differs, stop and report.

Step 2, scripts/research-speaker (row 1 of the contract). Edit the argument block only (lines 68 to 92), the header comment (lines 4 to 16) and the USAGE text.
(a) Require at least 2 arguments. When argument 3 is absent or starts with `--`, the call is in the file form: take the room and the slug and parse the rest as flags. Else keep the argument form of today (at least 4 arguments, the same error text).
(b) The flag loop also takes `--name-file <file>` and `--context-file <file>`.
(c) In the file form both flags are required. Each file must be a readable regular file. The text is the file content with each carriage return and each line break replaced by a space and the ends trimmed. An absent file or an empty text prints `ERROR:`, the flag name and `needs a readable file that is not empty` to stderr and exits 1. Do this before the room check, so no search is built.
(d) State the file form in the header comment and in USAGE, with the sentence that an instruction file uses the file form only.
Put the new lines directly after the flag loop. Do not change an existing line after line 92: the searches, the credential check, the token, the `curl` loop and the apply step stay byte-identical, and exactly 1 line of the script equals `urlencode() {` (tests/test-261030-eo7-research-speaker-urlencode.cjs pins that function and compares the argument form with an old cut).

Step 3, scripts/room-registry (row 2 of the contract). Edit the header comment line 9 and the first lines of the `create` stanza (lines 445 to 454) only.
(a) After the name and the path, parse the other arguments in a loop: `--name-file <file>` and `--stage-file <file>` set 2 file variables; another word is positional as today (the first is the venture name, the second is the venture stage). The defaults stay `My Venture` and `Pre-Opportunity`.
(b) For each file variable: the file must be a readable regular file; the text is its first line with one carriage return at the end removed; an absent file or an empty first line prints the 3-line error block of the script to stderr (first line: `[MindrianOS] Cannot create room -- the file of --name-file is missing or empty.`, or the same with `--stage-file`; then a Why line and a Fix line) and exits 1. Do this before `_registry_leak_guard`, so a refused call makes nothing. The script runs with `set -euo pipefail`: a `read` of a file with no line end at its end must not stop the script.
(c) Do not edit a python block, `_seed_room_bootstrap`, `_write_current_room`, `_registry_leak_guard` or another stanza. The values still reach python by `sys.argv`.

Step 4, scripts/create-speaker-profile (row 9 of the contract). Edit the path after the import branch only (lines 176 to 186), the header comment (lines 4 to 10) and the USAGE text. Do not edit the import branch (lines 68 to 170) and do not edit a line after line 186.
(a) When argument 3 starts with `--`, the call is in the file form: take the room and the slug, and read `--role-file <file>` and `--name-file <file>` from the other arguments. Both flags are required. Else keep the argument form of today (4 arguments, the same error text).
(b) Each file must be a readable regular file; the text is its first line with one carriage return at the end removed; an absent file or an empty first line prints `ERROR:`, the flag name and `needs a readable file that is not empty` to stderr and exits 1.
(c) The role from the file goes through the existing list of 12 roles; a word that is not in the list exits 1 with the error of today. Every refusal comes before the first `mkdir`, so a refused call makes no folder. The script runs with `set -euo pipefail`: a `read` of a file with no line end at its end must not stop the script.

Step 5, the command text. Edit commands/file-meeting.md lines 316, 1204, 1206 and 1211, commands/new-project.md lines 297 and 300, and commands/rooms.md lines 243 and 245 with the exact text of "New text (exact)". One line for one line; no frontmatter edit. Then run `node scripts/build-skill-mirrors.cjs` (write mode). `git status --short -- skills` must list exactly the 3 mirrors of this task.

Step 6, green. The new test must print `15 passed, 0 failed`.

Step 7, commit. `git add --` the 10 files by explicit path, then `git commit` with the same 10 paths after `--`. Subject: `fix(quick-261127-bnd): a speaker name and a venture name go to the script in a file, never on a shell command line`. Body: the 6 instruction lines; the 3 new file forms; the private directory rule; the argument forms stay for callers with an argument array. The pre-commit hook must run. If it refuses the commit, stop and report.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red shell-args-bash 4 11 \
&& green shell-args-bash tests/test-261127-bnd-shell-args-bash.cjs 15 \
&& base \
&& ok 386-research-speaker sb tests/test-386-research-speaker-approval.cjs \
&& has eo7-apply 'research-speaker-apply-context: ALL PASS' sb tests/test-261030-eo7-research-speaker-apply-context.cjs \
&& has eo7-urlencode 'research-speaker-urlencode: ALL PASS' sb tests/test-261030-eo7-research-speaker-urlencode.cjs \
&& has 386-gate 'All web path gate arms passed' sb tests/test-386-web-path-gate.cjs \
&& has rooms-open '10 passed, 0 failed' sb tests/test-rooms-open-actually-switches.cjs \
&& has rid-path '5 passed, 0 failed' sb tests/test-36925-rid-registry-relative-path.cjs \
&& has rid-repair '17 passed, 0 failed' sb tests/test-36925-rid-repair.cjs \
&& has room-chooser '49 assertions passed' sb tests/test-204-room-chooser.cjs \
&& has statusline-write '7/7 tests passed' sb lib/memory/statusline-active-room-write.test.cjs \
&& has phase-56 '12 passed, 0 failed' sbe bash tests/test-phase-56.sh \
&& has 127.2-04 '9 / 9 PASS' sbe bash tests/test-127.2-04-windows-path-and-update-activation.sh \
&& has 265-gates '4 passed, 0 failed' sb tests/test-265-file-meeting-gates.cjs \
&& has kwl '37 passed, 0 failed' sb tests/test-kwl-meeting-mcp-honesty.cjs \
&& has 234 '18 passed, 1 failed' sb tests/test-234-plugin-root-migrated.cjs \
&& C=$(cm 'fix(quick-261127-bnd): a speaker name') \
&& files "$C" tests/test-261127-bnd-shell-args-bash.cjs scripts/create-speaker-profile scripts/research-speaker scripts/room-registry commands/file-meeting.md commands/new-project.md commands/rooms.md skills/file-meeting/SKILL.md skills/new-project/SKILL.md skills/rooms/SKILL.md \
&& sameall "$C" commands/file-meeting.md commands/new-project.md commands/rooms.md \
&& echo TASK4-OK
    </automated>
  </verify>
  <done>The red log shows `4 passed, 11 failed`. After the fix the new test prints `15 passed, 0 failed`: a payload in a role file, a name file or a context file reaches the 3 scripts as plain text and makes no canary file, and a missing file is refused before anything is made or sent. The 13 passing regression tests keep their results; tests/test-234-plugin-root-migrated.cjs keeps `18 passed, 1 failed`. The 6 instruction lines hold no text placeholder. In each command file the frontmatter and the line count did not change. One commit holds exactly the 10 files. The command prints TASK4-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 5: Shell lines B: claim words, an answer, a question, an account and a topic go to the script in a text file (scripts/claim-checks.cjs, scripts/room-question.cjs, scripts/rs-experts-command.cjs)</name>
  <files>tests/test-261127-bnd-shell-args-text.cjs, scripts/claim-checks.cjs, scripts/room-question.cjs, scripts/rs-experts-command.cjs, commands/room.md, commands/rs-experts.md, skills/room/SKILL.md, skills/rs-experts/SKILL.md</files>
  <read_first>The sections "The 15 dangerous shell lines", "The file inputs of the 9 scripts" (rows 3 to 5), "The one rule for the text files" and "New text (exact)" (Task 5) of this plan; scripts/claim-checks.cjs (lines 20 to 135 and 242 to 290); scripts/room-question.cjs (whole file); scripts/rs-experts-command.cjs (whole file); tests/test-358-b1-cli.cjs (lines 20 to 110: the temp homes, `makeRoom`, `seedClaims`, `runCli`, the record case; lines 332 to 357: the source rules for claim-checks); tests/test-358-b2-cli.cjs (lines 20 to 80 and 140 to 200: the room, the set cases; lines 279 to 303: case L13, the require rule for room-question); tests/296-rs-experts-degrade.test.cjs</read_first>
  <behavior>
    Setup: the isolation in every child; a temp folder W as the working directory; the helper `sh` and the canary helper of Task 4 (copy them; do not import another test file); a temp room whose room.db is made by `openRoomDb` and `closeRoomDb` of lib/core/room-db.cjs; for the claim cases a claim seeded as tests/test-358-b1-cli.cjs seeds it. The option values of a claim check (kind, rung, method, result) are read at run time from `claim-checks.cjs options`, and the first origin id from `room-question.cjs origins --json`; the cases use a combination that the record case of tests/test-358-b1-cli.cjs uses.
    Payloads (synthetic): each holds a command substitution `$(touch bnd-canary-N)`, a backtick command `touch bnd-canary-N`, a double-quoted word and the name `O'Neil`, with its own canary numbers.
    - K0 (green today and after; control): as in Task 4.
    - Q1 (red today): room-question `set --room <room> --origin <id> --text-file <f>` through `sh`: exit 0; stdout holds `Recorded: version 1 (first question)`; the JSON of `show --room <room> --json` holds the question payload unchanged; no canary file. Today: exit 2.
    - Q2 (red today): a second `set` with `--based-on 1` and another question file: exit 1; stderr holds `change_needs_account` and `--account-file`, and holds no `--account "`. Then the same call with `--account-file <f>`: exit 0; stdout holds `refines`; the JSON of `history --room <room> --json` holds the account payload unchanged; no canary file.
    - Q3 (red today): positional words together with `--text-file`: exit 2. `--account` together with `--account-file`: exit 2. A `--text-file` path that does not exist: exit 2. After the 3 calls the JSON of `show --json` equals the JSON before them. Today: the first call records a question.
    - Q4 (green today and after): the argument form by an argument array records a question payload unchanged (a new room).
    - C1 (red today): claim-checks `record --room <room> --claim <id> --against-file <f> --against-kind <k> --rung <n> --method <m> --result <r>` through `sh`: exit 0; stdout holds `Recorded a check on this claim.`; the JSON of `show --room <room> --json <id>` holds the answer payload unchanged; no canary file. Today: exit 2.
    - C2 (red today): `--against` together with `--against-file`: exit 2. A path that does not exist: exit 2. An empty file: exit 2. The JSON of the claim view equals the JSON before the 3 calls. Today: the first call records a check.
    - C3 (green today and after): `--against <text>` by an argument array still records a check.
    - C4 (red today): claim-checks `show --room <room> --words-file <f>` through `sh`. A words file with words of the seeded claim: exit 0 and stdout holds the text of the claim. A words file with a payload: exit 1, stderr holds `claim_not_found`, no canary file. Positional words together with `--words-file`: exit 2. A path that does not exist: exit 2. Today: every call with `--words-file` exits 2.
    - X1 (red today): rs-experts-command `--topic-file <f>` through `sh`, with `MINDRIAN_ROOM` = the room in the environment of the child: exit 0; the first line of stdout that is not empty equals `-- rs-experts -- `, the topic payload and ` -- 0 local authors --`; no canary file. Today: the line holds `--topic-file` in the place of the topic.
    - X2 (red today): a positional topic together with `--topic-file`: exit 1 and stderr holds `--topic-file`. A path that does not exist: exit 1. Today: exit 0.
    - X3 (green today and after): the topic payload by an argument array prints the same first line as X1 expects.
    - D1 (red today): commands/room.md: exactly 2 lines hold `claim-checks.cjs" show --room`, each holds `--words-file "<dir>/words.txt"`, and none holds `<id or words>`; the line with `claim-checks.cjs" record` holds `--against-file "<dir>/against.txt"` and no `--against "`; the line with `room-question.cjs" set` holds `--text-file "<dir>/question.txt"` and no `"<question text>"`; no line holds `--account "<`; exactly 1 line holds `--account-file "<dir>/account.txt"`; at least 3 lines hold `mktemp -d` and at least 3 lines hold `remove that directory`. commands/rs-experts.md: the line with `rs-experts-command.cjs"` holds `--topic-file "<dir>/topic.txt"`, `mktemp -d` and `remove that directory`, and no `"<topic>"`. The same for the 2 mirrors.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-shell-args-text.cjs. The group name is `shell-args-text`. Header comment as in Task 4, with the 3 scripts of this task. Follow the "Test output contract" and the "Limits". Implement the 13 cases. Run it and save the output to the red log `shell-args-text.txt`. It must end with `261127-bnd shell-args-text: 4 passed, 9 failed`; the red cases are Q1, Q2, Q3, C1, C2, C4, X1, X2, D1. If the red set differs, stop and report.

Step 2, scripts/room-question.cjs (row 4 of the contract).
(a) Add the require of `node:fs` (with the `node:` prefix: case L13 of tests/test-358-b2-cli.cjs allows node built-in modules, navigation.cjs and frame-provenance.cjs only). Add one small function that reads a text file by the read rule of this plan and returns the text, or null for a refused file.
(b) `cmdSet`: before the check for a missing text, take the text from `--text-file` and the account from `--account-file`. Positional words together with `--text-file`, `--account` together with `--account-file`, or a refused file: print the usage text and one line that names the flag to stderr, set exit code 2, and return before `setGoverningQuestion`.
(c) `printRefusal`, reason `change_needs_account`: the Fix line names `--account-file <a file with the officer's own words>` in the place of `--account "<the officer's own words>"`.
(d) `usageText`: add `--text-file <file>` and `--account-file <file>`.
Keep the rules of L13: no em dash, no origin literal, no word `room-db`, no network module.

Step 3, scripts/claim-checks.cjs (row 3 of the contract).
(a) Add the require of `node:fs` and the same small read function.
(b) `cmdRecord`: before the check of the required flags, take the `against` value from `--against-file`. `--against` together with `--against-file`, or a refused file: the usage text and one line that names `--against-file` to stderr, exit code 2, and return before `recordClaimVerification`.
(c) `cmdShow`: before the check for a missing reference (line 243), take the reference from `--words-file`. Positional words together with `--words-file`, or a refused file: the usage text and one line that names `--words-file` to stderr, exit code 2, and return before `resolveClaimRef`.
(d) `usageText`: the record line shows `--against <text>` or `--against-file <file>`; the show line shows `<id-or-words>` or `--words-file <file>`.
Keep the source rules of tests/test-358-b1-cli.cjs: a line that is not a comment must not hold the word `brain` in any case, a literal value of the 3 option lists or a rung label.

Step 4, scripts/rs-experts-command.cjs (row 5 of the contract).
(a) `parseArgs`: `--topic-file <file>` sets a field for the path.
(b) `main`: when the field is set, read the file by the read rule, trim the text and use it as the topic. A positional topic together with `--topic-file`, or a refused file: `printError` with a text that names `--topic-file`, exit 1. The Part 8 audit `auditQueryString` runs on the text of the file exactly as on an argument, before any use.
(c) `printHelp`: add the line for `--topic-file <file>`.
Do not edit `searchLocalRoom`, `renderTranscript` or the exports.

Step 5, the command text. Edit commands/room.md lines 315, 318, 346, 352, 372, 375, 453, 457, 459 and 462 and commands/rs-experts.md line 93 with the exact text of "New text (exact)". One line for one line; no frontmatter edit. Then run `node scripts/build-skill-mirrors.cjs` (write mode). `git status --short -- skills` must list exactly the 2 mirrors of this task.

Step 6, green. The new test must print `13 passed, 0 failed`.

Step 7, commit. `git add --` the 8 files by explicit path, then `git commit` with the same 8 paths after `--`. Subject: `fix(quick-261127-bnd): an answer, a question and a topic go to the script in a file, never on a shell command line`. Body: the 6 instruction lines (commands/room.md lines 318, 346, 375, 457 and 462, commands/rs-experts.md line 93); the 5 new flags; the private directory rule; the argument forms stay. The pre-commit hook must run. If it refuses the commit, stop and report.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red shell-args-text 4 9 \
&& green shell-args-text tests/test-261127-bnd-shell-args-text.cjs 13 \
&& base \
&& has 358-b1-cli '28 passed, 0 failed' sb tests/test-358-b1-cli.cjs \
&& has 358-b1-separation '4 passed, 0 failed' sb tests/test-358-b1-separation.cjs \
&& has 358-b1-refile '11 passed, 0 failed' sb tests/test-358-b1-refile.cjs \
&& has 358-b2-cli '16 passed, 0 failed' sb tests/test-358-b2-cli.cjs \
&& has 358-b2-persistence '33 passed, 0 failed' sb tests/test-358-b2-persistence.cjs \
&& has 358-b2-core 'passed=18 failed=0' sb tests/test-358-b2-core.cjs \
&& has 358-b2-routing '41 passed, 0 failed' sb tests/test-358-b2-routing.cjs \
&& has 358-b2-part8 'passed=6 failed=1' sb tests/test-358-b2-part8.cjs \
&& ok 296 sb tests/296-rs-experts-degrade.test.cjs \
&& has rs-experts-find 'rs experts find MCP: PASS' sb tests/test-rs-experts-find-mcp.cjs \
&& has 200 'PASS test-200-local-tier0' sb tests/test-200-local-tier0.cjs \
&& has rs-explain-suite 'suite: 6/6 passed' sb lib/memory/test-rs-explain-command.cjs \
&& C=$(cm 'fix(quick-261127-bnd): an answer') \
&& files "$C" tests/test-261127-bnd-shell-args-text.cjs scripts/claim-checks.cjs scripts/room-question.cjs scripts/rs-experts-command.cjs commands/room.md commands/rs-experts.md skills/room/SKILL.md skills/rs-experts/SKILL.md \
&& sameall "$C" commands/room.md commands/rs-experts.md \
&& echo TASK5-OK
    </automated>
  </verify>
  <done>The red log shows `4 passed, 9 failed`. After the fix the new test prints `13 passed, 0 failed`: a payload in a text file reaches the 3 scripts as plain text and makes no canary file, and a double input or a missing file is refused with nothing recorded. The 11 passing regression tests keep their results; tests/test-358-b2-part8.cjs keeps `passed=6 failed=1`. The 6 instruction lines hold no text placeholder. In each command file the frontmatter and the line count did not change. One commit holds exactly the 8 files. The command prints TASK5-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 6: Shell lines C: an opportunity, a topic and a report header go to the script in a JSON file (scripts/mindrian-tools.cjs, scripts/close-loop.cjs, scripts/dominant-design-research.cjs)</name>
  <files>tests/test-261127-bnd-shell-args-json.cjs, scripts/mindrian-tools.cjs, scripts/close-loop.cjs, scripts/dominant-design-research.cjs, skills/conversation-mode/SKILL.md, commands/bono.md, commands/dominant-designs.md, skills/bono/SKILL.md, skills/dominant-designs/SKILL.md</files>
  <read_first>The sections "The 15 dangerous shell lines", "The file inputs of the 9 scripts" (rows 6 to 8), "The one rule for the text files" and "New text (exact)" (Task 6) of this plan; scripts/mindrian-tools.cjs (lines 72 to 84 and 743 to 770); scripts/close-loop.cjs (lines 46 to 148, 234 to 286 and 339 to 376); scripts/dominant-design-research.cjs (lines 84 to 105 and 448 to 520); tests/test-261006-0hl-close-loop-cli.cjs (lines 30 to 110: the temp folders, the room, the `door` helper); tests/test-361-filing.cjs (lines 47 to 130 and 360 to 372: `run`, `makeRoomWithDb`, `makePackDir`, `writeValidJson`, the header case); lib/core/scratchpad-ops.cjs (lines 14 to 18: the scratchpad path)</read_first>
  <behavior>
    Setup: the isolation in every child; a temp folder W as the working directory; the helper `sh` and the canary helper of Task 4 (copy them); the JSON files are written with `JSON.stringify`. Every `bank-opportunity` case first runs a child `node -p "require('os').homedir()"` with the same environment and checks that it prints the temp home; if not, the case fails and does not run the script.
    Payloads (synthetic): as in Task 5, with their own canary numbers.
    - K0 (green today and after; control): as in Task 4.
    - B1 (red today): `mindrian-tools.cjs bank-opportunity --file <f>` through `sh`; the file holds an object with the payload in `problem` and in `mirror_solution`: exit 0; `<temp home>/.mindrian/scratchpad.json` holds the payload unchanged (as JSON text); no canary file. Today: exit 1 (`Invalid JSON for bank-opportunity`).
    - B2 (red today): `bank-opportunity <room> --file <f>` with an existing temp room folder: exit 0; one file under `<room>/opportunity-bank/` holds the problem payload; no canary file.
    - B3 (red today): a `--file` path that does not exist: exit code not 0 and the output names `--file`. A file whose text is not JSON: exit code not 0. A new temp home for this case has no scratchpad.json afterwards.
    - B4 (green today and after): the JSON as an argument, by an argument array with no shell, still banks to the scratchpad.
    - V1 (red today): `close-loop.cjs version-log --room <room> --topic-file <f>` through `sh`; the file holds an object with the key `topic` and the topic payload: exit 0; stdout equals `version-log: 0 conclusions on topic "`, the topic payload, `"` and a line end; no canary file. Today: exit 2 (`unknown flag`).
    - V2 (red today): the stdout of V1 equals the stdout of `--topic <the same text>` by an argument array (the same string, so the same topic hash).
    - V3 (red today): `--topic` together with `--topic-file`: exit 2. No topic flag: exit 2. A file whose text is not JSON: exit 1 and the JSON on stdout has the reason `topic_not_json`. An object with no string `topic`: exit 1 with the reason `topic_missing`.
    - F1 (red today): `dominant-design-research.cjs file-pack --pack <pack> --room <room> --domain-slug solar-cells --date 2026-09-23 --header-file <pack>/header.json` through `sh`; the header file holds `room_label` and `stage` payloads: exit 0; the first line of stdout equals `-- `, the label payload, ` -- competitive-analysis -- `, the stage payload and ` --`; no canary file. Today: the first line holds the room folder name and `unknown stage`.
    - F2 (red today): `--header-file` together with `--room-label`: exit 2. A header file whose text is not a JSON object: exit 2. The file list of the room folder equals the list before the 2 calls. Today: exit 0.
    - F3 (green today and after): `--room-label` and `--stage` by an argument array still set the first line (as tests/test-361-filing.cjs line 364).
    - D1 (red today): skills/conversation-mode/SKILL.md: the shell line with `bank-opportunity` holds `--file "<dir>/opportunity.json"` and holds no `"problem"`; the line 2 lines above it holds `Write tool`, `mktemp -d` and `remove that directory`. commands/bono.md: the line with `version-log --room` holds `--topic-file "<dir>/topic.json"`, `mktemp -d` and `remove that directory`, and no `--topic "`. commands/dominant-designs.md: the line with `file-pack --pack` holds `--header-file <scratch>/header.json`, no `--room-label` and no `--stage "`. The same for the 2 mirrors (bono, dominant-designs).
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-shell-args-json.cjs. The group name is `shell-args-json`. Header comment as in Task 4, with the 3 scripts of this task. Follow the "Test output contract" and the "Limits". Implement the 12 cases. Run it and save the output to the red log `shell-args-json.txt`. It must end with `261127-bnd shell-args-json: 3 passed, 9 failed`; the red cases are B1, B2, B3, V1, V2, V3, F1, F2, D1. If the red set differs, stop and report.

Step 2, scripts/mindrian-tools.cjs (row 6 of the contract). Edit the case `bank-opportunity` (lines 743 to 770) and its usage line (line 66) only. When the arguments hold `--file`, the next argument is the path and the other argument, when one exists, is the room folder. Read the file (at most 65536 bytes, UTF-8, one byte order mark removed) and parse it as JSON. A file that cannot be read, or a text that is not JSON, calls `error(...)` with a text that names `--file`. The argument form of today stays. The 2 write paths (room, scratchpad) stay as they are.

Step 3, scripts/close-loop.cjs (row 7 of the contract).
(a) `FLAGS['version-log']`: allow `topic-file`; require `room` only. In `parseFlags`, for `version-log`, require exactly one of `topic` and `topic-file`; a break of this rule is a `UsageError` there, so the exit code is 2.
(b) `cmdVersionLog`: when `topic-file` is given, read it with `readInput(file, 'topic')`; the value must be a plain object with a string `topic` that is not empty, else the refusal `topic_missing`. Use that string as the topic. The rest of the function stays.
(c) Add `topic_too_large`, `topic_unreadable`, `topic_not_json` and `topic_missing` to `REFUSAL_REASONS`.
(d) The 2 usage texts (the header comment line 14 and the USAGE line) show `--topic <text> | --topic-file <file.json>`.
Do not edit `close`, `offer-experts` or `file-expert`.

Step 4, scripts/dominant-design-research.cjs (row 8 of the contract). Edit `cmdFilePack` and the header comment lines 42 to 44 only. When `--header-file` is given: with `--room-label` or `--stage` too, return code 2 with a text that names `--header-file`; read the file with `readJsonFile` inside a try; a file that cannot be read, a text that is not JSON, or a value that is not a plain object returns code 2 with a text that names `--header-file`. Do these checks before `filePack(opts)` runs, so a refused call writes nothing. Then the strings `room_label` and `stage` of the object (when each is a string) go to `renderFilingReport` as the 2 flags go today.

Step 5, the instruction text. Edit skills/conversation-mode/SKILL.md lines 160 and 162 by hand (it is not a mirror), commands/bono.md line 135 and commands/dominant-designs.md lines 163 and 166, with the exact text of "New text (exact)". One line for one line; no frontmatter edit. Then run `node scripts/build-skill-mirrors.cjs` (write mode). `git status --short -- skills` must list exactly skills/bono/SKILL.md, skills/dominant-designs/SKILL.md and skills/conversation-mode/SKILL.md.

Step 6, green. The new test must print `12 passed, 0 failed`.

Step 7, commit. `git add --` the 9 files by explicit path, then `git commit` with the same 9 paths after `--`. Subject: `fix(quick-261127-bnd): an opportunity, a topic and a report header go to the script in a JSON file, never on a shell command line`. Body: the 3 instruction lines; the 3 new flags; the 4 new refusal reasons of close-loop; the argument forms stay. The pre-commit hook must run. If it refuses the commit, stop and report.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red shell-args-json 3 9 \
&& green shell-args-json tests/test-261127-bnd-shell-args-json.cjs 12 \
&& base \
&& has 0hl 'passed=13 failed=0' sb tests/test-261006-0hl-close-loop-cli.cjs \
&& ok 223-close-loop sb tests/test-223-close-loop.cjs \
&& ok 223-supersedes sb tests/test-223-supersedes-chain.cjs \
&& ok 348 sb tests/test-348-one-supersession-door.cjs \
&& has 361-cli 'All test-361-cli.cjs legs passed.' sb tests/test-361-cli.cjs \
&& has 361-filing 'All test-361-filing.cjs legs passed.' sb tests/test-361-filing.cjs \
&& has 361-command 'PASSED=20 FAILED=0' sb tests/test-361-command-contract.cjs \
&& has 361-agent 'PASSED (11 legs)' sb tests/test-361-agent-contract.cjs \
&& ok 143.2 sb tests/test-143.2-doctrine-presence.cjs \
&& ok 227 sb tests/test-227-frontdoor-restraint.cjs \
&& ok 204-ignite sb tests/test-204-ignite-wiring-grep.cjs \
&& no 209 sb tests/test-209-declared-implies-wired.cjs \
&& has 400-3 '15 passed, 0 failed' sb tests/test-400-3-honest-status.cjs \
&& has post-write '9/9 passed' sb lib/memory/post-write-triple.test.cjs \
&& C=$(cm 'fix(quick-261127-bnd): an opportunity') \
&& files "$C" tests/test-261127-bnd-shell-args-json.cjs scripts/mindrian-tools.cjs scripts/close-loop.cjs scripts/dominant-design-research.cjs skills/conversation-mode/SKILL.md commands/bono.md commands/dominant-designs.md skills/bono/SKILL.md skills/dominant-designs/SKILL.md \
&& sameall "$C" commands/bono.md commands/dominant-designs.md skills/conversation-mode/SKILL.md \
&& echo TASK6-OK
    </automated>
  </verify>
  <done>The red log shows `3 passed, 9 failed`. After the fix the new test prints `12 passed, 0 failed`: a payload in a JSON file reaches the 3 scripts as plain text and makes no canary file; the topic from a file gives the same output as the topic from an argument; a refused file writes nothing. The 13 passing regression tests keep their results; tests/test-209-declared-implies-wired.cjs stays red as before. The 3 instruction lines hold no text placeholder. In the 2 command files and in the skill file the frontmatter and the line count did not change. One commit holds exactly the 9 files. The command prints TASK6-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 7: F17: the first input never goes on a shell command line; 2 strict classes and 3 ratchet lists for the shell lines</name>
  <files>tests/test-261127-bnd-shell-text.cjs, references/personality/agent-operations.md</files>
  <read_first>The sections "Scan rule for shell lines", "New text (exact)" (Task 7) and "Measured effect of the text edits" of this plan; references/personality/agent-operations.md (lines 58 to 82); lib/mcp/tools/dual-path.cjs (lines 41 to 73); tests/test-354-extract-shallow-contract.cjs (lines 213 to 231: the phrases that this reference must keep); tests/test-115-persona-variants.sh (lines 100 to 112: test 5 needs `lib/core/shallow-doc-parser.cjs` in this reference); tests/test-3696-operation-doctrine.cjs (lines 261 to 294: leg D7h and its word list)</read_first>
  <behavior>
    This task runs after Tasks 4 to 6, so the scan finds the state after their text edits.
    - X1 (red today, 1 hit): class P1 over the 6 scanned folders gives 0 hits.
    - X2 (red today): in references/personality/agent-operations.md, the section from the heading `### Dual-Path Detection` to the next heading holds none of `node -e`, `shell out`, `shell-out`, `process.argv`; it holds `detect_dual_path`, `extract_shallow` and `Never put the person's input`.
    - X3 (green today and after): the file still holds `lib/core/dual-path-detector.cjs`, `lib/core/shallow-doc-parser.cjs`, `claim_write`, `extract_shallow` and `writes nothing` (other tests pin them).
    - X4 (green today and after; ratchet with counts): class P2. Every pair of the scan is in the pinned list of the test, and its count of occurrences is not above its pinned count (16 pairs, 16 occurrences). An unknown pair fails and prints file, line and placeholder. A count above the pin fails. A pinned pair that is gone prints a note and does not fail.
    - X5 (green today and after; ratchet with counts): class P3. Every file with a class P3 line is in the pinned list of the test, and its count of lines is not above its pinned count (32 files, 38 lines). An unknown file fails. A count above the pin fails. A pinned file that is gone prints a note.
    - X6 (green today and after): the scanner works. In a temp text: the old line 63 gives 1 class P1 hit; the 3 new lines give 0 hits and are not shell lines; a line `node x.cjs "<new text>"` gives 1 unknown class P2 pair; a line `node x.cjs --text-file "<dir>/question.txt"` gives 0 pairs. In a temp copy of commands/rooms.md with one more line that holds `"<mode>"` on a shell line, the count rule of X4 fails. In a temp copy of commands/doctor.md with one more shell line that holds `$ARGUMENTS`, the count rule of X5 fails.
    - X7 (green today and after): the scan is not blind: at least 100 files and at least 50 shell lines.
    - X8 (green today and after; strict): class P4 over the 6 scanned folders gives 0 hits. A hit prints file, line and placeholder.
    - X9 (green today and after): class P4 works. In a temp text: each of the 12 old lines of commands/file-meeting.md (316, 1204, 1206, 1211), commands/new-project.md (300), commands/rooms.md (245), commands/room.md (318, 346, 375, 457), commands/bono.md (135) and commands/rs-experts.md (93), kept as literals in the test, gives 1 hit or more; a line `node "x/scripts/y.cjs" <id or words>` with no quotes gives 1 hit; the new lines of this plan give 0 hits; a line with the file placeholder `<question-set.json>` gives 0 hits.
    - X10 (green today and after; ratchet with counts): class P5. For each of the 6 fragments, every file of the scanned folders that holds it is in the pinned list (12 entries), and its count of lines is not above 1. A file that is not in the list fails. A pinned entry that is gone prints a note.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-shell-text.cjs. The group name is `shell-text`. Use the exact scan rule of this plan, with its 5 classes. Header comment: quick 261127-bnd, finding F17, Codex Blocker 2 and plan check r2; the reason (a shell runs a command substitution and backticks in a line, so pasted text can run a command); the scanned folders; the 5 classes and which are strict; the ratchet rule with counts; these sentences: Tasks 4 to 6 of this quick fixed the 15 lines that carried text not typed by the person, or free text; the entries that stay in the 3 lists hold a value that the person gives or `$ARGUMENTS`; their repair is Phase 401 hygiene, after F1, and an entry leaves the list in the commit that fixes its line. Build the 3 pinned lists from the scan itself: run the scanner once; check that it finds exactly 16 pairs with 16 occurrences, 32 files with 38 lines, and 12 entries of class P5 with 12 lines; write the 3 lists into the test as sorted literals with the count of each entry. The 16 pairs, the 32 files and the 12 entries must be those that the section "Scan rule for shell lines" names. If a count or an entry differs, stop and report. The test reads files only; its X6 and X9 texts go to a temp folder that it removes. Run the test and save the output to the red log `shell-text.txt`. It must end with `261127-bnd shell-text: 8 passed, 2 failed`; the red cases are X1 and X2.

Step 2, the reference. Edit references/personality/agent-operations.md with the Edit tool. Replace line 63, line 64 and the first bullet at line 69 with the exact text of "New text (exact)". Use that wording exactly: line 63 must not hold one of the words say, tell, name, show, announce, mention, suggest, print, surface or offer (leg D7h of tests/test-3696-operation-doctrine.cjs counts such a line with a tool id), and line 69 must hold `lib/core/shallow-doc-parser.cjs` (test 5 of tests/test-115-persona-variants.sh). Line 62 stays (it names lib/core/dual-path-detector.cjs, which tests/test-115-persona-variants.sh needs). The file keeps 89 lines. Do not edit another line. Do not edit agents/larry-extended.md. Do not edit tests/fixtures/3696-persona-h/larry-extended.md.

Step 3, green. The new test must print `10 passed, 0 failed`. If a regression test of the verify command turns red, do not change the test: stop and report the test, the leg and the line.

Step 4, commit. `git add --` the 2 files, then `git commit` with the same 2 paths after `--`. Subject: `fix(quick-261127-bnd): the first input is classified by the MCP tool, never on a shell command line (F17)`. Body: the reason in 1 line; the 2 strict classes with 0 hits; the 3 ratchet lists with the counts 16 pairs, 32 files and 12 entries; no CLI path stays. The pre-commit hook must run.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red shell-text 8 2 \
&& green shell-text tests/test-261127-bnd-shell-text.cjs 10 \
&& base \
&& test "$(wc -l < references/personality/agent-operations.md)" -eq 89 \
&& ! grep -q 'USER_INPUT\|process\.argv' references/personality/agent-operations.md \
&& has 354 'PASS (15 checks)' sb tests/test-354-extract-shallow-contract.cjs \
&& has 356 'PASS (13 checks)' sb tests/test-356-larry-contract.cjs \
&& has part8-leak 'test-chain-executor-part8-leak: PASS' sb tests/test-chain-executor-part8-leak.cjs \
&& has handoff 'PASS (6/6)' sb tests/test-larry-handoff-seam.cjs \
&& has 115 '7/7 PASSED' sbe bash tests/test-115-persona-variants.sh \
&& has 359 '16 passed, 2 failed' sb tests/test-359-prose-budget.cjs \
&& has 3696-voice 'PASS: 11 FAIL: 1' sb tests/test-3696-voice-first-budget.cjs \
&& has 3696-doctrine 'PASS: 25 FAIL: 1' sb tests/test-3696-operation-doctrine.cjs \
&& C=$(cm 'fix(quick-261127-bnd): the first input') \
&& files "$C" references/personality/agent-operations.md tests/test-261127-bnd-shell-text.cjs \
&& echo TASK7-OK
    </automated>
  </verify>
  <done>The red log shows `8 passed, 2 failed`. After the fix the new test prints `10 passed, 0 failed`. The classes P1 and P4 have 0 hits. The 3 pinned lists hold 16 pairs, 32 files and 12 entries, each with its count. The reference has 89 lines and holds no `USER_INPUT` and no `process.argv`. The 5 passing regression tests keep their results and the 3 red-before tests keep their counts. One commit holds exactly the 2 files. The command prints TASK7-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 8: F7 graph-query: the deciding test, then a read-only query path</name>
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
    - Q14 (red today): `ATTACH DATABASE '<temp path>' AS x` through the tool path; the answer is the fixed read-only line with the error flag, and no file exists at the path. Today: the answer is `"success": true`.
    - Q15 (green today and after): `SELECT 1; DELETE FROM nodes` through the tool path; the node rows equal the rows before (only the first statement runs).
    - Q16 (red today): `PRAGMA user_version = 7` and an INSERT into `nodes`, each through the tool path; each answer is the fixed read-only line with the error flag; the node rows and `PRAGMA user_version` (read by the snapshot handle) equal the values before.
  </behavior>
  <action>
Step 1, red test. Create tests/test-261127-bnd-graph-query-readonly.cjs. The group name is `graph-query`. Header comment: quick 261127-bnd, finding F7, Canon Part 9, and the probe fact that a read-only handle still runs VACUUM INTO. Apply the isolation before the first require of plugin code. Stub `globalThis.fetch` so that a call throws and is counted; assert 0 calls at the end of the run. Implement the 16 cases. Run it and save the output to the red log `graph-query.txt`. It must end with `261127-bnd graph-query: 5 passed, 11 failed`; the red cases are Q1, Q2, Q3, Q4, Q5, Q6, Q9, Q10, Q12, Q14, Q16. If the red set differs, stop and report.

Step 2, callers. Run a search for `queryGraph` over lib, scripts, bin, hooks, commands, agents, references and pipelines. The callers of the graph-ops function (2 arguments, a room folder first) must be exactly lib/mcp/tool-router.cjs and scripts/mindrian-tools.cjs. If another caller exists, stop and report.

Step 3, lib/core/lazygraph-ops.cjs `openGraph`. Add the option `opts.readOnly`. When it is `true`: (a) if `roomDbPresent(resolved)` is false, throw the same `ROOM_DB_MISSING` error as the `mustExist` branch, before any folder is made; (b) open `new DatabaseSync(dbPath, { readOnly: true, timeout: busyMs })`; an open error with `errcode & 255 === 14` becomes `ROOM_DB_MISSING`; (c) do not call `fs.mkdirSync`, do not set the journal mode and do not call `initSchema`; (d) return `{ db, conn: db }`. Put the branch after `busyMs` is computed and before the `fs.mkdirSync` call. Add the option to the doc comment with these facts: a read-only handle makes nothing; it leaves the 2 sidecar files until the next read-write close; it does not stop `VACUUM INTO`, so the caller checks the first keyword. When the option is absent, the function must behave exactly as before.

Step 4, lib/core/graph-ops.cjs `queryGraph(roomDir, sql)`. (a) Add a frozen constant `READ_STATEMENT_KEYWORDS` with exactly `SELECT`, `WITH`, `EXPLAIN`, and a small pure helper that skips leading white space, `--` line comments and `/* */` block comments and returns the first word in upper case. (b) When the first word is not in the list, return `{ success: false, reason: 'not_a_read_statement', rows: [], count: 0 }` and open nothing. (c) Change the existing line 209 so that it calls `lazygraph.openGraph(roomDir, { readOnly: true })`; keep exactly 1 `openGraph(` line in this function. On `ROOM_DB_MISSING` return `{ success: false, reason: 'room_db_missing', rows: [], count: 0 }`. (d) Run `conn.prepare(sql).all()` in the function itself. An error with `errcode & 255 === 8` returns `{ success: false, reason: 'read_only', rows: [], count: 0 }`. Any other statement error gives 0 rows with `success: true`, as before; say so in a comment. (e) Close the handle in `finally`. (f) Export `READ_STATEMENT_KEYWORDS`. Do not edit another function of this file. Do not edit `lazygraph.queryGraph`.

Step 5, lib/mcp/tool-router.cjs, the case `graph-query`. After the call at line 1373: when `queryResult.success === false`, return `textResponse(<fixed line>, true)` with the fixed line of this plan for the reason (`room_db_missing` has its own line; the 2 other reasons share the read-only line). Do not add a Suggested Next to a refusal. Do not edit the tool description, the `describe` strings, the enum or the help text for a missing query.

Step 6, green and regression. The new test must print `16 passed, 0 failed`. The substrate count must be 202.

Step 7, commit. `git add --` the 4 files, then `git commit` with the same 4 paths after `--`. Subject: `fix(quick-261127-bnd): graph-query opens room.db read-only and runs a read statement only (F7, Canon Part 9)`. Body: the 3 refusal reasons; a graph-query no longer makes room.db; scripts/mindrian-tools.cjs `graph query` gets the same result object. The pre-commit hook must run.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red graph-query 5 11 \
&& green graph-query tests/test-261127-bnd-graph-query-readonly.cjs 16 \
&& base \
&& has 400-3-opener '17 passed, 0 failed' sb tests/test-400-3-room-db-opener.cjs \
&& ok sqlite-battle sb tests/test-sqlite-battle.cjs \
&& pfq sqlite-ops tests/test-sqlite-ops.cjs 49 3 \
&& pfq sqlite-concurrent tests/test-sqlite-concurrent.cjs 3 1 \
&& ok index-artifact sb lib/memory/index-artifact-transaction.test.cjs \
&& ok rs-discoveries-view sb lib/memory/lazygraph-rs-discoveries-view.test.cjs \
&& has substrate-contract '10 passed, 0 failed' sb tests/test-substrate-contract.cjs \
&& has 395 '12 passed, 0 failed' sb tests/test-395-room-isolation.cjs \
&& has kwl '37 passed, 0 failed' sb tests/test-kwl-meeting-mcp-honesty.cjs \
&& has 270 '5 passed, 0 failed' sb tests/test-270-tool-schema-budget.cjs \
&& has 400-3-status '15 passed, 0 failed' sb tests/test-400-3-honest-status.cjs \
&& C=$(cm 'fix(quick-261127-bnd): graph-query') \
&& files "$C" lib/core/graph-ops.cjs lib/core/lazygraph-ops.cjs lib/mcp/tool-router.cjs tests/test-261127-bnd-graph-query-readonly.cjs \
&& git diff --quiet "$C^" "$C" -- tests/fixtures tests/test-270-tool-schema-budget.cjs \
&& test "$(git show "$C:lib/core/graph-ops.cjs" | grep -c 'openGraph(')" -eq "$(git show "$C^:lib/core/graph-ops.cjs" | grep -c 'openGraph(')" \
&& echo TASK8-OK
    </automated>
  </verify>
  <done>The red log shows `5 passed, 11 failed`. After the fix the new test prints `16 passed, 0 failed`: a write statement through the tool path changes no row, VACUUM INTO and ATTACH write no file, a query in a folder with no room.db makes nothing, and the default open path still writes. The 11 regression tests equal their baselines. The substrate count is 202 and graph-ops has the same number of `openGraph(` lines. No fixture and no byte pin changed. One commit holds exactly the 4 files. The command prints TASK8-OK.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 9: F8 intel-pipeline default gate and F10 orchestration admin</name>
  <files>tests/test-261127-bnd-intel-no-gate.cjs, lib/core/intel-pipeline.cjs, tests/test-261127-bnd-admin-not-available.cjs, lib/mcp/tool-router.cjs</files>
  <read_first>lib/core/intel-pipeline.cjs (lines 286 to 334 and 384 to 389), tests/test-223-intel-pipeline.cjs (lines 52 to 62: the stub seams), lib/mcp/tool-router.cjs (lines 644 to 662 and the orchestration handler near the comment "All other orchestration commands use reference-based pattern"; Task 8 moved the line numbers of this file), tests/test-kwl-meeting-mcp-honesty.cjs (lines 76 to 99)</read_first>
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

Step 3, lib/mcp/tool-router.cjs. (a) Near `NO_WRITE_MARKER` add the constant `ADMIN_NOT_AVAILABLE_LINE` with the exact text of this plan and a 3-line comment: quick 261127-bnd, F10; lib/mcp has no identity check, so the admin text never leaves through this server; the enum and the description are unchanged on purpose (pinned fixtures). (b) In the orchestration handler, directly above the comment "All other orchestration commands use reference-based pattern", return `textResponse(ADMIN_NOT_AVAILABLE_LINE)` when the command is `admin`. No room state, no context echo, no Suggested Next. Do not edit `ORCHESTRATION_COMMANDS`, `ALL_TOOL_COMMANDS`, the description or the schema.

Step 4, green. The 2 new tests must print `5 passed, 0 failed` and `4 passed, 0 failed`.

Step 5, 2 commits, each with explicit paths and the hook. Commit A (2 files: the intel test and lib/core/intel-pipeline.cjs), subject: `fix(quick-261127-bnd): the intel pipeline halts at calibrate when no approval gate is supplied (F8, Canon Part 9)`. Commit B (2 files: the admin test and lib/mcp/tool-router.cjs), subject: `fix(quick-261127-bnd): orchestration admin returns one fixed line, not the command text (F10)`.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
red intel-gate 3 2 \
&& red admin 1 3 \
&& green intel-gate tests/test-261127-bnd-intel-no-gate.cjs 5 \
&& green admin tests/test-261127-bnd-admin-not-available.cjs 4 \
&& base \
&& has 223-intel '39 passed, 0 failed' sb tests/test-223-intel-pipeline.cjs \
&& has 265-roster '24 passed, 0 failed' sb tests/test-265-intel-roster-fan.cjs \
&& has dk1 '34 passed, 0 failed' sb tests/test-quick-260910-dk1-intel-pipeline-lens-contract.cjs \
&& has grouped-reference 'ALL PASS' sb tests/test-tool-router-grouped-reference.cjs \
&& has 205 '20 checks passed' sb tests/test-205-surface-fence.cjs \
&& has 311 'GREEN' sb tests/test-311-admin-visibility.cjs \
&& has rooms-open '10 passed, 0 failed' sb tests/test-rooms-open-actually-switches.cjs \
&& has kwl '37 passed, 0 failed' sb tests/test-kwl-meeting-mcp-honesty.cjs \
&& has 270 '5 passed, 0 failed' sb tests/test-270-tool-schema-budget.cjs \
&& has 267 'RESULT: PASS=2 FAIL=2' sb tests/test-267-mcpv2-zod4-contract.cjs \
&& A=$(cm 'fix(quick-261127-bnd): the intel pipeline') \
&& B=$(cm 'fix(quick-261127-bnd): orchestration admin') \
&& files "$A" lib/core/intel-pipeline.cjs tests/test-261127-bnd-intel-no-gate.cjs \
&& files "$B" lib/mcp/tool-router.cjs tests/test-261127-bnd-admin-not-available.cjs \
&& git diff --quiet "$B^" "$B" -- tests/fixtures tests/test-270-tool-schema-budget.cjs \
&& test "$(git show "$B:lib/mcp/tool-router.cjs" | sed -n "/^const ORCHESTRATION_COMMANDS/,/^];/p" | grep -c "'admin'")" -eq 1 \
&& echo TASK9-OK
    </automated>
  </verify>
  <done>The 2 red logs show `3 passed, 2 failed` and `1 passed, 3 failed`. After the fixes the tests print `5 passed, 0 failed` and `4 passed, 0 failed`: a call with no gate fetches nothing and writes nothing, and the admin answer is the fixed line on 3 surfaces. The 9 passing regression tests keep their results; the zod contract test keeps `PASS=2 FAIL=2`. No fixture and no byte pin changed; `admin` is still in the enum. 2 commits hold exactly 2 files each. The command prints TASK9-OK.</done>
</task>

<task type="auto">
  <name>Task 10: The runner of the gate, the final regression, the acceptance run after the last commit, records</name>
  <files>tests/run-all-261127-bnd.sh</files>
  <read_first>tests/run-all-261118-o1d.sh (the form of a quick runner); the sections "The gate of this branch", "Base-green preflight" and "Pins and baselines" of this plan</read_first>
  <action>
Step 1. Create tests/run-all-261127-bnd.sh in the form of tests/run-all-261118-o1d.sh (a `run` function, PASS and FAIL counts, a last line `PASS=<n> FAIL=<n>`, exit 0 only when FAIL is 0). The `run` function gives each leg its own new temp HOME, USERPROFILE, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME under one temp folder of the script, sets `MINDRIAN_BRAIN_URL` to `http://127.0.0.1:9`, and unsets `CLAUDE_ACTIVE_ROOM`, `CLAUDE_CODE_SESSION_ID` and `MINDRIAN_ROOM` for the leg. The legs run one after the other. The script removes its temp folder at exit. Header comment: this is the runner of the gate of the branch fix/261127-boundary (first cut); the 10 findings and the 15 shell lines; the list of the tests that were red before this quick (the list of this plan, with their results) and the sentence that they are not legs; the sentence that the acceptance roll-up is run beside this runner, in a temp home (gate commands G0, G1, G3 and G4 of the plan).

Legs (78): the 9 new tests; the 27 tests of the baseline group "The findings" and the 33 tests of the baseline group "The scripts of the shell lines" of this plan (a `.sh` test runs with `bash`, the others with `node --no-warnings`); the 5 generator checks (build-skill-mirrors, build-command-registry, build-connector-registry, build-orchestration-projection and build-harness-manifest, each with `--check`); `node scripts/check-render-coverage.cjs --check`; one leg that fails when `node scripts/check-substrate.cjs --baseline` does not print 202; one leg that fails when an em dash or an en dash is in a file that this quick created or edited (use the byte patterns of the o1d runner; list the 56 files by explicit path); one leg that fails when commands/update.md or skills/update/SKILL.md matches the shape `confirmed in the field by` plus 2 capitalised words.

Step 2. Run `bash tests/run-all-261127-bnd.sh` with a timeout of 600 seconds (gate command G2). The last line must be `PASS=78 FAIL=0`.

Step 3, commit. `git add -- tests/run-all-261127-bnd.sh`, then `git commit` with the same path after `--`. Subject: `test(quick-261127-bnd): runner for the gate of the boundary branch`. The pre-commit hook must run.

Step 4. `git status --porcelain --untracked-files=no` must print nothing. `git log --format=%s origin/main..HEAD` must print 10 lines, and each must hold `(quick-261127-bnd)`.

Step 5, the acceptance run after the last commit (gate command G3). Run `node scripts/doctor.cjs --acceptance` with the same temp home as in Task 1 (`HOME` and `USERPROFILE` set to the folder doctor-home, `MINDRIAN_HOME` set to its folder `.mindrian`), with a timeout of 600 seconds, and save standard output and standard error to `.planning/quick/261127-bnd-boundary-fixes/doctor-after.txt`. Do not run it with the home of the session. Do not stop on exit 1.

Step 6, the done rule of the gate (gate command G4). Compare the 2 records: every point with a PASS line before must have a PASS line after. The verify command of this task does the compare. If a point is not in the PASS set after, do not repair it without a cause: report the point id, its line in doctor-after.txt and the commit that is the likely cause, and stop.

Step 7. Run each red-before test once more through the verify command. A changed result stops the task.
  </action>
  <verify>
    <automated>
. .planning/quick/261127-bnd-boundary-fixes/verify-prelude.sh
pts() { grep -E "^$1  [a-z0-9-]+:" "$2" | sed -E "s/^$1  ([a-z0-9-]+):.*/\1/" | sort -u; }
has runner 'PASS=78 FAIL=0' bash tests/run-all-261127-bnd.sh \
&& has rs-nl 'suite: 14/16 passed (2 failed)' sb lib/memory/test-rs-nl-to-query.cjs \
&& pfq sqlite-ops tests/test-sqlite-ops.cjs 49 3 \
&& pfq sqlite-concurrent tests/test-sqlite-concurrent.cjs 3 1 \
&& has 267 'RESULT: PASS=2 FAIL=2' sb tests/test-267-mcpv2-zod4-contract.cjs \
&& has 363-contract 'PASS: 5 FAIL: 3' sb tests/test-363-command-contract.cjs \
&& has 359 '16 passed, 2 failed' sb tests/test-359-prose-budget.cjs \
&& has 3696-voice 'PASS: 11 FAIL: 1' sb tests/test-3696-voice-first-budget.cjs \
&& has 3696-doctrine 'PASS: 25 FAIL: 1' sb tests/test-3696-operation-doctrine.cjs \
&& has 358-b2-part8 'passed=6 failed=1' sb tests/test-358-b2-part8.cjs \
&& has 234 '18 passed, 1 failed' sb tests/test-234-plugin-root-migrated.cjs \
&& no 273 sb tests/test-273-substrate-baseline-honest.cjs \
&& no 209 sb tests/test-209-declared-implies-wired.cjs \
&& grep -q '^Acceptance ' "$Q/doctor-before.txt" \
&& grep -q '^Acceptance ' "$Q/doctor-after.txt" \
&& test "$(pts PASS "$Q/doctor-before.txt" | wc -l)" -ge 1 \
&& test -z "$(comm -23 <(pts PASS "$Q/doctor-before.txt") <(pts PASS "$Q/doctor-after.txt"))" \
&& test "$(git rev-list --count origin/main..HEAD)" -eq 10 \
&& test "$(git log --format=%s origin/main..HEAD | grep -c '(quick-261127-bnd)')" -eq 10 \
&& ! git log --format=%B origin/main..HEAD | grep -q 'in the field by' \
&& test -z "$(git status --porcelain --untracked-files=no)" \
&& C=$(cm 'test(quick-261127-bnd): runner') \
&& files "$C" tests/run-all-261127-bnd.sh \
&& echo TASK10-OK
    </automated>
  </verify>
  <done>The runner ends with `PASS=78 FAIL=0`. The 12 red-before tests keep their results. doctor-before.txt and doctor-after.txt exist, both made with the same temp home, and every acceptance point that passed before passes after. The branch has 10 commits on top of origin/main, each with the subject scope `(quick-261127-bnd)`. No commit message holds the name shape. No tracked file has an uncommitted change. The command prints TASK10-OK.</done>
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
| text to a shell | text that the person did not type (a transcript, a pasted document, words that the model extracted) and free text must not reach a command line; F17 and the 15 shell lines |
| text file to other programs on the machine | a file with words of the room must not be in a shared folder with a name that can be guessed |
| repository to outside readers | the repository is public; no personal name; F16 |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-bnd-01 | Information disclosure | scripts/rs-explain-command.cjs remote Cypher leg | mitigate | the leg is removed; cases D1 to D5 assert 0 `fetch` calls with and without a bound room; S1 pins the absence; outside evidence (b) |
| T-bnd-02 | Information disclosure | command, skill and pipeline text that sends room content to a Brain tool, or that names a tool that does not exist | mitigate | the 3 command files and the pipeline step are rewritten; case B1 scans 238 files with the exact rule; B3 checks tool names, bare names included; B6 and B7 pin the 2 search lines |
| T-bnd-03 | Information disclosure | a chat Theo connector with no shim has no Part 8 guard | accept | there the instruction text is the only control; B1 pins the text; a guard for that connector is not in this quick |
| T-bnd-04 | Tampering | room_graph graph-query, write statements | mitigate | read-only handle and the first-keyword rule; cases Q1, Q2, Q3, Q5, Q10, Q12, Q16; outside evidence (c) |
| T-bnd-05 | Tampering, Information disclosure | graph-query, `VACUUM INTO` or ATTACH writes a file at a model-given path | mitigate | the first-keyword rule refuses both before any open; cases Q4, Q14 |
| T-bnd-06 | Tampering | a read creates room.db in any folder | mitigate | the read-only open makes nothing; cases Q9, Q12 |
| T-bnd-07 | Denial of service | graph-query refuses PRAGMA and leaves 2 sidecar files | accept | the help text gives the schema; the sidecar files are normal SQLite state and the next read-write close removes them; case Q13 pins what may appear |
| T-bnd-08 | Tampering | commands/graph.md line 122, lazygraph from a shell | accept | a shell command that the person approves; not the MCP tool path; recorded in "Observed" |
| T-bnd-09 | Elevation of privilege | lib/core/intel-pipeline.cjs default gate approves | mitigate | the default does not approve; case G1 (0 fetch, 0 write, room tree unchanged) |
| T-bnd-10 | Information disclosure | orchestration admin returns the key-administration text | mitigate | one fixed line on every surface; cases A1 to A3 |
| T-bnd-11 | Repudiation | false sentences in whitespace.md, file-meeting.md and filing-protocol.md | mitigate | the sentences state what the code does; cases W1, M1, M2 |
| T-bnd-12 | Information disclosure | a personal name in commands/update.md and its mirror | mitigate | the line is replaced; case U1 matches a shape, not the name; residual: git history, 2 dist copies and other tracked files (owner item) |
| T-bnd-13 | Elevation of privilege | pasted first input inside a double-quoted shell argument | mitigate | the instruction uses the MCP tool in every session; no CLI path stays; cases X1, X2 |
| T-bnd-14 | Elevation of privilege | 15 instruction lines put a transcript name, extracted words, claim words or a free answer on a shell command line, with quotes or with no quotes | mitigate | each of the 9 scripts takes the text from a file that the Write tool made; the 15 lines hold a file path only; cases S1, S2, R1, R2, P1, Q1, Q2, C1, C4, X1, B1, B2, V1, F1 prove that a payload arrives as plain text and makes no canary file; cases S5, R6, D1 pin the lines; class P4 has 0 hits (case X8); control case K0 proves that the canary check can see a run; outside evidence (a) |
| T-bnd-15 | Elevation of privilege | the lower classes stay on a shell command line: 19 `$ARGUMENTS` lines, 6 lines of class P2 and 6 lines of class P5 | accept | the person typed or picked the value in the person's own session; the 3 ratchet lists pin a count for each entry, so a new line fails (cases X4, X5, X10); residual: text that the person pastes after a slash command; owner of the repair: Phase 401 hygiene, after F1 |
| T-bnd-16 | Tampering | a name file with a second line could add a key to the frontmatter of ROOM.md or PROFILE.md | mitigate | the file forms of room-registry and create-speaker-profile take the first line only; case R2 |
| T-bnd-17 | Information disclosure | a text file with a name, a question or a topic of the room in a temp folder | mitigate | one private directory for each flow, made by `mktemp -d` (mode 700, random name, outside the room and the repository), removed at the end of the flow; cases S5, R6 and D1 pin `mktemp -d` and the removal sentence in the lines; residual: the scratch folder of commands/dominant-designs.md and the payload file of commands/bono.md line 121 are older than this quick |
| T-bnd-18 | Spoofing | a test of scripts/research-speaker reaches the real `curl` | mitigate | a stub `curl` is first on PATH; each case checks `command -v curl` before it runs the script; the red and green cases use `--list-queries` or the stub only |
| T-bnd-19 | Elevation of privilege | a here-document would put the text in the shell command | mitigate | the rule uses the Write tool; the shell reads only a path that a fixed command printed; the instruction lines hold no here-document |
| T-bnd-20 | Denial of service | in Git Bash on Windows the shell and the Write tool can name 2 different temp folders | mitigate | the fixed command prints the path with `cygpath -m` there; a wrong path fails closed (the script refuses a file that it cannot read); UNVERIFIED on Windows: a record for the Desktop check of the owner |
| T-bnd-21 | Denial of service | graph-query has no time limit and no row limit | accept | outside the goal of F7 (plan check r2, a warning); recorded in "Not in this quick" |
| T-bnd-22 | Repudiation | the acceptance gate in a temp home does not watch 5 of 25 points | accept | the 5 points read the install of the person; the watched point mcp-surface-tool-count and the router tests cover the MCP server start; the main session runs outside evidence (d) |
| T-bnd-SC | Tampering | npm installs | accept | this plan installs no new package; `npm ci --ignore-scripts` installs the shrinkwrap of origin/main and runs no install script |
</threat_model>

<verification>
Run at the root of the new worktree:
1. The 10 automated commands print PREFLIGHT-OK, TASK2-OK, TASK3-OK, TASK4-OK, TASK5-OK, TASK6-OK, TASK7-OK, TASK8-OK, TASK9-OK and TASK10-OK.
2. `bash tests/run-all-261127-bnd.sh` ends with `PASS=78 FAIL=0`.
3. The gate command G4 prints nothing: every acceptance point that passed in doctor-before.txt passes in doctor-after.txt. Both runs used the same temp home.
4. `git log --format=%s origin/main..HEAD` shows 10 commits, each with `(quick-261127-bnd)`.
5. `git diff --stat origin/main..HEAD -- tests/fixtures tests/test-270-tool-schema-budget.cjs data package.json npm-shrinkwrap.json` prints nothing.
6. `git diff --name-only origin/main..HEAD | sort` equals the 56 files of the frontmatter list `files_modified`, sorted.
7. `node scripts/check-substrate.cjs --baseline` reports 202. `node scripts/build-skill-mirrors.cjs --check` prints OK. `node scripts/build-harness-manifest.cjs --check` prints OK.
8. The 9 red logs under `.planning/quick/261127-bnd-boundary-fixes/red/` hold the expected red summary lines.
9. The SUMMARY starts with the 4 points of OR-47, written before the first edit.

Not a check of the executor: the main session makes the 4 records of the section "Outside evidence" after the build.
</verification>

<success_criteria>
- F1: rs-explain makes 0 network calls for a room question, bound or unbound, and answers it from the room's own room.db.
- F2, F3: the text rule finds 0 lines in 238 command and skill files; compare-ventures names `brain_search` with `query` and `topK`; the 2 analogy search lines name the registered tool and send a generic handle only.
- F7: a model-written write statement through graph-query changes no row, VACUUM INTO and ATTACH write no file, and the answer is a refusal with the error flag.
- F8: a call with no gate fetches nothing and writes nothing.
- F10: orchestration admin answers one fixed line on 3 surfaces.
- F12, F14, F16: the 3 sentences are true (2 command files and 1 reference file); the name is gone from the command file and its mirror.
- F17: no instruction file puts the first input on a shell command line.
- Shell lines: the 15 instruction lines hold a file path and no text placeholder; each file is in a private directory that the flow removes; a payload with a command substitution, backticks and both quote kinds reaches each of the 9 scripts as plain text and runs nothing.
- Scan: the strict classes P1 and P4 have 0 hits; the ratchet lists of the classes P2, P3 and P5 hold 16 pairs, 32 files and 12 entries, each with its count, and a new line of a class fails.
- Gate: the runner ends with `FAIL=0`, and every acceptance point that passed before the first edit passes after the last commit, in the same temp home.
- No fixture and no byte pin moved. Exactly 2 existing assertion sets moved (T3; the F12 allowance in leg P1), with the stated values.
- No test of the baseline lists changed its result. Every red-before test kept its result.
- No frontmatter changed, so the F1 codemod can run on top of this branch.
</success_criteria>

<output>
The file `.planning/quick/261127-bnd-boundary-fixes/261127-bnd-SUMMARY.md` in the new worktree starts in Task 1, before the first edit, with the answers of the builder to the 4 points of owner ruling OR-47. Complete it when the build is done, in STE-style English with the fixed report fields (STATUS, CHANGED, VERIFIED, UNVERIFIED, RISKS, NEXT). Record: the worktree, the branch name and the base commit; the 10 commit ids; the 9 red summary lines and the 9 green summary lines; the results of the 2 deciding tests (F1: `fetch` calls for each of D1 to D5 before and after; F7: rows changed before and after); for each of the 15 shell lines: the script, the new flag and the case that proves it; the last line of the runner; the summary line and the FAIL ids of doctor-before.txt and of doctor-after.txt, and the output of the gate command G4; the 2 moved assertion sets (T3 and the P1 allowance); the statement that no fixture, no byte pin and no frontmatter moved; the red-before list with unchanged results.

Do not write a record of the section "Outside evidence". The main session makes those records. The SUMMARY names them as open.

Record under UNVERIFIED: Windows (the read-only open, the sidecar files, the file inputs of the 3 bash scripts and the fixed command of the private directory in Git Bash were proven on Linux only); a terminal session that shows the tool `detect_dual_path` (not run in a live session); a live model session that follows one of the 15 new instruction lines (the tests prove the scripts and the text, not the model); Node v22.18.0 exactly (proven on v22.23.1); the 5 acceptance points that the temp home does not watch.

Record under RISKS: the 2 dist copies of the old text and of the name; the lower classes of shell lines (19 `$ARGUMENTS` lines, 6 lines of class P2, 6 lines of class P5; owner: Phase 401 hygiene, after F1); the permission prompt for the topic file in `/mos:rs-experts` until the F1 audit adds `Write`; the lines that name a query pattern as if it was a tool; graph-query with no time limit and no row limit; the orchestration description that still says "handle admin"; the pin `16 passed, 2 failed` of tests/test-359-prose-budget.cjs, which the card-fire branch edits.

Record under NEXT: the main session reviews the 10 commits and makes the outside evidence, then the F1 codemod runs on top of the merged boundary work. Nothing is pushed or merged without the owner.

Do not write the personal name in the SUMMARY. No em dash, no en dash, no user name, no host name, no home path. Write table statements with a hyphen (CREATE-TABLE, DROP-TABLE).

Do not commit this plan or the SUMMARY; the main session decides that commit. Do not edit .planning/STATE.md.
</output>
