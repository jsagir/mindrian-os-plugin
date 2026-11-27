# Independent review: Phase 405

STATUS: DONE
CHANGED: .planning/phases/405-claude-desktop-chat-and-code/405-CODEX-REVIEW.md
VERIFIED: Read the design, context, research, implementation files, prior review, and spike files cited below. No test was run.
UNVERIFIED: Desktop host behavior remains unverified until the owner runs plan 405-00b.
RISKS: The click proof and room-write boundary can fail at design level before implementation.
NEXT: Fix the Blocker and Major findings, then run the Desktop session before build plans.

## Verdict

**Desktop test session: READY WITH CHANGES.** Run the probe session only after fixing its blind spots below. SP6c can test whether the host hides app-only tools. It cannot prove that the production `gate_click` server checks work.

**Build plans: NOT READY.** The design misses a registered-room write path. Its click proof also depends on an unproven host boundary. The current test plan does not test the production gate click contract.

## Blocker

### B1. The approval proof depends on an unsafe host claim

The design says a `gate_click` call proves a person clicked only when the host hides app-only tools from the model. It names SP6c as the proof of that behavior. If SP6c fails, the design says material approvals stay in Code tab only. But the same design permits ordinary chat fallbacks and has no server-side distinction between a click from the view and a direct model call, other than the host's app-only enforcement. `card_key` is explicitly not a secret. A model can therefore forge the approval when a host lists or accepts app-only calls. This fails locked OR-4, which requires proof of a human click for room creation and claim confirmation.

Evidence: [405-DESIGN.md:466](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:466), [405-DESIGN.md:477](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:477), [405-DESIGN.md:632](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:632), [405-CONTEXT.md:56](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:56), [gate.cjs:1612](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/tools/gate.cjs:1612), [decision.html:142](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/app-html/decision.html:142).

**Fix:** Add a server-verifiable, unforgeable host attestation to the click path, or disable material approval in every host that fails SP6c.

## Major

### M1. The registered-room rule misses a meeting write

The design names 12 writer call sites for `authorizeMcpWriteRoom` and says the tool-router uses the wrapper. The meeting handler has a separate write call. It calls `resolveWriteTargetOrRefusal`, then writes a claim through `writeClaimNode`. That resolver checks binding and room readiness, but does not check central registry membership. An unregistered room can therefore accept a meeting write after the new rule ships. This fails OR-11.

Evidence: [405-DESIGN.md:130](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:130), [405-DESIGN.md:136](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:136), [tool-router.cjs:1797](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/tool-router.cjs:1797), [tool-router.cjs:1811](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/tool-router.cjs:1811), [session-room.cjs:285](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/session-room.cjs:285).

**Fix:** Route the meeting write through `authorizeMcpWriteRoom` and add an unregistered-room meeting fixture to AC2.

### M2. The spike cannot prove the production click contract

SP6b proves a probe card can call a probe tool. SP6c proves that the model cannot see or call the probe tools. Neither leg calls production `gate_click`, checks `card_key`, tests a replay, or checks a forged `gate_answer`. The design relies on SP6c for human proof, yet the probe only proves one host and one tool configuration. If the probe passes but production registration differs, the result is false confidence.

Evidence: [405-00b-PLAN.md:241](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md:241), [405-00b-PLAN.md:249](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md:249), [405-DESIGN.md:466](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:466), [405-DESIGN.md:674](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:674).

**Fix:** Add a production-wire leg that attempts a model call to `gate_click` and tests stale key, replay, and an approval gate in an isolated room.

### M3. The latest-card and replay rule needs a clear distinction

The ledger is single-use and session-bound. The app view sends `gate_answer` directly, not the planned `gate_click`. The design says a second click returns a replay with no write, while the existing gate path can answer a durable replay after a lost response. These are different semantics. The new design must state whether replay lookup is allowed for app clicks and whether a fresh key is required after a lost response. Otherwise the proposed “second click” rule can conflict with the existing recovery rule.

Evidence: [gate-ledger.cjs:176](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/gate-ledger.cjs:176), [gate-ledger.cjs:202](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/gate-ledger.cjs:202), [gate.cjs:1612](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/tools/gate.cjs:1612), [decision.html:155](/home/jsagi/dev/MindrianOS-Plugin-405/lib/mcp/app-html/decision.html:155), [405-DESIGN.md:468](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:468).

**Fix:** Define app-click replay results for both live and durable answers, then add lost-response and repeated-click cases to AC4b.

### M4. The 33-leg spike does not decide key design assumptions

The kit has 33 legs, but SP6g is record-only for both outcomes. It cannot fail or change a verdict. The kit also has no leg for registered-room enforcement, production gate replay, or chat route versus terminal player sequence. The probe tests a stand-in server, not the real room server. Thus a passing session does not establish those design assumptions.

Evidence: [legs.json:191](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/spikes/405-desktop/legs.json:191), [405-00b-PLAN.md:128](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md:128), [405-DESIGN.md:509](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:509), [405-DESIGN.md:493](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:493).

**Fix:** Mark SP6g as observational, and add isolated legs for the production approval route, registry refusal, and framework route parity.

### M5. The 405 player and 404 terminal flow are not one tested mechanism

405 says the player and terminal walk call one `advance` function. The 404 route also adds `filing` and `next` stages after the method walk. AC6 compares only scripts with `next`, `back`, and `answer`, and says nothing about filing, next move, no-room behavior, or source selection. The terminal route can therefore show a different order of prompts than chat for the same method answers. For example, chat displays a basket card and then its chosen steps; the 404 terminal walk may yield the step sequence, then separately run filing and next stages. The design calls these stages outside the walk, not one shared moment graph.

Evidence: [405-DESIGN.md:583](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:583), [404-DESIGN.md:124](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:124), [404-DESIGN.md:129](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:129), [404-DESIGN.md:493](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:493).

**Fix:** Define a shared end-to-end event sequence that includes filing and next move, then compare terminal, chat, and player outputs for the same answer traces.

### M6. The current revision predates later locked rulings

The design says its final review closed OR-27 and OR-28 and lists locked rulings only through OR-30. The current context contains OR-42 and OR-43. No 405 design section states the behavior when the context calls for a method and Theo remote answers, or when it does not answer. The 405 design therefore does not state or test whether Theo local starts, asks first, or labels the fallback. This fails the current locked interaction rule.

Evidence: [405-DESIGN.md:642](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:642), [405-CONTEXT.md:117](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:117), [405-CONTEXT.md:118](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:118).

**Fix:** Add the OR-42 and OR-43 decision cases and tests to the 405 chat interaction plan.

## Minor

### m1. The host failure behavior needs a build gate

The 00b plan correctly says SP6c failure voids click proof. The design says 4b and later slices depend on this leg, but does not explicitly state that no build plan may proceed after a failed or open result. A host result must control build readiness.

Evidence: [405-00b-PLAN.md:249](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md:249), [405-00b-PLAN.md:251](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-00b-PLAN.md:251), [405-DESIGN.md:643](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-DESIGN.md:643).

**Fix:** State that SP6c must be A before 4b build planning and that B or OPEN disables material approval in chat.

STATUS: DONE
CHANGED: .planning/phases/405-claude-desktop-chat-and-code/405-CODEX-REVIEW.md
VERIFIED: No source file changed. No test or git write command ran.
UNVERIFIED: Findings about planned behavior need implementation tests after design repair.
RISKS: The reports do not establish behavior in a live Desktop host.
NEXT: Update the 405 design and plan from the Blocker and Major findings.
