# SEED-174 research: the opportunity mode of /mos:structure-argument

Elephant step of the EGM method (CLAUDE.md, "GSD with EGM"). Date 2026-12-11. Branch main. Design only: no code, command or skill changed.

Marks used in this file:
- **PROVEN**: read in the named file at the named line, or seen in a command result in this session.
- **ASSUMED**: a reasoned guess. It is not checked in code.
- **UNVERIFIED**: a check that was possible but did not run.

Short names used below:
- "Owner text" = `.planning/seeds/source/2026-12-11-minto-pyramid-pure-logic-framework.md` (1392 lines, verbatim).
- "Seed" = `.planning/seeds/SEED-174-opportunity-mode-of-structure-argument-minto-pure-logic.md`.
- "The command" = `commands/structure-argument.md`. "The skill" = `skills/structure-argument/SKILL.md`. "The reference" = `references/methodology/structure-argument.md`.
- "Hand run" = `<a test room>/opportunity-bank/<hand-run pyramid>.md` and its rows in that room's `.mindrian/room.db` (read only, opened with `mode=ro`).

---

## 1. Owner ruling and trigger

| # | Fact | Where | Mark |
|---|------|-------|------|
| 1.1 | The owner chose a MODE of `/mos:structure-argument`, not a new command. The card named the cost: two jobs share one command. | Seed lines 18-20 | PROVEN |
| 1.2 | Trigger: plan 407-11 finished. `.planning/STATE.md` line 9524 says "Stopped at: Completed 407-11-PLAN.md", and `407-11-SUMMARY.md` exists. The trigger is met. | STATE.md 9524; `.planning/phases/407-*/407-11-SUMMARY.md` | PROVEN |
| 1.3 | The seed already proposes five adaptations (evidence posture, isolation by surface, house output style, candidate-only filing, Theo variant). The seed marks them "proposed; to confirm at planning". | Seed lines 29-35 | PROVEN |
| 1.4 | Owner ruling of 2026-12-11 (seed line 35): the method enters Theo as a variant of The Pyramid Principle, not as a duplicate framework. | Seed line 35 | PROVEN |

## 2. The owner's method text: what it requires

| # | Requirement | Owner text lines | Mark |
|---|-------------|------------------|------|
| 2.1 | Identity: a pure reasoning engine that turns a challenge into an opportunity landscape. | 6-8, 23 | PROVEN |
| 2.2 | It never uses web search, tool calls, MCP, external databases or knowledge graphs, or file system operations "during analysis". | 17-21, 1391 | PROVEN |
| 2.3 | Five phases in fixed order: 0 pre-analysis, 1 context discovery, 2 SCQA, 3 MECE, 4 pyramid assembly. | 27-68 | PROVEN |
| 2.4 | Phase 0: query decomposition (explicit, implicit, success state), domain map with confidence, complexity class (simple 2-3 categories, moderate 3-4, complex 4-5), 2-3 candidate MECE frameworks, constraints with reframe signals, reasoning strategy. | 73-200 | PROVEN |
| 2.5 | Phase 1: stated and unstated elements, assumption surfacing (valid, what if opposite), direct, indirect and hidden stakeholders, knowledge baseline by confidence plus gaps, synthesis for SCQA. | 204-357 | PROVEN |
| 2.6 | Phase 2: Situation chain with a 4-item quality check; Complication by a 7-thought ISOLATED chain with five paradox types; Question by a 5-step chain with a transformation test and a MECE productivity test; two rejected alternative questions recorded. | 361-570 | PROVEN |
| 2.7 | ANSWER is skipped: "We reveal POSSIBILITIES, not PRESCRIPTIONS". | 494-506, 1350-1351 | PROVEN |
| 2.8 | Phase 3: the MECE step gets ONLY the strategic question as input (isolation), picks a framework type (time, structure, stakeholder, process, impact), runs an 8-thought chain, validates ME, CE and same abstraction level after generation. | 573-725 | PROVEN |
| 2.9 | Revision protocol: a failed validation starts a NEW isolated chain ("Do not patch, regenerate"); at most 3 cycles; after 3, "Document limitation, proceed with best attempt". | 726-748 | PROVEN |
| 2.10 | Phase 4: bottom up. L3 supporting points (2-4 per category), L2 one key insight per category ("[Category] reveals that [insight], which suggests [opportunity]"), L1 one main message. | 848-981 | PROVEN |
| 2.11 | Pyramid validation: vertical (summary), horizontal (same type), ordering (time, structure, importance, process); SCQA alignment check ("reveal opportunity, not prescribe solution"). | 983-1063 | PROVEN |
| 2.12 | Opportunity framing: eliminate, reduce, raise, create per constraint; opportunity type, value dimension, competitive position. | 1065-1083 | PROVEN |
| 2.13 | Output: executive summary, the five phase outputs, a visual, a reasoning transparency block (isolation points, key decisions, assumptions, limits), a quality checklist. | 1210-1344 | PROVEN |
| 2.14 | Eight core principles: no answers; isolation sacred; transparency; validation before output; opportunity framing always; assumptions acknowledged; reasoning traced; revision expected. | 1348-1373 | PROVEN |
| 2.15 | Isolation applies to exactly two steps: Complication and MECE. | 1376-1388 | PROVEN |
| 2.16 | The owner text uses emoji headings, box-drawing ASCII templates and an "em dash" in many lines (for example line 80 "Step 1" followed by an em dash). House rules forbid emoji, ASCII decision boxes and em dashes in output. | 1, 6, 29-68, 80 | PROVEN |
| 2.17 | The owner text has no human step. It assumes one reasoning pass from the user's message to the full output. | whole text; no "ask the user" step between 27 and 1388 | PROVEN |
| 2.18 | The owner text has no filing, no room, no claim and no evidence source. L3 "evidence gathering" draws on "Domain knowledge" and "Logical inference" (lines 893-897). | 893-897 | PROVEN |

## 3. What /mos:structure-argument does today

| # | Fact | Where | Mark |
|---|------|-------|------|
| 3.1 | Description "Structure an argument with Minto + SCQA + MECE"; help_jtbd "Build a Minto-Pyramid argument from your room's evidence."; job "my argument feels muddled", "find the missing premise and make the case hold". | command 3-4, 19-21 | PROVEN |
| 3.2 | Declared HITL: stage "pyramid build" F.9 ordered; "seed evidence card" F.0 gate; "decide" F.1 gate. | command 7-17 | PROVEN |
| 3.3 | `autonomous_safe: true`; `produces: "room/**/argument/*"`; connector `sub_mode: pyramid-argument`, `filing: fileEvidenceWithReadback`, `posture: hold`, `sensor_triggers: [SENS-06]` (the skill has `[]`). | command 39-59; skill diff line 52 | PROVEN |
| 3.4 | The fork question is text: "Quick pass, deep dive, or seed?" | command 89 | PROVEN |
| 3.5 | Quick and deep follow the reference phases: SCQA, MECE tree, 80/20, root cause, workplan. | command 91-93; reference 34-94 | PROVEN |
| 3.6 | The reference's SCQA row "Answer: Your recommendation"; voice "Lead with the answer. Then prove it."; Phase 5 workplan "Lead with the answer". | reference 23, 45, 88-94 | PROVEN |
| 3.7 | The artifact template files to `problem-definition` and holds Answer, issue tree, root causes and a workplan with owners and deadlines. | reference 96-146 | PROVEN |
| 3.8 | The Seed precedent: a third fork value, offered only when no room is bound and a person is present; "never taken inside a chain run, because a chain has no person at the card". | command 95-100 | PROVEN |
| 3.9 | The Seed draft pyramid puts "the answer on top". | command 106, 112 | PROVEN |
| 3.10 | Filing today: "Ask: File this to problem-definition? before writing." | command 125-126 | PROVEN |
| 3.11 | Desktop and Cowork note: without a shell the pyramid steps run from the conversation alone. | command 120 | PROVEN |
| 3.12 | The skill mirrors the command. Differences: license line, `sensor_triggers`, and the root path expression. | `diff` of the two files (this session) | PROVEN |
| 3.13 | Pins: `tests/test-389-seed-structure.cjs` pins teaching and help_jtbd text (lines 27-28, 156-157) and the regex `/Quick pass, deep dive, or seed\?/` in the command and the skill (lines 136, 138). | test-389-seed-structure.cjs 27-28, 136-138, 156-157 | PROVEN |
| 3.14 | `tests/test-389-full-pyramid.cjs` line 120 pins the door `/mos:structure-argument full`, so an argument word already selects a depth. | test-389-full-pyramid.cjs 120-121 | PROVEN |
| 3.15 | `tests/fixtures/400/description-bytes-baseline.json` pins the description byte count 47 for the command (line 121) and the skill (line 245). | fixture 121, 245 | PROVEN |
| 3.16 | The command is stage 1 of `pipelines/thesis` (input: the user's thesis; output: "Core argument (Minto answer-first statement)"). | `pipelines/thesis/01-structure-argument.md` 1-30 | PROVEN |
| 3.17 | `data/connector-registry.json` carries `pyramid-argument` at lines 1264 and 2599. | registry grep | PROVEN |

## 4. Theo canon for The Pyramid Principle (generic handle only)

| # | Fact | Where | Mark |
|---|------|-------|------|
| 4.1 | `framework_steps("The Pyramid Principle")` returned 5 steps, all `orchestrationStatus: draft`, flow `ordered-dependency`: (1) Say what you actually believe; (2) Set the situation and the complication; (3) Name the question and land the answer; (4) Group the reasons under the answer; (5) Test the page on a stranger. | theo-context call, this session | PROVEN |
| 4.2 | Step 1 expected output: "A one-sentence answer: the conclusion stated as a claim". Step 3: "the answer word for word the sentence from the first step". | same call | PROVEN |
| 4.3 | "Minto Pyramid" is a stored alias of The Pyramid Principle (`frameworkIdentities.resolved[0].aliases`). | same call | PROVEN |
| 4.4 | A call to `normalize_framework_name` with the generic text "Minto Pyramid" was stopped by a plugin PreToolUse Part 8 hook ("part 8 -- this may leak unknown"). The text was a framework name, not room content. | hook reply, this session | PROVEN (the block); ASSUMED (that it is a false positive of the hook's word match) |
| 4.5 | Theo has no recipe `minto-opportunity-pyramid` and no `method_recipe` read tool today (brief). No call was made to check it. | brief | UNVERIFIED |

## 5. Phase 407 commit door and the qualify step

| # | Fact | Where | Mark |
|---|------|-------|------|
| 5.1 | The commit door records pursue, adopt or recommend about one existing room node, after a fresh read-only auditor (`decision-auditor`, tools Read only). | `commands/commit.md` 61-116; `agents/decision-auditor.md` 1-25 | PROVEN |
| 5.2 | The door refuses only `about_node_unknown` (missing or a `memory_event`) and `about_node_is_draft`. Any other node type, including a proposed `opportunity`, can be the about node. | `lib/core/navigation/decision-audit.cjs` 669-679 | PROVEN |
| 5.3 | In the Desktop chat the door offers only the override card (`no_audit`). | `commands/commit.md` 118-127 | PROVEN |
| 5.4 | R-B: the opportunity audit fires at qualify; deferred by R-D. R-E: a room can start from anything; only an export that names a commitment needs the licence. | `docs/designs/2026-12-10-decision-audit-from-hire-your-mck.md` section 8, lines 221-237 | PROVEN |
| 5.5 | Section 9: "first a real qualify step"; "`qualifyCandidate` has no production caller today". | same doc, section 9 line 240 | PROVEN |
| 5.6 | `qualifyCandidate` is defined at `lib/core/eureka/qualify-opportunity.cjs:190` and exported at 626. A grep of `lib`, `scripts` and `mcp-server` found no caller outside that file. | grep this session | PROVEN |
| 5.7 | `qualifyCandidate` mints or finds an `opportunity` node, confirms it, advances lifecycle to `qualified`, and banks a file through `bankOpportunity`. It is "the ONLY path that files into opportunity-bank/" by its own comment. | qualify-opportunity.cjs 175-255 | PROVEN |
| 5.8 | The qualify surface reads candidates from `<room>/.mindrian/last-opportunity-harvest.json`. | `commands/qualify-opportunity.md` 63-66; qualify-opportunity.cjs 12-16 | PROVEN |
| 5.9 | The harvest producer scans five lanes. Lane `eureka_proposal` takes every node of type `opportunity` with `lifecycle: candidate`. It does not scan `claim` nodes. | `lib/core/eureka/opportunity-harvest.cjs` 138, 544-553 | PROVEN |
| 5.10 | The harvest hard gate is connection count at least 1 (node degree for a one-node lane). | opportunity-harvest.cjs 662-670 | PROVEN |
| 5.11 | The harvest runs from `scripts/scout-cadence-runner.cjs:518`. How often it runs in a navigator session is not checked. | grep this session | PROVEN (caller); UNVERIFIED (cadence) |
| 5.12 | A general `gate_render` card whose `subject_node_id` is a proposed `opportunity` confirms that node on approve, with no floor check (claims get the floor; opportunities do not, D-21). | `lib/mcp/tools/gate.cjs` 245-262 | PROVEN |

## 6. Opportunity filing paths that exist

| # | Fact | Where | Mark |
|---|------|-------|------|
| 6.1 | `room_content file-opportunity` validates a funding-shaped schema (title, program, funder, source_url, amounts, deadline) and writes `methodology: opportunity-scan` with `funder`, `amount_floor`, `amount_ceiling`. It writes no graph node. | `lib/mcp/tool-router.cjs` 325-340, 1216-1240; `lib/core/opportunity-ops.cjs` 678-715 | PROVEN |
| 6.2 | `/mos:opportunities` is the grants pipeline ("Discover and manage grants"); its `file` subcommand is "after scan confirmation". | `commands/opportunities.md` 3, 63-72, 131-137 | PROVEN |
| 6.3 | `writeOpportunityNode(db, params)` upserts a typed `opportunity` node, born `proposed`, lifecycle default `candidate`, with an initial `stage_history` entry and `evidence_ids`. | `lib/core/navigation/typed-opportunity.cjs` 181-201 | PROVEN |
| 6.4 | Precedent: the research planner files a navigator-approved candidate as `writeOpportunityNode(... lifecycle: 'candidate', evidence_ids ...)` plus a card file `opportunity-bank/<date>-research-<slug>.md` with `status: proposed`. | `lib/core/research-planner/filing.cjs` 791-820 | PROVEN |
| 6.5 | `/mos:explore-opportunity` runs four legs on a QUALIFIED opportunity and refuses a candidate with `not_qualified`. Its output is a "Minto-shaped explored artifact" with cited sources. | `commands/explore-opportunity.md` 1-30, 70-86, 165-173 | PROVEN |
| 6.6 | `pipelines/discovery/CHAIN.md` runs explore-domains, think-hats, analyze-needs for "Pre-Opportunity, Discovery" ventures. | CHAIN.md 1-20 | PROVEN |

## 7. Claim provenance API

| # | Fact | Where | Mark |
|---|------|-------|------|
| 7.1 | The provenance edge is `SOURCED_FROM`. `writeClaimNode` writes it in the same write unit when `sourceNodeId` is given, or, with `inferSource`, when it finds a source (a source-segment node id, a meeting artifact, or a 12-character artifact id). An edge failure rolls the node back. | `lib/core/navigation/CONTEXT.md` 19-25 | PROVEN |
| 7.2 | `artifact_file` links its `claim:artifact:<id>` node to its own Artifact node (`reasoning-write.cjs:259`). | CONTEXT.md 25 | PROVEN |
| 7.3 | The repo's `claim_write` accepts `source_node_id` and sets `inferSource: true`, origin `claim_write`. | `lib/mcp/tools/claim.cjs` 109-110, 186-199 | PROVEN |
| 7.4 | The `claim_write` schema loaded in THIS session has `source_segment` but no `source_node_id`. The installed plugin is older than the repo for this tool. | tool list of this session | PROVEN |
| 7.5 | Callers that do not opt in (scripts, close-loop, graph derivation) write no provenance edge. | CONTEXT.md 27 | PROVEN |

## 8. The hand run (a test room, 2026-12-11)

| # | Fact | Where | Mark |
|---|------|-------|------|
| 8.1 | Artifact `<artifact-id>`, `type: opportunity-pyramid`, filed in `opportunity-bank/`. Frontmatter: method = owner text, opportunity mode; Complication and MECE each by a fresh-context agent that saw only its input; "every line is a hypothesis; no answer is prescribed"; evidence basis = the room's record. | artifact lines 1-9 | PROVEN |
| 8.2 | It shows S, C (paradox type inverse), strategic question, L1, four L2 categories (Design, Measure, Sell, Reallocate) with L3 points, ERRC, validation, method note, limits. Phases 0 and 1 and the reasoning trace are NOT in the artifact. | artifact 11-61 | PROVEN |
| 8.3 | L3 points cite the room's own record, including numbers marked "declared distributions, not plant data". This is not pure logic: it reads room evidence. | artifact 29, 44-46 | PROVEN |
| 8.4 | Validation recorded CE "partial" and same-abstraction "partial" (Reallocate is a consequence phrased as an activity), and an anchoring risk (the question's three verbs steered the split). No regeneration cycle count is recorded. | artifact 52-55 | PROVEN |
| 8.5 | The "Method note" cites a Theo chain (Four Lenses of Innovation, then Jobs to Be Done) with tier words. | artifact 57-58 | PROVEN |
| 8.6 | Graph: 4 `claim` nodes, `knowledge_type: assumption`, `review_status: proposed`, text "Opportunity candidate (<category>): ...", each with `SOURCED_FROM` to `claim:artifact:<artifact-id>`. That node has `SOURCED_FROM` to the Artifact node and to `jtbd:explore`. L1 was not filed as a candidate. | room.db `edges`, `nodes` (read only) | PROVEN |
| 8.7 | The 4 claim nodes carry `source_path` `meeting:<session>:opportunity-pyramid:<artifact-id>:<category>`. The `meeting:` prefix comes from the source-segment key, not from a meeting. | room.db `nodes.source_path` | PROVEN (the value); ASSUMED (the cause) |
| 8.8 | No `opportunity` node was written. By 5.9, the 4 candidates are invisible to the harvest and so to `/mos:qualify-opportunity`. | 5.9 and 8.6 | PROVEN |
| 8.9 | The Artifact node has `epistemic_type: observation`, created by `system:hsi-to-graph`. A pyramid of hypotheses is labelled as an observation. | room.db node `opportunity-bank/<hand-run pyramid>.md` | PROVEN |

## 9. Decision 18, sidecar pattern, surfaces, HITL contract

| # | Fact | Where | Mark |
|---|------|-------|------|
| 9.1 | Decision 18 (OR-30): a methodology skill with its own method text runs from that text when Theo gives no usable steps, cannot be reached, or differs from the PWS source, and says: "These steps come from the MindrianOS method text, not from Theo this time." | `.claude/includes/decisions.md` line 22 | PROVEN |
| 9.2 | Sidecar pattern: `data/decision-audit-theo-recipe.json` holds `recipe_id`, `recipe_version`, `read_at`, `status` ("none (no Theo recipe yet)"). The recipe is read once at authoring time with no room content; the agent never calls Theo at run time. | `data/decision-audit-theo-recipe.json`; `docs/THEO-CONSUMPTION.md` 76-80 | PROVEN |
| 9.3 | THEO-CONSUMPTION rules: named keys only; never invent a value; tier said in four fixed phrases; a chain is only as strong as its weakest step. | THEO-CONSUMPTION.md 33-48 | PROVEN |
| 9.4 | HITL shapes are a closed set F.0 to F.9. F.0 = single approve, reject, defer on one item; F.1 = next move; F.8 = unordered basket; F.9 = ordered walk. `hitl_stages` records stage, shapes, mode (parallel, ordered, gate). | `docs/HITL-SHAPE-DECLARATION-CONTRACT.md` 39-81 | PROVEN |
| 9.5 | Surfaces: chat and Cowork are one Desktop chat in the cloud; local MCP only through the device bridge; full MindrianOS only in local Claude Code (CLI and local Desktop Code tab). Agents run in the chat only in Cowork-type sessions (ASSUMED in that doc, item 1). | `docs/CLAUDE-SURFACE-MODEL.md` 7-28, 92-96 | PROVEN (doc text) |
| 9.6 | The commit door treats the Desktop chat as "no agent here". | `commands/commit.md` 118-120 | PROVEN |

## 10. Fit facts (owner addition, 2026-12-11)

### 10.1 Method: owner text against the command, step by step

| Owner step | What the command does today | Agree or conflict | Mark |
|------------|-----------------------------|-------------------|------|
| Phase 0 pre-analysis (2.4) | No pre-analysis. The Seed decides the problem type silently (command 104). | Gap: new for the command. | PROVEN |
| Phase 1 context (2.5) | Reads `room/STATE.md` (command 84). No assumption, stakeholder or baseline step. | Partial agree (room read); the rest is new. | PROVEN |
| Situation (2.6) | SCQA Situation "stable context everyone agrees on" (reference 42). | Agree. | PROVEN |
| Complication isolated (2.6) | Complication "what changed"; "state it in one sentence" (reference 43, 47). No isolation. | Agree on role; isolation is new. | PROVEN |
| Question (2.6) | "The question the audience now has" (reference 44). | Conflict in purpose: the owner's question must OPEN possibility, the command's question leads to an answer. | PROVEN |
| No answer (2.7) | "Answer: your recommendation"; "Lead with the answer" (reference 23, 45, 91); Seed "the answer on top" (command 106). Theo step 1 and 3 demand an answer (4.2). | Direct conflict. | PROVEN |
| MECE isolated, validated (2.8, 2.9) | MECE tree with challenge questions (reference 51-60). No isolation, no regenerate rule, no cycle cap. | Agree on MECE; isolation and the revision protocol are new. | PROVEN |
| 80/20, root cause, workplan | Reference phases 3-5 (62-94): kill the trivial many, 5 Whys, owners and deadlines. | Not in the owner text. A workplan is a prescription: it conflicts with 2.7. | PROVEN |
| Pyramid bottom up, three rules (2.10, 2.11) | Pyramid top down ("start with the answer, then prove it", reference 11); MECE only. | Partial: the owner adds horizontal and ordering rules and builds bottom up. | PROVEN |
| ERRC and characterization (2.12) | None. | New. | PROVEN |
| Filing | `problem-definition`, answer plus workplan template (reference 96-146). | Conflict: the owner output is an opportunity landscape, which belongs with opportunities. | PROVEN |

Count: of 11 rows, 1 agrees, 3 agree in part, 4 are new to the command, 3 conflict. PROVEN (by the table above).

What the command gains if it carries the mode: a reasoning-first opener for "I do not know what the answer is yet" (the Seed covers only "I have a venture sentence"). ASSUMED.

What the command loses: a single teaching line ("Lead with the answer") now has an exception; the fork question pin changes (3.13); the thesis pipeline stage 1 (3.16) and `autonomous_safe: true` (3.3) can reach a mode that files candidates unless the mode is fenced like the Seed (3.8). PROVEN for the pins and flags; ASSUMED for the teaching cost.

### 10.2 Alternative homes, with evidence

| Home | For | Against | Mark |
|------|-----|---------|------|
| Mode of structure-argument (owner choice) | Same three tools (Minto, SCQA, MECE); the Seed proves the command already carries a second job with its own fork value and its own filing (3.8, 3.10). Theo alias "Minto Pyramid" points to the same framework (4.3). | The core rule of the base method and of Theo's steps is "answer first" (3.6, 4.2); the owner's core rule is "no answer". Default filing section differs. | PROVEN |
| `/mos:explore-opportunity` | Already produces a "Minto-shaped" opportunity artifact (6.5). | It starts from a QUALIFIED node and refuses candidates (6.5); it researches with web legs; the owner text forbids tools and produces candidates. Wrong stage. | PROVEN |
| `/mos:qualify-opportunity` | It is the place a candidate should go next (5.7, 5.8). | It is a gate over existing candidates, not a producer; `layer: loop` with one F.1 card. | PROVEN |
| `/mos:opportunities` | Owns the opportunity bank listing. | It is the grants pipeline; its filer is funding-shaped (6.1, 6.2). | PROVEN |
| A pipeline CHAIN.md (for example a stage in `pipelines/discovery`) | The discovery chain targets Pre-Opportunity ventures (6.6), the same navigator. | A chain stage needs a command to run; the pyramid would still live in some command. A chain runs stages with less human presence, and filing is material. | PROVEN (chain facts); ASSUMED (cost) |
| A separate command | Clean job, no shared pins. | Rejected by the owner on the card (1.1). | PROVEN |

Strongest alternative: none of the existing surfaces is a better producer. The closest competitor is a separate command, which the owner ruled out. The mode holds IF it carries its own reference, its own filing section and its own fence. ASSUMED (judgement on the table above).

### 10.3 Product fit

| # | Fact | Mark |
|---|------|------|
| 10.3.1 | No existing surface produces opportunity candidates from pure reasoning. The harvest produces candidates from graph events (5.9); the research planner from literature rows (6.4). | PROVEN (for the surfaces read); UNVERIFIED (a full scan of all 249+ surfaces did not run) |
| 10.3.2 | The bank path for a candidate today is: `opportunity` node `candidate` -> harvest -> qualify card -> `qualifyCandidate` -> bank file -> explore -> commit. The middle link (`qualifyCandidate`) has no production caller (5.5, 5.6). | PROVEN |
| 10.3.3 | The hand run's claim nodes skip that path (8.8). | PROVEN |
| 10.3.4 | A general card with an opportunity subject confirms it with no floor (5.12): a filing card built that way would qualify a candidate by the back door. | PROVEN |
| 10.3.5 | The commit door accepts a proposed candidate as its about node (5.2): a navigator can commit to a candidate that was never qualified. R-B puts that audit at qualify, deferred. | PROVEN |

### 10.4 User fit

| # | Fact | Mark |
|---|------|------|
| 10.4.1 | The existing job is "my argument feels muddled" (3.1). The mode's job is different: "I have a stuck problem and want to see where the opportunity could be, not be told what to do". | PROVEN (existing); ASSUMED (the new sentence) |
| 10.4.2 | The navigator: a founder or a translational scientist at Pre-Opportunity or Discovery stage (same stages as 6.6). | ASSUMED |
| 10.4.3 | What worked in the hand run: a clear inverse paradox; a strategic question that opens; four candidates each linked at birth to the pyramid; an honest limits section (8.1-8.6). | PROVEN (present in the artifact); ASSUMED (that it "worked" for the navigator) |
| 10.4.4 | What did not: candidates invisible to qualify (8.8); validation partials with no regeneration record (8.4); room evidence used against the pure-logic posture with no label per line (8.3); phases 0 and 1 and the trace missing from the artifact (8.2); the artifact node typed as an observation (8.9); a misleading `meeting:` source path (8.7). | PROVEN |

### 10.5 Fit risks

| # | Risk | What holds it back today | Mark |
|---|------|--------------------------|------|
| 10.5.1 | Fluent, confident opportunities from model knowledge with no source. Owner text L3 uses "domain knowledge" (2.18). | Proposed status (Part 9); provenance edge to the pyramid; the commit door audit. Nothing marks each line as reasoning in the graph. | PROVEN (holds); ASSUMED (the risk size) |
| 10.5.2 | Same-model "isolation" is not independent review (the hand run says so, artifact line 61). | A fresh-context agent; the label. | PROVEN |
| 10.5.3 | Numbers in L3 that look like facts (8.3). | Part 12 sourced-claims rule; the hand run's inline label. | PROVEN |
| 10.5.4 | Back-door qualify through a general card (5.12) or commit without qualify (5.2). | Nothing in code for candidates of this mode. | PROVEN |
| 10.5.5 | Running inside the thesis chain with no person (3.16, 3.3). | The Seed fence exists only for the Seed (3.8). | PROVEN |

## 11. Reuse inventory (Part 7)

| Need | Reuse | Mark |
|------|-------|------|
| File the pyramid artifact | `artifact_file` (MCP) and its `claim:artifact:<id>` link (7.2) | PROVEN |
| Candidate node | `writeOpportunityNode` lifecycle `candidate` (6.3), research-planner precedent (6.4) | PROVEN |
| Provenance edge for a node that is not a claim | `writeProvenanceEdge` in typed-claim.cjs (CONTEXT.md 29); or `evidence_ids` plus a `SOURCED_FROM` edge through `writeEdge` | PROVEN (exists); UNVERIFIED (accepts an opportunity source) |
| Qualify | `/mos:qualify-opportunity`, harvest lane `eureka_proposal` (5.8, 5.9) | PROVEN |
| Commit | `/mos:commit` (5.1) | PROVEN |
| Fresh-context isolation | The `decision-auditor` pattern: Read-only tools, `omitClaudeMd`, CIRS excluded (5.1) | PROVEN |
| Theo citation | Sidecar JSON (9.2); decision 18 line (9.1) | PROVEN |
| Gate cards | `gate_render` / `gate_answer`, `approving` ids | PROVEN (tool schema) |

## 12. Checks that did not run

- No Goldfish review yet (next EGM step).
- No full `ls commands agents skills pipelines` scan for every opportunity producer (10.3.1).
- No check of how `/mos:opportunities bank` lists a non-bank file such as a pyramid in `opportunity-bank/`. ASSUMED risk: it could list the pyramid as an opportunity.
- No check that `degreeOf` in the harvest counts a `SOURCED_FROM` edge. ASSUMED yes.
- No Theo call for the recipe (not live).
