---
kind: qa-sweep
type: qa-findings
classification: NEW FAILURE (F1-F9) on installed v2.0.0-beta.113; root causes confirmed where stated, leads marked as leads
date: 2026-12-17
source: owner test plan run as a careful user in throwaway room beta113-test (session c2247583), second-session leg by session e686716e
scope: install, room binding (session room truth), room hub (Phase 415), jobs to Theo (Phase 412), lighter hooks (Phase 414), research and Eureka, safety, tab title
---

# QA 2026-12-17: beta.113 owner test run

## Context

A Claude Code session ran the owner's 8-part test plan against installed v2.0.0-beta.113 as a user: no code changed. All writes went to the throwaway room `beta113-test` (exploration blueprint), born through the room_create gate. A second session (e686716e) bound to motj-ecosystem for the session-truth leg. Gate cards were answered by the owner on AskUserQuestion.

## Results

| # | Test | Result | Evidence |
|---|---|---|---|
| 0a | Version | PASS | plugin.json `"version": "2.0.0-beta.113"`. `/mos:status` prints no version; only the status line (`mos beta.113`). |
| 0b | Post-update warning clears | FAIL | Status line before and after one `doctor --fix`: `⬡ 📂 mindrianOS ⚠ · -> run /mos:doctor --fix · ... mos beta.113 ⚠ 1`. Doctor summary: `19 healthy / 3 drift / 0 warnings`. |
| 1a | Create + bind | PASS | gate_answer `room_creation.ok true`, `session_bound true`; room_bind `primary beta113-test, effective true`. |
| 1b | All surfaces name beta113-test | FAIL | room_state_bound: beta113-test (`source session.primary`). Status line: `📂 mindrianOS` with cwd ~ and `📂 MindrianOS` with cwd inside the room. Registry: `active beta113-test`. Panel not observed by this session. |
| 1c | Second session, come back | FAIL (chat PASS) | sessions/c2247583.json primary beta113-test; sessions/e686716e.json primary motj-ecosystem; registry active beta113-test, active_session c2247583. Chat still beta113-test; status line still `mindrianOS`. |
| 2a | AGENTS.md / ONTOLOGY.md | PASS | Plain words; "When you need this, look here" table; kinds Claim, Fact, Assumption, Bias, Job, Decision, Assumption to change, Room term. |
| 2b | Hand line kept, generated part refreshes | PARTIAL | Hand line in `mos:hub:hand` block survived 3 rewrites. artifact_file did NOT refresh the hub (meta fp and mtime unchanged); refresh happened only at the next room_bind (`hub.status written, trigger room_bind`). |
| 2c | Hub once, then fingerprint | PASS | First context_assemble: full hub. Second: `{"fingerprint": "c146...", "unchanged": true}`. |
| 2d | Bias proposed until gate | PASS | bias_propose `review_status proposed`; after owner pick, gate_answer `subject_confirmed true`. No card raised by the system; the caller had to call gate_render. |
| 2e | Term card next session | FAIL | Two notes use "intake friction". After rebind + room_startup, ONTOLOGY.md `Proposed terms: None yet.`; no term card. |
| 2f | Changed assumption -> keep-or-replace card | FAIL | Assumption claim + INVALIDATES edge present (read-only DB check). ONTOLOGY.md `Assumption to change ... none yet`; no assumption_change card. Nothing replaced. claim_verify rendered `checking: disputed` and `Checked against: not checked yet` together. |
| 3a | Goal job on card | PASS | `strategy_ratification.goal_written true`, words "find the real problem" kept. |
| 3b | Theo suggests + brief says job sent | FAIL | brain_ask answered with tier words (`straight from the PwS method`). problem-definition/BRIEF.md still: `Theo: not asked: the room was just created (reason: at_birth)`. |
| 3c | Job order chat > nest > goal | FAIL | suggest_next section market-analysis: `nest_provenance.job_id understand-market, job_source nest`, but `next_move.job {id find-problem, origin goal}`; goal_job.how_to says the goal "ranks the next move in every nest". With job_id given: `job_source chat` (PASS). |
| 3d | No confidence number, English | PASS (spoken) | brain_ask raw packet carries `"confidence":0.9`; only voice rules keep it out. |
| 3e | "File a source" offered | PASS | meeting file-meeting: "Ask Theo how to file this source". suggest_next: "Begin Theo's File a source recipe". |
| 4 | Lighter hooks | PARTIAL | 3 prompts, not 10. No hook timeout seen. Voice reminder once. session-close.log: `on-stop-phase88 elapsed_ms=739`, no error. |
| 5a | Quick research approval first | BLOCKED | research_run plan needs a full question_set. Two hand-built sets refused (`d00_failed`, then `uncovered`); the check said L2 "repeats the stated question" though it does not. Approval card never reached. |
| 5b | Eureka: no model judged | PASS (0 pairs) | "it does not compare meaning with a model". Next-step text: "Add content in a second section, or lower nothing" (garbled; room already has 2 sections with content). |
| 6 | room.db missing -> refuse | PASS | eureka, analogies, run_quick, deep_plan: `room_not_ready`, "room.db is missing ... Nothing was written", recovery card offered. Not recreated. Copy restored; claim_read works. |
| 7 | Tab title | BLOCKED | Needs eyes. settings.json carries `CLAUDE_CODE_DISABLE_TERMINAL_TITLE=1`. |

## Findings (top 3 by user harm first)

F1. Surfaces disagree on the bound room (session room truth).
- Seen: chat bound to beta113-test; status line `📂 mindrianOS`; other sessions see "No room bound" in the panel.
- Root cause (panel, confirmed by reading lib/mos-face/dist/bind.js boundRoom lines 7-12): reads `registry.sessions[id].room` (last written July) then `registry.active` only when `active_session === id`; never reads the live `.rooms/sessions/<id>.json`. Status line: lead only, it resolves a room from cwd/legacy state, not the session binding.
- Harm: a user files work believing it lands in another room.

F2. Post-update warning cannot clear.
- Seen: warning stays after `doctor --fix`.
- Root cause (from ~/.mindrian/install-state.json): surface `settings-statusline-command` compares expected `bash "$HOME/.claude/statusline-mos"` against the whole settings.json text (observed = full file), with `$HOME` unexpanded; settings holds the expanded path. Surface `mindrian-last-version` observed `2.0.0-beta.111`; doctor --fix does not rewrite it.
- Harm: users learn to ignore warnings.

F3. Room guide promises that never appear.
- Seen: no term card (2e), no assumption_change card and kind stays "none yet" (2f), hub not refreshed on filing (2b), BRIEF Theo line stale (3b).
- Lead: hub presence for "Assumption to change" does not use findAssumptionsToChange (lib/core/navigation/insights.cjs), which would list this node; no producer proposes room terms from filed notes.

F4. Nest job reported but goal job ranks the move (3c).
F5. Research planner MECE check false "repeats the stated question" (5a).
F6. claim render says `disputed` and `not checked yet` at once (2f).
F7. Doctor voice-style-log rates like `2500%` (denominator 1 turn).
F8. STATE.md returned with raw ANSI colour codes through room_state_bound and meeting.
F9. meeting file-meeting reply exposes internal .planning paths to the host.

## State left

beta113-test archived (not deleted) after this report; active room switched back to motj-ecosystem. room.db backup was in the session scratchpad.
