---
kind: goldfish report
phase: 402
round: 1
role: architecture and design critic
target: 402-DESIGN.md r1
date: 2026-11-27
result: 1 Blocker, 4 Majors, 8 Minors
---

# 402 Goldfish round 1: design

## Blocker

**B1. Sections 1 (G3), 3.2, 8 (AC3.8, AC6.2) and 10: the design ignores the 3 new tools that 405 adds.**
- Problem: 405 adds 3 tools: `framework_play`, plus the app-only tools `gate_click` and `player_step`. The count goes from 76 to 79. OR-9 puts 405 slices 12 to 14 in the 405 foundation, and 402 group B waits for that foundation. So when slices 3 to 6 are built: the pins "76 / 73 unchanged" are false; the data file does not exist yet when 405 slice 13 runs, so slice 13 cannot add the `framework_play` row "with no 402 edit"; no rule classifies the app-only tools; no test proves that a view can call an app-only tool that the host defers.
- Evidence: 405-DESIGN.md:239 (79, GOVERNED 70, PURE_READ 9); :368 (AC13.5); :347 (order); :414 (R27). 402-DESIGN.md:24, :95, :244, :247, :292.
- Fix: base G3, AC3.8 and AC6.2 on the count measured when group B starts. Make slice 3 put `framework_play` in the file. Add a rule (H5) for app-only tools: mark them hot, or keep them deferred only after the SP6b leg passes with deferral on.

## Major

**M1. Section 7 and slices 8 to 10: merging the hooks changes timing, and the design does not measure or limit that.**
- Problem: today each hook row is its own process, and the host runs the hooks of one event in parallel (host behaviour, CITED from memory, not re-read). The 400.5 dispatcher runs checks in a fixed order, so wall time becomes the sum of the checks. The checks use synchronous `node:sqlite`, and a per-check deadline inside one Node process cannot stop synchronous work (AC8.4). If the host kills the merged row at its timeout, the output and any block from every check in it is lost. The design gives no timeout for the merged rows; today's timeouts are 40, 5, 3, 3, 5 and 8 s on SessionStart and 6 x 5 s on Write. AC8.6 and AC10.5 count processes only; only AC9.5 checks wall time.
- Evidence: hooks/hooks.json:41-107 and :252-317; 402-DESIGN.md:217 and slices 8 and 10.
- Fix: state the timeout of each merged row. Run the checks at the same time, or run a heavy synchronous check in its own child process. Add a p95 wall-time AC per event: no higher than the base census.

**M2. Section 4.1 and slice 4: the version floor check reads the wrong Claude Code.**
- Problem: the floor check runs `claude --version` from PATH. The Desktop Code tab uses its own bundled 2.1.330, so in the Code tab the doctor can read an older or missing CLI. The server already receives the real host version in `clientInfo` at initialize.
- Evidence: lib/core/doctor/capability-ledger-module.cjs:76-87; scripts/mindrian-mcp-server.cjs:246-247; 402-DESIGN.md:127-129.
- Fix: compare the floor with the `clientInfo` version that the server records. Use `claude --version` only as a fallback.

**M3. Section 4.2 and AC5.5: the cold-start test may not test the real risk.**
- Problem: the leg uses `claude -p`. Non-interactive mode may wait for MCP servers before the first request (UNVERIFIED). AC5.5 can then pass while the interactive window stays open. The mindrian-brain entry still delays startup by up to 5 s, which can also hide the window.
- Fix: run the leg in an interactive session and once in the Code tab. Record the time until the tools exist.

**M4. Section 3.3 and AC3.9: a missing data file silently breaks the loop on every surface.**
- Problem: after the flip, a missing data file gives 0 marks. Every tool is then deferred, including the instruction-named loop tools that H1 says must be up front. The only signal is 1 stderr line. The `.mcpb` and mos-desktop payloads must include the file, but section 10 only leaves a "note for the 405 planner" (402-DESIGN.md:100, :294).
- Fix: ship the list as a required `.cjs` module, so the require graph and the payload scan include it. Make doctor and `verify-release --mcpb` fail when the wire shows 0 marks while the server-level key is absent.

## Minor

- m1. Section 5.2, SP9-b: the Desktop Code tab does not take CLI flags such as `--plugin-dir` (UNVERIFIED). Load the probe through a local marketplace or a project `.mcp.json`.
- m2. AC5.6: the Code tab counts are fixed at 23 / 53. surface-detect.cjs:65-74 can give the CLI surface (73 tools, no room-dashboard) there, depending on 405 SP5a. Derive the expected counts from the SP5a verdict.
- m3. Section 4, slice 5: "remove line 6" breaks once 405 slice 10 adds the theo-context entry. Name the key, not the line.
- m4. Section 7.1: the stale-entry rule names no turn key. Stop stdin gives only session_id, transcript_path and stop_hook_active (check-card-fire.cjs:27). Name the key, for example the uuid of the last user message in the transcript.
- m5. AC7.1: the test runs every hook, including npm-reconcile (150 s, npm) and the agentshield scan. Add hermetic seams or a skip list with reasons.
- m6. AC8.3: the merged PostToolUse context shares one 10,000-character cap, but only SessionStart has a cap assert (AC10.3). Add the cap assert to AC8.3.
- m7. Section 3.3: on the HTTP flag-OFF branch the server is built per request (scripts/mindrian-mcp-server.cjs:278-298), so `installLoadMarks` would read the file each time. Read it once per process.
- m8. Section 4.3: it is not checked whether a subagent can reach a deferred mindrian-os tool. Add one LIVE subagent call to slice 5.

## Report fields

- STATUS: DONE
- VERIFIED: ext-apps `registerAppTool` takes `Pick<McpServer,"registerTool">` (ext-apps dist/src/server/index.d.ts:201), so a `registerTool` wrapper also sees the app-view tools; gate_answer, gate_render and chain_run share one `gateApp.TOOL_META` object (lib/mcp/tools/gate.cjs:1415, :1615; lib/mcp/tools/chain.cjs:949) and the `Object.assign({}, ...)` form does not change it; `createServer` at scripts/mindrian-mcp-server.cjs:232-290, `registerRouterTools` at :256; `.mcp.json:6` and `:11` hold `alwaysLoad: true`; lib/mcp/runtime-instructions.cjs:35-39 names 13 tools (the H1 set); scripts/check-card-fire.cjs:876 has `continue: false`, :976 sets 300 attempts, `stop_hook_active` appears only in a comment (:27); hooks.json timeouts and the one `async: true` row read as stated; no test pins hooks.json line numbers 208 or 332.
- UNVERIFIED: that the host runs the hooks of one event in parallel; how `claude -p` waits for MCP servers; whether the Desktop Code tab accepts `--plugin-dir`; whether a view can call a deferred app-only tool; subagent access to deferred tools; no test suite was run.
- RISKS: AC6.2 and AC3.8 fail as written once 405 slices 12 to 14 merge. A merged Write row can slow every write or drop every check's output on a timeout. A packaging miss can defer the loop tools on every surface with no visible signal.
- NEXT: resolve B1 and M1 to M4 in 402-DESIGN r2.
