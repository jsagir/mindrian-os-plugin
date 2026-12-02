---
phase: 404
kind: EGM resolve report, Goldfish round 1
date: 2026-11-27
target: 404-DESIGN.md r1 (kept as 404-DESIGN-r1.md); result: 404-DESIGN.md r2
reviewers: design, implementation readiness, codebase details, zoom-out (4 run, 0 failed)
base: work/405-desktop at a63e59f01
---

# 404 Goldfish report, round 1

## 1. Counts

| Reviewer | Blockers | Majors | Minors |
|---|---|---|---|
| design (D) | 1 | 5 | 5 |
| implementation readiness (IR) | 4 | 6 | 5 |
| codebase details (CD) | 2 | 6 | 10 |
| zoom-out (ZO) | 1 | 4 | 5 |
| Total raw | 8 | 21 | 25 |

After the merge of duplicates: 6 Blockers and 14 Majors (F1 to F20). Outcomes: 20 FIXED, 0 CONTESTED, 0 sent to the owner from the reviewer findings. One new finding of the elephant (F21) goes to the owner (O5). Every reviewer claim on code was read in the code first; all were confirmed (404-RESEARCH.md section 11). No claim was false.

## 2. Consolidated findings

| Id | Level | Sources | Finding | Outcome | Fixed in r2 |
|---|---|---|---|---|---|
| F1 | Blocker | D-B1, IR-B4, ZO-B1, ZO-M1 | chat player controls and answer path; O1 scope; S4 edits a 405 file | FIXED by 405 r5.2 (rows X2, X3); S4 removed; O1 withdrawn | 3.8, 5, 9 |
| F2 | Blocker | IR-B2, D-M2 | static moment list against a branching walk; no applier named | FIXED: moment graph, `advance`, one applier per route | 3.4 |
| F3 | Blocker | CD-B2, D-M1 | no carrier for the step text | FIXED: step record and rule T-step | 3.5 |
| F4 | Blocker | IR-B3, D-m1 | stage-to-moment equality cannot hold | FIXED: rule M, derived stages, corrected examples | 3.2 |
| F6 | Blocker | IR-B1 | the shim cannot find the declaration | FIXED: data/framework-recipes.json | 3.3 |
| F7 | Blocker | CD-B1 | F.8 prints 4 rows only | FIXED: 405 rule P through `terminalText` | 3.5, AC5 |
| F5 | Major | ZO-M2, IR-M4 | rollout slice without end | FIXED: phase ends at S7; plan 404.1 | 5, 10 |
| F8 | Major | CD-M1, IR-M1 | F.8 on AskUserQuestion; names of adapters, fixtures, answer | FIXED | 3.5, AC5 |
| F9 | Major | D-M3 | chat provenance asserted by the model | FIXED (label and checks); the server-side read is 405 item O14 | 3.8, 9 |
| F10 | Major | D-M4 | Part 8 in the chat; G5 overclaim | FIXED: per route; chat negative eval leg | 1, 3.9, 3.12 |
| F11 | Major | D-M5, CD-M3, CD-m7 | firing block, lint, render coverage and backfill for a staged pilot | FIXED | 3.11 |
| F12 | Major | CD-M2 | shim pins not named | FIXED | 3.11 (S3 rows) |
| F13 | Major | CD-M4, IR-M3 | lens-engine keys | FIXED: kept and kept true | 3.6 |
| F14 | Major | CD-M5, ZO-m2 | sr-steps reuse and five behaviours | FIXED: exports; behaviours stated | 3.3 |
| F15 | Major | CD-M6 | canon name mapping | FIXED: exact lower-case map, 0 collisions measured | 3.7 |
| F16 | Major | IR-M2, D-m2, ZO-m3, CD-m2 | R1 count source; queue write | FIXED: primary only; `enqueue_needed`; existing append script | 3.4, 3.7, AC9 |
| F17 | Major | IR-M4 | owner items without default | FIXED | 9 |
| F18 | Major | IR-M5, ZO-M4 | evals undefined and duplicated | FIXED: trace checker, cases, judge question, pass rule | 3.12 |
| F19 | Major | IR-M6, ZO-m1 | runner, S0, Back and Stop undefined | FIXED | 5, 3.4 |
| F20 | Major | ZO-M3, D-m4 | no measured gain | FIXED: AC15 | 3.13 |
| F21 | new | elephant | the PWS source and Theo differ on both pilot methods | OWNER (O5) | 3.14, 9 |

Minors: 25 raw. 404-DESIGN.md section 11 gives each outcome: all fixed, except CD-m3, which is partly fixed (the fixed section names go; the artifact_file path rule is read in the S5 plan).

## 3. Design changes that are larger than a fix

- The terminal route has two shim tools, not one: `brain_framework_steps` (the one wire call, `{framework}` only) and `brain_framework_walk` (local, no wire call). Reason: F2. A single result cannot apply the return cap or the basket order without the model as the engine.
- The shim returns one moment per call, as the 405 player does. Reason: parity of routes (AC6) and bytes (AC15).
- The pilot frontmatter is derived by `deriveStages`, not typed. Reason: F4.
- A new hand-kept table data/framework-recipes.json. Reason: F6; it is also the join point for the rollout.
- R1 at run time applies to the primary framework only. Reason: F16.
- Phase 404 has 7 slices (S0, S1, S2, S3, S5, S6, S7). S4 and S8 are gone.

## 4. Open owner items

| Item | Question | Recommendation | Default in r2 |
|---|---|---|---|
| O5 (new) | The PWS chapters and Theo give different flows for Red Teaming and Root Cause Analysis. May 404 file the correction with the Theo repository and hold only the pilot rewrite (slice S5) until Theo serves the PWS flow? | Yes | yes; if no, the pilots play the Theo draft as served and the declarations follow it |
| O2 | May 404 ask the Theo repository for a lean `framework_steps` result? | Yes, not blocking | no change in 404; request filed in S7 |
| O4 | In the chat, may the "no Theo steps" line show without a to-do entry? | Yes | yes; if no, the chat refuses a framework with no steps |
| 405 O13 (owned by 405) | Picks inside the method card or on a decision card? | In the method card | 3.8 states the other branch |
| 405 O14 (owned by 405) | Does the method card fetch steps from Theo itself? | Not in 405 | 3.8 states the other branch |

Withdrawn: O1. Moved to plan 404.1: O3.

## 5. Notes to other phases

- 405 elephant, note X-404-1 (code place, not a contract field): put the player's transition function in lib/core/framework-recipe/plan.cjs as `advance` and read `MAX_RETURNS` there; say whether the return count is per return node or per walk. Also: the exact Theo flow kind strings are `any-order`, `ordered-dependency`, `choice`, `repeat-return` (404-RESEARCH.md 12.2); the names of the AskUserQuestion adapter and the view model function are needed by 404 AC5.
- 401: predicates 7 to 9 of check-shape-declaration.cjs do not cover staged commands (4 of 15 staged commands do not mention AskUserQuestion); the shim tools are outside the born-wired generator; the slice 6 file count falls by 4 when 404 S5 lands first.
- Theo repository: the O5 correction of the 2 methods (gate G-PWS in 404-DESIGN.md 3.14); the O2 lean result.

## 6. Method record (CLAUDE.md "GSD with EGM")

Round 1: 4 reviewers run, 0 failed. Resolve: 1 elephant run. Findings: 8 Blockers, 21 Majors, 25 Minors raw. Tokens per run were not recorded by this agent.

## 7. Next

One narrow re-review of 404-DESIGN.md sections 0, 3.2, 3.3, 3.4, 3.5, 3.7, 3.11, 3.13, 3.14 and the rows AC3 to AC7 and AC15 (the attack points are in section 12 of the design). Then the owner answers O5, and /gsd-plan-phase for S0 to S3.
