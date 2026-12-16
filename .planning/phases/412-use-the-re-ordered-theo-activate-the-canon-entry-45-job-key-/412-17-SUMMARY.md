---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 17
subsystem: theo-go-live
tags: [theo, render, ci, attestation, deploy]
requires: ["412-16"]
provides: ["hosted Theo b365daea attested", "Render theo-mcp autoDeployTrigger checksPass", "DEPLOYED line for jsagi-e5"]
affects: ["412-18", "412-19", "412-20"]
tech-stack:
  added: []
  patterns: ["deploy only after CI checks pass", "reviewed fast-forward push gate (T10)"]
key-files:
  created: []
  modified: [".planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-SYNC.md"]
decisions:
  - "Release sha moved from 43fff39d to b365daea (43fff39d plus one test-only Theo commit) so the hosted build attests nest_no_forwarding."
metrics:
  completed: 2026-12-16
  tasks: 3
requirements: [JOBK-26]
status: complete
---

# Phase 412 Plan 17: Theo go-live after CI Summary

Theo main moved 7e28c4ad -> 43fff39d (19 reviewed commits) -> b365daea (one test-only fix) by fast-forward, Render theo-mcp now deploys only after CI checks pass, and hosted theo_health on b365daea is attested with destinationVerdict ok, vocabulary snapshot version 2 persona enums and anchor_fulltext search.

The work ran in an earlier session. The record is 412-SYNC.md sections "Go-live T7 step 2", "Go-live T7 step 3: BLOCKED at attestation", "Go-live T7 step 3 resolved" and the DEPLOYED line, commits 34dbc50bf, eef41e9f6, 6181d04b4 and ed02443e6. This summary was written from that record in a closing session (2026-12-16). The closing session repeated no Theo action, push or deploy.

## Tasks

| Task | Name | Record | Result |
|------|------|--------|--------|
| 1 | Green CI on origin/phase412-ci at 43fff39d | 412-SYNC.md step 2; commit 34dbc50bf | CI run 49514833719 success (jobs verify, no-forwarding) |
| 2 | Owner sets Render Auto-Deploy; WRITER-READY | 412-SYNC.md Render CI gate and step 2; commit eef41e9f6 | Read-back autoDeployTrigger "checksPass", updatedAt 2026-12-16T09:23:56Z; WRITER-READY recorded (theo-context 83d2df0) |
| 3 | Reviewed fast-forward, deploy after CI, live checks, DEPLOYED | 412-SYNC.md step 3 and step 3 resolved; commits 6181d04b4, ed02443e6 | 43fff39d deployed unattested (blocked); fix b365daea pushed, CI green, deployed, attested; DEPLOYED line recorded |

## must_haves check (against 412-SYNC.md)

| # | Truth | Verdict | Evidence |
|---|-------|---------|----------|
| 1 | One green CI run (verify and audit jobs) on origin/phase412-ci at 43fff39d | MET | Run 49514833719, headSha 43fff39d, success; jobs "verify" and "no-forwarding" (the audit job has the name no-forwarding) |
| 2 | Owner set After CI Checks Pass and WRITER-READY before origin/main moved | MET | Render read-back checksPass at 09:23:56Z; first push recorded after it (deploy 09:31:25Z) |
| 3 | Every commit ahead reviewed; fast-forward to 43fff39d without force | MET WITH GAP | SYNC: 19 expected commits in order, no src/generated/, 7e28c4ad ancestor, push 7e28c4ad..43fff39d fast-forward. SYNC has one summary line, not the 19 one-line reviews the plan asked for. Closing session re-read (read only, local refs): 7e28c4ad..43fff39d touches no protected path |
| 4 | Hosted theo_health on 43fff39d attested; persona enums served; anchor_fulltext | MET ON b365daea (deviation) | 43fff39d served with attested false (not_attested). b365daea: attested true, dirty false, build_sha equal, destinationVerdict ok, persona_hats 6, persona_archetypes 7, anchor_fulltext |
| 5 | DEPLOYED line with sha and vocabulary_sha256 recorded and handed over | MET (sha differs) | `DEPLOYED b365daea5fc9bf94624a37a76eb8b61156d45225 vocabulary_sha256 d16d17c08530fe7486d36d1541fb27df7d4b2eff89d652a334e7a63ca34b7ac5` |
| 6 | No Theo code in this plan; job_key_channel stays false | MET WITH NOTE | Plan wrote no Theo code; the fix ran as Theo quick task 261216-g4y (test file only). data/part8-activations.json: job_key_channel false, words_leg false (read 2026-12-16) |

Artifact check: 412-SYNC.md contains a DEPLOYED line, but it names b365daea, not "DEPLOYED 43fff39d" as the plan artifact pattern says. See the deviation.

## Closing read (2026-12-16T15:45:46Z, read only)

Plugin brain-client callTool('theo_health', {}) against hosted Theo, no room bound:
- build_stamp.sha b365daea5fc9bf94624a37a76eb8b61156d45225, builtAt 2026-12-16T09:48:43Z, dirty false.
- served_as hosted; nest_no_forwarding.attested true, build_sha b365daea; destinationVerdict {ok: true}.
- nest_contract canon_sha256 198cffa85325413864f85087b425bd63fb08179bda3904e3aea61a15c615eb3c.
- The same read also took vocabulary_snapshot {} (vocabulary_sha256 d16d17c0..., unchanged) and nest_contract {} for plan 18.

## Deviations from Plan

**1. [Rule 3 - Blocking] Release sha is b365daea, not 43fff39d**
- Found during: Task 3.
- Issue: Render build of 43fff39d ran the postbuild nest isolation audit with THEO_ANCHOR_SEARCH set from the service env. Case (f) of tests/unit/storage-audit.test.ts failed, so attestation was withheld and destinationVerdict gave not_attested. GitHub CI sets no such variable, so CI was green.
- Fix: Theo quick task 261216-g4y, commit b365daea5fc9bf94624a37a76eb8b61156d45225: the audit's plain case clears THEO_ANCHOR_SEARCH and THEO_HYBRID_SEARCH. One commit ahead reviewed, pushed by fast-forward, CI green, Render deployed after checks pass.
- Effect: no served code changed. vocabulary_sha256 and canon_sha256 equal the 43fff39d values. Plans 18 to 20 use b365daea as the hosted build.

**2. [Process] 19 per-commit review lines are not in 412-SYNC.md**
- The SYNC records the review result as one summary line. The closing session re-checked the protected paths read only on local refs and found no hit in 7e28c4ad..43fff39d.

**3. [Process] b365daea touches a path the 412-SYNC.md rules protect**
- The closing read found that b365daea adds one row (quick task 261216-g4y) to Theo .planning/STATE.md. The 412-SYNC.md hard rules list Theo .planning/STATE.md as a path not to edit. The row is a GSD quick-task log line, not served code. jsagi-e5 is not recorded as told.

## Known Stubs

None.

## Threat Flags

None. The deploy path is the plan's: Render deploys only after CI checks pass.

STATUS: DONE
CHANGED: Theo main 7e28c4ad -> 43fff39d -> b365daea (fast-forward, earlier session); Render theo-mcp autoDeployTrigger checksPass (owner set, read back); 412-SYNC.md step 2 and step 3 sections (commits 34dbc50bf, eef41e9f6, 6181d04b4, ed02443e6). Closing session: this summary only.
VERIFIED: hosted theo_health read 2026-12-16T15:45:46Z: build b365daea, dirty false, attested true, destinationVerdict ok, vocabulary_sha256 d16d17c0... (PROVEN). CI runs 49514833719 and 49763522493 green and the b365daea CI green (from 412-SYNC.md, not re-run).
UNVERIFIED: brain_ask anchor_fulltext not re-read in the closing session (412-SYNC.md records it); hosted latency (owner exception, Theo todo 2026-12-15-p58-hosted-anchor-latency).
RISKS: 43fff39d served unattested for about 18 minutes (scoped reads refused, fail closed as designed). b365daea edits Theo .planning/STATE.md (one quick-task row), a path the 412-SYNC.md rules protect.
NEXT: send jsagi-e5 the line "DEPLOYED b365daea5fc9bf94624a37a76eb8b61156d45225 vocabulary_sha256 d16d17c08530fe7486d36d1541fb27df7d4b2eff89d652a334e7a63ca34b7ac5" and tell jsagi-e5 that b365daea adds one row to Theo .planning/STATE.md.

## Self-Check: PASSED
- 412-SYNC.md step 2, step 3, step 3 resolved and DEPLOYED line: FOUND.
- Commits 34dbc50bf, eef41e9f6, 6181d04b4, ed02443e6: FOUND in work/412-close history.
