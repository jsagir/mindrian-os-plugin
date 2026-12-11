# SEED-174 design: the opportunity mode of /mos:structure-argument (revision 4, ready for planning)

Elephant step of the EGM method. All revisions are dated 2026-12-11. Revision 2 applied owner rulings OR-1 to OR-4 and resolved round 1 of the Goldfish review. Revision 3 resolved round 2, added CTO-11 to CTO-24 and recorded the Theo recipe read. Revision 4 resolves round 3 (sections 4 to 7; 1 Blocker, 4 Majors, 6 Minors, 1 nit; section 18), adds CTO-25 to CTO-33 and records the owner's OR-4 wording ruling. Design only: nothing in code, commands or skills changes with this file.

Facts are numbered as in `docs/designs/2026-12-11-minto-opportunity-mode-RESEARCH.md` revision 3 (for example R14.4 = research row 14.4).

Tags: **[OWNER]** owner text or ruling; **[CTO]** technical decision of the main session; **[DESIGN]** a choice of this file; **[HOUSE]** a standing house rule. Marks: PROVEN, ASSUMED, UNVERIFIED.

---

## A. Owner rulings (card, 2026-12-11; locked)

- **OR-1 Candidates: "Bank them, close doors".** Candidates are saved as real opportunity candidates linked to their pyramid, through the writer `/mos:bono` already uses (`writeCloseLoop`), with a candidate-only option. No third writer. The general gate card must not confirm an opportunity at lifecycle `candidate` (reason `opportunity_not_qualified`); the commit door must refuse it as its about node (reason `about_node_not_qualified`).
- **OR-2 Room read: "Read once, then tag".** One room read before the reasoning, then no tools; every line tagged `reasoning` or `room:<source>`; no number on a `reasoning` line.
- **OR-3 Question card: "One small card"** to confirm or reword the strategic question; then no stop until filing.
- **OR-4 Findability: "Add one help line".** One clause in the command's help and job text; every pin and baseline that moves is listed with measured values.
- **OR-4 wording (card, 2026-12-11, label "Use these words"; RULED).** help_jtbd: "Build a Minto-Pyramid argument from your room's evidence, or map the opportunities around a stuck problem." job_when: "my argument feels muddled or my stuck problem has only fixes".

## B. CTO decisions

### B.1 Kept from revision 2 (wording updated where round 2 required it)

| Id | Decision | Evidence |
|----|----------|----------|
| CTO-1 | **The mode's own steps (S0 to S14) make zero Theo or brain calls.** The ban runs to the end of S14; the block tells the model not to call `brain_*`, `suggest_next` or any Theo tool before the next-move card is answered. Ambient hooks are outside the mode: the UserPromptSubmit hook can start Brain derivation with generic section handles during the same session (R14.23); Part 8 holds for those calls, and this design does not claim them. The sidecar is filled at authoring time from the recipe read (section 8). | R14.1, R14.23, R9.2. Round 2: design M4. |
| CTO-2 | v1 files from Claude Code only (core module plus CLI script; the script holds the validator). No new MCP op in v1. The Desktop chat shows the pyramid with its labels and says filing runs from Claude Code. The MCP op is v1.1. | R6.1, R6.7. |
| CTO-3 | **The filing write requires an answered gate receipt bound to the exact candidate text (section 5).** The receipt proves that the card was drawn with these candidates and answered approve. **It does not prove that a person answered:** a model relay is recorded `answered_via: mcp_relayed` (R14.8), and a model in a chain can draw and answer the card itself. No readable "chain run is active" signal exists (R14.9), so no chain check is added; the residual is stated here, and the receipt and every candidate record `gate_answered_via`. **In v1 every receipt reads `mcp_relayed`** (the CLI AskUserQuestion rung is a relay, R14.8), so the field records the route and carries no proof. The reserved dedupe prefixes (CTO-12, CTO-13) stop forgery over MCP only; a local writer with a shell (the CLI model included) can still write raise, answer or marker rows through `navigation.logMemoryEvent` directly (graph.cjs 160-162 names this residual; tests/test-369-gate-mirror-shell.cjs 358 writes that way). `gate_closed:` is not reserved, so a client can make an unanswered gate read closed (a denial of service only). `autonomous_safe` stays `true`. | R14.8, R14.9. Round 2: design M1, readiness M3. |
| CTO-4 | The pyramid is filed in its own folder `opportunity-bank/<slug>/<slug>.md`; `listOpportunities` lists only top-level `.md` entries. | R6.9, R6.10. |
| CTO-5 | `fileArtifact` gets `epistemicType: 'hypothesis'`; the Artifact node stays `observation`; `writeOpportunityNode` gains an optional `epistemic_type` (`hypothesis` or `recommendation`, default unchanged). | R6.11, R6.12, R6.3. |
| CTO-6 | Edges: DERIVED_FROM to `claim:artifact:<id>` and SUPPORTS to each room source node, both `review_status: 'proposed'` (the D-02 rule of close-loop), in the filing transaction; refusals when a target is missing; `candidate_exists` on a rerun. | R6.4, R14.21. |
| CTO-7 | The command body reads the base reference only for quick, deep and seed. The opportunity block is fenced and tells the model to ignore the quick, deep and Seed instructions. Prompt routes: the `methodology` tool serves the base reference by command name and does not offer the mode in v1; the `run-methodology` prompt can load `structure-argument-opportunity` by name (R14.10), and that is allowed: it runs as the Desktop chat case (no filing). Both routes are pinned by tests. | R3.9, R3.22, R14.10. Round 2: design M3. |
| CTO-8 | Next-move card: challenge the assumptions, keep sharpening, stop; plus a fixed line that qualify is not live yet. | R5.7. |
| CTO-9 | One filing card per page, merged (candidates plus "pyramid only" plus "file nothing"), batched when the candidates do not fit (CTO-11). | R14.2. |
| CTO-10 | A new sibling agent, `agents/opportunity-pyramid-reasoner.md`. | R11. |

### B.2 Added in revision 3

| Id | Decision | Evidence |
|----|----------|----------|
| CTO-11 | **Filing card.** Options: candidates, `pyramid-only` (label "File the pyramid", CTO-25), and one non-approving option `file-nothing`. `approving` = the candidate ids plus `pyramid-only`. A card holds at most 4 options, the F.8 page size (`MAX_TOGGLE_N = 4`, shape-f8-renderer.cjs 40), because the AskUserQuestion rung shows page 1 only and page 2 behaviour is not stated (R14.2). Card 1: candidates 1 and 2, `pyramid-only`, `file-nothing`. When there are 3 to 5 candidates, card 2 holds candidates 3 to 5 and the non-approving `skip-these`; it is drawn and required after any approve on card 1 (CTO-25). A mixed answer is defined in 5.2. | R14.2, R14.3. Round 2: design B1, readiness B1, readiness M6. |
| CTO-12 | **Receipt binding.** Option ids carry a hash of the candidate name: `cand-<n>-<first 8 hex of sha256(name)>`. The script checks the chosen ids from the answer anchor against the recomputed ids, and the raised option labels against the candidate names. `gate_raised:` joins `RESERVED_DEDUPE_PREFIXES`, because an event_type filter cannot separate a forged row: `gate_raised` rows and public `memory_event` rows share event_type `mcp_client_event_logged` (R14.4). | R14.4, R14.5. Round 2: design B2. |
| CTO-13 | **Consumed marker.** The filing transaction writes one memory_event with dedupe key `opportunity_pyramid_filed:<record_sha256>`; that prefix also joins `RESERVED_DEDUPE_PREFIXES`. A record with a marker refuses `gate_already_used`. | R14.5 (an answered gate never expires). Round 2: design m5, readiness M2. |
| CTO-14 | **All checks before any write.** The `file` step computes slug, path, artifact id, node ids and the gate verdict first, and writes nothing until every check passes (section 5.4). | Round 2: design M2, readiness M2. |
| CTO-15 | **Attempt suffix.** Gate id `opp-pyramid-<record12>-c<card>-a<attempt>`. After a reject, a defer, a mixed answer or an expiry, the model draws the card again with the next attempt number. For each card the highest attempt that has a raise record counts; an older attempt named on the command line refuses `gate_superseded`; card 2 must have been raised after the card 1 attempt that is used (CTO-30). | gate.cjs 1876-1878 (`gate_id_answered`). Round 2: readiness M2. |
| CTO-16 | **Identity.** Slug, H1, `created`, `record_sha256` and `sessionId` rules in section 4.3; the validator refuses duplicate L2 implication names. | R14.6; typed-opportunity.cjs 133-141. Round 2: design M2, M6; readiness M4. |
| CTO-17 | **Indexing.** The script files through exported `fileArtifact` plus exported `indexFiledArtifact` and requires `graph_index.ok`. The parameter is `evidenceNodeIds`. | R14.6. Round 2: readiness M1, design m6. |
| CTO-18 | **Room sources.** S0 runs `opportunity-pyramid-run.cjs sources --room DIR --files ...`, which returns `getArtifactId` node ids and refuses a file with no node row. This is the one tool step allowed in S0 besides reads. | R14.7. Round 2: design M5, readiness M5. |
| CTO-19 | **`candidateOnly` contract** in section 6: `problem` filled from the candidate name; edges `proposed`; mixed payloads refused. | R14.21. Round 2: design M6, readiness M4. |
| CTO-20 | **Doors.** Door 1 reads `properties` and confirms an opportunity only at lifecycle `qualified`, `explored` or `promoted`; it skips the outcome log for an unconfirmed opportunity. Door 2 checks in `openCommitDraft` and in `commitReadiness`. Other confirm callers are a stated residual with a pinned call-site test. The commit tool description and the MCP wire snapshots do not move. | R14.18-R14.22. Round 2: design m1-m4, m7; readiness minors. |
| CTO-21 | **OR-4 wording** for confirmation: help_jtbd as in revision 2; job_when "my argument feels muddled or my stuck problem has only fixes" (section 11.3). | R14.13. Round 2: readiness B2. |
| CTO-22 | **HITL records** in full (section 3.2); the question and next-move cards are AskUserQuestion cards (no write), the filing card is a `gate_render` card (a receipt is needed). | Round 2: readiness M6. |
| CTO-23 | **Agent frontmatter** in full on the decision-auditor shape (section 3.1). | R14.14, R14.15. Round 2: readiness M8. |
| CTO-24 | **Pins:** every pin and generated file in section 11.4; dist bundles are not regenerated in this phase. | R14.11-R14.17. Round 2: readiness M7. |

### B.3 Added in revision 4

| Id | Decision | Evidence |
|----|----------|----------|
| CTO-25 | **One card 2 rule.** With 3 or more candidates, card 2 is drawn after any approve on card 1 (a candidate or `pyramid-only`) and is required by the `file` step in both cases. `pyramid-only` is relabelled "File the pyramid", because it no longer means "only". | Round 3 B1. |
| CTO-26 | **Resume path.** When the pyramid file is on disk with the same `record_sha256`, the script checks `claim:artifact:<id>` and the Artifact node; it re-runs `fileArtifact` (same content) when the claim node is missing and `indexFiledArtifact` when the Artifact node is missing, and requires both before the candidate step. | views.cjs 476-479 (claim node), 650-663 and 748 (index). Round 3 M1. |
| CTO-27 | **Rollback.** The `candidateOnly` path checks every item before its first write and records every edge failure in `summary.failures`. The script throws inside the `withRoomTx` callback when `summary.ok !== true` or the marker write is not `ok`. | close-loop-writer.cjs 171-180, 457-461, 488; room-change-log.cjs 221-236 (rollback only on a throw). Round 3 M2. |
| CTO-28 | **Door 2 placement.** In `commitReadiness` the about-node lifecycle check runs right after `commit_unknown` and `commit_confirmed_elsewhere`, before the override branch. T17 has an override leg. | decision-audit.cjs 874-885. Round 3 M3. |
| CTO-29 | **Implication cap: 100 characters** (after trim). Reason: the raise record caps an option label at 200 characters on write and on read (gate-raised.cjs 45; room-projection.cjs 366, 393), so any longer label fails the label check; an AskUserQuestion option label is meant to be short, and the elicitation title budget joins labels into 120 characters (gate-render.cjs 68). 100 keeps the label inside every cap with room. The host's own label limit is not stated in code (UNVERIFIED), so the cap is conservative. | Round 3 M4. |
| CTO-30 | **Attempt order.** Highest raised attempt per card counts; `gate_superseded` otherwise; card 2's raise must be newer than the used card 1 attempt's raise (`minted_at`). | room-projection.cjs 385-415 (`minted_at`). Round 3 m1. |
| CTO-31 | **Door 1 and the outcome log.** An approve on an unqualified opportunity is skipped (no confirm, no log). A reject is still logged (rejection is data, decision 13), so test-355 Case B holds. Defer is never logged today (gate.cjs 288). Known skew: on candidates the metric counts rejects and no approves. T16's fixture carries a `verification` prop so that "no outcome event" is tested for the right reason. | gate.cjs 287-319; test-355 186-214. Round 3 m2. |
| CTO-32 | **No elicitation for these cards.** `gate_render` sets `elicitation: false` for a gate id with prefix `opp-pyramid-`, as it does for `cause_effect_domain` (gate.cjs 1923), because an inline elicitation answer consumes the gate and writes no answer row (gate.cjs 2012-2015). | Round 3 m5. |
| CTO-33 | **Marker race.** The consumed marker is checked again as the first statement inside the step 8 transaction (`withRoomTx` opens `BEGIN IMMEDIATE`, room-change-log.cjs 226). | memory-events.cjs 906-922 (60 s dedupe window only). Round 3 m6. |

---

## 0. Fit examination

### 0.1 Fit with the method

1 agree, 3 partial, 4 new, 3 conflict (R10.1). The conflicts are the answer, the prescriptive tail and the filing home. **The mode is a routed sub-product on the Seed pattern. It shares the fork question and the command name, and nothing else.** It holds under the owner's choice when the boundary is physical: the base reference is not read for the mode; the block tells the model to ignore the quick, deep and Seed instructions; T3 checks the whole command body (CTO-7). ASSUMED judgement on PROVEN facts.

The Theo recipe (R14.1) confirms the method shape: its 5 steps map one-to-one onto the owner's phases 0 to 4, and its `never` field says "It never gives the answer and never chooses the action." The owner text stays the authority; the differences are in section 8.3.

### 0.2 Alternative homes

`/mos:bono` is the strongest alternative (it applies the structure-argument pyramid and writes candidates through close-loop, R6.7), but it ends in a conclusion; the mode reuses its writer instead (OR-1). Explore, qualify and opportunities are the wrong stage or job; a separate command is ruled out (R1.1). PROVEN.

### 0.3 Fit with the product

Reuse: `writeCloseLoop`, `fileArtifact` and `indexFiledArtifact`, `gate_render`, `readGateState`, `readRaisedGate`, `readGateAnswerAnchor`. Candidates reach the harvest; qualify is not live; both doors close (OR-1). PROVEN that each part exists.

### 0.4 Fit with the user

Job: "When my problem is stuck and every idea I have is a fix, I want to see the opportunities around it without being told what to do, so that I choose which one to test." ASSUMED. Findability: OR-4.

### 0.5 Fit risks

| Risk | Hold | Mark |
|------|------|------|
| Unsourced confident candidates | `proposed`, `candidate`, `hypothesis`, DERIVED_FROM to the pyramid, closed doors. Known limit: the harvest scores this lane high and classes the lens `leveraging_resources` (R5.11). | [DESIGN] |
| Same-model isolation | Fresh-context agent; the label never says "independent". | [DESIGN] |
| Numbers on reasoning lines | Validator rule (OR-2). | [OWNER] |
| A model files without a person | Residual (CTO-3): the receipt binds the text, not the person; `gate_answered_via` is recorded. | [CTO] |
| A rerun merges two pyramids | Identity rules and all checks before any write (CTO-14, CTO-16). | [CTO] |

### 0.6 Verdict

**Fits with changes** (OR-1 to OR-4, CTO-1 to CTO-24). ASSUMED judgement on PROVEN facts.

---

## 1. Trigger and argument

- Fork text: "Quick pass, deep dive, seed, or opportunity?". It stays an undeclared text question, as today.
- Argument: `/mos:structure-argument opportunity`; a command-body word only, with no research-planner template.
- Seed line "The Seed is the third value of the fork" is rewritten in the command; the skill is regenerated.
- Setup gains step 5, outside the block: "The opportunity mode's script is `${CLAUDE_PLUGIN_ROOT}/scripts/opportunity-pyramid-run.cjs` and its reference is `${CLAUDE_PLUGIN_ROOT}/references/methodology/structure-argument-opportunity.md`; the opportunity block calls them by bare name." The block itself holds no `${CLAUDE_PLUGIN_ROOT}` (R14.11).
- The block holds the text fence "never taken inside a chain run" (as the Seed) and the instruction "Ignore the quick pass, deep dive and Seed instructions in this command."
- Kept verbatim (test-389 3.1, 3.2): "Read `room/STATE.md` for venture context (if exists)" and "Ask: "File this to problem-definition?" before writing.". The mode conditions are added as separate sentences around them.

## 2. Per-step contract

| Step | Input | Output (record field) | Card | Failure and what the navigator sees | Source |
|------|-------|-----------------------|------|--------------------------------------|--------|
| S0 Read | message; when a room is bound: STATE.md, MINTO.md, named sections | `room_sources[] {node_id, label}` from `sources` (CTO-18) | none | room.db busy or missing: no sources, one line says so. A file with no node: it is left out and named. | [OWNER] OR-2 |
| S1 Phase 0 | S0 | `phase0` | none | none | [OWNER] 73-200 |
| S2 Phase 1 | S0, S1 | `phase1` | none | none | [OWNER] 204-357 |
| S3 Situation | S2 | `scqa.situation` | none | none | [OWNER] 368-393 |
| S4 Complication | `scqa.situation` only | `scqa.complication` (agent JSON) | none | dispatch error, timeout or invalid JSON: one retry, then same context with `isolation: same-context` and the reason | [OWNER] 397-452 |
| S5 Question | S3, S4 | `scqa.question`, `scqa.rejected_questions[2]` | none | none | [OWNER] 456-490 |
| S5a Question card | the question and the two rejected | `scqa.question_confirmed` | F.1 AskUserQuestion: keep, alternative 1, alternative 2, reword | one reword round, then no stop until filing | [OWNER] OR-3 |
| S6 MECE | `scqa.question` only | `mece` (agent JSON), `mece.cycles` | none | a fail verdict: new dispatch, at most 3; then a limit line. After the agent returns, the main context compares the result with the Phase 0 candidate frameworks and records it (8.3 note 2). | [OWNER] 573-748 |
| S7 Pyramid | `mece.categories`, S0 | `pyramid.l3`, `l2`, `l1` | none | none | [OWNER] 848-981 |
| S8 Validate | S7 | `pyramid.validation` with `cycles` | none | at most 3 regenerations; then a limit line | [OWNER] 983-1063 |
| S9 Frame | S7 | `errc`, `characterization` | none | none | [OWNER] 1065-1083 |
| S10 Check | the record | check result | none | `check`; fix and rerun at most 3 times; then show the pyramid with the failures and offer no filing | [CTO] CTO-2 |
| S11 Show | the record | the pyramid via `render`, with the method line (8.2) | none | none | [HOUSE] |
| S12 File card(s) | the record, a bound room | card 1, and card 2 when needed | F.8 `gate_render` (CTO-11) | no room: skip and say nothing can be filed | [CTO] |
| S13 File run | the answered gate(s) | the receipt | none | refusals in 5.4, one plain line each | [CTO] |
| S14 Next | none | none | F.1 AskUserQuestion: challenge the assumptions, keep sharpening, stop | fixed line: "The candidates are saved as proposed opportunities. The qualify step is not live yet, so they wait." | [CTO] CTO-8 |

Tool rule: after S0, no Read, Glob, Grep, Bash, web, Brain, Theo, research, room or `suggest_next` tool runs, except the agent dispatch (S4, S6), the cards (S5a, S12, S14) and the script (S10 to S13). The rule ends when S14 is answered. [OWNER] OR-2, [CTO] CTO-1.

## 3. Agent and HITL records

### 3.1 Agent `agents/opportunity-pyramid-reasoner.md`

Frontmatter, in this order (the `agents/decision-auditor.md` 1-31 shape; R14.14, R14.15):

```yaml
---
name: opportunity-pyramid-reasoner
description: Fill one worksheet of the opportunity pyramid (the Complication or the categories) from one input and return one JSON record. Never writes, fetches or asks.
model: inherit
color: yellow
tools:
  - Read
omitClaudeMd: true
# (comment block: new sibling agent; why Read only; why excluded)
connector:
  excluded: true
  reason: "Dispatched only by the opportunity mode of structure-argument for two isolated steps; it is never a problem-state-triggered reach, it returns structured data only and it never reaches a Decision-Gate fork, so it is exempt from an hitl_shape declaration (Canon Part 11 render-only or pure-capability exemption)."
layer: harness
layer_why: "A fixed fresh-context step that the opportunity mode runs twice; it adds no methodology of its own and runs no loop."
job_when: "an opportunity pyramid needs its complication or its categories from a fresh context"
job_want: "to reason from one stated input and return one structured record"
job_so: "keep each step free of the reasoning that came before"
job_sentence_status: "provisional"
---
```

- Description: 157 bytes as built (161 in the first draft); the plan measures it with `node tests/test-400-description-budget.cjs --measure agents/opportunity-pyramid-reasoner.md` for `description-bytes-additions.json`.
- Job sentence rendered by `renderJob`: 40 words, no digit, quote or product name, slots valid (measured this session). PROVEN.
- No `pending_tool_grants` (test-401 G3 refuses a pending agent, R14.17).
- `tools`: a block list with `Read`, as decision-auditor. The agent needs no tool; whether an empty list is honoured is host behaviour and UNVERIFIED. Residual: with Read, the agent could read room files, which breaks "question only" isolation. The prompt states the input is quoted data and the agent must not read files.
- Output schemas: as in revision 2 (job `complication`: seven worksheet rows under the key `worksheet`, `paradox_type` enum change, gap, conflict, hidden, inverse, `conventional_view`, `reframed_view`, `complication`; job `mece`: `input_question`, `framework_type` enum time, structure, stakeholder, process, impact, `framework_name`, eight worksheet rows under the key `worksheet`, 2 to 5 `categories {name, scope, rationale, key_questions[]}`, `validation {me, ce, level}` with pass or fail verdicts, `alternatives[]`). The full JSON is in the new reference.

### 3.2 HITL stages

Command and skill frontmatter (`hitl_stages`, 5 stages; the first 3 unchanged):

```yaml
hitl_stages:
  - stage: "pyramid build"
    shapes: ["F.9"]
    mode: "ordered"
  - stage: "seed evidence card"
    shapes: ["F.0"]
    mode: "gate"
  - stage: "decide"
    shapes: ["F.1"]
    mode: "gate"
  - stage: "opportunity question"
    shapes: ["F.1"]
    mode: "gate"
  - stage: "opportunity filing"
    shapes: ["F.8"]
    mode: "gate"
hitl_why: "The Minto pyramid is built top-down in a fixed order where each level needs the last, the Seed looks outside only after the person says yes on an F.0 evidence card, the opportunity mode asks the person to confirm its question on an F.1 card and to choose what to file on an F.8 card, and the person picks the next move on an F.1 card."
```

`data/hitl-shape-backfill.json` (the command entry at line 130) gets the same 5 stages and the same `hitl_why`.

Renderers: S5a and S14 are AskUserQuestion cards under the command's firing block, composed like `renderShapeF1`; they write nothing, so they need no receipt. S12 is a `gate_render` card (`kind: general`, `select_mode: multi`) on the F.8 envelope (gate-render.cjs 555), because the write needs a receipt. The next-move card uses the existing "decide" stage.

## 4. The record, the validator and the artifact

### 4.1 Record schema (`schema: "mos.opportunity-pyramid/1"`)

| Field | Type |
|-------|------|
| `schema` | the constant |
| `topic` | string, 3 to 120 characters |
| `created` | `YYYY-MM-DD` |
| `room_sources[]` | `{node_id: string, label: string}`, 0 to 20 |
| `phase0` | `{explicit_request, implicit_need, success_state: string; domains[]: {name, role: primary, adjacent or peripheral, confidence: high, medium or low}; complexity: simple, moderate or complex; candidate_frameworks[2..3]: {name, type: time, structure, stakeholder, process or impact, why, weakness}; constraints[]: {constraint, reframe}}` |
| `phase1` | `{stated: {goals[], constraints[], history, stakeholders[], prior_attempts[], tone}; assumptions[]: {text, validity: yes, no or partly, if_false}; stakeholders: {direct[], indirect[], hidden[]} each {name, interest}; baseline: {high[], medium[], low[], gaps[]}; synthesis: {situation_inputs, complication_signals[], question_direction}}` |
| `scqa` | `{situation: string; complication: agent JSON; question: string; rejected_questions[2]: {text, why}; question_confirmed: kept, alternative or reworded}` |
| `mece` | agent JSON plus `cycles` 1 to 3 and `phase0_comparison: string` |
| `pyramid` | `{l1: {text, transforms_because}; l2[]: {category, insight, implication}; l3[]: {category, points[2..4]: {text, tag, suggests}}; validation: {vertical, horizontal, ordering, scqa_alignment: pass or fail; cycles 1 to 3}}` |
| `errc` | `{eliminate, reduce, raise, create: string}` |
| `characterization` | `{type: market gap, capability leverage or paradigm shift; value: efficiency, differentiation or innovation; position: first mover, fast follower or niche}` |
| `transparency` | `{isolation: agent or same-context; isolation_reason: string or null; decisions[], assumptions[], limits[]: string}` |

### 4.2 Deterministic checks (`lib/core/opportunity-pyramid.cjs`)

1. Schema shape, types and enums (4.1).
2. No-answer lexicon, closed, case-insensitive, over every string of the record: "we recommend", "i recommend", "you should", "you must", "the answer is", "the best option", "the right choice", "our recommendation", "next steps", "action plan", "owner:", "deadline". [OWNER] 494-506.
3. Tags: every `l3.points[].tag` is `reasoning` or `room:<node_id>`; the id is in `room_sources`.
4. Digit rule: no character 0-9 in `text` or `suggests` of an L3 point tagged `reasoning`, and none in any `l2` or `l1` string. [OWNER] OR-2.
5. Counts: categories 2 to 5; `l2` count and `l3` group count equal the category count; 2 to 4 points per category.
6. Candidate name = the L2 `implication` after trim; this one string is used for the option hash, the option label, `problem`, `name` and `OPPORTUNITY_NODE_ID`. Names are distinct, each is 1 to 100 characters (CTO-29), and no two names give the same `OPPORTUNITY_NODE_ID` for the record's `sessionId` (a 32-bit non-crypto hash, typed-opportunity.cjs 133-141). [CTO] CTO-16, CTO-29.
7. Cycles: each 1 to 3; a fail verdict at cycle 3 requires at least one `limits` line.
8. Style: no em dash, en dash, emoji or box-drawing character in any string.
9. `mece.input_question` equals `scqa.question`.
10. `topic` holds no control character (U+0000 to U+001F, U+007F), so the H1 is one line (artifact-id.cjs 36).

ME, CE, horizontal, ordering and SCQA alignment are model judgements; only their recorded verdicts and cycle counts are checked.

### 4.3 Identity

- `record_sha256`: sha256 hex of the canonical JSON of the whole record (keys sorted at every level, no whitespace, UTF-8, arrays in order).
- `slug`: the topic lowercased, every run of characters outside `a-z0-9` replaced by one hyphen, trimmed of hyphens, cut to 40 characters, trimmed of hyphens again; an empty stem becomes `pyramid`; then `-` plus the first 12 hex of `record_sha256`.
- Path: `opportunity-bank/<slug>/<slug>.md`.
- H1: `# Opportunity pyramid: <topic>`.
- Frontmatter holds `created: <record.created>` and `record_sha256: <64 hex>`, and no `artifact_id`; `injectArtifactId` stamps it from room name, folder `<slug>`, the H1 and `created` (R14.6). The script precomputes this id with `computeArtifactId` and refuses `artifact_id_mismatch` when the id that `fileArtifact` returns differs (injection failed and the fallback used section and today's date, views.cjs 432-437).
- Candidate `sessionId`: `pyramid-` plus the first 16 hex of `record_sha256`.

### 4.4 Artifact

Rendered by the script from the record in house style. Frontmatter: `type: opportunity-pyramid`, `methodology: structure-argument`, `mode: opportunity`, `status: hypothesis`, `created`, `record_sha256`, `isolation`, `mece_cycles`, `pyramid_cycles`, `evidence_basis: reasoning` or `reasoning+room`, `method_source: method-text`, `theo_recipe: minto-opportunity-pyramid@1 (authoring check)`, `owner_text_sha256: de13e764d85ad52abdeda405505d1ce4c1f0f6b9264c20a2bfc2e894ad72d9de`. Body in owner order, with the method line (8.2).

## 5. Filing

### 5.1 The cards

`card --record F --card 1|2 --attempt N` prints the `gate_render` arguments:
- `gate_id`: `opp-pyramid-<first 12 hex of record_sha256>-c<card>-a<N>`.
- Candidates: one per L2 category in order; L1 is not a candidate. Option `{id: "cand-<n>-<8 hex of sha256(name)>", label: <the L2 implication>}`.
- Card 1: candidates 1 and 2 (or 1), `{id: "pyramid-only", label: "File the pyramid"}`, `{id: "file-nothing", label: "File nothing"}`. `approving`: the candidate ids and `pyramid-only`.
- Card 2 (when there are 3 to 5 candidates; drawn after any approve on card 1, CTO-25): candidates 3 to 5 and `{id: "skip-these", label: "Skip these"}`. `approving`: those candidate ids.
- `gate_render` turns elicitation off for these cards (CTO-32).
- `kind: general`, `select_mode: multi`, no `subject_node_id`, a header "Choose what to file from this opportunity pyramid".

### 5.2 Meaning of an answer

| Answer | Effect |
|--------|--------|
| Card 1 approve with candidate ids (with or without `pyramid-only`) | the pyramid and those candidates; with 3 or more candidates, card 2 follows |
| Card 1 approve with only `pyramid-only` | the pyramid; with 3 or more candidates, card 2 follows, so the person can add candidates 3 to 5 |
| Card 1 reject or defer (names `file-nothing`, the gate rule R14.3) | nothing |
| Card 1 approve that names `file-nothing` with an approving id | refusal `gate_mixed_answer`; draw again with the next attempt |
| Card 2 approve with candidate ids | those candidates are added |
| Card 2 reject or defer (names `skip-these`) | card 2 adds nothing |
| Card 2 approve that names `skip-these` with an approving id | `gate_mixed_answer` |

### 5.3 The run: `file --room DIR --record F --gate G1 [--gate G2]`

All checks first (CTO-14):
1. Deterministic checks (4.2).
2. Identity (4.3); read the target path. If it exists: refuse `pyramid_exists` when its `record_sha256` differs; when equal, mark "pyramid already on disk" and do not rewrite it.
3. Consumed marker `opportunity_pyramid_filed:<record_sha256>`: present means `gate_already_used`.
4. Each gate: id matches `opp-pyramid-<record12>-c<k>-a<N>`; it is the highest raised attempt for its card (`gate_superseded` otherwise); card 2 was raised after the used card 1 attempt (CTO-30); state map (5.4); raised contract (read by `readRaisedGate`; the reserved prefix protects it over MCP only, CTO-3): `kind` general, `select_mode` multi, empty `subject_node_id`, option ids and labels equal the recomputed ones; answer anchor (`readGateAnswerAnchor`): verdict and chosen ids; answer meaning (5.2). With 3 or more candidates, card 2 is required after any approve on card 1 (CTO-25); with fewer, a card 2 is refused (`gate_mismatch`).
5. Room sources: each id exists (`room_source_unknown`).
6. Candidate ids: none exists (`candidate_exists`, with `review_status` and `lifecycle`).

Writes, only after every check passes:
7. Pyramid. When the file is not on disk: `fileArtifact` (`section: opportunity-bank/<slug>`, `epistemicType: 'hypothesis'`, `evidenceNodeIds`: the room source ids); assert the returned `artifact_id` equals the precomputed id (`artifact_id_mismatch`); close the handle; run `indexFiledArtifact`. When the file is on disk with the same `record_sha256` (a resume, CTO-26): if `claim:artifact:<id>` is missing, run `fileArtifact` again with the same content; if the Artifact node is missing, run `indexFiledArtifact`. In both paths require `graph_index.ok` (or an existing Artifact node), the Artifact node and the `claim:artifact:<id>` node before step 8 (`pyramid_index_failed` otherwise; the file stays, and a rerun resumes here).
8. One `navigation.withRoomTx` (`BEGIN IMMEDIATE`). First statement: read the consumed marker again and throw `gate_already_used` if present (CTO-33). Then `writeCloseLoop` with `candidateOnly` (section 6) for the chosen candidates; throw when `summary.ok !== true`. Then the consumed marker through `navigation.logMemoryEvent` (event type `mcp_client_event_logged`, dedupe key `opportunity_pyramid_filed:<record_sha256>`); throw when its result is not `ok`. A throw rolls the whole transaction back (CTO-27); the receipt says "pyramid filed, no candidates" and lists the failures. With `pyramid-only` and no candidates, the transaction holds only the marker check and the marker.
9. Receipt, read back after commit: artifact path and id, each candidate node with `review_status` and `lifecycle`, each edge, `gate_answered_via` of each gate.

### 5.4 State-to-refusal map

| Gate state (R14.5) | Refusal |
|--------------------|---------|
| unknown (no raise, no answer; also an unbound MCP session) | `gate_required` (hint: bind the room, draw the card) |
| open | `gate_not_answered` |
| closed | `gate_closed` |
| expired (unanswered past 30 minutes) | `gate_expired` |
| answered, verdict reject or defer on card 1 | `gate_not_approved` |
| answered, mixed (5.2) | `gate_mixed_answer` |
| answered, ids, labels, kind, mode or subject differ | `gate_mismatch` |
| consumed marker present | `gate_already_used` |
| answered, a newer attempt exists, or card 2 is older than the used card 1 | `gate_superseded` |

Other refusals: `check_failed`, `pyramid_exists`, `room_source_unknown`, `candidate_exists`, `pyramid_index_failed`, `artifact_id_mismatch`, `room_db_open_failed`. Each before step 7 writes nothing. An answered gate never expires (R14.5); replay is stopped by the consumed marker. A filed record cannot be filed again; adding candidates later needs a changed record (new hash, new folder). [DESIGN]

## 6. `writeCloseLoop` `candidateOnly` contract (OR-1, CTO-19)

- Default `false`: bono and intel-pipeline are unchanged (T19).
- With `candidateOnly: true` the payload may hold only `opportunities[]`; any of `claims`, `conclusion`, `knowns`, `unknowns`, `killed`, `relations`, `priorConclusionId` refuses `candidate_only_mixed_payload` before any write.
- Each item: `name` (the L2 implication), `problem` (set equal to `name`; the field stays required), `derived_from` (the `claim:artifact` id), `supports_node_ids[]`, `section`, `extraProps`.
- Preflight over ALL items before the first write (CTO-27): refuse `pyramid_source_missing` or `room_source_unknown` for a missing target, and `candidate_exists` when `OPPORTUNITY_NODE_ID(sessionId, name)` has a row; any refusal returns `summary.ok: false` with nothing written. Then per item: skip the bank `.md`; `writeOpportunityNode` with `lifecycle: 'candidate'`, `epistemic_type: 'hypothesis'`, `extraProps`; DERIVED_FROM and SUPPORTS through `writeEdge` with `review_status: 'proposed'` and properties `{relation, opportunity_node}` (the `linkOpportunityEvidence` shape and the D-04 types, written through `writeEdge` because `linkOpportunityEvidence` passes no review status, R14.21). Every edge failure is pushed to `summary.failures` (the bono path drops SUPPORTS failures today, close-loop-writer.cjs 457-461; that path is unchanged).
- `extraProps`: `pipeline: "structure-argument"`, `run_id`, `pyramid_artifact_id`, `record_sha256`, `mece_category`, `evidence_ids`, `engine_mode: "navigator"`, `posture: "hypothesis"`, `isolation`, `gate_answered_via`. The writer's own `artifact_id` key (close-loop-writer.cjs 448, the bank cross-reference) is not set in this mode; `pyramid_artifact_id` carries the link.
- No `lens`. The caller owns the transaction.

`writeOpportunityNode` gains an optional `epistemic_type` (`hypothesis` or `recommendation`, default `recommendation`); another value refuses `invalid_epistemic_type`.

No third writer: a static test checks that `lib/core/opportunity-pyramid.cjs` and the script never call `writeOpportunityNode`, `linkOpportunityEvidence` or `writeEdge` themselves (T23).

## 7. Doors (OR-1, CTO-20)

### 7.1 General card

`_promoteCardSubject` (gate.cjs 208-264) selects `properties` too. For an `opportunity` row it confirms only when `lifecycle` is `qualified`, `explored` or `promoted`; otherwise (candidate, parked, retired, missing or unreadable) it returns `subject_skip_reason: 'opportunity_not_qualified'`. For that skip, `_maybeLogGateOutcome` logs nothing on approve. A reject is still logged and a defer is never logged (CTO-31), so test-355 Case B (a reject on a default `candidate` fixture) holds. Pins: test-355 Case A and test-365 G6 fixtures move to `lifecycle: 'qualified'`; new Case F (candidate stays `proposed`, no outcome event; the fixture carries a `verification` prop, gate.cjs 307).

### 7.2 Commit door

`openCommitDraft` (decision-audit.cjs 669-679) and `commitReadiness` (874-902) refuse `about_node_not_qualified` when the about node is an `opportunity` whose lifecycle is not `qualified`, `explored` or `promoted`. In `commitReadiness` the check runs right after `commit_unknown` and `commit_confirmed_elsewhere` and before the override branch at line 883 (CTO-28), so an override cannot commit to a candidate. The readiness check covers drafts opened before the upgrade (draw, apply and the answer-time call at gate.cjs 1044 all use it, R14.18). The reason is an input-class refusal, not an audit outcome, so the 9 frozen REFUSAL_CODES and the agent file do not change. `COMMIT_DECISION_DESCRIPTION` does not list `about_node_unknown` today and does not list the new reason either, so the tool description and the MCP wire snapshots do not move (R14.19). `commands/commit.md` Step 1 gains: "An opportunity that is still a candidate cannot be committed to; qualify it first." `skills/commit/SKILL.md` is regenerated (R14.11).

### 7.3 Residual confirm routes

Other `confirmNode` callers take any node id: `selector-decisions.cjs` 155-166, `sensor-expert-skill` 246, `lens-engine.cjs` 264, `futures/orchestrator.cjs` 759; `memory-governance-closer` 196 calls `promoteNodeStatus` and has no caller (R14.20). They are not closed in this phase. Test T22 pins the full list of `confirmNode` and `promoteNodeStatus` call sites in `lib/`, so a new caller fails the test and must be reviewed; it also asserts that `qualifyCandidate` and the general card are the only routes that name an `opportunity`. `/mos:eureka` F.8, the research planner and bono do not confirm through a card (round 2 design m4), so no shipped flow changes.

## 8. Theo

### 8.1 Run time

Zero Theo or brain calls in S0 to S14 (CTO-1).

### 8.2 Authoring time and the method line

- The sidecar `data/minto-opportunity-theo-recipe.json` follows the 407 pattern and is filled from the read of R14.1: `recipe_id: "minto-opportunity-pyramid"`, `recipe_version: 1`, `read_at: "2026-12-11T13:35:56.423Z"`, `status: "cited"`, plus `_comment`, `surface: "structure-argument opportunity mode"` (the 407 key is `agent`; this sidecar cites a mode, not an agent, so the key is changed on purpose) and `note` (local build read; hosted Theo does not serve it yet; owner text is the authority).
- At authoring time the new reference is checked against the 5 recipe steps; the differences are in 8.3.
- Method line: the mode shows the existing decision 18 line on every run: "These steps come from the MindrianOS method text, not from Theo this time." It fits: at run time the steps come from the method text and Theo is not called. No new fixed sentence. [OWNER] decision 18.
- `docs/THEO-CONSUMPTION.md` gains one paragraph next to line 78 naming this sidecar.

### 8.3 Owner text against recipe v1 (design notes; the owner text decides)

1. Recipe step 2 transition: "If not, pause for the missing input." The owner text records gaps and goes on; OR-3 allows no stop. The mode records gaps and does not pause.
2. Recipe step 4: generate from the question alone, then compare with the candidate lenses. The owner text gives the MECE step the question only and also picks a framework from the Phase 0 candidates. The mode does both in order: the agent generates from the question; the main context compares with Phase 0 and records `mece.phase0_comparison`.
3. Recipe step 3 cites SCQA at tier `general`; the other steps cite corpus frameworks. Tiers are not shown at run time (no call).
4. Recipe `bias_countered` lines (human and machine biases per step) are not in the owner text. They are not added in v1.
5. Recipe step 5 output omits the quality checklist and the full Phase 0 and 1 blocks; the owner template keeps them, and the artifact keeps them.
6. Agreement: no answer ("Omit the Answer slot"), isolation for the complication and the categories, at most 3 revisions then the best attempt.

### 8.4 Later phase

A run-time recipe read needs a typed Part 8 guard row for the recipe id (the hook blocked a non-handle name, R4.4) and the hosted Theo to serve the tool. Not in v1.

## 9. Three surfaces

| Surface | What happens |
|---------|--------------|
| Claude Code CLI | Full mode. |
| Desktop Code tab, local | Same as the CLI. A cloud session has no room: pyramid shown, nothing filed. |
| Desktop chat | The skill block is complete in short form: the five phases, the no-answer rule, the tag and digit rules, the two isolation points run in the same context, the question card, the method line. The chat has no reference file unless it is loaded through the `run-methodology` prompt by name (R14.10); either way it files nothing. Labels: "The Complication and the categories were reasoned in this conversation, not by a separate fresh reader." and "This pyramid was not checked by the validator." It says filing runs from Claude Code. |

## 10. Part 8 proof obligations

1. The mode's own steps make zero Theo or brain calls (CTO-1): a static test over the opportunity block and the new reference (T11) and the S0-to-S14 tool rule in the block text (T3).
2. The agent declares no network tool (T12).
3. The script makes no network call: a canary stubs `globalThis.fetch` and spies on `net`, `tls`, `http`, `https`, `dns` and `child_process` during `sources`, `check`, `card`, `render` and `file` (T13). A require-graph test is not possible: `navigation.cjs` loads `brain-client.cjs` at require time (R6.14).
4. Ambient hooks may call the Brain with generic handles in the same session (R14.23); that is outside the mode and Part 8 holds for it.

## 11. Files, pins and generated files

### 11.1 New files

`references/methodology/structure-argument-opportunity.md`; `agents/opportunity-pyramid-reasoner.md`; `lib/core/opportunity-pyramid.cjs`; `scripts/opportunity-pyramid-run.cjs` (`sources`, `check`, `card`, `render`, `file`); `data/minto-opportunity-theo-recipe.json`; `tests/test-<phase>-*.cjs`; `tests/run-all-<phase>.sh`.

### 11.2 Changed files

| Path | Change |
|------|--------|
| `commands/structure-argument.md` | fork text, Setup step 1 condition and step 5, mode conditions, the fenced block, Seed line, 5 stages and `hitl_why`, help_jtbd and job_when (OR-4). Description, teaching, connector, `produces`, `frameworks`, `autonomous_safe` and `pending_tool_grants` unchanged. |
| `skills/structure-argument/SKILL.md` | regenerated by `scripts/build-skill-mirrors.cjs`; never hand-edited. |
| `references/methodology/structure-argument.md` | closing section "Opportunity mode". |
| `lib/core/close-loop-writer.cjs` | `candidateOnly` (section 6). |
| `lib/core/navigation/typed-opportunity.cjs` | optional `epistemic_type`. |
| `lib/mcp/tools/gate.cjs` | door 1, the outcome-log skip on approve, elicitation off for `opp-pyramid-` cards (CTO-32). |
| `lib/core/navigation/decision-audit.cjs` | door 2 in two places. |
| `lib/mcp/tools/graph.cjs` | `RESERVED_DEDUPE_PREFIXES` adds `gate_raised:` and `opportunity_pyramid_filed:`. |
| `lib/mcp/tools/views.cjs` | named exports `fileArtifact` and `indexFiledArtifact`. |
| `commands/commit.md`, `skills/commit/SKILL.md` | one sentence; mirror regenerated. |
| `data/hitl-shape-backfill.json` | 5 stages and the new `hitl_why`. |
| `docs/THEO-CONSUMPTION.md` | the sidecar paragraph. |

### 11.3 OR-4 text (ruled by the owner, 2026-12-11, "Use these words")

| Field | Today | Proposed |
|-------|-------|----------|
| help_jtbd | "Build a Minto-Pyramid argument from your room's evidence." (57 bytes) | "Build a Minto-Pyramid argument from your room's evidence, or map the opportunities around a stuck problem." (106 bytes) |
| job_when | "my argument feels muddled and I cannot say why" (46 bytes, 9 words; sentence 36 words) | "my argument feels muddled or my stuck problem has only fixes" (60 bytes, 11 words; rendered sentence 38 words, limit 40) |

job_want, job_so, teaching and description stay. Measured with `renderJob` and `Buffer.byteLength` this session. PROVEN.

### 11.4 Pins and generated files

| Pin or file | Moves | Value and reason |
|-------------|-------|------------------|
| test-389-seed-structure PIN_JTBD (28, Test 4.7) | yes | 57 to 106 bytes |
| test-389-seed-structure PIN_TEACHING (27, 4.6) | no | teaching unchanged |
| test-389-seed-structure Tests 3.3, 3.4 (136, 138) | yes | fork text |
| test-389-seed-structure Test 5.1 (176) | yes | 3 to 5 stages; 5.2-5.4 unchanged; 5.5 one hitl_why holds |
| test-389-seed-structure Test 4.8 (160-163) | red until commit | HEAD-relative teaching and help_jtbd |
| test-389-share Test 9.4 (286-290) | red until commit | HEAD-relative whole frontmatter |
| test-389-seed-structure 1.3, 2, 6.1-6.6 | no | the command Seed block and its generated mirror stay byte-equal |
| description-bytes-baseline 121, 245 | no | 47 |
| command-irreversibility-ledger 636 | no | hash covers command, teaching, jtbd_summary (R3.18) |
| data/command-registry.json and the ui copy | regenerated | job_sentence.when; test-400 S2 holds |
| test-400-job-sentences 180, 192, 339, 400 | yes | NEW_AGENTS adds the agent; 18 to 19 in S7, F1 totals and the F3 regex |
| description-bytes-additions.json | yes | the agent, measured at commit |
| tests/helpers/omit-claudemd-list.cjs | yes | the agent |
| test-401-tool-grants G3 | no | no `pending_tool_grants` (R14.17) |
| test-359-prose-budget | no | R14.17 |
| connector-coverage-ledger.json, brain-orchestration-projection.json | regenerated | the agent |
| hitl-shape-backfill.json | yes | 5 stages, new hitl_why |
| test-407-door-events 166 | yes | the prefix list gains `gate_raised:` and `opportunity_pyramid_filed:` |
| test-407-commit-command K6 | holds after regeneration | skills/commit mirror |
| test-407-decision-audit-core | new legs | door 2 in open and readiness |
| test-407-freeze-pin, the 9 REFUSAL_CODES | no | R5.3, R5.4 |
| test-355 Case A, test-365 G6 | yes | fixtures `qualified`; new Case F |
| test-355 Case B | no | rejects are still logged (CTO-31) |
| test-223-close-loop | new legs | `candidateOnly` |
| MCP schemas and wire snapshots (test-270, 384-s7 golden, 267 snapshots, mcp-adapter.ts, test-276) | no | no MCP op; commit description unchanged |
| dist bundles | not regenerated | known stale in run-all-403 (R14.12) |

## 12. Tests (amended)

| Id | What it checks |
|----|----------------|
| T1 | Fork text; one opportunity block in the command; the generated skill matches; no `${CLAUDE_PLUGIN_ROOT}` in the block; Setup step 1 condition; the two verbatim lines kept. |
| T2 | The block holds the chain-run fence and the "ignore the quick, deep and Seed instructions" line; `file` without a gate refuses `gate_required`. |
| T3 | The whole command body: every "answer first" sentence (Seed lines 107, 112, line 91, reference read) sits outside the opportunity block and carries a quick, deep or Seed condition; the block holds no "Lead with the answer", "answer on top" or "problem-definition"; the block states the S0-to-S14 tool rule. |
| T4 | Each check of 4.2 fails on a crafted record and passes on a good one. |
| T5 | Agent JSON schemas. |
| T6 | `card`: ids, hashes and gate id stable for one record; changed by any candidate name. |
| T7 | Receipt: every row of 5.4; wrong labels; a forged later `gate_raised` row is refused by the public `memory_event` tool (`reserved_dedupe_key`); reject and defer through `file-nothing`; a mixed answer; card 2 after a candidate approve and after a `pyramid-only` approve (required in both, CTO-25), refused with fewer than 3 candidates; `gate_superseded` for an older attempt and for a card 2 older than card 1; replay after a filing refuses `gate_already_used`; a marker written between the preflight and the transaction is caught inside it; a new attempt after a reject works; the `opp-pyramid-` card never takes the elicitation rung. |
| T8 | Candidates: type, lifecycle, `proposed`, `hypothesis`; DERIVED_FROM and SUPPORTS with `review_status 'proposed'` and scalar properties; a bad item in the preflight writes nothing; an injected edge failure and an injected marker failure each roll back the whole transaction. |
| T9 | Identity: `candidate_exists`; `pyramid_exists` for a different hash in the same folder; a resume after `pyramid_index_failed` and a resume with a missing `claim:artifact` node each rebuild the missing node and write the candidates once; duplicate names, names over 100 characters and two names with the same node id refused by `check`; an all-non-ASCII topic gives stem `pyramid`; a cut that ends in a hyphen gives no double hyphen; a topic with a newline is refused; `artifact_id_mismatch` on an injected id change. |
| T10 | Folder path; `listOpportunities` and `computeOpportunityBankState` do not count it; the Artifact node exists after `indexFiledArtifact` and after a resume; `claim:artifact` is `hypothesis` with SOURCED_FROM to the room sources. |
| T11 | Static: no Brain, Theo, web, chain, research or `suggest_next` tool named in the block or the new reference. |
| T12 | Agent frontmatter: the 3.1 values; block-list tools; `omitClaudeMd` line placement; no network tool; no `pending_tool_grants`. |
| T13 | Canary with the fetch stub over all five subcommands. |
| T14 | The harvest surfaces a filed candidate on a fixture room with the pyramid folder. |
| T15 | Scan every research-planner template's `doors`: none names `/mos:structure-argument opportunity`; the template count is unchanged (replaces the revision 2 `templateForCommand` test, which skips `explicit_only` templates). |
| T16 | Door 1: candidate, parked and missing-lifecycle opportunities (fixtures with a `verification` prop) stay `proposed` with `opportunity_not_qualified` and no outcome event on approve; a reject on a candidate still logs one event; qualified, explored and promoted confirm. |
| T17 | Door 2: `openCommitDraft` and `commitReadiness` refuse a candidate about node, including in override mode (`overrideMode: true`); a qualified opportunity and a claim pass. |
| T18 | `writeOpportunityNode` `epistemic_type`. |
| T19 | `writeCloseLoop` without `candidateOnly` unchanged; `candidate_only_mixed_payload`. |
| T20 | Method line in the reference and the rendered output; the sidecar holds the 8.2 values; THEO-CONSUMPTION names it. |
| T21 | Shape declaration check passes with 5 stages; the backfill entry matches. |
| T22 | Pinned list of `confirmNode` and `promoteNodeStatus` call sites in `lib/`. |
| T23 | No third writer: the module and the script call no node or edge writer directly. |
| T24 | Prompt routes: the `methodology` tool for `structure-argument` returns the base reference with its closing section; the `run-methodology` prompt with `structure-argument-opportunity` returns the new reference, whose first section says it files nothing over MCP. |

## 13. Phase shape (round 2 readiness breakdown, corrected)

| Wave | Plan | Contents | Depends on |
|------|------|----------|-----------|
| 1 | P01 Writers | `epistemic_type`; `candidateOnly` with its refusals; test-223 legs (T18, T19, writer half of T8 and T9) | none |
| 1 | P02 Doors and reserved keys | door 1 and the outcome-log skip; door 2 in open and readiness; the two reserved prefixes; commit.md sentence and regenerated skills/commit; test-355, test-365, test-407 legs; T16, T17, T22 | none |
| 1 | P03 Module | `lib/core/opportunity-pyramid.cjs`: schema, closed lexicon, checks, identity, renderer, candidate set (T4, T5, T6, part of T9) | none |
| 1 | P04 Agent and sidecar | the agent; test-400 lines 180, 192, 339, 400; description-bytes additions; omit list; ledgers and projection regenerated; filled sidecar; THEO-CONSUMPTION paragraph (T12, T20) | none |
| 2 | P05 Script | `scripts/opportunity-pyramid-run.cjs` with `sources`, `check`, `card`, `render`, `file`; views exports; the state map and replay guard (T2 script half, T7, T8, T9, T10, T13, T14, T23) | P01, P02, P03 |
| 3 | P06 Surface | command block and frontmatter; regenerated skill mirror; Setup, conditions and Seed line; 5 stages and backfill; OR-4 text; registry and UI copy regenerated; base reference closing section; new reference (T1, T3, T11, T15, T21, T24) | P03, P04, P05 |
| 4 | P07 Gate | `tests/run-all-<phase>.sh`; sweep of 389, 400, 403, 407, 355, 365, 223, the build checks, check-shape-declaration and doctor --acceptance; commit the frontmatter before the HEAD-relative tests (4.8, 9.4) run | all |

Change from the reviewer's breakdown: P02 also holds the reserved prefixes (P05 depends on them), so P05 depends on P02 too.

## 14. Out of scope

Quick, deep and Seed behaviour beyond the fork text and the Seed line; building qualify; R-B; the decision-auditor and 407 kill-test files; the residual confirm callers of 7.3; a run-time Theo read; the MCP op (v1.1); dist bundles; repair of the hand-run room; the stale "ONLY path" comment in qualify-opportunity.cjs.

## 15. Round 1 resolution (revision 2), with round 2 updates

The 40-row table of revision 2 stands, with these rows reopened by round 2 and now closed in revision 3: row 4 and 15 (tests need code; T7 could not reach reject) by CTO-11; row 10 (silent merge) by CTO-14 and CTO-16; row 11, 23, 24 and 30 (binding and the chain fence) by CTO-3 (reworded), CTO-12 and CTO-13; row 12 (own reference) by CTO-7 and T3, T24; row 38 (Part 8 tests) by CTO-1 (narrowed) and T13. Revision 2 counts: fixed 34, owner 4, fixed with a contested part 2.

## 16. Round 2 resolution

| # | Reviewer | Finding | Outcome |
|---|----------|---------|---------|
| 1 | design | B1 Blocker: the filing card cannot record reject or defer | fixed, CTO-11, 5.1, 5.2, T7 |
| 2 | design | B2 Blocker: approval not bound to the labels; raise row forgeable | fixed, CTO-12, 5.3 step 4, T7 |
| 3 | design | M1 Major: the receipt does not prove a person | fixed by restatement, CTO-3 (residual named, `gate_answered_via` recorded). Contested in part: the reviewer's card-ledger cross-check is not used, because `graph-catchup.cjs` 520-540 deletes the spool file once the gate is anchored (R14.8). |
| 4 | design | M2 Major: rerun identity; writes before refusals | fixed, CTO-14, CTO-16, 4.3, 5.3, T9 |
| 5 | design | M3 Major: answer-first text reaches the model; chat; prompt route | fixed, CTO-7, section 1, section 9, T3, T24 |
| 6 | design | M4 Major: zero Theo calls not proven | fixed, CTO-1 narrowed to the mode's steps, ban to S14, T11, T13 |
| 7 | design | M5 Major: S0 cannot produce node ids | fixed, CTO-18 |
| 8 | design | M6 Major: `candidateOnly` contract incomplete | fixed, section 6, T8, T19 |
| 9 | readiness | B1 Blocker: no reject or defer | fixed, CTO-11 |
| 10 | readiness | B2 Blocker: job_when over 40 words | fixed, CTO-21, 11.3 (owner copy confirmation) |
| 11 | readiness | M1 Major: graph index skipped; parameter name | fixed, CTO-17, 5.3 step 7, T10 |
| 12 | readiness | M2 Major: replay and gate states | fixed, CTO-13, CTO-15, 5.4, T7 |
| 13 | readiness | M3 Major: receipt does not prove a person | fixed by restatement, CTO-3 (no readable chain signal, R14.9) |
| 14 | readiness | M4 Major: record schema not validatable | fixed, 4.1, 4.2, 4.3 |
| 15 | readiness | M5 Major: room source ids | fixed, CTO-18 |
| 16 | readiness | M6 Major: HITL stages; card count | fixed, CTO-11, CTO-22, 3.2 |
| 17 | readiness | M7 Major: missing pins and wrong moves | fixed, 11.4 (dist not regenerated; skill mirrors generated; HEAD-relative tests named) |
| 18 | readiness | M8 Major: agent frontmatter values | fixed, CTO-23, 3.1 |

Minor findings, one line each:
- design m1 (door 1 reads props, allow-list of lifecycles): fixed, 7.1.
- design m2 (door 2 at readiness): fixed, 7.2.
- design m3 (third doors): residual listed with T22, 7.3.
- design m4 (no flow depends on the old route; outcome log skew): confirmed; log skipped, 7.1.
- design m5 (answered gate never expires): fixed, CTO-13, 5.4.
- design m6 (`evidenceNodeIds`): fixed, 5.3 step 7.
- design m7 (commit description and wire snapshots): decided: no move, 7.2.
- design m8 (mixed answer): fixed, 5.2.
- readiness minor T15: fixed, T15 rewritten.
- readiness minor fetch: fixed, T13.
- readiness minor door 1 details: fixed, 7.1, T16.
- readiness minor door 2 old drafts: fixed, 7.2.
- readiness minor other confirm callers: residual, 7.3.
- readiness minor no-third-writer test: fixed, T23.
- readiness minor `pending_tool_grants`: kept unchanged, 11.2.
- readiness minor sidecar key: changed on purpose, 8.2.
- readiness minor verbatim lines: kept, section 1.

Counts for the 18 Blocker and Major rows: fixed 15; fixed by restatement of a limit 2 (rows 3 and 13, one of them with a contested part); fixed with owner copy confirmation 1 (row 10).

## 17. Open items

- OR-4 wording: ruled (section A).
- UNVERIFIED for the plan: whether an agent can declare an empty tools list; F.8 page 2 behaviour on hosts (avoided by the 4-option cap); a real run of nested `fileArtifact` plus `indexFiledArtifact`; whether any reader other than `listOpportunities` reads `opportunity-bank/` recursively.

## 18. Round 3 resolution

| # | Finding | Outcome |
|---|---------|---------|
| 1 | B1 Blocker: the card 2 rule contradicts itself; candidates 3 to 5 cannot be filed with the pyramid alone | fixed, CTO-25, 5.1, 5.2, 5.3 step 4, T7 |
| 2 | M1 Major: a resume never runs the index | fixed, CTO-26, 5.3 step 7, T9, T10 |
| 3 | M2 Major: writer failures do not roll back | fixed, CTO-27, section 6, 5.3 step 8, T8 |
| 4 | M3 Major: override bypasses door 2 | fixed, CTO-28, 7.2, T17 |
| 5 | M4 Major: long implications fail the label check | fixed, CTO-29 (cap 100 characters), 4.2 rule 6, T9 |
| 6 | m1 Minor: which attempt counts | fixed, CTO-15, CTO-30, 5.3 step 4, 5.4, T7 |
| 7 | m2 Minor: door 1 reject rule and test-355 Case B | fixed, CTO-31, 7.1, 11.4 (Case B holds), T16 |
| 8 | m3 Minor: reserved prefix stated too broadly | fixed, CTO-3 (MCP only; local shell writer residual; `gate_closed:` residual; every v1 receipt reads `mcp_relayed`), 5.3 step 4 |
| 9 | m4 Minor: slug and identity edge cases | fixed, 4.2 rule 10, 4.3, T9 |
| 10 | m5 Minor: elicitation answer leaves no record | fixed, CTO-32, 5.1, 11.2, T7 |
| 11 | m6 Minor: consumed marker race | fixed, CTO-33, 5.3 step 8, T7 |
| 12 | Nit: one normalised name; node-id collision | fixed, 4.2 rule 6 |

Counts: 12 findings; fixed 12; contested 0; sent to the owner 0. Every Blocker and Major is closed in the text, so this revision is marked ready for planning.


## Revision 5 note (2026-12-11, after the first live run)

The first live run stopped at S4: the model refused the reasoner's request three times. The agent text asked for "thoughts" written in order and told the model to clear its prior reasoning, which reads as a demand for a thinking trace. Owner ruling (card, 2026-12-11): keep the full record in the pyramid. Change made in plan 408-10: the record key `thoughts` is now `worksheet` in both jobs; the fifteen row keys and their meanings are unchanged; the agent, the reference and the command block ask for each row as one written finding about the situation or the question; both worksheets render in full. Limit set for the fix: one redesign and one live test, with no search for a passing phrasing. The live rerun passed 25 of 25 checks (one sample).
