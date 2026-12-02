---
kind: goldfish report
phase: 405 (OR-26 scope: MCP parity)
round: 1
role: architecture and design critic, model fable
target: 405-MCP-PARITY-DESIGN.md
date: 2026-11-27
result: 1 Blocker, 8 Majors, 7 Minors (status PARTIAL: the 15-row random class check was not done)
---

# MCP parity Goldfish round 1: design

Short names: PD = 405-MCP-PARITY-DESIGN.md; D405 = 405-DESIGN.md; T = lib/mcp/tool-router.cjs; PS = lib/mcp/pipeline-state.cjs; V = lib/mcp/tools/views.cjs; AG = lib/mcp/approval-gate.cjs; FM = commands/file-meeting.md.

## Blocker

**B1. PD 4.3, 5, 6 note 3. Router writes that bypass the registered-rooms rule have no slice.** These branches write through the read resolution `resolveToolRoomDir` (T:139): compute-state T:1082, graph-index T:1338, graph-rebuild T:1344, `recordStep` T:1595 and T:1642, `initChain` T:2057, :2075, :2087. The slice 2 wrapper list holds only tool-router.cjs:115 (D405:105). PD:247 only asks for a check. P0 keeps `recordStep` on all 28 rows. The design fails OR-11 ("every place") and OR-26 (c). Fix: add one slice, before P0, that sends each listed branch through `authorizeMcpWriteRoom`, with one AC for each branch.

## Major

- **M1. PD X3. Part 8 for theo-context in the chat has no owner slice and no test.** The control is one text line plus "slice 10's review lists play_method and play_sort" (PD:258). D405:224 does not name these tools; its pass rule checks only the class value. M10 tests that meeting-flow.cjs has no network module, which is not the risk: the chat model holds the transcript for 8 or more turns with theo-context loaded. Fix: add a slice that classes all 16 tools, names the free-text tools as forbidden during a meeting run in every step answer, and adds one live leg.
- **M2. PD 3.2, 3.3, 5.1. The design adds a second step engine and does not answer OR-27.** `op` plus meeting-run-store.cjs duplicates the server-held state of `framework_play` and `player_step` (D405:517). OR-27 puts a basket inside the method card; PD:8 does not bind OR-27, and the basket goes to a separate decision card. No second selection brain was found. Fix: state why file-meeting is not a method under OR-27, or run the steps on the player with one shared store.
- **M3. PD 3.3 steps 3 to 5, 3.5. "Five lenses, one reader" is honest in the three lines, but the lens evidence is not.** `perspective` is a label that the model sets itself. Pass 2 sees pass 1. The reasoning line still shows "via <lenses>" (FM:709-715), which reads as agreement of independent readers (FM:641-643). The final `merge` accepts rows from the model with no check against the kept lens rows, so the five `chain_state` records can differ from the claims. Fix: refuse a final row whose `segment_id` is not in the kept rows, and put "one reader" on each line that the person sees.
- **M4. PD 3.2, 3.3, X4. The design is not the simplest, and the size risk has no second route.** The server uses the transcript only for the word count (PD:84); the claim key is `<meeting_id>:<segment_id>` (PD:104). The `path` route needs a file already in the room; a chat attachment is not there. The model emits each claim about 4 times. Fix: drop the transcript argument (send a word count and a hash), and let `basket` send segment ids so the server builds nuggets from the kept rows.
- **M5. PD 4.3, P0. The honesty fix is not complete.** PS:409 prints "Pipeline complete". PS:416 prints `tool -> output_path` for files that do not exist. `recordStep` stores that path. T:2090 keeps the header "Autonomous Swarm Execution". The "will execute" line is at T:2098. The `meeting` description (T:1757) will be false after P1 and is not in 5.1. The 26 rows with outcome b keep the full command text with no "not run here" line until the rollout (T:1584, T:1673). Fix: P0 adds one no-run banner to every `buildContext` answer, fixes these strings, and adds a grep AC for each.
- **M6. PD 3.4 step 6, M7. The direct call of `fileArtifact` skips the door and makes double claim nodes.** The handler owns `writePathRefusal` (V:559), the write probe (V:576), `roomId` (V:586), the index and `partial` (V:594-597). Slice 3 scopes `write_keys` to artifact_file (D405:155-159). `fileArtifact` mints its own `claim` node for each file (V:337-360), so each ticked nugget gives 2 claim nodes where the terminal gives 1. Fix: extract one shared function that the handler and the flow call, pass the meeting claim id as `evidenceNodeIds`, and state node counts in M7.
- **M7. PD 3.3 step 6, 3.5, M8. The card promise and the gate code disagree.** An approve needs a ticked approving id (AG:53, AG:72). With `file_nothing` or 0 ticks no claim is saved. PD:118 says unticked claims are saved "as in the terminal" (FM:681-706 saves all before the basket). A throw in `resolve` returns `approval_failed` with no receipt after the gate is spent (AG:75-79). Fix: add an approving option "save claims only", show the claim count on the card, and make the filing function return a receipt for every item and never throw.
- **M8. PD 4.** The three card-free writes (T:1187-1254, RISK-2) have no row. Fix: add three rows with an outcome and a slice, or a stated reason.

## Minor

- m1 (PD 6): P0 waits for slices 2a and 2 only because of one shared file; the string fixes touch other lines. Split P0a (strings) and run it first.
- m2 (PD 4.1): weak d reasons: rooms-close and rooms-archive ("low value"); think-hats and hat-briefing (OR-24 moves cards to shape objects, it gives no chat run); view_compile deck, insights, diagrams (no reason). 53 pointer rows are consistent with OR-26 when each reason is a blocker, not a priority. Replace each weak reason with the technical blocker or change the outcome.
- m3 (PD P3): `export snapshot` is a second caller of the dispatcher and spawns a process on a chat process; D405:216 has no row for it. Use outcome a (pointer to chain_run) or add the threat-model row.
- m4 (PD 3.3 step 6): the model supplies `when`; the date rule expects the answer of the person (date-sync-gate.cjs:194). Show the date on the card.
- m5 (PD 3.3, X5): `run_id` is lost on a restart; the record ids are `chain:<run_id>:...` (chain-state.cjs:270). Derive `meeting_id` from the transcript hash and the date.
- m6 (PD X2): the gate lives 30 minutes (gate-ledger.cjs:32). State the expiry rule for a long basket.
- m7: the Part 11 shape declaration of `meeting` is open. Decide it in P1.

## Report fields

- STATUS: PARTIAL
- VERIFIED (read in code): counts 65 = 11+26+3+23+2; 38 = 4+3+1+30+0; 28 = 15+13, both handlers call `formatPipelineContext` (T:1596, T:1643; PS:398). Nothing lands before the card in the design: `requireValidAt` without `db` writes nothing (date-sync-gate.cjs:198-246); `resolve` runs only on approve (AG:66-79); the gate kind is `material_step` (AG:102). `tier` and `produced_by` accept any string (chain-state.cjs:291-292). The review contract refuses only review artifacts (V:175-186); a missing section is created (V:278). `formatSuggestedNext` ignores the rationale (T:679-685).
- UNVERIFIED: 404-DESIGN.md, 402-DESIGN.md, D405 3.12.1 and 3.12.3 to 3.12.5, references/meeting/*.md, research.cjs:420-460 not read; no test run; the tool-argument size limit not measured.
- RISKS: B1 leaves writes into unregistered rooms after slice 2. M6 gives chat rooms a different graph from terminal rooms. M1 leaves Part 8 in the chat on instruction text only.
- NEXT: resolve B1 and M1 to M8; send M2 (the reading of OR-27 for file-meeting) to the owner if the design contests it.
