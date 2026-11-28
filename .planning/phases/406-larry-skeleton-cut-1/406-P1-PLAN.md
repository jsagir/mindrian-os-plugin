---
phase: 406-larry-skeleton-cut-1
plan: P1
slice: larry-pins
revision: r1
type: execute
wave: 1
depends_on: ["401 F1 merged into stage/400.5-405 (work/401-f1, commit 2a772e4db and its lane)"]
files_modified:
  - tests/test-359-prose-budget.cjs
  - tests/test-3696-voice-first-budget.cjs
  - tests/run-all-402.sh
  - tests/run-all-261127-bnd.sh
autonomous: true
requirements: [OR-67 O-A, OR-64, C1-3]
canon_parts: [6, 11, 12]
design: "LARRY-EXTENDED-PHASE-MAP.md r3: section 5 (root cause of L15), section 10 row P1, round 2 rows D-P1a, D-P1b, D-P1c, A-1."
base: "A new branch work/406-p1 cut from the tip of stage/400.5-405 after the F1 lane merges. The main session passes STAGE (full sha) in the executor prompt."
blocks: ["404-04 Task 0 (it needs both pin tests green)", "406-P3 (its base holds P1)"]
must_haves:
  truths:
    - "On the base, before any edit, tests/test-359-prose-budget.cjs reports 2 failed (the 2 B5 legs) and tests/test-3696-voice-first-budget.cjs reports FAIL 1 (V7). These are the first failing tests."
    - "After the plan, both tests exit 0 on the stage tip with F1, with temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME."
    - "Each new B5 hash is accepted only when the diff from its old pin base holds exactly the lines of the accepted commits 09139519d, 426f473f1, 4b1b9bab1, 0ed2f6d41 and 2a772e4db, and no other line."
    - "V7 removes the 5 exact accepted strings from the live frontmatter, keeps every other line in its place, and compares the result with F1.rewriteText(base)."
    - "tests/run-all-402.sh runs test-359 and test-3696-voice-first-budget as `run` legs; the release suites stay unchanged."
    - "tests/test-3696-operation-doctrine.cjs is not edited (leg RT1 stays with 400.5 plan 04)."
  artifacts:
    - path: "tests/test-359-prose-budget.cjs"
      provides: "the 2 re-based B5 pins with dated re-base comments"
      contains: "re-based by 406-P1"
    - path: "tests/test-3696-voice-first-budget.cjs"
      provides: "V7 with the frozen list of 5 accepted lines"
      contains: "ACCEPTED_AFTER_BASE"
    - path: "tests/run-all-402.sh"
      provides: "the 2 pin tests as required legs"
      contains: "run \"359 prose budget\""
  key_links:
    - from: "tests/test-3696-voice-first-budget.cjs"
      to: "scripts/check-frontmatter-split.cjs"
      via: "F1.rewriteText(base) (test line 152 to 153 on the F1 tree)"
      pattern: "rewriteText"
    - from: "tests/run-all-402.sh"
      to: "tests/test-359-prose-budget.cjs"
      via: "a run leg in place of the report_only leg at line 99"
      pattern: "359 prose budget"
---

<objective>
Make the 2 Larry text pin tests green on the stage tip with F1, and make them required legs of G-402, so that the next plan that edits a Larry file (404-04) is stopped by a red pin. Re-pin only to text that a named, accepted commit added (OR-67 O-A).
</objective>

<context>
## Base and order

- Base: a new branch `work/406-p1` from the stage tip after the F1 lane merges. At this step the stage tip is 09beedc24 and F1 is not merged (PROVEN).
- Order: after F1; before 404-04 Task 0; before 406-P3.
- Gate of this plan: G-402 (`bash tests/run-all-402.sh` ends with FAIL=0), `bash tests/run-all-3696.sh`, `bash tests/run-all-359.sh`. Run each with a temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME, and the Brain address at a closed loopback port.

## Facts the planner checked (PROVEN unless marked; F1 tree at b06180ac2)

- tests/test-359-prose-budget.cjs:68 pins `LARRY_OUTSIDE_GATES: 'a21e7ddaa966...'`; :77 pins `SKILL_OUTSIDE_ITEM5: '5c5ba25e4970...'`; the asserts are at :219 and :222. The span rule: the agent without the `## Decision Gates` section (:109-113); the skill without the line that starts `5. Never hand-draw the dial glyphs` (:123-127).
- The old pins equal these trees: agent at 7eebf9979 (and at 09139519d^) gives a21e7ddaa966; skill at a695511d5 (and at 0ed2f6d41^) gives 5c5ba25e4970.
- The F1 tip gives agent abeb94bf6dcd... and skill 8b0989e84151... (prefixes; the builder writes the full 64-character values that the test computes).
- `git log 7eebf9979..<F1 tip> -- agents/larry-extended.md` lists exactly: 09139519d (quick 261108-es3, 1 comment line, 2026-11-08), 426f473f1 (merge, the same line changes SEED-145 to SEED-147, 2026-11-09), 4b1b9bab1 (400-03, 4 job keys, 2026-11-24), 2a772e4db (F1, the triple dash comment line, 2026-11-28).
- `git log a695511d5..<F1 tip> -- skills/larry-personality/SKILL.md` lists exactly: 0ed2f6d41 (386-43, "## Composing a Brain call" and its pointer line, 2026-11-06), 4b1b9bab1 (4 job keys), 2a772e4db (F1).
- `git diff 7eebf9979 <F1 tip> -- agents/larry-extended.md` changes only: +1 line `# Quick 261108-es3 (SEED-147): ...`; -1 `# --- Phase 172-06 CIRS R1 exclude (Canon Part 11) ---`, +1 `# == Phase 172-06 CIRS R1 exclude (Canon Part 11) ==`; +4 lines `job_when`, `job_want`, `job_so`, `job_sentence_status`.
- `git diff a695511d5 <F1 tip> -- skills/larry-personality/SKILL.md` changes only: the same CIRS comment line; +4 job keys; +`## Composing a Brain call`, +`Sprouts, not bodies: references/brain/sprout-split-route.md` (and blank lines of that commit).
- V7: tests/test-3696-voice-first-budget.cjs:153 on the F1 tree compares `frontmatterOf(live)` with `frontmatterOf(F1.rewriteText(base).text)`; F1 is scripts/check-frontmatter-split.cjs (:152). The base is tests/fixtures/3696-persona-h/larry-extended.md (:58). The 5 extra live lines are agent lines 12 and 36 to 39. A scratch check that drops those 5 lines from the live text makes V7 equal (PROVEN on the F1 tree).
- The 5 lines are not in tests/fixtures/3696-immutable-sources.json (PROVEN on the F1 tree: grep count 0; the builder re-checks on the base).
- Runners: tests/run-all-402.sh:99 is `report_only "359 prose budget" node tests/test-359-prose-budget.cjs`; it has no voice-first line. tests/run-all-359.sh:66 is `run_if`. tests/run-all-3696.sh:147 and :242 are `run`. tests/run-all-261127-bnd.sh:20-22 lists the 3 tests as known red in a comment.
- No release script calls run-all-3696, run-all-359 or run-all-402 (grep of scripts/release.sh, scripts/release-lib, scripts/verify-release: 0 lines). The release suites are tests/run-all-366.sh and tests/run-all-395.sh (scripts/release-lib/suite-gate.sh:35). This is why the earlier commits passed with red pins. This plan does not add the tests to a release suite: that is a release-ceremony change (docs/RELEASE-CEREMONY-RULING-SYSTEM.md) and is out of scope.

## Why RT1 stays out (decision J7, D-P1c)

Leg RT1 of tests/test-3696-operation-doctrine.cjs passes for a wrong reason (map defect N4). 400.5 plan 04 lists that file in its `files_modified` and names leg RT1 (4005 tree 400.5-04-PLAN.md:16, :89, :139). Two lanes that edit one test file in parallel give a merge conflict and a lost base result. So P1 does not touch the file. The RT1 repair stays with Phase 369.7 as the test names it.

## Limits (hard)

- Edit only the 4 files of `files_modified`.
- Do not edit agents/larry-extended.md, skills/larry-personality/SKILL.md, tests/fixtures/3696-persona-h/, data/harness-manifest.json (403-02 owns it) or tests/test-3696-operation-doctrine.cjs.
- Do not move a threshold of a budget test.
- Use a temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME for every run.
- No em dash, no en dash, no spaced double hyphen.
- No push. No merge. The main session merges the lane.
- The builder runs through Codex. Codex cannot write git metadata in a linked worktree, so Codex does not commit. The orchestrating session (not Codex) commits each task by explicit path: `git add -f -- <paths>; git commit -m "<msg>" -- <paths>`.

## OR-47 (the builder answers the 4 points in the SUMMARY before the first edit)

1. What a top professional would also do here. 2. The rawest material (the git diffs of the accepted commits, not this plan's summary of them). 3. The methods and tools. 4. What outside the builder shows the result is right (the red-then-green run, and a deliberate 1-byte change of the agent that turns B5 red again).
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Red record and diff proof</name>
  <files>none (records only, in the SUMMARY)</files>
  <read_first>
    - tests/test-359-prose-budget.cjs lines 55 to 130 and 210 to 225
    - tests/test-3696-voice-first-budget.cjs lines 1 to 60 and 140 to 160
    - scripts/check-frontmatter-split.cjs lines 90 to 130
  </read_first>
  <action>
    Step 1. Run both tests on the base with temp homes. Record the failing legs.
    Step 2. Run `git show` on 09139519d, 426f473f1, 4b1b9bab1, 0ed2f6d41 and 2a772e4db, limited to the 2 Larry files. Record the added and removed lines.
    Step 3. Run `git diff 7eebf9979 HEAD -- agents/larry-extended.md` and `git diff a695511d5 HEAD -- skills/larry-personality/SKILL.md`. Compare each changed line with Step 2. Every changed line must belong to 1 accepted commit. If a line belongs to no accepted commit, stop with STATUS BLOCKED and the line.
    Step 4. Confirm with grep that the 5 V7 lines are not in tests/fixtures/3696-immutable-sources.json.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-359-prose-budget.cjs | grep -q "2 failed" && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-3696-voice-first-budget.cjs | grep -q "FAIL: V7"</automated>
  </verify>
  <acceptance_criteria>The SUMMARY holds the red legs, the 5 commit diffs and a line-by-line match of the 2 git diffs to them. No file changed.</acceptance_criteria>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Re-pin B5 and change V7</name>
  <files>tests/test-359-prose-budget.cjs, tests/test-3696-voice-first-budget.cjs</files>
  <action>
    Step 1 (B5). Compute the 2 hashes with the test's own span rule on HEAD. Replace the 2 values at :68 and :77. Above each value add one comment line, in the style of the existing lines: `// re-based by 406-P1 (OR-67 O-A), <date>: was a21e7ddaa966...2c86 (accepted: 09139519d quick 261108-es3 comment line; 426f473f1 SEED-147 correction of that line; 4b1b9bab1 400-03 job keys; 2a772e4db F1 CIRS comment line)` and for the skill `was 5c5ba25e4970...74e3 (accepted: 0ed2f6d41 386-43 Brain call pointer; 4b1b9bab1 400-03 job keys; 2a772e4db F1 CIRS comment line)`.
    Step 2 (V7). Add a frozen list `ACCEPTED_AFTER_BASE` of the 5 exact strings: the full quick 261108-es3 line as it is now (SEED-147), and the 4 job key lines. Each entry has a comment with its commit. Before the compare, remove from the live frontmatter only the lines that equal an entry, once each; keep every other line in its place. A list entry that is not found fails V7 with the entry. Compare the result with `frontmatterOf(F1.rewriteText(base).text)`. Do not change the base fixture.
    Step 3. Run both tests. Both exit 0.
    Step 4 (tripwire). In a scratch copy of the tree, append 1 byte to the agent body outside the Decision Gates span; B5 must fail. Add 1 new frontmatter line to the agent; V7 must fail. Record both results. Do not keep the scratch copy.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-359-prose-budget.cjs && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-3696-voice-first-budget.cjs && grep -q "re-based by 406-P1" tests/test-359-prose-budget.cjs && grep -q "ACCEPTED_AFTER_BASE" tests/test-3696-voice-first-budget.cjs && ! grep -n -P "\x{2014}|\x{2013}" tests/test-359-prose-budget.cjs tests/test-3696-voice-first-budget.cjs</automated>
  </verify>
  <acceptance_criteria>Both tests exit 0. Both tripwires fail as required. The 2 comment lines name every accepted commit. One commit by the orchestrating session: `test(406-P1): re-base the Larry B5 pins and V7 to the accepted post-F1 text (OR-67 O-A)`.</acceptance_criteria>
</task>

<task type="auto">
  <name>Task 3: Required legs in G-402</name>
  <files>tests/run-all-402.sh, tests/run-all-261127-bnd.sh</files>
  <action>
    Step 1. In tests/run-all-402.sh change line 99 from `report_only "359 prose budget" ...` to `run "359 prose budget" node tests/test-359-prose-budget.cjs`, and move it out of the "known red, report only" group into a group named "Larry pins (406-P1)". Add `run "3696 voice-first budget" node tests/test-3696-voice-first-budget.cjs` in the same group.
    Step 2. In tests/run-all-261127-bnd.sh lines 20 to 22, change the comment so that test-359 and test-3696-voice-first-budget are no longer called known red; add "green after 406-P1". Keep test-3696-operation-doctrine as known red ("RT1, 400.5 plan 04 and 369.7").
    Step 3. Run G-402, run-all-3696.sh, run-all-359.sh with temp homes.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r bash tests/run-all-402.sh | tail -3 | grep -q "FAIL=0" && grep -q '^run "359 prose budget"' tests/run-all-402.sh && grep -q '^run "3696 voice-first budget"' tests/run-all-402.sh && ! grep -q '^report_only "359 prose budget"' tests/run-all-402.sh</automated>
  </verify>
  <acceptance_criteria>G-402 ends with FAIL=0 and runs both pins as required legs. run-all-3696.sh and run-all-359.sh give their base results or better (only the 2 legs change from red to green). One commit by the orchestrating session: `test(406-P1): make the 2 Larry pins required legs of G-402`.</acceptance_criteria>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|---|---|
| a pin -> unreviewed text | a re-pin can accept a line that no reviewed commit added |
| a runner -> the release | a required leg in G-402 is still not a release suite |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-406-P1-01 | Tampering | B5 re-pin accepts an unreviewed edit | mitigate | Task 1 Step 3: every changed line maps to 1 of 5 named commits, else BLOCKED |
| T-406-P1-02 | Tampering | V7 list hides a later edit | mitigate | the list holds 5 exact strings; an extra frontmatter line fails V7 (Task 2 tripwire) |
| T-406-P1-03 | Repudiation | the history of a pin lost | mitigate | dated comment lines name the old value and each commit; the base fixture is not edited |
| T-406-P1-04 | Denial of Service | a merge conflict with 400.5 plan 04 | avoid | tests/test-3696-operation-doctrine.cjs is not edited (J7) |
| T-406-SC | Tampering | npm installs | mitigate | no package change |
</threat_model>

<verification>
G-402 FAIL=0; run-all-3696.sh and run-all-359.sh at base or better; both tripwires fail as required; no file outside `files_modified` changed (`git diff --stat` of the lane).
</verification>

<success_criteria>
Both Larry pin tests are green on the stage tip with F1, they are required legs of G-402, and each new pin is backed by a line-level diff to named commits.
</success_criteria>

<output>
.planning/phases/406-larry-skeleton-cut-1/406-P1-SUMMARY.md with the OR-47 points, the red record, the diff map, the tripwire results and the commit ids.
</output>
