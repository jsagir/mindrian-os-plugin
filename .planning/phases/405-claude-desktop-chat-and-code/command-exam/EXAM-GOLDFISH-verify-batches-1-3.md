---
kind: goldfish report
scope: command examination, Goldfish step: code verification of EXAM-BATCH-1, 2 and 3 (57 commands)
role: codebase details, model fable
date: 2026-11-27
result: 38 top defects and 72 sample fields checked by reading. Error rate in substance: 4 of 110 (4 percent). 8 of 18 own_text values change under one scale. About 30 line citations are wrong (content at the real lines matches).
---

# Verification of examination batches 1 to 3

ROUTER = lib/mcp/tool-router.cjs; C/ = commands/. Part 8 judgments were not assessed here (see EXAM-GOLDFISH-boundaries.md).

## Section A: top-defect verdicts

All 38 top defects are CONFIRMED by read, except the rows below. Line corrections are given where the cited line was wrong.

- B1-5 (causal): PARTLY. The route and the "v1.7.0" text are confirmed (ROUTER:833, :736-740; C/causal.md:78-87). The Part 9 concern is NOT CONFIRMED: `insertNode` leaves `review_status` at the default `proposed` (lib/core/lazygraph-ops.cjs:1263; lib/core/node-insert.cjs:31).
- B1-8 (bono): confirmed by search (no script calls `runDebate`); lines 95-109 not read (C/bono.md:127).
- B1-13, B1-14, B3-12 (declared shape against the body): confirmed in the sample (6 of 6, 5 of 5); the total counts were not checked.
- B2-2: confirmed; the real ROUTER lines are 1572, 1595, 1642 (lib/mcp/pipeline-state.cjs:398, :183; ROUTER:139).
- B3-3 (graph-query): no read-only check exists (confirmed: lazygraph-ops.cjs:1052-1064; lib/core/graph-ops.cjs:208-216; ROUTER:1348-1373). The effect of a write statement CANNOT BE DECIDED BY READING.
- B3-6 (grade): the text is confirmed; the cited lines are wrong: the executable call is at C/grade.md:190 (not :157); "100+" is at :93 (not :81); the other number is at agents/grading.md:149. The file mode 100644 CANNOT BE DECIDED BY READING.
- B3-10: confirmed; `openGraph('room/')` is at C/graph.md:82 and :124 (not :71).
- B3-11 (ignite): the text is confirmed (C/ignite.md:51-60); "no runtime caller" was not searched.

Confirmed with the cited lines (selection): ROUTER:1595, :1642, :1572 and pipeline-state.cjs:180-184 (false completion step); ROUTER:537, :2180, :576-586 (admin text); ROUTER:2098 (swarm line); C/agentshield.md:38; C/deck.md:114; C/challenge-assumptions.md:68, :80; ROUTER:1983 and lib/mcp/app-views.cjs:326 (dashboard twin); C/deep-grade.md:74 and C/compare-ventures.md:30 (stale tool names); C/brain-derive.md:140; C/explore-opportunity.md:72-76 and lib/core/eureka/explore-chain.cjs:565; C/export.md:4, :72, :99; C/diagnostics.md:65 (commands/fingerprint.md is absent); C/file-meeting.md:828, :1250, :579, :681, :771-776, :786, :849; C/find-analogies.md:106-113, :350, :4; ROUTER:754-756 (the chat gets the whole command file; no references/methodology/find-analogies.md); lib/core/intel-pipeline.cjs:318; lib/core/futures/orchestrator.cjs:1195-1200, :1244, :1260; C/futures.md:89-137 (no call line, no start step, no close step); C/ingest-methodology.md:94, :99; ROUTER:1133, :1150.

## Section B: sample (18 commands; fields 2, 3, 4, 10)

All scripts, lib modules, agents and references that the 18 sections name exist on disk (36 paths checked).

Fields 2, 3 and 4 are confirmed for all 18, with these corrections:
- diagnose: `buildContext` is ROUTER:1584, not :1586.
- dominant-designs: the route line is ROUTER:1671-1673.
- file-meeting: 13 decision moments counted; the claim path is ROUTER:1790-1893, the write door :1797, the banner :1897-1898.
- find-analogies: 6 moments.
- futures: field 3 is partly wrong. The body names the ring gate "Shape F.2" (futures.md:104), equal to the declaration. Only the F.1 handoff (:112) is undeclared.
- grade: almost every cited line is wrong (offset +5 to +60). Real lines: Brain probe :74, resolve :83, agent :92-93, `--full` dispatch :138, HSI :190, static flow :234-251, check :262, file questions :232 and :274.

## Section C: class and own_text changes

- C-1. deep-grade: PARTIAL to REFERENCE-ONLY. grade has the same route (ROUTER:1728-1740) and the same `artifact_file` door (lib/mcp/tools/views.cjs:175, :250). Use one rule for the two.
- C-2. map-unknowns: PARTIAL to REFERENCE-ONLY. The route returns the reference only (ROUTER:1584) and does not name `research_run`.
- C-3. own_text has 2 scales. Batch 2 writes "YES (reference file)" for a thin command with a complete reference; batches 1 and 3 write PARTLY for the same fact. Under the stated rule (the command file or the file it names) change to YES: analyze-needs, beautiful-question, challenge-assumptions, find-bottlenecks, lean-canvas, macro-trends, build-thesis, grade. All 13 sampled references hold ordered phases and an artifact template. The end state of each phase was read in 1 reference only (beautiful-question.md:28-63: implied by the template, not stated); UNVERIFIED for the other 12.
- C-4. causal: "REFERENCE-ONLY" overstates; the answer holds no reference. The nearest class is NO ROUTE (broken route).

## Section D: missed defects

1. agents/grading.md:51, :56, :60 tell the agent to call `mcp__mindrian-brain__brain_ask`. Its tool list (:8-9) grants only the `mcp__plugin_mos_mindrian-brain__*` names. Affects grade and deep-grade.
2. ROUTER:1661-1666: after `causal-extract` the answer suggests `causal-trace`, then `causal-predict`. C/causal.md:78-87 says the 2 are not available. Neither has a reference.
3. C/deep-grade.md:93-95 calls `brain_grade_calibrate` and `brain_gap_assess` as tools. They are query templates. `allowed-tools` (:30-35) holds no Brain tool.
4. C/setup.md:11 advertises `graph` in `argument-hint`; the file holds no graph subcommand (the source of the dead pointer at causal.md:268).
5. `graph-query` opens the database read-write with no `mustExist` (graph-ops.cjs:209; lazygraph-ops.cjs:457, :483). A query on a folder with no room.db creates `.mindrian/` and an empty room.db.
6. futures.md:122 and orchestrator.cjs:1087-1102: REVERSE_SALIENT edges go through a raw path, not `navigation.writeEdge` (ASSUMED by design).

## Error rate

- Substance claims checked: 110 (38 top defects, 72 sample fields). Wrong in substance: 4 (the B1-5 Part 9 sub-claim, futures field 3, 2 classes). Error rate: 4 percent.
- Rating consistency: 8 of 18 own_text values change under one scale.
- Line citations: about 30 wrong (grade section about 17, graph section 3, ROUTER lines in batches 2 and 3 about 12, drift of 1 to 6 lines). The content at the real lines matches in every case.

## Report fields

- STATUS: DONE
- UNVERIFIED: no command was run; the file mode of scripts/compute-hsi.py; the total shape-mismatch counts; runtime callers of `runChain` for ignite; whether `research_run` op `plan` accepts template `map-unknowns`; whether node:sqlite executes a write through `stmt.all()` (ASSUMED yes). The 39 commands outside the sample were checked only through the top-defect lists.
- RISKS: the wrong line numbers in the grade and graph sections can send a fixer to the wrong text. The 2 own_text scales change the count of recipe-ready commands.
- NEXT: apply one own_text scale and one class rule (C-1 to C-4) to all 57 sections, and correct the grade and graph line citations before the fixes are planned.
