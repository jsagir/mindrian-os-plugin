---
kind: goldfish report
phase: 403
round: 1
role: simplicity and scope (egm zoom-out), model fable
target: 403-DESIGN.md r1
date: 2026-11-27
result: 0 Blockers, 5 Majors, 10 Minors
---

# 403 Goldfish round 1: zoom-out

## Major

**M1. Sections 3.1, 8 risk 1, O2.** The saving per spawn ([measured on the owner's machine; not recorded]) is not safe. R-10 gives [measured on the owner's machine; not recorded] for the user CLAUDE.md and [measured on the owner's machine; not recorded] for MEMORY.md; MEMORY.md is a share of the figure (share: [measured on the owner's machine; not recorded]). The doc does not say that `omitClaudeMd` removes MEMORY.md (R-2). On a P2 fail the design only records "a known limit"; the measured saving is then only the user CLAUDE.md ([measured on the owner's machine; not recorded]) per spawn plus the room CLAUDE.md. Fix: make P2 record the bytes removed per spawn, and state the saving of A2 and A3 as two cases (MEMORY.md removed, MEMORY.md kept).

**M2. Sections 4, 5 (A3), O2.** The largest measured gain (16 to 28 spawns per persona deep run, plus investor and grading) is the last and optional slice of Plan A. A3 waits for 400.2.1, but only persona-analyst.md has that dependency (resolution-6, R-14). Fix: split A3 into A3a (investor, grading; gate O2 only) and A3b (persona-analyst; gate O2 and 400.2.1).

**M3. Sections 3.4, 3.5, 5 (B2 to B5), O3.** Plan B has no measured saving. It adds 1 agent, 1 skill, 1 module, 1 door, 3 data files and 5 test files, and 2 to 4 KB per lens per round to the main context (4 lenses, 5 rounds: up to 80 KB, GUESS from 3.4). B1 to B4 can ship before O3 has an answer, so the loop can ship with no caller, which Part 11 forbids. Fix: make "O3 answered" the gate of B2, and merge B5 into B4 so the skill ships only with its adopter.

**M4. Section O3, R-7.** The loop rules (fixed, contested, reopen, 2 clean rounds) need an author that changes the target between rounds. The design does not show that /mos:grade-grant has a fix step between rounds; without it, rounds 2 to 5 read the same text and add cost only. Fix: state the fix step of the first adopter, or name an adopter that edits its target (for example a design or artifact review).

**M5. Sections 1, 2, 3.3 against ROADMAP.md:4469.** Three goal items have no slice: (a) "tools limits on plugin agents": AC-A4 says the tools lists do not change, and no text says why no limit is needed; (b) "one lens-worker with modes (evaluator, fetcher)": the design delivers `framework-step` and `review`, neither named mode; (c) "read-only reviewers": persona-analyst keeps Write and web tools. Items (b) and (c) depend on O1 and O2; item (a) has no owner item. Fix: add one goal-coverage table that maps each ROADMAP clause to a slice, an owner item or a stated drop with its reason.

## Minor

- m1 (3.3, 3.6): the `framework-step` mode has no caller in 403; 404 has a no-agent path (OR-13). Ship 403-DESIGN-CONTRACT.md in B1 and move the mode body and its tests to 404 pilot 1.
- m2 (3.1): leg P4 decides nothing (3.4 makes the door synthesizer the default whatever P4 shows). Cut P4 and the sentence "P4 decides the synthesizer form".
- m3 (3.1): leg P3 proves the F1 rule for agents, which is 401 scope; the chosen key position is safe in both cases (R-3). Move P3 to the 401 F1 plan or cut it.
- m4 (3.2, 3.3): S7 of tests/test-400-job-sentences.cjs is re-pinned 3 times (F1, A2, B1). Let the 401 F1 re-pin add the allowed-key set and a count constant once, so 403 changes data only.
- m5 (3.2): data/agent-isolation.json is a new schema for one list of 8 names. Keep the list as a constant in the test (the `APPLIED_TOOLS` precedent) until a second reader exists.
- m6 (3.3): data/lens-modes.json plus a schema plus 4 lens rows serve 1 adopter. Start with 2 lens rows and no separate schema file.
- m7 (3.5): the card "choose the lenses" is skipped when the caller passes the lenses, and the only caller passes them. Cut that card from B4.
- m8 (3.5): the F.1 option "run a final reader" has no slice. Remove it or map it to the `comprehension` lens.
- m9 (3.4): `stop_churn`, the `status` verb and the hierarchical note have no adopter evidence. Keep the cap of 5 rounds and 2 clean rounds; defer the churn stop.
- m10 (5, 7): B2 and B3 are one unit (pure rules and their only caller). Merge them.

Scope in other phases: P3 and the S7 mechanism (401); persona-analyst (400.2.1); `framework-step` body (404); shape fixtures depend on 405 slice 12 (correctly gated).

## Report fields

- STATUS: DONE
- VERIFIED: 403-DESIGN.md, 403-CONTEXT.md, 403-RESEARCH.md (R-1 to R-16), the 403 rows of 401-405-E2E-PLAN.md and 401-405-PROGRAM.md, the zoom-out standard; no review-loop module, skill or door exists in lib/core, scripts or skills; lib/core/synthesizers/tension-map.cjs exists.
- UNVERIFIED: commands/grade-grant.md was not read (M4 ASSUMED from R-7); no test or probe was run; the 80 KB figure in M3 is a GUESS; ROADMAP.md:4469 read only as quoted in 403-CONTEXT.md.
- RISKS: if P2 fails, Plan A delivers independence but little byte saving; if O3 stays open, Plan B ships a surface with no caller.
- NEXT: resolve M1 to M5 in r2, then send O1, O2, O3 with the goal-coverage table to the owner.
