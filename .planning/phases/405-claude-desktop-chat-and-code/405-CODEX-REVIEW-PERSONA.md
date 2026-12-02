# 405 Persona Design Review

STATUS: DONE
CHANGED: .planning/phases/405-claude-desktop-chat-and-code/405-CODEX-REVIEW-PERSONA.md only
VERIFIED: Read the required protocol and the target design, source files, tests, surface model, and locked rulings. No tests were run.
UNVERIFIED: Desktop legs SP6d, SP6i, SP6j and SP6k. No generated carrier or selector change exists to execute.
RISKS: The proposal treats planned checks as guards. Chat can receive no reliable voice carrier if its skill does not load and host instructions do not arrive.
NEXT: Resolve the major findings before implementation. Keep owner rulings OR-30 and OR-36 to OR-43 as fixed requirements.

## Verdict

**NOT READY.** The direction follows the locked rulings. The design does not yet prove the proposed chat path or selector behavior. Three changes matter most: prove a reliable chat voice carrier and define its fallback; make own-text selection and Theo states real in the shared composition with guards that run; reduce the wire and rename cut risks before implementation.

Findings are sorted by severity. `PROVEN` means the cited file was read. `UNVERIFIED` means no run confirmed the behavior.

## Blocker findings

### B1. The chat has no proven fallback that carries the voice

**Evidence:** The design says the skill is the primary carrier, but its self-loading test is still proposed at 405-PERSONA-DESIGN.md:178-191 and the failure branch can require a person to type “load theo-local” at :191. The design also accepts no voice on turns without tool calls at :229-240. The surface model says chat loads skills but ignores agents and hooks at docs/CLAUDE-SURFACE-MODEL.md:32-39. Actual skill loading without a request and instruction forwarding remain unverified there at :92-106.

**Review:** The tool reply is only a refresh. It cannot cover the first reply if the skill fails to load. If SP6i, SP6d, and SP6j all fail, the design itself identifies no dependable carrier and asks for manual loading. That fails OR-37 and OR-39 for the first chat reply. A design fallback could make the first tool description carry a short voice contract, but the current design only adds a clause to load the skill.

**Fix:** Define and test a first-reply fallback that carries the voice without relying on skill auto-load, tool-reply obedience, or a request to type a skill name.

### B2. The proposed guards do not yet guard the proposed behavior

**Evidence:** The design lists new test files and trace rules at 405-PERSONA-DESIGN.md:351-383 and :492-509. Current capability code has only `runnable`, `instruction-only`, and `assisted` at lib/core/feyminto/capability.cjs:28-37. Current composition selects only `cap[surface] === 'runnable'` at lib/core/feyminto/next-move.cjs:332-390. Current `suggest_next` sends `user_text` to sensor dispatch, then calls `resolveNextMove` without turn text at lib/mcp/tools/sensors.cjs:477-480 and :513-516.

**Review:** `own-text`, `runsHere`, `context_calls`, `theo_state`, and `start` are design fields, not current code behavior. The proposed `theo_state` module is described as pure and based on results callers already hold, but callers do not yet provide a unified method result to the selector. Several guards are also future tests, not evidence that current code cannot start the wrong method. The design is correct that every route must use the shared composition; it must make the new fields part of that composition, not add a parallel path.

**Fix:** Implement the new values and inputs in `composeNextMove`, then add executable tests against `decide`, `suggest_next`, and the shared selector before claiming the rule is guarded.

## Major findings

### M1. The core carries rules, but not a fully recognizable voice

**Evidence:** The proposed core is 336 bytes at 405-PERSONA-DESIGN.md:71-81. The voice reference names a conversational, provocative, concise, warm but demanding voice, and defines a reframe and earned frameworks at references/personality/voice-dna.md:19-40 and :86-95. The skill defines the Ask-Tell dial and the first-turn question at skills/larry-personality/SKILL.md:40-53. The extended agent adds challenge and analogy at agents/larry-extended.md:122-127.

**Review:** The core is mainly a compact rule list. “Talk, never lecture” and “Reframe their framing first” carry useful traits. It loses the hedge and the permission-sensitive timing that make the operation feel like the voice. It also does not say warm, demanding, or provocative. The method name rule says “Earn a method before you name it,” but OR-42/43 require a more specific exception: context plus Theo remote backing permits an immediate framed offer; without that backing, ask first. The current 336-byte core cannot communicate that distinction.

**Proposed replacement, 336-byte maximum:**

```text
VOICE: Be warm, concise, challenging. Reframe them; give the insight. Hedge advice and say why. Ask one question. Earn method names: clear context plus Theo remote permits one framed offer; otherwise ask first. Never dump methods or machinery. “Just tell me” gets the answer now. No flattery or em dash. End on engine's next step.
```

**Fix:** Count the replacement in UTF-8 and test it against the voice rubric, including hedging, earned framing, and no repeated clarification loop.

### M2. The wire margin is too small and the proposed byte figures conflict

**Evidence:** The design claims 1,993 bytes with the new name and 7 bytes free at 405-PERSONA-DESIGN.md:147-163. It also says the visible label grows by 5 bytes at :391-400, while the THEO operating text grows by 28 bytes at :402-404. The live runtime instruction is exactly 2,000 bytes per its comment and composition at lib/mcp/runtime-instructions.cjs:25-39. The test enforces the 2,000-byte budget, 2,048-byte host cap, and frozen tail at lib/mcp/no-instructions.test.cjs:83-102 and :286-296.

**Review:** Seven bytes are not a safe margin. One longer name, punctuation change, or newline can exceed the repository budget. The design also computes the longer operating core as 727 bytes but does not reconcile that text with the wire's reported 1,993-byte composition. Any over-budget edit should fail the repository test; host truncation is a separate silent failure risk. The frozen paragraph at the end prevents trimming the boundary, so the next edit must remove or shorten earlier text.

**Fix:** Generate and measure the exact proposed `RUNTIME_INSTRUCTIONS` from source, retain a meaningful reserve, and reject the slice if it cannot fit without changing the frozen paragraph.

### M3. The owner-required Theo-answer case is not reachable in the first cut

**Evidence:** The design says all first-cut recipe rows use `play: 'own_text'`, so Theo remote answer state cannot occur until a row changes to `theo_first` at 405-PERSONA-DESIGN.md:360-383. OR-32 requires the two pilot methods to run from own text with no Theo call until Theo serves the PWS flow, in 405-CONTEXT.md:148-151. OR-42 requires a context-led start with Theo remote backing. OR-43 requires ask-first when Theo remote does not answer at :169-172.

**Review:** These statements are consistent if treated as separate stages. The first cut only exercises OR-43 case (b) and the direct-ask case (c); it cannot prove OR-42 case (a). Calling all first-cut methods own-text must not silently count as a Theo remote “no answer” event. A no-call reason such as `pws_differs` is not a failed or silent Theo request. To make case (a) occur, the method row must permit Theo remote calls and receive served steps that match the PWS flow. That transition needs its own test and owner-approved method text, as OR-32 requires.

**Fix:** Mark OR-42 as deferred for own-text-only rows, and add a gated integration test for the first `theo_first` row before claiming all three cases are proven.

### M4. The selector design is one path in intent, but parity is not established

**Evidence:** Current callers use `nextMoveForSection` from `decide`, `suggest_next`, and the brief writer per 405-PERSONA-DESIGN.md:265-273. The new turn matching is proposed inside `composeNextMove` at :301-310. However, the proposed P10 acceptance criterion requires the same turn text to produce the same primary on CLI and MCP at :507, while existing capability values differ by surface in lib/core/feyminto/capability.cjs:96-117. Hidden visibility is not currently rejected by `capabilityFor`; it finds the registry entry at :129-138. Removed commands are excluded only if their command file/registry row is actually gone, as next-move.cjs:332-339 shows.

**Review:** A shared composition is a good constraint, but it does not by itself prove one selection outcome across places. `own-text` must count as runnable only where its play mechanism exists. `matchTurnToCommands` must consult visibility and deprecation state before returning names. Exact match on the `jtbd_label` may match a job but does not necessarily identify the person's requested method. Do not treat a job-label match as the direct ask case.

**Fix:** Add parity fixtures for both surfaces, and test hidden, deprecated, folded, command-name, framework-name, and job-label matches through the shared composition.

### M5. Some section 5A resolutions are statements, not testable guards

**Evidence:** The table proposes guards for all 12 cases at 405-PERSONA-DESIGN.md:334-349. Several guards are explicitly new tests or future trace rules at :376-383 and :503-504. Current reply checks exist at lib/hmi/larry-reply-checks.cjs:270, :391, :564, :652, and :697, while the design says some are not wired into the Stop hook at :55-67.

**Review:** The 12 rows are thoughtful but not all resolutions are currently real. The design correctly distinguishes speech, cards, and fixed sentences. The strongest guards are new trace assertions plus text checks; until implemented, they are acceptance criteria only. Row 3 is owner-aligned: backed context starts, silent context asks. Row 5 correctly assigns the actual pick to the engine. Row 9's two-name detector migration is planned, not proven. A missed contradiction is the opening identity and first question: the core's first-reply sentence and the agent's opening prompt can both ask a question, or create a second framing question, while the same-reply limit is one. Current `countQuestions` counts text but no shared carrier composition test checks the combined first reply.

**Fix:** For each of the 12 rows, link one implemented assertion to the exact reply text and trace, then add a first-reply fixture that checks the identity line, opening prompt, and question count together.

### M6. “Visible name in one slice” is only true for a narrow subset

**Evidence:** The design reports 957 files and 4,005 lines, with 370 command-body lines and 463 skill-body lines still scheduled for the closing stage at 405-PERSONA-DESIGN.md:406-432 and :454-459. It lists detectors and pins at :433-452, including `LABEL_RE`, identity regexes, face lead regexes, wire hashes, test fixtures, harness policy, and generated data. OR-40 says the visible name changes in one slice at 405-CONTEXT.md:155-160.

**Review:** The counts are an inventory, not proof that one visible-name slice updates every visible use. The design delays command and skill bodies, references, scripts, UI, and docs. A person could see “Theo local” on a reply and “Larry” in a help page, a room card, an Ask Larry control, or a method instruction between P3 and P11. More seriously, old “You are Larry” instructions remain model-facing in many command/skill bodies, and the claim that generated `who` text and style floor take precedence is not host-tested. The listed detectors that require a dual-name migration include reply parser regexes, face activation regexes, eval and measurement scripts, SHA pins, contract parity, rubric fixtures, and generated mirror/data builds.

**Fix:** Define the P3 visible-name boundary explicitly and either update every person-visible surface in that slice or avoid claiming the visible rename is complete until the closing stage.

### M7. Slice ordering and size can block the first chat skill

**Evidence:** The design itself lists P0, P1, P2, P4, P5, P6, P7, P10, and optional P3 as required before chat at 405-PERSONA-DESIGN.md:490-511. P5 depends on Phase 404 and parity data at :502; P6 depends on P2, spike results, and extension markers at :503; P7 depends on P2 and P6 at :504; P10 depends on P5 at :507. The skill test itself remains unverified at :178-191.

**Review:** The order is logically dependent, but the amount of persona work is not a small precondition. Generated carriers, name detectors, runtime budget work, new capability semantics, Theo state and timeout behavior, a chat skill, refresh plumbing, transcript evaluation, and turn matching all precede the first chat run. The design also says P5 can land before 404 while all methods then show no MCP primary at :291, which makes the new chat path unhelpful until later work. P0 is a probe plan rather than an implementation slice. This is likely to delay a first end-to-end version.

**Fix:** Split the first runnable chat cut from the full rename and evaluation work, but keep the voice carrier, selector truth, and OR-30 label requirements in the first cut.

## Minor findings

### m1. The “context clearly calls for one” rule is measurable but underspecified

**Evidence:** It requires score 2, plus a person signal from `turn` or a goal-origin `job`, at 405-PERSONA-DESIGN.md:351-358.

**Review:** Two source keys are not necessarily independent evidence. A turn match can be duplicated by a derived job signal, and the current source set includes plugin-owned tables and Theo. The rule should define independence, not only count keys. The `turn` matcher also uses exact phrase matching at :305, which avoids fuzzy false positives but may miss natural wording.

**Fix:** Define independent source families and test duplicate-derived signals separately from genuinely independent sources.

### m2. Byte-budget replacement text needs measurement

**Evidence:** The core size is reported as 336 bytes at 405-PERSONA-DESIGN.md:79. This review's replacement measures 334 UTF-8 bytes.

**Review:** The replacement fits within the stated 336-byte limit. Its voice quality still needs a transcript evaluation.

**Fix:** Add a byte-budget assertion and score the replacement against the voice rubric before adoption.

## Point coverage

1. **Voice core:** M1 and m2.
2. **MCP instruction bytes:** M2.
3. **Chat carrier:** B1.
4. **Selector and own-text:** B2, M3, M4, and m1.
5. **12 voice-operation cases:** M5.
6. **Rename and detectors:** M6.
7. **Order and size:** M7.
8. **Verdict:** NOT READY. The three priority changes are stated at the start of this report.

## Report fields

STATUS: DONE
CHANGED: This review file only
VERIFIED: Static file inspection. No test execution.
UNVERIFIED: All proposed implementation behavior and Desktop test legs.
RISKS: A chat turn can lack the voice. The byte budget can be exceeded. Selector output can differ across surfaces or include a command that should not run.
NEXT: Update the design against B1, B2, M2, and M3 before source implementation.
