---
phase: quick-261127-spx
quick_id: 261127-spx
plan: 01
type: execute
wave: 1
depends_on: []
# Edited files. Task 4 also commits 10 kit files of plan 405-00a Task 1, unchanged (see Task 4).
files_modified:
  - scripts/check-schema-aliases.cjs
  - scripts/check-substrate.cjs
  - tests/test-261127-spx-spike-scratch-exception.cjs
autonomous: true
requirements: [QUICK-261127-spx]
owner_decision: "Narrow exception (card answer 2026-11-27, LOCKED): the guards learn that the path .planning/spikes/405-desktop/ is a scratch area; everything else stays guarded; no --no-verify"

must_haves:
  truths:
    - "A commit that stages only files under .planning/spikes/405-desktop/ passes the staged scan of the schema guard and the --diff scan of the substrate guard, for scratch tables and for a node:sqlite require"
    - "The same content under lib/, under .planning/spikes/406-other/ and under .planning/spikes/405-desktop-two/ is refused by both guards"
    - "Under the spike folder, the substrate guard still refuses an openGraph call, a raw write to nodes and a require of room-db.cjs"
    - "A file renamed from the spike folder to lib/ is refused by the schema guard"
    - "The measured substrate baseline count stays 203 and no existing test changes its result"
    - "The 10 kit files of plan 405-00a Task 1 are in one commit that passed the pre-commit hook; no file under node_modules is tracked"
  artifacts:
    - path: "tests/test-261127-spx-spike-scratch-exception.cjs"
      provides: "15 cases: 2 acceptance cases, 8 must-stay-refused controls, 1 rename case, 1 deletion case, 3 pins"
      contains: "261127-spx scratch exception"
    - path: "scripts/check-schema-aliases.cjs"
      provides: "Staged scan that leaves out the one scratch folder"
      contains: "SCRATCH_DDL_PATH_PREFIXES"
    - path: "scripts/check-substrate.cjs"
      provides: "Diff-only exemption of the m3 rule for the one scratch folder"
      contains: "DIFF_ONLY_PREFIX_RULE_EXEMPTIONS"
  key_links:
    - from: "scripts/check-schema-aliases.cjs (readStagedContent_default)"
      to: "git diff --cached"
      via: "one exclude pathspec argument for each entry of SCRATCH_DDL_PATH_PREFIXES"
      pattern: ':\(exclude\)'
    - from: "scripts/check-substrate.cjs (isDiffExemptHit)"
      to: "DIFF_ONLY_PREFIX_RULE_EXEMPTIONS"
      via: "prefix test on the path of the staged file, then rule test"
      pattern: 'DIFF_ONLY_PREFIX_RULE_EXEMPTIONS'
    - from: "scripts/hooks/pre-commit (lines 412 to 424, not edited)"
      to: "both guards"
      via: "node $REPO_ROOT/scripts/<guard>, REPO_ROOT from git rev-parse --show-toplevel"
      pattern: 'check-substrate\.cjs" --diff'
---

<objective>
Teach the 2 pre-commit guards that the folder .planning/spikes/405-desktop/ is a scratch area, and then commit the Desktop spike kit of plan 405-00a Task 1 through the hook.

Purpose: the pre-commit hook refuses the commit of the spike kit. The kit tests, inside Claude Desktop, that a write and the sqlite timeout option work. For that test it needs 2 scratch tables (`t`, `writes`) in a scratch database in a temp folder, and 2 `require('node:sqlite')` lines. The schema guard (Phase 108 D-05) and the substrate guard (rule M3) refuse both. Neither guard has an exemption for the spike folder. The owner ruled on 2026-11-27 (LOCKED): add a narrow exception; everything else stays guarded; no `--no-verify`.

Output:
1. tests/test-261127-spx-spike-scratch-exception.cjs (red first, then green).
2. One narrow entry in each guard, each with a comment (reason, owner ruling date, removal condition).
3. Commit 1: the 2 guard files and the test. Commit 2: the 10 kit files, unchanged.

DDL note: this plan writes the SQL keyword pair as CREATE-TABLE, with a hyphen. The schema guard scans every staged file, and this plan is such a file. In code, the real keyword pair has a space.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
@$HOME/.claude/protocols/agent-interaction-protocol.md
</execution_context>

<context>
@CLAUDE.md
@scripts/check-schema-aliases.cjs
@scripts/check-substrate.cjs
@tests/test-substrate-contract.cjs

Repository: the worktree ~/dev/MindrianOS-Plugin-405, branch work/405-desktop. Run every command at the repository root.

## Facts the planner checked on 2026-11-27 (PROVEN unless marked)

Guards and hook:
- scripts/hooks/pre-commit is byte-identical to the installed hook. It sets REPO_ROOT with `git rev-parse --show-toplevel`, so a commit in this worktree runs the guard files of this worktree. Line 413 runs `node scripts/check-schema-aliases.cjs` (the staged scan). Line 424 runs `node scripts/check-substrate.cjs --diff`. Line 285 runs the `--check-sendpacket` mode. No other hook block fires for scripts/check-*.cjs, tests/*.cjs or .planning/spikes/ paths. No `.room-root` file is on the path of the spike folder.
- The staged scan of the schema guard (function `readStagedContent_default`, lines 269 to 278) reads `git diff --cached --unified=0` as one text. It does not know file paths. It scans every staged file of every type, removed lines included. It has no path exemption today. The modes `--file` and `--sql` scan a given text.
- The substrate guard has 2 exemption forms. `ALLOWED_DIRECT_IMPORT` (lines 63 to 177) is a list of anchored regular expressions; an entry turns off all 6 rules for the path, in every scan mode. `DIFF_ONLY_RULE_EXEMPTIONS` (lines 211 to 214) maps one exact file path to a set of rule labels; it applies to the `--diff` scan only (function `isDiffExemptHit`, lines 216 to 219). The label of rule M3 is `m3-direct-sqlite-require`.
- The `--baseline` scan (`scanRepo`) reads lib/ and scripts/ only. It never reads .planning/.

The kit (read-only run of both guards on the real files):
- The substrate `--diff` scan gives exactly 2 hits, both `m3-direct-sqlite-require`, at .planning/spikes/405-desktop/probe-lib.cjs lines 148 and 324. No other rule hits a kit file.
- The schema guard gives exactly 2 findings, the tables `t` (line 158) and `writes` (line 319) of probe-lib.cjs. The 9 other kit files give 0 findings.
- The 10 kit files hold no user name, no host name, no `/home/` string, no em dash and no en dash. results.json holds 2 local leg runs with 16 events each, all `pass`.
- `.planning/*` is ignored (.gitignore line 97). A kit file needs `git add -f`. The path tests/test-261127-spx-spike-scratch-exception.cjs is free and is not ignored.

Proven in a scratch git repository (git 2.43.0), outside this worktree:
- `git diff --cached --unified=0 -- . ':(exclude).planning/spikes/405-desktop/'` drops that folder and nothing else. With this text the schema guard accepts a spike folder file and still refuses the same content under lib/, under .planning/spikes/406-other/ and under .planning/spikes/405-desktop-two/. A lib/ file staged together with a spike file is still refused.
- A pure rename from the spike folder to lib/ passes the schema guard today (exit 0, the diff holds no content line). With the exclude argument the same rename is refused (exit 1), because git then reports the lib/ file as an added file.
- The deletion of the spike folder is refused by the schema guard today (the removed lines hold the statements). With the exclude argument it is accepted.
- `git commit -m <text> -- <paths>` shows the hook only the named paths. A file that another session staged stays staged and stays out of the commit.
- A private index (`GIT_INDEX_FILE=<temp file>`, then `git read-tree HEAD`, then `git add -f`) holds only the files that the command adds. The shared index does not change. A guard that runs with the same variable reads the private index.

Baselines (run at HEAD 13aa4988f; HEAD a63e59f01 changed no guard, no test and no spike file):
- tests/test-precommit-hook-aliases.cjs: exit 0, 7 lines that start with `PASS:`.
- tests/test-substrate-contract.cjs: `Substrate Contract suite: 10 passed, 0 failed`.
- tests/test-273-substrate-baseline-honest.cjs: exit 1 BEFORE this quick. Measured 203, documented 204 (docs/architecture/SUBSTRATE-BASELINE.md, section of 2026-10-02). This failure is not caused by this quick. Do not repair it here.
- tests/test-400-selection-domain.cjs: `6 passed, 0 failed` (case L5 runs the staged scan on the shared index).
- tests/test-239-sendpacket-parked.cjs: `6 passed, 0 failed`. tests/test-3551-chokepoint.cjs: exit 0. tests/test-400-domain-store.cjs: `8 checks passed`.

Node modules: this worktree has its own root node_modules (129 entries), and the kit has its own node_modules. The 2 guards, their tests and the new test use Node built-in modules only. NODE_PATH: not necessary. Node v22.23.1.

## Design choices (planner discretion, inside the owner ruling)

- Schema guard: the exemption is one path prefix that git applies as an exclude pathspec. Reason: the staged scan has no file knowledge, so a path filter in git is the smallest change, and it closes the rename route.
- Substrate guard: the exemption is diff-only and holds the m3 rule only, for the folder prefix. It follows the `DIFF_ONLY_RULE_EXEMPTIONS` form. It is NOT an `ALLOWED_DIRECT_IMPORT` entry, because that form turns off all 6 rules. The 5 other rules stay active in the spike folder (plan 405-00a limit: the probe opens no room.db of a room).
- The entry is the folder prefix, not one file. Later tasks of plan 405-00a add files under the same folder.

## Pins and baselines

- No existing pin moves. No test pins the length or the content of `ALLOWED_DIRECT_IMPORT`; this quick does not edit that list. tests/test-room-birth.cjs line 356 (`isAllowedPath` of lib/core/navigation/room-birth.cjs) stays true. No test names `DIFF_ONLY_RULE_EXEMPTIONS`.
- Substrate baseline: measured count stays 203 (the new entry is diff-only, and `--baseline` does not read .planning/). The documented number stays 204. tests/test-273-substrate-baseline-honest.cjs keeps its failure `203 !== 204`.
- New pins (added by the new test): `SCRATCH_DDL_PATH_PREFIXES` has exactly 1 entry; `DIFF_ONLY_PREFIX_RULE_EXEMPTIONS` has exactly 1 entry with exactly 1 rule. A wider exception then needs a test change.

## Limits (hard)

- No `--no-verify`. No `COMMIT_NO_VERIFY`. No merge, no rebase, no push, no `git stash`, no `git add -A`, no `git add .`, no `git commit -a`. Other agents write under .planning/phases/ in this worktree at the same time: stage explicit paths only, and commit with the same explicit paths after `--`.
- Do not edit: `ALLOWED_DIRECT_IMPORT`, `ALLOWED_EXISTING_TABLES`, `DIFF_ONLY_RULE_EXEMPTIONS`, aliases.yml, scripts/hooks/*, docs/architecture/SUBSTRATE-BASELINE.md, any kit file, .planning/phases/**, .planning/STATE.md, .planning/ROADMAP.md.
- Do not add the table names `t` or `writes` to any allow-list. That would allow them in every folder.
- Do not weaken an assertion of an existing test.
- No raw host name, no user name and no home path in a tracked file. No em dash and no en dash in any file.
- Do not write the SQL keyword pair with a space and a following word in a comment, in a test source line, in the SUMMARY or in a commit body. In the test, build the keyword pair at run time.
- A failing check stops the task. Report it. A subagent does not address the owner.
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Write the red test for the scratch exception</name>
  <files>tests/test-261127-spx-spike-scratch-exception.cjs</files>
  <read_first>scripts/check-schema-aliases.cjs (lines 263 to 290 and 490 to 532), scripts/check-substrate.cjs (lines 184 to 219, 380 to 441, 515 to 551), tests/test-substrate-contract.cjs (lines 34 to 78, the `test` helper and the output lines), tests/test-235-cirs-commit-gate-worktree.cjs (lines 88 to 100, the temp repository idiom)</read_first>
  <behavior>
    Each case starts from a base commit with a clean index. The fixture body has 2 lines with a `require('node:sqlite')` call, 1 statement that makes the table `t` and 1 statement that makes the table `writes`.
    - A1 (red today): a fixture staged at .planning/spikes/405-desktop/probe-lib.cjs; the schema guard exits 0.
    - A2 (red today): same file; the substrate guard with `--diff` exits 0.
    - B1, B2 (green today and after): the fixture at lib/feature/probe-lib.cjs; the schema guard exits 1 and names the tables `t` and `writes`; the substrate guard exits 1 and names the path and the label `m3-direct-sqlite-require`.
    - C1, C2 (green today and after): the same 2 checks for .planning/spikes/406-other/probe-lib.cjs.
    - D1, D2 (green today and after): the same 2 checks for .planning/spikes/405-desktop-two/probe-lib.cjs.
    - E1 (red today): the fixture is committed in the spike folder, then moved with `git mv` to lib/feature/probe-lib.cjs; the schema guard exits 1.
    - F1 (green today and after): a file at .planning/spikes/405-desktop/bad.cjs with an `openGraph(roomDir)` call, a statement text with `INSERT INTO nodes`, and a require of `../../../lib/core/room-db.cjs`; the substrate guard exits 1 and names the labels `opengraph-bypass`, `raw-graph-write` and `chokepoint-require`.
    - G1 (red today): the real scripts/check-schema-aliases.cjs exports `SCRATCH_DDL_PATH_PREFIXES`, deep-equal to the 1-entry list `.planning/spikes/405-desktop/`.
    - G2 (red today): the real scripts/check-substrate.cjs exports `DIFF_ONLY_PREFIX_RULE_EXEMPTIONS` with exactly 1 entry: `prefix` equal to `.planning/spikes/405-desktop/`, and `rules` with exactly the 1 label `m3-direct-sqlite-require`.
    - G3 (green today and after): `isAllowedPath('.planning/spikes/405-desktop/probe-lib.cjs')` of the real substrate guard is false.
    - M1 (red today): the spike folder fixture and the lib/ fixture staged together; the schema guard exits 1 with exactly 2 report lines that hold `Table:` (case-sensitive; 4 today); the substrate guard exits 1, names lib/feature/probe-lib.cjs, and its report does not hold the string `.planning/spikes/405-desktop/`.
    - X1 (red today): the fixture is committed in the spike folder, then removed with `git rm`; the schema guard exits 0.
  </behavior>
  <action>
First run `git branch --show-current`; it must print `work/405-desktop`; else stop. Create tests/test-261127-spx-spike-scratch-exception.cjs with the Write tool. Use Node built-in modules only (node:assert/strict, node:fs, node:os, node:path, node:child_process). Follow the direct-CJS style of tests/test-substrate-contract.cjs.

Header comment: quick 261127-spx; owner ruling 2026-11-27 (narrow exception, the folder .planning/spikes/405-desktop/ is a scratch area); removal rule (delete this test in the commit that removes the 2 guard entries, after the spike folder is deleted). Do not write the SQL keyword pair with a space and a following word in any comment.

Harness. Make a temp folder with `fs.mkdtempSync` under `os.tmpdir()` (prefix `mos-261127-spx-`). In it make: an empty file for the git global config, an empty folder for hooks, and the folder `repo`. Build one child environment and use it for every git call and every guard call: a copy of `process.env`, with `GIT_CONFIG_GLOBAL` set to the empty file and `GIT_CONFIG_NOSYSTEM` set to `1`, and WITHOUT the keys `GIT_INDEX_FILE`, `GIT_DIR`, `GIT_WORK_TREE`, `MINDRIAN_HOOK_STAGED_FILES`, `MINDRIAN_HOOK_STAGED_CONTENT_DIR` and `MINDRIAN_HOOK_STAGED_DIFF`. In `repo`: `git init`, set `user.email` to `t@example.invalid`, `user.name` to `t`, and `core.hooksPath` to the empty folder. Copy the 2 real guard files from this repository's scripts/ folder into `repo/scripts/` at run time (the guards take their root from their own location). Commit them as the base commit. Run a guard as a child process: `process.execPath` with `repo/scripts/check-schema-aliases.cjs` and no argument, or with `repo/scripts/check-substrate.cjs` and `--diff`; working folder `repo`; read the exit status and stderr. Call git with `spawnSync` and an argument array (no shell string). Stage with `git add -f`. Remove the temp folder at the end, also after a failure.

Fixture body. Build the keyword pair at run time: join the 2 words `CREATE` and `TABLE` with 1 space, and put the result into the 2 statement lines. Reason: the staged scan of the schema guard reads this test file when it is committed, and tests/ has no exemption in that scan.

Cases. Implement the 15 cases of the behavior block. Each case name starts with its id and 1 space (for example `A1 schema guard: ...`). Wrap each case so that a thrown error is counted and the next case still runs. For G1, G2 and G3, `require` the real guard files of this repository, not the copies. For E1, make the folder lib/feature in the temp repository before `git mv`.

Output contract (the verify commands read it). A passing case prints 2 spaces, `ok`, 3 spaces, the case name. A failing case prints 2 spaces, `FAIL`, 1 space, the case name. The last summary line is exactly `261127-spx scratch exception: <p> passed, <f> failed`. Print each failure message after the summary. Exit 1 when a case fails, else exit 0.

Do not edit a guard in this task. Run the test. Today it must exit 1 with `8 passed, 7 failed`; the 7 red cases are A1, A2, E1, G1, G2, M1 and X1. If the red set differs, stop and report the difference; do not change an assertion to fit.
  </action>
  <verify>
    <automated>T=$(mktemp); node tests/test-261127-spx-spike-scratch-exception.cjs > "$T" 2>&1; test $? -eq 1 && grep -q '^261127-spx scratch exception: 8 passed, 7 failed$' "$T" && for n in A1 A2 E1 G1 G2 M1 X1; do grep -q "^  FAIL $n " "$T" || echo "NOT RED: $n"; done | (! grep .) && for n in B1 B2 C1 C2 D1 D2 F1 G3; do grep -q "^  ok   $n " "$T" || echo "NOT GREEN: $n"; done | (! grep .) && node scripts/check-schema-aliases.cjs --file tests/test-261127-spx-spike-scratch-exception.cjs && ! LC_ALL=C.UTF-8 grep -nP '[\x{2013}\x{2014}]' tests/test-261127-spx-spike-scratch-exception.cjs && test -z "$(git status --short -- scripts/check-schema-aliases.cjs scripts/check-substrate.cjs)" && echo TASK1-RED-OK</automated>
  </verify>
  <done>The test file exists with 15 cases. The run exits 1 with `8 passed, 7 failed`; exactly A1, A2, E1, G1, G2, M1 and X1 are red; the 8 control cases are green. The test file passes the schema guard in `--file` mode. The 2 guard files are not edited. The command prints TASK1-RED-OK.</done>
</task>

<task type="auto">
  <name>Task 2: Add the narrow scratch entry to each guard</name>
  <files>scripts/check-schema-aliases.cjs, scripts/check-substrate.cjs</files>
  <read_first>scripts/check-schema-aliases.cjs (lines 263 to 290), scripts/check-substrate.cjs (lines 184 to 219 and 543 to 551)</read_first>
  <action>
Use the Edit tool. Change only the lines named here.

Edit 1, scripts/check-schema-aliases.cjs.
(a) Directly above the comment block of `readStagedContent_default` (line 263), add a frozen list constant `SCRATCH_DDL_PATH_PREFIXES` with exactly 1 entry: `.planning/spikes/405-desktop/` (with the final slash). Put a comment above it with these 3 labelled lines and 1 order note. `Reason:` the Phase 405 Desktop spike kit tests, in a scratch database in a temp folder, that a write and the sqlite timeout option work inside Claude Desktop; its scratch tables are never in a room.db, so Phase 108 D-05 (no parallel schema) does not apply to them. `Owner ruling: 2026-11-27` narrow exception, this exact folder only, every other path stays guarded. `Removal:` remove this entry and tests/test-261127-spx-spike-scratch-exception.cjs when the folder .planning/spikes/405-desktop/ is deleted. Order note: delete the folder first, in its own commit, while the entry is present (the scan also reads removed lines); remove the entry in a later commit. In this comment write "table-creation statements", not the SQL keyword pair.
(b) In `readStagedContent_default`, change the argument list of the git call. The new list is: `diff`, `--cached`, `--unified=0`, `--`, `.`, and then 1 argument for each entry of the constant: the text `:(exclude)` joined with the entry. Keep `cwd: REPO_ROOT`, the encoding and the failure branch as they are.
(c) Add `SCRATCH_DDL_PATH_PREFIXES` to the `module.exports` object at line 289.
Do not change `checkSqlAgainstAliases`, `scanSql`, `ALLOWED_EXISTING_TABLES`, the modes `--file` and `--sql` (they stay strict for every path), `--check-chokepoint` or `--check-sendpacket`.

Edit 2, scripts/check-substrate.cjs.
(a) Directly after `DIFF_ONLY_RULE_EXEMPTIONS` (line 214), add a list constant `DIFF_ONLY_PREFIX_RULE_EXEMPTIONS` with exactly 1 object: key `prefix` with the value `.planning/spikes/405-desktop/`, and key `rules` with a Set that holds exactly the label `m3-direct-sqlite-require`. Put a comment above it with the same 3 labelled lines. `Reason:` the Phase 405 Desktop spike kit requires `node:sqlite` to test the sqlite timeout option and a write in a scratch database in a temp folder; it opens no room.db of a room. `Owner ruling: 2026-11-27` narrow exception: this exact folder, the m3 rule only, the `--diff` scan only; the 5 other rules stay active in the folder; this is not an `ALLOWED_DIRECT_IMPORT` entry because that list turns off every rule in every scan mode. `Removal:` remove this entry and tests/test-261127-spx-spike-scratch-exception.cjs when the folder .planning/spikes/405-desktop/ is deleted.
(b) Extend `isDiffExemptHit(filePath, rule)`: keep the exact-path check first. Then return true when the path, with each backslash changed to a slash, starts with the `prefix` of an entry and the `rules` Set of that entry holds the rule. Else return false.
(c) Add `DIFF_ONLY_PREFIX_RULE_EXEMPTIONS` to `module.exports` (line 543).
Do not change `ALLOWED_DIRECT_IMPORT`, `DIFF_ONLY_RULE_EXEMPTIONS`, `isAllowedPath`, `scanLine`, `scanFiles`, `scanStaged`, `scanRepo` or `getStagedDiff`.

No em dash and no en dash in an added line. Run the new test: it must exit 0 with `15 passed, 0 failed`. If a control case (B, C, D, F, G3) turns red, the exception is too wide: correct the guard, not the test.
  </action>
  <verify>
    <automated>T=$(mktemp); node tests/test-261127-spx-spike-scratch-exception.cjs > "$T" 2>&1 && grep -q '^261127-spx scratch exception: 15 passed, 0 failed$' "$T" && node tests/test-precommit-hook-aliases.cjs > "$T" 2>&1 && test "$(grep -c '^PASS:' "$T")" -eq 7 && node tests/test-substrate-contract.cjs 2>&1 | grep -q '^Substrate Contract suite: 10 passed, 0 failed$' && node scripts/check-substrate.cjs --baseline | grep -q '^Found 203 violation(s)' && node scripts/check-schema-aliases.cjs --sql "$(git diff --unified=0 -- scripts/check-schema-aliases.cjs scripts/check-substrate.cjs)" && test "$(git diff --unified=0 -- scripts/check-schema-aliases.cjs scripts/check-substrate.cjs | grep '^+' | LC_ALL=C.UTF-8 grep -cP '[\x{2013}\x{2014}]')" -eq 0 && for f in scripts/check-schema-aliases.cjs scripts/check-substrate.cjs; do test "$(grep -c 'Owner ruling: 2026-11-27' $f)" -eq 1 && test "$(grep -c 'Removal:' $f)" -eq 1 && test "$(grep -c 'Reason:' $f)" -ge 1 || echo "COMMENT MISSING: $f"; done | (! grep .) && node -e "const s=require('./scripts/check-substrate.cjs');const a=require('./scripts/check-schema-aliases.cjs');process.exit(s.isAllowedPath('.planning/spikes/405-desktop/probe-lib.cjs')||a.ALLOWED_EXISTING_TABLES.includes('t')||a.ALLOWED_EXISTING_TABLES.includes('writes')?1:0)" && echo TASK2-GREEN-OK</automated>
  </verify>
  <done>The new test prints `15 passed, 0 failed`. tests/test-precommit-hook-aliases.cjs keeps 7 PASS lines. tests/test-substrate-contract.cjs keeps `10 passed, 0 failed`. The baseline scan still finds 203. Each guard has 1 comment with `Reason:`, `Owner ruling: 2026-11-27` and `Removal:`. The whole-file allow-list and the table allow-list are unchanged. The added lines pass the schema guard. The command prints TASK2-GREEN-OK.</done>
</task>

<task type="auto">
  <name>Task 3: Run the regression tests, run both guards on the real kit files, commit the guard change</name>
  <files>scripts/check-schema-aliases.cjs, scripts/check-substrate.cjs, tests/test-261127-spx-spike-scratch-exception.cjs</files>
  <read_first>The Baselines list in the context section of this plan</read_first>
  <action>
Step 1, regression. Run each test and compare with its baseline: tests/test-261127-spx-spike-scratch-exception.cjs (`15 passed, 0 failed`); tests/test-precommit-hook-aliases.cjs (exit 0, 7 PASS lines); tests/test-substrate-contract.cjs (`10 passed, 0 failed`); tests/test-400-selection-domain.cjs (`6 passed, 0 failed`); tests/test-239-sendpacket-parked.cjs (`6 passed, 0 failed`); tests/test-3551-chokepoint.cjs (exit 0); tests/test-400-domain-store.cjs (`8 checks passed`); tests/test-273-substrate-baseline-honest.cjs (exit 1 with `203 !== 204`, the failure from before this quick; the measured number must still be 203). A result that differs from its baseline stops the task. Exception: tests/test-400-selection-domain.cjs case L5 and tests/test-3551-chokepoint.cjs read the shared index; if one fails because another session staged a file, name that file in the SUMMARY and continue.

Step 2, both guards on the real kit files, staged in a private index (the shared index stays untouched). Set `IDX` to a new temp file name (`mktemp -u`). Run `git read-tree HEAD` and then `git add -f --` with the 10 explicit kit paths of Task 4, each command with `GIT_INDEX_FILE="$IDX"`. With the same variable: `git diff --cached --name-only` must list exactly 10 files and no node_modules path; `node scripts/check-schema-aliases.cjs` must exit 0; `node scripts/check-substrate.cjs --diff` must exit 0; `node scripts/check-schema-aliases.cjs --check-sendpacket` must exit 0. Remove the temp file. A non-zero exit stops the task; report the guard output.

Step 3, commit. `git add --` the 3 files of this task, by explicit path. Then `git commit` with the same 3 explicit paths after `--`. Subject: `fix(quick-261127-spx): narrow scratch exception for the 405 Desktop spike folder in the schema guard and the substrate guard`. Body, 3 short lines: the owner ruling date 2026-11-27; the exact prefix `.planning/spikes/405-desktop/` (schema guard: staged scan; substrate guard: m3 rule, diff scan); the removal rule. End the message with the attribution lines that the executing session's own system reminder gives (do not copy a model name from this plan). The pre-commit hook must run. If the hook refuses the commit, stop and report the hook output.
  </action>
  <verify>
    <automated>K=.planning/spikes/405-desktop; IDX=$(mktemp -u); GIT_INDEX_FILE="$IDX" git read-tree HEAD && GIT_INDEX_FILE="$IDX" git add -f -- $K/{.gitignore,package.json,package-lock.json,probe-lib.cjs,probe-server.cjs,plugin-probe.cjs,stand-in-child.cjs,card.html,local-leg.cjs,results.json} && GIT_INDEX_FILE="$IDX" node scripts/check-schema-aliases.cjs && GIT_INDEX_FILE="$IDX" node scripts/check-substrate.cjs --diff && GIT_INDEX_FILE="$IDX" node scripts/check-schema-aliases.cjs --check-sendpacket; R=$?; rm -f "$IDX"; test $R -eq 0 && C=$(git log -1 --format=%H --grep='^fix(quick-261127-spx)') && test -n "$C" && test "$(git show --name-only --format= "$C" | sort | tr '\n' ' ')" = "scripts/check-schema-aliases.cjs scripts/check-substrate.cjs tests/test-261127-spx-spike-scratch-exception.cjs " && test -z "$(git status --short -- scripts/check-schema-aliases.cjs scripts/check-substrate.cjs tests/test-261127-spx-spike-scratch-exception.cjs)" && node tests/test-261127-spx-spike-scratch-exception.cjs | grep -q '^261127-spx scratch exception: 15 passed, 0 failed$' && node scripts/check-substrate.cjs --baseline | grep -q '^Found 203 violation(s)' && echo TASK3-OK</automated>
  </verify>
  <done>Every regression test equals its baseline. Both guards and the sendpacket mode exit 0 on the 10 real kit files in a private index. One commit with the subject prefix `fix(quick-261127-spx)` holds exactly the 3 files and passed the pre-commit hook. The command prints TASK3-OK.</done>
</task>

<task type="auto">
  <name>Task 4: Commit the kit files of plan 405-00a Task 1 through the hook</name>
  <files>.planning/spikes/405-desktop/.gitignore, .planning/spikes/405-desktop/package.json, .planning/spikes/405-desktop/package-lock.json, .planning/spikes/405-desktop/probe-lib.cjs, .planning/spikes/405-desktop/probe-server.cjs, .planning/spikes/405-desktop/plugin-probe.cjs, .planning/spikes/405-desktop/stand-in-child.cjs, .planning/spikes/405-desktop/card.html, .planning/spikes/405-desktop/local-leg.cjs, .planning/spikes/405-desktop/results.json</files>
  <read_first>.planning/phases/405-claude-desktop-chat-and-code/405-00a-PLAN.md (lines 125 to 138, the limits and the commit rule; line 219, the Task 1 file list)</read_first>
  <action>
This task commits the 10 files as they are. Do not edit a kit file. Do not run `local-leg.cjs --record` (it rewrites results.json). Never stage a path under node_modules.

Step 1, checks before the commit. (a) All 10 files exist. (b) Privacy: search the 10 files for the output of `id -un`, the output of `hostname` and the string `/home/` with `grep -F`; a match stops the task (the repository is public; plan 405-00a Task 3 Step 6). (c) No em dash and no en dash in the 10 files. (d) results.json parses; `local_leg_runs` has 2 runs; every event of every run has the status `pass`. A failed check stops the task; report it; do not repair a kit file in this quick.

Step 2, stage. `git add -f --` with the 10 explicit paths. Then `git diff --cached --name-only -- .planning/spikes/405-desktop` must list exactly these 10 paths.

Step 3, commit by the commit rule of plan 405-00a. `git commit` with the same 10 explicit paths after `--`. Subject: `spike(405-00): probe kit and local leg results (405-00a Task 1)`. End the message with the attribution lines that the executing session's own system reminder gives. No `--no-verify`. If the hook refuses the commit, stop and report the hook output; do not change a guard again without a new owner ruling.
  </action>
  <verify>
    <automated>K=.planning/spikes/405-desktop; C=$(git log -1 --format=%H --grep='^spike(405-00): probe kit and local leg results') && test -n "$C" && test "$(git show --name-only --format= "$C" | wc -l)" -eq 10 && test "$(git show --name-only --format= "$C" | grep -c node_modules)" -eq 0 && test "$(git ls-files $K | grep -c node_modules)" -eq 0 && for f in .gitignore package.json package-lock.json probe-lib.cjs probe-server.cjs plugin-probe.cjs stand-in-child.cjs card.html local-leg.cjs results.json; do git show --name-only --format= "$C" | grep -qxF "$K/$f" || echo "NOT IN COMMIT: $f"; done | (! grep .) && test -z "$(git status --short -- $K/{.gitignore,package.json,package-lock.json,probe-lib.cjs,probe-server.cjs,plugin-probe.cjs,stand-in-child.cjs,card.html,local-leg.cjs,results.json})" && ! git ls-files -z $K | xargs -0 grep -IlF -e "$(id -un)" -e "$(hostname)" -e "/home/" && echo TASK4-OK</automated>
  </verify>
  <done>One commit with the subject `spike(405-00): probe kit and local leg results (405-00a Task 1)` holds exactly the 10 kit files and passed the pre-commit hook. No path under node_modules is tracked. No tracked kit file holds the user name, the host name or `/home/`. The command prints TASK4-OK.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| staged content to the 2 guards | every commit crosses here; an exemption is a hole in this boundary |
| scratch folder to product folders | spike code must not enter lib/, scripts/ or another folder without a scan |
| repository to outside readers | the repository is public; kit files must hold no personal data |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-spx-01 | Elevation of privilege | both exemption entries | mitigate | exact prefix with the final slash; control cases B, C and D (lib/, another spike folder, a near-miss folder name); pins G1, G2 and G3 |
| T-spx-02 | Tampering | substrate guard, spike folder | mitigate | only the m3 rule is exempt; case F1 proves that openGraph, a raw write to nodes and a room-db.cjs require stay refused |
| T-spx-03 | Tampering | schema guard, rename out of the spike folder | mitigate | git applies the exclusion, so a file renamed to another folder is reported as an added file and is scanned; case E1 |
| T-spx-04 | Tampering | substrate guard, rename out of the spike folder | accept | not new: `getStagedDiff` uses `--diff-filter=ACM`, so the diff scan skips every renamed file of every path today; second net for lib/ and scripts/: the baseline count that tests/test-273-substrate-baseline-honest.cjs compares |
| T-spx-05 | Denial of service | schema guard, git call | mitigate | if git refused the exclude argument, the guard would read an empty text and accept all; cases B1, C1, D1 and M1 use the same argument list and must refuse |
| T-spx-06 | Information disclosure | 10 kit files | mitigate | Task 4 Step 1 (b) scan for the user name, the host name and `/home/` before the commit; the verify line repeats it on the tracked files |
| T-spx-07 | Repudiation | stale exemption | mitigate | each entry has a comment with the reason, the owner ruling date and the removal rule; the test header repeats the removal rule |
| T-spx-SC | Tampering | npm installs | accept | this plan installs no package; the kit lockfile was compared with the root shrinkwrap by plan 405-00a |
</threat_model>

<verification>
Run at the repository root:
1. The 4 automated commands print TASK1-RED-OK (before Task 2), TASK2-GREEN-OK, TASK3-OK and TASK4-OK.
2. `git log --oneline -8` shows the 2 commits of this quick: `fix(quick-261127-spx)...` and `spike(405-00): probe kit and local leg results (405-00a Task 1)`.
3. `git status --short -- scripts tests .planning/spikes/405-desktop` prints nothing.
4. `git ls-files .planning/spikes/405-desktop | grep -c node_modules` prints 0.
5. `node scripts/check-substrate.cjs --baseline` still reports 203.
</verification>

<success_criteria>
- The pre-commit hook accepts the spike kit without `--no-verify`.
- The exception holds for the exact folder .planning/spikes/405-desktop/ only. In the substrate guard it holds for the m3 rule and the diff scan only.
- The same content in every other folder is refused, also after a rename out of the spike folder (schema guard).
- No existing test changes its result. No existing pin moves. The substrate baseline stays at 203 measured.
- Each guard entry states the reason, the owner ruling date 2026-11-27 and the removal rule.
</success_criteria>

<output>
Create .planning/quick/261127-spx-spike-kit-guard-exception/261127-spx-SUMMARY.md when done, in STE-style English with the fixed report fields (STATUS, CHANGED, VERIFIED, UNVERIFIED, RISKS, NEXT). Record the 2 commit ids. Record the result of tests/test-273-substrate-baseline-honest.cjs as a failure from before this quick (203 measured, 204 documented). Record that plan 405-00a continues at its Task 2. In the SUMMARY, write the SQL keyword pair with a hyphen (the schema guard scans the SUMMARY when it is committed). No em dash, no en dash, no user name, no host name, no home path.

Do not commit this plan or the SUMMARY unless the main session says so; the quick workflow of the main session makes that commit (explicit paths, `git add -f`). Do not edit .planning/STATE.md.
</output>

## AMENDMENTS (plan checker, 2026-11-27; verdict PASS WITH CHANGES; these are binding and override the text above where they differ)

- C1 (Task 1 behaviour and counts). Add 4 control cases that are green today and stay green after the fix: H1, H2: the same 2 guard checks for the path `.planning/spikes/probe-lib.cjs` (the parent folder). J1, J2: the same 2 guard checks for the path `lib/.planning/spikes/405-desktop/probe-lib.cjs` (the prefix as a substring). Counts change: Task 1 expects `12 passed, 7 failed` (not 8 and 7); Tasks 2 and 3 expect `19 passed, 0 failed` (not 15 and 0); the suite has 19 cases; the must-stay-refused controls are 12. Add H1 H2 J1 J2 to the green loop of the Task 1 verify.
- C2 (Task 1 case F1). F1 covers all 5 other substrate rules, not 3: add a `readFileSync` call on a `room.db` path and a template literal that holds `MATCH (a)` with a `${x}` part; the expected labels also include `m2-raw-room-db-read` and `m4-cypher-interpolation`.
- C3 (threat T-spx-04, mitigation). Replace the "second net" sentence with: no second net exists today: tests/test-273-substrate-baseline-honest.cjs is red at 203 measured against 204 documented, and 1 moved m3 line gives 204 and turns it green; record this in the SUMMARY RISKS field. Add row T-spx-08 (accept): a symlink from another folder to a kit file passes both guards; this gap exists today for `tests/` sources and is not new.
- C4 (Task 3 verify). Before the final `echo TASK3-OK`, add a privacy check that must find nothing: `! grep -IlF -e "$(id -un)" -e "$(hostname)" -e "/home/" scripts/check-schema-aliases.cjs scripts/check-substrate.cjs tests/test-261127-spx-spike-scratch-exception.cjs`.
- Out of scope, recorded: the 203 against 204 substrate baseline gets its own quick; this plan does not touch tests/test-273-substrate-baseline-honest.cjs or its document.
