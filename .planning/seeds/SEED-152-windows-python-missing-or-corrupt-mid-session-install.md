---
id: SEED-152
title: "Install and runtime: Python missing or corrupt on Windows; the tool installed Python mid-session and a reboot was needed"
status: open
priority: high
filed: 2026-11-16
planted_during: "beta.87 hands-on session with an investor tester (Windows, Claude Desktop and CLI)"
origin: "investor tester session 2026-11-16, a non-technical domain expert"
trigger_when: "the next phase that edits the installer, doctor install-layout checks or the Python runtime probe"
scope: small
surfaces: [MindrianOS-Plugin]
related: []
promotes_to: "a /gsd-quick or a phase, after the owner ranks it"
---

# SEED-152: Install and runtime: Python missing or corrupt on Windows; the tool installed Python mid-session and a reboot was needed

## As found

On the investor tester machine (Windows) Python was missing or corrupt. The tool installed a new Python during the session. A reboot was needed after that. The tester described the earlier install as unpleasant.

## Why it matters

A runtime install in the middle of a working session breaks trust and time. A non-technical user cannot judge if the install is safe or needed.

## What to do

Check Python at install time, not at first use. If Python is missing or broken, say so in plain words before the session starts and offer one guided fix. Do not install a runtime mid-session without a gate. Name which features need Python and run the others without it.
