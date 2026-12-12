# How the plugin reads Theo answers

Phase 407 plan 12 (requirement DA407-15, owner addition 2026-12-11).

## What this note is for

Theo answers with more keys over time. This note is the plugin side of the deal: it lists every place in the plugin that reads a Theo answer, which Theo keys each place carries onward, and the rules for saying where a route step comes from. When Theo adds a key, this note tells you the one line to change and the test to run. It changes nothing that the plugin sends to Theo.

## Theo's side of the contract

Theo's own usage contract for MindrianOS is `docs/THEO-FOR-MINDRIANOS.md` in the Theo repository, written by Theo dev and committed at Theo commit 886ef56d (2026-12-11). Read Theo's file first; this note follows it. The key list below came from Theo dev's Phase 53 delivery note of the same day.

## Where the plugin reads a Theo answer

| File and function | Theo tool | Keys read | Carried onward to |
|---|---|---|---|
| `lib/core/brain-client.cjs` `_composeTheoAsk` | `brain_ask`, `recommend_chain`, `query` | the `brain_ask` rows; per step `framework`, `rank`, `step`, `degree` and the step table below; on the chain `coverage`, `chain_coverage`, `evidence`, `grounding_order` and the chain table below | Larry's envelope: `next_gate.options[]` (with `tier_words`) and `grounding` (with `chain_tier_words`) |
| `lib/brain/chain-recommender.cjs` `chainOfferForReach` | `recommend_chain` | `chain` (kept as the reply array), `note`, the chain table | the `suggest_next` chain offer (with `chain_tier_words`) |
| `lib/brain/chain-recommender.cjs` `adaptChainToRunInput` | `recommend_chain` | the framework name of each step only | the `chain_run` start contract (framework names only) |
| `lib/core/feyminto/theo-ask.cjs` `askTheoForNest` | `find_frameworks_for_problem_type`, `commands_for_problem_type`, `recommend_chain`, `framework_neighborhood` | chapters and coverage, command rows, route steps (verbatim), neighborhoods, the chain table | the theo-ask result: `results.route` and `results.route_chain` |
| `lib/core/feyminto/theo-face.cjs` `renderTheoFace` | none (reads the theo-ask result) | named fields of each route step, including `provenance_tier`, `tier_n_chunks`, `tier_n_sources`; `results.route_chain.chain_tier` | the side panel Theo face body (tier words per step, the weakest-step line, one limitation line) |
| `lib/mcp/brain-router.cjs` `brainRoute` | `brain_ask` (through the composed envelope) | `options[].framework`, `options[].commands`, `options[0].confidence` | framework labels and commands only; it makes no grounding claim, so it shows no tier |
| `lib/core/theo-method-context.cjs` `buildMethodContext` (Phase 409; no caller until P5 and P6b) | `method_recipe`, `method_biases`, `method_claims` (read by the `lib/core/brain-client.cjs` readers) | the recipe through `THEO_RECIPE_KEYS`, each step through `THEO_RECIPE_STEP_KEYS`, each bias row through `THEO_BIAS_ROW_KEYS`, each claim through `THEO_CLAIM_ADDITIVE_KEYS` and its anatomy through `THEO_ANATOMY_KEYS`, all by `pickNamedKeys` | the `method_context` key of the `brain_ask` envelope and the `suggest_next` reply (see "The method_context object" below) |
| `method_claims` | `method_claims` | as the row above | the only reader is `buildMethodContext`; any other future `method_claims` reader must copy `THEO_CLAIM_ADDITIVE_KEYS` through `pickNamedKeys` |

## The keys the plugin carries

One source: `lib/core/theo-additive-keys.cjs`. Every read site above takes its names from there.

- `THEO_STEP_ADDITIVE_KEYS` (per `recommend_chain` step): `watchers`, `provenance_tier`, `tier_n_chunks`, `tier_n_sources`
- `THEO_CHAIN_ADDITIVE_KEYS` (on the `recommend_chain` reply): `chain_tier`
- `THEO_CLAIM_ADDITIVE_KEYS` (per `method_claims` claim): `provenance_tier`, `holds_by`

The method_context read tables (Phase 409). They name the keys read to choose and to pick words; ids, `confidence` and `row_count` are then dropped and never reach the model. `held_by` is not read.

- `THEO_RECIPE_KEYS` (per `method_recipe` recipe): `recipe_id`, `version`, `title`, `status`, `purpose`, `chain_complete`
- `THEO_RECIPE_STEP_KEYS` (per recipe step): `step_index`, `step_id`, `title`, `expected_output`, `variants`, `frameworks`, `bias_countered` (read to match a warning to the step, never shown)
- `THEO_BIAS_ROW_KEYS` (per `method_biases` target or vulnerability row): `bias_id`, `bias`, `audience`, `kinds`, `provenance_tier`, `review_status`, `row_count`, `confidence`, `warning_signs`, `avoidances`
- `THEO_ANATOMY_KEYS` (per `method_claims` anatomy): `claim_text`, `knowledge_type`, `step_ref`, `confidence`

## The rules

1. Named keys only. The plugin copies a Theo key only when its name is in one of the tables. A blind copy would let an unnamed key reach the model; Arm 8 of `tests/test-396-compose-envelope.cjs` is the Part 8 tripwire for that.
2. Never invent a value. Absent stays absent: a key Theo did not send is not on the output, and an old-build answer comes out byte for byte as before.
   The two route arrays are the one exception to named keys, kept from before this plan: the chain offer `chain` and the theo-ask `results.route` are Theo's reply steps verbatim. `results.route` is read only by `renderTheoFace`, through named fields. The offer `chain` travels in the `suggest_next` tool result (`chain_offer`) as data for the model and for local chain resolution (`chain_run` takes the framework names only); no plugin code renders it as text for the navigator.
3. A plugin key is never overwritten. No table name equals a plugin option, grounding or offer key (leg S1 checks it).
4. The tier is said in one of four phrases, never as a score:
   - `owner`: "straight from the PwS method"
   - `corpus`: "backed by PwS source passages"
   - `general`: "general method knowledge, not from a PwS source"
   - any other present value, including null: "source not stated"
5. A chain is only as strong as its weakest step. When some steps carry a tier and some do not, or a tier value is unknown, the chain words are "source not stated".
6. A general, unknown or missing tier is never shown as coming from the PwS method. A missing tier means "unknown" (Theo's rule): it is never shown as general and gets no words of its own.
7. Larry gets words and no scores (Part 12). The passage and source counts (`tier_n_chunks`, `tier_n_sources`) appear only on the side panel face, for corpus steps: "backed by N PwS passages", plus "from M sources" only when `tier_n_sources` is more than 0. Never print "0 sources": Theo dev (2026-12-11) says `tier_n_sources` counts only direct framework-level source links today, so 0 means "no direct framework-level source link", not "no source". Theo will correct the values later with the same keys and types.
8. `decidedBy` on a `method_claims` claim is not evidence. Theo dev: it reads "owner" on every claim, including unreviewed imports. Never show it as an owner ruling.
9. Partial `coverage` is normal, not thin grounding. On a matched call `recommend_chain` always reports `coverage` as 1 of 4 problem types with status `partial`, because one call names one problem type (Theo dev, 2026-12-11). Larry never describes it as a weak or thin answer. The strength of a chain comes from `chain_tier`, `evidence` and `chain_coverage` (with its derived `coverage_label`).

## The method_context object

Phase 409 (design 409-DESIGN.md r5, Sections 10, 11, 15, 16). `lib/core/theo-method-context.cjs` builds it; it is pure and makes no wire call. Keys, in order: `view`, `status`, `kind`, `framework`, `recipe`, `other_options`, `missing`, `choices` (only with status `unknown_name`), `say`, `how_to`.

- `say` is a list of finished sentences in speaking order, composed by fixed templates from checked Theo text and the words below. It is the only key that holds a source phrase, a warning, an avoidance, a counter or a claim. `how_to` tells the model to say every line word for word and to add its own sentence only before or after a line.
- Every Theo string is sanitized, checked against an instruction-shape pattern (a hit drops the field and adds `missing` reason `shape_refused`) and capped. No Theo number reaches a line.
- Size: at most 1,700 B for a next-step view with the full `how_to`, 1,434 B with the short one, 6,500 B for the full view. Over the cap, the other options go first, last one first.

The words (`SOURCE_WORDS`; `TIER_WORDS` above is not changed):

- recipe status `approved`: "its wording approved by the PwS owner"; any other value or null: "its wording not yet approved by the PwS owner". The owner approved the recipe text as written; that says nothing about the methods inside, which keep their own words.
- method tier `owner`: "straight from the PwS method"; `corpus`: "backed by PwS source passages"; `general`: "general method knowledge, no PwS passage yet"; null or unknown: "source not stated"
- bias kinds hold `stated`: "a source states this, not yet reviewed"; only `inferred_from_mechanism`: "our reasoning from how the method works, not yet reviewed"; empty or unknown: "basis not stated, not yet reviewed". A confirmed row drops ", not yet reviewed"; `row_count` 1 adds ", from a single source row".
- a claim: its tier words (owner on an unconfirmed claim reads "from the PwS method notes"), ", not yet reviewed" unless confirmed, then ", measured", ", guidance" or ", checked by a test" for `holds_by` measured, advice or code.

## Part 8

This is response handling only. Nothing new is sent to Theo, and no argument of any Theo call changed. Leg S9 records the wire for every fixture and checks that it is the same.

## How to add a final key

1. Add the name to one table line in `lib/core/theo-additive-keys.cjs`.
2. Add it to the S1 expectation and to the `phase53` reply in `tests/fixtures/407/theo-chain-shapes.json`.
3. Run `node tests/test-407-theo-sync.cjs`.

## Last probe run

- Date: 2026-12-11 (plan 407-12 Task 4).
- Probe: `scripts/plugin-sync-probe.mjs --local` in the Theo repository (added in Theo commit 990390d7). It is read-only and sends only generic handles: `theo_health` with no arguments, `recommend_chain` with problem type `WellDefined` and 3 steps, and `method_claims` for the framework name "Scientific Roadmapping" with a limit of 5. It reached the local stdio Theo (`dist/index.js`), never the hosted one.
- Theo: build stamp 60aaf801 (clean); repository HEAD 990390d7.
- Result: exit 0, pass true, 5 of 5 checks.
- `recommend_chain` top keys received: `problem_type`, `chain`, `ranking`, `chain_tier`, `evidence`, `coverage`, `diagnostics`. `chain_tier` was `corpus`.
- `recommend_chain` step keys received: `step`, `framework`, `degree`, `rank`, `watchers` (one step), `provenance_tier` (every step), `tier_n_chunks` and `tier_n_sources` (the two corpus steps only).
- `method_claims` claim keys received: `claimId`, `claimType`, `reviewStatus`, `basis`, `strength`, `decidedBy`, `role`, `others`, `scope`, `anchors`, `materialisedEdge`, `provenance_tier`, `holds_by`. The plugin has no `method_claims` reader; this is the record of what Theo sends.
- Keys absent: none of the table keys. The final key names equal the three tables, so no table line changed.
- One real reply from this run is the `probe_live` fixture; leg S14 of `tests/test-407-theo-sync.cjs` checks that every table key in it reaches the options, the grounding, the offer and `results.route_chain`.
- Both corpus steps arrived with `tier_n_sources` 0 (17 and 26 passages). Theo dev's answer: the count covers direct framework-level source links only. The face now shows "backed by 17 PwS passages" (rule 7).
- Not yet run: the hosted probe. The hosted Theo runs the old build until the owner approves the Theo push and Render redeploys.

Theo's rules from the same delivery, which the plugin follows: `chain_tier` is present only when the chain is not empty and every step has a tier, and an absent `chain_tier` means the strength is unknown (the plugin never shows it as general); an absent `provenance_tier` means unknown; `method_claims` `provenance_tier` and `holds_by` can be null (a null tier reads "source not stated").

## The decision-audit recipe

The decision auditor cites Theo's decision-audit recipe in the sidecar `data/decision-audit-theo-recipe.json`, not in `agents/decision-auditor.md`. The sidecar holds `recipe_id`, `recipe_version`, `read_at` and `status`. They come from one read of Theo's `method_recipe` tool against the local Theo build over stdio: `recipe_id` "decision-audit", `recipe_version` 1, `status` "approved" (6 steps, chain complete), `read_at` 2026-12-11T13:35:56.423Z. The read is local only: hosted Theo does not serve this recipe until the owner approves the Theo push and Render redeploys, so no hosted read confirms it yet. The recipe is read once at authoring time, with no room content (Part 8); the agent never calls Theo at run time.

Why a sidecar: the agent file is arm 1 of the Phase 407 kill test. Codex froze it in `407-KILL-TEST-PREREG.md` (git blob 87d6a6b9c), and leg F1 of `tests/test-407-freeze-pin.cjs` fails when the file differs from that blob. A recipe citation in the sidecar does not change the agent file. A change to the agent's method steps changes the agent file and needs a new Codex freeze of the pre-registration.

## The Minto opportunity recipe

The opportunity mode of /mos:structure-argument cites Theo recipe `minto-opportunity-pyramid` version 1 in the sidecar `data/minto-opportunity-theo-recipe.json`. The recipe was read once at authoring time from the local Theo build over stdio (`read_at` 2026-12-11T13:35:56.423Z), with no room content (Part 8). Hosted Theo did not serve the recipe at that read; a later probe on 2026-12-11 shows that hosted Theo serves it (build 098bae8a), and the sidecar keeps the local authoring read. The mode makes zero Theo or Brain calls in its own steps (S0 to S14) and shows the decision 18 line on every run: These steps come from the MindrianOS method text, not from Theo this time. The owner method text is the authority where it differs from the recipe (design 8.3).

A run-time recipe read needs a typed Part 8 guard row for the recipe id and a hosted Theo that serves the tool (design 8.4); it is not in v1.
