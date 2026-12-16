---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 18
subsystem: phase-close
tags: [gate-base, readme, roll-up, host-check]

requires:
  - phase: 415-17
    provides: "last gate.cjs commit 4b5cddd3c"
provides:
  - "GATE_BASE re-pinned to 4b5cddd3c195401c780ebe190c1a902d2c564272 with two dated Phase 415 comments"
  - "run-all-415 runs test-365-never-do-gate with run (no known red for it)"
  - "README bullet: A room that tells helpers where to look"
  - "Design section 8 roll-up record; scratch room for the host check"
affects: []

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - tests/test-365-never-do-gate.cjs
    - tests/run-all-415.sh
    - README.md

key-decisions:
  - "415-18: GATE_BASE moves once, to the 415-17 commit; G8 still requires 0 deleted gate.cjs lines"
  - "415-18: the host check (Task 3) stays owner-held; a subagent does not run Claude Code or Codex interactively"

requirements-completed: []

duration: 40min
completed: 2026-12-17
---

# Phase 415 Plan 18: Phase Close Summary

**GATE_BASE now points at the last gate.cjs commit of the phase (N12 green, 75/0), run-all-415 has one known red left (test-131-substrate), the README tells the person what the room hub does, and every design section 8 command passes except the owner-held host check and the known clean-tree doctor point.**

## Performance

- Duration: about 40 min
- Tasks: 2 of 3 done; Task 3 (human host check) owner-held
- Files: 3 modified

## Task 1: GATE_BASE re-pin

- Before (HEAD dcf19cb08): test-365-never-do-gate PASS 74 FAIL 1 (only `N12 lib/mcp/tools/gate.cjs is byte-identical to GATE_BASE`); N12 registration and description checks pass; test-400-domain-gate 11/0 (G8 pass).
- `git log -1 --format=%H -- lib/mcp/tools/gate.cjs` = `4b5cddd3c195401c780ebe190c1a902d2c564272`, equal to the 415-17 SUMMARY sha. No NEEDS_HUMAN.
- After (b93970b4f): test-365-never-do-gate PASS 75 FAIL 0; test-400-domain-gate 11/0; run-all-415 PASSED 19, FAILED 0, KNOWN 1 (test-131-substrate only).
- `grep -c "Phase 415 plan 18" tests/test-365-never-do-gate.cjs` = 2. The only removed line in the test diff is the GATE_BASE value line.

## Task 2: README, roll-up, scratch room

README: the bullet from the plan context sits after "A room that remembers". `grep -c "A room that tells helpers where to look" README.md` = 1; no en or em dash.

README test loop (`grep -ln "README.md" tests/*.cjs`, 40 files). The same 6 fail before the README edit (tree at b93970b4f) and after it (afa5fcec5), and also at 55ecd8112 (before any change of this session) in a scratch worktree: test-234-dist-bundle, test-369-shared-core, test-384-perf-harness, test-400-review-lists, test-skill-mirrors-tripwire, test-statusline-glyph-isolation. No test that was green turned red.

Design section 8 roll-up (after afa5fcec5):

| Command | Result |
|---------|--------|
| `bash tests/run-all-415.sh` | PASSED 19, FAILED 0, KNOWN 1 (test-131-substrate) (run at b93970b4f; README does not feed a 415 test) |
| `node scripts/build-connector-registry.cjs --check` | exit 0, connector-registry: OK |
| `node scripts/build-orchestration-projection.cjs --check` | exit 0, orchestration-projection: OK |
| `node scripts/check-render-coverage.cjs` | exit 0, 17 covered, 0 gap; md-keyspace 195 wired, 0 unwired |
| `node scripts/check-shape-declaration.cjs --check` | exit 0 (advisory WARN lines, none for a 415 surface). Without `--check` the script prints its usage and exits 2. |
| `node scripts/doctor.cjs --acceptance` | exit 1, 24/25; failed only verify-release-clean-tree (2 tracked files dirty: .planning/cuts/414-415/SESSIONS.md and .planning/.mindrian/last-cascade.json, both outside this lane's commits). Same as the 415-09 record; no blocker names a 415 file or module. |
| `node tests/test-270-tool-schema-budget.cjs` | 5 passed, 0 failed |
| `node tests/test-365-never-do-gate.cjs` | PASS 75, FAIL 0 |
| `node tests/test-400-domain-gate.cjs` | 11 legs passed, 0 failed |
| Manual host check | OWNER-HELD (Task 3) |

Scratch room for the host check (born by the phase 415 code in an isolated HOME; no real room touched):

- Path: `/tmp/claude-1000/s/490686265395/scratchpad/hostcheck/hostcheck-415-2vETDY/rooms/hub-hostcheck`
- AGENTS.md: present. ONTOLOGY.md: present. CLAUDE.md: present, first line `@AGENTS.md`.
- The scratchpad folder can be cleared by a reboot. To make a new one, run `node /tmp/claude-1000/s/490686265395/scratchpad/scripts/hostcheck-birth.cjs <empty folder>` (it prints the room path and the three file checks), or birth any room in a temp MINDRIAN_ROOMS_HOME.

## Task 3: Host check (OWNER-HELD)

Not run. The plan marks it `checkpoint:human-verify` (blocking). A person must:
1. `cd` to the scratch room path above.
2. Start `claude`, type `/memory`: the room CLAUDE.md must be listed, with AGENTS.md shown as imported.
3. Quit, start `codex` in the same folder, ask "Which instruction files did you load for this folder?": the answer must name AGENTS.md.
4. Record the words in this SUMMARY under "Host check" and delete the scratch folder.

## EGM measurement (CLAUDE.md rule)

- Goldfish reviews on file: 415-REVIEW-design.md (1 Blocker, 12 Major, 10 Minor), 415-REVIEW-readiness.md (1 Blocker, 12 Major, 13 Minor), 415-REVIEW-readiness-r2.md (0 Blocker, 7 Major, 11 Minor), 415-REVIEW-zoomout.md (egm-zoom-out: 0 Blocker, 4 Major, 6 Minor). PROVEN by the file headers.
- Elephant step: 415-RESEARCH.md and 415-DESIGN.md exist. Agent run counts and token counts per review and per plan: UNVERIFIED (not in the review files or the plan SUMMARYs; the orchestrator's usage report must give them).
- Execution of 415-13 to 415-18 in this lane: one executor session; plan-level rework: 415-13 green work was finished from an uncommitted tree left by a prior executor.

## Task Commits

1. Task 1: `b93970b4f` test(415-18): re-pin GATE_BASE after the last gate.cjs commit of phase 415
2. Task 2: `afa5fcec5` docs(415-18): README names the room hub and ontology

## Deviations from Plan

**1. [Owner-held] Task 3 not run.** A subagent does not run Claude Code or Codex interactively and does not address the person (protocol rule 1). The scratch room stays for the check.

**2. [Command form] check-shape-declaration.** The design line names the script without a flag; it needs `--check` to run the check.

## Known Stubs

None.

## Threat Flags

None. T-415-67 (re-pin only to the 415-17 sha, checked), T-415-69 (scratch room in an isolated temp HOME). T-415-68 waits for the owner.

## Self-Check: PASSED

- FOUND: b93970b4f, afa5fcec5
- FOUND: scratch room with AGENTS.md, ONTOLOGY.md, CLAUDE.md

STATUS: PARTIAL
CHANGED: tests/test-365-never-do-gate.cjs, tests/run-all-415.sh, README.md; commits b93970b4f, afa5fcec5
VERIFIED: N12 75/0, G8 11/0, run-all-415 19/0/1 known, registry, projection, render coverage, shape --check, budget all exit 0; doctor --acceptance 24/25 (clean-tree only)
UNVERIFIED: the host check (/memory in Claude Code, one Codex session)
RISKS: the scratch room lives in a session scratchpad and can be cleared; the recipe above rebuilds it
NEXT: the owner runs the host check on the scratch room and records the result

## Host check (2026-12-17, orchestrator, headless; owner ruling "concede as bare minimal")
Scratch room built by hostcheck-birth.cjs (AGENTS.md, ONTOLOGY.md, CLAUDE.md first line @AGENTS.md).
- Codex (`codex exec -s read-only`, room as cwd, no tools asked): named `AGENTS.md` as an instruction source and quoted its first heading `# hub-hostcheck: front door for agents`. PASS.
- Claude Code (`claude -p --tools ""`, hooks disabled, copy of the three hub files in a folder under $HOME): "the project CLAUDE.md ... is loaded, and its `@AGENTS.md` import brought the AGENTS.md content into my context", first heading quoted. PASS.
- Note: with the room under the session scratch path (/tmp/claude-1000/...), Claude Code loaded no project CLAUDE.md at all; the same files under $HOME load. Host behaviour for its own temp folders, not a room-hub defect. With plugin hooks on, the -p reply was replaced by a Stop-hook card message; hooks were disabled for the check.
- Not checked: interactive /memory listing (headless answer from the model's loaded context used instead).
Scratch folder deleted after the check.
