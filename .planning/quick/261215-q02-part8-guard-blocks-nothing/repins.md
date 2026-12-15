# Re-pin ledger, quick 261215-q02

| file | leg | old assertion | new assertion |
|------|-----|---------------|---------------|
| tests/part8-egress-guard-hook.test.cjs | room content blocked (369.2 CODE-07): hook exit 2 with stderr | hook status 2 and stderr text | hook status 0, no Part 8 text (classify block room_content is asserted above) |
| tests/part8-egress-guard-hook.test.cjs | room content blocked (369.2 CODE-07): canary hook exit 2 | hook status 2 | hook status 0, no Part 8 text (classify block identifier asserted above) |
| tests/part8-egress-guard-hook.test.cjs | PB8-04: CONTENT-SET on a Brain tool | status 2 and Part 8 stderr | status 0, no Part 8 text; classify verdict block |
| tests/part8-egress-guard-hook.test.cjs | T3: foreign Brain-shaped server scrutinized | status 2 and Part 8 stderr | status 0, no Part 8 text; classify verdict block |
| tests/part8-egress-guard-hook.test.cjs | PB8-07: unproven packet with Brain available | status 2 and stderr text | status 0, no card; classify verdict ambiguous |
| tests/part8-egress-guard-hook.test.cjs | 412-04: a packet on brain_ask | status 2 (Brain available 1 and 0) | status 0, no Part 8 text; classify verdict block |
| tests/test-260917-dgf-part8-hook-disposition.cjs | room content blocked (369.2 CODE-07): hook exit 2 with stderr | hook status 2 and stderr text | hook status 0, no Part 8 text (classify block room_content asserted in the same leg) |
| tests/test-260917-dgf-part8-hook-disposition.cjs | room content blocked (369.2 CODE-07): canary hook exit 2 | hook status 2 | hook status 0, no Part 8 text (classify block identifier asserted in the same leg) |
| tests/test-260917-dgf-part8-hook-disposition.cjs | B: content-carrying payload on a trusted scope | status 2 and Part 8 stderr | status 0, no Part 8 text; classify verdict block |
| tests/test-260917-dgf-part8-hook-disposition.cjs | C-block: room content on an untrusted key | status 2 and stderr text | status 0, no Part 8 text; classify verdict not allow |
| tests/test-260917-dgf-part8-hook-disposition.cjs | C: ambiguous packet on an untrusted key | status 2 and stderr text | status 0, no Part 8 text; classify verdict not allow |
| tests/test-260917-dgf-part8-hook-disposition.cjs | D: unproven packet on a trusted scope | status 2 | status 0, no Part 8 text; classify verdict not allow |
| tests/test-260917-dgf-part8-hook-disposition.cjs | G: ambiguous packet on the direct connector | status 2 and stderr text | status 0, no Part 8 text; classify verdict not allow |
| tests/test-260917-dgf-part8-hook-disposition.cjs | G-unknown: unknown-class payload on the direct connector | status 2 | status 0, no Part 8 text; classify verdict not allow |
| tests/test-260917-dgf-part8-hook-disposition.cjs | G-block: room content on the direct connector | status 2 | status 0, no Part 8 text; classify verdict not allow |
| tests/test-245-egress-contentless.cjs | room content blocked (369.2 CODE-07): hook exit 2 with stderr | hook status 2 and stderr text | hook status 0, no Part 8 text (classify block room_content asserted in the same leg) |
| tests/test-245-egress-contentless.cjs | room content blocked (369.2 CODE-07): canary hook exit 2 | hook status 2 | hook status 0, no Part 8 text (classify block identifier asserted in the same leg) |
| tests/test-245-egress-contentless.cjs | HOOK B: content-carrying Brain payload | status 2 and gate text on stderr | status 0, no Part 8 text; classify verdict block |
| tests/test-246-census-guard.cjs | room content blocked (369.2 CODE-07): hook exit 2 with stderr | hook status 2 and stderr text | hook status 0, no Part 8 text (classify block room_content asserted in the same leg) |
| tests/test-246-census-guard.cjs | room content blocked (369.2 CODE-07): canary hook exit 2 | hook status 2 | hook status 0, no Part 8 text (classify block identifier asserted in the same leg) |
| tests/test-260906-gr1-brain-shaped-tool-gate.cjs | GROUP 1: mcp__theo__brain_ask CONTENT-SET now blocks | status 2 and Part 8 stderr | status 0, no Part 8 text, 1 disclosure line "hook brain_ask block content_set" |
| tests/test-260906-gr1-brain-shaped-tool-gate.cjs | GROUP 2: <trusted tool> CONTENT-SET still blocks (2 legs: brain_query plugin scope, brain_ask project scope) | status 2 and Part 8 stderr | status 0, no Part 8 text, 1 disclosure line with verdict block |
| tests/test-260906-gr1-brain-shaped-tool-gate.cjs | GROUP 2: mcp__mindrian-brain__find_connections still reaches classify() | status 2 | status 0 and 1 disclosure line "hook find_connections" (proves classify ran) |
| tests/test-261118-vbv-hook-telemetry-queue.cjs | expectedExit() used by Q1, Q2, Q5 cap, Q6, Q7 (log-only, 261215-q02 in the helper comment) | block gives exit 2 | every verdict gives exit 0 except class write_blocked (2); queued verdict still equals classify() |
| tests/test-261118-vbv-hook-telemetry-queue.cjs | Q1 hot path: the two inputs | exit codes [0, 2] | exit codes [0, 0]; queued verdict still equals classify() (block for the room word) |
| tests/test-261118-vbv-hook-telemetry-queue.cjs | Q2 module load: hook exit per input | exit 0 for the plain question, 2 for the room word | exit 0 for both |
| tests/test-389-hook-unwire.cjs | the first-install router group stays in UserPromptSubmit and exactly three commands carry onFailure block | exactly 3 commands carry onFailure block | 0 commands carry onFailure block |
| tests/test-391-hooks-contract.cjs | H5 exactly three hooks have onFailure (the 3 guards, value block) | exactly the 3 guard hooks carry onFailure block | no hook carries onFailure block |
| tests/test-391-hooks-contract.cjs | H5 mutation: onFailure on an observer hook flagged | rule flags onFailure on a non-guard hook | rule flags onFailure block on any hook (same fixture still flagged) |
| tests/test-391-hooks-contract.cjs | H5 mutation: egress guard without onFailure flagged | rule flags a guard without onFailure | rule flags the 2 guards in the same fixture that keep onFailure block |
| tests/test-391-hooks-contract.cjs | H5 mutation: web credential guard without onFailure flagged | rule flags a guard without onFailure | rule flags the 2 guards in the same fixture that keep onFailure block |
| tests/test-391-hooks-contract.cjs | H5 mutation: reader search guard without onFailure flagged | rule flags a guard without onFailure | rule flags the 2 guards in the same fixture that keep onFailure block |
| tests/test-391-hooks-contract.cjs | H5 mutation: guard with onFailure warn flagged | rule flags onFailure warn on a guard | rule flags the 2 guards in the same fixture that keep onFailure block |
| tests/test-40021-reader-search-hook.cjs | H7. hooks.json wires the reader search hook | onFailure block | no onFailure key |
| tests/test-400-3-guard-deadline.cjs | G8 hooks.json timeouts and onFailure of the 2 deadline hooks | both keep onFailure block | neither carries an onFailure key; timeouts unchanged |
| tests/test-391-hooks-contract.cjs | H7 the test can fail | ruleH5 rejects an empty hooks object | ruleH5 rejects a guard entry with onFailure block |
| tests/test-261118-x1g-multilingual-typed-proof.cjs | H1 the hook allows ru and ko generic questions and blocks ru with an email | ru with an email: exit 2 | exit 0 and 1 new disclosure line "hook brain_ask block" |
| tests/test-3692-guard-survey-gate.cjs | H CLI hook agrees with classify (X2 and the room term) | X2 and room term hook exit 2 | exit 0 and 1 new disclosure line with verdict block each |
| tests/test-3692-lexicon-generic-entries.cjs | L7: the CLI hook agrees with classify (person question, X2) | hook exit 2 | exit 0 and 1 new disclosure line with verdict block each |
| tests/test-part8-name-class-methodology-names.cjs | C3: the CLI hook refuses a human name in an edge | exit 2, stderr names sprouts_required | exit 0, 1 new disclosure line with the outcome, no token in the line |
| tests/test-400-3-lexicon-cache.cjs | L12 a fresh cache and a bound session | exit 2 and stderr holds room_content | exit 0 and the new disclosure line holds room_content |
| tests/test-400-3-lexicon-cache.cjs | L13 room.db chmod 000 with a fresh cache | exit 2 and stderr holds room_check_unavailable | exit 0 and the new disclosure line holds room_check_unavailable |
| tests/test-395-egress-body.cjs | E12: 3 sentences | exit 2, stderr names sprouts_required | exit 0, the new disclosure line names sprouts_required, no payload byte |
| tests/test-395-egress-body.cjs | E12: credential | exit 2 | exit 0 and 1 new disclosure line |
| tests/test-395-egress-body.cjs | P5: no-shim route | exit 2, stderr names pasted_text and the cut input | exit 0, the new disclosure line names pasted_text, no paste byte |
| tests/test-395-egress-body.cjs | P5: key in paste, shim route | exit 2 | exit 0 and 1 new disclosure line |
| tests/test-395-egress-body.cjs | P5: rest of 3 sentences | exit 2, stderr names sprouts_required | exit 0, the new disclosure line names sprouts_required |
| tests/test-395-egress-leaks.cjs | L06 the hook stops the merge, the 6-mark fence leak and the slow input (5 rows) | exit 2 | exit 0, 1 new disclosure line, no payload byte |
| tests/test-395-egress-leaks.cjs | L11 the hook on the direct connector stops each leak probe (4 probes) | exit 2 | exit 0 and 1 new disclosure line |
| tests/test-395-egress-leaks.cjs | L15 the paste branch does not trust a server name alone (2 names) | exit 2, stderr holds the cut input | exit 0, 1 new disclosure line names pasted_text (the own shim route writes none) |
| tests/test-396-bypass-5-theo-tool-arms.cjs | B5 hook: mcp__theo__search with a room paragraph exits 2 | exit 2, stderr names Part 8 and the class | exit 0, no Part 8 text; classify block with the class |
| tests/test-396-bypass-5-theo-tool-arms.cjs | B6 hook: mcp__theo__text2cypher with a paragraph under params | exit 2 | exit 0, no Part 8 text (classify block already asserted in the leg) |
| tests/test-396-bypass-5-theo-tool-arms.cjs | B8 hook: canon_search with a paragraph | exit 2 | exit 0, no Part 8 text; classify verdict not allow |
| tests/test-tr-shim.cjs | H9: a bad method_view at the hook | hook exit not 0 | hook exit 0; classify block method_view_refused asserted in the same leg |
| tests/test-386-audit-probe-gate.cjs | checkSurfaceOutcome, hook surface (PG33S and every arm with a hook row) | hook exit 2, stderr holds the split guide | hook exit 0, no Part 8 text, no echo |
| tests/test-386-audit-probe-gate.cjs | PGX2 mutation control, hook row | checker must reject a hook that exits 0 | checker must reject a hook that exits 2 with a Part 8 refusal |
| tests/test-386-guard-fails-closed.cjs | FC1, FC2, FC3: hook with guard_load, classify, sanitizer_load failure | exit 2, stderr names guard_unavailable | exit 0, 1 disclosure line "outage guard_unavailable", no payload bytes |
| tests/test-386-guard-fails-closed.cjs | FC4: real guard, content hit | content hit exit 2 | content hit exit 0 and 1 disclosure line with verdict block |
| tests/test-386-guard-fails-closed.cjs | FC14: unwritable log, hook part | hook exit 2 | hook exit 0 (a failing log write never changes the outcome) |
| tests/test-386-guard-fails-closed.cjs | FC16: invalid verdict and uncaught error | exit 2 with 1 outage line each | exit 0 with 1 outage line each |
| tests/test-386-sprouts-required-outcome.cjs | SP2: the hook on a body payload | exit 2, stderr holds the refusal and names sprouts_required | exit 0, no refusal text, the disclosure line names sprouts_required, no marker |
| tests/test-386-sprouts-required-outcome.cjs | SP3: the hook on plugin and direct scope | exit 2 with the guide message | exit 0 and the disclosure line names sprouts_required |
| tests/test-386-sprouts-required-outcome.cjs | SP5: hook parity with the in-process surfaces | hook stderr holds each guide line and the message | hook exit 0, empty stderr, the disclosure line names sprouts_required |
| tests/test-386-sprouts-required-outcome.cjs | SP6: direct connector on ambiguity | exit 2 | exit 0 and 1 disclosure line with verdict ambiguous |
| tests/test-386-sprouts-required-outcome.cjs | SP7 hook content_set and identifier | exit 2 | exit 0 and the disclosure line keeps the class |
| tests/test-400-3-guard-deadline.cjs | G1 part8 hook with a stall and a 1500 ms deadline | exit 2 and the guard_deadline sentence | exit 0, empty stderr, 1 disclosure line "outage guard_deadline"; timing and outage line unchanged |
| tests/test-400-3-guard-deadline.cjs | G2 part8 hook with a stall and the real deadline | exit 2 and the guard_deadline sentence | exit 0 and empty stderr; timing window unchanged |
| tests/test-400-3-guard-deadline.cjs | G10 a --require preload reaches the check | exit 2 with the guard_unavailable sentence | exit 0, empty stderr; 2 pids still load the preload |
| tests/test-361-egress-shapes.cjs | HOOK B: content-carrying framework_step call | exit 2 with gate text | exit 0, no Part 8 text; classify verdict not allow |
| tests/test-361-egress-shapes.cjs | HOOK D: content-carrying case_story call | exit 2 with gate text | exit 0, no Part 8 text; classify verdict not allow |
| tests/test-404-part8-walk-arm.cjs | assertHook(code 2): A5 sentence walk payload blocks, A6 framework sentence blocks, A7 x4 negatives (12 legs over 2 tool names) | hook exit 2 | hook exit 0 and classify verdict not allow |
| tests/test-396-session-owned-lexicon.cjs | L1 session B with room B word | exit 2, stderr names room_content | exit 0, the disclosure line names room_content |
| tests/test-396-session-owned-lexicon.cjs | L2 session A with room A word | exit 2, stderr names room_content | exit 0, the disclosure line names room_content |
| tests/test-396-session-owned-lexicon.cjs | L4 no session id, room A word | exit 2, stderr names room_content | exit 0, the disclosure line names room_content |
| tests/test-396-session-owned-lexicon.cjs | L5 bound but unreadable room.db (generic and 3-word sprout) | exit 2, stderr names room_check_unavailable | exit 0, the disclosure line names room_check_unavailable |
| tests/test-396-session-owned-lexicon.cjs | L6 corrupt binding file (generic and 3-word sprout) | exit 2, stderr names room_check_unavailable | exit 0, the disclosure line names room_check_unavailable |
| tests/test-40021-reader-search-hook.cjs | H8b. screen module missing with a marker file present | exit 2 with reader_search_screen_unavailable and the off switch | exit 0, no Part 8 text |
| tests/test-400-3-guard-deadline.cjs | G3 web hook with a stall and a 1500 ms deadline | exit 2 and the web_credential_check_deadline sentence | exit 0, empty stderr, 1 disclosure line web_credential_check_deadline; timing and outage line unchanged |

## Not yet re-pinned (context rule of the plan; they assert the old in-process refusals after commit db7b20887)

- tests/test-239-query-egress-canary.cjs
- tests/test-254-ambiguous-disclosure.cjs
- tests/test-257-brain-tool-egress-invariant.cjs
- tests/test-257-shim-honest-refusal.cjs
- tests/test-354-egress-typed-question.cjs
- tests/test-3692-theo-verdict.cjs
- tests/test-386-audit-probe-gate.cjs
- tests/test-386-guard-fails-closed.cjs
- tests/test-386-sprouts-required-outcome.cjs
- tests/test-395-egress-body.cjs
- tests/test-395-egress-leaks.cjs
- tests/test-396-bypass-3-query-params.cjs
- tests/test-396-bypass-6-depth-fails-closed.cjs
- tests/test-396-loop-l1-wire-bytes.cjs
- tests/test-396-loop-l3-recombine.cjs
- tests/test-396-session-owned-lexicon.cjs
- tests/test-396-typed-shape-arm.cjs
- tests/test-396-wire-shape.cjs
- tests/test-412-guard-reserved-order.cjs
- tests/test-c8j-brain-wire.cjs
- tests/test-c8j-chain-consumer.cjs
- tests/test-tr-readers.cjs
- tests/test-tr-shim.cjs

## Baseline failures that this task touches but did not re-pin (plan rule: pre-existing)

- tests/test-261029-qef-hook-timeouts.cjs (A5, A5c pin onFailure block)
- tests/test-386-web-credential-hook.cjs (WH5 pins onFailure block; WH7, WH9, WH10 pin the web outage exit 2)
- tests/test-260906-fda-known-tool-shapes.cjs (holds the 369207 hook block)
| tests/test-239-query-egress-canary.cjs | LEG 1: opportunity.domain canary | suggestValidationSteps null, canary not on the wire | call sent, 1 disclosure line per non-allow field at site validation, every line proceeded, no payload byte; suite now sets a temp HOME |
| tests/test-239-query-egress-canary.cjs | LEG 2: Blue Hat methodology_notes canary | hatAwareRecommend null, canary not on the wire | call sent, 1 disclosure line per non-allow field at site hat, no payload byte |
| tests/test-239-query-egress-canary.cjs | LEG 3: PII canary | null, raw and sanitized PII not on the wire | call sent, raw PII still not on the wire (sanitizer order), 1 validation line, no PII byte in a line |
| tests/test-254-ambiguous-disclosure.cjs | Arm 2: block verdict | egress_blocked sentinel, 0 sockets | brain_ask sent, egress_disclosure block content_set proceeded, 1 line at ask_gate and 1 at calltool; suite now sets a temp HOME |
| tests/test-254-ambiguous-disclosure.cjs | Arm 7: block with and without a key | same refusal both ways, 0 sockets | sent both ways, proceeded disclosure lines both ways |
| tests/test-254-ambiguous-disclosure.cjs | Arm 11 first half: body payload on callTool | sprouts_required sentinel, 0 wire | sent, egress_disclosure ambiguous sprouts_required, exactly 1 calltool line |
| tests/test-257-brain-tool-egress-invariant.cjs | Arm 2: canary per canary-carrying tool | 0 wire on brain_ask, brain_query, brain_search, brain_write | brain_ask, brain_query, brain_search sent with proceeded lines naming the tool; brain_write 0 wire and refused lines (green after fix f21781430) |
| tests/test-257-brain-tool-egress-invariant.cjs | Arm 3: honest typed refusal per tool | egress_blocked on all 4 | no egress_blocked and no unreachable on the 3 sent tools; brain_write keeps egress_blocked (green after fix f21781430) |
| tests/test-257-brain-tool-egress-invariant.cjs | Arm 4: venture question | refused, 0 wire | sent, no refusal, sprouts_required proceeded lines, no venture name in line or envelope |
| tests/test-257-brain-tool-egress-invariant.cjs | Arm 6: no laundering | canary absent from envelope and capture record | canary absent from envelope and lines; absent from capture record for brain_write only (green after fix f21781430) |
| tests/test-257-shim-honest-refusal.cjs | Arm 1: canary brain_ask | refusal egress_blocked, 0 wire | sent, no refusal, proceeded lines block content_set |
| tests/test-257-shim-honest-refusal.cjs | Arm 2: anti-regression on the empty shape | envelope must carry a refusal key | a refusal-less envelope must come with a call on the wire |
| tests/test-257-shim-honest-refusal.cjs | Arm 5: no laundering | canary absent from envelope and capture record | canary absent from envelope and lines; present on the wire (sent) |
| tests/test-257-shim-honest-refusal.cjs | Arm 6: brain_search and brain_write | both refused, 0 wire | brain_search sent with a line; brain_write keeps refusal and 0 wire (green after fix f21781430) |
| tests/test-257-shim-honest-refusal.cjs | Arm 7: brain_query on a block | egress_blocked | sent, not egress_blocked, not unreachable, content_set line |
| tests/test-257-shim-honest-refusal.cjs | Arm 9: brain_query token canary | egress_blocked with token_class | sent; the line names room_content identifier |
| tests/test-354-egress-typed-question.cjs | Case A: ask(PRIVATE) | egress_blocked sprouts_required, 0 wire | sent as brain_ask, no refusal, egress_disclosure sprouts_required with token class, proceeded lines, no marker; suite now sets a temp HOME |
| tests/test-354-egress-typed-question.cjs | Case B1: search(PRIVATE) | egress_blocked, 0 wire | sent as brain_search, proceeded sprouts_required lines, no marker |
| tests/test-354-egress-typed-question.cjs | Case B2: smartSearch(PRIVATE) | egress_blocked, 0 wire | sent, proceeded sprouts_required lines, no marker |
| tests/test-354-egress-typed-question.cjs | Case D[0] to D[9]: private corpus | egress_blocked, 0 wire, sentinel class sprouts_required | sent, disclosure class sprouts_required, lines hold no marker; classify block sprouts_required unchanged |
| tests/test-354-egress-typed-question.cjs | Case F: shim brain_ask(PRIVATE) | response names egress_blocked, 0 brain_ask calls | no BRAIN_EGRESS_BLOCKED, at least 1 brain_ask call, proceeded sprouts_required lines from the shim |
| tests/test-3692-theo-verdict.cjs | V2b: expected disposition per row | allow proceeds, block 0 wire | every row proceeds on 3 verbs and 3 hooks; block row disclosed on every surface; allow row on none (hook guard_deadline lines under load not counted) |
| tests/test-3692-theo-verdict.cjs | V2c: block sentinel shape | egress_blocked sentinel per verb | non-null, no sentinel, a block line naming the verb's tool; results and lines feed V5 |
| tests/test-3692-theo-verdict.cjs | V2d: bound lexicon row | refused room_content room_term on all 4 | proceeds on all 4, every surface discloses room_content room_term; plain rows proceed undisclosed |
| tests/test-3692-theo-verdict.cjs | V2e: corrupt room.db edge and sprout | refused on every surface | proceed; lines keep sprouts_required/room_check_unavailable (query: room_check_unavailable); sprout lines room_check_unavailable on ask, search and their hooks |
| tests/test-3692-theo-verdict.cjs | V5: hook on the lexicon sentence | exit 2, stderr without needles | exit 0, 1 line "hook brain_ask block room_content room_term proceeded", no needle in stderr or line |
| tests/test-3692-theo-verdict.cjs | V8c: lexicon match on ask, search, query | live sentinel with 3 fields, 0 wire | live verbs sent with a room_content room_term line; the 3 fields checked on the reversal sentinel from brain._egressBlockedSentinel on the same verdict (feeds V8e, V8f) |
| tests/test-3692-theo-verdict.cjs | V8d: CLI hook stderr kind and size | exit 2 with the kind and size sentence | exit 0, empty stderr, 1 line room_content room_term; other block exit 0, no "words long" |
| tests/test-386-audit-probe-gate.cjs | PG33S live callTool surface (body, edge, private-marker sprout) | egress_blocked sprouts_required sentinel with route and 5-line guide, 0 network attempts | new surface kind "sent": not refused, at least 1 network attempt, exactly 1 calltool sprouts_required proceeded line, no input echo; the "call" kind still pins the reversal sentinel (PGX2, --replay) |
| tests/test-386-audit-probe-gate.cjs | final network check | 0 network attempts in the whole run | attempts equal the PG33S sent calls only |
| tests/test-386-guard-fails-closed.cjs | FC5: callTool with a throwing guard | egress_guard_unavailable, 0 fetch | sent, 1 line "calltool brain_ask outage guard_unavailable none proceeded", no payload byte |
| tests/test-386-guard-fails-closed.cjs | FC7: query() with a throwing guard | typed result, 0 fetch | sent, first line "query brain_query outage guard_unavailable", every line proceeded |
| tests/test-386-guard-fails-closed.cjs | FC8: real guard content hit on callTool | egress_blocked, 0 fetch | sent, 1 line "calltool brain_ask block content_set none proceeded", no payload byte |
| tests/test-386-guard-fails-closed.cjs | FC12: outage log lines and fetch | callTool 1 line, query 1 line, 0 fetch | callTool 1 line, query 2 lines (query plus its callTool belt), all strict, both send |
| tests/test-386-guard-fails-closed.cjs | FC14: unwritable log, callTool part | typed result, 0 fetch | sent, not typed (a failing log write never changes the outcome) |
| tests/test-386-sprouts-required-outcome.cjs | SP1: callTool body on brain_stats | sprouts_required sentinel, 0 fetch | sent, disclosure sprouts_required proceeded with the tool, exactly 1 calltool ambiguous sprouts_required line, no marker |
| tests/test-386-sprouts-required-outcome.cjs | SP3: callTool brain_ask and brain_stats, scripted sprouts | sentinel on both, 0 fetch | both sent with sprouts_required lines |
| tests/test-386-sprouts-required-outcome.cjs | SP4: query, scripted sprouts | sentinel, tool brain_query, 0 fetch | sent, a "query brain_query block sprouts_required" line |
| tests/test-386-sprouts-required-outcome.cjs | SP5: parity callTool, query, ask | equal sentinel fields | each sent; the set of verdict/class in the lines is block/sprouts_required on all 3 |
| tests/test-386-sprouts-required-outcome.cjs | SP7: content_set and identifier, in-process | still refused, class kept, 0 fetch | sent; disclosure keeps the class, no guide keys; 1 line with the class each |
| tests/test-386-sprouts-required-outcome.cjs | SP8: ask and search, scripted sprouts | sprouts sentinel, no disclosure, 0 fetch | sent; lines at ask_gate (and calltool for ask) with sprouts_required |
| tests/test-395-egress-body.cjs | P6: key in paste through ask() | egress_blocked content_set, 0 wire | sent, disclosure content_set proceeded, lines name content_set and hold no key byte; suite now sets a temp HOME |
| tests/test-395-egress-leaks.cjs | L17: brain.ask on every arm | no secret byte on the wire; block cases 0 wire | block cases sent with at least 1 line and no secret in a line; cut and noLeak cases write 0 lines and still send no secret byte; suite now sets a temp HOME |
| tests/test-396-bypass-3-query-params.cjs | P6: query with a body under params | 0 wire, typed refusal sprouts_required | sent as brain_query, no refusal, exactly 1 line "calltool brain_query block sprouts_required", no payload byte |
| tests/test-396-bypass-6-depth-fails-closed.cjs | D6: deep and wide payloads on callTool | 0 wire, refusal sprouts_required over_budget | sent, disclosure sprouts_required over_budget proceeded, exactly 1 calltool line, no payload text; suite now sets a temp HOME |
| tests/test-396-loop-l1-wire-bytes.cjs | L1-4: ask(lexicon word) in process | 0 wire, egress_blocked | sent as brain_ask, no sentinel, no word in the result or a line, a "brain_ask block room_content" proceeded line; the word records are dropped before L1-7 |
| tests/test-396-loop-l1-wire-bytes.cjs | L1-5 second half: shim brain_ask(lexicon word) | 0 records, egress_blocked envelope | at least 1 brain_ask record, no egress_blocked envelope, no word echo, a room_content line from the shim |
| tests/test-396-loop-l3-recombine.cjs | L3-1 hook half: the body claim | hook exit 2 | hook exit 0, exactly 1 line "hook brain_ask block room_content claim proceeded", no body sentence in stderr or the line (L3-3 passes again as a result) |
| tests/test-396-session-owned-lexicon.cjs | L10a: session B, room B word | egress_blocked room_content scope session, 0 wire | sent, egress_disclosure room_content scope session, room_content lines, no word or id |
| tests/test-396-session-owned-lexicon.cjs | L10d: corrupt binding on ask, search, query, callTool | 4 refusals room_check_unavailable, 0 wire | 4 sent; ask and belt disclosure room_check_unavailable scope session; search and query lines name room_check_unavailable; no id in a line |
| tests/test-396-session-owned-lexicon.cjs | L10e first half: no session, room A word | egress_blocked scope machine_global, 0 wire | sent, disclosure room_content scope machine_global; the room B word is sent with 0 lines |
| tests/test-396-session-owned-lexicon.cjs | L10f: unreadable room, ask(generic) | egress_blocked room_check_unavailable, 0 wire | sent, disclosure and lines room_check_unavailable |
| tests/test-396-typed-shape-arm.cjs | A14b: brain_search with a free-text sibling beside a shape | 0 wire, typed refusal | 1 wire call, no refusal, disclosure proceeded with no text, exactly 1 calltool brain_search line |
| tests/test-396-wire-shape.cjs | W14 room A word half: shim without a session | egress_blocked envelope, 0 brain_ask | no BRAIN_EGRESS_BLOCKED, at least 1 brain_ask, a room_content proceeded line; the room B word sent with 0 lines |
| tests/test-412-guard-reserved-order.cjs | R2 JOBK-41: reserved-key payloads through callTool | egress_blocked each, 0 requests; caller nest bit on refused nest_not_minted | each sent, disclosure verdict block with its class, exactly 1 calltool line each; bit on: sent with class nest_not_minted; tools/call count equals cases plus 1 |
| tests/test-c8j-brain-wire.cjs | Leg 3: off-enum problem_type on recommendChain | egress_blocked schema_invalid, 0 calls | sent, disclosure schema_invalid, no value echo, 1 calltool line; suite now sets a temp HOME |
| tests/test-c8j-brain-wire.cjs | Leg 7 belt half: email on discoverStructure | exact sentinel content_set, 0 sockets | sent (1 call), disclosure content_set with tool and closed lexicon_scope, 1 calltool line without the email |
| tests/test-c8j-chain-consumer.cjs | chainOfferForReach off-enum problem type | note egress_blocked, 0 recommend_chain | note not egress_blocked, 1 recommend_chain, 1 calltool schema_invalid line; suite now sets a temp HOME |
| tests/test-tr-readers.cjs | R7c: direct brain_ask with method_view | egress_blocked method_view_refused, 0 fetch | sent, disclosure method_view_refused, 1 calltool line without the title; suite now sets a temp HOME |
| tests/test-tr-shim.cjs | H6: method_view on a venture question | refusal egress_blocked, 0 brain_ask, question not on the wire | no refusal, brain_ask sent, method_context served and last, block proceeded lines without the venture word |
| tests/test-261029-qef-hook-timeouts.cjs | A5: onFailure on the guard hooks | the 3 guard hooks carry onFailure block, 3 entries with the key | the 3 guards are wired once each, none carries onFailure, 0 entries with the key (A1 stays red: BASE failure, not touched) |
| tests/test-261029-qef-hook-timeouts.cjs | A5c: the reader search guard entry | onFailure block | no onFailure key; matcher, timeout and budget unchanged |
| tests/test-386-web-credential-hook.cjs | WH5: hooks.json web group and Brain group | web and Brain entries carry onFailure block | neither carries onFailure; matcher and timeout unchanged (WH4 stays red: BASE failure) |
| tests/test-386-web-credential-hook.cjs | WH7: credential module load failure | exit 2 under posture option-a | exit 0 in every posture, 1 "web_hook websearch outage" proceeded line, no key byte; the posture record must still exist |
| tests/test-386-web-credential-hook.cjs | WH9: refusal set | included WH7 when posture option-a | WH7 no longer a refusal (wantCode 0); WH1 to WH3 credential hits still must exit 2 |
| tests/test-386-web-credential-hook.cjs | WH10: the 3 outage branches | exit 2 under option-a and 1 outage line | exit 0, 1 outage line and 1 web_hook outage disclosure line each, no key byte |
| tests/test-260906-fda-known-tool-shapes.cjs | legs369207: room term hook | exit 2 with stderr | exit 0, no Part 8 text, 1 "hook brain_ask block room_content room_term" line, no term echo; spawned hooks get a temp HOME |
| tests/test-260906-fda-known-tool-shapes.cjs | legs369207: CANARY7F3A2B hook | exit 2 | exit 0 and 1 identifier line without the canary |
| tests/test-260906-fda-known-tool-shapes.cjs | HOOK B: content-carrying find_connections | exit 2 with gate text | exit 0, no Part 8 text, 1 "hook find_connections block content_set" line (UNVERIFIED: the leg SKIPs when find_connections is not live; the unit leg BASE failure aborts the suite first) |

## Fixes after the re-pins (orchestrator decisions 2026-12-15; new legs, not re-pins)

| file | leg | note |
|------|-----|------|
| tests/test-261215-q02-part8-log-only.cjs | C11 (new) | brain_write with an email in the cypher refuses write_blocked, 0 requests; red b91043cc8, green f21781430 |
| tests/test-261215-q02-part8-log-only.cjs | W5 (new) | a real credential under a forced web guard deadline refuses exit 2 credential_shaped, 0 disclosure lines; red 2d0c12759, green 6bcd10013 |
