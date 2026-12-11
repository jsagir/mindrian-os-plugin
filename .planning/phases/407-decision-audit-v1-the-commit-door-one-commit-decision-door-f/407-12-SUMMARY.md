---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 12
subsystem: Theo read sites (brain-client, chain-recommender, feyminto theo-ask and theo-face), docs, decision-auditor agent
tags: [theo-sync, DA407-15, part-8, part-12, provenance-tier, additive-keys]
status: partial
requires: [407-01, 407-10]
provides:
  - lib/core/theo-additive-keys.cjs (THEO_STEP/CHAIN/CLAIM_ADDITIVE_KEYS, TIER_ORDER, TIER_WORDS, pickNamedKeys, tierWords, chainTierWords)
  - tier_words on next_gate.options[]; chain_tier and chain_tier_words on grounding and on the suggest_next chain offer
  - results.route_chain on the theo-ask result; tier lines on the side panel Theo face
  - tests/test-407-theo-sync.cjs legs S1 to S14 (run by plan 407-11)
  - docs/THEO-CONSUMPTION.md with the local probe record
  - THEO_RECIPE slot in agents/decision-auditor.md
affects: [407-11]
tech-stack:
  added: []
  patterns: [named-key table copier (one line per Theo key), lazy require for hook require-graph stability, frozen old-build snapshots captured before the edit]
key-files:
  created:
    - lib/core/theo-additive-keys.cjs
    - tests/test-407-theo-sync.cjs
    - tests/fixtures/407/theo-chain-shapes.json
    - docs/THEO-CONSUMPTION.md
  modified:
    - lib/core/brain-client.cjs
    - lib/brain/chain-recommender.cjs
    - lib/core/feyminto/theo-ask.cjs
    - lib/core/feyminto/theo-face.cjs
    - references/brain/query-patterns.md
    - agents/decision-auditor.md
decisions:
  - "Theo Phase 53 final wire keys equal the three plugin tables; no table line changed (probe 2026-12-11, Theo build 60aaf801)"
  - "The S5 face snapshot uses fixed capability and command-source stubs, not the live registry and ledger, so a release stamp change cannot turn S5 red"
  - "S7 (no canary in any output) and S10 (offer.chain equals the reply chain) conflict for the step-level canary; left open for the owner, not weakened"
metrics:
  duration: "about 25 minutes"
  completed: 2026-12-11
  tasks: "3 of 4 complete; Task 4 complete except the P2 recipe id"
  files: 10
---

# Phase 407 Plan 12: Theo sync (DA407-15) Summary

The plugin now carries Theo's named additive keys (watchers, provenance_tier, tier_n_chunks, tier_n_sources, chain_tier) to Larry's envelope, the suggest_next chain offer, the theo-ask result and the side panel Theo face. It says the source tier in 4 plain phrases, and a chain is never shown stronger than its weakest step. An old-build answer composes byte for byte as before, and nothing new goes to Theo. The local probe against Theo build 60aaf801 passed 5 of 5 checks. The final key names equal the tables. Two items are open: the plan's S7 and S10 legs contradict each other for one canary, and the P2 recipe id has not been delivered.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | 4861b43cd | test | legs S1 to S13 and the chain shape fixture; 12 FAIL, S9 ok by design |
| 1 GREEN | ef24a0847 | feat | lib/core/theo-additive-keys.cjs; old-build snapshots frozen (BASE2) |
| 2 | 08ba64dbe | feat | carry and tier display at brain-client, chain-recommender, theo-ask, theo-face |
| 3 | ee58c4b26 | docs | docs/THEO-CONSUMPTION.md, query-patterns tier lines, THEO_RECIPE slot |
| 4 | 117449676 | feat | probe record, probe_live fixture, leg S14 |

The snapshot commit ef24a0847 is older than 08ba64dbe, the first commit of this plan that touches the 4 read-site files (PROVEN, git log).

## Task 1: the module, the fixture, the snapshots

- `lib/core/theo-additive-keys.cjs` has no `require(` (grep count 0, PROVEN). All tables and TIER_WORDS are frozen.
- Phrases: owner "straight from the PwS method"; corpus "backed by PwS source passages"; general "general method knowledge, not from a PwS source"; any other present value "source not stated"; absent gives null.
- Fixture layout: the replies are under `replies.<name>` (old_build, old_build_watchers, phase53, partial, conflict, unknown_tier, probe_live). The snapshots are under `expected`: `old_build_envelope`, `old_build_offer`, `old_build_ask_result`, `old_build_face_body`, `old_build_face_frontmatter_keys`, `old_build_face_frontmatter`, `old_build_face_recommendations`. The plan asked for the envelope, the offer, the face body and the frontmatter key list. The theo-ask result, the full frontmatter and the recommendations were added as stronger checks.
- The capture script ran from the scratchpad, never from the repo, against the unchanged read-site files (git status clean on them, PROVEN).
- `node tests/test-407-theo-sync.cjs --only S1,S2,S3,S4,S5,S9`: 6 ok, exit 0 (PROVEN).

## Task 2: the carry (BASE2 = ef24a0847)

- brain-client `_composeTheoAsk`, success path: after the 5 old option keys, the named step keys and `tier_words` (only when the step has `provenance_tier`). The grounding gets the named chain keys and `chain_tier_words` after `option_order`, before `stampWireFacts`, and only when chain_status is not unreachable. The catch path did not change. A docblock bullet was added.
- chain-recommender `chainOfferForReach`, success return: `chain_tier` and `chain_tier_words`; `chain` is still the reply array. `adaptChainToRunInput` and the disclosure offers did not change.
- theo-ask `askTheoForNest`, route branch: `results.route_chain` is set only when it holds a key.
- theo-face: a route step with a tier renders `- Step i: <name> - <tier words>[ (N passages, M sources)] - <capability> (source: theo recommend_chain)`. The weakest-step line comes after the framework lines. The limitation line appears when any route step has a tier. Frontmatter, headings and recommendations did not change.
- Every require of the module is lazy (inside a function). `grep -n "^const .*theo-additive-keys" lib/core/brain-client.cjs` prints nothing (PROVEN).
- `git diff ef24a0847 -- <3 files>` adds no line with `callTool(`, `recommend(`, `recommendChain(` or `runQuery(` (PROVEN).

Neighbour suites after Task 2 (PROVEN):

| Suite | Result |
|-------|--------|
| tests/test-396-compose-envelope.cjs | pass 8, fail 0 (Arm 8 green) |
| tests/test-36925-theo-face.cjs | PASS=18 FAIL=0 (F14 purity green) |
| tests/test-36925-theo-wiring.cjs | 10 passed, 0 failed |
| tests/test-c8j-chain-consumer.cjs | pass 22, fail 0 |
| tests/test-c8j-suggest-next-offer.cjs | pass 7, fail 0 |
| tests/test-369-hook-require-graph.cjs | 5 passed, 0 failed |
| tests/test-339-theo-ask-compose.cjs | pass 10, fail 2: only the pre-existing Arm 2 and Arm 3a |

## Task 3: docs and the recipe slot

- `docs/THEO-CONSUMPTION.md`: read-site table (7 rows including brainRoute and method_claims), the 3 key tables, 8 rules, Part 8, how to add a key, the probe record, the recipe pointer. It points to `docs/THEO-FOR-MINDRIANOS.md` in the Theo repository. Note: that file was not in the Theo repository at commit 990390d7 (PROVEN, git ls-files); the doc says so.
- `references/brain/query-patterns.md`: 4 bullets in "How to read the response" in section 1. The "## How to Use" section did not change. `skills/larry-personality/SKILL.md` did not change.
- `agents/decision-auditor.md`: section "## Theo Recipe Citation" before "## What This Agent Never Does", with `THEO_RECIPE: none (no Theo recipe yet)` and 3 STE sentences. Frontmatter and Method did not change.
- Verify (PROVEN): test-407-auditor-agent all passed; test-386-sprout-guidance ALL PASS; build-connector-registry, build-orchestration-projection and build-harness-manifest `--check` exit 0; THEO_RECIPE grep counts 1 and 1; THEO-FOR-MINDRIANOS.md count 1; em and en dash count 0 in all 3 files.

## Task 4: the probe (done except the recipe id)

- Theo dev's delivery reached this executor through the main session (the Phase 53 final key note and the probe path).
- Step 1: the probe script `scripts/plugin-sync-probe.mjs` (Theo commit 990390d7, 73 lines) was read before it ran. It sends only generic handles: `theo_health {}`, `recommend_chain {problem_type: 'WellDefined', max_steps: 3}`, `method_claims {method: 'Scientific Roadmapping', limit: 5}`. No room content.
- Step 2: command `cd <Theo repository> && node scripts/plugin-sync-probe.mjs --local`. Result: exit 0, pass true, 5 of 5 checks, build stamp sha 60aaf801 (dirty false), Theo HEAD 990390d7 (PROVEN). The hosted probe was not run (the hosted Theo runs the old build).
- Keys received, recommend_chain top: problem_type, chain, ranking, chain_tier, evidence, coverage, diagnostics (chain_tier `corpus`). Step: step, framework, degree, rank, watchers (1 step), provenance_tier (every step), tier_n_chunks and tier_n_sources (the 2 corpus steps).
- Keys received, method_claims claim: claimId, claimType, reviewStatus, basis, strength, decidedBy, role, others, scope, anchors, materialisedEdge, provenance_tier, holds_by. Tier pairs: [owner, advice], [general, advice], [owner, advice], [general, advice], [corpus, measured].
- Step 3: table edits: none. The final names equal THEO_STEP_ADDITIVE_KEYS, THEO_CHAIN_ADDITIVE_KEYS and THEO_CLAIM_ADDITIVE_KEYS. Tier values stay in {owner, corpus, general}, so no owner decision on the tier words is needed.
- Step 4: one more call with the same generic arguments (`recommend_chain` WellDefined, 3 steps) to the local stdio Theo through a scratchpad script stored the full reply as `replies.probe_live` with a `_note`. Leg S14 passes: every table key in the real reply reaches the options, the grounding, the offer and `results.route_chain`.
- Step 5: no recipe yet. The line stays `THEO_RECIPE: none (no Theo recipe yet)`. This is the only remaining Task 4 wait.
- Step 6: "Last probe run" in docs/THEO-CONSUMPTION.md is filled and no longer says "not run yet". It also records Theo's rules: absent chain_tier or provenance_tier means unknown and is never shown as general; method_claims tiers can be null; decidedBy is not evidence.
- Step 7: test-407-auditor-agent all passed; test-396-compose-envelope pass 8 fail 0; test-407-theo-sync: S1 to S6 and S8 to S14 ok, S7 FAIL (see below).

## Open item 1 (NEEDS_HUMAN): S7 and S10 contradict each other

- S7 requires that the canary CANARY407SYNC, planted in the unnamed step key `zz_unannounced` on step 1 and in an unnamed top key, reaches none of the envelope, the offer, the theo-ask result or the face.
- S10 requires that `offer.chain` deepStrictEqual the reply chain. Task 2 requires `chain` to stay the reply array by identity, and theo-ask to change nothing else (`results.route` is `res.chain` verbatim). `tests/test-c8j-chain-consumer.cjs` line 260 also pins `offer.chain` to the reply chain, and its fixture steps carry `pagerank`, `edge_confidence` and `commands`.
- Result (PROVEN): the top-level canary reaches no output. The envelope and the face are clean. The step-level canary appears only inside `offer.chain` and `results.route`, the verbatim arrays. This is the behaviour before this plan.
- The test is not weakened. S7 stays as the plan wrote it and fails with "canary CANARY407SYNC reached: offer, theo-ask result".
- Recommendation: option A. Keep the verbatim chain and route. Change S7 to check the offer and the theo-ask result outside `chain` and `route`, and add one sentence to docs/THEO-CONSUMPTION.md: the suggest_next offer and the theo-ask route keep Theo's step objects verbatim, so an unnamed step key reaches them (pre-existing). Option B, which projects the steps to named keys in the offer and the route, breaks S10 and the c8j pin. It is a behaviour change for chain_run and suggest_next consumers.

## Open item 2 (waits for Theo dev): the P2 recipe id

Theo dev: "P2 recipe id: later". P2 adds a method-anatomy and bias layer per framework. When it lands: set the slot line to `THEO_RECIPE: id=<id> version=<version> read_at=<date>`, read the recipe once with no room content, and compare it with Method steps 1 to 7. Do not rewrite the steps. Report each difference to the owner.

## Deviations from Plan

1. **[Rule 1 - test design] Fixed face inputs for the snapshot.** Found in Task 1 step 4: the face body built with the live `capability.cjs` and `command-sources.cjs` held the ledger stamp `2.0.0-beta.100` and the 19-name ledger. Every release cut changes those. S5 would then go red for reasons unrelated to Theo. Fix: `faceInput` keeps the input builder's shape but uses a capability stub with the capabilityFor contract, a fixed sources object and no section marker. The snapshot was re-captured before Task 2 began. Commit ef24a0847.
2. **RED run: S9 printed ok, not FAIL.** S9 pins the unchanged wire, so it holds on the code before this plan by design. The other 12 legs failed.
3. **Stronger snapshots than the plan asked for.** The theo-ask result, the full face frontmatter and the face recommendations are frozen as well.
4. **Task 2 and Task 3 committed with S7 red.** The code and the docs match the plan exactly. The only failing check comes from the S7 and S10 contradiction, which is reported and not fixed (no design decision beyond the plan).
5. **Probe run by the executor too.** The main session had already run the probe. The executor read it and ran it once more for its own PROVEN record. It also made one same-argument call to store the full reply for `probe_live`. The probe summary output does not hold a full reply.

## Known Stubs

None. The THEO_RECIPE slot line is a declared placeholder by plan design until Theo P2 lands.

## Threat Flags

None. No new endpoint, auth path or wire argument. The probe_live fixture holds generic methodology output (one problem type, 3 steps, one watcher rationale sentence), as accepted in T-407-53.

## Risks

- S5 still depends on the local framework index through `chainOfferForReach` (`unmapped_count` 1, `chain_input`). It is UNVERIFIED that the index stays stable. If a command is mapped to Four Lenses or Red Teaming later, S5 goes red. Fix that by updating the offer snapshot on purpose, not by re-capturing everything.
- Both real corpus steps carry `tier_n_sources` 0 (17 and 26 passages). The face then reads "backed by PwS source passages (17 passages, 0 sources)". This is accurate to Theo, but it can read as a contradiction. Question for Theo dev: what `tier_n_sources` counts.
- The hosted Theo runs the old build. Until the owner approves the Theo push, the live plugin shows no tier. That is correct (absent stays absent).

## Self-Check: PASSED

- FOUND: lib/core/theo-additive-keys.cjs, tests/test-407-theo-sync.cjs, tests/fixtures/407/theo-chain-shapes.json, docs/THEO-CONSUMPTION.md
- FOUND commits: 4861b43cd, ef24a0847, 08ba64dbe, ee58c4b26, 117449676
- No commit deleted a tracked file.

## Report

STATUS: NEEDS_HUMAN
CHANGED: 4861b43cd, ef24a0847, 08ba64dbe, ee58c4b26, 117449676 (files listed above)
VERIFIED: test-407-theo-sync S1 to S6 and S8 to S14 ok; neighbour suites at HEAD status; test-339 fail 2 (pre-existing arms only); 3 generated-data checks exit 0; local probe exit 0, 5 of 5
UNVERIFIED: hosted probe (old build on Render); P2 recipe comparison (no recipe yet)
RISKS: S7 red until the owner rules; S5 offer snapshot depends on the local framework index; tier_n_sources 0 on corpus steps
NEXT: plan 407-11 runs tests/run-all-407.sh with tests/test-407-theo-sync.cjs in its list, after the owner rules on S7 (recommend option A)
