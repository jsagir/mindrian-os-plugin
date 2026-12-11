# SEED-174 design: the opportunity mode of /mos:structure-argument

Elephant step of the EGM method. Date 2026-12-11. Design only: nothing in code, commands or skills changes with this file. Facts are numbered as in `docs/designs/2026-12-11-minto-opportunity-mode-RESEARCH.md` (for example R8.8 = research row 8.8).

Requirement tags used below:
- **[OWNER]**: required by the owner's method text (`.planning/seeds/source/2026-12-11-minto-pyramid-pure-logic-framework.md`) or by an owner ruling. Line numbers point at that text.
- **[DESIGN]**: a design choice of this file. A reviewer may change it.
- **[HOUSE]**: a standing house rule (Canon, decisions, style).

Claim marks: PROVEN (seen in a file or a command result), ASSUMED (a reasoned guess), UNVERIFIED (not checked).

---

## 0. Fit examination (owner addition, answered first)

### 0.1 Fit with the method

The owner text and today's command share their tools (Minto, SCQA, MECE) but not their goal. The comparison in R10.1 has 11 rows: 1 agrees, 3 agree in part, 4 are new to the command, 3 conflict. PROVEN.

The three conflicts, in plain words:

1. **The answer.** Today's command, its reference and Theo's steps for The Pyramid Principle all put the answer first (R3.6, R3.9, R4.2). The owner's method forbids an answer (R2.7). PROVEN.
2. **The tail.** Today's deep dive ends in 80/20, root causes and a workplan with owners and deadlines (R3.5, R3.7). A workplan is a prescription. The owner's method ends in an opportunity landscape. PROVEN.
3. **The home.** Today's artifact files to `problem-definition` (R3.10). An opportunity landscape belongs with opportunities. PROVEN.

What the command gains: an opener for a person who has a stuck problem and no answer yet. Today the Seed serves a person with a venture sentence, and the quick and deep paths serve a person with an argument. ASSUMED.

What the command loses or risks: the teaching line "Lead with the answer" gets an exception; the pinned fork question changes (R3.13); the mode can be reached from the thesis pipeline and from `autonomous_safe: true` (R3.3, R3.16) unless it is fenced. PROVEN for the pins and flags; ASSUMED for the teaching cost.

Does "a mode of structure-argument" still hold? Yes, with three conditions. The Seed already proves that the command can carry a second job with its own fork value, its own fence and its own filing (R3.8). The opportunity mode must do the same: (a) its own reference file, so the "answer first" phases never leak into it; (b) its own filing home, `opportunity-bank/`; (c) the Seed's fence: never inside a chain run. ASSUMED (judgement on PROVEN facts).

Alternative homes (evidence in R10.2):

| Home | Verdict | Mark |
|------|---------|------|
| `/mos:explore-opportunity` | Wrong stage: it needs a qualified node and refuses a candidate (R6.5). | PROVEN |
| `/mos:qualify-opportunity` | It is the gate the candidates go to next, not a producer (R5.7, R5.8). | PROVEN |
| `/mos:opportunities` | It is the grants pipeline with a funding-shaped filer (R6.1, R6.2). | PROVEN |
| A stage in `pipelines/discovery/CHAIN.md` | Same navigator stage (R6.6), but a chain stage still needs a command to run, and filing is material. | ASSUMED |
| A separate command | Cleanest job split; ruled out by the owner (R1.1). | PROVEN |

Strongest alternative: a separate command. The evidence does not show that the design fails the owner's choice, so no owner question is raised on the home. ASSUMED.

### 0.2 Fit with the product

- **Reuse.** No existing surface produces opportunity candidates from reasoning alone. The harvest works from graph events and the research planner from literature rows (R10.3.1). PROVEN for the surfaces read; UNVERIFIED for a full scan.
- **Bank path.** The governed path is: `opportunity` node at lifecycle `candidate`, then the harvest, then the qualify card, then the bank, then explore, then commit (R10.3.2). The hand run wrote `claim` nodes, which the harvest never reads, so its four candidates can never reach qualify (R8.8). PROVEN. The design fixes this (section 6).
- **Qualify.** `qualifyCandidate` has no production caller today (R5.5, R5.6). The mode can feed qualify, but qualify itself is not live end to end. PROVEN. The mode does not build qualify; that is Phase 407 section 9 later work (R5.4, R5.5).
- **Commit door.** The door accepts any node as its about node, including a proposed candidate (R5.2). R-B puts the opportunity audit at qualify, deferred. The mode never opens the door itself (section 7). PROVEN facts; [DESIGN] response.
- **Back door.** A general card whose subject is a proposed opportunity confirms it with no floor (R5.12). The mode's filing card must never name a candidate as its subject (section 5). PROVEN.
- **Theo canon.** Theo carries The Pyramid Principle with "Minto Pyramid" as an alias and five draft steps that land an answer (R4.1-R4.3). The owner ruled the method enters Theo as a variant (R1.4). The mode therefore must not read the base framework's steps as its own steps (section 8). PROVEN.

### 0.3 Fit with the user

- **Job.** When I have a stuck problem and every idea I have is a fix, I want to see the opportunity landscape around it without being told what to do, so that I choose which opportunity to test. ASSUMED (provisional job sentence).
- **Navigator.** A founder or a translational scientist at the Pre-Opportunity or Discovery stage, with or without a room (owner ruling R-E: a room can start from anything). ASSUMED.
- **Room stage.** Before qualify. The output is candidates, never commitments. PROVEN as a consequence of R5.7 and R6.5.
- **What the hand run showed that worked.** A clear inverse paradox; an opening strategic question; four candidates linked at birth to the pyramid; an honest limits section (R10.4.3). PROVEN that these are present.
- **What did not work.** Candidates invisible to qualify (R8.8); CE and abstraction "partial" with no record of regeneration cycles (R8.4); room evidence used under a "pure logic" banner with numbers in L3 (R8.3); phases 0 and 1 and the reasoning trace missing (R8.2); the artifact node typed as an observation (R8.9); a `meeting:` source path on non-meeting claims (R8.7). PROVEN.

### 0.4 Fit risks

| Risk | What holds it back in this design | Mark |
|------|-----------------------------------|------|
| Confident, unsourced opportunities from model knowledge (R10.5.1) | Every candidate is born `proposed` at lifecycle `candidate`; its text starts "Hypothesis:"; it carries `evidence_basis: reasoning` or `room` per line; it links to the pyramid by `SOURCED_FROM`; qualify and the commit audit stand between it and any commitment. | [DESIGN] |
| Same-model isolation is not independent review (R10.5.2) | A fresh-context read-only agent where the host has one; a fixed label otherwise; the artifact never says "independent". | [DESIGN] |
| Numbers that look like facts (R10.5.3) | Part 12 rule: a number appears only with its room source; a pure-logic line holds no number. | [HOUSE] |
| Back-door confirm (R5.12) or commit without qualify (R5.2) | The filing card carries no candidate subject; the mode offers qualify first and never opens the door. The door itself is unchanged. | [DESIGN]; residual risk ASSUMED |
| A run with no person, inside a chain (R10.5.5) | The Seed fence: the mode is never taken inside a chain run. | [DESIGN], from the Seed precedent R3.8 |

### 0.5 Verdict

**Fits with changes.** ASSUMED (a judgement), built on PROVEN facts. The changes:

1. The mode carries its own reference file. It reuses none of the quick or deep phases (80/20, root cause, workplan). From R10.1.
2. It files to `opportunity-bank/`, not `problem-definition/`. From R3.10, R6.4.
3. Candidates are `opportunity` nodes at lifecycle `candidate`, not `claim` nodes, so the harvest and qualify can see them. From R5.9, R8.8. (Owner question Q1.)
4. Every candidate links to the pyramid artifact at birth. From R7.1, R8.6.
5. The filing card names no candidate as its subject. From R5.12.
6. The mode is fenced out of chain runs, like the Seed. From R3.8, R3.3, R3.16.
7. The Theo read is a distinct recipe, never the base Pyramid Principle steps. From R4.2.
8. The pure-logic posture is kept for the reasoning; the room is read only before Phase 0, and every line says whether it rests on reasoning or on a named room source. From R2.2, R8.3. (Owner question Q2.)

---

## 1. Trigger and argument

- **Argument.** `/mos:structure-argument opportunity`. The precedent is the `full` argument (R3.14). [DESIGN]
- **Fork value.** The first fork becomes four values: quick pass, deep dive, seed, opportunity. The text fork moves to a declared F.1 card where the host can show cards. The pinned regex (R3.13) moves with a recorded pin change. [DESIGN] (Owner question Q4.)
- **Natural language.** A request such as "where is the opportunity here" or "do not give me an answer, show me the possibilities" offers the mode on the fork card. It never starts it alone. [DESIGN]
- **Fence.** The mode is never taken inside a chain run (thesis pipeline, `chain_run`, `act`). In a chain the command keeps its current behaviour. [DESIGN] from R3.8.
- **Room.** The mode runs with or without a bound room (R-E). Without a room it shows the pyramid in the conversation and files nothing. [OWNER] R-E; [DESIGN] for the no-file rule.

## 2. Phases mapped to steps

Each step lists its source. The output of each phase is kept for the artifact (owner principle "transparency is mandatory", line 1356).

| Step | What it does | Source |
|------|--------------|--------|
| S0 Read | If a room is bound, read `STATE.md`, the room's MINTO.md and the sections the navigator names. Record each item read as a `room_source` handle. No tool runs after S0 until S7. | [DESIGN]; reconciles [OWNER] lines 17-21 ("during analysis") with the room |
| S1 Phase 0 | Query decomposition, domain map with confidence, complexity class, 2-3 candidate MECE frameworks, constraints with reframe signals, reasoning strategy. | [OWNER] 73-200 |
| S2 Phase 1 | Stated and unstated elements, assumptions (valid, what if opposite), direct, indirect, hidden stakeholders, knowledge baseline by confidence with gaps, synthesis for SCQA. | [OWNER] 204-357 |
| S3 Situation | 4-step chain; 4-item quality check. | [OWNER] 368-393 |
| S4 Complication (isolated) | Dispatch the isolated reasoner with the Situation and the Phase 1 synthesis only. It runs the 7-thought chain and names the paradox type. | [OWNER] 397-452; isolation mechanism [DESIGN] |
| S5 Question | 5-step chain; transformation test; MECE productivity test; 2 rejected alternatives. | [OWNER] 456-490, 557-560 |
| S5a Question card | One F.1 card: keep the strategic question, take a rejected alternative, or rephrase. | [DESIGN] (Owner question Q3) |
| S6 MECE (isolated) | Dispatch the isolated reasoner with the strategic question ONLY. It runs the 8-thought chain, then validates ME, CE, same level. A fail starts a NEW isolated dispatch, at most 3 cycles; after 3 the limit is stated. Each cycle is recorded. | [OWNER] 573-748 |
| S7 Pyramid | L3 (2-4 per category), L2 (one insight per category), L1 (one main message), bottom up. | [OWNER] 848-981 |
| S8 Validate | Vertical, horizontal, ordering, SCQA alignment. A fail regenerates S7, at most 3 cycles, then the limit is stated. | [OWNER] 983-1063, 1370-1371 |
| S9 Frame | ERRC per constraint; opportunity type, value, position. | [OWNER] 1065-1083 |
| S10 No-answer check | A local check: the pyramid holds no recommendation line ("you should", "we recommend", "the answer is", an owner and deadline table). A hit regenerates the line. | [OWNER] 494-506; check [DESIGN] |
| S11 Show | Show the pyramid in house style: no emoji, no box drawing, no em or en dash; plain headings. | [HOUSE] |
| S12 File | Section 5 cards. | [DESIGN] |
| S13 Next move | One F.1 card (section 7). | [DESIGN] |

**Evidence posture per line.** [DESIGN] Every L3 point carries one of two tags: `reasoning` (no source; no number allowed) or `room:<handle>` (a room item read at S0). L2 and L1 are always `reasoning`. The artifact header says: "Every line is a hypothesis. No answer is given." This keeps the owner's posture and makes the hand run's mixed basis (R8.3) explicit per line.

**Isolated reasoner.** [DESIGN] A new read-only agent on the `decision-auditor` pattern (R5.1): tools Read only, `omitClaudeMd: true`, CIRS excluded with a reason, two jobs (`complication`, `mece`), input passed as quoted data in the prompt, output one JSON object. It never writes, fetches or asks. Part 7 justification: `decision-auditor` is frozen by the 407 kill test (R9.2) and has a different job, so it cannot be reused as is; `chain-step-reviewer` reviews a finished step, not a generation. ASSUMED that no other read-only generator agent exists (UNVERIFIED full scan).

## 3. What the navigator is asked, and on which card

The owner text has no human step (R2.17). Every card below is a [DESIGN] addition for Canon Part 3 (material choices) and Part 9 (only a human confirms).

| Stage | Shape | Mode | Question | Why this shape |
|-------|-------|------|----------|----------------|
| fork | F.1 | gate | Quick pass, deep dive, seed, or opportunity? | One move from a small set. |
| question | F.1 | gate | Keep this strategic question, take an alternative, or rephrase? | One move; the question steers the MECE split (anchoring, R8.4). |
| file pyramid | F.0 | gate | File this pyramid to the opportunity bank? Approve, reject (reason), defer. | One item, yes or no. |
| file candidates | F.8 | gate | Which candidates go to the bank as proposed? Any subset. | Independent, any-order set. |
| next | F.1 | gate | Qualify now, challenge the assumptions, or stop. | One next move. |

Declaration for the command and skill frontmatter (proposed `hitl_stages` additions, byte-compatible with `data/hitl-stages-schema.json`):

```yaml
  - stage: "opportunity question"
    shapes: ["F.1"]
    mode: "gate"
  - stage: "opportunity filing"
    shapes: ["F.0", "F.8"]
    mode: "gate"
```

The existing "decide" F.1 stage covers the next-move card. `hitl_why` gains one clause for the opportunity mode. [DESIGN]

## 4. The artifact

- **Path.** `opportunity-bank/<date>-<slug>-opportunity-pyramid.md`, filed with `artifact_file` (R7.2). The hand run used the same section (R8.1). [DESIGN]
- **Frontmatter.** `type: opportunity-pyramid`, `methodology: structure-argument`, `mode: opportunity`, `status: hypothesis`, `epistemic_type: hypothesis`, `theo_recipe: <id and version or "none">`, `isolation: agent | same-context`, `mece_cycles: <n>`, `pyramid_cycles: <n>`, `evidence_basis: reasoning | reasoning+room`. The `epistemic_type` fixes R8.9. [DESIGN]
- **Body, in order.** Executive summary; Phase 0; Phase 1; SCQA with no answer; MECE with validation and alternatives; pyramid L1, L2, L3 with per-line tags; ERRC and characterization; reasoning transparency (isolation points, key decisions, assumptions, limits); quality checklist. [OWNER] 1210-1344, restyled [HOUSE].
- **No room.** The same body is shown in the conversation; nothing is written. [DESIGN]
- **Risk.** `/mos:opportunities bank` may list a non-bank file in `opportunity-bank/` as an opportunity. UNVERIFIED. A test checks it (section 11, T13).

## 5. Candidates as proposed nodes with provenance

1. **What is a candidate.** One per L2 category: the category's opportunity implication. L1 is not a candidate: it summarizes the others. [DESIGN], matching the hand run (R8.6).
2. **Node type.** `opportunity` via `writeOpportunityNode`, lifecycle `candidate`, born `proposed` (R6.3), on the research-planner precedent (R6.4). Props: `name` (the implication, prefixed "Hypothesis:"), `lens: structure-argument-opportunity`, `section: opportunity-bank`, `evidence_ids` (room handles of its L3 points, none for pure reasoning), `pyramid_artifact_id`, `mece_category`, `engine_mode: navigator`. [DESIGN] (Owner question Q1.)
3. **Provenance at birth.** One `SOURCED_FROM` edge from the candidate to the pyramid's `claim:artifact:<id>` node in the same write unit as the node, through `writeProvenanceEdge` or `writeEdge` (R7.1). An edge failure rolls the node back. [DESIGN] UNVERIFIED that `writeProvenanceEdge` accepts a non-claim source node; the plan must check it first, else use `writeEdge` inside one transaction.
4. **Write order.** The pyramid artifact first (F.0 approve), then the candidates (F.8 selection). A candidate cannot be written before its source exists. [DESIGN]
5. **The F.8 card names no subject node.** It is rendered without `subject_node_id`, so an approve never confirms a candidate (R5.12). The approve only authorises the write of proposed nodes. [DESIGN]
6. **Host path.** A new op on an existing tool, not a new tool: `room_content` command `file-opportunity-candidate` (the existing `file-opportunity` is funding-shaped, R6.1). It calls `writeOpportunityNode` plus the provenance edge through `navigation.cjs`. This keeps the Desktop chat path open (section 9). [DESIGN] (Owner question Q5.)
7. **Rejected candidates.** A candidate the navigator leaves out of the F.8 selection is not written. No `REJECTED_BECAUSE` edge, because nothing exists to hang it on. [DESIGN]

## 6. Meeting qualify and the commit door

- A filed candidate is an `opportunity` at lifecycle `candidate` with degree at least 1 (its provenance edge), so the harvest lane `eureka_proposal` can surface it (R5.9, R5.10). ASSUMED that `degreeOf` counts the edge.
- The lane name `eureka_proposal` is wrong for this source. The design does not rename the lane; the candidate's `lens` prop says where it came from. [DESIGN] A later harvest change may add a lane.
- The harvest runs on the scout cadence (R5.11). The next-move card therefore offers qualify directly, so the navigator does not wait for a cadence. [DESIGN]
- Qualify itself is not live end to end (R5.5, R5.6). The plan must state whether the "Qualify now" option routes to a working surface; if not, the option is hidden and the card says the candidates wait in the bank. [DESIGN]
- The mode never calls `commit_decision`. A commitment stays with `/mos:commit` (R5.1). [OWNER] seed line 34.
- R-B (audit at qualify) stays deferred; the mode adds no audit of its own. [OWNER] R-B, R-D.

## 7. Next-move card

Options: "Qualify these candidates" (only when qualify is reachable, section 6), "Challenge the assumptions" (`/mos:challenge-assumptions`, which the reference already cross-links), "Stop here". No option names a winner among the candidates. [DESIGN], [OWNER] no answer.

## 8. Theo recipe consumption

- **Sidecar.** `data/minto-opportunity-theo-recipe.json`, the same keys as `data/decision-audit-theo-recipe.json` (R9.2): `recipe_id: "minto-opportunity-pyramid"`, `recipe_version: null` until Theo publishes version 1, `read_at`, `status: "none (no Theo recipe yet)"`. [DESIGN] on the 407 precedent.
- **Read.** When Theo's `method_recipe` tool is live, the mode reads the recipe by its id and version only, once per run, before S1. The read sends the two generic handles and nothing else. Named keys only (R9.3). UNVERIFIED: the tool does not exist yet (R4.5).
- **Never the base steps.** The mode never reads `framework_steps("The Pyramid Principle")` as its steps: those steps land an answer (R4.2). [DESIGN]
- **Fallback.** When the recipe is absent, unreachable, gives no usable steps, or differs from the owner text, the mode runs from its reference file and shows the fixed line, word for word: "These steps come from the MindrianOS method text, not from Theo this time." [OWNER] decision 18 (R9.1).
- **Tier words.** If the recipe carries `provenance_tier`, the mode says it in the four fixed phrases (R9.3) and never as a score. [HOUSE]
- **Hook note.** The Part 8 hook stopped a call that carried only the generic name "Minto Pyramid" (R4.4). The recipe read uses the id string; the plan must check that the hook passes it. ASSUMED risk.

## 9. Three surfaces

| Surface | What happens |
|---------|--------------|
| Claude Code CLI | Full mode: S0 room read, the isolated reasoner by the Agent tool, all cards, filing through the MCP tools, the next-move card. |
| Desktop Code tab, local session | The same as the CLI. A cloud session has no room: the mode shows the pyramid and says that nothing can be filed. |
| Desktop chat (chat and Cowork, one surface) | No agent dispatch is assumed (R9.5, R9.6). S4 and S6 run in the same context. The artifact frontmatter says `isolation: same-context` and the pyramid shows one line: "The Complication and the categories were reasoned in this conversation, not by a separate fresh reader." Filing works only through the device bridge to a local room; after each write the mode reads the node back and says the result. Without the bridge, nothing is filed and the mode says so. |

[DESIGN] for all rows; the facts behind them are R9.5 and R9.6. UNVERIFIED: whether a Cowork-type cloud session can dispatch the agent (R9.5 item 1 is itself ASSUMED in the surface doc).

## 10. Part 8 proof obligations

1. No room text reaches Theo or any remote service. The only Theo argument is the recipe id and version (constants). [HOUSE]
2. The isolated reasoner is a local subagent with Read only and no network tool. [DESIGN]
3. The mode makes no web search and no fetch during S1 to S11. [OWNER] lines 17-21.
4. Filing is local `room.db` and local files only, through `navigation.cjs` chokepoints. [HOUSE] Part 9.
5. A test spies on `net`, `tls`, `http`, `https` and `child_process` during a fixture run and asserts zero calls (the 407-11 canary pattern, STATE.md 9265). [DESIGN]
6. A test records the Theo call arguments and asserts they equal the two constants. [DESIGN]

## 11. Tests to write

| Id | What it checks | Kind |
|----|----------------|------|
| T1 | The fork offers four values; `opportunity` and the argument select the mode; the pinned regex is moved by a recorded pin change. | text pin |
| T2 | The mode is refused inside a chain run (thesis pipeline fixture, `chain_run`). | behaviour |
| T3 | No-answer check: a fixture pyramid with "we recommend" or an owner and deadline table fails S10. | unit |
| T4 | MECE revision: a failing fixture triggers a new isolated dispatch, at most 3, then a stated limit; `mece_cycles` is recorded. | unit |
| T5 | Pyramid validation legs: vertical, horizontal, ordering, SCQA alignment each fail on a crafted fixture. | unit |
| T6 | Isolation input: the MECE dispatch prompt holds the strategic question and nothing else from the run. | unit |
| T7 | Isolation label by surface: the same-context path writes `isolation: same-context` and shows the line. | behaviour |
| T8 | Candidates are `opportunity` nodes at `candidate`, `proposed`, each with one `SOURCED_FROM` edge to `claim:artifact:<id>`; an edge failure rolls the node back. | integration |
| T9 | The F.8 filing card has no `subject_node_id`; an approve leaves every candidate `proposed`. | integration |
| T10 | The harvest surfaces a filed candidate (degree at least 1). | integration |
| T11 | Decision 18: with the sidecar at `status: none`, the run shows the fixed line word for word. | behaviour |
| T12 | Part 8 canary (section 10 items 5 and 6). | canary |
| T13 | `/mos:opportunities bank` does not list the pyramid file as an opportunity. | integration |
| T14 | Style: the reference and the artifact template hold no emoji, no box-drawing character, no em or en dash. | text |
| T15 | Shape declaration check passes for the command and the skill with the new stages. | gate |
| T16 | The teaching and help_jtbd pins either stay byte-identical or move with a recorded owner ruling. | text pin |

## 12. Out of scope

- Building or wiring `qualifyCandidate` into a live surface (Phase 407 section 9).
- An opportunity audit at qualify (R-B, deferred by R-D).
- A new harvest lane for pyramid candidates.
- Writing the method into Theo (Theo's method-anatomy pipeline owns that; owner ruling R1.4).
- Changes to `/mos:commit`, `decision-auditor` or the 407 kill-test files.
- Repair of the hand run's room (claim nodes, `meeting:` source path, observation label). A separate quick task can do it with the navigator's approval.
- Any change to the quick, deep or seed paths of the command.

## 13. Open owner questions (recommendation first)

**Q1. What should a candidate be in the graph?**
Recommendation: an `opportunity` node at lifecycle `candidate`, not a `claim`. Why: the qualify step only sees opportunity nodes (R5.9). The hand run filed claims, so its four candidates can never be qualified (R8.8). The cost: one more node type in the mode, and the candidate is not a DIKW claim with a knowledge type. Alternative: keep claims of type `assumption` and teach the harvest to read them.

**Q2. May the mode read the room before it reasons, given the owner text says "no file system operations during analysis"?**
Recommendation: yes, read the room once before Phase 0, then reason with no tools; tag each L3 line `reasoning` or `room:<source>`. Why: the hand run already did this and its best points came from the room (R8.3), but nothing showed which lines were reasoning and which were evidence. Alternative: pure logic only, with the room ignored.

**Q3. Should the navigator confirm the strategic question before the categories are built?**
Recommendation: yes, one small card. Why: the question decides the whole split. In the hand run the three verbs of the question steered the categories (R8.4). The owner text has no human step, so this adds one. Alternative: no card; the navigator sees the question only in the finished pyramid.

**Q4. How is the mode chosen?**
Recommendation: a fourth value on the existing first card, plus the argument `/mos:structure-argument opportunity`. Why: it follows the Seed and `full` precedents (R3.8, R3.14). The cost: the pinned fork question text changes (R3.13), so a pin moves. Alternative: argument only, which keeps the pin but hides the mode from people who do not know the word.

**Q5. How do candidates get written from the Desktop chat?**
Recommendation: add one op, `file-opportunity-candidate`, to the existing `room_content` tool. Why: the existing `file-opportunity` op is for grants and writes no graph node (R6.1); without a tool op the chat cannot file candidates. Alternative: CLI only, and the chat shows the pyramid with no filing.

**Q6. Should the teaching and help_jtbd lines mention the new mode?**
Recommendation: no, keep both pinned lines as they are and describe the mode inside the body. Why: the pins are in the irreversibility ledger (R3.13) and the description byte count is pinned (R3.15). Alternative: add a clause, which moves two pins and the byte baseline.

## 14. Reading list for the Goldfish reviewers

- This file and `docs/designs/2026-12-11-minto-opportunity-mode-RESEARCH.md`.
- `.planning/seeds/SEED-174-opportunity-mode-of-structure-argument-minto-pure-logic.md` and its source text.
- `commands/structure-argument.md`, `references/methodology/structure-argument.md`.
- `commands/qualify-opportunity.md`, `lib/core/eureka/opportunity-harvest.cjs` (lines 138, 544-553, 660-670), `lib/mcp/tools/gate.cjs` (245-262), `lib/core/navigation/decision-audit.cjs` (669-679).
- `lib/core/navigation/CONTEXT.md` (provenance section), `lib/core/research-planner/filing.cjs` (791-820).
- The hand run artifact (read only).

Reviewers are asked to attack section 0.5 (the verdict) first.
