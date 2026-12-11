# Meeting Filing Protocol (surface-neutral extract)

## Provenance (read this before anything else)

This file is an EXTRACT, not the canonical source. `commands/file-meeting.md`
Step 3 is the canonical CLI implementation of this protocol - it was built and
verified by Phase 150.8 ("Meeting Micro-Knowledge DIKW Filing v1", 2026-06-12,
`.planning/phases/150.8-meeting-micro-knowledge-dikw-filing-v1-any-transcript-files-/150.8-VERIFICATION.md`,
11/11 must-have truths PASSED), and it was later restructured by Phase 265 into
the current Step 3a (Dispatch) / Step 3b (Consolidation) split.

`tests/test-kwl-meeting-mcp-honesty.cjs` is the drift guard. It machine-checks
that the shared taxonomies (the four Claimify pass names, the six
`knowledge_type` enum members, the six segment types) appear in BOTH this file
and `commands/file-meeting.md`. An edit to the taxonomy in one file that does
not land in the other turns that test red - drift is a red test here, not a
memory problem for a future author to catch by hand.

This file exists because of a real defect, recorded at
`.planning/debug/meeting-file-meeting-false-success.md`: the MCP `meeting`
tool's `file-meeting` branch has always tried to read this path via
`safeReadFile`, and it did not exist on disk. The branch silently dropped the
section when the read missed, so a calling model got a completion-shaped
response with no usable protocol behind it. This file closes that half of the
defect. It does NOT close the other half the RCA names: the MCP surface still
does not call `navigation.writeClaimNode` itself. See "The honest surface gap"
below.

## What this protocol is for, and who reads it

The CLI slash command `/mos:file-meeting` reads its own inline copy of this
protocol directly out of `commands/file-meeting.md` - that copy is the
canonical, twice-verified implementation and it is not touched by this file.

This file is what the MCP `meeting` tool hands back to a calling model on
Claude Desktop and Cowork, the two surfaces that reach meeting filing only
through the MCP `meeting` tool and never through the CLI slash command.

## The honest surface gap, stated up front

An MCP caller cannot execute the full CLI pipeline. Naming why, plainly,
rather than leaving a model to discover it by trial and error - and naming
each gap's own status now that plans 276-12 and 276-14 have closed two of
the three named here:

- **Gap 1, the five-perspective subagent fan-out (Step 3a Dispatch).
  STILL OPEN, structurally unreachable from MCP.** The CLI dispatches five
  subagents in one message via the Agent tool with `subagent_type:
  meeting-perspective-extractor`. An MCP tool call has no Agent tool and no
  subagent registry to dispatch into on this surface. This is not fixable
  from MCP, only declarable: use `/mos:file-meeting` on the CLI for the
  real five-perspective dispatch.
- **Gap 2, the F.8 filing gate. CLOSED by plan 276-14.** The `meeting`
  tool's `file-meeting` command, called with `knowledge_type` and
  `claim_text`, writes the claim at `review_status: 'proposed'` through the
  same `writeClaimNode` primitive `claim_write` uses, then renders a
  confirmation card by composing `gate-render.cjs`'s `renderGate` and the
  shared `gate-ledger.cjs` mint - never a second gate mechanism. A claim
  reaches `confirmed` ONLY through a separate `gate_answer` call's approve
  branch and `navigation.confirmNode` (which ratifies a typed decision node
  sourced from the claim); the `file-meeting` call itself never asserts
  confirmation, and omitting `knowledge_type`/`claim_text` still returns
  the original reference-only response, unchanged.
- **Claim key and meeting time (quick 261202-eu0).** A meeting claim write
  passes `meeting_id` and the 0-based turn number as `segment`. Use
  `claim_index` to separate 2 or more claims from one turn. The `speaker` and
  `meeting_date` are written with the claim, and the meeting date becomes the
  claim's valid-from time. Without `meeting_id` and `segment`, the claim text
  is the key. The `context` is never the key. A re-file that changes a
  confirmed claim makes a new proposed version and leaves the confirmed claim
  as it was.
  A meeting claim links `SOURCED_FROM` to the meeting artifact when one is
  in the room graph (`meetings/<meeting_id>/transcript`,
  `meetings/<meeting_id>`, `meetings/<meeting_id>/summary`, in that order;
  quick 261211-j90). Otherwise the reply says provenance none. To link, file
  the transcript first with `artifact_file`, section `meetings`,
  filename <meeting_id>/transcript (quick 261211-m7q). That writes
  `meetings/<meeting_id>/transcript.md`, the same file and node the CLI
  writes. Start the content with a frontmatter block that holds
  `meeting_id`, `meeting_date`, `valid_at` (the meeting time, ISO) and
  `has_event_date: true`, so the meeting node carries the meeting date.
  Give `claim_index` to every claim of a turn with 2 or more claims,
  counting from 0, and give none to a lone claim. Filing a claim again with
  the same `meeting_id`, `segment` and `claim_index` from any session
  updates that claim and adds the link; it does not make a second claim.
- **The meeting date on `artifact_file` (quick 261211-n4v).** Use the
  meeting id form `YYYY-MM-DD-<slug>` (the CLI form), so `artifact_file`
  can date the meeting even when the content has no frontmatter. The
  frontmatter needs only `meeting_date`: the meeting time in ISO with its
  offset, for example `2026-12-09T10:00:00+02:00`. `artifact_file` runs the
  same `requireValidAt` gate as the CLI and adds `valid_at` and
  `has_event_date: true`. A time of day with no zone is read in the
  time zone of the machine that files it (owner ruling 2026-12-11); an offset,
  `Z` or a zone name such as `Asia/Jerusalem` is read as given, and the
  reply names the zone it used. A date with no time of day gets a 12:00 UTC
  placeholder. Dates already stored in a room do not change. The reply
  carries `meeting_date` (ISO) and `meeting_date_detail` (`source`,
  `stamped`, `on_node` read back from the graph, and one `plain`
  sentence). `meeting_date none` means the meeting node has no date; the
  `plain` sentence names the reason and the step to add `meeting_date`. A
  re-file over a meeting node first filed without a date adds the date to
  its properties but keeps its `valid_from`. The receipt field
  `reasoning_node.provenance.target_checked` is `after_index` (read back
  after the index step), `pending_index` (the index failed) or `not_read`
  (the read back failed).
- **The meetings folder and the anchor answer (quick 261211-m7q).**
  `meetings` is a structural room folder that every room can hold,
  not a blueprint section. No section job anchors it, so `artifact_file` answers
  `anchor_edge` `section_job_unresolved` with the step to declare a job for
  the section. That answer is expected here. Tell the navigator in one line;
  the claim link is not affected. To give the folder a job, follow the
  declare step the answer names.
  The CLI `/mos:file-meeting` now names the meeting and files and indexes its
  transcript at Step 2b, before the first claim (quick 261211-k2m). It writes
  each claim with the same meeting id, key shape and link options as this
  tool, so claims from both surfaces link to the meeting transcript the same
  way.
- **Gap 3, a direct claim write. CLOSED by plan 276-12.** The `claim_write`
  MCP tool writes one typed DIKW claim through `writeClaimNode`, which
  routes through `lib/core/node-insert.cjs`, the single node-write
  chokepoint every writer in this repo shares. An invalid `knowledge_type`
  is refused at the schema boundary and again by `writeClaimNode` itself,
  never silently coerced to a nearby value. `claim_write` names its source
  with `source_node_id` or `source_segment`; a named or found source gets
  one `SOURCED_FROM` provenance edge in the same write (quick 261211-j90).

What an MCP caller CAN do today: walk the Four Claimify Passes below
itself, in one context, over the transcript it already holds; persist each
claim it confirms through `artifact_file` (the general-purpose write path),
or, on `file-meeting` specifically, through the `knowledge_type`/
`claim_text` pair that writes the claim AND renders the F.8 confirmation
gate in one call. This is an honest, reduced form of the CLI protocol, not
an equivalent one: Gap 1, the five-perspective fan-out, still has no MCP
path at all. When the user is on the CLI, point them at `/mos:file-meeting`
for the fuller path: five-perspective dispatch, the F.8 gate, and the
direct `writeClaimNode` call, all in one governed flow.

## Inputs this protocol assumes

- **The confirmed speaker roster**, with roles drawn from the twelve-member
  role taxonomy: mentor, researcher, team-member, investor, advisor, customer,
  founder, partner, domain-expert, government, competitor, unknown.
- **The transcript itself.** See
  `references/meeting/transcript-patterns.md` for speaker-label detection
  heuristics when the roster is not already confirmed.

## The Four Claimify Passes

Faithful to `commands/file-meeting.md` Step 3 (the Four Claimify Passes
section, lines 439-527 at the time this extract was written).

### Pass 1: Selection

Classify each segment using the six-member SEGMENT taxonomy from
`references/meeting/segment-classification.md`:

- `decision` (HIGHEST priority) - explicit choices made, direction set.
- `action-item` (HIGH priority) - tasks assigned, deadlines mentioned.
- `insight` (MEDIUM priority) - new information, discoveries, data points.
- `advice` (MEDIUM priority) - recommendations, suggestions, should/could.
- `question` (LOW priority) - open questions, uncertainties raised.
- `noise` (SKIP) - greetings, small talk, logistics, off-topic.

Apply role-aware priority heuristics (an investor question about financials is
HIGH priority; a mentor's advice on problem framing is HIGH priority; a
team-member status update is MEDIUM priority), then sort by priority:
decisions highest, then action-items, then insights and advice, then
questions lowest. Flag potential noise that carries proper nouns, competitor
names, or numbers rather than discarding it outright - it still returns as a
row for the orchestrator's basket, never silently dropped. Filler and pure
social talk is tagged `no_claim` and discarded; it mints no claim row. The
selection pass IS the priority sort - it decides which segments carry
candidate knowledge.

### Pass 2: Disambiguation

For each selected segment, resolve pronouns and referents before decomposing:

1. Use the speaker identity from the confirmed roster and the prior two to
   three turns of context to bind every pronoun ("it", "they", "this") and
   every bare referent ("the deal", "that number") to a concrete antecedent.
2. An unresolvable referent is NEVER dropped. When a referent cannot be
   resolved from the speaker plus the prior two to three turns, the resulting
   atomic claim is still returned, marked `disambiguation: 'ambiguous'`, and
   queued for human review.

### Pass 3: Decomposition

Split each compound segment into ATOMIC claims:

1. A segment that asserts two things becomes two atomic claims (for example,
   "revenue was $1.2M and churn dropped" becomes a `fact` claim about revenue
   and a separate claim about churn).
2. A decision-plus-action segment becomes the decision claim plus the action
   sub-element.
3. Each atomic claim must carry exactly ONE dominant `knowledge_type` after
   typing. If a claim still reads as two types, it was not fully decomposed -
   split it again.

### Pass 4: Typing

Classify each atomic claim against the six-member `knowledge_type` enum from
`references/meeting/knowledge-typing.md`:

- `fact` - a stated state of the world that is true or false.
- `anomaly_cue` - a noticed surprise, an outlier, a "that is weird" signal.
- `causal` - an X-causes-Y mechanism claim.
- `heuristic` - a rule of thumb, an if-then operating rule.
- `mental_model` - a belief about how a system or market works.
- `assumption` - a claim taken as true without evidence yet.

Run the `conditions` / `counter_conditions` contrastive probe ("when does this
hold?" / "when does this break?"), extract `valid_from` / `valid_until` when
the claim is time-bound, then return the row in the uniform schema: segment
id, speaker id, segment type, priority, claim text, knowledge type,
conditions, counter conditions, valid from, valid until, disambiguation,
confidence, and a reasoning line naming the classification.

## Consolidation rules that survive the surface change

From the CLI's Step 3b Consolidation, only the rules an MCP caller can
actually apply inside a single context, since Step 3b's own five-perspective
merge machinery is a CLI-only shape:

- **Merge and deduplicate on `segment_id`.** The same segment surfacing twice
  (once through one lens, once through another) is expected on the CLI's
  multi-perspective fan-out; an MCP caller walking one pass over the
  transcript will naturally avoid re-emitting the same segment, but if it
  does, merge on `segment_id` rather than filing duplicates.
- **Never silently pick a winner on `knowledge_type` disagreement.** If a
  claim could plausibly carry two different types, do not average and do not
  guess - either split the claim (Pass 3's own remedy) or record the losing
  type in `disambiguation` and surface the disagreement in the reasoning line.
- **Detect intra-meeting contradictions** across the full claim set the pass
  produced, rendered claim-A-versus-claim-B with speakers attributed, per
  `references/meeting/summary-template.md`'s "Contradictions Detected" shape.
- **Render a reasoning line for every classified claim.** Transparency is
  mandatory even when it makes the flow longer - the user needs to trust the
  classification, not just receive it.
- **The cross-claim edge minting the CLI performs (`REFINES`, `ROOT_CAUSES`,
  `INSTANTIATES` via `navigation.writeEdge`) and the five-perspective merge
  step are CLI-only machinery an MCP caller does not have a write path for
  today.** Say so rather than silently dropping the capability: an MCP caller
  files the claim through `artifact_file` without minting these edges.

## The rules that never bend, on any surface

- **No artifact files until the navigator confirms; the claims are already saved as proposed.** Every claim is born
  `review_status: 'proposed'` at the writer - never auto-confirmed. Only a
  human confirms a truth-claim node (Canon Part 9, role 5).
- **Agent attribution is forbidden.** A literal `larry`, `brain`, `system`, or
  `assistant` identity as the claim's source is rejected with
  `agent_attribution_forbidden`.
- **Canon Part 8: claim prose stays LOCAL.** Claim text lives only in room.db
  and the filed artifact. Only the `knowledge_type` enum handle may ride to
  the Brain downstream - never the transcript text, never the claim body. This
  rule is load-bearing precisely because a model walking this protocol on the
  MCP surface is one careless `brain_*` call away from a constitutional breach;
  there is no F.8 gate here to catch it first the way the CLI's
  Step 4 does. Plan 276-14 narrows, but does not eliminate, this risk: the
  F.8 gate that was missing from this surface now exists for the claim
  CONFIRMATION step (Gap 2 above), so that one step of the flow is no
  longer entirely ungoverned. It is not a Brain-call guard - `gate_render`/
  `gate_answer` ratify a claim, they do not intercept a stray `brain_*`
  call anywhere else in the protocol, so a model can still make one at any
  other point while walking it. `tests/test-276-meeting-gate-wiring.cjs`
  assertion group G pins the `meeting` tool's own branches (the wiring
  itself, not the model's own tool-use decisions) as Brain-call free, which
  is the guard this plan actually adds.

## Where to go next

- `references/meeting/section-mapping.md` - routing a classified claim to a
  target room section.
- `references/meeting/artifact-template.md` - the artifact frontmatter shape
  `artifact_file` expects.
- `references/meeting/summary-template.md` - the summary and
  contradictions-detected shape referenced above.
