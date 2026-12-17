---
kind: qa-sweep
title: After beta.113 - what is fixed, what is broken, what to do first
date: 2026-12-17
sources: owner QA run (.planning/debug/qa-beta113-owner-run.md), 4 independent read-only reviews, Codex lab review, release-day findings
status: investigation only; no code changed
---

# After beta.113: what is fixed, what is broken, what to do first

## What shipped and works (verified today)
- 412, 414, 415 released as v2.0.0-beta.113 (tag, npm latest, marketplace).
- Hub sent once, then a fingerprint (415). Bias stays proposed until the owner confirms on a card.
- Broken rooms refuse with a plain reason (12 of 12). Large room inside limits.
- Every tool named in AGENTS.md exists. motj kind counts and link types match room.db exactly.
- Hooks: no timeout seen; voice reminder once per session.

## The one diagnosis under most bugs
MindrianOS answers "where am I and what is true here" from several sources that disagree,
and it refreshes what it shows only at bind time.

## Fix order (by harm to a user who trusts the screen)

1. One room truth for every surface (F1) - MEDIUM
   - Chat reads .rooms/sessions/<id>.json (correct).
   - Panel reads registry.json sessions[id] (last written July): lib/mos-face/dist/bind.js boundRoom lines 7-12.
   - Status line reads STATE.md current_room in the working folder: scripts/context-monitor ~line 685.
   - Session-start context uses the machine-wide active room.
   - Fix: one reader (the session binding) for all four. Test: two sessions, two rooms, every surface right.

2. Room guide files are not safe to trust yet (AGENTS.md / ONTOLOGY.md) - MEDIUM
   - Points to files that do not exist (motj: CONTEXT.md, FEYNMAN.md; beta: nest MINTO.md).
   - Sub-rooms: file 9, registry 7, ROOM.md 7 (different), disk 11. Stage: STATE.md vs ROOM.md disagree.
   - Refreshes only on bind; stale within a minute (beta said FEYNMAN.md, BRIEF.md appeared 39 s later).
   - "none; say so" reads as "nothing unverified"; "validated" undefined, no "confirmed" state.
   - No glossary (nest, gate, face, slug, Theo, MINTO, link types).
   - Fix: emit only pointers that exist; one source per fact; refresh after filing and gate answers
     (room-hub.cjs ensureRoomHub has 5 callers, none on write); glossary; review-state definitions; one filing rule.
   - OWNER RULING NEEDED (motj): the hand block has its own job table and sends work to jsagir/motj-ops.
     Which table wins, and what may leave the room?

3. Update warning that cannot clear (F2) - SMALL
   - scripts/session-start 285-290 searches settings.json text for bash "/home/.../statusline-mos";
     the file stores it JSON-escaped, so it never matches. The doctor has the right check (path_within_file).
   - ~/.mindrian/session-verify/state.json is rewritten only on version change; doctor never clears it.
   - Fix: reuse the doctor check; a passing doctor run rewrites the record.

4. Room guide promises that never fire (F3) - SMALL to LARGE
   - Changed assumption invisible: reader needs relation:'revise' on INVALIDATES (insights.cjs:737-738);
     the test edge had {}. Fix (small): treat no relation as revise, or enforce it at write.
   - No term card: no producer turns note phrases into terms (only company/technology/market entities);
     card only drawn on request. Fix: offer the card at startup when terms exist (medium);
     a phrase producer or "call it X" (large).
   - BRIEF Theo line stuck at "not asked": only a CLI-hook queue refreshes it. Fix: drain at room_startup
     or stop_gate_check (medium).

5. Job order (F4) - MEDIUM, OWNER RULING NEEDED
   - Chat > nest > goal scopes only the Theo call; the move ranker still lets the goal win in every nest
     (sensors.cjs:664, jtbd-state.cjs:297-300). By design in 412-15, against your stated rule.
   - Question: should chat > nest > goal also rank the next move?

6. Research question check refuses normal questions (F5) - SMALL
   - "Repeats the stated question" flags any 2 shared words, question words included (issue-tree.cjs:111-119).
   - The real refusal is a missing researchable flag (pyramid.cjs:372), but the card names the wrong cause.

7. Small leaks and wording (F6-F9) - SMALL each
   - STATE.md holds raw colour codes: room-render-state.cjs:573 useColor true (seen in 5 rooms).
   - file-meeting reply shows internal .planning paths: references/meeting/filing-protocol.md Provenance (6 reference files).
   - Claim shows "disputed" and "not checked yet" at once (verification.cjs:318-322).
   - Doctor rates like 2500% (one-turn denominator, mixed writers).
   - brain_ask raw reply carries confidence 0.9 (by design per 412-09; strip if you want it gone).

8. Release machinery (found today) - SMALL each
   - OpenAlex probe tests a non-search endpoint; receipt accepts zero live searches; no OPENALEX_API_KEY.
   - Dry run skips the pre-tag icm-ruling-eval-fresh check (halted the first release attempt).
   - Website drift for beta.113 reported by the release listener.

## Also open
- Canon entry 50 (new link types): DRAFT, needs your signature.
- SEED-176 tab titles (local hook live after a full restart).
- QA reports from two testers: requested today.
- Phase 413 continues on its branch.

## Two rulings that unblock the plan
1. motj AGENTS.md: which job table wins, and what may go to motj-ops?
2. Job order: does chat > nest > goal rank the next move, or only the Theo call?
