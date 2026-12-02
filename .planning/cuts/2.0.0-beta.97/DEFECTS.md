# Cut 1 (2.0.0-beta.97) defect ledger

Status: first version, 2026-11-28, for review. It records what happened. It changes no workflow, and it keeps review depth as it is until the Phase 405 round-by-round audit shows which rounds found consequential issues.

Sources: the staging branch history (126 commits ahead of the previous release), the release logs, and the review records of Phase 400.5. Commit ids are short ids on the staging branch.

## Counting rules

- A defect counts once. Several instances of one cause are one row with an instance count.
- "Verified" means the check failed, a fix landed, and the check passed afterwards. A defect with no such trail is not listed here.
- Stale receipts, aborted release attempts and incidents are process rework. They are in section D and are not counted as defects.
- "Merge-window dry run" means one run of the existing gate scripts (the phase runners, the 366 suite, the release dry run) on the staging tip after each merge window.

## A. Verified defects found during the cut

| ID | Defect | First found | Earliest automated check that could have caught it | Fix or evidence | Reached a released build | Merge-window dry run could have caught it |
|---|---|---|---|---|---|---|
| D1 | Test pins left stale by a later accepted change (5 instances: A8 pin after the Part 8 guard arm, K6 and K8 pins, MOAT-05 anchor, test-346 arm 12, comment-line pins after F1) | Staging gates, 11-28 | The same phase runners run at the merge of the lane that moved the text. The 404 lane gate list left out the 400.4 and 400 runners | 7ea8a406f, 4dddb97ed, 5e6194640, b26d1a866, f6088ba98 | No | Yes, by construction: each pin is held by an existing runner |
| D2 | Test leg G8 of the recipe step reader contradicted its design (an RC4 failure implies RC1) | Lane test, Phase 404-00 | The lane's own test | Expectation corrected in the 404 lane (commit not located in this pass) | No | Not needed: caught inside the lane |
| D3 | The argument parser swallowed the flag that follows a flag with no value | Lane review, Phase 404-00 | A test leg for adjacent flags. None existed | 5bf966eb2 (adds leg G17) | No | Not needed: caught inside the lane |
| D4 | The add-only schema alias guard scanned removed lines and refused a deletion commit | Commit hook in the 401 lane | The guard's own test with a deletion fixture. None existed | Fixed in the 401 lane, merged in 73f6e05df; the pin moved 202 to 199 | No | Not needed: caught inside the lane |
| D5 | The live load harness counted debug lines that echo the hook output as cancels (false FAIL on the smoke run) | Live smoke run, Phase 400.5-05 | A harness self-test with an echoed hook line. None existed | bcf9502d4 (adds the self-test leg) | Test tool in the repository only | Not needed: found by the load test itself |
| D6 | The recipe table test named the path of a file that Part B creates, and the require integrity gate flagged it | Isolated run of the 366 suite on the staging tip, before the release | check-require-integrity, leg I3 of the 366 suite | 6c304d2f3 | No | Yes, verified: the same suite failed in an isolated run before the release |
| D7 | Two stub-name tests (retire-brief Test 6, session-report Test 5) flagged three files that name the stub paths on purpose (tool grants table, the boundary shell-text pin, the measure tool). Each came from a different lane, so no lane gate saw the combination | Release attempt 1, suite gate, real environment | The two tests themselves, run on the merged tip | dd52349c7 | No | Not verified: an isolated 366 run at 793479c25 did not list these two. The cause of the difference is not established |
| D8 | The ICM ruling eval record was stamped beta.94, which is 3 betas behind the cut version (limit 2) | Release attempt 2, pre-tag doctor | Doctor point icm-ruling-eval-fresh evaluated against the next version | 0afea7927 | No | No with today's tools: the dry run does not run the pre-tag doctor. It needs a preview mode |

Count: 8 defect rows, 12 fixes behind them (5 for D1, 1 each for D2 to D8). None reached a released build as far as is known today.

## B. Defects inherited from beta.95 and fixed in this cut (not counted above)

Source: the CHANGELOG "Fixed" entries of beta.97. They were found before this cut by owner live runs and audits.

1. A decision card could block a turn by mistake (Phase 402 card-fire).
2. Commands put a person's text on a shell command line (the boundary fixes, F7, F8, F10, F17 and the file-flag read rule).
3. The host read only part of the settings block at the top of 253 files (F1 frontmatter split).
4. Deep persona items listed as Known in beta.93 (Phase 400.2.1).

## C. Findings of plan review (Phase 400.5 only)

- Goldfish round 2: 34 distinct finding ids. Round 3: 5. Rounds 1 and 4 use another id format and are not counted here.
- Recurrence between rounds was not checked, so the 39 may include repeats.
- Phase 405 and Phase 406 review rounds are not audited yet. That audit is open.

## D. Process rework (not defects)

- Real-room receipts: 3 runs for this cut (bc47880d3, dd52349c7, 0afea7927), plus 1 invocation that failed because a placeholder name was left in the command. HEAD moved after a receipt 3 times (ledger rebuild, the stub-name test fix, the eval refresh).
- Release attempts: 3. Attempt 1 stopped at the suite gate before any change. Attempt 2 stopped at the pre-tag doctor after the version bump and rolled it back. Attempt 3 completed.
- Required release steps run in order, not rework: Theo apply, canon snapshot refresh, ledger rebuild.
- Permission and relay stops: the Theo apply was denied once before the owner's explicit order; one relayed order was declined by a parallel session.
- Environment steps for the face mod typecheck: one interactive load and one `npm ci --ignore-scripts`. This was an environment gap, not a code defect.
- Repeated stop-hook replies: 99 calls with an unchanged answer in the whole cut scope (about 1.7 percent of cache reads).
- Incident: an early live check in Phase 401-03a ran with the real home folder and overwrote two generated snapshot files of a real room. It was excluded and reported, and later runs used temporary homes.
- Builds that ended without a report (Phase 404 plan 04 first run), and a lane session left running for 3 hours after its report (Larry P5).

## E. The four late findings and what a merge-window dry run would have caught

The earlier summary named four late findings as catchable. Checked against the evidence:

| Late finding | Ledger row | Catchable by a merge-window dry run |
|---|---|---|
| Recipe table test path | D6 | Yes, verified |
| Stub-name test, retire-brief | D7 | Not verified |
| Stub-name test, session-report | D7 | Not verified (same cause) |
| Eval record lag | D8 | No: needs a pre-tag doctor preview that the dry run does not have |

The 366 environment gaps (typecheck, installed layout, screenshot harness) were environment steps, not defects, and are in section D.

## F. After the release (beta.97 outcomes)

Not yet measured.

- Observation window: starts at the release on 2026-11-28. The end date is set when the outcomes are reviewed.
- At review, add one row per defect reported against beta.97: what broke, which stage should have caught it, and which check would have.
- Until then every row above says "no" under "Reached a released build" only for defects already known.
