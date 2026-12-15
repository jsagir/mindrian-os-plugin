# Stage 9 Implementation Readiness: 412-DESIGN.md r5, DetailedRange 218..629

## Style (egm-style)
1 Blocker, 4 Majors, 9 Nits. Dash check clean. All severe findings sit in the counsel brief and the canon text.
- B: "Theo deploys a version only after its checks pass" (lines 435, 459) is false until T7. Make it conditional.
- M: "never passes it on" (458), "proves the job code never gets there" (459) go beyond the recording-driver audit (L9, L11). Scope to the driver boundary plus the post-deploy E1 check.
- M: "Today a request carries the job code or the shape" (462): today no request carries a job code. Say "Under this design".
- M: "Room content ... never go to Theo" (473) must carry the entry 48 exception.
- Nits: librarian "faster" claims speed; "We believe" opinion; "personal names" vs unknown proper names; check order vs "any block wins"; "steps 5 only"; informal A1; L and O numbering gaps; "one page"; split the long canon paragraphs.

## Implementation readiness (egm-implementation-readiness)
NOT READY. 1 Blocker, 10 Majors, 4 Nits.
- B1: callTool has no return contract for local.scope (arrays, null, sentinels; unscoped byte identity; pick-list and tripwire). Pick a separate channel or attach only when jobScope is present.
- M1: where the guard runs inside callTool, and what an unscoped fallback sends (restore args with shape, re-guard).
- M2: "room cannot be read" undefined; buildShapePacket never reports it. Name the predicate (_resolveEgressRoomDir status, STATE.md presence, sources).
- M3: E7 fixture key must be domain: medicine; near-synonyms behaviour stated.
- M4: JOB_FIT_WORDS mixes job_fit (serves_job, none) and statement_fit (strong, partial).
- M5: exact strings missing for FACE_JOB_LINES reasons, JOB_FIT_WORDS, TAG_LEAD_WORDS, BIAS_LINE, tag-miss line.
- M6: bit check location and check order; with the bit off a contentful need on the three tools returns content_set before need_text_inactive.
- M7: room lexicon inputs for non-ask need text (roomDir, roomStatus, lexicon passed when need_text).
- M8: persona enums: no pin keys; Theo vocabulary_snapshot does not serve them (T5 remainder required).
- M9: jobScopeFor inputs for FeyMinto, handles_on_wire new type, suggest_next helper name and signature, goal_job_map source.
- M10: JOBK-12 expects exit 4 on --check; the code returns 1.
- Nits: persona cap 200; JOBK-16 vs 5.9; one file list; 1e trigger, empty pin enum, JOBK-28 grep exclusion.

## Codebase details (egm-codebase-details)
(pending)

## Codex owner proxy
HOLD on 7.1 and 7.2. Earlier Blockers: #1 and #3 closed; #2, #4 and #6 partial; #5 open.
- B1: guard order early exits: operational/auth allows before 0d (G:2547-2564), {} allowed before 1f (G:2618-2620), job/packet_version before typed arms (G:2668-2672). Reserved keys must be refused before every allow.
- B2: proof of the raw object does not bind the wire bytes (classify args B:528, re-serialize per attempt B:627-632). Prove the exact serialized bytes; keep immutable request bytes for retries.
- B3: a cached health result cannot bind the build that serves the next request (rollout, rollback, redirects). Reject redirects; Theo-side admission (refuse nest unless the serving build is attested) or an owner-accepted residual in words.
- B4: clinical exclusion reads domain/industry/sector (brain-shape-packet.cjs:309-318) and defaults unreadable rooms to unknown (:351-364). Use the real key, prove the read, separate unknown from unreadable.
- B5: _hasPrivateMarker includes first-person and possessive markers (G:2121-2127), so the canonical need sentence fails before the edge_rule relaxation. Separate protected private claims from the grammatical exception.
- Majors: room binding for the three non-ask words tools (B:524-533); gate their question fields on direct calls, not by voluntary marking; persona caps 200 not 240 and two free fields; retry provenance must record any scoped attempt; narrow E2 and 7.1 to proven audit coverage; T7 bootstrap is circular.
- Theo: T1-T5 confirmed in code; vocabulary-snapshot does not serve persona enums (T5 incomplete); the two finder questions should be negative driver controls (text stays in Theo).
- Recommendation: keep entry 45 and entry 48 activation separate; entry 45 proceeds alone once its blockers close.

## Codebase details (egm-codebase-details)
NOT READY. 3 Blockers, 9 Majors, 8 Nits.
- B1: _hasPrivateMarker fires on first-person and possessive prose (G:2122-2128), so the example need sentence blocks; PRIVATE_WORD overlaps need_text_confidential.
- B2: buildShapePacket never reports an unreadable room (brain-shape-packet.cjs:344-353); deriveDomainTag reads domain/industry/sector only (:309-319).
- B3: handles_on_wire is a string array read by theo-face.cjs:195-213, :445, brief.cjs:475, next-move.cjs:734; do not turn it into objects.
- Majors: _proveKnownToolShape returns null with no reason; callTool guard placement, unscoped retry and null return; doctor drift ctx never filled; JOBK-12 code; JOB_FIT_WORDS fields; resolveNextMoveCore read is inline (sensors.cjs:386-395) and goal-job nest (:426); anchors carry anchorId and holds_by comment; file boundary; persona cap 200, find_bottlenecks 500.
- Nits: line drift list; reuse SHAPED_QUESTION_CAP; keep theo-face.cjs:370; pair_not_primary; nest_contract extra fields; name test files; 1f vs needTextVerdict bit; handles today are built but not sent.

## Resolution (jsagi-04, CTO call), applied in r6
Delivery split (Codex): 412 activates entry 45 (job route) end to end. The words leg ships inert with its entry 48 text marked pending counsel. The two activations are separate decisions.
1. Guard order (Codex B1): reserved keys (nest, need_text, job, packet_version) are decided before every existing allow (operational, auth, empty payload, packet, generic). Negative tests for each early exit, with zero outbound requests.
2. Bytes (Codex B2, readiness M1, details M2): callTool order is: front check, scope decision, build an immutable plain-data request snapshot, ONE guard run on the exact serialized arguments, then send those bytes. A retry resends the same bytes or, on fallback, restores the original args (shape included), builds a new snapshot and re-runs the guard.
3. Return contract (readiness B1): provenance goes through opts.onScope(prov). The callTool result is unchanged for every caller. Unscoped calls see no difference.
4. Destination (Codex B3): reject redirects on scoped dispatch. Theo lane T12: every nest-taking read refuses a nest unless the serving build is attested (server-side admission per request). Residual risk (a Render rollback to a build older than T12) is written out for the owner to accept in words at sign-off. It is not called solved.
5. Clinical (Codex B4, readiness M2-M3, details B2): send a nest only when _resolveEgressRoomDir().status === 'bound', STATE.md exists and parses, and its domain/industry/sector does not resolve to medicine. Otherwise the call goes unscoped (fail closed). No bound room means unscoped. The fixture uses `domain: medicine`. Near-synonyms are not excluded (vocabulary is canon); a test states this.
6. Need text checks (Codex B5, details B1): for need text, the private-marker check uses PRIVATE_WORD and the confidential phrases only. First-person and possessive grammar is allowed. Each check has one outcome code; the order is fixed in the design.
7. handles_on_wire stays a list of key names (adds 'nest' when sent). A new field nest_provenance holds per-call records. brief.cjs and next-move.cjs are listed. Retry provenance records whether any attempt carried scope (Codex M4).
8. Prover: a new reason-returning prover; the old _proveKnownToolShape keeps its signature as a wrapper (test-361, test-386 unchanged).
9. Doctor drift: class-m fills ctx.theoBuildSha, theoVocabularySha256 and theoCanonSha256 after its theo_health and vocabulary reads.
10. Exact strings for every wording constant are written in the design (CTO decides wording). JOB_FIT_WORDS is keyed on job_fit only.
11. suggest_next: extract readNestSection(roomDir, section) from sensors.cjs:386-395. A goal-job-mapped nest counts as source room.
12. Anchors: project anchorLabel as the source and drop anchorId. Fix the holds_by/held_by comment.
13. Per-row caps: persona_card 200; the others reuse SHAPED_QUESTION_CAP.
14. Persona enums: Theo lane serves them in vocabulary_snapshot (T5 remainder). The pin and guard keys are named.
15. Finder questions are negative driver controls in the Theo audit (their text stays in Theo).
16. Evidence wording is narrowed to proven coverage (E2, 7.1). Counsel brief style fixes (style B and M).
17. T7 bootstrap: push the Theo work to a branch, get one green CI run, the owner flips Render, then fast-forward main. job_key_channel stays false throughout.
18. JOBK-12 expects code 1. One file list (Create/Modify). Test files named. All Nits fixed.

## Stage 9 re-audit (Codex, the one allowed re-audit) on r6
HOLD on 7.1. Closed: B1, B2, B3, B5, M2-M6. Open: B4 (frontmatter presence is checked, parse success is not; key precedence differs from deriveDomainTag), M1 (room inputs for unmarked direct calls of the three non-ask tools). New: NB1 (a caller toJSON() can add a nest after the own-key check), NB2 (scanForContent on a bare string always hits 'unknown' via auditQueryObject, so the need-text scan rejects every string).

## Final resolution (re-audit cap reached; targeted fixes applied in r7 without another review round)
- B4: eligibility needs a strict frontmatter parse (any malformed or skipped line makes the room ineligible) and uses deriveDomainTag's own precedence (first nonempty string).
- M1: callTool passes roomDir, roomStatus and lexicon for find_bottlenecks, find_whitespace and persona_card on every call (by tool name), marked or not.
- NB1: the snapshot is a plain-data deep copy that refuses toJSON, getters and non-plain prototypes. The guard then checks that a nest in the serialized snapshot equals the internally minted scope. A nest in an unscoped snapshot is refused.
- NB2: the need-text content scan wraps the text in the same object shape the existing scan expects (or calls the string-level scanner); JOBK-23 proves the canonical sentence passes and contentful variants block.
- Residual rollback risk: owner acceptance line at activation (unchanged).
These are checked again by the plan checker and by the red tests in execution.
