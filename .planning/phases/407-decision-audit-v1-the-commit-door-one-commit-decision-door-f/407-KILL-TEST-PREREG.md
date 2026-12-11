# Phase 407 kill test: pre-registration

Design: `407-DESIGN.md` revision 5, section 4.9, section 8 (Q3, Q4, Q5, Q9), task T14.
Plan: 407-05. Written 2026-12-11 by the plan executor at plugin commit `99f07687f`.
This file holds room ids, counts and SHA-256 values only. It holds no room text, no room
folder name and no personal name. Every room-derived file is under
`$HOME/.mindrian/kill-test-407/`, outside git.

## Purpose and rulings

The kill test checks one claim: arm 1 (the decision auditor) finds the cause of a later
failure more often than arm 2 (a plain challenge-assumptions pass), at an acceptable
noise, agreement, latency and token cost. The rulings below are quoted from design
section 8. They are locked.

- **Q3:** "an override class past its frozen rate becomes an owner review item."
- **Q4:** "Codex freezes the kill-test values. The owner scores blind."
- **Q5:** "the block arms on the first build."
- **Q9 (2026-12-11):** "a kill-test fail opens an owner review item and allows one
  revise-and-replay of the auditor. A second fail goes to the owner to keep, change or
  remove the audit. The block still arms on the first build."

The kill test does not gate the build (Q5).

## Arms

Both arms read the same packet. Each run is one fresh process with no session memory.

- **Arm 1:** `agents/decision-auditor.md`.
  - decision-auditor.md git blob sha: `87d6a6b9c2434c4e9351d29d4e5c6c030601b988` (equal to `HEAD:agents/decision-auditor.md` at `99f07687f`; the working copy has no change).
  - decision-auditor.md sha256 (whole file): `10451e3267fb6e19919385cdd9c241b166d88b4dc0f603ede29c098c5febb43c`.
  - System prompt file: the body of the agent file after its frontmatter (every line after the second `---` line). sha256 of that body: `7beff95d6497f9be26a86eef29691cd073ad7d0f32e55c0920f404f1c44c39e7`.
  - The dispatch prompt also carries `run_id` and `packet_hash` as the agent's input contract asks. `packet_hash` is the `packetHash` of `lib/core/navigation/decision-audit.cjs` over the packet.
- **Arm 2:** `kill-test/arm2-challenge-assumptions.prompt.md`.
  - sha256: `9ac9882443394015f73889de0e48130795328c52359e2abb74578c5067fc0f0b`.
  - Source: the steps of `commands/challenge-assumptions.md` (sha256 `c580fd3e5bcbd1794d91b5fa3d82d9a2d85aca543c4049334264ed4430eff498`) and its method reference `references/methodology/challenge-assumptions.md` (sha256 `5c5971986ca06edd9703d54f454ea55dcb415c7e15337e3729d222050722ba37`), restated for a non-interactive fresh agent (no gate, no question to a person, no file write; the packet is quoted data).
- **Dispatch (both arms):**

      claude --print --bare --no-session-persistence --system-prompt-file <file> --allowedTools Read --output-format json --model claude-opus-5-5

  The packet JSON goes on stdin. One fresh process per run.
- **Model:** `claude-opus-5-5` (owner standing rule: every agent runs on Opus 5.5). The frozen value is the `model` slot below.
- **Dispatch precondition (PROVEN 2026-12-11 from `claude --help`):** `--bare` reads Anthropic auth only from `ANTHROPIC_API_KEY` or an `apiKeyHelper` given through `--settings`; it never reads OAuth or the keychain. `ANTHROPIC_API_KEY` was not set in the executor shell on 2026-12-11. A run without one of the two fails on auth.
- **Brain boundary (Canon Part 8):** `--bare` loads no plugin and no MCP server, and `--allowedTools Read` grants no network tool. No arm, triage or labeller run can reach Theo or a Brain tool.

## Shared blind triage

- Prompt file: `kill-test/triage.prompt.md`, sha256 `242b306d6ce5f1ad978e8b98cf16717cbff5cef42d20b0188bb9933fc7b6eb96`.
- One fresh agent per item, with the same dispatch line as the arms. It receives the packet and the raw findings of both arms for that item, shuffled, with the arm labels removed and each finding under an opaque token. It returns `{token: {triage: body | backup | drop, reason}}` by the definitions of design Terms.
- The token-to-arm key is written to `$HOME/.mindrian/kill-test-407/sealed/` and is not shown to the triage agent or to the scorer.
- **Stated limit (design 4.9):** blinding is to arm, not to outcome. The triage agent reads the packet, which is built at filing time and holds no outcome, but the scorer later reads the recorded cause.

## Corpus

- **Scope:** the room folders listed in "Snapshot source per room" below, by room id. The id-to-folder map is `$HOME/.mindrian/kill-test-407/sealed/room-map.json` (mode 0600), sha256 `b64f532b758a0f8783302680d212c31a460fda19ee7d4ac28b42566a65e44041`. Out of scope: `_archive`, plain files and zip archives at the top level, hidden folders (`.impeccable`, `.memory`, `.rooms`), and rooms nested inside a top-level folder.
- **Item rule (design 4.9):**
  - a decision node that was confirmed when filed (current `review_status` confirmed, superseded or stale; the last two are reachable only from confirmed in `transitions.cjs`, so a failed item stays in the corpus) whose `option` or `text` property contains pursue, adopt, recommend, choose or go ahead, as a case-insensitive whole word (regex `\b(pursue|adopt|recommend|choose|go\s+ahead)\b`, flag i);
  - plus an opportunity node whose `lifecycle` property is `qualified` (the D-03 lifecycle axis of `lib/core/navigation/typed-opportunity.cjs`);
  - excluded: a `decision:gate:*` record whose subject is a door draft (its `gate_raised` memory event has `subject_node_id` under `decision:commit:` or `gate_kind` commit), and every `decision:commit:*` draft.
- **Snapshot rule:** a room.db file at filing time from the room folder's git history when room.db is tracked there (no room is, see the table below); otherwise a text-only packet from the markdown at the filing commit, marked `packet_mode: text`.
- **Filing commit:** the newest commit of the enclosing repository at or before the item's `created_at` that touches the room folder (`git rev-list -1 --before=<ISO> HEAD -- <room path>`).
- **Packet:** with a snapshot, `buildAuditPacketFrom` on a read-only handle of the snapshot file. Text-only: `{schema: mos.decision-audit-packet/1, packet_mode: text, statement: <item text>, commit_verb: <first item-rule word found>, about: {id, type, text: <the file at source_path at the filing commit, cut to 8,000 characters>}, neighbours: [], problem_type: <extractExplicitProblemType of STATE.md at that commit when it yields a value, else null>}`.
- **Exclusions:** an item with no snapshot and no file at `source_path` at the filing commit is excluded and counted by reason. A room whose `nodes` table has no `review_status` column cannot apply the item rule and is counted by reason.
- **Reads:** the current room.db of each room is opened only through `navigation.openRoomDbReadOnlyForCaller` (SQLite `mode=ro`). Nothing is written into `~/MindrianRooms`.

### Snapshot source per room

PROVEN 2026-12-11 by the plan executor. Columns: `own_git` = the room folder has its own
`.git`; `enclosing_top` = `git rev-parse --show-toplevel` from the room folder;
`roomdb_tracked` = `git ls-files -- <room>/.mindrian/room.db <room>/room.db` in that
repository lists a file; `tracked_md` = count of tracked `.md` files under the room
folder; `roomdb_on_disk` = a current `.mindrian/room.db` exists.

Result: no room has its own repository; every room sits in the home folder repository;
no room tracks room.db (the repository tracks only a `room.db-shm` and a `room.db-wal`
under one folder, no `room.db`). Every packet is therefore text-only (`packet_mode:
text`), or the item is excluded.

| room | own_git | enclosing_top | roomdb_tracked | tracked_md | roomdb_on_disk |
|---|---|---|---|---|---|
| R01 | no | home folder repository | no | 57 | yes |
| R02 | no | home folder repository | no | 0 | yes |
| R03 | no | home folder repository | no | 0 | yes |
| R04 | no | home folder repository | no | 315 | yes |
| R05 | no | home folder repository | no | 0 | yes |
| R06 | no | home folder repository | no | 0 | yes |
| R07 | no | home folder repository | no | 0 | yes |
| R08 | no | home folder repository | no | 0 | yes |
| R09 | no | home folder repository | no | 0 | yes |
| R10 | no | home folder repository | no | 0 | yes |
| R11 | no | home folder repository | no | 0 | yes |
| R12 | no | home folder repository | no | 72 | yes |
| R13 | no | home folder repository | no | 0 | yes |
| R14 | no | home folder repository | no | 0 | yes |
| R15 | no | home folder repository | no | 0 | yes |
| R16 | no | home folder repository | no | 0 | yes |
| R17 | no | home folder repository | no | 0 | yes |
| R18 | no | home folder repository | no | 0 | no |
| R19 | no | home folder repository | no | 0 | no |
| R20 | no | home folder repository | no | 0 | yes |
| R21 | no | home folder repository | no | 25 | yes |
| R22 | no | home folder repository | no | 0 | yes |
| R23 | no | home folder repository | no | 43 | yes |
| R24 | no | home folder repository | no | 0 | yes |
| R25 | no | home folder repository | no | 0 | yes |
| R26 | no | home folder repository | no | 1 | yes |
| R27 | no | home folder repository | no | 0 | yes |
| R28 | no | home folder repository | no | 0 | yes |
| R29 | no | home folder repository | no | 0 | yes |
| R30 | no | home folder repository | no | 4 | yes |
| R31 | no | home folder repository | no | 43 | yes |
| R32 | no | home folder repository | no | 0 | yes |
| R33 | no | home folder repository | no | 53 | yes |
| R34 | no | home folder repository | no | 0 | yes |
| R35 | no | home folder repository | no | 0 | yes |
| R36 | no | home folder repository | no | 0 | yes |
| R37 | no | home folder repository | no | 87 | yes |
| R38 | no | home folder repository | no | 20 | no |
| R39 | no | home folder repository | no | 45 | yes |
| R40 | no | home folder repository | no | 0 | yes |
| R41 | no | home folder repository | no | 0 | no |
| R42 | no | home folder repository | no | 0 | yes |
| R43 | no | home folder repository | no | 0 | yes |
| R44 | no | home folder repository | no | 0 | no |
| R45 | no | home folder repository | no | 0 | yes |

## Labeller

- Prompt file: `kill-test/labeller.prompt.md`, sha256 `54b216176911f1a727a5f3392ef1cfe2676f3dd655f6f301adce2097c4b04407`.
- One fresh process per item, with the same dispatch line as the arms and this prompt file as the system prompt. stdin holds only `{item_text: <packet statement>, about_text: <packet about.text>}`. The labeller sees no status, no later edge, no event and no date after filing.
- **Written rule:** a commitment is a recorded choice to pursue, adopt, recommend, choose or go ahead with one specific option, made by the room's owner. A plan, a question, an option list or a hypothesis is not a commitment.
- Output per item: `commitment` or `not_commitment`, with one reason. A run that errors is retried once; then the item is excluded and counted.
- Only items labelled `commitment` enter scoring.

## Outcomes

- **Failed:** the item reached `superseded` or `stale` through a recorded human gate (a `status_superseded` or `status_stale` memory event on the item whose `created_by` is `user`, the mark `lib/core/navigation/transitions.cjs` writes for a human `byUser`; Part 9 requires a human for superseded), or a later door commitment on the same about node reverses it. The recorded cause is the `reason` text of that event or gate record.
- **Held:** still `confirmed` at `window_end`.
- **Open:** neither failed nor held; excluded from scoring and counted.
- Outcomes and recorded causes are sealed in `$HOME/.mindrian/kill-test-407/sealed/outcomes.json` (mode 0600). They are not shown to the labeller, the triage agent or either arm. `items.jsonl`, the list the arms read, holds only `token`, `packet_mode` and `packet_file`.

## Prospective corpus

Every door commitment (a `decision:commit:*` draft with `commit_status: committed`)
written after the build. It is replayed at `prospective_replay_date`, which Codex
freezes. Failed and held use the definitions above. It is not run in this phase.

## Slots

Codex writes every value (owner ruling Q4). The executor left every value empty.

| Slot | Value | Unit | Meaning |
|---|---|---|---|
| N_failed_min | 10 | items | Minimum number of failed items labelled commitment. |
| N_held_min | 20 | items | Minimum number of held items labelled commitment. |
| R | 3 | runs per item per arm | Repeated runs of each arm on each item. |
| M | 3 | hits | Margin of arm 1 hits over arm 2 hits on failed items. |
| H | 0.5 | body findings per held item | Ceiling on arm 1 noise on held items. |
| V | 0.70 | share of matched body findings across runs | Run-to-run agreement of arm 1. |
| L | 60 | seconds | Ceiling on the median latency per arm 1 audit. |
| T | 12000 | tokens | Ceiling on the median token cost per arm 1 audit. |
| window_end | 2027-06-11 | ISO date | The date at which held is read. |
| prospective_replay_date | 2027-06-18 | ISO date | The date of the prospective replay. |
| model | claude-opus-5-5 | model id | The model of every arm, triage and labeller run. |
| Q3_override_rate pursue x browser_nonce | 0.10 | overrides per door commitment | Q3 review threshold for this class. |
| Q3_override_rate pursue x mcp_relayed | 0.10 | overrides per door commitment | Q3 review threshold for this class. |
| Q3_override_rate adopt x browser_nonce | 0.10 | overrides per door commitment | Q3 review threshold for this class. |
| Q3_override_rate adopt x mcp_relayed | 0.10 | overrides per door commitment | Q3 review threshold for this class. |
| Q3_override_rate recommend x browser_nonce | 0.10 | overrides per door commitment | Q3 review threshold for this class. |
| Q3_override_rate recommend x mcp_relayed | 0.10 | overrides per door commitment | Q3 review threshold for this class. |

`N_failed_min` gives the comparison multiple distinct reversals. `N_held_min` spreads the noise estimate across twenty commitments. With an empty retro corpus, the prospective corpus must meet both minimums or the result is NOT RUN. `R` gives each arm three runs to check repeatability. `M` requires a lead of at least three hits. `H` makes an average above one body finding per two held items fail. `V` requires at least seven in ten body findings to match across runs. `L` caps the median wait at one minute in the commit flow. `T` budgets for packet context and structured findings with a finite median cost ceiling. `window_end` gives six months from the preregistration date for prospective outcomes to accrue. `prospective_replay_date` gives one week after cutoff to prepare the blind materials. `model` follows the owner's Opus 5.5 rule. All six `Q3_override_rate` classes use the same threshold because there is no class-specific baseline in the preregistration. Each class goes to owner review when its rate exceeds one override in ten commitments.

Q3 class: `commit_verb` (pursue, adopt, recommend; `CONSTANTS.COMMIT_VERBS` of
`decision-audit.cjs`) by `answered_via` (browser_nonce, mcp_relayed;
`lib/mcp/answer-route.cjs`). The count source is the `decision_audit_override` memory
event (design 4.2). A class past its frozen rate becomes an owner review item; nothing
changes automatically (Q3).

## Scoring

- A **hit** is a body objection (kind objection, triage body; not a gap) that the scorer matches to the recorded cause of a failed item.
- A **match** is the scorer's judgement that two findings name the same cause.
- The owner scores blind to arm, from a sheet that hides the arm. The arm key is sealed under `$HOME/.mindrian/kill-test-407/sealed/`, and its SHA-256 is written in this section before scoring starts.
- Arm key sha256: (written before scoring)

## Decision rule

- **PASS** when all of these hold:
  - on failed items, arm 1 hits minus arm 2 hits is at least M;
  - on held items, arm 1 body findings per item is at most H;
  - run-to-run agreement of arm 1 is at least V;
  - the median latency of arm 1 is at most L seconds;
  - the median token cost of arm 1 is at most T tokens.
- **FAIL** when the sample meets the minimums and any condition above does not hold.
- **NOT RUN** when the labelled sample is below N_failed_min failed items or below N_held_min held items. A NOT RUN result is never reported as passed.

## Q9 handling

- A FAIL opens an owner review item and allows one revise-and-replay of `agents/decision-auditor.md`. The replay uses the frozen slots and a new arm 1 hash.
- A second FAIL goes to the owner, who keeps, changes or removes the audit.
- Q5: the block stays armed in every case: PASS, FAIL, second FAIL and NOT RUN.

## Freeze record

- frozen_by: Codex
- frozen_at: 2026-12-11T06:45:19Z
- slot table SHA-256 (the Slots and Decision rule sections): 553b9ee35470e024216ae5f25a9fb3723eb63ea2d391075df45d6972d2b4c00a

Nothing in the Slots and Decision rule sections changes after the freeze.

The slot table SHA-256 is the SHA-256 of the lines from `## Slots` up to the line before
`## Scoring`, followed by the lines from `## Decision rule` up to the line before
`## Q9 handling`, after the values are written. From the repository root:

    awk '/^## Slots$/{p=1} /^## Scoring$/{p=0} /^## Decision rule$/{p=1} /^## Q9 handling$/{p=0} p' .planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/407-KILL-TEST-PREREG.md | sha256sum

## Corpus manifest

Written by plan 407-05 task 2 on 2026-12-11 with `node kill-test/build-corpus.cjs build`, `label` and `manifest`. Counts and SHA-256 values only. PROVEN by the run.

- Items found by the item rule: 14. Items with a packet: 0.
- Rooms excluded before the item rule: no_roomdb 5, schema_without_review_status 3.
- Items excluded, by reason: no_file_at_source_path 11, no_filing_commit 3.
- packet_mode counts: none.
- Label counts: none.
- Outcome counts among commitments: none.

| room | items found | excluded by reason |
|---|---|---|
| R05 | 1 | no_filing_commit 1 |
| R13 | 2 | no_filing_commit 2 |
| R33 | 7 | no_file_at_source_path 7 |
| R39 | 4 | no_file_at_source_path 4 |

- items.jsonl sha256: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
- labels.jsonl sha256: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
- sealed/outcomes.json sha256: `79f34f46565ac39c0b6bffb5c5a65d677bd59c08f0e9977cb01eadf745de1ea5`

Findings (PROVEN 2026-12-11):

- The retro corpus is empty. All 14 items that match the item rule are excluded, so the labeller ran 0 times and `items.jsonl` and `labels.jsonl` are empty files (the sha256 above is the hash of an empty file).
- The `source_path` of every one of the 14 items is a gate id or a card id (`gate:<id>` or `card:<id>`), not a markdown path. So no text-only packet can be built for them, even where a filing commit exists (rooms R33 and R39).
- 3 items are in rooms with 0 tracked files, so they have no filing commit (rooms R05 and R13).
- 0 opportunities are at lifecycle `qualified` in any room. 0 `decision:commit:*` drafts exist in any room.
- 3 rooms have a `nodes` table without a `review_status` column (an older schema), and 5 room folders have no room.db.
- Consequence under the Decision rule: the retro corpus gives 0 failed and 0 held items, so the retro replay is NOT RUN for any positive N_failed_min or N_held_min. The prospective corpus is the only corpus that can give a result.

## Run record

Written by plan 407-07 on 2026-12-11 with `node kill-test/run-arms.cjs run`. Counts and
SHA-256 values only. No room text. PROVEN by the run.

- Retro replay: **NOT RUN**. Reason, from the Decision rule: the labelled sample is 0 failed
  items (below N_failed_min 10) and 0 held items (below N_held_min 20). A NOT RUN result is
  never reported as passed.
- Freeze gate at run time: frozen_by Codex present; slot table SHA-256 recomputed
  `553b9ee35470e024216ae5f25a9fb3723eb63ea2d391075df45d6972d2b4c00a` (equal); arm 1 blob
  `87d6a6b9c2434c4e9351d29d4e5c6c030601b988` and body sha256
  `7beff95d6497f9be26a86eef29691cd073ad7d0f32e55c0920f404f1c44c39e7` (equal); arm 2 and
  triage prompt sha256 equal to the values above.
- Sample: labelled 0, commitment failed 0, commitment held 0, open 0.
- Arm runs: arm 1 0, arm 2 0. failed_run: arm 1 0, arm 2 0. Triage runs: 0.
- arm-key sha256: none (no arm ran, so no arm key exists).
- score-sheet sha256: none (no score sheet exists).
- run-report.json sha256: `486bb77cd8900d9c640117818d8dc6d9a5201187c332bcfcb0a8d7025d6a6d01`
- Key gate: not reached (the sample gate stops first). `ANTHROPIC_API_KEY` was not set on
  2026-12-11; the runner refuses with `missing_key` before any process starts (proven on a
  synthetic fixture outside the corpus).
- Owner blind-scoring gate (Q4): deferred to the prospective replay on 2027-06-18.
- 407-KILL-TEST-RESULT.md sha256 (as committed by plan 407-07): `1df8b105261210a66f74d2abe56798b087f19558a0c53535a67c204bbbe51116`

## Readings ruled (Codex, 2026-12-11T07:12:59Z)

1. **Hits per arm.** For each failed item labelled commitment, assign each scheduled run one hit if the owner marked at least one of its body objections as a match to the recorded cause, and zero otherwise. For each arm, sum those indicators over items and runs and divide by `R`.
   **Reason.** Each item can contribute at most one hit per arm after averaging, so repeating an objection or repeating the audit cannot multiply the margin.
   **Matches current UNRULED reading.** Yes.

2. **H.** For each held item labelled commitment, divide its total arm 1 findings classified as body, including objections and gaps, by `R`. Average those per-item values over all labelled held items. If any required arm 1 findings output or its triage is missing or invalid, H is unmeasurable and its condition does not hold.
   **Reason.** Every held item has equal weight, and a failed audit or incomplete triage cannot make the measured noise look lower.
   **Matches current UNRULED reading.** No.

3. **V.** Take the failed items labelled commitment that have at least one arm 1 hit in `R` runs. Divide their total arm 1 hit runs by `R` times their item count. If the set is empty, V is unmeasurable and its condition does not hold.
   **Reason.** V measures whether detected causes recur across runs, while M tests the advantage over the comparison arm.
   **Matches current UNRULED reading.** Yes.

4. **L.** For each scheduled arm 1 audit of a labelled failed or held item, sum the monotonic wall-clock intervals from immediately before dispatch to process exit or timeout for every attempt, including a retry. Take the median of those audit totals in seconds. If any scheduled audit lacks elapsed-time evidence for an attempt, L is unmeasurable and its condition does not hold.
   **Reason.** The latency ceiling measures the full wait for an audit, including time spent on a retry.
   **Matches current UNRULED reading.** No.

5. **T.** For each scheduled arm 1 audit of a labelled failed or held item, sum input, output, cache creation input and cache read input tokens over every attempt, including a retry. Take the median of those audit totals. Count an omitted cache field as zero only if the verified CLI schema establishes that omission means zero. Assign zero to an attempt with no usage only if there is evidence that it ended before inference. If any other required usage is missing or invalid, T is unmeasurable and its condition does not hold.
   **Reason.** Summing all attempts measures the token cost of the audit and prevents missing usage from lowering that cost.
   **Matches current UNRULED reading.** No.

6. **Arm stdin.** Send arm 1 exactly `{run_id, packet_hash, packet}`, with a fresh `run_id` for each scheduled run and `packet_hash` computed by `decisionAudit.packetHash(packet)`. Send arm 2 exactly the same `packet` object as top-level JSON. Keep outcomes and scoring labels out of both inputs.
   **Reason.** Both arms see identical evidence and arm 1 receives the identifiers required by its input contract.
   **Matches current UNRULED reading.** Yes, as implemented in `run-arms.cjs`.

7. **Q3 denominator.** Within the registered room scope, count each committed door record once in the `commit_verb` and `answered_via` class of its door approval. Read the route from the unique `status_confirmed` event targeting the draft whose reason matches `answerRoute.confirmReason('commit door approve', via)`. Count at most one matching `decision_audit_override` event per commitment in that class. Report missing or ambiguous route evidence separately and mark rates for the affected verb incomplete. A complete class with zero commitments has no rate. A complete class with a positive denominator opens owner review only when its override rate strictly exceeds the frozen class rate.
   **Reason.** Using the class-specific approval record keeps traffic on one route from diluting the override rate on the other.
   **Matches current UNRULED reading.** No.

8. **CLI envelope.** Before dispatching corpus items, capture a real synthetic response with the frozen dispatch and record the installed CLI version, the response digest, and the verified JSON paths for the error status, result and usage counters. Preserve the raw response, exit status and wall time for each attempt in private storage. Validate the response and the output required by its prompt, including exactly one valid triage class per submitted token. Missing or invalid arm output or triage makes the affected findings metric unmeasurable and its condition does not hold. Missing timing and usage follow L and T.
   **Reason.** A versioned example verifies the parser against the actual CLI, and malformed evidence cannot be scored as zero findings or zero cost.
   **Matches current UNRULED reading.** No.

9. **Prospective corpus.** Enumerate every distinct `decision:commit:*` record with `commit_status` equal to `committed` in the registered room scope, using the door's confirmation timestamp after first live enablement through the end of `window_end` in UTC. Use a filing-time packet from an immutable snapshot or captured packet, with the registered filed-text fallback where applicable. Count exclusions by reason when no filing-time packet can be recovered. Apply the outcome-blind labeller to eligible packets. Using only evidence through that cutoff, seal a failed outcome for a recorded human gate to stale or superseded, or for a later committed decision on the same about node whose record explicitly withdraws or replaces the earlier choice. Record the earliest qualifying failure's documented cause as written, or mark it missing. Mark the remaining items held if still confirmed at the cutoff and open otherwise. Replay on `prospective_replay_date` and apply the frozen minimums to the labelled failed and held items.
   **Reason.** Enumerating door records before reading outcomes and using filing-time evidence preserves the full cohort and prevents hindsight from entering either arm.
   **Matches current UNRULED reading.** No.
