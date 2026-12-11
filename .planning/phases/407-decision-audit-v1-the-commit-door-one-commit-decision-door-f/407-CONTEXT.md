# Phase 407 CONTEXT: decision audit v1, the commit door

## Source of truth
- Design (reviewed, revision 5, final): `docs/designs/2026-12-10-decision-audit-from-hire-your-mck.md` (copy in `407-DESIGN.md`). The planner reads the design, not the conversation.
- Review trail: `docs/designs/2026-12-10-decision-audit-EGM-review.md` (four Goldfish rounds, 13 reviewer runs; elephant: Larry agent directing).
- Origin: study of the MIT skill hire-your-mck (decision audit, Step 2b), 2026-12-10.

## Owner rulings (LOCKED; a reviewer may say a plan fails one, never that it is wrong)
All rulings are recorded with their wording in design section 8. In short:
- Q1 as narrowed by R-D: v1 is ONE commit door; qualification and general exports are later work (design section 9), not dropped.
- R-A: only the door's `commit` card kind is audited; routine answers, the terminal-card leg and the override are exempt.
- R-C: audit record authorship is attributed, not proven, for now (run id recorded; signed token later).
- R-E: a room can start from anything (a conversation, a meeting, a paper, an article, a CV); no export is ever refused for lacking a commitment; only an export that names a commitment needs the licence; others are stamped exploration.
- Q2: in the Desktop chat (chat and Cowork are one surface) the commit stays blocked until the navigator overrides (`no_audit`).
- Q3: an override class past its frozen rate becomes an owner review item; nothing changes automatically.
- Q4: Codex freezes the kill-test values before the replay; the owner scores blind.
- Q5: the block arms on the first build.
- Q6 and Q10: the mint guard moves to the lifecycle axis in the later qualification design.
- Q7: hub and standalone views are exempt.
- Q9: a kill-test fail opens an owner review item and allows one revise-and-replay; a second fail goes to the owner.
- Finish ruling: no further design review round; plan from revision 5; remaining checks become plan tasks and tests.

## Plan input
Design "Detailed Implementation Plan" T1 to T14 with dependencies: T1 to T5 independent; T6 needs T1 to T5; T7 and T8 need T6; T9 needs T7; T10 to T12 need T9; T13 last; T14 (kill-test pre-registration and corpus) alongside. Requirements DA407-01 to DA407-14 map one to one to T1 to T14.

## Owner gates inside the phase (cannot be done by agents)
- T14: Codex freezes the kill-test slot values; the owner scores the replay blind. Agents prepare the pre-registration file, the corpus and both arms' outputs, then stop at this gate.
- Push and release stay with the owner (push gate; release lockstep; real-room receipt).

## Rollback
Checkpoint `decision-audit-v1` is open (`docs/rollback/LEDGER.md`, tag `rollback/decision-audit-v1-start`). When the phase ends: `bash scripts/rollback-checkpoint close decision-audit-v1`. To undo the whole build: `bash scripts/rollback-checkpoint rollback decision-audit-v1` (dry run), then `--apply`.

## Constraints
Work on main only; no new branches; no em or en dashes; Part 8 (no room content to Theo); Part 11 (every new surface born wired and declared); tests per task as listed in the design.

## Owner addition (2026-12-11): Theo sync is part of this phase and of the goal
"make syncing with theo for perfect work together part of the goal and part of this phase." Scope added as requirement DA407-15 (plan 407-12):
- The plugin carries Theo's additive answer keys end to end instead of dropping them: per-step `watchers`, `provenance_tier`, `tier_n_chunks`, `tier_n_sources`, chain-level `chain_tier`, and `method_claims` `provenance_tier` and `holds_by` (exact wire keys come from Theo dev, Phase 53). Today `lib/core/brain-client.cjs` (about lines 1898-1924) rebuilds each option with a fixed key set and drops them.
- Larry and the side panel show the tier honestly (a chain is only as strong as its weakest step) and never present a general-tier step as owner-grounded.
- The decision auditor cites Theo's decision-audit recipe (Theo P2) by id and version when it lands, read at authoring time with no room content (Part 8).
- A shared probe (from Theo dev) runs on the plugin side and proves the plugin reads the new keys; a plugin-side usage note points to Theo's docs/THEO-FOR-MINDRIANOS.md.
- Dependency: Theo dev's final wire keys and probe script. Until they arrive, the plan builds key pass-through generically (copy additive keys by name, never invent values) with tests on fixtures.
