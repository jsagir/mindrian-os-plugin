# Rollback ledger

One row per checkpoint. `scripts/rollback-checkpoint` writes the rows. Do not edit a row by hand. How it works: [README.md](README.md).

| name | git tag | commit sha | date | phase | diffstat | rollback command |
|------|---------|------------|------|-------|----------|------------------|
| decision-audit-v1 | `rollback/decision-audit-v1-start` | 08995dee5afc | 2026-12-11 | decision audit v1 (commit door) | open | `scripts/rollback-checkpoint rollback decision-audit-v1` |
