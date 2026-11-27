---
kind: consolidated goldfish report
phase: 405 (OR-26 scope: MCP parity)
round: 1
date: 2026-11-27
target: 405-MCP-PARITY-DESIGN.md r1 (kept as 405-MCP-PARITY-DESIGN-r1.md) and 405-MCP-PARITY-RESEARCH.md
sources: 405-MCP-PARITY-GOLDFISH-R1-zoom-out.md (ZO: 1 Blocker, 8 Majors, 6 Minors), 405-MCP-PARITY-GOLDFISH-R1-design.md (DS: 1 Blocker, 8 Majors, 7 Minors; status PARTIAL), 405-MCP-PARITY-GOLDFISH-R1-codebase-details.md (CD: 1 Blocker, 7 Majors, 7 Minors)
result: 3 Blockers and 23 Majors, merged to 17 findings. 17 FIXED in r2, 0 CONTESTED. 5 owner items are open (1 new).
---

# MCP parity: consolidated report of Goldfish round 1

## 1. Reviewers

| Reviewer | Status | Note |
|---|---|---|
| zoom-out (simplicity and scope) | run, DONE | handler bodies not read |
| design | run, PARTIAL | the 15-row random class check was not done; this is "not run" for that check, not "no findings" |
| codebase details | run, DONE | no class count changed |
| implementation readiness, comprehension, structure, style | not run | not part of this round |

## 2. Verification of the reviewer claims (by the resolve step, in code, branch work/405-desktop at ddecf218a)

Every claim below was read in the file before the design changed. PROVEN means the line holds what the reviewer said.

| Claim | Result |
|---|---|
| `resolveToolRoomDir` never refuses (T:139-148); room_state uses `resolveMcpSessionRoom` (T:1066) | PROVEN |
| Router writes through the read resolution: compute-state T:1082; graph-index T:1338; graph-rebuild T:1344; `recordStep` T:1595, T:1642; `initChain` T:2057, T:2075, T:2087; personas preview T:1270 with persona-ops.cjs:494-501; seen marker T:510 | PROVEN |
| More writes of the same kind that no report named in full: reasoning-generate T:1389, reasoning-run T:1402, reasoning-frontmatter set and merge T:1424, T:1427; `fireCascade` after branches that are not writes (T:1156, T:1291, T:1912) | PROVEN for the lines; what `runCascade` writes for an empty path is UNVERIFIED |
| "Output filed" PS:398; "Pipeline complete" PS:409; printed paths PS:416; swarm header T:2090 and line T:2098; methodology description T:1572; orchestration description T:2021; meeting description T:1757 | PROVEN |
| No test reads those strings | PROVEN (grep over tests/: 0 files) |
| The methodology and orchestration descriptions are in 3 fixtures; test-270 pins `toolCount: 76`, `totalDescBytes: 37764` (:535-536) | PROVEN |
| The claim node id is a hash of the session id and the segment key (typed-claim.cjs:114-122, :217-219) | PROVEN |
| `fileArtifact` mints a `claim` node per artifact (V:335-360) and creates a missing section folder (V:278); the handler owns the gate, the probe and the index (V:559-597) | PROVEN |
| `mintApprovalGate` passes no notice (AG:82-89); a throw in `resolve` returns `approval_failed` (AG:75-79); the research basket stores the approval and files in a second call (research.cjs:442-448) | PROVEN |
| The host gate `write_path_disabled` on 6 write tools; only `claude-ai` maps to claude-desktop (surface-detect.cjs:154); the router claim pair has no host gate (T:1790-1799) | PROVEN |
| Bash on the host: analyze (room-ops-async.cjs:69), compute-state (state-ops.cjs:55), rooms-open (room-open.cjs:165-175), `buildGraph` (graph-ops.cjs:113) | PROVEN; whether `rebuildGraph` reaches `buildGraph` is UNVERIFIED |
| identity_write has no host gate, no room and no card | PROVEN (no `writePathRefusal` in identity.cjs) |
| `tier` and `produced_by` are free strings (chain-state.cjs:291-292); the gate lives 30 minutes (gate-ledger.cjs:32) | PROVEN |
| The only caller of `requireValidAt` outside the temporal module is prompts.cjs:29, :126 | PROVEN |
| 404 r2 has no slice S4 and no S8; the rollout is plan 404.1 | PROVEN (404-DESIGN.md:347, section 10) |
| The PWS source holds no meeting filing method | PROVEN by grep of /home/jsagi/PWS-Book on 2026-11-27 (the only hits are stored copies of this plugin's commands) |

One new fact from the resolve step: `resolveMcpWriteRoom` holds no `write_path_disabled` refusal (grep of lib/mcp/session-room.cjs: 0 matches of `write_path`), while 405-DESIGN.md 3.2 says the wrapper passes that refusal through. It is contract note 3 of the r2 design (7.4).

## 3. Merged findings and outcomes

| Id | Severity | Source ids | Finding | Outcome | Where in r2 |
|---|---|---|---|---|---|
| F1 | Blocker | DS-B1, ZO-M6, CD-MA5 | router writes skip the registered-rooms rule | FIXED | section 3: slice PG, 14 branches, one criterion and one test group each, plus a static group |
| F2 | Major | DS-M8, ZO-M6, CD-MA7 | 3 room_content writes and identity_write: no card, no row | FIXED | 3.3: one outcome each; identity_write gains the host gate |
| F3 | Blocker | ZO-B1, ZO-M2, ZO-M3 | Cut 2 grows; P1 alone has no value; P4 in the wrong cut | FIXED; the cut of the meeting flow is owner item O-P5 | section 7 |
| F4 | Major | ZO-M1, DS-M2, DS-M4 | run store, second step engine, OR-27, transcript argument | FIXED | 5.1 (stateless; why not the player; the OR-27 reading), 5.2 |
| F5 | Blocker | CD-BL1 | claim key collision | FIXED | 5.4: `claim_index` in the key; the same-session limit; a collision check |
| F6 | Major | DS-M6, CD-MA3 | the door is skipped; 2 claim nodes per nugget | FIXED | 5.5: `fileArtifactThroughDoor`, `reasoningNode: false`, node counts in M7 |
| F7 | Major | DS-M7, CD-MA4 | card against gate code; no receipt after a throw | FIXED | 5.3 step 6 (count and date in the question; `save_claims_only`), 5.5 (a receipt per item; never throws) |
| F8 | Major | DS-M3 | "one reader" is not on every line; records can differ | FIXED | 5.6 |
| F9 | Major | DS-M5, CD-MI3, CD-MI7, ZO-m6 | honesty fix not complete | FIXED | section 4: H1 to H15 |
| F10 | Major | CD-MA6 | fixtures and pins not listed; plain objects drop keys | FIXED | 4.4; 5.2 (`z.strictObject`) |
| F11 | Major | CD-MA1 | host gate and host name rule missing | FIXED | 5.7, with spike leg SP11 |
| F12 | Major | CD-MA2 | FULL rows that need bash | FIXED | 6.1 field `needs`; research 11.2 |
| F13 | Major | DS-M1 | Part 8 for theo-context has no slice and no test | FIXED | 5.8: the forbidden list, 2 tests, live leg M15 |
| F14 | Major | ZO-M4 | P3 duplicates chain_run | FIXED | P3 deleted; export snapshot is a pointer |
| F15 | Major | ZO-M5 | 26 recipe rows with no size | FIXED | 6.2, section 8 (OR-30 changes the outcome: own text with the play line) |
| F16 | Major | ZO-M7 | the E2E plan is not edited | FIXED | section 9: step PH-9 with exact rows |
| F17 | Major | ZO-M8 | `meeting` may not be found after the 402 flip | FIXED | 7.3: a dependency rule for the flip |

Minors: 20 in the 3 reports. 17 FIXED, 1 needs no change (ZO-m3), 1 NOT TAKEN with the reason (DS-m1: one file, one lane), 1 OPEN (the 15-row class check that the design reviewer did not run). Table: r2 section 11.

## 4. Scope added during the resolve step

- Commands with no MCP route (coordinator message): 48 command files (the 47 named plus `organize`). Kinds: methodology 9, room operation 22, developer or maintenance 12, expired 5. Outcomes: recipe 7, pointer to a working chat tool 12, new route 1, no route needed 1, terminal only 9, owner 1, not for the chat 12, removed by Phase 401: 5. r2 section 6.5; research 11.5.
- OR-30 (run from own text, say so): the column `runs_without_theo` (every value is "pending examination"); the re-check of every methodology row; the play line P4; the list of documents and tests that pin the old refusal rule, as the input of the slice "404-L run and label". r2 section 8.

## 5. Open owner items (plain questions; recommendation first)

1. O-P5 (new). Recommendation: build meeting filing right after the decision card; ship it in Cut 2 if its live test passes in time, else in Cut 3; Cut 2 never waits. Question: must Cut 2 wait until meeting filing works in the chat?
2. O-P1. Recommendation: yes. Question: may the chat read the meeting five times with one reader and say so on the card and the receipt?
3. O-P2. Recommendation: like the terminal. Question: is the claim behind an unticked note still saved as "proposed" when the person approves?
4. O-P3. Recommendation: keep grading in the terminal for now. Question: should the chat get a one-reader grade?
5. O-P4. Recommendation: not in the first cut. Question: should speaker folders and the meeting archive be rewritten so the chat builds them too?

## 6. Not verified in this round

- The handler bodies of the D rows of research section 3 and all 48 command files of group G (frontmatter and grep only).
- What `runCascade` writes for an empty file path.
- The client name that the merged chat sends through the bridge (spike leg SP11) and the largest tool argument (SP12).
- Whether chain_run starts the snapshot script on a chat process.
- How a router tool declares a HITL shape, and which pins move when `meeting` declares F.8.
- No test was run; this round changed design files only.

## 7. Next

One narrow re-review of r2 sections 3, 5.1, 5.4, 5.5, 5.7, 5.8, 6.5, 7, 8.3 and 9 (r2 section 12 lists the points).
