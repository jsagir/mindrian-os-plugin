---
phase: 411
canon_parts: [8, 11, 12]
opened: 2026-12-14
---
# Phase 411 context: Theo meaning search in MindrianOS

Opened 2026-12-14 on the owner's word ("look in the parallel session working on Theo, implement how to use it for MindrianOS").

## Owner rulings (locked; a reviewer may say a design fails one, never that it is wrong)
- OR-411-1 (2026-12-14): Theo's hybrid meaning search goes ON after Theo Phase 58 closes, and MindrianOS must use it better than the way it calls Theo today.
- OR-411-2 (2026-12-14): the work runs on main, through GSD with the Elephant-Goldfish design step.
- OR-411-3 (2026-12-14, card answer "Start the GSD phase now", then goal "e2e and then cut with it"): finish this phase end to end, then cut v2.0.0-beta.111 with it. The beta.111 prep commits already on main (bbc369526..272d8dbdb) stay; the real-room receipt is taken again on the new final commit.
- Standing rulings that bind: Part 8 (room content never goes to Theo; only generic handles and generic method questions); 2026-10-21 (the panel may send the person's own words to Theo, with /mos-words to turn it off); decision 18 (run and label); no walls of text (Larry 3 to 5 sentences, one question); plugin work on main only.

## What Theo Phase 58 changes on the wire (Theo repo, ~/Theo, phase dir .planning/phases/58-hybrid-vector-retrieval-layer-meaning-search-on-job-and-pla)
Source: 58-05-SUMMARY.md "What was built"; src/mcp/content/brain-ask.ts (MeaningRow, the hybrid toToolResult); src/retrieval/fusion.ts (SourceMatch); src/retrieval/hybrid.ts (VECTOR_UNAVAILABLE_REASONS, BRANCHES, neighboursOf); src/mcp/content/normalize-framework-name.ts (meaning_candidates).
- brain_ask question mode, flag on: rows = name rows (matched_via exact/alias/...), then meaning rows {kind framework|recipe, name, tier, matched_via 'meaning', match {vector, fulltext, rrf_score}, summary fields, read_next}, then chunk rows. Top-level keys search_mode 'hybrid', encoder {model, revision}, fusion, candidates, neighbours [{of, via, direction, kind, names}], neighbours_status, query_truncated.
- SourceMatch = {rank, score, anchor_kind, anchor_status, contribution}; either source may be null.
- Fallback: today's lexical bytes plus encoder and vector_unavailable {reason} with reason in a closed set of six (encoder_loading, encoder_failed, encoder_files_missing, encoder_timeout, vector_index_missing, vector_query_failed); search_mode 'lexical'.
- normalize_framework_name, not found and flag on: search_mode 'hybrid', encoder, meaning_candidates (at most 3: kind, name, match). Exact and alias hits unchanged.
- theo_health: optional encoder {status, model, revision}, only with the flag on.
- Flag off: byte-identical to today (Theo goldens).
- Status 2026-12-14: Theo 58-06 gate quality passed (top-5 recall: name 0.767 to 1.000, job 0.067 to 0.867, plain 0.100 to 0.811); local latency rule G4 failed by 73.7 ms; a speed fix is in progress in the Theo session; hosted flag still off. MindrianOS must therefore work identically for a lexical answer, a hybrid answer and a fallback answer.

## Findings already verified in this repo (spike, 2026-12-14; draft patch 411-DRAFT-SPIKE.patch, reference only)
- F1 lib/core/brain-client.cjs _namedFrameworkMention (about line 1899) counts every kind 'framework' row as a name the person said. A meaning row would win directive.guided.framework with framework_source 'named'. Wrong once the flag is on.
- F2 _projectGroundingRow (about line 1810) sends any non-framework row to the chunk projection; a kind 'recipe' row becomes {chapterId: undefined, ...}.
- F3 the match numbers, search_mode, vector_unavailable and neighbours are not in grounding; the top-level copy (Object.assign of the payload) keeps them raw and unbounded.
- F4 _attachFrameworkClaims attaches method claims to the first framework row, which with hybrid on and no named method is a meaning lead.
- F5 Part 8 guard (lib/core/part8-egress-guard.cjs classify), run locally: allow "push a trend to its extreme", "what method helps me test an assumption", the full job sentence "When I see a trend, I want to push it to its extreme so I can find the opportunity", normalize_framework_name "TTA" and "trend to the extreme". Block (sprouts_required, edge_rule): "I want to push a trend to its extreme", "we need to understand why customers leave". Block (content_set): a number like "2M". Design decision (CTO, reviewable): the guard does not change; Larry phrases the ask as a generic job sentence or a "what method helps" question.
- F6 lib/core/research-planner/canon-release.cjs is the normalize_framework_name caller (room word released on an F.8 card).

## Scope
1. Client projection: meaning rows and recipe rows kept with bounded fields; a meaning row is never a named mention.
2. grounding.meaning block: search_mode, encoder, fallback_reason (closed set), pick {kind, name, confident}, choices (top 3 when not confident), next_methods (FEEDS_INTO and NEXT_IN_RECIPE out of the pick). Absent for an answer without meaning search, so old envelopes stay byte-identical.
3. Directive: a confident meaning pick of a Framework wins over the chain choice when no method was named; a named method still wins first.
4. Method claims attach to the named row, else to a confident meaning pick, else nothing.
5. normalize_framework_name meaning_candidates reach the person as "did you mean" leads, never as a match.
6. Larry's instructions (agent and skill text): how to phrase the ask so it passes Part 8 and keeps its plain-language shape; one confident pick runs the method view in the same turn; disagreeing leads become a choice card; a lexical fallback means say less and claim no meaning match; a meaning match is a lead, not a verdict.
7. Tests for all three answer kinds (lexical, hybrid, fallback) with invented fixtures; the existing named-framework and theo-ask suites stay green.

## Out of scope
Theo-side work; switching the hosted flag on; changing the Part 8 guard rules; chunk re-embedding.

## Three surfaces
CLI and the local Desktop Code tab: full path. Desktop chat: the same brain_ask shim through the device bridge; the meaning block rides in the same envelope; no new surface.
