---
phase: quick-261211-m7q
plan: 01
quick_id: 261211-m7q
status: complete
subsystem: meeting filing (claim writer, MCP meeting tool, artifact_file, indexer, CLI file-meeting)
tags: [meeting, claims, provenance, date-gate, cli, sqlite, tdd]
requires: [quick 261211-k2m complete, quick 261211-j90 complete]
provides:
  - typed-claim.cjs meetingClaimKey, meetingClaimParams, MEETING_KEY_RE and the cross-session meeting key upsert
  - the meeting tool claim branch behind the write-path gate
  - artifact_file filename <meeting_id>/transcript in section meetings
  - has_event_date and valid_at on indexed meeting nodes, valid_from on insert
  - lib/core/meeting-filing.cjs with fileMeetingTranscript and writeMeetingClaims
  - mindrian-tools.cjs meeting file-transcript and meeting claims
  - the repair room_birth class
  - tests/run-all-261211-m7q.sh
affects: [commands/file-meeting.md, skills/file-meeting/SKILL.md, references/meeting/filing-protocol.md, data/decision-audit-theo-recipe.json]
tech-stack:
  added: []
  patterns: [one shared builder for MCP and CLI claim params, payload files plus paths-only command lines, one write unit per batch with a post-condition]
key-files:
  created:
    - lib/core/meeting-filing.cjs
    - tests/test-261211-m7q-meeting-claim-identity.cjs
    - tests/test-261211-m7q-meeting-target-and-date.cjs
    - tests/test-261211-m7q-cli-meeting-command.cjs
    - tests/run-all-261211-m7q.sh
    - .planning/seeds/SEED-175-file-meeting-claims-before-f8-and-fanout-readback.md
  modified:
    - lib/core/navigation/typed-claim.cjs
    - lib/core/navigation.cjs
    - lib/mcp/tool-router.cjs
    - lib/mcp/tools/views.cjs
    - lib/core/lazygraph-ops.cjs
    - lib/core/claim-provenance-repair.cjs
    - scripts/repair-claim-provenance.cjs
    - scripts/mindrian-tools.cjs
    - references/meeting/filing-protocol.md
    - commands/file-meeting.md
    - skills/file-meeting/SKILL.md
    - tests/test-354-concurrency-surfaces.cjs
    - tests/test-claim-caller-busy.cjs
    - data/decision-audit-theo-recipe.json (added task, 407-theo-recipe)
    - docs/THEO-CONSUMPTION.md (added task)
    - tests/test-407-theo-sync.cjs (added task)
decisions:
  - "A meeting key re-file reuses the earliest base claim row of that key from any session (D15); CLAIM_NODE_ID is unchanged."
  - "The meeting tool claim branch uses the claim_write write-path gate and payload (D14); the gate itself is unchanged."
  - "One meeting has one file and node on both surfaces: meetings/<id>/transcript.md, node meetings/<id>/transcript (D13)."
  - "The CLI files the transcript and the claims with two mindrian-tools subcommands over lib/core/meeting-filing.cjs; payloads are files, command lines hold paths only (D1 to D3, D6 to D10)."
  - "writeMeetingClaims refuses an unparseable meeting_date and an invalid session_id instead of falling back (stricter than the plan contract)."
  - "The decision-audit sidecar status takes the Theo recipe status of the read (approved), as the orchestrator instructed, not the word cited."
metrics:
  completed: 2026-12-11
  tasks: 3 plus 1 added task
  commits: 8 (6 for the plan, 2 for the added task)
---

# Quick 261211-m7q: live meeting-run defects Summary

One meeting claim is now one node across sessions and surfaces, the meeting tool writes a claim only where its remedy can run, both surfaces file and link to meetings/<id>/transcript, the meeting node carries its human-owned date, and the CLI files the transcript and the claims with two runnable commands that use the MCP tool's own claim builder.

## Root causes (file and line at M7Q_BASE 3bca33815 unless marked)

- D14: the write-path gate is a per-handler check (lib/mcp/mcp-first-flag.cjs:131, called first in claim.cjs:126 and views.cjs:679). The meeting tool claim branch (tool-router.cjs:1848 to 1898) had no gate, so an unidentified host wrote a claim whose remedy (artifact_file) refused.
- D15: CLAIM_NODE_ID puts the session id in the node id (typed-claim.cjs:140 to 145) and resolveBaseId looked only in this session (typed-claim.cjs:187 to 206), so a re-file from a new session made a second node.
- D13: artifact_file wrote only <section>/<basename>.md (views.cjs:130 to 134, 347), while the CLI archive is meetings/<id>/transcript.md; the two remedies named different files.
- D1: commands/file-meeting.md:368 required './lib/core/temporal/date-sync-gate.cjs', a working-folder path.
- D2: requireValidAt only returns valid_at (date-sync-gate.cjs:198 to 247); the indexer built Artifact properties without it and passed no valid_from (lazygraph-ops.cjs:620 to 635).
- D3: sync edges need opts.db and opts.relatesTo (date-sync-gate.cjs:142 to 146); the command passed neither.
- D6 to D10: the CLI param block described options in prose; the key builder lived only in the MCP handler (tool-router.cjs:1874 to 1881).
- D16: meetings is a structural folder, not a section (section-registry.cjs:38 to 44), so artifact_file answers section_job_unresolved; no text said so.
- D17: the room birth claim (room-birth.cjs:1288 to 1293) went to Cannot resolve in the repair (claim-provenance-repair.cjs:77 to 99, 139).

## Commits

| Task | Commit | Kind | What |
|------|--------|------|------|
| 1 | 730c2ed31 | test | failing legs I1 to I11 (claim identity, gated tool) |
| 1 | ed6a45bf2 | fix | meetingClaimParams, cross-session meeting key upsert, gated meeting tool |
| 2 | a39d48d05 | test | failing legs T1 to T8 (meeting target, dated nodes, birth class) |
| 2 | a2ac6d6f7 | fix | artifact_file meeting folder form, has_event_date and valid_at on the node, room_birth class, protocol text |
| 3 | c1a4dc00e | test | failing legs C1 to C11 (69 of 90 checks failed) |
| 3 | b5795230a | fix | meeting-filing.cjs, the two subcommands, command text and mirror, SEED-175, the aggregator |
| added | 067fab3f2 | test(407-theo-recipe) | leg S13 pins the real read values (RED: S13 failed) |
| added | be8540d89 | feat(407-theo-recipe) | the sidecar holds the read; THEO-CONSUMPTION.md no longer says pending |

## Task 3 detail

- lib/core/meeting-filing.cjs (new). fileMeetingTranscript: validates the meeting id, the body (no frontmatter, 5 MB cap) and relates_to (0 to 20 ids, 1 to 300 characters); refuses room_db_missing before any write; runs requireValidAt and returns GATE_BLOCK unchanged; writes the frontmatter meeting_id, meeting_date, valid_at (ISO) and has_event_date: true with assertRealpathContained and writeFileContained; refuses transcript_exists on other bytes; indexes with runCascade (trigger cli-hook, indexOnly) and requires graphIndex.status ok and the node id; writes the sync edges in one write unit (meeting_sync_edges) with a post-condition of one INFORMS date_sync row per id. writeMeetingClaims: validates the whole batch first (invalid_claim with index, claim_index_required, claim_key_duplicate), finds the meeting node through meetingArtifactCandidates, defaults meeting_date to the node valid_at, resolves the session id (file value, else CLAUDE_CODE_SESSION_ID, else cli-<meeting_id>), writes every claim with meetingClaimParams in one write unit (meeting_claim_batch), aborts on any unlinked claim, checks one SOURCED_FROM row per claim, and maps busy to room_db_busy retryable. Outputs never hold claim text.
- scripts/mindrian-tools.cjs: meeting file-transcript and meeting claims, with USAGE lines; exit 0 ok, 3 GATE_BLOCK, 1 refusal, 2 usage; output flushed before exit.
- commands/file-meeting.md and the generated mirror: Step 1c carries the answer into meeting.json; Step 2b uses the private mktemp folder, the Write tool, one file-transcript line, the exit 0 / exit 3 / non-zero exit rules, the structural meetings folder line (D16), one index-only cascade line for a re-index with the graphIndex.status rule (D4), and $ROOM_DIR only (D5); no node -e and no working-folder require. Step 3b sub-step 1 and 5 state the meeting key rule instead of the same-session rule; sub-step 5 names the claims line, the claim_index rule, the date and session defaults and the all-or-none unit.
- D18: no change (the gate answers match the card text).

## Moved pins

- Task 1: tests/test-354-concurrency-surfaces.cjs K3 fake server declares claude-code; tests/test-claim-caller-busy.cjs [file-meeting] leg declares claude-code (see Task 1 notes). writeClaimNode stays at typed-claim.cjs:385.
- Task 2: none.
- Task 3: none. test-347: writeClaimNode count 5 before and after, 1 literal call site before and after. k2m L1 to L4 tokens hold.
- Added task: tests/test-407-theo-sync.cjs S13 moved from recipe_id null, recipe_version null, read_at null, status "none (no Theo recipe yet)" to recipe_id "decision-audit", recipe_version 1, read_at "2026-12-11T13:35:56.423Z", status "approved".

## Three surfaces

| Fix | Claude Code CLI and local Desktop Code tab | Cloud Desktop Code tab | Desktop chat |
|-----|--------------------------------------------|------------------------|--------------|
| D14 gate | claude-code allowed (case 2), no change | No room; unchanged | claude-ai allowed (case 3); an unknown name refuses like claim_write |
| D15 upsert | CLI claims command and MCP tool converge on one node (C6, C7) | No room | an MCP re-file updates the same node |
| D13 target | file-transcript writes meetings/<id>/transcript.md | No room | artifact_file filename <id>/transcript writes the same file |
| D1 to D3, D6 to D10 | the two subcommands | No room | no scripts on chat; the MCP tool uses the same builder; the indexer reads the same frontmatter |
| D16, D17 | command text; repair report line | No room | protocol text; the repair stays CLI only |

## Verification

- node tests/test-261211-m7q-cli-meeting-command.cjs: 95 passed, 0 failed (ambient and with MINDRIAN_MCP_FIRST unset).
- bash tests/run-all-261211-m7q.sh after b5795230a: PASSED=36 FAILED=0 SKIPPED=0 KNOWN=1 (test-369-writer-inventory, the k2m signatures). Inside it: run-all-261211-k2m PASSED=23 FAILED=0 KNOWN=2, run-all-261211-j90 PASSED=21 FAILED=0 KNOWN=2, run-all-407 PASSED=44 FAILED=0 KNOWN=4.
- Runs after be8540d89: run 2 and run 3 gave PASSED=35 FAILED=1; the one red was test-354-concurrency-surfaces leg K4 ("conflict banner was hidden after the 409 save attempt", a headless browser timing check read at once after the 409 response). It passed alone 7 times (3 plain, 4 under a 12-core CPU load), the base copy at M7Q_BASE passed 4 times under the same load, and it passed after the run-all-407 order. No m7q change touches the wiki editor or its document API. Run 4: PASSED=36 FAILED=0 KNOWN=1. Recorded as an intermittent flake, not fixed.
- node tests/test-407-freeze-pin.cjs: exit 0. node scripts/build-skill-mirrors.cjs --check: exit 0.
- git diff M7Q_BASE HEAD on lib/core/navigation/decision-audit.cjs and agents/decision-auditor.md: empty.
- Meeting sweep (20 files, ambient and unset): identical to the base. Only test-claim-caller-busy is red with MINDRIAN_MCP_FIRST unset (unset=1 at the base and now, pre-existing).
- grep -c "require('./lib/" commands/file-meeting.md skills/file-meeting/SKILL.md: 0 and 0.

## Known pre-existing reds (recorded, not fixed)

- test-369-writer-inventory: 3 unlisted sites (typed-claim.cjs line 615, eureka-portfolio-calibrate.cjs 283 and 284); red at M7Q_BASE.
- test-claim-caller-busy with MINDRIAN_MCP_FIRST unset: 2 [claim_write] checks; red at M7Q_BASE.
- test-386-research-speaker-approval RS6, and the run-all-407 KNOWN legs: unchanged.
- In run-all-407 the "gate recovery (lock flake, leg 5 or 6)" known red passed this time (reported as healed); it is a flake, not changed by this task.
- The 8 index-test reds of Task 2 (test-233, 242, futures-edges, tension-hook-detection, causal-seed, sqlite-ops, sqlite-concurrent, 369): red at M7Q_BASE.

## Deviations from Plan

1. [Rule 2 - Correctness] writeMeetingClaims refuses an unparseable meeting_date (invalid_meeting_date) and an invalid session_id (invalid_session_id) instead of a silent fallback. Found during Task 3. Commit b5795230a.
2. [Rule 3 - Test seam] testOpts._busyMs passes a short busy timeout to openRoomDbForCaller, so the C9 busy leg runs in well under 1 s. Commit b5795230a.
3. [Scope] Plan behavior C11 says no file under commands/ or skills/ holds require('./lib/. Three other commands and their 3 mirrors still do (find-bottlenecks, hat-briefing, mos-reason). They are outside files_modified and pre-existing. The acceptance criterion (the two file-meeting files) holds. Recorded for a follow-up.
4. [Orchestrator scope] The orchestrator asked this run to write and commit the SUMMARY and the STATE row, which the plan reserved for the orchestrator.

## Known Stubs

None.

## Threat Flags

None. The new subcommands are local CLI entry points over the room folder; T-m7q-04, T-m7q-05 and T-m7q-07 are mitigated as planned (payload files, batch and relates_to caps, one write unit with a post-condition).

## UNVERIFIED

- The clientInfo name of merged Desktop chat through the device bridge (docs/CLAUDE-SURFACE-MODEL.md items 2 and 3).
- A live run of /mos:file-meeting by a model following the new text in a real room.
- Windows: the mktemp and cygpath line is the house form; the subcommands were not run on Windows.
- The decision-audit recipe from hosted Theo: the read was against the local Theo build only.

## Self-Check: PASSED

Files: lib/core/meeting-filing.cjs, tests/test-261211-m7q-cli-meeting-command.cjs, tests/run-all-261211-m7q.sh, .planning/seeds/SEED-175-file-meeting-claims-before-f8-and-fanout-readback.md exist. Commits 730c2ed31, ed6a45bf2, a39d48d05, a2ac6d6f7, c1a4dc00e, b5795230a, 067fab3f2, be8540d89 exist on main.
