---
phase: 367-newborn-room-graph-connected-no-repair
plan: 08
subsystem: runner
tags: [or-1, card-answers, confirmNode, gate-skip, ac4, ac7]
requires:
  - "367-04 (room-key.cjs, private-key-file.cjs, the spool writer)"
  - "367-05 and 367-06 (scripts/graph-catchup.cjs, takeWriteLock)"
provides:
  - "navigation.findRaisedGatesByCard(db, header, labels), a pure read"
  - "the card leg of scripts/graph-catchup.cjs: one confirmed decision per host-attested card answer"
affects:
  - "plan 367-09 (the canon amendment for OR-1)"
  - "plan 367-10 (the doctor counts pending spool files)"
tech-stack:
  added: []
  patterns: ["read-only schema probe before the write door", "write + confirm in one withRoomTx under write.lock"]
key-files:
  created: []
  modified:
    - lib/core/navigation/room-projection.cjs
    - lib/core/navigation.cjs
    - scripts/graph-catchup.cjs
    - tests/test-367-card-ledger.cjs
decisions:
  - "S0 finding 3 applied: before the gate comparison the runner removes one trailing ' (Recommended)' from each card label; the question text is never matched; the stored chosen value keeps the suffix."
  - "An audit-event failure of confirmNode (event_log_failed thrown inside the composed transaction) counts as cards_failed with the file kept, the same as an ok:false refusal (design 6 drain step 5)."
  - "A spool record also needs a valid shape (types of every field, parseable answered_at) before the mac check; a bad shape counts cards_rejected and stays."
metrics:
  duration: "about 45 min"
  completed: 2026-11-27
  tasks: 2
  files: 4
---

# Phase 367 Plan 08: the runner's card leg Summary

OR-1 is now graph data: the catch-up runner turns each valid, host-attested spool file of a room into exactly one `decision:card:<tool_use_id>:<q_index>` node, written as proposed and promoted to confirmed through navigation.confirmNode (resolveByUser, reason `card_answered:<tool_use_id>`) in one transaction under write.lock, with the gate skip, the 10-minute wait, the legacy guard and replay safety.

BASE = dd6c3d833bd96fcdc73d1232a95676b4d3b2cd1a (after the 367-04 SUMMARY commit).

## Owner answers in force

- 367-OWNER-RULINGS-2026-11-27.md ruling 1: S0 done, so this plan was built now.
- Ruling 4 (S0 findings): the gate header matches verbatim; labels do not (the model adds ` (Recommended)`), so one trailing copy is removed before the comparison; the question text is never matched. The gate fixture shape (`posttooluse-askuserquestion-gate.json`, label `Option E (Recommended)`) is reproduced in legs D8 and D10 through the real hook.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| RED | drain legs G1-G3, D1-D18 | e31aeca19 | tests/test-367-card-ledger.cjs |
| 1 | findRaisedGatesByCard and its re-export | c1fba23df | lib/core/navigation/room-projection.cjs, lib/core/navigation.cjs |
| 2 | the card leg of the runner | 6c2cc32ef | scripts/graph-catchup.cjs, tests/test-367-card-ledger.cjs |

## Card-leg outcomes

- No spool folder or no file: complete, nothing opened.
- Read-only probe has no review_status column: deferred, legacy_schema (files kept, write door not opened). Probe or write door returns null: deferred, room_db_busy.
- Per file: bad shape, bad mac, foreign room_key, no key: cards_rejected, file kept. All matching gates anchored: unlink, cards_skipped. A match without an anchor and younger than 10 minutes: kept. Existing node id: unlink, no rewrite. Recorded: unlink after commit, cards_recorded. Refusal (ok false or event_log_failed): rolled back, file kept, cards_failed.
- write.lock held: deferred, write_lock_held; lock I/O error: failed, lock_io_error; SQLite busy or locked (errcode & 255 is 5 or 6): deferred, room_db_busy; any other throw: failed, index_failed. Each stops the card leg; the files leg still runs and the worse state wins.
- The card db handle is closed before the files leg opens its graph handle. No event type is added; ANSWERED_VIA_VALUES stays two values (D1 arm).

## Verification

- `node tests/test-367-card-ledger.cjs all`: 87 passed, 0 failed (K, H, G1-G3, D1-D18).
- `node tests/test-367-catchup-cli.cjs unit`: 37 passed, 0 failed.
- `grep -vE '^\s*(//|\*)' scripts/graph-catchup.cjs | grep -niE transcript`: no match.
- `node -e "...findRaisedGatesByCard==='function'"`: exit 0.
- `node scripts/check-substrate.cjs --diff`: 0 before each commit.

## Regression runs (base-red rule)

List: every file of `grep -l "room-projection\|readGateAnswerAnchor\|readOpenRaisedGates" tests/*.cjs` plus tests/test-353-filing-gate.cjs, tests/test-4002-rulings.cjs and tests/test-367-catchup-cli.cjs: test-353-filing-gate, test-367-catchup-cli, test-369-gate-hardening, test-369-gate-mirror, test-4002-rulings, test-av2-answered-via (6 files, run in this worktree before the edit and after, temp HOME, timeout 300 s each). BASE: 6 PASS. After 6c2cc32ef: 6 PASS. The failing set did not grow (it is empty).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Test scope] D18 checks the nodes table, not the whole schema**
- **Found during:** Task 2
- **Issue:** after a runner run on a legacy room.db, the file held new tables (edges, stakeholders, indexes, a view). The card leg never opened the write door (the nodes table keeps its 3 columns and has no review_status); the files leg of plan 367-05 creates those tables through lazygraph.openGraph.
- **Fix:** D18 asserts the nodes table SQL and columns are unchanged and that no review_status column exists. The files-leg behaviour is logged as D-367-06 in deferred-items.md (out of scope).
- **Commit:** 6c2cc32ef

**2. [Rule 2 - S0 finding] the ' (Recommended)' strip before the gate comparison**
- **Found during:** Task 2
- **Fix:** `_stripRecommended` removes one trailing ` (Recommended)` from each card label before `findRaisedGatesByCard`; D8, D9 and D10 use suffixed labels through the real hook.
- **Commit:** 6c2cc32ef

## Known Stubs

None.

## Threat Flags

None. The runner reads no transcript and takes no path from a tool argument (verify grep, D6, D7).

## Self-Check: PASSED

- FOUND: lib/core/navigation/room-projection.cjs (function findRaisedGatesByCard), lib/core/navigation.cjs (findRaisedGatesByCard), scripts/graph-catchup.cjs (card_answered:)
- FOUND commits: e31aeca19, c1fba23df, 6c2cc32ef
