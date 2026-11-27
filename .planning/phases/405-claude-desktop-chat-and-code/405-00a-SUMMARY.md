---
phase: 405-claude-desktop-chat-and-code
plan: 00a
subsystem: spike-405-desktop
tags: [spike, mcpb, desktop, payload, probe]
requires: []
provides:
  - "probe kit under .planning/spikes/405-desktop/ (local leg 23 events)"
  - "owner folder $HOME/.mindrian/spike-405/out/mos-spike-405/ with 3 probe extensions"
  - "0.1 payload measure and 0.1b offline start record"
  - "405-SPIKES.md with 33 empty verdict rows"
affects: [405-00b]
tech-stack:
  added: ["@anthropic-ai/mcpb 2.1.2 (walled in .planning/spikes/405-desktop/pack/, not shipped)"]
  patterns: ["switch-case router CLIs", "hash-only tracked records", "start check on a temp copy of the staged tree"]
key-files:
  created:
    - .planning/spikes/405-desktop/measure-payload.cjs
    - .planning/spikes/405-desktop/README.md
    - .planning/phases/405-claude-desktop-chat-and-code/405-SPIKES.md
  modified:
    - .planning/spikes/405-desktop/results.json
decisions:
  - "start-check runs the staged real server on a temp copy of stage/full, because the server's dependency heal rewrites the tree it starts in"
  - "no .mcpbignore for node_modules/.package-lock.json: no rule of the plan gates the packed file count"
metrics:
  completed: 2026-11-27
  task3_duration_min: 12
---

# Phase 405 Plan 00a: offline half of slice 0 Summary

Probe kit, pinned pack tool and 3 probe extensions are ready for the owner session; the 0.1 payload (7,136 files, 69.27 MB) is above the 4,500 file cap, and the staged real server starts only after its own dependency heal puts the pruned packages back.

## Tasks

| Task | Name | Commit |
|---|---|---|
| 1 | Probe, local leg (16 events) | fa65d170d |
| 1b | r5.3 probe items, local leg (23 events) | 08c888622 |
| 2 | Kit parts, pack tool pin 2.1.2, lite and plain extensions | 9663d20e3 |
| 3 | 0.1 measure, 0.1b start check, full extension, 405-SPIKES.md, README | 5d3c39603 |

## Task 3 results

- Base (task 0.0): HEAD 9663d20e3 at the start; origin/main 88c8306e7 is not an ancestor of HEAD; 3 behind, 70 ahead. No merge, no rebase.
- Payload (task 0.1): P0 1,964 files, 34.70 MB; M1 8,569 files, 322.44 MB; M2 7,136 files, 69,274,100 bytes (69.27 MB). Caps 4,500 files, 180 MB. `cap_exceeded` true (files only). 18 packages removed; 3 sqlite-vec platform packages added, each integrity equal to the root shrinkwrap. 3 runs; no number moved.
- Full extension: `mos-405-probe-full.mcpb` 19,037,557 bytes; 5,352 files packed, 1,790 ignored; unpacked 5,352 files, 57,824,379 bytes; validate passed; dropped outside node_modules: `lib/mos-face/dist/types/index.d.ts`.
- Offline start (task 0.1b): `initialize_ok` true, protocol 2025-11-25, 76 tools, baseline 76, `same_count` true, 13,243 ms. `host_sqlite_vec_pkg_present` false. `tree_changed_by_start` true: the heal of lib/core/mcp-dep-heal.cjs ran `npm ci` and the tree grew to 16,721 files and 485 MB.
- 405-SPIKES.md: 33 leg rows, every verdict cell empty; `check rows` passed.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] start-check changed the measured tree**
- Found during: Task 3 Step 3 and Step 4.
- Issue: the real server heals a missing dependency with `npm ci` in its own folder. The first 2 start-check runs started it in stage/full, so the tree was no longer M2, and one `pack full` packed the healed tree (10,862 files, 118 MB packed).
- Fix: `start-check` starts the server on a temp copy of stage/full and records the tree before and after. `run` re-made the stage (numbers did not move); `pack full` ran again on M2.
- Files modified: .planning/spikes/405-desktop/measure-payload.cjs.

### Not changed

- `node_modules/.package-lock.json` stays in the pack (the default pattern does not match it). No rule of the plan gates the packed file count, so the kit adds no ignore file.

## Owner items

NEEDS_HUMAN: The 0.1 payload has 7,136 files and 69.27 MB. The design caps are 4,500 files and 180 MB (r4.1 3.7a Payload check; r5 3.7 Numeric gates). The design sends this to the owner with the numbers; its recommended answer is the single-file JS bundle route of SP7c. Question: Accept the single-file JS bundle route for the extension payload, or name another route?

Design item (for the design lane, not a question): the self-heal of lib/core/mcp-dep-heal.cjs (`productionDepNames` lines 502-514, `depsPresent` lines 527-534, `ensureDepsPresent` lines 734-788) reinstalls next, react and react-dom in any payload that keeps them in package.json `dependencies`. Any prune route (also the bundle route) must handle this heal probe.

## Findings

Full list in 405-SPIKES.md "Findings outside the legs": the self-heal, the kit defect, the design-check manifest errors (`description: Required`, `author: Required`), the pack tool facts proven and not run, the 2 section 13 omissions (G8, G9), the card wording (3 buttons), and the packed count above the cap.

## Agent runs, tokens and findings (CLAUDE.md EGM section)

- Task 3: 1 executor run (this context). Tokens: not measured by the executor. Findings: 2 new (self-heal undoes the prune; packed file count 5,352 above the cap), 1 kit defect fixed.

## Known Stubs

None. The empty verdict cells and the empty "r5.x notes" section of 405-SPIKES.md are by plan design; plan 405-00b fills them.

STATUS: NEEDS_HUMAN
CHANGED: commit 5d3c39603: .planning/spikes/405-desktop/measure-payload.cjs (new), .planning/spikes/405-desktop/README.md (new), .planning/spikes/405-desktop/results.json, .planning/phases/405-claude-desktop-chat-and-code/405-SPIKES.md (new); this SUMMARY is not staged (amendment A1).
VERIFIED: `measure-payload.cjs check`, `build-kit.cjs check packed`, `build-kit.cjs check rows`, `local-leg.cjs --scan-only` all exit 0; "Pack mode ran: yes" is in 405-SPIKES.md; root package.json and npm-shrinkwrap.json have no change.
UNVERIFIED: a start of the staged server with no npm or no registry; the Desktop install of any extension; `mcpb pack` on a folder with no manifest.json.
RISKS: the sha256 of a `.mcpb` file changes on each pack; a re-run of `pack full` after a start in stage/full would pack a healed tree (start-check no longer starts there).
NEXT: The main session asks the owner the NEEDS_HUMAN question, then scans and commits this SUMMARY.
