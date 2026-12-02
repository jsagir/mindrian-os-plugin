---
kind: goldfish report
scope: Larry examination (405-LARRY-EXAM.md)
round: 1
role: codebase details, model fable
date: 2026-11-27
result: about 110 claims checked by reading; 5 wrong, 6 imprecise. No command ran.
---

# Larry examination, Goldfish round 1: codebase details

## A. Defect verdicts (section 8)

- L1 CONFIRMED by read. lib/core/feyminto/capability.cjs:8-11 and code :107-113: the chat marker is "runnable" when the name is in ALL_TOOL_COMMANDS and not in UNIMPLEMENTED_MUTATING_ORCHESTRATION. lib/mcp/tool-router.cjs:1572 has the quoted description. The handler (:1582-1615) returns buildContext (:825-836): reference text plus room state. "25 of 29" CONFIRMED against the group C list (missing: mullins, discover, diffusion, validate-proposition). ASSUMED: registry `surface` is `navigator` for all 25. Added finding: the handler calls pipelineState.recordStep with an output path (:1592-1595) for a step that did not run.
- L1 sub-claim NOT CONFIRMED: section 4.4 says 23 REFERENCE-ONLY and 4 NO ROUTE; the working-set report shows 22 R, 3 PARTIAL (map-unknowns, find-bottlenecks, pipeline), 4 N.
- L2 CONFIRMED for the text (runtime-instructions.cjs:35-39 has no length rule, no memory_event, no invisibility rule, no persona). Delivery: CANNOT DECIDE BY READING.
- L3 CONFIRMED: skills/larry-personality/SKILL.md:197, :233-234; CLAUDE.md:25; .claude/includes/decisions.md rows 1, 5, 8.
- L4 CONFIRMED for the text: references/personality/agent-operations.md:63 ends with the user input inside double quotes on a shell line. Execution of a pasted `$(...)`: CANNOT DECIDE BY READING. A real shell variable is safe; a literal paste into the double quotes is not.
- L5 CONFIRMED: agents/larry-extended.md:136 against runtime-instructions.cjs:35-36. lib/hmi/larry-identity.cjs:16-17, :52-53 show the split is by design.
- L6: settings.json:2 holds `"agent": "larry-extended"` CONFIRMED. "Deprecated": CANNOT DECIDE BY READING (output-styles/destijl.md:18 supports it; no host run).
- L7 CONFIRMED for the instruction string. The tool memory_event exists (lib/mcp/tools/graph.cjs:259).
- L8 CONFIRMED: mode-engine.md:164, :166, :168; SKILL.md:205, :207. The shim registers 6 tools (scripts/mindrian-brain-mcp-client.cjs:235-379); none of the 5 names.
- L9, L10, L12, L13, L14 CONFIRMED at agent:85; :168, :172; SKILL.md:215 against agent:74; agent:154; framework-chains.md:37.
- L11 CONFIRMED with 2 corrections. verbToSkillFamily is navigation-engine.cjs:743-759. The value set is larger than 12: the sensor branch (:693-699) returns a canonical verb ("Run Methodology", "Devil's Advocate", "Navigate Graph", "Spawn Sub-Agent", "Synthesize") directly as fire_skill. The 10 names are not skill folders; beautiful-question and context-engine exist.
- L15 test-359: 18 checks counted. Which 2 fail: CANNOT DECIDE (sha256 pins). GUESS: LARRY_OUTSIDE_GATES and SKILL_OUTSIDE_ITEM5.
- L15 test-3696 V7 CONFIRMED by read: live frontmatter has agent line 12 and lines 36-39; the fixture tests/fixtures/3696-persona-h/larry-extended.md:1-35 does not. BODY_MAX 12,752 = floor(0.65 x 19,619) CONFIRMED.
- L16 CONFIRMED lines (destijl.md:25, SKILL.md:89). Weaker than stated: destijl.md:18 gives the agent text precedence.
- L17 first half CONFIRMED: `larryContext` appears 3 times in tool-router.cjs (:1011, :1016, :2439).
- L20 lines CONFIRMED (destijl.md:43, :49-52, :63).

## B. Table cells to change (section 2; 12 rows checked)

1. Identity, terminal: add a sixth form. references/personality/voice-dna.md:9-11 holds the host-neutral sentence and "Never claim a particular provider"; agent:132 points at it. The agent points to a text that conflicts with agent:136.
2. Identity, terminal: destijl.md:22 carries the model clause but is not in CARRIERS (larry-identity.cjs:70-84) and not in tests/test-3696-identity-parity.cjs.
3. One question, terminal: add destijl.md:22 ("one question at most").
4. Dual path, terminal and Code tab: change to "advice by shell command (agent-operations.md:63); the tool is named for Desktop only (:64)".
5. Operating invisibly, chat: change ABSENT to WEAKER (runtime-instructions.cjs:39: classify "SILENTLY"; "never conversation banter").
6. memory_event, chat: "ABSENT in the instructions; tool registered".
7. Section 1 part 19 lists 3 Stop hooks; hooks.json has 5 (gsd-graph-derive-sweep, ambient-stop missing).
8. Section 5.2 "the agent body holds no rule": NOT CONFIRMED. agent:78 (a failed operation: say the meaning and the next step), agent:106 and agent:158 (thin lookup) apply.

## C. Conflicts (section 3)

All quotes of K1 to K14 are present at the cited lines.

Not a conflict, or overstated:
- K14: destijl.md:14 states that the Zone 4 footer does not govern a conversational turn.
- K4: not 5 values. The per-turn "2 to 8" is the union of agent:46 (3-8, quick 2-3). The real conflict is mode-engine.md:103 (5-15, no condition).
- K6: 2 different instructions, not 4.
- K11 third item: same meaning; the tension is inside the skill (SKILL.md:46-49 against :77).

Missed:
- M1 claim rule inside the persona's own text: agent:166, SKILL.md:192 and memory-and-findings.md:85-86 (proposed only after a basket of 2 or more) against agent:172 and agent-operations.md:71 (file 1 confirmed claim through claim_write).
- M2 identity, 3 "You are" lines: agent:42, destijl.md:22 and runtime-instructions.cjs:35.
- M3 the item in B.1.
- M4 Theo failure: the examiner missed agent:78 and voice-dna.md:39 as the general failure rule.
- M5 problem type spelling, 3 forms: agent:64 "Un-Defined", runtime-instructions.cjs:39 "Undefined", sensors.cjs:71 "UnDefined".
- M6 stale pointer: scripts/check-voice-style.cjs:51 cites "larry-extended.md line 41"; the rule is at line 46.

## D. Selector claims (section 4)

- "Words do not select the move": CONFIRMED. sensors.cjs:480 passes user_text only to dispatchCandidateReaches; :515 resolveNextMove(sessionId, roomDir, section). lib/core/feyminto/next-move.cjs has 0 matches for user text.
- "No room, no selection": CONFIRMED for next_move (`no_active_nest` at sensors.cjs:425 and :429). The sensor `suggestion` can still fire.
- "fire_skill prints non-skills": CONFIRMED. intent-classifier.cjs:1343 prints it.
- "Commands only": CONFIRMED for next_move. The reply also holds a reach id and `chain_offer`; the block holds `activated_skills` (:1374).
- SENSOR_REGISTRY: 23 entries, insight-sensors.cjs:760-802 CONFIRMED.

## E. Recounted harness numbers (section 10)

- commands/*.md 113; skills/*/SKILL.md 125; agents/*.md 17; pipelines/*/CHAIN.md 4: CONFIRMED.
- Brain shim tools: 6 CONFIRMED.
- Room server, static read of lib/mcp (lib/mcp/register-core-tools.cjs:80 loads every tools/*.cjs): 49 named registerTool; 3 app views; Eureka contract tools 23, not 24. Total 75 by static read, not 76 (a tools/list run can differ).
- ALL_TOOL_COMMANDS: 66 by hand count (tool-router.cjs:596-619). The file itself says 64 (:4, :19), 65 (:79) and 66 (:385, :416).
- Dead names (5): CONFIRMED, in those 2 files only.
- Removed names (9 places): all 9 CONFIRMED. Missed: scripts/session-start:804 and :815 also name new-project; memory-and-findings.md:143 also names auto-explore.

## Error rate

About 110 claims checked. Wrong: 5 (22 not 23 REFERENCE-ONLY; tool total 75 not 76 by static read; "no rule" in the agent for a Theo failure; K14; the Stop hook list). Imprecise: 6.

## Report fields

- STATUS: DONE
- UNVERIFIED: every test result (the 2 red tests were not run); byte sizes; pool counts 78 and 35; the count 59; all live host behaviour.
- RISKS: the tool total rests on a static read. The 2 failing legs of test-359 are a GUESS. The L4 harm depends on model behaviour.
- NEXT: correct the 5 wrong claims and add M1 (claim basket rule against claim_write) to section 3; then run tools/list and both guard tests on this branch.
