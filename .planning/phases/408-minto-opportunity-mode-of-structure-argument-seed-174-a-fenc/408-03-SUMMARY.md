---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 03
subsystem: opportunity mode core module
tags: [minto, opportunity-pyramid, validator, renderer, gate-card, canon-part-8, canon-part-12]
requires: []
provides:
  - lib/core/opportunity-pyramid.cjs (SCHEMA, NAME_MAX, MAX_CYCLES, ATTEMPT_MAX, CARD_HEADER, METHOD_LINE, OWNER_TEXT_SHA256, THEO_RECIPE, NO_ANSWER_LEXICON, RECORD_SKELETON, AGENT_SKELETONS, checkRecord, validateAgentRecord, canonicalJson, recordSha256, identity, candidates, optionId, gateId, parseGateId, buildCard, answerMeaning, renderArtifact)
  - tests/fixtures/408/record-3.json, tests/fixtures/408/record-2.json
affects: [408-04, 408-05, 408-06, 408-07, 408-08]
tech-stack:
  added: []
  patterns: [skeleton-driven shape validation (one key tree for the validator and the plan 408-08 skeleton comparison)]
key-files:
  created:
    - lib/core/opportunity-pyramid.cjs
    - tests/test-408-module.cjs
    - tests/fixtures/408/record-3.json
    - tests/fixtures/408/record-2.json
  modified:
    - tests/run-all-261211-m7q.sh (job A)
    - tests/run-all-261211-n4v.sh (job A)
decisions:
  - "408-03: RECORD_SKELETON and AGENT_SKELETONS drive the rule 1 shape check, with exact key sets at every object level, so the validator and the skeletons cannot drift."
  - "408-03: answerMeaning returns gate_mismatch for an answer that breaks the R14.3 gate rule (approve with no approving id, reject or defer with an approving id, an empty choice) and for a card number that differs from the gate id."
  - "quick-guards (CTO 2026-12-11): the m7q and n4v aggregators check decision-audit.cjs only over their own commit range; agents/decision-auditor.md stays checked against HEAD."
metrics:
  completed: 2026-12-11
  tasks: 3 (plus job A)
  commits: 7
---

# Phase 408 Plan 03: the opportunity pyramid module Summary

A pure, standalone `lib/core/opportunity-pyramid.cjs` that decides record validity (10 rules of design 4.2, every failure named by rule), validates both agent JSON jobs, fixes the identity (sha256 of the canonical JSON, slug, path, H1, sessionId), builds the two filing cards (4-option cap, card 2 only with 3 to 5 candidates), gives every design 5.2 answer row one effect, and renders the house-style artifact with the decision 18 method line.

## Job A: quick-guard repair (CTO decision 2026-12-11)

Commit 7346b94f8 `fix(quick-guards)`. The scope leg of `tests/run-all-261211-m7q.sh` and `tests/run-all-261211-n4v.sh` compared `decision-audit.cjs` from the quick base to HEAD, so the legitimate 408-02 edit (ab17768b7, door 2, OR-1) made both legs red.
- m7q: `decision-audit.cjs` is compared over `M7Q_BASE..b0effbb51` (the m7q SUMMARY commit, the last commit of quick 261211-m7q, PROVEN by `git log`).
- n4v: `decision-audit.cjs` is compared over `N4V_BASE..c36ab9f9b` (the last commit of quick 261211-n4v, PROVEN by `git log`).
- `agents/decision-auditor.md` is still compared from the base to HEAD and in the working tree (the freeze holds forever).
- The legs are not wrapped as KNOWN. Both bases are ancestors of their last commit (PROVEN, `git merge-base --is-ancestor`). The old range would still catch the 408-02 edit (`git diff --quiet M7Q_BASE HEAD -- decision-audit.cjs` exits 1); the narrowed ranges exit 0.
- Result: `bash tests/run-all-261211-n4v.sh` ended `PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1`, with the nested m7q run `PASSED=37 FAILED=0 SKIPPED=0 KNOWN=0`.

## Tasks

| Task | RED | GREEN | Legs |
|------|-----|-------|------|
| 1 Record schema, the 10 checks, agent JSON, fixtures (T4, T5) | 1f8ee985e | 7102c93e8 | M1 to M12 plus the constants and skeleton legs |
| 2 Identity, candidates, the two cards, answer meaning (T6, T9 module half) | a23f1cc74 | 59f06bbb2 | M13 to M23 |
| 3 Renderer with the method line (T20 render half) | cf51e46c4 | c449d3deb | M24 to M30 |

`node tests/test-408-module.cjs`: `passed=183 failed=0`. Each RED run failed for the right reason (module not found; then `m.identity is not a function`; then `m.renderArtifact is not a function`).

Notes on the build:
- Task 1 GREEN shipped the module without the task 2 exports, so the task 2 legs were RED before task 2 GREEN.
- Rule 6 (408-01 note): duplicate names (after trim) and two names with one `OPPORTUNITY_NODE_ID` for the record sessionId are refused. Leg M7 uses `xAa` and `xBB` and asserts first that the two ids are equal.
- The fixture record-3 tags its one room source in category 1 only (408-CONTEXT B.4); every other point is `reasoning` with no digit.
- The module requires only `crypto` and `./navigation.cjs` (for `OPPORTUNITY_NODE_ID`). It holds no writer-inventory match and no lexicon phrase outside `NO_ANSWER_LEXICON` (PROVEN by grep and a node scan).
- Acceptance commands of the three tasks exit 0. `grep -cP "[\x{2013}\x{2014}]"` prints 0 for the module and both fixtures.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Raw dash characters in the RED test file**
- Found during: Task 1 GREEN.
- Issue: the Write and Edit tools turned the `\u2013`, `\u2014`, `\u2500` and `\u{1F680}` escapes in the test samples and in the module's style regex into raw characters. RED commit 1f8ee985e holds a raw em dash and a raw en dash in `tests/test-408-module.cjs` (lines 165 and 166).
- Fix: every non-ASCII character in the module and the test file is written as a `\u` escape; the file at HEAD holds no raw U+2013 or U+2014. Applied in 7102c93e8 and before every later commit.

### Interpretations (no design decision added)

- Rule 1 and rule 7 both report a cycle count outside 1 to 3, because the plan names the range under rule 1 and design 4.2 names it under rule 7. Legs check rule 7.
- Rule 1 also refuses an empty `room_sources[].node_id` and an empty `complication` text (a `room:` tag with an empty id cannot name a source). Strings are otherwise type-checked only.
- Rule 7 needs a limits line when any MECE verdict fails at `mece.cycles` 3, or any pyramid verdict fails at `pyramid.validation.cycles` 3.
- `answerMeaning`: see the key decision above. The reasons stay inside the interface set (`gate_not_approved`, `gate_mixed_answer`, `gate_mismatch`). Candidate ids come back in card order.

## Guards (rule I.6), AFTER table at c449d3deb

Output in `/tmp/claude-1000/s/295605194505/scratchpad/p408-03/` (outside the repo).

| Guard | Exit | Summary line | Compared with the 408-02 AFTER table |
|-------|------|--------------|----------------------|
| `node tests/test-408-module.cjs` | 0 | `passed=183 failed=0` | new |
| `node tests/test-408-writers.cjs` | 0 | `passed=58 failed=0` | green as before |
| `node tests/test-408-doors.cjs` | 0 | `passed=23 failed=0` | same |
| `node tests/test-369-writer-inventory.cjs` | 0 | `PASS=31 FAIL=0` | same; the module adds no mutation site |
| `bash tests/run-all-407.sh` | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` | same 4 KNOWN labels (job sentences, job sentence lib L6, review lists V1 V2, theo ask compose) |
| `bash tests/run-all-261211-j90.sh` (nested) | 0 | `PASSED=22 FAILED=0 SKIPPED=0 KNOWN=1` | same (test-i2x-t2-node-write-back) |
| `bash tests/run-all-261211-k2m.sh` (nested) | 0 | `PASSED=24 FAILED=0 SKIPPED=0 KNOWN=1` | same (test-386-research-speaker-approval) |
| `bash tests/run-all-261211-m7q.sh` (nested) | 0 | `PASSED=37 FAILED=0 SKIPPED=0 KNOWN=0` | healed by job A (was FAILED=1) |
| `bash tests/run-all-261211-n4v.sh` | 0 | `PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1` | healed by job A (was FAILED=2); KNOWN test-234-plugin-root-migrated as before |

## Known Stubs

None. The module has no placeholder; every export is wired and tested.

## Threat Flags

None. The module opens no file, no room and no network. T-408-12 to T-408-15 are mitigated by rule 2 (M3), rule 4 (M5), rule 6 (M7) and the hashed ids (M16).

## Self-Check: PASSED

- Files: lib/core/opportunity-pyramid.cjs, tests/test-408-module.cjs, tests/fixtures/408/record-3.json, tests/fixtures/408/record-2.json exist.
- Commits: 7346b94f8, 1f8ee985e, 7102c93e8, a23f1cc74, 59f06bbb2, cf51e46c4, c449d3deb exist on main.

## Report

STATUS: DONE
CHANGED: 7346b94f8 (job A: tests/run-all-261211-m7q.sh, tests/run-all-261211-n4v.sh); 1f8ee985e, 7102c93e8, a23f1cc74, 59f06bbb2, cf51e46c4, c449d3deb (lib/core/opportunity-pyramid.cjs, tests/test-408-module.cjs, tests/fixtures/408/record-3.json, tests/fixtures/408/record-2.json); this SUMMARY.
VERIFIED: the guard table above (all FAILED=0); the 3 acceptance commands exit 0; no raw U+2013 or U+2014 in the new files at HEAD.
UNVERIFIED: the renderer output through a real fileArtifact and injectArtifactId run (plan 408-07 runs it); the skeleton comparison with the reference and the agent body (plan 408-08).
RISKS: RED commit 1f8ee985e holds a raw em dash and en dash in the test file (fixed at HEAD; the n4v dash gate reads HEAD content). Strict key sets refuse any extra key the agent adds, so plan 408-04 must keep the agent output to the section K keys.
NEXT: run plan 408-04.
