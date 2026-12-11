---
phase: quick-261211-n4v
plan: 01
quick_id: 261211-n4v
status: complete
subsystem: meeting filing (date gate, resolver, artifact_file, meeting reply, CLI file-meeting, command text)
tags: [meeting, date-gate, time-zone, artifact_file, provenance, cli, command-text, tdd]
requires: [quick 261211-m7q complete]
provides:
  - resolveRelativeTime zone report (stated, assumed, relative) and IANA zone names
  - requireValidAt GATE_PASS time_zone and time_zone_note (when valid_at came from whenAnswer)
  - meeting-filing.cjs stampMeetingTranscriptDate and MEETING_DATE_FIELDS
  - lib/mcp/artifact-file-after-index.cjs afterIndex (target_checked after_index, pending_index, not_read)
  - artifact_file meeting_date and meeting_date_detail for meetings/<meeting_id>/transcript
  - typed-claim.cjs provenancePlain meetingDate option; meeting-filing-notice.cjs claimLine
  - quiet stderr for mindrian-tools meeting file-transcript and meeting claims
  - plugin-root require lines in find-bottlenecks, hat-briefing and mos-reason
  - tests/run-all-261211-n4v.sh
affects: [commands/file-meeting.md, skills/file-meeting/SKILL.md, references/meeting/filing-protocol.md, commands/find-bottlenecks.md, commands/hat-briefing.md, commands/mos-reason.md]
tech-stack:
  added: []
  patterns: [Intl.DateTimeFormat zone validation, one correction pass for the zone offset, read-back after index, plugin-root require form inside node -e]
key-files:
  created:
    - lib/mcp/artifact-file-after-index.cjs
    - tests/test-261211-n4v-zone-stamp-cli.cjs
    - tests/test-261211-n4v-mcp-meeting-date.cjs
    - tests/test-261211-n4v-command-text.cjs
    - tests/run-all-261211-n4v.sh
  modified:
    - lib/core/temporal/resolve-relative-time.cjs
    - lib/core/temporal/date-sync-gate.cjs
    - lib/core/meeting-filing.cjs
    - scripts/mindrian-tools.cjs
    - lib/mcp/tools/views.cjs
    - lib/core/navigation/typed-claim.cjs
    - lib/mcp/meeting-filing-notice.cjs
    - lib/mcp/tool-router.cjs
    - lib/core/navigation/CONTEXT.md
    - tests/test-343-path-hygiene.cjs
    - commands/file-meeting.md
    - skills/file-meeting/SKILL.md
    - references/meeting/filing-protocol.md
    - commands/find-bottlenecks.md
    - skills/find-bottlenecks/SKILL.md
    - commands/hat-briefing.md
    - skills/hat-briefing/SKILL.md
    - commands/mos-reason.md
    - skills/mos-reason/SKILL.md
decisions:
  - Owner ruling 2026-12-11 (card "This machine's zone") replaced PD-6. A clock time with no zone is read in the time zone of this machine for new filings. The output names the zone it assumed. An explicit offset, abbreviation, Z or IANA zone name is accepted. Stored dates are not touched. The plan owner question is ANSWERED (yes).
  - The command and protocol text say "the time zone of this machine" and never "read as UTC".
  - test-234-plugin-root-migrated is a pre-existing red (skills/trending-to-absurd mirror, already KNOWN in run-all-369.1.sh and run-all-261127-bnd.sh); the n4v aggregator wraps it in run_known.
metrics:
  completed: 2026-12-11
  tasks: 3
  commits: 6
---

# Quick 261211-n4v Plan 01: Meeting flow second live-run findings Summary

The meeting date now names its zone and reads a zone-less clock time in the time zone of the filing machine (owner ruling 2026-12-11); artifact_file dates a meeting transcript through the same gate as the CLI and re-checks its receipt after the index; the meeting reply says when a claim linked to the filed transcript; the two CLI meeting subcommands print clean stderr; four command lines no longer depend on the working folder.

## Owner ruling (replaces PD-6)

Card "This machine's zone", 2026-12-11. A clock time with no zone is read in the time zone of this machine for new filings. The output names the zone it assumed. An explicit offset, abbreviation, Z or IANA zone name is accepted. Dates already stored in rooms are not touched. The plan owner question is ANSWERED (yes): it is not returned as NEEDS_HUMAN. The ruling is recorded in the plan frontmatter (planner_decisions, PD-6 REPLACED), in the owner_question block and in the amended F1 text.

## Commits

| Task | Gate | Commit | Message |
|------|------|--------|---------|
| 1 | RED | 577ce1b2f | test: failing legs for the zone report, the meeting date stamp and the CLI stderr |
| 1 | GREEN | 74a216070 | fix: the date gate names the zone and reads IANA names, one meeting date stamp, quiet stderr |
| 2 | RED | d0f40243a | test: failing legs for the meeting date on artifact_file, the after-index receipt and the claim line (34 passed, 26 failed) |
| 2 | GREEN | dbf1bf8c2 | fix: artifact_file dates the meeting transcript and re-checks its receipt after the index; the meeting reply follows the provenance |
| 3 | RED | 46d7955c8 | test: failing legs for the zone and meeting date text and the cwd-relative require lines (8 passed, 20 failed) |
| 3 | GREEN | bb7e2829c | fix: zone and meeting date text, plugin-root requires in three commands, four mirrors and the aggregator |

Each test commit is before its fix commit. No push. No file of another session is in these commits.

## Root cause per finding

- N1 (claim line): the meeting reply printed one fixed claim-only line and did not read writeResult.provenance. Fix: claimLine(provenance); only a link via meeting_artifact changes the line, every other case is byte-equal (test-qa02-g-q18 green).
- N2 (zone): resolve-relative-time.cjs passed timezone 'UTC' as the chrono reference and returned no zone; date-sync-gate.cjs dropped the zone; an IANA name was dropped without a word. Fix (per the ruling): a zone-less clock time is read in the host zone; the result and GATE_PASS carry time_zone and a time_zone_note; an IANA name is read.
- N3 (meeting date on any surface): artifact_file wrote the transcript as given, so a transcript without a date frontmatter gave a meeting node with no date. Fix: stampMeetingTranscriptDate runs requireValidAt on the frontmatter date or the YYYY-MM-DD prefix of the meeting id; the reply carries meeting_date (ISO or none) and meeting_date_detail.
- N4 (receipt): reasoning_node.provenance.target_found was read before the index step. Fix: afterIndex re-reads after the index; target_checked is after_index, pending_index or not_read.
- N5 (stderr): node:sqlite printed an ExperimentalWarning on stderr for the two meeting subcommands. Fix: process.removeAllListeners('warning') scoped to those subcommands, before the meeting-filing require.
- R6 (require lines): four require('./lib/...') lines in commands/find-bottlenecks.md, commands/hat-briefing.md (2) and commands/mos-reason.md resolved against the working folder and failed with Cannot find module outside the plugin folder. Fix: require('${CLAUDE_PLUGIN_ROOT}/lib/<same path>'); the mirrors carry the MINDRIAN_OS_ROOT fail-closed wrapper.

## Task 3 detail

- commands/file-meeting.md Step 1c: a time of day with no zone is read in the time zone of this machine; say the time back with its zone in the one confirm question; put a named zone in the when value as an offset (+02:00) or a zone name (Asia/Jerusalem); IST can name more than one zone (chrono reads it as India +05:30), so prefer the offset; a date with no time of day keeps a 12:00 UTC placeholder; stored dates do not change.
- Step 2b exit 0 bullet: read time_zone_note (and time_zone.source) and tell the navigator the zone in one line.
- Gate paragraph: the false claim that the MCP filing tool calls the chokepoint is replaced. On MCP, artifact_file runs the same requireValidAt for a transcript at meetings/<meeting_id>/transcript and answers meeting_date none when it finds no date.
- references/meeting/filing-protocol.md: a new bullet after the claim key bullet: the YYYY-MM-DD-<slug> id form, the meeting_date-only frontmatter with an offset, the machine zone rule, meeting_date and meeting_date_detail (source, stamped, on_node, plain), meeting_date none, valid_from kept on a re-file over an undated node, target_checked after_index, pending_index, not_read. Every m7q T8 substring holds.
- Mirrors: node scripts/build-skill-mirrors.cjs overwrote exactly 4 mirrors (file-meeting, find-bottlenecks, hat-briefing, mos-reason). No other mirror changed. --check OK (113 mirrors).

## Three surfaces (N2, N3)

| Surface | Result | Evidence |
|---------|--------|----------|
| Claude Code CLI | PROVEN: meeting file-transcript reads a zone-less time in the machine zone and prints time_zone and time_zone_note; stderr is quiet; the mos-reason and hat-briefing lines run from any folder | test-261211-n4v-zone-stamp-cli C1, W1; test-261211-n4v-command-text R3, R4 |
| Desktop Code tab, local session | Same runtime as the CLI on the navigator machine, so the same machine zone applies | ASSUMED from the surface model; same code path |
| Desktop chat (artifact_file through the Desktop bridge to the local MCP server) | PROVEN in-process: artifact_file stamps the meeting date for meetings/<id>/transcript, reads the node back after the index and names the zone; the local MCP server runs on the navigator machine, so the machine zone applies | test-261211-n4v-mcp-meeting-date; the bridged live run is UNVERIFIED |
| Desktop Code tab, cloud session | No room; nothing to file | not applicable |

## Re-file cost (the owner asked to state it)

The cost is real. Leg C2 of tests/test-261211-n4v-zone-stamp-cli.cjs measures it: '2026-12-09 10:00' filed on a UTC host stores 10:00Z; the same text filed again on an Asia/Jerusalem host resolves 08:00Z, the CLI content differs, and fileMeetingTranscript returns transcript_exists (exit 1). A meeting filed before this change with a zone-less when text (stored as UTC) and filed again after it on a non-UTC machine with the same text gets the same transcript_exists refusal on the CLI.

## Moved pins

- writeClaimNode anchor: typed-claim.cjs:385 became typed-claim.cjs:391 (Task 2), in lib/core/navigation/CONTEXT.md:23 and tests/test-343-path-hygiene.cjs:63. No other pin moved. The four schema guards (test-270, test-374, test-267, test-384-s7) are green with no change.

## Verification

- node tests/test-261211-n4v-command-text.cjs: 28 passed, 0 failed.
- node scripts/build-skill-mirrors.cjs --check: OK (113 mirrors).
- bash tests/run-all-261211-n4v.sh: PASSED=18 FAILED=0 SKIPPED=0 KNOWN=1 (the KNOWN is test-234-plugin-root-migrated). Inside it, run-all-261211-m7q passed with its own FAILED=0; nested known reds matched their signatures: test-369-writer-inventory (3 unlisted sites), test-i2x-t2-node-write-back, test-386-research-speaker-approval and the 407 known reds.
- git diff --quiet N4V_BASE HEAD -- lib/core/navigation/decision-audit.cjs agents/decision-auditor.md: exit 0 (inside the aggregator).
- node tests/test-407-freeze-pin.cjs: green (inside m7q).
- Dash gate: no em or en dash in the 24 files changed since N4V_BASE (run after bb7e2829c).
- Nested runner totals in the same run: j90 21/0/2 KNOWN, k2m 23/0/2 KNOWN, 407 44/0/4 KNOWN, m7q 36/0/1 KNOWN.

## Deviations from Plan

1. [Owner ruling] PD-6 replaced. The plan said a zone-less time stays UTC and the text says "read as UTC". The owner ruling 2026-12-11 overrides it: the code (Task 1) reads the machine zone and the text (Task 3) says "the time zone of this machine". F1 now checks "time zone of this machine" and checks that "read as UTC" is absent in the command, the mirror and the protocol.
2. [Rule 3 - pre-existing red] tests/test-234-plugin-root-migrated.cjs exits 1 at N4V_BASE (18 passed, 1 failed: the skip-listed skills/trending-to-absurd mirror differs from the generator EXPECTED content). It is not an n4v file and is already KNOWN in run-all-369.1.sh and run-all-261127-bnd.sh. The plan verify line `node tests/test-234-plugin-root-migrated.cjs` therefore does not exit 0; the aggregator wraps it in run_known with 2 signatures. Every leg of test-234 that checks the plugin-root wrapper passes.
4. [Rule 1 - Bug] 51803b705: the aggregator dash gate read the whole of .planning/STATE.md after the docs commit 0d15cfada and failed on 5 old lines of other sessions. The gate now checks only the STATE.md lines added since N4V_BASE; the other changed files are read in full (32 files, PASSED).
3. [Instruction] The plan said "do not commit the SUMMARY"; the orchestrator brief for this run said to write and commit the SUMMARY and the STATE.md row. The brief was followed.

## Recorded, not fixed

- commands/find-bottlenecks.md:75: the node -e text uses the free identifiers roomDir and sessionId; they are not defined inside the script, so the line throws a ReferenceError after the require now resolves.
- commands/hat-briefing.md: the './room' default (the argument and the process.argv[1] fallback) points at a folder relative to the working folder.
- Windows: an inline '${CLAUDE_PLUGIN_ROOT}' inside a JavaScript string keeps backslashes in a Windows path; a backslash followed by certain letters is an escape in a JavaScript string. This is a house-wide UNVERIFIED risk (the same form is in commands/correct-reference-now.md and commands/new-project.md).

## Risks

- chrono drops a wall time inside the HOST daylight-saving gap hour (null); the gate blocks and asks again. A named-zone time that falls in the host gap hour also gives null (rare).
- A relative day plus a clock time ("yesterday 10:00") is counted in the zone of the machine.
- A range such as "10:00-11:00" keeps the start time from chrono.
- Tests that read a zone-less time must set TZ.

## Added task (369-inventory, own commits)

test(369-inventory) 3f296f3cc and fix(369-inventory) 4d5b4a268. The 3 unlisted write sites are inventory rows U10 (typed-claim.cjs:621, the claim version close UPDATE, a node UPDATE in the navigation spine like U1 to U4) and D5 (eureka-portfolio-calibrate.cjs:283 and 284, raw DELETEs outside the chokepoints on a scratch copy only, allow-listed by scripts/check-substrate.cjs). Both are driven in the test. test-369-writer-inventory PASS=31 FAIL=0. The KNOWN wrappers are removed from the j90, k2m and m7q runners (run-all-407.sh carried none). Final run: n4v 18/0/1 KNOWN (test-234 only), m7q 37/0/0, k2m 24/0/1, j90 22/0/1, 407 44/0/4.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: tests/test-261211-n4v-command-text.cjs, tests/run-all-261211-n4v.sh, lib/mcp/artifact-file-after-index.cjs
- FOUND commits: 577ce1b2f, 74a216070, d0f40243a, dbf1bf8c2, 46d7955c8, bb7e2829c
