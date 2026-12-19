# Rollback checkpoints

When a piece of work on `main` turns out wrong, you want to see exactly what it changed and take it back without losing history. A rollback checkpoint gives you both.

This folder holds the record of every checkpoint in this repo: the ledger (`LEDGER.md`) and one patch file per closed checkpoint (`patches/<name>.patch`). The tool that writes them is `scripts/rollback-checkpoint`. It is a maintainer tool and is not in the npm package.

## 1. What a checkpoint is

A checkpoint is two bookmarks around one piece of work, plus one line in a ledger.

Think of the history of `main` as a book. Before a build phase starts, you put a bookmark at page 40: that is the start tag, `rollback/<name>-start`. When the phase is done, you put a second bookmark at page 90: that is the end tag, `rollback/<name>-end`. Everything between the two bookmarks is the work of that phase. The ledger row says which bookmarks belong to which phase, when they were placed, and how much changed.

With the two bookmarks in place, you can always answer two questions: "what did this phase change?" and "how do I take it back?"

## 2. The commands

Run every command from inside the repo. The first checkpoint in this repo is `decision-audit-v1`, so the examples use that name.

- **mark** puts the start bookmark at the current commit and adds a ledger row.
  `bash scripts/rollback-checkpoint mark decision-audit-v1 "decision audit v1 (commit door)" --note "design docs/designs/..."`
- **close** puts the end bookmark at the current commit, writes the patch file and updates the ledger row with the size of the change.
  `bash scripts/rollback-checkpoint close decision-audit-v1`
- **list** shows every checkpoint and its state: open (no end yet), closed, or reverted.
  `bash scripts/rollback-checkpoint list`
- **diff** shows which files changed inside the checkpoint. For an open checkpoint it compares the start with the current commit. Add `--full` to see every line.
  `bash scripts/rollback-checkpoint diff decision-audit-v1`
- **rollback** shows what an undo would do, and changes nothing. This is the default.
  `bash scripts/rollback-checkpoint rollback decision-audit-v1`
- **rollback --apply** does the undo.
  `bash scripts/rollback-checkpoint rollback decision-audit-v1 --apply`

## 3. What rollback does

Rollback does not tear pages out of the book. It writes new pages that cancel the old ones.

In git terms, it runs `git revert` on each commit inside the checkpoint, newest first, on the current branch. Each undone commit gets one new commit whose subject starts with "Revert". The old commits stay in history, so you can always see what was there and why it was taken back.

The script never runs `reset --hard`, never rewrites history and never pushes. The default is a dry run: it prints the commits it would undo, the commits it would skip, and the exact git command, and it changes nothing. Only `--apply` makes commits. After a successful `--apply` the script adds the local tag `rollback/<name>-reverted`, so the same checkpoint cannot be rolled back twice by accident.

## 4. When it refuses

`rollback --apply` stops with "refused: ..." and changes nothing when:

- the tracked tree is dirty (a tracked file has uncommitted changes). Untracked files are allowed, as in the release rules.
- HEAD is detached (you are not on a branch).
- another git operation is in progress (a merge, a revert, a cherry-pick or a rebase).
- the range holds a merge commit. Undo it by hand with `git revert -m 1 <sha>`.
- the checkpoint was already rolled back (the tag `rollback/<name>-reverted` exists).
- the start tag (or the end tag) is not an ancestor of the current commit.

If one of the reverts hits a conflict, the script aborts the whole rollback, not just that one commit. HEAD goes back to where it was before `--apply`, and the error names the commit that conflicted. It is all or nothing.

## 5. Record-only commits are skipped

A commit that changes only files under `docs/rollback/` or `.planning/` is never reverted. The ledger and the planning record are the memory of what happened; an undo must not erase its own receipt. The script's own mark and close commits are record-only, and so is a commit that only updates planning notes.

The dry run lists each skipped commit under "skipped (record only)". A commit that mixes real work with one of these folders is reverted whole, folders included. To undo a skipped commit, revert it by hand with `git revert <sha>`.

The patch file and the diffstat in the ledger leave out the same two folders, so they show only the work itself.

## 6. How to undo a rollback

A rollback is just more commits, so you undo it the same way. Revert the "Revert" commits (newest first), then delete the local tag so the checkpoint can be rolled back again later:

`git tag -d rollback/<name>-reverted`

## 7. What the script does not do

The script works on git history only. If the work inside a checkpoint was already released, a revert on `main` does not take the release back. The release lockstep in `docs/RELEASE-CEREMONY-RULING-SYSTEM.md` still applies: RULE 5 lists every place a release lives, and RULE 7 describes recovery. In short, cut a successor version with the release script and run `npm deprecate` on the broken version with a message that names the successor. The script does neither.

Tags are local until pushed. Sending them to GitHub with `git push origin --tags` is the owner's call under the push gate. The script never pushes commits and never pushes tags.

Each Revert commit runs the normal pre-commit hook. Never skip it with `--no-verify` (RULE 9).

## 8. Where the ledger and patches live

- `docs/rollback/LEDGER.md` has one row per checkpoint, written only by the script. The columns are: name, git tag (start, or start..end), commit sha (12 characters), date (UTC, mark date or "mark to close"), phase, diffstat ("open" until the checkpoint is closed), and the rollback command.
- `docs/rollback/patches/<name>.patch` is written by `close`. It is the full change of the checkpoint as one patch (empty when nothing changed). It is a readable record; you do not need it to roll back.

## 9. Tests

`bash tests/run-all-261211-9ne.sh` runs the temporary-repo test for every command and refusal, a syntax check, the no-push check, the npm payload check and the dash check.
