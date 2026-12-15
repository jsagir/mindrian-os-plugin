# Stage 7 Critic Review: 412-DESIGN.md r3, FeatureRange 1..148

## Style (egm-style)
0 Blockers, 3 Majors, 12 Nits. Dash check clean.
- M1: line 12 claims file:line for every fact, but 7e28c4ad/flag/vocab facts cite 412-SYNC.md with no line, "+180 ms at p50" has no measurement source, "Theo's default of 50" has no Theo file:line.
- M2: rule 4 says four bits but lists three booleans and one list.
- M3: "in its own memory" is ambiguous with Part 9 memory and present tense reads as today's state (hosted 7e28c4ad still forwards).
- Nits N1-N12: sprout "send" vs "allow"; "nest" two meanings (use "nest block"); "serving" undefined; "chapter" undefined; timezone; Larry and PWS not in the glossary; repeated "one picker"; "declined" verb; FORCE_OFF variable unnamed; passive counts sentence; "matter"; shape_dropped record location, informal "buys".

## Design critic (egm-design)
Not ready. 1 Blocker, 4 Majors, 6 Nits.
- B1: step 1e has no wire condition. The model can call mcp__theo__recommend_chain (or a claude.ai Theo connector) with its own nest; the hook allows it (part8-egress-guard-hook.cjs:88-96), skipping the picker and the signed-build check, possibly to an unsigned local build that forwards to Aura. Fix: nest allowed only when opts.wire === true; block nest_not_on_wire on every hook scope; JOBK rows for both scopes.
- M1: signed build is a self-reported sha, not tied to origin, ignores dirty (MINDRIAN_BRAIN_URL override, build-stamp dirty). Fix: origin + sha + dirty false.
- M2: a sha allowlist shipped in the plugin ties every Theo deploy to a plugin release and a user update (dark time); the 60 s argument makes E10 the real gate. Compare with a capability or attestation gate; depends on Render waiting for CI (UNVERIFIED).
- M3: theo_health read on the suggest_next path can stall up to 20 s (BRAIN_REQUEST_TIMEOUT_MS). Fix: short cap, retryMax 0, timeout means unscoped, cache the negative result, test; correct line 62.
- M4: missing Goals and Non-Goals, Alternatives Considered, Risks and Mitigations (same as structural B1, M1, M2).
- Nits: pin field names (section_job_canon.sections[].section_kind, section_job_canon.sha256); "only a commit" is a release default, not a control (entry 48 wording); unreachable guard rows; request_id reason is Theo's strict schema, keep it out of handles_fingerprint; line cite 1185-1199 and key order; test that 7e28c4ad is never signed.

## Structural (egm-structural)
1 Blocker, 2 Majors, 7 Nits.
- B1: no Alternatives Considered section (feature-spec-standard lines 15-21). Rejected options for D-01, commit-only bits vs env switch, 60 s cache vs per-call check, request_id vs none are not written down.
- M1: no Risks and Mitigations section mapping R1-R10 and the known limits (+180 ms, words-leg caller gap, 7e28c4ad never signed).
- M2: no Goals and Non-Goals section (no second resolver, no new reaches, no Theo canon ingest, deferred items).
- Nits: four bits vs three plus a list; "exact JSON" not exact and mixed fencing; "Theo C/" prefix undefined; two shim files (scripts/ vs bin/); 0.2 citations without lines and forward D-07 reference; OR-412-1 summary drops candidates.fulltext; glossary order.

## Codex owner proxy
(pending: codex_critic_report.md)

## Codex owner proxy
HOLD: 6 Blockers, 5 Majors, 2 Nits. See codex_critic_report.md.

## Resolution (jsagi-04, CTO call), applied in r4
- Design B1 + Codex B4: nest only when opts.wire === true; every hook scope blocks nest_not_on_wire. The destination check runs inside callTool on every scoped dispatch and every retry, not in the picker.
- Design M1, M2 (gate choice): REJECT the sha allowlist (dark time after every Theo deploy until a plugin release reaches users). ADOPT an attested property: Theo CI runs a real-driver no-forwarding test on every push; theo_health reports the attestation; the plugin requires origin = hosted URL, dirty false, attestation present. The owner signs the mechanism once. Evidence: Render deploys only after CI passes (verify; else a CI-triggered deploy hook).
- Design M3: capped health read (short wait, retryMax 0), timeout means unscoped, negative result cached 60 s, test; line 62 corrected.
- Codex B1: words leg off means a marked need is refused (need_text_inactive) with zero outbound requests; test.
- Codex B2 + Nit 1: exact schemas on job-bearing reads (problem_type in its enum; unknown keys block with fixed code extra_key); valid unscoped bytes unchanged (JOBK-08).
- Codex B3: 1e validates the raw arguments exactly as sent (no normalization); the nest is minted inside trusted dispatch, never taken from a caller.
- Codex B5: clinical or medicine-domain rooms never send nest or need text; enforced before shape removal; test asserts real outbound bytes.
- Codex B6: need text with a shape is refused; confidentiality, name and room-lexicon rules run independently; only first-person prose edge_rule is relaxed.
- Codex M1: the three words rows leave 412; recorded as a limit against OR-412-3 (brain_ask through the shim is the words leg).
- Codex M2: release-bound evidence against the deployed build, real driver, question marker included; scoped answer captured before signature.
- Codex M3: counsel brief shows the whole envelope including the install header; alternative B fetches by problem type alone.
- Codex M4, M5, Nit 2: one UUID per dispatch with per-call provenance; project held_by and contested_by; named-only fixture and miss rule.
- Structural B1, M1, M2 and Design M4: add Goals and Non-Goals, Alternatives Considered (with each rejected option and reason) and Risks and Mitigations (R1-R10 plus limits).
- All style and structural Nits: FIXED as proposed.
