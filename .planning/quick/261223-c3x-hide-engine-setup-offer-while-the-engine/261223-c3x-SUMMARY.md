---
phase: quick-261223-c3x
quick_id: 261223-c3x
plan: 01
subsystem: eureka-engine-setup
tags: [eureka, installer, wording]
status: complete
completed: 2026-12-23
canon_parts: [7, 11, 12]
key-files:
  created:
    - tests/test-261223-c3x-engine-offer.cjs
    - tests/helpers/engine-offer-switch-c3x.cjs
    - tests/fixtures/261223-c3x-engine-offer-base.json
  modified:
    - lib/core/eureka/eureka-engine-enable.cjs
    - bin/cli.js
    - commands/eureka.md
    - commands/setup.md
    - skills/eureka/SKILL.md
    - skills/setup/SKILL.md
    - README.md
    - docs/integrations/mindrian-eureka-engine.md
    - tests/test-395-eureka-setup.cjs
    - tests/test-387-eureka-engine-enable.cjs
    - tests/run-all-395.sh
    - CHANGELOG.md
    - .planning/STATE.md
decisions:
  - ENGINE_DOWNLOAD_AVAILABLE is a source constant; no variable, flag or file can change it
  - "--setup with no approval exits 1 and prints one sentence while the engine is private; the approved run is not blocked"
  - The two command files ask the module (exit 1 closed, exit 2 card), so the constant decides there too
---

# Quick 261223-c3x: hide the engine setup offer while the Eureka engine is private Summary

One constant, `ENGINE_DOWNLOAD_AVAILABLE = false`, hides every offer of the engine download setup. Not pushed, not released.

A person who asks for the engine gets this sentence:

> The Eureka engine is not publicly available yet, MindrianOS works without it, and if you already have an engine folder you can connect it with /mos:eureka enable engine --path <folder>.

## Commits

| Task | Commit | Content |
|------|--------|---------|
| 1 | 633c83321 | failing tests, golden texts of 4458d70a3 |
| 1 and 2 | f56213cae | the constant, the gated offers, command texts, mirrors, README, engine guide |
| 2 | the commit of this file | CHANGELOG line, STATE.md row, plan and summary |

## Where the offer was hidden

| Place | Line | Now |
|-------|------|-----|
| lib/core/eureka/eureka-engine-enable.cjs | 135 | the Fix line of the check names `--path` only |
| same | 145 | the help does not list `--setup` |
| same | 280 | the model folder line does not name `--setup` |
| same | 310 | the check gives the sentence |
| same | 335 | the three-parts line does not name `--setup` |
| same | 852 | `--setup` with no approval prints the sentence, exit 1, no card |
| bin/cli.js | 120 | no card, question or later line; `--eureka` and `--eureka --yes` print the sentence and run nothing |
| bin/cli.js | 172 | the usage text does not name the Eureka flags |
| commands/setup.md and its mirror | section 3b and the summary table | no offer on exit 1 |
| commands/eureka.md and its mirror | 232, 234, step 6, 390 | no offer on exit 1 |
| README.md | 150 and the end of the Eureka section | present state, `--path` only |
| docs/integrations/mindrian-eureka-engine.md | 73, 82, the three-parts list | present state; "is now public" is gone |

## Tests

| Suite | Before | Red step | After |
|-------|--------|----------|-------|
| test-261223-c3x-engine-offer (new) | - | 2 pass, 11 fail | 13/0 |
| test-395-eureka-setup | 31/0 | stops: no constant | 31/0 |
| test-387-eureka-engine-enable | 15/0 | 13/2 | 15/0 |
| run-all-395 | not run | - | exit 0 |
| run-all-387 (red before, see 65n) | 12 pass, 1 fail, 1 skipped (from the 65n record) | - | same counts; the fail is leg I1 of test-387-eureka-installed-layout, red before this task |

32 related suites ran before and after. The exit codes and the fail lines are the same, with 1 exception: test-314-command leg K15 fails while commands/eureka.md has uncommitted changes. It passes 17/0 after the commit.

The registry, render coverage, skill mirror, orchestration projection and harness manifest checks exit 0.

With the constant true in memory, 13 module texts and 10 installer runs equal 4458d70a3 byte for byte (legs O10 and O11). The suite ignores the cursor codes of the Node.js readline library, because they can change with the Node.js version. A separate raw comparison on this computer was also equal.

## Re-pinned tests

- test-395-eureka-setup: the legs that check the offer (S1, S2, S5, S12, S15, S17, S18, S22) use the same source with the constant true in memory. No assertion was removed or changed.
- test-387-eureka-engine-enable: the text of setup part 2 no longer names `--setup`. The old text stays pinned in S5 and in the golden file.

## Deviations from Plan

1. **[Rule 2] More places than the plan named:** the help text, the three-parts lines of the report, the installer usage text, commands/setup.md and README.md.
2. **The engine guide went into the commit of task 1,** because leg O12 of the new suite checks it.
3. **The report after `--path` lost 2 mentions of `--setup`.** Its behaviour did not change.
4. **STATE.md was edited by hand,** as in the earlier quick tasks. Only the row was added.

## Known limits

- README.md, the engine guide and some sentences of commands/eureka.md are static text. When the constant becomes true, change them in the same commit. The comment at the constant says so. Legs O1 to O9 and O12 of the new suite then need a re-pin.
- The failure messages of an approved `--setup` (network, missing tool) still say to run `--setup` again. A person sees them only after they ran the command by hand.
- The bundles in `dist/` still hold the old command texts. They were out of date before this task and are built separately.
- The two command files are instructions to Larry. No live conversation was run.

## Self-Check: PASSED

Both commits are in `git log` and the created files exist. No push, no release and no network call to the Eureka repository.
