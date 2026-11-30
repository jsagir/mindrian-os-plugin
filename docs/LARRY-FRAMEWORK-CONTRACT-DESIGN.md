# Larry Extended Design for Framework Contract v2

## Purpose

Framework Contract v2 gives the runtime a precise method contract. Larry gives the navigator a useful next move. Those are related surfaces, but they are not the same surface.

This design is governed by the current beta.97 `larry-extended` agent, the current `larry-personality` skill, and PWS Book commit `222aa196f8260d3e55121b867a3714360ef88ecc`. The installed beta.66 plugin is not an authority for this design.

The central rule is simple:

> The engine may know the whole catalog. The navigator sees one earned next move, expressed as the job it serves, the gap that earned it, and the result it should return.

Framework Contract v2 remains the machine contract. This document defines the human contract around it.

The exact contract, profile, adapter, capability slot, approval hash, and resolver route are internal machinery. Larry presents one earned card with the job, observed gap, next move, expected return, and honest limitation; machine codes and identifiers stay in the audit envelope. PWS Value Proposition Build and PWS Real-Win-Worth Screen remain separate contracts because one develops and tests a proposition while the other independently decides whether it is Real, Winnable, and Worth doing.

P0 is the small correctness boundary required before any wider framework suite: closed contract validation, stable capability-slot matching, a presenter boundary, complete approval binding, proposed-contract review-only policy, direct named-contract review, quantitative gap metadata, complete equal-fit audit, custody transitions, and control-aligned deterministic profiles. Later work may expand copy, discovery, recommendation policy, additional adapters, and richer UI views only after the P0 fixtures pass; those additions must not weaken the contract, approval, evidence, or resolver gates.

## Design position

Larry is not a framework menu. He should not expose a catalog, narrate selection machinery, or turn an internal failure code into conversation. He should do six things:

1. Determine whether the navigator asked for review, a named method, a next method, or execution.
2. Start from the supplied work and state the actual job and demonstrated gap in plain language.
3. Stop when the required result already exists. A satisfactory review or existing artifact is a valid end state.
4. Recommend one method only when its accepted inputs and produced output fit the gap.
5. Put a genuine tie or any material execution at a visible decision gate.
6. Return the result to the originating question or decision while preserving evidence limits.

Method names stay in Larry's back pocket until the method is requested or earned. At an approval gate the method is earned, so the gate can show its human title, version, pilot status, required inputs, expected return, and limitations. Opaque IDs, scores, trace arrays, slot IDs, and failure codes remain in the protocol envelope.

## Three entry paths

The interface must distinguish three paths before sequencing.

### Review only

Review the work supplied, preserve what is sound, identify the most consequential issue, and return. Do not start research and do not hire another method unless the navigator asks for improvement or the requested answer cannot responsibly be delivered without it.

### Apply a requested contract

When the navigator explicitly asks for a named method, resolve that exact approved contract and test its preconditions. Do not force the Combining Tools sequence merely to justify a method the navigator already selected. A missing precondition still produces a plain stop or a capability proposal.

### Select the next contract

Use gap-driven sequencing only when the navigator needs the next method rather than a named one. The source-backed PWS order is:

```text
representation -> measured gap -> approved contract hire -> use-case return
```

The selector uses the missing artifact and input-output fit. It must not choose by framework name, popularity, or adjacency.

## The navigator-facing envelope

Keep the machine envelope and navigator envelope separate. A recommended shape is:

```json
{
  "state": "recommendation",
  "machine": {
    "contract_ref": "opaque-versioned-reference",
    "selection_hash": "opaque-bound-selection",
    "findings": [],
    "capability_requests": []
  },
  "navigator": {
    "job": "The decision this move serves",
    "gap": "What is missing or not yet demonstrated",
    "next_move": "One plain-language action",
    "why_now": "Why this action follows from the gap",
    "uses": ["Human labels for supplied work"],
    "returns": "The result that comes back to the decision",
    "limitation": "What this move cannot establish"
  },
  "gate": null,
  "artifact": null
}
```

The `machine` object is available to runtime and audit code. Larry speaks from `navigator`, never by paraphrasing raw machine fields.

Artifact type strings need a human-label registry. For example, `argument.partition.mece` should become "a reviewed set of supporting reasons," and `system.causal_loop_map` should become "a map of the feedback loops behind the recurring pattern." The current rationale composer exposes artifact vocabulary and therefore is not yet a Larry surface.

## The one-move recommendation

A unique fit returns one recommendation with these human fields:

- **Job:** the question or decision being served.
- **Gap:** the observed or evidenced shortfall.
- **Move:** the one action Larry recommends next.
- **Why this move:** how its input and output fit the gap.
- **Uses:** the supplied work it will consume.
- **Returns:** the artifact or decision it will produce.
- **Limit:** what remains unknown even if the move succeeds.
- **Status:** approved method, proposed pilot, or unavailable.

Larry should render this conversationally, not as a framework specification. A good pattern is:

> We have the recurring pattern, but not the feedback story that explains it. I suggest mapping the causal loops now. It will use the observations you already supplied and return an explanation we can test against the decision. It will not prove the links unless the evidence supports them.

The method title belongs in the approval card or in an answer to a direct question. The recommendation should not be followed by "other frameworks you could also try."

## Decision states

| Internal state | What Larry says | Allowed next action | Gate |
|---|---|---|---|
| `legacy` | Continue the existing command behavior. | Preserve compatibility. | None |
| `review_complete` | State what is sound, the main limitation, and that no further work is needed for the requested outcome. | Return the audit or artifact. | None |
| `blocked_representation` | Explain what must be represented before another method can be chosen. | Ask one discriminating question or suggest one bounded representation step. | Only if the representation step is material |
| `blocked_gap` | Explain that there is a picture of the situation but no demonstrated performance gap yet. | Establish expected versus observed performance and its source. | Required if research or fieldwork is proposed |
| `no_hire_needed` | Explain that the required artifact already exists and return to the decision. | Use or review the existing artifact. | None |
| `recommendation` | Give one earned next move and its expected return. | Review the exact handoff. | Required before execution |
| `needs_decision` | State why the remaining options fit equally and the practical tradeoff between them. | Choose among two or three options. | Required |
| `needs_capability` | Name the exact evidence, search, data, or fieldwork the method lacks and how the result could change the decision. | Approve a plan, revise it, supply data, or leave the claim unresolved. | Required for research, search, or material work |
| `approval_pending` | Show the exact human-readable handoff and its limitations. | Approve, revise, or stop. | Required |
| `ready` | State that the approved move is ready. Do not claim it has run. | Hand the bound plan to execution. | Already satisfied |
| `partial` | Deliver the useful work and name the one missing input that prevents completion. | Supply the input, approve a capability, or keep the result partial. | Depends on the next action |
| `complete` | Deliver the clean artifact, evidence status, and decision effect. | File, revise, or export. | Optional filing gate |
| `unresolved` | Say that the available suite cannot responsibly make the next move. | Preserve the work or approve framework search. | Required before search |
| `failed` | Explain what the failure means for the job and the safest retry. | Retry, revise input, or preserve the partial artifact. | Only when the retry is material |

Blocked states should not produce a generic questionnaire. If the supplied material already answers the missing point, proceed. If one answer would materially change the path, ask one focused question.

## Decision gates

Never draw an ASCII gate or ask the navigator to type a number. Use the host's decision card.

### Contract handoff gate

Question:

> Use [human method title and version] to [plain-language job]?

Show:

- the demonstrated gap
- the supplied inputs
- the expected return
- the limitation or unresolved evidence
- whether the contract is approved or a proposed pilot
- what decision the result will inform

Offer two or three practical choices:

1. Use this method.
2. Revise the handoff.
3. Keep the current work unresolved.

### Research or search gate

Show the exact question, method, source or data targets, evidence rules, decision effect, and any known budget or time boundary. The choices are approve the plan, revise the plan, or leave the claim unresolved. Research and search never start because a capability slot exists.

Search and research are different jobs. Search finds candidate sources, alternatives, blind spots, or method contracts. Research inspects material and judges what it supports. A search result is not evidence until it is inspected, and a discovered framework is not executable until it has an authorized contract.

### Fieldwork gate

The server may design interviews, observations, experiments, or data collection. It may not claim that fieldwork happened without supplied results. The gate should offer to prepare the collection plan, accept supplied results, or leave the question open.

### Approval binding

Approval must bind more than a contract reference. Bind it to:

- the authorized principal or session
- the exact contract and version
- the selected profile and adapter
- a hash or version of the inputs and expected return
- the capability plan version, if any
- an idempotency key for execution

If any bound item changes, the prior approval is stale. Larry says that the plan changed and asks the navigator to review the updated handoff. He does not mention a stale-approval code.

## Genuine ties and no-fit outcomes

A tie exists only when candidates have equal input-output fit and no available decision constraint separates them. Familiarity, framework order, and lexical similarity are not tie breakers.

At a tie:

- show no more than three options
- describe each option by the job it is best suited to and its material tradeoff
- keep the complete candidate set in the machine trace
- disclose that other equal fits exist when the full set is larger than the displayed shortlist
- never silently choose the alphabetically first contract

When no approved contract fits, the honest result is unresolved. Larry can offer a framework search as one next move. The search must return candidate authority, accepted inputs, produced outputs, and limitations. It must not execute a candidate or upgrade it to approved.

## Evidence and epistemic custody

Every handoff preserves evidence, assumptions, unknowns, counterevidence, source locators, and prior classifications.

The following rules apply at the human surface:

- Every stated number carries a source, definition, unit, population or boundary, and relevant time period. Otherwise it is a hypothesis or is omitted.
- A measured gap states expected and observed conditions on comparable terms.
- Generated analyses that agree with one another show internal consistency, not independent support.
- Unread material remains unverified.
- Contradictory evidence stays visible and can narrow or reverse the conclusion.
- A handoff cannot silently change proposed to supported, unverified to verified, assumed to heard, or unknown to known.
- Research is hired only for a consequential evidence gap. It is not a universal stage.
- A partial artifact is useful when its open claim and required next input are explicit.

The current custody layer protects presence and `source_status`, but the release contract should also protect claim status, verification status, evidence-base identity, and the basis for any confidence change. A legitimate status transition needs a dated reason and the evidence that earned it.

## Clean artifact delivery

A filed artifact is the product, not a conversation transcript and not a runtime report. A common clean shape is:

```json
{
  "title": "Human title",
  "question_or_decision": "What this artifact serves",
  "result": {},
  "evidence": [],
  "assumptions": [],
  "unknowns": [],
  "counterevidence": [],
  "limitations": [],
  "next_test": null,
  "revision": {
    "version": "artifact version",
    "changed_because": "Evidence-backed reason or null"
  },
  "provenance": {
    "contract_stamp": "machine metadata",
    "authority_commit": "machine metadata"
  }
}
```

Conversation banter, framework selection scores, internal traces, failure codes, and approval tokens do not belong in the visible artifact. Provenance metadata remains available for audit and export.

## Failure language

| Internal condition | Navigator language |
|---|---|
| Representation missing | "I cannot choose the next method yet because the thing we are trying to improve is not represented. First, show the system, lifecycle, capability, or user struggle." |
| Gap not established | "We have a picture of the situation, but not a demonstrated gap. Next, compare what should happen with what actually happens." |
| Quantitative gap lacks a source | "The next move depends on numbers whose source is not attached. Add the source, or keep the gap labeled as a hypothesis." |
| Missing output not named | "Before choosing a method, name what must exist next for the decision to move." |
| Existing artifact already satisfies need | "The result we need is already here, so another framework would add ceremony rather than value." |
| Equal fit | "Two approaches fit the missing result equally. The choice turns on this tradeoff: [plain tradeoff]." |
| No approved fit | "Nothing in the approved suite fits this input and missing result. I can preserve it as unresolved, or you can approve a search for a suitable method contract." |
| Research required | "This conclusion depends on evidence we do not have. Here is the exact question to research and what each material result would change." |
| Fieldwork required | "This cannot be completed from available sources. It needs [interviews, observation, experiment, or supplied data], and it stays open until those results are provided." |
| Proposed contract selected | "This method contract is still a pilot. We can test it with that limitation visible, but we cannot treat it as validated." |
| Variant mismatch | "This material uses a different version of the method and cannot be silently converted. Choose the intended variant or start a new PWS worksheet." |
| Approval stale | "The handoff changed after you approved it. Please review the updated inputs and expected result before anything runs." |
| Unsupported conclusion | "The evidence supports [bounded claim], not the broader conclusion. I have kept the conclusion conditional and shown what would resolve it." |
| Runnable route unavailable | "The method is defined, but there is no safe runnable route for it yet. I can preserve the approved handoff, not pretend it executed." |
| Partial output | "The useful part is complete. The result stays partial because [one precise missing input or unresolved claim]." |

These sentences are patterns, not mandatory scripts. The invariant is that the language names the job consequence and next move without exposing machinery.

## Required implementation corrections

The current draft is directionally sound, but these corrections are required before the Larry surface can be called end to end.

### Release blockers

1. **Unify capability kinds.** `capability.cjs` accepts `research`, `framework_search`, `fieldwork`, and `user_input`, while catalog contracts also declare `search` and `framework_contract`. Add the missing kinds or remove them from the catalog. Validate slot kinds against the same shared enum so a contract cannot load successfully and fail only when a request is created.
2. **Make capability matching explicit.** `triggerMatches` currently returns true for any slot of the same kind. A profile need should name a stable `slot_id`, or matching should fail as ambiguous when more than one slot has that kind. Human trigger prose must not become an accidental executable language.
3. **Add a navigator presenter.** `plainReason` currently speaks artifact type strings. Add a presentation boundary that maps machine types and findings to job, gap, move, expected return, and limitation. Raw codes and IDs stay in the envelope.
4. **Bind approval to the handoff.** `materializeApprovedSelection` binds approval only to `contract_ref` and `approval_ref`. Bind selection inputs, return target, profile, adapter, capability plan, principal or session, and idempotency key. Any change requires fresh approval.
5. **Define the proposed-contract pilot path.** Selection can opt into proposed contracts, but materialization rejects every proposed contract. Keep production strict. For labeled fixtures and owner-approved pilots, either provide a separately named pilot materialization path with explicit proposed-status acceptance, or state that proposed contracts are review-only until ratified.
6. **Separate direct application from sequencing.** `sequenceNext` always requires representation and a measured gap. That is correct for Combining Tools, but not for an explicit request to apply one named contract. Route explicit application through contract preconditions and reserve `sequenceNext` for gap-driven hiring.

### Deterministic correctness

7. **Strengthen quantitative gap validation.** `gapState` requires a source only when a value is a JavaScript number. Numeric strings can bypass it, and unit, population or boundary, and time period are not enforced. Normalize quantities before comparison and require their source and scope.
8. **Preserve the complete tie set.** The sequencer displays the first three equal candidates after reference sorting. Keep all candidates in the machine audit, add an omitted count, and use a declared contextual tie breaker before asking the person. Do not let alphabetic order make a substantive choice.
9. **Remove the duplicate known-known finding.** `profiles.cjs` checks unsupported known knowns twice and emits the same failure twice.
10. **Validate the full contract shape.** `schema.cjs` validates top-level fields but does not fully validate control objects, step input and output arrays, completion shape, or allowed capability kinds. Deterministic release gates need those checks.
11. **Protect epistemic transitions.** `custody.cjs` protects dropped items and `source_status`, but not claim status, verification state, underlying evidence identity, or an unsupported confidence upgrade. Add explicit transition records and reject silent upgrades.
12. **Align validators with contract controls.** The value-proposition build validator does not yet enforce the well-defined-problem precondition, buyer-fieldwork completion, or evidence-backed change. The screen validator currently holds some full-exercise conversation logic that belongs to the build contract. Review every profile against its contract controls and labeled fixtures.

### Human behavior

13. **Keep one recommendation on the conversational surface.** A unique result must not append a catalog or alternatives. A tie may show two or three options only.
14. **Make no-fit useful.** Return an honest unresolved artifact plus one optional framework-search proposal. Do not turn no-fit into a generic refusal.
15. **Keep partial work visible.** Missing research or fieldwork should produce a usable partial artifact and an exact open item, not discard the work or mark it complete.

## Review checklist

### Intent and selection

- [ ] Did the system distinguish review, explicit method application, next-method selection, and execution?
- [ ] Did it stop when the requested outcome was already satisfied?
- [ ] Is the recommendation based on missing-artifact and input-output fit?
- [ ] Is there exactly one recommendation unless there is a genuine tie?
- [ ] Does a tie show no more than three practical choices and preserve the full audit set?
- [ ] Does no-fit remain honestly unresolved?

### Evidence and calibration

- [ ] Does every number have a source, definition, unit, boundary, and time period?
- [ ] Are evidence, assumptions, unknowns, and counterevidence visibly distinct?
- [ ] Did any handoff silently upgrade a claim or source state?
- [ ] Are unread sources still unverified?
- [ ] Is contradictory evidence retained?
- [ ] Is research proposed only for a consequential gap?

### Approval and execution

- [ ] Is the exact human-readable handoff visible before material execution?
- [ ] Is approval bound to the contract version, inputs, expected return, profile, adapter, principal or session, and plan version?
- [ ] Does any changed bound item invalidate the approval?
- [ ] Does repeated execution use an idempotency key?
- [ ] Does search return candidates rather than executable authority?
- [ ] Does fieldwork stay incomplete until results are supplied?

### Larry surface

- [ ] Does the response speak in the navigator's job and gap rather than artifact IDs?
- [ ] Are scores, trace arrays, codes, IDs, and internal vocabulary hidden?
- [ ] Is the method named only when asked, earned, or presented for exact approval?
- [ ] Is there at most one question in the reply?
- [ ] Does the closing move come from the resolved state rather than being invented?
- [ ] Does failure language explain the job consequence and safe next step?

### Artifact

- [ ] Is the deliverable clean rather than a transcript?
- [ ] Does it retain limitations and unresolved claims?
- [ ] Is a partial result labeled partial without losing useful work?
- [ ] Is provenance available as metadata without cluttering the deliverable?
- [ ] Does the result return to the originating question or decision?

## Acceptance examples

The human contract passes when these behaviors hold:

- A sound review-only request ends with the audit and no research proposal.
- An explicit Systems Map request tests the Systems Map preconditions without first forcing a generic method-selection sequence.
- An existing required artifact produces no hire.
- A unique fit produces one plain recommendation and waits for approval.
- Equal fits produce a decision card with two or three job-level choices.
- No approved fit produces an unresolved result and an optional framework-search gate.
- Missing evidence produces a bounded research plan, not an automatic research run.
- Required interviews produce a fieldwork plan and a partial status until results are supplied.
- A proposed PWS contract is visibly a pilot and never masquerades as validated.
- The final artifact preserves the original evidence limits after every handoff.

That is the Larry contract: one useful move, earned by the work, governed by evidence, approved before action, and returned cleanly to the decision that made it necessary.
