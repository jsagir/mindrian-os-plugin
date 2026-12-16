---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 19
subsystem: part8-job-key-activation-evidence
tags: [evidence-pack, canon-entry-45, theo, part8, jobk-26]
requires: [412-18]
provides: [412-EVIDENCE-PACK.md (unsigned), evidence/live-capture.json, evidence/proofs/*, reviews/412-19-codex.md]
affects: [412-20]
tech-stack:
  added: []
  patterns: [temp activations seam for live capture, completeness check over the pack, Codex owner-proxy review]
key-files:
  created:
    - tests/fixtures/412/capture-live.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/evidence/live-capture.json
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/evidence/proofs/ (E1, E3, E5, E6, E7, E8 supplemental, E9, E10, E11 files)
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-EVIDENCE-PACK.md
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-19-codex.md
  modified:
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-19-PLAN.md
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-20-PLAN.md
decisions:
  - "Release sha is Theo b365daea5fc9bf94624a37a76eb8b61156d45225 (owner ruling 2026-12-16)."
  - "E4 Aura values are owner conceded (owner ruling 2026-12-16, 'concede as bare minimal'); marked 'owner conceded, agent read from docs, 2026-12-16'; residual 2 names the 30-day worst case."
  - "The pack leaves the owner acceptance line and the signature block empty; they are owner words for 412-20."
requirements: [JOBK-26]
metrics:
  completed: 2026-12-16
  tasks: 3
---

# Phase 412 Plan 19: Evidence pack for the entry 45 job key on Theo b365daea Summary

The pack holds E1 to E11 on the release sha b365daea, with a proof and a status for each row. E5, E6, E7, E9 and E10 are PASS. E2 is PASS with a note. E1, E3, E4, E8 and E11 are UNVERIFIED, and the pack lists them under "Open before signature". The residual-risk sentence is the design text, byte for byte, plus a second residual for the Aura query log. The Codex owner-proxy review answered HOLD (E1, E3, E8, E11). Both committed activation bits stay false.

## Tasks

| Task | Name | Commit | Files |
|---|---|---|---|
| 1 | Live capture (E8, E9, E1 post-deploy) and the automated proofs | 4f38dba55, bc857d585, 0de2a29d8, 2f6e7e775 | tests/fixtures/412/capture-live.cjs, evidence/live-capture.json, evidence/proofs/* |
| 2 | Owner reads Render and Aura (E3, E4) | resume signal received 2026-12-16 (no commit of its own) | values recorded in the pack |
| 3 | Evidence pack, completeness check, Codex owner-proxy review | c6b2ecfdb | 412-EVIDENCE-PACK.md, reviews/412-19-codex.md, evidence/proofs/e8-claim-source.cjs, e8-claim-source.json |

## Task 2 owner resume signal (verbatim, 2026-12-16)

Owner ruling 2026-12-16: "concede as bare minimal".

E4 Aura (Theo database, instance 5b8d..., Neo4j 5.27-aura enterprise):
- query log on/off: unavailable: owner conceded; not readable via Cypher (SHOW SETTINGS refused on Aura) and no Aura API credentials on the machine. Neo4j Aura docs: query logs exist on AuraDB Professional and higher, no customer off switch is documented.
- query parameter capture: unavailable: owner conceded; Aura docs read do not state it.
- retention: unavailable as an instance read; Aura docs state query logs available for 30 days (query-log-analyzer page) and downloaded log files deleted after 30 days (download-logs page). Tier itself unconfirmed (console once showed AuraDB Free; on-demand snapshots suggest paid).

Each E4 value is marked "owner conceded, agent read from docs, 2026-12-16" (not "owner read"). E3 values were read by the orchestrator through the Render MCP and the Render REST API with the owner's approval in session (evidence/proofs/e3-render.md); they are not an owner dashboard read.

## Codex verdict

HOLD (reviews/412-19-codex.md). Gaps:
- E1: the post-deploy Render search did not search the section kind `strategy`; the proof does not state that Theo stderr is in the searched log types.
- E3: no owner dashboard read; the `host` request log field and the Theo stderr counts and timings are not written down.
- E8: the claim line has no identified source.
- E11: the served names `mismatch` and `build_unattested` differ from the design names `refused` and `build_not_attested`.
Codex accepted E4 under the owner ruling and passed E7 as amended.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing proof] E8 claim source re-read**
- Found during: Task 3 (Codex HOLD on E8).
- Issue: the captured claim line says "source: source not stated".
- Fix: a read-only method_claims read over 10 generic framework names (no room, no nest, no seam). Result: 8 frameworks served, 272 claims, every anchorLabel `ExternalSource`. The plugin maps only PwsChunk, MethodologyChunk, Chunk and BrainRecord (lib/core/theo-additive-keys.cjs:178-184). So no claim line on the release sha can name an identified source. This is a finding, not a pass. The gap needs a decision (see NEXT).
- Files: evidence/proofs/e8-claim-source.cjs, evidence/proofs/e8-claim-source.json.
- Commit: c6b2ecfdb.

**2. [Rule 1 - Check bug] Completeness check scanned the wrong table**
- The first run read the "Open before signature" rows (which also start with `| E4 |`) as the evidence rows. The check now reads only the "Evidence table" section. Not committed (scratch script).

### Not followed exactly

- Plan acceptance says each E3 and E4 value is "owner read, <date>". E3 is an orchestrator read; E4 is owner conceded and read from docs, as the caller directed. Both are UNVERIFIED in the pack.
- The pre-commit worktree allow-list (worktree-agent-* branch) was not applied. The caller assigned branch work/412-close in worktree MindrianOS-Plugin-412.
- STATE.md, ROADMAP.md and REQUIREMENTS.md were not updated. JOBK-26 is not marked complete: the pack is HOLD and unsigned.

## Known Stubs

None. The empty owner acceptance line and the empty signature block are intentional owner inputs for 412-20.

## Threat Flags

None. The E8 supplemental read sends framework names only (generic methodology handles) through lib/core/brain-client.cjs.

## Self-Check: PASSED

- FOUND: 412-EVIDENCE-PACK.md, reviews/412-19-codex.md, evidence/live-capture.json, evidence/proofs/e8-claim-source.json.
- FOUND commits: 4f38dba55, bc857d585, 0de2a29d8, 2f6e7e775, c6b2ecfdb.

STATUS: PARTIAL
CHANGED: 412-EVIDENCE-PACK.md, reviews/412-19-codex.md, evidence/proofs/e8-claim-source.cjs, evidence/proofs/e8-claim-source.json (c6b2ecfdb); Task 1 commits 4f38dba55, bc857d585, 0de2a29d8, 2f6e7e775; this SUMMARY.
VERIFIED: plan Task 3 verify: no MISSING line, residual-risk count 1, no dash line (PROVEN). Task 1 verify exit 0 (PROVEN). Completeness check: 11 rows with proof and status, every Theo build sha equals the release sha except the 7e28c4ad negative proof, residual sentence byte-equal (PROVEN). `git diff --stat c1e95bf1f -- data/part8-activations.json` prints nothing; both bits false (PROVEN).
UNVERIFIED: E1 post-deploy search for `strategy` and stderr coverage (no Render MCP in this agent). E3 owner confirmation, `host` field, stderr counts and timings. E4 Aura values (owner conceded). E11 served names against the design names.
RISKS: The owner can sign a pack whose Codex verdict is HOLD. Every claim line on the release sha says "source not stated" because Theo serves anchorLabel ExternalSource, which the plugin does not map.
NEXT: Close or concede the 4 HOLD gaps before 412-20: (1) the orchestrator searches the Render logs for `strategy` and states the log types; (2) the orchestrator adds the E3 `host` field and stderr counts, and the owner confirms or concedes E3; (3) a decision on E8: map ExternalSource to words in the plugin and re-capture, or the owner accepts the fallback line; (4) the owner amends E11 to the served names, or Theo renames them.
