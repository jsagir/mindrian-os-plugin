---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 10
subsystem: commands and skills (the commit door entry surface and the four export commands)
tags: [decision-audit, commit-door, export-licence, part-3, part-8, part-11, part-12, q2, r-e]
requires:
  - 407-04 (commit_decision with ops open, file_audit, draw_findings, draw_commit, list; dispatch directive with a null verdict)
  - 407-06 (the commit refusal codes and the commit branch at gate_answer approve)
  - 407-08 and 407-09 (the --commitment flag, the stamp line and exit 3 in generate-deck, generate-presentation, publish-ops and render-pdf)
provides:
  - commands/commit.md (/mos:commit) and its generated mirror skills/commit/SKILL.md
  - a "Commitment licence (Phase 407)" section in commands/deck.md, present.md, publish.md, export.md and their mirrors
  - tests/test-407-commit-command.cjs legs K1 to K12
  - command count pins 113 to 114; registries, help group and face copies regenerated
affects: [407-11]
tech-stack:
  added: []
  patterns: [Form B hitl_stages on a door command, per-surface sections tested by heading, navigator pick on a card decides the --commitment ids]
key-files:
  created:
    - commands/commit.md
    - skills/commit/SKILL.md
    - tests/test-407-commit-command.cjs
  modified:
    - commands/deck.md
    - commands/present.md
    - commands/publish.md
    - commands/export.md
    - skills/deck/SKILL.md
    - skills/present/SKILL.md
    - skills/publish/SKILL.md
    - skills/export/SKILL.md
    - data/command-registry.json
    - ui/mindrian-workspace-mod/assets/command-registry.json
    - data/connector-coverage-ledger.json
    - data/brain-orchestration-projection.json
    - data/orchestration-command-ledger.json
    - data/harness-manifest.json
    - data/help-groups.json
    - ui/mos-face/hooks/commands.ts
    - lib/mos-face/dist/commands.js
    - lib/mos-face/dist/manifest.json
    - tests/test-400-job-sentences.cjs
    - tests/test-400-job-sentence-lib.cjs
    - tests/test-400-review-lists.cjs
    - tests/fixtures/400/description-bytes-additions.json
decisions:
  - "407-10: /mos:commit declares Form B hitl_stages (finding-answers F.9 ordered, commit-gate F.0 gate) and connector excluded (navigator-invoked door)"
  - "407-10: /mos:commit carries no allowed-tools key; a new host grant set needs an owner record in data/tool-grants.json (owner ruling O8)"
  - "407-10: publish builds the licensed views with generate-presentation and the same ids before publish-ops deploy --commitment; the exploration generate-if-missing step is unchanged"
  - "407-10: /mos:export applies the licence to the PDF types only; hub and dashboard stay exempt (Q7)"
metrics:
  duration: "about 45 minutes"
  completed: 2026-12-11
  tasks: 3
  files: 25
---

# Phase 407 Plan 10: The commit door command and the export commands Summary

`/mos:commit` is the one entry surface of the commit door: it opens a draft through `commit_decision`, dispatches the read-only `decision-auditor` agent on the CLI, a local Desktop Code tab session and Remote Control, files the record, walks the F.9 finding cards in order and ends on one F.0 commit card; in the Desktop chat (chat and Cowork are one surface) it skips the audit and offers only `draw_commit` with `override: "no_audit"`, so nothing is recorded until the navigator approves (Q2). `/mos:deck`, `/mos:present`, `/mos:publish` and `/mos:export` now call `commit_decision` op `list`, offer the recorded commitments on one card with a "None, export as exploration" option, pass `--commitment <id>` after the room path only for the picked ids, and read the stamp line (R-E).

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | 20db7a7db | test | legs K1 to K8; 7 FAIL, K5 ok (the server half of T12 shipped in 407-04; kept as a guard) |
| 1 GREEN | ee4780f2a | feat | commands/commit.md and the generated skills/commit/SKILL.md |
| 1 data | ce8b1da68 | chore | command registry, workspace copy, coverage ledger, projection, command ledger, harness manifest, help group, face row and dist |
| 1 pins | c80443e16 | test | 113 to 114 in test-400-job-sentences, test-400-job-sentence-lib, test-400-review-lists; description bytes; K7 reads the registry object |
| 1 fix | 0eee3a226 | fix | description cut to 46 characters (the registration sweep warned at 64); bytes re-measured 47 |
| 2 RED | b464f3c13 | test | legs K9 to K12; 4 FAIL |
| 2 GREEN | 8a311b2a4 | feat | the licence section and the flagged calls in the four commands; mirrors regenerated |
| 3 fix | bf8376556 | fix | allowed-tools removed from /mos:commit (doctor coverage-gate, tool-grants) |

## What was built

- **commands/commit.md.** Frontmatter on the snapshot key set: name commit; description "Record a commitment after an independent audit"; layer harness; `hitl_stages` finding-answers `["F.9"]` ordered and commit-gate `["F.0"]` gate with one hitl_why; interactive_first_reward schema_preview; serves_jtbd decide-pursue and compare-options; job slots (37-word sentence, slotErrors empty, distinct from the commit_decision tool sentence); kind meta with autonomous_safe false; disable-model-invocation true; surface cli, desktop, cowork; requires room; connector excluded with the plan's reason; the firing block v2.
- **Body.** Step 1 names the commitment and calls op `open` (the dispatch directive with `requires_host_dispatch: true` and `verdict: null`). Step 2 "the CLI, a local Desktop Code tab session, or Remote Control": Agent tool with `subagent_type: decision-auditor` (scoped-name retry), the audit_request as quoted data, op `file_audit`; an agent error or timeout leaves the draft proposed (design 4.10). Step 3: `draw_findings`, one card per body finding, answered with `gate_answer`; a reject is followed by its reason card answered with verdict approve; repeat until no card. Step 4: `draw_commit`, the navigator approves with `gate_answer`; `audit_stale` returns a fresh request (at most 2 audits). "In the Desktop chat (chat and Cowork are one surface)": no agent, only `override: "no_audit"`, nothing recorded until approve. A table of the 9 design 4.2 refusal codes with the next step for each, the R-E note, a three-surface table and a Part 8 line.
- **The four export commands.** One "## Commitment licence (Phase 407)" section before each script step: list, card, picked ids only, the stamp rules, exit 3 with `/mos:commit` or an exploration export, Desktop chat advice only. deck: two anchored generate-deck calls (exploration and flagged). present: the flagged generate-presentation call in Step 2, and the licensed folder named because the local server shows `exports/presentation`. publish: a "Licensed Deploy (`--commitment`)" block (generate-presentation then publish-ops deploy, same ids); step 1b is unchanged. export: the flagged render-pdf call after `--room room/`, PDF types only, and a note that a bare `--commitment` is exit 2. No frontmatter line of the four files changed.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] /mos:commit allowed-tools broke the doctor coverage-gate**
- **Found during:** Task 3 (doctor --acceptance, BEFORE run on this tree).
- **Issue:** `scripts/check-tool-grants.cjs --check` exited 1: `DIFF host commands/commit.md extra=Agent,AskUserQuestion,Read` and the same for the mirror. data/tool-grants.json pins every host grant set, and a change of a set needs an owner record (owner ruling O8). PROVEN: the check exits 0 on an export of 0b2baa29d (before this plan).
- **Fix:** removed the `allowed-tools` key from commands/commit.md (a comment states why). An absent key grants nothing in advance and restricts nothing; the command still uses Read, AskUserQuestion and the Agent tool, and the host asks for permission where it normally does. No owner record was invented.
- **Files:** commands/commit.md, skills/commit/SKILL.md. **Commit:** bf8376556.

**2. [Rule 1 - Bug] /mos:commit description over the 60-character registration limit**
- **Found during:** Task 1 commit (the command-registration sweep in the pre-commit hook warned long_description at 64).
- **Fix:** description "Record a commitment after an independent audit"; bytes re-measured with `--measure` (47) and the fixture updated. **Commit:** 0eee3a226.

**3. [Rule 3 - Blocking] One pin the plan did not name**
- tests/test-400-job-sentence-lib.cjs line 287 (R1) pins `reg.commands.length` 113 beside line 279. Moved to 114. **Commit:** c80443e16.

**4. [Rule 1 - Test] K7 read job_sentence as a string**
- The registry row holds `job_sentence` as an object (when, want, so, status). K7 now checks the object, status provisional and slotErrors empty. **Commit:** c80443e16.

**5. K12 mirror body comparison.** build-skill-mirrors rewrites the plugin-root anchor in a mirror (the fail-closed long anchor). K12 compares the mirror body after undoing that one rewrite, and also runs `--check`.

### Plan items not applied, with the reason

- **The test-250 banned list.** tests/test-250-doctrine-fence.cjs holds 4 doctrine phrases, not grade or praise words. K8 uses those 4 phrases verbatim plus the praise and grade words of tests/test-364-entry-points.cjs P6 and tests/test-363-run-quick.cjs. This is wider than the plan's reading, not narrower.
- **data/hitl-shape-backfill.json and data/layer-backfill.json.** Not edited: check-shape-declaration and check-layer-declaration exit 0 and do not name commit (the plan's condition). Both maps already omit other recent commands (eureka-portfolio, scientific-roadmap).
- **ui/mos-face/scripts/face-commands.cjs.** Not edited: its map holds overrides only for sentences with a stack word, and the commit teaching sentence is clean. The WHY row for /mos:commit is in hooks/commands.ts in the exact generator text. `face-commands --write` also rewrote 3 rows that drift at BEFORE (doctor, rs-experts, eureka-portfolio) and added eureka-portfolio; that output was reverted and only the commit row kept (389-11 Deviation 2 precedent).
- **ui/mindrian-workspace-mod/assets/command-registry.json.** Copied from data/command-registry.json (the sync-assets pair). sync-assets itself was not run: its framework-names pair drifts at BEFORE and is not this plan's file.
- **data/connector-registry.json and data/render-coverage-registry.json.** The generators ran and left them unchanged (an excluded Form B command adds no row there).
- **K5** passed at RED: the server half of T12 shipped in 407-04. It stays as the T12 guard.

## Test results

Task 1 Step 1 list. BEFORE at 0b2baa29d (before this plan), AFTER at bf8376556:

| Leg | BEFORE | AFTER | Note |
|-----|--------|-------|------|
| tests/test-407-commit-command.cjs | absent | 0 (12 ok) | |
| build-command-registry --check | 0 | 0 | |
| build-skill-mirrors --check | 0 | 0 | 113 mirrors |
| build-connector-registry --check | 0 | 0 | |
| build-orchestration-projection --check | 0 | 0 | |
| build-render-coverage --check | 0 | 0 | |
| check-render-coverage | 0 | 0 | 195 wired, 0 unwired |
| check-shape-declaration --check | 0 (56 WARN) | 0 (56 WARN) | none names commit |
| build-harness-manifest --check | 0 | 0 | |
| check-help-coverage | 0 | 0 | MISSING commit before the help-groups edit |
| check-registry-drift --check | 0 | 0 | INFO: /mos:commit added since v2.0.0-beta.101 |
| check-layer-declaration | 0 | 0 | 326 surfaces, command=114 |
| face-commands --check | 0 (3 drift WARN) | 0 (3 drift WARN) | 112 to 113 WHY lines |
| build-mos-face --check | 0 | 0 | |
| test-400-job-sentences | 1 | 1 | pre-existing S7 (4 agents) and F1 framework_statements 336 vs 184 only |
| test-400-job-sentence-lib | 1 | 1 | pre-existing L6 only |
| test-400-description-budget | 0 | 0 | |
| test-192-menu-sweep-live-selectors | 0 | 0 | |
| test-274-script-invocation-anchoring | 0 (20/0) | 0 (20/0) | |
| apply-job-sentences --check --require-all | 0, commands 113/113 | 0, commands 114/114 | |
| test-400-review-lists | 1 | 1 | same V1 and V2 lines |
| check-reward-before-investment | 0 | 0 | |
| check-tool-grants --check | 0 | 0 | 1 after Task 1 and 2; fixed in bf8376556 |
| check-frontmatter-split --check | 0 | 0 | |

Task 3 legs:

| Leg | BEFORE | AFTER | Note |
|-----|--------|-------|------|
| tests/test-403-omit-claudemd.cjs | 0 | 0 | BEFORE on an export of 0b2baa29d |
| tests/test-361-agent-contract.cjs | 0 | 0 | same |
| tests/test-391-agent-tools-naming.cjs | 0 | 0 | same |
| build-command-irreversibility-ledger --check | 0, WARN 25 | 0, WARN 26 | `UNSCORED /mos:commit` and LABEL_SET_MISMATCH lists commit (the 389-11 precedent: WARN, not a failure) |
| tests/test-407-commit-door, export-licence, export-licence-pdf, auditor-agent | 0 | 0 | |
| tests/test-209-declared-implies-wired | 1 | 1 | same failure lines on a HEAD export and the tree |
| tests/test-261127-bnd-shell-text | 1 (X4) | 1 (X4) | same |
| tests/test-deck-consolidation | 0 | 0 | |
| node scripts/run-harness.cjs --check | 1 | 1 | gate-worktree-hygiene: safe orphan `.claude/worktrees/agent-ab7fdf6d6e8c978c7`, not a 407 file; not pruned |
| doctor --acceptance | 20/25 (start of Task 3) | 21/25 | see below |

doctor --acceptance. BEFORE (start of Task 3, this tree): failed coverage-gate, verify-release-clean-tree, worktree-hygiene, harness-policies, capability-ledger-fresh. AFTER: failed verify-release-clean-tree, worktree-hygiene, harness-policies, capability-ledger-fresh. The AFTER blocker list is a subset of BEFORE. The 4 that remain are not 407 files: `.planning/.mindrian/last-cascade.json` was modified before this session started (tracked-file drift 1), the orphan worktree checkout (worktree-hygiene and its harness policy), and the Claude version 2.1.345 against the capability ledger (24 patch versions ahead).

## Acceptance criteria

- K1 to K12 print ok; the file exits 0. PROVEN.
- `test -f skills/commit/SKILL.md` and mirrors `--check` 0. PROVEN.
- The registry node check exits 0. PROVEN.
- `grep -c "commands: 114"` prints 1; `grep -c "commands: 113"` prints 0. PROVEN.
- `commit_decision` in each of the 4 commands: 1 each; `--commitment` in publish 4 and export 3. PROVEN.
- The 4 description lines equal fc2192ec1 (diff line count 0). PROVEN.
- `node scripts/run-harness.cjs --check` exits 0: NOT MET. It exits 1 at BEFORE and AFTER on gate-worktree-hygiene (an orphan worktree directory, outside this plan). It is no worse than BEFORE, so the plan's BLOCKED rule (a leg worse than BEFORE) does not apply.
- `test-400-job-sentence-lib` exits 0: NOT MET for the pre-existing L6 only (named in the brief and in 407-01).

## Known Stubs

None. Every new section points at a shipped tool or script.

## Threat Flags

None. No new endpoint, auth path, file access pattern or schema change. T-407-41 (the ids come only from the navigator's card pick, K9), T-407-42 (the packet goes as quoted data to the Read-only agent, K3) and T-407-43 (the Desktop chat path is override only and approve-gated, K3) are mitigated in the command text; T-407-44 is accepted and stated (advice only in the Desktop chat).

## UNVERIFIED

- A live Claude Code run of /mos:commit end to end (Agent dispatch, card display, gate_answer) and a live Desktop chat run. The tests read the command text and run the server in process.
- Whether a licensed publish deploy reuses the Vercel link of exports/presentation (the link folder sits in the exploration folder). That is publish-ops behaviour from 407-08.
- The irreversibility score of /mos:commit (needs the external Jev service).

## Self-Check: PASSED

- FOUND commands/commit.md, skills/commit/SKILL.md, tests/test-407-commit-command.cjs.
- FOUND commits 20db7a7db, ee4780f2a, ce8b1da68, c80443e16, 0eee3a226, b464f3c13, 8a311b2a4, bf8376556.

STATUS: DONE
CHANGED: 20db7a7db, ee4780f2a, ce8b1da68, c80443e16, 0eee3a226, b464f3c13, 8a311b2a4, bf8376556 (files listed in key-files)
VERIFIED: node tests/test-407-commit-command.cjs (12 ok); every generator check of Task 1 exits 0; apply-job-sentences prints commands 114/114; doctor --acceptance 21/25 with the blocker list a subset of BEFORE
UNVERIFIED: live CLI and Desktop chat runs of /mos:commit; Vercel link reuse on a licensed deploy; Jev score of /mos:commit
RISKS: /mos:commit has no pre-approved tools, so the host can ask for permission at the Agent dispatch; run-harness --check stays red until the orphan worktree is pruned
NEXT: Run plan 407-11 (Part 8 canary, run-all-407.sh, full differential run)
