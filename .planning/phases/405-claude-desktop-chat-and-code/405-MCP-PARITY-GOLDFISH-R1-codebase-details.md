---
kind: goldfish report
phase: 405 (OR-26 scope: MCP parity)
round: 1
role: codebase details, model fable
target: 405-MCP-PARITY-RESEARCH.md (R) and 405-MCP-PARITY-DESIGN.md (D)
date: 2026-11-27
result: 1 Blocker, 7 Majors, 7 Minors. No class count changes.
---

# MCP parity Goldfish round 1: codebase details

T = lib/mcp/tool-router.cjs.

## Result per task

1. Completeness (PROVEN): 76 tools and 105 router commands. The inventory misses none and lists none that is absent from the code. Enums: T:349-539, T:1691. Core tools: 37 `registerTool` calls in lib/mcp/tools. Eureka: 24 names plus eureka_critic (T:2444). App tools: app-views.cjs:326, :354, :385.
2. Write handlers read: artifact_file, claim_write, claim_verify, graph_write, memory_event, question_set, identity_write, room_create, room_startup, room_bind, chain_run, research_run, and the routers meeting, room_content, export; gate_answer in part. Every class holds, with the conditions in MA-1 and MA-2.
3. 26 router rows checked at the deciding line; all classes confirmed.
4. Surprising claims, all PROVEN: "Output filed" at pipeline-state.cjs:398 (the only writer is `write` :118-121 to pipeline-state.json; no test reads the string); causal commands: only commands/causal.md exists, the fallback map holds rooms-, scout-, act- (T:736-740); act-swarm line at T:2098, no execution follows; `requireValidAt`: the only non-test caller is lib/mcp/prompts.cjs:29, :126; snapshot: data/command-registry.json:3071-3077 is the only non-null `executable`; router writes: `resolveToolRoomDir` (T:139-148) never refuses.
5. Reuse targets exist: `writeClaimNode(db, params)` (navigation.cjs:255, typed-claim.cjs:135, accepts `extraProps`); `mintApprovalGate(server, ctx, sessionId, spec)` (approval-gate.cjs:44); meeting handler `({command, context, knowledge_type, claim_text}, extra)` (T:1769); lens sections at extraction-perspectives.md:42, :62, :81, :97, :120; `writeChainStateRecord` (chain-state.cjs:233); `requireValidAt(filingNode, opts)` (date-sync-gate.cjs:198).

## Blocker

**BL-1. D-3.4 step 4, AC M9.** Claim: the key `<meeting_id>:<segment_id>` makes a safe upsert. Code: the node id is a hash of `sessionId` plus `sourceSegment` (typed-claim.cjs:114-122, :217-219). D-3.3 step 4 lets the model split a conflict into 2 claims with 1 `segment_id`. Both get 1 node id, and the second write replaces the first. A retry under a new session id makes doubles. Fix: add a claim index to the key and state the same-session limit of M9.

## Major

- **MA-1. R-3, write rows (claim_write, graph_write, memory_event, artifact_file, claim_verify, question_set).** Claim: FULL, blocks none. Code: each refuses `write_path_disabled` unless the host is recognised (claim.cjs:85-93, :123; graph.cjs:232, :274; views.cjs:559; claim-verify.cjs:91; question.cjs:127; mcp-first-flag.cjs:131-140). Only the exact client name `claude-ai` maps to claude-desktop; Cowork is not listed (surface-detect.cjs:150-154). The client name of the merged chat through the bridge is UNVERIFIED. The router claim path has no such gate (T:1790-1799). Fix: add this condition to the rows, add a spike leg, and state in D-3 whether meeting-flow applies the gate.
- **MA-2. R-2.1, R-2.3, R-2.9.** Claim: FULL; "all 13 commands call a lib function in process". Code: analyze runs bash (room-ops-async.cjs:69); compute-state runs bash (state-ops.cjs:55); rooms-open needs bash and Python (room-open.cjs:171); graph-ops.cjs:113 runs bash in `buildGraph`. Fix: mark these rows "FULL, needs bash on the host" and add them to X8.
- **MA-3. D-3.4 step 6, AC M7.** `fileArtifact` also writes a node of type `claim`, epistemic type `conclusion`, per artifact (views.cjs:335-360). Each ticked nugget gives 2 claim nodes, plus 1 for the summary. Fix: state the counts in M7, or link the artifact node to the typed claim.
- **MA-4. D-3.3 step 6.** `mintApprovalGate` builds the card from header, kind, select mode and options only; it passes no `notice` (approval-gate.cjs:82-89). A throw in `resolve` returns a bare `approval_failed` after the gate is spent (:75-79). The precedent does not file in `resolve`: it stores the approval and needs `op file` (research.cjs:442-448). Fix: put the notice in `card.question` or extend the minter with its tests; make the filing function never throw; say that filing inside `resolve` is new.
- **MA-5. R-10 RISK-1 and A5 are incomplete.** generate-personas preview writes personas/ through the read resolution (T:1270; persona-ops.cjs:495-501). eureka-portfolio writes the seen marker (T:510). room_state uses `resolveMcpSessionRoom` (T:1066), so an unbound compute-state can write STATE.md to the registry active room. Fix: add the 3 items to RISK-1 and correct A5.
- **MA-6. D-5.1 pins.** The T:1572 description is in 3 fixtures: tests/fixtures/267/wire-snapshot-zod3.json, wire-snapshot-zod4.json, tests/fixtures/384-s7-tools-list-golden.json; P0 lists none. tests/test-270-tool-schema-budget.cjs:535-536 pins toolCount 76 and totalDescBytes 37764; P0 moves the bytes. Tool count 76 and the 66 pin (test-205-surface-fence.cjs:139-140): no move. Job sentences (test-400-job-sentences.cjs:223, :306): no move. The new nested objects are plain `z.object`, which drops undeclared keys silently; D-3.6 needs strict objects. Fix: add the 3 fixtures and test-270 to P0, and name `z.strictObject` for row schemas.
- **MA-7. R-3 identity_write.** It writes ~/.mindrian-user.md with no write gate, no room and no card (identity.cjs:110-158). RISK-2 omits it. Fix: add it to RISK-2.

## Minor

- MI-1: line drift in R: T:835 is :833; T:2096 is :2098; T:1594-1595 is :1595-1596; T:1668-1670 is :1671-1673; T:1809-1814 is :1811-1816; T:1203 is :1205; brain shim :236 is :235.
- MI-2: R-8 note: the table holds 32 D rows and 7 H rows (the text says 37).
- MI-3: RISK-3 omits the orchestration description: act, act-chain and act-swarm "execute multi-step work" (T:2021). Add it to P0.
- MI-4: D-3.6 says a section must exist; `fileArtifact` creates the folder (views.cjs:278). Add the check in meeting-flow.
- MI-5: D-3.4 step 2 uses `relates_to`; D-3.2 has no such input. Sync edges need `opts.db` and `relatesTo` (date-sync-gate.cjs:186-196, :237-238). Add the input or delete the step.
- MI-6: `indexFiledArtifact` must run after the caller handle is closed (views.cjs:488-490). State the order.
- MI-7: find-bottlenecks is a pointer and still carries "Output filed" (T:1671-1674). Include it in the P0 test.

## Class counts

No change. 196 rows: FULL 84, PARTIAL 38, REFERENCE-ONLY 65, NOT-APPLICABLE 9. MA-1 and MA-2 add conditions to FULL rows; they do not move a class until the spike result is known.

## Report fields

- STATUS: DONE
- UNVERIFIED: gate_answer body (grep only); whether `rebuildGraph` reaches the bash call at graph-ops.cjs:113; the client name of the merged chat; test-257 scope (GUESS); Eureka, brain shim and theo-context rows beyond name and count.
- RISKS: BL-1 loses claims without an error. MA-1 can make every chat write refuse. MA-2 can break 3 FULL rows on Windows Desktop. MA-6 makes P0 fail the suite if the fixtures are not updated.
- NEXT: resolve BL-1 and MA-1 to MA-7, then add the client-name leg to the slice 0 spike.
