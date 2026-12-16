# 415 Readiness recheck of DESIGN r2 (EGM goldfish)

Saved by the main session from the read-only reviewer's hand-back. Verdict: 0 Blocker, 7 Major, 11 Minor. Prior D-B1 and term_batch authoring: fixed. R-B1: partly (M6, M7).

## Major
- M1. S1: lazygraph-ops.cjs:94 INDEXER_OWNED_EDGE_TYPES = ['BELONGS_TO']; clearIndexerOwnedRows (:140-142) wipes by type on rebuild, so a writeEdge BELONGS_TO vanishes. Choose (a) endpoint rule Artifact source to Section target, regenerable, wiped on rebuild, or (b) refuse non-indexer callers. Test: writeEdge, rebuildGraph, assert outcome.
- M2. S2: rebuildGraph root pass (lazygraph-ops.cjs:940-952) uses isIndexableArtifactFile only (section-registry.cjs:53-60), so hub files become Artifact nodes and enter eureka_fts. Add a lazy isScaffoldFile skip; list lazygraph-ops.cjs; rerun tests/test-369-writer-inventory.cjs; test.
- M3. S3: data/doctor-modules.json holds accumulative-engine modules (doctor.cjs:3003-3013, :3119-3127), not acceptance points; --only= with an unknown id selects nothing (:208-211). Register cadence always, flag null, fix_supported true, introduced_version from lib/core/repo-version.cjs; acceptance = bare doctor on a scratch room; optional acceptance point id room-hub.
- M4. S4: skills/larry-extended/SKILL.md is generated (scripts/build-larry-skill.cjs:14, :16; --check in run-all-408.sh:141, run-all-411.sh:150; tests/test-larry-skill.cjs). Add regen and --check; replace the Step 6.8 dry-run line with a grep of the generated skill.
- M5. S5, S6: inline elicitation consumes the gate in gate_render (gate.cjs:2059-2062) and skips _applyRatification. Force elicitation false for term_batch and assumption_change (precedent :1963-1970); test with an elicitation stub.
- M6. S5: writeEdge upsert replaces properties (edges.cjs:1104-1107) and is suppressed on confirmed rows (:1106, :1122-1127). Merge resolved into existing props; on written false fail inside the transaction; tests.
- M7. S5: replace order per canon entry 46 (MINDRIAN-CANON.md:900): promote replacement first; only when confirmed branch on the old status; if needs_evidence write nothing and reply outcome replacement_held. approving keep and replace; reject and defer write nothing; branch inside _applyRatification transaction with a named response key (gate.cjs:986-1001).

## Minor
- m1. Move room-seal.cjs and the CLAUDE.md body constant into S2 (S2 tests need them).
- m2. brief.cjs does not export scrub or isPerson (:639-647) and neither finds names; add-only export and a name rule (drop the question line when it holds a lexicon person-kind token); test.
- m3. Hub-leg omitted entry shape {leg:'hub', reason, count, detail} (room-context.cjs:97-104).
- m4. Name a shared module and clear function for the fingerprint map; test reset.
- m5. v3 3.3 row "biases live in the method library" conflicts with ruling 7: S2 neutral row, S5 points to ONTOLOGY kind Bias.
- m6. REVERSE_SALIENT is Artifact to Artifact (rs-engine.cjs:493-497); fix gloss.
- m7. cross-room-aggregator isRoomSealed(roomPath) takes no slug; name slug source and aggregator tests.
- m8. term_batch: none is answered with reject; mark the once Set only after a successful mint (after gate.cjs:2032); define none plus term ids.
- m9. Pinned gate_render subject_node_id description (gate.cjs:1872) drifts with the bias branch; record or re-pin.
- m10. Name the S3 harness file.
- m11. Cite v3 4.4 for kinds present.
