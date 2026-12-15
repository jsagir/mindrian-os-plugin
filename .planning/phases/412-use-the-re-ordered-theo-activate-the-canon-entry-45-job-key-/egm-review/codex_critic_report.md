# Stage 7 Codex owner-proxy critique: 412-DESIGN.md r3 (saved by jsagi-04; Codex ran read-only)

Verdict: HOLD. Codex would not sign section 6 or approve activation as written.

Blockers:
1. Words off still lets marked needs through as generic questions; brain_ask sends grams and Lucene text to Aura (C/brain-ask.ts:817-824, 1373-1390). Reject marked needs while off; assert zero outbound.
2. Job values can travel outside nest: malformed unscoped requests (job id as problem_type, extra job_id) are ambiguous and dispatched (G:629-644, :2722; B:558-574, 619-632). Exact schemas; keep valid unscoped bytes.
3. Step 1e proof is weak: removing nest leaves {} (allowed, G:2618-2620); the guard normalizes values while the client sends originals (G:1650-1659, :2582; B:627-632); membership does not prove the D-01 derivation or the UUID origin. Validate exact raw arguments; mint handles inside trusted dispatch.
4. Signed-build check lives in the picker; exported callers (B:3858) and direct hook calls bypass it; rollout or retry can change the build after the check. Every scoped dispatch and retry needs a verified destination.
5. Clinical exclusion disappears at activation; E7 checks a mark that is always removed. Enforce exclusion before shape removal; test with a medicine room and real outbound bytes.
6. Step 1f goes beyond entry 48: "our confidential launch plan" passes as edge_rule (G:2259-2268). Reject shape on need text; enforce confidentiality, names and room lexicon independently.

Majors:
1. The three words rows (find_bottlenecks, find_whitespace, persona_card) are ineffective (schemas, room binding, persona_card needs a name, questions ignored).
2. Section 7 evidence must be release-bound; storage-audit mocks the driver and skips the question marker; capture the scoped answer before signature.
3. Counsel needs the real envelope: the stable install header (install-id.cjs:26, 63); alternative B must fetch by problem type alone.
4. Per-call provenance: two dispatches need two UUIDs and per-call job and source.
5. Larry loses evidence: held_by and contested_by (nullable string) must be projected.

Nits: an unknown key name can carry user text (use a fixed extra_key code); named hit with zero leads needs a fixture and a rule for when candidates.fulltext confirms a miss.

Note: Codex saw uncommitted Theo changes already removing job parameters (the Theo lane build in progress).
