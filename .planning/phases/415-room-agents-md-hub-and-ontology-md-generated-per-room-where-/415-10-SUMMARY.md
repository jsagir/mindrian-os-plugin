---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
plan: 10
subsystem: mcp-context
tags: [hub, agents-md, ontology-md, context-assemble, part-8, part-11]

requires:
  - phase: 415-08
    provides: "ensureRoomHub on room_bind (effective), birth, openRoom and session start"
  - phase: 415-05
    provides: "readHubTerms, the hub sentinel pairs and meta line"
provides:
  - "lib/mcp/hub-leg-state.cjs getHubFingerprint, setHubFingerprint, clearHubFingerprints, _resetHubLegStateForTest"
  - "context_assemble hub field {fingerprint, agents, ontology_sections, kinds, terms, proposed_term_ids} and the hub input auto or full"
  - "room_bind clears the session hub fingerprints after an effective bind"
  - "tests/test-415-context-hub-leg.cjs L1 to L12"
affects: [415-11, 415-16]

tech-stack:
  added: []
  patterns:
    - "Hub leg: full once per session and room, then {fingerprint, unchanged:true}; the map is set only on a real (not estimate) reply"
    - "Byte cap 4096 cuts terms from the end; proposed_term_ids follows the kept terms (oldest first)"

key-files:
  created:
    - lib/mcp/hub-leg-state.cjs
    - tests/test-415-context-hub-leg.cjs
  modified:
    - lib/mcp/tools/context.cjs
    - lib/mcp/tool-router.cjs
    - data/mcp-tool-connectors.json
    - data/connector-registry.json
    - data/harness-manifest.json
    - tests/fixtures/384-s7-tools-list-golden.json
    - tests/fixtures/267/wire-snapshot-zod3.json
    - tests/fixtures/267/wire-snapshot-zod4.json
    - tests/test-270-tool-schema-budget.cjs
    - tests/test-374-engine-busy.cjs
    - tests/test-36925-injection.cjs

key-decisions:
  - "415-10: proposed_term_ids lists only the proposed terms that stay in terms after the byte cap, so one char_cap count (terms cut) covers both lists"
  - "415-10: in estimate mode the hub body is nulled but the auto or full decision is made first, so reply_bytes_estimate measures what a real call would send"
  - "415-10: the description now says it never returns raw file contents beyond the generated hub text (the old absolute sentence was no longer true)"
  - "415-10: hub-leg L9 and the L10 meaning check are scoped to the hub field; the cortex leg (Phase 270) returns claim properties by design on the local wire"

patterns-established:
  - "A context_assemble leg added outside getRoomContext appends its own omitted entries in the collector shape and keeps omitted the last _meta key"

requirements-completed: [ROOMHUB-16]

duration: 70min
completed: 2026-12-16
---

# Phase 415 Plan 10: context_assemble hub leg Summary

context_assemble now carries the room hub (AGENTS.md generated body, ONTOLOGY.md outline and kind presence, room terms without meanings, proposed term ids): full once per session, then only a 64-hex fingerprint until the hub or a term status changes. room_bind clears the session map. Every born-wired copy of the description is regenerated.

## Performance

- Duration: about 70 min
- Tasks: 3 (red test, leg plus state module plus bind clear, description plus regeneration)
- Files: 2 created, 11 modified

## Accomplishments

- lib/mcp/hub-leg-state.cjs: an in-process Map keyed by session id, then room directory. A restart loses it (one extra full send).
- context.cjs hubFields: a pure read of the two generated blocks and the concept nodes. No ensureRoomHub, no Brain client, no claim text, no term meaning.
- Fingerprint: sha256 of the AGENTS.md meta fp, the ONTOLOGY.md meta fp and the JSON of every term with its status. A confirm changes it (L5 proven).
- Omitted entries in the collector shape: leg_failed/missing, char_cap/terms (count of terms cut), estimate_only/body.
- Measured sizes on a fresh born room: full hub field 3426 bytes, unchanged hub field 99 bytes; the reply drops from 22104 to 18436 bytes on the repeat call.
- Tool budget (test-270 AFTER, plan 415-10): 77 tools, 39400 desc bytes, 55110 schema bytes, 94510 total, ~23628 approx tokens. Delta against the 412-15 line (94086, measured again at b0cba4143 in a scratch worktree): +243 desc, +181 schema, +424 total bytes, +0.45 percent.

## TDD record

- RED 8f973ce45: the hub-leg test failed (26 failed; the module did not exist and no hub field was returned).
- GREEN 1cf6656ee: 42 passed, 0 failed.

## Task Commits

1. Task 1, red hub-leg test: 8f973ce45 `test(415-10): red legs for the context_assemble hub leg`
2. Tasks 2 and 3, leg, state module, bind clear, description and regenerations: 1cf6656ee `feat(415-10): context_assemble hub leg, full once then fingerprint, born wired`

## Verification

- node tests/test-415-context-hub-leg.cjs: 42 passed, 0 failed.
- node tests/test-36925-rid-binding.cjs: PASS=40 FAIL=0.
- node scripts/build-connector-registry.cjs --check: OK. build-orchestration-projection --check: OK.
- node tests/test-384-s7-mcp-start.cjs parity: ALL PASS. test-267-mcpv2-zod4-contract: PASS=4 FAIL=0. test-270: 5 passed.
- test-367-catchup-mcp: 52 passed, 0 failed (after the commit; AC8 (3) compares the snapshots to HEAD).
- test-367-governed-census: fails only on commit_decision (pre-existing, deferred in 415-08).
- run-all-411: PASSED=43 FAILED=0 KNOWN=2. run-all-415: PASSED=13 FAILED=0 KNOWN=2.
- Other context_assemble tests run green: 270 cross-room fence, 270 no-second-walker, 276 allowed-unverified, 347 context focus, 36925 naming, 371 startup UI, 372 omitted, 374 engine busy, 400.4 cold start and cortex cap, room-first-entry, startup-flows, tr-tripwire.
- grep "four local legs" in the six pinned files: 0 each. No long dashes in hub-leg-state.cjs or context.cjs.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Description sentence "Never returns raw file contents" became false**
- Found during: Task 3
- Issue: the hub leg returns the AGENTS.md generated body, which is file text.
- Fix: the sentence now reads "Never returns raw file contents beyond the generated hub text."
- Commit: 1cf6656ee

**2. [Rule 3 - Blocking] Pre-commit harness-manifest drift**
- Found during: Task 3 commit
- Issue: the regenerated connector registry changed its digest in data/harness-manifest.json; the pre-commit hook refused the commit.
- Fix: node scripts/build-harness-manifest.cjs, staged data/harness-manifest.json.
- Commit: 1cf6656ee

**3. [Rule 1 - Pin moved by this plan] test-374 B9 budget line**
- Issue: B9 pins the exact test-270 budget line.
- Fix: moved to the measured 415-10 line with a dated comment.
- Commit: 1cf6656ee

**4. [Rule 1 - Flake made worse by this plan] test-36925-injection J6**
- Issue: J6 compared two sessions' replies byte for byte after it stripped legTimingsMs, but _meta.reply_bytes also counts the timing digits. The flake was 2 of 5 before (deferred in 415-08); with the hub leg it failed 4 of 4 (diff 4 bytes, only in reply_bytes).
- Fix: strip reply_bytes with the timings and check the two sizes apart, minus the timing width. 3 of 3 runs green.
- Commit: 1cf6656ee

**5. [Test scope] L9 and the L10 meaning check read the hub field, not the whole reply**
- Issue: the cortex leg (legD) returns claim properties by design, so the claim marker was in the reply before this plan.
- Fix: the checks read JSON of reply.hub. This matches T-415-34 (the hub adds no claim text).
- Commit: 8f973ce45

**6. [Test order] L11 binds session B before the reset**
- Issue: the bind of session B runs ensureRoomHub, which after the L5 confirm rewrites ONTOLOGY.md and changes the fingerprint. A second bind check then proves a rebind of B does not clear A.
- Commit: 1cf6656ee

## Known Stubs

None.

## Deferred Issues

- tests/test-198-contract-schema.test.cjs fails on eureka_capability_job_forget schema parse at b0cba4143 too (scratch worktree). Not caused by 415-10.
- tests/test-367-governed-census.cjs commit_decision (already in deferred-items.md).

## Threat Flags

None. The hub leg reads two generated files and concept node names, aliases and statuses. It adds no network path and no write.

## Self-Check: PASSED

- FOUND lib/mcp/hub-leg-state.cjs, tests/test-415-context-hub-leg.cjs
- FOUND commits 8f973ce45, 1cf6656ee

STATUS: DONE
CHANGED: lib/mcp/hub-leg-state.cjs, lib/mcp/tools/context.cjs, lib/mcp/tool-router.cjs, data/mcp-tool-connectors.json, data/connector-registry.json, data/harness-manifest.json, tests/fixtures/384-s7-tools-list-golden.json, tests/fixtures/267/wire-snapshot-zod3.json, tests/fixtures/267/wire-snapshot-zod4.json, tests/test-270-tool-schema-budget.cjs, tests/test-374-engine-busy.cjs, tests/test-36925-injection.cjs, tests/test-415-context-hub-leg.cjs; commits 8f973ce45, 1cf6656ee
VERIFIED: the gates in the Verification section, results as listed
UNVERIFIED: a live stdio session against a real room (no real-room run in this plan); Desktop surfaces
RISKS: a room whose AGENTS.md block alone is near 4096 bytes (many jobs) stays over the cap after all terms are cut; the hub field is then over 4096 bytes with a char_cap entry. The fingerprint map is per process; two MCP processes for one session each send the full hub once.
NEXT: execute 415-11 (Larry, framework-runner and context-engine read the hub first).
