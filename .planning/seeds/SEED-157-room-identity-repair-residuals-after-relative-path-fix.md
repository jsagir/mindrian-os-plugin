---
id: SEED-157
title: "Room identity repair residuals after the relative registry path fix"
status: open
priority: low
filed: 2026-11-16
planted_during: "beta.87 hands-on session with an investor tester (Windows, Claude Desktop and CLI)"
origin: "investor tester session 2026-11-16, a non-technical domain expert"
trigger_when: "the next phase that edits room-identity.cjs or room-readiness.cjs, or a second room with slug unknown"
scope: small
surfaces: [MindrianOS-Plugin]
related: []
promotes_to: "a /gsd-quick or a phase, after the owner ranks it"
---

# SEED-157: Room identity repair residuals after the relative registry path fix

## As found

The root cause (a relative registry path resolved against the process cwd) is fixed in commit 5a47a72ef, test in 2e8934044. 4 residuals stay. (1) lib/core/room-readiness.cjs:222 recordedRoomId compares real(e.path) with the same cwd rule. (2) A room that an earlier repair wrote with slug unknown keeps a stale Room node room:unknown. (3) projectRoomIdentity does not write room_id into an empty (0 byte) .room-root (detail: unparseable). (4) room.depth and room.parent stay unknown when the registry entry has neither.

## Why it matters

(1) can misread a lost graph as a legacy room when the cwd is not the rooms home. (2) leaves a false Room node in the graph. (3) leaves the sentinel projection empty. (4) is correct by the never-defaulted rule but leaves a room with unknown depth.

## What to do

Reuse resolveRegistryPath in room-readiness.cjs. Remove a room:unknown node during an approved repair that sets a real slug. Let the projection write a sentinel when the file is empty. Keep depth unknown unless a source names it.
