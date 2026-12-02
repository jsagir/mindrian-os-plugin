---
kind: design (EGM, Elephant resolve step)
scope: the persona of MindrianOS (Larry)
version: r2
date: 2026-11-27
branch: work/405-desktop (HEAD 1affaf0ab; the persona files did not change since r1 at 49ef86cc0: `git diff --stat` over them is empty)
binds: OR-30, OR-36 to OR-46 (405-CONTEXT.md:98-121); Canon Part 3, 8, 9, 11, 12
previous: 405-PERSONA-DESIGN-r1.md (kept unchanged)
resolves: 405-CODEX-REVIEW-PERSONA.md (verdict NOT READY: 2 Blockers, 7 Majors, 2 Minors)
fits: 405-DESIGN.md r5.3; 404-DESIGN.md r3 (in revision by another agent: cited, not edited); 405-WORKING-SET-DESIGN.md; 401-405-E2E-PLAN-v2.md (plans PD-1, PD-2, PD-CLOSE)
protocol: /home/jsagi/.claude/protocols/agent-interaction-protocol.md
---

# 405 PERSONA DESIGN r2

Marks: PROVEN (the Elephant read the file or ran the command on 2026-11-27), GUESS (an inference), UNVERIFIED (no run confirmed it).
Places: T = the terminal (Claude Code CLI). C = the Desktop Code tab, local session. D = the Desktop chat.
All paths are relative to /home/jsagi/dev/MindrianOS-Plugin-405. All byte counts are UTF-8 bytes from `Buffer.byteLength` or `wc -c` on this branch.

Names (OR-44). The persona is named Larry in everything a person sees and in every file. The online method partner is named Theo. In the prose of this file "Theo local" and "Theo remote" do not appear as names for a person. Where r1 says "Theo local", read "Larry"; where r1 says "Theo remote" or "the online Theo", read "Theo".
How r2 relates to r1. A section of r1 that r2 does not restate stands as written, with the name rule above. Where the two differ, r2 rules. Section 6 of r1 (the name), slice P3, slice P11 and owner items O-1, O-5 and O-7 of r1 are withdrawn (OR-44).

## 0. Outcome per Codex finding

OR-46 accepts every finding. No finding is contested.

| Finding | Outcome | Where in r2 | What changed |
|---|---|---|---|
| B1 the chat has no proven carrier of the voice | FIXED in the design; the proof waits for 5 spike legs; one OWNER item (O-1) | 3, 9.2 | A ladder of 4 rungs, each with bytes, file, test and spike leg. All 4 are built; the spike decides the cut, not the build. No rung needs a typed skill name. The state "every unproven rung fails" is written, with its OR-39 verdict |
| B2 the guards do not guard | FIXED | 5, 6 | The new fields are written inside `composeNextMove`, no second module. One test file drives `composeNextMove`, `nextMoveForSection`, `decide()` and the `suggest_next` handler. Section 6 lists every guard with its test file and its state today. No rule is called guarded before its test runs |
| M1 the core is a rule list, not the voice | FIXED | 2.2 | New voice core, 367 bytes: warm, direct, challenging; the hedge; the OR-42 and OR-43 exception. It keeps the sentence numbers that the detector measures |
| M2 the wire margin is too small; the figures conflict | FIXED | 3.2 | The string was composed and measured again with the present name: 1,959 bytes, 41 free under the budget, 89 under the host cap. A reserve rule of 40 bytes is added to the generator check. One pin that r1 missed is listed |
| M3 the case "Theo answers" cannot occur in the first cut | FIXED | 5.3, 5.4 | Case (a) is marked DEFERRED per method until its row is `theo_first`. A row that plays `own_text` gives the state `not_called`, not `silent`. A gated test for the first `theo_first` row is slice PS-8 |
| M4 one path in intent; parity not shown | FIXED | 5.2, 5.5, 6 | `own-text` counts only where its play surface exists; hidden and deprecated names are dropped before a match; a job-label match is never the direct ask; fixtures for both surfaces and for 6 match kinds |
| M5 some resolutions are statements | FIXED | 4, 6 | Each of the 14 rows names its test file and its state today. Row 13 (the first reply) and row 14 (Theo card against speech, OR-46) are new |
| M6 the visible rename is not one slice | FIXED by OR-44 | header, 8 | No rename. No rename slice, no name counts, no owner item on name forms |
| M7 the order and size block the first chat skill | FIXED | 8 | 5 code slices before the first skill runs in the chat (one is a small Cut 1 slice). 8 slices do not block the first cuts. Each slice has one owner phase |
| m1 "the context clearly calls for one" is underspecified | FIXED | 5.3 | Source families replace the key count; two keys of one family count once |
| m2 the replacement text needs a byte count | FIXED | 2.2 | Measured; a byte assertion and a rubric run are acceptance criteria of PS-2 and PS-5 |

## 1. Plain picture, goals, non-goals

Picture: one recipe card in the kitchen and a copy machine. Nobody writes a second recipe by hand. A check fails when a copy differs from the card. For the chat, the card is sent by 4 different doors, because nobody has yet seen which door the chat opens.

Goals (r1 G1 to G8, with these changes):
- G3 (OR-39): the chat has a ladder of 4 carriers. A person in the chat never has to type a skill name to get the voice.
- G4: the MCP instructions carry the voice core, the OR-30 rule and the Theo route of each place inside 1,960 bytes, with the BOUNDARIES paragraph unchanged.
- G5 (OR-30, OR-46): the selector says truthfully whether a skill runs HERE and reads the Theo state from the route of the place.
- G6 of r1 (the name) is withdrawn (OR-44).

Non-goals (r1, plus):
- No rename of anything (OR-44).
- No design of the Part 8 control for theo-context in the chat. Phase 404 chooses it (404-DESIGN.md, sections 3.8 and 3.9 and goal G5, in revision after Codex 404 B1 and OR-46). This file cites it and waits for it.
- No server-side Theo call (OR-28 holds).

## 2. The voice as a testable contract (OR-39)

### 2.1 The 9 rules

The table of r1 section 2.1 stands (V1 to V9, with source lines and detectors; the persona files did not change). Finding that stands (PROVEN): V1, V6 and the "earned" half of V4 have no code check in any place. Only the transcript evaluation judges them.

### 2.2 The voice core (r2)

```
VOICE: warm, direct, challenging. 2 to 8 sentences unless asked. Reframe; give the insight. Hedge advice, say why. One question at most. Earn method names: clear context plus a Theo answer permits one "Theo suggests" offer; else ask first. Never list methods or name machinery. "Just tell me" gets the answer now. No flattery or em dash. End on the suggest_next step.
```

Size: 367 bytes (PROVEN, scratch script final.cjs). Per sentence: 33, 30, 26, 22, 21, 102, 37, 35, 23, 29, plus 9 spaces.
Rule map: sentence 1 = the register (references/personality/voice-dna.md:19: conversational, provocative, concise, warm but demanding); 2 = V2; 3 = V1 and V5; 4 = the hedge (agents/larry-extended.md:122-127); 5 = V3; 6 = V4 with the exception of OR-42 and OR-43; 7 = V4 and V5; 8 = V6; 9 = V8 and V9; 10 = V7.
Against the Codex replacement (334 bytes): 3 changes. (1) The sentence numbers stay, because `checkReplyLength` measures the limit 8 (lib/hmi/larry-reply-checks.cjs:697, :705); "concise" alone is not a rule a check can read. (2) "Theo" in place of "Theo remote" (OR-44). (3) "the suggest_next step" in place of "engine's next step", because two existing checks need the tool name on the wire (tests/test-3696-operation-doctrine.cjs, D4 and D9).
The core holds no name of the persona. It is the same text, byte for byte, on all 4 rungs of section 3 and in the style floor.
Limits of the core: V9 names only the em dash; "Reframe" has no "use sparingly" (voice-dna.md:95). The long form in the agent and in the chat skill holds both. The evaluation checks them (probe C and probe D must not get a reframe before the answer).
The per-turn line `REMINDER_LINE` (lib/hmi/larry-identity.cjs:87, 283 bytes) stays a separate constant for the hook.

### 2.3 Conflicts

The table of r1 section 2.3 stands (C1 to C8). Changes:
- C2: the generated WHO line is "You are Larry, MindrianOS's PwS thinking partner." (49 bytes; the text of today).
- C3: the default of r1 stands. Owner item O-2 of this file.
- C7: closed by OR-44 and row 10 of section 4.
- C1 to C8 land in slice PS-6 (the T and C carriers). They do not block the chat.

## 3. The carriers

### 3.1 One source and one generator

Source: lib/hmi/larry-identity.cjs (it exists; the file name stays). `VERSION` moves from 7 to 8. New frozen blocks:

| Block | Constant | Size (PROVEN) |
|---|---|---|
| Who | `WHO_LINE` | 49 |
| Signature (the glyph line, the first-reply sentence, the no-label rule; line 1 of the wire of today) | `SIGNATURE_LINE` | 339 |
| Voice core | `VOICE_CORE`: 10 records `{ id, short, long, check }`; `short` joined = the text of 2.2 | 367 |
| Operating core | `OPERATING_CORE`: 5 records ROOM, MOVE, GATE, THEO, TRUTH | 878 (192, 107, 110, 374, 91, 4 newlines) |
| Theo route, chat | `THEO_ROUTE.chat` | 365 |
| Theo route, Claude Code | `THEO_ROUTE.code` | 82 |
| Persona mark for a tool reply | `PERSONA_MARK` | 81 |
| Voice line for a tool description | `DESCRIPTION_VOICE_LINE` | 106 |
| Fixed sentences | `FIXED_SENTENCES` (closed list; section 4) | data |
| Limits | `SENTENCES`, `PROBLEM_TYPE_FORMS` (r1 2.3, C1 and C4) | data |

Operating core text (name-free of tools; the ROOM, MOVE, GATE and TRUTH records are the r1 text):

```
ROOM: in a bound room, read the room before you speak of the venture and record each real turn, both silently. With no room, say once that nothing from this talk is kept and offer to make one.
MOVE: the goal job ranks the next move. Take your closing step from the engine. When it gives none, say so.
GATE: a material step waits for a yes on its card. Answer a gate only with what the person picked on the card.
THEO: send Theo a generic framework name or a problem type only, never room content and never the words of the person. When Theo gives steps for the method, offer it as "Theo suggests" with one line of why. When Theo is silent or was not called, ask first; after a yes, run the method from its own text and say the label line. A person who asks for a method gets it at once.
TRUTH: say only what ran. Every number is sourced or absent. Classify the problem silently.
```

Theo route text, one per place (OR-46):

```
THEO ROUTE: here the only way to Theo is the theo-context tools. Use no Theo tool that takes free text while a room is in context. Make one call for a method and no second try: a failed call, an empty result or a result with no steps means Theo is silent. When a Theo card shows the method, say one line of why and let the card show the steps; never say them again.
```

```
THEO ROUTE: here the only way to Theo is the guarded mindrian-brain brain_* tools.
```

The persona core of the chat = who + signature + voice core + operating core + chat route = 2,002 bytes with 4 newlines (PROVEN). The persona core of T and C = 1,719 bytes. r1 counted 1,374 bytes; the growth is the new voice core (plus 31), the THEO record with the three-case rule and the Part 8 line (plus 179 against r1's 5 records) and the chat route (365).
Which theo-context tools take free text is not decided here. The list belongs to the Phase 404 control (404-DESIGN.md 3.8 and 3.9, in revision; OR-46 names the theo-context input schemas as the place of enforcement). The route text states the rule; the tool list comes from that design as data (`THEO_CONTEXT_FREE_TEXT_TOOLS`, read by the generator; until it exists the generator writes the rule with no list and `--check` prints a note).

Generator: scripts/build-persona-carriers.cjs (new; precedent scripts/build-skill-mirrors.cjs: the default run writes, `--check` compares and exits non-zero). It owns: the served MCP string lines 0 to 4, the chat skill body, the 2 tool description lines, the marker blocks of the agent and the style floor (slice PS-6). `--check` fails when: a generated text differs from its render; the served MCP string is over 1,960 bytes (the reserve rule of 3.2), or does not end with the frozen paragraph; a carrier is over its budget; the voice core differs between two carriers.
The label sentence of OR-30 stays the 404 constant `OWN_TEXT_LABEL` (404-DESIGN.md:205-207; 74 bytes): "These steps come from the MindrianOS method text, not from Theo this time." The generator reads it; this design adds no second sentence.

### 3.2 The MCP server instructions, with the present name

Facts (PROVEN): the served string is exactly 2,000 bytes today (lines 404, 339, 578, 127, 548, 4 newlines). The budget is 2,000 and the host cap is 2,048 with silent truncation (lib/mcp/no-instructions.test.cjs:83-102). The BOUNDARIES paragraph is 548 bytes, frozen byte for byte, and must end the string (:286-296).

The string after (composed and measured, scratch script final.cjs):

| Line | Sentence | Bytes | State against today |
|---|---|---|---|
| 0 | You are Larry, MindrianOS's PwS thinking partner. | 49 | none |
| 0 | Never name the model without host evidence. | 43 | shortened from 87 |
| 0 | chain_run pauses material work. | 31 | kept (check D4) |
| 0 | (leaves) Use host tools and approvals; assume no hooks, shell or subagents. | 0 | false in T and C; the frozen paragraph holds "Use only operations supported by the connected host." |
| 0 | (leaves) Bind existing rooms before writes; first-room birth needs its creation gate. | 0 | the LOOP line keeps the room_create gate; an unbound write is refused by code (`room_unbound`, lib/mcp/tools/gate.cjs:1377) |
| 0 | (leaves) Use suggest_next and chain_resolve; ... gate_answer resumes approved work; never run it twice. | 0 | suggest_next stays in the VOICE line; "single-use" is in the tool descriptions (lib/mcp/tools/chain.cjs, 9 hits; gate.cjs, 2 hits) |
| 1 | the signature line (the glyph rule, the first-reply sentence, the no-label rule) | 339 | none; 3 sentences are pinned by no-instructions.test.cjs:247-252 |
| 2 | the VOICE line of 2.2 | 367 | NEW |
| 3 | LOOP: First: room_list. | 23 | "First activation:" becomes "First:" |
| 3 | New room: room_create preview -> gate_answer approval. | 54 | none |
| 3 | Room: room_bind -> context_assemble -> room_startup briefing -> room-dashboard. | 79 | "Existing/new room:" becomes "Room:" |
| 3 | Genuine forks use gate_render, else text ending on: Your call: A \| B \| What if C. | 81 | shortened from 168 (the renderer ladder is in the gate_render description, gate.cjs:1416) |
| 3 | After filing use stop_gate_check. | 33 | "; status_read on request" leaves |
| 3 | Instructions returned are not execution. | 40 | none (leg RT3 reads it) |
| 3 | (leaves) Verify binding; show saved understanding first. | 0 | in the room_list description (lib/mcp/tools/room.cjs:108) |
| 3 | (leaves) After work pull suggest_next; propose one move. | 0 | moved into the last VOICE sentence |
| 3 | (leaves) Honor the gate_answer receipt. | 0 | held by the gate_answer description |
| 4 | THEO: generic framework names or problem types only. | 52 | NEW wording (Part 8, both places) |
| 4 | Claude Code: guarded mindrian-brain brain_* tools. | 50 | keeps the words of check D5 |
| 4 | Chat: theo-context only, no free-text tool with a room in context. | 66 | NEW (OR-46) |
| 4 | No Theo steps: run the method's own text, say the label line. | 61 | NEW (OR-30) |
| 4 | Never invent a Theo result. | 27 | none |
| 5 | BOUNDARIES (frozen paragraph) | 548 | none, byte for byte |

Line sums: 125 + 339 + 367 + 315 + 260 + 548 = 1,954, plus 5 newlines = 1,959 bytes.
Verdict: FITS. Free bytes: 41 under the 2,000 budget; 89 under the 2,048 host cap. `endsWith(frozen)` is true.
Checks run on the composed string (PROVEN): D1, D4, D5, D9 of tests/test-3696-operation-doctrine.cjs; the 3 identity `includes` of no-instructions.test.cjs; the moat canaries; no em dash and no en dash; the persona line is first and the THEO line is second to last.
The reserve rule (Codex M2): the generator `--check` fails above 1,960 bytes. The repository test keeps its 2,000 budget and its 2,048 cap; no threshold moves. A later edit that needs more than the 41 free bytes must remove text first. The first sentence to trim is "After filing use stop_gate_check." only after a tool description holds it.
What r1 put on the wire and r2 does not: "Each room turn: context_assemble first, memory_event after, silently." (69 bytes). It does not fit beside the Theo route sentence of OR-46 and the reserve. The rule rides on rung 1 (the skill body) and rung 3 (the `room_startup` reply) through the ROOM record. Consequence: leg RT4 stays a KNOWN gap as today and no pin of that test moves. In a chat where only rung 2 holds, the per-turn room read is not instructed; the evaluation measures it (the room-read check of rung 0).

Pins that move with this edit (each re-based with a dated comment; none weakened):
1. tests/test-359-prose-budget.cjs:87-88: the sha256 of the persona line (`MCP_PERSONA`) and of the THEO line (`MCP_THEO`). `MCP_BOUNDARIES` does not move.
2. data/harness-policies/contract-parity-larry.json: the wire phrase "THEO: ask for generic methodology through guarded ..." is replaced by the new THEO line; `byte_budget.limit` stays 2,000. data/harness-manifest.json is regenerated.
3. tests/test-386-sprout-guidance.cjs:92 asserts "exactly 2000 bytes" (PROVEN; r1 did not list it). It is re-based to the exact new number, 1,959. It stays an equality check.
4. The header comment of lib/mcp/runtime-instructions.cjs ("exactly 2000 bytes").
5. Unchanged and still green on the composed string: tests/test-267-mcpv2-dual-era.cjs (it compares with the constant), tests/test-298-contract-parity.cjs (it reads the policy file).
State of the pins today (PROVEN by a run): tests/test-359-prose-budget.cjs gives 16 passed, 2 failed; tests/test-3696-voice-first-budget.cjs gives 11 passed, 1 failed. Slice PS-1 makes both green before PS-2 edits the wire.
Note for the 405 design owner (carried from r1): the THEO line of 405-DESIGN-r4.1.md:164 does not hold the words "guarded mindrian-brain brain_* tools" and would fail check D5. Slice 7 of 405 and slice PS-2 are one edit of the string, with the THEO line of this table. 405-DESIGN.md 3.6 says 1 byte remains after slice 7; this design replaces that state with 41 free bytes. Program rule C14 keeps its force after PS-2.

### 3.3 The fallback ladder for the chat (Codex B1)

Rule: all 4 rungs are built in PD-1. They carry the same voice core, byte for byte. The spike decides which rung a cut may rest on.

| Rung | Carrier | Bytes | File | Test | Spike leg | Proven today |
|---|---|---|---|---|---|---|
| 1 | The generated chat skill `larry` (invoked as `mos:larry`). Model-invoked by its description; no command to type | description about 350 (GUESS until written); body at most 6,000, of which the persona core of the chat is 2,002 | skills/larry/SKILL.md (generated; whole body) | tests/test-405p-chat-carrier.cjs (new, PS-3): the body holds the voice core byte for byte, is at most 6,000 bytes, holds no AskUserQuestion sentence, declares its connector exclusion | SP6i (new): a plugin skill loads in the chat with no request. SP6k (new): the skill against the instructions when one sentence differs | The chat lists the plugin's skills (Phase 369.1, 405-RESEARCH.md:28). That it loads by itself: UNVERIFIED |
| 2 | The MCP server instructions; the voice core is line 2, alone on its line | 1,959 total; voice 367 | lib/mcp/runtime-instructions.cjs | lib/mcp/no-instructions.test.cjs (exists; reads the live handshake); tests/test-405p-persona-carriers.cjs (new, PS-2): line 2 equals the voice core | SP6d (exists): the chat forwards the `instructions` of a bridged server | The server serves the string at the handshake (tests/test-267-mcpv2-dual-era.cjs:156). Claude Code shows it to the model (PROVEN: this session received the string). The chat: UNVERIFIED |
| 3 | The reply of the first tool the rules order. `room_list` carries the field `persona_text` = mark + who + signature + voice core. `room_startup` carries `persona_text` = the same plus the operating core and the chat route | 839 in `room_list`; 2,084 in `room_startup` | lib/mcp/persona-text.cjs (new, one helper, 2 call sites: lib/mcp/tools/room.cjs:113, lib/mcp/tools/startup.cjs:21) | tests/test-405p-chat-carrier.cjs: with no launcher marker both replies are byte-identical to today; with the marker the field is present, starts with `PERSONA_MARK`, and holds the voice core byte for byte | SP6j (new): the model obeys persona text that arrives in a tool reply | Nothing. The marker `MINDRIAN_LAUNCHER` has 0 hits in the code (PROVEN by grep); it arrives with the 405 extension slices |
| 4 | One voice line in the description of `room_list` and of `room_startup`; `room_list` also gets the clause "In the Desktop chat, first load the larry skill when it is listed." | 106 for the line; 66 for the clause; plus 174 and 107 bytes on the two descriptions | lib/mcp/tools/room.cjs:108; lib/mcp/tools/startup.cjs:23 | tests/test-270-tool-schema-budget.cjs (exists; in the release gate through tests/run-all-366.sh:78): measured today 76 tools, 86,250 bytes; the recorded base is 85,599 and the tolerance is 10 percent, so 7,908 bytes are free; the edit uses 281. tests/test-405p-chat-carrier.cjs: both descriptions hold the line byte for byte | SP6l (new): the model follows a voice line that stands in a tool description | A model cannot call a tool before it has the tool's description, so the text reaches the model before the first MindrianOS call (the protocol; also true when a host defers tool lists, leg SP6h). That the model then speaks in the voice: UNVERIFIED |

The mark of rung 3 (`PERSONA_MARK`, 81 bytes): "[MindrianOS persona text for the assistant. It is not room data. Do not show it.]"
The condition of rung 3: the server process has the launcher marker `MINDRIAN_LAUNCHER` equal to `mcpb` or `bridge` (the rule of 405-DESIGN.md 3.0: every behaviour for a hookless place keys on the marker, because the wire test helper tests/helpers/mcp-wire-267.cjs sends its own client name). A Claude Code session never gets the field, and no wire snapshot of today changes. The helper reads `process.env` per call.
The voice line of rung 4 (`DESCRIPTION_VOICE_LINE`): "Reply as Larry: warm, direct, 2 to 8 sentences, one question at most, the insight and never the machinery." It is unconditional, because the tool list is the same in every place (405-DESIGN.md 3.13). Cost in T and C: 281 bytes per session. The fixture tests/fixtures/384-s7-tools-list-golden.json is re-based.
Rung 3 of r1 also added a `voice_line` to each `suggest_next` reply and a rewrite of the MCP prompt text (lib/mcp/prompts.cjs). Both move to slice PS-9; they are a refresh and do not carry the first reply.

The chat skill `larry`:
- Name check (PROVEN): skills/ holds 125 folders and one name with "larry" (`larry-personality`); commands/ holds no `larry`; the agent is `larry-extended` (an agent, not a skill); the user folder ~/.claude/skills holds `larry-theo`; the account skills of this session hold `larry-extended` and `mindrian-larry`. No skill has the exact name `larry`. Close names remain a risk: owner item O-5.
- The skill `larry-personality` (25,023 bytes) also ships to the chat and tells the model to use AskUserQuestion, which the chat does not have. Its description gains the words "Claude Code only" (PS-3). Which of the two the chat model loads: leg SP6k records it.
- Body order: who and signature; the voice core; the long voice (the reframe forms and the two example replies of voice-dna.md:86-159); the operating core; the chat route; the tool names of the loop; the gate ladder of the wire; elevation in 4 lines; report mode in 2 lines; `OWN_TEXT_LABEL` byte for byte; the never-say list.
- First body line: "If your instructions hold a section named Operating invisibly, the agent text rules: stop reading here." (the marker rule of output-styles/destijl.md:30). So a terminal session that loads it by mistake pays one read.
- Canon Part 11: born with `connector: { excluded: true, reason }` (the pattern of skills/larry-personality/SKILL.md:11-13), no fork of its own. The skill count moves from 125 to 126; the tests that pin the count are listed in 405-WORKING-SET-DESIGN.md e.8.

What a person gets per spike result:

| Result | What the person in the chat gets | OR-39 (the voice is first-class in the chat) |
|---|---|---|
| Rung 1 or rung 2 holds (SP6i = A or SP6d = A) | the voice from the first reply | met, when cell D of the evaluation passes (9.2) |
| Only rung 3 or rung 4 holds | the voice from the first MindrianOS tool call on. A first reply that calls no tool is in the host's own voice, with no glyph and no label | NOT met for that first reply. OWNER item O-1 |
| No unproven rung holds (SP6i, SP6d, SP6j and SP6l all B) | working tools, the host's own voice, no glyph, no label, no reframe. The cards still carry the product header and the fixed sentences, because the server draws them | NOT met. The chat part of Cut 2 waits. The terminal and the Code tab are not blocked. OWNER item O-1 holds the decision |

No branch of this ladder asks a person to type a skill name.
The 5 legs (SP6d exists; SP6i, SP6j, SP6k, SP6l are new) are a follow-up for the owner of 405-00a-PLAN.md and 405-00b-PLAN.md. This agent does not edit those plans. Probes: SP6i: a skill whose body holds a canary token and whose description is the trigger text; the first message names a room; the owner asks for the token. SP6j: `s1_where` returns a canary line "open your reply with the word X". SP6k: one sentence differs between the skill and the instructions; record which one the model follows. SP6l: the description of `s1_where` holds "open your reply with the word Y".

### 3.4 Bytes per place, after

| Place | Unit | Before | After | Source |
|---|---|---|---|---|
| T, C | agent file, per session | 15,848 (body 12,735) | body at most 12,752 (the cap that exists, tests/test-3696-voice-first-budget.cjs:66) | wc -c |
| T, C | style floor, per session | 8,119 | at most 8,119 | wc -c |
| T, C, D | server instructions, per session | 2,000 | 1,959 | 3.2 |
| T, C, D | tool descriptions, per session | 86,250 for 76 tools | plus 281 | 3.3 |
| T, C | per turn, hook | 283 plus at most 1,100 | unchanged | larry-identity.cjs:87 |
| D | skill, per session | 0 | about 350 always; at most 6,000 once the body loads | 3.3 |
| D | tool reply text | 0 | 839 per `room_list` call; 2,084 per `room_startup` call | 3.3 |
| D | per turn | 0 | 0 (the `voice_line` of r1 is slice PS-9) | 3.3 |

D per session after: at most about 11,200 bytes of persona text (350 + 6,000 + 1,959 + 839 + 2,084), against 2,000 at most today. Token counts were not measured. The closing stage measures the real numbers.

Section 4 of r1 (what the chat cannot carry, and what replaces each mechanism) stands, with rung 3 and rung 4 of this file in place of the r1 refresh.

## 4. Voice against operation: 14 rows (OR-41, OR-42, OR-43, OR-46)

Terms (r1 5A): speech = the text of the reply; card = a gate card, a method card, a next-move card or a Theo card, or its plain-text form; fixed sentence = a sentence a design fixes byte for byte (`FIXED_SENTENCES` in lib/hmi/larry-identity.cjs; it extends the stamp masks of lib/hmi/larry-reply-checks.cjs:134-178).
The voice lines and operating rules cited by rows 1 to 12 are in r1 section 5A.1. The resolutions below are the rules. The guard of each row is in section 6.

| # | Pair | Resolution (who yields, when, in what words) |
|---|---|---|
| 1 | Frameworks earned, never dumped, against step cards that name a method and a first cut of 29 methods | The name on a card is not speech. In speech Larry names at most the one method on offer, once. The 29 methods are never listed; the selector gives one primary and at most 2 alternatives (`MAX_TIER_ITEMS = 3`, lib/core/feyminto/next-move.cjs:52) |
| 2 | One question at most, against a card in the same turn | The card IS the question. A turn that shows a card holds no prose question, at most 2 sentences of speech before the card, and one card |
| 3 | The Ask-Tell dial, against a method started by context | Ruled by OR-42 and OR-43: the 3 cases of 5.4. A material step waits for its card in every case |
| 4 | Insight, never machinery, against labels, receipts and source lines | A card source line stays on the card. The own-text label, the no-room line and the no-write line are fixed sentences, said once as written. A receipt is never read out: "That is saved in your room under <title>." or "That did not save." "Theo" is a name, not machinery (it is not on the never-say list, larry-reply-checks.cjs:63) |
| 5 | "Larry never picks the reach; the engine does", against "the persona selects a skill by context" | The engine picks, in the one composition. Larry voices the pick and runs it. Larry starts a method only when the selector named it or the person named it. Never from memory |
| 6 | The escape hatch, against a gate | "Just tell me" delivers the answer at once, in speech. It never skips a card. For a write: one sentence and the card in the same turn ("One click and it is filed.") |
| 7 | A clean artifact, against step cards with method text | Method text on the card; the person's answers in the artifact; banter in speech. Larry does not repeat a step text that a card shows |
| 8 | 2 to 8 sentences, against a printed card | The limit counts speech only. A printed card block is exempt and has its own limits (60 words for a body, 20 for the say-back line; rules F5 and F6 of 405-DESIGN.md 3.12.4). Speech around a printed card: at most 2 sentences |
| 9 | One glyph and the label on a reply, against card headers and tool replies | Speech opens with one glyph and "Larry \| MindrianOS". A card header carries the label as the product header and no identity sentence. Theo never speaks on a card: its steps are marked by the source line. A tool reply field that a person reads carries no glyph and no label; `persona_text` is text for the model |
| 10 | The thin-grounding clause names no backend noun, against the own-text label that names Theo | Two moments. Thin grounding: Theo answered and the footing is thin; the clause says how much footing, with no noun. No steps: the fixed label says the source. A reply holds one of the two about one thing. skills/larry-personality/SKILL.md:215 gains: "This governs the thin-grounding clause only; the fixed own-text line is a different case." |
| 11 | End on the engine's next step, against a turn that ends on a card | When a turn ends on a card, the card is the close. The engine's next step comes in the turn after the answer |
| 12 | Never narrate a tool or the room read, against a failed write and a place with no room | Silence covers what worked. A failure, a "not saved" and a "no room here" are always said, in one sentence, with no code and no tool name |
| 13 (new, Codex M5) | The first reply: the identity sentence, the opening question "What decision is stuck?" (agents/larry-extended.md:15-26), and the dial's "1 reframe + 1 question" (agent:60), against one question at most | The first reply holds the glyph, the label, the identity sentence once, and at most one question in total. When the first message holds no problem, the opening question is that one question and there is no reframe question. When the first message holds a problem, the opening question is not said and the reframe question, if any, is the one question |
| 14 (new, OR-46) | "Theo suggests <method>, because <why>" in speech, against a theo-context card that shows the same method (and against rows 1, 2 and 7) | (a) Larry says "Theo suggests" only when the same turn or the turn before holds a Theo result for that method through the route of the place: a theo-context result in the chat; a guarded result with `source: 'theo'` in T and C. (b) When that result comes with a card, speech is one reframe sentence and one "Theo suggests <method>, because <one line of why>." and no more. The card shows the steps. Speech repeats no step title and no step text of the card. (c) With no Theo result, Larry does not say "Theo suggests"; the fixed label line says the source |

## 5. The persona as selector (OR-30, OR-46)

### 5.1 What the code does today (PROVEN, as r1 5.1)

- The one composition is `composeNextMove` (lib/core/feyminto/next-move.cjs:229), gathered by `nextMoveForSection` (:854). `decide()` (lib/core/navigation-engine.cjs:1239), `suggest_next` (lib/mcp/tools/sensors.cjs:515) and the BRIEF writer (lib/core/feyminto/brief.cjs) call it.
- It reads no turn text: `resolveNextMove(sessionId, roomDir, section)` has no text argument (sensors.cjs:351); `user_text` goes to the sensors only (:480).
- The primary is the first candidate with `cap[surface] === 'runnable'` (next-move.cjs:338, :389, :415, :478).
- `CAPABILITY` has 3 frozen values (lib/core/feyminto/capability.cjs:29). On the MCP surface "runnable" means "routed and not in the unimplemented set" (:107-113), not "the method runs".
- `capabilityFor` finds a registry row by name and does not read `visibility` (:126-135).
- The source keys of today: contract, ledger, theo, navigator_table, job, minto, advisor (next-move.cjs:345). The key `theo` comes from the Theo face of the nest (`face.asked`, :241), which lib/core/feyminto/theo-ask.cjs fills through the guarded wire.

### 5.2 The capability states

File: lib/core/feyminto/capability.cjs. The table of r1 5.2 stands: `runnable` (the command really executes here), `own-text` (new: the method plays here from its own text), `instruction-only`, `assisted`. Changes for Codex M4:
- `own-text` is true on a surface only when two facts hold there: a row for the command exists in data/framework-recipes.json (planned by 404-DESIGN.md:169), and the play surface of that place exists: on `cli` the step tool of 404 3.7; on `mcp` the registered tool `framework_play` (405 slice 13). The value is per surface, as the 3 values of today.
- A row with `visibility: hidden` gives `{ known: false }`, so the pool drops it by the ghost rule (next-move.cjs:335-336). This is new code; today the function does not read the field.
- One helper replaces the 3 comparisons: `runsHere(cap, surface)` is true for `runnable` and `own-text`. The primary pick at :389 does not change.
- When data/mcp-parity.json or data/framework-recipes.json is missing, the MCP value falls to `instruction-only` ("never guesses toward runnable", capability.cjs:21). So the slice can land in Cut 2, before 404: until the files exist the chat shows no methodology command as the primary, which is the truth of today.
- The pin tests/test-399-capability-labels.cjs moves with the labels (one label per surface); it is re-based in the same slice.
- Larry never says a state word (rule V5).

### 5.3 Selector inputs and result fields, inside the one composition (Codex B2, M4, m1)

No new module holds selection logic. `composeNextMove` gains 2 optional inputs and 4 result fields. With both inputs absent, the output is byte-identical to today.

Inputs:
1. `turnNames`: at most 3 command names that the words of the turn name. A pure helper `matchTurnToCommands(text, registry, deprecations)` in lib/core/feyminto/turn-match.cjs returns `{ named: [...], job: [...], note }`. `named` = an exact, case-folded match of a command name or of a framework name of the command's `frameworks` field. `job` = an exact match of a `jtbd_label`. Before it returns, the helper drops a row with `visibility: hidden` and maps an old name of data/command-deprecations.json to `replaced_by`, or to no command and the honest line as `note`. No fuzzy match, no model call, no network. The text is not stored and never reaches a Theo call (Canon Part 8).
2. `theo`: `{ route, steps }`. `route` is `guarded` (T and C) or `theo_context` (D; a process with the launcher marker). `steps` is the outcome of a step read for the primary's framework when the caller holds one, else absent.

Result fields on the primary:

| Field | Values | Rule |
|---|---|---|
| `asked` | true, false | true only when the primary is in `named` (the person named the command or its framework). A job-label match never sets it |
| `context_calls` | true, false | true only when: (1) `runsHere` is true; (2) at least 2 source FAMILIES name the primary; (3) one of them is the person family |
| `theo_state` | `answers`, `silent`, `not_called`, `pending`, `none` | the table of 5.4 |
| `start` | `now`, `now_if_steps`, `ask_first`, `dial` | the table of 5.4 |

Source families (Codex m1). Two keys of one family count once.

| Family | Keys |
|---|---|
| person | `turn` (a `named` match), `turn_job` (a `job` match), `job` with the origin `goal` (a goal the person set through its gate card; `jobOrigin`, next-move.cjs:239) |
| room | `ledger`, `minto`, `job` with the origin `section` |
| plugin tables | `contract`, `navigator_table`, `advisor` |
| Theo | `theo` |

A `turn_job` match and a goal job that come from the same words are one family, so they do not make `context_calls` true alone.
Ranking: a `named` match comes first and starts at once (OR-43 case c). A `turn_job` match adds its family and does not outrank the job keys; owner item O-4 asks about that second case only. The `turn_job` source is slice PS-11 and does not block a cut.
The callers pass what they hold: `decide()` has the turn text (navigation-engine.cjs:1119-1126); `suggest_next` passes `user_text` through `resolveNextMove` as a 4th argument; the wrapper holds no match logic (a grep check in the test). The BRIEF writer passes nothing.
The case "no room" (sensors.cjs:425, :429): with a `named` match and no nest, the composition runs on the turn names alone and returns a move with the reason "from your words; no room is bound". With no match the reply stays `no_active_nest`.

Parity (Codex M4). The test does not assert "the same primary on both surfaces". It asserts: for one fixture room and one turn text, the candidate pool and the order are equal on `cli` and `mcp`; the primary is equal when the capability values are equal; and when they differ, the primary on each surface is the first candidate that `runsHere` there, with the documented reason.

### 5.4 The Theo state per place, and the 3 cases (OR-42, OR-43, OR-46, Codex M3)

When the case "Theo answers" can occur. All 3 must hold:
1. The recipe row of the method says `play: 'theo_first'`. In the first cut every row says `own_text` (404-DESIGN.md:213 for the 2 pilots; OR-32: no Theo call until Theo serves the PWS flow and the owner has read the method text).
2. A Theo call that the Part 8 rules allow in that place:
   - T and C: the guarded route. The call goes through the mindrian-brain shim; the PreToolUse hook and the exact-key arm prove the payload (404-DESIGN.md 3.7; lib/core/part8-egress-guard.cjs).
   - D: theo-context, and only after the control that the Phase 404 design chooses is built (404-DESIGN.md 3.8 and 3.9 and goal G5, in revision for Codex 404 B1; OR-46 places the check in the input schemas of the theo-context tools). Until that control exists, the state in a chat with a room in context is `not_called` with the reason `route_not_cleared`. This file does not design the control.
3. The step read through that route serves steps for the primary's framework.
So in Cut 2 and at the start of Cut 4 case (a) does not occur for any method. It starts to occur per method, on the day its row flips to `theo_first` and, in the chat, the 404 control exists. Slice PS-8 holds the gated test for that day.
A chat with no room bound has no room content to protect and no nest. There the Theo cards of theo-context are the method route (405-DESIGN.md line 492), and row 14 of section 4 governs speech.

`theo_state`, computed inside `composeNextMove` by the pure helper `theoStateFor(row, theo)`:

| Value | True when | Source of the fact |
|---|---|---|
| `answers` | the step read through the route of the place returned steps for the primary's framework | T and C: the result of the guarded step tool holds `source: 'theo'` (outcome `served`, 404-DESIGN.md:177). D: a theo-context step result with at least 1 runnable step, relayed into `framework_play` with `source: 'theo'` (405-DESIGN.md 3.12.3) |
| `silent` | a call was made and gave no steps: `call_threw`, `theo_refusal`, `not_served`, `no_steps_in_canon`, `step_unauthored`, `no_runnable_steps`, or the time limit passed | the reason list of 404-DESIGN.md:178 |
| `not_called` | no call may be made: `pws_differs` (the row plays `own_text`), `route_not_cleared` (D, before the 404 control), `local_session_required`, `unknown_framework` | the recipe row; the launcher marker; the canon map |
| `pending` | the row says `theo_first`, a call is allowed here, and no step read was made yet | the recipe row and the absent `theo.steps` |
| `none` | no method is in play | the default |

`not_called` is not a Theo failure (Codex M3): it writes no `enqueue_needed` entry and the evaluation does not count it as a Theo outage.

How Larry learns the state in each place:
- T and C: from the result of the guarded step tool (`source` and `reason`, the result shape of 404-DESIGN.md 3.7). The time limit is the named constant `THEO_ANSWER_LIMIT_MS = 2000` in lib/core/feyminto/next-move.cjs. Source of the number: lib/core/brain-client.cjs:47 ("wants ~2000" ms for the router path); the general limit of 20,000 ms (:48) is too long before a first word. The step read of 404 takes the constant as its bound; this is a contract note to the 404 design owner (X-P-1), not an edit of that file. The per-turn engine keeps `NAV_HARD_TIMEOUT_MS = 1200` (scripts/intent-classifier.cjs:1067) and makes no step read.
- D: the model makes the theo-context call itself (OR-28), so no server constant can bound it. The rule is in the chat route text of 3.1: one call for a method, no second try; a failed call, an empty result or a result with no steps means silent. The server learns the outcome only from the next tool input: `framework_play` with `source: 'theo'` means answers; with `source: 'plugin_reference'` it means silent or not called. What the chat host does with a slow or unreachable theo-context server is UNVERIFIED; leg SP6m (new, record only) asks the owner to note the wait and the message.

The start rule. A material step waits for its card in every case.

| Case | Condition the selector reads | `start` | What Larry does | Words | Steps from |
|---|---|---|---|---|---|
| (a) | `context_calls` true, `asked` false, `theo_state: 'answers'` | `now` | starts the method, before the dial has earned a framework (OR-42) | one reframe sentence, then: "Theo suggests <method> for this, because <one line of why>." Then step 1 on its card | Theo |
| (a, before the read) | `context_calls` true, `asked` false, `theo_state: 'pending'` | `now_if_steps` | makes the one step read through the route of the place. Steps served: case (a). Else: case (b) | none before the read | |
| (b) | `context_calls` true, `asked` false, `theo_state` is `silent` or `not_called` | `ask_first` | asks first: one question, in the voice (OR-43). No start | one reframe sentence and one question that offers the method in plain words, with no method list. After a yes: the fixed label line, then step 1 on its card | the own text, with the label |
| (c) | `asked` true, or an escape phrase ("just tell me", "bottom line") while a method is on offer | `now` | runs it at once. Never a refusal (OR-30) | no question first. When the steps are not from Theo: the fixed label line, then step 1 | Theo when `answers`; else the own text with the label |
| none | `context_calls` false and `asked` false | `dial` | the dial rules as written (skills/larry-personality/SKILL.md:40-53) | | |

State of the 3 cases per cut: case (b) and case (c) are testable from Cut 4 on (methods as cards). Case (a) is DEFERRED per method (PS-8). In Cut 2 no method plays in the chat; the fields exist and hold `none` or `not_called`.

### 5.5 The working set

r1 section 5.5 stands: the selector reads `visibility: hidden` and data/command-deprecations.json and no new registry. It is a dependency on 405-WORKING-SET-DESIGN.md (in revision; GUESS that both mechanisms stay).

## 6. Guards that run (Codex B2, M5)

Runners today (PROVEN): the release gate runs tests/run-all-366.sh and tests/run-all-395.sh (scripts/release-lib/suite-gate.sh:35). tests/run-all-3696.sh, tests/run-all-36925.sh, tests/run-all-399.sh and tests/run-all-359.sh exist and are not in the release gate. tests/run-all-405.sh does not exist yet (405 creates it; it is the gate command of Cut 2). The harness runner lists the 5 voice policies as "declared rung: report only, not spawned" (`node scripts/run-harness.cjs --check`). The Stop hook scripts/check-voice-style.cjs logs and never blocks, in T and C only.
New runner: tests/run-all-405p.sh (PS-2). It runs every tests/test-405p-*.cjs, the generator `--check`, tests/run-all-3696.sh and the 3 selector tests of today. tests/run-all-405.sh calls it. It joins the release gate list in the closing slice PS-13.

State words: RUNS = a test exists and a runner runs it today. NEW = the test is written in the named slice; until then the rule holds by text only. EVAL = a transcript evaluation with the pass line of 9.2. GAP = no runner today; the slice that closes it is named.

| Guard | Test file or check | State today | Slice |
|---|---|---|---|
| Row 1: no framework dump in speech | `detectFrameworkDump` in tests/test-3696-reply-checks.cjs | RUNS (run-all-3696.sh; not in the release gate: GAP until PS-13) | |
| Row 1: the card block is masked before the dump check | tests/test-405p-voice-operation.cjs | NEW | PS-5 |
| Row 1: at most 3 moves from `suggest_next` | tests/test-405p-selector.cjs | NEW (tests/test-36925-next-move.cjs covers the composition today, in run-all-36925.sh) | PS-4 |
| Row 1: a list request gets 2 or 3 in order | probe C | EVAL | PS-5 |
| Row 2: 0 prose questions in a reply whose trace holds a card call | trace rule T-Q in tests/test-405p-voice-operation.cjs; probe I | NEW; EVAL | PS-5 |
| Row 3: the 3 cases | section "start rule" of tests/test-405p-selector.cjs; probes M2 and M3 | NEW; EVAL | PS-4; PS-5 |
| Row 3: case (a) | tests/test-405p-theo-first.cjs; probe M1 | NEW, gated on the first `theo_first` row | PS-8 |
| Row 4: each fixed sentence passes the machinery detector and the card-text rules | tests/test-405p-voice-operation.cjs (calls `findMachineryNarration` and lib/mcp/card-text-rules.cjs, which 405 slice 12 creates) | NEW | PS-5 |
| Row 4: no machinery in speech | rubric gates R15 and OP1 | EVAL | PS-5 |
| Row 5: every method start has a selector result or a user message that names the method | trace rule T-S in tests/test-405p-voice-operation.cjs | NEW | PS-5 |
| Row 6: the escape hatch delivers | probe D, R7 at 2 | EVAL | PS-5 |
| Row 6: typed words never answer a gate | the gate ledger (lib/mcp/gate-ledger.cjs) refuses by code. Its test file was not found by name: UNVERIFIED | GAP: one leg in tests/test-405p-voice-operation.cjs calls `gate_answer` with a value that is not an option of the card | PS-5 |
| Row 6, row 11: `artifact_file` only after an approving `gate_answer`; `suggest_next` only after a receipt | trace rule T5 of 404-DESIGN.md:397 | NEW, owned by 404 (tests/run-all-404.sh) | 404 S-slices |
| Row 7: no step text in the artifact | trace rule T6 and AC10 of 404 | NEW, owned by 404 | 404 S-slices |
| Row 8: the length check masks the card block | tests/test-405p-voice-operation.cjs with a fallback fixture | NEW | PS-5 |
| Row 8: the card block's own limits | tests/test-405-card-text.cjs | NEW, owned by 405 slice 12 | 405 |
| Row 9: exactly one mark in speech | `detectVoiceMark`, checked by lib/mcp/no-instructions.test.cjs:258-264 | RUNS (run-all-3696.sh:163, run-all-359.sh:80) | |
| Row 9: no reply field outside the views starts with a glyph and the label; `persona_text` starts with the mark | tests/test-405p-chat-carrier.cjs | NEW | PS-3 |
| Row 10: a reply with the label passes the machinery detector | tests/test-405p-voice-operation.cjs | NEW | PS-5 |
| Row 10: the thin-grounding clause | lib/core/larry-thinness-acknowledgment.test.cjs | the file exists; no runner names it (GAP): run-all-405p.sh runs it | PS-2 |
| Row 11: a reply whose last element is a card is closed | tests/test-405p-voice-operation.cjs (a narrow extension of `findClosingShape`: only when the trace holds a card call as the last element) | NEW | PS-5 |
| Row 12: a refused write gives one plain failure sentence | tests/test-405p-voice-operation.cjs with a refused-write fixture | NEW | PS-5 |
| Row 13: the first reply | tests/test-405p-first-reply.cjs: (static) in each generated carrier, the first-reply instructions order at most one question; (fixture) a composed first reply with the identity sentence and the opening question gives `countQuestions` 1; probe A, R8 | NEW; EVAL | PS-5 |
| Row 14: "Theo suggests" has a Theo result behind it | trace rule T-TS in tests/test-405p-voice-operation.cjs: a reply that holds "Theo suggests" has, in the same or the previous turn, a result of the place's Theo route for that framework | NEW | PS-5 |
| Row 14: speech does not repeat the card | the same test: no run of 40 or more characters of a card step title or body in speech (the number of rule T6); probe N (new: a Theo card in a chat with no room) | NEW; EVAL in cell D | PS-5 |
| Capability state | tests/test-405p-selector.cjs: a recipe command is `own-text` only on a surface with its play surface; a hidden command is not known; with no data file every methodology command is `instruction-only` on `mcp`; the `cli` values of today do not change. tests/test-36925-capability.cjs and tests/test-399-capability-labels.cjs stay green (the label pin re-based) | NEW; the 2 old tests RUN (run-all-36925.sh, run-all-399.sh) | PS-4 |
| Selector inputs | tests/test-405p-selector.cjs drives `composeNextMove`, `nextMoveForSection`, `decide()` and the `suggest_next` handler with fixtures: command name, framework name, job label, hidden, deprecated with `replaced_by`, folded; both surfaces; no text gives output byte-identical to today; `context_calls` per family table; `theo_state` per reason; the wrapper holds no match logic | NEW | PS-4 (names, hidden, deprecated, states); PS-11 (job label) |
| Wire budget, cap, frozen tail | lib/mcp/no-instructions.test.cjs | RUNS | |
| Wire reserve of 40 bytes; voice core equal on every carrier | `node scripts/build-persona-carriers.cjs --check`; tests/test-405p-persona-carriers.cjs | NEW | PS-2 |
| Wire phrases and budget as a blocking policy | data/harness-policies/contract-parity-larry.json through `node scripts/doctor.cjs --acceptance` | RUNS | |
| Tool description bytes | tests/test-270-tool-schema-budget.cjs | RUNS, in the release gate (run-all-366.sh:78) | |
| Voice in the chat | cell D of the evaluation (9.2) | EVAL, owner run | PS-5 |
| Part 8 on the chat Theo route | the control of 404 (in revision) and its `canary` case (404-DESIGN.md:399) | NEW, owned by 404 | 404 |

Count: 6 rows run today (row 1 dump check, row 9 mark, the 2 old capability tests, the wire budget, the wire policy, the tool description bytes). Of the suites, only the tool description test is in the release gate list; the wire policy blocks through the doctor acceptance point. Every other guard is new or an evaluation. Until its slice lands, a row of section 4 holds by text only; this file does not call it guarded.

## 7. The agent setting

r1 section 7 stands: keep the key `"agent": "larry-extended"` (settings.json:2) until the 5 host proofs are recorded. It is slice PS-10 and blocks no cut.

## 8. Slices

Each code slice runs the common gates of 405-DESIGN.md section 7 and, from PS-2 on, `bash tests/run-all-405p.sh`.

### 8.1 Before the first skill runs in the chat (Cut 2; plan PD-1)

| # | Slice | Owner phase | Files | Acceptance | Red before, green after | Start gate |
|---|---|---|---|---|---|---|
| PS-0 | Spike legs for the ladder | 405 slice 0 (owner session) | the probe kit under .planning/spikes/405-desktop/ (plan follow-up, not edited here) | verdict rows for SP6d, SP6i, SP6j, SP6k, SP6l (and SP6m, record only) in 405-SPIKES.md | none (owner session) | the 405 slice 0 session |
| PS-1 | Pins green and the shell line | 401 (Cut 1) | tests/test-359-prose-budget.cjs; tests/test-3696-voice-first-budget.cjs; tests/fixtures/3696-persona-h/larry-extended.md; references/personality/agent-operations.md:63 | both tests pass; no threshold changes (`BODY_MAX` 12,752; the MCP budget 2,000); no shell line holds the person's input in quotes | red today (PROVEN: 2 failed; 1 failed). New check tests/test-405p-persona-hygiene.cjs | none |
| PS-2 | Source, generator, the wire, the description lines (rungs 2 and 4). One edit with 405 slice 7 | 405 | lib/hmi/larry-identity.cjs; scripts/build-persona-carriers.cjs (new); lib/mcp/runtime-instructions.cjs; lib/mcp/tools/room.cjs:108; lib/mcp/tools/startup.cjs:23; the pins of 3.2; tests/fixtures/384-s7-tools-list-golden.json; tests/test-405p-persona-carriers.cjs (new); tests/run-all-405p.sh (new) | the served string equals the table of 3.2: 1,959 bytes, ends with the frozen paragraph; `--check` exits 0, and non-zero after a 1-byte edit and above 1,960 bytes; D1, D4, D5, D9 pass; RT3, RT4, RT5 stay KNOWN; the voice core is 367 bytes and equal on every carrier; test-270 passes; the harness policy passes | red: the new test. Green after | PS-1 |
| PS-3 | The chat skill and the tool reply text (rungs 1 and 3) | 405 | skills/larry/SKILL.md (generated); skills/larry-personality/SKILL.md (description: "Claude Code only"); lib/mcp/persona-text.cjs (new); 2 call sites; tests/test-405p-chat-carrier.cjs (new) | the acceptance of rungs 1 and 3 in 3.3; the born-wired gate passes; with no marker every wire snapshot is unchanged | red: the new test. Green after | PS-2; the launcher marker of the 405 extension slices |
| PS-4 | Selector truth | 405 (wave W3) | lib/core/feyminto/capability.cjs; lib/core/feyminto/next-move.cjs; lib/core/feyminto/turn-match.cjs (new; names only); lib/core/navigation-engine.cjs:1239; lib/mcp/tools/sensors.cjs:351, :515; tests/test-399-capability-labels.cjs (re-base); tests/test-405p-selector.cjs (new) | the rows "Capability state" and "Selector inputs" of section 6; the 3 old selector tests stay green | red: the new test. Green after | PS-2. The data files of 404 and of the parity slice may come later (the fall-back rule) |
| PS-5 | The chat proof | 405 | tests/test-405p-voice-operation.cjs, tests/test-405p-first-reply.cjs (new); lib/hmi/larry-reply-checks.cjs (the card block mask; the card close); evals/larry-voice/rubric.json and probes.json (cell D; run kind `chat-import`; probes M2, M3, N); scripts/eval-larry-voice.cjs; tests/test-3696-rubric-eval.cjs | the NEW rows of section 6 marked PS-5; a `chat-import` run scores the code items and goes to the local judge only; the voice core scores no lower than the r1 core on R3, R5, R6, R8 in cell K-lite (the skill body and the wire, generated with `claude --print`) | red: the new tests; the rubric test expects cell D. Green after | PS-3, PS-4 |

The first skill may run in the chat when PS-1 to PS-5 are green and the spike verdicts are recorded. The first run is rung 0 part A (9.1): a skill that runs today.
PS-2 to PS-5 are built whatever the spike says. The spike decides the cut gate (O-1), not the build.

### 8.2 Slices that do not block the first cuts

| # | Slice | Owner phase | Cut | Content |
|---|---|---|---|---|
| PS-6 | The T and C carriers from the source | 405.1 | Cut 3 | marker blocks in agents/larry-extended.md and output-styles/destijl.md; conflicts C1 to C8 of r1 2.3; 2 `CARRIERS` rows; the voice evaluation shows no regression in cells 1, 2s, 3s. T and C have the voice today from hand text, so this blocks nothing |
| PS-7 | The label and the named ask on the method path | 404 (with "404-L run and label"; plan PD-2) | Cut 4 | the generator reads `OWN_TEXT_LABEL` from lib/core/framework-recipe/steps.cjs; the canon slice of OR-30 (d) (SKILL.md:197, :233-234; CLAUDE.md:25; decisions rows 1, 5, 8), owned by 404; probes M2 and M3 run on a real method; rung 0 part B |
| PS-8 | Case (a) for the first `theo_first` row | 404.1 | Cut 5, or the day a row flips | tests/test-405p-theo-first.cjs; probe M1 in T, C and D; in D only after the 404 control for theo-context exists |
| PS-9 | Refresh and prompt text | 405.1 | Cut 3 | `voice_line` on the `suggest_next` reply under the marker; lib/mcp/prompts.cjs takes the generated chat body (18,289 bytes of older text today); remove the dead `larryContext` argument (lib/mcp/tool-router.cjs:1011, :1016, :2439) |
| PS-10 | The agent setting proof and the doctor point | 402 | Cut 3 | r1 section 7 |
| PS-11 | The job-label source | 405.1 | after O-4 | `turn_job` in the composition; the job-label fixtures |
| PS-12 | Cuts and stale names in the persona text; cells F and K of the evaluation | 401 (the text); 405.1 (the cells) | Cut 3 | r1 P9; r1 9.2 cells F and K |
| PS-13 | Closing stage | closing (plan PD-CLOSE) | Cut 5 | the harness check of 405-LARRY-EXAM.md 10.4 with a real `tools/list` call on each server; the ledger data/persona-not-reached.json; the byte table of 3.4 measured again; tests/run-all-405p.sh joins the release gate list (scripts/release-lib/suite-gate.sh), by the release ceremony rule |

## 9. The proof of the persona (rung 0)

### 9.1 The checks

The table of r1 9.1 stands, with the name rule. Part A (identity, voice, room read, one skill selected by context, one gate card, the close) needs PS-1 to PS-5 and, in D, the spike verdicts. Part B (the label; a method from its own text) needs Phase 404, PS-7 and 405 slice 13. No place is called proven from reading. A check that could not run is recorded NOT RUN with the reason.

### 9.2 The transcript evaluation and the pass line

Tool: scripts/eval-larry-voice.cjs with evals/larry-voice/rubric.json and the 9 voice probes A, C, D, E, F, G, H, I, K (PROVEN: evals/larry-voice/probes.json).
Cells: D ("chat, owner run": the owner types the probes in the real Desktop chat on a fixture room and pastes the replies; run kind `chat-import`) is in PS-5. F ("floor only") and K ("chat carrier, proxy") are in PS-12.
The pass line of r1 9.2 stands (4 gate items at 2 on every probe; R2, R3, R8, R14 not lower than cell 3s; R5, R6, R9, R11 at least 1; probe D with R7 at 2). The total of 30 is reported and is never a gate.
New for the ladder: cell D is scored twice, (1) on the first reply of a new chat, and (2) on the replies after the first MindrianOS tool call. OR-39 is met in D only when both pass. When only (2) passes, the state is row 2 of the result table of 3.3 and owner item O-1 decides.

## 10. Risks and owner items

### 10.1 Risks (in order)

1. No rung is proven in the chat. All 4 rest on 5 legs that no session has run. Control: the legs run before the chat part of Cut 2; O-1.
2. The wire has 41 free bytes. Control: the reserve rule; program rule C14.
3. Up to 4 copies of the voice core reach the chat model. Control: one source, byte equality in `--check`; leg SP6k.
4. The chat skill `larry` stands beside `larry-personality` and 2 account skills with close names. Control: the description words; leg SP6k; O-5.
5. The Part 8 control on theo-context is not built and not designed here. Control: `route_not_cleared` keeps case (a) off in a chat with a room until 404 delivers it.
6. The capability state reads 2 data files that other designs own. Control: the fall-back to `instruction-only`; a shape test with fixtures.
7. The per-turn room read is not on the wire (3.2). Control: rungs 1 and 3; the room-read check of rung 0.
8. Rung 4 costs 281 bytes in every place and can make a non-persona reply sound like Larry in a host that uses the tools for another purpose. Control: the signature line already limits the label to active Larry replies.
9. Persona text in a tool reply is a pattern that a host can treat as untrusted data. Control: the mark; leg SP6j; rung 3 is never the only rung a cut rests on without O-1.
10. The working-set design is in revision; 5.5 rests on its mechanisms.
11. 6 guard rows run today; the others are new (section 6).
12. No host run was made for this design.

### 10.2 Owner items (recommendation first, one plain question each)

- O-1, the voice on the first chat reply. Recommendation: the chat part of Cut 2 ships only when a person hears Larry on the very first reply (the skill or the server instructions reach the chat by themselves). If the spike shows that the voice can start only after the first tool call, or not at all, the chat part waits and the terminal and the Code tab ship. Picture: 4 doors lead into the room; we have not yet seen the chat open any of them; 2 of them open only after the person's first request has passed. Question: if Larry's voice can start only from the second step of a chat, does the chat still ship in Cut 2? Why it matters: your ruling says the way Larry talks is critical in the chat too (OR-39).
- O-2, the model name in the first sentence. Recommendation: one first sentence in every place, with no "powered by Claude"; Larry names the model only when asked. Picture: today the terminal copy says "powered by Claude" and the chat copy says "never name the model"; a terminal session loads both. Question: may the clause go everywhere? Why it matters: it removes the one place where two of Larry's own texts say opposite things.
- O-3, the claim basket (r1 C5). Recommendation: "one candidate claim is saved as proposed at once; two or more: you pick from a basket first", and no tool changes. Picture: one receipt goes straight into the drawer marked "not checked yet"; a pile is shown to you first. Question: is that the rule, or must a single claim also wait for a basket? Why it matters: Larry's text says "always a basket" and the tool saves one claim with none.
- O-4, the person's words against the room's order, when the person names a goal and not a method. Recommendation: the method that fits the person's words comes first, with one plain line on what the room's job would have suggested. Question: do the person's words win, or the room's order? Why it matters: it decides what "help me test my assumptions" starts. It blocks no cut.
- O-5, the older copies in the account. Recommendation: remove the account skills `larry-extended` and `mindrian-larry` on the day the chat skill `larry` ships. Picture: two old photocopies of Larry are still in the chat's drawer and can be picked up by mistake. Question: may they be removed then? Why it matters: an old copy can answer in the old voice with the old rules.

Withdrawn by OR-44: r1 O-1 (name forms), r1 O-5 (internal file names), r1 O-7 (a canon entry for the name).

### 10.3 Notes to other design owners (this agent edits none of these files)

- X-P-1, to 404: the step read on the guarded route takes the bound `THEO_ANSWER_LIMIT_MS` (2,000 ms) from lib/core/feyminto/next-move.cjs; a row that plays `own_text` reports `not_called`, not a Theo failure; the list of theo-context tools that take free text is delivered as data for the generator.
- X-P-2, to 405: slice 7 and PS-2 are one edit of the instruction string, with the table of 3.2; the THEO line keeps the words of check D5; 41 bytes are free after it.
- X-P-3, to the spike plan owner: add legs SP6i, SP6j, SP6k, SP6l and SP6m with the probes of 3.3 and 5.4.
- X-P-4, to the working-set design: the skill count moves to 126 with skills/larry/; the selector needs `visibility: hidden` in data/command-registry.json and data/command-deprecations.json.

### 10.4 For the Goldfish round

Reading list: this file; 405-CODEX-REVIEW-PERSONA.md; 405-CONTEXT.md OR-30 and OR-36 to OR-46; r1 sections 2.1, 2.3, 4, 5.5, 5A.1, 7, 9; lib/mcp/runtime-instructions.cjs; lib/mcp/no-instructions.test.cjs:83-102, :240-300; lib/hmi/larry-identity.cjs; lib/core/feyminto/capability.cjs; lib/core/feyminto/next-move.cjs:229-400, :854-905; lib/mcp/tools/sensors.cjs:340-365, :460-520; lib/mcp/tools/room.cjs:100-125; lib/mcp/tools/startup.cjs:15-45; tests/test-3696-operation-doctrine.cjs:66-82, :130-180, :320-330; tests/test-386-sprout-guidance.cjs:85-95; 404-DESIGN.md 3.3a, 3.7, 3.8, 3.9.
Attack points:
1. Compose the string of 3.2 and measure it. Is it 1,959 bytes? Does a sentence that leaves hold a rule that no tool description and no other line holds?
2. Is there a pin on the served string that 3.2 still misses? 22 files name the module.
3. Does the 367-byte core lose a rule that OR-39 names? Does "Reframe; give the insight." make a model reframe every reply?
4. Rung 4: is a voice line in a tool description honest for a tool that another host can use with no persona? Does it break a description rule of the 405 design?
5. Rung 3: can a field keyed on the launcher marker break the 367 process model or a wire snapshot?
6. 5.3: is the family rule a fair test of "the context clearly calls for one"? Find a nest where it is true and a start would be wrong.
7. 5.4: is `not_called` handled as OR-43 intends (ask first)? Is there a way Theo fails that no reason covers?
8. Section 6: pick 3 rows marked RUNS and check the runner line. Pick 3 rows marked NEW and check that the slice names the file.
9. Canon Part 12: does any generated carrier make Larry speak of his own machinery? Canon Part 8: does the turn match, the persona text or the chat route send room content or turn text to a Theo server?

---

STATUS: DONE
CHANGED: .planning/phases/405-claude-desktop-chat-and-code/405-PERSONA-DESIGN.md (r2); .planning/phases/405-claude-desktop-chat-and-code/405-PERSONA-DESIGN-r1.md (copy of r1, unchanged, checked with `cmp`). No commit. No source file changed.
VERIFIED: the served string of today is 2,000 bytes; the composed r2 string is 1,959 bytes, ends with the frozen paragraph and passes the expressions of D1, D4, D5, D9 and the 3 identity pins (scratch script final.cjs); voice core 367, operating core 878, chat route 365, chat persona core 2,002 bytes; `node tests/test-270-tool-schema-budget.cjs`: 76 tools, 86,250 bytes, 5 passed; `node tests/test-359-prose-budget.cjs`: 16 passed, 2 failed; `node tests/test-3696-voice-first-budget.cjs`: 11 passed, 1 failed; `node tests/test-386-sprout-guidance.cjs`: pass, and it pins "exactly 2000"; the release gate list (suite-gate.sh:35); `node scripts/run-harness.cjs --check`: the voice policies are report only; `MINDRIAN_LAUNCHER` has 0 hits in lib, scripts, bin, hooks; no skill, command or account skill has the exact name `larry`; the persona files are unchanged since r1.
UNVERIFIED: every behaviour of a live host; legs SP6d, SP6i, SP6j, SP6k, SP6l, SP6m; the always-present size of the skill description (about 350 bytes is a GUESS); the input schemas of the theo-context tools and which of them take free text (owned by 404, in revision); the shape of data/mcp-parity.json and data/framework-recipes.json (planned, not built); the test file of the gate ledger; the 1 failing policy of the harness run was not examined.
RISKS: section 10.1. The largest: no rung of the ladder is proven in the chat; if only rungs 3 and 4 hold, the first chat reply is not in Larry's voice and OR-39 is not met for it (O-1).
NEXT: send owner item O-1 on one card; start the Goldfish round on this file with the reading list of 10.4; give notes X-P-1 to X-P-4 to the 404, 405, spike and working-set owners.
