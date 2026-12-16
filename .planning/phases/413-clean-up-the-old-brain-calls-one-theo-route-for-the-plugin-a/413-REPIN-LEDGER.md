---
phase: 413
kind: repin-ledger
status: W0 final at BASE_413
date: 2026-12-17
base: main d7cea321f (BASE_413)
draft_base: main d1c4f219f (2026-12-15)
---

# Phase 413 re-pin ledger (W0 final)

How this file was made: the grep of DESIGN r6 Section 4, with `part8-egress-gate|hook-deadline` added (r6 DES-5), over tests, lib/core/*.test.cjs, lib/memory, ui/mos-face tests and ui/mindrian-workspace-mod tests, at BASE_413. 112 files (draft: 108). New at BASE_413: tests/part8-egress-e2e-smoke.test.cjs (part8-egress-gate), tests/run-all-412.sh, tests/test-412-canon-text.cjs, tests/test-412-guard-words.cjs (all from Phase 412). No draft row dropped.

Decisions: keep (a mock name or a mention that stays true), re-pin (change the assertion in the commit of its change row), delete (whole file, with the change that removes its subject), edit (runner rows of deleted files only). The rule "a re-pin lands in the commit of its change row" holds. A keep row with a wave is run in that wave's gate; if it turns red there, it becomes a re-pin in that commit and the plan SUMMARY records it.

Counts: keep 59, re-pin 49, delete 2, edit 2 (112 grep rows), plus 7 named rows outside the grep (below).
Delete rows: tests/part8-egress-e2e-smoke.test.cjs (W1c, DES-5), tests/test-366-guard-navigator-release.cjs (W2c, OR-413-9). Plus the non-test deletes of DESIGN Section 7 (data/theo-tool-classes.json, lib/hmi/part8-egress-gate.cjs, ui/mindrian-workspace-mod/assets/framework-names.json).

Wave codes: W1a = C1 matcher and sanitizer; W1b = C3 class table; W1c = C1b thin hook and C1c disposition line; W1d = C2 normalize; W2c = C12 cardless lookup; W2d = C4 search; W2e = C5 shim text; W3a = C6 face mod; W3b = C7 workspace mod; W4 = C8 and C9 names; none = no 413 change touches the subject.

Shared with 414-07 (414-07 landed: no at BASE_413): hooks/hooks.json, tests/test-261029-qef-hook-timeouts.cjs, tests/fixtures/369/hook-cold-start-baseline.json, data/arbitration-rule-catalogue.json. 413-02 and 413-10 re-run this grep on those 4 files at their HEAD before the commit.

Named rows outside the grep (DESIGN Section 4):
| File | Wave | Decision | Reason |
|---|---|---|---|
| tests/test-365-never-do-gate.cjs | W2c | re-pin | DESIGN W2c named row; release card legs out |
| tests/test-mux-card-before-answer.cjs | W2c | re-pin | DESIGN W2c named row; release card legs out |
| tests/test-411-larry-text.cjs | W2c | re-pin | DESIGN W2c named row; release card text out |
| tests/test-369.26-palette-sync.cjs | W3b | re-pin | DESIGN W3 named row; verify after the asset deletion |
| tests/test-369.26-source-guards.cjs | W3b | re-pin | DESIGN W3 named row; verify after lookup.ts changes |
| tests/test-369.26-body-kit.cjs | W3b | re-pin | DESIGN W3 named row; verify after think.tsx changes |
| tests/test-391-agent-tools-naming.cjs | W4 | re-pin | DESIGN W4: its retired-name list becomes the G2 pattern |

| File | Matched names | Wave | Decision | Reason |
|---|---|---|---|---|
| lib/core/part8-egress-guard.test.cjs | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| lib/memory/brain-derivation-graceful-degradation.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/brain-derivation.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/brain-md-staleness.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/dual-graph-health.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/explain-decision-command.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/nav-dial.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/navigation-engine-core.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/navigation-invariants.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/run-feynman-tests.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid; its retired-name fixtures are excluded from G2 by name |
| lib/memory/test-rs-brain-substrate-shape.cjs | smartSearch | W2d | re-pin | Test 8 (Pinecone quota branch) deleted with the rs-brain-substrate branch (C4) |
| lib/memory/test-rs-brain-substrate.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/user-md-persona.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| lib/memory/userpromptsubmit-integration.test.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| tests/agentshield-sessionstart-hook.test.cjs | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/fixtures/366-theo-replay/bottleneck-hunt.json | MOS_366_LIVE | W2c | keep | replay fixture; its note quotes the historical MOS_366_LIVE recording; the replay seam MOS_366_THEO_REPLAY stays |
| tests/fixtures/369/hook-cold-start-baseline.json | part8-egress-guard-hook, pws-brain-mcp | W1a, W1c | re-pin | DESIGN named row; the Part 8 hook row is regenerated; shared with 414-07 |
| tests/fixtures/392-part8-replay/route-matrix.json | BRAIN_SHAPED_TOOL_MATCHER, PWS_Brain, PWS_brain, mcp__theo__, pws-brain-mcp | W1a | re-pin | fixture of test-396-theo-route-matrix; rows for theo and retired names become out of scope |
| tests/part8-egress-e2e-smoke.test.cjs | part8-egress-gate | W1c | delete | DESIGN r6 DES-5: tests lib/hmi/part8-egress-gate.cjs, which C1b deletes |
| tests/part8-egress-guard-hook.test.cjs | BRAIN_SHAPED_TOOL_MATCHER, PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, part8-egress-gate, part8-egress-guard-hook | W1a, W1c | re-pin | DESIGN W1c named row: F.1 gate legs deleted with lib/hmi/part8-egress-gate.cjs; brain-shaped legs out (W1a) |
| tests/run-all-196.sh | mcp__theo__, part8-egress-gate, part8-egress-guard-hook | W1c | edit | delete the part8-egress-e2e-smoke row (:139) |
| tests/run-all-339.sh | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/run-all-345.sh | mcp__theo__ | none | keep | tripwire asserts no mcp__theo__ in lib/; still true |
| tests/run-all-366.sh | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/run-all-3692.sh | part8-egress-guard-hook | W2c | edit | delete the test-366-guard-navigator-release row |
| tests/run-all-412.sh | part8-egress-guard-hook | none | keep | runner row names the hook path; no file deleted |
| tests/test-239-brain-tool-liveness.cjs | BRAIN_SHAPED_TOOL_MATCHER, part8-egress-guard-hook, pws-brain-mcp | W1a | re-pin | reads BRAIN_SHAPED_TOOL_MATCHER and the hooks.json matcher; retarget to BRAIN_TOOL_MATCHER |
| tests/test-239-pii-sanitizer-liveness.cjs | isBrainShapedTool, part8-egress-guard-hook | W1a | re-pin | DESIGN named row: isBrainShapedTool legs to isBrainTool |
| tests/test-239-verify-release-section-18.cjs | part8-egress-guard-hook, pws-brain-mcp | W1a | re-pin | DESIGN named row :174-225 (hooks.json matcher) |
| tests/test-245-brain-envelope-shape.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-245-egress-contentless.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | re-pin | DESIGN W1c named row |
| tests/test-245-skill-frontmatter-inert-keys.cjs | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/test-246-census-guard.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-247-brain-client-403.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| tests/test-252-guard-census.cjs | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-260906-fda-known-tool-shapes.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-260906-gr1-brain-shaped-tool-gate.cjs | BRAIN_SHAPED_TOOL_MATCHER, PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, isShimBackedBrainTool, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a | re-pin | DESIGN named row :224-266 retarget to isBrainTool (leg M1) |
| tests/test-260917-dgf-part8-hook-disposition.cjs | PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, isShimBackedBrainTool, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a, W1c | re-pin | DESIGN W1c named row; isBrainShapedTool and isShimBackedBrainTool legs out in W1a |
| tests/test-261029-qef-hook-timeouts.cjs | part8-egress-guard-hook, pws-brain-mcp | W1a | re-pin | DESIGN named row; shared with 414-07 (re-run the grep first) |
| tests/test-261118-o1d-brain-origin-doctor.cjs | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/test-261118-q35-hebrew-typed-proof.cjs | isBrainShapedTool, pws-brain-mcp | W1a | re-pin | reads isBrainShapedTool for retired names; owner ruling q35 superseded by OR-413-3/7 for the hook scope |
| tests/test-261118-vbv-hook-telemetry-queue.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | re-pin | DESIGN W1c named row: queue row legs keep; refusal exits become exit 0 |
| tests/test-261118-x1g-multilingual-typed-proof.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-261215-q02-part8-log-only.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a, W1c | re-pin | H4 delete (W1a, mcp__theo__ out of scope); H1-H3, H5, H6, H9 to logOnly (W1c); H10, H12 keep |
| tests/test-339-269-05-checklist.sh | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/test-339-cross-repo-note.sh | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-339-origin-single-source.cjs | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/test-341-eureka-no-brain-reach.cjs | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/test-354-egress-typed-question.cjs | smartSearch | W2d | re-pin | B2 pins smartSearch; verify it passes with the alias (C4) and re-pin if it reads the old body |
| tests/test-361-egress-shapes.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-363-structure.cjs | mcp__theo__ | none | keep | asserts mcp__theo__ is absent from a file; still true |
| tests/test-366-gated-term-release.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY, answerRelease, navigator_released, releaseCard, releaseTerm | W2c | re-pin | gate legs deleted; releaseTerm without gate and confirm legs kept (OR-413-9) |
| tests/test-366-guard-navigator-release.cjs | _proveNavigatorRelease, mcp__theo__, navigator_released, part8-egress-guard-hook | W2c | delete | arm 3c deleted; OR-413-9 (card dropped) |
| tests/test-366-mcp-plan-only.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY | W2c | re-pin | DESIGN W2c named row; MOS_366_LIVE no longer needed for the lookup |
| tests/test-366-mcp-release-route.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY, navigator_released, releaseTerm, transportFromEnv | W2c | re-pin | release_offers and gate route deleted; the default-run lookup legs are the new route (OR-413-9) |
| tests/test-369.26-part8.cjs | inCanon, isCanonicalHandle | W3b | re-pin | DESIGN W3 named row (:20-23, :113 and the rest): isCanonicalHandle to isHandleShape, CALL_LITERAL to brain_ask with method_view |
| tests/test-3692-closure.cjs | part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-3692-guard-survey-gate.cjs | part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-3692-lexicon-generic-entries.cjs | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-3692-theo-verdict.cjs | part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-36925-brief.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| tests/test-36925-next-move.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| tests/test-36925-room-read.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| tests/test-36925-theo-wiring.cjs | smartSearch | W2d | keep | smartSearch stays exported as an alias of search (C4), so a call or stub of smartSearch stays valid |
| tests/test-3696-holds-by.cjs | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-380-egress.cjs | mcp__theo__, shimOnlyExcerpt | W3a | re-pin | DESIGN W3 named row: shimOnlyExcerpt and the RAW route legs out |
| tests/test-386-audit-probe-gate.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-386-b2-brain-write-blocked.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1c | keep | brain_write stays refused with exit 2 and the fixed text (C1b); mcp__theo__ case verified in the gate |
| tests/test-386-folder-memory-lazy-timeline.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-386-guard-fails-closed.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | re-pin | DESIGN W1c named row: deadline legs deleted (host timeout is the deadline, DESIGN C1b r6) |
| tests/test-386-job-key-shortcut.cjs | pws-brain-mcp | none | keep | DIRECT names a retired server as a negative case of the job-key shortcut; still true |
| tests/test-386-sprouts-required-outcome.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook, pws-brain-mcp | W1c | re-pin | DESIGN W1c named row :207, :246 (sprouts_required exits gone) |
| tests/test-386-typed-theo-allow-arms.cjs | mcp__theo__, pws-brain-mcp | none | keep | guard.classify with theo and retired prefixes; classify typed arms are unchanged by C1 and C3 (class table branches are separate) |
| tests/test-386-web-credential-hook.cjs | part8-egress-guard-hook, pws-brain-mcp | W1c | keep | runs unchanged in the W1c gate (DESIGN DES-8) |
| tests/test-391-hooks-contract.cjs | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-395-egress-body.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook, smartSearch | W1c, W2d | re-pin | P6 smartSearch alias (W2d); hook legs run on the shim name and log only (W1c) |
| tests/test-395-egress-leaks.cjs | PART8_FORCE_BRAIN_AVAILABLE, isBrainShapedTool, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a, W1c | re-pin | DESIGN W1c named row; isBrainShapedTool use out in W1a |
| tests/test-396-bypass-5-theo-tool-arms.cjs | BRAIN_SHAPED_TOOL_MATCHER, PART8_FORCE_BRAIN_AVAILABLE, PWS_Brain, PWS_brain, _theoToolClass, isBrainShapedTool, mcp__theo__, operational_tool, part8-egress-guard-hook, pws-brain-mcp, theo-tool-classes | W1a, W1b | re-pin | DESIGN named row: brain-shaped matcher legs (W1a) and class table legs (W1b) out |
| tests/test-396-email-regex-linear.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-396-loop-l3-recombine.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-396-session-owned-lexicon.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-396-theo-route-matrix.cjs | BRAIN_SHAPED_TOOL_MATCHER, PWS_Brain, PWS_brain, mcp__theo__, part8-egress-guard-hook, pws-brain-mcp | W1a | re-pin | DESIGN named row: the route matrix pins the brain-shaped matcher; retarget to BRAIN_TOOL_MATCHER |
| tests/test-396-typed-shape-arm.cjs | mcp__theo__ | none | keep | guard.classify with an mcp__theo__ toolName; classify is unchanged by C1 |
| tests/test-400-3-guard-deadline.cjs | hook-deadline, mcp__theo__, part8-egress-guard-hook | W1c | re-pin | DESIGN W1c named row: deadline legs deleted (host timeout is the deadline, DESIGN C1b r6) |
| tests/test-400-3-lexicon-cache.cjs | mcp__theo__, part8-egress-guard-hook | W1c | re-pin | hook legs that expect exit 2 for a shim block become exit 0 with 1 log line (OR-413-7); classify legs keep |
| tests/test-401-keep-list.cjs | BRAIN_SHAPED_TOOL_MATCHER, part8-egress-guard-hook, pws-brain-mcp, theo-tool-classes | W1a, W2c, W4 | re-pin | L1 deleted; KEEP_A and EXPECTED_K recomputed in each wave that touches a listed file (r3 M5) |
| tests/test-401-no-brain-preapproval.cjs | mcp__theo__ | W1a | re-pin | Q6 arm "theo server": PB1 stops matching mcp__theo__ (CG1); keep the arm only if PB2 still flags it, else drop it with OR-413-3 |
| tests/test-404-part8-walk-arm.cjs | PART8_FORCE_BRAIN_AVAILABLE, part8-egress-guard-hook | W1c | re-pin | DESIGN W1c named row: A5-A7 expect exit 2 for a block; become exit 0 with 1 line (log_only) |
| tests/test-411-canon-release.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY, mintReleaseGate | W2c | re-pin | card text legs deleted; lookup and did_you_mean legs kept |
| tests/test-412-canon-text.cjs | theo-tool-classes | W1b | keep | a comment that names the class table; no assertion reads the file |
| tests/test-412-file-a-source.cjs | mcp__theo__ | none | keep | guard.classify with an mcp__theo__ toolName; classify is unchanged by C1 |
| tests/test-412-guard-nest.cjs | auth_tool, mcp__theo__, operational_tool | W1b | re-pin | DESIGN W1b named row (:273-280 operational_tool and auth_tool legs out) |
| tests/test-412-guard-reserved-order.cjs | _resetToolClassTableForTest, auth_tool, mcp__theo__, operational_tool, theo-tool-classes | W1b | re-pin | DESIGN W1b named row (:74, :79-85, :122-124, :269-288 class table legs out) |
| tests/test-412-guard-schemas.cjs | mcp__theo__ | W1b | re-pin | DESIGN W1b named row; verify classify legs after the class table goes |
| tests/test-412-guard-words.cjs | PART8_FORCE_BRAIN_AVAILABLE, mcp__theo__, part8-egress-guard-hook | W1a, W1c | re-pin | G1b hook half to the shim name (W1a, OR-413-3); G1c hook half to exit 0 with a proceeded line (W1c, log_only) |
| tests/test-auto-explore-canon-part-8.cjs | inCanon | none | keep | the hit is emitBrainCanonDrift / a canon-drift field, not the mod inCanon function; subject unchanged |
| tests/test-auto-explore-event-types.cjs | inCanon | none | keep | the hit is emitBrainCanonDrift / a canon-drift field, not the mod inCanon function; subject unchanged |
| tests/test-auto-explore-telemetry.cjs | inCanon | none | keep | the hit is emitBrainCanonDrift / a canon-drift field, not the mod inCanon function; subject unchanged |
| tests/test-brain-canon-drift-event.cjs | inCanon | none | keep | the hit is emitBrainCanonDrift / a canon-drift field, not the mod inCanon function; subject unchanged |
| tests/test-brain-response-sanitize.cjs | BRAIN_SHAPED_TOOL_MATCHER, part8-egress-guard-hook, pws-brain-mcp | W1a | re-pin | DESIGN named row :307-327 retarget to isBrainTool (leg M1) |
| tests/test-btm-theo-is-the-brain.cjs | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/test-canon-entry-40-corpus-figures-floor.cjs | pws-brain-mcp | W4 | keep | pins that the retired host stays retired or quotes history; still true after C8 and C9; runs in the W4 gate |
| tests/test-part8-name-class-methodology-names.cjs | part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| tests/test-research-run-session-binding.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY | W2c | re-pin | DESIGN W2c named row; the basket now runs the lookup by default |
| tests/test-seed104-room-check-tokens.cjs | MOS_366_LIVE, MOS_366_THEO_REPLAY | W2c | re-pin | DESIGN W2c named row; the basket now runs the lookup by default |
| tests/test-tr-shim.cjs | mcp__theo__, part8-egress-guard-hook | W1c | keep | names or spawns the hook on a shim name and expects proceed or a classify result; the thin hook keeps that; PART8_FORCE_BRAIN_AVAILABLE becomes an unread env var; verified in the W1c gate |
| ui/mindrian-workspace-mod/tests/think-help.test.tsx | isCanonicalHandle | W3b | re-pin | DESIGN C7 named lines: canon legs deleted, guidanceFromReply legs in |
| ui/mos-face/tests/colors.test.tsx | mcp__theo__ | none | keep | mock tool name in an engine test; not a call |
| ui/mos-face/tests/copy.test.tsx | mcp__theo__ | none | keep | mock tool name in an engine test; not a call |
| ui/mos-face/tests/egress.test.ts | shimOnlyExcerpt | W3a | re-pin | DESIGN C6 named lines: shimOnlyExcerpt legs out |
| ui/mos-face/tests/face-events.test.ts | mcp__theo__ | none | keep | mock tool name in an engine test; not a call |
| ui/mos-face/tests/support.ts | mcp__theo__ | W3a | re-pin | DESIGN C6 :298-299 (mock tool route) |
