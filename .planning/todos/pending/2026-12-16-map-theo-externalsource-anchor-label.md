---
created: 2026-12-16
source: 412-19 evidence pack, row E8 (owner conceded 2026-12-16)
area: lib/core/theo-additive-keys.cjs, lib/core/theo-method-context.cjs
---

# Map Theo's ExternalSource anchor label to plugin words

Problem: on Theo b365daea every method claim anchor has anchorLabel `ExternalSource` (8 frameworks, 272 claims; .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/evidence/proofs/e8-claim-source.json). SOURCE_KIND_WORDS (lib/core/theo-additive-keys.cjs:178-184) maps only PwsChunk, MethodologyChunk, Chunk and BrainRecord. So every claim line says "source: source not stated".

Owner decision 2026-12-16: accept the fallback line for the 412 release; no code change in 412.

To do:
1. Confirm the anchorLabel enum Theo serves now (Theo C/method-claims.ts and nest_contract or vocabulary_snapshot), and pin it.
2. Add an ExternalSource entry to SOURCE_KIND_WORDS with honest words (CTO decides wording), and update the design 5.2 enum note.
3. Extend test-412-claims-evidence with an ExternalSource fixture; re-run the E8 claim capture.
