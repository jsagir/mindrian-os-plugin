---
phase: quick-261127-f1a
quick_id: 261127-f1a
plan: 01
revision: "r3 (2026-11-28). Replaces 401-F1-PLAN-r2.md, which stays unchanged as the record of r2. r3 holds the 11 edits E1 to E11 of 401-PLAN-INDEX.md section 4 and 3 decisions of the main session (permission state, base, worktree)."
type: execute
wave: 1
depends_on:
  - "quick-261127-bnd (boundary fixes, branch fix/261127-boundary) merged into stage/400.5-405"
  - "quick-261127-k4f (card-fire fix, branch work/402-cardfire-startcap) merged into stage/400.5-405"
canon_parts: [8, 11]
written_for: "OPTION A of 401-F1-PERMISSION-AUDIT.md section 2.4 (the 109 dead tool lists stay inert). Decided: Option A, by the main session on 2026-11-27 (401-CONTEXT.md, last section); the owner can overrule."
owner_decision: "OR-14: Phase 401 plan F1 runs first. O8 (LOCKED): the permission prompt on the Brain read tools stays. OR-45, OR-46, OR-47 and OR-51 of 405-CONTEXT.md apply."
base: "The tip commit of the stage branch that holds the boundary work and the card-fire fix: the local branch stage/400.5-405 (405-CONTEXT.md, section THE STAGING BRANCH). The base is not main. Task 0 reads the full sha and proves what the base holds."
branch: "work/401-f1 (new), cut from stage/400.5-405"
worktree: "$HOME/dev/MindrianOS-Plugin-f1 (new; the executing session has its working directory there). The old worktree MindrianOS-Plugin-401f1 on work/401-f1-frontmatter is not used."
plan_file: "$HOME/dev/MindrianOS-Plugin-405/.planning/phases/401-hygiene-and-cheap-context-cuts/401-F1-PLAN-r3.md (the executor reads it there and does not edit it)"
files_modified:
  - scripts/check-frontmatter-split.cjs
  - scripts/check-tool-grants.cjs
  - tools/401/brain-name-codemod.cjs
  - tools/401/tool-grants-codemod.cjs
  - tools/401/body-bytes-proof.cjs
  - data/tool-grants.json
  - tests/test-401-frontmatter-split.cjs
  - tests/test-401-tool-grants.cjs
  - tests/test-401-no-brain-preapproval.cjs
  - tests/test-401-release-order.cjs
  - tests/run-all-401.sh
  - scripts/build-new-surface.cjs
  - scripts/doctor.cjs
  - "commands/*.md"
  - "agents/*.md"
  - "skills/*/SKILL.md"
  - data/harness-manifest.json
  - tests/test-348-doctrine-present.cjs
  - tests/test-3696-skill-budget.cjs
  - tests/test-3696-voice-first-budget.cjs
  - tests/test-363-command-contract.cjs
  - .planning/phases/400-job-sentences-with-three-stored-slots-on-every-capability-a-/400-LABEL-REVIEW.md
autonomous: true
requirements: [QUICK-261127-f1a, F1, 401-slice-3a]

must_haves:
  truths:
    - "node scripts/check-frontmatter-split.cjs --check reports 0 of 255 offending files (before: 253 of 255; 383 lines)"
    - "The set of host-read `allowed-tools` entries of each of the 255 files after this plan equals the set before this plan, minus the 6 Brain entries of scout, scheduled-tasks and their 2 mirrors. No file gains a host-read entry. data/tool-grants.json holds the exact set for each file and node scripts/check-tool-grants.cjs --check proves it"
    - "The 109 lists that were dead text keep every entry except the Brain entries, under the key `pending_tool_grants`, which the host does not read (55 commands, 54 mirrors). No person gets fewer permission prompts because of this plan"
    - "No frontmatter line of a command or a skill names a Brain tool (rule A1 of slice 3a: 22 entries deleted in 10 commands; the mirrors follow from the mirror generator)"
    - "The body bytes of each of the 255 surface files (the bytes after the closing fence) are equal on the base and at the tip of this branch. 27 of those files hold body lines that the boundary fixes rewrote. A test in memory and a proof script on disk show it"
    - "In the comment rewrite step, only column-0 comment lines inside frontmatter change: for each file the non-comment frontmatter lines, the body and the line count are byte-identical before and after that step"
    - "A second run of each codemod and of the fixer changes no file; a test proves it"
    - "scripts/doctor.cjs runs both check scripts in its coverage-gate point, which scripts/release.sh already runs before the tag. scripts/release.sh is not edited"
    - "Every acceptance point that passed before the first edit passes after the last commit, in the same temp home"
    - "Each gate and each swept test has a recorded result before and after; a red-before item is reported as red before; a red-before test is checked by the names of its failing legs"
  artifacts:
    - path: "scripts/check-frontmatter-split.cjs"
      provides: "Rule F1 as one module: --check, --fix, --census, --census-compare"
      exports: ["listSurfaceFiles", "frontmatterBounds", "findOffenders", "rewriteLine", "rewriteText", "hostFrontmatter", "census"]
    - path: "scripts/check-tool-grants.cjs"
      provides: "The exact-set rule and the Brain rule as one module: --check, --print, --write-fixture, --prune-missing"
      exports: ["readGrants", "compareToFixture", "brainFindings", "HOST_FIELDS", "PENDING_KEY"]
    - path: "data/tool-grants.json"
      provides: "Generated fixture: for each surface file the exact host-read set and the exact pending set"
    - path: "tools/401/body-bytes-proof.cjs"
      provides: "Rule B on disk: the body bytes of each surface file against a base commit"
      exports: ["bodyOf", "compareBodies"]
    - path: "tests/run-all-401.sh"
      provides: "One command that runs the 4 tests of this plan"
  key_links:
    - from: "scripts/doctor.cjs (acceptance point coverage-gate)"
      to: "scripts/check-frontmatter-split.cjs and scripts/check-tool-grants.cjs"
      via: "2 new entries of the gates array; the point runs each script with --check"
      pattern: "check-tool-grants\\.cjs"
    - from: "scripts/release.sh:887"
      to: "scripts/doctor.cjs --acceptance --pre-tag"
      via: "existing call; not edited; the coverage-gate point applies to pre-tag"
      pattern: "--acceptance --pre-tag"
    - from: "tests/test-401-tool-grants.cjs and tests/test-401-no-brain-preapproval.cjs"
      to: "scripts/check-tool-grants.cjs"
      via: "require of the rule module (one owner of each rule)"
      pattern: "check-tool-grants\\.cjs"
    - from: "tests/test-401-frontmatter-split.cjs (legs T7 and T8)"
      to: "tools/401/body-bytes-proof.cjs"
      via: "require of bodyOf and compareBodies (one owner of rule B)"
      pattern: "body-bytes-proof\\.cjs"
    - from: "commands/*.md"
      to: "skills/*/SKILL.md"
      via: "node scripts/build-skill-mirrors.cjs (write mode); never a hand edit; the generator is not edited"
      pattern: "build-skill-mirrors"
---

<objective>
Close finding F1 of 400.1-RESEARCH.md and Codex Blockers 1 and 2 and Majors 1 to 4 of 401-CODEX-REVIEW.md, in one plan.

DECISION RECORD (made; no owner answer is necessary). The permission state is Option A of 401-F1-PERMISSION-AUDIT.md section 2.4. The main session decided it on 2026-11-27 under OR-45, OR-46 and OR-47 (401-CONTEXT.md, section "Decision of the main session"); the owner can overrule. The 109 tool lists that are dead text today stay switched off. The codemod gives them the key `pending_tool_grants` before the comment fix. No person gets fewer permission prompts because of this plan. Turning on a class of entries is a later step with its own owner answer, one class at a time.

The defect. The host ends the frontmatter of a file at the first triple dash after line 1. A comment line such as `# --- Phase 122 workflow-layer frontmatter ---` ends the frontmatter early. Each key below that line becomes body text. 253 of 255 surface files have such a line.

The side effect that r1 did not control. The key `allowed-tools` is below that line in 109 files (55 commands, 54 skill mirrors). The host reads that key as a pre-approval list: a listed tool runs with no permission prompt in the turn that invokes the command. A bare `Bash` entry covers every shell command (401-F1-PERMISSION-AUDIT.md section 2). So the comment fix alone turns on Bash in 105 files and Write in 91 files.

What this plan does:
1. It writes the exact set of host-read tool entries of each file into a fixture before a surface file changes.
2. It deletes the 22 Brain entries of 10 commands (slice 3a rule A1; owner ruling O8).
3. It gives the 109 dead lists the key `pending_tool_grants`. The host has no field with that name, so the lists stay without effect.
4. Only then it rewrites the comment lines to the form `# == text ==`.
5. It adds 2 check scripts to the release gate that already exists, so a release cannot hold step 4 without steps 2 and 3.
6. It proves that no body byte of a surface file changed. 27 surface files hold body lines that the boundary fixes rewrote (Canon Part 8 and Part 9 fixes); this plan edits frontmatter only.

Result for a person: no permission prompt is removed. One prompt case is added: scout and scheduled-tasks ask before a call to a user-level server named `mindrian-brain` (3 entries left the 2 live lists).

Not in this plan: turning on a class of pending entries (a later slice per class, with an owner record); the rewrite of Brain tool names in body text (slice 3, plan 401-03); dist/ (stale at 2.0.0-beta.52; red before); the 18 copies under r-and-d/breakthrough-engines; tests/fixtures; an edit of scripts/release.sh, scripts/build-skill-mirrors.cjs, hooks/hooks.json or a Part 8 matcher; a push, a merge or a release.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
@$HOME/.claude/protocols/agent-interaction-protocol.md
</execution_context>

<context>
@CLAUDE.md
@scripts/build-skill-mirrors.cjs
@scripts/build-new-surface.cjs
@scripts/check-shape-declaration.cjs
@scripts/doctor.cjs
@tests/test-new-surface-generator.cjs
@tests/run-all-363.sh

This plan is self-contained. The folder .planning/ is ignored by git, so the new worktree does not hold the design files. The executor does not need them.

Marks: PROVEN (seen in a file or a run), ASSUMED (taken from a plan text or from a branch that is not merged), UNVERIFIED (not run).

## Execution facts (decisions of the main session, owner ruling OR-45)

- Worktree: `$HOME/dev/MindrianOS-Plugin-f1`. Branch: `work/401-f1`. Both are new. The main session makes them before it starts the executor: `git worktree add -b work/401-f1 "$HOME/dev/MindrianOS-Plugin-f1" stage/400.5-405`. The executor is its own session with its working directory in that worktree. The executor does not write in another worktree.
- Not used: the old worktree `$HOME/dev/MindrianOS-Plugin-401f1` and its branch work/401-f1-frontmatter. Do not read state from them. Do not commit there.
- The plan file: the executor reads this plan by its absolute path in the worktree of work/405-desktop: `$HOME/dev/MindrianOS-Plugin-405/.planning/phases/401-hygiene-and-cheap-context-cuts/401-F1-PLAN-r3.md`. The executor does not edit this file.
- First command that writes in the new worktree: `npm ci --ignore-scripts`. A new worktree has no node_modules. The command installs from the shrinkwrap only. package.json and npm-shrinkwrap.json must not change.
- Records: the red logs, the 2 acceptance records, the temp home of the acceptance runs, the evidence folder and the SUMMARY are written inside the new worktree, in `.planning/quick/261127-f1a-frontmatter-split-fix/`. Git ignores that folder there (`.planning/*`). In this plan the letter `Q` is that folder. `BASE` is the sha in `Q/evidence/base.txt`. Set `Q` and `BASE` again in each shell command that uses them.
- Run every command at the root of the new worktree.
- One executor context may not hold 5 tasks. Each of Tasks 1 to 4 ends in a commit, so the state is in git. Recommended parts: Tasks 0 and 1; Tasks 2 and 3; Task 4. An executor that is above 50 percent of its context after a task returns STATUS PARTIAL with the number of the next task. The next executor reads this plan, runs Task 0 steps 1 to 6, checks `git log --format=%s "$BASE"..HEAD` against the commit subjects of this plan, and continues.

## Base and order (decision of the main session, 2026-11-28; edits E1 and E2)

- The base is not main (OR-45, OR-51: no branch merges to main before the one cut). BASE is the tip commit of the stage branch that holds the boundary work. That stage branch is the local branch `stage/400.5-405`. It is cut from origin/main (88c8306e7), and the main session merges each verified stage into it in this order: boundary fixes (branch fix/261127-boundary), card-fire fix (branch work/402-cardfire-startcap), then this plan.
- State on 2026-11-28 (PROVEN, read only): the branch `stage/400.5-405` does not exist yet. fix/261127-boundary is at e0269b08d: 10 task commits and 1 SUMMARY commit, each subject holds `(quick-261127-bnd)`. work/402-cardfire-startcap is at 12ee6c846: 4 commits, cut from acb4de477, which is an ancestor of origin/main.
- Every worktree of this repository sees the same branch names. So Task 0 reads the shas from the branch names. The main session does not have to pass a sha. When the executor prompt gives a sha for BASE, it must equal the sha that Task 0 reads.
- This plan runs after the boundary fixes, on top of them. Reason: a codemod can run again on a changed tree; hand edits must be rebased.
- Task 0 proves that the base holds both fixes: by ancestry or by commit subject, and by the files that each fix adds. If the proof fails, the plan stops before an edit.

## Shared files with the boundary branch (recomputed 2026-11-28; edit E2)

Method (PROVEN): `git -C "$HOME/dev/MindrianOS-Plugin-bnd" diff --name-only origin/main HEAD` at e0269b08d, compared with the `files_modified` list of 261127-bnd-PLAN.md.

- The boundary plan lists 56 files. The boundary branch changed those 56 files and its tracked SUMMARY. No task of the boundary plan is still to build. So the 2 lists agree and there is no "planned, not built" file.
- 28 files are in both plans:
  - 13 commands: bono, compare-ventures, dominant-designs, file-meeting, find-analogies, find-connections, new-project, room, rooms, rs-experts, rs-explain, update, whitespace.
  - Their 13 generated mirrors skills/<same name>/SKILL.md.
  - skills/conversation-mode/SKILL.md (a hand-kept skill file; no command with that name exists).
  - tests/test-363-command-contract.cjs is in both plans (leg P1 there; cause (d) here). This plan keeps the lines that the boundary plan added to leg P1.
- What the boundary branch did to the 27 surface files (PROVEN by a byte compare of 88c8306e7 with e0269b08d): the bytes from line 1 to the closing fence are equal in 27 of 27 files; the body changed in 27 of 27 files. So the boundary plan kept its rule "do not edit frontmatter".
- What this plan does to the 27 surface files: each of them has 1 or more comment lines with a triple dash inside its frontmatter (1 to 4 lines), so Task 3 rewrites each of them. 8 of the 13 commands have a dead list and get the pending key in Task 2 (bono, compare-ventures, dominant-designs, find-analogies, find-connections, rs-experts, rs-explain, whitespace). 4 of those 8 lose Brain entries too (compare-ventures, find-analogies, find-connections, rs-explain). The other 5 commands have a live list that does not change in Task 2.
- How the codemods treat the lines that the boundary fixes rewrote: they do not read them and they do not write them. Each rewritten line is a body line. Each of the 3 transforms of this plan acts on lines between the 2 fences only. A body line that holds a Brain tool name, a triple dash, the text `allowed-tools:` or a comment mark stays byte-identical. The Brain tool names in body text belong to slice 3 (plan 401-03).
- Proof: rule B below (legs T7 and T8, the proof script at 4 points, outside evidence (b)).
- No other file is in both plans. The boundary plan does not touch scripts/doctor.cjs, scripts/build-new-surface.cjs, data/harness-manifest.json or a file under tools/ (PROVEN from the 56 paths).
- The card-fire branch changes 24 files (3 scripts, 12 fixtures, 7 tests, 2 planning records). None is a surface file and none is a file that this plan names (PROVEN from `git diff --name-only`). It adds tests/run-all-402.sh, which this plan runs as gate G13.

## Generated mirrors (how a change reaches a mirror)

- 112 of the 125 skill files are generated mirrors of commands (scripts/build-skill-mirrors.cjs; its SKIP_LIST holds trending-to-absurd). 13 skill files are hand-kept sources.
- The 2 codemods of Task 2 and the fixer of Task 3 write SOURCES only: commands, agents and the 13 hand-kept skill files. They write no mirror. Each mirror is regenerated with `node scripts/build-skill-mirrors.cjs`. No mirror is edited by hand.
- Why the generator carries each change with no edit of the generator (PROVEN from its source, lines 328 to 411 and 447 to 489): a mirror is its command, line for line, with listed transforms only: the `sensor_triggers` value becomes `[]`; the skill-spec lines (`name`, with a comment run above it that 1 mirror keeps from its own file; `license`; `compatibility`; and an `allowed-tools` sequence becomes a string); the plugin-root token in body lines. The only transform that reads a tool list finds it by the key name `allowed-tools` (line 370). So a rewritten comment line passes as written. A deleted entry is absent from the joined string. A list under the key `pending_tool_grants` passes as written, as a block sequence.
- Measured by the r3 planner on an export of the boundary branch (8ebfc551b), with the 3 transforms applied by a throwaway script: the generator rewrote 56 mirrors after the grant step and 111 mirrors after the comment step; `--check` printed OK for 112 mirrors after each step; scripts/check-skill-spec.cjs `--check` exited 0 (it checks the type of the key `allowed-tools` only).
- The mirror body: the generator makes it from the command body with the plugin-root transform, which reads body lines only and gives the same output for the same input. So a mirror body cannot change when the command body does not change (leg T8).
- If a regenerated mirror does not hold the expected key, or still offends rule F1, stop and report. Do not edit the generator in this plan.

## Rule F1

- Opening fence: line 1 is exactly `---`.
- Closing fence: the first later line that is exactly `---` (frontmatterBounds of scripts/build-skill-mirrors.cjs).
- Host rule (PROVEN from 3 host records, 400.1-RESEARCH.md:241): the host ends frontmatter at the first triple dash after the opening fence, also in the middle of a line.
- A file offends when a line between the two fences holds the substring `---`.

## Rule G (tool grants)

- Host view of a file: the lines from line 2 to the line before the first line that holds `---` (hostFrontmatter).
- Host-read set of a file: the entries of the key `allowed-tools` in the host view. 3 value forms: block sequence, flow sequence, scalar string (split at commas and at white space outside parentheses).
- Pending set of a file: the entries of the key `pending_tool_grants` between the two fences.
- The host has no frontmatter field named `pending_tool_grants` (CITED 2026-11-27, code.claude.com/docs/en/skills, frontmatter reference: name, description, when_to_use, argument-hint, arguments, disable-model-invocation, user-invocable, allowed-tools, disallowed-tools, model, effort, context, agent, background, hooks, paths, shell, metadata, license, compatibility).
- Rule G1: for each of the 255 files the host-read set equals the set of data/tool-grants.json; a file that the fixture does not name has an empty host-read set.
- Rule G2: the same for the pending set.
- Rule A1 and pattern PB (Brain rule, slice 3a of 401-DESIGN.md): no frontmatter line of a command or a skill (comment lines are skipped), and no entry of `allowed-tools` or `pending_tool_grants` in a command, a skill or an agent, matches PB1 (`new RegExp(BRAIN_SHAPED_TOOL_MATCHER)` of lib/core/brain-response-sanitize.cjs, read at run time), PB2 (`/mcp__[A-Za-z0-9_-]*(?:brain|[Tt]heo)/`) or, for an entry, PB3 (the entry is `*`, or it starts with `mcp__` and holds `*`).

## Rule B (body bytes)

- Body of a file: the bytes after the line feed of the closing fence line. A file with no fence pair has no body; the compare then uses the whole file.
- Rule B1: for each of the 255 surface files, the body at the tip of this branch equals the body at BASE, byte for byte. The compare uses buffers. It does not decode text.
- Rule B2: the set of surface files at the tip equals the set at BASE.
- Proof at 3 levels:
  1. Leg T7 (in memory): every file text, every transform, and a text with trap lines in its body.
  2. Leg T8 (in memory): every generated mirror, from the transformed command through the mirror generator.
  3. tools/401/body-bytes-proof.cjs (on disk): each surface file against BASE through `git cat-file`. It runs after Task 1 (0 changes; it proves that the script runs), in Task 2, in Task 3 and after the last commit.
- Rule B is not a permanent gate. A later slice changes body text on purpose (plan 401-03). So the proof script is under tools/401/ (not shipped), it takes the base sha as an argument, and the runner tests/run-all-401.sh holds the in-memory legs only.
- Measured by the r3 planner on the export: 0 of 255 bodies differ after the grant step and 0 of 255 after the comment step.

## Baseline

PROVEN by r2 on work/405-desktop at 1affaf0ab, main at 88c8306e7 and work/401-f1-frontmatter at acb4de477 (the 3 trees give the same result). Measured again for r3 on 2026-11-28 on an export of the boundary branch at 8ebfc551b: the same values. The last 2 commits of the boundary branch add its runner and its SUMMARY only. The card-fire branch changes no surface file. ASSUMED: the merged base gives the same values (Task 0 measures them; a different value stops the plan).

| Measure | Value |
|---|---|
| Files | 255 (commands 113, skills 125, agents 17) |
| Offending files and lines | 253 files, 383 lines (commands/grade-grant.md and its mirror do not offend) |
| Sources and mirrors (comment rewrite) | sources 142 files, 208 lines; mirrors 111 files, 175 lines |
| Files with the key `allowed-tools` | 227 |
| Host-read today | 118 files (commands 57, skills 59, agents 2), 455 entries; bare `Bash` in 100 files; `Write` in 47 files |
| Dead text today | 109 files (commands 55, skills 54), 554 entries; all 105 Bash entries are bare |
| Brain entries in `allowed-tools` of commands | 22 entries in 10 commands (3 in scout and scheduled-tasks, host-read; 19 in act, compare-ventures, find-analogies, find-connections, intel-pipeline, rs-explain, rs-fetch, suggest-next, dead) |
| Brain entries in the 10 mirrors | 22 entries in 10 files, on 10 lines (each mirror holds its list as 1 string) |
| Target, host-read | 118 files, 449 entries (455 minus 6: 3 in the 2 commands, 3 in their 2 mirrors) |
| Target, pending | 109 files, 516 entries (554 minus 38: 19 in 8 commands, 19 in 8 mirrors) |
| Keys, host view today | hitl_shape 197, hitl_stages 29, allowed-tools 118 |
| Keys, host view after | hitl_shape 210, hitl_stages 34, allowed-tools 118, pending_tool_grants 109 |
| Violations of the shape gate with the word "restrictive" | 0 (so the renamed key does not move gate G3) |
| Files under hooks/, scripts/ and lib/ that set `permissionDecision` to `allow` | 0 on the boundary branch and 0 on the card-fire branch (PROVEN, `git grep`) |

The 55 commands with a dead list: act, analyze-needs, analyze-systems, analyze-timing, beautiful-question, bono, build-knowledge, build-thesis, causal, challenge-assumptions, compare-ventures, deck, deep-grade, diagnose, diagnostics, diffusion, discover, dominant-designs, explore-domains, explore-futures, explore-trends, find-analogies, find-bottlenecks, find-connections, futures, grade, hat-briefing, intel-pipeline, leadership, lean-canvas, macro-trends, map-unknowns, mos-reason, mullins, persona, pipeline, research, root-cause, rs-experts, rs-explain, rs-fetch, rs-thesis, scenario-plan, scientific-roadmap, score-innovation, show, structure-argument, suggest-next, systems-thinking, think-hats, trending-to-absurd, user-needs, validate, value-proposition, whitespace. The command trending-to-absurd has no generated mirror.

## Gates (Task 1 records them on BASE; a difference from this table is recorded, not corrected)

The column "Base" for G1 to G10 is PROVEN by the r3 planner on the export of the boundary branch, with a temp home. The card-fire commits were not in that export. G11 and G13 are ASSUMED from the 2 SUMMARY files of those branches.

| Id | Command | Base | Note |
|---|---|---|---|
| G1 | node scripts/build-skill-mirrors.cjs --check | 0 | OK for 112 mirrors |
| G2 | node scripts/build-connector-registry.cjs --check | 0 | exit 1 with no dependencies: ENV GAP |
| G3 | node scripts/check-shape-declaration.cjs --check | 0 | advisory, 55 violations; the same 55 lines after each step of the simulation |
| G4 | node scripts/build-orchestration-projection.cjs --check | 0 | |
| G5 | node scripts/build-harness-manifest.cjs --check | 0 | r2 said 1: that was the tree at acb4de477. origin/main holds the regenerated manifest |
| G6 | node scripts/check-render-coverage.cjs | 0 | 195 wired, 2 excluded, 0 unwired; the same after each step of the simulation |
| G7 | node scripts/build-command-registry.cjs --check | 0 | pre-commit gate |
| G8 | node lib/core/command-registration-check.cjs | 0 | pre-commit gate; 113 scanned, 39 warnings |
| G9 | node scripts/check-reward-before-investment.cjs | 0 | pre-commit gate |
| G10 | node scripts/check-skill-spec.cjs --check | 0 | 125 skills conform; 0 with the new key in 54 mirrors (simulation) |
| G11 | bash tests/run-all-261127-bnd.sh | 0 | the boundary suite of the base; last line `PASS=<n> FAIL=0` |
| G12 | node tests/test-341-payload-ceiling.cjs | record | data/tool-grants.json ships |
| G13 | bash tests/run-all-402.sh | 0 | the card-fire suite of the base; last line `Phase 402: PASS=<n> FAIL=0 SKIP=<n>` |

G11 and G13 are runners with many legs. If one of them does not exit 0 on BASE, stop: the base is not green (the staging rule says that the main session reran each gate after each merge).

## The test environment (edit of r3; 401-PLAN-INDEX.md section 6)

Each test, script, gate and sweep run of this plan gets: a new temp folder as `HOME` and `USERPROFILE`; `MINDRIAN_HOME` set to the folder `.mindrian` in it; `MINDRIAN_ROOMS_HOME` set to a second new temp folder; `MINDRIAN_BRAIN_URL=http://127.0.0.1:9`; and `CLAUDE_ACTIVE_ROOM`, `CLAUDE_CODE_SESSION_ID` and `MINDRIAN_ROOM` not set. Standard input comes from /dev/null. The pre-commit hook of a `git commit` runs in the session environment; that is not changed.

## The gate of this branch (acceptance in a temp home; the form of step G1 of the boundary plan)

Run at the root of the new worktree, in this order. `Q` is the folder `.planning/quick/261127-f1a-frontmatter-split-fix`.

```
A0  DH="$PWD/$Q/doctor-home"; mkdir -p "$DH/.mindrian"
        one temp home for the 2 acceptance runs (git ignores it)
A1  HOME="$DH" USERPROFILE="$DH" MINDRIAN_HOME="$DH/.mindrian" node scripts/doctor.cjs --acceptance > "$Q/doctor-before.txt" 2>&1
        before the first edit (Task 1 step 2)
A2  bash tests/run-all-401.sh
        last line: PASSED=4 FAILED=0 SKIPPED=0 KNOWN=0 (Task 4)
A3  HOME="$DH" USERPROFILE="$DH" MINDRIAN_HOME="$DH/.mindrian" node scripts/doctor.cjs --acceptance > "$Q/doctor-after.txt" 2>&1
        after the last commit, with the same folder DH (Task 4)
A4  pts() { grep -E "^$1  [a-z0-9-]+:" "$2" | sed -E "s/^$1  ([a-z0-9-]+):.*/\1/" | sort -u; }; comm -23 <(pts PASS "$Q/doctor-before.txt") <(pts PASS "$Q/doctor-after.txt")
        prints nothing
A5  git log --format=%s "$BASE"..HEAD | grep -c '^fix(401-f1)'
        prints 7
```

- The done rule of the gate: no point that passed before fails after. A4 compares the 2 PASS sets, so it also catches a point that goes from PASS to SKIP or that is absent after. A2 ends with `FAILED=0`.
- The command prints one line for each point: `PASS  <id>: <label>`, `FAIL  <id>: <label>  -- <finding>` or `SKIP  <id>: ...`, and then a line that starts with `Acceptance`. It exits 1 when a point fails. Save the output; do not stop on exit 1.
- Reason for the temp home: scripts/doctor.cjs takes the home from `HOME`, and the run records `last_acceptance_run` in the install state of that home. The run of the executor must not write in the home of the person. Use a timeout of 600 seconds.
- ASSUMED from the boundary plan (measured there on a clone of origin/main): under a temp home 20 of 25 points pass; 5 points are red because the temp home holds no MindrianOS install (install-state, deployment-surfaces, version-of-record-published, session-start-active-version, activation-reached-the-wire). Record the red set of the before-run as it is. Only the done rule decides.
- The point `coverage-gate` is one of the watched points. After Task 4 it runs the 2 new check scripts, so a PASS of that point after the last commit shows that both scripts exit 0 inside the release gate.
- The point `verify-release-clean-tree` reads `git status --porcelain --untracked-files=no`. So A3 runs after the last commit, with no changed tracked file.
- Do not repair a point that is red before. Do not edit lib/core/doctor/**.

## Outside evidence (owner ruling OR-47; the main session runs it after the build; the executor does not write it)

A result counts as proven from evidence that the builder and the reviewer did not write. The main session, or a session that is not the builder, makes these records in `Q/outside/`. The executor does not write a probe, does not edit a probe and does not fill a record.

- (a) Host view: a recorded headless host run, for 3 sample commands and 2 sides.
  - Samples: `diagnose` (its old list holds bare `Bash`, with `Read`, `Write` and `Glob`; dead text on the base), `scout` (its list is host-read on the base; 2 Brain entries leave), `rs-explain` (the boundary fixes rewrote its body; dead list with `Bash` and 2 Brain entries).
  - Sides: before = a detached checkout or an export of BASE; after = the tip of work/401-f1.
  - The record lists, for each sample and side, the frontmatter keys that the host read.
  - How the host is asked: UNVERIFIED. No host command is known that prints the frontmatter keys that the host parsed (`claude --help` of host 2.1.332, read on 2026-11-28, shows none). The host shows its view in one place: the text that it gives the model as the command body. A key that the host did not read is at the start of that text (PROVEN for 3 session records, 400.1-RESEARCH.md:241). So: keys read = the column-0 keys of the file between the fences, minus the column-0 keys in the text before the first body line.
  - Command (each flag is PROVEN to exist in `claude --help` of host 2.1.332; the behaviour of the run is UNVERIFIED): in an empty temp folder, `MINDRIAN_BRAIN_URL=http://127.0.0.1:9 claude --plugin-dir "<tree of the side>" -p "/mos:<name>" --output-format stream-json --verbose --session-id "<new uuid>" --debug-file "<record folder>/<side>-<name>.debug.log" --permission-mode default --max-budget-usd 0.50 > "<record folder>/<side>-<name>.stream.jsonl"`. The run uses the home of the person for the host login only. Then copy the transcript file of that session id into the record folder.
  - UNVERIFIED points that the main session resolves before it trusts a record: (1) print mode expands a plugin command that is given as `/mos:<name>`; (2) which copy answers when a plugin named `mos` is also installed for the person (the record is valid only when the debug log shows the plugin root of the side); (3) where the expanded command text is recorded: the stream file, or the transcript file of the session under the projects folder of the host.
  - Expected by the split rule (measured by the r3 planner on the files): diagnose 18 of 25 keys before (not read: kind, frameworks, produces, inputs, autonomous_safe, allowed-tools, connector) and 25 of 25 after, with `pending_tool_grants` and no `allowed-tools`; scout 21 of 22 before (not read: connector; `allowed-tools` is read) and 22 of 22 after; rs-explain 18 of 26 before (not read: kind, frameworks, produces, inputs, autonomous_safe, ui_reference, allowed-tools, connector) and 26 of 26 after, with `pending_tool_grants` and no `allowed-tools`.
  - Pass: the record equals the expected lists, and after the fix the command text of each sample starts with its first body line.
  - This record does not prove that a shell command asks for permission. That is record (d).
- (b) The exact-set fixture, compared by an independent script that the main session writes. It is run in every case. It is THE outside evidence for the host view when (a) gives no usable host read. The script requires no module of this branch. It reads each surface file at BASE and at the tip with `git cat-file blob`. It applies the host rule itself (the frontmatter ends at the first triple dash after line 1) and parses the 3 value forms itself. It checks: (1) the host-read set of each file at the tip equals data/tool-grants.json at the tip; (2) that set equals the set at BASE minus the entries that match the Brain patterns (6 entries in 4 files); (3) no file gains an entry; (4) the pending set of each file equals its dead set at BASE minus the Brain entries (109 files, 516 entries); (5) rule B: 0 of 255 bodies differ, and the 27 shared surface files are named one by one.
- (c) A run of `node <export>/scripts/check-frontmatter-split.cjs --check` and `node <export>/scripts/check-tool-grants.cjs --check` on a clean export of the tip (`git archive`), started from another working directory, by a session that is not the builder. Expected: exit 0 and the 2 OK lines of the verification section.
- (d) The live check AC3a.4 (plan 401-03a): with the default permission mode, /mos:scout shows the permission prompt before a Brain read tool, and /mos:diagnose (a command with a pending list) asks before a shell command. It needs a terminal session with a logged-in host.
- (e) The 5 acceptance points that the temp home does not watch: the main session runs `node scripts/doctor.cjs --acceptance` in its own environment at the tip and compares with the same run at BASE.

The builder answers the 4 points of OR-47 for its own task in the SUMMARY before the first edit of each task (Task 1 step 1; step 1 of Tasks 2, 3 and 4).

## Pre-commit hook facts (source: scripts/hooks/pre-commit)

- A staged commands, skills or agents file starts G2. G2 needs dependencies.
- A staged commands or skills file starts G1. Sources and mirrors must be in one commit.
- A staged agents/larry-extended.md, skills/larry-personality/SKILL.md or data/harness-manifest.json starts G5.
- A staged command starts G7, G8 and the staged form of G9.

## Release gate facts (PROVEN 2026-11-28 on the boundary branch)

- scripts/doctor.cjs has the acceptance point `coverage-gate` (line 1244; severity blocker; applies to pre-tag and full). It runs each script of its `gates` array (lines 1253 to 1318) with `--check` and fails when one exits non-zero.
- Line 1326 starts each gate script with no `cwd` option and with a time limit of 60 seconds. So a gate script must find the repository from its own path, and it must end in less than 60 seconds.
- scripts/release.sh:887 runs `node scripts/doctor.cjs --acceptance --pre-tag` before the tag (line 1080).
- package.json `files` holds `scripts` and `data`. It does not hold `tools`, `tests` or `dist`. So the 2 check scripts and the fixture ship; the codemods, the proof script and the tests do not.
- tests/run-all-401.sh is in no required runner. The release gate holds the rules through the 2 check scripts.

## Limits (hard)

- Use explicit paths in each `git add`, `git restore` and `git commit`. Do not use `git add -A` or `git add .`.
- Do not stash. Do not merge. Do not rebase. Do not push. Do not use `--no-verify` or `COMMIT_NO_VERIFY=1`.
- Write no em dash and no en dash in a file or a commit message.
- Write no personal name, user name, host name or home path in a tracked file or a commit message.
- Do not weaken a test. A pin moves only when this plan names it, or by one of the causes (a) to (e) of Task 4.
- Do not edit a mirror by hand. Do not edit scripts/build-skill-mirrors.cjs, scripts/release.sh, hooks/hooks.json or a Part 8 matcher.
- Do not regenerate dist/ or data/render-coverage-registry.json.
- End each commit message of this plan with the attribution lines that the session reminder gives.
</context>

<tasks>

<task type="auto">
  <name>Task 0: Preflight on the base (no tracked file changes; stop on a difference)</name>
  <files>none</files>
  <action>
Change no tracked file in this task. If a check fails, stop and report STATUS: BLOCKED with the expected value and the found value.

1. Decision record (no owner answer is necessary; edit E9). The permission state is Option A: decided by the main session on 2026-11-27 (401-CONTEXT.md, last section), and this plan holds the record in its objective. Do not wait for an owner answer. Do not return a question about it. If the executor prompt says that the owner selected "switch them on", stop: this plan does not apply.
2. Worktree. `git rev-parse --show-toplevel` must print the path of the new worktree (`$HOME/dev/MindrianOS-Plugin-f1`). `git rev-parse --abbrev-ref HEAD` must print `work/401-f1`. `git status --short` must print nothing. If the session is in another worktree or on another branch, stop.
3. Install (the first command that writes). Run `npm ci --ignore-scripts`. Then `git status --short package.json npm-shrinkwrap.json` must print nothing, and `node -e "require('gray-matter');require('zod')"` must exit 0. If it fails, stop (ENV GAP). Do not run another npm command. Do not set NODE_PATH.
4. Base. `git rev-parse --verify stage/400.5-405` must exit 0. First run of this plan: `git rev-parse HEAD` must equal `git rev-parse stage/400.5-405`; BASE is that sha. Continuation run (commits of this plan exist): BASE is `git merge-base HEAD stage/400.5-405`, and each line of `git log --format=%s "$BASE"..HEAD` must start with `fix(401-f1)` or `docs(401-f1)`. Make the folder `Q/evidence` and write BASE to `Q/evidence/base.txt`. If the executor prompt gives a sha for BASE, it must equal this value.
5. Ancestry (edit E1). `git merge-base --is-ancestor 88c8306e7 "$BASE"` must exit 0. For each of the 2 branch names `fix/261127-boundary` and `work/402-cardfire-startcap`: when `git rev-parse --verify <name>` exits 0, run `git merge-base --is-ancestor <name> "$BASE"` and record the exit code.
6. The base holds both fixes (stop if not).
   - Files of the boundary fixes, all must exist: tests/run-all-261127-bnd.sh, tests/test-261127-bnd-command-text.cjs, tests/test-261127-bnd-rs-explain-local.cjs, tests/test-261127-bnd-admin-not-available.cjs.
   - Files of the card-fire fix, all must exist: tests/run-all-402.sh, tests/test-402-card-fire-envelope.cjs, tests/test-402-card-fire-lock-wait.cjs, tests/test-402-session-start-cap.cjs.
   - Commit subjects: `git log --format=%s 88c8306e7.."$BASE" | grep -c "(quick-261127-bnd)"` (expected 10 or more) and `git log --format=%s 88c8306e7.."$BASE" | grep -c "^fix(402-k4): card-fire block continues the turn"` (expected 1 or more).
   - Rule: for each fix, all its files exist, and the ancestry check of step 5 exits 0 or the subject count reaches its expected value. If a fix fails the rule, stop with the text "the base does not hold <fix>".
   - A continuation run ends Task 0 here and goes to the next task.
7. Required files exist: scripts/build-skill-mirrors.cjs, scripts/build-new-surface.cjs, scripts/build-harness-manifest.cjs, scripts/doctor.cjs, scripts/check-skill-spec.cjs, lib/core/brain-response-sanitize.cjs, data/harness-manifest.json, tests/test-348-doctrine-present.cjs, tests/test-3696-skill-budget.cjs, tests/test-3696-voice-first-budget.cjs, tests/test-400-review-lists.cjs, tests/test-363-command-contract.cjs, tests/run-all-363.sh. These must NOT exist: scripts/check-frontmatter-split.cjs, scripts/check-tool-grants.cjs, data/tool-grants.json, tests/run-all-401.sh, tools/401/.
8. Counts. Each command must print the value shown.
   - `ls commands/*.md | wc -l` prints 113. `ls skills/*/SKILL.md | wc -l` prints 125. `ls agents/*.md | wc -l` prints 17.
   - `awk 'FNR==1{inb=($0=="---");next} inb&&$0=="---"{inb=0;next} inb&&index($0,"---"){n++; if(!(FILENAME in s)){s[FILENAME];f++}} END{print f" files "n" lines"}' commands/*.md skills/*/SKILL.md agents/*.md` prints `253 files 383 lines`.
   - `awk 'FNR==1{inb=($0=="---");next} inb&&$0=="---"{inb=0;next} inb&&/^allowed-tools:/{f++} END{print f}' commands/*.md skills/*/SKILL.md agents/*.md` prints 227.
   - `awk 'FNR==1{inb=($0=="---");next} inb&&$0=="---"{inb=0;next} inb&&/^[ ]*- mcp__mindrian-brain__/{n++; s[FILENAME]} END{c=0; for(k in s)c++; print n" entries in "c" files"}' commands/*.md` prints `22 entries in 10 files`.
   - Edit E3: `awk 'FNR==1{inb=($0=="---"); s=0; next} inb&&$0=="---"{inb=0;next} inb&&index($0,"---"){s=1} inb&&/^allowed-tools:/{ if(s) dead++; else live++ } END{print "host-read " live " dead " dead}' commands/*.md skills/*/SKILL.md agents/*.md` prints `host-read 118 dead 109`.
   - `grep -c "check-tool-grants\|check-frontmatter-split" scripts/doctor.cjs` prints 0.
   - `grep -c -- "--acceptance --pre-tag" scripts/release.sh` prints 1 or more.
9. Shared files (edit E2). List the paths of `git diff --name-only 88c8306e7 "$BASE" -- commands skills agents` and keep the surface files (commands/<name>.md, skills/<name>/SKILL.md, agents/<name>.md). Expected: the 27 paths of the context section. For each path `p`, the bytes from line 1 to the closing fence must be equal on both sides: the sha256 of `git show 88c8306e7:"$p" | awk 'NR==1{print;next} {print} $0=="---"{exit}'` must equal the sha256 of `awk 'NR==1{print;next} {print} $0=="---"{exit}' "$p"`. If one frontmatter byte changed, stop. A list that differs from the 27 paths is recorded as a difference and does not stop the plan. Save the list to `Q/evidence/shared-surface.txt`.
10. Write no tracked file. Report the values in the SUMMARY in Task 1.
  </action>
  <verify>
    <automated>test -z "$(git status --short)" && test "$(git rev-parse --abbrev-ref HEAD)" = "work/401-f1" && test -s .planning/quick/261127-f1a-frontmatter-split-fix/evidence/base.txt && git merge-base --is-ancestor 88c8306e7 "$(cat .planning/quick/261127-f1a-frontmatter-split-fix/evidence/base.txt)" && test -f tests/run-all-261127-bnd.sh && test -f tests/run-all-402.sh && test -s .planning/quick/261127-f1a-frontmatter-split-fix/evidence/shared-surface.txt && node -e "require('gray-matter');require('zod')"</automated>
  </verify>
  <done>Each count equals the plan. The base holds the boundary fixes and the card-fire fix. No frontmatter byte of a shared file changed on the base. The tracked tree is clean. BASE is on disk.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 1: Record the baseline; add the 2 rule modules, the 2 codemods, the proof script, the fixture and the tests (tests red on named legs)</name>
  <files>scripts/check-frontmatter-split.cjs, scripts/check-tool-grants.cjs, tools/401/brain-name-codemod.cjs, tools/401/tool-grants-codemod.cjs, tools/401/body-bytes-proof.cjs, data/tool-grants.json, tests/test-401-frontmatter-split.cjs, tests/test-401-tool-grants.cjs, tests/test-401-no-brain-preapproval.cjs, tests/test-401-release-order.cjs, tests/run-all-401.sh</files>
  <read_first>scripts/build-skill-mirrors.cjs (frontmatterBounds, readToolSequence, computeExpectedMirror, SKIP_LIST, module.exports), scripts/check-shape-declaration.cjs (CLI shape: usage and exit 2), scripts/build-new-surface.cjs (renderSurface, renderExcludedExpertSkill, CONNECTOR_KEYS), tests/test-new-surface-generator.cjs (validSpec near line 73), tests/run-all-363.sh (the run helper and the summary line), tests/run-all-261127-bnd.sh (the temp home of each leg), scripts/doctor.cjs (the gates array of the point coverage-gate), lib/core/brain-response-sanitize.cjs (BRAIN_SHAPED_TOOL_MATCHER)</read_first>
  <behavior>
    Each test prints one line for each leg: `ok: <leg id> <text>` or `FAIL: <leg id> <text>`, then `<test name>: <p> passed, <f> failed`. It exits 1 when a leg fails. A leg never skips.
    Edit E6: each of G1, G2, Q1 and Q2 prints, when it fails, one more line: `count: <leg id> <n>`. The number is: G1 the files whose host-read set differs from the fixture; G2 the files whose pending set differs from the fixture; Q1 the matching frontmatter lines in commands/*.md; Q2 the matching entries in commands/*.md. The failure text of Q1 and Q2 also gives the numbers for skills/*/SKILL.md.

    tests/test-401-frontmatter-split.cjs
    - T1: findOffenders returns no entry for each file of listSurfaceFiles. The failure text holds the count for each class and the first 10 path:line pairs.
    - T2: for each file, hostFrontmatter equals the text between the fences.
    - T3: gray-matter parses each file; data.description is a string; the number of YAML top-level keys equals the number of column-0 key lines between the fences. When gray-matter does not load, the leg FAILS with "ENV GAP: gray-matter not resolvable".
    - T4: renderSurface and renderExcludedExpertSkill of scripts/build-new-surface.cjs give text with 0 offenders.
    - T5: rewriteLine unit cases: "# --- Phase 122 workflow-layer frontmatter ---" becomes "# == Phase 122 workflow-layer frontmatter =="; the 2 lines of a two-line comment block; a run of 5 hyphens becomes "=="; a body line "---" and a body line "# --- x ---" below the closing fence do not change; the line "description: a --- b" does not change and is reported unfixable; one real file text with "# --- x ---" put after line 1 gives 1 offender.
    - T6 (idempotence, in memory): for each of the 255 file texts t, rewriteText(rewriteText(t).text).changed is false and its text equals rewriteText(t).text.
    - T7 (rule B, in memory): for each of the 255 files and for each of the 3 transform functions (the function of tools/401/brain-name-codemod.cjs, the function of tools/401/tool-grants-codemod.cjs with the fixture row of the file, rewriteText), bodyOf of the output buffer equals bodyOf of the input buffer (Buffer compare). Arm (a): a made text whose body holds the lines `# --- x ---`, `---`, `allowed-tools:` at column 0 with the block entry `  - mcp__mindrian-brain__brain_search`, and `pending_tool_grants:`; its frontmatter holds the same 4 forms; each of the 3 functions changes its frontmatter and leaves its body bytes equal. Arm (b): compareBodies of 2 temp folders that differ in 1 body byte of 1 file reports that file and no other file (so the proof can fail).
    - T8 (rule B for generated mirrors, in memory): for each command that has a generated mirror, apply the 3 functions to the command buffer, give the result to computeExpectedMirror of scripts/build-skill-mirrors.cjs with the mirror on disk, and compare: bodyOf of the expected mirror equals bodyOf of the mirror on disk.

    tests/test-401-tool-grants.cjs
    - G1: rule G1 for each of the 255 files (exact set; the failure text names each file with the extra and the missing entries).
    - G2: rule G2 for each of the 255 files.
    - G3 (fixture only): the fixture totals equal the constants in the test: host-read 118 files and 449 entries; pending 109 files and 516 entries; host-read files with a bare `Bash` entry 100; host-read files with `Write` 47; no fixture entry matches pattern PB; no pending file is under agents/. A comment above the constants says: a change of a constant needs an owner record in the same commit.
    - G4: no file holds both keys; PENDING_KEY is not in HOST_FIELDS; HOST_FIELDS equals the 20 names of the context section.
    - G5 (idempotence on disk): for each command file on disk, the function of tools/401/brain-name-codemod.cjs and the function of tools/401/tool-grants-codemod.cjs return `changed: false`.
    - G6 (idempotence in memory): for each command text t and each of the 2 functions f, f(f(t).text).text equals f(t).text.
    - G7 (mutation arms, in a temp folder given to `--root`): (a) a file with a host-read `allowed-tools: Bash` that the fixture does not hold: `--check` exits 1 and names the file; (b) a fixture entry that the file does not hold: exit 1; (c) a file whose comment lines are in the new form and whose `allowed-tools` list is in the fixture as pending only: exit 1 (this is F1 without the rename); (d) a file that equals the fixture: exit 0; (e) no fixture file: exit 1 with the text "fixture missing"; (f) edit E8: `--check` with no `--root`, started from another working directory, gives the same output and exit code as a start from the repository root; (g) edit E11: in a temp copy of the fixture with 1 row of an absent file, `--prune-missing --owner-record <text>` deletes that row and each set that no row uses, adds no row, and records the text; the same mode with no record exits 2 and writes nothing.

    tests/test-401-no-brain-preapproval.cjs (slice 3a of 401-DESIGN.md)
    - Q1: no frontmatter line (repo view; comment lines skipped) of commands/*.md and skills/*/SKILL.md matches PB1 or PB2.
    - Q2: no entry of `allowed-tools` or `pending_tool_grants` (3 forms) in commands/*.md, skills/*/SKILL.md and agents/*.md matches PB1, PB2 or PB3.
    - Q3: no line that starts with `allowed-tools:` or `pending_tool_grants:` in a `*.md` file under dist/, and no block-sequence line below such a line, matches PB1 or PB2. The failure text starts with "Q3 dist".
    - Q4: (a) the root settings.json and .claude-plugin/plugin.json hold no PB1 or PB2 match; (b) no file under hooks/, scripts/ or lib/ matches `/permissionDecision['"]?\s*:\s*['"]allow['"]/`.
    - Q5: the constant APPROVED_PREAPPROVAL of the test is an empty array.
    - Q6: mutation arms: a block entry `mcp__plugin_mos_mindrian-brain__brain_ask`; the same name in a scalar string; the same name in a flow sequence; the same name under `pending_tool_grants`; the old name `mcp__mindrian-brain__brain_query`; the server-level name `mcp__plugin_mos_mindrian-brain`; `mcp__*`; `mcp__theo__brain_ask`; a hook text with `permissionDecision: "allow"`. Each must fail its leg. Control: `mcp__tavily__tavily-search` and `mcp__pinecone__search-docs` pass.

    tests/test-401-release-order.cjs
    - R1: the text of the `gates` array of the point `coverage-gate` in scripts/doctor.cjs holds an entry with script `check-frontmatter-split.cjs` and an entry with script `check-tool-grants.cjs`; the point still has `severity: 'blocker'` and `applies_to` with 'pre-tag'.
    - R2: scripts/release.sh holds a line that runs `scripts/doctor.cjs" --acceptance --pre-tag`, and its line number is lower than the line number of the first `git tag` command of the file. Read only.
    - R3 (coupling on the real tree): when findOffenders gives 0 offenders for the whole surface, `compareToFixture` gives 0 differences and `brainFindings` gives 0 findings. When offenders exist, the leg passes only if the host-read sets equal the fixture (rule G1). So a tree with the comment fix and without the grant state fails.
    - R4 (mutation arm of R3, temp folder): a clean-split file with a host-read list that the fixture does not hold makes the coupling function return a violation.
  </behavior>
  <action>
1. Records folder and the OR-47 pass (edit E10). Make the folders `Q/evidence/before`, `Q/evidence/mid`, `Q/evidence/after` and `Q/red`. Git ignores them. Do not commit them. Create `Q/261127-f1a-SUMMARY.md` now, before another file of this plan exists, with the heading `## OR-47 pass, Task 1` and the 4 answers for this build: (1) what a top professional in this field does here that the task does not ask for; (2) the rawest material to start from (the surface files and the host records, not a summary of another agent); (3) the methods and tools; (4) what, other than the builder and the reviewer, shows that the result is right (the outside evidence (a) to (e) of the context section). Write the 4 answers of the OR-47 pass in the SUMMARY notes before the first edit. Add the values of Task 0 below them.
2. Acceptance before (gate commands A0 and A1). Make the temp home `DH` and run the roll-up with `HOME`, `USERPROFILE` and `MINDRIAN_HOME` as in command A1, with a timeout of 600 seconds. Save the output to `Q/doctor-before.txt`. Exit 1 is expected; do not stop on it. The file must hold a line that starts with `Acceptance`. Record the summary line and the ids of the FAIL lines for the SUMMARY. Do not repair a red point. Do not run the roll-up with the home of the session.
3. Gate baseline. Run G1 to G13 in the test environment of the context section. Save each output to `Q/evidence/before/G<id>.txt` with a last line `EXIT=<code>`. Compare each exit code with the context table. Record each difference; do not correct it. If G11 or G13 does not exit 0, stop and report STATUS: BLOCKED: the base is not green.
4. Candidate list. Run `git ls-files 'tests/test-*.cjs' 'tests/*.test.cjs' 'scripts/*.test.cjs' 'lib/**/*.test.cjs' 'tests/test-*.sh' | sort -u | xargs grep -lE "commands|skills|agents|SKILL\.md|frontmatter|harness-manifest|build-new-surface|build-skill-mirrors|allowed-tools|doctor"` and save the result to `Q/evidence/candidates.txt`.
5. Sweep before. For each path of candidates.txt, in order, run `timeout 120 node <path>` (for a .sh path: `timeout 120 bash <path>`) in the test environment, with a new temp home for each test. Save the output of each test to `Q/evidence/before/tests/<flat name>.txt`. Append one line `<exit code><TAB><path>` to `Q/evidence/tests-before.tsv`. Run the loop in the background and wait until it ends. Do not create a file of the `<files>` list before the loop ends.
6. Named red-before tests. Read the saved output of each and record the names of the failing legs or checks in `Q/evidence/red-before.txt`: tests/test-3696-voice-first-budget.cjs (r1 planner: leg V7), tests/test-201-harness-manifest.cjs (r1 planner: manifest stale; on this base the manifest is current, so green is expected), tests/test-234-dist-bundle.cjs (r1 planner: 4 checks). A red test with other leg names than these is recorded as a difference.
7. Tree check. `git status --short`. If a tracked file changed, save the text, run `git restore -- <path>` for each named path and name the paths in the SUMMARY.
8. Create scripts/check-frontmatter-split.cjs. Use node:fs, node:path and node:crypto only; CommonJS; 'use strict'; a process.argv switch; a require.main guard; an optional `--root <dir>`; the default root is path.resolve(__dirname, '..'), not the working directory (edit E8). Exports: listSurfaceFiles(root) returns a sorted list of { rel, cls }. frontmatterBounds(text) returns { lines, fmEnd } or null. findOffenders(text) returns { line, text, fixable } for each line between the fences that holds `---`; fixable is true when the line starts with `#` at column 0. rewriteLine(line) replaces each run of 3 or more hyphens with `==` when the line starts with `#` at column 0. rewriteText(text) applies rewriteLine to the lines between the fences only and returns { text, changed, unfixable }. hostFrontmatter(text) returns the text from the end of line 1 to the first later `---`, or null. census(text) returns { lines, body_sha256, noncomment_sha256, repo, host } with the counts of hitl_shape, hitl_stages, allowed-tools and pending_tool_grants (a key counts when a line starts with the key and a colon at column 0).
9. CLI of that script. No flag or an unknown flag: usage, exit 2. `--check`: one line `path:line: text` for each offender, then `frontmatter-split: <N> of <M> files offend (commands a of b, skills c of d, agents e of f; <L> lines)` and exit 1; with 0 offenders `frontmatter-split: OK (<M> files)` and exit 0. `--fix`: rewrite source files only (commands/*.md, agents/*.md, and skills/<name>/SKILL.md when commands/<name>.md does not exist or <name> is in SKIP_LIST of scripts/build-skill-mirrors.cjs); never write a generated mirror; write a file only when its text changed; print `fixed: <files> files, <lines> lines` and one line `UNFIXABLE path:line: text` for each unfixable line; exit 1 when an unfixable line exists. `--census`: one JSON object { files, totals }. `--census-compare <file>`: exit 1 with one line for each violation when a file is missing or new, when lines, body_sha256 or noncomment_sha256 differ, when a repo count differs, when a host count is lower than before, or when a host count differs from the repo count of the same file.
10. Create scripts/check-tool-grants.cjs. Same style; an optional `--root <dir>`; the default root is path.resolve(__dirname, '..'), not the working directory (edit E8). Constants: PENDING_KEY = 'pending_tool_grants'; HOST_FIELDS (the 20 names). Exports: readGrants(text) returns { host: [entries], pending: [entries], bothKeys: bool } by rule G. compareToFixture(root, fixture) returns a list of { rel, kind, extra, missing }. brainFindings(root) returns a list of { rel, line, text, pattern } by rule A1 and pattern PB over commands, skills and agents and the files of leg Q4 (a) and (b) (edit E7). For Q4 (b) it walks hooks/, scripts/ and lib/, does not enter a folder named node_modules, and reads the files with the endings .cjs, .js, .mjs, .ts, .json, .sh, .cmd and .ps1 and the files with no ending. The whole `--check` must end in less than 60 seconds (the limit of the coverage-gate point). The script file itself must hold no text that matches the pattern of Q4 (b): write no example of the forbidden text in a comment. CLI: `--check` prints one line for each difference and each Brain finding, then `tool-grants: <n> differences, <b> Brain findings` and exits 1, or `tool-grants: OK (<files> files; host-read <a> files <x> entries; pending <c> files <y> entries)` and exits 0; a missing fixture prints "fixture missing" and exits 1. `--print`: the current state as JSON. `--write-fixture --target-from-split-state`: compute the TARGET of this plan from the tree on disk and write data/tool-grants.json: host set = the host-read set of today minus the entries that match PB; pending set = the entries of an `allowed-tools` key that is below the first inner triple-dash line (dead text of today), plus the entries of an existing `pending_tool_grants` key, minus the entries that match PB. This mode refuses to run (exit 2, no write) when findOffenders gives 0 offenders for the surface, because the split state is the only source of the dead lists. Edit E11: `--prune-missing --owner-record <text>` deletes the rows of files that are absent on disk and each set that no row uses, adds no row, and appends { record, removed } to the array `owner_records` of the fixture; with no record it exits 2 and writes nothing. Fixture form: { schema: 1, generated_from: <HEAD sha>, pending_key, owner_records: [], sets: { <id>: [sorted entries] }, host: { <rel>: <id> }, pending: { <rel>: <id> } }, keys sorted, 2-space JSON, a final newline.
11. Create tools/401/brain-name-codemod.cjs (dev only). Rule A1 only: in commands/*.md, between the fences, delete each entry of `allowed-tools` or `pending_tool_grants` that matches PB (3 value forms). Add nothing. Change no line below the closing fence. Modes: `--check` (exit 1 and a list when an entry matches) and `--write`. It exports its pure function (text) => { text, changed, deleted }.
12. Create tools/401/tool-grants-codemod.cjs (dev only). In each command file that data/tool-grants.json names under `pending`: when the file has a top-level line `allowed-tools:` between the fences and no `pending_tool_grants` line, replace the key name in that one line with `pending_tool_grants`. Change no other byte. A file that the fixture does not name under `pending` is never changed. A file that already has the new key is not changed. Modes `--check` and `--write`; pure function exported. It writes no mirror: the mirror generator carries the key (context section "Generated mirrors").
13. Create tools/401/body-bytes-proof.cjs (dev only; rule B). Use node:fs, node:path and node:child_process only. Exports: bodyOf(buffer) returns the bytes after the line feed of the closing fence line, found on bytes with no text decode, or null when the buffer has no fence pair. compareBodies(readA, readB, rels) returns a list of { rel, kind } with kind `body-differs`, `missing` or `new`. CLI: `--base <sha>` lists the surface files of that commit with `git ls-tree -r --name-only <sha> -- commands skills agents` (the 3 surface patterns only) and the surface files on disk, reads each base file with `git cat-file blob <sha>:<path>` as a buffer and each disk file with fs.readFileSync, and compares. It does not require scripts/check-frontmatter-split.cjs, so the proof does not share the fence code of the transforms. Output: one line `BODY DIFFERS <path>`, `MISSING <path>` or `NEW <path>` for each finding, then `body-bytes: <d> of <n> files differ (base <sha>)` and exit 1, or `body-bytes: OK (<n> files; 0 differ; base <sha>)` and exit 0. With `--verbose` it also prints `body-equal <path>` for each equal file. No flag or an unknown flag: usage, exit 2.
14. Create the 4 tests of the behavior block. Each requires the rule modules; it does not copy a rule.
15. Create tests/run-all-401.sh with the helper `run` and the summary line of tests/run-all-363.sh (`PASSED=<n> FAILED=<n> SKIPPED=<n> KNOWN=<n>`; exit 0 only when FAILED is 0). The `run` function gives each leg the test environment of the context section, with its own new temp home under one temp folder of the script; the script removes that folder at exit. Legs: the 4 tests. Edit E5: the leg of tests/test-401-no-brain-preapproval.cjs is a run leg that compares the exact leg line: bash -c 'test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE "^(ok|FAIL): [A-Z][0-9]+" | tr "\n" " ")" = "ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 "'. Plan 401-02 makes it a plain leg after the dist commit. Do not use a known-red helper: a helper that accepts each failing run with the text "Q3 dist" hides a new failure of Q1, Q2, Q4 or Q6. The header comment says: dist/ is stale at 2.0.0-beta.52 and is not part of plan F1.
16. Write the fixture: `node scripts/check-tool-grants.cjs --write-fixture --target-from-split-state`. Then `node tests/test-401-tool-grants.cjs` leg G3 must pass (118, 449, 109, 516, 100, 47). If a constant differs, stop and report; do not change the constant.
17. Red state by leg name. Save the full output of each of the 4 tests to `Q/red/<test name>.txt`. Each command below prints the leg states; the output must equal the line shown, byte for byte. A different line stops the plan.
    - `node tests/test-401-frontmatter-split.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' '` prints `FAIL: T1 FAIL: T2 ok: T3 FAIL: T4 ok: T5 ok: T6 ok: T7 ok: T8 `.
    - The same form for tests/test-401-tool-grants.cjs prints `FAIL: G1 FAIL: G2 ok: G3 ok: G4 FAIL: G5 ok: G6 ok: G7 `.
    - The same form for tests/test-401-no-brain-preapproval.cjs prints `FAIL: Q1 FAIL: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 `.
    - The same form for tests/test-401-release-order.cjs prints `FAIL: R1 ok: R2 FAIL: R3 ok: R4 `. R3 is red here because offenders exist and 4 files differ from the fixture (leg G1); it goes green in Task 2 and stays green.
    - Edit E6, the cause of each red leg: `node tests/test-401-tool-grants.cjs 2>&1 | grep -E '^count: ' | tr '\n' ' '` prints `count: G1 4 count: G2 109 `. The same form for tests/test-401-no-brain-preapproval.cjs prints `count: Q1 22 count: Q2 22 `. G1 names exactly 4 files (commands/scout.md, commands/scheduled-tasks.md and their 2 mirrors). G2 names exactly 109 files. The failure text of Q1 gives 22 lines in 10 commands and 10 lines in 10 mirrors; the failure text of Q2 gives 22 entries in 10 commands and 22 entries in 10 mirrors.
    - `node scripts/check-frontmatter-split.cjs --check` must print `253 of 255 files offend (commands 112 of 113, skills 124 of 125, agents 17 of 17; 383 lines)`.
18. Census. `node scripts/check-frontmatter-split.cjs --census` to `Q/evidence/census-before.json`. Totals: repo hitl_shape 210, hitl_stages 34, allowed-tools 227, pending_tool_grants 0; host 197, 29, 118, 0.
19. Rule B on the unchanged tree. `node tools/401/body-bytes-proof.cjs --base "$BASE"` must print `body-bytes: OK (255 files; 0 differ; base <sha>)`. No surface file changed yet; the run proves that the script reads both sides.
20. Commit the 11 new files only, each by its explicit path. Message: `fix(401-f1): add the frontmatter split rule, the tool grant rule, the body bytes proof, the grant fixture and their tests (red: T1 T2 T4, G1 G2 G5, Q1 Q2 Q3, R1 R3)`.
  </action>
  <verify>
    <automated>test "$(node tests/test-401-frontmatter-split.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: T1 FAIL: T2 ok: T3 FAIL: T4 ok: T5 ok: T6 ok: T7 ok: T8 " && test "$(node tests/test-401-tool-grants.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: G1 FAIL: G2 ok: G3 ok: G4 FAIL: G5 ok: G6 ok: G7 " && test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: Q1 FAIL: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 " && test "$(node tests/test-401-release-order.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: R1 ok: R2 FAIL: R3 ok: R4 " && test "$(node tests/test-401-tool-grants.cjs 2>&1 | grep -E '^count: ' | tr '\n' ' ')" = "count: G1 4 count: G2 109 " && test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -E '^count: ' | tr '\n' ' ')" = "count: Q1 22 count: Q2 22 " && test -s data/tool-grants.json && node tools/401/body-bytes-proof.cjs --base "$(cat .planning/quick/261127-f1a-frontmatter-split-fix/evidence/base.txt)" && test -s .planning/quick/261127-f1a-frontmatter-split-fix/evidence/tests-before.tsv && test -s .planning/quick/261127-f1a-frontmatter-split-fix/doctor-before.txt && grep -c "^## OR-47 pass, Task 1" .planning/quick/261127-f1a-frontmatter-split-fix/261127-f1a-SUMMARY.md</automated>
  </verify>
  <done>The SUMMARY holds the 4 points of OR-47 before the first edit. The acceptance run, the baseline of G1 to G13 and the test sweep are on disk before a surface file changes. The 4 tests are red on the named legs only, with the named counts. The fixture holds the target sets. One commit holds the 11 new files.</done>
</task>

<task type="auto">
  <name>Task 2: Set the grant state (rule A1, then the pending key), while the lists are still dead text</name>
  <files>commands/*.md (57 files), skills/*/SKILL.md (56 mirrors)</files>
  <read_first>scripts/build-skill-mirrors.cjs (applySkillSpecNormalization step 2, allowed-tools sequence to string; computeExpectedMirror; usage block)</read_first>
  <action>
This task runs BEFORE the comment rewrite. Reason: in each commit of this branch the host-read set of each file equals the fixture. No commit holds live lists that the fixture does not hold.

1. OR-47. Add the block `## OR-47 pass, Task 2` with the 4 answers to the SUMMARY before the first edit of this task.
2. Rule A1. `node tools/401/brain-name-codemod.cjs --write`. It must report 22 deleted entries in 10 commands. Run it again: 0 deleted entries. `git diff --numstat -- commands` must show 10 files, 0 added lines and 22 deleted lines.
3. Pending key (Option A). `node tools/401/tool-grants-codemod.cjs --write`. It must report 55 changed files. Run it again: 0 changed files. `git diff --numstat -- commands` must now show 57 files, 55 added lines and 77 deleted lines.
4. Mirrors. The 2 codemods wrote commands only. Regenerate the mirrors: `node scripts/build-skill-mirrors.cjs`, then `node scripts/build-skill-mirrors.cjs --check` (exit 0). `git status --short skills | wc -l` must print 56. Do not edit a mirror by hand. `grep -l "^pending_tool_grants:" skills/*/SKILL.md | wc -l` must print 54, and `grep -c "^allowed-tools:" skills/diagnose/SKILL.md` must print 0. If a count differs, stop and report; do not change the generator in this plan.
5. Proof of the grant state. The leg line of tests/test-401-release-order.cjs is `FAIL: R1 ok: R2 ok: R3 ok: R4 `. `node scripts/check-tool-grants.cjs --check` exits 0 and prints `host-read 118 files 449 entries; pending 109 files 516 entries`. The leg line of tests/test-401-tool-grants.cjs is `ok: G1 ok: G2 ok: G3 ok: G4 ok: G5 ok: G6 ok: G7 `. The leg line of tests/test-401-no-brain-preapproval.cjs is `ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 `. The frontmatter test is unchanged: `FAIL: T1 FAIL: T2 ok: T3 FAIL: T4 ok: T5 ok: T6 ok: T7 ok: T8 `.
6. Rule B and the changed lines. `node tools/401/body-bytes-proof.cjs --base "$BASE" --verbose > Q/evidence/mid/body-bytes.txt` must exit 0 with `0 differ`. Each of the 27 paths of `Q/evidence/shared-surface.txt` must have its line `body-equal <path>` in that file. For each of the 57 commands, `git diff -U0` must show changed lines only between the fences, and each changed line is an `allowed-tools:` key line or a deleted `  - mcp__mindrian-brain__` line.
7. Gates in the middle. Run G1 to G13 again to `Q/evidence/mid/`, in the test environment. Expected: G1 to G10 and G12 have the exit code of `Q/evidence/before/`. G3 still reports the count of the baseline. G6 still reports the numbers of the baseline. If G6 fails because data/render-coverage-registry.json is stale, stop and report the rows; do not regenerate it in this plan. G11 and G13 are runners: a leg of them may be red here only when it is a test that reads the old key name or the old frontmatter bytes of a changed file (causes (c) and (d) of Task 4). Record the names of the red legs; do not stop; Task 4 handles them. A red leg with another cause stops the plan.
8. Census in the middle. `node scripts/check-frontmatter-split.cjs --census` to `Q/evidence/census-mid.json`. Totals: repo allowed-tools 118, pending_tool_grants 109; host allowed-tools 118, pending_tool_grants 0.
9. One commit: the 57 commands and the 56 mirrors. Stage the changed tracked files by their explicit paths: `git diff --name-only -z -- commands skills | xargs -0 git add --`. `git diff --cached --name-only | wc -l` must print 113. Message: `fix(401-f1): delete the 22 Brain entries of 10 commands (owner ruling O8) and keep the 109 dead tool lists inert under pending_tool_grants; regenerate 56 mirrors`. If the pre-commit hook refuses the commit, save its output, do not use `--no-verify` or `COMMIT_NO_VERIFY=1`, stop and report STATUS: BLOCKED.
  </action>
  <verify>
    <automated>node scripts/check-tool-grants.cjs --check && node tests/test-401-tool-grants.cjs && node tools/401/brain-name-codemod.cjs --check && node tools/401/tool-grants-codemod.cjs --check && node scripts/build-skill-mirrors.cjs --check && node tools/401/body-bytes-proof.cjs --base "$(cat .planning/quick/261127-f1a-frontmatter-split-fix/evidence/base.txt)" && test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 "</automated>
  </verify>
  <done>The host-read set of each file equals the fixture. 22 Brain entries are gone. 109 lists have the pending key. 0 of 255 bodies differ from the base. A second run of each codemod changes nothing. One commit holds 113 files.</done>
</task>

<task type="auto">
  <name>Task 3: Apply the comment fix (generator, sources, mirrors, manifest)</name>
  <files>scripts/build-new-surface.cjs, commands/*.md, agents/*.md, skills/*/SKILL.md, data/harness-manifest.json</files>
  <read_first>scripts/build-new-surface.cjs (lines 200 to 260), scripts/build-harness-manifest.cjs (LARRY_SURFACE_BINDINGS)</read_first>
  <action>
1. OR-47 and guard. Add the block `## OR-47 pass, Task 3` with the 4 answers to the SUMMARY before the first edit of this task. `node scripts/check-tool-grants.cjs --check` must exit 0 before this task changes a file. If it does not, stop.
2. Generator. In scripts/build-new-surface.cjs, in the 2 lines.push calls that write a comment line (line 208 in renderSurface, line 253 in renderExcludedExpertSkill), change the start `# --- ` to `# == ` and the end ` ---` to ` ==`. Change no other line. Known limit: a caller description that holds `---` still gives a split file; name the limit in the SUMMARY. Leg T4 passes. Commit this file only: `fix(401-f1): the new-surface generator writes no triple dash inside frontmatter`.
3. Sources. `node scripts/check-frontmatter-split.cjs --fix` must print `fixed: 142 files, 208 lines` and exit 0. Run it again: `fixed: 0 files, 0 lines`. If it prints an UNFIXABLE line, stop and report; do not edit by hand.
4. Mirrors. The fixer wrote sources only. Regenerate the mirrors: `node scripts/build-skill-mirrors.cjs`, then `--check` (exit 0). `git status --short skills | wc -l` must print 124 (111 mirrors and 13 hand-kept skill files). If a mirror offends after this step, stop and report.
5. Proof of the change. `node scripts/check-frontmatter-split.cjs --check` prints `frontmatter-split: OK (255 files)`. `git diff --numstat -- commands skills agents` shows 253 files, the same added count and deleted count in each row, and the totals 383 and 383.
6. Census. `node scripts/check-frontmatter-split.cjs --census-compare .planning/quick/261127-f1a-frontmatter-split-fix/evidence/census-mid.json` exits 0; save the output. Totals after: host hitl_shape 210, hitl_stages 34, allowed-tools 118, pending_tool_grants 109, each equal to the repo count.
7. Rule B. `node tools/401/body-bytes-proof.cjs --base "$BASE" --verbose > Q/evidence/after/body-bytes-task3.txt` must exit 0 with `0 differ`. Each of the 27 paths of `Q/evidence/shared-surface.txt` must have its line `body-equal <path>`.
8. Grant state after the fix. `node scripts/check-tool-grants.cjs --check` exits 0 with the same line as in Task 2 step 5. This is the proof that the comment fix made no list live.
9. Manifest. `node scripts/build-harness-manifest.cjs --check` exits 1 here (the 2 Larry surface files changed). Run `node scripts/build-harness-manifest.cjs`, then `--check` (exit 0). Read `git diff data/harness-manifest.json` and record the changed entries. Expected on this base: 2 digests change, cli_agent and personality_skill (measured on the export of the boundary branch). If another entry changes, it is a drift that was on the base: name it in the commit message and in the SUMMARY; do not stop.
10. `node tests/test-401-frontmatter-split.cjs` prints 8 legs passed.
11. Commit A. Stage the changed tracked files under commands, agents and skills by their explicit paths, without the 2 Larry surface files: `git diff --name-only -z -- commands agents skills | grep -zv -e '^agents/larry-extended\.md$' -e '^skills/larry-personality/SKILL\.md$' | xargs -0 git add --`. `git diff --cached --name-only | wc -l` must print 251. Message: `fix(401-f1): rewrite the triple-dash comment lines in commands, agents and skills; regenerate 111 skill mirrors`.
12. Commit B. Stage these 3 paths only: agents/larry-extended.md, skills/larry-personality/SKILL.md, data/harness-manifest.json. Message: `fix(401-f1): rewrite the comment lines of the two Larry surfaces and regenerate the harness manifest`, with one body line that names the changed manifest entries.
13. A refused commit stops the plan (no hook bypass).
  </action>
  <verify>
    <automated>node scripts/check-frontmatter-split.cjs --check && node tests/test-401-frontmatter-split.cjs && node scripts/check-tool-grants.cjs --check && node tests/test-401-tool-grants.cjs && node scripts/build-skill-mirrors.cjs --check && node scripts/build-harness-manifest.cjs --check && node scripts/check-frontmatter-split.cjs --census-compare .planning/quick/261127-f1a-frontmatter-split-fix/evidence/census-mid.json && node tools/401/body-bytes-proof.cjs --base "$(cat .planning/quick/261127-f1a-frontmatter-split-fix/evidence/base.txt)" && test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 "</automated>
  </verify>
  <done>0 of 255 files offend. The numstat totals are 383 and 383 in 253 files. The census compare exits 0. 0 of 255 bodies differ from the base. The grant check prints the same line as before the comment fix. The pre-approval test has the same leg line as after Task 2. Three commits exist: generator, 251 surface files, 2 Larry surfaces with the manifest.</done>
</task>

<task type="auto">
  <name>Task 4: Register the gate, sweep after, re-pin with reasons, run the acceptance after, write the SUMMARY</name>
  <files>scripts/doctor.cjs, tests/test-348-doctrine-present.cjs, tests/test-3696-skill-budget.cjs, tests/test-3696-voice-first-budget.cjs, tests/test-363-command-contract.cjs, .planning/phases/400-job-sentences-with-three-stored-slots-on-every-capability-a-/400-LABEL-REVIEW.md</files>
  <read_first>scripts/doctor.cjs (the point coverage-gate, lines 1237 to 1340), tests/test-doctor-acceptance-self-coverage.cjs, tests/test-348-doctrine-present.cjs (lines 37 to 80), tests/test-3696-skill-budget.cjs (leg S3), tests/test-3696-voice-first-budget.cjs (leg V7), tests/test-363-command-contract.cjs (legs P1 and P3), tests/test-400-review-lists.cjs (lines 159 to 170), 400-LABEL-REVIEW.md (lines 77 to 84), tests/fixtures/3696-immutable-sources.json</read_first>
  <action>
1. OR-47. Add the block `## OR-47 pass, Task 4` with the 4 answers to the SUMMARY before the first edit of this task.
2. Gate registration. In scripts/doctor.cjs, in the `gates` array of the point `coverage-gate`, add 2 entries after the entry `skill-mirrors`: `{ id: 'frontmatter-split', script: 'check-frontmatter-split.cjs' }` and `{ id: 'tool-grants', script: 'check-tool-grants.cjs' }`. Add a comment above them: Phase 401 plan F1 (quick 261127-f1a); a surface file with a triple dash inside its frontmatter, a host-read tool entry that data/tool-grants.json does not hold, a Brain tool in a tool list, or a hook or script that sets the permission decision to allow fails the release train (owner ruling O8; Codex Blockers 1 and 2). Add the 2 names to the `label` text of the point. Change no other line of the file. Do not edit scripts/release.sh.
3. `node tests/test-401-release-order.cjs` prints `ok: R1 ok: R2 ok: R3 ok: R4 `. `bash tests/run-all-401.sh` exits 0 with 4 legs PASSED: its last line is `PASSED=4 FAILED=0 SKIPPED=0 KNOWN=0` (edit E5).
4. Commit scripts/doctor.cjs only: `fix(401-f1): run the frontmatter split check and the tool grant check in the coverage-gate acceptance point`.
5. Sweep after. Run the loop of Task 1 step 5 again with the same candidates.txt and the same test environment. Write `Q/evidence/tests-after.tsv` and `Q/evidence/after/tests/`. Then `git status --short`; if a tracked file changed, save the text, run `git restore -- <path>` for each named path and name the paths.
6. Classify each test by the 2 exit codes: green-green, red-red, red-green, green-red. Run each green-red test one more time alone. For each red-red test, compare the names of its failing legs or checks in the 2 saved outputs. A red-red test with a different set of failing legs is handled as green-red.
7. Re-pin tests/test-348-doctrine-present.cjs: in EXPECTED_FRONTMATTER change line 52 to `# == Phase 172-06 CIRS R1 exclude (Canon Part 11) ==`. Add a comment: Phase 401 plan F1 (quick 261127-f1a) rewrote this comment line because the host ends frontmatter at the first triple dash; no key changed.
8. Re-pin tests/test-3696-skill-budget.cjs leg S3: require scripts/check-frontmatter-split.cjs and compare the live frontmatter with frontmatterOf of rewriteText(base).text. Do not change the fixture. Add a comment with the reason and the words "the base fixture is immutable, so the same rewrite is applied to the base before the compare".
9. tests/test-3696-voice-first-budget.cjs leg V7 was red before. Apply the same rewriteText call to the base side and add the reason comment. V7 stays red with exactly the 5 lines of the baseline (the comment line of quick 261108-es3 and the 4 job keys). Do not correct those lines.
10. Re-pin 400-LABEL-REVIEW.md. Run `node tests/test-400-review-lists.cjs`; leg V1 prints the missing ids. Set line 82 to `- count (job-lines-after-comment): 0`. Set line 83 to the full sorted list of 29 paths joined with a comma and a space. Set line 84 to `- count (job-lines-not-after-comment): 29`. Replace line 81 with: `- F1 frontmatter end: closed by Phase 401 plan F1 (quick 261127-f1a). The comment lines inside frontmatter hold no triple dash now, so a host that ends frontmatter at the first triple dash reads every job key. No key changed.` Change no other line. Do not change the test.
11. Each other green-red test, and each red leg of G11 or G13 that Task 2 step 7 recorded. A re-pin is permitted only for these 5 causes, with the reason written in the test:
    (a) the text of an old comment line;
    (b) a digest or a byte count of a changed file;
    (c) a byte compare with an older copy of a changed file: apply the same rewriteText call and the same key name to the older side before the compare;
    (d) the test reads the declared tool list of one of the 55 commands or 54 mirrors by the key name `allowed-tools`: make it read the key `pending_tool_grants` as well, with the same assertions on the union. Do not remove an assertion. Do not change data/subagent-dispatch-grants.json. Known candidates: tests/test-265-swarm-task-grant.cjs, tests/test-361-command-contract.cjs, tests/test-363-command-contract.cjs (leg P3; whitespace is one of the 55 commands), tests/test-364-command-contract.cjs, tests/test-4002-command-contract.cjs, lib/memory/mcp-stack-fallback.test.cjs;
    (e) the test pins the list of gates of the point coverage-gate: add the 2 new ids.
    In tests/test-363-command-contract.cjs keep leg P1 and the lines that the boundary plan added to it (the F12 allowance) as they are; a re-pin of that file is in leg P3 only.
    For each other cause, stop, do not edit the test, and report STATUS: BLOCKED with the test path and its output. A test that expects a Brain entry in a tool list (candidate: lib/memory/brain-server-resolution.test.cjs leg T1) is not re-pinned here: report its legs before and after.
12. Do not regenerate dist/. Report tests/test-234-dist-bundle.cjs and leg Q3 as red before and red after and name the failing checks of each run.
13. Gates after. Run G1 to G13 to `Q/evidence/after/`, in the test environment. Expected: each exit code equals the baseline; G3 and G6 report the baseline numbers; G5 is 0 (0 on the base); G11 and G13 exit 0 with the last line of the baseline. G12: if the payload test fails because of the size of data/tool-grants.json, stop and report the 2 sizes.
14. Commit the re-pinned files only, each by its explicit path: `fix(401-f1): re-pin the tests that held the old comment lines or the old key name`, with one body line for each file and its cause letter. Stage 400-LABEL-REVIEW.md by its path.
15. Acceptance after (gate commands A3 and A4), after the last commit. `git status --short --untracked-files=no` must print nothing. Run the roll-up with the same temp home `DH` as in Task 1 step 2 and save the output to `Q/doctor-after.txt`. Run command A4: it must print nothing. If it prints a point id, stop and report STATUS: BLOCKED with the point ids and the 2 result lines of each; do not edit lib/core/doctor/**. The file doctor-after.txt must hold the line `PASS  coverage-gate:`, and its label names the 2 new gates. Also save `node scripts/doctor.cjs --acceptance --pre-tag --json` (same temp home) to `Q/doctor-pre-tag-after.json`; if it holds the gate list of the point, record the rows `frontmatter-split` and `tool-grants`; if it does not, write "not in the output".
16. Final proofs. `node tools/401/body-bytes-proof.cjs --base "$BASE" --verbose > Q/evidence/after/body-bytes-final.txt` exits 0 with `0 differ`, and the 27 shared paths have their `body-equal` lines. `node scripts/check-frontmatter-split.cjs --fix`, `node tools/401/brain-name-codemod.cjs --write` and `node tools/401/tool-grants-codemod.cjs --write` change no file: `git status --short` prints nothing after them. Command A5 prints 7.
17. Write the SUMMARY (the file of Task 1 step 1). It must hold: the 4 OR-47 blocks; the values of Task 0 with BASE and the proof that the base holds both fixes; the F1 count before and after; the table of G1 to G13 with exit before, in the middle, after; the 4 class counts of the sweep and the name of each red-red, red-green and green-red test with its failing legs; the census totals at the 3 points; the grant totals (host-read 118 files 449 entries; pending 109 files 516 entries) before and after the comment fix; the rule B result at the 4 points and the 27 shared files; the PASS sets of the 2 acceptance runs and the output of A4; each re-pin with its cause letter; the manifest entries that changed; the known limits; the open items (item D-4 of 401-PLAN-INDEX.md: no mode adds the fixture row of a NEW surface file, and this plan does not decide it; the outside evidence (a) to (e), which the main session runs); EGM run data (agent runs, tokens, findings).
18. Outside evidence. Do not run it and do not write it. The main session runs the records (a) to (e) of the context section on a build of this branch. The live check AC3a.4 is plan 401-03a.
19. Do not push. Do not merge. A commit of the SUMMARY is not part of this plan; if the execution workflow makes one, it holds that one file by its explicit path with the prefix `docs(401-f1)`.
  </action>
  <verify>
    <automated>Q=.planning/quick/261127-f1a-frontmatter-split-fix; pts() { grep -E "^$1  [a-z0-9-]+:" "$2" | sed -E "s/^$1  ([a-z0-9-]+):.*/\1/" | sort -u; }; test -s "$Q/doctor-after.txt" && test -z "$(comm -23 <(pts PASS "$Q/doctor-before.txt") <(pts PASS "$Q/doctor-after.txt"))" && bash tests/run-all-401.sh && node tests/test-401-release-order.cjs && node tools/401/body-bytes-proof.cjs --base "$(cat "$Q/evidence/base.txt")" && node tests/test-348-doctrine-present.cjs && node tests/test-3696-skill-budget.cjs && node tests/test-400-review-lists.cjs && node scripts/build-skill-mirrors.cjs --check && node scripts/build-connector-registry.cjs --check && node scripts/check-shape-declaration.cjs --check && node scripts/build-orchestration-projection.cjs --check && node scripts/build-harness-manifest.cjs --check && node scripts/check-render-coverage.cjs && bash tests/run-all-261127-bnd.sh && bash tests/run-all-402.sh && test "$(git log --format=%s "$(cat "$Q/evidence/base.txt")"..HEAD | grep -c '^fix(401-f1)')" = "7"</automated>
  </verify>
  <done>The coverage-gate point runs the 2 new checks and passes. No acceptance point that passed before fails after. No test is green before and red after without a written re-pin cause from the list. Each red-before test is named with its failing legs before and after. Each gate equals its baseline. 0 of 255 bodies differ from the base. The branch is not pushed and not merged.</done>
</task>

</tasks>

<codex_findings>
| Finding of 401-CODEX-REVIEW.md | Outcome in r3 |
|---|---|
| Blocker 1: F1 activates permissions in 109 files | FIXED for Option A, which is decided (main session, 2026-11-27; the owner can overrule). Audit: 401-F1-PERMISSION-AUDIT.md. The 109 lists stay inert (Task 2). The exact set per file is a generated fixture (data/tool-grants.json) with a check script, a test and a release gate entry. |
| Blocker 2: the release order cannot be enforced | FIXED without an edit of scripts/release.sh. (1) Rule A1 and the test of slice 3a are in this plan, so F1 and slice 3a are one branch and cannot ship apart. (2) scripts/doctor.cjs runs the 2 checks in the point coverage-gate, which scripts/release.sh:887 already runs before the tag. (3) tests/test-401-release-order.cjs proves the registration (R1), the position of the call (R2) and the coupling (R3, R4). |
| Major 1: not ready for a fresh worktree | FIXED. Task 0: the base is the stage branch, not main (E1); ancestry with exit codes; the proof that the base holds both fixes; the 27 shared surface files by a byte compare (E2); each pinned count as a command, with the host-read and dead counts (E3). A difference stops the plan before an edit. |
| Major 2: the pre-approval test is missing from the F1 gate | FIXED. tests/test-401-no-brain-preapproval.cjs is created in Task 1 and is in the verifier of Tasks 2 and 3 by its exact leg line (E4) and in the runner by its exact leg line (E5). |
| Major 3: the red-before verifier accepts a wrong failure | FIXED. Each verifier compares the exact line of leg states (Task 1 step 17). A syntax error gives an empty line, which is not equal. The cause of each red leg is a `count:` line that the verifier compares (E6). |
| Major 4: the test is not an automatic guard | FIXED. tests/run-all-401.sh runs the 4 tests with no known-red helper (E5). The 2 rules, with leg Q4 (a) and (b), run as check scripts in the acceptance point coverage-gate, pre-tag and full (E7). Each check script finds the repository from its own path (E8). |
| Minor 1: red tests not rerun | FIXED in the method. Task 1 saves the output of each swept test; Task 4 compares the names of the failing legs before and after. |
</codex_findings>

<revision_trace>
Where each edit of 401-PLAN-INDEX.md section 4 and each decision of the main session is in this text. The step numbers of r2 moved; this table gives the r3 place.

| Item | Place in r3 |
|---|---|
| E1 base not on main | frontmatter `base`; context "Base and order"; Task 0 steps 4 and 5 |
| E2 shared files 27 and the shared test | context "Shared files with the boundary branch"; Task 0 step 9 |
| E3 host-read and dead counts | Task 0 step 8 |
| E4 pre-approval test in the Task 3 verifier | Task 3 `<automated>` |
| E5 runner leg with the exact leg line | Task 1 step 15; Task 4 step 3; verification item 1 |
| E6 `count:` lines | behavior block; Task 1 step 17; Task 1 `<automated>` |
| E7 leg Q4 (b) inside brainFindings | Task 1 step 10; Task 4 step 2 (comment) |
| E8 default root and arm (f) | Task 1 steps 8 and 10; leg G7 |
| E9 decision record | frontmatter `written_for`; objective; Task 0 step 1 (no owner-answer step is left) |
| E10 OR-47 | Task 1 step 1; step 1 of Tasks 2 to 4; context "Outside evidence"; output section |
| E11 prune mode | Task 1 step 10; leg G7 arm (g); Task 4 step 17 (item D-4 open) |
| Decision 1, Option A | objective; Task 2 step 3 |
| Decision 2, base stage/400.5-405 after both fixes | Task 0 steps 4 to 6; gates G11 and G13 |
| Decision 3, new worktree and branch | context "Execution facts"; Task 0 steps 2 and 3 |
| (a) shared files and body bytes | context "Shared files" and "Rule B"; legs T7 and T8; tools/401/body-bytes-proof.cjs |
| (b) mirrors | context "Generated mirrors"; Task 2 step 4; Task 3 step 4 |
| (c) outside evidence | context "Outside evidence"; output section |
| (d) acceptance in a temp home | context "The gate of this branch"; Task 1 step 2; Task 4 step 15 |
</revision_trace>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| plugin file to host parser | After the fix the host reads each frontmatter key of 253 files |
| plugin file to host permission system | The key `allowed-tools` is a pre-approval list; a bare `Bash` entry covers each shell command |
| codemod to tracked files | 3 scripts rewrite lines in files that define commands, skills and agents; 27 of those files hold Part 8 and Part 9 fixes in their body |
| commit to shared pre-commit hook | The hook gates each commit of a surface file |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-401F1-01 | Elevation of privilege | `allowed-tools` becomes host-read in 109 files (Bash in 105, Write in 91) | mitigate (r1: accept) | Task 2 moves the 109 lists to a key that the host does not read, before the comment fix. Rule G1 with data/tool-grants.json; legs G1, G7, R3; the acceptance point coverage-gate. |
| T-401F1-02 | Tampering | codemods over 253 files | mitigate | Each codemod acts on named lines only. `--census-compare` proves equal lines, body_sha256 and noncomment_sha256 through the comment fix. Task 2 step 6 proves the shape of each changed line. Legs T6, G5, G6 prove that a second run changes nothing. |
| T-401F1-03 | Denial of service | a YAML error drops each key of a file | mitigate | Leg T3 parses each of the 255 blocks. |
| T-401F1-04 | Repudiation | a red gate hidden by the change | mitigate | evidence before, mid and after; failing leg names of each red test; the acceptance compare A4 in one temp home; no known-red helper in the runner. |
| T-401F1-05 | Tampering | bypass of the pre-commit hook | mitigate | No `--no-verify`, no `COMMIT_NO_VERIFY=1`. A refused commit stops the plan. |
| T-401F1-06 | Information disclosure | a Brain tool that runs with no prompt (Canon Part 8; owner ruling O8) | mitigate | Rule A1 deletes the 22 entries; legs Q1, Q2, Q4, Q6; `brainFindings` with Q4 (a) and (b) in the release gate. |
| T-401F1-07 | Elevation of privilege | a later plan writes an entry into a live list or renames `pending_tool_grants` back | mitigate | Rule G1 fails on each host-read entry that the fixture does not hold; leg G3 pins the totals; a change needs an owner record in the same commit; the prune mode adds no row. |
| T-401F1-08 | Spoofing | a later host version gives the name `pending_tool_grants` a meaning | accept | Leg G4 pins the documented field list and its date. Check the list again at each host version floor change. |
| T-401F1-09 | Tampering | a codemod or a mirror regeneration changes a body line that the boundary fixes rewrote, so a Part 8 or Part 9 fix is undone | mitigate | Rule B: legs T7 and T8; tools/401/body-bytes-proof.cjs against BASE in Tasks 1, 2, 3 and 4; the 27 shared files named one by one; outside evidence (b) by a script that the builder did not write; gate G11 (the boundary suite) before and after. |
| T-401F1-SC | Tampering | npm installs | mitigate | `npm ci --ignore-scripts` installs the locked set of npm-shrinkwrap.json only. This plan adds no package. package.json and npm-shrinkwrap.json must not change (Task 0 step 3). |
</threat_model>

<verification>
Run each command at the root of the new worktree, in the test environment of the context section.

1. `bash tests/run-all-401.sh` exits 0 with 4 legs PASSED (last line `PASSED=4 FAILED=0 SKIPPED=0 KNOWN=0`).
2. `node scripts/check-frontmatter-split.cjs --check` prints `frontmatter-split: OK (255 files)`.
3. `node scripts/check-tool-grants.cjs --check` exits 0: host-read 118 files 449 entries; pending 109 files 516 entries; 0 Brain findings.
4. `node scripts/check-frontmatter-split.cjs --fix`, `node tools/401/brain-name-codemod.cjs --write` and `node tools/401/tool-grants-codemod.cjs --write` change no file; `git status --short` prints nothing after them.
5. `node scripts/check-frontmatter-split.cjs --census-compare <Q>/evidence/census-mid.json` exits 0.
6. `node tools/401/body-bytes-proof.cjs --base <BASE>` prints `body-bytes: OK (255 files; 0 differ; base <sha>)`.
7. G1 to G13: each gate equals its baseline; G11 and G13 exit 0.
8. Gate commands A3 and A4: no acceptance point that passed before fails after; the point coverage-gate passes with the 2 new gates.
9. The sweep table: no green-red test without a re-pin cause (a) to (e); each red-before test is listed with its failing legs.
10. `git log --format=%s <BASE>..HEAD | grep -c '^fix(401-f1)'` prints 7.
</verification>

<success_criteria>
- 0 of 255 surface files hold `---` between the fences (baseline 253).
- No file gains a host-read tool entry. Host-read: 118 files, 449 entries (455 before; the 6 Brain entries left). Pending: 109 files, 516 entries. No person gets fewer permission prompts.
- Host-read keys: hitl_shape 197 to 210, hitl_stages 29 to 34.
- 0 of 255 surface files have a changed body byte against the base; the 27 files with boundary edits are named.
- A second run of each codemod and of the fixer changes nothing.
- The acceptance point coverage-gate runs the 2 new checks; scripts/release.sh is unchanged.
- No acceptance point that passed before the first edit fails after the last commit.
- 7 commits with the prefix `fix(401-f1)` on the branch work/401-f1; no push; no merge.
</success_criteria>

<output>
Create `.planning/quick/261127-f1a-frontmatter-split-fix/261127-f1a-SUMMARY.md` inside the new worktree. Start it in Task 1 step 1 and finish it in Task 4 step 17.

Required before the first edit (owner ruling OR-47): the SUMMARY holds the 4 points for the task before the first edit of each of Tasks 1 to 4: (1) what a top professional in this field does here that the task does not ask for; (2) the rawest material to start from; (3) the specific methods and tools; (4) what, other than the builder and the reviewer, shows that the result is right.

Outside evidence (the builder does not write it; the MAIN SESSION runs it after the build; the records are in `Q/outside/`):
- (a) the recorded headless host run for the 3 sample commands diagnose, scout and rs-explain, on the base and at the tip, with the frontmatter keys that the host read (how the host is asked is UNVERIFIED; the command and the 3 open points are in the context section);
- (b) the exact-set fixture compared by an independent script written by the main session, with a second parser and the host rule, and with rule B over 255 files; this is the outside evidence for the host view when (a) gives no usable host read;
- (c) a run of both check scripts on a clean export of the branch, from another working directory, by a session that is not the builder;
- (d) the live check AC3a.4 (plan 401-03a);
- (e) the acceptance roll-up in the environment of the main session, at the tip and at BASE.

The SUMMARY names each of the 5 records as OPEN. The executor does not mark one of them as done.

End the report with the fields STATUS, CHANGED, VERIFIED, UNVERIFIED, RISKS, NEXT.
</output>

## Checker edits (binding; they override the text above where they differ)

Source: plan check of 2026-11-28 at boundary HEAD e0269b08d, verdict PASS WITH CHANGES. Proven by an independent scan of 255 files: host-read `allowed-tools` in 118 files, dead in 109 (55 commands, 54 skills); no odd file shape (no CRLF, BOM, tab, quoted or indented key, double key).

- C1 (blocker class). Rule A1 text and leg Q1: "comment lines are skipped" is "a line that matches /^\s*#/ is skipped (column 0 or indented)". Task 1 step 10 adds: "A block-sequence parser skips a line that matches /^\s*#/; such a line is not an entry." Reason: commands/rs-experts.md:31 and commands/rs-thesis.md:32 (mirrors :29, :30) hold an INDENTED comment inside the dead list that names a Brain tool; with column 0 only, Q1 counts 24 and stays red after Task 2.
- C2 (blocker class; "none weakens a test"). Task 4 step 11 cause (d) adds: "This cause also applies to a test that stays green: run `git grep -lE "allowed-tools" -- tests lib scripts`; for each test that reads the key from one of the 109 files, make it read both keys. Required: tests/test-200-local-tier0.cjs (assert that the block is not empty). More candidates: tests/296-rs-experts-degrade.test.cjs, tests/test-363-runner-contract.cjs, tests/test-289-menu-fence.cjs." tests/test-200-local-tier0.cjs joins `files_modified` and the Task 4 files.
- C3 (warning). Task 4 step 17, known limits, adds: "scripts/verify-release section 6, scripts/check-shape-declaration.cjs, scripts/build-render-coverage.cjs and scripts/stamp-firing-block.cjs read the key allowed-tools only; they do not see the 109 pending lists. The slice that turns a class on must run them on that class."
- C4 (warning). Task 4 automated verify, after `test -s "$Q/doctor-after.txt"`, adds: ` && test -n "$(pts PASS "$Q/doctor-before.txt")" && grep -q '^PASS  coverage-gate:' "$Q/doctor-after.txt"`.
- Scope: the executor runs in 3 parts (a commit per task; stop after a complete task with STATUS PARTIAL when the context is long).
- Open fact for the SUMMARY, not changed by this plan: 13 Brain entries sit in the host-read `tools:` key of 5 agent files (brain-query, grading, investor, persona-analyst, research). Rule A1 does not cover the key `tools:`. Whether the host treats an agent's `tools:` list as pre-approval is not known. Record it as an open item for Phase 401 slice 3a and owner ruling O8 (the permission prompt on Brain read tools stays).
