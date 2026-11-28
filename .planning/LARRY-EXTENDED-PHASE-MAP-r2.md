---
kind: Elephant map (EGM research step; read only; no code change; no git write command). The skeleton document of the program (OR-64)
state: r2 resolved after Goldfish round 1; owner inputs through OR-67; retains the 2 research files of 2026-11-28
date: 2026-11-28
rulings: "OR-30, OR-37, OR-38, OR-39, OR-41 to OR-44, OR-47, OR-53, OR-56, OR-57, OR-61 to OR-67 (405-CONTEXT.md lines 98 to 143)"
snapshot: "origin/main 88c8306e7 (2.0.0-beta.96 in the files; last tag v2.0.0-beta.95). stage/400.5-405 db8610775. work/401-f1 02a5f2202 (a build session writes there). work/400.2.1-on-stage 6db713969. work/400.5-icm-routed-hooks ff96fdd52. work/405-desktop 904dda072 (it moves)."
marks: "PROVEN = the Elephant read the file or ran the command in this step. CITED = another document says it; the Elephant did not repeat the proof. GUESS = inference. UNKNOWN = searched and not found, or not checked."
trees: "405 tree = $HOME/dev/MindrianOS-Plugin-405 (planning). Stage tree = $HOME/dev/MindrianOS-Plugin-stage (code at db8610775). 4005 tree = $HOME/dev/MindrianOS-Plugin-4005. Code paths are relative to the stage tree. Planning paths are relative to .planning/phases/ of the 405 tree unless a tree is named."
protocol: "$HOME/.claude/protocols/agent-interaction-protocol.md applies."
---

## Resolution table for Goldfish round 1

| Review item | Outcome | Resolution and evidence |
|---|---|---|
| Implementation B1 | FIXED | Section 10 P3 names `--plugin-dir` against the stage tree for every host probe. |
| Implementation B2 | FIXED | Section 8 removes the no-text byte-identity claim. The domain bonus is removed from cut 1. |
| Implementation B3 | FIXED | Section 10 places P5 after 400.5 plan 04 and its census. Plan 05 follows P5 and repeats its arms if needed. |
| Implementation B4 | FIXED | Section 12 keeps only O-D open. OR-67 closes O-A, O-B, O-C, and O-E. Section 10 names the resulting gates. |
| Implementation M1 | FIXED | Section 10 places P1 after F1 and before 404-04 Task 0. |
| Implementation M2 | FIXED | Section 10 moves the existing pin tests to must-pass legs and identifies the runner. The old report-only line is corrected to `tests/run-all-402.sh:99`. The `run-all-359.sh:66` leg uses `run_if`; `run-all-3696.sh` lists V7 as a required `run` leg at line 147. The historical reason these commits landed despite the failures is that the carrier plans did not share a must-pass gate. P1 records this as the process gap and verifies the exact path for each pin change. |
| Implementation M3 | FIXED | Section 10 P1 lists the exact accepted pin locations, dated F1 and later edits, and the sentence's byte budget. The current stage test reports the agent body at 12,735 of 12,752 bytes. |
| Implementation M4 | FIXED | Section 10 P2 names the plan owner action, changed plan fields, sentence location, pin change, and rerun of the plan check. |
| Implementation M5 | FIXED | Section 10 P3 gives pass criteria, probe count, install method, lane, and owner decision route. The voice decision is now a bounded authorized change. |
| Implementation M6 | FIXED | Section 10 P4 names the test files, log fields, denominator, thresholds, rubric item, re-pin, and card-turn probe. |
| Implementation M7 | FIXED | Section 8 chooses token overlap, sets numeric gate and held-out split, names who drafts and reads fixtures, timeout, and failure fallback. |
| Design B1 | FIXED | Section 8 defines one input, job-id-only matching, one composer, both tier-candidate paths, type lookup code, and a held-out gate. |
| Design B2 | FIXED | Sections 7 and 10 put the black-square rule in the loaded forced output style in cut 1. P4 measures it in the Stop log. |
| Design M1 | FIXED | Section 10 P3 authorizes a bounded voice-core edit in `output-styles/destijl.md`; section 7 defines the score and byte limits. Section 8 suppresses the next-move line on no match and names the unbound-room case. |
| Design M2 | FIXED | Section 1 adds a failing-test column, a measurement layer, place dimension, and explicit memory and claims placement. Section 1.1 adds the OR-64 review procedure. |
| Design M3 | FIXED | Section 8 keeps reasons ephemeral and inside the Part 8 egress guard. Theo receives only closed-list handles. |
| Design M4 | FIXED | Sections 7, 8, 10, and 12 resolve the glyph, product identity, classifier gate, and provisional type decisions by OR-67. |
| Design M5 | FIXED | Section 10 makes P5 a designed and reviewed stage item with owner fixture review. The bounded plan is explicit. |
| Code details M1 | FIXED | Section 8.3 adds type lookup code. Stage code confirms `buildLedgerCandidates` checks exact then wildcard keys, while the selector calls it without a type (`lib/core/section-ruling-candidates.cjs:143-159`; `lib/core/feyminto/next-move.cjs:866`). |
| Code details M2 | FIXED | Section 8.2 requires reading `lib/brain/chain-recommender.cjs:194-215` and `scripts/suggest-next-command.cjs:300-320` before type changes. |
| Code details M3 | FIXED | Section 10 P1 names both runners and the observed bypass gap. Whether a release gate runs `run-all-3696.sh` remains unverified and is stated as such. |
| Code details M4 | FIXED | Sections 8.1 and 8.3 explicitly cover both candidate paths, including `navigation-engine.cjs:1273-1304`. |
| Minor set | FIXED | Corrected `tests/run-all-402.sh:99`, named `brain_md_recommended_marker_rendered`, added valid-color and denominator log fields, and joined card turns to reply checks. P1 only rebases pins and no longer regenerates the shared manifest. |

Blockers and majors: FIXED 22, CONTESTED 0, OWNER 0. The minor findings are also fixed in one grouped row: P1 only rebases pins and does not touch the shared manifest; P4 states its relation to 402-09; card and reply blocks are joined; token overlap is the one method; the P4 probe checks Stop tool-call input; and valid mark color plus the per-turn denominator are logged. No review finding is left without an outcome.

# LARRY-EXTENDED PHASE MAP: the skeleton of MindrianOS

## In plain words (for the owner)

The first cut repairs Larry's text guards, makes the loaded style carry the needed voice and black decision rule, and teaches the picker to match the current message to a job. The classifier only offers methods. The person still chooses. A quality gate can turn the new match off if its held-out results are weak. Chat work remains for cut 2.

The tests on the stage snapshot show why the pins need a reset. The current body and skill contain accepted later text, while the test hashes still expect older text. OR-67 permits the reset. P1 puts those checks in a required gate before 404-04.

Only O-D remains open. The problem type per method is provisional in cut 1 by OR-67. Claude stays named, after MindrianOS is explained.
## 0. The answer in 13 lines

1. The method type and complexity domain have weak effects today. The normal selector does not use the type key and the domain bonus is behind the off-by-default advisor. No method declares a type. Section 8.5.
2. The loaded output style is the documented forced carrier. Cut 1 adds the plain product identity there. The skill alone does not carry the terminal voice. Section 7.
3. Two pin tests fail on the staging tree after F1. OR-67 authorizes rebasing them to current text and making them required.
4. Plan 404-04 needs the pin tests green at Task 0. P1 must precede that task.
5. The selector does not match the person's words to a job. Section 8.
6. The classifier will use only the current message. The match returns closed-list job ids. One composer builds the candidate pool for both engine paths.
7. No job match means no next-move line. An unbound session does not use a machine-wide room for this match.
8. Theo validation uses generic closed-list handles only. The reason line stays in memory for the reply and is excluded from persisted traces.
9. The problem type per method is provisional data in cut 1 under OR-67. The type lookup is new code.
10. OR-62's black square rule goes into the loaded output style in cut 1. A Stop log checks actual gate turns.
11. The voice gets a bounded improvement only if its loaded-cell score misses the threshold. The style edit has a 600-byte maximum addition.
12. P5 follows 400.5 plan 04 and its census. The classifier output contract stays unchanged until plan 04 completes.
13. O-D is the only owner question still open. See section 12.


## 1. The skeleton: 9 layers, bottom to top

A layer gives a guarantee to the layer above it. The guarantee is "the Larry contract at that layer". A plan that changes a file of a layer must keep that contract.

| Layer | Name | What it must guarantee to the layer above (the Larry contract) | Files that carry it (PROVEN to exist in the stage tree) | State of the guarantee today | Test that fails when the contract breaks |
|---|---|---|---|---|---|
| S0 | Boundaries (Canon Part 8, Part 9) | No room content or personal words reach Theo. Only a person confirms a claim. A gate answer comes only from a card. | scripts/part8-egress-guard-hook.cjs; scripts/brain-response-sanitize-hook.cjs; scripts/mindrian-brain-mcp-client.cjs; lib/mcp/gate-ledger.cjs; lib/mcp/tools/claim.cjs; scripts/card-before-answer-hook.cjs | Holds by code in terminal and Code tab. Chat hooks do not run. | `tests/test-decide-part8-invariant.cjs`; new P5 reason-egress fixture |
| S1 | Room, graph, memory, and claims | One room per session. Read before speech. Record a turn. Room holds the person's goal job, problem type, and domain. Claims retain provenance and proposed or confirmed state. | lib/core/resolve-active-room.cjs; lib/core/navigation.cjs; room.db; lib/core/section-registry.cjs; lib/core/problem-axes.cjs; lib/core/navigation/cause-effect.cjs; data/cynefin-domains.json; lib/mcp/gate-ledger.cjs; lib/mcp/tools/claim.cjs | An unbound session can fall back to a machine-wide room. Chat turn recording remains open. | `tests/test-resolve-active-room-canonical.cjs`; `tests/test-typed-claim-writer.cjs` |
| S2 | Runtime, hooks, MCP, and host loading | Each carrier reaches the model in the shape and time the host reads. Frontmatter is read in full. One process answers each prompt. | hooks/hooks.json; scripts/session-start; scripts/mindrian-mcp-server.cjs; frontmatter of 255 surface files | F1 repairs frontmatter handling. 400.5 consolidates the prompt hook. | `tests/test-frontmatter-schema-reconcile.cjs`; 400.5 plan runner legs |
| S3 | Rules and carriers by place | One identity, label, glyph list, and rule set in each place. A pin test fails when a carrier moves. | lib/hmi/larry-identity.cjs; agents/larry-extended.md; output-styles/destijl.md; lib/mcp/runtime-instructions.cjs; scripts/session-start; skills/larry-personality/; references/personality/; settings.json | Identity has one source. Voice rules conflict. Three pin legs are red on the supplied stage snapshot. | `tests/test-359-prose-budget.cjs`; `tests/test-3696-voice-first-budget.cjs`; `tests/test-3696-operation-doctrine.cjs` |
| S4 | Selection: classifier and next move | A job offer fits the person's words, problem type, and domain. Only runnable methods are offered. The person picks. | scripts/intent-classifier.cjs; lib/core/navigation-engine.cjs; lib/core/insight-sensors.cjs; lib/core/feyminto/next-move.cjs; lib/core/feyminto/capability.cjs; lib/mcp/tools/sensors.cjs; data/section-command-ledger.json; data/job-vocabulary.json | Current selection follows room section and may print a line on abstention. | New `tests/test-larry-intent-match.cjs` fixture fails on a wrong top-three, false offer, or emitted line on no match |
| S5 | Gates | A material step waits for a yes on its card. A fork is a card or a clear choice line. | scripts/check-card-fire.cjs; scripts/card-before-answer-hook.cjs; gate_render; gate_answer; Shape F renderers | Terminal gate code holds after the staging fix. | `tests/test-card-fire-relevance-gate.cjs`; `tests/test-gate-native-fire-w1.cjs` |
| S6 | Method run, with or without Theo | Theo gives steps, use them. If Theo is silent, use own text with the fixed label. Never invent a Theo result. A helper starts clean. | commands/*.md; skills/*/SKILL.md; agents/*.md; lib/core/refusal-messaging.cjs; lib/core/framework-recipe/; Brain shim | Refusal rule is written. Framework recipe is not built. | `tests/test-399-one-selector-fence.cjs`; recipe contract test: NONE until P2 adds it |
| S7 | What the person hears and sees | Voice matches the larry-personality standard. Glyph fits the move. Label explains MindrianOS and names Claude as the model. Theo is clear. | output-styles/destijl.md; agents/larry-extended.md; lib/hmi/voice-color-mark.cjs; scripts/check-voice-style.cjs; evals/larry-voice/; README.md | Voice evidence comes from the loaded style in terminal and Code. Chat remains cut 2. | Voice rubric item `voice-core-in-loaded-cell`; P4 black-gate log acceptance; chat: NONE until cut 2 |
| S8 | Measurement and release gates | Every contract has an observable result, a named threshold, and a gate that stops a broken release. | test runners; evals/larry-voice/; hook logs; `scripts/verify-release` | Existing pins are inconsistent with post-F1 accepted text. | P1 must-pass runner legs; P3 rubric gate; P4 log test; P5 held-out fixture gate |

Place is a cross-layer dimension: terminal, Code tab, and Desktop chat each get a carrier, load proof, and acceptance. Chat items stay in cut 2 under OR-56 and OR-66.

OR-64 procedure: before a plan changes a carrier, map it to a layer and place, state the contract, name the failing test and measurement, verify the carrier loads, then run a fresh Goldfish review. After each stage merge, rerun its gate on the staging tip. This adds no new files in this resolution.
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

| # | Item | Why | Order and acceptance |
|---|---|---|---|
| C1-1 | F1 on the agent and personality skill surfaces | OR-56; foundational carrier work | Stage 3. Acceptance: G-401 and body-byte proof. |
| C1-2 | Shell line fix L4 | OR-33; protects the person's words | Already on stage at 08493ce74. |
| C1-3 | Pin repair. Rebase B5 and V7 to accepted post-F1 text. Make both required runner legs. | OR-67 O-A | P1 after F1 and before 404-04 Task 0. Both stage tests pass against the new baseline. Keep later edits named and dated. |
| C1-4 | P2 change to 404-04 | The plan adds a sentence and currently forbids test edits | P2 updates `files_modified`, truth line, Task 2 text, pin exception, and plan-check procedure. Run plan check after edit. |
| C1-5 | P3 loaded voice check and bounded voice correction | OR-39; the person must hear the voice from a loaded carrier | Probe the style marker with `--plugin-dir` on stage. Add the first-reply product identity rule. If true-cell score is below 80%, add the voice core to `output-styles/destijl.md`. Total addition max +600 UTF-8 bytes. Acceptance: score at least 80% or explicit failed gate, and byte cap. O-D does not block this authorized experiment. |
| C1-6 | P4 voice mark check and black gate rule | OR-62 | Add black-square rule to loaded style in cut 1. Stop log records `glyph_color`, `gate_turn`, and `glyph_correct`. Acceptance on 20 gate turns: 20 black marks, zero missing; log-only check. |
| C1-7 | P5 local intent classifier and method type lookup | OR-63, OR-67 O-C and O-E | After 400.5 plan 04 census. Job matcher takes one current message and returns ids only. One composer builds candidates for both paths. Type lookup code uses provisional method types. Gate: at least 80% top-3 accuracy and at most 10% false offers on held-out sentences. |
| C1-8 | No-match and unbound-room behavior | The current line prints on abstention and can use the machine-wide room | P5 suppresses the line when no job clears the floor. An unbound session abstains rather than reading machine-wide room state. Acceptance fixtures cover both. |

Everything chat-specific stays cut 2 under OR-56 and OR-66.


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

### 7.1 Who chooses the glyph and where it loads

The model chooses from prose today. The engine does not pass a move glyph in its decision block. `scripts/intent-classifier.cjs:1340-1380` has no glyph field. Code helpers exist, but their callers only serve the statusline. The output style at `output-styles/destijl.md:4` has `force-for-plugin: true`; it is the cut 1 carrier for a person-facing black-square rule. The style is 8,119 bytes in the supplied stage tree. Chat remains out of scope.

### 7.2 Existing measurement and its limit

The Stop hook detects invalid mark form but does not log the valid color. It does not block. The rubric checks presence, not fit. In the prior map's 108 development session files, 26 of 28 replies ending in "Your call:" lacked a black opener. That sample could not join separate card tool calls to replies. Treat it as a signal, not a pass result.

### 7.3 Cut 1 rule and measurement

The loaded style says: when the reply asks the person to decide, or a gate card fired in that turn, open with the black square. When neither is true, do not use black. A card and its follow-up reply are one gate turn for measurement. The Stop check logs `glyph_color`, `gate_turn`, `glyph_correct`, and a turn id. It logs no reply text.

P4's acceptance is 20 observed gate turns, all with black, no missing glyphs, and no false black marks in 20 non-gate turns. The log is a measurement. It does not claim that the current code enforces the glyph. Enforcement in cut 1 is by loaded carrier instruction, with the log check deciding whether it holds in real replies. If the check fails, the black rule remains a failed release gate and needs a code-side selector before cut 1 can claim success.

### 7.4 Bounded voice change

P3 scores the true terminal composition: agent body after F1, forced style, session-start text, and per-turn line, with no skill assumed. Run with `--plugin-dir` pointing at the stage tree. The local judge scores the 9 voice probes. If the true-cell score is below 80%, add the compact voice core to `output-styles/destijl.md`. The maximum addition is 600 UTF-8 bytes, measured with `Buffer.byteLength`; the stage style baseline is 8,119 bytes. A result above 80% means no voice-core addition. A result below 80% means add the voice core, then score again. A score below 80% after that edit fails acceptance and moves the voice issue to owner review. This is the measurement that decides the change.

P3 and P4 run after F1. P1 only changes pin tests and runners. It does not regenerate `data/harness-manifest.json`; 403-02 owns that file. P4 runs after 402-09 if that optional Group C plan joins cut 1, and before any Group C merge that shares the Stop hook. Re-run the rubric pin after adding its new item. The identity says MindrianOS first, describes its method and memory, and names Claude as the underlying model, per OR-67 O-B.


## 8. The intent classifier (OR-63)

### 8.1 Current paths verified in stage

The hook derives `turn.userText` from up to two stored turns plus the current message. The method selector does not read this text. `suggest_next` passes `user_text` to sensors but calls `resolveNextMove` without text. `formatEngineDecisionBlock` prints `next_move` even when the offer abstains. An unbound session can resolve to the machine-wide room.

Candidate construction has two paths. `composeNextMove` normally builds from the selected room or nest job. If no `ctx.tierCandidates` exists, `navigation-engine.cjs:1273-1304` builds ledger candidates as a fallback and passes `problemType`. P5 must feed the same matched job ids through both paths. An edit only in `composeNextMove` is incomplete.

### 8.2 Method data and live type readers

The stage tree has 20 ruled job vocabulary ids. Command and skill job sentences are provisional. The methods have no problem-type field. Domain declarations are provisional. Before changing type selection, P5 reads `lib/brain/chain-recommender.cjs:194-215` and `scripts/suggest-next-command.cjs:300-320`. They already read the room type with the advisor off. Canon Part 7 requires reuse or an explicit reason not to reuse.

### 8.3 P5 design

1. **One input.** The current user message only. Do not concatenate stored turns. Use the same message value already available at the hook and MCP tool boundary. No match means abstain.
2. **Local match.** Compare against the 20 closed job ids and their job sentences. Use token overlap with the existing stop-word list. Return at most three ordered job ids only. Do not return scores, methods, prose, or a candidate pool from the matcher.
3. **One composer.** The composer receives those ids and the room's type and domain, then builds the method pool. Wire both the `composeNextMove` route and the `navigation-engine.cjs:1273-1304` fallback to this composer. Include `suggest_next` with the same composer. The composer returns at most three runnable method ids.
4. **Type lookup is new code.** OR-67 O-E makes each method's inferred problem type a provisional field. Add a lookup from job id and type to method ids. The existing ledger does not cover that key: the selector calls `buildLedgerCandidates({ jobId })` without type, and `ledgerRating` reads the wildcard job key. The fallback passes type at `navigation-engine.cjs:1295-1298`, but that does not fix the normal selector.
5. **Complexity bonus.** Remove it from this cut. It currently exists only behind the advisor shortlist and there is no default-path bonus. Do not add a second ranking rule until a separate measured design.
6. **Theo validation.** After the local pick, ask Theo to validate using only closed-list handles: matched job id, problem type, domain, and canonical framework names. Never send user text or a reason line. A silent or failed Theo call does not delay or veto the local pick. The person's words win above the numeric floor, per O-C.
7. **Reason line and Part 8.** Render a reason from matched words in the current response only. Do not store it in room state, traces, logs, or the decision record. Put the reason field inside the existing Part 8 egress guard. Add a negative egress test proving that no reason text reaches Theo or persistent output.
8. **No match behavior.** If there is no job above the score floor, print no `next_move` line. If the session has no binding room, do not fall back to the machine-wide room for this match. Do not use a stale room job as a substitute for unmatched current words.
9. **Quality gate.** Build 30 sentences. Codex drafts all 30 from job vocabulary and method sentences. The owner reads and approves the fixture before scoring. Keep 20 for development and 10 held out. Pass only if held-out top-3 job accuracy is at least 80% and false offers are at most 10% of held-out no-match sentences. Report both numbers and the confusion list. If the gate fails, do not enable the matcher; keep the current selector and mark P5 blocked pending a better local method or revised fixture.
10. **Time gate.** The hook has a 1,200 ms engine budget. Set P5's matcher and composition budget to 100 ms, with timeout returning no match. Verify by the P5 fixture runner and the 400.5 load arm.

The type lookup changes only after reading both live readers in 8.2. Its test proves the declared type changes the candidate pool on the default path. The classifier output contract remains unchanged until 400.5 plan 04 and its census are complete. No-text byte identity is not a requirement because the type lookup itself may change the offer.

### 8.4 Acceptance details

P5 adds tests for current-message-only input, both `tierCandidates` paths, type lookup, reason egress, no next-move line on abstention, and unbound-room abstention. The matcher returns job ids only. Candidate methods come from the single composer. Theo tests assert only allowed handles are sent, and that timeout leaves the local pick intact.

The classifier's measured held-out split is the go/no-go gate. Do not move P5 into cut 2 solely because the gate fails. The failure result is explicit: disable the new matcher, retain existing behavior, and return a revised design for another Goldfish review.


## 9. Red tests on the staging branch that pin Larry

Historical map run: stage tree at db8610775. This turn reran only `tests/test-359-prose-budget.cjs` and `tests/test-3696-voice-first-budget.cjs` with temporary HOME and MINDRIAN_HOME values. The results below are from the historical 42-test run, not this turn.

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

## 10. Plans and stage slots

The base and slot names use `.planning/CUT-1-SCOPE.md` section 2. Stage tree means the local `stage/400.5-405` tree. Any file not yet present on that tree is a planned edit, not a verified implementation fact.

| Plan | Base | Stage slot | Blocks | Acceptance |
|---|---|---|---|---|
| P1 Larry pins green | Stage 3 after F1 merges | Stage 4, before 403-02 and 404-04 Task 0 | F1 and clean stage base. Must explain why `tests/run-all-359.sh:66` and `tests/run-all-3696.sh:147,242` did not stop the prior edits. Whether the release gate calls run-all-3696 remains unverified. | Rebase B5 and V7 to current text under OR-67 O-A. Record the five accepted lines for V7: the Quick 261108-es3 comment line (commit 09139519d), then `job_when`, `job_want`, `job_so`, and `job_sentence_status` (commit 4b1b9bab1). The F1 step is a later, named base change. For B5, record agent edits 09139519d and 4b1b9bab1, and skill edits 0ed2f6d41 and 4b1b9bab1. Preserve history fixture. Make tests/test-359-prose-budget.cjs and tests/test-3696-voice-first-budget.cjs required in G-COMMON or G-402. Run both runners and plan check. |
| P2 404-04 correction | Stage base with F1, P1, and 401-02 dist | Stage 4 Task 0 and Stage 5 Tasks 2 and 3, in CUT-1-SCOPE order | P1; 401-02; O9 remains governed by CUT-1-SCOPE unless its recorded delegation applies | Update `files_modified`, truth line, Task 2 file list, new sentence and carrier location, test pin exception, and who edits. Run the plan check after edits. Task 0 sees both pin tests green. |
| P3 loaded voice probe and bounded correction | Stage tip after F1 | Stage 4 after P1; before carrier-changing Group C work | F1. No Desktop session. Do not use marketplace install. | `claude --plugin-dir /home/jsagi/dev/MindrianOS-Plugin-stage --print` marker probe; score nine probes against true composition. Below 80% authorizes at most +600 UTF-8 bytes in output-styles/destijl.md. At or above 80% no edit. Re-run rubric test. Failed post-edit score fails the gate. |
| P4 voice mark rule and log | Stage tip after F1 | Stage 4 after P3; before Group C Stop-hook merge, and not during 400.5 load arms | F1, P3 carrier freeze | Add loaded-style black rule. Update scripts/check-voice-style.cjs log-only fields `glyph_color`, `gate_turn`, `glyph_correct`; `tests/test-3696-rubric-eval.cjs` gets rubric item `V_GATE_FIT` and is re-pinned. Add a probe that joins Stop input tool calls to card firing. Test 20 gate and 20 non-gate turns: 100% black on gates, 0 false black. The hook records one denominator row per turn, including valid marks. |
| P5 classifier design and implementation | Stage tip after 400.5 plan 04 has merged and its base/after census says `CENSUS_COMPARE OK` | New Larry stage after Stage 4's 400.5 plan 04 and before 400.5 plan 05 load arms | 400.5 plan 04 and census. Owner reads fixture draft. Fresh Goldfish approves design before code. | One current-message input; job-id-only matcher; one composer covers `composeNextMove` and navigation-engine fallback `1273-1304`; type field and new lookup; no complexity bonus; Theo gets closed-list handles only; reason stays ephemeral inside egress guard. Held-out 10 sentence split meets 80% top-3 and <=10% false-offer rate. 100 ms matcher cap. Failed gate disables matcher. |
| P5 load retest | Same stage base as P5 | Stage 5 after P5 | P5 changes hook work after the original census | Run 400.5 plan 05 after P5. If plan 05 ran before P5 for lane coordination, repeat both load arms after P5. Existing tests `tests/run-all-400.5.sh`, `tests/run-all-402.sh`, `tests/run-all-395.sh` run at the integration gate. |
| P6 map and scope document alignment | Planning branch carrying current cut scope | Stage 6 integration | P1 through P5 final plans | Update CUT-1-SCOPE section 1.8 and section 2 order, then rerun planning checks. |

P1 precedes 404-04 Task 0. P5 runs only after 400.5 plan 04 and its census. The 400.5 plan 03 contract that classifier output does not change holds through plan 04. Keep `tests/test-400.4-dispatch-parity.cjs` as the dispatcher parity test and add classifier result assertions in `tests/test-larry-intent-match.cjs` only after plan 04 and its census. Update only classifier expected results after P5. Keep `tests/test-402-hook-stdout-shape.cjs` unchanged because it checks stdout shape, not classifier choices. Then repeat the plan 05 load test.

Not needed for cut 1: PS-10, PS-12 except an authorized pin sentence, PS-6, PS-9, PS-13. P3 uses the stage tree install for every probe.


## 11. For the Goldfish

### 11.1 The claims that change the cut 1 decision most if they are wrong

Claims 1 to 5 are the 5 that move the cut 1 decision most. Claims 6 to 14 came with the later inputs of this step (the dispatcher, F1, the 2 tags, the official documentation).

1. "Plan 404-04 cannot pass on the staging base." Check: 404-04-PLAN.md:210 and :250; run `node tests/test-359-prose-budget.cjs` and `node tests/test-3696-voice-first-budget.cjs` in the stage tree with a temp home; read tests/test-359-prose-budget.cjs:120-127 and :218-222. If Step 6 of Task 2 ("its Task 0 result or better", :248) outranks the verify line, P1 is not a need of the plan, only a repair.
2. "The main-thread Larry runs without the larry-personality skill." This is CITED, not PROVEN here. Check: 400.1-RESEARCH.md:81-93; then a fresh host run on the current Claude Code version with a marker line that only skills/larry-personality/SKILL.md holds. If the host loads the skill, P3 loses its reason, N1 and N2 fall, and joint J3 is not weak.
3. "The selector reads no word of the person, and the 4 observed methods come from the room's section." Check: `grep -n -i "userText\|user_text" lib/core/feyminto/next-move.cjs` (expect 0); lib/mcp/tools/sensors.cjs:476-515; lib/core/navigation-engine.cjs:1239; data/section-command-ledger.json rows `find-problem`, `understand-market`, `model-finances`. Attack: does a sensor (lib/core/insight-sensors.cjs) ever emit a command through `resolveOffer` from the text? If yes, the design of 8.4 has a second path to remove.
4. "A token match on 20 job sentences can find the job." UNKNOWN, and the cut 1 place of OR-63 rests on it. Check: data/job-vocabulary.json (the 20 sentences); write 10 real person sentences and score them by hand. If the match is weak, P5 stays disabled and returns for a revised design and fresh Goldfish review.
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

Owner items that this map finds:
- O-D. Does the owner want to confirm that OR-57's phrase "research to larry-extended" means the voice question from Phase 400.1? Recommendation: keep P3 in cut 1 as a measured experiment, and treat the answer as scope confirmation only. The bounded change is already authorized by OR-39 and the review direction.

Closed by OR-67:
- O-A: yes, rebase the two pins after F1 and record accepted later text.
- O-B: keep Claude named and explain MindrianOS first.
- O-C: the person's words win above the floor; Theo validates with generic handles only; if Theo is silent, the words win alone.
- O-E: add inferred problem type per method in cut 1 as provisional data.

The owner questions left are only O-D.


Not done by this step:
- No host run. Every statement about what a host loads is CITED or GUESS.
- No run of the classifier on a fixture room. Section 8.3 explains the observed block from code and data.
- No read of 401-03, 401-06, 402-11 for carrier edits (marked U in section 2.2).
- No test run on origin/main, on the F1 branch or on the 400.2.1 lane.
- This turn reran only the two pin tests listed in section 9.
- Only the two named planning documents were written. No source, test, or data file was changed.

## For the Goldfish, round 2

1. Verify that `output-styles/destijl.md` loads in a fresh stage `--plugin-dir` host and that the 600-byte budget is measured after, not before, edits.
2. Check that the P4 Stop hook can associate a fired card with its follow-up reply and that the stated log-only acceptance is possible without logging reply text.
3. Attack the 80% top-three and 10% false-offer thresholds on the owner-read held-out fixture, especially no-match cases.
4. Verify that both `composeNextMove` and `navigation-engine.cjs:1273-1304` use the same composed candidates after the type lookup changes.
5. Confirm that P5 changes no classifier output before 400.5 plan 04 and census, then identify the exact snapshot test paths moved after P5.

STATUS: DONE
CHANGED: .planning/LARRY-EXTENDED-PHASE-MAP-r1.md (unchanged copy); .planning/LARRY-EXTENDED-PHASE-MAP.md (r2; no commit)
VERIFIED: this turn ran two stage tests with temporary HOME, MINDRIAN_HOME, and MINDRIAN_ROOMS_HOME values. `test-359-prose-budget` reported 16 passed and 2 failed. `test-3696-voice-first-budget` reported 11 passed and 1 failed. The remaining historical run described in section 9 reported 36 green and 6 red; `git log origin/main` over the carriers (121 commits) with the first release tag of each; `git diff origin/main...<branch>` over the carriers for every local branch; byte counts of the agent, the skill, the style and the served string; the open state of the defect lines at db8610775; counts of job sentences (254 provisional, 20 ruled) and of domain declarations (73 command files); the ledger rows of the 4 observed methods; the readers of the problem type and the domain; the 9 framework gaps against the registry; a glyph count over 108 local session files; `claude --version` (2.1.332).
UNVERIFIED: every behaviour of a live host; the 2 host bugs on 2.1.332; N1 on the current Claude Code version; the voice line through the 400.5 dispatcher; the quality of a lexical match on job sentences; the pages behind the 2 research files (read as summaries only); rows marked U and C in section 2.
RISKS: branch tips move while builds run (work/401-f1, work/405-desktop); a line number in this file can be 1 commit old. The reading of OR-57 remains the O-D question in section 12. Plan P5 adds work to a hook with a time cap. This file grew by 5 added inputs during the step; sections 1.2, 5.1, 8.5 and 8.6 were written last and had the least cross-checking.
NEXT: Send this map to the Goldfish for round 2. Then write plan P1 and update plan 404-04.
