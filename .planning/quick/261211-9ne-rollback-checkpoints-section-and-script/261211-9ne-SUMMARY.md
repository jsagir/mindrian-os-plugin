---
phase: quick-261211-9ne
plan: 01
quick_id: 261211-9ne
status: complete
subsystem: dev-tooling
tags: [rollback, git, checkpoints, maintainer-tool]
requirements: [QUICK-261211-9ne-R1, QUICK-261211-9ne-R2, QUICK-261211-9ne-R3, QUICK-261211-9ne-R4]
dependency_graph:
  requires: [696dfe0cf decision audit v1 design commit]
  provides: [scripts/rollback-checkpoint, docs/rollback ledger, checkpoint decision-audit-v1]
  affects: [every later build phase starts with a mark]
tech-stack:
  added: []
  patterns: [bash switch-case router, local annotated tags, git revert sequencer with abort, awk-to-temp-then-mv ledger write]
key-files:
  created:
    - scripts/rollback-checkpoint
    - tests/test-261211-9ne-rollback-checkpoint.cjs
    - tests/run-all-261211-9ne.sh
    - docs/rollback/README.md
    - docs/rollback/LEDGER.md
  modified:
    - package.json
decisions:
  - "PD-1 accepted: a commit whose every path is under docs/rollback/ or .planning/ is record-only and never reverted; a mixed commit is reverted whole"
  - "PD-6 accepted: rollback/decision-audit-v1-start sits at 08995dee5 (after the tooling commits); 696dfe0cf is an ancestor"
  - "PD-3: one git revert --no-edit call for the whole list; any failure runs git revert --abort and HEAD is checked equal to the pre-apply HEAD"
metrics:
  completed: 2026-12-11
  tasks: 3
  files: 6
---

# Quick 261211-9ne: Rollback checkpoints section and script Summary

A bash tool, `scripts/rollback-checkpoint`, puts local annotated tags around a build phase and writes one ledger row per phase. `rollback` is a dry run by default. `--apply` undoes the work with Revert commits in one all-or-nothing git revert call. It skips record-only commits, never rewrites history and never pushes. The first checkpoint, `decision-audit-v1`, is marked.

## Commits (all local on main, nothing pushed)

| Task | Commit | Subject |
|------|--------|---------|
| 1 RED | 792bdbad0 | test(quick-261211-9ne): add failing test for the rollback checkpoint script |
| 1 GREEN | c5402dd5f | feat(quick-261211-9ne): add scripts/rollback-checkpoint (mark, close, list, diff, rollback) |
| 2 | 08995dee5 | docs(quick-261211-9ne): add docs/rollback (README, LEDGER), the quick runner and the npm negation |
| 3 (script-made) | a0e933e4a | docs(rollback): mark checkpoint decision-audit-v1 at 08995dee5afc |

## Checkpoint decision-audit-v1 (Task 3)

- Tag `rollback/decision-audit-v1-start`: tag object eb20bfb9d970, points at commit 08995dee5afcd1232f86caca73e64442e84f36d6 (the HEAD before mark, after the tooling commits, PD-6).
- `git merge-base --is-ancestor 696dfe0cf rollback/decision-audit-v1-start` succeeds.
- Tag body: `phase: decision audit v1 (commit door)` and `note: design docs/designs/2026-12-10-decision-audit-from-hire-your-mck.md (design commit 696dfe0cf)`.
- Ledger row: `| decision-audit-v1 | `rollback/decision-audit-v1-start` | 08995dee5afc | 2026-12-11 | decision audit v1 (commit door) | open | ... |`
- `list`: `decision-audit-v1  open  08995dee5afc  -  2026-12-11  decision audit v1 (commit door)` plus the note line.
- Dry run: range `08995dee5afc..HEAD`, skipped (record only) `a0e933e4a934` (the mark commit), `nothing to revert`.
- `git tag -l 'rollback/*'` lists only `rollback/decision-audit-v1-start`. `git ls-remote --tags origin 'rollback/*'` is empty.

## Verification

- `bash tests/run-all-261211-9ne.sh`: `PASSED=5 FAILED=0` (test 14/14 legs R1 to R14, bash -n, no-push gate, npm payload gate with 2293 files and the script not shipped, dash gate).
- Plan Task 1, 2 and 3 automated verify commands all pass.
- `node tests/test-380-status-parity.cjs` (P11 reads every file in scripts/): 49 passed, 0 failed.
- No em dash or en dash in any touched file, package.json included.
- Branch is main.

## Owner veto points

- **PD-1 (record-only skip):** a commit that changes only `docs/rollback/` or `.planning/` paths is never reverted, so the ledger and planning record survive an undo. Proven by R7 and R9. The README section 5 says how to undo a skipped commit by hand.
- **PD-6 (start tag position):** the start tag sits at 08995dee5, after the three tooling commits, not at 696dfe0cf. A later rollback of decision-audit-v1 therefore does not delete the rollback script while it runs.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Test compared tag-object shas instead of commit shas**
- Found during: Task 1 GREEN
- Issue: R4, R5 and R12 called `git rev-parse --short=12 rollback/<x>-start`, which for an annotated tag gives the tag object sha, not the commit the script prints.
- Fix: peel with `^{commit}` in the test. The script was right.
- Commit: c5402dd5f (folded into the GREEN commit with the script).

### Additions within scope

- R2 also checks a note with a newline, `close` of a missing name ("not found"), and the three usage errors (exit 2).
- R8 also checks the "detached" and "in progress" refusals (fake MERGE_HEAD).
- R11 uses a two-commit revert sequence (z.txt then the conflicting a.txt), so it proves the first, already-made Revert commit is also undone by the abort.
- The script undoes its own tag and ledger edit when the ledger commit fails (for example a pre-commit hook refusal), so a failed mark or close leaves no half state.
- The runner calls `npm pack --dry-run --json --ignore-scripts` so no pack lifecycle script runs during the gate.

## Known Stubs

None.

## Risks

- After a ledger write, `docs/rollback/LEDGER.md` on disk has mode 0600 (mktemp then mv, as the plan says). Git stores it as 100644, so it does not show in status or travel; only the local file is owner-only.
- A future checkpoint patch can carry an em dash or a personal name from the work it records. The pre-commit hook scans staged files; the close commit could then be refused. The script restores the record and removes the end tag in that case.

## Self-Check: PASSED

- FOUND: scripts/rollback-checkpoint (100755), tests/test-261211-9ne-rollback-checkpoint.cjs, tests/run-all-261211-9ne.sh, docs/rollback/README.md, docs/rollback/LEDGER.md
- FOUND commits: 792bdbad0, c5402dd5f, 08995dee5, a0e933e4a
- FOUND tag: rollback/decision-audit-v1-start
