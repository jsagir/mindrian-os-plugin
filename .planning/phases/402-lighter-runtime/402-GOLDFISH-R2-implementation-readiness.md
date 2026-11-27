---
kind: goldfish report
phase: 402
round: 2 (narrow confirmation)
role: implementation readiness with code checks, model fable
target: 402-DESIGN.md r2
date: 2026-11-27
result: NOT CLEAN. 0 Blockers, 3 Majors, 5 Minors (all 3 Majors in section 7.1)
---

# 402 Goldfish round 2

## Major

**R2-M1, section 7.1 K4-R5 and AC1.5. The wait formula counts 1 lock wait; the hook does 2 in each run.** scripts/check-card-fire.cjs:1840-1841 (`bumpRetryCount`, `bumpSessionCount`), :1827-1828 and :1849-1850 (2 clears). Each call goes through `withRetryStoreLock` (:1120-1148). With a held lock, the wait is 2 x attempts x 20 ms: about 12 s today, not "about 6 s". The rule "worst-case wait of at most 4,000 ms" permits 150 attempts, which gives 6 s under a 5 s row (hooks/hooks.json:160-162). AC1.5 has two readings. Fix: define the worst case as (fenced calls on the longest route, 2 today) x attempts x sleep, and apply the 4,000 ms limit to that total.

**R2-M2, section 7.1 K4-R4 (`stop_hook_active`) and AC1.3. The place of the check in `main()` is not stated.** scripts/check-card-fire.cjs:1798-1856: the pass route clears both counters and calls `consumeReachedGatesForVerdict` (:1849-1855). The comment at :1851-1854 records the "answered-gate-refire" defect that occurs when the mint is not consumed. A return before `deriveTurnSignals` does no clear and no consume: the session counter then climbs across turns to `MAX_SESSION_INTERCEPTS` (:600) and the fresh mint can force again. AC1.3 passes for both readings. "Writes one line to the local intercept log" names no slug; `appendInterceptLog(turn, verdict)` (:1345) needs both arguments. Fix: state that `stop_hook_active: true` is a terminal pass after `deriveTurnSignals` (clear both counters, consume the reached gates), and name the log slug.

**R2-M3, section 7.1, G5 and file table section 9. A second Stop block route keeps `continue: false` and shows a slug as `reason`.** scripts/on-stop:117-122 prints `decision: 'block'`, `reason: 'stop-gate-relevant-unanswered'`, `continue: false`. That route replaces check-card-fire when `MINDRIAN_MCP_FIRST` names `cli` (scripts/check-card-fire.cjs:1790-1792); the flag is off by default. K4-R1 and K4-R2 do not cover this route, and the slug fails CR-06. Fix: add scripts/on-stop:117-122 to slice 1 under K4-R1 and K4-R2, or exclude the flag-on route in one line with an owner.

## Minor

- R2-m1 (7.1 test table, tests/test-ga4-card-fire-interceptor.cjs rows): the `continue === false` assert is at :187-188; the first `systemMessage` assert at :189-190. Row ":209-210 reason is calm" is wrong: :209-210 are `slugEnv.systemMessage.indexOf(SLUG) === -1`; the reason assert is at :211-212. With `systemMessage` absent (the K4-R3 recommendation), :210 throws a TypeError. Correct the 3 line ranges and add a row for :209-210 ("absent, or does not hold the slug").
- R2-m2 (K4-R2 d): "a next step that the model can act on" conflicts with CR-06, which forbids model-directive text in `reason` (scripts/check-card-fire.cjs:849-851). State that (d) is a descriptive phrase, never an imperative to the model.
- R2-m3 (K4-R3): the cited line :874 is the comment; `systemMessage` is at :875. "Equal to the one constant" needs an exported constant; name the export.
- R2-m4 (3.1 H5, 4.5 L5-6, section 12 O-5): 405 already has spike leg SP6h for "can a view call a deferred app-only tool" (405-DESIGN.md:33, :333). Name SP6h as the first source for the conditional half of O-5; keep L5-6 as the confirmation.
- R2-m5 (4.4, AC4.1, AC4.5): the text does not say which file the mcp-surface organ reads for "key present or absent", and names no test seam. `checkAgainstServers` reads no `.mcp.json` today (lib/core/doctor/mcp-surface-module.cjs:256-348). Name the path (plugin root `.mcp.json`) and one ctx seam.

## Answers to the checks

1. Fixed in the text: X-B2, X-B3, X-M1, X-M3, X-M4, X-M8 to X-M16. X-M2 fixed in form with the formula gap of R2-M1. Sections 4.2 (X-M6) and 3.3 (X-M7) outside scope.
2. CONTESTED X-M5: the evidence is checkable and correct; the contest holds (lib/mcp/client-identity-log.cjs:3-4, :17-23: stderr only; scripts/mindrian-mcp-server.cjs:246-247; lib/core/doctor/capability-ledger-module.cjs:76-87, :125-128).
3. New gaps from fixes: R2-M1, R2-M2, R2-m1, R2-m2.
4. K4-R1, K4-R3, K4-R6 are exact enough; K4-R4 and K4-R5 are not. K4-R2 keeps `reason` safe on the check-card-fire route; not on the on-stop route. All 4 tests are named; the lines of test-ga4-card-fire-e2e-179.cjs, test-359-declared-arm.cjs and test-238-retry-counter-fence.cjs are correct. No other card-fire `continue === false` pin in tests/.
5. Section 7.2: yes. Slice 2 is one test file, checks the existing module and adds no second cap. The rank list matches `BLOCK_POLICY`.
6. Tool counts: yes, relative to the value measured at slice start; 79 / 70 / 9 match 405-DESIGN.md:330-331.

## Report fields

- STATUS: DONE
- UNVERIFIED: no test or git command run; lib/core/fork-declaration.cjs:54, :59 and lib/core/card-fire-sidechannel.cjs:92, :363 not read; sections 4.2 and 3.3 not reviewed; the Group A plan on the other branch not read; whether another Stop hook can block (which would set `stop_hook_active` and skip the card-fire check for that turn) not checked.
- RISKS: the Group A session can ship a lock count or a `stop_hook_active` early return that passes AC1.3 and AC1.5 and still breaks the 5 s row or the session counter. With the 2-wait formula the limit is 100 attempts; the tuning note records exhaustions at 50, so the NEEDS_HUMAN branch of K4-R5 is likely.
- NEXT: apply R2-M1, R2-M2, R2-M3 to section 7.1 and send the 3 rules to the Group A session before its fix merges.
