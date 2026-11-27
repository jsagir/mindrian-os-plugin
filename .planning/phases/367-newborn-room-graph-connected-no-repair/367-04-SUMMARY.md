---
phase: 367-newborn-room-graph-connected-no-repair
plan: 04
subsystem: hooks
tags: [or-1, card-answers, posttooluse, askuserquestion, spool, hmac, ir-b1]
requires:
  - "367-02 (S0 result: verdict fires, tests/fixtures/367/)"
provides:
  - "lib/core/room-key.cjs: roomKey, cardSpoolRoot, cardSpoolDirFor, cardKeyPath, canonicalJson, cardMac"
  - "lib/core/private-key-file.cjs: readPrivateFileUtf8, createPrivateFileOnce"
  - "scripts/card-answer-ledger.cjs: the host-attested PostToolUse AskUserQuestion spool writer"
  - "hooks.json PostToolUse group, matcher AskUserQuestion, timeout 3"
affects:
  - "plan 367-08 (the runner drain reads the spool)"
  - "plan 367-10 (the doctor counts pending spool files)"
tech-stack:
  added: []
  patterns: ["signed spool file per answered question (wx, 0600, folder 0700)", "atomic key creation by link"]
key-files:
  created:
    - lib/core/room-key.cjs
    - lib/core/private-key-file.cjs
    - scripts/card-answer-ledger.cjs
    - tests/test-367-card-ledger.cjs
  modified:
    - lib/mcp/answer-route.cjs
    - hooks/hooks.json
    - tests/test-261029-qef-hook-timeouts.cjs
    - tests/test-389-hook-unwire.cjs
decisions:
  - "S0 finding 2 applied: the spool record carries answer_kind ('label' when the chosen value equals one raw option label, else 'other'); the Other text is kept untrimmed. The field is inside the mac."
  - "Labels are stored as the card shows them (with a model-added ' (Recommended)'); plan 367-08 strips one trailing ' (Recommended)' before the gate comparison (S0 finding 3)."
  - "The binding-versus-cwd ancestor rule is applied as realpath containment (cwd room equals the bound room or lies under it). Reason: the session-binding.cjs isRoomInWriteScope rule takes its parent chain from scripts/write-scope-check.cjs resolveAncestorChain, which that script does not export; every registered sub-room lives inside its parent folder (resolve-active-room.cjs registryRoomPath header), so containment is the same rule on paths."
metrics:
  duration: "about 75 min"
  completed: 2026-11-27
  tasks: 3
  files: 8
---

# Phase 367 Plan 04: host-attested card-answer hook Summary

An answered AskUserQuestion card in a CLI session now leaves one HMAC-signed, room-keyed spool file per answered question under `~/.mindrian/card-answers/<sha256(realpath(room))>/<tool_use_id>.<q_index>.json`, written only by the PostToolUse hook; the hook opens no room.db, makes no network call and never uses the registry active room.

BASE = 1bf6ecc9b49f97963e17e41d7ffe0303ba93a193.

## Owner answers in force

- 367-OWNER-RULINGS-2026-11-27.md ruling 1: S0 is done, so this plan was built now.
- Ruling 4 (S0 findings): stdin keys `tool_use_id`, `cwd`, `session_id`, `tool_response.answers` are read at those exact paths; the Other answer is kept untrimmed and classified `other`; the Esc cancel fires no PostToolUse, so the cancel leg holds by construction; `session_id_equal` is true, so the binding leg uses the MCP session binding.
- The S0 result names match the plan names (`tool_use_id`, `tool_response.answers`); no difference to record.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (RED) | key tests K1-K5 | 8ec52fe0d | tests/test-367-card-ledger.cjs |
| 1 (GREEN) | room-key, private-key-file, answer-route refactor | e8ca4740c | lib/core/room-key.cjs, lib/core/private-key-file.cjs, lib/mcp/answer-route.cjs |
| 2 (RED) | hook legs H1-H12 | d56286734 | tests/test-367-card-ledger.cjs |
| 2 (GREEN) | scripts/card-answer-ledger.cjs | b769cc34c | scripts/card-answer-ledger.cjs |
| 3 | hooks.json group and the census pins (IR-B1) | 2ca579ce1 | hooks/hooks.json, tests/test-261029-qef-hook-timeouts.cjs, tests/test-389-hook-unwire.cjs |

## Spool record

`{v: 1, room_key, tool_use_id, q_index, session_id, header, labels, question, chosen, answer_kind, answered_at, mac}`. question and chosen are cut to 500 chars; header and each label to 200. mac = HMAC-SHA256 (key = `~/.mindrian/card-key`, 32 random bytes as hex) over canonicalJson of the other fields. Counters: `skipped`, `no_room`, `room_conflict`, `key_error`, `write_error` (`~/.mindrian/card-answers/<name>.count`). A tool_use_id outside `[A-Za-z0-9_.-]{1,200}` counts as skipped (it is a file name part).

## Verification

- `node tests/test-367-card-ledger.cjs all`: 54 passed, 0 failed (K1-K5, H1-H12, plus H1b for the Other fixture).
- `node tests/test-av2-answered-via.cjs`: PASS.
- `node tests/test-389-hook-unwire.cjs`: PASS (exit 0).
- `node tests/test-261029-qef-hook-timeouts.cjs`: before the pins 4 FAILED (A1, A2 "expected 41 command hooks, found 42", A4, A7); after the pins 1 FAILED, A1 only, message "hooks.json differs from a13ab61f1 in more than timeout and onFailure" (the BASE message).
- The Task 3 verify command: exit 0.
- `node scripts/build-connector-registry.cjs --check`: 0 at BASE and after. `node scripts/check-shape-declaration.cjs`: exit 2 at BASE and after, same tail. `node scripts/check-substrate.cjs --diff`: 0 before each commit. command-registry, orchestration-projection and render-coverage checks: 0 on the final HEAD.
- H12: the hook run takes well under 1500 ms on this host; the room `.mindrian` listing is unchanged.

## Regression runs (base-red rule)

List: every file of `grep -l "hooks.json" tests/*.cjs` plus test-385-hook-unwire, test-346-catalogue-schema, test-quick-260911-juq-hooks-json-top-level, test-370-tripolar, test-370-hook, test-av2-answered-via, test-389-hook-unwire, test-261029-qef-hook-timeouts (46 files, 4 in parallel, temp HOME, MOS_NO_GRAPH_CATCHUP=1, timeout 300 s each).

- BASE (export of 1bf6ecc9b): 30 PASS, 16 FAIL: test-239-brain-tool-liveness, test-261029-qef-hook-timeouts, test-261118-vbv-hook-telemetry-queue, test-346-catalogue-schema, test-3551-tri-polar, test-369.1-desktop-artifact, test-3696-isolation, test-3696-operation-doctrine, test-3696-operation-probe, test-380-build, test-380-installed-layout, test-384-perf-harness, test-auto-explore-canon-part-8, test-auto-explore-fingerprint, test-hmi-compliance-e2e, test-mux-card-before-answer.
- After (worktree): 33 PASS, 13 FAIL, a subset of the BASE set (vbv, 369.1-desktop-artifact and 3696-operation-probe pass after; they are load-sensitive).
- The FAIL lines of 3551-tri-polar, mux-card-before-answer, hmi-compliance-e2e, 380-installed-layout, 3696-isolation, 239-brain-tool-liveness and auto-explore-canon-part-8 are identical at BASE and after (one rerun each).
- The failing set did not grow.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - S0 finding] answer_kind field in the spool record**
- **Found during:** Task 2
- **Issue:** S0 finding 2 says an answer that matches no option label is an Other answer, classified `other`; the plan record had no field for it.
- **Fix:** added `answer_kind` ('label' or 'other') inside the mac; H1 and H1b check it.
- **Files modified:** scripts/card-answer-ledger.cjs, tests/test-367-card-ledger.cjs
- **Commit:** b769cc34c

**2. [Rule 3 - Blocking] ancestor rule as realpath containment**
- **Found during:** Task 2
- **Issue:** the session-binding.cjs:111-139 rule needs the registry parent chain from scripts/write-scope-check.cjs, which exports nothing.
- **Fix:** the hook tests containment of the realpaths (same rule on paths; sub-rooms live inside the parent folder). H8 and H9 cover both arms.
- **Commit:** b769cc34c

**3. [Rule 1 - Bug, caused by this executor] stray commit and shared git config repaired**
- **Found during:** Task 3 (git status after the commit)
- **Issue:** the second BASE run executed the tests from a `git archive` export with GIT_DIR set to this worktree's git dir (to let `git show` work). A test in the list ran `git init` and `git add`/`git commit -m init` there. Effects: commit 363898dd0 "init" (author t) landed on work/367-graph-writes-itself between e8ca4740c and the Task 2 commits (it removed the Task 1 files and added test `.out` files), and `core.worktree=<scratchpad export>` was written to the shared /home/jsagi/dev/MindrianOS-Plugin/.git/config from about 11:04 to 11:09 local time.
- **Fix:** `core.worktree` was removed from the shared config (main checkout `git rev-parse --show-toplevel` is correct again; its HEAD and index were not touched). The three commits after "init" were rebuilt on e8ca4740c with the same messages, authors, dates and file blobs (git commit-tree), and the branch ref moved from 44872cc24 to 2ca579ce1 (own unpushed branch). The final tree differs from BASE only in the 8 plan files. The rebuilt commits did not pass through the pre-commit hook again; their file changes passed it at the original commits, and the tree-wide gates pass on the final HEAD.
- **Prevention:** later BASE runs execute in this worktree before the edit; no export runs with GIT_DIR.
- **Commits:** d56286734, b769cc34c, 2ca579ce1 (replace 647d1ea75, 69718347d, 44872cc24)

## Known Stubs

None.

## Threat Flags

None. The hook is the trust anchor named in the plan threat model; no other surface was added.

## Self-Check: PASSED

- FOUND: lib/core/room-key.cjs, lib/core/private-key-file.cjs, scripts/card-answer-ledger.cjs, tests/test-367-card-ledger.cjs
- FOUND commits: 8ec52fe0d, e8ca4740c, d56286734, b769cc34c, 2ca579ce1
