---
phase: 402
kind: binding addendum to a build plan
date: 2026-11-27
binds: /home/jsagi/dev/MindrianOS-Plugin-402small/.planning/quick/261127-k4f-cardfire-and-start-cap/261127-k4f-PLAN.md (quick 261127-k4f, branch work/402-cardfire-startcap)
source_of_rules: 402-DESIGN.md r3.1 (section 7.1 rules K4-R1 to K4-R6, section 7.2, the slice 1 row AC1.1 to AC1.8, section 15) and 402-CODEX-REVIEW.md (M1, M2, M3)
facts: 402-RESEARCH.md section 15 (cited here as R15)
---

# Addendum to plan 261127-k4f (K4 card-fire fix, F2 cap check)

Read this file before the plan. Where the plan and this file differ, this file is the rule. Where this file is silent, the plan is the rule. Lines of code are read at f08c932a4; the fix files have the same bytes at acb4de477 (R15 item 1).

The protocol /home/jsagi/.claude/protocols/agent-interaction-protocol.md applies. The executor asks no question to a person. It returns `NEEDS_HUMAN: <one question>` and stops that branch of work.

## 1. The two fixed strings and the lock value

| Name | Value | Where |
|---|---|---|
| `CARD_FIRE_BLOCK_REASON` | `rendering your choices as a selectable card` (43 characters) | export of scripts/check-card-fire.cjs; the same text as a literal at scripts/on-stop:119 |
| `CARD_FIRE_BLOCK_SYSTEM_MESSAGE` | `Re-rendering your choices as a selectable card...` (unchanged text) | export of scripts/check-card-fire.cjs |
| `RETRY_LOCK_MAX_ATTEMPTS` | 75 (fallback 50; see change 19) | scripts/check-card-fire.cjs:976 |

The route 2 `systemMessage` "A pending decision needs your input." (scripts/on-stop:121) stays.

## 2. Decisions on the open points of the plan

### P3 (one forced block for each gate record): NOT BUILT as a flag. The rule holds through K4-R4

- Decision: do not add `markReachedGatesForced`, `dropForcedReachedGates`, `markReachedGatesForcedForVerdict` or `dropForcedReachedGatesForStop`. Do not change lib/core/card-fire-sidechannel.cjs.
- What gives the rule: K4-R4. The host sets `stop_hook_active: true` on the Stop that follows a block. That Stop is a terminal pass that clears both counters and consumes the gate records (`consumeReachedGatesForVerdict`, scripts/check-card-fire.cjs:1417-1431). So 1 gate record forces 1 block in 1 chain of continued Stops, and then the record is gone.
- Reason 1: the host record of the plan (1 gate, 3 blocks on 3 user turns) came from `continue: false`. No continued Stop came, so the record was never consumed. With K4-R1 the turn continues and the next Stop consumes it. The flag covers a case that K4-R1 plus K4-R4 remove.
- Reason 2: the flag is a new state in the side file, 2 new exports, 2 wrappers and 2 mirror calls in scripts/replay-card-fire.cjs. Design r3.1 says "reuse, no new detector" and "slice 1 adds no turn key". Codex m2 accepted the consume of K4-R4.
- Reason 3: the plan drops the forced records when the key is `true` or `false`. A drop on `false` removes a record on a new user turn with no check. K4-R4 acts only on `true`.
- Left open (recorded, not built): a person stops the continued turn before its Stop arrives and types again inside 2 min (`TURN_FRESH_MS`, lib/core/card-fire-sidechannel.cjs:92). Then the record can block 1 more time. This is the present behaviour. Leg X1 pins it. `MAX_FORCE_RETRIES` (3) and `MAX_SESSION_INTERCEPTS` (12) bound it. Write it as an open item in the SUMMARY.

### Task 3 scope: TEST ONLY. No change to scripts/session-start

- Verified in code: the cap is built. lib/core/session-context-envelope.cjs has `DEFAULT_BUDGET_CHARS = 9000` and `CLAUDE_CODE_INLINE_LIMIT = 10000`; scripts/session-start calls it (:1871-1872). The bash fallback cuts at 8,500 (:1917-1922), under the cap.
- The 3 fallback gaps of the plan are real (R15 item 13): the cut `${context:0:8500}` (:1918) can split a multi-byte character in a C locale; the fallback saves no full file; its note names no file (:1919-1921).
- They are not a cap defect. The fallback runs only when the node encoder gives no output or when `MINDRIAN_SESSION_CONTEXT_FALLBACK=1` is set (:1871-1877). The plan measured 5,500 characters on that route. Acceptance AC2.1 to AC2.3 of design 7.2 ask for a check, and 7.2 says "no change to scripts/session-start or the module".
- A change of scripts/session-start also moves the sha pin of tests/test-359-prose-budget.cjs and touches a file that Phase 405 slice 2 changes (405 AC2.8). The gain does not pay for that in a fix of the card-fire block.
- Decision: Task 3 writes tests/test-402-session-start-cap.cjs only. The 3 gaps go to the SUMMARY as open item "F2 fallback gaps" with the measured facts. See changes 23 to 25.

## 3. Preflight (before the first edit)

1. Work only in /home/jsagi/dev/MindrianOS-Plugin-402small. `git branch --show-current` must print `work/402-cardfire-startcap`. `git rev-parse --short=9 HEAD` must print `d80d87c5b` (the plan commit; its parent is acb4de477). The plan text "HEAD prints acb4de477..." is replaced by this line (change 5).
2. `git status --short` must show no tracked change. If it shows one, stop and report.
3. The branch is 3 commits behind origin/main: 75826d3cd (pre-tag acceptance for 2.0.0-beta.95), 000c912c9 (release v2.0.0-beta.95), 88c8306e7 (bump to v2.0.0-beta.96). Do NOT rebase. Do NOT merge origin/main. Build on d80d87c5b.
   - Files of the 3 commits (9): .claude-plugin/plugin.json, CHANGELOG.md, data/harness-manifest.json, evals/icm/last-run.html, evals/icm/last-run.json, lib/core/doctor/class-s-eureka-smoke.cjs, npm-shrinkwrap.json, package.json, scripts/check-substrate.cjs.
   - Files of the fix or of its tests among them: 0 (R15 item 3).
   - Why no merge: no fix file moves; the baseline table of the plan was measured at acb4de477 and stays valid; a rebase rewrites the plan commit; the rule of this run is no merge and no stash.
   - For the session that integrates later (not the executor): after the merge, 3 baseline rows can move because of these commits: the manifest check (data/harness-manifest.json), the acceptance point `eureka-smoke-stack-ready` (class-s-eureka-smoke.cjs), and version pins. Run the gate runner again there. A CHANGELOG line for the fix is owed under 2.0.0-beta.96.
4. `ls node_modules >/dev/null` must pass. If the worktree has no node_modules, set `NODE_PATH=/home/jsagi/dev/MindrianOS-Plugin/node_modules` for every command, and state it in the SUMMARY.
5. Copy the live intercept log before any hook run (K4-R6): `cp ~/.mindrian/card-fire-intercepts.log "$SCRATCH/card-fire-intercepts.copy.log"`, where `SCRATCH` is a new temp folder outside the repo. This is the only access to ~/.mindrian in the whole run, and it is a read.
6. Run the grep of design 7.1 for other pins: `grep -rnE "continue\s*===?\s*false|continue,\s*false|\"continue\":\s*false" tests` and `grep -rn "stop-gate-relevant-unanswered\|pending decision needs" tests`. Expected hits today: tests/test-ga4-card-fire-e2e-179.cjs:121, :537, :576; tests/test-ga4-card-fire-interceptor.cjs:188; tests/test-359-declared-arm.cjs:543; tests/test-341-session-start-verify-hook.cjs:207 (not a card-fire assert; do not edit). A new hit is added to the test table and reported.

## 4. Baseline: the tests that are red before the work

Run each command once at d80d87c5b with a temp `MINDRIAN_HOME` (not the acceptance run). Write "before" and "after" in the SUMMARY. A red of this table that stays the same red is not a failure of the fix. A new red stops the work.

| Check | Red before the work | Source |
|---|---|---|
| `node tests/test-ga4-card-fire-e2e-179.cjs` | exit 1, stops at "(E2E-1) the envelope BLOCKS (decision:block)" | run again on 2026-11-27 at f08c932a4 (R15 item 4) |
| `node tests/test-card-fire-relevance-gate.cjs` | 6 passed, 5 failed | run again (R15 item 4) |
| `node tests/test-261029-qef-hook-timeouts.cjs` | 1 FAILED (A1 shape) | run again (R15 item 4) |
| `node scripts/build-harness-manifest.cjs --check` | exit 1, 2 STALE lines | plan table, not run again |
| `node scripts/doctor.cjs --acceptance` | 22 of 25; install-state, harness-policies (contract-parity-larry), eureka-smoke-stack-ready | plan table, not run again |
| `node tests/test-362-disposition.cjs` | 7 of 8 (D6) | plan table, not run again |
| `bash tests/run-all-179.sh`, `run-all-359.sh`, `run-all-362.sh` | 1 leg (179-08); FAIL=1 (FORK359-08); 2 legs | plan table, not run again |
| `node tests/test-359-prose-budget.cjs` | 16 passed, 2 failed | plan table, not run again |
| `node tests/test-384-s1-session-start.cjs` | 3 FAILED | plan table, not run again |

Green before the work, run again on 2026-11-27 (R15 item 4): test-ga4-card-fire-interceptor (27 assertions), test-359-declared-arm (20 of 20), test-238-retry-counter-fence (6 assertions), test-198-adapter-budget.test (15 of 15), test-209-primary-sidechannel (36 assertions), test-357-replay (12 of 12), test-359-replay (26 of 26).

## 5. Changes to the plan (26)

Each change: the place in the plan, the old text in short, and the new text.

### Frontmatter and context

1. `files_modified`. Old: holds lib/core/card-fire-sidechannel.cjs, scripts/session-start, tests/test-359-prose-budget.cjs. New: remove these 3. Add scripts/on-stop, tests/test-402-card-fire-lock-wait.cjs, tests/fixtures/402-card-fire/ (folder), tests/run-all-402.sh.
2. `must_haves.truths` line 1. Old: "a fixed instruction for the model in reason". New: "K4: a real fork with no card gives a Stop envelope with exactly the keys decision, reason, systemMessage; reason is the fixed descriptive phrase `CARD_FIRE_BLOCK_REASON` (not an instruction); there is no continue key, so the host continues the turn. The flag-on route of scripts/on-stop gives the same reason and no continue key."
3. `must_haves.truths` line 2. Old: "a side-file gate record forces 1 block at most; on a later Stop where the host reports stop_hook_active (true or false) that record does not block". New: "K4: a Stop with `stop_hook_active: true` is a terminal pass: pass form, both counters at 0, gate records consumed, log reason `stop-hook-active-pass`. So 1 gate record forces 1 block in 1 chain of continued Stops. `false` and a missing key keep the present route." Add 2 truths: "K4: with the retry-store lock held by another live process for the whole run, the hook ends within 4,000 ms on each of the 4 routes" and "K4: tests/test-238-retry-counter-fence.cjs, not edited, is exact in 20 of 20 runs".
4. `must_haves.artifacts` and `key_links`. Old: the entry for lib/core/card-fire-sidechannel.cjs with 2 exports; the 2 links to `dropForcedReachedGatesForStop` and `markReachedGatesForcedForVerdict`; the entry and the link for scripts/session-start. New: remove them. Add: artifact scripts/on-stop "contains `reason: 'rendering your choices as a selectable card'`"; artifact tests/test-402-card-fire-lock-wait.cjs "legs W0 to W4"; link "main() `stop_hook_active === true` to `consumeReachedGatesForVerdict(turn, verdict)`, pattern `stop-hook-active-pass`". The K4 artifact line for tests/test-402-card-fire-envelope.cjs lists the legs of change 9.
5. Hard rule 1. Old: HEAD must be acb4de4779ce.... New: preflight step 1 of this file (d80d87c5b).
6. Hard rule 4 (do not edit). Old: the list holds "the retry-store lock code (lines 893 to 1306, owned by 400.3 plan 09)" and "scripts/on-stop". New: 400.3-09 is folded into this fix (owner ruling OR-15). In the lock code, exactly these edits are allowed: the value at :976, the comment at :958-975, and 2 new export keys. In scripts/on-stop exactly lines :119 and :120 are edited. Add to the list: lib/core/card-fire-sidechannel.cjs, scripts/session-start, tests/test-238-retry-counter-fence.cjs, tests/test-238-retry-counter-fence.worker.cjs, tests/test-238-card-fire-corpus.cjs, tests/test-209-backstop-tuning.cjs, tests/test-359-prose-budget.cjs.
7. Planner decisions. P1, P2: kept. P3: replaced by section 2 of this file. P4: kept, and made narrower: only the boolean `true` changes the route. P5: kept (log field `stop_hook_active`: true, false or null). P6 (on-stop out of scope): reversed; the envelope of that route is in scope (Codex M1); its loop guard stays out of scope and gets test leg R1 (Codex M3).
8. Fixed strings. Old: the block reason of 171 characters that starts "Show the open choice from this turn as a selectable card: call AskUserQuestion...". New: section 1 of this file. Reason: the old text is over 80 characters, names a tool, and is an instruction to the model; the host shows `reason` to the person as "Stop hook error: <reason>" (CR-06, scripts/check-card-fire.cjs:849-865; design K4-R2 b, c, d). The 2 fallback notes of the plan are not used (Task 3 is test only).

### Task 1 (tests first)

9. The legs of tests/test-402-card-fire-envelope.cjs. Keep the output contract, the spawn rules and the fixture strings of the plan. New leg list (19 legs plus 2 for each replay fixture):
   - U1 (changed): `CARD_FIRE_BLOCK_REASON` is an exported string equal to `rendering your choices as a selectable card`; at most 80 characters; no line feed; no `_`; no `/`; no token that joins 3 or more words with `-`; no word of 2 or more letters in capitals only; none of the words AskUserQuestion, hook, tool; none of the slugs of the plan list. Old: 1 to 240 characters and "contains AskUserQuestion and same options".
   - U2 (changed): the intercept envelope has exactly the keys `decision`, `reason`, `systemMessage`; `'continue' in envelope` is false; `'stopReason' in envelope` is false; `reason === CARD_FIRE_BLOCK_REASON`; `systemMessage === CARD_FIRE_BLOCK_SYSTEM_MESSAGE`; that export is equal to `Re-rendering your choices as a selectable card...`.
   - U3: unchanged.
   - U4 (replaced): `RETRY_LOCK_MAX_ATTEMPTS` and `RETRY_LOCK_SLEEP_MS` are exported integers and 2 x attempts x sleep is at most 3,000. `markReachedGatesForced` and `dropForcedReachedGates` are NOT exports of lib/core/card-fire-sidechannel.cjs.
   - A1, A2: unchanged, with the envelope of the new U2.
   - B1, C1: unchanged.
   - D1 (replaced by X1): the same 2 spawns as D1. Expected for spawn 2 (`stop_hook_active: false`, a new prompt inside 2 min, the record of spawn 1 still in the side file): the same verdict as before the fix. Record the verdict that the unchanged tree gives (a block is expected; R15 item 14) and assert it. The label says "present behaviour, pinned; open item of addendum section 2".
   - D2: removed (it tested the forced flag).
   - E1 (changed): spawn 1 as in the plan gives a block. Before spawn 2, seed the retry store of that temp home with a per-gate count of 2 for the context hash of the turn and a session count of 5, and keep the gate record of spawn 1. Spawn 2 has `stop_hook_active: true`. Expected: stdout `{"continue":true,"suppressOutput":true}`; exit 0; `readRetryCount` and `readSessionCount` give 0; the bucket is empty; the last log record has reason `stop-hook-active-pass` and `stop_hook_active: true`.
   - E2 (new): the E1 stdin on a transcript with a declared fork line and no card, `stop_hook_active: true`: the pass form (the pass comes before the predicate).
   - F1: unchanged.
   - G1: unchanged.
   - T1 (new, AC1.7): read scripts/on-stop as text; take the text between `# BEGIN-MCP-FIRST-STOP-THIN-ADAPTER` and `# END-MCP-FIRST-STOP-THIN-ADAPTER`; in it, the object literal that holds `decision: 'block'` has no `continue` key and no `stopReason` key, and its `reason` literal is equal to `CARD_FIRE_BLOCK_REASON`; the text holds no `stop-gate-relevant-unanswered`.
   - R1 (new, AC1.8, the release dependency): in a child process whose environment has no `MINDRIAN_MCP_FIRST`, `isMcpFirst('cli')` of lib/mcp/mcp-first-flag.cjs returns false, OR the on-stop text of T1 holds the token `stop_hook_active`. And: no file under hooks/ assigns a value to `MINDRIAN_MCP_FIRST`, OR the same token is present. The failure text says: "MINDRIAN_MCP_FIRST is on by default for cli, and the flag-on Stop route has no stop_hook_active guard (402 design 7.1, Codex M3)".
   - M1 (new): `main()` is not changed in its 3 old routes: the source of scripts/check-card-fire.cjs holds 3 or more call sites of `consumeReachedGatesForVerdict(turn, verdict)`, and the constants `MAX_FORCE_RETRIES` and `MAX_SESSION_INTERCEPTS` are 3 and 12.
   - P legs (new, AC1.6): for each file of tests/fixtures/402-card-fire/, 2 legs: `P<n>a` the written verdict without the key, with the U2 envelope when it is a block; `P<n>b` the pass form with `stop_hook_active: true`.
10. The edits of 2 existing tests. Old: the interceptor assert becomes "`continue` is not false"; tests/test-359-declared-arm.cjs:543 becomes `assert.notEqual(envelope.continue, false)`. New (exact values, design 7.1 test table):
    - tests/test-ga4-card-fire-interceptor.cjs:187-188: label `ENVELOPE: an intercept envelope carries decision:block and no continue key (402 K4-R1)`; condition `interceptEnv.decision === 'block' && !('continue' in interceptEnv) && !('stopReason' in interceptEnv)`.
    - same file :189-190: condition `typeof m.CARD_FIRE_BLOCK_SYSTEM_MESSAGE === 'string' && m.CARD_FIRE_BLOCK_SYSTEM_MESSAGE.length > 0 && interceptEnv.systemMessage === m.CARD_FIRE_BLOCK_SYSTEM_MESSAGE`.
    - same file :207-208: condition `slugEnv.systemMessage === m.CARD_FIRE_BLOCK_SYSTEM_MESSAGE`.
    - same file :209-210: unchanged.
    - same file :211-212: condition `slugEnv.reason === m.CARD_FIRE_BLOCK_REASON && slugEnv.reason.length > 0 && slugEnv.reason.length <= 80 && slugEnv.reason.indexOf(SLUG) === -1`.
    - tests/test-359-declared-arm.cjs:543: `assert.ok(!('continue' in envelope), 'a block envelope has no continue key (402 K4-R1)');`.
    - Reason: `continue !== false` passes for `continue: true` on a block envelope. K4-R1 says the key is absent. No assert is made weaker.
11. The verify command of Task 1 and the "expected before Task 2" line. Old: FAIL for U1, U2, U4, A1, A2, D1, D2, E1, G1 and PASS for U3, B1, C1, F1. New: required FAIL before the fix: U1, U2, U4, A1, A2, E1, G1, T1. Required PASS before the fix: U3, B1, C1, F1, X1, R1. For E2, M1 and the P legs, record the colour that the unchanged tree gives; do not require one. The interceptor test must be red before the fix. The declared-arm test must show 19 of 20. If X1 does not give a block on the unchanged tree, do not change the leg: report the verdict it gives and pin that verdict.

### Task 2 (the fix)

12. lib/core/card-fire-sidechannel.cjs. Old: add `markReachedGatesForced` and `dropForcedReachedGates`. New: no change in this file (section 2). Remove the file from the commit list.
13. The constants in scripts/check-card-fire.cjs. Old: `CARD_FIRE_BLOCK_REASON` with the 171-character text; `systemMessage` stays a literal. New: declare `CARD_FIRE_BLOCK_REASON` and `CARD_FIRE_BLOCK_SYSTEM_MESSAGE` next to `ALLOWED_ENVELOPE_KEYS` (:325) with the values of section 1; the intercept route uses both; remove the line `continue: false,` (:876); export both. The degrade route and the pass route stay byte-identical.
14. The lifecycle code in `main()`. Old: `dropForcedReachedGatesForStop(env)` before `loadRegistry()`, `markReachedGatesForcedForVerdict(turn, verdict)` in the intercept route, and their 2 wrappers and exports. New: none of these. Add the K4-R4 terminal pass: after `const ctxHash = turnContextHash(turn);` (:1807) and before `turn.retry_count = readRetryCount(ctxHash);` (:1811), set `turn.stop_hook_active` to the stdin boolean or to null; then, when `env.stop_hook_active === true`: build `{ intercept: false, degrade: false, reason: 'stop-hook-active-pass' }`; call `appendInterceptLog(turn, verdict)`; `clearRetryCount(ctxHash)`; `clearSessionCount(sessionId)`; `consumeReachedGatesForVerdict(turn, verdict)`; `return silentSuccess();`. Do not return before `deriveTurnSignals`. `appendInterceptLog` writes the field `stop_hook_active` (P5).
15. scripts/on-stop (new work in Task 2). Line :119 becomes `reason: 'rendering your choices as a selectable card',`. Line :120 (`continue: false,`) is removed. No other line of the file changes. The comment above the literal may get 1 line that names 402 K4-R1; it must start with `//` inside the inline script and hold none of the tokens that tests/test-198-adapter-budget.test.cjs forbids (`lib/core/`, `lib/workflow/`, `lib/memory/`, `memory-lifecycle.cjs`, `minto-debouncer.cjs`, `folder-memory`).
16. scripts/replay-card-fire.cjs `runCliStop`. Old: 2 guarded calls to the forced functions. New: mirror the terminal pass only: after the `ctxHash` line, when `ctx && ctx.stop_hook_active === true`: clear both counters, call `consumeReachedGatesForVerdict(turn, { intercept: false, degrade: false, reason: 'stop-hook-active-pass' })`, and return `{ class: 'pass', reason: 'stop-hook-active-pass', degrade: false }` with the 2 `base` fields. Update the comment that lists the mirrored steps. No corpus entry has the key, so the replay results do not move.
17. tests/test-ga4-card-fire-e2e-179.cjs. Old: `continue === false` becomes `continue !== false` at 3 places. New: `!('continue' in r1.env)` (:121), `!('continue' in rHuge.env)` (:537), `!('continue' in rStale.env)` (:576). Line :132-133 is unchanged. The file is red before and after at the same first assert; do not make it green.
18. Comments in scripts/check-card-fire.cjs. Old: state "the forced rule". New: state K4-R1 (no `continue` key; the host record of the plan), K4-R4 (the terminal pass and why it comes after `deriveTurnSignals`), and the open case of section 2. Keep the text `86% false-positive net`. Keep the rule of the plan about the words that tests/test-ga4-card-fire-interceptor.cjs:246 scans for.
19. The lock wait (new work in Task 2; K4-R5; Codex M2).
    - Edit: `RETRY_LOCK_MAX_ATTEMPTS = 75` (:976). `RETRY_LOCK_SLEEP_MS` stays 20. Export both constants. Rewrite the comment at :958-975: the 5 s row (hooks/hooks.json:160-161); the formula T = U + N x attempts x sleep with N = 2; the split 3,000 ms sleep and 1,000 ms other work; 2 x 75 x 20 = 3,000; the 2 measured tables of this run. Remove "600 SECONDS", "~6000ms" and "about six seconds".
    - New test tests/test-402-card-fire-lock-wait.cjs: legs W0 to W4 as in design 7.1 K4-R5 (holder process with a live pid that rewrites the lock file every 500 ms through a temp file and a rename; 4 routes; 20 counted runs for each route; 4 hook processes in parallel; a run counts only with 2 "fence exhausted" lines on stderr; each counted run: exit 0, the envelope of the route, T at most 4,000 ms, T minus 2 x attempts x sleep at most 1,000 ms). It prints 1 line for each route (runs, T min, T median, T max, U max). Elephant measure at 75 for comparison: T max 3,247 ms, U max 247 ms (R15 item 5).
    - Not conclusive (1 counted run breaks an assert, or a route has fewer than 20 counted runs after 3 extra runs): set the constant to the FIXED fallback 50 (2 x 50 x 20 = 2,000 ms) and run the test again. If it is again not conclusive: restore the file, and return `NEEDS_HUMAN: the card-fire hook does not end in 4,000 ms with the lock held at 75 and at 50 attempts; may the 5 s row or the lock design change?` with the printed lines of both runs.
    - tests/test-238-retry-counter-fence.cjs: do not edit. Run it 20 times with the chosen value: `for i in $(seq 20); do node tests/test-238-retry-counter-fence.cjs | tail -n 1; done`. Required: 20 lines `PASS test-238-retry-counter-fence (6 assertions)`. The expected counts stay exactly 200 (:205-210), 40 (:241-246) and 10 (:261-266). Elephant measure: exact in 20 of 20 at 300, 100, 75, 50, 25 and 10 attempts; first loss at 5 (R15 item 7).
    - If 1 run or more of the 20 is not exact: do not edit the test and do not raise the value. The one allowed step is N = 1 (one fenced read-modify-write of both keys for a route, 150 attempts; the 6 exported accessors keep their names, signatures and fence), then both measures again. If that also fails: restore the files and return `NEEDS_HUMAN: test-238 is not exact in 20 of 20 at the lock value that fits 4,000 ms; which rule gives way?` with the count of each run.
20. The replay fixtures (new work in Task 2; K4-R6). Before the fix code is written: from the log copy of preflight step 5, make 1 file for each record under tests/fixtures/402-card-fire/, 12 at most, newest first. Fields: `ts`, `reason` (the slug), `ran_entries`, `gate_signature_empty` (boolean), `matched_glyph_span_length`, `output_text_length`, `session_hash` (the first 12 hex characters of the sha256 of the session id), `hand_class` (prose fork, open question, no fork), `synthetic_text` (written by the executor, of the same class and of a near length), `expected_without_key`, `expected_with_stop_hook_active_true` (always the pass form). No navigator text, no session id and no path of the owner machine is written to a fixture. Fewer than 3 records in the copy: write 3 synthetic fixtures, 1 for each class, and say so in the SUMMARY. The count of blocks with `hand_class` "no fork" goes into the SUMMARY; it is not a gate.
21. The verify command of Task 2. Old: "13 passed, 0 failed" and the list of suites. New: the last line of the envelope test shows 0 failed and the leg count that the executor states in the SUMMARY; add `node tests/test-402-card-fire-lock-wait.cjs`, `node tests/test-198-adapter-budget.test.cjs` (15 of 15), the 20 runs of test-238 (change 19), and `bash tests/run-all-402.sh`. Keep the other commands of the plan. The check for `continue: false` in non-comment lines also runs on scripts/on-stop between the 2 sentinel comments (strip the lines whose trimmed text starts with `#` or `//`). The dash check of added lines covers every file of the commit.
22. The commit of Task 1 plus Task 2. Old: 7 files with lib/core/card-fire-sidechannel.cjs. New: stage by name exactly these: tests/test-402-card-fire-envelope.cjs, tests/test-402-card-fire-lock-wait.cjs, tests/fixtures/402-card-fire/ (each file by name), tests/run-all-402.sh, tests/test-ga4-card-fire-interceptor.cjs, tests/test-359-declared-arm.cjs, tests/test-ga4-card-fire-e2e-179.cjs, scripts/check-card-fire.cjs, scripts/on-stop, scripts/replay-card-fire.cjs. Subject: `fix(402-k4): card-fire block continues the turn; the lock wait fits the 5 s row`. Body: the root cause, the 4 changes (no `continue` key on both routes, the `stop_hook_active` pass, 75 attempts, the fixed reason at both sites), and what is not changed. The trailer of hard rule 8 stays.

### Task 3 (F2)

23. Scope. Old: change the fallback block of scripts/session-start and `escape_for_json`, and re-base the pin in tests/test-359-prose-budget.cjs. New: change neither file. Task 3 writes 1 test file (section 2).
24. The legs of tests/test-402-session-start-cap.cjs. Keep S1 to S7 and S11 as written. Remove S8, S9 and S10 (they assert the fallback change that is not built). Add S12 (design AC2.2): on the same fixture the output of scripts/sessionstart-coordinator.cjs is at most its exported `BUDGET_CHARS` (2000, :50). Add S13 (design AC2.3): scripts/session-start holds the line that starts `( node "${SCRIPT_DIR}/graph-catchup.cjs"` (:135). Add S14: tests/test-k1u-session-start-envelope.cjs is byte-identical to its base (`git diff --quiet d80d87c5b -- tests/test-k1u-session-start-envelope.cjs`). Expected: all legs pass on the unchanged tree. If S3, S6 or S7 is red, stop and report: the cap does not hold. If S12 cannot be run on the fixture without a change of the coordinator, mark it SKIP with the reason; do not change the coordinator.
25. The verify command, the done text and the commit of Task 3. Old: "11 passed", the prose-budget pin check, `bash -n scripts/session-start`, and a `fix(402-f2)` commit of 3 files. New: the last line shows 0 failed; tests/test-k1u-session-start-envelope.cjs shows 35 of 35; tests/test-359-prose-budget.cjs shows the baseline result with no file change; `git diff --stat d80d87c5b -- scripts/session-start lib/core/session-context-envelope.cjs tests/test-359-prose-budget.cjs` prints nothing. The commit holds 1 file, tests/test-402-session-start-cap.cjs (and tests/run-all-402.sh if its F2 line was not in the first commit). Subject: `test(402-f2): session-start cap holds on a 60-section room`.

### Verification, success criteria, threat model, output

26. The closing sections of the plan.
    - Verification item 5: the counts are the ones of changes 21 and 25. Add: `git diff --stat d80d87c5b -- scripts/on-stop` shows 1 file, 1 insertion and 2 deletions (or 2 and 2 with the comment line); `git diff --stat d80d87c5b -- lib/core/card-fire-sidechannel.cjs lib/core/fork-declaration.cjs hooks/hooks.json tests/test-238-retry-counter-fence.cjs` prints nothing.
    - Verification item 7: the D6 drift now lists scripts/check-card-fire.cjs only (not lib/core/card-fire-sidechannel.cjs).
    - Verification item 10: `git log --oneline d80d87c5b..HEAD` shows exactly 2 commits, `fix(402-k4): ...` then `test(402-f2): ...`.
    - Success criteria: replace "scripts/on-stop and the retry-store lock code are byte-identical" by "scripts/on-stop differs only at :119-120; the lock code differs only at the value :976, its comment and 2 export keys". Replace the D1, D2, E1 line by "A1 and A2 block; B1 and C1 pass; a Stop with `stop_hook_active: true` passes and consumes (E1, E2); X1 and F1 keep the result of the unchanged tree". Replace the 2 F2 lines about the fallback file by "no file of session start changes".
    - Threat model: T-k4f-01: "`reason` is 1 fixed descriptive phrase of 43 characters; it is not an instruction to the model". T-k4f-02 and T-k4f-03: "the `stop_hook_active` terminal pass consumes the record on the continued Stop (legs E1, E2); the 2 ceilings stay; the open case of addendum section 2 is pinned by X1". Add T-k4f-07, denial of service, "the hook is ended by the host at 5 s while it waits for the lock": mitigate, 75 attempts, legs W0 to W4.
    - SUMMARY open items: remove item (1) of the plan (on-stop `continue:false`). Add: (a) the flag-on route has no `stop_hook_active` guard; leg R1 holds the release dependency; owner: the phase that turns `MINDRIAN_MCP_FIRST` on by default; (b) the open case of section 2 (a person stops the continued turn); (c) F2 fallback gaps (multi-byte cut, no saved file, no file name in the note), with the measured numbers; (d) the host effect is UNVERIFIED until a session runs the fixed hook: read the new log field `stop_hook_active` after 1 day of use. Item (3) of the plan (no runner) is closed by tests/run-all-402.sh.
    - SUMMARY tables: the 4 lines of the lock-wait test; the 20 results of test-238; the fixture list with hand classes; red before and red after for section 4.

## 6. Tests to add or move (one list)

| File | Action |
|---|---|
| tests/test-402-card-fire-envelope.cjs | new; legs of change 9 |
| tests/test-402-card-fire-lock-wait.cjs | new; legs W0 to W4 (change 19) |
| tests/fixtures/402-card-fire/*.json | new; redacted (change 20) |
| tests/test-402-session-start-cap.cjs | new; S1 to S7, S11 to S14 (change 24) |
| tests/run-all-402.sh | new; section 7 |
| tests/test-ga4-card-fire-interceptor.cjs | 4 asserts move (:187-188, :189-190, :207-208, :211-212), change 10 |
| tests/test-359-declared-arm.cjs | 1 assert moves (:543), change 10 |
| tests/test-ga4-card-fire-e2e-179.cjs | 3 asserts move (:121, :537, :576), change 17 |
| tests/test-238-retry-counter-fence.cjs and its worker | not edited; 20 runs, exact 200, 40, 10 |
| tests/test-198-adapter-budget.test.cjs, tests/test-209-primary-sidechannel.cjs, tests/test-238-card-fire-corpus.cjs, tests/test-209-backstop-tuning.cjs, tests/test-card-fire-relevance-gate.cjs, tests/test-359-prose-budget.cjs, tests/test-k1u-session-start-envelope.cjs | not edited |

## 7. Gate commands for this branch: one runner

File name: tests/run-all-402.sh. Form: copy the `run`, `run_if` and counter shape of tests/run-all-357.sh (exit 0 PASSED, exit 77 SKIPPED, other FAILED; the last line `PASS=<n> FAIL=<n> SKIP=<n>`; exit 1 when FAIL is above 0). The runner sets `MINDRIAN_HOME` and `CARD_FIRE_SIDECHANNEL_PATH` to a new `mktemp -d` folder, unsets `TYPESAFE_API_KEY` and `MINDRIAN_MCP_FIRST`, and removes the folder at the end. It never runs `node scripts/doctor.cjs --acceptance`.

Content list, in this order. Group "must pass" (a FAILED leg fails the runner):

1. `node tests/test-402-card-fire-envelope.cjs`
2. `node tests/test-402-card-fire-lock-wait.cjs`
3. `node tests/test-402-session-start-cap.cjs`
4. `node tests/test-ga4-card-fire-interceptor.cjs`
5. `node tests/test-359-declared-arm.cjs`
6. `node tests/test-359-declared-arm.cjs --tripwires`
7. `node tests/test-238-retry-counter-fence.cjs` (1 run in the runner; the 20 runs are in the SUMMARY)
8. `node tests/test-238-card-fire-corpus.cjs`
9. `node tests/test-209-primary-sidechannel.cjs`
10. `node tests/test-209-backstop-tuning.cjs`
11. `node tests/test-209-incident-replay.cjs`
12. `node tests/test-198-adapter-budget.test.cjs`
13. `node tests/test-198-stop-gate-retry-ceiling.test.cjs`
14. `node tests/test-383-card-fork.cjs`
15. `node tests/test-346-watch-replay.cjs`
16. `node tests/test-doctor-card-fire-health.cjs`
17. `node tests/test-357-replay.cjs`
18. `node tests/test-359-replay.cjs`
19. `node scripts/replay-card-fire.cjs --surface both --baseline compare`
20. `node scripts/check-hook-schema-compatibility.cjs`
21. `node tests/test-391-hooks-contract.cjs`
22. `node tests/test-k1u-session-start-envelope.cjs`
23. `node tests/test-261029-lx3-sessionstart-skip.cjs`

Group "known red, report only" (the runner prints the result and does not count it in FAIL; the SUMMARY compares it with section 4): `node tests/test-ga4-card-fire-e2e-179.cjs`, `node tests/test-card-fire-relevance-gate.cjs`, `node tests/test-261029-qef-hook-timeouts.cjs`, `node tests/test-359-prose-budget.cjs`.

Outside the runner, run once before and once after, as the plan says: `node tests/test-389-hook-unwire.cjs --census`, `node scripts/build-harness-manifest.cjs --check`, `node scripts/doctor.cjs --acceptance`, `node tests/test-362-disposition.cjs`, `bash tests/run-all-179.sh`, `bash tests/run-all-357.sh`, `bash tests/run-all-359.sh`, `bash tests/run-all-362.sh`, `node tests/test-384-s1-session-start.cjs`.

## 8. Limits

- A new temp `MINDRIAN_HOME` and a `CARD_FIRE_SIDECHANNEL_PATH` inside it for every test run and every hook spawn. No write to the live ~/.mindrian. The one read of it is preflight step 5.
- Explicit paths in every command. Stage files by name. No `git add -A`, no `git add .`.
- No stash. No push. No merge to main. No rebase. No merge of origin/main into the branch.
- No em dash (U+2014) and no en dash (U+2013) in any new line; use hyphens.
- Do not weaken a test. A pinned assert that changes gets the exact new value of change 10 or 17. Do not edit tests/test-238-retry-counter-fence.cjs.
- No new detector, no new regex, no text heuristic, no new hook row, no change of hooks/hooks.json.
- Do not add `hookSpecificOutput` to a Stop envelope.
- The executor works only in /home/jsagi/dev/MindrianOS-Plugin-402small. It does not write in /home/jsagi/dev/MindrianOS-Plugin-405.

## 9. Not proven by this build

- The host effect (a block is followed by an assistant turn and a card). It needs a host transcript after the fix is installed. Marked UNVERIFIED.
- Whether the host sets `stop_hook_active: true` on the Stop after a card-fire block in the installed Claude Code version. Design 7.1 K4-R4 states it as the host rule. ASSUMED: no documentation line was read again in this step and no local record shows it yet (0 of the 12 log records has the field, R15 item 10). The new log field gives the record.
- The lock measures on another machine than the build machine (Windows and macOS are not measured).

## Checker edits (binding; they override the text above where they differ)

Source: plan check of 2026-11-27, verdict PASS WITH CHANGES.

1. Change 3, add: replace plan truth 6 by: "F2: on the node encoder route each shortened context names the full context file, and that file exists. The fallback route is not changed."
2. Change 9: "19 legs" is "16 legs".
3. Change 20 (the fixtures) is done at the START of Task 1, before the P legs. Preflight 5: the main session copied the live intercept log before the build; the executor uses the copy at the path the build brief gives (it holds more records than a later live read, because records older than 24 h drop at the next live write). The copy holds real session metadata: it stays outside the repository; fixtures keep metadata fields and synthetic text only.
4. Change 19, add: write the lock-wait test BEFORE the edit of scripts/check-card-fire.cjs:976. Run it once at 300 attempts. Leg W0 must fail. Save the output as red evidence.
5. Leg M1: replace "3 or more call sites" by "exactly 3 inside the text from `function main()` to `module.exports`". Reason: the whole file holds 4 matches today, so the old assert passes before the fix.
6. Leg S4, add: "the full file is longer than `DEFAULT_BUDGET_CHARS`" (proof that the fixture is above the cap).
7. Leg E1: "the context hash of the turn" is "`turnContextHash(deriveTurnSignals(<stdin of spawn 2>))`".
8. Section 3, add step 7: read the Claude Code hooks reference for the Stop field `stop_hook_active` and the rule for `continue: false`; cite the lines in the SUMMARY. Answer the 4 points of owner ruling OR-47 in the SUMMARY before the first edit.
9. The 3 verify commands of the plan that the addendum replaced by prose: the executor writes the exact commands in the SUMMARY before running them.
10. Known risks to record in the SUMMARY, not to fix here: a 20 ms sleep can last longer on Windows (the 4,000 ms bound is then not proven there); a block by another Stop hook sets `stop_hook_active` and a real fork on that Stop is consumed with no block; on the declared-fork route one stale per-gate count can stay for 24 h.

## Finding after the first merge to the staging branch (2026-11-28) and the decision of the main session

Fact: on the staging branch, with the machine under load from other work, the lock-wait test failed 1 time: leg W1, intercept route, T = 4,613 ms against the 4,000 ms limit, U = 1,613 ms against the 1,000 ms limit. A second run alone passed. So the value 75 meets the limit only on a quiet machine. A person's machine is not always quiet, and the hook row ends at 5 s.
Decision (design 402 section 7.1, rule K4-R5 already names it): the FIXED FALLBACK applies. `RETRY_LOCK_MAX_ATTEMPTS` is 50: the sleep part is 2 x 50 x 20 ms = 2,000 ms by arithmetic, and 2,000 ms stay for all other work inside the 4,000 ms limit.
The test rule changes with a reason, it is not weakened: the invariant is T (the hook must end inside its row). The test asserts T at most 4,000 ms on every run, and U at most 2,000 ms (4,000 minus the sleep part), and it runs the held-lock case TWO times: on a quiet machine and under a made load (as many busy worker processes as the machine has cores, for the time of the run). Red first: at 75 under the made load the test must fail at least 1 time in 5 runs (record the runs; if it does not fail in 5 runs, record that fact and keep the change, because the staging record above is the evidence). tests/test-238-retry-counter-fence.cjs stays unedited and must be exact in 20 of 20 runs at 50.
