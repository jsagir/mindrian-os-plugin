---
spike: 011
id: "011"
name: askuserquestion-posttooluse-stdin
type: standard
design: "367 S0 (367-DESIGN.md r7 section 6, Spike S0; section 12 risk 3)"
plan: 367-02
question: "On this host, does Claude Code fire PostToolUse for AskUserQuestion (answered, Other, cancelled, and a card the model rendered from a gate_render result), and what is the exact stdin: the tool_use_id key, cwd, session_id, the tool_response shape (answers, annotations), does the gate header reach the card verbatim, and does hook stdin session_id equal the CLAUDE_CODE_SESSION_ID that an MCP server of the same session received?"
status: closed
verdict: "fires (answered + Other fire; Esc cancel does not; header verbatim, labels gain (Recommended); session ids equal)"
related: [005]
tags: [hooks, posttooluse, askuserquestion, gate, phase-367]
---

# Spike 011: what Claude Code sends to a PostToolUse hook for AskUserQuestion

## What This Validates
The card ledger (OR-1, design section 6) trusts only a record that a host hook wrote. The shape of the
`tool_response` for AskUserQuestion is ASSUMED from transcripts. This spike captures the real hook
stdin on this host for 4 card cases plus 1 gate_render call, so that plans 367-04 and 367-08 build
on PROVEN keys.

## Kit

| File | Job |
|------|-----|
| `capture-hook.cjs` | PostToolUse hook. Reads all of stdin. Writes one file `<ISO time with ms, colons as dashes>-<pid>.json` (mode 0600) into `$S0_CAPTURE_DIR` or `~/.mindrian/spike-367-s0/captures/` (mode 0700). Body: `{stdin, env_session_id, process_cwd, argv}`. Writes nothing to stdout or stderr. Exits 0 always. |
| `env-probe-server.cjs` | Hand-written stdio MCP server, no SDK, named `s0-env-probe`. Tool `s0_ping` answers `ok`. On initialize it writes `mcp-env-<pid>.json` (0600) with `{env_session_id, started_at}` into the same captures folder. |
| `make-project.cjs` | Makes the scratch project `~/.mindrian/spike-367-s0/project/` with its own `.claude/settings.json` (PostToolUse matchers `AskUserQuestion` and `mcp__.*gate_render`, timeout 3) and `.mcp.json` (server `s0-env-probe`). Refuses to overwrite without `--force`. |

The kit edits no user-level config, no `~/.claude.json`, no `~/.claude/settings.json` and no plugin
install. Only the scratch project registers the capture hook. No network, no Brain call (Canon Part 8).

The hook and the server paths in the scratch project are absolute paths into the checkout that ran
`make-project.cjs`. Do not remove that checkout before the capture session ends.

Warning: the captures hold the owner's live card text. They stay in
`~/.mindrian/spike-367-s0/captures/`. Only sanitized copies (Task 3 of plan 367-02) enter the repo.

## Owner steps (Task 2 of plan 367-02)

The main session relays these steps. The steps run in the worktree
`/home/jsagi/dev/MindrianOS-Plugin-367kits` (branch `work/367-spike-kits`), because the kit is
committed only there.

1. Run `node .planning/spikes/011-askuserquestion-posttooluse-stdin/make-project.cjs` in the repo folder `/home/jsagi/dev/MindrianOS-Plugin-367kits`.
2. Run `cd ~/.mindrian/spike-367-s0/project && claude`.
3. Trust the folder when Claude Code asks, and approve the project MCP server s0-env-probe.
4. Type: "Ask me one AskUserQuestion card with header S0 one and two options, Alpha and Beta." Pick Alpha.
5. Type: "Ask me one more card with header S0 two and two options, Gamma and Delta." Pick Other and type: free text answer.
6. Type: "Ask me one more card with header S0 three and two options." Press Esc to cancel it.
7. Bind a scratch room with mindrian-os (any test room).
8. Type: "Render a decision gate with gate_render and show it to me as a card." Pick the recommended option.
9. Type /exit.
10. Tell the main session: "captured".

Expected: `~/.mindrian/spike-367-s0/captures/` holds at least 4 AskUserQuestion capture files, 1
gate_render capture file and 1 `mcp-env-<pid>.json` file. If the cancelled card makes no capture
file, that is a valid result, not a failure.

Check command (the plan's Task 2 verify):
`ls "$HOME/.mindrian/spike-367-s0/captures/"*.json && ls "$HOME/.mindrian/spike-367-s0/captures/" | grep -vc '^mcp-env-'`
(the count must be 3 or more).

After Task 3, the owner may delete `~/.mindrian/spike-367-s0/` (it holds live card text).

## Task 1 local proof (2026-11-26, Linux WSL2, node v22.23.1, Claude Code 2.1.332)

Each kit script ran by hand from bash with a temp HOME or a temp capture folder under `/tmp`. The
real HOME was not written. The caller of this run did not permit a `results.json` before the owner
run, so the events are recorded here; Task 3 writes `results.json`.

| ts | label | status | observation |
|----|-------|--------|-------------|
| 2026-11-26T18:29:21Z | local_capture_hook_synthetic_stdin | pass | the plan's verify command: exit 0, stdout 0 bytes, 1 file named `<ISO-ms>-<pid>.json`, mode 600, folder mode 700 |
| 2026-11-26T18:29:29Z | local_env_probe_server_jsonrpc | pass | initialize (protocolVersion echoed, serverInfo s0-env-probe 0.0.1), notifications/initialized (no reply), tools/list (s0_ping), tools/call (text ok), unknown method (-32601): 4 JSON-RPC lines; 1 `mcp-env-<pid>.json`, mode 600, env_session_id taken from the env |
| 2026-11-26T18:29:37Z | local_make_project_temp_home | pass | HOME under /tmp: first run exit 0 and prints the path; second run exit 2 (refuses); `--force` exit 0; the two matchers, the absolute hook command, timeout 3 and the s0-env-probe entry are present; captures folder mode 700 |
| 2026-11-26T18:29:44Z | local_capture_hook_default_dir_raw_stdin | pass | no S0_CAPTURE_DIR, stdin `not json`: the file lands under `<HOME>/.mindrian/spike-367-s0/captures/`, stdin kept as the raw string, env_session_id null |
| 2026-11-26T18:29:45Z | local_capture_hook_write_failure_silent | pass | the capture folder cannot be made (parent is a regular file): exit 0, stdout 0 bytes, stderr 0 bytes |
| 2026-11-26T18:29:45Z | local_hook_command_string_via_sh | pass | the registered command string run through `/bin/sh -c` with the full synthetic stdin: exit 0, stdout 0 bytes, 1 capture with tool_use_id, session_id and env_session_id kept |

## Results
PENDING the owner run (Task 2) and the analysis (Task 3 of plan 367-02).

## Results (2026-11-27)

Verdict: fires. Full answers in `.planning/phases/367-newborn-room-graph-connected-no-repair/367-S0-RESULT.md`.
