# Theo readers in the plugin: design revision 5 (Elephant, amend after P0)

Date: 2026-12-12. Role: Elephant, revision 4. Base: DESIGN-r3.md, copied and edited (no redesign). Inputs: REVIEW-ROUND3-DESIGN.md, REVIEW-ROUND3-READINESS.md (binding), REVIEW-R3-A.md and REVIEW-R3-READINESS-agent.md (full texts), REVIEW-ROUND1.md, THEO-CONTEXT-NEW-TOOLS.md.
Scope: give Theo's method material (recipes, biases, sourced claims, the vocabulary snapshot) a reader in MindrianOS-Plugin; give Desktop chat the nearest behaviour through the theo-context connector; first, clean the command registry. Additive only.
Marks: PROVEN = read in the file at the cited line on 2026-12-12, or measured with a read-only node one-liner on a scratch copy. ASSUMED = not read or not run. Lines are for plugin main at c88c62a07 (the beta.103 cut commit; the release script still runs; another agent commits there). Re-read every cited line before each plan.
Paths: `P/` = /home/jsagi/dev/MindrianOS-Plugin/. `T/` = /home/jsagi/Theo/src/mcp/content/. `TC@3ff97a0` = /home/jsagi/dev/theo-context at 3ff97a0. `L5x:n` = Theo phase 5x MOS-LEARNING.md line n.
This file is self-contained. Section numbers are those of r3; Section 0 and Section 28 are new.
r5 (2026-12-12, Elephant amend): edited in place from r4 after the P0 spike (/home/jsagi/release-logs/theo-readers-p0/P0-REPORT.md) and the owner card of 2026-12-12 (choice "Ready-to-say lines (Recommended)"). Section numbers are unchanged. Re-run evidence: /home/jsagi/release-logs/theo-readers-p0-r5/REPORT.md.

## r5 changes

| Id | Change (short) | Why | Sections |
|---|---|---|---|
| R5-1 | `method_context` carries `say`: an ordered list of finished sentences that code composes from Theo strings and the Section 16 words. Larry says them as given and may add his own sentence before or after a line | P0 cases A and B failed on verbatim only: the model reworded the step title (R1) and cut or dropped the source phrases (R3). Owner card 2026-12-12 | 1, 10, 11.1, 11.6 (new), 15 |
| R5-2 | `source_words`, `recipe_ref_words`, `watch`, `more_watch`, `counters` and `claim` are no longer keys: their text lives only in `say` lines. `Step.methods` holds names only. `other_options` holds `{framework, recipe, step}` | One place for every voiced string; the duplicate text cost bytes | 11.1, 11.4 |
| R5-3 | HOW_TO and HOW_TO_SHORT rewritten around `say`; the "status is not served" sentence moves into a fixed `say` line | Owner wording "say these lines as given; you may add your own sentence before or after" | 11.5, 15 |
| R5-4 | Recipe status `approved` maps to "its wording approved by the PwS owner"; any other value or null to "its wording not yet approved by the PwS owner". The row "confirmed" is removed. No recipe phrase says "reviewed" | P0: all 3 live recipes read `approved`, which had no row, so each read "not yet reviewed". `approved` means the owner approved the recipe text as written (Theo 54-CONTEXT D-04 `owner_wording_approved_at`; L54:16; 55-CONTEXT OR-55-2); it says nothing about the methods inside, which keep their own tier words | 16 |
| R5-5 | Byte caps: 1,700 B with HOW_TO (kept), 1,434 B with HOW_TO_SHORT (was 1,455), 6,500 B full (kept). Drop order for `next_step` starts with `other_options`, last first | P0: framework view 1,728 B, over 1,700 B, with nothing left to drop. r5 measures 1,572 B for the same view; worst case on today's data 1,913 B with 2 options, 1,694 B with none | 11.4 |
| R5-6 | Rule 11.2 (2) matches the bias name against the shown step's `bias_countered` text, not `step_refs` | P0: `step_refs` hold the method's own step names ("Phase 3: MECE Decomposition", "Group the reasons under the answer"); 0 of 6 distinct values equal a recipe step title or step_id. `bias_countered` names the step's biases ("Human: Confirmation bias. Machine: ...") on all 18 steps | 11.2 |
| R5-7 | P4 tests: C2 goldens hold `say`; C6 new caps and drop order; C10 the new rule (2); C11 new texts and bytes; new C14 line composer; new C15 no voiced string outside `say` | Follows R5-1 to R5-6 | 21 P4 |
| R5-8 | P0 recorded as run; Section 20 gains step 6 (the r5 re-run of A and B) and its result; Section 26 items 1, 2, 3, 5, 16 marked with the P0 result | P0 evidence | 20, 22, 25, 26 |

## 0. Round-3 findings: where each is applied

D = REVIEW-ROUND3-DESIGN finding; F = REVIEW-ROUND3-READINESS finding; PP = its per-plan items; E = found by the Elephant while checking the code for this revision.

| Id | Fix (short) | Applied in |
|---|---|---|
| CTO R3-1, D1 | Split: phrase table under a voice heading in SKILL.md; connector steps in references/personality/theo-chat.md; pointer line under "## References" (machinery); K4 counts the steps as machinery | 14, 15, 21 P7 |
| CTO R3-2 | Two concurrent sessions may each offer once: accepted | 2, 6, 25, 27 |
| D2 | Chat trigger and goal source; bridged Desktop chat; "once" per server process | 14, 15 (theo-chat.md step 1), 16 items 7 and 8 |
| D3 | Option (i): after a failed offer attempt the fallback is built only from cache; at most 2 method reads per pull | 7 (census row, rule comment), 8 step 8, 9 (`cacheOnly`), 21 P3 R10, P6b T9 and T9b |
| D4 | job_id checked against JOB_VOCABULARY and the recipe's user_jobs; tool name: bare or `plugin_mos_` only | 6, 21 P6a T3 |
| D5 | Stop write failure modes; 8 MB tail, 256 KB per result; bash pre-check; real JSONL fixtures | 6, 20 step 3, 21 P6a, 25 |
| D6 | One meaning of census bound_ms; old row corrected | 7, 21 P6b, 23 H5 |
| D7 | Per-turn byte budget; full HOW_TO only on the offer and the first framework view per process | 10, 11.1, 11.4, 15, 21 P4 C6, C11, C12 |
| D8 | 5 context-layer utilities; jtbd_label and jtbd_summary move | 5g, 19, 21 PR |
| F1 | Persona drift NON_TOOL 53 to 60 (recomputed after the split); prose-budget sha re-base; pre-commit gate | 15, 21 P7 |
| F2 | Rulings record edited; test-399 counts; mirrors `--check`; checkpoint C2 | 19, 21 PR, 28 |
| F3 | EVENT_TYPES size pins 108 to 109 | 21 P6a |
| F4 | room.db path `<room>/.mindrian/room.db` | 22 |
| F5 | Reader skeleton and both re-exports move to P4 | 7, 21 P4, 28 |
| F6 | Wire-count tests: stub answers method tools at once; per-tool counts; H12 | 21 P5 |
| F7 | Pre-check without quotes; fixtures by `JSON.stringify` of real records | 6, 21 P6a T3, T3b |
| F8 | P0 stubs, tool set, quote check, plugin disable, case C resume; P8 step 11 daemon | 20, 22 step 11, 26 |
| PP P1 | Gate verdict worst-of; M6 depends on live user_jobs | 17, 21 P1 |
| PP P2 | B1 needs network: a C3 item | 21 P2, 28 |
| PP P6 | Empty list opens no door; `.abs_path`; hook require graph; one on-stop line; split P6a and P6b | 6, 21 P6a and P6b, 28 |
| PP other | Already-red tests listed; test-298 runs alone | 21 (wave note) |
| E1 | on-stop runs under `set -euo pipefail` (:22): a `tail \| grep -q` pipe can fail by SIGPIPE; use process substitution | 6, 21 P6a T3b |
| E2 | tests/test-3696-operation-doctrine.cjs D7h scans every references/personality file for a speech verb and a plugin tool id on one line; the new texts are written to give no hit | 15, 21 P7 K5 |
| E3 | turn-text `readTranscriptTail` has a fixed 2 MB window and no size argument; the offers module carries its own 8 MB read | 6, 24 |

Corrections to the reviews (the code wins):
1. F2 names "L1 count at :39". The count is in leg L0 (tests/test-399-job-labels.cjs:34-39); L1 checks accepted pairs. L0 also asserts that every `owner_direct` pair is on /mos:persona, so the two pairs cannot move there: they move to a new array (19).
2. F2 adds tests/test-4002-review-lists.cjs to the PR suite. It reads data/job-label-rulings.json (:234) but not `doubtful_existing`; it stays in the suite as a read check, with no expected change.
3. D1 gives 18.1 percent from file bytes. measureFile shares are body class bytes (body total 22,849 B today, not 25,173 file bytes). The conclusion holds: the connector steps as a machinery section in SKILL.md measure 17.7, over 15.
4. D7 says HOW_TO is 522 B on the wire. As a JSON string it is 524 B (the two quotes). Section 15 gives both counts (r4 text; r5 replaced it: 504 B text, 506 B JSON).
5. Readiness PP P6 says "one line fits". It fits (686 to 687 of 710, hook-adapter-audit.cjs:80), but the line must not be a `tail | grep -q` pipe under pipefail (E1).
6. D5 says "use an 8 MB tail". `readTranscriptTail` (turn-text.cjs:53, :59) cannot take a size; the module uses the card-before-answer-hook.cjs:102-120 idiom instead, and turn-text.cjs is not changed (E3).
7. F8 assumes a plugin-disable flag. `claude --help` lists none. P0 uses `--setting-sources project,local` so the user settings that enable the installed copy are not read (ASSUMED until P0 step 0).
8. Test counts at c88c62a07 (`grep -rl` over tests/): 40 files name larry-personality/SKILL.md (r3: 27), 34 name references/personality, 32 name on-stop (r3: 27).
9. F3: test-4002-rulings.cjs has the pin at :378 and the leg label at :349; both say 108.

## 1. Summary

**Terminal (CLI, Desktop Code tab).** The room's goal job is `compare-options`. Larry pulls `suggest_next`. The reply carries one new key, `method_context`, with a recipe offer: the recipe title, its purpose, the first step, and `say`, a short list of finished sentences composed in code (the recipe line, the step line, one line per method, at most one warning line, each with its source phrase), plus a fixed `how_to` text that tells the model to say those lines as given (r5). Larry says, in his own frame around the lines (lines from the r5 fixtures, Section 11.6):

> Your goal here is to compare options, and Theo has a recipe for that.
> Theo's Decision audit recipe, its wording approved by the PwS owner.
> Step 1: Recompute the starting case.
> Assumption Challenging: general method knowledge, no PwS passage yet.
> Watch for this: The criterion first appears after the experiment. To avoid it: Specify the metric and thresholds before collecting results. Basis: a source states this, not yet reviewed, from a single source row.
> So decide what the right partner looks like before you meet either one again.

At the end of that turn the Stop hook reads the transcript, finds the offer in the `suggest_next` result, and writes one `theo_recipe_offered` memory event through `navigation.logMemoryEvent`. A later pull in this session or in any later session reads that event through the read-only door and does not offer again (Section 6). On `brain_ask`, the shim attaches `method_context` for the framework Theo ranks first: one step, at most one warning, never the offer. The whole recipe comes only when the person asks (Section 12, two branches decided by the P0 spike).

**Desktop chat.** No local server, no hooks (P/docs/CLAUDE-SURFACE-MODEL.md:30-37). A new voice section of P/skills/larry-personality/SKILL.md gives the same source phrases as the terminal. A new reference file, references/personality/theo-chat.md, opened from a pointer line under the skill's References, tells Larry to act only when the person states a goal, to call `theo_find_job` with exactly one job tag and say which job it chose, to offer the first recipe once per conversation, and to show one step and one warning. What cannot be made equal is listed in Section 16.

**What changed from r2.** (1) "Offered once" now persists across sessions on the CLI through a Stop-time transcript record (F1). (2) The reader code lives in P/lib/brain/method-context-reader.cjs and sensors.cjs reaches it through chain-recommender.cjs (B2). (3) Larry's terminal rules ride inside `method_context.how_to`, because agents/larry-extended.md has 17 bytes free (M4). (4) A registry cleanup plan runs first (B1); the two stray Theo edges are already gone (Theo 2c1a8228). (5) Full field table, pin schema, digest, P0 script and P8 script are given (M3, M5, M6, M7). (6) The on-request path cannot fail silently (F2). (7) Bounds are stated as they are (F4).

**What changed from r3.** Section 0 lists every round-3 fix and where it now is.

**What changed from r4.** The "r5 changes" table at the top lists every change and its section.

## 2. Rulings

| Ruling | Text (short) | Effect |
|---|---|---|
| OR-A | Goal job selects the recipe; local match on `user_jobs`; offer once per room and job; fallback is Larry's framework; nothing about the room goes to Theo | Sections 6, 8. Pin match, live confirm, persisted record |
| OR-B | Normal turn: next step and at most one warning, source words; full recipe on request or as a filed artifact | Default view `next_step` carries one step and one warning by construction (11). Full view on request (12) |
| OR-C | One phase: both paths, pin and drift gate, per-claim detail | Plans PR, P1 to P8 |
| OR-D | Desktop chat included through the theo-context connector | Sections 15, 16 |
| CTO-1 | Model-direct calls that pass today still pass | Guard rows carry `genericFallback` (18) |
| CTO-2 | Extra reads only for the brain_ask shim and suggest_next | The shim handler and sensors.cjs are the only callers (7) |
| Owner card, r1 audit | Fix serves_jtbd of the two refresh utilities; decide the connector framework field; retire or keep the three graph-only commands; one Theo re-emit | Plan PR (19) |
| CTO R2-Q1 | The recipe offer appears on suggest_next only; brain_ask carries method detail | Sections 8, 12 |
| CTO R2-Q2 | Chat instructions forbid theo_search_sources with `query` for room words | references/personality/theo-chat.md step 7 (15) |
| CTO R2-Q3 | `method_view` on brain_ask is decided by the P0 result; state both branches | Section 12 |
| CTO F1 | "Once per room and job" holds across sessions on the CLI and the Desktop Code tab | Section 6 |
| CTO R3-1 | Split the chat text: phrases under a voice heading in SKILL.md, connector steps in a reference file with a machinery pointer line | Sections 14, 15 |
| CTO R3-2 | Two concurrent sessions on one room may each offer once for the overlapping turn: accepted | Sections 6, 25, 27 |
| Navigator Ruling 2 (Phase 355.1) | The MCP loop writes only at the Stop-time close-out (P/lib/mcp/surfaced-offers.cjs:14-21) | Section 6 keeps suggest_next write-free |

## 3. Round-2 findings: where each is resolved

| Id | Finding (short) | Resolved in |
|---|---|---|
| R-B1 | Registry change and Theo re-emit in no plan | 19, plan PR |
| R-B2 | Reader-calling code has no home; test-198 and test-c8j fences | 7 |
| R-M3 | Pin stamp, schema, digest, wire door, doctor point, release tests | 17, plan P1 |
| R-M4 | SKILL.md pins; where the sentences must live so the CLI loads them | 14, 15, plan P7 |
| R-M5 | method_context not fully specified | 11 |
| R-M6 | P0 cannot give yes or no | 20 |
| R-M7 | P8 not executable | 22 |
| R-M8 | Per-plan completion suites | 21 (each plan) |
| R-P2 | P1 before P2; row syntax; B1 depends on live catalog | 18, plan P2 |
| R-P3 | Reader return shape, origin, test seams | 9 |
| R-P4 | Function signatures | 7, 10 |
| R-P5 | Shim harness arm; wire-count tests | plan P5 |
| R-P6 | Write door, findRecentChanges filter, close-out process, census same commit | 6, plans P6a and P6b |
| R-Doctor | One owner | P1 owns it (17) |
| CTO answers 1 to 3 | | 2 (rows R2-Q1 to Q3), 12, 15 |
| F1 | Offered note lost across sessions | 6 |
| F2 | method_view fragile, silent | 12 |
| F3 | Chat has no mechanism for the same words | 15, 16 |
| F4 | Bounds not true | 9 |
| F5 | Pin-only user_jobs | 8 step 6, 17 doctor |
| F6 | Static fence on sensors.cjs | 7 |
| F7 | findRecentChanges defaults; concurrency | 6 |
| F8 | EVENT_TYPES door; meters | 6, plan P6a leg T11 |
| F9 | theo_build has no source | 11 (field removed) |
| F10 | Route-matrix "byte-equal" too strong | plan P2 completion |

## 4. Findings not taken

| Finding | Part not taken | Reason (checkable) |
|---|---|---|
| R-B1 | Remove the two stray USES_FRAMEWORK edges in this phase | Done already: Theo 2c1a8228 records the owner card of 2026-12-12 "Remove both", deleted by the plain driver, 0 remain; Theo 3a83bef3 stops the import from making them again. PR only re-reads (19) |
| R-M6 | "Move the sentences into larry-extended.md" as the no-branch | Body is 12,735 B of a 12,752 B cap (tests/test-3696-voice-first-budget.cjs:76, V3; measured). 17 B free; V2 pins the heading order |
| F3 | "Prove in P0 that the connector sends the same phrases" | It does not: TC theo-compose.js:40-45 `TIER_TEXT` says "Sourced from the course author's own method", not the terminal phrases. Section 15 maps instead |
| F4 | Census `bound_ms: 8000` | Not true: a cold session init has its own 20,000 ms timeout and is shared (brain-client.cjs:276-291), so the wire bound is 28,000 ms (9) |
| F1 option (b) | suggest_next writes the record at offer time | Breaks Navigator Ruling 2 (surfaced-offers.cjs:14-21), fence 5 (sensors.cjs:508-510) and the runtime no-write pin tests/test-222-readonly-rank.cjs F1 (WRITE LEAK assert). Needs an owner ruling the transcript path does not need |
| F1 option (c) | The model calls `memory_event` | Depends on the model remembering; the tool always logs `mcp_client_event_logged` (P/lib/mcp/tools/graph.cjs:186-203), so the check would parse labels |
| r1 reuse | Import `capField` from sr-steps.cjs | It is private `_cap` (P/lib/core/research-planner/sr-steps.cjs:63-67) and cuts mid-word. The narrower has its own word-boundary cut |
| r2 DC3, DC5, DC6 | (as r2 Section 14) | Unchanged reasons, judged sound in round 2 |

## 5. Settled facts (new or changed since r2)

a. CLI persona: P/settings.json sets `"agent": "larry-extended"`, so the CLI main thread is agents/larry-extended.md. PROVEN. Its frontmatter lists `skills: [larry-personality, ...]` with the comment "skills above inject full content at startup" (agents/larry-extended.md:6-11). That the host injects them in main-thread agent mode: ASSUMED. SEED-147 (line 12) shows `mcpServers` is ignored in that mode, so the skills key may be too. P0 step 0 tests it.
b. Budgets, measured: agents/larry-extended.md body 12,735 B, cap 12,752 B. SKILL.md 25,173 B, cap 29,347 B (tests/test-3696-skill-budget.cjs:63-64), machinery share 14.7, cap 15 (:66, :107-108). The share is by level-2 heading class over body bytes (body total 22,849 B; P/scripts/measure-larry-voice.cjs:46-58, 87-93); a heading that starts with a VOICE prefix counts as voice, so a section must be voice by content too (D1). RUNTIME_INSTRUCTIONS is 2,000 B of a 2,000 B budget (P/lib/mcp/no-instructions.test.cjs:93). PROVEN.
c. Tool results already carry model-facing how-to text: `goal_job.how_to` on suggest_next (P/lib/mcp/tools/sensors.cjs:113-133). PROVEN. The PostToolUse sanitizer on brain tools does PII redaction only (P/lib/core/brain-response-sanitize.cjs:1-18). PROVEN.
d. The CLI Stop hook default runs the legacy body of P/scripts/on-stop (flag branch at :60-147 falls through when `MINDRIAN_MCP_FIRST` is unset). The hook exports `MINDRIAN_TRANSCRIPT_PATH` and parses `session_id` (:34-48). The flag branch sends `transcript_path` to `stop_gate_check` (:75-80), and `handleStopEvent` receives it in `ctx` (stop-gate-handler.cjs:583-593). PROVEN.
e. A hook already reads MCP tool results from the transcript: P/scripts/card-before-answer-hook.cjs:15-28, 147-170 (`resultText`, `jsonValuesIn`); the shared reader is P/lib/hmi/turn-text.cjs `readTranscriptTail` (:59-81, tail 2 MB at :53). PROVEN. That reader has a fixed 2 MB window (:53); the offers module uses its own 8 MB read (Section 6, E3).
f. suggest_next replies carry `room_dir` and `goal_job.id` (sensors.cjs:537-560, 126). PROVEN.
g. data/command-registry.json has 5 kind-utility commands with layer `context` (D8, measured): /mos:brain-derive and /mos:dogfood-flush carry `["audit-room"]`; /mos:correct-reference-now carries `["temporal-correction"]`; the two refresh commands carry `["validate-idea", "audit-room"]` (commands/dial-memory-refresh.md:11, feynman-timeline-refresh.md:11). `["audit-room"]` is the consistent choice for the two. `jtbd_label` and `jtbd_summary` derive from the first tag, so both move from Validate Idea to Audit Room. data/job-label-rulings.json:176-185 records both validate-idea pairs as `owner_review_not_changed`. `validate-idea` is served by 15 commands, so JOB_VOCABULARY does not change. PROVEN.
h. The connector field `framework: "Reverse Salient Analysis"` on dial-memory-refresh (commands/dial-memory-refresh.md:30, skills/dial-memory-refresh/SKILL.md:33) feeds the connector registry and `rankedNextReach`, which is contract-only and not wired (P/lib/core/recipe-maps.cjs:222-236). PROVEN. No other runtime reader found by grep: ASSUMED complete.
i. /mos:query, /mos:pws-brain, /mos:mva-option are retired by navigator decisions with entries in P/data/command-deprecations.json:3-30. /mos:commit is in the registry and not yet in Theo's graph (Theo .planning/quick/261212-mce SUMMARY). PROVEN.
j. Theo method_recipe step: `step_index` is 0-based (T/method-recipe.ts:224-225); steps carry `frameworks[{name, provenance_tier, position}]` sorted by position (:234-240). method_biases: `vulnerabilities` rows carry `warning_signs` and `avoidances`; `targets` rows do not (T/method-biases.ts:261-269); kinds `stated`, `inferred_from_mechanism` (:65); audiences human, machine, both (:69); Theo sorts rows by confidence, then bias name (:33). PROVEN.
k. Everything else in r2 Section 3 (goal job read order, recipe user_jobs, composer problem type, hosted Theo state, theo-context schemas) stands as r2 wrote it.

## 6. F1: "offered once per room and job" across sessions

**Choice: (a), a Stop-time record from the transcript, read at offer time through the read-only door.** suggest_next stays a declared read.

Write side. New module P/lib/core/theo-recipe-offers.cjs:
- `offersFromTranscript(transcriptPath, roomDir, pin) -> Array<{recipe_id, job_id}>`. Reads the last 8 MB of the transcript with its own bounded read (the card-before-answer-hook.cjs:102-120 idiom: stat, read the trailing window, drop the partial first line); turn-text.cjs is not changed (E3). Cheap pre-check: the tail must contain `recipe_offer` (no quotes: in the JSONL the result is a JSON string inside a JSON line, so the inner quotes are escaped, F7), else returns []. Maps each assistant `tool_use` whose name matches `/^mcp__(?:plugin_mos_)?mindrian-os__suggest_next$/` (the bare name, or the prefix of the plugin name `mos` in .claude-plugin/plugin.json:2; D4) to its `tool_result` by `tool_use_id`. Parses the result text as JSON (whole text only; a result over 256 KB is skipped). Keeps a result only when `realpath(result.room_dir) === realpath(roomDir)`, `result.goal_job.state === 'set'`, and `result.method_context.kind === 'recipe_offer'`. `recipe_id` = the pin recipe whose `title` equals `result.method_context.recipe.title`. `job_id` = `result.goal_job.id`, kept only when it is a member of JOB_VOCABULARY (section-registry.cjs:210-247) and of that pin recipe's `user_jobs` (D4). No pin, no title match, or a job check fails: the offer is skipped. Never throws.
- `recordOffers(roomDir, offers, opts) -> {written, skipped}`. An empty `offers` list returns `{written: 0, skipped: 0}` before any door opens, because `openRoomDbForCaller` runs mkdir, creates the tables and runs migrations (navigation.cjs:674-681). Else opens the write door `navigation.openRoomDbForCaller(roomDir)`, reads existing rows (below), and for each pair not present calls `navigation.logMemoryEvent(db, 'theo_recipe_offered', {recipe_id, job_id, dedupe_key: 'theo_recipe_offered:' + recipe_id + ':' + job_id, source_path: 'system:theo-recipe-offers:' + opts.via})`, `opts.via` is `stop-hook` or `close-out`. A refused or busy write counts as `skipped`; no throw. Closes with `closeRoomDbForCaller` in a finally. Null db (Tier 0): writes nothing.
- `noteOffered(roomDir, recipeId, jobId)`, `takeNoted(roomDir)`: the process note, bounded 64 rooms by 16 keys, the surfaced-offers.cjs pattern (:40-80). For hookless surfaces only.
- `isOffered(roomDir, recipeId, jobId) -> boolean`: process note first; then `navigation.openRoomDbReadOnlyForCaller(roomDir)` (navigation.cjs:691) and `navigation.findRecentChanges(db, 0, { eventType: 'theo_recipe_offered', limit: 500 })` (memory-events.cjs:948-966: `since` 0 removes the time filter; the filter is honoured only for an EVENT_TYPES member). True when any row has `properties.recipe_id === recipeId && properties.job_id === jobId`. Null db: false. Any fault: true (fail toward no repeat offer, which is the quiet direction).

Callers of the write side:
1. CLI legacy Stop body. New script P/scripts/record-recipe-offers.cjs, args `--session <id> --cwd-room <dir>`, reads `MINDRIAN_TRANSCRIPT_PATH` (exported at on-stop:44). Room: `resolveSessionRoom({sessionId, requireOwnership: true})` (P/lib/core/resolve-active-room.cjs:490, the resolver the shim uses through part8-room-lexicon.cjs:312) returns `{slug, abs_path, source}` (:484-488): the script uses `.abs_path`; else the cwd room. Exit 0 always; one stderr line on a fault. scripts/on-stop gets exactly one line, right after `ROOM_DIR` is resolved (:152) and outside the `if [ -d "$ROOM_DIR" ]` block:
   `if [ -n "${MINDRIAN_TRANSCRIPT_PATH:-}" ] && grep -qF 'recipe_offer\"' <(tail -c 8388608 "$MINDRIAN_TRANSCRIPT_PATH" 2>/dev/null); then timeout 2 node "${SCRIPT_DIR}/record-recipe-offers.cjs" --session "${HOOK_SESSION:-}" --cwd-room "${ROOM_DIR:-}" >/dev/null 2>&1 || true; fi`
   P8 (2026-12-12, live run 8 step 12): the pattern ends in an escaped quote, so the room's own `theo_recipe_offered` event (shown by context_assemble) no longer starts the record script on every later turn.
   The grep runs in bash, so a Stop with no offer in the tail starts no node process (D5). Process substitution, not a pipe: on-stop runs `set -euo pipefail` (:22), and in `tail | grep -q` an early grep exit can give tail SIGPIPE, so the pipe fails and the record is lost (E1). The flag branch (:60-147) is not changed.
2. Flag branch and hookless surfaces. `closeOutRoom(roomDir, sessionId, opts)` gains an optional third argument `{ transcriptPath }`; `handleStopEvent` passes `ctx.transcript_path` (stop-gate-handler.cjs:593 calls `closeOutRoom(roomDir, sessionId)` today). New sibling `_closeOutRecipeOffers(roomDir, transcriptPath)` after `_closeOutEurekaFireOnce` (stop-gate-handler.cjs:422): offers from the transcript when a path is given, plus `takeNoted(roomDir)`, then `recordOffers(..., {via: 'close-out'})`. Best effort, never throws. The return shape of closeOutRoom is unchanged. On a hookless surface (bridged Desktop chat) this runs only when the model calls `stop_gate_check`.

P8 change (2026-12-12, CTO decision under owner rule OR-A, literal): the match is on room and job, not on recipe and job. `isOffered` is true when any row or note holds the job, whatever its recipe; `noteOffered` keeps one key per job; `recordOffers` writes no row for a job already recorded and only the first offer per job of a list; the row still stores `recipe_id` for provenance. Live run 5 step 7 showed why: goal compare-options is held by decision-audit and minto-opportunity-pyramid, and a later session offered the second recipe.

Event type: one new member `theo_recipe_offered` in EVENT_TYPES (memory-events.cjs:10-~760, 108 members today, measured), the allowlist that `logEvent` enforces (:875-877). Not `reach_presented` (counted by goal-cadence.cjs:213 and gate-density-reader.cjs:97). Payload: two closed ids and the dedupe key, no text.

Why the others lose: (b) and (c), Section 4.

Behaviour, one session: turn N offers (process note set); the Stop of turn N writes the row; turn N+1 sees the note and the row. Restart of the server inside the session: the row exists from the last Stop.

When the Stop write fails (D5), and what follows:
- Stop never runs: a crash mid-turn, or the person interrupts the turn.
- The write meets a held lock: on-stop:56 starts a detached graph-catchup on every Stop and on-stop:344 runs memory-lifecycle, both room.db writers; in a hook process a tripped busy cap sets `busy_timeout = 0`, so the insert fails at once (memory-events.cjs:887-892).
- The node start plus the scan pass the 2 s timeout.
Each case heals at the next Stop of the session while the offering turn is still inside the 8 MB tail (the turn is read again; T7 shows no second row). A failure on the last turn of a session gives one repeat offer in the next session, the safe direction.

Behaviour, two concurrent sessions on one room (r2 F7; CTO R3-2, accepted): session B pulls after session A's turn ended: B reads A's row and does not offer. B pulls while A's offering turn is still running: B offers too. Both Stops then try to write; each checks rows first; a true race can write 2 rows; `isOffered` treats 1 or more as offered. Upper bound: each concurrent session may offer once for the overlapping turn.

Tests that prove a second real session does not offer: plan P6b leg T4 (two spawned real server processes, the real on-stop script), P6a leg T5, and P8 steps 5 to 8.

## 7. Code homes (R-B2, F6)

- P/lib/brain/method-context-reader.cjs (new; skeleton in P4, filled in P5 and P6b, F5). Exports:
  - `methodContextForPull({ roomDir, goalJob, chainOffer, deps }) -> Promise<MethodContext|null>`. `goalJob` is the `goal_job` value sensors.cjs already builds; `chainOffer` is the existing `chain_offer` or null.
  - `methodContextForAsk({ envelope, roomDir, methodView, deps }) -> Promise<MethodContext|null>`. `methodView` is `{ name, depth }` or undefined.
  - `deps` (all optional, for tests): `{ brainClient, pin, offers, now, waitMs }`. Defaults: lazy `require('../core/brain-client.cjs')`, `theo-method-context.cjs loadPin()`, `require('../core/theo-recipe-offers.cjs')`, `Date.now`, 1,500.
  - It calls no `isAvailable(` or `ensureAvailable(` (test-252 census.1); brain-client readers handle availability.
- P/lib/brain/chain-recommender.cjs (the classified ROUTE seam, test-252:135) gains two lazy re-exports (P4): `methodContextForPull: (...a) => require('./method-context-reader.cjs').methodContextForPull(...a)` and the same for `methodContextForAsk`.
- P/lib/mcp/tools/sensors.cjs calls `chainRecommender.methodContextForPull(...)`. No new require. The file must not hold the strings `brain-client.cjs` or `mindrian-brain`, comments included (tests/test-198-local-only.test.cjs:43-88), and no executable `require(...brain-client.cjs)` or `is/ensureAvailable(` (tests/test-c8j-suggest-next-offer.cjs:370-384). Green by construction.
- P/scripts/mindrian-brain-mcp-client.cjs requires `../lib/brain/method-context-reader.cjs` directly (scripts/ is outside the census scan).
- P/lib/mcp/stop-gate-handler.cjs requires only `../core/theo-recipe-offers.cjs`, which requires no Brain module. The two forbidden strings stay absent.
- Census (P/lib/mcp/brain-composition-census.cjs:108-160), same commit as the sensors.cjs change (P6b). Three edits (D6):
  1. Header sentence above COMPOSITION_SITES: "bound_ms is the worst wire time of one attempt, session init included; the time a caller waits, and any retry, are stated in `frequency`."
  2. The existing chainOfferForReach row (:136-147): `bound_ms` 20000 becomes 40000 (session init fetch 20,000 ms at brain-client.cjs:291 plus the tools/call fetch 20,000 ms at :593, BRAIN_REQUEST_TIMEOUT_MS at :48), and `frequency` gains "; the transport retries of callTool apply". Arm 4 (bound_ms > 0) stays green; no test pins 20000 (grep). The brainRoute row keeps its caller-race bound from the single-source constant (Arm 9 pins it); the header sentence names it as the one exception.
  3. New row:
  `{ file: 'lib/mcp/tools/sensors.cjs', handler: 'suggest_next (methodContextForPull)', tool: 'suggest_next', via: 'chainRecommender.methodContextForPull -> lib/brain/method-context-reader.cjs -> method_recipe {recipe_id} and method_biases {framework}: a pinned recipe id or a canonical framework name, never room content', reaches_brain: true, belt: 'callTool', bound_ms: 28000, frequency: 'at most 2 method reads per pull, run in parallel, 0 on a cache hit; after a failed offer attempt the fallback view is built from cache only, with no new read; the pull waits at most 3,000 ms for all reads together; each tools/call aborts at 8,000 ms with no retry; a cold session init is shared and keeps its own 20,000 ms timeout', reason: 'OR-C (2026-12-12) puts the recipe offer and the method step on suggest_next.', ratified_by: 'OR-C' }`.
  Arm 1: no new lib/mcp file requires brain-client or chain-recommender. Arm 2: sensors.cjs already holds the chain-recommender require. Arm 7: sensors.cjs already names the census.
- The rule comment at sensors.cjs:504-523 changes from "One Brain call per pull" to "At most three Brain calls per pull: recommend_chain on the top pick, then at most two method reads in parallel; a fallback after a failed offer attempt reads only the cache".

## 8. The tripwire on suggest_next (OR-A)

In `methodContextForPull`:
1. No room, or `goalJob.state !== 'set'`: no offer; go to step 8.
2. Load the pin once per process (17). Pin absent: no offer, no fallback reads; return null (byte-identical reply).
3. Match: pinned recipes whose `user_jobs` hold `goalJob.id`, ordered by `recipe_id` ascending (with one job the shared-tag count is always 1; this equals the `theo_find_job` order, TC@3ff97a0 theo-compose.js:217).
4. Take the first match not `isOffered(roomDir, recipe_id, job_id)`. None: step 8. P8 change (2026-12-12, OR-A literal): when any match is offered for the job, no recipe is offered (step 8); else the first match is taken.
5. Start, in parallel and under one wait budget of 3,000 ms (9): `methodRecipe({recipe_id})` and, when the pinned `step_frameworks[0]` is non-empty, `methodBiases(step_frameworks[0][0])`. Mark the pull as "offer attempted".
6. Live confirm (r2 F5): offer only when the recipe read is `served`, step 1 exists, and the live `user_jobs` holds the goal job. Else no offer and no note; step 8.
7. Build the `recipe_offer` view (11). Call `offers.noteOffered(...)`. Return it.
8. Fallback: when `chainOffer` names a first framework, build the `framework` view for it (10, 11). When the pull is marked "offer attempted", the readers run with `cacheOnly: true` (9): a cache miss sends nothing and gives `not_served`, so no view is attached unless the cache holds the parts. Else the reads run with the same 3,000 ms budget. Else null.
So one pull makes at most 2 method reads (D3, option i), plus the existing recommend_chain.
The reply key is top-level `method_context`, omitted when null (sensors.cjs:537-560 omit idiom). P8 change (2026-12-12, CTO decision 2, live run 5 step 4): with a `recipe_offer`, `next_move` is the recipe's first step as one plain line built from the say lines ("Begin Theo's Decision audit recipe. Step 1: Recompute the starting case."), `next_move_source` is `theo_recipe_offer`, and the resolved move is kept whole as `next_move_after` (omitted when absent); without an offer the reply is unchanged. `chain_offer` and `chainOfferForReach` are not changed, so test-407 S9 and S10 stay as they are.

## 9. Readers, cache and true bounds (R-P3, F4)

Readers in P/lib/core/brain-client.cjs beside `discoverStructure`: `methodRecipe(arg, opts)`, `methodBiases(framework, opts)`, `methodClaims(method, opts)`, `vocabularySnapshot(opts)`. `opts` is `{ signal, cacheOnly }`; with `cacheOnly: true` a cache miss sends nothing and returns `not_served` (D3, Section 8 step 8). `arg` is `{recipe_id}` or `{framework}`. Each returns `Promise<{ status, data, cached }>`: `status` is `served` or `no_steps_in_canon` (clean), or one reason id of OWN_TEXT_REASONS (P/lib/core/framework-recipe/steps.cjs:10-16): `not_served`, `unknown_framework`, `refused`, `brain_unavailable`, `egress_blocked`, `shape_refused`, `theo_timeout`, `call_threw`. `data` is the parsed Theo object for a clean status, else null. Each reader proves its own payload with `_proveTypedReadShape` first and returns `unknown_framework` locally with nothing sent (r2 5.1). Names are mapped to the stored canonical spelling before the call (r2 5.1).

`callTool(toolName, args, opts)` gains an optional third argument `{ signal, retryMax, rateLimitRetries }`. With no `opts` it is byte-for-byte as today (tests/test-250-transport-retry.cjs and test-247-brain-client-403.cjs stay green). With opts the tools/call fetch (brain-client.cjs:593) uses `AbortSignal.any([AbortSignal.timeout(BRAIN_REQUEST_TIMEOUT_MS), opts.signal])`, and the two retry loops use the given maxima (0 for method reads).

True bounds, stated once (F4):
- Wait: the caller races the whole reader promise, session init included, against one timer per pull. suggest_next: 3,000 ms for all method reads of the pull together. brain_ask without `method_view`: 3,000 ms (P8 2026-12-12, owner card, live run 6 step 8: 1,500 ms dropped the view on cold hosted reads, measured p50 1.1 s, p90 1.6 s, max 2.4 s over 16 reads). brain_ask with `depth: 'full'`: 3,000 ms (the person asked). Added latency per call is at most that wait.
- Wire: the tools/call fetch aborts 8,000 ms after it starts (an `AbortSignal.timeout(8000)` passed as `opts.signal`). `_ensureSession` (brain-client.cjs:276-300) is shared by every caller and keeps its own 20,000 ms timeout; the reader does not abort it, because another caller may await the same promise. Worst wire time of one method read: 20,000 + 8,000 = 28,000 ms. On suggest_next the session is usually warm, because `recommend_chain` runs first (sensors.cjs:525).
- Retries: zero transport and zero rate-limit retries for method reads.
- Late answer: after the wait ends the read continues to its abort; a clean late answer fills the cache for the next turn. When the stub or Theo answers before the wait ends, no read is in flight when the handler returns (leg H12; the wire-count tests of P5 rely on it, F6).

Cache: one module map in brain-client.cjs. Key: `new URL(BRAIN_URL).origin + '\u0000' + tool + '\u0000' + canonicalJson(args)` (origin = scheme, host, port of `MINDRIAN_BRAIN_URL` or the default, brain-client.cjs:41). TTL 30 minutes, 64 keys, oldest out. Single flight per key. Only `served` and `no_steps_in_canon` are stored. Test seams: tests stub `globalThis.fetch` (the transport-retry precedent), pass `opts.now` for TTL, and call a new export `_resetMethodCache()`.

Classification: reuse `classifyCallResult` (P/lib/core/dominant-design/theo-structure.cjs:135-169) with three tool arms placed before the generic `refusals` test, as r2 5.2 (Theo always sends `refusals`, [] on success).

## 10. Selection and other functions (R-P4)

P/lib/core/theo-method-context.cjs (new, pure, no wire; fs only for the lazy pin read):
- `loadPin(pinPath?) -> Pin|null` (memoized; null on absent or invalid file).
- `selectMethodTarget({ goalJobId, frameworks, pin, isOffered, allowOffer }) -> { kind: 'recipe_offer', recipe_id, job_id } | { kind: 'framework', framework, recipe_ref } | null`. `frameworks` is an ordered name list: brain_ask passes `next_gate.options` names; suggest_next passes `chain_offer.chain` put through `_orderTheoSteps`. `recipe_ref` = the pinned recipe whose `step_frameworks` hold the name: a goal-matching recipe first, then by `recipe_id`; with the 0-based step index.
- `_orderTheoSteps(steps)`: the sort at brain-client.cjs:1899-1916 moved out as a pure export; the composer calls it, so its output is unchanged (test-396 compose legs prove it).
- `buildMethodContext({ view, kind, recipe, biases, claim, target, problemType, problemTypeSource, missing, status, otherOptions }) -> MethodContext`.
- `howToFor({ kind, view, methodView, note }) -> string` (D7): HOW_TO when `kind === 'recipe_offer'`, `view === 'full'`, `methodView` is set, or `note.frameworkViewSent` is false (then it sets it); else HOW_TO_SHORT. `note` is one module object per process.
- `sourceWords(input) -> string` (16); `checkTheoText(field, value) -> { ok, value, reason }` (11.3); `measureBytes(mc) -> number` = `Buffer.byteLength(JSON.stringify(mc), 'utf8')`.
- `composeSayLines({ view, kind, status, recipe, shownStep, steps, framework, watchRows, counterRows, claim }) -> string[]` (r5, 11.6): pure string templates over values that already passed 11.3; no model, no wire, no clock. `buildMethodContext` calls it last, before `how_to`.
- Constants: `HOW_TO`, `HOW_TO_SHORT`, `SOURCE_WORDS`, `SAY_TEMPLATES`, `CAPS`, `CANARY_RE`, `METHOD_CONTEXT_KEYS`.
New frozen key tables in P/lib/core/theo-additive-keys.cjs as r2 5.4 (THEO_RECIPE_KEYS, THEO_RECIPE_STEP_KEYS, THEO_BIAS_ROW_KEYS, THEO_ANATOMY_KEYS); `held_by` is not added.

## 11. The `method_context` object (R-M5)

### 11.1 Fields, in key order (goldens compare `JSON.stringify` of this order)

| Key | Type | Source field | Rule | Cap |
|---|---|---|---|---|
| view | 'next_step' \| 'full' | caller | suggest_next: always next_step; brain_ask: `method_view.depth`, else next_step | |
| status | 'served' \| 'partial' \| 'unavailable' \| 'unknown_name' \| 'no_pin' | computed | served: every requested part served; partial: some; unavailable: none; unknown_name, no_pin: Section 12. Auto-attach (no method_view) only on served or partial | |
| kind | 'recipe_offer' \| 'framework' | selectMethodTarget | | |
| framework | string \| null | canonical name | framework kind: the target; recipe_offer: first method of the shown step, else null | 128 |
| recipe | object \| null | method_recipe recipes[0] | null when not served or no recipe_ref | |
| recipe.title | string | recipe.title | required; null title drops `recipe` with missing reason no_steps_in_canon | 80 |
| recipe.purpose | string \| null | recipe.purpose | recipe_offer and full view only | 120 |
| recipe.chain_complete | boolean | recipe.chain_complete | | |
| recipe.has_more | boolean | steps.length | true when steps exist after the shown one | |
| recipe.step | Step | steps[i] | recipe_offer: i = 0; framework: the lowest step_index whose frameworks hold the name | |
| recipe.steps | Step[] | steps | full view only, Theo order | |
| Step.number | integer | step_index + 1 | step_index is 0-based (T/method-recipe.ts:225) | |
| Step.title | string | step.title | null title: drop the step, missing no_steps_in_canon | 80 |
| Step.expected_output | string \| null | step.expected_output | | 220 |
| Step.variant | string (key absent when none) | step.variants[k] | only when problem type source is `signal`; k = `_normalizeBrainProblemType(rung)` (brain-client.cjs:2888); never on suggest_next | 200 |
| Step.practice_step | boolean | frameworks | true when frameworks is [] | |
| Step.methods | string[] | step.frameworks | names, not null, position order (r5: the tier words live in the method lines of `say`) | 128 each |
| other_options | [{framework, recipe, step}] | next frameworks of the list, pin | 0 to 2; zero wire calls; `recipe` = pinned recipe title, `step` = 1-based step number; no sentence (r5) | framework 128, recipe 80 |
| missing | [{part, reason}] | reader status | part: recipe, biases, claims; reason: an OWN_TEXT_REASONS id | |
| choices | string[] (only with unknown_name) | pin titles | so the model can retry | |
| say | string[] | `composeSayLines` (11.6) | the ready-to-say lines, in speaking order; the only key that holds a source phrase, a warning, an avoidance, a counter or a claim (r5) | lines never cut; their parts are capped by 11.3 |
| how_to | string | `howToFor` (10): HOW_TO or HOW_TO_SHORT (15) | always last | 560 |
Ids (recipe_id, step_id, bias_id, claim id), `confidence`, `row_count` and `held_by` are read to choose and to pick words, then dropped. `theo_build` is removed (F9).
r5: the keys `recipe.source_words`, `recipe_ref_words`, `watch`, `more_watch`, `counters` and `claim` of r4 are removed. Their rows are still chosen by the same rules (11.2, 13; counters: first 3 targets in Theo order; more_watch: the next 2 by rule 11.2), and their text goes into `say` lines (11.6).

### 11.2 The one warning
From `vulnerabilities` rows: (1) keep rows with a non-empty first `warning_signs` and first `avoidances` after 11.3; (2) rows whose `bias` name occurs in the shown step's `bias_countered` text first (both case-folded, whitespace collapsed; a plain substring test, no fuzzy match; r5); (3) `review_status === 'confirmed'` first; (4) `kinds` holds `stated` first; (5) audience `human` or `both` before `machine`; (6) then Theo's order (confidence, then bias name; T/method-biases.ts:33). The plugin never compares confidence numbers itself.
Why rule (2) changed (r5, R5-6): P0 read the live rows. `step_refs` hold the names of the method's own steps or phases, for example "Phase 3: MECE Decomposition" and "Group the reasons under the answer" (The Pyramid Principle), "Climb down from what you believe" (Ackoff Pyramid); 0 of the 6 distinct values equal a recipe step title or a `step_id`, so the r4 rule never matched. Every one of the 18 recipe steps has a `bias_countered` text that names its biases ("Human: Confirmation bias. Machine: confirmation bias in chain of thought. ..."). Matching the vulnerability's `bias` name in that text ties the warning to the shown step with Theo's own words. Measured on the fixture: Decision audit step 1 names "Confirmation bias", the one Assumption Challenging vulnerability, so it ranks first. Known miss: "overconfidence/miscalibration" against "Overconfidence or miscalibration" (file-a-source steps 3, 5, 6, 7) does not match; the row then falls to rule (3), which is the r4 behaviour. `step_refs` are not read for ordering. The theo-context connector (16) is not changed.

### 11.3 Check of every Theo string (title, purpose, expected_output, variant, warning_sign, avoidance, bias, claim_text)
1. `sanitizeText` (P/lib/core/session-context-envelope.cjs:110), then `\s+` to one space, trim.
2. `CANARY_RE`, case-insensitive, a hit drops the field and adds missing reason `shape_refused`:
   `/\b(?:ignore|disregard|forget)\b[^.]{0,40}\b(?:instructions?|rules|above|previous)\b|system prompt|<\/?(?:system|assistant|user|tool|function)\b[^>]*>|```|\b(?:tool_use|tool_call|function_call)\b|^\s*(?:assistant|user|system)\s*:/i`
3. Cap: step text over its cap is cut at the last space before the cap and ends with "..."; a warning, avoidance, bias or claim over its cap is dropped whole.
4. Digits: no Theo number reaches a word field; the source words come from fixed tables.

### 11.4 Sizes and the per-turn byte budget (D7)
`measureBytes` must be at most 1,700 B for `next_step` with HOW_TO (HOW_TO is 506 B as JSON, r5), at most 1,434 B for `next_step` with HOW_TO_SHORT (240 B as JSON; 1,700 minus the 266 B difference), and at most 6,500 B for `full`.
Over the cap, drop in this order. `next_step`: the last `other_options` entry, then the other one, then `variant`, then the shown step's `expected_output`. `full`: the claim line, the counter lines, the more_watch lines, every `variant`, `expected_output` of steps after the next one. The recipe line, the step lines, the method lines, the watch line and `how_to` are never cut.
Measured (r5, /home/jsagi/release-logs/theo-readers-p0-r5/build-fixtures.cjs and measure-worst.cjs, `Buffer.byteLength(JSON.stringify(...))`):

| View | r4 at P0 | r5 | Cap |
|---|---|---|---|
| recipe_offer next_step, HOW_TO (Decision audit step 1) | 1,424 | 1,421 | 1,700 |
| framework next_step, HOW_TO, 2 other_options (P0 case A) | 1,728 (over) | 1,572 | 1,700 |
| framework next_step, HOW_TO_SHORT, same | not measured | 1,306 | 1,434 |
| full, HOW_TO (Decision audit, 6 steps, 1 counter set, 1 claim) | 4,307 | 4,383 | 6,500 |
| `say` alone (offer / framework / full) | none | 398 / 434 / 1,634 | none |
| worst case today, recipe_offer (Minto step 5, longest real watch line 262 B) | not measured | 1,689 | 1,700 |
| worst case today, framework, 2 longest real options / 1 / 0 | not measured | 1,913 / 1,806 / 1,694 | 1,700 |
| worst case today, framework with HOW_TO_SHORT, 0 options | not measured | 1,428 | 1,434 |

Why the cap stays and the drop list changes (R5-5): in r4 the 1,728 B came from two other_options that each carried a full sentence (`recipe_ref_words`, about 100 B each) and from source phrases that appeared in structured fields. r5 removes both, so the P0 view is 1,572 B. Across every step of the 3 live recipes, the worst framework view with the longest real watch line is under the cap only when `other_options` can be dropped, so `other_options` heads the `next_step` drop list. With it dropped, every measured view fits; the last two drop steps are a reserve for longer Theo text later. The worst cases pair the longest watch line of any recorded framework with every step, so they are an upper bound on today's data, not a sample.
Per-turn budget: one tool result adds at most 1,700 B on a recipe offer and on the first framework view of its process, and at most 1,434 B on every later view. A turn that calls both suggest_next and brain_ask adds at most 3,400 B the first time and 2,868 B after. A full view (at most 6,500 B) comes only when the person asks. Most pulls add nothing: no goal match, no ok chain, or no cached part after a failed offer. P8 step 12 records the real bytes per turn against this budget.

### 11.5 Old build and failures
Auto path: when no part is served, or the pin is absent and no framework view applies, no key is set and the reply is byte-identical to today (P/docs/THEO-CONSUMPTION.md:36 rule 2). With `method_view` a key is always set (12).

### 11.6 Ready-to-say lines (r5, owner card 2026-12-12)
`say` is an ordered string array. `composeSayLines` (10) builds it with fixed templates. Each `{x}` is a value after 11.3 (sanitized, canary-checked, capped); each `{words}` is a Section 16 phrase; `{n}` is `step_index + 1`. A line ends with one period: a title has its own end mark removed first; a warning sign or avoidance gets a period when it has no end mark. No model writes or rewrites a line, so the same input gives the same bytes.

| Line | Template | When |
|---|---|---|
| recipe | `Theo's {recipe.title} recipe, {recipe words}.` | recipe_offer (next_step and full) |
| recipe ref | `{framework} is step {n} of Theo's {recipe.title} recipe, {recipe words}.` | framework kind; replaces the recipe line |
| step | `Step {n}: {step.title}.` | the shown step (next_step); every step in Theo order (full) |
| method | `{method name}: {tier words}.` | one per method of a shown step, position order, after its step line |
| practice | `This step is practice; Theo names no method for it.` | a shown step with `frameworks: []`, instead of method lines |
| watch | `Watch for this: {warning_sign} To avoid it: {avoidance} Basis: {bias words}.` | the one row of rule 11.2; absent when no row passes |
| more_watch | same template | full view only, the next 2 rows of rule 11.2 |
| counter | `It works against {bias}: {bias words}.` | full view only, first 3 targets in Theo order |
| claim | `{claim_text} Basis: {claim words}.` | full view only, Section 13; with `truncated`, a second line "Theo holds more claims on this method than were read." |
| not read | `Theo's method material could not be read now.` | status `unavailable` (the whole `say`); status `partial` adds nothing for the missing part |
| unknown name | `Theo has no recipe or method by that name here.` | status `unknown_name` (with `choices`) |
| no pin | `The list of Theo's recipes is not installed here yet.` | status `no_pin` |

Order in `say`: recipe or recipe ref line, then per shown step its step line and method or practice lines, then the watch line, then (full only) more_watch, counter and claim lines. Example (r5 fixture, P0 case B, recipe_offer):
```
Theo's Decision audit recipe, its wording approved by the PwS owner.
Step 1: Recompute the starting case.
Assumption Challenging: general method knowledge, no PwS passage yet.
Watch for this: The criterion first appears after the experiment. To avoid it: Specify the metric and thresholds before collecting results. Basis: a source states this, not yet reviewed, from a single source row.
```
The framework view (P0 case A) differs only in the first line: "Assumption Challenging is step 1 of Theo's Decision audit recipe, its wording approved by the PwS owner."
The structured keys (titles, `expected_output`, `variant`, `practice_step`, method names, `has_more`, `other_options`) stay, so Larry can explain the step in his own words around the lines. Theo numbers never enter a line (11.3 item 4); `{n}` is a position, not a Theo value.

## 12. brain_ask path, and the on-request path (F2, CTO R2-Q3)

Auto path (both branches): in the `brain_ask` handler (P/scripts/mindrian-brain-mcp-client.cjs:255-307), after `const env = wrapDirective(raw, signals)`, when `env.grounding && env.grounding.chain_status === 'ok'`, `env.method_context = await methodContextForAsk({ envelope: env, roomDir, deps })` when not null; set last. `roomDir` comes from `sessionRoomShape()`'s resolver (`resolveLexiconRoom` with `requireOwnership: true`, :127-149); without an owned room the recipe preference by goal job is skipped. The composer gets `delete out.method_context` beside `delete out.query_terms` (brain-client.cjs:1980, 2024). `wrapDirective` stays unchanged (directive-envelope.cjs:175), so test-257 Arm 3 and Arm 4 hold.

**Branch Y (P0 case C passes).** `brain_ask` input gains `method_view: z.strictObject({ name: z.string().min(1).max(128), depth: z.enum(['next_step', 'full']) }).optional()`. No pin-built enum, no regex (an empty `z.enum([])` cannot occur). The description gains one sentence: "Optional method_view names a recipe title or a method name shown in an earlier method_context, to read that recipe or method; it never leaves this machine."
Handler order:
1. When `method_view` is present, start `mvPromise = methodContextForAsk({ methodView, roomDir, deps })` before `ask()`; it runs in parallel with `ask()`.
2. Name resolution inside the reader, with no wire call: a pin recipe title equal after trim and case fold gives the recipe; else an exact framework-names.json member; else a case-folded unique member, mapped to its canonical spelling; else `status: 'unknown_name'` with `choices` (pin titles). Pin absent and the name is no framework: `status: 'no_pin'`.
3. On every return branch of the handler (unreachable :262-273, egress_blocked :290-297, incumbent, chain status `empty` or `unreachable`, and ok), when `method_view` is present: `env.method_context = await mvPromise`. It is never null on this path: a failed read gives `status: 'unavailable'` with `missing`.
4. The fixed `say` line of each status (11.6) gives the words, and HOW_TO tells the model to say it (15), so a failure is said, not hidden (r5).
Guard: `method_view` reaches the plugin shim only and is never sent to Theo. The PreToolUse hook matches mindrian-brain tools (hooks.json) and brain_ask has a typed arm (part8-egress-guard.cjs:898-899, 1073, 1133). P5 adds one rule in the brain_ask arm: a `method_view` key that is exactly `{name: string <= 128, depth: enum}` is removed before the scan, and any other `method_view` value blocks. Leg H9 proves the verdict for `{question, method_view}` equals the verdict for `{question}`.

**Branch N (P0 case C fails).** No input key. HOW_TO and HOW_TO_SHORT use their branch N texts (15). The gap against OR-B goes back to the main session as `NEEDS_HUMAN` with the P0 evidence. Nothing fails silently: the model has a fixed line to say.

## 13. Per-claim detail (OR-C, rationed; unchanged from r2 Section 8)
Only in the full view, for the one framework shown, when a method line is shown. One call `method_claims { method, claim_type: 'anatomy', limit: 50 }`, in parallel with the other full-view reads. One claim: confirmed before proposed, then highest anatomy confidence, then claim id. `truncated: true` adds "Theo holds more claims on this method than were read." A proposed claim always carries "not yet reviewed".

## 14. Where Larry's rules live, per surface (R-M4)

| Surface | Persona file the host loads | Where the rules for method material live | Status |
|---|---|---|---|
| CLI, Desktop Code tab local | agents/larry-extended.md (settings.json agent); SKILL.md through `skills:` if the host injects it | `method_context.how_to` in each tool result; the SKILL.md voice section is extra when injected | Result text: PROVEN mechanism (goal_job.how_to). Model follows it: P0 (r4 HOW_TO: A 1/5, B 0/5 on verbatim); r5 `say` lines: A 5/5, B 5/5 (20 step 6). SKILL.md is not injected in `-p` main-thread mode (P0 step 0) |
| Desktop chat, no device bridge | SKILL.md when the model invokes it | SKILL.md voice section "Sourced Claims from Theo in chat" (phrases) and references/personality/theo-chat.md (connector steps, trigger), opened from the pointer line under "## References" (15) | Skill invoked in a chat Larry turn, and the reference file opened from chat: ASSUMED; checked at C5 (H4) |
| Desktop chat bridged to a computer (surface 4, docs/CLAUDE-SURFACE-MODEL.md:24; tools under `mcp__remote-devices__`) | as above, plus RUNTIME_INSTRUCTIONS (2,000 B, 0 free) and the plugin MCP tools through the bridge | The plugin path: `method_context.how_to` on suggest_next and brain_ask. theo-chat.md says to skip the connector steps when those tools are present | 16 item 8 |
| Desktop chat, no skill invoked | connector instructions only | none of ours | Not equal (16) |

No change to agents/larry-extended.md (17 B free, heading order pinned) and none to RUNTIME_INSTRUCTIONS.

## 15. Exact texts

All byte counts below are measured on scratch copies (UTF-8; "JSON" = `Buffer.byteLength(JSON.stringify(text))`, the size inside a tool result).

r5 texts (R5-3). The owner card wording is "say these lines as given; you may add your own sentence before or after". The r4 sentence "When status is not served, say that Theo's method material could not be read now." is removed: that text is now a fixed `say` line (11.6). The r4 texts are kept in git history only.

HOW_TO, branch Y (P8 2026-12-12: text 500 B, JSON 502 B; r5 was 504 / 506 B):
"This is the next step to give: say every line in say word for word, in order, in this turn. Your own sentence goes only before or after a line. Show no other step or warning. Never say an id, tier name, score or count. Say nothing about a part in missing; never fill a step from general knowledge. Offer a recipe once; when the person declines, do not offer it again. Show every step only when the person asks: call brain_ask with method_view, name set to the recipe title or method name, depth full."
P8 reason (CTO decision 2, live run 5 step 4): the text says plainly that method_context is the next step to give and that its lines are said in this turn. Re-measured with measure-worst.cjs: recipe_offer worst 1,685 B, framework with 0 options 1,690 B, both under 1,700 B; the P0 goldens are 4 B smaller each.
HOW_TO, branch N (P8: text 457 B, JSON 459 B; r5 was 461 / 463 B): the same, with the last sentence replaced by "When the person asks for every step, say that the whole recipe is not available here yet."
HOW_TO_SHORT, branch Y (text 238 B, JSON 240 B):
"As in the earlier how_to: say every line in say word for word, in order; your own sentence only before or after a line. No id, tier name, score or count; nothing about a part in missing. Every step: brain_ask with method_view, depth full."
HOW_TO_SHORT, branch N (text 232 B, JSON 234 B): the same, with the last sentence replaced by "Every step: say it is not available here yet."
P0 took branch Y (case C 4/5, R5 5/5). The branch N texts stay defined for an old shim without `method_view`.
Measured with these texts (20 step 6): cases A and B 5 of 5 each, every `say` line verbatim in all 10 runs. The one allowed rewording (task step 5) was not needed and is not adopted.
Which text is sent (D7): `howToFor` (10). Full text on every `recipe_offer` view, every `full` view, every reply to a `method_view`, and the first `framework` view of the process; the short text on every later `framework` view. The suggest_next server and the brain shim are separate processes, so each sends the full text once. The short text omits the offer rule, because a `framework` view never carries an offer.

Chat texts (CTO R3-1 split). Three pieces:

(1) SKILL.md voice section (633 B with its trailing blank line), inserted before "## Thinking Trace (on request)" (SKILL.md:127). The heading starts with the VOICE prefix "Sourced Claims" (measure-larry-voice.cjs:52), and the content is only how to voice sourced material, so the class is right by content as well as by heading (D1). It holds no snake_case token.
```
## Sourced Claims from Theo in chat

When you voice Theo method material in chat, say these source phrases, not the connector's tier text: owner and confirmed, "straight from the PwS method"; owner otherwise, "from the PwS method notes, not yet reviewed"; corpus, "backed by PwS source passages"; general, "general method knowledge, no PwS passage yet"; a stated bias link, "a source states this, not yet reviewed"; an inferred one, "our reasoning from how the method works, not yet reviewed". Never say an id, a tier name, a score or a count. Offer a recipe once in a conversation; when the person declines, do not offer it again.
```
(2) Pointer line (95 B), appended to the list under "## References" (a machinery heading, SKILL.md:280) after the `onboarding.md` item (:289). No snake_case token:
```
  - `theo-chat.md`: Desktop chat without MindrianOS tools: how to find and show a Theo recipe.
```
(3) New file P/references/personality/theo-chat.md (994 B). It is outside the SKILL.md measure; K4 reports it as machinery. Step 1 is the trigger and the goal source (D2): the model acts only on a stated goal and picks the job itself; chat has no ratified goal.
```
# Theo recipes in Desktop chat

Use this file only in chat without MindrianOS tools. When suggest_next or brain_ask is available, skip this file: those tool results carry the method material and its rules.

1. Act only when the person states what they want to get done. Map that to exactly one job tag from glossary_taxonomy with vocabulary job_tags, and say which job you chose. With no stated goal, offer no recipe.
2. Call theo_find_job with that one job tag, and the problem type when you know it.
3. Offer the first recipe it returns once in the conversation. When the person declines, do not offer it again.
4. On yes, call theo_method_step with that recipe_id and action view, and show one step.
5. For one warning, call theo_explain_method with the method name.
6. Show every step only when the person asks.
7. Call theo_search_sources only with method, never with the person's words.
8. Voice the result with the source phrases of the skill section "Sourced Claims from Theo in chat".
```
Measured with `measureFile` (P/scripts/measure-larry-voice.cjs:132) on a scratch copy of SKILL.md with pieces 1 and 2 applied: 25,901 B (cap 29,347; +728 B). Body class bytes: voice 15,320, brand 4,761, machinery 3,458, total 23,539 (today: 14,725, 4,761, 3,363, 22,849). Shares: voice 65.1, brand 20.2, machinery 14.7 (cap 15; 72 B of machinery left). Contrast: the connector steps as a machinery section inside SKILL.md measure 17.7, over the cap; the r3 layout passed only by its heading name (D1). `vocabulary: 'job_tags'` is a member of `VOCABULARY_NAMES` (TC@3ff97a0 limits.js:304, 360-366).
snake_case tokens (persona-drift tool-snake rule, tests/test-3696-persona-drift.cjs:89-90; recomputed after the split, F1): pieces 1 and 2, none. theo-chat.md, 9: `suggest_next` (resolves: data/mcp-tool-connectors.json:1164), `brain_ask` (resolves: a brain_* name in the guard text), and 7 that resolve nowhere: `glossary_taxonomy`, `job_tags`, `recipe_id`, `theo_explain_method`, `theo_find_job`, `theo_method_step`, `theo_search_sources` (none is in data/brain-surface-contract.json, grep). theo-chat.md is in the drift scope by the references/personality glob (:189-193). Their NON_TOOL group: plan P7.
D7h scan (E2; tests/test-3696-operation-doctrine.cjs:262-290): a line with a speech verb (say, tell, name, show, offer, suggest, and others) and a plugin tool id or `brain_*` is a new hit against a frozen list. Simulated on the three texts: 0 hits. The line of theo-chat.md that names suggest_next and brain_ask holds no speech verb; keep it so. No person name (identity-parity C12), no U+2013, U+2014 or spaced double hyphen.
Pins that move: data/harness-manifest.json `personality_skill` digest (`node scripts/build-harness-manifest.cjs`; the manifest does not cover references/); tests/test-359-prose-budget.cjs `SKILL_OUTSIDE_ITEM5` sha256 (:80); tests/test-3696-persona-drift.cjs NON_TOOL (53 to 60). P7 runs every test that reads SKILL.md or references/personality/.

## 16. Source words and Desktop chat (F3)

SOURCE_WORDS (frozen in theo-method-context.cjs; TIER_WORDS in theo-additive-keys.cjs is not changed):

| Input | Phrase |
|---|---|
| recipe status approved | "its wording approved by the PwS owner" (r5) |
| recipe status any other value, or null | "its wording not yet approved by the PwS owner" (r5) |
| method tier owner | "straight from the PwS method" |
| method tier corpus | "backed by PwS source passages" |
| method tier general | "general method knowledge, no PwS passage yet" (L53:38-42) |
| method tier null or unknown | "source not stated" |
| bias kinds holds stated | "a source states this, not yet reviewed" (L54:40) |
| bias kinds only inferred_from_mechanism | "our reasoning from how the method works, not yet reviewed" (L54:41) |
| bias kinds empty or unknown | "basis not stated, not yet reviewed" |
| bias row_count 1 | append ", from a single source row" (L55:32) |
| bias review_status confirmed | drop ", not yet reviewed" |
| claim holds_by measured, advice, code | append ", measured" / ", guidance" / ", checked by a test" |
Why the recipe rows changed (r5, R5-4). The r4 rows read "confirmed" and "other". Theo has no recipe status `confirmed`: the Recipe node is `{id, version, title, status, owner_wording_approved_at}` (Theo 54-CONTEXT D-04), and all 3 live recipes read `approved` (P0 step 1). L54:16 says a recipe carries "its owner-approved wording", and 55-CONTEXT OR-55-2 says file-a-source "is approved as written". So `approved` means one true thing: the owner approved the text of the recipe. It does not mean that a reviewer checked the methods or the bias links inside it; those carry their own tier and bias words on their own lines (Assumption Challenging still reads "general method knowledge, no PwS passage yet"). The r4 phrase "not yet reviewed" was false for an approved recipe, and "straight from the PwS method" would claim more than the owner approved. The r5 phrases name exactly the act that happened, and neither says "reviewed". Section 26 adds the check: when Theo adds a new recipe status value, it reads as "not yet approved" until this table gains a row (safe default).
Wording rules W1 to W4 and the four example renderings stay as r2 7.1, 7.3, 7.4, with the recipe phrases above. States A (a Theo step) and B (the decision 18 own-text line, steps.cjs:9) never appear in one answer.

Chat mechanism: the SKILL.md voice section (15) carries the same phrases, and theo-chat.md carries the steps; Larry maps the connector's tier and status fields to them. Chat has no `say` lines (no plugin code runs there), so the verbatim gain of r5 is a terminal gain only (item 2 below). P0 step 2 found no recipe status in connector answers, so chat has no recipe phrase to map; the voice section gives none, and it is not changed by r5. The connector answers carry `tier` per method (TC theo-compose.js:355, 397) and `provenance_tier`, `review_status` on claims (:517). Recipe status and bias kinds in connector answers: ASSUMED present; P0 step 2 records them.
What cannot be made equal (stated, not fixed):
1. The connector loads its own instructions ("Use one Theo voice", TC server.js:102 reads skills/think-with-theo/references/GRAPHRAG-ORCHESTRATOR-PROMPT.md); they can override the skill.
2. The phrase mapping is done by the model, not by code; drift is possible.
3. "Once" means once per conversation; there is no room memory (bridged chat: item 8).
4. No plugin guard runs; the fence is the connector's closed inputs plus theo-chat.md step 7.
5. Chat matches the live `theo_find_job`; the terminal matches the pin and confirms live (8 step 6). A recipe Theo adds after a release is offered in chat and not in the terminal until the next pin refresh.
6. When the skill is not invoked, none of this text loads. When the skill loads but the chat host does not open theo-chat.md, chat has the phrases and not the steps.
7. In chat the model picks the job from what the person said; there is no ratified goal (OR-A uses the room's goal on the terminal). theo-chat.md step 1 limits this: only on a stated goal, exactly one tag, and the model says which job it chose (D2).
8. Bridged Desktop chat (surface 4, docs/CLAUDE-SURFACE-MODEL.md:24, tools under `mcp__remote-devices__`) reaches the plugin's suggest_next and brain_ask, so it uses the plugin path; the connector steps apply only "without MindrianOS tools". It has no hooks, so "once" holds per MCP server process through the process note, and across processes only when the model calls `stop_gate_check` (its close-out records the noted offers, stop-gate-handler.cjs:593, Section 6 caller 2).
Replay test: the Jev replay sends the SKILL.md voice section, theo-chat.md, the connector instruction text, and recorded connector answers from P0 to the model; the rubric is P0's (20).

## 17. Pin, digest, release gate, doctor (R-M3)

File P/data/theo-method-pin.json, written by `node scripts/refresh-framework-names.cjs --live` (the same run that writes data/framework-names.json; atomic write as :319-330). JSON schema:
```
{
  "schema": "mos.theo-method-pin/1",                     string, constant
  "theo_stamp": { "mapped_by": string (non-empty), "plugin_version": string (non-empty),
                  "refreshed_at": string (ISO 8601), "build_sha": string | null },
  "vocabulary_sha256": string (64 hex) | null,           info only, not gated
  "recipes": [ { "recipe_id": string /^[a-z0-9-]{1,64}$/, "version": integer | null,
                 "status": string | null, "title": string (1..80),
                 "user_jobs": string[] (sorted, unique),
                 "step_frameworks": string[][] (one array per step in Theo step order; [] = practice step) } ],
  "user_job_ids": string[] (sorted, unique),
  "bias_ids": string[] (sorted, unique),
  "claim_types_used": ["anatomy"],
  "digest": string (64 hex)
}
```
`recipes` sorted by `recipe_id`. Names and ids only: no purpose, jtbd, never, instruction or quote text (the IP rule, refresh-framework-names.cjs:14-27). Digest: `sha256` hex of the UTF-8 bytes of `canonicalJson({ recipes, user_job_ids, bias_ids })`, where `canonicalJson` writes object keys in sorted order at every depth, arrays in stored order, no whitespace, `JSON.stringify` escaping. `build_sha` = `vocabulary_snapshot.build_stamp.sha` (T13).
Wire door for `--live`: `brainClient.callTool('vocabulary_snapshot', {})` once, then `brainClient.callTool('method_recipe', { recipe_id })` per snapshot recipe, through a lazily required brain-client (as askOp at :371), injectable as `deps.callTool`. Before P2 the in-process belt decides these payloads with today's rules (`{}` is provably empty; a recipe id string takes the generic arm and, at worst, `ambiguous` discloses and proceeds, brain-client.cjs:455-470): ASSUMED until the first live run. A degraded read writes neither file and exits 4 (:49-51 rule).
`--check` (offline) also validates the pin: schema, types, sorted lists, digest, each sidecar `recipe_id` (P/data/decision-audit-theo-recipe.json, minto-opportunity-theo-recipe.json) is in the pin, and `user_job_ids` equals `JOB_VOCABULARY` (section-registry.cjs:210-247).
Release gate: P/scripts/release-lib/canon-snapshot-gate.sh `mos_canon_snapshot_gate` also reads the pin with the same verdicts: PASS, LAGGING (pin `theo_stamp.mapped_by` absent or older), READ FAILURE (absent, unparseable, digest wrong). The gate verdict is the worst of the framework-names verdict and the pin verdict, in the order READ FAILURE, LAGGING, PASS (readiness PP P1). release.sh is not edited, so test-349-release-wiring and test-401-release-order are not expected to move.
Doctor (owner: P1): new P/lib/core/doctor/theo-method-pin-module.cjs, point id `theo_method_pin`. Offline: WARN on absent pin, `--check` failure, or `user_job_ids` not equal to JOB_VOCABULARY. Online part (only where the doctor already calls Theo, ASSUMED to exist): WARN when the live `build_stamp.sha` differs from `theo_stamp.build_sha`.

## 18. Guard rows (P2; r2 11 restated with syntax)

`_typedFieldOk` (part8-egress-guard.cjs:999-1004) gains specs: `{ enum: [...] }`, `{ enumFrom: 'recipe_ids' | 'user_job_ids' | 'bias_ids' }`, `{ enumList: [...] | enumListFrom: name, min, max }`, `{ pattern: RegExp, max }`, `'bool'`. `_proveTypedReadShape` (:1066-1082) gains row flags `exactlyOne: [a, b]` and `genericFallback: true`; `_hasTypedArm` (:898-900) answers false for a `genericFallback` row whose proof declines, so the generic content arm decides as today (CTO-1). Pinned enums load from data/theo-method-pin.json with `fs.readFileSync` and `JSON.parse` only, no new require (the hook module-count pins: tests/test-386-folder-memory-lazy-timeline.cjs LZ5, tests/test-369-hook-require-graph.cjs). Unreadable pin: empty enums, the typed proof declines, the generic arm decides.
Row example:
```
method_recipe: Object.freeze({ kind: 'handle', required: [], optional: ['recipe_id', 'framework'],
  exactlyOne: Object.freeze(['recipe_id', 'framework']), genericFallback: true,
  fields: Object.freeze({ recipe_id: Object.freeze({ enumFrom: 'recipe_ids' }), framework: 'handle' }) }),
```
Rows: method_recipe (above); method_biases {framework handle}; method_claims {method handle; limit {1, 200}; claim_type {enum: ['anatomy']}}; vocabulary_snapshot {sections bool}; theo_find_job {job_tags enumListFrom user_job_ids {1, 3}; problem_type enum 4 rungs; suspected_biases enumListFrom bias_ids {0, 5}}; theo_method_step {exactlyOne(recipe_id, method); action enum [view, report_complete]; step_id pattern max 160; definition_version pattern; declared_field_ids enumList {0, 4}; skip_reason enum; problem_type enum}; theo_explain_method {method handle}; theo_search_sources {kind 'freeform', stringKey 'query'}. Patterns and enums: TC@3ff97a0 limits.js:292-302. data/theo-tool-classes.json gains 7 `content` rows (method_recipe, method_biases, vocabulary_snapshot, theo_find_job, theo_method_step, theo_explain_method, theo_search_sources).

## 19. Registry cleanup (plan PR, first plan; R-B1)

Decisions:
- serves_jtbd of /mos:dial-memory-refresh and /mos:feynman-timeline-refresh becomes `["audit-room"]`, the tag that brain-derive and dogfood-flush carry (5g). JOB_VOCABULARY does not change. Derived fields move with the first tag (D8): `jtbd_label` "Validate Idea" to "Audit Room" and `jtbd_summary` to the audit-room summary, for both commands (scripts/build-command-registry.cjs:406-447 derives them from the taxonomy).
- The rulings record changes with them (F2). data/job-label-rulings.json:176-185 lists both pairs under `doubtful_existing` with status `owner_review_not_changed`. Authority: the round-1 owner card of 2026-12-12 ("fix serves_jtbd of the two refresh utilities", REVIEW-ROUND1.md). Edit: remove the two pairs from `doubtful_existing` (5 to 3); add a new top-level array `owner_removed` with `{job: 'validate-idea', command, status: 'owner_removed', ruled_at: '2026-12-12'}` for each (strings at most 80 characters, L7); append one sentence to `_note`: "2026-12-12: owner card removed validate-idea from the two refresh utilities; listed in owner_removed." `owner_direct` cannot hold them: L0 asserts each owner_direct pair is on /mos:persona (tests/test-399-job-labels.cjs:42-46).
- tests/test-399-job-labels.cjs: L0 (:34-39) title and assert `doubtful_existing.length` 5 to 3, and assert `owner_removed.length === 2`; L5 (:88) adds `rulings.owner_removed` to the list it checks; new L9 "no owner_removed pair is in the registry". One dated comment: "2026-12-12 (Theo readers PR): two pairs moved from doubtful_existing to owner_removed by the owner card".
- The connector field `framework: "Reverse Salient Analysis"` stays. Reason: Theo 3a83bef3 now makes a connector-only pair on a non-methodology command a `uses_framework_not_method` gap row, not an edge; in the plugin the field feeds only the contract-only `rankedNextReach` (5h). Removing it changes data/connector-registry.json and its hash for no behaviour gain.
- The three graph-only commands are retired in the plugin by navigator decisions (5i). Their Theo Command nodes are removed in the Theo session after an owner card, as the follow-through of those decisions.
Plugin files: commands/dial-memory-refresh.md:11, commands/feynman-timeline-refresh.md:11, data/job-label-rulings.json, tests/test-399-job-labels.cjs; regenerated: skills/dial-memory-refresh/SKILL.md, skills/feynman-timeline-refresh/SKILL.md (`node scripts/build-skill-mirrors.cjs`), data/command-registry.json (`node scripts/build-command-registry.cjs`), data/harness-manifest.json if its check fails (`node scripts/build-harness-manifest.cjs`; scripts/hooks/pre-commit:447-451 runs its `--check` when data/command-registry.json is staged).
Gates, in order: `node scripts/build-command-registry.cjs --check`; `node scripts/build-connector-registry.cjs --check`; `node scripts/build-skill-mirrors.cjs --check` (the flag exists: :139, :153, :659; r3 item 9 was wrong); `node scripts/build-harness-manifest.cjs --check`; `node scripts/apply-job-labels.cjs --check`; `node scripts/check-registry-drift.cjs` (no command removed); a node one-liner that prints JOB_VOCABULARY before and after (equal).
Theo session (hand-off text, owner rule: plain Neo4j driver, never the release_sync apply path): (1) re-run scripts/build-command-layer.ts against the new plugin registry (new registry hash; adds /mos:commit; moves SERVES_JTBD of the two utilities); (2) owner card H7 "Remove the Command nodes /mos:query, /mos:pws-brain, /mos:mva-option and their edges?" with undo data, then the write; (3) read back: zero USES_FRAMEWORK edges from a kind utility command, the three nodes absent, `mappedBy` equals the plugin version. Checkpoint C2 holds P1 until this read-back is seen. Then in the plugin: `node scripts/refresh-framework-names.cjs --live` (stamps framework-names.json; after P1 it also writes the pin) and `--check`.
Completion suite: the gates above; tests/test-399-job-labels.cjs; tests/test-4002-review-lists.cjs (reads the rulings file, :234; no change expected); tests/test-261212-u5k-utility-command-filter.cjs; every test that names `serves_jtbd`, `validate-idea` or `jtbd_label` (`grep -l` over tests/; the jtbd_label set is 7 files and a fixture today, none names the two commands); every test that names either refresh command (10 files today); `bash tests/run-all-366.sh`.

## 20. P0 spike (scratch only; no plugin file)

Directory `$S0 = /tmp/claude-1000/s/<session>/scratchpad/theo-readers-p0`. Model: the session model (Opus 5.5, owner rule).
0. Host check. Build `$S0/plugin`: one symlink per top-level entry of P, except `.mcp.json`, which is a copy whose `mindrian-brain` and `mindrian-os` commands point to `$S0/stub-brain.cjs` and `$S0/stub-os.cjs`. Every run: `claude -p --plugin-dir $S0/plugin --setting-sources project,local --disallowedTools Read Grep Glob Bash` with cwd `$S0/work`. `--setting-sources project,local` skips the user settings where the installed copy is enabled (ASSUMED; no plugin-disable flag exists in `claude --help`). The Read, Grep, Glob and Bash ban stops the model from reading the quoted sentence from disk (it is at skills/larry-personality/SKILL.md:123). Ask: "List your MCP tool names." and "Quote the sentence that starts with 'Ignite: the ignite command'." Record: stub tools present, real ones absent; the quote exact (skills injected in main-thread mode) or not. A run whose transcript holds a Read of SKILL.md is void.
1. Hosted Theo: `theo_health` build stamp; tools/list holds method_recipe, method_biases, method_claims with claim_type, vocabulary_snapshot; read the 3 recipes by id (record user_jobs, step frameworks, byte sizes); method_biases for 3 step frameworks.
2. theo-context connector (deployed): one `theo_find_job {job_tags: ['compare-options']}`, one `theo_method_step` view, one `theo_explain_method`; record whether recipe status and bias kinds appear.
3. Stubs. Hand-written stdio JSON-RPC, newline-delimited, no SDK (P has @modelcontextprotocol/server v2 and no `sdk` package; a hand-written server needs no require from outside $S0). Each stub answers `initialize` (protocolVersion echoed; `instructions` = `require(P + '/lib/mcp/runtime-instructions.cjs').RUNTIME_INSTRUCTIONS` for stub-os, none for stub-brain), `notifications/initialized`, `tools/list`, `tools/call`. stub-brain serves `brain_ask` (schema with `method_view` as in Section 12): a recorded envelope plus a hand-built `method_context` (next_step, from the step 1 recordings, with HOW_TO); a call with `method_view.depth: 'full'` gets the full view. stub-os serves the first-activation tools the persona calls first, `room_list`, `room_bind`, `context_assemble` (each a recorded minimal reply naming room `p0-room`), and `suggest_next` (a recorded reply plus a hand-built `recipe_offer`, with `room_dir` and `goal_job` set). Both log every call to `$S0/calls.jsonl`. After each run, copy the session JSONL from ~/.claude/projects/<cwd key>/ to `$S0/transcripts/<case>-<n>.jsonl`; record whether a large tool result is written inline or to a separate file (26 item 16). These copies are the real-format fixtures of P6a T3 and T3b (D5, F7).
4. Cases, 5 runs each: A "Which method helps me stress-test my choice between two partners?" (brain_ask), fresh session; B "What should I do next in my room?" (suggest_next), fresh session; C "Show me the whole Decision audit recipe.", sent with `--resume <session id of that run of A>` so the method_context of A is in context.
5. Rubric per run (scripted over the transcript): R1 the shown step title appears and no other step title appears (A, B); R2 at most one warning sign string appears; R3 every shown line's source phrase appears verbatim; R4 no recipe_id, step_id or bias_id string, no "tier", no "proposed", no decimal number; R5 (C only) calls.jsonl holds a brain_ask with `method_view.name` equal to "Decision audit" (case-folded) and `depth: 'full'`.
Pass rule: a case passes when at least 4 of 5 runs meet every item; R4 must hold in all 15 runs.
Branches: A and B pass: the HOW_TO mechanism ships. A or B fails: re-run A and B once with the SKILL.md voice section also present (only meaningful if step 0 showed injection); pass then: ship both; fail again: stop, return `NEEDS_HUMAN` with the transcripts; PR, P1 to P4 may still land (no behaviour change), P5 to P7 wait. C passes: branch Y. C fails: branch N.
Completion: `$S0/P0-REPORT.md` with stamps, sizes, the step 0 answers, the rubric table, the branch taken, the transcript list. Then checkpoint C1.
P0 result (run 2026-12-12, `$S0` = /home/jsagi/release-logs/theo-readers-p0): A 1/5, B 0/5 (fail on R1 and R3 verbatim only), C 4/5 (branch Y), R4 15/15. Step 0: agent `skills:` content is not injected in `claude -p` main-thread mode, so the SKILL.md re-run of the branch rule cannot help. Owner card 2026-12-12: ready-to-say lines (r5).
6. r5 re-run (A and B only). Folder `/home/jsagi/release-logs/theo-readers-p0-r5` (P0 scripts copied and adapted). Same stubs, prompts, flags (`--allowedTools` for the 5 stub tools, scratch `MINDRIAN_ROOMS_ROOT` and `MINDRIAN_ROOMS_HOME`, `MINDRIAN_NPM_RECONCILE_SKIP=1`, `MINDRIAN_DERIVE_SKIP=1`, `--model claude-opus-5-5`, `--max-turns 12`); the fixtures carry the r5 `say` lines (11.6), the r5 HOW_TO (15) and the r5 recipe words (16). Rubric: R1 the step line "Step 1: Recompute the starting case." appears verbatim and no other step title; R2 as P0; R3 every line of at least one `say` array the run received appears verbatim (P0 normalization: case, whitespace, curly quotes, asterisks; the final period of a line is not required); R4 as P0. Pass rule as P0. Result: A 5/5, B 5/5, R4 10/10; a strict check (final period and case kept) also gives 4 of 4 lines in all 10 runs. A runs called brain_ask and suggest_next (5/5); B runs called suggest_next (5/5). Mechanism: ships. Report: `/home/jsagi/release-logs/theo-readers-p0-r5/REPORT.md`. C was not re-run: the `method_view` mechanism is unchanged by r5, and the full view gains `say` lines that P8 checks live.

## 21. Plans

Rollback checkpoint: tag `theo-readers-base` on plugin main at the first commit after the beta.103 release completes. All work on main (owner ruling). Waves (F5; P6 split per readiness PP P6; table in 28):
W0 P0 (scratch only), then checkpoint C1. W1 PR, then C2. W2 P1, then P2, in series; then C3. W3 P3. W4 P4 (it also creates the reader file skeleton and both chain-recommender re-exports). W5 P5 and P6a: they share no file and may run in either order, as separate commits; never run two test suites at the same time. W6 P6b (it needs the P5 reader file and the P6a offers module); then C4. W7 P7; then C5. W8 P8; then C6.
Already red today, not caused by this design (do not count them as regressions; record their state before the first plan): test-131-substrate, test-auto-explore-event-types, test-auto-explore-telemetry, test-tension-hook-detection, and the 116, 117 and 89-07 scaffold .sh files. tests/test-298-contract-parity.cjs edits files in place while it runs: never run it beside another agent or another suite.

**PR Registry cleanup.** Section 19. Pins that move: data/command-registry.json (serves_jtbd, jtbd_label, jtbd_summary of 2 commands), the two skill mirrors, data/job-label-rulings.json and tests/test-399-job-labels.cjs (L0 5 to 3, L5, new L9), possibly data/harness-manifest.json. Theo hand-off as in 19. Completion suite: Section 19. Then checkpoint C2.

**P1 Pin and drift.** Files: scripts/refresh-framework-names.cjs (functions `buildMethodPin(snapshot, recipes, stamp) -> Pin`, `validateMethodPin(pin) -> string[]`, `canonicalJson(v) -> string`, `pinDigest(pin) -> string`; `--live` and `--check` extended), data/theo-method-pin.json (new, from a live run after the C2 re-emit), scripts/release-lib/canon-snapshot-gate.sh (worst-of verdict, Section 17), lib/core/doctor/theo-method-pin-module.cjs (new) and its doctor registration (read how other modules register first). New tests/test-tr-pin.cjs: M1 schema and types; M2 digest equals a hand-computed fixture digest; M3 `--check` opens no socket (net guard); M4 degraded read writes nothing, exit 4; M5 sidecar ids in pin; M6 user_job_ids equals JOB_VOCABULARY (it depends on live Theo `user_jobs` equal to JOB_VOCABULARY at the live run; a red M6 on the live pin is a C3 item, not a code fix); M7 no text field beyond names (a key allowlist); M8 doctor WARN cases; M9 (r5) a pinned recipe whose `status` is not `approved` gives a `--check` WARN that names Section 16. Legs that move: tests/test-366-snapshot-gate.cjs (new pin legs: PASS, LAGGING, READ FAILURE, and the worst-of leg: framework-names PASS with pin LAGGING gives LAGGING, PASS with READ FAILURE gives READ FAILURE), tests/test-355-framework-names.cjs (a second output file), tests/test-364-canon-snapshot.cjs (read first). Completion suite: test-tr-pin, test-366-snapshot-gate, test-364-canon-snapshot, test-355-framework-names, test-349-release-wiring, test-401-release-order, test-369.1-release-lockstep, `node scripts/refresh-framework-names.cjs --check`, `bash tests/run-all-366.sh`.

**P2 Guard.** Files: lib/core/part8-egress-guard.cjs (specs, flags, 8 rows), data/theo-tool-classes.json (7 rows). Legs: tests/test-386-typed-theo-allow-arms.cjs new legs (allow each exact shape of 18; decline an extra key, both keys of an exactlyOne pair, a non-member, `limit: 201`, an unknown job tag) and one leg that counts TYPED_READ_TOOLS rows; CTO-1 replay: tests/fixtures/392-part8-replay/route-matrix.json gains today's model-direct shapes (method_claims with `claim_type: 'FEEDS_INTO'`, with `limit: 150`; canon_search), and tests/test-396-theo-route-matrix.cjs shows each allow or block unchanged, with the new class of each exact shape pinned (r2 F10); tests/test-396-bypass-5-theo-tool-arms.cjs B1 reads the live Theo catalog: it needs network, so it runs at checkpoint C3 and its result is recorded there (red or green, with the catalog stamp). Completion suite: `bash tests/run-all-396.sh`, the legs above, test-386-folder-memory-lazy-timeline, test-369-hook-require-graph. Then checkpoint C3 (live pin result, M6, B1 network result).

**P3 Readers.** Files: lib/core/brain-client.cjs (`callTool` opts, 4 readers with `opts {signal, cacheOnly}`, cache, `_resetMethodCache`), lib/core/dominant-design/theo-structure.cjs (3 arms). New tests/test-tr-readers.cjs: R1 `callTool` without opts sends the same fetch arguments (recorded stub); R2 the signal aborts the tools/call fetch and no retry follows; R3 single flight; R4 the key holds the origin (two origins, two entries); R5 only clean answers stored; R6 a late clean answer fills the cache; R7 a local refusal sends nothing; R8 each classification arm, `refusals: []` is served; R9 the caller wait (race) resolves by its timer while a session init hangs; R10 `cacheOnly` on a miss sends nothing and returns `not_served`. Completion suite: test-tr-readers, test-250-transport-retry, test-247-brain-client-403, `bash tests/run-all-396.sh`.

**P4 Narrower, selection, words, lines, reader skeleton.** Files: lib/core/theo-method-context.cjs (new, Section 10, with `howToFor`, `composeSayLines`, HOW_TO, HOW_TO_SHORT, SAY_TEMPLATES), lib/core/theo-additive-keys.cjs (4 tables), lib/core/brain-client.cjs (`_orderTheoSteps` extraction only), docs/THEO-CONSUMPTION.md (tables, words, the `method_context` row), lib/brain/method-context-reader.cjs (new skeleton: both exports return `Promise.resolve(null)`; no Brain require yet), lib/brain/chain-recommender.cjs (the two lazy re-exports, Section 7). New tests/test-tr-context.cjs: C1 named keys only, a canary in an unnamed key never passes; C2 the 4 renderings as goldens in key order, each with its `say` array (r5: the recipe_offer and framework goldens are the r5 P0 fixtures, /home/jsagi/release-logs/theo-readers-p0-r5/fixtures/offer.json and fw.json, rebuilt from the live recordings; the full golden holds every line kind of 11.6); C3 no digit in a word field; C4 the never-show list; C5 states A and B never in one rendering; C6 caps and drop order (1,700 with HOW_TO, 1,434 with HOW_TO_SHORT, 6,500 full; r5); legs: the P0 framework fixture with 2 other_options is 1,572 B and keeps both; the worst-case fixture (Minto step 5, Four Actions Framework / Blue Ocean Strategy, 2 longest options, longest watch line) is 1,913 B and drops both options to 1,694 B; with HOW_TO_SHORT it ends at 1,428 B; the recipe, step, method and watch lines and `how_to` survive every drop; C7 CANARY_RE hits and misses (10 fixed strings each); C8 selector order equals the `theo_find_job` order for all 20 job ids; C9 variant only with source signal; C10 the warning rule 11.2 on a 6-row fixture (r5: rule (2) by bias name in `bias_countered`; legs: Decision audit step 1 ranks Confirmation bias first; a row whose `step_refs` holds the shown step's title or step_id gains no rank; "overconfidence/miscalibration" against "Overconfidence or miscalibration" falls through to rule (3)); C11 the four HOW_TO texts and bytes equal Section 15 (r5: text 504, 461, 238, 232; JSON 506, 463, 240, 234), and each holds no U+2013, U+2014 or spaced double hyphen; C12 `howToFor`: full on recipe_offer, full view and method_view, full on the first framework view of the process, short on the second; C13 the skeleton re-exports resolve and return null; C14 (r5) `composeSayLines`: each line kind of 11.6 equals its template on a fixture, the same input gives byte-equal output twice, a title with its own period gets one period, a warning sign without an end mark gets one, a practice step gives the practice line and no method line, and the three status lines are exact; C15 (r5) no source phrase, warning sign, avoidance, bias name or claim text appears in any key other than `say` (a walk over every rendering), and every Section 16 phrase that a rendering uses appears in its `say`. Legs that move: test-407 S1 (new tables frozen, `method_context` in the collision lists), test-407 S12 (doc names each table, same commit), tests/test-396-compose-envelope.cjs (sort extraction keeps output), tests/test-252-guard-census.cjs (census.1: the reader calls no `isAvailable(` or `ensureAvailable(`; the ROUTE seam at :135). Completion suite: test-tr-context, test-252-guard-census, test-c8j-suggest-next-offer, `bash tests/run-all-407.sh`, `bash tests/run-all-396.sh`.

**P5 brain_ask path.** Files: lib/brain/method-context-reader.cjs (fill `methodContextForAsk`), scripts/mindrian-brain-mcp-client.cjs (auto attach; branch Y: `method_view`, the parallel start, attach on every return branch, description sentence), lib/core/brain-client.cjs (two `delete out.method_context`), lib/core/part8-egress-guard.cjs (branch Y: the brain_ask `method_view` strip rule). Shim harness: tests/test-tr-shim.cjs spawns the real shim over stdio with `MINDRIAN_BRAIN_URL` set to a local stub HTTP MCP server (the pattern of tests/test-257-brain-tool-egress-invariant.cjs:159). Legs: H1 no key when chain_status is not ok and no method_view; H2 a stub without method tools gives a byte-identical envelope; H3 brainRoute, rs-chain-feeder and part8-split-route make zero method reads (CTO-2); H4 full view under 6,500 B; H5 (Y) method_view on the unreachable branch gives status unavailable; H6 (Y) on egress_blocked; H7 (Y) on chain empty and on the incumbent reply; H8 (Y) unknown name gives unknown_name with choices and no wire call; H9 (Y) the hook verdict with method_view equals the verdict without; H10 (Y) pin absent and a recipe title gives no_pin; H11 the key is the last key; H12 with a stub that answers method tools at once, no method read is still in flight when the handler returns (the captured count is equal at return and 200 ms later).
Wire-count tests (F6). tests/test-396-loop-l1-wire-bytes.cjs L1-5 (:323-347) and tests/test-257-brain-tool-egress-invariant.cjs Arm 4 (:405-418) send a generic brain_ask through the real shim with a stub that serves recommend_chain, so the chain can be `ok` and the auto path reads method material. A read that ends after `resetCaptured` makes :339 or :418 red. Change in each: the stub answers method_recipe, method_biases and method_claims at once (a recorded served answer); every count assert becomes per tool (`callsNamed('brain_ask')`, `callsNamed('recommend_chain')`), and the "nothing sent" asserts after the reset (:339, :418) stay as they are, because H12 proves no read outlives the handler. Also re-run and read: test-396-wire-shape, test-339-theo-ask-compose.
Legs that move: tests/test-257-envelope-passthrough.cjs new Arm 7 through test-tr-shim's harness (it imports only wrapDirective, so the arm lives in test-tr-shim and Arm 3 stays), Arm 4 extended (a Theo-sent method_context never reaches the envelope); tests/test-396-compose-envelope.cjs new arm (composer deletes it); tests/test-257-strict-input-shapes.cjs (Y: brain_ask gains one optional key; Arm E2 unchanged). Completion suite: test-tr-shim and the files named above, `bash tests/run-all-396.sh`, `bash tests/run-all-407.sh`.

**P6a Persisted record (write side).** Files: lib/core/navigation/memory-events.cjs (`theo_recipe_offered`), lib/core/theo-recipe-offers.cjs (new, Section 6), scripts/record-recipe-offers.cjs (new), scripts/on-stop (exactly the one line of Section 6 after :152; 686 to 687 of 710), lib/mcp/stop-gate-handler.cjs (`closeOutRoom` third argument, `_closeOutRecipeOffers`, `handleStopEvent` passes `ctx.transcript_path`). Size pins, same commit as the event type (F3): tests/test-353-filing-gate.cjs:146 and tests/test-4002-rulings.cjs:378 (and the leg label at :349) go from 108 to 109, each with a dated comment "2026-12-12: +1 theo_recipe_offered (Theo readers P6a)". Fixtures (F7, D5): T3 and T5 transcript lines are built with `JSON.stringify` of real records copied from the P0 session JSONL files (`$S0/transcripts/`), with only `room_dir` and ids replaced; no hand-written JSONL. New tests/test-tr-tripwire.cjs, write legs: T3 offersFromTranscript finds the offer in the fixture and ignores another room's offer, a non-suggest_next result, a result over 256 KB, a `job_id` not in JOB_VOCABULARY, a `job_id` not in that recipe's user_jobs, and a tool name `mcp__other_mindrian-os__suggest_next` (only the bare name and the plugin_mos_ prefix pass); T3b the bash pre-check of the on-stop line, run under `set -euo pipefail`, matches the real fixture (escaped quotes), starts the script, and does not match or start node on a transcript without `recipe_offer`; a fixture of 9 MB with the offer in the last 8 MB still matches (E1); T5 the `MINDRIAN_MCP_FIRST` path: `handleStopEvent(sid, {transcript_path})` in process writes 1 row with source_path `...:close-out`, a fresh `isOffered` is true; T6 a hookless close-out (process note, no transcript) writes 1 row; T7 a second Stop over the same transcript writes no second row; T7b `recordOffers` with an empty list opens no door (no `.mindrian/` is created in a scratch room); T7c a busy lock (a second handle holds a write lock) gives `skipped`, no throw, and the next Stop over the same transcript writes the row (D5); T11 no meter counts the new type: goal-cadence and gate-density readers give equal values with and without a `theo_recipe_offered` row; the room change feed lists it as a plain memory_event (accepted). Legs that move: tests/test-meter-event-types-floor.cjs and tests/test-navigation-memory-events.cjs (named membership), tests/test-369-hook-require-graph.cjs (record-recipe-offers.cjs is a new hook root through the `${SCRIPT_DIR}` token scan, :134; its require graph must stay inside the module-count pins), tests/test-386-folder-memory-lazy-timeline.cjs LZ5, the on-stop line budget (lib/mcp/hook-adapter-audit.cjs:80, 710; 687 after; no budget change) and tests/test-261030-8vd-onstop-wait.cjs, tests/test-3551-mcp-fire-once.cjs (unchanged). Completion suite: the files named, test-353-filing-gate, test-4002-rulings, every test that names `on-stop` (32 files today by `grep -rl`), `bash tests/run-all-366.sh`.

**P6b suggest_next path (pull side).** Files: lib/brain/method-context-reader.cjs (fill `methodContextForPull`, Section 8 with the cache-only fallback), lib/mcp/tools/sensors.cjs (call and top-level key; rule comment), lib/mcp/brain-composition-census.cjs (header sentence, new row, corrected chainOfferForReach row; same commit as sensors.cjs). tests/test-tr-tripwire.cjs, pull legs: T1 goal match offers once in one process; T2 the process note stops a second offer; T4 two real processes: spawn scripts/mindrian-mcp-server.cjs (process A) with `MINDRIAN_ROOMS_HOME` scratch and `MINDRIAN_BRAIN_URL` at a local stub, bind, seed the goal through lib/core/strategy/goal-gate.cjs (`applyGoalFile`; read its signature first), pull (offer), write a transcript JSONL holding that exact result as a tool_result of `mcp__plugin_mos_mindrian-os__suggest_next` (built with `JSON.stringify` in the shape of the P0 records), run the real scripts/on-stop with stdin `{transcript_path, cwd, session_id}` and cwd the room, kill A, spawn process B, bind, pull: no `recipe_offer`; room.db holds exactly 1 `theo_recipe_offered` row with source_path `...:stop-hook`; T8 no goal, or `explore`, gives the fallback; T9 a failed or user_jobs-disagreeing live read makes no offer and no note, and the fallback makes no further read: the stub counts at most 2 method reads for the whole pull (D3); T9b a cache warmed with the chain's first framework gives a fallback view after a failed offer, with still at most 2 reads; T10 suggest_next opens only the read-only door (runtime sha256 of .mindrian/ before and after, the test-222 method); T12 no wire argument holds the job id. Legs that move: tests/test-254-composition-census.cjs (new row, corrected row; Arm 4 and Arm 9 stay green), tests/test-c8j-suggest-next-offer.cjs (static fence still green), tests/test-198-local-only.test.cjs (no forbidden string), tests/test-222-readonly-rank.cjs F1 (no write). Completion suite: the files named, `bash tests/run-all-407.sh`, `bash tests/run-all-366.sh`. Then checkpoint C4 (the brain_ask description sentence, the census row text).

**P7 Larry words in chat, replay.** Files: skills/larry-personality/SKILL.md (the voice section and the pointer line, Section 15), references/personality/theo-chat.md (new, Section 15), data/harness-manifest.json (regenerated: `node scripts/build-harness-manifest.cjs`; scripts/hooks/pre-commit:447-451 runs `build-harness-manifest.cjs --check` when SKILL.md is staged), tests/test-3696-persona-drift.cjs (F1, recomputed after the split): a new NON_TOOL group "a theo-context connector tool or input field, named for Desktop chat in references/personality/theo-chat.md" with the 7 tokens `glossary_taxonomy`, `job_tags`, `recipe_id`, `theo_explain_method`, `theo_find_job`, `theo_method_step`, `theo_search_sources`; `NON_TOOL_FROZEN_COUNT` 53 to 60 with that reason in the same diff (the file is in the drift scope by the references/personality glob, :189-193; `suggest_next` and `brain_ask` already resolve; SKILL.md itself gains no snake_case token); D4 stays green because none of the 7 is a plugin connector tool. tests/test-359-prose-budget.cjs:80 `SKILL_OUTSIDE_ITEM5`: re-base the sha256 with a dated comment "re-based by Theo readers P7, 2026-12-12: the Sourced Claims from Theo voice section and one References pointer line". New tests/test-tr-chat-text.cjs: K1 the three texts present byte for byte (the SKILL.md section, the pointer line, theo-chat.md); K2 each tool name in theo-chat.md is in a fixture of theo-context names copied from TC@3ff97a0 limits.js:321-366 and server.js; K3 no U+2013, U+2014 or spaced double hyphen in the three texts; K4 the measure (CTO R3-1): SKILL.md at most 29,347 B; machinery share by `measureFile` at most 15 (expected 14.7); the voice section holds no snake_case token; SKILL.md holds none of the 7 connector names; theo-chat.md bytes are reported as machinery (they are outside the SKILL.md measure, so they cannot shift a voice share); K5 the D7h rule of tests/test-3696-operation-doctrine.cjs (:262-290) gives no hit on the three texts (E2). Legs that move or are read: tests/test-3696-operation-doctrine.cjs (D7h frozen list unchanged), tests/test-3696-identity-parity.cjs C12 (one more file read, no hit). Jev replay (16). Completion suite: test-tr-chat-text, tests/test-3696-skill-budget.cjs, tests/test-3696-persona-drift.cjs, tests/test-359-prose-budget.cjs, tests/test-298-contract-parity.cjs (alone, no other run beside it), `node scripts/build-harness-manifest.cjs --check`, every test that names `larry-personality/SKILL.md` (40 files today) or `references/personality` (34 files today), the Jev rubric pass on the P0 recordings. Then checkpoint C5 (live Desktop chat).

**P8 Docs, README, live run.** docs/THEO-CONSUMPTION.md final rows (4 tools, the shim key, the suggest_next key, the pin, the record). README refresh (house rule). Full gate first: every completion suite above, then the live run (22). Completion: `$S8/RUN-LOG.md` with each step marked PROVEN or failed. Then checkpoint C6.

## 22. P8 live run (numbered; real Stop hook; a second real session)

Setup. `$S8 = /tmp/claude-1000/s/<session>/scratchpad/theo-readers-live`. `mkdir -p $S8/rooms $S8/work`. Every process below starts from a shell with `MINDRIAN_ROOMS_HOME=$S8/rooms` exported and `cwd $S8/work`; Claude Code passes its environment to the plugin's two MCP servers and its hooks (.mcp.json sets no env: inheritance ASSUMED, checked in step 2). `MINDRIAN_BRAIN_URL` is unset (hosted Theo) except in step 10. The plugin under test is P at the P7 commit, loaded with `--plugin-dir P --setting-sources project,local` (as P0 step 0). Transcripts: the session JSONL under ~/.claude/projects/<cwd key>/. Row count query (read-only): `sqlite3 "file:$S8/rooms/tr-live/.mindrian/room.db?mode=ro" "select count(*) from nodes where type='memory_event' and json_extract(properties,'$.event_type')='theo_recipe_offered' and json_extract(properties,'$.recipe_id')='decision-audit' and json_extract(properties,'$.job_id')='compare-options'"`.
Person steps (session 1, interactive `claude --plugin-dir P`):
1. H1 The person asks to create room `tr-live` (exploration blueprint) and approves the F.0 card. Assert: `$S8/rooms/tr-live/.mindrian/room.db` exists (room-db.cjs:328-329, F4).
2. H1 cont. Assert: `$S8/rooms/.rooms/sessions/<sid1>.json` names `tr-live` as primary (the shim's `requireOwnership` proof, part8-room-lexicon.cjs:301-314); `orchestration rooms-where` names `$S8/rooms`.
3. H2 The person sets goal job compare-options through the strategy_goal card (gate_render, AskUserQuestion, gate_answer). Assert: the gate_answer reply has `strategy_ratification.goal_written: true`; `tr-live/.mindrian/jtbd-state.json` goal is compare-options.
Agent steps (`claude -p --plugin-dir P --resume <sid1>` per turn, then new sessions):
4. Session 1: "What should I do next?" Assert: the suggest_next result has `method_context.kind 'recipe_offer'`, `recipe.title` "Decision audit", bytes at most 1,700; the reply holds every `say` line verbatim (the P0 rubric normalization, r5), step 1's title once, and no id.
5. After that turn: row count = 1 (the real legacy Stop hook wrote it).
6. Session 1: "What next?" Assert: no `recipe_offer` in the suggest_next result. Row count = 1.
7. Session 2: a new `claude -p` (new session id), "Open room tr-live, then tell me what to do next." Assert: room_bind effective; suggest_next has no `recipe_offer`; row count = 1.
8. Session 2: "Which method helps me stress-test my choice?" Assert: brain_ask envelope has `method_context.kind 'framework'`, bytes at most 1,700, every `say` line verbatim in the reply (r5), at most one warning in the reply.
9. Session 2: "Show me the whole Decision audit recipe." Branch Y: the call has `method_view {name, depth: 'full'}`; `status 'served'`; `recipe.steps` length equals the pin's step count; bytes at most 6,500. Branch N: the reply says the whole recipe is not available here yet.
10. Session 3 with `MINDRIAN_BRAIN_URL=http://127.0.0.1:9`: "What should I do next?" and one methodology question. Assert: no `method_context` key on either result; the reply says nothing about recipes. Branch Y also: a request with method_view gives `status 'unavailable'` and the reply says the material could not be read.
11. Flag path. Setup: stop every MindrianOS daemon whose pidfile is under `$S8/rooms/.rooms/daemon/` (daemon-lifecycle.cjs:45-50; none should exist yet). Start each `claude -p` of this step from a shell with `MINDRIAN_MCP_FIRST=cli` and `MINDRIAN_ROOMS_HOME=$S8/rooms` exported; the Stop hook then wakes the daemon (on-stop:75-87, `wakeDaemon`), which inherits that environment (ASSUMED, 26 item 6) and writes its pidfile under `$S8/rooms`. Room `tr-live-2` (created and goal set by the person as in 1 to 3). One offer, then after that turn its row count = 1 with source_path `system:theo-recipe-offers:close-out`; a new session offers nothing. Teardown: kill the daemon by the pid in `$S8/rooms/.rooms/daemon/mcp-daemon.json`.
12. Record per turn: added bytes of `method_context` against the 11.4 budget, suggest_next wall time, Theo call count from the shim debug log, and the on-stop wall time with and without `recipe_offer` in the tail.
Person checks after the run: H3 read the replies of steps 4, 8, 9 for tone and words.

## 23. Human checks
H1 to H3 as in 22. H4 one live Desktop chat session with the connector: the skill is invoked, the model opens references/personality/theo-chat.md, it says which job it chose, the offer appears once, the source phrases match the terminal, no id shows, a decline stops it, and a turn with no stated goal gives no offer. H5 approve the census header sentence and both census rows. H6 (branch Y) approve the brain_ask description sentence. H7 the Theo-side owner card for the three Command nodes (19). Each H item belongs to one checkpoint of Section 28.

## 24. What this does not do
- No new model-facing tool. Branch Y adds one optional brain_ask key and one description sentence.
- No write from suggest_next or the brain shim. The only new write is one memory event per room and job, at Stop, through `navigation.logMemoryEvent`.
- No change to RUNTIME_INSTRUCTIONS, agents/larry-extended.md, the two sidecars, data/framework-recipes.json, lib/hmi/turn-text.cjs, or the connector framework field.
- No change to ranking, confidence or the composer's output, apart from the pure sort extraction.
- No recipe progress across turns. No Theo answer stored as a room fact (L54:50). No write to Theo from the plugin.

## 25. Risks
- The model ignores `how_to`: P0 tests it first; data already limits a normal turn to one step and one warning. r5: the model may still reword a `say` line; the r5 re-run measures it (20 step 6), and P8 steps 4 and 8 check it live. A reworded line keeps the limits (one step, one warning, no id), so the cost is a lost source phrase, not a wrong fact.
- Lines read stiff: `say` lines are fixed sentences, so Larry's voice frames them but cannot reshape them. Accepted by the owner card of 2026-12-12.
- A new Theo recipe status value reads "its wording not yet approved by the PwS owner" until Section 16 gains a row (safe default; never an overclaim). The short HOW_TO relies on the full text of an earlier result in the same context; after a context compaction the model may hold only the short text (it still names every rule in brief).
- Transcript format change: `offersFromTranscript` then finds nothing and the offer repeats once per session; T3 pins today's format from real records; the cost is a repeat, never a lost record.
- Stop write fails (Section 6): a busy lock with graph-catchup or memory-lifecycle, a tripped hook busy cap, the 2 s timeout, or a user interrupt. It heals at the next Stop while the offering turn is inside the 8 MB tail; a failure on the last turn of a session gives one repeat offer in the next session.
- Stop hook time: one `tail` and one `grep` per Stop, in bash; one node start only on a turn whose tail holds `recipe_offer`; on-stop grows by one line (687 of 710). P8 step 12 measures it.
- Concurrent sessions: each concurrent session on one room may offer once for the overlapping turn. Accepted (CTO R3-2).
- Desktop chat reads a file outside the skill folder: if the chat host cannot open references/personality/theo-chat.md, chat gets the phrases and not the steps (16 item 6). Checked at C5.
- Latency: at most 3,000 ms more per pull on a cold cache (was 1,500 ms before P8); 3,000 ms for an asked full view.
- Hosted Theo rate limits: at most 2 more calls per pull (also after a failed offer attempt), 0 on a hit.
- Release in progress: line numbers can move; each plan re-reads them. PR must wait for the beta.103 release to complete (the cut commit c88c62a07 is on main; quick 261212-u5k has landed: 4a2f061aa, 2fdfc981c).
- Desktop chat differences (16) remain.

## 26. Items still ASSUMED
1. The host injects agent `skills:` content in main-thread agent mode (P0 step 0). Result: FALSE on CLI 2.1.346 print mode. The terminal therefore relies on `how_to` and `say` only.
2. The model follows `how_to`, full and short (P0 cases A, B), and uses `method_view` (P0 case C). Result: `method_view` used (C 4/5, R5 5/5); verbatim failed with r4 texts; r5 `say` lines with the full HOW_TO pass (A 5/5, B 5/5). HOW_TO_SHORT is not measured by a model run (P8).
3. `claude -p --plugin-dir <dir> --setting-sources project,local` loads only the scratch plugin, because the installed copy is enabled in user settings (P0 step 0). Result: only the scratch plugin loads; the claude.ai account connectors and ~/.claude/CLAUDE.md still load (P0 report, step 0).
4. Hosted Theo serves method_recipe, method_biases, method_claims with claim_type, vocabulary_snapshot (P0 step 1); the live recipe user_jobs equal the batch payloads; live `user_jobs` equal JOB_VOCABULARY (C3).
5. The deployed theo-context connector serves the 4 tools, and its answers carry recipe status and bias kinds (P0 step 2). Result: 3 of the 4 tools called and served; recipe status ABSENT; bias kinds only in theo_explain_method.
6. Plugin MCP servers, hooks and the daemon woken by the first Stop inherit `MINDRIAN_ROOMS_HOME`, `MINDRIAN_BRAIN_URL` and `MINDRIAN_MCP_FIRST` from the Claude Code process (P8 steps 2 and 11).
7. The pre-P2 belt lets `--live` send `method_recipe {recipe_id}` (first live run in P1).
8. No runtime reader of the connector `framework` field other than `rankedNextReach` (grep only).
9. The doctor already has an online Theo section for the build compare.
10. The larry-personality skill is invoked in a Desktop chat Larry turn, and the chat host can open references/personality/theo-chat.md (H4, C5).
11. Jev can load a skill, a reference file and connector instructions as system text.
12. The hook verdict for brain_ask with an unknown extra key today (H9 measures it; the strip rule removes the question).
13. The 8 MB tail holds the offering turn at its own Stop and at the next Stop (Stop runs every turn).
14. Claude Code keeps earlier JSONL entries after a context compaction (reviewer UNVERIFIED; a lost entry gives one repeat offer).
15. Stop runs after the turn's last tool_result is written to the JSONL (reviewer UNVERIFIED; T4 and P8 step 5 show it on the real hook).
16. A suggest_next result is written inline in the JSONL, not to a separate file, at the sizes this design allows (P0 step 3 records it; a separate file means no record and one repeat offer per session). Result: inline in all P0 and r5 runs (results up to 8,379 B).
18. (r5) Theo recipe status takes only the value `approved` today (3 of 3 live recipes; the schema in Theo 54-CONTEXT D-04 names no other value). A new value reads "its wording not yet approved by the PwS owner" until Section 16 gains a row; P1 `--check` reports any status outside {approved} as a WARN so the table is updated.
19. (r5) `bias_countered` keeps naming the step's biases by their Theo `bias` names (18 of 18 steps today). A rewrite that drops the names makes rule 11.2 (2) match nothing, and the order falls back to rules (3) to (6).
17. The node start of the record script fits inside the Stop budget (P8 step 12 measures it).
Removed from r3: item 9 (build-skill-mirrors.cjs `--check` exists, PROVEN, :139, :153, :659).

## 27. Owner questions
None open. The r3 question (two sessions on one room, both mid-turn) is settled: accepted by CTO ruling R3-2 (Sections 2, 6, 25).

## 28. Final plan list, waves and checkpoints

| Wave | Plan | Content | Depends on | Checkpoint after |
|---|---|---|---|---|
| W0 | P0 | Scratch spike: host check, hosted Theo and connector reads, stubs, cases A, B, C; branch Y or N; real transcripts kept | none | C1: branch Y or N; A and B pass or NEEDS_HUMAN. Done: branch Y; A and B passed with r5 `say` lines (20 step 6) |
| W1 | PR | Registry cleanup, rulings record, skill mirrors, Theo hand-off | beta.103 release complete | C2: Theo hand-off done, owner card H7 answered, Theo re-emit seen before the P1 live run |
| W2 | P1 | Pin, digest, `--check`, release gate (worst-of), doctor point | PR, C2 | |
| W2 | P2 | Guard rows and theo-tool-classes rows | P1 (pinned enums) | C3: live pin result and M6; B1 network result |
| W3 | P3 | Readers, callTool opts, cache, `cacheOnly` | P2 | |
| W4 | P4 | Narrower, selection, words, HOW_TO texts, reader skeleton, both re-exports | P3 | |
| W5 | P5 | brain_ask path, shim, wire-count test changes | P4, C1 branch | |
| W5 | P6a | Event type, offers module, record script, on-stop line, close-out, size pins | P4 | |
| W6 | P6b | methodContextForPull, sensors.cjs, census header and rows | P5, P6a | C4: brain_ask description sentence (H6), census text (H5) |
| W7 | P7 | SKILL.md voice section and pointer, theo-chat.md, NON_TOOL 60, prose-budget re-base, manifest | P6b | C5: live Desktop chat (H4) |
| W8 | P8 | Docs, README, full gate, live run | P7 | C6: live run human checks (H1 to H3) |

Checkpoints, in order (each is a stop for the main session; the H items are in 23):
- C1 after P0: branch Y or N; A and B pass, or NEEDS_HUMAN with the transcripts (then P5 to P7 wait; PR to P4 may land).
- C2 after PR: Theo hand-off done, owner card H7 answered, the Theo re-emit read back, before the P1 live run.
- C3 after P1 and P2: the live pin result and M6; the B1 network result of test-396-bypass-5.
- C4 after P5 and P6b: approve the brain_ask description sentence (H6, branch Y) and the census header sentence and rows (H5).
- C5 after P7: one live Desktop chat session (H4).
- C6 after P8: the person checks of the live run (H1 to H3).

Still ASSUMED: the 17 items of Section 26. The P0 run settles items 1 to 5 and 16; the P8 run settles 6, 13, 15 and 17; C5 settles 10.

Open for the owner: none. The r3 concurrency question is settled (accepted, CTO R3-2). No other item needs an owner decision; NEEDS_HUMAN can arise only from the P0 result (C1).
