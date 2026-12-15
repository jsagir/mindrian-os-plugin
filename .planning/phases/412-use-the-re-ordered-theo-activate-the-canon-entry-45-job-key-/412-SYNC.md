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
