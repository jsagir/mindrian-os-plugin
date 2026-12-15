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
