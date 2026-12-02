---
kind: goldfish report
phase: 402
round: 1
role: codebase details
target: 402-DESIGN.md r1
date: 2026-11-27
result: 1 Blocker, 5 Majors, 5 Minors
---

# 402 Goldfish round 1: codebase details

## Blocker

**B1. Section 7.2, slice 2, G6, file table row for scripts/session-start.**
- Claim: the session-start text has no hard character cap. The design adds a new `SESSION_START_MAX_CHARS = 9000`, a drop order (menu, nudges, room table rows), a "Brief shortened" line, and protected doctrine, binding and PENDING TENSION blocks. RESEARCH section 9 says that a grep for 10000 found 0 hits.
- Code: the cap already exists. lib/core/session-context-envelope.cjs:48 sets `CLAUDE_CODE_INLINE_LIMIT = 10000`; :50 sets `DEFAULT_BUDGET_CHARS = 9000`; :68-94 holds `BLOCK_POLICY` (a rank per block, required and optional blocks); :284-368 holds `assembleContext` (drops optional blocks by rank, writes a Pointers block, hard-cuts the required blocks at :344-357). scripts/session-start:1872 calls this module. The bash fallback at :1917-1922 cuts at 8,500 characters. tests/test-k1u-session-start-envelope.cjs:339-350 already asserts at most 9,000 characters on a large fixture. The grep missed the cap because the cap is in the module and not in the bash file.
- Code: the protected blocks the design names do not match the code. No PENDING TENSION block exists (the ctx_mark ids are at scripts/session-start:515-1733). There is no "binding" block id. The code's drop order is the rank order of BLOCK_POLICY.
- Fix: rewrite slice 2 as a check of the existing module. Mark F2 as met by quick 261013-k1u. Name test-k1u as the guard. Add only the missing parts, for example AC2.5 on the coordinator.

## Major

**M1. Section 6, G3, AC6.2, sections 9 and 10. The tool count does not stay at 76.** 405-DESIGN.md:239 and R27 at :414 add 3 tools (`framework_play`, plus the app-only tools `gate_click` and `player_step`). The count goes from 76 to 79, GOVERNED to 70 and PURE_READ to 9. OR-9 puts the 405 foundation before Group B, so AC6.2 goes red when it is run. Fix: pin the counts as "the 405 AFTER values, with no 402 delta". State whether `gate_click` and `player_step` are marked hot or left unmarked.

**M2. Section 7.1 and AC1.1. These tests go red and the design does not name them.** Removing `continue: false` and `systemMessage` breaks: tests/test-ga4-card-fire-interceptor.cjs:187-190, :207-210; tests/test-ga4-card-fire-e2e-179.cjs:121, :132-133, :537, :576; tests/test-359-declared-arm.cjs:543. The new `reason` text is a model instruction; scripts/check-card-fire.cjs:862-865 records rule CR-06: the host shows `reason` to the user as "Stop hook error: <reason>", so the text must be calm and safe for a person to read. Fix: list these tests in the slice 1 gates, with the new expected envelope. Keep `reason` safe under CR-06.

**M3. Section 7.1, signal order. Existing modules are not reused.** lib/core/card-fire-sidechannel.cjs:92 already has `TURN_FRESH_MS` (2 min), and `readReachedGates` is at :363. lib/core/fork-declaration.cjs is already the declared arm (scripts/check-card-fire.cjs:163, :578-605). The live backstop detects ASCII-box glyphs (:42-44), not "Your call:". If the backstop blocks "only on a literal fork line", tests/test-209-backstop-tuning.cjs and tests/test-238-card-fire-corpus.cjs may also go red (GUESS; asserts not read). Fix: name both modules as the reuse base. State whether the ASCII-box detection is kept or removed, and list the tests that move.

**M4. Section 7.1, 400.3-09. Setting 75 attempts can break the fence test.** scripts/check-card-fire.cjs:968-975 records that 50 attempts gave 2 to 3 fence exhaustions in a 20 by 10 contention run; 300 attempts gave 0. tests/test-238-retry-counter-fence.cjs:205-211 asserts an exact count of 200. With 75 attempts the test can go flaky or red (GUESS; nobody has measured 75). Fix: add test-238-retry-counter-fence to the AC1.5 gates and measure 75 attempts with 20 runs before the value is fixed.

**M5. Sections 3.1 and 4, AC4.1. The two budgets disagree.** The hot budget is 36,000 B, about 9,000 tokens. lib/core/doctor/mcp-surface-module.cjs:89 sets `TOTAL_SURFACE_TOKEN_BUDGET = 8000`; the estimate counts name, description and schema (:230-245) and adds the mindrian-brain tools (:325-326). The hot 23 come to (31,383 + 266) / 4 = 7,913 tokens, 87 tokens of headroom for mindrian-os alone. With the eager Brain entry the total is over 8,000 (Brain figure about 495 tokens, CITED from data/capability-ledger.json:229). The eager WARN fires on day 1, or after the first hot addition. Fix: state which servers count as "eager", and make the two budgets agree.

## Minor

- **N1. Section 7.2.** The coordinator does not have "its own 10,000 cap". scripts/sessionstart-coordinator.cjs:50 sets `BUDGET_CHARS = 2000`, through lib/sessionstart/budget-compressor.cjs. Correct the text, and reuse the compressor for the merged entry of slice 10.
- **N2. Section 5.3, rollback R-A.** tests/test-114-mcp-alwaysload.sh:19 has an inline check `s.alwaysLoad !== true` and no constant. Remove that sentence, or add the constant in slice 5.
- **N3. Sections 3.3 and 9.** scripts/mindrian-mcp-server.cjs:278-281: `createServer` runs once per HTTP request on the flag-OFF branch, so `installLoadMarks` reads the data file on each request. Read and cache the file at module scope.
- **N4. Section 8, slices 8 to 10.** The merged dispatcher row has no timeout. The 6 Write hooks have separate 5 s rows (hooks/hooks.json:262-320), and tests/test-261029-qef-hook-timeouts.cjs pins one row for each command (for example :125). State the timeout of the merged row and the per-check deadline sum.
- **N5. RESEARCH section 6 and design 3.3.** `createServer` starts at :223; :232 is `new McpServer`.

## Checked and correct

- All 23 hot tools exist (tool-router.cjs: room_state :1030, room_graph :1316, orchestration :2012, room_bind :2271; the others under lib/mcp/tools/*.cjs; app-views.cjs:326 registers room-dashboard).
- `registerAppTool` takes `Pick<McpServer,'registerTool'>`, so the wrapper also covers the 3 app views.
- These lines match: H1 has 13 names (runtime-instructions.cjs:35-37); .mcp.json:6; hooks.json:160-162, :208, :219, :332, :342; session-start:135; on-stop:56, :344, :353; capability-ledger.json:225-232; capability-ledger-module.cjs:20, :44; jev-devtime-client.cjs:481; intent-classifier.cjs:3812-3833; test-384-s7:175; test-127:102-106.

## Report fields

- STATUS: DONE
- VERIFIED: files read and cited lines grepped; each finding cites file:line seen by the reviewer.
- UNVERIFIED: no test was run. Three findings rest on GUESS: the test-209 and test-238-corpus asserts (M3), the result of 75 attempts (M4), the Brain token figure (M5). How the mos-desktop copy builds .mcp.json against CONTEXT contract 5 was not confirmed.
- RISKS: slice 2 as written builds a second session-start cap in parallel with lib/core/session-context-envelope.cjs and breaks test-k1u. Slice 1 breaks at least 3 card-fire test files that the design does not name. AC6.2 fails after the 405 foundation merge.
- NEXT: fix B1 in DESIGN r2 (slice 2 becomes a check of session-context-envelope.cjs), then resolve M1 to M5.
