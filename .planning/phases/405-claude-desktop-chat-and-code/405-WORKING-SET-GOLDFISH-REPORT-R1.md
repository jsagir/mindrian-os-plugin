---
kind: consolidated Goldfish report
scope: working-set design, round 1
date: 2026-11-27
target: 405-WORKING-SET-DESIGN.md r1 (kept as 405-WORKING-SET-DESIGN-r1.md)
reviewers: design (3 Blockers, 8 Majors, 5 Minors), codebase details (2 Blockers, 7 Majors, 6 Minors), implementation readiness (5 Blockers, 12 Majors, 6 Minors). All 3 ran. 0 reviewers "not run".
resolved in: 405-WORKING-SET-DESIGN.md r2
---

# Working-set design: consolidated report of Goldfish round 1

Source ids: D- = design, C- = codebase details, R- = implementation readiness. Every reviewer claim that r2 acts on was checked in the code first; the checks are in 405-WORKING-SET-RESEARCH.md section 7 (ids C-1 to C-22).

## 1. Totals

| | Raw | FIXED | OWNER | CONTESTED |
|---|---|---|---|---|
| Blockers | 10 | 8 | 2 | 0 |
| Majors | 27 | 25 (R-M3 in part) | 2 (D-M6; R-M3 in part) | 0 |
| Minors | 17 | 16 | 0 | 0 (1 not fixed, with a reason) |

After the merge of duplicates: 8 Blocker findings and 19 Major findings.

## 2. Blockers

| Id | Source ids | Finding | Verified in code | Outcome | Where in r2 |
|---|---|---|---|---|---|
| F-B1 | D-B1 | in the chat the model builds the step records; no test sees them | 404-DESIGN.md 3.8 items 2, 3; 405-DESIGN.md 3.12.3 "What the card may claim" | FIXED: the server compares with its own `readOwnText` and refuses `own_text_mismatch` | b.4; slice WS-L; notes X-WS-3, X-WS-4 |
| F-B2 | D-B2, R-B5, R-M11 | ladder evidence weak; rung 0 before its parts; no ledger schema; no failure rule | 404 S1 creates `OWN_TEXT_LABEL` and `checkTrace` (404-DESIGN.md section 5) | FIXED: live traces; rung 0 in parts A and B; the ledger and one check script; one line per failure | c; slice WS-LED |
| F-B3 | D-B3, R-B2 | the closing stage (OR-38) has no place | 405-CONTEXT.md:113; 405-LARRY-EXAM.md 10.4 | FIXED: Cut 5, gate G5, slice PD-CLOSE | P.2, P.3, P.4 |
| F-B4 | C-B1, D-M6 (half) | new-project is the backend of ignite | commands/ignite.md:57, :64, :188-190; commands/new-project.md:547-637 | OWNER (WS-O8) | e.5.1 |
| F-B5 | C-B2, D-m1 | deep-grade is not grade `--full` | commands/deep-grade.md:88-104, :27; commands/grade.md:90-93, :100-104, :24; pipelines/PWS_grading/CHAIN.md:10 | OWNER (WS-O9) | e.5.2 |
| F-B6 | R-B1 | no acceptance list | read of r1 | FIXED | h (18 slices) |
| F-B7 | R-B3 | no cut for the batches | 401-405-E2E-PLAN.md (Cut 4 is the last) | FIXED: Cut 5 | P.2 |
| F-B8 | R-B4, D-M3 | the hide needs a generator rule placed one cut later | scripts/build-command-registry.cjs:427-431 | FIXED: WS-0 and WS-X9 first | P.4 rows 3.8, 3.9 |

## 3. Majors

| Id | Source ids | Outcome | Where in r2 |
|---|---|---|---|
| F-M1 | D-M1, R-M2, C-m1 | FIXED: contract point 6; 15 methods fit as they are (was 20); each edit as heading and line | b.1 |
| F-M2 | D-M2, C-M1 | FIXED: one predicate; 8 consumers with lines; the help gate; the generator rule | e.2; WS-0 |
| F-M3 | D-M4, C-m2, C-m3 | FIXED: the test runs with the advisor off and on; a relabel edits both keys | b.3; WS-X9 |
| F-M4 | D-M5 | FIXED: present and publish move in Cut 4 after the deck rows; procedure files carry the terminal steps | e.3; WS-2a, WS-2b |
| F-M5 | D-M6 (half), R-M12 (part) | OWNER (WS-O10) | e.5.3 |
| F-M6 | D-M7 | FIXED: a reconciliation table; rule P4-L | a.4 |
| F-M7 | D-M8, C-M2, C-M4, C-M7 | FIXED: the pin list is generated; counts per name and class; a lint | e.8; WS-8 |
| F-M8 | C-M3 | FIXED: the dependency on 401 slice 5 is stated | e.8 rule 5 |
| F-M9 | C-M5, R-M10 | FIXED: a render function; the frontmatter; the test pins; no recipe row for deck | e.1.3; WS-6 |
| F-M10 | C-M6 | FIXED: the diffusion reference names `research_run` | a.2 row 28; b.1 |
| F-M11 | R-M1 | FIXED: 5 failure codes; the heading scan is scoped to the section | b.1; note X-WS-1 |
| F-M12 | R-M3 | FIXED for explore-trends, analyze-systems and validate-proposition; OWNER (WS-O12) for discover and build-thesis | b.3 |
| F-M13 | R-M4 | FIXED: one owner (WS-4a), one mechanism (the `room_content` route) | e.1.1 |
| F-M14 | R-M5 | FIXED: the quick holds none of the futures check; one owner (WS-4b) | e.1.2 |
| F-M15 | R-M6 | FIXED: slice WS-9 in Cut 5 | h |
| F-M16 | R-M7 | FIXED: slice WS-7; note X-WS-2 with the exact AC5.4 text | e.4 |
| F-M17 | R-M8 | FIXED: one order line for 15 registry editors | e.9 |
| F-M18 | R-M9 | FIXED: the slices are WS- slices of this design; 401 r4 and 404 r3 do not change | h; P.5 |
| F-M19 | R-M12 | FIXED: a safe default per owner item; WS-O2 no longer changes OR-31; the missing owner items exist | g.2 |

## 4. A reviewer statement that the code does not support

The codebase report lists under "Confirmed": "Clusters Hats and Trends: the texts support both folds." For trends this is not so: commands/trending-to-absurd.md holds a persona and path gate (:86), a trend-selection gate (:127), an opportunity-pick gate (:139) and a roadmap stage (:143), on the engine lib/core/trending-to-absurd/ (3 modules). The design report (M6) found the same parts. r2 follows the design report.

## 5. New findings of the resolve step (not in any report)

1. memory-cortex-reach is the connector surface of sensor SENS-08 (commands/memory-cortex-reach.md frontmatter; tests/test-150-spine-connector.cjs:69-83). A deletion leaves a sensor with no wired surface (Part 11). r2 hides it and keeps the file.
2. The 2 commands whose deletion makes the registry build throw: hmi-status and memory-cortex-reach (scripts/build-command-registry.cjs:101-113, :460-466).
3. mos routes a mostly empty room to /mos:status (lib/core/state-aware-router.cjs:68), a command that OR-36 removes.
4. 401 slice 3a must be on main before the first release that holds F1 (401-DESIGN.md section 7), so it belongs to Cut 1. The readiness table had assumed Cut 3.
5. The old plan put 400.5 before 405 slice 13 (row U8) and slice 13 inside the foundation (lane L6). Both cannot hold. r2 runs 400.5 at the start of Cut 3; it re-pins the tool count.
6. Quick 261127-bnd exists (7 tasks). It gives the futures check, rs-fetch, the causal claim writer and the wider shell-line class to other slices; the last 2 have no owner design.
7. The folders of Phases 400.2.1 and 400.5 hold no plan (400.5 holds one input file).
8. 405-PERSONA-DESIGN.md did not exist when r2 was written.

## 6. Open owner items (recommendation first)

| Id | Question | Recommendation | Safe default |
|---|---|---|---|
| WS-O1 | Must each method text be rewritten to the PWS flow before the method joins a cut? | yes | yes |
| WS-O2 | Is "not yet run" an accepted reason for a method to leave the first chat cut? | yes | Cut 4 carries each method that has passed by its gate day |
| WS-O3 | May the wiki edit button go? | yes | the command is hidden; the editor code stays |
| WS-O4 | Keep user-needs and explore-futures as methods of their own? | keep both | both stay |
| WS-O5 | May mos-reason leave the command set and run when the reasoning pages are stale? | yes | it stays |
| WS-O6 | Build "rooms organize", or let the old name say that it does not exist? | say so | the name says so |
| WS-O7 | May vault keep only the import, with its approval card? | yes | vault keeps both; the card is added |
| WS-O8 | May new-project become a hidden builder behind ignite, with nothing removed? | yes (option B) | new-project stays listed |
| WS-O9 | Keep deep-grade as its own skill until grade has a chat form? | yes | both stay |
| WS-O10 | May the trending-to-absurd engine become the deep path of explore-trends, with nothing dropped? | yes, in Cut 5 | both stay |
| WS-O11 | (a) May `/mos:mos` stay for good as the one door? (b) May the hat briefing drop its optional Theo suggestion until that call is checked? | (a) yes; (b) yes | (a) the name stays; (b) not carried |
| WS-O12 | Which canon framework name do discover and build-thesis carry? | ask Theo's keeper | no recipe row for either |

Also open at the parity design and not repeated here: O-P3 (grade in the chat), O-P5 (the meeting flow in Cut 2).

## 7. Notes that r2 issues to other designs (none is edited)

| Note | To | Content |
|---|---|---|
| X-WS-1 | the 404 plan (S1) | the heading scan is scoped to `## Phases`; 5 failure codes; the point 6 lint |
| X-WS-2 | the 401 plan (slice 5) | AC5.4 with 4 runs; visualize and organize entries; hmi-status leaves `INTERNAL_SURFACE_COMMANDS`; 4 more count pins |
| X-WS-3 | 404-DESIGN.md r3 | 3.8 item 3 (the server compare); S5 (contract point 6); AC19 |
| X-WS-4 | 405-DESIGN.md r5.3 | 3.12.3 (the compare); AC13.2 (`own_text_mismatch`) |
| X-WS-5 | 405-MCP-PARITY-DESIGN.md r2 | rule P4-L on the 8.3 result line; 2 outcome lines for think-hats, dominant-designs, find-bottlenecks; row :466 (qualify-opportunity, WS-4a, Cut 3); row :469 (deck in 2 lines) |

## 8. For the next round

One narrow round on r2 with the reading list and the 6 attack points of 405-WORKING-SET-DESIGN.md g.3. The program order (section P) and gate G5 need a second look when 405-PERSONA-DESIGN.md exists.

## Report fields

- STATUS: DONE
- CHANGED: this file (new). No commit.
- VERIFIED: every finding that r2 acts on, by read or grep (research section 7).
- UNVERIFIED: run-time behaviour; the persona design (absent).
- RISKS: 405-WORKING-SET-DESIGN.md g.1.
- NEXT: the owner card with the 12 items.
