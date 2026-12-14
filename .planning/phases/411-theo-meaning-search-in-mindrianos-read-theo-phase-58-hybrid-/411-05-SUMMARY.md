---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 05
subsystem: brain-client directive, method claims, auto method context, brain_ask shim
tags: [theo, meaning-search, directive, part8, tdd-green, shim]
requires:
  - 411-02 (red tests test-411-directive, test-411-shim)
  - 411-04 (_meaningBlock, _confidentPick, grounding.meaning)
provides:
  - a named mention filter that ignores meaning rows (design 4.1)
  - the meaning directive step in _guidedDirective, opt-in and off switch (design 4.2, 4.3)
  - the claims target order (design 5)
  - the auto method context name order for a meaning pick (design 4.4)
  - the brain_ask shim opt-in (design 4.3, shim line 322 area)
affects: [411-08, 411-09, 411-10]
tech-stack:
  added: []
  patterns: [a local compose option that never reaches the wire, an env off switch read at call time]
key-files:
  created: []
  modified:
    - lib/core/brain-client.cjs
    - lib/brain/method-context-reader.cjs
    - scripts/mindrian-brain-mcp-client.cjs
decisions:
  - "The claims target rule is a small private helper _claimsTarget(envelope); _attachFrameworkClaims keeps its wait (2,500 ms) and cap (5)."
  - "allowMeaning is computed once in _composeTheoAsk, beside meaningBlock, and passed to both compose paths."
  - "The meaning step also checks that pick.name is a non-empty string, as a guard; _meaningBlock already bounds it."
  - "Machine-template callers are not changed. They keep today's directive and still get grounding.meaning."
metrics:
  duration: about 25 min (plus about 12 min of regression sweeps)
  completed: 2026-12-15
  tasks: 2
  files: 3
---

# Phase 411 Plan 05: Meaning directive, claims target and auto method context Summary

A sure meaning pick (framework, confident) now takes directive.guided.framework with framework_source 'meaning' on the person's own brain_ask only; a named method still wins first, a meaning row is never a named mention, MINDRIAN_MEANING_DIRECTIVE=0 turns the change off, and the method claims and the auto method context follow the pick the directive took.

## What was built

Task 1 (commit 59060ffef), lib/core/brain-client.cjs:
- `_namedFrameworkMention(rows)` filters to kind 'framework' and matched_via not 'meaning' before the first-row and tie checks.
- `_guidedDirective(chainChoice, named, rung, meaning, allowMeaning)`: step 1 named row (today's object), step 2 confident framework pick with `framework_source: 'meaning'` and `chain_framework` only when the chain choice is a string that differs, step 3 today's shape with no source key. A recipe pick never takes the directive.
- `_composeTheoAsk`: `allowMeaning = opts.meaningDirective === true && process.env.MINDRIAN_MEANING_DIRECTIVE !== '0'`, read per call, passed with `meaningBlock` on the success path and the catch path.
- `_claimsTarget(envelope)` (new private helper) and `_attachFrameworkClaims`: the first named framework row, else the meaning row whose name equals guided.framework when framework_source is 'meaning', else no read.
- `ask()`: JSDoc gains `opts.meaningDirective` ("true lets a sure meaning pick steer the directive; local only, never sent"); composeOpts carries `meaningDirective`; the `callTool('brain_ask', ...)` arguments are unchanged.

Task 2 (commit 2739fbfa0):
- lib/brain/method-context-reader.cjs `autoContext`: when guided.framework_source is 'meaning' and guided.framework is a non-empty string, the name list is `[guided.framework]` plus the option names without it. Every other case keeps today's list.
- scripts/mindrian-brain-mcp-client.cjs brain_ask handler (line 323 after a 1-line comment): `brainClient.ask(question, Object.assign(roomShape.shape ? { shape: roomShape.shape } : {}, { meaningDirective: true }))`. The description at line 291 is unchanged (plan 411-08).

## Verification (PROVEN, run after the commits)

| check | result |
|---|---|
| test-411-directive | exit 0; D1 to D10, C1 to C4, S0 pass (9 were red) |
| test-411-shim | only S7 is not ok (plan 411-08); S2 and S6 now pass |
| test-fw-claims, test-261213-dnf-named-framework-wins | exit 0 |
| test-tr pin, readers, context, shim, tripwire, chat-text, offer-read | all exit 0 |
| test-411-byte-identity, -projection, -meaning-block, test-396-compose-envelope, test-396-loop-l3-recombine, test-407-theo-sync, test-257-envelope-passthrough, test-brain-client-theo-rows-shape | all exit 0 |
| `git grep -l -F meaningDirective -- lib scripts bin hooks` | lib/core/brain-client.cjs, scripts/mindrian-brain-mcp-client.cjs |
| `grep -n meaningDirective lib/core/brain-client.cjs \| grep -c callTool` | 0 |
| `grep -c MINDRIAN_MEANING_DIRECTIVE lib/core/brain-client.cjs` | 2 |
| em dash or en dash in the 3 changed files | none |
| all 210 tests that name brain-client (tests/*.cjs), base bd2af5d41 against after 2739fbfa0 | base: 21 non-zero exits (19 fail, 2 exit 77). After: 20 non-zero exits. The only differences: test-411-directive 9 not ok to exit 0; test-411-shim 3 not ok to 1 (S7). Every other file has the same exit code and the same not-ok count. No new failure. |

Note on the count: plan 411-04 recorded 22 failing files. At base bd2af5d41 (after plans 411-06 and 411-07) the count was 21 non-zero exits, 2 of them the live-skip exit 77 (test-354-theo-live-contract, test-411-contract). The comparison above uses the bd2af5d41 run as base.

## Deviations from Plan

None in behavior. Notes:

1. Commit split: the plan success criteria name one commit. The executor protocol asks for one commit per task, so the work is in 2 commits (59060ffef, 2739fbfa0), as in plans 411-01 to 411-04.
2. A private helper `_claimsTarget(envelope)` holds the design 5 target order. It is not in the plan symbol list.
3. A 1-line comment above the shim ask() call moves that call from line 322 to line 323. Line 291 (the description) is not moved.
4. The verify logs were written to the session scratchpad, not `${TMPDIR:-/tmp}`. The grep checks are the same.
5. The base sweep ran before any edit at HEAD bd2af5d41, so no file swap was needed.

## Threat model

| id | result |
|---|---|
| T-411-14 | meaningDirective lives in composeOpts only; S5 (wire arguments are {question} or {question, shape}) and S0 (source scope) pass |
| T-411-15 | only the shim sets the option; brain-router, rs-chain-feeder, rs-explain-command, part8-split-route and part8-shape-acceptance are not changed (D3 pins the bare shape) |
| T-411-16 | a named method wins (D1, D7); a recipe pick never steers (D6); a pick that is not confident never steers (D5); the off switch works (D4); precision of the confident rule is not measured (RISKS K-02) |
| T-411-17 | accepted: the claims read sends only a name Theo returned, at most 1 read per ask; C3 and C4 pin zero reads without the opt or without a sure pick |

## Known Stubs

None.

## Self-Check: PASSED

- The 3 modified files carry `meaningDirective` (brain-client.cjs, the shim) and `framework_source === 'meaning'` (method-context-reader.cjs) (PROVEN by grep).
- Commits 59060ffef and 2739fbfa0 exist on main (PROVEN by `git log`).
