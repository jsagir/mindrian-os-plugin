---
phase: 413
kind: repin-ledger
status: W0 draft (preliminary; the W0 plan refreshes it at the 412-20 HEAD and ends in a review checkpoint)
date: 2026-12-15
base: main d1c4f219f
---

# Phase 413 re-pin ledger (W0 draft)

How this file was made: the grep of DESIGN r4 Section 4 over tests, lib/core/*.test.cjs, lib/memory, ui/mos-face tests and ui/mindrian-workspace-mod tests. 108 files at d1c4f219f.

Decisions: keep (a mock name or a mention that stays true), re-pin (change the assertion in the commit of its change row), delete (whole file), edit (runner rows), review (decided in W0 by reading the hit; default re-pin). A row that names more than one wave is touched in each of those commits.

Wave codes: W1a = C1 matcher and sanitizer; W1b = C3 class table; W1c = C1b thin hook and C1c disposition line; W1d = C2 normalize; W2c = C12 cardless lookup; W2d = C4 search; W2e = C5 shim text; W3 = C6 and C7 mods; W4 = C8 and C9 names.

Rows with a decided reason (from DESIGN r4 Section 4):
- tests/test-261215-q02-part8-log-only.cjs: H1 to H6 and H9 re-pin (W1a: H4 runs the hook on mcp__theo__brain_ask, now out of scope, delete the leg; W1c: H1 to H3, H5, H6, H9 to logOnly()); H10 and H12 keep.
- tests/test-412-guard-words.cjs (exists after 412-07): G1b hook half re-pin to `mcp__plugin_mos_mindrian-brain__brain_ask` (W1a, OR-413-3); G1c hook half re-pin to exit 0 with a `refused` line (W1c, OR-413-7). 413 supersedes the hook clause of the 412-07 must-have (412-07-PLAN.md:17).
- tests/test-386-sprouts-required-outcome.cjs :207, :246: re-pin to the `block` line (W1c).
- 412-04 N3 hook-scope legs: delete (W1a; T-412-13 retired by OR-413-3 and OR-413-7).
- tests/test-401-keep-list.cjs: L1 delete (W1a); KEEP_A and EXPECTED_K recomputed in W1a, W2c and W4 (r3 M5).

Runners to edit (rows of deleted files only): tests/test-366-guard-navigator-release.cjs is deleted whole (W2c, guard arm 3c gone), so delete tests/run-all-366.sh:115 and tests/run-all-3692.sh:147 (a `run` row, not `run_if`). The other release suites are re-pinned, so their rows in run-all-366.sh:116-117 and run-all-411.sh:55, :94-95 stay.

| File | Matched names | Wave | Decision | Reason |
|---|---|---|---|---|
| lib/core/part8-egress-guard.test.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| lib/memory/brain-derivation-graceful-degradation.test.cjs | smartSearch | W2d | review |  |
| lib/memory/brain-derivation.test.cjs | smartSearch | W2d | review |  |
| lib/memory/brain-md-staleness.test.cjs | smartSearch | W2d | review |  |
| lib/memory/dual-graph-health.test.cjs | smartSearch | W2d | review |  |
| lib/memory/explain-decision-command.test.cjs | smartSearch | W2d | review |  |
| lib/memory/nav-dial.test.cjs | smartSearch | W2d | review |  |
| lib/memory/navigation-engine-core.test.cjs | smartSearch | W2d | review |  |
| lib/memory/navigation-invariants.test.cjs | smartSearch | W2d | review |  |
| lib/memory/run-feynman-tests.cjs | smartSearch | W2d | review |  |
| lib/memory/test-rs-brain-substrate-shape.cjs | smartSearch | W2d | review |  |
| lib/memory/test-rs-brain-substrate.cjs | smartSearch | W2d | review |  |
| lib/memory/user-md-persona.test.cjs | smartSearch | W2d | review |  |
| lib/memory/userpromptsubmit-integration.test.cjs | smartSearch | W2d | review |  |
| tests/agentshield-sessionstart-hook.test.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/fixtures/366-theo-replay/bottleneck-hunt.json | MOS_366_LIVE | W2c | review |  |
| tests/fixtures/369/hook-cold-start-baseline.json | part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/fixtures/392-part8-replay/route-matrix.json | BRAIN_SHAPED_TOOL_MATCHER, PWS_Brain, PWS_brain, mcp__theo__, pws-brain-mcp | W1a/W1c | review |  |
| tests/part8-egress-guard-hook.test.cjs | BRAIN_SHAPED_TOOL_MATCHER, PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/run-all-196.sh | mcp__theo__, part8-egress-guard-hook | W1a/W1c | edit | runner; edit only rows of deleted files |
| tests/run-all-339.sh | pws-brain-mcp | W1a/W1c | edit | runner; edit only rows of deleted files |
| tests/run-all-345.sh | mcp__theo__ | W1a/W1c | edit | runner; edit only rows of deleted files |
| tests/run-all-366.sh | pws-brain-mcp | W1a/W1c | edit | runner; edit only rows of deleted files |
| tests/run-all-3692.sh | part8-egress-guard-hook | W1a/W1c | edit | runner; edit only rows of deleted files |
| tests/test-239-brain-tool-liveness.cjs | BRAIN_SHAPED_TOOL_MATCHER, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-239-pii-sanitizer-liveness.cjs | isBrainShapedTool, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-239-verify-release-section-18.cjs | part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-245-brain-envelope-shape.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-245-egress-contentless.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-245-skill-frontmatter-inert-keys.cjs | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-246-census-guard.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-247-brain-client-403.cjs | smartSearch | W2d | review |  |
| tests/test-252-guard-census.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-260906-fda-known-tool-shapes.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-260906-gr1-brain-shaped-tool-gate.cjs | BRAIN_SHAPED_TOOL_MATCHER, PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, isShimBackedBrainTool, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-260917-dgf-part8-hook-disposition.cjs | PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, isShimBackedBrainTool, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-261029-qef-hook-timeouts.cjs | part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-261118-o1d-brain-origin-doctor.cjs | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-261118-q35-hebrew-typed-proof.cjs | isBrainShapedTool, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-261118-vbv-hook-telemetry-queue.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-261118-x1g-multilingual-typed-proof.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-261215-q02-part8-log-only.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a,W1c | re-pin | H1-H6 and H9 to a shim name or the new logOnly(); H10, H12 keep |
| tests/test-339-269-05-checklist.sh | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-339-cross-repo-note.sh | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-339-origin-single-source.cjs | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-341-eureka-no-brain-reach.cjs | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-354-egress-typed-question.cjs | smartSearch | W2d | review |  |
| tests/test-361-egress-shapes.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-363-structure.cjs | mcp__theo__ | W1a/W1c | review |  |
| tests/test-366-gated-term-release.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY, answerRelease, navigator_released, releaseCard, releaseTerm | W2c | re-pin | gate legs deleted; releaseTerm without gate and confirm legs kept |
| tests/test-366-guard-navigator-release.cjs | _proveNavigatorRelease, mcp__theo__, navigator_released, part8-egress-guard-hook | W2c | delete | arm 3c deleted; OR-413-9 (card dropped) |
| tests/test-366-mcp-plan-only.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY | W2c | review |  |
| tests/test-366-mcp-release-route.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY, navigator_released, releaseTerm, transportFromEnv | W2c | re-pin | release_offers and gate route deleted; keep the default-run lookup legs as the new route (OR-413-9) |
| tests/test-369.26-part8.cjs | inCanon, isCanonicalHandle | W3 | review |  |
| tests/test-3692-closure.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-3692-guard-survey-gate.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-3692-lexicon-generic-entries.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-3692-theo-verdict.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-36925-brief.cjs | smartSearch | W2d | review |  |
| tests/test-36925-next-move.cjs | smartSearch | W2d | review |  |
| tests/test-36925-room-read.cjs | smartSearch | W2d | review |  |
| tests/test-36925-theo-wiring.cjs | smartSearch | W2d | review |  |
| tests/test-3696-holds-by.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-380-egress.cjs | mcp__theo__, shimOnlyExcerpt | W1a/W1c, W3 | review |  |
| tests/test-386-audit-probe-gate.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-386-b2-brain-write-blocked.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-386-folder-memory-lazy-timeline.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-386-guard-fails-closed.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-386-job-key-shortcut.cjs | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-386-sprouts-required-outcome.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-386-typed-theo-allow-arms.cjs | mcp__theo__, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-386-web-credential-hook.cjs | part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-391-hooks-contract.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-395-egress-body.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook, smartSearch | W1a/W1c, W2d | review |  |
| tests/test-395-egress-leaks.cjs | PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-396-bypass-5-theo-tool-arms.cjs | BRAIN_SHAPED_TOOL_MATCHER, PART8_FORCE_BRAIN_AVAILABLE, PWS_Brain, PWS_brain, _theoToolClass, isBrainShapedTool, mcp__theo__, operational_tool, part8-egress-guard-hook, pws-brain-mcp, theo-tool-classes | W1a/W1c, W1b | review |  |
| tests/test-396-email-regex-linear.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-396-loop-l3-recombine.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-396-session-owned-lexicon.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-396-theo-route-matrix.cjs | BRAIN_SHAPED_TOOL_MATCHER, PWS_Brain, PWS_brain, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-396-typed-shape-arm.cjs | mcp__theo__ | W1a/W1c | review |  |
| tests/test-400-3-guard-deadline.cjs | mcp__theo__, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-400-3-lexicon-cache.cjs | mcp__theo__, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-401-keep-list.cjs | BRAIN_SHAPED_TOOL_MATCHER, part8-egress-guard-hook, pws-brain-mcp, theo-tool-classes | W1a,W2c,W4 | re-pin | L1 deleted; KEEP_A/EXPECTED_K recomputed in each wave that touches a listed file (r3 M5) |
| tests/test-401-no-brain-preapproval.cjs | mcp__theo__ | W1a/W1c | review |  |
| tests/test-404-part8-walk-arm.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-411-canon-release.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY, mintReleaseGate | W2c | re-pin | card text legs deleted; lookup and did_you_mean legs kept |
| tests/test-412-file-a-source.cjs | mcp__theo__ | W1a/W1c | review |  |
| tests/test-412-guard-nest.cjs | auth_tool, mcp__theo__, operational_tool | W1a/W1c, W1b | review |  |
| tests/test-412-guard-reserved-order.cjs | _resetToolClassTableForTest, auth_tool, mcp__theo__, operational_tool, theo-tool-classes | W1a/W1c, W1b | review |  |
| tests/test-412-guard-schemas.cjs | mcp__theo__ | W1a/W1c | review |  |
| tests/test-auto-explore-canon-part-8.cjs | inCanon | W3 | review |  |
| tests/test-auto-explore-event-types.cjs | inCanon | W3 | review |  |
| tests/test-auto-explore-telemetry.cjs | inCanon | W3 | review |  |
| tests/test-brain-canon-drift-event.cjs | inCanon | W3 | review |  |
| tests/test-brain-response-sanitize.cjs | BRAIN_SHAPED_TOOL_MATCHER, part8-egress-guard-hook, pws-brain-mcp | W1a/W1c | review |  |
| tests/test-btm-theo-is-the-brain.cjs | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-canon-entry-40-corpus-figures-floor.cjs | pws-brain-mcp | W1a/W1c | review |  |
| tests/test-part8-name-class-methodology-names.cjs | part8-egress-guard-hook | W1a/W1c | review |  |
| tests/test-research-run-session-binding.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY | W2c | review |  |
| tests/test-seed104-room-check-tokens.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY | W2c | review |  |
| tests/test-tr-shim.cjs | mcp__theo__, part8-egress-guard-hook | W1a/W1c | review |  |
| ui/mindrian-workspace-mod/tests/think-help.test.tsx | isCanonicalHandle | W3 | review |  |
| ui/mos-face/tests/colors.test.tsx | mcp__theo__ | W1a/W1c | keep | mock tool name in an engine test; not a call |
| ui/mos-face/tests/copy.test.tsx | mcp__theo__ | W1a/W1c | keep | mock tool name in an engine test; not a call |
| ui/mos-face/tests/egress.test.ts | shimOnlyExcerpt | W3 | review |  |
| ui/mos-face/tests/face-events.test.ts | mcp__theo__ | W1a/W1c | keep | mock tool name in an engine test; not a call |
| ui/mos-face/tests/support.ts | mcp__theo__ | W1a/W1c | review |  |
