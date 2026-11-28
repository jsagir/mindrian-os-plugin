---
phase: 406-larry-skeleton-cut-1
plan: P2
slice: 404-04-correction
revision: r1
type: planning-patch
wave: 1
depends_on: ["406-P1 (the pins green and required before 404-04 Task 0)"]
files_modified:
  - .planning/phases/404-theo-recipes/404-04-PLAN.md
autonomous: false
requirements: [OR-67 O-A, J2, C1-4]
canon_parts: [6, 11, 12]
design: "LARRY-EXTENDED-PHASE-MAP.md r3: section 3 finding J2, round 2 row D-P2."
base: "The planning branch work/405-desktop. The 404 plan owner applies the patch. No code tree changes."
blocks: ["404-04 Task 0 (its executor reads the patched plan)"]
must_haves:
  truths:
    - "404-04-PLAN.md names exactly 1 exception to rule RL1: the re-pin of SKILL_OUTSIDE_ITEM5 at tests/test-359-prose-budget.cjs:77 after the added sentence, in the Task 2 commit, with a dated comment line."
    - "No other test edit is allowed by 404-04; every other test still runs with no edit."
    - "The plan check of 404-04 runs again after the patch and passes."
  artifacts:
    - path: ".planning/phases/404-theo-recipes/404-04-PLAN.md"
      provides: "the named pin exception in the truths, RL1, Task 2 files, Step 6 and verify"
      contains: "SKILL_OUTSIDE_ITEM5"
---

<objective>
Give plan 404-04 the 1 test edit that its own Task 2 forces, by name and with its proof, so that its rule RL1 ("Edit no test that exists on BASE") and its verify line (`node tests/test-359-prose-budget.cjs` exits 0) do not contradict each other.
</objective>

<context>
## Why (PROVEN in the 405 tree and the F1 tree)

- 404-04 Task 2 Step 3 adds 1 sentence to skills/larry-personality/SKILL.md after the paragraph of the stated refusal (404-04-PLAN.md:243).
- The B5 leg hashes the skill without the item 5 line (tests/test-359-prose-budget.cjs:123-127, :222). The added sentence is not the item 5 line, so `SKILL_OUTSIDE_ITEM5` (:77) changes.
- 404-04 forbids every test edit: the truth at :31 ("No existing test file is edited"), rule RL1 at :151 ("Edit no test that exists on BASE"), the threat row T-404-04-02 (:294). Its Task 2 verify at :250 requires `node tests/test-359-prose-budget.cjs` to exit 0, and Step 6 at :246 requires "its Task 0 result or better".
- So Task 2 cannot pass as written. Finding J2 of the map.
- After 406-P1, tests/test-359-prose-budget.cjs carries a re-base comment per pin. The exception follows that form.

## Who applies

The 404 plan owner (the session that owns Phase 404 plans) applies the patch below to 404-04-PLAN.md on work/405-desktop, then runs the plan check again. This plan does not edit any code tree.

## Limits

- Change only the lines named in the patch list. Keep every other byte.
- No em dash, no en dash.
- The patch does not change `owner_o9`. Task 2 stays owner-gated.
- Commit by explicit path by the session that is not Codex: `git add -f -- .planning/phases/404-theo-recipes/404-04-PLAN.md; git commit -m "docs(404-04): name the 1 pin exception of Task 2 (406-P2)" -- .planning/phases/404-theo-recipes/404-04-PLAN.md`. No push. No merge.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Apply the patch list to 404-04-PLAN.md</name>
  <files>.planning/phases/404-theo-recipes/404-04-PLAN.md</files>
  <read_first>
    - 404-04-PLAN.md lines 1 to 40, 144 to 160, 225 to 256, 286 to 310
    - tests/test-359-prose-budget.cjs lines 55 to 80 and 118 to 127 (on the base of 404-04, which holds 406-P1)
  </read_first>
  <action>
    Apply these 7 changes. "Old" is the present text; "new" replaces it.

    P2-1. `files_modified` (after the line `- skills/larry-personality/SKILL.md`): add the line
    `  - "tests/test-359-prose-budget.cjs (Task 2 only: the 1 re-pin of SKILL_OUTSIDE_ITEM5, rule RL1 exception E1)"`

    P2-2. Truth at :31. Old: `"No existing test file is edited, and no file of the history class is edited (rules RL1 and RL4)."` New: `"No existing test file is edited, except exception E1 of rule RL1 (the re-pin of SKILL_OUTSIDE_ITEM5 in tests/test-359-prose-budget.cjs, Task 2), and no file of the history class is edited (rules RL1 and RL4)."`

    P2-3. Rule RL1 at :151. After the sentence `Edit no test that exists on BASE.` add: `Exception E1 (406-P2): Task 2 re-pins SKILL_OUTSIDE_ITEM5 of tests/test-359-prose-budget.cjs (line 77 on BASE) because the added sentence of design line 810 sits outside item 5. E1 changes only that 1 value and adds 1 comment line above it. It changes no other leg, no threshold and no other test.`

    P2-4. Task 2 `<files>`: add `tests/test-359-prose-budget.cjs` at the end of the list.

    P2-5. Task 2 `<action>`: after Step 3 add a new step:
    `Step 3a (exception E1). Run tests/test-359-prose-budget.cjs; the leg "B5: SKILL outside item 5 is byte-untouched (Voice Signature residual kept)" fails and every other leg passes. If any other leg fails, stop with STATUS BLOCKED and the leg. Compute the new value with the test's own rule (the skill with the line that starts "5. Never hand-draw the dial glyphs" removed, sha256). Replace only the value of SKILL_OUTSIDE_ITEM5. Add above it the comment line: "// re-based by 404-04 Task 2 (OR-30, exception E1 of 406-P2), <date>: was <old first 12>...<old last 4> (the run-and-label sentence of 404-DESIGN.md line 810, added after the paragraph of the stated refusal; nothing else in the skill changed)". Run the test again; it exits 0.`

    P2-6. Task 2 Step 6 at :246. Old: `Each must give its Task 0 result or better.` New: `Each must give its Task 0 result or better; tests/test-359-prose-budget.cjs gives its Task 0 result after exception E1 (Step 3a).`

    P2-7. Task 2 Step 7 (the commit line): add `tests/test-359-prose-budget.cjs` to the explicit paths. Threat row T-404-04-02 at :294: old `no existing test is edited`; new `no existing test is edited except exception E1, whose diff is 1 value and 1 comment line (verify: git diff --numstat -- tests/test-359-prose-budget.cjs shows 2 added and 1 removed)`. Add to the Task 2 `<automated>` verify: `&& test "$(git diff HEAD~1 --numstat -- tests/test-359-prose-budget.cjs | cut -f1,2)" = "$(printf '2\t1')"`.
  </action>
  <verify>
    <automated>grep -c "exception E1" .planning/phases/404-theo-recipes/404-04-PLAN.md | grep -q -E "^[5-9]|^[1-9][0-9]" && grep -q "SKILL_OUTSIDE_ITEM5" .planning/phases/404-theo-recipes/404-04-PLAN.md && ! grep -n -P "\x{2014}|\x{2013}" .planning/phases/404-theo-recipes/404-04-PLAN.md</automated>
  </verify>
  <acceptance_criteria>The 7 changes are in the file. The plan check of 404-04 runs again and passes. One commit.</acceptance_criteria>
</task>

</tasks>

<threat_model>
## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-406-P2-01 | Tampering | the exception used for a second test edit | mitigate | E1 names 1 value of 1 test; the numstat verify rejects any other diff |
| T-406-P2-02 | Tampering | the re-pin hides another skill edit | mitigate | Step 3a stops when any other leg fails; the comment line states that nothing else changed; Task 2 Step 3 already says "Change nothing else in the file" |
| T-406-P2-03 | Elevation of Privilege | the patch bypasses the owner gate O9 | avoid | the patch does not change `owner_o9`; Task 2 stays owner-gated |
</threat_model>

<verification>
The 7 changes are present; the plan check of 404-04 passes; no other byte of 404-04-PLAN.md changed (`git diff --stat`).
</verification>

<success_criteria>
404-04 Task 2 can pass its own verify line without breaking its own rule.
</success_criteria>

<output>
A line in .planning/phases/406-larry-skeleton-cut-1/406-P2-SUMMARY.md with the commit id and the plan-check result.
</output>
