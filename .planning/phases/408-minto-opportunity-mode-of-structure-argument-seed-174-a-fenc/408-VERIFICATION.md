---
phase: 408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc
verified: 2026-12-11T20:10:47Z
head: 9a9451957
start_tag: rollback/minto-opportunity-mode-start (commit 1a3cf8da9)
status: human_needed
score: 20/20 must-haves verified in code and tests (16 MOM requirements, 4 owner rulings); live parts routed to human verification
overrides_applied: 0
warnings:
  - id: W1
    kind: doc-drift
    summary: "Design revision 4 and 408-CONTEXT section K still name the agent record key `thoughts`; the code, the fixtures and the tests use `worksheet` (plan 408-10, owner ruling 2026-12-11). No file lists this drift."
    files:
      - "docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md line 171 (seven thoughts, eight thoughts)"
      - ".planning/phases/408-minto-opportunity-mode-of-structure-argument-seed-174-a-fenc/408-CONTEXT.md lines 170 and 172 (key `thoughts`)"
    fix: "Doc update only: rename to `worksheet` (seven rows, eight rows) and cite plan 408-10 and the owner ruling."
  - id: W2
    kind: doc-drift
    summary: "Design 3.1 (CTO-23, frontmatter in full) states the agent description 'Reason in a fresh context ...' (161 bytes); the agent now reads 'Fill one worksheet of the opportunity pyramid ...' (157 bytes, plan 408-10)."
    files:
      - "docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md lines 148 and 167"
    fix: "Doc update only."
  - id: W3
    kind: masked-test-growth
    summary: "Known red 'review lists (V1, V2)' is not purely pre-existing. V1 list job-lines-not-after-comment now misses agents/decision-auditor.md AND agents/opportunity-pyramid-reasoner.md; at the start tag it missed only agents/decision-auditor.md. The runner signature ('computed framework-statements', a V2 text) does not detect the growth."
    files:
      - ".planning/phases/400-job-sentences-with-three-stored-slots-on-every-capability-a-/400-LABEL-REVIEW.md line 83 and 84 (list and count 29)"
      - "tests/run-all-408.sh line 160 (run_known signature)"
    fix: "Add agents/opportunity-pyramid-reasoner.md (and agents/decision-auditor.md, the Phase 407 precedent) to the list and set the count, or record the growth as accepted. Same pattern as Phase 407."
  - id: W4
    kind: runner-side-effect
    summary: "bash tests/run-all-408.sh touches real rooms. The wrapper payload_ceiling_hygiene_only runs tests/test-341-payload-ceiling.cjs and run-harness --check without HOME isolation; policy gate-graph-derive-health runs check-graph-derive-health --all, which opens every registered room.db. This verification run changed the mtime of room.db-shm in at least 12 rooms under ~/MindrianRooms at 22:08:54 and 22:09:01 local time. No room content changed (WAL shared-memory file only). 408-10 SUMMARY names it and leaves it."
    files:
      - "tests/run-all-408.sh lines 189 and 198"
      - "tests/test-341-payload-ceiling.cjs lines 81 and 143 (pre-existing test)"
    fix: "Run that wrapper with HOME and MINDRIAN_ROOMS_HOME set to a scratch folder, or drop the extra run-harness call in the wrapper."
human_verification:
  - test: "Run /mos:structure-argument opportunity end to end in a real local Claude Code session on a scratch room, with a person at every card."
    expected: "S0 reads once; no tool runs between S0 and S14 except the reasoner dispatch, the cards and the script; the pyramid renders with the method line; the filing card shows 'File the pyramid' and 'File nothing'; the receipt shows candidates at lifecycle candidate."
    why_human: "The live run of plan 408-10 drove the model legs with `claude -p` and a driver; it did not run the command block inside a Claude Code session, so the S0-to-S14 tool rule and the chain-run fence are proven only as text (T3)."
  - test: "In the same session, dispatch the reasoner through the Agent tool (subagent_type opportunity-pyramid-reasoner, or the scoped name mos:opportunity-pyramid-reasoner)."
    expected: "Both jobs return valid JSON with the `worksheet` key; no safeguard refusal; transparency.isolation reads agent."
    why_human: "Plan 408-10 dispatched the agent body as a `claude -p --system-prompt` run. The Agent tool route, the frontmatter (tools Read, omitClaudeMd, model inherit) and the bare-name or scoped-name resolution were not exercised."
  - test: "Answer the S14 next-move card."
    expected: "Three options (challenge the assumptions, keep sharpening, stop) and the fixed line 'The candidates are saved as proposed opportunities. The qualify step is not live yet, so they wait.'"
    why_human: "S14 is an AskUserQuestion card; the driver has no stand-in; NOT RUN in 408-09 and 408-10."
  - test: "Answer the S5a question card and the S12 filing cards as a person on the AskUserQuestion rung (not through a driver gate_answer)."
    expected: "S5a offers keep, alternative 1, alternative 2, reword; S12 cards never take the elicitation rung (CTO-32); the receipt reads gate_answered_via mcp_relayed."
    why_human: "In the live run the driver stood in for the person (S5a keep; S12 answers over MCP)."
  - test: "Desktop chat: run the opportunity mode in chat."
    expected: "The short form runs; the two labels show ('The Complication and the categories were reasoned in this conversation, not by a separate fresh reader.' and 'This pyramid was not checked by the validator.'); the method line shows; nothing is filed; the reply says filing runs from Claude Code."
    why_human: "Surface behaviour; no automated harness for the chat."
  - test: "Desktop Code tab, local session and cloud session."
    expected: "Local: same as the CLI. Cloud: the pyramid shows and nothing is filed, with the no-room line."
    why_human: "Surface behaviour; not run."
  - test: "Run-methodology prompt with structure-argument-opportunity on a host."
    expected: "The new reference loads; its first section says it files nothing over MCP."
    why_human: "T24 proves the route in process; a host load is not proven."
---

# Phase 408: Minto opportunity mode of structure-argument (SEED-174) Verification Report

**Phase Goal:** /mos:structure-argument gains a fourth fork value, opportunity: a fenced block runs the owner's Minto pure-logic method (five phases, no answer, an isolated reasoner for the Complication and the categories, every line tagged reasoning or room), shows the pyramid with the decision 18 line, and files the pyramid and the chosen candidates from Claude Code only, through the close-loop writer, behind a gate receipt bound to the exact card text; the general card and the commit door refuse unqualified candidates; zero run-time Theo calls.
**Verified:** 2026-12-11T20:10:47Z at HEAD 9a9451957
**Status:** human_needed
**Re-verification:** No. Initial verification.

## Goal Achievement

The code delivers the goal. Each owner ruling and each MOM requirement has code and a passing test leg. The open items are 4 warnings (2 doc-drift items, 1 known red that grew, 1 runner side effect) and 7 human checks. No must-have failed.

### Runner result (this verification, PROVEN)

`bash tests/run-all-408.sh` exit 0: `PASSED=57 FAILED=0 SKIPPED=0 KNOWN=5`. Log: /tmp/claude-1000/s/295605194505/scratchpad/verify408/run-all-408.log.
Legs: test-408-writers 58/0, doors 23/0, module 188/0, agent 137/0, reference 67/0, script-read 63/0, script-file 33/0, part8 7/0, surface 138/0; test-223-close-loop 45/0; test-223-intel-pipeline 39/0; test-261006-0hl-close-loop-cli 13/0; test-389-seed-structure 91/0; test-389-share 49/0; all 7 generator and shape checks pass; job sentences agents 19/19.

### Owner rulings

| # | Ruling | Status | Code | Test leg |
|---|--------|--------|------|----------|
| OR-1 | Bank them, close doors | VERIFIED | Banked at candidate: lib/core/close-loop-writer.cjs `writeCandidatesOnly` calls `writeOpportunityNode` with `lifecycle: 'candidate'`, `epistemic_type: 'hypothesis'`; edges `review_status: 'proposed'`. Door 1: lib/mcp/tools/gate.cjs `_promoteCardSubject` returns `opportunity_not_qualified` for an opportunity whose lifecycle is not qualified, explored or promoted (parse failure counts as not qualified), before the floor branch; `_maybeLogGateOutcome` skips an approve on an unqualified opportunity and still logs a reject. Door 2: lib/core/navigation/decision-audit.cjs `openCommitDraft` refuses `about_node_not_qualified` right after `about_node_unknown`; `commitReadiness` refuses it right after `commit_confirmed_elsewhere` and before the `o.overrideMode === true` branch. | test-408-doors D1-1 to D1-6, D2-1 to D2-9 (D2-5 override leg, D2-6 order leg); test-355 Case A and B; test-365 G6; test-408-script-file L1 (lifecycle, proposed, hypothesis); live 6b, 8a, 8b |
| OR-2 | Read once, then tag | VERIFIED (code); live behaviour HUMAN | lib/core/opportunity-pyramid.cjs `checkRecord` rule 3 (every L3 point tag is `reasoning` or `room:<id>` with the id in `room_sources`) and rule 4 (no digit 0-9 in `text` or `suggests` of a `reasoning` point, none in any L2 or L1 string). `renderBody` prints every L3 line as `- [<tag>] <text>`. The command block states the S0-to-S14 tool rule. Scope note: the tag applies to the L3 evidence lines (design 4.2 rule 3); L1, L2 and the method phases carry no tag but carry the no-digit rule. | test-408-module M3, M4 (rules 3, 4); test-408-surface U4, U5 (tool rule, T3); live check 4 and the filed artifact (tags shown) |
| OR-3 | One small card | VERIFIED (text); live HUMAN | commands/structure-argument.md S5a: one AskUserQuestion F.1 card (keep, alternative 1, alternative 2, reword), one reword round, "After this card there is no stop until filing." HITL stage "opportunity question" F.1. | test-408-surface U legs on S5a and the stages (U10, U11); check-shape-declaration --check |
| OR-4 | Add one help line; exact words | VERIFIED | commands/structure-argument.md line 4 `help_jtbd: "Build a Minto-Pyramid argument from your room's evidence, or map the opportunities around a stuck problem."` and line 25 `job_when: "my argument feels muddled or my stuck problem has only fixes"`. Exact string match PROVEN (python substring test True, True). Mirror skills/structure-argument/SKILL.md lines 5 and 26 equal; data/command-registry.json `job_sentence.when` equal; the UI copy is byte-equal to data/command-registry.json (cmp). | test-408-surface U12 to U16; test-389-seed-structure 4.7 (PIN_JTBD 106 bytes); test-400 S2 |

### Requirements

| Requirement | Plan | Description | Status | Code | Test leg |
|-------------|------|-------------|--------|------|----------|
| MOM-01 | 408-01 | `writeOpportunityNode` optional `epistemic_type` | VERIFIED | lib/core/navigation/typed-opportunity.cjs `OPPORTUNITY_EPISTEMIC_TYPES`; refusal `invalid_epistemic_type` before any write; default `recommendation` | test-408-writers W1 to W5 (T18) |
| MOM-02 | 408-01 | `writeCloseLoop` `candidateOnly` | VERIFIED | close-loop-writer.cjs `writeCandidatesOnly`: `candidate_only_mixed_payload` for 7 forbidden keys; preflight of every item before the first write (`pyramid_source_missing`, `room_source_unknown`, `candidate_exists`); no bank `.md`; every edge failure pushed to `summary.failures`; default path unchanged | test-408-writers W6 to W14; test-223-close-loop 45/0, test-223-intel-pipeline 39/0, test-261006-0hl 13/0 (unedited: `git diff --stat` of the tag range lists none of them) |
| MOM-03 | 408-02 | Door 1 | VERIFIED | gate.cjs `OPPORTUNITY_CONFIRM_LIFECYCLES`, `_opportunityQualified`, `_promoteCardSubject`, `_maybeLogGateOutcome` | test-408-doors D1-1 to D1-6; test-355; test-365 G6; test-400-domain-gate G8 (no deleted line in gate.cjs) |
| MOM-04 | 408-02 | Door 2, commit.md sentence, mirror | VERIFIED | decision-audit.cjs `opportunityNotQualified` in `openCommitDraft` and `commitReadiness` (before override); commands/commit.md line 76 and skills/commit/SKILL.md line 78 "An opportunity that is still a candidate cannot be committed to; qualify it first." | test-408-doors D2-1 to D2-9; test-407-commit-command; test-407-freeze-pin (REFUSAL_CODES 9 unchanged, D2-8) |
| MOM-05 | 408-02 | Reserved prefixes, elicitation off, call sites pinned | VERIFIED | graph.cjs `RESERVED_DEDUPE_PREFIXES` adds `gate_raised:` and `opportunity_pyramid_filed:`; gate.cjs `gate_render` sets `elicitation: false` for `opp-pyramid-` ids | test-408-doors D3-1 to D3-8 (T22 pinned map); D1-5; test-408-script-file K8, K17; test-407-door-events |
| MOM-06 | 408-03 | Module | VERIFIED | lib/core/opportunity-pyramid.cjs (827 lines): skeletons, 10 checks, `validateAgentRecord`, `identity`, `candidates`, `buildCard`, `answerMeaning`, `renderArtifact` | test-408-module 188/0 (M1 to M31) |
| MOM-07 | 408-04 | Agent, pins, Part 11 data | VERIFIED, with W2 and W3 | agents/opportunity-pyramid-reasoner.md (tools Read, omitClaudeMd, connector excluded with reason, no pending_tool_grants); omit list, connector-coverage-ledger, orchestration projection, description-bytes-additions | test-408-agent 137/0 (G1 to G13); test-403-omit-claudemd; test-401-tool-grants; test-400-description-budget; job sentences agents 19/19. One list pin did not move: W3 |
| MOM-08 | 408-03/04/05 | Theo at authoring time only | VERIFIED | data/minto-opportunity-theo-recipe.json (8.2 values, key `surface`); docs/THEO-CONSUMPTION.md line 84; method line in the reference line 322 and in `renderBody` | test-408-module M28; test-408-reference F6; test-408-agent G10 to G12; filed artifact line 344 |
| MOM-09 | 408-05 | References and prompt routes | VERIFIED | references/methodology/structure-argument-opportunity.md (322 lines); references/methodology/structure-argument.md line 224 "## Opportunity mode" | test-408-reference F8 (T11), F10, F11 (T24), F13 (T15) |
| MOM-10 | 408-06 | Script `sources`, `check`, `card`, `render` | VERIFIED | scripts/opportunity-pyramid-run.cjs `doSources`, `doCheck`, `doCard`, `doRender`; JSON-only stdout, exit 0/1/2; `process.exit` only under `require.main === module` | test-408-script-read 63/0 |
| MOM-11 | 408-07 | Script `file` | VERIFIED | `doFile`: steps 1 to 6 (`checkedRecord`, identity, `pyramid_exists`, then `preflight` on a read-only handle: marker, gate ids, newest attempt, state map, raised contract, answer meaning, card 2 rule, minted_at order, room sources, candidate_exists) write nothing; then `fileArtifact` plus `indexFiledArtifact` with the resume path; then one `withRoomTx` that re-reads the marker first, runs `writeCloseLoop` `candidateOnly`, writes the marker and throws on any failure. views.cjs top-level exports | test-408-script-file K1 to K19, L1 to L14 (K18: after every refusal the file list, node count and edge count are unchanged; L5, L6 rollback; L7 marker race; L8, L9 resume) |
| MOM-12 | 408-06/07/08 | Part 8 proof, no third writer | VERIFIED | The module and the script call no node or edge writer and require no network module; the block and the reference name no Brain, Theo, web, chain, research or `suggest_next` tool outside the tool rule | test-408-part8 7/0 (P0 control, P1 static T23, P2 four read subcommands, P4 full flow through `file`, P5 five subcommands, P3 spies restored); test-408-surface U6; test-408-reference F8; live check 10 (0 spy records, supporting) |
| MOM-13 | 408-08 | Command surface | VERIFIED | commands/structure-argument.md: fork text, argument line, Setup step 1 condition and step 5, fenced `<!-- opportunity:start -->` to `<!-- opportunity:end -->` block (S0 to S14, tool rule, chain-run fence, ignore line, labels, Desktop chat), Seed line; mirror regenerated | test-408-surface U1 to U9; build-skill-mirrors --check; test-389-seed-structure 91/0 |
| MOM-14 | 408-08 | 5 HITL stages, `hitl_why` | VERIFIED | command and skill frontmatter; data/hitl-shape-backfill.json lines 154 and 161 | test-408-surface U10, U11 (T21); check-shape-declaration --check |
| MOM-15 | 408-08 | OR-4 text and every moving pin | VERIFIED | see OR-4; test-389 PIN_JTBD and fork tests moved; registry and UI copy regenerated; harness manifest | test-389-seed-structure, test-389-share, build-command-registry --check, build-harness-manifest --check |
| MOM-16 | 408-09/10 | Phase gate | VERIFIED, with W3 and W4; live parts HUMAN | tests/run-all-408.sh; 408-09 differential sweep table (1 regression found and fixed: test-400-domain-gate G8); live run 408-10 25/25 | run-all-408 57/0/0/5 (this run) |

Orphaned requirements: none. `.planning/REQUIREMENTS.md` holds no MOM id; the ids live in 408-CONTEXT section C, and every id appears in a plan `requirements` field.

### Points named in the brief

1. OR-1 doors: VERIFIED. Door 2 placement in `commitReadiness` is line-ordered before the override branch (diff hunk at decision-audit.cjs +899). Door 1 runs before `_floorPromoteClaim` and only for `row.type === 'opportunity'`; claim rows do not change.
2. OR-2 render tags: VERIFIED for the L3 lines (see the scope note above).
3. OR-4 wording: VERIFIED exact.
4. `thoughts` to `worksheet`: the code is consistent (`grep thoughts` over the module, agent, reference, command, mirror, fixtures and script prints 0 lines). The design doc and 408-CONTEXT section K do NOT match, and no file lists the mismatch. Recorded here as doc-drift W1 (and W2 for the agent description). Doc update, not a code gap.
5. Zero run-time Theo calls: VERIFIED by test-408-part8 (P1 static scan, P2 and P4 spies on fetch, net, tls, http, https, dns, child_process and brain-client over all five subcommands, P0 positive control). Ambient hooks stay outside the mode (design CTO-1).
6. `file` refusals before any write; all-or-nothing transaction: VERIFIED. All gate, identity, marker, source and candidate refusals run in `preflight` on a read-only handle before the first writer. The candidates and the marker share one `withRoomTx`; a `Rollback` or `GateAlreadyUsed` throw rolls both back (L5, L6, L7). Stated by design, not a defect: `artifact_id_mismatch`, `pyramid_write_failed` and `pyramid_index_failed` come after `fileArtifact` wrote the pyramid file; the file stays and a rerun resumes (CTO-26). The pyramid file write is outside the transaction by design.
7. Other three modes outside the fence: `git diff rollback/minto-opportunity-mode-start..HEAD -- commands/structure-argument.md` shows only these changes outside the fence: frontmatter (help_jtbd, job_when, 2 stages, hitl_why); Setup step 1 now names quick, deep and Seed and step 5 is added; fork question gains "or opportunity" plus one sentence and the argument line; "Apply 80/20 ruthlessly" becomes "In the quick pass and the deep dive, apply 80/20 ruthlessly"; the Seed line inside the Seed fence becomes "one value of the fork"; "When Complete" gains "For the quick pass and the deep dive:" and a closing line for the opportunity mode. The two verbatim lines of design section 1 are kept. Each change is design section 1 or 11.2 scope. Note: the 80/20 sentence no longer reads as general text for the Seed; the Seed block has its own instructions, and test-389 (seed structure 91/0, share 49/0, full pyramid, seed CLI, seed egress) is green.

### Known reds (KNOWN=5), checked against the start tag

Method: `git archive rollback/minto-opportunity-mode-start` into /tmp/claude-1000/s/295605194505/scratchpad/verify408/tagtree with the repo node_modules linked; git-reading legs ran with GIT_DIR set to the repo (read only).

| Known entry | HEAD | Tag | Verdict |
|-------------|------|-----|---------|
| test-400-job-sentences (S7, F1) | 13/2; S7 names 4 agents (analogy-query-fetcher, competitor-watch-fetcher, framework-runner, reverse-salient-agent); F1 `framework_statements: 336` vs 184 | 13/2; S7 names the same 4 agents; F1 the same | Pre-existing, same composition |
| test-400-job-sentence-lib (L6) | 12/1, L6 `336 !== 184` | 12/1, L6 the same | Pre-existing |
| test-400-review-lists (V1, V2) | 2/2; V1 list job-lines-not-after-comment misses decision-auditor.md and opportunity-pyramid-reasoner.md | 2/2; V1 misses decision-auditor.md only | Pre-existing red, but it GREW by one element caused by Phase 408 (W3) |
| test-369.26-registry-sync | 7/1, FAIL assets/framework-names.json drift | 7/1, the same | Pre-existing |
| test-341-payload-ceiling arm 1 | 5/1; gate-worktree-hygiene is the one failing policy | not rerun (it opens real rooms); 13 folders under .claude/worktrees, 12 registered, all dated 2026-07-05 to 2026-12-02 | Pre-existing machine state (ASSUMED from the folder dates and the 408-01 BEFORE table) |

### Live evidence (plan 408-10)

Read: /tmp/claude-1000/s/295605194505/scratchpad/408-10/TRANSCRIPT.md (2852 lines) and result.json.
- 25 of 25 checks `ok: true` (PROVEN by reading `checks`). 6 model runs, all `claude-opus-5-5`, all `stop_reason: end_turn`, total about USD 0.85. `isolation_fallback` is empty; `final_isolation` is `agent`.
- The first `check` refused the model record (topic 162 characters, limit 120); one fix run passed. This shows the validator works on live output.
- The receipt shows 2 candidates at `proposed`, `candidate`, `hypothesis`, DERIVED_FROM and per-category SUPPORTS edges at `proposed`, gates `opp-pyramid-3ada44361bd5-c1-a2` and `-c2-a1`, both `mcp_relayed`. Reject then reattempt, replay refusal, both doors and harvest pass.
- The filed artifact holds "Complication worksheet:" and "### Structure worksheet", the decision 18 line once, tags on every L3 line, `isolation: agent`.
- `preflight_small` and `preflight_big` read `pyramid_write_failed`: this is the deliberate stub `fileArtifact` (detail `live408_preflight_probe`) that stops the timing probe before any write. Not a defect.
- 0 raw U+2013 or U+2014 in the transcript; `grep -c MindrianRooms` prints 0 in the transcript and the driver.
- Limits of this evidence: the model legs ran as `claude -p` with the reference or the agent body as the system prompt, not as the command inside a Claude Code session; the Agent tool route was not used; the driver stood in for the person at S5a and S12; S14 was not run. The evidence supports the SUMMARY claims as stated (the SUMMARY names each of these limits). It does not prove the in-session behaviour; see Human Verification.

### Anti-patterns

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| added lines in lib, scripts, agents, commands, references, data, tests/test-408-*.cjs | - | TBD, FIXME, XXX, TODO, HACK, PLACEHOLDER | none found | The only matches are "JTBD" in test strings |
| every file changed since the start tag | - | raw U+2013 or U+2014 in added lines | none (0) | .planning/STATE.md holds older dashes, not added by this phase |
| tests/run-all-408.sh | 189, 198 | real rooms opened by a phase runner leg | WARNING (W4) | room.db-shm mtimes change in real rooms |

### Other observations (INFO)

- 14 commits of quick 261211-n4v landed inside the checkpoint range (residual named in 408-CONTEXT F). A rollback of `minto-opportunity-mode` reverts them too unless done per commit. Shared files: tests/run-all-261211-m7q.sh, tests/run-all-261211-n4v.sh, tests/test-261211-n4v-zone-stamp-cli.cjs.
- .planning/ROADMAP.md lists 9 plans for Phase 408 with open boxes; plan 408-10 is not listed.
- The checkpoint `minto-opportunity-mode` is open (`scripts/rollback-checkpoint list`); the orchestrator closes it.

### Human Verification Required

1. **In-session run.** Run `/mos:structure-argument opportunity` in a local Claude Code session on a scratch room with a person at every card. Expected: one read at S0, then only the reasoner dispatch, the cards and the script until S14; the pyramid shows with the method line; the receipt shows candidates at lifecycle candidate. Why human: the live run used a driver and `claude -p`, so the tool rule and the fence are proven as text only.
2. **Agent tool dispatch.** Dispatch the reasoner through the Agent tool (bare or scoped name). Expected: valid JSON with `worksheet`, no refusal, isolation agent. Why human: not exercised.
3. **S14 card.** Expected: 3 options and the fixed qualify line. Why human: NOT RUN.
4. **Person at S5a and S12.** Expected: the S5a options; the filing card never takes the elicitation rung; `mcp_relayed` in the receipt. Why human: the driver stood in.
5. **Desktop chat.** Expected: short form, both labels, method line, nothing filed. Why human: surface behaviour.
6. **Desktop Code tab, local and cloud.** Expected: local equals the CLI; cloud shows the pyramid and files nothing. Why human: not run.
7. **Run-methodology prompt on a host.** Expected: the new reference loads and says it files nothing over MCP. Why human: proven in process only.

### Gaps Summary

No must-have failed. The goal holds in code: the fenced mode, the isolated reasoner, the checks, the receipt-bound filing through `writeCloseLoop` `candidateOnly`, both doors and zero run-time Theo calls each have code and a passing leg. Four warnings remain: W1 and W2 are doc updates to the design and 408-CONTEXT section K; W3 is a known red that grew by one list element and needs either a list update or an explicit acceptance; W4 is a runner leg that opens real rooms. The live proof stops short of a real Claude Code session, the Agent tool and the S14 card, so the status is human_needed.

---

_Verified: 2026-12-11T20:10:47Z_
_Verifier: Claude (gsd-verifier)_
