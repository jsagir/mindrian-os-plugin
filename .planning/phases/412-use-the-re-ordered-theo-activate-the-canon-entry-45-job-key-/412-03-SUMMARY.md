---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 03
subsystem: intake commands (file-meeting, vault import, research file), MCP meeting tool
tags: [theo, recipe, file-a-source, method_view, part8, tri-polar, jobk-20]
requires: []
provides:
  - one file-a-source step by flow in commands/file-meeting.md (Step 2a), commands/vault.md (import Step 1b), commands/research.md (Stage 6b, plus a pointer in plan-run Filing)
  - FILE_A_SOURCE_STEP in lib/mcp/tool-router.cjs, pushed into the meeting tool file-meeting reference response
  - tests/test-412-file-a-source.cjs (F1 to F6)
affects: [412-06]
tech-stack:
  added: []
  patterns:
    - recipe offered by flow through the existing shim method_view door (guard step 0c, viewContext), no new reader, no new grant
    - one step text in the command and the MCP response, held equal by a test
key-files:
  created:
    - tests/test-412-file-a-source.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-03-codex.md
  modified:
    - commands/file-meeting.md
    - commands/vault.md
    - commands/research.md
    - skills/file-meeting/SKILL.md
    - skills/vault/SKILL.md
    - skills/research/SKILL.md
    - lib/mcp/tool-router.cjs
decisions:
  - "412-03: the file-a-source step names a fixed generic question (question: \"file a source\") and says put no words from the source in the call; shim brain_ask requires question, so an unnamed question would invite room text (Part 8)"
  - "412-03: Desktop parity is a constant FILE_A_SOURCE_STEP in lib/mcp/tool-router.cjs, pushed into the meeting file-meeting reference response; the handler makes no Theo call; test F6 holds it equal to commands/file-meeting.md Step 2a on the desktop and cli surfaces"
  - "412-03: research.md has two filing paths; Stage 6b holds the one step and plan-run Filing points to it before the basket, so the phrase appears once per file"
metrics:
  duration: 35min
  completed: 2026-12-15
  tasks: 2
  files: 9
requirements-completed: [JOBK-20]
---

# Phase 412 Plan 03: file-a-source offered by flow at the three intake points Summary

file-meeting, the vault import flow and the research file step now each ask the guarded brain_ask shim for Theo's file-a-source recipe (method_view file-a-source, next_step) before they write. The step uses a fixed generic question and only the recipe handle, so no source text leaves the machine. The MCP meeting tool returns the same step for Desktop.

## What was built

- **commands/file-meeting.md Step 2a** (before Step 2b, the first write of the meeting source), **commands/vault.md import Step 1b** (before Step 2, the pipeline run), **commands/research.md Stage 6b** (before Stage 7 WIRING). Each holds one paragraph: call the guarded `brain_ask` with `question: "file a source"` and `method_view {name: "file-a-source", depth: "next_step"}`, put no source words in the call, say Theo's lines word for word, "practice, no method named", "owner tier, proposed", never confirmed, and a one-line note when Theo cannot be read. A second line says the step runs by flow, not by job match (D-05).
- **commands/research.md plan-run Filing** now says to run the Stage 6b step once before the basket. The Brain boundary section names the Stage 6b read (Codex minor 4).
- **lib/mcp/tool-router.cjs:528-537** defines `FILE_A_SOURCE_STEP`; **:2042** pushes it as `### Ask Theo how to file this source` in the file-meeting reference-only response, before the Filing Protocol. The reference response did not return commands/file-meeting.md text (it returns references/meeting/filing-protocol.md), so the code change was needed.
- **Mirrors** regenerated with `node scripts/build-skill-mirrors.cjs` (3 overwritten, then research again after the boundary text change). allowed-tools unchanged in all three commands.

## Test legs (tests/test-412-file-a-source.cjs)

| Leg | What it proves |
|---|---|
| F1 | the phrase is once per file, between the named headings before the write; research plan-run filing points to Stage 6b before basket and file-run |
| F2 | "word for word", "practice, no method named", "owner tier, proposed", "never confirmed"; no em or en dash |
| F3 | build-skill-mirrors --check exits 0 |
| F4 | methodContextForAsk with method_view file-a-source and the committed pin: one stub read, `{recipe_id: 'file-a-source'}` only; step 1 has no methods; say holds "(practice, no method named)"; the pin row has empty step lists and no file-meeting job |
| F5 | per command, the exact step payload (question "file a source") classifies allow on the shim name and equals the verdict without method_view; refused with wire:true and on a non-shim name |
| F6 | the meeting tool file-meeting reference response on desktop and cli holds the step body equal to commands/file-meeting.md |

## Commits

| Commit | Message |
|---|---|
| ee9c360c6 | test(412-03): red legs for the file-a-source step by flow |
| 9d56afcbf | feat(412-03): offer file-a-source by flow at file-meeting, vault import and research file |
| 1b701f2a2 | fix(412-03): close Codex minors |
| 193489b57 | docs(412-03): Codex review, pass with minors, all four minors closed |

## Verification

- tests/test-412-file-a-source.cjs: 6 of 6 pass. RED run before the feat: F1, F2, F5, F6 failed on the missing step (F3 and F4 passed, as expected: the mirror check and the reader already worked).
- build-skill-mirrors --check, build-connector-registry --check, build-orchestration-projection --check, check-render-coverage, check-tool-grants --check: all exit 0.
- 143 suites that name meeting, vault, research, command registry, mirrors, 411 or 412, or tool-router.cjs were run. 9 fail: test-386-research-speaker-approval (RS6), test-command-registry (/mos:deck kind), test-help-coverage-gate (Test 7), test-skill-mirrors-tripwire (install-pre-commit.sh), test-198-contract-schema, test-212-part8-boundary, test-347-visualize-real-chain, test-36925-next-move (X5, already in deferred-items), test-mux-card-before-answer (S3). Each was run in a clean worktree at ee9c360c6 (before the feat) with the same failure lines. Not caused by this plan.

## Codex review

PASS WITH MINORS, no Blockers, no Majors. All four minors were closed in 1b701f2a2. File: reviews/412-03-codex.md. Note: `codex exec review --commit` refuses a prompt, so the prompt went to `codex exec -s read-only`. Codex could not create the test temp dir in its sandbox and ran the legs in memory.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Part 8] A fixed generic question in the step**
- **Found during:** Task 2
- **Issue:** the shim brain_ask schema requires `question` (scripts/mindrian-brain-mcp-client.cjs:293). The plan text named only method_view, so the model would have to choose a question, and could put meeting or note text in it.
- **Fix:** the step names `question: "file a source"` (guard verdict allow, generic_question) and says "Put no words from the source in the call." F5 pins the exact question.
- **Commit:** 9d56afcbf, 1b701f2a2

**2. [Rule 2 - coverage] research.md plan-run filing path**
- **Found during:** Task 2
- **Issue:** research.md files in two places (Stage 6 and 7, and plan-run Filing F.8).
- **Fix:** plan-run Filing points to Stage 6b before the basket; the phrase stays once per file.
- **Commit:** 9d56afcbf

**3. [Codex minors 1 to 4]** closed in 1b701f2a2 (see the Codex review section).

## Known Stubs

None.

## Next Phase Readiness

- JOBK-20 is green. Plan 412-03 changes no reader, no guard and no grant.
- Words not checked live: the guarded brain_ask returning the file-a-source next_step from hosted Theo during a real /mos:file-meeting run. F4 uses the recorded fixture.

## Self-Check: PASSED

- FOUND: tests/test-412-file-a-source.cjs, reviews/412-03-codex.md, the three commands and three mirrors.
- FOUND commits: ee9c360c6, 9d56afcbf, 1b701f2a2, 193489b57.

STATUS: DONE
CHANGED: commands/file-meeting.md, commands/vault.md, commands/research.md, 3 skill mirrors, lib/mcp/tool-router.cjs, tests/test-412-file-a-source.cjs, reviews/412-03-codex.md; commits ee9c360c6, 9d56afcbf, 1b701f2a2, 193489b57
VERIFIED: test-412-file-a-source 6/6 PROVEN; five gate commands exit 0 PROVEN; 9 failing neighbor suites have the same failure lines at ee9c360c6 PROVEN
UNVERIFIED: a live hosted Theo read of file-a-source during a real intake run; the Desktop chat surface with the real app
RISKS: the Desktop step text is a copy in tool-router.cjs; F6 fails if the two drift
NEXT: run plan 412-04
