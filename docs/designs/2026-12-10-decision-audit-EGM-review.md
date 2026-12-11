# EGM review: decision audit from hire-your-mck

**Date:** 2026-12-10
**Target:** `docs/designs/2026-12-10-decision-audit-from-hire-your-mck.md` (revision 1 reviewed; revision 2 written in response)
**Director:** Larry (MindrianOS PwS persona), under the locked owner ruling: the blocking decision audit is the first move.
**Method:** EGM Goldfish review. Six reviewers ran in parallel, each in a fresh context with the draft and a chosen reading list, nothing from the directing conversation. All six returned a report. None is "not run".

## 1. Direction: the investigations and why

The draft agreed with itself on three load-bearing points: that an engine already exists, that one filing chokepoint exists, and that a three-item replay can kill the idea. Each was tested by a separate investigation. Two more test whether a newcomer can act on it and whether it is the smallest thing that does the job.

| # | Investigation | Why (the load-bearing assumption) | Reviewer |
|---|---|---|---|
| I1 | Engine reality: does GRILL Arm A and the rest of section 3 exist as described; is section 2 faithful to the source | "GRILL Arm A becomes the engine" makes the build look like reuse | egm-codebase-details |
| I2 | Where the block lives: one chokepoint or many; is a refusing write Canon-legal | A block in the wrong place either loses proposals or is bypassed | egm-design, egm-implementation-readiness |
| I3 | Does the kill test test anything; what is the core contradiction | A test that cannot fail licenses the build for free | egm-inventive-catalyst |
| I4 | Smallest version that meets the ruling; does A depend on B | Scope creep and a hidden dependency | egm-zoom-out |
| I5 | Can a newcomer plan from the text alone | Undefined terms hide undecided design | egm-comprehension |

Theo was asked one generic method question (ordering of Red Teaming, Pre-mortem, Devils Advocacy, Opposite Plan; wicked versus well-defined). No room, repo or draft text was sent. Result: Red Teaming grounded; coverage partial for the other three; no grounded ordering recipe.

## 2. Goldfish findings (Blocker and Major), deduplicated

Several reviewers found the same fault from different sides. Each row lists who raised it.

| ID | Severity | Finding | Raised by |
|---|---|---|---|
| B1 | Blocker | GRILL Arm A returns 5 fixed prompts, reads no evidence, has no production caller; it cannot produce the audit record. Section 3 overstated its wiring (circularity sensor uses GRILL only as a label). `lib/core/grill-engine.cjs` 107-113, 196-250, 260; `lib/core/sensors/sensor-circularity.cjs` 79-84 | codebase-details F1, F2; design F5; readiness F4; zoom-out F2; comprehension F2 |
| B2 | Blocker | No single filing chokepoint. The six listed outputs use at least five paths; deck and present are `memory_event_only`; `file-opportunity` writes grant markdown; "chosen" and "pursue" do not exist. `typed-opportunity.cjs` 81-83; `opportunity-ops.cjs` 678-733; `commands/deck.md` 39 | design F1, F3; readiness F1, F6; codebase-details F5, F8; zoom-out F1, F7; comprehension F1 |
| B3 | Blocker | A refused write breaks the Part 9 floor (proposals land proposed; bookkeeping never blocks a write). `section-gate.cjs` 20-26; Canon 344-346 | design F2; readiness F7 |
| B4 | Blocker | The record has no node type, edge, storage, staleness rule or content check; a presence-only check passes an empty record; the source skill checks field content (DA-01 to DA-07) | comprehension F3; codebase-details F6, F7; design F6; readiness F5 |
| B5 | Blocker | Fresh context is not available in the Desktop chat (chat and Cowork are one surface); no fallback stated. `chain-step-dispatcher.cjs` 106-118 | readiness F3; catalyst F5; comprehension F7; design F7 |
| B6 | Blocker | "A model cannot override" is not true off the CLI: answers record `mcp_relayed` until SEED-114. `gate.cjs` 1638-1643 | readiness F2; design F4 |
| B7 | Blocker | The kill test cannot fail: hindsight, circular ground truth, no control arm, no negative controls, unfrozen values, replay before schema | catalyst F1; readiness F9; zoom-out F8; comprehension F9 |
| B8 | Blocker | Override stated as decided in section 4 and open in section 9 | comprehension F4; catalyst F6 |
| M1 | Major | Block versus override habit: the design moved the contradiction to the navigator | catalyst F2 |
| M2 | Major | The auditor stands on unsourced claims; A partly depends on B | zoom-out F3; catalyst F3 |
| M3 | Major | No guarantee the record came from the auditor; the drafting session can write it | catalyst F4 |
| M4 | Major | Missed reuse: `/mos:challenge-assumptions` with lens-engine, `agents/chain-step-reviewer.md`, `agents/investor.md`, the Breakthrough atomic-edge precedent, `source-ledger.cjs`, `claimStanding`, verification floor, Part 5 evidence tiers | codebase-details F3, F4, F5, F9 |
| M5 | Major | Proposal B: weakest-input inheritance has no edge (DEPENDS_ON inert); second source must agree within 2% and be independent | codebase-details F10, F14 |
| M6 | Major | B, C and the Theo list dilute the document | zoom-out F5 |
| M7 | Major | Section 1 does not justify the fix; the handoff supports a wiring bug, not an audit | zoom-out F6; comprehension F16 |
| M8 | Major | Section 8 overstated; source skill assumes a given decision with numbers; fields 2, 4, 6 empty on qualitative items | zoom-out F4; comprehension F13 |
| M9 | Major | Firing scope, failure path, gate ownership, "three things versus six rows", unsourced section 3 statements, undefined tier and grade | comprehension F5, F6, F8, F10, F11, F12 |
| M10 | Major | Override is not a Part 3 verb; auditor needs a Part 11 declaration | design F8 |
| M11 | Major | Tests have no files, legs or Part 8 canary | readiness F8 |
| M12 | Major | The kill test tests findings, not the cost of the block | catalyst F7 |

Minor and nit findings are kept in the reviewer reports and folded where cheap (terms list, sourced line numbers, Part 12 citation).

## 3. Resolution

Director spot checks before resolving: `typed-opportunity.cjs` 81-83 (no "chosen"), line 151 (actor defaults to system), `gate.cjs` 1636-1644 (`mcp_relayed`), `claim.cjs` 153 (flag hard-coded), `edges.cjs` 732 (CONCERNS exists), `chain-step-dispatcher.cjs` 106-118 (surface table), `agents/chain-step-reviewer.md` (`omitClaudeMd: true`). All confirmed.

| ID | Status | Where in revision 2 |
|---|---|---|
| B1 | FIXED. Auditor is a new read-only fresh-context agent modelled on chain-step-reviewer; GRILL supplies technique names only; section 3 corrected | sections 3, 4.3 |
| B2 | FIXED. Converging defined as three graph transitions with named enforcement points; "chosen", "pursue" and `file-opportunity` removed; model-written files named as an advice-only limit | section 4.2 |
| B3 | FIXED. Proposals still land proposed; the block sits at confirm, promote and export | sections 4.1, 4.2 |
| B4 | FIXED. Split record (bookkeeping process node plus proposed finding nodes), CONCERNS edge, content hash staleness, field validity | section 4.4 |
| B5 | SENT TO OWNER (Q2). Proposed default stated: honest directive, block holds, navigator may override | sections 4.3, 8 |
| B6 | FIXED as an honest limit (attributed, not proven, until SEED-114) | section 4.6 |
| B7 | FIXED in design: pre-registered replay, two arms, negative controls, time cut, blind scorer. Values SENT TO OWNER (Q4) | sections 4.7, 8 |
| B8 | FIXED. Override marked DECIDED as mechanism; counting rule PROPOSED; Q2 of revision 1 removed | sections 4.6, 8 |
| M1 | FIXED. Block aimed at answering body findings, not at paperwork; overrides counted per class; card cap. Class action SENT TO OWNER (Q3) | sections 4.6, 8 |
| M2 | FIXED. Missing source is a body finding; receipts only on supporting nodes | section 4.5 |
| M3 | FIXED. Record minted only by the auditor path | section 4.4 |
| M4 | FIXED. Reuse listed and used | sections 3, 4.3 |
| M5 | FIXED by moving B to its own design with these facts recorded | section 9 |
| M6 | FIXED. B, C and Theo reduced to a later list; title narrowed | section 9 |
| M7 | FIXED. Problem restated; counts marked pending; wiring fix ships separately | section 1 |
| M8 | FIXED. Section rewritten with source lines; qualitative variant is the default where numbers do not exist | sections 4.4, 6 |
| M9 | FIXED. Terms list, failure path, gates recorded only, row adoption table, sourced section 3 | Terms, sections 2, 3, 4.4, 7 |
| M10 | FIXED. Override as APPROVE with reason; Part 11 declaration named | sections 4.3, 4.6 |
| M11 | FIXED at sketch level (legs named); file names left to the GSD plan | Plan step 5 |
| M12 | PARTLY FIXED. Override counts measure the block after build. Whether a measurement period may precede arming is SENT TO OWNER (Q5), because it touches the locked ruling | sections 4.6, 8 |

Contested: none. One reconciliation: zoom-out proposed a single refusal in `gate_answer`; design proposed refusals at `confirmNode`, promote and export. Revision 2 takes the design position because `gate_answer` is one caller of confirm, and a check at the transition cannot be bypassed by another caller.

Not re-audited. EGM allows one re-audit; it was not run. Revision 2 has not been reviewed by a Goldfish.

## 4. Owner questions (from revision 2, section 8)

1. Confirm the three converging transitions.
2. Desktop chat (one surface with Cowork): block until override (proposed), or same-context audit labelled not fresh?
3. Override class over its frozen rate: keep, change or remove?
4. Who freezes the kill-test values and who scores blind?
5. May a fixed-length measurement period precede arming the block?

## 5. What can enhance Theo (ranked)

1. **Decision-audit method sequence** with problem-type variants (well-defined: threshold and stress case; wicked and undefined: tensions and time windows). PROPOSED. Basis: a generic lookup on 2026-12-10 grounded Red Teaming only, partial for the rest; no ordering recipe exists.
2. **Red Teaming placed early, as a frame audit.** EXISTING in Theo's own red-team chapter, which sits in Un-Defined territory. PROPOSED use: a lighter audit at problem framing, not only at convergence. A hypothesis, offered, not tested.
3. **Provenance tiers on frameworks** (owner, corpus-counted, general). PROPOSED; mapping to Theo fields UNVERIFIED.
4. **Recorded regime for method defaults** (the conditions a default was set for). PROPOSED.

## 6. What can enhance MindrianOS (ranked)

1. **Audit validity, not presence:** field-level checks and content-hash staleness on a converging transition. PROPOSED (source: hire-your-mck `check.py` 1136-1205, VERIFIED).
2. **Human-attribution guard on opportunity `promoted`.** PROPOSED; the gap is VERIFIED (`typed-opportunity.cjs` 151 defaults the actor to system).
3. **Fresh-context auditor agent** from the chain-step-reviewer template. Template EXISTING and VERIFIED; agent PROPOSED.
4. **Missing source as a body finding,** read through the source ledger. Ledger EXISTING and VERIFIED; rule PROPOSED.
5. **Pre-registered replay as the house kill test,** with negative controls and a control arm. PROPOSED. Echo: `calibration-gate.cjs` already holds "a gate that cannot fail is not a gate" (EXISTING).
6. **Wire GRILL or retire it:** `grill-engine.cjs` has no production caller. VERIFIED gap; action PROPOSED.
7. **Receipts with excerpt and Part 5 tiers** (later design). PROPOSED; base EXISTING (`claimStanding`, verification floor).

---

## 7. Revision 3 resolution (second Goldfish pass, 2026-12-10)

**Input:** three fresh reviewers (egm-design, egm-implementation-readiness, egm-codebase-details) re-reviewed revision 2. All three ran. Verdict from all three: not ready to build. Merged findings and three new owner rulings (R-A, R-B, R-C) arrived through the coordinator.
**Director verification before resolving:** read and confirmed `gate.cjs` lines 85-139, 241-270, 358-455, 816-845, 1630-1634; `gate-ledger.cjs` 292; `answer-route.cjs` 1-30; `transitions.cjs` 60-95; `qualify-opportunity.cjs` 190-214; `graph-catchup.cjs` 548-577; `memory-governance-closer.cjs` 194-200; `typed-opportunity.cjs` 210-216, 254-258; `test-365-baseline.cjs` 12-13, 148-152; `chain-step-reviewer.md` 30-38; `edges.cjs` 732-738; `generate-deck.cjs` 11-19; `export.md` 72, 88, 103; `intelligence-cascade.cjs` 612-624; `breakthrough/schema.cjs` 84; the six other `confirmNode` callers at the cited lines. All matched.

| # | Finding | Status | Where in revision 3 |
|---|---|---|---|
| RB1 | Every approve writes and confirms a decision; the override itself would be blocked; terminal leg retries forever | FIXED by R-A: new `commitment` card kind; routine kinds, terminal leg and override exempt; a terminal card never ratifies a commitment | 4.2 |
| RB2 | No enforcement point; `confirmNode` pinned; `promoteNodeStatus` has no record argument | FIXED: one caller-side seam `_auditCheck` in `gate.cjs` modelled on `_floorPromoteClaim`; a check in `qualifyCandidate`; a licence check in three export scripts; caller impact table for every other path | 4.2, 4.3 |
| RB3 | `needs_evidence->confirmed` and `->validated` bypass | FIXED: listed; out of scope because only claim subjects reach needs_evidence and claims are not audited subjects | 4.3 |
| RB4 | Read-only auditor, no writer | FIXED with R-C: `buildAuditPacket`, `writeDecisionAudit`, tool `decision_audit_file`, run id and packet hash; authorship attributed, not proven | 4.4 |
| RB5 | Hash self-invalidates; endless fold-in loop | FIXED: change-feed revision of the subject node only (`gate.cjs` 358-455); audit-produced nodes excluded; one delta re-audit; fail-open "freshness unknown" stated | 4.6 |
| RB6 | Export subject undefined; background regeneration | FIXED: export licence over confirmed commitments and qualified opportunities, no own audit; read-only db check; cascade and watcher exempt; hub and standalone PROPOSED exempt, SENT TO OWNER (Q7) | 4.2 |
| RB7 | Override carrier, verification and counts | FIXED: fixed option id `no_audit` in `approving`; subject and stale checks; memory_event per override with class and `answered_via` (Phase 355 pattern); CLI MCP route stated as `mcp_relayed` | 4.7 |
| RB8 | Kill test cannot run | FIXED: slot table with units for Codex (Q4 ruling); failed, held and hit defined; not-run rule below minimum; blinding to arm only, stated; arm 2 replay invocation and normalisation; arm 1 uses the shipping agent file | 4.10 |
| RM1 | Display cap demoted body findings | FIXED: all body findings shown, paged; triage not changed by display | 4.7 |
| RM2 | Part 3 and Part 11 shapes | FIXED: agent excluded with the chain-step-reviewer reason; card F.0 plus F.9; owner `gate.cjs` | 4.4, 4.7 |
| RM3 | Caller impact list | FIXED | 4.3 |
| RM4 | Surface detection in core | FIXED: core returns `audit_required` plus a request on every surface; the host decides | 4.4, 4.8 |
| RM5 | Body finding answers | FIXED: storage, status mapping, ranking key, load-bearing definition | 4.7, 4.9 |
| RM6 | Input packet | FIXED: named builder, edges, depth 1, draft text, problem type source (UNVERIFIED where stored) | 4.4 |
| RM7 | Validity schema, `audit` type, CONCERNS widening | FIXED: JSON shape, five refusal codes, `audit` type named; `subject_id` as a prop so CONCERNS is not widened | 4.5 |
| RM8 | Rung semantics | FIXED: findings write no verification record on the subject | 4.5 |
| RM9 | Cost and latency | PARTLY FIXED: bounded by slots L and T; audits per session has no source and is measured after build | 4.11 |
| RM10 | Dependency on the wiring fix | FIXED: gap findings scored apart; replay independent | 4.9, 4.10 |
| RM11 | Wrong markers | FIXED: RULED, DECIDED, PROPOSED, UNVERIFIED applied; "every body finding answered" now PROPOSED | throughout |
| Minors | Citation corrections (`claimStanding` 369-436, floor at `gate.cjs` 101-139, `views.cjs` 364, `writeBreakthrough`, dispatcher on every surface, grade.py lines, feedback-log wording, surface rows, deterministic problem type, contradiction flood) | FIXED (INFORMS instead of CONTRADICTS for findings) | 3, 4.5, 4.8 |

**Contested:** none.
**Sent to owner:** Q3 (override class over its rate), Q6 (guard on `writeOpportunityNode` mints past candidate), Q7 (do hub and standalone exports need the licence).
**Known residuals stated in the design:** overrides and records are attributed, not proven, except `browser_nonce` answers; export blocks are advice-only where the model writes files itself and on Desktop and Cowork; the `qualifyCandidate` command caller is UNVERIFIED; the room's problem-type field is UNVERIFIED.
**Not re-audited:** revision 3 has had no Goldfish pass.

---

## 8. Revision 4 resolution (third Goldfish pass, 2026-12-11)

**Input:** two fresh reviewers checked revision 3; both returned "not ready to plan". The owner then ruled R-D: v1 is one commit door.
**Director verification before resolving:** read and confirmed `gate.cjs` lines 211-216, 236-240, 253-258, 413-428, 753-767, 981-987, 1007-1010, 1035-1040, 1435-1436, 1542-1548, 1798-1806, 1845-1855; `gate-ledger.cjs` line 32; `gate-raised.cjs` lines 105-108, 154-157; `reasoning-write.cjs` lines 125-135; `node-insert.cjs` lines 275-282; `room-change-log.cjs` lines 84-92; `typed-opportunity.cjs` lines 302-312; `explored-artifact.cjs` lines 396-404; `commands/publish.md` line 84; `tests/test-270-tool-schema-budget.cjs` line 193; Canon lines 170-179; candidate-only mints at `qualify-opportunity.cjs` 156, `research-planner/filing.cjs` 794, `filing-stamped.cjs` 141; `commands/qualify-opportunity.md` lines 66-68. All matched.
**New fact used:** a general card cannot confirm a decision-type subject (`gate.cjs` lines 236-238 return `subject_not_claim`). This is the reason the door's draft can be confirmed only by the door's own card.

**The question answered first (section 0 of revision 4).** Three things make the door the only door. Identity: only the door writes the commitment props. Confirmation: only the door's own `commit` card can confirm the draft. Downstream refusal: a `--deliverable` export needs a door commitment (later superseded by R-E: the flag became `--commitment <id>`, and unflagged exports are labelled exploration, never refused). Revision 5 also corrected the confirmation claim: other callers can confirm a proposed node, so the guarantee rests on the commit-transaction props. The residual bypass is stated plainly. A commitment worded in other words is not refused, though it counts as nothing. Hand-written or hand-deployed files are not covered. Qualify, lifecycle and general-card opportunity paths stay open in v1. Answers on `mcp_relayed` are attributed only.

| # | Finding | Status | Where in revision 4 |
|---|---|---|---|
| 1 | Commitment kind unenforceable (free caller text; ratifiable list is liveness only) | FIXED: the door mints kind `commit`; `gate_render` refuses that kind (`commit_door_only`); a general card cannot confirm a decision subject | 0, 4.2 |
| 2 | Seam inside the transaction after the anchor; floor seam does not refuse | FIXED: stale-subject pair model; `_answeredInRoom`, pre-transaction check, `CommitRefused` mapped after rollback; nothing written, gate answerable | 4.2 |
| 3 | Per-row revisions bump on `last_seen_at`; wrong comparison base | FIXED: new comparison against the stored request revision, with a digest fallback over `{type, properties}`; reuses `_revisionOrNull` and `_readRevisions` | 4.6 |
| 4 | Export licence stale by construction; day-one refusal | FIXED: licence reads what was written at the transition; day one SENT TO OWNER (Q8), then RULED as R-E | 4.7, 8 |
| 5 | Export mechanism cannot tell command from background; deploy unguarded; render-pdf is Python | FIXED: explicit launch flag (then `--deliverable`, renamed `--commitment <id>` under R-E); commands and deploy pass it; unflagged runs unchanged; exit code 3 and the stated line | 4.7 |
| 6 | Commit decisions not identifiable | FIXED: door-only props on a door-written node | 0, 4.1 |
| 7 | Finding answers have no carrier; TTL | FIXED: one F.0 card per body finding; durable gate answer records in room.db read by gate id; expired cards re-drawn | 4.6 |
| 8 | Run id and packet hash undefined | FIXED: formats, canonical JSON, SHA-256, room.db request event, two refusal codes | 4.3 |
| M1 | Q6 guard targets the wrong writer | SENT TO OWNER (Q10); moved to the qualification work | 8, 9 |
| M2 | `qualifyCandidate` has no production caller | Recorded; deferred by R-D | 9 |
| M3 | Non-general kinds never confirm a subject; a general card confirms opportunities unaudited | Used for the door; the opportunity path deferred and named as a residual | 0, 9 |
| M4 | F.0 fourth option needs an amendment | FIXED: override is approve on a card drawn in override mode; findings map to Approve, Reject, Defer | 4.1, 4.6 |
| M5 | JSON shape mismatches validity rules | FIXED: every section named with `na_reason`; findings carry kind; id schemes and writer named; condition is INFORMS with `audit_stance` | 4.5 |
| M6 | Kill test: corpus, arm 2 triage, V rule, evidence cut, fail consequence | FIXED: retro corpus with an outcome-blind labeller plus a prospective corpus; shared blind triage; match rule; change-log or git cut; fail consequence SENT TO OWNER (Q9) | 4.8 |
| M7 | Delta re-audit has no trigger | FIXED: `draw_commit` returns a new request; the host dispatches; at most 2 attempts | 4.4 |
| M8 | Override event inside the transaction | FIXED: `logMemoryEvent` with `dedupe_key` | 4.2 |
| M9 | New tool moves the pinned count and registry | FIXED: one tool with four ops; 36 to 37 in the same commit; registry entry; hitl declaration | 4.1 |
| M10 | Floor notice lost on non-general kinds | Contested as not applicable: the door's subject is a decision node, and the floor is claim-only; finding cards are kind general, so they keep the notice | 4.6 |

**Contested:** M10 only, with the evidence above (`gate.cjs` lines 1542-1548; the floor is claim-only).
**Sent to owner:** Q8 (day-one deliverables; since RULED as R-E), Q9 (kill-test fail consequence; since RULED), Q10 (move the mint guard to the lifecycle axis; since RULED as later work).
**Deferred by R-D (section 9):** qualification audit, lifecycle guard, general-card opportunity path, general export classes.
**Re-audited:** revision 4 was reviewed by two fresh Goldfish reviewers on 2026-12-11 (section 9).

---

## 9. Revision 5 resolution (fourth Goldfish pass, 2026-12-11; final)

**Input:** two fresh reviewers checked revision 4. They found that the core holds and that the remaining findings are build mechanics. The owner ruled the finish: revision 5 folds in every finding, there is no further review round, and the GSD phase plans from revision 5. The owner also ruled Q9. R-E had already been applied to sections 0 and 4.7 by the main session, and revision 5 keeps it.

**Director verification before resolving.** I read and confirmed these lines:
- `gate.cjs` 540-553, 769, 828-830, 856-862, 1007-1011, 1445, 1455-1460, 1521-1527, 1569, 1616-1619, 1799-1805, and `_mintContext` (332) and `_mintLiveGate` (577).
- `tests/test-270-tool-schema-budget.cjs` 535-538 and 614-626; `tests/test-267-mcpv2-registration-api.cjs` 416-424; `tests/test-384-s7-mcp-start.cjs` 31; `tests/test-400-job-sentences.cjs` 306.
- `memory-events.cjs` 841-848 and 881-883; `room-projection.cjs` 256-260 and 308-317; `graph.cjs` 169-177.
- `node-insert.cjs` 113-117 and 252-272; `gate-raised.cjs` 103-121; `edges.cjs` 138 (REJECTED_BECAUSE).
- `publish-ops` 64; `publish.md` 187; `generate-deck.cjs` 72-74; `generate-presentation.cjs` 228-242; `skills/export/SKILL.md` 101; `transitions.cjs` 73-74.

All matched. One extra fact was found: `generate-presentation.cjs` treats a non-flag token as positional, so the flag goes after the room path, and an old copy ignores it silently. That is the reason for the stamp line.

| # | Finding | Status | Where in revision 5 |
|---|---|---|---|
| Blocker a | Inline elicitation consumes a card with no ratification | FIXED: commit and finding cards minted with elicitation off (mirror and WR-07 precedent); test leg | 4.1, T7 |
| Blocker b | Tool-count pins misread | FIXED: AFTER block 76 to 77 with fresh bytes (line-193 baseline untouched); 267 and 384 fixtures; test-400 count and job sentence; registry regenerated | T7 |
| 1 | Commit branch swallowed by `_softStep` | FIXED: the branch runs outside `_softStep` and throws; rollback test | 4.2, T9 |
| 2 | Refusal placement and pre-transaction order | FIXED: `CommitRefused` in `_answerInTx` beside `StaleSubject`; text matches the code order | 3, 4.2 |
| 3 | Section 0.2 overclaimed | FIXED: guarantee restated as the commit-transaction props; `commit_confirmed_elsewhere` | 0, 4.2 |
| 4 | Forgery through memory_event | FIXED for the door: reserved prefixes refused (T3); event-type-filtered reads (T4); remaining local-writer residual stated | 0, 4.3 |
| 5 | Event types and the no-TTL read | FIXED: `EVENT_TYPES` entries (T2); `readDoorEvent` exported (T4) | 4.3 |
| 6 | Override-mode carrier | FIXED: ledger flag, raised-record field, copied by `_prepareMirror`, read by `_commitCheckAt` | 4.8, T8 |
| 7 | gate_render refusal scope | FIXED: caller argument only, before line 1455; mirror test | 4.8, T8 |
| 8 | No partial-update writer; draft writer | FIXED: `updateDoorProps` read-merge-upsert; door-written props listed; draft via `insertNode`, type `decision`, epistemic `recommendation` | Terms, 4.1 |
| 9 | Digest misses `review_status` | FIXED: `review_status` included; door props excluded | 4.6 |
| 10 | Answer semantics, reject reason, F.9 Defer | FIXED: the `current_run_id` record counts; `conditions` and `open_conditions`; reject reason as a chosen id plus a REJECTED_BECAUSE edge; F.9-per-item declared; INFORMS deviation stated | 4.3, 4.6 |
| 11 | Export stamp and overwrite | FIXED: separate `exports/commitment/<id>/` path; unflagged never refused, exit code unchanged, footer added; git-push auto-deploy added to residuals | 0, 4.7, T10 |
| 12 | Export plumbing | FIXED: `render-pdf` via `/mos:export`; skill mirrors; flag after the room path; stamp line for old copies; `list` op; navigator pick replaces model judgement | 4.7, T10, T11 |
| 13 | Entry surface | FIXED: `commands/commit.md` and its skill mirror; tool registered in `gate.cjs` (private mint internals); Part 11 wiring | 4.1, T7, T11 |
| 14 | Kill test packets and reversal path | FIXED: `buildAuditPacketFrom` on a snapshot handle or a text-only packet; prospective reversal via superseded or stale or a later door commitment; Q9 recorded | 4.4, 4.9, T14 |
| Minors | Line corrections; `decision:gate` excluded; `approving` set; exhausted-attempts code; idempotent `open`; method steps fixed in the agent; problem-type field as task T5; audit node system-confirmed; `lib/mcp/` paths; floor notice stated; stale history lines | FIXED | throughout; this file sections 8 and 9 |

**Contested:** none.
**Sent to owner:** none. No owner question is open for v1.
**Carried as plan tasks:** T5 (problem-type field) and T14 (room.db in room git history), both UNVERIFIED today.
**Review status:** final per the owner's finish ruling. No further Goldfish round.
