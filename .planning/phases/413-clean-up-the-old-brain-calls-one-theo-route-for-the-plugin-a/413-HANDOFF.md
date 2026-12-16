---
phase: 413
kind: handoff
date: 2026-12-17
base: BASE_413 = d7cea321f38927bd54ce526212ae1e01bbebcfc1
stopped_by: orchestrator change, owner ruling 2026-12-17 "the release cut ships without 413"
---

# Phase 413 handoff (stopped inside 413-01)

## State

- 413-01 is not complete. Tasks 1, 2, 3 and 5 are done in commit faa96e7ce. Task 6 (ledger review) was decided as an orchestrator decision under owner ruling 2026-12-16 (reason: every row has a decision from DESIGN r6 or a read of the hit; the 2 delete rows follow OR-413-9 and DES-5, which exist).
- Task 4 is half done: tests/fixtures/413/method-context-replies.json exists (derived from code). The S1 live recording is OPEN.
- 413-02 to 413-11: not started. No shipped file changed (`git diff --stat d7cea321f..faa96e7ce -- lib scripts hooks ui data agents skills commands` is empty).
- run-all-413.sh is not in scripts/release-lib/suite-gate.sh (413-11 adds it). Its one leg runs `--expect-w0` and exits 0.

## Resume point (exact)

1. Record S1 (human action): through the plugin shim call `mcp__plugin_mos_mindrian-brain__brain_search` with `{query: "reverse salient", topK: 12}` (a method-name query, no room text). Save the raw reply to tests/fixtures/413/brain-search-reply.json. Then run `NODE_ENV=test node tests/test-413-one-route.cjs --leg S1`: it stays red until W3a (the face mod still calls mcp__theo__search). Leg S1 reads either an MCP reply `{content:[{type:'text',text}]}` or the parsed object, or `{reply: ...}`.
2. Commit the fixture: `test(413-01): S1 live brain_search fixture`.
3. Write 413-01-SUMMARY.md (commits faa96e7ce and the fixture commit; deviations below).
4. Check 414-07: `ls .planning/phases/414-*/414-07-SUMMARY.md`. 413-SPANS.md says `414-07 landed: no` at BASE_413, so 413-02 re-runs the ledger grep on the 4 shared files first.
5. Start 413-02 only after the owner puts 413 back in a cut.

## Deviations already taken in 413-01 (for the SUMMARY)

- Leg E1 (wave W2e) added: DESIGN Section 4 had no leg for C5, but 413-07 runs `--wave W2e`.
- H1 W0 state is green, not red: quick 261215-q02 already makes the hook log 1 `proceeded` line for a shim email payload. H1s (switch true) and H3 are the red W1c legs.
- H1 does not assert the queue row: the hook writes a queue row only for a bound room with room.db; the leg runs with no room.
- N2 has no lexicon-term case (no bound fixture room in the main group); email, a titled name and Nested Hierarchies are covered.
- G4: the DESIGN grep prints `ui/mindrian-workspace-mod/scripts/gate-probe.cjs` and not the 2 named dev tools (they use fetch). G4 passes when the output is a subset of {build-brain-census, probe-brain-contract, gate-probe}; W0 state green (413-SPANS.md).
- Task order: Task 5 ran before the S1 part of Task 4, so the legs exist while S1 waits.
- 4 span anchors reworded (413-SPANS.md header); every anchor found.

## Baseline facts at HEAD faa96e7ce (equal to BASE_413 for shipped code)

- run-all-196 exit 0; run-all-239 exit 0; run-all-3692 exit 1 with 13 FAILED legs (web-lines, w1-closure, 3692-closure, 260906-fda, 221-envelopes, research-corpus, rs-fetcher academic/patents/industry, 363 corpus honesty, 214 online fence, mux card before answer, no new dependency). All 11 test-file legs also fail in a worktree at d7cea321f (pre-existing; test-3692-closure timed out there); the no-new-dependency leg compares with the 369.2 phase start, and this lane added no dependency.
- run-all-366 exit 1 (test-374-descriptions and run-all-374; test-374-descriptions also fails at d7cea321f). run-all-411 exit 1 only on test-3692-theo-verdict V6 (hook p95 633 ms under load from parallel runs); alone at HEAD it passes 26/0, and it passes at d7cea321f. Timing flake, not a 413 change.
- run-all-412, 369.26, 380, 401 were not run (the baseline was stopped at the orchestrator change).
- doctor --acceptance: 24/25; the 1 failure is verify-release-clean-tree (tracked drift in .planning/.mindrian/last-cascade.json and .planning/cuts/414-415/SESSIONS.md, both not from this lane).
- Folder-scan tests pass with the new 413 files: test-366-runner-retired, test-389-stale-text, test-369-289-precondition, test-360-tripwire, test-411-larry-text, test-4002-review-lists, test-366-suite-gate.
