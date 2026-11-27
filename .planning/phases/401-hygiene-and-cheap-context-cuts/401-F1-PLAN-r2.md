---
phase: quick-261127-f1a
quick_id: 261127-f1a
plan: 01
revision: r2 (2026-11-27). Replaces 401-F1-PLAN-staged.md, which stays unchanged as the record of r1.
type: execute
wave: 1
depends_on: ["quick-261127-bnd (boundary fixes) merged into the base"]
canon_parts: [8, 11]
written_for: "OPTION A of 401-F1-PERMISSION-AUDIT.md section 2.4 (the 109 dead tool lists stay inert). The owner has NOT ruled yet. Do not start the executor before the owner answers the question below."
owner_question: "The frontmatter fix will make the tool lists of 55 more commands live. Keep those lists switched off in this cut, so that no permission prompt changes (recommended), or switch them on now, so that those commands stop asking before shell commands and file writes, as 57 commands already do today?"
owner_decision: "OR-14: Phase 401 plan F1 runs first. O8 (LOCKED): the permission prompt on the Brain read tools stays."
base: "The commit on main that holds the merged boundary work (branch fix/261127-boundary, plan .planning/quick/261127-bnd-boundary-fixes/261127-bnd-PLAN.md). The main session gives its full sha as BASE in the executor prompt."
files_modified:
  - scripts/check-frontmatter-split.cjs
  - scripts/check-tool-grants.cjs
  - tools/401/brain-name-codemod.cjs
  - tools/401/tool-grants-codemod.cjs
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
  - .planning/phases/400-job-sentences-with-three-stored-slots-on-every-capability-a-/400-LABEL-REVIEW.md
autonomous: true
requirements: [QUICK-261127-f1a, F1, 401-slice-3a]

must_haves:
  truths:
    - "node scripts/check-frontmatter-split.cjs --check reports 0 of 255 offending files (before: 253 of 255; 383 lines)"
    - "The set of host-read `allowed-tools` entries of each of the 255 files after this plan equals the set before this plan, minus the 6 Brain entries of scout, scheduled-tasks and their 2 mirrors. No file gains a host-read entry. data/tool-grants.json holds the exact set for each file and node scripts/check-tool-grants.cjs --check proves it"
    - "The 109 lists that were dead text keep every entry except the Brain entries, under the key `pending_tool_grants`, which the host does not read (55 commands, 54 mirrors)"
    - "No frontmatter line of a command or a skill names a Brain tool (rule A1 of slice 3a: 22 entries deleted in 10 commands; the mirrors follow from the mirror builder)"
    - "In the comment rewrite step, only column-0 comment lines inside frontmatter change: for each file the non-comment frontmatter lines, the body and the line count are byte-identical before and after that step"
    - "A second run of each codemod and of the fixer changes no file; a test proves it"
    - "scripts/doctor.cjs runs both check scripts in its coverage-gate point, which scripts/release.sh already runs before the tag. scripts/release.sh is not edited"
    - "Each gate and each swept test has a recorded result before and after; a red-before item is reported as red before; a red-before test is checked by the names of its failing legs"
  artifacts:
    - path: "scripts/check-frontmatter-split.cjs"
      provides: "Rule F1 as one module: --check, --fix, --census, --census-compare"
      exports: ["listSurfaceFiles", "frontmatterBounds", "findOffenders", "rewriteLine", "rewriteText", "hostFrontmatter", "census"]
    - path: "scripts/check-tool-grants.cjs"
      provides: "The exact-set rule and the Brain rule as one module: --check, --print, --write-fixture"
      exports: ["readGrants", "compareToFixture", "brainFindings", "HOST_FIELDS", "PENDING_KEY"]
    - path: "data/tool-grants.json"
      provides: "Generated fixture: for each surface file the exact host-read set and the exact pending set"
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
---

<objective>
Close finding F1 of 400.1-RESEARCH.md and Codex Blockers 1 and 2 and Majors 1 to 4 of 401-CODEX-REVIEW.md, in one plan.

OWNER ITEM (open). This plan is written for Option A. Question for the owner, one: "The frontmatter fix will make the tool lists of 55 more commands live. Keep those lists switched off in this cut, so that no permission prompt changes (recommended), or switch them on now, so that those commands stop asking before shell commands and file writes, as 57 commands already do today?" If the owner selects "switch them on", stop: this plan does not apply and a new revision is necessary.

The defect. The host ends the frontmatter of a file at the first triple dash after line 1. A comment line such as `# --- Phase 122 workflow-layer frontmatter ---` ends the frontmatter early. Each key below that line becomes body text. 253 of 255 surface files have such a line.

The side effect that r1 did not control. The key `allowed-tools` is below that line in 109 files (55 commands, 54 skill mirrors). The host reads that key as a pre-approval list: a listed tool runs with no permission prompt in the turn that invokes the command. A bare `Bash` entry covers every shell command (401-F1-PERMISSION-AUDIT.md section 2). So the comment fix alone turns on Bash in 105 files and Write in 91 files.

What this plan does:
1. It writes the exact set of host-read tool entries of each file into a fixture before a surface file changes.
2. It deletes the 22 Brain entries of 10 commands (slice 3a rule A1; owner ruling O8).
3. It gives the 109 dead lists the key `pending_tool_grants`. The host has no field with that name, so the lists stay without effect.
4. Only then it rewrites the comment lines to the form `# == text ==`.
5. It adds 2 check scripts to the release gate that already exists, so a release cannot hold step 4 without steps 2 and 3.

Result for a person: no permission prompt changes, except that scout and scheduled-tasks ask before a call to a user-level server named `mindrian-brain` (3 entries left the 2 live lists).

Not in this plan: turning on a class of pending entries (a later slice per class, with an owner record); the rewrite of Brain tool names in body text (slice 3); dist/ (stale at 2.0.0-beta.52; red before); the 18 copies under r-and-d/breakthrough-engines; tests/fixtures; an edit of scripts/release.sh, hooks/hooks.json or a Part 8 matcher.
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

This plan is self-contained. The folder .planning/ is ignored by git, so a fresh worktree does not hold the design files. The executor does not need them.

## Base and order (main session decision 2026-11-27)

- The boundary fixes (quick 261127-bnd) are built first and merged. This plan runs after them, on top of them. Reason: a codemod can run again on a changed tree; hand edits must be rebased.
- BASE is the commit on main that holds the boundary merge. The main session passes the sha.
- Files that both plans touch (14): commands/rs-explain.md, commands/compare-ventures.md, commands/find-connections.md, commands/find-analogies.md, commands/whitespace.md, commands/file-meeting.md, commands/update.md, and the 7 mirrors skills/<same name>/SKILL.md.
- The boundary plan edits body text only in those 14 files ("do not edit frontmatter", 261127-bnd-PLAN.md). This plan edits frontmatter only. So the counts below hold on the new base. Task 0 proves it; a different count stops the plan.
- No other file is in both plans. The boundary plan does not touch scripts/doctor.cjs, scripts/build-new-surface.cjs, data/harness-manifest.json or a file under tools/.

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
- Rule A1 and pattern PB (Brain rule, slice 3a of 401-DESIGN.md): no frontmatter line of a command or a skill, and no entry of `allowed-tools` or `pending_tool_grants` in a command, a skill or an agent, matches PB1 (`new RegExp(BRAIN_SHAPED_TOOL_MATCHER)` of lib/core/brain-response-sanitize.cjs, read at run time), PB2 (`/mcp__[A-Za-z0-9_-]*(?:brain|[Tt]heo)/`) or, for an entry, PB3 (the entry is `*`, or it starts with `mcp__` and holds `*`).

## Baseline (PROVEN on work/405-desktop at 1affaf0ab, main at 88c8306e7 and work/401-f1-frontmatter at acb4de477; the 3 trees give the same result)

| Measure | Value |
|---|---|
| Files | 255 (commands 113, skills 125, agents 17) |
| Offending files and lines | 253 files, 383 lines |
| Sources and mirrors (comment rewrite) | sources 142 files, 208 lines; mirrors 111 files, 175 lines |
| Files with the key `allowed-tools` | 227 |
| Host-read today | 118 files (commands 57, skills 59, agents 2), 455 entries |
| Dead text today | 109 files (commands 55, skills 54), 554 entries; all 105 Bash entries are bare |
| Brain entries in `allowed-tools` of commands | 22 entries in 10 commands (3 in scout and scheduled-tasks, host-read; 19 in act, compare-ventures, find-analogies, find-connections, intel-pipeline, rs-explain, rs-fetch, suggest-next, dead) |
| Target, host-read | 118 files, 449 entries (455 minus 6: 3 in the 2 commands, 3 in their 2 mirrors) |
| Target, pending | 109 files, 516 entries (554 minus 38: 19 in 8 commands, 19 in 8 mirrors) |
| Keys, host view today | hitl_shape 197, hitl_stages 29, allowed-tools 118 |
| Keys, host view after | hitl_shape 210, hitl_stages 34, allowed-tools 118, pending_tool_grants 109 |
| Violations of the shape gate with the word "restrictive" | 0 (so the renamed key does not move gate G3) |

The 55 commands with a dead list: act, analyze-needs, analyze-systems, analyze-timing, beautiful-question, bono, build-knowledge, build-thesis, causal, challenge-assumptions, compare-ventures, deck, deep-grade, diagnose, diagnostics, diffusion, discover, dominant-designs, explore-domains, explore-futures, explore-trends, find-analogies, find-bottlenecks, find-connections, futures, grade, hat-briefing, intel-pipeline, leadership, lean-canvas, macro-trends, map-unknowns, mos-reason, mullins, persona, pipeline, research, root-cause, rs-experts, rs-explain, rs-fetch, rs-thesis, scenario-plan, scientific-roadmap, score-innovation, show, structure-argument, suggest-next, systems-thinking, think-hats, trending-to-absurd, user-needs, validate, value-proposition, whitespace. The command trending-to-absurd has no generated mirror.

## Gates (result of the r1 planner at acb4de477; Task 1 records them again on BASE)

| Id | Command | Exit | Note |
|---|---|---|---|
| G1 | node scripts/build-skill-mirrors.cjs --check | 0 | |
| G2 | node scripts/build-connector-registry.cjs --check | 0 | exit 1 with no dependencies: ENV GAP |
| G3 | node scripts/check-shape-declaration.cjs --check | 0 | advisory, 55 violations |
| G4 | node scripts/build-orchestration-projection.cjs --check | 0 | |
| G5 | node scripts/build-harness-manifest.cjs --check | 1 | RED before: decide_engine digest drift |
| G6 | node scripts/check-render-coverage.cjs | 0 | 17 covered; 195 wired, 2 excluded, 0 unwired |
| G7 | node scripts/build-command-registry.cjs --check | 0 | pre-commit gate |
| G8 | node lib/core/command-registration-check.cjs | 0 | pre-commit gate |
| G9 | node scripts/check-reward-before-investment.cjs | 0 | pre-commit gate |
| G10 | node scripts/check-skill-spec.cjs --check | record | new in r2: the mirrors get a new key |
| G11 | bash tests/run-all-261127-bnd.sh | 0 | the boundary suite of the base |
| G12 | node tests/test-341-payload-ceiling.cjs | record | new in r2: data/tool-grants.json ships |

## Pre-commit hook facts (source: scripts/hooks/pre-commit)

- A staged commands, skills or agents file starts G2. G2 needs dependencies.
- A staged commands or skills file starts G1. Sources and mirrors must be in one commit.
- A staged agents/larry-extended.md, skills/larry-personality/SKILL.md or data/harness-manifest.json starts G5.
- A staged command starts G7, G8 and the staged form of G9.

## Release gate facts (PROVEN 2026-11-27)

- scripts/doctor.cjs has the acceptance point `coverage-gate` (severity blocker, applies to pre-tag and full). It runs each script of its `gates` array with `--check` and fails when one exits non-zero.
- scripts/release.sh:887 runs `node scripts/doctor.cjs --acceptance --pre-tag` before the tag. scripts/release.sh:1860 runs the full form.
- package.json `files` holds `scripts` and `data`. It does not hold `tools`, `tests` or `dist`. So the 2 check scripts and the fixture ship; the codemods and the tests do not.
</context>

<tasks>

<task type="auto">
  <name>Task 0: Preflight on the base (read only; stop on a difference)</name>
  <files>none</files>
  <action>
Change no file in this task. If a check fails, stop and report STATUS: BLOCKED with the expected value and the found value.

1. Owner. The executor prompt must hold the owner answer "keep them switched off" (Option A). If it does not, stop and return `NEEDS_HUMAN:` with the owner question of the objective.
2. Worktree. The main session made a fresh worktree from BASE with a new branch (not `main`). `git rev-parse --show-toplevel` must print the session working directory. `git status --short` must print nothing. `git rev-parse HEAD` must print BASE.
3. Ancestry. `git merge-base --is-ancestor <BASE> main` must exit 0, or the main session states that BASE is the tip of the merged boundary branch.
4. Boundary work is in the base. These files must exist: tests/run-all-261127-bnd.sh, tests/test-261127-bnd-command-text.cjs, tests/test-261127-bnd-rs-explain-local.cjs.
5. Required files exist: scripts/build-skill-mirrors.cjs, scripts/build-new-surface.cjs, scripts/build-harness-manifest.cjs, scripts/doctor.cjs, scripts/check-skill-spec.cjs, lib/core/brain-response-sanitize.cjs, data/harness-manifest.json, tests/test-348-doctrine-present.cjs, tests/test-3696-skill-budget.cjs, tests/test-3696-voice-first-budget.cjs, tests/test-400-review-lists.cjs, tests/run-all-363.sh. These must NOT exist: scripts/check-frontmatter-split.cjs, scripts/check-tool-grants.cjs, data/tool-grants.json, tests/run-all-401.sh, tools/401/.
6. Dependencies. `node -e "require('gray-matter');require('zod')"`. If it fails, `export NODE_PATH=/home/jsagi/dev/MindrianOS-Plugin/node_modules` and run it again. If it fails again, stop (ENV GAP). Do not run npm install. Keep NODE_PATH for each later command, also for `git commit`.
7. Counts. Each command must print the value shown.
   - `ls commands/*.md | wc -l` prints 113. `ls skills/*/SKILL.md | wc -l` prints 125. `ls agents/*.md | wc -l` prints 17.
   - `awk 'FNR==1{inb=($0=="---");next} inb&&$0=="---"{inb=0;next} inb&&index($0,"---"){n++; if(!(FILENAME in s)){s[FILENAME];f++}} END{print f" files "n" lines"}' commands/*.md skills/*/SKILL.md agents/*.md` prints `253 files 383 lines`.
   - `awk 'FNR==1{inb=($0=="---");next} inb&&$0=="---"{inb=0;next} inb&&/^allowed-tools:/{f++} END{print f}' commands/*.md skills/*/SKILL.md agents/*.md` prints 227.
   - `awk 'FNR==1{inb=($0=="---");next} inb&&$0=="---"{inb=0;next} inb&&/^[ ]*- mcp__mindrian-brain__/{n++; s[FILENAME]} END{c=0; for(k in s)c++; print n" entries in "c" files"}' commands/*.md` prints `22 entries in 10 files`.
   - `grep -c "check-tool-grants\|check-frontmatter-split" scripts/doctor.cjs` prints 0.
   - `grep -c -- "--acceptance --pre-tag" scripts/release.sh` prints 1 or more.
8. The 14 shared files. For each of the 7 commands of the section "Base and order", `git diff <BASE>~1 <BASE> -- <file>` (or the diff of the boundary merge that the main session names) must show no changed line above the closing fence. If one frontmatter line changed, stop.
9. Write nothing. Report the values in the SUMMARY later.
  </action>
  <verify>
    <automated>test -z "$(git status --short)" && test -f tests/run-all-261127-bnd.sh && ! test -e scripts/check-tool-grants.cjs && ! test -e data/tool-grants.json</automated>
  </verify>
  <done>Each count equals the plan. The tree is clean and equals BASE. No file changed.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 1: Record the baseline; add the 2 rule modules, the 2 codemods, the fixture and the tests (tests red on named legs)</name>
  <files>scripts/check-frontmatter-split.cjs, scripts/check-tool-grants.cjs, tools/401/brain-name-codemod.cjs, tools/401/tool-grants-codemod.cjs, data/tool-grants.json, tests/test-401-frontmatter-split.cjs, tests/test-401-tool-grants.cjs, tests/test-401-no-brain-preapproval.cjs, tests/test-401-release-order.cjs, tests/run-all-401.sh</files>
  <read_first>scripts/build-skill-mirrors.cjs (frontmatterBounds, readToolSequence, SKIP_LIST, module.exports), scripts/check-shape-declaration.cjs (CLI shape: usage and exit 2), scripts/build-new-surface.cjs (renderSurface, renderExcludedExpertSkill, CONNECTOR_KEYS), tests/test-new-surface-generator.cjs (validSpec near line 73), tests/run-all-363.sh (run, run_known), scripts/doctor.cjs (the gates array of the point coverage-gate), lib/core/brain-response-sanitize.cjs (BRAIN_SHAPED_TOOL_MATCHER)</read_first>
  <behavior>
    Each test prints one line for each leg: `ok: <leg id> <text>` or `FAIL: <leg id> <text>`, then `<test name>: <p> passed, <f> failed`. It exits 1 when a leg fails. A leg never skips.

    tests/test-401-frontmatter-split.cjs
    - T1: findOffenders returns no entry for each file of listSurfaceFiles. The failure text holds the count for each class and the first 10 path:line pairs.
    - T2: for each file, hostFrontmatter equals the text between the fences.
    - T3: gray-matter parses each file; data.description is a string; the number of YAML top-level keys equals the number of column-0 key lines between the fences. When gray-matter does not load, the leg FAILS with "ENV GAP: gray-matter not resolvable".
    - T4: renderSurface and renderExcludedExpertSkill of scripts/build-new-surface.cjs give text with 0 offenders.
    - T5: rewriteLine unit cases: "# --- Phase 122 workflow-layer frontmatter ---" becomes "# == Phase 122 workflow-layer frontmatter =="; the 2 lines of a two-line comment block; a run of 5 hyphens becomes "=="; a body line "---" and a body line "# --- x ---" below the closing fence do not change; the line "description: a --- b" does not change and is reported unfixable; one real file text with "# --- x ---" put after line 1 gives 1 offender.
    - T6 (idempotence, in memory): for each of the 255 file texts t, rewriteText(rewriteText(t).text).changed is false and its text equals rewriteText(t).text.

    tests/test-401-tool-grants.cjs
    - G1: rule G1 for each of the 255 files (exact set; the failure text names each file with the extra and the missing entries).
    - G2: rule G2 for each of the 255 files.
    - G3 (fixture only): the fixture totals equal the constants in the test: host-read 118 files and 449 entries; pending 109 files and 516 entries; host-read files with a bare `Bash` entry 100; host-read files with `Write` 47; no fixture entry matches pattern PB; no pending file is under agents/. A comment above the constants says: a change of a constant needs an owner record in the same commit.
    - G4: no file holds both keys; PENDING_KEY is not in HOST_FIELDS; HOST_FIELDS equals the 20 names of the context section.
    - G5 (idempotence on disk): for each command file on disk, the function of tools/401/brain-name-codemod.cjs and the function of tools/401/tool-grants-codemod.cjs return `changed: false`.
    - G6 (idempotence in memory): for each command text t and each of the 2 functions f, f(f(t).text).text equals f(t).text.
    - G7 (mutation arms, in a temp folder given to `--root`): (a) a file with a host-read `allowed-tools: Bash` that the fixture does not hold: `--check` exits 1 and names the file; (b) a fixture entry that the file does not hold: exit 1; (c) a file whose comment lines are in the new form and whose `allowed-tools` list is in the fixture as pending only: exit 1 (this is F1 without the rename); (d) a file that equals the fixture: exit 0; (e) no fixture file: exit 1 with the text "fixture missing".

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
1. Evidence folder: .planning/quick/261127-f1a-frontmatter-split-fix/evidence/ with the folders before/, mid/ and after/. Git ignores it. Do not commit it.
2. Gate baseline. Run G1 to G12. Save each output to evidence/before/G<id>.txt with a last line `EXIT=<code>`. Compare each exit code with the context table. Record each difference; do not correct it.
3. Candidate list. Run `git ls-files 'tests/test-*.cjs' 'tests/*.test.cjs' 'scripts/*.test.cjs' 'lib/**/*.test.cjs' 'tests/test-*.sh' | sort -u | xargs grep -lE "commands|skills|agents|SKILL\.md|frontmatter|harness-manifest|build-new-surface|build-skill-mirrors|allowed-tools|doctor"` and save the result to evidence/candidates.txt.
4. Sweep before. For each path of candidates.txt, in order, run `timeout 120 node <path>` (for a .sh path: `timeout 120 bash <path>`) with stdin from /dev/null and with HOME and MINDRIAN_ROOMS_HOME set to 2 new temp folders. Save the output of each test to evidence/before/tests/<flat name>.txt. Append one line `<exit code><TAB><path>` to evidence/tests-before.tsv. Run the loop in the background and wait until it ends. Do not create a file of this plan before the loop ends.
5. Named red-before tests. Read the saved output of each and record the names of the failing legs or checks in evidence/red-before.txt: tests/test-3696-voice-first-budget.cjs (r1 planner: leg V7), tests/test-201-harness-manifest.cjs (r1 planner: manifest stale), tests/test-234-dist-bundle.cjs (r1 planner: 4 checks). A red test with other leg names than these is recorded as a difference.
6. Tree check. `git status --short`. If a tracked file changed, save the text, run `git restore .` and name the paths in the SUMMARY.
7. Create scripts/check-frontmatter-split.cjs. Use node:fs, node:path and node:crypto only; CommonJS; 'use strict'; a process.argv switch; a require.main guard; an optional `--root <dir>`. Exports: listSurfaceFiles(root) returns a sorted list of { rel, cls }. frontmatterBounds(text) returns { lines, fmEnd } or null. findOffenders(text) returns { line, text, fixable } for each line between the fences that holds `---`; fixable is true when the line starts with `#` at column 0. rewriteLine(line) replaces each run of 3 or more hyphens with `==` when the line starts with `#` at column 0. rewriteText(text) applies rewriteLine to the lines between the fences only and returns { text, changed, unfixable }. hostFrontmatter(text) returns the text from the end of line 1 to the first later `---`, or null. census(text) returns { lines, body_sha256, noncomment_sha256, repo, host } with the counts of hitl_shape, hitl_stages, allowed-tools and pending_tool_grants (a key counts when a line starts with the key and a colon at column 0).
8. CLI of that script. No flag or an unknown flag: usage, exit 2. `--check`: one line `path:line: text` for each offender, then `frontmatter-split: <N> of <M> files offend (commands a of b, skills c of d, agents e of f; <L> lines)` and exit 1; with 0 offenders `frontmatter-split: OK (<M> files)` and exit 0. `--fix`: rewrite source files only (commands/*.md, agents/*.md, and skills/<name>/SKILL.md when commands/<name>.md does not exist or <name> is in SKIP_LIST of scripts/build-skill-mirrors.cjs); write a file only when its text changed; print `fixed: <files> files, <lines> lines` and one line `UNFIXABLE path:line: text` for each unfixable line; exit 1 when an unfixable line exists. `--census`: one JSON object { files, totals }. `--census-compare <file>`: exit 1 with one line for each violation when a file is missing or new, when lines, body_sha256 or noncomment_sha256 differ, when a repo count differs, when a host count is lower than before, or when a host count differs from the repo count of the same file.
9. Create scripts/check-tool-grants.cjs. Same style. Constants: PENDING_KEY = 'pending_tool_grants'; HOST_FIELDS (the 20 names). Exports: readGrants(text) returns { host: [entries], pending: [entries], bothKeys: bool } by rule G. compareToFixture(root, fixture) returns a list of { rel, kind, extra, missing }. brainFindings(root) returns a list of { rel, line, text, pattern } by rule A1 and pattern PB over commands, skills and agents and the files of leg Q4 (a). CLI: `--check` prints one line for each difference and each Brain finding, then `tool-grants: <n> differences, <b> Brain findings` and exits 1, or `tool-grants: OK (<files> files; host-read <a> files <x> entries; pending <c> files <y> entries)` and exits 0; a missing fixture prints "fixture missing" and exits 1. `--print`: the current state as JSON. `--write-fixture --target-from-split-state`: compute the TARGET of this plan from the tree on disk and write data/tool-grants.json: host set = the host-read set of today minus the entries that match PB; pending set = the entries of an `allowed-tools` key that is below the first inner triple-dash line (dead text of today), plus the entries of an existing `pending_tool_grants` key, minus the entries that match PB. This mode refuses to run (exit 2, no write) when findOffenders gives 0 offenders for the surface, because the split state is the only source of the dead lists. Fixture form: { schema: 1, generated_from: <HEAD sha>, pending_key, sets: { <id>: [sorted entries] }, host: { <rel>: <id> }, pending: { <rel>: <id> } }, keys sorted, 2-space JSON, a final newline.
10. Create tools/401/brain-name-codemod.cjs (dev only). Rule A1 only: in commands/*.md, between the fences, delete each entry of `allowed-tools` or `pending_tool_grants` that matches PB (3 value forms). Add nothing. Modes: `--check` (exit 1 and a list when an entry matches) and `--write`. It exports its pure function (text) => { text, changed, deleted }.
11. Create tools/401/tool-grants-codemod.cjs (dev only). In each command file that data/tool-grants.json names under `pending`: when the file has a top-level line `allowed-tools:` between the fences and no `pending_tool_grants` line, replace the key name in that one line with `pending_tool_grants`. Change no other byte. A file that the fixture does not name under `pending` is never changed. A file that already has the new key is not changed. Modes `--check` and `--write`; pure function exported. It does not write a mirror.
12. Create the 4 tests of the behavior block. Each requires the rule modules; it does not copy a rule.
13. Create tests/run-all-401.sh with the helpers `run` and `run_known` of tests/run-all-363.sh. Legs: the 4 tests. The leg of tests/test-401-no-brain-preapproval.cjs uses `run_known` with the signature `Q3 dist` (dist/ is stale at 2.0.0-beta.52 and is not part of this plan; the dist commit of Phase 401 slice 2 heals the leg).
14. Write the fixture: `node scripts/check-tool-grants.cjs --write-fixture --target-from-split-state`. Then `node tests/test-401-tool-grants.cjs` leg G3 must pass (118, 449, 109, 516, 100, 47). If a constant differs, stop and report; do not change the constant.
15. Red state by leg name. Each command below prints the leg states; the output must equal the line shown, byte for byte. A different line stops the plan.
    - `node tests/test-401-frontmatter-split.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' '` prints `FAIL: T1 FAIL: T2 ok: T3 FAIL: T4 ok: T5 ok: T6 `.
    - The same form for tests/test-401-tool-grants.cjs prints `FAIL: G1 FAIL: G2 ok: G3 ok: G4 FAIL: G5 ok: G6 ok: G7 `.
    - The same form for tests/test-401-no-brain-preapproval.cjs prints `FAIL: Q1 FAIL: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 `.
    - The same form for tests/test-401-release-order.cjs prints `FAIL: R1 ok: R2 FAIL: R3 ok: R4 `. R3 is red here because offenders exist and 4 files differ from the fixture (leg G1); it goes green in Task 2 and stays green.
    - G1 must name exactly 4 files (commands/scout.md, commands/scheduled-tasks.md and their 2 mirrors). G2 must name exactly 109 files. Q1 and Q2 must count 22 entries in 10 commands.
    - `node scripts/check-frontmatter-split.cjs --check` must print `253 of 255 files offend (commands 112 of 113, skills 124 of 125, agents 17 of 17; 383 lines)`.
16. Census. `node scripts/check-frontmatter-split.cjs --census` to evidence/census-before.json. Totals: repo hitl_shape 210, hitl_stages 34, allowed-tools 227, pending_tool_grants 0; host 197, 29, 118, 0.
17. Commit the 10 new files only. Message: `fix(401-f1): add the frontmatter split rule, the tool grant rule, the grant fixture and their tests (red: T1 T2 T4, G1 G2 G5, Q1 Q2 Q3, R1 R3)`. End each commit message of this plan with the attribution lines that the session reminder gives. Write no em dash and no en dash in a file or a message.
  </action>
  <verify>
    <automated>test "$(node tests/test-401-frontmatter-split.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: T1 FAIL: T2 ok: T3 FAIL: T4 ok: T5 ok: T6 " && test "$(node tests/test-401-tool-grants.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: G1 FAIL: G2 ok: G3 ok: G4 FAIL: G5 ok: G6 ok: G7 " && test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: Q1 FAIL: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 " && test "$(node tests/test-401-release-order.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "FAIL: R1 ok: R2 FAIL: R3 ok: R4 " && test -s data/tool-grants.json && test -s .planning/quick/261127-f1a-frontmatter-split-fix/evidence/tests-before.tsv</automated>
  </verify>
  <done>The baseline of G1 to G12 and of the test sweep is on disk before a surface file changes. The 4 tests are red on the named legs only. The fixture holds the target sets. One commit holds the 10 new files.</done>
</task>

<task type="auto">
  <name>Task 2: Set the grant state (rule A1, then the pending key), while the lists are still dead text</name>
  <files>commands/*.md (57 files), skills/*/SKILL.md (56 mirrors)</files>
  <read_first>scripts/build-skill-mirrors.cjs (step 2, allowed-tools sequence to string; usage block)</read_first>
  <action>
This task runs BEFORE the comment rewrite. Reason: in each commit of this branch the host-read set of each file equals the fixture. No commit holds live lists that the fixture does not hold.

1. Rule A1. `node tools/401/brain-name-codemod.cjs --write`. It must report 22 deleted entries in 10 commands. Run it again: 0 deleted entries. `git diff --numstat -- commands` must show 10 files, 0 added lines and 22 deleted lines.
2. Pending key. `node tools/401/tool-grants-codemod.cjs --write`. It must report 55 changed files. Run it again: 0 changed files. `git diff --numstat -- commands` must now show 57 files, 55 added lines and 77 deleted lines.
3. Mirrors. `node scripts/build-skill-mirrors.cjs`, then `node scripts/build-skill-mirrors.cjs --check` (exit 0). `git status --short skills | wc -l` must print 56. Do not edit a mirror by hand. If the builder does not copy the key `pending_tool_grants` into a mirror, stop and report; do not change the builder in this plan.
4. Proof. The leg line of tests/test-401-release-order.cjs is `FAIL: R1 ok: R2 ok: R3 ok: R4 `. `node scripts/check-tool-grants.cjs --check` exits 0 and prints `host-read 118 files 449 entries; pending 109 files 516 entries`. The leg line of tests/test-401-tool-grants.cjs is `ok: G1 ok: G2 ok: G3 ok: G4 ok: G5 ok: G6 ok: G7 `. The leg line of tests/test-401-no-brain-preapproval.cjs is `ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 `. The frontmatter test is unchanged: `FAIL: T1 FAIL: T2 ok: T3 FAIL: T4 ok: T5 ok: T6 `.
5. Body and other lines. For each of the 57 commands, `git diff -U0` must show changed lines only between the fences, and each changed line is an `allowed-tools:` key line or a deleted `  - mcp__mindrian-brain__` line.
6. Gates in the middle. Run G1 to G12 again to evidence/mid/. Expected: each exit code equals the code of evidence/before/. G3 still reports the count of the baseline. G6 still reports the numbers of the baseline. If G6 fails because data/render-coverage-registry.json is stale, stop and report the rows; do not regenerate it in this plan.
7. Census in the middle. `node scripts/check-frontmatter-split.cjs --census` to evidence/census-mid.json. Totals: repo allowed-tools 118, pending_tool_grants 109; host allowed-tools 118, pending_tool_grants 0.
8. One commit: the 57 commands and the 56 mirrors, by explicit `git add commands skills`. `git diff --cached --name-only | wc -l` must print 113. Message: `fix(401-f1): delete the 22 Brain entries of 10 commands (owner ruling O8) and keep the 109 dead tool lists inert under pending_tool_grants; regenerate 56 mirrors`. If the pre-commit hook refuses the commit, save its output, do not use `--no-verify` or `COMMIT_NO_VERIFY=1`, stop and report STATUS: BLOCKED.
  </action>
  <verify>
    <automated>node scripts/check-tool-grants.cjs --check && node tests/test-401-tool-grants.cjs && node tools/401/brain-name-codemod.cjs --check && node tools/401/tool-grants-codemod.cjs --check && node scripts/build-skill-mirrors.cjs --check && test "$(node tests/test-401-no-brain-preapproval.cjs 2>&1 | grep -oE '^(ok|FAIL): [A-Z][0-9]+' | tr '\n' ' ')" = "ok: Q1 ok: Q2 FAIL: Q3 ok: Q4 ok: Q5 ok: Q6 "</automated>
  </verify>
  <done>The host-read set of each file equals the fixture. 22 Brain entries are gone. 109 lists have the pending key. A second run of each codemod changes nothing. One commit holds 113 files.</done>
</task>

<task type="auto">
  <name>Task 3: Apply the comment fix (generator, sources, mirrors, manifest)</name>
  <files>scripts/build-new-surface.cjs, commands/*.md, agents/*.md, skills/*/SKILL.md, data/harness-manifest.json</files>
  <read_first>scripts/build-new-surface.cjs (lines 200 to 260), scripts/build-harness-manifest.cjs (LARRY_SURFACE_BINDINGS)</read_first>
  <action>
1. Guard. `node scripts/check-tool-grants.cjs --check` must exit 0 before this task starts. If it does not, stop.
2. Generator. In scripts/build-new-surface.cjs, in the 2 lines.push calls that write a comment line (line 208 in renderSurface, line 253 in renderExcludedExpertSkill), change the start `# --- ` to `# == ` and the end ` ---` to ` ==`. Change no other line. Known limit: a caller description that holds `---` still gives a split file; name the limit in the SUMMARY. Leg T4 passes. Commit this file only: `fix(401-f1): the new-surface generator writes no triple dash inside frontmatter`.
3. Sources. `node scripts/check-frontmatter-split.cjs --fix` must print `fixed: 142 files, 208 lines` and exit 0. Run it again: `fixed: 0 files, 0 lines`. If it prints an UNFIXABLE line, stop and report; do not edit by hand.
4. Mirrors. `node scripts/build-skill-mirrors.cjs`, then `--check` (exit 0). `git status --short skills | wc -l` must print 124. If a mirror offends after this step, stop and report.
5. Proof of the change. `node scripts/check-frontmatter-split.cjs --check` prints `frontmatter-split: OK (255 files)`. `git diff --numstat -- commands skills agents` shows 253 files, the same added count and deleted count in each row, and the totals 383 and 383.
6. Census. `node scripts/check-frontmatter-split.cjs --census-compare .planning/quick/261127-f1a-frontmatter-split-fix/evidence/census-mid.json` exits 0; save the output. Totals after: host hitl_shape 210, hitl_stages 34, allowed-tools 118, pending_tool_grants 109, each equal to the repo count.
7. Grant state after the fix. `node scripts/check-tool-grants.cjs --check` exits 0 with the same line as in Task 2 step 4. This is the proof that the comment fix made no list live.
8. Manifest. `node scripts/build-harness-manifest.cjs`, then `--check` (exit 0). Read `git diff data/harness-manifest.json` and record the changed entries. Expected: cli_agent, personality_skill and decide_engine. The decide_engine change is the drift that was red before this plan; say so in the commit message and in the SUMMARY.
9. `node tests/test-401-frontmatter-split.cjs` prints 6 legs passed.
10. Commit A. `git add commands agents skills`, then `git restore --staged agents/larry-extended.md skills/larry-personality/SKILL.md`. `git diff --cached --name-only | wc -l` must print 251. Message: `fix(401-f1): rewrite the triple-dash comment lines in commands, agents and skills; regenerate 111 skill mirrors`.
11. Commit B. Stage agents/larry-extended.md, skills/larry-personality/SKILL.md and data/harness-manifest.json only. Message: `fix(401-f1): rewrite the comment lines of the two Larry surfaces and regenerate the harness manifest`, with one body line on the decide_engine drift.
12. Do not use `git add -A`. A refused commit stops the plan (no hook bypass).
  </action>
  <verify>
    <automated>node scripts/check-frontmatter-split.cjs --check && node tests/test-401-frontmatter-split.cjs && node scripts/check-tool-grants.cjs --check && node tests/test-401-tool-grants.cjs && node scripts/build-skill-mirrors.cjs --check && node scripts/build-harness-manifest.cjs --check && node scripts/check-frontmatter-split.cjs --census-compare .planning/quick/261127-f1a-frontmatter-split-fix/evidence/census-mid.json</automated>
  </verify>
  <done>0 of 255 files offend. The numstat totals are 383 and 383 in 253 files. The census compare exits 0. The grant check prints the same line as before the comment fix. Three commits exist: generator, 251 surface files, 2 Larry surfaces with the manifest.</done>
</task>

<task type="auto">
  <name>Task 4: Register the gate, sweep after, re-pin with reasons, write the SUMMARY</name>
  <files>scripts/doctor.cjs, tests/test-348-doctrine-present.cjs, tests/test-3696-skill-budget.cjs, tests/test-3696-voice-first-budget.cjs, .planning/phases/400-job-sentences-with-three-stored-slots-on-every-capability-a-/400-LABEL-REVIEW.md</files>
  <read_first>scripts/doctor.cjs (the point coverage-gate, lines 1237 to 1340), tests/test-doctor-acceptance-self-coverage.cjs, tests/test-348-doctrine-present.cjs (lines 37 to 80), tests/test-3696-skill-budget.cjs (leg S3), tests/test-3696-voice-first-budget.cjs (leg V7), tests/test-400-review-lists.cjs (lines 159 to 170), 400-LABEL-REVIEW.md (lines 77 to 84), tests/fixtures/3696-immutable-sources.json</read_first>
  <action>
1. Gate registration. In scripts/doctor.cjs, in the `gates` array of the point `coverage-gate`, add 2 entries after the entry `skill-mirrors`: `{ id: 'frontmatter-split', script: 'check-frontmatter-split.cjs' }` and `{ id: 'tool-grants', script: 'check-tool-grants.cjs' }`. Add a comment above them: Phase 401 plan F1 (quick 261127-f1a); a surface file with a triple dash inside its frontmatter, a host-read tool entry that data/tool-grants.json does not hold, or a Brain tool in a tool list fails the release train (owner ruling O8; Codex Blockers 1 and 2). Add the 2 names to the `label` text of the point. Change no other line of the file. Do not edit scripts/release.sh.
2. `node tests/test-401-release-order.cjs` prints `ok: R1 ok: R2 ok: R3 ok: R4 `. `bash tests/run-all-401.sh` exits 0 with 3 legs PASSED and 1 leg KNOWN (Q3 dist).
3. Acceptance point. Run `node scripts/doctor.cjs --acceptance --pre-tag` and save the output to evidence/after/doctor-pre-tag.txt. In the result of the point `coverage-gate`, the gates `frontmatter-split` and `tool-grants` must be ok. Other points of the roll-up may be red before this plan; compare with a run on BASE (`git stash` is forbidden; use the saved output of Task 1 step 2 if G-runs cover it, else report the point as not compared).
4. Commit scripts/doctor.cjs only: `fix(401-f1): run the frontmatter split check and the tool grant check in the coverage-gate acceptance point`.
5. Sweep after. Run the loop of Task 1 step 4 again with the same candidates.txt. Write evidence/tests-after.tsv and evidence/after/tests/. Then `git status --short`; if a tracked file changed, save the text, run `git restore .` and name the paths.
6. Classify each test by the 2 exit codes: green-green, red-red, red-green, green-red. Run each green-red test one more time alone. For each red-red test, compare the names of its failing legs or checks in the 2 saved outputs. A red-red test with a different set of failing legs is handled as green-red.
7. Re-pin tests/test-348-doctrine-present.cjs: in EXPECTED_FRONTMATTER change line 52 to `# == Phase 172-06 CIRS R1 exclude (Canon Part 11) ==`. Add a comment: Phase 401 plan F1 (quick 261127-f1a) rewrote this comment line because the host ends frontmatter at the first triple dash; no key changed.
8. Re-pin tests/test-3696-skill-budget.cjs leg S3: require scripts/check-frontmatter-split.cjs and compare the live frontmatter with frontmatterOf of rewriteText(base).text. Do not change the fixture. Add a comment with the reason and the words "the base fixture is immutable, so the same rewrite is applied to the base before the compare".
9. tests/test-3696-voice-first-budget.cjs leg V7 was red before. Apply the same rewriteText call to the base side and add the reason comment. V7 stays red with exactly the 5 lines of the baseline (the comment line of quick 261108-es3 and the 4 job keys). Do not correct those lines.
10. Re-pin 400-LABEL-REVIEW.md. Run `node tests/test-400-review-lists.cjs`; leg V1 prints the missing ids. Set line 82 to `- count (job-lines-after-comment): 0`. Set line 83 to the full sorted list of 29 paths joined with a comma and a space. Set line 84 to `- count (job-lines-not-after-comment): 29`. Replace line 81 with: `- F1 frontmatter end: closed by Phase 401 plan F1 (quick 261127-f1a). The comment lines inside frontmatter hold no triple dash now, so a host that ends frontmatter at the first triple dash reads every job key. No key changed.` Change no other line. Do not change the test.
11. Each other green-red test. A re-pin is permitted only for these 5 causes, with the reason written in the test:
    (a) the text of an old comment line;
    (b) a digest or a byte count of a changed file;
    (c) a byte compare with an older copy of a changed file;
    (d) the test reads the declared tool list of one of the 55 commands or 54 mirrors by the key name `allowed-tools`: make it read the key `pending_tool_grants` as well, with the same assertions on the union. Do not remove an assertion. Do not change data/subagent-dispatch-grants.json. Known candidates: tests/test-265-swarm-task-grant.cjs, tests/test-361-command-contract.cjs, tests/test-363-command-contract.cjs, tests/test-364-command-contract.cjs, tests/test-4002-command-contract.cjs, lib/memory/mcp-stack-fallback.test.cjs;
    (e) the test pins the list of gates of the point coverage-gate: add the 2 new ids.
    For each other cause, stop, do not edit the test, and report STATUS: BLOCKED with the test path and its output. A test that expects a Brain entry in a tool list (candidate: lib/memory/brain-server-resolution.test.cjs leg T1) is not re-pinned here: report its legs before and after.
12. Do not regenerate dist/. Report tests/test-234-dist-bundle.cjs and leg Q3 as red before and red after and name the failing checks of each run.
13. Gates after. Run G1 to G12 to evidence/after/. Expected: G5 goes from 1 to 0; each other exit code equals the baseline; G3 and G6 report the baseline numbers. G12: if the payload test fails because of the size of data/tool-grants.json, stop and report the 2 sizes.
14. Commit the re-pinned files only: `fix(401-f1): re-pin the tests that held the old comment lines or the old key name`, with one body line for each file and its cause letter. Stage 400-LABEL-REVIEW.md by its path.
15. Write the SUMMARY. It must hold: the values of Task 0; the F1 count before and after; the table of G1 to G12 with exit before, in the middle, after; the 4 class counts of the sweep and the name of each red-red, red-green and green-red test with its failing legs; the census totals at the 3 points; the grant totals (host-read 118 files 449 entries; pending 109 files 516 entries) before and after the comment fix; each re-pin with its cause letter; the manifest entries that changed; the known limits; the open live check below; EGM run data (agent runs, tokens, findings).
16. Open live check (not a gate of this plan; the main session or the owner runs it on a build of this branch): AC3a.4 of 401-DESIGN.md. Default permission mode, no user allow rule for a Brain tool. Run /mos:scout until it calls a Brain read tool. Pass: the permission prompt appears, and the Part 8 PreToolUse hook runs on the call. Also run /mos:diagnose (a command with a pending list) and confirm that a shell command asks for permission.
17. Do not push. Do not merge.
  </action>
  <verify>
    <automated>bash tests/run-all-401.sh && node tests/test-401-release-order.cjs && node tests/test-348-doctrine-present.cjs && node tests/test-3696-skill-budget.cjs && node tests/test-400-review-lists.cjs && node scripts/build-skill-mirrors.cjs --check && node scripts/build-connector-registry.cjs --check && node scripts/check-shape-declaration.cjs --check && node scripts/build-orchestration-projection.cjs --check && node scripts/build-harness-manifest.cjs --check && node scripts/check-render-coverage.cjs && bash tests/run-all-261127-bnd.sh</automated>
  </verify>
  <done>The coverage-gate point runs the 2 new checks and they are ok. No test is green before and red after without a written re-pin cause from the list. Each red-before test is named with its failing legs before and after. G5 is 0; each other gate equals its baseline. The branch is not pushed.</done>
</task>

</tasks>

<codex_findings>
| Finding of 401-CODEX-REVIEW.md | Outcome in r2 |
|---|---|
| Blocker 1: F1 activates permissions in 109 files | FIXED for Option A. Audit: 401-F1-PERMISSION-AUDIT.md. The 109 lists stay inert (Task 2). The exact set per file is a generated fixture (data/tool-grants.json) with a check script, a test and a release gate entry. Waits for the owner answer. |
| Blocker 2: the release order cannot be enforced | FIXED without an edit of scripts/release.sh. (1) Rule A1 and the test of slice 3a are in this plan, so F1 and slice 3a are one branch and cannot ship apart. (2) scripts/doctor.cjs runs the 2 checks in the point coverage-gate, which scripts/release.sh:887 already runs before the tag. (3) tests/test-401-release-order.cjs proves the registration (R1), the position of the call (R2) and the coupling (R3, R4). |
| Major 1: not ready for a fresh worktree | FIXED. Task 0: base sha, ancestry, required files, and each pinned count as a read-only command; a difference stops the plan before an edit. |
| Major 2: the pre-approval test is missing from the F1 gate | FIXED. tests/test-401-no-brain-preapproval.cjs is created in Task 1 and is in each verifier from Task 2 on. |
| Major 3: the red-before verifier accepts a wrong failure | FIXED. Each verifier compares the exact line of leg states (Task 1 step 15). A syntax error gives an empty line, which is not equal. |
| Major 4: the test is not an automatic guard | FIXED. tests/run-all-401.sh runs the 4 tests; the 2 rules also run as check scripts in the acceptance point coverage-gate (pre-tag and full). |
| Minor 1: red tests not rerun | FIXED in the method. Task 1 saves the output of each swept test; Task 4 compares the names of the failing legs before and after. |
</codex_findings>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| plugin file to host parser | After the fix the host reads each frontmatter key of 253 files |
| plugin file to host permission system | The key `allowed-tools` is a pre-approval list; a bare `Bash` entry covers each shell command |
| codemod to tracked files | 3 scripts rewrite lines in files that define commands, skills and agents |
| commit to shared pre-commit hook | The hook gates each commit of a surface file |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-401F1-01 | Elevation of privilege | `allowed-tools` becomes host-read in 109 files (Bash in 105, Write in 91) | mitigate (r1: accept) | Task 2 moves the 109 lists to a key that the host does not read, before the comment fix. Rule G1 with data/tool-grants.json; legs G1, G7, R3; the acceptance point coverage-gate. |
| T-401F1-02 | Tampering | codemods over 253 files | mitigate | Each codemod acts on named lines only. `--census-compare` proves equal lines, body_sha256 and noncomment_sha256 through the comment fix. Task 2 step 5 proves the shape of each changed line. Legs T6, G5, G6 prove that a second run changes nothing. |
| T-401F1-03 | Denial of service | a YAML error drops each key of a file | mitigate | Leg T3 parses each of the 255 blocks. |
| T-401F1-04 | Repudiation | a red gate hidden by the change | mitigate | evidence/before, mid and after; failing leg names of each red test. |
| T-401F1-05 | Tampering | bypass of the pre-commit hook | mitigate | No `--no-verify`, no `COMMIT_NO_VERIFY=1`. A refused commit stops the plan. |
| T-401F1-06 | Information disclosure | a Brain tool that runs with no prompt (Canon Part 8; owner ruling O8) | mitigate | Rule A1 deletes the 22 entries; legs Q1, Q2, Q4, Q6; `brainFindings` in the release gate. |
| T-401F1-07 | Elevation of privilege | a later plan writes an entry into a live list or renames `pending_tool_grants` back | mitigate | Rule G1 fails on each host-read entry that the fixture does not hold; leg G3 pins the totals; a change needs an owner record in the same commit. |
| T-401F1-08 | Spoofing | a later host version gives the name `pending_tool_grants` a meaning | accept | Leg G4 pins the documented field list and its date. Check the list again at each host version floor change. |
| T-401F1-SC | Tampering | npm installs | mitigate | This plan installs no package. |
</threat_model>

<verification>
Run each command with the NODE_PATH of Task 0 step 6.

1. `bash tests/run-all-401.sh` exits 0 (3 PASSED, 1 KNOWN: Q3 dist).
2. `node scripts/check-frontmatter-split.cjs --check` prints `frontmatter-split: OK (255 files)`.
3. `node scripts/check-tool-grants.cjs --check` exits 0: host-read 118 files 449 entries; pending 109 files 516 entries; 0 Brain findings.
4. `node scripts/check-frontmatter-split.cjs --fix`, `node tools/401/brain-name-codemod.cjs --write` and `node tools/401/tool-grants-codemod.cjs --write` change no file; `git status --short` prints nothing after them.
5. `node scripts/check-frontmatter-split.cjs --census-compare <evidence>/census-mid.json` exits 0.
6. G1 to G12: G5 is 0 (1 before); each other gate equals its baseline.
7. `node scripts/doctor.cjs --acceptance --pre-tag`: the gates frontmatter-split and tool-grants of the point coverage-gate are ok.
8. The sweep table: no green-red test without a re-pin cause (a) to (e); each red-before test is listed with its failing legs.
</verification>

<success_criteria>
- 0 of 255 surface files hold `---` between the fences (baseline 253).
- No file gains a host-read tool entry. Host-read: 118 files, 449 entries (455 before; the 6 Brain entries left). Pending: 109 files, 516 entries.
- Host-read keys: hitl_shape 197 to 210, hitl_stages 29 to 34.
- A second run of each codemod and of the fixer changes nothing.
- The acceptance point coverage-gate runs the 2 new checks; scripts/release.sh is unchanged.
- 7 commits with the prefix `fix(401-f1)`; no push.
</success_criteria>

<output>
Create `.planning/quick/261127-f1a-frontmatter-split-fix/261127-f1a-SUMMARY.md` when done. End the report with the fields STATUS, CHANGED, VERIFIED, UNVERIFIED, RISKS, NEXT.
</output>
