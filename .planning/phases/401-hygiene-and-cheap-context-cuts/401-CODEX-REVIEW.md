# Phase 401 independent code review

## STATUS

Review complete. No source file changed. No test ran. The report file is the only new file.

## Findings

### Blocker

1. **F1 activates existing permissions across 109 files.** The plan changes comment formatting, but its own census changes host-read `allowed-tools` from 118 to 227 entries. This makes Read available in 109 files, Bash in 105, AskUserQuestion in 96, Write in 91, Glob in 87, Task in 12, WebFetch in 6, WebSearch in 4, Agent in 4, and MCP tools in 40. This is a behavior change. Slice 3a removes Brain entries from 10 commands and their mirrors. It does not assess or limit the other entries. Evidence: `401-F1-PLAN-staged.README.md:66`; `401-F1-PLAN-staged.md:240`; `401-DESIGN.md:216-219, 241-246`. **Fix:** audit every newly host-read tool class by file, define approved sets, and add a gate that checks the exact sets before release. Until then, do not approve F1 with slice 3a as the first release cut.

2. **The rest of the design cannot enforce its release order.** F1 alone can make 14 old-name Brain read entries active in 8 commands and 8 mirrors. A user or project server named `mindrian-brain` can receive those calls without a prompt. The design states that it cannot enforce the order, and `scripts/release.sh` is out of scope. Evidence: `401-DESIGN.md:204, 210-211, 246, 502`; `package.json:14-35` shows the shipped surface includes commands and skills. **Fix:** add a release gate that blocks a release containing F1 until slice 3a is included, and test the gate against the real release path.

### Major

1. **F1 is not ready to run from a fresh worktree cut from `origin/main`.** The staged plan only describes copying into a named worktree and requires a pre-existing branch and an exact clean state. It gives no command to create that worktree from `origin/main`, and its measured baseline is commit `acb4de477`. The first task then requires the branch name `work/401-f1-frontmatter`. The plan does not prove that this baseline and its pinned counts match a fresh `origin/main`. Evidence: `401-F1-PLAN-staged.README.md:3-10`; `401-F1-PLAN-staged.md:158-169`. **Fix:** state the required base commit and provide read-only preflight checks for ancestry, required files, and all pinned counts; stop before edits if any value differs.

2. **The F1 release test misses one claimed permission-state test.** The existing test design has a red-before and green-after result for `tests/test-401-frontmatter-split.cjs`, but Task 3 does not run the new pre-approval test from slice 3a. Slice 3a calls for `tests/test-401-no-brain-preapproval.cjs`; the F1 source changes the host-read boundary before that protection is installed. Evidence: `401-F1-PLAN-staged.md:167-175, 194-197`; `401-DESIGN.md:229-246`. **Fix:** make the F1 acceptance gate require the pre-approval test and the slice 3a exact-set assertion before the release commit can pass.

3. **The F1 red-before verifier accepts the wrong failure.** Its shell check only tests that the whole test command exits non-zero. A syntax error or a failure in an unrelated leg also passes. The action text names T1, T2, and T4 as expected failures, but the automated verifier does not check those leg names. Evidence: `401-F1-PLAN-staged.md:151-155, 168-175`. **Fix:** assert the exact expected leg statuses and reject every other failure.

4. **The 401 test is not an automatic repository guard.** F1 adds a test, but the staged plan records that no runner or pre-commit entry runs it. Later slices list it as a manual gate. A future surface edit can therefore bypass the check. Evidence: `401-F1-PLAN-staged.README.md:68`; `401-DESIGN.md:119`. **Fix:** register the test in an existing required test runner or release gate.

### Minor

1. **The plan relies on measured red tests that were not rerun in this review.** The stated baseline includes a stale harness manifest, a stale dist bundle, and a pre-existing voice-first failure. These are plausible and clearly named. They remain unverified for this checkout. Evidence: `401-F1-PLAN-staged.README.md:47-59`; current generator source is at `scripts/build-new-surface.cjs:200-213, 249-257`. **Fix:** record the exact test output from the worktree that meets the base preflight.

## Verified code claims

1. The package includes `scripts/` and excludes no `tools/` path. Moving the operator key tool to `tools/brain-admin/` keeps it outside the declared npm payload. Evidence: `package.json:14-35`.
2. The current admin command has nine calls to the old tool path. The design names all nine for replacement. Evidence: `commands/admin.md:112,116,174,219,251,271,301,320,350`.
3. The moved tool reads `.env` beside its own file, so the proposed new location reads `tools/brain-admin/.env`. Evidence: `mcp-server-brain/brain-admin.cjs:22`.
4. The brain-server dependency test is actively run by the Feynman runner and the 3696 runner. Its removal requires both runner edits. Evidence: `lib/memory/run-feynman-tests.cjs:968,1714`; `tests/run-all-3696.sh:167`.
5. The 127.1 embedder test is listed in the 127 runner. Its removal also requires the array and comment update. Evidence: `tests/run-all-127.sh:22,61`.
6. The two retired embedding scripts have fixture history entries. The design keeps those fixtures and does not claim the history text is a live caller. Evidence: `tests/fixtures/127.1/index-config.fixture.json:4`; `tests/fixtures/127.1/embedding-manifest.fixture.json:3`.
7. `admin-brain-write.cjs` calls `getNeo4jCreds`, `loadNeo4jDriver`, and `directDriverWrite` only in the execute path named for deletion. The dry-run code is earlier. Evidence: `scripts/admin-brain-write.cjs:249-258,310-330,332-435`.
8. `curation-batch.cjs` checks credentials before loading the retired driver. The design correctly moves the refusal to the first statement of `runLive`. Evidence: `lib/brain/curation-batch.cjs:458-466`.
9. Existing curation-batch tests call the library. The refusal test needs both credential states and both execute and rollback paths as specified. Evidence: `lib/memory/curation-batch.test.cjs`; `401-DESIGN.md:191`.
10. The Part 8 retired name `pws-brain-mcp` remains in the two hook matchers and the sanitizer matcher. The keep-list retains the retirement data. Evidence: `hooks/hooks.json:208,332`; `lib/core/brain-response-sanitize.cjs:151`; `data/theo-tool-classes.json:13`.
11. Brain entries occur in 10 command files and their skill mirrors. The planned slice 3a names the command and mirror edit and removes 22 command lines. Evidence: `commands/act.md:55-56`; `commands/scout.md:37-38`; `skills/act/SKILL.md:50`; `skills/scout/SKILL.md:31`; `401-DESIGN.md:209-219,474`.
12. The mirror generator writes the skill `allowed-tools` value as a scalar. A command edit followed by the generator can update the mirror without a manual mirror edit. Evidence: `scripts/build-skill-mirrors.cjs:369-377`.
13. The F1 generator changes target the only two comment writers found in the source. Evidence: `scripts/build-new-surface.cjs:208,253`; `401-F1-PLAN-staged.README.md:27`.
14. The description helper is local to its test today. The design moves it to a helper module and avoids requiring a test file that exits at top level. Evidence: `tests/test-400-description-budget.cjs:19,75,127`; `401-RESEARCH.md:261`.
15. The 270 tool lister has a fixed server path and does not export the lister. The design correctly avoids adding the shim check through a false import of that test. Evidence: `tests/test-270-tool-schema-budget.cjs:59,69,574,676`; `401-RESEARCH.md:262,313-314`.

## Verdicts

- **F1 plan: READY WITH CHANGES.** Add a base-commit preflight, validate the exact red-before legs, and audit the 109-file permission expansion by tool class. The listed red-before tests are credible from the plan, but this review did not run them.
- **Rest of design: NOT READY.** The design depends on F1 and slice 3a reaching a release together, but it has no release gate. Add and test a gate before build approval.

## STATUS

DONE

## CHANGED

Only `.planning/phases/401-hygiene-and-cheap-context-cuts/401-CODEX-REVIEW.md`.

## VERIFIED

Read the protocol, design, context, research, staged F1 plan, staged README, earlier reviews, package manifest, and cited source files. No test ran.

## UNVERIFIED

Test outcomes and the exact contents of a fresh worktree cut from `origin/main` were not run or checked.

## RISKS

F1 activates configured permissions in 109 files. A release can include F1 before slice 3a.

## NEXT

Resolve the blocker findings, then review the updated plans before build approval.
