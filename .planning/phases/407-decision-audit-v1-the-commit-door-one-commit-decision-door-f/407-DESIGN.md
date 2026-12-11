# Decision audit v1: the commit door

**Status:** Elephant draft, revision 5 (2026-12-11), the final design revision. It follows four Goldfish rounds and owner rulings R-A to R-E and Q1 to Q10. The owner ruled that there is no further review round: the GSD phase plans from this revision and carries the remaining checks as plan tasks and tests. Review history: `docs/designs/2026-12-10-decision-audit-EGM-review.md`. Nothing here is built.
**Scope of v1 (RULED, R-D):** one commit door. A single real commit step is the only way to record pursue, adopt or recommend. The audit runs inside it. The export licence keys on it. Qualification and the other paths are later work (section 9).
**Marking:** RULED (owner ruling), DECIDED (follows from a ruling or the Canon), PROPOSED (design choice, now the plan's baseline), UNVERIFIED (not checked in code; each has a plan task).

## 0. What makes the door the only door (answered first)

**Three things make the door the only path to a commitment that counts.**
1. **Identity.** A commitment is a decision node that the door writes, with props no other writer sets: `commit_id`, `commit_verb` (pursue, adopt or recommend) and `about_node_id`. At commit, inside the commit transaction, the door also writes `commit_status: committed`, `audit_record_id` or `override`, `subject_revision_at_commit` and `subject_digest_at_commit`. Today's decision writer stores only text, section, origin and answered_via, "No other keys" (`lib/core/navigation/reasoning-write.cjs` lines 125-135).
2. **The licence needs the commit-transaction props, not just a confirmed status.** A general card cannot confirm the draft: `_promoteCardSubject` returns `subject_not_claim` for a decision subject (`lib/mcp/tools/gate.cjs` lines 238-240) and `kind_not_general` for other kinds (lines 211-216). But other paths can confirm any proposed node: `selector-decisions.cjs` lines 155-166, `memory-governance-closer.cjs` lines 192-199 (`promoteNodeStatus`) and `lens-engine.cjs` lines 261-264. So the guarantee is not "only the door confirms". It is: **only a draft that carries `commit_status: committed`, written in the door's commit transaction, counts as a commitment.** If the door finds its draft already confirmed with no commit-time props, `draw_commit` refuses with `commit_confirmed_elsewhere`, and `open` mints a new draft (a new `commit_id`). A draft confirmed elsewhere never licenses anything.
3. **What downstream refuses (R-E).** An export never needs a commitment to run. An export that presents a commitment must name it: `--commitment <commit_id>`. That run refuses unless the id is a door commitment with `commit_status: committed` and, as written at its transition, an `audit_record_id` or an `override` (section 4.7). An export without `--commitment` runs as before, is never refused, and is stamped `exploration: no commitment behind this`. So a commitment deck needs the door, and a room that starts from a conversation, a paper, an article or a CV is never blocked.

**The residual bypass, plainly.**
- A model can record a commitment in other words and never call the door, for example a general-card decision or a claim that says "we will pursue X". Nothing refuses this, because intent cannot be read from text reliably. Such a record is not a commitment anywhere in the system, and it licenses nothing. A human reader can still take it as a commitment.
- A recommendation deck exported without `--commitment` ships, labelled exploration. The label is the only control.
- A model can write a deck or report with its own file tools, or deploy outside the scripts. `commands/publish.md` line 187 states that every git push to a published room auto-deploys, which bypasses the scripts entirely. Export refusal is code only inside the flagged scripts. In the Desktop chat (chat and Cowork are one surface) it is advice only.
- Qualification (`qualifyCandidate`), the lifecycle axis (`advanceOpportunityStage`) and a general-card approve of a proposed opportunity subject (`gate.cjs` lines 253-258) stay unaudited in v1 (section 9).
- Approvals and overrides are proven human only on `browser_nonce` answers. Every other answer, including the CLI MCP route, records `mcp_relayed` (`lib/mcp/answer-route.cjs` lines 9-11): attributed, not proven, until SEED-114.
- Audit record authorship is attributed, not proven (RULED, R-C).
- Forged anchors: today the public `memory_event` tool accepts any `dedupeKey` (`lib/mcp/tools/graph.cjs` lines 169-177), and `readGateAnswerAnchor` falls back to any event row with key `gate_answer:<gate_id>` (`room-projection.cjs` lines 256-299, 308-317). v1 closes this for the door: the `memory_event` tool refuses the reserved prefixes `gate_answer:`, `decision_audit:` and `decision_audit_override:` (task T3), and door reads filter by event type (4.3). It does not close other writers that a local process could call directly.

## Terms
- **Navigator:** the human who owns the room.
- **Commitment:** a door draft with `commit_status: committed`.
- **Draft:** the door's decision node before commit, at `review_status` proposed.
- **About node:** the existing node the commitment is about, for example an opportunity or a claim.
- **Auditor:** a fresh-context, read-only agent that argues against one draft and returns a JSON record.
- **Body / backup / drop:** the triage of one finding. Body: it changes or conditions the commitment. Backup: a real objection that leaves the answer unchanged. Drop: it does not bear on the commitment, with the reason.
- **Named gap:** an input with no recorded source, written as "what data is needed, where to look".
- **Door-written props:** `commit_status`, `audit_record_id`, `override`, `current_run_id`, `subject_revision_at_commit`, `subject_digest_at_commit`, `audit_attempts`, `finding_gates`, `conditions`, `open_conditions`. They are excluded from the digest (4.6).

## 1. Problem
Commitments leave the room with no recorded adversarial pass. A red team runs only when a session runs one by hand. Example: in `humanoid-scaling-sim` (read 2026-12-10), "station holds the robot safe" was rejected by a red team after it was written (UNVERIFIED who ran it). No count of affected items is claimed. Today no structure identifies a commitment at all. v1 creates that structure and puts the audit inside it.

## 2. Source: hire-your-mck (MIT, v1.4.0, local clone read 2026-12-10)
v1 adopts the decision audit: `plugin/skills/hire-your-mck/SKILL.md` lines 94-108. A subagent runs it, or a separate pass when none exists (line 95). The audit covers constraints and costs, the strongest alternative, the failure threshold, consistency, closing the gap, base and stress case, and 2 to 5 decision gates. Each finding is triaged body, backup or drop. `tools/spec/check.py` lines 1136-1205 fail a missing or incomplete audit (DA-01 to DA-07). Compiled decks are exempt (line 1136). The other mechanisms are in section 9.

## 3. What MindrianOS already has (checked, 2026-12-10/11)
- **Refusal model:** the stale-subject pair in `gate.cjs`. Pre-transaction, the code runs `_changedSinceMintAt` first and calls `_answeredInRoom` only when something changed (lines 1801-1805). In the transaction, `_answerInTx` throws the typed `StaleSubject` before `_applyRatification` (lines 1007-1011; class at 981-987). The throw is mapped after rollback (1847-1849). Any other throw maps to `persistence_failed` (1850-1855).
- **Inside `_applyRatification`:** the replay anchor memory_event is written first (lines 753-767), then a test fault hook (769), then the decision node `decision:gate:<gate_id>`, written and confirmed with SOURCED_FROM to the card subject (777-845; a write failure throws, 828-830). Subject promotion runs in `_softStep` (856-862), which swallows faults (540-553).
- **Inline elicitation:** on the elicitation rung `gate_render` consumes the gate in the same call, and no ratification runs (1616-1619). Mirrors and cause_effect_domain cards are minted with elicitation off for that reason (1521-1527, review WR-07).
- **Render inputs:** `kind` is free caller text (1435-1436); `approving` (1445); a mirror takes its kind from the record through `_prepareMirror` (1455-1460; `lib/mcp/gate-raised.cjs` 155-156). Mint internals `_mintContext` (332) and `_mintLiveGate` (577) are private to `gate.cjs`; the renderer is `gateRender.renderGate` (1569).
- **Gate records:** `lib/mcp/gate-ledger.cjs` (30-minute TTL, line 32); `lib/mcp/gate-raised.cjs` builds the durable raised record (103-121). `gate_answer` takes `{gate_id, chosen, verdict}` (1630-1634). Floor notice for kind general only (1542-1548).
- **Revisions:** `_revisionOrNull` (363-367), `_readRevisions` (370-387). Per row; any UPDATE bumps, including the `last_seen_at` refresh on an insertNode upsert (`lib/core/node-insert.cjs` 274-282; trigger `rcl_nodes_au`, `room-change-log.cjs` 84-92). `review_status`, `confidence` and `valid_from` are columns, not properties (`node-insert.cjs` 252-272). An upsert replaces `properties` wholesale and does not touch `review_status`.
- **Epistemic types:** `recommendation` and `model_derived_assertion` are valid (`node-insert.cjs` 113-117).
- **Events:** `EVENT_TYPES` is closed (`memory-events.cjs` line 841; refusal 881-883). The 60-second window (848) is write-side dedupe only. `eventRowByDedupeKey` (`room-projection.cjs` 308) is not exported; only `readGateAnswerAnchor` is (`navigation.cjs` line 701).
- **Edges:** `REJECTED_BECAUSE` (`edges.cjs` line 138), INFORMS, SUPPORTS exist.
- **Part 3:** F.0 is exactly Approve, Reject, Defer, with the reason captured as a REJECTED_BECAUSE edge (Canon line 170). F.9 is an ordered per-item gate under the TTY wall (line 179).
- **Tool-count pins:** `tests/test-270-tool-schema-budget.cjs` (the live check is `AFTER.toolCount: 76` and `totalBytes: 85599` within the drift tolerance, lines 535-538, checked 614-626; the line-193 block is a frozen historical baseline and is not edited); `tests/test-267-mcpv2-registration-api.cjs` 416-424 with `tests/fixtures/267/wire-snapshot-zod4.json`; `tests/test-384-s7-mcp-start.cjs` line 31 with `tests/fixtures/384-s7-tools-list-golden.json`; `tests/test-400-job-sentences.cjs` line 306 ("MCP tools 63") with `data/mcp-tool-job-sentences.json`; `data/mcp-tool-connectors.json` and `data/connector-registry.json` generated by `scripts/build-connector-registry.cjs` from the module's `connectors` export.
- **Export plumbing:** `generate-deck.cjs` reads the room from `process.argv[2]` and `--output` by `indexOf` (72-74). `generate-presentation.cjs` `parseArgs` silently drops unknown flags and treats a non-flag token as positional (228-242). `render-pdf` is called by `/mos:export` (`commands/export.md` 103; `skills/export/SKILL.md` 101). `publish-ops` reads `${ROOM_PATH}/exports/presentation` (line 64). `/mos:publish` generates only when `index.html` is missing (`commands/publish.md` 84). Unflagged regenerators write `exports/presentation`: `intelligence-cascade.cjs` 612-624, `presentation-watcher.cjs` 32, `serve-presentation` 40, `serve-dashboard-live` 89. Mirrors: `skills/deck`, `skills/present`, `skills/publish`, `skills/export` SKILL.md files.
- **Reviewer template:** `agents/chain-step-reviewer.md` (read-only, `omitClaudeMd: true`, Part 11 excluded, 34-36). Host dispatch: `chain-step-dispatcher.cjs` 462-476.

## 4. Design: the commit door (v1)

### 4.1 Entry surface and the tool
- **Command:** `commands/commit.md` (new; Part 11 born wired, `hitl_shape: F.0`), with its mirror `skills/commit/SKILL.md`. It drives the sequence: `open`, then dispatch `agents/decision-auditor.md` (CLI and Remote Control), then `file_audit`, `draw_findings`, the navigator's answers, `draw_commit`, and the navigator's approve through `gate_answer`. On Desktop chat and Cowork it skips dispatch and goes straight to `draw_commit` with `override: "no_audit"` (RULED, Q2).
- **Tool:** one MCP tool `commit_decision`, registered in `lib/mcp/tools/gate.cjs`, because the card-mint internals are private there. Door logic lives in `lib/core/navigation/decision-audit.cjs` (new). The tool exports `connectors` and a Part 11 declaration.

| op | Input | What it does |
|---|---|---|
| `open` | `about_node_id`, `commit_verb`, `statement` | If an unconfirmed draft for the same about node and verb exists, returns it (idempotent). Else writes a new draft through `insertNode`: id `decision:commit:<commit_id>`, type `decision`, `epistemic_type` recommendation, `review_status` proposed. Builds the packet, persists the request (4.3), and returns `audit_request {run_id, packet, packet_hash}`. |
| `file_audit` | `run_id`, `record` | Validates the record (4.5). Writes the audit, finding and watch nodes in one transaction. Sets `current_run_id` on the draft. |
| `draw_findings` | `commit_id` | Mints one card per body finding of the current run (4.6), with elicitation off. Stores the finding-to-gate map in `finding_gates`. Re-draws any expired, unanswered card. |
| `draw_commit` | `commit_id`, optional `override: "no_audit"` | Checks readiness. Mints the kind `commit` F.0 card with the draft as subject, `approving: ["approve"]`, elicitation off, and `override_mode` when asked. |
| `list` | none | Lists the room's commitments (`commit_status: committed`), with id, verb, about node, and "audited" or "override", so commands can pass `--commitment` ids. Read only. |

- **Partial-update writer:** `updateDoorProps(db, nodeId, patch)` in `decision-audit.cjs`. It reads the row, merges the patch into `properties`, and re-upserts through `insertNode` with the same id, type and `epistemic_type`, inside the caller's transaction. It writes only the door-written props listed in Terms. `review_status` is changed only by `confirmNode`.
- **Elicitation:** the door mints commit and finding cards with elicitation off, on the mirror and WR-07 precedent, so no card is consumed inline without ratification.

### 4.2 The refusal at commit
On `gate_answer` approve of a kind `commit` card:
1. **Pre-transaction** (the code's order): the existing `_changedSinceMintAt` check runs first; when something changed it consults `_answeredInRoom` (1801-1805). Then the new `_commitCheckAt(roomDir, live)` runs. A refusal returns without consuming the gate.
2. **In `_answerInTx`,** beside `StaleSubject` and before `_applyRatification` (1007-1011): `_commitCheck(db, live)` runs again and throws the typed `CommitRefused(reason)`. The throw is mapped after rollback, beside `StaleSubject`. Nothing is written, the anchor included, and the gate stays answerable.
3. **On pass, inside `_applyRatification`,** a commit branch runs **outside `_softStep`** and throws on any failure, like the decision-node write (828-830), so a fault rolls the answer back. It confirms the draft with `confirmNode` (body unchanged; `test-365-baseline` stays green). It then writes, with `updateDoorProps`, `commit_status: committed`, `audit_record_id` or `override`, `subject_revision_at_commit`, `subject_digest_at_commit`, `conditions` and `open_conditions` (4.6). For an override it writes one `logMemoryEvent('decision_audit_override', {commit_id, commit_verb, answered_via})` with `dedupe_key: 'decision_audit_override:' + commit_id` (the Q3 counts).
4. The routine `decision:gate:<gate_id>` node is still written by `_applyRatification`. It is the answer record, not the commitment, and it is excluded from the commitment list and the retro corpus.

**Refusal codes**

| Code | Meaning |
|---|---|
| `audit_required` | No valid record and the card is not in override mode. |
| `audit_stale` | Section 4.6. |
| `audit_incomplete` | Section 4.5. |
| `audit_unanswered` | A body finding of the current run has no answer. |
| `audit_attempts_exhausted` | `audit_attempts` is at 2; only override mode remains. |
| `audit_run_unknown` | Section 4.3. |
| `audit_packet_mismatch` | Section 4.3. |
| `commit_confirmed_elsewhere` | Section 0, item 2. |
| `commit_door_only` | A caller passed kind `commit` to `gate_render` (4.8). |

### 4.3 Run id, packet hash and the request store
- **run_id:** `dar_` followed by 16 lowercase hex characters from `crypto.randomBytes(8)`. **commit_id:** `cmt_` followed by 16 hex characters, made the same way.
- **packet_hash:** SHA-256 hex over the canonical JSON of the packet: keys sorted recursively, UTF-8, no whitespace, arrays in given order.
- **Store:** `logMemoryEvent('decision_audit_requested', {run_id, commit_id, about_node_id, subject_revision, subject_digest, packet_hash, requested_at})` with `dedupe_key: 'decision_audit:' + run_id`. `decision_audit_requested` and `decision_audit_override` are added to `EVENT_TYPES` (task T2).
- **Read:** a new export, `readDoorEvent(handle, eventType, key)` in `room-projection.cjs`, re-exported through `navigation.cjs`. It wraps the `eventRowByDedupeKey` query and adds an event-type filter, so a row written through the public `memory_event` tool (type `mcp_client_event_logged`) never matches. There is no TTL; the store survives a restart.
- **Which record counts:** the record of `current_run_id` on the draft, which is the latest filed run. An earlier run's record never counts.

### 4.4 Auditor and packet
- **Agent:** `agents/decision-auditor.md`, on the chain-step-reviewer pattern: read-only tools, `omitClaudeMd: true`, Part 11 excluded with the same reason. The replay uses this exact file.
- **Method steps:** fixed in the agent file, taken from section 2 (constraints and costs, alternative, failure threshold, consistency, gap closing, gates, triage). They are not fetched from Theo.
- **Packet builder:** `buildAuditPacketFrom(handle, aboutNodeId, statement, commitVerb)` is the core. `buildAuditPacket(db, commitId)` wraps it for a live draft. The packet contains:
  - the statement and verb;
  - the about node's type, text, props and `review_status`;
  - its depth-1 neighbours over SOURCED_FROM, INFORMS and SUPPORTS;
  - source ledger rows for claim neighbours, and the presence or absence of a SOURCED_FROM edge for other neighbours;
  - the room's problem type when recorded. Where it is stored is UNVERIFIED (task T5). If absent, `failure` uses its numeric form or its `na_reason`.
- **Delta re-audit:** after `audit_stale`, `draw_commit` returns a new `audit_request` and increments `audit_attempts`. At 2 attempts, the result is `audit_attempts_exhausted` and only override mode is offered.

### 4.5 The record, schema and validity
```
{ run_id, packet_hash, fresh_context_claimed: true|false,
  constraints:  { items: [{text, source_node_id|null, gap|null}] } | { na_reason },
  headline:     { low, base, high } | { na_reason },
  alternative:  { text, tested_on } | { na_reason },
  failure:      { driver, threshold } | { tensions: [...] } | { na_reason },
  consistency:  { holds: true|false, fix|null },
  gates:        [ {metric, threshold, when, action} ]  (2 to 5),
  findings:     [ {text, kind: objection|gap, triage: body|backup|drop, severity: blocker|major|minor, reason} ] }
```
**Valid** when all of these hold:
- every section is filled or carries a non-empty `na_reason`;
- `consistency.holds` is false only with a `fix`;
- there are 2 to 5 gates, each with all four fields;
- every body and drop finding has a `reason`;
- `run_id` and `packet_hash` match the stored request.

Anything less is `audit_incomplete`.

**Nodes** (one transaction, through `insertNode`):
- `audit:decision:<run_id>`: type `audit`, `review_status` confirmed by system (the Part 9 audit-node carve-out, Canon 364-366). Process facts only, linked by the props `commit_id` and `run_id`, with no edge.
- `finding:<run_id>:<n>`: type claim, born proposed, `epistemic_type` model_derived_assertion. Linked to the draft by INFORMS with an `audit_stance` prop. Findings write no verification record on the about node.
- `watch:<run_id>:<n>`: type assumption, linked to the draft by INFORMS.

### 4.6 Staleness and finding answers
- **Digest:** SHA-256 over the canonical JSON of `{type, review_status, properties minus door-written props}` for the draft and for the about node. `review_status` is included because a confirm or supersede of the about node changes the column, not the properties. `confidence` and `valid_from` are excluded.
- **Fresh check:** the request stores both nodes' revisions (`_readRevisions`) and the digest. At commit, if the revisions are unchanged, the record is fresh. If a revision rose, the digest is recomputed: equal means a bookkeeping-only change (for example `last_seen_at`), so the record is fresh; different means `audit_stale`. Unknown revisions fall back to the digest alone.
- **Finding cards:** one card per body finding of the current run, kind general, subject the finding node, with elicitation off. Shape: **F.9 per item** (Canon 179), declared as such. The options are:
  - `approve` (accept; the commitment carries it as a condition);
  - `reject_not_true`, `reject_not_material`, `reject_already_answered`;
  - `defer` (left open).

  This is a stated deviation from the three-option F.0 form. The three reject ids are one Reject verb with its reason category carried in `chosen`, because `gate_answer` takes no free text.
- **Carrier, durable past the 30-minute TTL:**
  - An approve is read from the `decision:gate:<gate_id>` node.
  - A reject or defer is read from the anchor through `readGateAnswerAnchor(handle, gate_id)`. It is trusted because the `memory_event` tool now refuses the `gate_answer:` prefix (T3).
  - The finding-to-gate map is `finding_gates` on the draft. An expired, unanswered card is re-drawn and the map is updated. Answers already given persist.
- **What the commit writes from the answers:**
  - Approved findings go to `conditions` and deferred findings to `open_conditions`, as finding id lists on the draft.
  - For each reject, the door writes one `REJECTED_BECAUSE` edge from the finding to the decision node of that answer, with the reason category as an enum prop (Canon 170).
  - Defer keeps the finding open with INFORMS. Canon 179's competing-claim form (CONTRADICTS) is not used, to avoid flooding the contradiction sensor. This is a stated deviation.
- **Floor notice:** finding cards are kind general, so a claim-subject notice still shows. The commit card's subject is a decision node, and the floor is claim-only, so it shows no notice. This is stated, not a loss.
- **After an edit** to the draft or about node, the existing stale-subject check refuses the commit card, and the door re-draws a fresh card.

### 4.7 Export licence (R-E), by revision at transition
- **Flag:** `--commitment <commit_id>`, repeatable, placed after the room path. Added to `generate-deck.cjs` (an `indexOf` loop beside `--output`), to `generate-presentation.cjs` `parseArgs`, and to `scripts/render-pdf` (Python, read-only sqlite3).
- **Version check:** every flagged script prints one stamp line, `commitment-licence: <ids>` or `commitment-licence: exploration`, as the first line of stdout. A calling command that does not see that line treats the run as exploration, because an old copy silently ignores the flag.
- **Who passes the flag:**
  - `/mos:deck`, `/mos:present`, `/mos:publish` and `/mos:export` (for `render-pdf`), and their `skills/*/SKILL.md` mirrors.
  - They call `commit_decision list`. When commitments exist, they offer them on a card, and pass `--commitment` only for the ids the navigator picks.
  - "Presents a recommendation" is not judged by the model; the navigator's pick decides. Where a model drives the command, this is advice.
- **Output paths:**
  - A flagged run writes to `exports/commitment/<commit_id>/` (deck, presentation or pdf).
  - Unflagged runs write where they do today and add an exploration footer. They are never refused, and their exit code is unchanged.
  - Regenerators (cascade, watcher, serve scripts) never write the commitment path, so they cannot overwrite a licensed export.
  - `publish-ops deploy` takes an optional `--commitment <id>` to deploy that folder. Otherwise it deploys `exports/presentation`, labelled exploration. It prints the stamp of what it ships.
- **Licence:** each named id is a door commitment with `commit_status: committed` and `audit_record_id` or `override`, as written at its transition. A later rewrite of the about node does not revoke it.
- **Refused export:** only a flagged run can be refused. It exits with code 3 and one stderr line: "Commitment <id> is not a recorded door commitment. Record it with the commit step, or export without --commitment as exploration." No override exists at script level; the override lives at the door.
- **Day one (RULED, R-E):** no room is blocked at its start. A room can begin from anything. Only an export that names a commitment needs the licence.

### 4.8 Door-only guards in gate_render
- **Caller-supplied kind:** `gate_render` refuses `kind: "commit"` from a caller with `commit_door_only`. It tests only the caller's argument when `mirror_of` is undefined, before line 1455, so a mirror of a real commit card is not refused.
- **Override mode carrier:** the door sets `override_mode: true` on the ledger entry. `gate-raised.cjs` adds an `override_mode` field to the raised record (103-121). `_prepareMirror` copies it from the record, so a mirror keeps it, and `_commitCheckAt` reads it from the live entry.

### 4.9 Kill test (RULED: Q4, Q5, Q9)
Codex freezes the slots, and the owner scores blind. The block arms on the first build. **Q9:** a fail opens an owner review item and allows one revise-and-replay of the auditor. A second fail goes to the owner to keep, change or remove the audit.
- **Retro corpus:**
  - **Scope:** rooms under `~/MindrianRooms/` named in the pre-registration.
  - **Items:** confirmed decision nodes whose option or text contains pursue, adopt, recommend, choose or go ahead, plus qualified opportunities, excluding `decision:gate:*` records whose subject is a door draft. An outcome-blind labeller marks each item as a commitment or not, by a written rule.
  - **Snapshot:** a room.db file at filing time from the room folder's git history, when room.db is tracked (UNVERIFIED, task T14). Otherwise a text-only packet from the markdown at that commit, marked `packet_mode: text`. Items with neither are excluded and counted.
  - **Packet:** `buildAuditPacketFrom` on the snapshot handle.
- **Prospective corpus:** every door commitment after the build. Failed means the commitment later reaches `superseded` or `stale` through a recorded human gate (`transitions.cjs` 73-74; Part 9 requires a human for superseded), or a later door commitment on the same about node reverses it. Replayed at a date Codex freezes.
- **Slots:**

| Slot | Unit | Meaning |
|---|---|---|
| N_failed_min, N_held_min | items | Minimum sample of each kind. |
| R | runs per item per arm | Repeated runs. |
| M | hits | Margin of arm 1 over arm 2. |
| H | body findings per held item | Ceiling on noise. |
| V | share of matched body findings across runs | Run-to-run agreement. |
| L | seconds | Latency per audit. |
| T | tokens | Token cost per audit. |

- **Definitions:**
  - **Failed:** a reversed item.
  - **Held:** still confirmed at the window end.
  - **Hit:** a body objection (not a gap) matched to the recorded cause.
  - **Match:** the scorer judges two findings to be the same cause.
- **Arms:**
  - Arm 1 is `agents/decision-auditor.md`.
  - Arm 2 is the `/mos:challenge-assumptions` steps, run non-interactively by a fresh agent on the same packet.
  - Both arms' raw findings go through one shared triage pass by a fresh agent that is blind to arm.
  - Blinding is to arm, not to outcome, and this limit is stated.
- **Not run:** a sample below the minimums is reported as "not run", never "passed".

### 4.10 Failure behaviour
- If the auditor errors or times out, the draft stays proposed and override mode is offered.
- A partial record is `audit_incomplete`.
- If room.db cannot be read, a flagged export refuses with the stated line, and an unflagged export is unchanged.

## 5. Where Theo fits
Generic method only. A generic lookup on 2026-12-10 grounded Red Teaming and returned partial coverage for the ordering of the rest. The auditor's steps are fixed in its agent file.

## 6. What stays different
hire-your-mck starts from a decision the user brings and audits a numeric headline. MindrianOS borrows only the adversarial pass at the commit door, with `na_reason` where numbers do not exist. No firm's name, template or brand is copied.

## 7. Tests
Listed per task in the plan below.

## 8. Owner rulings
- **R-A:** commitments are audited only at a dedicated commitment step. Routine answers are exempt.
- **R-B:** the opportunity audit fires at qualify. Deferred by R-D.
- **R-C:** audit record authorship is attributed, not proven. The run id is recorded. A signed run token comes later.
- **R-D (2026-12-11):** v1 is one commit door. The audit runs inside it, and the export licence keys on it. The other classes are later work, not dropped.
- **R-E, which rules Q8 (2026-12-11):** a room can start from anything. Exports are never blocked for lack of a commitment. Only an export that names a commitment needs the licence. Others carry the exploration label.
- **Q1:** three audited classes in the full design, narrowed for v1 by R-D.
- **Q2:** Desktop chat and Cowork are one surface. A commitment there is blocked until the navigator overrides with reason `no_audit`.
- **Q3:** an override class past its frozen rate becomes an owner review item.
- **Q4:** Codex freezes the kill-test values. The owner scores blind.
- **Q5:** the block arms on the first build.
- **Q6 and Q10:** the mint guard moves to `advanceOpportunityStage`'s lifecycle axis, in the qualification design (section 9).
- **Q7:** the hub and standalone views are exempt.
- **Q9 (2026-12-11):** a kill-test fail opens an owner review item and allows one revise-and-replay of the auditor. A second fail goes to the owner to keep, change or remove the audit. The block still arms on the first build.
- **Finish ruling (2026-12-11):** revision 5 folds in every finding. There is no further review round. The GSD phase plans from revision 5 and carries the remaining checks as plan tasks and tests.

No owner question is open for v1.

## 9. Later work (deferred by R-D, not dropped)
- **Qualification audit (R-B):** first a real qualify step, then the lifecycle guard (Q10), then closing the general-card opportunity path (`gate.cjs` 253-258). `qualifyCandidate` has no production caller today (`commands/qualify-opportunity.md` 66-86).
- **General export classes, and a git-push deploy check.**
- **A non-blocking sensor** that offers the door when a decision's text reads like a commitment.
- **Claim receipts (Proposal B), the rule loop (Proposal C), and a signed auditor run token (R-C).**
- **Theo:** a decision-audit method sequence with problem-type variants.

## Detailed Implementation Plan

Ordered tasks. Each task lists the files, the tests and the pins. Tasks T1 to T5 have no dependency on each other. T6 needs T1 to T5. T7 and T8 need T6. T9 needs T7. T10 to T12 need T9. T13 runs last. T14 can run beside T6 onward.

| # | Task | Files to create or modify | Tests to add or update | Pins to move |
|---|---|---|---|---|
| T1 | Freeze the JSON shape and refusal codes; write the auditor agent | create `agents/decision-auditor.md` (read-only tools, `omitClaudeMd: true`, Part 11 exclusion, fixed method steps) | agent born-wired and exclusion checks in the existing Part 11 test suite | none |
| T2 | Add the two door event types | modify `lib/core/navigation/memory-events.cjs` (`EVENT_TYPES`) | leg: both types accepted; an unknown type still refused | none |
| T3 | Reserve door dedupe prefixes | modify `lib/mcp/tools/graph.cjs` `memoryEvent` to refuse `gate_answer:`, `decision_audit:` and `decision_audit_override:` | legs: each prefix refused; other keys unchanged | none |
| T4 | Event-type-filtered door read | modify `lib/core/navigation/room-projection.cjs` (add `readDoorEvent`); `lib/core/navigation.cjs` (export) | legs: right type found; a same-key row of another type not found | none |
| T5 | Locate the room's problem-type field | read only; record the result in the plan | none | none |
| T6 | Door core | create `lib/core/navigation/decision-audit.cjs`: `buildAuditPacketFrom`, `buildAuditPacket`, canonical JSON, digest, request store, `writeDecisionAudit`, `updateDoorProps`, validity check | create `tests/test-<phase>-decision-audit-core.cjs`. Legs: canonical hash stable; digest ignores door props and `last_seen_at`; digest changes on `review_status`; incomplete record refused; unknown run and hash mismatch refused; `updateDoorProps` keeps `review_status`; audit node system-confirmed; findings proposed with no verification record | none |
| T7 | The tool and its ops | modify `lib/mcp/tools/gate.cjs`: register `commit_decision` (open, file_audit, draw_findings, draw_commit, list), `connectors` export, Part 11 declaration; mint with elicitation off; `override_mode` on the ledger entry | create `tests/test-<phase>-commit-door.cjs`. Legs: open is idempotent; list returns only committed drafts; finding card re-drawn after expiry with answers kept; elicitation off on both card kinds | `tests/test-270-tool-schema-budget.cjs` AFTER block (toolCount 76 to 77, fresh measured bytes; line-193 baseline untouched); `tests/fixtures/267/wire-snapshot-zod4.json`; `tests/fixtures/384-s7-tools-list-golden.json`; `tests/test-400-job-sentences.cjs` line 306 (MCP tools 63 to 64) plus an entry in `data/mcp-tool-job-sentences.json`; regenerate `data/mcp-tool-connectors.json` and `data/connector-registry.json` with `scripts/build-connector-registry.cjs` (its check passes) |
| T8 | gate_render guard and the mirror carrier | modify `lib/mcp/tools/gate.cjs` (refuse caller kind `commit` before line 1455); `lib/mcp/gate-raised.cjs` (`override_mode` field); `_prepareMirror` copies it | legs: caller kind `commit` refused with `commit_door_only`; a mirror of a commit card allowed and keeps `override_mode` | none |
| T9 | Commit refusal and the commit branch | modify `lib/mcp/tools/gate.cjs`: `_commitCheckAt` pre-transaction after the stale check; `_commitCheck` plus `CommitRefused` in `_answerInTx` beside `StaleSubject`; mapping after rollback; commit branch outside `_softStep` that throws on failure; override event with dedupe key; REJECTED_BECAUSE writes; `conditions` and `open_conditions` | add to `tests/test-<phase>-commit-door.cjs`. Legs: each refusal code with the gate answerable and no anchor written; fault in the commit branch rolls back (not swallowed); `commit_confirmed_elsewhere` when the draft was confirmed by another caller; a general card cannot confirm a draft; override writes one event with class and `answered_via`; routine kinds and the terminal-card leg unchanged | `tests/test-365-baseline.cjs` stays green (no `confirmNode` edit) |
| T10 | Export flag and paths | modify `scripts/generate-deck.cjs`, `scripts/generate-presentation.cjs` (`parseArgs`), `scripts/render-pdf`, `scripts/publish-ops` (optional `--commitment`, stamp print): stamp line, `exports/commitment/<id>/` path, exit code 3 | create `tests/test-<phase>-export-licence.cjs`. Legs: unflagged never refused, exit code unchanged, footer added; flagged with a valid id licensed; flagged with an unknown id exits 3 with the line; licence survives an about-node rewrite; regenerators do not touch the commitment path; stamp line present | none |
| T11 | Commands and skills | create `commands/commit.md` and `skills/commit/SKILL.md` (Part 11 wired, `hitl_shape: F.0`); modify `commands/deck.md`, `commands/present.md`, `commands/publish.md`, `commands/export.md` and `skills/deck`, `skills/present`, `skills/publish`, `skills/export` SKILL.md (call `list`, card, pass ids, check the stamp line) | command shape and born-wired suites; the `test-400` command count, if commands are counted there | `tests/test-400-job-sentences.cjs` command count, if it moves |
| T12 | Surface behaviour | in `commands/commit.md`: dispatch on the CLI and Remote Control; override-only in the Desktop chat (chat and Cowork are one surface) | leg: the Desktop path offers only override mode; the dispatcher returns `requires_host_dispatch` with a null verdict | none |
| T13 | Part 8 and the full run | none | Part 8 canary leg: no room text in any Theo call from the door; run the full suite | none |
| T14 | Kill-test pre-registration and corpus | create the pre-registration file (Codex freezes the slots); confirm whether room.db is tracked in room git history; build the retro corpus; run arms 1 and 2; record the result per Q9 | none (an evaluation, not a unit test) | none |
