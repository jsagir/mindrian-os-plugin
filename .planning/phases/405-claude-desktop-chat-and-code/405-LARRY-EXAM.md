# 405 LARRY EXAM: Larry in the three places (Elephant examination)

Date: 2026-11-27. Branch: work/405-desktop. Method: EGM, Elephant round. Read-only examination.
Rulings that bind this file: OR-30, OR-31, OR-34 to OR-38 (405-CONTEXT.md, lines 98 to 113).
Protocol: /home/jsagi/.claude/protocols/agent-interaction-protocol.md (STE style, fixed report fields).

Marks used in this file:
- PROVEN: the examiner read the file or ran the command.
- GUESS: an inference with no direct evidence.
- UNVERIFIED: a claim that another document makes and that no run in this examination confirmed.

Names of the places:
- T = the terminal (Claude Code CLI).
- C = the Desktop Code tab, local session.
- D = the Desktop chat (cloud process, device bridge to the local MCP servers).

All paths are relative to /home/jsagi/dev/MindrianOS-Plugin-405.

---

## 0. Summary in plain words

Larry is not one text. Larry is 7 carriers that hold overlapping rules: the agent file, 1 skill with 2 side files, 10 reference files, the output style floor, the MCP server instructions, the session-start hook text and the per-turn hook line.
In the terminal all of them can load at the same time. Two of them then give different identity sentences in one session.
In the Desktop chat a person gets at most 2,000 bytes of Larry (the MCP server instructions) and the tool descriptions. Whether the chat forwards those 2,000 bytes is UNVERIFIED (405-RESEARCH.md:60, spike SP6).
The selector (suggest_next) ranks commands from room state. It does not read the words of the turn for the move. It marks 59 commands "runnable" in the chat, and most of those return reference text there.
The refusal rule that OR-30 replaced is still written in Larry's own skill, and the fixed label of OR-30 exists in no file.

---

## 1. What Larry is made of

Sizes: `wc -c` on 2026-11-27 (PROVEN).

| # | Part | Bytes | What it carries | Loads in T | Loads in C | Loads in D |
|---|---|---|---|---|---|---|
| 1 | agents/larry-extended.md | 15,848 (body 12,735 by tests/test-3696-voice-first-budget.cjs) | Identity, voice, cardinal sin, operating invisibly, Theo as partner, calibration, glyph rule, gate rule, room-failure rule, operating policy, persona variants (frontmatter lines 16 to 26) | Yes, when the host applies the plugin default agent or a pin names it. See note A | Same as T (GUESS: the Code tab uses the bundled Claude Code, docs/CLAUDE-SURFACE-MODEL.md:22) | No. Agents are ignored in chat (docs/CLAUDE-SURFACE-MODEL.md:36) |
| 2 | skills/larry-personality/SKILL.md | 25,023 | Ask-Tell dial, three directions of elevation, reach triggers, glyph doctrine, memory honesty, thin-grounding clause, breakthrough voice scaffold | Yes, preloaded by the agent frontmatter `skills:` (agents/larry-extended.md:6-10; line 11 says "skills above inject full content at startup") | Same as T | Only if a plugin skill syncs to the chat. Today the plugin shape is refused (docs/CLAUDE-SURFACE-MODEL.md:45, UNVERIFIED item 11) |
| 3 | skills/larry-personality/mode-engine.md | 8,003 | Dial curve detail, mode patterns, "Brain Calibration" | On demand (a pointer at SKILL.md:280) | Same | Same condition as part 2 |
| 4 | skills/larry-personality/framework-chains.md | 4,921 | Delivery of frameworks per mode and problem type | On demand (SKILL.md:281) | Same | Same condition as part 2 |
| 5 | references/personality/voice-dna.md | 9,546 | Host-neutral identity sentence, voice, operating invisibly, calibration, response length | On demand (agents/larry-extended.md:132). Also inside every MCP prompt (lib/mcp/larry-context.cjs:23, lib/mcp/prompts.cjs:70) | Same | Only through an MCP prompt, if the chat shows MCP prompts (UNVERIFIED) |
| 6 | references/personality/reach-and-dial.md | 31,666 | The reach manual: when to reach, rules 1 to 8, stance, dial render | On demand (agents/larry-extended.md:164) | Same | No |
| 7 | references/personality/agent-operations.md | 9,937 | Post-gate handoff, persona turn 1, dual-path procedure | On demand (agents/larry-extended.md:174) | Same | No |
| 8 | references/personality/memory-and-findings.md | 12,882 | Memory rules, write policy, stamps | On demand | Same | No |
| 9 | references/personality/onboarding.md | 7,719 | Ignite lane pick, job-tied suggestions table | On demand | Same | No |
| 10 | references/personality/lexicon.md | 5,246 | Vocabulary | On demand. Also inside every MCP prompt (lib/mcp/larry-context.cjs:24) | Same | Through an MCP prompt only |
| 11 | references/personality/assessment-philosophy.md | 3,497 | Grading stance | On demand. Also inside every MCP prompt (lib/mcp/larry-context.cjs:25) | Same | Through an MCP prompt only |
| 12 | references/personality/session-start-doctrine.md | 2,956 | UI rules moved out of the session-start text | On demand (scripts/session-start:365, 1730) | Same | No |
| 13 | references/personality/persona-chains.md | 2,731 | Static chains for the case "Brain is unavailable" (lines 4-5) | Read by code (getFrameworkChain, per its own line 5) | Same | No |
| 14 | references/personality/pws-lexicon-full.md | 32,695 | Full lexicon | On demand | Same | No |
| 15 | output-styles/destijl.md | 8,119 | The "Runtime core" floor (lines 16 to 30): identity, room first, job ranks the move, gate rule, Theo rule, say only what ran, close on the engine's step; then the 4 zones for command output | Yes. `force-for-plugin: true` (line 4). Measured on Claude Code 2.1.329: marker reply `MOS-STYLE-CORE-1` (.planning/quick/261125-rtc-runtime-core-and-larry-pin/261125-rtc-SUMMARY.md, "Measured") | GUESS: yes | GUESS: no. An output style is a Claude Code feature and the platform table does not list it for chat (docs/CLAUDE-SURFACE-MODEL.md:32-39) |
| 16 | lib/mcp/runtime-instructions.cjs (served string) | 2,000 exactly (measured: `node -e "...Buffer.byteLength(RUNTIME_INSTRUCTIONS,'utf8')"`) | Identity with no model claim, glyph line, the LOOP, the gate ladder, the Theo line, BOUNDARIES (Part 8) | Yes. PROVEN: this examination session received the text as the instructions of server `plugin:mos:mindrian-os` | Yes (GUESS) | Only if the chat forwards the `instructions` of a bridged server. UNVERIFIED (405-RESEARCH.md:60, 167; spike SP6) |
| 17 | scripts/session-start (hook, SessionStart) | Stable prefix about 1,422 bytes (lines 370 to 376); card-fire doctrine 903 bytes (line 1732); whole context cut to under 9,000 characters (lines 1899 to 1901) | "You are Larry", the identity sentence with the model clause, the glyph rule, room context, the card-fire contract | Yes | Yes (GUESS: hooks.json loads, 405-RESEARCH.md:139) | No. Hooks are ignored in chat |
| 18 | scripts/intent-classifier.cjs (hook, UserPromptSubmit) | Voice reminder 283 bytes (lib/hmi/larry-identity.cjs:87, measured); NAVIGATION DECISION block budget 1,100 bytes (scripts/intent-classifier.cjs:1414), 46 bytes when unchanged (line 1397) | Per-turn voice line; the engine's decision (fire_skill, offer_next_step, next_move, activated_skills, Why) | Yes | Yes (GUESS) | No |
| 19 | Stop hooks: scripts/check-card-fire.cjs, scripts/check-voice-style.cjs, hooks/run-hook.cmd on-stop | No text to the model unless the card gate blocks | Card-fire enforcement (blocks), voice log (never blocks), close-out | Yes | Yes (GUESS) | No |
| 20 | settings.json | 149 | `"agent": "larry-extended"` (line 2) | Deprecated key. See note A | Same | No |
| 21 | .claude-plugin/plugin.json | 728 | Names the two hook files (lines 19-22). It does not name an agent | Yes | Yes | The chat refuses the plugin shape (UNVERIFIED) |
| 22 | lib/hmi/larry-identity.cjs | (code) | The one source of the identity sentence, the label, the glyph list, the per-turn line, the carrier registry (lines 70-84) | Code | Code | Code (renders part 16) |
| 23 | Preloaded with the agent: skills/context-engine (9,939), skills/room-passive (10,163), skills/room-proactive (24,212) | 44,314 | Context budget rules, passive capture, proactive signals | Yes with the agent | Same | Same condition as part 2 |

Note A (PROVEN from repository text, not from a host run in this examination). tests/test-261125-runtime-core-forced-style.cjs:2-5 states that Claude Code 2.1.323 deprecated the plugin default agent. The quick summary measured on 2.1.329 that the agent still loads by default (`MOS-STYLE-CORE-1 MOS-AGENT-PRESENT`) and does not load with `--agent mos:grading`. Open finding M1 of that summary: existing users get no pin when they update. So in T and C the full Larry depends on a deprecated key or on a pin that only the get-mindrian skill writes.

Note B (PROVEN from the session tool list, content not read). The account of this session lists the skills `anthropic-skills:larry-extended` and `anthropic-skills:mindrian-larry`. These are copies of Larry outside this repository. They can load in the chat. No test in this repository reads them. GUESS: they are older than the present agent file.

---

## 2. What Larry is in each place

Cell values: PRESENT (file), WEAKER (how), ABSENT.

| Rule or capability | T (terminal) | C (Code tab, local) | D (Desktop chat) |
|---|---|---|---|
| Identity line | PRESENT, 4 carriers: agent:136, SKILL.md:97, session-start:375, destijl.md:22, all with ", powered by Claude". The MCP instructions give a fifth form with no model clause. Conflict K1 | Same as T | WEAKER: only the MCP form "I'm Larry, MindrianOS's PwS thinking partner." (runtime-instructions.cjs:36), if forwarded |
| Move glyph and label | PRESENT: agent:136, SKILL.md:95-113, per-turn line (larry-identity.cjs:87), style:14 | Same | WEAKER: one line (runtime-instructions.cjs:36). No detector runs |
| Voice: length | PRESENT: agent:46 ("3-8 sentences default. Quick: 2-3"), per-turn line ("2 to 8 sentences") | Same | ABSENT. The instructions hold no length rule |
| Voice: one question | PRESENT: agent:127, per-turn line | Same | ABSENT |
| Voice: no framework dump | PRESENT: agent:56, per-turn line, style:22 | Same | WEAKER: "recommend WHICH framework in WHAT SEQUENCE, never a flat list" (runtime-instructions.cjs:39) |
| Operating invisibly (no tool names, no machinery) | PRESENT: agent:72-79; shadow detector in check-voice-style.cjs | Same | ABSENT |
| Room first: context_assemble at turn start | PRESENT: agent:166, style:23; the session-start hook also loads room context | Same | WEAKER: only at bind, once ("room_bind -> context_assemble -> room_startup", runtime-instructions.cjs:37). No rule for later turns |
| Room first: memory_event each turn | PRESENT: agent:166, SKILL.md:192, style:23 | Same | ABSENT. The instructions do not name memory_event |
| "No room: say once that nothing is remembered" | PRESENT: agent:73, style:23 | Same | ABSENT as a sentence; the LOOP forces room_list first |
| The job ranks the move (suggest_next, goal_job) | PRESENT: style:24; engine block line `next_move:` (intent-classifier.cjs:1346-1362); the agent says only "End on the next step the engine surfaced" (agent:125) and does not name goal_job | Same | WEAKER: "After work pull suggest_next; propose one move" (runtime-instructions.cjs:37). The goal_job rule lives only in the tool reply text (lib/mcp/tools/sensors.cjs:76-101) |
| Gate card rule | PRESENT: AskUserQuestion card (agent:144, style:25); enforced by Stop hook check-card-fire.cjs and PreToolUse hook card-before-answer-hook.cjs | Same (GUESS) | PRESENT, other mechanism: gate_render with its built-in UI, else native elicitation, else the text line "Your call: A or B or What if C" (runtime-instructions.cjs:37). The gate ledger refuses an unknown answer (tool description of gate_answer). No Stop hook |
| Theo through the guarded route | PRESENT: agent:160, style:26; enforced by scripts/part8-egress-guard-hook.cjs (PreToolUse) | Same | WEAKER: "guarded mindrian-brain brain_* tools only when available" (runtime-instructions.cjs:38). The hook does not run. The shim keeps its own guard (GUESS: in scripts/mindrian-brain-mcp-client.cjs; not read in full). Other Theo servers in the account (theo, theo-context, Theo-Claude) have no MindrianOS guard in D |
| "Say only what ran" (calibration, sourced numbers) | PRESENT: agent:93-116, style:27 | Same | WEAKER: "Never invent a Theo result", "State unexecuted or unavailable work honestly", "Instructions returned are not execution" (runtime-instructions.cjs:37-39). No rule on numbers |
| Close on the engine's step | PRESENT: agent:125-126, style:28, per-turn line | Same | WEAKER: "After work pull suggest_next; propose one move" |
| Persona variants | PRESENT: agent frontmatter lines 16-26; procedure in agent-operations.md | Same | ABSENT (destijl.md:18 also says the floor leaves them out) |
| Dual-path first touch | PRESENT as advice: agent:172; tools detect_dual_path and extract_shallow exist | Same | ABSENT in the instructions. The tools exist; nothing tells Larry to call them |
| Post-gate chain handoff | PRESENT as advice: agent:168 | Same | PRESENT by tool: chain_run and gate_answer (runtime-instructions.cjs:35) |
| The stop gate | PRESENT by code: 5 Stop hooks (hooks/hooks.json) | Same (GUESS) | WEAKER: advice "After filing use stop_gate_check" (runtime-instructions.cjs:37) |
| Elevation (three directions), dial | PRESENT: agent:87-89, SKILL.md:55-73 | Same | ABSENT |
| Report mode | PRESENT: agent:138-140 | Same | ABSENT |
| Room create or switch failure rule | PRESENT: agent:148-150 | Same | WEAKER: "first-room birth needs its creation gate" |

What a person in the Desktop chat gets today as "Larry" (PROVEN from the files, delivery UNVERIFIED):
1. Best case: the 2,000-byte instruction string and the tool descriptions. That Larry has a name, a glyph, a room loop, a gate ladder and the Part 8 boundary. He has no voice rules, no memory_event rule, no invisibility rule, no persona, no dial, and no rule for the case that Theo does not answer except "never invent".
2. Worst case: the chat does not forward the instructions. Then the person gets the native assistant with about 76 tools, and no Larry at all.
3. A third Larry is possible: an account skill (Note B) or an MCP prompt that carries voice-dna, lexicon and assessment-philosophy (18,289 bytes, lib/mcp/larry-context.cjs).

---

## 3. Conflicts between the parts

14 conflicts. "Source" names the part that must be the one source.

K1. First-reply identity sentence, two values in one terminal session.
- agents/larry-extended.md:136: "I'm Larry, MindrianOS's PwS thinking partner, powered by Claude."
- lib/mcp/runtime-instructions.cjs:35-36: "never claim Claude or GPT without host evidence" and the sentence with no model clause.
- Both load in T (PROVEN, section 1 part 16). This is by design of lib/hmi/larry-identity.cjs:16-17, but the design assumed the MCP text is read only where no agent is. Source: lib/hmi/larry-identity.cjs. Fix: the MCP text says that its sentence applies when no other Larry text is present.

K2. "Assume no hooks, shell or subagents" (runtime-instructions.cjs:35) against a terminal session that has all three. 405-RESEARCH.md:59 already records it. Source: the surface, not a constant. Fix: same clause as K1.

K3. Glyph meanings, three wordings.
- agent:136: "the frame (a Decision Gate)", "handing over".
- runtime-instructions.cjs:36: "gate", "deliverable".
- SKILL.md:110-111: "gate", "invisibility".
Source: lib/hmi/voice-color-mark.cjs (MARK_GLYPHS) through larry-identity.cjs.

K4. Sentence limits, five values.
- agent:46: "3-8 sentences default. Quick: 2-3."
- larry-identity.cjs:87: "Use 2 to 8 sentences".
- SKILL.md:40 and mode-engine.md:75: "Max 5 sentences" (Investigative).
- mode-engine.md:103 and voice-dna.md:67: "5-15 sentences".
- The measured check uses 8 (scripts/check-voice-style.cjs:48-50).
Source: the agent Voice section. The skill and mode-engine must point to it.

K5. May Larry name Theo.
- agent:74: "Theo is your named partner... Say 'Theo suggests X'".
- SKILL.md:215: "The clause names no backend noun - not Theo, not 'graph'".
OR-30 needs a line that tells the person the steps are not from Theo. Source: the agent. The skill line must change.

K6. Theo does not answer: four different instructions and no label.
- SKILL.md:233-234: "the Brain cannot serve at all and the turn becomes a stated refusal".
- reach-and-dial.md:47: "If Theo is unreachable, Larry answers from local references and claims nothing from Theo."
- runtime-instructions.cjs:38-39: "only when available. Never invent a Theo result" and "if the graph lacks an answer, say so".
- persona-chains.md:4-5: "When Brain is unavailable, getFrameworkChain() reads this file."
OR-30 says: run from own text and say so in one fixed line. Source: a new constant beside the identity constants (section 5).

K7. The gate mechanism.
- agent:144 and style:25: fire the AskUserQuestion card; "never draw the choice as text".
- runtime-instructions.cjs:37: gate_render UI, else elicitation, else a text line.
- agent:144 also says "'type a/b/c' is only for a surface that cannot fire the tool".
In T both texts load. The style floor has no exception for a place with no card tool. Source: one ladder sentence, the MCP form, with the terminal rung first.

K8. When a claim lands.
- agent:166: "A claim lands only as `proposed`, only after a basket."
- The tool claim_write writes one proposed claim with no basket and "renders no gate" (its own description).
In D nothing holds the basket rule. Source: the tool contract; the text must say what the tool does.

K9. How Larry reads the room.
- agent:85: "Read room/ for project context. Reference STATE.md... Read USER.md".
- agent:166: "run `context_assemble` at turn start in a bound room."
The first is the legacy path (a `room/` folder in the working directory). Rooms are registered folders now. Source: line 166.

K10. Naming a framework that the engine did not surface.
- agent:74: "Name a command only as the step to run; never pitch an unused one." agent:125: "never invent the next move."
- agent:154: "By the way, if this is for your venture, we could use [framework] to map this systematically."
Source: lines 74 and 125. Line 154 must go or take its framework from suggest_next.

K11. Numbers.
- agent:93: "Every number you state is sourced or absent."
- framework-chains.md:37 teaches the line "I've seen teams cut both by 40%."
- SKILL.md:46-49 holds dial numbers (0.15, 0.30, 0.55, 0.80) and agent:60 says "never ... show a dial number". SKILL.md:77 says "Larry never picks the dial number... The engine does."
Source: the agent. The example and the curve numbers must go.

K12. When frameworks may be named.
- agent:56: "Earn them after 2-3 exchanges, never on first contact."
- SKILL.md:40: Investigative "Turns 1-3... No framework names". SKILL.md:86: "In turns 1 and 2 ask the ferment-or-locked question".
- runtime-instructions.cjs:39: "recommend WHICH framework in WHAT SEQUENCE" with no turn rule.
- agent:60 then says "Turn numbers are guidance, not a schedule".
Source: the agent sentence of line 60.

K13. Brain tool names.
- agent:160 and style:26: `brain_ask` and `brain_query`.
- runtime-instructions.cjs:38: "mindrian-brain brain_* tools".
- mode-engine.md:164-168: `brain_gap_assess`, `brain_find_patterns`, `brain_framework_chain` (not tools of the shim).
- SKILL.md:205-207: `normalize_framework_name`, `orchestration_readiness` (not tools of the shim; the shim registers 6: brain_ask, brain_query, brain_schema, brain_search, brain_stats, brain_write, scripts/mindrian-brain-mcp-client.cjs).
Source: the shim tool list.

K14. The closing step.
- agent:125: "End on the next step the engine surfaced".
- style:43 (for command output): "Zone 4 (Action Footer): NEVER omitted. 2-3 grounded `/mos:` commands."
OR-36 removes 11 commands and makes "see the room" a thing Larry does by context. The footer rule keeps pushing command names. Source: the engine step. The footer must take its commands from suggest_next or go.

---

## 4. Larry as the selector of skills (OR-30)

### 4.1 The terminal path (PROVEN from code)

1. Hook UserPromptSubmit runs scripts/intent-classifier.cjs (hooks/hooks.json).
2. It resolves the active room and section, reads local memory, and calls lib/core/navigation-engine.cjs decide() with a 1,200 ms limit (intent-classifier.cjs:1047-1067).
3. decide() calls the sensors (lib/core/insight-sensors.cjs dispatchSensors, 23 sensors in SENSOR_REGISTRY, lines 760-802). A sensor emits a reach id from a frozen bank (lines 44, 955), not a command.
4. resolveFireSkill maps the top reach to one of the 10 canonical verbs (navigation-engine.cjs:482-497, 677-701; verbs in navigation-engine-shared.cjs:65-76). Example: context_block gives "Run Methodology".
5. resolveOfferNextStep gives at most one offer or abstains (navigation-engine.cjs:824-845).
6. The selector move comes from lib/core/feyminto/next-move.cjs (composeNextMove, line 229). The block prints `next_move: <command> | <job phrase>` (intent-classifier.cjs:1346-1362).
7. The block is injected as additionalContext: fire_skill, suppress_skills, offer_next_step, next_move, persona_updates, tier_mode, activated_skills, routing_source, Why (intent-classifier.cjs:1317-1389). A repeat block becomes one marker line (line 1397).
8. The per-turn voice line follows (lines 3809-3816).

### 4.2 The chat path (PROVEN from code)

1. Larry must call suggest_next himself (advice, runtime-instructions.cjs:37).
2. suggest_next returns: `suggestion` (the top sensor reach), `next_move` (primary, alternatives, job fields, method_job), `goal_job`, `cause_effect`, `chain_offer` (lib/mcp/tools/sensors.cjs:518-543).
3. next_move comes from the same composeNextMove as the terminal (sensors.cjs:60, 432), with surface 'mcp'.
4. chain_resolve takes framework names and returns a command plan; chain_run runs the safe prefix and halts at a gate (tool descriptions).

### 4.3 What suggest_next can return

Can it reach a methodology command by name? Yes (PROVEN). `next_move.primary.command` is a command name from data/command-registry.json (next-move.cjs:102-106, 381).
The pool of one nest is: the section contract names, the navigator table names, the ledger row names and Theo's names when asked (next-move.cjs:241-266). The job and the open MINTO records only raise a member (line 247).
Measured with a script over the 11 core sections (scratchpad reach.cjs, PROVEN):
- 78 of the 113 registry commands are in at least one nest pool.
- 35 are in no nest pool: admin, agentshield, brain-derive, correct-reference-now, dashboard, deck, diagnostics, dial-memory-refresh, doctor, dogfood-flush, explain-decision, export, feynman-timeline-refresh, file-meeting, heal, hmi-status, ingest-methodology, memory, memory-cortex-reach, models, mva-report, organize, present, publish, reanalyze, room, rooms, session-report, snapshot, speakers, stance, update, vault, visualize, wiki.
- 6 of those 35 can come from the room-level path when a goal job is set and no nest is active (agentshield, dashboard, file-meeting, reanalyze, speakers, stance; an approximation of roomLevelMoveForJob, next-move.cjs:449-456).

### 4.4 The working set (group C, 29 methods) against the selector

Checked with scripts over data/command-registry.json and lib/core/feyminto/capability.cjs (PROVEN).

- 28 of 29 names are registry commands. `value-proposition` is not: the file is commands/value-proposition.md and the registry name is `/mos:validate-proposition` (data/command-registry.json:3493; commands/value-proposition.md:2-3 records it as intended). The working-set report and the selector use two names for one method.
- 26 of 29 are named by a section contract or the navigator table. `structure-argument` and `pipeline` enter a pool only through the ledger row, which is rebuilt before every cut (command-sources.cjs:9-10). `build-knowledge` and `discover` are in one of the two authored sources.
- Capability marker for the chat surface: 25 of 29 are "runnable"; 4 are "instruction-only" (mullins, discover, diffusion, validate-proposition). An instruction-only command can only be an alternative (next-move.cjs:22).
- The marker "runnable" for the chat means "the command is routed in lib/mcp/tool-router.cjs" (capability.cjs:8-11). It does not mean "the method runs". The command examination classes 23 of the 29 as REFERENCE-ONLY in the chat and 4 as NO ROUTE (EXAM-GOLDFISH-working-set.md, group C). So the selector tells the chat Larry that `diagnose` is "runnable here (CLI and Desktop)" (measured label) while the route returns reference text.

### 4.5 Gaps between "Larry picks a skill by context" and the code

G1. The words of the turn do not select the move. resolveNextMove takes the session, the room and a section (sensors.cjs, resolveNextMove signature); `user_text` goes only to the sensors (buildSensorInputs). A person who says "help me test my assumptions" gets the nest's ranked command, not challenge-assumptions, unless a sensor fires.
G2. No room, no selection. With no bound room or no active nest and no goal job the reply is `no_active_nest` (sensors.cjs:433). First-touch talk has no selector in any place.
G3. Sensors emit reach ids and verbs, not skills. 10 of the 12 names that verbToSkillFamily and resolveFireSkill can print as `fire_skill` are not skill folders (methodology-router, subagent-dispatcher, graph-navigator, red-team, scenario-planner, blue-hat, opportunity-bank, defer, larry-default, soft-systems; checked against skills/). Only beautiful-question and context-engine exist.
G4. The capability marker is wrong for the chat (4.4). OR-30 needs "runs from own text" as a third true state.
G5. The selector emits commands only. It cannot emit one of the 12 skills that are not commands, one of the 17 agents, or one of the 4 pipelines.
G6. The "see the room" and "status" working parts of OR-36 have no context trigger that stays. The one sensor for it (SENS-SHOW, insight-sensors.cjs:776-777) points at the `/mos:show` selector, which OR-34 (b) hides.
G7. One method has two names (value-proposition, validate-proposition).
G8. In the chat the selection runs only when Larry calls the tool. In the terminal it runs on every turn by hook. A chat turn with no call has no selection and no close on the engine's step.
G9. chain_resolve needs exact framework names. The text tells Larry to take them from Theo or from the registry "never from memory" (onboarding.md:30). In the chat with no Theo answer, no tool lists the framework names (GUESS: the 38 names of framework_index in data/command-registry.json reach the model through no tool).
G10. Theo's order can lose to the ledger (next-move.cjs:360-377). That is by design. The reply states why in words. No defect; the Goldfish must know it.

---

## 5. Larry and Theo

### 5.1 Every instruction to call Theo or the Brain

| Where | Tool names | State of the names |
|---|---|---|
| agents/larry-extended.md:74 | none ("Ask Theo for method silently") | n/a |
| agents/larry-extended.md:160 | brain_ask, brain_query | current (shim tools) |
| output-styles/destijl.md:26 | brain_ask, brain_query | current |
| lib/mcp/runtime-instructions.cjs:38-39 | "mindrian-brain brain_* tools" | current, class name |
| skills/larry-personality/SKILL.md:83 | none ("Consult for generic methodology only") | n/a |
| skills/larry-personality/SKILL.md:201-207 | brain_ask, normalize_framework_name, orchestration_readiness | 2 of 3 are not shim tools (they are tools of the Theo server) |
| skills/larry-personality/SKILL.md:242 | pointer: references/brain/sprout-split-route.md | file exists |
| skills/larry-personality/mode-engine.md:164-168 | brain_gap_assess, brain_find_patterns, brain_framework_chain | stale: no such tool on the shim |
| references/personality/reach-and-dial.md:28, 40, 47 | reach id `brain_consult` | a reach id, not a tool; correct use |
| references/personality/reach-and-dial.md:51 | "the brain-connector skill" | skill exists |
| references/personality/memory-and-findings.md:127 | says the shim exposes no find_connections | consistent |
| lib/mcp/tools/sensors.cjs:497-511 | chainOfferForReach (code makes one Brain call inside suggest_next) | code path; the chat Larry triggers it without knowing |

### 5.2 What the text tells Larry when Theo does not answer

- Refuse: SKILL.md:197 ("Honest refusal everywhere"), SKILL.md:233-234 ("the turn becomes a stated refusal"). CLAUDE.md:25 ("A keyless or unreachable session gets an honest refusal"). .claude/includes/decisions.md rows 1, 5 and 8.
- Answer from local text, claim nothing: reach-and-dial.md:47.
- Say so: runtime-instructions.cjs:39 ("if the graph lacks an answer, say so").
- Use a static file silently: persona-chains.md:4-5; mode-engine.md:187 ("Without Brain connected, the static curve operates exactly as defined above").
- Nothing: the agent body and the style floor hold no rule for this case.
- No part holds the fixed label of OR-30.

### 5.3 Sentences that state the old refusal rule (list before any edit, OR-30 (d))

1. skills/larry-personality/SKILL.md:197: "This finishes wiring Decision #8 ('Honest refusal everywhere', ...)".
2. skills/larry-personality/SKILL.md:233-234: "the visible refusal rail in `lib/core/refusal-messaging.cjs` (that is the HARD case, where the Brain cannot serve at all and the turn becomes a stated refusal)".
3. CLAUDE.md:25: "A keyless or unreachable session gets an honest refusal, never a silent imitation."
4. .claude/includes/decisions.md row 1: "a keyless session gets an [honest refusal]" (line 5, cut in the read).
5. .claude/includes/decisions.md row 5: "a keyless session gets an honest refusal, never a silent local substitute."
6. .claude/includes/decisions.md row 8: "no surface conceals a failure or serves methodology the graph did not give."
7. docs/CLAUDE-SURFACE-MODEL.md:13 and :70 cite decision 8 for "no room". That use is about the room, not about Theo. It stays.
8. Code that holds the rule: lib/core/refusal-messaging.cjs (5 refusal kinds, line 116; larryRefusalLine) and the shim that uses it. Tests: tests/test-250-refusal-shapes.cjs (named at refusal-messaging.cjs:78). UNVERIFIED: the full list of tests that pin the refusal; this examination did not search all tests.

### 5.4 What must change for OR-30

1. One constant, the fixed label, beside the identity constants in lib/hmi/larry-identity.cjs (reuse of the one-source pattern, Canon Part 7). The owner approves the wording.
2. One rule line on every carrier, rendered or parity-checked: "When Theo gives steps, use them. When Theo does not answer or has no steps, run the method from its own text and say the label line."
3. The refusal rail stays for what it is: an honest report that the Theo call failed. The turn does not end there. larryRefusalLine gains the next move "run from own text".
4. SKILL.md:215 changes: the label names Theo.
5. The stale names of 5.1 go.
6. Part 8 stays as written. No carrier may loosen it.

---

## 6. Honesty and enforcement

| Rule | Holds by | File | Exists in D |
|---|---|---|---|
| Part 8: no room content to Theo | Code: PreToolUse hook; GUESS: also a guard inside the shim | scripts/part8-egress-guard-hook.cjs; scripts/mindrian-brain-mcp-client.cjs | Hook: no. Shim guard: yes if the shim is the route |
| Theo reply sanitizing | Code: PostToolUse hook | scripts/brain-response-sanitize-hook.cjs | No |
| A gate fires a card | Code: Stop hook that blocks and re-prompts | scripts/check-card-fire.cjs:12-16 | No |
| A gate answer comes from the card | Code: PreToolUse hook on gate_answer; the gate ledger | scripts/card-before-answer-hook.cjs; lib/mcp/gate-ledger.cjs | Hook: no. Ledger: yes |
| Web credential guard | Code: PreToolUse hook | scripts/web-credential-guard-hook.cjs | No |
| Write scope | Code: PreToolUse hook on Write and Edit | hooks/run-hook.cmd write-scope-check | No (the chat writes through tools, not Write) |
| Glyph and label open the reply | Measured, log only, never blocks | scripts/check-voice-style.cjs:16-18; lib/hmi/voice-color-mark.cjs | No |
| No em dash | Measured, log only | scripts/check-voice-style.cjs | No |
| Reply length, framework dump, machinery words | Measured, shadow log | scripts/check-voice-style.cjs:36-50; lib/hmi/larry-reply-checks.cjs | No |
| Identity sentence equal on carriers | Test | tests/test-3696-identity-parity.cjs (pass on 2026-11-27) | n/a (build time) |
| MCP instructions size and frozen BOUNDARIES | Test | lib/mcp/no-instructions.test.cjs (18 pass) | n/a (build time) |
| Runtime core in the style | Test, text only | tests/test-261125-runtime-core-forced-style.cjs (7 pass) | n/a |
| Larry prose budget | Test, RED | tests/test-359-prose-budget.cjs: 2 of 18 fail (B5) | n/a |
| Agent voice-first budget | Test, RED | tests/test-3696-voice-first-budget.cjs: V7 fails (frontmatter changed) | n/a |
| One question, 3 to 8 sentences | Advice plus the shadow log | agent:46, 127 | Advice absent |
| Sourced numbers, calibration | Advice ("Holds by: advice", agent:116) | agent:93-116 | Advice absent |
| context_assemble and memory_event each turn | Advice. In T the hooks load context without Larry | agent:166 | Advice absent |
| Close on the engine's step | Advice; the hook supplies the step each turn | agent:125; intent-classifier.cjs | Advice only, and the step exists only after a call |
| Claim lands as proposed | Code | claim_write tool, lib/core/navigation (writeClaimNode) | Yes |
| Room birth through the gate | Code | room_create tool | Yes |
| Stop close-out (state persist, memory lifecycle) | Code: Stop hooks | hooks/hooks.json Stop | Only when Larry calls stop_gate_check |

Summary: in D every check that reads the reply text is absent. What remains in D is what the server itself refuses: the gate ledger, the proposed-only claim, the room creation gate, the registered-room bind, and the shim guard.

---

## 7. Cost

Measured with `wc -c` and `node -e` (PROVEN). Token counts were not measured.

Per session, T and C, when the agent loads:
- Agent file: 15,848 bytes.
- 4 preloaded skills: 25,023 + 9,939 + 10,163 + 24,212 = 69,337 bytes (GUESS: full content loads, from agent line 11).
- Output style: 8,119 bytes.
- MCP server instructions: 2,000 bytes.
- Session-start context: up to 9,000 characters by the cut (scripts/session-start:1899-1901); the Larry prefix is about 1,422 bytes and the card doctrine 903 bytes.
- Sum of Larry text: about 104,000 bytes before tool descriptions.
- Not measured: the tool descriptions of 76 room tools and 6 Brain tools (both servers set `alwaysLoad: true`, .mcp.json); the output of the 8 other SessionStart hooks.

Per session, T and C, when the agent does not load: 8,119 (style) + 2,000 (instructions) + session-start context. The skill then loads only if the host matches its description.

Per turn, T and C:
- Voice line: 283 bytes (budget 300, larry-identity.cjs:91).
- NAVIGATION DECISION block: at most 1,100 bytes by budget (intent-classifier.cjs:1414); 46 bytes when unchanged.
- Not measured: the conditional output of admin-command-gate, first-install-router, brain-derivation-drain, jtbd-update and auto-explore-drain; the binding gate block.

Per session, D:
- 2,000 bytes if the instructions are forwarded (UNVERIFIED), else 0.
- Tool descriptions: not measured.
- Per turn from hooks: 0.
- Per pull: the suggest_next reply (not measured; it carries goal_job text of several hundred bytes, sensors.cjs:76-101).
- Per MCP prompt, if used: 18,289 bytes of voice-dna, lexicon and assessment-philosophy plus the room state.

Text that costs bytes and that no place needs at load (cut candidates, section 9): the Breakthrough Voice Scaffold (SKILL.md:244-276, the auditor enforces it in code); the 4 worked examples of "No fake recall" (SKILL.md:160-186); the ANSI history paragraph (SKILL.md:101); room-proactive at 24,212 bytes is the largest preloaded part and was not examined here.

---

## 8. Defects, sorted by harm to a person

| # | Defect | File and line | Place | Smallest fix |
|---|---|---|---|---|
| L1 | The selector marks a method "runnable here (CLI and Desktop)" when the chat route returns reference text. The tool description says "Larry guides you through the selected framework and files results". A person is told a method ran or can run when it cannot | lib/core/feyminto/capability.cjs:8-11; lib/mcp/tool-router.cjs:1572 | D | A third marker value for the chat ("runs from own text" or "not in the chat"), fed by the working-set list; correct the description |
| L2 | The chat Larry is 2,000 bytes with no voice rules, no memory_event, no invisibility, no persona; delivery of even that text is UNVERIFIED | lib/mcp/runtime-instructions.cjs:35-39; 405-RESEARCH.md:60 | D | A core Larry block that reaches the model in a tool result (room_startup reply) and in a chat skill; run spike SP6 |
| L3 | The refusal rule is still the written rule; the OR-30 label exists nowhere. Larry in D will refuse or will answer with no label | skills/larry-personality/SKILL.md:197, 233-234; CLAUDE.md:25; runtime-instructions.cjs:38 | T, C, D | One label constant; one rule line on each carrier (section 5.4) |
| L4 | The procedure tells Larry to put the person's first input inside a shell command in double quotes. A pasted document with `$(...)` or a backtick runs as a command | references/personality/agent-operations.md:63 (`... "$USER_INPUT"`) | T, C | Delete the shell line; use the tool detect_dual_path in every place (it exists, lib/mcp/tools/dual-path.cjs) |
| L5 | Two identity rules in one terminal session: "powered by Claude" and "never claim Claude" | agents/larry-extended.md:136; lib/mcp/runtime-instructions.cjs:35-36 | T, C | The MCP sentence applies only where no other Larry text is present (K1, K2) |
| L6 | The full Larry in the terminal hangs on a deprecated settings key; users who update get no pin | settings.json:2; 261125-rtc-SUMMARY.md, open item M1 | T, C | The doctor step that the summary says is owed; the style floor generated from the same source as the agent |
| L7 | In the chat no rule makes Larry record a turn. A room worked in the chat gets no Experience log | runtime-instructions.cjs:37 (no memory_event) | D | The server records the event on each write tool call, or the core block names it |
| L8 | Stale tool names. Larry is told to read tools that do not exist | skills/larry-personality/mode-engine.md:164-168; SKILL.md:205-207 | T, C | Delete the "Brain Calibration" section; reword the thin-grounding trigger to the shim's own fields |
| L9 | Legacy room path in the agent body | agents/larry-extended.md:85 | T, C | Replace by the line 166 rule; one sentence |
| L10 | The agent names library functions as if Larry can call them | agents/larry-extended.md:168 (runChain), :172 (dual-path-detector.cjs) | T, C | Name the tools chain_run and detect_dual_path |
| L11 | `fire_skill:` in the per-turn block prints names that are not skills (10 of 12) | lib/core/navigation-engine.cjs:741-755, 677-701; scripts/intent-classifier.cjs:1343 | T, C | Print the verb as `move_verb:`; keep `fire_skill:` only for a real skill name |
| L12 | Theo may and may not be named (K5) | SKILL.md:215 against agent:74 | T, C | Change SKILL.md:215 |
| L13 | The agent tells Larry to nudge a framework from memory (K10) | agents/larry-extended.md:154 | T, C | Delete the sentence or bind it to suggest_next |
| L14 | An example teaches an invented statistic (K11) | skills/larry-personality/framework-chains.md:37 | T, C | Replace "40%" by a placeholder with a source note |
| L15 | Two guard tests on Larry's text are red on this branch, so a change to his text is not gated | tests/test-359-prose-budget.cjs (B5, 2 fail); tests/test-3696-voice-first-budget.cjs (V7) | build | Update the baselines in the slice that next edits Larry's text; make both tests part of the common gates |
| L16 | The gate text names the AskUserQuestion card with no exception; the floor says "never draw the choice as text" (K7) | output-styles/destijl.md:25; SKILL.md:89 | D if the skill syncs; T | One ladder sentence from one source |
| L17 | The router takes a `larryContext` argument and never reads it; the prompts inject 18,289 bytes of older voice text | lib/mcp/tool-router.cjs:1016; lib/mcp/prompts.cjs:70, 96 | D | Remove the dead argument; the prompts inject the core block |
| L18 | Five sentence limits (K4) | section 3 | T, C | One number in the agent; pointers elsewhere |
| L19 | Copies of Larry outside the repository (account skills) | Note B | D | The owner removes or replaces them when the chat package ships |
| L20 | The Zone 4 footer rule pushes `/mos:` names on every command output, 11 of which OR-36 removes | output-styles/destijl.md:43, 49-52, 63 | T, C | Rewrite at the closing stage (OR-38) |

---

## 9. Verdict and recommendations

Verdict: Larry works as designed only in the terminal, and only while a deprecated key or a pin loads the agent. In the Code tab the same is a GUESS. In the Desktop chat Larry is a short instruction text with no enforcement of his voice and no true selector state. The parts conflict in 14 places. OR-30 is not yet in any carrier.

The smallest set of changes:

| # | Recommendation | Mechanism per place (reuse, Canon Part 7) | Owner phase | Needs from the owner |
|---|---|---|---|---|
| R1 | One source for Larry's core rules. Grow lib/hmi/larry-identity.cjs from "identity" to "core": identity, glyph line, 4 voice rules, room first, the job ranks the move, the gate ladder, the Theo rule with the OR-30 label, say only what ran, close on the engine's step. About 1,500 bytes | T and C: the agent body and the style floor hold the block, checked by the parity test (extend tests/test-3696-identity-parity.cjs and the CARRIERS registry). D: the same block rendered into the MCP instructions (short form) and returned as a field of the room_startup and room_bind replies | 405 (slice 7, "Instructions and room_bind context"); a new phase 405.1 if the slice is full | Approve the core text. Rule on K1: may the chat Larry name Claude |
| R2 | A chat Larry skill. One skill file generated from the same source, shipped in the chat-facing package (docs/CLAUDE-SURFACE-MODEL.md, design rule 3) | D: a skill plus the bridged server. T and C: not needed | 405 | Approve that the chat package holds a Larry skill; decide on the account skills of Note B |
| R3 | The OR-30 label and rule, and the edit of the 6 refusal sentences of section 5.3 | The constant in larry-identity.cjs; refusal-messaging.cjs gains the next move "run from own text" | 404 (recipes), with the canon edit in a named slice | Approve the one fixed label sentence |
| R4 | A true capability state for the chat, and the turn text as a selector input. Still one governed path: suggest_next, decide, resolver | capability.cjs gets the state from the recipe-ready list; resolveNextMove passes user_text to a name match over framework_index and job sentences of data/command-registry.json | 404 for the state; 405 for the match | Rule: may the words of the turn outrank the nest ledger |
| R5 | Server-side floor for the chat: record the turn event on each write tool call; return the engine step in the reply of every write tool (the router header already promises "Suggested Next", tool-router.cjs:21-22) | D: tool results. No hook needed | 402 (lighter runtime) or 405 | None |
| R6 | Cuts from Larry's text | Delete: mode-engine.md:156-187; SKILL.md:244-276 (pointer to the auditor stays); SKILL.md:101; 3 of the 4 recall examples; agent:85, :154; the lib names of agent:168, :172; agent-operations.md:63; dial numbers of SKILL.md:46-49; framework-chains.md:37 number | 401 (hygiene and cheap context cuts) | None; the owner sees the diff |
| R7 | Fix the two red tests and add them to the common gates | tests named in L15 | 401 | None |
| R8 | The terminal load path: the doctor step for the pin; remove the deprecated key after it | scripts and the get-mindrian skill named in 261125-rtc-SUMMARY.md | 402 | Decision O-6 (the rename) stays open; not needed for this step |
| R9 | The closing stage of OR-38: the harness check of section 10.4 | New test plus the existing registries | The closing stage after 405.1 | None now |

What the chat needs that it lacks: a carrier that is sure to reach the model (R1, R2), a true selector state (R4), the label (R3), a recorded turn (R5), and a proof run (spike SP6, then the proof ladder of OR-31 with Larry first, OR-37).

---

## 10. The harness inventory (input for the closing stage, OR-38)

### 10.1 Counts from disk today (2026-11-27)

| Class | Count | Command |
|---|---|---|
| Commands | 113 | `ls commands/*.md \| wc -l` |
| Skills | 125 (113 have the name of a command; 12 do not) | `ls skills/*/SKILL.md \| wc -l`; set difference by a script |
| Agents | 17 | `ls agents/*.md \| wc -l` |
| Pipelines | 4 (PWS_grading, analogy, discovery, thesis) | `ls pipelines/*/CHAIN.md \| wc -l` |
| Room server MCP tools | 76: 49 named in `registerTool` calls, 3 app views (room-dashboard, room-wiki, room-graph, lib/mcp/app-views.cjs), 24 Eureka tools registered from a contract | Static scan of lib/mcp with a regular expression gave 52 names; the Eureka count comes from the tool list of this session (25 names with eureka_critic). UNVERIFIED for this worktree: the session runs the installed plugin, not this branch |
| Brain shim MCP tools | 6 | `grep registerTool scripts/mindrian-brain-mcp-client.cjs` |
| Router commands behind the 9 router tools | 66 (ALL_TOOL_COMMANDS; the file header says 64) | `node -e` on lib/mcp/tool-router.cjs |
| Registry rows | data/command-registry.json 113 commands, 38 framework names; data/mcp-tool-connectors.json 63 rows | `python3 -c` reads |

The 12 skills that are not commands: brain-connector, client-discovery-interview, context-engine, conversation-mode, intelligence-orchestrator, larry-personality, mos-deck-engine, mullins-scaffold, pws-methodology, room-passive, room-proactive, ui-system.

### 10.2 How Larry reaches a member today

| Class | Selection path | Direct mention in Larry's text | Hook | Registry | Members he cannot reach by context |
|---|---|---|---|---|---|
| Commands (113) | suggest_next and decide() through lib/core/feyminto/next-move.cjs | 14 command names in all of his text (section 10.3) | The per-turn block prints `next_move:` in T and C | data/command-registry.json; section contracts; data/section-command-ledger.json; data/section-command-relevance.json | 35 are in no nest pool; 29 by no path at all. 10 examples: deck, export, publish, present, memory, rooms, doctor, vault, update, diagnostics |
| Skills that are not commands (12) | None. 4 are preloaded by the agent frontmatter (larry-personality, context-engine, room-passive, room-proactive). The others load by the host's match on the skill description | brain-connector (reach-and-dial.md:51), ui-system (session-start-doctrine.md:5), conversation-mode (onboarding.md:9) | The block prints `activated_skills:` from the legacy router | None that the selector reads | 8 by context: brain-connector, client-discovery-interview, conversation-mode, intelligence-orchestrator, mos-deck-engine, mullins-scaffold, pws-methodology, ui-system |
| Agents (17, Larry is one) | None. A command file or the host's match on the agent description starts an agent | None of the other 16 is named in his text | None | None | 16 of 16. Examples: grading, investor, research, persona-analyst, opportunity-scanner, framework-runner, brain-query, reverse-salient-agent, grant-reviewer, chain-step-reviewer. In D: all, because agents do not load |
| Pipelines (4) | Through the command `/mos:pipeline` (in a pool only by the ledger) and through chain_resolve with framework names | None | None | lib/core/recipe-maps.cjs reads pipelines/ | 4 of 4 by name. chain_resolve can build the same chain from names |
| Room MCP tools (76) | The host shows the tools; Larry's text names 22 of them (section 10.3) | 22 | In T and C the hooks do the work of several tools (context, stop gate) | data/mcp-tool-connectors.json (63 rows) | 54 are reached only by their own description. 10 examples: room_search, room_artifact, question_read, question_set, claim_read, claim_verify, identity_write, research_run, whitespace_scan, rs_experts_find |
| Brain shim tools (6) | The reach `brain_consult`; text names brain_ask and brain_query | 2 | The Part 8 hook guards all 6 in T and C | lib/mcp/brain-composition-census.cjs | 4 by text: brain_schema, brain_search, brain_stats, brain_write |

### 10.3 Names in Larry's own text

Scan of the agent, the skill folder, the 10 references, the style floor and the MCP instructions with a script (scratchpad names.py, PROVEN).

Names that do not exist today:
- Tools: brain_gap_assess, brain_find_patterns, brain_framework_chain (mode-engine.md:164-168); normalize_framework_name, orchestration_readiness (SKILL.md:205-207; they exist on the Theo server, not on the shim).
- Skill names that the engine prints and that are not skills (not in Larry's text, but in his per-turn block): the 10 names of gap G3.
- Commands: none. All 14 command names in his text exist today: act, auto-explore, doctor, dominant-designs, find-bottlenecks, help, hmi-status, ignite, onboard, room, rooms, stance, status, wiki.
- Paths: none missing.

Names that the rulings OR-34 to OR-36 remove:
- `/mos:hmi-status` (output-styles/destijl.md:63): deleted alias, OR-34 (c). The line also names `/mos:doctor --ui-compliance`, which stays.
- `/mos:status`, `/mos:room`, `/mos:wiki` (output-styles/destijl.md:49, 51, 52): three of the eleven "see the room" commands, OR-36.
- `/mos:auto-explore` (references/personality/memory-and-findings.md:142): the manual command is hidden, OR-34 (b); the text calls it "the manual recovery step".
- "take a snapshot" (references/personality/onboarding.md:50): snapshot leaves, OR-36.
- "deep-grade" (references/personality/lexicon.md:32): merged into grade, OR-34 (d).
- "validate the argument" (references/personality/onboarding.md:39): validate is hidden, OR-34 (e).
- The cold-start menu of the session-start hook names `/mos:new-project` (scripts/session-start:716): merged into ignite, OR-34 (d). The same menu names `/mos:help` and `/mos:diagnose`, which stay.
- SENS-SHOW points at `/mos:show` (lib/core/insight-sensors.cjs:776-777): hidden, OR-34 (b), and removed, OR-36.
- The Zone 4 footer rule (output-styles/destijl.md:43) requires 2 or 3 `/mos:` commands on every command output; after the cleanup the set it draws from is smaller.

### 10.4 The design of the harness check

What the test compares:
1. Set A, the surface on disk: commands/*.md, skills/*/SKILL.md, agents/*.md, pipelines/*/CHAIN.md, the tool names that the two servers register (from a tools/list call on each server in the test, not from a regular expression).
2. Set B, the names Larry can emit: for each core section and each job, the output of composeNextMove and roomLevelMoveForJob for both surfaces; the reach ids of SENSOR_REGISTRY; the verbs and skill names that resolveFireSkill and verbToSkillFamily can return; the chains of curated_chains.
3. Set C, the names in Larry's text: the scan of section 10.3 over the carriers listed in CARRIERS of lib/hmi/larry-identity.cjs plus the references and the style.

Assertions:
- Every member of C is in A (no dead name in his text).
- Every member of B is in A (the selector offers no ghost; next-move.cjs already drops a ghost command, line 336; the check extends it to skill names and tools).
- Every member of A that stays has one of: a path in B, a mention in C, or a row in a ledger "not for Larry" with a reason (OR-38 (b)). The ledger is a new data file; data/connector-out-of-spine-allowlist.json is the pattern to reuse.
- Every command that B marks runnable on the chat surface has a row in the recipe-ready list (closes L1).
- The 14 conflicts of section 3 become parity checks over the core block (R1).

What it can reuse:
- data/command-registry.json (commands, serves_jtbd, framework_index, curated_chains).
- The connector registry of scripts/build-connector-registry.cjs and data/connector-registry.json; data/mcp-tool-connectors.json for the tool rows (63 rows today against 76 tools: the gap is the first finding of the check).
- data/command-deprecations.json for the removed names and their one honest line (OR-34 guard).
- lib/core/feyminto/capability.cjs for the per-surface state.
- tests/test-3696-identity-parity.cjs as the frame for the text checks.

The cost measure, before and after, per place:
- T and C per session: agent bytes, preloaded skill bytes, style bytes, instruction bytes, session-start bytes (sum today about 104,000 bytes, section 7).
- T and C per turn: voice line bytes plus the block bytes (today 283 plus at most 1,100).
- D per session: instruction bytes plus the core block in the first tool reply plus the chat skill bytes (today 2,000 at most).
- All places: the bytes of the tool descriptions from a tools/list call (not measured today).
- tests/test-3696-voice-first-budget.cjs already measures the agent body (12,735 of 12,752 bytes) and the shares; extend it to the other carriers.

---

## 11. For the Goldfish round

Reading list (in this order):
1. This file, sections 2, 3, 4 and 8.
2. agents/larry-extended.md (whole file).
3. lib/mcp/runtime-instructions.cjs (lines 35 to 39).
4. output-styles/destijl.md (lines 16 to 30).
5. skills/larry-personality/SKILL.md (lines 195 to 242).
6. lib/mcp/tools/sensors.cjs (lines 340 to 545) and lib/core/feyminto/next-move.cjs (lines 229 to 400).
7. lib/core/feyminto/capability.cjs (lines 1 to 40).
8. docs/CLAUDE-SURFACE-MODEL.md (the two tables and UNVERIFIED items 1, 2, 11).
9. 405-CONTEXT.md, OR-30 to OR-38.
10. command-exam/EXAM-GOLDFISH-working-set.md, group C.

Attack points:
1. Section 1, Note A: is the agent loaded by default on the current Claude Code? The examiner did not run a host. Run the marker question.
2. Section 2, column D: every cell rests on "the chat forwards the instructions" being unknown. Attack whether a tool-result carrier (R1) is enough, or whether a skill is needed.
3. Section 4.3: the count 78 and 35 comes from a script that reads sourcesForSection. Check whether nextMoveForSection passes the ledger row as ledgerCandidates. If it does not, the pool is 55 and structure-argument and pipeline are unreachable.
4. Section 4.4: the claim that "runnable" on the chat surface is false for 23 methods rests on the command examination, not on a run. Run 2 methods through the `methodology` tool.
5. L4: confirm that the model would interpolate the input. The line is an instruction, not code. The harm depends on the model's choice.
6. K1 and L5: is "powered by Claude" in a terminal session a conflict in practice, or does the agent text win. No run measured it.
7. R4: does a turn-text match create a second selection path, which OR-30 (d) forbids.
8. Section 7: the 69,337 bytes of preloaded skills is a GUESS about how the host loads `skills:`. Measure it.
9. Section 10.1: the tool count 76 mixes a static scan with the installed plugin's list. Run tools/list on this branch.
10. Section 5.3: the list of tests that pin the refusal is not complete.

---

STATUS: DONE
CHANGED: .planning/phases/405-claude-desktop-chat-and-code/405-LARRY-EXAM.md (new file; no commit)
VERIFIED: `wc -c` on all Larry parts; served instructions 2,000 bytes and voice line 283 bytes by `node -e`; 5 tests run (identity parity pass, no-instructions 18 pass, runtime-core 7 pass, prose-budget 2 fail, voice-first-budget V7 fail); selector pool and capability computed by scripts over the repository data (78 in a pool, 35 not; 25 of 29 group C marked runnable for the chat); name scan of Larry's text against disk; counts 113, 125, 17, 4, 6 from disk.
UNVERIFIED: every behaviour of a live host (no session of Larry was run in any place); whether the chat forwards MCP instructions (SP6); whether the Code tab loads the hooks and the style; the room tool count on this branch (76 comes partly from the installed plugin); token costs; the tool description bytes; the content of the two account skills; the full list of tests that pin the refusal rule; the exact room-level reach.
RISKS: The pool count depends on attack point 3. A tracked file, .planning/.mindrian/last-cascade.json, shows a change from a hook of the parent session during this examination; the examiner did not write it. The two red tests were red before this examination (261125-rtc-SUMMARY.md, release gate note).
NEXT: Start the Goldfish round on this file with the reading list and the 10 attack points; run spike SP6 first, because column D depends on it.
