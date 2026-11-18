# Phase 398 Research

## Current section sources

`lib/core/room-skeleton-scaffold.cjs` exports 11 frozen `SECTION_NAMES`: problem-definition, market-analysis, solution-design, business-model, competitive-analysis, team-execution, legal-ip, financial-model, opportunity-bank, funding, and strategy. `SECTION_METADATA` describes each section. `templates/room-skeleton/section-contracts/` has 10 markdown contracts; `strategy.md` is not in that directory in this checkout. The scaffold copies these contracts into born rooms.

`lib/core/navigation/room-birth.cjs` imports the scaffold list and writes Section nodes during room birth. `lib/core/section-registry.cjs` defines 11 core sections and discovers further sections in existing rooms. It excludes hidden and structural directories. `templates/room-skeleton/ROOM.md.section.tmpl` and `templates/room-skeleton/ROOM.md.identity.tmpl` define section and room identity files. A room has a root plus section directories, each with `ROOM.md` identity.

The Phase 398 roadmap records legacy file references counted on 2026-11-18: `problem-definition` 202 files, `market-analysis` 168, `business-model` 90, `financial-model` 73, and `legal-ip` 44. These are the five counted section names, not a full repository reference total. The phase must preserve those names and all other existing names.

## Status read and SQL boundary

`lib/mcp/tools/status.cjs` registers the existing `status_read` tool. It resolves the bound room, calls `buildStatusSegments`, returns `{ ok: true, segments }`, and publishes the same segments. Its current status payload has `room_dir`, context and spend segments, capability floor, and room binding. It does not currently report a station.

`lib/core/navigation.cjs` is the SQL chokepoint and re-exports navigation submodules. `lib/core/navigation/room-projection.cjs` serves the `nodes`, `relations`, `artifacts`, `decisions`, and `activity` projections over caller-owned handles. `lib/mcp/tools/feed.cjs` owns the `room_changes` MCP read. New station fields must be composed through these existing paths. Do not query room.db from `lib/mcp` or from UI code.

`lib/mcp/tools/views.cjs` owns the existing `artifact_file` tool. It accepts a legacy section slug and writes through the existing containment and navigation paths. Preserve that input and behavior. Add station metadata as a projection or optional input only if the existing write path can validate it against the station map.

## Station map contract

The authoritative data artifact is `data/station-map.json`, with the exact shape declared in 397-08-PLAN.md: version 1, eight ordered station objects with `n`, `id`, `label`, and `sections`, and `side_shelf: 'opportunity-bank'`. The labels are The question, What is known, The idea, Does it hold, Who owns it, Who needs it, The way out, and Handover.

The mapping table in 398-CONTEXT.md is OWNER-APPROVED (2026-11-18, directive mapping). It needed approval because it assigns the meaning of room content. Do not write it as production data before approval. For records without a dedicated section, station 2 is a virtual view of evidence and known facts across current records; station 4 is a virtual view of claims, assumptions, tests, and decisions that assess whether an idea holds. These views create no folders. Opportunity bank is represented only as a side shelf, not as a station section.

The panel contract is separate: `status_read` returns `stations` with `version`, nullable `current`, an eight-row `list` of `n`, `id`, `label`, and `state`, plus numeric `bank`. States are `done`, `here`, or `ahead`. An artifact or node row may carry `station: { n, id, label }`. The map JSON remains the sole mapping source; status and filing derive their labels and assignments from it.

## Risk register

| Risk | Control |
|---|---|
| Mapping assigns a false meaning to current work | Owner gate before production map creation. |
| Existing commands or files stop working | Preserve section slugs, write paths, and current section registry behavior. Test representative callers and all 11 map entries. |
| A second mapping source drifts from the JSON | Read `data/station-map.json` through one shared reader and compare it with `STATION_LABELS` in `lib/export/station-map-read.cjs`. |
| MCP code bypasses navigation for SQL | Add projection methods under `lib/core/navigation/`; assert no SQL imports or queries in MCP station code. |
| New room status guesses progress | Derive progress only from local room records through navigation. Return `current: null` when no station-bearing records exist. |
| Opportunity bank appears twice | Validate that it is the declared side shelf and is absent from all `stations[].sections`. |
| Room identity is lost | Keep or create `ROOM.md` in every touched directory. |
| SSE or status consumers break | Keep current response fields and add only the contract field. Extend existing parity tests. |

## Validation Architecture

### Test framework

| Property | Value |
|---|---|
| Framework | Node CJS tests, MCP stdio tests, existing room tests, and repository guards |
| Aggregator | `bash tests/run-all-398.sh` |
| Unit commands | `node tests/test-398-station-map.cjs`; `node tests/test-398-status-stations.cjs`; `node tests/test-398-filing-station.cjs` |
| Phase gate | `bash tests/run-all-398.sh`, `node scripts/build-connector-registry.cjs --check`, and `398-VERIFICATION.md` with status passed |

### Requirements to validation map

| Requirement | Behavior | Validation |
|---|---|---|
| Map every current section once | Valid eight-station JSON with all 10 non-bank canonical sections assigned once, bank kept on side shelf | `node tests/test-398-station-map.cjs` |
| Report current station | Status uses map and local navigation projection; empty room returns null current | `node tests/test-398-status-stations.cjs` and status parity suite |
| File with station metadata | Existing artifact tool accepts legacy section path and resolves station from map; row projections expose optional station | `node tests/test-398-filing-station.cjs` |
| Keep existing names valid | Room birth and section discovery still use legacy names; fixture compatibility sweep | `bash tests/run-all-398.sh` and legacy reference guard |
| Panel reads only map | Map labels and status shape match 397 station contract | station map test and `node tests/test-397-station-contract.cjs` when available |
| 397-15 precondition | Verification file declares passed only after all required commands pass | `node tests/test-398-verification.cjs` |

### Nyquist strategy

Run the smallest check that can disprove the changed contract after each plan. Validate the JSON before status wiring. Then test the status projection with a temporary room. Then test a contained artifact filing and its projected station. Finally run the full phase aggregator and generated-registry check. The last plan writes `398-VERIFICATION.md` only after every required command passes.
