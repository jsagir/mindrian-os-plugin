# Localhost workspace proof of concept

When you want to see whether a browser workspace can edit a room file and keep the room graph in step, this proof of concept shows it end to end on your own machine. It is a separate experiment, not a shipped feature.

Think of it as a test kitchen: the same governed door the plugin uses to file an artifact, with a plain editor and a graph view in front of it.

## What it shows

- A plain text working file with local save and reload. The text is saved as written, with no HTML to Markdown conversion.
- A **Local graph** tab with a relationship view. It refreshes after every save.
- **Graph lookup (deterministic, no model)**. It searches the local graph and returns matching nodes, edges and references. It never calls a model.
- External edit detection. The page checks the file revision every 2 seconds. A clean editor reloads without a prompt. An editor with unsaved changes shows a conflict banner and keeps both versions.
- Task, evidence, decision and activity views in one workspace.

## Run it

Fixture mode is safe. It uses `data/graph.json` and `data/workspace.md` and needs no room:

```bash
node docs/reviews/localhost-poc/server.cjs 3196
```

Room mode binds to a real room. The room must already exist, with a `<room dir>/.mindrian/room.db`. The server refuses to start against a folder that is not a room. It does not fall back to fixture mode.

```bash
node docs/reviews/localhost-poc/server.cjs 3196 --room <room dir> [--section <slug>]
```

`--section` defaults to `workspace`. It must match `[a-z0-9-]+`, the same rule the `artifact_file` tool uses. A bad section stops the server before it listens. The port can also come from `MINDRIAN_POC_PORT`.

Open <http://localhost:3196>.

## Where the working file goes

In room mode the file is filed at `<room dir>/<section>/workspace-poc.md` through the same door as the `artifact_file` tool (`lib/mcp/tools/views.cjs`, `_internal.fileArtifact`). That door checks that the path stays inside the section, gives the file a stable `artifact_id`, logs a `memory_event` and adds a `claim:artifact:<id>` node to the room graph. A GET never writes. A missing file reads back empty.

In fixture mode the text goes to `data/workspace.md` through a local write to a temporary file and a rename.

## Who may talk to it

- Every route checks the Host header against the port this process listens on. This closes a DNS rebinding path.
- Every POST also needs an exact Origin match, a `Content-Type: application/json` body and a per-launch token (`X-Mindrian-Poc-Token`). The page gets the token from a same-origin `<meta>` tag that another site cannot read.
- Each save names the revision it started from (the sha256 of the file bytes). A stale revision gets `409`. A concurrent edit is never overwritten.

## Tests

The full journey (bind, edit, save, reopen, index, inspect, ask with references, external edit clean and dirty) runs as a Playwright test on a temporary room:

```bash
node tests/test-354-poc-room-journey.cjs
```

The origin, token and save format check for both modes:

```bash
node tests/test-354-poc-save-origin.cjs
```

## What it does not do

- No model conversation and no Claude session bridge.
- No multi-user merge. Two tabs on the same file each see a conflict banner. Nothing merges their edits.
- No remote calls. The graph lookup is a local search of the room graph.

It is separate from the older `localhost:3131` dashboard.
