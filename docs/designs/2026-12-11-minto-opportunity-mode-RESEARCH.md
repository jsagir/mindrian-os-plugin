# SEED-174 research: the opportunity mode of /mos:structure-argument (revision 4)

This file is the Elephant step of the EGM method (CLAUDE.md, "GSD with EGM"). Revision 1 is dated 2026-12-11. Revision 2 is also dated 2026-12-11. It corrects every wrong fact that the four Goldfish reviews found (see section 13) and adds the facts the revised design needs. Revision 3 (same day) adds the facts from the two round 2 reviews and the Theo recipe read (section 14). Branch main. No code, command or skill changed.

Marks used in this file:
- **PROVEN**: read in the named file at the named line, or seen in a command result in this session.
- **ASSUMED**: a reasoned guess. It is not checked in code.
- **UNVERIFIED**: a check that was possible but did not run.

Short names used below:
- "Owner text" = `.planning/seeds/source/2026-12-11-minto-pyramid-pure-logic-framework.md` (1392 lines, verbatim; gitignored folder).
- "Seed" = `.planning/seeds/SEED-174-opportunity-mode-of-structure-argument-minto-pure-logic.md`.
- "The command" = `commands/structure-argument.md`. "The skill" = `skills/structure-argument/SKILL.md`. "The reference" = `references/methodology/structure-argument.md`.
- "Hand run" = `<a test room>/opportunity-bank/<hand-run pyramid>.md` and its rows in that room's `.mindrian/room.db` (read only, opened with `mode=ro`).

---

## 1. Owner ruling and trigger

| # | Fact | Where | Mark |
|---|------|-------|------|
| 1.1 | The owner chose a MODE of `/mos:structure-argument`, not a new command. The card named the cost: two jobs share one command. | Seed lines 18-20 | PROVEN |
| 1.2 | Trigger: plan 407-11 finished. `.planning/STATE.md` line 9524 says "Stopped at: Completed 407-11-PLAN.md", and `407-11-SUMMARY.md` exists. | STATE.md 9524 | PROVEN |
| 1.3 | The seed proposes five adaptations and marks them "proposed; to confirm at planning". | Seed lines 29-35 | PROVEN |
| 1.4 | Owner ruling of 2026-12-11: the method enters Theo as a variant of The Pyramid Principle, not as a duplicate framework. | Seed line 35 | PROVEN |
| 1.5 | Owner rulings OR-1 to OR-4 (card, 2026-12-11) are recorded in the design, section "Owner rulings". | coordinator message, this session | PROVEN |

## 2. The owner's method text

| # | Requirement | Owner text lines | Mark |
|---|-------------|------------------|------|
| 2.1 | Identity: a pure reasoning engine that turns a challenge into an opportunity landscape. | 6-8, 23 | PROVEN |
| 2.2 | It never uses web search, tool calls, MCP, external databases or knowledge graphs, or file system operations "during analysis". | 17-21, 1391 | PROVEN |
| 2.3 | Five phases in fixed order: 0 pre-analysis, 1 context discovery, 2 SCQA, 3 MECE, 4 pyramid assembly. | 27-68 | PROVEN |
| 2.4 | Phase 0: query decomposition, domain map with confidence, complexity class (simple 2-3 categories, moderate 3-4, complex 4-5), 2-3 candidate MECE frameworks, constraints with reframe signals, reasoning strategy. | 73-200 | PROVEN |
| 2.5 | Phase 1: stated and unstated elements, assumptions, direct, indirect and hidden stakeholders, knowledge baseline by confidence plus gaps, synthesis for SCQA. | 204-357 | PROVEN |
| 2.6 | Phase 2: Situation chain with a 4-item check; Complication by a 7-thought ISOLATED chain with five paradox types; Question by a 5-step chain; two rejected alternatives. | 361-570 | PROVEN |
| 2.7 | ANSWER is skipped: "We reveal POSSIBILITIES, not PRESCRIPTIONS". | 494-506, 1350-1351 | PROVEN |
| 2.8 | Complication isolation protocol: "CLEAR all prior reasoning about the situation", "FORGET the obvious interpretation". | 399-412 | PROVEN |
| 2.9 | Phase 3: the MECE step gets ONLY the strategic question, picks a framework type (time, structure, stakeholder, process, impact), runs 8 thoughts, validates ME, CE and same level after generation. | 573-725 | PROVEN |
| 2.10 | Revision protocol: regenerate, do not patch; at most 3 cycles; then "Document limitation, proceed with best attempt". | 726-748 | PROVEN |
| 2.11 | Phase 4: L3 2-4 points per category, L2 one insight per category, L1 one main message, bottom up. | 848-981 | PROVEN |
| 2.12 | Pyramid validation: vertical, horizontal, ordering; SCQA alignment. | 983-1063 | PROVEN |
| 2.13 | Opportunity framing: eliminate, reduce, raise, create; type, value, position. | 1065-1083 | PROVEN |
| 2.14 | Output: executive summary, five phase outputs, a visual, reasoning transparency, quality checklist. | 1210-1344 | PROVEN |
| 2.15 | Eight core principles. | 1348-1373 | PROVEN |
| 2.16 | Isolation applies to exactly two steps: Complication and MECE. | 1376-1388 | PROVEN |
| 2.17 | The owner text uses emoji headings, box-drawing templates and em dashes (for example line 80). House rules forbid all three in output. | 1, 6, 29-68, 80 | PROVEN |
| 2.18 | The owner text has no human step. | 27-1388 | PROVEN |
| 2.19 | The owner text has no filing, no room and no evidence source. L3 draws on "Domain knowledge" and "Logical inference". | 893-897 | PROVEN |

## 3. What /mos:structure-argument does today

| # | Fact | Where | Mark |
|---|------|-------|------|
| 3.1 | Description "Structure an argument with Minto + SCQA + MECE" (46 bytes of text); help_jtbd "Build a Minto-Pyramid argument from your room's evidence." (57 bytes); job_when "my argument feels muddled and I cannot say why" (46 bytes); job_want 63 bytes; job_so 47 bytes. | command 3-4, 19-21; byte count by `node` this session | PROVEN |
| 3.2 | HITL: "pyramid build" F.9 ordered; "seed evidence card" F.0 gate; "decide" F.1 gate. | command 7-17 | PROVEN |
| 3.3 | `autonomous_safe: true`; `produces: "room/**/argument/*"`; connector `sub_mode: pyramid-argument`, `filing: fileEvidenceWithReadback`, `posture: hold`; `sensor_triggers: [SENS-06]` (the skill has `[]`). | command 39-59; skill line 52 | PROVEN |
| 3.4 | The fork is a text question: "Quick pass, deep dive, or seed?" | command 89 | PROVEN |
| 3.5 | Quick and deep follow the reference phases: SCQA, MECE tree, 80/20, root cause, workplan. "Apply 80/20 ruthlessly" has no mode condition. | command 91-93; reference 34-94 | PROVEN |
| 3.6 | Answer first: reference "Answer: Your recommendation" (45), voice "Lead with the answer" (23), workplan "Lead with the answer" (91). | reference 23, 45, 91 | PROVEN |
| 3.7 | Reference line 11: the pyramid "works in two directions: top-down ... and bottom-up". | reference 11 | PROVEN (corrected in revision 2) |
| 3.8 | The artifact template files to `problem-definition` and holds Answer, issue tree, root causes and a workplan. | reference 96-146 | PROVEN |
| 3.9 | Setup step 1 reads the base reference on every run, before the fork. | command 82, 89 | PROVEN |
| 3.10 | Seed precedent: a fork value, offered only with no room bound and a person present; "never taken inside a chain run". The fence is text only: `scripts/pyramid-seed-run.cjs` has no chain check. Its one outside action is gated in code by the card hash (`--confirm HASH`, `card_required`). | command 95-110; test-389-seed-structure 102, 208 | PROVEN |
| 3.11 | The Seed block says "The Seed is the third value of the fork: quick pass, deep dive, seed". | command 98 | PROVEN |
| 3.12 | "When Complete ... Ask: File this to problem-definition?" has no mode condition. | command 123-126 | PROVEN |
| 3.13 | The skill mirrors the command, with three known differences (license line, `sensor_triggers`, root path). | `diff`, this session | PROVEN |
| 3.14 | Pins in `tests/test-389-seed-structure.cjs`: PIN_TEACHING and PIN_JTBD (27-28, checked at 156-157); fork regex (136, 138); Seed block byte equality (Test 1.3, 89); exactly three hitl stages (Test 5.1, 176) and each stage (182-185); `autonomous_safe` equals the D11 constant and the chain gate returns `run` (Test 6.1-6.4, 195-207); the Seed fence text (Test 6.5). | test file lines named | PROVEN |
| 3.15 | `tests/test-389-full-pyramid.cjs` 115-122 pins the research-planner question template `pyramid-argument` with doors `['/mos:structure-argument full']`. `full` is a planner template door, not a command-body depth word. | test 115-122; `lib/core/research-planner/question-templates.cjs` | PROVEN (corrected in revision 2) |
| 3.16 | `tests/fixtures/400/description-bytes-baseline.json` pins 47 for the command (121) and the skill (245). | fixture | PROVEN |
| 3.17 | Thesis pipeline stage 1 runs `/mos:structure-argument` with no argument. | `pipelines/thesis/01-structure-argument.md` 20 | PROVEN |
| 3.18 | The irreversibility ledger entry for the command is `text_hash 56cfb268...1a47` (line 636). The hash covers the command name, `teaching` and the registry `jtbd_summary` ("Test if an idea / hypothesis / claim holds up under scrutiny.", the JTBD label summary). It does NOT cover help_jtbd or the job slots. A recompute with `commandTextHash` gives the same hash. | `data/command-irreversibility-ledger.json` 633-636; `scripts/build-command-irreversibility-ledger.cjs` 239; `lib/core/irreversibility-ledger.cjs` 50; recompute this session | PROVEN |
| 3.19 | The job slots are copied to `data/command-registry.json` and `ui/mindrian-workspace-mod/assets/command-registry.json`; `tests/test-400-job-sentences.cjs` S2 (81-86) asserts registry equals frontmatter. A slot has at most 160 characters. | grep this session; `lib/core/job-sentence.cjs` 25, 68 | PROVEN |
| 3.20 | The help_jtbd text also appears in `dist/generic-claude-dir/.claude/skills/structure-argument/SKILL.md` and `dist/zed/.agents/skills/structure-argument/SKILL.md` (built by `scripts/build-dist-bundles.cjs`). | grep this session | PROVEN |
| 3.21 | `data/hitl-shape-backfill.json` line 130 holds the command's three stages. | backfill | PROVEN |
| 3.22 | The MCP `methodology` tool loads `references/methodology/<command>.md` by command name (`loadReference`). For `structure-argument` it serves the base, answer-first reference and never a mode reference. | `lib/mcp/tool-router.cjs` 777-785, 382 | PROVEN |

## 4. Theo canon for The Pyramid Principle (generic handle only)

| # | Fact | Where | Mark |
|---|------|-------|------|
| 4.1 | `framework_steps("The Pyramid Principle")` returned 5 draft steps in ordered dependency: say what you believe; situation and complication; name the question and land the answer; group the reasons under the answer; test the page on a stranger. | theo-context call, this session | PROVEN |
| 4.2 | Step 1 output is "A one-sentence answer". Step 3 lands "the answer word for word". | same call | PROVEN |
| 4.3 | "Minto Pyramid" is a stored alias in Theo. | same call | PROVEN |
| 4.4 | The plugin Part 8 hook stopped `normalize_framework_name("Minto Pyramid")`. This is not a false positive: that tool has a typed arm that accepts only a known handle, `data/framework-names.json` holds "The Pyramid Principle" (390) and no "Minto Pyramid", so the call fell to the ambiguous verdict "may leak unknown". | `lib/core/part8-egress-guard.cjs` 806, 999-1000, 2509 (design review F9); framework-names.json grep this session | PROVEN (corrected in revision 2) |
| 4.5 | Superseded in revision 3 by 14.1: the local Theo build serves `method_recipe` and the recipe. | 14.1 | PROVEN |

## 5. Commit door, general card and qualify

| # | Fact | Where | Mark |
|---|------|-------|------|
| 5.1 | The commit door records pursue, adopt or recommend about one room node, after the read-only `decision-auditor`. | `commands/commit.md` 61-116; `agents/decision-auditor.md` 1-25 | PROVEN |
| 5.2 | `openCommitDraft` refuses `about_node_unknown` (empty, missing or `memory_event`), `about_node_is_draft`, `bad_verb`, `bad_statement`. A proposed opportunity at lifecycle `candidate` is accepted. | `lib/core/navigation/decision-audit.cjs` 669-679 | PROVEN |
| 5.3 | The 9 REFUSAL_CODES (audit codes at commit) are pinned against the frozen agent file and `commands/commit.md` table. The `about_node_*` input refusals are not in that list. | decision-audit.cjs 46-51; `tests/test-407-decision-audit-core.cjs` 117-119; `tests/test-407-commit-command.cjs` 106-116 | PROVEN |
| 5.4 | The 407 freeze pin hashes `agents/decision-auditor.md` only. | `tests/test-407-freeze-pin.cjs` 6-51 | PROVEN |
| 5.5 | The 407 commit-door fixtures use claim nodes as about nodes. | test-407-commit-door.cjs 196, 528; test-407-decision-audit-core.cjs 201, 408 | PROVEN |
| 5.6 | R-B: the opportunity audit fires at qualify, deferred by R-D. R-E: a room can start from anything. | `docs/designs/2026-12-10-decision-audit-from-hire-your-mck.md` section 8 | PROVEN |
| 5.7 | `qualifyCandidate` has no production caller (definition 190, export 626 only). | grep of lib, scripts, mcp-server, bin, commands, skills, agents, pipelines, hooks | PROVEN |
| 5.8 | The comment "This is the ONLY path that files into opportunity-bank/" in qualify-opportunity.cjs is stale. Other writers: `fileOpportunity`, close-loop (417), research-planner filing.cjs (803-831), intelligence-cascade (724), futures orchestrator (868), scratchpad-ops (155), domain-insight-sweep (193). | qualify-opportunity.cjs 186; codebase review item 15 | PROVEN (corrected in revision 2) |
| 5.9 | Harvest lane `eureka_proposal` reads every `opportunity` node at lifecycle `candidate`; it reads no `claim` node. | `lib/core/eureka/opportunity-harvest.cjs` 138, 544-553 | PROVEN |
| 5.10 | The harvest hard gate is connection count at least 1. `degreeOf` counts every edge of every type, both directions. | opportunity-harvest.cjs 288-303, 662-670 | PROVEN (resolved in revision 2) |
| 5.11 | The harvest reads DERIVED_FROM for lens and pair dedup; a `lens` outside the LENSES set is classed `leveraging_resources`. Lane `eureka_proposal` weights Q1 and Q3 at 0.9. | opportunity-harvest.cjs 130-157, 330-351, 576-581, 644-651 | PROVEN |
| 5.12 | The harvest runs from `scripts/scout-cadence-runner.cjs` line 519. | scout-cadence-runner.cjs 518-519 | PROVEN (line corrected) |
| 5.13 | General-card confirm: `_promoteCardSubject` confirms a proposed `opportunity` subject on approve; the floor applies to claims only (D-21). This was added on purpose (Phase 355 D-39) and it does not move lifecycle off `candidate`. | `lib/mcp/tools/gate.cjs` 208-264; `355-CONTEXT.md` 98 | PROVEN (reworded in revision 2) |
| 5.14 | No command, skill or lib file renders a card with an opportunity subject (grep for `subject_node_id` together with opportunity, eureka or candidate found nothing). | grep this session | PROVEN |
| 5.15 | Tests that seed a default-lifecycle (`candidate`) opportunity and expect a card approve to confirm it: `tests/test-355-gate-opportunity-promotion.cjs` Case A (139-160, seed at 93) and `tests/test-365-floor-gate.cjs` G6 (292-302). | test files | PROVEN |
| 5.16 | `gate_render` accepts a caller-chosen `gate_id` (schema 1759), `select_mode` multi, and `approving` with at most 6 ids (1832). A raised card is recorded in the bound room; `readGateState` (exported by navigation) returns `answered` with `verdict` and `chosen`, and the raised contract carries `kind`, `select_mode`, `options[].id` and `subject_node_id`. | gate.cjs 1759, 1832; `lib/core/navigation/room-projection.cjs` 385-415, 456-473; navigation.cjs 733 | PROVEN |

## 6. Opportunity writers and listing

| # | Fact | Where | Mark |
|---|------|-------|------|
| 6.1 | `room_content file-opportunity` parses JSON from `section`, whose schema is `^[a-z0-9-]+$`; every field of its payload schema is optional, extra keys pass through, and it needs `title` or `program`. It writes a bank file only. Over MCP this op is unreachable with a JSON payload. | tool-router.cjs 171-173, 325-343, 1216-1240; opportunity-ops.cjs 678-733; `.planning/debug/resolved/desktop-session-binding-fallback.md` 161 | PROVEN (corrected in revision 2) |
| 6.2 | `/mos:opportunities` is the grants pipeline. Its `bank` subcommand has no backend (the CLI switch has scan, list, file). | `commands/opportunities.md` 3, 131-158; `scripts/mindrian-tools.cjs` 207-240 | PROVEN |
| 6.3 | `writeOpportunityNode` (comment 181-200, function 201-287) upserts an `opportunity` node keyed on `(sessionId, name)`, born `proposed`, lifecycle default `candidate`; a merge keeps lifecycle, axes and history. It always writes `epistemic_type: 'recommendation'` and has no parameter for it. The `evidence_ids` parameter lands only in `stage_history`. `section` defaults to `unknown`. It opens no transaction. | `lib/core/navigation/typed-opportunity.cjs` 58-75, 133-141, 201-287 | PROVEN (corrected in revision 2) |
| 6.4 | `linkOpportunityEvidence` writes only DERIVED_FROM, SUPPORTS or INFORMS, source = opportunity, target = evidence (D-04). | typed-opportunity.cjs 29-36, 97-99, 370-406 | PROVEN |
| 6.5 | `writeCloseLoop` is the spine `/mos:bono` and `/mos:intel-pipeline` end in. For each opportunity it banks a funding-shaped `.md` FIRST with `status: 'banked'` (D-01, locked in Phase 223), then writes an `opportunity` node at `candidate` with `extraProps {artifact_id, pipeline, run_id}`, then SUPPORTS edges to claims through `writeEdge`. A payload may hold only `opportunities[]`. | `lib/core/close-loop-writer.cjs` 1-40, 158-200, 401-471 | PROVEN |
| 6.6 | `scripts/close-loop.cjs close` wraps `writeCloseLoop` in `navigation.withRoomTx`; any failure rolls back room.db (the bank `.md` cannot roll back). Its surfaces are `bono` and `intel-pipeline`. | close-loop.cjs 9-48, 165-245 | PROVEN |
| 6.7 | `/mos:bono` applies "the Pyramid + MECE discipline of /mos:structure-argument" and documents a stated Desktop skip for the close. | `commands/bono.md` 115-127 | PROVEN |
| 6.8 | Other candidate producers: `/mos:eureka` F.8 filing (eureka.md 87, 191); `fileStampedOpportunity` (filing-stamped.cjs 106, used by ambient-run 569-577); research-planner `opportunity_rules` (question-templates.cjs 172-351) and filing.cjs 791-841 (DERIVED_FROM at 833, SUPPORTS at 839). | codebase review resolved item 4 | PROVEN by the reviewer; spot-checked filing.cjs this session |
| 6.9 | `listOpportunities` lists every top-level file in `opportunity-bank/` that ends in `.md`, except STATE.md (non-recursive `readdirSync`). A sub-folder is not listed. `computeOpportunityBankState` and the harvest name dedup read this list. The hand-run file is listed today. | opportunity-ops.cjs 158-188, 1080-1095; opportunity-harvest.cjs 635-642 | PROVEN (corrected in revision 2) |
| 6.10 | (See also 14.6.) MCP `artifact_file` cannot nest: `section` must match `^[a-z0-9-]+$` and `filename` is cut to its basename. The core `fileArtifact` behind it resolves `section` through `safeResolveSection`, which accepts any path contained in the room, so a call with `section: "opportunity-bank/<slug>"` writes `opportunity-bank/<slug>/<slug>.md`. | views.cjs 130-134, 329-391, 659-676; tool-router.cjs 195-204 | PROVEN (code read); UNVERIFIED (not run) |
| 6.11 | `artifact_file` sets the `claim:artifact:<id>` node's type from `epistemic_type`; default `conclusion`. `hypothesis` is allowed. | views.cjs 444-452, 670 | PROVEN |
| 6.12 | The Artifact node is typed `observation` on purpose (bookkeeping that a file was indexed). `system:hsi-to-graph` is only the default `source_path` of `insertNode`. | `lib/core/lazygraph-ops.cjs` 632-635; node-insert.cjs 95 | PROVEN (corrected in revision 2) |
| 6.13 | `fileArtifact` is exported only as `views._internal.fileArtifact`, used today by tests. Five scripts already require `lib/mcp` modules (for example `scripts/graph-catchup.cjs`). | views.cjs 752-756; grep this session | PROVEN |
| 6.14 | `lib/core/navigation.cjs` itself loads `lib/core/brain-client.cjs` at require time. Any script that uses the navigation chokepoint (close-loop.cjs included) loads that module. Loading is not a call. | `node` require-cache probe, this session | PROVEN |

## 7. Claim provenance API

| # | Fact | Where | Mark |
|---|------|-------|------|
| 7.1 | `SOURCED_FROM` is the claim provenance edge; `writeClaimNode` writes it in the same write unit. | `lib/core/navigation/CONTEXT.md` 19-25 | PROVEN |
| 7.2 | `writeProvenanceEdge` accepts a non-claim source; it checks ids and `via` (one of five values) and an origin `^[a-z][a-z0-9_]{0,39}$`; it opens no write unit. | `lib/core/navigation/typed-claim.cjs` 235-239, 646-669 | PROVEN (resolved in revision 2) |
| 7.3 | Write-unit helpers exist: `write-unit.cjs` `openWriteUnit`, `commitWriteUnit`, `abortWriteUnit`, and `navigation.withRoomTx`. | write-unit.cjs; close-loop.cjs 191 | PROVEN |
| 7.4 | The `claim_write` schema in this session has no `source_node_id`; the repo has it (claim.cjs 109). The installed plugin is older than the repo. | tool list; claim.cjs | PROVEN |

## 8. The hand run (a test room)

| # | Fact | Where | Mark |
|---|------|-------|------|
| 8.1 | Artifact `<artifact-id>`, `type: opportunity-pyramid`, at the top level of `opportunity-bank/`; "every line is a hypothesis; no answer is prescribed". | artifact 1-9 | PROVEN |
| 8.2 | It shows S, C (with a paradox type), question, L1, four L2 categories with L3, ERRC, validation, method note, limits. Phases 0 and 1 and the trace are absent. | artifact 11-61 | PROVEN |
| 8.3 | L3 points cite room evidence, including numbers. | artifact 29, 44-46 | PROVEN |
| 8.4 | Validation: CE partial, same level partial, an anchoring risk from the question's verbs; no cycle count. | artifact 52-55 | PROVEN |
| 8.5 | The method note cites a Theo chain with tier words. | artifact 57-58 | PROVEN |
| 8.6 | Graph: 4 `claim` nodes, `assumption`, `proposed`, each SOURCED_FROM `claim:artifact:<artifact-id>`; L1 not filed. | room.db, read only | PROVEN |
| 8.7 | The 4 claims carry `source_path` `meeting:<session>:opportunity-pyramid:<artifact-id>:<category>`. | room.db | PROVEN (value); ASSUMED (cause) |
| 8.8 | No `opportunity` node exists, so the harvest never sees the 4 candidates. | 5.9, 8.6 | PROVEN |
| 8.9 | The Artifact node reads `observation`. This is the indexer's normal label (6.12), not a defect. | room.db; 6.12 | PROVEN (reframed in revision 2) |
| 8.10 | The hand run used the installed plugin, which is older than the repo (7.4). Its tool behaviour is not evidence for the repo. | 7.4 | PROVEN |

## 9. Decision 18, sidecar, surfaces, HITL contract

| # | Fact | Where | Mark |
|---|------|-------|------|
| 9.1 | Decision 18 line: "These steps come from the MindrianOS method text, not from Theo this time." | `.claude/includes/decisions.md` 22 | PROVEN |
| 9.2 | Sidecar `data/decision-audit-theo-recipe.json`: `_comment`, `agent`, `recipe_id` null, `recipe_version` null, `read_at` null, `status` "none (no Theo recipe yet)", `note`. Read at authoring time only; never at run time. | the JSON 1-9; `docs/THEO-CONSUMPTION.md` 76-80 | PROVEN |
| 9.3 | The decision-auditor freeze is stated in THEO-CONSUMPTION.md 80 and the sidecar note. | THEO-CONSUMPTION.md 80 | PROVEN (citation corrected) |
| 9.4 | HITL shapes are F.0 to F.9; `hitl_stages` records stage, shapes, mode. `gate_render` has no shape field; the shape is a declaration. | HITL contract 39-81; gate.cjs 1817-1834 | PROVEN |
| 9.5 | Surfaces: full MindrianOS only in local Claude Code; the Desktop chat loads skills, not hooks or agents (agents only in Cowork-type sessions, itself ASSUMED in that doc). | `docs/CLAUDE-SURFACE-MODEL.md` 7-28, 92-96 | PROVEN (doc text) |

## 10. Fit facts

### 10.1 Owner text against the command

| Owner step | Command today | Relation | Mark |
|------------|---------------|----------|------|
| Phase 0 | none; the Seed classifies the problem silently (104) | new | PROVEN |
| Phase 1 | reads STATE.md (84) | partial | PROVEN |
| Situation | "stable context" (reference 42) | agree | PROVEN |
| Complication isolated | "what changed", one sentence (43, 47) | role agrees; isolation new | PROVEN |
| Question | "the question the audience now has" (44) | conflict in purpose | PROVEN |
| No answer | answer first (3.6), Seed answer on top (106), Theo steps 1 and 3 (4.2) | conflict | PROVEN |
| MECE isolated, regenerate | MECE tree with challenges (51-60) | partial | PROVEN |
| 80/20, root cause, workplan | reference 62-94 | conflict (prescription) | PROVEN |
| Pyramid, three rules | both directions named (11); MECE only | partial | PROVEN (corrected) |
| ERRC, characterization | none | new | PROVEN |
| Filing | problem-definition (96-146) | conflict | PROVEN |

Count: 1 agree, 3 partial, 4 new, 3 conflict. The count is unchanged by the line 11 correction. PROVEN.

### 10.2 Alternative homes

| Home | For | Against | Mark |
|------|-----|---------|------|
| Mode (owner choice) | Same tools; Seed precedent (3.10); Theo alias (4.3). | Answer-first rule (3.6, 4.2); base reference loaded on every run (3.9) and over MCP (3.22). | PROVEN |
| `/mos:bono` | Already applies the structure-argument pyramid and writes candidates through close-loop (6.7). | A debate surface with a conclusion; the owner method gives no conclusion. | PROVEN |
| `/mos:explore-opportunity` | Minto-shaped opportunity artifact. | Needs a qualified node; refuses candidates. | PROVEN |
| `/mos:qualify-opportunity` | Next stop for candidates. | A gate, not a producer. | PROVEN |
| `/mos:opportunities` | Owns the bank listing. | Grants pipeline (6.1, 6.2). | PROVEN |
| Pipeline CHAIN.md | Same stage (discovery chain). | Needs a command per stage; chains run with less human presence. | ASSUMED |
| Separate command | Clean job. | Ruled out by the owner. | PROVEN |

### 10.3 Product fit

| # | Fact | Mark |
|---|------|------|
| 10.3.1 | Candidate producers from reasoning already exist: bono and intel-pipeline through close-loop (6.5, 6.7). Others from data: eureka F.8, `fileStampedOpportunity`, the research planner (6.8). Revision 1 said "no existing surface"; that was wrong. | PROVEN (corrected) |
| 10.3.2 | The governed path: candidate node, harvest, qualify card, `qualifyCandidate`, bank, explore, commit. `qualifyCandidate` has no caller (5.7). | PROVEN |
| 10.3.3 | Two doors move a candidate forward today without qualify: the general card (5.13) and the commit door (5.2). | PROVEN |

### 10.4 User fit

| # | Fact | Mark |
|---|------|------|
| 10.4.1 | Existing job: "my argument feels muddled". Mode job: "my problem is stuck and every idea I have is a fix". | PROVEN (existing); ASSUMED (new) |
| 10.4.2 | Navigator: founder or translational scientist at Pre-Opportunity or Discovery. | ASSUMED |
| 10.4.3 | Hand run worked: a clear paradox, an opening question, linked candidates, honest limits. | PROVEN (present) |
| 10.4.4 | Hand run did not: candidates invisible to the harvest (8.8); partial validation with no cycles (8.4); unlabeled mixed basis (8.3); missing phases and trace (8.2); a `meeting:` source path (8.7); the file listed as a grant row (6.9). | PROVEN |

### 10.5 Fit risks

| # | Risk | Mark |
|---|------|------|
| 10.5.1 | Fluent unsourced opportunities; the harvest scores this lane high and classes an unknown lens as `leveraging_resources` (5.11). | PROVEN (scoring); ASSUMED (size) |
| 10.5.2 | Same-model isolation is not independent review. | PROVEN (hand run line 61) |
| 10.5.3 | Numbers that look like facts on reasoning lines (8.3). | PROVEN |
| 10.5.4 | Back doors (10.3.3). | PROVEN |
| 10.5.5 | A run with no person: `autonomous_safe: true` lets a chain step run with no stop (chain-executor.cjs 901-927). | PROVEN |

## 11. Reuse inventory (Part 7)

| Need | Reuse | Mark |
|------|-------|------|
| Candidate writer | `writeCloseLoop` with a new candidate-only option (no bank `.md`), on the bono and intel-pipeline spine; inside `navigation.withRoomTx` as close-loop.cjs does. | PROVEN (exists); option is new |
| Candidate node | `writeOpportunityNode` (called by `writeCloseLoop`). | PROVEN |
| Candidate edges | `linkOpportunityEvidence`: DERIVED_FROM to `claim:artifact:<id>`, SUPPORTS to room evidence nodes. Precedent filing.cjs 833-839. | PROVEN |
| Pyramid artifact | core `fileArtifact` with `epistemic_type: hypothesis`, nested section (6.10, 6.11). | PROVEN (code read) |
| Card receipt | `gate_render` with a caller-chosen `gate_id` plus `readGateState`; precedents: Seed `--confirm HASH`, web-path-gate approval token (opportunity-ops.cjs 554-606). | PROVEN |
| Fresh-context reasoner | House precedent: a new sibling agent, never a repurposed one (meeting-perspective-extractor.md, chain-step-reviewer.md headers). `meeting-perspective-extractor` (claims from a transcript through one lens) and `research-lane-analyst` (rows from one fetched file) have fixed input types and output schemas for other jobs. | PROVEN |
| Script door | `scripts/pyramid-seed-run.cjs` (card hash) and `scripts/close-loop.cjs` (transaction, Rollback, typed refusals). | PROVEN |
| Theo citation | Static sidecar (9.2) and the decision 18 line (9.1). | PROVEN |

## 12. Checks that did not run

- `fileArtifact` with a nested section was read, not run (6.10).
- Whether an agent can declare an empty `tools` list (the host doc says omitting `tools` inherits every tool).
- Whether `tests/test-359-prose-budget.cjs` pins gate.cjs prose that the door change touches.
- The exact `EXPECT` totals that move in `tests/test-401-tool-grants.cjs` G3 with one new agent.
- Whether `runCascade` after `file-opportunity` writes nodes (not used by this design).

## 13. Corrections made in revision 2

| Revision 1 claim | Correction | Source |
|------------------|------------|--------|
| R4.4: hook block "ASSUMED false positive" | Not a false positive; the name is not a known handle. | design review F9 |
| R5.7: qualify is the ONLY bank writer | The comment is stale; at least 7 other writers. | codebase 15 |
| R5.11: line 518 | Line 519. | codebase 21 |
| R5.12: "back door" | Deliberate since Phase 355 D-39; confirms without moving lifecycle. | codebase 14 |
| R6.1: "validates a funding-shaped schema" | All fields optional, passthrough, needs title or program; JSON in `section` fails the regex over MCP. | codebase 19; readiness B1 |
| R6.3: lines 181-201 | Comment 181-200, function 201-287; plus the fixed `recommendation` label and `evidence_ids` behaviour. | codebase 20, 6, 12 |
| R3.14: `full` is a depth precedent | `full` is a research-planner template door. | codebase 16; readiness M6 |
| R10.1 pyramid row: top down only | Reference line 11 names both directions. | codebase 18 |
| R8.9: Artifact node "labelled as an observation" is a defect | Bookkeeping by design; the lever is the `artifact_file` `epistemic_type`. | codebase 1; design F10; zoom-out 8 |
| R10.3.1: no surface produces candidates from reasoning | bono and intel-pipeline do, through close-loop. | codebase 3; zoom-out 6 |
| R12: bank listing UNVERIFIED | PROVEN listed; `bank` has no backend. | codebase 2; zoom-out 7; design F6; readiness M3 |
| R11: `writeProvenanceEdge` accepts a non-claim source UNVERIFIED | Accepts it (7.2). | codebase resolved 1 |
| R12: `degreeOf` counts the edge ASSUMED | Counts every edge (5.10). | codebase resolved 2 |
| Design: decision-auditor freeze cited as R9.2 | Cited as THEO-CONSUMPTION.md 80 (9.3). | codebase 22 |

## 14. Revision 3 additions and corrections

| # | Fact | Where | Mark |
|---|------|-------|------|
| 14.1 | Theo `method_recipe` exists in the local Theo build (read over stdio by the main session, `read_at` 2026-12-11T13:35:56.423Z). Recipe `minto-opportunity-pyramid`, version 1, status approved, `chain_complete` true, 5 steps: Plan the analysis; Discover the context; Find the complication and ask the opportunity question; Generate and validate the categories; Assemble and check the opportunity pyramid. Each step has `instruction`, `expected_output`, `bias_countered`, `transition` and `frameworks` with `provenance_tier` (steps 1, 2, 4, 5 cite corpus frameworks; step 3 cites "Situation-Complication-Question-Answer" at tier general). Recipe `never`: "It never gives the answer and never chooses the action." Hosted Theo does not serve it yet. | scratchpad evidence file `theo-recipes-read.json` | PROVEN (by the main session; contents read this session) |
| 14.2 | `gate_render` cards on the AskUserQuestion rung use the F.8 renderer envelope (`gate-render.cjs` 555-563). `MAX_TOGGLE_N` is 4 (`lib/hmi/shape-f8-renderer.cjs` 40). Above 4 options the renderer pages and the card body shows the first page only (same file, comments at lines 16-19 and the paging block). How a host answers page 2 of a multi-select is not stated. | files named | PROVEN (cap); UNVERIFIED (page 2 behaviour) |
| 14.3 | `gate_answer` needs at least one chosen option id or label (`validateChosenAgainstCard`, gate-render.cjs 497-510). With `approving` declared, approve must name an approving id and reject or defer must name none (`checkVerdictAgainstApproving`, 532-539). An approve that names both an approving and a non-approving id passes. | gate-render.cjs | PROVEN |
| 14.4 | `gate_raised` rows are written with event_type `mcp_client_event_logged` (`lib/mcp/gate-raised.cjs` 211), the same type the public `memory_event` tool writes. An event_type filter cannot tell them apart. The public tool refuses only keys with a reserved prefix: `gate_answer:`, `decision_audit:`, `decision_audit_override:` (`lib/mcp/tools/graph.cjs` 163-197). The list is pinned in `tests/test-407-door-events.cjs` 165-167. `gate-raised.cjs` writes through `navigation.logMemoryEvent` directly, so a reserved `gate_raised:` prefix does not block it. | files named | PROVEN |
| 14.5 | `readRaisedGate` reads the newest row with key `gate_raised:<id>` (room-projection.cjs 434-443, 308-318). `readGateState` returns `answered` before any expiry check (456-466). The answer anchor stores `verdict`, `chosen` ids and `answered_via` (256-300). The decision node text is the card header when one is set, else the chosen labels (gate.cjs 787-806). | files named | PROVEN |
| 14.6 | `fileArtifact` overwrites the target file with no check (views.cjs 390-391). `injectArtifactId` skips a file whose frontmatter already holds `artifact_id`; `fileArtifact` then computes a fallback id from the section, the filename and TODAY's date (views.cjs 392-407), so a rerun over a stamped file gets a different id. The injected id is sha256 of room name, folder name, H1 and the frontmatter `date` or `created` (artifact-id.cjs 23-27, 60-79). The parameter is `evidenceNodeIds` (views.cjs 705). Only the MCP handler runs `indexFiledArtifact` after `fileArtifact` (views.cjs 715-719); the Artifact node and its index come from that call. | files named | PROVEN |
| 14.7 | `getArtifactId(filePath, roomDir)` gives the room-relative path without extension (content-artifacts.cjs 50-55), the id form of Artifact nodes. | file named | PROVEN |
| 14.8 | `answered_via` is `mcp_relayed` for every model relay, CLI card and chain halt, and `browser_nonce` only for a proven browser click (`lib/mcp/answer-route.cjs` 1-30). The host-attested card-answer ledger (`scripts/card-answer-ledger.cjs`, PostToolUse on AskUserQuestion, HMAC) records a human terminal answer, but `scripts/graph-catchup.cjs` 520-540 deletes a spool file once every matching gate is anchored, so a later check may find nothing. | files named | PROVEN |
| 14.9 | No readable "chain run is active" signal exists. `chain_state` records are written after each step (chain-executor.cjs 1280-1295) with kinds task, draft, notes, judgment, gate_decision (chain-state.cjs 78); no env variable or lock names an active run (grep). | files named | PROVEN |
| 14.10 | The MCP `run-methodology` prompt takes a free string and loads `references/methodology/<name>.md` (`lib/mcp/prompts.cjs` 225-247). A name `structure-argument-opportunity` would load the new reference. | file named | PROVEN |
| 14.11 | `skills/structure-argument/SKILL.md` is generated by `scripts/build-skill-mirrors.cjs`, which rewrites every bare `${CLAUDE_PLUGIN_ROOT}` into the long anchor (lines 101-126). `tests/test-407-commit-command.cjs` K6 (273-277) runs the mirror check, so `skills/commit/SKILL.md` must be regenerated when `commands/commit.md` changes. | files named | PROVEN |
| 14.12 | Dist bundles are a known-stale check in `tests/run-all-403.sh` 54 (`run_known`). Revision 2 said they are regenerated; that was wrong for this phase. | file named | PROVEN (corrected) |
| 14.13 | `tests/test-400-job-sentences.cjs` S5 (141-142, 149-157) rejects a rendered job sentence over 40 words, a digit, a quote or a product name. Today's sentence is 36 words. Revision 2's `job_when` gives 44 words with "every idea I have is a fix" and fails. Measured with `renderJob`: "my argument feels muddled or my stuck problem has only fixes" (11 words, 60 bytes) gives a 38-word sentence. | test; `lib/core/job-sentence.cjs`; node run this session | PROVEN (corrected) |
| 14.14 | The same test pins the agent count 18 at lines 192 (S7), 339 (F1 totals) and 400 (F3 regex), and `NEW_AGENTS` at 180. S7 needs exactly 4 job lines and, for an `omitClaudeMd` agent, one `omitClaudeMd: true` line. | test lines | PROVEN |
| 14.15 | `tests/test-403-omit-claudemd.cjs` 35-50 requires `omitClaudeMd: true` on the line right after the last block-list item of `tools`, and before `connector`. | test lines | PROVEN |
| 14.16 | `tests/test-389-seed-structure.cjs` Test 4.8 (160-163) compares teaching and help_jtbd with HEAD; `tests/test-389-share.cjs` Test 9.4 (286-290) compares the whole frontmatter of command and skill with HEAD. Both are red until the frontmatter change is committed. | test lines | PROVEN |
| 14.17 | `tests/test-401-tool-grants.cjs` G3 does not move for a new agent with a `tools` list and no `pending_tool_grants` (round 2 readiness, from `scripts/check-tool-grants.cjs` 38-39). `tests/test-359-prose-budget.cjs` does not read gate.cjs prose. | round 2 readiness | PROVEN by the reviewer |
| 14.18 | `commitReadiness` (decision-audit.cjs 874-902) runs for both `draw_commit` and apply (979, 1038). The test leg at test-407-decision-audit-core.cjs 744-747 checks a fixed list of 8 codes against REFUSAL_CODES; a new reason does not break it. | files named | PROVEN |
| 14.19 | `COMMIT_DECISION_DESCRIPTION` (gate.cjs 1740-1749) lists refusal categories and does not list `about_node_unknown` today. | file named | PROVEN |
| 14.20 | Confirm callers that take any node id outside the two OR-1 doors: `lib/workflow/selector-decisions.cjs` 155-166, `sensor-expert-skill` 246, `lens-engine.cjs` 264, `futures/orchestrator.cjs` 759; `memory-governance-closer` 196 calls `promoteNodeStatus` and has no caller. | round 2 reviews | PROVEN by the reviewers |
| 14.21 | `writeCloseLoop` refuses an opportunity item without `problem` (`invalid_opportunity`, close-loop-writer.cjs 406-410); its SUPPORTS edges carry `review_status 'proposed'` (457-460); `linkOpportunityEvidence` passes none, so its edges land NULL (typed-opportunity.cjs 400-405). It sets `extraProps.artifact_id` (448). | file named | PROVEN |
| 14.22 | `_maybeLogGateOutcome` (gate.cjs 287-319, called at 979) logs the verdict on every general card with a subject, also when the subject is not confirmed. | file named | PROVEN by the reviewer |
| 14.23 | The UserPromptSubmit hook runs `brain-derivation-drain` (`scripts/userprompt-dispatch.cjs` 57), which can start Brain derivation for queued sections with generic handles during a session (`scripts/brain-derivation-drain.cjs` 7-18). | files named | PROVEN |

## 15. Revision 4 additions (round 3)

| # | Fact | Where | Mark |
|---|------|-------|------|
| 15.1 | `withRoomTx` opens `BEGIN IMMEDIATE`, nests without a second BEGIN, and rolls back only on a throw. | room-change-log.cjs 221-236 | PROVEN |
| 15.2 | `writeCloseLoop` never throws; it returns `summary.ok` false. Its SUPPORTS edge failures are not pushed to `failures`. | close-loop-writer.cjs 171-180, 457-461, 488 | PROVEN by the reviewer; 457-461 read this session |
| 15.3 | `commitReadiness` returns ok for `overrideMode` at line 883, before the audit checks. | decision-audit.cjs 874-885 | PROVEN |
| 15.4 | The raise record caps option labels at 200 characters (`CAP_LABEL`, gate-raised.cjs 45); the reader caps again (room-projection.cjs 366). The elicitation title budget is 120 characters (gate-render.cjs 68). | files named | PROVEN |
| 15.5 | `_maybeLogGateOutcome` logs approve and reject (not defer) for an opportunity subject only when the node has a `verification` prop. test-355 Case B rejects a default (`candidate`) fixture and expects one event. | gate.cjs 287-319; test-355 186-214 | PROVEN |
| 15.6 | `gate_render` turns elicitation off for `cause_effect_domain` cards (gate.cjs 1923); an inline elicitation answer consumes the gate and writes no answer row (gate.cjs 2012-2015, reviewer). | gate.cjs | PROVEN (1923); PROVEN by the reviewer (2012-2015) |
| 15.7 | `logMemoryEvent` dedupes only inside a 60-second window. | memory-events.cjs 906-922 | PROVEN by the reviewer |
| 15.8 | Owner card 2026-12-11, label "Use these words": the OR-4 help_jtbd and job_when texts are ruled. | coordinator message | PROVEN |

