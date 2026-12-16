# Theo CI proofs on the release sha (E1, E2, E10, E11)

Release sha: b365daea5fc9bf94624a37a76eb8b61156d45225 (owner ruling 2026-12-16). Collected 2026-12-16.

## E10: the CI run on main at the release sha

Command: `gh run list --repo jsagir/theo --commit b365daea5fc9bf94624a37a76eb8b61156d45225` and `gh run view 49766654136 --repo jsagir/theo --json jobs,url,headSha,conclusion` (saved as ci-run-49766654136.json).

- Run: https://github.com/jsagir/theo/actions/runs/49766654136 (workflow ci, event push, branch main, headSha b365daea, conclusion success).
- Jobs: no-forwarding success (job 153314690185); verify success (job 153314690882).

## E1 and E2: the storage audit

Command: `gh api repos/jsagir/theo/actions/jobs/153314690882/logs` (verify job), lines kept:

```
 ✓  unit  tests/unit/storage-audit.test.ts (51 tests) 5042ms
 ✓  unit  tests/unit/health.test.ts (60 tests) 897ms
 ✓  unit  tests/unit/nest-wire.test.ts (91 tests) 317ms
 ✓  unit  tests/unit/nest-scope.test.ts (318 tests) 39ms
 Test Files  196 passed | 1 skipped (197)
      Tests  4765 passed | 161 skipped (4926)
```

Command: `gh api repos/jsagir/theo/actions/jobs/153314690185/logs` (no-forwarding job): `node --test scripts/check-no-forwarding.test.mjs` 1 pass 0 fail; `node scripts/check-no-forwarding.mjs` ran and wrote its JSON report to the runner temp folder (`/tmp/theo-audit-*/results.json`). The run has no uploaded artifact, so the report is not readable after the run.

Controls (source, `git show b365daea:tests/unit/storage-audit.test.ts`, the D-09 block near line 1040 to 1130): the markers are the brain_ask question, every nest value (job_id, section_kind, request_id), the job label "Validate Idea" and a driver marker. The assertion at about line 1121 to 1123 requires each marker on the driver wire only when it is the question and the tool queried (positive control: the brain_ask question reaches the driver); every other marker is absent from the wire, the log lines and the startup and encoder state. The vitest reporter prints the file result, not each case; the per-case pass is implied by "storage-audit.test.ts (51 tests)" green.

Status note: the CI log does not print the per-case pass counts, the positive control or the negative controls by name, as 412-19 Task 1 asks. The proof is the green file plus the source lines. Mark E1 and E2 PASS with this note, or ask Theo to print the control lines (or upload the results.json artifact) in CI.

## E11: Theo admission

Source: `git show b365daea:tests/unit/nest-wire.test.ts` describe "nest admission requires the serving build proof": for each nest-taking read, an unattested build refuses the proof before graph access (no query run) and answers `nest: {status: 'mismatch', reason: 'build_unattested'}`; without nest or proof the read still queries. `src/mcp/content/nest-scope.ts:158`: `if (!nestAttested()) return { ok: false, reason: 'build_unattested' };`. nest-wire.test.ts (91 tests) green in the verify job above.

Discrepancy: design section 8 row E11 and 412-19 Task 1 say `nest.status: "refused"`, reason `build_not_attested`. The code at the release sha says status `mismatch`, reason `build_unattested`. A grep of the CI log for build_not_attested finds nothing. The behaviour (refuse before any query, use no job value) is present. The pack must state the served names, or Theo must rename them.
