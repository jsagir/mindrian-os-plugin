---
kind: Elephant map (EGM research step; read only; no code change; no git write command). The skeleton document of the program (OR-64)
state: full version (replaces the draft of the same step); it holds the owner inputs up to OR-64, the 2 tags input, and the 2 research files of 2026-11-28; it waits for the Goldfish round
date: 2026-11-28
rulings: "OR-30, OR-37, OR-38, OR-39, OR-41 to OR-44, OR-47, OR-53, OR-56, OR-57, OR-61, OR-62, OR-63, OR-64 (405-CONTEXT.md lines 98 to 140)"
snapshot: "origin/main 88c8306e7 (2.0.0-beta.96 in the files; last tag v2.0.0-beta.95). stage/400.5-405 db8610775. work/401-f1 02a5f2202 (a build session writes there). work/400.2.1-on-stage 6db713969. work/400.5-icm-routed-hooks ff96fdd52. work/405-desktop 904dda072 (it moves)."
marks: "PROVEN = the Elephant read the file or ran the command in this step. CITED = another document says it; the Elephant did not repeat the proof. GUESS = inference. UNKNOWN = searched and not found, or not checked."
trees: "405 tree = $HOME/dev/MindrianOS-Plugin-405 (planning). Stage tree = $HOME/dev/MindrianOS-Plugin-stage (code at db8610775). 4005 tree = $HOME/dev/MindrianOS-Plugin-4005. Code paths are relative to the stage tree. Planning paths are relative to .planning/phases/ of the 405 tree unless a tree is named."
protocol: "$HOME/.claude/protocols/agent-interaction-protocol.md applies."
---

# LARRY-EXTENDED PHASE MAP: the skeleton of MindrianOS

## In plain words (for the owner; the owner asked for the findings Feynman style on 2026-11-28)

Recommendation first: before more of cut 1 is built, repair Larry's 2 broken alarms, then teach the method picker to listen to the person. Both fit cut 1.

The picture: MindrianOS is a building and Larry is its steel frame. Below him are the foundations: the hooks, the room and its graph, the privacy walls. Above him is the penthouse: the voice, the color tag, Theo, the chat, the README. This file walks every floor.

1. Two smoke alarms on Larry's text have dead batteries. Two tests should ring when someone changes his text. Three earlier changes moved the text and nobody reset the tests, so they stay red. One cut 1 plan (404-04) needs them to pass, and no plan repairs them. That plan also trips one alarm itself and is forbidden to reset it. Why it matters: Larry's text can change with no guard.
2. Larry's voice manual is on the shelf, not in his hand. In a terminal session the host does not load the larry-personality skill. This is from the research of Phase 400.1, not from a run of this step. Nobody owns the question "is his voice still right without it". Why it matters: you ruled that the way he talks is critical.
3. The method picker is deaf. It picks the next method from the section of the room, never from your words. You talked about a build and a release, and it offered root cause, grade and timing analysis, because those are the top methods of 3 standard room sections.
4. The tags you added are written on the door and nobody reads them. The problem type and the complexity domain are stored and shown. The picker uses them only behind a switch that is off. No method declares a problem type at all.
5. The color tag is a free guess. The model picks the square. Nothing checks that the color fits the move. In 28 recent replies that ended with a choice line, 26 did not use the black square.
6. One hole is closed: pasted text can no longer land on a shell command line. That fix is on the staging branch, not released.

What to decide (4 short questions, section 12): reset the 2 alarms to today's text; whether "powered by Claude" leaves; whether your words beat the room's order; whether a problem type per method may be ruled from the 2026-10-06 map.

## 0. The answer in 13 lines

0. PROVEN. The problem type and the complexity domain order almost nothing today: the selector reads them only when the decision advisor is on, and it is off by default (lib/core/feyminto/next-move.cjs:879-885). 0 methods declare a problem type; 73 command files declare a domain, all provisional. Section 8.5.
1. PROVEN. Larry is 7 text carriers and 1 selector. In a terminal session the host loads the agent body, the style floor, the MCP instructions, the session-start text and the per-turn line. It does NOT load the larry-personality skill (CITED: 400.1-RESEARCH.md:81-93, host transcripts).
2. PROVEN. 3 guard tests on the Larry text are red on the staging branch: test-359-prose-budget (2 legs B5), test-3696-voice-first-budget (leg V7), test-3696-operation-doctrine (leg RT1). Section 9.
3. PROVEN. Plan 404-04 (IN cut 1) needs 2 of them green (404-04-PLAN.md:210, :250). No cut 1 plan makes them green. Plan F1 keeps V7 red on purpose (401-F1-PLAN-r3.md:504).
4. PROVEN. Plan 404-04 also breaks its own check: it adds 1 sentence to the Larry skill, and leg B5 pins a sha256 of that file (tests/test-359-prose-budget.cjs:127, :221-222); the plan forbids an edit of an existing test (404-04-PLAN.md:151).
5. PROVEN. CUT-1-SCOPE.md section 1.8 says "cut 1 holds none of it today". That is not true: items 3 and 4 are a need of a cut 1 plan.
6. CITED and without an owner. The question "is Larry's voice acceptable without the skill in context" (400.1-RESEARCH.md:319, question 4) was given to "402 or 403". 402 dropped it (402-CONTEXT.md:18). 403 recorded it as unowned (403-RESEARCH.md:159-161). GUESS: this is the "research to larry-extended" of OR-57.
7. PROVEN. The next-move selector reads no word of the person (lib/core/feyminto/next-move.cjs: 0 matches for user text). The 4 methods that the owner saw (root cause, grade, timing analysis, explore trends) are the ledger rows of 3 standard room sections. Section 8.
8. PROVEN. The model chooses the glyph of the label from text. No check tests that the glyph fits the move. Section 7.
9. PROVEN. Defect L4 (the shell line) is closed on the staging branch (commit 08493ce74). 19 of the 20 examination defects are open. Section 5.
10. Cut 1 Larry list (section 6): F1 on the 2 Larry surfaces; the pin repair; 1 change of plan 404-04; the voice research run; the voice mark check (log only) and its evaluation item; the job match of the intent classifier for the terminal and the Code tab. Everything for the chat is cut 2.
11. Plans to write or change (section 10): 3 new plans, 1 design, 2 changed documents.
12. The weakest joints are in section 11 (For the Goldfish).

## 1. The skeleton: 8 layers, bottom to top

A layer gives a guarantee to the layer above it. The guarantee is "the Larry contract at that layer". A plan that changes a file of a layer must keep that contract.

| Layer | Name | What it must guarantee to the layer above (the Larry contract) | Files that carry it (PROVEN to exist in the stage tree) | State of the guarantee today |
|---|---|---|---|---|
| S0 | Boundaries (Canon Part 8, Part 9) | No room content and no word of the person reaches Theo. Only a person confirms a claim. A gate answer comes only from a card. | scripts/part8-egress-guard-hook.cjs; scripts/brain-response-sanitize-hook.cjs; scripts/mindrian-brain-mcp-client.cjs; lib/mcp/gate-ledger.cjs; lib/mcp/tools/claim.cjs; scripts/card-before-answer-hook.cjs | Holds by code in the terminal and the Code tab. In the chat no hook runs: only the gate ledger, the proposed-only claim and the shim guard stay (CITED: 405-LARRY-EXAM.md:316) |
| S1 | The room and its graph | One room for one session. The room is read before speech. A turn is recorded. The room holds the 3 facts that only the person sets: the goal job, the problem type, the complexity domain. | lib/core/resolve-active-room.cjs; lib/core/navigation.cjs; room.db; lib/core/section-registry.cjs (JOB_VOCABULARY); the strategy goal (`nextMoveForGoalJob`, lib/core/feyminto/next-move.cjs:537); lib/core/problem-axes.cjs (`readRoomAxes` :107); lib/core/navigation/cause-effect.cjs; data/cynefin-domains.json | A session with no binding can fall back to the machine-wide room (scripts/intent-classifier.cjs:1210-1230, PROVEN). In the chat no rule records a turn (defect L7). The problem type and the domain are stored and shown, and order almost nothing (section 8.5) |
| S2 | Runtime: hooks, the MCP server, what the host reads | Each carrier text reaches the model, in time, in the shape the host reads. Frontmatter is read in full. One process answers a prompt. | hooks/hooks.json (41 command hooks, 12 events; UserPromptSubmit 6, Stop 5, PROVEN by a count); scripts/session-start; scripts/mindrian-mcp-server.cjs; the frontmatter of 255 surface files | Frontmatter of the agent ends at line 27 for the host today (CITED: 400.1-RESEARCH.md:241). F1 repairs it. 6 prompt processes today; 400.5 makes 1 |
| S3 | The one source of the rules and the carriers by place | The same identity, label, glyph list and rules in each place. A pin test fails when a carrier moves. | lib/hmi/larry-identity.cjs (the source of the identity sentence, the label, the per-turn line; CARRIERS :70-84); agents/larry-extended.md (15,848 bytes); output-styles/destijl.md (8,119); lib/mcp/runtime-instructions.cjs (served string 2,000 bytes); scripts/session-start:370-376; skills/larry-personality/ (25,023 bytes, NOT loaded in the main thread); references/personality/ (10 files, on demand); settings.json:2 (`"agent": "larry-extended"`) | Only the identity sentence has one source. 14 conflicts between carriers (CITED: 405-LARRY-EXAM.md:102-183). 3 pins are red (section 9). The agent key is deprecated by the host (CITED: tests/test-261125-runtime-core-forced-style.cjs:2-5) |
| S4 | Selection: the intent classifier and the next move | One governed path. The move that Larry offers fits the job of the person, the problem type and the complexity domain (the three-part key, section 8.6). The capability mark of a method is true for the place. The person picks. | scripts/intent-classifier.cjs (4,288 lines); lib/core/navigation-engine.cjs (`decide`, :993); lib/core/insight-sensors.cjs (SENSOR_REGISTRY :760-802, 23 sensors); lib/core/feyminto/next-move.cjs (`composeNextMove` :229, `nextMoveForSection` :854); lib/core/feyminto/capability.cjs; lib/mcp/tools/sensors.cjs (`suggest_next`); data/section-command-ledger.json; data/job-vocabulary.json | The move comes from the job of the room section. The words of the person take no part (section 8). The capability mark is wrong for the chat (defect L1) |
| S5 | Gates | A material step waits for a yes on its card. A fork is a card, or one closing line "Your call:". | scripts/check-card-fire.cjs (Stop); scripts/card-before-answer-hook.cjs (PreToolUse); gate_render and gate_answer; the Shape F renderers | Holds by code in the terminal. The card-fire fix (402 slices 1 and 2) is on the staging branch |
| S6 | The method run, with or without Theo | Theo gives steps: use them. Theo is silent: ask, then run from own text with the fixed label. Never an invented Theo result. A helper agent starts clean. | commands/*.md (113); skills/*/SKILL.md (125); agents/*.md (17); lib/core/refusal-messaging.cjs; lib/core/framework-recipe/ (404, not built); the Brain shim | The refusal rule is the written rule. The label constant exists in no file of the staging branch (defect L3) |
| S7 | Penthouse: what the person hears and sees | The voice of larry-personality in each place. The glyph fits the move. The label says MindrianOS. Elevation. Theo as a named partner. The chat. The README. | the Voice section of the agent (agents/larry-extended.md:42-140); skills/larry-personality/SKILL.md; lib/hmi/voice-color-mark.cjs; scripts/check-voice-style.cjs (log only); evals/larry-voice/; README.md | Measured only by a shadow log and an evaluation whose "shipped" cell holds the skills that the host does not load (section 5, defect N2) |

### 1.1 Where each Larry element stands

| Element (OR-64) | Layer of its source | Layers it stands on | Evidence |
|---|---|---|---|
| Identity sentence and label | S3 (lib/hmi/larry-identity.cjs:50-59) | S2 (each carrier must load) | PROVEN |
| Voice mark (glyph) | S3 (lib/hmi/voice-color-mark.cjs:71-118) for the list; S7 for the choice | S2 (the Stop hook that reads the reply); S4 (no move reaches the model as a glyph today) | PROVEN, section 7 |
| The one source of the rules | S3 | S2 | Only the identity has it. The persona design adds the rest (PS-2, PS-6): designed only |
| The carriers by place | S3 | S2 (F1, the hooks, the host's agent key) | PROVEN |
| The intent classifier | S4 | S2 (the prompt hook; 400.5 changes its process), S1 (the room of the session, the goal job) | PROVEN, section 8 |
| Next-move selection | S4 | S1 (room state), S0 (Theo gets a handle only) | PROVEN |
| The method run, with or without Theo | S6 | S4 (selection), S5 (cards), S3 (the rule text must be in a carrier that loads), S0 | PROVEN for the plans; the rule text goes into a carrier that does not load (section 3, joint J3) |
| Memory and claims | S1, S0 | S2 (hooks record the turn in the terminal) | CITED: 405-LARRY-EXAM.md:310-314 |
| Gates | S5 | S2 (2 hooks), S0 (the gate ledger) | PROVEN |

### 1.2 What the official Claude documentation says about the joints

Source: $HOME/dev/MindrianOS-Plugin-405/.planning/LARRY-OFFICIAL-DOCS-RESEARCH.md (9 points, each with its page; written by the main session from a documentation agent's report). Mark "CITED (docs)": the Elephant read that file, not the pages. The repository facts in the third column are PROVEN in this step.

| # | The documentation says (CITED (docs)) | Layer | What the repository holds | What it changes in this map |
|---|---|---|---|---|
| D1 | The documented carrier of a plugin's voice in the main thread is an output style with `force-for-plugin: true`. The active style goes with every request (output-styles page) | S3 on S2 | output-styles/destijl.md:4 `force-for-plugin: true`, :5 `keep-coding-instructions: true` (PROVEN). The runtime core is lines 16 to 30. The file is 8,119 bytes | The style floor is the one carrier whose load is documented. Voice text that must always hold belongs there (or in a hook), not in the skill. It is the place for the result of plan P3 |
| D2 | The settings key `agent` is current: it runs the main thread as a named subagent. A deprecation for plugin settings is NOT IN DOCS. Plugin settings load in Claude Code only (settings-reference, platform-support) | S2 to S3 | tests/test-261125-runtime-core-forced-style.cjs:2-5 says Claude Code 2.1.323 deprecated the plugin default agent (PROVEN: the header text) | Two sources conflict. Defects L6 and N7 are UNKNOWN until a host run or the changelog line settles it. The 5 host proofs of PS-10 stay the way to settle it |
| D3 | Agent frontmatter `skills:` preloads a skill into a SUBAGENT. For an agent used as the main thread: NOT IN DOCS (sub-agents page). Skills have no "always" option; for a rule that must always hold the docs point to a hook (skills page) | S3 | agents/larry-extended.md:6-11 lists 4 skills and says they "inject full content at startup" | Defect N1 has 2 supports now: host transcripts (CITED: 400.1) and the docs (CITED (docs)). The voice skill cannot depend on `skills:` in the main thread |
| D4 | MCP server `instructions`: the limit in Claude Code is 4,096 characters since v2.1.296 (2,048 before). Claude sees only the text before the cut. Put critical details first. Desktop chat: NOT IN DOCS (mcp page) | S3 | lib/mcp/no-instructions.test.cjs:84-91: `HOST_INSTRUCTIONS_CAP_BYTES = 2048`, `SERVED_BUDGET_BYTES = 2000`; lib/mcp/runtime-instructions.cjs:10-14 states the 2,048 cap (PROVEN). The served string is exactly 2,000 bytes | The 2,000 byte budget is an old limit for Claude Code. The byte table of persona slice PS-2 (1,959 bytes, 41 free) and Goldfish blocker B1 rest on it. A host below 2.1.296 and every other host still cut at 2,048 or are unknown, so the critical text stays inside the first 2,048 bytes |
| D5 | Hook text (`additionalContext`, `systemMessage`, stdout) is capped at 10,000 characters each. Write hook text as facts, not as commands: command-style text can trigger prompt-injection defences (hooks page) | S2 | The session-start context is cut under 9,000 characters (CITED: 405-LARRY-EXAM.md:53). The per-turn line is written as commands: "open with one move glyph ... Use 2 to 8 sentences" (lib/hmi/larry-identity.cjs:87, PROVEN). The session-start prefix starts "You are Larry." (scripts/session-start:370) | A design rule for every Larry hook text: state facts. It applies to the reason line of plan P5 and to any new block line of the voice mark. GUESS: the present per-turn line is the style the docs warn against; its effect is not measured |
| D6 | Hook input fields `agent_id` and `agent_type` exist since 2.1.69; `agent_type` is present for subagents and for `--agent` (hooks page) | S2 | 400.2.1-DESIGN.md:25 (40021s tree): "ASSUMED: the hook input has no reliable field that names the subagent, so the marker screens every WebSearch and WebFetch call of the machine while the run is open" | The web screen of 400.2.1 slice S5 can be narrowed to the persona subagent. It is an open design item of that phase (400.2.1-VERIFICATION.md:299). UNKNOWN: what `agent_type` holds in a main thread that runs as `larry-extended` through the settings key |
| D7 | MCP Apps `ui/update-model-context`: each update overwrites the last; the host may wait until the next user message; in Claude the model reads it through a tool call. It is not an every-turn carrier (ext-apps specification; connectors page) | S7 | The opening card of OR-49 gives the voice core through this channel (405-PERSONA-DESIGN.md, section 3.3a) | Cut 2. The opening card cannot be the carrier of the voice for later turns. The text rungs carry it |
| D8 | Chat loads skills, commands as skills and REMOTE MCP servers only. Agents, hooks, output styles, settings and LOCAL stdio MCP servers are ignored in Chat (platform-support) | S2 | The 405 design assumes that the Desktop chat reaches the plugin's local MCP server (through the device bridge, an earlier project fact) | THE TOP RISK OF CUT 2: the premise must be settled (spike SP6 legs) before a 405 slice is built. The only base common to all surfaces is a skill plus a remote MCP server |

## 2. Every phase and plan of cut 1 and cut 2 on the skeleton

"Carrier" = one of: agents/larry-extended.md, skills/larry-personality/, references/personality/, output-styles/destijl.md, lib/hmi/larry-identity.cjs, lib/mcp/runtime-instructions.cjs, settings.json key `agent`, scripts/session-start (identity prefix), scripts/intent-classifier.cjs (the per-turn line and the block).
Method of the column "changes a carrier": a grep of each plan file for the carrier paths (PROVEN for the rows marked P). Rows marked C are CITED from CUT-1-SCOPE.md or a design; rows marked U were not read.

### 2.1 Cut 1 (CUT-1-SCOPE.md section 1.1)

| Plan | Layer | Larry contract it must keep | Changes a carrier | Mark |
|---|---|---|---|---|
| Quick 261127-bnd, boundary fixes | S0 | No text of the person on a shell command line | YES: references/personality/agent-operations.md (lines 62 to 69; commit 08493ce74) | P |
| 402 slices 1 and 2, card-fire fix | S5 | A real gate turn fires a card; a turn with no gate is not blocked | NO | C |
| 401 F1, frontmatter fix | S2 | The host reads the full frontmatter; the body bytes do not change | YES: agents/larry-extended.md:27 and skills/larry-personality/SKILL.md:10 (1 comment line each; commit 2a772e4db on work/401-f1) | P |
| 401-01 keep-list guard | S2 | none on Larry | NO | P |
| 401-02 remove mcp-server-brain, dist | S6, S2 | The dist copies of the Larry skill equal the source | NO source carrier; it regenerates dist (2 copies of the Larry skill are under dist, 404-04-PLAN.md:120) | P, C |
| 401-03a live check | S2 | none | NO | P |
| 402-07 hook stdout shape test | S2 | The shape of the prompt hook output is the shape the host reads. It names the per-turn line (402-07-PLAN.md:76, :121) | NO (a test) | P |
| 400.5 plan 01 census | S2 | none | NO | C |
| 400.5 plan 02 dispatcher | S2 | The 6 prompt checks give the same context as before, in 1 process. The per-turn line still reaches the model (400.5-DESIGN.md:98, rule 6) | NO edit of a carrier file; it wraps scripts/intent-classifier.cjs | P (4005 tree) |
| 400.5 plan 03 classifier deadline | S2, S4 | The classifier output does not change (400.5-DESIGN.md:263) | YES: scripts/intent-classifier.cjs (19 mentions in the plan; "four changes") | P |
| 400.5 plan 04 one hook entry | S2 | The hook census is true. Leg RT1 keeps its base result (400.5-04-PLAN.md:144, :156) | NO carrier; it edits tests/test-3696-operation-doctrine.cjs | P |
| 400.5 plan 05 live load test | S2 | The prompt path stays inside its time under load | NO | C |
| 400.2.1 persona defects | S6, S5 | "Larry picks, the person confirms" on a card (400.2.1-DESIGN.md:30-33 in $HOME/dev/MindrianOS-Plugin-40021s) | NO (PROVEN: `git diff stage/400.5-405...work/400.2.1-on-stage` over the carriers is empty) | P |
| 403-01 to 403-05 | S6 | A helper agent starts without the project instruction file. Larry does not change (403-DESIGN.md:117) | NO (PROVEN: 0 mentions of "larry" in the 5 plan files) | P |
| 404-00, 404-01 Part A, 404-03 Part A, 404-05 Part A, 404-07 Part A | S6 | The label constant `OWN_TEXT_LABEL` has 1 source (404-01 Part A) | NO | P |
| 404-04 Tasks 0, 1 | S6, S3 | The refusal sentences are pinned, not removed | NO (tests and a pin file) | P |
| 404-04 Tasks 2, 3 (O9) | S6, S3 | Add, never replace. The 2 Larry budget tests exit 0 | YES: skills/larry-personality/SKILL.md (1 sentence after line 235) and its 2 dist copies (404-04-PLAN.md:16-18, :242) | P |

### 2.2 Cut 2

| Plan | Layer | Larry contract it must keep | Changes a carrier | Mark |
|---|---|---|---|---|
| 401-03 Brain tool names | S0, S6 | The tool names in Larry's text are the names of the shim | UNKNOWN (plan not read; the agent names `brain_ask` and `brain_query` at agents/larry-extended.md:160) | U |
| 401-04 strip `$schema` | S2 | none | NO | P |
| 401-05 remove 6 expired commands | S6, S3 | Larry's text names no removed command (OR-38 b) | NO by grep; the text names `/mos:hmi-status` at output-styles/destijl.md:63 (CITED: 405-LARRY-EXAM.md:439) | P, C |
| 401-06 short firing block | S2, S5 | The card rule still reaches the model | UNKNOWN: the firing block is in scripts/session-start (CITED: 405-LARRY-EXAM.md:53); the plan file does not name the path in the grep of this step | U |
| 401-07 caps and size test | S2 | A byte cap on each carrier | NO by grep | P |
| 402-03 hot list, 402-04 doctor budget, 402-05 the flip | S2 | The tools that Larry needs each session stay loaded. 402-03 forbids an edit of lib/mcp/runtime-instructions.cjs (402-03-PLAN.md:120) | NO | P |
| 402-08, 402-09, 402-10 (Group C, hook consolidation) | S2 | The Stop checks (card fire, voice log) still run. 402-09 merges check-voice-style into a dispatcher (402-09-PLAN.md:26, :80) | NO carrier; it moves the process of the voice check | P |
| 402-11 opt-in process skills | S2 | UNKNOWN | UNKNOWN | U |
| 404-01 Part B, 404-02, 404-03 Parts B and C, 404-05 Parts B to D, 404-07 Parts B and C | S6, S5 | Run and label; a material step waits for its card | NO by grep | P |
| 404-06 Parts A and B | S4, S6 | The selector knows the state "runs from own text" (it names selector files 11 times; Part B waits on persona slice PS-4) | NO carrier; selector files | P |
| 405 slice 0 (spikes), plans 405-00a, 405-00b, 405-00c | S2, S7 | Which carrier reaches the chat model (legs SP6d, SP6i to SP6t) | NO | C |
| 405 slices 1, 5a, 5b | S2 | Surface truth; the chat package | NO | C |
| 405 slices 2a, 2, 3, 6 | S1, S0 | Registered rooms only; receipts; one binding | NO | C |
| 405 slices 4, 4b, 12 | S5 | Material approval; click proof; one shape contract | NO | C |
| 405 slice 7 "Instructions and room_bind context" | S3 | The served string stays inside 2,000 bytes with the frozen Part 8 paragraph | YES: lib/mcp/runtime-instructions.cjs (one edit with persona slice PS-2; 405-PERSONA-DESIGN.md:453) | C |
| 405 slices 10, 13 | S6 | Theo cards; the framework player | NO carrier | C |
| 405 slice 14 next-move card | S4, S5 | suggest_next declares shape F.1 (lib/mcp/tools/sensors.cjs:778) | NO carrier; selector tool | C |
| 405 slices 8, 9, 11 | S7 | Parity, release, methods in the chat | NO | C |
| Persona slices PS-2, PS-3, PS-3a, PS-4, PS-5 (405) | S3, S4, S7 | One source, generated carriers, the chat ladder, selector truth, the chat proof | YES: lib/hmi/larry-identity.cjs, lib/mcp/runtime-instructions.cjs, skills/larry-personality/SKILL.md (description), a new skills/larry/ | C (designed only) |
| Persona slices PS-6, PS-9, PS-11, PS-12 cells (405.1), PS-7 (404), PS-8 (404.1), PS-10 (402), PS-13 (closing) | S3, S4, S7 | section 4, table D | YES for PS-6, PS-7, PS-12 | C (designed only) |

## 3. The cut 1 order checked against the skeleton

Rule (OR-64 d): a foundation that a Larry item stands on is built before it.

| # | Finding | Kind | Evidence | What it changes |
|---|---|---|---|---|
| J1 | Plan 404-04 Tasks 2 and 3 (S6 on S3) stand on 2 pins of S3 that are red. No plan repairs them. | Missing plan, wrong order | 404-04-PLAN.md:210, :250 need exit 0. Both tests exit 1 at db8610775 (section 9). F1 step 9 keeps V7 red (401-F1-PLAN-r3.md:504) | A pin repair plan after F1 and before 404-04 Task 2 |
| J2 | Plan 404-04 Task 2 moves a pin that it may not edit. | Plan defect | The sentence is added outside item 5. `SKILL_OUTSIDE` is every line that does not start with the item 5 prefix (tests/test-359-prose-budget.cjs:127). Rule RL1: "Edit no test that exists on BASE" (404-04-PLAN.md:151) | 1 change of plan 404-04 |
| J3 | The OR-30 rule of 404-04 goes into a carrier that the host does not load in the main thread. | Weak joint, not an order fault | The sentence goes into skills/larry-personality/SKILL.md, CLAUDE.md and decisions.md (404-04-PLAN.md:233). CLAUDE.md of the repository is not a file of the installed plugin (GUESS: it does not reach a user's session). The skill is not in main-thread context (CITED: 400.1-RESEARCH.md:93) | In cut 1 no method plays from own text (CUT-1-SCOPE.md 3.1 item 4), so the harm is small. The rule needs a loaded carrier before the first own-text method ships (PS-2, PS-7) |
| J4 | The job match of the intent classifier (S4, OR-63) stands on 400.5 plans 02 to 04 (S2). | Order rule for a plan that does not exist yet | 400.5 plan 03 makes 4 changes in scripts/intent-classifier.cjs; plan 02 wraps the script in the dispatcher | Build the match after 400.5 plan 04. Run the load test of plan 05 after the match, or run it again: the match adds work inside the prompt time |
| J5 | The voice research run (S7) stands on F1 (S2). | Order rule | F1 removes about 12 leaked frontmatter lines from the agent body that the host sends (CITED: 400.1-RESEARCH.md:241; PROVEN: lines 28 to 39 follow the triple dash of line 27) | Take the voice measurement on a base that holds F1 |
| J6 | The voice mark check (S7) lives in a Stop hook (S2) that 402 Group C wants to merge. | Order rule | 402-09-PLAN.md:26 (candidate C-3). Group C is not in cut 1 by default (CUT-1-SCOPE.md, decision U1) | If Group C joins cut 1, the voice mark edit of scripts/check-voice-style.cjs comes first |
| J7 | 400.5 plan 04 keeps leg RT1 red on purpose. | Decided, to confirm | 400.5-04-PLAN.md:144 ("keeps its base result"). The leg passes for a wrong reason (section 5, N4) | No order change. The pin repair plan must not fight plan 04 for the same file: tests/test-3696-operation-doctrine.cjs stays with plan 04 |
| J8 | F1 before 403-02, 403-04 and 404-04: correct in CUT-1-SCOPE.md section 2. | Correct | CUT-1-SCOPE.md:161 | none |
| J9 | 400.2.1 before 403-05: correct. | Correct | CUT-1-SCOPE.md:164 | none |

No other cut 1 plan stands on a Larry item that is built after it (PROVEN for the plans whose files were read; UNKNOWN for 401-03a and 400.5 plan 05, which change no tracked file by CUT-1-SCOPE.md).

## 4. The map of phases, quick tasks and seeds

Columns: id; title; what it does to Larry; branch or release; evidence.
Release = the first tag that holds the commit (`git describe --contains --match 'v*'`, PROVEN). History source: `git log origin/main -- agents/larry-extended.md skills/larry-personality output-styles/destijl.md lib/hmi/larry-identity.cjs lib/mcp/runtime-instructions.cjs references/personality settings.json` (121 commits, PROVEN).

### Table A: done on main, in a release (45 phases, 20 quick tasks, 16 commits with no id; 3 more phases changed only a pin or the hook)

| Id | Title (short) | What it did to Larry | Release | Commit |
|---|---|---|---|---|
| Phase 01 | Port of the V2 personality | Created the agent, the references and the auto-loaded skills | v0.2.0 | 9235c9f1a, 03adbffbd |
| Phase 04 | Mode engine for the Brain | Skill: mode engine | v0.2.0 | 0d9020e9a |
| Phase 05 | Statusline bridge | settings.json | v0.2.0 | c756debf0 |
| Phase 18 | Integration offers | Skill: offer patterns | v1.2.0 | 34af9befa |
| Phase 21 | UI system auto-load | settings.json | tag printed as v4.0 | 0a69666a1 |
| Phase 54 | Native-first skills | Skill compressed; progressive loading in settings.json | v1.8.0 | 1f84fa10d, d942d7b1b |
| Phase 56 | Causal reasoning wiring | Skill | v1.7.0 | 66d53f3ae |
| Phase 73 | Tier 0 persona chains | references/personality/persona-chains.md | v1.9.4 | 1eeedf5b9 |
| Phase 88.1 | Agent frontmatter audit | Agent frontmatter | v1.10.15 | 1560283bb |
| Phase 95.6 | Explicit mcpServers and skills | Agent frontmatter (`mcpServers`: the host ignores it, SEED-147) | v1.13.0-beta.9 | 190479885 |
| Phase 114 | Substrate preload | `skills:` (4 skills) and `initialPrompt` in the agent; skills array out of settings.json. The origin of the preload that does not load in the main thread | v1.13.0-beta.2 | 0c6b5ff6d, 1ac8c6d8e |
| Phase 115 | Persona variants, dual path | `persona_variants`; the turn 1 and dual-path sections | v1.13.0-beta.3 | 99173b657, e04f19b67 |
| Phase 120 | F.7 renderer | Skill | v1.13.0-beta.19 | f28e73e93 |
| Phase 121.5 | De Stijl output style | Created output-styles/destijl.md; settings.json statusline | v1.13.0-beta.19 | befd05067, d7985f815 |
| Phase 141 | Capability dial | Skill doctrine | v1.13.1-beta.8 | 06a944b80 |
| Phase 143.2 | OPS and PUSH doctrine | Skill and agent (6 commits) | v1.13.1-beta.10 | f018ffed1, 159867c34 |
| Phase 148 | Doctrine fences | Skill | v1.13.1-beta.12 | c57e5b550 |
| Phase 150.5 | Dial atomicity | Skill | v1.13.1-beta.14 | 75d166ca7 |
| Phase 150.6 | Reach prose to shipped facts | Agent and skill | v1.13.1-beta.16 | d317eb49e, 8c637a817 |
| Phase 166 | Post-gate handoff | Agent: the `runChain` sentence (origin of defect L10) | v1.14.0-beta.3 | 6d9409329 |
| Phase 172 | CIRS classify | The exclude block with the triple dash comment line in the agent and the skill (the line F1 repairs) | v1.14.0-beta.5 | 185f56fbf |
| Phase 182 | Voice color mark | Created lib/hmi/voice-color-mark.cjs and the Voice Signature | v1.15.0-beta.7 | c178b7dc2 |
| Phase 182.1 | Glyph repair | The mark becomes an emoji square | v1.15.0-beta.9 | 72615fdf4 |
| Phase 190 | HITL shape backfill | Agent and skill frontmatter | v1.15.0 | ba03c7ede |
| Phase 192 | Stance footer, glyph map | Skill | v1.15.0 | 2d31c50b3 |
| Phase 205 | Three directions of elevation | Agent and skill | v1.15.0 | 3861be05e |
| Phase 210 | Fire if a real fork | Agent and skill | v1.15.3-beta.1 | 6d98e7cd8, 1770938c1 |
| Phase 227 | Ignite timing | Skill | v1.15.3-beta.22 | cd5d14f80 |
| Phase 234 | Agent Skills spec | Skill frontmatter | v1.15.3 | a6bd6097b |
| Phase 266 | Trim the MCP instructions | lib/mcp/runtime-instructions.cjs under the 2,048 byte cap | v2.0.0-beta.13 | 5537a165b |
| Phase 271 | Anchor reference paths | Agent and skill | v2.0.0-beta.13 | 9d2b5e43b, 5f4a68451 |
| Phase 298 | Operating policy, contract parity | Agent and skill | v2.0.0-beta.29 | 41dea758c, c1bfc72a9 |
| Phase 340 | Sourced claims doctrine | Agent | v2.0.0-beta.23 | fa21f1e25 |
| Phase 344 | Layer backfill | Agent frontmatter | v2.0.0-beta.39 | b9398b6a0 |
| Phase 345 | Strategy node rule | Skill | v2.0.0-beta.41 | 54a35e031 |
| Phase 348 | Superseded is not deleted | Skill | v2.0.0-beta.41 | 7fb0030dc |
| Phase 354 | extract_shallow contract | Agent | v2.0.0-beta.49 | c08436443 |
| Phase 355 | Stamps narrated verbatim | Skill | v2.0.0-beta.49 | e435262b4 |
| Phase 355.1 | Ambient findings | Skill | v2.0.0-beta.51 | 5164d3bae |
| Phase 357 | Card rule defers to code | Agent and skill | v2.0.0-beta.49 | 2a91bf375 |
| Phase 359 | Prose fork "Your call" | Agent, skill, MCP instructions; created the B5 pins | v2.0.0-beta.77 | 656cd8a34 |
| Phase 369.6 | The Larry contract | One identity source; voice first; 3 references split out; the per-turn line; 13 commits | v2.0.0-beta.77 | 1dcaa517b to cd1106dd3 |
| Phase 383 | Beta.77 QA fixes | Agent: no-room routing, plain failure | v2.0.0-beta.79 | 79f521e6a, 7eebf9979 |
| Phase 386 | Sprout guidance | Skill: 1 pointer (moved the SKILL pin, no re-base) | v2.0.0-beta.81 | 0ed2f6d41 |
| Phase 400 | Job sentences | 4 job keys in the agent and the skill frontmatter (moved V7 and both B5 pins, no re-base) | v2.0.0-beta.91 | 4b1b9bab1 |
| Phase 356 | Irreversibility ledger | No carrier change; tests/test-356-larry-contract.cjs pins the agent | last test edit in v2.0.0-beta.77 | b55f54dab |
| Phase 367 plan 06 | Graph catch-up | No carrier change; re-based the session-start pin of test-359 | v2.0.0-beta.95 | 755392334 |
| Phase 400.4 plans 10, 14 | Cold-start QA | The hook runs scripts/intent-classifier.cjs directly; the block gains the line `next_move:` | v2.0.0-beta.95 | 0a7cdd36a, ae2abc4bf |
| Quick 260612-t29 | Filing offer | Skill | v1.13.1-beta.22 | f695f8e67 |
| Quick gate-native-fire-w1 | Gate fire mandate | Agent | v1.15.2-beta.1 | e1edcdc92 |
| Quick 260828-lzn | Usher division | Skill | v2.0.0-beta.17 | 6d3b27862 |
| Quick 260903-h58 | Evidence provenance pointer | Skill | v2.0.0-beta.17 | b7dd04505 |
| Quick 260907-i8j | Theo by name; thin grounding | Agent and skill | v2.0.0-beta.27 | 70c15d04a, faef7e50d |
| Quick 260907-m2j | Stale agent lines; Theo clause on the wire | Agent, skill, MCP instructions | v2.0.0-beta.27 | 4a149a4df, 4cfc56af8 |
| Quick 260907-qta | Hyphens only | Agent and skill | v2.0.0-beta.29 | 829e26df3 |
| Quick 260907-r55 | Labels in voice-dna | Reference | v2.0.0-beta.29 | b73a0386b |
| Quick 260910-hni | Grounding through the envelope | Skill | v2.0.0-beta.33 | b3b669aa6 |
| Quick 260923-u8v | Dominant Design reach | Skill | v2.0.0-beta.49 | 5fffa21d6, 4ae43ca8c |
| Quick 261005-l9o | Rooms on Python 3.9 | Agent | v2.0.0-beta.59 | 5b42ad733 |
| Quick 261005-lzg | Pointer to SEED-121 | Agent frontmatter comment | v2.0.0-beta.59 | e5489101b |
| Quick 261005-mux | A yes is a card | Agent and skill | v2.0.0-beta.59 | 80ef6a9d5 |
| Quick 261011-omz | Larry activation, identity on MCP | Agent, skill, MCP instructions, reference | v2.0.0-beta.67 | 05a0415ff, 3b918036f |
| Quick 261012-v17 | Retire /mos:query | Output style | v2.0.0-beta.67 | 29f8b57b1 |
| Quick 261013-k1u | Session-start budget | Doctrine moved to references/personality/session-start-doctrine.md | v2.0.0-beta.69 | e3afaaca0 |
| Quick 261019-ey0 | GPT plugin, host-neutral identity | MCP instructions and reference | v2.0.0-beta.73 | c53beea37 |
| Quick 261019-fhe | Rooms on plugin entry | MCP instructions | v2.0.0-beta.73 | ecde228dc |
| Quick 261108-es3 | Dead allowed-tools removed | Agent frontmatter: 1 comment line (moved V7 and the B5 pin, no re-base) | v2.0.0-beta.87 | 09139519d |
| Quick 261125-rtc | Runtime core in the style | Output style lines 16 to 30; the Larry pin in the installer skill (another repository) | v2.0.0-beta.89 | 2086ed966, ccd7a09bb |
| 16 commits with no id | 2026-03-19 to 2026-10-19 | Scaffold, lexicon, onboarding lines, releases v0.6.0, v1.10.7, v1.10.8, the first MCP runtime protocol (9f73c7089), "name mindrian-brain" (e40370c7b), startup (ec3d56380) | v0.2.0 to v2.0.0-beta.73 | 7cee62b0f, d534a8df7, 5579ace81, 16615f37f, f3010b47f, e01e7ae01, 502c3385d, fca06d9da, f02a26ce7, 66b59acc0, eac5536a0, 94ff0d4a4, c2f0e0680, 9f73c7089, e40370c7b, ec3d56380 |

### Table B: research done, no code (2)

| Id | Title | What it found about Larry | Evidence |
|---|---|---|---|
| Phase 400.1 | Efficiency research | K1: the main-thread agent does not preload its 4 skills. Question 4 has no owner | 400.1-efficiency-research-.../400.1-RESEARCH.md:81-93, :319 |
| Phase 391 plan 04 | Host compatibility check | The host ignores `mcpServers`, `initialPrompt` and `persona_variants` of the agent (filed as SEED-147) | .planning/seeds/SEED-147-...md:28-30 |

### Table C: built, not on main (5)

| Id | Title | What it does to Larry | Branch or worktree | Evidence |
|---|---|---|---|---|
| Quick 261127-bnd | Boundary fixes | Closes L4: the first input is classified by the MCP tool, never on a shell line | stage/400.5-405 (merged at db8610775) | commit 08493ce74; `git diff origin/main...stage/400.5-405 -- references/personality` shows 3 changed lines |
| Phase 401 plan F1 | Frontmatter fix | The comment line 27 of the agent and line 10 of the skill lose the triple dash. The host then reads the keys after it as frontmatter | work/401-f1 ($HOME/dev/MindrianOS-Plugin-f1), in build, not merged into the staging branch | commit 2a772e4db; tip 02a5f2202 |
| Phase 402 slices 1, 2 | Card-fire fix | No carrier change. Repairs the Stop check that holds Larry's gate rule | stage/400.5-405 | CITED: CUT-1-SCOPE.md row 2 (f1906f287, 0901b2768) |
| Phase 400.2.1 | Persona deep-run defects | No carrier change. "Larry picks, the person confirms" in the persona command | work/400.2.1-on-stage ($HOME/dev/MindrianOS-Plugin-40021s) | tip 6db713969; 400.2.1-VERIFICATION.md:4 `status: human_needed` |
| Phase 405 plans 00a, 00c | Spike kit | No carrier change. The kit that measures which Larry carrier reaches the chat | work/405-desktop | 405-00a-SUMMARY.md, 405-00c-SUMMARY.md exist; the SP6 verdict rows are open (405-SPIKES.md:132-139) |

### Table D: planned (a plan file exists) and designed only

| Id | State | What it does to Larry | Where | Evidence |
|---|---|---|---|---|
| 400.5 plans 02 to 05 | planned | Section 2.1 | 4005 tree | plan files |
| 402-07 | planned | Section 2.1 | 405 tree | 402-07-PLAN.md:76, :121 |
| 402-08 to 402-10 | planned as frames | Section 2.2 | 405 tree | 402-09-PLAN.md:26 |
| 403-01 to 403-05 | planned | No change to Larry | 405 tree | 403-DESIGN.md:117 |
| 404-01 Part A | planned | Creates `OWN_TEXT_LABEL` (lib/core/framework-recipe/steps.cjs) | 405 tree | 404-04-PLAN.md:8 |
| 404-04 | planned | Adds the "run and label" sentence to the Larry skill | 405 tree | 404-04-PLAN.md:16, :242 |
| 405-00b | planned | The owner spike session with the SP6 legs | 405 tree | 405-00b-PLAN.md |
| PS-0 | designed only | Spike legs for the chat ladder | 405 slice 0 | 405-PERSONA-DESIGN.md:451 |
| PS-1 | designed only, owner phase "401 (Cut 1)", in NO 401 plan | Pins green and the shell line | none | 405-PERSONA-DESIGN.md:452; grep count 0 in the 401 index and design |
| PS-2 | designed only | The source, the generator, the served string, 2 description lines | 405 | :453 |
| PS-3, PS-3a | designed only | The chat skill, the tool reply text, the opening card | 405 | :454, :418 |
| PS-4 | designed only | Selector truth: the state `own-text`, the turn match by name | 405 wave W3 | :455 |
| PS-5 | designed only | The chat proof, the voice evaluation cell D | 405 | :456 |
| PS-6 | designed only | The terminal carriers generated from the source; conflicts C1 to C8 | 405.1 | :465 |
| PS-7 | designed only | The label on the method path | 404 | :466 |
| PS-8 | designed only | The case "Theo answers" | 404.1 | :467 |
| PS-9 | designed only | Prompt text; the dead `larryContext` argument | 405.1 | :468 |
| PS-10 | designed only, owner phase 402, in NO 402 plan | The agent setting proof and the doctor point | none | :469; grep count 0 in the 402 index and design |
| PS-11 | designed only | The job-label source of the turn match (the item of OR-63) | 405.1, after owner item O-4 | :470 |
| PS-12 | designed only, text half owned by 401, in NO 401 plan | Cuts and stale names in the persona text | none | :471 |
| PS-13 | designed only | The closing stage: the harness check | closing | :472 |
| 405 slice 7 | designed only | The served instruction string | 405 | 405-DESIGN.md:913 |
| 405 slice 14 | designed only | The next-move card | 405 | 405-DESIGN.md (slice table) |
| 403 Plan B | deferred by the owner | No edit of the agent | none | 403-PLAN-B-DEFERRED.md |
| 369.7, 404.1, 405.1 | named only; no folder | 369.7 is the route of leg RT1 (tests/test-3696-operation-doctrine.cjs:74) | none | `ls` of the phases folder |

Plans PD-1, PD-2 and PD-CLOSE are named in 401-405-E2E-PLAN-v2.md:75. No such file exists (PROVEN: `ls`).

### Table E: seeds (13)

| Seed | Status in the file | What it means for Larry | Trees that hold it |
|---|---|---|---|
| SEED-003 Claude Code capability adoption | superseded | Agent frontmatter ideas | all 5 |
| SEED-007 Version stamp on the first greeting | superseded | `initialPrompt` and persona variants | all 5 |
| SEED-042 Always-on act and red-team toggle | UNKNOWN (no status line) | A posture switch that would force the red glyph | main checkout only |
| SEED-046 Artifact is not conversation | UNKNOWN | Filing code for a rule the skill states | all 5 |
| SEED-053 run_chain as an MCP tool | UNKNOWN | Lifts the post-gate handoff of the agent to a tool | all 5 |
| SEED-056 Larry behaviour contract and the intelligence engines | proposed | Wire more engines into the reach text | all 5 |
| SEED-060 Ignite timing in turns 1 to 4 | open | A timing rule in the skill | all 5 |
| SEED-076 Room as a conversational component | UNKNOWN | Uses the agent and the skill as the voice | all 5 |
| SEED-092 Grounding grader | dormant | Moves "sourced claims" from text to a logged check | all 5 |
| SEED-116 Larry session quality decay | promoted (Phase 369.6) | Done | all 5 |
| SEED-121 Review spine | idea, dormant | A review mode for the agent | main checkout only |
| SEED-123 Persona stays, turn gating dies | filed, proposed | Removes turn counts from the rules | all 5 |
| SEED-147 Plugin agents ignore 3 keys | open | The agent's `mcpServers`, `initialPrompt` and `persona_variants` do nothing | 405, 40021s, 4005, 367 trees |

## 5. The defects of Larry that are open today

"Open" was checked at db8610775 for the rows marked PROVEN (the line is still in the file).

| # | Defect | File and line | Open today | Owner of the fix |
|---|---|---|---|---|
| L1 | The selector marks a method "runnable" in the chat when the route returns reference text | lib/core/feyminto/capability.cjs:8-11 | PROVEN | PS-4 (designed only), cut 2 |
| L2 | The chat Larry is 2,000 bytes with no voice rules; delivery is not proven | lib/mcp/runtime-instructions.cjs:35-39 | PROVEN (text) | PS-2, PS-3, PS-3a, cut 2 |
| L3 | The refusal rule is the written rule; the OR-30 label is in no carrier | skills/larry-personality/SKILL.md:197, :234 | PROVEN | Text: 404-04 Tasks 2, 3 (cut 1). Constant: 404-01 Part A (cut 1). A carrier that loads: PS-2, PS-7 (cut 2) |
| L4 | The person's input inside a shell command | references/personality/agent-operations.md:63 | CLOSED on the staging branch (commit 08493ce74; `grep USER_INPUT` gives 0 lines) | Quick 261127-bnd |
| L5 | "powered by Claude" and "never claim Claude" in one terminal session | agents/larry-extended.md:136; lib/mcp/runtime-instructions.cjs:35 | PROVEN | PS-6 with owner item O-2 (open) |
| L6 | The full Larry hangs on a deprecated settings key; a user who updates gets no pin | settings.json:2 | PROVEN (key) | PS-10: in NO plan. NONE |
| L7 | In the chat no rule records a turn | lib/mcp/runtime-instructions.cjs:37 | PROVEN (text) | PS-2 and PS-3 for the text. A server-side record: NONE |
| L8 | The skill names 5 tools that the shim does not have | skills/larry-personality/mode-engine.md:164, :166, :168; SKILL.md:205, :207 | PROVEN | PS-12 text half: in NO plan. NONE |
| L9 | Legacy room path "Read room/" | agents/larry-extended.md:85 | PROVEN | PS-12: NONE |
| L10 | The agent names library functions as if Larry can call them | agents/larry-extended.md:168, :172 | PROVEN. Line 172 still says "classify the first input with lib/core/dual-path-detector.cjs" after the boundary fix | PS-12: NONE |
| L11 | `fire_skill:` prints names that are not skills | scripts/intent-classifier.cjs:1343; lib/core/navigation-engine.cjs:743-759 | PROVEN | NONE (not in a persona slice: grep count 0) |
| L12 | Theo may and may not be named | SKILL.md:215 against agents/larry-extended.md:74 | PROVEN. Not a conflict in scope (CITED: Goldfish design report m1) | Row C7 of the persona design: no change |
| L13 | The agent tells Larry to nudge a framework from memory | agents/larry-extended.md:154 | PROVEN | PS-12: NONE |
| L14 | An example teaches an invented number ("by 40%") | skills/larry-personality/framework-chains.md:37 | PROVEN | PS-12: NONE |
| L15 | 2 guard tests on Larry's text are red | section 9 | PROVEN | PS-1: in NO plan. NONE |
| L16 | The gate text names the AskUserQuestion card with no exception | output-styles/destijl.md:25 | PROVEN | PS-6, cut 2 |
| L17 | A dead `larryContext` argument; old voice text in the prompts | lib/mcp/tool-router.cjs:1016, :1021 | PROVEN | PS-9, cut 2 |
| L18 | Sentence limits differ ("Max 5", "5-15", "3-8", "2 to 8") | skills/larry-personality/mode-engine.md:75, :103; references/personality/voice-dna.md:67 | PROVEN | PS-6 (C1), cut 2 |
| L19 | 2 older copies of Larry as account skills | outside the repository | CITED: 405-LARRY-EXAM.md:63 | Owner item O-5 |
| L20 | The footer rule pushes `/mos:` names on command output | output-styles/destijl.md:43 | PROVEN | PS-13, closing |
| G-M1 | The claim basket rule against `claim_write` | agents/larry-extended.md:166 against :172 | CITED: Goldfish codebase report M1 | Owner item O-3 (open) |
| G-M5 | 3 spellings of the problem type | agents/larry-extended.md:64; lib/mcp/runtime-instructions.cjs:39; lib/mcp/tools/sensors.cjs:71 | CITED | PS-6 (C4) |
| G-M6 | A stale pointer "line 41" | scripts/check-voice-style.cjs:51 | PROVEN | PS-6 (C8) |
| G-B2 | destijl.md:22 holds the model clause and is not in CARRIERS | lib/hmi/larry-identity.cjs:70-84 | PROVEN | PS-6 (2 new CARRIERS rows) |
| N1 | The larry-personality skill is not in context in the main thread. The agent frontmatter comment says the opposite ("skills above inject full content at startup", agents/larry-extended.md:11) | host transcripts | CITED: 400.1-RESEARCH.md:81-93. The examination assumed the opposite (405-LARRY-EXAM.md:38, :326) | NONE |
| N2 | The voice evaluation's "shipped" cell 2s adds the frontmatter skills (evals/larry-voice/README.md:27). It measures a Larry that does not ship | evals/larry-voice/ | PROVEN (README text) with N1 | NONE |
| N3 | `initialPrompt`, `persona_variants` and `mcpServers` of the agent are ignored by the host. The reference still says "The platform fires `initialPrompt:` as the literal user turn 1" (references/personality/agent-operations.md:58-60) | agents/larry-extended.md:13-26 | CITED: SEED-147:28-30 (host debug log on 2.1.319) | NONE (seed open) |
| N4 | Leg RT1 passes for a wrong reason: 2 comment lines of scripts/intent-classifier.cjs (:1144, :1348) hold the word `suggest_next`, and the leg matches the word | tests/test-3696-operation-doctrine.cjs:316-319 | PROVEN | 400.5 plan 04 edits the leg and keeps the result. The repair: NONE |
| N5 | The selector reads no word of the person (section 8) | lib/core/feyminto/next-move.cjs | PROVEN | PS-4 and PS-11 (designed only); OR-63 moves it to cut 1 |
| N6 | The glyph is not checked against the move (section 7) | lib/hmi/voice-color-mark.cjs:239-297 | PROVEN | NONE; OR-62 |
| N7 | The settings.json key `agent`: deprecation note in a test header only; docs/CLAUDE-SURFACE-MODEL.md holds no note. The official documentation calls the key current and holds no deprecation (CITED (docs), row D2). The 2 sources conflict: UNKNOWN which is right | tests/test-261125-runtime-core-forced-style.cjs:2-5 | PROVEN (grep of the surface model: 0 lines with "deprecat") | PS-10: NONE |
| N8 | The MCP instruction budget is pinned at 2,000 bytes for a 2,048 limit that Claude Code raised to 4,096 characters in v2.1.296 (CITED (docs), row D4) | lib/mcp/no-instructions.test.cjs:84-91 | PROVEN (the pin) | PS-2 with 405 slice 7 (cut 2); the byte table of PS-2 must be redone |
| N9 | The per-turn line and the session-start prefix are written as commands; the documentation advises facts for hook text (CITED (docs), row D5) | lib/hmi/larry-identity.cjs:87; scripts/session-start:370 | PROVEN (the text); the effect is UNKNOWN | NONE |
| N10 | The web screen of 400.2.1 screens every web call of the machine while a deep run is open, on an assumption that the documentation contradicts (CITED (docs), row D6) | 400.2.1-DESIGN.md:25 (40021s tree) | PROVEN (the design text) | Phase 400.2.1, open design item (400.2.1-VERIFICATION.md:299) |

Root cause of L15, stated before any patch (PROVEN from dates and pins):
- `LARRY_OUTSIDE_GATES` was last re-based by 383-06 on 2026-11-05 (tests/test-359-prose-budget.cjs:67-68). Two later commits changed the agent and did not move the pin: 09139519d (quick 261108-es3) and 4b1b9bab1 (400-03).
- `SKILL_OUTSIDE_ITEM5` was last re-based by 369.6-11 on 2026-10-30 (:76-77). Two later commits changed the skill: 0ed2f6d41 (386-43) and 4b1b9bab1 (400-03).
- V7 compares the live frontmatter with the fixture tests/fixtures/3696-persona-h/larry-extended.md. The same 2 commits added 5 lines (1 comment line, 4 job keys). CITED for "5": 401-F1-PLAN-r3.md:504.
- The cause is a process gap, not a text fault: a plan that edits a Larry file is not forced to run these 2 tests. They are in no release gate (tests/run-all-402.sh:98 runs test-359 as "report only"; no line in run-all-401.sh, run-all-404.sh, run-all-366.sh or run-all-395.sh: PROVEN, grep count 0).
- F1 and 404-04 will each move the pins again.

### 5.1 Candidate fixes from outside sources, against the plugin's own facts

Source: $HOME/dev/MindrianOS-Plugin-405/.planning/LARRY-SOLUTIONS-RESEARCH.md (developer and primary sources; one pick per problem). Mark "CITED (solutions)": the Elephant read that file, not its sources. The picks are candidates. The plugin's own code facts in the third column decide.

| Pick (CITED (solutions)) | Defects it answers | The plugin's own facts (PROVEN unless marked) | Verdict of this map |
|---|---|---|---|
| S-1. One generated core block (150 to 300 tokens), delivered by a SessionStart hook with the matcher `startup\|resume\|clear\|compact` and as MCP instructions; a marker line probed on each host | N1, L2, L6, the carrier half of L3 | The session-start hook already carries Larry's identity text (scripts/session-start:370-376). Every SessionStart entry has the matcher `startup\|clear\|compact`: `resume` is missing (hooks/hooks.json, 9 entries). A marker line exists for the style only: `MOS-STYLE-CORE-1` (output-styles/destijl.md:30). The session-start text is hand-written on purpose, so that the hook starts no node process and the cache prefix stays byte-stable (lib/hmi/larry-identity.cjs:73) | Fits the skeleton: the hook and the forced style (row D1) are the 2 carriers that the harness delivers. "Generated" must mean generated at build time into the hand-read script, not at run time. The missing `resume` is a new open point: its effect is UNKNOWN (a resumed transcript can still hold the first text). Cut 1 for the measurement (plan P3 adds the marker probe); the block itself is PS-2 and PS-6 |
| S-2. One source module, a generator with a check mode in the tests and in pre-commit | The 14 conflicts, L5, L16, L18, G-M5, G-M6, G-B2, and the process gap behind L15 | The precedent exists: scripts/build-skill-mirrors.cjs with `--check`; the design exists: scripts/build-persona-carriers.cjs (405-PERSONA-DESIGN.md:127, designed only). Only 1 sentence has one source today | Same as persona slices PS-2 and PS-6. Cut 2 for the generator. The cut 1 part is plan P1: the 2 pin tests become must-pass legs |
| S-3. A local lexical ranker first (BM25); local embeddings and rank fusion only when the fixture set shows paraphrase misses; the host model picks 3 from a closed list; a held-out fixture set with top-3 accuracy as the gate | N5, section 8 | No matcher exists. BM25 needs no dependency. The root package takes no build or model package (CLAUDE.md, Conventions). The hook has a 1,200 ms engine limit (scripts/intent-classifier.cjs:1067) and a 5 second cap. The selector already returns a closed list of 3 (`MAX_TIER_ITEMS`, lib/core/feyminto/next-move.cjs:52) | Adopted for section 8.4: read "token overlap" there as BM25 over 1 card per job and per method (name, job sentence, example sentences). The fixture set is 60 to 150 sentences with a held-out third. The three-part key (job x problem type x complexity domain) has NO outside source (the research says so): it is the plugin's own design (section 8.6) |
| S-4. Choose the move first, then write the reply; a Stop hook checks the form with 1 retry; an offline binary judge checks the fit | N6, section 7 | The Stop hook of the voice never blocks, by a stated rule: "that defect class has shipped four times" (scripts/check-voice-style.cjs:15-16, :61-66). The card-fire Stop hook does block and had false blocks (the card-fire fix of Phase 402). The engine gives no move for the glyph (section 7.1) | The offline judge is check V-c (cut 1). "Choose the move first" needs a move line in the block: after the measurement. The retry contradicts the present never-block rule of that hook: NOT in cut 1; a design decision with the false-block history as evidence |
| S-5. A closed execution state in structured tool output; the step log accepts only executor receipts | L1; and the finding that the chat route records a step that did not run (lib/mcp/tool-router.cjs:1592-1595, CITED: Goldfish codebase report, section A) | `CAPABILITY` has 3 frozen values (lib/core/feyminto/capability.cjs:29, CITED). Receipts are 405 slice 3 | Cut 2 (PS-4, 405 slices 3 and 13) |
| S-6. A small turn-command set, computed from the person's words on each turn, overrides the stored move | N5; it also gives the move for the glyph (S-4) | The offer already has an operator state with 5 values (JUST_TALK, DECISION_GATE, METHODOLOGY, EXPLORE_CAPTURE, BUILD_ROOM; lib/core/navigation-engine-offer.cjs:26-29). UNKNOWN: how that state is computed (not read in this step) | Reuse before build (Canon Part 7): the design of plan P5 must first read the operator state and decide if it is the turn-command set. Cut 1 only inside P5 |

Two host bugs that the solutions research names. The installed host is Claude Code 2.1.332 (PROVEN: `claude --version` in this step).

| Bug | What it says | Does the plugin's own evidence confirm it | Re-tested on 2.1.332 |
|---|---|---|---|
| Issue 108130 | The `skills:` of an agent are not preloaded when the agent runs as the main session (reported on 2.1.319) | YES. Host transcripts of 3 sessions on 2.1.325 and 2.1.326: 0 of 40 marker lines of the 4 skills in the request (CITED: 400.1-RESEARCH.md:86-87) | NO. This step made no host run |
| Issue 89774 | A plugin-shipped output style with `force-for-plugin: true` did not register (reported on 2.1.246) | NO for a later version. Quick 261125-rtc measured on 2.1.329 with `--plugin-dir`: the marker reply `MOS-STYLE-CORE-1` came back, so the plugin's forced style reached the model (CITED: 261125-rtc-SUMMARY.md, "Measured"). UNKNOWN for an install from the marketplace, where the path differs | NO |

Both must be run again on 2.1.332, from a marketplace install, before a design depends on them. Plan P3 holds that run (the marker line of the style and 1 marker line of the skill).

## 6. Cut 1 and cut 2 for the Larry items

Test for IN: (a) a cut 1 plan needs it; or (b) cut 1 makes a known defect worse without it; or (c) the owner named it.

### 6.1 IN cut 1

| # | Item | Why | The "needs" claim, checked in the plan file |
|---|---|---|---|
| C1-1 | F1 on agents/larry-extended.md and skills/larry-personality/SKILL.md | (a) | 404-04-PLAN.md:8 `depends_on` F1. 403-02 and 403-04 after F1 (CUT-1-SCOPE.md:161). Already in scope and built (commit 2a772e4db) |
| C1-2 | The shell line fix (L4) | (c) OR-33 | Done on the staging branch (08493ce74) |
| C1-3 | The pin repair: test-359-prose-budget legs B5 and test-3696-voice-first-budget leg V7 pass on the staging base; both tests become must-pass legs of a cut 1 runner | (a) | 404-04-PLAN.md:210: "tests/test-359-prose-budget.cjs and tests/test-3696-voice-first-budget.cjs exit 0". :250: the automated verify chains both with `&&`. PROVEN red at db8610775. PROVEN: no cut 1 plan repairs them |
| C1-4 | 1 change of plan 404-04: Task 2 may re-base the pin `SKILL_OUTSIDE_ITEM5` in the same commit, with a dated comment | (a) | 404-04-PLAN.md:242 (Step 3 adds the sentence), :151 (no test edit), tests/test-359-prose-budget.cjs:127 (the pin covers the place) |
| C1-5 | The "run and label" sentence in the Larry skill (L3, text half) | (c) OR-30, OR-61 item 3 | Already in scope: 404-04 Tasks 2, 3 |
| C1-6 | The voice research run: is the main-thread Larry (agent body, style floor, session-start text, per-turn line, no skill) in the larry-personality voice | (c) OR-57 by the reading of section 0 line 6; OR-39; and (b): F1 changes the agent body that the host sends | No plan needs it. It needs no 405 slice and no Desktop session: scripts/eval-larry-voice.cjs runs `claude --print` in an isolated home (evals/larry-voice/README.md:18, :64). Research only: it changes no carrier. A regression goes to the owner |
| C1-7 | The voice mark, part 1 (OR-62): record the color of each valid mark; a rule for the black glyph; 1 evaluation item "the glyph fits the move". Log only | (c) OR-62 | Section 7. Needs no 405 slice |
| C1-8 | The intent classifier match for the terminal and the Code tab (OR-63): the three-part key of section 8.6. In cut 1: the job from the person's words, the domain bonus on the default path, the problem type as a wildcard until the owner rules a type per method. The closest 3 methods, with a reason | (c) OR-63 and the owner input on the 2 tags | Section 8. Needs no 405 slice. It needs its own short design and a Goldfish round first (project rule: a change of behaviour on more than one surface). Order: finding J4 |
| C1-9 | Recommended, small, the main session decides: 1 sentence of the agent, line 172 ("classify the first input with the tool detect_dual_path") | (b), weak | The boundary fix moved the reference text. The agent body, which always loads, still names the library path. The CHANGELOG line of cut 1 says that no fixed command puts a person's text on a shell line (CUT-1-SCOPE.md:270). It rides in the pin repair plan, because that plan re-bases `LARRY_OUTSIDE_GATES` in any case. The agent body may not grow (17 free bytes: 12,735 of 12,752, CITED: 405-LARRY-EXAM.md:37) |

### 6.2 Cut 2 (or later), with the reason

| Item | Why not cut 1 |
|---|---|
| L1, the capability state `own-text` (PS-4) | It reads data/framework-recipes.json and the play surface of 405 slice 13 (405-PERSONA-DESIGN.md:455, :428) |
| L2, the chat carriers (PS-0, PS-2, PS-3, PS-3a, PS-5) | They need the owner's Desktop spike session and 405 slices 7 and 12 (405-PERSONA-DESIGN.md:451-456). OR-56: the chat does not change in cut 1 |
| L3, the rule in a carrier that loads; the label read by the generator (PS-2, PS-7) | The generator is PS-2 |
| L5 and the "powered by Claude" clause | Owner item O-2 is open. No carrier changes its identity sentence before the answer |
| L6, N7, the agent setting (PS-10) | It needs 5 host proofs; proof 4 is the Desktop copy (405-PERSONA-DESIGN-r1.md:484-489). The key stays in cut 1. No cut 1 plan edits settings.json (PROVEN: 401-03a and F1 name the file only as a thing to read) |
| L7, the turn record in the chat | Chat only |
| L8, L9, L13, L14 (PS-12 text) | No cut 1 plan needs them and cut 1 does not make them worse. They are cheap. They can ride in the pin repair plan if the main session wants them; the default is cut 2 |
| L11 `fire_skill` names | No owner. It joins the classifier design of C1-8 as an option |
| L16, L18, G-M5, G-M6, G-B2 (PS-6) | The generated terminal carriers stand on PS-2 |
| L17 (PS-9), L20 (PS-13), L19 (O-5) | 405.1, closing stage, owner |
| The voice mark, part 2 | The chat has no hook: a transcript evaluation only (run kind `chat-import`, PS-5). The generated glyph line (C6) is PS-6. Any change of who chooses the glyph waits for the measurement of part 1 |
| The classifier in the chat | The chat selection runs only when Larry calls `suggest_next`; the capability mark must be true first (L1) |
| N3, the ignored agent keys | Seed open; no cut 1 plan edits the keys. F1 makes the host read more frontmatter keys of the agent; the host logs unknown keys and ignores them (CITED: SEED-147:30). GUESS: no behaviour change |

## 7. The voice mark (OR-62)

### 7.1 (a) Who chooses the glyph today

| Place | Who chooses | Evidence |
|---|---|---|
| Terminal | The model, from text. 5 carriers tell it to open with one glyph and give 5 meanings: agents/larry-extended.md:136; skills/larry-personality/SKILL.md:95, :103-113 (not loaded, N1); output-styles/destijl.md:14; scripts/session-start:375; the per-turn line (lib/hmi/larry-identity.cjs:87, written by scripts/intent-classifier.cjs:3816) | PROVEN |
| Terminal, the engine | The engine gives no glyph and no move word for the glyph. The block lines are `fire_skill`, `suppress_skills`, `offer_next_step`, `next_move`, `persona_updates`, `tier_mode`, `activated_skills`, `routing_source`, `Why` (scripts/intent-classifier.cjs:1340-1380) | PROVEN |
| Terminal, code | `glyphForMove` and `markForMove` exist (lib/hmi/voice-color-mark.cjs:171-193). Their only callers outside tests are the statusline (lib/statusline/cockpit-signals.cjs:145-155, cockpit-renderer.cjs). The statusline reads `$HOME/.mindrian/voice-mark.json`, and no writer of that file exists (lib/statusline/cockpit-renderer.cjs:341-343) | PROVEN |
| Terminal, the stance | A stance gives a default color for 2 of 4 stances: `redteam` red, `tell-act` blue (references/personality/reach-and-dial.md:128; lib/core/stance-state.cjs:141). It is advice in an on-demand reference | PROVEN |
| Code tab | Same as the terminal | GUESS (CITED: 405-LARRY-EXAM.md:37) |
| Chat | The model, from 1 line of the served instructions (lib/mcp/runtime-instructions.cjs:36), if the host forwards it. The card header has a fixed label and a face, not a move glyph (lib/mcp/theo-faces.cjs:82-87) | PROVEN (text); delivery UNKNOWN |

The 3 carriers give 3 wordings of the meanings (black: "the frame (a Decision Gate)" in the agent, "gate" on the wire; white: "handing over", "deliverable", "invisibility"). CITED: 405-LARRY-EXAM.md:113-117.

### 7.2 (b) Does a check test the fit

No. PROVEN.
- `detectVoiceMark` returns presence, count, color and form (lib/hmi/voice-color-mark.cjs:239-297). It reads no move.
- The Stop hook logs a row only for an invalid mark, and never the color of a valid one (scripts/check-voice-style.cjs:160-176). It never blocks (:15-16).
- The first-reply check counts `glyph_missing` and `glyph_count` (lib/hmi/larry-reply-checks.cjs:323-324).
- Rubric item R1 scores "exactly one of the five squares, then the label" (evals/larry-voice/rubric.json, item R1). No item scores the fit.
- The harness policy is `voice-glyph-present` (data/harness-policies/voice-glyph-present.json).
- tests/test-larry-voice-mark-182.cjs and tests/test-243-voice-glyph-honest.cjs test the module and the statusline read side.

A measurement from real records (PROVEN counts; limits below). Method: 108 local session files of the last 21 days; a count of the first character of each assistant text block that opens with a glyph and the label. No text was copied.
- 3,113 marked replies: blue 61.6 percent, white 21.1, red 7.4, black 5.0, yellow 4.8.
- 45 sessions hold 8 or more marked replies. In 7 of them 1 color has 90 percent or more (5 blue, 2 white).
- 28 replies hold the closing line "Your call:". 26 of them do not open with the black glyph.
Limits: the sessions are development sessions of 1 person; a block count, not a turn count; a card fired through the tool was not joined to its reply, so "black with no fork" could not be judged. The numbers show that the choice varies and that the one rule that code can read (a fork is black) is not held.

The smallest check that can tell a wrong glyph from a right one:

| Check | What it reads | Verdict rule | Where it runs | Cost |
|---|---|---|---|---|
| V-a, the color record | The valid mark of each reply | No verdict. It writes the color to the voice log (counts only). It makes "one default glyph on every reply" measurable: 1 color above a share N over M replies | scripts/check-voice-style.cjs (Stop hook, terminal and Code tab), log only | Small. 1 field in a log row |
| V-b, the gate rule | The reply and the turn's tool calls | Wrong when a reply ends with "Your call:" or the turn fired a gate card, and the glyph is not black. Wrong when the glyph is black and the turn has no card and no "Your call:" line. `classifyCardFire` of scripts/check-card-fire.cjs already knows a card turn | The same hook, log only | Small |
| V-c, the evaluation item | A transcript | 1 new rubric item with 1 rule per glyph (blue: the reply builds on the person's idea; red: it pushes back; yellow: it names 2 statements of the person that disagree; black: it puts a choice; white: it hands a finished thing over). 5 probes, 1 per move. The black rule has a code half (V-b); the others go to the local judge | scripts/eval-larry-voice.cjs with evals/larry-voice/rubric.json; in the chat by `chat-import` (cut 2) | Medium. tests/test-3696-rubric-eval.cjs pins the rubric (127 checks pass today) |
| V-d, the engine map | The engine's verb of the turn | Compare the glyph with a map of the verb ("Devil's Advocate" red; a fired contradiction reach yellow; a gate black) | The Stop hook, after it reads the decision trace | NOT recommended as a check: the engine's verb is an offer, and the model may decline it. It can become a hint line in the block later |

### 7.3 (c) The identity: every place, and what it says

| Place | The label | Says MindrianOS | Says Claude | Evidence |
|---|---|---|---|---|
| The source | `LABEL = 'Larry \| MindrianOS'`; `IDENTITY_SENTENCE` "I'm Larry, MindrianOS's PwS thinking partner"; `MODEL_CLAUSE` ", powered by Claude" for CLI carriers only | yes | only in the clause | lib/hmi/larry-identity.cjs:50-59, :110-113 |
| Agent | Label and first-reply sentence | yes | "powered by Claude"; "Claude remains the underlying AI model" | agents/larry-extended.md:136; also :42 "You are Larry, a PwS practitioner and thinking partner" (no product name) |
| Skill (not loaded, N1) | The same | yes; "A product the navigator cannot tell apart from the generic host is not a product" | "powered by Claude" | skills/larry-personality/SKILL.md:95-99 |
| Style floor | "You are Larry, MindrianOS's PwS thinking partner; Claude remains the model" | yes | "powered by Claude" | output-styles/destijl.md:22. NOT in CARRIERS |
| Session-start text | "You are Larry." and the first-reply sentence | yes | "powered by Claude" | scripts/session-start:370, :375 |
| Per-turn line | "open with one move glyph and Larry \| MindrianOS" | yes | no | lib/hmi/larry-identity.cjs:87 |
| Voice reference | The sentence with no model | yes | "Never claim a particular provider or model unless the host identifies it" | references/personality/voice-dna.md:9-11 |
| MCP instructions | "You are Larry, MindrianOS's PwS thinking partner." | yes | "never claim Claude or GPT without host evidence" | lib/mcp/runtime-instructions.cjs:35-36 |
| Card header (MCP Apps) | "Larry \| MindrianOS" and "PwS thinking partner" | yes | no | lib/mcp/theo-faces.cjs:85 |
| The face mod | A regular expression that needs a glyph, then the label | yes | no | ui/mos-face/hooks/register.tsx:149 |
| Persona openers | "I'm Larry. What decision is stuck?" (ignored by the host, N3) | no | no | agents/larry-extended.md:14-26; lib/copy/115-spec-strings.cjs:28, :39 |

Reading against OR-62 (b):
- The label names the product in every place. PROVEN.
- No carrier that loads says in plain words what MindrianOS adds (its own method and its own memory). The first-reply sentence says "PwS thinking partner". GUESS: a person who does not know "PwS" reads a plain assistant with a name.
- A terminal session loads 4 carriers with "powered by Claude" and 1 with "never claim Claude" (defect L5). Owner item O-2 (405-PERSONA-DESIGN.md:539) recommends one sentence with no model clause in every place. It is open. The test tests/test-3696-identity-parity.cjs pins the present split (28 legs pass), so the answer to O-2 moves that test and 4 carriers.

### 7.4 (d) Cut 1 or cut 2 per part

| Part | Cut | Reason |
|---|---|---|
| The design statement: the model chooses; the engine gives no glyph (this section) | 1 | Done here; the Goldfish attack it |
| V-a and V-b in the Stop hook, log only | 1 | No 405 slice. 1 file (scripts/check-voice-style.cjs) and its tests. Order: finding J6 |
| V-c, the rubric item and 5 probes; run once with the voice research run (C1-6) | 1 | The same evaluation run; no Desktop session |
| A change of who chooses (a hint line `move:` in the block, or new rule text) | after the measurement; the main session decides | The agent body has 17 free bytes and the per-turn line 17 (283 of 300). A change costs bytes and moves pins. OR-47: a task that grows returns to the owner |
| One wording of the 5 meanings on every carrier (C6) | 2 | PS-6 on PS-2 |
| The model clause (O-2) | owner answer first | Open |
| A plain line of what MindrianOS is, in the first reply | owner answer first; then cut 1 is possible for the terminal (the agent, the style floor, the session-start text) | New visible text: an owner item. It moves the identity parity test and the B5 pins |
| The chat: the opening card header, the fit in the chat | 2 | PS-3a, PS-5 |

## 8. The intent classifier (OR-63)

### 8.1 (a) What it does today, end to end

1. The hook. hooks/hooks.json, event UserPromptSubmit, entry 2 of 6: `node "${CLAUDE_PLUGIN_ROOT}/scripts/intent-classifier.cjs"`, timeout 5 (PROVEN; direct since commit 0a7cdd36a, 400.4-10).
2. The room. The script takes the room of the session; with no binding it can fall back to the machine-wide room (scripts/intent-classifier.cjs:1210-1230).
3. The text. `deriveConversationSeed` joins the last 2 stored turns and the present message, 400 characters each (:2171-2172, :2205-2245). This string is `turn.userText`. It stays local (comment :2161-2164).
4. The engine. `decide(turn, context)` (lib/core/navigation-engine.cjs:993):
   - It runs the 23 sensors on the text and the room tuple (`dispatchSensors`, :1456; lib/core/insight-sensors.cjs:760-802). A sensor returns a reach id (for example `brain_consult`, `context_block`, `cross_room`), not a method.
   - It calls the one selector with the room and the section only: `feyNextMove.nextMoveForSection({...})` (:1239). The result fills `ctx.tierCandidates` and `trace.selector_next_move` (:1316-1324).
   - It computes at most 1 offer: `resolveOffer` (lib/core/navigation-engine-offer.cjs:103). The offer ranks the selector's list. It abstains on the operator state JUST_TALK and under a margin floor of 0.15 (:20-31, :58). It makes no Theo call (:15-19).
5. The selector. `composeNextMove` (lib/core/feyminto/next-move.cjs:229) takes candidates from the job of the nest or the goal job of the room: the ledger row of that job id (data/section-command-ledger.json, 10 rows keyed `<job id>|*|*`, built 2026-11-27 with Theo framework data), the section contract, the relevance table. It keeps 1 primary and at most 2 alternatives (:51-52).
6. The block. `formatEngineDecisionBlock` (scripts/intent-classifier.cjs:1315-1380) prints `fire_skill`, `offer_next_step`, and since 400.4-14 the line `next_move: <command> | <job phrase>` "also when the offer abstains" (:1347-1349). The dial adds the reach list with scores (`composeDialReachScores`, :1660; reach ids, not methods). The block budget is 1,100 bytes (:1413).
7. The tool. `suggest_next` (lib/mcp/tools/sensors.cjs:476-515) gives `user_text` to the sensors only (:480) and calls `resolveNextMove(sessionId, roomDir, section)` with no text (:515). It also returns the goal job and how to set it (:79-101).

Do the words of the person take part in the choice of the method? No. PROVEN.
- lib/core/feyminto/next-move.cjs holds 0 matches for `userText`, `user_text`, `utterance` or `prompt`.
- The words reach the sensors. A sensor can change the reach and the offer gate. No sensor names a method (CITED: 405-LARRY-EXAM.md:229; the registry was read in this step).
- The one place where the engine reads the text for a command is a check for a typed `/mos:` name (lib/core/navigation-engine.cjs:1979).
So the examination claim is confirmed.

### 8.2 (b) The job data that exists

| Data | Count | Status | Evidence |
|---|---|---|---|
| The job vocabulary: id, summary, sentence, slots `when`, `want`, `so` | 20 ids | all 20 `ruled` | data/job-vocabulary.json (PROVEN by a count) |
| Job sentences on commands (`job_when`, `job_want`, `job_so`) | 113 of 113 | all `provisional` | frontmatter of commands/*.md (PROVEN by grep) |
| Job sentences on skills | 124 of 125 | all `provisional` | skills/*/SKILL.md |
| Job sentences on agents | 17 of 17 | all `provisional` | agents/*.md |
| Total with the status line | 254 | `provisional`; 0 `ruled` | `grep -h "^job_sentence_status:"` |
| The registry row of a command | 113 rows with `serves_jtbd` (16 distinct job ids in use), `job_sentence`, `jtbd_label`, `jtbd_summary` | generated | data/command-registry.json |
| Framework jobs | 1 file | UNKNOWN count | data/framework-jobs.json; lib/core/framework-jobs.cjs |
| The goal job of the room | 1 per room, set only through a card (`strategy_goal`) | per room | lib/mcp/tools/sensors.cjs:79-101; lib/core/feyminto/next-move.cjs:537 |
| The ledger: job id to ranked commands | 10 rows | built at release with Theo framework data | data/section-command-ledger.json |
| Tests | tests/test-400-job-sentences.cjs, test-400-job-sentence-lib.cjs, test-400-job-vocabulary-sentences.cjs | they test the form of the sentences | PROVEN (files exist) |
| A selection evaluation | 38 cases, each a room STATE with the right commands; written by a model, `owner_reviewed: False` | not a sentence set | evals/selection/cases.json |

Is there a matcher that compares text with job sentences? No. PROVEN by grep: the consumers of `job_when` outside tests are the registry builder, the label of the block (`jobWhenFor`, lib/core/feyminto/next-move.cjs:518, display only), the statusline cache and the classifier's label line. The `tokenize` function of the classifier (scripts/intent-classifier.cjs:285) scores ROOM NAMES for the binding gate, not jobs. The decision advisor of Phase 399 is off by default (`MINDRIAN_DECISION_ADVISOR === 'on'`, lib/core/decision-advisor/shortlist.cjs:59-61) and ranks by job id, not by words.

### 8.3 (c) Why the block proposed unrelated methods

PROVEN from the data:
- `/mos:root-cause` is row 4 of the ledger job `find-problem` and is in the relevance table of the section problem-definition.
- `/mos:analyze-timing` (row 4) and `/mos:explore-trends` (row 2) are in the ledger job `understand-market` and in the section market-analysis.
- `/mos:grade` is row 1 of the ledger job `model-finances` and is in the sections financial-model and funding.
These are 3 standard sections of a room. The block names the move of the section that the session's room has in focus. A message about a build and a release changes nothing in that choice, because the selector gets no text (8.1).
Two more causes (PROVEN in code): since 400.4-14 the line `next_move:` is printed on every turn, also when the calibrated offer abstains; and a session with no binding can take the machine-wide room.
GUESS: which room and which section the observed session had. This step did not read that session.

### 8.4 (d) The smallest design that meets the target

1. Words to job, local. A pure module (the name of persona slice PS-4 is lib/core/feyminto/turn-match.cjs). Input: the present message (and no stored turn). Corpus: the 20 ruled job sentences of data/job-vocabulary.json (summary and 3 slots). Method: token overlap with the stop-word list that the classifier already has (scripts/intent-classifier.cjs:102), weighted by slot. Output: at most 3 job ids with a score and the matched words; nothing under a floor (abstain).
2. Job to methods. For each matched job id, the ledger row of that id (data/section-command-ledger.json) and the commands whose `serves_jtbd` holds the id; then a second pass of the same match against the job sentences of those commands (113, provisional). Keep the closest 3 methods, ranked.
3. The reason. One line per method from the person's own matched words and the `when` slot of the method ("you said ... ; this is for when ..."). It stays local. It never goes to Theo.
4. Theo. Theo adds or ranks from a generic handle only: the job id of the closed vocabulary, a canonical framework name, or a problem type. In the hook there is no Theo call (the resolver is local and synchronous by rule A3, lib/core/navigation-engine-offer.cjs:15-19); the ledger already holds Theo's ranking per job id. In the tool path `suggest_next` already makes 1 handle-only call (`chainOfferForReach`, CITED: 405-LARRY-EXAM.md:257). Part 8 holds.
5. One composition. The match is 1 more source inside `composeNextMove` (a new key in `SOURCE_LABELS`, lib/core/feyminto/next-move.cjs:55). `decide()` passes `turn.userText` at navigation-engine.cjs:1239; `resolveNextMove` passes `user_text` at lib/mcp/tools/sensors.cjs:515. The hook and the tool then give the same 3. No match logic in a wrapper (Goldfish design report M3; tests/test-399-one-selector-fence.cjs).
6. The person picks (OR-53). The 3 are an offer: the `next_move:` line and its 2 alternatives, or a card when it is a real fork. Nothing runs without the choice.
7. Rank against the room. Open point (persona owner item O-4): when the words name a job and the room's job names another, which comes first. OR-63 says "from what the person says"; the reading here is: the words win above the floor, and 1 plain line names what the room's job would give. GUESS on the owner's intent for a tie.
8. The test. A fixture file of person sentences, each with the expected job id or "none" (for example: a sentence about a build and a release expects `build` or "none", never `find-problem`). Scored by code: top-1 job accuracy, top-3 hit, and a false-offer count on the "none" rows. Both surfaces (`cli`, `mcp`) give the same primary. With no text the output is byte-identical to today (the rule of PS-4, 405-PERSONA-DESIGN.md:429). The sentences are written by the owner or reviewed by the owner; the 38 model-written cases are not a proof.
9. Does it fit cut 1? Yes for the terminal and the Code tab: it needs no 405 slice and no Desktop session. Conditions: (a) a short design and a Goldfish round first (it changes behaviour on 2 surfaces); (b) after 400.5 plan 04, before or with the load test of plan 05 (finding J4); (c) the selection suites of the release gate stay green (tests/run-all-395.sh is in the gate, CITED: 405-PERSONA-DESIGN.md:393). Not in cut 1: a true capability mark in the chat (L1, PS-4 with 405 slice 13), and the next-move card (405 slice 14).
10. Risks, stated plainly. UNKNOWN: how well a token match separates 20 short job sentences; a paraphrase with no shared word gives "none". The 113 command sentences are provisional. A wrong offer on every turn is worse than no offer, so the floor and the "none" rows decide the pass line. The match adds time to a hook that has a 5 second cap and a load test.

### 8.5 The problem type and the complexity domain (owner input 2026-11-28)

The owner added these tags so that the classifier and the selector use them. Today they are stored and shown; they order almost nothing. PROVEN lines below.

Where each axis comes from:

| Axis | Values | Where it is computed or stored | Source of the value |
|---|---|---|---|
| A1, definition level | un-defined, ill-defined, well-defined, or null | lib/core/problem-axes.cjs:62 (`fromExplicitClassification`), :107 (`readRoomAxes` reads the room's STATE.md through lib/core/ambient-framing.cjs:159 `extractExplicitProblemType`). Phase 399 plan 01, commit cbcc01913, v2.0.0-beta.91 | The room file, written by a diagnose run. Also: USER.md `problem_type` (scripts/intent-classifier.cjs:2411); the Theo packet section `problemtype_classification` (lib/core/problem-type-router.cjs:173); the "rung" that the person sets with the goal job card (lib/mcp/tools/sensors.cjs:71, :84) |
| A2, wickedness | a rating 0 to 3 and wicked yes or null | lib/core/problem-axes.cjs:46-56; the Theo packet section `wicked_indicators` (lib/core/navigation-engine.cjs:680-682, threshold 8) | The room file; the Theo packet |
| A3, cause and effect domain | clear, complicated, complex, chaotic, disorder | lib/core/problem-axes.cjs:124-134; data/cynefin-domains.json (`status: provisional`; label source the PwS book chapter navigating-complexity, ruling O-05; card wording ruling O-13). Phase 400 | Only the person's answer on the domain card (lib/core/problem-axes.cjs:26-27; `readCauseEffectForRoom`). Never room text. A missing answer is null, never "disorder" |
| The four-value type | UnDefined, IllDefined, WellDefined, Wicked | `toFourValue`, lib/core/problem-axes.cjs:94 | Derived from A1 and A2. It is the only type value that goes to Theo (the Part 8 vocabulary) |
| The goal job | 1 of 20 job ids | Phase 395 plans 01 and 02, commits bafdb5d4e and d13600431, v2.0.0-beta.87: lib/core/feyminto/next-move.cjs:537 (`nextMoveForGoalJob`); lib/mcp/tools/sensors.cjs:79-101 | The person's answer on the goal card |

No axis is computed from the words of the present turn. PROVEN: the classifier reads `problem_type` from USER.md (:2411) and gives it on as `problemType` (:2528); no code classifies the message.

Who reads each axis today:

| Reader | A1 definition level | A2 wickedness | A3 domain | Used for a choice |
|---|---|---|---|---|
| The classifier hook (scripts/intent-classifier.cjs) | USER.md value passed to the ranker (:2528) and printed in the block (:1333) | no | no | Weak. The ranker term `_problemTypeBind` has 2 rules only: WDP with a methodology command gives 1.0; UDP or IDP with the Beautiful Question framework gives 1.0; all else 0.5 (lib/workflow/f-selector-ranker.cjs:418-434) |
| The engine (`decide`) | It builds the ledger key `job\|problemType\|stage` (lib/core/section-ruling-candidates.cjs:149-159) | A score of 8 or more sets `fire_skill` to a name that is no skill (lib/core/navigation-engine.cjs:657, :680; defect L11) | no | NOT used: the ledger holds only `job\|*\|*` rows (10 rows), so the exact key never matches (section-ruling-candidates.cjs:26-31). The Theo packet type only changes the reason text ("never load-bearing", navigation-engine.cjs:1880-1884) |
| The selector (lib/core/feyminto/next-move.cjs) | Read only when the decision advisor is on (:879-881) | no | Read only when the advisor is on (:882-885) | NOT used by default: the advisor is off unless `MINDRIAN_DECISION_ADVISOR=on` (lib/core/decision-advisor/shortlist.cjs:59-61). With it on, the table is "v0 job-only data", `conditioned_rows: false`, 20 rows keyed `job\|*\|*` (data/decision-advisor-table.json), so A1 still orders nothing; A3 moves a method that fits the domain to the front of the strong band (next-move.cjs:296-300) |
| suggest_next (lib/mcp/tools/sensors.cjs) | Tells how to set the rung (:71, :84) | no | Returns the field `cause_effect` with the domain, its verb order and how to set it (:150-164, :532). A fixed note says that the stored domain orders nothing while the advisor is off (:166-170) | Shown, not used |
| The method run | The rung for the Theo packet (lib/core/ambient-framing.cjs:227 `resolveRoomRung`, read by lib/core/ambient-run.cjs and lib/core/research-planner/) | inside the four-value type | no | Used as the generic handle to Theo |
| The command resolver | `advisorOptsForRoom` (lib/workflow/command-resolver.cjs:360-380) | no | the same function | Only with the advisor on |

What the methods declare today (PROVEN by a count of frontmatter and of data/command-registry.json):

| Declaration | Commands | Skills and agents | Status |
|---|---|---|---|
| Job ids (`serves_jtbd`) | 113 of 113 rows in the registry; 16 distinct ids in use | n/a | generated |
| Job sentence (3 slots) | 113 | 141 | all provisional |
| Complexity domain (`fits_domains`, `cynefin_label_status`) | 73 files hold the key; 64 registry rows hold 1 or more domains (complicated 50, complex 33, disorder 15, clear 3, chaotic 0) | 72 files | all provisional |
| Problem type (definition level) | 0 | 0 | no field exists |

So the type axis has no data on the method side. The only type-to-method lists are the 4 fixed lists of lib/core/problem-type-router.cjs:64-99 (19 entries, unchanged since 2026-04-27 except the additive axes of 399) and the inferred column of the map document.

The map docs/JTBD-PROBLEM-TYPE-FRAMEWORK-MAP.md (2026-10-06, commit 2a666edf3, "working map, not a ruling"): what is still open.

| Item of the map | Open today | Evidence |
|---|---|---|
| The 9 Theo frameworks with no local command: Structured Trend Extrapolation, Process Mapping, 80/20 Rule, Issue Trees, Cynefin, Causal Loop Diagrams, Stock and Flow, 12 Leverage Points, Systems Mapping | 9 of 9 open as "no command has it as a registry framework" (0 of the 9 names is among the 38 framework names of data/command-registry.json). Partial cover in command text: 80/20 and Issue Trees are named in commands/structure-argument.md; Causal Loop and Leverage Points in commands/systems-thinking.md. Cynefin is now the domain card of Phase 400, not a method | PROVEN by a scan of the registry and of commands/*.md |
| Finding 1: WellDefined has no structuring step before grading | open: the WDP list is still grade, deep-grade, score-innovation, build-thesis, challenge-assumptions | lib/core/problem-type-router.cjs:80-86 |
| Finding 2: Wicked is the biggest hole | open: the Wicked list is still challenge-assumptions, find-bottlenecks, scenario-plan, explore-futures | :94-99 |
| Open item: a `problem_type` field in the job taxonomy after an owner ruling | open: lib/hmi/jtbd-taxonomy.json holds no `problem_type` | PROVEN |
| Open item: the 9 gaps through the Part 7 reuse check; a second Theo run | UNKNOWN: no record found in this step | not searched beyond the docs folder |

### 8.6 The target match as a three-part key

Key: the person's job x the problem type x the complexity domain, matched against each method's job statements, its problem type and its domains. The closest 3 methods, ranked, with a reason.

| Part of the key | On the person's side | On the method's side | Exists today |
|---|---|---|---|
| Job | From the words of the present message: the local match of 8.4 against the 20 ruled job sentences. With no match: the goal job of the room, then the job of the nest | `serves_jtbd` and the job sentence | The person's side is new. The method's side exists (provisional sentences) |
| Problem type | From the room: A1 and A2 (`readRoomAxes`), or the rung of the goal card. Null when unknown. Never guessed from the words | A declared type per method | The person's side exists. The method's side has NO data (0 methods). It needs an owner ruling on the inferred column of the map, or the 4 router lists as a first table |
| Complexity domain | From the room: the person's answer on the domain card (A3). Null when unknown | `fits_domains` | Both sides exist (provisional) |

How the rank is built, with the seams that exist:
1. Job: the match of 8.4 gives at most 3 job ids. A null type or a null domain is a wildcard; it removes nothing.
2. Type: the ledger already takes the key `job|problemType|stage` before the wildcard (lib/core/section-ruling-candidates.cjs:157-159). The smallest step is data: rows `job|<type>|*` in data/section-command-ledger.json, built at release time. No new lookup code.
3. Domain: the fit bonus for a method whose `fits_domains` holds the room's domain exists behind the advisor switch (lib/core/feyminto/next-move.cjs:296-300). The smallest step is to apply the same bonus on the default path.
4. The closest 3: one primary and 2 alternatives (`MAX_TIER_ITEMS = 3`, next-move.cjs:52), each with a reason line: the matched words, the job, and the type and the domain when they are known.
5. Theo gets generic handles only: the four-value type label, the domain label, a job id of the closed list, a canonical framework name. Never the words. In the hook there is no Theo call; Theo's ranking per key reaches the hook through the ledger that the release builds. In the tool path the existing handle-only call stays.
6. The person picks (OR-53). The domain and the type are set only by the person's card answers; the match never writes them.

What fits cut 1 and what does not:
- Fits: the job part (8.4) and the domain bonus on the default path, for the terminal and the Code tab. The type part as a wildcard.
- Does not fit without an owner ruling: a problem type per method (no data). The 9 framework gaps are method content, not selection: closing stage or a later phase.
- Ledger cover: the ledger has 10 job rows for 20 job ids (PROVEN). The job `build` has no row; a match on `build` falls back to the 2 commands whose `serves_jtbd` holds it. The fixture test must hold such a sentence.

## 9. Red tests on the staging branch that pin Larry

Run: stage tree at db8610775, clean before and after (`git status --porcelain` printed 0 lines both times). Each test ran with `env -i`, a temp HOME, USERPROFILE, TMPDIR, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME, and `MINDRIAN_BRAIN_URL=http://127.0.0.1:9`. Set: the 41 test files that name `larry-extended` (without the 3 excluded below) plus 5 carrier tests. 42 tests ran.

Red (6):

| Test | Result | Failing leg | Cause | A Larry text pin |
|---|---|---|---|---|
| tests/test-359-prose-budget.cjs | 16 passed, 2 failed | "B5: larry-extended outside the Decision Gates span is byte-untouched"; "B5: SKILL outside item 5 is byte-untouched" | 2 sha256 pins not re-based after 3 commits (section 5) | yes |
| tests/test-3696-voice-first-budget.cjs | PASS 11, FAIL 1 | "V7 the frontmatter is byte-identical to the base frontmatter" | 5 lines added to the agent frontmatter after the base fixture | yes |
| tests/test-3696-operation-doctrine.cjs | PASS 25, FAIL 1 | "RT1 ... KNOWN RT1 now passes: flip it to required" | A known-gap leg now matches 2 comment lines (defect N4) | yes (a runtime fact about Larry) |
| tests/test-mux-card-before-answer.cjs | PASS 18, FAIL 1 | "S3 every gateLedger.mintGate( call site stores a renderer" (lib/mcp/startup-operations.cjs) | Not a Larry text fault. A known red of tests/run-all-3696.sh:274 (`run_baseline`) | no (leg D1, the doctrine sentence in the agent, passes) |
| tests/test-115-surfaces-grep.sh | exit 1 | Assertion 5: a tester criteria block is missing from docs/testers/REGISTRY.md | Not a Larry text fault. A known red of tests/run-all-3696.sh:181 | no |
| tests/test-connector-exhaustive-coverage.cjs | 3 passed, 3 failed | Checks 1, 2, 5: 41 surfaces in neither list, 26 in both, "wired (244) + allowlisted (59) !== live (255)" | An old count gate (runner tests/run-all-1441.sh only). UNKNOWN if another gate replaced it | no |

The first 3 are also listed as red before the boundary quick in tests/run-all-261127-bnd.sh:20-22 (PROVEN), so they are red on origin/main too (CITED for origin/main: 261125-rtc-SUMMARY.md, "Release gate note").

Green (36): lib/mcp/no-instructions.test.cjs (18 passed); tests/test-114-substrate-preload.sh; test-115-persona-variants.sh (7 of 7); test-143.2-doctrine-presence.cjs; test-205-elevation-doctrine-floor.cjs (45 assertions); test-261125-runtime-core-forced-style.cjs (7); test-261127-bnd-shell-text.cjs (11); test-354-extract-shallow-contract.cjs (15); test-356-larry-contract.cjs (13); test-356-policy.cjs (36); test-359-forward-harness.cjs (38 of 38); test-36925-naming.cjs (30); test-3696-doctrine-presence.cjs (23); test-3696-holds-by.cjs (16); test-3696-identity-parity.cjs (28); test-3696-measure-voice.cjs (36); test-3696-one-next-move.cjs (14); test-3696-persona-drift.cjs (20); test-3696-rubric-eval.cjs (127); test-3696-skill-budget.cjs (11); test-3696-voice-reminder.cjs (34); test-383-card-fork.cjs (5); test-383-card-second-person.cjs (5); test-383-no-room-routing.cjs (6); test-383-plain-failure.cjs (6); test-386-sprout-guidance.cjs; test-canon-entry-38-sourced-claims-floor.cjs; test-chain-executor-part8-leak.cjs; test-doctor-class-g-effective-command.cjs; test-doctor-statusline-selftest-bash-invocation.cjs; test-gate-native-fire-w1.cjs (12); test-harness-manifest-precommit-wiring.cjs (9); test-larry-handoff-seam.cjs; test-larry-voice-mark-182.cjs; test-reverse-salient-persona.cjs; test-l9o-rooms-python-floor.cjs (18 passed after a second run: the first run had no `jq` on the stripped PATH and 1 leg failed for that reason only).

Not run (4), with the reason:
- tests/test-298-contract-parity.cjs: it writes into tracked files and restores them (:108, :127, :182).
- tests/test-209-declared-implies-wired.cjs: it runs a generator that writes a tracked file (:281). It is also a known red (tests/run-all-261127-bnd.sh).
- tests/test-114-turn-1-voice.sh: it starts a live `claude --print` call (:61).
- tests/test-3696-isolation.cjs: it does not name the agent; it archives the tree; left out.
The `claude` binary was not on the PATH of the run, so the validate leg of test-114-substrate-preload.sh was skipped by the test's own rule.

## 10. The smallest set of plans, with the order

| # | Plan | New or change | Content | Order in cut 1 |
|---|---|---|---|---|
| P1 | "Larry pins green" (a quick) | NEW | (1) Re-base `LARRY_OUTSIDE_GATES` and `SKILL_OUTSIDE_ITEM5` in tests/test-359-prose-budget.cjs with dated comments that name 09139519d, 0ed2f6d41, 4b1b9bab1 and the F1 commit. (2) V7 of tests/test-3696-voice-first-budget.cjs: compare with the base after the F1 rewrite and an explicit list of the 5 later lines, each with its commit; do NOT edit the fixture tests/fixtures/3696-persona-h/ (it is a history file: 404-04-PLAN.md:152; F1 step 8). (3) Add both tests as must-pass legs to the cut 1 gates (move test-359 out of "report only" in tests/run-all-402.sh:98, or add both to G-COMMON). (4) Option C1-9: the 1 sentence of agents/larry-extended.md:172, with the harness manifest digest regenerated (403-RESEARCH.md:95). No threshold moves | After F1 merges into the staging branch (F1 edits the same test file, 401-F1-PLAN-r3.md:504). Before 404-04 Task 2. No file shared with the 400.5, 400.2.1, 402-07 or 403 lanes (PROVEN by the file lists read in this step; UNKNOWN for 403-02, which edits 7 other agent files and regenerates data/harness-manifest.json: run them one after the other) |
| P2 | Plan 404-04 | CHANGE | (1) `depends_on` gains P1. (2) Task 0 Step 2: the 2 budget tests must be green on BASE. (3) Task 2: after Step 3, re-base `SKILL_OUTSIDE_ITEM5` with a dated comment; rule RL1 gains this 1 exception. (4) State in the plan that the sentence reaches no main-thread session (J3) | After P1, after 401-02 (dist), after O9 |
| P3 | "Larry voice research run" (a research plan in the 403 lane, or a quick) | NEW | (0) Two host probes on the installed version, from a marketplace install: the marker line of the forced style, and 1 marker line of the skill (the 2 host bugs of section 5.1). (1) One true composition cell: the agent body after F1, the style floor, the session-start text, the per-turn line, NO skill. (2) Run the 9 voice probes on it and on cell 2s; report per probe and per cell. (3) Run the 5 glyph probes of P4. (4) Output: a decision record with 1 question for the owner when the true cell is lower: move voice text into a loaded carrier, or accept. No carrier change in this plan. The planner decides: a new cell in the rubric (it moves tests/test-3696-rubric-eval.cjs), or the existing live cell 2s-live | After F1 on the staging branch. It needs a logged-in host in a terminal (the same kind of step as 401-03a and 403-01). Run no load test at the same time |
| P4 | "Voice mark check" (a quick) | NEW | Checks V-a and V-b in scripts/check-voice-style.cjs (log only, never a block); the rubric item and 5 probes of V-c; tests for both. No carrier text changes | Any time after stage 3. Before a Group C plan that merges the Stop hooks (J6). The evaluation part runs inside P3 |
| P5 | "Intent classifier match on the three-part key" | NEW DESIGN, then a plan | The design of 8.4 and 8.6 as a short EGM design with a Goldfish round (the base text: 405-PERSONA-DESIGN.md sections 5.3 and 5A.2 of r1, slices PS-4 names and PS-11). Then 1 plan: the match module, the source in `composeNextMove`, the 2 call sites, the domain bonus on the default path, the fixture test (sentences with the expected job; rooms with and without a type and a domain). Not in the plan: type rows of the ledger, until the owner rules a type per method | After 400.5 plan 04. The 400.5 plan 05 load test runs after it, or again after it |
| P6 | CUT-1-SCOPE.md | CHANGE | Section 1.8: replace "cut 1 holds none of it today" by rows for P1 to P5. Section 2: the order rules J1, J4, J5. Section 3.2: the owner items of section 12 below | Now |

Not needed for cut 1: a plan for PS-10, PS-12 (except option C1-9), PS-6, PS-9, PS-13.
A second document to change, GUESS: 405-PERSONA-DESIGN.md should record N1 (it still holds "69,337 (GUESS on how the host loads `skills:`)" at 405-PERSONA-DESIGN-r1.md:241, and "T and C have the voice today from hand text", 405-PERSONA-DESIGN.md:465).

## 11. For the Goldfish

### 11.1 The claims that change the cut 1 decision most if they are wrong

Claims 1 to 5 are the 5 that move the cut 1 decision most. Claims 6 to 14 came with the later inputs of this step (the dispatcher, F1, the 2 tags, the official documentation).

1. "Plan 404-04 cannot pass on the staging base." Check: 404-04-PLAN.md:210 and :250; run `node tests/test-359-prose-budget.cjs` and `node tests/test-3696-voice-first-budget.cjs` in the stage tree with a temp home; read tests/test-359-prose-budget.cjs:120-127 and :218-222. If Step 6 of Task 2 ("its Task 0 result or better", :248) outranks the verify line, P1 is not a need of the plan, only a repair.
2. "The main-thread Larry runs without the larry-personality skill." This is CITED, not PROVEN here. Check: 400.1-RESEARCH.md:81-93; then a fresh host run on the current Claude Code version with a marker line that only skills/larry-personality/SKILL.md holds. If the host loads the skill, P3 loses its reason, N1 and N2 fall, and joint J3 is not weak.
3. "The selector reads no word of the person, and the 4 observed methods come from the room's section." Check: `grep -n -i "userText\|user_text" lib/core/feyminto/next-move.cjs` (expect 0); lib/mcp/tools/sensors.cjs:476-515; lib/core/navigation-engine.cjs:1239; data/section-command-ledger.json rows `find-problem`, `understand-market`, `model-finances`. Attack: does a sensor (lib/core/insight-sensors.cjs) ever emit a command through `resolveOffer` from the text? If yes, the design of 8.4 has a second path to remove.
4. "A token match on 20 job sentences can find the job." UNKNOWN, and the cut 1 place of OR-63 rests on it. Check: data/job-vocabulary.json (the 20 sentences); write 10 real person sentences and score them by hand. If the match is weak, P5 needs another local method or moves to cut 2.
5. "No check tests the fit of the glyph, and the model chooses it." Check: lib/hmi/voice-color-mark.cjs:239-297; scripts/check-voice-style.cjs:160-176; scripts/intent-classifier.cjs:1340-1380 (no glyph line in the block); evals/larry-voice/rubric.json item R1. Attack the measurement of 7.2: it counts text blocks of development sessions.
6. "The per-turn voice line still reaches the model after the 400.5 dispatcher." CITED only (400.5-DESIGN.md:98, rule 6). UNKNOWN: a test that names the line in the dispatcher output (grep of 400.5 plan 02 found none). If the dispatcher drops it, cut 1 removes a Larry carrier from the terminal.
7. "F1 changes what Larry's body is for the host, and nothing else." Check: 400.1-RESEARCH.md:241; agents/larry-extended.md:27-39; the diff of commit 2a772e4db. Attack: after F1 the host reads `connector`, `hitl_shape`, `layer` and the 4 job keys as frontmatter keys of the main agent. Is one of them a key the host acts on?
8. "The problem type and the domain order nothing on the default path." Check: lib/core/feyminto/next-move.cjs:276-300 and :868-902 (both reads sit behind `advisorEnabled()`); lib/core/decision-advisor/shortlist.cjs:59-61; data/section-command-ledger.json (every key ends with `|*|*`); lib/core/section-ruling-candidates.cjs:149-159; lib/workflow/f-selector-ranker.cjs:418-434. Attack: is there a third reader (a sensor, the cold-room path, lib/workflow/command-resolver.cjs) that orders by type or domain with the advisor off? If yes, section 8.5 understates what works.
9. "No method declares a problem type; 73 command files declare a domain; all job sentences on methods are provisional." Check: `grep -l "^fits_domains:" commands/*.md | wc -l`; `grep -h "^job_sentence_status:" commands/*.md skills/*/SKILL.md agents/*.md | sort | uniq -c`; a search of the frontmatter for a type key. If a type field exists under another name, the type part of the key fits cut 1.
10. "9 of the 9 framework gaps of the 2026-10-06 map are open." Check: docs/JTBD-PROBLEM-TYPE-FRAMEWORK-MAP.md:55 against the `frameworks` lists of data/command-registry.json. The test of this step was "is the name a registry framework of a command". A reviewer can hold that commands/structure-argument.md and commands/systems-thinking.md close 4 of them in practice.
11. (docs, D1) "The forced output style is the documented main-thread carrier, and the repository has it." Check: output-styles/destijl.md:1-6 and :16-30; the output-styles page. Attack: does `keep-coding-instructions: true` change what the style displaces? Does the style load when another plugin's forced style loads first ("first loaded plugin wins")? If the style can lose, the terminal has no documented voice carrier at all.
12. (docs, D4) "The 2,000 byte budget of the MCP instructions is an old limit." Check: lib/mcp/no-instructions.test.cjs:84-91; lib/mcp/runtime-instructions.cjs:10-14; the mcp page ("For MCP server authors"). Attack: the unit is characters in the docs and bytes in the test (the string holds 5 glyphs of 3 or 4 bytes each); and the served string must still work on a host that cuts at 2,048.
13. (docs, D6) "The 400.2.1 web screen can be narrowed with `agent_type`." Check: 400.2.1-DESIGN.md:25 and 400.2.1-VERIFICATION.md:299 in $HOME/dev/MindrianOS-Plugin-40021s; the hooks page. Attack: the main thread runs as the agent `larry-extended` through the settings key, so `agent_type` can be present on the main thread too; a narrow rule keyed on "any `agent_type`" would then screen nothing less.
14. (docs, D8) "Chat ignores local stdio MCP servers." This is the top risk of cut 2. Check: the platform-support page; docs/CLAUDE-SURFACE-MODEL.md (the device bridge row and UNVERIFIED items); 405-SPIKES.md:132-139 (legs SP6a to SP6f are open). If the page is right and the bridge does not carry the server, every 405 slice for the chat stands on nothing.

### 11.2 The weakest joints of the skeleton

- S1 to S4: the 3 facts that only the person sets (goal job, problem type, domain) are stored in S1; S4 uses the first one and almost ignores the other two (section 8.5). The method side has no type data, so the three-part key stands on 2 legs.

- S2 to S3: the full agent loads through a deprecated settings key (L6). No plan owns the proof.
- S2 to S3: the skill that defines the voice does not load (N1); the rule of OR-30 is written into it (J3).
- S3: only 1 sentence has one source; 3 pins are red; a plan that edits a Larry file is not forced to run them.
- S1 to S4: a session with no binding can take the machine-wide room, and the block then speaks for another room (scripts/intent-classifier.cjs:1210-1230).
- S4: the selector does not hear the person (N5); the capability mark is false for the chat (L1).
- S4 to S7: the engine knows a move and the glyph does not come from it (section 7).
- S7: the evaluation that should prove the voice measures a composition that does not ship (N2).
- S0 in the chat: every check that reads the reply is absent there (CITED).

### 11.3 Reading list (12 files)

Each claim of 11.1 names more lines to check. A reviewer with no context starts with these 12 files:

1. This file.
2. 405-claude-desktop-chat-and-code/405-CONTEXT.md, lines 98 to 140 (the rulings).
3. $HOME/dev/MindrianOS-Plugin-405/.planning/CUT-1-SCOPE.md, sections 1 and 2.
4. 404-theo-recipes/404-04-PLAN.md, lines 1 to 40, 140 to 160, 180 to 255.
5. 401-hygiene-and-cheap-context-cuts/401-F1-PLAN-r3.md, lines 470 to 512.
6. 400.1-efficiency-research-verify-the-2026-11-24-efficiency-finding/400.1-RESEARCH.md, lines 81 to 93, 241, 312 to 319.
7. 405-claude-desktop-chat-and-code/405-LARRY-EXAM.md, sections 1, 3, 4, 8.
8. $HOME/dev/MindrianOS-Plugin-405/.planning/LARRY-OFFICIAL-DOCS-RESEARCH.md (18 lines).
9. Stage tree: agents/larry-extended.md (whole file).
10. Stage tree: tests/test-359-prose-budget.cjs, lines 55 to 130 and 196 to 224.
11. Stage tree: lib/core/feyminto/next-move.cjs, lines 229 to 400 and 854 to 905.
12. Stage tree: lib/hmi/voice-color-mark.cjs.

## 12. Open questions and what this step did not do

Owner items that this map finds (one plain question each; the main session asks):
- O-A. May the 2 Larry pins be re-based to the present text (after F1), with the 5 later frontmatter lines recorded as accepted? Recommendation: yes. Why it matters: without it plan 404-04 cannot pass, and Larry's text has no working guard.
- O-B (persona O-2, still open). May "powered by Claude" leave every place? It decides whether the identity text changes in cut 1.
- O-C (persona O-4, sharper after OR-63). When the person's words name one job and the room names another, do the words win? Recommendation: yes above a score floor, with 1 line on what the room would give.
- O-D. Is the reading of OR-57 right: "the research to larry-extended" is the voice question of Phase 400.1 that has no owner (P3)?
- O-E. May each method get a problem type from the inferred column of the 2026-10-06 map (docs/JTBD-PROBLEM-TYPE-FRAMEWORK-MAP.md, section 1), marked provisional like the domains? Recommendation: yes, as provisional data after cut 1; in cut 1 the type is a wildcard. Why it matters: without it the three-part key has no type on the method side.

Not done by this step:
- No host run. Every statement about what a host loads is CITED or GUESS.
- No run of the classifier on a fixture room. Section 8.3 explains the observed block from code and data.
- No read of 401-03, 401-06, 402-11 for carrier edits (marked U in section 2.2).
- No test run on origin/main, on the F1 branch or on the 400.2.1 lane.
- The Write tool refused a helper script outside the worktree (the worktree path guard). The test loop ran as one shell command; its logs are in the session temp folder and are not kept.
- No file changed in any repository except this file.

STATUS: DONE
CHANGED: $HOME/dev/MindrianOS-Plugin-405/.planning/LARRY-EXTENDED-PHASE-MAP.md (this file; no commit)
VERIFIED: 42 tests in the stage tree with a temp home (36 green, 6 red; the tree was clean before and after); `git log origin/main` over the carriers (121 commits) with the first release tag of each; `git diff origin/main...<branch>` over the carriers for every local branch; byte counts of the agent, the skill, the style and the served string; the open state of the defect lines at db8610775; counts of job sentences (254 provisional, 20 ruled) and of domain declarations (73 command files); the ledger rows of the 4 observed methods; the readers of the problem type and the domain; the 9 framework gaps against the registry; a glyph count over 108 local session files; `claude --version` (2.1.332).
UNVERIFIED: every behaviour of a live host; the 2 host bugs on 2.1.332; N1 on the current Claude Code version; the voice line through the 400.5 dispatcher; the quality of a lexical match on job sentences; the pages behind the 2 research files (read as summaries only); rows marked U and C in section 2.
RISKS: branch tips move while builds run (work/401-f1, work/405-desktop); a line number in this file can be 1 commit old. The reading of OR-57 in section 0 line 6 is a GUESS. Plan P5 adds work to a hook with a time cap. This file grew by 5 added inputs during the step; sections 1.2, 5.1, 8.5 and 8.6 were written last and had the least cross-checking.
NEXT: Start the Goldfish round on this file with the reading list of 11.3 and the 14 claims of 11.1; then write plan P1 and change plan 404-04.
