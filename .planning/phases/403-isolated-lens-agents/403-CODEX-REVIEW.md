# Phase 403 independent code review

This review covers Plan A only. Findings are sorted by severity. No build test or host probe was run.

## Blocker

None found.

## Major

None found in Plan A.

## Minor

### m1. The A3b plan must update the stale persona pointer outside its file list

PROVEN: A3b inserts `omitClaudeMd: true` at line 15 of `agents/persona-analyst.md` (`403-DESIGN.md:212`). The design also records that `tests/test-4002-review-lists.cjs:92` points to line 58, which then becomes line 59, but says A3b must not edit that test (`403-DESIGN.md:213`). The test only checks file existence at its line 290, so it will not expose the stale pointer.

Fix: add a handoff task to update the pointer when Phase 400.2 owns that test, and record completion before A3b closes.

### m2. S7 test pins depend on the final F1 form

PROVEN: A2 edits S7 relative to the post-F1 text and explicitly branches on whether F1 removed the byte comparison (`403-DESIGN.md:175-180`). It keeps the baseline and job-key checks. The design correctly requires the plan to read the post-F1 test first (`:179`). The final test edits cannot be confirmed until F1 is on main. This is a stated dependency, not a design defect.

Fix: make the first A2 plan step record the actual post-F1 S7 form and apply only the matching branch.

### m3. `omitClaudeMd` positions match the current agent files

PROVEN: The seven positions are line 9, 9, 9, 15, 11, 11, and 22 after the listed last host-read list items (`403-DESIGN.md:143-155`). Research records the same current positions and notes that F1 is not yet on this tree (`403-RESEARCH.md`, R-24). The design correctly conditions execution on F1 and states that the plan must read the files again (`403-DESIGN.md:155`).

Fix: retain the post-F1 position check in the build plan and fail if the key is not immediately after the last host-read list item.

### m4. The probe distinguishes scratch bytes from personal file sizes

PROVEN: P2 defines `bytes_removed_per_spawn` as the scratch canary delta, limited to canary files (`403-DESIGN.md:124-128`). Owner file sizes are shown only in the conversation and are barred from tracked files (`:130-135`). The ledger stores the bounded scratch delta (`:173,181`). The probe therefore does not write a personal file size into a tracked file. The host probe itself remains unrun.

Fix: preserve the separate scratch and owner values in the implementation and ledger sentence.

### m5. Thin plans need no new decision

PROVEN: The design closes O1 to O3 as owner rulings (`403-CONTEXT.md:78-82`) and declares no open owner items after r3 (`403-DESIGN.md:64`). Probe outcomes select stated cases and stop conditions (`:116-139`); the A3a owner notice is explicitly not a new decision (`:209-214`). Thus a planner can write thin plans from the design without asking for a new product decision, after the stated F1 and 400.2.1 dependencies are met.

Fix: keep each plan limited to the stated steps, file list, and conditional branches.

## Verdict

**403: READY WITH CHANGES.** Keep the stale pointer handoff visible in A3b. Build Plan A after F1, and pin S7 from the actual post-F1 file.

STATUS: DONE
CHANGED: `.planning/phases/403-isolated-lens-agents/403-CODEX-REVIEW.md` only.
VERIFIED: Read the design, context, research, both prior reviews, and relevant test and agent-file evidence by inspection. No tests or host probes were run.
UNVERIFIED: The K5 host probe; the final S7 form after F1; whether the host accepts the final frontmatter; test outcomes; whether the 400.2 owner updates its stale pointer.
RISKS: A3b can leave a stale source pointer in the 400.2 review test. The S7 edit can be wrong if the plan does not inspect the post-F1 form first.
NEXT: Plan A after F1, record the S7 branch, and assign the pointer update to the 400.2 owner before A3b closes.
