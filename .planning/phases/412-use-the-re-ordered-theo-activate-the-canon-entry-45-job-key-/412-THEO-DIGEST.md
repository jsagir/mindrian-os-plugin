---
date: 2026-12-15
audience: Phase 412 planners and executors (MindrianOS-Plugin)
kind: read-only digest; no code changed
theo_local_build: 84f286fa (dirty), read through theo_health on stdio
theo_hosted_build: 3fa9e4ff (built 2026-12-15T08:33:32Z), read keyless with Theo .planning/phases/58-*/58-hosted-check.cjs at 2026-12-15T08:38:07Z
plugin_base: main at 53f6bed1f
---

# 412 Theo digest: what Theo serves that the plugin does not use, or uses wrong

Markers: PROVEN = read in a file or seen in a live answer. UNVERIFIED = not checked. ASSUMED = inference.
Theo paths are relative to /home/jsagi/Theo. Plugin paths are relative to /home/jsagi/dev/MindrianOS-Plugin.

## 0. Live state (PROVEN)

- Hosted Theo serves 53 tools, including method_claims, method_biases, method_recipe, nest_contract and vocabulary_snapshot (Theo .planning/phases/58-*/58-TOOLS-LIST-hosted-flagoff.json).
- Hosted brain_ask answered `search_mode: "lexical"` with no `anchor_unavailable` key at 08:38Z. So THEO_ANCHOR_SEARCH was NOT on at that read. Tag search is not live for installed users at the time of this digest.
- Hosted nest scope (Phase 49) is live: 49-MOS-LEARNING.md says `consumable_now: true`.
- Local theo_health: `watcher_coverage.frameworks_with_watcher` 6 of `frameworks_total` 479; `nest_contract.canon_sha256` 198cffa8...

## 1. Capability list (one item per Theo capability)

1. recommend_chain (scoped and unscoped)
   - Returns: `chain[]` (step, framework, degree, provenance_tier, tier_n_chunks, tier_n_sources, watchers), `ranking`, `chain_tier`, `evidence`, `coverage`, shaped extras `chain_coverage`, `problem_type_source`, `rung_source`; scoped extra `nest` {nest_contract, status, section_kind, job_id, request_id, canon {plugin_tag, sha256, ratified}, job_match {basis, job_declared_by_commands, steps_serving, steps_serving_by_command, steps_serving_by_statement, steps_total, none_means, by_step[] {step, job_fit, fit_source, commands, job_commands, job_position, statement_fit, statement_refs, statement_fit_by, stored_steps, statement}}}. Edges read: GUARDED_BY (watchers), USES_FRAMEWORK (commands), ADDRESSES_PROBLEM_TYPE.
   - Theo source: src/mcp/content/recommend-chain.ts:264-276 (nest), :566 and :633 (watchers), :724 (chain_coverage); src/mcp/content/job-fit.ts:464-494 (by_step shape); src/mcp/content/nest-scope.ts:257-275 (blocks).
   - Plugin status: PARTLY USED. Steps keep watchers and tier keys (lib/core/theo-additive-keys.cjs:24, lib/core/brain-client.cjs:2229). chain_coverage, evidence, grounding_order are kept (brain-client.cjs:2237-2277). `nest` is NOT CALLED (brain-client.cjs:3439, :3442 send no nest) and would be DROPPED by THEO_CHAIN_ADDITIVE_KEYS = ['chain_tier'] (theo-additive-keys.cjs:25, chain-recommender.cjs:649, feyminto/theo-ask.cjs:329).
   - Value: the next move can say "this method serves the job you are doing", from stored facts.

2. commands_for_problem_type (scoped)
   - Returns: rows, plus scoped `nest.job_match` {basis, job_declared_by_commands, rows_serving, rows_total, false_means, serves_job_by_row, job_position_by_row, fit_source_by_row, statement_fit_by_row, statement_by_row}. Job-serving rows come first before `limit`.
   - Theo source: src/mcp/content/commands-for-problem-type.ts:374-429; src/mcp/content/job-fit.ts:496-507.
   - Plugin status: CALLED unscoped only (lib/core/feyminto/theo-ask.cjs:297). nest NOT CALLED. Guard arm rejects a nest key (lib/core/part8-egress-guard.cjs:712-720).
   - Value: commands that serve the job appear first.

3. find_frameworks_for_problem_type (scoped) - MISSED BY THE HANDOFF
   - Returns: chapters; scoped answer adds a `nest` block with `job_match.basis: "not_derivable"` (a chapter has no job basis).
   - Theo source: src/mcp/content/find-frameworks-for-problem-type.ts:232; src/mcp/content/nest-scope.ts:210-231 (NEST_SCOPED_TOOLS); live nest_contract `accepts` lists three tools.
   - Plugin status: CALLED unscoped (feyminto/theo-ask.cjs:296). No order change is available from nest here; sending nest only gets an echo and a canon check.
   - Value: low. Use it only as a cheap check that a (section_kind, job_id) pair is in Theo canon.

4. nest_contract
   - Returns: version 1, `accepts` (3 tools), nest_keys, slug_pattern, request_id_pattern, statuses, refusal_reasons [unknown_section, job_not_in_canon, pair_not_primary], job_match_bases, `section_job_canon` (12 sections, plugin_tag v2.0.0-beta.83, ratified false), `user_jobs` (20), job_fits, fit_sources, statement_fits, job_statement_statuses, job_statement_keys, changelog.
   - Theo source: src/mcp/content/nest-contract.ts; live answer (PROVEN).
   - Plugin status: NOT CALLED (no reference under lib, commands, skills, agents, scripts). No guard row.
   - Value: one call pins the 12 valid section kinds and 20 jobs that nest needs; doctor can compare `canon_sha256`.

5. theo_health
   - Returns: build_stamp, served_as, endpoint, plugin_only_tools, watcher_coverage, nest_contract {version, supported_versions, canon_sha256}, encoder (only when hybrid on).
   - Plugin status: USED (4 call sites outside brain-client). The `nest_contract` member is not read (UNVERIFIED by grep: no "canon_sha256" read found in lib).
   - Value: one cheap check before the first scoped call.

6. vocabulary_snapshot
   - Returns: frameworks {id, name, aliases, provenance_tier}, user_jobs (20), biases {id, name, family, audience} (44), recipes (3), chapters (36), optional sections, slug_collisions, alias_anomalies, counts, build_stamp, vocabulary_sha256.
   - Theo source: src/mcp/content/vocabulary-snapshot.ts:95-154.
   - Plugin status: USED by the pin refresh and doctor (scripts/refresh-framework-names.cjs, lib/core/theo-method-pin.cjs). The pin keeps recipes, user_job_ids, bias_ids, claim_types_used, digest only (data/theo-method-pin.json keys). Framework `provenance_tier` and `aliases` from the snapshot are not in the pin.
   - Value: the pin is the local list the guard proves handles against. It is stale (see section 3).

7. method_recipe (+ offer)
   - Returns: recipe {recipe_id, version, title, status, purpose, jtbd, user_jobs, never, chain_complete, steps[] {step_index, step_id, title, instruction, expected_output, bias_countered, transition, transition_kind, variants, frameworks[] {name, provenance_tier, position}}}, `offer` {contract recipe-offer@2, wording, source_phrases, turn1 {say, next_move_line, warning_absent_reason}, turn2 {say, trimmed}}, or `offer: null` with `offer_absent_reason`. Edges: Recipe-FIRST_STEP->RecipeStep, NEXT_IN_RECIPE, USES_FRAMEWORK; step-1 VULNERABLE_TO rows feed the offer watch line.
   - Theo source: src/mcp/content/method-recipe.ts:5-8, :91-113; src/mcp/content/recipe-offer.ts:125-135.
   - Plugin status: PARTLY USED. DROPPED by pick-lists: jtbd, user_jobs, never (THEO_RECIPE_KEYS, theo-additive-keys.cjs:31); instruction, transition, transition_kind (THEO_RECIPE_STEP_KEYS, :32); next_move_line, warning_absent_reason, trimmed, source_phrases, offer_absent_reason (THEO_RECIPE_OFFER_KEYS and THEO_RECIPE_OFFER_TURN_KEYS = ['say'], :33-34). No plugin file reads next_move_line (grep, PROVEN).
   - Value: `never` and `instruction` let Larry say what the recipe does not do and how to do a step; next_move_line is the ready one-line next move that suggest_next could show.

8. method_claims
   - Returns per claim: claimId, claimType, reviewStatus, basis, strength, decidedBy, role, others[], scope, anchors[] {anchorLabel, anchorId, label}, materialisedEdge, provenance_tier, holds_by, held_by, anatomy {claim_text, knowledge_type, step_ref, perspective, conditions, counter_conditions, quote, confidence, origin, contested_by}; plus total, truncated, found, refusals.
   - Theo source: src/mcp/content/method-claims.ts:113-128 (projection), :202-240 (wire keys).
   - Plugin status: PARTLY USED. Called only with claim_type 'anatomy' and limit 50 (lib/core/brain-client.cjs:3073-3074, :3242). Guard enum allows only 'anatomy' (part8-egress-guard.cjs:874-880). One claim is picked (theo-method-context.cjs:446-462) and no claim line is said (theo-method-context.cjs:401-403). DROPPED: anchors, others, materialisedEdge, held_by, basis, strength, and anatomy perspective, conditions, counter_conditions, quote, origin, contested_by (THEO_ANATOMY_KEYS, theo-additive-keys.cjs:36).
   - Value: the claim's own source (anchors) and its contest flag are what make a Theo claim safe to repeat.

9. method_biases
   - Returns: targets[] (MITIGATES) and vulnerabilities[] (VULNERABLE_TO), each {bias_id, bias, family, audience, kinds, confidence, provenance_tier, review_status, quote, how, step_refs, row_count, held_by, general_evidence_count}, vulnerabilities add warning_signs, avoidances; counts by audience.
   - Theo source: src/mcp/content/method-biases.ts:5-8, :76-83.
   - Plugin status: PARTLY USED. One watch line and counter rows (theo-method-context.cjs:418-440, :672-673). DROPPED: family, quote, how, step_refs, held_by, general_evidence_count (THEO_BIAS_ROW_KEYS, theo-additive-keys.cjs:35).
   - Value: `quote` is the source text behind the link; `how` says the mechanism; both let Larry explain a warning instead of only stating it.

10. brain_ask question mode, framework row
    - Returns: row 1 {kind framework, name, tier, matched_via, definition, definition_from, core_principle, job, why, how, deliverables, source_chunks, sources, read_next {framework, tools}}; anchor mode adds tag rows (matched_via anchor_text, match.fulltext {rank, score, anchor_kind, anchor_status}), candidates, neighbours, neighbours_status, anchor_unavailable.
    - Theo source: src/mcp/content/brain-ask.ts:613-614, :749-756, :842-895.
    - Plugin status: PARTLY USED. Framework row fields kept except source_chunks (brain-client.cjs:1849-1866). Tag rows are now leads, never names (commit 4fa7f0c3b, brain-client.cjs:1830-1832, :1896-1898, :1939-1960). STILL DROPPED: match.fulltext.anchor_kind and anchor_status (brain-client.cjs:1833-1845), candidates (stripped by HYBRID_TOP_KEYS, :1885).
    - Value: anchor_kind lets Larry say why a method was suggested; anchor_status separates ruled from draft wording.

11. framework_concepts
    - Returns: Concepts linked by CONCEPT_OF (proposed, AI-derived), strength, evidence tier, status.
    - Plugin status: NOT CALLED (guard row only, part8-egress-guard.cjs:834-839).
    - Value: plain-word concepts behind a method, for explanation. Low priority.

12. theo_neighborhood
    - Returns: one chapter's six sections (HOOK, CONCEPT, FRAMEWORK, CASE, EXERCISE, SYNTHESIS) with full text, missingSections, frameworks (orchestrationStatus), processSteps, techniques.
    - Plugin status: NOT CALLED (no reference in lib, commands, skills, agents). No guard row.
    - Value: a case and an exercise for a method in one read. Low priority for 412.

13. GUARDED_BY watchers
    - Returns: recommend_chain step `watchers` [{name, rationale}]; brain_ask op framework_edges reads outgoing edges untyped.
    - Plugin status: USED as a step key (theo-additive-keys.cjs:24). Coverage is thin: 6 of 479 frameworks (local theo_health, PROVEN).

14. find_bottlenecks / find_whitespace optional `question`; persona_card optional `question` and `mission`
    - Theo commits 3e9df24b and 469f09b8 (quick-261212-p8r, owner ruling 2026-12-12). Not in any MOS-LEARNING doc. 57-MOS-LEARNING.md still says persona_card refuses question and mission; that line is superseded.
    - Plugin status: NOT CALLED (find_bottlenecks only in lib/core/refusal-messaging.cjs; persona_card and find_whitespace not referenced).

## 2. The claim and bias layer (nodes, edges, tools, plugin projection)

Nodes (Theo src/mcp/content/connectivity-contract.ts DECLARED_NODE_LABELS): Framework, Technique, MethodClaim, Bias, ExternalSource, Recipe, RecipeStep, MethodAnchor, PwsChunk, PwsSource, MethodologyChunk, Chunk, BrainRecord, DomainConcept, MindrianCommand.

Edges (connectivity-contract.ts:442-504), each with its reader and plugin status:

- (MethodClaim)-[:HAS_PARTICIPANT {role}]->(Framework|Technique|Concept|ProcessStep). Reader: method_claims (`role`, `held_by`, `others`). Plugin: held_by and others DROPPED; Larry sees no participant.
- (MethodClaim)-[:MENTIONED_IN|SOURCED_FROM]->(PwsChunk|MethodologyChunk|Chunk|BrainRecord). Reader: method_claims `anchors` (method-claims.ts:120-121). Plugin: DROPPED. The claim reaches the plugin without its source.
- (MethodClaim)-[:SCOPED_TO]->(DomainConcept). Reader: method_claims `scope`. Live edge count 0 per the method-claims.ts:49-52 note (measured 2026-10-15; UNVERIFIED today). Plugin: DROPPED.
- Typed method-to-method edge with `claim_id` (materialised claim, confirmed only). Reader: method_claims `materialisedEdge`. Plugin: DROPPED.
- Claim properties: review_status, provenance_tier (owner, corpus, general), holds_by (measured, advice, code), claim_type (anatomy, FEEDS_INTO and others), origin (classic, owner_addition, plugin_lesson_2026-12-11), contested_by, conditions, counter_conditions. Plugin keeps reviewStatus, provenance_tier, holds_by, claim_text, knowledge_type, step_ref, confidence only.
- (Framework)-[:MITIGATES]->(Bias) (targets) and (Framework)-[:VULNERABLE_TO]->(Bias) (vulnerabilities); one edge per (from, type, to) with aggregated rows: kinds, confidence(s), quotes, hows, step_refs, warning_signs, avoidances, provenance_tier, review_status (all proposed), row_count. Reader: method_biases; step-1 VULNERABLE_TO also inside method_recipe offer. Plugin: one warning sign and avoidance reach Larry as a `say` line with source words from kinds and review_status (theo-method-context.cjs:299-303). quote, how, step_refs DROPPED.
- (Bias)-[:EVIDENCED_BY]->(ExternalSource). General machine-bias research, stored once on the bias. Reader: method_biases `general_evidence_count` only; Theo never returns the source paths (method-biases.ts:36-38). Plugin: DROPPED (not in THEO_BIAS_ROW_KEYS).
- (Recipe)-[:FIRST_STEP]->(RecipeStep)-[:NEXT_IN_RECIPE {recipe, recipe_version, step_index}]->(RecipeStep); (RecipeStep)-[:USES_FRAMEWORK {position}]->(Framework). `bias_countered` is a step text property, not an edge to Bias. Reader: method_recipe. Plugin: steps and frameworks USED through the pin and the offer.
- (Framework)-[:ALIAS_OF]->(Framework). All three anatomy readers read the whole alias bundle (54-MOS-LEARNING.md "One method, all its names"). Plugin: indirect, through the name readers.
- (MethodAnchor)-[:ANCHORS]->(Framework|Recipe). Phase 58 tag text (name, job, description). Reader: brain_ask anchor mode only. Plugin: lead handling USED; anchor_kind and anchor_status DROPPED. Off on hosted at the read time.
- (Framework)-[:GUARDED_BY]->(Framework|Technique): watcher pair; the MECE watcher pair carries a proposed claim (Theo commit a806b666). Reader: recommend_chain `watchers`. Plugin: USED.
- (MindrianCommand)-[:USES_FRAMEWORK]->(Framework) with command `serves_jtbd` and `jtbd_label`; Framework job statement properties pws_jtbd, pws_jtbd_extra, pws_jtbd_pws_backed, pws_jtbd_extra_pws_backed, pws_jtbd_basis, pws_user_jobs. Reader: scoped recommend_chain and commands_for_problem_type (job-fit.ts:24-31, :222-223, :267-272). Plugin: NOT CALLED.
- Provenance tier sits on: Framework (vocabulary_snapshot, brain_ask row `tier`, recipe step frameworks, chain steps), MethodClaim, and each bias edge. Plugin says tier words for chain steps, recipe methods and bias rows. The snapshot framework tier is not pinned.

What Larry actually sees from this layer today (PROVEN by theo-method-context.cjs:345-403): recipe and step lines with method source words, at most one "Watch for ... Avoid it ..." line. No claim line, no claim source, no bias quote, no contest flag.

## 3. What the handoff (HANDOFF-2026-12-15-theo-reordered-plugin-surgery.md) gets wrong or misses

1. Item 1 is mostly done. Commit 4fa7f0c3b (2026-12-15 10:29, after the handoff) makes anchor_text rows leads, keeps them out of the named mention and the claims target, and reads `anchor_fulltext` and `anchor_unavailable`. Remaining: project `match.fulltext.anchor_kind` and `anchor_status`, carry `candidates.fulltext`, and add `tag_miss`. The handoff line numbers in brain-client.cjs moved (for example `_isNamedRaw` is now :1896).
2. Go-live line is wrong at the time of this digest. Hosted read at 08:38Z: build 3fa9e4ff, `search_mode: "lexical"`, no `anchor_unavailable`. The 58-07 push card (58-DEPLOY-RECORD.md step 3) asks to confirm the flag is NOT set before the push. Treat tag search as off until one hosted answer shows `anchor_fulltext`.
3. Three reads take nest, not two. find_frameworks_for_problem_type also accepts it (basis not_derivable). brain_ask does NOT accept nest (nest_contract `accepts`, PROVEN). This answers the open check in handoff section 6.
4. `section_kind` is required inside nest and must be one of Theo's 12 compiled section kinds (problem-definition, market-analysis, solution-design, business-model, competitive-analysis, team-execution, legal-ip, financial-model, opportunity-bank, funding, strategy, personas). Any other kind returns `nest.status: "mismatch"`, `reason: "unknown_section"` (nest-scope.ts:133-141). The handoff names only `job_not_in_canon`. Consequences:
   - A chat-sourced job (handoff section 6) still needs a valid section_kind. The handoff gives no rule for which section to send when the turn has no section.
   - An ICM nest whose kind is not one of the 12 gets unknown_section.
   - Plugin CORE_SECTIONS holds 11 kinds (no personas) (lib/core/section-registry.cjs:17-29); FeyMinto checks CORE_SECTIONS only (feyminto/theo-ask.cjs:135-139). The guard proof in Item 0 must use Theo's 12, or nest_contract, not CORE_SECTIONS alone.
   - Theo's section-job canon reads `ratified: false` and `plugin_tag: v2.0.0-beta.83` (nest_contract, PROVEN). The plugin is at beta.112.
5. `explore` is a valid Theo user job (nest-canon.ts user_jobs). The handoff rule "do not send explore" is a plugin goal-gate rule, not a Theo limit. State it that way.
6. Re-pin scope is larger than the digest. data/theo-method-pin.json holds `minto-opportunity-pyramid` with 5 empty step_frameworks lists. Live Theo returns methods on all 5 steps (The Pyramid Principle, MECE, Situation-Complication-Question-Answer, Four Actions Framework / Blue Ocean Strategy; PROVEN by a method_recipe call). So `recipeRefFor` (theo-method-context.cjs:199-212) can never cite the Minto recipe for a method today. Theo also joined about 26 duplicate frameworks on 2026-12-13 (commits c079442f, 80da7c53, 928929b0) and added a Macro Trends alias (f01a8dfd); data/framework-names.json and the guard handle list need the refresh too.
7. Item 7 trigger does not match. Pinned `file-a-source` user_jobs are audit-room, find-problem, prepare-pitch, validate-idea. `file-meeting` is not in the list. The job-match offer path (matchRecipes, theo-recipe-offers.cjs:208-214) will never offer it for a meeting filing. The intake flows need a direct recipe_id request, or the owner adds file-meeting to the recipe in Theo.
8. The handoff says bias profiles and anatomy claims "are already read" and need no surgery. That is only true for one warning line. The claim source (anchors), contested_by, conditions, counter_conditions, bias quote and how are all dropped (section 2). The plugin's own Phase 55 lesson "a claim is born with its source" is not applied to Theo's claims.
9. tier_n_sources was corrected in canon on 2026-12-11 (Theo commit cce336cd, 42 rows). The plugin comment at theo-additive-keys.cjs:96-98 and THEO-FOR-MINDRIANOS.md:71 still describe the old meaning. The "hide 0 sources" rule can stay, but the reason text is stale.
10. Item 0 detail: the recommend_chain arm takes zero optional keys (part8-egress-guard.cjs:629-644), so a shaped call (`shape`, sent at brain-client.cjs:3439) also fails the typed arm today. The new arm must accept `shape` and `nest` together. UNVERIFIED how shaped calls pass the guard today (likely the shape packet path in theoVerdict).
11. Not in any MOS-LEARNING doc and not in the handoff: optional free-text `question` on find_bottlenecks and find_whitespace, and restored persona_card `question` and `mission` (quick-261212-p8r). Under Canon Part 8 these are free-text channels; any plugin use needs the guard decision first.

## 4. Open facts (UNVERIFIED)

- UNVERIFIED: whether THEO_ANCHOR_SEARCH was switched on after 08:38Z on 2026-12-15. Re-run the keyless reader before 412-03 acceptance.
- UNVERIFIED: the live vocabulary_sha256 on hosted Theo. 49-MOS-LEARNING.md names 11a19102...; this digest did not call vocabulary_snapshot (answer is about 58 KB).
- UNVERIFIED: whether the plugin's F.1 option `confidence` (`_blendConfidence`, brain-client.cjs:1750-1756, value 0.5 to 0.9) reaches Larry's words. Theo serves no score; if the number is shown, it conflicts with "never show a score".
- UNVERIFIED: the live count of SCOPED_TO edges (0 on 2026-10-15 per method-claims.ts comment).
- UNVERIFIED: which non-anatomy claim_type values exist in canon today, and their counts. Only `anatomy` and `FEEDS_INTO` are named in Theo text.
- UNVERIFIED: whether Theo's section-job canon (beta.83) still equals the plugin's current section-job map. The plugin added sections or jobs after beta.83 is ASSUMED possible, not checked.
- UNVERIFIED: how the guard handles a nest UUID in the generic walk (the handoff marks this ASSUMED too).
