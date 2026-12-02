---
kind: goldfish consolidated report
phase: 402
round: 1
target: 402-DESIGN-r1.md (resolved in 402-DESIGN.md r2)
date: 2026-11-27
reviewers: design (DES), codebase details (CD), implementation readiness (IR), zoom-out (ZO). All 4 ran.
source_counts: "Blockers 4 (DES 1, CD 1, IR 2, ZO 0); Majors 21 (DES 4, CD 5, IR 9, ZO 3); Minors 28 (DES 8, CD 5, IR 9, ZO 6)"
merged_counts: "Blockers 3, Majors 16"
outcomes: "FIXED 17, CONTESTED 1, OWNER 1 (merged ids); minors: 8 merged into a Major, 18 fixed, 2 not done"
---

# 402 Goldfish round 1: consolidated findings and outcomes

Each claim was checked in the code at commit c857ee3d0 before it was acted on. The evidence lines are in 402-RESEARCH.md section 13 (R13 items). A source id is the reviewer prefix plus the reviewer's own id.

## Blockers

| Id | Source ids | Finding | Check in code | Outcome | Where |
|---|---|---|---|---|---|
| X-B1 | DES-B1, CD-M1 | 405 adds 3 tools (`framework_play`, app-only `gate_click`, `player_step`); count 76 to 79, GOVERNED 70, PURE_READ 9. r1 pins "76 / 73 unchanged" and "405 slice 13 adds a row to a 402 file" fail, because Group B starts after the 405 foundation (OR-9). | CONFIRMED: 405-DESIGN.md 3.12.3 (tool counts paragraph), AC13.5, R27. | OWNER. Design part FIXED: every pin is the value measured at slice start with a 402 delta of 0; slice 3 holds the 3 tools in a `pending` list; H5 rule for app-only tools. The list size change (23 to 24, or 26) is owner item O-5, because the owner ruled 23. | DESIGN G3, 3.1, 3.2, 3.5, AC3.8, 10, 12 |
| X-B2 | CD-B1, IR-B1 | F2 is already built. r1 named blocks that do not exist and a drop order that the code does not use. | CONFIRMED: lib/core/session-context-envelope.cjs:48, :50, :68-94, :284-368; scripts/session-start:1872, :1917-1922; tests/test-k1u-session-start-envelope.cjs:339-351; commit e3afaaca0 is an ancestor of HEAD. No `binding` or `pending-tension` ctx_mark id (scripts/session-start ctx_mark list). | FIXED: slice 2 is a check of the existing module; the block table and the overflow action are copied from the code. | DESIGN 7.2, slice 2 |
| X-B3 | IR-B2, CD-M3, DES-m4 | Slice 1 left 3 choices open: the `reason` string under CR-06, glyph backstop kept or replaced, the turn key against `TURN_FRESH_MS`. Existing modules were not named. | CONFIRMED: CR-06 at scripts/check-card-fire.cjs:862-865; glyph backstop :42-44, "secondary permanently" :55-58; declared arm :578-605 with lib/core/fork-declaration.cjs:54, :59; freshness `sidechannelReachIsFresh` :1533-1543 and `gateIsFresh` :1591-1617; `TURN_FRESH_MS` lib/core/card-fire-sidechannel.cjs:92. | FIXED: rules K4-R1 to K4-R6. `reason` is a rule (fixed constant, at most 80 characters, plain, no tool name or slug); the glyph backstop is kept; no new turn key unless the replay shows a need; the declared arm is reused. | DESIGN 7.1 |

## Majors

| Id | Source ids | Finding | Check in code | Outcome | Where |
|---|---|---|---|---|---|
| X-M1 | CD-M2 | Tests that pin `continue: false` and `systemMessage` go red; not named. | CONFIRMED: tests/test-ga4-card-fire-interceptor.cjs:186-189, :207-210; tests/test-ga4-card-fire-e2e-179.cjs:121, :132-133, :537, :576; tests/test-359-declared-arm.cjs:543. | FIXED: a test table with the new assert per line; a grep step at slice start for more hits. | DESIGN 7.1 |
| X-M2 | CD-M4, IR-M1 | 75 attempts is not measured and can make test-238 flaky. | CONFIRMED: the tuning comment at scripts/check-card-fire.cjs:968-975 (50 attempts gave 2 to 3 exhaustions); exact-200 assert at tests/test-238-retry-counter-fence.cjs:205-211. | FIXED: no number in the design. K4-R5 states the measure step (20 runs per candidate count) and the choice rule; test-238 is not edited. | DESIGN 7.1 K4-R5, AC1.5 |
| X-M3 | CD-M5, IR-m2, ZO-m1 | The hot budget (36,000 B, about 9,000 tokens) and the doctor `TOTAL_SURFACE_TOKEN_BUDGET` 8,000 disagree; the doctor counts names and the Brain. | CONFIRMED: lib/core/doctor/mcp-surface-module.cjs:89, :230-245 (names counted), :325-326 (Brain added). Hot 23 with names: 7,913 tokens (computed here). | FIXED: "eager" defined; after the flip the WARN uses `budget_bytes / 4` from the hot-list module; Brain printed, no WARN; today's rule kept while the key is present. | DESIGN 4.4, AC4.1 |
| X-M4 | DES-M1, IR-M6, CD-N4 | Merged hook rows: no timeout, sum of check times, sync work cannot be stopped, the K4 envelope against "first continue:false wins", 400.5 interface not read. | CONFIRMED: hooks/hooks.json timeouts (SessionStart 40, 5, 3, 3, 5, 8; Write 6 x 5); 400.5 plan 02 interface not read in r1. "The host runs the hooks of one event in parallel" stays CITED, not checked here. | FIXED: Group C entry gate (400.5 functions named with file and line; base census; gain threshold); merged-row timeout rule; a slow sync check keeps its own row; merge rule per event with no `continue` key. | DESIGN 7.3 |
| X-M5 | DES-M2 | The floor check reads `claude --version` from PATH; compare with the server's `clientInfo`. | NOT CONFIRMED: the server does not store clientInfo. lib/mcp/client-identity-log.cjs:4, :17-23 writes it to stderr only, once per connection (scripts/mindrian-mcp-server.cjs:246-247). The doctor is a separate process. | CONTESTED. Text fix applied: the WARN names what it read; leg L5-4 records the Code tab version. | DESIGN 4.1 |
| X-M6 | DES-M3 | The cold-start leg with `claude -p` may not test the real window. | Host behaviour of `-p` UNVERIFIED; the risk is real. | FIXED: 5 interactive starts in a pseudo terminal gate the leg; `-p` once, not gating; one Code tab start by the owner. | DESIGN 4.2, 4.5 L5-3 |
| X-M7 | DES-M4, DES-m7, CD-N3 | A missing data file gives 0 marks silently; the file is read per request on the HTTP branch. | CONFIRMED: per-request build at scripts/mindrian-mcp-server.cjs:278-281. | FIXED: the list is a required `.cjs` module (require graph, payload, cache once per process); no silent 0-mark path; doctor `error` on 0 marks with no server key (AC4.5). | DESIGN 3.3, AC3.9, AC4.5 |
| X-M8 | IR-M2 | AC1.6: who extracts the log records, how they are cleaned, which record is the real fork. | CONFIRMED: 400.1 K4 names 7 records and one real prose fork; the log now has 12 lines (R13 item 20). | FIXED: K4-R6 names the executor, the 7-record set by date, the redaction rule, and expected verdicts written before the fix. | DESIGN 7.1 K4-R6 |
| X-M9 | IR-M3 | Owner items were not dependencies of slices 3, 4 and 6. | CONFIRMED in r1 slice table. | FIXED: dependency lines added (items now LOCKED 2026-11-27). | DESIGN slice table |
| X-M10 | IR-M4 | Under CC-B or CC-C, slices 6, 7 and 11 have no branch. | CONFIRMED in r1 section 5.3. | FIXED: one column per slice for each verdict; slice 6 is folded. | DESIGN 5.3 |
| X-M11 | IR-M5, DES-m5 | Slice 7 runs every hook with no sandbox; "fix any defect here" has no file list. | CONFIRMED: npm-reconcile 150 s row; git work in async-artifact-auto-commit. | FIXED: sandbox stated; skip list with reasons; a found defect goes to a new plan and its assert is marked expected-fail, never removed. | DESIGN AC7.1, AC7.4 |
| X-M12 | IR-M7 | "Move by the stated counts" has no counts. | CONFIRMED: tests/test-389-hook-unwire.cjs:16-22 and :91-96; live census total 41, UserPromptSubmit 6, PreToolUse 5 (run here). | FIXED: census table with now values and after values relative to the base. | DESIGN 7.3 |
| X-M13 | IR-M8, ZO-m3 | AC9.3 (on-stop batch) has no CLI shape and is not a host-row merge. | CONFIRMED: recompile per section with its own 0.4 s timeout (scripts/on-stop:420); memory-lifecycle `stop` (:343) and `read-voice-tail` (:352). | FIXED: moved out of slice 9 to optional candidate C-4 with its own measured saving and CLI design. | DESIGN 7.3 |
| X-M14 | IR-M9, ZO-M2 | Slice 11: the plan chooses the skills; the measured saving is about 0. | CONFIRMED: R10 (CITED saving about 0 in the owner host). | FIXED: slice 11 deferred behind SP9-d and a measured clean-host listing saving; a script-run selection rule in the design (owner item 4 narrow kept). | DESIGN 8.1, slice 11 |
| X-M15 | ZO-M1 | Group C has no stated gain and waits on deferred 400.5 work. | CONFIRMED: no ms figure in r1. | FIXED: later plan wave with an entry gate and a 100 ms p95 gain threshold per event (ASSUMED design value); not cut (CONTEXT keeps it in 402). | DESIGN 7.3, 8 |
| X-M16 | ZO-M3 | Slice 6 changes no file. | CONFIRMED: r1 section 9 has no slice 6 row. No code reason against the fold. | FIXED: folded into slice 3 (family rule, count assert) and slice 5 (LIVE legs L5-2, L5-7). | DESIGN 6 |

## Minors

| Source id | Outcome |
|---|---|
| DES-m1 (Code tab and `--plugin-dir`) | FIXED: probe through a project `.mcp.json` (5.2 SP9-b) |
| DES-m2 (Code tab counts depend on SP5a) | FIXED: counts derive from SP5a (5.2, L5-4) |
| DES-m3 (name the key, not line 6) | FIXED (4 item 2, file table) |
| DES-m4 (turn key) | merged into X-B3 |
| DES-m5 (hermetic seams for slice 7) | merged into X-M11 |
| DES-m6 (merged PostToolUse cap assert) | FIXED (7.3 merge rule) |
| DES-m7 (read the file once) | merged into X-M7 |
| DES-m8 (subagent reach to a deferred tool) | FIXED (L5-5) |
| CD-N1 (coordinator budget is 2,000) | FIXED (AC2.2) |
| CD-N2 (test-114 has no constant) | FIXED (5.3 rollback text, AC5.2) |
| CD-N3 (per-request read) | merged into X-M7 |
| CD-N4 (merged row timeout) | merged into X-M4 |
| CD-N5 (`createServer` :223, `new McpServer` :232) | FIXED (RESEARCH 13 item 13) |
| IR-m1 (slice 3 "lands early") | FIXED: Group B rule holds (4) |
| IR-m2 (budget mismatch) | merged into X-M3 |
| IR-m3 (owning module of the floor WARN) | FIXED: capability-ledger organ, seam `ctx.installed_version` (4.1, AC4.2) |
| IR-m4 (test-114 constant in AC5.2) | FIXED (AC5.2) |
| IR-m5 (branch per group) | FIXED (8) |
| IR-m6 (checkable 400.5 gate) | FIXED: git check in slice 3 "Depends on" |
| IR-m7 (list the 8 `false` skills) | FIXED (AC11.3) |
| IR-m8 (transcript read command) | FIXED (5.2, 4.5) |
| IR-m9 (order of slice 11 and Group C) | FIXED (8, order rule) |
| ZO-m1 (doctor 3-number row) | merged into X-M3 |
| ZO-m2 (move slice 7 into Group A) | NOT DONE. Reason: the Group A plan exists on another branch and another session runs it; this step may not change it. Slice 7 may start as soon as Group A is on main, with no SP9 link (slice table). |
| ZO-m3 (AC9.3 is not a row merge) | merged into X-M13 |
| ZO-m4 (one copy of the SP9 probe) | FIXED: 402 states 4 questions; the probe text is 405 only (5.2) |
| ZO-m5 (code detail in 3.3) | FIXED: interface only (3.3) |
| ZO-m6 (E2E plan says 15.5k) | NOT DONE here. Reason: 401-405-E2E-PLAN.md is a 405 planning file, outside the write area. The 402 files now say about 13.7k tokens with 23 hot tools. NEXT item for the main session. |

## Open owner items

O-5 (from X-B1): may the hot list grow from 23 to 24 by adding `framework_play` now, and to 26 (adding the app-only `gate_click` and `player_step`) only if leg L5-6 shows that a card button cannot reach them while deferred? Recommendation: yes to both parts.

Owner items 1 to 4 are answered (card 2026-11-27, LOCKED in 402-CONTEXT.md). No finding shows that the design fails one of them. X-B1 shows that the 405 tools put pressure on item 1; the design keeps the 23 and asks O-5.

## Report fields

- STATUS: DONE
- VERIFIED: each Blocker and Major claim read in the code at c857ee3d0 (lines in the tables and in 402-RESEARCH.md section 13); live hook census run here (node, hooks/hooks.json: total 41).
- UNVERIFIED: no test suite was run; host behaviour of `claude -p`, parallel hook runs and Code tab flags were not checked; the 400.5 dispatcher interface was not read (it is a Group C entry condition).
- RISKS: O-5 open at Group B start leaves the 405 component tools deferred (pending list); the Group A plan on the other branch may differ from 7.1 in text; 7.1 states rules, so a difference is checked against the rules, not the text.
- NEXT: one narrow re-review of the sections named in 402-DESIGN.md section 14.
