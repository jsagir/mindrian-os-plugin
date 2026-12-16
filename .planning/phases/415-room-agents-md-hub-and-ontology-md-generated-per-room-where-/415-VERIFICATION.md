---
phase: 415-room-agents-md-hub-and-ontology-md-generated-per-room-where-
verified: 2026-12-17
verifier: gsd-executor lane (goal check run by the executor, not a separate gsd-verifier agent)
head: 43f71eee5
verdict: GAPS
gaps_kind: owner-held only
---

# Phase 415 Verification

**Verdict: GAPS (owner-held only).** The code goal is met and tested. Two items need a person: the host check of 415-18 Task 3 (ROOMHUB-24 last leg), and the Canon Custodian signature on Appendix D entries 50 and 51 (both DRAFT). No code gap was found.

ROADMAP.md holds no separate success-criteria list for Phase 415. This check reads the phase Goal sentence, splits it into 5 claims, and maps the 24 ROOMHUB ids of 415-01-PLAN.md to the plan SUMMARYs.

## Goal claims

| # | Claim from the Goal | Evidence | Status |
|---|---------------------|----------|--------|
| G1 | Every room carries a generated AGENTS.md and ONTOLOGY.md | 415-05 renderer, 415-06 writer, 415-07 ensureRoomHub, 415-08 birth, room_bind, openRoom and CLI session start hooks; scratch room born at 415-18 holds AGENTS.md, ONTOLOGY.md and CLAUDE.md with first line `@AGENTS.md` | PROVEN |
| G2 | Built deterministically from the room's own records; the owner hand block is never touched | test-415-room-hub-render P1 (same bytes on two calls), W2 (hand note byte-identical across three input changes), W3 to W5 (adopt and quoted sentinels); 26/0 | PROVEN |
| G3 | larry-extended loads the hub first through context_assemble | agents/larry-extended.md line 91 (hub leg is the map); context_assemble hub leg, test-415-context-hub-leg 51/0 (L1 to L14) | PROVEN |
| G4 | The five missing edge types land first | 415-01 (EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO with endpoint rule, REVERSE_SALIENT), Brain ingestion fence, canon Part 4 text and entry 50 | PROVEN in code; entry 50 DRAFT |
| G5 | Biases, assumptions to change and room terms become owner-confirmed room kinds | Bias: 415-12 writer, 415-13 bias_propose, 415-14 card confirm (G1 to G3). Assumptions: 415-15 reader and keep or replace card (A1 to A13). Terms: 415-16 concept records, 415-17 term_batch card (B1 to B13). Agents cannot confirm (K4, T5, T6, B6, B7, A3) | PROVEN in code; entry 51 DRAFT |

## Requirement coverage (ROOMHUB-01 to ROOMHUB-24)

| Ids | Plan | Status |
|-----|------|--------|
| 01 to 04 | 415-01 | complete (SUMMARY) |
| 05, 06 | 415-03 | complete |
| 07, 08, 09 | 415-02 (08 also 415-07, 09 also 415-05) | complete |
| 10 | 415-04 | complete |
| 11 | 415-05 | complete |
| 12 | 415-06 | complete |
| 13 | 415-07 | complete |
| 14 | 415-08 | complete |
| 15 | 415-09 | complete |
| 16 | 415-10 | complete |
| 17 | 415-11 | complete |
| 18 | 415-12 | complete |
| 19 | 415-13 | complete |
| 20 | 415-14 | complete |
| 21 | 415-15 | complete |
| 22 | 415-16 | complete |
| 23 | 415-17 | complete |
| 24 | 415-18 | PARTIAL: GATE_BASE re-pin, roll-up and README done; host check owner-held |

## Section 8 roll-up (design 415, at HEAD 43f71eee5 or the commit named)

| Command | Result |
|---------|--------|
| `bash tests/run-all-415.sh` | exit 0; PASSED 19, FAILED 0, SKIPPED 0, KNOWN 1 |
| `node scripts/build-connector-registry.cjs --check` | exit 0 |
| `node scripts/build-orchestration-projection.cjs --check` | exit 0 |
| `node scripts/check-render-coverage.cjs` | exit 0; 17 covered, 0 gap |
| `node scripts/check-shape-declaration.cjs --check` | exit 0 (advisory WARN lines; none for a 415 surface) |
| `node scripts/doctor.cjs --acceptance` | 24/25; only verify-release-clean-tree (2 dirty tracked files outside this lane: SESSIONS.md, last-cascade.json) |
| `node tests/test-270-tool-schema-budget.cjs` | 5 passed, 0 failed (78 tools) |
| `node tests/test-365-never-do-gate.cjs` | PASS 75, FAIL 0 (GATE_BASE 4b5cddd3c) |
| `node tests/test-400-domain-gate.cjs` | 11 legs passed (G8: 0 deleted gate.cjs lines since c1e496ae8) |
| Manual host check | OWNER-HELD |

## Known pre-existing failures (not caused by phase 415; each checked at a base commit)

- run-all-415 KNOWN 1: tests/test-131-substrate.cjs (exact Set delta legs; signature matched).
- test-367-governed-census: commit_decision not in GOVERNED or PURE_READ (deferred-items 415-08).
- test-374-descriptions D7: tools/list growth over its cap since 415-10 and 415-11 (red at 55ecd8112).
- test-400-job-sentences S7, F1 and test-400-review-lists V1, V2 (red at 55ecd8112).
- test-unknowns-corpus-adapter, test-unknowns-proxy-oracle: fixture confirm of an EvidenceClaim refused by the Phase 181 guard (red at 55ecd8112; deferred-items 415-16).
- README test loop: test-234-dist-bundle, test-369-shared-core, test-384-perf-harness, test-400-review-lists, test-skill-mirrors-tripwire, test-statusline-glyph-isolation (red at 55ecd8112).
- run-all-411: test-3692-theo-verdict failed once under load during 415-13 and passed alone (26/0) at HEAD and at the base.
- Earlier records in deferred-items.md (415-04 to 415-11) stand.

## Owner-held items

1. 415-18 Task 3 host check: in the scratch room `/tmp/claude-1000/s/490686265395/scratchpad/hostcheck/hostcheck-415-2vETDY/rooms/hub-hostcheck`, `/memory` in Claude Code must list the room CLAUDE.md with AGENTS.md imported; one Codex session must name AGENTS.md as an instruction source. Record in 415-18-SUMMARY.md under "Host check".
2. Canon Custodian signature on Appendix D entries 50 and 51 (DRAFT); this lands with 412-20.
3. Push and release: not done (never pushed in this lane).

## Not verified here

- A live Desktop render of the bias, assumption_change and term_batch cards (no live host in this lane).
- Agent run and token counts of the EGM steps (not in the review files).

Addendum 2026-12-17: ROOMHUB-24 host check run headless by the orchestrator (see 415-18-SUMMARY.md Host check): Codex PASS, Claude Code PASS. Remaining gap: Canon Appendix D entries 50 and 51 signature (412-20 lane).
