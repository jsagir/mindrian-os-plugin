# Phase 412 deferred items

## From plan 412-01 (2026-12-15)

These suites fail at the base commit 841dfc432 (checked in a clean worktree at that commit). Plan 412-01 did not cause them, and plan 412-01 did not fix them.

- tests/test-339-theo-ask-compose.cjs Arm 3a: the brain_ask sentinel now carries `tripped_by`; the key list in the test does not have it.
- tests/test-36925-next-move.cjs X5: the count of formatSuggestedNext( in lib/mcp/tool-router.cjs is 68; the test pins 67.
- tests/test-399-problem-axes.cjs A8: the guard diff against the pin c26c5f24b is not empty at the base commit. Plan 412-01 adds to the guard diff; a re-pin needs a decision on the new base.
- tests/test-205-grill-engine.cjs: the bias-shape brain_ask egress does not clear the guard.
- tests/test-240.1-ctxl-fixture.cjs
- tests/test-252-guard-census.cjs census.1 and census.5b.
- tests/test-260906-fda-known-tool-shapes.cjs: find_connections shape under the find_bottlenecks name is allow generic_question.
- tests/test-261029-qef-hook-timeouts.cjs
- tests/test-369.26-part8.cjs: the canary leg (isCanonicalHandle and the guard agree on every canon name).
- tests/test-3692-closure.cjs: leg WL quick.
- tests/test-3696-holds-by.cjs: H1, H2, H3.
- tests/test-3696-persona-drift.cjs: R1, R2.
- tests/test-386-key-shapes-and-money.cjs: K8.
- tests/test-386-web-credential-hook.cjs: WH4.
- tests/test-354-theo-live-contract.cjs and tests/test-364-live-smoke.cjs exit 77 (live network legs, skipped).

## From plan 412-02 (2026-12-15)

These suites fail at 0b1598c6d (the commit before the 412-02 green step; checked in a clean worktree) with the same failure lines as after 412-02. Plan 412-02 did not cause them and did not fix them.

- tests/test-158-reach-orchestrator-pure.cjs
- tests/test-221-envelopes.cjs
- tests/test-247-brain-client-403.cjs
- tests/test-354-framework-command-ledger.cjs
- tests/test-358-b2-part8.cjs
- tests/test-365-never-do-gate.cjs
- tests/test-3692-w1-closure.cjs
- tests/test-check-render-coverage.cjs
- tests/test-connector-part8-boundary.cjs
- tests/test-connector-tier-d-hooks.cjs
- tests/test-l8g-theo-bare.cjs
- tests/test-new-surface-generator.cjs
- tests/test-reader-184.cjs

Open item, not a failure: the act outputs of lib/mcp/tool-router.cjs still show "**Confidence:** NN%" for a local recommendation (local heuristic, routing table). Plan 412-02 removed only the Theo number (_blendConfidence, design 5.9). Whether Part 12 also removes the local number is an owner or planner choice.

## From plan 412-04 (2026-12-15)

A sweep of 288 test files that load the guard or brain-client ran after the 412-04 feat commit. 31 files fail. Each one also fails at 954b8e79c (the commit before 412-04), in a clean worktree. Plan 412-04 did not cause them and did not fix them.

- 29 files show the same failure lines at 954b8e79c and after 412-04. 27 of them are in the lists above.
- Two files are new to this list. They fail with the same lines at 954b8e79c: lib/core/llm-name-suggester.test.cjs (tests 5, 7, 8: the HAIKU_MODEL_ID pin and suggestRoomName) and lib/core/research-corpus.test.cjs.
- tests/test-369.26-part8.cjs and tests/test-3692-closure.cjs time out at 120 s on both sides, so the failure lines differ only by where the run was cut.
- tests/test-3696-persona-drift.cjs R2 fails in the main tree and not in the clean worktree. The cause is the untracked file .planning/research/cool-ui-style-reference.md, which only the main tree has. The guard change does not touch it.

## From plan 412-05 (2026-12-15)

Base commit c53f2de66 (HEAD before plan 412-05). Each item below shows the same failure lines in a clean worktree at c53f2de66. Plan 412-05 did not cause them and did not fix them.

- tests/test-339-theo-ask-compose.cjs leg 7 (Arm 3a, an egress_blocked sentinel through ask()). In run-all-411 this neighbour is now FAILED, not KNOWN, because the recorded signature 'tripped_by' is no longer in its output. After 412-02 it was KNOWN. The q02 log-only change (the egress_blocked sentinel no longer returns by default) is the likely cause; the run-all-411 KNOWN signature needs a re-pin by the owner of that runner. run-all-411 is PASSED=41 FAILED=1 KNOWN=1 at HEAD for this reason only.
- tests/test-261006-0hl-close-loop-cli.cjs leg A (node and edge counts of a first close).
- tests/test-259-brain-call-errorkind.cjs leg 2 (a closed port classifies as hard_error).

## From plan 412-06 (2026-12-15)

- Open item for the owner (Codex 412-06 B1, UNRESOLVED): the words ", one source" (SOURCE_WORDS.single_row, lib/core/theo-method-context.cjs, from phase 409) come from a bias row_count of 1. Codex reads them as a count in Larry's words (design rule 8). Theo's own recipe-offer@2 turn1 say line carries the same words, and JOBK-19 says that line word for word. A fix needs one ruling for both surfaces. Plan 412-06 did not change these words.
- Two wordings now exist on a recipe offer: Theo's recipe-offer@2 lines (wording w-2026-12-13-compact) have no how part and no claim line; the local composer has both (OR-412-7). When Theo sends a valid offer, Larry says Theo's lines. A Theo-side wording update would align them.
- No new failing suite. tests/test-252-guard-census.cjs census.1 and census.5b fail as recorded under plan 412-01.

## From plan 412-09 (2026-12-15)

- Theo side, open item (not a plugin failure): orchestrator decision 1 removed ", one source" (row_count) from MindrianOS's own local wording. Theo's recipe-offer@2 turn say lines (wording w-2026-12-13-compact, fixture tests/fixtures/409-theo-readers/method_recipe.decision-audit.offer-v2.json) still carry ", one source". The plugin says those lines word for word (rule 10), so the words reach Larry until the Theo side changes its offer wording. tests/test-tr-offer-read.cjs pins this split.
- Eight SKILL-reading suites fail at f4f017061 (the base of 412-09) and after 412-09 with the same failure lines (line numbers and name counts aside): test-143.2-doctrine-presence (20 level-2 headings, 19 expected), test-298-contract-parity (dirty working tree), test-356-larry-contract, test-367-prose, test-3696-operation-doctrine, test-3696-persona-drift (R1 method_view, R2 local file), test-400-job-sentence-lib (L6, W5), test-mux-card-before-answer (S3). Plan 412-09 did not cause them and did not fix them.
- tests/test-36925-next-move.cjs X5 (formatSuggestedNext count 68, pin 67) stays as recorded under 412-01; 412-09 removed no call site.
- tests/test-3692-theo-verdict.cjs failed once inside run-all-411 (V2b, disclosure lines) and passed on the next two runs. It is load-dependent, as V6 is; not a regression.

## From plan 412-10 (2026-12-15)

- The class-m sweep (every tests/*.cjs that names class-m-brain-smoke or theo-method-pin) has 2 failures. Each shows the same failure lines in a clean worktree at 49697bdc9 (the red commit, no code change): tests/test-252-guard-census.cjs census.1 and census.5b (recorded under 412-01) and tests/test-l8g-theo-bare.cjs A4 (recorded under 412-02). Plan 412-10 did not cause them and did not fix them.
- Open, not a failure: the committed data/theo-method-pin.json has no nest_contract until plan 18. On a live run, theo-method-pin-live warns "canon sha not pinned" and section-job-canon-drift reports "not comparable (no pinned sections)". Both are true until plan 18 writes the pin.

## From plan 412-12 (2026-12-16)

Pre-existing failures. Each one shows the same failing arms in a clean worktree at 61ca761c5 (the commit before plan 412-12). Plan 412-12 did not cause them and did not fix them.

- tests/test-36925-brief-wiring.cjs BW2, BW3, BW4, BW5: the on-stop hook passes its 3000 ms budget on this machine (15 s at HEAD, 39 s at the base), so the settling stop does not finish. The base run also timed out at 280 s.
- tests/test-brain-md-tier-rise.cjs NAV-02 "with BRAIN.md present, brain_md_tier_mode rises above tier_0".
- tests/test-36925-next-move.cjs X5 (recorded under 412-01).
- Load-dependent, pass when run alone: tests/test-36925-injection.cjs J6 and tests/test-36925-practical.cjs P2 and P6 failed only inside the parallel test-36925 sweep; tests/test-3692-theo-verdict.cjs V6 (p95 timing, recorded under 412-09).

## 412 sweep at plan 16

From plan 412-11 (2026-12-16). Codex round 1 (the only round, owner direction 2026-12-16) found 0 Blockers. Plan 412-11 did not fix the 3 Majors and 2 Minors below. Full text: reviews/412-11-codex.md. Line numbers are at 738f6fae1.

- Major M1 (lib/core/brain-client.cjs:725-726, 1100, 4251-4252): a getter on opts.jobScope or opts.onScope that throws can reject callTool or recommendChain with 0 fetches. _wantsScope reads opts.jobScope in a try; callTool reads it again outside the try; recommendChain reads both without a try. Fix: read each optional property once in a try, and go on unscoped when the read fails; add 2 regression legs.
- Major M2 (lib/core/brain-client.cjs:1211-1215): the scoped redirect handler awaits toolRes.arrayBuffer() before the fallback. A 3xx whose body stalls delays the unscoped attempt up to the request timeout (20 s by default). Fix: cancel the body (toolRes.body.cancel()) and do not await it; extend D13 with a 307 that sends headers at once and delays the body.
- Major M3 (tests/test-412-calltool-scoped.cjs:532-537, 698-701, 725-745; tests/test-412-destination.cjs:533, 561; tests/test-412-clinical-off.cjs:233, 268, 273): the E6 wire scan (S10) checks a file-local list only. It does not check the scoped body of S12 or the scoped bodies of the destination and clinical suites. Fix: put the classify and auditQueryObject assertion in a shared recording helper that every suite uses.
- Minor M4 (tests/test-412-calltool-scoped.cjs:590-617): S8 checks selected prov strings only. Fix: use distinct canary values and check every callback-only field on every recorded attempt, the fallback attempt included.
- Minor M5 (lib/core/brain-client.cjs:4235-4238): the recommendChain docblock names only opts.shape. Fix: document opts.jobScope and opts.onScope.

From plan 412-12 (2026-12-16). Codex round 1 (the only round) found 0 Blockers. Plan 412-12 did not fix the 1 Major and 2 Minors below. Full text: reviews/412-12-codex.md. Line numbers are at 367e0a6b0.

- Major M6 (lib/core/feyminto/theo-ask.cjs:459, lib/core/feyminto/theo-face.cjs:248): the nest_provenance record of a ranked step is kept when the scoped answer is null, a transport failure or a refusal (tier_denied, timeout). The prov can hold scoped_final true and reason null, so the face says the sent line ("put the methods that serve it first") though no scoped answer was kept. Fix: in askTheoForNest, give the record a reason such as no_answer (or skip the sent rule) when res is null or isRefusal(res); in faceJobLine, require a kept answer for the sent line; add a leg with a 403 and a null on both ranked reads.
- Minor M7 (lib/core/feyminto/theo-face.cjs:252, lib/core/brain-client.cjs:1215): the callTool reason scoped_redirect has no FACE_JOB_LINES key, so the face prints no job line for it. Fix: map scoped_redirect to destination_unverified (or add a key through theo-additive-keys.cjs with an owner-approved text).
- Minor M8 (lib/core/feyminto/theo-face.cjs:392): the why-it-fits job clause "; this nest's job is <job_id>" stays (kept so the unchanged leg F5 of test-36925-theo-face still names the job). Design 5.8 says the clause is replaced. Fix: drop the clause and change F5 in the same commit, or record the clause as a deliberate local display.

From plan 412-13 (2026-12-16). Codex round 1 (the only round) found 7 Blockers and 2 Majors. Plan 412-13 fixed B1 (R9 half), B2, B6 and B7 in its own draft text (commits 0e9b10ae9, a487cf6ec). The items below stay open. Full text: reviews/412-13-codex.md.

- Major M9 (code gap, lib/core/part8-egress-guard.cjs about 2938 to 2977): the words-leg sentence check has no medicine-domain check and does not call roomEligibility; design 7.2 says only a room that is not in the medicine domain can use the channel. The job route has the check (lib/core/brain-client.cjs 777 to 785). words_leg is off. Fix before counsel activation, or the owner drops the design sentence.
- Major M10 (Theo side): the storage audit does not exercise find_bottlenecks or find_whitespace; only Theo unit tests show local ranking. Entry 48 Known processing and the counsel brief say "its audit shows". Fix: add both finders to the audit, or name the unit tests in the text.
- Major M11 (tests/test-412-canon-text.cjs): X7 and X8 check wording and two constants, not the runtime claims. The runtime claims are proven by the 412-04 to 412-12 suites; a cross-reference leg is optional.
- Owner wording at the plan 20 reading (design text, not rewritten by plan 13; NEEDS_HUMAN): B1 "each on its own" in entry 48 (the guard stops at the first failed check); B3 "the mark never goes on the wire" and "no other free value rides with the sentence" (a need_text argument that the AI model writes is sent under RUNTIME_BLOCKS false); B4 "written down in the Phase 412 evidence pack" (true only after plan 19); B5 in the brief "one HTTPS request" and "a random ticket number that changes for every request" (a session initialize can come first; a retry reuses the minted request_id; the install header can be absent).

From plan 412-14 (2026-12-16). Codex round 1 (the only round) found 0 Blockers. Plan 412-14 did not fix the 1 Major and 2 Minors below. Full text: reviews/412-14-codex.md. Line numbers are at 7d1049a2e.

- Major M12 (lib/core/brain-client.cjs:1050, 1164, 1203): a direct callTool(tool, args, {need_text: true}) sends every field the caller passed. callTool('persona_card', {hat, question, name, surname, shape}, {need_text: true}) put all 5 fields on the wire (the guard logs need_text_with_shape or schema_invalid extra_key and the call goes on, RUNTIME_BLOCKS false). needTextCall applies the 4.6 copy rules; a direct marked call does not. No production caller marks a need in 412 (NS1). Fix: apply the 4.6 field copy rules to a marked call inside callTool (drop the fields, log them), with no new refusal; add a leg.
- Minor M13 (tests/test-412-clinical-off.cjs K11): K11 covers a marked need only from a domain medicine room. Fix: add the no-frontmatter, malformed and domain "" with industry medicine rooms to K11, under both switch settings.
- Minor M14 (tests/test-412-words-callers.cjs WC1, WC3, WC4, WC5): the disclosure legs check that a line exists, not the count or the site. Fix: assert the count and the site (calltool or ask_gate) of each would-be refusal.

Carries closed or moved by plan 412-14:
- 412-07 NEXT, roomDir: callTool already passed the room inputs for find_bottlenecks, find_whitespace and persona_card since plan 08 (_ROOM_INPUT_TOOLS); plan 14 adds them for every need_text call. Closed.
- 412-07 NEXT, paste cut: needTextCall and ask(question, {need_text: true}) cut pasted spans before the wire (leg WC6). The shim sender ships only in the activation commit (design 5.11) and must call ask() with need_text, which cuts. Closed for 412.
- 412-13 M9 (no medicine-domain check in the words-leg sentence check): still open in the guard, but every plugin need sender now runs roomEligibility first (need_text_clinical, leg K11). A model call straight to a Theo connector goes through the hook (step R and step 1f), which has no medicine check. Keep M9 open for the sweep.

Pre-existing failures seen in the plan 13 targeted sweep. Each failed with the same lines before the first plan 13 edit (baseline run at 2fbfcf65e). Plan 412-13 did not cause them and did not fix them.

- tests/test-canon-crossref-completeness.cjs: expects a "### Part 9 (proposed)" heading and a canon without Part 9 (Phase 108 era legs).
- tests/test-canon-entry-42-card-answer-confirm-floor.cjs: fails after "Appendix D entry 42 heading is present" (the entry 42 slice legs).
- tests/test-252-guard-census.cjs census.1 and census.5b (recorded under plan 412-01).

## Plan 412-20 (2026-12-17)

Pre-existing failures after main (413, 414, 415) was merged into work/412-close. Each fails the same way with job_key_channel forced off, and on the main tree itself. Plan 412-20 did not cause them and did not fix them.

- tests/test-374-descriptions.cjs D7 (inside run-all-366): tools/list net growth 12146 bytes is above the 11555 cap. Same on main.
- tests/test-408-doors.cjs D3-6 (inside run-all-408): the confirmNode and promoteNodeStatus call sites in lib/ differ from the pinned map (T22). Same on main.
- tests/test-369-gate-mirror-shell.cjs (inside run-all-408): failed once in a full run, passed in 3 single runs (bit on and bit off). Flaky, not bit related.
