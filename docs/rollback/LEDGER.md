# Rollback ledger

One row per checkpoint. `scripts/rollback-checkpoint` writes the rows. Do not edit a row by hand. How it works: [README.md](README.md).

| name | git tag | commit sha | date | phase | diffstat | rollback command |
|------|---------|------------|------|-------|----------|------------------|
| decision-audit-v1 | `rollback/decision-audit-v1-start`..`rollback/decision-audit-v1-end` | 08995dee5afc..af4614523bf9 | 2026-12-11 to 2026-12-11 | decision audit v1 (commit door) | 78 files changed, 9252 insertions(+), 86 deletions(-) | `scripts/rollback-checkpoint rollback decision-audit-v1` |
| decision-audit-v1-live-fixes | `rollback/decision-audit-v1-live-fixes-start`..`rollback/decision-audit-v1-live-fixes-end` | c68f7f461ff7..ea0d3d00366f | 2026-12-11 to 2026-12-11 | decision audit v1: fixes from the live run | 14 files changed, 202 insertions(+), 44 deletions(-) | `scripts/rollback-checkpoint rollback decision-audit-v1-live-fixes` |
