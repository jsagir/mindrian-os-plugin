# 415 Design Review (egm design critic, goldfish)

Saved by the main session from the reviewer's hand-back (read-only reviewer). Verdict: 1 Blocker, 12 Major, 10 Minor.

## Blocker
- B1. ingestion.cjs:74-83 writes Brain-suggested edges by raw INSERT after a membership check only; the writeEdge endpoint rule does not apply and review_status sits in JSON. Readers do not filter by review_status or created_by: insights.cjs:224-228 (EVIDENCES removes a claim from the gap scan), insights.cjs:471-479 (closes an open question), verification.cjs:403-408 (ASSUMES or DEPENDS_ON to a url+retrieved_at node sets standing source_edge, gate.cjs:296 confirms). Fix: frozen BRAIN_INGEST_EXCLUDED_EDGE_TYPES in ingestion.cjs holding the five types (go to rejectedEdgeTypes), or route ingestion through writeEdge and make the three readers ignore created_by brain. Test: a Brain suggestion of each of the five types writes no row.

## Major
- M1. Open item 1 premise false: claimStanding (verification.cjs:414-424) counts a provenance edge only when the target has url and retrieved_at. ASSUMES to a bare assumption does not meet the floor. True change: ASSUMES or DEPENDS_ON to a sourced node now counts as a source. Fix slice 1 test fixture and add the negative case.
- M2. upsertBlock and bodyOutsideSentinels (feynman-blocks.cjs:52-98) are list-shaped, append at the end and hard-code FEYNMAN sentinels. Write lib/core/sentinel-block.cjs spliceBlock(text, pair, body, {position:'top'}) and stripBlock; tests for top position, raw bytes, hand block quoting the sentinels.
- M3. tests/test-400-domain-gate.cjs:314-318 (G8) pins 0 deleted lines in gate.cjs since c1e496ae8. All gate.cjs edits add-only; selectMode single hard-coded at :1561.
- M4. gate_render (gate.cjs:1884-1888) would let an agent draw a term_batch card. Add term_batch to the refusal; handler confirms only ids in recorded options that are proposed concepts; test.
- M5. Option cap of the term card unmeasured against the 3 renderer rungs (AskUserQuestion 2 to 4 options assumed; Shape F MAX_K=3). Measure, cap at the lowest, split or carry over.
- M6. assumption_mark must accept only marked_challenge and marked_revision; kept and replaced only from a human gate_answer branch; test refusal.
- M7. supersedeOnGateAnswer refuses a proposed old node (supersession-gate.cjs:244-252). Two branches: confirmed -> supersede; proposed -> reject with human byUser plus SUPERSEDES edge.
- M8. CARRY_FORWARD_CLAIM_KEYS (typed-claim.cjs:119-123) lacks change_state; add it, check every assumption writer (goal-anchor.cjs:125), test re-file.
- M9. Part 8 lexicon reads props.name or title (part8-room-lexicon.cjs:458); concept stores term, so nothing is recorded; bias names under 3 tokens dropped. Store name on concept or extend the reader (term, aliases; bias name as room_term, how_it_distorts as claim). Test.
- M10. Seal check: use the union version (eureka-graph-projection.cjs:27-48 registry sealed or archived, plus GUARDRAIL.md) in one lib/core/room-seal.cjs; test registry-sealed case.
- M11. Hub fingerprint keyed by session is shared by subagents on stdio and survives compaction. Add input hub 'auto'|'full'; slice 8 prompts tell subagents to pass full; clear map on room_bind.
- M12. Renderer must not require lib/mcp/tools/sensors.cjs (pulls zod, brain, gate). Read hmi/jtbd-state.cjs resolveSelectionJob and getGoal directly; render job id and label only; define or drop "expired"; require-graph test.

## Minor
- m1. Call ensureRoomHub inside honestBindResult after check.dir and only when effective (tool-router.cjs:2449-2504).
- m2. Render child and parent hub only after allWired (room-birth.cjs:1738), after db.close (:1694); re-render parent hub in _bornWiredRollback (:578-595).
- m3. Exclude AGENTS.md and ONTOLOGY.md from the index only at the room root; non-empty hand block counts as content (scaffold-predicate.cjs:130-139 idiom).
- m4. Compare on-disk block hash to the stored fingerprint; copy to hub-history only on mismatch; cap copies.
- m5. One hitl_shape per tool row (research.cjs:828-836): declare F.8 and name ops in hitl_why, or move term card into gate.cjs.
- m6. Growth events name no writer; name file and function or defer.
- m7. PART_OF concept->concept reads as a domain in corpus-adapter.cjs:127-136; add relation broader_term and filter; update CONCERNS comment (edges.cjs:732-738).
- m8. Slice 8 prompt: no hub term, alias or ONTOLOGY text in a brain_* call.
- m9. Canon Appendix D entries 50 and 51 (45 to 49 exist).
- m10. Measure @AGENTS.md context cost on the motj-shaped fixture (6,705 bytes hand text plus generated block).

Sound: writeEdge gate location (edges.cjs:1059), room node id shape, pinned BELONGS_TO tests, TRUTH_CLAIM_TYPES floor check, hub leg location (context.cjs:161-185), room_artifact reads root ONTOLOGY.md, confirmNode only through gate.cjs.
