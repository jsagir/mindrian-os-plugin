---
phase: 415
kind: design
role: EGM elephant
date: 2026-12-16
read_at: eef41e9f6 (main)
inputs: [415-CONTEXT.md, 415-RESEARCH.md, ~/MindrianOS/research/2026-12-16-room-agents-md/ REPORT.md, DESIGN-v2-hyper-relevant.md, DESIGN-v3-hub-and-ontology.md]
canon_parts: [8, 9, 11, 12]
---
# Phase 415 Design: room AGENTS.md hub and ONTOLOGY.md

Facts cite 415-RESEARCH.md (R-section) or file:line. GUESS marks an untested choice. The owner rulings in 415-CONTEXT.md are locked; each slice names the ruling it serves.

## 0. Shape of the phase

Eight slices. Slice 1 lands first and alone (ruling 9). Slices 2 to 4 make the files exist. Slices 5 and 6 add the new kinds. Slice 7 feeds Larry. Slice 8 updates the prompts and docs.

| Slice | What | Rulings | Depends on |
|---|---|---|---|
| 1 | Five edge types declared, with tests (TDD) | 9 | none |
| 2 | Deterministic renderer: AGENTS.md and ONTOLOGY.md, sentinel hand blocks, generated block under 3 KiB | 1, 2, 3, 5, 6 | 1 (ONTOLOGY section 3 marks declared types) |
| 3 | Per-room CLAUDE.md with `@AGENTS.md`; write at birth | 1 | 2 |
| 4 | Backfill on room open; sealed guard; doctor module | 4, 5 | 2, 3 |
| 5 | Bias kind and assumption-to-change state | 6, 7 | 1 |
| 6 | Term concept records and one batch card per session | 8 | 2 |
| 7 | `context_assemble` hub leg | design constraint | 2 |
| 8 | larry-extended, framework-runner, context-engine; canon and docs | design constraint | 7 |

## 1. Slice 1: declare EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO, REVERSE_SALIENT

Goal: writes and readers agree (ruling 9). No reader query changes (R0 finding 1).

Files:
- `lib/core/navigation/edges.cjs`: one additive block before `]));` at `:901`, the house comment idiom: owner ruling 2026-12-16 (Phase 415) as the gate, the direction contract per type (R1.2), Part 8 enum/scalar props only. Update the D-168 and D-169-11 comments at `:420-424` and `:467-480` to say the owner ruling of 2026-12-16 declared BELONGS_TO for artifact-to-section membership only, and that room lineage stays NESTED_WITHIN.
- `edges.cjs` `writeEdge`: add one endpoint rule, after the type gate at `:1059`: `BELONGS_TO` with a source or target that starts with `room:` returns `{ok:false, reason:'invalid_edge_endpoint', detail:'BELONGS_TO'}`. This keeps the D-169-11 intent (no room-to-room BELONGS_TO) without a second lineage type. It is the only endpoint rule; do not grow a general endpoint table here.
- `lib/core/navigation/graph-export.cjs:82-97`: add plain glosses for EVIDENCES, DEPENDS_ON, ASSUMES (slice 2 reuses them).
- `lib/core/navigation/verification.cjs:334-337`: replace "inert until admitted" with the live fact; keep the set unchanged (D-03 ruling).
- `lib/core/futures/orchestrator.cjs:148, 470, 1090`: correct the "NOT in ALLOWED_EDGE_TYPES" comments. The rs-engine and hsi raw writers stay as they are (they own delete-and-rewrite by `source` prop; moving them is out of scope).
- `docs/MINDRIAN-CANON.md:217` Part 4 prose and a new Appendix D entry (next free number, GUESS 50), owner ruling 2026-12-16 as the gate.

Tests (write first, see red, then add the block):
- New `tests/test-415-edge-vocab-floor.cjs`: each of the five is a member; the full prior floor stays; the Set stays frozen; a `writeEdge` round-trip for each type on a migrated fixture (`ok:true, written:true`); a room->room BELONGS_TO returns `invalid_edge_endpoint`; a made-up type still returns `invalid_edge_type`; never asserts `.size`.
- Reader fixtures through the chokepoint (new cases in the same file): an EVIDENCES edge written by `writeEdge` removes a claim from `findUnratifiedUnsupportedClaims`; a goal -> DEPENDS_ON -> claim -> ASSUMES -> `assumption` chain written by `writeEdge` is returned by `findBlockingAssumptions`; `readClaimSourceLedger` lists the EVIDENCES and ASSUMES sources; `claimStanding` floor reads an ASSUMES edge as provenance (pins the D-03 behaviour so a later change is visible).
- Rewrite `tests/test-343-room-graph-integrity.cjs:266-268, 471`: seed `WHITESPACE_DETECTED` (a real undeclared fleet type) instead of BELONGS_TO; assert BELONGS_TO is now a member.
- Rewrite `tests/test-graph-derivation-verdict.cjs:531-535`: assert NESTED_WITHIN is the lineage edge and a room->room BELONGS_TO is refused with `invalid_edge_endpoint`.
- New `tests/run-all-415.sh` aggregator.

Acceptance check: `node tests/test-415-edge-vocab-floor.cjs` PASS; `node tests/test-343-room-graph-integrity.cjs` PASS; `node tests/test-graph-derivation-verdict.cjs` PASS; the R1.4 reader suites all PASS; `tests/test-131-substrate.cjs` still 12/14 (pre-existing, unchanged); `node scripts/doctor.cjs --acceptance` no new blocker.

Part 8: props stay enum/scalar; no Brain path changes. New exposure: Brain ingestion may now land the five types (R0 finding 5). They land `proposed`, `created_by: 'brain'` (`ingestion.cjs:76-80`). Accept; record in RISKS. Part 9: the writes stay on the chokepoint; the endpoint rule tightens it. Part 11: no new surface.

## 2. Slice 2: the deterministic renderer

Goal: two files per room, generated from the room's own records, owner first (rulings 1, 2, 6), hand text untouched (ruling 3, 5).

Files:
- New `lib/core/room-hub.cjs` (CJS, sync, so the doctor module can call it, `room-map.cjs:21-28`):
  - `readHubInputs(roomDir)`: the only reader. Opens room.db through `navigation.openRoomDbReadOnlyForCaller` (R7). Reads: identity and parent (`room-map.cjs:225`), governing question (question store), goal job (`goalJobFor`, `sensors.cjs:114`; expired or unpinned renders "not set", v2 section 6), nest jobs (`readRoomSectionJobs`, `getSectionJob`, `jobOffer`), which nests have BRIEF.md and CONTEXT.md, USER.md role (only when set), kinds present (yes or none yet per kind, by `SELECT 1 ... LIMIT 1`, never a count), distinct edge types in the edges table with declared or undeclared, concept nodes (slice 6; empty before it lands). Never reads: claim `text`, artifact bodies, `part8-lexicon-cache.json`, the network.
  - `renderAgentsMd(inputs)` and `renderOntologyMd(inputs)`: pure. Same inputs give the same bytes and fingerprint. Section order and rows from design v3 sections 3.2, 3.3 and 4.3; "what biases apply" row points at the room bias kind (slice 5) and at Theo `method_biases` with the method name only.
  - `writeHubFiles(roomDir, opts)`: splice the generated block between `<!-- mos:hub:generated:start -->` and `<!-- mos:hub:generated:end -->`; the hand block between `<!-- mos:hub:hand:start -->` and `<!-- mos:hub:hand:end -->` is never rewritten. Reuse `upsertBlock` and `bodyOutsideSentinels` from `feyminto/feynman-blocks.cjs:66-103` (export them if needed; no copy). Atomic write. Skip when the fingerprint in the meta comment is unchanged. Refuse with `reason:'sealed'` when `isRoomSealed` is true (slice 4 shares the helper).
  - Adoption of an existing file with no sentinels (ruling 5, motj-ecosystem): the whole existing body goes byte for byte inside a new hand block; the generated block goes above it. A file with a hand block keeps it. A hand edit inside the generated block is not kept on the next render; the doctor reports it before it is overwritten (slice 4) and the writer copies the old generated block to `.mindrian/hub-history/<timestamp>-AGENTS.md` before overwrite (GUESS: enough to undo).
- New templates: `templates/room-skeleton/AGENTS.md.tmpl`, `templates/room-skeleton/ONTOLOGY.md.tmpl` (fixed rule text, headers, purpose statements from v3 sections 3.1 and 4.2 word for word).
- `lib/core/scaffold-predicate.cjs:93`: add `AGENTS.md` and `ONTOLOGY.md` to `GENERATED_PROJECTION_BASENAMES` so they are not indexed as artifacts (R0 finding 6). Owner hand text inside AGENTS.md then leaves the artifact index too; record in RISKS.
- `lib/core/part8-room-lexicon.cjs:43-52`: add `concept: 'room_term'` and `bias: 'claim'` to `NAME_TYPES` so the guard records them (it records, it does not block; R9).

Size rules: the generated block of AGENTS.md is at most 3 KiB; the hand block has no cap (ruling 5, R0 finding 8); the doctor reports a whole file over 8 KiB as information, never trims. ONTOLOGY.md generated part at most 12 KiB; above it the term table moves to `references/ONTOLOGY-terms.md`, linked (v3 section 8).

Content rules (tested): no counts, no claim text, no personal names, no em dash or en dash, no frontmatter, purpose statement line exact, relations section lists types only.

Tests: new `tests/test-415-room-hub-render.cjs`:
- purity: two renders of one fixture give identical bytes and fingerprint, both files.
- fixture rooms: 11 sections with jobs; two nests on one job (one row, two targets); a nest with no BRIEF.md routes to FEYNMAN.md; goal job with no declaring nest renders the v3 line; expired goal job renders "not set"; stub USER.md renders no role.
- kinds presence: with and without assumption, decision, bias, concept nodes; regex proves no digit run follows a kind name.
- relations: an undeclared type in the edges table renders "undeclared".
- splice: hand block bytes identical after 3 renders; motj-shaped and mindrianOS-shaped fixtures (content removed) adopt byte for byte; unchanged inputs give `changed:false` and no write.
- sealed: a fixture with GUARDRAIL.md gets no write.
- Part 8: an fs spy proves `part8-lexicon-cache.json` is never opened; a SQL spy proves no `text` property of a claim is selected; sockets stubbed to throw, render still passes.
- size: generated AGENTS.md block under 3072 bytes on the 11-section fixture.

Acceptance check: `node tests/test-415-room-hub-render.cjs` PASS; render of a scratch copy of one fleet room (not the sealed room) gives a diff limited to the two new files.

Part 8: local reads only, no network. The files never go to Theo (slice 7 and 8 keep it so). Part 9: the renderer writes files only; it reads room.db read-only. Part 11: no invocable surface.

## 3. Slice 3: per-room CLAUDE.md and birth wiring

Goal: Claude Code loads the hub through `@AGENTS.md` (design constraint); a new room is born with the files (ruling 1).

Files:
- `room-hub.cjs` `writeRoomClaudeMd(roomDir)`: create only when absent, body: one line `@AGENTS.md` plus one comment line naming the generator. Never edit an existing CLAUDE.md except as DESIGN section 9 item 2 decides for mindrianOS.
- `lib/core/navigation/room-birth.cjs`: after STEP 7 (`:1689`) and before the db close and FINALIZE, call `writeHubFiles` and `writeRoomClaudeMd`; report `result.hub = {agents, ontology, claude_md, reason?}` on both the plain and born-wired results. A hub failure never fails the birth (the STEP 7 precedent). The born-wired rollback already removes the directory (`:578-595`). For a born-wired child, also re-render the PARENT hub after `_rebuildRoomMaps` (`:799-821`) so the parent's sub-room line is current; report only.
- `lib/core/room-skeleton-scaffold.cjs`: no change. The three non-birth callers (R2.1) get the files on next open (slice 4).
- `templates/icm/CLAUDE.md` (fleet template): one line saying each room has its own AGENTS.md.

Tests: extend `tests/test-195-born-wired-birth.cjs` or add `tests/test-415-birth-hub.cjs`: top-level birth writes AGENTS.md, ONTOLOGY.md, CLAUDE.md; a born-wired child writes them and the parent hub changes; a forced FINALIZE fault removes the child files with the directory; a registry failure on a pre-existing directory leaves no hub files (the hub runs after STEP 4).

Acceptance check: the new test PASS; `bash tests/run-all-195.sh` (or the born-wired suite in use) PASS; `node scripts/real-room-run.cjs` not required for this slice.

Part 8: none. Part 9: birth ACID block unchanged; hub is post-commit. Part 11: no new surface. Tri-polar: CLI and Desktop Code tab read CLAUDE.md; Desktop chat gets the hub through slice 7.

## 4. Slice 4: backfill on room open, sealed guard, doctor

Goal: an existing room gets the files the next time it opens (ruling 4); hand text wrapped, never deleted (ruling 5); a sealed room is never written (open risk 3).

Files:
- `room-hub.cjs` `ensureRoomHub(roomDir, {trigger})`: `writeHubFiles` + `writeRoomClaudeMd`; fail-soft; never throws; returns a small result.
- Seal: export one `isRoomSealed(roomDir)` from `lib/core/cross-room-aggregator.cjs:243` (already a named export at `:1212`) and use it in `room-hub.cjs`. Do not add a third copy (R2.3).
- Call sites:
  - `lib/mcp/tool-router.cjs` `room_bind`, beside `persistBindHealth` at `:2510` and `:2523`, in process, fail-soft, after a successful bind. Add `hub: {written|unchanged|sealed|failed}` to the bind payload (additive key).
  - `lib/core/room-open.cjs` `openRoom` (`:223`), on the `ok:true` path only.
  - CLI cwd case: `scripts/graph-catchup.cjs` with `--trigger session_start` calls `ensureRoomHub` for its room before indexing (the hook stays inside its cold-start budget because the runner is already detached, `scripts/session-start:135`).
- New `lib/core/doctor/room-hub-module.cjs` (sync): findings for missing files, stale fingerprint, hand edit inside the generated block, generated block over 3 KiB, CLAUDE.md without `@AGENTS.md`, an undeclared edge type, a person-kind term. `fix()` calls `ensureRoomHub` and never touches a hand block. Register in `scripts/doctor.cjs`.

Tests: new `tests/test-415-backfill.cjs`: a room with no hub gets both files on `room_bind` (call the handler through the existing MCP test harness pattern) and on `openRoom`; a second bind is `unchanged`; a sealed fixture returns `sealed` and writes nothing; motj-shaped fixture keeps every byte of the old body inside the hand block; the bind result `ok` is unchanged when the hub write throws (fault seam).
Doctor: `tests/test-415-doctor-hub.cjs` for each finding and the no-touch `fix()`.

Acceptance check: both tests PASS; `node scripts/doctor.cjs --acceptance` lists the new module green on a scratch room; `tests/test-367-governed-census.cjs` PASS (no new tool).

Part 8: local only. Part 9: no graph write. Part 11: a doctor module, no invocable surface; the `room_bind` description does not change (wire snapshots stay).

## 5. Slice 5: bias kind and assumption-to-change state

Goal: the room records its own biases, linked to the claims and decisions they may distort, proposed until the owner confirms on a card; assumptions marked for challenge or revision stay visible with their own state until the owner confirms a replacement or keeps them (ruling 7, ruling 6).

Model:
- Bias = node type `bias`, written by new `lib/core/navigation/typed-bias.cjs` `writeBiasNode(db, params)` through `insertNode`, epistemic `interpretation` (GUESS G3), `review_status` proposed. Props: `name` (short label), `how_it_distorts` (one sentence), `warning_sign` (optional), `source` (enum: owner, framework_run, theo_method_bias_seen). Edges: bias -> claim or decision `CONCERNS` with prop `relation:'may_distort'` (an existing type, `edges.cjs:756`; no sixth edge type, ruling 9 names five). Optional SOURCED_FROM to the run or artifact that surfaced it. A Theo bias row may seed a proposal only by name and kind words the room already holds; nothing is sent to Theo except the method name (Part 8).
- Add `bias` to `TRUTH_CLAIM_TYPES` (`transitions.cjs:47`) so only a human confirms it. This is a Part 9 frozen-set move: canon Appendix D entry (the entry 24 SyntheticExpert precedent) in the same commit.
- Confirm door: widen `gate.cjs:266` subject promotion from `claim|opportunity` to also `bias`; the floor check stays claim-only (`:296`). The card is a normal `gate_render` general card with `subject_node_id` = the bias node.
- Assumption to change = a protected prop `change_state` on an `assumption` node or a claim with `knowledge_type: assumption`. Values: `marked_challenge`, `marked_revision`, `kept`, `replaced`. Writer: new `markAssumptionForChange(db, id, state, byUser)` in `lib/core/navigation/assumption-change.cjs`, which merges the prop (the `verification.cjs` pattern) and records a memory_event. Add `change_state` to `PROTECTED_CLAIM_KEYS` (`typed-claim.cjs:108`). review_status is untouched (no CHECK migration).
- What rests on it: inbound DEPENDS_ON and ASSUMES (slice 1). `findBlockingAssumptions` (`insights.cjs:246`) gains a second reader `findAssumptionsToChange(db)` that returns marked items with the ids that rest on them (ids only).
- Owner outcome: keep = a card answer sets `kept` (human byUser). Replace = the replacement claim is written with a CONTRADICTS edge to the old one; the card answer runs `supersedeOnGateAnswer` (`temporal/supersession-gate.cjs`), which closes the old one only after a human confirms the replacement (entry 46); then `change_state: replaced`. GUESS G4: verify the supersession contract accepts an assumption node as `oldNodeId` in the plan.
- Tool surface: one new MCP tool `room_kind_write` with `op` in {`bias_propose`, `assumption_mark`, `term_propose`, `term_card`} (slice 6 adds the last two). One tool keeps the budget small (R6). `hitl_shape`: the writes are `none` (proposed only, nothing ratified); the confirm path is the existing gate. `term_card` draws a door card (slice 6).

ONTOLOGY.md: section 1 lists Bias and Assumption-to-change as kinds with states in plain words and presence only. AGENTS.md row "What biases may distort this room's claims?" -> `room_kind_write` is not a read; the read is `graph_query` on the bias node or ONTOLOGY section 1 (file case).

Tests: `tests/test-415-bias-kind.cjs`: write a bias, link CONCERNS to a claim and a decision, agent confirm refused, human confirm via gate answer accepted; Part 8 spy: no Brain call. `tests/test-415-assumption-change.cjs`: mark, read back with its resting ids, `kept` path, replace path through supersession, `change_state` cannot be set through `claim_write` extraProps.
Canon floor test for `bias` in `TRUTH_CLAIM_TYPES` (the entry 24 test idiom).

Acceptance check: the three tests PASS; `node scripts/build-connector-registry.cjs --check` PASS after regen; `tests/test-270-tool-schema-budget.cjs` PASS with the measured delta recorded in the plan; wire snapshots regenerated; `tests/test-367-governed-census.cjs` PASS with the tool listed GOVERNED.

Part 8: bias text is room content; lexicon kind added (slice 2); never sent. Part 9: two new writers inside `navigation/`, through `insertNode` and `writeEdge`; human-only confirm; one frozen-set move with a canon entry. Part 11: one new tool, born wired: connector row, `hitl_shape`, budget, census, snapshots, render coverage for the bias card.

## 6. Slice 6: term concept records, one batch card per session

Goal: terms are proposed as concept records; one batch confirmation card per session (ruling 8). No seed from the Part 8 lexicon cache (rejected in CONTEXT).

Model:
- Concept = node type `concept`, written by new `lib/core/navigation/typed-concept.cjs` `writeConceptNode` through `insertNode`, epistemic `observation` (GUESS G3), review_status proposed. Props: `term`, `aliases[]`, `means` (owner words or empty), `kind` (closed: thing, actor-role, method, measure, place, event, other), `from` (closed: owner, framework_run, claim_disambiguation, nest_job). Edges: MAPS_TO_SECTION to its home Section node, PART_OF to a broader concept, SOURCED_FROM to the first use, SUPERSEDES from a replacing concept (all existing types).
- Refusals: a `person` node never yields a concept; a term from a `team/` source is refused; a term that matches a person-shaped name per the lexicon `person` kind is refused.
- Growth events (v3 section 4.5): owner words on a card; typed entity nodes from a framework run (entity, company, technology, market, product, organization; never person) become proposed candidates; `claim_write` with `disambiguation: ambiguous` adds a candidate.
- Batch card: `room_kind_write` op `term_card` draws ONE door card (`_drawDoorCard`, `gate.cjs:1531`) of new kind `term_batch`, `select_mode: multi`, one option per proposed concept (option id = concept node id, at most 12 options, GUESS), plus "none of these". gate_answer for kind `term_batch`: for each chosen id that is a proposed concept, `navigation.confirmNode(db, id, byUser, 'term batch card')`. Unchosen stay proposed. Once per session: the door refuses a second `term_card` in the same session with `reason:'term_card_already_drawn'` (state in the gate ledger by kind and session, GUESS; decide in the plan).
- ONTOLOGY.md section 2 renders confirmed and proposed apart; the hub re-renders after the batch answer.

Tests: `tests/test-415-concept-terms.cjs`: write, alias, home edge, person refusal, team refusal, supersede with "use instead". `tests/test-415-term-batch-card.cjs`: one card with N options; approve 2 of 3 confirms exactly 2 with human byUser; second draw in the same session refused; a new session may draw; render coverage for kind `term_batch`.

Acceptance check: both tests PASS; `node scripts/check-render-coverage.cjs` PASS; ONTOLOGY.md fixture shows the confirmed terms after the answer.

Part 8: terms are room content, lexicon kind `room_term`, never sent. Part 9: confirm only through a human gate answer. Part 11: a new gate kind on the existing tool from slice 5; render coverage and HITL shape `F.8` multi-select basket declared on the tool's `term_card` op.

## 7. Slice 7: context_assemble hub leg

Goal: Larry gets the hub on every surface with the MCP server: full once per binding, then the fingerprint only until it changes (design constraint, v3 section 5).

Files:
- `lib/mcp/tools/context.cjs`: after `briefFields` (`:161-171`), add `hubFields`: read AGENTS.md generated block and ONTOLOGY.md section 1 headings plus the term list (term and aliases only, no `means`). Do not call `ensureRoomHub` here (context_assemble stays a pure read; `hitl_why` says so, `:205`). Missing files: `hub: null` with an omitted entry `{leg:'hub', reason:'leg_failed', detail:'missing'}`. Over 4 KiB: cut the term list, `{leg:'hub', reason:'char_cap'}`. A per-session map `{sessionId+roomDir -> fingerprint}` in the module: same fingerprint on a repeat call returns `hub: {fingerprint, unchanged:true}` only. Estimate mode nulls the body like the brief (`:178`) and adds `{leg:'hub', reason:'estimate_only'}`.
- Description and `hitl_why`: "four local legs" becomes five, naming the hub. Regenerate `data/mcp-tool-connectors.json`, `data/connector-registry.json`, `tests/fixtures/267/wire-snapshot-zod3.json`, `zod4.json`, `tests/fixtures/384-s7-tools-list-golden.json` (R3).
- `lib/core/navigation/room-context.cjs`: no change (keeps `getRoomContext` byte-identical for `scripts/intent-classifier.cjs`).

Tests: `tests/test-415-context-hub-leg.cjs`: first call after bind is full; repeat is fingerprint only; after a term confirm (fingerprint change) full again; missing files give the omitted entry; estimate mode nulls it; reply never holds claim text (regex on fixture claim text).
Run `bash tests/run-all-372.sh` and `tests/test-270-tool-schema-budget.cjs`.

Acceptance check: tests PASS; budget delta recorded; `node scripts/build-connector-registry.cjs --check` PASS.

Part 8: local read; nothing leaves. Part 9: pure read. Part 11: description change only, gates rerun.

## 8. Slice 8: prompts, canon, docs

Files:
- `agents/larry-extended.md:90`: replace with a surface-neutral line outside the cli-only markers: "In a bound room, the hub leg of context_assemble is your map. Follow its 'when you need this' table. Read ONTOLOGY.md with room_artifact for a word or a kind you are unsure of. Say the kind and the status in plain words; say confirmed only when review_status is confirmed." Keep the CLI-only USER.md and STATE.md sentence inside the markers.
- `agents/framework-runner.md:115`: prepend "Read `{room_path}/AGENTS.md` first; it names where to look."
- `skills/context-engine/SKILL.md:85-88`: Session Continuity reads AGENTS.md, then USER.md, then STATE.md.
- `docs/MINDRIAN-CANON.md` Appendix B (Layer 0 mechanisms) names AGENTS.md as the room L0 entry and ONTOLOGY.md as the room's meaning router; the Appendix D entries from slices 1 and 5.
- `docs/CANON-PHASE-MAP.md` row for 415.
- README refresh per the house rule after the phase.

Tests: run `tests/test-3696-persona-drift.cjs`, `tests/test-143.2-doctrine-presence.cjs`, `node scripts/check-first-touch-drift.cjs`, `bash tests/run-all-340.sh`, `bash tests/run-all-354.sh`; update a pinned line only where a test quotes line 90.

Acceptance check: listed suites PASS; Desktop build output (release Step 6.8 dry run) still holds the new hub line (outside cli-only).

Part 8: the prompt names no room content. Part 12: the line tells Larry to say kind and status plainly and not to claim confirmed; no grade words. Part 11: agent prompt change, projection check `node scripts/build-orchestration-projection.cjs --check`.

## 9. Open items for the owner (one line each)

1. Verification floor: after slice 1 a claim that ASSUMES an unchecked assumption meets the floor (D-03, 2026-10-01, now live). Keep as ruled (recommended: keep, it is the ruling), or narrow the set to SOURCED_FROM in a separate quick task.
2. mindrianOS CLAUDE.md: add one `@AGENTS.md` line at the top and keep every other byte (recommended), or move its text into the AGENTS.md hand block (reads as ruling 5, but moves text out of the file the owner wrote).
3. Sealed rooms: never write the hub, even when bound to the sealed room itself (recommended, fail closed), or allow it when the session's primary binding is that room.

## 10. Risks

- Brain ingestion can now land the five types as proposed edges (slice 1).
- Excluding AGENTS.md from the artifact index also hides the motj hand text from search (slice 2).
- A hand edit inside the generated block is overwritten on the next render; the doctor and the history copy are the only guard (slice 2).
- CLAUDE.md `@AGENTS.md` and the hub leg can both load the hub in one CLI session (about 750 tokens twice, GUESS) (slices 3, 7).
- One new MCP tool raises the tool budget; measure before and after (slice 5).
- `bias` in `TRUTH_CLAIM_TYPES` and the five edge types are frozen-set moves; each needs its canon entry in the same commit, or `doctor --acceptance` and the canon tests may disagree (slices 1, 5).
- `graph-catchup.cjs` itself has no seal check; slice 4 guards only the hub step inside it.

## 11. Verification roll-up for the phase

`bash tests/run-all-415.sh`; `node scripts/build-connector-registry.cjs --check`; `node scripts/build-orchestration-projection.cjs --check`; `node scripts/check-render-coverage.cjs`; `node scripts/check-shape-declaration.cjs`; `node scripts/doctor.cjs --acceptance`; `node tests/test-270-tool-schema-budget.cjs`; manual host check recorded: `/memory` in Claude Code lists the room AGENTS.md; one Codex session lists AGENTS.md as an instruction source.
