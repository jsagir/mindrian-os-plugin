---
kind: goldfish report
phase: 401
round: 1 (narrow)
role: codebase details
target: 401-DESIGN.md r1 (scope: section 10)
date: 2026-11-27
result: 0 Blockers, 5 Majors, 6 Minors
---

# 401 Goldfish round 1: codebase details

## Major

**M1, slice 5 (pinned tests).** The design deletes scripts/heal-command.cjs and scripts/hmi-status-command.cjs "after the planner proves no redirect target calls it". It does not name the tests that load or pin these 2 files.
- tests/test-139-acceptance.cjs:36 requires heal-command.cjs.
- tests/test-386-registry-readers.cjs:57 requires hmi-status-command.cjs.
- tests/test-385-hook-unwire.cjs:351 asserts the exact file list `['scripts/hmi-compliance-poll.cjs','scripts/hmi-status-command.cjs']`.
- tests/test-hmi-compliance-e2e.cjs:64, tests/test-hmi-status-command.cjs, tests/test-heal-command-room-validation.cjs and tests/test-heal-obs2-regression.cjs also use the files.
- scripts/doctor.cjs:303 and :313 handle the flags itself and do not call either script. The delete is possible, but 7 or more tests break.
- Fix: list these tests in "Pinned tests and fixtures that move" with the action for each one.

**M2, slice 7 Z1.** The design says "export `descriptionOf` (1 line)". tests/test-400-description-budget.cjs has no `module.exports` and no `require.main` guard. It calls `process.exit` at the top level (:127, and :77). If test-401-size-caps.cjs requires it, test-400 runs and then ends the process of the new test. Fix: put `descriptionOf` in a helper module, or add a `require.main === module` guard with the export.

**M3, slice 7 Z3.** The design says "export `listToolsOverStdio`; 1 line". tests/test-270-tool-schema-budget.cjs has 2 export lines (:574 and :676). The comment at :673-675 says the last assignment wins. Fix: write "2 lines (:574 and :676)".

**M4, slice 3 (tests N1 and N3).** The codemod rules leave matches that N1 and N3 forbid:
- Frontmatter comments: commands/rs-experts.md:31 and rs-thesis.md:32, and the mirrors skills/rs-experts/SKILL.md:29 and rs-thesis/SKILL.md:30. Each holds `mcp__mindrian-brain__read_neo4j_cypher`. Rule 1 covers only list entries, and rule 3 covers only 5 body sites. Section 2 gives the strip of comment lines to F1 or a follow-up.
- Comments with no backticks, which rule 2 does not reach: agents/analogy-query-fetcher.md:13 and agents/competitor-watch-fetcher.md:14.
- `mcp__neo4j-brain__*` in HTML comments: agents/brain-query.md:34, grading.md:34, investor.md:34 and research.md:39. N3 forbids this string in agents/, and Pattern 3 does not list these agent lines.
- commands/rs-thesis.md:98 has the backticked `mcp__mindrian-brain__*`. Rule 2 would turn it into a bare `*`.
- AC3.2 therefore depends on F1.
- Fix: add a codemod rule for these comments, or state that F1 removes them and make AC3.2 depend on that.

**M5, slice 2 class O (move of brain-admin.cjs).** The design moves the file to scripts/brain-admin.cjs. package.json:28 ships `scripts` and excludes only release.sh, build-ui-shell.cjs, build-mos-face.cjs and release-lib. brain-admin.cjs:74-89 sends `SUPABASE_SERVICE_KEY` as a bearer token, and :22 reads a `.env` from its own folder. Today the file is not in the npm payload (RESEARCH 2.1). After the move, the operator key-admin tool ships to every user. Fix: put the file under a path that the npm payload excludes (with a `!` entry in package.json `files`), or record that the owner accepts shipping it (O2).

## Minor

- **m1, slice 2 class D.** The design says to remove the row at tests/run-all-127.sh:22. That line is a comment. The active entry is in the array at :61, and the runner marks a missing suite as FAILED (:101-106). The design also cites lib/memory/run-feynman-tests.cjs:1709, which is a comment; the active row is :1714. Fix: cite :61 and :1714 too.
- **m2, slice 2 (tests/fixtures/127.1/).** The folder is read by tests/127.1-embedding-integrity.test.cjs:37, 127.1-index-config.test.cjs:34 and 127.1-graphrag-overlap.test.cjs:44 and :51. All 3 run in run-all-127.sh:59-62. Fix: state that the folder stays.
- **m3, AC2.2.** The folder name also stays in comments: lib/brain/curation-batch.cjs:29, :110, :113, :400 and :455, and scripts/admin-brain-write.cjs:83-84. AC2.2 then fails. Fix: add these comment lines to the slice 2 edits.
- **m4, AC3.1 against O4.** With O4 = yes, slice 3 edits tests/test-391-agent-tools-naming.cjs, which is on keep-list A (APPLIED_TOOLS :48, :54, :58). Leg L2 still holds, because ALLOWED_BEFORE (:66-80) does not change. Fix: name this file as an exception in AC3.1.
- **m5, section 5.3 count.** The design says 75 files hold `pws-brain-mcp`. A search outside .planning/ gives 74 files and 33 docs, not 34. Cause UNVERIFIED. Leg L1 checks only 3 places, so the guard is not affected. Fix: run `git grep -l` again and correct the number.
- **m6, D3.1 and N1.** RESEARCH 1.1 says that a server set up at user or project scope is reached by the name `mcp__mindrian-brain__X`. The reference table in references/brain/query-patterns.md cannot show that name if N1 also scans references/. Fix: exclude query-patterns.md from N1, or state that the table leaves that form out.

## Checked and correct

- Keep-list A, 35 files: the group sizes add to 35. With 41 in-scope files, 3 files that move and 36 dist files, the total is 115, and the search matches it.
- Keep-list B class K: all 10 files hold `mcp-server-brain`.
- Keep-list C: the anchors (hooks/hooks.json, BRAIN_SHAPED_TOOL_MATCHER, `retired_servers`) are where the design says.
- Slice 2 does not change scripts/release.sh. GUESS: slice 2 is free of 405 files, but 405 r4.1 plans to reuse code in lib/core/doctor/mcp-surface-module.cjs, a file that slice 2 also edits (a comment at :35).

## Report fields

- STATUS: DONE
- VERIFIED (read in code, no commands run): the 115 files with `mcp__mindrian-brain__`; the 57 files that name `mcp-server-brain`; the 10 class K files; the 6 tools of the shim at scripts/mindrian-brain-mcp-client.cjs:235-379; the pws-brain-mcp matchers at hooks/hooks.json:208 and :332, brain-response-sanitize.cjs:151 and theo-tool-classes.json:13; the test-270 AFTER values (:535-538) and its 2 export lines; no export and a top-level exit in test-400-description-budget.cjs; 113 commands and 125 skills; the callers of heal-command.cjs and hmi-status-command.cjs; the package.json `files` list; the callers of fixtures/127.1.
- UNVERIFIED: no test or script ran; the cause of the 74 against 75 count; whether an em-dash scan covers scripts/ (brain-admin.cjs:5 has an em-dash); whether 405 edits mcp-surface-module.cjs; the state of the test-384 golden file.
- RISKS: M1 breaks at least 7 tests in slice 5; M2 makes the new size test end before it reports; M5 adds an operator tool to the payload of every user; M4 makes AC3.2 fail if F1 does not remove the comments.
- NEXT: fix M1 to M5 in 401-DESIGN.md r2.
