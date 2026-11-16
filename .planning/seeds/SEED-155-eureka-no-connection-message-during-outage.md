---
id: SEED-155
title: "Eureka engine said "Engine responded but no available connection" during an internet outage"
status: open
priority: medium
filed: 2026-11-16
planted_during: "beta.87 hands-on session with an investor tester (Windows, Claude Desktop and CLI)"
origin: "investor tester session 2026-11-16, a non-technical domain expert"
trigger_when: "the next phase that edits the Eureka bridge, eureka-status or the honest-refusal copy"
scope: small
surfaces: [MindrianOS-Plugin]
related: []
promotes_to: "a /gsd-quick or a phase, after the owner ranks it"
---

# SEED-155: Eureka engine said "Engine responded but no available connection" during an internet outage

## As found

During an internet outage the Eureka engine returned "Engine responded but no available connection". The founder was not sure if the engine worked.

## Why it matters

The message mixes two states: the engine runs, and the network is down. Neither the user nor the founder can tell what failed or what to do next.

## What to do

Split the states in the status: engine not installed, engine running and network down, engine running and source unreachable. Give each a plain sentence and one action. Say which Eureka capabilities run offline.
