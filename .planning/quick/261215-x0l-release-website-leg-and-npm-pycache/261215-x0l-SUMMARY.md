---
quick: 261215-x0l
title: Release website leg honesty and npm pycache regression leg
status: complete
completed: 2026-12-15
commits: [c5cc70682, 47c8006a1, 372abb2f8]
key-files:
  modified:
    - tests/test-release-pack-no-pycache.cjs
    - tests/test-release-website-sync-branch.cjs
    - tests/run-all-411.sh
    - scripts/release-lib/website-sync.sh
    - scripts/release.sh
    - docs/RELEASE-CEREMONY-RULING-SYSTEM.md
decisions:
  - Step 9.6b keeps the origin main bump (RULE 5 place 7) and stops claiming a deploy; moving the live release on book-site stays a person's step because claim needles are re-checked at each tag.
---

# Quick 261215-x0l: release website leg honesty and npm pycache regression leg

Step 9.6b now says plainly that it does not deploy mindrian-os.com and prints the manual book-site path with the exact vercel commands. The npm pycache leak was already fixed by c360eeea7. It now has a regression arm on the Step 2.45 pack-tracked gate, and both release follow-up tests run in a release gate suite.

## Item 1: npm pycache

- Already fixed by c360eeea7 (quick 261215-w5s): package.json `files` has `!**/__pycache__` and `!**/*.pyc`.
- Real check (PROVEN): a dummy `lib/core/__pycache__/x.pyc` file in the repo. `npm pack --dry-run --json` listed 2317 files and 0 cache paths. The dummy file was removed. The folder `lib/core/__pycache__` existed before the check and was left in place.
- New arm 3 in `tests/test-release-pack-no-pycache.cjs`: `untrackedPacked()` from `scripts/release-lib/check-pack-tracked.cjs` returns [] on a git repo with the real `files` array and untracked caches. A control run without the negations reports the caches. Result 8/0.
- `tests/run-all-411.sh` (in RELEASE_GATE_SUITES) now runs this test and the website-sync test. Before this task, neither test ran in any suite.

## Item 2: website leg

Root cause: Step 9.6b pushed a FALLBACK_VERSION bump to mindrian-website origin main. It then printed "Vercel auto-deploy triggered" and live-polled mindrian-os.com for 240 s. But the live site is Vercel project mos-book-site (rootDirectory site). It is built from branch book-site and deployed by the CLI only.

Fix (the honesty fix only):
- `mos_website_live_line_note` in website-sync.sh prints four things: the step does not deploy mindrian-os.com, the project and branch, the live release files (`site/src/content/docs/release.ts`, `site/src/content/claims.ts`), and `vercel link --yes --project mos-book-site` plus `vercel deploy --prod --yes --archive=tgz`.
- Step 9.6b has an honest header, success line, failure line and dry-run listing line. It calls the note on the real, dry and --no-website paths. One read-only probe of mindrian-os.com replaces the poll loop.
- RULE 5 place 7 records what the step does and does not do.

Why not retarget to book-site: release.ts carries TAG_COMMIT, TAG_DATE and npm dist-tag checks, and claims.ts RELEASE pins needles that a person re-checks at each tag (quick 261215-site-sweep-111). That work is not a sed and needs an owner-approved step.

## Verification

- `node tests/test-release-website-sync-branch.cjs`: 33/0. It was 22/11 at the RED commit 47c8006a1.
- `node tests/test-release-pack-no-pycache.cjs`: 8/0.
- `bash tests/run-all-411.sh`: PASSED=43 FAILED=0 KNOWN=2, with both follow-up legs PASSED.
- `bash scripts/release.sh --prerelease --dry-run`: rc 0. The Step 9.6b listing line is honest.
- `bash tests/run-all-310.sh`: the leg results are identical to the baseline taken before the edits.

## Deviations from Plan

None. The plan was executed as written.

## Deferred Issues (pre-existing, not caused by this task)

- `tests/run-all-310.sh` leg 3: the step-block hash fixtures are stale. The leg was red before this task. Step 9.6b changed again, so its re-pin is part of the same rebaseline.
- `tests/run-all-310.sh` leg 8a: Test 6 in `tests/test-release-bump-tag-and-publish-gates.cjs` looks for `git remote get-url origin` in release.sh. c360eeea7 moved that check into website-sync.sh. The test must also read the library.

## Self-Check: PASSED

- The commits c5cc70682, 47c8006a1 and 372abb2f8 are present in `git log`.
- All modified files exist.
