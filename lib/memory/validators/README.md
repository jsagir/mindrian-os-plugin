# Room health validators

When a room's memory drifts quietly (a snapshot written half way, a queue that never drains, a stale flag that never clears), nobody notices for weeks. Each file in this folder checks one kind of drift and reports it, so the problem shows up at the next session start instead.

Think of the guardian as a smoke-detector panel and each validator as one detector. To add a detector, drop a `.cjs` file here. The panel (`scripts/feynman-minto-guardian.cjs`) finds every `.cjs` file in this folder and runs it. The guardian itself does not change.

## The contract

Every validator exports this shape:

```cjs
module.exports = {
  id:           'my-validator',              // unique and stable
  severity_map: { critical: 3, error: 2, warning: 1, info: 0 },
  scope:        'section',                   // 'section' or 'room' (default 'section')
  validate:     function (path, ctx) {       // path is a section folder or the room folder
    // ctx = { roomDir, kind, now, validators }, given by the guardian
    return {
      severity:   'warning' | 'error' | 'critical' | 'info' | null,
      violations: [
        {
          validator:   'my-validator',
          category:    'string key',
          severity:    'warning',
          message:     'plain explanation',
          action_hint: 'optional_slug',       // optional
          section:     'market-analysis',     // optional
          field:       'governing_thought',   // optional
        },
      ],
    };
  },
};
```

### Scope

- `'section'` (default): the guardian calls `validate(sectionDir, ctx)` once for each section folder that holds a `ROOM.md`. Use it for checks that belong to one section.
- `'room'`: the guardian calls `validate(roomDir, ctx)` once per room. Use it when the file you check lives in `.mindrian/`, not in a section.
- Any other value is read as `'section'`. Three validators declare `'global'` (their telemetry file lives in the user's home folder and they ignore the path), so the guardian runs them as section validators.

### Severity

The guardian collects violations into `.mindrian/invariant-report.json` on stop and shows them as a message at session start.

- **At session start and on stop:** advice only. The session continues.
- **At pre-commit:** a `critical` or `error` violation makes the guardian exit 2, and the commit fails. A `warning` or `info` never blocks.

### A broken validator never breaks the panel

If `validate` throws, the guardian logs to stderr and runs the rest. If the file fails to load, the guardian skips it with a warning.

### Two validators with the same id

The first one loaded wins, in file-name order. The second is logged as a collision and skipped. To replace a shipped validator, give your file a name that sorts first.

### Test your validator

It loads the next time the guardian runs in any mode. To test the loader alone, set `GUARDIAN_VALIDATORS_DIR=/abs/path` to a fresh folder that holds only your file.

## The validators in this folder

| File | Scope | What it catches |
|---|---|---|
| `minto-invariants.cjs` | section | A section's MINTO.md with a bad schema, stale content, or claims that do not hang together. A thin adapter over `lib/core/feynman-minto-invariants.cjs`. |
| `brain-md-invariants.cjs` | section | A BRAIN.md that is stale against the section's governing thought, or whose body holds text that must stay local. |
| `snapshot-integrity.cjs` | room | `.mindrian/session-snapshot.json` that misses sections on disk, is empty for a full room, or does not parse. A missing file is a healthy first session. |
| `queue-health.cjs` | room | `.mindrian/minto-queue.json` that grows too long: a warning from 500 entries, an error from 1000. One violation per run, not one per entry. |
| `stale-lifecycle.cjs` | room | A stale entry in `.mindrian/minto-stale.json` whose section is now clean (a ghost). The guardian prunes ghosts on stop. |
| `navigation-invariants.cjs` | room | Decision traces in `.mindrian/decision-traces/` with missing fields, an out-of-range weight, a bad file or an unknown verb. |
| `brain-substrate-invariants.cjs` | room | A cached method substrate that is partial, malformed, or holds text that must stay local. |
| `room-identity-invariants.cjs` | room | A room id in MINTO.md, FEYNMAN.md or BRAIN.md that is missing (warning) or differs from the id in `room.db` (critical). |
| `external-academic-invariants.cjs` | global | Academic search telemetry over budget, with a bad status, or holding a literal query text (critical). |
| `external-industry-invariants.cjs` | global | The same checks for industry search telemetry. |
| `external-patents-invariants.cjs` | global | The same checks for patent search telemetry. |

## Checklist for a new validator

- [ ] `id` is unique and stable. Shipped ids appear in reports, so a rename breaks readers.
- [ ] `severity_map` is present, even if unused. The guardian checks the shape at load.
- [ ] `validate` returns the documented shape on every path, error paths included.
- [ ] Every loop has a cap. A throw is caught; an endless loop is not.
- [ ] Every violation carries `validator: '<your id>'`.
- [ ] A row for it in the table above.

All validators use CommonJS and Node built-ins only, with no new dependency.
