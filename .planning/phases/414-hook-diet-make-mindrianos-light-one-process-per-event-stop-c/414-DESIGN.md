---
phase: 414
kind: EGM Elephant design
revision: r1 (before Goldfish review)
date: 2026-12-15
plugin_head: 5459f7d0d
reads: 414-CONTEXT.md (OR-414-1..5, LOCKED), 414-RESEARCH.md (R-numbers, F-numbers and section numbers below point there)
canon_parts: [8, 11, 12]
status: design, not reviewed
---

# 414 Design: one process per event

Each fact carries a pointer to 414-RESEARCH.md or a file and line. A statement without a source is a design decision.

## 0. Read this first

### 0.1 Plain picture

Today every hook is its own program. One reply ends, and 5 programs start. One file is written, and 9 programs start. Each program pays a cold start (about 50 to 130 ms idle, seconds under load, RESEARCH 1.2). The fix is the one Phase 400.5 already proved on the prompt event: one program per event, which loads each check as a module and runs them in a fixed order inside itself (RESEARCH F7).

### 0.2 What changed from the CONTEXT candidate list

1. Candidate move 1 said "the close-out moves into the server". The measured server path is slower than the legacy path, it skips nothing, and it lacks 8 steps (RESEARCH R2, R3, R4). This design keeps one close-out code (`closeOutRoom`) for every surface, but on the CLI it runs in a detached child of the Stop process, not through the daemon. See section 3.1 and NEEDS_HUMAN Q1.
2. The census numbers were taken under load 18 to 41 and with `MINDRIAN_MCP_FIRST=cli` (RESEARCH R1, R8). The targets in section 5 use a new idle baseline and measure both flag values.
3. Parallel hooks inside one event are a race today (RESEARCH R5, R6). A dispatcher with a fixed order removes the race. This is a correctness gain, not only a speed gain.

### 0.3 Locked rulings, one line each

- OR-414-1: lightness first; MCP form second.
- OR-414-2: no hook blocks because it is slow, crashed or unsure. Kept refusals: a real credential in a web query, a Brain write, the sealed-room write guard.
- OR-414-3: EGM: this file, then Goldfish, then plan.
- OR-414-4: do not touch the Part 8 guard files, brain-client, or Phase 413 matchers.
- OR-414-5: measure before and after on an idle host; done only when the session weight drops to the stated target.

## 1. Goals and non-goals

Goals:
- G1. At most 1 hook process per event firing for Stop, PostToolUse write and PreToolUse write; 2 for SessionStart.
- G2. Stop wait per turn under 250 ms median on an idle host with no room, and under 400 ms with a room that did not change.
- G3. One card owner on Stop, the same on both values of `MINDRIAN_MCP_FIRST`.
- G4. One close-out code (`closeOutRoom`) for CLI and Desktop, with the 8 missing steps added and the skip rule of `on-stop-state` added.
- G5. A census harness in the repo that reads `hooks/hooks.json` and reports both the CPU sum and the user wait.

Non-goals:
- Part 8 guard logic and its hook entries (q02, 412, 413).
- A port of the 1933-line bash `session-start` to node (named as a later step, section 3.3).
- A port of the 491-line bash `post-write` to node (stretch, section 3.2).
- JAZ adoption. Canon text.

## 2. Target hook layout

### 2.1 Before and after, entries in hooks/hooks.json

| event | before | after | change |
|---|---|---|---|
| SessionStart | 9 | 2 | 8 node entries -> `scripts/sessionstart-boot.cjs`; bash `session-start` stays |
| UserPromptSubmit | 1 | 1 | voice reminder cadence (section 3.4) |
| PreToolUse | 6 | 5 | write-scope-check (via bash hop) and review-contract-hook -> `scripts/pretool-write-dispatch.cjs` |
| PostToolUse | 11 | 5 | 7 write entries -> `scripts/posttool-write-dispatch.cjs` |
| Stop | 5 | 1 | 5 entries -> `scripts/stop-dispatch.cjs` |
| PreCompact, PostCompact, SessionEnd, FileChanged, CwdChanged, SubagentStop, TaskCompleted | 7 | 7 | unchanged |
| total entries | 38 | 21 | |

### 2.2 Top-level hook processes per typical session (census session model, RESEARCH 1.4)

| event | before | after |
|---|---|---|
| SessionStart | 9 | 2 |
| UserPromptSubmit | 20 | 20 |
| Stop | 100 | 20 |
| PreToolUse write (15 Write or Edit, 8 of them Write) | 23 | 15 |
| PreToolUse other (Part 8, gate_answer, web, reader) | 12 | 12 |
| PostToolUse write | 105 | 15 |
| PostToolUse other (Grep/Glob, Brain, AskUserQuestion) | 20 | 20 |
| other events | 8 | 8 |
| total | 297 | 112 |

Children are not in this table. The Stop close-out child starts only when the room changed since the last close-out (section 3.1). The legacy on-stop started up to 24 `node` children per Stop (RESEARCH 3.4).

### 2.3 hooks.json entries 414 does not touch

Lines 208-216 (Part 8 PreToolUse), 228-246 (web and reader guards), 339-348 (Brain PostToolUse sanitize), 218-226 (card-before-answer), 330-338 (query telemetry), 349-358 (card-answer ledger), 360-370 (UserPromptSubmit command line), 113-136 and 185-418 for the other events. 414 edits only the SessionStart block (3-111), the PreToolUse write entries (197-206, 247-256), the Stop block (137-184) and the PostToolUse write entries (259-328).

## 3. The moves

Every dispatcher follows `scripts/userprompt-dispatch.cjs`: read stdin once; enable the compile cache (`lib/core/hook-compile-cache.cjs`); run checks in a fixed order, each through `run(input, {argv, deadlineAt})` returning `{code, stdout, stderr}`; a check over its budget is skipped with a stderr note, never a block; a check that throws is skipped; `process.env` is restored after each check; one envelope out. Each dispatcher declares itself "hook plumbing only, not an invocable surface (Canon Part 11)", as `userprompt-dispatch.cjs` line 30 does.

Each dispatcher has a field rollback switch `MINDRIAN_HOOK_DISPATCH_LEGACY=<event>` (comma list, or `all`). With it set, the dispatcher spawns the old scripts one after another with the same stdin and merges their output. This costs the old weight but needs no release. The release rollback is a revert of the one hooks.json wiring commit; the old scripts stay in the tree for 2 releases.

### 3.1 M1: Stop, 5 processes to 1

New `scripts/stop-dispatch.cjs`. Order:
1. Read stdin. If `stop_hook_active` is true, print `{"continue":true}` and exit (same as the legacy scripts).
2. Card check: `run()` of `scripts/check-card-fire.cjs` (new export; `main()` becomes a wrapper). It runs on both flag values. The line `if (isMcpFirst('cli')) return silentSuccess()` (line 1845) moves out of the predicate path into the legacy `main()` only. A block returns `{decision:'block', reason, systemMessage}` with the fixed 402 K4 texts.
3. Voice log: `run()` of `scripts/check-voice-style.cjs` (new export). Log only. Budget 300 ms.
4. Derive enqueue: `enqueueDerive(roomDir)` from `scripts/gsd-graph-derive-sweep.cjs` line 137, in-process.
5. Close-out trigger: resolve the room once (the `noFloor` resolver of `lib/mcp/session-room.cjs`). Run the change check of `scripts/on-stop-state` (one bounded directory walk, RESEARCH 3.4) ported to node in `lib/core/closeout-change.cjs`. If nothing changed since the last close-out stamp, do nothing. Else spawn one detached child `node scripts/stop-closeout.cjs --room <dir> --session <id> --transcript <path>` with stdio ignored and `unref()`, under the lock `.mindrian/closeout.lock` (a live lock means no spawn).
6. Output: one envelope. A quiet turn prints `{"continue":true}` with no `systemMessage` (RESEARCH R11). A `systemMessage` appears only for a card block, or when the last close-out wrote a guardian finding that the user has not seen (read from `.mindrian/invariant-report.json`, shown once).

New `scripts/stop-closeout.cjs`: requires `closeOutRoom` from `lib/mcp/stop-gate-handler.cjs` and runs it, then the Part 8 telemetry drain (spawned as today, file not edited, OR-414-4), then exits.

Changes inside `closeOutRoom` (one code for CLI child and Desktop `stop_gate_check`):
- C1. STATE.md: replace the synchronous `execFileSync('bash', compute-state)` with the skip-or-detach rule of `on-stop-state` (RESEARCH R3). Desktop gains the skip.
- C2. Add the 8 legacy-only steps (RESEARCH R4) as in-process `_closeOut*` helpers, each best-effort: BRIEF.md render with its budget, last-session.md with the session baseline stamp, learning-progress for the student archetype, voice-tail summary (returned, not printed), track-analytics, graph catch-up (detached, as `on-stop` line 56), recipe-offer recording (already present, line 407), user archetype.
- C3. Run `memory-lifecycle` and the guardian through `require` where their modules export the function (`feynman-minto-guardian.cjs` exports, line 676), else keep `execFileSync` (inside the detached child it no longer holds the turn).

Ambient trigger: `closeOutRoom` already calls it (handler lines 247-255). `ambient-stop.cjs` leaves hooks.json. One owner on every flag value.

Why a detached child and not the daemon: the daemon path costs 0.8 to 2 s more per Stop with no room (RESEARCH 1.3), it runs about 7 s of `execFileSync` inside a shared process (RESEARCH 3.4), and it needs a second long-lived process. Why not in-process synchronous: the guardian alone may take 3 s and `memory-lifecycle` 2 s; the user would wait for them. The detached child keeps the user wait at one cold start plus the transcript read.

Risks:
- K1. A close-out now runs after the turn, not during it. The next turn may read a STATE.md that is a few seconds old. Today the flag-off path already detaches compute-state (`on-stop-state` lines 19-23), so STATE.md is already eventually consistent. Test: T-M1-4.
- K2. Owner machine: the daemon-side in-memory dedup (`stop-gate-handler.cjs` lines 532-538, 712-724) no longer applies to the CLI. The side-file counters of `check-card-fire.cjs` (MAX_FORCE_RETRIES, MAX_SESSION_INTERCEPTS) still bound the blocks. This is the path every npm user has today.
- K3. 11 tests name `on-stop`; `lib/mcp/hook-adapter-audit.cjs` budgets it (RESEARCH 8). They stay valid while `on-stop` stays in the tree; the hooks.json pins move to the dispatcher.
- K4. Two close-outs for one room from two sessions: the lock serializes them; the loser skips.
- K5. A crashed child leaves the lock. The lock holds a pid and a start time; a dead pid or an age over 120 s frees it (the `state-recompute.lock` rule of `on-stop-state`).

Rollback: `MINDRIAN_HOOK_DISPATCH_LEGACY=stop`, or revert the Stop wiring commit.

Tests:
- T-M1-1 parity: for each fixture transcript of `tests/fixtures` used by the check-card-fire suites, the dispatcher's block or pass equals `check-card-fire.cjs main()` with the flag unset.
- T-M1-2 one owner: with `MINDRIAN_MCP_FIRST=cli` and unset, the dispatcher makes the same card decision.
- T-M1-3 no change, no child: an unchanged room spawns nothing (spawn stub counts 0).
- T-M1-4 close-out parity: on a fixture room, the child's files (STATE.md, session-snapshot.json, minto-stale.json, last-session.md, BRIEF.md, invariant-report.json) match the legacy on-stop's files, timestamps masked.
- T-M1-5 Desktop: `stop_gate_check` on the same fixture writes the same files (G4).
- T-M1-6 deadline: a check stub that sleeps past its budget is skipped; exit 0; no block.

### 3.2 M2: PostToolUse write, 7 processes to 1

New `scripts/posttool-write-dispatch.cjs`. Order:
1. Read stdin; take `tool_input.file_path`.
2. Classify the path once: `inRoom` (walk to `.room-root`, 12 hops, drive and UNC stops as `post-write` lines 23-52), `isPlanningMd` (the strict gate of `gsd-artifact-graph-hook.cjs`), `isMemoryMd` (the six basenames of `memory-artifact-graph-hook.cjs`), `hasStateMd` (the STATE.md walk of `post-write` lines 330-340). If all are false, print `{}` and exit before any other module loads. In a dev repo with no room this is the common case.
3. If `inRoom` or `hasStateMd`: spawn `bash scripts/post-write` with the same stdin and wait (budget 4 s). Its stdout is the cascade envelope.
4. Then, in order: frontmatter validator, auto-commit, memory-completion-detector, auto-explore fingerprint, each through `run()`. The completion detector now runs after the cascade wrote its final `last-cascade.json` (fixes RESEARCH R5).
5. If `isPlanningMd`: gsd-artifact-graph `run()`. If `isMemoryMd`: memory-artifact-graph `run()`.
6. One envelope: the `additionalContext` lines joined in check order.

Stretch (not needed for the targets): port `post-write` to `scripts/post-write.cjs` with a parity test against the bash version; then step 3 runs in-process.

Risks:
- K6. The write wait for a room file becomes the sum of the checks, not the max. Each node check measured 58 to 132 ms as a whole process (RESEARCH 1.2), mostly cold start, so in-process each is small. GUESS: sum under 300 ms idle for a room file. Measured in Wave 3.
- K7. Completions that were lost or late now count at once. A JTBD may close earlier than users saw before. This is the intended behaviour of Phase 103-05.
- K8. 5 scripts have no `require.main` guard (RESEARCH 3.5). Each gets a `run()` export and a guarded `main()`; their own tests call the CLI and keep passing.

Rollback: `MINDRIAN_HOOK_DISPATCH_LEGACY=postwrite`, or revert the wiring commit.

Tests: T-M2-1 parity of the envelope for a room `.md`, a room binary, a STATE.md, a `.planning/*.md`, a memory MD and a dev-repo file, against the 7 old scripts run one by one in order; T-M2-2 the fast path loads no check module (require cache count); T-M2-3 the completion detector sees the final cascade record of the same write (fixture with a matching completion pattern); T-M2-4 a check that throws does not stop the later checks.

### 3.3 M3: SessionStart, 9 processes to 2

New `scripts/sessionstart-boot.cjs`. Order: npm reconcile first (fixes RESEARCH R6), then post-update preflight, reference-now seed, derive drain, pending breakthrough, pending ambiguous, agentshield (run only when the plugin version differs from the version of its last scan, recorded in `~/.mindrian`; census row 19), then the coordinator `main` (thin adapter under the flag, `runAll()` otherwise). The boot owns the one `additionalContext` envelope of these 8; their fragments go through the coordinator's 2000-char budget (`sessionstart-coordinator.cjs` lines 47-68) as new contributors.

The bash `session-start` stays a second entry. It carries the cached stable prefix (`session-start` lines 361-377) and the room context. At load 3.8 it took 1717 ms (RESEARCH 1.2). Its port to node is a later phase: it holds 61 `node` launches and 11 test pins (RESEARCH 3.1, 8), too much for this phase. The `session-start` timeout stays 180 s: a lower timeout would drop the room context under load, and a SessionStart hook cannot refuse a call.

Risks:
- K9. A contributor that hangs delays the boot. The coordinator's per-contributor 1500 ms cap and the dispatcher budget skip it.
- K10. agentshield runs less often. A drift between versions is still caught at the first session after an update.
- K11. The npm install step, when it runs, now holds the boot (up to its 150 s budget) before the others. Today it runs in parallel and the others may load a half-installed tree. The sequential form is correct; the wait happens only on a version change.

Rollback: `MINDRIAN_HOOK_DISPATCH_LEGACY=sessionstart`, or revert the wiring commit.

Tests: T-M3-1 the boot's merged context equals the union of the 8 old outputs under the budget; T-M3-2 reconcile runs before any other contributor (order trace); T-M3-3 agentshield does not run when the version is unchanged.

### 3.4 M4: the voice reminder

Today: 75 tokens on every non-command prompt, room or no room (RESEARCH 3.2, R12).

Design: `shouldEmitVoiceReminder` gains two inputs, `roomBound` and `turnIndex` (the turn marker `k` of `userprompt-dispatch.cjs` lines 272-292). It returns true when a room is bound and (`k` is 1, or the prompt follows a compact, or `k % 5 === 1`). `MINDRIAN_VOICE_REMINDER=0` still turns it off; `MINDRIAN_VOICE_REMINDER=every` restores every turn. The identity sentence in `session-start` (carrier list, `larry-identity.cjs` lines 70-81) is unchanged.

Saving: no-room sessions lose 75 x 19 = 1425 tokens per 20 turns; room sessions lose 75 x 15 = 1125.

Risk K12: voice drift in long room sessions. There is no rate without the line (RESEARCH 6.4). Gate: compare `voice-glyph-present / voice-turn-evaluated` in `~/.mindrian/voice-style.jsonl` for 2 weeks before and 2 weeks after, room sessions only. If the rate rises above 2 times the before rate (before: 0.6 % to 0.8 %), set the default back to `every`. This needs the owner's room sessions as data: NEEDS_HUMAN Q3.

Tests: T-M4-1 truth table of the new rule; T-M4-2 the off and every switches; T-M4-3 `tests/test-3696-operation-doctrine.cjs` and the larry-identity carrier tests stay green.

### 3.5 M5: no bash hop

`write-scope-check` runs `run-hook.cmd -> bash -> node` (RESEARCH 3.3). M6 below calls node directly through the PreToolUse dispatcher. Stop and PostToolUse lose the hop through M1 and M2 (the dispatchers are node; `post-write` keeps bash inside the room-file branch only). The bash hooks of the other events (pre-compact, post-compact, on-file-changed, on-cwd-changed, on-agent-complete, on-task-complete, session-start) are bash scripts, so the hop is the script itself; they stay.

Cross-platform effect (RESEARCH R7): on Windows without Git Bash, the write-scope guard and the Stop close-out start to run. The write-scope guard can then block a cross-room write that was silently allowed before. This is the guard working as designed, but it is new for those users. The close-out on such hosts still needs bash for `post-write` and `compute-state` (detached, best-effort).

### 3.6 M6: PreToolUse write, 2 processes to 1

New `scripts/pretool-write-dispatch.cjs`, matcher `Write|Edit|MultiEdit`, `node` direct. Order: `write-scope-check.cjs` `run()` (new export; the 4 verdicts unchanged); if it blocks, exit 2 with its stderr and its `additionalContext` line, as today (lines 331-349). Else, if the tool is `Write`, `review-contract-hook.cjs` `run()`. 

Tests: T-M6-1 the 4 write-scope verdicts and the allow paths give the same exit code, stderr and stdout as the old hook; T-M6-2 review-contract runs only for Write; T-M6-3 a throw in either check allows.

### 3.7 M7: fail-closed audit

After q02 no hook in scope has an internal deadline that refuses (RESEARCH 7). The dispatchers add none: a budget overrun is a skip. A test pins it: T-M7-1 scans the four new dispatchers for `exit(2)` and `decision: 'block'` and allows them only on the named verdict paths (write-scope verdicts, card-fire intercept).

## 4. What keeps blocking, and why (OR-414-2)

| site | stays | why |
|---|---|---|
| write-scope sealed room | yes | named in OR-414-2 |
| write-scope rooms-root file, outside bound set, not active room | yes, pending Q2 | positive verdicts on a host write, not slowness; they protect another room's files (Part 9 locality). Not named in OR-414-2 |
| card-fire intercept (Stop `decision: block`) | yes | it continues the turn so a card shows; it refuses no call; bounded by retry and session caps; silent on error |
| card-before-answer deny | yes, untouched | Part 9 human answer; fail-open; 1 fire per session; the server has no AskUserQuestion record keyed by gate (RESEARCH 5) |
| admin-command gate | yes, untouched | positive verdict on an admin command; fail-open |
| review-contract enforce mode | yes, off today | owner switch O6B |
| web credential hit, brain_write | yes, untouched | named in OR-414-2; q02 files |

## 5. Measurement plan and target (OR-414-5)

### 5.1 The harness in the repo

`scripts/dev/hook-census.cjs` (dev tool, not shipped behaviour; excluded from the connector registry with a reason, Part 11):
- Reads `hooks/hooks.json`; builds one synthetic payload per entry and matcher (the payloads of the scratch `run.sh`).
- Two fixtures: no room (isolated HOME, MINDRIAN_HOME, ROOMS_HOME) and a fixture room copied to a temp dir (the large-room fixture of RULE 10 is too big; use the standard fixture room).
- Runs each entry N=5 times cold, reports the median.
- Runs with `MINDRIAN_MCP_FIRST` unset and `cli`.
- Counts child execs with a PATH shim folder that holds `node`, `bash`, `jq` and `git` wrappers that append one line to a log and exec the real binary (no strace on the host, RESEARCH 1.4).
- Idle gate: waits until the 1-minute load average is under 2.0 (12 cores) or gives up after 10 minutes and marks the run `loaded`. Records load before and after.
- Reports, with the census session model: top-level processes, child execs, CPU sum (sum of sync hook ms), user wait (max of parallel sync hooks per event, summed over firings), injected bytes and tokens (chars / 4).
- Writes `.planning/phases/414-*/census/<label>.json` and a Markdown table.

### 5.2 Baseline and targets

Baseline: Wave 0 runs the harness at HEAD before any 414 change. The numbers below are r2 (load 3.8, flag cli, no room) and are replaced by the Wave 0 idle numbers.

| id | metric | r2 reference | target (after, idle, both flag values) |
|---|---|---|---|
| T1 | top-level hook processes per session | 297 | 115 or fewer |
| T2 | user wait per session, no room | 94.1 s | 30 % of the Wave 0 baseline or less |
| T3 | Stop wait per turn, median | 3841 ms (flag cli) | 250 ms or less no room; 400 ms or less room unchanged |
| T4 | child execs per session, room fixture | not measured | 40 % of the Wave 0 baseline or less |
| T5 | injected tokens per 20-turn no-room session | 1500 from the reminder alone | 75 or fewer from the reminder |
| T6 | write wait, dev-repo file | 132 ms (max of 7 parallel) | 100 ms or less |

Done rule: T1, T2, T3 and T6 met on both flag values; T4 met on the room fixture; every parity test green. T5 is met by construction and checked once.

## 6. Three-surface effect

| move | CLI and Desktop Code local | Cowork | Desktop chat |
|---|---|---|---|
| M1 Stop | wait drops; one card owner; close-out after the turn | same (GUESS: bash present in the VM) | `stop_gate_check` gains the 8 steps and the skip rule; nothing removed |
| M2 write | wait drops; completion race fixed | same | none |
| M3 boot | fewer processes; install race fixed | same | none |
| M4 reminder | fewer tokens; drift risk gated by data | same | none; MCP instructions carry the voice |
| M5, M6 | node direct; Windows without bash gains the write guard and the close-out | none | none |

## 7. Sequencing against 412, 413 and q02

- Wave 0 (now, no conflict): the harness in the repo and the idle baseline. Touches only `scripts/dev/hook-census.cjs` and the phase folder.
- Wave 1 (parallel with 412 and 413): `run()` exports in the hook scripts of section 3 (none is a Part 8 file); `lib/core/closeout-change.cjs`; the 4 dispatchers; `stop-closeout.cjs`; the `closeOutRoom` changes in `lib/mcp/stop-gate-handler.cjs`; the reminder rule in `lib/hmi/larry-identity.cjs` and `scripts/intent-classifier.cjs` lines 3833-3842. No hooks.json edit. 412 plans list none of these files (RESEARCH 9). Before Wave 1 starts, re-check the 413 plan file list for `stop-gate-handler.cjs`, `intent-classifier.cjs` and `userprompt-dispatch.cjs`.
- Wave 2 (wiring): one commit that edits hooks.json lines 3-111, 137-184, 197-206 with 247-256, and 259-328 only. Start it after q02 has its SUMMARY and its last hooks.json commit, and after the 413 commit that edits hooks.json lines 208 and 340, so the two never touch the same lines in flight. Re-pin the hooks.json tests (RESEARCH 8) in the same commit, the way 400.5 re-pinned the prompt tests.
- Wave 3: the after-measure with the same harness; the SUMMARY records T1 to T6.

## 8. Files to create and modify

Create: `scripts/stop-dispatch.cjs`, `scripts/stop-closeout.cjs`, `scripts/posttool-write-dispatch.cjs`, `scripts/pretool-write-dispatch.cjs`, `scripts/sessionstart-boot.cjs`, `lib/core/closeout-change.cjs`, `scripts/dev/hook-census.cjs`, tests per section 3, `tests/run-all-414.sh`.

Modify (add a `run()` export and guard `main()`): `scripts/check-card-fire.cjs`, `scripts/check-voice-style.cjs`, `scripts/frontmatter-schema-validator.cjs`, `scripts/async-artifact-auto-commit.cjs`, `scripts/auto-explore-fingerprint.cjs`, `scripts/review-contract-hook.cjs`, `scripts/write-scope-check.cjs`, `scripts/sessionstart-npm-reconcile.cjs`, `scripts/sessionstart-post-update-preflight.cjs`, `scripts/check-pending-breakthrough.cjs`, `scripts/check-pending-ambiguous.cjs`, `scripts/agentshield-sessionstart-scan.cjs`.

Modify (logic): `lib/mcp/stop-gate-handler.cjs` (C1 to C3), `lib/hmi/larry-identity.cjs` and `scripts/intent-classifier.cjs` (M4), `scripts/sessionstart-coordinator.cjs` (new contributors), `hooks/hooks.json` (Wave 2), `data/hooks-markers.json` and `lib/mcp/hook-adapter-audit.cjs` (the dispatchers enter the audit), `data/arbitration-rule-catalogue.json` (mechanism lines 74, 87, 100, 126 name the dispatcher and the check).

Do not modify: the files listed in RESEARCH 9.

## 9. Open questions for the owner

NEEDS_HUMAN: Q1. The CONTEXT candidate puts the Stop close-out in the server; measurement shows the daemon path is 0.8 to 2 s slower per Stop. Approve the design (one close-out code, run in a detached child after the turn on the CLI, and by `stop_gate_check` on Desktop)?

NEEDS_HUMAN: Q2. write-scope-check also blocks writes to a rooms-root file and to a room outside the session's bound set, not only sealed rooms. Keep these 2 blocks (recommended: they are verdicts, not slowness)?

NEEDS_HUMAN: Q3. Voice reminder: send it only in room sessions, on prompt 1, after a compact and every 5th prompt, and revert if the glyph miss rate doubles over 2 weeks. Approve?

Decided here, not asked (CTO scope): a quiet Stop prints no `systemMessage` (RESEARCH R11); agentshield runs once per plugin version; `session-start` and `post-write` stay bash in this phase.
