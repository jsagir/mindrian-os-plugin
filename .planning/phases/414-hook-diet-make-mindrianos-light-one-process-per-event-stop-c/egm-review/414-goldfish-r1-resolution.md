# 414 Goldfish r1: resolution

Design revision: 414-DESIGN.md r2. Each Blocker and Major has one outcome. Section numbers point to 414-DESIGN.md r2. Lighter fix chosen where two fixes work (OR-414-1).

| ID | Outcome | Where and how |
|---|---|---|
| B1 | Fixed | 3.1.3: `closeOutRoom` splits into tier A (every Stop in a room session: memory-lifecycle stop with `MINDRIAN_TRANSCRIPT_PATH`, recipe offers, Part 8 telemetry drain with the Stop payload on stdin, graph catch-up, last-session.md, track-analytics, ambient, Eureka fire-once) and tier B (change-gated, locked). 3.1.1 step 5 pipes the payload and passes the transcript. No-room Stops spawn nothing; the drain's existing `--sweep` at SessionStart covers them (`part8-egress-telemetry-drain.cjs` 14-17), listed as a decided timing change (lighter than a child per no-room Stop). Loser of the lock runs tier A and leaves the stamp unchanged. Test T-M1-4. G2 measures parent wait only. |
| B2 | Fixed | 3.1.1 steps 1 to 3: no early exit; `stop_hook_active` reaches the card `run()` so the terminal pass at `check-card-fire.cjs` 1865-1879 runs; voice log runs on every Stop; ambient skips on the flag (3.1.3 A7, `ambient-stop.cjs` 134-137); a block does not cancel later steps (3.0 Stop rule). Test T-M1-3. |
| B3 | Fixed | 3.1.1 step 4: rooms resolved before use. Derive keeps its own cwd-first `resolveRoomDir` (`gsd-graph-derive-sweep.cjs` 77-90). Close-out uses `resolveSessionRoom({sessionId, cwd, requireOwnership:true})` (`lib/core/resolve-active-room.cjs` 450-500, leg A2 is the cwd `.room-root` walk), not the noFloor MCP resolver. The ownership difference from on-stop is stated as a decision. Test T-M1-8. |
| M1 | Fixed | 3.1.3 tier B: lock inside `closeOutRoom`, `lib/core/job-lock.cjs` acquire (O_EXCL, pid, boot, heartbeat; no age reclaim), shared by the CLI child and `stop_gate_check`; no `.mindrian` creation for it; one lock (compute-state runs synchronously inside the child under it; no state-recompute.lock path). Test T-M1-7. |
| M2 | Fixed | 3.1.3: stamp `<room>/.mindrian/closeout-stamp.json` `{v, at_ms, session_id}`, written after tier B success; close-out outputs excluded from the walk (ROOM.md too); the 3 extra triggers kept and named. |
| M3 | Fixed | 3.3: no new boot file; the coordinator gets `run()`, a sequential pre-phase (reconcile, preflight with its banner), a reserved uncompressed block (breakthrough, ambiguous, agentshield), background steps, all on both flag values. T-M3-1 is per-hook byte parity. Line refs moved to coordinator 121-152, 189-223. |
| M4 | Fixed (claim narrowed) | 3.3 and 6: the node-hook race is fixed; the `session-start` race is recorded as a residual until its port. Lighter than a marker wait. |
| M5 | Fixed | 3.4: `room_bound` field on voice rows; `lib/hmi/voice-reminder-guard.cjs` run at SessionStart (window since switch, min 100 samples, stored baseline from last 500 room rows under `every`, fallback 0.8 %, threshold more than 2 times, persisted `mode: every`); skipped evaluations logged as `voice-turn-skipped`. Q3 closed by OR-414-7. Test T-M4-2. |
| M6 | Fixed | 3.4: `nc` non-command counter in the turn marker, passed as `promptIndex` in run options; null rule stated; compact reset by the coordinator on `source: compact`; `roomBound` from the intent-classifier session room resolution (line 1201). |
| M7 | Fixed | 3.1.3 tables list each step with source lines, CLI and Desktop conditions, and require or spawn; new helpers named (`closeout-last-session.cjs`, `closeout-learning-progress.cjs`); the telemetry drain is CLI-only because its queue is filled only by a hook (contest of the G4 gap, `part8-egress-telemetry-drain.cjs` 8-9). T7 latency row added in 5.2. |
| M8 | Fixed | 3.1.3 A1, B6: in-process require only in the CLI child; Desktop keeps `execFileSync` with 2 s and 3 s timeouts. |
| M9 | Fixed | 3.0.1: exact JSON, timeouts and dispatcher deadlines per entry. |
| M10 | Fixed | Switch dropped; 7.2 rollback is a revert of the wiring commit; old scripts unwired for 1 release. |
| M11 | Fixed | 3.0: `lib/core/hook-dispatch.cjs` extracted with an event parameter and the Stop pass-through rule; userprompt-dispatch imports it, guarded by its parity tests. |
| M12 | Fixed | 3.0: every `run()` uses `lib/core/hook-io.cjs`; intent-classifier `run()` cited as precedent. |
| M13 | Fixed | 8: every script given a `run()` is listed, plus userprompt-dispatch, voice-style-log, measure-hook-cold-start, the 369 baseline. The precedence ladder is stated unchanged. |
| M14 | Fixed | 3.0: bash through `platform.resolveHookShell`, skip with a note when absent; Windows detached-child survival marked GUESS with a fallback (3.1.4 K5). |
| M15 | Fixed | 3.1.1 step 6: seen state dropped; quiet Stop prints exactly `{"continue":true,"suppressOutput":true}`; guardian surfaces through SessionStart and heal; listed as decided behaviour changes. Test T-M1-10. |
| M16 | Fixed | 5.1: extend `scripts/measure-hook-cold-start.cjs`; payloads and a 2 MiB transcript in `tests/fixtures/414/`; tail read once and shared (3.1.1 step 3); T3c changed-room parent wait; spawn preload counts `process.execPath`; 369 baseline regenerated in Wave 2. |
| M17 | Fixed | 3.2: lines corrected (25-55, 360-373, 379-395); no-cap STATE.md walk kept for parity and stated; `roomsPath` added to the classifier; T6 and T-M2-1 fixtures defined. |

Minors: m1 (2.1 counts 38 to 20; RESEARCH 0 and 3.5 count error noted in 2.1), m2 (2.3 ranges), m3 (0.2, 4, 9), m4 (3.0 budget rule, 3.2 kill and pending record), m5 (3.7 allows review-contract enforce), m6 (voice-tail line dropped, 3.1.1 step 6), m7 (catch-up CLI only, A4), m8 (on-stop order, `.mindrian` gate, tier B), m9 (3.4 and T5), m10 (5.1 contract only; 7.3 flag scope), m11 (3.0 PreToolUse order), m12 (literal-require rule, line refs), m13 (3.0 spawn options; 7.1 test list from grep): all fixed.

Owner lines: none.
