---
kind: Elephant map (EGM research step; read only; no code change; no git write command). The skeleton document of the program (OR-64)
state: r3.2 (section 8.1, 8.3 items 6, 7, 8 and 12, 8.4 and summary line 8 revised after Goldfish round 4, findings N1 to N5; r3.1 kept as LARRY-EXTENDED-PHASE-MAP-r3.1.md); r3.1 (section 8 and row P5 of section 10 revised after Goldfish round 3, findings B1 to m2); r3 resolved after Goldfish round 2 (findings D-B1 to D-N and 2 addendum facts); owner inputs through OR-67; r1, r2 and r3 kept as copies
date: 2026-11-28
rulings: "OR-30, OR-37, OR-38, OR-39, OR-41 to OR-44, OR-47, OR-53, OR-56, OR-57, OR-61 to OR-67 (405-CONTEXT.md lines 98 to 143)"
snapshot: "stage/400.5-405 09beedc24 (402-07 merged; F1 NOT merged). work/401-f1 b06180ac2. work/400.5-icm-routed-hooks 501a6bef4 (plan 04 in progress; holds db8610775 through merge ff96fdd52, not 09beedc24, not F1). work/405-desktop (planning; it moves). r2 line numbers that this step did not re-read keep their r2 snapshot (stage db8610775)."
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

## Resolution table for Goldfish round 2 (r3)

Each finding was re-checked in this step with a file and line before the fix. "DECIDED" = taken by the orchestrator under OR-65. No file fact contradicted a DECIDED item; two file facts add to them (rows A-1 and A-2).

| Finding | Outcome | Resolution and evidence (stage tree unless another tree is named) |
|---|---|---|
| D-B1 P5 base | FIXED | Section 10: P5 is built on a new branch cut from the tip of work/400.5-icm-routed-hooks after plan 04 and its census. Plan 05 runs once, after P5, on that tip. The 400.5 lane and P5 merge to the staging branch together after plan 05 passes. PROVEN: CUT-1-SCOPE.md section 2, stage 5 (a): "the 400.5 lane merges only after PASS". |
| D-B2 no match | FIXED | Section 8.3 items 8 and 9: below the floor the existing selector keeps ranking from the room or goal job (output-styles/destijl.md:23, "A goal job that is set ranks the next move", PROVEN). The next-move line is left out only when that selector also names no command. PROVEN: today that case prints `next_move: none for goal job <id>` (4005 tree scripts/intent-classifier.cjs:1365-1366); no test pins that string (grep of tests, PROVEN). |
| D-M1 paths | FIXED | Section 8.1 names 5 readers and the pin tests; section 8.3 item 3 defines how up to 3 ids become 1 pool and which sources survive a match. PROVEN: composeNextMove pools theo, ledger, contract and navigator_table (lib/core/feyminto/next-move.cjs:241-265); nextMoveForSection takes 1 jobId (:863-866); engine goal-job path (lib/core/navigation-engine.cjs:1204-1229); section selector (:1231-1272); ledger fallback (:1273-1304, ledger only); suggest_next (lib/mcp/tools/sensors.cjs:471-515, :351-432). |
| D-M2 P4 join | FIXED | Section 7.3 and 406-P4-PLAN.md: lib/hmi/turn-text.cjs and lib/hmi/voice-style-log.cjs (real paths, PROVEN) are in P4 files_modified. The scan goes back to the last typed user record; gate_render joins AskUserQuestion; a turn id is added; the log holds counts and flags only. PROVEN: the window reset on every role:user record (lib/hmi/turn-text.cjs:376-403); the scan names AskUserQuestion only (:297-306); appendVoiceStyleRow has no turn id (lib/hmi/voice-style-log.cjs:240-249). |
| D-M3 P4 rule | FIXED | Section 7.3: black on the card turn and on the reply that carries the decision only; after the answer the glyph of the move. The 20 live gate turns come from interactive terminal sessions on this machine (Claude Code CLI 2.1.332, `--plugin-dir` at the P4 tree). The fixtures test the detector only. UNVERIFIED: that a non-interactive session can answer a card; so the owner drives the live turns (owner item in 406-PLAN-INDEX.md). |
| D-M4 placement and cap | FIXED | Sections 7.3, 7.4, 5.1: the identity, black rule and voice core go into the carve-out section (output-styles/destijl.md:12-14), not into "Runtime core" (scoped at :18 to sessions where the agent did not load, PROVEN). P3 and P4 share 1 cap: Buffer.byteLength(after) minus 8,119 at most 600 (8,119 re-measured on the stage tree and the F1 tree, PROVEN). Probes use an isolated config directory. The marketplace run is not used; the old line of section 5.1 is fixed. |
| D-M5 thresholds | FIXED | Section 8.4: at least 50 match and 20 no-match held-out sentences, part from real session phrasing (OR-47); one-sided 95 percent Clopper-Pearson lower bound on top-3 accuracy at least 0.80 (45 of 50 gives 0.801; 44 of 50 gives 0.777; 8 of 10 gives 0.493; PROVEN by computation in this step); false offers at most 10 percent of no-match (2 of 20); an abstain on a match sentence is a miss; per-method top-3 reported (OR-63). |
| D-M6 type lookup | FIXED | Section 8.3 item 4: the type lookup sits behind the same gate as the matcher (default off). Section 8.4 lists the pin tests that read a problem type on a selector path. PROVEN by reading: tests/test-353-reach-hitrate.cjs:95 (real ledger, `problemType: turn.problem_type`), tests/test-36925-next-move.cjs:162 (`problem_type: 'IDP'`). 13 more candidates by grep. Which move: UNVERIFIED until a run with the gate on. |
| D-P1a V7 and B5 | FIXED | 406-P1-PLAN.md. V7: remove the 5 exact lines from the live side (agent lines 12 and 36 to 39 on the F1 tree), keep line positions of the rest, compare with rewriteText(base). PROVEN on the F1 tree at b06180ac2: equal. B5: accepted commits 09139519d, 426f473f1, 4b1b9bab1, 0ed2f6d41 and F1 2a772e4db, each read with `git show`; re-pin only when `git diff 7eebf9979 <tip>` (agent) and `git diff a695511d5 <tip>` (skill) hold exactly those lines. |
| D-P1b gate | FIXED | G-402: tests/run-all-402.sh:99 changes from `report_only` to `run`; add a voice-first `run` line; update the comment at tests/run-all-261127-bnd.sh:20-22. PROVEN: no release script calls run-all-3696, run-all-359 or run-all-402 (grep gives 0 lines); the release suites are tests/run-all-366.sh and tests/run-all-395.sh (scripts/release-lib/suite-gate.sh:35). That is why the earlier edits passed. |
| D-P1c RT1 | FIXED | 406-P1-PLAN.md: RT1 of tests/test-3696-operation-doctrine.cjs stays with 400.5 plan 04 (J7). PROVEN: 400.5-04-PLAN.md:16 lists the file and :89 names leg RT1 (4005 tree). Two plans on one file in parallel lanes give a merge conflict. |
| D-P2 404-04 exception | FIXED | 406-P2-PLAN.md holds the exact patch list: the truth line :31, rule RL1 :151, Step 6 :246 and verify :250 of 404-04-PLAN.md get 1 named exception: a re-pin of `SKILL_OUTSIDE_ITEM5` (tests/test-359-prose-budget.cjs:77), with its leg, commit and comment text. |
| D-P3a marker | FIXED | 406-P3-PLAN.md: probe prompt "the MindrianOS runtime marker" (output-styles/destijl.md:30), scratch working directory, `--tools ""`, `--strict-mcp-config`; expect both tokens. Reuse tests/test-261125-runtime-core-forced-style.cjs. No MOS- marker in the skill. The skill probe uses the existing line "Sprouts, not bodies: references/brain/sprout-split-route.md" (SKILL.md:242, the only file that holds it, PROVEN by grep). |
| D-P3b true cell | FIXED | 406-P3-PLAN.md: a new cell `2t` (cell 2s with no skills) in scripts/eval-larry-voice.cjs, because the script accepts only 1, 2, 3, 2s, 3s (:1339, PROVEN) and 2s adds the frontmatter skills (:1350, :1438). Metric: a probe passes at a total of at least 22 of 30 (the README pass mark, reused as data); the cell passes at 8 of 9 probes. Judge: `--judge claude`. Credential: CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY by variable name (README:54); both are unset in this session (PROVEN); the host login does not reach the isolated child. UNVERIFIED. NEEDS_HUMAN. |
| D-P5 inputs | FIXED | Section 8.3: floor rule from the development set only; stop words = `STOP_WORDS` of scripts/intent-classifier.cjs:102 (17 words, not exported; P5 moves it to one shared module); type field `problem_types` in the new file data/method-problem-types.json; Theo call site lib/core/feyminto/theo-ask.cjs (`nestHandles` :113, `askTheoForNest` :259) on the suggest_next path only; no remote call in the hook. The 100 ms cap is measured with process.hrtime.bigint, p95, cold start excluded and then included. |
| D-N citations | FIXED | Sections 8.5 and 8.6 are written. The stop-word list is named (above). tests/test-400.4-dispatch-parity.cjs and tests/run-all-400.5.sh exist on the 4005 tree only (PROVEN by `ls` on 3 trees). tests/test-larry-intent-match.cjs exists on no tree: it is a new file of P5. |
| A-1 (addendum) | FIXED | A fourth Larry edit: merge 426f473f1 changed SEED-145 to SEED-147 in the quick 261108-es3 line of the agent (PROVEN: `git show 426f473f1`). P1 lists it. |
| A-2 (file fact) | NOTED | The 400.5 lane tip 501a6bef4 holds db8610775 (merge ff96fdd52) but not the stage tip 09beedc24 and not F1 (PROVEN: `git merge-base --is-ancestor`). CUT-1-SCOPE.md row 9 asks plan 02 for a base with F1; that merge has not happened. P5 inherits whatever the lane holds. P5 touches no file of F1 (406-P5-PLAN.md files_modified), so D-B1 stands. |

Blockers and majors of round 2: FIXED 16, NOTED 1, CONTESTED 0, OWNER 1 (the credential of P3 and P4, a resource and not a ruling).

## Goldfish round 3 (r3.1, P5 recheck)

Each finding was re-checked in this step with a file and line of the 4005 tree at 501a6bef4 before the fix (PROVEN). "DECIDED" = taken by the orchestrator under OR-65. The full table with the changed lines is .planning/phases/406-larry-skeleton-cut-1/406-P5-GOLDFISH-R3-RESOLUTION.md.

| Finding | Outcome | Resolution and evidence (4005 tree) |
|---|---|---|
| B1 Theo cannot validate the job | FIXED | Section 8.3 item 6. PROVEN: `nestHandles` needs `identity.ok` (lib/core/feyminto/theo-ask.cjs:116) and takes `job_id` from the section only (:137-138); `askTheoForNest` puts only `problem_type` and `frameworks` on the wire (:265-285, :331-333). Fix: theo-ask.cjs joins files_modified; `nestHandles` gets a `jobId` input that must be an id of data/job-vocabulary.json; the job id is checked locally and never goes on the wire; "agreement" is defined against the rows of `commands_for_problem_type`. |
| M1 no wait | FIXED (DECIDED) | Section 8.3 item 6. PROVEN: 20,000 ms per request (lib/core/brain-client.cjs:48); up to 3 problem-type reads plus up to 3 framework reads, one after the other (theo-ask.cjs:280-297; `MAX_FRAMEWORK_HANDLES = 3`, :70); no timer in theo-ask.cjs (grep for setTimeout and Promise.race: 0 lines). Fix: the hook path makes no Theo call; suggest_next returns the local pick first in the same shape, and validation has 1 total deadline of 2,000 ms; a test with a stub that never answers. |
| M2 reader list | FIXED | Section 8.1 adds readers R6 and R7. PROVEN: lib/core/feyminto/brief.cjs:552-558 calls composeNextMove and nextMoveForSection; the statusline cue is written by `persistFromDecision(decision, ...)` (scripts/intent-classifier.cjs:2680). Fix: the brief gets no matched ids; the cue follows the matched decision; a test for each. |
| M3 line rule | FIXED | Section 8.3 item 8. PROVEN: `trace.selector_next_move` names a command only when `ctx.tierCandidatesSource === 'feyminto_face'` (lib/core/navigation-engine.cjs:1312); the ledger leg (:1273-1308) sets no source; with a goal job and no face it writes `command: null` (:1323-1330). Fix: "names no command" = `selector_next_move` is null or `selector_next_move.command === null`; the ledger leg R4 is named; the rule runs only with the switch on. |
| M4 no goal and unbound | FIXED | Section 8.3 items 3 and 9. PROVEN: `nextMoveForGoalJob` returns null with no stored goal job (lib/core/feyminto/next-move.cjs:544); `resolveSessionRoomDir` returns the machine-wide value (scripts/intent-classifier.cjs:1237) and sets `TURN_ROOM_SOURCE` only on a chokepoint result (:1231); 10 of 20 job ids have a ledger row (data/section-command-ledger.json, PROVEN by node). Fix: R2 takes a matched job id when no goal job is stored; with no chokepoint room source only R4 runs; the `matched_no_runnable` rate is reported on the development set and on the held-out set. |
| M5 fixture leak | FIXED | Section 8.4. Fix: at least 50 percent of the held-out match rows come from real phrasing or are written blind to the card text; a token-overlap audit per row; the bound is reported for the real subset and gated too. |
| M6 switch off | FIXED (DECIDED) | Section 8.3 item 12 and 406-P5-PLAN.md r2. P5 ships with `MINDRIAN_INTENT_MATCH` unset = off. Tasks 2 to 4 use the development set file only. The switch turns on only in a later commit after the owner has read the fixture and the held-out gate passed. 400.5 plan 05 gets an extra arm with `MINDRIAN_INTENT_MATCH=on`. depends_on names Task 1 for the fixture. |
| M7 drop and census | FIXED | Section 10 row P5 and CUT-1-SCOPE.md row 30 and D-B1: if plan 05 fails, cut 1 ships without 400.5 and without P5. The census compare names `400.5-04-after-census.txt` and a new `406-P5-after-census.txt` (tests/census-400-5.sh `--out FILE` and `--compare BASE AFTER`, :3-4, PROVEN). |
| m1 pool time | FIXED | Section 8.3 item 11: the matcher deadline stops the match only; the pool runs inside decide() and is timed on its own. |
| m2 tokenizer | FIXED | Section 8.3 item 2: copy `tokenize` exactly (scripts/intent-classifier.cjs:285-297: split on `[^a-z0-9]+`, drop tokens shorter than 2 characters, drop `STOP_WORDS` :102-105). The 17 stop words do not hold "want", "help" or "how" (PROVEN); false offers from them are measured on the development set. |

Blockers and majors of round 3: FIXED 8 (2 of them DECIDED), CONTESTED 0, OWNER 0. Minor: FIXED 2.

## Goldfish round 4 (r3.2, P5 recheck)

Each finding was re-checked in this step on the 4005 tree at 997c80996 (branch work/400.5-icm-routed-hooks). The cited files are equal to 501a6bef4 (`git diff --stat`, 0 lines, PROVEN). The full table is in 406-P5-GOLDFISH-R3-RESOLUTION.md, section "Round 4".

| Finding | Outcome | Resolution and evidence (4005 tree) |
|---|---|---|
| N1 Theo validation cannot work on the tool path | FIXED (DECIDED, a deviation from OR-67 O-C) | Section 8.3 item 6. PROVEN: `identity.ok` required (lib/core/feyminto/theo-ask.cjs:116); problem type from `triple` and `roomRung` (:123-132); suggest_next takes only `user_text` and `section` (lib/mcp/tools/sensors.cjs:473-477); wire keys `problem_type` and `frameworks` only (:331-333); the Brain census enumeration (lib/mcp/brain-composition-census.cjs:6-18). Note: suggest_next does have a `section` argument; the finding holds for identity, triple and roomRung. Fix: cut 1 ships the local pick only; theo-ask.cjs leaves files_modified; the deferred design (identity inputs, census row, total deadline, wire set) is in item 6. |
| N2 existing wait | FIXED | Section 8.3 item 6. PROVEN: `await chainRecommender.chainOfferForReach(top, {})` (sensors.cjs:508); 20,000 ms per request (lib/core/brain-client.cjs:48; census note sensors.cjs:497-500). Fix: the 2,000 ms claim and its test are deleted; P5 adds no wait; the existing wait is a known item for the 402 runtime lens. |
| N3 above-floor line on R4 | FIXED | Section 8.3 item 8. PROVEN: `command: null` with the stored goal job when the source is not `'feyminto_face'` (navigation-engine.cjs:1312, :1323-1331); `none for goal job` (scripts/intent-classifier.cjs:1366). New fact: `selectorIds` pins the offer only for `'feyminto_face'` (lib/core/navigation-engine-offer.cjs:278-280). Fix: the source `'intent_match'` is accepted by both readers with the switch on; the block, offer and trace name the top matched method; navigation-engine-offer.cjs joins files_modified; a test. |
| N4 cue rule with a null move | FIXED | Section 8.1, R7 paragraph. PROVEN: the session cue uses the selector command first, else the offer command (lib/statusline/next-move-cache.cjs:329-341). Fix: the equality holds only for a non-empty command; else the cue falls back to the offer; a test. |
| N5 audit threshold and blind writer | FIXED | Section 8.4. Fix: the blind writer is a fresh subagent session that gets only a topic with 0 shared tokens with the card; no job id and no job name; threshold: overlap above 0.5 is rewritten or relabeled (a stated design choice, frozen before any score). |

Majors of round 4: FIXED 3 (1 DECIDED). Minor: FIXED 2. CONTESTED 0. OWNER 0 (the owner can overrule the N1 deviation).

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
6. The classifier uses only the current message. The matcher returns up to 3 closed-list job ids in rank order. One pool rule serves the 5 readers of the next move (section 8.1).
7. Below the score floor the existing selector keeps ranking from the room or goal job. The next-move line is left out only when that selector also names no command. The match never reads a machine-wide room.
8. In cut 1 the matcher ships the local pick only. The Theo validation of the matched job id is designed but moves to cut 2 (a deviation from OR-67 O-C, section 8.3 item 6). P5 adds no Brain call and no wait. The reason line stays in memory for the reply and is excluded from persisted traces.
9. The problem type per method is provisional data in cut 1 under OR-67. The type lookup is new code.
10. OR-62's black square rule goes into the loaded output style in cut 1. A Stop log checks actual gate turns.
11. The voice gets a bounded improvement only if its loaded-cell score misses the threshold. The style edit has a 600-byte maximum addition.
12. P5 is built on a branch cut from the 400.5 lane tip after plan 04 and its census. Plan 05 runs once, after P5. The 400.5 lane and P5 merge to the staging branch together after plan 05 passes (section 10).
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
- The cause is a process gap, not a text fault: a plan that edits a Larry file is not forced to run these 2 tests. No release script calls run-all-3696, run-all-359 or run-all-402 (PROVEN: grep of scripts/release.sh, scripts/release-lib and scripts/verify-release gives 0 lines). The release suites are only tests/run-all-366.sh and tests/run-all-395.sh (scripts/release-lib/suite-gate.sh:35, PROVEN). tests/run-all-402.sh:99 runs test-359 as `report_only`; tests/run-all-359.sh:66 uses `run_if`; tests/run-all-3696.sh:147 and :242 use `run` (PROVEN). No commit gate calls the last 2 runners. That is why the earlier edits passed.
- F1 and 404-04 will each move the pins again.

### 5.1 Candidate fixes from outside sources, against the plugin's own facts

Source: $HOME/dev/MindrianOS-Plugin-405/.planning/LARRY-SOLUTIONS-RESEARCH.md (developer and primary sources; one pick per problem). Mark "CITED (solutions)": the Elephant read that file, not its sources. The picks are candidates. The plugin's own code facts in the third column decide.

| Pick (CITED (solutions)) | Defects it answers | The plugin's own facts (PROVEN unless marked) | Verdict of this map |
|---|---|---|---|
| S-1. One generated core block (150 to 300 tokens), delivered by a SessionStart hook with the matcher `startup\|resume\|clear\|compact` and as MCP instructions; a marker line probed on each host | N1, L2, L6, the carrier half of L3 | The session-start hook already carries Larry's identity text (scripts/session-start:370-376). Every SessionStart entry has the matcher `startup\|clear\|compact`: `resume` is missing (hooks/hooks.json, 9 entries). A marker line exists for the style only: `MOS-STYLE-CORE-1` (output-styles/destijl.md:30). The session-start text is hand-written on purpose, so that the hook starts no node process and the cache prefix stays byte-stable (lib/hmi/larry-identity.cjs:73) | Fits the skeleton: the hook and the forced style (row D1) are the 2 carriers that the harness delivers. "Generated" must mean generated at build time into the hand-read script, not at run time. The missing `resume` is a new open point: its effect is UNKNOWN (a resumed transcript can still hold the first text). Cut 1 for the measurement (plan P3 adds the marker probe); the block itself is PS-2 and PS-6 |
| S-2. One source module, a generator with a check mode in the tests and in pre-commit | The 14 conflicts, L5, L16, L18, G-M5, G-M6, G-B2, and the process gap behind L15 | The precedent exists: scripts/build-skill-mirrors.cjs with `--check`; the design exists: scripts/build-persona-carriers.cjs (405-PERSONA-DESIGN.md:127, designed only). Only 1 sentence has one source today | Same as persona slices PS-2 and PS-6. Cut 2 for the generator. The cut 1 part is plan P1: the 2 pin tests become must-pass legs |
| S-3. A local lexical ranker first (BM25); local embeddings and rank fusion only when the fixture set shows paraphrase misses; the host model picks 3 from a closed list; a held-out fixture set with top-3 accuracy as the gate | N5, section 8 | No matcher exists. BM25 needs no dependency. The root package takes no build or model package (CLAUDE.md, Conventions). The hook has a 1,200 ms engine limit (scripts/intent-classifier.cjs `NAV_HARD_TIMEOUT_MS`, 4005 tree :1075) and a 5 second cap. The selector already returns a closed list of 3 (`MAX_TIER_ITEMS`, lib/core/feyminto/next-move.cjs:52) | Adopted for section 8.3: BM25 over 1 card per job. The fixture is a development set plus at least 70 held-out sentences (50 match, 20 no-match) with a binomial lower bound as the gate (section 8.4). The three-part key (job x problem type x complexity domain) has NO outside source: it is the plugin's own design (section 8.6) |
| S-4. Choose the move first, then write the reply; a Stop hook checks the form with 1 retry; an offline binary judge checks the fit | N6, section 7 | The Stop hook of the voice never blocks, by a stated rule: "that defect class has shipped four times" (scripts/check-voice-style.cjs:15-16, :61-66). The card-fire Stop hook does block and had false blocks (the card-fire fix of Phase 402). The engine gives no move for the glyph (section 7.1) | The offline judge is check V-c (cut 1). "Choose the move first" needs a move line in the block: after the measurement. The retry contradicts the present never-block rule of that hook: NOT in cut 1; a design decision with the false-block history as evidence |
| S-5. A closed execution state in structured tool output; the step log accepts only executor receipts | L1; and the finding that the chat route records a step that did not run (lib/mcp/tool-router.cjs:1592-1595, CITED: Goldfish codebase report, section A) | `CAPABILITY` has 3 frozen values (lib/core/feyminto/capability.cjs:29, CITED). Receipts are 405 slice 3 | Cut 2 (PS-4, 405 slices 3 and 13) |
| S-6. A small turn-command set, computed from the person's words on each turn, overrides the stored move | N5; it also gives the move for the glyph (S-4) | The offer already has an operator state with 5 values (JUST_TALK, DECISION_GATE, METHODOLOGY, EXPLORE_CAPTURE, BUILD_ROOM; lib/core/navigation-engine-offer.cjs:26-29). UNKNOWN: how that state is computed (not read in this step) | Reuse before build (Canon Part 7): the design of plan P5 must first read the operator state and decide if it is the turn-command set. Cut 1 only inside P5 |

Two host bugs that the solutions research names. The installed host is Claude Code 2.1.332 (PROVEN: `claude --version` in this step).

| Bug | What it says | Does the plugin's own evidence confirm it | Re-tested on 2.1.332 |
|---|---|---|---|
| Issue 108130 | The `skills:` of an agent are not preloaded when the agent runs as the main session (reported on 2.1.319) | YES. Host transcripts of 3 sessions on 2.1.325 and 2.1.326: 0 of 40 marker lines of the 4 skills in the request (CITED: 400.1-RESEARCH.md:86-87) | NO. This step made no host run |
| Issue 89774 | A plugin-shipped output style with `force-for-plugin: true` did not register (reported on 2.1.246) | NO for a later version. Quick 261125-rtc measured on 2.1.329 with `--plugin-dir`: the marker reply `MOS-STYLE-CORE-1` came back, so the plugin's forced style reached the model (CITED: 261125-rtc-SUMMARY.md, "Measured"). UNKNOWN for an install from the marketplace, where the path differs | NO |

Both must be run again on 2.1.332 with `--plugin-dir` at the build tree and an isolated config directory before a design depends on them. Plan P3 holds that run for the style marker and for 1 existing skill line (406-P3-PLAN.md). A marketplace install is not used in cut 1 (P3 forbids it), so the marketplace case stays UNVERIFIED. No marker line is added to the skill: it would move the B5 pin.

## 6. Cut 1 and cut 2 for the Larry items

Test for IN: (a) a cut 1 plan needs it; or (b) cut 1 makes a known defect worse without it; or (c) the owner named it.

### 6.1 IN cut 1

The plan files are in .planning/phases/406-larry-skeleton-cut-1/ (406-PLAN-INDEX.md gives order, base, gate and files).

| # | Item | Why | Order and acceptance |
|---|---|---|---|
| C1-1 | F1 on the agent and personality skill surfaces | OR-56; foundational carrier work | Stage 3. Acceptance: G-401 and body-byte proof. |
| C1-2 | Shell line fix L4 | OR-33; protects the person's words | Already on stage at 08493ce74. |
| C1-3 | P1 pin repair. Re-pin B5 and V7 to the accepted post-F1 text. Make both tests required legs of G-402. | OR-67 O-A | After F1 merges, before 404-04 Task 0. Acceptance: both tests exit 0 on the stage tip with F1; the diff against the old pin bases holds only the named accepted lines (406-P1-PLAN.md). |
| C1-4 | P2 patch list for 404-04 | Task 2 adds a sentence outside item 5 and the plan forbids a test edit | 406-P2-PLAN.md gives the exact text changes; the 404 plan owner applies them; the plan check runs again. |
| C1-5 | P3 loaded voice probe and bounded voice correction | OR-39; the person must hear the voice from a loaded carrier | Marker probe with `--plugin-dir` and an isolated config directory. Identity rule into the carve-out section. Cell `2t` scored; if fewer than 8 of 9 probes reach 22 of 30, add the voice core to the carve-out section. Shared cap with P4: at most 600 added UTF-8 bytes over 8,119. |
| C1-6 | P4 voice mark rule and log | OR-62 | Black on the card turn and on the reply that carries the decision; after the answer the glyph of the move. Stop log rows with a turn id, counts and flags only. Acceptance: 20 live gate turns all black, 20 live non-gate turns with 0 false black. |
| C1-7 | P5 local intent classifier and method type lookup | OR-63, OR-67 O-C and O-E | On a branch from the 400.5 lane tip after plan 04 and its census. Up to 3 job ids; 1 pool rule for 5 readers; type lookup behind the same gate. Gate: lower bound of top-3 accuracy at least 0.80 on at least 50 match sentences, at most 10 percent false offers on at least 20 no-match sentences. Design needs a fresh Goldfish recheck before any code. |
| C1-8 | Below-floor and unbound behavior | D-B2 | Below the floor the existing selector keeps ranking. No next-move line only when that selector also names no command. The match never reads the machine-wide room. |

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

### 7.3 Cut 1 rule and measurement (r3)

Placement (D-M4). The rule goes into the carve-out section "Larry's conversational turns" (output-styles/destijl.md:12-14). It does not go into "Runtime core": that section applies only when the Larry agent did not load (output-styles/destijl.md:18, PROVEN).

The rule (D-M3). Open with the black square on 2 replies only: the reply of the turn in which a gate card fired (AskUserQuestion or gate_render), and the reply that asks the person to decide in prose ("Your call:"). After the person answers, the next reply uses the glyph of the move it makes. A building reply after an answer is blue, not black.

The log (D-M2). The Stop check writes 1 row per turn: `turn_id`, `glyph_color` (one of the 5 colors, or `none`, or `invalid`), `gate_turn` (true or false), `gate_source` (`ask_user_question`, `gate_render`, `your_call`, or `none`), `glyph_correct` (true, false, or null when no rule applies). It logs no reply text and no user text. Three code facts force code changes (PROVEN, stage tree):
- lib/hmi/turn-text.cjs:376-403 resets the current-turn window on every role:user record, also on a tool_result record. After an AskUserQuestion answer the card tool_use is lost. P4 scans back to the last typed user record (not a tool_result, not meta).
- lib/hmi/turn-text.cjs:297-306 names AskUserQuestion only. P4 adds the gate_render tool name of the MindrianOS server.
- lib/hmi/voice-style-log.cjs:240-249 builds a row with no turn id. P4 adds `turn_id`: the uuid of the last typed user record of the transcript, or a sha256 of session id and that record's offset when no uuid exists. GUESS: the transcript record holds a `uuid`; P4 Task 1 reads a real transcript to confirm.

Live source and limits (D-M3). The fixtures prove the detector, not the model. The 20 live gate turns and 20 live non-gate turns come from interactive Claude Code CLI 2.1.332 sessions on this machine with `--plugin-dir` at the P4 tree, a scratch room and an isolated config directory. The owner drives them: a card needs an interactive answer, and it is UNVERIFIED that a `--print` session can answer one. The live result decides the rule. A failed live result leaves the rule as a failed gate; a code-side glyph selector is then cut 2 design work.

### 7.4 Bounded voice change (r3)

P3 scores a new cell `2t`: the agent body after F1, the SessionStart capture, the forced output style and the per-turn capture, with no skill (the shipped cell 2s adds the frontmatter skills, scripts/eval-larry-voice.cjs:1350 and :1438, and N1 says they do not load). The judge is the claude judge (`--judge claude`). A probe passes at a total of at least 22 of 30 (the pass mark of evals/larry-voice/README.md:58, reused as data; the README rule "never a gate" stays for the suite; P3 uses the number only as its own plan criterion). The cell passes at 8 of 9 probes. At 8 or more: no voice-core edit. Below 8: add the compact voice core to the carve-out section, then score again. Below 8 after the edit: the gate fails and the voice moves to owner review.

One cap for P3 and P4 (D-M4): Buffer.byteLength(output-styles/destijl.md after P4) minus 8,119 is at most 600. 8,119 is the byte count on the stage tree at 09beedc24 and on the F1 tree at b06180ac2 (PROVEN in this step). P3 records its own bytes; P4 gets the rest.

P3 and P4 run after F1 and P1. P1 does not touch data/harness-manifest.json; 403-02 owns that file. P4 runs before any Group C merge that shares the Stop hook (402-09). The identity says MindrianOS first, its method and memory, and names Claude as the model (OR-67 O-B).
## 8. The intent classifier (OR-63) (r3.2)

Line numbers are of the stage tree at 09beedc24 unless the 4005 tree is named. P5 is built on the 4005 tree; its builder re-reads every line there first. r3.1 changes items 2, 3, 6, 8, 9, 11 and 12 of 8.3, adds readers R6 and R7 to 8.1, and adds the fixture rules of 8.4 (Goldfish round 3, findings B1 to m2). The r3 text is in LARRY-EXTENDED-PHASE-MAP-r3.md. r3.2 changes items 6, 7, 8 and 12 of 8.3, the R7 paragraph of 8.1 and the test and fixture rules of 8.4 (Goldfish round 4, findings N1 to N5); the r3.1 text is in LARRY-EXTENDED-PHASE-MAP-r3.1.md.

### 8.1 The readers of the next move (D-M1, round 3 M2)

The hook derives `turn.userText` from stored turns plus the current message (4005 tree scripts/intent-classifier.cjs:2221-2226, :2579). No reader of the next move reads that text. Five readers build a next move, and two more readers consume one:

| # | Reader | Where | Sources it pools | Job input |
|---|---|---|---|---|
| R1 | composeNextMove, called by nextMoveForSection | lib/core/feyminto/next-move.cjs:229-455, :854-902 | Theo face, ledger, section contract, navigator table (:241-265) | 1 jobId: `resolveSelectionJob` (:863), ledger by jobId only (:866) |
| R2 | decide(), goal-job path | lib/core/navigation-engine.cjs:1204-1229, calling nextMoveForGoalJob (next-move.cjs:537-585) | R1 for a mapped section, else roomLevelMoveForJob (next-move.cjs:456) | the stored goal job; with no stored goal job it returns null (4005 tree next-move.cjs:544) |
| R3 | decide(), section selector | navigation-engine.cjs:1231-1272 (`runSectionSelector`) | R1 | the section or goal job through R1 |
| R4 | decide(), ledger fallback ("the ledger leg") | 4005 tree navigation-engine.cjs:1273-1308 | ledger only, with `problemType: sensorTuple.problem_type` | `ctx.sectionJobId`, else goal job (reads `ctx.roomDir`, :1279-1284), else canon job of the section. It sets no `ctx.tierCandidatesSource` |
| R5 | suggest_next tool | lib/mcp/tools/sensors.cjs:471-515; `resolveNextMove` :351, :362 (goal job :409, section :432) | R2 or R1 | `user_text` goes only to `dispatchCandidateReaches` (:480), not to `resolveNextMove` (:515) |
| R6 | the nest brief | 4005 tree lib/core/feyminto/brief.cjs:552-558 | calls composeNextMove or nextMoveForSection for the CLI and MCP faces | the section job of the nest |
| R7 | the statusline cue | 4005 tree scripts/intent-classifier.cjs:2680 (`nextMoveCache.persistFromDecision(decision, ...)`) | the decision of this turn | follows the decision |

R6 and R7 (round 3 M2). The brief is a durable nest view, not a turn view. It gets no matched ids: P5 does not change brief.cjs, and a test proves that the brief output is the same with the switch on and off for the same room. The cue follows the matched decision: it is written from the same decision object, so with the switch on and a match it names the matched move. A test proves that the cue command equals `trace.selector_next_move.command` of the same turn when that object exists and its command is a non-empty string. When `trace.selector_next_move` is null or its command is null, the rule has no meaning; the cue then falls back to the offer command, as it does today (4005 tree lib/statusline/next-move-cache.cjs:329-341: selector command first, else `offer_next_step.command`; PROVEN, round 4 N4). A second test proves that fallback: with a null selector move, the cue command equals `decision.offer_next_step.command`, or the cue is the default when the offer has no command.

The tests that call these readers by name (PROVEN by grep of the stage tree; each must pass unchanged while the gate is off): tests/test-353-decide-budget.cjs, test-353-reach-hitrate.cjs, test-353-room-section-jobs.cjs, test-36925-brief.cjs, test-36925-brief-wiring.cjs, test-36925-next-move.cjs, test-36925-practical.cjs, test-3696-one-next-move.cjs, test-395-engine-carried.cjs, test-395-hook-reaches-selector.cjs, test-395-job-orders.cjs, test-395-job-real.cjs, test-395-job-shown.cjs, test-395-job-statements.cjs, test-395-offer-is-primary.cjs, test-395-truth-and-cost.cjs, test-395-truth-fixes.cjs, test-399-one-selector-fence.cjs, test-399-selector-advisor.cjs, test-399-workflow-advisor.cjs, test-400-advisor-consumers.cjs, test-400.4-advisor-alternatives.cjs, test-400.4-one-voice.cjs. tests/test-399-one-selector-fence.cjs is the fence against a second selection path: the matcher must only replace a job id input; it must not select methods.

The block line. 4005 tree scripts/intent-classifier.cjs:1355-1368 prints `next_move: <command>` whenever the selector names a command, also when the offer abstains (by design, plan 400.4-14 PD-1), and `next_move: none for goal job <id>` when the selector names no command but has a goal job. The selector names a command only when `ctx.tierCandidatesSource === 'feyminto_face'` (4005 tree navigation-engine.cjs:1312). The ledger leg R4 never names one: with a goal job it writes `command: null` (:1323-1330); with no goal job the trace key stays null. The real fault of OR-63 is that the selector job comes from the room, never from the words.

### 8.2 Method data and live type readers

The stage tree has 20 job vocabulary ids (data/job-vocabulary.json, all with a ruled sentence, PROVEN). Command and skill job sentences are provisional. No method has a problem-type field. docs/JTBD-PROBLEM-TYPE-FRAMEWORK-MAP.md section 1 holds a "Problem type (inference)" column for 13 jobs, per job and not per method (PROVEN: :15-29). Before changing type selection, P5 reads lib/brain/chain-recommender.cjs:194-215 and scripts/suggest-next-command.cjs:300-320 (they read the room type with the advisor off, CITED r2). Canon Part 7: reuse, or state the reason not to reuse. Ledger coverage: 10 of the 20 job ids have a ledger row (data/section-command-ledger.json, all keys `<job>|*|*`, PROVEN by node in round 3).

### 8.3 P5 design (r3.1, after Goldfish round 3)

1. **One input.** The current user message only. Do not join stored turns. The hook reads it from the prompt field of the hook input; suggest_next reads its `user_text` argument.
2. **Local match (m2).** BM25 over 1 card per job id (the vocabulary sentence, its 3 slots and its summary). Tokens: copy `tokenize` of scripts/intent-classifier.cjs:285-297 exactly: lowercase, split on `[^a-z0-9]+`, drop tokens shorter than 2 characters, drop the words of `STOP_WORDS` (:102-105, 17 words). Digits stay in tokens. P5 moves `STOP_WORDS` and `tokenize` to lib/core/intent/stop-words.cjs and the classifier requires them, so 1 list and 1 tokenizer exist and the classifier set is byte-equal. The 17 words do not hold "want", "help" or "how" (PROVEN). P5 does not add words to the list in cut 1. It counts on the development set the false offers whose shared tokens are only such common words, and reports the count. The matcher returns at most 3 job ids in rank order, and nothing else.
3. **One pool rule for the readers (M4).** With ids [j1, j2, j3] above the floor and the switch on:
   - R1: `sel.id` becomes j1 for this turn (next-move.cjs:863); the ledger candidates are `buildLedgerCandidates` for j1, then j2, then j3, joined in that order with duplicates removed (:866). The Theo face survives only when the nest job is j1. The section contract and the navigator table survive only when the nest section is in `sectionsForJob(j1)` (lib/core/section-registry.cjs). The rank rules of composeNextMove do not change.
   - R2: nextMoveForGoalJob takes an optional `jobId` for this turn (j1). When `jobId` is given and is an id of data/job-vocabulary.json, it is used in place of `resolveSelectionJob(...)` (4005 tree next-move.cjs:543-544), so R2 also runs for a matched job when no goal job is stored. The stored goal job does not change; it changes only through its gate card.
   - R3: runs R1 with the same ids.
   - R4: the ledger jobId is j1, then j2, then j3 (navigation-engine.cjs:1276-1293), joined as in R1. With matched ids R4 does not read `ctx.roomDir` for the goal job (:1279-1284).
   - R5: resolveNextMove gets `user_text` and passes the same ids to R2 or R1.
   - R6: no change (section 8.1). R7: follows the decision (section 8.1).
   - Room source (item 9): when the hook room comes from the machine-wide fallback, only R4 runs for the matched ids.
   - An empty pool after a match falls back to the below-floor behavior (item 8) with the reason `matched_no_runnable`. 10 of 20 jobs have ledger rows, so this reason is expected often on the R4-only path (GUESS until measured). P5 reports the rate of `matched_no_runnable` on the development set (bound and unbound arms) and on the held-out set. It is a reported number, not a gate in cut 1.
   - The result stays at most 3 runnable methods (`MAX_TIER_ITEMS`, next-move.cjs:52).
4. **Type lookup behind the same gate (D-M6).** New file data/method-problem-types.json: `{ schema, status: "provisional", source, rows: { "<command id>": { problem_types: [...] } } }`. The values use Theo's four-id enum (`isTheoProblemType`, lib/core/feyminto/theo-ask.cjs:101). A method gets the union of the types of every job row of the map (section 1) that lists it. A method in no row gets no entry and counts as a wildcard. The lookup keeps the ledger items of a job whose entry holds the room type or has no entry; when the filter empties the list, it keeps the unfiltered list. The room type is normalized from the 3 spellings of G-M5 first. GUESS for the Goldfish: a data file and not a frontmatter key like `fits_domains`, because a key on about 60 command files after F1 moves the registry and the harness manifest (owned by 403-02).
5. **Complexity bonus.** Not in cut 1. It exists only behind the advisor (next-move.cjs:868-902).
6. **Theo validation: designed, not built in cut 1 (round 4 N1 and N2, DECIDED).**
   - Decision (orchestrator under OR-65; the owner can overrule). In cut 1 the matcher ships the LOCAL pick only. P5 builds no Theo call: not in the hook path, not in suggest_next. lib/core/feyminto/theo-ask.cjs is not in files_modified.
   - Deviation from OR-67 O-C, stated openly. O-C says "Theo validates the pick when it is reachable" and "when Theo does not answer, the local pick from the words stands alone" (405-CONTEXT.md:143). In cut 1 the second case is the behavior on every turn: the local pick stands alone, with no wait and no refusal.
   - Why (round 4 N1, PROVEN on the 4005 tree at 997c80996; the cited files are equal to 501a6bef4 by `git diff --stat`). `nestHandles` returns `not_asked: room_not_ready` unless `identity.ok === true` (lib/core/feyminto/theo-ask.cjs:116), and it reads the problem type from `triple` and `roomRung` (:123-132). The suggest_next tool takes only `user_text` and `section` (lib/mcp/tools/sensors.cjs:473-477); it has no `identity`, `triple` or `roomRung` input (grep: the word "triple" occurs only in a comment at :226). So the r3.1 call would answer `room_not_ready` on every turn, `theo_agrees` would always be null, and stub tests would still pass. The r3.1 `jobId` input enters only `handles_sent` and the fingerprint (:337-339); the wire keys are `problem_type` and `frameworks` only (:331-333). A new Brain call in suggest_next also needs an entry in the single enumeration lib/mcp/brain-composition-census.cjs (:6-18), which r3.1 did not list.
   - Existing wait, outside P5 (round 4 N2, PROVEN). suggest_next already awaits `chainRecommender.chainOfferForReach(top, {})` (sensors.cjs:508), with the Brain client default of 20,000 ms per request (lib/core/brain-client.cjs:48; census `bound_ms: 20000`, sensors.cjs:497-500). P5 adds no wait and does not change this one. It is a known item for the 402 runtime lens, not fixed here. The r3.1 claim of 1 total deadline of 2,000 ms and its test are deleted.
   - Deferred design for cut 2 (what it needs before a build): (a) the room identity inputs on the tool path: `identity` from the bound-room check, `triple` and `roomRung` for the nest, so that `nestHandles` can answer `ok`; (b) a new row in lib/mcp/brain-composition-census.cjs for the validation call, with its belt and bound; (c) 1 total deadline over all reads, with each read raced against the remaining time and no read started after the deadline, plus a test with a stub that never answers; (d) a decision on the wire set: O-C lists "the matched job id from the closed list" as a handle Theo may see, but `askTheoForNest` sends no job id today (:331-333), so either the wire set grows by the job id (a Part 8 review of a closed-list id) or agreement stays defined only against `commands_for_problem_type` rows (`results.commands`, :309; `listFromCommands`, :196-201; the id field of a row is UNVERIFIED); (e) agreement marks only (`theo_agrees` true, false or null); Theo does not reorder and does not add. A fresh Goldfish reviews this design before it enters a plan.
7. **Reason line and Part 8.** The reason is "matched: <word>, <word>" from the tokens that the message and the card of j1 share. It goes only into the current block and reply. It is not stored in room state, traces, the decision record or a log. The decision object marks the field as user content for lib/core/part8-egress-guard.cjs. A negative test proves that no reason text and no message token reaches a persisted trace, a log row or the payload of the existing Brain call of suggest_next (`chainOfferForReach`, sensors.cjs:508), captured by a stub.
8. **Below the floor and the line rule (D-B2, M3).** Below the floor the existing selector runs unchanged and keeps ranking from the room or goal job. The line rule runs only with the switch on: on a below-floor turn whose selector "names no command", the `none for goal job` line (4005 tree scripts/intent-classifier.cjs:1365-1366) is not printed. "Names no command" means: `trace.selector_next_move` is null, or `trace.selector_next_move.command === null`. That is the case on the ledger leg R4 and on every turn where `ctx.tierCandidatesSource` is not `'feyminto_face'` (navigation-engine.cjs:1312). With the switch off the block line is byte-equal to today. No test pins the string (PROVEN).
   - Above the floor (round 4 N3, PROVEN). On the R4 path the pool is the ledger and `ctx.tierCandidatesSource` is not `'feyminto_face'`, so with a stored goal job the trace gets `command: null` and the stored goal job id (navigation-engine.cjs:1312, :1323-1331), and the block prints `next_move: none for goal job <stored>` (scripts/intent-classifier.cjs:1366) while the offer lists the matched methods. Rule: with the switch on and a match above the floor whose pool is not empty, the matched-pool path sets `ctx.tierCandidatesSource = 'intent_match'`, and the trace condition at :1312 also accepts that source. Then `trace.selector_next_move` names the decision's chosen candidate: `command` = the first item of the first tier (the top matched method), `job_id` = j1, `nest_source` = `'intent_match'`. The block line follows that command. With matched methods in the offer, the block never prints `none for goal job`. The stored goal job is not changed. An empty pool after a match is `matched_no_runnable` and follows the below-floor rule above.
   - Second reader of the source key (PROVEN in this step). `selectorIds` returns null for every source other than `'feyminto_face'` (lib/core/navigation-engine-offer.cjs:278-280), and it is the one place that pins the offer to the selector primary (:250-266, :268-276). If only the trace accepts `'intent_match'`, the block can name the top matched method while the offer keeps another top row. So `selectorIds` also accepts `'intent_match'` with the switch on, and lib/core/navigation-engine-offer.cjs joins files_modified. Test: on an above-floor R4 turn with a stored goal job, the block command, the offer command and `trace.selector_next_move.command` are the same id. With the switch off `'intent_match'` is never set, so both readers are byte-equal to today.
9. **Unbound session and room source (M4).** The match reads no room. The hook records the room source in `TURN_ROOM_SOURCE` only when the session chokepoint resolved the room (scripts/intent-classifier.cjs:1231); `resolveSessionRoomDir` otherwise returns the machine-wide value (:1237). With the switch on and `TURN_ROOM_SOURCE === null`, the matched ids go only to R4, and R4 reads no `ctx.roomDir`: the pool reads only the ledger and the registry (global data) and never the machine-wide room. Below the floor the existing selector keeps its present room resolution; that open defect stays in section 11.2.
10. **Floor rule.** On the development set only: the floor is the smallest BM25 score of j1 that gives at most 1 false offer per 10 no-match development sentences. Freeze it as a constant with the development counts in a comment. The held-out set never sets the floor.
11. **Time (m1).** At most 100 ms for match plus pool. Measure with `process.hrtime.bigint()` over 200 runs of the fixture on this machine: p95 with the first call excluded, then p95 with it included; record the Node version. The match and the pool are timed apart, and both numbers are recorded. The matcher is synchronous and checks its own deadline after each card; over the deadline it returns no ids (below-floor behavior). That deadline stops the match only. The pool runs inside decide(), and a timer cannot stop synchronous work there. So the pool has its own p95 measurement, and the engine limit `NAV_HARD_TIMEOUT_MS = 1200` (4005 tree :1075) stays the outer bound.
12. **The gate switch (M6, DECIDED).** `MINDRIAN_INTENT_MATCH` (precedent: `MINDRIAN_DECISION_ADVISOR === 'on'`, lib/core/decision-advisor/shortlist.cjs:59-61). Unset = off. P5 ships with the switch off. The matcher, the type lookup and the line rule run only when it is `on`. P5 has no Theo validation (item 6). Tasks 2 to 4 use the development set file only. The default turns on only in a later commit, after the owner has read the fixture and the held-out gate passed, with the moved pin results in the same commit. 400.5 plan 05 gets an extra arm with `MINDRIAN_INTENT_MATCH=on`.

### 8.4 Acceptance details

Tests: current-message-only input; the 5 readers with the same ids; R2 with a matched job and no stored goal; R4 only with a fallback room source; the brief unchanged (R6); the cue equal to the matched decision (R7); type lookup; reason egress; the below-floor line rule with the exact null definition; the above-floor line on the R4 path with a stored goal job (the line names the top matched method and never `none for goal job`, item 8); the cue fallback to the offer when the selector move or its command is null (8.1, N4); the time cap for match and pool apart; no new Brain call in suggest_next or the hook (a stub counts the calls: the same count with the switch on and off); gate off gives byte-equal decisions on the 23 pin tests of 8.1.

Fixture (D-M5, round 3 M5). Two files: a development set and a held-out set. Held out: at least 50 match sentences and at least 20 no-match sentences. Codex drafts the development set from the job vocabulary and method sentences. At least 50 percent of the held-out match rows (25 of 50 or more) come from real phrasing of session turns (OR-47, rewritten with no name, no venture and no personal fact) or are written blind. The blind writer (round 4 N5) is a fresh subagent session that has not read data/job-vocabulary.json, the card text, this map or the P5 plan. It gets only a situation per row: a one-line topic written by the orchestrator. It gets no job id, no plain job name and no word of the card. Before hand-over, each topic is run through `tokenize` and must share 0 tokens with the card of its job; a topic that shares a token is rewritten. The orchestrator maps each blind row to its expected job id after the writer returns. Each row records its origin (`real`, `blind` or `drafted`). A token-overlap audit runs on every held-out match row: the share of its tokens (after `tokenize`) that occur in the card of its expected job. Threshold: a `real` or `blind` row with overlap above 0.5 is rewritten or relabeled `drafted`. Why 0.5: above it, most content tokens of the row are card words, so a BM25 hit shows recall of card words and not a paraphrase match, and the real plus blind gate exists to test paraphrase. The value is a design choice (GUESS), not derived from data; it is frozen here, before any held-out score, so it cannot be tuned on the held-out set. The audit table (row id, origin, overlap, action) and the overlap distribution per origin are in the SUMMARY. The owner reads and approves the held-out set before any score. Score: top-3 job accuracy on the match sentences; an abstain on a match sentence is a miss. Pass: the one-sided 95 percent Clopper-Pearson lower bound is at least 0.80 on all match rows (with 50 sentences: 45 hits or more) and at least 0.80 on the `real` plus `blind` subset (with 25 sentences: 24 hits or more, bound 0.824; 23 gives 0.769; with 30: 28 or more, bound 0.805; computed in this step; the builder computes the count for the actual subset size before scoring), and false offers are at most 10 percent of the no-match sentences (with 20: 2 or fewer). Report also per-method top-3 (OR-63), the confusion list and the `matched_no_runnable` rate. A failed gate keeps the switch off, keeps present behavior, and returns a revised design for a fresh Goldfish review.

Pin tests that move when the switch is on (D-M6). PROVEN by reading: tests/test-353-reach-hitrate.cjs:95 and tests/test-36925-next-move.cjs:162. Candidates by grep (they set a problem type on a selector path): tests/test-135-decide-wiring-e2e.cjs, test-135-resolver-no-leak.cjs, test-150-orphans.cjs, test-205-sens10-circularity.cjs, test-250-refusal-queue.cjs, test-36925-practical.cjs, test-36925-theo-wiring.cjs, test-400.4-one-voice.cjs, test-bch-07-seam3-insertion.cjs, test-context-driven-trigger.cjs, test-decide-sensor-fire.cjs, test-spine-navigates-decide.cjs. The addendum of the brief names 5 that read the real ledger; this step proved 2. The builder runs every candidate with the switch off and on, and lists the ones that move.

### 8.5 What the type and the domain do today

The method problem type and the complexity domain order nothing on the default path. `buildLedgerCandidates` checks the exact key and then the wildcard key (lib/core/section-ruling-candidates.cjs:143-159), and all 10 ledger rows end with `|*|*` (PROVEN). R1 calls it with no type (next-move.cjs:866). The room definition level and the cause and effect domain are read only when the advisor is on (next-move.cjs:868-902; shortlist.cjs:59-61). R4 passes a type (navigation-engine.cjs:1295-1298), but no row has a type key, so the type selects nothing. CITED (r2): 73 command files declare `fits_domains`, and no method declares a problem type.

### 8.6 The three-part key (job x problem type x domain)

OR-63 asks for a job match that also fits the problem type and the domain. In cut 1 the key has 2 working legs: the job (P5 matcher) and the problem type (P5 lookup, provisional data, O-E). The domain leg stays behind the advisor and out of the default path (item 5). No outside source defines the three-part key (CITED: LARRY-SOLUTIONS-RESEARCH.md); it is the plugin's own design. The domain leg needs a separate measured design in cut 2.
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

## 10. Plans and stage slots (r3)

The plan files are in .planning/phases/406-larry-skeleton-cut-1/. Each plan names its base, first failing test, gate commands and inputs. "Stage tree" = the local `stage/400.5-405` tree (tip 09beedc24 at this step, F1 not merged). "4005 tree" = `work/400.5-icm-routed-hooks` (tip 501a6bef4, plan 04 in progress).

| Plan | Base | Stage slot | Blocks | Gate | Acceptance |
|---|---|---|---|---|---|
| P1 Larry pins green (406-P1-PLAN.md) | New branch `work/406-p1` from the stage tip after F1 merges | Stage 4, before 404-04 Task 0 | F1 merged | G-402 (with line 99 changed to `run` and a voice-first `run` line); tests/run-all-3696.sh; tests/run-all-359.sh | B5 and V7 green; the diff of each re-pin holds only the accepted lines of 09139519d, 426f473f1, 4b1b9bab1, 0ed2f6d41 and 2a772e4db. RT1 is not touched (J7). |
| P2 404-04 correction (406-P2-PLAN.md) | The planning branch; the 404 plan owner applies the patch to 404-04-PLAN.md | Before 404-04 Task 0 runs | P1 written; applied before the 404-04 executor starts | The plan check of 404-04 runs again | 404-04 names the 1 re-pin exception of `SKILL_OUTSIDE_ITEM5` with its leg, commit and comment. |
| P3 loaded voice probe and bounded correction (406-P3-PLAN.md) | New branch `work/406-voice` from the stage tip with F1 and P1 | Stage 4, after P1 | F1, P1; a credential by variable name | G-402; tests/test-261125-runtime-core-forced-style.cjs; tests/test-3696-rubric-eval.cjs; the byte cap check | Marker probe gives both tokens; the skill line probe recorded; cell `2t` scored; 8 of 9 probes at 22 of 30 or more, or 1 bounded edit and a rescore. |
| P4 voice mark rule and log (406-P4-PLAN.md) | The tip of `work/406-voice` after P3 | Stage 4, after P3; before any Group C Stop-hook merge; not while a 400.5 load arm runs | P3 (the shared cap) | G-402; the P4 tests; tests/test-3696-rubric-eval.cjs | Detector fixtures pass; 20 live gate turns all black; 20 live non-gate turns with 0 false black; cap held. |
| P5 classifier (406-P5-PLAN.md r3) | New branch `work/406-p5` from the 4005 tree tip after plan 04 and its census (`CENSUS_COMPARE OK`) | The 400.5 lane, between plan 04 and plan 05 | 400.5 plan 04 and its census; the Goldfish round 3 and round 4 resolution (406-P5-GOLDFISH-R3-RESOLUTION.md); the owner approves the held-out fixture (Task 1) before the held-out score (Task 5) only | G-4005 with the P5 line; `bash tests/census-400-5.sh --compare <400.5 phase dir>/400.5-04-after-census.txt <406 phase dir>/406-P5-after-census.txt` prints CENSUS_COMPARE OK; the 23 pin tests of 8.1; tests/run-all-402.sh; tests/run-all-395.sh | Section 8.4. P5 ships with `MINDRIAN_INTENT_MATCH` unset = off (r3.1 item 12). The default turns on only in a later commit after the owner read the fixture and the held-out gate passed. If plan 05 fails, cut 1 ships without the 400.5 lane and without P5 (CUT-1-SCOPE.md risk row 2). |
| 400.5 plan 05 load test | The tip of `work/406-p5` | Stage 5 (a), once, after P5 | P5 | Plan 05 own gate: both arm files with verdict PASS and `cancel_total` 0, plus 1 extra contention arm with `MINDRIAN_INTENT_MATCH=on` (r3.1, M6; a patch request to the 400.5 plan owner, as P2 is for 404-04) | The 400.5 lane and P5 merge to the staging branch together, only after plan 05 passes (D-B1). Plan 05 does not run before P5. A FAIL of the switch-on arm alone keeps the switch off and does not block the merge. |
| P6 map and scope alignment | The planning branch | Done in this step (CUT-1-SCOPE.md sections 1.1, 1.8, 2) | P1 to P5 plans written | none (documents) | CUT-1-SCOPE.md rows 26 to 30 and the order rule. |

Test homes. tests/test-400.4-dispatch-parity.cjs and tests/run-all-400.5.sh exist on the 4005 tree only. tests/test-larry-intent-match.cjs is a new file of P5 and exists on no tree. tests/test-402-hook-stdout-shape.cjs stays unchanged: it checks the shape of stdout, not the classifier choices.

Not needed for cut 1: PS-10, PS-12, PS-6, PS-9, PS-13.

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

## 12. Open questions and what this step did not do (r3)

Owner items:
- O-D (open, unchanged). Does OR-57's phrase "research to larry-extended" mean the voice question of Phase 400.1? Recommendation: keep P3 as a measured experiment; the answer is scope confirmation only.
- The credential of P3 and P4 (new, a resource). scripts/eval-larry-voice.cjs passes a credential to its isolated child by variable name only (evals/larry-voice/README.md:54). CLAUDE_CODE_OAUTH_TOKEN and ANTHROPIC_API_KEY are unset in this step (PROVEN). The isolated config directory of the marker probe has the same need. Without it P3 records `no_isolated_credential` and stops.
- The 20 live gate turns of P4 need a person at an interactive terminal (section 7.3).
- The P5 fixture needs the owner's approval before any score (section 8.4).

Closed by OR-67: O-A, O-B, O-C, O-E (r2 text unchanged).

Not done by this step:
- No host run, no eval run, no classifier run. Every statement about what a host loads is CITED or GUESS.
- Tests run in this step: tests/test-359-prose-budget.cjs and tests/test-3696-voice-first-budget.cjs on the F1 tree with temp HOME, MINDRIAN_HOME and MINDRIAN_ROOMS_HOME (16 passed 2 failed; PASS 11 FAIL 1). A scratch script proved the V7 removal method and the B5 hashes on the F1 tree.
- No read of 401-03, 401-06, 402-11 for carrier edits (marked U in section 2.2).
- No source, test or data file was changed. Only planning files under .planning were written.

## For the Goldfish, round 3 (P5 recheck only)

Round 3 ran (findings B1 to m2). Its resolution is the table "Goldfish round 3" at the top of this file. The 5 questions below are kept as the record of what round 3 was asked.


1. Section 8.3 item 3: attack the pool rule (the Theo face kept only for j1; the contract and table kept only when the section maps to j1). Does tests/test-399-one-selector-fence.cjs still pass in spirit?
2. Section 8.3 item 4: data file against a frontmatter key like `fits_domains`.
3. Section 8.3 item 10: the floor rule on development data only, against the held-out bound of 8.4.
4. Section 8.3 item 6: Theo marks agreement and never adds in cut 1, against OR-63 "Theo can add or rank candidates".
5. Section 8.3 item 7: is the transcript copy of the block a persisted output for the reason line? The person's own words are already in the transcript.

STATUS: DONE (r3)
CHANGED: .planning/LARRY-EXTENDED-PHASE-MAP-r2.md (unchanged copy of r2); .planning/LARRY-EXTENDED-PHASE-MAP.md (r3); the plan files of .planning/phases/406-larry-skeleton-cut-1/; .planning/CUT-1-SCOPE.md.
VERIFIED: see the resolution table of round 2; each row names its file and line.
UNVERIFIED: every live host behaviour; the credential route; that a non-interactive session can answer a card; which candidate pin tests move with the switch on.
RISKS: branch tips move (work/401-f1, work/400.5-icm-routed-hooks, work/405-desktop); a line number here can be 1 commit old; the 4005 tree does not hold F1 yet (row A-2).
NEXT: Send section 8.3 to a fresh Goldfish for the P5 recheck. Build P1 after F1 merges.

r3.1 addendum (Goldfish round 3, 2026-11-28): section 8 and section 10 rows P5 and plan 05 are revised. The r3 file is LARRY-EXTENDED-PHASE-MAP-r3.md. The resolution is the table "Goldfish round 3" at the top of this file and phases/406-larry-skeleton-cut-1/406-P5-GOLDFISH-R3-RESOLUTION.md. NEXT for P5: build Task 1 after 400.5 plan 04 and its census.
