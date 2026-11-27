---
kind: goldfish report
phase: 405 (OR-26 scope: MCP parity)
round: 1
role: simplicity and scope (egm zoom-out), model fable
target: 405-MCP-PARITY-DESIGN.md with 405-MCP-PARITY-RESEARCH.md
date: 2026-11-27
result: 1 Blocker, 8 Majors, 6 Minors
---

# MCP parity Goldfish round 1: zoom-out

## Blocker

**B1. Section 6 (order), 5.1. Cut 2 grows without limit.** The design puts P0, P1, P2, P3 and P4 into the 405 foundation order. That adds 5 slices, 11 new files, about 14 changed files and 1 live leg on 2 operating systems (M14) to Cut 2. P2 depends on spike SP6, and the design builds no fallback if SP6 = B. Cut 2 then cannot close, or the first named case of OR-26 fails. Fix: put only P0 in Cut 2 and make the meeting flow its own phase 405.1 for Cut 3.

## Major

- **M1 (3.2, 3.3, 5.1, P1). The run store is not necessary.** `meeting-run-store.cjs` holds rows that the conversation already holds (the design says so in X5). It adds a time limit, caps, restart loss, a `status` op and a cross-conversation risk. The final rows go to the server again at `merge`. No store exists to reuse. Fix: make the flow stateless: one op returns the step text and one `basket` op takes all rows (each row has `perspective`), validates, merges and mints the card.
- **M2 (5, P1, P2). P1 alone has no value.** P1 writes nothing, so a person still gets method text and no filing. P2 cannot ship in the chat without the click-proof card (slice 4b) and the F.8 shape (slice 12). Fix: merge P1 and P2 into one slice that starts after slices 4b and 12.
- **M3 (5 P4, 6). Wrong cut.** P4 depends on 404 S4, which is stage I (Cut 4). Lane L7 also puts slice 13 after Cut 2. Fix: move P4 to Cut 4 with 404 S5. (Note: 404 r2 removed S4; re-check the dependency.)
- **M4 (4.1 export snapshot, present; P3). A slice for a job that a tool already does.** The research says chain_run can already run `/mos:snapshot` through the registry join. `present` is UNVERIFIED. Fix: delete P3, answer `export snapshot` with a pointer to chain_run in P0, and keep `present` as outcome d.
- **M5 (4.1, 26 rows with outcome b). A promise with no size.** 404 S0 has not counted which frameworks have Theo steps. A row with no steps "stays d" with no date. Only 2 rows (the pilots) are in Cut 4. Fix: record each b row in `data/mcp-parity.json` with its fallback, and make the "done" table claim the 2 pilot rows only.
- **M6 (OR-26 c). RISK-1 and RISK-2 have no slice.** Router writes that skip the registered-rooms rule (compute-state, graph and reasoning writes, `recordStep`, `initChain`) and 3 room_content writes with no card are left as a note. OR-26 (c) binds every tool to both rules. Fix: add these rows to 405 slice 2 and slice 4 by name, or list each with a reason in the parity file.
- **M7 (OR-26 d). No slice edits the E2E plan.** The plan file has no OR-26 line and its inputs stop at OR-22. Fix: add the plan edit as a named step of P0.
- **M8 (6, 402). The chat may not find `meeting`.** `meeting` is not on the hot list. The design only sends a request to 402. Fix: make the hot-list entry (or the SP9-a proof) a dependency of 405.1.

## Minor

- m1 (4.2): outcome d is over-counted. 6 rows (find-bottlenecks, whitespace, 3 eureka-, scout-hsi) and view_compile point to a chat tool that does the job. Split d into "pointer to a working chat tool" and "terminal only".
- m2: a pointer avoids work for `scientific-roadmap` (the plan file can go through artifact_file) and `rooms-close` ("low value" is not a reason). Give each a real reason or an outcome a.
- m3: a pointer is the right end state for the 23 Eureka engine tools, eureka-portfolio, export/publish/radar, the scout family, setup, models, dominant-designs, the deep research_run, rooms-archive. No change.
- m4: P0 mixes a behaviour change with text fixes. `intelligence research` becomes a pointer on a chat process (RISK-6). Keep it in P0 as a separate acceptance row with its own test.
- m5: the 9 MCP prompts are not classed. The `file-meeting` prompt is the only caller of the date rule. Class the prompts in the parity file and update that prompt in 405.1.
- m6: the "will execute" line is at tool-router.cjs:2098, not :2096.

## Placement

| Slice | Cut | Reason |
|---|---|---|
| P0 honesty strings ("Output filed", T:1572, swarm line, causal fallback) | 2 | Cut 2 is the first cut that puts these tools in the chat; a false statement must not ship |
| P0 pointers, parity file, 2 tests, snapshot pointer, plan edit | 2 | small; the "lists with a stated reason" half of OR-26 |
| 405.1 meeting (P1 + P2, stateless) | 3 | needs 4b, 12, SP6, O-P1, O-P2, and the X2 and X4 answers |
| P3 | none | replaced by a pointer (M4) |
| P4 | 4 | depends on the 404 recipe path |
| 2 pilot recipe rows | 4 | 404 S5 |
| 27 other b rows | after Cut 4 | plan 404.1; honest after P0, so no loss to the ruling |
| P5 | none | only after O-P4 = yes |

Cost of the proposal: Cut 2 gains 1 slice, 3 new files and about 5 changed files. Cut 3 gains 1 phase (405.1). Cut 4 gains 1 slice.

## Report fields

- STATUS: DONE
- VERIFIED (grep): pipeline-state.cjs:398 holds "Output filed"; tool-router.cjs:2098 holds the swarm line; no run-store module exists in lib/; research.cjs calls `mintApprovalGate` 3 times; the E2E plan has no OR-26 text.
- UNVERIFIED: handler bodies not read; the chain_run card behaviour for snapshot; OR-4 wording; the size of a 40-row F.8 card (X2); the argument size limit of the bridge (X4).
- RISKS: the owner can expect file-meeting in Cut 2. A stateless basket call can exceed the bridge argument limit. A pointer to chain_run for snapshot can fail on Windows.
- NEXT: resolve B1 first: decide between 405.1 in Cut 3 and file-meeting in Cut 2, then revise sections 5 and 6.
