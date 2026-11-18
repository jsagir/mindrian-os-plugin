---
phase: 397
slug: the-translational-path-panel-as-a-mod-version-one-in-the-desktop-code-tab
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-11-18
---

# Phase 397 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Derived from 397-RESEARCH.md (Validation Architecture). The planner fills the Per-Task Verification Map task IDs.


### Test Framework
| Property | Value |
|---|---|
| Framework | `claude plugin test` (engine test kit, `claude-code/testing`), `claude plugin validate`, `tsc` via `scripts/typecheck.cjs`, repo `.cjs` guards |
| Config file | none yet; Wave 1 creates `ui/<panel>/tsconfig.json`, `tests/run-all-397.sh` |
| Quick run command | `claude plugin test ui/<panel>` |
| Full suite command | `bash tests/run-all-397.sh` |

### Phase Requirements -> Test Map
| Req | Behavior | Type | Automated command | File exists? |
|---|---|---|---|---|
| TP-00 | 369.26 tests green on 2.1.327; WS-16 verdict recorded | engine + human | `claude plugin test ui/mindrian-workspace-mod`; `node ui/mindrian-workspace-mod/scripts/render-check.cjs --final` | repair needed (21 fail) |
| TP-01 | walled package, root package.json untouched | unit | `node tests/test-397-wall.cjs` | Wave 0 gap |
| TP-02 | spec draws on terminal and desktop; bad spec refused; size caps | engine | `claude plugin test ui/<panel>` (`catalog.test.tsx`) | Wave 0 gap |
| TP-03 | hold more than 10 s answers from the pane; pane not shown falls back; gate answered once; model replay is `replayed: true` | engine + node | `catalog`/`decisions.test.tsx` with `timeoutMs: 60000`; `node tests/test-397-gate-wait.cjs` (server `wait_ms`) | Wave 0 gap |
| TP-04 | status words follow turn events, main loop only | engine | `status.test.tsx` | gap |
| TP-05 | tracker rows from `?` sentences; close only by press; persisted per room | engine | `questions.test.tsx` with `mock.store` | gap |
| TP-06 | only token colors; one primary per view; no em-dash; deck ids only | guard | `node tests/test-397-source-guards.cjs` | gap |
| TP-07 | at most one drift call per main-loop turn; cost ledger grows by `usage` | engine | `drift.test.tsx` (count `model.complete` beneath) | gap |
| TP-09 | docx is a valid zip with `word/document.xml`; pdf starts `%PDF-`; no python or pandoc spawned; path contained | node | `node tests/test-397-handover-export.cjs` | gap |
| TP-10 | filing tray writes only through `gate_answer`; items read proposed | engine + guard | `filing.test.tsx`; source guard write allow-list | gap |
| TP-11 | web search held, go and stop both work | engine | `websearch.test.tsx` | gap |
| TP-13 | stations only from the 398 map (fixture until 398) | engine | `stations.test.tsx` | gap |
| Part 8 | no Brain server, no `$.http.fetch`, mcpCall allow-list | guard | `node tests/test-397-part8.cjs` (mutation arms) | gap |
| TP-15 | installed layout loads; Windows Desktop renders | node + human | `node tests/test-397-installed-layout.cjs` | gap |
| TP-16 | H1 sessions recorded against H1 | manual | none (human study) | n/a |

### Sampling Rate
- **Per task commit:** `claude plugin test ui/<panel>` and `claude plugin validate ui/<panel>`
- **Per wave merge:** `bash tests/run-all-397.sh`, `node scripts/build-connector-registry.cjs --check`
- **Phase gate:** full suite green on a quiet machine, live Desktop checklist signed, before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] Repair the 21 failing 369.26 engine tests on 2.1.327 (`isCollapsed` and band changes) before the live render check
- [ ] 369.26 WS-16 live render check (human RUNBOOK)
- [ ] Engine-fact spike for 397 in a scratch plugin: `$`-wait hold over 10 s, `ui.panes()` fields, rule 8 slots, two-modules-per-plugin question (A3), `$.model.complete` usage on haiku, Svg cap, `Link` `file:`
- [ ] Live Desktop Code tab probe (human): pane width and placement, a held decision of 30 s answered in the pane, Esc during a hold, what mos-face draws there, Windows path
- [ ] `tests/run-all-397.sh` with `run_if` legs for every planned test


## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 369.26 WS-16 live render check | TP-00 | needs a logged-in terminal and a person reading the screen | ui/mindrian-workspace-mod render-check RUNBOOK |
| Live Desktop Code tab probe (pane, held decision, Esc, mos-face alongside, Windows) | TP-03, TP-15 | Desktop app cannot be driven by the test kit | Wave 0 probe checklist |
| H1 study: other scientists first, then Noga, unassisted, public-question mode | TP-16 | human study | SEED-148 gate section |

## Validation Sign-Off

- [ ] All tasks have an automated verify or a Wave 0 dependency
- [ ] Sampling continuity: no 3 consecutive tasks without an automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
