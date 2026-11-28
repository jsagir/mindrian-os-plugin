# Quick task 261128: the intent-first terminal face

## Outcome

A person reopening Claude Code can identify the goal they chose, inspect a relevant next move, and expand Theo to see what happened. The scope is the existing native pane and AbovePrompt band.

## Build and verify

1. Read the ratified goal from the room state already loaded by the panel. Preserve the current-job fallback for legacy rooms. Resolve human-readable job labels from the product vocabulary.
2. Accept an actionable selection only from a fresh version 2 selector record matching the session, bound room and ratified goal. Use the existing generic route when those checks fail.
3. Keep the command editable in Claude's composer. Make the overview scannable and the full detail view keyboard reachable. Explicit entry may request focus. Opening the session must leave the composer ready for typing.
4. Exercise conflicting goals, stale and foreign records, absent rooms, short and narrow viewports, plain mode, expanded details and delivery failures. Verify that rendering and disclosure use the existing I/O budget.
5. Build the distributable module from the locked source package, run the face suite and verify installed layout and pack contents. Record the user-facing change under Unreleased. Verify the implementation commit in the release candidate before cutting.

## Release boundary

The local tag `v2.0.0-beta.97` resolves to `4264e6a7c`. This change targets its next cut descendant. The release workflow assigns the version. The tag, publication and install checks for that descendant remain prospective.
