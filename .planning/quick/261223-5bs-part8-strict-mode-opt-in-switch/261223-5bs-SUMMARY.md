---
phase: quick-261223-5bs
quick_id: 261223-5bs
plan: 01
subsystem: part8-runtime
tags: [part8, privacy, strict-mode, setup, doctor, mcp]
status: complete
completed: 2026-12-23
canon_parts: [8, 11]
requirements: [5BS-STRICT-SWITCH]
key-files:
  created:
    - lib/core/part8-strict-setting.cjs
    - lib/mcp/privacy-switch.cjs
    - lib/core/doctor/theo-privacy-check-module.cjs
    - tests/test-261223-5bs-part8-strict-mode.cjs
    - .planning/canon-part8-strict-mode-DRAFT.md
  modified:
    - lib/core/part8-disposition.cjs
    - scripts/part8-egress-guard-hook.cjs
    - scripts/web-credential-guard-hook.cjs
    - lib/mcp/tool-router.cjs
    - commands/setup.md
    - commands/doctor.md
    - skills/setup/SKILL.md
    - skills/doctor/SKILL.md
    - data/doctor-modules.json
    - docs/ENV-TUNING.md
    - CHANGELOG.md
    - tests/run-all-196.sh
    - tests/test-353-doctor-section-ruling.cjs
decisions:
  - Strict mode restores the refusals from before 2026-12-15 and adds no new one
  - A saved file that is there but broken counts as on
  - The Desktop switch needs an open room for the yes; reading the state needs none
---

# Quick 261223-5bs: Part 8 strict mode Summary

A user opt-in in `~/.mindrian/privacy.json` turns the Theo privacy refusals back on, at the hooks and on the plugin's own Theo route. The default stays log-only. Not pushed, not released.

## Commits

| Task | Commit | Content |
|------|--------|---------|
| 1 | 9f70746da | failing tests |
| 2 | 5207e3be6 | the switch and the hook exits |
| 3 | 7eb30ecea | user control, doctor line, mirrors |
| 3 | 23d184031 | CHANGELOG, environment note, DRAFT canon note |

## Tests, before and after

| Suite | Before (da6cf2425) | After |
|-------|--------------------|-------|
| test-261223-5bs (new) | 9 pass, 32 fail (after commit 9f70746da) | 41/41 |
| test-261215-q02 | 28/28 | 28/28 |
| test-412-guard-words | 11/11 | 11/11 |
| test-412-clinical-off | 11/11 | 11/11 |
| test-412-canon-text | 8/8 | 8/8 |
| run-all-196 | 8 passed, 0 failed | 9 passed, 0 failed |
| test-362-disposition | 7/8, only leg D6 red | 7/8, only leg D6 red |
| test-383-sourced-number | red | red, same FAIL lines |
| test-l8g-theo-bare | red, leg A4 | red, leg A4 (see the flake below) |

Legs that passed before the change: N1 to N6, H8, H9, U8.

The connector registry check, the render coverage check, the mirror check, the command registry check, the projection check and the tool honesty check exit 0. The new text holds no em dash and no en dash. No test touched `~/.mindrian/privacy.json`.

## Deviations from Plan

1. **[Rule 1 - Bug] `handlePrivacy` takes `surface`.** The plan passed only `extra`. The gate renderer then does not know the surface, and a Claude host that declares elicitation gets a dialog in place of the card. That breaks the ruling of 2026-10-02.
2. **[Rule 1 - Bug] The Desktop route uses `sessionRoom.resolveMcpWriteRoom` with no cwd walk-up.** The plan named `resolveWriteTargetOrRefusal`. That one can find a room by the working folder, which `gate_answer` then refuses, so the card could not be answered.
3. **"Already off" with no saved file draws no card.** The plan said active and saved. A card there changes nothing.
4. **Leg C2 checks the class at another place.** `classify()` gives ambiguous and unknown for the payload. The class sprouts_required comes from the split-route test in brain-client.cjs. The leg asserts both.
5. **The user text has 2 more sentences than the plan listed.** One says that web searches can stop too. One (chat only) says that a Theo connector the person added is not covered.
6. **Commit trailer.** The brief named another model. The commits carry `Claude Opus 5.6`, the model that did the work.
7. **STATE.md and ROADMAP.md are not changed.** The brief lists only PLAN, CONTEXT and SUMMARY for the last commit.

## A flaky test, not caused by this task

`tests/test-257-brain-tool-egress-invariant.cjs` failed 1 time inside test-l8g-theo-bare (leg A7) in the final run. A repeat of test-l8g-theo-bare gave the same output as before the task. The test depends on machine load:

| Condition | da6cf2425 | HEAD |
|-----------|-----------|------|
| 8 runs, one at a time | 0 fail | 0 fail |
| 60 runs, 10 at a time, alternating order | 29 fail | 30 fail |

An earlier load run in a fixed order (base first, 16 at a time) gave 37/48 and 46/48. The alternating run was made to remove the order effect. The root cause in the test is not investigated.

`tests/test-257-strict-input-shapes.cjs` is red at da6cf2425 and at HEAD with the same line (Arm B).

## Known limits

- A hook that the host stops at its time limit still lets the call go on. Then only the plugin's own Theo route refuses, not a direct Theo connector.
- A plain ambiguous request on the plugin's own route still goes out with a disclosure (ruling 1).
- If the disposition module cannot load, only the Part 8 hook has a fallback. brain-client.cjs and the 2 other guard hooks proceed. A Brain write stays refused.
- The check finds patterns. Measured: `Jane Doe got 62 on the exam` gets the verdict allow, so strict mode does not stop it.
- A process with shell access can change the setting without a card.
- If the crash exit of the web credential hook is reached with strict off, it now writes a second line that says proceeded. Only a test double reaches this exit.

## Follow-ups

- F-1: 1 live run on Claude Desktop with an open room: ask for the switch in plain words, answer the card, read the state back. The tool description does not name the switch, so check that Larry finds it.
- F-2: the Desktop switch with no open room. It needs a change in `gate_answer`.
- F-3: owner choice: stop plain ambiguous calls in process too. This would also stop method name lookups such as Reverse Salient.
- F-4: a strict fallback in brain-client.cjs when the disposition module cannot load.
- F-5: the merge with Phase 413 plan 04 (commit 25950e2c3) in scripts/part8-egress-guard-hook.cjs.
- The owner signs or changes `.planning/canon-part8-strict-mode-DRAFT.md`.

## Self-Check: PASSED

The 5 created files exist and the 4 commits are in `git log`. `hooks/hooks.json`, `docs/MINDRIAN-CANON.md`, `lib/core/part8-egress-guard.cjs` and `lib/core/brain-client.cjs` are the same as at da6cf2425.
