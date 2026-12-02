---
kind: goldfish consolidated report (Elephant resolve step)
phase: 403
round: 1
target: 403-DESIGN.md r1 (kept as 403-DESIGN-r1.md); resolved in 403-DESIGN.md r2
date: 2026-11-27
reviewers_run: design, implementation-readiness, codebase-details, zoom-out (4 of 4 ran; none failed)
reviewers_not_run: comprehension, structural, style, inventive-catalyst (not dispatched in round 1; "not run", never "no findings")
source_counts: 2 Blockers, 24 Majors, 25 Minors
consolidated: 17 findings (1 Blocker, 16 Majors)
outcomes: 16 FIXED, 0 CONTESTED, 1 OWNER
marks: PROVEN = checked in code in this step. CITED = planning file or doc.
---

# 403 Goldfish report, round 1 (consolidated)

Source ids: D = 403-GOLDFISH-R1-design.md, IR = 403-GOLDFISH-R1-implementation-readiness.md, CD = 403-GOLDFISH-R1-codebase-details.md, ZO = 403-GOLDFISH-R1-zoom-out.md. Each reviewer claim that an outcome rests on was checked in code before the design changed. No reviewer claim was found wrong, so no finding is CONTESTED.

## 1. Main result

Three checks changed the scope of the phase.

1. /mos:grade-grant, the first adopter of r1, dispatches no agent. Its `allowed-tools` holds Read, Write, Bash, Glob, AskUserQuestion (commands/grade-grant.md:34-39); it has no `subagent_type` literal and no row in data/subagent-dispatch-grants.json (12 rows, :7 to :150); its panel uses the stub cell dispatch (lib/core/eureka/grade-grant-examine.cjs:46-54). PROVEN.
2. None of the 12 commands with a dispatch grant has a round or a fix step between reviews (grep, 0 hits; 403-RESEARCH.md R-19). PROVEN. So the loop has no fitting caller today.
3. 404 r1 drops the fan-out and needs no `framework-step` mode (404-DESIGN.md:29, :146-148, :235). CITED.

Design r2 therefore keeps Plan A complete, removes the `framework-step` mode and the standalone skill, and puts Plan B behind gates G-B1 to G-B4. The build of Plan B is owner item O3, with the recommendation to defer.

## 2. Blockers and Majors

| Id | Source ids | Finding | Check in code | Outcome | Where fixed (r2) |
|---|---|---|---|---|---|
| F01 (Blocker) | D-B1, IR-B1 | The F.8 resolve card cannot carry 4 outcomes, an evidence path, a preselection or 5 rows. No state machine, no fix step, no stop order, no input for "one more round". | PROVEN: lib/hmi/shape-f8-renderer.cjs:40 `MAX_TOGGLE_N = 4`, :129-131 `recommended: null`, `freeTextOffered: false`; 405-DESIGN.md 3.12.2 (`recommended` null for multi; F.8 `shape_fields` is `confidence_by_option`; F.0 `closed_vocab`) | FIXED | 5.3 state table and round rules; 5.4 cards (F.0 per escalated finding, F.1 at a stop, no F.8); 5.5 `answer`, `extend` |
| F02 | D-M1 | `framework-step` adds a second step-dispatch path beside the governed one | CITED: 404-DESIGN.md:29, :146-148, :235 (no caller) | FIXED | mode removed (2, 5.1); no 404 contract file |
| F03 | D-M2 | the worker and the critic share one agent identity | PROVEN: lib/core/chain-executor.cjs:644-655 | FIXED | 5.1: one job (review); body rule against a review of lens output |
| F04 | D-M3, CD-M4, ZO-M4, IR-M9 | the first adopter does not fit: no dispatch, no grant row, no fix step between rounds, other vocabulary; B5 has no criterion | PROVEN: see section 1 items 1 and 2 | OWNER (O3) | 5.0 gates; 10 O3 |
| F05 | D-M4, ZO-M3 | B1 to B4 can ship with no caller (Part 11); skill connector state open; Plan B has no measured saving | PROVEN: no caller exists (R-19, R-20) | FIXED | 5.0 G-B1, G-B2 (merge together or not at all); 5.2 no standalone skill; 4 |
| F06 | IR-M1 | 2 tests read gitignored .planning/ files | PROVEN: .gitignore:97 `.planning/*` | FIXED | 3.2 item 4 (verdict in the tracked ledger row), 6 rule T1, AC-A1 is a plan gate |
| F07 | IR-M2 | the probe has a pass rule for P1 only; P4 points to the wrong section; `/agents` does not run in `claude -p`; risk 3 not tested | read of r1 3.1 | FIXED | 3.1 table: legs V, P0, P1, P2, P3, each with a pass rule and an action; r1 P3 and P4 cut |
| F08 | IR-M3 | one regex does the S7 filter and the count; a second key makes the count 5; the post-F1 form is unknown | PROVEN: tests/test-400-job-sentences.cjs:178-187 | FIXED | 3.2 item 3: a separate pre-pass, stated relative to the post-F1 text, with the no-edit case |
| F09 | IR-M4, IR-M5, CD-M1, CD-M2, CD-M3 | a new agent or skill moves pins that r1 does not name: S6 :164, S7 :176 and :186, F1 :306, F3 :367, job-sentence-lib :279, review-lists :265-266, description budget :111 and :115, test-391 :355 and :348 | PROVEN: each line read | FIXED | 5.6 pin table (relative values); 3.2 states that Plan A moves none |
| F10 | IR-M6 | "the planner adds a rule to the agent bodies" names no file or line | PROVEN: grep of the 7 bodies | FIXED | 3.2 "Body check": 0 body edits, with 2 reasons and the section lines |
| F11 | IR-M7 | the door cannot record a failed lens; room lookup, run id, ledger name, exit codes not given | read of r1 3.4 | FIXED | 5.5 |
| F12 | IR-M8 | values left to the planner (layer, lens rows, schema validator, anchors, skill connector, hitl_stages, no-Agent test) | read of r1 | FIXED | Plan A holds every value (3.1 to 3.3). Plan B: `layer`, lens rows and door values in 5.1 and 5.5; the schema file, the contract anchors and the skill are removed; the no-Agent test goes to the G-B3 round with the caller |
| F13 | IR-M10 | dispatch from a skill without a grant row is a guess with no owner | PROVEN: data/subagent-dispatch-grants.json:3 (command rows only) | FIXED | 5.2: dispatch only from a command that holds a grant row |
| F14 | CD-M5 | grant-reviewer is wired, declares F.8 and reads room content; it is not a narrow data agent | PROVEN: agents/grant-reviewer.md:10-11, :21-31, :33 | FIXED | 3.2: removed from A2 (7 agents); 2 non-goal |
| F15 | ZO-M1 | the saving per spawn ([measured on the owner's machine; not recorded]) rests for a share ([measured on the owner's machine; not recorded]) on MEMORY.md, which the doc does not cover | PROVEN: `wc -c` of the 2 owner files ([measured on the owner's machine; not recorded]) | FIXED | 3.3 two cases; leg P2 records bytes removed per spawn with a memory canary |
| F16 | ZO-M2 | the largest gain is the last optional slice; only persona-analyst depends on 400.2.1 | CITED: R-14 | FIXED | 3.4, 8: A3a (investor, grading) and A3b (persona-analyst) |
| F17 | ZO-M5 | 3 ROADMAP clauses have no slice | PROVEN: ROADMAP.md:4469 read | FIXED | 1.1 goal-coverage table |

## 3. Minors

| Source id | Minor | Outcome |
|---|---|---|
| D-m1 | `review` can read any file; findings carry no data mark | FIXED: 5.1 named-file rule; 5.5 `content_is_data: true` |
| D-m2 | AC-B10 does not cover the prose | FIXED: 5.2 sentence and text pin |
| D-m3 | the "no Agent tool" test is not defined | NOT FIXED in r2: Plan B is gated; the rule belongs to the caller command and is an input of the G-B3 round (5.2) |
| D-m4 | "return shapes as data" reading; line note :392-394 | FIXED: 5.4 records the reading; 7 uses :392-394 (PROVEN) |
| IR-m1, CD-m4 | ledger status value | FIXED: `adopting`, then `shipped` (3.2 item 4) |
| IR-m2, CD-m2 | mutation arm and position rule after F1; `allowed-tools` files | FIXED: 3.2 position table and legs L1, L3 |
| IR-m3 | gates have no check command | FIXED: 6 "Gate checks" |
| IR-m4 | Plan A has no own close | FIXED: slice close-A |
| IR-m5 | row 6 of an F.8 card | FIXED with F01 (no F.8 card) |
| CD-m1 | the omitClaudeMd filter must be a separate pass | FIXED with F08 |
| CD-m3 | AC-A4 misses test-363 and test-361 | FIXED: AC-A5 |
| CD-m5 | test-347-reviewer-honesty pins the directive, not the return shape | FIXED: the sentence is gone from r2; R-5 corrected in 403-RESEARCH.md |
| CD-m6 | R-3 and R-5 errors; the name data/agent-isolation.json collides with test-363.1 | FIXED: research corrected (R-24); the data file is removed (helper constant) |
| ZO-m1 | `framework-step` has no caller | FIXED with F02 |
| ZO-m2, ZO-m3 | probe legs P4 and P3 decide nothing or are 401 scope | FIXED: both cut (3.1) |
| ZO-m4 | S7 is re-pinned 3 times | PARTLY: A2 makes 1 small pre-pass or no edit; a shared rule in the 401 F1 re-pin is a note for the main session (403 cannot edit the 401 plan) |
| ZO-m5 | a data schema for one list | FIXED: tests/helpers/omit-claudemd-list.cjs constant |
| ZO-m6 | lens-modes data file and schema | FIXED: 2 lens rows in the caller prose (5.1) |
| ZO-m7 | the lens basket card | FIXED: removed (5.4) |
| ZO-m8 | "run a final reader" has no slice | FIXED: removed (5.4) |
| ZO-m9 | churn stop and `status` verb | FIXED: no churn stop; a twice-returned fix escalates (5.3); `status` folded into `synthesize` |
| ZO-m10 | B2 and B3 are one unit | PARTLY: module and door stay 2 slices for test order, but merge together with the agent (G-B2, 5.7) |

## 4. Open owner items

- O1. Fold the existing helpers into one lens worker, or keep them as siblings? Recommendation: keep the siblings; drop the merge.
- O2. Also blind investor, grading and persona-analyst? Recommendation: yes for investor and grading now; persona-analyst after 400.2.1; decide with the measured probe number.
- O3 (F04). Build the review loop in this phase, or defer it? Recommendation: defer; no command can use it today.

## 5. Notes for the main session (outside the 403 write area)

- 401-405-E2E-PLAN.md: U7 "both edit the same agent files" is not true (R-14); stage I "403 Plan B or the no-agent path" is now only the no-agent path; Plan A can run right after F1.
- .planning/research/2026-11-24-plugin-efficiency/01-egm-mechanisms.md:124 and the program text that copies it state "subagents cannot spawn subagents". That rule is out of date for Claude Code (403-RESEARCH.md R-12, R-23). 403 corrected its own files only.
- 400.1-RESEARCH.md:196 (K8 "5 lens-worker calls through `_dispatchFanOut`") is void: 404 r1 dropped it.
- The 401 F1 re-pin of S7 can add a named allowed-key pre-pass once; then 403 A2 edits only the helper list.

## 6. Re-review

One narrow round on 403-DESIGN.md r2 sections 0, 1.1, 3.1, 3.2, 3.3, 5.0, 5.3, 5.4, 5.6, 6. Reviewers: implementation-readiness and codebase-details for Plan A; design for 5.3 and 5.4. The reading list and attack points are in section 11 of the design.
