# Phase 410 context: the Theo recipe card, inline in Desktop chat, proactive and dependable

Opened 2026-12-13 on the owner's word ("proceed according to this"). First MindrianOS slice of the gen-UI milestone (M1).

## Why (owner input)
/home/jsagi/release-logs/mos-genui/INPUT-2026-12-13-dependable-initiative.md: users lose trust when the product stops
offering help on its own and they must manage the assistant ("talking to a wall"). Dependable initiative beats
on-request features. Owner ruling the same day: no walls of text (b5ee4f639).

## Vision (owner, 2026-12-13, second input)
The UI is a workspace for developing thought: the user's question, alternatives, assumptions, evidence and decisions are
the subject; Theo's methods shape which views and actions appear. The recipe card is an entrance, not the outcome: the
next interaction must carry the user's problem into a working view and preserve it across turns.
- /home/jsagi/release-logs/mos-genui/INPUT-2026-12-13-workspace-for-developing-thought.md
- /home/jsagi/release-logs/mos-genui/RESEARCH-2026-12-13-generative-thinking-workspace.md (Tavily research, 8 queries)

## Goal
On the offer turn, when the room's goal matches a Theo recipe, the person sees the recipe as an inline card in Claude
Desktop chat without asking for it: recipe name and approval, the first step and why it fits, one warning, source tags,
and actions (Start step 1, See all steps, Not now). The compact say lines stay as the text equivalent.

## Design basis
- /home/jsagi/release-logs/mos-genui/DESIGN-r4.md (CognitiveUI v1 projection, local render, Part 8, three contracts).
- Theo side: theo-context director order (GATE files): the shared method_recipe card gets its own stage and budget,
  uses the offer data, appears without a request on the offer turn, renders in Theo and MindrianOS.
- Look: /landing (ink on paper); epistemic status never by colour alone. Mockup target artboards:
  https://claude.ai/artifact/4EuGPUd3GtADrH1YtZkD7a (TargetOffer, TargetFull).

## Dependencies
1. theo-context: Stage 2 renderer pinned by a signed commit (now SIGNED_PENDING_DESKTOP); the method_recipe card stage.
2. Phase 409 landed (done, ffa215226).
3. G0: a live inline render in Claude Desktop chat proven once.

## Scope (MindrianOS)
- Adapter: method_context (kind recipe_offer, view next_step and full) -> card spec; no room content leaves the
  machine; text equivalent = the say lines.
- Host surface: the suggest_next offer turn returns the card resource; dismissal ("Not now") is recorded and respected.
- Live checks added to the P8 kit and a Desktop session:

| Check | Pass means |
|---|---|
| Unprompted appearance | Eligible goal, no request for a card -> card in the same reply |
| Actual visibility | Rendered in the host; a tool call or "here is your card" is not evidence |
| Contextual relevance | Names this problem; says why the approach fits |
| Continuity | After ordinary interactions, the next eligible turn still shows it without a repair prompt |
| Working next step | Start step 1 begins the step with the room context |
| User control | Not now is respected; no repeat offer |
| Visible recovery | Render failure -> the compact text lines, a plain limitation, failure recorded |
| Work carried forward | Start step 1 opens a working view on the user's own problem; its result is stored in the room and rebuilt on the next turn (not iframe state) |

- Brevity check and card check stay separate.

## Out of scope
Other instruments (comparison, contradiction), DataRoom write-back from the card, Theo-side renderer work.

## Open questions (to the theo-context session, sent 2026-12-13)
Card stage status and budget; the spec fields the card reads; the earliest pinned commit to build against.
