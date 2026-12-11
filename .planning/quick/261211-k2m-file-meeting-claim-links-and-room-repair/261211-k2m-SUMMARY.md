---
phase: quick-261211-k2m
plan: 01
quick_id: 261211-k2m
status: complete
subsystem: navigation (local room graph), /mos:file-meeting command, claim provenance repair
tags: [provenance, SOURCED_FROM, file-meeting, repair, write-unit, handoff-item-4]
requires:
  - "quick 261211-j90 (writeClaimNode provenance options, resolveClaimSource)"
provides:
  - "commands/file-meeting.md Step 2b: name the meeting, clear the date gate, write and index the transcript before the first claim; Step 3b passes the meeting tool's link options"
  - "typed-claim.cjs writeProvenanceEdge: the one SOURCED_FROM provenance edge writer"
  - "lib/core/claim-provenance-repair.cjs planRoomRepair / applyRoomRepair / reasonText / REPAIR_ORIGIN"
  - "scripts/repair-claim-provenance.cjs: dry run by default, --apply, --json"
affects: [lib/core/navigation, commands/file-meeting.md, skills/file-meeting/SKILL.md, references/meeting/filing-protocol.md]
tech-stack:
  added: []
  patterns: ["link at birth through one writer option set on both surfaces", "repair = read-only plan, then re-plan and write inside one write unit, post-condition before commit"]
key-files:
  created:
    - tests/test-261211-k2m-file-meeting-claim-links.cjs
    - tests/test-261211-k2m-claim-provenance-repair.cjs
    - tests/test-261211-k2m-repair-script.cjs
    - lib/core/claim-provenance-repair.cjs
    - scripts/repair-claim-provenance.cjs
    - tests/run-all-261211-k2m.sh
  modified:
    - commands/file-meeting.md
    - skills/file-meeting/SKILL.md
    - references/meeting/filing-protocol.md
    - lib/core/navigation/typed-claim.cjs
    - lib/core/navigation.cjs
    - lib/core/research-planner/perspectives/eureka-recall.cjs
    - lib/core/navigation/CONTEXT.md
    - docs/2026-11-24-HANDOFF-room-wiring-faults-critical.md
key-decisions:
  - "Quick 261211-k2m: the CLI /mos:file-meeting links claims at birth (Step 2b names the meeting and indexes its transcript before the first claim; Step 3b passes the MCP meeting tool's options), not after Step 5"
  - "Quick 261211-k2m: the claim provenance repair is a library plus a script (dry run by default, --apply in one write unit per room, edges only, certainty only), not a doctor --fix class"
  - "Quick 261211-k2m: writeProvenanceEdge in typed-claim.cjs is the one SOURCED_FROM provenance edge writer; properties exactly relation, origin, via"
metrics:
  started: 2026-12-11T12:40:33Z
  completed: 2026-12-11T13:00:21Z
  duration: about 20 minutes (wall clock, date -u)
  tasks: 3
  commits: 7 plus this summary
---

# Quick 261211-k2m: File-meeting claim links and room repair Summary

The CLI /mos:file-meeting path now names the meeting, clears the date gate, writes the transcript and indexes it (Step 2b) before the first claim, and writes every claim with the same link options the MCP meeting tool uses, so each claim is born with one SOURCED_FROM edge to meetings/<meeting_id>/transcript. Existing rooms get a repair command that, in a dry run by default, lists which orphaned claims it can link with certainty and why the rest cannot be linked, and with --apply writes exactly those edges in one transaction per room without changing any node.

## Root cause (three lines)

1. commands/file-meeting.md:681-697 wrote every claim at Step 3b, but the meeting was named only at 886-897 (Step 5), so no source was known at claim birth.
2. No step indexed the transcript, so no meetings/ node existed for a claim to link to (the evidence room has no meetings/ node at all).
3. The claim key was the bare segment id, so two meetings in one session, or two atomic claims of one segment, shared one node id.

## Linking design (KD-1) and its evidence

Link at birth, not after Step 5. The MCP meeting tool already passes inferSource true, meetingId, provenanceOrigin file_meeting, extraProps {meeting_id, meeting_date} and eventTime (lib/mcp/tool-router.cjs); the CLI now passes the same set, so both surfaces run one writer, one resolver and one edge write in the claim's own write unit. Leg L6 proves the CLI edge properties deep-equal the MCP edge properties. Step 1c already captures the date, so the date gate at Step 2b asks nothing new. The single-writer pin (test-347, 5 mentions, 1 call site) holds unchanged. The key becomes <meeting_id>#t<segment_id>[#c<NN>] (L7 proves two meetings no longer collide).

## Commits

| Commit | Message |
|--------|---------|
| 8fe3ac235 | test(quick-261211-k2m): add failing legs for file-meeting claim links at birth (RED, 18 text legs failed) |
| 37c104833 | fix(quick-261211-k2m): the CLI file-meeting path names the meeting and indexes its transcript before the first claim and links every claim at birth |
| 75b73e222 | test(quick-261211-k2m): add failing legs for the claim provenance repair (RED, module missing) |
| e15f692dd | fix(quick-261211-k2m): one provenance edge writer and a certainty-only claim provenance repair |
| b9cd91a40 | test(quick-261211-k2m): add failing legs for the claim provenance repair command (RED, 14 legs failed) |
| 82a81ed00 | fix(quick-261211-k2m): add the claim provenance repair command, dry run by default |
| fd9545742 | docs(quick-261211-k2m): navigation provenance contract, handoff item 4 status and the quick aggregator |

## Moved pins (measured before and after)

None moved. test-347 writeClaimNode mentions: 5 before, 5 after (call sites 1 and 1). CONTEXT.md anchors typed-claim.cjs:385 and reasoning-write.cjs:259: re-measured, unchanged (writeProvenanceEdge sits after writeClaimNode), so tests/test-343-path-hygiene.cjs was not edited. CONTEXT.md is 77 lines (60 to 100). eureka-recall.cjs fileArtifactId line count 2 before, 3 after (the export line).

## icm-architect invariant check (lib/core/claim-provenance-repair.cjs and the script)

1. One folder, one job: PASS. The module sits in lib/core beside other repair and graph helpers; lib/core/navigation/CONTEXT.md now names it.
2. Small, stable entry file: not applicable (no CLAUDE.md change).
3. Numbering encodes order: not applicable (no pipeline folder).
4. Folder contract explicit: PASS. CONTEXT.md states what the repair reads (claim rows, SOURCED_FROM pairs, Artifact file heads), does and writes (edges only).
5. Factory vs product: PASS. Code in the repo; the only product is edges in the room's own room.db.
6. Every output is an edit surface: PASS. The dry run is the default output a person reads before --apply writes.
7. Load only what the step needs: PASS. One claims SELECT, one SOURCED_FROM SELECT, and Artifact file heads only when an artifact-sourced claim exists.
8. Plain text, queryable: PASS. --json output; the report prints ids and typed reasons.
9. Filesystem is the state machine: PASS. Status is derived by re-planning (recheck), never stored.
10. Instantiate by copying: not applicable.
11. Publishes safely, shows provenance: PASS. One write unit; any failure leaves the previous graph live (K5, K6); every new edge carries origin claim_provenance_repair and via.
12. Faces: not applicable (pure transformation, no knowledge folder).

Owner SQLite graph mending rule: fail closed (K6: held lock gives room_db_busy, zero rows), BEGIN IMMEDIATE with a busy timeout (write-unit.cjs), one atomic unit (K5: forced error after two writes rolls all back, no open transaction), post-condition before commit (exactly 1 row per written pair), JSON parsed in JS (no json_extract), tests first (RED commits precede each fix), no third-party graph package.

## Verification

Baselines (Step 0, at 41cf735c3): run-all-261211-j90.sh PASSED=21 FAILED=0 KNOWN=2; run-all-407.sh PASSED=44 FAILED=0 KNOWN=4; build-skill-mirrors --check OK.

After the task (at fd9545742):
- bash tests/run-all-261211-k2m.sh: PASSED=23 FAILED=0 KNOWN=2 (includes run-all-261211-j90.sh, which itself still reports FAILED=0 KNOWN=2, the skill mirror check and the dash gate over the 16 plan files).
- bash tests/run-all-407.sh: PASSED=44 FAILED=0 KNOWN=4 (same as baseline).
- node tests/test-407-freeze-pin.cjs: all passed.
- bash tests/run-all-150.8.sh: 20 of 21 legs pass; the one red is the fence run-all-150.5.sh, red before this task (recorded by j90).
- node scripts/build-connector-registry.cjs --check and node scripts/build-orchestration-projection.cjs --check: exit 0.
- Leg files: L1 to L9 PASS=42, K0 to K10 PASS=12, S1 to S7 PASS=21.
- git diff --quiet 41cf735c3 HEAD -- lib/core/navigation/decision-audit.cjs agents/decision-auditor.md: exit 0 (unchanged).
- git log origin/main..HEAD: 20 commits, the 13 that were ahead before plus this task's 7. Nothing pushed.

Acceptance criteria not met in letter (pre-existing, not weakened): "node tests/test-369-writer-inventory.cjs exits 0" (Task 2) and "test-386-research-speaker-approval exits 0" (Task 1 verify) and "bash tests/run-all-150.8.sh exits 0" are pre-existing reds with unchanged signatures (see below).

## Dry run on the evidence room (read only)

Command: `node scripts/repair-claim-provenance.cjs /home/jsagi/MindrianRooms/humanoid-scaling-sim` (no --apply). Exit 0. room.db sha256 013b77ed... identical before and after. The read-only door (openRoomDbReadOnlyForCaller, mode=ro) left two SQLite sidecar files beside room.db: room.db-wal (0 bytes) and room.db-shm (32768 bytes). They hold no graph content; a read-only connection cannot delete them, and the next normal open and close removes them. They were not touched further.

- Claims checked 31, already linked 4, other provenance 0.
- Would link 4, all via filed_artifact, basis artifact_id: claim:artifact:235375d21a21 -> problem-definition/2026-12-09-rd007-walk-log-v1; claim:artifact:2e75efc94f87 -> opportunity-bank/2026-12-09-the-station-handover-story; claim:artifact:a64cd4f8e79a -> opportunity-bank/2026-12-09-station-handover-candidates-v1; claim:artifact:ea4c6eb44cd0 -> opportunity-bank/2026-12-11-absence-tolerance-opportunity-pyramid.
- Cannot resolve 23: meeting_artifact_not_found 16 (meeting 2026-12-09-humanoid-scaling-roundtable has no transcript node; remedy: file and index meetings/2026-12-09-humanoid-scaling-roundtable/transcript.md, then run again), source_segment_unresolved 6 (5 claim:derive:* and 1 session claim), no_source_named 1.
- Final line: "Run again with --apply to write 4 link(s)." Not applied (owner guard: no write into ~/MindrianRooms).

## Three surfaces

- Claude Code CLI and a local Desktop Code-tab session run the full skill: Step 2b, then claims linked at birth. The repair script runs here.
- A cloud Desktop Code-tab session has no room; the skill already says so. Unchanged.
- Desktop chat has only the MCP meeting tool, which j90 already links at birth with the same options. No MCP tool was added (Part 11, tool budget), so the repair is not reachable from chat; a room used from chat is the same folder on disk and is repaired from the CLI.

## Deviations from Plan

**1. [Rule 1 - Bug in my own test] L1 house-form leg on the mirror.** The mirror carries the portable plugin-root form that build-skill-mirrors.cjs writes (`${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?...}}`), so the leg now accepts both forms. The plan's L1 criteria (the five tokens) are unchanged. Commit 37c104833.

**2. [Rule 1 - Bug in my own test] L6 bind check.** room_bind prints pretty JSON; the check now reads "ok": true and "effective": true with a whitespace-tolerant pattern. Folded into the RED commit 8fe3ac235 before it was made.

**3. [Rule 1 - Bug in my own test] K-test dash guard.** The Write tool turned the U+2013 and U+2014 escape sequences into literal characters; the guard now builds them with String.fromCharCode. Commit e15f692dd.

**4. Step 1c and Step 3b sentences.** Five Step 1c sentences and one Step 3b sentence named "Step 4" as the home of the date gate; the move made them false, so they now say Step 2b. No pin reads them (checked).

**5. Behaviour legs L5 to L9 were green at RED.** The j90 writer already links when given the option set; the RED commit failed on the 18 text legs, as the plan's RED step states ("confirm it fails on the text legs").

## Known pre-existing reds (recorded, not fixed)

- test-369-writer-inventory: PASS=28 FAIL=1, typed-claim.cjs 1 unlisted site (the 2026-12-02 version-path statement) and eureka-portfolio-calibrate.cjs 2 sites. Same signature as recorded by j90 at c715b7f4d; this task adds no mutation statement. Run as run_known in the aggregator.
- test-386-research-speaker-approval RS6 ("no token"): runs scripts/research-speaker, which this task does not touch; it failed with Task 1 applied and before Task 2 touched any code. Run as run_known.
- run-all-150.8.sh: 20 of 21 legs pass; the fence run-all-150.5.sh is red, as recorded by j90.
- run-all-261211-j90.sh KNOWN=2 and run-all-407.sh KNOWN=4: unchanged from the baseline taken at Step 0.

## Out of scope

Handoff items 1 to 3 and 5 to 12 (item 6 kept: the Step 3a records keep the room root anchor, KD-5), cross-claim edges, a doctor point or doctor --fix class, an MCP repair tool, a registry-wide --all sweep, indexing files during the repair, re-keying claims filed before this change, and release.

## Release note

The fix is on main only and is not live until a release (`scripts/release.sh <version>`). Nothing was pushed. No real room was written: the repair ran only on fixture rooms and in dry-run mode on the evidence room.

## Self-Check: PASSED

All six created files exist; commits 8fe3ac235, 37c104833, 75b73e222, e15f692dd, b9cd91a40, 82a81ed00 and fd9545742 exist; each test commit precedes its fix commit.

