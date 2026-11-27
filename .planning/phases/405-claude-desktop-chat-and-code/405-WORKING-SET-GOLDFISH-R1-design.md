---
kind: goldfish report
scope: working-set design
round: 1
role: architecture and design critic, model fable
target: 405-WORKING-SET-DESIGN.md r1 (WSD)
date: 2026-11-27
result: 3 Blockers, 8 Majors, 5 Minors
---

# Working-set design, Goldfish round 1: design

Short names: R/ = references/methodology/, C/ = commands/, P/ = .planning/phases/.

## Blocker

**B1, section b.1 and c (OR-31 "one loader").** In the Desktop chat the code loader does not run. The model reads the method file and builds the step records itself. For 29 methods this is a second loader with no test. Evidence: P/404-theo-recipes/404-DESIGN.md:325-326 ("Larry reads the own text file", "Larry builds the `framework_play` form 1 input"); WSD:106 states "no second loader". The recipe table test checks the code path only. Fix: the server compares the `steps` of a `plugin_reference` play with `readOwnText` of the row file and refuses on a difference.

**B2, section c (OR-31, OR-37).** Step 1 can pass with no Larry in the run. Its evidence is a scripted shim walk, which WSD:199 calls code. This is weaker than 404 AC17 LIVE (404-DESIGN.md:504). Step 2 names no recorded evidence for the chat. Rung 0 is placed in Cut 2 (WSD:377), but its checks need `OWN_TEXT_LABEL` (404 S1, Cut 4; 404-DESIGN.md:470) and "the skill it names" needs a working skill that the ladder permits only after rung 0. Fix: define step 1 as a live session trace scored by `checkTrace`, name the chat evidence artifact, and split rung 0 into a Cut 2 part and a Cut 4 part.

**B3, section f (OR-38).** The design does not place the closing stage. Its inputs stop at OR-37 (WSD:9); the text has 0 mentions of OR-38; the plan rows of f.2 add none; Cut 4 stays the last cut (401-405-E2E-PLAN.md:54, :69). Fix: add the closing stage as a named cut gate after 405.1 with the harness check of 405-LARRY-EXAM.md section 10.4.

## Major

**M1, section a.2 and b.1 ("AS-IS: 20" is false; silent losses).** Five files were parsed by hand with the 404 rule.
- R/root-cause.md: Phase 2 (:83-89) says "execute the chosen method"; the 5 methods are at :34-62, outside `## Phases`. The card has no method text.
- R/value-proposition.md: the score model is at :36-133, outside the section; the stops are prose (:144, :150, :156), so a straight list continues after a failed gate; the persona line :168 joins the Phase 5 body.
- R/grade.md: the 6 components are at :43-93; Phase 2 (:124-126) refers to them. The title cut removes "(silent)" (:113), so a silent room read becomes a step for the person.
- R/think-hats.md: the 6 hats are one list in one phase (:57-66). A flow control addresses step positions (404-DESIGN.md:181), so "basket of 6" needs 6 headings: this is EDIT.
- R/scenario-plan.md: 7 records, correct; Larry directions are in the body (:41).
- R/diagnose.md is AS-IS in a.2 but has an edit in b.1 (WSD:65, :128).
The keys agree with 3.12.3 except `of`, which is result only (405-DESIGN.md:401; 404 AC1 at :487). Fix: add contract point 6 (a phase body may not depend on text outside the section) and count the AS-IS rows again.

**M2, section e.2.** `visibility: hidden` has no reader. Each consumer tests the literal `admin`: lib/workflow/f-selector-ranker.cjs:996, lib/core/feyminto/next-move.cjs:467, scripts/check-help-coverage.cjs:139-150. The last one fails when a non-admin command leaves data/help-groups.json. Fix: list each `visibility` consumer and add one shared predicate with a test.

**M3, section b.3 and f.1 (order).** WS-1 hide is in Cut 3 and needs "not in `framework_index`" (WSD:259). That generator change is X9 in Cut 4 (WSD:379). X9 is also "before plan 404.1", but the pilot root-cause loses to causal now (data/command-registry.json:3692-3695), before 404 S7. Fix: move X9 to the start of Cut 3, before WS-1 and before 404 S5.

**M4, section b.3 (selection).** Claim verified for 3 of 10: Root Cause Analysis (registry :3692-3695), Six Thinking Hats (:3679-3684), PWS Value Proposition (:3688-3691); the resolver takes `cmds[0]` (lib/workflow/command-resolver.cjs:433). Recipe-first order is not a second run-time path. But the advisor path can put another command first (command-resolver.cjs:334-357, :429-433), and the proposed test uses empty options. The index is built from `frameworks:` lists, not from `connector.framework` (scripts/build-command-registry.cjs:427-431; C/root-cause.md:25 lists "Systems Thinking"). Fix: test with the advisor on, and state that a relabel edits both keys.

**M5, section e.3 (OR-36 d).** R36 removes present and publish in Cut 3 and points to deck. Deck cannot run until Cut 4 (WSD:378-379). For one cut the presentation views and the publish step have no reachable owner. For the terminal, the design names a trigger for export, snapshot and the browser shell, but not the text that tells Larry the script and its arguments after the command body becomes one line (WSD:258, :298). Fix: move present and publish with the deck repair, and name the carrier of each procedure.

**M6, section e.5 (OR-34 and OR-35 guard).** Two folds drop parts for a person with no owner item. trending-to-absurd: the roadmap stage (C/trending-to-absurd.md:143) is marked lost (WSD:311); the Act 0 gate (:86) and the Act 2 gate (:127) have no outcome. new-project: the git and GitHub setup (C/new-project.md:547-616) and the file browser step (:493) are not in the "Lost" cell; the headings of C/ignite.md hold neither. Fix: add both as owner items or carry the parts.

**M7, section a.2 against 405-MCP-PARITY-DESIGN.md.** The parity design holds think-hats and dominant-designs as `terminal_only`, find-bottlenecks as a pointer, grade as owner item O-P3 (:576-580). WSD a.2 puts them in the chat cut. The parity design also says each of the 29 has a chat run with P4 after slice 13 (:585); WSD:382 says Cut 4 and later. Fix: add one reconciliation table and one rule for the P4 route against the ladder.

**M8, section e.8.** The pin list misses most name sites. 38 files under lib/ name the removed commands (for example lib/core/refusal-messaging.cjs, lib/core/state-aware-router.cjs, lib/memory/sessionstart-banner-formatter.cjs), and output-styles/destijl.md:49-52 tells Larry to name /mos:status, /mos:room and /mos:wiki. Fix: generate the list by grep in the R36 plan and add a lint that fails on a removed name.

## Minor

- m1 (e.5): the deep-grade evidence is wrong. `--full` is one agent per section (C/grade.md:100-104). deep-grade is one agent per component with one calibration (C/deep-grade.md:88-123). The calibrated path is at C/grade.md:90-93. Cite that section.
- m2 (a.0): WSD:32 says 405-LARRY-EXAM.md does not exist. It exists. Bind rung 0 to its sections.
- m3 (b.3): the local leg returns a command name with no resolver call. Add a test that no hidden, removed or folded name is in data/section-command-relevance.json.
- m4 (e.5): hat-briefing Step 4 (C/hat-briefing.md:138-155) has no outcome. Add it to the row.
- m5 (f.1): the Cut 3 sweeps X4 and X5 edit bodies that plan 404.1 replaces with thin bodies. Exclude the 29 recipe commands from the sweeps.

Attack 7 result: no duplicate slice was found. X1, X3, X6 and X10 are cited, not rebuilt. The conflict is M7.

## Report fields

- STATUS: DONE
- VERIFIED (read): the 5 reference files; command-resolver.cjs:290-471; the registry index rows; build-command-registry.cjs:357-475; the `visibility` consumers; the headings of 8 command files; 404-DESIGN.md 3.3, 3.3a, 3.8, sections 5 to 7 and 10; 405-DESIGN.md 3.12.3 step record; parity design section 8; 405-CONTEXT.md OR-30 to OR-38.
- UNVERIFIED: no command or test run; 401-DESIGN.md slice 5 located only; the bodies of ignite, explore-trends and think-hats read at heading level; the scripts publish-ops, room-question and generate-presentation not read; the count of 38 files includes test files.
- RISKS: B1 can let 29 chat methods play text that no test saw. M2 and M3 can break the registry build in Cut 3. M5 can leave a person with no way to present or publish for one cut.
- NEXT: resolve B1 to B3, then send M6 to the owner as two new owner items.
