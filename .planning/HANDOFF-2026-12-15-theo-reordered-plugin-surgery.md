---
date: 2026-12-15
audience: MindrianOS-Plugin developers (GSD executors and planners), Larry
source_contracts: Theo .planning/phases/58-*/58-MOS-LEARNING.md, 58-GATE.md, 49-*/49-MOS-LEARNING.md, 56-*/56-MOS-LEARNING.md, 55-*/55-MOS-LEARNING.md, 54-*/54-MOS-LEARNING.md, Theo docs/THEO-FOR-MINDRIANOS.md
plugin_base: main at 689762ab3 (v2.0.0-beta.112 pre-release)
canon_checked: docs/MINDRIAN-CANON.md v1.30, Part 8 (lines 264-324)
---

# Handoff: plugin surgery to use the re-ordered Theo

## 1. Nutshell

Theo can now find a method from the person's own words (tag search), and it can put the methods that serve a user job first.
The plugin still reads Theo the old way: it treats every method row as "the person named this", and it never says which job the room is doing.
Nothing breaks if we do nothing. Every new key is additive, and unscoped calls keep their exact bytes. We only leave value on the table.
The biggest risk is our own egress guard: two of the new calls fail its exact-key rules today. So the guard rows change first, with tests, and the Part 8 rule itself does not change in this work.
Go-live: Phase 49 job-fit is live on hosted Theo. Phase 58 tag search (flag THEO_ANCHOR_SEARCH) is being switched on 2026-12-15. Before you rely on it, check `theo_health` `build_stamp` and see one `brain_ask` answer with `search_mode: "anchor_fulltext"`.

A picture to hold: Theo used to be a librarian who only found a book when you said its exact title.
Now it also reads the back cover of every book (the tags), and it can sort the shelf by the job you are doing.
The plugin still walks in, says a title, and ignores the sorted shelf.

## 2. The surgery list, ranked by value to the navigator

Every item below follows one rule from Canon Part 8 (docs/MINDRIAN-CANON.md:270-283, v1.30): LOCAL data -> BRAIN: NO; allowed queries carry only generic handles.
A `job_id` from the closed list of 20 is a generic handle. A section kind from the registry is a generic handle. A random UUID v4 `request_id` is a generic handle.
Room content (claims, names, artifact text, meeting text) never goes to Theo.
The owner ruling of 2026-11-08 (shape packet) already allows "a closed-vocabulary problem shape plus the generic question". The guard enforces it at lib/core/part8-egress-guard.cjs:1726-1738 (theoVerdict order) and :1334 (240 character cap on the shaped question).

### Item 0 (do first, enabler): make the egress guard accept the new handles

Why first: without it, items 2 and 3 either get blocked or go out as "ambiguous with a disclosure". Either result spoils the work.

What to change:
- The `recommend_chain` typed arm takes exact keys `problem_type`, `max_steps` and zero optional keys. lib/core/part8-egress-guard.cjs:629-644. A `nest` key fails the arm.
- The `commands_for_problem_type` typed arm takes `problem_type` plus optional `limit` only. lib/core/part8-egress-guard.cjs:712-720.
- A failed arm falls to the generic content walk. There, the UUID in `nest.request_id` can trip the "unknown identifier" content rule (lib/core/part8-egress-guard.cjs:1734-1736). ASSUMED, not run: write the test to prove or refute it.

The Theo field to allow: `nest: {section_kind, job_id, request_id}`.
Theo validates `section_kind` and `job_id` by slug pattern and `request_id` by a UUID v4 pattern (Theo src/mcp/content/nest-scope.ts:95-97).

The Part 8 check: add `nest` as an optional typed sub-object with three closed proofs:
- `job_id` by enum membership in the pinned `user_job_ids` (data/theo-method-pin.json, the same `enumListFrom: 'user_job_ids'` source the `theo_find_job` row already uses at lib/core/part8-egress-guard.cjs:889).
- `section_kind` by membership in section-registry CORE_SECTIONS.
- `request_id` by an exact UUID v4 pattern, generated locally per call.
- Any other key under `nest` blocks. Do not widen the free-text walk.

Test first: a payload with a valid `nest` allows as `known_tool_shape`; an unlisted job id, a free-text section kind, a non-UUID request id and an extra key each block. Put it next to lib/core/part8-egress-guard.test.cjs.
Acceptance: the existing recommend_chain and commands_for_problem_type guard tests stay green, and the new cases pass. `brain-boundary-scan` passes. A Canon Custodian review is on the plan (Canon Part 8 PR gate, MINDRIAN-CANON.md:300-304).

### Item 1: read tag rows as leads, not as names (fixes a live mis-read)

This is the highest value change, and it also prevents a wrong answer once the flag is on.

What is wrong today: the plugin knows only two row kinds, "named" and "meaning". Every framework row whose `matched_via` is not `meaning` counts as named.
- `_isNamedRaw` at lib/core/brain-client.cjs:1891-1893.
- `_namedFrameworkMention` at lib/core/brain-client.cjs:2036-2042. A tag row would win `directive.guided.framework` with `framework_source: 'named'`, as if the person said the method.
- `_claimsTarget` at lib/core/brain-client.cjs:1990-1998. A tag row would get a claims read as a named method.
- `_projectGroundingRow` at lib/core/brain-client.cjs:1843-1859 keeps `matched_via` but drops `match`, so `anchor_kind` and `anchor_status` never reach Larry.
- `_meaningBlock` at lib/core/brain-client.cjs:1934-1960 knows only `search_mode` `hybrid` and the lexical fallback with `vector_unavailable`. It ignores `anchor_fulltext` and `anchor_unavailable`.

What to change: add a third row class, "tag lead", for `matched_via: "anchor_text"`.
- Treat it like a meaning row in every named-row check: never a mention, never a tie, never a claims target on its own.
- Project only `match.fulltext.anchor_kind` (`name`, `job`, `description`) and `match.fulltext.anchor_status` (`ruled`, `draft`). Drop rank and score. Larry never says a score.
- Read `search_mode: "anchor_fulltext"` and `candidates.fulltext` (count) into the grounding summary.
- `neighbours` already has a reader (`_nextMethods`, lib/core/brain-client.cjs:1918-1931). Reuse it for the first tag lead. Do not write a second one.

Theo fields: `search_mode`, `rows[].matched_via`, `rows[].match.fulltext.{anchor_kind, anchor_status}`, `candidates.fulltext`, `neighbours`, `neighbours_status`.

How Larry says it ("why this method"): one plain clause tied to the tag kind.
- `job`: "Theo suggests X because it is built for the job you describe."
- `description`: "Theo suggests X; its description matches what you are after."
- `name`: "Theo suggests X; your words come close to its name."
Then Larry checks fit with the person. A tag match is a lead, not a verdict (58-MOS-LEARNING.md "A tag match is a lead"). The larry-personality rule already says "never call a lead a match" (skills/larry-personality/SKILL.md:215).

Part 8 check: none new. This is a read of Theo's answer. The question already passes the guard.

Test first: a fixture `brain_ask` answer with one `exact` row and two `anchor_text` rows. Expect the exact row as the mention, the tag rows as leads with `anchor_kind` and `anchor_status`, and no score in grounding. A second fixture with only tag rows: expect no named mention and no claims read.
Acceptance: tests/test-261213-dnf-named-framework-wins.cjs and the 411 meaning tests stay green. A flag-off answer stays byte-identical.

### Item 2: send the room's goal job as nest scope (job-first next move)

What is wrong today: the plugin knows the job at call time and does not send it.
- suggest_next calls `chainOfferForReach` at lib/mcp/tools/sensors.cjs:559-563, then reads the goal job at :570 (`goalJobFor(roomDir)`). The order is backwards for this use.
- `chainOfferForReach` calls `brainClient.recommendChain(problemType)` with no job (lib/brain/chain-recommender.cjs:604, :626).
- `recommendChain` builds only `{problem_type, max_steps}` or `{problem_type, max_steps, shape}` (lib/core/brain-client.cjs:3421-3437).
- FeyMinto already builds `job_id` and `section_kind` per nest (lib/core/feyminto/theo-ask.cjs:135-139) but sends neither (plan at :296-298). Its own comment says no Theo read takes them (:17-19). That is no longer true.
- The Theo face tells the person the job was not sent (lib/core/feyminto/theo-face.cjs:238-239, :369-370, "THEO-PREP item 1"). Those lines change once the job is sent.

What to change:
- Read the goal job before the chain offer in suggest_next, and pass it down: `chainOfferForReach(top, { goalJob })` -> `recommendChain(problemType, steps, { nest })`.
- In theo-ask.cjs, add `nest` to the `commands_for_problem_type` and `recommend_chain` reads when `handles.job_id` exists. Record it in `handles_on_wire` so provenance stays honest.
- Use only a job id that is in the pin's `user_job_ids`. Do not send `explore` or any id the goal gate refuses.

Theo fields to read: `ranking` (names the job-first rule), `nest.job_match.by_step[]` (fit mark per step), `fit_source` (`command`, `statement`, `both`), the ruled statement with `pws_jtbd_pws_backed`, `via: "alias_twin"`, `job_match.basis`.
- Add these to the pick-lists in lib/core/theo-additive-keys.cjs:24-25. Today `THEO_CHAIN_ADDITIVE_KEYS` is only `['chain_tier']`, so the new block is dropped.

How to rank the next move: keep Theo's order. Do not re-rank. Use the fit mark only to choose the words:
- A step that serves the job: "Theo puts X first because it serves your job (prepare-pitch)."
- A fit of `none` is common and means "not declared for this job", not "bad method" (49-MOS-LEARNING.md).

Handle `job_not_in_canon`: it is a typed answer with no candidates read. Do not retry with the same id. Fall back to the unscoped call once, and log a doctor WARN that the pin and JOB_VOCABULARY drifted.

Part 8 check: Item 0 must land first. The job id is one of 20 closed ids. The section kind is a registry key. The request id is a fresh UUID v4. Nothing from the room text goes.

Test first: a stubbed callTool records the wire payload. Expect `nest` with a pinned job id, a valid UUID, and no other key. Expect an unscoped payload byte-identical to today when the room has no goal job. Expect `job_not_in_canon` to produce one unscoped call and no loop.
Acceptance: suggest_next shows the job-first chain on a room with a goal job. The Theo face no longer prints "Job was not sent" when it was sent. tests/test-c8j-suggest-next-offer.cjs stays green.

### Item 3: tag first, meaning on miss (owner correction 2026-12-15)

Target behaviour: lexical keyword search is the last resort, not the fallback.
The order is: tag search, then meaning search when the tag search misses, then plain lexical.

What a miss is (plugin side):
- No `anchor_text` row and no named row in a `search_mode: "anchor_fulltext"` answer, or
- `search_mode: "lexical"` with `anchor_unavailable.reason` (`anchor_index_missing`, `anchor_query_failed`, `anchor_read_timeout`).

What Theo has (58-GATE.md):
- The meaning path is built on canon: 959 MethodAnchor nodes, 384-dim Xenova/bge-small-en-v1.5 q8, flag THEO_HYBRID_SEARCH.
- It passed quality: job gate recall@5 0.067 to 0.867, plain gate recall@5 0.100 to 0.811, name gate recall@5 0.767 to 1.000 with 0 name questions lost (n 30 each).
- It failed only latency: warm p90 728.7 ms against a budget of 655.0 ms. Per the coordinator's reading of the gate, the tail sits on the first call of each question, from candidate expansion.
- The shipping tag mode scores job gate recall@5 0.067 to 0.800 and plain gate recall@5 0.100 to 0.744 (hit@5: job 0.067 to 0.800, plain 0.133 to 0.800).
- All job and plain figures are upper bounds (leakage, audit finding B1). A blind test of 30 questions is pending.

Today there is no per-call switch: both modes are server flags (Theo src/index.ts:122, src/mcp/content/brain-ask.ts:1392-1397). So the plugin cannot ask for the meaning path yet.

The Part 8 tension, stated plainly:
- A meaning search works best on "the need plus its context".
- The context comes from the room. Canon Part 8 (v1.30, docs/MINDRIAN-CANON.md:270-283) says LOCAL data -> BRAIN: NO, and an ambiguous feature goes to separate legal review, "not a flag on this one" (:283).
- Theo Phase 57 removed content enforcement on the Theo side (owner ruling 2026-12-11: Part 8 is a plugin rule). So the plugin guard is now the only line. Any change here is a canon change, not a code tweak.

The three options:
1. Owner ruling: allow the need text (and some context) to Theo for meaning search. This is a Part 8 canon change and needs the legal review the canon names.
2. The plugin embeds locally and sends only a vector. The plugin already loads the same encoder family (lib/core/semantic-index/embedding-spine.cjs:10-21, bge-small-en-v1.5, 384 dims). A vector derived from room text is still derived room data, so this also needs a ruling.
3. Send only what Part 8 already allows: the generic question the guard passes today (theoVerdict, 240 character cap) plus the closed-vocabulary shape. No context.

Recommendation for this phase: option 3. It needs no guard change, so egress cannot break the work.
- The person's need, worded as a generic methodology question, already passes the guard when it carries no room-local token. The guard does not edit a question: it blocks with a token class or it allows.
- Plugin work: detect the miss, record it in grounding (`tag_miss: true`, reason), and keep the lexical rows labelled as thin footing. When Theo adds the meaning-on-miss path, read its `matched_via: "meaning"` rows with the 411 reader that already exists (lib/core/brain-client.cjs:1828-1840, :1934-1960). No new reader.
- Options 1 and 2 wait for the owner (open question 1).

Theo-side follow-up (for the Theo session, not this plugin phase): run the vector search only when the tag search misses. The latency cost then lands only on misses, which is where it buys recall. This needs its own gate on Theo.

Test first: fixtures for (a) tag hit, (b) tag miss with `anchor_fulltext` and zero tag rows, (c) `lexical` plus `anchor_unavailable`. Expect `tag_miss` only in (b) and (c), and the reason copied from Theo in (c). Expect the wire payload unchanged in all three.
Acceptance: Larry says thin footing on (b) and (c) and does not call any row a match. No guard test changes.

### Item 4: re-pin the vocabulary

What is wrong: the pin holds an old digest. data/theo-method-pin.json:9 reads `62adc55bb853207ef328174d52c51c8d328d3f13201a13ea69b05fd93414e3da`, from build `a3a00998` (data/theo-method-pin.json:3-8).
Theo now serves `vocabulary_sha256` `11a19102ec342c6113e2a7c2d37781fc584ccbb0df3b8b0f450d37021ed2883d` (49-MOS-LEARNING.md item 5). Alias twins were joined; for example Klein's Five C's is now an alias of Klein's Triple Path Model.

What to change: run the existing refresh, do not hand-edit. scripts/refresh-framework-names.cjs --live reads `vocabulary_snapshot` once and `method_recipe` per recipe (:73, :536-560) and writes the pin. Then run --check.
- The doctor module already WARNs on build drift (lib/core/doctor/theo-method-pin-module.cjs:15, :36). Extend it to WARN when the live `vocabulary_sha256` differs from the pin, not only the build sha.
- data/framework-names.json may still list a joined twin as its own method. Let the refresh decide; read its `stale_review` notes.

Part 8 check: `vocabulary_snapshot` sends no arguments (guard row at lib/core/part8-egress-guard.cjs:882-885).
Test first: a pin --check test that fails on the old digest against a fixture snapshot carrying the new one.
Acceptance: --check exits 0. scripts/release-lib/canon-snapshot-gate.sh passes. `user_job_ids` still equals JOB_VOCABULARY (lib/core/section-registry.cjs:528).

### Item 5: draft versus ruled job statements, and how Larry words them

Two sources of "draft":
- A tag row with `anchor_status: "draft"` matched a job statement that is not yet ruled (58-MOS-LEARNING.md).
- In job-fit, draft statements never steer the order; only ruled ones do (49-MOS-LEARNING.md item 3). A statement mapping with `fit_source: "statement"` was drafted by a model and is labelled so.

What to change: carry `anchor_status` and `pws_jtbd_pws_backed` to Larry (items 1 and 2 already project them). Add one line to the source-tag rule in skills/larry-personality/SKILL.md:131:
- ruled and PwS-backed: "(PwS job statement)".
- ruled, not PwS-backed: "(job statement, not yet checked against PwS sources)".
- draft: "(draft job statement, not reviewed)". Never quote a draft as Theo's ruled wording.
Test first: a reply-shape test on the projection: a draft tag row yields the draft tag and never the ruled tag.
Acceptance: the existing source-tag tests stay green; no tier word or score reaches the reply.

### Item 6: English-only tags

The tags are English. A question in another script gets the plain answer and its `script_coverage` as before (58-MOS-LEARNING.md).
The guard already lets a generic Hebrew methodology question pass (lib/core/part8-egress-guard.cjs:1809-1812, owner ruling 2026-11-18).

What to change: before the Theo call, Larry translates the person's need into a short English methodology question in the same turn (the model does this, no new tool). The English question takes the same guard path as any question.
If the plugin did not translate, and the answer shows `script_coverage` `not_in_corpus` or no tag rows, Larry says once that the method search works in English and shows the English question it used.
Part 8 check: the translated question goes through theoVerdict like any question. A translation is not a bypass: room terms in it still block.
Test first: a fixture with a non-Latin question and `script_coverage` set: expect the flag in grounding and no tag-lead claim.
Acceptance: Hebrew rooms still get an answer; nothing silent.

### Item 7: the intake recipe `file-a-source` is pinned but unused

The pin holds it (data/theo-method-pin.json:49), and the guard knows it. No file under lib, commands, skills or agents names it except the guard.
The decision auditor and the opportunity mode already cite their recipes through sidecars (docs/THEO-CONSUMPTION.md:122-130).

What to change: let the intake flows (file a meeting, a paper, a CV) request `method_recipe` with `recipe_id` `file-a-source` through the same recipe-offer path (lib/core/theo-recipe-offers.cjs, lib/core/theo-method-context.cjs:188-242). Accept a step with `frameworks: []` as "practice, no method named" (55-MOS-LEARNING.md).
Show the lesson claims as "owner tier, proposed", never as confirmed (55-MOS-LEARNING.md).
Part 8 check: the recipe id is a closed enum from the pin.
Test first: an offer test for a filing job that expects the `file-a-source` offer and accepts empty step frameworks.
Acceptance: the offer says Theo's `offer.turn1.say` lines word for word (THEO-FOR-MINDRIANOS.md section 4).

Bias profiles (`method_biases`) and anatomy claims are already read (lib/core/theo-additive-keys.cjs:37-38, brain-client.cjs `_attachFrameworkClaims`). No surgery there beyond item 1: a tag lead alone must not trigger a claims read.

## 3. What not to do

- Do not build a second resolver or a second ranker. Theo's order is the order. The plugin chooses words, not ranks.
- Do not re-rank Theo's answer with invented scores, and never show a score, rank, tier name or count to the person.
- Do not send room content to Theo. Do not change the Part 8 rule or the free-text walk in this phase. Only add closed handles to typed guard rows.
- Do not treat a tag row or a meaning row as a name the person said.
- Do not loop on `job_not_in_canon`. Do not retry a tag miss with room context.
- Do not hand-edit the pin digest.
- GSD owns this work. Plugin work runs on main, with no new work branch.

## 4. Suggested GSD phase split

One phase: 412, "Use the re-ordered Theo: tag leads, job-first scope, re-pin".
Plans in order:
1. 412-01 Guard rows for `nest` (item 0). Tests first. Canon Custodian review.
2. 412-02 Re-pin the vocabulary and add the digest WARN (item 4).
3. 412-03 Tag rows as leads, `anchor_fulltext` reader, tag-miss detection (items 1 and 3, plugin side).
4. 412-04 Nest scope on recommend_chain and commands_for_problem_type, job-first words, `job_not_in_canon` (item 2).
5. 412-05 Larry wording: draft and ruled statements, English-only flag (items 5 and 6).
6. 412-06 `file-a-source` intake offer (item 7).
7. 412-07 Live check against hosted Theo: `theo_health` build_stamp, one `anchor_fulltext` answer, one scoped `recommend_chain`; release notes and README refresh.

Plans 1 and 2 have no dependency on the Theo flag. Plan 3 can land before the flag is live, because a flag-off answer keeps its bytes.

First command to run:
```
/gsd-discuss-phase 412
```
(Add the phase with `/gsd-phase` first if 412 is not on the roadmap. The phase touches Part 8, so the EGM design step runs inside it, per CLAUDE.md:184.)

## 5. Open questions for the owner

1. Meaning on miss: keep option 3 (generic question plus shape only, no guard change), or open a Part 8 review for option 1 (need text to Theo) or option 2 (a local vector to Theo)? Recommendation: option 3 now; review the other two only if the blind test shows option 3 leaves real misses.
2. Theo side: should Theo run the vector search only on a tag miss, behind its own gate, so the latency cost lands only on misses?
3. Should the face and Larry show the job-fit reason ("it serves your job") on every next move, or only when the fit mark changes the first step?

## 6. Owner correction 2026-12-15: the job comes from the work, not only from the room

The room goal job is too stiff to be the only source. The job is the context key: it picks which methods Theo puts first, and it locks the answer to what the person is doing now.
Item 2 changes. Resolve the job per call, by relevance, in this order:
1. Chat: the job the person is doing in this turn. The model maps the need to one of the 20 closed job ids, locally. No room text goes to Theo to find it.
2. ICM nest: the job of the active nest (its BRIEF or ROOM.md job, for example design-solution) when the turn works inside that nest.
3. Room: the goal job, only as the fallback.
4. None of the above: the unscoped call, byte-identical to today.
Record the source locally as job_source (chat, nest or room) in handles_on_wire provenance. The wire still carries only the closed job_id, section_kind and request_id, so Item 0 and Part 8 do not change.
When a chat job and the nest job disagree, the chat job wins for that turn; the nest job does not change.
Check during 412-04 which Theo reads accept nest besides recommend_chain and commands_for_problem_type (brain_ask in particular). Do not send nest to a read that does not take it.
Tests: chat beats nest beats room; an inferred id outside user_job_ids falls through to the next source; job_source never reaches the wire.

## 7. Owner correction 2026-12-15: the canon already holds the job-key channel

The handoff missed Canon Appendix D entry 45 (v1.30, docs/MINDRIAN-CANON.md:884): one read-only Theo route with five fixed fields (job_id, phase_id, framework_id, problem_type, cynefin_domain), counsel-signed 2026-12-02, activation pending conditions.
Owner: "the egress kills mindrian, that is why I changed it in canon." Phase 412 therefore builds entry 45 to activation, not a minimal guard tweak:
- The guard rows accept the five fields (and the nest wrapper) as closed proofs. Job id resolved by relevance (section 6).
- The activation conditions become plan deliverables: guard tests, brain-boundary-scan, Canon Custodian review, the clinical route off by default, and the evidence pack from Theo (no retention or forwarding in production, operational metadata and Render log retention written down).
- The person's need text is not one of the five fields. Sending it needs its own canon entry; ask the owner before building it.
