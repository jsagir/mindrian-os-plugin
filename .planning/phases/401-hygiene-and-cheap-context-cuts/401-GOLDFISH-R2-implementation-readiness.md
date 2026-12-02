---
kind: goldfish report
phase: 401
round: 2 (narrow confirmation)
role: implementation readiness with code checks, model fable
target: 401-DESIGN.md r2 (slices 2, 3, 5, 7; sections 5.2, 5.4, 9)
date: 2026-11-27
result: NOT CLEAN. 0 Blockers, 3 Majors, 4 Minors
---

# 401 Goldfish round 2

## Major

**R2-M1, slice 2 class O (the fix for R-M3). Leg R3 cannot be green with the listed edits.** R3 requires zero `neo4j-driver` and zero `mcp-server-brain` in both files. scripts/admin-brain-write.cjs:344 still calls `loadNeo4jDriver()`, which the design deletes (:82-88); :346 holds the string `neo4j-driver`. The refusal exits before :254, so the execute path :332 to the end is dead code, and the design does not say to delete it. lib/brain/curation-batch.cjs:8, :28, :30, :111, :399 hold `neo4j-driver`; the reword list names only :29, :110-124, :400, :455. Fix: state that the dead execute path of admin-brain-write.cjs (:332 to the end, with its driver helpers) is deleted, and add the 5 curation-batch lines to the reword list.

**R2-M2, slice 3 Pattern 3 (the fix for C-M4 widened N3). The Pattern 3 sites have no edit rule.** Rules 1 to 4 cover the allowed-tools entries, backticked prose, 5 fallback clauses and 9 comment lines. N3 scans skills/ and references/brain/query-patterns.md, so these sites must change: skills/brain-connector/SKILL.md:33 (step 2 of the detection ladder, `mcp__neo4j-brain__get_neo4j_schema`), references/brain/query-patterns.md:13 and :227. references/brain/schema.md:68-77 (an `mcpServers` snippet for neo4j-brain and pinecone-brain) and lib/core/rs-nl-to-query.cjs:13 are listed with no outcome. Fix: add rule 5 with one outcome per Pattern 3 site, with the new text or "delete".

**R2-M3, slice 7 Z3 (the fix for C-M3). `listToolsOverStdio` cannot list the mindrian-brain shim.** tests/test-270-tool-schema-budget.cjs:59 declares `listToolsOverStdio()` with no parameter; :69 spawns the fixed `SERVER` (mindrian-os) only. Z3 says it covers both servers with this helper; the file table limits the test-270 edit to 2 export lines. Fix: name the mechanism for the shim list (an optional server-path parameter in test-270, or a lister in tests/test-401-size-caps.cjs) and the env that the shim needs to start.

## Minor

- R2-m1 (slice 2 P2): `measurePayload` returns `{ ok: false, reason }` on failure (scripts/check-release-payload-ceiling.cjs:80-108); a check of "no path starts with tools/" passes on that object. P2 first asserts a successful result with a non-empty `files` array.
- R2-m2 (slice 2 curation-batch refusal): `runLive` checks the credentials at lib/brain/curation-batch.cjs:459-465 before it calls `loadNeo4jDriver()` at :466. A live call with no credentials gives the credentials error, not `brain_backend_retired`. Throw the refusal first in `runLive`; state that the callers keep their own non-zero exit.
- R2-m3 (slice 3 G1 against N3): references/brain/causal-enrichment.cypher:3, :13, :148 hold `mcp__neo4j-brain__`; the file ships (package.json:35). Add the file to Pattern 3, or record it as a keep with a reason.
- R2-m4 (slice 3 pinned tests): `query` is at lib/memory/brain-server-resolution.test.cjs:92; :87 is the array declaration.

## Answers to the checks

1. Fixed and code-checked: R-M1, R-M4, R-M6, R-M7, R-M8/C-M2, C-M1, C-M4 (rule 4, 9 sites). Partial: R-M3 (R2-M1), C-M3 (R2-M3). Outside scope: R-M5, R-M9.
2. New gaps: R2-M1, R2-M2, R2-M3.
3. Thin plan per slice: slice 5 YES; slices 2, 3, 7 NO until the 3 Majors are fixed.
4. O2 default: `tools` is not in `files` (package.json:14-65), so tools/brain-admin/ is outside the payload. The payload test is named (tests/test-401-admin-tool-not-shipped.cjs, P1 to P4). Sound, with R2-m1.
5. O8: the repository part is true. The PreToolUse matcher at hooks/hooks.json:208 matches `mcp__plugin_mos_mindrian-brain__<tool>` and blocks on failure (:214). The hook re-checks with `isBrainShapedTool` (scripts/part8-egress-guard-hook.cjs:407). Neither guard file reads the permission state. That the host runs PreToolUse hooks on a pre-approved call is ASSUMED; AC3.5 tests it live.

## Report fields

- STATUS: DONE
- UNVERIFIED: `git check-ignore` for tools/brain-admin/.env and every test run (no shell); AC5.3 quoted-name patterns; the body of lib/core/part8-egress-guard.cjs (searched for permission terms only, 0 hits).
- RISKS: R2-M1 leaves a call to a deleted function, or AC2.8 stays red. R2-M2: the executor invents Brain detection text in a shipped skill.
- NEXT: fix R2-M1, R2-M2, R2-M3 in r3; a third review round is not necessary if the 3 fixes are literal.
