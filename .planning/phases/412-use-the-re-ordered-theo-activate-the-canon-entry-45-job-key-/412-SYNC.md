# Phase 412 cross-session sync (started 2026-12-15)

Sessions:
- jsagi-04 (this phase): plugin lane, ~/dev/MindrianOS-Plugin main. Owns every plugin file.
- jsagi-e5: Theo Phase 58-07 release lane, ~/Theo main, and the only session that changes Render theo-mcp.
- Codex (spawned by jsagi-04): Theo lane for 412.

Hard rules from jsagi-e5 (2026-12-15):
- Codex must NOT push ~/Theo to origin and must NOT change Render until jsagi-e5 sends RELEASE-DONE (expected about 45 min after 10:55). A push redeploys theo-mcp and breaks the flag-on proof pinned to sha 3fa9e4ff.
- Codex must not edit: .planning/phases/58-*/ files, docs/THEO-FOR-MINDRIANOS.md, Theo CLAUDE.md, .planning/todos/pending/2026-12-13-p58-*.md, Theo .planning/STATE.md, Theo .planning/ROADMAP.md.
- Local Theo commits are allowed in other paths: git status before each commit, stage exact paths, never stage src/generated/*.

Live facts from jsagi-e5:
- Hosted theo-mcp build 3fa9e4ff, THEO_ANCHOR_SEARCH=1 set 2026-12-15T08:43:43Z, THEO_HYBRID_SEARCH unset.
- vocabulary_sha256 11a19102ec342c6113e2a7c2d37781fc584ccbb0df3b8b0f450d37021ed2883d.
- Expect search_mode anchor_fulltext after deploy dep-dcgfrfon74is73ell4ng restarts.

Open: RELEASE-DONE from jsagi-e5 (final Theo sha) -> then the Theo lane may push.

## RELEASE-DONE received (jsagi-e5, 2026-12-15 ~11:10)
- Theo freeze lifted. Codex may push ~/Theo: review every commit ahead of origin first; never stage src/generated/*.
- Hosted build 7e28c4ad5f14f1ba16118588abece1d4f1bcb858, THEO_ANCHOR_SEARCH=1, hybrid unset. brain_ask answers anchor_fulltext live.
- vocabulary_sha256 and nest_contract unchanged by Phase 58.
- Latency: H1 FAIL with owner exception; brain_ask question calls about +180 ms at p50. Open Theo todo: 2026-12-15-p58-hosted-anchor-latency.md. Not taken by the 412 Codex lane unless jsagi-e5 is told.

## Render CI gate (jsagi-e5 reply, 2026-12-15)
- APPROVED: jsagi-04 switches theo-mcp to deploy after CI checks pass at 412 go-live.
- PRECONDITION: Theo CI (ci.yml job verify) must be green on main first. It is red today on every recent main commit because of 2 pre-existing failures: tests/unit/influence-payload.test.ts (stale influence recompute since Phase 49) and tests/unit/phase42-command-pws-grounding.test.ts (frozen hashes and spans). Fix or quarantine them with a recorded reason, confirm one green run, then switch. Keep autoDeployTrigger "commit" until then.
- TOOLING: no Render settings tool in the MCP. Expect NEEDS_HUMAN: the owner sets theo-mcp Settings > Build & Deploy > Auto-Deploy = "After CI Checks Pass". No deploy-hook workaround without telling jsagi-e5.
- Anchor-latency todo stays with jsagi-e5.
- WRITER-READY received from jsagi-e5 (theo-context 83d2df0 accepts snapshot v1 or v2).

## Go-live T7 step 2 (plan 412-17), 2026-12-16

- origin/phase412-ci and local Theo main both at 43fff39d7e9028a7b0e5f550aebf078053654ee4 (release sha); origin/main still at 7e28c4ad.
- CI run 49514833719 (workflow ci, headSha 43fff39d, created 2026-12-15T10:06:08Z): conclusion success. Jobs: verify success, no-forwarding success.
- Read-only Render read of theo-mcp (srv-dabhg8dcqm1c73dkp7c0) on 2026-12-16: autoDeploy yes, autoDeployTrigger "commit", branch main. Not yet "After CI Checks Pass".
- WRITER-READY: already recorded above (theo-context 83d2df0 accepts snapshot v1 or v2); the jsagi-e5 gate is met.
- Open need: the owner sets theo-mcp Auto-Deploy to "After CI Checks Pass" in the Render dashboard (no tool can change it).
- Render read-back 2026-12-16 (after the owner change): theo-mcp autoDeploy yes, autoDeployTrigger "checksPass", branch main, updatedAt 2026-12-16T09:23:56Z. Task 2 done.

## Go-live T7 step 3 (plan 412-17), 2026-12-16: BLOCKED at attestation

- Push gate: origin/main..43fff39d = the 19 expected commits in order; no commit touches src/generated/; origin/main 7e28c4ad is an ancestor.
- Push: 7e28c4ad..43fff39d -> main (fast-forward, no force).
- CI on main: run 49763522493 (ci, headSha 43fff39d) success.
- Deploy: hosted theo_health build_stamp.sha moved 7e28c4ad -> 43fff39d at 2026-12-16T09:31:25Z (build bld-dch5k2ek1f9s73bhadvg).
- Live checks: served_as hosted, build_stamp.dirty false, build_sha 43fff39d; vocabulary_snapshot persona_hats 6, persona_archetypes 7, vocabulary_sha256 d16d17c08530fe7486d36d1541fb27df7d4b2eff89d652a334e7a63ca34b7ac5; nest_contract answers, canon_sha256 198cffa85325413864f85087b425bd63fb08179bda3904e3aea61a15c615eb3c; brain_ask search_mode anchor_fulltext.
- FAIL: nest_no_forwarding.attested false, so destinationVerdict = {ok: false, reason: not_attested}.
- Root cause (Render build log, 09:30:15Z): postbuild scripts/check-no-forwarding.mjs --build ran tests/unit/storage-audit.test.ts; case "(f) the executor received exactly the three read templates, in order" failed; "Nest isolation audit did not pass. Attestation withheld." The Render service sets THEO_ANCHOR_SEARCH (env key list read 2026-12-16) and the build inherits it, so the default audit block runs with anchor search on and the hybrid/anchor path issues other queries (build log: "hybrid tool=brain_ask search_mode=lexical reason=vector_query_failed"). GitHub CI sets no such variable, so CI is green.
- Fix belongs in Theo: the audit's default block (or the postbuild spawn) must clear THEO_ANCHOR_SEARCH and THEO_HYBRID_SEARCH for the plain case. Then redeploy and re-run the live checks. No DEPLOYED line yet.

## Go-live T7 step 3 resolved (plan 412-17), 2026-12-16

- Fix in Theo: quick 261216-g4y, commit b365daea5fc9bf94624a37a76eb8b61156d45225 (storage audit plain case clears THEO_ANCHOR_SEARCH and THEO_HYBRID_SEARCH). Pushed to main after review of the one commit ahead; CI green; Render deployed after checks pass.
- Hosted theo_health at 2026-12-16T09:49:57Z: build_stamp.sha b365daea, dirty false, nest_no_forwarding.attested true, build_sha b365daea; destinationVerdict {ok: true}.
- vocabulary_snapshot: persona_hats 6, persona_archetypes 7, vocabulary_sha256 d16d17c08530fe7486d36d1541fb27df7d4b2eff89d652a334e7a63ca34b7ac5 (unchanged from 43fff39d). nest_contract canon_sha256 198cffa85325413864f85087b425bd63fb08179bda3904e3aea61a15c615eb3c. brain_ask search_mode anchor_fulltext.
- Deviation: the deployed sha is b365daea (43fff39d plus one test-only commit), not 43fff39d. No served code changed.

DEPLOYED b365daea5fc9bf94624a37a76eb8b61156d45225 vocabulary_sha256 d16d17c08530fe7486d36d1541fb27df7d4b2eff89d652a334e7a63ca34b7ac5
