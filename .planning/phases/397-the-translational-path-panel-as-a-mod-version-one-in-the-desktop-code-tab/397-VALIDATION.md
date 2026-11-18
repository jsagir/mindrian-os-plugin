---
phase: 397
slug: the-translational-path-panel-as-a-mod-version-one-in-the-desktop-code-tab
status: planned
nyquist_compliant: true
wave_0_complete: false
created: 2026-11-18
planned: 2026-11-18
---

# Phase 397 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Derived from 397-RESEARCH.md (Validation Architecture). The planner filled the Per-Task Verification Map task IDs on 2026-11-18 (21 plans, 15 waves); plan 397-19 fills the results.


### Test Framework
| Property | Value |
|---|---|
| Framework | `claude plugin test` (engine test kit, `claude-code/testing`), `claude plugin validate`, `tsc` via `scripts/typecheck.cjs`, repo `.cjs` guards |
| Config file | `ui/mos-path/tsconfig.json` and `tests/run-all-397.sh` (both created by plan 397-07) |
| Quick run command | `claude plugin test ui/mos-path` |
| Full suite command | `bash tests/run-all-397.sh` |

### Phase Requirements -> Test Map
| Req | Behavior | Type | Automated command | Plan(s) |
|---|---|---|---|---|
| TP-00 | 369.26 tests green on 2.1.327; WS-16 verdict recorded | engine + human | `claude plugin test ui/mindrian-workspace-mod`; `node ui/mindrian-workspace-mod/scripts/render-check.cjs --final` | 397-01, 397-05 |
| TP-01 | walled package, root package.json untouched | unit | `node tests/test-397-wall.cjs`; `node tests/test-397-name.cjs` | 397-07 |
| TP-02 | spec draws on terminal and desktop; bad spec refused; size caps | engine | `claude plugin test ui/mos-path` (`catalog.test.tsx`, `show.test.tsx`) | 397-10 (facts 397-02) |
| TP-03 | hold more than 10 s answers from the pane; pane not shown falls back; gate answered once; model replay is `replayed: true` | engine + node | `decisions.test.tsx` with `timeoutMs: 60000`; `node tests/test-397-gate-wait.cjs`; `node tests/test-397-panel-ask.cjs`; `shapes.test.tsx` | 397-02, 397-03, 397-06, 397-13, 397-14 |
| TP-04 | status words follow turn events, main loop only | engine | `status.test.tsx` | 397-12 |
| TP-05 | tracker rows from `?` sentences; close only by press; persisted per room | engine | `questions.test.tsx` with `mock.store` | 397-12 |
| TP-06 | only token colors; one primary per view; no em-dash; deck ids only | guard | `node tests/test-397-copy.cjs`; `node tests/test-397-source-guards.cjs --strict-deck-use` | 397-09, 397-11, 397-19 |
| TP-07 | at most one drift call per main-loop turn; cost ledger grows by `usage` | engine | `drift.test.tsx` (count `model.complete` beneath) | 397-17 |
| TP-08 | plain options say where they lead | engine | `decisions.test.tsx`, `shapes.test.tsx` | 397-13, 397-14 |
| TP-09 | docx is a valid zip with `word/document.xml`; pdf starts `%PDF-`; no python or pandoc spawned; path contained; shelf press | node + engine | `node tests/test-397-handover-lib.cjs`; `node tests/test-397-handover-export.cjs`; `shelf.test.tsx` | 397-04, 397-08, 397-18 |
| TP-10 | filing tray writes only through `gate_answer`; items read proposed | engine + guard | `filing.test.tsx`; `node tests/test-397-part8.cjs` | 397-16 |
| TP-11 | web search held, go and stop both work | engine | `websearch.test.tsx`; `node tests/test-397-panel-ask.cjs` | 397-03, 397-16 |
| TP-12 | record of contribution from the room's records | engine | `record.test.tsx` | 397-15 |
| TP-13 | stations only from the 398 interface (fixture until 398) | engine + guard | `stations.test.tsx`; `node tests/test-397-station-contract.cjs` | 397-15 |
| TP-14 | public-question mode stated on screen (owner decision D3) | engine | `pane.test.tsx` | 397-11 |
| Part 8 | no Brain server, no `$.http.fetch`, mcpCall allow-list | guard | `node tests/test-397-part8.cjs` (mutation arms) | 397-11 |
| TP-15 | installed layout loads; Windows Desktop renders | node + human | `node tests/test-397-installed-layout.cjs`; `compat.test.tsx`; Windows check | 397-06, 397-19, 397-20 |
| TP-16 | H1 sessions recorded against H1 | manual | none (human study) | 397-21 |

ROADMAP success criteria: SC1 -> 397-07, 397-10. SC2 -> 397-03, 397-13, 397-14. SC3 -> 397-09, 397-11, 397-12, 397-15, 397-16, 397-19, 397-20. SC4 -> 397-04, 397-08, 397-18. SC5 -> 397-17. SC6 -> 397-21.

### Per-Task Verification Map

| Task ID | Plan | Wave | Req | Type | Automated command | Result |
|---|---|---|---|---|---|---|
| 397-01-T1 | 01 | 1 | TP-00 | engine | `claude plugin validate ui/mindrian-workspace-mod && claude plugin test ui/mindrian-workspace-mod` | pending |
| 397-01-T2 | 01 | 1 | TP-00 | aggregator | `bash tests/run-all-369.26.sh` | pending |
| 397-02-T1 | 02 | 1 | TP-03 | engine | `claude plugin test .planning/spikes/011-397-panel-engine-facts/probe` (hold.test.tsx) | pending |
| 397-02-T2 | 02 | 1 | TP-02, TP-07, TP-11 | engine | `claude plugin test` on the probe; `claude plugin validate` on each variant | pending |
| 397-02-T3 | 02 | 1 | TP-03 | guard | `node tests/test-397-engine-facts.cjs` | pending |
| 397-03-T1 | 03 | 1 | TP-03 | node | `node tests/test-397-gate-wait.cjs` plus the gate regressions | pending |
| 397-03-T2 | 03 | 1 | TP-03, TP-11 | node | `node tests/test-397-panel-ask.cjs && node scripts/check-tool-honesty.cjs` | pending |
| 397-03-T3 | 03 | 1 | SC2 | gate | `node scripts/build-connector-registry.cjs --check && node tests/test-270-tool-schema-budget.cjs` | pending |
| 397-04-T1 | 04 | 1 | TP-09 | human gate | `test ! -d tools/handover-export/node_modules` (before approval) | pending |
| 397-04-T2 | 04 | 1 | TP-09 | node | `node tools/handover-export/build.cjs --check` plus the PK and %PDF- probe | pending |
| 397-04-T3 | 04 | 1 | TP-09 | node | `node tests/test-397-handover-lib.cjs` | pending |
| 397-05-T1 | 05 | 2 | TP-00 | node | `node tests/test-369.26-render-harness.cjs` | pending |
| 397-05-T2 | 05 | 2 | TP-00 | human | `ls .planning/spikes/008-mods-types-and-surfaces/render-check/FINAL-RUN.md` | pending |
| 397-05-T3 | 05 | 2 | TP-00 | record | `grep -n "WS-16 live result" 369.26-VERIFICATION.md` | pending |
| 397-06-T1 | 06 | 2 | TP-03 | node + engine | `node tests/test-397-wait-server.cjs`; validate and test the desktop probe | pending |
| 397-06-T2 | 06 | 2 | TP-03, TP-15 | human | `node tests/test-397-wait-server.cjs` (precondition) | pending |
| 397-06-T3 | 06 | 2 | TP-06, TP-15 | record | grep of the 7 decision keys in 397-ENGINE-FACTS.md | pending |
| 397-07-T1 | 07 | 2 | TP-01 | human gate | `test ! -d ui/mos-path/node_modules` (before approval) | pending |
| 397-07-T2 | 07 | 2 | TP-01, SC1 | engine | `node ui/mos-path/scripts/build-vendor.cjs --check && claude plugin validate ui/mos-path && claude plugin test ui/mos-path` | pending |
| 397-07-T3 | 07 | 2 | TP-01 | guard | `node tests/test-397-wall.cjs && node tests/test-397-name.cjs && bash tests/run-all-397.sh` | pending |
| 397-08-T1 | 08 | 2 | TP-09 | node | `node tests/test-397-handover-export.cjs --pure` | pending |
| 397-08-T2 | 08 | 2 | TP-09, SC4 | node | `node tests/test-397-handover-export.cjs` | pending |
| 397-08-T3 | 08 | 2 | SC4 | gate | registry `--check`, budget, `tests/test-369-hook-require-graph.cjs`, `tests/test-232-export.cjs` | pending |
| 397-09-T1 | 09 | 3 | TP-06 | engine | `claude plugin test ui/mos-path` (deck.test.ts) | pending |
| 397-09-T2 | 09 | 3 | TP-06 | engine | `claude plugin test ui/mos-path` (theme.test.ts) | pending |
| 397-09-T3 | 09 | 3 | TP-06 | guard | `node tests/test-397-copy.cjs && node tests/test-397-source-guards.cjs` | pending |
| 397-10-T1 | 10 | 4 | TP-02 | engine | `claude plugin test ui/mos-path` (catalog pure) | pending |
| 397-10-T2 | 10 | 4 | TP-02, SC1 | engine | `claude plugin test ui/mos-path` (catalog.test.tsx, terminal and desktop) | pending |
| 397-10-T3 | 10 | 4 | TP-02 | engine | `claude plugin test ui/mos-path` (show.test.tsx) | pending |
| 397-11-T1 | 11 | 5 | TP-06, TP-14 | engine + guard | `claude plugin test ui/mos-path && node tests/test-397-provenance.cjs` | pending |
| 397-11-T2 | 11 | 5 | TP-14 | engine | `claude plugin validate ui/mos-path && claude plugin test ui/mos-path` (pane.test.tsx) | pending |
| 397-11-T3 | 11 | 5 | Part 8 | guard | `node tests/test-397-part8.cjs` | pending |
| 397-12-T1 | 12 | 6 | TP-04, TP-05 | engine | `claude plugin test ui/mos-path` (status and questions pure) | pending |
| 397-12-T2 | 12 | 6 | TP-04, TP-05 | engine | `claude plugin validate ui/mos-path && claude plugin test ui/mos-path` | pending |
| 397-12-T3 | 12 | 6 | TP-05 | engine | `claude plugin test ui/mos-path` (QuestionList mounted) | pending |
| 397-13-T1 | 13 | 7 | TP-03 | node + engine | `node tests/capture-397-gate-fixtures.cjs`; `claude plugin test ui/mos-path`; `node tests/test-397-provenance.cjs` | pending |
| 397-13-T2 | 13 | 7 | TP-03, SC2 | engine | `claude plugin test ui/mos-path` (decisions.test.tsx, hold over 10 s, `timeoutMs: 60000`) | pending |
| 397-13-T3 | 13 | 7 | TP-08 | engine | `claude plugin test ui/mos-path` (DecisionCard mounted) | pending |
| 397-14-T1 | 14 | 8 | TP-03 | engine | `claude plugin test ui/mos-path` (shapes F0, F3, F4, F9) | pending |
| 397-14-T2 | 14 | 8 | TP-03, TP-08 | engine | `claude plugin test ui/mos-path` (shapes F1, F2, F5, F6, F7) | pending |
| 397-14-T3 | 14 | 8 | TP-03 | node + engine | `node tests/capture-397-suggest-fixture.cjs`; `claude plugin test ui/mos-path` | pending |
| 397-15-T1 | 15 | 9 | TP-13 | engine + guard | `claude plugin test ui/mos-path && node tests/test-397-station-contract.cjs` | pending |
| 397-15-T2 | 15 | 9 | TP-12 | engine | `claude plugin test ui/mos-path` (record.test.tsx) | pending |
| 397-16-T1 | 16 | 10 | TP-10 | engine + guard | `claude plugin test ui/mos-path && node tests/test-397-part8.cjs` | pending |
| 397-16-T2 | 16 | 10 | TP-11 | engine | `claude plugin test ui/mos-path` (websearch.test.tsx) | pending |
| 397-17-T1 | 17 | 11 | TP-07 | engine | `claude plugin test ui/mos-path` (job and drift pure) | pending |
| 397-17-T2 | 17 | 11 | TP-07, SC5 | engine | `claude plugin test ui/mos-path` (one model.complete per qualifying turn) | pending |
| 397-17-T3 | 17 | 11 | TP-07 | engine | `claude plugin test ui/mos-path` (JobCard mounted) | pending |
| 397-18-T1 | 18 | 12 | TP-09 | engine | `claude plugin test ui/mos-path` (ShelfItem) | pending |
| 397-18-T2 | 18 | 12 | TP-09, SC4 | engine | `claude plugin test ui/mos-path` (one view_compile per press, no path) | pending |
| 397-19-T1 | 19 | 13 | TP-15 | node + engine | `node tests/test-397-installed-layout.cjs`; compat.test.tsx | pending |
| 397-19-T2 | 19 | 13 | TP-06, SC3 | guard + aggregator | `node tests/test-397-source-guards.cjs --strict-deck-use && bash tests/run-all-397.sh` | pending |
| 397-20-T1 | 20 | 14 | TP-15 | record | `grep -c "^## Option" 397-DELIVERY.md` | pending |
| 397-20-T2 | 20 | 14 | TP-15 | owner decision | precondition grep of 397-DELIVERY.md | pending |
| 397-20-T3 | 20 | 14 | TP-15, SC3 | human (Windows) | `node tests/test-397-installed-layout.cjs` (precondition) | pending |
| 397-20-T4 | 20 | 14 | TP-15 | record | `grep -c "set by the release in plan 397-20" ui/mos-path/H1-SETUP.md` is 0 | pending |
| 397-21-T1 | 21 | 15 | TP-16 | owner decision (D4) | `test -f 397-20-SUMMARY.md` (precondition) | pending |
| 397-21-T2 | 21 | 15 | TP-16 | record | grep of T1, T2, T3 and the stop rule in 397-H1-PROTOCOL.md | pending |
| 397-21-T3 | 21 | 15 | TP-16, SC6 | human study | precondition grep of the protocol | pending |
| 397-21-T4 | 21 | 15 | TP-16, SC6 | record | `grep -n "H1 verdict" 397-H1-RESULT.md` | pending |

### Sampling Rate
- **Per task commit:** `claude plugin test ui/mos-path` and `claude plugin validate ui/mos-path`
- **Per wave merge:** `bash tests/run-all-397.sh`, `node scripts/build-connector-registry.cjs --check`
- **Phase gate:** full suite green on a quiet machine (load average under 4, Pitfall 11), live Desktop checklist signed (397-20), before `/gsd-verify-work`

### Wave 0 Gaps (each now owned by a plan)
- [ ] Repair the failing 369.26 engine tests on 2.1.327 (measured 21 to 26 fail, load dependent) -> 397-01
- [ ] 369.26 WS-16 live render check (human RUNBOOK) -> 397-05
- [ ] Engine-fact spike in a scratch plugin (E1 to E16) -> 397-02
- [ ] Live Desktop Code tab probe (L1 to L12, HOLD_LIVE branch) -> 397-06
- [ ] `tests/run-all-397.sh` with `run_if` legs for every planned test -> 397-07


## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 369.26 WS-16 live render check | TP-00 | needs a logged-in terminal and a person reading the screen | 397-05, spike 008 RUNBOOK |
| Live Desktop Code tab probe (pane, held decision, Esc, mos-face alongside, gate rung, Windows) | TP-03, TP-15 | the Desktop app cannot be driven by the test kit | 397-06, desktop-probe RUNBOOK |
| Package legitimacy before each install | TP-01, TP-09 | slopcheck could not run; a person checks the registry pages | 397-04 Task 1, 397-07 Task 1 |
| Windows Desktop smoke check of the delivered panel | TP-15, SC3 | real tester machine | 397-20 Task 3 |
| H1 study: other scientists first, then P1, unassisted, public-question mode | TP-16, SC6 | human study | 397-21, 397-H1-PROTOCOL.md |

## Validation Sign-Off

- [x] All tasks have an automated verify or a Wave 0 dependency
- [x] Sampling continuity: no 3 consecutive tasks without an automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending (plan checker)
