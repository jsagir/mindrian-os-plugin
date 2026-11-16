---
id: SEED-154
title: "One 2.5 hour deep session used 90 percent of the 5-hour usage limit"
status: open
priority: high
filed: 2026-11-16
planted_during: "beta.87 hands-on session with an investor tester (Windows, Claude Desktop and CLI)"
origin: "investor tester session 2026-11-16, a non-technical domain expert"
trigger_when: "the next phase that edits context budgets, hook injection size or subagent fan-out"
scope: small
surfaces: [MindrianOS-Plugin]
related: []
promotes_to: "a /gsd-quick or a phase, after the owner ranks it"
---

# SEED-154: One 2.5 hour deep session used 90 percent of the 5-hour usage limit

## As found

1 deep session of about 2.5 hours used about 90 percent of the investor tester's 5-hour usage limit.

## Why it matters

The user cannot finish a second session in the same window. Cost per session limits how far a paying user can go. The cause is not measured yet: hook injections, large context pulls, fan-out or long replies.

## What to do

Measure token use per turn in a real deep session: hook text, context_assemble legs, tool results and reply length. Find the top 3 sources. Set budgets for each. Show the user a plain usage note when a move is expensive.
