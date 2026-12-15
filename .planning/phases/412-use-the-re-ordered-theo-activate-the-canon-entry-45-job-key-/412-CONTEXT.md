# Phase 412: Use the re-ordered Theo - Context

**Gathered:** 2026-12-15
**Status:** Ready for EGM design, then planning
**Canon parts:** 8 (egress, entry 45 amendment, new words entry), 9 (local job_source provenance), 11 (no new surface unless wired), 12 (Larry wording)

<domain>
## Phase Boundary

MindrianOS reads and asks the current Theo properly, from start to finish, and the result is live in hosted Theo and the plugin:
- The person's job, picked by relevance for each call, goes to Theo as the context key. The plugin guard lets it through as closed handles.
- Tag-search rows, claims, biases, recipes and job-fit come back to Larry as plain, sourced lines. They never come back as scores or as methods the person named.
- The vocabulary pin matches live Theo.
- The words leg is built behind its own switch, waiting for counsel.

Out of scope: a second resolver or ranker (Theo's order is the order), new reaches, Theo-side canon ingest.
</domain>

<decisions>
## Implementation Decisions (owner rulings are LOCKED; reviewers may say a design fails one, never that it is wrong)

### Owner rulings (2026-12-15)
- **OR-412-1 Tag leads:** `matched_via: anchor_text` rows are leads, never named methods, never a claims target. Landed in 4fa7f0c3b (Codex-authored, 411 tests green). 412 completes it: project `anchor_kind` and `anchor_status`, read `candidates.fulltext`, set `tag_miss`.
- **OR-412-2 Job by relevance:** resolve the job for each call in this order: chat (the job the person is doing this turn; the model maps it to one of the 20 closed ids locally), then the active ICM nest's job, then the room goal job, then none (an unscoped call, byte-identical to today). The chat job wins for that turn and does not change the nest. `job_source` (chat, nest or room) is kept in local provenance only.
- **OR-412-3 Words:** the person's need text goes to Theo too. Deliver a new canon Appendix D entry and a counsel brief. Build the leg behind its own off switch. It activates only after counsel answers. Everything else in 412 ships without waiting for it. Theo's free-text `question` on find_bottlenecks, find_whitespace and persona_card (quick-261212-p8r) belongs to this same leg.
- **OR-412-3 clarification (owner card 2026-12-15):** "Fix Theo too": Theo must actually use the question on find_bottlenecks and find_whitespace, and persona_card must work without a person's name. Theo lane work in 412.
- **D-09 Attestation scope (CTO 2026-12-15):** the theo_health no-forwarding attestation covers nest values (entry 45). Question text is the words leg: it is known to reach Aura, is disclosed to counsel (entry 48), and stays off. In the audit, the question marker is a positive control that must reach the driver, not a failure.
- **OR-412-4 Route:** reuse Theo's existing `nest` reads. Do not build a new dedicated route. Amend canon entry 45 to name these reads and the `section_kind` and `request_id` handles. Today that is recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type (digest gap 3; brain_ask takes no nest). The amendment stays inside entry 45's closed-handle rule, and the owner signs it.
- **OR-412-5 Live at the end:** the last gate turns the route on in hosted Theo and the plugin, after the owner signs as Canon Custodian on an evidence pack. The pack holds: proof of no retention and no forwarding of nest values in production, Render log retention written down, the guard tests, the brain-boundary-scan result, the clinical route off by default, and one live scoped recommend_chain answer.
- **OR-412-6 Codex:** Codex builds the Theo lane (anything needed in ~/Theo: nest on more reads if needed, retention evidence, the tag-search flag check) and is the Goldfish and owner proxy at every gate (design, each plan, final diff). Claude builds the plugin lane.
- **OR-412-7 Use Theo's newer layer:** claims, biases, recipes and job-fit get used properly (digest gaps 5, 7, 8, 9, 10). Larry shows the evidence behind a claim or bias line (source, who holds it, conditions). Larry never shows a score, rank or count.

### Technical decisions (CTO call, recorded so the planner does not reopen them)
- **D-01 section_kind (revised 2026-12-15 after Goldfish stage 5):** derive section_kind from job_id alone: the first pinned Theo canon section whose primary job is the job, else `strategy`. The active nest section never goes on the wire; it stays in local provenance. Superseded text:  use the active nest's section when Theo's canon pairs it with that job. Otherwise use the job's primary section from Theo's `nest_contract`. If Theo still answers `unknown_section`, `pair_not_primary` or `job_not_in_canon`, make one unscoped call, log a doctor WARN, and never loop.
- **D-02 Closed lists come from Theo:** pin `nest_contract` (the 12 section kinds including personas, the 20 jobs, canon_sha256) in data/theo-method-pin.json through the existing refresh script. The guard checks `section_kind` and `job_id` against the pinned contract, not against CORE_SECTIONS (digest risk: that check drops personas). Add a guard row for `nest_contract` (no arguments).
- **D-03 Guard rows:** `nest` is a typed sub-object on each nest-taking read, with three closed proofs (pinned job, pinned section kind, exact UUID v4 generated locally). Any extra key blocks. The free-text walk is unchanged. The words leg (OR-412-3) gets its own typed row, off by default.
- **D-04 Re-pin by refresh, never by hand:** run scripts/refresh-framework-names.cjs --live, then --check. Extend the doctor pin module to WARN on vocabulary_sha256 and canon_sha256 drift. The Minto recipe step_frameworks come from the refresh (digest gap 5).
- **D-05 file-a-source trigger:** the intake flows (file-meeting, vault import, research file) ask for the `file-a-source` recipe by flow, not by job match, because its user_jobs leave out file-meeting (digest gap 6). Empty step frameworks mean "practice, no method named".
- **D-06 Wording:** use Theo's job-fit marks, `anchor_kind` and `anchor_status` to choose Larry's words: the source tags "(PwS job statement)", "(job statement, not yet checked against PwS sources)" and "(draft job statement, not reviewed)". Recipes speak `offer.turn1.say` and `next_move_line` word for word.
- **D-07 Hosted tag search:** do not assume THEO_ANCHOR_SEARCH is on (digest: hosted answered lexical at 08:38Z). Gate 412-07 checks for a live `anchor_fulltext` answer. A lexical answer does not pass that check.
- **D-08 English-only tags:** Larry turns a non-English need into a short English methodology question before the Theo call. That question takes the same guard path.

### Claude's Discretion
- Plan split, wave order and test file names. Reuse the 411 fixtures and readers (`_nextMethods`, the 411 meaning reader); write no second reader.
</decisions>

<canonical_refs>
## Canonical References (MUST read before design or planning)

- .planning/HANDOFF-2026-12-15-theo-reordered-plugin-surgery.md - items 0-7, section 6 (job by relevance), section 7 (entry 45)
- .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-THEO-DIGEST.md - what Theo serves vs what the plugin reads (file:line)
- docs/MINDRIAN-CANON.md - Part 8 (lines 264-324), Appendix D entry 45 (line 884)
- /home/jsagi/Theo/docs/THEO-FOR-MINDRIANOS.md - Theo usage contract
- /home/jsagi/Theo/.planning/phases/{48..58}*/*-MOS-LEARNING.md and 58-GATE.md, 58-DEPLOY-RECORD.md
- /home/jsagi/Theo/src/mcp/content/nest-scope.ts - nest schema (strict object, slug and UUID v4 patterns, mismatch reasons)
- lib/core/part8-egress-guard.cjs, lib/core/brain-client.cjs, lib/core/theo-additive-keys.cjs, lib/core/feyminto/theo-ask.cjs, lib/core/feyminto/theo-face.cjs, lib/brain/chain-recommender.cjs, lib/mcp/tools/sensors.cjs, data/theo-method-pin.json, scripts/refresh-framework-names.cjs, skills/larry-personality/SKILL.md
- tests/test-411-*.cjs, tests/test-261213-dnf-named-framework-wins.cjs, tests/test-c8j-suggest-next-offer.cjs (must stay green)
</canonical_refs>

<code_context>
## Existing Code Insights
- The 411 meaning reader and `_isSearchLead` in lib/core/brain-client.cjs already separate leads from named rows. Extend them; do not fork them.
- suggest_next reads the goal job after the chain offer (sensors.cjs:559-570). The order flips.
- FeyMinto already builds `job_id` and `section_kind` per nest (theo-ask.cjs:135-139) but never sends them.
- The additive-key pick-lists (theo-additive-keys.cjs:24-25) drop job-fit, recipe and claim fields today.
</code_context>

<specifics>
## Gates (end to end)
1. EGM design (Elephant: 412-RESEARCH.md and 412-DESIGN.md; Goldfish: egm agents plus Codex) before /gsd-plan-phase.
2. Each plan: tests first, Codex review of the diff.
3. The final gate: the owner signs the evidence pack, both flags go on, and one live answer per path is captured. The paths are a scoped chain, a tag lead and a claim line with its source. A real-room run follows, read by the owner.
</specifics>

<deferred>
## Deferred Ideas
- Theo-side meaning search only on a tag miss (handoff open question 2): a Theo gate, outside this phase.
- A blind test of 30 questions for the tag-search recall figures: owned by Theo.
</deferred>
