---
phase: 406-larry-skeleton-cut-1
plan: P4
slice: larry-voice-mark
revision: r1
type: execute
wave: 3
depends_on: ["406-P3 (the shared byte cap; the same branch work/406-voice)"]
files_modified:
  - output-styles/destijl.md
  - lib/hmi/turn-text.cjs
  - lib/hmi/voice-style-log.cjs
  - scripts/check-voice-style.cjs
  - tests/test-406-voice-mark-log.cjs
  - tests/fixtures/406/voice-mark-turns/
  - tests/run-all-402.sh
autonomous: false
requirements: [OR-62 (a), C1-6]
canon_parts: [6, 9, 12]
design: "LARRY-EXTENDED-PHASE-MAP.md r3: sections 7.3, 10 row P4, round 2 rows D-M2, D-M3, D-M4."
base: "The tip of work/406-voice after 406-P3."
blocks: ["any Group C merge that changes the Stop hook (402-08 to 402-10)"]
must_haves:
  truths:
    - "The carve-out section of output-styles/destijl.md says: open with the black square on the reply of a turn in which a gate card fired and on a reply that asks the person to decide in prose; after the answer use the glyph of the move."
    - "The Stop check writes 1 row per turn with turn_id, glyph_color, gate_turn, gate_source and glyph_correct, and no reply text and no user text."
    - "After an AskUserQuestion answer (a tool_result user record) the scan still sees the card of the turn: the window resets only at a typed user record."
    - "A gate_render tool call counts as a card."
    - "The detector fixtures pass; the live acceptance is 20 gate turns all black and 20 non-gate turns with 0 false black, from interactive sessions."
    - "The 8 other callers of lib/hmi/turn-text.cjs give the same results as before (their tests pass unchanged)."
    - "The style stays inside the shared cap: byteLength minus 8119 at most 600."
  artifacts:
    - path: "tests/test-406-voice-mark-log.cjs"
      provides: "the detector and log tests"
      contains: "turn_id"
  key_links:
    - from: "scripts/check-voice-style.cjs"
      to: "lib/hmi/voice-style-log.cjs"
      via: "appendVoiceStyleRow with the new fields (check-voice-style.cjs:265-266)"
      pattern: "appendVoiceStyleRow"
    - from: "scripts/check-voice-style.cjs"
      to: "lib/hmi/turn-text.cjs"
      via: "the card scan back to the last typed user record"
      pattern: "readTurnText"
---

<objective>
State the black-square rule in the loaded style, and log per turn whether the glyph fits the gate state, so that a live measurement decides whether the rule holds. The log is a measurement, not enforcement: the Stop hook of the voice never blocks (scripts/check-voice-style.cjs:36, :52).
</objective>

<context>
## Facts (PROVEN on the stage tree 09beedc24)

- lib/hmi/turn-text.cjs:376-403: every record with role user resets `currentTurnAssistantContents`, including a tool_result record. After the person answers an AskUserQuestion card, the card tool_use is in the reset part, so the reply after the answer looks like a turn with no card.
- lib/hmi/turn-text.cjs:297-306: `scanContentForAskUserQuestion` matches the name AskUserQuestion only. The MindrianOS card tool is `mcp__plugin_mos_mindrian-os__gate_render` (the tool name in a host session, PROVEN from a session tool list; the builder confirms it in a real transcript).
- lib/hmi/voice-style-log.cjs:240-249: the row has ts, timestamp, policy_id, version, template_version, result, detail, session_id. No turn id.
- scripts/check-voice-style.cjs:265-266 calls `scanTurn(text, sessionId, appendVoiceStyleRow, userText)`; :36, :49, :52: evaluate, log, never block; counts only, no reply text and no user text.
- Callers of lib/hmi/turn-text.cjs outside tests (grep, PROVEN): scripts/intent-classifier.cjs, scripts/measure-relevance-signals-362.cjs, scripts/replay-card-fire.cjs, scripts/card-before-answer-hook.cjs, scripts/check-card-fire.cjs, scripts/check-voice-style.cjs, scripts/label-card-fire-replay.cjs, tools/perf/perf-harness.cjs; a spec text names it (docs/superpowers/specs/2026-09-07-harness-manifest-v2-design.md). That is 8 code callers and 1 document, 9 in all. The card-fire callers depend on the present window rule (T-209-29: "a card fired in a PRIOR turn must never mask a no-card box in the NEXT turn"). So the new scan is a NEW exported function; `readTurnText` and `readTranscriptTurn` do not change.
- The cap: output-styles/destijl.md is 8,119 bytes at the stage tip; P3 records its bytes; P4 gets the rest of 600.
- No new rubric item: a new item would change the 30-point total that P3 uses. The r2 plan for `V_GATE_FIT` is withdrawn; the live log is the measurement.

## Live source (D-M3)

The fixtures prove the detector only. The 20 live gate turns and 20 live non-gate turns come from interactive Claude Code CLI 2.1.332 sessions on this machine, with `--plugin-dir` at the P4 tree, a scratch room and an isolated config directory. The owner drives them: a card needs an interactive answer, and it is UNVERIFIED that a `--print` session can answer one. The main session reads the log rows after each session. Gate turns: 10 with an AskUserQuestion card, 10 with a prose "Your call:" fork. Non-gate turns: building, challenging and handover replies.

## Limits (hard)

- Do not change `readTurnText`, `readTranscriptTurn` or `scanContentForAskUserQuestion` behavior for existing callers.
- The log holds counts and flags only. No reply text, no user text, no tool input text.
- The Stop hook never blocks.
- Inside the shared cap.
- Temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME for every test run. Do not run a test while a 400.5 load arm runs.
- No em dash, no en dash. No push. No merge.
- The builder runs through Codex. Codex cannot write git metadata in a linked worktree; the orchestrating session (not Codex) commits by explicit path.

## OR-47 (the builder answers before the first edit, in the SUMMARY)

1. What a top professional would also do. 2. The rawest material: 3 real transcripts with a card turn, read record by record (role, type, tool name), not the plan's description. 3. The methods and tools. 4. What outside the builder shows the result is right: the live log of 40 owner-driven turns.
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Detector and log (tests first)</name>
  <files>tests/test-406-voice-mark-log.cjs, tests/fixtures/406/voice-mark-turns/, lib/hmi/turn-text.cjs, lib/hmi/voice-style-log.cjs, scripts/check-voice-style.cjs</files>
  <read_first>
    - lib/hmi/turn-text.cjs lines 290 to 445
    - lib/hmi/voice-style-log.cjs lines 200 to 260
    - scripts/check-voice-style.cjs lines 1 to 90 and 230 to 280
    - 3 real transcripts with a card turn (record the record shapes, never their text, in the SUMMARY)
  </read_first>
  <action>
    Step 1 (fixtures). Write small transcript fixtures with no real text: (a) card turn, reply black; (b) card, tool_result answer, decision reply black; (c) card, answer, then a building reply blue (correct); (d) the same reply black (incorrect); (e) gate_render card; (f) prose "Your call:" reply black; (g) plain reply blue; (h) plain reply black (false black); (i) no glyph; (j) invalid glyph.
    Step 2 (red). Tests: the scan returns gate_turn and gate_source per fixture; the row has turn_id, glyph_color, gate_turn, gate_source, glyph_correct; the row JSON holds no fixture text (search every fixture string in the row). Run: red.
    Step 3 (green). Add to lib/hmi/turn-text.cjs a new exported function `readGateTurn(transcriptPath)` that scans back to the last typed user record (role user, not a tool_result, not meta) and reports whether an AskUserQuestion or gate_render tool_use is in that span, and whether the last assistant reply holds "Your call:". Add `turn_id` and the 4 fields to the row of `appendVoiceStyleRow` (defaults: empty string or null). The turn id is the uuid of the last typed user record; when it has none, sha256 of session id and the record offset. Call the new function from scripts/check-voice-style.cjs and log 1 row per turn, including valid marks.
    Step 4. Run the new test, then the existing tests of every turn-text caller: tests/test-card-fire-relevance-gate.cjs, tests/test-gate-native-fire-w1.cjs, tests/test-mux-card-before-answer.cjs, tests/test-larry-voice-mark-182.cjs, tests/test-3696-measure-voice.cjs, and `bash tests/run-all-402.sh`. Each gives its base result or better.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-406-voice-mark-log.cjs && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r bash tests/run-all-402.sh | tail -3 | grep -q "FAIL=0"</automated>
  </verify>
  <acceptance_criteria>The test was red before Step 3 and is green after. Every caller test gives its base result or better. Add `run "406 voice mark log" node tests/test-406-voice-mark-log.cjs` to tests/run-all-402.sh. One commit by explicit path.</acceptance_criteria>
</task>

<task type="auto">
  <name>Task 2: The black rule in the loaded style</name>
  <files>output-styles/destijl.md</files>
  <action>
    In the carve-out section (:12-14, after any P3 sentence), add the rule of map section 7.3 as facts, not commands (docs D5): "A reply in a turn where a gate card fired, and a reply that asks the person to decide in prose, opens with the black square. After the person answers, the reply opens with the glyph of the move it makes." Measure the bytes; the shared cap must hold.
  </action>
  <verify>
    <automated>node -e "const b=Buffer.byteLength(require('fs').readFileSync('output-styles/destijl.md','utf8'));process.exit(b-8119<=600?0:1)" && T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-261125-runtime-core-forced-style.cjs</automated>
  </verify>
  <acceptance_criteria>The rule is in the carve-out section; the cap holds; the forced-style test passes. One commit by explicit path.</acceptance_criteria>
</task>

<task type="checkpoint:human-verify" gate="owner-live">
  <name>Task 3: Live measurement (owner-driven)</name>
  <files>none (the log rows and the SUMMARY)</files>
  <action>
    The owner runs interactive sessions as stated in "Live source". The main session reads the log rows (fields only) and counts: gate turns with black, gate turns with another glyph or none, non-gate turns with black. Pass: 20 of 20 gate turns black, 0 of 20 non-gate turns black, 0 missing glyphs. A fail leaves the rule as a failed gate; a code-side glyph selector is cut 2 design work.
  </action>
  <acceptance_criteria>The counts and the session dates are in the SUMMARY. PASS or a recorded failed gate.</acceptance_criteria>
</task>

</tasks>

<threat_model>
## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-406-P4-01 | Information Disclosure | reply or user text in the voice log | mitigate | the row holds fields only; a test searches every fixture string in the row |
| T-406-P4-02 | Tampering | a changed window rule breaks card-fire | avoid | a new exported function; the old functions do not change; the caller tests run |
| T-406-P4-03 | Denial of Service | the Stop hook blocks a turn | avoid | the hook keeps its never-block rule; every new path is inside its try |
| T-406-P4-04 | Repudiation | a live count filled in by the builder | mitigate | the owner drives the sessions; the main session counts from the log rows |
</threat_model>

<verification>
Test red then green; caller tests at base or better; cap held; live counts recorded.
</verification>

<success_criteria>
The black rule is in the loaded style, each turn has a log row that says whether the glyph fits the gate state, and a live run of 40 turns decides whether the rule holds.
</success_criteria>

<output>
.planning/phases/406-larry-skeleton-cut-1/406-P4-SUMMARY.md with the OR-47 points, the record shapes, the test results, the bytes, the live counts and the commit ids.
</output>
