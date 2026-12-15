---
phase: 413
title: Clean up the old Brain calls; the face mod follows
method: GSD + EGM (elephant-goldfish)
canon_parts: [8, 11, 12]
status: design
---

# Phase 413 CONTEXT: old Brain call cleanup

## Why
On 2026-12-15 Part 8 enforcement blocked ordinary method work (3 of 4 name lookups, every theo-context normalize call). RCA: .planning/debug/part8-guard-blocks-name-checks-2026-12-15.md. Quick task 261215-q02 made the guard log-only (switch lib/core/part8-disposition.cjs). What remains is the old wiring that grew around the strict guard.

## Owner rulings (LOCKED)
- OR-413-1 (2026-12-15): "clean up the old Brain calls, because the Mindrian mod (face) must change accordingly."
- OR-413-2 (2026-12-15): "do not block anything"; "Part 8 cannot supersede the Mindrian world". Kept refusals: brain_write (2026-11-08 "the Brain stores nothing"); a real credential hit in an outgoing web query.
- OR-413-3 (2026-12-11): Part 8 governs MindrianOS room data at the plugin egress, "not in Theo and not in theo-context".
- OR-413-4: Sequence: Phase 412 finishes first; 413 builds on the finished 412 guard. The design step may run now; no code before 412 is done.
- OR-413-5: Efficiency and lightness come first (2026-12-15); delete before you add.
- OR-413-6: Run with EGM (Elephant RESEARCH + DESIGN, fresh Goldfish reviewers, resolve, then plan).

## Scope draft (to be verified by the Elephant)
- One Theo route for the plugin and the face mod. Decide which server and tool names are the route; the rest go.
- Remove retired matchers and names: pws-brain-mcp, claude_ai_PWS_Brain, the generic *__brain_* matcher, and shim-era names where Theo serves the same job.
- The guard: delete strictness that no longer serves (exact-canon-only rules such as TYPED_READ_TOOLS.normalize_framework_name, the unknown theo-context {framework} key) instead of adding exceptions.
- Workspace mod ui/mindrian-workspace-mod: src/runtime/ids.ts BRAIN_SERVER, src/registrars/pane.tsx:160 framework_techniques call, src/pane/think/lookup.ts inCanon exact-only. The face lookup takes a rough name through Theo's normalize.
- The stale copy ~/dev/mos-face-mod (advice.ts brain_ask, theo__search): retire or migrate; say which.
- Tests that pin the old names and strict shapes: re-pin or delete with reason.

## Out of scope
The hook diet (Phase 414), the job-key context work (Phase 412), the Canon text (owner signs separately).
