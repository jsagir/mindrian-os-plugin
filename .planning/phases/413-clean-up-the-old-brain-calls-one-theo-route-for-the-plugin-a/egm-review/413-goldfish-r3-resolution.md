---
phase: 413
kind: egm-resolution
round: r3
design_after: 413-DESIGN.md r4
date: 2026-12-15
---

# Phase 413 Goldfish r3: resolution

All 4 reviewers ran. Orchestrator direction applied: OR-413-9 as written, so the card and its gate machinery are deleted and the room-word lookup runs by default and logs.

## Blocker

| ID | Outcome | Where |
|---|---|---|
| B1 lookup deleted against OR-413-9 | FIXED | C12 detail: the lookup is kept and runs by default in the research_run basket op and the CLI `basket` verb. It has no card, no gate mint, no `_minted` check and no MOS_366_LIVE requirement. It runs at most 5 new words per call, once per room and word, and each lookup writes 1 audit row and exactly 1 disclosure line. Deleted: releaseCard, pruneMinted, mintReleaseGate, `_minted`, DUMMY_GATE, answerRelease, buildEnvelope, the receipt classify, the CLI `canon-release` verb and guard arm 3c. A proposed row is inert until confirmTranslation (canon-translations.cjs:213-219; canon-release.cjs:540-547). Legs R1, R1b, R1c, R2, R3. The owner question is removed |

## Majors

| ID | Outcome | Where |
|---|---|---|
| M1 412-07 G1c hook half, disposition header | FIXED | Ledger and Section 4 W1c row: G1c hook half is re-pinned to exit 0 with a `refused` line. 413 supersedes the hook clause of 412-07-PLAN.md:17. C1c edits the part8-disposition.cjs header (:14-19) |
| M2 no line with the switch true | FIXED | C1c: decide() always writes the line, with disposition `refused` when the switch is true (today it returns before writing, part8-disposition.cjs:104). Leg H1s |
| M3 W1 not sizeable, ledger missing | FIXED | 413-REPIN-LEDGER.md is written (108 rows, preliminary waves, 94 marked review). W0 is its own plan and ends in a ledger review checkpoint. W1 is 4 commits (W1a to W1d). A revert group is a tagged run of consecutive commits (Sections 6 and 8) |
| M4 brain-client spans stale | FIXED | C4 cites function and string anchors with spans at d1c4f219f: search() :1522, RESOURCE_EXHAUSTED block :1534-1541, smartSearch :1549, normalizeFrameworkName :3209. The spans are marked re-check at 412-20 HEAD; a failed W0 refresh stops the work |
| M5 test-401 KEEP_A across waves | FIXED | test-401-keep-list is in the W1, W2 and W4 gates. KEEP_A is recomputed in W1a, W2c and W4 (Section 4, ledger) |
| M6 dist/generic-claude-dir hidden | FIXED | C9 regenerates both dist trees. G2 has a second pass over dist without the .claude exclusion. Current output is recorded: 4 dist files and 22 live files |

## Minors

| ID | Outcome |
|---|---|
| m1 | FIXED as an accepted deviation, stated in Section 1 (project and other-plugin names are logged only) |
| m2 | FIXED: Section 0 item 4 says "on the plugin route" |
| m3 | FIXED: G3 also matches `mcp.call('theo'` and `mcp.call('theo-context'` |
| m4 | FIXED: C12 lists what stays and what goes. proposeRow and _defaultNames stay, because the lookup still proposes rows |
| m5 | FIXED: the estimate is now 749 to about 320 lines |
| m6 | FIXED: no T1 fixture file; the expected verdicts are written into the leg in W0 |
| m7 | FIXED: W5 asserts at most the count measured in W0 |
| m8 | FIXED: the T1 NEST half and the F2c paste part are dropped |
| m9 | FIXED: q02 H4 (W1a, delete) and H9 (W1c) are named |
| m10 | FIXED: the leg table has a wave and a W0 state per leg |
| m11 | FIXED: exact gate commands are named (test-239-verify-release-section-18, check-brain-tool-liveness for gate 19, the full verify-release in W5) |
| m12 | FIXED: no declaration edit; only run check-shape-declaration |
| m13 | FIXED: armed is kept; deadline classes are stated (guard_deadline, write_blocked for brain_write); a provably empty payload writes no line; DEFAULT_TOOL_CLASS_TABLE_PATH is added to C3 |
| m14 | FIXED: the W0 recording is a human action. The unavailable, no_pin and error rows are labelled synthesized |
| m15 | FIXED: stop rule. A lib, scripts or tests reader is added to C12; any other reader is NEEDS_HUMAN |
| m16 | FIXED: cite changed to :583 |
| m17 | FIXED: C1 states the check-tool-grants change and its effect |
| m18 | FIXED: Section 9 states the CLI visible change; the 3 command docs each get 1 line |

## Recount

- Source: about 1,690 lines out, about 135 in (the hook figure is a GUESS).
- Tests: about 500 lines out, about 320 in.
- Files: 3 removed, 4 added; net plus 1.

## New tokens

C12 adds the disclosure site `lookup` and the verdict token `allow` to part8-disposition.cjs. This is the only way every lookup can write exactly 1 line, as the orchestrator asked: the q02 rule writes a line only for a would-be refusal.

## Verdict

0 Blockers. Every Major has an outcome. READY FOR PLAN; planning still waits for Phase 412 to finish (OR-413-4).
