# Phase 415 deferred items

## From 415-04 (pre-existing, out of scope)

- **Root artifact id equals its section id.** In `lib/core/lazygraph-ops.cjs` `_indexArtifactBody`, a root file `note.md` gets artifact id `note` and section `note` (first path segment). The Artifact upsert is then overwritten by the Section upsert of the same id, so every root file reads as `type: Section` in `nodes`, with a `BELONGS_TO` self-edge. Seen in tests/test-415-scaffold-hub-files.cjs H7 and H8; the test treats "node plus BELONGS_TO edge" as the indexed marker. Not caused by 415; not fixed here.

## From 415-08 (pre-existing, out of scope)

- **tests/test-367-governed-census.cjs fails on `commit_decision`.** The census leg "every live tool name is in GOVERNED or PURE_READ" names `commit_decision` (registered by 407-04). The same failure shows at commit 16017b844 (before the 415-08 code change), run in a scratch worktree. Not fixed here.
- **tests/test-195-recursive-reconcile.cjs (run-all-195 FCM-01/02) fails pass-2 idempotence:** `pass-2 must upsert nothing; got 16`. The test builds its own fractal in a temp dir and does not call birth, room_bind, openRoom or graph-catchup. Same failure at 16017b844 in a scratch worktree. Not fixed here.
- **tests/test-36925-injection.cjs J6 is flaky:** the two `context_assemble` replies differ only in `_meta.reply_bytes`, which counts the leg timing digits that the test strips (`legTimingsMs`). At 16017b844 it failed 2 of 5 runs. Not fixed here.
- **tests/test-vi3-icm-walk.cjs I8c fails** (`tagged` 2, expected 3) at 16017b844 too. Not fixed here.
- **The ICM walk (lib/core/doctor/icm-walk-module.cjs) counts the hub files as authored.** AGENTS.md and ONTOLOGY.md mark their generated block with sentinel lines, which `GENERATED_RE` does not match. The I5 pin in test-vi3 moved (root 4/1 to 7/1). A later plan can decide whether the walk should read the hub sentinel as a generated marker.

## From 415-09 (pre-existing, out of scope)

- **tests/test-341-retired-classes-a-h.cjs arm 2 and tests/test-341-retired-topology-halves.cjs arm 3 pin the doctor registry at 29 entries.** The registry held 35 before 415-09 (36 after), so both arms failed before this plan. tests/test-353-doctor-section-ruling.cjs carries the measured count and moved 35 to 36 here. Not fixed here.

## From 415-10 and 415-11 (pre-existing, out of scope)

- **tests/test-36925-injection.cjs J6 (from 415-08): fixed in 415-10** (1cf6656ee). The compare now strips `_meta.reply_bytes` with `legTimingsMs` and checks the two sizes apart, minus the timing width.
- **tests/test-198-contract-schema.test.cjs** fails on `eureka_capability_job_forget schema PARSES a synthesized sample input`. Same failure at b0cba4143 in a scratch worktree.
- **tests/test-369-gate-mirror-shell.cjs arms 3 and 4 are flaky** (`database is locked` on a read-only open while the daemon writes). At b0cba4143: 3 of 6 runs failed; at f19a18b14: 4 of 7.
- **tests/test-354-concurrency-surfaces.cjs K2 is flaky under load** (a forked CLI writer gives up after 20 lock attempts). It passed 2 of 2 runs alone.
- **run-all-354 framework command ledger (THEO-01)**: `plugin_version drift: ledger=2.0.0-beta.48 repo=2.0.0-beta.112`.
- **run-all-340 GCU367-11** (tests/test-canon-entry-42-card-answer-confirm-floor.cjs, "entry 42 names Phase 367 and OR-1") and **tests/test-canon-crossref-completeness.cjs** (Part 9 proposed heading): both fail at b0cba4143.
- **tests/test-143.2-doctrine-presence.cjs D-01** (expected 19 level-2 headings, found 20): fails at b0cba4143.
- **tests/test-36925-brief-wiring.cjs BW2 to BW5 and tests/test-36925-practical.cjs P2 and P6** fail at 3c806f40e (the parent of the first 415 commit), so 415 did not cause them.
- **run-all-408 payload ceiling arm 1** records the hygiene-only signature, but `run-harness --check` now fails on `session-start-verification` (machine state: the last session-start verification failed, install-state). Not code.
- **tests/test-3696-persona-drift.cjs R2** is red only in a tree that holds the gitignored `.planning/research/cool-ui-style-reference.md` (the run-all-411 signature allows it).

## From 415-16 (pre-existing, out of scope)

- **tests/test-unknowns-corpus-adapter.cjs and tests/test-unknowns-proxy-oracle.cjs fail in their fixture setup**: `fixture confirm failed ... evidence_claim_non_promotable` and `seed confirm failed: evidence_claim_non_promotable`. Both seed an EvidenceClaim and confirm it, which the Phase 181 NON_PROMOTABLE guard refuses. Same failure at 55ecd8112 (before any 415-13 to 415-16 change), run in a scratch worktree. The 415-16 corpus-adapter filter is covered by tests/test-415-concept-terms.cjs N8 instead. Not fixed here.
