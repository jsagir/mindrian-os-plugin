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
| `lib/core/brain-client.cjs` `methodRecipe` | `method_recipe` | Sends exactly one pinned `recipe_id` or canonical `framework`. Checks `covered` and `recipes`, including `recipe_id` and `steps` on covered rows. A well-shaped uncovered or empty reply gives `no_steps_in_canon`. | `lib/core/theo-method-context.cjs` narrows the first served recipe with `THEO_RECIPE_KEYS` and `THEO_RECIPE_STEP_KEYS`. An offer also checks the live recipe id, `user_jobs` and step at index 0. The release refresh reads each recipe by id. |
| `lib/core/brain-client.cjs` `methodBiases` | `method_biases` | Sends a canonical `framework`. Checks `covered`, `found`, `targets` and `vulnerabilities`, plus `resolved_framework` on a served reply. A well-shaped uncovered or not-found reply gives `no_steps_in_canon`. | `buildMethodContext` uses `THEO_BIAS_ROW_KEYS` for the warning and avoidance, plus counters in a full view. The method must match the one shown. |
| `lib/core/brain-client.cjs` `methodClaims` | `method_claims` | Sends a canonical `method`, `claim_type: anatomy` and `limit: 50`. A served reply requires `found: true`, a `claims` array and `resolvedMethod.name`. | An explicit full view can show one matching anatomy claim. `buildMethodContext` reads `claimId`, `reviewStatus`, `THEO_CLAIM_ADDITIVE_KEYS` and `THEO_ANATOMY_KEYS`. `truncated: true` adds a line about unread claims if the selected claim is shown. |
| `lib/core/brain-client.cjs` `vocabularySnapshot` and `scripts/refresh-framework-names.cjs` `readPinSources` | `vocabulary_snapshot` | Sends `{}`. The runtime reader requires an integer `snapshot_version` and arrays `recipes`, `biases` and `user_jobs`. The refresh reads the vocabulary directly and fetches each recipe's steps. | The refresh uses the vocabulary and build stamp for `data/theo-method-pin.json`. Vocabulary rows stay out of `method_context`. |
| `scripts/mindrian-brain-mcp-client.cjs` `brain_ask` shim | `method_recipe`, `method_biases`, `method_claims` | Automatic next-step view uses the first framework in an `ok` chain and a valid pin. Optional local `method_view` takes exactly `{name, depth}`, with a name of 1 to 128 characters and depth `next_step` or `full`. It resolves a pinned recipe title first, then a canonical framework name. | Appends `method_context` when an automatic view has material to show. An explicit view runs alongside the normal ask and returns its own context even on a refused or unreachable ask. An unmatched name sends no method read and gives `unknown_name` with pinned choices, or `no_pin` if the list is missing. |
| `lib/mcp/tools/sensors.cjs` `suggest_next` through `lib/brain/chain-recommender.cjs` | `method_recipe`, `method_biases` | Behind the chain-offer reach gate, tries an unoffered pinned recipe for the room's set goal job. Theo must confirm the same recipe, job and first step, and the rendered title must identify that recipe uniquely in the pin. | Adds a `next_step` `method_context` with a `recipe_offer`, or a view of the first framework in the grounded chain. After a failed offer attempt the framework fallback uses the cache only. With no usable view the key is omitted. |
| `data/theo-method-pin.json` via `lib/core/theo-method-pin.cjs` | `vocabulary_snapshot`, `method_recipe` at refresh time | Holds recipe ids, versions, statuses, titles, job ids and ordered step framework names, plus bias ids, claim types, Theo stamp, vocabulary hash and pin digest. | Local method lookup, typed Part 8 checks and offer recording. `scripts/release-lib/canon-snapshot-gate.sh` checks the pin and framework snapshot together (see below). |
| `scripts/record-recipe-offers.cjs` and `lib/mcp/stop-gate-handler.cjs` via `lib/core/theo-recipe-offers.cjs` | Local `suggest_next` results and in-process offer notes | Stop matches transcript results to `suggest_next` calls, the same resolved room, a set job in `JOB_VOCABULARY` and a unique pinned recipe title tagged for that job. Server close-out can also use in-process notes. | Writes a local `theo_recipe_offered` memory event keyed by room, recipe and job at close-out. Later pulls check the in-process note and the room database to avoid repeating the offer. |

## The keys the plugin carries

The additive key tables live in `lib/core/theo-additive-keys.cjs`. Readers also use the explicit reply and routing fields named above.

- `THEO_STEP_ADDITIVE_KEYS` (per `recommend_chain` step): `watchers`, `provenance_tier`, `tier_n_chunks`, `tier_n_sources`
- `THEO_CHAIN_ADDITIVE_KEYS` (on the `recommend_chain` reply): `chain_tier`, `ranking` (phase 412: the name of Theo's order rule, a fixed lowercase token; any other value, such as an object, a number or free text, is not copied, so no score, rank or count can ride on it)
- `THEO_CLAIM_ADDITIVE_KEYS` (per `method_claims` claim): `provenance_tier`, `holds_by`, `anchors`, `held_by` (phase 412: read for the claim line, OR-412-7; only the `anchorLabel` of an anchor is kept)

Phase 412 (412-DESIGN.md r7 5.4) adds the tables of the nest block and of a tag lead. The counts `steps_serving` and `steps_total`, and `section_kind` and `request_id`, are never copied back to the model.

- `THEO_NEST_KEYS` (the `nest` block of a scoped `recommend_chain` reply): `status`, `reason`, `job_id`, `job_match`
- `THEO_JOB_MATCH_KEYS` (in `job_match`): `basis`, `by_step`
- `THEO_BY_STEP_KEYS` (per `by_step` row): `step`, `job_fit`, `fit_source`, `statement_fit`, `statement`
- `THEO_STATEMENT_KEYS` (per `statement`): `status`, `pws_jtbd`, `pws_jtbd_pws_backed`, `via`
- `THEO_ANCHOR_MATCH_KEYS` (the `match.fulltext` of a `brain_ask` tag lead row): `anchor_kind`, `anchor_status`, each kept only when it is in its enum

The method_context read tables (Phase 409). They name the keys read to choose and to pick words; ids, `confidence` and `row_count` are then dropped and never reach the model. `held_by` is read for the claim line (phase 412, OR-412-7) through `THEO_CLAIM_ADDITIVE_KEYS` only.

- `THEO_RECIPE_KEYS` (per `method_recipe` recipe): `recipe_id`, `version`, `title`, `status`, `purpose`, `chain_complete`, `never` (phase 412)
- `THEO_RECIPE_STEP_KEYS` (per recipe step): `step_index`, `step_id`, `title`, `expected_output`, `variants`, `frameworks`, `bias_countered` (read to match a warning to the step, never shown), `instruction` (phase 412)
- `THEO_RECIPE_OFFER_TURN_KEYS` (per offer turn): `say`, `next_move_line` (phase 412; Theo's own line, quoted word for word)
- `THEO_BIAS_ROW_KEYS` (per `method_biases` target or vulnerability row): `bias_id`, `bias`, `audience`, `kinds`, `provenance_tier`, `review_status`, `row_count`, `confidence`, `warning_signs`, `avoidances`, `quote`, `how` (phase 412, for the bias line)
- `THEO_ANATOMY_KEYS` (per `method_claims` anatomy): `claim_text`, `knowledge_type`, `step_ref`, `confidence`, `conditions`, `counter_conditions`, `contested_by` (phase 412, for the claim line)

## The rules

1. Named keys only. The plugin copies additive fields through the tables and reads the structural fields named above. Arm 8 of `tests/test-396-compose-envelope.cjs` checks for fields that slip through a blind copy.
2. Preserve absent additive fields. The Phase 407 old-build fixtures check that those replies come out byte for byte as before.
   The two route arrays are the one exception to named keys, kept from before this plan: the chain offer `chain` and the theo-ask `results.route` are Theo's reply steps verbatim. `results.route` is read only by `renderTheoFace`, through named fields. The offer `chain` travels in the `suggest_next` tool result (`chain_offer`) as data for the model and for local chain resolution (`chain_run` takes the framework names only); no plugin code renders it as text for the navigator.
3. A plugin key is never overwritten. No table name equals a plugin option, grounding or offer key (leg S1 checks it).
4. The tier is said in one of four phrases, never as a score:
   - `owner`: "straight from the PwS method"
   - `corpus`: "backed by PwS source passages"
   - `general`: "general method knowledge, not from a PwS source"
   - any other present value, including null: "source not stated"
5. A chain is only as strong as its weakest step. When some steps carry a tier and some do not, or a tier value is unknown, the chain words are "source not stated".
6. A general, unknown or missing tier is never shown as coming from the PwS method. A missing tier means "unknown" (Theo's rule): it is never shown as general and gets no words of its own.
7. Larry and the side panel get words and no scores or counts (Part 12; phase 412, OR-412-7, JOBK-31). The passage and source counts (`tier_n_chunks`, `tier_n_sources`) still travel in the step data (the option and route rows the model reads, as named step keys), but no wording built for a person uses them: `tierWords` ignores them, so a corpus step says "backed by PwS source passages" on the side panel too. Until phase 412 the face said "backed by N PwS passages". Theo dev (2026-12-11) notes that `tier_n_sources` counts only direct framework-level source links today.
8. `decidedBy` on a `method_claims` claim is not evidence. Theo dev: it reads "owner" on every claim, including unreviewed imports. Never show it as an owner ruling.
9. Partial `coverage` is normal, not thin grounding. On a matched call `recommend_chain` always reports `coverage` as 1 of 4 problem types with status `partial`, because one call names one problem type (Theo dev, 2026-12-11). Larry never describes it as a weak or thin answer. The strength of a chain comes from `chain_tier`, `evidence` and `chain_coverage` (with its derived `coverage_label`).

## The method_context object

Phase 409 (design 409-DESIGN.md r5, Sections 10, 11, 15, 16). `lib/core/theo-method-context.cjs` builds it; it is pure and makes no wire call. Keys, in order: `view`, `status`, `kind`, `framework`, `recipe`, `other_options`, `missing`, `choices` (only with status `unknown_name`), `say`, `how_to`.

- `say` holds the lines in speaking order. Recipe views use verified `recipe-offer@2` lines from the existing `method_recipe` reply. The next-step view reads `turn1.say` and the full view reads `turn2.say`. Validation checks the text, line count and view size. Missing or refused lines use the local composer. Framework views also use the local composer. `how_to` tells the model to say each line word for word.
- Displayed method text is sanitized and capped. An instruction-shaped field is dropped with `shape_refused`. A warning or claim for a different method is also dropped with `shape_refused`. When narrowing drops a part and records it as missing, `served` becomes `partial` if other material survives. An empty view becomes `unavailable`.
- A next-step view shows at most one step and one warning with an avoidance. A full view can include all checked steps and more method material within the cap. The JSON caps are 1,700 B for a next-step view with the full `how_to`, 1,434 B with the short one and 6,500 B for a full view. The next-step view drops other options first. The full view drops the claim first. If trimming cannot fit the view, it returns `unavailable`.
- The four runtime readers prove typed arguments before reading. Each wire call has an 8-second timeout and zero retries. Clean `served` and `no_steps_in_canon` results are cached per process for 30 minutes, up to 64 entries, by Theo origin, tool and arguments. Malformed replies are refused before caching. The view shares a 1.5-second wait across its reads, or 3 seconds for an explicit full view. A late clean reply can still fill the cache.

The words (`SOURCE_WORDS`; `TIER_WORDS` above is not changed). Compact since 2026-12-13 (owner: "walls of text"): same meaning as r5, fewer words, said as a tag in brackets.

- recipe status `approved`: "PwS-approved"; any other value or null: "wording not yet PwS-approved". The owner approved the recipe text as written; that says nothing about the methods inside, which keep their own words.
- method tier `owner`: "PwS method"; `corpus`: "PwS sources"; `general`: "general method"; null or unknown: "source not stated"
- bias kinds hold `stated`: "a source states this, not reviewed"; only `inferred_from_mechanism`: "our reasoning, not reviewed"; empty or unknown: "basis not stated, not reviewed". A confirmed row drops ", not reviewed". `row_count` adds no words (412-09, rule 8: no count in Larry's words); Theo's own recipe-offer lines may still carry ", one source" and are said word for word.
- a claim: its tier words (owner on an unconfirmed claim reads "PwS method notes"), ", not reviewed" unless confirmed, then ", measured", ", guidance" or ", checked by a test" for `holds_by` measured, advice or code.

The line shapes (2026-12-13). A next-step view says three lines: the recipe line, one step line with its methods and their tags in brackets, and one warning. A full view says the recipe line, one line per step title, one Sources line that groups the method names by tag, one warning and, since OR-412-7 (owner 2026-12-15, plan 412-06), at most one sourced claim line (CLAIM_LINE). The warning line carries Theo's how part, else its quote (BIAS_LINE). `how_to` caps Larry's own words at two short sentences and one question, with no note under a step.

## Part 8

Leg S9 of `tests/test-407-theo-sync.cjs` checks the wire for the Phase 407 fixtures. Phase 409 adds typed method reads that use pinned ids, canonical framework names and fixed arguments. `method_view` is shim-only. The guard checks its shape, evaluates the rest of the shim request separately and blocks `method_view` at direct and wire boundaries. The shim sends only the resolved handle on the separate method read. An unknown name adds no method request.

The direct Theo tools in the Phase 409 guard table use the generic room-content scan when a typed proof fails. For `theo_method_step`, the typed proof for `step_id` or `definition_version` requires a matching pinned recipe version and, for a step id, a step position present in the pin. Method-specific ids have no pinned proof and take the generic scan.

## Refreshing and checking the method pin

After Theo re-emits for the version being superseded, run `node scripts/refresh-framework-names.cjs --live`. A degraded or incomplete pin read exits 4 before writing any snapshots. `node scripts/refresh-framework-names.cjs --check` validates the files offline, including the pin digest, recipe sidecar ids and `JOB_VOCABULARY`. A valid pin with an unapproved recipe gets a warning about Section 16 source wording and exits 0. Doctor's `theo-method-pin` check reports local validation problems and compares build SHAs when its caller supplies one.

The release gate takes the worse of `PASS`, `LAGGING` and `READ FAILURE` across the framework snapshot and the method pin. The pin passes when its `theo_stamp.mapped_by` version matches the current plugin version. An otherwise valid pin with missing, empty or mismatched `mapped_by` is `LAGGING`. An unreadable or invalid pin, including a bad digest, is `READ FAILURE`. Both failure verdicts block a real release. A dry run reports the verdict, and `--no-canon-snapshot-check` skips the check.

## How Stop remembers the offer

The CLI Stop hook checks the last 8 MB of the transcript for `recipe_offer` before starting the recorder. It passes the hook session and cwd. The recorder uses an owned session primary, or resolves a room root from the absolute hook cwd. The transcript result's `room_dir` must resolve to that same room, so an ownership refusal cannot select a machine-global fallback. The event stores `recipe_id`, `job_id`, `dedupe_key` and `source_path`. The transcript text stays local. Persistence needs a writable room database. Hookless surfaces can suppress repeats in the same process before close-out saves the event.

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
- `method_claims` claim keys received: `claimId`, `claimType`, `reviewStatus`, `basis`, `strength`, `decidedBy`, `role`, `others`, `scope`, `anchors`, `materialisedEdge`, `provenance_tier`, `holds_by`. This probe predated the Phase 409 reader.
- Keys absent: none of the table keys. The final key names equal the three tables, so no table line changed.
- One real reply from this run is the `probe_live` fixture; leg S14 of `tests/test-407-theo-sync.cjs` checks that every table key in it reaches the options, the grounding, the offer and `results.route_chain`.
- Both corpus steps arrived with `tier_n_sources` 0 (17 and 26 passages). Theo dev's answer: the count covers direct framework-level source links only. The face showed "backed by 17 PwS passages" until phase 412; it now shows the tier words only (rule 7).
- Not yet run: the hosted probe. The hosted Theo runs the old build until the owner approves the Theo push and Render redeploys.

Theo's rules from the same delivery, which the plugin follows: `chain_tier` is present only when the chain is not empty and every step has a tier, and an absent `chain_tier` means the strength is unknown (the plugin never shows it as general); an absent `provenance_tier` means unknown; `method_claims` `provenance_tier` and `holds_by` can be null (a null tier reads "source not stated").

## The decision-audit recipe

The decision auditor cites Theo's decision-audit recipe in the sidecar `data/decision-audit-theo-recipe.json`, not in `agents/decision-auditor.md`. The sidecar holds `recipe_id`, `recipe_version`, `read_at` and `status`. They come from one read of Theo's `method_recipe` tool against the local Theo build over stdio: `recipe_id` "decision-audit", `recipe_version` 1, `status` "approved" (6 steps, chain complete), `read_at` 2026-12-11T13:35:56.423Z. The read is local only: hosted Theo does not serve this recipe until the owner approves the Theo push and Render redeploys, so no hosted read confirms it yet. The recipe is read once at authoring time, with no room content (Part 8); the agent never calls Theo at run time.

Why a sidecar: the agent file is arm 1 of the Phase 407 kill test. Codex froze it in `407-KILL-TEST-PREREG.md` (git blob 87d6a6b9c), and leg F1 of `tests/test-407-freeze-pin.cjs` fails when the file differs from that blob. A recipe citation in the sidecar does not change the agent file. A change to the agent's method steps changes the agent file and needs a new Codex freeze of the pre-registration.

## The Minto opportunity recipe

The opportunity mode of /mos:structure-argument cites Theo recipe `minto-opportunity-pyramid` version 1 in the sidecar `data/minto-opportunity-theo-recipe.json`. The recipe was read once at authoring time from the local Theo build over stdio (`read_at` 2026-12-11T13:35:56.423Z), with no room content (Part 8). Hosted Theo did not serve the recipe at that read; a later probe on 2026-12-11 shows that hosted Theo serves it (build 098bae8a), and the sidecar keeps the local authoring read. The mode makes zero Theo or Brain calls in its own steps (S0 to S14) and shows the decision 18 line on every run: These steps come from the MindrianOS method text, not from Theo this time. The owner method text is the authority where it differs from the recipe (design 8.3).

The v1 opportunity mode uses the authoring-time citation. Larry's separate run-time recipe reader uses the typed Part 8 guard row and a Theo build that serves the tool.

## Local V2 candidate for Phase 412 readers

A person can ask to compare options while the room goal is to prepare a pitch. In `suggest_next` the explicit pinned job takes precedence for that turn. The chain and the recipe read receive the same selection. The local selector receives the explicit job as its sole intent. A turn with several distinct inferred jobs keeps them available locally and supplies no single job to the scoped read. The stored goal and `goal_job` still describe the room. The next turn can resume it.

FeyMinto keeps the existing route and command rows. Two optional fields carry aligned evidence when the final dispatch is scoped and its job, mapped section, contract version and section canon digest match.

- `results.route_chain.nest.job_match` joins by step number. A serving step can explain the recommendation in the Theo face. A missing mark cannot establish a poor fit.
- `results.commands_nest.job_match` selects each retained command's original row from the parallel arrays. Keep `basis` and `false_means`. In particular, `first_job_only` leaves other jobs unknown.

The reader keeps ruled statement attribution, including the alias twin and model-drafted basis when supplied. It discards unrecognized keys. It leaves the public chain-offer tables intact. A failed set of reads retains `nest_provenance` for the two ranked attempts. The mismatch codes include Core's `build_unattested` and the older `build_not_attested`. Existing fallback and Part 8 rules still apply. The guarded client owns request identifiers. This reader cannot independently check the echoed identifier. Never copy a request identifier to a model-facing result.

The client now checks each returned nest block against its actual final scoped dispatch. The request ID, section and job must all match. A stale or incomplete block returns no answer with response_scope_mismatch in the local dispatch report. It cannot trigger a refusal fallback. The client removes the echoed request ID after a match. Legacy replies with no nest block keep their Phase 412 shape and earn no scoped job evidence. Calls with the feature off retain their prior response.

Run `node tests/test-theo-v2-calibration.cjs` and `node tests/test-412-calltool-scoped.cjs`. Live delivery remains open.

### Local candidate after 415

For a turn with multiple strong inferred jobs, suggest_next returns the candidate IDs and asks the host to clarify. It skips both methodology offers. The matcher still uses the existing score floor. A weak secondary match no longer hides a single clear job. An explicit pinned turn job governs the chain, recipe and local move. Without a turn job, Phase 412 still scopes the chain to the active nest. If the nest conflicts with the stored goal, the Phase 395 local move keeps the goal and a conflicting recipe cannot take over. The turn leaves that goal in place.

A question committed in its own transaction refreshes an existing managed guide through writeHubFiles. The writer still enforces the seal and preserves hand blocks. A caller that owns a surrounding transaction controls its commit. On full and automatic reads, context_assemble checks that both managed files exist and derives the visible hub from current local records using the same renderers. A failed disk refresh leaves the committed question available to the next read. The hub stays local. Neither guide text nor room identifiers become inputs to the methodology service.
