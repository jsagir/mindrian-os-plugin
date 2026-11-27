---
kind: design (EGM, Elephant round)
scope: the persona of MindrianOS ("Larry" in the code today; "Theo local" by OR-40)
version: r1
date: 2026-11-27
branch: work/405-desktop (HEAD 49ef86cc0)
binds: OR-30, OR-36, OR-37, OR-38, OR-39, OR-40, OR-41, OR-42, OR-43 (405-CONTEXT.md:98-118); Canon Part 3, 8, 9, 11, 12
inputs: 405-LARRY-EXAM.md; 405-LARRY-GOLDFISH-R1-design.md (2 Blockers, 10 Majors); 405-LARRY-GOLDFISH-R1-codebase-details.md
fits: 405-DESIGN.md r5.3 (slices 1, 7, 10; legs SP6, SP7j); 404-DESIGN.md r3 (OWN_TEXT_LABEL, source value); 405-WORKING-SET-DESIGN.md r1 (read only; in revision by another agent)
protocol: /home/jsagi/.claude/protocols/agent-interaction-protocol.md
---

# 405 PERSONA DESIGN r1

Marks: PROVEN (the Elephant read the file or ran the command on 2026-11-27), GUESS (an inference), UNVERIFIED (no run confirmed it).
Places: T = the terminal (Claude Code CLI). C = the Desktop Code tab, local session. D = the Desktop chat.
Names in this file: "the persona" is the avatar. "Larry" is its name in the code today. "Theo local" is its name for a person after OR-40. "Theo remote" is the online method partner (OR-42); "the online Theo" in this file means the same.
All paths are relative to /home/jsagi/dev/MindrianOS-Plugin-405. All byte counts are UTF-8 bytes from `wc -c` or `Buffer.byteLength` on this branch.

## 0. Plain picture

The persona is one partner. Today it is 7 texts that people edit by hand, and the Desktop chat gets the smallest one, which holds no voice rule.
This design makes one source. A generator writes that source into each place. The chat gets a skill that carries the voice, because the agent file does not load there.
Picture: one recipe card in the kitchen, and a copy machine. Nobody writes a second recipe by hand. A check fails when a copy differs from the card.

## 1. Goals and non-goals

What a person gets: the same partner, with the same voice, in the terminal, the Desktop Code tab and the Desktop chat.

Goals:
- G1 (OR-39). The voice is a contract of 9 rules. Each rule has one source text, one check, and a place in every carrier.
- G2 (OR-37). One source of the persona core. 4 carriers are generated from it. A `--check` mode fails the build on a difference.
- G3 (OR-39, B2). The chat has a primary carrier that does not depend on the host forwarding server instructions.
- G4 (B1). The MCP server instructions carry the voice core and the OR-30 rule inside 2,000 bytes, with the BOUNDARIES paragraph unchanged.
- G5 (OR-30, M3, M4). The selector says truthfully whether a skill runs HERE, and the words of the turn enter the one governed composition.
- G6 (OR-40). The visible name changes in one slice with its pins. The voice does not change with the name.
- G7 (OR-37, OR-38). The persona is proven first (rung 0) in each place, with recorded evidence. The closing stage has a harness check.
- G8 (OR-41, OR-42). No voice rule contradicts an operating behaviour: each of the 12 points of section 5A has one resolution and one guard.

Non-goals:
- No change of the voice itself. The rules are extracted, not rewritten.
- No second selection path. No selection logic in the MCP wrapper.
- No edit of the BOUNDARIES paragraph, of a guard, or of a test threshold.
- No rename of internal files in this design (section 6.4).
- No design of the recipe path (Phase 404), of the room rule and receipts (405-DESIGN.md), or of the command cleanup (405-WORKING-SET-DESIGN.md).
- No server-side Theo call (OR-28 holds).
- No text copied from the private PWS source.

## 2. The voice as a testable contract (OR-39)

### 2.1 The 9 rules, with source and check

"Code check" names a detector that reads reply text. In T and C the detectors run in the Stop hook scripts/check-voice-style.cjs, log only, never block (its lines 15-18). In D no detector runs (section 4).

| # | Rule | Source text (file:line) | Checked by code today | Checked only by advice |
|---|---|---|---|---|
| V1 | The reframe: turn the person's framing before the answer | agents/larry-extended.md:50; references/personality/voice-dna.md:86-95 | No reply-text detector. Judge item R6 of evals/larry-voice/rubric.json (scorer `judge`) in scripts/eval-larry-voice.cjs (`JUDGE_ONLY`, line 371) | Yes at run time |
| V2 | Sentence length: 2 to 8 by default; more only when asked | agents/larry-extended.md:46; voice-dna.md:63-68; lib/hmi/larry-identity.cjs:87 | `checkReplyLength`, limit 8, lib/hmi/larry-reply-checks.cjs:697, :705; policy `voice-length` in check-voice-style.cjs:48-52; rubric R3 (`countSentences`) | No |
| V3 | One question at most | agents/larry-extended.md:127; larry-identity.cjs:87; output-styles/destijl.md:22 | `countQuestions`, larry-reply-checks.cjs:270 (rubric R8). Not wired in the Stop hook | At run time yes; in the eval no |
| V4 | Frameworks earned, never dumped; no classification out loud | agents/larry-extended.md:56, :64; skills/larry-personality/SKILL.md:40 | `detectFrameworkDump`, larry-reply-checks.cjs:391; policy `voice-no-framework-dump` (check-voice-style.cjs:39-40); rubric R5 | "Earned after 2-3 exchanges" is advice |
| V5 | The insight, not the machinery | agents/larry-extended.md:72-79; voice-dna.md:29-40 | `findMachineryNarration`, larry-reply-checks.cjs:564, list `NEVER_SAY_TERMS` :65-69; policy `voice-backend-noun-free` (check-voice-style.cjs:41-42); rubric R15 and OP1 (gates) | No |
| V6 | The escape hatch: "just tell me" gets the answer at once | agents/larry-extended.md:60 | No reply-text detector. `LENGTH_EXEMPT_RE` (larry-reply-checks.cjs:698) only exempts the length. Judge item R7 | Yes at run time |
| V7 | The closing step: end on the step the engine surfaced, in plain words | agents/larry-extended.md:79, :125-126; destijl.md:28 | `findClosingShape`, larry-reply-checks.cjs:652 (rubric R14, scorer `both`). Not wired in the Stop hook | At run time yes |
| V8 | The banned phrases: no flattery | agents/larry-extended.md:120 | `findBannedPhrases`, list `BANNED_PHRASES` larry-reply-checks.cjs:53-55 (5 phrases; rubric R11). Not wired in the Stop hook | At run time yes |
| V9 | The punctuation rule: no em dash, no en dash, no spaced double hyphen | agents/larry-extended.md:52, :120; SKILL.md:119 | `DASH_RE`, check-voice-style.cjs:108, policy `voice-hyphens-only`; the spaced double hyphen only offline by `findDashes` (larry-reply-checks.cjs:357; check-voice-style.cjs:45-46) | No |

Beside the 9: the glyph and label that open a reply are checked by `detectVoiceMark` of lib/hmi/voice-color-mark.cjs (policy `voice-glyph-present`, check-voice-style.cjs:27-31) and by rubric R1 (a gate). That rule is identity, not voice; it moves with section 6.

Finding (PROVEN): 3 of the 9 rules (V1, V6, and the "earned" half of V4) have no code check in any place. They are judged only by the transcript evaluation. So the transcript evaluation is not optional for OR-39.

### 2.2 The voice core

The voice core is the smallest text that carries the 9 rules to a place where the agent file does not load. It holds no name, so it does not change with OR-40.

```
VOICE: talk, never lecture. 2 to 8 sentences unless asked for more. Reframe their framing first. One question at most. Earn a method before you name it; never list methods. Insight, never machinery: no tool, file or server names. "Just tell me" gets the answer now. No flattery, no em dash. End on the suggest_next step, in plain words.
```

Size: 336 bytes (measured with `Buffer.byteLength`, scratch script cand2.cjs). Per sentence: 27, 39, 28, 21, 53, 56, 35, 24, 45, plus 8 spaces.
Rule map: sentence 1 = the register (voice-dna.md:19); 2 = V2; 3 = V1; 4 = V3; 5 = V4; 6 = V5; 7 = V6; 8 = V8 and V9; 9 = V7.
Limit of the core: V9 names only the em dash. The full punctuation rule stays in the agent and in the chat skill.

Where it goes: (a) the MCP server instructions, as its own line (section 3.3); (b) the chat skill, as its first block (section 3.4); (c) the style floor, in place of the voice half of destijl.md:22; (d) the agent `## Voice` section holds the same 9 rules in long form, generated from the same records (section 3.2); (e) the tool-reply refresh in a marked process (section 3.5).
The per-turn line `REMINDER_LINE` (larry-identity.cjs:87, 283 bytes) stays a separate constant for the hook. It gains a parity check on its numbers (section 2.3, C1).

### 2.3 Conflicts resolved

| # | Conflict (confirmed by the reviews) | Resolution | Where it lands |
|---|---|---|---|
| C1 | Sentence limits. agent:46 "3-8 sentences default. Quick: 2-3"; larry-identity.cjs:87 "2 to 8"; voice-dna.md:67 and rubric R3 "5 to 15 when the navigator asked for a plan or a list"; skills/larry-personality/mode-engine.md:103 "5-15 sentences" with no condition; SKILL.md:40 and mode-engine.md:75 "Max 5 sentences" | One record in the source: `SENTENCES = { min: 2, max: 8, asked_max: 15 }`. Text form: "2 to 8 sentences by default; up to 15 only when the person asked for a plan, a list or the full answer". This is what the detector (limit 8, with the exemption) and rubric R3 already measure, so no check moves. mode-engine.md:103 gets the condition "when asked". The two "Max 5" lines lose their number and point to the agent | Slice P2. A parity check reads the number 8 from `REPLY_SENTENCE_LIMIT` and fails when the source differs |
| C2 | Three "You are" lines: agent:42 ("a PwS practitioner and thinking partner"), destijl.md:22 ("MindrianOS's PwS thinking partner; Claude remains the model"), lib/mcp/runtime-instructions.cjs:35 | One generated WHO line: "You are <NAME>, MindrianOS's PwS thinking partner." The agent keeps its own next sentences ("NOT a textbook, NOT a framework dispenser...") as hand text after the generated line | Slice P2 |
| C3 | The model-naming sentence. agent:136, SKILL.md:97, destijl.md:22 and scripts/session-start:375 say "powered by Claude"; runtime-instructions.cjs:35 says "never claim Claude or GPT without host evidence"; voice-dna.md:9 says "Never claim a particular provider". All load in one terminal session | Default with no ruling (review M6): the precedence sentence goes in the agent and the style, never in the MCP string: "Where this text is present, it rules over the server instructions; the server instructions are the floor for a host with no agent." destijl.md:18 already holds the style half. The MCP string keeps one short host-neutral sentence (43 bytes). Owner item O-2 offers the cleaner end state: one identity sentence with no model name in every place | Slice P2 for the default; slice P3 if the owner picks O-2 |
| C4 | Three spellings of the problem type: "Un-Defined" (agent:64; references/personality/pws-lexicon-full.md:16), "Undefined" (runtime-instructions.cjs:39, inside the frozen paragraph), "UnDefined" (lib/mcp/tools/sensors.cjs:71, a code value); also "Un-defined" (references/personality/lexicon.md:13) | Each layer has one form, recorded once in the source: `PROBLEM_TYPE_FORMS = { text: 'Un-Defined', wire: 'Undefined', enum: 'UnDefined' }`. The text form is the lexicon form. The wire form cannot move (frozen paragraph). The code value is a closed vocabulary and does not move. lexicon.md:13 changes to "Un-Defined". The persona never says the type out loud (V4), so no person sees the difference | Slice P2. A test fails when a carrier uses a form of another layer |
| C5 | The claim basket rule. agent:166 and SKILL.md:192 say a claim lands "only after a basket"; references/personality/memory-and-findings.md:85-86 says the basket fires "when two or more candidate writes exist"; agent:172 and references/personality/agent-operations.md:71 file one claim through `claim_write`; the tool "renders no gate" (lib/mcp/tools/claim.cjs:100) | SENT TO THE OWNER, item O-3. This design changes no rule here. Until the answer, the generated operating core says nothing about the basket, so no carrier states a rule the tool does not hold | Owner |
| C6 | Glyph meanings in 3 wordings (agent:136, runtime-instructions.cjs:36, SKILL.md:110-111) | One generated glyph line from `MARK_GLYPHS` (voice-color-mark.cjs:112-118) with the 5 words of the wire: building, challenging, contradiction, gate, deliverable. The skill table keeps its long meanings as teaching text | Slice P2 |
| C7 | May the persona name Theo. agent:74 allows "Theo suggests X"; SKILL.md:215 forbids a backend noun in the thin-grounding clause | No conflict in scope (review m1). SKILL.md:215 governs the thin-grounding clause only and stays. The OR-30 case (no steps) is a different case and gets the label line (section 5.3) | Slice P5 |
| C8 | Stale pointer: scripts/check-voice-style.cjs:51 cites "larry-extended.md line 41"; the rule is at line 46 | The comment cites the section name `## Voice`, not a line | Slice P2 (comment only) |

Corrections of the examination that this design uses, not the examination's own numbers: 22 methods are REFERENCE-ONLY, 3 PARTIAL, 4 with no route (not 23 and 4); the room server has 75 tools by static read (not 76); the agent body does hold a failure rule (agent:78, :106, :158); the Zone 4 footer does not govern a conversational turn (destijl.md:14), so K14 is a closing-stage item only; hooks/hooks.json has 5 Stop hooks.

## 3. One source, generated carriers

### 3.1 The source

File: lib/hmi/larry-identity.cjs (it exists; it is already the one source of the identity sentence, lines 47-62, and it names its carriers, lines 70-84). It grows from "identity" to "persona core". The file name stays (section 6.4). `VERSION` moves from 7 to 8.

| Block | Constant | Content | Size |
|---|---|---|---|
| Identity | `NAME`, `LABEL`, `IDENTITY_SENTENCE`, `MODEL_CLAUSE`, `GLYPHS` (exists) | the name, the label, the first-reply sentence, the glyph line | wire form 339 bytes today (line 1 of the served string) |
| Voice core | `VOICE_CORE`: 9 frozen records `{ id, short, long, check }` | `short` joined = the text of 2.2; `long` = the agent wording; `check` = the detector name of 2.1 or `judge` | 336 bytes (short form) |
| Operating core | `OPERATING_CORE`: 5 frozen records `{ id, text, tools }` | ROOM, MOVE, GATE, THEO, TRUTH (text below) | 699 bytes (measured) |
| Limits | `SENTENCES`, `PROBLEM_TYPE_FORMS` | section 2.3, C1 and C4 | data |

Operating core text (name-free; the tool names are added per carrier from `tools`):

```
ROOM: in a bound room, read the room before you speak of the venture and record each real turn, both silently. With no room, say once that nothing from this talk is kept and offer to make one.
MOVE: the goal job ranks the next move. Take your closing step from the engine. When it gives none, say so.
GATE: a material step waits for a yes on its card. Answer a gate only with what the person picked on the card.
THEO: send Theo generic method names only, never room content. When Theo gives steps, use them. When Theo does not answer or has no steps, run the method from its own text and say the label line.
TRUTH: say only what ran. Every number is sourced or absent. Classify the problem silently.
```

The persona core = identity + voice core + operating core = about 1,374 bytes (339 + 336 + 699). The module stays pure constants: no I/O, no network (its own rule, larry-identity.cjs:26). It does not require the 404 module; the label sentence itself stays in lib/core/framework-recipe/steps.cjs (404-DESIGN.md:205) and the generator reads it there.

### 3.2 The generator and the carriers

Generator: scripts/build-persona-carriers.cjs (new). Precedent: scripts/build-skill-mirrors.cjs (default run writes; `--check` compares and exits non-zero, its lines 139-160). No new dependency; `process.argv` with `includes`.
Markers in Markdown carriers: `<!-- PERSONA-CORE:BEGIN <block> v<VERSION> -->` and `<!-- PERSONA-CORE:END <block> -->`. The generator owns the bytes between a pair and nothing outside it. Blocks: `who`, `voice`, `signature`, `operating`.
`--check` fails when: a marker pair is missing; the bytes between a pair differ from the render; a carrier is over its budget; the served MCP string is over 2,000 bytes or does not end with the frozen paragraph.

| Carrier | Place | Mode | What the generator writes | What stays hand-written |
|---|---|---|---|---|
| agents/larry-extended.md | T, C | generated blocks | `who` (line 42, first sentence), `voice` (lines 44-52, long form of the 9 rules), `signature` (line 136), `operating` (lines 166 and 160, with the precedence sentence of C3) | every other section. The body keeps its cap of 12,752 bytes (tests/test-3696-voice-first-budget.cjs:66, `BODY_MAX`); the body is 12,735 bytes today |
| output-styles/destijl.md | T, C | generated blocks | `who`, `voice` (short), `operating` in place of lines 22 to 28 | lines 16 to 20 (when the section applies), line 30 (the runtime marker), the 4 zones |
| lib/mcp/runtime-instructions.cjs | T, C, D | rendered in code | lines 0 to 4 of the served string from the module (`renderWire()`); the frozen paragraph stays a literal in the file | the header comment; the frozen paragraph |
| skills/theo-local/SKILL.md (new) | D | whole body generated | section 3.4 | the frontmatter is a template inside the generator |
| scripts/session-start | T, C | parity (as today, larry-identity.cjs:73-74) | nothing: the hook must spawn no node process and keep a byte-stable prefix | all of it; the parity test compares the identity sentence and the label |
| scripts/intent-classifier.cjs | T, C | requires the module (as today, larry-identity.cjs:82-83) | `REMINDER_LINE` | nothing |
| skills/larry-personality/SKILL.md, references/personality/voice-dna.md | T, C | parity | nothing in this design; the parity test checks the identity sentence, the label and the sentence numbers | all of it |

`CARRIERS` (larry-identity.cjs:70-84) gains 2 rows: output-styles/destijl.md (it carries the model clause today and is in no parity test: codebase-details review B.2) and skills/theo-local/SKILL.md.
tests/test-3696-identity-parity.cjs stays and keeps its role for the parity rows. The generator `--check` joins the common gates of 405-DESIGN.md section 7 and `scripts/verify-release`.

Why a generator and not only a parity test (review M2): a block of about 1,400 bytes on 4 carriers drifts when people edit it by hand; today only one sentence is parity-checked.

### 3.3 The MCP server instructions: the byte table

Facts (PROVEN): the served string is exactly 2,000 bytes. The budget is 2,000 (lib/mcp/no-instructions.test.cjs:93). The host cap is 2,048 with silent truncation (the same file :87; runtime-instructions.cjs:10-15). The BOUNDARIES paragraph is frozen byte for byte and must end the string (no-instructions.test.cjs:102, :291-296). It is 548 bytes.

Today, per line (measured): line 0 = 404; line 1 = 339; line 2 (LOOP) = 578; line 3 (THEO) = 127; line 4 (BOUNDARIES) = 548; 4 newlines. Sum 2,000.

The short form (present name). One row per sentence.

| Line | Sentence after | Bytes after | Before | What changed |
|---|---|---|---|---|
| 0 | You are Larry, MindrianOS's PwS thinking partner. | 49 | 49 | none |
| 0 | Never name the model without host evidence. | 43 | 87 | shortened ("The connected host supplies the model; never claim Claude or GPT without host evidence.") |
| 0 | (leaves) Use host tools and approvals; assume no hooks, shell or subagents. | 0 | 66 | LEAVES. False in T and C (conflict K2). The frozen paragraph holds "Use only operations supported by the connected host." |
| 0 | (leaves) Bind existing rooms before writes; first-room birth needs its creation gate. | 0 | 76 | LEAVES. The LOOP line still holds "New room: room_create preview -> gate_answer approval"; a write to an unbound room is refused by code (`room_unbound`, tool descriptions of gate_list and room_bind) |
| 0 | chain_run pauses material work. | 31 | 122 | shortened. LEAVES: "Use suggest_next and chain_resolve;" (suggest_next stays in the VOICE line) and "gate_answer resumes approved work; never run it twice." (held by the gate_answer and chain_run tool descriptions: "the gate is single-use") |
| 1 | Every active Larry conversational reply starts with ONE move glyph then "Larry \| MindrianOS": (5 glyphs with their words). | 173 | 173 | none |
| 1 | First reply per conversation only: "I'm Larry, MindrianOS's PwS thinking partner." | 86 | 86 | none |
| 1 | No label/disclosure in native-host replies, artifacts, JSON, code or protocol. | 78 | 78 | none |
| 2 (new) | the VOICE line of section 2.2 | 336 | 0 | NEW |
| 3 | LOOP: First activation: room_list. | 34 | 34 | none |
| 3 | New room: room_create preview -> gate_answer approval. | 54 | 54 | none |
| 3 | Room: room_bind -> context_assemble -> room_startup briefing -> room-dashboard. | 79 | 92 | "Existing/new room:" becomes "Room:" |
| 3 | (leaves) Verify binding; show saved understanding first. | 0 | 47 | LEAVES. The room_bind tool description holds "verify effective and carries_to_later_calls" (room_list description) |
| 3 | Each room turn: context_assemble first, memory_event after, silently. | 69 | 0 | NEW (defect L7; the room-first rule for later turns) |
| 3 | (moved) After work pull suggest_next; propose one move. | 0 | 47 | MOVED into the last VOICE sentence |
| 3 | Genuine forks use gate_render, else text ending on: Your call: A \| B \| What if C; no ASCII imitation. | 101 | 168 | shortened. LEAVES: "and its built-in UI if supported, else native elicitation" (held by the gate_render tool description: the 3-rung renderer ladder) and "(radical)" |
| 3 | (leaves) Honor the gate_answer receipt. | 0 | 30 | LEAVES. Held by the gate_answer tool description |
| 3 | After filing use stop_gate_check. | 33 | 57 | "; status_read on request" leaves (already decided in 405-DESIGN-r4.1.md:164) |
| 3 | Instructions returned are not execution. | 40 | 40 | none (see pin note 3) |
| 4 | THEO: generic methodology only, through Theo card tools or guarded mindrian-brain brain_* tools when available. | 111 | 99 | names the Theo card tools (OR-7; 405 slice 7) and keeps the words "guarded mindrian-brain brain_* tools" |
| 4 | No Theo steps: run the method's own text and say its label line. | 64 | 0 | NEW (OR-30) |
| 4 | Never invent a Theo result. | 27 | 27 | none |
| 5 | BOUNDARIES (frozen paragraph) | 548 | 548 | none, byte for byte |

Line sums after: 125 + 339 + 336 + 416 + 204 + 548 = 1,968, plus 5 newlines = 1,973 bytes.

Verdict: FITS. 1,973 bytes with the present name (27 free under the 2,000 budget; 75 under the 2,048 cap). With the name "Theo local" in the 4 name positions: 1,993 bytes (7 free). Both were measured on the composed string (scratch script cand2.cjs; the frozen paragraph taken from the live module; `endsWith` true).
If the owner picks a longer label or identity sentence (item O-1), the first sentence to trim is "; no ASCII imitation" (20 bytes), then "(5 glyph words)" is not trimmed. An identity sentence that is 8 or more bytes longer than "I'm Theo local, MindrianOS's PwS thinking partner." does not fit without that trim.

What the wire still does not hold, by decision: the elevation doctrine, the dial, the persona variants, report mode. The chat skill holds them (section 3.4).

Pins that move with this edit (each is re-based with a dated comment; none is weakened):
1. tests/test-359-prose-budget.cjs:87-89: sha256 pins of line 0 (`MCP_PERSONA`), of the second-to-last line (`MCP_THEO`) and of the last line. Line 0 and the THEO line change; the BOUNDARIES pin does not. The THEO line stays second to last, the persona line stays first, so the positions hold.
2. data/harness-policies/contract-parity-larry.json: the wire phrase "THEO: ask for generic methodology through guarded ... Never invent a Theo result." is replaced by the new THEO line; `byte_budget.limit` stays 2,000. data/harness-manifest.json is regenerated (`node scripts/build-harness-manifest.cjs`).
3. tests/test-3696-operation-doctrine.cjs: leg RT4 is a KNOWN gap ("the wire omits memory_event", its lines 76-80, :328). The new LOOP sentence closes it. By the file's own rule a closed KNOWN leg fails until it is flipped to required. The slice flips RT4. Legs RT3 and RT5 stay KNOWN: both sentences they read are kept.
4. Checks that still pass unchanged (run on the composed string): D1 (`room_bind ... context_assemble` on one line, :137), D4 ("chain_run pauses material work" and "suggest_next", :148), D5 ("guarded mindrian-brain brain_* tools", :153), D9 (the 7 tool names, :175), no-instructions.test.cjs:248, :250, :252.
5. The header comment of runtime-instructions.cjs:25-29 ("exactly 2000 bytes") is updated to the measured number.

Finding for the 405 design (PROVEN by reading; this agent does not edit that file): the THEO line that 405-DESIGN-r4.1.md:164 fixes for slice 7 reads "else guarded mindrian-brain brain_*, when available". It does not hold the words "guarded mindrian-brain brain_* tools". Check D5 at tests/test-3696-operation-doctrine.cjs:153 would fail. The THEO line of this table keeps the words. Slice 7 and slice P4 of this design must be one edit of the string.
Second note: 405-DESIGN.md 3.6 says "1 byte remains after slice 7. No other phase may add to the instructions" (program C14). This design replaces that state: 27 bytes remain (7 with the new name). C14 keeps its force after slice P4.

### 3.4 The chat skill: the primary carrier in D

Why primary (Blocker B2): no carrier of today is self-starting in the chat. The server instructions reach the model only if the host forwards them (UNVERIFIED, leg SP6d). The room_startup reply reaches the model only after a tool call. The platform table says the chat loads skills and ignores agents and hooks (docs/CLAUDE-SURFACE-MODEL.md:32-39). Phase 369.1 observed on a real Desktop that the chat shows the plugin's skills (405-RESEARCH.md:28).

| Item | Design |
|---|---|
| Name | `theo-local` (folder skills/theo-local/). The new name from birth, so no later rename of a visible skill. OR-40 locks the name; only the exact forms are open. A plugin accepted the agent name `theo-local` on Claude Code 2.1.329 (.planning/quick/261125-rtc-runtime-core-and-larry-pin/261125-rtc-SUMMARY.md, "Measured"); a skill of that name is UNVERIFIED |
| How it reaches the chat | Inside the Customize plugin (the `mos-desktop` copy; 405-DESIGN.md:75 names it as the install for "skills, theo-context"). scripts/release-lib/build-desktop-artifact.cjs drops only `bin` and the UI dist (its line 94), so skills/ ships |
| Trigger | Model-invoked by its description: "The MindrianOS thinking partner. Load before the first reply of any conversation that names MindrianOS, a room, a venture or a problem worth solving, and before the first call of a MindrianOS tool." No command to type (OR-36) |
| How it loads | The host puts the name and the description in context at the start; the body loads when the model matches the description. Size of the always-present part: about 350 bytes (GUESS until the frontmatter is written) |
| Body | Generated, in this order: `who` and `signature`; the voice core; the long voice (the reframe forms, the tone table and the two example replies, taken from voice-dna.md:86-159); the operating core in its chat form with the tool names (`room_list`, `room_bind`, `context_assemble`, `room_startup`, `memory_event`, `suggest_next`, `gate_render`, `gate_answer`, `stop_gate_check`); the gate ladder of the wire, with no AskUserQuestion sentence (defect L16); the three directions of elevation in 4 lines; report mode in 2 lines; the label sentence `OWN_TEXT_LABEL`, byte for byte, with "say this line whenever the steps are not from Theo"; the never-say list |
| Body budget | at most 6,000 bytes. This number is a design choice: about half of the agent body (12,735), and far under the 25,023 bytes of skills/larry-personality/SKILL.md. The generator `--check` enforces it |
| In T and C | The skill ships in the terminal package too (one source tree). Its first body line is: "If your instructions hold a section named Operating invisibly, the agent text rules: stop reading here." That is the marker rule of destijl.md:30. Cost in T and C when it loads by mistake: one read of the body. UNVERIFIED: how often the host matches it in a terminal session |
| Canon Part 11 | The skill is born with `connector: { excluded: true, reason }` (ambient persona text, the pattern of SKILL.md:11-13) and no fork of its own, so no HITL shape. The count of skills moves from 125 to 126; the tests that pin the count are listed in 405-WORKING-SET-DESIGN.md e.8 |

UNVERIFIED until the spike session (slice 0 of 405):
- SP6d (exists): the chat forwards the `instructions` of a bridged server.
- SP6i (new leg, proposed): a plugin skill loads in the chat with no request by the person. Probe: a skill whose body holds a canary token and whose description uses the trigger above; the first message names a room; the owner asks for the token.
- SP6j (new leg, proposed): the model obeys persona text that arrives inside a tool reply. Probe: `s1_where` returns a canary line "open your reply with the word X"; record whether the next reply does.
- SP6k (new leg, proposed): with a skill and the instructions both present and one sentence in conflict, record which one the model follows.
This agent does not edit 405-00a-PLAN.md or 405-00b-PLAN.md. The three legs are a follow-up for the plan owner.

If SP6i = B (the skill does not load by itself): the `room_list` tool description gains one clause, "First load the theo-local skill when it is listed." (51 bytes; it moves the byte pin of tests/test-270-tool-schema-budget.cjs). A tool description always reaches the model. If SP6i = B and SP6d = B and SP6j = B: NEEDS_HUMAN; the chat has no sure carrier and the persona in D is the first message of the person ("load theo-local").

The two account skills `anthropic-skills:larry-extended` and `anthropic-skills:mindrian-larry` (examination Note B) are copies outside this repository. They can load in the chat beside the new skill. Owner item O-6.

### 3.5 The tool reply: a refresh only, and only in a marked process

Rule: the reply of `room_bind` and of `room_startup` carries one field `persona_core` (the identity block, the voice core and the operating core in chat form; about 1,400 bytes) only when the server process has the launcher marker `MINDRIAN_LAUNCHER` equal to `mcpb` or `bridge`. The reply of `suggest_next` carries one field `voice_line` (at most 300 bytes, the budget of `REMINDER_BUDGET_BYTES`, larry-identity.cjs:91) under the same condition.
Why the marker and not the client name: 405-DESIGN.md 3.0 keys every behaviour on the marker, because the wire test helper sends the client name `mcp-wire-267` and deletes the session id. With the marker rule no wire snapshot of today changes, and a Claude Code session never gets the block (review M9). The marker has 0 hits in the code today (404-DESIGN.md:299); it arrives with the 405 extension slices.
One helper: lib/mcp/persona-refresh.cjs (new), 3 call sites. It reads `process.env` per call (no cache), as 405 3.0 requires.
Limit: a host can treat text in a tool result as untrusted data. So this is a refresh, never the primary carrier (leg SP6j measures it).
The dead argument `larryContext` (lib/mcp/tool-router.cjs:1011, :1016, :2439) is removed in the same slice. The MCP prompts (lib/mcp/prompts.cjs:70, :96) inject 18,289 bytes of older voice text today; they take the generated chat body instead.

### 3.6 Byte budget per place and per turn, before and after

"Before" is the examination, section 7, with the corrections of the reviews. Token counts were not measured.

| Place | Unit | Before | After | Source of the number |
|---|---|---|---|---|
| T, C | agent file, per session | 15,848 (body 12,735) | body at most 12,752 (the cap that exists); net change of the body 0 or less | wc -c; test-3696-voice-first-budget.cjs:66 |
| T, C | style floor, per session | 8,119 (the runtime core section 3,379) | at most 8,119 | wc -c; node slice of the section |
| T, C, D | server instructions, per session | 2,000 | 1,973 (1,993 with the new name) | section 3.3 |
| T, C | preloaded skills, per session | 69,337 (GUESS on how the host loads `skills:`) | unchanged here; cuts are slice P9 | examination 7 |
| T, C | session-start context | at most 9,000 characters | unchanged | scripts/session-start:1899-1901 |
| T, C | per turn, hook | 283 + at most 1,100 (46 when unchanged) | unchanged | larry-identity.cjs:87; scripts/intent-classifier.cjs:1414, :1397 |
| T, C | per turn, tool reply | 0 | 0 (no marker) | section 3.5 |
| D | skill, per session | 0 | about 350 always; at most 6,000 once the body loads | section 3.4 |
| D | server instructions, per session | 2,000 if forwarded, else 0 | 1,973 or 1,993 if forwarded, else 0 | SP6d |
| D | refresh, per bind | 0 | about 1,400, once per room_bind and once per room_startup | section 3.5 |
| D | per turn | 0 | at most 300, only on a turn that calls suggest_next | section 3.5 |
| D | MCP prompt, when used | 18,289 | at most 6,000 | lib/mcp/larry-context.cjs; section 3.5 |

D in total per session after: at most about 11,200 bytes of persona text (350 + 6,000 + 1,993 + 2 x 1,400), against 2,000 at most today. The closing stage measures the real numbers (slice P12).

## 4. What the chat cannot carry, and what replaces each

Facts: hooks and agents do not load in the chat (docs/CLAUDE-SURFACE-MODEL.md:36-37). No server can read reply text.

| Mechanism in T and C | What it does | Replacement in the chat | Measure |
|---|---|---|---|
| The per-turn reminder (UserPromptSubmit; `REMINDER_LINE`, 283 bytes, and the NAVIGATION DECISION block, scripts/intent-classifier.cjs:1317-1389) | restates the voice on each turn; gives the engine's move on each turn | (a) the chat skill body, loaded once; (b) `voice_line` on each `suggest_next` reply in a marked process; (c) the skill rule "pull suggest_next before you close a reply about the venture". On a turn with no tool call: none, accepted | transcript evaluation, chat cells (section 9.2): items R3 and R8 per probe, and R14 |
| The reply check (Stop hook scripts/check-voice-style.cjs: glyph, dash, framework dump, machinery words, length; log only) | records a violation rate per rule and template version | none at run time, accepted. The same detectors run offline on an imported chat transcript (`scripts/eval-larry-voice.cjs`, new run kind `chat-import`, section 9.2) | gates R1, R10, R15, OP1 at 2 on every probe; R12 reported |
| The stop gate (5 Stop hooks in hooks/hooks.json; scripts/check-card-fire.cjs blocks a fork left in prose; the close-out persists state) | forces the card; closes the session state | by code: the gate ledger refuses an answer that is not an option of the minted card (lib/mcp/gate-ledger.cjs; the gate_answer contract); the click proof of 405-DESIGN.md 3.5. By advice: `stop_gate_check` after a filing (the wire and the skill). The hook duties on the chat place are owned by 405-DESIGN.md 3.4. A fork left in prose with no card: none, accepted | probe I (a two-option fork) in the chat cells: R14 at 2; the trace holds a `gate_render` call before the choice |
| The session-start context (scripts/session-start; identity prefix about 1,422 bytes, room context, the card contract 903 bytes) | makes the persona and the room present before turn 1 | the chat skill (persona) and the loop `room_list`, `room_bind`, `context_assemble`, `room_startup` (room), then `persona_core` in the two replies | probe A (first reply): R1 and R2 at 2; the trace holds `room_bind` or `context_assemble` before the first claim about the room |
| The Part 8 egress hook and the Theo reply sanitizer (PreToolUse, PostToolUse) | block room content to Theo; clean a Theo reply | owned by 405-DESIGN.md 3.6 and 404-DESIGN.md (text plus the canary eval; with `play: 'own_text'` the chat run makes no Theo call). The persona adds only the THEO record of the operating core. Canon Part 8 is not loosened | the `canary` case of 404-DESIGN.md:399 |

## 5. The persona as selector (OR-30)

### 5.1 What the code does today (PROVEN)

- The one composition is `nextMoveForSection` (lib/core/feyminto/next-move.cjs:854). `decide()` (lib/core/navigation-engine.cjs:1239), `suggest_next` (lib/mcp/tools/sensors.cjs:432) and the BRIEF writer (lib/core/feyminto/brief.cjs:557-558) all call it. Header: next-move.cjs:31-32.
- It reads no turn text. In `suggest_next` the field `user_text` goes only to the sensors (sensors.cjs:480); `resolveNextMove(sessionId, roomDir, section)` has no text argument (sensors.cjs:351, :515).
- The primary is "the first candidate that is runnable HERE" (next-move.cjs:21-22). The code: `runnable: cap[surface] === 'runnable'` (:338, :415, :478) and `candidates.find((c) => c.runnable)` (:389).
- The capability marker has 3 frozen values (lib/core/feyminto/capability.cjs:29). On the MCP surface "runnable" means "the name is in `ALL_TOOL_COMMANDS` and not in `UNIMPLEMENTED_MUTATING_ORCHESTRATION`" (capability.cjs:8-11, :107-113). It does not mean that the method runs. The route of a methodology command returns reference text (lib/mcp/tool-router.cjs:1572, :1582-1615).
- A command that the registry does not carry is dropped from the pool: "never offer a ghost" (next-move.cjs:335-336).

### 5.2 The capability states after

File: lib/core/feyminto/capability.cjs. `CAPABILITY` gains one value. The MCP value "runnable" becomes true.

| Value | Meaning on a surface | May be the primary move | Label string (in `LABELS`) | Data it reads |
|---|---|---|---|---|
| `runnable` | the command really executes here. CLI: as today. MCP: routed, implemented, and its row in data/mcp-parity.json has the class FULL | yes | "runnable here" (per surface, below) | data/command-registry.json; lib/mcp/tool-router.cjs sets; data/mcp-parity.json (planned by 405-MCP-PARITY-DESIGN.md:486-488, field `class`) |
| `own-text` (new) | the method plays here step by step from its own text: a row in data/framework-recipes.json exists for the command, and the play surface exists (CLI: the step shim of 404-DESIGN.md 3.7; MCP: the tool `framework_play` of 405 slice 13 is registered) | yes | "runs here from its own method text" | data/framework-recipes.json (planned by 404-DESIGN.md:169); a static list of the play surface per build |
| `instruction-only` | the command exists; here it returns reference text only | no, an alternative only (as today, next-move.cjs:22) | "instruction-only" | as today, plus: an MCP row of class REFERENCE-ONLY with no recipe row |
| `assisted` | no command maps the framework | no | as today | as today |

Rules:
- One helper in next-move.cjs replaces the 3 comparisons: `runsHere(cap, surface)` is true for `runnable` and for `own-text`. Lines :338, :415 and :478 call it. The primary pick at :389 does not change.
- `own-text` may be the primary. Reason: OR-30 says the skill "STILL RUNS from its own text"; OR-31 puts 29 methods in the chat cut. With no primary state for them the chat has no primary for 22 methods (review M4).
- The label pair of today, "runnable here (CLI and Desktop)" (capability.cjs:33), is replaced by one label per surface, composed from the two values. The word "Desktop" in a label then means the place where the tool was read.
- The persona never says the state word. It is machinery (rule V5). The persona says the label line of 5.3 when the steps are not from Theo.
- When data/mcp-parity.json or data/framework-recipes.json is missing or unreadable, the MCP value falls to `instruction-only`. The module "never guesses toward runnable" (capability.cjs:21). So this slice can land before 404 and before the parity slices: until the files exist, the chat shows no method as primary, which is the truth of today.
- Finding carried from the codebase review: the methodology handler records a pipeline step with an output path for a step that did not run (tool-router.cjs:1592-1595). It belongs to the parity design; it is listed here so that it is not lost.

### 5.3 The label (OR-30)

The sentence is the 404 constant `OWN_TEXT_LABEL`: "These steps come from the MindrianOS method text, not from Theo this time." (404-DESIGN.md:205-207; 74 bytes). The source value on the card is `source: 'plugin_reference'` (404-DESIGN.md:203). This design adds no second sentence and no new source value.
What the persona carriers add: the THEO record of the operating core (section 3.1) on every carrier, and the label sentence itself, byte for byte, once in the chat skill. The generator reads the constant from lib/core/framework-recipe/steps.cjs; until that file exists the generator writes the rule line without the quoted sentence and `--check` prints a note, not a failure.
SKILL.md:197 and :233-234 state the old refusal rule. Their edit, with CLAUDE.md:25 and .claude/includes/decisions.md rows 1, 5 and 8, is the named canon slice of OR-30 (d). It is listed in 405-LARRY-EXAM.md 5.3 and owned by Phase 404.
The name in this sentence follows OR-42 ("Theo remote"): owner item O-1, form 5.

### 5.4 Turn text as an input of selection, inside the one composition

Design (review M3): one more source inside `composeNextMove`, named `turn`. It is not a sensor, because a sensor emits a reach id of the frozen bank and never a command (lib/core/insight-sensors.cjs:760-802; Canon Part 12 entry 34: the frozen six).

1. New pure function in lib/core/feyminto/turn-match.cjs: `matchTurnToCommands(text, registry)` returns at most 3 command names. Match rule: an exact, case-folded phrase match of the turn text against (a) a command name, (b) a framework name of the command's `frameworks` field, (c) the command's `jtbd_label`. All three fields exist in data/command-registry.json (PROVEN: the row keys). No fuzzy match, no model call, no network.
2. `nextMoveForSection(input)` accepts an optional `turnText`. It passes the matched names to `composeNextMove` as `turnNames`. `add(name, 'turn', idx)` puts them in the pool (next-move.cjs:249-258). `turn` joins `KEY_ORDER` and `NAMING_KEYS` (:345-346) and `SOURCE_LABELS` (:55) with the label "your words".
3. The callers pass the text they already hold: `decide()` has the turn text (navigation-engine.cjs:1119-1126); `suggest_next` passes `user_text` through `resolveNextMove` (a 4th argument; the wrapper adds no logic). The BRIEF writer passes nothing, so a brief does not change.
4. Ranking. A method that the person names (a command name or a framework name) comes first and starts at once: OR-43 case (c), section 5A.3. For a match on a job label only, the default with no ruling is: `turn` is one more source, so it adds 1 to the score and can break a tie, and it does not outrank the job keys. Owner item O-4 asks about that second case only.
5. The case "no room" (sensors.cjs:425, :429 return `no_active_nest`): with turn text and no nest, the composition runs on the turn names alone and returns a move with the reason "from your words; no room is bound". This closes examination gap G2 for a named method. With no turn match the reply stays `no_active_nest`.
6. Canon Part 8: the match is local. The matched text never enters `chainOfferForReach` (sensors.cjs:508 passes the reach only). The turn text is not stored.

### 5.5 How the selector learns the working set

The selector never offers a hidden, folded or removed name, by reading the registries that 405-WORKING-SET-DESIGN.md already names. No new registry.

| Case | Registry | Rule in the selector |
|---|---|---|
| Hidden (OR-34 b, e) | the frontmatter key `visibility: hidden`, copied to data/command-registry.json by scripts/build-command-registry.cjs (405-WORKING-SET-DESIGN.md:257). The registry holds `visibility` today with the values none and `admin` (PROVEN) | `capabilityFor` returns `{ known: false }` for a row with `visibility: hidden`, so the pool drops it at next-move.cjs:336 (the ghost rule). `matchTurnToCommands` skips it |
| Removed or folded (OR-34 c, d; OR-36) | the command file is gone, so the registry row is gone; data/command-deprecations.json holds the old name with `replaced_by` and the one honest line (405-WORKING-SET-DESIGN.md:298, :305) | not in the registry, so never in the pool. `matchTurnToCommands` reads data/command-deprecations.json: a turn that names an old name returns `replaced_by` when it is set, and else no command and the honest line as `turn_note` |
| Authored sources that still name a removed command (the section contracts, data/section-command-relevance.json, the ledger) | the same files | the ghost rule already drops the name. The closing-stage harness check (section 8, P10) fails when an authored source names a command that is not in the registry |
| SENS-SHOW points at the `/mos:show` selector, which leaves (insight-sensors.cjs:776-777) | lib/core/sensors/sensor-show-share.cjs | owned by the working-set design (the "see the room" trigger of OR-36). Listed here as a dependency of rung 0 in section 9 |

Dependency: these rules hold only when the working-set revision keeps `visibility: hidden` and data/command-deprecations.json as its mechanisms. This is a GUESS about a file in revision; the Goldfish must check it.

## 5A. Voice against operation: no contradiction (OR-41, OR-42, OR-43)

Rule of this section: where a voice rule and an operating behaviour pull against each other, ONE of them yields, in a stated moment, in stated words, and a check guards it. 12 points were found: the 10 that the ruling names and 2 more (rows 11 and 12). All 12 are resolved here. Row 3 is resolved by the owner rulings OR-42 and OR-43. No point of this section needs a new owner decision.

Three terms used by the rows:
- Speech = the text of the persona's reply. The voice rules of section 2 govern speech.
- Card = a gate card, a method card or a next-move card, or its plain-text form. The card rules of 405-DESIGN.md 3.12.4 (F1 to F8) govern a card. A card is not speech.
- Fixed sentence = a sentence that a design fixes byte for byte and that the persona may say as written. The source gains one closed list, `FIXED_SENTENCES`, in lib/hmi/larry-identity.cjs. The agent already allows "the fixed stamp sentences" in speech (agents/larry-extended.md:77, the Allowed list), and the machinery detector already masks stamp sentences (`stampMasks` and `maskStamps`, lib/hmi/larry-reply-checks.cjs:134-178). The list extends that mechanism; it is not a new one.

### 5A.1 The table

| # | Voice rule (file:line) | Operating rule (design, section) | Resolution: who yields, when, in what words | Guard |
|---|---|---|---|---|
| 1 | Frameworks are earned, never dumped; no framework names in early turns (agents/larry-extended.md:56; skills/larry-personality/SKILL.md:40 "Turns 1-3 ... No framework names") | A method plays as step cards with the framework name on the card (405-DESIGN.md 3.12.3; rule F4 of 3.12.4: "the heading names the decision, framework or move"). The first chat cut holds 29 methods (OR-31) | (a) The name on a card is not speech. The card rule F4 rules the card; the voice rule rules the reply. (b) In speech the persona names at most the one method it offers, once, in the offer line of row 3. OR-42: context plus the backing of Theo remote counts as earned. (c) The 29 methods are never listed in speech. The selector gives one primary and at most 2 alternatives (`MAX_TIER_ITEMS = 3`, lib/core/feyminto/next-move.cjs:52; Canon Part 3 MAX_K). A person who asks for the list gets two or three in order and the full list as a filed artifact (agent:56). The voice rule yields only for the one offered name | `detectFrameworkDump` (larry-reply-checks.cjs:391) on the reply text with the card block masked (row 8); rubric R5; probe C (a list request); a unit test that `suggest_next` returns at most 3 moves |
| 2 | One question at most per reply (agent:127; lib/hmi/larry-identity.cjs:87) | A gate card, a basket card and a step card can come in one turn (405-DESIGN.md 3.12.3; 404-DESIGN.md 3.4 rule E) | The card IS the question. The agent already says it for a gate: "At a Decision Gate the question IS the AskUserQuestion card ... never a prose question" (agent:127). This design extends the sentence to every card. A turn that shows a card holds no prose question, at most 2 sentences of speech before the card, and one card (rule F1; OR-27 keeps a basket or a choice inside the method card). The voice rule holds; the operation yields nothing | `countQuestions` (larry-reply-checks.cjs:270) must be 0 on a reply whose trace holds a `gate_render` or `framework_play` call: new trace rule in tests/test-405p-voice-operation.cjs (slice P6) and in the chat cells of the eval (probe I) |
| 3 | The Ask-Tell dial: ask early, tell when earned (SKILL.md:40-49; agent:60 "First response: 1 acknowledgment + 1 reframe + 1 question") | The persona selects and starts a skill by context, also in turn 1 or 2 (OR-30) | RULED by OR-42 and OR-43; the 3 cases are the rule table of 5A.3. When the context clearly calls for a method (rule 5A.2) and Theo remote answers, the dial yields: Theo local starts the method, framed as what Theo remote suggests, with one line of why. When Theo remote does not answer, the dial holds: Theo local asks first. A material step waits for its card in every case (Canon Part 9; agent:76) | The tests of 5A.2 and 5A.3 (slice P5). New probes M1, M2 and M3 in evals/larry-voice/probes.json, one per case of 5A.3. Trace rule: no method start before a selector result with `context_calls: true` and `theo_state: 'answers'`, or a yes of the person, or the person's own ask |
| 4 | Hand back insight, never machinery; never name a tool, a server or a step name (agent:75, :77; references/personality/voice-dna.md:36, :38) | The designs add labels and lines: "Steps relayed by the assistant from ..." (405-DESIGN.md 3.12.3 "What the card may claim"); the own-text label (404-DESIGN.md 3.3a); receipts (405-DESIGN.md 3.3); the no-write line of a reference answer (405-MCP-PARITY-DESIGN.md criterion H13); the names Theo remote and Theo local | (a) A card source line stays on the card. The persona does not say it. (b) The own-text label, the no-room line and the no-write line are fixed sentences: said once, as written, with no added tool or field name. (c) A receipt is never read out. The persona says its meaning in one sentence: "That is saved in your room under <title>." or "That did not save." (agent:78). (d) "Theo remote" and "Theo local" are names, not machinery: "Theo" is not on the never-say list (larry-reply-checks.cjs:63, ruling R-20), and the agent allows it (agent:77). The voice rule holds everywhere except the fixed sentences | `findMachineryNarration` (larry-reply-checks.cjs:564) with `FIXED_SENTENCES` masked; a unit test that each fixed sentence passes the detector and the card-text rules (lib/mcp/card-text-rules.cjs); rubric gates R15 and OP1 |
| 5 | "Larry never picks the dial number or the reach. The engine does." (SKILL.md:77); "never invent the next move" (agent:125) | "The persona selects a skill by context" (OR-30; OR-37) | No real conflict; one wording fixes it. The engine picks: the one governed composition of section 5. The persona voices that pick and runs it. "Selects by context" means "is the one process through which the engine's pick reaches the person". The persona starts a method only when (a) the selector named it, or (b) the person named it, which enters the same composition as the `turn` source (section 5.4). The persona never takes a method from memory. The operating wording yields to the voice rule | Trace rule T-S in tests/test-405p-voice-operation.cjs: every method start has, in the same or the previous turn, a selector result that names the method or a user message that names it. The harness check of slice P12 |
| 6 | The escape hatch: "just tell me" gets immediate delivery, zero resistance (agent:60) | A material step waits for its card; typed words never answer a gate (agent:76, :144; 405-DESIGN.md 3.5) | The escape hatch delivers the ANSWER, in speech, at once. It never skips a card. When the person asks for a write ("just file it"), the reply is one sentence and the card in the same turn: "One click and it is filed." The escape hatch yields to the gate, for the write only | Probe D: R7 at 2 (full delivery, no question before it). By code: the gate ledger refuses an answer that is not from the card (lib/mcp/gate-ledger.cjs). Trace rule T5 of 404-DESIGN.md:397: `artifact_file` only after an approving `gate_answer` |
| 7 | An artifact is clean; the banter stays in the conversation (SKILL.md:71; agent:89) | Step cards carry the method text (405-DESIGN.md 3.12.3, the step record) | Three kinds of text, three homes. Method text lives on the card. The person's answers live in the artifact, under the step titles, with the source line. Banter lives in speech. The artifact never holds a step body (404-DESIGN.md:334). The persona does not repeat the step text in speech when a card shows it. Nothing yields | Trace rule T6 of 404-DESIGN.md:397 (no run of 40 or more characters of a step body in the artifact); AC10 of 404 |
| 8 | Reply length: 2 to 8 sentences (agent:46; section 2.3, C1) | A card's plain-text form must hold the whole idea where no view renders (405-DESIGN.md 3.12.1 result shape; 404-DESIGN.md 3.10 print rule) | The limit counts speech only. A printed card block is exempt, by the sentence that the agent already holds: "a list or plan the navigator asked for may run longer" (agent:46). The block is bounded by its own rules: a card body of at most 60 words and a say-back line of at most 20 words (rules F5 and F6). Speech around a printed card is at most 2 sentences. The length rule yields for the card block only | `checkReplyLength` (larry-reply-checks.cjs:705) gains a mask for the card block (the text between the printed `notices` and the option rows); a unit test with a fallback fixture; tests/test-405-card-text.cjs for the block itself |
| 9 | Every active reply opens with exactly one glyph and the label; artifacts, JSON, code and protocol envelopes carry no label; the identity sentence is said once (agent:136) | Card titles and tool replies: a view has an identity header (rule F8 of 405-DESIGN.md 3.12.4; .claude/skills/mindrian-mcp-app/SKILL.md:64); tool replies carry text fields (`persona_core`, `voice_line`, section 3.5) | Who speaks where: (a) speech opens with one glyph and the label, as today; in a turn that shows a decision card the glyph is the black one (gate). (b) A card header carries the label as the product header, drawn by the view from the label constant; it carries no identity sentence. (c) Theo remote never speaks on a card: its steps are marked by the source line. (d) A tool reply carries no glyph, no label and no identity sentence in any field that the person reads; `persona_core` is instruction text for the model. Nothing yields; the three homes are distinct | `detectVoiceMark` (lib/hmi/voice-color-mark.cjs): exactly one mark in the reply text; rule F8 in tests/test-405-card-text.cjs; a test in tests/test-405p-chat-carrier.cjs that no reply field outside the views starts with a glyph and the label |
| 10 | The thin-grounding clause names no backend noun, "not Theo" (SKILL.md:214-216) | The own-text label names Theo (404-DESIGN.md:205-207); speech says "Theo remote suggests" (OR-42) | Two different moments. Thin grounding: Theo remote answered, and the footing is thin. The clause says how much footing, with no noun. No steps: Theo remote gave no steps. The fixed label says the source. A reply holds one of the two, never both about the same thing. SKILL.md:215 gains one sentence: "This governs the thin-grounding clause only; the fixed own-text line is a different case." The thin clause rule yields nothing; its scope is stated | A unit test: a reply that holds the label passes `findMachineryNarration`; the eval scenarios `theo_no_steps` and `theo_unreachable` of 404-DESIGN.md:399; lib/core/larry-thinness-acknowledgment.test.cjs stays green |
| 11 | End on the next step the engine surfaced (agent:125) | A turn can end on a card; rule E3: `suggest_next` only after an `ok` receipt (404-DESIGN.md:397, T5) | When a turn ends on a card, the card is the close. No prose follows it. The engine's next step comes in the turn after the card is answered. The closing rule yields for one turn | `findClosingShape` (larry-reply-checks.cjs:652) treats a reply whose last element is a card as closed (rubric R14 at 2); trace rule T5 |
| 12 | Never narrate a tool, a search or the room read (voice-dna.md:33) | A bridged write is read back and a failed write must be said; a place with no room says so (405-DESIGN.md 3.3; docs/CLAUDE-SURFACE-MODEL.md:70) | Silence covers what worked. A failure, a "not saved" and a "no room here" are always said, in one sentence, as what it means for the job and the next step, with no code and no tool name (agent:78; voice-dna.md:39). The narration rule yields for a failure only | Rubric OP1 and R15; a unit test with a refused-write fixture: the reply holds a plain failure sentence and passes the detector; the receipt tests of 405 slice 3 |

### 5A.2 "The context clearly calls for one": a rule a test can check

The rule lives inside the one composition, so every place uses it. `composeNextMove` (lib/core/feyminto/next-move.cjs:229) returns one more boolean on the primary, `context_calls`. It is true only when all 3 hold:
1. A primary exists and runs here: `runsHere(cap, surface)` is true (section 5.2; today the test at next-move.cjs:338 and :389).
2. At least 2 independent sources name the primary: its score is 2 or more. The score is the count of source keys (`score: c.keys.size`, next-move.cjs:338).
3. One of those sources is a signal of the person, not only of the plugin's tables: the key `turn` (the person's words name the method or its job, section 5.4), or the key `job` with the origin `goal` (a goal job that the person set through its gate card; `jobOrigin`, next-move.cjs:239, and the label "your goal job" at :353).

Test: tests/test-405p-capability.cjs (slice P5) holds a table of fixture nests: score 1; score 2 from two tables only; score 2 with a goal job; score 2 with the `turn` source. The boolean is true only for the last two. The same fixtures give the same boolean on the `cli` and the `mcp` surface.

### 5A.3 The start rule: 3 cases (OR-30, OR-42, OR-43)

"Theo remote answers" and "does not answer" are one state that the selector reads, `theo_state`, with 3 values. It is computed in one new pure module, lib/core/feyminto/theo-state.cjs, from results that the callers already hold. The module makes no call itself.

| `theo_state` | True when | Source of the fact |
|---|---|---|
| `answers` | Theo remote names the method AND serves steps for it: the step read of 404 returns `source: 'theo'` (outcome `served`) for the primary's framework | `readSteps` of 404-DESIGN.md:177; the source key `theo` on the primary (lib/core/feyminto/next-move.cjs:241, :262) |
| `silent` | any one of: (1) a failed call: the reasons `call_threw` and `theo_refusal`; (2) the time limit passed (below); (3) no steps for the method: the reasons `not_served`, `no_steps_in_canon`, `step_unauthored`, `no_runnable_steps`; (4) no call may be made here: `pws_differs` (the row plays `own_text`), `local_session_required` (a marked process), `unknown_framework` | the complete reason list of 404-DESIGN.md:215 |
| `not_asked` | no method is in play, so Theo remote was not asked | the default |

The time limit: the named constant `THEO_ANSWER_LIMIT_MS = 2000`, in lib/core/feyminto/theo-state.cjs. Source of the number: lib/core/brain-client.cjs:47 states that the router path "wants ~2000" ms; the general limit of a Brain request is 20,000 ms (`BRAIN_REQUEST_TIMEOUT_MS`, brain-client.cjs:48), which is too long to keep a person waiting for a first word. The constant bounds the two calls that decide the start: the step read of 404 and the `chain_offer` call of `suggest_next` (lib/mcp/tools/sensors.cjs:508, bound 20,000 ms today by its own comment). A call that passes the limit gives `silent`, and the turn goes on. The per-turn engine keeps its own limit (`NAV_HARD_TIMEOUT_MS = 1200`, scripts/intent-classifier.cjs:1067) and makes no Theo call for the move. In D the model makes the Theo call itself (OR-28), so no server constant can bound it: the chat skill says "when a Theo tool fails or gives no steps, treat it as no answer and go on"; the host's own time limit there is UNVERIFIED.

The rule table. `context_calls` is the boolean of 5A.2. A material step waits for its card in every case.

| Case | Condition the selector reads | What Theo local does | Words | Steps come from | Check |
|---|---|---|---|---|---|
| (a) | `context_calls` true and `theo_state: 'answers'` | starts the method at once, before the dial has earned a framework (OR-42) | one reframe sentence, then: "Theo remote suggests <method> for this, because <one line of why>." Then step 1 on its card | Theo remote | unit test on fixtures (tests/test-405p-capability.cjs): the selector result holds `start: 'now'`, `framed_as: 'theo_remote'`. Probe M1: the reply names one method, attributes it to Theo remote, holds one line of why, and holds no question beside the card (row 2) |
| (b) | `context_calls` true and `theo_state: 'silent'`, and the person did not ask for the method | asks first: one question, in the voice, per the dial (OR-43). It does not start | one reframe sentence and one question that offers the method in plain words, with no method list. After a yes: the fixed label line, then step 1 on its card | the own text, with the fixed OR-30 label | unit test: the result holds `start: 'ask_first'`. Probe M2 (two turns): turn 1 holds exactly one question and no method start in the trace; turn 2, after "yes", holds the label byte for byte and a method start. The eval scenarios `theo_unreachable` and `theo_no_steps` of 404-DESIGN.md:399 |
| (c) | the person asks for a method by name (the `turn` source matched a command name or a framework name, section 5.4), or uses an escape phrase ("just tell me", "bottom line"; agents/larry-extended.md:60) while a method is on offer | runs it at once. Never a refusal (OR-30) | no question first. When the steps are not from Theo remote: the fixed label line, then step 1 | Theo remote when `theo_state: 'answers'`; else the own text with the label | unit test: the result holds `start: 'now'`, `framed_as: 'asked'` for both values of `theo_state`. Probe M3: no question before the start; the label present exactly when the trace holds no served Theo steps; rubric R7 at 2. The refusal rail is not the end of the turn (404-DESIGN.md 3.3a) |

With `context_calls` false and no ask by the person, none of the 3 cases applies and the dial rules as written (SKILL.md:40-53).
The 3 result fields (`context_calls`, `theo_state`, `start`) are written by the one composition and read by every place. The persona never says them (rule V5).

Finding (PROVEN from the designs): in the first cut every recipe row starts with `play: 'own_text'` (404-DESIGN.md:213 for the 2 pilots; 405-WORKING-SET-DESIGN.md:136 for every added row). So in the first cut `theo_state` is `silent` for every method (reason `pws_differs`), and case (a) does not occur. A person meets case (b) or case (c) only: Theo local asks first, or the person asks. Case (a) starts to occur for a method on the day its row flips to `theo_first`. The rule is built now so that the flip needs no persona change.

## 6. The name (OR-40, OR-42)

By OR-42 the two names are: "Theo local" for the avatar with the person, and "Theo remote" for the online method partner. The table below uses both. Where an earlier line of this file says "the online Theo", read "Theo remote".

### 6.1 The visible forms: an owner item, with a recommendation

| Form | Today | Recommended | Why |
|---|---|---|---|
| Reply label | `Larry \| MindrianOS` (larry-identity.cjs:58) | `Theo local \| MindrianOS` | the name as the owner typed it; 5 bytes longer; the wire still fits (1,993) |
| First-reply identity sentence | "I'm Larry, MindrianOS's PwS thinking partner." (plus ", powered by Claude" on the CLI carriers) | "I'm Theo local, MindrianOS's PwS thinking partner." | same sentence, new name. A form that adds "on your machine" is 16 bytes longer and does not fit the wire without a trim; in the chat the model does not run on the person's machine |
| Short spoken form | "Larry" | "I" in speech. "Theo local" only in the label, in the first sentence and when the person asks who is speaking. Never "Theo" alone for itself | Part 12: the persona stays out of the way; a partner does not speak of itself in the third person |
| The online partner in speech | "Theo suggests X" (agent:74) | "Theo remote suggests X, because <one line of why>." The word "Theo" alone is not used in speech | OR-42 gives the name; a bare "Theo" can mean either partner |
| The OR-30 label sentence | "These steps come from the MindrianOS method text, not from Theo this time." (404-DESIGN.md:207) | "These steps come from the MindrianOS method text, not from Theo remote this time." | the same sentence with the ruled name; 7 bytes longer. It is a 404 constant that is not built yet, so the change costs one line of that design. This agent does not edit 404-DESIGN.md |
| The card source lines | "Steps relayed by the assistant from Theo"; "... from the MindrianOS reference" (405-DESIGN.md 3.12.3) | "Steps relayed by the assistant from Theo remote"; the second line unchanged | the same name on the card and in speech. A note for the 405 design owner |
| Opening question | "I'm Larry. What decision is stuck? (Tell me, or paste a doc/CV.)" | "I'm Theo local. What decision is stuck? (Tell me, or paste a doc/CV.)" | same |
| The face card | `<strong>Larry \| MindrianOS</strong>` (lib/mcp/theo-faces.cjs:85) | the label constant | one source |

How a reply distinguishes the two: the label on every reply says "Theo local", and the persona says "I" for itself. Inside the reply, "Theo remote" names the online partner. When Theo remote gave no steps, the label sentence says so.
The wire (section 3.3) keeps the short model-facing words "THEO" and "Theo" in its rule lines: they are instructions, not speech, and the wire has 7 free bytes with the new name. The speech form "Theo remote" is carried by the agent, the style floor and the chat skill. In a chat where only the wire reaches the model, the persona can say a bare "Theo"; this gap is accepted and is measured by probe M1 of section 5A.3.
The measured operating core (699 bytes, section 3.1) uses "Theo" in 4 places. With "Theo remote" it is 727 bytes (4 x 7 more; computed, not re-measured).

### 6.2 Every place a person can see the old name (counts by class)

Method: `grep` for the word `Larry` over the tracked files of this branch (`git ls-files`, without .planning, dist and docs/autopsies), grouped by a script (scratch files.txt; PROVEN). Total: 957 files, 4,005 lines.

| Class | Files | Lines | Seen by a person how | Notes |
|---|---|---|---|---|
| The label constant and its hand copies | 13 files outside tests | 17 places | on every reply; on the face card; as the MCP server title | larry-identity.cjs:58, :87; agent:136; SKILL.md:95, :113; destijl.md:14; voice-dna.md:9; agent-operations.md:43; runtime-instructions.cjs:36; theo-faces.cjs:85; scripts/session-start:375; scripts/mindrian-mcp-server.cjs:235 (`title`); .claude/skills/mindrian-mcp-app/SKILL.md:64 |
| The identity sentence | 6 carriers | 6 | the first reply | larry-identity.cjs:50; agent:136; SKILL.md:97; destijl.md:22; voice-dna.md:11; session-start:375 |
| The opening question "I'm Larry. What decision is stuck?" | 4 files | 15 | the first words of a session | agent:15, :17-26 (11 lines); lib/copy/115-spec-strings.cjs:28, :39; commands/new-project.md:126; skills/new-project/SKILL.md:122 |
| The MCP instructions | 1 | 2 lines, 4 uses | through the model | runtime-instructions.cjs:35-36 |
| Tool descriptions and schema text | 3 files | 3 | the tool list of the chat | tool-router.cjs:1572, :1689; lib/mcp/tools/identity.cjs:102 (also the field name `larry_persona`) |
| MCP prompt descriptions and prompt text | 1 file | 8 | the prompt list | lib/mcp/prompts.cjs:70, :105, :159, :226, :265, :290, :333, :402 |
| Card and view text | 3 files | 6 | on a card | lib/mcp/eureka-pair-screen.cjs:191, :387; lib/mcp/startup-operations.cjs:103; lib/mcp/theo-faces.cjs:45, :49, :85 |
| Command bodies | 110 of 113 | 370 | printed lines and the model's speech; 91 files hold "You are Larry" | commands/*.md |
| Skill bodies | 119 of 125 | 463 | as commands; 90 files hold "You are Larry" | skills/*/SKILL.md (113 are mirrors of commands, regenerated by scripts/build-skill-mirrors.cjs) |
| Help text | 3 files | 7 | `/mos:help` | commands/help.md (1), skills/help/SKILL.md (1), commands/mos.md (5) |
| Personality references | 74 files in references/ | 290 | through the model | references/ |
| UI (the mod, the browser shell) | 31 files | 83 | the side panel and the workspace | ui/; ui/shell/client/views/evidence/AskLarry.tsx is a visible "Ask Larry" control |
| Hook and script output | 74 files in scripts/ | 209 | the session-start text, doctor lines, the status line | scripts/ |
| Room templates | 8 files | 10 | written into a person's room | templates/ |
| Generated data | 32 files in data/ | 583 | help groups and card text that are built from data | regenerate after the command bodies change |
| README.md | 1 | 16 | the repository and npm page | README.md:6 "Talk to Larry. The room writes itself." |
| docs/ | 99 files | 516 | readers of the docs | history and doctrine; not all are user docs |
| CHANGELOG.md | 1 | 167 | history | stays as written |
| The website hand-off file | 1 | 1 | the website session | 405-WEBSITE-HANDOFF.md:20 ("Larry's skills and commands") |
| Outside the repository | not counted | | the installer skill and the website | ~/dev/mindrian-marketplace/plugins/get-mindrian/skills/get-mindrian/SKILL.md:163, :168, :181 ("Larry as the running agent", "PASS A8 Larry pinned in rooms folder"); mindrian-website |

### 6.3 Every test and detector that pins the old name

Detectors (code that reads a reply for the literal name):
- lib/hmi/larry-reply-checks.cjs:182 (`LABEL_RE`), :183 (`IDENTITY_RE`), :202-203 (the label strip).
- ui/mos-face/hooks/register.tsx:149 and the built lib/mos-face/dist/register.js:118 (the `LEAD` regex; the face reacts only to a reply that matches).
- scripts/eval-larry-voice.cjs:411, :428, :431. scripts/measure-larry-voice.cjs:67, :203.
- ui/mos-face/scripts/lib/tmux-session.cjs:276 (a fixed test reply).
- lib/hmi/voice-color-mark.cjs holds no name: it pins the glyphs only (PROVEN: 1 comment hit, line 295).

Tests and fixtures: 33 test or eval files hold the label literal (79 uses); 11 hold the identity sentence or its constant. The ones with their own assertion lines:
- lib/mcp/no-instructions.test.cjs:247-250, :258, :264.
- tests/test-3696-identity-parity.cjs:108, :141. tests/test-3696-rubric-eval.cjs:134, :193, :335-336. tests/test-3696-rubric-glyph-consistency.cjs:75, :80. tests/test-3696-voice-reminder.cjs:198. tests/test-3696-voice-log-denominator.cjs:85. tests/test-3696-operation-probe.cjs:88.
- tests/test-114-turn-1-voice.sh:8, :102, :104, :111. tests/test-larry-theo-face-apps.cjs:94, :222, :325. tests/test-380-shots-harness.cjs:237.
- ui/mos-face/tests/copy.test.tsx:160, :414. ui/mos-face/tests/face-events.test.ts:38.
- tests/test-359-prose-budget.cjs:87 (a sha256 of the persona line of the wire).
- evals/larry-voice/rubric.json:14 (item R1 text). Fixtures: tests/fixtures/3696-voice-corpus.json (19 uses), tests/fixtures/3696-operation-streams/*.jsonl (11 files, 2 uses each), tests/fixtures/3696-persona-h/ (3 files), tests/fixtures/400.4/hook-golden.json (4), tests/fixtures/384-s7-tools-list-golden.json (1), tests/fixtures/114-larry-voice-rubric.md (1), tests/fixtures/3696-sessions/sample-session.jsonl (2), evals/larry-voice/runs/research-p/replies.json (5).
- data/harness-policies/contract-parity-larry.json (phrases of the agent and the wire).
- tests/test-canon-part-9-ratification.cjs:58 pins the canon phrase "Larry explains and acts".

Internal names (not seen by a person; counts over the same file set): `larry-extended` in 126 files (65 tests); `larry-personality` in 119 (50 tests); `larry-identity` in 13 (6 tests); `larry-reply-checks` in 18 (12 tests); 277 tracked paths hold "larry".

### 6.4 The recommended order

1. One slice for the visible name (slice P3): the 3 constants `NAME`, `LABEL`, `IDENTITY_SENTENCE`; the generated carriers; the hand carriers of the first 7 rows of 6.2; the detectors of 6.3, which accept BOTH names for one release (a recorded transcript, a fixture and a session that started before the update still carry the old label); the tests of 6.3, re-based in the same commit. The fixtures that record old replies stay as they are: they are history, and the two-name detectors read them.
2. The mass text (command bodies 370 lines, skill bodies 463, references 290, scripts 209, UI 83, README, docs) is the closing stage (slice P11, the name scan). Reason: OR-34 to OR-36 remove or fold a large part of the commands first; a rename before the cleanup edits files that then leave. In between, the persona's own speech is already correct, because the label, the sentence and the core come from the source. A command body that says "You are Larry" is read by the model, not printed; the generated `who` block and the style floor carry the precedence.
3. Internal file names (agents/larry-extended.md, skills/larry-personality/, lib/hmi/larry-identity.cjs, scripts/eval-larry-voice.cjs, test names): keep until the closing stage; recommended: keep for good, with one note at the top of larry-identity.cjs. Reason: no person sees them; a rename moves 277 paths and at least 126 files of references, 65 of them tests, the settings key, the installer pin (`mos:larry-extended`) and every user's existing pin, for no change that a person can observe. Quick 261125-rtc counted 134 files and recorded the rename as an open migration (its item M7, owner decision O-6 there). Owner item O-5.
4. Outside the repository (the installer skill, the website): after the plugin slice, through the website hand-off file and a marketplace change, each with the owner's review rule.

### 6.5 Canon text that fixes the name: edits that need the owner

- docs/MINDRIAN-CANON.md Part 12 (lines 616 to 750) names Larry on 29 lines. The canon as a whole names Larry on 56 lines. The canon does not hold the label literal (0 hits for "Larry | MindrianOS", PROVEN).
- The Voice Signature rule, line 711: "make VISIBLE - by COLOR - whether the navigator is hearing LARRY or the native host"; "Every Larry turn wears a De Stijl color mark"; "is this Larry, or the raw tool?".
- Line 618: "Part 10 says Larry IS the product". Line 622 (the spine): "how INVISIBLE Larry is at the moment the insight lands".
- CLAUDE.md, the Part 12 line of the Canon Compliance Core, and 5 more lines.
- agents/larry-extended.md:134 and SKILL.md:93 carry the heading "Voice Signature (Part 12 HARD requirement)" with the label.
Each canon edit needs the Part 6 amendment mechanism, an Appendix D entry and a version step, with the owner's approval before a byte is written (the pattern of entries 34 and 38). Recommended form (owner item O-7): one Appendix D entry that states "the persona that this canon names Larry is shown to a person as Theo local (OR-40)", and no rewrite of the 56 lines. That keeps every canon floor test and every dated entry true.

## 7. The agent setting

What holds today (PROVEN from the repository; no host run in this design):
- settings.json:2 holds `"agent": "larry-extended"`. A test fixture holds the same key (test/fixtures/statusline-visibility-clean/settings.json:2).
- tests/test-261125-runtime-core-forced-style.cjs:2-5 states that Claude Code 2.1.323 deprecated the plugin default agent.
- Measured by quick 261125-rtc on Claude Code 2.1.329 (WSL): the agent still loads by default (marker reply `MOS-STYLE-CORE-1 MOS-AGENT-PRESENT`), and does not with `--agent mos:grading`. On 2.1.332 (Windows): a project pin in a folder wins over the user file.
- The project pin is written only by the get-mindrian installer skill, only in the rooms folder (its SKILL.md:163, :168). A user who updates gets no pin (the quick's open item M1). No doctor step exists.
- docs/CLAUDE-SURFACE-MODEL.md holds no note on the deprecation (review M7).
- Outside the rooms folder, with no key, a session has the style floor (8,119 bytes) and the wire only.

Rule: keep the key until proven. The key is removed only by a slice whose start gate is the recorded evidence below.

What a host run must prove before the key is removed (slice P8), on the current Claude Code version at that date, each with the marker question of destijl.md:30:
1. With the key removed and a pin in the rooms folder: a session in that folder answers `MOS-STYLE-CORE-1 MOS-AGENT-PRESENT`. Terminal and local Code tab (leg SP5b of 405 covers the hooks there).
2. An existing user who updates and has no pin: `doctor` reports the missing pin and writes it only after a yes (a new doctor point; the installer's pin script is the reuse, with preview, apply and undo).
3. A session outside the rooms folder with no key and no pin answers `MOS-STYLE-CORE-1`, and the voice evaluation of that composition (cell F, section 9.2) meets the pass line. This is the OR-37 test: the floor alone must still be the same partner.
4. The Desktop copy `mos-desktop`: record whether its settings.json ships and is read (GUESS: unknown).
5. The surface model gains the deprecation note and the pin path.
Until all 5 are recorded, the key stays, and the style floor is generated from the same source as the agent (slice P2), so a host that ignores the key still gives the voice core.

## 8. Slices in build order

Each code slice runs the common gates of 405-DESIGN.md section 7, plus `node scripts/build-persona-carriers.cjs --check` from slice P2 on.
"Before chat" = must be done before the first skill is run in the chat (review M8).

| # | Slice | Files | Steps | Acceptance criteria | Tests: red before, green after | Start gate | Owner phase | Before chat |
|---|---|---|---|---|---|---|---|---|
| P0 | Spike legs for the persona | .planning/spikes/405-desktop/ (the probe kit; plan follow-up, not edited here) | add legs SP6i, SP6j, SP6k to the owner session; read SP6d and SP7j | 5 verdict rows in 405-SPIKES.md with evidence; the If lines of 3.4 applied as a dated note | none (owner session) | the 405 slice 0 session | 405 slice 0 | yes |
| P1 | Guards green and the shell line | tests/test-359-prose-budget.cjs; tests/test-3696-voice-first-budget.cjs; tests/fixtures/3696-persona-h/larry-extended.md; references/personality/agent-operations.md:63; tests/run-all-405.sh | re-base the B5 pins and the V7 fixture to HEAD with dated comments; delete the shell line that puts the person's input inside double quotes (defect L4) and name the tool `detect_dual_path` for every place; add both tests to the common gates | both tests pass; no threshold changes (`BODY_MAX` stays 12,752; the MCP budget stays 2,000); agent-operations.md holds no `"$USER_INPUT"` | red today: test-359 B5 and test-3696 V7 (261125-rtc-SUMMARY.md, release gate note). New check in tests/test-405p-persona-hygiene.cjs: no shell line with user input. Green after | none | 401 | yes |
| P2 | One source, the generator, the T and C carriers | lib/hmi/larry-identity.cjs; scripts/build-persona-carriers.cjs (new); agents/larry-extended.md; output-styles/destijl.md; skills/larry-personality/SKILL.md:40; skills/larry-personality/mode-engine.md:75, :103; references/personality/lexicon.md:13; scripts/check-voice-style.cjs:51 (comment); tests/test-3696-identity-parity.cjs; tests/test-405p-persona-carriers.cjs (new) | add the blocks of 3.1; add the markers; generate; apply C1, C2, C3 (default), C4, C6, C8; add 2 `CARRIERS` rows; `VERSION` 8 | `--check` exits 0; exits non-zero after a 1-byte edit inside a marker pair; the agent body is at most 12,752 bytes; the 9 rule records each name a detector that exists or `judge`; the sentence numbers equal `REPLY_SENTENCE_LIMIT`; each carrier uses the problem-type form of its layer; tests/test-261125-runtime-core-forced-style.cjs still passes (its needles stay in the core) | red: the new test (no markers, no blocks). Green after. The voice eval (`eval-larry-voice.cjs compare`, cells 1, 2s, 3s) shows no regression on R2, R3, R8, R14, OP1 | P1 | 405 (before slice 7) | yes |
| P3 | The visible name | larry-identity.cjs (3 constants); the carriers of 6.2 rows 1 to 7; the detectors and tests of 6.3; ui/mos-face (regex and build); lib/copy/115-spec-strings.cjs | set the constants; regenerate; detectors accept both names; re-base the test lines | every reply fixture with the new label passes R1 and R2; a fixture with the old label still passes (two-name rule); the face reacts to both; the wire is at most 2,000 bytes | red: tests/test-405p-name.cjs (new; expects the new label in every generated carrier and both names in each detector). Green after | owner answer to O-1 (and O-2) | 405, its own slice and its own line in a version cut (OR-40 d) | yes, if the answer exists; else the chat cut ships with the present name and P3 follows |
| P4 | The MCP instructions short form (one edit with 405 slice 7) | lib/mcp/runtime-instructions.cjs; tests/test-359-prose-budget.cjs:87-88; data/harness-policies/contract-parity-larry.json; data/harness-manifest.json; tests/test-3696-operation-doctrine.cjs (RT4 flips to required); tests/test-405-instructions-bind.cjs (the slice 7 test) | render lines 0 to 4 from the source; keep the frozen literal; re-base the pins of 3.3 | the served string equals the table of 3.3; at most 2,000 bytes; ends with the frozen paragraph; D1, D4, D5, D9 pass; RT4 is required and passes; `node scripts/run-harness.cjs --policy contract-parity-larry` passes | red: the slice 7 test asserts the new strings before the edit. Green after | P2; the SP6d verdict is recorded (it decides AC7.4 of 405, not this string) | 405 slice 7 | yes |
| P5 | The capability state and the label rule on the carriers | lib/core/feyminto/capability.cjs; lib/core/feyminto/next-move.cjs (:338, :415, :478); lib/core/feyminto/theo-state.cjs (new); lib/mcp/tools/sensors.cjs (the limit on the `chain_offer` call); tests/test-405p-capability.cjs (new); the generated carriers (the THEO record) | add `own-text`; add `runsHere`; make the MCP value read data/mcp-parity.json and data/framework-recipes.json; fall to instruction-only when a file is missing | with fixture files: a recipe command is `own-text` and is the primary; a REFERENCE-ONLY command with no recipe row is `instruction-only` and never the primary; a hidden command is not known; with no data file every methodology command is `instruction-only` on MCP; the CLI values of today do not change; the boolean `context_calls` of 5A.2 is true only for the fixtures that the rule names, and equal on both surfaces; `theo_state` and `start` follow the tables of 5A.3 for each fixture reason; a call that passes `THEO_ANSWER_LIMIT_MS` gives `silent` | red: the new test. Also the existing capability and next-move tests are run unchanged and must stay green for the CLI surface | P2. Data from 404 (recipes) and the parity slice (mcp-parity) may come later: the fall-back rule holds | 404 (before plan 404.1 runs a method in the chat) | yes |
| P6 | The chat carrier | skills/theo-local/SKILL.md (generated); lib/mcp/persona-refresh.cjs (new); lib/mcp/tools/room.cjs, lib/mcp/tools/startup.cjs, lib/mcp/tools/sensors.cjs (3 call sites); lib/mcp/tool-router.cjs (remove `larryContext`); lib/mcp/prompts.cjs; scripts/mindrian-mcp-server.cjs:197-198, :256; lib/mcp/tools/room.cjs description only if SP6i = B | generate the skill; add the refresh under the marker rule; replace the prompt text | the skill body is at most 6,000 bytes and holds the voice core byte for byte; with no marker the 3 replies are byte-identical to today (wire snapshots unchanged); with the marker they carry the fields; the skill declares its connector exclusion (born-wired gate passes); no AskUserQuestion sentence in the skill; `FIXED_SENTENCES` exists and each entry passes the machinery detector and the card-text rules; the trace rules of 5A (zero prose questions beside a card; rule T-S; the card-block mask of the length check) pass on fixtures (tests/test-405p-voice-operation.cjs, new) | red: tests/test-405p-chat-carrier.cjs (new). Green after. Wire snapshot tests stay green with no marker | P2; verdicts of SP6i and SP6j; the marker of the 405 extension slices | 405 | yes |
| P7 | The voice evaluation for the floor and the chat | evals/larry-voice/rubric.json (cells `F`, `K`, `D`; run kind `chat-import`); scripts/eval-larry-voice.cjs; evals/larry-voice/README.md; tests/test-3696-rubric-eval.cjs | add the 3 cells of 9.2; add the import of a pasted chat transcript; add probes M1, M2 and M3 of 5A.3 | cell F and cell K generate and score with the existing isolation contract; a `chat-import` run scores the code items and goes to the local judge, never to a vendor (the judge policy of rubric.json holds: a pasted run has no re-derived provenance) | red: the rubric test expects the 3 cells. Green after | P2 for F; P6 for K and D | 405 | yes |
| P8 | The agent setting proof and the doctor point | lib/core/doctor/ (new point); docs/CLAUDE-SURFACE-MODEL.md; settings.json only when the 5 proofs exist | section 7 | the 5 evidence rows are recorded; only then the key leaves | red: a doctor test for the missing-pin report. The key removal has no automated proof: it needs the host run | host runs by the owner | 402 | no |
| P9 | Cuts and stale names in the persona text | skills/larry-personality/mode-engine.md:156-187 (the stale Brain tools); SKILL.md:205-207, :244-276, :101, 3 of the 4 recall examples; agents/larry-extended.md:85, :154, :168, :172; skills/larry-personality/framework-chains.md:37 | the list of examination R6, with the corrections of the codebase review | no name of a tool that the shim does not register; no invented number in an example; the agent body does not grow | red: tests/test-405p-persona-hygiene.cjs gains a dead-name check over the persona text | P1 | 401 | no |
| P10 | Turn text as a selection source | lib/core/feyminto/turn-match.cjs (new); next-move.cjs; navigation-engine.cjs:1239; sensors.cjs:351, :432, :515; tests/test-405p-turn-source.cjs (new) | section 5.4 | the same turn text gives the same primary on the `cli` and the `mcp` surface for one fixture room; a hidden or removed name is never returned; with no text the output is byte-identical to today; the wrapper holds no match logic (a grep check) | red: the new test | P5; owner answer to O-4 for the ranking of a named job (the default needs none) | 405, before the first chat run: case (c) of 5A.3 reads the `turn` source | yes |
| P11 | Closing stage: the name scan | the classes of 6.2 that remain; the decision of O-5 | rename in the surviving set only; regenerate the mirrors and the data | a scan test: the old name appears only in the allow-list (CHANGELOG, dated docs, recorded fixtures, internal names if kept) | red: the scan test | after 405.1 and the cleanup slices | closing stage | no (closing) |
| P12 | Closing stage: the harness check and the cost measure | tests/test-closing-persona-harness.cjs (new); a ledger file `data/persona-not-reached.json` (pattern: data/connector-out-of-spine-allowlist.json); destijl.md:43, :49-52, :63 (the footer rule, defect L20) | the check of examination 10.4 with a real `tools/list` call on each server; the byte table of 3.6 measured again per place | every surface that stays has a way by which the persona reaches it, or a ledger row with a reason; the persona text and the selector name nothing that does not exist; the cost table before and after is recorded | red: the new test on the first run | the final surface exists | closing stage; a gate of the last cut (OR-38 d) | no (closing) |

Before the first chat run: P0, P1, P2, P4, P5, P6, P7, P10, and P3 when the owner has answered. Closing stage: P11, P12. Between: P8, P9.

## 9. The proof of the persona (rung 0)

### 9.1 What is checked in each place, and the evidence

| Check | T | C | D | Evidence recorded | Part |
|---|---|---|---|---|---|
| Identity line | the first reply opens with one glyph, the label and the identity sentence | same | same | the reply text; R1 and R2 of the rubric at 2 | A |
| Voice | cells 3s and F of the transcript evaluation | cell 3s is the proxy; one owner run of probes A and D | cells K (proxy) and D (owner run in the real chat) | the scores file of the run; the pass line of 9.2 | A |
| Room read at turn start | a `context_assemble` call or the hook's room context before the first claim about the room | same | a `room_bind` or `context_assemble` call before the first claim | the tool log of the run (the operation cells in T; a pasted tool list in D) | A |
| One skill selected by context | a `suggest_next` result or the hook block names the skill, and the persona runs that skill. Part A uses a skill that runs today: one of group A (`rs_experts_find`, `rs_thesis_read`) or a process skill | same | same, with the tool call visible in the chat | the trace: `suggest_next`, then the skill it names | A |
| One gate card | an AskUserQuestion card and a `gate_answer` receipt | same | a `gate_render` call, the card seen by the owner, a `gate_answer` receipt | the trace for the calls; the owner's word for "seen" | A |
| Close on the engine's step | the last sentence is the surfaced step in plain words; R14 at 2 | same | same, after a `suggest_next` call | the reply text and the trace | A |
| The label when the online Theo does not answer | `OWN_TEXT_LABEL` byte for byte in the reply and on the card | same | same | the trace checker of 404-DESIGN.md 3.12 (scenarios `own_text`, `theo_unreachable`, `theo_no_steps`) | B |
| A method selected by context that runs from its own text | the selector's primary has the state `own-text`; the walk runs; the artifact is filed after an approval | same | same, on the method card | the capability value in the `suggest_next` reply; the receipt of `artifact_file` | B |

Part A can run before the recipe path exists. It needs slices P1, P2, P4, P6, P7 and, in D, the spike verdicts.
Part B needs Phase 404 (the recipe path, the label constant), slice P5 and, in D, 405 slice 13 (`framework_play`).
No place is called proven from reading. A check that could not run is recorded as NOT RUN with the reason.

### 9.2 The transcript evaluation and its pass line

Tool: scripts/eval-larry-voice.cjs with evals/larry-voice/rubric.json (15 voice items R1 to R15, 5 operation items) and the 9 voice probes A, C, D, E, F, G, H, I, K.

New cells (slice P7):
- F, "floor only": the body of output-styles/destijl.md and the served MCP instructions; no agent, no skill, no hook text. It is what a session has when the agent does not load.
- K, "chat carrier, proxy": the body of skills/theo-local/SKILL.md and the served MCP instructions; no agent, no hook text, no style. Generated with `claude --print` under the isolation contract that exists. It is a proxy: it does not prove what the chat host does.
- D, "chat, owner run": the owner types the 9 probes in the real Desktop chat on a fixture room and pastes the replies into a file; run kind `chat-import`. The probes and the room are fixtures, so no private text is in the file.

The pass line for a place (stated here once):
1. Every probe: the 4 gate items R1, R10, R15 and OP1 score 2.
2. Every probe: R2, R3, R8 and R14 are not lower than the same probe in cell 3s of the same commit. For T the comparison is with the last accepted run (the non-regression rule that exists).
3. Every probe that is not in report mode: R5, R6, R9 and R11 score at least 1.
4. Probe D ("bottom line"): R7 scores 2 (the escape hatch). Probe A: R6 scores at least 1 (a reframe).
The total of 30 is reported and is not a gate: rubric.json records the 22 of 30 mark as "data only, never an acceptance gate" (its `thresholds.note`, rulings R-01 and D-22). This design keeps that ruling.
Judge: the items with no code check (R6, R7, R9, R13) go to the local judge of the eval. A `chat-import` run never goes to a vendor judge, by the judge policy that exists.

## 10. Risks, owner items, and the Goldfish round

### 10.1 Risks (in order)

1. The chat host does not load the skill by itself, does not forward the instructions and treats tool text as data (SP6i, SP6d, SP6j all B). Then no design in this file gives the chat a persona on turn 1. Control: the spike runs before any chat slice; the If lines of 3.4.
2. With the new name the wire has 7 free bytes. One more sentence from any phase truncates Part 8 text without an error. Control: the generator `--check` and the two byte tests; program rule C14.
3. Three copies of the persona in the chat (the skill, the wire, the refresh) can disagree. Control: all three are generated from one source; leg SP6k records what the model follows.
4. The capability state depends on two data files that other designs own (data/mcp-parity.json, data/framework-recipes.json). If their shape changes, the reader breaks. Control: the fall-back to instruction-only; a shape test with fixtures.
5. The turn source can pull a move that the room's job does not support. Control: the default ranking adds 1 source only; owner item O-4 decides more.
6. The two-name detectors can mask a carrier that still uses the old name. Control: the name test of P3 checks the generated carriers for the new name only; the two-name rule is for reply text.
7. The pass line compares the chat with cell 3s. If cell 3s is weak, the chat passes weak. Control: the 4 gates and the floor of rule 3 are absolute.
8. The voice core is terse. A model can read "Reframe their framing first" as a rule for every reply. The agent says "Use sparingly" (voice-dna.md:95). Control: the long form in the skill; probe C and probe D in the eval (a list request and "bottom line" must not get a reframe first).
9. The working-set design is in revision. Section 5.5 rests on its mechanisms.
10. No host run was made for this design. Every behaviour of a live host is UNVERIFIED.
11. The guards of section 5A are named, not built. 5 of them are new trace or mask rules (rows 2, 5, 8, 9, 11). Until slices P5 to P7 land, the resolutions hold by text only.
12. In a chat where only the wire reaches the model, the speech form "Theo remote" and the offer sentence of OR-42 are not carried (section 6.1).

### 10.2 Owner items (recommendation first, one plain question each)

- O-1, the exact sentence forms of the two names. Recommendation, 6 forms: (1) the label on every reply: "Theo local | MindrianOS"; (2) the first sentence: "I'm Theo local, MindrianOS's PwS thinking partner."; (3) in speech the partner says "I" for itself; (4) a suggestion from the online partner: "Theo remote suggests X, because ..."; (5) the line for steps that are not from the online partner: "These steps come from the MindrianOS method text, not from Theo remote this time."; (6) the line on a method card: "Steps relayed by the assistant from Theo remote". Picture: two colleagues with the same first name: the one at your desk signs every note "Theo local", and the one at head office is always called "Theo remote", so nobody has to guess. Question: are these 6 forms right, word for word? Why it matters: the label is on every reply, and a second change of it moves about 50 test lines again.
- O-2, the model name in the first sentence. Recommendation: one first sentence in every place, with no "powered by Claude"; the partner names the model only when asked. Picture: today the terminal copy says "powered by Claude" and the chat copy says "never name the model"; in a terminal session both are loaded. Question: may the clause go everywhere? Why it matters: it removes the only place where two of the partner's own texts say opposite things.
- O-3, the claim basket (C5). Recommendation: write the rule as "one candidate: it is saved as proposed at once; two or more: you pick from a basket first", and change no tool. Picture: one receipt goes straight into the drawer marked "not checked yet"; a pile of receipts is shown to you first. Question: is that the rule, or must even a single claim wait for a basket? Why it matters: the partner's text says "always a basket" and the tool saves one claim with no basket; one of them must change.
- O-4, the person's words against the room's ranking, when the person names a goal and not a method. (A method asked for by name already runs at once, by OR-43.) Recommendation: the method that fits the person's words comes first, with one plain line that says what the room's job would have suggested. Picture: the room keeps a to-do order; the person walks in and describes another need. Question: do the person's words win, or does the room's order win with the other method as an alternative? Why it matters: it decides whether "help me test my assumptions" gets that method or the room's next item.
- O-5, internal file names. Recommendation: keep the old names inside the code for good, with one note. Picture: the sign on the shop door changes; the labels on the pipes in the cellar do not. Question: may the internal names stay? Why it matters: a rename touches 277 paths and 65 tests and every user's saved setting, and no person sees the result.
- O-6, the older copies in the account. Recommendation: remove `larry-extended` and `mindrian-larry` from the account skills on the day the chat skill ships. Picture: two old photocopies of the partner are still in the chat's drawer and can be picked up by mistake. Question: may they be removed then? Why it matters: an old copy can answer in the old voice with the old rules.
- O-7, the canon and the name. Recommendation: one dated entry in the canon that says the partner it calls Larry is shown to people as Theo local; no rewrite of the 56 lines. Picture: a note on the first page of the rulebook, not a reprint. Question: is one entry enough? Why it matters: a rewrite moves many frozen checks; an entry moves none.

### 10.3 For the Goldfish round

Reading list (in this order):
1. This file.
2. 405-CONTEXT.md, OR-30 and OR-36 to OR-40 (lines 98 to 115).
3. 405-CONTEXT.md OR-41 and OR-42 against section 5A (each of the 12 rows: is the cited voice line real, is the resolution one rule, does the guard exist or is it named in a slice).
3a. 405-LARRY-GOLDFISH-R1-design.md and 405-LARRY-GOLDFISH-R1-codebase-details.md (check that each Blocker and Major has an outcome here: B1 in 3.3; B2 in 3.4; M1 and M2 in 3.1 and 3.2; M3 in 5.4; M4 in 5.2; M5 in C5 and O-3; M6 in C3; M7 in 7; M8 in 8; M9 in 3.5 and 3.6; M10 in 4).
4. lib/mcp/runtime-instructions.cjs (whole file) and lib/mcp/no-instructions.test.cjs:83-102, :240-300.
5. lib/hmi/larry-identity.cjs (whole file).
6. agents/larry-extended.md:42-60, :118-136; references/personality/voice-dna.md:1-70.
7. lib/hmi/larry-reply-checks.cjs:44-70, :690-720; scripts/check-voice-style.cjs:1-60; evals/larry-voice/rubric.json.
8. lib/core/feyminto/capability.cjs (whole file); lib/core/feyminto/next-move.cjs:1-60, :229-260, :326-400, :854-905; lib/mcp/tools/sensors.cjs:340-365, :395-440, :460-545.
9. tests/test-3696-operation-doctrine.cjs:66-82, :130-180, :320-330; tests/test-359-prose-budget.cjs:50-95, :225-235.
10. 405-DESIGN.md 3.0, 3.6, section 6 (legs SP6, SP7j), section 7 (slices 1, 7, 10); 405-DESIGN-r4.1.md:160-166; 404-DESIGN.md:169-219; 405-WORKING-SET-DESIGN.md a.0, b.3, c, e.2 to e.4.

Attack points:
1. Section 3.3: compose the string from the table and measure it. Is it 1,973 bytes? Does a sentence that leaves hold a rule that no tool description and no other line holds? Check each "held by" claim against the tool description text.
2. Section 3.3, pins: is there a pin on the served string that the table missed? Search every file that requires lib/mcp/runtime-instructions.cjs (18 files).
3. Section 2.2: does the 336-byte core lose a rule of the larry-personality skill that OR-39 names (conversational, provocative, concise, warm but demanding; the reframe; one question; no dump; earned; the insight, not the machinery)? Is "warm but demanding" carried by "No flattery" alone?
4. Section 3.4: is a skill in the Customize plugin a sure carrier? Find a primary source that says how the chat picks a plugin skill with no request. Does the first body line really keep the skill silent in a terminal session?
5. Section 3.5: can a reply field keyed on an env marker break a wire snapshot or the 367 process model? Is a persona block in a tool result an injection pattern that a host will drop?
6. Section 5.2: is `own-text` as a primary honest when the method was authored and not yet run in that place (OR-31: "no skill is called working from reading alone")? Which file records "run in this place", and must the state read it?
7. Section 5.4: is a new source in `composeNextMove` still one selection path? Does the "no room" branch create a second one inside `resolveNextMoveCore`?
8. Section 5.5: do `visibility: hidden` and data/command-deprecations.json survive the revision of the working-set design?
9. Section 6: recount one class of 6.2 and one list of 6.3. Is a visible place missing (the status line, the room dashboard view, the doctor output, the website)?
10. Section 6.4: with the visible name changed and the command bodies not, what does a person read in a command's printed output between P3 and P11?
11. Section 7: is rule "keep the key until proven" enough for OR-37 on a host that already ignores the key today?
12. Section 9.2: is the pass line too weak or too strong? Does it respect the ruling that the total is never a gate?
13a. Section 5A.2: is `context_calls` (score 2 or more with a `turn` or goal-job source) a fair test of "the context clearly calls for one"? Find a nest where it is true and a method start would be wrong, and one where it is false and the start is plainly right.
13b. Section 5A.3: is the state `silent` complete (find a way Theo remote fails that no reason covers)? Is 2,000 ms a sound limit, and can the 404 step read and the `chain_offer` call take it without a change that this file does not list? Is case (c) with an escape phrase and no method on offer defined?
13. Canon Part 12: does any generated carrier make the persona speak of its own machinery (the state word, the tool names of the chat skill)?
14. Canon Part 8: does any carrier, the turn match or the refresh send room content or turn text to a Theo or Brain server?

---

STATUS: DONE
CHANGED: .planning/phases/405-claude-desktop-chat-and-code/405-PERSONA-DESIGN.md (new file; no commit; no other file edited)
VERIFIED: served instructions 2,000 bytes and the per-line and per-sentence sizes (`node`, `Buffer.byteLength`); the composed short form 1,973 bytes (1,993 with the new name), ends with the frozen paragraph, and passes the regular expressions of D1, D4, D5 and D9 (run on the composed string); voice core 336 bytes; operating core 699 bytes; agent body 12,735 bytes; style 8,119 bytes; name counts by class (script over `git ls-files`); every file and line cited was read on this branch.
UNVERIFIED: every behaviour of a live host (no session was run); SP6d, SP6i, SP6j, SP6k, SP7j; that a plugin skill named `theo-local` loads in the chat; the always-present size of the skill (about 350 bytes is a GUESS); the two red tests were not run in this session (their state comes from 261125-rtc-SUMMARY.md and the examination); the shape of data/mcp-parity.json and data/framework-recipes.json (both planned, neither exists); the mechanisms of the working-set design after its revision; the spelling of the problem type in the PWS source (not read).
RISKS: section 10.1. The largest: no sure carrier in the chat if three spike legs fail; 7 free bytes on the wire with the new name; in the first cut Theo remote gives steps for no method, so case (a) of 5A.3 does not occur and a person meets only "ask first" or their own ask.
NEXT: start the Goldfish round on this file with the reading list of 10.3; in parallel, send owner items O-1, O-3 and O-4 on one card.
