# 415 Review: zoom-out (simplicity and scope)

Saved by the main session from the reviewer's hand-back (the reviewer runs read-only). Reviewer: egm-zoom-out. Count: Blocker 0, Major 4, Minor 6.

## Major
- M1. Slice order: deliver the owner goal first. Wave A: 1, 2, 3+4, 7+8. Wave B: 5, then 6. Until Wave B, ONTOLOGY lists Bias and Assumption-to-change as "none yet".
- M2. room_kind_write too large. Assumption-to-change as edges (inbound INVALIDATES for revise, CONTRADICTS or INVALIDATES relation challenge for challenge, SUPERSEDES via supersedeOnGateAnswer for replaced; state derived), producer /mos:challenge-assumptions; cut term_propose (server-side growth events only); term card = gate_render kind term_batch, select_mode multi, reuse the once-per-session Set (lib/mcp/gate-render.cjs:360-375; RESEARCH section 5 is wrong that none exists) plus one gate_answer per-option confirm branch; only bias_propose stays.
- M3. _drawDoorCard hardcodes selectMode single (gate.cjs:1561, function now at :1547); use the gate_render multi path instead.
- M4. Merge slices 3 and 4 into one ensureRoomHub helper (end of birth fail-soft, room_bind, session_start catch-up); cut the parent re-render; keep openRoom only if it does not lead to a bind (UNVERIFIED).

## Minor
- m1. Cut the ONTOLOGY 12 KiB overflow file (no concept nodes exist yet).
- m2. hub-history copy: keep one previous copy or cut it.
- m3. Doctor duplicates: undeclared edge type (graph-integrity-counts.cjs:279) and person-kind term (write-time refusal); cut both.
- m4. Move lexicon NAME_TYPES additions (concept, bias) from slice 2 to slices 6 and 5.
- m5. Canon: AGENTS.md is the agent router that points to ROOM.md; do not redefine L0.
- m6. Reuse isPerson and scrub (lib/core/feyminto/brief.cjs:69, :93) and the recordBasis fingerprint idiom (brief.cjs:255-282).

UNVERIFIED by reviewer: openRoom -> room_bind trace; no tests run; INVALIDATES readers on MCP-written assumption targets.
