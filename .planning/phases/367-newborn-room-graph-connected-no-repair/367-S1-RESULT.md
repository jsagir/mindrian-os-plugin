---
spike: 012
design: "367-DESIGN.md r7 section 6, Spike S1"
plan: 367-07
verdict: detached
legs:
  local: pass
  A1: pass
  A2: pass
  B1: not_run
  B2: not_run
  C: not_run
mode_used:
  local: "runner and stand_in (both modes, one run each)"
  A1: stand_in
  A2: stand_in
  B1: none
  B2: none
  C: none
host_notes:
  local: "linux 6.18.33.2-microsoft-standard-WSL2, node v22.23.1, temp HOME"
  windows: "owner Windows host, Claude Desktop, merged chat (Cowork and chat are one Claude on this account); the probe tools appear as mcp__remote-devices__s1-probe__*"
surface_change: "Cowork is merged into chat. The merged chat runs in the cloud and reaches local MCP servers through the Desktop device bridge. Owner ruling 2026-11-27: treat the merged chat as the Desktop bridge."
owner_ruling: "Continue the build (card in jsagi-42, 2026-11-27): verdict detached; S1 passed for Desktop"
cleanup: "done: jsagi-42 removed the s1-probe entry from claude_desktop_config.json; backup claude_desktop_config.json.bak-367s1 kept"
recorded_at: 2026-11-27
---

# 367 S1 result: a detached child survives on Windows Claude Desktop

The owner ran legs A1 and A2 of spike 012 on the Windows host on 2026-11-27. The session jsagi-b3
relayed the results. Raw events: `.planning/spikes/012-detached-runner-survival/results.json`.

## Verdict

`verdict: detached`. Rule of plan 367-07 Task 3: the verdict is worker_threads when any run leg of A or
B failed, else detached. Legs A1 and A2 ran and passed. Legs B1 and B2 did not run. Leg C does not
change the verdict. The owner ruled "Continue the build" on a card in jsagi-42: the detached child
survives on Desktop, and the merged chat is treated as the Desktop bridge. Plan 367-11 builds the
detached branch only.

## Legs

| Leg | Run | Mode | Observation | Mark |
|-----|-----|------|-------------|------|
| local | run (2 times: 2026-11-26 and 2026-11-27) | runner and stand_in | SIGKILL of the server right after the `s1_spawn` reply; the child stays alive and the status file reaches `complete` about 5 s later, in both modes | PROVEN (this host) |
| A1 | run | stand_in | `s1_spawn` pid 19768 spawned_at 10:11:59.098Z; `s1_status` at 10:12:06.808Z = `{state: complete, pid: 19768, started_at: 10:11:59.179Z, last_run_at: 10:12:04.185Z}` | PROVEN (owner report) |
| A2 | run | stand_in | `s1_spawn`, then the owner quit Desktop from the tray within about 2 s; the file read from WSL at 10:13:47Z = `{state: complete, pid: 20764, started_at: 10:13:15.136Z, last_run_at: 10:13:20.141Z}`; no Claude process was alive at read time | PROVEN (owner report); the exact quit time against 10:13:20 is UNVERIFIED |
| B1 | NOT RUN | none | Cowork is merged into chat on this account (Anthropic help article 16761823, "Claude Cowork and chat are one Claude"). There is no separate Cowork mode. The A legs ran in the merged experience. | NOT RUN |
| B2 | NOT RUN | none | As B1 | NOT RUN |
| C | NOT RUN | none | Optional; skipped by the owner | NOT RUN |

All dates are 2026-11-27 UTC. In A1, last_run_at is 5006 ms after started_at. In A2, last_run_at is
5005 ms after started_at. The hold of the stand-in is 5000 ms, so both children ran to their end.

## New surface fact

The local stdio server from `claude_desktop_config.json` appears in the merged chat as
`mcp__remote-devices__s1-probe__*`. The conversation runs in the cloud. It reaches local MCP servers
through the Desktop device bridge. Local tools work only while Desktop is open. Source: the owner
observation of 2026-11-27 and the memory note `project_cowork_chat_merged_surface_model.md`.

Consequence for the design: on a merged account, "Cowork" is not a separate host for the local MCP
server. The server always runs on the Desktop host, so the Desktop legs cover it. The addendum of
367-DESIGN.md (section 13) records this as a design change.

## Risks

- A separate Cowork sandbox (an account where the merge has not rolled out) stays UNVERIFIED. If a
  child dies there, the doctor counts of plan 367-10 (`catchup_state` 5, run_pid_dead) show the lost
  run, and the next trigger recovers (design section 12).
- A2: the quit time is UNVERIFIED. If the owner quit after 10:13:20, A2 proves that the child ended
  before the quit, not that it survived the quit. A1 still proves survival after the request ends.
  The doctor counts and the next trigger cover a lost run.
- Leg C (native Windows CLI Stop hook spawn through bash) is NOT RUN. The CLI hook spawn on native
  Windows stays UNVERIFIED. Leg C is not part of design S1.

## Clean-up

Done. The owner approved the removal. The session jsagi-42 removed the `s1-probe` entry from the
Desktop config and kept the backup `claude_desktop_config.json.bak-367s1`.
