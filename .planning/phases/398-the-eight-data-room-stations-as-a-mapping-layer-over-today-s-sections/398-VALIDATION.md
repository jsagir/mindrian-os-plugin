# Phase 398 Validation

## Nyquist validation strategy

Each plan has one automated check at the smallest useful boundary. The data plan checks the map shape, full section coverage, unique assignment, labels, and side shelf. The status plan checks the existing MCP reply plus station progress from a temporary room. The filing plan checks station metadata through the existing filing and navigation paths. The compatibility plan runs legacy room birth, section discovery, artifact filing, and panel contract checks. The final plan runs the complete phase gate and writes the verification record.

Do not write `398-VERIFICATION.md` with `status: passed` unless every command in its validation table exits zero. Preserve the owner gate in `398-CONTEXT.md`; plan execution must not silently promote its proposed mapping.

## Validation commands

| Layer | Command | Pass condition |
|---|---|---|
| Map shape | `node tests/test-398-station-map.cjs` | Eight labels and indices match; all canonical sections except the side shelf appear once; opportunity-bank is not assigned to a station. |
| Status contract | `node tests/test-398-status-stations.cjs` | Bound and unbound rooms return valid, non-fabricated `stations`. |
| Filing contract | `node tests/test-398-filing-station.cjs` | Existing section filing remains valid and resulting rows expose the derived station. |
| Panel integration | `node tests/test-397-station-contract.cjs` | Consumer labels and reader agree with the map and status payload. |
| Legacy compatibility | `bash tests/run-all-398.sh` | All registered tests pass, including existing room birth, section schema, and artifact file tests. |
| Born-wired gate | `node scripts/build-connector-registry.cjs --check` | Generated registries are current. |
| Verification record | `node tests/test-398-verification.cjs` | Required commands are present and status is passed only after successful results. |

## Sampling rate

Run the focused command after each implementation plan. Run `bash tests/run-all-398.sh` after compatibility work. Run the full phase gate again immediately before writing `398-VERIFICATION.md`.

## Test constraints

Use the repository's `tests/run-all-<phase>.sh` pattern. Do not add direct SQLite access outside `lib/core/navigation.cjs`. Use temporary fixture rooms for local data checks. Keep all existing section paths and names unchanged.
