# Phase 410 design addendum

## 1. Scope

- **PROVEN** Phase 410 requires an unsolicited offer and a working step on the person's problem. The later context adds a check for durable work. `410-CONTEXT.md:10`, `410-CONTEXT.md:17`, `410-CONTEXT.md:40`
- **PROVEN** The owner requires useful initiative, brief text, visible uncertainty, continuity, and human control. `MOS/INPUT-2026-12-13-dependable-initiative.md:11`, `MOS/INPUT-2026-12-13-workspace-for-developing-thought.md:19`, `TC/.planning/egm-cognitive-canvas/OWNER-DIRECTION-THINKING-WORKSPACE.md:35`
- **PROVEN** r4 assigns investigation and actions to MindrianOS and projection to Theo. It places named Inquiries with graph membership and durable resume in M4. `MOS/DESIGN-r4.md:51`, `MOS/DESIGN-r4.md:179`, `MOS/DESIGN-r4.md:341`
- **ASSUMED** Ship one pinned recipe, one working step, and one governed room result. The offer has no graph write route. The working step opens a separate human gate.
- **ASSUMED** Defer general Inquiry editing, additional instruments, draft storage, partial input streaming, and A2UI conversion. The research proposes stable work IDs and one live instance. The director has yet to rule on that proposal. `MOS/RESEARCH-2026-12-13-generative-thinking-workspace.md:62`, `MOS/RESEARCH-2026-12-13-generative-thinking-workspace.md:81`, `TC/.planning/egm-cognitive-canvas/RESEARCH-THINKING-WORKSPACE-2026-12-13.md:226`

`MOS` means `/home/jsagi/release-logs/mos-genui`. `TC` means `/home/jsagi/dev/theo-context`. Other repository paths refer to MindrianOS. PROVEN identifies a source observation. ASSUMED identifies a proposal or an unrun check.

## 2. Investigation contract

| Evidence | Field | Room graph location and read rule |
|---|---|---|
| PROVEN | Existing storage | Room nodes and edges have typed rows and properties. The goal has a monotone version. The gate writes a decision node and links approved sources. `lib/core/lazygraph-ops.cjs:170`, `lib/hmi/jtbd-state.cjs:321`, `lib/mcp/tools/gate.cjs:804`, `lib/mcp/tools/gate.cjs:867` |
| ASSUMED | Work record | Attach a typed `phase410Step` property to the existing approved decision node. Index by `workId` with one saved result per work ID. Use a purpose-specific navigation writer. The current writer accepts a fixed set of properties. `lib/core/navigation/reasoning-write.cjs:146` |
| ASSUMED | `workId`, `revision` | Derive an opaque stable ID from canonical room identity, room epoch, and the ratified `goal_version`. Persist it on approval. Bind each view to the room snapshot sequence and goal version. Identity alone grants no access. |
| ASSUMED | `question` | Read `phase410Step.question` after save. Before save, use the ratified room goal wording and the current problem. User edits to the step question keep the ID. A ratified new goal version starts different work. |
| ASSUMED | `alternatives[]` | Read `phase410Step.alternatives`. Keep the approved wording and optional typed refs to existing claims. An empty list displays as open. |
| ASSUMED | `criteria[]` | Read `phase410Step.criteria`. Keep criterion wording and any explicit threshold with its unit. Display missing values as open. |
| ASSUMED | `assumptions[]` | Read `phase410Step.assumptions`. Each item has a stable field ID, wording, support refs, and related gap IDs. Resolve exact sources through the saved evidence links. Preserve disagreement and missing evidence. |
| ASSUMED | `decisions[]` | Read the gate answer and `phase410Step.result` and `reason` from its linked decision node. These record the decision to save this step result and its rationale. Record any substantive choice only if the reviewed result states it. |
| ASSUMED | `openItems[]` | Read `phase410Step.openItems`. Store each item ID, question, and related assumption ID. Keep unresolved items open. |
| ASSUMED | Rebuild on every work turn | Read one authorized navigation snapshot. Resolve the current goal and load its full bounded work object. Derive field IDs from pinned fields or server-assigned item IDs. After save, read persisted IDs and wording. Only present claims or sources checked for this work. |

- **ASSUMED** Start with one distinct question per ratified goal version. A different same-job question requires an explicit new goal or owner-approved Inquiry integration. Keep earlier results in the room. Require a versioned goal for a write. Use text help for legacy unversioned goals.
- **ASSUMED** Cap a record at 24 entries across the lists, 16 evidence refs, and 8,192 UTF-8 bytes. Show omissions in the view. If required evidence or reviewed text cannot fit, preserve the prior result and ask for a narrower step. Keep these record caps separate from the projection caps.
- **ASSUMED** Accept a ref only from the authorized work snapshot. Check each target, source, edge, endpoint, and revision. Refuse wrong-work and stale refs before showing or saving them. Put no work state in iframe storage.
- **ASSUMED** This record requires an explicit amendment for a room-scoped Phase 410 result. If declined, wait for the M4 Inquiry contract. A later governed link can attach the existing decision to a named Inquiry and retain the original `workId`, evidence, and reason.

## 3. Recipe card projection

| Evidence | Input or output | Mapping |
|---|---|---|
| PROVEN | `method_context` | The offer selects step 1. `next_step` carries `recipe.step`. `full` can carry ordered `recipe.steps`. A named read can also return `recipe_offer`. `lib/core/theo-method-context.cjs:595`, `lib/brain/method-context-reader.cjs:201` |
| PROVEN | `say` | The templates supply recipe approval words, step lines, readable source tags, and at most one warning. `lib/core/theo-method-context.cjs:53`, `lib/core/theo-method-context.cjs:350` |
| ASSUMED | Offer | Require an actual offer from the `suggest_next` path, `view: next_step`, served or partial status, and a checked step 1. Match the recipe ID, version, and build in the server-held pin. |
| ASSUMED | Full | Require an explicit action for that same pinned recipe. Convert only served lines. If expected steps are absent, label the result partial and retain the available `say` lines. |
| ASSUMED | CognitiveUI v1 | Use `version: theo.cognitive-ui/v1`, `operation: structure`, and the authorized question in `intent`. Use mode A, level 1, and a stack with the recipe title. |
| ASSUMED | Elements | Map each `say` line to `{id, kind:"text", text}`. List those IDs in `layout.children`. Supply empty required arrays for data, emphasis, interactions, calculations, derived values, and source refs. |
| ASSUMED | Text equivalent | Present the `say` lines verbatim and in order. Add the concise local question and fit line around them. A missing warning stays absent. A method approval label gives no authority to a room claim. |
| ASSUMED | Fit and appearance | Show the room problem and a vetted job-specific reason in the shell. Use ink on paper, visible focus, and readable approval and source labels. Keep meaning in grayscale. |
| PROVEN | Renderer | The v1 schema supports the stack and text elements. It also supports local inspect, expand, set, and decide operations. The validator returns `spec`. The renderer validates again and resets local values on repaint. `TC/ui/cognitive/schema.js:39`, `TC/ui/cognitive/schema.js:85`, `TC/ui/cognitive/validate.js:301`, `TC/ui/view/instrument.jsx:632` |
| ASSUMED | Validate and mount | Use the signed `dist/cognitive-ui/validate.cjs` and `limits.json`. Keep the spec within 6,144 bytes and its field limits. Pass the normalized spec to `mountInstrument(container, spec, {citations})`. Handle unsafe text, overflow, and invalid specs with the text equivalent. `TC/dist/cognitive-ui/limits.json:2` |

## 4. Working step and human gate

| Evidence | Action | Effect |
|---|---|---|
| ASSUMED | Start step 1 | Open the working step in the same shell. Rebuild the work object. Present the room question, step prompt, scoped evidence and gaps, and checked fields. Starting opens editing and has no investigation write. |
| ASSUMED | See all steps | Call the local named recipe reader with `depth: full` and the server-bound pin. Reuse the 409 narrowing and `say` logic. Update the same shell. |
| ASSUMED | Not now | Record the user's explicit dismissal on the local offer key. Retire the offer controls. Keep the explicit named read available. |
| ASSUMED | Why this approach | Expand the job-specific fit line, method source, and local problem wording. Keep it brief. This action only changes the view. |
| ASSUMED | Review result | Build a canonical patch from checked field IDs and exact values. Show the result, reason, known support, and open items. Bind the review to the pinned step and schema version. |
| ASSUMED | Record result | The existing gate lifecycle handles a dedicated step-result subject. Send a correlated, authenticated human acceptance directly to the transaction. Keep pending if no verified route is available. |
| ASSUMED | Save and continue | Under the navigation write lock, recheck access, work identity, step and goal versions, patch digest, source revisions, and uniqueness. Save the gate answer, decision node, typed result, and evidence edges together. |
| ASSUMED | Cancel, retry, resume | Cancel leaves the draft unsaved. A stale review requires refresh. A mandatory failure rolls back the whole write. An authorized matching retry returns the same saved decision. A conflicting retry writes nothing. |

- **ASSUMED** Pilot Decision audit step 1. Use the corrected starting case, its reason, one material assumption, and one evidence gap as the minimum useful result. Keep the next action in the same work. `tests/fixtures/409-theo-readers/method_recipe.decision-audit.json:24`
- **PROVEN** The current gate can log a raise and has a transactional answer path. Generic inline elicitation can return the answer without applying this transaction. The current browser proof binds the gate ID. `lib/mcp/tools/gate.cjs:1859`, `lib/mcp/tools/gate.cjs:2054`, `lib/mcp/tools/gate.cjs:2068`, `lib/mcp/tools/gate.cjs:2079`
- **ASSUMED** Prefer actual server elicitation if G0 proves the full path. Enable a host click only if the broker can prove the exact choice and review. Bind the one-use, expiring proof to the connection, room epoch, work ID, revisions, card, choice, and patch digest.
- **ASSUMED** Require that proof before any exposed decision mutation. Withhold other decision routes, mirrors, and continuations unless they enforce the same floor. Reauthorize replay separately. A model call, chat reply, or app visibility flag gives no human approval.
- **PROVEN** R10 binds trusted citation review `confirmed by the navigator` to `acceptanceProof:{kind:"mindrianos_gate_approval",targetId,claimNodeId,claimDigest,decisionId,floorId}`. The citation ID must match target evidence. The digest covers exact displayed claim text. `TC/.planning/egm-cognitive-canvas/GATE2B.md:7`, `TC/ui/cognitive/approval.js:52`
- **ASSUMED** Check the recorded human approval, verification floor, current confirmation, evidence, and revisions locally before emitting R10 proof. Strip proof from drafts. Missing or mismatched proof yields proposed with `proof_missing`. Saving a step result leaves unresolved claims proposed.

## 5. Desktop MCP Apps surface

- **PROVEN** `suggest_next` returns a text JSON result with `method_context` and marks the offer as `next_move_source: theo_recipe_offer`. The installed runtime instruction already calls for a `suggest_next` pull. `lib/mcp/tools/sensors.cjs:227`, `lib/mcp/tools/sensors.cjs:515`, `lib/mcp/tools/sensors.cjs:584`, `lib/mcp/runtime-instructions.cjs:35`
- **PROVEN** Room and gate apps register `ui://` resources. MCP Apps attaches the resource URI to the tool definition. A host reads the resource and sends the tool result to the app. `lib/mcp/room-app.cjs:3`, `lib/mcp/gate-app.cjs:3`. [MCP Apps registration](https://apps.extensions.modelcontextprotocol.io/api/documents/quickstart.html)
- **ASSUMED** On the dedicated Desktop connection, publish `suggest_next` with `_meta.ui.resourceUri: ui://mindrian-os/recipe/<buildHash>.html`. Serve bundled HTML via `resources/read`. Use the runtime instruction to invoke the tool on eligible turns without a card request. G0 must prove this profile uses that instruction.
- **ASSUMED** The host judges whether the problem needs an actionable step now. The server enforces a checked goal and recipe match, an eligible turn type, suppression and preferences. An active step resumes. A direct factual question uses text. Ask briefly when the goal is unclear. Check eligibility before offer reservation.

| Evidence | Result on the dedicated connection | Wire and behavior |
|---|---|---|
| ASSUMED | Valid offer | Send one `content` text item with the compact lines and local next action. Send `structuredContent:{version:"theo.show/v1",kind:"instrument",specification,citations:[],diagnostics:[]}`. Use the validated `spec` as `specification`. |
| ASSUMED | Full or refreshed step | Return the same envelope through the shell action response. For checked evidence, use trusted citations. Deliver the corresponding text. Update the current shell after edits finish or the user requests refresh. |
| ASSUMED | Shell data | Use result `_meta.recipe` for `view`, opaque `viewId`, `workId`, `revision`, and opaque `controls`. Verify app-only delivery at G0. Keep the shell data outside CognitiveUI and ordinary text. |
| ASSUMED | Text or failure | Use one compact text item and, on an App connection, `structuredContent:{version:"theo.show/v1",kind:"text",diagnostics:[]}` with an applicable r4 code. Suppress interactive mount. Keep the text equivalent on the same offer turn. |
| ASSUMED | Access refusal | Send fixed refusal text only. Include no room data, view bindings, or echoed arguments. |
| ASSUMED | Legacy tool | Keep the 409 JSON text contract and the explicit named read behavior on legacy connections. Verify byte compatibility separately. |

- **ASSUMED** Expose one app-only shell endpoint. It accepts `{viewId, controlId}` and checked field entries only for Review. It returns a projection, gate pending status, saved status, or refresh guidance. Bind opaque controls to authorized connection, room, work, revision, generation, and expiry.
- **ASSUMED** One live shell per `workId`. Reuse the current shell for Start and Full. Retire the prior generation before activating a replacement. Desktop may retain old history frames. Enforce inert controls on the server and test that the host shows only one actionable view.
- **ASSUMED** Use `updateModelContext` only for the current selection. Send an opaque selection or synthetic probe token. Live continuation works with the API disabled. This avoids relying on delivery or on how a host scopes updates across frames. [MCP Apps issue 558](https://github.com/modelcontextprotocol/ext-apps/issues/558)
- **PROVEN** The current offer reader checks suppression before its async read and notes the offer before returning. The ledger persists the room-and-job suppression through Stop or close-out. Desktop durability is open. `lib/brain/method-context-reader.cjs:290`, `lib/core/theo-recipe-offers.cjs:246`, `lib/core/theo-recipe-offers.cjs:292`
- **ASSUMED** Extend that ledger seam for the dedicated route, keyed atomically by room and job across processes. Keep presentation records outside the work graph. Use `reserved → sent → dismissed`. A confirmed pre-send failure releases the reservation. A send attempt with unknown delivery stays suppressed after restart.
- **ASSUMED** Persist dismissal on the same key. Apply late acknowledgements only to their matching live generation. Provide deliberate same-work recovery for unknown delivery. Use a next eligible room or job to test continuing initiative.
- **ASSUMED** A no-App mode uses text with a plain limitation. A mounted shell reports validation or render failure through the allowed local path and shows the compact text. If no acknowledgement arrives, record unknown and use a conditional limitation. G0 must prove visible same-turn fallback for each failure class or block the App route.

## 6. Part 8 and Theo dependencies

| Evidence | Boundary or dependency | Gate |
|---|---|---|
| PROVEN | Current wider routes | The default resolver permits fallback. The legacy offer path can call the chain recommender. The public `brain_ask` also sends a question and room-derived shape when `method_view` is supplied. `lib/mcp/session-room.cjs:183`, `lib/mcp/tools/sensors.cjs:559`, `lib/brain/chain-recommender.cjs:604`, `scripts/mindrian-brain-mcp-client.cjs:313` |
| ASSUMED | Dedicated room connection | Require broker-issued attestation bound to the connection and an explicit authorized room. Invalidate on policy or capability change. Guard reads, resources, actions, and fallback before dispatch. Reject registry, boot, and working-directory fallbacks. |
| ASSUMED | Outbound calls | Use approved pinned Theo material through a local typed reader. Disable generic Brain ask and chain calls on this connection. A future remote method exception requires a separately approved public-identifier contract. |
| ASSUMED | Host policy | Deny remote Theo, other integrations, browsing, and link forwarding for the entire room chat. Include retained history, retries, and service-side tool dispatch. Use deny-by-default broker or account policy and verify it on the installed host. |
| ASSUMED | Frame and data | Use bundled assets and empty resource and connection domains. Omit openLink, unrestricted tool calls, and message forwarding. Strip URLs and keep IDs, paths, and evidence out of diagnostics. The app receives only authorized data for this work. |
| PROVEN | Hosted inference tension | Context says room content stays on the machine. r4 allows for Desktop inference exposure while forbidding room content at remote Theo. `410-CONTEXT.md:34`, `MOS/DESIGN-r4.md:128` |
| ASSUMED | Inference decision | Use synthetic data only until an owner ruling allows that exposure or a verified local inference path exists. Allow only the scoped question, fit line, compact method text, and authorized next-step summary in model-visible results. Use generic text where the ruling requires it. |
| PROVEN | Stage 2 and Stage 3 | Stage 2 is `SIGNED_PENDING_DESKTOP` at `3722515`. Latest inspected Stage 3 is `NEEDS_DIRECTOR` at `638d600`. R10 passed there. A second-export worksheet issue blocks the signature. `TC/.planning/egm-cognitive-canvas/GATE2H.md:1`, `TC/.planning/egm-cognitive-canvas/GATE3H.md:1` |
| PROVEN | Stage 4 and separate card stage | The director holds Stage 4 and orders a separate shared `method_recipe` stage and budget. It must render unprompted in both products. The last measured headroom was 7,734 B. It needs remeasurement. `TC/.planning/egm-cognitive-canvas/GATE3H.md:19` |
| ASSUMED | Exact Theo pin | Use the Stage 3 signature and approved card-stage order as Phase 410 gates. Confirm their sequence with the director. Require signed card artifacts, a budget, and distribution terms. Record the Stage 2 pending evidence with the selected pin. |
| ASSUMED | Step field schema read | Theo supplies versioned recipe and step ID, typed fields, prompts, required flags, and output mapping for the pilot. The current narrow step exposes number, title, expected output, optional variant, and methods. Phase 410 consumes the authored fields. `lib/core/theo-method-context.cjs:509` |
| ASSUMED | Job-specific fit read | Theo supplies a checked line keyed by recipe, job, and revision for the pilot. Combine it with local problem wording. Phase 410 consumes the line. Generic serving for other recipes stays with Theo. |

## 7. Acceptance and timing

- **PROVEN** The P8 kit runs Claude Code. Step 4 asks for the next move. Step 9 checks the named full read. Keep that regression suite and add the unsolicited Desktop leg below. `/home/jsagi/release-logs/theo-readers-live/README.md:1`, `/home/jsagi/release-logs/theo-readers-live/RUNBOOK.md:84`, `/home/jsagi/release-logs/theo-readers-live/RUNBOOK.md:124`
- **ASSUMED** Extend the P8 kit with `node assert.cjs phase410 <run-directory>`. Supply a fixture and ordered turn trace, result envelopes, redacted event counts, room snapshots, and inspected Desktop screenshot paths. The kit asserts evidence from the live Desktop G0 companion run. Missing evidence fails its leg.

| ID and evidence | Run | Pass |
|---|---|---|
| A1 ASSUMED | Set a matched goal in a fresh room. State the problem alone. | `suggest_next` returns the offer and the same Desktop reply shows it. No card request occurs. |
| A2 ASSUMED | Inspect the actual chat at normal and narrow widths. Use the keyboard and inspect source labels. | Visible inline card, accessible controls, and readable labels. Code-tab and tool traces alone fail. |
| A3 ASSUMED | Use 2 rooms with the same job and different problems. Inspect Why and Full. | Each names its own problem and supports its fit. Full matches the pin and exposes partial coverage. No room mix or extra outbound call. |
| A4 ASSUMED | Change an ordinary preference before the first offer in an eligible room. Continue the prior saved work in another turn. | The eligible offer appears without repair. The earlier work resumes from its room. |
| A5 ASSUMED | Start Decision audit step 1. Enter a known cost omitted from the starting case. Open Review. | The working view carries the question and changes the proposed next action. Open evidence stays open. Investigation writes stay at zero before approval. The gate audit event is allowed. |
| A6 ASSUMED | Dismiss, retry the same job, restart, and ask for the recipe by name. | One durable dismissal. No repeat automatic offer. Named read succeeds. |
| A7 ASSUMED | Run no-App capability, invalid spec, failed mount, and missing acknowledgement independently. | The same reply has the compact text and useful action. It shows the applicable limitation. The log distinguishes observed failure from unknown. |
| A8 ASSUMED | Record the corrected case through the human gate. Destroy the frame, reconnect, and ask the next ordinary work question. | Same work ID, result, reason, source, and unresolved item. The next answer uses the correction without restatement. Retry adds no duplicate. An altered goal does not merge the results. |

- **ASSUMED** Run G0 first with an inert local resource. Record Desktop build, bridge pin, capabilities, SP6a, CAP, INST, RAW, screenshot, and gate route. Then repeat the size check with production assembly. Require raw size within the proven host limit and gzip-9 below the signed budget and 409,600 B. `MOS/DESIGN-r4.md:245`, `TC/.planning/egm-cognitive-canvas/GATE3H.md:19`
- **ASSUMED** Probe issue 826 with a synthetic selected token. Record RPC acknowledgement and unaided model recall separately. Repeat with explicit widget context read and with a folder attached where supported. Record unsupported modes. Repeat A8 with the API disabled. [Claude Desktop issue 826](https://github.com/anthropics/claude-ai-mcp/issues/826)
- **ASSUMED** Trust legs cover missing and revoked attestation, wrong room or work, expired controls, stale source, model relay, forged proof, concurrent approvals, and unauthorized replay. Inject failure after each mandatory write. Require zero refused writes and one complete accepted transaction.
- **ASSUMED** Trace canaries across host, bridge, service-side dispatch, history, and retries. Attempt remote dispatch and URL forwarding. Use a room-free positive control to verify detection. Hold live room use if enforcement or evidence is missing.
- **ASSUMED** Test restart before first approval, competing first saves, full projection overflow, and a visible refresh during an active edit. Require stable identity, one save, visible omissions, and no lost edits.

| Evidence | WHEN fixture | Expected output |
|---|---|---|
| ASSUMED | Decision audit job with an active decision and an unchecked starting case | Offer now. A1 and A3. |
| ASSUMED | Eligible work after an ordinary preference click | Offer without prompting. A4. |
| ASSUMED | Active saved step with a question about its evidence | Continue the existing work. A8. |
| ASSUMED | Definition lookup in a room with the same matched job | Text. Preserve the later eligible offer. |
| ASSUMED | Greeting, no matched recipe, or a text-only preference | Text. |
| ASSUMED | Same eligible job after dismissal | Text. A6. |
| ASSUMED | Ambiguous goal | Ask one short question. |

- **ASSUMED** Keep expected outcomes from the planner. Score correct timing, clarity of the reason, useful action, and required information as pass or fail. Require every fixture to pass. Keep brevity separate at up to 2 short original statements and 1 question around the exact lines.
- **ASSUMED** Count each unplanned request for a missing offer, a lost view, or a fact already saved. Exclude deliberate named reads and scripted probes. Report repair prompts per session, time to useful action, false offers, dismissals, and useful continuations. Require zero repair prompts on A1, A4, and A8.

## 8. Waves

| Wave and evidence | Plan | Dependencies | Completion check |
|---|---|---|---|
| 0 ASSUMED | 410-01 Inert G0 | Landed 409, installed local bridge, synthetic fixture | Verify inline Desktop render, no blank shell, fallback, issue 826, one live instance, and broker boundary. Identify one viable human route. |
| 1 ASSUMED | 410-02 Pin and adapt | 410-01, Stage 3 signature, signed card-stage order and budget, licence, one authored fit line | Verify offer and full against the signed pin. Recheck assembled size and pass A1 to A4, A6, and A7. |
| 2 ASSUMED | 410-03 Working step | 410-02, authored step schema, approved room result design, verified human route | Extend the existing navigation and gate paths. Pass A5, A8, and the transaction and proof legs. |
| 3 ASSUMED | 410-04 Release evidence | 410-03, live room inference ruling and enforced isolation, shared render in both products | Pass A1 to A8, WHEN, Part 8, P8 regression, and the pin and licence checks. Record inspector evidence for Desktop. |

## 9. Owner decisions

| Evidence | Open decision |
|---|---|
| ASSUMED | Approve the gated room result as an r4 amendment, or require the full named Inquiry contract first. |
| ASSUMED | Confirm Decision audit as the pilot and approve the minimum useful step result. |
| ASSUMED | Select the verified human gate route that may authorize the save. |
| ASSUMED | Confirm whether the current room-and-job dismissal can suppress a distinct later question in that job. |
| ASSUMED | Resolve whether authorized room wording may reach hosted Claude inference. |

## Review findings

Four Goldfish reviewers inspected the draft in fresh conversation contexts. The Elephant applied one revision.

| Finding | Severity | Fix applied or reason |
|---|---|---|
| PROVEN. Design and scope found a second Inquiry model in the draft. `MOS/DESIGN-r4.md:179` | Blocker | Replaced parallel membership with one typed room result. Made the r4 amendment an owner gate. |
| PROVEN. Design found missing identity, limits, and evidence of useful progress. `lib/hmi/jtbd-state.cjs:321`, `410-CONTEXT.md:49` | Major | Defined goal-version identity, local bounds, atomic first save, and a pilot result that changes the next action. |
| PROVEN. Readiness and trust found incomplete wire and egress rules. `scripts/mindrian-brain-mcp-client.cjs:313`, `lib/mcp/session-room.cjs:183` | Blocker | Defined the offer result and app controls. Replaced the generic Brain full read with a local typed read. Required pre-dispatch attestation and isolation. |
| PROVEN. Trust found a conflict between local scope and hosted inference. `410-CONTEXT.md:34`, `MOS/DESIGN-r4.md:132` | Blocker | Limited G0 to synthetic data until the owner rules on inference. Added model-visible limits and service-side evidence. |
| PROVEN. Readiness and trust found incomplete proof and replay rules. `lib/mcp/tools/gate.cjs:2054`, `lib/mcp/tools/gate.cjs:2079` | Blocker | Bound approval to the exact patch and choice. Added route restrictions, transaction rollback, and authorized replay. |
| PROVEN. Design, readiness, and scope found gaps in suppression and render evidence. `lib/brain/method-context-reader.cjs:290`, `410-CONTEXT.md:42` | Major | Reused one ledger seam. Specified failure and unknown states, continued use of the legacy trigger, and a same-turn visible fallback check. |
| PROVEN. Readiness and scope found mixed upstream and size gates. `410-CONTEXT.md:29`, `TC/.planning/egm-cognitive-canvas/GATE3H.md:19` | Major | Split inert G0 from final assembly. Kept the requested Stage 3 and card gates, with director confirmation of order. |
| PROVEN. Scope proposed dropping the optional context probe and upstream field reads. `MOS/RESEARCH-2026-12-13-generative-thinking-workspace.md:81`, `410-CONTEXT.md:49` | Minor | Kept the requested issue probe and dependencies. Limited authored fields and fit text to the pilot. |

## 10. Visual-first ruling (owner, 2026-12-13, relayed by the theo-context coordinator; reference mockup https://claude.ai/artifact/Phs5K9WcC6e4GMQyMb2EwP)
The intelligence layer never falls back to text only on a turn that needs a picture. Visual aids are the product.
| Check | Pass means |
|---|---|
| A9 Diagram unasked | A turn whose content is a comparison, mechanism, sequence, trade-off, uncertainty or decision renders a diagram without a request. Text only on such a turn = FAIL. |
| A10 Offer is a path | The recipe offer turn renders the path of stations (step 1 lead); the three say lines alone = FAIL. |
| A11 Count fallbacks | The live kit counts text-only fallbacks per run, like the brevity check; target 0. |
| A12 One living diagram | The same entities keep identity across turns (one workId; layout transitions, not new cards); two short sentences and one question around it. |
Effect on section 5: the no-App text mode and render-failure text remain as recovery, but each such turn is recorded as a failure, never as a pass.

## 11. Owner decisions taken (2026-12-13, card)
| Decision | Ruling |
|---|---|
| Step result | One room note, saved only after approval (r4 amendment); the named Inquiry object comes later |
| Pilot | Decision audit; step 1 leaves the current answer in one line, its premises, and the missing evidence |
| Approval route | The existing gate card in chat; the view shows what will be saved |
| Room wording to the model | Allowed to the Claude model in the person's Desktop session; never to Theo (Part 8 unchanged) |
| Dismissal scope (CTO default) | "Not now" hides that recipe for this room and job until the room's goal changes |

## 12. Owner amendment to the visual look (2026-12-13, direct)
Visual-first (section 10) confirmed by the owner, with two changes to the reference mockup:
- Rounded corners on every shape (not square).
- Simple shapes only: no spirals, no ornate or fussy geometry. Clarity over decoration.
- Motion is optional: when motion is not possible (host cannot animate, reduced-motion setting, render budget), show the complete still version of the same diagram. A still diagram is a pass; text only is still a failure.

## 13. Theo dependency status (2026-12-13, from the theo-context coordinator)
| Item | Status |
|---|---|
| Stage 3 | SIGNED_PENDING_DESKTOP at theo-context 90e26d9 (GATE3I.md); earliest MindrianOS pin |
| Renderer API | mountInstrument(container, spec, { citations }); R10 trusted proof path; worksheet answers bind only with the controller's own write proof |
| Director order | 1 Stage 4 world and release (2,000 B); 2 G0 Claude Desktop probe (updateModelContext in chat and with a folder, ui/message, tool-input-partial); 3 recipe card and thinking workspace (5,500 B, CognitiveUI v1.1, stable workId, one live instance per workId, no A2UI); 4 tests in Theo and MindrianOS against the approved mockup, text-only fallback fails |
| Effect on 410 waves | 410-01 G0 shares the Theo G0 probe (run once, both lanes read the record). 410-02 starts on the signed card-stage commit (CognitiveUI v1.1) |
| Open Desktop follow-ups | Storage across restart; two-answer Review turn |

## 14. A13: prove one complete interaction (owner, 2026-12-13; external review verified at theo-context fa4afca)
Verified gaps in theo-context: play_method always returns a sort board; instrument decisions stay in local state; a redraw resets local values. Theo fixes them in its workspace stage (after Stage 4 and G0); this gate is its acceptance in both lanes.
| Moment | What must visibly happen |
|---|---|
| I describe a problem | A useful provisional view (alternatives, relationships, evidence, assumptions, open questions); what I supplied vs what Theo proposes is marked |
| I challenge an assumption in the view | The interface records exactly what I challenged, not as proof |
| I continue in chat | Theo answers with that challenge in context; I do not repeat it |
| Theo develops its answer | The same view changes coherently and keeps my earlier work (same workId, visible diff, no reset) |
| I revisit an earlier alternative | Its reasoning and open questions are still there |
Rule: demonstrate one complete interaction before polishing another opening screen. Sorting only where classification is the real task.
