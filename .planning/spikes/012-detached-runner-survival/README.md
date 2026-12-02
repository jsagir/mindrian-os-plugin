---
spike: 012
id: "012"
name: detached-runner-survival
type: standard
design: "367 S1 (367-DESIGN.md r7 section 6, Spike S1; section 5.3 spawn rule; section 12 risk 4)"
plan: 367-07
question: "When an MCP server spawns the catch-up runner with the design 5.3 spawn rule (process.execPath, env process.env, detached true, stdio ignore, windowsHide true, child.on('error'), unref) and the request ends or the window closes, does the child reach its final status on a Windows Claude Desktop host and in Cowork? If not, slice c uses the worker_threads fallback."
status: closed
verdict: detached
related: [011]
tags: [mcp, spawn, detached, windows, desktop, cowork, phase-367]
---

# Spike 012: does a detached runner child survive the end of the request and the window?

## What This Validates
The MCP wrapper of plan 367-11 spawns the catch-up runner after a governed tool call. On native
Windows and in the Cowork sandbox the host may kill the process tree of the server. A lost child
loses nothing (the next trigger catches up), but a child that never survives means Desktop and
Cowork never catch up. The declared fallback is a `worker_threads` runner inside the server.

## Kit

| File | Job |
|------|-----|
| `stand-in-child.cjs` | `node stand-in-child.cjs <statusFile> <holdMs>`: writes state `running`, sleeps, writes state `complete` with `last_run_at`. Same file name and state words as the real runner. No room.db, no lib/core module. |
| `probe-server.cjs` | Hand-written stdio MCP server, no SDK, named `s1-probe`. Tool `s1_spawn {room?}` spawns the child with exactly the design 5.3 options and returns at once `{pid, mode, status_file, spawned_at}`. Tool `s1_status {room?}` returns the status file content or `absent`. Mode `runner` needs `S1_PLUGIN_ROOT` (a checkout with `scripts/graph-catchup.cjs`) and a test room with `.room-root` and `.mindrian/room.db`; else mode `stand_in` on the scratch folder `~/.mindrian/spike-367-s1/room` (its old status file is removed before each spawn). |
| `local-leg.cjs` | The Linux local leg. Runs both modes, kills the server with SIGKILL right after the `s1_spawn` reply, waits 8 s, reads the status file. Temp HOME only. Prints the events as JSON on stdout. |

The kit edits no Claude Desktop config, no `~/.claude.json` and no plugin install. The owner adds and
removes the probe entry by hand (steps below). No network, no Brain call (Canon Part 8).

Survival depends on the spawn options and on how the host ends the process tree of the server, not on
the code of the child. So the stand-in answers the question on a host that has only the installed
plugin. The `s1_spawn` reply names the mode that ran.

## Owner steps (Task 2 of plan 367-07)

The main session relays these steps. The kit is committed only on branch `work/367-spike-kits` in the
worktree `/home/jsagi/dev/MindrianOS-Plugin-367kits`.

For each leg, report one line: the leg id (A1, A2, B1, B2, C), `run` or `NOT RUN` with the reason, and
the status content 10 s after the spawn. Expected for a surviving child: `state` is `complete` and
`last_run_at` is about 5 s after `started_at`. A `running` state that never changes, or `absent`,
means the child did not survive.

### Preparation on the Windows host

1. Copy `probe-server.cjs` and `stand-in-child.cjs` from `.planning/spikes/012-detached-runner-survival/` to the folder `C:\mos-spike-012\` on the Windows host. When the Windows host is this WSL machine, run `mkdir -p /mnt/c/mos-spike-012 && cp /home/jsagi/dev/MindrianOS-Plugin-367kits/.planning/spikes/012-detached-runner-survival/probe-server.cjs /home/jsagi/dev/MindrianOS-Plugin-367kits/.planning/spikes/012-detached-runner-survival/stand-in-child.cjs /mnt/c/mos-spike-012/`.
2. In a Windows Command Prompt, run `where node`. Write down the first path (for example `C:\Program Files\nodejs\node.exe`).
3. In Claude Desktop, open Settings, then Developer, then Edit Config. This opens `claude_desktop_config.json`.
4. Add this entry inside `"mcpServers"` (create `"mcpServers": {}` when it is not there). Use the node path from step 2 with forward slashes. Save the file.

```json
"s1-probe": {
  "command": "C:/Program Files/nodejs/node.exe",
  "args": ["C:/mos-spike-012/probe-server.cjs"]
}
```

5. Quit Claude Desktop from the tray icon (right-click, Quit). Open Claude Desktop again.
6. In a new chat, type: "List the tools of the s1-probe server." Expected: `s1_spawn` and `s1_status`. If they are not there, stop and report "A setup failed" with the error text from Settings, Developer.

### Leg A1: Windows Claude Desktop, the request ends

7. In a new chat, type: "Call the s1_spawn tool of s1-probe with no arguments and show me the reply." Write down `mode`, `pid` and `spawned_at`.
8. Wait 10 s.
9. Type: "Call the s1_status tool of s1-probe with no arguments and show me the reply." Report it as line A1.

### Leg A2: Windows Claude Desktop, the window closes

10. Type: "Call the s1_spawn tool of s1-probe with no arguments and show me the reply."
11. Within 2 s of the reply, quit Claude Desktop from the tray icon (right-click, Quit). Do not only close the window.
12. Wait 10 s.
13. Open `%USERPROFILE%\.mindrian\spike-367-s1\room\.mindrian\graph-catchup.json` in Notepad. Report its content as line A2. If the file is not there, report `absent`.
14. Open Claude Desktop again. Do not call s1_spawn before step 13 is done, because s1_spawn removes the old status file.

### Leg B: Cowork

15. Open a Cowork task in Claude Desktop. Type: "List the tools of the s1-probe server."
16. If Cowork cannot use the s1-probe server, report "B1 NOT RUN" and "B2 NOT RUN" with the reason (for example: Cowork does not load local MCP servers). Go to step 23.
17. Leg B1: type "Call the s1_spawn tool of s1-probe with no arguments and show me the reply." Let the task end.
18. Wait 10 s. Type "Call the s1_status tool of s1-probe with no arguments and show me the reply." Report it as line B1.
19. Leg B2: type "Call the s1_spawn tool of s1-probe with no arguments and show me the reply."
20. Within 2 s of the reply, close the Cowork window, or quit Claude Desktop from the tray when Cowork has no window of its own.
21. Wait 10 s. Open Claude Desktop and the Cowork task again.
22. Type "Call the s1_status tool of s1-probe with no arguments and show me the reply." Report it as line B2. If s1-probe does not answer, report the error text.

### Leg C (optional): Windows Claude Code CLI, a Stop hook spawn through bash

23. Skip leg C when native Windows Claude Code CLI is not installed. Report "C NOT RUN" with the reason.
24. Make the folder `C:\mos-spike-012\cli-project\.claude\`.
25. Write the file `C:\mos-spike-012\cli-project\.claude\settings.json` with this content:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "( node \"C:/mos-spike-012/stand-in-child.cjs\" \"C:/mos-spike-012/leg-c-status.json\" 5000 || true ) </dev/null >/dev/null 2>&1 &",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

26. Delete `C:\mos-spike-012\leg-c-status.json` when it is there.
27. In PowerShell, run `cd C:\mos-spike-012\cli-project; claude`. Trust the folder when Claude Code asks.
28. Type: "Say hello." Wait until the reply ends.
29. Wait 10 s. Open `C:\mos-spike-012\leg-c-status.json` in Notepad. Report its content as line C, or `absent`.
30. Type /exit.

### Clean-up

31. In Claude Desktop, open Settings, then Developer, then Edit Config. Remove the `"s1-probe"` entry. Save the file.
32. Quit Claude Desktop from the tray icon and open it again.
33. Delete the folders `C:\mos-spike-012\` and `%USERPROFILE%\.mindrian\spike-367-s1\`.
34. Send the leg lines (A1, A2, B1, B2, C) to the main session.

## Task 1 local leg (2026-11-26, Linux WSL2 6.18.33.2, node v22.23.1)

Command: `node .planning/spikes/012-detached-runner-survival/local-leg.cjs`. Temp HOME and
MINDRIAN_ROOMS_HOME under `/tmp`. Runner mode used the real `scripts/graph-catchup.cjs` of this
checkout (plan 367-05) on a fixture room born through `lib/core/navigation/room-birth.cjs` by a temp
script outside the kit folder. The server was killed with SIGKILL right after the `s1_spawn` reply.
The caller of this run did not permit a `results.json` before the owner run, so the events are
recorded here; Task 3 of plan 367-07 wrote `results.json` (with a third local run of 2026-11-27).

| run | label | status | observation |
|-----|-------|--------|-------------|
| 1 | local_runner_fixture_room_birth | pass | birthRoom ok; `.room-root` and `.mindrian/room.db` present |
| 1 | local_runner_spawn_reply | pass | mode runner; reply in 34 ms |
| 1 | local_runner_survives_server_sigkill | pass | state `running` 150 ms after the kill; child alive after the kill; final `complete`; hold 5074 ms; last_run_at 5136 ms after the kill |
| 1 | local_stand_in_spawn_reply | pass | mode stand_in (S1_PLUGIN_ROOT unset); reply in 31 ms |
| 1 | local_stand_in_survives_server_sigkill | pass | state `running` at the kill; child alive; final `complete`; hold 5006 ms; last_run_at 5022 ms after the kill |
| 2 | local_runner_survives_server_sigkill | pass | final `complete`; hold 5071 ms; last_run_at 5129 ms after the kill |
| 2 | local_stand_in_survives_server_sigkill | pass | final `complete`; hold 5006 ms; last_run_at 5033 ms after the kill |

Run 2 repeats run 1 (all 5 events pass in both runs); the timings moved by less than 10 ms.
The Linux leg proves the spawn rule on Linux only. It says nothing about the Windows Desktop host or
Cowork; legs A and B decide the verdict.

## Results

Verdict: `detached` (2026-11-27). Legs A1 and A2 passed on the owner Windows host (Claude Desktop,
merged chat, mode stand_in). Legs B1 and B2 NOT RUN: Cowork is merged into chat on this account
(Anthropic help article 16761823), so there is no separate Cowork mode. Leg C NOT RUN (optional,
skipped by the owner). The probe entry was removed from the Desktop config (backup
`claude_desktop_config.json.bak-367s1`). Events: `results.json`. Record and risks:
`.planning/phases/367-newborn-room-graph-connected-no-repair/367-S1-RESULT.md`.

The local probe server appears in the merged chat as `mcp__remote-devices__s1-probe__*`: the cloud
conversation reaches the local MCP server through the Desktop device bridge, and local tools work only
while Desktop is open.
