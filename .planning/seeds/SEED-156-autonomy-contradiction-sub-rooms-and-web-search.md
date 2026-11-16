---
id: SEED-156
title: "Autonomy contradiction: the pitch says the tool always asks, but it opened sub-rooms and ran web searches without asking"
status: open
priority: high
filed: 2026-11-16
planted_during: "beta.87 hands-on session with an investor tester (Windows, Claude Desktop and CLI)"
origin: "investor tester session 2026-11-16, a non-technical domain expert"
trigger_when: "the next phase that edits room creation, sub-room birth, research egress gates or the website pitch copy"
scope: small
surfaces: [MindrianOS-Plugin]
related: []
promotes_to: "a /gsd-quick or a phase, after the owner ranks it"
---

# SEED-156: Autonomy contradiction: the pitch says the tool always asks, but it opened sub-rooms and ran web searches without asking

## As found

The pitch says the tool is not autonomous and always asks. In the session the tool opened sub-rooms on its own. It also ran web searches without asking.

## Why it matters

The behavior contradicts the promise the user bought. Unasked web searches are also an egress question for a user with sensitive domain content.

## What to do

Find every path that creates a sub-room or runs a web search without a gate. Put each behind a gate_render card, or document it as a declared autonomous_safe step and say so in the pitch. Add a test that fails when a sub-room is born or a search runs with no gate in the session record.
