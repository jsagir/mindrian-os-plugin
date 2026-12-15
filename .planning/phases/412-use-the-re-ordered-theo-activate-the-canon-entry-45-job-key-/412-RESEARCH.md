---
phase: 412
kind: EGM Elephant research (facts with file and line)
date: 2026-12-15
plugin_base: main at 0ac2c2c81
theo_base: /home/jsagi/Theo main at 26f0886a (local) at research time; hosted 3fa9e4ff at research time, 7e28c4ad5f14f1ba16118588abece1d4f1bcb858 since RELEASE-DONE (412-SYNC.md)
inputs: 412-CONTEXT.md, 412-THEO-DIGEST.md, 412-THEO-LANE-READINESS.md (Codex), 412-SYNC.md, HANDOFF-2026-12-15-theo-reordered-plugin-surgery.md, docs/MINDRIAN-CANON.md Part 8 and Appendix D entry 45
canon_parts: 8, 9, 11, 12
---

# 412 Research: what the code does today

Markers: PROVEN = read in a file at the line given, or seen in a probe run in this session. UNVERIFIED = not checked. GUESS = inference, not checked.
Plugin paths are relative to /home/jsagi/dev/MindrianOS-Plugin. Theo paths are relative to /home/jsagi/Theo.
Probe = a read-only `node -e` call to `lib/core/part8-egress-guard.cjs classify()` in this session. No file was changed by a probe.

## 0. Summary of the risks found

| # | Risk | Status | Where |
|---|------|--------|-------|
| R1 | A `nest` payload today is `ambiguous`, and the plugin's own wire PROCEEDS on `ambiguous`. A free-text `section_kind` such as `Dana Levi` would leave the machine with a disclosure only. The new arm must BLOCK a bad nest. It must not decline to `ambiguous`. | PROVEN by probe | part8-egress-guard.cjs:629-644, :1028-1031, :2724-2725; brain-client.cjs:558-580 |
| R2 | Theo sends `job_id` and the job label to remote Neo4j Aura as query parameters on recommend_chain and commands_for_problem_type. Entry 45 says Theo may "neither retain nor forward the values". | PROVEN (Codex) | Theo C/recommend-chain.ts:1201-1227, C/commands-for-problem-type.ts:360-402, C/job-fit.ts:166, :196 |
| R3 | Every brain_ask question already sends Lucene text and word grams to Aura. The words leg would send the person's need text the same way. | PROVEN (Codex) | Theo C/brain-ask.ts:625-638, :1373-1390 |
| R4 | The plugin section-job canon and Theo's compiled canon disagree on `personas`. | PROVEN | data/section-job-canon.json (personas: validate-idea, explore); Theo src/generated/nest-canon.ts:57 (personas: understand-market, null) |
| R5 | No script named `brain-boundary-scan` exists. Entry 45 and Part 8 name it as an activation condition. | PROVEN | docs/257-NOTE-part8-enforcement-locus-rulings.md:195-203 |
| R6 | The shaped recommend_chain call (`shape` key) is `ambiguous` today and proceeds with a disclosure. The new arm must accept `shape` and `nest` together, or the shaped call stays ambiguous. | PROVEN by probe | brain-client.cjs:3434-3438; part8-egress-guard.cjs:633 |
| R7 | Two FeyMinto tests pin the "was not sent" text. They must change in the same plan as the face, by design, not stay green unchanged. | PROVEN | tests/test-36925-theo-face.cjs:292-293, :386-399 |
| R8 | The pin is stale: vocabulary_sha256 62adc55... against live 11a19102.... The pin holds no nest_contract. | PROVEN | data/theo-method-pin.json:9; 412-SYNC.md (jsagi-e5 live fact) |
| R9 | Render keeps request metadata (client IP, request id, user agent) for at least 14 days. Exact retention is UNVERIFIED. | PROVEN in part (Codex) | 412-THEO-LANE-READINESS.md "Render and hosted flag" |
| R10 | Hosted THEO_ANCHOR_SEARCH is ON since 2026-12-15T08:43:43Z, and on the released build 7e28c4ad (anchor_fulltext live). The digest line "tag search is not live" is out of date. | PROVEN (Codex, jsagi-e5) | 412-SYNC.md; Render log b7129569 at 08:47:54Z |

## 1. Guard rows for `nest` on each nest-taking read

### 1.1 The three reads that take `nest` (Theo side)

- Theo publishes three accepting reads: find_frameworks_for_problem_type, commands_for_problem_type, recommend_chain. PROVEN: Theo C/nest-scope.ts:210-232 (`NEST_SCOPED_TOOLS`).
- `nest` is a strict object of three required strings. `section_kind` and `job_id` match `/^[a-z][a-z0-9-]{0,39}$/`. `request_id` matches lowercase UUID v4 `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/`. PROVEN: Theo C/nest-scope.ts:80-100.
- `checkPair` returns `unknown_section` for a section outside the 12, then `job_not_in_canon` for a job outside the 20. It does NOT return `pair_not_primary` any more. Any listed job with a known section is ok. PROVEN: Theo C/nest-scope.ts:130-144.
- A mismatch returns before any graph access, with an empty chain and a `nest` block that echoes the three values. PROVEN: Theo C/recommend-chain.ts:1162-1176.
- brain_ask, method_claims, method_biases and method_recipe reject `nest`. PROVEN (Codex): 412-THEO-LANE-READINESS.md "Smallest Theo task list" item 1.

### 1.2 The plugin guard rows today

- recommend_chain arm: exact keys `problem_type`, `max_steps`, zero optional keys. PROVEN: lib/core/part8-egress-guard.cjs:629-644.
- find_frameworks_for_problem_type arm: exact key `problem_type`, zero optional keys. PROVEN: :704-710.
- commands_for_problem_type arm: `problem_type` plus optional `limit`. PROVEN: :712-720.
- These three names are in `KNOWN_SHAPE_TOOLS`. So `_hasTypedArm` answers true and the generic content arm does not decide them. A failed arm falls to the terminal `ambiguous`. PROVEN: :1028-1031, :1037-1047, :2719-2726.
- No row exists for `nest_contract`. An empty payload `{}` allows as `empty_payload` (step 1b). PROVEN: :2621-2623; probe `nest_contract {} -> allow empty_payload`.

### 1.3 Probe results (this session, read-only)

| Payload (tool) | Verdict | edge or body |
|---|---|---|
| `{problem_type, max_steps}` (recommend_chain) | allow known_tool_shape | false |
| `+ nest {solution-design, design-solution, uuid}` | ambiguous unknown | false |
| `+ shape {...}` (no nest) | ambiguous unknown | false |
| commands_for_problem_type `+ nest` | ambiguous unknown | false |
| find_frameworks_for_problem_type `+ nest {personas,...}` | ambiguous unknown | false |
| recommend_chain `+ nest {section_kind: "acme-pitch"}` | ambiguous unknown | false |
| recommend_chain `+ nest {section_kind: "Dana Levi"}` | ambiguous unknown | false |
| recommend_chain `+ nest {section_kind: "dana@acme.com"}` | block content_set | false |
| recommend_chain `+ nest {section_kind: "our acme pitch for Dana"}` | ambiguous unknown | true |

- The UUID v4 in `request_id` does not trip any content rule. The handoff ASSUMED it might. PROVEN by probe: refuted.
- The plugin wire (`callTool`) sends an `ambiguous` call when no string is an edge or a body, with a disclosure only. PROVEN: lib/core/brain-client.cjs:558-580 (`_edgeOrBodyOutcome` false -> `ambiguousDisclosure`, then the call proceeds at :593).
- Consequence (R1): if a code path put a short room word into `nest.section_kind` today, the plugin would send it. The new arm must block any `nest` that fails a closed proof, with a typed class. It must not decline to `ambiguous`. The 1d shape arm is the precedent: a bad shape blocks `shape_invalid`, never a repair. PROVEN: :1382-1395.
- The model-issued hook path gates `ambiguous` separately. PROVEN: scripts/part8-egress-guard-hook.cjs:543-605. No code path in lib sends `nest` today (grep, PROVEN), so R1 is latent, not live.

### 1.4 The shaped recommend_chain call (digest gap 10, answered)

- `recommendChain` sends `{problem_type, max_steps, shape}` when the shape validates and the Brain advertises it. PROVEN: brain-client.cjs:3434-3438.
- `SHAPED_ARM_TOOLS` holds brain_ask, brain_search and classify_problem_type only. PROVEN: :1329-1333. So a shaped recommend_chain falls past 1d to the known-shape arm, declines on the extra key, and ends `ambiguous`. It proceeds with a disclosure. PROVEN by probe.
- So the new recommend_chain arm must accept the optional `shape` key (validated by the same `validateShapePacket`) beside the optional `nest` key. Otherwise the scoped shaped call stays ambiguous.

### 1.5 Closed lists the guard can prove against

- `user_job_ids` is in the pin and the guard already loads it (`_loadMethodPinEnums`). PROVEN: part8-egress-guard.cjs:949-970, data/theo-method-pin.json `user_job_ids` (20 ids, equal to Theo `user_jobs` at nest-canon.ts:72).
- No pinned list of section kinds exists. CORE_SECTIONS holds 11 (no `personas`). PROVEN: lib/core/section-registry.cjs:17-29. FeyMinto checks CORE_SECTIONS only. PROVEN: lib/core/feyminto/theo-ask.cjs (nestHandles, `registry.CORE_SECTIONS`).
- Theo's 12 section kinds: problem-definition, market-analysis, solution-design, business-model, competitive-analysis, team-execution, legal-ip, financial-model, opportunity-bank, funding, strategy, personas. PROVEN: Theo src/generated/nest-canon.ts:45-58.

## 2. The words leg (OR-412-3) today

- The free-text `question` on find_bottlenecks and find_whitespace, and `question` and `mission` on persona_card, have no typed row. The generic content arm decides them like a brain_ask question. PROVEN by probe: a generic methodology question allows `generic_question`; a question with a city name blocks `content_set`. Code: part8-egress-guard.cjs:2719-2722, :1093-1123.
- A room sentence on brain_ask blocks `sprouts_required`. PROVEN by probe.
- So the plugin already sends a person's question when it reads as a generic methodology question (the 240 character shaped cap at :1334, the 256 content cap at :1022). The words leg is the step past that: the person's own need text, which can hold room context.
- Every brain_ask question already reaches Aura as Lucene text and word grams; hybrid mode also sends a vector. PROVEN (Codex): Theo C/brain-ask.ts:625-638, :817-827, :1373-1390; R/hybrid.ts:741-744, :780.
- GUESS: the words leg needs no new Theo key. It can ride on the existing `question` keys (and persona_card `mission`), marked locally. The only model-issued caller is the plugin's own brain_ask shim (scripts/mindrian-brain-mcp-client.cjs:287-320), so the hook must honor the mark on the shim scope only, as it already does for `method_view` (part8-egress-guard.cjs:2591-2596). find_bottlenecks, find_whitespace and persona_card have no plugin caller today; their callers are plugin commands, not the model.
- PROVEN: Theo find_bottlenecks and find_whitespace accept an optional `question` but the handlers do not read it (Theo C/find-bottlenecks.ts:356-357, :389-393, :400; C/find-whitespace.ts:376-377, :434-438, :445). persona_card requires `name`, a domain handle (Theo C/persona-card.ts:109-117); PERSONA_HATS and PERSONA_ARCHETYPES are at :55 and :58.
- PROVEN (stage 5 review B2): the brain_ask free-text key is blanked before `scanForContent` (part8-egress-guard.cjs:2452-2471, :2603-2606) and decided only in theoVerdict (:2660-2664). A words-leg rule must run the scan on the key itself.
- PROVEN: no plugin code path names a clinical route. `grep -rniE clinical lib commands skills agents` finds lib/mcp/app-views.cjs:83, lib/core/shallow-doc-parser.cjs:93-96 and :257, agents/framework-runner.md:47 and test files, none of them a Theo sender.

## 3. Job resolution: chat, then nest, then room

| Source | Where it lives in code | Status |
|---|---|---|
| Chat (this turn) | No model-supplied job input exists on suggest_next: its schema is `user_text` and `section` only. PROVEN: lib/mcp/tools/sensors.cjs:520-524. A local BM25 matcher exists: `matchJobs(user_text)` returns up to 3 of the 20 ids, OFF unless `MINDRIAN_INTENT_MATCH=on`. PROVEN: lib/core/intent/job-match.cjs:28, :49-73. suggest_next already calls it at sensors.cjs:581. | Partly present |
| ICM nest | `resolveNextMoveCore` finds the nest: the `section` argument, else the session focus (`navigation.resolveFocusSection`), else the goal-job map. PROVEN: sensors.cjs:378-447, lib/core/navigation/section-gate.cjs:47. The nest job is `getSectionJob(section, roomDir)` from data/section-job-canon.json or the room's declared custom sections. PROVEN: lib/core/section-registry.cjs:456-483. FeyMinto builds `job_id` and `section_kind` this way. PROVEN: lib/core/feyminto/theo-ask.cjs nestHandles. | Present, never sent |
| Room goal | `goalJobFor(roomDir)` reads `jtbd-state.resolveSelectionJob`; `state: 'set'` only when `origin === 'goal'`. `explore` is excluded from offers. PROVEN: sensors.cjs:114-137. | Present, read after the chain offer |

- `explore` is one of Theo's 20 user jobs. PROVEN: nest-canon.ts:72. The rule "do not send explore" is a plugin goal-gate rule only (sensors.cjs:117, GOAL_JOB_STORED_NO_RANK :104-105).
- `job_source` has no home today. `handles_on_wire` is the provenance field FeyMinto already records. PROVEN: theo-ask.cjs askTheoForNest return (`handles_on_wire`, `handles_sent`).
- Larry turn chat inference: no plugin code maps a turn to a job outside matchJobs. GUESS: the "model maps it locally" path of OR-412-2 means a new optional enum input that the host model fills. No such input exists. PROVEN by the schema read above.

## 4. section_kind rule D-01 against Theo nest_contract

- Theo checks only that the section is one of 12 and the job one of 20 (section 1.1). So a pairing rule is a plugin choice. Theo never refuses a non-primary pair now. PROVEN: nest-scope.ts:130-144.
- Theo's job-fit reads `job_id` only. GUESS based on the readiness report: `section_kind` and `request_id` reach no downstream parameter (Codex found none; 412-THEO-LANE-READINESS.md "Nest flow").
- Drift (R4): plugin personas row `validate-idea` / `explore`, Theo row `understand-market` / null. Theo canon `plugin_tag: v2.0.0-beta.83`, `ratified: false`, `sha256 198cffa8...`. PROVEN: nest-canon.ts:41-44, :57; `node -e` read of data/section-job-canon.json.
- Primary section for a job: `sectionsForJob(jobId).primary` exists locally, ordered by probe_confidence. PROVEN: section-registry.cjs:485-510. It reads the plugin canon, not Theo's. Eleven of 20 jobs have no section in either canon (Theo `jobs` lists 9). PROVEN: nest-canon.ts:59.
- Consequence: a chat job such as `prepare-pitch` has no primary section in either canon. D-01 needs a defined fallback section kind for such jobs. SUPERSEDED: D-01 was revised on 2026-12-15 (412-CONTEXT.md:32): section_kind comes from job_id alone, else `strategy`; the active section never goes on the wire.

## 5. The suggest_next ordering flip

- Today: `chainOfferForReach(top, {})` at sensors.cjs:559-563, then `goalJobFor(roomDir)` at :570, then `matchJobs` at :581, then `resolveNextMove` at :582. PROVEN.
- `chainOfferForReach` calls `brainClient.recommendChain(problemType)` with no steps and no opts. PROVEN: lib/brain/chain-recommender.cjs:626.
- The offer copies only `THEO_CHAIN_ADDITIVE_KEYS` (`chain_tier`). PROVEN: chain-recommender.cjs:649-651, theo-additive-keys.cjs:25.
- Flip needed: compute goal job, chat job and nest (job source inputs) before the chain offer, resolve once, pass the nest down. The nest resolution `resolveNextMoveCore` opens room.db read-only. PROVEN: sensors.cjs:388-395. GUESS: calling the nest part before the chain offer adds one read-only db open per pull; measure it in the plan.

## 6. theo-additive-keys pick-lists

PROVEN at lib/core/theo-additive-keys.cjs:24-38:
- `THEO_STEP_ADDITIVE_KEYS` = watchers, provenance_tier, tier_n_chunks, tier_n_sources.
- `THEO_CHAIN_ADDITIVE_KEYS` = chain_tier. Drops `ranking`, `nest`.
- `THEO_RECIPE_KEYS` drops jtbd, user_jobs, never. `THEO_RECIPE_STEP_KEYS` drops instruction, transition, transition_kind. `THEO_RECIPE_OFFER_TURN_KEYS` = say only: drops next_move_line, warning_absent_reason, trimmed.
- `THEO_BIAS_ROW_KEYS` drops family, quote, how, step_refs, held_by, general_evidence_count.
- `THEO_ANATOMY_KEYS` = claim_text, knowledge_type, step_ref, confidence. Drops perspective, conditions, counter_conditions, quote, origin, contested_by.
- The tripwire: arm 8 of tests/test-396-compose-envelope.cjs blocks an unnamed key from reaching grounding. PROVEN: theo-additive-keys.cjs:13-15.
- `tierWords(tier, counts)` prints "backed by N PwS passages from M sources" on the side panel face. PROVEN: theo-additive-keys.cjs:105-115 (counts branch :108-113). OR-412-7 says Larry never shows a count. The panel line is outside Larry's words; flag it for the owner (design open item).

## 7. Claim, bias and recipe projections to Larry (digest gaps 5, 7, 8, 9, 10)

- Gap 5 (Minto recipe step frameworks empty): REFUTED at HEAD. The pin holds methods on all 5 Minto steps. PROVEN: `node -e` read of data/theo-method-pin.json (refreshed 2026-12-14T17:35Z, commit bbc369526). The digest line is stale. `file-a-source` keeps 4 empty step lists of 7 (practice steps). PROVEN: same read.
- Gap 7 (recipe): `next_move_line`, `never`, `instruction` dropped (section 6). No plugin file reads next_move_line. PROVEN by digest grep; re-grep in this session found none.
- Gap 8 (claims): brain_ask path `_projectFrameworkClaims` keeps text, from (owner or source), kind, step, status; it drops anchors, contested_by, conditions, counter_conditions, quote. PROVEN: brain-client.cjs:1973-1993. The method_context path picks one claim (`pickClaim`, theo-method-context.cjs:446-470) and says no claim line by a CTO decision of 2026-12-13. PROVEN: theo-method-context.cjs:401-403. OR-412-7 (owner, later) reverses that decision for claim and bias lines with their evidence.
- Gap 9 (biases): one watch line only, from `rankWatchRows` (theo-method-context.cjs:418-444). quote, how, step_refs dropped.
- Gap 10 (brain_ask row): `match.fulltext.anchor_kind` and `anchor_status` dropped by `_projectGroundingRow` (brain-client.cjs:1833-1845); `candidates` stripped by `HYBRID_TOP_KEYS` (:1889).
- Existing local orderings: `pickClaim` and `rankWatchRows` sort by review status, kinds and audience. They choose ONE line to say; they do not re-rank Theo's chain. They pre-date 412. 412 adds no new sort. A Goldfish may still raise them against "no second ranker"; the design states the boundary.
- F.1 option `confidence` 0.5 to 0.9 (`_blendConfidence`, brain-client.cjs:1750-1756): whether it reaches the person is UNVERIFIED.

## 8. Pin refresh and nest_contract pinning

- `scripts/refresh-framework-names.cjs --live` reads `vocabulary_snapshot {}` once and `method_recipe {recipe_id}` per recipe, then writes the pin. PROVEN: :536-577. `--check` validates offline. PROVEN: :832.
- The pin builder is `lib/core/theo-method-pin.cjs buildMethodPin` with `validateMethodPin` and `pinDriftErrors`. PROVEN: theo-method-pin.cjs:100-248.
- The doctor module WARNs on build sha drift only, and only when a caller passes `ctx.theoBuildSha`. PROVEN: lib/core/doctor/theo-method-pin-module.cjs:34-39.
- The pin holds no `nest_contract`, no `section_kinds`, no `canon_sha256`. PROVEN: pin keys read.
- `nest_contract` takes no arguments and the guard allows `{}` as `empty_payload` (section 1.2). An explicit typed row is still cleaner for the record; D-02 asks for one.
- The release gate refuses a cut until the snapshot is stamped after Theo re-emits (RULE 5). PROVEN: .claude/includes/release-process.md. RELEASE-DONE came on 2026-12-15 (hosted 7e28c4ad, vocabulary_sha256 and nest_contract unchanged; 412-SYNC.md). Re-pinning waits for the Theo lane deploy of tasks 2 and 4 so the pin matches the final hosted sha.

## 9. The file-a-source trigger by flow

- Pinned `file-a-source` user_jobs are audit-room, find-problem, prepare-pitch, validate-idea. `file-meeting` is not listed. PROVEN: pin read.
- `matchRecipes(goalJobId, pin)` matches by job only. PROVEN: theo-method-context.cjs:189-192. So a meeting filing never gets the offer by job.
- A recipe can already be read by name through brain_ask `method_view {name, depth}` on the shim: the shim strips method_view before the scan (guard step 0c, part8-egress-guard.cjs:2584-2593) and reads the recipe by recipe_id (lib/brain/method-context-reader.cjs:208-231).
- commands/file-meeting.md, commands/vault.md and commands/research.md name no recipe. PROVEN by grep.
- Consequence: the trigger by flow needs no new reader. Each intake flow asks for `method_view {name: "file-a-source", depth: "next_step"}` at its filing step. GUESS: the MCP `meeting` tool path (lib/mcp) needs the same call for Desktop parity; check in the plan.

## 10. Tag-miss detection

- `_meaningBlock` returns null for a plain lexical answer (byte identity), `{search_mode: 'lexical'}` for a fallback with `vector_unavailable` or `anchor_unavailable`, and `{search_mode, pick: null}` for an `anchor_fulltext` answer with no lead. PROVEN: brain-client.cjs:1939-1967.
- The fallback drops `anchor_unavailable.reason`. `HYBRID_TOP_KEYS` strips `anchor_unavailable` and `candidates`. PROVEN: :1889, :1941-1945.
- A named row present returns `{search_mode}` with no pick. PROVEN: :1945. So "no anchor_text row and no named row" maps to the `pick: null` branch.
- `tag_miss` does not exist anywhere. PROVEN by grep.

## 11. Byte identity of unscoped calls

- recommendChain unscoped wire: `{problem_type, max_steps}`. PROVEN: brain-client.cjs:3439.
- FeyMinto plan args: `{problem_type}`, `{problem_type}`, `{problem_type, max_steps}`, `{framework}`. PROVEN: theo-ask.cjs askTheoForNest plan.
- The 411 suite holds a byte-identity test. PROVEN: tests/test-411-byte-identity.cjs exists.
- A scoped call adds `nest` as the last key. JSON key order is insertion order in V8 (GUESS stated as engine fact; test it with a recorded wire string).

## 12. Tests that must stay green, and tests that must change

Must stay green (baseline run in this session, results in section 14):
- tests/run-all-411.sh (all test-411-*.cjs: byte-identity, canon-release, contract, directive, larry-text, meaning-block, part8-asks, projection, shim).
- tests/test-261213-dnf-named-framework-wins.cjs.
- tests/test-c8j-suggest-next-offer.cjs.
- lib/core/part8-egress-guard.test.cjs, tests/test-361-egress-shapes.cjs (leg 5 pins arm order: the recommend_chain arm must stay before framework_step, framework_techniques and case_story; :444-458), tests/test-386-typed-theo-allow-arms.cjs, tests/test-396-bypass-5-theo-tool-arms.cjs, tests/test-3692-theo-verdict.cjs, part8-egress-guard-hook.test.cjs, tests/test-260917-dgf-part8-hook-disposition.cjs, tests/test-407-part8.cjs, tests/test-408-part8.cjs.
- tests/test-396-compose-envelope.cjs (arm 8 tripwire on unnamed keys).
- tests/test-36925-theo-ask.cjs, tests/test-36925-theo-wiring.cjs.
- The release gate suites: RELEASE_GATE_SUITES = run-all-366, run-all-395, run-all-408, run-all-411. PROVEN: scripts/release-lib/suite-gate.sh:35.

Must change on purpose (R7):
- tests/test-36925-theo-face.cjs:292-293 and :386-399 assert the "not sent ... (THEO-PREP item 1)" lines. Those lines change when the job is sent (theo-face.cjs:238-239, :360, :369-370).

## 13. Theo lane facts (from Codex, 412-THEO-LANE-READINESS.md)

- recommend_chain and commands_for_problem_type bind `jobId` and `jobLabel` as Aura query parameters before the limit. find_frameworks_for_problem_type binds only problem_type.
- No application-level persistence of nest values or questions found. Theo logs go through src/log.ts to stderr. Error paths can log driver messages, which may hold parameters (src/connection/errors.ts:348-354, src/index.ts:106-114).
- The neo4j driver debug strings include parameters, but no logger is supplied, and the default logger is silent.
- Aura query logs and parameter capture: UNVERIFIED.
- Render request log metadata kept at least 14 days (a 2026-12-01 record was readable on 2026-12-15). No body seen. Plan and retention setting: UNVERIFIED.
- CTO decision jsagi-04 (2026-12-15): Theo must not forward `job_id` or the job label to Aura. Codex task 2 (rank in Theo process memory after job-independent reads) and task 4 (safe error codes plus a synthetic-marker leak test) are in the Theo lane.
- RELEASE-DONE received 2026-12-15 about 11:10: the Theo freeze is lifted; hosted build 7e28c4ad5f14f1ba16118588abece1d4f1bcb858, THEO_ANCHOR_SEARCH=1, hybrid unset, brain_ask answers anchor_fulltext live; brain_ask question calls cost about 180 ms more at p50 (owner exception). PROVEN: 412-SYNC.md.

## 14. Baseline test run (this session)

See the appended block below. A failing suite at baseline is recorded as pre-existing, not as a 412 regression.

Baseline, 2026-12-15, plugin main at 0ac2c2c81 (PROVEN, run in this session):
- bash tests/run-all-411.sh: exit 0, PASSED=41 FAILED=0 SKIPPED=0 KNOWN=2 (two recorded known reds, signature-matched).
- node tests/test-261213-dnf-named-framework-wins.cjs: exit 0.
- node tests/test-c8j-suggest-next-offer.cjs: exit 0.
- node lib/core/part8-egress-guard.test.cjs: exit 0.
- node tests/test-361-egress-shapes.cjs: exit 0.
- node tests/test-386-typed-theo-allow-arms.cjs: exit 0.
- node tests/test-36925-theo-face.cjs: exit 0.
- node tests/test-36925-theo-ask.cjs: exit 0.
- NOT RUN: tests/run-all-366.sh, run-all-395.sh, run-all-408.sh (long; the planner runs them at the first wave gate).

## 15. Stage 7 verified facts (added for design r4, 2026-12-15)

PROVEN in this session unless marked.
- Job values can leave outside a nest today. Probe: recommend_chain `{problem_type: "prepare-pitch", max_steps: 6}`, recommend_chain with an extra `job_id` key, commands_for_problem_type with an extra `job_id` key, and `Trinity` all classify `ambiguous unknown`; the plugin wire proceeds on that (brain-client.cjs:558-580).
- A nest block on a direct Theo connector name without `wire` (`mcp__theo__recommend_chain`) is `ambiguous` today. The hook blocks ambiguous on non-shim scopes (scripts/part8-egress-guard-hook.cjs:88-96), but the guard itself has no wire condition for nest.
- Step 0 normalizes every string leaf before the arms (part8-egress-guard.cjs:2582, :1650-1659), while callTool sends the original arguments (brain-client.cjs:619-631).
- callTool already takes a third argument with retryMax, rateLimitRetries and timeoutMs (brain-client.cjs:445, :607); retries happen inside one dispatch (:638, :721). The default timeout is 20,000 ms (:48). A capped read precedent: `{retryMax: 0, rateLimitRetries: 0, timeoutMs: METHOD_READ_WIRE_MS}` (:3163, METHOD_READ_WIRE_MS 8000 at :3070).
- Every Theo request carries the header `x-theo-install-id` (lib/core/install-id.cjs:63), a random 128-bit value derived from nothing (:20-30), plus Content-Type and Accept (brain-client.cjs:622-626). No auth header and no session header on tools/call.
- `getBrainUrl()` returns BRAIN_URL (brain-client.cjs:2538-2540), which is `MINDRIAN_BRAIN_URL` or `https://theo-mcp.onrender.com` (:41).
- Theo theo_health carries `build_stamp {sha, builtAt, dirty}` and `served_as: hosted|stdio` (Theo src/mcp/health.ts:297-305, :378). The local build stamp reads `dirty: true` (Theo src/generated/build-stamp.ts:30). No attestation field exists today.
- Theo nest_contract field names: `user_jobs`, `section_job_canon {plugin_tag, sha256, schema_version, ratified, sections[{section_kind, job_id, secondary_job_id, vocabulary_extension}], jobs, vocabulary_extension_jobs}` (Theo C/nest-contract.ts:259-281). There is no `section_kinds` field.
- Theo method_claims `contested_by` and `held_by` are nullable strings (Theo C/method-claims.ts:217, :240, :327, :348).
- `Trinity` and `Compass` are Theo meta-categories, never problem types; recommend_chain matches nothing for them (Theo C/recommend-chain.ts:47-50).
- The edge_rule causes in theoVerdict: a prose pattern (`_hasProseHit`, part8-egress-guard.cjs:2130, used at :2176), a first-person statement (part8-sprout-shape.cjs:761), PRIVATE_POSSESSIVE (:1795), PRIVATE_CONFIDENTIAL (:1796), an unknown proper name (:1945) and the script name rule (:1907), at :2259-2265. The room lexicon matcher is exported as `matchLexicon` (part8-room-lexicon.cjs:766).
- No doctor event log exists. grep of lib/core/doctor and scripts/doctor.cjs for a run-time event file found none; lib/core/part8-outage-log.cjs writes ~/.mindrian/telemetry/part8-guard-outage.log (:21, :48-49) and no doctor module reads it.
- The suggest_next `hitl_why` declares "no write of any kind" (lib/mcp/tools/sensors.cjs:855).
- Theo CI exists (.github/workflows/ci.yml). Before commit 8c9b4098, tests/unit/storage-audit.test.ts mocked the driver (codex_critic_report.md Major 2). Render does NOT wait for CI: theo-mcp has autoDeploy=yes with trigger commit on main (412-THEO-LANE-BUILD.md, read-only service metadata; render.yaml has no autoDeploy key). See section 16.
- The Theo working tree on 2026-12-15 has uncommitted changes in .github/workflows/ci.yml, src/connection/errors.ts and src/connection/executor.ts (Codex lane in progress). Theo line numbers cited from that tree can move.

## 16. Theo lane build facts (added for design r5, 2026-12-15)

- Theo local main is 8 commits ahead of origin/main (git status -sb): f06b07e6, 3da466c5, 8c9b4098, aba52e7e, 137d523d, cc7e3c9e, fd7483e1, dd8a5221. origin/main is 7e28c4ad. PROVEN (git log, git status in this session).
- theo_health now carries `nest_no_forwarding {attested, test, build_sha}`; `attested` requires an audit proof whose sha and build time equal the build stamp, a clean build and a clean proof, and a 40-hex sha (Theo src/mcp/health.ts:298, :444, :561-567). PROVEN.
- The audit runs MCP through the real executor and a recording driver for the three scoped reads and brain_ask (tests/unit/storage-audit.test.ts:990-1107 per 412-THEO-LANE-BUILD.md). It fails on question markers (137d523d), so `attested` is false on these commits. UNVERIFIED here: not re-run in this session.
- The brain_ask question marker reached the driver on success, timeout, driver failure and close failure in lexical, anchor and hybrid modes (412-THEO-LANE-BUILD.md; Theo C/brain-ask.ts:817-824, :1373-1411; src/retrieval/hybrid.ts:718-743, :884-894).
- Render theo-mcp: autoDeploy=yes, trigger commit on main; it does not wait for CI (412-THEO-LANE-BUILD.md "Verification and deployment"). A push of Theo main deploys at once.
- Live Aura parity and response size of the local ranking, and a hosted green CI run of these commits: UNVERIFIED (412-THEO-LANE-BUILD.md).

### 16.1 Theo round 2 (import, 2026-12-15)

- Theo local main is f2a3c046, 13 commits ahead of origin/main 7e28c4ad, not pushed. PROVEN (git log, git status -sb in this session).
- b6b0d4bc: the audit requires nest-only evidence, with question markers as positive controls (D-09). dd0baf4c and f2a3c046: tests for question controls, local ranking and nameless cards. PROVEN by git log.
- 2d908b75: find_bottlenecks and find_whitespace rank locally by the question's words before the limit. 74c47fd7: persona_card renders without a name; `name` is optional and `hat` stays required (Theo C/persona-card.ts:109-115). PROVEN by git log and a schema read.
- `nest_no_forwarding.attested` is true on a clean f2a3c046 build; typecheck clean; unit 4,579 pass, 0 fail. Codex report; UNVERIFIED in this session (not re-run).
- Round 3 (CI green on main: tests/unit/influence-payload.test.ts and phase42-command-pws-grounding.test.ts) is running. jsagi-e5 approved the Render switch (T7) only after one green CI run on main; the owner flips the dashboard setting.
- The 16 bullet "It fails on question markers (137d523d), so attested is false on these commits" describes dd8a5221 and is superseded by b6b0d4bc.

### 16.2 Stage 9 verified facts (added for design r6; plugin at f6db39e3e, Theo local main 4a22a2c9)

PROVEN in this session unless marked.
- Theo local main is 4a22a2c9, 16 commits ahead of origin/main 7e28c4ad (git status -sb); the newest three are CI fixes 6da942fe, 562854e4, 4a22a2c9.
- Theo vocabulary_snapshot does not serve the persona enums: grep of src/mcp/content/vocabulary-snapshot.ts for persona, hats or archetypes finds nothing. PERSONA_HATS (Theo C/persona-card.ts:55), PERSONA_ARCHETYPES (:58), PERSONA_TEXT_MAX = 200 (:82). FIND_BOTTLENECKS_QUESTION_MAX and FIND_WHITESPACE_QUESTION_MAX are 500 (Theo C/find-bottlenecks.ts:138, C/find-whitespace.ts:151).
- Theo claim anchors on the wire are `{anchorLabel, anchorId, label}`; anchorLabel is one of PwsChunk, MethodologyChunk, Chunk, BrainRecord (Theo C/method-claims.ts:179-185, :247, :294-301). It is a node kind, not readable text.
- theo_health carries `nest_contract {version, supported_versions, canon_sha256}` (Theo src/mcp/health.ts:407-413, :465).
- Guard early allows before any typed arm: operational and auth (part8-egress-guard.cjs:2558-2564), empty payload (:2618-2620), packet arm keyed on `job` or `packet_version` (`_looksLikePacket`, :158-161; used at :2668-2672).
- `_hasPrivateMarker` (:2125-2128) fires on PRIVATE_WORD (:2121), POSSESSIVE_MARKER (:2122), FIRST_PERSON_CLAUSE_MARKER (:2123), PRIVATE_POSSESSIVE (:1795) or a first-person statement shape. So a first-person need sentence trips it.
- callTool (brain-client.cjs:452) runs the guard on `args` (:528) and serializes `args` again inside each attempt (:619-631). The fetch sets no `redirect` option (grep finds none), so the default follows redirects.
- `deriveDomainTag` reads `domain`, `industry`, `sector` in that order (brain-shape-packet.cjs:309-319); `buildShapePacket` maps a missing or unreadable STATE.md to defaults (:344-364); `readTextOrNull` (:146-153), `readFrontmatter` (:185-189).
- `handles_on_wire` is a string list read by theo-face.cjs:195 and :445, brief.cjs:475 and next-move.cjs:734.
- The nest read in resolveNextMoveCore is inline (sensors.cjs:386-395) and needs `sessionId`; the goal-job-mapped nest is at :418-430.
- The doctor `--brain-smoke` path calls `checkBrainSmoke` (scripts/doctor.cjs:4425-4433, :4683); class-m reads theo_health (class-m-brain-smoke.cjs:249-256) and no module fills `ctx.theoBuildSha` today (grep).
- `refresh-framework-names.cjs` runCheck returns 1 on a failure (the 412-DESIGN r5 "exit 4" was wrong).
- `vocabularySnapshot` exists (brain-client.cjs:3249). The skill mirror check is `node scripts/build-skill-mirrors.cjs --check` (tests/run-all-411.sh:144). The watch template is at theo-method-context.cjs:83.

### 16.3 Stage 9 final-resolution facts (added for design r7)

PROVEN in this session.
- `scanForContent(payload)` (part8-egress-guard.cjs:125-131) calls `egress.auditQueryObject(payload, EGRESS_SURFACE)`; any throw counts as a hit. `auditQueryObject` (rs-egress-prompts.cjs:130-155) throws a TypeError when the input is not a non-null object, so a bare string would read as a hit. It scans `JSON.stringify(obj)`, key names included.
- `_safeAudit(str)` (part8-egress-guard.cjs:141-149) calls `egress.auditQueryString(str, EGRESS_SURFACE)` (rs-egress-prompts.cjs:70-90), which normalizes the string, runs the web-credential check and FORBIDDEN_PATTERNS on the bare string, and returns false on a hit or an empty string.
- Probe: `auditQueryString` and `auditQueryObject({q})` both pass "I need to show investors the market is real", "our market size" and "our confidential launch plan", and both hit "I need investors in Haifa" (the place pattern) and an email address.
- `readFrontmatter` (brain-shape-packet.cjs:185-215) silently skips blank lines, comment lines and any line that is not `key: value` (:200-201). `deriveDomainTag` (:309-319) takes the first of domain, industry, sector whose value is a nonempty string; a non-vocabulary value gives `unknown`.
