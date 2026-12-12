---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
plan: 07
subsystem: opportunity mode CLI (the file step)
tags: [minto, opportunity-pyramid, filing, gate-receipt, transaction, part-8, part-9, canary]
requires:
  - writeCloseLoop candidateOnly and writeOpportunityNode epistemic_type (plan 408-01)
  - reserved prefixes and elicitation off for opp-pyramid- gates (plan 408-02)
  - lib/core/opportunity-pyramid.cjs (plan 408-03)
  - scripts/opportunity-pyramid-run.cjs read subcommands (plan 408-06)
provides:
  - "scripts/opportunity-pyramid-run.cjs file --room DIR --record F --gate G1 [--gate G2]"
  - "lib/mcp/tools/views.cjs top-level exports fileArtifact and indexFiledArtifact"
  - "consumed marker memory_event opportunity_pyramid_filed:<record_sha256>"
  - "tests/test-408-script-file.cjs legs K1 to K19 and L1 to L14"
  - "tests/test-408-part8.cjs legs P4 and P5; SUBCOMMANDS holds all five"
affects: [408-08, 408-09]
tech-stack:
  added: []
  patterns: ["all checks on one read-only handle before any write; one withRoomTx with the marker re-check first and the marker last; typed throws map to refusals"]
key-files:
  created:
    - tests/test-408-script-file.cjs
  modified:
    - lib/mcp/tools/views.cjs
    - scripts/opportunity-pyramid-run.cjs
    - tests/test-408-part8.cjs
    - tests/test-408-script-read.cjs
decisions:
  - "408-07: a card 2 gate given without a card 1 gate refuses gate_required (hint draw card 1); a gate id that does not parse refuses gate_mismatch."
  - "408-07: the raised contract check compares kind, select_mode, subject_node_id, option ids and labels in order, and approving in order; header, descriptions and previews are not compared."
  - "408-07: a marker write that returns deduped true is treated as gate_already_used (another writer filed first)."
  - "408-07: gate_already_used and candidates_rolled_back after step 7 carry pyramid_filed true and the pyramid ids."
  - "408-07: the after-index module (lib/mcp/artifact-file-after-index.cjs) is not used; it re-reads provenance only, and the file step must prove that both the claim node and the Artifact node exist, which it reads itself."
metrics:
  completed: 2026-12-11
  tasks: 3
  commits: 5
---

# Phase 408 Plan 07: the file step of the opportunity pyramid CLI Summary

`file` files exactly what the person approved on the cards drawn for this record: it runs every check of design 5.3 steps 1 to 6 on one read-only handle and refuses with the design 5.4 reason before any byte or row is written; then it files the pyramid through `fileArtifact` and `indexFiledArtifact`, writes the chosen candidates and the consumed marker in one transaction that rolls back as a whole, resumes cleanly after a partial run, refuses a replay, and prints a receipt read back after the commit. A runtime canary proves the whole flow, filing included, makes zero network, process, Brain or Theo calls.

## Preconditions

- `bash scripts/rollback-checkpoint list`: `minto-opportunity-mode open` (PROVEN at the start of plan 408-06; no checkpoint row was touched since).
- 408-01, 408-02 and 408-06 SUMMARY files exist; test-408-writers 58/0, test-408-doors 23/0, test-408-script-read 62/0 (PROVEN).
- `git status --porcelain -- lib/mcp/tools/views.cjs` printed nothing; views.cjs was read at HEAD 786f8afd3, after quick tasks 261211-m7q and 261211-n4v (PROVEN).
- Plan start commit: 786f8afd3.

## Tasks

| Task | RED | GREEN | Legs |
|------|-----|-------|------|
| 1 views named exports and the file preflight (T2 script half, T7) | 0fc1cc68d | 28625f1a7 | K1 to K19 |
| 2 the writes, resume, transaction, rollback, receipt (T8, T9, T10, T14) | 415897d75 | 3a22929b2 | L1 to L14 |
| 3 the canary over file (T13, T23) | 27b8a7e83 (passed at once) | none needed | P4, P5 |

- RED runs: task 1 `passed=1 failed=18` (file answered usage; K17 passed already, because plan 408-02 built CTO-32); task 2 `passed=19 failed=14` (the preflight ended in not_implemented).
- `node tests/test-408-script-file.cjs`: `passed=33 failed=0` (19 K legs, 14 L legs), run 3 times.
- `node tests/test-408-part8.cjs`: `passed=7 failed=0` (P0 to P5).

## The file step as built

Checks, in this order, on one read-only handle closed in a finally:
1. readRecord and checkRecord: record_unreadable, record_not_json, check_failed.
2. identity; the room real path (room_not_found); the target file: a different frontmatter record_sha256 gives pyramid_exists, the same one sets the resume flag.
3. the read-only open (room_db_open_failed, never a created db); the consumed marker through readDoorEvent: gate_already_used.
4. gates: none gives gate_required; an id that does not parse, has another record12, repeats a card or names card 2 on a record with fewer than 3 candidates gives gate_mismatch; no card 1 gives gate_required. Per card: the newest raised attempt by probing readRaisedGate for attempts 1 to 99 (an older named attempt gives gate_superseded); readGateState with deps.now (unknown gate_required, open gate_not_answered, closed gate_closed, expired gate_expired); the raised contract against buildCard (gate_mismatch); readGateAnswerAnchor and answerMeaning (gate_not_approved, gate_mixed_answer, gate_mismatch). With 3 or more candidates a missing card 2 gives gate_required with hint "draw card 2" (CTO-25); a card 2 raised at or before the used card 1 gives gate_superseded (CTO-30).
5. each room source node exists: room_source_unknown.
6. each chosen candidate node id is free: candidate_exists with node_id, review_status and lifecycle.

Writes:
7. computeArtifactId(room, slug, H1 text, created) is the expected id. Not on disk: fileArtifact (section opportunity-bank/<slug>, epistemicType hypothesis, evidenceNodeIds the room sources) on a write handle closed in a finally, then indexFiledArtifact. On disk (CTO-26): fileArtifact again only when the claim:artifact node is missing, the index only when the Artifact node is missing. Both nodes must exist before step 8. Refusals: pyramid_write_failed, artifact_id_mismatch, pyramid_index_failed (the file stays).
8. deps.beforeTx; one navigation.withRoomTx: the marker re-check first (gate_already_used, CTO-33); writeCloseLoop with candidateOnly true, run_id opp-pyramid-<record12>, sessionId pyramid-<16 hex>, items with SUPPORTS per category (B.4) and the plan's extraProps; the marker through navigation.logMemoryEvent last. A failed summary or marker throws and the whole transaction rolls back: candidates_rolled_back with pyramid_filed true and the failures (CTO-27).
9. the receipt, read back on a read-only handle: resumed, record_sha256, pyramid {rel_path, artifact_id, claim_node_id, artifact_node_id}, candidates [{node_id, option_id, name, review_status, lifecycle, epistemic_type}], edges [{source_id, target_id, edge_type, review_status}], gates [{gate_id, card, attempt, answered_via}], marker {dedupe_key, found}.

Seams on deps (tests only; production passes none): now, fileArtifact, indexFiledArtifact, edgeWriter, logMemoryEvent, beforeTx.

Acceptance: `grep -c "candidateOnly: true"` prints 1; the writer-call grep prints 0; `git diff 786f8afd3 -- lib/mcp/tools/views.cjs | grep -c "^[-+][^-+]"` prints 3; the views identity check exits 0; the part8 'file' and finally check exits 0.

## Design 17 items

- "A real run of nested fileArtifact plus indexFiledArtifact": PROVEN by L1 (the file at opportunity-bank/<slug>/<slug>.md, the injected artifact_id equal to the precomputed id, the claim node with SOURCED_FROM to the room source, the Artifact node opportunity-bank/<slug>/<slug>) and by P4 under the spies.
- "Whether any reader other than listOpportunities reads opportunity-bank recursively": listOpportunities and computeOpportunityBankState do not count the folder (L11, PROVEN); harvestCandidates surfaces the candidate nodes and its bank-name dedup does not drop them (L12, L14, PROVEN). Other readers that name opportunity-bank (for example lib/core/room-render-analyze.cjs, lib/wiki/page-renderer.cjs, lib/vault/room-scanner.cjs, lib/quickview/server.cjs, lib/core/section-registry.cjs) were not exercised: UNVERIFIED. Plan 408-09 sweep is the next evidence.

## Guards (rule I.6), AFTER table at 27b8a7e83

Output in `/tmp/claude-1000/s/295605194505/scratchpad/p408-07/` (outside the repo).

| Guard | Exit | Summary line | Compared with the 408-06 AFTER table |
|-------|------|--------------|----------------------|
| `bash tests/run-all-407.sh` (direct) | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` | same 4 KNOWN labels |
| `bash tests/run-all-261211-n4v.sh`, run 1 (19:23 to 19:43, machine load average 40 to 67) | 1 | `PASSED=17 FAILED=1 SKIPPED=0 KNOWN=1`; nested m7q `PASSED=35 FAILED=2` | external: see the note below |
| `bash tests/run-all-261211-n4v.sh`, run 2 (19:58 to 20:03, load average under 6) | 0 | `PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1` | same (KNOWN test-234-plugin-root-migrated) |
| nested m7q (run 2) | 0 | `PASSED=37 FAILED=0 SKIPPED=0 KNOWN=0` | same |
| nested 407 (run 2) | 0 | `PASSED=44 FAILED=0 SKIPPED=0 KNOWN=4` | same |
| nested k2m (run 2) | 0 | `PASSED=24 FAILED=0 SKIPPED=0 KNOWN=1` | same |
| nested j90 (run 2) | 0 | `PASSED=22 FAILED=0 SKIPPED=0 KNOWN=1` | same |
| `node tests/test-369-writer-inventory.cjs` | 0 | `PASS=31 FAIL=0` | same; no new mutation site |
| `node tests/test-366-canon-at-filing.cjs` | 0 | `PASS: 25 FAIL: 0` | green |
| `node tests/test-400-3-mcp-filing-index.cjs` | 0 | `25 passed, 0 failed` | green |
| `node tests/test-qa02-lane-a.cjs` | 0 | `# pass 7`, `# fail 0` | green |
| `node tests/test-271-plugin-path-anchoring.cjs` | 0 | `19 passed, 0 failed` | same |
| `node tests/test-274-script-invocation-anchoring.cjs` | 0 | `20 passed, 0 failed` | same |
| `node tests/test-223-close-loop.cjs` | 0 | `passed=45 failed=0` | same; file unedited |
| `node tests/test-223-intel-pipeline.cjs` | 0 | `39 passed, 0 failed` | same; file unedited |
| `node tests/test-261006-0hl-close-loop-cli.cjs` | 0 | `passed=13 failed=0` | same |
| `node tests/test-270-tool-schema-budget.cjs` | 0 | `5 passed, 0 failed` | same; no pin moved |
| `node tests/test-384-s7-mcp-start.cjs` | 0 | `ALL PASS` | same |
| `node tests/test-267-mcpv2-registration-api.cjs` | 0 | `PASS=100 FAIL=0` | same |
| `node tests/test-267-mcpv2-prompts.cjs` | 0 | `PASS=26 FAIL=0` | same |
| `node tests/test-407-freeze-pin.cjs` | 0 | `all passed` | same; agents/decision-auditor.md unedited |
| `node scripts/build-connector-registry.cjs --check` | 0 | no drift | the views export change moves no generated file |
| every `tests/test-408-*.cjs` | 0 | agent 66/0, doors 23/0, module 183/0, part8 7/0, reference 67/0, script-read 63/0, script-file 33/0, writers 58/0 | green |

Note on run 1 (external, recorded, not fixed): another session ran the Theo test suites (vitest, tsc, python probes) on the same machine, and the load average went to 67. Two legs failed: test-367-catchup-cli in the nested 407 run (14 legs, every one `budget_exhausted` or a time limit, for example `AC10 ... max 1554 ms over 200 batches`), and test-354-concurrency-surfaces K4 (the known browser-timing flake: `clicking save on the stale base_revision returns 409`). test-367-catchup-cli alone at load average 60 also failed (57/14, the same time-budget legs); alone at load average 5 it passed (`71 passed, 0 failed`). The full run 2 at low load ended FAILED=0. No file of this plan is on the path of either test (test-367 indexes through graph-ops; test-354 K4 is a browser save race).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] tests/test-408-script-read.cjs S6 expected file to answer usage**
- Found during: Task 1 GREEN.
- Issue: the plan 408-06 leg "file before plan 408-07" asserted usage; file is live now. The plan's files_modified does not list this test.
- Fix: the leg now checks the two usage errors of file (no --record, no --room). `passed=63 failed=0`.
- Commit: 28625f1a7.

**2. [Rule 1 - Bug] K18 counted SQLite reader files as writes**
- Found during: Task 1 GREEN.
- Issue: the room tree snapshot listed room.db-wal and room.db-shm, which SQLite creates for a read-only connection and may not delete; every refusal then looked like a write.
- Fix: the snapshot leaves out those two journal files; the node and edge counts still cover room.db. The script writes nothing in a refusal (PROVEN by the counts and the tree).
- Commit: 28625f1a7.

### Interpretations (no design decision added)

See the key decisions in the frontmatter. Each fills a case that design 5.3, 5.4 and the plan leave open, inside the plan's reason set.

## Known Stubs

None.

## Threat Flags

None beyond the plan's register. T-408-29 (K7, K12), T-408-31 (L3, L7), T-408-32 (K18, L5, L6), T-408-33 (K11), T-408-34 (P4) and T-408-45 (L1, L14) are mitigated as planned; T-408-30 and T-408-35 stay accepted (gate_answered_via is on every candidate; K3 shows the honest refusal).

## Self-Check: PASSED

- Files exist: scripts/opportunity-pyramid-run.cjs, tests/test-408-script-file.cjs, tests/test-408-part8.cjs, lib/mcp/tools/views.cjs.
- Commits exist on main: 0fc1cc68d, 28625f1a7, 415897d75, 3a22929b2, 27b8a7e83.
- `grep -cP "[\x{2013}\x{2014}]"` prints 0 for every changed file and this SUMMARY.

## Report

STATUS: DONE
CHANGED: 0fc1cc68d, 28625f1a7, 415897d75, 3a22929b2, 27b8a7e83 (lib/mcp/tools/views.cjs, scripts/opportunity-pyramid-run.cjs, tests/test-408-script-file.cjs, tests/test-408-part8.cjs, tests/test-408-script-read.cjs); this SUMMARY.
VERIFIED: test-408-script-file passed=33 failed=0; test-408-part8 passed=7 failed=0; every acceptance command of the plan; the guard table above.
UNVERIFIED: readers of opportunity-bank other than listOpportunities, computeOpportunityBankState and harvestCandidates; a Windows run of the file step; the step against a large room (the attempt probe reads up to 198 raise rows by dedupe key).
RISKS: test-367-catchup-cli and test-354 K4 fail under heavy machine load from other sessions (run 1); the low-load rerun is green. The attempt probe runs readRaisedGate 99 times per card, and each call scans the memory_event rows by JSON key; on a room with many thousand events the preflight can take seconds. A pyramid filed and then rolled back stays on disk with its claim and Artifact nodes; the receipt says so (pyramid_filed true) and a rerun resumes.
NEXT: run plan 408-08.
