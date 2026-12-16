# Phase 415 deferred items

## From 415-04 (pre-existing, out of scope)

- **Root artifact id equals its section id.** In `lib/core/lazygraph-ops.cjs` `_indexArtifactBody`, a root file `note.md` gets artifact id `note` and section `note` (first path segment). The Artifact upsert is then overwritten by the Section upsert of the same id, so every root file reads as `type: Section` in `nodes`, with a `BELONGS_TO` self-edge. Seen in tests/test-415-scaffold-hub-files.cjs H7 and H8; the test treats "node plus BELONGS_TO edge" as the indexed marker. Not caused by 415; not fixed here.
