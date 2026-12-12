# Phase 408 CONTEXT: the Minto opportunity mode of /mos:structure-argument (SEED-174)

## Source of truth

- Design (reviewed, revision 4, ready for planning; three Goldfish rounds): `docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md` (design commit d9894919c). The planner and every executor read the design, not a conversation.
- Research (revision 4): `docs/designs/2026-12-11-minto-opportunity-mode-RESEARCH.md`. Facts are cited as R<row> (for example R14.4).
- Full agent output JSON: design revision 2 section 3 (`git show bb8e69bef:docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md`, lines 126 to 172). Revision 4 section 3.1 says "as in revision 2". The key lists are copied into "Interfaces" below.
- Seed: `.planning/seeds/SEED-174-opportunity-mode-of-structure-argument-minto-pure-logic.md`.
- Owner method text (the method authority): `.planning/seeds/source/2026-12-11-minto-pyramid-pure-logic-framework.md`, 1392 lines, sha256 `de13e764d85ad52abdeda405505d1ce4c1f0f6b9264c20a2bfc2e894ad72d9de` (PROVEN, sha256sum 2026-12-11). The owner text is not copied into a shipped file. The new reference is a restyled house version, and the artifact records only the sha256.

## A. Owner rulings (LOCKED; a plan implements them and never reopens them)

Design section A, labels verbatim:
- **OR-1 Candidates: "Bank them, close doors".** Candidates are saved through `writeCloseLoop` with a candidate-only option; no third writer; the general card refuses to confirm at lifecycle `candidate` (`opportunity_not_qualified`); the commit door refuses (`about_node_not_qualified`).
- **OR-2 Room read: "Read once, then tag".** One room read before the reasoning, then no tools; every line tagged `reasoning` or `room:<source>`; no number on a `reasoning` line.
- **OR-3 Question card: "One small card"** to confirm or reword the strategic question; then no stop until filing.
- **OR-4 Findability: "Add one help line".** One clause in the command's help and job text; every pin and baseline that moves is listed with measured values.
- **OR-4 wording (card, 2026-12-11, label "Use these words"; RULED).** help_jtbd: "Build a Minto-Pyramid argument from your room's evidence, or map the opportunities around a stuck problem." job_when: "my argument feels muddled or my stuck problem has only fixes".

## B. CTO decisions (LOCKED; design section B)

| Id | Label (verbatim from the design) | Design section |
|----|----------------------------------|----------------|
| CTO-1 | The mode's own steps (S0 to S14) make zero Theo or brain calls. | B.1, 8.1, 10 |
| CTO-2 | v1 files from Claude Code only (core module plus CLI script; the script holds the validator). No new MCP op in v1. | B.1, 9 |
| CTO-3 | The filing write requires an answered gate receipt bound to the exact candidate text (section 5). | B.1, 5 |
| CTO-4 | The pyramid is filed in its own folder `opportunity-bank/<slug>/<slug>.md` | B.1, 4.3 |
| CTO-5 | `fileArtifact` gets `epistemicType: 'hypothesis'`; ... `writeOpportunityNode` gains an optional `epistemic_type` | B.1, 6 |
| CTO-6 | Edges: DERIVED_FROM to `claim:artifact:<id>` and SUPPORTS to each room source node, both `review_status: 'proposed'` | B.1, 6 |
| CTO-7 | The command body reads the base reference only for quick, deep and seed. | B.1, 1, 9 |
| CTO-8 | Next-move card: challenge the assumptions, keep sharpening, stop; plus a fixed line that qualify is not live yet. | B.1, 2 |
| CTO-9 | One filing card per page, merged | B.1, 5.1 |
| CTO-10 | A new sibling agent, `agents/opportunity-pyramid-reasoner.md`. | B.1, 3.1 |
| CTO-11 | Filing card. | B.2, 5.1 |
| CTO-12 | Receipt binding. | B.2, 5.3 |
| CTO-13 | Consumed marker. | B.2, 5.3 |
| CTO-14 | All checks before any write. | B.2, 5.3 |
| CTO-15 | Attempt suffix. | B.2, 5.3 |
| CTO-16 | Identity. | B.2, 4.3 |
| CTO-17 | Indexing. | B.2, 5.3 step 7 |
| CTO-18 | Room sources. | B.2, 2 (S0) |
| CTO-19 | `candidateOnly` contract in section 6 | B.2, 6 |
| CTO-20 | Doors. | B.2, 7 |
| CTO-21 | OR-4 wording for confirmation | B.2, 11.3 |
| CTO-22 | HITL records in full (section 3.2) | B.2, 3.2 |
| CTO-23 | Agent frontmatter in full on the decision-auditor shape (section 3.1). | B.2, 3.1 |
| CTO-24 | Pins: every pin and generated file in section 11.4; dist bundles are not regenerated in this phase. | B.2, 11.4 |
| CTO-25 | One card 2 rule. | B.3, 5.1, 5.2 |
| CTO-26 | Resume path. | B.3, 5.3 step 7 |
| CTO-27 | Rollback. | B.3, 6, 5.3 step 8 |
| CTO-28 | Door 2 placement. | B.3, 7.2 |
| CTO-29 | Implication cap: 100 characters | B.3, 4.2 rule 6 |
| CTO-30 | Attempt order. | B.3, 5.3 step 4 |
| CTO-31 | Door 1 and the outcome log. | B.3, 7.1 |
| CTO-32 | No elicitation for these cards. | B.3, 5.1 |
| CTO-33 | Marker race. | B.3, 5.3 step 8 |

### B.4 CTO note added at planning (main session, 2026-12-11, after the plan check)

- **CTO-6 reading: SUPPORTS edges are per category.** CTO-6 says "SUPPORTS to each room source node"; it is read as "each room source that supports this candidate". For a candidate, `supports_node_ids` and `extraProps.evidence_ids` are the distinct `room:<node_id>` tags of that candidate's own L3 category, in first-seen order; the list is empty when the category has no room tag (the candidate then has its DERIVED_FROM edge only). Reason: a source cited under category A is not evidence for candidate B, and the harvest already ranks this lane high (R5.11). The pyramid's own `claim:artifact` node keeps SOURCED_FROM to every room source of the record (CTO-17, T10). Plan 408-07 implements it (leg L14); plan 408-03 fixes the fixture so record-3 tags its room source in category 1 only.

## C. Requirement ids

| Id | Requirement | Design | Tests | Plan |
|----|-------------|--------|-------|------|
| MOM-01 | `writeOpportunityNode` takes an optional `epistemic_type` (`hypothesis` or `recommendation`, default `recommendation`); another value refuses `invalid_epistemic_type`. | CTO-5, 6 | T18 | 408-01 |
| MOM-02 | `writeCloseLoop` `candidateOnly`: no bank `.md`, mixed payload refused, preflight of every item before the first write, proposed DERIVED_FROM and SUPPORTS edges, every edge failure in `summary.failures`; the default path is unchanged. | OR-1, CTO-6, CTO-19, CTO-27, 6 | T19, writer half of T8 and T9 | 408-01 |
| MOM-03 | Door 1: the general card confirms an opportunity only at lifecycle `qualified`, `explored` or `promoted`; otherwise `opportunity_not_qualified` and no outcome event on approve; a reject is still logged. | OR-1, CTO-20, CTO-31, 7.1 | T16 | 408-02 |
| MOM-04 | Door 2: `openCommitDraft` and `commitReadiness` refuse `about_node_not_qualified`, also in override mode; `commands/commit.md` gains one sentence; the mirror is regenerated. | OR-1, CTO-20, CTO-28, 7.2 | T17 | 408-02 |
| MOM-05 | Gate-side receipt hardening: `gate_raised:` and `opportunity_pyramid_filed:` join `RESERVED_DEDUPE_PREFIXES`; `gate_render` turns elicitation off for gate ids with prefix `opp-pyramid-`; the residual confirm call sites are pinned. | CTO-3, CTO-12, CTO-13, CTO-32, 7.3 | T7 (tool half), T22 | 408-02 |
| MOM-06 | Module `lib/core/opportunity-pyramid.cjs`: record schema, the 10 deterministic checks, agent JSON validation, identity, the artifact renderer, the candidate set, the cards and the answer meaning. | CTO-11, CTO-16, CTO-25, CTO-29, 4, 5.1, 5.2 | T4, T5, T6, T9 (module half), T20 (render half) | 408-03 |
| MOM-07 | Agent `agents/opportunity-pyramid-reasoner.md` with the 3.1 frontmatter and both jobs; every agent pin moves with measured values; Part 11 data regenerated. | CTO-10, CTO-23, 3.1, 11.4 | T12 | 408-04 |
| MOM-08 | Theo at authoring time only: the sidecar `data/minto-opportunity-theo-recipe.json`, the `docs/THEO-CONSUMPTION.md` paragraph, the decision 18 method line in the reference and in the rendered artifact. | CTO-1, 8.2, 8.3 | T20 | 408-03, 408-04, 408-05 |
| MOM-09 | References: the new restyled reference `references/methodology/structure-argument-opportunity.md` and the closing section "Opportunity mode" of the base reference; both prompt routes pinned. | CTO-7, 8.3, 9 | T11 (reference half), T15, T24 | 408-05 |
| MOM-10 | Script `scripts/opportunity-pyramid-run.cjs` subcommands `sources`, `check`, `card`, `render`. | CTO-2, CTO-18, 5.1 | T6 (CLI), T13 (part), T23 (part) | 408-06 |
| MOM-11 | Script subcommand `file`: all checks first, the state-to-refusal map, attempt order, the writes (SUPPORTS per category, B.4), the resume path, the transaction with rollback and the marker race, the receipt; named exports in `views.cjs`. | CTO-3, CTO-6 (B.4), CTO-11 to CTO-17, CTO-25 to CTO-27, CTO-30, CTO-33, 5.3, 5.4 | T2 (script half), T7, T8, T9, T10, T14 | 408-07 |
| MOM-12 | Part 8 proof: zero run-time Theo or Brain calls in the mode; a network canary over all five subcommands; no third writer. | CTO-1, 10 | T11, T13, T23 | 408-06, 408-07, 408-08 |
| MOM-13 | Command surface: fork text, argument, Setup conditions and step 5, the fenced opportunity block (S0 to S14, tool rule, chain-run fence, cards, fixed lines, Desktop chat labels), the Seed line, the generated skill mirror. | CTO-7, CTO-8, CTO-9, CTO-22, OR-2, OR-3, 1, 2, 9 | T1, T2 (block half), T3, T11 (block half) | 408-08 |
| MOM-14 | HITL declaration: 5 stages and the new `hitl_why` in the command, the skill and `data/hitl-shape-backfill.json`. | CTO-22, 3.2 | T21 | 408-08 |
| MOM-15 | OR-4 findability text and every pin, registry and copy that moves with it. | OR-4, CTO-21, 11.3, 11.4 | test-389 pins, test-400 S2 | 408-08 |
| MOM-16 | Phase gate: `tests/run-all-408.sh`, the full sweep with a differential check against the rollback start tag, and a live end-to-end run of the mode on a scratch room. | 13 (P07) | all | 408-09 |

## D. canon_parts

Phase: [3, 7, 8, 9, 11, 12].
- Part 3: the filing choice is a Decision Gate card with a receipt (CTO-3, CTO-11).
- Part 7: reuse of `writeCloseLoop`, `fileArtifact`, `indexFiledArtifact`, `gate_render` and the gate readers; no third writer (T23).
- Part 8: zero run-time Theo or Brain calls; the canary (T13).
- Part 9: only a person confirms; both candidate doors closed (OR-1).
- Part 11: the new agent is born excluded with a reason; the command declares its 5 HITL stages.
- Part 12: no answer, no praise; the isolation label never says "independent".

## E. Plan shape (design section 13, adjusted with reasons)

9 plans in 5 waves. Execution is sequential on one working tree; the waves record the dependency order.

| Wave | Plan | Contents | Depends on |
|------|------|----------|-----------|
| 1 | 408-01 Writers | preflight (checkpoint check, marks nothing; BEFORE baseline of the guards); `epistemic_type`; `candidateOnly` | none |
| 1 | 408-02 Doors and reserved keys | door 1, outcome-log skip, elicitation off; door 2; reserved prefixes; T22; commit.md sentence and mirror | none |
| 1 | 408-03 Module | `lib/core/opportunity-pyramid.cjs` | none |
| 1 | 408-04 Agent and sidecar | the agent, agent pins, Part 11 data, sidecar, THEO-CONSUMPTION | none |
| 1 | 408-05 References | the new reference and the base closing section; T11 (reference half), T15, T24 | none |
| 2 | 408-06 Script, read subcommands | `sources`, `check`, `card`, `render`; canary and static legs for them | 408-03 |
| 3 | 408-07 Script, file subcommand | `views.cjs` named exports; `file`; T7 to T10, T14; canary over `file` | 408-01, 408-02, 408-06 |
| 4 | 408-08 Surface | command block and frontmatter, mirror, backfill, OR-4, registry and UI copy, harness manifest, cross-check legs | 408-03, 408-04, 408-05, 408-07 |
| 5 | 408-09 Gate | `tests/run-all-408.sh`, full sweep with differential check, live end-to-end run | all |

Reasons for the change from the design's 7 plans in 4 waves:
1. The design's P05 (the whole script) is split into 408-06 and 408-07. Reason: context cost. The `file` step alone carries 9 refusal classes, the attempt order, the resume path, the transaction and about 30 test legs (T7 to T10, T14). One plan with all five subcommands exceeds the 50 percent context target.
2. The new reference moves out of the design's P06 (surface) into its own wave 1 plan 408-05. Reason: context cost (a restyled method text of several hundred lines) and it has no code dependency. The surface plan 408-08 runs the cross-check legs that tie the reference, the agent and the module together.
3. Deliberate deviation from design 11.4 (which says "new legs" in test-223-close-loop and test-407-decision-audit-core): the writer legs live in a new file `tests/test-408-writers.cjs`, not in `tests/test-223-close-loop.cjs`. Reason: an unchanged `test-223-close-loop.cjs` that stays green is the T19 proof that the bono path is unchanged, and `run-all-408.sh` discovers 408 legs by the `tests/test-408-*.cjs` list. For the same reason the door 2 legs (T17) live in `tests/test-408-doors.cjs`, and `tests/test-407-decision-audit-core.cjs` stays unchanged and green. `tests/run-all-408.sh` (plan 408-09) lists both `tests/test-408-writers.cjs` and `tests/test-408-doors.cjs`.
4. CTO-32 (elicitation off) is built in 408-02, because `lib/mcp/tools/gate.cjs` is that plan's file; 408-07 proves it end to end.

## F. Rollback

The orchestrator marks the checkpoint before wave 1. No plan marks or closes it.
- Preconditions before the mark (the orchestrator checks them; plan 408-01 Task 1 checks them again; any miss is STATUS BLOCKED): (a) the quick 261211-m7q commits have landed (`.planning/quick/261211-m7q-meeting-flow-live-run-defects/261211-m7q-SUMMARY.md` exists and its commits are on main); (b) `git status --short -- lib commands tests scripts data` prints nothing; (c) `bash scripts/rollback-checkpoint list` shows meeting-flow-live-fixes closed. Reason: no commit of another session may land inside the minto-opportunity-mode range, and no plan may start on a tree with another session's uncommitted edits.
- Mark (orchestrator): `bash scripts/rollback-checkpoint mark minto-opportunity-mode "Phase 408 Minto opportunity mode (SEED-174)" --note "design docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4 (design commit d9894919c)"`.
- Plan 408-01 Task 1 checks that `bash scripts/rollback-checkpoint list` shows `minto-opportunity-mode` open. It marks nothing.
- Close (orchestrator, after verification): `bash scripts/rollback-checkpoint close minto-opportunity-mode`.
- Residual risk: a session other than 261211-m7q that commits on main during this phase lands inside the checkpoint range, and a rollback reverts its commits too. The dry run lists every commit; revert by hand per commit when only this phase must go.

## G. Stated limits (they hold in v1 and are said, not hidden)

1. The receipt binds the candidate text, not a person (CTO-3). Every v1 receipt reads `answered_via: mcp_relayed`; the field records the route and carries no proof. A local writer with a shell can still write raise, answer or marker rows through `navigation.logMemoryEvent`; the reserved prefixes stop forgery over MCP only. `gate_closed:` is not reserved (a denial of service only). `autonomous_safe` stays `true`.
2. v1 files from Claude Code only (CTO-2). The Desktop chat shows the pyramid with its labels and says filing runs from Claude Code. The MCP op is v1.1.
3. Zero run-time Theo calls in S0 to S14 (CTO-1). The recipe was read once at authoring time. Ambient hooks (R14.23) are outside the mode; Part 8 holds for them.
4. Qualify is not live. Candidates wait at lifecycle `candidate`; the next-move card says so in a fixed line (CTO-8).

## H. Out of scope and what waits (design section 14, 8.4, 17)

Out of scope: quick, deep and Seed behaviour beyond the fork text and the Seed line; building qualify; R-B; the decision-auditor and 407 kill-test files; the residual confirm callers of design 7.3 (pinned by T22, not closed); a run-time Theo read (needs a typed Part 8 guard row and hosted Theo, 8.4); the MCP filing op (v1.1); dist bundles; repair of the hand-run room; the stale "ONLY path" comment in qualify-opportunity.cjs; recipe `bias_countered` lines (8.3 note 4).
What waits: the MCP op (v1.1); the run-time recipe read; qualify, which moves candidates forward.
UNVERIFIED and carried into tests (design 17): whether an empty agent `tools` list is honoured (the agent keeps `Read`); F.8 page 2 behaviour (avoided by the 4-option cap); a real run of nested `fileArtifact` plus `indexFiledArtifact` (408-07 runs it); whether any reader other than `listOpportunities` reads `opportunity-bank/` recursively (408-07 T10 and 408-09 sweep).

## I. Hard rules for every plan

1. Read `$HOME/.claude/protocols/agent-interaction-protocol.md` first and follow it. Report with STATUS, CHANGED, VERIFIED, UNVERIFIED, RISKS, NEXT.
2. Work on main only. Do not create a branch. Do not push. Do not release. Plans run one after another on one working tree.
3. Stage named files only (`git add <path>`), never `git add -A` or `git add .`. Add `.planning` files with `git add -f`.
4. Before the first edit of a file, `git status --porcelain -- <file>` prints nothing. If another session left an uncommitted change in it, stop with STATUS BLOCKED and name the file. Never stage another session's edits.
5. Do not edit `agents/decision-auditor.md` (kill-test freeze); `tests/test-407-freeze-pin.cjs` stays green.
6. Guards at the end of each plan: `bash tests/run-all-407.sh`, `bash tests/run-all-261211-j90.sh`, `bash tests/run-all-261211-k2m.sh`, and `bash tests/run-all-261211-m7q.sh` when that file exists. Each ends `FAILED=0`. Save long output to a scratch file and read only the summary and FAIL lines.
7. Known pre-existing reds are recorded, not fixed. A red that the previous plan's AFTER table (or the 408-01 BEFORE table) does not hold is investigated: fix it when this plan caused it; record it as external when a commit of another session caused it.
8. bono and intel-pipeline behaviour is unchanged (T19): `tests/test-223-close-loop.cjs`, `tests/test-223-intel-pipeline.cjs` and `tests/test-261006-0hl-close-loop-cli.cjs` stay green and unedited.
9. No em dash and no en dash in any file you write.
10. Part 8: no room content to Theo or the Brain; zero run-time Theo or Brain calls in the mode.
11. Skill mirrors are generated by `node scripts/build-skill-mirrors.cjs`, never hand-edited. Do not run `scripts/build-dist-bundles.cjs`.
12. No text in lib, scripts, bin or hooks matches the writer-inventory regex `(INSERT( OR [A-Z]+)? INTO|UPDATE|DELETE FROM|REPLACE INTO)\s+"?(nodes|edges)\b` (case-insensitive; `tests/test-369-writer-inventory.cjs` scan arm), also not in a comment.
13. Scripts open room.db through `navigation.openRoomDbForCaller` or `navigation.openRoomDbReadOnlyForCaller` and close with `navigation.closeRoomDbForCaller`, never `room-db.cjs` directly.
14. Quick 261211-m7q changed `lib/core/navigation/typed-claim.cjs`, `lib/mcp/tools/views.cjs`, `lib/mcp/tool-router.cjs`, `lib/core/lazygraph-ops.cjs` and `commands/file-meeting.md`; its commits must land before the phase starts (section F preconditions). A plan that touches or depends on `views.cjs` or `typed-claim.cjs` reads the file at HEAD first (`git show HEAD:<path>`), because 261211-m7q changed it.
15. Line numbers in plans are hints from 0beec41c2. Anchor on quoted text.

## J. Baseline facts (planner, 2026-12-11, HEAD 0beec41c2, working tree with uncommitted 261211-m7q edits)

- `bash tests/run-all-407.sh`: `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` in 1 m 51 s. Known reds: job sentences (S7, F1, signature `framework_statements: 336`), job sentence lib (L6, `336 !== 184`), review lists (V1, V2, `computed framework-statements`), theo ask compose (`# fail 2`). The gate recovery lock flake passed this run. PROVEN.
- `tests/test-223-close-loop.cjs`: passed=45 failed=0. PROVEN.
- Research-planner templates: 12 (`PLANNER_TEMPLATE_IDS.length`). PROVEN.
- `RESERVED_DEDUPE_PREFIXES` today: `gate_answer:`, `decision_audit:`, `decision_audit_override:` (graph.cjs 163); pinned at tests/test-407-door-events.cjs 166. PROVEN.
- Agent count 18; pins at tests/test-400-job-sentences.cjs 180 (NEW_AGENTS), 192 (S7), 339 (F1), 400 (F3); tests/test-400-job-sentence-lib.cjs 279 (`agents 18/18`, not listed in design 11.4); tests/test-400-review-lists.cjs 266 (`'sentences-agents': 18`, not listed in design 11.4). PROVEN.
- `data/harness-manifest.json` holds digests of `data/command-registry.json` and `data/brain-orchestration-projection.json`, so it is regenerated when either moves (not listed in design 11.4). PROVEN.
- `views.cjs` at HEAD already exports `_internal.fileArtifact` and `_internal.indexFiledArtifact` (line 756); the design adds top-level named exports. PROVEN.
- The UI registry copy is refreshed by copying `data/command-registry.json` byte for byte, not by `ui/mindrian-workspace-mod/scripts/sync-assets.cjs`, which would also copy the drifting framework-names pair (precedent: commit ce8b1da68 of 407-10). PROVEN.

## K. Interfaces (shared by the plans; plan 408-03 owns the code, 408-04 and 408-05 copy the key lists)

Record (`schema: "mos.opportunity-pyramid/1"`, design 4.1), top-level keys in this set and no other: `schema`, `topic`, `created`, `room_sources`, `phase0`, `phase1`, `scqa`, `mece`, `pyramid`, `errc`, `characterization`, `transparency`.

Agent job `complication` (revision 2 section 3): keys `job` ("complication"), `worksheet` {`obvious`, `opposite`, `unquestioned_assumption`, `contrarian`, `hidden_tension`, `opportunity_signal`, `synthesis`}, `paradox_type` (change, gap, conflict, hidden, inverse), `conventional_view`, `reframed_view`, `complication` (at most 2 paragraphs).

Agent job `mece` (revision 2 section 3): keys `job` ("mece"), `input_question`, `framework_type` (time, structure, stakeholder, process, impact), `framework_name`, `worksheet` {`first_principles`, `framework_application`, `exhaustiveness`, `exclusivity`, `abstraction`, `refinement`, `alternative`, `final`}, `categories` (2 to 5 of {`name`, `scope`, `rationale`, `key_questions` (string list)}), `validation` {`me` {`verdict` pass or fail, `pairs` [{`a`, `b`, `distinct_because`}]}, `ce` {`verdict`, `coverage` [{`element`, `category`}], `gaps` (string list)}, `level` {`verdict`, `levels` [{`category`, `level` strategic, tactical or operational}]}}, `alternatives` [{`framework`, `categories` (string list), `rejected_because`}].

Script CLI (`scripts/opportunity-pyramid-run.cjs`): stdout is JSON only; exit 0 ok, 1 usage, 2 refusal or failed check (`{ok:false, reason, ...}`). Subcommands: `sources --room DIR --files F...`, `check --record F`, `card --record F --card 1|2 --attempt N`, `render --record F`, `file --room DIR --record F --gate G1 [--gate G2]`. The module exports `run(argv, deps)` (async, returns `{code, json}`) and calls `process.exit` only under `require.main === module`.
