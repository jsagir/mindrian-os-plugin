---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 08
subsystem: exports (deck, presentation, deploy) and the commit door licence
tags: [decision-audit, export-licence, r-e, q7, part-8, part-9, part-11]
requires:
  - 407-03 (navigation.readCommitment, navigation.isLicensedCommitment, openRoomDbReadOnlyForCaller)
  - 407-06 (the commit branch writes commit_status, audit_record_id or override at the transition)
provides:
  - lib/core/commitment-licence.cjs (stamp, exploration footer, folder key, licence check, refusal line)
  - scripts/commitment-licence.cjs (check, key, stamp)
  - --commitment <id> on scripts/generate-deck.cjs, scripts/generate-presentation.cjs, scripts/publish-ops deploy
  - tests/test-407-export-licence.cjs legs X1 to X14 (plus X9b)
affects: [407-09, 407-10, 407-11]
tech-stack:
  added: []
  patterns: [stamp line first on stdout as a version check, lazy navigation require for flagged runs only, separate exports/commitment/<key>/ path the regenerators never name]
key-files:
  created:
    - lib/core/commitment-licence.cjs
    - scripts/commitment-licence.cjs
    - tests/test-407-export-licence.cjs
  modified:
    - scripts/generate-deck.cjs
    - scripts/generate-presentation.cjs
    - scripts/publish-ops
decisions:
  - "407-08: an unflagged export is never refused and keeps its exit code; it prints commitment-licence: exploration first and carries one data-mos-licence=exploration footer (R-E)"
  - "407-08: a flagged run checks every id before any output; a malformed id refuses before any db open; an open failure refuses the first id; exit 3 with the one design 4.7 line"
  - "407-08: publish-ops deploy commits the folder it ships (PRES_DIR) through git-ops, not a fixed exports/presentation path; for an unflagged deploy the path is the same string as before"
  - "407-08: the CLI key subcommand refuses a malformed id with exit 3, so a key never names a path outside exports/commitment/"
metrics:
  duration: "about 35 minutes"
  completed: 2026-12-11
  tasks: 2
  files: 6
---

# Phase 407 Plan 08: Export commitment licence (node and bash half) Summary

Every node export run now says what it is on its first stdout line. `generate-deck.cjs`, `generate-presentation.cjs` and `publish-ops deploy` take `--commitment <id>` (repeatable, after the room path). Without the flag a run is exploration: never refused, same exit code, same output path, and a small `exploration: no commitment behind this` footer in each HTML file. With the flag the run checks the door's transition props through the read-only room.db door and either writes `exports/commitment/<key>/` or exits 3 with the one stated line and writes nothing. render-pdf (Python) stays plan 407-09.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | 892e53fe9 | test | legs X1 to X9 and X9b; 8 FAIL, X8 and X9 pass as guards of existing behaviour |
| 1 GREEN | 4a85a779b | feat | lib/core/commitment-licence.cjs, scripts/commitment-licence.cjs, the flag in generate-deck and generate-presentation |
| 2 RED | efb2e3b92 | test | legs X10 to X14; X10 to X12 FAIL on the old publish-ops, X13 and X14 pass as invariant guards |
| 2 GREEN | ad6eaccbf | feat | publish-ops deploy --commitment, stamp first, licensed folder or exploration |

## What was built

- **lib/core/commitment-licence.cjs.** Exports STAMP_PREFIX, EXPLORATION_LABEL, REFUSAL_EXIT_CODE (3), COMMIT_ID_RE, refusalLine, parseCommitmentFlags, commitmentKey, commitmentDir, checkLicence, stampLine, footerHtml, injectFooter. checkLicence requires `navigation.cjs` lazily inside the function, opens room.db through `openRoomDbReadOnlyForCaller`, reads each id with `readCommitment` and `isLicensedCommitment` (plan 407-03), and closes the handle in a finally. review_status is not read, so a licence survives an about-node rewrite (X7).
- **scripts/commitment-licence.cjs.** Switch-case router: `check <room> --commitment <id> ...` (stamp on stdout and exit 0, or the refusal line on stderr and exit 3), `key` (sorted unique ids joined by `+`), `stamp`.
- **generate-deck.cjs.** Flags leave argv first; the room path stays position 2. Room check, then licence (flagged only), then the stamp as the first stdout line, then the old output. A flagged run ignores --output and writes `<room>/exports/commitment/<key>/deck.html`.
- **generate-presentation.cjs.** parseArgs collects `args.commitments` through the same parser. --help prints usage (now with a --commitment line) and no stamp. A flagged run writes the 6 views to `<room>/exports/commitment/<key>/presentation/`. The footer goes into each written view before the last closing body tag.
- **publish-ops deploy.** `--commitment` in the flag loop (a bash array guarded by a counter, safe under bash 3.2 and set -u). With ids: the CLI check runs first; a refusal passes its stderr line through and exits 3, and vercel is never called. A licensed set deploys `exports/commitment/<key>/presentation` (exit 1 with "No exports/commitment/<key>/presentation directory found ..." when absent). Without ids: exploration, `exports/presentation`, exit code unchanged. The stamp is printed after the folder check and before any other stdout line. --sections and --private act on the chosen folder.
- **Footer.** One `<footer data-mos-licence="exploration|commitment">` element, fixed bottom left, 11 px, paper ground with an ink left rule, pointer-events none, so it does not block the deck nav or the views. A commitment footer names each id and its mode (after audit, or by navigator override with no audit). Implementation complete; visual verification pending (no screenshot taken).

## Verification

| Check | BEFORE | AFTER |
|-------|--------|-------|
| `node tests/test-407-export-licence.cjs` | 8 FAIL (task 1 RED), 3 FAIL (task 2 RED) | 15 passed, 0 failed (X1 to X14, X9b) |
| `node scripts/generate-presentation.test.cjs` | 9 passed, 0 failed | 9 passed, 0 failed |
| `node tests/test-365-b5-renders.cjs` | PASS (B9 ok) | PASS (B9 ok) |
| tests naming publish-ops (`grep -rln publish-ops tests/`) | none exist | none exist; X11 measures the BEFORE exit code by running the fc2192ec1 copy of publish-ops on the same fixture |
| `bash -n scripts/publish-ops` | ok | ok |
| `git diff fc2192ec1 --stat` on generate-hub.cjs, generate-standalone, intelligence-cascade.cjs, presentation-watcher.cjs, serve-presentation, serve-dashboard-live | empty | empty |
| `node scripts/commitment-licence.cjs key --commitment cmt_bbbbbbbbbbbbbbbb --commitment cmt_aaaaaaaaaaaaaaaa` | n/a | `cmt_aaaaaaaaaaaaaaaa+cmt_bbbbbbbbbbbbbbbb` |
| navigation require grep in generate-deck.cjs and generate-presentation.cjs | 0, 0 | 0, 0 |
| `grep -c commitment-licence.cjs scripts/publish-ops` | 0 | 2 |
| tests/test-407-*.cjs (all 5 files) | n/a | all exit 0 |
| build-connector-registry --check, build-orchestration-projection --check, check-render-coverage | n/a | exit 0, exit 0, 0 unwired |
| em and en dash grep on the 6 files | n/a | 0 |

Known pre-existing reds were not run and not touched (test-400 F1, L6, review-lists V1 and V2, test-257 Arm B, test-237, test-345, test-i2x-t2, the 407-02 set, flaky test-369-gate-recovery and human-only).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] publish-ops deploy committed a fixed path**
- **Found during:** Task 2
- **Issue:** after the deploy, `git-ops commit` named `${ROOM_PATH}/exports/presentation/`. A commitment deploy would commit a folder it did not ship.
- **Fix:** the commit names `${PRES_DIR}/`. For an unflagged deploy this is the same string as before.
- **Files modified:** scripts/publish-ops
- **Commit:** ad6eaccbf

**2. [Rule 2 - Security] the CLI key subcommand refuses a malformed id**
- **Found during:** Task 1
- **Issue:** `key` would join any string into a folder name. publish-ops calls it only after `check` passes, but a direct caller could build a path outside exports/commitment/.
- **Fix:** `key` exits 3 with the refusal line for an id that is not `cmt_` plus 16 hex. commitmentDir throws for the same case.
- **Files modified:** scripts/commitment-licence.cjs, lib/core/commitment-licence.cjs
- **Commit:** 4a85a779b

**3. [Rule 3 - Order] task 2 RED run after the edit**
- **Found during:** Task 2
- **Issue:** the publish-ops edit was written before the X10 to X14 legs.
- **Fix:** the edit was copied aside, `git checkout -- scripts/publish-ops` restored the base file, the legs ran RED (X10 to X12 FAIL), the RED commit landed, then the edit was put back and committed GREEN. The gate order in git log is test then feat.

## Notes for the next plans

- **407-09 (render-pdf):** use the same refusal sentence and stamp prefix; lib/core/commitment-licence.cjs holds them as constants.
- **407-10 (commands):** a calling command that does not see a first line starting `commitment-licence: ` treats the run as exploration (design 4.7). Node writes `(node:...) ExperimentalWarning: SQLite` on stderr for a flagged run; compare stderr after dropping lines that start with `(node:` or `(Use \`node --trace-warnings`.
- **Vercel project for a commitment folder (UNVERIFIED, not tested against real Vercel):** `publish-ops link` writes `.vercel` only under exports/presentation. A first deploy of exports/commitment/<key>/presentation has no `.vercel` link, so `vercel --yes` may create a new project for that folder. The design does not rule which project a commitment deploy uses.
- **Tri-Polar:** the scripts run in the CLI and in a local Desktop Code-tab session. In the Desktop chat no script runs, so the export rule is advice only there; the commands in 407-10 carry that text.

## Known Stubs

None.

## Threat Flags

None. The new surface is the --commitment flag named in the plan threat register (T-407-32 to T-407-36); the mitigations are legs X5, X6, X1, X2, X11 and X13.

## TDD Gate Compliance

RED then GREEN for both tasks: 892e53fe9 (test) then 4a85a779b (feat); efb2e3b92 (test) then ad6eaccbf (feat). No refactor commit.

## Self-Check: PASSED

- FOUND: lib/core/commitment-licence.cjs, scripts/commitment-licence.cjs, tests/test-407-export-licence.cjs
- FOUND commits: 892e53fe9, 4a85a779b, efb2e3b92, ad6eaccbf
