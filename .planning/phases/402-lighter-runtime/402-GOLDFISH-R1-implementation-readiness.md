---
kind: goldfish report
phase: 402
round: 1
role: implementation readiness
target: 402-DESIGN.md r1
date: 2026-11-27
result: 2 Blockers, 9 Majors, 9 Minors
verdict: not ready; the 2 Blockers stop thin plans for Group A
---

# 402 Goldfish round 1: implementation readiness

## Blocker

**B1. Section 7.2 and slice 2.** The drop order names "menu, nudges, room table rows". scripts/session-start marks about 25 blocks with `ctx_mark` (room-state, opp-bank, proactive, learnings, other-rooms, nudges, recent-sessions, room-memory, readiness, update-notice, doctrine, and more). "binding" and "pending tension" are not block names in the file. The design does not say what happens when the 3 named drops still leave more than 9,000 characters. Fix: add a table that maps each kept block and each dropped block to its `ctx_mark` name, give the full drop order, and state the action when every droppable block is gone.

**B2. Section 7.1 and slice 1.** Three open choices. (a) The new `reason` is "the instruction the model receives", but no exact string is given. CR-06 (check-card-fire.cjs:862-864) says the host shows `reason` to the person as "Stop hook error: <reason>", so a model directive would show on screen (Part 12). (b) "blocks only on a literal fork line" can replace the ASCII-box glyph backstop or add to it. (c) "older than the current turn" can replace or keep the `TURN_FRESH_MS` 2-minute window (lib/core/card-fire-sidechannel.cjs:92). AC1.1, AC1.3 and AC1.4 can pass with opposite implementations. Fix: give the exact `reason` string with its CR-06 check, state "replace" or "add" for the glyph detector with one AC for a glyph-only turn, and define "current turn" against `TURN_FRESH_MS`.

## Major

**M1. Section 7.1, AC1.5.** The file comment (:968-975) records that 50 attempts caused fence exhaustion under 20x10 contention. tests/test-238-retry-counter-fence.cjs asserts exactly 200. The design sets 75 attempts and does not name test-238. Fix: add test-238 to the slice 1 gates, with a run count, and state the accepted exhaustion behaviour.

**M2. AC1.6.** The 7 records are in ~/.mindrian/card-fire-intercepts.log on one machine. The design does not say who extracts them, how the text is cleaned before commit, or which record is "the real fork". Fix: name the extraction step, the redaction rule and the record id that must block.

**M3. Section 12 against section 8 "Depends on".** Owner item 1 gates slice 5 only, but slice 3 writes the 23-name data file. Owner item 2 is not a dependency of slice 6. Owner item 3 is not a dependency of slice 4. Fix: add item 1 to slice 3, item 2 to slice 6 and item 3 to slice 4. (Note 2026-11-27: the owner accepted items 1 to 4 as recommended, so these gates are now open; the dependency lines are still added.)

**M4. Section 5.3 and slice 6.** Under CC-B or CC-C there is no slice 5. Slice 6 depends on 5, so AC6.1, AC6.2 and the CH-x branch never run. The verdict table names only slices 3 and 4. Fix: add one line per CC verdict for slices 6, 7 and 11, and make slice 6 depend on "5 or a CC-B/CC-C verdict".

**M5. Slice 7.** (a) AC7.1 runs every hook command, including npm-reconcile (150 s), async-artifact-auto-commit (git) and post-compact. No sandbox is stated. (b) AC7.4 "any defect the test finds ... is fixed in this slice" has no bounded file list. Fix: state the sandbox (mkdtemp HOME, temp git repo, no network, per-hook timeout) and list the skip set. Move any found defect to a new plan with its own file list.

**M6. Slices 8 to 10 against section 7.** The 400.5 plan 02 core is designed for UserPromptSubmit. Its interface, the per-event envelope (Stop `decision: block`, PostToolUse and SessionStart `hookSpecificOutput`) and the "first `continue: false` wins" rule were not checked against the K4 envelope, which has no `continue` key. The timeout of each merged row is not stated (sessionstart-coordinator 40 s, check-pending 3 s). Fix: give the timeout of each merged row, the merge rule for each event, and name the 400.5 function signatures that the slices call.

**M7. AC8.5 and slices 9 and 10.** "Move by the stated counts" has no counts. tests/test-389-hook-unwire.cjs pins per event, including `PostToolUse:Write` 7 and `UserPromptSubmit` 7, and 400.5 plan 02 moves the same file. Fix: give the after value for each event (total 41 to 29 if only 402 moves it; Write 7 to 2, Stop 5 to 3, SessionStart 9 to 4) and the base after 400.5.

**M8. AC9.3.** recompile-room-references.cjs takes 1 section, and each call has its own 0.4 s timeout (on-stop:412-420). The 2 memory-lifecycle calls are different subcommands (`stop`, `read-voice-tail`, :344 and :353). Neither script is in the section 9 file table, and no new CLI shape is given. Fix: add both scripts to the file table and give the new argv form and the timeout rule.

**M9. Slice 11, AC11.1.** The plan, not the design, chooses the flagged skills. Fix: put the list of candidate skills, with each job sentence, in the design, or state the selection rule as a test that a script can run.

## Minor

- m1. Section 4 item 1 says slice 3 "can land early"; section 8 puts slice 3 in Group B behind SP9. State which rule holds.
- m2. The hot budget of 36,000 B (about 9,000 tokens) is above doctor `TOTAL_SURFACE_TOKEN_BUDGET` 8,000 (mcp-surface-module.cjs:89). The hot eager size is 7,846 tokens, so `framework_play` can trip the WARN. Align the 2 numbers or state the intent.
- m3. AC4.2 puts the floor WARN in mcp-surface; section 4.1 says the capability-ledger organ reads `claude --version`. Name the owning module and the fixture seam.
- m4. Rollback R-A needs "one constant" in test-114; AC5.2 does not require it. Add it to AC5.2.
- m5. No branch is named for Groups B and C, or for tests/run-all-402.sh across the branches. Name the branch per group.
- m6. The slice 3 gate "400.5 not in the middle of an edit" cannot be checked. Replace it with a git check.
- m7. AC11.3 says 8 `false` skills; RESEARCH section 10 names 7. List all 8.
- m8. AC5.4 to AC5.6 do not give the transcript read command (`api-request-shape`). Give the command.
- m9. Slice 11 says "B (last)", but Group C can land after it. State the order.

## Report fields

- STATUS: DONE
- VERIFIED (by read): the design, CONTEXT and RESEARCH; hooks/hooks.json rows and timeouts; scripts/check-card-fire.cjs:20-80 and :850-984; the sidechannel `TURN_FRESH_MS`; the session-start `ctx_mark` list; on-stop:338-423; test-389 BEFORE; the test-238 exact-200 assert; mcp-surface-module.cjs:89; tests/fixtures/large-room/build-fixture.cjs exists; AC-114-03 in test-114-mcp-alwaysload.sh.
- UNVERIFIED: 400.1-RESEARCH sections, 401-405-PROGRAM.md, 405-DESIGN.md sections, docs/CLAUDE-SURFACE-MODEL.md and the 400.5 dispatcher interface were not read (the section 13 reading list was read in part). No test was run.
- RISKS: B2 and M1 can put ceremony on screen or make test-238 flaky in the Group A merge. M6 and M7 make Group C depend on an interface that nobody has checked.
- NEXT: fix B1 and B2 in DESIGN r2 before the Group A plans are written; then resolve M3 and M4.
