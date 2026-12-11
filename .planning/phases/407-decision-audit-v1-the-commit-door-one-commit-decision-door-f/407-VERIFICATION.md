---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
verified: 2026-12-11T08:40:05Z
status: gaps_found
score: 12/13 must-haves verified
overrides_applied: 0
gaps:
  - truth: "The kill test arm 1 is the frozen agents/decision-auditor.md, and the replay uses this exact file (DA407-14; design 4.4 and 4.9; 407-KILL-TEST-PREREG.md Arms)"
    status: failed
    reason: "Plan 407-12 (commit ee58c4b26, 07:50Z) added the section '## Theo Recipe Citation' to agents/decision-auditor.md after the Codex freeze (06:45:19Z). The file no longer matches the frozen identity. kill-test/run-arms.cjs freezeGate compares agent_blob and agent_body_sha256 with the frozen values, so the prospective replay on 2027-06-18 fails its freeze gate (agent_blob_differs, agent_body_sha256_differs). No test pins the agent file against the pre-registration. DA407-15 also asks to fill the THEO_RECIPE line later, which changes the file again."
    artifacts:
      - path: "agents/decision-auditor.md"
        issue: "git blob b5c75daa4 (frozen 87d6a6b9c); body sha256 755d59b9... (frozen 7beff95d...); whole-file sha256 8e47c056... (frozen 10451e32...)"
      - path: ".planning/phases/407-decision-audit-v1-the-commit-door-one-commit-decision-door-f/kill-test/run-arms.cjs"
        issue: "FROZEN.agent_blob and FROZEN.agent_body_sha256 (lines 43 to 47) no longer equal the file on disk"
    missing:
      - "One owner decision: (a) Codex re-freezes arm 1 with the new blob and body hashes and records that the change is a citation section with no method change, or (b) the replay pins the frozen blob 87d6a6b9c from git, or (c) the THEO_RECIPE citation moves out of the agent file"
      - "A leg that fails when agents/decision-auditor.md differs from the frozen blob (or from the latest recorded re-freeze), so a later edit cannot break the pre-registration without a test going red"
deferred:
  - truth: "Kill-test verdict (retro replay NOT RUN: 0 failed, 0 held items)"
    addressed_in: "Owner gate, prospective replay 2027-06-18 (window_end 2027-06-11)"
    evidence: "407-KILL-TEST-RESULT.md: 'Verdict: NOT RUN'; Q4 owner blind scoring deferred to the prospective replay"
  - truth: "Theo P2 decision-audit recipe cited by id and version"
    addressed_in: "Outside dependency: Theo dev"
    evidence: "agents/decision-auditor.md line 133 'THEO_RECIPE: none (no Theo recipe yet)'; 407-12-SUMMARY.md deferred"
  - truth: "Shared probe against the hosted Theo"
    addressed_in: "Owner push gate"
    evidence: "docs/THEO-CONSUMPTION.md 'Last probe run' records the local stdio Theo only"
  - truth: "/mos:commit allowed-tools grant with an owner record in data/tool-grants.json"
    addressed_in: "Owner ruling O8"
    evidence: "commands/commit.md frontmatter comment; commit bf8376556 dropped the key"
  - truth: "Live end-to-end /mos:commit run in a real Claude Code session and in the Desktop chat"
    addressed_in: "Owner or human test"
    evidence: "No session transcript exists; all door legs run in process on a capture server"
human_verification:
  - test: "In a real Claude Code CLI session bound to a room, run /mos:commit on one existing node (verb pursue). Let the decision-auditor agent run, file the record, answer each finding card (one approve, one reject with its reason card, one defer), then approve the commit card."
    expected: "commit_decision list shows the commitment with mode audited; the draft holds conditions, open_conditions and one REJECTED_BECAUSE edge; the Agent tool dispatch resolves decision-auditor (or its scoped name)."
    why_human: "Needs a live host, the Agent tool dispatch and a person answering the cards; tests run the door in process only."
  - test: "In the Desktop chat (chat and Cowork are one surface) with the room reachable, ask Larry to record a commitment."
    expected: "No audit is attempted; only the override card is drawn ('Record this commitment without an audit (override no_audit)'); nothing is recorded until the navigator approves it; one decision_audit_override event is written."
    why_human: "The Desktop path is command prose (advice), not code; it needs the real surface and the device bridge."
  - test: "Run /mos:deck (or /mos:present) on a room with one recorded commitment, pick it on the card, then run again and pick exploration."
    expected: "The picked run writes exports/commitment/<id>/ and prints 'commitment-licence: <id>' first; the exploration run writes the old path with the exploration footer, and the footer reads well on the deck."
    why_human: "The card offer and the footer look are model-driven and visual."
  - test: "At phase close, run 'bash scripts/rollback-checkpoint close decision-audit-v1'."
    expected: "docs/rollback/LEDGER.md row decision-audit-v1 changes from open to closed."
    why_human: "Phase-close step owned by the orchestrator or the owner (407-CONTEXT.md Rollback)."
---

# Phase 407: Decision audit v1, the commit door - Verification Report

**Phase Goal:** One commit door (`commit_decision`, `/mos:commit`) is the only way to record pursue, adopt or recommend. A fresh-context read-only auditor argues against each draft; every body finding is answered on its own card or the navigator overrides knowingly (`no_audit`, recorded). An export that names a commitment (`--commitment <id>`) needs its licence; every other export runs as before, never refused, stamped exploration. No room is ever blocked at its start (R-E). Added: DA407-15 Theo sync.
**Verified:** 2026-12-11T08:40:05Z at HEAD e6517d534
**Status:** gaps_found (1 gap, in the kill-test evidence chain; the door, the audit and the licence are VERIFIED)
**Re-verification:** No, initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A commitment exists only as a door draft `decision:commit:<cmt_id>` with `commit_status: committed`, written inside the gate_answer transaction | VERIFIED | `decision-audit.cjs` applyCommit (1028-1116) writes commit props through updateDoorProps after confirmNode; called from `gate.cjs` 862-874 outside `_softStep`, throws on fault. Legs W1, W3, W4, W7 |
| 2 | Approve of a commit card is refused with a typed code before and inside the transaction; nothing is written and the gate stays answerable | VERIFIED | `gate.cjs` `_commitCheckAt` pre-check 2222-2229; `_commitCheck` + `CommitRefused` in `_answerInTx` 1109-1114; mapping 2274-2276. Legs U1 to U9 (one per code), U9 in-transaction |
| 3 | A draft confirmed elsewhere never counts; open mints a new draft | VERIFIED | commitReadiness 879-881; findOpenDraft requires review_status proposed. Legs U8, U11 (general card returns subject_not_claim) |
| 4 | A fresh-context, read-only auditor argues against each draft (constraints, alternative, failure threshold, base and stress, consistency, gates, triage) | VERIFIED | `agents/decision-auditor.md`: tools [Read], omitClaudeMd true, connector excluded; open returns `requires_host_dispatch: true, verdict: null` (decision-audit.cjs 622-624). Legs A1 to A9, T1, K5, Z5 |
| 5 | The record is validated against its stored request (run id, packet hash, every section filled or na_reason, 2 to 5 gates, reasons) | VERIFIED | validateRecord 457-540; request store via logEvent with dedupe `decision_audit:` and readDoorEvent by event type. Legs C15, C16, C18, T3, door-events legs |
| 6 | Every body finding is answered on its own card (approve, reject plus reason, defer) before an audited commit | VERIFIED | draw_findings `gate.cjs` 1608-1660; readFindingAnswers 820-857; readiness audit_unanswered 897-900. Legs T4 to T7, C20, U7. Stated deviation: reject reason on a second card (kind commit_reason), 407-04-PLAN line 95, host limit of 2 to 4 options |
| 7 | The navigator can override knowingly with `no_audit`; the override is recorded with one event keyed per commit | VERIFIED | draw_commit `override: "no_audit"` sets `override_mode` on the ledger entry; applyCommit writes `decision_audit_override` with `answered_via`. Legs T9, W2, W7, Z3, Z4 |
| 8 | `gate_render` refuses caller kind `commit` and `commit_reason`; a mirror of a commit card keeps `override_mode` | VERIFIED | `gate.cjs` 1858-1866, 1326-1327; `gate-raised.cjs` 122, 170. Legs T15 to T19 |
| 9 | Reserved dedupe prefixes cannot be forged through the public memory_event tool | VERIFIED | `graph.cjs` 163 RESERVED_DEDUPE_PREFIXES; readDoorEvent filters event type (`room-projection.cjs` 334). door-events legs (14) |
| 10 | An export that names `--commitment <id>` needs a licence: exit 3 with the one stderr line, nothing written; a licensed run writes `exports/commitment/<key>/` | VERIFIED | `lib/core/commitment-licence.cjs`; generate-deck 81-109, generate-presentation 693-710, publish-ops 143-156, render-pdf 134-200 and 675-689. Legs X3 to X7, X10, X12, P2 to P7 |
| 11 | Every unflagged export runs as before, is never refused, keeps its exit code and carries the exploration stamp and footer; regenerators never touch the commitment path; hub and standalone views are exempt (Q7) | VERIFIED | Legs X1, X2, X8, X11, X13, X14, P1, P8. A flagged run with no room.db refuses; an unflagged run never loads node:sqlite (X8) |
| 12 | Theo sync (DA407-15): named additive keys carried end to end, tier said honestly (weakest step), shared probe passed locally, usage note present | VERIFIED | `lib/core/theo-additive-keys.cjs` used in brain-client 1911-1931 and 1984-1985, chain-recommender 638-640, theo-ask 313-314, theo-face 260-266; `docs/THEO-CONSUMPTION.md`. Legs S1 to S14 (S14 replays the real local probe reply) |
| 13 | The kill-test arm 1 is the frozen auditor file and the replay uses this exact file (DA407-14) | FAILED | Frozen blob 87d6a6b9c, current blob b5c75daa4; 407-12 added '## Theo Recipe Citation' after the freeze. `kill-test/run-arms.cjs` freezeGate will refuse the 2027-06-18 replay |

**Score:** 12/13 truths verified

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Kill-test verdict (retro NOT RUN) and owner blind scoring | Prospective replay 2027-06-18 (owner gate Q4) | 407-KILL-TEST-RESULT.md |
| 2 | Theo P2 recipe id and version | Theo dev | THEO_RECIPE line reads "none (no Theo recipe yet)" |
| 3 | Hosted Theo probe | Owner push | THEO-CONSUMPTION.md records local stdio Theo 60aaf801 only |
| 4 | /mos:commit tool-grant owner record | Owner ruling O8 | commit bf8376556 |
| 5 | Live end-to-end /mos:commit in Claude Code and Desktop | Human test | listed under Human Verification |
| 6 | Kill-test open readings 1 to 9 (Codex ruling) and a prospective corpus builder | Before 2027-06-18 | 407-KILL-TEST-RESULT.md "Open readings"; build-corpus.cjs builds the retro corpus only |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/core/navigation/decision-audit.cjs` | Door core | VERIFIED | 1225 lines; packet, digest, request store, validator, readiness, applyCommit, licence predicate; reached through navigation.cjs wrappers |
| `lib/mcp/tools/gate.cjs` | commit_decision, _commitCheck, CommitRefused, commit branch | VERIFIED | Tool registered 2353-2390 with 5 ops; connectors entry F.0 |
| `lib/mcp/gate-raised.cjs` | override_mode carrier | VERIFIED | 122, 170 |
| `lib/core/commitment-licence.cjs` + `scripts/commitment-licence.cjs` | Licence, stamp, footer, CLI for publish-ops | VERIFIED | Used by 3 scripts; render-pdf has a Python twin with parity leg P7 |
| `scripts/generate-deck.cjs`, `generate-presentation.cjs`, `render-pdf`, `publish-ops` | `--commitment` flag | VERIFIED | Stamp line first, exit 3 refusal, commitment folder |
| `commands/commit.md` + `skills/commit/SKILL.md` | Door command, F.0 and F.9 stages | VERIFIED | K1 to K8; mirror check passes |
| `commands/{deck,present,publish,export}.md` + 4 skill mirrors | Offer commitments, pass ids, read stamp | VERIFIED | K9 to K12 |
| `agents/decision-auditor.md` | Read-only auditor, frozen method | VERIFIED as a surface; FAILED as the frozen arm 1 (truth 13) | |
| `lib/core/theo-additive-keys.cjs`, `docs/THEO-CONSUMPTION.md` | Theo sync | VERIFIED | THEO_CLAIM_ADDITIVE_KEYS has no reader because the plugin has no method_claims reader (stated in the doc) |
| `tests/test-407-*.cjs` (9), `tests/run-all-407.sh` | Tests and runner | VERIFIED | 141 legs pass |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| commit_decision tool | decision-audit.cjs | navigation.openCommitDraft, fileAuditRecord, prepareCommitDraw, listCommitments | WIRED |
| gate_answer approve (kind commit) | _commitCheckAt / _commitCheck | `_isCommitCard(live)` at 2224 and 1111 | WIRED |
| _applyRatification | applyCommit | 862-874, outside `_softStep` | WIRED |
| draw_commit override | ledger entry override_mode | `_drawDoorCard(..., {override_mode: true})` 1716 | WIRED |
| export scripts | door licence | checkLicence -> readCommitment -> isLicensedCommitment | WIRED |
| publish-ops | scripts/commitment-licence.cjs | `node "$LICENCE_CLI" check` 147 | WIRED |
| export commands | commit_decision list | command prose (advice where a model drives, design 4.7) | WIRED (prose) |
| brain-client, chain-recommender, theo-ask, theo-face | theo-additive-keys.cjs | lazy require + pickNamedKeys | WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| commit_decision list | commitments | SQL over nodes with DRAFT_PREFIX and commit_status committed | Yes | FLOWING |
| export licence | commitment view | read-only room.db row props | Yes | FLOWING |
| Theo options tier_words | provenance_tier | Theo recommend_chain reply step keys | Yes (S14, real local reply) | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase runner | `bash tests/run-all-407.sh` | PASSED=42 FAILED=1 SKIPPED=0 KNOWN=4 (exit 1) | see note |
| 407 legs | same run | 141 passed, 0 failed (9, 14, 24, 38, 15, 8, 12, 7, 14) | PASS |
| The one FAILED neighbour | `node tests/test-369-gate-recovery.cjs` x3 at HEAD | leg 5 "database is locked" in 2 of 3 runs | pre-existing flake |
| Same suite at the rollback tag | git archive of `rollback/decision-audit-v1-start`, 4 runs | leg 5 "database is locked" in 3 of 4 runs | PROVEN not a 407 regression |
| Deferred item 1 of 407-06 | `node tests/test-400-domain-gate.cjs` | 11 passed, 0 failed (G9 healed) | PASS |
| Arm 1 identity | `git hash-object agents/decision-auditor.md` | b5c75daa4 (frozen 87d6a6b9c) | FAIL (gap) |

Note: 407-11-SUMMARY claims PASSED=43 FAILED=0. That total is not stable on this machine: test-369-gate-recovery is load-dependent (deferred-items.md item 2) and is a plain neighbour, not a run_known leg.

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared by the phase. The Theo probe lives in the Theo repository (`scripts/plugin-sync-probe.mjs --local`); it was not re-run here (Theo-side, read-only record in docs/THEO-CONSUMPTION.md). Its recorded reply is replayed by leg S14, which passes.

### Requirements Coverage

DA407 ids are defined in ROADMAP.md and 407-CONTEXT.md (one per design task), not in .planning/REQUIREMENTS.md.

| Requirement | Plan | Description | Status | Evidence |
|-------------|------|-------------|--------|----------|
| DA407-01 | 407-01 | T1 auditor agent, frozen record shape and refusal codes | SATISFIED | A1 to A9, C1 |
| DA407-02 | 407-02 | T2 two door event types | SATISFIED | memory-events.cjs 852-853; door-events legs |
| DA407-03 | 407-02 | T3 reserved dedupe prefixes | SATISFIED | graph.cjs 163 |
| DA407-04 | 407-02 | T4 readDoorEvent | SATISFIED | room-projection.cjs 334, navigation.cjs 703 |
| DA407-05 | 407-01 | T5 problem-type source | SATISFIED | readProblemType 285-302, C11 |
| DA407-06 | 407-03 | T6 door core | SATISFIED | C1 to C24 |
| DA407-07 | 407-04 | T7 tool and five ops, pins moved | SATISFIED | T1 to T14; neighbours 270, 267, 384 green |
| DA407-08 | 407-04 | T8 gate_render guard, mirror carrier | SATISFIED | T15 to T19 |
| DA407-09 | 407-06 | T9 refusal and commit branch | SATISFIED | U1 to U12, W1 to W7; test-365-baseline green |
| DA407-10 | 407-08, 407-09 | T10 export flag and paths | SATISFIED | X1 to X14, P1 to P8 |
| DA407-11 | 407-10 | T11 commands and skills | SATISFIED | K1 to K12 |
| DA407-12 | 407-10 | T12 surface behaviour | SATISFIED (code) / NEEDS HUMAN (live surface) | K3, K5 |
| DA407-13 | 407-11 | T13 Part 8 canary and full run | SATISFIED | Z0 to Z6 with egress spies |
| DA407-14 | 407-05, 407-07 | T14 kill test | BLOCKED (arm 1 freeze broken, truth 13); verdict DEFERRED | prereg frozen 06:45:19Z, retro NOT RUN |
| DA407-15 | 407-12 | Theo sync | SATISFIED (recipe id deferred) | S1 to S14 |

No orphaned requirement.

### Locked Rulings

| Ruling | Status | Evidence |
|--------|--------|----------|
| R-A (only kind commit audited; routine answers, terminal-card leg, override exempt) | HONORED | `_isCommitCard` gate on both checks; U10, U12, W5, W6 |
| R-C (authorship attributed, run id recorded) | HONORED | audit node holds run_id, record_hash, fresh_context_claimed; no signed token (stated) |
| R-D (one door in v1) | HONORED | qualification paths untouched |
| R-E (no room blocked; only a named commitment needs the licence) | HONORED | X1, X2, X11, P1: unflagged never refused, exit code unchanged |
| Q2 (Desktop chat blocked until override) | HONORED in code (no audit gives audit_required unless override_mode); Desktop flow is prose | U1, T9, W2; K3 |
| Q3 (override class past rate becomes an owner item; nothing automatic) | HONORED | `kill-test/score.cjs q3`, read only; result file table, 0 overrides |
| Q4 (Codex freezes, owner scores blind) | PARTIAL | frozen 06:45:19Z by Codex; freeze later broken by 407-12 (gap) |
| Q5 (block arms on first build) | HONORED | no flag, setting or env var in `_commitCheck` (comment and code 1036-1049) |
| Q7 (hub and standalone exempt) | HONORED | X14 |
| Q9 (fail opens owner item, one revise-and-replay) | NOT APPLICABLE yet | NOT RUN is neither pass nor fail |

### Residual Bypasses (design section 0), checked

| Residual | Still true | Note |
|----------|------------|------|
| Commitment in other words, no door call | Yes | Stated; licenses nothing |
| Recommendation deck without `--commitment` ships as exploration | Yes | Label is the only control (footer, stamp) |
| Own file tools, git-push auto-deploy | Yes | Licence is code only inside the four scripts |
| Qualification, lifecycle axis, general-card opportunity approve | Yes | Later work (section 9) |
| Approvals proven human only on browser_nonce | Yes | answered_via recorded on the override event |
| Forged anchors by other local writers | Yes | Public memory_event closed (T3) |
| (Observed, in the spirit of R-C) a local process that writes room.db directly can set `commit_status: committed` and pass the licence | Yes | The licence reads row props only; no signed token until later work. Not named literally in section 0 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| agents/decision-auditor.md | 128-136 | Edit after the Codex freeze | BLOCKER for DA407-14 only | Prospective replay freeze gate fails |
| tests/run-all-407.sh | NEIGHBOURS | Known flaky neighbour not wrapped | WARNING | Runner exits 1 on load; SUMMARY total not reproducible |

No TBD, FIXME or XXX marker found in the door, licence or Theo key modules.

### Human Verification Required

1. **Live CLI door run.** Run /mos:commit in a real Claude Code session: auditor dispatch, file_audit, finding cards (approve, reject plus reason, defer), commit approve. Expected: list shows mode audited with conditions and one REJECTED_BECAUSE edge. Why human: live host and Agent tool.
2. **Desktop chat override path.** Expected: only the override card; nothing recorded until approve; one override event. Why human: prose-driven surface.
3. **Export card and footer.** Expected: picked id goes to exports/commitment/<id>/; exploration footer reads well. Why human: model-driven card, visual footer.
4. **Close the rollback checkpoint** `decision-audit-v1` at phase close. Why human: orchestrator or owner step.

### Gaps Summary

The commit door, the audit inside it, the override, the export licence and the R-E exploration path are built, wired and tested (141 legs pass, Part 8 canary shows zero egress). Theo sync is wired at four read sites.

One gap: plan 407-12 edited `agents/decision-auditor.md` after Codex froze it as kill-test arm 1. The pre-registration and `run-arms.cjs` pin the old blob, so the 2027-06-18 replay will refuse at its freeze gate, and filling the THEO_RECIPE line later (DA407-15) will change the file again. This needs one owner decision (re-freeze, pin the frozen blob, or move the citation out of the agent file) plus a leg that pins the agent file to the recorded freeze.

Warning: `tests/run-all-407.sh` is red on this machine (PASSED=42 FAILED=1 KNOWN=4) through the pre-existing flake of test-369-gate-recovery leg 5, proven red at the rollback tag (3 of 4 runs).

---

_Verified: 2026-12-11T08:40:05Z_
_Verifier: Claude (gsd-verifier)_
