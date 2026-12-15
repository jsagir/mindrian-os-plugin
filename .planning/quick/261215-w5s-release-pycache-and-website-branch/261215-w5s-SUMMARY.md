---
phase: quick-261215-w5s
plan: 01
subsystem: release
tags: [release, npm-payload, website-sync, step-2.45, step-9.6b]
requires: [scripts/release-lib/check-pack-tracked.cjs]
provides: [release-lib/website-sync.sh mos_website_sync, mos_website_commit_on_origin_main]
affects: [scripts/release.sh Step 9.6b, package.json files]
key-files:
  created:
    - scripts/release-lib/website-sync.sh
    - tests/test-release-pack-no-pycache.cjs
    - tests/test-release-website-sync-branch.cjs
  modified:
    - package.json
    - scripts/release.sh
    - CHANGELOG.md
decisions:
  - "Exclude Python caches in package.json files with two global negations; no .npmignore, so the allowlist stays the one source."
  - "Website bump: commit on a temporary worktree of origin/main instead of requiring the checkout on main; the owner's checkout (book-site, dirty) is never touched."
  - "A bump commit that is not on origin/main after the push is a red-line failure with the existing HARD Step 9.6b semantics (exit 1, same as a push failure)."
completed: 2026-12-15
---

# Quick 261215-w5s: Python caches out of the npm pack; website bump lands on origin/main

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 | c360eeea7 | fix(quick-261215-w5s): keep Python caches out of the npm pack and make the website bump land on origin/main |

## Root causes

1. Step 2.45 abort: package.json "files" lists `scripts` and npm packs from the working folder. A local `scripts/lib/__pycache__/*.pyc` matched the allowlist. git ignores it, so the pack-tracked gate correctly refused. Fix: `!**/__pycache__` and `!**/*.pyc` in "files".
2. Step 9.6b silent miss: the step ran sed and commit in the website checkout on its current branch (`book-site`), then pushed `main`. Local `main` had no new commit, so git said "Everything up-to-date" and exit 0. Nothing checked that origin/main had the bump. Fix: `scripts/release-lib/website-sync.sh` commits on a temporary detached worktree of origin/main, pushes `HEAD:main`, fetches, and requires the commit as an ancestor of origin/main.

## Verification

- `tests/test-release-pack-no-pycache.cjs`: 6 passed. With the old package.json: 3 failed (RED proven).
- Real repo: dummy `scripts/lib/__pycache__/x.pyc` and `scripts/stray.pyc` were packed before the fix and not packed after; `check-pack-tracked.cjs` OK; dummies deleted.
- `tests/test-release-website-sync-branch.cjs`: 21 passed (old bug caught by the verifier; sync from a dirty book-site checkout lands on origin/main and leaves the checkout untouched; idempotent; dry run changes nothing; rejected push returns 1; release.sh wiring).
- 28 release tests that read release.sh or the payload: all exit 0.
- `bash scripts/release.sh --prerelease --allow-ahead --dry-run`: exit 0.
- `node tests/test-366-suite-gate.cjs`: 10 checks passed.
- Library dry run against the real website checkout: warns that it is on book-site; no change.
- No em dash or en dash in the changed files.

## Deviations from Plan

None. The website fix uses the worktree option from the brief, not the "require main" option, because the owner's website checkout is on book-site with uncommitted work.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/release-lib/website-sync.sh, tests/test-release-pack-no-pycache.cjs, tests/test-release-website-sync-branch.cjs
- FOUND: c360eeea7
