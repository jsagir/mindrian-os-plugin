---
kind: goldfish report
scope: Larry examination (405-LARRY-EXAM.md)
round: 1
role: architecture and design critic, model fable
date: 2026-11-27
result: 2 Blockers, 10 Majors, 5 Minors
---

# Larry examination, Goldfish round 1: design

## Blocker

**B1. Section 9 R1, 5.4. The core block does not fit the MCP carrier.**
- The served string is exactly 2,000 bytes, the budget is 2,000 and the host cap is 2,048 with silent truncation (lib/mcp/runtime-instructions.cjs:10-15, 26-27; lib/mcp/no-instructions.test.cjs:87, 93). The BOUNDARIES paragraph is frozen byte for byte (no-instructions.test.cjs:95, 291-292). It holds "if the graph lacks an answer, say so" (runtime-instructions.cjs:39).
- R1 adds 4 voice rules, memory_event, the OR-30 rule and label. K1 and K2 add one more clause. Free bytes: 0. The "short form" has no text and no byte count.
- Fix: write the short form now, with a byte table that names each sentence that leaves, and keep the frozen paragraph intact.

**B2. Section 9 R1, R2. No carrier in the chat is self-starting if the host does not forward the instructions.**
- The room_startup reply reaches the model only after a tool call (lib/mcp/tools/startup.cjs:21). The only text that orders that call is the instruction string (runtime-instructions.cjs:37). Forwarding is UNVERIFIED. The plugin shape is refused in the chat (docs/CLAUDE-SURFACE-MODEL.md:45, 67).
- R1 alone gives no Larry on turn 1. R2 (the chat skill) and the tool descriptions are the only sure carriers. The exam lists R2 as a parallel option, not as the required one.
- Fix: make spike SP6 a stated precondition of R1 and R2, and name the chat skill as the primary carrier with the tool reply as a refresh.

## Major

- **M1 (section 3 against R1). Two different "one sources".** K4, K5, K10, K11 and K12 name "the agent" as the source; R1 names lib/hmi/larry-identity.cjs. REMINDER_LINE says "2 to 8 sentences" (larry-identity.cjs:87); the agent says "3-8" (agents/larry-extended.md:46). Fix: the constant module is the source for each rule in the core block, and the agent is a rendering.
- **M2 (R1). A parity test is too weak for a 1,500-byte block on 4 hand-edited carriers.** Today only one sentence is parity-checked (larry-identity.cjs:70-84). The repository precedent for generated text is a generator with a compare mode: scripts/build-skill-mirrors.cjs:139, 153 (`--check`), also build-connector-registry.cjs and build-orchestration-projection.cjs. scripts/session-start must stay hand-written and byte-stable (larry-identity.cjs:73). Fix: render the block between markers with one generator that has `--check`; keep parity only for scripts/session-start.
- **M3 (R4). The turn-text match, as placed, is a second selection path.** R4 puts the match in resolveNextMove, the MCP wrapper (lib/mcp/tools/sensors.cjs:351-362). The one composition is nextMoveForSection, which decide(), suggest_next and the brief all call (lib/core/feyminto/next-move.cjs:31-32; sensors.cjs:405-406). next-move.cjs reads no user text. user_text already enters the governed path through dispatchCandidateReaches (sensors.cjs:480). A match in the wrapper gives the chat a selection that the terminal does not have (fails OR-30 d). Fix: add the match as one sensor in SENSOR_REGISTRY or as one more source inside composeNextMove, used by both surfaces.
- **M4 (R4, L1). The third capability state is not designed.** CAPABILITY has 3 frozen values (capability.cjs:29). The primary must be "runnable HERE"; an instruction-only command can only be an alternative (next-move.cjs:21-22). The exam does not say if "runs from own text" may be a primary. If not, the chat has no primary for 23 methods. Fix: define the new value, its primary or alternative rule, its label string and its data file in one table.
- **M5 (K8). The proposed source loosens a rule without a ruling.** The agent and the skill require a basket of 2 or more candidates (agents/larry-extended.md:166; skills/larry-personality/SKILL.md:192). The tool "renders no gate" (lib/mcp/tools/claim.cjs:100). The exam makes the tool the source. Fix: send to the owner: enforce the basket in the tool, or remove the rule by a stated decision.
- **M6 (K1, K2, L5). The fix is on the wrong carrier.** The MCP string has 0 free bytes. The style floor already holds a precedence sentence (output-styles/destijl.md:18) and has room. Fix: put the precedence clause in the agent and the style, not in the MCP string.
- **M7 (R8, L6). Removal of the key can make Larry thin in the terminal.** The key is `"agent": "larry-extended"` (settings.json:2). The repository says Claude Code 2.1.323 deprecated the plugin default agent (tests/test-261125-runtime-core-forced-style.cjs:2-5). The replacement is a project pin written by get-mindrian, in the rooms folder only (261125-rtc-SUMMARY.md:8, 32, 46). docs/CLAUDE-SURFACE-MODEL.md holds no note on the deprecation. Outside the rooms folder the session then has only the 8,119-byte style floor. That fails OR-37. Fix: keep the key until a host run proves the pin path for existing users and for sessions outside the rooms folder; add the deprecation to the surface model.
- **M8 (section 9 order). Larry's chat carrier comes after the working set.** R3 and the R4 state sit in 404; R1 and R2 sit in 405 slice 7. OR-37 says Larry is proven first; OR-31 says each method is run in the chat before it joins. Before the working set: the label (R3), the capability state (M4), the chat carrier (B2), L4, L15. Closing stage: K14 and L20, the name scan of 10.3, G5, G6, the harness check. Fix: move the carrier decision and SP6 before the first 404 chat run.
- **M9 (section 7, 10.4). No budget; the recommendations raise bytes.** The agent body has 17 free bytes (12,735 of 12,752). R1 adds about 1,500 bytes to the agent, the style, and the room_startup and room_bind replies. R2 adds a skill. R5 adds the engine step to each write reply. R6 cuts have no byte sizes. In the terminal the room_startup reply would repeat text the agent already holds. Fix: state a byte budget per place and per turn, size R6, and return the block from a tool only when the client is not Claude Code.
- **M10 (section 2 column D). No stated replacement for the 3 uncarried mechanisms.** Per-turn reminder: R5 gives the engine step on write replies only; a chat turn with no write has none. Reply check: no server can read reply text; scripts/eval-larry-voice.cjs exists as a candidate transcript measure. Stop gate: stays advice (runtime-instructions.cjs:37). Fix: add one table: mechanism, replacement in the chat, or "none, accepted and measured by a transcript evaluation".

## Minor

- m1 (K5): scope error. SKILL.md:214-216 governs the thin-grounding clause only; agents/larry-extended.md:77 allows the word Theo. The OR-30 case (no steps) is a different case. Keep line 215 for the thin case and add the label for the no-steps case.
- m2 (K14): the Zone 4 rule governs command output, not conversational turns (output-styles/destijl.md:14, 43). The conflict is weaker than stated; the closing-stage placement is right.
- m3 (K7): the single ladder is right. The style floor names AskUserQuestion with no exception (destijl.md:25); the floor needs the same ladder if it becomes the chat skill source.
- m4 (Part 12): R5 puts the engine step in each write reply. No rule says Larry must restate it in plain words in the chat; the invisibility rules are ABSENT in the chat column. The core block must carry the "never say" rule. Part 8: no recommendation breaks it; the turn-text match is local, provided the matched text never enters chainOfferForReach (sensors.cjs:508 passes the reach only).
- m5 (R5): the owner phase is "402 or 405". A write-only event is not "each substantive turn" (agents/larry-extended.md:166). Name one phase and state the gap.

## Report fields

- STATUS: DONE
- VERIFIED: the target, larry-identity.cjs, runtime-instructions.cjs, capability.cjs, sensors.cjs:330-549, next-move.cjs:1-40, agents/larry-extended.md, destijl.md:1-66, SKILL.md:190-244, CLAUDE-SURFACE-MODEL.md, 405-CONTEXT.md:96-113, settings.json; the byte budget 2,000 and cap 2,048 (no-instructions.test.cjs:87, 93); the `--check` precedent; no user text in next-move.cjs.
- UNVERIFIED: whether the chat forwards MCP instructions (SP6); whether a model obeys persona text inside a tool reply; whether the current host still loads the plugin default agent, and whether the project pin works for existing users; whether the Code tab loads the style and hooks; the canon status of the basket rule. No test was run.
- RISKS: a host can treat instructions in a tool result as untrusted data, so the R1 tool carrier can have no effect. Three copies of Larry in the chat (instructions, skill, tool reply) can conflict again. An edit of the MCP string without a byte table truncates Part 8 text.
- NEXT: resolve B1 and B2 (short-form byte table; SP6 as precondition; skill as primary chat carrier), then send M5 and the R4 ranking question to the owner.
