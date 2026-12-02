---
phase: 406-larry-skeleton-cut-1
plan: P5
slice: larry-intent-match
revision: r1
status: "DESIGN NEEDS A FRESH GOLDFISH RECHECK BEFORE ANY CODE (map r3 section 8.3, the 5 questions of 'For the Goldfish, round 3')"
type: execute
wave: 2
depends_on: ["400.5 plan 04 complete with its after census (CENSUS_COMPARE OK)", "a fresh Goldfish recheck of map r3 section 8.3 with every Blocker and Major resolved", "the owner approves the fixture (Task 2)"]
files_modified:
  - lib/core/intent/job-match.cjs
  - lib/core/intent/stop-words.cjs
  - data/method-problem-types.json
  - scripts/intent-classifier.cjs
  - lib/core/feyminto/next-move.cjs
  - lib/core/navigation-engine.cjs
  - lib/core/section-ruling-candidates.cjs
  - lib/mcp/tools/sensors.cjs
  - tests/test-larry-intent-match.cjs
  - tests/fixtures/406/intent-match/
  - tests/run-all-400.5.sh
autonomous: false
requirements: [OR-63, OR-67 O-C, OR-67 O-E, C1-7, C1-8]
canon_parts: [3, 6, 7, 8, 9, 11]
design: "LARRY-EXTENDED-PHASE-MAP.md r3: sections 8.1 to 8.6, 10 rows P5 and 400.5 plan 05, round 2 rows D-B1, D-B2, D-M1, D-M5, D-M6, D-P5, D-N."
base: "A new branch work/406-p5 cut from the tip of work/400.5-icm-routed-hooks after plan 04 and its census. Plan 05 runs once on the tip of work/406-p5. The 400.5 lane and P5 merge to the staging branch together after plan 05 passes."
blocks: ["400.5 plan 05 (it runs after P5)", "the merge of the 400.5 lane"]
must_haves:
  truths:
    - "The matcher reads only the current user message and returns at most 3 closed-list job ids in rank order, and nothing else."
    - "With the switch MINDRIAN_INTENT_MATCH off (the default), the decisions of the 23 pin tests of map section 8.1 are unchanged."
    - "With the switch on and a match above the floor, the 5 readers R1 to R5 use the same ids and the pool rule of map section 8.3 item 3."
    - "Below the floor the existing selector runs unchanged; the next-move line is left out only when that selector names no command."
    - "The type lookup runs only with the switch on."
    - "No remote call runs in the hook path; Theo validation runs only on the suggest_next path with closed-list handles."
    - "The reason line reaches no Theo payload, no trace and no log."
    - "Match plus pool p95 is at most 100 ms, cold start excluded and included, measured with process.hrtime.bigint on this machine."
    - "The held-out gate: lower bound of top-3 accuracy at least 0.80 on at least 50 match sentences, false offers at most 10 percent on at least 20 no-match sentences."
  artifacts:
    - path: "lib/core/intent/job-match.cjs"
      provides: "matchJobs(message, opts) -> { ids, reason_tokens }"
      contains: "MINDRIAN_INTENT_MATCH"
    - path: "data/method-problem-types.json"
      provides: "provisional problem types per method (OR-67 O-E)"
      contains: "provisional"
    - path: "tests/test-larry-intent-match.cjs"
      provides: "fixture gate, readers, egress, time"
      contains: "Clopper"
  key_links:
    - from: "lib/core/intent/job-match.cjs"
      to: "lib/core/intent/stop-words.cjs"
      via: "the one stop-word list, moved from scripts/intent-classifier.cjs:102"
      pattern: "STOP_WORDS"
    - from: "lib/mcp/tools/sensors.cjs"
      to: "lib/core/feyminto/theo-ask.cjs"
      via: "askTheoForNest(nestHandles(...)) on the suggest_next path only"
      pattern: "askTheoForNest"
---

<objective>
Match the person's current words to a job of the closed vocabulary, feed the matched job ids into the one existing selection path, and offer the closest 3 runnable methods. The person picks (OR-53). The words win above a floor (O-C). A held-out gate decides whether the switch turns on.
</objective>

<context>
## Status

The design is in map r3 section 8.3. A fresh Goldfish recheck must run before Task 1. The Goldfish questions are in the map ("For the Goldfish, round 3"). A change of the design returns to this plan as r2.

## Base and order (D-B1)

- Base: new branch `work/406-p5` from the 4005 tree tip after plan 04 and its census. At this step the 4005 tip is 501a6bef4, plan 04 is in progress, and the after census does not exist (PROVEN).
- The 4005 tree holds db8610775 (merge ff96fdd52) but not the stage tip 09beedc24 and not F1 (PROVEN). P5 edits no F1 file. If the 400.5 lane takes F1 first (CUT-1-SCOPE.md row 9), the P5 branch is cut after that.
- Plan 05 (load test) runs once, after P5, on the tip of `work/406-p5`. The 400.5 lane and P5 merge together after plan 05 passes.
- Gate: G-4005 (`bash tests/run-all-400.5.sh` with the new P5 line; `bash tests/census-400-5.sh --compare <base> <after>` prints CENSUS_COMPARE OK); the 23 pin tests of map 8.1; `bash tests/run-all-402.sh`; `bash tests/run-all-395.sh` (a release suite; it covers the selector).

## Inputs (PROVEN unless marked; stage tree 09beedc24, 4005 tree 501a6bef4)

- Readers R1 to R5 and their lines: map r3 section 8.1.
- Job cards: data/job-vocabulary.json, 20 ids, each with `sentence`, `slots` (when, want, so), `summary`, all `sentence_status: ruled`.
- Stop words: `STOP_WORDS`, scripts/intent-classifier.cjs:102 (17 words), not exported (2 uses: :102, :293). It is the only list that the classifier uses; 31 files under lib and scripts name some stop-word list (grep count), so the plan names this one.
- Problem types: docs/JTBD-PROBLEM-TYPE-FRAMEWORK-MAP.md section 1, column "Problem type (inference)", 13 job rows (:17-29), per job. Theo's enum check: `isTheoProblemType`, lib/core/feyminto/theo-ask.cjs:101. The 3 room spellings of G-M5: agents/larry-extended.md:64, lib/mcp/runtime-instructions.cjs:39, lib/mcp/tools/sensors.cjs:71 (CITED r2; the builder reads them).
- Ledger: data/section-command-ledger.json, 10 rows, all `<job>|*|*`. `buildLedgerCandidates` checks the exact key, then the wildcard key (lib/core/section-ruling-candidates.cjs:143-159).
- Theo call site: lib/core/feyminto/theo-ask.cjs `nestHandles` (:113) and `askTheoForNest` (:259), over lib/core/brain-client.cjs (:273). Only handles cross: a four-id problem type, a canonical framework name, at most 3.
- Switch precedent: `advisorEnabled()` returns `process.env.MINDRIAN_DECISION_ADVISOR === 'on'` (lib/core/decision-advisor/shortlist.cjs:59-61).
- The block line: 4005 tree scripts/intent-classifier.cjs:1355-1368; the `none for goal job` string is pinned by no test (grep, PROVEN).
- Room resolution in the hook: `resolveSessionRoomDir`, 4005 tree scripts/intent-classifier.cjs:1218, falls back to the machine-wide value.
- Engine time limit: `NAV_HARD_TIMEOUT_MS = 1200` (4005 tree :1075).
- The fence: tests/test-399-one-selector-fence.cjs forbids a second selection path.
- Tests on the 4005 tree only: tests/test-400.4-dispatch-parity.cjs, tests/run-all-400.5.sh. New in this plan: tests/test-larry-intent-match.cjs.
- Pin tests that can move with the switch on: map r3 section 8.4 (2 PROVEN, 12 candidates).
- Statistics: the one-sided 95 percent Clopper-Pearson lower bound for 45 of 50 is 0.801, for 44 of 50 is 0.777, for 8 of 10 is 0.493 (computed in the planning step).

## Limits (hard)

- Canon Part 8: the person's words, the reason line and any room text never go to Theo or any remote server. Only the handles above cross.
- One selection path (Canon Part 11, the fence): the matcher only supplies job ids; composeNextMove keeps ranking.
- No new package. No remote call in the hook path.
- The switch stays off by default until Task 5.
- The fixture holds no name, no venture and no personal fact. The owner approves it before any score.
- Temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME, and the Brain address at a closed loopback port, for every test run. Run no test while a load arm runs.
- No em dash, no en dash. No push. No merge.
- The builder runs through Codex. Codex cannot write git metadata in a linked worktree; the orchestrating session (not Codex) commits each task by explicit path: `git add -f -- <paths>; git commit -m "<msg>" -- <paths>`.

## OR-47 (the builder answers before the first edit, in the SUMMARY)

1. What a top professional would also do (for example a confusion matrix per job, an ablation without the type lookup). 2. The rawest material: real turn phrasing and the real decision traces of a scratch room, not the job sentences alone. 3. The methods and tools (BM25, Clopper-Pearson, process.hrtime.bigint). 4. What outside the builder shows the result is right: the owner-approved held-out fixture scored once, and the plan 05 load arms.
</context>

<tasks>

<task type="checkpoint:decision" gate="goldfish">
  <name>Task 0: Goldfish recheck of the design</name>
  <files>none</files>
  <action>The main session sends map r3 section 8 and this plan to fresh `egm:*` reviewers. Each Blocker and Major gets 1 outcome (fixed, contested with evidence, or owner). A changed design makes this plan r2 before Task 1.</action>
  <acceptance_criteria>A resolution table in the SUMMARY. No open Blocker.</acceptance_criteria>
</task>

<task type="checkpoint:human-verify" gate="owner-fixture">
  <name>Task 1: The fixture (drafted, then approved by the owner)</name>
  <files>tests/fixtures/406/intent-match/</files>
  <action>
    Step 1. Codex drafts a development set and a held-out set from the job cards and method job sentences: held out at least 50 match sentences (at least 2 per job id) and at least 20 no-match sentences (chat, thanks, a code question, a release question). Each match row names its expected job id and, where 1 exists, an expected method.
    Step 2. The main session adds real-phrasing rows from session turns of this program, rewritten with no name, no venture and no personal fact (OR-47), into both sets.
    Step 3. The owner reads and approves both sets. Record the date. No score runs before this.
  </action>
  <acceptance_criteria>Both sets exist with the counts; the approval date is in the SUMMARY.</acceptance_criteria>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Matcher, stop words, floor and time (tests first)</name>
  <files>lib/core/intent/job-match.cjs, lib/core/intent/stop-words.cjs, scripts/intent-classifier.cjs, tests/test-larry-intent-match.cjs</files>
  <action>
    Step 1 (red). Tests: current-message-only input (a stored turn in the input changes nothing); at most 3 ids, closed list only; no ids with the switch off; the classifier stop-word set is byte-equal before and after the move; p95 time at most 100 ms with the first call excluded and included (200 runs); an over-deadline call returns no ids.
    Step 2 (green). Move `STOP_WORDS` to lib/core/intent/stop-words.cjs; the classifier requires it. Write `matchJobs(message, opts)`: BM25 over 1 card per job; synchronous; check the deadline after each card; return `{ ids, reason_tokens }`.
    Step 3 (floor). On the development set only, set the floor to the smallest score of the top id that gives at most 1 false offer per 10 no-match development sentences. Freeze it as a constant with the counts in a comment.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-larry-intent-match.cjs --part matcher && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-400.4-dispatch-parity.cjs</automated>
  </verify>
  <acceptance_criteria>Red before, green after. The dispatcher parity test passes unchanged. Record the p95 values and the Node version. One commit.</acceptance_criteria>
</task>

<task type="auto" tdd="true">
  <name>Task 3: The 5 readers, the type lookup and the line rule</name>
  <files>lib/core/feyminto/next-move.cjs, lib/core/navigation-engine.cjs, lib/core/section-ruling-candidates.cjs, lib/mcp/tools/sensors.cjs, scripts/intent-classifier.cjs, data/method-problem-types.json, tests/test-larry-intent-match.cjs</files>
  <action>
    Step 1 (red). Tests for map 8.3 items 3, 4, 8 and 9: the 5 readers get the same ids; the pool rule; the type lookup with the switch on changes the pool on the default path, never empties it; below the floor the decision equals the switch-off decision; the `none for goal job` line is left out only on a below-floor turn whose selector names no command; an unbound session never reads the machine-wide room for the match.
    Step 2 (green). Implement map 8.3 items 3, 4, 8 and 9 behind the switch. Write data/method-problem-types.json from the map document (status provisional; source named; four-id values).
    Step 3. Run the 23 pin tests of map 8.1 with the switch off: each gives its base result. Run the pin list of map 8.4 with the switch on and record which tests move.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-larry-intent-match.cjs --part readers && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-399-one-selector-fence.cjs && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r bash tests/run-all-395.sh</automated>
  </verify>
  <acceptance_criteria>Red before, green after. The 23 pin tests unchanged with the switch off. The list of moved tests with the switch on is in the SUMMARY. One commit.</acceptance_criteria>
</task>

<task type="auto" tdd="true">
  <name>Task 4: Theo validation and the reason egress test</name>
  <files>lib/mcp/tools/sensors.cjs, tests/test-larry-intent-match.cjs</files>
  <action>
    Step 1 (red). Tests: on the suggest_next path the Theo stub receives only the allowed handle keys; no reason token and no message token appears in any Theo payload, trace row or log row; a Theo timeout or refusal leaves the local pick unchanged; no Theo call happens in the hook path.
    Step 2 (green). Call `askTheoForNest(nestHandles(...))` after the local pick on the suggest_next path only. Theo marks agreement; it does not reorder or add (map 8.3 item 6). Mark the reason field as user content for lib/core/part8-egress-guard.cjs.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-larry-intent-match.cjs --part egress && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-decide-part8-invariant.cjs</automated>
  </verify>
  <acceptance_criteria>Red before, green after; the Part 8 invariant test passes. One commit.</acceptance_criteria>
</task>

<task type="auto" gate="held-out">
  <name>Task 5: Score the held-out set once; switch decision</name>
  <files>tests/test-larry-intent-match.cjs, lib/core/intent/job-match.cjs, tests/run-all-400.5.sh</files>
  <action>
    Step 1. Score the held-out set once with the frozen floor. Top-3 job accuracy (an abstain on a match sentence is a miss), the Clopper-Pearson lower bound, the false-offer rate, per-method top-3, the confusion list.
    Step 2. Pass (bound at least 0.80 and false offers at most 10 percent): change the default of the switch to on in 1 separate commit, with the results of the moved pin tests updated in the same commit, each named in the message.
    Step 3. Fail: keep the default off, record STATUS PARTIAL with the numbers, and return a revised design for a fresh Goldfish review. Do not retune on the held-out set.
    Step 4. Add `run "406 intent match" node tests/test-larry-intent-match.cjs` to tests/run-all-400.5.sh. Run G-4005 and the census compare.
  </action>
  <acceptance_criteria>The numbers are in the SUMMARY. The switch default matches the gate result. G-4005 green. Then plan 05 runs on this tip.</acceptance_criteria>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|---|---|
| the person's words -> Theo | Canon Part 8: words never cross |
| the matcher -> the selector | Canon Part 11: one selection path |
| the hook -> its time cap | the prompt path has a 1,200 ms engine limit |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-406-P5-01 | Information Disclosure | words or the reason line in a Theo payload | mitigate | handles only through nestHandles; the egress test; no remote call in the hook |
| T-406-P5-02 | Information Disclosure | the reason line persisted | mitigate | not in traces, logs or the decision record; the egress test searches them |
| T-406-P5-03 | Elevation of Privilege | a second selection path | mitigate | the matcher returns ids only; tests/test-399-one-selector-fence.cjs runs |
| T-406-P5-04 | Denial of Service | the hook over its time | mitigate | 100 ms cap with an own deadline; plan 05 load arms after P5 |
| T-406-P5-05 | Tampering | a gate tuned on the held-out set | mitigate | the floor uses the development set only; the held-out set is scored once |
| T-406-P5-06 | Spoofing | a stale room job shown as the person's job | mitigate | the match reads no room; below the floor the existing selector runs unchanged |
| T-406-P5-07 | Information Disclosure | personal text in a committed fixture | mitigate | rewritten rows only; the owner approves the fixture |
| T-406-SC | Tampering | npm installs | mitigate | no package change |
</threat_model>

<verification>
Goldfish recheck resolved; owner-approved fixture; red then green for each task; the 23 pin tests unchanged with the switch off; time cap met; held-out result recorded; G-4005 and CENSUS_COMPARE OK; plan 05 runs next on the same tip.
</verification>

<success_criteria>
The next move follows the person's current words when they clearly name a job, the existing selector stands when they do not, and a held-out measurement decides whether the behavior ships on.
</success_criteria>

<output>
.planning/phases/406-larry-skeleton-cut-1/406-P5-SUMMARY.md with the OR-47 points, the Goldfish resolution, the fixture approval date, the p95 values, the gate numbers, the moved tests and the commit ids.
</output>
