---
phase: 415
kind: design
role: EGM elephant
revision: 3 (after readiness recheck r2: R2-M1 to R2-M7, R2-m1 to R2-m11; CTO call on R2-M1 option a)
date: 2026-12-16
read_at: eef41e9f6 (main)
inputs: [415-CONTEXT.md, 415-RESEARCH.md, 415-REVIEW-design.md, 415-REVIEW-readiness.md, 415-REVIEW-zoomout.md, 415-REVIEW-readiness-r2.md, ~/MindrianOS/research/2026-12-16-room-agents-md/ REPORT.md, DESIGN-v2-hyper-relevant.md, DESIGN-v3-hub-and-ontology.md]
canon_parts: [8, 9, 11, 12]
---
# Phase 415 Design (revision 3): room AGENTS.md hub and ONTOLOGY.md

Facts cite 415-RESEARCH.md (R-section) or file:line. GUESS marks an untested choice. The owner rulings 1 to 12 in 415-CONTEXT.md are locked. Review ids: D = design review, R = readiness review, Z = zoom-out review, R2 = readiness recheck of revision 2. Section 9 resolves every finding.

## 0. Shape of the phase

Two waves (Z-M1 adopted). Wave A delivers the owner goal (every room has a hub that agents read). Wave B adds the new kinds.

| Wave | Slice | What | Rulings | Depends on |
|---|---|---|---|---|
| A | S1 | Five edge types, Brain ingestion fence, reader agreement, canon entry 50 (TDD) | 9, 10 | none |
| A | S2 | Deterministic renderer for AGENTS.md and ONTOLOGY.md; sentinel helper; scaffold rule | 1, 2, 3, 5, 6 | S1 (relations section marks declared types) |
| A | S3 | One `ensureRoomHub` helper: birth, room_bind, openRoom, CLI session start; per-room CLAUDE.md; seal; doctor (old slices 3 and 4 merged) | 1, 4, 5, 11, 12 | S2 |
| A | S4 | `context_assemble` hub leg plus prompts and docs (old slices 7 and 8 merged) | constraint | S2, S3 |
| B | S5 | Bias kind (`bias_propose`, the only new tool) and assumption-to-change as edges; canon entry 51 | 6, 7 | S1; edits gate.cjs |
| B | S6 | Concept records and one batch term card per session through `gate_render` kind `term_batch` | 8 | S2, S4; edits gate.cjs after S5 |

Until Wave B lands, ONTOLOGY.md section 1 lists Bias, Assumption-to-change and Room terms as kinds with "none yet" (Z-M1). S5 and S6 are serial because both edit gate.cjs (R-M12). S5 and S6 each rerun the S2 render test and the S4 hub-leg test with bias and concept fixtures (R-M12).

## 1. Cross-cutting rules

- gate.cjs edits are add-only (G8: `tests/test-400-domain-gate.cjs:314-318`, 0 deleted lines since `c1e496ae8`). No change to the `gate_render` or `gate_answer` description, title or input schema (N12 registration checks, `tests/test-365-never-do-gate.cjs:598-608`, pass today). The N12 byte-identity check (`GATE_BASE`, `:551`, `:633-634`) already fails on main (R0 finding 11). After the last gate.cjs commit of S6, re-pin `GATE_BASE` to that commit with a dated comment beside the 369-41 one (`:530-532`), and run both tests before and after (R-M4, D-M3).
- No reader in this phase imports `lib/mcp/**` from `lib/core/**` (D-M12). A require-graph test pins it for `lib/core/room-hub.cjs`.
- Templates live in `templates/room-hub/`, not `templates/room-skeleton/`, because a `.tmpl` under room-skeleton becomes a scaffold kind automatically (`scaffold-template-index.cjs:78-79, :158-162`; R-m5).
- No counts, no claim text, no personal names, no em dash or en dash in any generated file.

## 2. S1: declare EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO, REVERSE_SALIENT

Files:
- `lib/core/navigation/edges.cjs`: one additive block before `]));` (`:901`) with the house comment: owner ruling 9 of 2026-12-16 as the gate; the direction contract (R1.2): EVIDENCES evidence -> claim; DEPENDS_ON and ASSUMES dependent -> what it rests on; BELONGS_TO Artifact -> Section; REVERSE_SALIENT Artifact -> Artifact from the rs-engine (`rs-engine.cjs:455-497`, both ends inserted as `Artifact`) and section -> section from `scripts/hsi-to-graph.cjs:294` (R2-m6: both shapes are live; the gloss names both). Update the D-168 and D-169-11 comments (`:420-424`, `:467-480`) and the CONCERNS comment (`:732-738`, D-m7). After the type gate (`:1059`), add one endpoint rule for BELONGS_TO (R2-M1, CTO call option a): it keeps its indexer meaning. The source must be a node of type `Artifact` and the target a node of type `Section` (one read of `nodes` per endpoint on the caller's handle); otherwise `{ok:false, reason:'invalid_edge_endpoint', detail:'BELONGS_TO'}`. A room-to-room BELONGS_TO is therefore refused (keeps D-169-11: lineage is NESTED_WITHIN). BELONGS_TO stays indexer-owned and regenerable: `INDEXER_OWNED_EDGE_TYPES = ['BELONGS_TO']` (`lazygraph-ops.cjs:94`) and `clearIndexerOwnedRows` deletes every BELONGS_TO row by type on rebuild (`:140-142`); the edges.cjs comment says a BELONGS_TO written through writeEdge is a regenerable row, wiped and rebuilt from the folders, never a durable fact.
- `lib/core/navigation/ingestion.cjs` (D-B1): a frozen `BRAIN_INGEST_EXCLUDED_EDGE_TYPES` holding the five types, checked beside the allowlist at `:74`; a match goes to `rejectedEdgeTypes` and writes no row. Reason: ingestion raw-inserts (`:82`), so the endpoint rule and review_status never apply, and the gap, open-question and floor readers do not filter by `created_by` (R0 finding 5).
- Reader agreement (R-M1): add EVIDENCES to `findUnsupportedClaims` (`insights.cjs:194-203`, today SUPPORTS only) and to `SUPPORT_EDGE_TYPES` (`:293`). Then every gap and support reader counts SUPPORTS and EVIDENCES. Correct the comment at `:276-292`. No EVIDENCES row exists in any room written through the chokepoint today, so no current result moves.
- `lib/core/navigation/verification.cjs:334-337`: replace "inert until admitted" with the live rule: counts only to a target with `url` and `retrieved_at` (`:422`). The set stays (ruling 10).
- `lib/core/navigation/graph-export.cjs:82-97`: glosses for EVIDENCES, DEPENDS_ON, ASSUMES; correct the REVERSE_SALIENT gloss (`:95`) so it fits both the artifact pair and the section pair (R2-m6).
- Stale comments: `futures/orchestrator.cjs:148, :470, :917, :1090`; `graph-integrity-counts.cjs:72-79`; `scripts/check-substrate.cjs:109-126` (R-m1, R-m2).
- Canon: `docs/MINDRIAN-CANON.md:217` Part 4 prose and Appendix D entry `50. **` (draft status stated, owner ruling 9 as the gate; R-M3, D-m9). `docs/CANON-PHASE-MAP.md` row.

Tests (write first, see red):
- `tests/test-415-edge-vocab-floor.cjs`: membership of the five; prior floor kept; Set frozen; a writeEdge round-trip per type; room->room BELONGS_TO refused `invalid_edge_endpoint`; Section -> Artifact BELONGS_TO refused; an Artifact -> Section BELONGS_TO written through writeEdge, then `rebuildGraph` on the fixture room, leaves only the row the indexer regenerated from the folders (the writeEdge row is gone when its artifact file has no matching section on disk, and equals the regenerated row when it does) (R2-M1); made-up type refused; never `.size`.
- Same file, reader cases through the chokepoint: EVIDENCES removes a claim from `findUnsupportedClaims` and `findUnratifiedUnsupportedClaims` and counts in `findTransitiveSupport`; goal -> DEPENDS_ON -> claim -> ASSUMES -> `assumption` returned by `findBlockingAssumptions`; `readClaimSourceLedger` lists EVIDENCES and ASSUMES sources; floor positive: ASSUMES to a node with `url` and `retrieved_at` gives standing source_edge; floor negative: ASSUMES to a bare assumption leaves standing none (D-M1, R-M2, ruling 10).
- `tests/test-415-ingestion-fence.cjs`: a Brain suggestion of each of the five writes no row and is named in `rejectedEdgeTypes` (D-B1).
- `tests/test-canon-entry-50-edge-vocab-floor.cjs` (R-M3).
- Rewrite `tests/test-343-room-graph-integrity.cjs:198-204, :266-268, :396, :471` to seed `WHITESPACE_DETECTED`, and `tests/test-graph-derivation-verdict.cjs:531-535` to assert NESTED_WITHIN lineage plus the endpoint refusal.
- `tests/run-all-415.sh`.

Acceptance: the new tests PASS; the rewritten tests PASS; these suites PASS unchanged: test-navigation-insights, test-400.4-honest-gap-scan, test-400.4-two-way-neighbourhood, test-navigation-neighborhood, test-qa02-g-q16-source-ledger, test-seed103-eureka-perspective, test-b1-verification, test-futures-bank, test-futures-chaining, test-leverage-scan, test-issue-tree-edge-remap, test-273-ingestion-allowlist (R-m3); `tests/test-131-substrate.cjs` stays 12/14 (pre-existing); `node scripts/doctor.cjs --acceptance` no new blocker.

Part 8: props enum or scalar; the Brain can no longer land the five types. Part 9: chokepoint only; one endpoint rule tightens it. Part 11: no new surface.

## 3. S2: deterministic renderer

Files:
- New `lib/core/sentinel-block.cjs` (D-M2, R-M7): `spliceBlock(text, pair, body, {position:'top'|'bottom'})` inserts or replaces raw bytes between a sentinel pair, no line cap; `stripBlock(text, pair)` removes it; `readBlock(text, pair)`. Sentinel matching is anchored to a whole line so a hand block that quotes a sentinel inside a code span does not match (test). `feyminto/feynman-blocks.cjs` is not changed.
- Sentinels: AGENTS.md `<!-- mos:hub:generated:start -->` / `:end -->` and `<!-- mos:hub:hand:start -->` / `:end -->`; ONTOLOGY.md `<!-- mos:ontology:generated:start -->` / `:end -->` and `<!-- mos:ontology:hand:start -->` / `:end -->`; meta comment `<!-- mos:hub:meta v=<gen> fp=<sha> -->` inside the generated block.
- New `lib/core/room-hub.cjs` (CJS, sync, D-M12):
  - `readHubInputs(roomDir)`: room.db through `navigation.openRoomDbReadOnlyForCaller`; identity and parent through `room-map.cjs` `resolveMapIdentity` (`:225`) and `navigation/room-identity.cjs:302` (`parent`) for the parent line (R-m9); sub-room list from the room map `children` (R-m9); governing question through `frame-provenance.cjs` `readGoverningQuestion` (core, not the MCP tool); goal job through `lib/hmi/jtbd-state.cjs` `getGoal` and `resolveSelectionJob` (`:282, :291`): render the job id and its `jobOffer` label only, and only when the goal is a declared job and not `explore` (the `resolveSelectionJob` rule); else "not set". The word "expired" is dropped (D-M12). Nest jobs: `readRoomSectionJobs`, `getSectionJob`, `jobOffer`. Nest faces present (BRIEF.md, CONTEXT.md, FEYNMAN.md). USER.md role only when set. Kinds present: `SELECT 1 ... LIMIT 1` per kind. Distinct edge types with declared or undeclared. Concept nodes (S6; empty before). Never: claim `text`, artifact bodies, `part8-lexicon-cache.json`, the network, `lib/mcp/**`.
  - `renderAgentsMd(inputs)`, `renderOntologyMd(inputs)`: pure. Rows from v3 sections 3.2, 3.3, 4.3. Owner words (the governing question) pass two rules (R2-m2): (1) `scrub` from `feyminto/brief.cjs:69`, exported add-only (today `brief.cjs:639-647` exports `recordBasis` but not `scrub`); (2) a name rule: the renderer reads the names of the room's `person` nodes from room.db (read-only handle, `props.name`) and drops the question line, rendering "set; see question_read", when any whole word of the question equals a person name (case-insensitive). `isPerson` (`brief.cjs:93`) is not reused: it tells a person from an agent in a `confirmed_by` value and finds no names. The Part 8 lexicon loader is not used: `loadRoomLexicon` reads and writes `part8-lexicon-cache.json` (`part8-room-lexicon.cjs:687-692`). Fingerprint by the `recordBasis` idiom (`brief.cjs:255-282`, exported).
  - The bias row of the v3 3.3 table ("biases live in the method library, not in the room") conflicts with ruling 7. S2 renders a neutral row: "What may bias this room's reasoning? -> ONTOLOGY.md section 1, kind Bias"; S5 adds the tool pointer when the kind exists (R2-m5). Kinds present follow v3 section 4.4 (claim, fact, assumption, bias, job, decision) plus assumption-to-change and room terms (R2-m11).
  - `writeHubFiles(roomDir)`: splice at the top; hand block never rewritten; atomic; skip when the meta fingerprint is unchanged; refuse `sealed` (`room-seal.cjs`, built in this slice). A file without sentinels is adopted: its whole body goes byte for byte into a new hand block (ruling 5). Before overwriting a generated block whose on-disk hash differs from its stored fingerprint (a hand edit), keep ONE previous copy at `.mindrian/hub-previous/AGENTS.md` and report it (D-m4, Z-m2).
- `templates/room-hub/AGENTS.md.tmpl`, `templates/room-hub/ONTOLOGY.md.tmpl`, `templates/room-hub/CLAUDE.md.tmpl` (the generated CLAUDE.md body constant, needed by the S2 scaffold rule; R2-m1): fixed text and purpose statements word for word from v3 3.1 and 4.2.
- New `lib/core/room-seal.cjs` moves here from S3 because the S2 writer refuses a sealed room (R2-m1). Contract unchanged from S3; see section 4.
- `lib/core/scaffold-predicate.cjs` (D-m3, R-M9): one add-only rule. At a room root only (the directory holds `.room-root`): AGENTS.md and ONTOLOGY.md are scaffold when the text outside the generated block, with the empty hand sentinels removed, is blank; CLAUDE.md is scaffold when its body equals the generated body. A non-empty hand block (motj) stays indexed as content. Elsewhere these names keep today's behaviour.
- Size: generated AGENTS.md block at most 3072 bytes; the hand block has no cap (ruling 5); no file overflow split (Z-m1 cut the 12 KiB ONTOLOGY overflow file; no concept exists yet; revisit when a room passes 12 KiB, doctor reports it).
- Lexicon additions move to S5 and S6 (Z-m4).
- `lib/core/lazygraph-ops.cjs` (R2-M2): the root-files pass of `rebuildGraph` (`:940-952`) filters with `_isIndexableArtifactFile` only (`:801`, `section-registry.cjs:53-60`), so hub files at the root would still become Artifact nodes and enter `eureka_fts` through the reconcile at `:955`. Add one add-only filter there: skip a root file for which `scaffold-predicate.cjs` `isScaffoldFile(absPath)` is true, required lazily inside `rebuildGraph` (the `content-artifacts.cjs` lazy-require pattern, to avoid the load-time cycle it names). Rerun `tests/test-369-writer-inventory.cjs` (it loads lazygraph-ops, `:59`, scenario E4 `:624`).

Tests: `tests/test-415-room-hub-render.cjs`: purity (bytes and fingerprint) for both files; 11-section fixture; two nests on one job; nest without BRIEF.md routes to FEYNMAN.md; goal job `explore` and undeclared goal render "not set"; stub USER.md renders no role; kinds presence yes or none yet, and a regex proving no digit run follows a kind name; undeclared edge type renders "undeclared"; hand block identical after 3 renders; motj-shaped and mindrianOS-shaped fixtures (content removed) adopt byte for byte; a hand block quoting a sentinel in a code span survives; unchanged inputs give `changed:false`; sealed fixture refused; fs spy (no lexicon cache), SQL spy (no claim `text`), sockets stubbed to throw; size under 3072 bytes; require-graph test: `room-hub.cjs` loads no `lib/mcp` module and no `zod` (D-M12). `tests/test-415-sentinel-block.cjs`. Scaffold rule: `tests/test-415-scaffold-hub-files.cjs` (empty hand block = scaffold, non-empty = content, CLAUDE.md generated = scaffold, non-root = unchanged; then `rebuildGraph` on the fixture: no Artifact node and no `eureka_fts` row for a scaffold AGENTS.md, ONTOLOGY.md or CLAUDE.md, and the motj-shaped AGENTS.md with a hand block is indexed) (R2-M2). Name rule: a fixture with a `person` node whose name appears in the governing question renders no question line.

Acceptance: tests PASS; a render on a scratch copy of one fleet room (never the sealed room) changes only the two new files.

Part 8: local reads only. Part 9: files only; room.db read-only. Part 11: no invocable surface.

## 4. S3: `ensureRoomHub` everywhere a room opens (old slices 3 and 4, Z-M4)

Files:
- `lib/core/room-seal.cjs` (built in S2, R2-m1; D-M10, ruling 12): `isRoomSealed(roomDir, slug)` = GUARDRAIL.md present OR registry entry `sealed === true` or `status === 'sealed'`; a read error counts as sealed (fail closed, the `eureka-graph-projection.cjs:27-48` rule). `isRoomArchived(roomDir, slug)` separately. `eureka-graph-projection.cjs` calls both (union kept); `cross-room-aggregator.cjs:243` delegates to `isRoomSealed(r.path, r.slug)`: its room records carry `slug` (`cross-room-aggregator.cjs:353` pushes `{slug, path, entry}`), and the call sites at `:699` and `:1060` pass `r.slug` (R2-m7). Rerun `lib/memory/cross-room-aggregator.test.cjs`. When no slug is known (a hub call from a bare path), the slug is the room directory basename (GUESS: it matches the registry key; the registry-sealed test pins it). An archived room that the owner reopens with confirmation gets its hub; a sealed room never does, even when bound to it.
- `room-hub.cjs` `ensureRoomHub(roomDir, {trigger})`: sealed -> `{status:'sealed'}` and no write; else `writeHubFiles` plus `writeRoomClaudeMd`; never throws.
- `writeRoomClaudeMd(roomDir)`: create when absent with the line `@AGENTS.md` plus one generator comment. When present without an `@AGENTS.md` line: insert that one line at the top and keep every other byte (ruling 11; it applies to mindrianOS and any other hand CLAUDE.md). Never other edits.
- Call sites, all fail-soft, result reported, never changing `ok`:
  - Birth: `room-birth.cjs` after `db.close()` (`:1694`); for a top-level room at the plain result; for a born-wired child only after `allWired` is true (`:1738`), so a rollback never meets hub files (D-m2). Result key `hub`. No parent re-render (Z-M4 cut; the parent refreshes on its next open, the doctor reports it stale meanwhile).
  - `room_bind`: inside `honestBindResult` after `check.dir` resolves, only when `effective` is true (`tool-router.cjs:2449-2504`; D-m1, R-M10). Adds key `hub` to the payload. The tool description does not change.
  - `openRoom` (`room-open.cjs:223`) on `ok:true` and `sessionBound`: it binds the session itself and does not pass through `room_bind` (R2.2 addendum), so both are kept.
  - CLI cwd: `scripts/graph-catchup.cjs --trigger session_start` calls `ensureRoomHub` for its room before indexing. The runner is detached (`scripts/session-start:135`), so a new CLAUDE.md is read from the next session (R-m11).
- Doctor (R2-M3): `lib/core/doctor/room-hub-module.cjs` (sync, `check(ctx)` with `ctx.roomPath`, the `room-map-module.cjs:116-127` contract), registered in `data/doctor-modules.json` as an accumulative-engine module: `id: "room-hub"`, `cadence: "always"`, `flag: null`, `fix_supported: true`, `introduced_version` from `node lib/core/repo-version.cjs` at commit time (2.0.0-beta.112 today), `runner`, `description` (the `room-map` row at `data/doctor-modules.json:250-257` is the model; the engine splits by cadence at `scripts/doctor.cjs:3003-3013`). Findings: files missing, stale fingerprint, hand edit inside the generated block, generated block over 3072 bytes, CLAUDE.md without `@AGENTS.md`. Cut as duplicates: undeclared edge type (already `graph-integrity-counts.cjs:279`) and person-kind term (refused at write time in S6) (Z-m3). `fix()` calls `ensureRoomHub`; never touches a hand block. Run: a bare `node scripts/doctor.cjs` on a scratch room runs it on every invocation. `--acceptance --only=` selects acceptance points, not registry modules, and an unknown id selects nothing (`scripts/doctor.cjs:208-211`), so it is not the run command. No acceptance point is added in this phase.

Tests: `tests/test-415-ensure-room-hub.cjs`: birth top-level writes three files; born-wired child writes after allWired; forced FINALIZE fault leaves no child files; hub runs after STEP 4 (order spy; `_faultInject` has no registry point, R-m8, so the test asserts order instead of injecting); `room_bind` effective writes, a second bind is `unchanged`, not effective writes nothing; `openRoom` writes; sealed by GUARDRAIL and sealed by registry both refused; archived and reopened writes; mindrianOS-shaped CLAUDE.md gains exactly one line at the top; a throw in the hub step leaves bind `ok` unchanged. Harness (R2-m10): the `tests/test-36925-rid-binding.cjs` pattern: `tests/helpers/isolated-home-36925.cjs` for an isolated rooms home, `makeFakeServer()` (`:43`), and `server.tools.room_bind({room}, {sessionId})` in process (`:177`). `tests/test-415-doctor-hub.cjs`.
Measure (D-m10): context bytes of the motj-shaped fixture (hand 6,705 bytes plus generated block) recorded in the plan.

Acceptance: tests PASS; `bash tests/run-all-195.sh` PASS; a bare `node scripts/doctor.cjs` on a scratch room lists `room-hub` green, and `node scripts/doctor.cjs --acceptance` has no new blocker; `tests/test-367-governed-census.cjs` PASS (no new tool).

Part 8: local. Part 9: no graph write. Part 11: a doctor module; no description change.

## 5. S4: hub leg and prompts (old slices 7 and 8, Z-M1)

Files:
- `lib/mcp/tools/context.cjs`, after `briefFields` (`:161-171`): `hubFields`. Body: AGENTS.md generated block, ONTOLOGY.md section 1 headings, the term list (term and aliases, no `means`), and `proposed_term_ids` (local node ids, used by S6). Pure read: no `ensureRoomHub` here. New optional input `hub: 'auto' | 'full'` (default `auto`, D-M11): `auto` returns `{fingerprint, unchanged:true}` when the per-session map holds the same value; `full` always returns the body. The map lives in one new module `lib/mcp/hub-leg-state.cjs` (R2-m4): `getHubFingerprint(sessionId, roomDir)`, `setHubFingerprint(sessionId, roomDir, fp)`, `clearHubFingerprints(sessionId)` (called by `room_bind` after a successful bind), and `_resetHubLegStateForTest()`. Omitted entries use the collector shape `{leg, reason, count, detail}` (`room-context.cjs:93-104`; R2-m3): missing files `{leg:'hub', reason:'leg_failed', count:null, detail:'missing'}`; over 4096 bytes the term list is cut, `{leg:'hub', reason:'char_cap', count:<terms cut>, detail:'terms'}`; estimate mode nulls the body, `{leg:'hub', reason:'estimate_only', count:null, detail:'body'}`. `room-context.cjs` unchanged.
- Description and `hitl_why`: five legs, naming the hub. Regenerate: `node scripts/build-connector-registry.cjs` (writes `data/mcp-tool-connectors.json`, `data/connector-registry.json`); `SPEED384_WRITE_GOLDEN=1 node tests/test-384-s7-mcp-start.cjs parity`; `tests/fixtures/267/wire-snapshot-zod3.json` and `zod4.json` (no writer exists, edit by hand from a live tools/list dump, R-M11); update the AFTER block in `tests/test-270-tool-schema-budget.cjs:581-591` with the measured delta; run tests 267, 411, 367 (R-M11).
- `skills/larry-extended/SKILL.md` is generated from `agents/larry-extended.md` (`scripts/build-larry-skill.cjs:14-16`; `--check` in `tests/run-all-408.sh:141` and `tests/run-all-411.sh:150`; `tests/test-larry-skill.cjs`). After the agent edit run `node scripts/build-larry-skill.cjs`, then `--check` (R2-M4).
- `agents/larry-extended.md:90`: a surface-neutral line outside the cli-only markers: "In a bound room, the hub leg of context_assemble is your map. Follow its 'when you need this' table. Read ONTOLOGY.md with room_artifact for a word or a kind you are unsure of. Say the kind and the status in plain words; say confirmed only when review_status is confirmed. Never put a hub line, a room term or ONTOLOGY.md text in a brain_* call." (D-m8). Keep the CLI-only USER.md and STATE.md sentence inside the markers.
- `agents/framework-runner.md:115`: "Read `{room_path}/AGENTS.md` first. When you call context_assemble, pass hub full." (D-M11: subagents share the stdio session id.)
- `skills/context-engine/SKILL.md:85-88`: AGENTS.md, then USER.md, then STATE.md.
- Canon Appendix B: AGENTS.md is the agent router that points to ROOM.md and the nests; ROOM.md stays the L0 identity file; ONTOLOGY.md is the room's meaning router (Z-m5). `templates/icm/CLAUDE.md`: one line. README refresh after the phase.

Tests: `tests/test-415-context-hub-leg.cjs`: first call full; repeat fingerprint only; `hub:'full'` always full; after `room_bind` full again; after a fingerprint change full; missing files give the omitted entry; estimate mode nulls it; reply never holds fixture claim text. Prompt suites: `tests/test-3696-persona-drift.cjs`, `tests/test-143.2-doctrine-presence.cjs`, `node scripts/check-first-touch-drift.cjs`, `bash tests/run-all-340.sh`, `bash tests/run-all-354.sh`, `bash tests/run-all-372.sh`, `node tests/test-larry-skill.cjs`, `bash tests/run-all-408.sh`, `bash tests/run-all-411.sh`. The hub-leg test calls `_resetHubLegStateForTest()` between cases (R2-m4).

Acceptance: tests PASS; `node scripts/build-connector-registry.cjs --check` and `node scripts/build-orchestration-projection.cjs --check` PASS; budget delta recorded; `node scripts/build-larry-skill.cjs --check` PASS and a grep finds the new hub line in `skills/larry-extended/SKILL.md` outside any cli-only marker (R2-M4; replaces the Step 6.8 dry run).

Part 8: local read; the prompt forbids hub text in brain calls. Part 12: plain kind and status, no grades. Part 11: description and schema change on one tool, every gate rerun.

## 6. S5: bias kind and assumption-to-change (Wave B)

Bias (ruling 7, first half):
- Node type `bias`, writer `lib/core/navigation/typed-bias.cjs` `writeBiasNode(db, params)` through `insertNode`, epistemic `interpretation` (GUESS G3), review_status proposed. Props: `name`, `text` (how it may distort, one sentence), `warning_sign` (optional), `source` enum (owner, framework_run, theo_method_bias_seen). Edges: bias -> claim or decision `CONCERNS` with `{relation:'may_distort'}` (existing type), optional SOURCED_FROM.
- New MCP tool `bias_propose` (the only new tool, Z-M2): writes one proposed bias and its CONCERNS edges; `hitl_shape: 'none'` with `hitl_why` "proposes only; confirmation is a gate card" (one shape per tool row, D-m5, R-M6). Born wired: connector row, GOVERNED list in `lib/mcp/graph-catchup-spawn.cjs`, budget delta, golden and wire snapshots, census.
- `TRUTH_CLAIM_TYPES` gains `bias` (`transitions.cjs:47`); the live-iterating tests `test-365-transitions.cjs:136-140` and `test-348-agent-supersede-refused.cjs:123` cover it; check `memory/governance-candidate.cjs` candidate set (R-m6). Canon Appendix D entry `51. **` names node types `bias` (truth claim) and `concept` (not a truth claim) (R-m7). Floor test `tests/test-415-bias-truth-claim-floor.cjs`.
- Confirm: a general `gate_render` card with `subject_node_id` = the bias. gate.cjs add-only: in `_promoteCardSubject`, a new branch before the type check at `:266` for `row.type === 'bias' && review_status proposed` that calls `navigation.confirmNode` with the human byUser; no floor check (the floor is claim-only, `:296`). The pinned `subject_node_id` description (`gate.cjs:1872`, "whose subject is a proposed claim node") is not changed, because N12 pins the gate_render schema descriptions to GATE_BASE; the drift is recorded here and in the gate_answer reply (`subject_confirmed` with the bias id) (R2-m9).
- Lexicon (D-M9, Z-m4): one add-only branch in `part8-room-lexicon.cjs` near `:458`: a `bias` row pushes `name` as `room_term` and `text` as `claim`.
- AGENTS.md: when the room holds a bias node, the S2 neutral bias row gains the read pointer `graph_query` on the bias node (R2-m5).

Assumption to change (ruling 7, second half), as edges (Z-M2; replaces the `change_state` prop, so D-M6 and D-M8 no longer apply):
- Mark: an inbound edge to an assumption (node type `assumption`, or a claim with `knowledge_type: assumption`): INVALIDATES with `{relation:'revise'}` or CONTRADICTS with `{relation:'challenge'}`, written through the existing `graph_write` tool (writeEdge). Producer: Larry after `/mos:challenge-assumptions` or on the owner's words. `graph-derivation.cjs:79` already reads an INVALIDATES target as an assumption.
- Its own state, derived (new add-only reader `findAssumptionsToChange(db)` in `insights.cjs`): `to_change` = at least one inbound challenge edge without `resolved`; `kept` = every challenge edge has `resolved:'kept'`; `replaced` = review_status `superseded` or `rejected` with an inbound SUPERSEDES; `replacement_pending` = an inbound SUPERSEDES on a needs_evidence node. (`replacement_held` is a reply outcome only; it writes nothing, so the state stays `to_change`.) Returns ids only, plus the ids that rest on it (inbound DEPENDS_ON and ASSUMES sources from S1).
- Outcome only through a human gate answer (D-M6 intent kept): card kind `assumption_change`, drawn with `gate_render`, subject = the assumption, options `keep` and `replace` (the replacement claim id in `evidence_node_ids`), `approving: ['keep','replace']`. A reject or defer verdict writes nothing in this branch (R2-M7).
- Inline elicitation is forced off for kinds `assumption_change` and `term_batch` in `gate_render` (add-only line beside the precedent at `gate.cjs:1963-1970`), because an inline answer consumes the gate in the render call (`gate.cjs:2059-2062`) and never reaches `_applyRatification` (R2-M5). Test with an elicitation-capable client stub: the card goes to the next rung and the gate stays open for `gate_answer`.
- The branch is one add-only block in `_applyRatification` (`gate.cjs:798`), placed after the cause-effect block (`:986-1001`), with response key `applied.assumptionChangeRatification`. It runs OUTSIDE `_softStep` and throws on any failure, the commit-branch precedent (`gate.cjs:898-903`), so a fault rolls the whole answer back (`persistence_failed`, gate still answerable) (R2-M6, R2-M7).
  - keep: for each open challenge edge, read its current properties, merge `resolved:'kept'` into them (never replace; writeEdge upsert replaces the whole properties value, `edges.cjs:1104-1107`), and write through `writeEdge`. If writeEdge returns `written:false` (a confirmed edge, suppressed by `:1106`, reason `suppressed_by_confirmed` at `:1122-1127`), the branch throws `challenge_edge_confirmed` (R2-M6).
  - replace, order per canon entry 46 (`docs/MINDRIAN-CANON.md:900`; R2-M7): (1) promote the replacement claim first, through the same floor-checked path as a claim subject. (2) If the replacement did not reach `confirmed` (it landed `needs_evidence`), write nothing else and set `assumptionChangeRatification.outcome = 'replacement_held'`. (3) Only when the replacement is confirmed, branch on the old node's status:
    - old confirmed: write CONTRADICTS replacement -> old if absent, then `supersedeOnGateAnswer` (its first caller); merge `resolved:'replaced'` into each open challenge edge.
    - old proposed: `supersedeOnGateAnswer` refuses it (`supersession-gate.cjs:250-252`, alternative `proposed->rejected`), so move the old node to `rejected` through the transitions door (`proposed->rejected` is legal, `transitions.cjs:72`) with the human byUser, write SUPERSEDES replacement -> old, merge `resolved:'replaced'`.
    - old needs_evidence: no legal exit from this door (`transitions.cjs:55-78` lists only `needs_evidence->validated` and `->confirmed`). Write SUPERSEDES replacement -> old, leave the old node open, set outcome `replacement_pending`. No new transition is minted.

Tests: `tests/test-415-bias-kind.cjs` (write, CONCERNS links, agent confirm refused, human confirm through the card, lexicon records name and text, Part 8 network spy). `tests/test-415-assumption-change.cjs` (mark by edge; derived states; keep merges `resolved` and keeps the other properties; keep on a confirmed challenge edge rolls the answer back with `challenge_edge_confirmed`; replace with confirmed old; replace with proposed old; replace with needs_evidence old gives `replacement_pending`; replacement below floor gives `replacement_held` and writes nothing else; reject and defer write nothing; elicitation stub leaves the gate open; an agent cannot reach `resolved` except through the card answer path: `bias_propose` and `claim_write` have no such field, and a `graph_write` with `resolved` in properties is the residual risk, see section 10).
G8 and N12 run before and after.

Acceptance: tests PASS; born-wired gates PASS; `node scripts/check-render-coverage.cjs` PASS for kind `assumption_change` (`scripts/build-render-coverage.cjs` regen, R-M11).

Part 8: bias text is room content, recorded by the lexicon, never sent. Part 9: one new writer under `navigation/`; human-only confirm; entry 51. Part 11: one new tool, one new card kind, all gates.

## 7. S6: concept records and the batch term card (Wave B)

- Node type `concept`, writer `lib/core/navigation/typed-concept.cjs` `writeConceptNode` through `insertNode`, epistemic `observation` (G3), proposed. Props: `name` (= the term, so the lexicon records it, D-M9, R-M8), `aliases[]`, `means` (owner words or empty), `kind` closed (thing, actor-role, method, measure, place, event, other), `from` closed (framework_run, owner). Edges: MAPS_TO_SECTION to the home Section; PART_OF to a broader concept with `{relation:'broader_term'}` and `corpus-adapter.cjs:127-136` filters that relation out of its domain read (D-m7); SOURCED_FROM to first use; SUPERSEDES from a replacing concept.
- Growth (D-m6): one named producer, add-only, in `navigation/typed-entity.cjs` `writeEntityNode` (`:120`): after an entity of a non-person type is written, it calls `writeConceptNode` with `from:'framework_run'` and id `concept:<slug>` (idempotent). Person nodes never; a source under `team/` never; a name matching the lexicon `person` kind is refused. `term_propose` is cut (Z-M2). Owner-named terms (the "call it X" event of v3 4.5) are deferred to a follow-up; ruling 8 is met by proposed concept records and the batch card.
- Lexicon: add-only branch near `part8-room-lexicon.cjs:458` pushing each alias of a concept as `room_term` (name is already read).
- Batch card (ruling 8; Z-M2 reconciled with D-M4 and R-M5): `gate_render` with `kind: 'term_batch'`, `select_mode: 'multi'`. gate.cjs add-only branch beside the commit-door refusal (`:1882-1888`):
  1. a second `term_batch` in the same session is refused `term_card_already_drawn`, through a sibling Set in `lib/mcp/gate-render.cjs` beside `_firedBindingSessions` (`:367-375`) with its own test reset. The session is added to the Set only after a successful mint, that is after `_mintLiveGate` returns true (`gate.cjs:2032-2034`), so a refused or failed render does not use up the session's card (R2-m8);
  2. the server reads the room's proposed concepts, oldest first, at most 3, plus an option `none`; the caller's option ids must equal that list in order, else `term_batch_mismatch` with the expected ids (the mirror idiom, `_prepareMirror` `:1316`); the server writes the labels from the concept records, never the caller's (so an agent can ask for the card but cannot author it, D-M4, R-M5);
  3. cap: 3 terms plus `none` = 4 options, the F.8 toggle bound `MAX_TOGGLE_N = 4` (`shape-f8-renderer.cjs:40`); the rest wait for the next session's card (D-M5).
  Options: one per proposed concept, `id` = the concept node id, plus `{id:'none', label:'None of these'}`. `approving` = the concept ids only. `gate_answer` add-only branch in `_applyRatification` for kind `term_batch` (same non-soft placement as S5): on approve, for each chosen id that is in the recorded options and is a proposed `concept`, `navigation.confirmNode` with the human byUser; unchosen stay proposed. `none` is answered with verdict `reject` (an approve naming only `none` is refused `chosen_not_approving` by the existing approving check) and writes nothing; defer writes nothing (R2-m8). Response key `applied.termBatchRatification`.
- No `_drawDoorCard` change (Z-M3: it hard-codes single at `:1561`).
- ONTOLOGY.md section 2 shows confirmed and proposed apart; the hub fingerprint changes after the answer, so the hub leg sends the full body again.

Tests: `tests/test-415-concept-terms.cjs` (entity hook writes a concept; person, team and person-name refused; alias; broader_term filtered by corpus-adapter; supersede shows "use instead"). `tests/test-415-term-batch-card.cjs` (second draw same session refused; a refused first draw does not mark the session; `none` with reject writes nothing; approve with only `none` refused `chosen_not_approving`; elicitation stub leaves the gate open; mismatch refused with expected ids; caller labels replaced; 5 proposed concepts give 3 plus none; approve 2 confirms exactly 2 with human byUser; an id not in the recorded options is ignored; a non-concept id is ignored; new session may draw). Render coverage for `term_batch`. Rerun S2 and S4 tests with concept fixtures. G8 and N12 before and after; re-pin `GATE_BASE` here (section 1).

Acceptance: tests PASS; `node scripts/check-render-coverage.cjs` PASS; `tests/test-365-never-do-gate.cjs` PASS after the re-pin; `tests/test-400-domain-gate.cjs` G8 PASS.

Part 8: terms are room content, recorded by the lexicon, never sent; `proposed_term_ids` are local ids. Part 9: confirm only through a human gate answer. Part 11: one new card kind on the existing gate tools; no new tool.

## 8. Verification roll-up

`bash tests/run-all-415.sh`; `node scripts/build-connector-registry.cjs --check`; `node scripts/build-orchestration-projection.cjs --check`; `node scripts/check-render-coverage.cjs`; `node scripts/check-shape-declaration.cjs`; `node scripts/doctor.cjs --acceptance`; `node tests/test-270-tool-schema-budget.cjs`; `node tests/test-365-never-do-gate.cjs`; `node tests/test-400-domain-gate.cjs`; manual host check recorded: `/memory` in Claude Code lists the room AGENTS.md; one Codex session lists AGENTS.md as an instruction source.

## 9. Review resolution

Outcomes: FIXED (where), CONTESTED (evidence), OWNER (ruling number), CUT (by which finding).

| Id | Outcome | Where |
|---|---|---|
| D-B1 | FIXED: ingestion fence for the five types | S1, ingestion.cjs |
| D-M1 | FIXED: premise corrected; positive and negative floor tests | S1; ruling 10; RESEARCH finding 4 |
| D-M2 | FIXED: new sentinel-block.cjs, top position, raw bytes, quoted-sentinel test | S2 |
| D-M3 | FIXED: all gate.cjs edits add-only; descriptions and schemas unchanged | section 1, S5, S6 |
| D-M4 | FIXED: caller may request but not author term_batch (server options and labels, mismatch refusal) | S6 |
| D-M5 | FIXED: cap 3 terms plus none = MAX_TOGGLE_N 4; rest wait | S6 |
| D-M6 | FIXED by redesign: no agent-written state; outcomes only in the card answer branch | S5 |
| D-M7 | FIXED: confirmed and proposed old-node branches | S5 |
| D-M8 | CUT by Z-M2: no `change_state` prop, so no carry-forward key | S5 |
| D-M9 | FIXED: concept stores `name`; add-only lexicon branches for alias and bias text | S5, S6 |
| D-M10 | FIXED: room-seal.cjs union, archived separate | S3 |
| D-M11 | FIXED: input `hub` auto or full; map cleared on room_bind; subagents pass full | S4 |
| D-M12 | FIXED: jtbd-state and frame-provenance readers; id and label only; "expired" dropped; require-graph test | S2 |
| R-B1 | FIXED: card kind assumption_change, gate_answer branch, both old-node paths, one test each | S5 |
| R-M1 | FIXED: EVIDENCES added to findUnsupportedClaims and SUPPORT_EDGE_TYPES; tests pin | S1 |
| R-M2 | FIXED: url and retrieved_at seeded; negative case | S1 |
| R-M3 | FIXED: canon entries 50 (S1) and 51 (S5), draft status, floor test | S1, S5 |
| R-M4 | FIXED: N12 re-pin after the last gate.cjs commit; G8 kept; run before and after (N12 byte check already fails on main) | section 1, S6 |
| R-M5 | FIXED: via gate_render, not a door card; refusal of caller-authored content; answer branch; once-per-session Set | S6 |
| R-M6 | FIXED: one tool `bias_propose`, one shape `none` | S5 |
| R-M7 | FIXED: sentinel-block.cjs; ONTOLOGY sentinels named | S2 |
| R-M8 | FIXED: same as D-M9 | S6 |
| R-M9 | FIXED: root-only scaffold rule for CLAUDE.md, AGENTS.md, ONTOLOGY.md | S2 |
| R-M10 | FIXED: only when effective; data/doctor-modules.json; run command superseded by R2-M3 (bare `node scripts/doctor.cjs` on a scratch room) | S3 |
| R-M11 | FIXED: regen list named | S4, S5 |
| R-M12 | FIXED: dependency table; isRoomSealed replaced by room-seal.cjs; S5 then S6 serial; reruns named | section 0 |
| Z-M1 | FIXED: wave order adopted | section 0 |
| Z-M2 | FIXED: assumption-to-change as edges; term card via gate_render multi plus Set; only bias_propose new; term_propose cut | S5, S6 |
| Z-M3 | FIXED: no _drawDoorCard change | S6 |
| Z-M4 | FIXED: slices merged; parent re-render cut. openRoom kept: it binds the session itself and does not pass through room_bind (`room-open.cjs`, `sessionBound`) | S3 |
| D-m1, D-m2, D-m3, D-m4, D-m5, D-m6, D-m7, D-m8, D-m9, D-m10 | FIXED | S3, S3, S2, S2, S5, S6, S6/S1, S4, S1/S5, S3 |
| R-m1, R-m2, R-m3, R-m4, R-m5, R-m6, R-m7, R-m9, R-m10, R-m11, R-m12 | FIXED | S1, S1, S1, RESEARCH, section 1, S5, S5, S2, S4, S3, S3 |
| R-m8 | FIXED differently: order assertion instead of a new fault seam | S3 |
| R-m13 | No action (reviewer PROVEN fine) | none |
| Z-m1, Z-m2, Z-m3, Z-m4, Z-m5, Z-m6 | FIXED | S2, S2, S3, S5/S6, S4, S2 |
| R2-M1 | FIXED (CTO call, option a): BELONGS_TO endpoint rule Artifact -> Section; regenerable and wiped on rebuild (`lazygraph-ops.cjs:94, :140-142`); room-to-room refused; writeEdge then rebuildGraph test | S1 |
| R2-M2 | FIXED: add-only isScaffoldFile skip in the rebuildGraph root pass (`lazygraph-ops.cjs:940-952`), lazy require; rebuild test; writer-inventory rerun | S2 |
| R2-M3 | FIXED: registry module row (cadence always, flag null, fix_supported true, introduced_version from repo-version); run = bare doctor; `--only=` dropped (`doctor.cjs:208-211`) | S3 |
| R2-M4 | FIXED: regenerate `skills/larry-extended/SKILL.md` with `build-larry-skill.cjs`, `--check`, grep replaces the Step 6.8 dry run | S4 |
| R2-M5 | FIXED: elicitation forced off for assumption_change and term_batch (precedent `gate.cjs:1963-1970`); elicitation-stub tests | S5, S6 |
| R2-M6 | FIXED: merge `resolved` into existing properties; `written:false` throws inside the non-soft step (rollback) | S5 |
| R2-M7 | FIXED: replacement promoted first; old-node branch only when it is confirmed; `replacement_held` writes nothing; approving keep and replace; reject and defer write nothing; non-soft block in `_applyRatification`, key `assumptionChangeRatification` | S5 |
| R2-m1 | FIXED: room-seal.cjs and the CLAUDE.md body template move to S2 | S2 |
| R2-m2 | FIXED: add-only `scrub` export; person-node name rule; isPerson and loadRoomLexicon not used (reasons cited) | S2 |
| R2-m3 | FIXED: omitted entries in the `{leg, reason, count, detail}` shape | S4 |
| R2-m4 | FIXED: `lib/mcp/hub-leg-state.cjs` with clear and test reset | S4 |
| R2-m5 | FIXED: neutral bias row in S2; pointer added in S5 | S2, S5 |
| R2-m6 | FIXED: REVERSE_SALIENT has two live shapes (artifact pair from rs-engine, section pair from hsi-to-graph); gloss fixed; RESEARCH 1.2 corrected | S1 |
| R2-m7 | FIXED: aggregator passes `r.slug` (`cross-room-aggregator.cjs:353, :699, :1060`); aggregator test rerun | S3 |
| R2-m8 | FIXED: `none` answered with reject; Set marked after a successful mint (`gate.cjs:2032`); option and approving ids defined | S6 |
| R2-m9 | RECORDED: the N12-pinned subject_node_id description stays; drift noted in S5 and the reply | S5 |
| R2-m10 | FIXED: harness `tests/test-36925-rid-binding.cjs` pattern | S3 |
| R2-m11 | FIXED: kinds present cite v3 4.4 | S2 |

## 10. Risks

- A `graph_write` call may set `resolved` on a challenge edge directly, bypassing the card. Mitigation: `findAssumptionsToChange` reads `resolved` only when a decision node from an `assumption_change` gate answer SOURCED_FROM the assumption exists; GUESS, verify the decision node edges in the plan.
- Owner-named terms are deferred; until then concepts come only from framework runs.
- A CLI session may load the hub twice (CLAUDE.md import and hub leg), measured in S3.
- Two frozen-set moves (edges, `bias`) need entries 50 and 51 in the same commits.
- `scripts/graph-catchup.cjs` has no seal check outside the hub step.

## 11. Open items

None for the owner. Rulings 10, 11 and 12 closed the three items of revision 1.

Plannability after revision 3 (elephant view, not yet reviewed): S1, S2, S3 and S4 (all of Wave A) have named files, tests and acceptance checks with no open design choice. Remaining GUESSes in Wave A: the slug fallback for a bare path in S3 (pinned by a test) and G2 (per-session map), both test-covered. Wave B (S5, S6) is designed but carries the gate.cjs re-pin and the decision-node mitigation in section 10.
