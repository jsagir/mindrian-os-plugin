---
phase: 367-newborn-room-graph-connected-no-repair
plan: 07
subsystem: spike
tags: [spike-012, s1, detached, windows, desktop, cowork-merged]
requires:
  - "367-05 (scripts/graph-catchup.cjs and its --hold-ms seam)"
provides:
  - "367-S1-RESULT.md verdict: detached (read by plans 367-11 and 367-12)"
  - "367-DESIGN.md section 13: the Desktop and Cowork surface rows after S1"
affects:
  - "367-11 (builds the detached spawn branch only)"
  - "367-12 (the server install; the 'Cowork' legs are code paths of the merged surface)"
key-files:
  created:
    - .planning/phases/367-newborn-room-graph-connected-no-repair/367-S1-RESULT.md
    - .planning/spikes/012-detached-runner-survival/results.json
  modified:
    - .planning/spikes/012-detached-runner-survival/README.md
    - .planning/phases/367-newborn-room-graph-connected-no-repair/367-DESIGN.md
decisions:
  - "S1 verdict detached: legs A1 and A2 passed on Windows Claude Desktop; no run leg failed (owner ruling 'Continue the build', 2026-11-27)."
  - "Design change: Cowork is merged into chat on the owner account; the merged chat is treated as the Desktop bridge (367-DESIGN.md section 13)."
metrics:
  completed: 2026-11-27
  tasks: 3
---

# Phase 367 Plan 07: spike S1, detached runner survival Summary

A detached child spawned with the design 5.3 rule survives on Windows Claude Desktop: after the request
ended (A1) and with Desktop quit about 2 s after the spawn (A2), the status file reached `complete`
about 5 s after its start. The verdict is `detached`.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | S1 kit and the Linux local leg | a952d4ccd (branch work/367-spike-kits, merged in 6bd2ed4d2) | spike 012 README, probe-server.cjs, stand-in-child.cjs, local-leg.cjs |
| 2 | Owner legs on Windows (checkpoint) | none | none (the owner acted on the test host; relayed by jsagi-b3) |
| 3 | Verdict and results.json | see the 367-07 docs commit | 367-S1-RESULT.md, results.json, README, 367-DESIGN.md section 13 |

## Legs (from 367-S1-RESULT.md)

- local: pass (3 runs: 2026-11-26 twice, 2026-11-27 once; runner and stand_in modes; SIGKILL of the server).
- A1: pass, stand_in. pid 19768; started_at 10:11:59.179Z; last_run_at 10:12:04.185Z; state complete.
- A2: pass, stand_in. pid 20764; started_at 10:13:15.136Z; last_run_at 10:13:20.141Z; state complete; file read from WSL at 10:13:47Z with no Claude process alive. UNVERIFIED: the exact quit time against 10:13:20.
- B1, B2: NOT RUN. Cowork is merged into chat on this account (Anthropic help article 16761823); no separate Cowork mode.
- C: NOT RUN (optional; skipped by the owner). So no NEEDS_HUMAN line for leg C.
- Clean-up: done. jsagi-42 removed the s1-probe entry from the Desktop config; backup claude_desktop_config.json.bak-367s1 kept.

## Design change (owner ruling 2026-11-27)

New surface fact: the local stdio server appears in the merged chat as `mcp__remote-devices__s1-probe__*`.
The conversation runs in the cloud and reaches the local MCP server through the Desktop device bridge.
Local tools work only while Desktop is open.

The owner ruled "Continue the build": the detached child survives on Desktop (S1 passed for Desktop),
and the merged chat is treated as the Desktop bridge. 367-DESIGN.md gained section 13, which rewrites
the Desktop and Cowork surface rows. The "Cowork HTTP" and "Cowork flag-OFF" items of sections 5.3
and 10 stay as code-path tests (the HTTP transport and the session-less write still exist).

## Deviations from Plan

- [Rule 3 - Blocking] results.json did not exist after Task 1 (the caller of the kit run did not permit it before the owner run). Task 3 re-ran `local-leg.cjs` once (temp HOME, removed after) and wrote results.json with those local events plus the owner legs.
- The leg B rule of the plan assumed a separate Cowork host. On the merged account it does not exist; the owner ruling and design section 13 cover it.

## Risks

- A separate Cowork sandbox (an account without the merge) stays UNVERIFIED; a lost run there shows as catchup_state 5 and the next trigger recovers.
- Native Windows CLI hook spawn (leg C) stays UNVERIFIED.

## Self-Check: PASSED

- `grep -Eq "^verdict: (detached|worker_threads)$" 367-S1-RESULT.md`: exit 0.
- The plan 367-07 Task 1 verify on results.json (a local event with status pass): exit 0.
- Commit a952d4ccd exists in this branch history.
