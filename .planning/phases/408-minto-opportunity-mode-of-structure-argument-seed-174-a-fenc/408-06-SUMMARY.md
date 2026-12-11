---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 06
subsystem: opportunity mode CLI (read subcommands)
tags: [minto, opportunity-pyramid, cli, part-8, canary, no-third-writer]
requires:
  - lib/core/opportunity-pyramid.cjs (plan 408-03)
provides:
  - "scripts/opportunity-pyramid-run.cjs: sources, check, card, render; module.exports { run, USAGE }; run(argv, deps) async returns {code, json}"
  - "tests/test-408-script-read.cjs legs S1 to S11"
  - "tests/test-408-part8.cjs legs P0 to P3 with the SUBCOMMANDS list (plan 408-07 adds 'file')"
affects: [408-07, 408-08, 408-09]
tech-stack:
  added: []
  patterns: ["run(argv, deps) returns {code, json}; process.exit only under require.main; per-subcommand flag allow-list where every listed flag is required"]
key-files:
  created:
    - scripts/opportunity-pyramid-run.cjs
    - tests/test-408-script-read.cjs
    - tests/test-408-part8.cjs
  modified: []
decisions:
  - "408-06: usage is returned by run() as {code:1, json:{ok:false, reason:'usage'}}; the command prints only the USAGE line on stderr and nothing on stdout for code 1."
  - "408-06: the router allows per subcommand only its own flags, and each of them is required; a flag of another subcommand is a usage error."
  - "408-06: the script removes the default process warning printer only when run as a command (research-planner.cjs pattern), so the node:sqlite ExperimentalWarning does not reach stderr."
  - "408-06: sources lists one entry per node id (the first named file wins); a directory is not_found."
metrics:
  duration: "about 50 min"
  completed: 2026-12-11
  tasks: 3
  commits: 5
---

# Phase 408 Plan 06: the opportunity pyramid CLI, read subcommands Summary

`scripts/opportunity-pyramid-run.cjs` checks a record (S10), prints the exact `gate_render` arguments of filing card 1 or 2 (S12), prints the show form (S11), and turns the room files the model read into Artifact node ids on a read-only handle (S0, CTO-18). A runtime canary proves that the four subcommands make zero network, process, Brain or Theo calls, and a static scan proves that the module and the script call no node or edge writer.

## Preconditions

- `bash scripts/rollback-checkpoint list`: `minto-opportunity-mode open` (PROVEN).
- `node tests/test-408-module.cjs`: `passed=183 failed=0` (PROVEN).
- `git status --porcelain` for the three new files printed nothing before the first edit (PROVEN).

## Tasks

| Task | RED | GREEN | Legs |
|------|-----|-------|------|
| 1 check, card, render (S10, S11, S12; T6 CLI) | 3944266b1 | 114df842c | S1 to S7 |
| 2 sources (S0; CTO-18) | 8c327eb77 | 6a101cd6d | S8 to S11 |
| 3 Part 8 canary and no-third-writer static legs (T13 part, T23 part) | 667263a5d (passed at once, as the plan expects) | none needed | P0 to P3 |

- RED runs: task 1 `passed=0 failed=43` (the script did not exist); task 2 `passed=48 failed=14` (sources answered usage).
- `node tests/test-408-script-read.cjs`: `passed=62 failed=0`.
- `node tests/test-408-part8.cjs`: `passed=5 failed=0` (P1, P0 control, P2, P2 control, P3).
- P1 mutation check (not committed): a temporary `require('node:https')` and `navigation.writeEdge(null)` appended to the script made P1 fail; the file was restored byte for byte (`git diff` empty).

## Contract as built

| Subcommand | ok output | Refusals (exit 2) |
|------------|-----------|-------------------|
| `check --record F` | `{ok, subcommand, record_sha256, record12, slug, rel_path, candidate_count, cards_needed}` | record_unreadable, record_not_json, check_failed (with failures) |
| `card --record F --card 1\|2 --attempt N` | `{ok, subcommand, card, attempt, gate_render}`; gate_render is `buildCard(record, card, attempt).args` | the read refusals, check_failed, card_not_needed, invalid_card, invalid_attempt |
| `render --record F` | `{ok, subcommand, markdown}`; `renderArtifact(record, {frontmatter:false})` | the read refusals, check_failed |
| `sources --room DIR --files F...` | `{ok, subcommand, room_sources:[{node_id, label}], left_out:[{file, reason}]}`; reason not_found, outside_room or no_node | room_not_found, room_db_open_failed |

- Exit 1 (usage): no subcommand, an unknown subcommand, an unknown flag, a flag of another subcommand, a repeated flag, a flag with no value, a missing required flag, and `file` (until plan 408-07).
- sources: lexical containment first (outside_room), then realpath (not_found), then realpath containment (outside_room, so a symlink that points out of the room is refused), then `getArtifactId(real, room)` and `SELECT id FROM nodes WHERE id = ?` on `navigation.openRoomDbReadOnlyForCaller` (no_node). The handle closes in a finally. No file content is read. `grep -c openRoomDbReadOnlyForCaller` prints 1; `grep -c room-db.cjs` prints 0.
- A last-resort catch returns `run_failed` (exit 2). No leg reaches it.

## Guards (rule I.6), AFTER table at 667263a5d

Output in `/tmp/claude-1000/s/295605194505/scratchpad/p408-06/` (outside the repo).

| Guard | Exit | Summary line | Compared with the 408-03 AFTER table |
|-------|------|--------------|----------------------|
| `bash tests/run-all-407.sh` | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` | same 4 KNOWN labels |
| `bash tests/run-all-261211-n4v.sh` | 0 | `PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1` | same (KNOWN test-234-plugin-root-migrated) |
| nested m7q | 0 | `PASSED=37 FAILED=0 SKIPPED=0 KNOWN=0` | same; leg K4 of test-354-concurrency-surfaces passed this run (no flake) |
| nested k2m | 0 | `PASSED=24 FAILED=0 SKIPPED=0 KNOWN=1` | same (test-386-research-speaker-approval) |
| nested j90 | 0 | `PASSED=22 FAILED=0 SKIPPED=0 KNOWN=1` | same (test-i2x-t2-node-write-back) |
| `node tests/test-369-writer-inventory.cjs` | 0 | `PASS=31 FAIL=0` | same; the script adds no mutation site |
| `node tests/test-271-plugin-path-anchoring.cjs` | 0 | `19 passed, 0 failed` | new in this table |
| `node tests/test-274-script-invocation-anchoring.cjs` | 0 | `20 passed, 0 failed` | new in this table |
| `node tests/test-223-close-loop.cjs` | 0 | `passed=45 failed=0` | same; file unedited |
| `node tests/test-223-intel-pipeline.cjs` | 0 | `39 passed, 0 failed` | same; file unedited |
| `node tests/test-261006-0hl-close-loop-cli.cjs` | 0 | `passed=13 failed=0` | same |
| `node tests/test-270-tool-schema-budget.cjs` | 0 | `5 passed, 0 failed` | same; no pin moved |
| `node tests/test-384-s7-mcp-start.cjs` | 0 | `ALL PASS` | same |
| `node tests/test-267-mcpv2-registration-api.cjs` | 0 | `PASS=100 FAIL=0` | same |
| `node tests/test-267-mcpv2-prompts.cjs` | 0 | `PASS=26 FAIL=0` | same |
| `node tests/test-407-freeze-pin.cjs` | 0 | `all passed` | same; agents/decision-auditor.md unedited |
| every `tests/test-408-*.cjs` | 0 | agent 66/0, doors 23/0, module 183/0, part8 5/0, reference 67/0, script-read 62/0, writers 58/0 | green |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The node:sqlite ExperimentalWarning reached stderr**
- Found during: Task 1 GREEN (6 of the S6 legs failed).
- Issue: loading the module chain loads node:sqlite, and Node printed an ExperimentalWarning on stderr, which breaks the contract "stderr a usage line only".
- Fix: `if (require.main === module) process.removeAllListeners('warning');` before any require, the pattern of scripts/research-planner.cjs line 68. In-process callers keep their own warning listeners.
- Files modified: scripts/opportunity-pyramid-run.cjs. Commit: 114df842c.

### Interpretations (no design decision added)

- Exit 1 usage is a refusal reason in the in-process result (`{ok:false, reason:'usage'}`); the command prints it as the USAGE line on stderr only (S6).
- The header says what `file` will do and names plan 408-07; the USAGE string lists only the four live subcommands.
- P2 runs each subcommand once and card twice (card 1 and card 2). A second control leg proves the canary reached the data (render output holds the canary topic; sources resolves the canary file).

## Known Stubs

None. `file` answers usage until plan 408-07, as the plan states.

## Threat Flags

None. T-408-25 (P2), T-408-26 (S9), T-408-27 (S10, S11) and T-408-28 (P1) are mitigated as planned. No new network endpoint, auth path or schema change.

## Self-Check: PASSED

- Files exist: scripts/opportunity-pyramid-run.cjs, tests/test-408-script-read.cjs, tests/test-408-part8.cjs.
- Commits exist on main: 3944266b1, 114df842c, 8c327eb77, 6a101cd6d, 667263a5d.
- `grep -cP "[\x{2013}\x{2014}]"` prints 0 for the three files and this SUMMARY.

## Report

STATUS: DONE
CHANGED: 3944266b1, 114df842c, 8c327eb77, 6a101cd6d, 667263a5d (scripts/opportunity-pyramid-run.cjs, tests/test-408-script-read.cjs, tests/test-408-part8.cjs); this SUMMARY.
VERIFIED: test-408-script-read passed=62 failed=0; test-408-part8 passed=5 failed=0; the two acceptance commands of task 1 exit 0 and 1 as required; the guard table above (all FAILED=0).
UNVERIFIED: the `file` subcommand and the canary over it (plan 408-07); a Windows path run of sources (not run on this machine).
RISKS: sources refuses with no_node a file that the index has not reached yet; the opportunity block (plan 408-08) must say that a left-out file is named, not silently dropped. The canary covers in-process calls only; a child process run is covered by the child_process spies, which recorded zero calls.
NEXT: run plan 408-07.
