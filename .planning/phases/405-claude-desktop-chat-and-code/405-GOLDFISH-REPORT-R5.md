---
phase: 405
round: 5 (narrow)
target: 405-DESIGN.md r5.1
reviewers:
  codebase_details: completed (2 Blocker, 5 Major, 13 Minor) - 405-GOLDFISH-R5-codebase-details.md
  implementation_readiness: completed (0 Blocker, 12 Major, 11 Minor; slices not ready for thin plans) - 405-GOLDFISH-R5-implementation-readiness.md
also_applied:
  - slice 0 planner gaps G1, G3, G4, G5, G7, G8, G9, G12, G13, G17, G18 (HANDOFF-2026-11-27-overnight-run.md)
  - Phase 402 review: 402-GOLDFISH-R1-design B1, 402-GOLDFISH-R1-codebase-details M1 (X1)
  - Phase 404 review: 404-GOLDFISH-R1-zoom-out B1, M1 (X2); 404-GOLDFISH-R1-design B1, M1, M3 (X3); 404-GOLDFISH-R1-codebase-details B1, B2, M1 (X4)
raw_counts: {blocker: 2, major: 17, minor: 24}
merged_counts: {blocker: 2, major: 10}
outcomes_round_5: {FIXED: 12, CONTESTED: 0, OWNER: 0}
outcomes_cross_phase: {FIXED: 3 (X1, X2, X4), FIXED with 2 OWNER parts: 1 (X3)}
owner_items_new: 2 (O13, O14)
result: 405-DESIGN.md r5.2 (r5.1 kept as 405-DESIGN-r5.1.md)
clean_round: false
next: one narrow confirmation pass (sections listed at the end); the owner answers O13 and O14 before slice 13 is planned
---

# 405 Goldfish round 5: resolution

Each reviewer claim was read in the code before the design changed. No reviewer claim was found wrong. The facts are in 405-RESEARCH.md section 9.

## Blockers

| Id | Source ids | Finding | Outcome | Where in r5.2 |
|---|---|---|---|---|
| R5B1 | CD5-B1, IR5-M8 | `content[0].text` is the JSON payload (gate.cjs:79-83) and 43 test files parse it; a text line after it breaks them; the result shape was not exact | FIXED | 3.12.1 "Result shape": `content[0]` stays JSON, the plain answer is `content[1]`, `structuredContent` is the payload; one helper `cardResponse`; exact payload of gate_render, framework_play and suggest_next; G-1 and G-11 corrected |
| R5B2 | CD5-B2, IR5-M2 | room_bind never calls `resolveMcpWriteRoom` (tool-router.cjs:2304-2391); the wrapper would check the wrong room | FIXED | 3.2 "room_bind": it checks the target directory before `addSessionRoom` on the explicit and the cwd leg; refusal shape; a cwd bind stores the registry slug |

## Majors

| Id | Source ids | Finding | Outcome | Where in r5.2 |
|---|---|---|---|---|
| R5M1 | CD5-M1, IR5-M7 | slice 4b adds `gate_click` but owned no count move; test-270 (:535), test-400-job-sentences (:223) and r4.1 AC4.5 break there | FIXED | 3.12.3 "Tool counts per slice" (4b: 76 to 77; 13: 77 to 79; deltas for the census); AC4b.7, AC13.5; file table 4b and 13; Part 11 line names three tools |
| R5M2 | CD5-M2, IR5-M9 | AC13.1 said `hitl_shape: none` | FIXED | AC13.1 says F.2 |
| R5M3 | CD5-M3, IR5-M5 | `gate_click` had no exported gate_answer path, no verdict, no `card_pending` rule; a second click replays, it is not refused | FIXED | 3.5 "gate_click contract": exported `ratifyGate`; `verdict` required with the view's rule; `isAttestedRoute`; a second click is a replay with `card_used: true` and no write; AC4b.6 |
| R5M4 | CD5-M4, IR5-M6 | the model can read `card_key`; mint, store and superseded were not defined | FIXED | 3.5 "card_key life" (one key per render, counter on the ledger entry, superseded = not the latest) and "What the click proves" (`card_key` is not a secret; the human proof rests on SP6c only); G-6, G-8, R26 |
| R5M5 | CD5-M5, IR5-M3 | finder source (b) cannot be computed (session-binding.cjs:11 holds slugs only) | FIXED | 3.2b: the source is removed; the rooms-home source covers the case and reuses `listRoomRoots` |
| R5M6 | IR5-M1, CD5-m10 | readiness ran and minted a recovery gate (session-room.cjs:333-338) before the registry check | FIXED | 3.2 "Where it runs": the registry check runs on the read-only resolver result, before `resolveMcpWriteRoom`; AC2.1 row |
| R5M7 | IR5-M4 | "show a minted gate by id" had no input and no refusals; the snapshot statement was wrong | FIXED | 3.5 `show_gate_id` (optional input, `options` becomes optional with `options_required`, four refusals); section 7 "Wire snapshot changes per slice" |
| R5M8 | IR5-M10 | player controls, store key, TTL and limits not defined | FIXED | 3.12.3 "C2 contract" (rewritten; see X2 and X3) |
| R5M9 | IR5-M11 | F.1 parity against the one-move card; no slice for the suggest_next declaration change | FIXED | 3.12.2 parity rule (C3 is a subset view, not a fourth renderer); 3.12.3 C3; AC14.1 |
| R5M10 | IR5-M12 | `mos_meta`: creator, missing table, version source, message, "meets" | FIXED | 3.11 (migration module creates it; missing table = no floor and no UPSERT; `readRepoVersion`; verbatim message; "fails the floor") |

## Minors

| Id | Outcome | Where |
|---|---|---|
| CD5-m1 | FIXED | 3.5: `routeOf` unchanged with two values; `gate_click` sets `app_click` outside it; the old name `app_nonce` is written |
| CD5-m2 | FIXED | 3.12.2: gate-render.cjs:48-50 names the dispatcher too |
| CD5-m3 | FIXED | 3.12.2: seven `select_mode` sites listed |
| CD5-m4 | FIXED | 3.12.2: eleven functions; F.7 without `signals` and the `{error}` case in `toShapeV2` |
| CD5-m5 | FIXED | 3.12.2 "App rung": return field `app`; the capability declaration is new (GUESS on the constructor option) |
| CD5-m6 | FIXED | file table 12: decision.html under Modify |
| CD5-m7 | FIXED | G-12: `loadTemplate(filename, {inlineSdk: true})` and the global the identity script reads |
| CD5-m8 | FIXED | 3.11: lines :374-414; a newer room skips the chain, `installChangeLog` and the stamp |
| CD5-m9 | FIXED | 3.11: `assertWriteFloor` in the node children (graph-catchup.cjs, memory-lifecycle.cjs, stamp-artifact-write.cjs), not in the bash files |
| CD5-m10 | FIXED | merged in R5M6 |
| CD5-m11 | FIXED | 3.2b: `listRoomRoots`, no second walker, the cascade-rooms-module pattern |
| CD5-m12 | FIXED | AC12.0 adds `select`; AC14.1 adds the shape change |
| CD5-m13 | FIXED | 3.5 minter list re-read (chain.cjs:635; one recovery-card minter; startup-operations.cjs:29 and :40); 3.2 line range :323-372 |
| IR5-N1 | FIXED, one GUESS left | 3.2: third text for a folder with room.db and no `.room-root`; `route_back` rule. GUESS: the repair command for a missing marker; the slice 2 planner names it |
| IR5-N2 | FIXED | 3.2b: `fix({chosen})`, the doctor fix flow, the hook requires lib/core only |
| IR5-N3 | FIXED | 3.12.2 table: `ambiguous`, `approveLabel` rule, F.6 and F.7 single, `closed_vocab`, `signals` empty, `verb_ids` is an input |
| IR5-N4 | FIXED | 3.12.2: `normalizeCard` keeps v1; `normalizeCardV2`; F.9 order of `chosen` |
| IR5-N5 | FIXED | file table 12 |
| IR5-N6 | FIXED | G-12 (bundle path, `connect()` change), G-14 (hash of the `loadTemplate` output; what the old URI serves) |
| IR5-N7 | FIXED | AC12.6, AC12.7 |
| IR5-N8 | FIXED | AC4b.6 asserts `visibility`; SP6c is the proof |
| IR5-N9 | FIXED | LIVE legs: Code tab first, then the chat |
| IR5-N10 | FIXED | section 9: a test file for each named AC |
| IR5-N11 | FIXED | 3.12.4 F7: key `glossary` |

## Slice 0 planner gaps

| Gap | Outcome | Where |
|---|---|---|
| G1 package names | FIXED | 6 probe: `@modelcontextprotocol/server`, `core`, `client` 2.1.0 and `ext-apps` 2.0.3; no `sdk` package exists in the repo |
| G3, G4 prune rules | FIXED | 6 "Planner gaps folded in": the closure rule, the sqlite-vec rule with integrity check, two sets of numbers |
| G5 real server not on Desktop in slice 0 | FIXED | 6: stated, with the reason; new offline task 0.1b; risk R28; first Desktop start in slice 5a LIVE |
| G7 manifest facts | FIXED | 3.7 (`description`, one `server` object); SP7e expected B |
| G8 | FIXED | 6 `s1_where` prints the value of CLAUDE_CODE_ENTRYPOINT |
| G9 | FIXED | 6: the four-part pass rule of SP2b |
| G12 | FIXED | 6 `s1_card`: the inlined pinned client bundle |
| G13 | FIXED | new leg SP7i |
| G17 | FIXED | 6: owner lines outside the repo; facts only in 405-SPIKES.md; the scan; slice 0 row of section 7 |
| G18 | FIXED | 6: 61 steps, 2 to 3 hours, the session may split after Part C or after SP6 |
| SP9 mark wording | FIXED | 6 and 3.13: per-tool `_meta["anthropic/alwaysLoad"]: true`, no server-level key |

## Cross-phase findings

| Id | Source | Outcome | Where |
|---|---|---|---|
| X1 | 402 design B1, 402 codebase-details M1 | FIXED | new leg SP6h (a view call to an app-only tool with deferral on, marked against unmarked); 3.12.3 counts per slice; 3.13 "What 405 gives 402" (class of the three tools for the hot list) |
| X2 | 404 zoom-out B1, M1 | FIXED in the contract; the place of the rows is O13 | 3.12.3: four moment kinds (step F.2, basket F.8, choice F.1, return F.1), the answer through `player_step` `answer` or form 2, `flow`, `source` and `notices` at birth in slice 13 (404 slice S4 is not needed), one planner file that 404 extends; F.3, F.5 and F.4 removed from the player |
| X3 (1) | 404 design B1 | OWNER (O13) | 3.12.3 "Owner item O13": both options compared with code evidence; the design carries option A |
| X3 (2) | 404 design M1 | FIXED | 3.12.3 "The step record": `{n, of, id, title, body, ends_with?, done_when?}`, same keys on every route; `zones` is not the carrier |
| X3 (3) | 404 design M3 | FIXED (label and checks); OWNER (O14) for a server-side read | 3.12.3 "What the card may claim" |
| X4 | 404 codebase-details B1, B2, M1 | FIXED; one recorded gap | 3.12.2 rules T-step and P, the F.8 id fold; AC12.0, AC12.0d. Gap: a CLI caller of `renderShapeF8` without v2 keeps one page (R30); owner: the phase that moves that caller (404, 400.2.1) |

## Open owner items

| Id | Question | Recommendation |
|---|---|---|
| O13 | When a method in the chat asks the person to pick steps (a basket), to choose one of two steps, or to go back or go on: should the pick happen inside the method card itself, or on a separate decision card? | Inside the method card. One card runs the whole method, it needs no room and writes nothing, and it matches the terminal. The separate decision card would save a decision record in the room for every pick and needs the assistant to take a turn between the two cards. |
| O14 | Should the method card fetch the steps from Theo itself (it would send only the method name), so that it can truly say "from Theo"? Today the assistant copies the steps into the card. | Not in 405. Keep the label "Steps relayed by the assistant from Theo" and the server checks. A direct fetch gives the one-click extension a network route to a Theo server, which the program review decided against; decide it with the 404 rollout. |
| O11 | unchanged from round 4 (remote route for ChatGPT web and mobile) | Not in 405. |

## Plan follow-ups (the plans were written against r5.1; the design lane does not edit them)

405-00a-PLAN.md:
1. Task 2 (probe kit), `s1_card` and its tools: add a second app-only tool `s1_click_hot` with `_meta["anthropic/alwaysLoad"]: true` and a second button on the card; `s1_click` keeps no mark (leg SP6h).
2. Task 2, `s1_where`: add `rooms_home: {set, hash, exists}` read from the env variable `MINDRIAN_ROOMS_HOME`; the probe manifest that build-kit writes gains `user_config.rooms_home` (type, title, description) and the server env mapping (leg SP7i).
3. Task 3 (payload measure): add step 0.1b: start the real server entry from the staged payload over stdio with a temp HOME, complete the handshake, record the tool count; a failure is a finding, not a stop.
4. Task 3 Step 3 (405-SPIKES.md): 32 verdict rows (add SP7i and SP6h); the frontmatter names design r5.2; the pre-commit scan also looks for `C:\Users\`.
If the executor has passed these tasks, one small add-on plan (405-00c) carries items 1 to 4.

405-00b-PLAN.md:
1. Verdict rules table: SP2b uses the design rule of gap G9; remove "(planner rule, confirm)" and the NEXT line about it.
2. Verdict rules table: add SP7i (A or B) and SP6h (A, B or NOT TESTABLE, chat and Code tab).
3. Owner steps: one step for SP7i in Part B (pick a folder in the install dialog, then call `s1_where`); two steps for SP6h (Part C Code tab and Part E chat: click both buttons with the dummies on). The step count rises from 61 to about 65; the time stays 2 to 3 hours.
4. Counts: 32 legs (31 required plus the optional ChatGPT leg).

For other phases (not 405 files):
- 402: pin the tool count as "the 405 value at the start of group B" (77 after slice 4b, 79 after slice 13); mark `gate_click` and `player_step` hot until SP6h = A.
- 404: slice S4 is not needed (inputs at birth in 405 slice 13); slice S1 extends lib/core/framework-recipe/plan.cjs if 405 slice 13 created it; AC5 compares the answer payload `{gate_id, chosen, verdict}` only for gate moments (a player moment answers with `{card_key, chosen}`); the step record keys are those of 405 3.12.3; owner item O1 of 404 is replaced by 405 item O13.

## Sections for the confirmation pass

One narrow pass, two roles (codebase details, implementation readiness): 3.2 (order of checks, room_bind); 3.5 (gate_click contract, card_key life, what the click proves, `show_gate_id`); 3.12.1 (result shape); 3.12.2 (rules T-step and P, the F.8 id fold, the app rung); 3.12.3 (C2 contract, counts per slice); section 6 (legs SP6h and SP7i, gaps); the rows of slices 4b and 13.
