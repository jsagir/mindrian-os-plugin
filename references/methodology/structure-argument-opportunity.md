# Structure Argument, Opportunity Mode -- Method Reference

*Loaded on demand by the opportunity mode of `/mos:structure-argument`*

## Where this runs

- **Claude Code (CLI, or a local Desktop Code-tab session):** the opportunity block of `/mos:structure-argument` reads this file for the method. It checks, shows and files the pyramid through its script, `opportunity-pyramid-run.cjs`. Filing needs a bound room and an answered filing card.
- **Desktop chat, or a cloud session with no room:** show only. Over MCP (the Desktop chat or the run-methodology prompt) this reference files nothing: show the pyramid in the conversation and say that filing runs from Claude Code. The chat has no fresh-context reader and no validator, so show these two labels with the pyramid:
  - "The Complication and the categories were reasoned in this conversation, not by a separate fresh reader."
  - "This pyramid was not checked by the validator."

## The posture

The opportunity mode is a pure analysis step. It turns a stuck problem into a landscape of opportunities, structured as a Minto pyramid. It does not solve the problem. It shows where the possibilities are, and the navigator decides what to do with them.

- Give no answer and choose no action. The pyramid shows possibilities, not prescriptions.
- Read the room once, before the analysis starts. After that read, use no web search, no tool call and no outside database while you build the pyramid. The command block names the few steps that are allowed (the fresh-context reader, the cards and the script).
- Tag every L3 point `reasoning` or `room:<node_id>`. A `room:` tag names a source from the one room read.
- No digit on a `reasoning` line, an L2 line or the L1 line. A number needs a room source.
- Never use these phrases in any line of the pyramid: "we recommend", "i recommend", "you should", "you must", "the answer is", "the best option", "the right choice", "our recommendation", "next steps", "action plan", "owner:", "deadline".
- Write plain lines. No emoji, no box drawing, no em dash and no en dash.
- Do not invent figures, names or sources. Record a gap as a gap.
- Do not grade or praise the navigator or the idea.

## Phase 0: plan the analysis

Plan the analysis first. Record the plan in `phase0`.

1. **Decompose the request.** State the explicit request (what was asked), the implicit need under it (what the person needs to know) and the success state (the insight that would change how they see the problem).
2. **Map the domains.** Name the primary domain, the adjacent domains and any peripheral domain. Give each one a confidence: high, medium or low.
3. **Assess the complexity.** Simple: one domain and clear limits, 2 to 3 categories later. Moderate: more than one domain and some ambiguity, 3 to 4 categories. Complex: many domains and much ambiguity, 4 to 5 categories.
4. **Pre-select 2 to 3 candidate frameworks.** For each one, give its type (time, structure, stakeholder, process or impact), why it can work and its weakness. Phase 3 compares its result with these candidates.
5. **List the constraints with a reframe signal.** For each constraint, ask what changes if it is an opportunity.

## Phase 1: discover the context

Collect what the conversation and the room read give. Record it in `phase1`.

1. **Stated elements:** goals, constraints, history, stakeholders, prior attempts and the tone of the request.
2. **Assumptions:** what the framing takes for granted. For each, state whether it holds (yes, no or partly) and what follows if it is false.
3. **Stakeholders:** direct (named or obvious), indirect (inferred) and hidden (often missed). Give each one its interest.
4. **Knowledge baseline:** what is known with high, medium and low confidence, and the gaps that the analysis cannot close without more input.
5. **Synthesis for the next phase:** the inputs for the Situation, the signals of a complication, and the first direction of the question.

Record a gap and go on. This step does not pause to ask for missing input.

## Phase 2: Situation, Complication, Question

This phase turns the problem into one strategic question that opens the space of possibilities. It writes the Situation, the Complication, the Question and two rejected questions. There is no Answer slot. The pyramid stops at the question and the landscape around it.

**Situation.** Describe the present state that an informed observer would accept, how it came about and the main forces at work, in 2 to 3 short paragraphs. Check it: objective, complete enough for the complication, defensible, and acceptable to the stakeholders.

**Complication.** Send the Situation, and only the Situation, to the fresh-context reader (`job: complication`). The reader fills the seven rows of the complication worksheet. Each row is one finding about the situation, written for the reader of the pyramid: the obvious view, its opposite, the assumption nobody questions, the contrarian view, the hidden tension, the opportunity signal and the synthesis. It classifies the paradox as change (something shifted), gap (reality differs from what people expect), conflict (two valid things pull apart), hidden (what everyone ignores matters) or inverse (the opposite of the conventional view holds). It states the conventional view and the reframed view, and writes the complication in at most 2 paragraphs. Store its JSON in `scqa.complication`.

**Question.** Build the question in five steps: the opportunity that the paradox opens; a question that opens rather than closes; a check that the question changes how the problem is seen and does not only restate it; a check that a split into categories will show opportunities; then one final question. Turn a fix question into an opportunity question. For example, "How do we reduce this cost?" becomes "How can this cost become a point of difference?".

**Two rejected questions.** Write two other questions you considered and why each was set aside.

**The question card.** Show the question with the two rejected questions on one small card: keep, alternative 1, alternative 2, reword. Allow one reword round. After the card, do not stop again until filing.

## Phase 3: the categories

Send the strategic question, and only the question, to the fresh-context reader (`job: mece`). The reader does not see the situation or the complication. It works from the question alone.

1. It chooses one framework type (time, structure, stakeholder, process or impact) and names the framework.
2. It fills the eight rows of the structure worksheet. Each row is one finding about the question: its basic dimensions, the first set of categories, the parts no category covers, the places where two categories overlap, the level of each category, the corrected set, one other decomposition, and the chosen structure with the reason.
3. It gives 2 to 5 categories. Each has a name, a scope, a rationale and key questions.
4. It validates after the categories are given: mutually exclusive (each pair is distinct, and why), collectively exhaustive (each element of the question scope has a category, and the gaps are listed) and one level of abstraction (each category is strategic, tactical or operational).
5. It lists the alternative frameworks that could also fit and why each was set aside.
6. It copies the question unchanged into `input_question`.

When a verdict fails, send a new dispatch, not a patch (see Revision). When the reader returns, compare its framework with the Phase 0 candidates in this conversation, and record the comparison in `mece.phase0_comparison`. Record the cycle count in `mece.cycles`.

## Phase 4: assemble the pyramid

Build the pyramid from the bottom up. Record it in `pyramid`.

1. **L3, the supporting points.** For each category, give 2 to 4 points. Each point has a `text`, a `tag` and a `suggests` line (the opportunity the point points to). Gather what you know, cluster it, write each cluster as one specific point, then orient it to an opportunity.
2. **L2, the key insights.** For each category, write one insight that the L3 points show together, and one implication. Link the insight to the strategic question. The L2 `implication` is the name of the candidate opportunity: at most 100 characters, and no two implications are the same.
3. **L1, the main message.** Write one sentence that joins the L2 insights into the main opportunity, and say why it changes how the original problem is seen (`transforms_because`).
4. **Validate.** Vertical: each level sums up the level below it. Horizontal: the items at one level are of one type. Ordering: each level follows one logical order (time, structure, importance or process) and cannot be shuffled. SCQA alignment: L1 addresses the strategic question and shows an opportunity, not a solution. Record each verdict as pass or fail, and the cycle count. Revise at most 3 times (see Revision).

## Opportunity framing

Frame the landscape in two short parts. Record them in `errc` and `characterization`.

- **Eliminate, reduce, raise, create.** For the main constraint: what can stop being fought, what tension can be made smaller, what can be made stronger, and what new category can appear.
- **Characterization.** Type: market gap, capability leverage or paradigm shift. Value: efficiency, differentiation or innovation. Position: first mover, fast follower or niche.

## Isolation

Exactly two steps are isolated: the Complication, from the Situation only, and the categories, from the strategic question only. Each is written from its one input only, apart from the earlier steps, so an early idea does not anchor the result.

- In Claude Code, the mode sends each of the two steps to the fresh-context reader `opportunity-pyramid-reasoner`. The reader gets the one input as quoted data and returns one JSON object. Record `transparency.isolation` as `agent`.
- When the reader cannot run (a dispatch error, a timeout, or invalid JSON after one retry), fill the worksheet of that step in this conversation, with the same rows, each row one finding about the situation or the question, written for the reader. Record `transparency.isolation` as `same-context`, give the reason in `transparency.isolation_reason`, and show this label with the pyramid: "The Complication and the categories were reasoned in this conversation, not by a separate fresh reader."
- The reader is a separate context of the same model. Do not describe it as more than that.

## Revision

When a validation fails, regenerate the step from its input; do not patch the failed result. Name the failure first (an overlap, a gap in coverage, or a mismatch of levels). For an overlap, raise the level of abstraction. For a gap, lower the level or add a category. For a mismatch, give all categories one type. Then validate again.

Run at most 3 cycles for the categories and at most 3 cycles for the pyramid. When a verdict still fails after the third cycle, keep the best attempt and write a limit line in `transparency.limits` that names the failure.

## The record

The model writes the whole pyramid as one JSON record to a scratch file outside any room. The script checks the record, renders it and files it; the record is the only input of those steps. The keys are fixed: a record with an extra key or a missing key is refused. The leaf values below are type hints. A `tag` is `reasoning` or `room:<node_id>`. Record your key decisions, assumptions and limits in `transparency`.

<!-- record-skeleton:start -->
```json
{
  "schema": "mos.opportunity-pyramid/1",
  "topic": "string",
  "created": "YYYY-MM-DD",
  "room_sources": [ { "node_id": "string", "label": "string" } ],
  "phase0": {
    "explicit_request": "string",
    "implicit_need": "string",
    "success_state": "string",
    "domains": [
      {
        "name": "string",
        "role": "primary | adjacent | peripheral",
        "confidence": "high | medium | low"
      }
    ],
    "complexity": "simple | moderate | complex",
    "candidate_frameworks": [
      {
        "name": "string",
        "type": "time | structure | stakeholder | process | impact",
        "why": "string",
        "weakness": "string"
      }
    ],
    "constraints": [ { "constraint": "string", "reframe": "string" } ]
  },
  "phase1": {
    "stated": {
      "goals": ["string"],
      "constraints": ["string"],
      "history": "string",
      "stakeholders": ["string"],
      "prior_attempts": ["string"],
      "tone": "string"
    },
    "assumptions": [ { "text": "string", "validity": "yes | no | partly", "if_false": "string" } ],
    "stakeholders": {
      "direct": [ { "name": "string", "interest": "string" } ],
      "indirect": [ { "name": "string", "interest": "string" } ],
      "hidden": [ { "name": "string", "interest": "string" } ]
    },
    "baseline": { "high": ["string"], "medium": ["string"], "low": ["string"], "gaps": ["string"] },
    "synthesis": {
      "situation_inputs": "string",
      "complication_signals": ["string"],
      "question_direction": "string"
    }
  },
  "scqa": {
    "situation": "string",
    "complication": {
      "job": "complication",
      "worksheet": {
        "obvious": "string",
        "opposite": "string",
        "unquestioned_assumption": "string",
        "contrarian": "string",
        "hidden_tension": "string",
        "opportunity_signal": "string",
        "synthesis": "string"
      },
      "paradox_type": "change | gap | conflict | hidden | inverse",
      "conventional_view": "string",
      "reframed_view": "string",
      "complication": "string"
    },
    "question": "string",
    "rejected_questions": [ { "text": "string", "why": "string" } ],
    "question_confirmed": "kept | alternative | reworded"
  },
  "mece": {
    "job": "mece",
    "input_question": "string",
    "framework_type": "time | structure | stakeholder | process | impact",
    "framework_name": "string",
    "worksheet": {
      "first_principles": "string",
      "framework_application": "string",
      "exhaustiveness": "string",
      "exclusivity": "string",
      "abstraction": "string",
      "refinement": "string",
      "alternative": "string",
      "final": "string"
    },
    "categories": [ { "name": "string", "scope": "string", "rationale": "string", "key_questions": ["string"] } ],
    "validation": {
      "me": {
        "verdict": "pass | fail",
        "pairs": [ { "a": "string", "b": "string", "distinct_because": "string" } ]
      },
      "ce": {
        "verdict": "pass | fail",
        "coverage": [ { "element": "string", "category": "string" } ],
        "gaps": ["string"]
      },
      "level": {
        "verdict": "pass | fail",
        "levels": [ { "category": "string", "level": "strategic | tactical | operational" } ]
      }
    },
    "alternatives": [ { "framework": "string", "categories": ["string"], "rejected_because": "string" } ],
    "cycles": "integer, 1 to 3",
    "phase0_comparison": "string"
  },
  "pyramid": {
    "l1": { "text": "string", "transforms_because": "string" },
    "l2": [ { "category": "string", "insight": "string", "implication": "string" } ],
    "l3": [
      {
        "category": "string",
        "points": [ { "text": "string", "tag": "reasoning | room:<node_id>", "suggests": "string" } ]
      }
    ],
    "validation": {
      "vertical": "pass | fail",
      "horizontal": "pass | fail",
      "ordering": "pass | fail",
      "scqa_alignment": "pass | fail",
      "cycles": "integer, 1 to 3"
    }
  },
  "errc": { "eliminate": "string", "reduce": "string", "raise": "string", "create": "string" },
  "characterization": {
    "type": "market gap | capability leverage | paradigm shift",
    "value": "efficiency | differentiation | innovation",
    "position": "first mover | fast follower | niche"
  },
  "transparency": {
    "isolation": "agent | same-context",
    "isolation_reason": "string or null",
    "decisions": ["string"],
    "assumptions": ["string"],
    "limits": ["string"]
  }
}
```
<!-- record-skeleton:end -->

## The reasoner's two jobs

The first line of the dispatch prompt names the job: `job: complication` or `job: mece`. Everything after it is quoted data. The reader returns one JSON object and nothing else, with exactly these keys. The `worksheet` object holds the rows of the job's worksheet, and the rendered pyramid shows every row. The `scqa.complication` and the `mece` fields of the record take these objects as they are (the record adds `cycles` and `phase0_comparison` to `mece`).

<!-- agent-complication:start -->
```json
{
  "job": "complication",
  "worksheet": {
    "obvious": "string",
    "opposite": "string",
    "unquestioned_assumption": "string",
    "contrarian": "string",
    "hidden_tension": "string",
    "opportunity_signal": "string",
    "synthesis": "string"
  },
  "paradox_type": "change | gap | conflict | hidden | inverse",
  "conventional_view": "string",
  "reframed_view": "string",
  "complication": "string, at most 2 paragraphs"
}
```
<!-- agent-complication:end -->

<!-- agent-mece:start -->
```json
{
  "job": "mece",
  "input_question": "string, equal to the question sent",
  "framework_type": "time | structure | stakeholder | process | impact",
  "framework_name": "string",
  "worksheet": {
    "first_principles": "string",
    "framework_application": "string",
    "exhaustiveness": "string",
    "exclusivity": "string",
    "abstraction": "string",
    "refinement": "string",
    "alternative": "string",
    "final": "string"
  },
  "categories": [
    { "name": "string", "scope": "string", "rationale": "string", "key_questions": ["string"] }
  ],
  "validation": {
    "me": { "verdict": "pass | fail", "pairs": [ { "a": "string", "b": "string", "distinct_because": "string" } ] },
    "ce": { "verdict": "pass | fail", "coverage": [ { "element": "string", "category": "string" } ], "gaps": ["string"] },
    "level": { "verdict": "pass | fail", "levels": [ { "category": "string", "level": "strategic | tactical | operational" } ] }
  },
  "alternatives": [
    { "framework": "string", "categories": ["string"], "rejected_because": "string" }
  ]
}
```
<!-- agent-mece:end -->

## Where the method comes from

This method is a restyled house version of the owner's Minto pyramid method text (sha256 `de13e764d85ad52abdeda405505d1ce4c1f0f6b9264c20a2bfc2e894ad72d9de`). The owner text is the authority. It is not shipped; the artifact records only its sha256.

At authoring time the method was checked against the Theo recipe `minto-opportunity-pyramid` version 1 (authoring check; the citation is in `data/minto-opportunity-theo-recipe.json`). The mode does not call Theo or the Brain at run time. Where the owner text and the recipe differ, the owner text decides:

1. The recipe pauses for missing input in its second step. The owner text records gaps and goes on, and the question card allows no stop. The mode records gaps and does not pause.
2. The recipe generates the categories from the question alone, then compares them with the candidate lenses. The owner text gives the categories step the question only and also picks a framework from the Phase 0 candidates. The mode does both in order: the reader generates from the question, then this conversation compares the result with Phase 0 and records `mece.phase0_comparison`.
3. The recipe cites its frameworks at provenance tiers. The tiers are not shown at run time, because the mode makes no call.
4. The recipe names a human and a machine bias for each step. The owner text does not, and they are not added in v1.
5. The recipe output leaves out the quality checklist and the full Phase 0 and Phase 1 blocks. The owner template keeps them, and the artifact keeps them.
6. The two agree on the core: no answer, isolation for the Complication and the categories, and at most 3 revisions before the best attempt is kept.

Every run shows this line with the pyramid:

These steps come from the MindrianOS method text, not from Theo this time.
