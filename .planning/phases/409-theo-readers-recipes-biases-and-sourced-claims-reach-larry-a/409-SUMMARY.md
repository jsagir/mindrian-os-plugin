---
phase: 409-theo-readers-recipes-biases-and-sourced-claims-reach-larry-a
completed: 2026-12-13
head: b5ee4f639
status: human_needed
---

# Phase 409 summary: Theo readers reach Larry

Built from 409-DESIGN.md r5 in waves W0 to W8 (EGM design, no GSD plans). Plans P0, PR, P1 to P8 landed on main
(3dc86181d .. da16d8858), then the review fixes, the 267 wire pins (c80b51821) and the compact voice (b5ee4f639).

## What it delivers
- Theo method readers (recipe, biases, claims) with pin, digest, release gate and doctor point (P1 to P3).
- The method_context object: one Theo recipe offered once per room and job as the next step; a full view on request
  through brain_ask method_view; Part 8 guard rows for every read (P2, P4 to P6).
- Desktop chat words for Theo method material (P7).

## Owner ruling 2026-12-13: no walls of text
The owner saw a Desktop mockup of the live replies and ruled them walls of text. Codex audit:
/home/jsagi/release-logs/codex/walls-of-text/AUDIT.md (56 of 56 live replies over the target, 12 ranked causes).
Fixed in b5ee4f639: compact say lines (3 lines per offer, one line per step in the full view, short source tags) and
Larry's default everywhere = at most two short sentences and one question (owner card: yes, everywhere).

| Reply (live) | run 13 | run 16 |
|---|---|---|
| Recipe offer | 214 words | 94 |
| Full recipe | 439 | 162 |
| Theo unreachable | 124 | 73 |

## Verification
- Live run 16 (release-logs/theo-readers-live/run16): 12 of 12, step 8 not applicable (Theo holds no material for
  Trending to the Absurd; THEO-CANON-GAP-2026-12-12.md). The kit now fails a reply whose own words exceed 2
  statements and 1 question.
- Gates on b5ee4f639: run-all-366 81/0, run-all-396 pass, run-all-408 58/0, run-all-407 44/1 (known Arm 3a, red
  before this phase's P8 session, recorded signature stale).
- Kit changes (release-logs only): method_view name accepts slug spelling (matches da16d8858); watch-line pattern;
  brevity check.

## Open
- Person checks H1 to H3 (C6): read run16 turns 4, 8, 9 for tone.
- H4 (C5): one live Desktop chat session with the connector. No record that it ran.
- Codex causes 4 to 12 not yet fixed: startup briefing and room-open turn (run16 step 7 is 112 words, with an
  update-restart banner), gate card text, command reports. Candidate next phase.
- Not pushed: commits since 0fe0edec2 are local on main.
