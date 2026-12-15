---
phase: 414
kind: EGM Elephant research (facts with file and line)
date: 2026-12-15
plugin_head: 5459f7d0d (main; quick 261215-q02 still committing)
reads: 414-CONTEXT.md (OR-414-1..5), hooks/hooks.json, every script it names, lib/mcp/stop-gate-handler.cjs, scripts/userprompt-dispatch.cjs, CLAUDE.md, docs/CLAUDE-SURFACE-MODEL.md, docs/MINDRIAN-CANON.md Part 11 and Part 12, rethinking-mindrianos research/2026-12-15-harness-lightness/ (hook-census.md, jaz-spike-report.md, harness-lightness.md), census harness /tmp/claude-1000/s/533347168916/scratchpad/census/
status: r1
---

# 414 Research: what the hook layer does today

Every fact has a file and line. PROVEN means seen in code or measured in this session. UNVERIFIED means not run. GUESS marks an inference. Line numbers are at plugin HEAD 5459f7d0d.

## 0. Summary of the risks found

| # | Finding | Kind | Where |
|---|---|---|---|
| R1 | The owner machine runs with `MINDRIAN_MCP_FIRST=cli`. The census ran with it. So the census Stop numbers measure the daemon thin path, not the default path that npm users get. | PROVEN | `~/.claude/settings.json` line 4, `~/.bashrc` line 146; `scripts/on-stop` lines 69-147 |
| R2 | The "Stop close-out moves into the server" path already exists and is slower, not lighter. Measured on one host, no room: flag on 3237 ms and 1181 ms, flag off 1123 ms and 417 ms for the same on-stop call. | PROVEN (n=2 each, load 6) | section 1.3 |
| R3 | The server close-out runs `compute-state` synchronously on every Stop with a 2 s cap and no "did anything change" skip. The legacy CLI path skips or detaches it (quick 261029-kqv: compute-state cost 8382 ms on a real room on /mnt/c). | PROVEN | `lib/mcp/stop-gate-handler.cjs` line 100; `scripts/on-stop-state` lines 14-27 |
| R4 | The server close-out lacks 8 steps that the legacy on-stop runs: BRIEF.md render, last-session.md, student learning-progress, voice-tail summary, track-analytics, Part 8 telemetry drain, graph catch-up, user-archetype. | PROVEN (grep count 0 in the handler) | section 3.4 |
| R5 | Hooks of one event run in parallel (the repo states it, `scripts/check-card-fire.cjs` lines 1831-1836). So "memory-completion-detector runs after post-write" is false. It reads whatever `last-cascade.json` holds at that moment. post-write writes a `pending` record first (`scripts/post-write` line 296). A race, not an order. | PROVEN (code); effect on completions is GUESS | section 4.2 |
| R6 | SessionStart has the same race: `sessionstart-npm-reconcile.cjs` may run `npm install` while 8 sibling hooks load modules from the same `node_modules`. | PROVEN (code); failure rate UNVERIFIED | `hooks/hooks.json` lines 3-111 |
| R7 | On Windows without Git Bash, `hooks/run-hook.cmd` exits 0 silently (lines 54-56). So on such hosts `write-scope-check`, `on-stop`, `post-write`, `session-start` and 6 other bash hooks never run. A move to `node` direct turns them on there. | PROVEN (code) | `hooks/run-hook.cmd` lines 45-56 |
| R8 | The census load (18 to 41) dominated its timings. At load 3.8 the same harness gave 30 to 2432 ms per hook and the whole 38-hook run took 13 s. The 1284 s per session figure is a load artifact. The structure (process count, Stop dominance) still holds. | PROVEN | section 1.2 |
| R9 | The census session sum adds the times of parallel hooks. The user waits for the slowest hook of an event, not the sum. Both numbers matter: the sum is CPU and contention, the max is the wait. | PROVEN (method) | section 1.4 |
| R10 | `write-scope-check` blocks 3 positive verdicts: a rooms-root file, a sealed room, and a room outside the session bound set (or not the active room). OR-414-2 names only the sealed-room refusal. | PROVEN | `scripts/write-scope-check.cjs` lines 397-456 |
| R11 | Stop emits a `systemMessage` on every turn ("session synced via mindrian-core, 0 sections scanned" or "session ended: no active room"). The host shows `systemMessage` to the user. | PROVEN (output); display rule from the host docs, UNVERIFIED here | `scripts/on-stop` lines 126-134, 666, 678-685 |
| R12 | The per-prompt voice reminder (75 tokens) goes out also with no room bound and no Larry session. There is no voice-style baseline without the reminder, so its effect on the glyph rate is not measured. | PROVEN | `lib/hmi/larry-identity.cjs` lines 88, 99-105; section 6.4 |
| R13 | 70 test files read `hooks/hooks.json`; 11 name `on-stop`, 11 name `session-start`, 7 name `sessionstart-coordinator`. `data/arbitration-rule-catalogue.json` names `scripts/check-card-fire.cjs` and `scripts/check-voice-style.cjs` as mechanisms (lines 74, 87, 100, 126). `lib/mcp/hook-adapter-audit.cjs` budgets on-stop and the coordinator by line count. | PROVEN | section 8 |

## 1. Measurement

### 1.1 Census run 1 (hook-census.md)

One cold run per hook, isolated HOME, no room, load average 41 to 18 on 12 cores, `MINDRIAN_NPM_RECONCILE_SKIP=1`, `MINDRIAN_DERIVE_SKIP=1`. Harness: `/tmp/claude-1000/s/533347168916/scratchpad/census/run.sh` (hard-coded list of 38 hooks, sequential, `timeout 60`). It did not unset `MINDRIAN_MCP_FIRST`, so it inherited `cli` (R1).

### 1.2 Census run 2 (this session, same harness, separate folder)

Folder `/tmp/claude-1000/s/533347168916/scratchpad/census-r2/`. Load average 3.86 at start, 3.81 at end, 12 cores. Same env (flag `cli` inherited). Results in ms:

| hook | r1 ms | r2 ms | hook | r1 ms | r2 ms |
|---|---|---|---|---|---|
| ss-npm | 2880 | 235 | pre-write-scope | 5002 | 85 |
| ss-preflight | 5260 | 105 | pre-part8 | 8168 | 250 |
| ss-session-start | 61588 (killed) | 1717 | pre-card-before-answer | 5742 | 97 |
| ss-coordinator | 27570 | 2432 | pre-web-cred | 7410 (exit 2) | 200 (exit 0, q02 fix) |
| ss-refnow | 35936 | 569 | pre-reader-search | 4918 | 127 |
| ss-breakthrough | 3448 | 92 | pre-review-contract | 7353 | 62 |
| ss-ambiguous | 5645 | 88 | post-write | 17890 | 111 |
| ss-derive-drain | 3426 | 339 | post-frontmatter | 7654 | 79 |
| ss-agentshield | 14513 | 392 | post-autocommit | 3388 | 132 |
| pre-compact | 5497 | 25 | post-memory-completion | 4728 | 82 |
| post-compact | 3274 | 10 | post-auto-explore | 210 | 124 |
| stop-on-stop | 52425 | 3841 | post-gsd-graph | 913 | 58 |
| stop-derive-sweep | 4867 | 71 | post-memory-graph | 106 | 70 |
| stop-card-fire | 3615 | 111 | post-query-telemetry | 134 | 110 |
| stop-voice | 6541 | 72 | post-brain-sanitize | 163 | 107 |
| stop-ambient | 3015 | 45 | post-card-ledger | 1777 | 99 |
| sessionend | 2593 | 41 | ups-dispatch | 7554 | 321 |
| file-changed | 3252 | 8 | subagent-stop | 32 | 488 |
| cwd-changed | 44 | 20 | task-completed | 46 | 30 |

A bare `node -e 0` took 51 ms in r2. Most hooks cost one node cold start (60 to 130 ms) when nothing is bound. Under load, each cold start grows by 1 to 2 orders of magnitude, so the process count is the lever that load multiplies.

### 1.3 on-stop, flag on versus flag off (this session, no room, load about 6)

Command: the Stop payload piped into `bash scripts/on-stop`, `MINDRIAN_MCP_FIRST` set to `cli` or empty, alternating.

| run | flag | ms | systemMessage |
|---|---|---|---|
| 1 | cli | 3237 | session synced via mindrian-core, 0 sections scanned |
| 2 | (empty) | 1123 | session ended: no active room |
| 3 | cli (daemon warm) | 1181 | session synced via mindrian-core, 0 sections scanned |
| 4 | (empty) | 417 | session ended: no active room |

A step trace (`PS4` with `EPOCHREALTIME`) of a flag-on run put 760 ms on the session-id `node -e` plus daemon wake and query block (`scripts/on-stop` lines 70-95). Pieces measured alone: part8 telemetry drain 74 to 87 ms, `resolve-room` 15 ms, `memory-lifecycle.cjs stop` 68 ms, `read-voice-tail` 58 ms.

### 1.4 Session weight in r2 terms

Session model from the census (20 turns, 15 Write or Edit, 15 Grep or Glob, 4 Brain or Theo, 4 web, 1 gate_answer, 1 AskUserQuestion; 20 Stop, 20 UserPromptSubmit, 1 SessionStart, 0.5 compact, 2 SubagentStop, 2 TaskCompleted, 2 FileChanged, 1 SessionEnd).

| metric | r1 (census) | r2 (this session) |
|---|---|---|
| top-level hook processes per session | 297 | 297 (structural) |
| sum of sync hook ms per session (CPU side) | 1284 s | 111.5 s |
| user wait per session (max of parallel hooks per event, summed over firings) | not computed | 94.1 s |
| Stop share of the wait | not computed | 76.8 s (20 x 3841 ms) |
| injected tokens per session (ASSUMED budgets, room bound) | 10884 | 10884 (structural) |

The wait figure counts, per firing, the slowest sync hook of that event and matcher: Stop 3841 ms, PostToolUse write 132 ms, PreToolUse write 85 ms, SessionStart 2432 ms, UserPromptSubmit 321 ms.

Not measured (UNVERIFIED): any run with a room bound; any run with a real transcript; child process counts. `strace` and `perf` are not installed on this host.

## 2. Host facts that shape the design

- F1. Hooks of one event run in parallel. The repo relies on it: `scripts/check-card-fire.cjs` lines 1831-1836 ("running both enforcement paths at once would double-block or race"). The census and hook-census.md also use "Strictly downstream of post-write", which the code does not give (R5).
- F2. A Stop hook can force the turn to continue with `{decision: 'block', reason}` (`scripts/check-card-fire.cjs` line 884; `scripts/on-stop` lines 117-122). Stop hooks have no `hookSpecificOutput` (`scripts/on-stop` lines 105-116, 651-658).
- F3. An `async: true` hook does not hold the turn (`hooks/hooks.json` line 180; `scripts/ambient-stop.cjs` header lines 7-12).
- F4. `hooks/run-hook.cmd` on Unix runs `exec bash scripts/<name>` (line 64). On Windows it looks for Git Bash in 2 fixed paths, then on PATH, then exits 0 with no output (lines 31-56).
- F5. Hooks load on surfaces 1, 2 and 6 of the surface model (local Claude Code CLI, Desktop Code tab local session) and in Cowork; Chat ignores hooks (`docs/CLAUDE-SURFACE-MODEL.md` lines 21-24, 37, 65-66).
- F6. `MINDRIAN_MCP_FIRST` is read per surface by `lib/mcp/mcp-first-flag.cjs` (unset means legacy on every surface). Under `cli` four hooks change behaviour: `scripts/on-stop` (thin daemon adapter, lines 69-147), `scripts/check-card-fire.cjs` (no-op, line 1845), `scripts/ambient-stop.cjs` (stands down, lines 114-115), `scripts/sessionstart-coordinator.cjs` (thin adapter, line 230). The daemon is a separate HTTP process (`lib/mcp/adapter-client.cjs` lines 40-105, `lib/mcp/daemon-lifecycle.cjs`), not the stdio `mindrian-os` server of `.mcp.json`.
- F7. The in-process pattern exists: `scripts/userprompt-dispatch.cjs` runs 6 checks in one process (lines 53-60), each check exports `run(input, {argv, deadlineAt})` and returns `{code, stdout, stderr}`; a check that passes its budget is skipped, never blocked (lines 177-218); a block (code 2) stops later checks (line 217). It enables the per-user compile cache (line 34, `lib/core/hook-compile-cache.cjs`).

## 3. Every hook, event by event

Columns: what it does; state it writes; order dependence; shared state with siblings.

### 3.1 SessionStart (9 entries, matcher startup|clear|compact, all `async: false`)

| entry (hooks.json line) | script, lines | does | writes | order need | shares |
|---|---|---|---|---|---|
| ss-npm (9) | `scripts/sessionstart-npm-reconcile.cjs` 149 | stat plugin deps; `npm install` when out of sync; skip switch (line 46) | plugin `node_modules` | must finish before any sibling loads a dependency (R6) | `node_modules` with all siblings |
| ss-preflight (21) | `scripts/sessionstart-post-update-preflight.cjs` 350 | post-update install notes | `~/.mindrian` | after ss-npm (reads install) | install-state with session-start lines 162-359 |
| ss-session-start (33) | `scripts/session-start` (bash, 1933 lines, 61 `node` launches) via run-hook.cmd | heal net (106-132), detached graph catch-up (133), install-state migration and record (162-359), stable cached prefix (361-377), active room context (819-905), MINTO banner (906-1057), TRIPLE_CONTEXT (1059-1277), guardian check (1287-1301), sealed rooms walker (1303+), envelope (1930) | install-state, room .mindrian files, catch-up spawn | none declared; GUESS: install-state record should follow ss-npm | rooms registry, room.db, guardian with Stop |
| ss-coordinator (45) | `scripts/sessionstart-coordinator.cjs` 250 | 11 contributors under 2000 chars (lines 56-68); flag `cli` runs the daemon thin adapter (line 230) | telemetry jsonl; daemon spawn under flag | none | contributor `post-compact` overlaps PostCompact hook (census note) |
| ss-refnow (57) | `scripts/sessionstart-reference-now-seed.cjs` 137 | seed `~/.mindrian/reference-now.json`; optional time skew fetch | that file | none | none |
| ss-breakthrough (69) | `scripts/check-pending-breakthrough.cjs` 197 | surface a pending breakthrough card | none | none | rooms registry |
| ss-ambiguous (81) | `scripts/check-pending-ambiguous.cjs` 280 | surface the ambiguous-claim queue | none | none | room queue |
| ss-derive-drain (93) | `scripts/gsd-graph-derive-drain.cjs` 1018 | drain the graph-derive queue that Stop fills | room.db, queue file | after Stop enqueues (previous session) | queue with stop-derive-sweep |
| ss-agentshield (105) | `scripts/agentshield-sessionstart-scan.cjs` 282 | re-scan plugin surfaces, raise an F.1 card | `~/.mindrian` baseline | none | none |

Requireable today (a `require.main === module` guard plus exports): coordinator (line 244), refnow (line 133), derive-drain (line 995). Not requireable (top-level side effects): npm-reconcile, preflight, breakthrough, ambiguous, agentshield.

### 3.2 UserPromptSubmit (1 entry)

`scripts/userprompt-dispatch.cjs` (hooks.json line 365, timeout 3 s). Six checks in order (lines 53-60): admin-command-gate (300 ms), intent-classifier (1800 ms), first-install-router (500 ms), brain-derivation-drain (1000 ms), jtbd-update (400 ms), auto-explore-drain (900 ms). Deadline 2500 ms (line 43). Writes a turn marker in `~/.mindrian/userprompt-turns/` (lines 235-308). The voice reminder comes from `scripts/intent-classifier.cjs` `emitVoiceReminder` (lines 3833-3842), text `lib/hmi/larry-identity.cjs` line 88, rule `shouldEmitVoiceReminder` lines 99-105 (off only for an empty prompt, a slash command, or `MINDRIAN_VOICE_REMINDER=0`; no room check). `brain-derivation-drain` can reach the network (census row 10); it belongs to Phase 413 scope.

### 3.3 PreToolUse (6 entries)

| entry (line) | script | matcher | verdicts | 414 scope |
|---|---|---|---|---|
| 202 | run-hook.cmd write-scope-check -> `scripts/write-scope-check` (bash, 12 lines, `exec node`) -> `scripts/write-scope-check.cjs` (464) | Write, Edit, MultiEdit | block (exit 2) on rooms-root file (397-403), sealed room (407-413), outside bound set (430-435), not the active room (443-450); fail-open on every error (322, 352-361, 460-463) | yes |
| 212 | `scripts/part8-egress-guard-hook.cjs` | `mcp__brain_.*` | Part 8, q02 and 412 own it | no (OR-414-4) |
| 222 | `scripts/card-before-answer-hook.cjs` (454) | mindrian-os gate_answer | `permissionDecision: deny` when the transcript shows no card or a mismatched answer (lines 82-91, 420, 437); `degrade` exits 0 on every unknown (lines 76-79, 443-453) | keep as is |
| 232 | `scripts/web-credential-guard-hook.cjs` | WebSearch, WebFetch, Tavily | q02 made deadline and outage proceed (lines 79-95, 127-131, 231-236); a real credential hit still blocks; spawns a 2nd node (`--inner`) per call (line 225) | no (q02, 413) |
| 242 | `scripts/persona-reader-search-guard-hook.cjs` (129) | WebSearch, WebFetch | fast exit with no marker (lines 110-113); blocks on a room-detail verdict (line 120) | no (q02) |
| 252 | `scripts/review-contract-hook.cjs` (197) | Write | mode from `data/review-contract.json` `enforcement.hook_mode`; log-only today; enforce path exits 2 (header lines 44-49, 163-165) | yes |

### 3.4 Stop (5 entries)

| entry (line) | script | does | writes | async |
|---|---|---|---|---|
| 142 | run-hook.cmd on-stop -> `scripts/on-stop` (bash, 687 lines, 24 `node` launches) | see below | STATE.md, `.context/last-session.md`, `.context/learning-progress.md`, `.mindrian/session-snapshot.json`, `minto-stale.json`, `session-close.log`, `invariant-report.json`, BRIEF.md per nest, room.db (memory-lifecycle), graph catch-up | no, 20 s |
| 151 | `scripts/gsd-graph-derive-sweep.cjs` (198) | enqueue a derive request (lines 137, 183-187) | room derive queue | no, 5 s |
| 160 | `scripts/check-card-fire.cjs` (1993) | read the last turn, decide intercept, `decision: block` (line 884); no-op under flag `cli` (line 1845) | retry and session counters, reached-gate records | no, 5 s |
| 169 | `scripts/check-voice-style.cjs` (334) | log-only voice rules (dash, glyph, framework dump, machinery, length) | `~/.mindrian/voice-style.jsonl` | no, 5 s |
| 178 | `scripts/ambient-stop.cjs --stop` (190) | ambient trigger evaluator; stands down under flag (lines 114-115) | room state, maybe a detached child | yes |

`scripts/on-stop` in order: read stdin once (line 35); parse transcript path, cwd, session (line 40); Part 8 telemetry drain (line 53); detached graph catch-up (line 56); flag branch: wake daemon, call `stop_gate_check`, print, exit (lines 69-147); else resolve room (line 152); record recipe offers when the transcript holds one (line 153); `on-stop-state` skip-or-detach STATE.md rebuild (line 157, `scripts/on-stop-state` lines 14-27); track-analytics (line 160); user archetype and student progress (lines 164-226); KAIROS last-session.md (lines 228-337); `memory-lifecycle.cjs stop` (lines 344-346); voice-tail summary (lines 353-370); Phase 88 census, per-section recompile with 0.4 s caps and a 1 s reaper (lines 383-432), snapshot node (line 438), BRIEF.md render with its own budget (lines 514-552), guardian with a 3 s cap (line 575); summary line (lines 597-643); one `systemMessage` envelope (lines 659-685).

`lib/mcp/stop-gate-handler.cjs`: `closeOutRoom` (lines 436-461) runs, in order, minto peek (147), recompile in-process (304-323), folder-memory snapshot (336-390), guardian via `execFileSync` 3 s (195), compute-state via `execFileSync('bash')` 2 s with no skip (100), ambient trigger (247-255), Eureka fire-once (280-302), recipe offers (407-423), `memory-lifecycle.cjs stop` via `execFileSync('node')` 2 s (123). `handleStopEvent` (619-756) runs `closeOutRoom` first (629), then the check-card-fire predicate it requires in-process (65, 633-659), then an in-memory per-daemon dedup (532-538, 712-724), then `renderGate` (748). It is synchronous inside the daemon: up to about 7 s of `execFileSync` per Stop holds the daemon event loop (GUESS on contention; timeouts PROVEN).

Steps in legacy on-stop and absent from `closeOutRoom` (grep count 0 in the handler): renderBrief/BRIEF (on-stop 6 hits), last-session (5), learning-progress (2), track-analytics (1), graph-catchup (1), telemetry-drain (1), on-stop-state (2), read-voice-tail (1), user-archetype (1) (R4).

### 3.5 PostToolUse (11 entries)

Seven entries share matcher Write|Edit|MultiEdit (lines 259-328). All exit 0 on every path.

| entry (line) | script | gate (when it does work) | writes | reads |
|---|---|---|---|---|
| 264 | run-hook.cmd post-write -> `scripts/post-write` (bash, 491) | target under a `.room-root` section (lines 292-312) or a dir with STATE.md (330-340) | `last-cascade.json` pending (296) then final (390), MINTO debouncer enqueue (304), background stamp (299) and recompile (305), track-analytics (322), cascade via `mindrian-tools.cjs cascade` (351) | registry via `resolve-room` (314) |
| 274 | `scripts/frontmatter-schema-validator.cjs` (339) | file inside a `.room-root` subtree | log only | the written file |
| 284 | `scripts/async-artifact-auto-commit.cjs` (485) | `.room-root` subtree in a git-tracked room | throttle ledger, `refs/heads/data-room-autocommit` | room git |
| 294 | `scripts/memory-completion-detector.cjs` (241) | `last-cascade.json` status completed or partial with graph ok (lines 56-59) | `last-cascade-counted`, JTBD completion edge | `last-cascade.json` written by post-write |
| 304 | `scripts/auto-explore-fingerprint.cjs` (354) | `.room-root` subtree, first material | material ledger, detached `auto-explore-fire.cjs` | room |
| 314 | `scripts/gsd-artifact-graph-hook.cjs` (219) | strict `.planning/*.md` | room.db planning nodes | the planning file |
| 324 | `scripts/memory-artifact-graph-hook.cjs` (267) | basename in the six memory kinds | room.db cortex | the memory file |
| 334 | `scripts/query-efficiency-telemetry.cjs` (380) | Grep, Glob; /mos context and a room | `~/.mindrian/telemetry/query-efficiency.jsonl` | consumer `lib/statusline/cockpit-telemetry.cjs` |
| 344 | `scripts/brain-response-sanitize-hook.cjs` | Brain and Theo tools | none | 413 scope |
| 354 | `scripts/card-answer-ledger.cjs` (186) | AskUserQuestion | `~/.mindrian/card-answers/<room>/<id>.json`, HMAC (header lines 17-23) | consumed by the graph catch-up runner, not by gate_answer |

Requireable today: memory-completion-detector (224), gsd-artifact-graph-hook (206), memory-artifact-graph-hook (254). Not requireable: frontmatter validator, auto-commit, auto-explore-fingerprint, review-contract-hook, write-scope-check.cjs.

### 3.6 Other events

| event (line) | script | note |
|---|---|---|
| PreCompact (118) | bash `scripts/pre-compact` (273) via run-hook.cmd | saves state before compact; 0.5 per session |
| PostCompact (130) | bash `scripts/post-compact` (395), timeout 120 | restores context; overlaps coordinator contributor `post-compact` (`sessionstart-coordinator.cjs` line 66) |
| SessionEnd (190) | `scripts/session-end-presence.cjs` (79) | unlinks the presence file |
| FileChanged (376) | bash `scripts/on-file-changed` (68) | re-runs the cascade on an external change. `lib/mcp/tree-watcher.cjs` only sends resource-list notifications (header lines 2-30); it does not run the cascade, so it is not a duplicate |
| CwdChanged (388) | bash `scripts/on-cwd-changed` (149) | room auto-switch |
| SubagentStop (400) | bash `scripts/on-agent-complete` (163) | routes recent subagent files through the cascade. Whether PostToolUse already fires on subagent writes: UNVERIFIED |
| TaskCompleted (412) | bash `scripts/on-task-complete` (194) | pipeline progress |

## 4. Real dependencies inside one event

### 4.1 Stop
- check-card-fire and the flag-on on-stop both decide the card; the code makes one owner by the flag (`check-card-fire.cjs` 1845; `on-stop` 69). Two owners would double-block (comment 1831-1836).
- ambient-stop and the server `_closeOutAmbientTrigger` both evaluate; one owner by the flag (`ambient-stop.cjs` 114-115; handler 222-236).
- The guardian must run after the snapshot (handler comment 173-179; `on-stop` 563-575 sits after 438).
- derive-sweep has no dependency on its siblings; its consumer is the next SessionStart drain.
- check-voice-style has no dependency; it reads the same transcript as check-card-fire through `lib/hmi/turn-text.cjs`.

### 4.2 PostToolUse write
- memory-completion-detector depends on post-write's final `last-cascade.json`. With parallel hooks it sees the pending record of the current write (post-write line 296 writes it before the cascade at line 351) or the record of an earlier write. The dedupe key `timestamp|file_path` (detector lines 64-69) then counts an earlier write late. GUESS: completions arrive one write late or not at all on the last write of a burst.
- The other five have no shared writes with each other. post-write and auto-commit both touch the room tree (auto-commit reads files that post-write's background recompile may be rewriting): GUESS, low impact.

### 4.3 SessionStart
- ss-npm before everything that loads a dependency (R6).
- derive-drain, coordinator and session-start all open room.db; busy waits possible (the UserPromptSubmit dispatcher already sets one busy cap per process, `userprompt-dispatch.cjs` lines 22-23, 157-160).

### 4.4 PreToolUse write
- write-scope-check and review-contract-hook are independent. A block from write-scope-check makes review-contract output moot.

## 5. What already exists in-process or in the server

| behaviour | in-process or server copy | gap |
|---|---|---|
| Stop close-out | `closeOutRoom` in `lib/mcp/stop-gate-handler.cjs` 436-461, used by `stop_gate_check` (`lib/mcp/tools/stop-gate.cjs`) on Desktop and by the flag-on CLI path | R3 (no skip, sync compute-state), R4 (8 steps missing) |
| Card-fire predicate | exported by `check-card-fire.cjs` (1931+: `deriveTurnSignals`, `classifyCardFire`, counters) and wrapped by the handler (65) | the hook `main()` exits the process (`silentSuccess`, line 1510); needs a `run()` |
| UserPromptSubmit in one process | `scripts/userprompt-dispatch.cjs` | none |
| SessionStart in one process | `sessionstart-coordinator.cjs` with 11 contributors | 8 sibling entries still separate |
| Compile cache for hook processes | `lib/core/hook-compile-cache.cjs` | used only by userprompt-dispatch and intent-classifier |
| card-before-answer in gate_answer | `lib/mcp/tools/gate.cjs` lines 2108-2129 refuse `card_pending` only for the elicitation renderer | the AskUserQuestion path has no server check; the card-answer spool has no gate id (card-answer-ledger header 17-23). The census claim "card_pending already exists" holds only for elicitation |
| derive enqueue | `enqueueDerive` exported (`gsd-graph-derive-sweep.cjs` 137) | none |
| voice log | `check-voice-style.cjs` exports `main, scanTurn` (325) | main writes and exits; needs a `run()` |

## 6. Three-surface effect of each candidate move

Surfaces: CLI and Desktop Code local (hooks load), Cowork (hooks load in the cloud VM), Desktop chat (no hooks; MCP tools only).

| move | CLI and Desktop Code local | Cowork | Desktop chat |
|---|---|---|---|
| M1 one Stop process | wait per turn drops; one card owner on both flag values | same as CLI (Linux VM, bash present: GUESS) | none from the hook. If close-out steps move into `closeOutRoom`, `stop_gate_check` gains them (more complete, allowed by CONTEXT) |
| M2 one write dispatcher | wait per write drops; completion race fixed | same | none (artifact_file runs its own cascade, census row 4) |
| M3 one boot process | ss-npm race fixed; fewer processes | same | none |
| M4 voice reminder cadence | fewer tokens per session; voice drift risk (R12) | same | none (MCP runtime instructions carry voice, `lib/hmi/larry-identity.cjs` carrier list lines 70-81) |
| M5 node direct, no bash hop | on Windows without Git Bash, write-scope-check and the Stop close-out start to run (R7) | none | none |
| M6 no fail-closed deadlines | already true after q02 for web and reader guards; see section 7 | same | none |

### 6.4 Voice evidence (Part 12)

`~/.mindrian/voice-style.jsonl` (1285 rows, template version 7): 487 `voice-turn-evaluated`, 3 `voice-glyph-present` violations (0.6 %), 1 `voice-hyphens-only`, 196 `voice-length`. Rotated file `.1`: version 7 has 6246 evaluated, 50 glyph (0.8 %), 16 dash, 2481 length. Denominator rows start only at version 7 (the version that added the per-turn line, `lib/hmi/larry-identity.cjs` line 45, commit cd1106dd3 2026-10-30); earlier versions have violation rows with no denominator. So no rate exists for "no per-turn line". The log mixes dev sessions and Larry sessions (`detail: isNativeHost`).

## 7. What blocks today, and why

| site | blocks on | kind | OR-414-2 |
|---|---|---|---|
| write-scope-check.cjs 397-456 | rooms-root file, sealed room, room outside the bound set or not active | positive verdict, fail-open on error | sealed room is named as kept; the other 3 are not named (R10) |
| card-before-answer-hook.cjs 82-91 | gate_answer with no shown card or a mismatched answer | positive verdict, fail-open | not named; it is Part 9 (human answer), not slowness |
| check-card-fire.cjs 884 | forces the turn to continue when a gate was due and no card fired | positive verdict, bounded by MAX_FORCE_RETRIES and MAX_SESSION_INTERCEPTS; errors exit silent (1991) | not a call block |
| admin-command-gate (in userprompt-dispatch) | an admin slash command by a non-admin (`admin-command-gate.cjs` 160-169) | positive verdict, fail-open on checker error | not named |
| review-contract-hook.cjs | only if `hook_mode` is `enforce` (off today) | positive verdict | not named |
| web-credential-guard-hook.cjs | a real credential in the query | positive verdict | named as kept |
| part8-egress-guard-hook.cjs | brain_write (q02 5459f7d0d keeps it on deadline and outage) | positive verdict | named as kept |
| persona-reader-search-guard-hook.cjs 120 | a room detail in a hat-reader search while a run marker exists | positive verdict | q02 territory |

No hook in 414 scope has an internal deadline that refuses. Host timeouts no longer refuse: no entry carries `onFailure` (commit e1a29a38a).

## 8. Test and data coupling

- 70 test files read `hooks/hooks.json` (`grep -l hooks.json tests/*.cjs`). Per script: on-stop 11, session-start 11, sessionstart-coordinator 7, sessionstart-npm-reconcile 7, check-card-fire 4, ambient-stop 4, auto-explore-fingerprint 4, review-contract-hook 4, sessionstart-post-update-preflight 4, the rest 1 or 2.
- `lib/mcp/hook-adapter-audit.cjs` budgets on-stop (570 lines) and the coordinator (280 lines) from `data/hooks-markers.json` `_mcpFirst198Migrated`.
- `data/arbitration-rule-catalogue.json` lines 74, 87, 100, 126 name `scripts/check-card-fire.cjs` and `scripts/check-voice-style.cjs` as mechanisms; line 139 and 165 name `scripts/userprompt-dispatch.cjs`.
- Pattern to copy for pins: `tests/test-400.4-dispatch-parity.cjs`, `tests/test-400.4-dispatch-budget.cjs`, `tests/test-400.5-dispatch-notes.cjs`, `tests/helpers/userprompt-parity-400-4.cjs`.

## 9. Collision map (OR-414-4)

- Phase 412 plans (412-05 to 412-20) list no hook script and not `hooks/hooks.json` (grep of every `412-*-PLAN.md`). Their files: `lib/core/brain-client.cjs`, `lib/core/part8-egress-guard.cjs`, `lib/core/feyminto/*`, `lib/mcp/tools/sensors.cjs`, and others in section 5.12 of 412-DESIGN.md.
- Quick 261215-q02 changed `hooks/hooks.json` (commit e1a29a38a, onFailure removed) and the web, reader and Part 8 hook scripts; it is still committing (5459f7d0d) and has no SUMMARY yet.
- Phase 413 (no plans yet, ROADMAP line 4683) will remove retired matchers. GUESS: it edits the `mcp__brain_.*` PreToolUse entry (hooks.json 208) and the Brain PostToolUse matcher (340), and `brain-derivation-drain` in the prompt dispatcher.
- 414 must not edit: `lib/core/part8-*.cjs`, `lib/core/brain-client.cjs`, `scripts/part8-egress-guard-hook.cjs`, `scripts/web-credential-guard-hook.cjs`, `scripts/persona-reader-search-guard-hook.cjs`, `scripts/brain-response-sanitize-hook.cjs`, `scripts/part8-egress-telemetry-drain.cjs`, `scripts/brain-derivation-drain.cjs`, and hooks.json entries at lines 208-216, 228-246, 339-348.

## 10. Open facts (not run)

- U1. Room-bound timings for every hook (no fixture room run).
- U2. Child process counts per hook (no strace; a PATH shim is proposed in the design).
- U3. Whether PostToolUse fires on subagent tool calls (decides SubagentStop duplication).
- U4. Whether `systemMessage` from a Stop hook shows to the user on every turn in the current Claude Code build (host docs say it shows; not checked here).
- U5. Native Windows and macOS behaviour of every move.
