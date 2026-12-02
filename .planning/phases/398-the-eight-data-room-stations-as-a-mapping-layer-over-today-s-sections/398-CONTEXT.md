# Phase 398 Context

## Goal

Map today's room sections to the eight translational stations. Keep every current section name and path valid. The opportunity bank remains a side shelf.

## Decisions

- The eight labels and their order are owner-approved in 397-CONTEXT.md, section Owner decision D6 context, and the Phase 398 roadmap entry.
- Owner decision D6 requires this phase to pass verification before plan 397-15 starts. Plan 397-15 requires `398-VERIFICATION.md` with `status: passed`.
- Do not rename section directories, files, registry entries, or identifiers. The roadmap defers a full rename until H1 shows that stations help.
- Use the two exact consumer contracts from 397-15-PLAN.md and 397-08-PLAN.md. The panel receives `stations` from `status_read`; the export reader consumes `data/station-map.json`.
- Keep SQL behind `lib/core/navigation.cjs`. Add mapping and projection logic to navigation submodules and expose it through existing MCP tools.
- Every room directory that this phase creates or changes must retain a `ROOM.md` identity file.

## Mapping decision (OWNER-APPROVED 2026-11-18, gate card: the directive mapping)

| Station | Sections today | Notes |
|---|---|---|
| 1 The question | problem-definition | |
| 2 What is known | none (virtual) | a view over evidence and sources in existing local records, whatever section they sit in |
| 3 The idea | solution-design | |
| 4 Does it hold | none (virtual) | a view over claims, assumptions, tests and decisions that assess whether the idea holds |
| 5 Who owns it | legal-ip | |
| 6 Who needs it | market-analysis, competitive-analysis | |
| 7 The way out | business-model, financial-model, funding, team-execution, strategy | |
| 8 Handover | none (virtual) | a view over finished documents (the handover shelf) |

Side shelf: opportunity-bank (excluded from `stations[].sections`, appears only as `side_shelf: "opportunity-bank"`).
All 11 sections are assigned; no section is in two stations. Codex's alternative proposal (market under station 2, business and financial model under station 4, team-execution under station 5, stations 6 and 8 empty) was rejected by the owner. Plan 398-01 task 1 is satisfied by this record and must not ask again.

## Consumer contracts

Plan 397-15 reads `status_read` reply field `stations` with this shape: `{ version: 1, current: 1..8 | null, list: [{ n, id, label, state: 'done' | 'here' | 'ahead' }] }`. `list` has 8 items. Labels match the station labels in `lib/export/station-map-read.cjs`. The object also has `bank: number`.

On `room_changes` rows in the `artifacts` and `nodes` collections, the panel accepts an optional `station: { n, id, label }`.

Plan 397-08 reads `data/station-map.json` as `{ version: 1, stations: [{ n: 1..8, id: string, label: string, sections: string[] }], side_shelf: 'opportunity-bank' }` with exactly 8 stations and the approved labels.

## Canonical references

- `.planning/ROADMAP.md`, Phase 398 goal and success criteria.
- `.planning/phases/397-the-translational-path-panel-as-a-mod-version-one-in-the-desktop-code-tab/397-CONTEXT.md`, stations and decision D6.
- `.planning/phases/397-the-translational-path-panel-as-a-mod-version-one-in-the-desktop-code-tab/397-15-PLAN.md`, status and row contract.
- `.planning/phases/397-the-translational-path-panel-as-a-mod-version-one-in-the-desktop-code-tab/397-08-PLAN.md`, map file contract.
- `CLAUDE.md`, Canon Parts 7 and 9, room identity, SQL chokepoint, phase test pattern, and writing constraints.
- `lib/core/room-skeleton-scaffold.cjs`, current section creation source.
- `lib/core/section-registry.cjs`, runtime section discovery.
- `lib/core/navigation.cjs` and `lib/core/navigation/room-projection.cjs`, SQL and room projection boundary.
- `lib/mcp/tools/status.cjs`, current status tool response composition.
- `lib/mcp/tools/views.cjs`, current artifact filing tool.
