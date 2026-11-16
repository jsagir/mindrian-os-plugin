---
id: SEED-151
title: "Context drift: a new question in a room with older context drifts to the old domain"
status: open
priority: high
filed: 2026-11-16
planted_during: "beta.87 hands-on session with an investor tester (Windows, Claude Desktop and CLI)"
origin: "investor tester session 2026-11-16, a non-technical domain expert"
trigger_when: "the next phase that edits context_assemble, the governing-question change flow or room-scoped retrieval"
scope: small
surfaces: [MindrianOS-Plugin]
related: []
promotes_to: "a /gsd-quick or a phase, after the owner ranks it"
---

# SEED-151: Context drift: a new question in a room with older context drifts to the old domain

## As found

The investor tester connected a new question to a room with older context. The tool drifted to therapeutic approaches, patient screening and field trials, which belong to the older context. A fresh room fixed the framing but lost the context.

## Why it matters

The user must choose between correct framing and kept context. Both are needed. Old room content outranks the new governing question in retrieval.

## What to do

When the governing question changes (question_set relocates or refines), weight retrieval toward the new question and mark older content as background. Offer to carry selected context into a new room or a sub-room. Add an eval for drift after a question change.
