---
phase: 406-larry-skeleton-cut-1
plan: P5
slice: larry-intent-match
revision: r2
status: "READY FOR TASK 1 after 400.5 plan 04 and its census. Goldfish round 3 resolved in 406-P5-GOLDFISH-R3-RESOLUTION.md (map r3.1 section 8)."
type: execute
wave: 2
depends_on: ["400.5 plan 04 complete with its after census 400.5-04-after-census.txt (CENSUS_COMPARE OK)", "the Goldfish round 3 resolution (406-P5-GOLDFISH-R3-RESOLUTION.md) with no open Blocker or Major", "the development set of Task 1 for Tasks 2 to 4", "the owner approves the held-out set (Task 1, Step 4) before Task 5 only"]
files_modified:
  - lib/core/intent/job-match.cjs
  - lib/core/intent/stop-words.cjs
  - data/method-problem-types.json
  - scripts/intent-classifier.cjs
  - lib/core/feyminto/next-move.cjs
  - lib/core/feyminto/theo-ask.cjs
  - lib/core/navigation-engine.cjs
  - lib/core/section-ruling-candidates.cjs
  - lib/mcp/tools/sensors.cjs
  - tests/test-larry-intent-match.cjs
  - tests/fixtures/406/intent-match/
  - tests/run-all-400.5.sh
autonomous: false
requirements: [OR-63, OR-67 O-C, OR-67 O-E, C1-7, C1-8]
canon_parts: [3, 6, 7, 8, 9, 11]
design: "LARRY-EXTENDED-PHASE-MAP.md r3.1: sections 8.1 to 8.6, 10 rows P5 and 400.5 plan 05, the tables of rounds 2 and 3. Round 3 rows: 406-P5-GOLDFISH-R3-RESOLUTION.md."
base: "A new branch work/406-p5 cut from the tip of work/400.5-icm-routed-hooks after plan 04 and its census. Plan 05 runs once on the tip of work/406-p5. The 400.5 lane and P5 merge to the staging branch together after plan 05 passes. If plan 05 fails, cut 1 ships without the 400.5 lane and without P5."
blocks: ["400.5 plan 05 (it runs after P5)", "the merge of the 400.5 lane"]
must_haves:
  truths:
    - "P5 ships with MINDRIAN_INTENT_MATCH unset = off. With the switch off, the decisions of the 23 pin tests of map section 8.1, the block line, the cue and the brief are unchanged."
    - "The matcher reads only the current user message and returns at most 3 closed-list job ids in rank order, and nothing else. It uses the exact tokenize of scripts/intent-classifier.cjs:285-297."
    - "With the switch on and a match above the floor, R1 to R5 use the same ids and the pool rule of map 8.3 item 3; R2 runs for a matched job with no stored goal; with no chokepoint room source only R4 runs."
    - "The brief (R6) gets no matched ids. The cue (R7) names the same command as trace.selector_next_move of the same turn."
    - "With the switch on, the none-for-goal-job line is left out only on a below-floor turn where trace.selector_next_move is null or its command is null."
    - "The hook path makes no Theo call. On the suggest_next path the local pick comes first, and Theo validation has 1 total deadline of 2,000 ms and never changes the pick."
    - "The job id is checked locally against data/job-vocabulary.json ids. Only problem_type and canonical framework names go on the wire. No word of the person and no reason token is in any payload, trace or log."
    - "Match p95 and pool p95 are measured apart; match plus pool p95 is at most 100 ms, cold start excluded and included, with process.hrtime.bigint on this machine."
    - "The held-out gate: lower bound of top-3 accuracy at least 0.80 on at least 50 match rows and on the real plus blind subset; false offers at most 10 percent on at least 20 no-match rows."
  artifacts:
    - path: "lib/core/intent/job-match.cjs"
      provides: "matchJobs(message, opts) -> { ids, reason_tokens }"
      contains: "MINDRIAN_INTENT_MATCH"
    - path: "lib/core/intent/stop-words.cjs"
      provides: "STOP_WORDS and tokenize, moved byte-equal from scripts/intent-classifier.cjs"
      contains: "STOP_WORDS"
    - path: "data/method-problem-types.json"
      provides: "provisional problem types per method (OR-67 O-E)"
      contains: "provisional"
    - path: "tests/test-larry-intent-match.cjs"
      provides: "fixture gate, readers, line rule, egress, Theo deadline, time"
      contains: "Clopper"
  key_links:
    - from: "lib/core/intent/job-match.cjs"
      to: "lib/core/intent/stop-words.cjs"
      via: "the one stop-word list and the one tokenizer, moved from scripts/intent-classifier.cjs:102-105 and :285-297"
      pattern: "STOP_WORDS"
    - from: "lib/mcp/tools/sensors.cjs"
      to: "lib/core/feyminto/theo-ask.cjs"
      via: "askTheoForNest(nestHandles({ ..., jobId }), { deadlineMs: 2000 }) on the suggest_next path only, after the local pick"
      pattern: "deadlineMs"
---

<objective>
Match the person's current words to a job of the closed vocabulary, feed the matched job ids into the one existing selection path, and offer the closest 3 runnable methods. The person picks (OR-53). The words win above a floor (O-C). P5 ships with the switch off. A held-out gate, read by the owner, decides whether a later commit turns the switch on.
</objective>

<context>
## Status

r2 of this plan follows map r3.1 section 8 (Goldfish round 3, findings B1 to m2; the resolution file is 406-P5-GOLDFISH-R3-RESOLUTION.md). r1 is kept as 406-P5-PLAN-r1.md. Task 0 of r1 (the Goldfish recheck) is done and is not in r2.

## Base and order (D-B1, round 3 M7)

- Base: new branch `work/406-p5` from the 4005 tree tip after plan 04 and its census. At the planning step the 4005 tip is 501a6bef4, plan 04 is in progress, and only 400.5-01-base-census.txt exists (PROVEN by `ls`).
- The 4005 tree holds db8610775 (merge ff96fdd52) but not the stage tip 09beedc24 and not F1 (PROVEN). P5 edits no F1 file. If the 400.5 lane takes F1 first (CUT-1-SCOPE.md row 9), the P5 branch is cut after that.
- Plan 05 (load test) runs once, after P5, on the tip of `work/406-p5`, with 1 extra contention arm with `MINDRIAN_INTENT_MATCH=on` (round 3 M6). The 400.5 lane and P5 merge together after plan 05 passes. If plan 05 fails, cut 1 ships without the 400.5 lane and without P5 (CUT-1-SCOPE.md risk row 2).
- Gate G-4005: `bash tests/run-all-400.5.sh` with the new P5 line, and `bash tests/census-400-5.sh --out .planning/phases/406-larry-skeleton-cut-1/406-P5-after-census.txt`, then `bash tests/census-400-5.sh --compare <400.5 phase dir>/400.5-04-after-census.txt .planning/phases/406-larry-skeleton-cut-1/406-P5-after-census.txt` prints CENSUS_COMPARE OK (usage at tests/census-400-5.sh:3-4, PROVEN). Also the 23 pin tests of map 8.1; `bash tests/run-all-402.sh`; `bash tests/run-all-395.sh` (a release suite; it covers the selector).

## Inputs (PROVEN unless marked; 4005 tree 501a6bef4 unless the stage tree is named)

- Readers R1 to R7 and their lines: map r3.1 section 8.1.
- Job cards: data/job-vocabulary.json, keys `schema, _note, _sentence_note, ids, jobs`; 20 ids, each with `sentence`, `slots` (when, want, so), `summary`, all `sentence_status: ruled`.
- Tokenizer: `tokenize`, scripts/intent-classifier.cjs:285-297 (split on `[^a-z0-9]+`, drop tokens shorter than 2, drop `STOP_WORDS`). `STOP_WORDS`: :102-105, 17 words, not exported.
- Problem types: docs/JTBD-PROBLEM-TYPE-FRAMEWORK-MAP.md section 1, column "Problem type (inference)", 13 job rows, per job. Theo's enum check: `isTheoProblemType`, lib/core/feyminto/theo-ask.cjs:101. The 3 room spellings of G-M5: agents/larry-extended.md:64, lib/mcp/runtime-instructions.cjs:39, lib/mcp/tools/sensors.cjs:71 (CITED r2).
- Ledger: data/section-command-ledger.json, 10 rows for 10 of the 20 job ids, all `<job>|*|*`. `buildLedgerCandidates` checks the exact key, then the wildcard key (lib/core/section-ruling-candidates.cjs:143-159).
- Theo: `nestHandles` (theo-ask.cjs:113; `identity.ok` required :116; job id from the section only :137-138); `askTheoForNest` (:259; reads one after the other :294-297; `MAX_FRAMEWORK_HANDLES = 3` :70; wire keys :331-333; no timer in the file); per request 20,000 ms (lib/core/brain-client.cjs:48). `commands_for_problem_type` rows: `results.commands` (:309), `listFromCommands` (:196-201); the id field of a row is UNVERIFIED.
- Goal job: `nextMoveForGoalJob` returns null with no stored goal job (lib/core/feyminto/next-move.cjs:544).
- Line rule: the block line at scripts/intent-classifier.cjs:1355-1368; `selector_next_move` names a command only when `ctx.tierCandidatesSource === 'feyminto_face'` (lib/core/navigation-engine.cjs:1312); the goal-job-only branch writes `command: null` (:1323-1330); the ledger leg (:1273-1308) sets no source.
- Brief: lib/core/feyminto/brief.cjs:552-558 calls composeNextMove and nextMoveForSection. Cue: `persistFromDecision(decision, ...)`, scripts/intent-classifier.cjs:2680.
- Room source: `resolveSessionRoomDir` (scripts/intent-classifier.cjs:1218) sets `TURN_ROOM_SOURCE` only on a chokepoint result (:1231) and else returns the machine-wide value (:1237).
- Switch precedent: `advisorEnabled()` returns `process.env.MINDRIAN_DECISION_ADVISOR === 'on'` (lib/core/decision-advisor/shortlist.cjs:59-61, stage tree).
- Engine time limit: `NAV_HARD_TIMEOUT_MS = 1200` (scripts/intent-classifier.cjs:1075).
- The fence: tests/test-399-one-selector-fence.cjs forbids a second selection path.
- Tests on the 4005 tree only: tests/test-400.4-dispatch-parity.cjs, tests/run-all-400.5.sh. New in this plan: tests/test-larry-intent-match.cjs.
- Pin tests that can move with the switch on: map r3.1 section 8.4 (2 PROVEN, 12 candidates).
- Statistics (computed in the planning step, one-sided 95 percent Clopper-Pearson lower bound): 45 of 50 is 0.801; 44 of 50 is 0.777; 24 of 25 is 0.824; 23 of 25 is 0.769; 28 of 30 is 0.805; 27 of 30 is 0.761.

## Limits (hard)

- Canon Part 8: the person's words, the reason line and any room text never go to Theo or any remote server. Only `problem_type` (four-id enum) and up to 3 canonical framework names go on the wire. The job id is checked locally only.
- One selection path (Canon Part 11, the fence): the matcher only supplies job ids; composeNextMove keeps ranking. Theo validation marks agreement only.
- No new package. No remote call in the hook path.
- P5 ships with `MINDRIAN_INTENT_MATCH` unset = off. No commit of P5 changes the default. The switch-on commit is a later commit, outside this plan, after the owner has read the fixture and the held-out gate passed.
- Tasks 2 to 4 read the development set file only. No task before Task 5 reads the held-out set file.
- The fixture holds no name, no venture and no personal fact.
- Temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME, and the Brain address at a closed loopback port, for every test run. Run no test while a load arm runs.
- No em dash, no en dash. No push. No merge.
- The builder runs through Codex. Codex cannot write git metadata in a linked worktree; the orchestrating session (not Codex) commits each task by explicit path: `git add -f -- <paths>; git commit -m "<msg>" -- <paths>`.

## OR-47 (the builder answers before the first edit, in the SUMMARY)

1. What a top professional would also do (for example a confusion matrix per job, an ablation without the type lookup). 2. The rawest material: real turn phrasing and the real decision traces of a scratch room, not the job sentences alone. 3. The methods and tools (BM25, Clopper-Pearson, process.hrtime.bigint). 4. What outside the builder shows the result is right: the owner-read held-out fixture scored once, and the plan 05 load arms (switch off and switch on).
</context>

<tasks>

<task type="checkpoint:human-verify" gate="owner-fixture">
  <name>Task 1: The fixture (2 files; the held-out file is read by the owner)</name>
  <files>tests/fixtures/406/intent-match/dev.json, tests/fixtures/406/intent-match/held-out.json</files>
  <action>
    Step 1 (development set). Codex drafts dev.json from the job cards and method job sentences: match rows for each of the 20 job ids and at least 20 no-match rows (chat, thanks, a code question, a release question, and rows built from common words such as "want", "help" and "how"). Each match row names its expected job id and, where 1 exists, an expected method. Each row has `origin` (`drafted`, `real` or `blind`). Rows with a room flag `bound` or `unbound` cover both room arms. Tasks 2 to 4 start when dev.json exists.
    Step 2 (held-out set). held-out.json holds at least 50 match rows (at least 2 per job id) and at least 20 no-match rows. At least 50 percent of the match rows (25 or more of 50) have origin `real` (phrasing of session turns of this program, rewritten with no name, no venture and no personal fact, OR-47) or `blind` (written by a writer who has not read data/job-vocabulary.json, given only the job id and its plain job name). Codex does not draft the `real` or `blind` rows.
    Step 3 (audit). For every held-out match row, compute the token overlap: the share of its tokens (after `tokenize`) that occur in the card of its expected job. Write the audit table (row id, origin, overlap) to the SUMMARY. A `real` or `blind` row with overlap 1.0 is rewritten or relabeled `drafted`.
    Step 4 (owner). The owner reads and approves held-out.json. Record the date in the SUMMARY. No held-out score runs before this. This step does not block Tasks 2 to 4.
  </action>
  <acceptance_criteria>dev.json and held-out.json exist with the counts; the real plus blind share is at least 50 percent of the held-out match rows; the audit table and the approval date are in the SUMMARY.</acceptance_criteria>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Matcher, stop words, tokenizer, floor and time (tests first)</name>
  <files>lib/core/intent/job-match.cjs, lib/core/intent/stop-words.cjs, scripts/intent-classifier.cjs, tests/test-larry-intent-match.cjs</files>
  <action>
    Step 1 (red). Tests: current-message-only input (a stored turn in the input changes nothing); at most 3 ids, closed list only; no ids with the switch unset or not `on`; the classifier `STOP_WORDS` set and `tokenize` output are byte-equal before and after the move (a token list over every dev.json row); the match p95 at most 100 ms with the first call excluded and included (200 runs); an over-deadline call returns no ids.
    Step 2 (green). Move `STOP_WORDS` (:102-105) and `tokenize` (:285-297) to lib/core/intent/stop-words.cjs with no change; the classifier requires them. Write `matchJobs(message, opts)`: BM25 over 1 card per job; synchronous; check the deadline after each card; return `{ ids, reason_tokens }`.
    Step 3 (floor). On dev.json only, set the floor to the smallest score of the top id that gives at most 1 false offer per 10 no-match development rows. Freeze it as a constant with the counts in a comment. Count the false offers whose shared tokens are only common words ("want", "help", "how" and the like) and record the count (m2). Do not add stop words in cut 1.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-larry-intent-match.cjs --part matcher && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-400.4-dispatch-parity.cjs</automated>
  </verify>
  <acceptance_criteria>Red before, green after. The dispatcher parity test passes unchanged. Record the match p95 values, the common-word false-offer count and the Node version. One commit. The switch default stays off.</acceptance_criteria>
</task>

<task type="auto" tdd="true">
  <name>Task 3: The readers, the type lookup, the room source and the line rule</name>
  <files>lib/core/feyminto/next-move.cjs, lib/core/navigation-engine.cjs, lib/core/section-ruling-candidates.cjs, lib/mcp/tools/sensors.cjs, scripts/intent-classifier.cjs, data/method-problem-types.json, tests/test-larry-intent-match.cjs</files>
  <action>
    Step 1 (red). Tests for map 8.3 items 3, 4, 8 and 9, with the switch on: R1 to R5 get the same ids; the pool rule; R2 runs with a matched job id when no goal job is stored (next-move.cjs:544 today returns null); with `TURN_ROOM_SOURCE === null` only R4 runs and no `ctx.roomDir` is read; the brief output (brief.cjs:552-558) is the same with the switch on and off; the cue command (the value written at intent-classifier.cjs:2680) equals `trace.selector_next_move.command` of the same turn; the type lookup changes the pool on the default path and never empties it; below the floor the decision equals the switch-off decision; the `none for goal job` line is left out only on a below-floor turn where `trace.selector_next_move` is null or `trace.selector_next_move.command === null`, including the ledger leg R4; with the switch off the block line is byte-equal to today. Time the pool apart from the match with process.hrtime.bigint (m1).
    Step 2 (green). Implement map 8.3 items 3, 4, 8 and 9 behind the switch. Write data/method-problem-types.json from the map document (status provisional; source named; four-id values).
    Step 3. Run the 23 pin tests of map 8.1 with the switch off: each gives its base result. Run the pin list of map 8.4 with the switch on and record which tests move. Run dev.json through the full path (bound and unbound rows) and record the `matched_no_runnable` rate per arm.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-larry-intent-match.cjs --part readers && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-399-one-selector-fence.cjs && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r bash tests/run-all-395.sh</automated>
  </verify>
  <acceptance_criteria>Red before, green after. The 23 pin tests unchanged with the switch off. The list of moved tests with the switch on, the pool p95 (first call excluded and included) and the matched_no_runnable rates are in the SUMMARY. Match p95 plus pool p95 is at most 100 ms. One commit.</acceptance_criteria>
</task>

<task type="auto" tdd="true">
  <name>Task 4: Theo validation with 1 deadline, and the egress test</name>
  <files>lib/core/feyminto/theo-ask.cjs, lib/mcp/tools/sensors.cjs, tests/test-larry-intent-match.cjs</files>
  <action>
    Step 1 (red). Tests: `nestHandles({ ..., jobId })` sets `handles.job_id` only for an id of data/job-vocabulary.json `ids`, and sets none for any other string; the Theo stub receives only the keys `problem_type` and framework names; no reason token and no message token appears in any Theo payload, trace row or log row; a stub that never answers gives a suggest_next reply within 2,100 ms with the local pick unchanged and `theo_agrees: null`; a refusal leaves the local pick unchanged; no later read starts after the deadline; no Theo call happens in the hook path with the switch on or off; with no `deadlineMs`, `askTheoForNest` behaves as today (the existing theo-ask tests pass).
    Step 2 (green). In theo-ask.cjs: add the optional `jobId` input to `nestHandles` (closed-list check, in place of the section job at :137-138); add the optional `deps.deadlineMs` to `askTheoForNest` (race each read against the remaining time; stop the loop at the deadline). In sensors.cjs: compute and keep the local pick first; then call `askTheoForNest(nestHandles({ ..., jobId: j1, frameworksInPlay }), { deadlineMs: 2000 })` on the suggest_next path only. Read 1 recorded `commands_for_problem_type` row and name its id field in the SUMMARY. Mark `theo_agrees` per pooled method (true when its command id is in the rows, false when not, null on no answer). Theo does not reorder or add (map 8.3 item 6). Mark the reason field as user content for lib/core/part8-egress-guard.cjs.
  </action>
  <verify>
    <automated>T=$(mktemp -d); HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-larry-intent-match.cjs --part egress && HOME=$T MINDRIAN_HOME=$T/m MINDRIAN_ROOMS_HOME=$T/r node tests/test-decide-part8-invariant.cjs</automated>
  </verify>
  <acceptance_criteria>Red before, green after; the Part 8 invariant test passes; the existing callers of nestHandles and askTheoForNest pass unchanged. One commit.</acceptance_criteria>
</task>

<task type="auto" gate="held-out">
  <name>Task 5: Score the held-out set once; record; the runner line and the census</name>
  <files>tests/test-larry-intent-match.cjs, tests/run-all-400.5.sh, .planning/phases/406-larry-skeleton-cut-1/406-P5-after-census.txt</files>
  <action>
    Step 1. Start only after the owner approval of Task 1 Step 4. Score held-out.json once with the frozen floor and the switch on in the test process only. Report: top-3 job accuracy (an abstain on a match row is a miss) and its Clopper-Pearson lower bound on all match rows; the same on the `real` plus `blind` subset; the false-offer rate; per-method top-3; the confusion list; the `matched_no_runnable` rate.
    Step 2. Pass = both bounds at least 0.80 and false offers at most 10 percent. Record PASS or FAIL in the SUMMARY. Do not change the switch default in P5 in either case. On PASS, the SUMMARY names the later switch-on commit as the next owner item: it changes the default to on and updates the moved pin results in the same commit, each named in the message, after the owner has read the fixture and the result.
    Step 3. FAIL: record STATUS PARTIAL with the numbers, and return a revised design for a fresh Goldfish review. Do not retune on the held-out set.
    Step 4. Add `run "406 intent match" node tests/test-larry-intent-match.cjs` to tests/run-all-400.5.sh. Run G-4005: `bash tests/run-all-400.5.sh`; `bash tests/census-400-5.sh --out .planning/phases/406-larry-skeleton-cut-1/406-P5-after-census.txt`; `bash tests/census-400-5.sh --compare <400.5 phase dir>/400.5-04-after-census.txt .planning/phases/406-larry-skeleton-cut-1/406-P5-after-census.txt` prints CENSUS_COMPARE OK.
  </action>
  <acceptance_criteria>The numbers are in the SUMMARY. The switch default is off on the P5 tip. G-4005 green and CENSUS_COMPARE OK. Then plan 05 runs on this tip with its 2 arms plus the switch-on contention arm.</acceptance_criteria>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|---|---|
| the person's words -> Theo | Canon Part 8: words never cross; the job id is checked locally and does not cross |
| the matcher -> the selector | Canon Part 11: one selection path |
| the hook -> its time cap | the prompt path has a 1,200 ms engine limit; the hook makes no Theo call |
| suggest_next -> Theo | 1 total deadline of 2,000 ms; the local pick is computed first |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-406-P5-01 | Information Disclosure | words or the reason line in a Theo payload | mitigate | only problem_type and canonical framework names on the wire; the job id checked locally; the egress test; no remote call in the hook |
| T-406-P5-02 | Information Disclosure | the reason line persisted | mitigate | not in traces, logs, the cue or the decision record; the egress test searches them |
| T-406-P5-03 | Elevation of Privilege | a second selection path | mitigate | the matcher returns ids only; Theo marks agreement only; tests/test-399-one-selector-fence.cjs runs |
| T-406-P5-04 | Denial of Service | the hook over its time | mitigate | match and pool timed apart, 100 ms cap; no Theo call in the hook; plan 05 load arms with the switch off and on |
| T-406-P5-05 | Denial of Service | suggest_next waits on Theo | mitigate | 1 total deadline of 2,000 ms; a stub that never answers in the tests |
| T-406-P5-06 | Tampering | a gate tuned on the held-out set | mitigate | the floor uses dev.json only; Tasks 2 to 4 do not read held-out.json; the held-out set is scored once |
| T-406-P5-07 | Tampering | vocabulary leak into the held-out set | mitigate | at least 50 percent real or blind rows; the token-overlap audit; the bound gated on the real plus blind subset |
| T-406-P5-08 | Spoofing | another room shown as the person's room | mitigate | with no chokepoint room source only R4 runs and reads no room |
| T-406-P5-09 | Information Disclosure | personal text in a committed fixture | mitigate | rewritten rows only; the owner reads held-out.json |
| T-406-SC | Tampering | npm installs | mitigate | no package change |
</threat_model>

<verification>
Round 3 resolved; dev.json before Tasks 2 to 4; owner-read held-out.json before Task 5; red then green for each task; the 23 pin tests, the block line, the cue and the brief unchanged with the switch off; time cap met with match and pool apart; Theo deadline held; held-out result recorded; the switch default off on the P5 tip; G-4005 and CENSUS_COMPARE OK against 400.5-04-after-census.txt; plan 05 runs next on the same tip with the extra switch-on arm.
</verification>

<success_criteria>
P5 merges with the switch off and changes nothing by default. With the switch on, the next move follows the person's current words when they clearly name a job, and the existing selector stands when they do not. A held-out measurement, read by the owner, decides whether a later commit turns the switch on.
</success_criteria>

<output>
.planning/phases/406-larry-skeleton-cut-1/406-P5-SUMMARY.md with the OR-47 points, the fixture counts, the audit table and the approval date, the match and pool p95 values, the common-word false-offer count, the matched_no_runnable rates, the Theo row id field, the gate numbers (all rows and the real plus blind subset), the moved tests and the commit ids.
</output>
