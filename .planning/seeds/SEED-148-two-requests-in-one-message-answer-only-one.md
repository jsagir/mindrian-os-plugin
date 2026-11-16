---
id: SEED-148
title: "Two requests in one message: the tool answers only one"
status: open
priority: medium
filed: 2026-11-16
planted_during: "beta.87 hands-on session with an investor tester (Windows, Claude Desktop and CLI)"
origin: "investor tester session 2026-11-16, a non-technical domain expert"
trigger_when: "the next phase that edits the intent classifier, the Larry turn contract or the reply-planning prompt"
scope: small
surfaces: [MindrianOS-Plugin]
related: []
promotes_to: "a /gsd-quick or a phase, after the owner ranks it"
---

# SEED-148: Two requests in one message: the tool answers only one

## As found

The investor tester wrote 2 requests in 1 message. The tool answered only 1 of them. This occurred 2 times in the session.

## Why it matters

A domain expert writes in natural paragraphs, not one command per turn. A dropped request looks like the tool did not listen. The user must notice the gap and ask again.

## What to do

Split a turn into its requests before the reply is planned. Answer each request, or name the request that waits and say why. Add an eval turn with 2 requests and check that the reply covers both.
