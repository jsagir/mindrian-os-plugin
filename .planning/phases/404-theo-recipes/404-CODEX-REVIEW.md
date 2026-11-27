# Independent review: Phase 404

STATUS: DONE
CHANGED: .planning/phases/404-theo-recipes/404-CODEX-REVIEW.md
VERIFIED: Read 404 design, context, research, guard, hook, 405 player contract, and prior reviews. No test was run.
UNVERIFIED: Runtime parity awaits the planned tests and live traces.
RISKS: The chat egress rule has no runtime enforcement. The current player contract may drift from the terminal route.
NEXT: Fix the Blocker and Major findings before thin plans.

## Verdict

**NOT READY.** The Part 8 chat route relies on prompt text and an eval. The registered mechanism does not guard the chat call. The route contract and owner rulings also need explicit tests.

## Blocker

### B1. The chat route can send room text to Theo without a hook

The design says hooks do not run in the merged chat. Its chat route tells the model to send only a framework name. The model can still pass the room text to theo-context. The Part 8 guard hook matches Theo tools, but it runs only in the hook-enabled route. A prompt rule and a negative eval do not block an actual tool call. This fails locked Part 8 and OR-7.

Evidence: [404-DESIGN.md:81](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:81), [404-DESIGN.md:336](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:336), [404-DESIGN.md:337](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:337), [hooks.json:208](/home/jsagi/dev/MindrianOS-Plugin-405/hooks/hooks.json:208), [405-CONTEXT.md:59](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:59).

**Fix:** Route chat Theo calls through a server that accepts only a canonical framework handle, or disable those calls when the host cannot enforce Part 8.

## Major

### M1. The new shim arm is not a substitute for the chat guard

The exact `framework_step` guard arm accepts only `framework` and optional `step_id`. The hook allows a known shape. The Part 8 hook matcher covers Brain and Theo tool names. However, the design's chat call uses theo-context directly, and no hook runs in that route. The shim tools and guard arm protect terminal and Code tab paths only. The design must not claim the chat route has equivalent Part 8 enforcement.

Evidence: [part8-egress-guard.cjs:633](/home/jsagi/dev/MindrianOS-Plugin-405/lib/core/part8-egress-guard.cjs:633), [part8-egress-guard.cjs:2462](/home/jsagi/dev/MindrianOS-Plugin-405/lib/core/part8-egress-guard.cjs:2462), [part8-egress-guard-hook.cjs:607](/home/jsagi/dev/MindrianOS-Plugin-405/scripts/part8-egress-guard-hook.cjs:607), [404-DESIGN.md:337](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:337).

**Fix:** State the chat route as unprotected and add a server-side call path with an exact-key schema and a canary test.

### M2. 404 does not test OR-42 or OR-43 behavior

OR-30 requires a fixed label when the own text runs. OR-42 requires a context-led method to start when Theo remote answers. OR-43 requires Theo local to ask first when Theo remote does not answer, then run from own text after consent. The design defines own text fallback, but its scenarios do not cover the context-led remote answer, remote timeout, ask-first step, or a named method request. Its tests cannot decide these cases.

Evidence: [404-CONTEXT.md:98](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-CONTEXT.md:98), [405-CONTEXT.md:117](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:117), [405-CONTEXT.md:118](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:118), [404-DESIGN.md:397](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:397), [404-DESIGN.md:494](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:494).

**Fix:** Add fixtures and trace tests for remote success, remote timeout with an ask, and a direct method request.

### M3. The fixed own-text label is not pinned on every output route

The design defines `OWN_TEXT_LABEL` and tests it as `notices[0]`. That proves the tool payload. It does not prove that the terminal renderer, AskUserQuestion renderer, and MCP App card show the same fixed sentence. OR-30 requires one fixed sentence in every renderer. AC5 checks the notice bytes for own text, while AC9 checks the shim result. The final visible text needs a direct assertion on each route.

Evidence: [404-DESIGN.md:193](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:193), [404-DESIGN.md:203](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:203), [404-DESIGN.md:492](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:492), [404-DESIGN.md:496](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:496), [404-CONTEXT.md:98](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-CONTEXT.md:98).

**Fix:** Assert the exact label bytes in the terminal output, AskUserQuestion payload, MCP App view model, plain result, and filed artifact.

### M4. The route parity test omits terminal end stages

The 404 design adds filing and next move after the method walk. The AC6 route parity test compares only method moves and the `ended` point. It does not compare the end stages, their gates, or artifact filing. Thus both routes can agree through `ended` and still perform a different sequence after the same answers. This also weakens the 405 claim that all routes use one Shape F contract.

Evidence: [404-DESIGN.md:124](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:124), [404-DESIGN.md:131](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:131), [404-DESIGN.md:493](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:493), [405-CONTEXT.md:80](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:80).

**Fix:** Extend the route comparison through approval, filing receipt, and next move for matching answer traces.

### M5. The fixed label rule is not tested for every fallback reason

The design lists `own_text`, `theo_unreachable`, and `theo_no_steps` cases. The pilot rows ship with `play: 'own_text'` because the PWS flow differs. AC9 checks the label for own text. It does not directly require the same sentence for every unreachable and no-steps path on both terminal and chat routes. OR-30 requires run and label for each of those cases.

Evidence: [404-DESIGN.md:397](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:397), [404-DESIGN.md:399](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:399), [404-DESIGN.md:496](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:496), [405-CONTEXT.md:98](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/405-claude-desktop-chat-and-code/405-CONTEXT.md:98).

**Fix:** Make each fallback case assert one run, zero refusal, and the exact label on the card and in the printed text.

## Minor

### m1. The guard arm needs an explicit no-room-text test on the live tool name

The design names a hook test for valid and invalid walk payloads. A canary test is named for the chat eval, but the guard test must also prove that extra text keys and non-canonical values block on plugin-prefixed tool names. The current known-shape arm matches by substring and accepts exact keys, so the test should pin the prefixed form.

Evidence: [part8-egress-guard.cjs:633](/home/jsagi/dev/MindrianOS-Plugin-405/lib/core/part8-egress-guard.cjs:633), [hooks.json:208](/home/jsagi/dev/MindrianOS-Plugin-405/hooks/hooks.json:208), [404-DESIGN.md:494](/home/jsagi/dev/MindrianOS-Plugin-405/.planning/phases/404-theo-recipes/404-DESIGN.md:494).

**Fix:** Add positive and negative hook cases for the plugin-prefixed tool name and assert zero outbound calls for each refusal.

STATUS: DONE
CHANGED: .planning/phases/404-theo-recipes/404-CODEX-REVIEW.md
VERIFIED: No source file changed. No test or git write command ran.
UNVERIFIED: No implementation exists for the proposed 404 slices.
RISKS: Passing unit tests cannot enforce prompt-only egress rules in merged chat.
NEXT: Resolve the chat Part 8 control and add the missing route and label tests.
