---
phase: 415
kind: research
role: EGM elephant
date: 2026-12-16
read_at: eef41e9f6 (main)
canon_parts: [8, 9, 11, 12]
---
# Phase 415 Research: room AGENTS.md hub and ONTOLOGY.md

Marks: PROVEN = read in code or run here. UNVERIFIED = not run. GUESS = inference, not checked.
All paths are relative to the plugin repo unless they start with `~`. The sealed room was not read.

## 0. Findings that change the design (read first)

1. PROVEN. Declaring the five edge types does not change any reader query. Every reader of EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO and REVERSE_SALIENT uses a raw SQL literal, not the allowlist. What changes: `writeEdge` accepts them, and five membership consumers change outcome (section 1.3).
2. PROVEN. Two tests pin `BELONGS_TO` as NOT a member: `tests/test-343-room-graph-integrity.cjs:266-268,471` and `tests/test-graph-derivation-verdict.cjs:531-535`. Both go red the moment BELONGS_TO is declared. They must be rewritten in the same commit.
3. PROVEN. Two earlier navigator rulings refused BELONGS_TO in the navigation set: D-168 (`edges.cjs:420-424`, Canon Appendix D entry 22) and D-169-11 (`edges.cjs:467-480`, entry 23: room lineage is NESTED_WITHIN, "NOT BELONGS_TO"). Owner ruling 9 of 2026-12-16 overrides them. The edges.cjs comment, the canon Part 4 prose (`docs/MINDRIAN-CANON.md:217`) and a new Appendix D entry must say so. `writeEdge` checks type only, not endpoints (`edges.cjs:1059`), so a declared BELONGS_TO would also accept a room-to-room write that D-169-11 forbade.
4. PROVEN (corrected 2026-12-16 after the design and readiness reviews M1/M2; the first version of this line was wrong). `verification.cjs:340` counts SOURCED_FROM, DEPENDS_ON and ASSUMES as provenance edge types, but `claimStanding` counts an edge only when its target carries both `url` and `retrieved_at` (`verification.cjs:402-424`, the skip at `:422`). After this phase an ASSUMES or DEPENDS_ON edge to a sourced node counts toward the floor; an edge to a bare assumption does not, and the claim stays at standing none. Owner ruling 10 keeps D-03 on this corrected premise.
5. PROVEN (count corrected 2026-12-16, readiness m4). Brain ingestion gains all five types, not three. `ingestion.cjs:74` filters Brain-suggested edges by `ALLOWED_EDGE_TYPES` and then raw-inserts them (`:82`), so the writeEdge endpoint rule never applies there, and `review_status` sits only in the JSON props (`:76-80`). SOURCED_FROM is already exposed today. The readers in section 1.2 do not filter by `created_by` or `review_status` (design review B1).
11. PROVEN (added 2026-12-16). `tests/test-365-never-do-gate.cjs` check "N12 lib/mcp/tools/gate.cjs is byte-identical to GATE_BASE" (`GATE_BASE` at `:551`) already FAILS on main at eef41e9f6; the N12 registration checks (description, title, input schema of gate_render and gate_answer) PASS. `tests/test-400-domain-gate.cjs` G8 (`BASE = 'c1e496ae8'`, `:31`; check `:314-318`) PASSES and requires 0 deleted lines in gate.cjs. Any gate.cjs edit must be add-only and leave the gate_render and gate_answer descriptions and schemas unchanged.
6. PROVEN. Root files of a room are indexed as artifacts unless the scaffold predicate excludes them (`content-artifacts.cjs:13-21`, `scaffold-predicate.cjs:93-96`). AGENTS.md and ONTOLOGY.md would become Artifact nodes and enter search and Eureka unless the scaffold predicate excludes them. The BRIEF.md precedent is `GENERATED_PROJECTION_BASENAMES` (`:90-93`), but it is basename-wide; DESIGN slice 2 uses a root-only rule that keeps a non-empty hand block indexed (design m3, readiness M9). A root CLAUDE.md is indexed today too (`section-registry.cjs:53-60`).
7. PROVEN. The best birth hook is after STEP 7 (`room-birth.cjs:1657-1689`), not inside `scaffoldRoomSkeleton`. At scaffold time the identity, the job declarations and the faces do not exist yet (STEP 2 commits identity, `:1226`; STEP 7 writes faces).
8. PROVEN. The motj-ecosystem hand AGENTS.md is 6,705 bytes. With a 3 KiB generated block the file passes the 8 KiB hard cap of design v3 section 3.4. Ruling 5 forbids trimming. The cap must apply to the generated block only.
9. PROVEN. mindrianOS has a hand CLAUDE.md (3,898 bytes) and no AGENTS.md. Ruling 5 names it, but its text lives in CLAUDE.md, not AGENTS.md. Resolved by owner ruling 11: add one `@AGENTS.md` line at the top and keep every other byte.
10. PROVEN. `tests/test-131-substrate.cjs` already fails on main (2 of 14) because it pins an exact Set size (`:89`, baseline 8 + 2). It is not caused by this phase. Do not count it as a regression.

## 1. Edge vocabulary

### 1.1 The allowlist today

- `lib/core/navigation/edges.cjs:32-901` defines `ALLOWED_EDGE_TYPES`, a frozen Set of 44 types (PROVEN, `node -e` count). None of the five owner types is a member.
- `writeEdge` (`edges.cjs:1048-1148`) refuses a non-member with `{ok:false, reason:'invalid_edge_type'}` (`:1059-1061`). It checks the type only, never the endpoints.
- Edge `review_status` is `proposed` or `confirmed` only (`:969`). A first-insert `confirmed` needs `byUser` (`:1083-1086`).
- The file header says additions are additive and tests assert a floor, never a size (`:28-31`). Each prior move was navigator-gated with a canon Appendix D entry (entries 18, 21, 22, 23, 39).

### 1.2 Readers of the five types (all raw SQL; membership not consulted)

| Type | Reader | File:line | What it does today | After declaration |
|---|---|---|---|---|
| EVIDENCES | findUnratifiedUnsupportedClaims | `navigation/insights.cjs:224-232` | a proposed claim with an inbound EVIDENCES or SUPPORTS edge is not counted | same query; EVIDENCES rows can now exist via writeEdge |
| EVIDENCES | findIsolatedArtifacts | `insights.cjs:234-244` | EVIDENCES in either direction makes a note not isolated | same |
| EVIDENCES | findOpenQuestions | `insights.cjs:471-479` | EVIDENCES into an open question closes it | same |
| EVIDENCES | readClaimSourceLedger | `navigation/source-ledger.cjs:14, 24-31` | inbound EVIDENCES lists a source | same |
| EVIDENCES | neighborhood score | `navigation/neighborhood.cjs:50` | weight 0.8 | same |
| EVIDENCES | section inherit | `research-planner/perspectives/eureka-recall.cjs:81` | a node inherits a section through EVIDENCES | same |
| EVIDENCES | explanation text | `navigation/explanation.cjs:35` | wording "no SUPPORTS or EVIDENCES edge" | same |
| DEPENDS_ON, ASSUMES | findBlockingAssumptions | `insights.cjs:246-271` | recursive walk goal -> DEPENDS_ON/ASSUMES -> `assumption` nodes, depth < 5 | the cascade becomes writable; today it always returns [] in a room written only through the chokepoint |
| DEPENDS_ON, ASSUMES | source ledger | `source-ledger.cjs:13` | outbound from the claim | same |
| DEPENDS_ON, ASSUMES | verification floor | `navigation/verification.cjs:340, :403` | counts as provenance for the floor; comment `:334-337` says inert today | floor becomes reachable through them (finding 4) |
| DEPENDS_ON, ASSUMES | neighborhood score | `neighborhood.cjs:47-48` | weight 0.9 | same |
| BELONGS_TO | lazygraph indexer | `lazygraph-ops.cjs:33, 94, 668-672` | raw-SQL writer of Artifact -> Section membership, its own EDGE_TYPES array | unchanged writer; edge becomes "declared" |
| BELONGS_TO | eureka recall | `eureka-recall.cjs:81, 196-204` | section membership | same |
| BELONGS_TO | derive health doctor | `doctor/graph-derive-health-module.cjs:456, 564` | counts BELONGS_TO vs cascade edges | same |
| BELONGS_TO | wiki links | `lib/wiki/graph-links.cjs:16, 77, 241` | skipped as structural | same |
| BELONGS_TO | app view | `lib/mcp/app-views.cjs:194` | renders membership | same |
| BELONGS_TO | integrity counts | `navigation/graph-integrity-counts.cjs:279` | counts edge rows whose type is outside the allowlist | BELONGS_TO and REVERSE_SALIENT rows stop counting as outside (finding 2) |
| REVERSE_SALIENT | rs-engine writer | `rs-engine.cjs:386-500` | raw-path writer, deletes and rewrites `source='rs-engine'` rows | unchanged |
| REVERSE_SALIENT | hsi-to-graph | `scripts/hsi-to-graph.cjs:196-198, 266-294` | raw writer | unchanged |
| REVERSE_SALIENT | leverage scan | `lib/core/leverage-scan.cjs:119-126` | reads levels 6 to 8 | same |
| REVERSE_SALIENT | futures orchestrator | `lib/core/futures/orchestrator.cjs:148, 470, 816, 1089-1090, 1168` | comments say "NOT in ALLOWED_EDGE_TYPES; raw path only" | comments become false; behaviour unchanged |
| REVERSE_SALIENT | nl graph queries | `lib/core/nl-graph-queries.cjs:13, 90` | reads | same |
| all | edge gloss | `navigation/graph-export.cjs:82-97` | plain gloss exists for REVERSE_SALIENT and BELONGS_TO, not for EVIDENCES, DEPENDS_ON, ASSUMES | add three glosses (reused by ONTOLOGY.md section 3) |

Direction contract read from the readers (PROVEN): EVIDENCES runs evidence -> claim (inbound to the claim). DEPENDS_ON and ASSUMES run dependent -> what it rests on (goal or claim -> assumption). BELONGS_TO runs artifact -> Section. REVERSE_SALIENT has two live shapes (corrected 2026-12-16, readiness r2 m6): Artifact -> Artifact from the rs-engine, which inserts both ends as `Artifact` (`rs-engine.cjs:455-497`), and section -> section from `scripts/hsi-to-graph.cjs:294`; props include `differential_score` and `source` (`nl-graph-queries.cjs:90`). BELONGS_TO is indexer-owned: `INDEXER_OWNED_EDGE_TYPES = ['BELONGS_TO']` (`lazygraph-ops.cjs:94`), wiped by type on every rebuild (`clearIndexerOwnedRows`, `:140-142`). The rebuild root-files pass filters with `_isIndexableArtifactFile` only (`:801`, `:940-952`), not the scaffold predicate. Doctor registry modules (`data/doctor-modules.json`) run in the accumulative engine by cadence (`scripts/doctor.cjs:3003-3013`); `--acceptance --only=` selects acceptance points, and an unknown id selects nothing (`:208-211`). `skills/larry-extended/SKILL.md` is generated (`scripts/build-larry-skill.cjs:14-16`).

### 1.3 Membership consumers whose outcome changes

| Consumer | File:line | Change |
|---|---|---|
| writeEdge | `edges.cjs:1059` | accepts the five types |
| Brain ingestion filter | `navigation/ingestion.cjs:74-82` | Brain may now land the five types (finding 5) |
| graph-refine-loop | `lib/core/graph-refine-loop.cjs:67` | a refine proposal of these types verifies instead of `edge_type_not_allowed` |
| supersession gate | `lib/core/temporal/supersession-gate.cjs:196` | a pair joined only by BELONGS_TO or REVERSE_SALIENT now reads `missing_contradicts_edge`, not `unvalidated_edge_endpoints`; the test fixture uses `NOT_A_REAL_EDGE_TYPE` (`tests/test-348-traceability.cjs:395-405`), so no test changes |
| integrity counts | `graph-integrity-counts.cjs:279` | the "outside allowlist" figure drops for every fleet room (comment `:72-79` names BELONGS_TO 1,032 rows) |
| tool description | `lib/mcp/tools/graph.cjs:251` | text only, no change needed |

Consumers that require a member and are unaffected: `issue-tree.cjs:69`, `unknowns/edge-writer.cjs:67`, `unknowns/verdict.cjs:174`, `insights.cjs:295`, `icm-forest.cjs:506`, `temporal/supersession-gate.cjs:54`.
Separate set, not this one: `scripts/build-orchestration-projection.cjs:209` has its own 5-member set (`lib/memory/orchestration-projection.test.cjs:170` pins exactly 5). Do not touch it.

### 1.4 Tests that pin current behaviour (run on main at eef41e9f6)

| Test | Result now | Pins | Action |
|---|---|---|---|
| `tests/test-343-room-graph-integrity.cjs` | PASS 25/25 | `:266` outside = ['BELONGS_TO']; `:268` `has('BELONGS_TO') === false`; `:471` fleet totals = ['BELONGS_TO'] | rewrite: seed an undeclared type (for example `WHITESPACE_DETECTED`, a real fleet type per `graph-integrity-counts.cjs:74`) |
| `tests/test-graph-derivation-verdict.cjs` | PASS 14/14 | `:531-535` BELONGS_TO not a member, room->room BELONGS_TO rejected | rewrite to keep the D-169-11 intent: lineage is NESTED_WITHIN; a room->room BELONGS_TO is refused by an endpoint rule (DESIGN slice 1) |
| `tests/test-issue-tree-edge-remap.cjs` | PASS | `:85` the issue tree never EMITS BELONGS_TO | unchanged (emitter test, not membership) |
| `tests/test-edges-part4-cascade-floor.cjs` | not run | `:32` comment only | comment update |
| `tests/test-131-substrate.cjs` | FAIL 2/14 before this phase | exact size | pre-existing; leave, report |
| `tests/test-breakthrough-edge-types.cjs`, `test-200-02-rs-edge-vocab.cjs`, `test-218-edge-vocab.cjs`, `test-189-edge-floor.cjs` | PASS | floors | unchanged |
| `tests/test-navigation-insights.cjs` 14/14, `test-400.4-honest-gap-scan.cjs` 7, `test-400.4-two-way-neighbourhood.cjs`, `test-navigation-neighborhood.cjs` 8/8, `test-qa02-g-q16-source-ledger.cjs` 7/7, `test-seed103-eureka-perspective.cjs` 39/39, `test-b1-verification.cjs`, `test-futures-bank.cjs`, `test-futures-chaining.cjs`, `test-leverage-scan.cjs` | PASS | raw SQL readers | unchanged; add writeEdge-written fixtures |
| `tests/test-273-ingestion-allowlist.cjs` | not run | rejects made-up types | unchanged |

No existing test writes any of the five types through `writeEdge` and expects success (PROVEN by grep for `has('...')` and `invalid_edge_type` with the five names).

## 2. Room birth and room open paths

### 2.1 Birth

- `birthRoom` (`navigation/room-birth.cjs:988`). STEP 1 scaffold (`:1105-1225`, calls `scaffoldRoomSkeleton` at `:1156`). STEP 2 SQLite transaction with identity (`:1226-1421`). STEP 3 compute-state (`:1434`). STEP 4 registry commit (`:1450`). STEP 4b identity readback (`:1580-1607`). STEP 5 cortex (`:1608`). STEP 6 migrate (`:1646`). STEP 7 FeyMinto faces (`:1657-1689`): failures are reported in `result.feyminto` and never fail the birth. Born-wired FINALIZE for sub-rooms (`:1700-1758`), six side effects, `_rebuildRoomMaps` last (`:799-821`), any miss rolls back (`_bornWiredRollback`, `:578-595`, removes the whole directory).
- `scaffoldRoomSkeleton` (`room-skeleton-scaffold.cjs:697-958`) writes STATE.md, MINTO.md, USER.md, section ROOM.md, contracts, identity dirs, reference docs, then the room map and `icm_self` blocks (`:923-941`). Each write is create-if-absent with a result flag (`user_written`, `minto_written`). Other callers: `scripts/auto-explore-fire.cjs:316`, `scripts/huji-run-one.cjs:158`, `scripts/migrate-room-sections-v275.cjs:497`.
- Hook point (PROVEN reasoning): after STEP 7 and before the born-wired FINALIZE, beside `feyminto`. Report as `result.hub`; a hub failure never fails the birth (the STEP 7 precedent). For a born-wired child, `_bornWiredRollback` removes the directory, so the hub files go with it. For a pre-existing directory, `_rollbackFailedBirth` keeps the directory (`:609-620`); the hub must run after STEP 4 so a registry failure never leaves hub files behind.

### 2.2 Open

| Door | File:line | Surface | Notes |
|---|---|---|---|
| `room_bind` MCP tool | `lib/mcp/tool-router.cjs:2406-2534` | Desktop, Desktop chat via bridge, CLI MCP | after `addSessionRoom` success, `persistBindHealth` runs in process and fail-soft (`:2394-2404`, called at `:2510` and `:2523`). This is the backfill hook point named by the owner. |
| `openRoom` (rooms-open) | `lib/core/room-open.cjs:223`; called at `tool-router.cjs:2256` | CLI `/mos:rooms open`, orchestration tool | only `ok:true` path writes registry; archived needs confirmation |
| session start (cwd) | `scripts/session-start:135` spawns `scripts/graph-catchup.cjs --trigger session_start` detached | CLI | the CLI cwd case never calls room_bind; the catch-up runner is the CLI backfill carrier |
| graph catch-up on every governed MCP call | `lib/mcp/graph-catchup-spawn.cjs:36-110` | Desktop | debounced; the runner reads and writes the local room only |

### 2.3 Sealed-room guard

- Sealed = a top-level `GUARDRAIL.md` (`cross-room-aggregator.cjs:34, 241-250`). Two copies of `isRoomSealed` exist: `cross-room-aggregator.cjs:243` and `mcp/tools/eureka-graph-projection.cjs:27` (the second also reads registry `sealed`/`archived`). GUESS: a third copy would drift; export one.
- `scripts/write-scope-check.cjs:112, 412` blocks host Write/Edit tool calls into a sealed room from another scope. It does not see Node `fs` writes made inside the MCP server or the catch-up runner (PROVEN by design: it is a tool-call hook). The hub writer must check the seal itself.
- `scripts/graph-catchup.cjs` has no GUARDRAIL check (PROVEN, grep). Out of scope here, but the hub step inside it must check.
- Fleet scan (top-level rooms, the sealed room skipped by name): no other room has GUARDRAIL.md. mindrianOS has CLAUDE.md only; motj-ecosystem has AGENTS.md only; 44 other rooms have neither (PROVEN, file existence only).

## 3. context_assemble legs

- Tool: `lib/mcp/tools/context.cjs:97-193`. Core: `navigation/room-context.cjs:383-609` (`getRoomContext`), legs A to D (`:113, :125, :241, :305`).
- A fifth body already rides at the tool layer, not in `getRoomContext`: `feyminto_brief` from `briefFormatter.assembleBriefHead` (`context.cjs:161-171`), nulled in estimate mode (`:178`). This is the reuse path for `hub`: same layer, same null rule, so `getRoomContext` and its other caller (`scripts/intent-classifier.cjs`) stay byte-identical.
- `_meta.omitted` reasons are a closed enum (`room-context.cjs:66-73`): leg_failed, type_excluded, top_k_cap, char_cap, window_cap, estimate_only. `char_cap` and `leg_failed` fit the hub leg; no new reason needed. `toEstimateResult` loops a fixed four-leg list (`:616-631`); the tool must add the hub entry itself (as it handles the brief).
- `setMetaBeforeOmitted` keeps `omitted` the last key (`context.cjs:38-44`).
- Budget: `reply_bytes` is measured on the real reply (`:173`). The tool-list budget is a separate gate: `tests/test-270-tool-schema-budget.cjs` PASS 5/5, 77 tools, 94,086 bytes, about 23,522 tokens now.
- Text pinned outside the code: "four local legs" appears in `tests/fixtures/267/wire-snapshot-zod3.json`, `wire-snapshot-zod4.json`, `tests/fixtures/384-s7-tools-list-golden.json`, `data/mcp-tool-connectors.json`, `data/connector-registry.json` (PROVEN, grep). A description change must regenerate all five.
- Per-binding repeat state: no module-level state exists in the collector (`room-context.cjs:90-93`). The fingerprint-only repeat needs a small per-session map in the tool (GUESS: keyed by session id and room dir; lost on restart, which only costs one full send).

## 4. Kinds of knowledge: what exists, what is new

| Owner kind | Existing home | File:line | Fit |
|---|---|---|---|
| Claim | node type `claim` / `CausalClaim`; `writeClaimNode` | `navigation/typed-claim.cjs:391` (per design v3; writer present) | exists |
| Fact | claim with `knowledge_type` fact or causal; epistemic `extracted_fact` / `derived_fact` | `typed-claim.cjs:67-69, 86-93` (mapping row content "PROPOSED, not navigator-ratified", `:79-82`) | exists; "fact" is a kind, not a truth state |
| Assumption | claim `knowledge_type: assumption` AND node type `assumption` | `typed-claim.cjs:68, 92`; `navigation/goal-anchor.cjs:125`; `TRUTH_CLAIM_TYPES` includes `assumption` (`navigation/transitions.cjs:47`) | exists, two homes |
| Assumption to change | none | none | NEW state; fits a protected property, not a review_status (review_status is a CHECK enum of 8, `migrations/phase-109-nodes-provenance.cjs:300`; widening it is a schema migration) |
| Bias | Theo only: `THEO_BIAS_ROW_KEYS` (`lib/core/theo-additive-keys.cjs:51`), bias line (`theo-method-context.cjs:337-343`) | none in the room | NEW node kind |
| Job (JTBD) | `data/job-vocabulary.json` (20 ids, PROVEN), `data/section-job-canon.json`, `.mindrian/section-jobs.json`, `jobOffer` (`section-registry.cjs:268`), `getSectionJob` (`:456`), `sectionsForJob` (`:493`), `goalJobFor` (`mcp/tools/sensors.cjs:114`), `nextMoveForGoalJob` (`feyminto/next-move.cjs:589`) | exists |
| Decision | node type `decision`, written by `gate_answer` | `mcp/tools/gate.cjs:884-935` | exists |
| Term / concept | none in room.db; `Concept` render style only (`navigation/graph-export.cjs:66`); lexicon kind `room_term` for entity-like types (`part8-room-lexicon.cjs:43-52`) | NEW node kind |

Enums (PROVEN):
- `ALLOWED_EPISTEMIC_TYPES` (`node-insert.cjs:113-117`): observation, extracted_fact, derived_fact, model_derived_assertion, interpretation, hypothesis, assumption, conclusion, recommendation, decision. A bias maps to `interpretation` (a reading of how judgment may go wrong). A concept maps to `observation` (a recorded usage of a word). GUESS on both; no new epistemic type is needed.
- `KNOWLEDGE_TYPES` (`typed-claim.cjs:67-69`): 6 members. Adding `bias` there would change the `claim_write` schema enum, the wire snapshots and the DIKW taxonomy. Not recommended.
- Node `review_status` (8, `node-insert.cjs:102-105`). Edge `review_status` (2, `edges.cjs:969`).
- `TRUTH_CLAIM_TYPES` (`transitions.cjs:47`): claim, CausalClaim, assumption, decision, opportunity, SyntheticExpert. Membership makes promotion human-only. Adding `bias` is a Part 9 frozen-set move (canon amendment, the entry 24 SyntheticExpert precedent). A `concept` is a definition, not a truth claim; it does not need membership if its only confirm door passes a human byUser.
- No closed node-type set is enforced at `insertNode` (PROVEN: no such constant in `lib/`); the node taxonomy is frozen by canon (Phase 108 `aliases.yml`), not by code.
- Claim props are protected by `PROTECTED_CLAIM_KEYS` (`typed-claim.cjs:108-113`); `verification` joined it because `verification.cjs` is its only writer. That is the pattern for a new `change_state` key on assumptions.
- Supersession: `supersedeOnGateAnswer` needs a CONTRADICTS edge between old and new and a human gate approve (`temporal/supersession-gate.cjs:185-199`; canon entry 46 "close prior only after a human confirms its replacement"). This is the door for "confirm its replacement".

## 5. Gate card path for the batch term card

- `gate_render` (`mcp/tools/gate.cjs:1859`) supports `select_mode: multi`, per-option ids, `approving` ids, `subject_node_id`, `evidence_node_ids`.
- `gate_answer` promotes ONE subject, and only types `claim` or `opportunity` (`gate.cjs:215-311`, type check `:266`). A multi-select card with one subject per option is not supported by the general path.
- Door cards exist for server-owned flows: `_drawDoorCard` (`gate.cjs:1547`) used by `commit_decision` (kinds `CARD_KIND_COMMIT`, `CARD_KIND_REASON`). It hard-codes `selectMode: 'single'` (`gate.cjs:1561`), so it cannot carry a multi-select basket without an edit (corrected 2026-12-16, zoom-out M3). `gate_render` refuses a caller-drawn commit or reason card (`gate.cjs:1882-1888`); that is the refusal idiom for a server-owned kind.
- Mirror precedent: a `mirror_of` card is drawn from the room's own record and the caller must repeat the recorded option ids in order, else `mirror_mismatch` (`gate.cjs:1859` description, `_prepareMirror` at `:1316`, called at `:1895`). This is the idiom for a card whose options the caller may not author.
- `confirmNode` (`navigation/confirm-node.cjs:38`) and `holdForEvidence` (`:53`). `resolveByUser(roomDir)` (`:72`).
- Once per session (corrected 2026-12-16, zoom-out M2; the first version said none exists): `lib/mcp/gate-render.cjs:367-375` holds `_firedBindingSessions`, an in-process Set with `shouldFireBindingCard(sessionId, ambiguous)` and `_resetBindingFiredForTest` (`:377`). A sibling Set for `term_batch` is the add-only reuse.
- Option cap: the F.8 toggle bound is `MAX_TOGGLE_N = 4` against the AskUserQuestion ceiling, overflow pages (`lib/hmi/shape-f8-renderer.cjs:38-40`); Shape F `MAX_K = 3` is frozen and distinct (`lib/hmi/shape-f8-renderer.test.cjs:54-56`).
- `supersedeOnGateAnswer` refuses a proposed old node with `invalid_transition`, alternative `proposed->rejected` (`temporal/supersession-gate.cjs:250-252`); it has no caller in `lib/` besides its export (readiness B1).
- `CARRY_FORWARD_CLAIM_KEYS` is `['verification']` only (`typed-claim.cjs:123`).
- The Part 8 lexicon records a `NAME_TYPES` node from `props.name || props.title` only (`part8-room-lexicon.cjs:458`).
- Seal helpers: `cross-room-aggregator.cjs:243` checks GUARDRAIL.md only; `eureka-graph-projection.cjs:27-48` checks GUARDRAIL.md plus a registry entry marked `sealed` or `archived`, and fails closed on a read error.
- Goal job without the MCP layer: `lib/hmi/jtbd-state.cjs` exports `getGoal` (`:282`) and `resolveSelectionJob` (`:291`); it requires only fs, path, rung-vocabulary and section-registry (`:38-40, :296`).
- `room_bind` builds `effective` in `honestBindResult` (`tool-router.cjs:2449-2504`); `openRoom` binds the session itself through `session-binding.cjs` and does not pass through `room_bind` (`room-open.cjs:~300-325`, `sessionBound = bind.ok && bind.effective`).
- Doctor modules are registered in `data/doctor-modules.json` (example `room-map-module` at `:256`).
- Root CLAUDE.md is indexable: `isIndexableArtifactFile` excludes only STATE.md, ROOM.md, CONTEXT.md (`section-registry.cjs:53-60`).
- A `.tmpl` file under `templates/room-skeleton/` becomes a scaffold kind automatically (`semantic-index/scaffold-template-index.cjs:78-79, :158-162`).
- Challenge edges: `graph-derivation.cjs:79` maps an INVALIDATES target to `assumption`; `proactive-intelligence.cjs:161, :236` reads CONTRADICTS and INVALIDATES. The lens engine accept edge is fixed to INFORMS (`lens-engine.cjs:256`). The `graph_write` MCP tool writes any allowed type through writeEdge.
- Edges carry no created_at column (`phase-160-nodes-bitemporal.test.cjs:48` shape; `phase-224-edge-review-status.cjs:74` adds only review_status).

## 6. Part 11 born-wired gates a new surface must pass

| Gate | Where | Applies to |
|---|---|---|
| connector registry regen and check | `node scripts/build-connector-registry.cjs --check`; each tool module exports `connectors` (example `context.cjs:198-209`) | any new or changed MCP tool |
| HITL shape declaration | `scripts/check-shape-declaration.cjs` (advisory WARN, `--strict` hard) | new tool: `hitl_shape`, `hitl_why` |
| orchestration projection | `node scripts/build-orchestration-projection.cjs --check` | command or agent changes |
| render coverage | `node scripts/check-render-coverage.cjs` | new gate kinds or cards |
| tool schema budget | `tests/test-270-tool-schema-budget.cjs` | new tool or longer description |
| governed census | `lib/mcp/graph-catchup-spawn.cjs:36` GOVERNED list; `tests/test-367-governed-census.cjs` fails when a live tool is in neither list | new tool |
| wire snapshots | `tests/fixtures/267/wire-snapshot-zod3.json`, `zod4.json`, `tests/fixtures/384-s7-tools-list-golden.json` | any tool name, schema or description change |
| doctor acceptance | `node scripts/doctor.cjs --acceptance`; doctor modules sync-only (`room-map.cjs:21-28`) | new doctor module |
| navigation pre-commit | writers under `lib/core/navigation/` (`edges.cjs:15-18`) | new node or edge writers |
| prompt drift | `tests/test-3696-persona-drift.cjs`, `tests/test-143.2-doctrine-presence.cjs`, `scripts/check-first-touch-drift.cjs` read `agents/larry-extended.md` | prompt edits |

AGENTS.md, ONTOLOGY.md and the room CLAUDE.md are files, not invocable surfaces. They need no connector row. A new MCP tool, a new gate kind and a new doctor module do.

## 7. Existing generators to reuse

| Need | Reuse | File:line |
|---|---|---|
| Sentinel splice, append when absent | `upsertBlock`, `bodyOutsideSentinels` | `feyminto/feynman-blocks.cjs:66-103` |
| Atomic write | `atomicWrite` (scaffold), `atomicWriteFile` (room map) | `room-skeleton-scaffold.cjs:155`; `room-map.cjs:95` |
| Fingerprint idiom, skip when unchanged | `mapFingerprint`, `renderSelfBlock` | `room-map.cjs:414-441, 498-531` |
| Room identity (name, slug, parent) | `resolveMapIdentity`, `buildRoomMap` | `room-map.cjs:225-237` |
| Job routing | `jobOffer`, `getSectionJob`, `sectionsForJob`, `readRoomSectionJobs` | `section-registry.cjs:268, 456, 493, 358` |
| Goal job | `goalJobFor` | `mcp/tools/sensors.cjs:114` |
| Governing question | question store (`mcp/tools/question.cjs`), `resolveRoomFrame` | `lib/core/room-frame.cjs:69` |
| Nest brief head | `assembleBriefHead` | used at `context.cjs:163` |
| Read-only room.db door | `openRoomDbReadOnlyForCaller` | `navigation/spine-events.cjs:545`, exported `navigation.cjs:691` |
| Edge glosses | `EDGE_GLOSS` | `navigation/graph-export.cjs:82-97` |
| Scaffold exclusion | `GENERATED_PROJECTION_BASENAMES` | `scaffold-predicate.cjs:93` |
| Lexicon guard kinds | `NAME_TYPES`, `KINDS` | `part8-room-lexicon.cjs:43-52` |
| Section contract generator (CONTEXT.md) | `writeSectionContracts` | `room-skeleton-scaffold.cjs:527` |

## 8. Prompts to update

- `agents/larry-extended.md:90`: `<!-- cli-only -->Read room/ for project context. Reference STATE.md for completeness/gaps. Read USER.md for user context.<!-- /cli-only -->` (PROVEN). The cli-only markers strip it from the Desktop build; the new hub line must sit outside them because the hub leg works on every surface with the MCP server.
- `agents/framework-runner.md:115`: "Read `{room_path}/STATE.md` for venture context" (PROVEN).
- `skills/context-engine/SKILL.md:85-88` "Session Continuity": "Read USER.md for who they are" (PROVEN).

## 9. Part 8 and Part 9 facts

- Part 8 runtime: the plugin egress guard records and discloses, it does not stop a request (canon Appendix D entry 49, owner ruling 2026-12-15). So the hub and ontology must not be sent by construction; the guard is not a backstop. Term names are room content (lexicon kind `room_term`).
- Part 9: node writes go through `insertNode` (`node-insert.cjs`), edge writes through `writeEdge`. Only a human confirms a truth-claim node (`transitions.cjs:47` guard). The hub files are generated views (ICM invariant 9); room.db stays the source.

## 10. Guesses carried into the design

- G1: one shared `isRoomSealed` export is safer than a third copy.
- G2: a per-session hub fingerprint map in `context.cjs` is enough for "full once, then fingerprint".
- G3: `interpretation` for bias and `observation` for concept are the right epistemic types.
- G4: DISPROVEN (readiness B1, design M7): the supersession door refuses a proposed old node (`supersession-gate.cjs:250-252`). DESIGN slice 5 now has two branches.
- G5: the next free canon Appendix D number is 50 (entries 45 to 49 exist; 49 is the 2026-12-15 runtime ruling).
