# HANDOFF 2026-11-24: room wiring faults found in real use (CRITICAL, next bug fix)

**Status:** open. Nothing here is fixed. No code in this repository was changed by the session that wrote this.
**Status update 2026-12-11 (quick 261211-j90):** item 4 (claims born unconnected) is fixed on main for claim_write, the meeting tool and artifact_file (commits 2001db273, 5a8ecae9a, 518800ffe). It is not live until a release. Existing rooms are not repaired. The CLI /mos:file-meeting skill gap is open: it writes its claims before the meeting is named. Items 1 to 3 and 5 to 12 stay open.
**Status update 2026-12-11 (quick 261211-k2m):** the item 4 CLI /mos:file-meeting path is fixed on main (commits 37c104833, e15f692dd, 82a81ed00): Step 2b names the meeting and indexes its transcript before the first claim, and every claim links to it at birth. Existing rooms are repaired with `node scripts/repair-claim-provenance.cjs <room-dir>`, a dry run by default that writes only with `--apply`. It is not live until a release. Items 1 to 3 and 5 to 12 stay open.
**Found on:** 2.0.0-beta.87, Claude Code on Windows, while the owner built a real room in one working day.
**What the owner said:** "why didn't it get wired automatically, this is a MindrianOS bug".

## Read this first

A room built in normal use ended the day with 290 claims, 82 notes and about 30 connections. Every claim was unconnected, most notes were not in the graph, two new sections had no identity files, and every section brief read "No governing thought yet". The repair was done by hand with scripts. The faults are below, numbered as in the original report.

## Suggested fix order

1. **Item 4, claims born unconnected.** The claim writer writes no link to the meeting or note the claim came from. This is the largest loss.
2. **Items 1 and 10, new sections.** Filing into a new section creates a bare folder, raises no card for its job, and filing still reports the job undeclared after it is ratified.
3. **Items 3 and 2, notes outside the graph.** A filed note is not a node until indexed, and the index command cannot accept a file path through its own schema.
4. **Items 7 and 8, briefs and reasoning pages.** They do not refresh on filing, and the generator skips some sections.
5. **Items 5 and 12, counts.** The stats read under-reports, and connections appear whose writer was not traced.
6. **Items 6, 9 and 11, session friction.** Wrong root node id in the meeting-filing instructions, repeated "session unbound" prompts after a good bind, and the gate-before-card order.

## How to reproduce the core of it

1. Create a room. File one meeting with the meeting-filing command.
2. Count connections touching the claims it wrote.
3. File a note into a section slug that does not exist yet. List that folder.
4. Read any section brief.

## Not verified

- Whether any of these are already fixed on a branch newer than beta.87.
- Item 12: which step wrote the extra connections.
- Section B of the report lists the agent's own errors. Item B1 (notes written straight to disk) made item 3 look worse than the product alone would.

---

# MindrianOS: faults found while building the PwS Academy room

Date: 24 November 2026. Plugin version: 2.0.0-beta.87. Surface: Claude Code on Windows. Room: `pws-academy`, created this session.

Each item says what happened, what was expected, and what was checked. Items 1 to 9 are faults in the product. Section B lists what the agent did wrong, kept apart so the two are not confused.

## A. Product faults

### 1. A new section gets no identity, no contract, no job and no brief
- **Happened:** `artifact_file` with a section slug that did not exist (`go-to-market`, `proof`) created the folder and wrote the note. Nothing else. No `ROOM.md`, `CONTEXT.md`, `FEYNMAN.md` or `BRIEF.md`.
- **Signal given:** only inside the JSON result: `"anchor_edge": {"ok": false, "reason": "section_job_unresolved", "gate_reason": "section_job_undeclared"}`. No card, no prompt, no message to the navigator.
- **Expected:** opening a section should raise the job-ratification card at once, then scaffold the section's files.
- **Workaround used:** wrote `.mindrian/section-jobs.json` by script after the navigator chose the jobs on a card. `getSectionJob` then resolved both. The section files still do not exist.

### 2. `room_graph graph-index` cannot be called
- **Happened:** the handler says "graph-index requires a file path in the section parameter", but the tool's schema restricts `section` to `^[a-z0-9-]+$`. A file path can never pass.
- **Expected:** a parameter that accepts a room-relative path.
- **Workaround used:** called `graphOps.indexArtifact(roomDir, relPath)` directly for 82 files.

### 3. Notes are not in the graph until something indexes them
- **Happened:** before indexing, the graph held 32 artifact nodes while 82 note files were on disk.
- **Expected:** a note filed in a room is a node in that room's graph.

### 4. Claims are born with no connection to anything
- **Happened:** 290 claims written through `writeClaimNode` had `source_section` null and no edge to their meeting, their note or each other. `artifact_file` returned `"edges_written": 0` on every call.
- **Expected:** at least claim to meeting, written by the writer itself. The filing protocol leaves every cross-claim edge to the agent's judgment, so in practice none is written.
- **State after repair by script:** 785 edges (was 10 reported, 31 in the table): 277 claim to meeting, 240 claim to note, 92 note to note, 39 note to section, 13 contradictions, 2 causes, 2 examples, 4 refinements.

### 5. `graph-stats` under-reports
- **Happened:** it listed 23 edge types and a total of 10 edges. The table held 31, including `SOURCED_FROM` (12), `FEEDS_INTO` (4) and `TAGGED_WITH` (2), none of which it lists. It does list `REVERSE_SALIENT`, which is not in `ALLOWED_EDGE_TYPES`.
- **Expected:** the count of what is in the table, by the types actually present.

### 6. The file-meeting skill names the wrong room root node
- **Happened:** the skill says to anchor each reading's record at `'room:' + roomId` (the uuid). The node that exists is `room:pws-academy` (the slug). `writeChainStateRecord` refused all five records on the first filing with `missing_structural_anchor`.
- **Expected:** the skill text and the node id agree.
- **Workaround used:** on the third filing, looked up the room node and used its real id. All five saved.

### 7. Briefs do not refresh, and no section had a reasoning page
- **Happened:** after about 40 notes filed across the day, every `BRIEF.md` still read "No governing thought yet" and several carried a generation time hours old. No section had a `MINTO.md` until the generator was run by hand.
- **Expected:** filing a note marks the section stale and the brief regenerates.

### 8. The reasoning-page generator skips sections
- **Happened:** `vault-section-minto-generator.cjs <room>` walked 11 sections and wrote 9. It did not walk `strategy` (6 notes), `go-to-market` or `proof`. With `--section strategy` it reported "0 sections walked".
- **Expected:** every section with notes gets a reasoning page, including the room's own declared sections.
- **Also:** `writeSectionContracts(roomDir, ['go-to-market','proof'], result)` threw "Cannot read properties of undefined (reading 'push')".

### 9. The session keeps being told it is unbound, and the navigation block lags the room
- **Happened:** after `room_bind` returned `"effective": true, "carries_to_later_calls": true` for `pws-academy`, the prompt hook still printed "session unbound: choose which room(s) this session writes to" on many later turns, each time with a different pre-checked room.
- **Also:** the navigation decision block kept ranking moves for `carmon-cohen-renewal` for many turns after the session had moved to a new room.
- **Expected:** one binding, honoured by every hook.

## B. What the agent did wrong

1. **Wrote most notes straight to disk with scripts** and not through `artifact_file`. That is why they were not in the graph (it compounds item 3).
2. **Skipped the cross-claim linking step** of the filing protocol on all three filings.
3. **Used the wrong room node id** on the first filing, as the skill text said, and did not check it until the third.
4. **Twice ran shell text containing backticks** that the shell stripped, damaging files that then had to be rewritten.

## C. State of the PwS Academy room now

- Graph: 691 nodes, 785 edges. One claim unconnected. A copy of the database from before the repair is in the session's scratch folder.
- Jobs: eleven standard sections from the canon; `go-to-market` set to understand-market and `proof` to validate-idea, ratified by the navigator on 24 November.
- Reasoning pages: 9 sections have one, each with a placeholder governing thought. `strategy`, `go-to-market` and `proof` have none.
- Briefs: 11 exist, none refreshed, all reading "No governing thought yet". `go-to-market`, `proof`, `team`, `references` and `assets` have none.

## D. Added later the same day

### 10. A ratified section job is still not seen when filing
- **Happened:** after `.mindrian/section-jobs.json` declared `go-to-market` as understand-market and `getSectionJob` resolved it, `artifact_file` into that section still returned `anchor_edge: section_job_unresolved / section_job_undeclared`.
- **Expected:** the filing tool reads the same declaration the registry reads.

### 11. A choice made on a card is refused unless the gate was rendered first
- **Happened:** the navigator chose the room goal on a card. `gate_answer` was refused with "This gate was never shown as a card" because the gate was rendered after the card. The same question had to be put a second time.
- **Expected:** the instructions say plainly that the gate is rendered before the card.

### 12. Connection count rose without a write from the agent
- **Happened:** the count went from 785 to about 1,590 across a brief re-render and two note indexings. New kinds appeared: `CONVERGES` (378), `BELONGS_TO` (84), more `INFORMS` and `REVERSE_SALIENT` (100). The agent wrote 14 in that span. Which step wrote the rest was not traced.

### 13. Agent error, repeated
- The agent ran shell text containing backticks a third time while appending this section. The shell tried to run the quoted names as commands. No file was harmed; this section was rewritten.
