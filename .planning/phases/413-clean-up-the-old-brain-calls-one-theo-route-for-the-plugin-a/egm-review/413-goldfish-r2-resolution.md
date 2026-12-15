---
phase: 413
kind: egm-resolution
round: r2
design_after: 413-DESIGN.md r3
date: 2026-12-15
---

# Phase 413 Goldfish r2: resolution

All 4 reviewers ran. Each Blocker and Major has one outcome: FIXED (where in r3), MOOT (the code it is about is deleted), CONTESTED (file:line) or NEEDS_HUMAN. Orchestrator direction applied: delete the whole release path (OR-413-5, OR-413-9); the thin hook is classify, 1 line, exit 0, exit 2 only for brain_write.

## Blockers

| ID | Outcome | Where / evidence |
|---|---|---|
| B1 basket path, `_minted`, MOS_366_LIVE, CLI door | FIXED by deletion | C12 detail deletes offerItemsFor, mintReleaseGate, `_minted`, releaseTerm, answerRelease, transportFromEnv (with MOS_366_LIVE and the replay seam), basketItemsFor and the CLI `canon-release` verb; basketWithCanon returns confirm items only (sync). Legs R1 to R3. Caller impact: no default install sent a room word through this path, because transportFromEnv refuses unless MOS_366_LIVE=1 or a replay file is set (canon-release.cjs:557-578), and no command, skill or agent names either variable (grep). The only producer of proposed translations goes; existing proposed rows still confirm. Optional new feature: Section 10 |
| B2 thin hook not buildable | FIXED | C1b detail: one rule; exit 2 only for `__brain_write` with the existing text (hook :584); `decide()` writes the line, its refuse flag is ignored; guard-unavailable and deadline paths log and exit 0 except brain_write. H1 drops the require-cache clause; the minimum module set is listed (the guard's brain-client require at guard :48-56 is accepted). H2 asserts the write text. test-261215-q02 H10 and H12 keep |

## Majors

| ID | Outcome | Where / evidence |
|---|---|---|
| M1 unbounded basket egress | MOOT | the basket makes no Theo call after C12 (leg R1: 0 normalize calls) |
| M2 releaseTerm checks, grant_id, unattended proposeRow | MOOT | releaseTerm and its proposeRow call are deleted; the room egress policy file is not touched |
| M3 intent and perspective helpers, N1 pass condition | FIXED | currentIntent, the perspective filter, buildEnvelope and auditRecord are deleted with the path; guard helpers `_releaseIntentVocabulary` and `_releasePerspectiveIds` deleted. N1 pass condition: the call is sent and at most 1 disclosure line is written, any verdict |
| M4 missing hook-running suites | FIXED | Section 4: grep extended with part8-egress-guard-hook, PART8_FORCE_BRAIN_AVAILABLE, operational_tool, auth_tool, smartSearch and the release names (108 files today); named W1 rows for test-261215-q02 H1 to H3, H5, H6, test-412-guard-words G1b, test-386-sprouts-required-outcome, 412-04 N3 hook-scope legs; T-412-13 retired by OR-413-3 and OR-413-7 |
| M5 runners break on deleted tests | FIXED | C12 detail lists run-all-366.sh:115-117, run-all-3692.sh:147, run-all-411.sh:55, :94-95 with delete or keep |
| M6 re-pins not in waves | FIXED | 413-REPIN-LEDGER.md (phase folder) carries a wave per row; rule: a re-pin lands in the commit of its change row; W1 to W4 named rows |
| M7 hook dead helpers, label change | FIXED | C1b keep/delete table covers every helper and constant the reviewer named; isProvablyEmptyPayload kept; Section 0 item 6 states the paste label change for the entry 45 record (wire unchanged, brain-client.cjs:1479-1495) |
| M8 C4 spans | FIXED | C4: rs-brain-substrate.cjs:254-255 and :268-271 only; Test 8 :327-344 |
| M9 G1/G2 not exact | FIXED | G2 and G3 in fenced blocks with the current output recorded (24 files for G2, all change targets except the kept doctor file; 2 call lines for G3); C8 extended to references/brain/*, tools/401/measure.cjs:67, scripts/part8-real-calls-extract.cjs:14; two lib/memory fixtures excluded by name with a reason; dist/zed regenerated in C9; G1 dropped in favour of test-391 |
| M10 C7 strings, signature, cost | FIXED | C7: show `method_context.say` for every status plus choices, one failed string; `planFor(kind, facts, lookup)`; missed sites added (README.md:99, types.ts:34, :68-69, lookup.ts:83, help-model.ts:19, think-help.test.tsx:77-98); cost stated (Section 0 item 5) and measured by W5 |
| M11 face "sent" text | FIXED | C6: the chapter-search call is an Attempt for deliveryOf (sent.ts:89); sent.ts added; leg F2e |

## Minors

| ID | Outcome |
|---|---|
| m1 | FIXED: words off keeps the HANDLE_QUERIES check; brain_search field note drops "generic methodology language" (C5) |
| m2 | FIXED: Section 8 revert groups |
| m3 | FIXED: Section 0 item 1, up to 3 lines |
| m4 | FIXED: C6 cites sanitizeNoted and wordsForNoted (advice.ts:191-236) |
| m5 | FIXED or MOOT: guard exports :3359-3361 and comments added; stale cites in verdicts.ts:53, room-readiness-gate.cjs:11, gate-ledger.cjs:58 added; termOfferable deleted, so no reuse needed |
| m6 | FIXED: C1 exports :477-481, span to :301; C1 comment :2969-2974 |
| m7 | FIXED: W0 refresh (normalizeFrameworkName now at brain-client.cjs:3077) |
| m8 | FIXED: L1 deleted |
| m9 | FIXED: G1 and H3 dropped; test-391 retargeted |
| m10 | FIXED: ledger in the phase folder; no T1 fixture files; Section 7 has test lines and file counts |
| m11 | FIXED: header cut named; estimate restated (749 to about 230, GUESS) |
| m12 | CONTESTED in part: C4 stays, because none of 412-05, 08, 11, 14 names search or smartSearch (grep of the 4 plans) and C4 is pure deletion; T1 shrunk as suggested |

## Recount (Section 7)

- Source: about 2,100 lines out, about 85 in (GUESS for the hook and canon-release.cjs).
- Tests: about 1,110 out (780 measured in 3 deleted files), about 300 in.
- Files: 5 removed, 4 added, net minus 1.

## Still not verified

- Live brain_search reply (S1 fixture, W0).
- Wire calls per workspace lookup (W5).
- Whether a reader of the deleted canon-release names exists outside lib/ and scripts/ (W0 grep is a stop condition).
- No suite was run.
