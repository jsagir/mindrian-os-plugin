---
phase: 411
step: research (Elephant)
date: 2026-12-14
repo_head: 272d8dbdb (main)
theo_head: 34a31dc3 (main, read only; re-pinned 2026-12-14 after 58-06b planning commits)
---
# Phase 411 research: Theo meaning search in MindrianOS

Marks: PROVEN = seen in code or run here. ASSUMED = read in a document, not run. GUESS = a judgement with no proof.
Line numbers are at repo head 272d8dbdb and Theo head 34a31dc3. Theo 58-06b (folded reads, eval-only arms in src/retrieval/flag.ts lines 33 to 40) does not change the answer bytes; Theo test "58-06b: the folded answer equals the 58-05 answer byte for byte" pins it (PROVEN by read).

## 1. The wire shape from Theo Phase 58 (checked against code and tests)

### 1.1 brain_ask question mode

- PROVEN. Flag off: the answer has `search_mode: 'lexical'` today. It is not a new key.
  Source: Theo `src/mcp/content/brain-ask.ts` lines 1392 to 1409. Golden `GOLDEN_FLAG_OFF_BARE`,
  `tests/unit/brain-ask.test.ts` line 1540.
- PROVEN. Hybrid answer keys (brain-ask.ts lines 1438 to 1455), in this order: `answer_mode`, `rows`,
  `framework_mentions` (only on a mention read failure), `search_mode: 'hybrid'`, the shaped keys
  (`grounding_order`, `problem_type_source`, `rung_source`, only on a shaped call), `encoder`, `fusion`,
  `candidates`, `neighbours`, `neighbours_status` (only `'unavailable'`, only on an expansion failure),
  `query_truncated`, `query_terms`, `effective_top_k`, `script_coverage`, `encoder_coverage`
  (`'english_only'`, only with `script_coverage`), `diagnostics`.
- PROVEN. `encoder` is `{model, revision, dtype}`. CONTEXT says `{model, revision}`; the code adds `dtype`.
  Source: Theo `src/retrieval/hybrid.ts` lines 82 to 86; test `ENCODER_KEY` line 1679.
- PROVEN. Row order: name rows, then meaning rows (at most 5, `HYBRID_FINAL_K`), then chunk rows.
  Source: brain-ask.ts line 1440 (unchanged at 34a31dc3).
- PROVEN. A meaning row (brain-ask.ts lines 834 to 903): `kind` `'framework' | 'recipe'`, `name`,
  `tier` (always `null` for a recipe), `matched_via: 'meaning'`, `match {vector, fulltext, rrf_score}`, then
  capped fields, then `read_next`. A framework meaning row carries the same `summaryOf` fields as a name row
  (definition, definition_from, core_principle, job, why, how, deliverables) and the counts `source_chunks`,
  `sources` (numbers). A recipe meaning row carries only `definition` (from `purpose`), `definition_from:
  'purpose'`, `job` (from `jtbd`), and `read_next: {recipe_id, tools: ['method_recipe']}`.
- PROVEN. `SourceMatch` is `{rank, score, anchor_kind, anchor_status, contribution}` (Theo
  `src/retrieval/fusion.ts` lines 67 to 73). Either source is `null` when that source did not find the method
  (test line 1718: `fused[2].match.vector` is null).
- PROVEN. `anchor_kind` is one of `job`, `name`, `description`. `anchor_status` is `ruled` or `draft`.
  Source: Theo `58-ANCHOR-DESIGN.md` lines 93 to 94. A draft comes from `pws_jtbd_drafts` (OR-58-3).
- PROVEN. Per-source ranks are computed over all methods BEFORE the name rows are removed
  (fusion.ts `fuse`, lines 152 to 167; hybrid.ts lines 549 and 562). So when the person names a method that is
  rank 1 in a source, the first meaning row has rank 2 or more in that source.
- PROVEN. `neighbours` is a list of `{of, via, direction, kind, names}` (hybrid.ts lines 237 to 261).
  `of` is the method name. The branches are fixed (hybrid.ts lines 223 to 234): ALIAS_OF in, FEEDS_INTO out,
  FEEDS_INTO in, COMPLEMENTS both, PREREQUISITE out, PREREQUISITE in, USES_FRAMEWORK in (kind recipe),
  NEXT_IN_RECIPE out, CONCEPT_OF in (kind concept), FIRST_STEP out (from a recipe). At most 3 names per
  branch (`HYBRID_PER_TYPE`), only for the top 3 methods (`HYBRID_EXPAND_METHODS`).
- PROVEN. Fallback (brain-ask.ts lines 1418 to 1435): today's lexical keys plus `encoder` and
  `vector_unavailable: {reason}`, `search_mode: 'lexical'`. Theo test lines 1807 to 1818 pin that the fallback
  answer minus `encoder` and `vector_unavailable` equals the flag-off golden byte for byte.
- PROVEN. The reason is one of 6 values (hybrid.ts lines 71 to 78): `encoder_loading`, `encoder_failed`,
  `encoder_files_missing`, `encoder_timeout`, `vector_index_missing`, `vector_query_failed`.
- PROVEN. A hybrid answer with no meaning row is not a failure: `search_mode` stays `'hybrid'` (test line 1787).
- PROVEN. A name row is never repeated as a meaning row (test lines 1737 to 1744).

### 1.2 normalize_framework_name

- PROVEN. Only on `FRAMEWORK_NOT_FOUND` with the flag on (normalize-framework-name.ts lines 220 to 251).
  Hybrid: `coverage`, `refusal`, `search_mode: 'hybrid'`, `encoder`, `meaning_candidates` (at most 3,
  `NORMALIZE_MEANING_CANDIDATES`), `diagnostics`. Each candidate is `{kind, name, match}`.
- PROVEN. The normalize fallback has NO `search_mode` key. It is `coverage`, `refusal`, `encoder`,
  `vector_unavailable`, `diagnostics` (lines 230 to 236). CONTEXT does not say this.
- PROVEN. `canonical` stays absent on every not-found answer. Exact, alias and folded hits do not change.

### 1.3 theo_health

- ASSUMED (58-05-SUMMARY). Optional `encoder {status, model, revision}` only with the flag on.
- PROVEN. Plugin consumers read only `health.mode` (lib/core/doctor/class-m-brain-smoke.cjs line 254;
  lib/core/brain-prewarm.cjs line 190 sends the probe only). A new `encoder` key changes nothing.

### 1.4 Status of the flag

- ASSUMED (58-GATE.md). Quality passed (job recall@5 0.067 to 0.867, plain 0.100 to 0.811, name 0.767 to 1.000).
  Hit@1: job 0.700, plain 0.800, name 0.967. G4 latency failed by 73.7 ms. 58-06b (speed fix) is planned.
  The hosted flag is off.
- PROVEN. The gate run files store only the ranked item names per question, not the per-source ranks
  (`eval/runs/gate-flag-on.json`, key `items`). So the precision of a "both sources rank 1" rule cannot be
  measured from the stored runs.

## 2. Findings F1 to F6, checked in code

A probe ran an invented hybrid fixture through the current `_composeTheoAsk` and `_attachFrameworkClaims`
(scratch script, no network). Output is quoted where it proves a finding.

| id | verdict | evidence |
|---|---|---|
| F1 | PROVEN | `_namedFrameworkMention` lib/core/brain-client.cjs line 1899, filter at line 1900 takes every `kind 'framework'` row. Probe: a meaning row gave `{"framework":"Trending to the Absurd","framework_source":"named","chain_framework":"Four Lenses"}`. |
| F2 | PROVEN | `_projectGroundingRow` line 1810; a non-framework row falls to the chunk projection at line 1836. Probe: the recipe row became `{}` in `grounding.rows` (all four keys undefined, dropped by JSON). |
| F3 | PROVEN, with a correction | `out = Object.assign({}, payload)` at lines 2088 and 2134. Probe top-level keys: `answer_mode,rows,search_mode,encoder,fusion,candidates,neighbours,query_truncated,effective_top_k,directive,next_gate,grounding`. `grounding` has no meaning key. Correction: on the MCP path `wrapDirective` (lib/core/directive-envelope.cjs lines 175 to 227) copies only named keys (`directive`, `next_gate`, `egress_disclosure`, `refusal`, `grounding`). So the raw top-level copy never reaches the model. It reaches only in-process callers of `ask()`. |
| F4 | PROVEN | `_attachFrameworkClaims` line 1864, `rows.find(... kind === 'framework')` at line 1866. Probe: claims were read for the meaning lead. |
| F5 | PROVEN in part | See section 4. The job sentence passes; "I want to push a trend to its extreme" and "we need to understand why customers leave" block with `sprouts_required` / `edge_rule`. NOT reproduced: "2M" is not blocked on the brain_ask path. It is blocked only by `classify()` with no tool name (`content_set`, pattern `\b\d+(?:\.\d+)?[KMB]\b`). With `toolName: 'brain_ask'` the verdict is `allow` / `generic_question`. |
| F6 | PROVEN | lib/core/research-planner/canon-release.cjs line 56 (`TOOL`), `interpret` lines 303 to 316, `releaseTerm` lines 374 to 462. Not-found with leads gives `{kind: 'miss'}` today; the leads are dropped. |

### 2.1 The spike patch (411-DRAFT-SPIKE.patch)

- PROVEN. The spike does not run. It passes a variable `meaning` to `_guidedDirective` and adds
  `grounding.meaning`, but never declares it. Run on a scratch copy: `ReferenceError: meaning is not defined`
  at the catch-path call. The try path throws first, the catch path throws again, and `_composeTheoAsk`
  rejects. `ask()` has no guard around it, so the brain_ask tool call fails.
- PROVEN. The spike does not fix F3 (top-level raw keys) or F4 (claims on a lead).
- PROVEN. The spike's confident rule ignores a winning named row and ignores `anchor_status 'draft'`.
- PROVEN. The spike keeps every summary field on a framework meaning row (why, how, deliverables arrays of up to
  12 items of 400 characters). Five such rows can add about 15 KB to the envelope. GUESS on the size: it
  depends on the stored fields.
- PROVEN. The spike drops `encoder.dtype` and does not check `anchor_kind` and `anchor_status` against
  the closed sets.
- PROVEN. The spike applies the meaning directive to every caller of `ask()`, including the machine-template
  callers in section 3.2.
- Useful parts to keep: the `_meaningBlock` null rule for an answer without meaning search, the recipe
  projection, the `matched_via !== 'meaning'` filter, and next methods from the neighbours with no extra call.

## 3. Every plugin consumer of the affected keys

### 3.1 Code

| file:line | reads | what happens with a hybrid or fallback answer today | change needed |
|---|---|---|---|
| lib/core/brain-client.cjs:1810-1836 `_projectGroundingRow` | `kind`, row fields | meaning framework row projected without `match`; recipe row becomes `{}` (F2) | yes (MEAN-01, MEAN-02) |
| lib/core/brain-client.cjs:1899-1905 `_namedFrameworkMention` | `kind 'framework'` | a meaning row wins as `named` (F1) | yes (MEAN-03) |
| lib/core/brain-client.cjs:1906-1914 `_guidedDirective` | named, chain | wrong source label | yes (MEAN-07) |
| lib/core/brain-client.cjs:1864-1886 `_attachFrameworkClaims` | first framework row | claims read for a lead (F4) | yes (MEAN-09) |
| lib/core/brain-client.cjs:2088, 2134 `Object.assign({}, payload)` | all payload keys | raw hybrid keys kept top-level for in-process callers (F3) | yes (MEAN-05) |
| lib/core/brain-client.cjs:2253 `ask()` | composes | no change in logic; passes the new opt | yes (MEAN-08) |
| scripts/mindrian-brain-mcp-client.cjs:322 brain_ask shim | `ask(question, {shape})` | the person's ask path (from the model) | yes, passes `meaningDirective: true` (MEAN-08) |
| scripts/mindrian-brain-mcp-client.cjs:192-201 `attachAuto` and lib/brain/method-context-reader.cjs:167-199 `autoContext` | `next_gate.options[].framework`, `grounding.chain_status` | the auto method_context names a chain method even when the directive names another one (true today for a named row too) | yes for the meaning case only (MEAN-12) |
| scripts/mindrian-brain-mcp-client.cjs:291 brain_ask description | text | says nothing of meaning search | yes (MEAN-14) |
| lib/core/directive-envelope.cjs:175-227 `wrapDirective` | named keys only | strips top-level hybrid keys; passes `grounding` shallow | no change; it carries `grounding.meaning` as is |
| lib/mcp/brain-router.cjs:470, 545-547 | template question; `directive.guided.framework` as a display anchor | a meaning pick over a machine template could become the anchor if the directive took it | no change if the meaning directive is opt-in (MEAN-08) |
| lib/core/rs-chain-feeder.cjs:147-157, 203-232 | template question; options and `guided.framework` | same as brain-router | no change if opt-in |
| scripts/rs-explain-command.cjs:145-166 | template naming a framework; options and `guided.framework` | the named row wins today and still wins | no change |
| lib/core/part8-split-route.cjs:362 | `bc.ask(sprout)` | sprout path; gets the envelope | no change if opt-in |
| scripts/part8-shape-acceptance.cjs:506-510 | bare and shaped ask | acceptance script | no change |
| lib/core/research-planner/canon-release.cjs:303-316 `interpret` | `canonical` | not-found with leads reads as a plain miss | yes (MEAN-10) |
| lib/brain/chain-recommender.cjs:714-723 | `canonical`, `name`, `normalized` at top level | the leads are nested, so no false name is read | no change (PROVEN by read) |
| scripts/check-flagship-floor.cjs:176, scripts/build-brain-census.cjs:860, 893 | normalize with known names | exact hits do not change | no change |
| lib/core/doctor/class-m-brain-smoke.cjs:249-254 | `theo_health.mode` | the encoder key is ignored | no change |

### 3.2 Who builds the brain_ask question today (Part 8 path, end to end)

- PROVEN. The person's path: the model (Larry) writes the question and calls the `brain_ask` tool of the
  mindrian-brain server. scripts/mindrian-brain-mcp-client.cjs line 322 passes it to `brainClient.ask`.
  On the CLI the PreToolUse hook (hooks/hooks.json line 212, scripts/part8-egress-guard-hook.cjs line 450)
  classifies it first with the full tool name.
- PROVEN. Inside `ask()` (brain-client.cjs lines 2201 to 2260): `_cutPasteForTheo` (quoted spans cut),
  then `_typedFreeformGate` (`theoVerdict`, must be `allow`), then `callTool` (`classify` with `wire: true`;
  a block or an ambiguous call with an edge or body is refused). No network before these checks.
- PROVEN. Machine-template callers, not the person's words:
  lib/mcp/brain-router.cjs line 470 (`'recommend a framework for a ' + definition + ' definition ' + complexity + ' problem'`),
  lib/core/rs-chain-feeder.cjs lines 147 to 157 (`'what frameworks feed into the reverse salient framework ...'`),
  scripts/rs-explain-command.cjs lines 145 and 147 (`'what frameworks chain from <name> via FEEDS_INTO?'`),
  lib/core/part8-split-route.cjs line 362 (sprouts).
- PROVEN. Desktop chat reaches the same shim through the device bridge (CONTEXT, three surfaces). The
  PreToolUse hook does not run there. `ask()` still runs its own two checks.

### 3.3 Larry text that reads these keys

| file:line | text today | effect with hybrid on |
|---|---|---|
| agents/larry-extended.md:101 (generated into skills/larry-extended/SKILL.md:83 by scripts/build-larry-skill.cjs) | "Run the method ... or the one a `brain_ask` framework row names, in the same turn" | every meaning row is a framework row, so Larry would run a lead as if the person named it |
| agents/brain-query.md:60-61 | "at most 12 words"; read options and `directive.guided.framework` | no word on meaning rows or the meaning pick |
| references/brain/query-patterns.md:9-15, 61 | same 12-word sprout rule; `directive.guided.framework` is "the matched anchor" | same |
| skills/act/SKILL.md:170-171, commands/act.md:169-170 | `directive.guided.framework` "carries the matched anchor framework" | same |
| skills/larry-personality/SKILL.md:201-214 | thin grounding: empty `grounding.rows`, normalize zero matches | a lead or a lexical fallback must not read as a match |
| scripts/mindrian-brain-mcp-client.cjs:291 (tool description) | describes `grounding.rows` only | the one text every surface reads at call time |

## 4. Part 8 check of the ask phrasing (scope item 6)

Method: a scratch script ran the exact pre-wire steps of `ask()` (`classifyAndCut`, `theoVerdict`,
`classify` with `wire: true`, `carriesEdgeOrBody` on ambiguous), with no room bound
(`roomStatus 'unbound'`). The hook path (`classify` with the full MCP tool name) gave the same verdicts.
All asks are invented.

| # | ask | words | verdict | class / token |
|---|---|---|---|---|
| 1 | When I see a trend, I want to push it to its extreme so I can find the opportunity | 17 | sent (allow) | generic_question |
| 2 | When I study a market, I want to find the job customers hire a product for | 15 | sent | generic_question |
| 3 | When we test a new idea, we want to find the riskiest assumption first | 13 | sent | generic_question |
| 4 | what method helps me test an assumption | 7 | sent | generic_question |
| 5 | which method helps find the root cause of a recurring problem | 11 | sent | generic_question |
| 6 | how do I push a trend to its extreme | 9 | sent | generic_question |
| 7 | how to find hidden opportunities in an industry | 8 | sent | generic_question |
| 8 | I want to push a trend to its extreme | 9 | BLOCK | sprouts_required / edge_rule |
| 9 | we need to understand why customers leave | 7 | BLOCK | sprouts_required / edge_rule |
| 10 | my customers churn after the first month | 7 | BLOCK | sprouts_required / edge_rule |
| 11 | what method helps a startup grow to 2M users | 9 | sent | generic_question |
| 12 | how will a trend look in 2035 | 7 | sent | generic_question |
| 13 | what method did Sarah Cohen use to test her assumption | 10 | sent | generic_question |
| 14 | what method helps Acme Robotics find a new market | 9 | sent | generic_question |
| 15 | what method helps a clinic in Tel Aviv reduce wait times | 11 | sent | generic_question |
| 16 | what is trending to the absurd | 6 | sent | generic_question |
| 17 | I need to find out what job my customers are really hiring my product to do | 17 | BLOCK | sprouts_required / edge_rule |
| 18 | push a trend to its extreme | 6 | sent | generic_question |
| 19 | When a trend appears, I want to push it to its extreme | 12 | BLOCK | sprouts_required / private_marker |
| 20 | When I see a trend, I want to push it to its extreme | 13 | sent | generic_question |
| 21 | When a team sees a trend, it wants to push it to its extreme | 14 | sent | generic_question |
| 22 | When a founder sees a trend, they want to push it to its extreme to find an opportunity | 18 | sent | generic_question |
| 23 | what method helps my team test an assumption | 8 | BLOCK | sprouts_required / private_marker |
| 24 | a 47-word first-person job sentence | 47 | BLOCK | sprouts_required / private_marker |
| 25 | email me at a@b.com about a method | 8 | BLOCK | content_set |
| 26 | normalize_framework_name raw "TTA", "trend to the extreme", "push trends far", "Acme method" | 1 to 3 | ambiguous (no release receipt); canon-release sends only with the navigator release | unknown |

What the table proves (PROVEN):
- The verdict of a first-person job sentence depends on its length. The shape helper
  (lib/core/part8-sprout-shape.cjs lines 71, 74, 777, 790) calls 12 words or fewer a sprout and 40 words or
  more a long edge. On a sprout and a long edge the private marker rule runs
  (lib/core/part8-egress-guard.cjs lines 2122 to 2128: `(^|[,;:.!]\s+)(i|we)\s+\p{L}` and `(my|our)\s+\p{L}`).
  On a 13 to 39 word edge it does not. So rows 19 and 20 differ by one word. A first-person job sentence is
  a fragile phrasing.
- A third-person job sentence and a "what method helps" question with no "my" or "our" pass at every
  length tested (rows 4, 5, 21, 22).
- With no room bound, the guard does not block a person name, a company name, a place or a number
  (rows 11 to 15). The room lexicon catches only names the bound room recorded (brain-client.cjs lines 528 to
  534 pass `roomDir` only when bound). So the phrasing rule in Larry's text is the main control for names,
  numbers and places. The guard is the backstop for room terms.
- UNVERIFIED: the same asks with a bound room. The lexicon then adds room terms. No room was bound for
  this probe.

Design consequence (CTO decision, reviewable): the guard does not change. Larry writes the ask as a
third-person job sentence or as a "what method helps" question, with no I, we, my, our, names, numbers or
places, at most 30 words.

GUESS: a third-person job sentence retrieves about as well as Theo's first-person job anchors, because the
encoder compares meaning, not pronouns. Not measured. The 58-06 gate questions are first person
("When I study the future of my market ..."). A Theo-side re-run of the job split in third person would
measure it. That is Theo work and out of scope here.

Conflict found (PROVEN): agents/brain-query.md line 60 and references/brain/query-patterns.md lines 14 to 15
say every Brain call is a sprout of at most 12 words. The guard allows a generic question up to 39 words.
The design keeps the 12-word rule for split-route sprouts and adds one generic method question of at most
30 words.

## 5. Test harness

- PROVEN. Suites that drive the brain-client composition, all green at 272d8dbdb except one known red:

| suite | exit | note |
|---|---|---|
| tests/test-261213-dnf-named-framework-wins.cjs | 0 | node:test; drives `bc._test._composeTheoAsk(payload, question, DEPS, {rung})` with invented rows |
| tests/test-339-theo-ask-compose.cjs | 1 | KNOWN RED before this phase: Arm 3a expects the sentinel keys without `tripped_by` (brain-client.cjs line 1146 adds it). Signature: `'tripped_by'`. Not caused by 411. |
| tests/test-brain-client-theo-rows-shape.cjs | 0 | SSE body fixtures |
| tests/test-fw-claims.cjs | 0 | `_attachFrameworkClaims` with an injected `methodClaims` |
| tests/test-396-compose-envelope.cjs | 0 | |
| tests/test-407-theo-sync.cjs | 0 | additive key tables |
| tests/test-261212-r7t-theo-tie-order.cjs | 0 | |
| tests/test-261212-u5k-utility-command-filter.cjs | 0 | |
| tests/test-257-envelope-passthrough.cjs | 0 | `wrapDirective` key order |
| tests/test-tr-shim.cjs, test-tr-context.cjs, test-tr-pin.cjs, test-tr-readers.cjs, test-tr-tripwire.cjs, test-tr-chat-text.cjs, test-tr-offer-read.cjs | 0 | MCP shim through tests/helpers/brain-capture-server.cjs |
| tests/test-366-gated-term-release.cjs, tests/test-366-mcp-release-route.cjs | 0 | canon release |
| tests/test-3692-theo-verdict.cjs | 0 | guard verdicts |
| tests/test-265-mcp-description-hygiene.cjs | 0 | 336 checks on tool descriptions (no em dash, no backend noun) |
| tests/test-larry-skill.cjs | 0 | SKILL.md must equal `render()` of scripts/build-larry-skill.cjs |
| tests/test-359-prose-budget.cjs | 0 | B5 freezes the sha256 of agents/larry-extended.md minus the Decision Gates span; any edit needs a dated re-base line |
| tests/test-3696-voice-first-budget.cjs | 0 | agents/larry-extended.md body 13,529 B, max 13,530 B; machinery share 30.0, max 30 |
| tests/test-3696-skill-budget.cjs | 0 | skills/larry-personality/SKILL.md 25,572 B, max 29,347 B; machinery share 14.7, max 15 |

- PROVEN. The Larry agent body has 1 byte of headroom and no machinery headroom. Any Larry agent change must
  be byte-neutral or shorter, with no new tool or key names.
- PROVEN. The run-all pattern for a new phase is tests/run-all-408.sh: `run` and `run_known` helpers,
  an explicit list `TESTS_4xx` that must equal `ls tests/test-4xx-*.cjs` (a mismatch is one FAILED leg),
  then neighbour suites, then reader checks. Exit 0 PASSED, 77 SKIPPED, other FAILED.
- PROVEN. Theo goldens for the plugin side do not exist. The plugin needs its own goldens of today's
  envelope, captured at 272d8dbdb before any code change (the Theo pattern: golden in the red commit).

## 6. Facts that shape the design

1. PROVEN. A fallback answer differs from a lexical answer only by `encoder` and `vector_unavailable`. If the
   client drops those two from the top level and adds only `grounding.meaning`, the fallback envelope minus
   `grounding.meaning` equals the lexical envelope.
2. PROVEN. An old Theo build and a flag-off build both send `search_mode: 'lexical'` with no
   `vector_unavailable`. A rule "meaning block only when `search_mode` is `hybrid`, or `lexical` with a
   `vector_unavailable` object" keeps both byte-identical.
3. PROVEN. A meaning pick name may not be in data/framework-names.json (probe: "Outcome-Driven Innovation"
   resolves to null in `_resolveFrameworkName`; "Trending to the Absurd", "Macro Trends", "Megatrends" resolve).
   Then `method_view` answers `unknown_name` or `no_pin`. Larry must fall back to the pick's own row fields.
4. PROVEN. A recipe `method_view` matches a pinned recipe by title or by `recipe_id` (method-context-reader.cjs
   lines 214 to 216). So the pick carries `recipe_id` for a recipe.
5. ASSUMED. The canon-release result reaches the host through gate_answer `chain_result`. Not traced to the
   rendered reply in this step.
6. GUESS. "Both sources rank 1, no draft anchor, no named winner" is a high-precision rule. Hit@1 of the fused
   list is 0.700 (job) and 0.800 (plain); the subset where both sources agree should be higher. Not measured
   (section 1.4).

## 7. Live leg feasibility (added in the review revision)

- PROVEN. /home/jsagi/Theo/dist/index.js exists (built 2026-12-14). Theo HEAD 34a31dc3; `src/generated/build-stamp.ts`
  and `sync-drift.ts` are modified in the Theo work tree (another session). The dist may not equal HEAD.
- PROVEN. The encoder files exist: /home/jsagi/Theo/models/Xenova/bge-small-en-v1.5/ holds REVISION, config.json,
  onnx/, the tokenizer files.
- PROVEN. ~/.secrets/theo-graphrag.env exists (mode 600) and holds a `NEO4J_URI=` key. Only the key names were
  read. No value was printed.
- PROVEN. There is no env override for the models folder (Theo src/retrieval/encoder.ts line 43,
  `DEFAULT_MODELS_DIR` is `../../models` from dist/retrieval). A deterministic fallback is a scratch copy of
  dist/ and package.json with a node_modules link and no models/ folder: the encoder answers `encoder_files_missing`.
  A first call before the encoder is ready (about 629 ms after start, 58-GATE) gives `encoder_loading`, but that is a race.
- UNVERIFIED. No live call was made in this step. The live leg is feasible on this machine by the facts above.
- PROVEN. The `pick` margin data (score per source per meaning row) is in every hybrid answer (`match`), so the
  client can compute the margin rule from the raw rows with no extra call.
