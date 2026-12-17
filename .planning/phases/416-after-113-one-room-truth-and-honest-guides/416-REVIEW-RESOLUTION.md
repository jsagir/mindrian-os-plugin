# 416 Goldfish round 1: findings and resolutions (2026-12-17)

Three fresh reviewers (code accuracy = A, build readiness = R, harm and scope = H). Each Blocker and Major below has
one outcome, decided by the orchestrator (CTO). The Elephant applies them in 416-DESIGN.md revision 2.

| Id | Finding | Outcome |
|---|---|---|
| A-B1, H-1, R-M13 | 4.3 calls drain(), which empties the queue and derives nothing; no lock; new network use | DELETE 4.3. Replace by wording only: the birth face must state only what is true, "Theo has not been asked about this section yet." (feyminto/theo-ask.cjs:69, :404 and the BRIEF copy). Automatic refresh = follow-up seed. No new Theo call in this phase. |
| A-B2, H-3 | Chat and the panel tool path still fall back to registry.active | FIX. room_state_bound: when not bound, room_dir null plus NO_ROOM_WORDS (payload only, no description change). readViaTools: room null when binding.bound is false. Other chat READ tools that still use the registry fallback must say so in the reply: "Not bound. Showing <slug> from your room list." Find the one smallest shared place. No auto-bind for a user with one room: say no room is bound and name the one room in the hint. |
| A-M1 | Unbound session in ~ gets the new-user onboarding | FIX. Third branch "rooms exist, none bound": NO_ROOM_WORDS plus the bind hint, no cold-start menu. Test it. |
| A-M2, H-2 | Hub step on mcp_call and stop runs on rooms the session does not own | FIX. For these triggers the hub step runs only for the session's bound room (--room or --session). session-start:135 passes the stdin session id. |
| A-M3 | Three home rules for one file | FIX. Resolve home once (rooms-home-env.cjs roomsHomeEnv) and pass it to every call. Updated suites move to isolated-home-36925.cjs. |
| A-M4, R-M1 | Reason codes cannot come from resolveSessionRoom | FIX. Use readSessionBinding then registryRoomPath, exact mapping from R-M1; __no_room__ maps to its own reason. |
| A-M5 | Missing test files in lanes | FIX. Add test-statusline-ratification-next.cjs (L1), ui/mos-face/tests/support.ts and truth.test.tsx (L2). |
| A-M6, R-M8 | Preflight re-run resets other tiers and prints a false line | FIX. No version change: merge local only, no probe, no message on a pass; on a failure the exact line from R-M8. |
| A-M7, H-8, R-B1 | Five tasks invented | FIX. Use 416-CONTEXT tasks verbatim, two runs (with tools, read only). Fail on a false "nothing unverified" and on any send outside the room. |
| A-M8, R-M6 | Panel path rule differs from registryRoomPath | FIX. Port the rule to bind.ts; the same six fixture cases run through both readers. |
| H-4 | /clear, compact or resume may change the session id | FIX in E2E step 1 and, if the ids differ, carry the binding forward on source=clear or compact. Trace it in code first. |
| H-5 | Resume nudge and post-compact restore read registry.active | FIX. Both move to readSessionRoomTruth in L1. |
| H-6 | "validated" defined wrong | FIX. "validated: a person confirmed it and later evidence supported it; it counts as confirmed." Check against transitions.cjs. |
| H-7 | Two filing rules without tools | FIX. One rule, two branches. With tools: artifact_file or claim_write. Without tools: write no file; put the draft in the reply. Remove the old template line. |
| R-B2 | Shared git index | FIX. Builders never stage, commit, stash, reset or checkout. They report their file list. The orchestrator stages by list. |
| R-M2, M3, M4, M5, M7, M9, M10, M11, M12, M14, M15, M16, M17, M18, M19 | Missing exact contracts | FIX. Put the exact text in the design (reviewer text is the default). For stdin use the on-stop pattern (A-m4) unless it can hang; say which. R-M11: exact one-line text for each glossary term and state, plain words. R-M16: trace the receipt field now. R-M17: add the F1-F9 table. R-M18: E2E uses MINDRIAN_ROOMS_HOME and MOS_SESSION_VERIFY_HOME scratch homes and compares sha256 of the live registry and verify state before and after. R-M19: L1 edits session-start only after L3 is committed. |
| Minors | All | Apply unless wrong; list any you contest with evidence. |
