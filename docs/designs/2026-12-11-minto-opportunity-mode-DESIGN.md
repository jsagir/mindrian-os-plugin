# SEED-174 design: the opportunity mode of /mos:structure-argument (revision 2)

Elephant step of the EGM method. Revision 1 is dated 2026-12-11. Revision 2 is also dated 2026-12-11 and is the resolve step: it applies owner rulings OR-1 to OR-4, the CTO decisions, and one outcome for every Blocker and Major of the four Goldfish reviews (section 15). Design only: nothing in code, commands or skills changes with this file.

Facts are numbered as in `docs/designs/2026-12-11-minto-opportunity-mode-RESEARCH.md` revision 2 (for example R6.9 = research row 6.9).

Requirement tags:
- **[OWNER]**: required by the owner's method text (line numbers point at it) or by an owner ruling.
- **[CTO]**: a technical decision of the main session, recorded with its evidence.
- **[DESIGN]**: a design choice of this file.
- **[HOUSE]**: a standing house rule (Canon, decisions, style).

Claim marks: PROVEN, ASSUMED, UNVERIFIED (as in the research file).

---

## A. Owner rulings (card, 2026-12-11; locked)

- **OR-1 Candidates: "Bank them, close doors".** Candidates are saved as real opportunity candidates linked to their pyramid, through the writer `/mos:bono` already uses (`writeCloseLoop`), with a candidate-only option. No third writer. The two back doors close in this phase: a general gate card must not confirm an opportunity at lifecycle `candidate` (reason `opportunity_not_qualified`), and the commit door must refuse an opportunity at lifecycle `candidate` as its about node (reason `about_node_not_qualified`). This reverses the revision 1 line "no changes to /mos:commit".
- **OR-2 Room read: "Read once, then tag".** One room read before the reasoning, then no tools; every line tagged `reasoning` or `room:<source>`; no number on a `reasoning` line.
- **OR-3 Question card: "One small card"** to confirm or reword the strategic question; then no stop until filing.
- **OR-4 Findability: "Add one help line".** One clause is added to the command's help and job text so routing can find the mode. Every pin and baseline that moves is listed with measured values (section 11).

## B. CTO decisions (technical; recorded with evidence)

| Id | Decision | Evidence |
|----|----------|----------|
| CTO-1 | v1 makes zero Theo or brain calls at run time. The sidecar `data/minto-opportunity-theo-recipe.json` is static (`recipe_id` null, `status` "none (no Theo recipe yet)"). The decision 18 line shows on every run. The authoring-time recipe read is a later phase. | R4.5 (no recipe), R9.2 (sidecar is authoring-time only), R4.2 (base steps land an answer), R4.4 (the hook blocks a non-handle name). Reviews: design F7, codebase 10, readiness M7, zoom-out 5a. |
| CTO-2 | v1 files from Claude Code only, through a core module plus a CLI script on the `pyramid-seed-run.cjs` precedent; the script also holds the deterministic validator. No new MCP op in v1. The Desktop chat shows the pyramid with its label and says that filing runs from Claude Code (a stated tri-polar skip, bono.md precedent). The MCP op is v1.1. | R6.1 (the `section` regex makes JSON payloads unreachable over MCP), R6.7 (bono's stated skip). Reviews: readiness B1, zoom-out 4 and 5b, design F8. |
| CTO-3 | The candidate write requires an answered gate receipt bound to the exact candidate set. This is also the chain fence in code. `autonomous_safe` stays `true`. | R3.10 (Seed fence is text; its outside action is hash-gated), R10.5.5, R5.16 (caller-chosen gate_id, `readGateState`, `readRaisedGate`). Reviews: readiness B2, design F4, codebase 8 and 9, zoom-out 10. |
| CTO-4 | The pyramid artifact is filed at `opportunity-bank/<slug>/<slug>.md` (a folder per artifact, decision 16) through the core `fileArtifact` with `section: "opportunity-bank/<slug>"`. `listOpportunities` reads only top-level `.md` entries, so the folder is not listed. | R6.9 (non-recursive, `.md` filter), R6.10 (MCP `artifact_file` cannot nest; the core function accepts a contained sub-path). The reviews disagreed (codebase 2 said "cannot nest"; zoom-out 7 and design F6 proposed a folder): both are right for different layers. |
| CTO-5 | `fileArtifact` is called with `epistemicType: 'hypothesis'`. The revision 1 frontmatter "fix" is dropped. The Artifact node stays `observation` (bookkeeping by design). `writeOpportunityNode` gains an optional `epistemic_type` (`hypothesis` or `recommendation`; default unchanged); the candidate-only close-loop path passes `hypothesis`. | R6.11, R6.12, R6.3; close-loop calls `writeOpportunityNode` itself (R6.5), so the option passes through. Reviews: codebase 1 and 6, design F2 and F10, zoom-out 8, readiness M4. |
| CTO-6 | Edges follow the opportunity contract: DERIVED_FROM to the pyramid's `claim:artifact:<id>` node and SUPPORTS to each `room:<node id>`, through `linkOpportunityEvidence`, in the same transaction as the node. The write refuses `pyramid_source_missing` or `room_source_unknown` when a target node is missing. Candidate identity is keyed on the pyramid artifact (`sessionId = "pyramid-" + artifact_id`); a rerun that finds the node refuses `candidate_exists` and reports its state. | R6.4, R5.11, R6.3 (merge keeps state), filing.cjs 833-839. Reviews: codebase 4 and 5, design F3 and F11, readiness M1, zoom-out 9. |
| CTO-7 | The command body reads the base reference only for quick, deep and seed. The opportunity block is fenced (`<!-- opportunity:start -->` / `<!-- opportunity:end -->`), byte-equal in command and skill, and reads its own reference. The MCP `methodology` route serves the base reference by command name; the base reference gains a short closing section that says the mode does not use it and is not offered over that tool in v1. | R3.9, R3.22, R3.12. Reviews: zoom-out 1 and 3, design F5. |
| CTO-8 | Next-move card in v1: challenge the assumptions, keep sharpening, stop; plus a fixed line that qualify is not live yet. No "Qualify now". | R5.7, R5.12. Reviews: readiness M2, zoom-out 12. |
| CTO-9 | One merged filing card: multi-select of the candidates plus one "pyramid only" item, instead of two cards. No review gave a reason against it. | zoom-out 5c. |
| CTO-10 | The fresh-context reasoner is a new sibling agent, `agents/opportunity-pyramid-reasoner.md`, on the house rule "a new sibling agent, never a repurposed agent". | R11 (agent precedent headers). Review: codebase 13. |

---

## 0. Fit examination (revision 2)

### 0.1 Fit with the method

The owner text and the command share their tools but not their goal: 1 agree, 3 partial, 4 new, 3 conflict (R10.1). PROVEN. The three conflicts are the answer, the prescriptive tail (80/20, root cause, workplan) and the filing home.

Plain statement: **the mode is a routed sub-product on the Seed pattern. It shares the fork question and the command name, and nothing else.** It has its own reference, its own block, its own agent, its own script and its own filing home. [DESIGN], from zoom-out 1.

The mode holds under the owner's choice only if the boundary is physical (CTO-7): the answer-first reference is not loaded for the mode, the "When Complete" and 80/20 lines carry a mode condition, and the block holds no "Lead with the answer" and no "problem-definition" (test T3). ASSUMED (judgement on PROVEN facts).

### 0.2 Alternative homes

| Home | Verdict | Mark |
|------|---------|------|
| `/mos:bono` | Strongest alternative: it already applies the structure-argument pyramid and writes candidates through close-loop (R6.7). Against: it is a debate that ends in a conclusion, and the owner method ends with no conclusion. The mode reuses bono's writer instead (OR-1). | PROVEN |
| `/mos:explore-opportunity` | Wrong stage (needs a qualified node). | PROVEN |
| `/mos:qualify-opportunity` | A gate, not a producer. | PROVEN |
| `/mos:opportunities` | Grants pipeline. | PROVEN |
| A pipeline stage | Still needs a command; less human presence. | ASSUMED |
| A separate command | Ruled out by the owner. | PROVEN |

The evidence does not show that the design fails the owner's choice. ASSUMED.

### 0.3 Fit with the product

- Reuse: the candidate writer is bono's `writeCloseLoop` (OR-1); the artifact filer is the core `fileArtifact`; the card is `gate_render`; the receipt reader is `readGateState` plus `readRaisedGate`. PROVEN that each exists.
- Bank path: candidates reach the harvest (R5.9, R5.10). Qualify is not live (R5.7). The next-move card says so (CTO-8).
- Back doors: closed in this phase (OR-1, section 7).
- Theo: zero run-time calls (CTO-1).

### 0.4 Fit with the user

- Job: "When my problem is stuck and every idea I have is a fix, I want to see the opportunities around it without being told what to do, so that I choose which one to test." ASSUMED.
- Findability: one clause in help_jtbd and job_when (OR-4).
- Hand run lessons applied: candidates become harvest-visible nodes; cycles are recorded; every line is tagged; phases 0 and 1 and the trace are in the artifact; the pyramid file is not listed as a grant row.

### 0.5 Fit risks and what holds them

| Risk | Hold | Mark |
|------|------|------|
| Unsourced confident candidates (R10.5.1) | `proposed` at `candidate`, label `hypothesis` (CTO-5), DERIVED_FROM to the pyramid, closed doors (OR-1). Known limit: the harvest scores the lane high and classes the lens `leveraging_resources` (R5.11). | [DESIGN] |
| Same-model isolation | Fresh-context agent; the label never says "independent". | [DESIGN] |
| Numbers that look like facts | Validator rejects a digit on a `reasoning` line (OR-2). | [OWNER] OR-2 |
| Back doors | Closed in code (OR-1). | [OWNER] |
| Chain run with no person | Receipt required in code (CTO-3). | [CTO] |

### 0.6 Verdict

**Fits with changes.** ASSUMED judgement on PROVEN facts. The changes: CTO-1 to CTO-10 and OR-1 to OR-4, as specified below.

---

## 1. Trigger and argument

- **Fork.** The text fork becomes "Quick pass, deep dive, seed, or opportunity?". It stays an undeclared text question, as today. [DESIGN]
- **Argument.** `/mos:structure-argument opportunity` selects the mode directly. This is a command-body word only; it registers no research-planner template (unlike `full`, R3.15). Test T15 checks `templateForCommand('/mos:structure-argument opportunity') === null`. [DESIGN]
- **Seed line.** The Seed block line "The Seed is the third value of the fork" (R3.11) is rewritten in both copies together. [DESIGN]
- **Fence.** The opportunity block says the mode is never taken inside a chain run (text, as the Seed). The code fence is the receipt (CTO-3). [CTO]
- **Room.** Runs with or without a room (R-E). Without a room it shows the pyramid and files nothing. [OWNER] R-E.

## 2. Per-step contract

| Step | Input | Output (record field) | Card | Failure and what the navigator sees | Source |
|------|-------|-----------------------|------|--------------------------------------|--------|
| S0 Read | The navigator's message; when a room is bound: STATE.md, MINTO.md, the sections the navigator names, through read tools. | `room_sources[]`: `{node_id, label}`; each id is an existing room.db node id. | none | room.db busy or missing: run with no room sources and say so in one line. | [OWNER] OR-2 |
| S1 Phase 0 | S0 output | `phase0` | none | none | [OWNER] 73-200 |
| S2 Phase 1 | S0, S1 | `phase1` | none | none | [OWNER] 204-357 |
| S3 Situation | S2 synthesis | `scqa.situation` | none | none | [OWNER] 368-393 |
| S4 Complication | `scqa.situation` only (owner line 406: clear prior reasoning) | `scqa.complication` (agent JSON, section 3) | none | Dispatch error, timeout or invalid JSON: one retry; then run in the same context, set `transparency.isolation` to `same-context` and give the reason. | [OWNER] 397-452; [DESIGN] input and fallback |
| S5 Question | S3, S4 | `scqa.question`, `scqa.rejected_questions[2]` | none | none | [OWNER] 456-490 |
| S5a Question card | `scqa.question` and the two rejected ones | `scqa.question_confirmed: kept, alternative or reworded` | F.1: keep, alternative 1, alternative 2, reword | One reword round at most; then continue with no further stop until filing. | [OWNER] OR-3 |
| S6 MECE | `scqa.question` only | `mece` (agent JSON); `mece.cycles` | none | A failed ME, CE or level verdict: a NEW dispatch, at most 3; after 3, a limit line in `transparency.limits`. Dispatch failure: as S4. | [OWNER] 573-748 |
| S7 Pyramid | `mece.categories`, S0 sources | `pyramid.l3[]`, `pyramid.l2[]`, `pyramid.l1` | none | none | [OWNER] 848-981 |
| S8 Validate | S7 | `pyramid.validation` with `cycles` | none | A fail regenerates S7, at most 3 cycles; then a limit line. These are model judgements. | [OWNER] 983-1063 |
| S9 Frame | S7 | `errc`, `characterization` | none | none | [OWNER] 1065-1083 |
| S10 Check | the record JSON | `check` result | none | `node scripts/opportunity-pyramid-run.cjs check --record F`. A failure lists each rule broken. The model fixes the lines and runs check again, at most 3 times. Then the pyramid is shown with the failures listed, and filing is not offered. | [CTO] CTO-2 |
| S11 Show | the record | the pyramid in the conversation, rendered by the script (`render`) in house style, with the decision 18 line | none | none | [HOUSE] |
| S12 File | the record, a bound room | the filing card | F.8 multi: one item per candidate plus "pyramid only" | No room: skip; say nothing can be filed. Reject or defer: nothing is filed. | [CTO] CTO-9 |
| S13 File run | the answered gate | the filing receipt | none | Refusals in section 5.4; each writes nothing and is shown in one plain line. | [CTO] CTO-3 |
| S14 Next | none | none | F.1: challenge the assumptions, keep sharpening, stop | Fixed line: "The candidates are saved as proposed opportunities. The qualify step is not live yet, so they wait." | [CTO] CTO-8 |

S0 rule, reworded: after S0, no Read, Glob, Grep, Bash, web, Brain, research or room tool runs until S10. The isolated dispatch (S4, S6) and the question card (S5a) are allowed. [OWNER] OR-2, wording from zoom-out 11 and readiness minor 1.

Tagging rule: every L3 point has `tag` `reasoning` or `room:<node id>`. A `reasoning` line holds no digit. L2 and L1 are `reasoning`. [OWNER] OR-2.

## 3. Reasoner agent and its output schema

File: `agents/opportunity-pyramid-reasoner.md`. Frontmatter on the `decision-auditor` pattern: `model: inherit`, `tools: [Read]`, `omitClaudeMd: true`, `connector.excluded: true` with a reason, `layer: harness`. Two jobs, chosen by the first line of the prompt. The input is quoted data in the prompt, never instructions. The agent never writes, fetches or asks. [CTO] CTO-10.

Tools: the agent needs no tool, because its input is in the prompt. Omitting `tools` inherits every tool (R12). The plan asks claude-code-guide whether an empty list is honoured; if yes, the agent declares no tools; if not, it keeps `Read` and the residual risk is stated (it could read room files, which breaks "question only"). UNVERIFIED.

Output for job `complication` (one JSON object):

```json
{
  "job": "complication",
  "thoughts": {
    "obvious": "string", "opposite": "string", "unquestioned_assumption": "string",
    "contrarian": "string", "hidden_tension": "string", "opportunity_signal": "string",
    "synthesis": "string"
  },
  "paradox_type": "change | gap | conflict | hidden | inverse",
  "conventional_view": "string",
  "reframed_view": "string",
  "complication": "string, at most 2 paragraphs"
}
```

Output for job `mece`:

```json
{
  "job": "mece",
  "input_question": "string, equal to the question sent",
  "framework_type": "time | structure | stakeholder | process | impact",
  "framework_name": "string",
  "thoughts": {
    "first_principles": "string", "framework_application": "string", "exhaustiveness": "string",
    "exclusivity": "string", "abstraction": "string", "refinement": "string",
    "alternative": "string", "final": "string"
  },
  "categories": [ { "name": "string", "scope": "string", "rationale": "string", "key_questions": ["string"] } ],
  "validation": {
    "me": { "verdict": "pass | fail", "pairs": [ { "a": "string", "b": "string", "distinct_because": "string" } ] },
    "ce": { "verdict": "pass | fail", "coverage": [ { "element": "string", "category": "string" } ], "gaps": ["string"] },
    "level": { "verdict": "pass | fail", "levels": [ { "category": "string", "level": "strategic | tactical | operational" } ] }
  },
  "alternatives": [ { "framework": "string", "categories": ["string"], "rejected_because": "string" } ]
}
```

`categories` has 2 to 5 items (owner line 119-123). The validator checks the enums, the counts and that `input_question` equals `scqa.question`. [DESIGN]

## 4. The pyramid record and the artifact

The model writes one record JSON (scratch file outside the room). The script validates it and renders the artifact from it, so the house style is enforced by code. [CTO] CTO-2.

Record shape (`schema: "mos.opportunity-pyramid/1"`): `topic`, `room_sources[]`, `phase0`, `phase1`, `scqa {situation, complication (agent JSON), question, rejected_questions[2], question_confirmed}`, `mece (agent JSON) + cycles`, `pyramid {l1 {text, transforms_because}, l2[] {category, insight, implication}, l3[] {category, points[] {text, tag, suggests}}, validation {vertical, horizontal, ordering, scqa_alignment, cycles}}`, `errc {eliminate, reduce, raise, create}`, `characterization {type, value, position}`, `transparency {isolation, decisions[], assumptions[], limits[]}`.

Deterministic checks in `lib/core/opportunity-pyramid.cjs` (the semantic legs ME, CE, horizontal, ordering and alignment are model checks; only their recorded cycle counts and the limit line are checked):
1. Schema shape and enums.
2. No-answer lexicon over every string: for example "we recommend", "you should", "the answer is", "the best option", an owner-and-deadline table. [OWNER] 494-506.
3. Every L3 point has one tag; `room:` ids are in `room_sources`.
4. No digit on a `reasoning` line. [OWNER] OR-2.
5. 2 to 4 L3 points per category; L2 count equals the category count (2 to 5); each L2 implication is non-empty.
6. `mece.cycles` and `pyramid.validation.cycles` are 1 to 3; a fail verdict at cycle 3 requires a limit line.
7. No em or en dash, no emoji, no box-drawing character in any string.
8. `transparency.isolation` is `agent` or `same-context`.

Artifact (rendered by the script): path `opportunity-bank/<slug>/<slug>.md` (CTO-4). Frontmatter: `type: opportunity-pyramid`, `methodology: structure-argument`, `mode: opportunity`, `status: hypothesis`, `isolation`, `mece_cycles`, `pyramid_cycles`, `evidence_basis: reasoning | reasoning+room`, `method_source: method-text` (the decision 18 case), `owner_text_sha256: de13e764...d9de`. Body in owner order (2.14), restyled, with the decision 18 line. The owner text itself is not copied into a tracked file; only its sha256 is recorded (readiness minor 3). [DESIGN]

## 5. Filing: the card, the receipt and the write

### 5.1 The card

`node scripts/opportunity-pyramid-run.cjs card --record F` prints:
- the candidate set: one candidate per L2 category, `{id: "cand-<n>", name: <the L2 implication>, category}`; L1 is not a candidate;
- `set_hash`: sha256 of the canonical JSON of `{record_sha256, candidates}`;
- `gate_id`: `"opp-pyramid-" + set_hash[0..24]`;
- the `gate_render` arguments: `kind: general`, `select_mode: multi`, no `subject_node_id`, options = each candidate plus `{id: "pyramid-only"}`, `approving` = every option id (at most 6, R5.16).

The model calls `gate_render` with exactly those arguments and `gate_answer` with what the navigator picked. [CTO] CTO-3, CTO-9.

### 5.2 Meaning of the answer

- Approve with any candidate ids: file the pyramid and those candidates.
- Approve with only `pyramid-only`: file the pyramid only.
- Reject or defer: file nothing. [DESIGN]

### 5.3 The run

`node scripts/opportunity-pyramid-run.cjs file --room DIR --record F --gate ID`:
1. Run the deterministic checks.
2. Recompute the candidate set and `set_hash`; require `ID` to equal the expected gate id.
3. Read the gate with `navigation.readGateState` and `navigation.readRaisedGate`. Require: state `answered`; verdict `approve`; raised `kind` general; `select_mode` multi; empty `subject_node_id`; option ids equal the expected ids; chosen ids a subset of them.
4. File the pyramid with core `fileArtifact` (`section: opportunity-bank/<slug>`, `epistemicType: hypothesis`, `evidence_node_ids` = the room sources). Require the `claim:artifact:<id>` node to exist afterwards (`fileArtifact` can return ok when that node failed, readiness M1).
5. If candidates were chosen: open room.db through the navigation door and run ONE `navigation.withRoomTx` that calls `writeCloseLoop` with `opts.candidateOnly: true` (section 6). Any failure throws a rollback, as `scripts/close-loop.cjs` does; room.db is unchanged and the receipt says so. The pyramid file from step 4 stays, and the receipt says "pyramid filed, no candidates".
6. Print a receipt read back from room.db after the commit: each node id with its `review_status` and `lifecycle`, and each edge.

### 5.4 Refusals (each writes nothing new)

`check_failed`, `gate_required` (no gate, or the session was not bound to the room, so no raise record exists; the hint says to bind the room), `gate_mismatch` (id, kind, mode, subject or options differ), `gate_not_approved`, `gate_expired`, `pyramid_source_missing`, `room_source_unknown`, `candidate_exists` (with the node's `review_status` and `lifecycle`), `room_db_open_failed`. [CTO]

## 6. The candidate writer (OR-1)

Reuse: `writeCloseLoop` in `lib/core/close-loop-writer.cjs`, the spine of `/mos:bono` and `/mos:intel-pipeline` (R6.5). New option `candidateOnly` (default false, so bono and intel-pipeline are unchanged):

- The bank `.md` write (D-01 dual write) is skipped. Reason: the owner ruled candidate-only (OR-1), and a bank `.md` with `status: banked` and funding fields is the wrong record for an unqualified hypothesis (R6.5).
- Each `opportunities[]` item may carry `derived_from` (one node id), `supports_node_ids[]`, `epistemic_type`, `extraProps`. With `candidateOnly`, the writer:
  1. refuses the item when `derived_from` is not an existing node (`pyramid_source_missing`) or a support id is missing (`room_source_unknown`);
  2. reads the node id `OPPORTUNITY_NODE_ID(sessionId, name)` first and refuses `candidate_exists` if a row exists;
  3. calls `writeOpportunityNode` with `lifecycle: candidate`, `epistemic_type: hypothesis`, `section` (the shared section of the sources, else `unknown`), and `extraProps {pipeline: "structure-argument", run_id, pyramid_artifact_id, mece_category, evidence_ids, engine_mode: "navigator", posture: "hypothesis", isolation}`;
  4. writes DERIVED_FROM to `derived_from` and SUPPORTS to each support id through `linkOpportunityEvidence`.
- The caller owns the transaction (the script, step 5.3.5). Each failure is listed in `summary.failures`, which makes the script roll back.

Not a third writer: the item path of `writeCloseLoop` is extended; no new module writes opportunity nodes. `lens` is not set (codebase 12; known scoring limit in 0.5). The hypothesis label is a prop and the epistemic type, never a name prefix (codebase 24).

`writeOpportunityNode` change: optional `epistemic_type` param, allowed `hypothesis` or `recommendation`, default `recommendation` (unchanged for every existing caller). An out-of-set value refuses `invalid_epistemic_type`. [CTO] CTO-5.

## 7. Closing the two doors (OR-1)

### 7.1 General card

In `_promoteCardSubject` (`lib/mcp/tools/gate.cjs` 208-264), before the confirm of an `opportunity` row: read its `properties.lifecycle`; when it is `candidate`, return `{subject_confirmed: false, subject_skip_reason: 'opportunity_not_qualified'}`. Claims and qualified opportunities are unchanged. No command, skill or lib file renders an opportunity-subject card today (R5.14), so no user surface loses a route. `qualifyCandidate` confirms through `navigation.confirmNode` directly and is unaffected. [OWNER] OR-1.

Pins that move: `tests/test-355-gate-opportunity-promotion.cjs` Case A seeds a default (`candidate`) opportunity and expects `confirmed` (R5.15): its fixture moves to `lifecycle: 'qualified'`, and a new Case F asserts that a `candidate` subject stays `proposed` with `opportunity_not_qualified`. `tests/test-365-floor-gate.cjs` G6 moves the same way. The Phase 355 comment "every opportunity path is byte-identical to Phase 355" (gate.cjs 256-257) is updated.

### 7.2 Commit door

In `openCommitDraft` (`lib/core/navigation/decision-audit.cjs` 669-679), after the `about_node_unknown` check: when the about node is an `opportunity` with `lifecycle: candidate`, refuse `about_node_not_qualified`. This is an input refusal like `about_node_unknown`, not one of the 9 audit REFUSAL_CODES (R5.3), so the frozen agent file, the 9-code lists and the `commands/commit.md` table do not change (R5.4). `commands/commit.md` Step 1 gains one sentence: "An opportunity that is still a candidate cannot be committed to; qualify it first." The 407 fixtures use claims as about nodes and stay green (R5.5). A new leg in `tests/test-407-decision-audit-core.cjs` asserts the refusal. [OWNER] OR-1.

## 8. Theo (CTO-1)

- Zero Theo or brain calls during a run.
- `data/minto-opportunity-theo-recipe.json`: the keys of the 407 sidecar (`_comment`, `surface: "structure-argument opportunity mode"`, `recipe_id: null`, `recipe_version: null`, `read_at: null`, `status: "none (no Theo recipe yet)"`, `note`). The expected recipe id `minto-opportunity-pyramid` version 1 is named in the note only, never as a value (THEO-CONSUMPTION rule 2).
- Every run shows: "These steps come from the MindrianOS method text, not from Theo this time." [OWNER] decision 18.
- The mode never reads `framework_steps("The Pyramid Principle")` as its steps (R4.2).
- Later phase: the authoring-time recipe read, with a typed Part 8 guard row for the recipe id (R4.4).

## 9. Three surfaces

| Surface | What happens |
|---------|--------------|
| Claude Code CLI | Full mode: S0 read, agent dispatch, the question card, `check`, `render`, the filing card, `file`, the next-move card. |
| Desktop Code tab, local session | Same as the CLI. A cloud session has no room: the pyramid is shown and the mode says nothing can be filed. |
| Desktop chat (chat and Cowork, one surface) | The skill's opportunity block runs in the same context (no agent assumed). The script cannot run, so the pyramid carries two labels: "The Complication and the categories were reasoned in this conversation, not by a separate fresh reader." and "This pyramid was not checked by the validator." Nothing is filed; the mode says filing runs from Claude Code. Stated tri-polar skip (bono.md 127 precedent). The MCP `methodology` route does not offer the mode (CTO-7). |

[CTO] CTO-2.

## 10. Part 8 proof obligations

1. Zero Theo or brain calls in a run: a static test that the opportunity block and the new reference name no `brain_*`, Theo tool, WebSearch, WebFetch, `chain_run` or `research_run` (T11).
2. The agent declares no network tool (T12).
3. The script makes no network call: a canary spies on `net`, `tls`, `http`, `https`, `dns` and `child_process` during `check`, `card` and `file` on a fixture room and asserts zero calls (T13). A require-graph test that the script loads no Brain client is NOT possible: `lib/core/navigation.cjs` loads `brain-client.cjs` at require time (R6.14). Loading is not calling; the canary proves the call side.
4. Filing is local room.db and room files only, through the navigation chokepoints and `fileArtifact`. [HOUSE] Part 9.
5. Edge properties are enum or scalar only (T8).

## 11. File-change table, pins and generated files

### 11.1 New files

| Path | What |
|------|------|
| `references/methodology/structure-argument-opportunity.md` | The restyled method for the mode, with the record and agent schemas, the decision 18 line and the owner text sha256. |
| `agents/opportunity-pyramid-reasoner.md` | The reasoner (section 3). |
| `lib/core/opportunity-pyramid.cjs` | Validator, renderer, candidate set and set hash. |
| `scripts/opportunity-pyramid-run.cjs` | `check`, `card`, `render`, `file` (switch-case router). |
| `data/minto-opportunity-theo-recipe.json` | Static sidecar. |
| `tests/test-<phase>-opportunity-mode.cjs` and siblings, `tests/run-all-<phase>.sh` | Section 12. |

### 11.2 Changed files

| Path | Change |
|------|--------|
| `commands/structure-argument.md`, `skills/structure-argument/SKILL.md` | Fork text; Setup step 1 conditional; mode conditions on the 80/20 line and "When Complete"; the fenced opportunity block (byte-equal); Seed line R3.11; two hitl stages; one hitl_why clause; help_jtbd and job_when (OR-4). Description, teaching, connector, `produces`, `frameworks`, `autonomous_safe` unchanged. |
| `references/methodology/structure-argument.md` | Closing section "Opportunity mode" (CTO-7). |
| `lib/core/close-loop-writer.cjs` | `candidateOnly` option (section 6). |
| `lib/core/navigation/typed-opportunity.cjs` | Optional `epistemic_type` (CTO-5). |
| `lib/mcp/tools/gate.cjs` | `opportunity_not_qualified` (7.1). |
| `lib/core/navigation/decision-audit.cjs` | `about_node_not_qualified` (7.2). |
| `commands/commit.md` | One sentence in Step 1 (7.2). |
| `lib/mcp/tools/views.cjs` | Named export `fileArtifact` next to `_internal` (additive). |
| `data/hitl-shape-backfill.json` | Two stages for the command entry (line 130). |

### 11.3 OR-4 text and measured values

| Field | Today (bytes) | Proposed (bytes) |
|-------|---------------|------------------|
| help_jtbd | "Build a Minto-Pyramid argument from your room's evidence." (57) | "Build a Minto-Pyramid argument from your room's evidence, or map the opportunities around a stuck problem." (106) |
| job_when | "my argument feels muddled and I cannot say why" (46) | "my argument feels muddled and I cannot say why, or my problem is stuck and every idea I have is a fix" (101; limit 160) |
| job_want, job_so, teaching, description | unchanged | unchanged |

The wording is a proposal for confirmation at plan review; the ruling (one clause) is fixed.

### 11.4 Pins and baselines

| Pin or baseline | Moves? | Measured value and reason |
|-----------------|--------|---------------------------|
| `tests/test-389-seed-structure.cjs` PIN_JTBD (28; Test 4.7) | Yes | 57 to 106 bytes (OR-4). |
| same, PIN_TEACHING (27; Test 4.6) | No | teaching unchanged. |
| same, Tests 3.3 and 3.4 fork regex (136, 138) | Yes | new fork text. |
| same, Test 5.1 stage count (176) | Yes | 3 to 5; Tests 5.2-5.4 unchanged. |
| same, Tests 1.3, 2, 6.1-6.6 | No | Seed block stays byte-equal across files; its text checks still pass; `autonomous_safe` true. |
| `tests/fixtures/400/description-bytes-baseline.json` 121, 245 | No | description unchanged (47). |
| `data/command-irreversibility-ledger.json` 636 text_hash `56cfb268...1a47` | No | the hash covers command, teaching and the registry `jtbd_summary`, none of which change (R3.18, recompute PROVEN). |
| `data/command-registry.json`, `ui/mindrian-workspace-mod/assets/command-registry.json` | Regenerated | job_sentence.when; `tests/test-400-job-sentences.cjs` S2 then holds. |
| `tests/test-400-job-sentences.cjs` agent count (192) and NEW_AGENTS (180) | Yes | 18 to 19; add the new agent. |
| `tests/fixtures/400/description-bytes-additions.json` | Yes | add the agent description bytes. |
| `tests/helpers/omit-claudemd-list.cjs` | Yes | add the agent. |
| `tests/test-401-tool-grants.cjs` G3 EXPECT totals | Yes | host files and entries grow with one agent (exact delta UNVERIFIED). |
| `data/connector-coverage-ledger.json`, `data/brain-orchestration-projection.json` | Regenerated | the new agent (`build-orchestration-projection --check`). |
| `data/hitl-shape-backfill.json` | Yes | two stages. |
| `dist/generic-claude-dir/...`, `dist/zed/...` skill copies | Regenerated | `scripts/build-dist-bundles.cjs`. |
| `tests/test-355-gate-opportunity-promotion.cjs` Case A | Yes | fixture lifecycle `qualified`; new Case F. |
| `tests/test-365-floor-gate.cjs` G6 | Yes | fixture lifecycle `qualified`. |
| `tests/test-407-decision-audit-core.cjs` | New leg | `about_node_not_qualified`. |
| `tests/test-407-freeze-pin.cjs`, 407 REFUSAL_CODES lists | No | agent file and the 9 codes unchanged (R5.3, R5.4). |
| `tests/test-223-close-loop.cjs` | New legs | `candidateOnly`; existing legs unchanged. |
| `tests/test-359-prose-budget.cjs` | UNVERIFIED | it names gate.cjs symbols; the plan checks it. |
| MCP tool schemas and wire fixtures (`test-270`, `384-s7` golden, `267` wire snapshots, `mcp-adapter.ts`, `test-276`) | No | no MCP op in v1. |

## 12. Tests (amended)

| Id | What it checks | Kind |
|----|----------------|------|
| T1 | Fork text has four values in command and skill; the opportunity block exists once in each and is byte-equal; Setup step 1 is conditional. | text pin |
| T2 | The block says the mode is never taken inside a chain run; `file` with no gate refuses `gate_required`. | text pin and script |
| T3 | The block and the new reference hold no "Lead with the answer" and no "problem-definition"; the base reference's closing section names the mode reference. | text pin |
| T4 | `check`: the no-answer lexicon, the tag rule, the digit rule, the counts, the cycle rule, the style rule, each fails on a crafted record and passes on a good one. | unit (module) |
| T5 | Agent schemas: enums, 2 to 5 categories, `input_question` equality. | unit |
| T6 | `card`: the candidate set and `set_hash` are stable for the same record and change when a candidate changes. | unit |
| T7 | Receipt: `file` refuses `gate_mismatch` (other ids, a subject, single mode), `gate_not_approved` (reject, defer), `gate_expired`; accepts an approved matching gate. | integration (fixture room) |
| T8 | Candidates: `opportunity`, `candidate`, `proposed`, epistemic `hypothesis`; one DERIVED_FROM to `claim:artifact:<id>` and one SUPPORTS per room source, edge properties scalar only; a missing target refuses with zero rows written; a mixed batch with one bad item writes nothing. | integration |
| T9 | Identity: a second `file` for the same pyramid refuses `candidate_exists` with the node's state; a confirmed or rejected node is never merged. | integration |
| T10 | The pyramid file is at `opportunity-bank/<slug>/<slug>.md`; `listOpportunities` and `computeOpportunityBankState` do not count it; the `claim:artifact` node is `hypothesis`. | integration |
| T11 | Part 8 static: no Brain, Theo, web, chain or research tool named in the block or the reference. | text pin |
| T12 | Agent frontmatter: no network tool; `omitClaudeMd` true; CIRS excluded. | text pin |
| T13 | Canary over `check`, `card`, `file`: zero network or child process calls. | canary |
| T14 | The harvest surfaces a filed candidate on a fixture room that also holds the pyramid folder, and does not dedupe it. | integration |
| T15 | `templateForCommand('/mos:structure-argument opportunity') === null`; template count unchanged. | unit |
| T16 | Door 1: a general card on a `candidate` opportunity leaves it `proposed` with `opportunity_not_qualified`; a `qualified` one confirms as before. | integration |
| T17 | Door 2: `openCommitDraft` refuses `about_node_not_qualified` for a `candidate`; accepts a `qualified` opportunity and a claim. | integration |
| T18 | `writeOpportunityNode` `epistemic_type`: default `recommendation` unchanged; `hypothesis` accepted; another value refused. | unit |
| T19 | `writeCloseLoop` without `candidateOnly` is unchanged (existing 223 legs green). | regression |
| T20 | Decision 18 line present in the reference and in rendered output; the sidecar has `recipe_id` null and `status` none. | text pin |
| T21 | Shape declaration check passes with 5 stages. | gate |

## 13. v1 phase cut

**v1 (CLI and local Desktop Code tab; Desktop chat shows only):** the reference; the fenced block and frontmatter edits; OR-4 text; the agent; the module and script; the `candidateOnly` option; the `epistemic_type` option; both door closures; the static sidecar; the next-move card; tests T1 to T21; the pin moves in 11.4.

**Waits:**
- v1.1: an MCP op for candidate filing from the Desktop chat (a written payload field, the same receipt, the schema and fixture moves).
- After Phase 407 section 9 (qualify live): a "Qualify these candidates" option and an on-demand harvest.
- After Theo publishes the variant: the authoring-time recipe read and its Part 8 guard row.
- Separate quick tasks: a harvest lane or lens for this source; repair of the hand-run room (claim nodes, `meeting:` source path, the top-level file); the stale "ONLY path" comment in qualify-opportunity.cjs.

## 14. Out of scope

- Any change to the quick, deep or seed behaviour beyond the fork text and the Seed line.
- Building qualify.
- An opportunity audit at qualify (R-B, deferred).
- Changes to the decision-auditor agent or the 407 kill-test files.

## 15. Review resolution

Outcome words: **fixed** (with the section), **contested** (with checkable evidence), **owner** (sent to the owner; the ruling is named).

| # | Reviewer | Finding | Outcome |
|---|----------|---------|---------|
| 1 | zoom-out | 1 Major: verdict understates the mode | fixed, 0.1 and CTO-7 |
| 2 | zoom-out | 2 Major: mode not findable through routing and help | owner, OR-4; values in 11.3, 11.4 |
| 3 | zoom-out | 3 Major: answer-first text not fenced in the body | fixed, CTO-7, T3 |
| 4 | zoom-out | 4 Major: tests need code | fixed, CTO-2, section 4, T4-T7 |
| 5 | zoom-out | 5 Major: scope too large | fixed, CTO-1, CTO-2, CTO-9, section 13 |
| 6 | zoom-out | 6 Major: close-loop spine missed | owner, OR-1; fixed in section 6 |
| 7 | zoom-out | 7 Major: pyramid listed in the bank | fixed, CTO-4, T10 |
| 8 | design | F1 Blocker: doors stay open | owner, OR-1 (option b); fixed in section 7 |
| 9 | design | F2 Major: Q1 costs (floor, label) | fixed, CTO-5; floor: candidates cannot be confirmed by card at all (7.1) |
| 10 | design | F3 Major: silent upsert merge | fixed, CTO-6, section 6, T9 |
| 11 | design | F4 Major: no code fence or approval binding | fixed, CTO-3, section 5, T7 |
| 12 | design | F5 Major: own-reference condition fails on CLI and MCP | fixed, CTO-7, section 9 |
| 13 | design | F6 Major: pyramid listed | fixed, CTO-4 |
| 14 | design | F7 Major: run-time recipe read | fixed, CTO-1, section 8 |
| 15 | design | F8 Major: no code for tests | fixed, CTO-2, section 4 |
| 16 | codebase | 1 Blocker: R8.9 fix targets wrong node | fixed, CTO-5; research R6.12, R8.9 |
| 17 | codebase | 2 Blocker: T13 cannot pass | fixed, CTO-4, T10; research R6.2, R6.9 |
| 18 | codebase | 3 Blocker: existing candidate producers ignored | owner, OR-1; fixed in section 6; research R10.3.1 |
| 19 | codebase | 4 Major: no transaction named | fixed, 5.3 step 5 (`withRoomTx`, close-loop pattern) |
| 20 | codebase | 5 Major: edge type | fixed, CTO-6 (DERIVED_FROM and SUPPORTS) |
| 21 | codebase | 6 Major: fixed `recommendation` label | fixed, CTO-5 |
| 22 | codebase | 7 Major: stage-count pin | fixed, 11.4 |
| 23 | codebase | 8 Major: chain fence has no mechanism | fixed, CTO-3 |
| 24 | codebase | 9 Major: approve not bound to the write | fixed, 5.1-5.3 |
| 25 | codebase | 10 Major: sidecar pattern broken | fixed, CTO-1 |
| 26 | codebase | 11 Major: MCP op steps unstated | fixed by removal: no MCP op in v1 (CTO-2); v1.1 in section 13 |
| 27 | codebase | 12 Major: `evidence_ids` and `lens` misuse | fixed, section 6 (`extraProps`, no `lens`) |
| 28 | codebase | 13 Major: other read-only agents not assessed | fixed, CTO-10; research R11 |
| 29 | readiness | B1 Blocker: chat op cannot be built | fixed, CTO-2 |
| 30 | readiness | B2 Blocker: fence and approve have no code | fixed, CTO-3 |
| 31 | readiness | M1 Major: provenance edge unspecified | fixed, CTO-6. Contested in part: the reviewer recommended SOURCED_FROM through `writeProvenanceEdge`; DERIVED_FROM is chosen because the harvest reads DERIVED_FROM for lens and dedup (opportunity-harvest.cjs 330-334, 644-651) and the opportunity door allows only D-04 types (typed-opportunity.cjs 97-99). |
| 32 | readiness | M2 Major: "Qualify now" cannot work | fixed, CTO-8 |
| 33 | readiness | M3 Major: listing collision | fixed, CTO-4 |
| 34 | readiness | M4 Major: R8.9 fix wrong field | fixed, CTO-5 |
| 35 | readiness | M5 Major: pins and generated files unlisted | fixed, 11.4 |
| 36 | readiness | M6 Major: `full` precedent | fixed, section 1, T15 |
| 37 | readiness | M7 Major: Theo section contradicts precedent | fixed, CTO-1 |
| 38 | readiness | M8 Major: Part 8 tests weak | fixed, section 10, T11-T13. Contested in part: the require-graph test (c) cannot pass because `navigation.cjs` loads `brain-client.cjs` at require time (R6.14); the canary covers the call side instead. |
| 39 | readiness | M9 Major: no step contract, no schema | fixed, sections 2, 3, 4 |
| 40 | readiness | M10 Major: no file-change list | fixed, 11.1, 11.2 |

Minor findings, one line each: zoom-out 8 (CTO-5), 9 (CTO-6), 10 (CTO-3), 11 (section 2 S0 rule), 12 (CTO-8); design F9 (research R4.4 corrected; no run-time call), F10 (CTO-5), F11 (CTO-6; `degreeOf` PROVEN, R5.10), F12 (known limit in 0.5), F13 (no MCP op in v1, no tool-surface pin moves), F14 (receipt read back in 5.3 step 6); codebase 14 (research R5.13), 15 (R5.8), 16 (R3.15), 17 (section 1 Seed line), 18 (R3.7), 19 (R6.1), 20 (R6.3), 21 (R5.12), 22 (R9.3), 23 (section 6 `section`), 24 (section 6, no name prefix), 25 (not used; DERIVED_FROM through `linkOpportunityEvidence`), 26 (5.3 step 6), 27 (unchanged, as marked); readiness minor 1 (S0 rule), 2 (fork stays an undeclared text question, section 1), 3 (sha256 only, section 4), 4 (S4 gets the Situation only), 5 (identity keyed on the pyramid, T9), 6 (5.3 step 6).

Count of the 40 Blocker and Major rows: fixed 34; owner 4 (rows 2, 6, 8, 18, each ruled by OR-1 or OR-4 and then fixed); fixed with a contested part 2 (rows 31, 38).

## 16. Open questions

No new owner decision is open. One confirmation for plan review: the exact OR-4 wording in 11.3.

Technical checks left to the plan (UNVERIFIED): whether an agent can declare an empty tools list; the `test-401` G3 delta; whether `test-359-prose-budget` pins the gate.cjs lines that change; a run of core `fileArtifact` with a nested section.

## 17. Reading list for a second Goldfish round

This file; the research file revision 2; `lib/core/close-loop-writer.cjs` 158-490; `scripts/close-loop.cjs` 165-245; `lib/mcp/tools/gate.cjs` 208-264, 1759, 1832; `lib/core/navigation/room-projection.cjs` 385-473; `lib/core/navigation/decision-audit.cjs` 669-679; `lib/core/navigation/typed-opportunity.cjs` 201-406; `lib/core/opportunity-ops.cjs` 158-188; `lib/mcp/tools/views.cjs` 329-391, 444-452; `tests/test-389-seed-structure.cjs`.
