---
phase: 414
title: Hook diet - make MindrianOS light
method: GSD + EGM (elephant-goldfish), owner ruling 2026-12-15 "yes elephant-fish eye"
canon_parts: [8, 9, 11, 12]
status: design
---

# Phase 414 CONTEXT: hook diet

## Why
On 2026-12-15 the hook layer blocked real work three times: Part 8 name lookups (fail-closed), Tavily searches (web guard deadline), and prompt help (UserPromptSubmit timeout, skipped on 5 prompts). The hook census (research/2026-12-15-harness-lightness/hook-census.md in the rethinking-mindrianos room, mirrored to ~/MindrianOS/research/) measured the weight:
- 38 hook commands, 12 events; about 297 hook processes per 20-turn session.
- 9 node cold starts per Write/Edit; 5 per Stop.
- About 1284 s of blocking hook time per session under load average 18 to 41 (re-measure idle).
- About 10.9K injected tokens per session (estimate), including a fixed 75-token voice reminder on every prompt.

The JAZ spike (same folder) showed a new harness adds weight for deterministic recipes. The lesson taken from JAZ is the pattern: in-process checks that return effects, with no cold start and no timeout-refusal.

## Owner rulings (LOCKED; a reviewer may say a design fails one, never that it is wrong)
- OR-414-1: Efficiency and lightness come first. The MCP form is secondary ("the mcp is secondary in thinking, efficiency and lightness is more important").
- OR-414-2: No hook blocks a call because it is slow, crashed or unsure. (Rulings 2026-12-15: "do not block anything"; "Part 8 cannot supersede the Mindrian world".) Kept refusals: a real credential hit in an outgoing web query; a Brain write (2026-11-08 "the Brain stores nothing"); the write-scope guard for sealed rooms (to be confirmed by the design, flag it if it conflicts).
- OR-414-3: Run with EGM: Elephant writes 414-RESEARCH.md and 414-DESIGN.md, verifying every risk in code; fresh Goldfish reviewers; resolve every Blocker and Major before /gsd-plan-phase.
- OR-414-4: The phase must not collide with Phase 412 (guard files lib/core/part8-egress-guard.cjs and the brain-client/callTool path) or Phase 413 (old Brain call cleanup). Hook consolidation touches hooks/hooks.json, hooks/run-hook.cmd, scripts/*-hook.cjs dispatchers, the Stop and PostToolUse scripts and the MCP stop-gate path.
- OR-414-5: Measure before and after on an idle host with the census harness (scratch harness to be moved into the repo as a reusable script). The phase is done only when the measured session weight drops; state the target in the design.

## Candidate moves (from the census, to be verified by the Elephant, not decided)
1. Stop: one process instead of five; the close-out moves into the server (lib/mcp/stop-gate-handler.cjs already holds a copy behind MINDRIAN_MCP_FIRST, off by default).
2. PostToolUse on Write/Edit: one node dispatcher instead of seven (the userprompt-dispatch pattern).
3. SessionStart: one merged boot; the 1933-line bash session-start did not finish in 60 s with no room bound.
4. The voice reminder moves from every prompt to session start (Part 12 voice must still hold; check the voice-style evidence).
5. Drop the bash hop (run-hook.cmd -> bash -> node) where a hook can call node directly.
6. No fail-closed internal deadlines in any hook (web-credential-guard FAIL_CLOSED line 61 is handled by quick 261215-q02; verify every other hook).

## Surfaces
Hooks load only in local Claude Code (CLI and local Desktop Code tab). Any behaviour moved into the server must not change what Desktop chat sees, except to make it more complete. State the three-surface effect per move.

## Out of scope
Part 8 guard logic (412, 413). The Canon text. JAZ adoption.

## Owner answers to the Elephant (2026-12-15, card)
- OR-414-6 (Q2): Keep the write-scope room-isolation blocks (bound room, sealed rooms, loose files in the rooms folder). They are isolation between the owner's rooms, not egress.
- OR-414-7 (Q3): Approved: the voice reminder goes only in room sessions, on prompt 1, after a compact and on every 5th prompt; automatic revert if the glyph-miss rate doubles.
- CTO decision (Q1, technical, per the owner's CTO ruling 2026-12-04): the Stop close-out is one code path run in a detached child after the turn on the CLI, and through stop_gate_check on Desktop. Reason: measured 0.8 to 2 s faster per Stop than the daemon path (414-RESEARCH.md).
- CTO amendment (2026-12-15, after Goldfish r3 MJ-1): the detached-child Stop close-out is DEFERRED to a later phase together with the other dropped moves (r3 Deferred section). Phase 414 instead deletes the MINDRIAN_MCP_FIRST=cli Stop branch (r3 D1), so one close-out path remains on the CLI. The detached-child decision stands for the later phase.
- T1/T2 conflict: full
  CTO decision 2026-12-15: take the full M2 dispatcher (7 to 1 write entries) because process count is what users feel (timeouts and load, the cause of the 2026-12-15 failures). T2 (net lines deleted > added) must still pass: close the projected gap of about 15 lines by deleting code proven dead in the files 414 already touches (Goldfish r2 counted about 1065 unwired lines in the hook layer). If T2 still fails after that, report the exact gap; do not fall back to 5.2.
