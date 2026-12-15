---
phase: 412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-
plan: 01
subsystem: part8-egress-guard
tags: [part8, guard, activation, job-key, schema, theo]
requires: []
provides:
  - activation(name) and _resetActivationsForTest(path): the one reader of data/part8-activations.json
  - pinnedNestEnums(): user_job_ids, section_kinds, section_for_job (D-01), persona_hats, persona_archetypes (copies)
  - _proveKnownToolShapeWithReason(payload, toolName): fixed codes on the three job-bearing reads
  - exact-schema block (class schema_invalid, fixed code) on recommend_chain, commands_for_problem_type, find_frameworks_for_problem_type
  - recommend_chain optional shape key (proven allow when it validates and has the same problem_type)
  - TYPED_READ_TOOLS.nest_contract row (D-02)
  - tests/fixtures/412/pin-nest-contract.json and tests/fixtures/412/guard-fixtures.cjs for plans 04, 07, 10, 11, 12, 14, 15, 18
affects: [412-04, 412-07, 412-11, 412-12, 412-14, 412-15, 412-18]
tech-stack:
  added: []
  patterns:
    - one module-level cached file reader with a test seam (same idiom as _resetMethodPinForTest)
    - fixed-code verdicts that never echo a key name or a value
key-files:
  created:
    - data/part8-activations.json
    - tests/test-412-guard-schemas.cjs
    - tests/fixtures/412/pin-nest-contract.json
    - tests/fixtures/412/guard-fixtures.cjs
    - .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/reviews/412-01-codex.md
  modified:
    - lib/core/part8-egress-guard.cjs
    - tests/test-361-egress-shapes.cjs
    - tests/test-386-typed-theo-allow-arms.cjs
    - tests/test-c8j-brain-wire.cjs
    - tests/test-c8j-chain-consumer.cjs
decisions:
  - "412-01: the arm dispatcher stays in _proveKnownToolShape (test-361 leg 5 reads its body); both provers share _proveJobBearingRead, so they cannot disagree"
  - "412-01: four existing test legs pinned the old ambiguous or send behaviour that design rule 3 and D-02 change; they were re-pinned to the design, not kept unchanged"
  - "412-01: any key on nest_contract blocks schema_invalid extra_key, so the new row never turns a scanned payload into ambiguous"
  - "412-01: the payload normalizer keeps an own __proto__ key as an own key (Codex B1); this closes a hidden-content path on every tool"
  - "412-01: the exact-schema rule also proves the payload as given (the wire bytes), ahead of the plan 04 raw-payload switch"
metrics:
  duration: 25min
  completed: 2026-12-15
  tasks: 3
  files: 10
requirements-completed: [JOBK-35, JOBK-05, JOBK-28]
---

# Phase 412 Plan 01: Activation reader, pin enums and exact job-bearing schemas Summary

One guard-owned activation reader with both bits committed false, pin enums with the D-01 job-to-section map and the persona enums, and exact schemas with fixed block codes on recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type. The shaped recommend_chain call is now a proven allow.

## What was built

- **data/part8-activations.json**: `{"schema": "mos.part8-activations/3", "job_key_channel": false, "words_leg": false}`.
- **activation(name)**: reads the file once with fs.readFileSync and caches it. The document is accepted only whole: the right schema, exactly 3 keys, and both bits boolean. Anything else gives false for both bits. `MINDRIAN_PART8_FORCE_OFF` (comma list) forces the named bits false. No environment variable can set a bit true. The guard is the one reader (leg A5 walks lib and scripts).
- **Pin enums**: `_loadMethodPinEnums` gains section_kinds, section_for_job (first pinned section in Theo order whose job_id is the job, else `strategy`), persona_hats and persona_archetypes. Missing fields give empty sets (fail closed). `pinnedNestEnums()` returns copies.
- **Exact schemas (step 1a2)**: after the step 1 default-deny scan and before step 1b. On the three job-bearing base names, a payload outside its row blocks with class `schema_invalid` and one code in the order extra_key, problem_type, max_steps, limit, shape. The reason holds only the code. `{}` on these reads now blocks with code problem_type. A non-object payload blocks with code problem_type. The rule proves both the normalized payload and the payload as given.
- **recommend_chain shape key**: proven when `validateShapePacket(shape).ok === true` (lazy `_loadShapePacket`) and `shape.problem_type === problem_type`.
- **nest_contract row**: `{kind: 'handle', required: [], optional: [], fields: {}}`. `{}` allows. Any key blocks with code extra_key.
- **trippedBy**: a schema_invalid block names an existing category (extra_key gives unexpected_key, a range code gives param_out_of_range, shape gives shape_invalid).
- **Pin fixture**: the committed pin plus nest_contract (version 1, the 20 user jobs, section_job_canon with sha256 198cffa8..., plugin_tag v2.0.0-beta.83, ratified false, and the 12 sections in Theo order) and persona_enums (6 hats, 7 archetypes, sorted). A script read these values from the Theo source files at 43fff39d. No value came from memory.

## Commits

| Step | Commit | Message |
|------|--------|---------|
| Task 1 (RED) | 255ad3fd2 | test(412-01): red legs for the activation reader, pin enums and exact job-bearing schemas |
| Tasks 2 and 3 (GREEN) | 9e9400745 | feat(412-01): activation reader, pin enums and exact schemas with fixed codes on job-bearing reads |
| Review RED | a3818b72c | test(412-01): red legs for the Codex review findings B1, M1, M2, M3 |
| Review GREEN | 49a9c82a8 | fix(412-01): close the Codex review findings B1, M1, M2, M3 |
| Review file | b56f3624f | docs(412-01): Codex Goldfish review, round 1 FAIL (B1, M1-M3), round 2 PASS |

Tasks 2 and 3 went into one feat commit, which the plan prefers.

## Codex review (OR-412-6)

- Round 1 on 9e9400745: **FAIL**. B1: inherited fields passed the proof. The normalizer turned an own `__proto__` key into the prototype, so the content was hidden from every rule while JSON.stringify still sent it. M1: a non-object payload stayed ambiguous. M2: the exported allow-list Set could be changed by a caller. M3: a partly malformed activation file could turn on one bit.
- Each finding got a red leg first (R1 to R4). The fix is in 49a9c82a8.
- Round 2 on 49a9c82a8: **PASS**. B1, M1, M2 and M3 are CLOSED. No new Blocker or Major.
- Open minors, accepted: leg S3 copies the normalizer table lookup because brain-client.cjs does not export `_normalizeBrainProblemType`, and the shared helpers do not vary the wire or lexicon options.
- Note: `codex exec review --commit` does not accept a custom prompt in codex-cli 0.177.4. The review ran as `codex exec -s read-only` with the plan prompt and git show.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The prover is not a thin wrapper**
- **Found during:** Task 3
- **Issue:** tests/test-361-egress-shapes.cjs leg 5 reads the body of `function _proveKnownToolShape(payload, toolName) {` and needs the indexOf arms there. If `_proveKnownToolShape` were a thin wrapper, leg 5 would fail.
- **Fix:** the dispatcher stays in `_proveKnownToolShape`. Its three job-bearing arms and `_proveKnownToolShapeWithReason` both call one `_proveJobBearingRead`. The signature and the behaviour that leg S6 asks for are unchanged.
- **Commit:** 9e9400745

**2. [Rule 3 - Blocking] Four existing test legs pinned the old behaviour**
- **Found during:** Task 3
- **Issue:** the plan said these tests stay green with no edit, but they pinned the behaviour that the locked design changes on purpose. The 4 legs: test-361 (a framework payload under recommend_chain must be ambiguous), test-386 TR0 (15 rows), test-c8j-brain-wire leg 3 (an off-enum type is sent) and test-c8j-chain-consumer (an off-enum type gives unknown_problem_type).
- **Fix:** each leg now pins the design (block schema_invalid; 16 rows; zero transport calls). A new chain-consumer leg proves the off-enum block. The grounded:false leg now uses the on-enum type Wicked.
- **Files:** tests/test-361-egress-shapes.cjs, tests/test-386-typed-theo-allow-arms.cjs, tests/test-c8j-brain-wire.cjs, tests/test-c8j-chain-consumer.cjs
- **Commit:** 9e9400745

**3. [Rule 2 - Critical] Any key on nest_contract blocks**
- **Found during:** Task 3
- **Issue:** the new row gave the tool a typed arm, so a non-empty payload went from the generic content verdict to ambiguous. A probe showed "our acme pitch for Dana is confidential" went from block to ambiguous.
- **Fix:** any own key on nest_contract blocks schema_invalid extra_key (leg S5).
- **Commit:** 9e9400745

**4. [Rule 2 - Critical] trippedBy category for schema_invalid**
- **Issue:** without a mapping, the refusal for a schema_invalid block said "a private detail".
- **Fix:** the fixed code now maps to an existing category (leg T1).
- **Commit:** 9e9400745

**5. [Rule 1 - Bug] Own `__proto__` key hidden by the normalizer (Codex B1, every tool)**
- **Issue:** `_normalizePayloadLeaves` assigned `out['__proto__']`, which set the prototype. The key and its content were then hidden from the scan, and `{"__proto__": {...email...}}` allowed as empty_payload on theo_health.
- **Fix:** an own `__proto__` key stays an own enumerable key (Object.defineProperty). Leg R1 covers this.
- **Commit:** 49a9c82a8

**6. pinnedNestEnums returns persona_hats and persona_archetypes too**
- The plan named 3 fields. P2 needs the persona sets, and plan 14 reads them, so the one pin reader returns all 5 (as copies, Codex M2).

## Behaviour changes (designed)

- An off-enum problem_type (for example Trinity, Compass or adoption-capacity) on a job-bearing read now blocks before the wire. Today it was sent with a disclosure. Threat T-412-05 accepts this, and leg S3 proves that every plugin alias output is on the enum.
- `{}` on the three job-bearing reads now blocks with code problem_type. Today it was allow empty_payload.
- The shaped recommend_chain call is allow known_tool_shape. Today it was ambiguous.

## Verification

- tests/test-412-guard-schemas.cjs: 18 of 18 legs pass (A1 to A5, P1, P2, S1 to S6, T1, R1 to R4).
- These suites ran in the foreground with exit 0: test-361-egress-shapes, test-386-typed-theo-allow-arms, lib/core/part8-egress-guard.test.cjs, test-396-bypass-5-theo-tool-arms, test-3692-theo-verdict, part8-egress-guard-hook.test, test-260917-dgf-part8-hook-disposition, test-407-part8, test-408-part8, test-396-compose-envelope, test-36925-theo-ask, test-36925-theo-wiring, test-36925-theo-face, test-411-byte-identity, test-261213-dnf-named-framework-wins, test-c8j-suggest-next-offer, test-369-hook-require-graph, test-386-folder-memory-lazy-timeline, test-qa02-lane-a, test-396-wire-shape, test-396-typed-shape-arm, test-job-key-payload, test-c8j-brain-wire and test-c8j-chain-consumer.
- Class O scan: `runAgentShieldScan().totalFlagged === 0`.
- Plan acceptance: the classify one-liner (extra_key, no job_id in the verdict) exits 0. The committed activation JSON is byte-exact. No other file in lib or scripts names part8-activations.json. `_proveKnownToolShapeWithReason` occurs 5 times. No em or en dash is in any file this plan wrote.
- A broad run of 127 test files that touch the guard or the job-bearing reads was stopped by the host when memory was low, at about test-399. Every failure it found up to that point also fails at the base commit 841dfc432, in a clean worktree. They are listed in deferred-items.md. The files after test-399 in that list were not run in the broad run, except the ones named above.

## Deferred Issues

See `deferred-items.md` in this phase directory. Before this plan, 14 suites failed or skipped at the base commit (test-399 A8 is one of them: its guard pin c26c5f24b was already stale). Plan 412-01 did not fix them.

## Known Stubs

None.

## Threat Flags

None. The plan threat register covers every surface that changed. The normalizer fix narrows the surface (T-412-01).

## TDD Gate Compliance

RED 255ad3fd2 (test), then GREEN 9e9400745 (feat). Review cycle: RED a3818b72c (test), then GREEN 49a9c82a8 (fix). There is no REFACTOR commit.

## Self-Check: PASSED

STATUS: DONE. Plan 412-01 is complete. The Codex review round 2 gave PASS.
CHANGED: lib/core/part8-egress-guard.cjs; data/part8-activations.json (new); tests/test-412-guard-schemas.cjs, tests/fixtures/412/pin-nest-contract.json, tests/fixtures/412/guard-fixtures.cjs (new); 4 existing test legs re-pinned to the design; reviews/412-01-codex.md; deferred-items.md.
VERIFIED: 18 of 18 legs in test-412-guard-schemas; 24 neighbour suites exit 0; Class O scan 0 flagged; plan acceptance one-liners pass; Codex round 2 PASS.
UNVERIFIED: the broad 127-file run stopped at about test-399 (host memory). The files after that point that are not in the neighbour list were not run. No release, no live Theo call.
RISKS: an off-enum problem_type and `{}` on the job-bearing reads now block (designed). The normalizer `__proto__` fix changes the verdict on every tool for payloads that carry that key (it is stricter only). The re-pinned legs in test-361, test-386 and the two c8j files differ from the plan text "no edit".
NEXT: plan 412-04 (step R, 0d, 1e, raw payload) builds on _proveKnownToolShapeWithReason, pinnedNestEnums and activation(). Decide the re-pin of test-399 A8 at the next cut.
