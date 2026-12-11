# Phase 407 kill test: result (retro replay)

Plan 407-07, 2026-12-11. Pre-registration: `407-KILL-TEST-PREREG.md`, frozen by Codex at
2026-12-11T06:45:19Z, slot table SHA-256
`553b9ee35470e024216ae5f25a9fb3723eb63ea2d391075df45d6972d2b4c00a` (recomputed at run time:
equal). This file holds counts, rates, hashes and the verdict only. It holds no room text.

Verdict: NOT RUN

## Why NOT RUN

The frozen Decision rule says: "NOT RUN when the labelled sample is below N_failed_min
failed items or below N_held_min held items. A NOT RUN result is never reported as passed."

The retro corpus has 0 packets (plan 407-05: 14 items found by the item rule, 14
excluded: no_file_at_source_path 11, no_filing_commit 3). The labeller ran 0 times. So the
labelled sample is 0 failed items (minimum 10) and 0 held items (minimum 20). No arm ran,
no triage ran, no score sheet exists, and nothing was unsealed.

NOT RUN is not PASS. It is not FAIL. It gives no evidence for or against the audit.

## Slot table

| Slot | Frozen value | Measured | Result |
|---|---|---|---|
| N_failed_min | 10 items | 0 failed items | below minimum |
| N_held_min | 20 items | 0 held items | below minimum |
| R | 3 runs per item per arm | 0 runs | not run |
| M | 3 hits | not measured | not applied (NOT RUN) |
| H | 0.5 body findings per held item | not measured | not applied (NOT RUN) |
| V | 0.70 | not measured | not applied (NOT RUN) |
| L | 60 seconds | not measured | not applied (NOT RUN) |
| T | 12000 tokens | not measured | not applied (NOT RUN) |
| window_end | 2027-06-11 | not reached | the prospective replay reads held at this date |
| prospective_replay_date | 2027-06-18 | not reached | the prospective replay runs on this date |
| model | claude-opus-5-5 | no run | not run |

## Sample and run counts

- Items found by the item rule: 14. Items with a packet: 0.
- Labelled: 0. Commitment failed: 0. Commitment held: 0. Open: 0.
- Arm runs: arm 1 0, arm 2 0. failed_run: arm 1 0, arm 2 0.
- Triage runs: 0. Score sheet: none. Arm key: none.
- run-report.json sha256 (outside git): `486bb77cd8900d9c640117818d8dc6d9a5201187c332bcfcb0a8d7025d6a6d01`

## Q3 override counts

Read 2026-12-11 with `node kill-test/score.cjs q3`, read only (SQLite `mode=ro` through
`navigation.openRoomDbReadOnlyForCaller`), over the 45 rooms of the corpus scope; 5 rooms
have no room.db.

| Class (commit_verb x answered_via) | Frozen rate | Overrides | Door commitments of the verb | Measured rate | Past the rate |
|---|---|---|---|---|---|
| pursue x browser_nonce | 0.10 | 0 | 0 | none (no commitment) | no |
| pursue x mcp_relayed | 0.10 | 0 | 0 | none (no commitment) | no |
| adopt x browser_nonce | 0.10 | 0 | 0 | none (no commitment) | no |
| adopt x mcp_relayed | 0.10 | 0 | 0 | none (no commitment) | no |
| recommend x browser_nonce | 0.10 | 0 | 0 | none (no commitment) | no |
| recommend x mcp_relayed | 0.10 | 0 | 0 | none (no commitment) | no |

No class is past its rate. No owner review item is opened. Nothing changes automatically
(Q3). Override events outside the six classes: 0.

## Q9 and Q5 consequence

- The result is NOT RUN, so Q9 does not apply: no owner review item, no revise-and-replay.
- Q5: the block stays armed. The kill test does not gate the build.
- The prospective replay date stands: 2027-06-18, after window_end 2027-06-11, with the
  same minimums (10 failed, 20 held). If the prospective sample is also below a minimum,
  that result is NOT RUN too.

## Owner blind-scoring gate (Q4)

Deferred to the prospective replay on 2027-06-18. No score sheet exists, so no owner
action is due now.

## Stated limits

- Blinding is to arm, not to outcome (design 4.9). The triage agent reads the packet, which
  holds no outcome; the scorer later reads the recorded cause.
- Every retro packet would be text-only (`packet_mode: text`): no room tracks room.db in
  git (pre-registration, Snapshot source per room).
- The retro corpus could not give a result at any positive minimum. Only the prospective
  corpus can.

## Open readings for the prospective replay (UNRULED, not frozen)

The pre-registration does not spell out these computations. `kill-test/score.cjs` names the
reading it uses for each one. Each one needs a Codex ruling before 2027-06-18. None of them
changes a frozen value.

1. Hits per arm: the sum over failed items of (runs with at least one matched body
   objection) / R. The scorer also prints matched findings per arm and items hit in any run.
2. H: arm 1 body findings (either kind) per completed arm 1 audit on held items.
3. V: over failed items where arm 1 has a matched body objection in any run, the share of
   arm 1 runs that hold one. No such item gives no V, which does not hold.
4. L: the median of the envelope `duration_ms`, else the wall clock, in seconds.
5. T: the median of input, output, cache creation and cache read tokens.
6. Arm 1 stdin: `{run_id, packet_hash, packet}` (the agent input contract asks for both ids
   in the dispatch prompt); arm 2 stdin: the packet JSON only.
7. Q3 denominator: committed door commitments per commit_verb, because the commitment row
   carries no `answered_via`.
8. The envelope field names of the installed CLI (`claude` 2.1.345) are not proven: no run
   was made. The runner stores the whole envelope.
9. No builder exists yet for the prospective corpus (door commitments after the build).
   `build-corpus.cjs` builds the retro corpus only.
