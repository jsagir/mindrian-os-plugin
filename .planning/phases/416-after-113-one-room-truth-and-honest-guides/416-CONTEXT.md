---
phase: 416
title: After beta.113 - one room truth, honest room guides, warnings that clear, small leaks
canon_parts: [3, 7, 8, 9, 11, 12]
created: 2026-12-17
target: v2.0.0-beta.115 (repo is at beta.114 in progress; release.sh --prerelease bumps one step)
method: GSD frame with EGM design step (owner: "elephant-goldfish the report, then do it e2e and cut a version")
---

# 416 CONTEXT

## Source of scope
.planning/debug/POST-113-FIX-PLAN.md (file:line for every item) and .planning/debug/qa-beta113-owner-run.md.

## Owner request (2026-12-17)
Fix all bugs in the report, review the design with Elephant-Goldfish, prove it end to end, then cut a version.

## Rulings that bind this phase
- R1 One room truth: every surface (chat, side panel, status line, session-start context) shows the room this
  session is bound to, read from the same place (.rooms/sessions/<id>.json through one shared reader). Never
  another session's room. No binding -> every surface says "no room" the same way.
- R2 Job order: the owner rule OR-412-2 (chat turn, then active nest, then room goal) also ranks the next move,
  not only the Theo call. (CTO default applied from the owner's own rule; the owner may reverse it.)
- R3 Room guide files are the front door for every agent: every pointer must exist; one source per fact; a
  plain glossary; review states defined ("confirmed" only by a person); one filing rule; "no route without
  tools: say you cannot check" instead of "none; say so"; refresh after every filing and gate answer.
- R4 Owner hand blocks are never edited by the plugin. When a hand block carries its own job routing, the
  generated block says that the owner's routing wins and does not repeat a competing job table.
- R5 A warning clears when its check passes, and names only a current failure.
- R6 No internal path (.planning/...), raw colour code or contradictory state reaches a user reply.
- R7 Part 8 unchanged: no room content to Theo or the Brain. Part 9: only a person confirms.

## Out of scope (recorded, not built)
- A phrase-to-term producer for room terms (large; new feature, not a bug). The card offer for existing
  proposed terms is in scope.
- motj owner hand block content and what may go to jsagir/motj-ops (owner content; needs his ruling).
- brain_ask raw confidence key (by design in 412-09).
- Website update, canon entry 50, Phase 413, SEED-176.

## Done when
- Two sessions bound to two rooms: chat, panel reader, status line and session start all show the right room
  for each session (automated test over the shared reader plus a live two-session check).
- A fresh agent using only AGENTS.md and ONTOLOGY.md completes the five tasks of the naive-agent review in a
  real room without hitting a dead pointer, and an independent reviewer approves them.
- The post-update warning disappears after a passing check, proven by a test that plants a failed record.
- Every F1-F9 finding of the QA report has a regression test or a recorded reason.
- Release gates green; real-room receipt signed by the owner; version cut.

## The five tasks of the naive-agent review (the routing test)
A fresh agent gets only AGENTS.md and ONTOLOGY.md of a room and must:
1. Find the room's current main conclusion.
2. Find what is still unverified.
3. Find what a specific term used in the room means.
4. Find whether any record is an assumption that changed.
5. Decide where to file a new note, and name what it must not do.
Run it twice: once with MindrianOS tools, once read-only without tools.

## CTO decisions on open design questions (2026-12-17, owner may reverse)
- Session start may write a session binding when Claude starts inside a room folder (room_bind already promises
  "the room the session was launched in"). Sealed and archived rooms are refused.
