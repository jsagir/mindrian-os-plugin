---
phase: 411-theo-meaning-search-in-mindrianos-read-theo-phase-58-hybrid-
plan: 06
subsystem: canon release (normalize_framework_name miss path)
tags: [theo, meaning-search, canon-release, did-you-mean, part8, tdd-green]
requires:
  - 411-03 (tests/test-411-canon-release.cjs, R1 to R7)
provides:
  - did_you_mean leads on a canon release miss (design 7, MEAN-11)
affects: [411-07, 411-10]
tech-stack:
  added: []
  patterns: [pure never-throw lead filter on untrusted Theo output, optional result key added only when non-empty]
key-files:
  created: []
  modified:
    - lib/core/research-planner/canon-release.cjs
decisions:
  - "meaningLeads returns [] (not null) when meaning_candidates is an array with no valid item; releaseTerm then adds no did_you_mean key (R6)."
  - "A lead name must pass nonEmpty (not only whitespace) and be at most 128 characters; a whitespace-only name is dropped."
  - "did_you_mean is added after the existing optional keys (canon_name, reason_note, failure_class), so the key order of every result without leads is unchanged (R5)."
metrics:
  duration: about 10 min
  completed: 2026-12-15
  tasks: 1
  files: 1
---

# Phase 411 Plan 06: Did-you-mean leads on a canon release miss Summary

lib/core/research-planner/canon-release.cjs now carries up to 3 Theo meaning candidates on a not-found canon release as `did_you_mean: [{kind, name}]`. A lead is shown only: outcome stays 'miss', release_miss 1, proposed false, no proposeRow call, no canon_name, the 23-key audit row and result_ids [] are unchanged. The list reaches the host through the gate_answer chain_result.

## What was built

Task 1 (commit 87b190d7f):
- Constants `LEADS_MAX = 3`, `LEAD_KINDS` ('framework', 'recipe'), `LEAD_NAME_MAX = 128`.
- Pure helper `meaningLeads(res)`: null when `res.meaning_candidates` is not an array (old or fallback answer); else the items that are plain objects with a lead kind and a name of 1 to 128 characters, mapped to `{kind, name}` (the match key is not kept), cut at 3.
- `interpret()`: only the final miss return changed, to `{kind: 'miss', leads}` when meaningLeads gives an array. Hit, failed and blocked returns are unchanged.
- `releaseTerm()`: `out.did_you_mean = got.leads` only when `got.kind === 'miss'` and there is 1 or more lead. The wire payload stays `{raw: term}`.

## Verification (PROVEN, run before and after the commit)

| check | result |
|---|---|
| `node tests/test-411-canon-release.cjs` | exit 0, R1 to R7 pass (R1, R6, R7 were red at 411-03) |
| `node tests/test-366-gated-term-release.cjs` | exit 0, PASS 28 FAIL 0 |
| `node tests/test-366-mcp-release-route.cjs` | exit 0, PASS 13 FAIL 0 |
| `grep -c "did_you_mean" lib/core/research-planner/canon-release.cjs` | 1 |
| `grep -n "proposeRow" lib/core/research-planner/canon-release.cjs \| grep -c "lead"` | 0 |
| em dash or en dash in canon-release.cjs | none |
| test-411-shim | S1, S3, S4, S5 pass; S2, S6, S7 stay red (directive and description text, plans 411-05 and 411-07; no case depends on canon-release.cjs) |

## Must-haves

| truth | result |
|---|---|
| A not-found answer with meaning_candidates gives did_you_mean with at most 3 {kind, name} leads | R1 (PROVEN) |
| A lead is never a translation or canon_name; miss, release_miss 1, proposed false, 23-key audit row, result_ids [] unchanged | R3, R4 (PROVEN) |
| An old not-found answer and the normalize fallback answer give today's result object | R2, R5 (PROVEN) |
| did_you_mean reaches the host through the gate_answer chain_result | R7 (PROVEN) |

## Deviations from Plan

None in behavior. Notes:

1. The code was present uncommitted at the hand-off. The executor checked it against each acceptance criterion and must-have, found no gap, and committed it unchanged.
2. The plan says "name a string of 1 to 128 characters". The code uses the module helper `nonEmpty`, so a name of only whitespace is also dropped. This is stricter than the plan text and is in line with T-411-19.
3. Two extra constants (`LEAD_KINDS`, `LEAD_NAME_MAX`) hold the plan bounds. They are not in the plan symbol list and have no behavior of their own.

## Threat model

| id | result |
|---|---|
| T-411-18 | a lead never reaches proposeRow; outcome stays 'miss' (R3, grep check 0) |
| T-411-19 | type, kind and length checks in meaningLeads; invalid items dropped (R6); at most 3 (R1, R7) |
| T-411-20 | accepted: the wire payload stays {raw: term}; nothing new leaves the machine |

## Known Stubs

None.

## Self-Check: PASSED

- lib/core/research-planner/canon-release.cjs carries `meaningLeads`, `LEADS_MAX` and `did_you_mean` (PROVEN by grep).
- Commit 87b190d7f exists on main (PROVEN by `git log`).
