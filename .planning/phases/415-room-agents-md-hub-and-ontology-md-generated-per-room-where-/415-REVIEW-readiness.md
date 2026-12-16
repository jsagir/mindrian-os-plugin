# 415 Implementation Readiness Review (EGM goldfish)

Saved by the main session from the reviewer's hand-back (read-only reviewer). Verdict: 1 Blocker, 12 Major, 13 Minor. Slice 1 is self-contained after M1 to M3.

## Blocker
- B1. Slice 5 replace path: supersession-gate.cjs:250-252 refuses a proposed old node; supersedeOnGateAnswer has no caller in lib/ (only its export :290); keep path names no card kind or handler; gate.cjs:266 promotes and sets no props. Name the card kind, the gate_answer branch, and the proposed-old path (reject via transitions door, link, set replaced); one test per path.

## Major
- M1. EVIDENCES readers disagree: findUnsupportedClaims (insights.cjs:194-203) SUPPORTS only; findUnratifiedUnsupportedClaims (:224-228) SUPPORTS and EVIDENCES; SUPPORT_EDGE_TYPES (:293) SUPPORTS and INSTANTIATES. Decide and pin in test-415-edge-vocab-floor; fix comment :276-292.
- M2. claimStanding (verification.cjs:417-424) needs url and retrieved_at on the target; seed them in the test, add the negative case, correct design section 9 item 1.
- M3. Canon floor test tests/test-canon-entry-50-edge-vocab-floor.cjs; entries 50 (slice 1) and 51 (slice 5), heading form `50. **`; state draft status; remove from slice 8.
- M4. gate.cjs byte pins: test-365-never-do-gate.cjs N12 (GATE_BASE 0d0a879d8, :551, :633-634, schemas :605-608) and test-400-domain-gate.cjs G8 (0 deletions vs c1e496ae8). Run before and after, re-pin with dated comment, add-only edits.
- M5. Term batch card: CARD_KIND_TERM_BATCH in decision-audit.cjs; optional select_mode in _drawDoorCard (:1547, single at :1561); refuse caller term_batch in gate_render (:1884-1888); gate_answer branch confirming each chosen id; decide the once-per-session store.
- M6. One hitl_shape per tool (research.cjs:828-836): declare F.8 with per-op hitl_why, or split term_card.
- M7. Splice helpers not reusable (feynman-blocks.cjs:55-74, :81-98); new spliceHubBlock with top position and no line cap, or a byte-identical refactor; name the ONTOLOGY.md hand sentinels.
- M8. Lexicon concept entry records nothing (part8-room-lexicon.cjs:458); write name=term or read term and aliases; test.
- M9. Per-room CLAUDE.md becomes an Artifact node in about 46 rooms (section-registry.cjs:57, content-artifacts.cjs:13-21); decide scaffold treatment; test.
- M10. room_bind call only when payload.effective (tool-router.cjs:2487-2511); doctor modules register in data/doctor-modules.json; name the single-module run command.
- M11. Tool budget AFTER block (test-270-tool-schema-budget.cjs:581-591), golden regen (SPEED384_WRITE_GOLDEN=1 node tests/test-384-s7-mcp-start.cjs parity), wire snapshots tests/fixtures/267 (no writer), tests 267/411/367; lib/mcp/graph-catchup-spawn.cjs GOVERNED list; scripts/build-render-coverage.cjs.
- M12. Dependency table: slice 2 seeds bias and concept raw, 5 and 6 rerun its test; isRoomSealed already exported (cross-room-aggregator.cjs:243, :1212); slice 7 depends on 6; slices 5 and 6 serial (both edit gate.cjs).

## Minor
- m1. Citation drift: _drawDoorCard :1547; orchestrator comments :148, :470, :917, :1090; test-343 seed rows :198-204, :396.
- m2. Stale comments: check-substrate.cjs:109-126, insights.cjs:276-292, graph-integrity-counts.cjs:72-79.
- m3. Name the 10 reader suites from RESEARCH 1.4 in the acceptance check.
- m4. RESEARCH finding 5 count; SOURCED_FROM already exposed via ingestion.
- m5. .tmpl files in templates/room-skeleton/ become scaffold kinds (scaffold-template-index.cjs:79-80, 158-162); use templates/room-hub/.
- m6. bias in TRUTH_CLAIM_TYPES changes findGovernanceCandidates (governance.cjs:53), test-365-transitions.cjs:136-140, test-348-agent-supersede-refused.cjs:123; name tests/test-415-bias-truth-claim-floor.cjs.
- m7. Node type concept: state whether a canon entry is needed.
- m8. room-birth _faultInject has no registry-failure point (:1380, :1403, :1593, :1726).
- m9. Name parent line source (room-identity.cjs:302) and sub-room list source.
- m10. Clear fingerprint map on room_bind; state estimate_only behaviour.
- m11. CLI session-start backfill is detached (scripts/session-start:135); CLAUDE.md read next session.
- m12. Name the MCP harness test file for slice 4.
- m13. room_artifact reads any .md (artifact-read.cjs:81): PROVEN fine.
