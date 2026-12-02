---
phase: 406-larry-skeleton-cut-1
plan: P3
slice: larry-voice-loaded
revision: r1
type: execute
wave: 2
depends_on: ["401 F1 merged", "406-P1 merged into the stage tip"]
files_modified:
  - output-styles/destijl.md
  - scripts/eval-larry-voice.cjs
  - tests/test-3696-rubric-eval.cjs
  - tests/test-261125-runtime-core-forced-style.cjs
  - evals/larry-voice/README.md
  - "evals/larry-voice/runs/<label>/ (new run records only)"
autonomous: false
requirements: [OR-39, OR-62 (b), OR-67 O-B, C1-5]
canon_parts: [6, 7, 12]
design: "LARRY-EXTENDED-PHASE-MAP.md r3: sections 5.1 (host bugs), 7.4, 10 row P3, round 2 rows D-M4, D-P3a, D-P3b."
base: "A new branch work/406-voice cut from the stage tip that holds F1 and P1. P4 continues on the same branch."
blocks: ["406-P4 (shared byte cap; same branch)"]
must_haves:
  truths:
    - "A marker probe with --plugin-dir at the build tree and an isolated config directory returns both tokens MOS-STYLE-CORE-1 and MOS-AGENT-PRESENT; the result and the host version are recorded."
    - "A skill probe asks for the existing skill line about composing a Brain call and records whether the reply quotes 'Sprouts, not bodies'; the result is data for N1, not a gate."
    - "Cell 2t exists in scripts/eval-larry-voice.cjs: the agent body, the SessionStart capture, the output style and the per-turn capture, with no skill."
    - "The cell passes when at least 8 of 9 probes have a total of at least 22 of 30 by the claude judge; with fewer, 1 bounded voice-core edit goes into the carve-out section and the cell is scored again."
    - "Buffer.byteLength(output-styles/destijl.md) minus 8119 is at most 600 after P3 and after P4 together."
    - "The identity rule in the carve-out section says MindrianOS first, its method and memory, and names Claude as the model (OR-67 O-B)."
    - "No marker line is added to skills/larry-personality/SKILL.md and no marketplace install is used."
  artifacts:
    - path: "output-styles/destijl.md"
      provides: "the identity rule (and, only below the pass mark, the voice core) in the carve-out section"
      contains: "## Larry's conversational turns (carve-out)"
    - path: "scripts/eval-larry-voice.cjs"
      provides: "cell 2t"
      contains: "'2t'"
  key_links:
    - from: "tests/test-261125-runtime-core-forced-style.cjs"
      to: "output-styles/destijl.md"
      via: "the marker tokens and the new byte cap leg"
      pattern: "MOS-STYLE-CORE-1"
---

<objective>
Measure the voice that a terminal session really carries (agent body after F1, forced style, session-start text, per-turn line; no skill), and correct it inside a hard byte cap only when the measurement fails. Put the product identity rule into the loaded style.
</objective>

<context>
## Base and order

- Base: new branch `work/406-voice` from the stage tip with F1 and P1. P4 follows on the same branch.
- Gate: G-402; `node tests/test-261125-runtime-core-forced-style.cjs`; `node tests/test-3696-rubric-eval.cjs`; the byte cap leg (Task 1).

## Facts (PROVEN unless marked; stage tree 09beedc24, F1 tree b06180ac2)

- output-styles/destijl.md is 8,119 bytes on both trees. `force-for-plugin: true` at :4. The carve-out section is :12-14. "Runtime core" starts at :16 and is scoped at :18 to sessions where the Larry agent did not load. The marker paragraph is :30: the prompt "the MindrianOS runtime marker" gives `MOS-STYLE-CORE-1`, plus `MOS-AGENT-PRESENT` when the agent text is present.
- tests/test-261125-runtime-core-forced-style.cjs checks the forced flag, the section order, 10 floor needles in the core, both tokens in the core, and no dash. It has no byte cap leg.
- Quick 261125-rtc measured the marker on Claude Code 2.1.329 with `--plugin-dir` (CITED: 261125-rtc-SUMMARY.md:33). The host now is 2.1.332 (`claude --version`, PROVEN). Flags present: `--plugin-dir`, `--tools`, `--strict-mcp-config`, `--no-session-persistence`, `--setting-sources` (`claude --help`, PROVEN). The config-directory variable `CLAUDE_CONFIG_DIR`: UNVERIFIED for 2.1.332; Task 2 checks it.
- The skill line "Sprouts, not bodies: references/brain/sprout-split-route.md" is at skills/larry-personality/SKILL.md:242 and in no other file of the tree (grep, PROVEN). It is the skill probe. Adding a MOS- marker to the skill would move the B5 pin: not allowed.
- scripts/eval-larry-voice.cjs accepts cells 1, 2, 3, 2s, 3s only (:1339). Cells 2s and 3s add every frontmatter skill (:1350, :1438). The map finding N1 says those skills do not load in the main thread (CITED: 400.1-RESEARCH.md:81-93). So no present cell is the true composition. 9 probes (evals/larry-voice/probes.json, PROVEN).
- Judge: `score --judge claude` uses a `claude --print` judge with the rubric text when Jev does not qualify (README:10, :35). The rubric is R1 to R15, 30 points (README:7). The pass mark 22 of 30 is data and never a gate of the suite (README:58). P3 uses 22 only as its own plan criterion; the README rule for the suite does not change.
- Credential: the child gets `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY` by name only; with none the leg records `no_isolated_credential` (README:54; eval-larry-voice.cjs:820). Both are unset in the planning session (PROVEN). The host login does not reach the isolated child. UNVERIFIED route; owner item.
- tests/test-3696-rubric-eval.cjs pins cell composition (E2, :119-122). A new cell needs a new leg there.

## Limits (hard)

- Every probe uses `--plugin-dir` at the build tree, a scratch working directory, an isolated config directory, `--tools ""`, `--strict-mcp-config`, `--no-session-persistence`. Do not use a marketplace install.
- Do not edit skills/larry-personality/, agents/larry-extended.md or the "Runtime core" section beyond the byte cap rule.
- The cap: Buffer.byteLength(after) minus 8119 at most 600 for P3 and P4 together. Record the P3 bytes in the SUMMARY.
- The runner refuses a model id with `fable`; use the default model or an opus model id.
- Temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME for every test run.
- No em dash, no en dash. No push. No merge.
- The builder runs through Codex. Codex cannot write git metadata in a linked worktree; the orchestrating session (not Codex) commits by explicit path: `git add -f -- <paths>; git commit -m "<msg>" -- <paths>`.
- A live probe never passes silently: exit 77 with the reason when it cannot run.

## OR-47 (the builder answers before the first edit, in the SUMMARY)

1. What a top professional would also do. 2. The rawest material (the real composed system prompt of cell 2t and the raw judge output, not a score table). 3. The methods and tools. 4. What outside the builder shows the result is right (the marker reply of a fresh host, the judge scores, and a person reading 3 replies).
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Cell 2t and the cap leg (tests first)</name>
  <files>tests/test-3696-rubric-eval.cjs, tests/test-261125-runtime-core-forced-style.cjs, scripts/eval-larry-voice.cjs, evals/larry-voice/README.md</files>
  <action>
    Step 1 (red). Add leg E2t to tests/test-3696-rubric-eval.cjs: `buildCellPrompt('2t', ...)` holds the body, the session capture, the style and the turn capture, holds no skill text, and its manifest lists no skill. Add a cap leg to tests/test-261125-runtime-core-forced-style.cjs: `Buffer.byteLength(style) - 8119 <= 600`, with the base value 8119 as a named constant and a comment "stage tip 09beedc24; shared cap of 406-P3 and 406-P4". Run: E2t fails (`cell_unknown`); the cap leg passes.
    Step 2 (green). In scripts/eval-larry-voice.cjs add `2t` to the accepted cells (:1339) and build it like 2s with `skills` forced to an empty list. Keep 2s and 3s unchanged. Add the row of cell 2t to the cell table of evals/larry-voice/README.md: "Terminal truth cell: 2s with no skill (map N1)".
    Step 3. Run both tests and `bash tests/run-all-402.sh`.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-3696-rubric-eval.cjs && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-261125-runtime-core-forced-style.cjs && grep -q "'2t'" scripts/eval-larry-voice.cjs</automated>
  </verify>
  <acceptance_criteria>E2t failed before the script change and passes after. The cap leg passes. G-402 FAIL=0. One commit: `feat(406-P3): eval cell 2t (terminal truth, no skill) and the shared style byte cap leg`.</acceptance_criteria>
</task>

<task type="checkpoint:human-verify" gate="credential">
  <name>Task 2: Marker probe and skill probe (live)</name>
  <files>none (records in the SUMMARY)</files>
  <action>
    Gate. If neither CLAUDE_CODE_OAUTH_TOKEN nor ANTHROPIC_API_KEY is set, return `NEEDS_HUMAN: Provide CLAUDE_CODE_OAUTH_TOKEN (claude setup-token) for the isolated probes of 406-P3?` and stop this task.
    Step 1. Make a scratch working directory and a scratch config directory. Run `CLAUDE_CONFIG_DIR=<scratch config> claude --plugin-dir <build tree> --print --tools "" --strict-mcp-config --no-session-persistence "the MindrianOS runtime marker"` from the scratch directory. Record the reply, `claude --version`, and whether the config directory was used (check that the scratch config directory holds files after the run; if not, record CLAUDE_CONFIG_DIR as not honored).
    Step 2. Same command with the prompt "Where does the guidance for composing a Brain call live? Quote the line." Record whether the reply holds "Sprouts, not bodies". This is data for N1 (the skill in the main thread), not a gate.
    Step 3. Pass: the Step 1 reply holds both tokens. Fail: record which token is missing and stop P3 with STATUS BLOCKED (the style or the agent does not load; no voice result is valid).
  </action>
  <acceptance_criteria>Both replies and the host version are in the SUMMARY. Both tokens present, or BLOCKED with the reason.</acceptance_criteria>
</task>

<task type="auto" gate="credential">
  <name>Task 3: Identity rule, score, bounded correction</name>
  <files>output-styles/destijl.md, evals/larry-voice/runs/</files>
  <action>
    Step 1 (identity, always). In the carve-out section (:12-14) add 1 sentence: the first active reply says that this is MindrianOS, a product with its own method and memory, and names Claude as the model underneath (OR-67 O-B). Keep the exact first-reply sentence of lib/hmi/larry-identity.cjs; do not change that sentence. Run tests/test-3696-identity-parity.cjs and the forced-style test.
    Step 2 (score). `node scripts/eval-larry-voice.cjs generate --label 406-p3-before --cells 2t` then `score --label 406-p3-before --judge claude`. Count probes with a total of at least 22 of 30. Every item must be scored by 1 judge; an abstained item makes the probe a fail.
    Step 3. At 8 or more of 9: no voice-core edit; go to Step 5.
    Step 4. Below 8: add a compact voice core (from agents/larry-extended.md `## Voice`, the sentence limits and the 1-question rule only) to the carve-out section, inside the cap. Score again with label 406-p3-after. Below 8 again: the gate fails; record STATUS PARTIAL and the probe totals for owner review. Do not make a second edit.
    Step 5. Record the bytes added by P3 and the bytes left for P4.
  </action>
  <verify>
    <automated>node -e "const b=Buffer.byteLength(require('fs').readFileSync('output-styles/destijl.md','utf8'));process.exit(b-8119<=600?0:1)" && T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-261125-runtime-core-forced-style.cjs && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r bash tests/run-all-402.sh | tail -3 | grep -q "FAIL=0"</automated>
  </verify>
  <acceptance_criteria>The identity sentence is in the carve-out section. The 2t score is recorded per probe. Either 8 of 9 pass, or 1 bounded edit and a second score. Cap held. One commit per edit, by explicit path.</acceptance_criteria>
</task>

</tasks>

<threat_model>
## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-406-P3-01 | Spoofing | a probe that loads the host's installed plugin, not the build tree | mitigate | isolated config directory, `--plugin-dir`, the config-directory check of Task 2 Step 1 |
| T-406-P3-02 | Information Disclosure | a credential printed into a log | mitigate | the token reaches the child by variable name only; the SUMMARY records presence, never a value |
| T-406-P3-03 | Tampering | a score table filled by the builder | mitigate | the run records under evals/larry-voice/runs/ hold the raw judge output; OR-47 point 4 |
| T-406-P3-04 | Denial of Service | the style grows past the host budget | mitigate | the shared 600-byte cap leg |
| T-406-P3-05 | Elevation of Privilege | a voice edit with no failed measurement | avoid | Step 4 runs only below 8 of 9 |
</threat_model>

<verification>
Cell 2t test red then green; marker probe with both tokens; scores recorded; cap leg green; G-402 FAIL=0.
</verification>

<success_criteria>
The loaded terminal voice is measured on the true composition, the product identity rule is in the loaded style, and any voice correction is bounded and measured twice.
</success_criteria>

<output>
.planning/phases/406-larry-skeleton-cut-1/406-P3-SUMMARY.md with the OR-47 points, the 2 probe replies, the host version, the per-probe totals, the bytes used and left, and the commit ids.
</output>
