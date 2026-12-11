# Rollback ledger

One row per checkpoint. `scripts/rollback-checkpoint` writes the rows. Do not edit a row by hand. How it works: [README.md](README.md).

| name | git tag | commit sha | date | phase | diffstat | rollback command |
|------|---------|------------|------|-------|----------|------------------|
| decision-audit-v1 | `rollback/decision-audit-v1-start`..`rollback/decision-audit-v1-end` | 08995dee5afc..af4614523bf9 | 2026-12-11 to 2026-12-11 | decision audit v1 (commit door) | 78 files changed, 9252 insertions(+), 86 deletions(-) | `scripts/rollback-checkpoint rollback decision-audit-v1` |
| decision-audit-v1-live-fixes | `rollback/decision-audit-v1-live-fixes-start`..`rollback/decision-audit-v1-live-fixes-end` | c68f7f461ff7..ea0d3d00366f | 2026-12-11 to 2026-12-11 | decision audit v1: fixes from the live run | 14 files changed, 202 insertions(+), 44 deletions(-) | `scripts/rollback-checkpoint rollback decision-audit-v1-live-fixes` |
| claim-birth-links | `rollback/claim-birth-links-start`..`rollback/claim-birth-links-end` | d61ade75b149..33e9942ba59a | 2026-12-11 to 2026-12-11 | claims born unconnected fix (handoff 2026-11-24 item 4) | 32 files changed, 3152 insertions(+), 157 deletions(-) | `scripts/rollback-checkpoint rollback claim-birth-links` |
| meeting-flow-live-fixes | `rollback/meeting-flow-live-fixes-start`..`rollback/meeting-flow-live-fixes-end` | 5b9d1a957ae7..c87003986347 | 2026-12-11 to 2026-12-11 | meeting claim-link flow: fixes from the live run (quick 261211-m7q) | 24 files changed, 2794 insertions(+), 488 deletions(-) | `scripts/rollback-checkpoint rollback meeting-flow-live-fixes` |
| minto-opportunity-mode | `rollback/minto-opportunity-mode-start`..`rollback/minto-opportunity-mode-end` | 7ac582721d09..2ec028cfdb31 | 2026-12-11 to 2026-12-11 | Phase 408: Minto opportunity mode of structure-argument (SEED-174) | 74 files changed, 9198 insertions(+), 151 deletions(-) | `scripts/rollback-checkpoint rollback minto-opportunity-mode` |
