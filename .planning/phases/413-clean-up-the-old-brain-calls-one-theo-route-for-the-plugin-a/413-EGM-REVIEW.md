---
phase: 413
kind: egm-review
round: r4
target: 413-DESIGN.md r5
design_after: 413-DESIGN.md r6
date: 2026-12-16
reviewers: [egm-design, egm-implementation-readiness, egm-zoom-out]
---

# Phase 413 Goldfish r4: review and resolution

Earlier rounds: egm-review/413-goldfish-r1.md to -r3.md with their resolution files (r1 to r3 took the design from r1 to r4). Round 4 reviewed r5 (r4 plus Section 6.1, the overlap with 412, 414 and 415).

## Reviewer status

| Reviewer | Status | Blockers / Majors / Minors | Verdict |
|---|---|---|---|
| egm-design (DES) | completed, read only, no suites | 0 / 4 / 7 | NOT READY (DES-1 to DES-4) |
| egm-implementation-readiness (IR) | completed, read only, no suites, about 40 spans checked | 0 / 6 / 11 | NOT READY |
| egm-zoom-out (ZO) | completed, read only, no suites | 0 / 1 / 8 + 1 nit | NOT READY (ZO-1) |

Each reviewer got the persona file, its document standard, the design, 413-CONTEXT.md, 413-RESEARCH.md and 413-REPIN-LEDGER.md. None read egm-review/ or another reviewer. All three ran; none is "not run".

## Resolution (every Blocker and Major has one outcome)

| ID | Sev | Finding (short) | Outcome | Where in r6 |
|---|---|---|---|---|
| ZO-1, DES-2 | Major | New disclosure site `lookup` and verdict `allow` change the meaning of the would-be-refusal log; the audit row already logs each lookup; no mechanism for "exactly 1 line" | FIXED (cut). Audit row is the lookup log (OR-413-9); belt writes its normal line when not allow; no new token | C12 Logging bullet; leg R1; Section 10 |
| IR-2 | Major | lookupTerm has no source for the wire verdict | FIXED. `part8_verdict`: `tripped` if `egress_disclosure`, `pass` if success without it, `unknown` on `error` | C12 releaseTerm bullet |
| IR-3 | Major | C1c writer inconsistent for `allow` with the switch true | FIXED by the ZO-1 cut (no allow line) and the log_only rule | C1c |
| DES-1 | Major | Switch true: the hook writes `refused` for a call it let through (false entry 45 record) | FIXED. Hook passes `meta.log_only`; disposition `refused` only for write_blocked, else `proceeded`; callTool unchanged. H1s expects `proceeded` | C1c; legs H1s; W1c ledger row G1c |
| ZO-2 | Minor | Drop the switch-true write and H1s | PARTLY declined: DES-1 needs an honest line in both states; the change is the 8-line log_only rule, H1s stays with `proceeded` | C1c |
| DES-3 | Major | Hook keeps a parent and `--inner` child; 414 excludes the file, so no phase owns the cost | FIXED. One process; brain_write refused by name before any require; host timeout (5 s, fail-open) is the deadline; runParent, innerStall, failureExit, armed, hook-deadline require deleted. Leg H3 | Section 0 item 1; C1b; Section 10 |
| DES-4 | Major | Unattended lookup can stall the basket about 5 min; a failed lookup blocks its word forever | FIXED. LOOKUP_BUDGET_MS 8000 with one AbortController, retryMax 0, stop after the first transport failure; once-per-word counts only `ok` and `empty_valid`. Leg R1d | C12 lookupTerms bullet |
| IR-16 | Minor | same retry defect | FIXED with DES-4 | C12 |
| IR-1 | Major | Hook :313 and :608 call isShimBackedBrainTool, deleted in W1a | FIXED. Both sites switch to isBrainTool in W1a | C1 |
| IR-4 | Major | Leg file has no CLI for wave gates | FIXED. `--wave`, `--pending`, `--expect-w0`, `--strict`; each gate cell names them | Section 4 legs intro; Section 6 table |
| IR-5 | Major | Start gate checks 2 and 3 not checkable (.planning is gitignored; no fixed SESSIONS text) | FIXED. Commands written; check 3 replaced (ZO-9) | 6.1 start gate |
| ZO-9 | Minor | Hard order on 414-07 without a safety reason | FIXED. Disjoint entries; the phase that lands second re-runs the grep on the 4 shared files | 6.1 table and gate |
| IR-6 | Major | R1 has no injection seam | FIXED. R1 uses the existing replay seam MOS_366_THEO_REPLAY; with ZO-1 there is no lookup-side line to count | leg R1 |
| DES-5 | Minor | lib/hmi/part8-egress-gate.cjs becomes dead | FIXED. Deleted in W1c with tests/part8-egress-e2e-smoke.test.cjs, its legs and run-all-196.sh:139 | C1b table; W1c row; Section 7 |
| DES-6 | Minor | 6.1 missed 3 shared files | FIXED. brain-composition-census (412-15), commands/research.md (412-03), arbitration-rule-catalogue.json (414-07; C8 now edits its Part 8 row) | 6.1; C8 |
| DES-7 | Minor | Part 9 claim overstated the confirm check | FIXED as an accepted risk, stated; leg R2b checks the confirm next_step text | C12 Part 9 bullet |
| DES-8 | Minor | Credential refusal kept only by omission | FIXED. Stated; test-386-web-credential-hook in the W1c gate; header keeps web_hook and reader_hook clauses | Section 0 item 4; C1c; gates |
| DES-9 | Minor | Direct Brain connections in 2 dev scripts | FIXED. Named exceptions; grep G4 | Section 1; G4 |
| DES-10 | Minor | No alternatives section | FIXED | Section 10 |
| DES-11, ZO-3 | Minor | W5 wire-call leg pins whatever W0 measures; mod is dev-only | FIXED (cut). W5 and the W0 measurement deleted | Section 0 item 5; legs |
| ZO-4, IR-9 | Minor | choices lines are a new feature; wrong span | FIXED. `say` lines only; cite :89-90, :365-366 | C7 |
| ZO-5, ZO-6 | Minor | Live method_context recordings add a human step; fixture location conflict | FIXED. Built from code, labelled; S1 is the only human action; fixtures permanent under tests/fixtures/413 | legs W1 to W4; Section 6 W0 row; r3 log note |
| ZO-7, IR-8 | Minor | Renames add diff; item shape open | FIXED. Names kept; item shape `{term, section, run_id}` | C12 |
| ZO-8 | Minor | 16 tags of ceremony | FIXED. First and last SHA per group in the SUMMARY | Sections 6 and 8 |
| IR-7 | Minor | basketItemsFor fate | FIXED. Deleted; filing.cjs calls confirmItemsFor | C12 |
| IR-10 | Minor | 4 exports, not 3 | FIXED | C1 |
| IR-11 | Minor | short paths | FIXED. Repo-relative paths in the C12 cell and method-context-reader | C2 table; Section 6 |
| IR-12 | Minor | W3 gate commands | FIXED. test-380-engine-tests.cjs and `claude plugin test ui/mindrian-workspace-mod` | gate commands |
| IR-13 | Minor | C8 open actions | FIXED per line (pinecone-brain items and prose deleted; EXTRA_MATCHERS `[]`; synthetic sample) ; test-391 target = the G2 pattern | C8; W4 row |
| IR-14 | Minor | trifecta title | FIXED | C4 |
| IR-15 | Minor | G2 `./` prefix | FIXED | G2 |
| IR-17 | Minor | measure.cjs :67 cite | FIXED (:9 only) | C8 |
| ZO-10 | Nit | low altitude | No change: spans are working notes refreshed in W0 (Section 4 rule) | none |

## Verdict after resolution

0 Blockers, every Major FIXED. Design r6 is READY FOR PLAN. Execution still waits for Phase 412 to finish (OR-413-4, start gate in 6.1).

Note for the orchestrator: ZO-1 reverses an r3 orchestrator direction ("each lookup writes exactly 1 disclosure line"). OR-413-9 ("the lookup proceeds and logs") is met by the audit row. Revert the cut only if the owner wants allowed lookups in the entry 45 disclosure log.

## Cost record (EGM rule, CLAUDE.md)

| Agent | Tokens | Tool uses | Duration |
|---|---|---|---|
| egm-design | 169,114 | 49 | 264 s |
| egm-implementation-readiness | 139,515 | 56 | 231 s |
| egm-zoom-out | 88,845 | 13 | 89 s |
