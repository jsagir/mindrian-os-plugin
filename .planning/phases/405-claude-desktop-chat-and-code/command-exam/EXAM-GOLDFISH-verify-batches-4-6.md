---
kind: goldfish report
scope: command examination, Goldfish step: code verification of EXAM-BATCH-4, 5 and 6 (56 commands)
role: codebase details, model fable
date: 2026-11-27
result: PARTIAL. 109 claims checked by reading (37 top-defect items, 72 sample fields). Wrong or partly wrong: 7 (6 percent); 4 change a conclusion. No script was run.
---

# Verification of examination batches 4 to 6

`router` = lib/mcp/tool-router.cjs; `cmd/` = commands/.

## A. Top-defect verdicts

All checked top defects are CONFIRMED by read, with the lines below, except where marked.

- B4-1 qualify-opportunity has no runnable path: cmd/qualify-opportunity.md:62-76 has no command line; lib/core/eureka/qualify-opportunity.cjs:625 exports only; :617 `brain_available: false` fixed; no caller in lib, scripts, bin.
- B4-2 `models`, `onboard` answer "Operation complete": router:2230; the set at router:576-586 has neither; no branch for either.
- B4-3 opportunities.md names absent things: cmd/opportunities.md:101, :129, :136, :158 (`data_room`), :157 (`bank`), :128 (flags); scripts/mindrian-tools.cjs:218-221, :239; opportunity-ops.cjs:744, :1355 have no caller.
- B4-4 organize redirect: cmd/organize.md:72; cmd/rooms.md:646-666; router:355-363.
- B4-5 `meeting pipeline`: router:1916-1930; references/pipeline/index.md is absent.
- B4-6 "Reasoning filed": router:1391; reasoning-ops.cjs:451-460.
- B4-7 mos-reason paths and `/mos:feynman`: confirmed (:83, :160, :169); commands/feynman.md is absent.
- B4-8 mos.md shell block: cmd/mos.md:64, :78-91.
- B4-9 publish with no approval: cmd/publish.md:96-116, :146, :230.
- B4-10 new-project: confirmed (:218-220); :265-301 not opened.
- B4-11 pipeline Brain names: cmd/pipeline.md:86; lib/brain/chain-recommender.cjs:428.
- B4-12 alias removal versions: three files :24; scripts/soft-alias-runner.cjs:56.
- B5-1 the weakest job runs radar: data/publish-needs.json:36-38; cmd/radar.md:4, :50; router:1961.
- B5-2 rs-explain: NOT REVIEWED here (see EXAM-GOLDFISH-boundaries.md).
- B5-3 /mos:skill writes the plugin tree: scripts/build-new-surface.cjs:462, :741; cmd/skill.md:88, :110.
- B5-4 false completion and pipeline step: confirmed at 8 lines: router:1595, 1612, 1642, 1658, 1660, 1668, 2228, 2230. Note: router:2223-2227 records a ruling that :2228 is not a false claim.
- B5-5 rs-fetch: confirmed for scripts/rs-fetch-command.cjs:137 only.
- B5-6 score-innovation computes nothing: cmd/score-innovation.md:20 against :77.
- B5-7 `$0` plugin root: cmd/scout.md:101; cmd/scheduled-tasks.md:269; cmd/rooms.md:199. Failure at run time: CANNOT DECIDE BY READING.
- B5-8 scientific-roadmap refuses: cmd/scientific-roadmap.md:113, :138; sr-steps.cjs:40; no references/methodology/scientific-roadmap.md.
- B5-9 rooms close registry: cmd/rooms.md:368-375, :250.
- B5-10 legacy paths: confirmed for cmd/room.md:504, :589.
- B5-11 setup: NOT CHECKED.
- B5-12 Desktop claims: confirmed for research.md:578-581, skill.md:114, scheduled-tasks.md:292.
- scheduled-tasks registers no task: confirmed in the file (cmd/scheduled-tasks.md:53, :292); repository-wide search not done.
- B6-1 `/mos:validate-proposition`: the lines are confirmed (cmd/value-proposition.md:8, :82; data/command-registry.json:3493); "does not resolve" CANNOT BE DECIDED BY READING. The examiner omitted cmd/value-proposition.md:2-7, which records the split as intended, and lib/core/feyminto/capability.cjs:76.
- B6-2 whitespace privacy line: cmd/whitespace.md:447, :527.
- B6-3 methodology description: router:1572, :1595, :1642.
- B6-4 think-hats lens engine: cmd/think-hats.md:73, :85; lens-engine.cjs:294; no step calls it.
- B6-5 wiki save with no card: confirmed; the text is at cmd/wiki.md:100 (:99 is the port line).
- B6-6 visualize redirect: cmd/visualize.md:57-60; cmd/dashboard.md has 0 "mermaid".
- B6-7 real name: cmd/update.md:39.
- B6-8 trending-to-absurd tools: cmd/trending-to-absurd.md:38-42, :95, :116-119.
- B6-9 stale tool names: cmd/suggest-next.md:29-31.
- B6-10 `./room`: confirmed for suggest-next.md:68.
- B6-11 vault: the :155 text is confirmed; the :141 claim is NOT CONFIRMED (cmd/room.md:72 holds "Subcommand: view"; only the argument-hint at :5 omits it).
- B6-12 fireCascade on `update`: router:624, :1155-1157.
- B6-14 validate label: cmd/validate.md:25.
- B4-13, B5-13, B6-13 shape counts: not recounted in full; 18 samples agree.

## B. Sample (18 commands; fields 2, 3, 4, 10)

Confirmed with no correction: mullins, mos-reason, opportunities, qualify-opportunity, room, rooms (rooms.md:33-37 states the plain confirmations are intended), root-cause, scenario-plan, value-proposition, status (router:1073), suggest-next (router:1089-1096; sensors.cjs:466), structure-argument.

Corrections:
- persona: fields 2, 3, 10 confirmed; class PARTIAL holds. About 15 line cites are 1 too high. Field 4 is too strong: `quickLook` (persona-ops.cjs:1018-1041) returns hat texts and the artifact text; it computes no position.
- new-project: fields 3, 4 confirmed (router:1143; startup.cjs:11); field 2 not opened in full.
- research: `never-do add` has a chat path: research.md:416 (`pending` returns `never_do_gate`).
- scientific-roadmap: field 3 is wrong: stage `path-enumeration` F.4 (:17-19) has no card and no section in the body.
- think-hats and trending-to-absurd: field 10, see C.

Where the method text lives (sampled methodologies):
- Command file only: mos-reason (:274-397; no reference file).
- Command file and reference: mullins (:73-110; references/methodology/mullins-7-domains.md).
- Reference only: root-cause (reference :64-110), think-hats (:34-76), scenario-plan (:32-101).
- Split: structure-argument (Seed in command; 5 phases in reference :34-95); value-proposition (gate order and pass marks in command :99-113; dimensions in reference).
- Other file: trending-to-absurd (references/methodology/explore-trends.md:35-71, title "Trending to the Absurd").
- Door code: persona hat texts (`buildHatDiscipline`, persona-ops.cjs:1021).
- Not in the plugin: scientific-roadmap (Theo only).

## C. Class and own_text changes

1. trending-to-absurd own_text NO to PARTLY (the command holds the act order; a shipped reference holds the 5 phases).
2. Batch 6 uses two values for one fact: think-hats PARTLY, user-needs and validate NO (all three: steps in reference, none in command). Use one value for all (ASSUMED for user-needs and validate; not sampled).
3. trending-to-absurd class NO ROUTE to REFERENCE-ONLY under another name: `analysis` `explore-trends` (router:392, :1673) already returns the same reference. Outcome: reuse the explore-trends recipe (Canon Part 7).
4. persona: keep PARTIAL; describe the route as "returns hat texts and the artifact", not "real quick look".
5. The class vocabulary is not uniform: batch 6 has 0 NOT FOR CHAT but 4 outcomes "not for the chat" (splash, stance, update, vault); batch 4 uses the class for the same case.

## D. Missed defects (sampled commands)

1. Dead name `/mos:reason`: cmd/mos-reason.md:2 is `name: mos-reason`; registry:1959 is `/mos:mos-reason`; commands/reason.md is absent. cmd/mos-reason.md:77 and cmd/status.md:100, :114 send the person to `/mos:reason`. Run-time resolution UNVERIFIED.
2. router:1305 says "All perspectives analyzed" after `quickLook`, which analyzes nothing. router:1096 says "Framework recommendation provided" after an echo.
3. `generate-personas` preview writes `personas/` (persona-ops.cjs:494-501) with `roomDir` (router:1270), with no card and without `resolveWriteTargetOrRefusal` that `file-opportunity` uses (router:1205).
4. Connector `surface` conflicts not reported: think-hats F.1 against F.9 (:54, :7); root-cause F.2 against F.9 (:47, :7); scenario-plan F.2 against F.5 (:47, :7).
5. value-proposition identifiers differ across data files: data/help-groups.json:83 against command-registry.json:3493.

## Error rate

Claims checked: 109. Wrong or partly wrong: 7 (6 percent). 4 change a conclusion (vault.md:141; scientific-roadmap field 3; persona field 4; trending-to-absurd own_text). 3 are citation errors.

## Report fields

- STATUS: PARTIAL
- UNVERIFIED: B5-2 (out of scope); B5-11; the full shape counts; cmd/new-project.md:265-301; cmd/rs-fetch.md; cmd/reanalyze.md; lib/wiki/wiki-server.cjs save path; run-time resolution of `/mos:validate-proposition` and `/mos:reason`; all run-time behaviour.
- RISKS: the sample is 18 of 56 sections; the other 38 can hold errors of the same kinds.
- NEXT: correct the 4 conclusion-level errors in the batch files and set one rule for own_text and for the NOT FOR CHAT class before the merge.
