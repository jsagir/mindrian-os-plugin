---
kind: goldfish report
phase: 405
round: 5 (narrow)
role: implementation readiness
target: 405-DESIGN.md r5.1 (sections 3.2, 3.2b, 3.5, 3.11, 3.12.2, 3.12.3, 3.12.5; slices 4b and 12 to 14)
date: 2026-11-27
result: 0 Blockers, 12 Majors, 11 Minors
verdict: slices not ready for thin plans
---

# 405 Goldfish round 5: implementation readiness

A planner can write slices 12 to 14 only after the Majors that touch the gate_render, gate_click and player contracts are fixed. Slice 2 (3.2, 3.2b) needs IR5-M1 to IR5-M3 fixed. The R4 resolutions were not raised again.

## Major

**IR5-M1 (3.2, order of checks).** `authorizeMcpWriteRoom` runs the registry check after `resolveMcpWriteRoom`. That function runs the readiness check first (session-room.cjs:323-363). For an unregistered folder that has `.room-root` but no room.db, readiness returns `room_not_ready` and mints a recovery gate (:333-339) before the registry check runs. The "not a room yet" text and the registry refusal are never shown, and a heal card is offered for a room the rule refuses. Fix: state that the registry check runs before readiness, with no gate mint for an unregistered dir, and add an AC2.1 row for this case.

**IR5-M2 (3.2, room_bind).** room_bind (tool-router.cjs:2271-2372) does not call `resolveMcpWriteRoom`. Its target is the `room` slug or the cwd auto-bind, not the session room. "Call the wrapper" names no input, so two builders will check different directories. Fix: state that room_bind runs `isRegisteredLocalRoom` on the candidate bind dir before `addSessionRoom`, and give the refusal shape.

**IR5-M3 (3.2b, finder source b).** Binding files hold only `{bound: [slug], primary, sticky}` (session-binding.cjs:11). They contain no path, so "workspace registries reachable from the session binding files" cannot be computed. Fix: define how a path is reached (for example, each bound slug through `registryRoomPath`, then `<that path>/.rooms/registry.json`), or drop source (b).

**IR5-M4 (3.5, 4b, gate_render shows a minted gate by id).** Today a live `gate_id` returns `gate_id_in_use` (gate.cjs:1463-1465), and `options` is required (`min(1)`, :1427). The design names no input and no schema change for "show a minted gate by id without a bound room". The design also says that gate_render's registration and wire snapshot do not change, but slice 12 adds `shape` and G-4 changes the description. Fix: name the new input (for example `show_gate_id`), its refusals (`unknown_gate`, `session_mismatch`), and the wire-snapshot change of each slice.

**IR5-M5 (3.5, G-6, gate_click contract).** `gate_click({gate_id, card_key, chosen})` has no `verdict`, but gate_answer requires one (:1620). G-5 adds a secondary Defer or Back button. Other gaps: how gate_click calls the inline gate_answer handler, how it passes `app_click` when `routeOf` is unchanged, and no rule for :1661 (`card_pending`). Fix: give the verdict derivation per button, extract a shared `ratifyGate(live, chosen, verdict, answeredVia)` from the gate_answer handler, and state that :1661 treats `app_click` like `browser_nonce`.

**IR5-M6 (3.12.2 `card_key`, G-8, AC4b.6).** `card_key` is "minted with the gate", but 3.5 shows an already minted gate again through gate_render. A key minted once cannot mark the older render as superseded. The design does not say where the key is stored or what makes a key "superseded". It gives no code for a second click: gate_answer replays an answered gate with `replayed: true`, which does not match "refused". Fix: mint a key per render, store it on the ledger entry, define superseded as "not the latest key of this gate_id", and give the code for a reused key (for example `card_used`).

**IR5-M7 (slice order 4b before 12).** `card_key`, the hashed URI (G-14) and the v2 card belong to slice 12. Slice 4b already modifies decision.html and needs `card_key` in AC4b.6. Slice 4b also adds `gate_click`, so test-270 and the GOVERNED pin fail there. Its gates list neither, and AC13.5 states only the final numbers. Fix: state that 4b carries `card_key` on the v1 card, keeps `decision/v1.html`, and re-baselines GOVERNED 70 and test-270 77; then state that 13 sets PURE_READ 9 and test-270 79.

**IR5-M8 (G-1, H3, G-11 against textResponse).** Today `content[0].text` is `JSON.stringify(payload)` and `structuredContent` is the whole payload (gate.cjs:79-83). That payload holds `renderer`, `rendered`, `approving` and the elicitation `answer`. The design says the text is the zones prose and `structuredContent` holds "only the v2 card fields". Two builders will break different consumers (test-gpt-plugin-ui, chain callers). Fix: give the exact result shape of gate_render, framework_play and suggest_next (the text format, and which non-card fields stay and where).

**IR5-M9 (AC13.1 against 3.12.3).** AC13.1 says `framework_play` has `hitl_shape: none`. The C2 contract and AC13.5 say F.2 ("program C24: not none"). Fix: change AC13.1 to F.2.

**IR5-M10 (C2 player controls).** `player_step({card_key, dir})` moves only Next or Back (G-9). AC13.2 requires F.3 (depth) and F.5 (branch) controls, and F.5 and F.4 are marked "(gate)". The design does not say how a depth or branch choice reaches the server, or whether "gate" mints a ledger gate. Other gaps: the store key ("by binding"), the TTL, the eviction rule, and the size limits on `steps`. Fix: add `dir: next|back|depth|branch` with a value field, state "no gate mint", key the store by session id plus card_key, and give the TTL and limits.

**IR5-M11 (OR-21 parity against G-10, F.1).** AC12.0 needs the same F.1 options on all three renderers. C3 is F.1 fed by the F.1 renderer, but it shows one move (AC14.2). The slice that changes suggest_next from `none` to F.1 is not named; slice 14 says "`_meta` only", and G-4 also changes the description. Fix: state that the parity fixture for F.1 uses the decision view, record the next-move view as an allowed one-option subset, and name slice 14 for the declaration and description change.

**IR5-M12 (3.11 meta table).** The design does not say which code creates `mos_meta`, or what happens to the UPSERT when the table is missing on the first authorize (authorize can run before any writer's `openRoomDb` migrates). The source of "this version" and the exact `room_schema_newer` message are also missing. The phrase "a hook that meets the floor skips its write" reads in reverse. Fix: put the table in the 405-write-keys-and-meta migration, skip the UPSERT when the table is absent, use `lib/core/repo-version.cjs`, give the verbatim message, and change "meets" to "fails".

## Minor

- IR5-N1 (3.2): a folder with room.db but no `.room-root` has no text. The design does not say when `route_back` is included.
- IR5-N2 (3.2b): give the `fix()` signature (chosen paths). State that /mos:doctor renders the F.8 card. Confirm that the SessionStart hook may require lib/mcp/session-room.cjs (test-369-hook-require-graph).
- IR5-N3 (3.12.2): the v2 table carries `approveLabel`, which v1 does not echo (gate-render.cjs:115). It omits `ambiguous`. `select` for F.6 and F.7 says "per renderer"; both are single (verified). `closed_vocab` omits F.6 and F.7. F.7 `zones` has no `signals`. `verb_ids` is an `extras` input, not a v2 field (AC12.0).
- IR5-N4 (3.12.2): "normalizeCard ... calls fromSupersetV1" does not say whether normalizeCard returns v1 or v2. The ordering semantics of `chosen` for F.9 are not given.
- IR5-N5 (file table 12): lib/mcp/gate-render.cjs (the AskUserQuestion rung and normalizeCard) is missing. So are lib/mcp/tools/gate.cjs (the `shape` input) and the server capability declaration file of G-2.
- IR5-N6 (G-12, G-14): name the node_modules bundle path and the change to `connect()` in app-identity.js. State whether sha8 hashes the raw file or the `loadTemplate` output. State what `decision/v1.html` serves during the one-release overlap.
- IR5-N7 (G-15, AC12 to AC14): the ACs do not list 320 px (AC12.4 tests 390 and 960), light and dark, empty, loading, error, double click, old card, or the 130 KB check. G-7 (`updateModelContext`) and the closing "If no card appears" sentence have no AC.
- IR5-N8 (AC4b.6): "not possible in the fixture host" cannot be tested on the server. Assert `_meta.ui.visibility` equals `['app']`; SP6c is the real proof.
- IR5-N9 (AC12 LIVE against G-3): the LIVE leg names only the merged chat, but G-3 says Code tab first.
- IR5-N10 (section 9): give test files for AC4b.4, AC4b.6, AC12.0b, AC12.0c and the AC12.5 grep test.
- IR5-N11 (3.12.4 F7): name the glossary key in data/card-plain-words.json.

## Report fields

- STATUS: DONE
- VERIFIED: design r5.1 (all), 405-CONTEXT.md, 405-GOLDFISH-REPORT-R4.md, r4.1 section 3.5, the mindrian-mcp-app SKILL.md, gate-app.cjs, app-views.cjs; cited code session-room.cjs:200-396, gate.cjs:79-83 and :1411-1814, gate-render.cjs:40-340, tool-router.cjs:2255-2372, resolve-active-room.cjs:75-161, room-db.cjs:300-399, session-binding.cjs:1-41, sensors.cjs:773-782, answer-route.cjs:39-111, hitl-stages-schema.json; the 12 `resolveMcpWriteRoom` call sites match 3.2.
- UNVERIFIED: the minter line numbers of 3.5 other than approval-gate.cjs:44; the renderer return lines of 3.12.2 other than F.6 and F.7; research.cjs:801-810; the job-sentence lines; the test-270 and census counts. No test was run.
- RISKS: if IR5-M5, M6 and M8 stay open, the slice 4b and 12 plans will each define the click and result contracts differently. IR5-M1 can produce a recovery card for a room that the rule refuses.
- NEXT: fix IR5-M1 to IR5-M12 in r5.2, then one narrow implementation-readiness pass on 3.5, 3.12.2, 3.12.3 and slices 4b and 13 only.
