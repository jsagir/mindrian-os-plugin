# Roadmap: MindrianOS Plugin

**Current state:** milestone v2.1.0 "Green the Floor" (status: planning, per STATE.md).
Phases 253 and 256 were added 2026-08-20 and then RETIRED same-day on discovering
`.planning/REQUIREMENTS.md` + `.planning/research/SUMMARY.md` (2026-08-13, already-tracked
v2.1.0 requirements this session's own archaeology fork missed) scope the same ground far
more precisely; superseded by Phases 258-263 below, which are that document's own proposed
6-phase structure, unmodified. Phases 254-255 (genuinely new: consumption wiring,
section-affinity) and 257 (Part 8 enforcement locus, added by a parallel session same day)
stand as originally filed, re-gated on Phase 262 (Floor Green) instead of the retired 253.
Confirmed by the navigator as part of the current milestone, not a new one.

## Completed Milestones

- **v2.0.0 "Build the Loop"** (completed 2026-08-13): 7 phases (246-252), 19 plans. The
  local-context -> Brain -> Larry-join -> HITL loop shipped live with honest refusal
  everywhere; released as the v2.0.0-beta train (latest verified v2.0.0-beta.5).
  20/23 requirements closed; SWEEP-02 / CACHE-03 / AVAIL-03 carried open by navigator
  ruling. Full detail: `.planning/milestones/v2.0.0-ROADMAP.md` +
  `.planning/milestones/v2.0.0-REQUIREMENTS.md`.

- **v1.16.0 "Infrastructure Remediation"** (completed 2026-08-10): 12 phases (235-245),
  67 plans. Archives: `.planning/milestones/v1.16.0-ROADMAP.md` +
  `.planning/milestones/v1.16.0-REQUIREMENTS.md`.

- **v1.15.0 "The Cockpit"** and earlier: see `.planning/MILESTONES.md` (honest-close
  records; v1.14.0/v1.15.0 rolled forward without formal archives).

## Carried Forward (not silently dropped)

- SWEEP-02 fixture inversion: floor-gated; the path is source-authored enrichment payloads
  (proven template: payload -> ingest dry-run -> card -> fixture) until
  `check-flagship-floor.cjs` exits 0.

- CACHE-03 closing evidence: live 10+ turn session hit-rate measurement (>= 0.91).
- AVAIL-03: mindrian-brain suspension + restore rehearsal (operator).
- Gate 0 foreign-host verify (234-08 Task 2, navigator's own hands).
- Bolt-capable checkpoint queue: 7 vector-index DROPs + 1 self-loop DELETE
  (Nested Hierarchies 42214).

- Pipeline fixes filed by the 2026-08-11 admin sitting: ingest live-node prop drop, 429
  refusal mislabel, normalizeName alias-awareness.

**Phase numbering:** v2.1.0 spans 253-263 (253 and 256 retired in place, see below; 254/255/257
stand; 258-263 are the research-sourced structure). The next NEW phase after this set is 264.

### Phase 253: RETIRED -- superseded by Phases 258-263

Filed 2026-08-20 as "Framework population integrity (Gate 0)" from this session's own
Command-Framework Map audit + a stale 2026-05-10 debug doc's ~750-node estimate. Same-day
scouting for spec-phase found `.planning/REQUIREMENTS.md` + `.planning/research/SUMMARY.md`
(2026-08-13, HIGH confidence, 4-leg Fable research) already scope this exact ground far more
precisely -- named files (`dedup.mjs`, `normalizeName`), specific node IDs (self-loop 42214,
order-collision 24219), a `check-flagship-floor.cjs` exit-0 gate, a full admin-ceremony
protocol -- and a live count taken same session showed 186 `:Framework` nodes already (not
~100, not ~750; 55 of 238 originally-demoted nodes already restored), evidence of over a
week of untracked-in-this-conversation progress. Retiring this entry rather than deleting it
so the paper trail is honest. Content lives on as Phases 258-263, that document's own
proposed 6-phase structure, filed unmodified. No plans were ever created under this number.

### Phase 254: Orchestration projection consumption wiring (suggest-next, act, server-side composition)

**Goal:** Wire `/mos:suggest-next` and `/mos:act` to consume the real Brain
orchestration projection (SEED-045 open item 1 / SEED-043; substrate ~85% shipped, never
wired) instead of `recipe-maps.cjs` alone. Includes the navigator-ruled server-side
composition option (mindrian-os MCP tool handlers composing Brain calls at explicit
invocation time, SEED-053 precedents this as Part-8-clean) -- if approved, the 239-05
fail-closed belt in `brain-client.cjs` is a same-phase prerequisite, not a follow-up, since
server-side calls bypass the per-tool-call egress-guard hook's name-matching. Per-turn
`decide()`/sensor dispatch stays projection-fed (R7: no live Brain call at decide()/rank
time) -- this phase does not touch that path.
**Requirements**: WIRE-01, WIRE-02, WIRE-03, WIRE-04, COMP-01, COMP-02 (minted 2026-09-02 per 254-CONTEXT.md D-05, ratifying 254-RESEARCH.md's proposed family; registered to .planning/REQUIREMENTS.md at phase close by 254-06-PLAN.md, per the Phase 266/269/272/274 precedent)
**Depends on:** Phase 262 (Floor Green -- re-gated 2026-08-20; the retired Phase 253 was its
original dependency, this phase's own work reads the `:Framework` population, which is only
guaranteed clean once 262's exit gate is green)
**Repo:** MindrianOS-Plugin
**Navigator ruling (RESOLVED 2026-09-02, D-01):** RATIFY server-side Brain composition. Research
found it already ships in two released, tested places (`orchestration act*`'s Tier-3 live Brain
call in `brain-router.cjs`, and `suggest_next`'s chain offer in `sensors.cjs`), so the real
question was ratify-vs-remove, not approve-vs-decline. Both sites stay; this phase enumerates them
(COMP-01) and closes the one residual `ambiguous`-verdict gap in the `callTool` belt with
disclose-and-proceed (COMP-02, D-02 Option A).
**Theo forward-compatibility (navigator ruling, 2026-09-02, standing rule -- CLAUDE.md "Consult
ALL Relevant Grounding Sources"):** before this phase's research locks, check whether the
orchestration projection this phase consumes has a Theo-side analog (`/home/jsagi/Theo`, the
designated Brain successor, weeks not months from its cutover per Phase 262's own dated
measurement) -- state explicitly in RESEARCH.md whether the composition work targets a surface
Theo will also need adapting, so the eventual flip is a smaller diff, not a rediscovery.
**Plans:** 6/6 plans complete
Plans:
**Wave 1**

- [x] 254-01-PLAN.md (wave 1) -- the projection-first chain-source seam `lib/workflow/chain-source.cjs` plus the phase aggregator and the WIRE-01/WIRE-02 suites
- [x] 254-03-PLAN.md (wave 1) -- the framework-vocabulary drift gate and its wiring into pre-commit, release and doctor (WIRE-04)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 254-02-PLAN.md (wave 2) -- wire `suggest-next-command.cjs` and `act-command.cjs` to the one seam, with the source-disclosure line (WIRE-03)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 254-04-PLAN.md (wave 3) -- the Brain-composition census enumerating every `mindrian-os` handler that reaches the Brain (COMP-01)
- [x] 254-05-PLAN.md (wave 3) -- the `ambiguous`-verdict disclosure in the `callTool` belt plus D-06's two-leg normalize round-trip probe (COMP-02)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 254-06-PLAN.md (wave 4) -- the R7 structural fence, the D-07 Theo adaptation-list note, and the REQUIREMENTS.md registration

### Phase 255: Data Room section-affinity ranking

**Goal:** [To be planned] Project the already-shipped canonical taxonomy
(`lib/core/section-registry.cjs` CORE_SECTIONS, 8 sections + extended + structural) into
Brain `DataRoomSection` nodes (currently the label exists with zero instances). Add a
Framework/Command-to-section affinity edge (edge-vocabulary amendment, additive per Part 4)
and a section-affinity term in the 222 combiner/ranker. Local-only mapping of user-custom
sections onto canonical slugs -- only canonical slugs ever cross the wire (Part 8). Includes
the Funding section's dilutive/non-dilutive children + grant-grading routing
(`/mos:grade`, `/mos:qualify-opportunity`, `/mos:opportunities`), grounded in the
2026-08-05/06 grant-grader research trails.
**Requirements**: TBD
**Depends on:** Phase 262 (Floor Green -- re-gated 2026-08-20, same reasoning as Phase 254;
parallel with 254, not sequential after it)
**Repo:** Both (ProblemsWorthSolving-Brain for the projection, MindrianOS-Plugin for the
ranking term + local mapping)
**Open navigator ruling:** the explicit local-vs-Brain conflict merge rule (langtalks
counsel: "when local and Brain signals disagree, the merge rule must be explicit, not
emergent").
**Theo forward-compatibility (navigator ruling, 2026-09-02, standing rule -- CLAUDE.md):**
check whether `DataRoomSection` projection and the section-affinity edge vocabulary have a
Theo-side equivalent before this phase's research locks -- Theo is the designated Brain
successor and is weeks from cutover per Phase 262's own dated measurement.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 255 to break down)

### Phase 256: RETIRED -- superseded by Phases 260-261

Filed 2026-08-20 as "Framework graph correction pass" for the 25 missing `USES_FRAMEWORK`
edges + entity dedups (MECE x2, Eureka Moment x5, Scenario Planning x3, Mullins alias) this
session's Command-Framework Map audit found
(https://claude.ai/code/artifact/ae659925-4441-4f04-982c-22b6d0843e28). Retired same-day,
same reason as Phase 253: `.planning/research/SUMMARY.md`'s Phase 3 (Pipeline Fixes, now
Phase 260) and Phase 4 (Enrichment Ceremony, now Phase 261) already own this exact class of
work with named fixtures and a ceremony protocol. This session's 25-edge list and the
SAPPhIRE-creation / TRIZ-promotion finding are NOT yet reflected in SUMMARY.md's payload
list -- carry them into Phase 260/261's planning as additional input, they are net-new
findings even though the phase structure that should absorb them already existed. No plans
were ever created under this number.

### Phase 257: Part 8 enforcement locus (host-independent egress guard)

**Goal:** Make the already-shipped Part 8 guard's verdict VISIBLE and CORRECTLY CLASSIFIED at the
model-facing surface, lock it with a wire-level structural invariant, and rule explicitly on the one
surface that genuinely has no local belt. (RESHAPED 2026-09-02 by `257-RESEARCH.md` + `257-CONTEXT.md`:
H3 as originally written below is FALSE and has been since `ca32b612`, 2026-08-19 09:26, two and a half
hours BEFORE the handoff's own base commit. The stdio shim delegates fully through
`brain-client.cjs::callTool`, which carries the fail-closed belt; a live wire probe measured four
`egress_blocked` refusals and zero captured bytes. What is actually broken is honesty at the RETURN
path, G1/G2/G3. The genuinely uncovered surface is `pws-brain-mcp` direct-HTTPS, which is Desktop's and
Cowork's path. Original text preserved below for the record.)

**Original framing (disproven, kept for provenance):** Close H3 from `docs/2026-08-20-HANDOFF-part8-guard-in-mcp-handlers.md`:
a direct model-issued `mcp__...mindrian-brain__brain_ask/brain_query/brain_search/brain_write`
bypasses `lib/core/brain-client.cjs` entirely, so no belt inside that file can ever cover it, and
it is guarded only by a `PreToolUse` hook whose MCP-tool matcher does not fire on hosts without
MCP-scoped tool hooks (verified 2026-08-20: Codex CLI fires PreToolUse/PostToolUse for Bash tool
events ONLY; ChatGPT custom connectors have no hook surface at all). Makes Phase 234 D-04
("enforce governance server-side in MCP tool handlers, not via client hooks") true in code for the
direct-call path. The handoff catalogues THREE distinct holes sharing one root cause (enforcement
locus, not enforcement logic): H1 is Phase 254's to close, H2 shipped narrowly in 239-05
(`hatAwareRecommend`/`suggestValidationSteps` only, plus a `query()` backstop its own comment
labels insufficient alone), H3 is unowned and is this phase. The trap this phase exists to prevent
is 254 shipping H1, citing 239-05, and the record concluding Part 8 is closed while H3 stays open.
**Requirements**: LOCUS-01, LOCUS-02, LOCUS-03, LOCUS-04, LOCUS-05, LOCUS-06, LOCUS-07, LOCUS-08,
LOCUS-09, LOCUS-10 (minted at plan time 2026-09-02, registered in `.planning/REQUIREMENTS.md`)
**Depends on:** Phase 254. Hard gate, not a preference: 254 reshapes `brain-client.cjs` and moves
Brain composition into `mindrian-os`-named tool handlers, so planning 257 first would plan against
a tree about to change. Section 4 of the handoff is a MANDATORY re-verification step (every factual
claim there is written as a runnable command, not a frozen line number) before this phase's plan locks.
**Repo:** MindrianOS-Plugin
**Inherited conventions (Part 7, do not re-invent):** fail-CLOSED in code vs fail-OPEN in the hook
(deliberate, both correct for their surface); classify the RAW value before sanitize and before
interpolation, cloning `lib/core/bono/persona-research.cjs` approx 208-233; disclosure via
`_logEventBestEffort(options.db, ...)` scalars-only; the `check-substrate.cjs` ALLOWED_DIRECT_IMPORT
pre-commit trap; egress proof modelled on `tests/test-239-query-egress-canary.cjs` reusing
`tests/helpers/brain-capture-server.cjs`; regression lock shaped like `lib/mcp/no-instructions.test.cjs`.
**Navigator ruling: RESOLVED 2026-09-02 (D-01 + D-02, `257-CONTEXT.md`).** Far side: LOCAL-ONLY,
documented. No far-side guard is built. `mcp-server-brain/` in this repo is the DEAD Neo4j+Pinecone
service the operator was told to suspend; the live far side is `ProblemsWorthSolving-Brain` (ESM), and
a far-side check runs on content already RECEIVED over TLS, so it can prevent USE but never RECEIPT.
Direct-HTTP: ACCEPT AND DOCUMENT; deprecating or rerouting `pws-brain-mcp` is a separate larger phase.
Both rulings are recorded in `docs/257-NOTE-part8-enforcement-locus-rulings.md`.
**Adjacent, do NOT absorb:** D-239-05-01 (`.planning/phases/239-brain-access-surface/deferred-items.md`)
is a payload-design question (send a generic handle instead of raw domain text); H3 is an
enforcement-locus question. Flag the interaction, leave the decision.
**Canon:** Part 8 PR gate applies (Canon Custodian review required).
**Theo forward-compatibility (navigator ruling, 2026-09-02, standing rule -- CLAUDE.md):**
the direct model-issued `mcp__...mindrian-brain__*` bypass H3 closes has a Theo-shaped question
too -- once Theo consolidates room-side operational tools into the same catalog as content
tools (per Theo's own CLAUDE.md architecture doctrine), check whether this phase's
enforcement-locus fix needs to also cover the Theo-catalog surface, not just today's
`mindrian-os` server, before this phase's research locks.
**Plans:** 9/9 plans complete
Custodian checkpoint, is a blocking human-verify gate and has not yet run)
Plans:
**Wave 1**

- [x] 257-01-PLAN.md - mint the `egress_blocked` refusal kind + amend the two frozen downstream contracts (W1)
- [x] 257-02-PLAN.md - additive `refusal` + `egress_disclosure` pass-through in `wrapDirective()` (W1)
- [x] 257-03-PLAN.md - correct the record: census parenthetical + dated handoff correction (W1)
- [x] 257-04-PLAN.md - the D-01/D-02 rulings note + the Theo T-1/T-2/T-3 forward-compat note (W1)
- [x] 257-05-PLAN.md - baseline honesty: capture pre-change gates + de-freeze the two red 239 arms (W1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 257-06-PLAN.md - shim honest-refusal wiring: G1 branch + `honestRefusal` helper, proven on the wire (W2)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 257-07-PLAN.md - the locked egress invariant (spawn + live `tools/list`) + `run-all-257.sh` (W3)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 257-08-PLAN.md - `registerTool` + `z.strictObject` migration, closing undeclared-key smuggling (W4)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 257-09-PLAN.md - Part 8 gate battery, LOCUS registration, Canon Custodian checkpoint (W5).
      Tasks 1 (`257-COMPLIANCE.md`) and 2 (LOCUS-10 automated half + Traceability + this ROADMAP
      entry) complete 2026-09-03; Task 3 (blocking human-verify checkpoint) pending navigator
      review.

**Open milestone-shape ruling:** RESOLVED 2026-08-20. Phases 253/256 retired in favor of
258-263 (v2.1.0's own pre-existing, more precise research); 254/255/257 stay as v2.1.0
additions per direct navigator confirmation ("it's part of the current milestone... not a
new one"). All of 254/255/257/258-263 sit inside the current milestone, no successor
milestone needed for this work.

### Phase 258: Reconcile the Wave (hard-gates all writing phases)

**Goal:** Damage repair before any new write. RECON-01: the untracked 2026-08-11/12
enrichment wave fully attributed via read-tier census diff + a tracked GRAPH-WRITE-LOG
convention. RECON-02: the 2 measured order collisions (Identify Reverse Salients 24219:
Red Teaming vs Nested Hierarchies; Generate Innovation Opportunities: S-Curve vs Nested
Hierarchies) dis-shared via carded surgery, node-prop `order` ruled single truth. RECON-03
(operator): second-machine untracked-payload recovery + admin-key hygiene verify. RECON-04:
fresh post-reconcile floor baseline replaces the stale 8/28 kickoff number.
**Requirements**: RECON-01, RECON-02, RECON-03, RECON-04
**Depends on:** Phase 252 (last shipped phase; parallel-safe with Phase 259, not sequential
after it -- both are early tracks per SUMMARY.md's ordering rationale)
**Repo:** ProblemsWorthSolving-Brain
**Avoids (per research):** payload authoring against stale floor scores; unattributed writes
**Research flag:** second-machine state is unverifiable from this filesystem, operator-
dependent, plan for both outcomes.
**Plans:** 7/7 plans complete
Plans:
**Wave 1**

- [x] 258-01-PLAN.md (wave 1) - GRAPH-WRITE-LOG convention + GraphWriteEvent ontology-gate registration (D-01, D-02, D-03)
- [x] 258-02-PLAN.md (wave 1) - RECON-01 attribution: provenance probes, forward census baseline, two-target write-up (08-11/12 wave + id 28000-29000 archived block)
- [x] 258-03-PLAN.md (wave 1) - RECON-03 operator prerequisite checklist + RECON-04 floor-baseline trigger, documented not executed (D-04, D-05, D-07)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 258-04-PLAN.md (wave 2) - RECON-02 pre-flight: live claimant label state, missing internal id resolution, LIVE/DORMANT rulings (F-12)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 258-05-PLAN.md (wave 3) - RECON-02 carded surgery payload, ten files, admin-window close as a numbered step (D-08, D-09, D-11)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 258-06-PLAN.md (wave 4) - The admin-window sitting: open, Session 0, dry-run, navigator approval, commit, close last (D-10, D-11)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 258-07-PLAN.md (wave 5) - Post-window verification and records: GRAPH-WRITE-LOG entry 1, execution record, SCHEMA.md ledger EXECUTED

### Phase 259: Plugin-Side Gate Trust (parallel-safe, early)

**Goal:** The milestone's own success metric cannot be trusted while a 429 renders as
BRAIN_UNREACHABLE with zero retries -- the 56-probe floor run would be self-blind.
TRUST-01: `brain-client.cjs` handles 429 honestly (a `rate_limited` sentinel or bounded
Retry-After-aware retry), proven by a forced-429 test. TRUST-02: `check-flagship-floor.cjs`
VOIDs (re-run) on any probe-failure row, never reports a false MISS/RED.
**Requirements**: TRUST-01, TRUST-02
**Depends on:** Phase 252 (parallel-safe with Phase 258, both early tracks)
**Repo:** MindrianOS-Plugin
**Plans:** 4/4 plans complete

Plans:
**Wave 1** *(three parallel plans, zero files_modified overlap)*

- [x] 259-01-PLAN.md (wave 1) - TRUST-01 transport leg: scripted-response extension to the shared capture server (D-04), the forced-429 RED proof, and the 429 branch + `rate_limited` sentinel + `_parseRetryAfterMs` / `_rateLimitWaitMs` in `brain-client.cjs` (D-01, D-02, D-03)
- [x] 259-02-PLAN.md (wave 1) - TRUST-01 honesty rail: `rate_limited` as the fifth `REFUSAL_KIND` mapping to `BRAIN_RATE_LIMITED`, closing the coercion trap (F-09 Option B, D-03 rationale), plus two deliberate pinned-contract amendments
- [x] 259-03-PLAN.md (wave 1) - TRUST-02 floor VOID leg: `errorKind` on `brainCall`, `failures[]` on `probeFramework`, the `VOID` verdict with `voidCount` and exit code 3, and the D-06 VOID renderers (D-05, D-06, D-07, D-08)

**Wave 2** *(blocked on all three Wave 1 plans)*

- [x] 259-04-PLAN.md (wave 2) - Phase gate: `tests/run-all-259.sh` aggregator, the 429 RCA closed with both `needs-source-reverify` tags discharged, the dev-research compositing trail, and a live floor-run checkpoint that also discharges assumption A1

### Phase 260: Pipeline Fixes (brain repo, one pass, one push)

**Goal:** Remote ingest runs deployed code; every payload through the unfixed pipeline
risks a fresh self-loop and silent prop drops at 18x scale. FIX-01: `ingestFramework`
applies additive framework-level props to live nodes (the `dedup.mjs` resolveFramework
noop branch), reports applied/skipped per prop. FIX-02: the dedup path cannot mint
`ALIAS_OF` self-loops -- statement-level `id(a) <> id(canon)` guard; the 42214 minting path
reproduced as an RCA fixture then killed (red-proof). FIX-03: `normalizeName`'s direct-match
branch is alias-aware, gated by a before/after matrix across all four name-matching readers

+ the dedup write-path consumer; its own plan and commit inside the batched push (matrix

attributability, per SUMMARY.md). FIX-04: all fixes ship in ONE batched push, live
round-trip verified on the deployed surface, push freeze declared before the ceremony
window opens.
**Requirements**: FIX-01, FIX-02, FIX-03, FIX-04
**Depends on:** Phases 258 AND 259 (needs both the reconciled floor baseline and the
trustworthy floor-check gate before shipping fixes against them)
**Repo:** ProblemsWorthSolving-Brain
**Research flag:** the Fix 3 before/after matrix -- blast radius across all four
name-matching readers + dedup consumer has never been analyzed (P7); this is the one
sub-plan in the whole 258-263 set flagged as needing deeper research during planning.
**Plans:** 5/5 plans complete
Plans:
**Wave 1** *(two parallel plans, zero files_modified overlap)*

- [x] 260-01-PLAN.md (wave 1) - FIX-02: live self-loop RCA (measured 165, not the 41 the source comment claims) plus the statement-level `id(a) <> id(canon)` guard, hermetic RED proof, red-proof.sh registration
- [x] 260-02-PLAN.md (wave 1) - FIX-03 gate: name-matching-reader census from source, BEFORE corpus + proposed-query rehearsal, and an explicit CHANGE-260 / UNCHANGED-DELIBERATE / DEFERRED ruling per reader

**Wave 2** *(two parallel plans; 260-03 blocked on 260-02, 260-04 blocked on 260-01 by dedup.mjs overlap)*

- [x] 260-03-PLAN.md (wave 2) - FIX-03 change, its own commit: alias-aware direct branch via the `exists()` form, typed `:Framework` target, cross-branch dedup, exported NORMALIZE_NAME_CYPHER, honest tool description doubling as the deploy beacon, matrix AFTER slot filled
- [x] 260-04-PLAN.md (wave 2) - FIX-01: `additivePropPlan` on all three noop branches, `propReport` through `buildPlan`, the missing `provenance_note` projection closed, the two live dedup assertions deliberately amended, live round-trip handed to Phase 261 as a numbered pre-item

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 260-05-PLAN.md (wave 3) - FIX-04: batch integrity + suite-delta gate, navigator approval checkpoint, ONE `git push`, deploy-identity proof via `tools/list`, deployed-surface round-trip, push freeze declared

**Research flag DISCHARGED at planning time (2026-08-20/21).** The FIX-03 blast radius was measured
live read-only against canon before the plans were written: 42 `:Framework` nodes carry an outgoing
`ALIAS_OF` to a `:Framework` and are returned by the direct branch as if canonical; 47 NON-Framework
nodes alias into `:Framework` and are invisible to the alias branch's typed source; the fragment
`scenario` returns 8 entries with one duplicate today and 4 with none under the proposed form; all
four candidate Cypher forms (`exists(pattern)`, `EXISTS { }`, count-based, `reduce`) execute on this
Memgraph build. Two corrections the plans carry forward: the live `ALIAS_OF` self-loop population is
**165**, not the 41 in `dedup.mjs` or the singular framing in CER-05; and 157 of 186 frameworks lack
`framework_type`, which means FIX-01 breaks two existing live dedup assertions by design and they are
amended on the record rather than discovered mid-ceremony.

### Phase 261: Enrichment Ceremony (single admin window)

**Goal:** All remaining writes concentrate into one runbook-protocol sitting with a
per-item ledger. CER-01: Tier A (20 frameworks at 3/4) reach 4/4 via classified
`pattern_type` rulings, digest cards by decision-homogeneity, one guarded UNWIND
`brain_write`, read-tier verified. CER-02: Cohort 1, 10 mechanical flagship payloads
(fixture-first from source docs, digest waves of ~5, per-row rejection). CER-03: Cohort 2,
7 judgment flagship payloads via individual cards, including the Triple Validation Compass
source-attribution ruling. CER-04: PEST Analysis ingested per ruling (source:
macro-trends.md Phase 3; new node, 4 HAS_STEP, no fabricated LEADS_TO). CER-05: the
self-loop population DELETEd over HTTPS (**corrected 2026-08-21 by 260-01's live measurement:
165 edges, not the single 42214 node this line originally assumed** - see
`ProblemsWorthSolving-Brain/docs/2026-08-20-RCA-alias-self-loop-minting.md`), post-batch
self-loop probe returns 0, admin disable executes as the LAST scripted write item
(admin-window discipline, the 2-day-open lesson).
Also absorbs this session's 25-missing-edge list + entity dedups (MECE x2, Eureka Moment
x5, Scenario Planning x3, Mullins alias) and the SAPPhIRE-creation / TRIZ-promotion finding
from the retired Phase 256 -- net-new input into this ceremony's payload set, not yet in
SUMMARY.md's original list.
**Requirements**: CER-01, CER-02, CER-03, CER-04, CER-05, CER-06 (UN-DEFERRED 2026-08-21: the
original "ruling recorded at requirements time" was investigated and found never to exist,
then the navigator supplied the real named source directly moments later - Rowan Gibson's
*The Four Lenses of Innovation*, recorded in full at
`ProblemsWorthSolving-Brain/docs/2026-08-21-SOURCE-four-lenses-of-innovation.md`. Back in scope.)
**Depends on:** Phase 260, now COMPLETE and deployed (fixes are live; see
`260-05-SUMMARY.md`). This phase also inherits Phase 260's push freeze
(`ProblemsWorthSolving-Brain/docs/2026-08-20-FREEZE-push-freeze-before-261.md`): the admin
window this phase opens is exactly the release condition that lifts it.
**Repo:** ProblemsWorthSolving-Brain
**Plans:** 11/13 plans executed. 13 plans, 5 waves. Deliberately many and small: the authoring
plans are all local-commit-no-push under Phase 260's freeze, and the single admin window is one
plan by D-11 necessity (261-12, 8 tasks, 4 checkpoints, sizing override stated in the plan itself).
**Planner ruling on the 5 open questions in `261-RESEARCH.md`:** (1) relabel and edge authoring
are SEPARATE batches with separate `GRAPH-WRITE-LOG` rows and a read-tier probe between them,
YES; (2) the navigator signs the ~95-node relabel list at a blocking checkpoint and the sign-off
is recorded in the payload README AND the ledger row, not only the commit; (3) the 7 index DROPs
do NOT ride this window and carry to Phase 263 CARRY-03 (no SSH key, and `brain_write` runs
through `runIngestTx` while Memgraph refuses DDL in a multicommand transaction, so the seam is
technically closed regardless); (4) SAPPhIRE is authored but GATED on a navigator card because
the only source held is one paraphrased sentence; (5) `poverty` 27031 demote CONFIRMED, already
implemented by `payloads/relabel-fix-260820/01-demote-poverty.cypher`.
**Live re-measurement 2026-08-21 supersedes the 8/28 kickoff:** 12 of the ratified 28 clear
readiness >= 3 (4 at 4/4, 8 at 3/4), 16 miss; `PEST Analysis` matches 0; Tier A (graph-wide 3/4
with `pattern_type` absent) is 19 nodes, not 20; `ALIAS_OF` self-loops 165; archived block
100 demoted / 99 archived / 95 in ids 28000-29000.

Plans:

**Wave 1** *(read-tier only, no window)*

- [x] 261-01-PLAN.md (wave 1) - live worklist: replaces three superseded baselines, names every CER row set, audits the 5 already-authored unexecuted payloads for reuse, attributes the 2026-08-20 heal run, and resolves its "all 184 frameworks to 4/4" claim against the live distribution. **DONE 2026-08-21** (`261-01-SUMMARY.md`): 11/28 PASS the two-part floor rule (not 12 by readiness alone -- Scenario Planning's 2-match FLOOR-03 disagreement now scored MISS), 19 Tier A candidates confirmed, 4/5 `aa15966` payloads found to have dropped `pattern_type` live (confirms FIX-01's need), 3 Cohort rows (Lean Canvas, Six Thinking Hats, PWS Value Proposition) dropped to PASS by live measurement. `ProblemsWorthSolving-Brain`: `d943167`, `8d520b0` (local, unpushed per freeze).

**Wave 2** *(nine parallel authoring plans, zero `files_modified` overlap, all local-commit-no-push)*

- [x] 261-02-PLAN.md (wave 2) - CER-01 Tier A: one guarded UNWIND `pattern_type` payload, every row source-quoted, unsourced rows REJECTED not defaulted. **DONE 2026-08-21** (`261-02-SUMMARY.md`): 10 INCLUDE / 9 REJECT of the 19-row Tier A set, every INCLUDE grep-F-quoted against a named source; compile_only payload directory authored (`00-evidence.md` + guarded UNWIND write + dry-run/verify/undo/manifest/README), zero graph calls. `ProblemsWorthSolving-Brain`: `b1147a1`, `020e180` (local, unpushed per freeze).
- [x] 261-03-PLAN.md (wave 2) - CER-02 Cohort 1 batch A: HSI, Root Cause Analysis, Domain Selection, fixtures authored first from source docs
- [x] 261-04-PLAN.md (wave 2) - CER-02 Cohort 1 batch B: Knowns and Unknowns, Dominant Design, Systems Thinking (one disclosed spine), plus the Pyramid Principle node-identity finding. **DONE 2026-08-21** (`261-04-SUMMARY.md`): three payloads authored fixture-first, all 4/4 expected readiness; Systems Thinking's SPINE DECISION (Five Moves over the four-phase script) made testable via a rejected-spine negative control; Pyramid Principle finding proves `minto-pyramid.mjs` targets the wrong node (Minto Pyramid 38968, 3/4) versus the ratified node (The Pyramid Principle 30242, 0/4), disposed RETARGET, header-only note added, both competing survivor rulings recorded unadjudicated. `ProblemsWorthSolving-Brain`: `c218cf8`, `0587bdf`, `f9b4c38` (local, unpushed per freeze).
- [x] 261-05-PLAN.md (wave 2) - CER-03 Cohort 2 batch A: Futures Wheel, MECE, Adaptive Leadership, each with a `RULING REQUIRED:` block and a card with a real reject branch. **DONE 2026-08-21** (`261-05-SUMMARY.md`): three fixtures authored fixture-first from the three contested sources (a command body for Futures Wheel, a shared Phase-2-only section for MECE, a 7-theory persona doc for Adaptive Leadership); three payloads authored with mandatory `RULING REQUIRED:` + `DISCLOSURE:` headers (expected readiness 4/4 Futures Wheel, 2/4 honest ceiling for MECE that does not clear the floor even on approval, 3/4 Adaptive Leadership); one paste-ready navigator card (`docs/2026-08-21-CARDS-cohort2-batch-a.md`) bundling all three source-authority rulings with defined accept and reject branches. `ProblemsWorthSolving-Brain`: `cf426ef`, `bc3293a`, `8f4be86` (local, unpushed per freeze).
- [x] 261-06-PLAN.md (wave 2) - CER-03 Cohort 2 batch B: Triple Validation Compass (the ruling CER-03 names), Hypothesis-Driven, Adoption-Capacity, plus the Mullins payload four-point verification. **DONE 2026-08-21** (`261-06-SUMMARY.md`): four fixtures authored (three from source, one to verify the pre-existing Mullins payload rather than re-author it); three payloads authored with mandatory `RULING REQUIRED:` + `DISCLOSURE:` headers (Triple Validation Compass carries a TWO-QUESTION ruling -- authority + double-attribution -- grounded on `grade.md` alone by default, 4/4; Hypothesis-Driven 4/4; Adoption-Capacity 4/4, verified by negative control to claim zero S-Curve Analysis phase names); `mullins-seven-domains.mjs` got a header-only `VERIFICATION 2026-08-21:` block, four checks all PASS, honest 3/4 ceiling, body unchanged; the plan's own "no document names Triple Validation Compass" premise was re-verified (not repeated) and corrected -- one genuine glossary definition found at `references/personality/pws-lexicon-full.md:175`; one paste-ready navigator card (`docs/2026-08-21-CARDS-cohort2-batch-b.md`) carrying the CER-03-named ruling as two separate option sets plus two more accept/reject rulings plus a Mullins confirmation. CER-03 now fully authored (7/7 judgment rows). `ProblemsWorthSolving-Brain`: `ae504ad`, `b43f6d2`, `d8773e5` (local, unpushed per freeze).
- [x] 261-07-PLAN.md (wave 2) - CER-04 PEST + CER-06 Four Lenses (from the navigator-supplied source) + SAPPhIRE authored and GATED. **DONE 2026-08-21** (`261-07-SUMMARY.md`): two fixtures authored fixture-first (`pest-analysis.json`, `four-lenses-of-innovation.json`; discovered-fixture count 17->19); three payloads authored -- `pest-analysis.mjs` (genuinely NEW `:Framework` node, 4 `HAS_STEP` P/E/S/T + 1 source-quoted `USES_TECHNIQUE` "System Interactions Mapping", NO `LEADS_TO`, honest 3/4 clears the floor, implementing FEATURES.md's already-recorded INGEST ruling exactly), `four-lenses-of-innovation.mjs` (enriches the existing empty node, 4 `HAS_STEP` Gibson lenses, NO `LEADS_TO` per the source's own process note, a `SHAPE PROPOSAL:` block answering all three of the source's "Explicitly NOT decided" questions, honest 2/4 below the floor and disclosed as such), `sapphire.mjs` (`GATED:` leads the file first, quotes its one-sentence source in full with path and line, does not execute without navigator approval, names the Phase 263 alternative, 8 `HAS_STEP` elements in the source's own listed order, NO `LEADS_TO`, honest unpadded 1/4, deliberately NO fixture); one paste-ready navigator card (`docs/2026-08-21-CARDS-new-nodes.md`) covering a PEST confirmation, a Four Lenses shape card, and a SAPPhIRE approval card with a genuinely costless reject. `ProblemsWorthSolving-Brain`: `b46f71a`, `5f3017d`, `e8a8778` (local, unpushed per freeze).
- [x] 261-08-PLAN.md (wave 2) - CER-05 alias hygiene: the 165-edge self-loop DELETE scoped by predicate not label, the absorbed Phase 256 entity dedups, and all four residue items as cards. **DONE 2026-08-21** (`261-08-SUMMARY.md`): self-loop DELETE authored, scoped by the self-loop predicate (source equals target node) only, relationship-only, never label-scoped, since both the RCA's and the worklist's censuses agree the 165-edge population carries zero `:Framework` rows; `02-entity-dedups.cypher` authored with ZERO active statements -- the roadmap's absorbed "Scenario Planning x3" cluster (ids 23450/34454/46099 -> 34362) turned out to be already executed by `docs/2026-08-11-RUNBOOK-249-alias-collapse.md`, "Mullins alias" conflicts with that same already-ratified runbook's opposite-direction ruling and is not actioned, MECE x2 and Eureka Moment x5 are evidence-missing (no resolvable second id / no cluster evidence at all); the Scenario Planning to FLOOR-03 link is answered in one direction with evidence -- entity duplication does NOT explain the resolver's residual count of 2, a documented hop-depth-1 resolver artifact does; four residue cards authored (`docs/2026-08-21-CARDS-alias-hygiene.md`) for JTBD (45915, six candidates, recommends the id the ratified string already resolves to), Pyramid Principle entity type (39014, neither DESCRIBES nor SOURCE_FOR confirmed in the closed vocabulary), and the two contested-survivor pairs (Minto Pyramid 38968, PWS 38305), three of four recommending defer with the reasoning stated. `ProblemsWorthSolving-Brain`: `cc7bfbf`, `0d7d121`, `e2b81a4` (local, unpushed per freeze).
- [x] 261-09-PLAN.md (wave 2) - the Gate 0 archived-block relabel: per-node review list, TRIZ as one row, and the live per-name collision check that stops a restore from breaking a passing floor row. **DONE 2026-08-21** (`261-09-SUMMARY.md`): 100-row human review list authored (one row per `[W-6]` node, re-fetched live via the already-committed `probe-ceremony-worklist.mjs` since the committed worklist document held only the aggregate, not the per-node table); THE SAFETY CHECK live-reproved against canon found 20 of 95 in-range candidates share an exact name with a live `:Framework` node (roughly 4x the ~5 examples the plan's own prose named), all marked EXCLUDE with the colliding live id; 5 rows outside the declared 28000-29000 id range marked EXCLUDE on scope grounds; 4 near-misses marked EXCLUDE, CARD REQUIRED; net 71 INCLUDE / 29 EXCLUDE; TRIZ (28666) closed as one ordinary INCLUDE row per the Phase-256 correction plus a new live finding (an existing Concept node already carries the exact name "TRIZ"); two data-quality findings disclosed without changing any verdict (99/100 rows carry a `<SEP>`-corrupted `name` property, 43/100 carry a pre-existing 3-label chimera); guarded relabel payload authored (`01-relabel-block.cypher` + dry-run/verify/undo/manifest/README), batch_id `pws-blockrelabel-2026-08-21`, its own `GraphWriteEvent`/`GRAPH-WRITE-LOG` row separate from 261-10's edge authoring. `ProblemsWorthSolving-Brain`: `6ec1acf`, `430d436` (local, unpushed per freeze).
- [x] 261-10-PLAN.md (wave 2) - the absorbed missing-`USES_FRAMEWORK`-edge batch, derived from tracked command frontmatter because the original audit artifact is unreachable. **DONE 2026-08-21** (`261-10-SUMMARY.md`): `scripts/derive-command-framework-edges.mjs` authored, reusing the plugin's shipped `scanMethodologyCommands()` via an absolute-path CJS-to-ESM bridge plus a cross-validated per-command attribution walk (the shipped function only aggregates to framework-name/use-count, discarding which command declared which framework); resolves against live canon with 3 batched read-tier queries, no second HTTP client. Live run: 50 `kind: methodology` commands, 51 declared pairs, **AUTHORABLE=0** (50 already carry an unstamped live `USES_FRAMEWORK` edge predating this repo's provenance convention, 1 -- `PEST Analysis` -- has no live `:Framework` node, matching CER-04's independently-measured row exactly), UNRESOLVABLE=1. Honest finding recorded plainly in `00-derivation.md` and the payload `README.md`: neither this batch nor 261-09's relabel moves the 59/112 zero-framework-command metric the worklist's own Section 9 named edge authoring as the sole lever for. Guarded compile_only payload directory authored (`01-merge-uses-framework.cypher` id-plus-name double-bound + dry-run/verify/undo/manifest/README), batch_id `pws-cmdfwedges-2026-08-21`, never executed, its own `GraphWriteEvent`/`GRAPH-WRITE-LOG` row separate from 261-09's relabel per the attribution rule. Same CER-05 frontmatter/REQUIREMENTS.md mismatch 261-09 flagged applies here too, not marked complete. `ProblemsWorthSolving-Brain`: `3899760`, `19f67f5` (local, unpushed per freeze).

**Wave 3** *(pre-flight, blocked on all authoring)*

- [x] 261-11-PLAN.md (wave 3) - payload JSON emitter for the HTTPS admin seam, mechanical batch-integrity gate, and the full window runbook with its close procedure written FIRST. **DONE 2026-08-21** (`261-11-SUMMARY.md`): `payloads/emit-payload-json.mjs` authored (serializer only, no `src/ingest` import, round-trips an `.mjs` payload to JSON for the HTTPS `ingest_framework` boundary); `scripts/check-ceremony-batch-integrity.mjs` authored (8 named checks, distinct exit codes 0/1/2, check 3 correctly printed `DEFERRED TO WINDOW` and never counted toward PASS, ran twice -- 32 PASS/0 FAIL/1 MISSING/1 DEFERRED after Task 1 with Task 2's own not-yet-written runbook as the one MISSING, then 32 PASS/0 FAIL/0 MISSING/1 DEFERRED exit 0 once Task 2 landed); `docs/2026-08-21-RUNBOOK-261-ceremony.md` authored with Section 9 (the close) written and verified FIRST, before any other section existed, all four `batch_id` values named across Sections 4-8, the FIX-01 round-trip transcribed as write item 1 with the before-CER-01-through-CER-04 ordering rule stated in bold, and a disclosed finding that the HTTPS `ingest_framework` tool's response does not surface `propReport` the way `run-ingest.mjs`'s in-process printout does -- the round-trip's load-bearing falsification check is repointed to the direct all-seven-key read comparison instead. No payload authored, no window opened, nothing pushed. `ProblemsWorthSolving-Brain`: `45748cc`, `5dc4d6a` (local, unpushed per freeze).

**Wave 4** *(THE WINDOW, one plan by D-11 necessity, INLINE ONLY, MCP required)*

- [ ] 261-12-PLAN.md (wave 4) - open, Session 0 snapshot, the FIX-01 live round-trip as write item 1, four homogeneous approval checkpoints, commit in order with a probe between the relabel and the edges, `GraphWriteEvent` per batch, CLOSE as the last scripted write item

**Wave 5** *(after the close)*

- [x] 261-13-PLAN.md (wave 5) - post-close probes, one `GRAPH-WRITE-LOG` row per batch plus a retrospective row for the 2026-08-20 heal run, the execution record, ONE navigator-approved push that discharges the Phase 260 freeze, and the Phase 262 handoff (fresh floor, live `Scenario Planning` resolver count for FLOOR-03, relabel-vs-edges attribution split) (completed 2026-09-02)

### Phase 262: Floor Green + SWEEP-02 Inversion

**Goal:** The named exit gate. FLOOR-01: `check-flagship-floor.cjs` exits 0 on a
window-fresh run (no probe failures, per TRUST-02). FLOOR-02 (carried from v2.0.0
SWEEP-02): the tier-0-no-key acceptance fixture repurposed to assert the keyless path
refuses correctly -- coverage kept, assertion inverted, never deleted. FLOOR-03: Scenario
Planning measures exactly-1 on the live graph post-FIX-03 before the floor run is ratified
(verify, never predict -- the runbook's arithmetic was wrong once already). **NOTE 2026-08-21:
260-05's live post-deploy round-trip actually measured 2, not 1 (matrix section 7 +
deployed round-trip agree). Re-verify live at 262's own planning time rather than trusting
either number carried forward; do not silently keep the exactly-1 assertion.**
**Requirements**: FLOOR-01, FLOOR-02, FLOOR-03
**Depends on:** Phase 261
**Repo:** MindrianOS-Plugin (CORRECTED 2026-09-02, per 262-RESEARCH.md's "Repo Ruling" -- the
gate script, the ratified denominator, the FLOOR-02 fixture and the tracked requirement IDs all
live here; the Brain repo's own independent `.planning/ROADMAP.md` has zero occurrences of
FLOOR-01/02/03 or "Phase 262," verified by grep. FLOOR-01's *measurement* runs entirely in this
repo; its *remediation* for 6 of 8 rows is Brain-repo work, handed off as a written work order,
never executed inline -- kept as a "ProblemsWorthSolving-Brain" pointer, not this phase's repo).
**Downstream:** Phases 254 and 255 (this session's consumption-wiring and section-affinity
work) both depend on THIS phase, not on the retired Phase 253 -- they read the `:Framework`
population and need it green.
**Theo flip (load-bearing, not a footnote -- see 262-RESEARCH.md "The Theo Flip"):** the gate
this phase measures reads response shapes that do not exist on Theo, the designated Brain
successor now weeks (not months) from cutover -- `check-flagship-floor.cjs` and
`scripts/build-brain-census.cjs` are both currently UNLISTED on Theo's own 7-file adaptation
list. This phase adds a tripwire (unrecognized envelope -> VOID, not a false MISS) rather than
adapting to Theo's shape now, and gets both files added to Theo's adaptation list.
**Plans:** 5/5 plans complete
Plans:
**Wave 1**

- [x] 262-01-PLAN.md - Wave 0 measurement floor: ratified-denominator integrity test, the D-07 SEP-projection probe, and the tests/run-all-262.sh aggregator (FLOOR-01)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 262-02-PLAN.md - The Theo tripwire: unrecognized response envelope becomes a VOID (kind unrecognized_shape), never a silent false RED (FLOOR-01, D-04)
- [x] 262-03-PLAN.md - FLOOR-02: the keyless fixture repurposed to no-identity-refusal, gate 1 hardened with a no-methodology-served negative assertion, wire string byte-locked (FLOOR-02, D-06)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 262-04-PLAN.md - The live, human-gated measurement sitting: dated floor verdict, FLOOR-03 re-measurement, SEP counts, write-seam check (FLOOR-01, FLOOR-03)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 262-05-PLAN.md - The signed gap ledger plus the Brain-repo work order and the Theo adaptation-list note (FLOOR-01, FLOOR-02, FLOOR-03, D-01/D-02/D-05)

### Phase 263: Carry-folds + Long-Tail Reader (post-green)

**Goal:** TAIL-01: a demand-ranked long-tail worklist reader over the existing ENRICH-01
queue (hit_count DESC, SOURCE/NO SOURCE join per row), no bulk authoring -- honest refusal

+ auto-queue stays the designed behavior for the unranked tail. SEED-A: the framework

UN-WIRED gate re-sourced from the live `:Framework` population, post-hygiene -- this is a
direct input into Phase 254's consumption-wiring work. SEED-B: grading/contradiction paths
check a framework's grounding (readiness) before contradicting content against it
(SEED-075) -- an ungrounded framework yields an honest cannot-grade, never an unreliable
contradiction. CARRY-01 (v2.0.0 CACHE-03): live 10+ turn hit-rate measurement, >= 0.91.
CARRY-02 (v2.0.0 AVAIL-03, operator): mindrian-brain suspension + dead env var deletion,
restore path rehearsed once. CARRY-03 (operator, Bolt-gated): the 7 ratified vector-index
DROPs execute at a Bolt-capable checkpoint (Render SSH key registered, confirmed live this
session: srv-d9geq2urnols73cimkfg@ssh.oregon.render.com), snapshot-first, one at a time.
**Requirements**: TAIL-01, SEED-A, SEED-B, CARRY-01, CARRY-02, CARRY-03
**Depends on:** Phase 262
**Repo:** ProblemsWorthSolving-Brain (SEED-A/B, TAIL-01) + operator legs (CARRY-01/02/03)
**Out of scope (recorded, not forgotten):** bulk enrichment of the 90-framework tail
(navigator doctrine: demand drives the queue); any change to WHAT crosses the Part 8
boundary; a permanent HTTP DDL tool (the 2-day-open-window lesson stands).
**Theo forward-compatibility (navigator ruling, 2026-09-02, standing rule -- CLAUDE.md):**
SEED-A/SEED-B's framework-grounding checks and the long-tail worklist reader both read the
incumbent `:Framework` population directly -- re-verify against Theo's population (712 nodes,
149 frameworks as of 2026-09-01, far smaller than the incumbent's) before assuming this
phase's queue logic ports unchanged at cutover.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 263 to break down)

### Phase 264: Roadmap-Type Selector: challenge-driven act-chain orchestration for the research command family

**Goal:** A navigator's stated research goal is silently classified into one of six
roadmap output-shapes and resolved to the matching framework-name chain via the existing
`chain_resolve` seam, and the Technical Roadmap chain's `find-bottlenecks` step opts into
the already-shipped `ralph_verify` bounded self-critique seam with a real adversarial-panel
`selfCritiqueFn`, proving challenge-driven execution end to end without touching
`chain-executor.cjs`'s B3 / Canon Part 3 stop-condition contract (verified, not asserted).
**Requirements**: R1-R5 (locked in `264-SPEC.md`; this phase sits outside REQUIREMENTS.md's
v2.1.0 REQ-ID scheme, so plans carry SPEC requirement numbers)
**Depends on:** None (independent of Phase 261-263's Brain-graph readiness/ceremony work --
touches `act-chain`/`chain_resolve`/SENSOR_REGISTRY, not the graph population)
**Repo:** MindrianOS-Plugin
**Milestone note:** Not part of v2.1.0 "Green the Floor" -- appended as the next open phase
number per PROJECT.md's continuous-numbering convention; sequence into v2.1.0's tail or a
future milestone at planning time, navigator's call, not blocked on 262/263 completing.
**Origin:** rethinking-mindrianos research trail
`research/2026-08-23-scientific-roadmapping-orchestrator/` -- synthesis of Convergent
Research's "Scientific Roadmapping" (six roadmap-type output taxonomy) + Leibo et al.'s
"A Manifesto for Multi-Agent Intelligence Research" (autocurricula run-loop), mapped onto
MindrianOS's existing research command family (find-bottlenecks, find-connections,
whitespace, find-analogies, macro-trends/explore-futures, build-thesis) and orchestration
substrate (act-chain, chain_resolve/chain_run, Workflow adversarial-verify/loop-until-dry).
**Plans:** 5/5 plans complete
Plans:
**Wave 1**

- [x] 264-01-PLAN.md -- chain table + drift validator + phase aggregator with the 166 regression, chain-executor zero-diff, and em-dash gates (wave 1, R2/R5/C-01)
- [x] 264-02-PLAN.md -- `lib/core/salient-governance.cjs`, the synchronous two-pass adversarial RS critic, plus its unit suite (wave 1, R4)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 264-03-PLAN.md -- SENS-18 roadmap-type classifier sensor, 3-array registration lockstep, 15-fixture suite (wave 2, R1)
- [x] 264-04-PLAN.md -- flagship direct-`runChain` challenge-driven proof + B3 source pin over chain-executor's gate functions (wave 2, R4/R5)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 264-05-PLAN.md -- sensor-to-`chain_resolve` wiring proof + phase closing gate (wave 3, R3/R5)

### Phase 265: Capability Radar Absorption + Routing (re-scoped, supersedes orphaned Phase 138)

**Goal:** Turn /mos:radar from a reader into a router so Claude Code capability findings from --fetch get ABSORBED (retrofit shipped code a new capability obsoletes) and WEAPONIZED (force future phase planning to consider them) instead of rotting in a one-shot SEED or an abandoned phase. Corrects three stale facts from the original 2026-06-01 scoping (originally filed as Phase 138, orphaned when ROADMAP.md's rolling window moved past it without shipping or retiring it): (1) subagent forking is now the unconditional default in Claude Code, not a probabilistic "likely supersedes" call against SEED-003 A4 -- settled, not still open; (2) the real destination for native-default-forking adoption is the PWS parallel-fan-out-then-consolidate engines (/mos:eureka, /mos:bono, /mos:find-connections, /mos:whitespace, /mos:find-analogies), not the previously-assumed Phases 133-136 which are unrelated; (3) the capability ledger needs refreshing from 2.1.159 to 2.1.246, screening in MCP interrupted-tool-call explicit errors, MCP elicitation dialog fixes (directly relevant to this plugin's own gate_render elicitation rung), and Agent Tool's clear-error-on-missing-agent-type fallback. Supersedes SEED-003 and the orphaned Phase 138 (mark both superseded-by this phase, do not delete).
**Requirements**: RADAR-01..RADAR-12, RADAR-14, RADAR-17..RADAR-31 (RADAR-13, RADAR-15 and RADAR-16 were retired before use, superseded by Phase 266's MCPFIX-01, MCPFIX-03 and MCPFIX-04)
**Depends on:** Phase 264
**Plans:** 23/23 plans complete (7 from the first planning pass, 16 added in the second pass on 2026-08-27). Executed across 5 DAG-verified waves (frontmatter declares 6; several wave-4/5-declared plans were DAG-satisfied by wave 2/3 dependencies and ran earlier). Final gate 2026-08-27: `bash tests/run-all-265.sh` (no escape flags) PASS=26 FAIL=0; `TEST_265_GRANTS_STRICT=1` PASS (0 unratified, 11/11 granted); `bash tests/run-all-264.sh` PASS=14 FAIL=0 with `lib/core/chain-executor.cjs` zero-diff intact; both doctor organs (capability-ledger-fresh, mcp-surface-tool-count) green; all generation/coverage gates green. Independently re-verified by the orchestrator, not just the executors' own reports.

**Scoping correction, recorded at plan time (2026-08-27):** stale fact (2) in the Goal above is itself a stale fact. Research verified against shipped code that NOT ONE of the five named PWS engines spawns a Claude Code subagent: eureka fires one detached Node process and polls, bono uses Promise.all over an in-process grid (navigator-confirmed as the intended final design), find-connections runs sequential Brain MCP queries in the main context, whitespace shells one script per subcommand, and find-analogies uses Brain calls plus a report script. Default subagent forking is a no-op for all five. The real fan-out surfaces are /mos:act --swarm, /mos:persona --parallel, /mos:grade --full, and /mos:trending-to-absurd (Expert path), and all three explicit ones instruct Claude to pass run_in_background, a parameter the platform removes in fork mode. A fourth stale fact nobody flagged is the most consequential: references/capability-radar/changelog-cache.md tops out at 2.1.128 and was last written 2026-05-05, so the ledger is 118 versions behind, not 87. The corrected reasoning is preserved in docs/RADAR-ABSORPTION-265.md rather than lost.

Plans:

- [x] 265-01-PLAN.md - Wave 1 - the capability ledger, freshness tripwire, doctor organ, and phase test harness
- [x] 265-02-PLAN.md - Wave 1 - MCP elicitation schema currency (stops multi-select rung-1 gates showing raw slugs)
- [x] 265-03-PLAN.md - Wave 1 - the three swarm-command retrofits: run_in_background removal, the reviewed allowed-tools Task grant, and the reversed resolveModel fix
- [x] 265-04-PLAN.md - Wave 1 - explicit dispatch shapes for trending-to-absurd and explore-opportunity, plus the navigator decision on parallelizing the explore legs
- [x] 265-05-PLAN.md - Wave 2 - /mos:radar --fetch writes the ledger under an injection fence, and both radar reference docs corrected
- [x] 265-06-PLAN.md - Wave 2 - retire SEED-003 and Phase 138 by marking, close drift finding W007-138, and write the decision record
- [x] 265-07-PLAN.md - Wave 3 - regenerate skill and dist mirrors, file the two-home dev-research trail, and run the phase gate

**Second planning pass, 2026-08-27.** The navigator settled nine additional workstreams after the
first pass shipped its plans: the MCP-layer audit, the file-meeting redesign (four parts), the six
generative-redesign candidates, the online-research gap, the persona-builder duplication, and the
explore-opportunity build-out (the navigator answered 265-04's Task 3 decision gate with
`build-now-in-265`). Plans 265-08 onward are that scope. Plan 265-08 was written and then DELETED
before commit: Phase 266 was created the same day to own the four crisp MCP fixes on an independent
shipping schedule, so 265-08 (the instructions 2KB overflow) duplicated MCPFIX-01 exactly, and plans
265-09 and 265-17 were rescoped down to what Phase 266 does not cover. The numbering gap at 265-08
is deliberate.

- [x] 265-09-PLAN.md - Wave 1 - Brain tool descriptions naming retired backends, plus the wire-level description hygiene tripwire Phase 266's shape checks do not cover
- [x] 265-10-PLAN.md - Wave 1 - file-meeting: ask the meeting date before extraction, probe transcript size, and actually render the declared F.8 gate
- [x] 265-11-PLAN.md - Wave 1 - lens-engine: put weighted-by-context on the existing Promise.all branch so /mos:research stops fetching lenses one at a time
- [x] 265-17-PLAN.md - Wave 1 - retire the frozen MCP tool counts and the breached token-budget claim in the server header and three docs
- [x] 265-12-PLAN.md - Wave 2 - the reviewed subagent-dispatch grant registry, covering both Task and Agent tokens (closes the invisible deep-grade grant)
- [x] 265-13-PLAN.md - Wave 2 - declaration truth: 19 unfilled [methodology] placeholders, the futures web_scope correction, and four live requires_evidence consumers
- [x] 265-14-PLAN.md - Wave 4 (declared) / Wave 3 (DAG-actual) - mos-reason: one subagent per room section behind the migration-backup guard, with a cross-section coherence check
- [x] 265-15-PLAN.md - Wave 4 (declared) / Wave 3 (DAG-actual) - scout step 4b: per-competitor fan-out with same-event dedup and typed failures in the shared scanner module
- [x] 265-16-PLAN.md - Wave 4 (declared) / Wave 2 (DAG-actual, depends only on 265-03) - persona: the generate-personas MCP action routes to /mos:persona --parallel instead of serving template output as analysis
- [x] 265-18-PLAN.md - Wave 4 (declared) / Wave 2 (DAG-actual, depends only on 265-04) - explore-opportunity: probe-first parallel legs with a cost guard that reproduces quality_early_stop's cost outcome, zero diff on the shared executor
- [x] 265-19-PLAN.md - Wave 4 (declared) / Wave 3 (DAG-actual) - file-meeting: five parallel whole-transcript extraction perspectives feeding (never bypassing) the nugget routing gate
- [x] 265-20-PLAN.md - Wave 4 (declared) / Wave 3 (DAG-actual) - deep-grade: reconcile the 5-versus-7 rubric FIRST, then the per-component panel with grade-grant's fail-closed consolidation
- [x] 265-21-PLAN.md - Wave 4 (declared) / Wave 3 (DAG-actual) - vault import review and find-analogies --external: threshold-gated and dedup-gated fan-outs
- [x] 265-22-PLAN.md - Wave 4 (declared) / Wave 3 (DAG-actual) - diffusion: a roster parameter on runIntelPipeline's existing stages, closing the one genuine online-research gap
- [x] 265-23-PLAN.md - Wave 5 (declared) / Wave 4 (DAG-actual) - ratify every wave-4 dispatch grant, build the MCP surface doctor organ, and record every deferred architecture decision in the ledger
- [x] 265-24-PLAN.md - Wave 6 (declared) / Wave 5 (DAG-actual) - second close: regenerate the mirrors again, file the second-pass dev-research trail, and run the full gate with the grant strict flag on

### Phase 266: MCP Layer Correctness Fixes

**Goal:** Fast, independently shippable fixes to the MCP transport layer, found live during Phase 265's audit. (1) CRITICAL: `lib/mcp/runtime-instructions.cjs` serves 2173 bytes against Claude Code's 2KB instructions cap (since 2.1.84), silently truncating the Canon Part 8 graph-boundary paragraph mid-sentence in every session -- fix by trimming under 2048 bytes without losing Part 8 language, and fix `no-instructions.test.cjs` to assert the real host-side byte cap instead of the wrong boundary. (2) `tool-router.cjs:648` splices 80 raw chars of `voice-dna.md` into the `room_state` tool description, shipping a malformed stray-H1 mid-word-cut description to every host. (3) `mcp-dep-heal.cjs:104` runs a blocking `spawnSync npm install` capped at 120s during MCP `initialize`, 4x the host's own ~30s connect timeout, so it always fails from the host's side first. (4) the MCP guardrail test reports 35 passed / 0 failed while covering only 8 of 36 registered tools, a false-coverage signal. Deliberately decoupled from Phase 265 (capability-radar-absorption-routing): that phase's redesign work (parallel subagent dispatch across multiple commands) is exploratory and slower; these are crisp, low-risk, mechanical fixes that should ship in the next version cut on their own schedule, not wait on the larger phase.
**Requirements**: MCPFIX-01, MCPFIX-02, MCPFIX-03, MCPFIX-04 (minted at plan time 2026-08-27)
**Depends on:** none -- deliberately independent of Phase 265 so it can ship on its own schedule
**Plans:** 5/5 plans complete. 266-05 closed the MCPFIX-03 gap 266-VERIFICATION.md found (per-call connect budget compounding to a measured 60296ms across the 4 sequential module-scope heal calls each entry point makes, against a ~30000ms host connect timeout) by replacing it with ONE process-wide shrinking deadline. Phase independently re-verified passed 2026-08-27 (8/8 must-haves; `gsd-tools query phase.complete` overwrote this line with a generic "5/5 plans complete" one-liner, restored by hand here per this repo's established resync-clobber precedent).

Plans:

- [x] 266-01-PLAN.md -- wave 1, MCPFIX-01: trim RUNTIME_INSTRUCTIONS under the 2048-byte host cap with the Canon Part 8 paragraph byte-identical, pin the cap at the HOST boundary, create tests/run-all-266.sh
- [x] 266-02-PLAN.md -- wave 1, MCPFIX-02: replace the voice-dna.md splice in room_state with authored prose naming its five commands, delete the dead compact path at both ends
- [x] 266-03-PLAN.md -- wave 1, MCPFIX-03: bound both arms of the dependency-heal race to a connect-path budget under the host connect timeout, keep the SessionStart hook at 120s
- [x] 266-04-PLAN.md -- wave 2, MCPFIX-04: expand tests/test-234-tool-description-floor.cjs to every registered tool, report its own coverage, run the phase gate with no escape
- [x] 266-05-PLAN.md -- wave 2, MCPFIX-03 GAP CLOSURE (2026-08-27): replaced the per-call connect budget with ONE shrinking process-wide deadline (beginConnectPathBudget/connectPathRemainingMs) armed at each entry point, short-circuits every heal call once it is spent, added the cumulative multi-call wall-clock test (tests/test-266-connect-path-process-budget.cjs) the phase was missing. `bash tests/run-all-266.sh` PASS=9 FAIL=0. See 266-05-SUMMARY.md.

### Phase 267: MCP Stateless Protocol Migration

**Goal:** CORRECTED SCOPE (2026-08-27, post-research) -- the original goal statement below the line was wrong on its central factual claim and has been superseded; kept for the paper trail, not as current direction.

Actual finding: `@modelcontextprotocol/sdk@1.30.0`'s `types.js` is byte-identical to 1.29.0 -- the `sessionIdGenerator: undefined` pattern cited as proof of stateless-spec support predates SEP-2575 entirely and is not evidence of anything. The real 2026-07-28 spec lives in a different, new package family (`@modelcontextprotocol/core`/`/server`/`/client`/`/node`, v2), not a version bump of the `sdk` package this repo vendors.

Further correction: the "Brain server" half of this phase does not belong to MindrianOS-Plugin at all. `/home/jsagi/Theo/package.json` -- a separate, actively developed repo -- describes itself verbatim as "Theo -- MindrianOS's consolidated MCP server over the Book of Innovation graph": it IS the designated Brain-hookup replacement (per the navigator's standing note that Theo replaces MindrianOS's Brain hookup soon), and it is already on `@modelcontextprotocol/sdk@1.30.0` and `zod@4.4.3` -- ahead of this repo on both, including the exact zod 3-to-4 bump this phase's research flagged as carrying a silent-failure risk. There is no Brain-server migration for MindrianOS-Plugin to build here; that work is Theo's own, in Theo's own repo, tracking ahead of this one already.

**Corrected scope: the local `mindrian-os` MCP server only, and it is currently BLOCKED**, not buildable now -- it depends on an upstream `ext-apps` peer-dependency pin that has not been investigated in depth (only surfaced, not root-caused or confirmed unworkaroundable). Do not plan or execute this phase until that blocker is either resolved upstream or confirmed to have a safe local workaround. See `267-RESEARCH.md` for the full finding and `267-RESEARCH-stateless-spec-update.md` for the original (partially superseded) spec research.

**Navigator ruling (2026-09-01, RESOLVES the three-way decision `267-RESEARCH.md`'s primary recommendation left open): WAIT UPSTREAM.** Do not vendor the two SDK-v1-dependent ext-apps internals; do not gate MCP Apps off. Re-verified live against npm this session: `@modelcontextprotocol/ext-apps` is still at `1.7.5` (dist-tag `latest`), peer dep still `@modelcontextprotocol/sdk: ^1.29.0` -- unchanged since the 07-23 finding, confirmed not stale. Consequence, stated plainly so a future session does not silently re-litigate this: **Phase 268's W1 (MCP-tool transition) stays blocked indefinitely**, with no target date, until ext-apps ships a v2-compatible release. Revisit by re-running the same npm check above; do not re-open the vendor-vs-gate-off question without a new navigator ruling.

**Re-scoped and planned (2026-09-23).** The WAIT UPSTREAM condition above is satisfied: `@modelcontextprotocol/ext-apps` 2.0.0 shipped 2026-09-08 (peers on the v2 family), so the blocker is gone. Navigator-approved scope (`267-CONTEXT.md`, after the force-refreshed `267-RESEARCH.md`): a local-server-only, unified, internally staged SDK v1 -> v2 migration of `bin/mindrian-mcp-server.cjs` (stdio and both HTTP branches), `bin/mindrian-brain-mcp-client.cjs`, `bin/mindrian-mcp-shim.cjs`, `lib/mcp/adapter-client.cjs` and every `lib/mcp` registrar (51 variadic sites, hand-migrated, no codemod). Out of scope: `mcp-server-brain/` (dead), Theo (its own repo and its own v1-pin decision), `lib/core/brain-client.cjs`, the MRTR rework of gate rung (a), and any re-architecture of the flag-ON daemon's room-binding identity. Locked stage order: W0 zod 4 + sdk 1.30.1 on v1, W1 brain shim canary, W2 local server stdio branch, W3 HTTP branches, W4 remove v1 last. Seven NEW FAILURES are on record (three from research, four found and reproduced at plan time); six are fixed in the wave that owns their file, and one (flag-ON shim pre-seeded session id rejected, RCA 7) is filed and pinned for a navigator decision because its fix changes the identity model this phase is ruled not to touch.

**Requirements**: MCPV2-01, MCPV2-02, MCPV2-03, MCPV2-04, MCPV2-05, MCPV2-06, MCPV2-07, MCPV2-08, MCPV2-09, MCPV2-10, MCPV2-11, MCPV2-12, MCPV2-13, MCPV2-14, MCPV2-15, MCPV2-16, MCPV2-17, MCPV2-18, MCPV2-19 (minted at plan time 2026-09-23, extending `267-RESEARCH.md`'s own MCPV2-01..14 Validation Architecture table; registered in `.planning/REQUIREMENTS.md` by plan 267-18, per the Phase 254/257/265/267.2/340 precedent)
**Depends on:** none blocking (Phase 339 Theo cutover shipped; ext-apps 2.x upstream)
**Plans:** 18/18 plans executed (complete 2026-10-02; MCPV2-13 open, see the close line below)

Plans:

- [x] 267-01-PLAN.md -- W0: baseline on the unchanged tree, SDK-independent wire helper, run-all-267 aggregator, sdk-era / lockstep / per-commit CIRS gate tests (MCPV2-01, -08, -19). 267-01-SUMMARY.md: PLAN_BASE 211030b13, CONNECTOR_DESCRIPTORS=31, SHAPE_VIOLATIONS=53, wire snapshot 44/9/10/3 local + 6 brain-shim tools. Zero production files touched. Two new pre-existing test-257 egress-boundary failures found and logged to deferred-items.md (out of scope, not fixed).
- [x] 267-02-PLAN.md -- W0: seven RCAs for the NEW FAILURES, filed before any fix (MCPV2-15)
- [x] 267-03-PLAN.md -- W0: zod 4 + @modelcontextprotocol/sdk 1.30.1 green on v1, zod-4 wire delta measured then pinned as the accepted set (MCPV2-03, -12, -19). 267-03-SUMMARY.md: zod 3.25.76 -> 4.6.5 (range ^4.2.0), sdk 1.29.0 -> 1.30.1, in lockstep across all three dependency files (npm ls zod: one deduped instance). Measured delta pinned into tests/fixtures/267/zod4-accepted-deltas.json (37 tools lose additionalProperties:false at 40 sites, 1 propertyNames gain, 2 safe-integer-bound gains, zero description diffs); tests/test-267-mcpv2-zod4-contract.cjs RED-before/GREEN-after. tests/test-198-contract-schema.test.cjs made zod-version-agnostic, same pre-existing failure preserved. Zero registration-code changes (git diff PLAN_BASE -- lib bin empty); every 267-BASELINE.md suite re-run with the same named pre-existing FAILs, nothing newly red.
- [x] 267-04-PLAN.md -- W0: handshake-only stdio tee, live CLI probe, navigator Desktop/Cowork probe checkpoint (MCPV2-13). PARTIAL (2/3 tasks): tests/helpers/mcp-stdio-tee.cjs + self-test (8/8 green) + opt-in CLI probe shipped and committed; live CLI probe run once (claude 2.1.281, plain initialize at 2025-11-25, elicitation declared, no server/discover -- zero drift from 267-RESEARCH.md); 267-TRIPOLAR-PROBES.md opened with CLI filled, Desktop/Cowork snippets ready. Task 3 CLOSED by 267-18: the navigator's Desktop wire probe ran 2026-10-02 (commit c5add6eb6); Cowork never ran and is deferred. See 267-04-SUMMARY.md and 267-TRIPOLAR-PROBES.md.
- [x] 267-05-PLAN.md -- W1 canary: v2 family installed and vetted, brain stdio shim on serveStdio, both eras, Part 8 intact (MCPV2-11, -10, -09). 267-05-SUMMARY.md: @modelcontextprotocol/{server,core,client}@2.1.0 installed in lockstep (npm view re-checked live, one deduped core instance, three dated VETTED allowlist entries), lib/core/mcp-dep-heal.cjs FALLBACK grew a third entry. tests/test-267-mcpv2-brain-shim.cjs (MCPV2-11) went RED (PASS=4 FAIL=2: the 2026 arm, the source arm) before migration, GREEN (PASS=6 FAIL=0) after. bin/mindrian-brain-mcp-client.cjs migrated to @modelcontextprotocol/server's McpServer + serveStdio, zero changes to the six registerTool calls/schemas, zero diff on brain-client.cjs/part8-egress-guard.cjs/mcp-server-brain against PLAN_BASE. Fixed two Rule-1 bugs in existing tests directly caused by the migration (test-267-mcpv2-sdk-era.cjs Arm B's premise did not survive contact with the real v2.1.0 package; test-257-strict-input-shapes.cjs Arm E needed narrowing for v2's registerTool arguments-normalization, verified not a bypass via new Arm E2). bash tests/run-all-267.sh PASS=23 FAIL=0 SKIP=10; every 267-BASELINE.md suite re-run with the same named pre-existing FAILs, nothing newly red beyond the two documented, fixed test bugs.
- [x] 267-06-PLAN.md -- W2: registration-API test (RED) then tool-router.cjs + contract-version.cjs to registerTool, CIRS gate per commit (MCPV2-02, -08). 267-06-SUMMARY.md: tests/test-267-mcpv2-registration-api.cjs (a recording fake McpServer, stack-frame attribution, `--file` per-commit mode plus a full-mode live wireSnapshot check) went RED (11 + 1 v1-variadic FAIL lines) before migration. tool-router.cjs's 11 sites and contract-version.cjs's 1 site rewritten to registerTool(name, {title, description, inputSchema: z.object(shape)}, cb) on the still-v1 McpServer, one commit per file, descriptions/shapes byte-identical (zod4-contract proof), titles mechanically derived. CIRS gate green at each commit. Fixed a Rule-1 regression this rewrite directly caused in 10 pre-existing test fixtures whose fake McpServer only understood the removed v1 `.tool()` form (added a `.registerTool()` capture sibling to each). bash tests/run-all-198.sh and run-all-267.sh both match 267-BASELINE.md exactly (13/3/0 and 23/1(expected)/9 respectively); full-mode registration-API check stays documented-RED until 267-09. One pre-existing, unrelated test-347 failure logged to deferred-items.md, not fixed.
- [x] 267-07-PLAN.md -- W2: gate.cjs stale elicitation premise fixed test-first (RCA 3) + gate/chain/claim registrars (MCPV2-07). 267-07-SUMMARY.md: tests/test-267-mcpv2-gate-premise.cjs went RED (stale "do not declare it" phrase, no 2.1.280 mention) before a comment-only fix (gate.cjs's two comment blocks now cite the live-verified Claude Code 2.1.280 elicitation declaration, Desktop/Cowork stated unprobed); RCA 3 resolved, moved to .planning/debug/resolved/, knowledge-base.md block added. gate.cjs (2 sites), chain.cjs (2), claim-verify.cjs (2), claim.cjs (1) migrated to registerTool(name, {title, description, inputSchema: z.object(shape)}, cb), one commit per file, CIRS/zod4/registration-API gates green after each -- 19 of 51 phase-wide sites now migrated. Fixed a Rule-1 regression across 8 pre-existing fake-server test fixtures the migration directly broke (registerTool capture siblings added, matching the 267-06 precedent). Three pre-existing, confirmed-unrelated findings logged to deferred-items.md (test-237-approve-executes.cjs's stale mutation-test needle; check-tool-honesty.cjs's scanAll() not recognizing registerTool( sites, a phase-wide gap already silently live since 267-06; test-353-filing-gate.cjs's EVENT_TYPES.size drift), none fixed (out of scope). bash tests/run-all-198.sh matches baseline exactly (13/3/0); bash tests/run-all-267.sh reads PASS=23 FAIL=2 SKIP=8 -- one documented-expected (full-mode registration-API check, red until 267-09) plus the one deferred check-tool-honesty regression named above, not a new functional defect.
- [x] 267-08-PLAN.md -- W2: remaining ten tools/*.cjs registrars, one commit per file (MCPV2-02, -08)
- [x] 267-09-PLAN.md -- W2: dead runtime-loop prompts fixed test-first (RCA 4) + prompts/resources registrars (MCPV2-16)
- [x] 267-10-PLAN.md -- W2: ext-apps 2.x + app-views schema: -> inputSchema: fix with realpath-contained room_path (RCA 2) (MCPV2-04)
- [x] 267-11-PLAN.md -- W2: the swap, v2 McpServer + serveStdio, dual-era wire test incl. elicitation arms, gated on the Desktop probe (MCPV2-02, -07)
- [x] 267-12-PLAN.md -- W3: flag-OFF HTTP to createMcpHandler (RCA 1), tree watcher hoisted, localhost Host/Origin guards (MCPV2-05, -17)
- [x] 267-13-PLAN.md -- W3: SIGTERM exit after teardown (RCA 5) and honest listen failure (RCA 6) (MCPV2-14)
- [x] 267-14-PLAN.md -- W3: flag-ON daemon isLegacyRequest routing, sessionful legacy on v2 Node transport, modern leg legacy:'reject' (MCPV2-06, -17)
- [x] 267-15-PLAN.md -- W3: shim + adapter-client to @modelcontextprotocol/client, default 2025 mode, RCA 7 pinned (MCPV2-06)
- [x] 267-16-PLAN.md -- W4: Phase 354 tests and probes moved off v1, verdicts equal baseline (MCPV2-18)
- [x] 267-17-PLAN.md -- W4: last four v1 importers, then uninstall @modelcontextprotocol/sdk in lockstep (MCPV2-18, -09, -12, -19)
- [x] 267-18-PLAN.md -- close-out: final gates vs baseline, post-migration Tri-Polar checkpoint, requirements registration, four seeds, dual-home research trail (MCPV2-13 + registration). 267-18-SUMMARY.md: final gates measured vs baseline (267-VERIFICATION-GATES.md), CLI verified post-migration on Claude Code 2.1.287 (host now opens with server/discover, gate at rung (b), navigator-accepted), Desktop human smoke and Cowork DEFERRED by navigator ruling with an automated Desktop-surrogate record, MCPV2-01..19 registered (16 closed, 03/08 await the peer-drift baseline refresh, 13 open), seeds SEED-108..111, research trail filed at the plugin-side fallback (mirror PENDING)

**Phase 267 closed 2026-10-02 (18/18 plans).** The local MCP servers run on the v2 SDK in both protocol eras and the v1 `@modelcontextprotocol/sdk` is removed. Evidence: `267-VERIFICATION-GATES.md` (every baseline command re-measured) and `267-TRIPOLAR-PROBES.md` (CLI measured live; Desktop human smoke and Cowork deferred by navigator ruling, so MCPV2-13 stays open and the phase claims only CLI and an automated Desktop surrogate). Open items: RCA 7 (`mcp-shim-preseeded-session-id-rejected`, fix pending a navigator decision, seed SEED-108); `desktop-session-binding-fallback` (separate RCA, unchanged by this phase); the CIRS (c) and zod4 baseline refresh (MCPV2-08, MCPV2-03) after Phase 366 lands; stale "via sdk" comments, cve-db notes and the 363-pre-phase fixture (SEED-111).

> **Paper trail (relocated 2026-10-02 from inside the Phase 354 section, where gsd-tools had misplaced it; the stale "Requirements/Depends on/Plans: 0 plans/TBD" header lines that came with it were dropped so roadmap parsing reads only the real Phase 267 header above):**
>
> Original goal statement (superseded, kept for paper trail): Bump vendored `@modelcontextprotocol/sdk` from 1.29.0 to 1.30.0+ and adopt the 2026-07-28 stateless-first MCP spec (SEP-2575) across both MCP servers (mindrian-os local server, mcp-server-brain). Scope: (1) enable stateless mode on both servers, removing dependence on the `initialize`/session handshake this repo currently assumes; (2) rework `lib/mcp/gate-render.cjs`'s elicitation implementation from held-open-SSE-stream to the new Multi Round-Trip Requests (MRTR) pattern (`input_required`/`inputResponses`); (3) verify backward compatibility per the Tri-Polar rule (CLI/Desktop/Cowork); (4) re-test the full MCP layer against the new model.
>
> **Next action:** `267-RESEARCH.md` (2026-08-27) states its own validity window as 14 days and is now 27 days stale beyond that -- SDK moved 1.30.0 -> 1.30.1 and ext-apps moved 1.7.5 -> 2.0.0 since it was written. Re-run `/gsd-plan-phase 267 --research` (force-refresh) before planning, not `--skip-research` -- Open Questions 1 (does the navigator still want the Brain-server-first split now that the reason for it may be moot?), 2 (ext-apps ruling, likely moot now), 3 (codemod CJS spike), 4 (D-MOAT-1 plan-tier seam through `createMcpHandler` -- a security spike, not a task) and 6 (fresh elicitation-capability wire probe on all three surfaces) all need re-answering against current state, not the 2026-08-27 snapshot. Assumption A6 (zod 3->4 blast radius across this repo's ~200 call sites) is still marked "High and unmeasured" and remains the single largest un-sized risk in the phase regardless of the ext-apps unblock.

### Phase 340: Canon Currency Audit and Amendment (v1.24 to next) -- close the drift between docs/MINDRIAN-CANON.md (last touched 2026-06-25) and four fronts that shipped since: (1) SOURCED CLAIMS DOCTRINE, navigator-ruled 2026-09-05, new Part 12 sub-clause distinguishing hedged-opinion elevation (Canon-legal) from hedged-fabrication (a disclaimer word never exempts an invented number; sourced-or-absent), mirrored into agents/larry-extended.md, traced to SEED-086 and the real Aronhime fabrication incident; (2) THEO BLINDNESS, verified this session: grep confirms zero mentions of Theo anywhere in the Canon, and Appendix C Glossary line 728 still names pws-brain-mcp.onrender.com (the now-retired Memgraph incumbent) as THE Brain, though Phase 339 (shipped 2026-09-04) already flipped brain-client.cjs's live default origin to theo-mcp.onrender.com in production -- Part 8 and the Glossary need the cutover reflected; (3) LOCAL-GRAPH HARDENING, Part 9's chokepoint doctrine should be checked against Phase 273's SQLite chokepoint hardening and the Phase 276 node-insert.cjs single-write-chokepoint precedent for currency; (4) EXTENDED ICM SCHEMA, Phase 275's SECTION_NAMES 8-to-11 extension plus its L1/L2/L3 per-section mechanisms (statement field, CONTEXT.md writer, references/ factory dir) should be checked against Part 9's ICM Layer 0-4 doctrine (Appendix B) for currency. Sub-scope 1's direction is navigator-approved; exact clause wording for all four remains an open blocking checkpoint per this Canon's own Appendix D precedent (every one of 37 prior amendments required navigator sign-off on the literal text before any canon byte landed) -- this phase's discuss step is where that wording gets locked, not this registration. Harness-as-code detector work (a check-tool-honesty.cjs sibling for prose-fabrication) is explicitly OUT of this phase's scope, named as a phase-2 dependent on SEED-032/SEED-062 once that harness exists.

**Goal:** Close the drift between `docs/MINDRIAN-CANON.md` (v1.24, last touched 2026-06-25) and the codebase it governs, via a genuine part-by-part sweep of all 12 Parts and 4 Appendices (navigator directive D-03: "revisit full Canon to fit what Mindrian is, what it needs to be, and its current stack and architecture and JTBD, Larry"). The sweep confirmed the four registered fronts AND surfaced four more (Part 4's typed-edge vocabulary 15 types behind what ships, Part 7's prescriptive "25 methodology commands" stale by ~4.5x, Part 2's retired Pinecone backend, Part 11's stale surface-count snapshot). These land as THREE navigator-gated amendment waves, one Appendix D entry each - entry 38 (Sourced Claims Doctrine, canon v1.25), entry 39 (graph-substrate currency: Part 9 two-chokepoint split, Part 4 edge reconciliation, Appendix B ICM citations, canon v1.26), entry 40 (corpus figures corrected: Appendix C Theo origin, Part 2 e5-local, Part 7 de-frozen surface, Part 11 refreshed snapshot, plus the parallel CLAUDE.md fixes in the SAME commit, canon v1.27) - each preceded by a blocking navigator APPROVE on the exact prose, each carrying its own floor test, none weakening a frozen scalar or touching Appendix D entries 1-37.
**Requirements**: CANON-01, CANON-02, CANON-03, CANON-04, CANON-05, CANON-06, CANON-07, CANON-08, CANON-09, CANON-10 (minted at plan time 2026-09-05 from `340-RESEARCH.md`'s draft table, distributed across the 5 plans below, registered in `.planning/REQUIREMENTS.md` by plan 340-05, the phase-close plan, per the Phase 272 `PYPORT-` / Phase 273 `CHOKE-` / Phase 274 `ANCHOR-` / Phase 275 `ICML-` / Phase 276 `TOOLHON-` precedent)
**Depends on:** Phase 339
**Plans:** 5/5 plans complete

Plans:

- [x] 340-01-PLAN.md - Wave 0 scaffold: `tests/run-all-340.sh` aggregator (3 `run_if` legs SKIP until their wave lands, 4 `run` regression legs green today) plus `340-LIVE-VERIFICATION.md`, the dated live-command re-verification of every figure and citation the three amendment waves consume. Closes RESEARCH Open Questions 2 and 3. Autonomous, zero canon bytes (CANON-10)
- [x] 340-02-PLAN.md - Amendment Wave A, canon v1.24 to v1.25: the Sourced Claims Doctrine into Part 12 plus its required mirror into `agents/larry-extended.md`, as Appendix D entry 38, behind a blocking navigator APPROVE on the exact prose (CANON-01)
- [x] 340-03-PLAN.md - Amendment Wave B, canon v1.25 to v1.26: Part 9's two-chokepoint doctrinal split (D-01), Part 4's typed-edge-vocabulary reconciliation, and Appendix B's ICM code citations (D-02), as Appendix D entry 39 with a multi-Part placement-proof floor test, behind a blocking navigator APPROVE (CANON-02, CANON-03, CANON-04)
- [x] 340-04-PLAN.md - Amendment Wave C, canon v1.26 to v1.27: Appendix C's Theo origin, Part 2's e5-local backend, Part 7's de-frozen command surface and Part 11's refreshed snapshot, as Appendix D entry 40 in the entries-13/16 "corpus figures corrected" voice, with the parallel CLAUDE.md corrections in the SAME commit (Pitfall 3), behind a blocking navigator APPROVE plus three named rulings (CANON-05, CANON-06, CANON-07, CANON-08, CANON-09)
- [x] 340-05-PLAN.md - Phase close-out: post-amendment verification sweep (suite green, drift re-check, per-number Appendix D preservation proof, residual gaps named openly), `CANON-01 .. CANON-10` registered in `.planning/REQUIREMENTS.md`, and the Dev-Research Compositing trail filed to `rethinking-mindrianos/research/` mirrored to `mindrianOS/research/`. Autonomous (CANON-10)

Handoff (added by 344-09, 2026-09-14): `docs/2026-09-14-CANON-APPENDIX-B-PROPOSED-AMENDMENT.md` (Phase 344, LAYER-14/WD-1) is a named input for this phase's still-open sub-scope 4 (Extended ICM Schema) -- the literal proposed Appendix B Layer 0/Layer 4 wording, ready to lift when a Phase 340 continuation or navigator-designated successor next opens a Canon amendment window; zero Canon bytes have landed for it yet.

### Phase 341: Install and update overhaul: npm-source plugin artifact, heavy-dep cut, one install location, transactional update

**Goal:** Make `claude plugin install/update mos@mindrian-marketplace` complete on Windows, Mac and Linux by shipping a built artifact instead of a git checkout. Verified 2026-09-09 on two platforms (Windows 11 QA teardown + Linux dev box): the documented update path dies in `git clone` (`fatal: early EOF`) because release.sh Step 6.7 force-vendors `node_modules` into the release tag - 410 MB / 8,880 files at v2.0.0-beta.29, of which ~380 MB is `@huggingface/transformers` + onnxruntime-node/-web + sharp/libvips (23 native binaries for every platform), added 2026-07-05 by Phase 211-01 AFTER the 2026-05-21 "32M pure JS" audit that justified vendoring. The tag checks out at 755 MB / 16,597 files (`.planning` 57 MB and `tests` 44 MB ship too); product code is 30 MB / 2,079 files; the MCP-critical pure-JS dep set is 29 MB. Navigator-locked path (Decision Gate 2026-09-09): marketplace `source: npm` pinned to the version; `package.json` `files` whitelist = runtime tree; transformers out of `dependencies` (Eureka installs on demand, existing `encoder_unavailable` degrade + Doctor class S); pure-JS deps via `npm-shrinkwrap.json` + the loader's `npm ci --ignore-scripts` (ratified 2026-09-09: platform-correct per machine, sqlite-vec's five platform packages resolve locally; measured 9.3 s cold against the documented 60 s cutoff; `bundleDependencies` rejected by measurement, it packs only the publish host's platform package). Target tarball ~2,092 entries / 30.5 MiB, far under the platform's documented 256 MiB / 20,000-entry plugin ceiling; exclude `lib/wiki/editor-src` (its nested node_modules alone is 9,119 entries). Then: delete Step 6.7 + Commit A/B node_modules churn; retire `install.sh` as a primary path, `/mos:update` Steps 6-7 + restart touch-file, doctor classes A/H and the two-topology halves of I/J; collapse `/mos:update` to Check, Confirm, loader, Verify; add a Phase 298 harness policy (blocking rung) asserting published tarball size + entry count against the ceiling so a 211-01-class dependency can never silently 13x the payload again. Fallback: `archive` source (HTTPS zip + documented `sha256`, Claude Code v2.1.224+) via `git archive` + `export-ignore`. Findings prelude: `.planning/phases/341-*/341-FINDINGS.md`. Sibling scope: Phase 285 (SEED-015 selective install).
**Requirements**: D-01 .. D-13 (no REQ-IDs are registered for this phase in REQUIREMENTS.md; the CONTEXT.md locked decisions ARE the requirements, plus the folded registry-drift todo which rides D-08). Discretion items resolved by research: the exact `files` list with `!` negations (`docs/` and `dist/` do NOT ship, zero runtime readers each), the `.planning` runtime readers (`pitch-feedback-schemas.cjs` self-test writes to `os.tmpdir()`; `drift-baseline`, `skillopt-schemas` and `reconcile-runner` ship), shrinkwrap generation at the former Step 6.7 slot with no `NODE_ENV=production`, and `install.sh` retired (four documented distribution paths, none of which need it).
**Depends on:** Phase 340
**Outcome:** Executed 2026-10-28 and 2026-10-29 (10/10 plans), NOT live until a release carries it. Cold install proof WAIVED by the navigator, not observed on Windows or macOS (ruling 2026-10-28). install.sh is retired, /mos:update is Check, Confirm, Loader, Verify, and doctor classes A and H are retired. Plan 341-10 kept the class I and J legacy-topology halves because they are still reachable. OPEN: Windows and macOS runs, the legacy-clone migrator gap and dangling symlinks, the brain-shim exit defect, the three known red legs in tests/run-all-341.sh, and the room-side research trail (see docs/install/INSTALL-OVERHAUL-341.md).
**Plans:** 10/10 plans complete
Plans:
**Wave 1**

- [x] 341-01-PLAN.md - Wave 0 scaffold: `tests/run-all-341.sh` aggregator with a new `run_red_until` lane, plus the two RED tripwires that pin the phase's two silent-failure modes (`npm-shrinkwrap.json` absent from the pack payload, and the heavy dependency still in `dependencies`). Autonomous (D-02, D-03, D-04, D-13)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 341-02-PLAN.md - Eureka side-directory delivery: `lib/core/eureka-deps-resolver.cjs` (the one `createRequire` authority), `lib/core/eureka/eureka-enable.cjs`, `/mos:eureka enable` on the unchanged `/mos:eureka` identity, and a real `doctor --fix eureka`. Lands BEFORE the cut so the pre-tag gate never goes red. Autonomous (D-09, D-12, D-13)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 341-03-PLAN.md - Class S honesty: L1 split into capability-reachable (blocker) plus a new advisory `model_installed` layer resolved through the same authority, the live un-awaited `isModelCached` bug fixed, the doctor point's layer-count literal moved in the same commit, the honest slim-install degrade across every consumer, and the D-12 no-Brain-reach topology tripwire. Autonomous (D-10, D-11, D-12, D-13)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 341-04-PLAN.md - The payload cut: `package.json` `files` allowlist with four `!` negations, `@huggingface/transformers` out of `dependencies`, `npm-shrinkwrap.json` generated and listed, the two at-risk runtime readers closed, and the two harness policies with their offline runners (`release-payload-ceiling` blocking, `registry-drift` logged). Autonomous (D-02, D-03, D-04, D-05, D-08, D-13)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 341-05-PLAN.md - Release ceremony surgery: Step 4 writes an exact npm pin with `ref` and `url` deleted, Step 6.7's vendoring replaced by an injectable `scripts/release-lib/shrinkwrap-gate.sh`, the Commit-B untrack block and `MOS_SKIP_VENDOR` gone, Step 9.5 delegating to the ceiling runner, doctor comparing `source.version`, and both Phase 310 scope tripwires rebaselined in the same execution. Autonomous (D-01, D-04, D-06, D-08, D-13)

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 341-06-PLAN.md - Cold-install proof (D-13 step 2, BLOCKING): `scripts/collect-cold-install-evidence.cjs`, a three-platform human-verify checkpoint, the tracked `docs/install/COLD-INSTALL-PROOF-341.md`, and a gate test that rejects placeholders. Nothing later ships until this passes. Has a checkpoint (D-01, D-04, D-13)

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 341-07-PLAN.md - One install location: `scripts/migrate-legacy-install-location.cjs` (verify, then verified backup, then guarded remove), the Class I fix wired to it, `install.sh` deleted with its `check-first-touch-drift` entry in the same commit, and `docs/install/PACKAGING-PATHS.md` refreshed. Autonomous (D-05, D-13)

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 341-08-PLAN.md - Collapse `/mos:update` to Check, Confirm, loader, Verify: Steps 6 and 7 deleted, the SHA leg and the api.github.com tag-ref call retired, and the `post-update-restart-pending` touch-file with its writer, SessionStart reader, statusline signal and doctor flag removed. Autonomous (D-07, D-13)

**Wave 9** *(blocked on Wave 8 completion)*

- [x] 341-09-PLAN.md - Retire doctor classes A (install-cache) and H (install-incomplete), each in one commit spanning module, registry, renderer, help text and doc, with unreachability proved by literal command output first. Autonomous (D-13)

**Wave 10** *(blocked on Wave 9 completion)*

- [x] 341-10-PLAN.md - Retire the legacy-topology halves of classes I and J (vocabulary drops to `marketplace-cache | dev-clone | not-found`), then close the phase with the tracked `docs/install/INSTALL-OVERHAUL-341.md` carrying a full D-01..D-13 coverage table, the OPEN-HANDOFFS entry, and the rethinking-mindrianos research trail. Autonomous (D-01 .. D-13)

### Phase 342: Theo-aware intelligence layer: register every local engine (Eureka, RS, whitespace, the intelligence and analysis families) as a Theo-known handle, triggerable through chain_run

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 341
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 342 to break down)

### Phase 343: The room-graph audit node and the counter-metric rule (graph-engineering learning, 2026-09-14): the plugin is the upper layer of a two-layer system, a graph of agents with one reviewer node (the navigator at the gate), and it is missing the two watcher roles every optimizing node needs. Origin: the same day's langtalks-graph-expert audit found 168 edges pointing at nodes that did not exist, invisible to every query for weeks, the exact fail-open-on-missing-endpoint disease graph_write's read_version guard discloses (276-11) but nothing measures. Five deliverables. (1) /mos:doctor --room-graph-integrity: a per-room census of defects reported as counts only under SEED-074's hard guard, no health or risk claim: edge endpoints with no node, claim nodes with no structural anchor (no SOURCED_FROM or equivalent), stub or placeholder nodes, proposed claims older than N days, unresolved CONTRADICTS; reads every room through the Phase 232.1 read-only navigation door and never mutates. (2) The same measurement registered in SENSOR_REGISTRY as an insight sensor, so a room crossing a defect threshold fires a reach candidate through the shipped dispatchSensors path instead of waiting for a manual doctor run. (3) Counter-metric doctrine: every sensor or reach that optimizes a quantity declares its paired watcher in the registry entry; the first pair ships with it, claims filed versus claims later contradicted or never cited, and divergence surfaces as a finding. (4) The help family map labels every command by its engineering layer (prompt, context, harness, loop, graph) and documents the six loop-versus-graph signals (task shape, parallelism, tools per step, auditable roles, fault isolation, who verifies) as the stated rule for when chain_resolve composes a chain versus runs a single framework; a step is material exactly when it needs the independent reviewer. (5) Release lockstep gains a seventh place: a plugin release is not done until Theo has re-emitted its command layer against it, added to VERSION-BUMP-CHECKLIST.md and release.sh beside the six existing places, closing the seam that let five betas ship with zero Theo re-syncs. Does not re-scope Phase 273 (writeEdge hardening) or 276-11 (fail-open disclosure); it measures what they guard. Consults icm-architect (standing rule for room and local-graph work) and langtalks-graph-expert before any graph-design assumption.

**Goal:** Every room's local graph is measured by a counts-only audit organ that names four defect classes and refuses to judge them, the same measurement fires as an insight sensor on a per-room threshold, every sensor declares the counter-metric that watches what it optimizes, the release lockstep has one home plus a Theo re-emit gate that fails closed, and the help family map labels every command by its engineering layer.
**Requirements**: CENSUS-01 .. CENSUS-17
**Depends on:** Phase 342 (and, for plan 343-08 only, Phase 344's 344-03 command backfill: a deliberate, recorded dependency inversion)
**Plans:** 9/9 plans complete

Plans:

- [x] 343-01-PLAN.md - mint CENSUS-01..17, land the tracked twenty-one-row working-decisions ledger with its two not-measurable records and the Phase 273 non-goal map, and stand up the phase aggregator
- [x] 343-02-PLAN.md - the counts-only room-graph integrity organ: four measurable defect statements in one shared statement home, read-only door, null and never zero on a legacy schema, the writer gaps named in its own output
- [x] 343-03-PLAN.md - lib/core/navigation/CONTEXT.md replaces the stale ROOM.md, one routing row in the loaded CLAUDE.md include, the wrong lazygraph path corrected and the .room-graph name collision annotated at all five sites
- [x] 343-04-PLAN.md - the counter-metric declaration inside sensor-priority.cjs as per-id records, a fourth fail-closed arm on the shipped build gate, and the doctrine with the counting rule quoted verbatim
- [x] 343-05-PLAN.md - the first counter-metric pair computed from room.db: four counts and one tri-state boolean, never a ratio, with a measured dated reading in the doctrine
- [x] 343-06-PLAN.md - SENS-19 in all six registration places plus the ungated ctx producer block, firing the existing contradiction reach on a per-room threshold, proved end to end through decide()
- [x] 343-07-PLAN.md - one home for the lockstep count, then the Theo command-layer stamp gate in the release preamble. One blocking navigator checkpoint before the release-train edit (autonomous: false)
- [x] 343-08-PLAN.md - the help family map layer label read from the generated registry, and the six loop-versus-graph signals as the stated chain-composition rule. Depends on 344-03
- [x] 343-09-PLAN.md - phase close: full gate sweep, every CENSUS id closed with Measured proof, the validation map filled, the tracked close-out and the Phase 273 handoff

### Phase 344: The layer contract: name, describe, and pin every engineering layer of MindrianOS and every ICM nested part of a room, what each IS today and what it NEEDS TO BE (graph-engineering learning, 2026-09-14). Origin: the graph-engineering-vs-loop-engineering transcript draws a clean five-rung ladder, each rung engineering a wider scope than the one before, and MindrianOS has all five without ever naming them: PROMPT (one request: the Larry persona, persona variants, voice rules; core question, did I ask well), CONTEXT (what the model sees per turn: context_assemble, STATE.md, USER.md, ROOM.md, JTBD, the DirectiveEnvelope, SessionStart and UserPromptSubmit injection; core question, does it have the right information), HARNESS (tools, memory, scaffolding: the MCP tool surface, navigation.cjs chokepoint, room.db, memory_event, gate ledger, seeds, hooks; core question, can it act on the world and remember), LOOP (one agent's cycle with a stopping condition: a single /mos:<framework> run, body_shape, artifact filing, suggest_next, stop_gate_check, the Ask-Tell dial; core question, when does it check its work and stop), GRAPH (multi-agent coordination with shared state: chain_resolve, chain_run and the autonomous_safe versus material halt, the reach machinery and SENSOR_REGISTRY, /mos:pipeline, act-chain, act-swarm, the five-perspective fan-out, the Workflow harness-as-code, and the one reviewer node, the navigator at the gate; core question, who does what in what order and what state is shared). The langtalks corpus already carries the connective tissue with EXTRACTED confidence: Memory is part_of context engineering; the ICM note builds_on context engineering; harness reaches context through files and blast radius (Fragmented 307); loop reaches harness through verification loops; the orchestration layer reaches multi-agent systems through the agent harness. Two consequences the phase must write down as doctrine: the layers accumulate, they do not substitute (a good graph node is a well-designed loop, a good loop needs a solid harness), and the ICM nested parts are the CONTEXT layer in file form while the harness is what reads and writes them. Deliverables. (1) A layer contract document under docs/ (and mirrored into the help family map per Phase 343 item 4) with, per layer: definition, core question, the components that implement it with file paths, the layer above and below, what is thin or missing, and the single owner surface a change to that layer must go through. (2) An ICM nested-part contract, per room and per section: ROOM.md, STATE.md, USER.md, FEYNMAN.md, per-section REASONING.md (Feynman-MINTO), BRAIN.md, .room-graph/ SQLite, seeds/, the three memory layers, .snapshots/, opportunities and funding, personas, vault MANIFEST; for each, what it IS (file, producer command, consumers), what the icm-architect reference form says it NEEDS TO BE (objects, processes, change-impact, index), and the gap, with Phase 275's ICM audit as the baseline rather than a re-derivation. (3) A doctor check that every command declares its layer in frontmatter and every ICM part has a producer and at least one consumer, counts only. Input spec: docs/2026-09-14-LAYER-CONTRACT-AND-ICM-MAP.md (landed 2026-09-14 from the langtalks corpus pull plus the plugin walk); read it first, do not re-derive. Consults icm-architect (standing rule) and langtalks-graph-expert; graph engineering itself is not in the corpus until its extraction lands, so that rung cites the structured note directly and says so.

**Goal:** Every engineering layer of MindrianOS and every ICM nested part of a room is named, contracted, declared in machine-readable form on the surface that owns it, and measured by a counts-only organ, with one canonical ICM L0-L4 statement and three pointers to it.
**Requirements**: LAYER-01 .. LAYER-16
**Depends on:** Phase 343
**Plans:** 9/9 plans complete

Plans:

- [x] 344-01-PLAN.md - mint LAYER-01..16, ship the closed layer vocabulary (data/layer-declaration-schema.json), the declaration contract with its twelve-row decision ledger, and the phase test aggregator
- [x] 344-02-PLAN.md - the fail-closed sibling gate (scripts/check-layer-declaration.cjs), its harness policy at rung logged, and the layer lift into data/command-registry.json
- [x] 344-03-PLAN.md - the idempotent command backfill, with one blocking navigator checkpoint immediately before the material edit
- [x] 344-04-PLAN.md - the same declaration across agents, pipelines, qualifying skills and every MCP tool connector descriptor; gate green over the whole tree
- [x] 344-05-PLAN.md - data/icm-parts.json plus the counts-only doctor organ that gives the per-section CONTEXT.md contract its first code consumer
- [x] 344-06-PLAN.md - docs/LAYER-CONTRACT.md: five rungs, corpus grounding with hop counts, one owner surface each, the help-map interface and an amendment ledger
- [x] 344-07-PLAN.md - docs/ICM-NESTED-PART-CONTRACT.md: IS / NEEDS TO BE / gap per part, in the repo's own L2 contract shape, locked to the declaration file in both directions
- [x] 344-08-PLAN.md - one canonical ICM L0-L4 statement and three pointers, the ROUTING.md ghost marked, and the Canon Appendix B wording drafted and handed to Phase 340
- [x] 344-09-PLAN.md - phase close: full gate sweep, requirements closed with measured proof, validation map filled, close-out record in docs/ and the rethinking-mindrianos room

### Phase 345: The strategy node (graph-engineering learning 3b, blind upward movement, 2026-09-14): a loop cannot question its own goal, it can only hit it. In MindrianOS the goal of every execution reach is the room's JTBD and its problem-type rung, and nothing re-examines either on a slower cadence than the reaches that execute against them, so a room can hit its stated goal for weeks while the goal itself has gone stale (the transcript's sales agent hitting 500 emails a day at a 0.11 percent response rate until a slower strategy node rewrote the target to five real conversations a week). Deliverables. (1) A scheduled strategy reach, registered in SENSOR_REGISTRY with its own cadence (every N sessions of a room, or on a stall signal such as repeated reaches with no new claim, no filed artifact, or a contradiction left unresolved), that climbs the taxonomy ladder through Theo's classify_problem_type and taxonomy_ladder with generic handles only (Part 8), re-reads the room's JTBD against what the room graph now holds, and proposes a rewritten JTBD or a different rung at a Decision Gate; it never rewrites silently, and the navigator's choice is written as a typed decision node with SOURCED_FROM provenance. (2) A goal-hierarchy record in the room: the JTBD carries its parent question (the rung above) so the ladder can be climbed mechanically, and every execution reach logs which goal version it ran under. (3) Doctrine, written into the larry-personality skill: the reframe is the strategy node's move; when circling, climb, do not ask another clarifying question. Consults icm-architect and langtalks-graph-expert (loop and harness engineering nodes present; the graph-engineering note cites the structured source directly until its extraction lands).

**Goal:** The room's goal carries its parent question and its problem-type rung, a slower GRAPH-layer watcher proposes a re-aim at a Decision Gate on a throttled cadence rather than nagging, the navigator's choice is written as a typed decision node with SOURCED_FROM provenance to a real payload-free anchor, every execution reach records the goal version it ran under, and the reframe has a named owner in doctrine.
**Requirements**: STRAT-01 .. STRAT-18
**Depends on:** Phase 344
**Plans:** 9/9 plans complete

Plans:

- [x] 345-01-PLAN.md - mint STRAT-01..18 with nine reversible working decisions, the single home for the persisted rung vocabulary, and the phase test aggregator with the mcp__theo__ and em-dash tripwires
- [x] 345-02-PLAN.md - the goal record: a top-level goal key on jtbd-state.json carried through every writer, with setGoal as the only writer and SCHEMA_VERSION unchanged
- [x] 345-03-PLAN.md - the cadence and stall counters over memory_event, the three-mechanism cool-down, two net-new event types, and the null-default stall input named for Phase 346
- [x] 345-04-PLAN.md - sensorStrategyReach written, pure, synchronous and registered nowhere, with one named test per refusal branch
- [x] 345-05-PLAN.md - the material step: one blocking navigator checkpoint, then the seven-place SENS-19 lockstep with place 7 pinned from the far end through decide()
- [x] 345-06-PLAN.md - the idempotent payload-free goal anchor minted before the card, the local climb with an optional Theo ladder render, and the four-option proposal card
- [x] 345-07-PLAN.md - the gate ratification on both surfaces: the single writer of a ratified goal, and the fixture proof that the fleet-wide zero SOURCED_FROM edges moves to one
- [x] 345-08-PLAN.md - the doctrine amended in place in three agreeing copies, two L2 contract Inputs pointers, and the rung-vocabulary correction before a rung is stored
- [x] 345-09-PLAN.md - phase close: full gate sweep, eighteen requirements closed with measured proof, validation map filled, close-out record and seven carried-forward items

### Phase 346: The arbitration node (graph-engineering learning 3c, conflict between loops, 2026-09-14): when two independent loops optimize different metrics inside one system they fight like two thermostats in one room, and each looks healthy on its own dashboard. MindrianOS has this failure live: the enforcement loop (hard-fail checks, render-coverage gates, mandatory card dispatch) and the judgment loop (Larry's reframe, the Ask-Tell dial, GUIDED-first teaching) pull against each other, recorded as the 2026-07-02 WATCH item "Larry feels less like Larry since v1.15.beta.x, hard-fail checks may have replaced judgment". Deliverables. (1) One explicit arbiter, a single ranked decision per turn, that resolves teach-versus-deliver, guided-versus-autonomous, and enforce-versus-judge from context rather than from whichever rule fired last: inputs are the role_blend axis, the room JTBD, the problem-type rung, escape-hatch phrases ("just tell me", "bottom line"), stall count, and surface capability; output is a logged posture decision with its reasons, written through memory_event so it can be audited later. (2) Every hard rule that currently short-circuits judgment is catalogued and classified: keep as a hard floor (Canon Part 8 egress, Part 12 voice glyph, no fabricated numbers), or demote to an arbiter input with a weight. (3) An eval that replays the WATCH item's transcript set through the arbiter and measures whether the persona regression closes, with the 07-02 grading trend as the before-number. Consults langtalks-graph-expert (Agent Factory agent-evaluation note, verification-loops source) and the hooked-model skill for the first-step surface.

**Goal:** One explicit arbitration per turn resolving teach-versus-deliver,
guided-versus-autonomous and enforce-versus-judge from context, logged and auditable, with every
conversation-time hard rule classified on the shipped rungs and every recorded misfire replayed
against it.
**Requirements**: ARB-01 .. ARB-16 (minted 2026-09-14 in the Phase 346 plan set, ratifying
346-RESEARCH.md's proposed `ARB-` family, registered in .planning/REQUIREMENTS.md at phase close
by 346-08-PLAN.md per the ICML / TOOLHON / CANON / SHARED / STRAT precedent)
**Depends on:** Phase 345
**Plans:** 8/8 plans complete

Plans:

- [x] 346-01-PLAN.md - mint ARB-01..16, ship the durable contract (docs/ARBITRATION-CONTRACT.md: naming fence, three axes, Tri-Polar, thirteen-row working-decision ledger), and stand up the phase test aggregator
- [x] 346-02-PLAN.md - the enforcement axis (resolveEnforcement, judge structurally unreachable on a floor turn) and the LOCAL escape-hatch detector
- [x] 346-03-PLAN.md - the conversation-time rule catalogue (twelve rules, six prose mandates) and the arbiter's own honest-ghost harness policy
- [x] 346-04-PLAN.md - compose the three axes into one ranked resolveArbitration result, with the cold-start floor and total fault-safety proven by a hostile-input sweep
- [x] 346-05-PLAN.md - make the arbitration decision auditable: one deduped memory_event per turn with flip-only disclosure
- [x] 346-06-PLAN.md - replay every recorded WATCH misfire through the arbiter and measure what it suppresses (8 of 8, two positive controls not suppressed)
- [x] 346-07-PLAN.md - attach the arbiter to decide() behind a blocking navigator checkpoint; ratified "Approve as specified"
- [x] 346-08-PLAN.md - phase close: full gate sweep, ARB-01..16 closed with measured proof, validation map filled, close-out record in docs/

### Phase 347: The shared-state contract for chains (graph-engineering learning 5, node / edge / shared state, 2026-09-14): state is what turns a set of agents into a system rather than a flock of birds that forgets everything, and it is essentially memory. Three building blocks, each with a MindrianOS counterpart that is not yet a contract. Deliverables. (1) Shared state: the object that flows along every chain edge (chain_run, /mos:pipeline, act-chain, act-swarm, the five-perspective meeting fan-out, the Workflow harness-as-code) is a typed room-graph record (task description, current draft, notes, judgment results, gate decisions) read and written through navigation.cjs, never conversation prose handed between subagents; a test proves each step's input is reconstructible from the room graph alone. (2) Nodes: every node gets clean, scoped, independent context assembled for that node (context_assemble with the node's own focus and budget), not the parent's transcript, so a writer node sees the researcher's structured notes and not the raw sources; the fan-out and fan-in shapes (coordinator distributes, collects, aggregates) are named primitives in the chain executor rather than ad hoc Agent calls. (3) Edges: routing is explicit and readable; conditional edges (review passes goes forward, fails goes back), fan-out and fan-in are declared in the resolved chain, and visualize_chain renders the real routing including halts and the reviewer node, so a navigator can read the control-flow path of any run after the fact. (4) The reviewer node is always the navigator at the gate for material steps and may be an independent reviewer subagent for autonomous_safe steps, never the same node that did the work; true self-review means a different node. Builds on Phase 273 (chokepoint hardening) and the langtalks corpus edges (Memory part_of context engineering; orchestration layer via agent harness to multi-agent systems, ep33 LangGraph). Consults icm-architect and langtalks-graph-expert.

**Goal:** What flows between chain steps is a typed room-graph record rather than conversation prose, each node gets its own scoped context, routing is declared and readable including halts and the reviewer node, and the reviewer is provably never the worker.
**Requirements**: SHARED-01 .. SHARED-13 (minted 2026-09-14 in docs/2026-09-14-CHAIN-SHARED-STATE-CONTRACT.md, scoped to Phase 347 only, registered in .planning/REQUIREMENTS.md at phase close by 347-12-PLAN.md per the ICML / TOOLHON / CANON precedent)
**Depends on:** Phase 346. Six of the twelve plans additionally carry a hard dependency on Phase 344 closing (344-09), because Phase 344 claims commands/*.md, agents/*.md, lib/mcp/tools/*.cjs, lib/mcp/tool-router.cjs, .planning/REQUIREMENTS.md, .planning/ROADMAP.md and docs/OPEN-HANDOFFS.md in its own files_modified, and because 347-06 amends Phase 344 working decision WD-5.
**Plans:** 12/12 plans complete

Plans:

**Wave 1**

- [x] 347-01-PLAN.md - the tracked shared-state contract (node shape, edge contract, five-kind mapping, SHARED-01..13, the five working decisions with reversal cost), the written-once test aggregator, and the layer: graph tripwire

**Wave 2**

- [x] 347-02-PLAN.md - the reconstructibility proof and the writer contract pins, authored BEFORE the writer, plus the three-schema-variant fixture room

**Wave 3**

- [x] 347-03-PLAN.md - lib/core/navigation/chain-state.cjs: the chain_state writer with its mandatory SOURCED_FROM anchor, the FEEDS_INTO-ordered reader, and three additive navigation.cjs re-exports

**Wave 4**

- [x] 347-04-PLAN.md - one record per step on both runChain paths as a PROJECTION, with the precedence rule written into pipeline-state.cjs's own sole-truth header

**Wave 5**

- [x] 347-05-PLAN.md - the live-path change: one blocking navigator checkpoint, then the dispatcher reads the predecessor record onto a content_is_data shared_state field

**Wave 6**

- [x] 347-06-PLAN.md - the per-node focus knob on getRoomContext and context_assemble, plus the chain_state exclusion from the ranked neighborhood (blocked on 344)
- [x] 347-07-PLAN.md - routing declared on the resolved chain, one named resolveSuccessor, the bounded back-edge, and fan-out delegated to cell-fanout.cjs with D-164-S2 unreversed

**Wave 7**

- [x] 347-08-PLAN.md - the resume remainder resolved by step id through the shared successor authority, killing slice(idx + 1) (blocked on 344)
- [x] 347-10-PLAN.md - the reviewer rule: a new read-only sibling reviewer agent, the never-the-worker identity guard, and the honest requires_host_dispatch directive with the Tri-Polar call stated (blocked on 344)

**Wave 8**

- [x] 347-09-PLAN.md - visualize-chain rewired to the real recorded run with halts, conditional arrows, the fan-out subgraph and the reviewer node; the hardcoded six-step literal deleted (blocked on 344)
- [x] 347-11-PLAN.md - the five-perspective meeting fan-out migrated as the first consumer, with the extractors' full-transcript recall protected (blocked on 344)

**Wave 9**

- [x] 347-12-PLAN.md - phase close: SHARED-01..13 registered with Measured proof, the validation map filled, the close-out record, the handoff entry and the rethinking-mindrianos filing

### Phase 348: The supersession node (graph-engineering learning 6, fact invalidation over time, 2026-09-14): a graph that only ever adds nodes cannot tell a stale belief from a current one, and MindrianOS's local room graph is exactly that today -- typed claims (fact, causal, heuristic, anomaly_cue, mental_model, assumption), typed edges (SUPPORTS, CONTRADICTS, SOURCED_FROM, USES_FRAMEWORK), a proposed-to-confirmed lifecycle gated by human approval, and optional per-claim valid_from/valid_until fields, but nothing that ACTS on a CONTRADICTS edge or an expired validity window once it exists. This gap was named directly against a comparable system in a 2026-09-14 dev-vetting session (grounded live via langtalks-graph-expert's corpus plus Tavily research): Zep/Graphiti, the field's current state of the art for agent memory, is bi-temporal -- every fact carries a validity window, and when a new fact contradicts an old one the old one is automatically marked superseded (never deleted, so history stays queryable) instead of standing uncorrected next to its own contradiction. Deliverables. (1) A supersession mechanism that fires as the CONSEQUENCE of a human-approved gate answer on a surfaced contradiction (never a silent background job -- the structural human-in-the-loop pattern this repo already runs everywhere else holds here too): when the navigator approves that claim A supersedes claim B, claim B's review_status is written as superseded, an additive status value, through navigation.cjs (the Part 9 sole write chokepoint), never deleting the node or its edges. (2) contradiction_check / findContradictions extended so a superseded claim is excluded from default reads but stays traceable with an explicit include-superseded query flag, the same invalidated-not-deleted contract Zep/Graphiti use. (3) Doctrine written into the larry-personality skill and cross-referenced in docs/MINDRIAN-CANON.md: superseded is not deleted, and this mechanism is the room graph's answer to bi-temporal fact invalidation, sourced explicitly to the 2026-09-14 comparative research trail filed in rethinking-mindrianos. Blocker to check first: the langtalks-graph-expert add_source call made during that same research session to file the comparison note failed with a live Gemini API 403 PERMISSION_DENIED (a credential/project problem on that tool's own backend, not this repo) -- confirm that is fixed, or route around it with a filed research doc instead, before this phase cites a live corpus entry for the Zep/Graphiti grounding. Consults icm-architect (standing rule for room/ICM/local-graph work) and langtalks-graph-expert (standing rule for memory/context-engineering work).

**Goal:** The shipped supersession mechanism is human-gated at the truth-state chokepoint (an
agent-attributed close of a truth-claim node into `superseded` is refused with
`agent_attribution_forbidden`), its two validity-window representations are reconciled onto the
authoritative `nodes.valid_from`/`valid_to` columns, `findContradictions` excludes superseded
claims by default and returns them on an explicit `include_superseded` flag while refusing to
read a reified `ContradictionEvent` node as a claim, the invalidated-not-deleted doctrine is
written into the Larry skill and narrowed into Canon Part 9 (Appendix D entry 41, v1.28), and the
whole loop is proven end to end on a fixture -- with the fleet census of 0 `CONTRADICTS` and 0
`SUPERSEDES` edges across 47 (measured again at close: 60) rooms explicitly UNCHANGED, because no
live writer exists yet.
**Requirements**: SUPER-01 .. SUPER-20 (minted 2026-09-16 in the Phase 348 plan set, ratifying
`348-RESEARCH.md`'s proposed `SUPER-` family as amended by `348-CONTEXT.md`'s D-01..D-09 locks,
registered in `.planning/REQUIREMENTS.md` at phase close by 348-10-PLAN.md per the ICML / TOOLHON
/ CANON / SHARED / STRAT / ARB precedent)
**Depends on:** Phase 347
**Plans:** 10/10 plans complete

Plans:

- [x] 348-01-PLAN.md - mint SUPER-01..20, ship the durable contract (docs/SUPERSESSION-CONTRACT.md: the invalidated-not-deleted contract, the four rulings, the D-01..D-09/WD-348-1..12 ledgers, the measured 47-room zero-census), and stand up the phase test aggregator
- [x] 348-02-PLAN.md - the two-schema-variant supersession fixture room, the SUPER-17 ten-step end-to-end loop proof (RED until 348-07), and the SUPER-01 comment-stripped source tripwire
- [x] 348-03-PLAN.md - the human-attribution guard on supersession (SUPER-02/03) and the bitemporal-close schema gate (SUPER-13), behind the phase's one blocking navigator checkpoint, ratified "Approved as specified"
- [x] 348-04-PLAN.md - the findContradictions reshape: the options bag, the review_status filter, the legacy-schema fall-through, and the D-04 reified-shape guard, with all five callers declared
- [x] 348-05-PLAN.md - the validity-window (SUPER-10/D-06) and TRANSITIONS-freeze (SUPER-09/D-05) rulings, each proven against measured reality rather than illustrative pseudocode
- [x] 348-06-PLAN.md - the MCP `include_superseded` flag on `contradiction_check` (SUPER-06), with SUPER-07's no-write tripwire pinned on the same declared-pure-read tool
- [x] 348-07-PLAN.md - the supersession gate module (`supersedeOnGateAnswer`) and the SUPER-17 load-bearing proof flipped from EXPECTED-RED to PASSED
- [x] 348-08-PLAN.md - the "Superseded is not deleted" doctrine subsection in larry-personality/SKILL.md, behind the phase's second blocking navigator checkpoint, which also ratified the canon-narrowing wording for 348-09
- [x] 348-09-PLAN.md - Canon Part 9 amendment: entry 41 narrows `superseded` to human-gated-only (v1.27 -> v1.28), full atomic lockstep across MINDRIAN-CANON.md, CANON-PHASE-MAP.md, CLAUDE.md and eight existing FLOOR tests' version anchors
- [x] 348-10-PLAN.md - phase close: full gate sweep, SUPER-01..20 closed with measured proof, the validation map filled, the close-out record, the langtalks-blocker handoff row, and the new Phase 350 card

### Phase 349: Release-to-Theo leading edge (graph-engineering learning, synchronous update between coupled systems, 2026-09-15): every plugin version update makes Theo aware immediately. Navigator ruling 2026-09-15: "every time MindrianOS gets a beta or any version update, Theo is immediately aware to make any needed changes in consultation with langtalks and the full stack." Today the coupling is one-directional and lagging only: Phase 343-07 shipped the Theo stamp gate (release.sh Step 0.6 fails closed when Theo's mappedBy lags the current plugin version) and Theo Phase 21 counts decay, but nothing on the plugin side TELLS Theo a version moved; the measured drift is 28 betas (mappedBy command-registry@2.0.0-beta.12 vs repo 2.0.0-beta.40) and the gate can only refuse, never repair. langtalks grounding (query_relationship 2026-09-15): Measurement decay is part_of the single-loop failure modes and critiques the code-review-agent loop; the Audit node is the lagging watcher; the corpus carries a Synchronous Update node; the leading edge is the missing half of the pair. Deliverables. (1) release.sh gains a post-tag step (beside Step 9 push and Step 5.5 tag verify) that emits a version-update signal to Theo: a GitHub repository_dispatch to jsagir/theo (event theo-resync, payload {version, commit, registryHash, command_registry_path}) plus a local handoff file under the plugin repo and a cross-session notify when a Theo session is live; the carrier is confirmed with the Theo side before the plan is written (jsagi-58 asked 2026-09-15). Canon Part 8: the payload is version, commit sha, registry hash and the generic registry path string, never room content. (2) The signal is audited in the release log like --no-theo-check (RULE 5 place 8 in docs/RELEASE-CEREMONY-RULING-SYSTEM.md gains its leading half), --dry-run reports without sending, and an unreachable GitHub API fails the step closed with the same audited opt-out shape. (3) A hermetic test proves send, dry-run-reports-only, unreachable-fails-closed and payload shape, never calling the live API. (4) VERSION-BUMP-CHECKLIST.md and the release-process include name the step; docs/OPEN-HANDOFFS.md gains the Theo-side row (Theo consumes the event in CI: re-emit the command layer, restamp, consult langtalks and run the full-stack pass; owned by the Theo repo's next phase). (5) A one-time bootstrap: before the phase closes, Theo has restamped against the current plugin version so the 343-07 gate reads green and the next cut needs no opt-out. Depends on Phase 343 (the lagging gate) and on the Theo repo's consuming phase for the end-to-end proof. Consults langtalks-graph-expert and icm-architect before any design assumption.

**Goal:** `scripts/release.sh` Step 5.6 fires a `repository_dispatch` at `jsagir/theo` on every real cut, immediately after the tag is verified at origin, carrying a closed four-key payload whose version is provably the released version and whose registry hash is taken from the tagged commit; the step is audited, fails closed, carries its own `--no-theo-notify` opt-out and provably sends nothing under `--dry-run`; RULE 5 place 8 now describes both halves of the Theo coupling as one place; and whether Theo ACTS on the event remains owned by the Theo repo, measured at `payloads_applied_since: 0`, with the consuming half registered as its own card (Phase 351).
**Requirements**: NOTIFY-01 .. NOTIFY-14 (minted in the Phase 349 plan set, 2026-09-16, ratifying and amending `349-RESEARCH.md`'s proposed `NOTIFY-` family; all fourteen closed with measured proof at phase close by `349-06-PLAN.md`, 2026-09-16)
**Depends on:** Phase 343 (the lagging Theo stamp gate); the end-to-end proof additionally waits on the Theo repo's consuming phase (jsagi-58, asked 2026-09-15; registered as Phase 351). Not sequential on Phase 348.
**Plans:** 6/6 plans complete

Plans:

- [x] 349-01-PLAN.md - NOTIFY-01..14 minted in `.planning/REQUIREMENTS.md`, the pre-phase emission census measured live (0 call sites vs Theo's own contradicting counters), `docs/THEO-NOTIFY-CONTRACT.md` authored, and `tests/run-all-349.sh` stood up
- [x] 349-02-PLAN.md - `tests/test-349-theo-notify-gate.cjs` (nine arms) and `tests/test-349-payload-boundary.cjs` (seven arms) authored RED, fixing the whole gate contract before any implementation exists
- [x] 349-03-PLAN.md - the navigator checkpoint ratifying five design forks plus the R5 disposition, then `scripts/release-lib/theo-notify-gate.sh` written GREEN against all sixteen RED arms
- [x] 349-04-PLAN.md - the live-path wiring: `scripts/release.sh` Step 5.6 and `scripts/doctor.cjs`'s `expectedSteps` entry, with a live-shelled proof that a dry-run sends nothing
- [x] 349-05-PLAN.md - RULE 5 place 8 amended to describe both halves as one place, `.claude/includes/release-process.md`'s "Telling Theo" subsection, and the dated Theo-side row in `docs/OPEN-HANDOFFS.md`
- [x] 349-06-PLAN.md - phase close: full gate sweep, NOTIFY-01..14 closed with measured proof, the validation map filled, the R5 disposition executed (Phase 351 card registered), and the close-out record

### Phase 350: The live CONTRADICTS writer (graph-engineering learning 6b, making the supersession loop fleet-observable, 2026-09-16): Phase 348 hardened, gated and proved the supersession mechanism end to end on a fixture, and its own close-out states plainly that the fleet census stayed at exactly zero (0 `CONTRADICTS` edges, 0 `SUPERSEDES` edges, 0 superseded nodes, across a fleet that grew from 47 to 60 rooms the same day) because nothing writes the input edge. This phase is what changes that number. It is registered here as a real, numbered card rather than a prose deferral, per Phase 348's D-02. Deliverables. (1) Un-neuter or replace the trigger at `lib/core/intel-pipeline.cjs:144`, where `void wirer;` explicitly no-ops the one `CONTRADICTS` writer reachable from a live pipeline (`lib/core/findings-wirer.cjs:204`, required at `intel-pipeline.cjs:119`), and rule whether the other four paper writers (`memory-cascade-f9-adapter.cjs:185`, `reconcile-f9-adapter.cjs:163`, `unknowns/verdict.cjs:64`, `reified-claim.cjs`'s `writeContradictionEvent`, which has no production caller) are kept, wired, or retired. (2) Rule the reified-versus-direct edge shape question Phase 348 scoped out (D-03), and either implement the `CONCERNS` hop in `findContradictions` or retire the reified writer. (3) Register the supersession gate consequence (`lib/core/temporal/supersession-gate.cjs::supersedeOnGateAnswer`) as a real invocable surface, born WIRED with its own declared `hitl_shape` and `layer` per Canon Part 11 R16, reusing the shipped gate module unmodified and riding the existing `gate-render`/`gate.cjs`/`gate-ledger` ladder rather than minting a second gate. (4) The acceptance number is a FLEET number, not a fixture number: after this phase, at least one live room carries a real `CONTRADICTS` edge and the loop has run end to end outside a test. (5) Thread a `resolveByUser`-resolved human `byUser` into `lib/core/close-loop-writer.cjs:478` (Phase 348 WD-348-6), so a BONO conclusion version cut stops being refused by the guard Phase 348 shipped. This card exists to prevent Phase 348's mechanism staying fixture-only forever because the gap lived in prose instead of in the roadmap.

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 348 (closed 2026-09-16)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 350 to break down)

### Phase 351: The Theo-side consuming CI for theo-resync (graph-engineering learning, the other half of the leading-edge coupling, 2026-09-16): Phase 349 shipped the plugin half of a two-way coupling. `release.sh` Step 5.6 now fires a `repository_dispatch` at `jsagir/theo` on every real cut, immediately after the tag is verified at origin, carrying a closed four-key payload (`version`, `commit`, `registryHash`, `command_registry_path`). Nothing on Theo's side consumes it yet: `payloads_applied_since: 0`, measured live 2026-09-15, so the drift the coupling exists to repair is still open. This card is registered as a real, numbered card rather than a prose deferral, per Phase 349's WD-349-9 and Phase 348's D-02 precedent (which registered Phase 350 the same way). Deliverables. (1) A `repository_dispatch: [theo-resync]` workflow in `jsagir/theo` that re-emits the command layer against the received `version` and restamps `mappedBy` to `command-registry@<version>`. (2) Hash verification on receipt: Theo computes its own fresh registry digest and compares it against the received `registryHash`, reporting a mismatch rather than silently proceeding. (3) The langtalks-graph-expert consult and the full-stack pass run on each re-emit. (4) Resolve the emission-count finding carried forward from Phase 349: name what produced Theo's own `payloads_emitted_since: 2` when this repo's source scan found zero call sites before this phase, and reconcile the two counters. (5) The acceptance number is a PLUGIN-SIDE number, deliberately: after Theo's CI runs once against a real release, `bash scripts/release.sh patch --dry-run 2>&1 | grep theo-stamp-gate` prints `PASS` in the MindrianOS-Plugin repo, closing the 343-07 lagging gate this coupling exists to keep green. This card exists to prevent Phase 349's dispatch firing into a void forever because the consuming half lived in a handoff row instead of in the roadmap. Owner: the Theo repo (`jsagir/theo`), via its own next planned phase -- this is a different repository's CI job, not a person on this side, and `docs/OPEN-HANDOFFS.md`'s Theo-side row names the same owner so the two agree.

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 349 (closed 2026-09-16); owned by the Theo repo, not this one
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 351 to break down)

### Phase 352: The self-healing install (graph-engineering learning 7, the loop that must not lie to itself, 2026-09-16): every install and every update runs the full `doctor --all --fix` by itself, once, on the first run of a new version, and the navigator never types a repair command again. Navigator ruling 2026-09-16: "make the updated and installed version of Mindrian automate its own fix -- statusline and all the rest -- for any user after installing or updating, by default; make sure the UI works perfectly." Evidence, measured live 2026-09-16 on the installed marketplace cache at 2.0.0-beta.37 (repo at beta.40, beta.41 cut the same morning by a peer session), filed as `.planning/debug/doctor-auto-heal-qa-sweep-2026-09-16.md` (kind: qa-sweep) with the raw `--all --json` and `--ui-compliance --json` reports beside it in this phase's directory. Fourteen findings, each with its line. (F1) The doctor skill's own Step 2 command fails MODULE_NOT_FOUND: `CLAUDE_PLUGIN_ROOT` was empty inside the slash-command bash step, and the documented fallback `~/.claude/plugins/mindrian-os/scripts/doctor.cjs` does not exist under the marketplace-cache topology (there is no `~/.claude/plugins/mindrian-os/` directory at all); the skill's class-A prose still describes the legacy live-install path as the norm. claude-code-guide, 2026-09-16, against the current hooks and plugins references: `CLAUDE_PLUGIN_ROOT` carries no documented guarantee for slash-command bash steps. `lib/core/active-plugin-root.cjs::resolveActivePluginRoot` already resolves the root from `installed_plugins.json` (brain-smoke layer L1 proves it live: `source=installed_plugins.json, topology=marketplace-cache`), so the skill and every `/mos:*` command body must resolve through it, never through an env var that may be blank. (F2) `brain-smoke` under `--all` renders `⊘ undefined` while the targeted `--brain-smoke` run passes all 7 layers (origin theo-mcp.onrender.com, store 27,951 nodes): the class-M async carve-out at `scripts/doctor.cjs:3439-3480` owns its own output only in the standalone branch and never writes a `{status, detail}` row into `report.checks` when combined with `--all`, so the generic row loop at `:2234-2257` prints `undefined` and the JSON report carries `status: undefined, detail: ""` for it. A silent diagnostic, the exact failure Phase 217 existed to kill. (F3) Under `--fix --all`, four fix-log lines print `⊘ fix install-state: undefined` and `⊘ fix deployment-surfaces: undefined`: both `fix()` functions (`lib/core/doctor/install-state-module.cjs:482-489`, `deployment-surfaces-module.cjs:386-394`) return `{recoveries: [...], detail}` and the fix-log renderer at `doctor.cjs:2291` iterates the per-record entries reading `entry.detail || entry.note || entry.status || entry.action`, which the record shape only sometimes carries; the fix DID land (a targeted `--install-state` re-run was clean), so this is a return-contract gap: the D-03 parity test (`tests/test-doctor-module-contract-parity.cjs`, rule 9) validates `check()`'s return and never `fix()`'s. (F4) The same-invocation post-fix re-check lies: `install-state` reported 3 findings (`record-stale`, `vor-IP-vs-AV`, `vor-IP-vs-LV`), fixed, then re-reported 2 (`vor-IP-vs-LV`, `vor-AV-vs-LV`) inside the same run, then 0 on the next invocation; the re-check reads a version-of-record value resolved before the fix wrote it. An unattended harness cannot tolerate a re-check that reports stale state. (F5) `graph-derive-health` reports `35 of 55 room(s) need a derive re-enqueue` before AND after `--fix` re-enqueued all 35 (`graph-derive-health-module.cjs:496-498` vs `:577`), because enqueue is not derive; post-fix the row must read "queued, derive pending" and the acceptance must be measured after the sweep actually runs, or every auto-heal reads as failed forever. (F6) The F.1 Next Move gate offers "Run /mos:doctor --fix" on a run whose only drift class is `ui-compliance` (`fix_supported: false`): a fix that can fix nothing; the gate must offer `--fix` only when a flagged module declares `fix_supported: true`, and name the right verb otherwise. (F7) `-v` adds zero per-violation detail for `ui-compliance` in the human render; only `--json` carries the rows. (F8) `ui-compliance`'s 155 rows are 89 real and 66 scanner false positives: 41 `renderer-missing-zone1` + 44 `renderer-missing-zone4` across 44 `scripts/*.cjs` renderers (real UI debt); 69 `unauthorized-box-char` of which 57 sit inside `//` comments (`// ── Helpers ──` section dividers), 5 inside `/* */` blocks (`scripts/generate-lobby.cjs`), 4 are legitimate Shape-B tree glyphs `├─` / `└─` (`scripts/jtbd-command.cjs:132-133`, `scripts/memory-command.cjs:100-101`), and 3 are genuine (`scripts/help-renderer.cjs:195` `'─'.repeat(ruleLen)`, `scripts/test-doctor-recovery.cjs:222,224`); 1 `unauthorized-glyph` (`✗` at `scripts/test-doctor-recovery.cjs:43`). Root cause: `lib/core/doctor/ui-compliance-module.cjs:92-95` matches `FORBIDDEN_BOX_CHARS` against raw lines with no comment awareness and no `body_shape` awareness. (F9) The `--json` report has no `summary`, no `exit_code`, no fixable-ids list, and `accumulative-engine` carries an empty `detail`; a harness consuming JSON has nothing to key on. (A suspected dropped row, `cascade-rooms-active`, was verified NOT a render bug: it was `skip` pre-fix because the active room lacked its sentinel and became `warn` once `--fix` created it; the row renders. Its content stands as a room-state observation: `active=idem-room`, writes to `mindrianOS` would be silenced.) (F10) `scripts/sessionstart-post-update-preflight.cjs:185` reads `arr[0]` of the `installed_plugins.json` rows for `mos@mindrian-marketplace` and so compared this session's beta.37 (user scope) against a project-scope pin for `/mnt/c/Users/jsagi` at beta.5, printing a false "an update landed under this session (2.0.0-beta.37 -> 2.0.0-beta.5), restart" banner; claude-code-guide confirms the scope tie-break is undocumented upstream, so the detector must select the row whose `installPath` equals the root this session actually loaded from. (F11) The first-session banner asks the navigator to run `/mos:doctor --statusline-visibility` or `--fix` by hand to record a touch-file: the exact chore this phase deletes. (F12) Every `--all` run prints Node's `ExperimentalWarning: SQLite is an experimental feature and might change at any time` on stderr above the De Stijl header: UI noise, to be silenced at the doctor entry point (Context7 ruling on the Node 22 `--no-warnings=ExperimentalWarning` / `process.removeAllListeners('warning')` form, at plan time). (F13) `cascade-rooms --fix` created 7 sentinels and left 2 rooms whose registry entries point at directories that no longer exist (never auto-created, by design): registry ghosts need a declared rule (suggest behind a gate, never silent prune). (F14) `mcp-surface` warns 46 tools ~11,049 tokens against an 8,000 budget with no fix path and no re-base rule, and `deprecated-usage` counts 6 retired command names typed 756 times in 7 days (`/mos:diagnostics` 463x, `/mos:query` 113x, `/mos:hmi-status` 99x, `/mos:organize` 31x, `/mos:visualize` 28x, `/mos:heal` 22x): a hint that is not landing; ruled at plan time whether retired names forward silently. Hook-event grounding (claude-code-guide, 2026-09-16, hooks.md + plugins-reference.md): no hook fires on plugin install, update, enable or path swap; `SessionStart` (matchers `startup|resume|clear|compact|fork`) is the earliest post-update code point; hook stdout is never shown to the user (exit 0 JSON is captured, exit 1-254 stderr is shown, exit 2 blocks), so the reward line must ride `additionalContext`; `async: true` semantics and settings.json write safety at startup are undocumented, so the design below keeps the LOCAL heal synchronous inside the existing hook budget and detaches only the network probes. langtalks grounding (relationship_path, 2026-09-16): Measurement decay --mentioned_in--> note-graph-engineering-vs-loop-engineering <--mentioned_in-- Agent --builds_on--> Claude Code <--part_of-- Verification loops (4 hops, EXTRACTED); Self-healing is in the corpus via ep 65 "AI SRE" (Komodor) and the Lex Fridman SOTA-2026 transcript. The learning: an auto-heal is an SRE loop (detect, remediate, verify) and the verify step must re-measure from disk, never from the pre-fix reading, or it is measurement decay inside a single run (F4, F5). Deliverables. (1) The auto-heal policy: a `SessionStart` hook step, ordered after `sessionstart-npm-reconcile` and before Larry-load, that compares the running version (plugin.json at the resolved root) against the accumulative engine's existing watermark at `~/.mindrian/doctor-applied.json` and, on the first run of a new version (install OR update), runs `doctor --all --fix --json` once: LOCAL classes synchronously inside the hook budget, the async carve-outs (brain-smoke, eureka-smoke) detached with `unref`, writing a result record the next turn reads; then advances the watermark. Never blocks session start, never re-runs on the same version, degrades gracefully on every error (the Canon Part 8 class-flag invariant). Reuses the watermark, the accumulative engine, `scripts/post-update-activation.cjs` and the existing preflight; mints no second heal path. (2) A per-module `auto_heal: true|false` declaration in `data/doctor-modules.json`, enforced by a new D-03 rule, so the unattended run applies only idempotent LOCAL fixes (install-cache swap, sentinel create for existing dirs, install-state record, deployment-surface restamp, statusLine restamp, graph-derive re-enqueue) and every destructive or judgment fix (legacy-clone remove, registry-ghost prune, cache prune, active-room mismatch) is listed as "needs your call" behind an F.1 gate on the next turn, never run unattended. (3) The reward line: the next turn opens with one Shape-E line, glyph first, `doctor auto-heal on beta.N: 7 fixed, 2 need your call (ids)`, designed through the hooked-model lens as the first step of the post-update surface (trigger: a new version; action: none; reward: it healed itself and said so; investment: the watermark, so it never asks again); on Claude Desktop and Cowork, where no hook fires, the MCP server boot runs the same LOCAL auto-heal on first boot of a new version and the line is the state echo (Tri-Polar: a deliberate, stated call). (4) The doctor renders truthfully: F2, F3, F9 fixed (class M writes a real `{status, detail}` row under `--all`; every `fix()` record carries a non-empty `detail`, validated by D-03 rule 10; `--json` gains `summary {healthy, drift, fixable_ids, needs_gate_ids}` and `exit_code`); F4 and F5 fixed (the post-fix re-check re-resolves from disk, and a queued-not-yet-derived room reads "queued"); F6, F7 fixed (the gate offers `--fix` only when a fixable module is flagged; `-v` lists violations); F12 silenced; the doctor skill (F1) rewritten to resolve the root through `resolveActivePluginRoot` and to describe marketplace-cache as the default topology and legacy live-install as the exception. (5) F10 fixed (the stale-registry detector selects the `installed_plugins.json` row whose `installPath` is the running root) and F11 deleted (the first-session banner never asks for a command). (6) The UI contract met, not just measured: the `ui-compliance` scanner gains comment awareness (`//` and `/* */`), Shape-B tree-glyph awareness (a renderer whose declared `body_shape` is B may use `├─ └─ │`), and a declared exclusion class for `scripts/test-*.cjs`; then every one of the 44 renderers missing Zone 1 / Zone 4 is swept to the 4-zone anatomy (`-- MindrianOS -- <name> -- <state> --` header, `▶ /mos:` footer) through the shared renderer, and the 3 genuine box-char hits plus the `✗` glyph are replaced from the 12-glyph vocabulary; acceptance is `doctor --ui-compliance` at 0 violations on a scanner that no longer counts comments. (7) Registered as a harness policy in `data/harness-policies/` (`doctor-auto-heal`) so `doctor --acceptance`'s `harness-policies` blocker fails the release train if the policy stops running; a hermetic test proves: fresh-install fires once, update fires once, same-version does not fire, a hook error never blocks session start, no destructive fix runs unattended, the reward line renders with its glyph, and no `--all` output ever contains the literal string `undefined`. (8) F13 and F14 ruled at plan time (registry-ghost gate; `mcp-surface` budget re-base or demotion to info; retired-name silent forwarding). (9) The acceptance number is a FRESH-USER number: on a clean machine, `claude plugin install mos@mindrian-marketplace` followed by one session start, with no command typed, yields a `doctor --all` reporting 0 auto-healable drift and 0 ui-compliance violations; the same holds after `claude plugin update`; measured on this machine's update to the beta that carries this phase as the live proof, then cut as that beta. Canon: Part 7 (reuse: the watermark, the accumulative engine, `post-update-activation`, the harness runner, `resolveActivePluginRoot`), Part 8 (the auto-heal is LOCAL; brain-smoke stays diagnostic-only and opens no Brain write), Part 11 R16 (the policy and the needs-your-call gate are born WIRED with `hitl_shape: F.1`), Part 12 (the reward line wears the glyph), Part 6 (dog-fooded on this repo's own room first). Consults claude-code-guide (done, above), icm-architect (registry ghosts and the sentinel rule, standing consult), langtalks-graph-expert (done, above), Context7 (Node warning suppression, F12). Depends on Phase 217 (the module engine and the D-03 gate), Phase 127.2 (post-update activation and preflight), Phase 224-02 (graph-derive re-enqueue). This card exists because the navigator ran `/mos:doctor` five times by hand in one session to reach a healthy install, and a plugin that needs its owner to nurse it after every update will never survive a stranger's machine.

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 217 (module engine + D-03 gate), Phase 127.2 (post-update activation + preflight), Phase 224-02 (graph-derive re-enqueue). Not on Phase 351.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 352 to break down)

### Phase 353: ICM Section Ruling System: self-locating room map, JTBD-rooted section ruling documents, Theo-scored relevance ledger, Jev fixture grading

**Goal:** Every section of every room, main or sub-room, gets a ruling system: a generated Layer 2 document (its CONTEXT.md) that states the job the section exists to do (its JTBD), the Theo-rooted methodology sequence that serves that job, the writing rules for what may be filed there, the human gates that make a claim true, and the checks that fail when any of that is violated. Underneath it, every folder, root included, gets a generated self-location block from a single .mindrian/room-map.json so a cold reader answers "which room, what part, what is under me" from the folder itself. Jev enters twice and only over structure: it scores the shipped section relevance ledger once per release and grades the writers on fixture rooms. No vendor call at room birth or in the turn path; no room content ever reaches Jev. Approved design: docs/superpowers/specs/2026-09-17-icm-section-ruling-system-design.md (ed2a06ba9). Navigator rulings and the D/WD/OQ ledger: 353-CONTEXT.md. Navigator framing (2026-09-17): "each ICM section has a system of ruling, and writing, that is rooted in Theo and in the JTBD of that section."
**Requirements**: ICM-353-01 room map + icm_self blocks + doctor room-map + sub-room side effect six; ICM-353-02 section JTBD canon (16-job vocabulary) + shipped data/section-command-ledger.json built by scripts/build-section-command-ledger.cjs (Theo pull, Jev score, dev-time key) + generated six-part ruling CONTEXT.md + filing gate serves_jtbd with anchor edge to jtbd:<job_id> + doctor section-ruling + decide() eligibility filter under the 1200 ms budget; ICM-353-03 fixture rooms + per-writer checklists + scripts/eval-icm-writers.cjs + De Stijl report + dev acceptance wiring. Phase-local working IDs; registered in .planning/REQUIREMENTS.md at plan time.
**Success criteria:** doctor room-map and section-ruling green on all 31 fleet rooms after --fix (0 directories without ROOM.md, 7 today; 0 drift); per-turn self-location plus ruling read under 400 tokens; 100 percent of new claims on fixture rooms carry an anchor edge (fleet today 12 of 7,836); reach top-3 hit rate on a labeled fixture turn set at least equal to today's sensor order, both numbers reported; ledger build cost and wall time recorded per release; grader agreement with the Claude-judge baseline at least 0.8.
**Canon parts:** 7, 8, 9, 11.
**Depends on:** Phase 275 (section CONTEXT.md contracts, writeSectionContracts), Phase 345 (gate decision nodes + SOURCED_FROM provenance), Phase 352 (doctor auto_heal classification), SEED-001 sub-room ACID block, Spike 002 (Theo puller + Jev rubric). Theo-side Section-node emission is a registered dependency this phase does not wait on.
**Plans:** 3/3 plans complete

Plans: (planned 2026-09-17; requirement ids RULE-01..29 registered in .planning/REQUIREMENTS.md at plan time per R-353-F)

**Wave 1**

- [x] 353-01-PLAN.md -- RULE-01..09, RULE-29: Room Map (self-location). lib/core/room-map.cjs (walk, four blocked kinds plus artifact, sha256 fingerprint), icm_self blocks, root ROOM.md creation from the identity template, scaffolder wiring, sub-room birth side effect six with the s6 fault seam, doctor room-map, the additive legE turn-budget leg, tests/run-all-353.sh and tests/fixtures/icm-rooms/ (written once here), report-mode-only fleet evidence

**Wave 2** *(depends on 353-01)*

- [x] 353-02-PLAN.md -- RULE-10..21: Section Ruling System. data/section-job-canon.json with the four vocabulary-extension jobs, scripts/build-section-command-ledger.cjs (Theo pull, union join, Jev scoring, offline --check) and the shipped ledger, the generated six-part ruling CONTEXT.md, the named Phase 275 assertion amendment, the jtbd: anchor and the filing gate with SOURCED_FROM edges, the decide() eligibility filter through rankForSelector's existing tierCandidates, doctor section-ruling, release.sh Step 2.4 offline check with --no-ledger-check

**Wave 3** *(depends on 353-02)*

- [x] 353-03-PLAN.md -- RULE-22..28: Fixture grading. evals/icm/ with five per-writer checklists and a once-authored Claude-judge baseline, scripts/eval-icm-writers.cjs (fixture-only, dev-time key, De Stijl report), the paired top-3 hit-rate run, exact-agreement grading, the icm-ruling-eval-fresh acceptance point, three tripwires, and the phase close-out

### Phase 354: System Integrity and Theo Integration - Independent Research and Verified Repair

**Goal:** Independently research the whole plugin and Theo integration, reproduce or refute the review findings, then repair confirmed failures and verify complete user journeys. Research must precede implementation.
**Requirements**: SYS-01..07 and THEO-01..03, defined in `docs/2026-09-20-HANDOFF-phase-354-system-integrity-and-theo.md`; include newly discovered failures and explicit coverage gaps. Newly discovered findings minted at plan time: SYS-08 (gate approval promotes the card subject), SYS-09 (chain resume identity and predecessor output). Newly discovered post-planning, navigator-directed 2026-09-23: THEO-04 (raw `theo` MCP server at `~/.claude.json` bypasses `part8-egress-guard.cjs`; document + procedural discipline, not a code fix). All thirteen registered in `.planning/REQUIREMENTS.md`.
**Depends on:** Phase 353
**Plans:** 18/18 plans complete

**Next action:** `/gsd-execute-phase 354`. Research complete (`354-RESEARCH.md`, `docs/reviews/2026-09-23-deep-system-research.md`). Coordinate existing ownership in phases 273, 345, 350, 351, 352 AND 355 (355 is titled "Jev-through-Theo Cross-Connection Engines" and depends on 354 -- 354-17 and 354-18 below already cover the TypeSafe/Jev-framework-ledger and raw-theo-MCP-exposure ground; scope 355 to not re-cover them). Uncommitted Sep-20 localhost-poc room-mode diff: committed (`e08c32f05`). Decisions: D-354-EGR APPROVED (navigator, 2026-09-23, unchanged from plan); D-354-SYS05 may still be vetoed (ledger section 9).

Plans: (planned 2026-09-23; waves follow the locked repair sequence: ledger, trust/state integrity, boundary integrity, Theo contract-safety, journeys, diagnostics, close-out)

**Wave 1**

- [x] 354-01-PLAN.md -- all IDs: pre-implementation disposition ledger (probes re-run, coverage map, ownership map, D-354-SYS05 and D-354-EGR) plus shared test infrastructure (run-all-354.sh, scratch-room and Playwright helpers)

**Wave 2** *(tier 1, trust and state integrity; depends on 354-01)*

- [x] 354-02-PLAN.md -- SYS-08: gate approval confirms the card's subject claim, not the decision node
- [x] 354-03-PLAN.md -- SYS-09: chain resume by positional step identity, predecessor output restore, journal agreement
- [x] 354-04-PLAN.md -- SYS-02: owner-token write lock, liveness-only recovery, owner-aware release, graph-ops handle

**Wave 3** *(tier 2, boundary integrity; depends on wave 2)*

- [x] 354-05-PLAN.md -- SYS-01: one realpath-containment helper for artifact_file, section and reasoning resources, reasoning-ops
- [x] 354-06-PLAN.md -- THEO-03: closed-vocabulary typed-question proof; ask/search refuse unproven free-form prose (D-354-EGR)
- [x] 354-07-PLAN.md -- SYS-03, SYS-06: inert chat and tool-component rendering
- [x] 354-08-PLAN.md -- SYS-06: POC lossless save, Host/Origin/token model, revision conflicts; legacy dashboard Host-on-read recheck

**Wave 4** *(tier 3, Theo contract-safety; depends on wave 3)*

- [x] 354-09-PLAN.md -- THEO-01: structural rung round trip, registry-only executable chains validated before act init, ranked-candidate provenance, disclosed degradation
- [x] 354-10-PLAN.md -- THEO-01: taxonomy_ladder casing matched to Theo's PROBLEM_TYPE_IDS (recommendChain untouched)

**Wave 5** *(tier 4, journeys; depends on wave 4)*

- [x] 354-11-PLAN.md -- SYS-06: browser-to-room-to-graph journey on one temporary room through the governed filing path
- [x] 354-12-PLAN.md -- THEO-01, THEO-02, THEO-03: hermetic four-case Theo journey, opt-in live contract run, THEO-02 BLOCKED on Phase 351 with evidence
- [x] 354-17-PLAN.md -- THEO-01 (navigator-directed TypeSafe/Jev addition, 2026-09-23; depends on 354-09, moved from wave 4 per plan-checker blocker: both edit brain-router.cjs's brainRoute loop): sibling of the shipped Phase 353 section-command-ledger builder, `scripts/build-framework-command-ledger.cjs` -> `data/framework-command-ledger.json`, dev-time Jev-scored, zero runtime vendor call. HONEST SCOPE (plan-checker blocker 4): this plan ships the lookup LOGIC and proves it against a --jev-fixture build; the COMMITTED ledger is offline-seed (confidence_floor null) and promotes zero candidates by design until a navigator runs the jev-scored build pre-release. Delivers infrastructure, not recall, on its own.

**Wave 6** *(tier 5, diagnostics; depends on wave 5)*

- [x] 354-13-PLAN.md -- SYS-07: acceptance-runner timing, bounded children, clean rerun and RCA classification
- [x] 354-14-PLAN.md -- SYS-04: registration report, stderr diagnostics, status_read tool_registration health
- [x] 354-15-PLAN.md -- SYS-05: extract_shallow honest pure-parse contract (D-354-SYS05)

**Wave 7** *(depends on wave 6; THEO-04, serialized after 354-13 and 354-17 to avoid two plans editing scripts/doctor.cjs in the same wave)*

- [x] 354-18-PLAN.md -- THEO-04 (newly discovered, navigator-directed document + procedural discipline, 2026-09-23; depends on 354-13, 354-17, 354-06): CLAUDE.md/GROUNDING-SOURCES.md routing rule plus an offline, WARN-only, non-blocking `scripts/check-theo-mcp-exposure.cjs` wired into `doctor.cjs --acceptance`'s advisory registry

**Wave 8** *(close-out; depends on wave 7, including 354-17 and 354-18)*

- [x] 354-16-PLAN.md -- all IDs (SYS-01..09, THEO-01..04): concurrency and Tri-Polar checks, measured gates, final dispositions (THEO-04 closes MITIGATED-DOCUMENTED, not FIXED-VERIFIED), review corrections, requirement rows, handoff entry, rethinking-room filing

### Phase 355: Hidden in Plain Sight: Jev-through-Theo Cross-Connection Engines (honesty pass, KG-verification spearhead, first Jev question)

**Goal:** Complete the April 2025 "Algorithmic Generation of Reverse Salient Solutions" concept as an innovation Eureka engine built on strategy rather than keywords: the room's own strategic state (its reverse salient, stage, JTBD, problem type, structural holes) chooses what to look for; the two-encoder differential stays; Jev names the pairing's discovery pattern and verifies it against Theo's canon; the human reads twenty explained, verified pairs instead of a thousand raw ones; the opportunity files as a proposed claim in the ICM structure and hands off to the framework Theo recommends next. Rule: code finds, Jev judges the type, Theo proxies typed calls and interprets nothing, Larry composes, a human ratifies. Three homes (room-local engine / Theo seam / external computation), one wire shape (enums, buckets, ids). Brief: 355-BRIEF.md; origin: 355-ORIGIN-CONCEPT.md. Sequencing per brief: honesty pass first (one sign convention derived from the deck's own semantics, floors sourced or labeled unverified, naming fixes), then KG-verification spearhead, then the HSI thinking-mode Choice as the first Jev question. Scope around Phase 354's 354-17 (Jev framework-command ledger) and 354-18 (THEO-04 raw-theo-MCP bypass), not re-derive them. Spec-phase next, not plan-phase.
**Requirements**: HIPS-01..HIPS-10 (phase-local, minted in the 355 plan set; registered in REQUIREMENTS.md)
**Depends on:** Phase 354 (354-17 Jev ledger, 354-18 THEO-04)
**Plans:** 28/28 plans executed

**Next action:** `/gsd-execute-phase 355` only after Phase 354 closes (355-01 Task 1 gates on it and on a clean tree for gate.cjs, tool-router.cjs, brain-client.cjs, part8-egress-guard.cjs, doctor.cjs, scripts/jev-devtime-client.cjs). Spec `355-SPEC.md`, AI contract `355-AI-SPEC.md`, decisions `355-CONTEXT.md` (D-01..D-58), research `355-RESEARCH.md`, patterns `355-PATTERNS.md`, Nyquist `355-VALIDATION.md`. Requirements HIPS-01..HIPS-10 are minted in the plans and registered by 355-27 at close.

Plans: (planned 2026-09-23; 28 plans in 11 waves; human checkpoints in 02, 03, 14, 15, 24, 25; six shared files re-read from post-354 anchors)

**Wave 1**

- [x] 355-01-PLAN.md -- HIPS-01, HIPS-10: the D-57 gate (Phase 354 CLOSED, clean shared files), 355-BASELINE.md with the doctor baseline captured once, tests/run-all-355.sh skeleton, lib/core/direction-convention.cjs (Convention A, none on missing values) with its RED-first test (completed 2026-09-23)

**Wave 2** *(depends on 355-01)*

- [x] 355-02-PLAN.md -- HIPS-01: PWS author confirms the two direction phrases (checkpoint), then the failing direction-agreement test committed RED on the legs 09/10/11 turn green [checkpoint]
- [x] 355-03-PLAN.md -- HIPS-07, HIPS-08: scripts/label-355-gold.cjs keypress labeling CLI (seeded shuffle, hash-bound, blinding tripwires) and the navigator's blind sentence-gold sitting (checkpoint) (completed 2026-09-24; 45 of 132 labeled under the navigator's floor ruling) [checkpoint]
- [x] 355-04-PLAN.md -- HIPS-02: data/floor-ledger.json (one row per floor literal, disclosed) and the floor sweep test with its negative control
- [x] 355-05-PLAN.md -- HIPS-03: naming honesty - scout-hsi reference-only banner text, whitespace_scan description, the fixture test that is the real gate
- [x] 355-06-PLAN.md -- HIPS-04, HIPS-05: lib/core/verification-stamp.cjs (exact {from, to}, local exact-name resolution, per-run memo, degradation matrix, judge none, anchor-only paths never verify) and the shared per-surface stamp formatter (completed 2026-09-23; adapter built and proved against 22 recorded/stubbed Theo shapes -- producers wired in 355-16/17/18/20 later, per the plan's own objective)
- [x] 355-07-PLAN.md -- HIPS-08, HIPS-09: Jev dev-time profiles on scripts/jev-devtime-client.cjs with per-question egress ceilings, model-version pinning and the response parser (completed 2026-09-23; three additive EGRESS_PROFILES entries + jev() timeoutMs/honorRetryAfter, scripts/jev-question-ceilings.cjs and scripts/jev-response-schema.cjs, zero network measured, tests/test-356-jev-client.cjs stays green)
- [x] 355-08-PLAN.md -- HIPS-04: data/framework-names.json regenerated from a live Theo read as a dated, hashed snapshot with offline --check (completed 2026-09-24; askOp('list_frameworks',{limit:1000}) deliberately trips Theo's own row cap -- confirmed between 200 and 220 -- so the flow falls to the bucketed pullTheoFrameworks read every time, landing the FULL 410-name live canonical set rather than a partial <=200 one; snapshot_date/source_sha256 recorded; stale_review carries 19 dropped (none referenced by any commands/*.md, independently re-verified) rather than RESEARCH.md's earlier 3, because the canonical bucketed pull also excludes alias nodes RESEARCH.md's direct-existence probe did not filter -- see 355-08-SUMMARY.md Deviations)

**Wave 3** *(depends on 355-02, 355-03, 355-05, 355-06, 355-07, 355-08)*

- [x] 355-09-PLAN.md -- HIPS-01: direction flips in hsi-lsa, hsi-engine, rs-innovation-classifier (none fallback) and the fourth producer, all delegating to the module (completed 2026-09-24; rs-math, hsi-lsa, hsi-engine delegate to direction-convention.cjs classify/classifyDiff; hsi-engine's computeHsiMatrix classifies on the raw pre-coercion matrix cells so the none sentinel survives; rs-innovation-classifier's single-axis branches both come from classify(lsa, bert), below-floor pairs emit 'none'; rs-discovery-engine routes 'none' pairs past thesis generation with skipped_reason 'no_direction', kept not dropped; legs B, C, D, F of tests/test-355-direction-agreement.cjs turn green -- E/G/H remain for 355-10/355-11; four pre-existing unrelated lib/memory/test-rs-*.cjs failures logged to deferred-items.md, not fixed)
- [x] 355-10-PLAN.md -- HIPS-01: D-47 atomic - rs-differential-scorer scoreMeasured flip plus the portfolio-dimensions feasibility-branch swap, with the ranking pinned first (completed 2026-09-24; tests/fixtures/355/eureka-ranking-pin.json pins 14 pairs' feasibility/composite-score/rank on unflipped code, then scoreMeasured delegates to direction-convention.cjs classify(lexical, semantic) and portfolio-dimensions.cjs's feasibilityFromRs swaps its two label branches in the same commit -- the pin stays 45/45 green, byte-unchanged, after the flip; test-211 Tests 5-6 and test-215 Tests 3-4 amended for the label swap, feasibility numbers unchanged; leg E of tests/test-355-direction-agreement.cjs turns green -- G/H remain for 355-11; no other scoreMeasured consumer branches on the label value, so no second swap needed; one pre-existing unrelated test-218-cohort-stratification.cjs failure logged to deferred-items.md, not fixed)
- [x] 355-11-PLAN.md -- HIPS-01: the Python detector removed from all four callers; scripts kept as offline reference (completed 2026-09-24; lib/core/intelligence-cascade.cjs and scripts/scout-cadence-runner.cjs no longer invoke detect-reverse-salients.py -- the cadence runner's new rs-engine-cjs step, lib/core/rs-engine.cjs's runModeInternal, carries SCHED-02's reverse-salient sensor instead, unconditionally, not gated on scikit-learn; commands/scout.md and skills/scout/SKILL.md step 2 document the same CJS engine; both Python scripts marked offline-reference-only, comment-only diffs; tests/test-scout-cadence-fires.cjs amended for the rs-engine-cjs step name; leg G of tests/test-355-direction-agreement.cjs turns green -- leg H's last two unresolved hits, lib/core/rs-chain-feeder.cjs and lib/memory/test-rs-discovery-engine.cjs, are outside this plan's files_modified scope, carried forward for a later plan; five unfiltered REVERSE_SALIENT readers found and logged for 355-12)
- [x] 355-12-PLAN.md -- HIPS-01: stored-label readers re-derive direction through the module; the duplicate SURPRISE_TYPES enums import DIRECTIONS; eureka_critic zod enum pinned (completed 2026-09-24; eureka-critic.cjs SURPRISE_TYPES, eureka-offer.cjs DIRECTION_ENUM, grill-engine.cjs EUREKA_SURPRISE_TYPES and tool-router.cjs's eureka_critic zod schema all alias direction-convention.cjs's DIRECTIONS; hsi-to-graph.cjs writes HSI_CONNECTION surprise_type as classify(lsa_sim, semantic_sim), never trusting the stored string; nl-graph-queries.cjs re-derives surprise_type on every hsi_connections read and suppresses REVERSE_SALIENT innovation_type unless the edge's source is rs-engine; fabric-chat.cjs and generate-chat-embed.cjs schema descriptions carry the same honesty note; legs A-G of tests/test-355-direction-agreement.cjs are green -- leg H's last two unresolved hits (lib/core/rs-chain-feeder.cjs, lib/memory/test-rs-discovery-engine.cjs) and the hsi-to-graph.cjs REVERSE_SALIENT DELETE's missing source filter are outside this plan's files_modified scope, carried forward)
- [x] 355-13-PLAN.md -- HIPS-07: three synthetic cross-domain fixture rooms under tests/fixtures/355-rooms/ (ill-defined, extend-the-opportunity, control with planted bridges and false friends) with the path guard (completed 2026-09-24; room-ill-defined, room-extend and room-control authored, each 4 sections of 3 or 4 artifacts, 150-300 words, D-48 framework/methodology frontmatter mix; room-control plants 4 meaning bridges and 4 false friends in planted-cases.json, joined only after judging; tests/test-355-fixture-rooms.cjs PASS 34 FAIL 0; guardian green on all three rooms; note: the path guard itself (guardRoomPath) is scripts/measure-355-hit-rate.cjs's job in 355-24, not this plan's -- this plan's own scope is the three rooms, the README and planted-cases.json)
- [x] 355-14-PLAN.md -- HIPS-04, HIPS-09: Theo response capture fixtures, templated citation pairs, and the navigator's blind citation-gold sitting (checkpoint) (completed 2026-09-24; citation gold machine-labeled by claude-opus-5.5 under the navigator's ruling, 0/43 by the navigator) [checkpoint]
- [x] 355-15-PLAN.md -- HIPS-08: HSI thinking-mode measurement (regex vs Jev, full set with none, per-mode confusion, 3 repeat runs) and the signed adoption decision (checkpoint) (completed 2026-09-24; not_adopted, bar failed on all 3 repeats at n = 45) [checkpoint]

**Wave 4** *(depends on 355-04, 355-06, 355-08, 355-09, 355-10, 355-11, 355-12)*

- [x] 355-16-PLAN.md -- HIPS-02, HIPS-04, HIPS-05: whitespace and HSI stamped at the output layer (opt-in --stamp), decimals replaced by band words, compute untouched (completed 2026-09-24; scripts/whitespace-command.cjs's map/analyze/score subcommands are async, awaiting stampFindings before printing renderScanLines/renderAnalyzeLines/renderNoveltyLines -- every rendered decimal replaced by a sparsity rank or a novel/moderate/covered band word; scripts/whitespace-to-graph.cjs and scripts/hsi-to-graph.cjs both gain an opt-in --stamp flag, awaiting Theo BEFORE any BEGIN and merging toNodeProps(stamp) into the SAME existing WhitespaceZone/HSI_CONNECTION write (lib/core/lazygraph-ops.cjs's addWhitespaceZone gained a small optional stamp-prop merge for this, D-16); without --stamp both scripts are byte-identical so scout-cadence-runner.cjs's SCHED-02 background call stays Theo-free; commands/whitespace.md, skills/whitespace/SKILL.md, commands/scout.md and skills/scout/SKILL.md render rules updated to reproduce the stamp block and disclosure line verbatim, never a number, with the D-50 Desktop/Cowork fallback sentence; tests/test-355-producer-whitespace-hsi.cjs: 58/58 assertions, Theo up and down, a planted-decimal negative control, node-prop re-parse proofs via fromNodeProps for both producers)
- [x] 355-17-PLAN.md -- HIPS-04, HIPS-05: find-bottlenecks and find-connections stamps (thin CJS entry for the prompt-driven path) (completed 2026-09-24; lib/core/rs-engine.cjs's runModeInternal gains an optional opts.stampFn, awaited before writeReverseSalientEdges opens the graph, merging a caller-supplied Map of already-flattened stamp props into the SAME REVERSE_SALIENT edge write, never requiring the stamp module itself; lib/agents/reverse-salient-agent.cjs builds that stampFn on lib/core/verification-stamp.cjs (rsEndpoints, D-48 local resolution), reuses the same computed stamps for the surfaced F.0 finding (python backend stamps individually, no stored props), and the F.0 body now carries the finding's verification stamp block via the new renderBottleneckFinding pure seam, dropping the old bracketed signed_diff/abs_diff number; scripts/stamp-connections.cjs ships the thin D-18 CLI entry for find-connections (--pair, --pairs-json, --json, --help; exact resolveEndpoint only, direction always 'none' per D-49, never an MCP tool); commands/find-bottlenecks.md, skills/find-bottlenecks/SKILL.md, commands/find-connections.md and skills/find-connections/SKILL.md updated to reproduce the stamp block verbatim, drop 'confidence scores', and carry the D-50 Desktop/Cowork fallback sentence; tests/test-355-producer-rs-connections.cjs: 43/43 assertions, Theo up and down, node-prop re-parse proofs, exact-name refusal, --json re-parse through Stamp)
- [x] 355-18-PLAN.md -- HIPS-04, HIPS-05: eureka renders carry the stamp line and evidence block; Score and lsa columns dropped (completed 2026-09-24; scripts/eureka-portfolio-report.cjs's eurekaEndpoints (D-48 local resolution) + stampRankedPairs stamp every ranked pair via verification-stamp.cjs, called from main() behind an opt-in --stamp flag (default off, zero-network by default) strictly before bankStatements opens its transaction (D-56); the embedded Markdown Ranked table drops the Score column, prints rank/A/B/weak dims/tail glyph/mode plus each row's own stamp block (or an honest 'not verified this run' line), ending in one disclosureLine('eureka'); lib/core/eureka/report-html.cjs's rankedTable replaces Score/Banked with a Verification column (tier word + formatPathText, or the honest unverified reason), sweeping the whole row's plain text through assertNoScalar; both reasoning-mode renders (md + html + statement cards) drop the lsa_similarity column/tag; lib/core/eureka/qualify-opportunity.cjs's componentValue renders a finite number as 'measured' (Canon Part 12), and formatComponentLines/renderQualificationCard prepend a candidate's stored stamp (fromNodeProps) as the F.1 card's first WHY lines; commands/eureka.md and skills/eureka/SKILL.md updated to reproduce the stamp block verbatim and carry the D-50 Desktop/Cowork fallback sentence; tests/test-355-producer-eureka.cjs: 54/54 assertions across stamp/report/html/qualify sections, including a planted-decimal negative control)
- [x] 355-19-PLAN.md -- HIPS-06, HIPS-01: D-53 atomic - eureka side-channel SCHEMA_VERSION 1 to 2 across runner, sensor, critic-tags check and fixtures; SENS-13 evidence bag gains the stamp enums (completed 2026-09-24; eureka-reach-runner.cjs's SIDE_CHANNEL_SCHEMA_VERSION and sensor-eureka.cjs's SCHEMA_VERSION both bumped to 2 in one commit, decoupled from the new CRITIC_TAGS_SCHEMA_VERSION (1, data/eureka-critic-tags.json's own version) so probeGuard stays available; SURPRISE_TYPES/FIRING_SURPRISE_TYPES now alias direction-convention.cjs's DIRECTIONS (closing the last two 355-19 carve-outs in tests/test-355-direction-readers.cjs's static sweep); buildSideChannelPayload/validateClosedSchema carry the v2 key set (stamp + opportunity_handle, both null on the hook-path scan producer); writeStampedSideChannel (atomic, validated) and markEurekaReachSurfaced (the idempotent fire-once ledger writer at <room>/.mindrian/eureka-reach-ledger.json) exported for 355-20/355-22 to call; the sensor's evidence bag gains opportunity_handle and six stamp_* fields (stamp_path via formatPathText), reads the ledger read-only and fails closed on a corrupt one, and stays zod-free with zero writes; tests/test-355-side-channel-v2.cjs: 63/63 assertions; full tests/run-all-213.sh: PASS=8 FAIL=0 SKIP=0; one pre-existing tests/test-237-session-scope.cjs Leg 4 gap (its own SENSOR_REQUIRE_FILES list missing four post-237 sensors) logged to deferred-items.md, not fixed)

**Wave 5** *(depends on 355-06, 355-07, 355-15, 355-16, 355-17, 355-18, 355-19)*

- [x] 355-20-PLAN.md -- HIPS-06: filing on the existing opportunity node via writeOpportunityNode extraProps inside bankStatements, SOURCED_FROM edges via writeEdge, born proposed (completed 2026-09-24; bankStatements accepts opts.stampsByKey/roomDir/runMode/stampElapsedMs -- a stamped entry extends extraProps with the toNodeProps fields + pws_stage (read once from ROOM.md before BEGIN) + engine_mode, reason/formula_version become 'eureka stamped finding'/'stamp-v1'; SOURCED_FROM edges (relation sourced_from, origin eureka-355) land on each end source artifact node beside the DERIVED_FROM edges; after COMMIT, writeStampedSideChannel writes the v2 side channel for the highest-ranked banked transferable-critic firing-band finding (opportunity_handle = the minted node id), and one cross_connection_stamped memory_event lands (new EVENT_TYPES member, honors MINDRIAN_DISABLE_MEMORY_EVENT); tests/test-355-filing.cjs 43/43, test-355-producer-eureka.cjs 54/54, check-substrate --diff clean)
- [x] 355-21-PLAN.md -- HIPS-04, HIPS-08, HIPS-09, HIPS-10: Part 8 egress sweep leg, the CIRS wiring test, and the doctor blocker cross-connection-honesty
- [x] 355-28-PLAN.md -- HIPS-08: CONDITIONAL - distill Jev's thinking-mode labels into a data/ rule table from a separate set and re-clear the adoption bar; no-ops with a recorded SKIPPED status if adoption was rejected in 355-15 (completed 2026-09-24; SKIPPED, navigator decision not_adopted in 355-15)

**Wave 6** *(depends on 355-20)*

- [x] 355-22-PLAN.md -- HIPS-05, HIPS-06: gate_answer _promoteCardSubject widened to opportunity with its regression test, SENS-13 fire-once dedup ledger, the stamped reach-card variant (completed 2026-09-24; gate.cjs's row.type check widens to accept 'opportunity' alongside 'claim' (already a TRUTH_CLAIM_TYPES member, Phase 348 guard unchanged), _maybeLogGateOutcome writes one local cross_connection_gate_outcome memory_event on an approve/reject outcome for a stamped opportunity; navigation-engine.cjs's decide() calls markEurekaReachSurfaced immediately after the Phase 222 ranking for a winning eureka_bridge reach, soft-fail; dial-label-composer.cjs's deep_research family gains the signal-aware stamped-finding card variant, byte-identical to formatStampLines(stamp, 'card'); tests/test-355-gate-opportunity-promotion.cjs (33 assertions) and tests/test-355-sens13-fire-once.cjs (21 assertions) both green; test-354-gate-subject-promotion.cjs, test-213-sensor-eureka.cjs, test-213-touchpoints.cjs, test-213-no-force.cjs, test-219-harvest-sensor.cjs, test-dial-label-bank-drift.cjs, build-connector-registry --check and check-render-coverage --check all green; test-345-gate-ratify.cjs's pre-existing anchor_confirmed failure and test-237-session-scope.cjs Leg 4 both confirmed pre-existing and unrelated)

**Wave 7** *(depends on 355-04, 355-14, 355-16, 355-17, 355-18, 355-22)*

- [x] 355-23-PLAN.md -- HIPS-02, HIPS-04, HIPS-05: the Larry Desktop stamp rule (stored stamps only), the no-decimal grep with Theo up and down, Tri-Polar and stamp-coverage tests (completed 2026-09-24; skills/larry-personality/SKILL.md gains "## Cross-connection stamps (Phase 355)" plus four recorded prose fixtures under tests/fixtures/355/prose/; tests/test-355-no-decimal.cjs sweeps all five producers, F.1 zones.body, the reach card and the four prose fixtures Theo up/down for a bare decimal/percent or a banned over-claim, 8 negative controls, 73/73; tests/test-355-tri-polar.cjs proves the same stamp reads the same tier/path/direction/judge on CLI + Desktop prose, and the same path plus a matching verified/unverified classification on the reach card's compact one-liner, 22/22; tests/test-355-stamp-coverage.cjs proves produced == rendered == Stamp-parseable by integer equality across all five producers, judge:'none' + disclosure-line uniformity, the AC7 no-citation-judgment sweep, and a byte-true replay of the real 355-14 Theo capture (148 pairs, 42 verified/106 unverified), 31/31; tests/test-355-floor-sweep.cjs gains leg 4b (dependent-output render leg), 109/109; bash tests/run-all-355.sh PASS=50 FAIL=3 SKIP=3, the same three pre-existing failures every 355 plan since 355-01 has carried, zero new regressions; a D-30 decimal-regex edge case (a decimal immediately before a sentence-ending period is not caught) found and logged to deferred-items.md, out of this plan's declared file scope)

**Wave 8** *(depends on 355-03, 355-13, 355-14, 355-23)*

- [x] 355-24-PLAN.md -- HIPS-07: measure-355-hit-rate.cjs, the unstamped baseline export, and the navigator's blind judging sitting 1 (checkpoint) (completed 2026-09-24; 96 unstamped shown pairings across the three fixture rooms judged blind by the navigator in one continuous take, before any pairings-stamped file existed; useful 43/96, direction_ok 16/96, already_known 45/96, novel-useful (useful and not already_known) 18/96; gold verified against pairings.items.json's own sha256 and committed; navigator remark on measuring recall via a fourth research-type fixture room logged to deferred-items.md, ruling pending) [checkpoint]

**Wave 9** *(depends on 355-24)*

- [x] 355-25-PLAN.md -- HIPS-04, HIPS-07: stamped run, judging sitting 2, per-tier rates, unverified rate and hub-inflation share recorded in 355-VERIFICATION.md (checkpoint) (completed 2026-09-24; 96 judged pairings stamped via one live Theo capture replayed offline (strong 13, indirect 1, unverified 82); blind pooled useful 43/96, Wilson 35.2-54.7%, equal to the unstamped baseline; strong 7/13, indirect 0/1, unverified 36/82, so the strong tier carries no measured information yet; as-shown 42/96, gap -1.0 pp; unverified share 85.4%, not_called 80.2%, hub-inflation 4/13 (in-sample proxy), provenance-routed strong 0; Theo latency p50 1580 ms / p95 1761 ms; sitting 2 taken same session, 91 of 96 items in chat, disclosed; first calibration point on fixture rooms, no target) [checkpoint]

**Wave 10** *(depends on 355-14, 355-15, 355-25, 355-28)*

- [x] 355-26-PLAN.md -- HIPS-09: citation-check calibration (rule stated vs withheld, confidence gate) and the D18 usefulness judge measured against the navigator's gold (completed 2026-09-24; stated-rule exact agreement 41/43, auto-verdict slice 23/23 band high; withheld-rule exact agreement 25/43, auto-verdict slice 10/12; usefulness overall agreement with the navigator's blind useful/not label 73/96, per-tier unverified 79.27%/strong 53.85%/indirect 100% n=1; already_known rate per tier and agreement on the navigator's own already_known label both recorded and kept distinct; two new sections appended to 355-JEV-MEASUREMENT.md, 355-15's prior sections byte-unchanged)

**Wave 11** *(depends on 355-21, 355-23, 355-25, 355-26, 355-28)*

- [x] 355-27-PLAN.md -- HIPS-10: close-out - HIPS-01..09 registered [x] with measured proof in REQUIREMENTS.md, HIPS-10 registered [ ] open (documented reason); tests/run-all-355.sh Part 8/9 sweeps hard-gated over the full 6-file target list plus a new navigation-chokepoint check, all 30 tests/test-355-*.cjs registered in lib/memory/run-feynman-tests.cjs; PASS=69 FAIL=4 SKIP=0 (three BASE_355-documented external reds unchanged, plus one new out-of-scope doctor `icm-ruling-eval-fresh` regression caused by concurrent peer sessions' version bumps, not any 355 file -- never re-baselined, documented in the script's own header); the rethinking-mindrianos research filing and the outbound Theo note (completed 2026-09-25; two in-scope 355 test-file bugs fixed as deviations: test-355-doctor-point.cjs's stale "calibrate-citation-check.cjs missing" assumption (355-26 landed the script after 355-21 wrote the test) and test-355-direction-readers.cjs's fake-server mock (Phase 267-06 rewrote tool-router.cjs's `server.tool` to `server.registerTool` after 355-12 landed))

### Phase 355.1: Ambient trigger: the room starts the breakthrough run (SENS-20 room-delta sensor, strategy-not-keywords front end) (INSERTED)

**Goal:** The room, never the user, starts the breakthrough run: one detector (SENS-21) and one evaluator recognize five room-delta classes through the navigation chokepoint and start the five stamped Phase 355 producers underneath as autonomous_safe machinery on every surface (CLI hooks; the MCP Stop-time close-out on Desktop and Cowork); a per-room ledger with a delta hash and a lock prevents re-runs; only strong and indirect findings reach the card, once, through SENS-13; the framing follows the room problem type through a non-keyword chain. Widens the Phase 117 door; no rival spawner, no command, no MCP tool, no seventh reach. Navigator ruling 2026-09-23 (355.1-PRD.md).
**Requirements**: AMB-01, AMB-02, AMB-03, AMB-04, AMB-05, AMB-06, AMB-07, AMB-08, AMB-09 (phase-local, defined in 355.1-PRD.md, registered in REQUIREMENTS.md by 355.1-16 at close)
**Depends on:** Phase 355 (CLOSED before 355.1-01 runs)
**Plans:** 16/16 plans complete

Plans:

**Wave 1**

- [x] 355.1-01-PLAN.md -- AMB-09, AMB-08: EXECUTION GATE: nothing in Phase 355.1 runs until Phase 355 has closed (355-27 landed).

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 355.1-02-PLAN.md -- AMB-01: AMB-01's read side: three of the five delta classes have no navigation reader today (research C6: node_created events are a ghost, CONTRADICTS edges carry no timestamp, nothing reads stage or sub-room creation).
- [x] 355.1-03-PLAN.md -- AMB-02, AMB-01: AMB-02 and the pure half of AMB-01: one detector, SENS-21, registered in every gated lockstep place, riding the existing context_block reach; plus the pure classifier and delta hash the evaluator (plan 355.1-06) and the child (plan 355.1-09) share.
- [x] 355.1-04-PLAN.md -- AMB-07: AMB-07, the deferred 355 front end: the card's framing follows the room's problem type, found strategically (what the navigator ratified, what the room declares, what its structure shows), never by matching words.

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 355.1-05-PLAN.md -- AMB-04: AMB-04: the memory that keeps an ambient trigger from becoming a nag or a Theo load problem.

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 355.1-06-PLAN.md -- AMB-01, AMB-03, AMB-04, AMB-08: The machinery half of the split (AMB-01, AMB-03, AMB-04): one evaluator every surface calls (the CLI Stop hook and the MCP close-out, wired live in plan 355.1-14; the material-mode child in plan 355.1-09).
- [x] 355.1-07-PLAN.md -- AMB-03, AMB-05, AMB-08: AMB-03's substance and AMB-05's tier gate: the composition the background child runs.
- [x] 355.1-08-PLAN.md -- AMB-05, AMB-04, AMB-07, AMB-01 (CHECKPOINT: navigator ruling): The single human decision of Phase 355.1 (AC6).

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 355.1-09-PLAN.md -- AMB-03, AMB-06, AMB-08, AMB-04: AMB-03 made real on the process level: the one existing background child learns an ambient mode and stops calling a dead seam.
- [x] 355.1-10-PLAN.md -- AMB-05, AMB-06: Navigator Ruling 5, so a filed artifact produces one card, not two.
- [x] 355.1-11-PLAN.md -- AMB-05, AMB-07: AMB-05 and AMB-07 on the card: the stamped ambient finding reaches the navigator once, through the SENS-13 path 355 built, opening with a phrase chosen by the room's problem type.

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 355.1-12-PLAN.md -- AMB-06, AMB-07, AMB-05, AMB-08: AC8 and the prose half of AMB-06 / AMB-07: the words users and Larry see.
- [x] 355.1-13-PLAN.md -- AMB-05, AMB-06: Ruling 2 on the hookless surfaces: the stamped card is offered once on Desktop and Cowork, as it already is on the CLI.

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 355.1-14-PLAN.md -- AMB-06, AMB-04, AMB-03, AMB-08: Go live on all three surfaces (AMB-06), after the checkpoint approved it.

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 355.1-15-PLAN.md -- AMB-08, AMB-09: AMB-08 and AMB-09's gate: prove on every new file that nothing from the room leaves the machine except canon handles through the one stamp adapter, that zod sits only at the outside edges, that machinery confirms nothing, and...

**Wave 9** *(blocked on Wave 8 completion)*

- [x] 355.1-16-PLAN.md -- AMB-01, AMB-02, AMB-03, AMB-04, AMB-05, AMB-06, AMB-07, AMB-08, AMB-09: Close Phase 355.1 (AMB-09): register the nine requirements with their proof, finalize the validation contract, leave a tracked close-out and a dated handoff entry so the next session on any machine knows what shipped and what... (completed 2026-09-27)

### Phase 356: Chain-executor material-step ledger: Jev Noul seat scored at dev time, shipped as data

**Goal:** Replace the substring-only `IRREVERSIBLE_HINTS` materiality check in `lib/core/chain-executor.cjs` (`_isMaterialStep` / `isIrreversibleStep`) with a dev-time ledger. A build script scores every command in the registry that `recipe-maps.postureForCommand` joins, once, with a Jev Noul carrying an explicitly stated materiality policy. The result ships as static data, the same pattern as `scripts/build-section-command-ledger.cjs` -> `data/section-command-ledger.json`. `runChain` reads the ledger with zero network calls. `IRREVERSIBLE_HINTS` and the explicit `step.material` flag stay authoritative overrides: they can force a step material, and the ledger can never downgrade a hinted step to autonomous_safe. A missing, stale, or unscored entry falls back to them. Locked (navigator ruling 2026-09-23): dev-time only, no live per-step Jev call, no Theo gateway, argument-level materiality stays with the keyword check. Part 8: only generic handles and plugin-authored command text cross to Jev. The key is dev-time only. Noul thresholds are tuned on this phase's own labeled fixture, not borrowed from spike 004's Choice-based 0.90. The runChain GUIDED safe-halt contract is unchanged (`tests/test-larry-handoff-seam.cjs` stays green). Grounding: spike-findings-MindrianOS-Plugin (spikes 001/003/004), 355-BRIEF.md (Jev docs: Noul and Choice are not comparable).
**Requirements**: R356-01..R356-08 (phase-local, minted in 356-SPEC.md)
**Depends on:** Phase 353 (shipped section-command-ledger builder, the pattern to reuse); coordinate with 354-17 (sibling framework-command ledger builder) so the two builders share one Jev client, not two
**Plans:** 13/13 complete, VERIFIED 2026-09-23 (356-VERIFICATION.md passed; 7 waves; navigator checkpoints batched into 3 sittings: A, then B+C, then D plus the conditional D-14 appeal)

Plans:

**Wave 1** *(parallel)*

- [x] 356-01-PLAN.md -- test scaffolding: run-all-356 aggregator, no-network preload, HOOKS_BANNED_LEDGER_SCRIPTS list (D-19), 356 vendor tripwires, D-12 Larry-contract test
- [x] 356-02-PLAN.md -- shared scripts/jev-devtime-client.cjs (extract-if-missing, max_len_by_key + must_equal_file), section parity fixture, 353 builder re-export only if unowned diffs are gone (else deferred)
- [x] 356-03-PLAN.md -- runtime: lib/core/irreversibility-ledger.cjs, commandRow accessor, one add-only line in isIrreversibleStep, single D-17 re-pin
- [x] 356-04-PLAN.md -- sealed Claude pre-labels for every registry command (D-16)
- [x] 356-05-PLAN.md -- zero-network answer-key tooling (blind sheet, review sheet, merge; D-04/D-05)

**Wave 2**

- [x] 356-06-PLAN.md -- SITTING 1 (Checkpoint A): navigator blind labels committed, then policy draft and review sheet
- [x] 356-07-PLAN.md -- material_step_ledger egress profile (policy via must_equal_file) and the builder's scoring core in fixture mode

**Wave 3**

- [x] 356-08-PLAN.md -- SITTING 2 (Checkpoints B + C): policy lock, pre-label review, answer key committed
- [x] 356-09-PLAN.md -- zero-miss threshold (D-15), D-14 appeal gate, ledger assembly, build modes

**Wave 4**

- [x] 356-10-PLAN.md -- key-free zero-network --check (R6) and answer-key integrity / D-16 order tests

**Wave 5**

- [x] 356-11-PLAN.md -- SITTING 3 (Checkpoint D): navigator-authorized live Jev build, outcome recorded

**Wave 6**

- [x] 356-12-PLAN.md -- conditional D-14 appeal ruling (replaces the old Checkpoint E), rebuild from raw scores

**Wave 7**

- [x] 356-13-PLAN.md -- phase verification (ledger present and absent), data/ROOM.md rows, report + rethinking-mindrianos research trail, peer messages, Theo statement

### Phase 357: Gate-triad ledger: Jev-scored-at-dev-time is-fork/answered/relevant for the Stop-hook card gate, shipped as data, plus larry-extended gate-prose shrink

**Goal:** Replace the regex + token-overlap guesses in the Stop-hook card gate (`scripts/check-card-fire.cjs` classifyCardFire, `lib/core/gate-relevance.cjs`) with a dev-time ledger. A local, network-free extractor quantizes each turn into a closed feature vector (gate shape, turns-since-gate bucket, prior-turn answer match, topical-overlap bucket, output-ends-in-question, option-list form). `scripts/build-gate-triad-ledger.cjs` enumerates that finite space and asks Jev three Noul per cell (is-fork, already-answered, relevant) with the policy stated in the question. The result ships as `data/gate-triad-ledger.json`, the same pattern as the Phase 353 section-command ledger. A missing or bad ledger falls back to today's heuristics byte-identically. Regression set: the 7 resolved card-fire debug files plus the 2026-09-23 no-fork footer false block. Then shrink larry-extended / larry-personality gate prose to "obey the injected gate verdict" and report the byte delta. Locked by the 2026-09-17 rulings: zero user text to Jev, Jev never in a hook, no live call. Brief: `357-BRIEF.md`.
**Goal note:** superseded by `357-SPEC.md` (round 2): no runtime ledger; a labeled replay corpus plus harness gives 0 false blocks and 0 new missed forks through a minimal deterministic fix, Jev labels sanitized fixtures at dev time only, and Larry's gate prose shrinks only after that bar is met.
**Requirements**: GATE357-01..09 (minted at plan time 2026-09-23; registered in `.planning/REQUIREMENTS.md`)
**Depends on:** Phase 353 (ledger builder pattern). Sequenced after Phase 354 execution to avoid concurrent edits (execution HELD until 354-16 closes, D-15); shares one Jev client with 354-17 and 356.
**Plans:** 10 plans

Plans:

**Wave 1**

- [ ] 357-01-PLAN.md -- GATE357-01, -08: 354 gate, pre-phase anchor, corpus loader (238 read in place), empty-entries source files, loader test, run-all-357.sh

**Wave 2** *(depends on 357-01)*

- [ ] 357-02-PLAN.md -- GATE357-02, -06: replay harness (CLI + MCP, hermetic, --code-root pre-phase, baseline, exit semantics) and its test
- [ ] 357-03-PLAN.md -- GATE357-03: card_fire_replay profile on the shared Jev client (356 exact_state_v1 schema, import-if-present) and the three Noul policies

**Wave 3**

- [ ] 357-04-PLAN.md -- GATE357-03: dev-time Jev labeler (refuses dogfood, keyless exit 0), refusal test, HOOKS_BANNED_LEDGER_SCRIPTS entry
- [ ] 357-05-PLAN.md -- GATE357-01, -02: authored debug-case entries (10 RCAs, carve-outs, harness cases) and the two sanitized live 2026-09-23 entries (pre-phase FALSE_BLOCK proven)
- [ ] 357-06-PLAN.md -- GATE357-09, -01: local-only dogfood extractor (R-D snapshot), verdict-preserving sanitization, >= 20 dogfood entries, review sheet

**Wave 4**

- [ ] 357-07-PLAN.md -- GATE357-04, -05: D-07 'harness' source class with the R-A carve-out, D-08a F.1 dial chrome strip with a renderer drift test

**Wave 5** *(non-autonomous)*

- [ ] 357-08-PLAN.md -- GATE357-09, -03, -04: Jev label run, the single navigator checkpoint (dogfood labels, R-C 09:20 case, Jev disagreements), rulings applied

**Wave 6**

- [ ] 357-09-PLAN.md -- GATE357-02, -04, -05, -06, -08: pre-phase baseline, 0/0 bar with CLI/MCP parity on HEAD, run-all-238 standing leg, reverted-fix mutation leg

**Wave 7**

- [ ] 357-10-PLAN.md -- GATE357-07 plus close-out: metric-gated Larry prose shrink on the two card spans (or recorded skip), manifest regen, requirement closure, D-17 dual filing, R-C follow-on

### Phase 358: Rome: B1 checking record and B2 frame provenance, user-visible

**Goal:** Make the NATO Defense College slide claims (A1 "which direction / can I turn around", A2 "stores what each claim was checked against - on the claim, visible months later, countable across a body of work") TRUE in the normal user flow by 13 October 2026, or keep them off the slides. HARD go/no-go on 6 October 2026: each move is judged on its own acceptance test; a failed move stays off the deck and the pre-written fallback wording is used. B1 (checking record): an officer records on a claim what it was checked against, the rung (from the paper author's verification hierarchy, The Orientation Problem; exact rung list pending from him), method (read/compare/observe/test/ask) and result, without a developer; the record is readable when the claim is reopened in a later session; the room shows counts of checked / disputed / inconclusive / unchecked across all claims with unchecked always shown; a count is never a score and a checked claim stays proposed until a person confirms it. B2 (frame provenance): the room shows where its governing question came from (chosen / tasking / prompt / inherited); changing the question keeps the old one visible as a history; before an answer to a changed question appears, the user is asked what the old question got wrong; with an account the change is filed as refines, without one as relocates, neither presented as better. Existing substrate: lib/core/navigation/verification.cjs, lib/mcp/tools/claim-verify.cjs, lib/core/navigation/typed-frame.cjs; design: docs/2026-09-23-B1-B2-IMPLEMENTATION-RESEARCH.md, docs/FRAME-PROVENANCE-PRODUCT-WORKUP.md; acceptance tests + fallback wording as shown to the paper author: https://mindrian-explainer-gate.vercel.app/nato.html. Tri-Polar: must work on CLI and via MCP on Desktop/Cowork (officers drive hands-on). Canon Part 8: rung/origin are local enums; free-form notes stay artifacts referenced by handle; nothing crosses to Theo. Build order: B1 first (smaller, stronger slide), then B2 origin+history, then the pre-answer pause (riskiest: spans every answer producer).
**Requirements**: B1-01..B1-07, B2-01..B2-10 (locked acceptance tests in 358-CONTEXT.md; B2 ids from 358-B2-RESEARCH.md)
**Depends on:** Phase 354 plan 354-02 (gate subject promotion, shipped) for claim/gate surfaces; runs IN PARALLEL with 354-357 (coordinate on lib/mcp/tools/gate.cjs with the 354 session); deadline-driven, not sequential after 357
**Plans:** 11/11 plans complete (verification: human_needed - live Desktop/Cowork probes + Theo resync check pending release, navigator-approved 2026-09-24)

Plans:

- [x] 358-01-PLAN.md -- B1 rung constant, sticky disputed, claim view and room counts
- [x] 358-02-PLAN.md -- re-file carry-forward fix, Claude Desktop write-enabled host tier
- [x] 358-03-PLAN.md -- /mos:room checks, claim and check (CLI checking record)
- [x] 358-04-PLAN.md -- claim_verify with rung, claim_read with room counts (MCP)
- [x] 358-05-PLAN.md -- B1 registry regeneration and baseline close-out
- [x] 358-06-PLAN.md -- B1 6 October go/no-go runbook (probes pending release)
- [x] 358-07-PLAN.md -- B2 frame substrate hardening + the one governing-question write door + F.1 card
- [x] 358-08-PLAN.md -- /mos:room question CLI + Larry routing section + routing spec test
- [x] 358-09-PLAN.md -- question_read / question_set MCP tools + surfaces and persistence tests
- [x] 358-10-PLAN.md -- B2 registry regeneration, Theo teaching line, test-270/276 re-baseline
- [x] 358-11-PLAN.md -- B2 6 October go/no-go runbook (F.1 ruled; probes + Theo check pending release)

### Phase 359: Missed-fork detection: Larry poses a genuine decision in prose and no card fires (CLI), measured on the 357 replay corpus

**Goal:** When Larry poses a genuine decision in prose ("research first, or build the plan?") with no numbered options, no ASCII box and no hook-reached registry gate, `scripts/check-card-fire.cjs` has no signal and no card fires. SPEC 357 names this class out of scope (known_miss, intern-w1). Measure it first: count missed forks in the 357 replay corpus and the navigator-labeled dogfood set. Then pick a deterministic fix. Leading candidate: Larry emits a structured, machine-readable choice trailer that the Stop hook can check, instead of the hook guessing from text. Part 8 and the 2026-09-17 rulings still hold: no runtime Jev, no user text to Jev. Jev may label synthetic fixtures at dev time (the 357 teacher/student pattern).
**Goal note:** superseded by `359-SPEC.md` and the navigator rulings N-1..N-6 in `359-CONTEXT.md`: the hook never guesses a fork from free text. Larry declares a prose fork himself on his last line, `Your call: A | B | What if C` (visible; 2 or 3 practical options, then one relevant, radical What-if moonshot), and the Stop hook and the MCP `stop_gate_check` read only that line. Measured three ways: 0 verdict changes on the 357 corpus, 100% declared-variant catch with 0 control false blocks, and a navigator-gated Sonnet 5 forward run (USD 0.40 per run, USD 60 total) that must cut forward missed forks by at least half above a vacuity floor, or the R8 prose is reverted and a follow-on opens.
**Requirements**: FORK359-01..10 (minted at plan time 2026-09-23; registered in `.planning/REQUIREMENTS.md`; one per SPEC R1-R10)
**Depends on:** Phase 357 (replay corpus, harness, labeler and card_fire_replay profile, the D-06 dogfood labels, the 357-10 prose shrink); execution HALTS at 359-01 until every 357 SUMMARY (01-10) is on main with R4 MET (D-17)
**Plans:** 12/12 plans complete

Plans:

**Wave 1**

- [x] 359-01-PLAN.md -- FORK359-03, -05: 357 completeness gate and shipped-contract capture, pre-359 anchor and verdict snapshot, the inertness gate, the N-3 declaration parser, normalizeOptionLabel export

**Wave 2** *(depends on 359-01)*

- [x] 359-02-PLAN.md -- FORK359-01: synthetic prose-fork and control fixture (15/15, N-3 labels), dogfood fork-label overlay and review sheet, opt-in synthetic-359 loader source, labeler source
- [x] 359-03-PLAN.md -- FORK359-04, -05, -07: declared arm in classifyCardFire, this-turn declaration source, decl retry key, R5 tripwires, MCP card from declared labels and per-fork dedup
- [x] 359-04-PLAN.md -- FORK359-09, -01: fork359_moonshot Score policies and egress profile, dev-only moonshot scorer (synthetic text only)
- [x] 359-05-PLAN.md -- FORK359-09: authored forward scenarios, deny-all permission probe, dev-only forward harness proven offline

**Wave 3**

- [x] 359-06-PLAN.md -- FORK359-01, -09: dev-time is_fork labels and moonshot scores, the single navigator checkpoint (dogfood labels, Jev disagreements, I-1 and I-2 interpretations) *(non-autonomous)*
- [x] 359-07-PLAN.md -- FORK359-02, -05, -06, -07: replay fork359 metrics, declared variants, MCP payload parity, git:<sha> code root, write-359 baseline mode, replay test

**Wave 4**

- [x] 359-08-PLAN.md -- FORK359-02, -05, -06, -10: baseline-359 from the pre-359 commit, M1/M2 mutation legs, dev-only tripwire, run-all-359 and run-all-238 legs, VALIDATION sign-off

**Wave 5**

- [x] 359-09-PLAN.md -- FORK359-08: R8 declaration rule on the two Larry spans, the doctrine and the MCP instructions (400 B net), prose-budget test, manifest regen, one revertible commit

**Wave 6**

- [x] 359-10-PLAN.md -- FORK359-09: navigator-gated smoke run, A1-A9 verification, probe or text mode, measured cost projection *(non-autonomous)*

**Wave 7**

- [x] 359-11-PLAN.md -- FORK359-09, -08: navigator-gated forward batch, floor-guarded verdict, falsification branch (revert R8, open follow-on), forward moonshot scores *(non-autonomous)*

**Wave 8**

- [x] 359-12-PLAN.md -- FORK359-01..10: requirement closure with proof, VALIDATION approval, dual research filing, residuals

**Outcome:** CLOSED 2026-10-28, REOPENED and re-closed 2026-10-29 with R9 PASS after the navigator reversed the decline. R2 pre-change missed forks 17 of 17 prose forks (baseline-359.json). R5 inertness 0 class changes. R6 declared catch rate 1 with 0 control false blocks. R7 parity 0 mismatches. R8 shipped at net +333 B (656cd8a34) and stays. R9: pre missed 16 of 36, post missed 6 of 36 (floor 8), control declared blocks 0, 144 rows all ok, USD 31.999 all in with the smoke (cap USD 80); 4 forward declarations Jev-scored (relevance mean 3.53, radical 2.45). Caveats: measured tree has the strict parser (N-7 tolerance not in it, now a separate quick), declarations were 4 of 36 and most gain is more cards, `hook_live_proof` false. FORK359-09 ticked. No follow-on phase. Record: `359-11-SUMMARY.md` addendum, `359-12-SUMMARY.md` addendum.

### Phase 360: Room-bind picker fires on harness turns: UserPromptSubmit F.8 gate re-injected on agent-message / cross-session / task-notification records

**Goal:** The UserPromptSubmit room-bind picker (F.8) is re-injected on turns whose triggering record is a harness message: a subagent hand-back or cross-session peer message (`isMeta: true`), or a task-notification (`origin.kind: task-notification`). Observed all through session 56924067 on 2026-09-23. 357-RESEARCH Finding 3 shows it was the upstream minter of that day's anchor false block: the picker minted a fresh F.8 gate on a hand-back turn, and the Stop hook then force-blocked it. Fix: the bind prompt fires only on a human-originated turn. Reuse 357's `harness` source classifier with the R-A carve-out; do not build a second classifier. Scope is the session-start / UserPromptSubmit hook path only.
**Goal note:** navigator rulings N-1 and N-2 (2026-09-23, `360-CONTEXT.md`) fold two picker-policy fixes into this phase: an unbound session gets no picker when the hook stdin cwd resolves outside the rooms home (SPEC Amendment R10), and a "dev repo / no room" answer is remembered for the session in the existing binding store (SPEC Amendment R11). Research ruling: the UserPromptSubmit stdin carries no origin or isMeta, so the harness verdict is lead-only (CONTEXT D-04 transcript read superseded by RESEARCH Finding 4).
**Requirements**: BIND360-01..11 (minted at plan time 2026-09-23; registered in `.planning/REQUIREMENTS.md`; BIND360-10 and BIND360-11 from N-1 / N-2)
**Depends on:** Phase 357 (the `harness` source class and HARNESS_LEADS in lib/hmi/turn-text.cjs from 357-07, and `tests/run-all-357.sh` plus the replay baseline from 357-01/-02/-05/-09); execution HALTS at 360-01 until they are on main (D-19)
**Plans:** 8 plans

Plans:

**Wave 1**

- [ ] 360-01-PLAN.md -- BIND360-03, -09: 357 dependency HALT gate, A1 re-check, PLAN_BASE and census (pre-phase.json), R3/MCP/wider suite baseline, run-all-360.sh written once

**Wave 2** *(depends on 360-01)*

- [ ] 360-02-PLAN.md -- BIND360-04, -08, -09: sanitized UPS harness fixtures (cases.json), shared spawn kit, R4/R8/R9 tripwire scoped to 360 commits
- [ ] 360-03-PLAN.md -- BIND360-05, -07, -10: lead unit legs and the local-only snapshot replay (layer h: 33 -> 0 / 2 -> 2; layer c: dev-repo anchor session 0 human pickers)

**Wave 3**

- [ ] 360-04-PLAN.md -- BIND360-01, -02, -03, -06: harness picker spawn legs (suppression with no side writes, consumer spy, PLAN_BASE byte identity, fault stubs), RED until 360-07
- [ ] 360-05-PLAN.md -- BIND360-10, -11, -06: cwd rule and no-room session-memory legs plus policy fault stub, RED until 360-07
- [ ] 360-06-PLAN.md -- BIND360-04, -05, -07: HARNESS_LEADS gains the two queued-peer tags and the 37-char peer stem, classifyUserPromptText entry point, 357 replay per-entry unchanged, R4 one-definition closure

**Wave 4**

- [ ] 360-07-PLAN.md -- BIND360-01..04, -06, -10, -11: intent-classifier harness guard and consumer guard (D-06..D-08), picker-policy module (cwd realpath rule, no-room memory) and its early guard

**Wave 5**

- [ ] 360-08-PLAN.md -- BIND360-01..11: full evidence run, requirement closure with proof, VALIDATION sign-off, dual research filing, follow-on record

### Phase 361: Dominant-design research mode -- /mos:dominant-designs gains an evidence deep dive backed by a parallel dominant-design-researcher agent

**Scope (as added 2026-09-23, navigator ruling: upgrade the existing command, no duplicate):** /mos:dominant-designs gains a research deep dive backed by a new parallel dominant-design-researcher agent (one evidence question per invocation, structured JSON, every claim sourced or absent): variant census, convergence signals, S-curve limits, discontinuity signals; the quick pass stays conversational. Framework structure from Theo (Dominant Design Framework: framework_step, framework_techniques from Theo Phase 20; case_story from Theo Phase 20.1), evidence from Tavily; Part 8 known-shape entries for every Theo call (separate entries in lib/core/part8-egress-guard.cjs, not editing Phase 355's find_connections entry); filing via fileEvidenceWithReadback with provenance; registry row updated (web_scope, agent) and theo-resync fired. PM: jsagi-ec session.
**Goal:** In `/mos:dominant-designs`, the deep dive can open with a navigator-gated, sourced research pass: Larry composes four audited evidence-lane queries (variant census, convergence signals, S-curve limits, discontinuity signals), nothing is searched until the navigator approves them, up to four read-only dominant-design-researcher agents return claim rows that are each sourced or dropped, the lanes are filed with provenance through fileEvidenceWithReadback only after the navigator says yes, and Larry runs the six Utterback-Abernathy phases on top citing row ids, with the framework structure read from Theo by generic handle when served and from the local reference otherwise. The quick pass stays byte-identical to today.
**Requirements**: DDR361-01..DDR361-13 (minted by 361-01 in `.planning/REQUIREMENTS.md`)
**Depends on:** Phase 360 (numbering only); Theo Phase 20 (framework_step / framework_techniques live); Theo Phase 20.1 for case_story (optional at first ship)
**Plans:** 10 plans (8 in 5 waves, plus 2 UAT gap-closure plans in 2 waves)
**Progress:** 10/10 plans executed (361-01..08 done 2026-09-23; UAT 2026-09-29 8/8 passed, gap-closure 361-09/10 done 2026-09-29; 361-VERIFICATION.md passed 11/11, f93349b6a). **Phase status: CLOSED 2026-09-29.** All 13 DDR361-01..13 requirement rows closed with measured proof in `.planning/REQUIREMENTS.md`; `bash tests/run-all-361.sh` green (PASSED=27, 2 pre-existing peer failures unowned); navigator ratified the dominant-designs Task grant (D-11); carry-forwards recorded in `docs/OPEN-HANDOFFS.md` and `361-08-SUMMARY.md`. **Reopened 2026-09-29 for UAT gap closure** (`361-UAT.md`, 2 gaps): 361-09 and 361-10 planned.

Plans:

**Wave 1**

- [x] 361-01-PLAN.md -- DDR361 family minted (13 rows); pre-phase baseline fixture (base sha, registry hash, quick-pass text, find_connections slice) plus its test; `tests/run-all-361.sh` written once

**Wave 2** *(parallel, disjoint files)*

- [x] 361-02-PLAN.md -- Part 8: three separate known-shape arms (framework_step, framework_techniques, case_story) after recommend_chain, canonical-handle helper, find_connections provably untouched, read-only Theo parity test (D-10, D-14, D-15)
- [x] 361-03-PLAN.md -- pure `lane-queries.cjs` (four audited lane queries, edit re-audit) and `evidence-pack.cjs` (D-06 validator, D-13 tiers, lane artifact renderer, per-URL filing params)
- [x] 361-04-PLAN.md -- `agents/dominant-design-researcher.md`, read-only by a host-enforced `tools:` list mirrored in `allowed-tools:` (D-17), connector-excluded; born-wired ledgers regenerated
- [x] 361-05-PLAN.md -- `theo-structure.cjs` (generic handle only; Theo when it has steps, reference otherwise, reason named, D-09/D-16) plus the Research mode note in the reference (Tri-Polar)

**Wave 3**

- [x] 361-06-PLAN.md -- `scripts/dominant-design-research.cjs` CLI (compose-queries, audit-query, theo-structure, validate-lane, file-pack with EvidenceClaim readback and a 4-zone report)

**Wave 4**

- [x] 361-07-PLAN.md -- the command upgrade: quick pass byte-preserved, unattended runs take the quick pass (D-12), query gate before any dispatch, parallel lane fan-out, validation, six phases citing rows, file only on approval; `web_scope: white`, Task plus a pending grant row, teaching line (D-11); every registry and ledger regenerated, registry hash moved

**Wave 5** *(not autonomous)*

- [x] 361-08-PLAN.md -- live Theo probe with the generic handle only, full gates, navigator checkpoint:decision ratifying the Task grant, DDR361 rows closed, carry-forwards (theo-resync at next release, 356 ledger rescore, D-17 fetcher quick task, D-15 case_story recheck)

**Gap closure (UAT 2026-09-29)**

- [x] 361-09-PLAN.md -- (wave 1) Part 8 case_story arm matches Theo 20.1-04's exactly-one-of {case_name | framework_name} (framework_name canonical, case_name free label), retired {framework} key and both-keys shape not allowed; Theo parity Leg 4a-4d pins keys, optionality, handle schema and exactly-one-of (D-10, D-14, D-15 resolved)
- [x] 361-10-PLAN.md -- (wave 2) theo-structure calls case_story by framework_name and reports no_case_in_canon honestly (D-09); SENS-09 command-contract pin per quick-260923-u8v; DDR361-09/10 amended; full 361 suite PASSED=26 FAILED=3 (three pre-existing non-361 legs)

### Phase 362: Card gate: text-dependent relevance false block (R-C follow-on from Phase 357, dogfood entry dogfood-0f86dd63-092046)

**Goal:** Close the one known_false_block Phase 357 left open (replay entry dogfood-0f86dd63-092046: a single overlapping token on a human continuity turn false-blocked the card). Replay it on post-359 code first; if still false-blocking, fix with structured signals only (turn metadata, token provenance, 359 declared options; no text understanding, no Jev in hooks), else record residual known_false_block with evidence. 357 false_blocks = 0 bar holds. Context: `362-CONTEXT.md`.
**Execution gate:** D-01 amended (navigator ruling 2026-09-29): no wait on Phase 359 plans 07-10; 362-01 Task 1 requires `lib/core/gate-relevance.cjs`, `scripts/check-card-fire.cjs` and `tests/test-359-inertness.cjs` to carry no uncommitted peer edits, and the 359 owner session is messaged before `tests/test-359-inertness.cjs` is edited.
**Requirements**: CARD362-01..CARD362-06 (minted at plan time in `.planning/REQUIREMENTS.md`, 2026-09-29)
**Depends on:** Phase 361
**Progress:** 3/3 plans executed 2026-09-29. OUTCOME: residual-known-false-block (362-REPLAY: STILL_FALSE_BLOCKS on post-359 code; 362-SIGNALS: SIGNAL NONE over 24 structured variants, each clearing variant silences real forks); run-all-362 PASS=20 FAIL=0 SKIP=3; 362-VERIFICATION.md passed 14/14 (b00b1d803). **Phase status: CLOSED 2026-09-29.**
**Plans:** 3 plans in 3 waves (execution gated by the 362-01 Task 1 clean-tree check, D-01 amended)

Plans:

**Wave 1**

- [x] 362-01-PLAN.md -- D-01 amended clean-tree gate (gate-relevance.cjs, check-card-fire.cjs and test-359-inertness.cjs carry no uncommitted peer edits, HEAD recorded; else BLOCKED with zero writes), then the D-02 post-359 replay of dogfood-0f86dd63-092046 on both surfaces, verdict in 362-REPLAY.md

**Wave 2**

- [x] 362-02-PLAN.md -- only on STILL_FALSE_BLOCKS: pre-362 snapshot, dev-only measurement of the D-03 structured signals (continuity metadata, reach timing and consumption, token provenance, 359 declared options) against the corpus and its 12 anti-vacuity fires, SIGNAL verdict in 362-SIGNALS.md, then the RED-first disposition (mutation-proven signal with the flip ratified in 359 inertness, or residual known_false_block per D-04)

**Wave 3**

- [x] 362-03-PLAN.md -- tests/run-all-362.sh standing gate (357 bar, 357 and 359 mutation legs, 359 inertness, anti-vacuity, CIRS, em-dash guard), CARD362 rows closed with proof, outcome recorded (resolved-by-359, fixed-by-signal or residual), research trail filed in both homes

### Phase 363: Deep Research Planner - quick and deep research runs, built on the MCP intelligence services (promotes SEED-097)

**Navigator intent (2026-09-29, governing frame, verbatim):** "the initial intent of it was building it as a deep research planner. deep and quick runs." SEED-097's "research designer" framing (approval mode, MOS-CANVAS perspectives) is subordinate to this: it feeds the planner, it does not replace it.
**Goal:** A deep research planner. It reads the room's own signals, decides that the room must reach outside itself, and PLANS the research: which question, which lens, which sources and what queries, in what sequence. It then runs that plan in one of two modes. A **quick run** is a single bounded pass: one question, a small query family, one corpus, a fast answer with sourced evidence. A **deep run** is a multi-step plan: decompose the question, fan out across lenses and corpora, iterate on what comes back, run counterevidence, and synthesize a report. Both modes return hash-anchored evidence to the card or section that started them, and both route through the Part 8 guard (no room content to Brain). This is the MCP intelligence layer from the original Phase 355 ask (the April 2025 "Algorithmic Generation of Solutions" deck plus the algorithm-incorporation devpkg), which 355 and 355.1 narrowed to room-local groundwork. SEED-097's proving slice (Whitespace + OpenAlex on a two-section room cohort: is a gap missing from the literature or only from the room) becomes the first acceptance case, run in both modes. A Theo companion phase runs alongside Theo SEED-015. Brief: `.planning/seeds/SEED-097-deep-research-designer-breakthrough-opportunities.md`.
**Requirements**: DRP363-01..DRP363-20 (minted at plan time in `.planning/REQUIREMENTS.md`, 2026-09-29; D-00..D-19 in `363-CONTEXT.md`)
**Depends on:** Phase 355.1 (released in v2.0.0-beta.51). Feeds SEED-098 (Scientific Roadmapping) through its Theo-side authoring requirement.
**Reuse check (Canon Part 7), first thing in discuss:** the existing surfaces that already reach outward - `/mos:research`, the `mos:research` agent, `/mos:dominant-designs` research mode (Phase 361), `/mos:find-analogies --external`, `/mos:diffusion` (the dual-use diffusion lens, D-19), `rs-query-matrix.cjs`, `eureka/online-pattern-query.cjs`, the OpenAlex adapter. The planner orchestrates them; it does not become a second research stack.
**Open discuss decisions:** (1) what separates a quick run from a deep run (depth, breadth, budget, iteration count, who triggers it); (2) approval mode per run type - e.g. quick may run under a standing audited policy while deep needs a reviewed plan, or both need exact-string approval; (3) where the plan lives and whether the navigator can edit it before a deep run starts; (4) SEED-097 open decision 6 (Roadmapping direction and well-defined coverage).
**Plans:** 22/22 plans executed

Plans:

**Wave 1** *(foundations and the D-16 blockers)*

- [x] 363-01-PLAN.md -- pre-phase baseline fixture and test, tests/run-all-363.sh written once (run_if / run_known / no-new-dependency / em-dash legs), 363-D06-RUBRIC.md, Semantic Scholar ungated-egress follow-on RCA
- [x] 363-02-PLAN.md -- two-section cohort fixture room (planted Part 8 marker, role and timing variants) and the routed OpenAlex replay with 429/500/timeout/network sentinels
- [x] 363-03-PLAN.md -- D-16: OpenAlex failures never empty_valid; Bearer API key, meta.count and budget headers, quoted phrases unchanged, retraction flag
- [x] 363-04-PLAN.md -- D-16: the research cache stores counts and budget meta; fetchSourceCached exported; versioned openalex-v2 namespace

**Wave 2** *(engine core, parallel, disjoint files under lib/core/research-planner/)*

- [x] 363-05-PLAN.md -- the Plan object (perspective plus Minto pyramid), RunResult, planHash, capped edits, F.6 Plan Review card; folder CONTEXT.md with reuse inventory, attribution and the SEED-098 reuse contract
- [x] 363-06-PLAN.md -- six planner templates (map-unknowns, root-cause, think-hats, whitespace, diffusion, scientific-roadmapping) and the pyramid over issue-tree: D-00 gate, coverage, MECE, Logic Trees steps, roll-up, opportunity candidates
- [x] 363-07-PLAN.md -- the research-perspective builder (D-18): Scientific Roadmapping engine, physics vs assumed limiters, unlock ranking, ratchet, describeEngine for SEED-098
- [x] 363-08-PLAN.md -- audited query-family composer: whitespace-gap, concept-evidence, causal-link, constraint-interrogation, diffusion
- [x] 363-09-PLAN.md -- research grants with two lifetimes, every re-ask reason incl. first new term, append-only audit ledger, D-11 floor rows
- [x] 363-10-PLAN.md -- research-shape ledger from the graph (Neo4j or guarded Theo snapshot, IP-capped), scientific detection, planners by relevance, next framework, diffusion lens selection
- [x] 363-11-PLAN.md -- quote-first, hash-anchored evidence rows over the 361 validator; deterministic term rows

**Wave 3** *(run engine and filing)*

- [x] 363-12-PLAN.md -- quick research run with a code-computed verdict, evidence card, one escalation offer; budget floors disclosed
- [x] 363-13-PLAN.md -- deep research run controller: lanes, halving, F.3 extend card, mandatory counterevidence, typed stops, constraint interrogation, synthesis as the updated perspective and pyramid
- [x] 363-14-PLAN.md -- filing only on the F.8 yes: research/ run home, open questions, proposed evidence, SUPPORTS/CONTRADICTS, limiter claims, opportunities, REASONING roll-up

**Wave 4**

- [x] 363-15-PLAN.md -- planner facade (one plan-assembly path for every door) and the JSON-only research-planner CLI

**Wave 5**

- [x] 363-16-PLAN.md -- room-started quick research runs under a standing grant inside the 355.1 ambient child
- [x] 363-17-PLAN.md -- research_run MCP tool for Desktop and Cowork (gates, persisted grants, honest deep degrade), registries and tool budget re-baselined

**Wave 6**

- [x] 363-18-PLAN.md -- /mos:research becomes the one runner: Form B hitl_stages F.6/F.3/F.0/F.8, research-lane-analyst agent, scientific perspective door, D-05 amendments in research.md, scout.md, scheduled-tasks.md

**Wave 7**

- [x] 363-19-PLAN.md -- five commands become research planners (map-unknowns, root-cause, think-hats, diffusion, whitespace research ZONE_ID), existing flows byte-preserved

**Wave 8**

- [x] 363-20-PLAN.md -- D-06 acceptance: Whitespace plus OpenAlex slice in both modes, D-19 lens fixture, Part 8 sweep, opt-in live smoke, measured floors
- [x] 363-21-PLAN.md -- D-06 human check: navigator scores a map-unknowns research plan against the written rubric (checkpoint)

**Wave 9**

- [x] 363-22-PLAN.md -- phase close: DRP363 rows with proof, canon map, handoff, SEED-098 reuse pointer, follow-ons, research trail filed in both homes after routing approval (checkpoint)

### Phase 363.1: beta.51 scaffold-as-content bug cluster: Eureka filter, worktree isolation, stage inflation, template MINTO health (INSERTED)

**Goal:** Fix the beta.51 test-session defects whose common root is the system counting its own scaffold as content (source: `/mnt/c/Users/jsagi/mindrian-beta51-bug-report-2026-09-29.md`, a copy lives in this phase dir as `363.1-BUG-REPORT.md`). Scope: (#1, P0) the Eureka candidate filter must exclude scaffold/structural nodes before scoring (`*/CONTEXT.md`, `MINTO.md`, `ROOM.md`, unmodified seeded `FEYNMAN.md`, `memory_artifact:*`, classifier-bucket domain nodes `unknown|freeform_unmatched|empty_payload|move_set`, low-IDF generic entities); today 0 of 25 ranked rows in both test rooms pair real artifacts. (#2, P0) `isolation: worktree` on `agents/framework-runner.md`, `research.md` and `opportunity-scanner.md` hard-fails outside git, so `/mos:reason` breaks in every non-git room. (#3) The Eureka tail classifier is degenerate (one distinct attention/growth value; `growth_proxy` labels disagree). (#4) The Opportunity Statement template substitutes a file path into 4 prose slots, produces a 'the a' collision, and renders the composite score against D-29. (#5) compute-state counts scaffold files as entries, which inflates `venture_stage`. (#7) Template governing thoughts ('<Section> synthesizes N artifacts') score as health 'check'. Out of scope: the room-lookup quicks (#6, #9, #11, #13) and the parked items (#8, #10, #12, #14-#20).
**Requirements**: TBD
**Depends on:** Phase 363
**Plans:** 7/7 plans executed

Plans:

- [x] 363.1-01-PLAN.md -- shared scaffold predicate (library plus bash CLI), room-birth FEYNMAN seed registered as a template, phase baseline and aggregator
- [x] 363.1-02-PLAN.md -- worktree isolation removal (/mos:reason outside git) and the eureka start/status race
- [x] 363.1-03-PLAN.md -- restore the Eureka regression suites (R17-02 epistemic_type fixture drift)
- [x] 363.1-04-PLAN.md -- compute-state entry counts and venture stage, MINTO template health
- [x] 363.1-05-PLAN.md -- Eureka structural-node exclusion before pairing (D-03)
- [x] 363.1-06-PLAN.md -- tail classifier and Opportunity Statement prose
- [x] 363.1-07-PLAN.md -- end-to-end proof: D-10 regressions and beta.51 replay on room copies

### Phase 364: Scientific Roadmapping command /mos:scientific-roadmap (SEED-098, reuses Phase 363 research-planner engine)

**Goal:** Ship /mos:scientific-roadmap (SEED-098): a constraint-first command rooted in the room problem-type classification, entered from the researcher starting point or a hypothesis, with a systems-thinking pass before path enumeration, walking Theo framework_step content only, turning ranked bottlenecks into falsifiable hypotheses and handing them to /mos:research on the Phase 363 engine (D-18, no second engine). Planning input: 364-INPUT.md (SEED-106 inputs added 2026-10-02, section "SEED-106 inputs": Theo answers science questions with business-terminated chains; the graph has no scientific-method content; 109 of 460 frameworks carry a problem type and 5 a watcher, re-measured live 2026-10-02 through `theo_health`, so a thin `recommend_chain` must say "uncovered" rather than read as a fit verdict).
**Requirements**: SRM364-01..23 (01..21 minted by 364-01, 22..23 by 364-14)
**Depends on:** Phase 363
**Plans:** 14/14 plans complete

Plans:

- [x] 364-01-PLAN.md -- mint SRM364 rows, run-all-364 aggregator with every leg named (wave 1)
- [x] 364-02-PLAN.md -- canon snapshot refresh with the navigator reviewing the name diff, RED-first snapshot leg (wave 1, checkpoint)
- [x] 364-03-PLAN.md -- Theo step reader with honest refusal, membership-only coverage, not_scored to not_ready, Theo fixtures and fake brain (wave 1)
- [x] 364-04-PLAN.md -- read-only entry check and mid-journey entry resolver, entry-room fixtures (wave 1)
- [x] 364-05-PLAN.md -- door stage machine (systems pass before paths and limiters), question set on the 363 template, Stage B hypotheses, rubric (wave 2)
- [x] 364-06-PLAN.md -- research-plan/PLAN.md filed only on an approved F.8 selection (wave 3)
- [x] 364-07-PLAN.md -- /mos:scientific-roadmap emitted through /mos:new-surface, born wired, registries and curated chains (wave 2)
- [x] 364-08-PLAN.md -- Tri-Polar: methodology MCP enum and handler (65 to 66 pins), ignite Researcher and Door 3 offer (wave 3)
- [x] 364-14-PLAN.md -- compose with Phases 355/355.1: stamped eureka finding enters at Constraint Interrogation with its stamp verbatim, eureka handoff names /mos:scientific-roadmap (wave 4, gap)
- [x] 364-09-PLAN.md -- CLI door, end-to-end refusal and walk, Part 8 planted-marker sweep, opt-in live smoke (wave 5)
- [x] 364-10-PLAN.md -- Theo notify doc, OPEN-HANDOFFS row, research-planner folder-contract rows (wave 4)
- [x] 364-11-PLAN.md -- phase gate measured, live smoke with navigator approval, SRM364-01..19 closed, canon-map rows, follow-ons (wave 6, checkpoint)
- [x] 364-12-PLAN.md -- research trail in both homes, Theo and peer messages, SRM364-20/21, Phase 364 STATE and ROADMAP lines (wave 7, checkpoint)
- [x] 364-13-PLAN.md -- CHANGELOG bullet, after 369 lands and jsagi-be is messaged first (wave 8, checkpoint)

### Phase 365: Verification rung earned not asserted (B2 gate floor, B3 unattended-step constraints, edge-derived rung)

**Goal:** Make a claim's verification rung earned, not asserted. Record today's failures first (the byte, one-week and floor acceptance tests plus the five property falsification tests), then ship B2 (rung shown in words at the approval gate; a room rung floor lands below-floor approvals at needs_evidence), B3 (a room constraints artifact read before any unattended step; halts recorded), and, once the paper author ratifies the ladder, a rung derived from the claim's edges (url + retrieved_at for 3+, locator for 4+, a person node for 5) instead of the self-declared rung shipped in Phase 358. Planning input: 365-INPUT.md.
**Requirements**: V365-01..V365-18 (minted at plan time, 365-01)
**Depends on:** Phase 358 (shipped B1 checking record + frame provenance); rung derivation blocked on ladder ratification (moved to Phase 365.1, D-25)
**Plans:** 17 plans

Plans:

- [x] 365-01-PLAN.md -- mint V365 rows, ladder data plus D-25 fence, run-all-365 aggregator and regression base (wave 1)
- [x] 365-02-PLAN.md -- byte, one-week and floor acceptance tests red at base, red list, pre-phase pin (wave 1)
- [x] 365-03-PLAN.md -- falsification characterization tests and 365-BASELINE.md with the manual two-navigators protocol (wave 1)
- [x] 365-04-PLAN.md -- one standing reader, provisional words map, floor reader and why-line composer (wave 2)
- [x] 365-05-PLAN.md -- D-20 audit, navigator checkpoint, needs_evidence->confirmed and holdForEvidence (wave 3, checkpoint)
- [x] 365-06-PLAN.md -- gate card carries a notice and approve relabel on all three rungs (wave 2)
- [x] 365-07-PLAN.md -- room never-do list core: fail-shut reader, matcher, trips, proposals, approval-trail writer (wave 2)
- [x] 365-08-PLAN.md -- floor enforced at gate_answer, one composer for gate_render and meeting cards, four suites updated (wave 4)
- [x] 365-09-PLAN.md -- chain_run halts at room-named steps after the irreversible check; Shape F card shows why (wave 3)
- [x] 365-10-PLAN.md -- ambient research halts before any request; halted_constraint pending card; proposals (wave 3)
- [x] 365-11-PLAN.md -- weekly snapshots and the two Zone 3 verification signals; stall threshold in the floor ledger (wave 3)
- [x] 365-12-PLAN.md -- B5 standing words on room home, graph export and its node detail panel, unsupported findings and preflight gaps (wave 3)
- [x] 365-13-PLAN.md -- Reject and never do this proposal gate on MCP surfaces; halted_constraint cards rendered as gates (wave 4)
- [x] 365-14-PLAN.md -- CLI never-do door and research.md instructions with the declared F.1 stage (wave 4)
- [x] 365-15-PLAN.md -- pulled portrait: /mos:status --checks and claim_read rows in words (wave 5)
- [x] 365-16-PLAN.md -- open Phase 365.1, draft the ratification ask, full gate, close rows, follow-ons incl. Theo parity sync (wave 6)
- [x] 365-17-PLAN.md -- navigator routes the research trail and rules on the ask; file in both homes (wave 7, checkpoint)

### Phase 365.1: Edge-derived verification rung after ladder ratification (B1 derivation, B1a person node, B4, record migration)

**Goal:** Derive a claim's verification rung from its own edges (never from the filer), add the person node for rung 5, split the unsupported scan by kind of silence, and migrate Phase 358 records to the ratified ladder, all behind the paper author's ratification of the ladder. Planning input: 365.1-INPUT.md.
**Requirements**: TBD (minted at plan time)
**Depends on:** Phase 365; BLOCKED until the paper author ratifies the verification ladder (data/verification-ladder.json ratified: true)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 365.1 after ratification)

### Phase 366: Eureka becomes a perspective of the research planner; the MCP canvas tooling; one home for Claude model routing (promotes SEED-103)

**Navigator intent (2026-10-01, verbatim):** "eurika might be redundant. and the better approach is to do the mcp based mos:canvas layer properly with jev and research etc"; "the canvas can utilize the local graph and icm structure instead of embeddings"; "let's make sure we properly route the current claude models, maybe haiku wrong for what we want"; "we might need to reform the nodes in the local graph in rooms to play better with Theo's".
**Goal:** Retire Eureka as a standalone engine and finish the Eureka PERSPECTIVE inside the one research planner (Phase 363), with proper MCP tooling for every MOS-CANVAS perspective. Phase 355 measured today's engine at 43 of 96 useful (44.8%), direction right 16 of 96, Theo not asked for 80.2% of pairings, and 45 of 96 pairings already known to the navigator; the 2026-10-01 architecture review found the engine's cost is algorithmic (uncapped all-pairs, per-pair cohort re-sort, whole-room re-embeds) and its documented "ZERO network" claim false. The perspective ships recall from the local graph and the ICM structure (no embeddings), the room graph as the exclusion set, files as edit surfaces, Jev as the human-routed first-pass judge at the measured band, research and prose and filing through the planner, and one declared egress policy. Design: `.planning/REVIEWS/2026-10-01-eureka-v2-design.md` (ADRs E12-E16). Research trail: `rethinking-mindrianos/research/2026-10-01-eureka-rethink-perspective-and-mcp-canvas.md`.
**Already on branch `seed-103-eureka-perspective` (commit 00a6e5f85 plus the mcp-builder pass), to merge as this phase's first wave:** `lib/core/research-planner/perspectives/eureka-recall.cjs` and `eureka-judge.cjs`; the `eureka` question template and `eu.transfer` / `eu.known` lenses; MCP `research_run` ops `eureka_recall`, `eureka_candidates` (paginated), `eureka_judge`, with tool annotations; the CLI door `eureka-recall` / `eureka-judge`; the dev-time Jev first pass `scripts/eureka-jev-judge.cjs`; `lib/core/claude-routing.cjs` (every lib caller of api.anthropic.com routes through it; Opus default per role; a tripwire forbids other hardcoded ids); `tests/run-all-seed103.sh` green; `tests/fixtures/seed103-mcp-eval.xml`.
**Deliverables.** (1) Merge the branch and register its tests in the release gate. (2) The spike (design section 9): the three Phase 355 fixture rooms, the same blind-label protocol, the bar fixed before the run (useful rate above 44.8% with a Wilson interval that clears it, three repeats), arms Stage A only / Jev / Claude / Claude-then-Jev over the SAME candidates file, plus graph+lexical vs graph+lexical+vector recall. (3) The navigator's four rulings recorded: retire the standalone runner; runtime Jev under the planner's grant and audit ledger or dev-time only (D-44); the Haiku entity pre-step as a planner egress line or a separate producer; the gold labels. (4) One declared egress policy file read by the planner's audit ledger; `--offline` means none of it; `commands/eureka.md` rewritten so `/mos:eureka` is the quick-run alias and the stale "ZERO writes / ZERO network" wording is gone. (5) Theo readiness: room nodes carry canon Framework handles under the D-10 exact-match rule so `find_connections` can be asked; `canon_resolved` per run is the count to move (0 on the measured room). (6) MCP canvas tooling for the other perspectives (RS, HSI, whitespace) as planner ops with the same shape (recall file, judge file, paginated read, annotations, actionable refusals), replacing the reference-only stubs the tool router carries today. (7) Retire the standalone runner per the spike; the semantic index moves to `lib/core/semantic-index/` behind a reference-integrity gate (ADR-E12) as its own plan. Counter-metrics per Phase 343 on every stage; counts only (SEED-074).
**Requirements**: EPV366-01..EPV366-30 (minted at plan time in `.planning/REQUIREMENTS.md`, 2026-10-01; D-01..D-17 in `366-CONTEXT.md`)
**Depends on:** Phase 363 (the planner), Phase 355 (the measured record and fixture rooms). Feeds Phase 364 (the same engine) and SEED-101 (claims carry a section column). Consults icm-architect, mcp-builder and langtalks-graph-expert before any design assumption.
**Folded in 2026-10-02 as notes and deferred items only (no plan rows added, no PLAN files touched; the executing session routes them):** SEED-104 residuals on the whitespace composer: the room-only `ws:extraction_failure` check exact-matches a seven-word zone term and returned a false negative while the room already held that zone, and a quoted seven-word term returned an OpenAlex exact-phrase count of 0 that read as "gap confirmed" (split long zone terms or add an unquoted keyword pass); plan 14 territory. SEED-019 and SEED-106 item 1: `scripts/part8-egress-guard-hook.cjs` false-blocks every `mcp__theo__brain_ask`, including generic methodology vocabulary ("hypothesis test validate assumption", reason `freeform_unmatched`) and `framework_chain_slice` calls carrying only framework names and `/mos:` slugs (reason `unknown`); the guard must separate generic methodology vocabulary from room content; plan 11 edits the same guard arm (`navigator_released`). SEED-106 items 6 and 8 are already deliverable 5 and plan 15. Fold map: `rethinking-mindrianos/research/2026-10-02-seeds-101-107-fold-map.md`.
**Plans:** 27/27 plans executed. **Phase 366 closed 2026-10-02.** Verification eff331496 (10/10 roadmap truths, 29/30 EPV366; run-all-366 69/0). Open: EPV366-21 is a release-lockstep step (stamp `data/framework-names.json` with `refresh-framework-names --live` after the Theo re-emit, handoff F1); two human checks (live Desktop/Cowork perspective pick, seed103 MCP eval re-run on `perspective_*`). Spike rulings: `366-SPIKE-RULINGS.md` (runner retired, Stage A judge, vector off). Follow-ons F1-F17 in `366-HANDOFF.md`.

Plans:
**Wave 1**

- [x] 366-01-PLAN.md -- Wave 0: tests/run-all-366.sh written once (seed103 legs carried), the planted perspective fixture, the spike substrate preparer

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 366-02-PLAN.md -- one filer: pyramid cross_domain_transfer kind through one template-driven pair branch, closed leaf pair, filing-stamped.cjs, DERIVED_FROM to both things plus the 355 stamp
- [x] 366-03-PLAN.md -- /mos:eureka is the quick-run alias; --legacy and {"legacy":true} reach the runner; ZERO wording gone; mirrors regenerated
- [x] 366-05-PLAN.md -- one canon resolver with ratified translations (references/canon-translations.md); framework node before USES_FRAMEWORK edge
- [x] 366-06-PLAN.md -- canon snapshot Theo stamp and the LAGGING gate (RULE 5 place 9); release.sh shells tests/run-all-366.sh (suite gate)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 366-04-PLAN.md -- rs, hsi, analogies, connections templates with falsifiers and lenses; 363 pins and research-shape ledger moved by script
- [x] 366-07-PLAN.md -- ambient eureka producer is the perspective recall, offer only, plan-only card, never a fetch; SENS-13 finding
- [x] 366-08-PLAN.md -- perspective interface and registry (PERSPECTIVE_IDS), shared.cjs, the one substrate and exclusion-set contract (edges, framework_nodes, whitespace_zones, makeCandidateStore, writeRunFiles), judge takes the module (STAGE_A_LANES), eureka byte-stable, one resolver in recall
- [x] 366-09-PLAN.md -- canon handles at artifact_file and in the indexer
- [x] 366-10-PLAN.md -- canon coverage statement (counts only) and the /mos:doctor --fix canon-backfill module

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 366-12-PLAN.md -- research_run perspective_recall / perspective_candidates / perspective_judge with deprecated eureka_* aliases; CLI perspective-recall / perspective-judge
- [x] 366-13-PLAN.md -- RS and HSI recall from the local graph; classifyGraph in direction-convention.cjs
- [x] 366-14-PLAN.md -- whitespace and analogies recall; SAPPhIRE statement template
- [x] 366-15-PLAN.md -- connections recall and the Theo lateral-path lane under a grant, audited

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 366-16-PLAN.md -- router stubs point at the perspective ops; six-perspective offline proof; counter-metrics per stage; floors on the ledger
- [x] 366-17-PLAN.md -- one declared egress policy read by the audit ledger; --offline completes
- [x] 366-18-PLAN.md -- spike harness and the bar fixed before the run

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 366-11-PLAN.md -- gated, intent-led per-term Theo release: guard navigator_released arm, F.8 offer, audit row, proposed and confirmed translations (checkpoint)
- [x] 366-19-PLAN.md -- spike arms run on indexed fixture copies; navigator blind labels (checkpoint)

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 366-20-PLAN.md -- spike record, direction and floor re-measure, navigator rulings (checkpoint)

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 366-21-PLAN.md -- runner retirement A: runner ruling asserted, inventory decided and sliced, static gate, slice A (215/216/226) tests migrated or retired

**Wave 9** *(blocked on Wave 8 completion)*

- [x] 366-25-PLAN.md -- runner retirement A2: slice B (218/219/223/343) tests migrated or retired, aggregators green
- [x] 366-27-PLAN.md -- runner retirement A2b: slice C (355/3551) tests migrated or retired, the 355 record kept on filing-stamped.cjs, aggregators green
- [x] 366-26-PLAN.md -- runner retirement A3: slice D (341/363.1, live check, eureka MCP test) migrated or retired; phase-366 handover list (global closure grep is 366-22's preflight)

**Wave 10** *(blocked on Wave 9 completion)*

- [x] 366-22-PLAN.md -- runner retirement B: global closure preflight, runner deleted, legacy doors removed, doctor smoke on the perspective

**Wave 11** *(blocked on Wave 10 completion)*

- [x] 366-23-PLAN.md -- semantic-index split (ADR-E12) behind a reference-integrity gate

**Wave 12** *(blocked on Wave 11 completion)*

- [x] 366-24-PLAN.md -- phase close: EPV366 proof, folded todos, handoff, Theo-side intent-led resolver request

### Phase 366.1: Version-cut listener: a plugin release cut automatically drives the Theo command-registry resync and the mindrian-website version-fact reconcile, with a visible report and no silent skips (reuse first: release.sh Step 5.6 already fires the theo-resync repository_dispatch; this phase closes the Theo-side receiver loop and adds the website leg) (INSERTED)

**Goal:** A plugin release cut drives the Theo command-registry resync and the mindrian-website version-fact reconcile, with a visible report and no silent skips. Closing evidence (SEED-106 item 2, re-measured live 2026-10-02 through `theo_health`): `sync_drift.baseline_stamp` = `command-registry@2.0.0-beta.51`, `releases_cut_since: 0`, `finding: within-threshold`, `measured_at` 2026-09-30, `build_stamp` 2026-09-17 and dirty, while `v2.0.0-beta.53` and `v2.0.0-beta.55` are tagged and `package.json` reads `2.0.0-beta.56`: either the Step 5.6 `theo-resync` dispatch did not land or the probe does not count it; drift is measured against the live plugin version at call time, never a cached probe. Closes against quick 261002-5v9 (`scripts/release-cut-listener.cjs` plus the release.sh wiring). Scope is NOT widened by the 2026-10-02 fold: SEED-106 item 7 (the command registry as the one description every surface generates from) is weighed in Phase 369 and SEED-036, not here.
**Requirements**: TBD
**Depends on:** Phase 366
**Plans:** closed against quick 261002-5v9 (see 366.1-SUMMARY.md, 366.1-VERIFICATION.md: passed 7/7)

Plans:

- [x] quick 261002-5v9 - release-cut listener (scripts/release-cut-listener.cjs, release.sh Step 0.55 + 9.6c, --no-cut-listener) (completed 2026-10-02)

### Phase 367: A newborn room ends up with a connected graph, with no repair pass (promotes SEED-101)

**Navigator intent (2026-09-30 / 2026-10-01, verbatim):** "we need to run graph health checks every couple of turns"; "lets make sure all phases we talked about and seeds get to be phases and we start working them".
**Goal:** Filing through the governed tools must leave a connected, correct local graph. A Windows field session (plugin 2.0.0-beta.51, re-verified at HEAD beta.52) born a room through `/mos:ignite`, filed a transcript and 18 claims through `artifact_file`, and 50 minutes later had no filed document as an `Artifact` node, every claim hung off a generic `jtbd:*` anchor, and the MCP graph tool reading a different directory. The graph became usable only after the agent called library internals by hand, which a navigator on a hookless surface cannot do. Evidence: `.planning/debug/newborn-room-graph-not-connected-2026-09-30.md`; seed: `.planning/seeds/SEED-101-newborn-room-graph-connected-without-repair.md`. Phase 363.1 already closed the scaffold-as-content half of this report (P2-2 compute-state counts, P2-3 Eureka structural exclusion, P2-4 MINTO template health); this phase takes what is left.
**Deliverables.** (1, P1-1, data safety first) `room_graph` resolves the room per call the way `room_state` does (`sessionRoom.resolveSessionRoomDir`), never the boot-time closure, and every result carries `room_dir`; `rebuildGraph` starts with `clearIndexerOwnedRows`, so today a call in a session bound to room B can wipe room A's indexer-owned rows; a regression test binds two rooms and proves isolation. (2, P1-2) `graph-index` takes a validated room-relative `path` parameter contained inside the room by realpath, because its current `section` parameter's schema forbids `/` and `.`, so the command cannot be called at all through MCP. (3, P1-3) `artifact_file` indexes the file it just wrote, writes `SOURCED_FROM` from the claim to that `Artifact` node and sets `source_section`; a PostToolUse hook indexes any indexable file written inside the bound room by Write, Edit or a shell. (4, P2-1) the derivation queue enqueued at birth is drained in-session, or STATE says plainly that derivation is pending and how to run it. (5) The graph checks on a cadence: extend the Phase 343 organ (`lib/core/navigation/graph-integrity-counts.cjs`), never a second script (ICM invariant 8): files on disk with no node, nodes with no file, hypotheses with no `SUPPORTS`, isolated content nodes, and a tightened no-anchor statement that no longer counts a `jtbd:*` `SOURCED_FROM` as an anchor (which is why 343 could not see P1-3); counts only under SEED-074, `null` never `0` on a legacy schema, a `watched_by` per statement; a Stop-hook trigger after any write to the bound room and every N turns, and Larry's `stop_gate_check` duty on Desktop and Cowork. (6, P2-5) Brain egress: a question that names a framework and asks for its steps passes; "wicked" classifies as wicked; a refusal names the term that tripped it. (7, P3) `skills/ignite` uses `CLAUDE_CODE_SESSION_ID` (the skill names `CLAUDE_SESSION_ID`, which is empty in Claude Code, so a birth from the skill text is write-blocked); meeting and person node types; `room-registry rename`; the room-binding gate that fires on pasted content belonging to the bound room; `whitespace_scan` unsupported-claims rule check; the emoji-rule contradiction between the session-start context and the Larry agent (Part 12: the glyph wins).
**Requirements**: TBD (minted at plan time)
**Scope revision (2026-11-26, owner rulings OR-1 to OR-3, EGM design `367-DESIGN.md`):** the owner reported that the local graph is written only when he reminds MindrianOS ("this needs to be an automated process"). Phase 367 now builds one detached catch-up runner that indexes every room file at turn end and session start on the CLI and at every mindrian-os tool call on Desktop and Cowork, plus a host-attested card-answer ledger: an answered terminal card lands as a confirmed decision (OR-1, a change to the HITL rule for this one input). This covers deliverable (3) (the hook half and the catch-up) and the file counts of (5), and absorbs the record half of Phase 280 / SEED-008. Deliverables (2), (4), (6), (7), the Stop-hook health cadence of (5) and the claim-to-Artifact `SOURCED_FROM` of (3) move to Phase 367.1 (to be planned). Soft dependency on 400.3-01/02/02b (three stand-ins until they land).
**Depends on:** Phase 343 (the integrity organ), Phase 363.1 (the scaffold predicate). Feeds Phase 366 (claims with a section column reach the Eureka perspective directly). Consults icm-architect and langtalks-graph-expert before any graph-design assumption.

### Phase 368: Background intelligence runs like background work: resource guards, then the algorithmic fixes (promotes SEED-099)

**Navigator intent (2026-09-30, verbatim):** "my pc is performing bad. the memory clogs. the battery reduced in 10s of percents. and i hear the fan didn't before"; "give me a full report for this bug to make sure we can fix it for other users".
**Goal:** No MindrianOS background child may exhaust the user's machine. Observed: one `node tests/test-216-eureka-command.cjs` child at 360% CPU and 5.9 GB RSS after 8 minutes, restarted by a looping harness; Windows down to 3.2 GB free of 31.6 GB within 28 minutes of boot; battery down by tens of percent. Root cause: no background spawn site sets any resource guard (`lib/core/ambient-trigger.cjs:342`, `scripts/auto-explore-fire.cjs:215,244`, `scripts/eureka-command.cjs:478`), the throttle and lock are per room so N rooms give N concurrent children, `eureka-command start` has no budget at all, `--offline` does not stop the Haiku entity pre-step, and the ONNX runtime sets no thread count. Evidence: `.planning/debug/eureka-ambient-resource-exhaustion.md`; seed: `.planning/seeds/SEED-099-background-eureka-ambient-resource-guards.md`; the algorithmic findings A1-A7 and ADRs E1-E3 in `.planning/REVIEWS/2026-10-01-eureka-architecture-review.md`.
**Deliverables.** (1) One bounded spawner for every background child (ADR-E3): low priority (`os.setPriority`, BELOW_NORMAL on Windows), a V8 heap cap (`--max-old-space-size`, env `MINDRIAN_BG_HEAP_MB`), a wall-clock watchdog that writes `state:'timeout'`, an atomic `status.json`, a per-room lock and a machine-global lock (`~/.mindrian/bg.lock`, stale after 8 minutes like the room lock), and never in-process on the MCP http daemon. (2) `--offline` disables the Haiku entity escalation and `--stamp`; `start` forwards `--no-extract`; the "ZERO network" headers and `commands/eureka.md` say what is true. (3) ONNX thread cap in background mode (`max(1, floor(cpus/4))`, env `MINDRIAN_BG_THREADS`) applied once in `embedding-spine.cjs`, which `hsi-engine`, `rs-engine`, `lazygraph-ops` and `sensor-content-relevance` also import; their tests re-run. (4) A battery gate: `evaluateAndClaim` returns `skipped:on_battery` below a threshold (Linux `/sys/class/power_supply`, Windows `Win32_Battery`, macOS `pmset -g batt`), recorded in the ledger; the navigator rules OFF versus DEFERRED. (5) The algorithmic fixes that remove most of the load rather than capping it: bounded candidate generation (ADR-E1), cohort percentiles computed once (A2), one content-hash incremental index in one transaction (ADR-E2, A3, A4), a bounded tail quota (A6); the Phase 366 Eureka perspective already replaces the pair loop on its path, so these apply to what remains of the standalone runner and to the shared semantic index. (6) Test hygiene: `test-216` gets a spawnSync timeout, kills the detached child it started before `rmSync`, requires the offline preload in-process and sets `MINDRIAN_FORCE_RERANK_ABSENT=1`. (7) `/mos:doctor` lists and offers to reap eureka or ambient children older than their budget. Counter-metrics per Phase 343: CPU-seconds, peak RSS and runs on battery are the declared watchers of the ambient run; counts only (SEED-074). (8) Profile first: confirm or rule out the ONNX thread fan-out with `--cpu-prof` or `/proc/<pid>/task`; the result decides whether (3) is the main fix or a secondary one.
**Requirements**: TBD (minted at plan time)
**Depends on:** Phase 355.1 (the ambient composition and its ledger), Phase 366 (the Eureka perspective path). Consults icm-architect (fault isolation is the graph-layer half the layer contract names as missing) and langtalks-graph-expert.

### Phase 369: UI shell: an agent-native app over the MindrianOS MCP server, one-way RxDB read copy, Design Canon v3, CJS-only lifted for TypeScript (promotes SEED-105 and SEED-107)

**Navigator intent (2026-10-02, verbatim):** "the ui worth sacrificing the CJS-only hard rule !"; on the scope card, "Whole plugin may go TypeScript" chosen over "a UI package only" and "a separate UI repo"; "build the uiux phases with all research in them"; the UI seed goes in its own phase, apart from the seed fold of the same day.
**Goal:** Ship the fourth surface: a browser workspace whose ONLY access to a room is the MindrianOS MCP server (Streamable HTTP, per-connection session mode), where a decision gate is a real button with the recommendation preselected, the room view stays current without a reload through a one-way browser read copy, and every pixel follows Design Canon v3 Workshop Modernism. Spikes 005, 006 and 007 (all VALIDATED, 2026-10-01/02, throwaway room copies) proved the three load-bearing claims: a plain HTTP client mints and ratifies a gate (005; `room_state` p50 4 ms over loopback; a cross-connection answer is refused); a browser RxDB copy catches up and updates live, pull only, 0 missing in a 200-write burst and at 2,420 nodes (006); one Confirm click through an agent-native action records a research grant and the live view updates in 73 ms with no room data in the app's own database (007). The same spikes measured ten facts that contradict the seed text; they are inputs to this phase, not footnotes. Wave 0 is SEED-107: the CJS-only rule (CLAUDE.md Conventions, "CJS only, no TypeScript") is lifted plugin-wide by navigator ruling, and this phase decides the TypeScript shape (erasable-only TS run natively by Node, which needs the floor raised to `>=22.18.0`, plus a built UI package), measures hook cold start before any hook moves, and rewrites CLAUDE.md and `.planning/spikes/CONVENTIONS.md` through GSD. Planning input: `369-INPUT.md` (every prior UI/UX seed, spike, review, canon and ruling, consolidated 2026-10-02). Research trail: `rethinking-mindrianos/research/2026-10-02-UI-UX-PRIOR-ART-INVENTORY.md`, `2026-10-02-ui-shell-and-theo-relationship-from-a-science-session.md`, `2026-10-02-seeds-101-107-fold-map.md`.
**Pre-step (navigator rule 2026-10-02, hard):** discuss-phase opens on the prior-art inventory's 14 open questions (section 7) and 16 conflicts (section 5); no design, spike or plan skips it. Question 1 is which codebase is the UI: revive `dev/mindrian-workroom` (Next 16.2.10 + React 19.2.4 + BlockNote 0.51.4; SEED-091 "the real UI, already built, just missing auth and a tenant DB"), the agent-native app proven in spike 007, or a merge. Default for discuss (second opinion 2026-10-02, `369-SECOND-OPINION-2026-10-02.md`): build the SAME vertical slice twice (open a room, show a BlockNote document, ask Claude whether a claim has enough evidence, a Mindrian action mints a Shape F gate as real UI, Confirm writes room.db, `change_seq` increments, SSE wakes, RxDB pulls, the evidence view updates), once on the workroom with a thin action layer and once on the agent-native scaffold with transplanted BlockNote, judged on the comparative test as widened by the second review (R2-9) and the third pass (P3-1): architecture distorted, workroom code surviving, how cleanly selected UI state reaches Claude, new persistent-state assumptions, and, with the slice production-built in BOTH candidates, reconnect after a dropped connection, startup errors (spike 007's database-error toast means the scaffold is not a clean baseline), dependency removal, direct-file-write replacement and packaging. Two guards: every read and write in the slice goes through the action layer (the workroom reads `~/MindrianRooms` directly through Next API routes today), and the GPL-3.0 `xl-*` exporters are out before any commercial build (SEED-066). Expected outcome: the workroom as chassis, agent-native as donor.
**Deliverables.** (1, wave 0, SEED-107) CJS-only lifted: CLAUDE.md Conventions and `.planning/spikes/CONVENTIONS.md` rewritten; the TS shape decided with a measured hook cold-start number (spike 003 budgets, 2000 ms) and a clean-machine install test; the Node floor rises from `>=22.16.0` to `>=22.18.0`, the first line where type stripping runs unflagged (Node 22.18.0 release notes; at 22.16.0 it still needs the experimental flag), a release-note-level change; core `.ts` is erasable-only (no enum, no namespaces, no parameter properties, no TS path aliases, explicit extensions, `import type`, no TSX; `erasableSyntaxOnly` and `verbatimModuleSyntax`), the UI is a package built at release time with TSX, its build tool following the Q1 chassis decision (Next for the workroom, Vite for the agent-native scaffold; neither is mandated before Q1), hooks stay `.cjs` until measured; `scripts/release.sh` and RULE 5 updated if any build artifact ships; hooks and the MCP server stay plain JS until measured; the module system for new code (CJS vs ESM; agent-native and RxDB are ESM-first) decided explicitly. (2) The MCP-side fixes the spikes named, landed before the shell: `lib/mcp/gate-ledger.cjs` consumes a gate only after every check passes (today `consumeGate`, 97-105, deletes the entry before the TTL and session checks, and `gate_answer`, `lib/mcp/tools/gate.cjs` 450-515, runs the chosen-option, resume-owner and bound-room checks after that, so ANY refused answer burns the owner's gate, not only a cross-session one); deliverable (11) states when consumption becomes durable, including refused answers and persistence failures; the gate contract carries `recommended` (today `recommended: null`, only `card.options[].recommended` holds it; shared root with the SEED-104 "not set" dialog, Phase 289); the SDK-v2 discovery handshake (`server/discover`) shipped in Phase 267 (closed 2026-10-02, 18 of 18 plans, commit 72f16523e: stdio is a v2 McpServer with serveStdio, flag-ON HTTP routes by protocol era, a dual-era test proves a 2026 connection negotiates 2026-07-28), so no shim here: this phase re-runs spike 007's agent-native connect against the shipped server as an acceptance test of SESSIONFUL behaviour (bind, mint, answer, reconnect, cross-client isolation), because the flag-ON router sends modern 2026-era requests past the legacy session map that `session-binding.cjs` keys room binding on (`bin/mindrian-mcp-server.cjs` 416-423, 497-507), and connect-and-list-tools proves nothing about sessions; either modern request identity is proven or the shell uses the legacy sessionful path explicitly (the spike's `-32601` loopback shim proved 45 tools listed and retires with 267); one append-only `room_change_log` (`change_seq` INTEGER PRIMARY KEY, entity_type, entity_id, operation upsert or delete, entity_revision, transaction_id, changed_at) written in the SAME transaction as every canonical mutation (`last_modified_at` is NULL on 171 of 174 inserts and any `{timestamp, id}` checkpoint lost 21 of 2,000 same-millisecond writes); `navigation.cjs` is an API boundary that re-exports writers, not one transaction, and `node-insert.cjs` names two exclusions (memory-events dedupe, `rs-sqlite-mirror` bulk path), so coverage is proven against a writer inventory (nodes, edges, deletes, bulk paths, transaction ownership), never against a list of chokepoint functions; the SSE bus gains ONE new additive kind, `room.changed {roomId, latestSeq}`, as a wake-up hint only (the vocabulary in `lib/mcp/sse-event-bus.cjs` is frozen additive-only; `status-segment`, `gate-fired` and `reconcile-raised` stay; today only `status_read` publishes; 0 frames in spike 006); the pull contract (`after=<seq>`, `limit`, returning `{from, through, changes, hasMore}` with deletes as rows) is served through the `room_changes` MCP read surface of deliverable (12), not a separate HTTP API; `checkpoint_expired` plus a snapshot revision when history is compacted below the client's checkpoint, and the browser rebuilds its projection (second opinion 2026-10-02, `369-SECOND-OPINION-2026-10-02.md`). (3) The shell: user-facing actions are task-shaped (approveDecision, fileArtifact, reviseClaim, attachEvidence, openRoom, publishDeliverable) and compose primitives server-side at the chokepoint, never in React or the prompt loop, so a dropped connection cannot leave half an intention done; a generated 1:1 MCP adapter layer underneath keeps the zod schemas and validation single-sourced; the public action surface is never the 45-tool list; no second store (production agent-native refuses PGlite and wants a hosted Postgres for its own tables: either a Postgres for UI session data only, or actions-and-routes without its chat and automations); telemetry off (`DO_NOT_TRACK=1`); dev server loopback only (it binds every interface and runs a PTY server); the scaffold's `CLAUDE.md`, `.claude/skills` and `.mcp.json` deleted on setup (they auto-loaded into a Claude session); the MIT notice carried by hand (the npm tarball ships none). (4) The read copy: RxDB free tier on Dexie storage, pull only, `RESYNC` on reconnect, tombstones or an id reconcile for hard deletes (`lazygraph-ops` reindex, `typed-entity` purge, `rs-engine`), never dev-mode (it loads an iframe from rxdb.info), the 13-open-collection free limit respected; the room is master, no `pushHandler` ever (SEED-073: Yjs and RxDB are disposable projections; a confirmed claim passes a gate, never a browser push); the browser holds a UI projection schema (about six collections: room, nodes, relations, artifacts, decisions, activity), never a mirror of room.db's tables, under one sentence: the browser projection is disposable, deletable at any moment and rebuilt from room.db with no loss of MindrianOS state; hazards tested: stale checkpoint after compaction, UI schema migration, crash mid-batch, multiple tabs pulling, browser data outliving a removed room, hard deletes. (5) Design Canon v3 only: paper and ink, rust/cobalt/ochre as meaning, Fraunces, DM Sans and Bodoni Moda, radius 0, one decision per view, the five Larry squares as the state language, the CTA contract (ink bar, ochre triangle, consequence line), the measured contrast law (ochre never text on paper, 2.2:1); the 2026-10-02 mockup's ad-hoc palette and the shipped M:OS v1.1 bundle are superseded on this surface (conflict C1 ruled at discuss). (6) The Hooked first screen: one variable reward on first open, decided at discuss (the bhx central question, "what am I trying to resolve, what do I know, what needs my attention next", or v3's four questions at a glance). (7) Cowork: a gate belongs to the session that minted it (005 `session_mismatch`); person B approving person A's gate is an explicit hand-off action, never a shared button; WebSockets only for that multi-writer case (websocket-engineer as design guidance). (8) Tri-Polar: the app is a fourth surface beside CLI, Desktop and Cowork, never a replacement; v1 CLI/localhost-only reports unsupported execution elsewhere unless discuss rules hosted (SEED-091 tenant DB, SEED-067 no subscription passthrough). (9) One description, many surfaces (SEED-106 item 7, the Forge pattern): `data/command-registry.json` as the single description the action layer, the MCP definitions, the website list (SEED-036) and Theo's command layer generate from is weighed here as the action-definition source. Counter-metrics per Phase 343 on gate latency, catch-up time and lost writes; counts only (SEED-074).
**Second opinions folded 2026-10-02 (two independent Codex reviews, `369-SECOND-OPINION-2026-10-02.md`; adopted and corrected in `369-INPUT.md` section 13):** (10) Human, not agent: every action declares an authorization and exposure policy (agent-callable, human-only, or both; the 1:1 adapter layer is exposed to neither), and `gate_answer` (and every truth-claim confirmation) accepts only a human-originated call; a caller-supplied `principal` field is never proof of a human, and session ownership says which session minted a gate, not that a person clicked, so human origin is established by a session bound to a browser interaction; acceptance test: the agent proposes a claim and tries to approve it through the same action and is refused (Canon Part 9; builds on Phase 259 gate trust and the Phase 357 gate-triad ledger). (11) Recovery contract: durable decision outcomes (the gate ledger is in-memory and does not survive a restart by its own contract; the decision node does), idempotent retry by gate id or idempotency key when the response is lost after persistence, expected-revision checks on the claim being approved, explicit expired and stale states, and tests for server restart, room switch and a claim changed under an open gate (the 2026-09-20 review asked for these; they are acceptance criteria here). (12) The change feed is an MCP read surface (a `room_changes` tool or resource carrying room id, db epoch, ordered cursor, retention floor and snapshot reset), so the shell stays MCP-only (spike 006 reached room.db through its own pull server, not MCP); the wake-up must observe writes from other processes (CLI hooks and scripts write room.db outside the MCP server), so it comes from `room.db`/WAL watching or a cursor poll, never from the in-process bus alone. (13) v1 scope decided at discuss between a room review-and-decision surface and an executable workspace (task execution, cancellation, document editing, return to work); default: review-and-decision, the executable loop as v2; either way the phase closes on ONE recoverable journey: open the correct room, inspect evidence, make a human decision, see its persisted result, restart and recover it; local authentication, room isolation, safe content rendering and offline assets carried forward from the 2026-09-20 review as acceptance criteria. (14) Tiles never carry a state alone: rust (challenged or fixed) and white (empty or delivered) are paired with a written status; the tile room stays a front-page illustration until a slice proves it as a working evidence-and-decisions view; "one decision per view" means one focused approval with its evidence reachable, not hidden context. Opening screen default: the current question, what changed since the last visit, the next decision (Work / Evidence / Decisions / Deliverables, Rooms as the context selector, graph secondary). TypeScript default tightened: hooks AND the MCP server stay JS initially; erasable `.ts` enters `lib/core` only after the installed-layout test passes (Node refuses stripping under `node_modules`, ignores tsconfig, does not type-check); the UI builds at release time, with the build tool following Q1. Third pass folded 2026-10-02 (`369-INPUT.md` section 13 tables 3 and 4: ten findings P3-1..P3-10 adopted, and the recommended defaults for all 14 discuss questions).
**Requirements**: TS369-01..08, CHG369-01..06, FEED369-01..05, SESS369-01..04, GREC369-01..05, HUM369-01..03, RXP369-01..03, CANON369-01..07, SHELL369-01..11, BAKE369-01..04, CM369-01..03 (59 IDs, minted at plan time in `.planning/REQUIREMENTS.md`, 2026-10-02; D-01..D-19 in `369-CONTEXT.md`)
**Depends on:** Phase 289 (the card ruling, so the web button and the CLI card share one tested gate superset), Phase 267 (closed 2026-10-02: the local MCP server family on SDK v2, `serveStdio`, flag-ON HTTP routing by protocol era, `server/discover` handled; spike 007's agent-native connect is re-run against it; its open follow-ons MCPV2-13 and the desktop session-binding fallback are inherited here). Shipped prerequisites it builds on (milestone v1.15.0 roadmap, not open dependencies): Phase 198 (MCP-first; per-connection session mode is the only transport the spikes validated) and Phase 232 (the BlockNote wiki editor and its save contract, which this shell must not fork). Consults icm-workspace-architect (structure), fullstack-dev-skills:websocket-engineer (realtime, design guidance only until Cowork), claude-code-guide (hooks and MCP), langtalks-graph-expert, and the hooked-model skill for the first screen.
**Plans:** 47/47 plans executed (32 planned + 15 gap closure); verification 2026-10-04 human_needed (369-UAT.md: CR-02 ruled answered_via now, SEED-114 later; build numbers; MCPV2-13; wording rulings)
Plans:
**Wave 1**

- [x] 369-01-PLAN.md -- Wave 0: CJS-only lifted in CLAUDE.md and its GSD source, spikes conventions, decision row; Node floor >=22.18.0 everywhere; minted-ID table (D-17)
- [x] 369-02-PLAN.md -- Wave 0: walled tools/ts-check erasable gate, root-manifest wall test, release.sh erasable gate (D-17)
- [x] 369-03-PLAN.md -- Wave 0: installed-layout test with the exact-floor leg; hook require-graph proof and cold-start baseline (D-17)
- [x] 369-04-PLAN.md -- Wave 0: run-all-369.sh written once, hermetic daemon helper, three-variant fixture rooms, writer inventory as data, SSE vocabulary pin, Playwright entry
- [x] 369-05-PLAN.md -- room_change_log and room_tx_context registered first, trigger capture installed after every migration, epoch and floor, withRoomTx (D-18)
- [x] 369-07-PLAN.md -- Sessionful acceptance on the legacy leg, modern arm pinned, daemon env scrub, session contract (D-19)
- [x] 369-08-PLAN.md -- ui/shared core: legacy MCP session pool, feed relay, six-collection pull-only replica, action registry with exposure policy, generated internal adapter (D-15, D-19)
- [x] 369-09-PLAN.md -- Scoped Design Canon v3 exception in SKILL.md, parked mindrian-platform.html, C10/C11 seed, C12 retirement note (D-01, D-02)
- [x] 369-10-PLAN.md -- Session indicator co-design session with the navigator and the signed note (D-04, checkpoint)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 369-06-PLAN.md -- Transaction ownership: eight unconditional-BEGIN writers adopt the owns idiom (D-18)
- [x] 369-12-PLAN.md -- Cross-process and Python capture, measured retention and compaction, counter-metrics (D-18)
- [x] 369-13-PLAN.md -- room_changes and room_artifact MCP read tools through the read-only door; every pinned baseline refreshed (D-18, D-13)
- [x] 369-14-PLAN.md -- Claude adapter proof with the A1 terms ruling at a checkpoint (D-14)
- [x] 369-15-PLAN.md -- Bake-off candidate: the workroom slice, production-built, action layer only (D-05, D-06)
- [x] 369-16-PLAN.md -- Bake-off candidate: the agent-native slice, production-built, spike 007 hygiene (D-05, D-06)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 369-11-PLAN.md -- Change-log coverage proven against the writer inventory with a drift-catching scan (D-18)
- [x] 369-17-PLAN.md -- room.changed SSE kind and the daemon-side cross-process watcher (D-18)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 369-18-PLAN.md -- Bake-off: nine measures for both candidates and the chassis Decision Gate (D-05, D-07, checkpoint)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 369-19-PLAN.md -- Shell package and security layer on the chosen chassis: loopback, Host/Origin, CSP, one-time sign-in with the cross-site refusal, CSRF, control endpoint (D-07, D-08)

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 369-22-PLAN.md -- Launch surface ruling and the Claude Desktop delivery ruling, the launcher with the one-time link, born-wired command, the Desktop/Cowork line (D-02, D-03, checkpoint)
- [x] 369-32-PLAN.md -- Wave 6, after 369-19: legacy MCP session per browser session, review-and-decision actions with exposure enforcement behind the CSRF-checked route, feed relay endpoints, connection state (D-08, D-14, D-15, D-19)

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 369-20-PLAN.md -- Design Canon v3 tokens, bundled fonts after a legitimacy check, primitives, the IA frame (D-01, D-10, D-11, checkpoint)
- [x] 369-21-PLAN.md -- Human-only approve: single-use render nonce and the D-15 acceptance test

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 369-23-PLAN.md -- The shell read copy live with resets and purges; every deliverable-4 hazard in a browser; counter-metrics

**Wave 9** *(blocked on Wave 8 completion)*

- [x] 369-24-PLAN.md -- Session indicator component from the signed note (D-04)
- [x] 369-25-PLAN.md -- Views: the Hooked opening screen, Evidence with read-only BlockNote, Decisions, Deliverables, text-only Graph (D-08..D-13)
- [x] 369-26-PLAN.md -- Gate recovery after Phase 289 (behaviour probe first: recommended id, owner-after-stranger, 289-CLI-CARD-RULING.md): durable consumption, replay, room_switched, stale_subject, explicit states, Theo handoff (D-16, deliverable 11)

**Wave 10** *(blocked on Wave 9 completion)*

- [x] 369-27-PLAN.md -- The gate button after Phase 289: fourth Shape F render, recommendation preselected, shared superset test, every state (D-11, D-15, D-16)

**Wave 11** *(blocked on Wave 10 completion)*

- [x] 369-28-PLAN.md -- Packaging: release-built lib/ui-shell/dist, freshness gate, RULE 5 and RULE 8 sentences, payload ceiling, installed-layout run (D-07, D-17)

**Wave 12** *(blocked on Wave 11 completion)*

- [x] 369-29-PLAN.md -- CANON369 checks C1-C11 against the built shell (D-01, D-11)

**Wave 13** *(blocked on Wave 12 completion)*

- [x] 369-30-PLAN.md -- The one recoverable journey, gate-latency counts, and the navigator click test, visual review and Desktop/Cowork check (D-08, checkpoint)

**Wave 14** *(blocked on Wave 13 completion)*

- [x] 369-31-PLAN.md -- Close-out: phase gate, requirement rows with measured proof, validation sign-off (core e2e legs must have run), research trail in both homes

**Gap closure (2026-10-04, after verification gaps_found; 15 plans, 10 waves, re-verified 8/8):**

- [x] 369-33-PLAN.md -- gap closure
- [x] 369-34-PLAN.md -- gap closure
- [x] 369-35-PLAN.md -- gap closure
- [x] 369-36-PLAN.md -- gap closure
- [x] 369-37-PLAN.md -- gap closure
- [x] 369-38-PLAN.md -- gap closure
- [x] 369-39-PLAN.md -- gap closure
- [x] 369-40-PLAN.md -- gap closure
- [x] 369-41-PLAN.md -- gap closure
- [x] 369-42-PLAN.md -- gap closure
- [x] 369-43-PLAN.md -- gap closure
- [x] 369-44-PLAN.md -- gap closure
- [x] 369-45-PLAN.md -- gap closure
- [x] 369-46-PLAN.md -- gap closure
- [x] 369-47-PLAN.md -- gap closure

### Phase 369.26: Mindrian Workspace mod: an orientation band and docked Review pane drawn natively in Claude Code, from spikes 008 and 009 and the navigator concept images (INSERTED)

**Goal:** A person working in a Mindrian data room sees, inside Claude Code's terminal and without leaving the conversation, where they are, what the folder is for, the next step, room health, context used and any decision waiting (a three-row Mondrian band above the prompt at 84 or more columns, one row when narrow or short, stepping aside for the host's own questions), and can open a docked pane (Room, Think, Sources, Review) whose Review tab draws the recorded decision card and saves a choice with one press through the runtime, never optimistically. Built as a walled hooks-module mod (`ui/mindrian-workspace-mod/`: TypeScript and TSX, no DOM, no Node, loaded with `claude --plugin-dir`, never in the root package.json); every visible word is a plain-English copy deck ID (UI-SPEC section 9); colors are read from palette.json at run time with a plain-mode fallback and no hex in source; a fact the mod cannot read is shown as missing, never guessed; the only Brain-facing call is a canonical framework handle (Canon Part 8). Proven by `claude plugin validate`, `claude plugin test` (terminal and desktop mounts), tsc, a tmux-driven capture of the real render and the spike 008 render check (12 items of UI-SPEC 17.2) with a recorded verdict and a live gate round trip against a hermetic room. Visual target: the navigator's concept images in `/home/jsagi/Downloads/mindrian-terminal-concepts/`; contract: `369.26-UI-SPEC.md` (27 rulings C-01 to C-27, 12 open questions with defaults); research: spikes 008 and 009. Does NOT replace settings.json `statusLine`, ship inside the plugin install (OQ-12, deferred), run any command itself, or write to a room except through `gate_answer`.
**Requirements**: WS-01 to WS-17 (minted at plan time 2026-10-06 from the UI-SPEC sections; not registered in REQUIREMENTS.md): WS-01 walled package and loadability; WS-02 copy deck; WS-03 theme and plain mode; WS-04 view model and honest missing data; WS-05 live sources; WS-06 band; WS-07 band keys and prefill; WS-08 pane shell; WS-09 Room tab; WS-10 action list; WS-11 Review card; WS-12 one-press save path; WS-13 Think core; WS-14 Think help and guarded lookup; WS-15 Sources tab; WS-16 spike 008 render check; WS-17 close-out guards
**Depends on:** Phase 369
**Plans:** 18 plans in 8 waves (W1: 01; W2: 02-04; W3: 05-07; W4: 08-10; W5: 11-14; W6: 15-16; W7: 17; W8: 18); plans 09 and 17 are non-autonomous (the navigator reads the real render)

Plans:

- [x] 369.26-01-PLAN.md -- Walled package scaffold under ui/mindrian-workspace-mod/: manifest, hooks module, type-check, shared contracts and ownership seams, wall guard, aggregator, engine facts measured (WS-01)
- [x] 369.26-02-PLAN.md -- Copy deck as a typed module equal to UI-SPEC section 9, with a parity guard and typed text() (WS-02)
- [x] 369.26-03-PLAN.md -- Theme from palette.json at run time, plain mode (person switch, N03, NO_COLOR, TERM), contrast law, derived palette and canon assets (WS-03)
- [x] 369.26-04-PLAN.md -- One view model (Seen states), pure mappers, fixtures for the three concept states and the honest variants (WS-04)
- [x] 369.26-05-PLAN.md -- Band rows at 72+ columns: tier picker, five-rectangle logo, tiles, ten-cell bar, yield on survey (WS-06)
- [x] 369.26-06-PLAN.md -- Live sources: place, purpose, health cache, context percent, open decisions; refresh at session start and each turn (WS-05)
- [x] 369.26-07-PLAN.md -- Pane shell: tab strip, widths, notes, hint line, all-keys, explain, details, Esc layering, the workspace command (WS-08)
- [x] 369.26-08-PLAN.md -- Band one row (T1, T0, no-room), alert priority, keys o h r k, prefill helper (WS-06, WS-07)
- [~] 369.26-09-PLAN.md -- Early paint probe: tmux render harness, ANSI grid parser, interim spike 008 items, navigator read of the real render (non-autonomous) (WS-16)
- [x] 369.26-10-PLAN.md -- Review answer path: verdict from the recorded card, gate_answer, claim guard, refusals, mirror, never optimistic (WS-12)
- [x] 369.26-11-PLAN.md -- Room tab: where you are, purpose, next step with prefill button, waiting, result (WS-09)
- [x] 369.26-12-PLAN.md -- Think core: what we think so far, what we are unsure about, gap list from whitespace_scan (WS-13)
- [x] 369.26-13-PLAN.md -- Sources tab: evidence list resolved through room_artifact, reading view (WS-15)
- [x] 369.26-14-PLAN.md -- Review card: compact decision card, choice buttons, decide later, decision list, foreign-card path (WS-11)
- [x] 369.26-15-PLAN.md -- Action list: collapsed registry-backed "More things to do here" with folder filter (WS-10)
- [x] 369.26-16-PLAN.md -- Think help: five guided buttons, guarded canonical-handle lookup, hand-offs, Part 8 test (WS-14)
- [~] 369.26-17-PLAN.md -- Spike 008 render check on the finished mod: 12 items, live gate round trip, verdict (non-autonomous) (WS-16)
- [x] 369.26-18-PLAN.md -- Close-out: permanent source guards, final README, full gate, traceability (WS-17)

### Phase 369.1: Desktop plugin install: MindrianOS installable from Claude Desktop Customize > Plugins > Add marketplace (a Desktop-syncable marketplace source beside the npm source, and dependency loading proven on the hookless surface) (INSERTED)

**Goal:** A person installs MindrianOS from Customize > Plugins > Add marketplace with `jsagir/mindrian-marketplace` and gets a working Larry plus the room tools in Cowork and in the Desktop Code tab, with no terminal step (navigator ruling 2026-10-04: Desktop's Chat ignores a plugin's local MCP servers by design and gets skills and commands only; a `.mcpb` desktop extension for Chat is a follow-up seed). Measured 2026-10-04: the dialog answers "Marketplace sync failed" because Desktop's marketplace sync fetches only github / git / relative-path / archive plugin sources and our one plugin is `source: npm` (`@mindrian_os/cli`, pinned per release by RULE 5); the repo is public and the manifest is reachable on `master` (HTTP 200), so the address is not the fault. Two deliverables, both researched before built: (1) a Desktop-syncable source BESIDE the npm source in `marketplace.json` (preferred candidate: an `archive` source pointing at the already-published npm tarball `https://registry.npmjs.org/@mindrian_os/cli/-/cli-<version>.tgz` with a sha256 pin, written by `release.sh` in the RULE 5 lockstep; verify that Desktop accepts a .tgz whose files sit under `package/`, else publish the tarball as a GitHub release asset or a zip); (2) proof that the per-machine dependency install (Phase 341, RULE 8: `npm-shrinkwrap.json` installed by the loader with `npm ci --ignore-scripts`) actually runs on the hookless Desktop surface, or a Desktop-safe loading path if a SessionStart hook never fires there, so `bin/mindrian-mcp-server.cjs` and the Brain shim start with their packages present. Tri-polar: CLI install unchanged; Cowork checked the same way. Clean-up in the same phase: the stray `.next/` build directory committed at the marketplace repo's top level. Navigator priority (2026-10-04): critical, next after 369. Grounding: code.claude.com/docs/en/plugins/marketplace-reference (plugin sources), /plugins/host-marketplace (private access), /plugins/install (add a marketplace); anthropics/claude-code issues #61271 and #17201.
**Requirements**: DPI-01, DPI-02, DPI-03, DPI-04, DPI-05, DPI-06, DPI-07, DPI-08, DPI-09, DPI-10, DPI-11, DPI-12, DPI-13 (minted at plan time 2026-10-04, registered in `.planning/REQUIREMENTS.md` `### Phase 369.1`, closed by 369.1-16)
**Depends on:** Phase 369 (the beta.56 release carries both; beta.56 itself is held for Theo's write-1 commit)
**Plans:** 16/16 plans executed; verification 2026-10-04 human_needed (369.1-UAT.md: probe cleanup after the beta.56 cut, D-15, production check after the cut, DPI-10 log verdicts or waiver, clean-checkout cut)

Plans:

**Wave 1** *(Wave 0 floor: RED-first tests and records; parallel; tests only)*

- [x] 369.1-01-PLAN.md -- `tests/run-all-369.1.sh` written once (D-16 ceiling legs plain, four known reds by signature) plus the bin relocation, marketplace clean-up and release lockstep tests (D-03, D-06, D-10, D-13)
- [x] 369.1-02-PLAN.md -- Desktop payload contract and two-entry marketplace shape tests; spike and manual verification record templates with the navigator action items (D-11, D-12, D-13, D-15)
- [x] 369.1-03-PLAN.md -- self-install with `npm ci --ignore-scripts` plus in-band responder test, and the isolated CLI install re-proof test (D-04, D-05, D-14)

**Wave 2** *(parallel; plugin repo, marketplace repo; 08 has a navigator decision)*

- [x] 369.1-04-PLAN.md -- move the five runtime executables from bin/ to scripts/ with one-release shims; codemod; runtime code references; source-reading tests repointed, before/after census (D-10)
- [x] 369.1-05-PLAN.md -- `scripts/release-lib/build-desktop-artifact.cjs` (npm pack minus bin/, limits, offline --check); readers find mos by name; doctor recognizes the bin-less layout (D-13)
- [x] 369.1-06-PLAN.md -- self-install library: frozen `npm ci --ignore-scripts`, detached installer, dependency-free honest responder (D-04, D-14)
- [x] 369.1-07-PLAN.md -- marketplace repo: remove `.next/`, add `.gitignore`, push master; CLI smoke (D-06)
- [x] 369.1-08-PLAN.md -- D-16: 369-28 precondition probe; keep sharp out of the shipped shrinkwrap (navigator picks the mechanism; prune recommended); strict ceiling green; one true `--ignore-scripts` statement (checkpoint)

**Wave 3** *(blocked on Wave 2)*

- [x] 369.1-09-PLAN.md -- command and skill instructions to scripts/ by the codemod; mirrors and registry regenerated; whole Desktop payload proven clean (D-10)
- [x] 369.1-10-PLAN.md -- wire the responder into both MCP entries on the stdio connect path (D-04, D-14)

**Wave 4**

- [x] 369.1-11-PLAN.md -- Wave 0 spike part 1: build the probe marketplace from HEAD with the release builder, prove it on the CLI, navigator go, push public `jsagir/mindrian-marketplace-probe` (D-11, checkpoint)

**Wave 5**

- [x] 369.1-12-PLAN.md -- spike part 2: navigator adds the probe in Customize > Plugins; verdicts (a) relative path, (b) npm beside it, (c) limits read from the Desktop log; stop rule (D-11, D-13, checkpoint)

**Wave 6** *(parallel)*

- [x] 369.1-13-PLAN.md -- live verification on the rebuilt probe: Cowork, Code tab, Chat; CLI re-proof; build numbers (D-05, D-09, D-12, D-15, checkpoint)
- [x] 369.1-14-PLAN.md -- release lockstep: `desktop-copy-gate.sh`, release.sh Step 6.8 and the Step 2.4 gate, shared rollback, RULE 5 place 5 and RULE 8, CHANGELOG (D-03, D-13; depends_on_external 369-28, landed)

**Wave 7**

- [x] 369.1-15-PLAN.md -- close-out: floor and regression run, VALIDATION flipped, D-01..D-16 trace, website handoff note, research trail in both homes, probe deletion (checkpoint)

**Wave 8** *(blocked on 369-31: shared REQUIREMENTS.md)*

- [x] 369.1-16-PLAN.md -- DPI-01..13 rows closed with measured proof; probe verified deleted (depends_on_external 369-31)

### Phase 369.2: Research searches online for real: room phrases and questions fill the web search slots under the run's grant; the per-term block of 355 / 355.1 / 366 D-13 / SEED-104 on the web lines is reversed (promotes SEED-115) (INSERTED)

**Navigator ruling (2026-10-04, verbatim):** "blocking room infor from search queries in 355.1 355 was a wrong thing to do. it needs to fully be abel to search onlne !" and "the policy of no info from room goes as a search query is a wront move. we are limiting mindrianOS !!!!! this is hyper critical fix".
**Priority:** CRITICAL, NEXT (navigator ruling 2026-10-04: "make it critical next !"; plan this phase before anything else, Theo Phase 26 runs beside it, Phase 370 waits).
**Governing frame (navigator, 2026-10-04, verbatim):** "the most annying thing i the moscanvas layer and the whole parts taht makes misndian a poewr tool tails !" This phase is not only "search online". Its definition of done is that the MOS-CANVAS layer, the research planner with every perspective that makes MindrianOS a power tool, WORKS END TO END ON A REAL ROOM: a quick run and a deep run that fetch with the room's own words and return sourced rows; Eureka that judges something (today `judge: "none"`, `judged: 0` on both surfaces); analogies that find a pair when the room holds an encoding (today `structural: 0` on every pair, blocked on entity extraction, SEED-118 defect 10); the counterevidence pass that actually runs; `/mos:find-bottlenecks`, `/mos:find-analogies`, `/mos:find-connections` and `/mos:scout hsi` running THROUGH the planner rather than existing as plan templates only (the beta.55 known gap, still true on beta.57); the Jev judge resolving its key or saying so in one line; and every one of those turns phrased as a job and a move, not as leaf ids. Measured on the three Phase 355 fixture rooms and replayed against the 2026-10-04 session room (fiber-optic-drone-wicked, SEED-118): the bar is that the session's twelve defects cannot reproduce and its two productive terms are found by the planner, not by a hand WebSearch.
**Goal:** The research planner searches the open web with the room's own words. Ruling 2026-10-05 (navigator, verbatim: "making sure the mindrian research and all can freely search the web, and do research without any egress"): the web search lines carry NO egress policy, fence, term filter or per-term release; the only gate is the one grant per run showing the exact strings (OK-04); every canvas perspective (Eureka, analogies, whitespace / HSI, bottlenecks, find-connections, counterevidence) can reach the web lines; Part 8 stays Theo-only; the ledger records every string. On the web search lines (Tavily, WebSearch fallback) a query slot may carry a room phrase or a room question; the grant card shows the exact strings before anything leaves and the navigator approves the run once, not term by term; every string sent lands in the audit ledger; a room can still switch a line off in `.mindrian/egress-policy.json`. Canon Part 8 is unchanged and stated precisely: it governs the Brain (Theo), so the `theo` corpus leaves and canon-name slots keep the strict composable-term rule, and no Part 8 Theo test moves. `localRoomCheck` keeps its honest job (the evidence card says "the room already holds this") and loses its blocking one; a sentence becomes a shaped query, never a refusal. Measured bar: on the three Phase 355 fixture rooms a quick run sends non-empty queries that contain the room's own named terms, returns evidence rows with sources, and `not_enough_context` disappears for rooms that have claims. Quick 261004-v16 (same day) is the surgical first step: `families.cjs` gains a web-line query rule beside `composableTerm`, its callers route by destination, the seed104 pins move; this phase does the full design (query composition from room questions, the per-term grant loop retired on the web lines, the fixture-room measurement, docs and the Part 8 wording in `plan.cjs`).
**Requirements**: 369.2-R01..R26 (RESEARCH.md Phase Requirements, mapped to CODE-02..07, CODE-09, HARNESS-01..04, 09, 10, 11 (counting half), SW-13, SW-14, SW-16, J4, INPUT defect 3, INPUT addendum 2, the F.8 basket card)
**Depends on:** Phase 363 (the one research planner), Phase 366 (egress policy file, audit ledger), quick 261004-v16 (the unblock this phase completes). Independent of Theo Phase 26.
**Plans:** 34 plans in 18 execution waves (phase waves: W1 = 01-12 ships as beta.61 behind the real-room rule; W2 = 13-16; W3 = 17-26; W4 = 27-34). Execution waves: 1: 01-04; 2: 05-08; 3: 09; 4: 10-11; 5: 12; 6: 13; 7: 14; 8: 15; 9: 16; 10: 17,18,25,27,29; 11: 19,26,28; 12: 20; 13: 21; 14: 22,31; 15: 23,32; 16: 24,33; 17: 30; 18: 34. Planned 2026-10-05 (research bb839c6d9, plans 7ad23f5f3, checker 0 blockers / 3 traceability warnings closed in CONTEXT.md).

Plans:

- [x] 369.2-01 theoVerdict + room lexicon, one verdict for three verbs (R04)
- [x] 369.2-02 fence off the web fetchers at all three layers; A4 credential check behind MOS_369_2_A4 (R01, R25)
- [x] 369.2-03 Wave 0: tests/run-all-3692.sh, replay route, W1 closure test (R25, R01-R03)
- [x] 369.2-04 every perspective on the web slot rule; find-connections literature leaf (R03)
- [x] 369.2-05 audit not_applicable; research policy line retired with the ledger gate; --offline read directly (R01)
- [x] 369.2-06 the 9 fence-pinning tests moved (R01)
- [x] 369.2-07 Theo test moves A (R04)
- [x] 369.2-08 Theo test moves B: test-239 LEG 4, test-257 Arms 4/7/8, 354, 254 (R04)
- [x] 369.2-09 one run grant per run, exact strings on the card (R02)
- [x] 369.2-10 CLI, ambient, MCP, acceptance suites on run grants (R02)
- [x] 369.2-11 basket-card arms, docs, mirrors (R26, R02)
- [x] 369.2-12 W1 close: PB8-03 out of KNOWN, CHANGELOG; navigator reads the real-room run and cuts beta.61 (checkpoint; CUT 2026-10-05 as v2.0.0-beta.61 at 3aac790dc, receipt a47d99571, SUMMARY 03910777f)
- [x] 369.2-13 operations.cjs ledger, seven invariants (R05, R06)
- [x] 369.2-14 ledger wired into quick and deep; run.json.completion (R05)
- [x] 369.2-15 reserved counterevidence budget; status from operation ids; HARNESS-01 replay (R06)
- [x] 369.2-16 job-lines.cjs sentences; real-room-run reads completion (R07, R25)
- [x] 369.2-17 bad_slot:limiter and unused_slot:<name> before fetch (R10, R11)
- [x] 369.2-18 thin verdict counts matching records; REASONING.md when the section exists (R18, R19)
- [x] 369.2-19 every leaf fetches its own search; SR slots sent or refused (R09)
- [x] 369.2-20 lane_already_closed; entity-aware quotes with one correction window; contentHash pinned (R12, R13)
- [x] 369.2-21 four query kinds per question; sentences shaped never quoted whole (R16)
- [x] 369.2-22 quick cap reaches limiter leaves first or the card says it cannot (R14)
- [x] 369.2-23 field scan composed at plan time, first on the card (R17)
- [x] 369.2-24 round-0 field scan; contradicted limiter demoted (R17)
- [x] 369.2-25 keyed PatentsView source or provider_unavailable:patent (R08)
- [x] 369.2-26 provider preflight; doctor reachability matrix (R15)
- [x] 369.2-27 readReadinessCounts; Eureka judge-state sentence (R20, R24)
- [x] 369.2-28 analogy matcher reads SAPPhIRE encodings (R21)
- [x] 369.2-29 plan-run route for find-bottlenecks, find-analogies, find-connections, scout hsi (R22)
- [x] 369.2-30 every planner card names the job and the move; id lint (R23)
- [x] 369.2-31 SEED-118-shaped fixture room (R25)
- [x] 369.2-32 real-room-run takes several seeds; closure legs X0, RD, R355 (R25)
- [x] 369.2-33 closure legs D1-D12 and the rest (R25)
- [x] 369.2-34 closure green, completion report, VALIDATION flip, CHANGELOG; navigator reads both rooms and decides the cut (checkpoint)

### Phase 369.25: FeyMinto and Room Identity (spoken: 369.3a): the one authority, proven on the room and consumed by its nests (brief 2026-10-05 prove one authority; SEED-122) (INSERTED 2026-10-05, navigator: "bring it fw"; ROADMAP id 369.25 because the GSD tooling pads a letter suffix away, 369.3a would collide with 369.3)

**Goal:** The room identity lives in room.db (Room node + identity rows) and is the one owner every path reads; the working sequence create -> register -> bind -> inspect -> governed write -> read back -> restart -> inspect again passes on the CLI and the Windows shape with the brief's eight failure tests failing first for the real reason; FeyMinto (the per-folder reasoning layer, its name on every surface) is keyed to that identity (FEYNMINTO-07), asks Theo per nest which frameworks, operations and /mos: commands to consider (Part 8 handles only, provenance on the face, "not asked" never silent), marks each recommendation runnable here / instruction-only / assisted, and is the one path the navigation engine reads its next move from; the extracted contract (state, owner, evidence, legal transition, readback, failure behavior, projections) is mapped onto the Layer Contract. Design: .planning/briefs/2026-10-05-prove-one-authority/FEYMINTO-CROSS.md.
**Depends on:** Phase 369.2 wave 1 (the beta.61 cut); the rooms quick 261005-l9o. Ships as the cut after beta.61; 369.2 waves 2-4 follow it and carry the pattern.
**Amendments adopted (Lawrence, 2026-10-05, AMENDMENTS-RECONCILIATION-2026-10-05.md):** a ninth failure test, a session of work accumulating against a never-ready room, and the question why the heal-first net (graph-backfill.cjs step 0) did not fire; at least one readback per slice by a reader other than the writer; AN-01 (a null anchor on a successful filing gets a typed reason, never null); the Subject Audit as a slice with a test (a nest whose recommended frameworks share a premise renders the premise, never corroboration); owner the navigator, stop condition the design v2 practical test, 369.2 waves 2-4 proceed in parallel and are not gated on this phase.
**Requirements**: FZERO-01..02, RID-01..10, RFT-01..09, AN-01, HEAL-01..02, FEYM-01..07, TFACE-01..08, FBRIEF-01..06, FCLOSE-01..07 (52, minted at plan time 2026-10-06; table in 369.25-01-PLAN.md)
**Plans:** 27 plans (25 planned + gap-closure plans 26 and 27; CUT as v2.0.0-beta.63, tag at 563c24262, 2026-10-06)

Plans:

- [x] 369.25-01-PLAN.md - Phase 0 status table (read-only): referrers, affected version, never-ready repro and why step 0 did not fire, walk BEFORE; the never-ready fixture builder
- [x] 369.25-02-PLAN.md - the three re-pins with MOVING markers, run-all-36925 written once, the isolated-home helper
- [x] 369.25-03-PLAN.md - room identity owner API: write, read with typed not_ready (copy and in-place doors), repair without invented values, projections, Windows path normalization
- [x] 369.25-04-PLAN.md - AN-01: typed anchor reasons on artifact_file and claim_write
- [x] 369.25-05-PLAN.md - FeyMinto Theo ask over four theo-mcp reads (recommend_chain for framework_route), three handle-only allow rules
- [x] 369.25-06-PLAN.md - capability marker (runnable here / instruction-only / assisted) and the three command sources; the navigator table as data
- [x] 369.25-07-PLAN.md - birth commits the Room node and seven identity keys in STEP 2 and reads them back; projections; failure tests 2 and 8
- [x] 369.25-08-PLAN.md - Theo face renderer: provenance, not-asked lines, capability, three sources, why it fits, limitations, shared premise
- [x] 369.25-09-PLAN.md - heal net step 0 checks the room itself; never-ready recovery (failure test 9)
- [x] 369.25-10-PLAN.md - bound set add-and-primary everywhere, explicit unbind, binding results; failure tests 3 and 4
- [x] 369.25-11-PLAN.md - adapters, chain anchor and filing carry the room id; failure tests 5, 6, 7
- [x] 369.25-12-PLAN.md - FEYNMINTO-11 identity invariant and guardian validator; FEYNMINTO-01 on FEYNMAN, FEYNMINTO-12 on MINTO
- [x] 369.25-13-PLAN.md - readiness per operation, recovery card, session-start net; failure test 1
- [x] 369.25-14-PLAN.md - working sequence on the CLI and the Windows shape; doctor --icm-walk as the different reader
- [x] 369.25-15-PLAN.md - MINTO and FEYNMAN keyed to the room id with edit surfaces and the design v2 blocks
- [x] 369.25-16-PLAN.md - FeyMinto contract as part 7 of the generated CONTEXT.md
- [x] 369.25-17-PLAN.md - Theo face wired into BRAIN.md and birth; honest legacy labels; I8c untagged
- [x] 369.25-18-PLAN.md - next-move composition and the ten-block brief renderer; claim-state vocabulary
- [x] 369.25-19-PLAN.md - BRIEF.md materialized on the on-stop walk and after each regen
- [x] 369.25-20-PLAN.md - session start and context_assemble inject the first three brief blocks
- [x] 369.25-21-PLAN.md - decide and suggest_next read the next move from the face; footers point at it
- [x] 369.25-22-PLAN.md - the name FeyMinto on docs, doctor, heal and the recovery card
- [x] 369.25-23-PLAN.md - real-room FeyMinto leg and the negative leg; research refuses a room with no usable room.db
- [x] 369.25-24-PLAN.md - Step 2.6 gate requires the negative leg; the design v2 practical test
- [x] 369.25-25-PLAN.md - close: walk AFTER beside BEFORE, Layer Contract map, CHANGELOG, SEED-124, the beta.63 cut behind RULE 10 (checkpoint)
- [x] 369.25-26-PLAN.md - gap closure: WHAT CHANGED records new counterevidence (P5b); RECORD BASIS ignores FEYNMAN generated timestamp lines (P6)
- [x] 369.25-27-PLAN.md - gap closure (Larry's leg B): room_graph_lost for a re-minted empty graph; third negative-leg injection room_db_reminted; the gate checks it

### Phase 369.3: Reliable transitions: rooms, Accept, resume, admission control and hooks (execution-truth program, brief Phase 2) (INSERTED)

**Goal:** Every guard that correctly denies has a tested recovery: deny, perform the prescribed remediation, verify state, retry the original action. Room creation and switching work on Python 3.9 with room.db created and read back before success is reported (SEED-117: CODE-01, SW-01, SW-02, SW-20, ACT-01..04); the Accept action submits exactly once from mouse, keyboard and typed text and persists the decision (SEED-120 BUG-01, brief UI-02, HARNESS-06), with the human-only gate route of SEED-114; a session limit leaves a checkpoint a new session resumes from (REC-01, HARNESS-05); autonomous fan-out has admission control with reserved counterevidence and synthesis capacity (HARNESS-07); a presentation-hook failure degrades to text and never blocks a run (HARNESS-08); quote verification gets a correction window (SW-13, ACT-05); the instruction-returning room tools execute or refuse (SW-15, REV-03). Map: .planning/seeds/SEED-PROGRAM-execution-truth-2026-10-05.md.
**Requirements**: TBD (derive at plan time from the brief's tests 1, 13, 15, 17, 18, 19 and the register rows named above)
**Depends on:** Phase 369.2 (Phase 0 status table and the operation ledger). If 369.2 planning finds this phase more than a day away, CODE-01 (datetime.timezone.utc at four sites, stderr surfaced) ships first as a quick.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 369.3 to break down)

### Phase 369.4: Evidence inspectable: identity, approvals, reports, exports and observer mode (execution-truth program, brief Phase 3) (INSERTED)

**Goal:** The user can see and control the state around the engine. Every window names room, session, task, run id, version and state (SEED-120 UX-01, brief UI-01); every approval card shows each item, its type, destination, effect and default (UX-02, UI-03); the study-ready report is the default close (OUT-01, AI-04) with four item labels, method_output, source_verified_fact, derived_claim, testable_hypothesis, each with verification status and source tier (AI-07, annex C16 renderer); observer mode shows current step, why, providers, evidence accepted and rejected, decisions requested, remaining work, from harness events, never invented (UX-03, AI-03); answers from room memory name the room and the artifacts used (AI-05); empty, indexing, unavailable and unsupported states look different (UI-04); exports carry session id, ordered count, checksum and a privacy receipt with leak canaries (BUG-02, UI-05, UI-06); an operator objection becomes a versioned plan delta and marks dependents stale (HARNESS-12, annex C04, C07, C08); roll-up prerequisites are declared (SW-16); the workspace launch says what it did (SW-21).
**Requirements**: TBD (brief tests 14, 16, 22, 23, 25, 26 and the register rows named above)
**Depends on:** Phase 369.2 (the ledger the UI renders), Phase 369.3 (the transitions the UI reports)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 369.4 to break down)

### Phase 369.5: Error and policy contracts, and one name for Theo (execution-truth program, brief Phase 4 + SEED-119) (INSERTED)

**Goal:** The three Brain verbs give one verdict on one table of prompts (CODE-07, SW-10); edge writes validate both endpoints and name the missing one as unknown_node (CODE-08, SW-09, ACT-09); a lane closed by an empty fetch reports lane_already_closed (CODE-09, SW-12, ACT-10); the Jev judge parses its documented command, reports its key state in doctor and judges one fixture (CODE-10, SW-17, SW-18, ACT-11); refusals name the user-visible correction, not the plan operator (SW-22); and the Brain-to-Theo cutover is finished on every user-facing surface (SEED-119, rulings 2026-10-05): the name is Theo everywhere (server, help, errors, docs, decisions 1 and 5, Canon Part 8 wording by amendment; brain_* verbs keep aliases one release), and there is NO key on the Theo path at all (measured 2026-10-05: Theo answers tools/list and brain_stats with no Authorization header; the plugin's MINDRIAN_BRAIN_KEY gate, Bearer header, Tier 0 branch and no_key refusal are removed outright, first plan of this phase, quick if sooner), the legacy pws-brain-mcp connector retired by doctor --fix, the guard hook's legacy branch removed.
**Requirements**: TBD (brief tests 9, 10, 11, 12 and SEED-119's five decisions)
**Depends on:** Phase 369.2 (the Theo content-not-shape classifier lands there; this phase unifies the verbs around it)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 369.5 to break down)

### Phase 369.6: The Larry contract: voice and calibration (execution-truth program, AI behavior after the harness supplies true state) (INSERTED)

**Goal:** Larry speaks as Larry and claims only what the executed state supports. From SEED-116 and the annex: a turn names the job and the move, never a leaf id or a verdict code; a term is defined at first use and every pronoun has a referent (AI-01, GEN-01); pre-research narration is hypothesis language with evidence_status: pre-research, and "every", "only", "proven", "confirmed", "kills", "decisive" require a cited executed operation or canonical claim state (AI-06, AI-10, annex C09-C14, C19); internal convergence is called consistency (C13); a changed objective is a new hypothesis (C08); quantities are typed before they are compared (AI-09, C10); a correction repairs the artifact, records a room-scoped rule and is checked on the next output, never ending in an apology (AI-02, A03); a coverage checklist runs before a landscape is presented (AI-08); the framework dump and the em-dash do not return mid-session; the product prints nothing into the chat that is not Larry's line or silence (Stop trailer, host-voice banners, instruction-returning tools). Measured on three recorded sessions before and after, not on one.
**Requirements**: NS369.6-01..NS369.6-21 (phase-local ids minted at plan time from 369.6-CONTEXT.md; registered in `.planning/REQUIREMENTS.md` by plan 369.6-13 with the "minted at plan time" caveat, the Phase 270 precedent; covers brief test 16, the annex section 5 fixtures and the no-dump and narration detectors in lib/hmi)
**Depends on:** Phase 369.2 (true execution state is what calibration is calibrated to), Phase 369.4 (the report schema the voice fills)
**Plans:** 12/13 plans executed

**Waves are serial (Codex C9).** The plans share mutable verification state: the phase suite, `data/harness-manifest.json` and the git index. Of the two remedies the review names, serial waves are the cheaper one (no lock protocol between agents, no extra worktree), and the CONTEXT plan map already asked for serial waves. Each plan starts only when no tracked-file change from another task is in the tree.

Plans:

**Wave 1**

- [x] 369.6-01-PLAN.md - measurement script (L2 and L5 rules ported, section bytes), pure reply checks with a labelled corpus (original samples verbatim), the phase suite with an exact failing-leg baseline and its self-test, the immutable-source register, the BEFORE record

**Wave 2**

- [x] 369.6-02-PLAN.md - the rubric with the owner rulings, the operation block OP1 to OP5, the cells (rung 1 is the P method; shipped cells beside rungs 2 and 3), the comparison contract with an incomplete outcome, the isolation contract for every eval child, the Jev provenance gate, the eval runner

**Wave 3**

- [x] 369.6-03-PLAN.md - the identity constant, carrier parity with the mod label pin, the drift test with an explicit reference grammar, the holds-by test, the agent and skill budget tests, the KNOWN transition rule and the VERSION rule

**Wave 4**

- [x] 369.6-04-PLAN.md - doctrine presence, the 114 rubric fixed against the glyph, the panel thought pool through the shared checks, the one-next-move fixture (formatter leg; selection parity reported as pending integration)

**Wave 5**

- [x] 369.6-05-PLAN.md - the operation doctrine check, the isolated scratch-room operational probe (fence before execution, call-to-result evidence, approval order), the voice and operation BEFORE (fence hook, Codex-reviewed)

**Wave 6**

- [x] 369.6-06-PLAN.md - the voice-log denominator and template version, the shadow dump and narration detectors, doctor rates (Stop hook, Codex-reviewed)

**Wave 7**

- [x] 369.6-07-PLAN.md - one PwS identity sentence from one source on every carrier, the book punctuation rule, optional openers, the destijl carve-out (persona edit)

**Wave 8**

- [x] 369.6-08-PLAN.md - agent operating procedures move to references/personality/agent-operations.md with compact pointers (persona edit)

**Wave 9**

- [x] 369.6-09-PLAN.md - voice-first agent body: practitioner identity, Operating invisibly, Calibration, the closing rule, report mode, Theo as a named partner (persona edit)

**Wave 10**

- [x] 369.6-10-PLAN.md - the skill operator manual moves to three references; triggers stay inline (persona edit)

**Wave 11**

- [x] 369.6-11-PLAN.md - the skill stops teaching visible machinery: trace on request, silent Theo consult, no command cadence, plain examples (persona edit)

**Wave 12**

- [x] 369.6-12-PLAN.md - one static voice and operation line per CLI turn with an off switch (hook, Codex-reviewed)

**Wave 13**

- [ ] 369.6-13-PLAN.md - the close: final suite, BEFORE-to-final per cell with each comparison outcome, requirement rows, CHANGELOG naming changed instructions, the 369.7 split record, owner review (checkpoint)

### Phase 370: Review contract for /mos:grade and /mos:deep-grade: fixed student-facing shape, no internal names, a denylist lint that fails the output (promotes SEED-102)

**Navigator ruling (2026-10-01, relayed by the Theo session jsagi-f1):** "build a review contract into /mos:grade and /mos:deep-grade; seed it through plugin GSD." The paper author's verdict on an AI-generated 9-section student systems review (June 2025), verbatim: "Still too long. Too much jargon, including things none of us had any idea what they were talking about. 1-5 were good. 6 (tool analysis) is not necessary. 7 was incomprehensible, talking about tools that we did not understand. 8 was helpful. 9 was helpful, but too much of it."
**Goal:** Every student- or faculty-facing review the plugin writes has one fixed shape and zero internal vocabulary, and a code check (never a model judgment) fails the output when the reader-facing body carries an internal name. The jargon that leaked was our own machinery (agent class names such as SystemArchetypeAgent, "Network Analysis MCP", "INTERSECTIONAL SYSTEMS ANALYSIS FROM NEO4J DATABASE"): Larry's chat rule "never mention databases or architecture unprompted" failing on WRITTEN deliverables. Shape, in order, from the sections the paper author kept: Executive Summary; Reality Check; Faculty Questions (challenge questions); Expert Conversations (practitioner pushback); Research Validation + Reframe; Strategic Challenge (one consolidated big question plus reflection questions); cross-domain ideas at most 2, extras under an optional "For advanced students" note. Never a tool-analysis or methodology-score-by-tool section; never "improvement recommendations mapped to agents". Methods named only as taught in the course (Meadows' leverage points, causal loops, stocks and flows); any other term defined in-line in plain words or cut. Executive summary first, then 3 to 5 key revision points; bullets and bold for takeaways. Planning input: `370-INPUT.md`.
**Deliverables.** (1) The contract as data in the existing grading reference home (reuse before build, Canon Part 7), read by `commands/grade.md`, `commands/deep-grade.md` and `agents/grading.md`. (2) The denylist check beside the existing output lints, never a second linter framework (candidates measured 2026-10-02: `lib/core/tone-filter.cjs`, which already sweeps em-dashes and gates on audience; the Part 8 egress-guard pattern), applied to the reader-facing BODY only (frontmatter and provenance keep handles), failing the output on any `*Agent` class name, MCP, Neo4j, Brain, `/mos:`, Theo, graph or database names. (3) Tri-Polar: the contract and the check hold on CLI, Desktop and Cowork outputs alike. (4) No real student names in the repo (existing hard rule); fixtures use pseudonyms. (5) Acceptance rubric: the Lawrence review standard (short, executive summary first, taught terms only, no tool or agent names, no tool-analysis section); one before/after fixture review passes it and the pre-fix fixture fails the check.
**Requirements**: REV370-01 to REV370-12 (minted at plan time 2026-11-08)
**Depends on:** none (the grade surface is untouched since planting: zero commits to `commands/grade.md`, `commands/deep-grade.md`, `agents/grading.md` since 2026-10-01). Feeds the Academy feedback track and the Theo MOS-LEARNING docs (separate tracks, not this phase).
**Plans:** 11/11 plans executed (planned 2026-11-08; all 11 have summaries, owner answers recorded and applied by 370-04; acceptance record 370-ACCEPTANCE.md; carry-overs listed there: filing folder, dist rebuild at release, hook limits, human rubric items UNVERIFIED by code)

Plans:

- [x] 370-01-PLAN.md - tests first (RED): pseudonym fixtures, helper, runner with the found-equals-0 guard, schema, denylist-from-disk and rule tests (wave 1)
- [x] 370-02-PLAN.md - contract data and the pure check module, tests GREEN (wave 2)
- [x] 370-03-PLAN.md - answer gate and owner decision cards O1 to O8 (G1 to G3), every answer PENDING; ends at NEEDS_HUMAN (wave 3, not autonomous)
- [x] 370-04-PLAN.md - owner answers applied to the contract data, with a test that data and answers agree (wave 4, gated)
- [x] 370-05-PLAN.md - artifact_file refuses a review that fails the check (wave 5, gated O8)
- [x] 370-06-PLAN.md - optional PreToolUse hook for the Write tool, log-only or enforce (wave 5, gated O6B and O8)
- [x] 370-07-PLAN.md - Review contract section in the grading reference; grading agent returns an internal record (wave 5, gated G1)
- [x] 370-08-PLAN.md - pre-file CLI wrapper scripts/check-review-contract.cjs (wave 5, gated G1 and G2)
- [x] 370-09-PLAN.md - render step and pre-file check in grade and deep-grade, mirrors regenerated, frontmatter byte-stable (wave 6, gated G1)
- [x] 370-10-PLAN.md - doctor coverage-gate entry and static template lint (wave 7, gated O6A)
- [x] 370-11-PLAN.md - close: Tri-Polar parity test, Lawrence rubric record, release suite registration (wave 8)

### Phase 270: Memory and Context Operator MCP

**Goal:** Navigator observation, 2026-08-27: memory and context in this repo are scattered across many discrete MCP tools (`memory_event`, `graph_write`, `artifact_file`, `room_state_bound`, `graph_query`, `whitespace_scan`...) with no single thing owning the memory lifecycle end to end -- surfaced directly by this session's own finding that `~/.mindrian-user.md` (the promised cross-room "who is this user" file) has zero writers anywhere in the repo despite onboarding prose asserting it exists (Phase 267.1's GAP I-1, now Phase 267.2's W2). Theo's own package.json already frames itself as "MindrianOS's *consolidated* MCP server" for the Brain side -- the room side never got the equivalent treatment. Research this phase's actual shape: does consolidating room-side memory operations into one coherent "operator" surface (rather than many small tools) reduce real friction, or is the current fragmentation load-bearing (e.g. each tool's narrow scope is itself a Part 8 safety property, per `lib/mcp/*` tool descriptions -- verify before assuming consolidation is strictly better)? At minimum this phase should determine: (1) whether the cross-room identity write (Phase 267.2 W2's job) should be built as a first tool under this new operator rather than a one-off function, (2) whether Part 8's Brain-boundary enforcement (currently a documented convention, not a schema-level guarantee) can be made structurally enforced by a memory-operator tool's own input/output schema, and (3) how this interacts with Theo eventually becoming the consolidated Brain-side MCP -- does a room-side "memory operator" mirror that architecture, or is the analogy wrong because Brain content and room content have fundamentally different locality guarantees (Part 8: room data never leaves; Brain content is already remote by design).
**Corrected framing (post-research, 2026-08-27, from `270-RESEARCH.md`; the goal text above is kept verbatim as the ORIGINAL framing for the paper trail).** The question was aimed at the wrong layer. The IMPLEMENTATION is already consolidated: all 19 atomic memory/room tools route exclusively through `lib/core/navigation.cjs`, the single Part 9 chokepoint. What is fragmented is only the MCP tool-surface layer. Three corrections this phase carries and will not re-litigate: (a) **Part 8 is ALREADY triple-enforced** (import-graph isolation in `lib/core/navigation.cjs`, the per-job `privacy_mode` const in `data/brain-packet-schema.json` via `lib/core/navigation/packet.cjs:29-36`, and the runtime PreToolUse block in `scripts/part8-egress-guard-hook.cjs`), so sub-question 2's premise is factually wrong and Part 8 hardening is DE-SCOPED from the operator's justification; (b) **`alwaysLoad` is a SERVER-level flag** in `.mcp.json:6`/`:11`, not a per-tool one, so Phase 268's per-tool rubric is not expressible here and reducing the number and size of registered tool descriptions is the ONLY token lever this repo has; (c) the **"no walker exists" gap was overstated** - `walkFractalMemory` and `rollupSubRooms` both ship, plus `detectUnsentineledArtifactFolder`, and only a forest ROOT was genuinely missing. Design direction: NOT a `z.enum` mega-tool, but a thin operator that is mostly Resources, with every `F.1` write kept atomic and individually shape-declared. Sub-question 3 answered: **"mirror Theo" is EXPLICITLY REJECTED** - Theo consolidates over one already-remote read-mostly store; the room side is N room.db files across a nested forest with a hard cross-room-aggregation fence (`lib/core/navigation/edges.cjs:45`), human-gated promotion moments, and a never-leaves constraint. Sub-question 1 answered: **YES**, the cross-room identity write ships as `identity_write` under this operator (plan 270-11), built on `writeUserMdAtomic` UNMODIFIED - the mechanism already existed, only a caller was missing, so Phase 267.2 W2 must NOT build a second writer. **Not blocked by Phase 267:** every capability is buildable on the currently vendored `@modelcontextprotocol/sdk@^1.29.0`, with zero dependency on the blocked `ext-apps` pin.
**Requirements**: MEMOP-01..MEMOP-15 (phase-local working IDs minted at plan time; REGISTERED in `.planning/REQUIREMENTS.md` by plan 270-12, matching the Phase 266/269 precedent, with the same "minted at plan time" caveat carried on the rows)
**Depends on:** none directly -- cross-references Phase 267.2 W2 (the cross-room identity writer this phase's operator absorbs the MECHANISM half of; that phase still owns the TRIGGER) and Phase 268 (whose per-tool `alwaysLoad` rubric is corrected above, not reused). Sequencing relative to Phase 269 (moat shift) is not a hard dependency but worth planning after 269's credential model lands, since an entitlement check and a memory operator both touch the same MCP surface area.
**Plans:** 12/12 plans executed - PHASE COMPLETE (2026-08-27)

Plans:

**Wave 1** *(parallel; wave 1 ends RED by design - every `tests/test-270-*` pin fails until its implementation plan lands)*

- [x] 270-01-PLAN.md -- MEMOP-15: navigator decision gate. OQ-1 (DEPTH_CAP reconciliation, blocking wave 3) and OQ-2 (identity-write scope, blocking wave 6) answered once, early; OQ-3/OQ-4/OQ-5/OQ-7 recorded as dispositions; writes `270-DECISIONS.md` and no code
- [x] 270-02-PLAN.md -- MEMOP-01/02/09: `tests/run-all-270.sh` (glob discovery, found-eq-0 guard, Part 8 sweep, em-dash fence) plus RED pins for the Resource boot-binding defect and the born-wired connector gap
- [x] 270-03-PLAN.md -- MEMOP-03/04/05/06: the two source tripwires (no second walker, no hardcoded canonical 8 - the latter derives its own forbidden-literal list from `SECTION_NAMES` at runtime) plus the four-class classification and live-tree RED pins
- [x] 270-04-PLAN.md -- MEMOP-07/08: RED pins for the Phase 8 cross-room fence (read-only parameterized ATTACH, both edges tables byte-identical, apostrophe-bearing room name still contributes) and pre-room identity-write reachability under an isolated HOME. **COMPLETE (2026-08-27): Task 1 committed `d4976fc5`; Task 2 (`tests/test-270-identity-write.cjs`, the full 5-leg oq2-ship-caller shape) committed `efae71ea` after plan 270-01 ratified OQ-2.**

**Wave 2**

- [x] 270-05-PLAN.md -- MEMOP-02: fix the Resource boot-binding defect. `registerResources(server, ctx)` resolving per read through `lib/mcp/session-room.cjs`, so `room://state` and `room_state_bound` finally agree. Correctness before any new Resource (Pitfall P3)

**Wave 3** *(parallel)*

- [x] 270-06-PLAN.md -- MEMOP-09/10: OQ-5 closed. `detect_dual_path`/`extract_shallow` extracted into `lib/mcp/tools/dual-path.cjs` with declared hitl_shapes; registries regenerated; the tool-schema token BASELINE measured and exported
- [x] 270-07-PLAN.md -- MEMOP-04/05/06: `lib/core/icm-forest.cjs` - `discoverIcmForest` as a COMPOSITION of the two shipped walkers, `DIRECTORY_CLASSES` imported not restated, subset rooms normal, unsentineled folders surfaced and never promoted

**Wave 4** *(parallel)*

- [x] 270-08-PLAN.md -- MEMOP-03: `mos://tree` and `mos://room/{slug}/tree` Resources plus `lib/mcp/tree-watcher.cjs` - debounced `sendResourceListChanged` over already-vendored chokidar, directories not files
- [x] 270-09-PLAN.md -- MEMOP-11/12: `context_assemble` exposes `getRoomContext` (4 legs, already written, zero MCP surface until now) with its four budget knobs as bounded parameters plus an `estimate_only` cost-before-you-pay mode

**Wave 5**

- [x] 270-10-PLAN.md -- MEMOP-07/13: the graph-native additions. `findTransitiveSupport` (recursive CTE, reusing `findBlockingAssumptions`'s in-file pattern) and `findNearestSubRoomDecisions` (structural distance ACROSS the room.db boundary, read-only, no new ATTACH)

**Wave 6**

- [x] 270-11-PLAN.md -- MEMOP-08: `identity_write`, the first writer `~/.mindrian-user.md` has ever had. Deliberately non-room-scoped, `F.1`, built on `writeUserMdAtomic` unmodified. Ships the MECHANISM half only; Phase 267.2 W2 owns the TRIGGER

**Wave 7**

- [x] 270-12-PLAN.md -- MEMOP-10/14: OQ-6 blocking human gate answered **`keep`**, so the conditional `room_state_bound` retirement did NOT happen and Assumption A2 stays unverified and carried forward (a valid, complete outcome the plan named in advance). Shipped instead: the `listRooms` duplication plan 270-07 recorded is collapsed onto `lib/core/icm-forest.cjs`'s `listRoomRoots` (wire response verified byte-identical), and the measured AFTER/DELTA token number replaces the phase's token CLAIM with a subtraction

**Measured token effect (MEMOP-10, the phase's honest number).** `tests/test-270-tool-schema-budget.cjs` exports `BASELINE` (plan 270-06, frozen), `AFTER` (plan 270-12) and a derived `DELTA`, all three produced by the SAME exported `measure()` function so the result is arithmetic rather than assertion. **The phase net-INCREASED the tool-schema budget: 36 -> 39 tools, 28,669 -> 33,509 bytes, ~7,167 -> ~8,377 approx tokens (+1,210, +16.88 percent).** The three ADDED atomic tools (`context_assemble`, `graph_reason`, `identity_write`) account for the entire increase; the two tools plan 270-06 moved into `lib/mcp/tools/dual-path.cjs` were byte-neutral, and the one contemplated retirement was kept. Recorded in the direction it actually went, per Pitfall P2, which is about not ASSUMING a win rather than about producing one. What this number CANNOT see: the read surface this phase moved onto Resources (`room://state` fixed to resolve per read, `mos://tree`, `mos://room/{slug}/tree`) does not appear in `tools/list` and so costs zero against this budget while carrying real per-turn read capability. That is a reason to measure per-turn context next, not a reason to restate +1,210 as a saving.

**Carried forward (named owners, not dropped):**

- **OQ-2 (the identity-write TRIGGER):** Phase 267.2 W2, jointly with Phase 267.3 for hook-surface declaration jurisdiction. Phase 270 shipped the caller only, and records honestly that a model-invoked MCP tool is not by itself deterministic on a first install with no MCP session.
- **OQ-3 (is MCP-tool `hitl_shape` R16-mandated):** still open as a constitutional question. `docs/HITL-SHAPE-DECLARATION-CONTRACT.md` names four R16 surface classes and MCP tools are not among them. Phase 270 declares shapes anyway (correct under either answer) and plan 270-11 records the empirical observation of whether `scripts/check-shape-declaration.cjs` actually sees an MCP tool's declaration.
- **OQ-6 (Assumption A2, foreign-host Resource support):** RESOLVED AS A DECISION, still OPEN AS A FACT. Plan 270-12's blocking gate ran and the navigator's verdict was **`keep`**, so `room_state_bound` and its connector stay. Two of the three checks passed on the current build: no prose anywhere names the tool (`grep -rn "room_state" lib/mcp/runtime-instructions.cjs commands/ skills/ agents/` returns zero hits), and in-process Resource/Tool room parity holds (`tests/test-270-resource-session-room.cjs` leg 3). The third check, exercising `room://state` from a real foreign non-Claude-Code MCP host, was NOT run because no such host was available, which `270-VALIDATION.md`'s Manual-Only Verifications table had already recorded as having no automated harness. **Assumption A2 therefore remains UNVERIFIED and is carried forward, not quietly resolved.** Whoever next proposes retiring a Tool in favour of a Resource owns running that third check first; in-process parity is evidence about ONE host, and the Tri-Polar rule makes a same-process proof insufficient for a cross-surface retirement.
- **OQ-7 (canonical section-set expansion):** SURFACED ONLY, built by neither this phase nor any plan in it. TWO distinct sub-points, deliberately kept separate because they are different failure modes: (i) five candidate MISSING sections navigator-cited against the pre-MindrianOS Notion Data Room template - Meetings, Value Proposition, Marketing and Sales, Funding Options, Research Documents; (ii) a WITHIN-SECTION structure gap - `team-execution` is correctly canonical and hyper-critical, but its `SECTION_METADATA` entry (`lib/core/room-skeleton-scaffold.cjs:53`) is thin unstructured prose against real Mentor Profiles usage carrying role, domain-expertise, availability and cross-linking fields. The 4.1a schema-driven constraint this phase enforces is exactly what makes either change cost zero operator rewrite later.
- **Three remaining boot-bound MCP call sites** plan 270-05 deliberately left alone: `registerPrompts`, `registerCapabilities`, and the `roomDir` at `bin/mindrian-mcp-server.cjs:119`. Out of scope for a phase whose question is the memory/context surface.

**Dev-Research Compositing:** the durable reasoning trail belongs at `~/MindrianRooms/rethinking-mindrianos/research/2026-08-27-memory-context-operator/`, cross-linked back to this phase directory in both directions per CLAUDE.md's mandate. **Status: WRITTEN but NOT YET LANDED, and this is the one item keeping the phase from being fully closed.** Plan 270-12 authored the trail in full (the three corrections with citations, the Theo rejection and its locality reasoning, the langtalks honesty note with the four episodes and two arxiv papers named, the measured token delta, the OQ-6 verdict, and the deliberate non-builds) but the `scripts/write-scope-check` PreToolUse guard blocked the write: the registry's active room is `launchpad-02`, not `rethinking-mindrianos`. That is the room-context bleed already on the WATCH list, not a misfiling, so the guard was NOT bypassed. Landing it takes one navigator action, `/mos:rooms switch rethinking-mindrianos`, after which the staged file copies into place unchanged. Directory created; content staged; the repo-to-room half of the cross-link is this line, the room-to-repo half is in the staged file's header.

**Grounding honesty note:** the mandatory langtalks-graph-expert consultation ran and produced NO citable claim on any of the four navigator questions (all four returned `edges: []`, the known same-day zero-edges bug). In particular the corpus has no documented verdict EITHER WAY on tool-consolidation-versus-narrow-tools. This phase cites langtalks as neither support nor warning. Every design conclusion rests on this repository's own code with file:line citations.

### Phase 271: Bare Reference-Path Resolution Audit

**Goal:** A concurrent session's full RCA (`.planning/debug/file-meeting-missing-reference-files.md`, `kind: rca`, `status: fixing`, severity High) root-caused and fixed `commands/file-meeting.md`'s specific instance: 19 citations of `references/...` as bare paths instead of `${CLAUDE_PLUGIN_ROOT}/references/...`. Bare paths resolve against session cwd, not the plugin install directory -- this works by pure coincidence in this dev repo (which happens to have its own `references/` folder at its root) and fails in every real Data Room a user actually installs into, on all three surfaces (CLI/Desktop/Cowork). The RCA's own blast-radius section names this as a repo-wide PATTERN, not fixed elsewhere: "44 of 121 commands repo-wide share this exact bare-path bug." Independently re-confirmed this session via direct grep: 45 of 113 `commands/*.md` files match the bare `references/...` pattern (count differs slightly from the RCA's own denominators, likely a skills/-mirror vs commands/ counting difference -- re-verify the exact set at plan time, do not assume either number is final). This phase's job: audit each of the ~45 matches individually (a bare `references/` mention is not automatically a bug -- confirm each is actually a load-bearing citation the model would try to resolve, not prose mentioning the word), anchor every genuine hit to `${CLAUDE_PLUGIN_ROOT}/references/...` per the file-meeting fix's own pattern, regenerate skill mirrors via `build-skill-mirrors.cjs`, and add a repo-wide lint/test so this bug class cannot silently reappear (the file-meeting RCA's own fix only covers its one file; per this repo's Part 6 dog-fooding gap pattern, a fix that isn't paired with a structural guard tends to recur elsewhere).
**Requirements**: TBD
**Depends on:** none directly -- do NOT re-fix `commands/file-meeting.md` itself (already fixed and verified by the RCA's own session, 2 files changed, mirror-check 112/112, phase-265 gate suite 4/4). Cross-references Phase 270 (Memory and Context Operator MCP) since path resolution against the plugin install dir vs. session cwd is itself a context-management primitive question that phase's design should be aware of. Also worth checking whether this bug class extends beyond `references/` citations to other bare-path patterns (`scripts/`, `agents/`, `pipelines/`) before scoping the fix as references-only.
**Plans:** 5/5 plans executed. **Phase status: CLOSED-PARTIAL on 2026-08-27, COMPLETED by Phase 267.3 on 2026-08-28.** The partial history is kept rather than deleted, because the reason it closed partial is the finding.

- **What was true on 2026-08-27 (CLOSED-PARTIAL).** Four of the five plans (271-01, 271-02, 271-04, 271-05) were COMPLETE. 271-03 was PARTIAL at 28 of 45 command files and 63 of 94 citation sites, blocked on Phase 267.3 by a pre-existing `interactive_first_reward` linter gap that has nothing to do with path anchoring. Repo-wide the phase had anchored 103 of 134 sites; 31 remained (30 in the 16 held command files, plus `commands/doctor.md:262`). The anchoring gate was deliberately left RED rather than relaxed to make the board green, and `scripts/verify-release` read 31 passed / 1 failed because of it.
- **What is true now (2026-08-28, commit `fa2f1414`).** Phase 267.3 plans 04 and 05 cleared the block the honest way: 17 human-ruled `interactive_first_reward` declarations (04) and then the commit plus the last anchor (05). 271-03 is now COMPLETE at **45 of 45 files and 94 of 94 sites**; repo-wide the phase anchored **134 of 134 sites, 0 remaining**. `node scripts/check-plugin-path-anchoring.cjs --check` reads **VIOLATIONS 0** across all four surfaces, `bash tests/run-all-271.sh` is **PASS=4 FAIL=0**, and `scripts/verify-release` reads **34 passed / 0 failed / 2 warnings (36 checks), CLEAR TO RELEASE**. No gate, hook or allowlist was edited to get there: `git diff HEAD~1 -- scripts/check-plugin-path-anchoring.cjs scripts/hooks/ scripts/verify-release` is empty and `COMMIT_NO_VERIFY` was never set.

**Phase 271 outcome (added by plan 271-05, 2026-08-27).** The ROADMAP's own scoping text asked two questions. Both are now answered with measured numbers rather than estimates.

(a) **YES, the bug class extends beyond `references/`.** The gate's `--include-scripts` advisory tier measures **34 unanchored `bash scripts/` / `node scripts/` invocation sites** over the same four surfaces (30 commands, 3 hand-authored skills, 1 agent, 0 pipelines), plus **1 deliberate exclusion**. Three of the 34 sit in `commands/file-meeting.md` (lines 771, 978, 983, all `node scripts/wikilink-file.cjs`), which is the proof that the RCA's references-only fix did NOT make even its own file fully portable. The single exclusion is `commands/status.md:13`, `- Bash(node scripts/mos-status.cjs:*)`, an `allowed-tools` frontmatter permission matcher: a matcher DECLARES a pattern and never resolves a path, so counting it would be a false positive, and the exclusion count is printed in the gate's own output rather than swallowed. This class is MEASURED and REGISTERED here, not fixed, because a `Read` citation and a `Bash` invocation fail differently and need different verification (a citation fails silently and degrades output; an invocation fails loudly, and some are dev-only by design). It is registered as **Phase 274** below, carrying the count, the file:line evidence, and the ready-made `--include-scripts` measuring instrument.

(b) **The `/mos:radar` exclusion, ruled `option-d`.** All 5 `commands/radar.md` sites are excluded via a reasoned `ALLOWLIST` entry. The human's reason, verbatim: "/mos:radar is a dev-repo-cwd operator command: line 77 WRITES this file and lines 64/73/74 read and write the git-tracked data/capability-ledger.json it renders, so anchoring would redirect writes into references/capability-radar/changelog-cache.md and data/capability-ledger.json through ${CLAUDE_PLUGIN_ROOT}, which points at the plugin install cache that gets wiped on every update - these are genuine writes to a git-tracked source of record, not read-only citations, so this is a real exception, not a defect." `option-d` is `option-a` plus honesty: the residual read-side defect at lines 51, 52, 95, 99 is registered as `FOLLOWUP-271-R1` rather than dropped, and now has a scheduled home in Phase 274 below.

**Denominator reconciliation, in one sentence.** The RCA said "44 of 121 commands" (stale denominator: 121 was the command count when it was written, and the 44 was measured while `commands/file-meeting.md` was itself still unfixed), this ROADMAP said "45 of 113" (correct for its method but incomplete, since a backtick-only grep cannot see `commands/doctor.md:262`, a bare citation after the verb "See"), and the live gate measured **46 of 113 command files carrying 99 sites**, of which 5 are the allowlisted radar sites, leaving the 45 files / 94 sites plan 271-03 actually owns; the three numbers differ for exactly two independent reasons, denominator drift and files-versus-sites counting, and mixing them is what made the count look unstable.

**Release-gate wiring (271-05).** `scripts/check-plugin-path-anchoring.cjs --check` is now gate 10c in `scripts/verify-release`, fail-closed, sitting beside the `build-skill-mirrors.cjs --check` gate so the two markdown-surface gates are read together. It was proven to fire against an A/B temp fixture (exit 1 on a bare citation, exit 0 on the same line anchored) rather than assumed. **Consequence, stated so nobody is surprised: `scripts/verify-release` is now RED and a release cut is blocked until 271-03's remainder lands.** That is the gate working, not the gate misconfigured. Wiring into `doctor.cjs --acceptance` was deliberately omitted as a higher-traffic shared file with no added proof value.

**Plan-time audit findings (re-verified by direct grep, 2026-08-27):** the live blast radius is
larger than either prior denominator. `references/` bare citations: 45 `commands/*.md` files /
98 sites (`commands/file-meeting.md` correctly absent, already fixed at `242e32db`), 5
hand-authored `skills/*/SKILL.md` / 11 sites, 6 `agents/*.md` / 15 sites, `pipelines/` 0.
Total 56 files / 124 sites. All 41 unique cited targets exist on disk, so this is purely a
resolution-mechanism fix with no dangling citations. Two findings the ROADMAP's own scoping
questions asked for: (a) YES, the class extends beyond `references/` -- 31 unanchored
`bash scripts/` / `node scripts/` invocation lines remain repo-wide, including 3 in
`commands/file-meeting.md` (lines 771, 978, 983) that the RCA's references-only fix did not
cover; this phase MEASURES and REGISTERS that class and does not fix it, because a `Read`
citation and a `Bash` invocation fail differently and need different verification. (b) Two
surfaces are unreachable by mirror regeneration and must be hand-edited: the 4 command-less
skills (`larry-personality`, `room-passive`, `ui-system`, `pws-methodology`) and
`trending-to-absurd`, which sits on `build-skill-mirrors.cjs`'s `SKIP_LIST` (line 175). One
genuine exclusion candidate: `commands/radar.md` is dev-repo-cwd by design (line 77 WRITES into
`references/capability-radar/changelog-cache.md`, and lines 64/73/74 read and write the
git-tracked `data/capability-ledger.json`), so anchoring it would redirect a write into the
update-wiped plugin install cache -- routed to a human ruling in plan 271-02. **RULED
2026-08-27: `option-d`** - all 5 `commands/radar.md` sites excluded via a reasoned
`ALLOWLIST` entry, and the residual read-side defect at lines 51/52/95/99 registered as
`FOLLOWUP-271-R1` with a named owner rather than dropped. Live post-ruling sites to
anchor: **134** (the gate measured 139, not the 124 estimated above; the difference is
traced in `271-AUDIT.md` section 1).

Plans:

**Wave 1**

- [x] 271-01-PLAN.md - the anchoring gate, its fixture test, the phase aggregator, and the RED-baseline audit register (commits `e5855e5e`, `4618f9e5`, `b935cddb`, `cef8f045`; row checked by the 271-02 pass, which the 271-01 summary explicitly handed it to after the concurrent 270-12 agent stopped mutating this file)

**Wave 2** *(blocked on Wave 1)*

- [x] 271-02-PLAN.md - the `/mos:radar` dev-repo-cwd disposition checkpoint and the reasoned allowlist (commit `4061483e`; ruled **option-d**: all 5 radar sites allowlisted with a written reason, and the residual read-side defect registered as `FOLLOWUP-271-R1` with a named owner)

**Wave 3** *(blocked on Wave 2)*

- [x] 271-03-PLAN.md - **COMPLETE: 45 of 45 files, 94 of 94 citations anchored and committed** (commits `598fdb7c`, `78e434d2`, and the unblocking commit `fa2f1414` landed by Phase 267.3 plan 05 on 2026-08-28). It closed PARTIAL at 28/45 on 2026-08-27, blocked on Phase 267.3, and the sub-bullets below are that original record, kept verbatim.
  - **CLOSED 2026-08-28 by Phase 267.3.** Phase 267.3 is the phase that ruled the declaration question this plan correctly refused to guess: plan 267.3-04 produced `267.3-CLASSIFICATION.md` (the rubric plus 17 reasoned rows), the navigator ruled every row, and the ruling minted a ninth `REWARD_TYPES` member (`live_deliverable`) rather than force `publish` into a knowingly-false token. Plan 267.3-05 then anchored `commands/doctor.md:264` (DEVIATION-271-03-A, the no-backtick site) and committed all 34 held files - 17 commands and 17 mirrors - as `fa2f1414`, through the full pre-commit hook, `COMMIT_NO_VERIFY` unset. The `mva-rule-linter` arm that refused this exact commit in 271-03 passed on its own, unmodified. Anchoring gate: **VIOLATIONS 0**. `tests/run-all-271.sh`: **PASS=4 FAIL=0**.
  - **Post-ruling correction:** the live target is **94 sites across 45 command files**, not 93/44. `commands/radar.md` is excluded by the option-d allowlist and must not be edited by the sweep.
  - **DEVIATION-271-03-A:** the plan's 44-file list misses `commands/doctor.md:262`, a bare post-"See" citation with no backticks that a backtick-anchored sed cannot reach. `271-AUDIT.md` sections 1 and 2 already named it. The live set is 45 files / 94 sites.
  - **BLOCKED, navigator ruling 2026-08-27:** the pre-commit `mva-rule-linter` (hook lines 299-313) refused 17 of the swept command files because they carry no `interactive_first_reward` declaration. Proven pre-existing: `git log --all -S` returns **zero commits ever** touching that string in those files, and this sweep's diff touches zero frontmatter lines. It surfaced only because Phase 245-02 made the linter `--staged`-scoped (a debt ratchet), and a 44-file sweep is the first commit ever to stage them. **Ruled: close at 28/45. Do NOT bypass the hook. Do NOT declare values inside a mechanical path-anchoring phase** - per `lib/core/mva-rule-linter.cjs` binding decision B5 the field is a per-command design declaration whose value cannot be read off the file, and a first-pass guess already produced one demonstrably false declaration (`publish` is `hitl_shape: F.0` interactive, so `--none (scripting only)` would have been wrong).
  - **Held in the working tree, deliberately not reverted:** 16 command files (30 sites) with anchoring applied and verified, plus their 16 regenerated mirrors, plus `commands/doctor.md` unedited. Safe there - any session trying to commit them hits the same gate. Resume cost: stage-and-commit, one `doctor.md` prefix, one `build-skill-mirrors.cjs` run.
  - The 16: `analyze-systems`, `causal`, `challenge-assumptions`, `compare-ventures`, `deck`, `diagnose`, `find-connections`, `leadership`, `lean-canvas`, `mullins`, `pipeline`, `publish`, `score-innovation`, `show`, `suggest-next`, `systems-thinking`.
  - Full trace: `271-03-SUMMARY.md` and `deferred-items.md` (DEFERRED-271-D1) in the phase directory.

**Wave 4** *(blocked on Wave 3)*

- [x] 271-04-PLAN.md - **COMPLETE: 40 of 40 citations anchored across 17 files** (commits `cca1791b`, `5f4a6845`, `9d2b5e43`, `054cff88`). All three of its surfaces read `violations=0`.
  - **Landed, by surface:** 14 sites / 11 lines / 5 hand-authored skills (long fail-closed wrapper), 17 sites / 16 lines / 7 agents (short form), 9 sites / 9 lines / 5 pipeline stage files (short form). 36 changed line-pairs, added == removed on every file, pairwise purity 0 impure, 0 MISSING-TARGET.
  - **The plan's own 26-citation target was stale and was NOT used.** The live count was re-measured with the gate before any edit and came back 40, matching the post-ruling correction already recorded in this row. Three causes, all traced in `271-AUDIT.md` section 1: skills 11 -> 14 and agents 15 -> 17 are per-LINE vs per-SITE counting (three skill lines and one agent line carry 2 or 3 tokens each, plus `agents/larry-extended.md:121`, a bare post-"see" citation a backtick-only grep cannot see); pipelines 0 -> 9 because the plan-time glob was flat `pipelines/*.md`, which matches zero files.
  - **Task 1 outcome, the plan's named risk (T-271-10): CONFIRMED expands.** `${CLAUDE_PLUGIN_ROOT}` does work in `agents/*.md`. Source: Anthropic's own `plugin-dev` plugin, skill `plugin-structure`, `SKILL.md:291-294`, "Path Resolution Rules", which names "component files (commands, agents, skills)" explicitly. Corroborated by two shipped Anthropic agents already using it in agent markdown (`claude-security/agents/claude-security.md:13,21` and `plugin-dev/agents/plugin-validator.md:114,122`). One counter-signal recorded and answered. **Named blind spot:** the plan's first-choice sources (`claude-code-guide` agent, `claude-api` skill) were NOT reachable from the executor's tool surface, and no source states a negative, so the finding is grounding rather than proof by absence. Full record in `271-AUDIT.md` section 6.
  - **Added by 271-04:** a ruled anchor form for `pipelines/`, a surface no plan in this phase scoped. SHORT form, because `pipelines/` is not a Claude Code component type (stage files are read at RUNTIME by `commands/pipeline.md:120`, so neither form is expanded by Claude Code and no shell evaluates the long form's `:?` clause), and pipelines are never loaded by a foreign Agent-Skills host, which is the only reason skills carry the long wrapper.
  - **NOT blocked by the 271-03 blocker (verified live, not assumed).** The `mva-rule-linter` arm fires on `^commands/.+\.md$` only (hook line 300); 271-04's surface is zero command files. All four commits went in through the full pre-commit hook with no bypass. `skills/trending-to-absurd/SKILL.md` stayed divergent, so `checkSkipList()` still passes.
  - **The gate did NOT turn green, exactly as this row predicted.** Working tree reads **1** violation (`commands/doctor.md:262`), at HEAD **31** (30 held command sites + `doctor.md`). **Zero of that residue is 271-04's** - it is entirely 271-03's blocked work, verified untouched (`git diff --numstat -- commands/` still reads 16 files / 30 lines). `bash tests/run-all-271.sh` is PASS=3 FAIL=1, the one failure being that same anchoring arm. No gate was relaxed to improve the number (T-271-12 held).
  - **New deferred item: DEFERRED-271-D2.** `agents/larry-extended.md` declares `hitl_shape: F.1` AND `connector.excluded: true` simultaneously (Canon Part 11 contradiction). Pre-existing - 271-04's diff on that file is one body prose line, zero frontmatter. 1 of 53 advisory violations repo-wide, the other 52 in untouched `skills/*/SKILL.md`. Advisory only (WARN, exits 0). Natural home is the same declaration-backfill jurisdiction question already raised for Phase 267.3.
  - Full trace: `271-04-SUMMARY.md`, `271-AUDIT.md` section 6, and `deferred-items.md` in the phase directory.

**Wave 5** *(blocked on Wave 4)*

- [x] 271-05-PLAN.md - **COMPLETE: release-gate wiring, CHANGELOG, knowledge-base, compositing trail, and both follow-up registrations** (commits `1e104f0c`, `72972d2f`).
  - **Gate 10c is live in `scripts/verify-release`, fail-closed,** proven against an A/B temp fixture rather than assumed. It was wired already fail-closed, so no promotion step was ever owed: 267.3-05 only had to make the underlying condition true. **Re-measured 2026-08-28 after commit `fa2f1414`: `verify-release` reads 34 passed / 0 failed / 2 warnings over 36 checks, CLEAR TO RELEASE, and gate 10c prints "Every plugin-relative references/ citation is anchored (check-plugin-path-anchoring --check)".** (It read 31 passed / 1 failed on 2026-08-27, and a release cut was blocked until 271-03's remainder landed; the check total moved 32 to 36 because 267.3-03 and other phases added gates in between, so the two totals are not directly comparable and the stale 31/1 is not carried forward.) The two residual warnings are pre-existing and unrelated: 38 command render-quality warnings (over-long descriptions) and a missing CHANGELOG entry for the next version. The gate was NOT relaxed to make the board green (T-271-12 held for the second wave running, and again at closure).
  - **DEVIATION-271-05-A:** the plan's acceptance criterion 3 required a PASS line naming the anchoring gate. Unmeetable by construction, because the plan was written assuming waves 3 and 4 would both drive the tree to zero and wave 3 closed partial. The gate correctly FAILS on `commands/doctor.md:262` in the working tree (31 sites at HEAD). Recorded rather than papered over; the alternative was to make the gate advisory, which is the exact failure this phase exists to prevent.
  - **`doctor.cjs --acceptance` wiring deliberately omitted,** per the plan: it is a higher-traffic shared file and the release gate alone satisfies the RCA's named requirement.
  - **Bare-`scripts/` class registered as Phase 274** with its measured 34 sites, its 1 reasoned exclusion, its file:line evidence, and the `--include-scripts` instrument. **`FOLLOWUP-271-R1` given its scheduled home there too**, so the option-d exception's owed work is no longer code-only.
  - Room mirror: `~/MindrianRooms/rethinking-mindrianos/research/2026-08-27-bare-plugin-path-resolution/`, mirrored to `~/MindrianOS/research/`, cross-linked both directions and both links verified to resolve.
  - **Added by the 271-02 ruling:** must ALSO register `FOLLOWUP-271-R1` (split `/mos:radar` into a dev-only `--fetch` write path and a user-safe anchored read path). Owner: repo navigator. It is the residual read-side defect the option-d allowlist knowingly defers at `commands/radar.md` lines 51, 52, 95, 99. It already lives in code (`REGISTERED_FOLLOWUPS` in `scripts/check-plugin-path-anchoring.cjs`, referentially enforced) and in `271-AUDIT.md` section 4; 271-05 gives it a scheduled home here.

### Phase 276: Same-Disease Consolidation -- MCP + Local-Graph False-Success Deep Fixes (was: "MCP Tool Honesty - Triage and Close")

**Goal:** Navigator directive 2026-09-03: consolidate every currently-known instance of the "claims success/behavior it doesn't actually deliver" disease into ONE phase that fixes all of it, rather than leaving instances scattered across a closed phase's unfinished Criticals and separate follow-ups. This is the exact pattern this repo's own standing WATCH item names (`feedback_false_success_silent_skip_gates_academy_testers.md`, personal memory, OPEN since 2026-07-14) -- and Phase 273's own text already cross-referenced it verbatim: "C1 and C5 are both textbook instances of that exact class." Originally scoped narrower (MCP-tool-description triage only); broadened before planning began, so the narrower scope below is folded in, not replaced.

Two layers of the same disease, five concrete pieces:

**Layer 1 -- MCP tool-description vs. actual behavior (original scope):**

1. **[RECONCILED 2026-09-04, plan 276-16]** Triage and close every finding from `scripts/check-tool-honesty.cjs`'s live sweep. The measured sequence (superseding the original "9 findings" estimate, an arithmetic slip): **10** findings at the first live sweep (36 tools / 130 branches, quick 260903-ljj: 1 HIGH RISK -- `orchestration.scout` -- claims "ordinary reads and writes", falls through to a read-only reference echo -- 8 MEDIUM, 1 UNKNOWN); **24** after the D-1 detector fix (the dead `switch (command)` branch splitter, 5 HIGH RISK / 18 MEDIUM / 1 UNKNOWN, discovery totals unchanged at 36/130); and a final post-fix scan of **0 HIGH RISK, 12 MEDIUM, 0 LOW, 0 UNKNOWN, 119 OK** across 37 tools / 131 branches (`276-15-SUMMARY.md`), every non-OK row carrying a written disposition in `tests/fixtures/tool-honesty/276-dispositions.json`. For each finding: fix the real bug (the honesty-fix pattern already proven on `meeting`, commits `3a35f4f6`/`2f1f4cf3`/`86c2e1e1`), fix the detector if it's a false positive (never suppress via `ALLOWED_UNVERIFIED` without root-causing why), or correct the description if it's a genuine scaffolding-tool-by-design case.
2. Resolve the still-open real defect in `.planning/debug/meeting-file-meeting-false-success.md` (status `partial-close`): the Tri-Polar gap where Desktop/Cowork never reach Phase 150.8's real, verified DIKW meeting-filing pipeline (Claimify 4-pass extraction, typed claim writes, human-confirmation gate). Scope and plan the fix in this phase, or hand it to its own phase with a stated reason.
3. Decide whether to extend `check-tool-honesty.cjs` for the `extract_shallow`-class limitation (an argument-gated write invisible to its static description-vs-code scan, per `lib/mcp/tools/dual-path.cjs`) or accept it as a documented detector boundary. Note the checker's own declared scope (`scripts/check-tool-honesty.cjs` header comment) is `lib/mcp/tool-router.cjs` + `lib/mcp/tools/*.cjs` + `lib/mcp/contract-version.cjs` only -- it does NOT reach the substrate layer, which is exactly why pieces 4-5 below are a second, separate finding source, not something a wider checker run would have caught.

**Layer 2 -- local-graph substrate claims a status it doesn't have (pulled in from Phase 273, re-verified live 2026-09-03, confirmed still broken):**

4. **C4** -- the Node >=22.16.0 busy-timeout fix is applied at 1 of 35 `DatabaseSync` openers repo-wide (re-measured live: `grep -rln "new DatabaseSync(" lib/ scripts/` = 35 files; only `lib/core/room-db.cjs:259-260` passes `{timeout: 5000}`). `lib/core/lazygraph-ops.cjs:434` (the most-used opener, ~38 call sites) and `lib/core/cross-room-store.cjs:68`'s `withStore` wrapper are still unprotected. Phase 273 closed 2026-08-31 without landing this fix -- confirmed via `git log --since=2026-08-31 -- lib/core/lazygraph-ops.cjs lib/core/cross-room-store.cjs`, zero commits touching either file since close.
5. **C5** -- `lib/core/navigation/spine-events.cjs`'s `_emit` (lines 133-141, 214-222) still unconditionally reports `{ok:false, reason:'no_room_db'}` from its catch block despite the function proving the file exists via `fs.statSync` first, so a momentarily-locked or corrupt `room.db` still misreports as "no database" to the F-selector. Same live-grep/git-log confirmation as C4: untouched since Phase 273 closed.

Both C4 and C5 are the exact "propagation gap" Phase 273's own reviewer named as its real thesis ("several of the good fixes here were applied at exactly one site and never carried to their siblings... closing that propagation gap, rather than writing new code, is most of the work") -- and they are the SAME disease as pieces 1-3, one layer down: a write/read path silently reports success, or a wrong-but-plausible status, instead of the true state.

**Named related but explicitly OUT of this phase's scope (so nothing is silently dropped):**

- Phase 273's remaining 10 Major issues (M1-M3, M5-M7, M9-M12) -- design/maintainability tier, not the "claims success falsely" tier; candidate for a follow-up phase if the navigator wants them, not folded in here. **M8** (`RoomDbBusyError`'s documented retry contract has zero implementations) is the one Major worth a second look at plan time -- arguably the same disease (a documented contract nothing honors) and cheap to fold in if plan capacity allows; the planner should make an explicit in/out call on M8 rather than silently ignoring it.
- The standing `STATE.md` resync-clobber bug (20+ documented occurrences across this session and every prior handoff that touched it) -- same disease shape (a state-write tool call reports success, the write silently reverts moments later), but the code that produces it (`gsd-tools.cjs` / the state-sync path) lives in the separate `@opengsd/gsd-core` package under `$HOME/.claude/gsd-core/`, not this repo. Out of repo scope by the same logic Theo's tools are out of repo scope below -- name it, do not build a fix for it here, and consider it its own dedicated `/gsd-debug` session against gsd-core per the standing recommendation in every prior handoff that hit it.
- `FOLLOWUP-271-R1`/`FOLLOWUP-271-R2`/`FOLLOWUP-274-R1`/`FOLLOWUP-274-R2` (the `/mos:radar` read/write path split, the `status.md` matcher drift, the anchoring-fallback convention question) -- a different disease (bare-path cwd resolution, not claims-vs-behavior), already has named owners and homes in Phase 271/274's own `REGISTERED_FOLLOWUPS` mechanism. Not pulled in.
- Theo's own ~27 tools deserve the identical `check-tool-honesty.cjs`-style audit before its production launch as a standalone MCP service -- Theo's own repo's work, named here as an out-of-repo recommendation, not built in this phase.

Critical priority per navigator instruction, timed against Theo's approaching production deployment as a separate MCP service.

**Theo forward-compatibility (navigator ruling 2026-09-02, standing rule -- CLAUDE.md; re-measured live against `/home/jsagi/Theo` on 2026-09-03 for this entry):**

- **Where the flip actually stands.** Theo Phase 08.4 (remote hosting) CLOSED 7/7 on 2026-09-02, so the "no hosting story" blocker in the 2026-09-01 handoff is gone. Theo Phase 9 (Brain-Contract Cutover) is 11 of 12 plans done; the one open plan, `09-12`, IS the flip: one `MINDRIAN_BRAIN_URL` default change at `lib/core/brain-client.cjs:24` shipped in a MindrianOS-Plugin release (Theo D-03, all-or-nothing), then soak, then `pws-brain-mcp` decommission. That release is THIS repo's work. But Theo's own `09-MOS-LEARNING.md` `## Addendum 2026-09-02` rules the flip **NOT READY** on content grounds (Theo holds 57.8% of the Brain's named Frameworks, 2.4% of nodes, 5.1% of relationships, and has no standing mechanism to keep coverage current), so "upcoming" means structurally one plan away and content-gated, not scheduled. Plan against the CURRENT Brain; design so the flip is a smaller diff.
- **What the flip does and does not touch in this phase's scope.** Theo absorbs exactly 5 operational tools (`room_bind`, `graph_write`, `gate_render`, `gate_answer`, `chain_run`; Theo Phase 5, 9/9 plans, `src/mcp/operational/`). Per Theo's own `05-MOS-LEARNING.md`: "Only five of roughly thirty-four operational tools moved. The other twenty-nine stay served by `mindrian-os`, and both servers run side by side." So the `check-tool-honesty.cjs` findings (Layer 1) and the substrate fixes C4/C5 (Layer 2) land on code that STAYS in this repo after the flip -- they are not made moot by it. Both servers co-existing also means two callable `room_bind`s under different prefixes (`mcp__plugin_mos_mindrian-os__*` vs `mcp__theo__*`/`mcp__plugin_mos_theo__*`), which Theo flags as "the first thing to decide when a host config exists" -- not this phase's decision, but the planner must not assume a single server.
- **Description fixes do NOT auto-propagate to Theo.** Theo's five absorbed tools delegate to the plugin's handlers at call time (`src/mcp/operational/delegate.ts`, "the ONE place a MindrianOS-Plugin tool payload becomes an MCP CallToolResult"), so a BEHAVIOR fix in this repo flows through -- but each carries its OWN description constant on Theo's side (`ROOM_BIND_DESCRIPTION`, `GRAPH_WRITE_DESCRIPTION`, `GATE_RENDER_DESCRIPTION`, `GATE_ANSWER_DESCRIPTION`, `CHAIN_RUN_DESCRIPTION` in `src/mcp/operational/*.ts`). **Required at plan time:** cross-check the live checker output against those five names; any finding on one of them gets a named Theo-side mirror task (coordinated, not executed from this repo, per Theo's D-04 discipline), otherwise the plugin's fix leaves Theo's catalog carrying the old wrong text.
- **Theo already tracks this exact disease, under its own name, and has a partial detector.** `delegate.ts` names "a FALSE FAILURE, the mirror image of the false-success class this project tracks" (measured live three times: `room_bind` reported a malformed payload for a bind that had ALREADY TAKEN EFFECT). Theo's guard is its chokepoint-audit rule set (rule 5 greps the SDK error-flag literal; rule 15 covers the throw path) -- and rule 5 itself once "reported green over a live violation of the invariant it exists to protect" (Theo `05-REVIEW CR-01`). That is a regex-over-error-shape audit, not a description-vs-behavior scan; Theo has zero mention of `check-tool-honesty` anywhere. Theo's real tool count is **28** (23 `registerContentTool` + 5 `registerOperationalTool`), not "~27". The out-of-repo recommendation therefore has a concrete shape: port the `check-tool-honesty.cjs` methodology to Theo as a SEED in Theo's own `.planning/seeds/` (via that repo's `/gsd-capture`, navigator-approved), citing this phase, before `09-12` authorizes the flip. Not built here.
- **Flip-day same-disease items that live in the plugin but OUTSIDE the checker's scan (`lib/mcp/` only) -- the planner must make an explicit in/out call on each, not skip them silently:** (a) Theo's `09-MOS-LEARNING.md` states "`mode_signals` no longer arrives... The tool description text that promises it is now wrong" -- a description-vs-behavior mismatch in the plugin's Brain shim (`bin/mindrian-brain-mcp-client.cjs` DirectiveEnvelope wrapper) that becomes live at flip; (b) "Incumbent-schema Cypher returns honest empties, not crashes" (`enrichCausalEdges`, `hatAwareRecommend`, `suggestValidationSteps` match zero rows against Theo's labels) -- honest at the tool boundary, but any caller that renders an empty as "no findings" turns it into the false-negative flavor of this disease; (c) `05-MOS-LEARNING.md`: `graph_write`'s stale-version check "fails open on a missing node, deliberately... Do not read a pass here as proof the node existed" -- a documented false-pass on the plugin's own reasoning, worth a one-line honesty note in the tool description at minimum. Already CLOSED and not to be re-fixed: `brain-client.cjs`'s silent-empty `brain_query` return for Theo's `{rows, diagnostics}` shape (`719f4499`/`21fdd7bc`, then made loud for any unrecognized shape in `f264c843`/`8aca8af7`).
- **Adjacent, owned elsewhere, named so it is not mistaken for this phase's gap:** `BRAIN_TOOL_MATCHER` (`lib/core/brain-response-sanitize.cjs:61`) matches only `mindrian-brain|pws-brain-mcp` -- after the flip the Part 8 response-sanitize hook would silently NOT fire on `mcp__theo__*`. That is a silently-skipped gate (the other half of the standing WATCH item) but it sits on Theo's named 7-file plugin adaptation list (`BRAIN_TOOL_MATCHER`/`hooks/hooks.json`, plus `scripts/probe-brain-contract.cjs`, `lib/brain/chain-recommender.cjs`, `lib/core/enrichment-queue.cjs`, `bin/mindrian-brain-mcp-client.cjs`, `lib/core/resolve-brain-key.cjs`, `data/brain-surface-contract.json`; 6 of 7 still untouched), which is the flip-adaptation work of Phase 267/269, not this phase. No reply was ever found to the 2026-09-01 question of whether to start that adaptation now or hold for 08.4 -- with 08.4 now closed, that question is live again and belongs to the navigator.

**Research correction (276-RESEARCH.md, committed `52985ea5`, 2026-09-03) -- read before trusting the counts above:** the live sweep at HEAD is **10** findings (1 HIGH / 8 MEDIUM / 1 UNKNOWN), not 9 -- the "9" was an arithmetic slip. More importantly, **the checker's `switch (command)` branch splitter is dead code and has never split a single branch**: `splitBranches` runs `/\bcase\s+/` over the masked text where string literals are blanked to spaces, so `\s+` swallows the case value and every label is rejected (`scripts/check-tool-honesty.cjs:529, :538-541`). `room_state` (5 branches), `room_content` (15), `room_graph` (13) were all graded against their whole handler body. A one-line fix takes the sweep from 10 to **24** (5 HIGH / 18 MEDIUM / 1 UNKNOWN), including 4 hand-verified new HIGH RISK defects in `room_content` (description at `tool-router.cjs:738` calls it "the WRITE surface (new-project, setup, file-opportunity, create-funding, invoke-persona)"; `:756-773` is a four-label read-only reference echo, and `personaOps.invokePersona` at `lib/core/persona-ops.cjs:550-571` is read-only). `orchestration.scout` CONFIRMED (`tool-router.cjs:1623-1655`): the claim is true of the CLI `/mos:scout` and false of the MCP handler -- the third instance of one disease after `rooms-open` and `file-meeting`. **Sequencing rule for the planner: fix the detector first (RED test against the pre-fix splitter, per the `209b604f`/`75278850` precedent), re-run, then triage the 24. Any plan whose first task edits a description string is closing the wrong list.** Also: local `main` is 5 commits ahead of `origin/main`, 0 behind, and the 4 commits that BUILT the checker are among them -- a session pulling origin today has no `scripts/check-tool-honesty.cjs`.

**Locked decisions (navigator, 2026-09-03, so the planner does not re-open them):**

- **D-276-1 (navigator ruled via card):** the meeting-filing Tri-Polar gap STAYS in this phase. Its fix is blocked on an unruled vocabulary decision (the DIKW rungs in `lib/conversation/operator.cjs` `EPISTEMIC_LEVELS` vs `ALLOWED_EPISTEMIC_TYPES`'s 10 members at `lib/core/node-insert.cjs:113` vs `knowledge_type` -- CLAUDE.md already names the first two as "STILL two unbridged vocabularies") plus a new MCP `writeClaimNode` primitive and `gate_render`/`gate_answer` wiring. So: **wave 1 is a navigator decision plan on the vocabulary mapping** (Phase 270-01 precedent, writes a `276-DECISIONS.md`, no code), and the pipeline build is a LATER wave gated on that ruling, structurally unable to block the Layer-1 / Layer-2 fix waves. Splitting it out was rejected because splitting is exactly how C4/C5 got orphaned.
- **D-276-2:** "close all findings" means every one of the 24 gets a written disposition (real fix / detector fix / description correction), each verified by re-running the checker, never by assertion. MEDIUM and UNKNOWN cannot be suppressed today (`check-tool-honesty.cjs:1162` gates `ALLOWED_UNVERIFIED` on HIGH_RISK only) and this phase adds NO new suppression path; a proven false positive is a detector fix, not an allowlist entry.
- **D-276-4 (second research pass, `e38e056a`):** C4's fix shape is **option-only** at `lib/core/lazygraph-ops.cjs:434` and the other Group-A room.db write openers -- NOT routing them through `openRoomDb`. The researcher's opener recommendation (A9) was overruled: `openRoomDb` is async, returns `{db, conn}` against 38 call sites, and runs the 7-step migration chain on every open, which is the same ~40-file regression shape Phase 273 D-01a already rejected for the `ok` flip. Routing `lazygraph-ops` through `openRoomDb` (which would also close M12 and C2's residue) is registered as a NAMED follow-up of this phase, not silently dropped. Group C/D read-only and `:memory:` openers are explicitly EXCLUDED with the reason stated (`room-db.cjs:251`, WAL readers never block writers). Phase 273's own `273-CONTEXT.md` D-02 registered C4/C5 "as a fast-follow phase, not silently dropped" -- **this phase IS that fast-follow**, and its plans say so; D-05 also hands this phase the `SUBSTRATE-BASELINE.md` reconciliation (it currently states 195, 208 and 205 in three places).
- **D-276-5:** the C5 task carries `getCurrentJTBD`/`getCurrentOperator` (the F-selector path the researcher flagged as A11, unread) as mandatory `read_first`, and its fix is the return-shape variant (`room_db_busy` / `room_db_broken` reasons, `err.name` checked before `instanceof` per `room-db.cjs:158-166`) since `spine-events` cannot re-throw. M8 is IN as its smallest piece: correct the `room-db.cjs:150-153` comment, because `timeout: 5000` already is the retry.
- **D-276-6 (Theo):** of the 24, only `gate_render` lands on a Theo-absorbed tool, but `gate_answer` (1462 vs 1152 bytes) and `chain_run` (1113 vs 1006) descriptions have ALREADY diverged from Theo's constants at Theo `83a1ce2` -- Theo's `gate_answer` predates the `SOURCED_FROM`/`USES_FRAMEWORK` clause from `2c8dfddf`. The five-constant byte-diff is a skip-when-absent, non-blocking signal in this phase's validation, and the Theo-side SEED recommends a TS-AST port of the methodology (a direct run of the current checker against Theo scans zero tools and reports OK).
- **D-276-3:** an in-memory gate-ledger mint is not persistence. `gate_render`'s disposition is a description correction ("mints an in-memory gate id, persists nothing"), not adding `minted` to `STRONG_VERBS` to flip it HIGH RISK. Because `gate_render` is one of Theo's 5 absorbed tools, this correction gets a Theo-side mirror task.

**Requirements**: TOOLHON-01, TOOLHON-02, TOOLHON-03, TOOLHON-04, TOOLHON-05, TOOLHON-06, TOOLHON-07, TOOLHON-08, TOOLHON-09, TOOLHON-10, TOOLHON-11, TOOLHON-12, TOOLHON-13, TOOLHON-14 (minted in `276-RESEARCH.md`'s requirement table, distributed across the 16 plans below, registered in `.planning/REQUIREMENTS.md` at phase close by plan 276-16, per the Phase 272 `PYPORT-` / Phase 273 `CHOKE-` / Phase 274 `ANCHOR-` precedent)
**Depends on:** none technically. The ROADMAP previously read "Depends on: Phase 275" -- verified 2026-09-03 to be spurious: Phase 275 (room-schema-by-ICM-layer) has no substantive link to MCP/substrate false-success fixes, is itself gated and not yet plannable (blocked on Phase 270's OQ-7), and this line matches the known `gsd-tools.cjs query phase.add` heading-boilerplate pattern already caught once for this same phase entry, not a real dependency (same disclosure pattern as Phase 272's "sequenced after Phase 271 only because registered the same session, not a real dependency"). Corrected here rather than left to silently block planning.
**Plans:** 16/16 plans executed (complete 2026-10-02; verification gaps_found 12/14 at fd1092ee5, TOOLHON-02 ledger drift since closed by 267-08 re-freeze 42/136; TOOLHON-14 substrate baseline re-measure pending at the Phase 267 close; TOOLHON-07 Desktop routing owned by `.planning/debug/desktop-session-binding-fallback.md`)

Plans:

**Wave 0** *(test infrastructure; RED by design, parallel, zero files_modified overlap)*

- [x] 276-01-PLAN.md - `tests/run-all-276.sh` (glob discovery, found-eq-0 guard provable via `TEST_276_PREFIX`, Part 8 sweep, no-em-dash fence), the synthetic `switch (command)` fixture, and the RED proof that `splitBranches` is dead code (TOOLHON-01, TOOLHON-05)
- [x] 276-02-PLAN.md - the two Layer 2 held-lock tests, both REUSING the shipped `tests/helpers/room-db-lock-holder-236.cjs` rather than authoring a second lock helper. C4 asserts an elapsed-time floor, not a return value; C5 pins `room_db_busy` / `room_db_broken` and resolves RESEARCH A11 by reading the two getters' catch bodies (TOOLHON-09, TOOLHON-10, TOOLHON-11)
- [x] 276-03-PLAN.md - the two Layer 1 description pins, measured over the wire: `orchestration.scout` (F-1) and `room_content` (F-11..F-14), both forbidding the false claim BY LITERAL and requiring a SUBSET of the two shipped disclosure markers (TOOLHON-03, TOOLHON-04)
- [x] 276-04-PLAN.md - the two-directional ledger diff, the `ALLOWED_UNVERIFIED` contract made structural, and the skip-when-absent non-blocking Theo parity signal pinned to Theo `83a1ce2` (TOOLHON-02, TOOLHON-06, TOOLHON-12)

**Wave 1** *(blocked on Wave 0)*

- [x] 276-05-PLAN.md - **the navigator decision plan (D-276-1), `autonomous: false`, writes `276-DECISIONS.md` only, no code.** OQ-276-1 rules the three-vocabulary collision (`EPISTEMIC_LEVELS` vs `ALLOWED_EPISTEMIC_TYPES` vs `KNOWLEDGE_TYPES`); OQ-276-2 rules the claim-write surface shape and the gate placement. Restates D-276-1..D-276-6 as dispositions of record (TOOLHON-07)
- [x] 276-06-PLAN.md - **the D-1 GREEN fix in a commit separate from 276-01's RED commit** (`209b604f`/`75278850` precedent), the false verification claim inside the honesty checker corrected, the B-1..B-6 boundary enumeration (B-6 newly minted), and the disposition ledger frozen against the post-fix sweep (TOOLHON-01, TOOLHON-05, TOOLHON-06, TOOLHON-02)

**Wave 2** *(blocked on Wave 1; four plans, disjoint file trees)*

- [x] 276-07-PLAN.md - detector triage: the command-name-in-enumeration guard (F-2..F-8), the negation-window fix and the one-level barrel re-export hop with `resolveRepoLocalPath` containment proven by a negative case (F-10 A and B), the `includes()` dispatch half of B-4, and the WEAK-tier sibling-writes ruling recorded at the decision site (TOOLHON-02, TOOLHON-05)
- [x] 276-08-PLAN.md - the `lib/mcp/tool-router.cjs` description fixes: `orchestration.scout`, `export` and `room_content`, plus the revised NOT-EXECUTED membership rule ("does the description claim it", not "does it mutate and lack a branch") and every false completion assertion removed (TOOLHON-03, TOOLHON-04)
- [x] 276-09-PLAN.md - C4 option-only propagation per D-276-4 at Group A and Group B, with Groups C and D excluded quoting `room-db.cjs:251`, the census re-measured at execution time, and the `openRoomDb` re-route registered as a named follow-up at the code site (TOOLHON-09)
- [x] 276-10-PLAN.md - C5 return-shape variant at BOTH `_emit` sites through one shared helper, `err.name` before `instanceof`, the F-selector getters resolved by measurement, the run-time `no_room_db` census, and M8's comment correction proven comments-only (TOOLHON-10, TOOLHON-11, TOOLHON-14)

**Wave 3** *(blocked on Wave 2)*

- [x] 276-11-PLAN.md - `gate_render`'s in-memory-mint disclosure per D-276-3 (no `STRONG_VERBS` widening), `graph_write`'s CAS fail-open disclosure on the `read_version` describe (boundary B-6 territory), and the Brain shim's DirectiveEnvelope correction. The honest-empty trio stays OUT of the code-fix scope as a re-measured recorded finding (TOOLHON-13, TOOLHON-02)
- [x] 276-12-PLAN.md - the claim-write MCP primitive, RED then GREEN, routed through `lib/core/node-insert.cjs` with `writePathRefusal`, its success shape constructed FROM the write's own result, born wired with a shape chosen from the contract, and honest on the checker's first sweep (TOOLHON-07)

**Wave 4** *(blocked on Wave 3)*

- [x] 276-13-PLAN.md - the Theo parity run with the commit re-pinned at execution time, every divergence classified as caused-by-this-phase or pre-existing, and the coordinated SEED recommending a TS-AST port with the zero-tools-scanned false-success warning up front (TOOLHON-12, TOOLHON-13)
- [x] 276-14-PLAN.md - the meeting filing path wired through `gate_render` / `gate_answer`, confirmation verified against `room.db` rather than a response, the per-branch `**filed: false**` decision stated, and `references/meeting/filing-protocol.md`'s gap enumeration corrected to match the code (TOOLHON-07)

**Wave 5** *(blocked on Wave 4)*

- [x] 276-15-PLAN.md - `SUBSTRATE-BASELINE.md` regenerated by its own script resolving the 195/208/205 drift (Phase 273 D-05's deferral, now due), the ledger re-frozen against the post-fix scan surface, and the full gate set reported as a DELTA with the advisory posture confirmed unchanged (TOOLHON-14, TOOLHON-02)

**Wave 6** *(blocked on Wave 5)*

- [x] 276-16-PLAN.md - phase close, `autonomous: false`: register TOOLHON-01..14 with measured evidence, reconcile the ROADMAP count and plan list, CHANGELOG, seven-plus named follow-ups each with an owner, the meeting-RCA disposition, the dev-research compositing trail in both homes, and a **blocking human verification of Desktop or Cowork meeting filing against `room.db`** (TOOLHON-07, TOOLHON-08, TOOLHON-02)

**Carried forward (named owners).** Phase 273's C4/C5 were deferred and nearly orphaned once
already; this phase's own deferrals get a home here instead, following the Phase 267.3
"SCOPE, explicit" and Phase 271 `REGISTERED_FOLLOWUPS` shape:

- **Route `lazygraph-ops.openGraph` through `openRoomDb`** (D-276-4's named follow-up, would
  also close Phase 273's M12 and C2's residue). Deferred because `openRoomDb` is synchronous
  and returns a bare handle while `openGraph` is async and returns `{db, conn}` across
  roughly 50 call sites (re-measured live by `276-09`, up from the plan's own ~38 estimate),
  and because it runs a 7-step migration chain on every open -- the same ~40-file regression
  shape Phase 273 D-01a already rejected. Owner: repo navigator.

- **The Theo-side TS-AST checker port**, filed as
  `docs/2026-09-03-THEO-SEED-tool-honesty-ts-ast-port.md` by plan `276-13`, to be captured as
  a SEED in Theo's own `.planning/seeds/` via that repo's `/gsd-capture`, before Theo plan
  `09-12` authorizes the flip. Owner: whoever works the Theo repo. Never executed from here
  (Theo D-04).

- **The `gate_render` Theo mirror task** (the one description this phase changed on a
  Theo-absorbed tool: adopt the plugin's corrected sentence at
  `src/mcp/operational/gate-render.ts:89-93`, quoted verbatim in the SEED document above),
  plus the `gate_answer` pre-existing divergence (offset 585, plugin 1462 / theo 1152 bytes,
  independently confirmed pre-existing by a zero-count grep against Theo's own source,
  reported but not registered as a second mirror task by `276-13`). Owner: whoever works the
  Theo repo.

- **The `STATE.md` resync-clobber bug** as a dedicated `/gsd-debug` session against
  `@opengsd/gsd-core` under `$HOME/.claude/gsd-core/`, not this repo. Sixty-plus documented
  occurrences across this session and every prior handoff that touched it (up from the
  20+ this ROADMAP entry originally cited). Out of repo scope by the same logic Theo's tools
  are out of repo scope. Owner: repo navigator.

- **The operator-cap comparison against the DIKW rungs** (`epistemic_type` vs.
  `lib/conversation/operator.cjs:133` `EPISTEMIC_LEVELS` / `:138` `OPERATOR_EPISTEMIC_CAP`),
  OQ-276-1(d): ratified as scoped OUT of this phase by the navigator (`276-DECISIONS.md`
  OQ-276-1), the knowledge_type -> epistemic_type mapping direction only was built (`276-12`).
  This close-out's own human verification (Task 3 below) is where the navigator can confirm
  the proposed mapping table's row content, which is executor-proposed and not yet
  navigator-ratified. Owner: repo navigator.

- **The two sibling `no_room_db` sites**: `lib/core/breakthrough/scanner.cjs:124` and
  `lib/core/navigation/lens-nodes.cjs:254` (whose own header comment literally says "mirrors
  spine-events"), discovered by `276-02`'s run-time census and re-confirmed present by
  `276-10`'s own Group E run, sharing the identical catch-and-mislabel shape
  `lib/core/navigation/spine-events.cjs` had before this phase's own C5 fix. Owner: repo
  navigator.

- **The `NOT EXECUTED.` literal detector gap**: `classifyBranch`'s `hasBanner` check
  (`scripts/check-tool-honesty.cjs`) recognizes `noWriteBanner()`/`**filed: false**` but has
  no equivalent recognition of the `NOT EXECUTED.` banner literal, so every command wired
  into `UNIMPLEMENTED_MUTATING_ORCHESTRATION` relies entirely on a claim-free description to
  read OK; the banner itself earns no detector credit. Found by `276-08`. Owner: whoever next
  touches `scripts/check-tool-honesty.cjs`.

- **The honest-empty trio at flip time**: `enrichCausalEdges` (zero production callers today,
  two prose-only references), `hatAwareRecommend` (one caller, pipes raw JSON, no rendering
  layer) and `suggestValidationSteps` (one caller, returns an explicit
  `{enriched:false,steps:0}` on empty) all return honest empties against Theo's labels today,
  but the first future caller inherits an un-audited empty-versus-absent contract at exactly
  the moment the Theo flip makes empties the common case. Re-measured and confirmed unchanged
  from `276-RESEARCH.md`'s original characterization by `276-11`. Owner: repo navigator / the
  first future caller.

- **The `~/.mindrian/card-fire-reached.json` debris entry** `claim:test-session-276-12:3d693cca`,
  left by `276-12`'s pre-hermetic test run before that plan's own Deviation 2 fix pinned
  `MINDRIAN_ROOMS_HOME` to a scratch directory. User-state debris, named here for cleanup per
  this plan's own phase_rules; `~/.mindrian` was deliberately NOT edited by this plan.
  Verified at this plan's own execution time: `~/.mindrian/card-fire-reached.json` now reads
  `{}` (2 bytes), so the entry is already absent -- likely cleared by ordinary process since
  `276-12` ran, not by any action this plan took. Owner: repo navigator, if it ever recurs.

- **Worktree-per-session as the structural answer to the three collision classes** this phase
  met firsthand in its own shared working tree: the git-index race (`276-15`'s Task 1 commit
  absorbed into an unrelated Phase 339 commit, `e484f4b3`), the STATE.md resync-clobber
  (multiple plans in this phase hand-corrected `percent` after a concurrent session's
  legitimate write), and the room-registry bleed that blocks the compositing write below.
  Documented here as a recommendation only, not built (out of this repo's scope; the fix
  lives in how sessions are spawned, not in this codebase). Owner: repo navigator /
  `@opengsd/gsd-core` direction.

- **Hardening `check-tool-honesty.cjs` to `--strict`.** The quick-260903-ljj SUMMARY names
  this as available only after the finding list is empty. The live list is not empty by
  design (D-276-2: MEDIUM stays permanently visible, never suppressible) -- 12 MEDIUM rows
  remain, all with a written `documented-no-action` disposition (`276-15-SUMMARY.md`).
  Whether that residual MEDIUM count is "empty enough" to harden the gate is a navigator
  decision, not a planner one. Owner: repo navigator.

- **`cross-room-store.cjs` / `cross-room-umbilical-closer.cjs`'s fallback swallow.**
  `276-09`'s busy-timeout fix narrows the contention window but `withStore`/
  `withRejectionStore`'s `catch (_e) { return fallback; }` still cannot distinguish a busy
  outcome from any other failure at the caller. Changing the fallback contract is a
  caller-visible behavior change, out of `276-09`'s option-only scope. Owner: repo navigator.

- **The two-hop `resolveReachability` boundary behind `graph-index`/`graph-rebuild`.**
  `276-07` found these two `room_graph` commands genuinely write via a depth-2 dotted call
  chain (`lib/core/graph-ops.cjs` -> `lib/core/lazygraph-ops.cjs`) the detector's one-hop
  reachability model cannot see -- a real, separate boundary (candidate B-7), distinct from
  the WEAK-tier ruling that keeps the other 8 `room_graph` rows at documented-no-action.
  Owner: whoever next touches `scripts/check-tool-honesty.cjs`.

- **`scripts/verify-release`'s one pre-existing plugin-path-anchoring failure**
  (`commands/file-meeting.md:350`, predating this phase at commit `2f1f4cf3`), measured for
  the first time as this phase's own baseline by `276-15`. Not fixed here; `scripts/
  release.sh` was not run by this phase. Owner: repo navigator.

- **The nine mega-tools with no connector descriptor and no `hitl_shape`** (RESEARCH
  constraint C-3, open question 5): `room_state`, `room_content`, `room_graph`,
  `methodology`, `analysis`, `intelligence`, `meeting`, `export`, `orchestration` plus
  `eureka_critic` -- only `room_bind` has one today. Whether Canon Part 11 R16 covers MCP
  tools is OQ-3, still unresolved. Registered as a finding, not built. Owner: repo navigator.

**Dev-Research Compositing:** the durable reasoning trail lives at
`~/MindrianRooms/rethinking-mindrianos/research/2026-09-03-same-disease-consolidation/`,
cross-linked back to this phase directory in both directions per CLAUDE.md's mandate.
**Status: LANDED 2026-09-04.** The write was originally attempted and blocked by the
`scripts/write-scope-check` PreToolUse guard (registry's active room was
`jonathan-contractor-motj`, not `rethinking-mindrianos`); the guard was NOT bypassed, per the
`267.3-08`/`270-12` precedent, and the content was staged instead at
`276-16-COMPOSITING-TRAIL-STAGED.md` in this phase directory. The pending navigator action
was then completed: (1) `/mos:rooms switch rethinking-mindrianos` (active room switched,
session-bound, verified against the registry), (2) the staged body landed at
`~/MindrianRooms/rethinking-mindrianos/research/2026-09-03-same-disease-consolidation/2026-09-03-same-disease-consolidation.md`
(auto-committed by the room's autocommit hook), (3) mirrored to
`~/MindrianOS/research/2026-09-03-same-disease-consolidation/2026-09-03-same-disease-consolidation.md`.
The STAGED file in this phase directory is kept as the historical record of the block; the
landed copy in the room is now the canonical one.

### Phase 277: SEED-004: Fix write-scope-check Nested-Room False-Positive Bug

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 276
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 277 to break down)

### Phase 278: SEED-001: Proactive Sub-Room Suggestions With Atomic Wikilink + SQLite Graph Wiring

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 277
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 278 to break down)

### Phase 279: SEED-002: Agent-Lightning APO Loop for Skill Prompt Optimization

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 278
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 279 to break down)

### Phase 280: SEED-008: Close the Loop - Wire Local Graph + Artifact Cascade + Memory Into Active Triggering

**Goal:** [To be planned] The record half (files and answered cards reach the graph by code) is absorbed by Phase 367 (2026-11-26); the claim half (candidate extraction, basket, F.8 card) remains here.
**Requirements**: TBD
**Depends on:** Phase 279
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 280 to break down)

### Phase 281: SEED-010: Neo4j Investigator Skill - Schema-Aware Brain Diagnostician

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 280
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 281 to break down)

### Phase 282: SEED-012: mos feynman-engine - Room-Integrated Story Command With Mom-Test Panel

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 281
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 282 to break down)

### Phase 283: SEED-013: Eliminate Python From the User-Machine Surface

**Goal:** ABSORBED BY PHASE 272. Phase 272 ("Phase 134 Real Remediation -- CJS Python Elimination Port") is this exact seed's real remediation -- it replaces the same `scripts/*.py` HSI/reverse-salient analyzers this seed named, closes the Phase 134 false-complete finding the RCA documented, and is COMPLETE (11/11 plans). No separate plans.
**Requirements**: absorbed into 272's own scope
**Depends on:** Phase 282
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 272 (see 272-CONTEXT.md and .planning/debug/phase-134-python-elimination-false-complete.md)

### Phase 284: SEED-014: Spin Brain MCP Server Out Into Its Own Deployment Repo

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 283
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 284 to break down)

### Phase 285: SEED-015: Selective Install via with/without Flags + Install Profiles

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 284
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 285 to break down)

### Phase 286: SEED-016: Mindrian AgentShield - Plugin-Wide Security Scanner

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 285
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 286 to break down)

### Phase 287: SEED-017: Hosted MindrianOS Pro Tier - Stripe Billing + Quota

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 286
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 287 to break down)

### Phase 288: SEED-018: Fix RS-Engine Degenerate Output on Hybrid Multi-User Topics

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 287
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 288 to break down)

### Phase 289: SEED-020: Apply Shape F AskUserQuestion Card as the Universal Mindrian UI

**Goal:** Shape F (the AskUserQuestion card) is the universal Mindrian chooser (SEED-020, navigator 2026-06-06: "the toggle view you are using to ask me this question is the style I want for Mindrian, also for /mos:help"): `/mos:help` and every user-facing menu render as a live card selector (lane, command, run), never bare text; the `--list` text fallback is the floor on non-interactive surfaces; Phase 143.1's reach-list renderer and `shape-f1-renderer.cjs` are the reused core, not a new widget.
**Folded in 2026-10-02 (SEED-104 gate defects, measured live on beta.53 through beta.56; spike 007 `burn-probe.cjs`):** (a) the navigator RULED 2026-10-02 "Normal card on CLI": a gate is the AskUserQuestion rung and never also an MCP elicitation for the same decision; this reverses the 2026-09-23 "let elicitation take over on CLI" ruling still encoded at `lib/mcp/tools/gate.cjs:9-14` and in `detectClientCapabilities` (321-333: elicitation preferred whenever the client declares it); diagnosis updated 2026-10-02 (Phase 369 third pass; `267-TRIPOLAR-PROBES.md` 69-87): Claude Code 2.1.287 opens with `server/discover` and declares no initialize-time capabilities, so the CLI already renders at rung (b); the fix puts the ruling in code and tests both protocol eras, it does not change observed CLI behaviour today; (b) the elicitation `requestedSchema` choice enum carries no `default`, so the dialog opens on "not set" and Accept is dead until the field is expanded; wherever elicitation survives, `default` is the recommended option and the field is titled as an instruction; (c) `lib/mcp/gate-ledger.cjs` `consumeGate` (about line 100) deletes the ledger entry before the session check, so a refused cross-session answer (`session_mismatch`) burns the owner's gate (`unknown_or_expired_gate`); check the session first, delete only on a valid consume, add the owner-after-stranger test; (d) the rendered gate contract carries `recommended: null` and `preChecked: []`; only `card.options[].recommended` holds the recommendation; carry the recommended option id into the contract. Phase 369 (the web button with the recommendation preselected) depends on this phase so the CLI card and the web gate share one tested superset.
**Deliverables Phase 369 probes for (added 2026-10-02 at the Phase 369 plan revision; `tests/test-369-289-precondition.cjs`, run by 369 plans 26 and 27):** (e) the CLI card ruling in writing: `.planning/phases/289-*/289-CLI-CARD-RULING.md` with a `Ruling:` line stating how "Normal card on CLI" landed in code and naming the test that pins both protocol eras (a `tests/test-289-*.cjs` file containing "Normal card on CLI" that passes also satisfies the probe). (f) The owner-after-stranger arm in `tests/test-238-session-scoped-ledger.cjs`: a refused stranger's answer must not burn the owner's gate, and the owner's answer afterwards still ratifies.
**Requirements**: CARD289-01..06, LEDGER289-01..05, CONTRACT289-01..04, ELICIT289-01..02, MENU289-01..03, VAL289-01, CLOSE289-01 (22 IDs, minted at plan time in `.planning/REQUIREMENTS.md`, 2026-10-03; D-01..D-09 in `289-CONTEXT.md`)
**Depends on:** none in code. Phase 288 was waived as a dependency by navigator ruling 2026-10-03 (D-01: 288 has 0 plans and no directory, SEED-018 touches only the Python RS pipeline, and every Phase 289 deliverable lands first; the 287 -> 288 -> 289 order is backlog order, not a technical dependency). Phase 369 waves 10-14 depend on this phase (369 plans 26 and 27 run `tests/test-369-289-precondition.cjs`).
**Plans:** 9/9 plans executed

Plans:
**Wave 1**

- [x] 289-01-PLAN.md -- Wave 0: tests/run-all-289.sh written once (every leg run_if, exit 77 never a pass, dual-era leg last, 369 probe closing, long-dash guard), the capability-ruling matrix test and the live "Normal card on CLI" dual-era test (RED first)
- [x] 289-02-PLAN.md -- Wave 0: the ledger consume-after-checks test (owner-after-stranger, refusal then ratify, concurrency, the 369-07 text rule) and the recommended-id contract test (found by value, printed JSON path, live daemon rehearsal) (RED first)
- [x] 289-03-PLAN.md -- Wave 0: the elicitation default test (instruction title, SDK safeParse, live non-Claude host arm) and the bare-text chooser fence with its two-entry allow-list (RED first)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 289-04-PLAN.md -- gate-render.cjs: one shared detectGateCapabilities (card on every Claude host, rung (a) kept for recognized non-Claude hosts), the recommended id on rungs (b) and (c), the real option count, the elicitation default and instruction title; test-365 D4 re-pinned
- [x] 289-05-PLAN.md -- ledger: peekGate, consumeGate checks the session before its one delete, gate_answer and the chain resume consume only after every check; the four burn-pinning tests flipped with replay-after-success arms
- [x] 289-06-PLAN.md -- /mos:pipeline chain selection and resume as F.1 cards with the --list floor, find-analogies Step 6 card, test-192 Assertion B healed; mirrors regenerated

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 289-07-PLAN.md -- the five capability copies delegate to the shared ruling, gate.cjs ruling comments rewritten, the 267 arms flipped, the research recommended passthrough, 289-CLI-CARD-RULING.md naming the passing dual-era test
- [x] 289-08-PLAN.md -- radar, deck, new-project and skill choosers as cards with text floors; the full bare-text fence green; mirrors regenerated

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 289-09-PLAN.md -- close-out: run-all-289 and the regression set, VALIDATION flipped to measured status, SEED-020 resolved to the shipped scope, the Theo handoff note in the phase dir, the requirements close-out block for the orchestrator

### Phase 290: SEED-022: ICM Fractal Memory Contract - Multi-Level Sub-Room Inheritance

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 289
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 290 to break down)

### Phase 291: SEED-023: Meeting DIKW Filing Engine - Insight Layer, ACTA Reanalyze, Causal Timeline post-150.8 remainder

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 290
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 291 to break down)

### Phase 292: SEED-026: Graph Viz Must Build From room.db Typed Edges, Not Wikilink Cross-Refs

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 291
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 292 to break down)

### Phase 293: SEED-027: Fix export present MCP Tool Resolving the Wrong Active Room

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 292
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 293 to break down)

### Phase 294: SEED-028: Add Retry Fallback to Workflow Final Synthesis Step

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 293
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 294 to break down)

### Phase 295 [CLOSED 2026-09-03, substantially-shipped-elsewhere]: SEED-029: Local-Embedding Vector Spine in room.db, Retire Pinecone for Room + Signal

**Closed (navigator-ratified 2026-09-03, per Phase 296-RESEARCH.md Finding F-10):** this
phase's own "Depends on: Phase 294" line was `phase.add` heading boilerplate, not a real
dependency, and was never planned. SEED-029's real technical ask -- a local embedding layer
with vector persistence in room.db -- shipped anyway, under Phase 211 (`embedding-spine.cjs`)
and quick `260706-13z` (`vector-store.cjs`), with deliberate, documented improvements over
what the seed originally specified (see F-10 for the full comparison table). That covers
SEED-029's acceptance items 1, 2, 3, and 5 for the ROOM corpus. The one piece that did NOT
ship under those phases -- retiring the pre-built Pinecone index for the SIGNAL corpus (the
seed's own F8 cross-room-bleed finding) -- was Phase 296's actual work (SEED-030), closed
2026-09-03. SEED-029's remaining acceptance item 4 (the moat decision on the METHODOLOGY
corpus) is a standing navigator ruling, not a code task, and stays open for whoever picks it
up next; it is not blocked on this phase's closure. This entry is kept for historical record,
not deleted.

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 294
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 295 to break down)

### Phase 296: SEED-030: RS Pipeline Spine-Wiring + Expert-Graph Reconciliation

**Goal:** The reverse-salient discovery pipeline runs fully local: the external and hybrid signal corpus is fetched, embedded by the one shipped local encoder and cached per room instead of in a Pinecone namespace, and `rs-experts` answers "no transport", "unreachable" and "genuinely zero experts" as three distinguishable honest outcomes instead of one hand-rolled string.
**Requirements**: RSLOCAL-01, RSLOCAL-02, RSLOCAL-03, RSLOCAL-04, RSEXP-01, RSEXP-02, RSFENCE-01
**Depends on:** none. The `Depends on: Phase 295` line was `phase.add` heading boilerplate; 296-RESEARCH.md F-10 established that SEED-029's technical shape shipped under Phase 211 plus quick `260706-13z`, not under Phase 295, which remains an unplanned stub. Phase 296 does not wait on it.
**Plans:** 5/6 plans executed

Plans:

- [x] 296-01-PLAN.md - Wave-0 harness, shared both-backends room fixture, and the two already-true regression fences (F-3 and F-9)
- [x] 296-02-PLAN.md - rs-experts three-cause degrade through refusal-messaging.cjs, plus the corrected command doc and regenerated mirrors
- [x] 296-03-PLAN.md - scripts/rs-vector-bridge.cjs, the D-02 CJS vector bridge, and the Pitfall-1 both-backends guard
- [x] 296-04-PLAN.md - retire lib/core/rs_cache.py's Pinecone SDK layer for a per-room local sidecar
- [x] 296-05-PLAN.md - thread room scope through rs-engine.py, rs_hybrid.py, the CJS bridge and the differential scorer; name the auto-explore dispatch leftover
- [x] 296-06-PLAN.md - two-sided Pinecone residue gate, operator docs, full gate sweep, and the human HSI Tier 2 checkpoint (navigator-ratified 2026-09-03, all 4 points, no overrides)

Local working requirement IDs (minted at planning time; `.planning/REQUIREMENTS.md` carries no ROADMAP-mapped IDs for this phase, matching the PYPORT / CHOKE / TOOLHON precedent):

| ID | Requirement |
|---|---|
| RSLOCAL-01 | `lib/core/rs_cache.py` makes zero Pinecone SDK calls; the external and hybrid signal corpus is fetched and embedded locally |
| RSLOCAL-02 | Python never reads room.db's vector tables directly; one CJS bridge owns every vector operation, backend-agnostic across `eureka_vec` and `eureka_vec_fallback` |
| RSLOCAL-03 | The signal cache is per room, closing the SEED-029 F8 cross-room corpus bleed |
| RSLOCAL-04 | No cosine mixes 384-dim local vectors with 1024-dim e5 vectors; the unified corpus lives in one embedding space |
| RSEXP-01 | `rs-experts` degrades through `lib/core/refusal-messaging.cjs` with three distinguishable causes, and a genuinely empty result renders as a success |
| RSEXP-02 | `rs-experts` loads no `brainClient` and carries no `mcp__mindrian-brain__` tool; `PINECONE_API_KEY` and the `pinecone` package stay for `compute-hsi.py` Tier 2 and `pinecone-inference.cjs` |
| RSFENCE-01 | Phase-296 test infrastructure exists and the connector-registry, internal-mode zero-Pinecone, `rs-explain` byte-locked marker and Phase 272 contract fences stay green |

Supersedes Phase 228, which registered this same seed in the closed v1.15.0 milestone and never
received a CONTEXT, RESEARCH, PLAN or SUMMARY (its directory holds only a `.gitkeep`).

### Phase 297: SEED-031: Regulation Layer - Larry as User-Facing Connector, metacognition cost guardrail

**Goal:** ABSORBED BY PHASE 298. The SEED-031/042 regulation policy ships as the harness manifest's declared routing policy (navigator decision D7, 2026-09-07). No separate plans.
**Requirements**: absorbed into 298 R-02, R-03, R-07
**Depends on:** Phase 296
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 298 (see 298-CONTEXT.md, decision D7)

### Phase 298: SEED-032: Harness-as-Code - Declare and Machine-Enforce the MindrianOS Agent Harness

**Goal:** Declare and machine-enforce the agent harness MindrianOS already runs: harness manifest v2 (three additive keys, maps stays three), a closed policy directory with an enforcement rung per policy, one idempotent policy runner, the SEED-037 4d derive-health gate, and the Larry persona as the manifest's first declared consumer. Absorbs Phase 297's regulation policy (D7).
**Requirements**: R-01, R-02, R-03, R-04, R-05, R-06, R-07, R-08, R-09, R-10, R-11 (locked in 298-SPEC.md)
**Depends on:** Phase 297 (absorbed)
**Plans:** 15/15 plans complete
Plans:
**Wave 1**

- [x] 298-01-PLAN.md - Wave 0: red-test baseline capture, tests/run-all-298.sh, five test-298 stubs
- [x] 298-02-PLAN.md - the committed converged-room fixture, scaffold-born and scrubbed (D-03)
- [x] 298-03-PLAN.md - lift the transcript reader into lib/hmi/turn-text.cjs, repoint check-card-fire
- [x] 298-04-PLAN.md - readable F.8 governance basket rows and the Part 8 comment correction (D-01, D-01a)
- [x] 298-05-PLAN.md - the D3/D4/D5 operating policy in the skill and the agent; Desktop wire untouched

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 298-06-PLAN.md - scripts/check-graph-derive-health.cjs, a wrapper over the shipped detector (SEED-037 4d)
- [x] 298-07-PLAN.md - the rung-2 voice Stop hook and the append-only evidence log (D-04)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 298-08-PLAN.md - evaluatePromotion, the never-warn doctor module, the D-04a proposal filed not built
- [x] 298-09-PLAN.md - data/harness-policies/: the closed _schema.json and the eleven slice-1 policies

**Wave 4** *(complete)*

- [x] 298-10-PLAN.md - scripts/run-harness.cjs: tiered --check, rung semantics, ghosts, --policy review (D-02)
- [x] 298-12-PLAN.md - generator v2: policies, larry_surfaces and fixture_ref, plus policy validation

**Wave 5** *(complete)*

- [x] 298-11-PLAN.md - the runner's --room convergence scan and the fixture idempotence proof (D-03a)
- [x] 298-13-PLAN.md - the contract-parity checks inside --check: phrase set plus the 1,950-byte budget
- [x] 298-14-PLAN.md - widen the pre-commit drift guard, repair the two red tests, expose policies

**Wave 6** *(complete)*

- [x] 298-15-PLAN.md - the harness-policies doctor acceptance point, CLAUDE.md, phase-close baseline diff

### Phase 299: SEED-033: Apply Ralph-Loop Lessons to MindrianOS Autonomous Execution

**Goal:** ABSORBED BY PHASE 201. SEED-033's own two "Required capability" asks are already shipped: L1 (bounded verify-retry on autonomous_safe steps, chain-executor.cjs:272/582, "SEED-033 L1 (Phase 201-02)") and L2 (the propose -> fact-check -> refine graph loop, lib/core/graph-refine-loop.cjs, "SEED-033 L2 (Phase 201-03)", wired into find-analogies). Phase 201 ("Harness-as-Code Manifest + Ralph-Loop Runtime", archived in .planning/milestones/v1.15.0-ROADMAP.md) is COMPLETE 2026-07-02, two weeks after the seed itself was filed 2026-06-18. An offline eval classifier (lib/core/ralph-loop-gate.cjs, Phase 201-04, tests/test-201-ralph-loop-gate.cjs) also shipped, judging loop traces against the seed's four hard invariants. No separate plans.
**Requirements**: absorbed into 201's own scope
**Depends on:** Phase 298
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 201 (see .planning/milestones/v1.15.0-ROADMAP.md Phase 201, and SEED-033's own frontmatter/text)

### Phase 300: SEED-035: SyntheticExpert to Per-Project Skill

**Goal:** ABSORBED BY PHASE 203. All three of SEED-035's sub-claims are shipped: the front door (`/mos:skill`, `commands/skill.md`, born-wired, materializes a CONFIRMED SyntheticExpert node through the shipped `build-new-surface.cjs` generator), the proactive trigger (`lib/core/sensors/sensor-expert-skill.cjs`, Phase 203-03 SENS-11, rides the existing `context_block` reach, mints no 7th reach per the seed's own caution), and the fan-out expert genesis (`lib/core/expert-genesis.cjs`, Phase 203-01). Phase 203 ("Synthetic-Expert-as-Project-Skill", archived in `.planning/milestones/v1.15.0-ROADMAP.md`) shipped COMPLETE 2026-07-02, explicitly labeled "Cluster I... (SEED-035)". Fifth instance of the stale-duplicate-stub pattern closed this session (283/325/326/299 were the first four). No separate plans.
**Requirements**: absorbed into 203's own scope
**Depends on:** Phase 299
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 203 (see .planning/milestones/v1.15.0-ROADMAP.md Phase 203, and SEED-035's own frontmatter)

### Phase 301: SEED-036: Generate website commands-canon.json From the Plugin Command-Registry

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 300
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 301 to break down)

### Phase 302: SEED-039: Per-Session Room Binding and Multi-Session Reconciliation

**Goal:** ABSORBED BY PHASE 225. Phase 225 ("Per-session room binding and multi-session reconciliation (SEED-039)", archived in `.planning/milestones/v1.15.0-ROADMAP.md`, 3/3 plans complete) is this exact seed by name, built to close the resolver-fragmentation gap shared with Phase 224/SEED-034. No separate plans.
**Requirements**: absorbed into 225's own scope
**Depends on:** Phase 301
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 225 (see the archived milestone entry, and SEED-039's own frontmatter)

### Phase 303: SEED-040: HITL Memory Governance - What How Who the Room Remembers

**Goal:** [To be planned] Depends on Phase 188 (F.8 multi-select, COMPLETE 2026-07-01), the F.9 cascade/reconcile seed, SEED-039 (multi-session reconcile, Phase 302), and Phase 109 (navigation.cjs Part-9 chokepoint). SEED-040's own framing: F.8 + F.9 ARE the memory-governance HITL surface, not just generic selectors -- the realization that room memory writes are today largely implicit, and the navigator has no structured say over WHAT gets remembered, HOW it is stored, or WHO it is attributed to.
**In scope, added 2026-09-08 (Phase 298 wave 1-2 review session):** SEED-092 (grounding-grader harness policy -- promote the Sourced Claims rule from a stated rung to a logged one) is folded into this phase's scope rather than left as an independent future phase. SEED-092's own text names why: this phase already owns the F.8 basket surface a grounding grader would feed, and Phase 298 plan 04 already made that basket's rows readable, which is the precondition a human confirmation needs to be informed rather than a rubber stamp. Plan this phase's scope to include SEED-092's rung-2 detector alongside the base HITL memory-governance work, not as a separate follow-on.
**Requirements**: TBD
**Depends on:** Phase 302
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 303 to break down; read SEED-040 and SEED-092 together)

### Phase 304: SEED-042: Always-On Act RedTeam Toggle, Ask-Tell Dial CLI Affordance

**Goal:** ABSORBED BY PHASE 192. Phase 192 ("Shape-F HITL Selector Completion", COMPLETE 2026-07-02) shipped both halves the seed's own text ranked: 192-03 the cross-surface every-turn footer-affordance baseline, and 192-04 the statusline `[stance]` chip CLI enhancement (`lib/statusline/cockpit-signals.cjs`, `cockpit-renderer.cjs`), plus a Plurai posture-framing-fidelity eval gate the seed's own acceptance sketch did not even ask for. No separate plans.
**Requirements**: absorbed into 192's own scope
**Depends on:** Phase 303
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 192 (see the archived milestone entry, and SEED-042's own frontmatter)

### Phase 305: SEED-043: Brain Command Recommendation - Brain Proposes, Human Triggers

**Goal:** ABSORBED BY PHASE 191. Phase 191 ("Brain Orchestration Advisor", COMPLETE 2026-07-02) is built directly against the seed's own "Brain RECOMMENDS, navigator TRIGGERS, spine EXECUTES" reframe -- its own text states "The Brain ADVISES orchestration, never controls it" and its net-new wire 2 is a `decide()` command-recommendation candidate returning `{command_slug, hitl_shape, confidence}` from the local command subgraph, feeding the F.7 dial. No separate plans.
**Requirements**: absorbed into 191's own scope
**Depends on:** Phase 304
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 191 (see the archived milestone entry, and SEED-043's own frontmatter (which the Phase 191 CONTEXT.md cites directly))

### Phase 306: SEED-044: Cross-Room Umbilical Cord - F-Shape Gate Connecting Relevant Items Across Rooms

**Goal:** ABSORBED BY PHASE 195. Phase 195 ("Fractal + Cross-Room Memory", COMPLETE 2026-07-01, 6/6 plans) explicitly scoped "full SEED-022 + SEED-044" in one phase (its own CONTEXT.md: "SEED-044's UMBILICAL_TO edge lives in a REGISTRY-LEVEL cross-room store"); the shipped code carries the seed's own vocabulary directly (`lib/workflow/cross-room-umbilical-closer.cjs`, `lib/core/doctor/umbilical-module.cjs`, `lib/core/resolve-umbilical-target.cjs`). No separate plans.
**Requirements**: absorbed into 195's own scope
**Depends on:** Phase 305
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 195 (see the archived milestone entry, and SEED-044's own frontmatter and Phase 195's CONTEXT.md)

### Phase 307: SEED-046: Artifact Is Not Conversation - Enforce Clean Deliverable Voice on Filed Artifacts

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 306
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 307 to break down)

### Phase 308: SEED-047: Initial-Target-Market Discipline, 5 Buyers Not a 47B TAM

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 307
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 308 to break down)

### Phase 309: SEED-048: Portfolio-Scale FUSION - Batch-Score N Technologies, Surface the Hidden Gem

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 308
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 309 to break down)

### Phase 310: SEED-051: Fix release.sh Tag-Verify Window Too Tight

**Goal:** Stop `scripts/release.sh` Step 5.5 crying wolf on a good push. Extract the gate's abort-vs-warn logic into a pure, hook-injectable library (`scripts/release-lib/verify-tag-push.sh`), add an independent `git ls-remote origin refs/heads/main` sha-match check as the "push demonstrably succeeded" condition, and downgrade the still-not-visible-tag outcome from `exit 1` to a non-fatal yellow warning when that check passes, so Steps 9.8/10/11 still close their own boxes. A genuinely failed or partial push keeps the existing hard abort. Widening the shipped retry defaults (SEED-051-A) stays deferred.
**Requirements**: SEED-051-B, SEED-051-C
**Depends on:** Phase 309
**Plans:** 1/1 plans complete

Plans:

- [x] 310-01-PLAN.md -- verify-tag-push library with injected git probes, Step 5.5 rewired to warn-on-confirmed-push, and a byte-level scope tripwire proving no other release gate moved

### Phase 311: SEED-052: GSD Each mos Command as Its Own Mini-Product, JTBD Audience F-Shape

**Goal:** Wire the already-declared `visibility: admin` command frontmatter through the command registry into the D4 recommendation scorer, so a non-admin navigator is never offered /mos:admin or /mos:dogfood-flush as a recommendation. This is SEED-052's own named smallest-experiment slice; the full 107-command JTBD/audience/F-shape mini-product scope stays deferred.
**Requirements**: SEED-052-A, SEED-052-B, SEED-052-C, SEED-052-D
**Depends on:** Phase 310
**Plans:** 1/1 plans complete

Plans:

- [x] 311-01-PLAN.md -- registry visibility field, fail-closed opts.isAdmin filter in the D4 ranker, and isAdmin wiring at the 3 navigator-facing call sites

### Phase 312: SEED-053: run_chain MCP Tool - Methodology Chaining With Handoffs, Halting at Material Gates

**Goal:** ABSORBED BY PHASE 198. `chain_resolve` and `chain_run` are live, registered MCP tools today. `lib/mcp/tools/chain.cjs`'s own header names the exact seed acceptance criteria: `chain_resolve` wraps `command-resolver.cjs::composeWorkflow` (never a slug from memory, executes nothing), `chain_run` wraps the shipped `chain-executor.cjs::runChain` (Phase 166), runs the `autonomous_safe` prefix, and HALTS at the first material step through the shared `gate-render.cjs` ladder. Shipped by plan 198-07 (commit `198d87d6`, 2026-07-10) even though the archived Phase 198 roadmap entry itself reads NAVIGATOR-PARKED at the phase-summary level -- the capability is unambiguously live in the code regardless of that stale summary label. No separate plans.
**Requirements**: absorbed into 198-07's own shipped scope
**Depends on:** Phase 311
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 198 (plan 198-07, commit 198d87d6)

### Phase 313: SEED-054: Beautiful-Question to Seed to Multi-Lens Harvest to Feynman-Breakdown Pipeline

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 312
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 313 to break down)

### Phase 314: SEED-055: Broaden SENS-13 to Portfolio Movement + mos eureka-portfolio Command

**Goal:** A navigator can run /mos:eureka-portfolio to get a measured, provenance-stamped ranking of the room's linked opportunities. Larry notices, through the existing SENS-13 sensor, with no new sensor and no change to decide(), when that ranking moved since the previous run: a pair crosses a level, a quiet signal appears, or the top of the list reshuffles. Engine path ruled 2026-10-28: a bounded run library over the four surviving 215 scoring modules, scoring only the room's own linked pairs (the all-pairs runner stays retired by Phase 366).
**Requirements**: PM314-01..11
**Depends on:** Phase 313
**Outcome:** Closed 2026-10-28 (8/8 plans, `bash tests/run-all-314.sh` PASSED=43 FAILED=0 KNOWN=3). /mos:eureka-portfolio exists and is born wired; SENS-13 learns portfolio movement with no new sensor and no change to decide(); Desktop and Cowork read the last run. Engine path ruled 2026-10-28: a bounded run library over the linked pairs (the all-pairs runner stays retired). PM314-07 stays open: no real room met the calibration bar (best 194 pairs against 200), so thresholds stay uncalibrated, the top-of-list reshuffle trigger is OFF, and the navigator accepted that degrade on 2026-10-28. Not live until a release carries it.
**Plans:** 8/8 plans complete

Plans:

- [x] 314-01-PLAN.md - snapshot store, movement detector, thresholds data file, Part 8 envelope fence (wave 1)
- [x] 314-02-PLAN.md - engine-path decision (ruled: bounded run library) and the bounded run library (wave 2)
- [x] 314-03-PLAN.md - SENS-13 evidence shape B and the sibling composePortfolioOffer (wave 2)
- [x] 314-04-PLAN.md - scripts/eureka-portfolio.cjs (run, show, seen, help) and an end-to-end test (wave 3)
- [x] 314-06-PLAN.md - Desktop and Cowork read the last run through the existing intelligence tool (wave 3)
- [x] 314-05-PLAN.md - commands/eureka-portfolio.md, born wired, plus registries (wave 4)
- [x] 314-07-PLAN.md - D-04 threshold calibration on a copy of a real room (wave 4)
- [x] 314-08-PLAN.md - aggregator run-all-314.sh, CHANGELOG bullet, canon ledger row (wave 5)

### Phase 315: SEED-056: Wire Intelligence + Eureka Engines Into Larrys Own Behavior Contract

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 314
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 315 to break down)

### Phase 316: SEED-057: Synthesis as a Votable Expert - Graph-Native Game Theory Over Whats Next

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 315
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 316 to break down)

### Phase 317: SEED-059: Fallback-Disclosure Convention - Close the Gate-Firing False-Success Gap

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 316
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 317 to break down)

### Phase 318: SEED-061: Skill-Optimization Smoke Calibration Reconciliation

**Goal:** Close SEED-061 step 1 only: the deterministic null-negative labeling fix. A `should_not_trigger` eval query generated with `expected_skill: null` that actually has a real target skill elsewhere in the roster is currently scored as a TRAIN miss against the unrelated skill under test, inflating `classifySkills`'s flag count with false alarms that are really the judge being correct. Add a pure, offline, exact-match reconciliation pass to `scripts/skillopt-funnel.cjs` (NOT `skillopt-genqueries.cjs`, per CONTEXT.md's architecture trace), prove it with zero live model or subprocess calls, and report honestly what it does and does not repair. Steps 2 to 4 of the seed (re-label `smoke-labels.json`, re-run the 13-skill smoke, re-check the D7 gate) stay deferred behind the navigator's own spend decision.
**Requirements**: SEED-061-STEP-1 (the seed text is the requirement register; no formal REQ IDs minted)
**Depends on:** Phase 317
**Plans:** 1/1 plans complete

Plans:

- [x] 318-01-PLAN.md - Deterministic null-negative reconciliation in skillopt-funnel.cjs, offline unit + end-to-end proving-case tests, `--reconcile-audit` reporting mode, wired into the Phase 230 harness gate

### Phase 319: Host Runtime Decision Record - SEED-062+063+064+065+067 Consolidation

**Goal:** Record, in one phase, the 2026-07-18 host-runtime research session's finding and its answer, rather than five separate phase stubs whose own seed files already cross-reference each other as one investigation. SEED-062 is the finding (no agentic runtime exists in this codebase -- `lib/workflow/command-resolver.cjs::composeWorkflow` self-documents as "Read-only: executes nothing", `lib/core/chain-executor.cjs::runChain` requires a caller-supplied `onStep`). SEED-063 is the answer -- its own `related:` field names it "the answer to it": OpenCode as the host-runtime fork target, license-verified MIT with no CLA/DCO, capability-verified against source at commit b8142c7. SEED-064 is explicitly "held in reserve" (severity low, documentation-only) -- Grok Build, the runner-up OpenCode's Stop-hook resolution displaced. SEED-065 is a supporting constraint on the same decision: the MCP ceiling (unsolicited server-to-client requests MUST NOT per SEP-2260, `includeContext` dead three ways, sampling supported by roughly two production coding hosts) -- why a host-side runtime is needed at all rather than shipping persona/proactivity over MCP alone. SEED-067 is a second supporting constraint: subscription passthrough is contractually forbidden by Anthropic's terms, not a general limitation, so a host-runtime fork does not widen the addressable market via BYO-subscription.
This phase's job: plan the actual decision record -- confirm each finding still holds against the current repo state (all four were verified 2026-07-18, over a year of development ago in this fast-moving repo), record the OpenCode-fork decision formally (or supersede it if circumstances changed), and close out SEED-064/065/067 as supporting documentation rather than independent phases.
**Requirements**: TBD (mint at plan time; see the five seed files for the full evidentiary record -- do not re-derive from titles alone)
**Depends on:** Phase 318
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 319 to break down; read SEED-062/063/064/065/067 in full before planning, not just this consolidated summary)

### Phase 320: SEED-063: Evaluate OpenCode as Host Runtime Fork Target

**Goal:** ABSORBED BY PHASE 319. SEED-063 is part of the 2026-07-18 host-runtime research session; consolidated into Phase 319's Host Runtime Decision Record rather than planned as an independent phase. No separate plans.
**Requirements**: absorbed into 319
**Depends on:** Phase 319
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 319 (see SEED-063's own `related:` field and 319's consolidated goal text)

### Phase 321: SEED-064: Document Grok Build as Runner-Up Host Runtime, Governance Fail

**Goal:** ABSORBED BY PHASE 319. SEED-064 is part of the 2026-07-18 host-runtime research session; consolidated into Phase 319's Host Runtime Decision Record rather than planned as an independent phase. No separate plans.
**Requirements**: absorbed into 319
**Depends on:** Phase 320
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 319 (see SEED-064's own `related:` field and 319's consolidated goal text)

### Phase 322: SEED-065: Resolve the MCP Ceiling - Persona Proactivity Cannot Ship Over MCP

**Goal:** ABSORBED BY PHASE 319. SEED-065 is part of the 2026-07-18 host-runtime research session; consolidated into Phase 319's Host Runtime Decision Record rather than planned as an independent phase. No separate plans.
**Requirements**: absorbed into 319
**Depends on:** Phase 321
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 319 (see SEED-065's own `related:` field and 319's consolidated goal text)

### Phase 323: SEED-066: Document Collaborative-Shell Licence Findings, AFFiNE Docmost Disqualified

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 322
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 323 to break down)

### Phase 324: SEED-067: Document Subscription-Passthrough Prohibition, Anthropic Terms

**Goal:** ABSORBED BY PHASE 319. SEED-067 is part of the 2026-07-18 host-runtime research session; consolidated into Phase 319's Host Runtime Decision Record rather than planned as an independent phase. No separate plans.
**Requirements**: absorbed into 319
**Depends on:** Phase 323
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 319 (see SEED-067's own `related:` field and 319's consolidated goal text)

### Phase 325: SEED-068: Be Infrastructure, Not an Application

**Goal:** ABSORBED BY PHASE 234. The seed file itself already records the consolidation ("Consolidated with SEED-069 into one phase", `implementing_phase: 234`); Phase 234 ("MindrianOS as infrastructure: skills+MCP everywhere, open-core at the network boundary (SEED-068+069 consolidation)", archived in `.planning/milestones/v1.15.0-ROADMAP.md`, 7/8 plans executed) shipped this seed's scope before this later duplicate entry was ever planned. No separate plans.
**Requirements**: absorbed into 234's own D-01..D-13 decision set
**Depends on:** Phase 324
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 234 (see .planning/milestones/v1.15.0-ROADMAP.md Phase 234, and SEED-068's own frontmatter)

### Phase 326: SEED-069: Open Core, Where the Boundary Is a Network Boundary

**Goal:** ABSORBED BY PHASE 234. Same consolidation as Phase 325 (SEED-068): the seed file itself records "Consolidated with SEED-068 into one phase", `implementing_phase: 234`; Phase 234 already shipped the network-boundary open-core decision (7/8 plans executed, archived in `.planning/milestones/v1.15.0-ROADMAP.md`). No separate plans.
**Requirements**: absorbed into 234's own D-01..D-13 decision set
**Depends on:** Phase 325
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 234 (see .planning/milestones/v1.15.0-ROADMAP.md Phase 234, and SEED-069's own frontmatter)

### Phase 327: SEED-070: Capture the Stale-Bytes Lesson From the 2026-07-19 Eureka Live Test

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 326
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 327 to break down)

### Phase 328: SEED-071: MarkItDown LangExtract Evaluation for Devs

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 327
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 328 to break down)

### Phase 329: SEED-073: Filesystem SQLite Stays Canonical - Yjs RxDB Are Disposable Projections

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 328
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 329 to break down)

### Phase 330: SEED-074: Design Salience Clustering Primitive + Query-Time-Join Fallback for the Local Graph Read Layer

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 329
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 330 to break down)

### Phase 331: SEED-075a: Grading-Framework Grounding Check - Distinguish Reworded From Empty Before Firing a Contradiction

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 330
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 331 to break down)

### Phase 332: SEED-075b: ICM Provenance Dependency Sidecar

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 331
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 332 to break down)

### Phase 333: Room-as-GraphRAG: Walk-Test Then Build - SEED-076a+076b Consolidation

**Goal:** Sequence SEED-076b before SEED-076a, in one phase, per SEED-076b's own text ("building either mechanism is gated on Task 1's finding"). Task 1 first: walk-test MindrianOS's existing room structure against a real community-validated ICM reference implementation (Record library + Context map) to confirm which of the two candidate mechanisms SEED-076a needs already exists versus genuinely needs building -- SEED-076b's own framing is "two adoptable mechanisms named, one may already exist," so building 076a's Room-as-GraphRAG conversational component (BYOAPI, Larry-voiced, provenance-aware) without that check risks re-implementing something the room's own structure already provides. This phase's job: run the walk-test (autonomous_safe, no gate required per SEED-076b's own frontmatter), then plan and build only the mechanism(s) the walk-test finds genuinely missing.
**Requirements**: TBD (mint at plan time; SEED-076a for the target-state design, SEED-076b for the walk-test method and gating)
**Depends on:** Phase 332
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 333 to break down; SEED-076b's Task 1 walk-test plans first, SEED-076a's build plans second)

### Phase 334: SEED-076b: Room Walk-Test + Pattern-Confirmation Threshold Against ICM Reference Form

**Goal:** ABSORBED BY PHASE 333. SEED-076b's own text gates SEED-076a's build on this seed's Task 1 finding ("building either mechanism is gated on Task 1's finding"); consolidated into 333's Room-as-GraphRAG phase as its first sequenced task rather than planned as an independent phase. No separate plans.
**Requirements**: absorbed into 333
**Depends on:** Phase 333
**Plans:** 0 plans (absorbed)

Plans:

- [x] Absorbed by Phase 333 (see SEED-076b's own gating text and 333's consolidated goal text)

### Phase 335: SEED-077: Feynman-MINTO Wired Into the Graph - Per-Artifact Queryable Explanation

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 334
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 335 to break down)

### Phase 336: SEED-078: Bake Brain API Key Into Onboarding by Default

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 335
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 336 to break down)

### Phase 337: SEED-079: Fix Brain Identifier Corruption + the Role-Blind Extraction Pass Behind It

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 336
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 337 to break down)

### Phase 338: SEED-FW-COVERAGE: Re-Source the Framework UN-WIRED Gate From the Live Framework Population

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 337
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 338 to break down)

### Phase 339: Brain-to-Theo cutover release: flip brain-client default origin to theo-mcp.onrender.com, sweep old-origin sites, refresh 269-05 readiness checklist

**Goal:** Execute the Brain-to-Theo cutover from the plugin side: ship the single change Theo's `09-FLIP-RECORD.md` (status 2026-09-03: AUTHORIZED, not yet executed) names, as a plugin release, so every installed user's Brain traffic moves to Theo and Theo's own Phase 9 plan 09-12 can pass its Task 2 human gate. Registered 2026-09-03 by navigator directive ("make the transition to Theo, clean cutover, two sessions in parallel: one in Theo, one in MindrianOS"). This is NOT Phase 267 (the SDK v2 migration, blocked upstream on ext-apps, re-verified 2026-09-03: `@modelcontextprotocol/ext-apps` still 1.7.5, peer `sdk ^1.29.0`); it is a URL flip against the v1 SDK the repo already runs.

**The one required change:** `lib/core/brain-client.cjs:24`, default from `https://pws-brain-mcp.onrender.com` to `https://theo-mcp.onrender.com`. BARE origin, no path, no trailing slash: the client appends `/mcp` and `/register` itself, and a `/mcp` suffix 404s, which the client renders as "Brain unreachable" rather than a config error. Same commit: the stale docblock at lines 4-7. Live on 2026-09-03: `GET https://theo-mcp.onrender.com/health` returns `{"status":"ok"}`, keyless.

**Explicitly NOT required for the flip** (per the flip record, section 2): arg keys (`tests/test-247-contract-client.cjs` stays green untouched); the `mindrian-brain` shim server key; `BRAIN_TOOL_MATCHER` / `hooks/hooks.json` for a URL-only flip; the `brain_query` `{rows, diagnostics}` shape adaptation (already shipped, commit `21fdd7bc`, verified closed 2026-09-03).

**Plugin-side work that rides the same release, on the plugin's schedule:**

1. Sweep the hard-coded old origin so no second literal survives. Runtime sites first: `lib/core/mcp-profiles.cjs`, `lib/core/enrichment-queue.cjs`, `lib/core/doctor/class-m-brain-smoke.cjs` (+ `.test.cjs`), `scripts/probe-brain-contract.cjs`, `scripts/build-brain-census.cjs`, `scripts/rs-experts-command.cjs`, `scripts/rs-thesis-command.cjs`, `scripts/sessionstart-post-update-preflight.cjs`. Rule: every runtime site derives from `brain-client.cjs`'s exported endpoint resolver, never its own literal. Then user-facing surfaces: `commands/pws-brain.md`, `commands/setup.md`, `skills/pws-brain/SKILL.md`, `skills/setup/SKILL.md`, their `dist/*` mirrors, `docs/brain-setup.md`, `docs/install/BRAIN-SETUP.md`, `docs/THE-BRAIN.md`, `CLAUDE.md` (Three Layers table + stack table), fixtures `tests/fixtures/246-census-fixture.json` and `tests/test-245-skill-frontmatter-inert-keys.cjs`. Dated handoffs and RCAs under `docs/` are historical records: leave them.
2. Flush the `brain_schema` 30-minute memo across the flip (a cached incumbent schema would describe labels Theo does not carry). Also the retired-backend wording in `bin/mindrian-brain-mcp-client.cjs` tool descriptions ("live Memgraph backend").
3. Rewrite Phase 269-05's six-item Theo-readiness checklist. It is stale in a dangerous direction: items 1-3 now read PASS while the real legs went unchecked. The real gate, per Theo's `09-MOS-LEARNING.md` addendum of 2026-09-02: (a) coverage re-measured live against a PINNED Brain count (post Theo Phase 10 close on 2026-09-03: Theo 1252 nodes / 1518 rels / 419 named Frameworks vs Brain 29,200 / 24,375 / 258 at `Brain@56bf75a`), (b) Theo Phase 06.2 live, meaning summaries on disk (4/4 as of 2026-09-03), (c) 09-12's infrastructure legs (08.4 closed 2026-09-02, 09-11 remote parity 0 mismatches 2026-09-03, `/register` compat route). Leg (a) is a navigator RULING, not a mechanical check; record it in Theo's flip record before the release ships.
4. Cutover communication. Once `pws-brain-mcp` is suspended (Theo 09-12 Task 3, only after a soak window), any install that has not updated gets an honest "Brain unreachable" refusal (a `main` commit is not live until released AND picked up). Draft the tester note and the CHANGELOG entry; state the two-command update path.
5. Release: run touched-phase suites, `scripts/verify-release`, then `scripts/release.sh <next version>` (CHANGELOG currently carries `v2.0.0-beta.16 (in progress)`; latest tag `v2.0.0-beta.15`; the tree is 295 commits ahead of `origin/main`, push before cutting). The release is human-held. Phase 276 is mid-execution in the same working tree: pause it at a wave boundary for the cut.
6. Post-release verification, reported back to the Theo session as 09-12 Task 2's resume signal: on an installed session running the release, exercise `brain_stats` / `brain_ask` through Larry and confirm structured Theo answers; run `scripts/probe-brain-contract.cjs` (leg inversions are EXPECTED and documented, not failures); reply with the shipped version and "flip verified".

**Tri-Polar:** CLI traffic goes through the local shim (`mindrian-brain` key), zero change. Desktop and Cowork reach the remote directly: if the connector re-registers under a new key, `BRAIN_TOOL_MATCHER` gains one alternation token and `hooks/hooks.json` changes in the same commit (a parity test enforces byte equality); if only the URL moves, no change. Canon Part 8 unchanged: Theo is keyless and nothing user-specific crosses.

**Rollback:** revert line 24 in a patch release, or `MINDRIAN_BRAIN_URL` per install. Valid only while `pws-brain-mcp` still runs, which is why decommission waits for the soak.

**Coordination (two sessions):** Session T in `~/Theo` resumes Phase 9 at 09-12 Task 2 (human gate) and owns Task 3 (soak, suspend `srv-d9gfa03tqb8s73csfmtg` then `srv-d9geq2urnols73cimkfg`, never delete) and Task 4 (close-out). Session M in `~/dev/MindrianOS-Plugin` owns this phase. The seam is the flip record's section 2 plus 09-12's resume signal.
**Requirements**: FLIP-01, FLIP-02, FLIP-03, FLIP-04, FLIP-05, FLIP-06, FLIP-07, FLIP-08,
FLIP-09, FLIP-10, FLIP-11, FLIP-12
**Depends on:** Phase 269 (269-05 gate rewrite), Theo Phase 08.4 (deployed origin), Theo Phase 9 (09-12 Task 2 consumes this release)
**Plans:** 14/14 plans complete

**Close-out (2026-09-04).** Both releases shipped and verified on all four surfaces (npm, git tag,
marketplace pin, install cache): the PREP cut `v2.0.0-beta.17` (commit `cf99f110`) carried every
incumbent-safe adaptation, and the FLIP cut `v2.0.0-beta.19` (commit `39a096aa`) moved
`lib/core/brain-client.cjs:24` to `https://theo-mcp.onrender.com`, a bare origin, confirmed directly
in the installed cache. Cold-start latency on the first successful call after the cut: 1.726 seconds
against the 20 second budget. `scripts/probe-brain-contract.cjs` legs a and d passed clean; legs b, c
and e inverted exactly as documented (Theo serves `text2cypher` with no allowlist gate; Theo's
refusals are typed codes like `PLAN_REJECTED` rather than `BoundedReadRefusal` text; Theo's Aura
instance carries none of the incumbent's Memgraph index names). The D-03 regression check proved
both enrichment-queue shapes live in the shipped bytes: `orchestration_readiness_theo@` for a covered
framework and `orchestration_readiness_theo_refusal@FRAMEWORK_NOT_FOUND@` for an uncovered one, with
an honest-empty coverage block and no raw refusal text leaked (Canon Part 8 held). The resume signal
("v2.0.0-beta.19 flip verified", all six flip-day fields) was sent to Session T for Theo's own
09-12 Task 2.

**What this phase deliberately did NOT close, and who owns it:**

- **Decommission of `pws-brain-mcp` and `pws-brain-db`.** Theo 09-12 Task 3, operator-held. Soak
  window set by the navigator (several days, per the standing never-same-day rule); suspend only,
  never delete; compute suspended before data. Watch item from this phase: intermittent Theo-side
  rate-limiting (explicit JSON-RPC `-32005 Rate limit exceeded`, roughly 40-60% of calls over one
  observed 20-minute window), corroborated three independent ways and not a code defect, but worth
  tracking through the soak.

- **Sending the tester cutover note.** `docs/testers/outbox/2026-09-03-theo-cutover.md` now carries
  the real shipped version (`v2.0.0-beta.19`) but stays `status: drafted`, `sent_to: []`, and its
  suspend-date placeholder unfilled. The operator's, after a decommission date exists.

- **Re-census against Theo.** Deferred, per plan 339-07's three stated reasons; not reopened here.
- **`lib/brain/chain-recommender.cjs`'s Theo-shape adaptation.** D-03 consumer 2, a named follow-up,
  rides as-is (still incumbent-shaped) until its own phase.

- **`brain_write` and `ingest_framework` write paths.** Both meet `WRITE_PATH_DISABLED` by design;
  Theo's own governed payload mechanism is a separate phase's territory, not this one's.

- **The 30 uncovered Frameworks** (20 leadership/teams, 5 due diligence, 5 misc) bind Theo's
  decommission task per the coverage ruling, not this flip; `/mos:leadership` and due-diligence
  consults answer thinner through Theo (an honest-empty coverage block, not an error) until they are
  ingested or waived by name.

Plans:

**Wave 1 (tests first)**

- [x] 339-01-PLAN.md - FLIP-01..12 requirement family, tests/run-all-339.sh aggregator, origin-single-source scan
- [x] 339-02-PLAN.md - enrichment Theo-shapes, update-path drift and schema-memo tests
- [x] 339-03-PLAN.md - cross-repo note, 269-05 checklist and gate-zero-write arms, plus test-254 and test-250 extensions

**Wave 2 (PREP adaptations, all incumbent-safe)**

- [x] 339-04-PLAN.md - brain-client: origin-derived alias selector, origin-keyed schema memo, capture log shape
- [x] 339-05-PLAN.md - enrichment-queue two additive arms, brain-router Tier-3 disclosure
- [x] 339-06-PLAN.md - lib/core/update-path.cjs and the refusal-copy amendment
- [x] 339-07-PLAN.md - the literal sweep onto getBrainUrl(), plus the prose and banner sites
- [x] 339-08-PLAN.md - Desktop and Cowork connector docs, regenerated mirrors, backend-agnostic shim descriptions
- [x] 339-09-PLAN.md - docs/339-NOTE-theo-desktop-connector-key.md and the 269-05 checklist rewrite

**Wave 3 (PREP written record)**

- [x] 339-10-PLAN.md - PREP CHANGELOG entry and the tester cutover note draft

**Wave 4 (PREP cut, human-held)**

- [x] 339-11-PLAN.md - PREP CUT: clean-tree gate, push, suites, verify-release, release.sh --prerelease, post-release checks

**Wave 5 (the flip)**

- [x] 339-12-PLAN.md - line 24, the docblock, class-m constants, the test-245 tripwire with CLAUDE.md, FLIP CHANGELOG

**Wave 6 (FLIP cut, human-held)**

- [x] 339-13-PLAN.md - FLIP CUT: blocking coverage gate, the Session T cue, release.sh --prerelease

**Wave 7 (post-release)**

- [x] 339-14-PLAN.md - FLIP-12 installed verification, the Session T resume signal with six flip-day fields, close-out

### Phase 267.1: Hooked Model Completeness Audit (first-session onboarding) (INSERTED)

**Goal:** Audit `scripts/session-start`'s `FIRST_INSTALL` prose injection against this repo's own hard rule that the Hooked Model (Fogg B=MAP, Trigger-Action-Reward-Investment) is the mandatory design lens for the first step of any Mindrian surface. Already confirmed this session: real Trigger and Action legs (warm opener, three explicit choices, JTBD-formula framing for returning users). NOT yet verified: Reward and Investment. Does the onboarding flow deliver a genuine variable Reward (a real payoff visible in that same first session, not just a promise) and build real Investment (something the user puts in that increases the odds they return -- e.g. USER.md profile-building, a filed artifact, a habit cue)? Map the full loop explicitly, cite the actual prose/code for each leg, and flag any leg that is asserted in a hard-rule doc but not actually implemented. Content-level UX audit work, not protocol work -- despite sitting numerically under Phase 267, it does NOT depend on the MCP stateless migration (now known to be BLOCKED, see 267) and should be planned/executed independently, on its own schedule.

Cross-references: the audit shipped at `.planning/research/2026-08-27-hooked-first-install-audit.md`, scoring FIRST_INSTALL 30/70, Fragile loop band (30-44), the score labelled diagnostic and not a gate (Canon Appendix D entry 31). **Navigator verdict on the score (267.1-06 Task 2 checkpoint, 2026-08-27): the 30/70 score and its cited gaps (GAP R-1, GAP I-1) stand as real findings, comparable to the 45/70 LarryReach and 38/70 `/mos:ignite` precedents** - no score-row corrections ordered. The navigator did flag that the audit's Quick win 1 recommendation ("add `/mos:ignite` to the cold-start menu") may be treating the wrong lever, since in practice `/mos:ignite` has rarely if ever triggered a session while a plain Larry greeting sometimes has; that empirical concern and the navigator's own preferred design candidate (a Brain-backed, context-sensitive greeting router) are recorded as scope for Phase 267.2, not decided or built here. The one remediation this phase shipped: the SEED-021 `AskUserQuestion` card mandate added to the FIRST_INSTALL prose (commit `f39f24d9`), bringing it into the rendering contract the two sibling cold-start branches already obeyed. **Navigator verdict on scope (OQ-3, REVERSED):** this fix should not have shipped inside an otherwise audit-only phase; the navigator ordered it deferred to Phase 267.2 instead. Per plan 267.1-06 Task 2's own constraint, the revert (of `scripts/session-start`'s SEED-021 line and the matching positive pin in `tests/test-267-1-first-install-hooked-audit.cjs`) is NOT performed inside this checkpoint task - the code and test currently still reflect the shipped-not-yet-reverted state, and the revert is registered as explicit follow-up work in Phase 267.2's own entry below. What it registered rather than fixed: Also touches Phase 267.2 (First-Install Hooked Loop Repair - GAP R-1 reward routing and GAP I-1 investment writer, registered by this audit, now also carrying the navigator's greeting-router design input and the deferred SEED-021 revert). Also touches Phase 267.3 (Reward-Before-Investment Guard Jurisdiction - GAP G-1, the one finding with no Phase 269 collision; navigator confirmed this sequencing as-is, no changes). Also touches Phase 269 (Moat Shift - Install/Update Entitlement Gate - the audit's GAP S-1, the two sign-ins across two domains before the Trigger ever fires, is documented and quantified here and OWNED there; this phase deliberately did not fix or re-decide it), citing `docs/testers/gaurav-thorat/FEEDBACK.md` by path as the primary evidence. Room mirror: the full reasoning trail lives at `~/MindrianRooms/rethinking-mindrianos/research/2026-08-27-hooked-first-install-audit/`.
**Requirements**: TBD
**Depends on:** none -- independent of Phase 267's now-blocked status, planned/executed on its own schedule
**Plans:** 6/6 plans complete. Navigator ruled on all three 267.1-06 Task 2 checkpoint items 2026-08-27: score stands, OQ-3 reversed (SEED-021 revert deferred to Phase 267.2 W0), sequencing confirmed. Phase close-out verdict CHANGES REQUESTED, entirely scoped to Phase 267.2 -- Phase 267.1 itself is COMPLETE.
Plans:
**Wave 1**

- [x] 267.1-01-PLAN.md - Wave 0 validation scaffold plus the in-scope SEED-021 card-mandate fix in FIRST_INSTALL (fix now slated for revert in Phase 267.2 W0 per navigator ruling)
- [x] 267.1-02-PLAN.md - Pre-audit grounding: hard-rule provenance (A5) and the two-question Claude Code hook consultation (A1/A2) -- all three settled

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 267.1-03-PLAN.md - The scored /70 Hooked audit of FIRST_INSTALL with the cited leg-by-leg gap register -- 30/70, Fragile loop band, navigator-confirmed

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 267.1-04-PLAN.md - Rethinking-room mirror plus bidirectional cross-link (Dev-Research Compositing mandate) -- both directions verified via fs.existsSync
- [x] 267.1-05-PLAN.md - Follow-up phase registrations 267.2 and 267.3 plus the 267.1 Cross-references paragraph

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 267.1-06-PLAN.md - Phase gate roll-up and navigator review of the scores, the scope call, and the registrations -- all gates green, navigator ruled, phase closed

### Phase 267.2: First-Install Hooked Loop Repair (Reward + Investment) (INSERTED)

**Goal:** `.planning/research/2026-08-27-hooked-first-install-audit.md` (v2.0.0-beta.12 / main @ 86a9af2728077e715e5f6a0ebf7ac9d6dcc1d50c) scored the FIRST_INSTALL surface's Reward and Investment legs 2/10 and 1/10: the FIRST_INSTALL surface asserts a variable reward and an investment deposit as prose instructions to the model, and neither is wired.

**W0 - Revert the SEED-021 fix shipped in Phase 267.1 (navigator-ordered scope correction, 2026-08-27 267.1-06 Task 2 checkpoint).** Phase 267.1's OQ-3 scope call - shipping the SEED-021 `AskUserQuestion` card mandate as an in-scope fix inside an otherwise audit-only phase - was reversed by navigator ruling: it should have been deferred here instead. Two-part revert: (1) undo the one-line change in `scripts/session-start`'s FIRST_INSTALL block (commit `f39f24d9`, "Offer three approaches - fire the AskUserQuestion card with these three as options; default to option 3 (Skip)... (SEED-021)" reverts to the original prose-list wording); (2) invert `tests/test-267-1-first-install-hooked-audit.cjs`'s Action-leg assertion back to a negative pin (asserting the mandate's absence, matching `267.1-VALIDATION.md` row 267.1-01-04's original pre-fix framing). Not performed by Phase 267.1's own close-out task per that plan's explicit constraint ("do NOT revert scripts/session-start inside this task") - recorded here as this phase's first work item so the fix ships together with the Reward/Investment leg work below rather than piecemeal.

**W1 - Route the first session to a real reward (GAP R-1).** The reward promise line lives in the FIRST_INSTALL payload with no wired call. `lib/core/domain-insight-sweep.cjs` declares itself "THE single entry point for the Hooked variable-reward leg" but is invoked only from `/mos:ignite` and requires an open `db` handle that a first install has no room to provide. `scripts/check-pending-breakthrough.cjs` returns `{continue:true}` in silence when no rooms directory exists, so the flagship automatic reward is structurally silent on the one session where a first reward matters most. `COLD_START_MENU` routes the first-time user to `/mos:new-project`, the scaffold backend, while `skills/ignite/SKILL.md:50` names `/mos:ignite` the canonical front door. Two candidate mechanisms, neither pre-decided: add `/mos:ignite` to the cold-start menu, and/or give `sweepDomainInsights` a pre-room text-only path using the degradation its own header already documents.

**Navigator design input (2026-08-27, 267.1-06 Task 2 checkpoint) - read before planning W1.** The navigator's own observation: `/mos:ignite` has never actually started a session in practice; a plain Larry greeting sometimes does. That is a real empirical/design concern the audit's static-analysis view could not see (the code names `/mos:ignite` "the canonical front door" per `skills/ignite/SKILL.md:50`, but static analysis cannot confirm real usage matches that intent) - "add `/mos:ignite` to the cold-start menu" (the first candidate mechanism above) may be treating the wrong lever. Two navigator instructions for this phase's future planning, not yet decided or built: (a) before building either W1 candidate, get empirical data on whether `/mos:ignite` vs. a plain-Larry-greeting actually drives continued engagement in practice - instrument/log if no usage data already exists, or review existing session data if it does; (b) the navigator's own preferred candidate design, offered as one option among several rather than a decision: replace the static `COLD_START_MENU` with a Brain-backed, context-sensitive greeting that asks the user what they are actually here for (starting a new project / continuing an existing one / curating a few / first time / just want to talk) and routes to `/mos:ignite`, a plain Larry conversation, or elsewhere based on that answer, rather than presenting a fixed menu.

**W2 - Give the investment assertion a writer, or delete the assertion (GAP I-1).** `~/.mindrian-user.md` has zero writers repo-wide; `lib/core/user-archetype.cjs:64` READS it; the only deterministic writer `writeUserMdAtomic` (`lib/core/user-md-ops.cjs:440`) is reachable only from `lib/core/navigation/room-birth.cjs:572` and `:801` and writes to `roomDir/USER.md`, which a first install does not have. Either wire a home-directory writer, or remove the prose instruction so the product stops promising something it does not do. Hard constraint: `/mos:profile-user` is referenced by USER.md stubs in production rooms and DOES NOT EXIST, so it must not be adopted as the mechanism. Fragility item: `check-onboard --write` is itself an LLM instruction, so the onboarding state machine's advance step depends on model compliance.

Each workstream flips a negative assertion in `tests/test-267-1-first-install-hooked-audit.cjs` to positive when its gap closes; flipping that pin is part of this phase's work, not a test failure to route around.

Cross-references: Also touches Phase 269 (Moat Shift - Install/Update Entitlement Gate - removing the Brain-key friction step changes the onboarding Trigger/Reward/Investment legs this phase repairs, so building against the current key-gated flow risks rework). Also touches Phase 267.1 (Hooked Model Completeness Audit - the audit that registered GAP R-1 and GAP I-1, `.planning/research/2026-08-27-hooked-first-install-audit.md`).
**Requirements**: HOOK-01..HOOK-12 (minted at plan time in `267.2-DECISIONS.md` D-A, registered in
`.planning/REQUIREMENTS.md` at phase close by plan 267.2-10, per the Phase 254/257/265/267.3/270/272/274
precedent for phase-local working IDs)
**Depends on:** none technically, but sequenced after Phase 269 lands its onboarding-flow change (repairing the reward and investment legs against the current key-gated first session risks throwaway work, and the audit that motivates this phase says so explicitly).
**Theo forward-compatibility (navigator ruling, 2026-09-02, standing rule -- CLAUDE.md):**
Phase 269 already ties the key-gate removal to Theo's cutover becoming keyless/unconditional --
before this phase's research locks, confirm whether the reward/investment repair should assume
the post-cutover keyless flow (Theo, weeks not months away per Phase 262) as the target state
rather than designing against the current key-gated one.
**Plans:** 10/10 plans complete
`267.2-VALIDATION.md` reconciled, the gate roll-up measured as a delta against `267.2-BASELINE.md`,
the dev-research trail composited, and a blocking navigator sign-off checkpoint (Task 3) pending.

Plans:

**Wave 1** *(parallel; no production code touched)*

- [x] 267.2-01-PLAN.md - HOOK-01: record `267.2-BASELINE.md` BEFORE any code edit (the 267.1 suite is RED today for a reason unrelated to this phase, research C-2), plus the unmeasured `runPipeline` hook-budget measurement research left at LOW confidence, appended to `267.2-DECISIONS.md` as the D-D confirmation
- [x] 267.2-02-PLAN.md - HOOK-02: `tests/run-all-267.2.sh` (glob discovery, found-eq-0 guard provable via the PREFIX override, three explicit gate lines, two-array em-dash fence) plus `tests/test-267-2-helpers.cjs`, the isolated-HOME fixture four later tests need and the mitigation for research Pitfall 6

**Wave 2** *(parallel; zero files_modified overlap)*

- [x] 267.2-03-PLAN.md - HOOK-03/04, W0: the navigator-ordered `f39f24d9` SEED-021 revert in `scripts/session-start`, the Action-leg pin inversion, and the GAP I-1 leg repair to post-270-11 reality. Both test edits in ONE wave because the file aborts on first failure (research Pitfall 7)
- [x] 267.2-04-PLAN.md - HOOK-11, folded todo: `/mos:ignite` Door 1 becomes a two-step pick reaching all 7 frozen `ROLE_BLEND_KEYS` within the 4-option `AskUserQuestion` cap, `mentor` included at `blueprintFamily=exploration` (D-H), Tri-Polar fallback fixed in lockstep, drift pin added, Portfolio Manager NOT minted (D-J)
- [x] 267.2-05-PLAN.md - HOOK-05/06, W1a+W1c: `lib/core/greeting-intent-detector.cjs`, a pure per-bucket-scored classifier with a mandatory negative-weight feature, `ambiguous` on a tie, scalars-only features, zero network; plus the frozen 4-bucket to 3-outcome routing table (D-C) and its exhaustive pin

**Wave 3**

- [x] 267.2-06-PLAN.md - HOOK-08, W1b decision layer + W1d: `scripts/first-install-router.cjs` as a `UserPromptSubmit` hook cloned in shape from `scripts/mva-detect.cjs`. Owns its own one-shot state so a model-run `check-onboard --write` cannot disarm it (Pitfall 3), never blocks, never exits non-zero. Registered AFTER `mva-detect` in the chain, born wired, with scalar-only telemetry that also measures whether the ignite route actually produced a room (Pitfall 5)

**Wave 4**

- [x] 267.2-07-PLAN.md - HOOK-07, W1b delivery: the room-free Instant Brief gets a deterministic caller. Fired as a detached unref-ed child with stdout captured, drained as `additionalContext` on a later turn. `runPipeline` is NEVER called inline: `lib/core/mva-dispatcher.cjs`'s own binding decision B2 is a 45s global / 35s per-agent budget against a 3000ms hook ceiling (D-D). Proven with no room and no API keys

**Wave 5**

- [x] 267.2-08-PLAN.md - HOOK-09, W1 prose leg + C-5: FIRST_INSTALL asks ONE open question and renders no menu (D-B); `${COLD_START_MENU}` the variable stays byte-identical because it feeds three branches (D-F); `data/first-reward-surfaces.json` moves to `instant_brief` with an honest `why`; the GAP R-1 prose-citation pin flips

**Wave 6**

- [x] 267.2-09-PLAN.md - HOOK-10, W2: the investment trigger. A hook-side read-modify-write CALLER of the shipped `writeUserMdAtomic`, never a second writer (MEMOP-08, D-E), gated strictly behind the reward (D-L, test-pinned). Fixes research C-3 at the reader so a founder stops reading back as a student (D-G). GAP I-1 flips to CLOSED

**Wave 7**

- [x] 267.2-10-PLAN.md - HOOK-12: register `HOOK-01..HOOK-12`, reconcile `267.2-VALIDATION.md` against real plan numbers (D-M), run the full gate set reported as a DELTA against the recorded baseline rather than a bare green claim, composite the dev-research trail to `rethinking-mindrianos` (never bypassing `write-scope-check`), and a BLOCKING navigator sign-off on the actual first-install experience with the released-build limitation stated

**Stated gaps this phase does not close** (recorded, not overlooked): Claude Desktop and Cowork get no hook-side router, so the classifier ships as a pure `lib/core/` function reusable by a future MCP handler while the CLI hook is the only wiring (D-K); the reward lands one turn after the triggering sentence (D-D); `identity_write`'s frontmatter clobber on a second call, `user-archetype`'s first-declared tie-break, the Portfolio Manager vocabulary question, and `check-onboard --write`'s own model-compliance fragility are all registered with named owners in `267.2-DECISIONS.md` D-N.

### Phase 267.3: Reward-Before-Investment Guard Jurisdiction (hooks and injected-prose surfaces) (INSERTED)

**Goal:** The reward-before-investment hard rule has a real enforcement mechanism, and that mechanism cannot see the surface that needs it most. Three independent proofs of its scope: the `lib/core/mva-rule-linter.cjs` header stating it scans `commands/*.md` frontmatter, `scanCommands` reading `commandsDir` only, and `scripts/check-reward-before-investment.cjs` defaulting its target to `path.join(__dirname, '..', 'commands')`. Consequence: `scripts/session-start` is a bash hook with no frontmatter to carry an `interactive_first_reward` declaration, so the single most-first flow in the product, the one every user hits before any command, is structurally outside the guard. `/mos:onboard` at least carries `interactive_first_reward: reframe_question` with an honest inline "Remediation tracked as follow-up phase" comment (`commands/onboard.md:12`) while FIRST_INSTALL carries no declaration at all. This is a governance gap, not just a content gap, and it explains why the other gaps survived - nothing was ever built to catch them (GAP G-1, `.planning/research/2026-08-27-hooked-first-install-audit.md`).

Open design question, not decided here: how does a bash hook or an injected-prose surface declare a first-reward contract the linter can read? A sidecar declaration file, a manifest, a comment convention the linter parses, or an extension of the born-wired connector registry are all candidates. Canon Part 11 adjacency noted, since that is the repo's existing machinery for "every invocable surface is born declared".

Cross-references: this is the ONE audit finding with no Phase 269 collision and can be planned immediately. Also touches Phase 267.1 (Hooked Model Completeness Audit, `.planning/research/2026-08-27-hooked-first-install-audit.md`, the audit that registered GAP G-1).
**SCOPE-WIDENING QUESTION, raised by Phase 271 plan 03 (2026-08-27, navigator-directed).** This phase is currently scoped to the surfaces the linter CANNOT see (a bash hook has no frontmatter to carry a declaration). Plan 271-03 surfaced an adjacent gap on the surface the linter CAN already see: **67 of 113 commands carry no `interactive_first_reward` declaration at all** (only 46 do). Phase 118-06 (`5175d33b`, 2026-05-15) shipped the rule with 6 declarations and no backfill, and the rest accreted opportunistically as unrelated phases happened to touch files - there is no family pattern, direct twins land on opposite sides (`analyze-needs` declared, `analyze-systems` missing; `find-analogies` declared, `find-connections` missing). Phase 245-02 then made the linter `--staged`-scoped, so the debt is invisible until an unrelated sweep stages the files, which is exactly how plan 271-03 hit it and stalled at 28/45.

**Recommendation for whoever plans this phase:** widen the goal from "how does an out-of-frontmatter surface declare a first-reward contract" to ALSO include **"declare `interactive_first_reward` for all currently-missing interactive commands"**, and decide here whether the linter keeps its `--staged` scope or gains a whole-tree audit mode that makes the debt visible without waiting for an unrelated commit. Both halves are the same jurisdiction question: who must declare, on what surface, and what enforces it. Note the values are genuinely per-command and cannot be rubber-stamped - `lib/core/mva-rule-linter.cjs` binding decision B5 states the file validates only the DECLARATION and that per-command remediations are follow-up phases, and a first-pass guess during 271-03 already produced one demonstrably false declaration.

**SCOPE RULING (made at plan time, 2026-08-27).** The scope-widening question above is answered YES, with a tiering the ROADMAP's own recommendation did not anticipate. Both halves are the same jurisdiction question, so both are in scope: the out-of-frontmatter declaration contract AND the whole-tree backfill of all 67 undeclared commands. The planning-time audit found a third finding neither half anticipated: the closed six-value `REWARD_TYPES` vocabulary cannot honestly describe a conversational methodology command (`analyze-systems`, `mullins`, `systems-thinking` and four others) or a diagnostic/report command (`status`, `doctor`, `heal` and five others), because five of the six terms were minted against exactly one flow each and `--none (scripting only)` is legitimate only where a real `--no-interactive`/`--script`/`-q` path exists. `docs/reward-before-investment-rule.md` names a `/mos:status` output as a non-reward in its own words, so `status` can honestly declare neither a reward type nor the scripting opt-out. A vocabulary amendment therefore GATES the backfill; that is a missing-information constraint, not a difficulty judgment, and it is why the backfill is sequenced after the ruling rather than split out. NOT absorbed by this phase, stated so a later reader does not assume otherwise: DEFERRED-271-D2 (`agents/larry-extended.md` declaring `hitl_shape: F.1` and `connector.excluded: true` simultaneously, plus 52 `skills/*/SKILL.md` advisory violations) is a Canon Part 11 SHAPE-declaration question on a different field and stays OPEN; and Phase 267.2 still owns repairing the FIRST_INSTALL Reward and Investment legs, since this phase declares the contract and does not change the onboarding flow.

**Requirements**: GUARD-01, GUARD-02, GUARD-03, GUARD-04, GUARD-05, GUARD-06, GUARD-07, GUARD-08, GUARD-09, GUARD-10 (minted at plan time in `267.3-DECISIONS.md`, registered in `.planning/REQUIREMENTS.md` at phase close, per the Phase 270 precedent)
**Depends on:** none - independent of Phase 269 and of Phase 267.2; this is a lint-scope and declaration-contract change, not an onboarding-flow change.
**Blocks:** ~~Phase 271 plan 03's remaining 17 command files~~ **CLEARED 2026-08-28 by plan 267.3-05, commit `fa2f1414`.** The block was Phase 271 plan 03's remaining 17 command files (16 with anchoring edits held uncommitted in the working tree, plus `commands/doctor.md`), which could not be committed until the declaration question was ruled. See `271-03-SUMMARY.md`. Plan 267.3-04 ruled the 17 declarations and plan 267.3-05 anchored `commands/doctor.md:264` and committed all 34 held files through the full pre-commit hook with no bypass. Nothing is held in the working tree anymore (`git diff --name-only -- commands/ skills/` is empty), gate 10c is GREEN, and Phase 271 is no longer blocking a release cut.
**Plans:** 8/8 plans executed. COMPLETE. 8 plans across 7 waves. Plan-time measurement: 46 compliant / 67 missing / 0 invalid over 113 `commands/*.md`; `scripts/verify-release` gate 10c RED; 16 command files plus 16 mirrors held uncommitted in the shared tree. Re-measured live at 267.3-01 execution time (2026-08-27, HEAD `cf7eabf3`): IDENTICAL, 46 / 67 / 0 over 113, gate 10c RED with 1 violation (`commands/doctor.md:262`), 16 + 16 still held. See `267.3-AUDIT.md` Sections 1 and 4. **Post-267.3-04 (2026-08-28, HEAD `ef1704d4`): 63 / 50 / 0. `REWARD_TYPES` is 9 members.** Gate 10c is STILL RED, now with its 1 violation at `commands/doctor.md:264` (the two inserted frontmatter lines shifted it by 2); the linter block that stopped the 34 files from being committed is GONE, but the anchoring fix itself is 267.3-05's work, so 267.3-04 unblocks the commit without greening the gate. **Post-267.3-05 (2026-08-28, HEAD `fa2f1414`): 63 / 50 / 0 unchanged (this wave declared nothing new; the remaining 50 are plans 06 and 07). Gate 10c is GREEN: `check-plugin-path-anchoring.cjs --check` reads VIOLATIONS 0 across all four surfaces, `scripts/verify-release` reads 34 passed / 0 failed / 2 warnings and CLEAR TO RELEASE, and nothing is held in the working tree.** **Post-267.3-06 (2026-08-28, worktree merge `f6ec7be4`): 88 / 25 / 0 (batch A, 25 of the remaining 50 commands declared -- `admin` through `mos`). `tests/run-all-267.3.sh` PASS=5 FAIL=0 SKIP=0 post-merge. Remaining 25 are plan 267.3-07's batch B.** **Post-267.3-07 (2026-08-28, worktree merge `8f2feddc`): 113 / 0 / 0 -- whole-tree audit reads zero missing for the first time since Phase 118-06. `node scripts/check-reward-before-investment.cjs` exits 0, independently re-run and confirmed post-merge, not just trusted from the executor's own report. `tests/run-all-267.3.sh` PASS=5 FAIL=0 SKIP=0. This is the precondition plan 267.3-08 needs to promote the full-audit gate to fail-closed.**

**PHASE OUTCOME (267.3-08, phase close, measured numbers).** All three legs of the plan-01 jurisdiction ruling landed. D-A (out-of-frontmatter declaration mechanism): a sibling registry, `data/first-reward-surfaces.json`, modeled on `data/first-touch-surfaces.json`, holding 4 declared surfaces (`session-start:FIRST_INSTALL`, `session-start:UPDATE`, `session-start:MODE_ROUTING`, `session-start:COLD_START_MENU`), all `--none (diagnostic surface)`, audited by `--surfaces` mode and gate 10d. D-B (vocabulary amendment): `REWARD_TYPES` grew from 6 to 9 members across two separate amendments - `methodology_reframe` and `--none (diagnostic surface)` ruled at plan time (267.3-DECISIONS.md Section 3), `live_deliverable` minted mid-classification for `/mos:publish`'s live-URL deploy (267.3-CLASSIFICATION.md Row 13) when none of the eight prior terms could describe it honestly. D-C (lint scope): the commit gate stayed `--staged` exactly as Phase 245-02 built it (never widened, never relaxed); the whole-tree audit gained two release gates instead - gate 10d (the registry audit, wired in wave 3) and gate 10e (the whole-tree `commands/*.md` audit, wired in this final wave, both proven fail-closed against a stripped-fixture A/B test before being declared done, per the 271-05 discipline: a copy of `commands/` with one declaration stripped exits 1, the real tree exits 0). 67 commands declared across three waves (17 in wave 3 blocking Phase 271, 25 in wave 5 batch A, 25 in wave 6 batch B). Final whole-tree audit: 113 compliant / 0 missing / 0 invalid, unchanged since 267.3-07 and independently re-confirmed at this plan's own Task 1 execution and again at Task 3's roll-up.

**SCOPE, explicit (what this phase did NOT absorb).** DEFERRED-271-D2 (`agents/larry-extended.md` declaring `hitl_shape: F.1` and `connector.excluded: true` simultaneously, plus 52 `skills/*/SKILL.md` advisory violations) is a Canon Part 11 SHAPE-declaration question on a different field (`hitl_shape` vs. `connector.excluded`), not a reward-declaration question, and remains OPEN with no owner assigned. Phase 267.2 still owns repairing the FIRST_INSTALL Reward and Investment legs of the onboarding flow; this phase declared the enforcement contract and did not change the flow itself.

**Dev-Research Compositing (Rethinking Room).** The reasoning trail was drafted in full (governance finding, debt-ratchet mechanism, the D-A/D-B/D-C ruling with rejected alternatives, measured before/after, the no-relaxation audit verdict) and staged at `.planning/phases/267.3-reward-before-investment-guard-jurisdiction/267.3-08-COMPOSITING-TRAIL-STAGED.md`, but **could NOT be landed** at its intended target, `~/MindrianRooms/rethinking-mindrianos/research/2026-08-27-reward-guard-jurisdiction/`, from this plan's worktree-isolated execution context: the Write tool itself refuses any path outside the worktree root, a broader block than the anticipated `scripts/write-scope-check` room-scope guard (which would ALSO have blocked the write independently -- the room registry at `~/MindrianRooms/.rooms/registry.json` reads `"active": "launchpad-02"`, not `rethinking-mindrianos`, confirmed by direct inspection). Per this plan's own instruction, the guard was not bypassed. **Pending navigator action:** a non-worktree-isolated session with room-write access must (1) switch the active room (`/mos:rooms switch rethinking-mindrianos`), (2) copy the staged file's body to `~/MindrianRooms/rethinking-mindrianos/research/2026-08-27-reward-guard-jurisdiction/2026-08-27-reward-guard-jurisdiction.md`, and (3) mirror it to `~/MindrianOS/research/` per the standing Dev-Research Compositing convention. This line itself is the room-to-repo cross-link named in the plan's own action once the room side lands.

Plans:

**Wave 1**

- [x] 267.3-01-PLAN.md - The measured jurisdiction map (`267.3-AUDIT.md`) plus the blocking navigator ruling on D-A (out-of-frontmatter declaration mechanism), D-B (vocabulary amendment) and D-C (lint scope), recorded with rejected alternatives in `267.3-DECISIONS.md`

**Wave 2** *(blocked on Wave 1)*

- [x] 267.3-02-PLAN.md - The declaration contract: `data/first-reward-surfaces.json`, the `REWARD_TYPES` amendment as a recorded canon amendment, `scanDeclaredSurfaces()`, the `--surfaces` CLI mode, and `tests/run-all-267.3.sh` (commits `1967e28d`, `9a1b9fda`, `92be6e27`; `REWARD_TYPES` now 8 members, registry ships schema-complete with `surfaces: []` for 267.3-03 to populate, `run-all-267.3.sh` PASS=4 FAIL=0, and the `commands/` audit is UNCHANGED at 46 / 67 / 0 because this plan built a mechanism and declared nothing)

**Wave 3** *(blocked on Wave 2)*

- [x] 267.3-03-PLAN.md - Declare the `scripts/session-start` injected-prose branches (FIRST_INSTALL, UPDATE, MODE_ROUTING), add in-file anchor comments, add the anchor tripwire test, and wire the fail-closed surfaces gate into `scripts/verify-release` (commits `1166ca48`, `d8177876`, `4b35f2c1`; FOUR records declared, not three - `COLD_START_MENU` is its own surface per `267.3-AUDIT.md` Section 2.1 and is appended by all three branches. All four declare `--none (diagnostic surface)`: none delivers a qualifying variable reward today, per GAP R-1 (Reward leg 2/10), and a reward term would have been a false declaration. `scripts/session-start` diff is comments-only and PROVEN so: every non-comment line byte-identical to pre-plan HEAD `fd3afd46`, 34 added / 0 deleted, zero changed lines mentioning SEED-021, so the deferred SEED-021 revert stays Phase 267.2's untouched work. `verify-release` gains fail-closed gate 10d, sited after 10c, purely additive at 42 added / 0 deleted so 10c is untouched by construction and stays correctly RED. `run-all-267.3.sh` PASS=5 FAIL=0. New vocabulary-precision item logged as DEFERRED-267.3-D2: `--none (diagnostic surface)` is a strained fit for FIRST_INSTALL and MODE_ROUTING, which ask before they give rather than reporting state, and a third opt-out term would be a canon amendment D-B does not authorize)
- [x] 267.3-04-PLAN.md - The classification rubric plus the 17 commands blocking Phase 271, human-ruled before any frontmatter is written (commit `ef1704d4` plus the docs commit below; `267.3-CLASSIFICATION.md` carries Part 1's rubric with S-1, the four qualifying tests, disqualifiers D-1/D-2 and six tie-break rules TB-1..TB-6, Part 2's 17 reasoned rows each citing a `path:line` first-delivery moment, and the navigator's `## Navigator ruling`. **The ruling widened scope beyond wave 2: it minted a NINTH `REWARD_TYPES` member, `live_deliverable`, for `commands/publish.md:149`**, because all eight prior terms could only describe publish's live shareable URL falsely and `--none (diagnostic surface)` would have been false in the opposite direction (publish performs an irreversible action rather than reporting state). Landed as a full canon amendment across all four places a term must live: the frozen Set, the rule doc's allowed-values list, its `## Vocabulary amendments` entry, and `data/first-reward-surfaces.json`'s mirror, with test T15 added as T12's sibling for the added members. `--none (diagnostic surface)` also gained its narrow, documented ROUTER sub-case (Row 15, `show`). All 17 declarations applied and all 17 mirrors regenerated; the audit moved 46 / 67 / 0 to **63 / 50 / 0**, missing down by exactly 17, invalid still 0. The 30 held 271-03 anchoring lines survive byte-identically, proven per-file. **Nothing in `commands/` or `skills/` is committed here by plan instruction** - that is 267.3-05's job)

**Wave 4** *(blocked on Wave 3)*

- [x] 267.3-05-PLAN.md - **COMPLETE: Phase 271 unblocked, gate 10c GREEN** (commits `fa2f1414` the 34-file unblocking commit, plus the docs commit below). `commands/doctor.md:264`'s bare `references/personality/voice-dna.md` citation anchored as a pure `${CLAUDE_PLUGIN_ROOT}/` prefix insertion, no backticks added and no prose reworded, closing DEVIATION-271-03-A. `skills/doctor/SKILL.md` regenerated (1 mirror overwritten, `--check` OK 112/112). All 34 held files committed - 17 commands and 17 mirrors, 130 insertions / 62 deletions, every changed line proven to be an anchoring line, a declaration line or its provenance comment. **The commit ran the FULL pre-commit hook with `COMMIT_NO_VERIFY` unset and passed on its own**; the `mva-rule-linter` arm that refused this exact set at 271-03 now reads `compliant: 17 / missing: 0 / invalid: 0`. Anchoring gate `VIOLATIONS 0` at HEAD across all four surfaces; `tests/run-all-271.sh` PASS=4 FAIL=0 (was PASS=3 FAIL=1); `tests/run-all-267.3.sh` PASS=5 FAIL=0; `scripts/verify-release` 34 passed / 0 failed / 2 warnings, CLEAR TO RELEASE. **No promotion step was owed:** 271-05 wired 10c fail-closed from the start, so this wave only had to make the underlying condition true. `git diff HEAD~1 -- scripts/check-plugin-path-anchoring.cjs scripts/hooks/ scripts/verify-release` is empty, so GUARD-10 held. DEFERRED-271-D1 marked RESOLVED and DEVIATION-271-03-A marked applied; DEFERRED-271-D2 deliberately left OPEN and NOT absorbed

**Wave 5** *(blocked on Wave 4)*

- [x] 267.3-06-PLAN.md - Backfill batch A: 25 commands (`admin` through `mos`), classified against the ruled rubric with the scripting opt-out mechanically proven, human-ruled, applied and committed

**Wave 6** *(blocked on Wave 5)*

- [x] 267.3-07-PLAN.md - Backfill batch B: the final 25 commands (`mva-report` through `wiki`), driving the whole-tree audit to 0 missing / 0 invalid for the first time since Phase 118-06

**Wave 7** *(blocked on Wave 6)*

- [x] 267.3-08-PLAN.md - Close-out: promote the whole-tree audit to a fail-closed release gate proven against an A/B fixture, correct the rule doc's enforcement description, register GUARD-01..10, update ROADMAP/CHANGELOG/knowledge-base, file the rethinking-mindrianos compositing trail, and run the phase-wide no-relaxation audit

### Phase 268: Transition Selected Workflows to MCP Tools

**Goal:** Two workstreams.

**W1 -- Build the two already-confirmed candidates.** (1) `find-bottlenecks` / RS-engine -- currently a raw `node -e` shell-out to `lib/agents/reverse-salient-agent.cjs`, parsed from stdout, returning exactly one finding. Promote to a proper MCP tool with a real `outputSchema` (this repo's 36 existing tools declare zero `outputSchema`s per the Phase 265 MCP-layer audit -- this would be the first), consistent structured error handling instead of stdout-scraping, and Tri-Polar reach: callable from Desktop, Cowork, or any other MCP client, not just a Claude Code slash-command. (2) `eureka` -- currently a hand-rolled fire-and-poll pattern (fires one detached Node process, polls status up to 3 times over ~15s). The 2026-07-28 MCP spec ships a native Tasks extension (asynchronous execution of long-running operations, with polling, mid-flight input, and durable handles) built for exactly this shape -- rearchitect eureka onto the platform's own Tasks primitive instead of the hand-rolled poll loop. Explicitly OUT OF SCOPE: `find-connections` / cross-domain innovation -- analyzed and rejected this session as a weak case (thin sequential Brain queries where Larry's in-the-loop reasoning between queries is likely load-bearing).

**W2 -- Every command that RUNS CODE (shells out to a script/process), examined for the same switch, with a real designed MCP schema for each qualifier, not just a verdict.** Scope is narrower and more concrete than "all remaining commands" -- it is specifically the subset Scouts A/B/C already identified as "one Node/Python dispatcher script doing its own internal sequencing" or an equivalent code-shell-out pattern, since those are the commands with actual deterministic logic worth wrapping in a schema (the pure-conversational Larry-narrated methodology commands are NOT in scope here -- flattening those into a tool call would lose the thing that makes them work). Named candidates from this session's own audit, to be confirmed/expanded, not re-discovered from scratch: `whitespace` (8 subcommands, each one script invocation), `find-analogies` (already flagged, `scripts/analogy-fitness-report.cjs`), `diagnostics` (4 Python scripts), `doctor`, `dial-memory-refresh`, `feynman-timeline-refresh`, `dashboard`, `brain-derive`, `mva-brief`/`mva-option`/`mva-report`, `explain-decision`, `correct-reference-now`, `auto-explore`, `rs-fetch`/`rs-experts`/`rs-explain`/`rs-thesis`, `scout`, `vault`, `deep-grade`, `opportunities`, `agentshield`, `room`, `diagnose`, `dogfood-flush`, `new-surface`, `publish`, `present`, `pws-brain`, `intel-pipeline`, `graph`, `memory`/`memory-cortex-reach`, `scheduled-tasks`, `models`, `setup`.

For each: (1) confirm it genuinely runs code rather than just describing that it does, (2) if it qualifies, DESIGN the actual MCP tool -- a real input schema (what parameters it needs) and a real `outputSchema` (what structured result it returns), not a placeholder, (3) apply the token-cost rubric from W1's reasoning: the trade-off is not "MCP tool always costs tokens, command is always free" -- it depends entirely on the `alwaysLoad` choice, which is set per tool. A command's markdown body loads ZERO tokens until invoked (Claude Code's command system is lazy). An MCP tool registered `alwaysLoad: true` (as ALL 36 of this repo's existing tools currently are, ~7,062 tokens combined per the Phase 265 audit) pays its description+schema cost in EVERY session from turn 1 regardless of use -- the fixed tax that justifies `alwaysLoad` existing at all, worth paying only for tools genuinely needed early. A tool registered WITHOUT `alwaysLoad` costs close to nothing until the platform's own tool-search discovers it (deferred loading -- currently unused anywhere in this repo). So each qualifying candidate gets an explicit `alwaysLoad: true/false` call plus its estimated token cost, alongside its designed schema -- the deliverable is schemas ready to build from, not a bare promote/don't-promote list.
**Requirements**: TBD
**Depends on:** Phase 267
**Theo forward-compatibility (navigator ruling, 2026-09-02, standing rule -- CLAUDE.md):**
Theo's own architecture already widens its tool catalog to absorb the `mindrian-os` operational
surface into one server -- before this phase's research locks, check whether any command
promoted to an MCP tool here should be schema-designed with Theo's eventual single-catalog
shape in mind, so it does not need a second design pass at cutover.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 268 to break down)

### Phase 269: Moat Shift -- Install/Update Entitlement Gate

**Goal:** Move the Brain/Theo access gate off per-query Brain-API-key checks entirely. Once Theo replaces the Brain (Phase 267 / Theo's own Phase 9), Theo access becomes unconditional for any installed MindrianOS user -- no personal key required, no trial-expiry refusal. The entitlement gate moves to a different action: installing and updating MindrianOS itself requires a valid key. Theo stays remote (never bundled -- this does NOT reverse decision #5's "remote by design"; it moves decision #1's "keyless session gets an honest refusal" from query-time to install/update-time). Navigator-locked 2026-08-27: "the key will be required to install and update mindrian... there will be no dependency on key to access [Theo]... it will be accessible to any mindrianOS user... we are shifting the moat."

**Concrete mechanism (navigator refinement, 2026-08-27):** the install page's existing Google-auth flow (`mindrian-website`'s `/brain-access`, Supabase `signInWithOAuth({provider:"google"})`) is repurposed. Today that flow's ONLY output is a Brain API key. Under this phase, the same Google-auth gate issues (or is extended to also issue) the install/update entitlement credential -- the general-access gate is now install-and-update, not Brain-specific. This directly touches the SAME auth-flow code this session already root-caused for Gaurav Thorat's double-sign-in finding (`components/brain/AuthButton.tsx`, `src/app/auth/callback/route.ts`, no canonical-domain redirect in `next.config.ts`) -- fixing that seam and building this gate are the same body of work, not two separate auth flows. Whether the install/update key REPLACES the Brain key outright or the two become one credential with two authorized uses is a decision for this phase's own planning, not decided here.

This requires reconciling, not silently editing: `.claude/includes/decisions.md` Key Decision #1 ("a keyless session gets an honest refusal, never a silent local substitute" -- currently checked at query-time, becomes install/update-time) and #5 ("Brain is remote by design, not optional by default" -- stays true, needs a clause noting per-query keys are gone); `.claude/includes/moat.md` (the moat reframes from "pay per graph query" to "pay for the install/update right" -- the graph itself becomes freely queryable once a user is in); and the personal-memory business-model note (`project_mindrianos_business_model.md`: "Free tier = prompt-Larry + Brain MCP; paid = trained Lawrence model" -- needs revisiting against the new model).

Cross-references: seeds directly into Theo's own `.planning/ROADMAP.md` Phase 9 ("Brain-Contract Cutover") open doctrine question -- "what happens to `brain_ask`/`brain_query`/`brain_search` (the three highest-traffic real callers, none contract-pinned)... no document currently states what happens to it at cutover" -- this phase's decision answers that directly: they become keyless/unconditional. Also touches Phase 234 (MindrianOS as Infrastructure: Skills, MCP Everywhere, Open Core) and Phase 267.1 (Hooked Model onboarding audit -- removing the key-friction step changes the onboarding Trigger/Reward/Investment legs). Directly resolves the Brain-key friction Gaurav Thorat's trial-install testimonial flagged (`docs/testers/gaurav-thorat/FEEDBACK.md`, the `rethinking-mindrianos` research trail).
**Requirements**: MOAT-01, MOAT-02, MOAT-03, MOAT-04, MOAT-05, MOAT-06 (phase-local working IDs minted at planning time; `.planning/REQUIREMENTS.md` carries no Phase 269 rows, so these are NOT yet backed by the project requirements doc and need formal registration)
**Depends on:** none technically, but sequenced after Theo's own Phase 9 gets a firmer timeline for the actual install/update-gate ENGINEERING (building a check against an interim cutover state risks throwaway work). The DECISION-RECORDING half (updating decisions.md/moat.md) can happen now via this phase's own planning. Verified 2026-08-27: Theo Phase 9 is blocked on Phase 8, Phase 8 on Phase 7, and Phase 7 is mid-execution at plan 07-02 of 12, so the gating condition is TWO unplanned phases away. Plans 01 through 04 are the executable decision-recording family; plan 05 is the deferred engineering family and is held behind a blocking human-action gate.
**Plans:** 5 plans in 5 waves

Plans:

- [x] 269-01-PLAN.md - Wave 0 test infra: `tests/269-doctrine-reconcile.test.cjs` + `tests/run-all-269.sh`, committed RED as the can-fail proof (commits `abfd3298`, `0a306a27`)
- [x] 269-02-PLAN.md - Reconcile `.claude/includes/decisions.md` rows 1 and 5 and add the commercial-boundary clause to `.claude/includes/moat.md` (commits `7069e2d6`, `30be509f`)
- [x] 269-03-PLAN.md - File the dated amendment record and the four cross-cutting flags (BUSINESS-MODEL-AND-MOAT.md, the personal-memory note, LICENSE grant (d), the Gaurav RCA gap) (commit `fdbcd8ca`) -- `bash tests/run-all-269.sh` now PASS=5 FAIL=0 SKIP=0
- [x] 269-04-PLAN.md - Blocking decision checkpoint: credential model A (replace) / B (unify) / C (promote install token), then record the choice. Navigator chose option-b (unify: one credential, two authorized uses); Q2 answered as refuse-to-operate, stays public. Recorded in `docs/AMENDMENT-2026-08-27-DECISIONS-1-AND-5-MOAT-SHIFT.md` (commit `621bf707`).
- [ ] 269-05-PLAN.md - DEFERRED engineering family: `autonomous: false` behind a blocking `checkpoint:human-action` on Theo Phase 9; produces specs only, zero entitlement-check code. Gate checked 2026-08-27 and did NOT clear: 3 of 6 preconditions fail (Theo Phase 9 and Phase 8 both still read `Plans: TBD`, Theo Phase 7 is mid-execution at plan 2 of 12, not completed). Tasks 2/3 correctly did not run -- reporting the block is this plan's designed success outcome, not a failure. See `269-05-SUMMARY.md` for the full six-item evidence table. Re-check once Theo's own ROADMAP.md Phase 9 no longer reads `Plans: TBD`.

### Phase 272: Phase 134 Real Remediation -- CJS Python Elimination Port

**Goal:** Phase 134 (source: `SEED-013`) was scoped to eliminate Python from the user-machine surface entirely -- replacing `scripts/*.py` HSI/reverse-salient analyzers (`compute-hsi.py`, `rs-engine.py`, `lib/core/rs_math.py`, `rs_corpus.py`, `rs_hybrid.py`, `rs_cache.py`, and 7 sibling whitespace scripts) with in-process `@huggingface/transformers`-based CJS modules (`lib/core/rs-engine.cjs`, `rs-math.cjs`, `hsi-*.cjs`, per Phase 134's own design table). Its 8 plans read COMPLETE in tracking, but the RCA filed this session (`.planning/debug/phase-134-python-elimination-false-complete.md`, severity: blocker) proves the CJS port code does not exist anywhere in the repo -- `134-01-SUMMARY.md` and `134-08-SUMMARY.md` are both `kind: summary-stub, generated_by: doctor --drift --fix (I001 auto-stub)`, a structural drift-checker satisfying "a SUMMARY file exists" without ever verifying "the plan's code was actually written." `requirements-hsi.txt` (PyTorch ~2GB + numpy + sklearn + requests) is still a real, live, required dependency today for 3 of the original 8 named commands (`/mos:find-bottlenecks` via `rs-engine.py`; `/mos:act` and `/mos:mos-reason` via `compute-hsi.py`; `/mos:diagnostics` partially, already self-healing) -- refined down from the RCA's original 8-command estimate, since `root-cause.md`, `systems-thinking.md`, `value-proposition.md`, and `new-project.md` were confirmed to have zero direct Python dependency (their grep hit was a next-command suggestion string, not an invocation).

This session (2026-08-27, goal-directed 265-271 sweep) shipped only the near-term mitigation ("Change 1", commit `5dce0a24`): wired the plugin's own already-shipped `scripts/lib/ensure_ml_deps.py` auto-installer into `compute-hsi.py` and `rs-engine.py`, matching the 6 sibling scripts that already had it. This makes the Python dependency self-remediating (`doctor --check-rs-engine --fix`) instead of a hard manual-pip-install wall, but does NOT eliminate Python -- Phase 134's actual, tracked, still-false objective. Two changes remain:

- **Change 2 (the real fix, this phase's primary scope):** the actual `@huggingface/transformers` CJS port per Phase 134's own design table -- `lib/core/rs-engine.cjs`, `rs-math.cjs`, `hsi-*.cjs` replacing the Python analyzers. `Xenova/multilingual-e5-large` running in-process; pure-JS math port for cosine similarity, LSA approximation, HSI scoring. This is real, roadmap-scale build work, not a follow-up commit -- do not underscope it as a quick patch.
- **Change 3 (process fix, prevents recurrence of the false-complete pattern itself):** `doctor --drift --fix`'s I001 auto-stub currently satisfies "a SUMMARY file exists" by writing a stub that reads identically to a real completion in any status rollup (ROADMAP.md, MILESTONES.md, `--acceptance`) that only checks file presence. Required: an auto-stubbed SUMMARY should propagate a visible UNVERIFIED/NEEDS-REVIEW flag into the phase's own rollup status instead of silently reading as equivalent to a real SUMMARY. Investigate `lib/core/drift-baseline.cjs`'s `stubMissingSummary()` (wired from `scripts/doctor.cjs`'s `--drift --fix` heal arm) as the likely fix site (already located, not yet touched, by the RCA).

Also carries forward, not yet done: SEED-013's own frontmatter needs a second correction pass (its 2026-07-14 self-correction fixed the seed's own status field but not Phase 134's plan/summary tracking one layer down -- same root pattern, one level deeper, unaddressed).

Cross-references: `.planning/debug/phase-134-python-elimination-false-complete.md` (`status: resolved-partial` -- kept open in `.planning/debug/`, deliberately NOT moved to `resolved/`, since Change 1 alone does not close a `severity: blocker` finding), `.planning/debug/knowledge-base.md` (Change-1 summary block filed 2026-08-27), `.planning/debug/python-requirements-orphan-deps-audit.md` (cross-linked, narrower hygiene scope, unaffected), `.planning/phases/134-cjs-port-of-python-analyzers-via-xenova-transformers-elimina/` (the original, falsely-closed phase -- this new phase does not silently reopen or renumber it; 272 is the real remediation, 134's own record stays as historical evidence of the false-complete pattern for Change 3's own fix to reference). Canon Part 6 (dog-fooding -- the plugin's own tracking told a false story about its own state) and Part 7 (reuse-before-build -- other seeds/phases reading Phase 134's status as ground truth is exactly the failure mode Part 7 exists to prevent) both apply.
**Requirements**: PYPORT-01, PYPORT-02, PYPORT-03, PYPORT-04, PYPORT-05, PYPORT-06, PYPORT-07 (phase-local working IDs, minted in `272-RESEARCH.md`'s Phase Requirements section 2026-08-31; registered complete in `.planning/REQUIREMENTS.md` at phase close by plan 272-11, per the Phase 273/CHOKE precedent)
**Depends on:** none technically. Sequenced after Phase 271 in this document only because it was registered during the same session, not because of a real dependency -- either can be planned/executed first.
**Plans:** 11/11 plans complete

Plans:

- [x] 272-01-PLAN.md -- Wave 0 test infra: `tests/run-all-272.sh` aggregator, the sklearn `svd_flip` sign-convention spike (pinned live against installed sklearn 1.8.0), and 5 fixed-input unit RED tests (tfidf parity, abs-diff top-k, direction convention, spectral, hsi-lsa algorithm)
- [x] 272-02-PLAN.md -- Wave 0 fixture room (90+ artifacts) + 20-pair probe corpus + ARPACK-regenerated Python baseline + measured noise-floor gate threshold + 2 RED integration tests (rs-engine contract, rank agreement)
- [x] 272-03-PLAN.md -- Wave 0 dispatch/infra RED tests: dispatch-chokepoint + rule6-amended acceptance greps, cache-probe/cache-location unit tests, Pinecone /embed unit test (mocked fetch)
- [x] 272-04-PLAN.md -- `rs-backend-dispatch.cjs` (D-04 flag chokepoint), `pinecone-inference.cjs` (D-01 /embed module), `embedding-spine.cjs` D-06/D-07 cache fixes
- [x] 272-05-PLAN.md -- `lib/core/numeric/svd.cjs` (deterministic truncated SVD + sklearn's verified svd_flip) and `lib/core/numeric/tfidf.cjs` (sklearn-compatible TF-IDF)
- [x] 272-06-PLAN.md -- `lib/core/rs-math.cjs`: full port of `rs_math.py` (Convention A, topic-keyword-membership signal)
- [x] 272-07-PLAN.md -- `lib/core/hsi-lsa.cjs` (Convention B, cosine-on-SVD) + `lib/core/hsi-spectral.cjs` (Markov/OMHMM spectral surface)
- [x] 272-08-PLAN.md -- `lib/core/rs-engine.cjs`: Mode A internal orchestration + REVERSE_SALIENT edge writes; generates and gates against the real candidate-cjs fixture (the phase's core numerical proof)
- [x] 272-09-PLAN.md -- `lib/core/hsi-engine.cjs`: Tier 1 orchestration (Tier 2 explicitly refused, not silently skipped)
- [x] 272-10-PLAN.md -- Wire the D-04 dispatch at all 3 real callers (reverse-salient-agent.cjs, intelligence-cascade.cjs, futures/orchestrator.cjs) + D-09 rule-6 amendment in both live copies, same commit
- [x] 272-11-PLAN.md -- Full regression gate (doctor --acceptance, build-connector-registry --check), PYPORT-01..07 registration in REQUIREMENTS.md, DEFERRED-SCOPE.md

### Phase 273: SQLite Graph Chokepoint Hardening (writeEdge silent-failure + propagation-gap fixes)

**Goal:** A `code-reviewer`-skill pass over the local SQLite graph layer (`lib/core/room-db.cjs`, `lib/core/navigation.cjs`, `lib/core/navigation/*.cjs`, `lib/core/node-insert.cjs`), run this session, found 5 Critical + 12 Major + 10 Minor issues, all grounded in file:line citations and 3 of the 5 Criticals empirically reproduced against this checkout. Full report: `specs/mindrianos-plugin_sqlite-graph-layer_code-review.md`. Verdict: Request Changes. A separate, independent spec-mining pass the same session (`specs/mindrianos-plugin_room-graph-memory_reverse_spec.md`) corroborates the same root weakness from a different angle (`room-birth.cjs`'s nested-`BEGIN` silently voiding `setFocus`/`confirmNode` during room creation) -- two independent analyses landing on the same class of bug is a strong signal, not a coincidence.

**The headline finding:** this repo's CLAUDE.md asserts "typed edges and `memory_event` nodes are written only through" `navigation.cjs` (the Part 9 chokepoint). `node scripts/check-substrate.cjs --baseline` on this checkout returns **208 violations** against a documented baseline of **195** (`docs/architecture/SUBSTRATE-BASELINE.md:26,285`) -- the claim is currently false by at least 55 raw-write sites. The guard only blocks violations a staged diff *adds*, so debt on existing lines accrues invisibly.

**The five Critical issues (all in the write path of the single chokepoint this architecture depends on):**

1. **C1 -- `writeEdge` (`lib/core/navigation/edges.cjs:833-842`) returns `ok: true` for a write silently discarded** by its own correct confirmed-row guard. `run()`'s `changes` count is never checked. Reproduced: a second write to the same edge returns `ok:true` and changes nothing. `room-birth.cjs:940-947` throws `nested_within_write_failed` only on `!ok`, so it cannot detect this.
2. **C2 -- `writeEdge` fails outright against any handle from `lazygraph-ops.openGraph`** (38 call sites, the most-used opener in the repo), because that opener never runs the Phase 224 migration that added the `review_status` column `writeEdge` unconditionally references. Reproduced: `table edges has no column named review_status`.
3. **C3 -- Brain-supplied edge types bypass the closed `ALLOWED_EDGE_TYPES` allowlist entirely.** `lib/core/navigation/ingestion.cjs:57` is a raw `INSERT OR IGNORE` that never passes through `writeEdge`, so a remote Brain response can mint arbitrary edge types into the local room graph. Also defeats the CI guard twice over (path allow-listed; `INSERT OR IGNORE` doesn't match the guard's regex either, see M3).
4. **C4 -- the busy-timeout fix CLAUDE.md pins the `node >=22.16.0` engine floor to is applied at 1 of ~20 `DatabaseSync` openers.** The unprotected ones include `lazygraph-ops.cjs:434` (most-used opener, 38 call sites) and the cross-session registry store `cross-room-store.cjs:68`, whose `withStore` wrapper silently swallows lock contention into a fallback value. Live-fire, not hypothetical, given this repo's own documented multi-session-sharing-one-tree operating reality (lived through this exact session).
5. **C5 -- a locked or corrupt `room.db` is misreported as `no_room_db`.** `spine-events.cjs`'s `_emit` already proves the file exists via `fs.statSync` before the catch block that reports `no_room_db` -- the only two errors reachable there are `RoomDbBusyError`/`RoomDbBrokenError`, neither of which means "no database." A momentarily-busy room reads as an empty cold-start room to the F-selector. Only 2 of 35+ `openRoomDb` call sites actually consume the typed errors Phase 236 (GRAPHDB-02) was built to provide; the rest still swallow.

**The reviewer's own framing, worth preserving verbatim as this phase's thesis:** "The underlying SQL craft is not the problem... What is missing is **propagation**: several of the good fixes here were applied at exactly one site and never carried to their siblings -- the busy timeout (1 of ~20 openers), the nested-transaction guard (1 of 9 `BEGIN` sites), the guarded `ROLLBACK` (1 of 4 migrations), the typed error consumption (2 of 35+ call sites), the `PRAGMA` schema probe (`nodes` but not `edges`). Closing that propagation gap, rather than writing new code, is most of the work." Highest-value single change per the review: make `writeEdge` `changes`-aware and add the same `PRAGMA table_info` fallback `node-insert.cjs` already uses for `nodes` -- closes C1 and C2 together, in one function.

**12 Major issues** (design/maintainability, not must-fix-before-anything): phantom `edge_id` never persisted (M1); the cross-room aggregation fence at `edges.cjs:45` is a comment, not enforcement -- the real fence is structural (`writeEdge` takes `(db, params)` and physically cannot open a second room's db) (M2); the substrate CI guard's regex misses `INSERT OR REPLACE/IGNORE INTO` entirely (M3); the 195->208 baseline drift itself (M4); every transaction uses `BEGIN` (DEFERRED) never `BEGIN IMMEDIATE` (M5); the nested-transaction `ownsTransaction` guard exists at exactly 1 of ~9 `BEGIN` sites, in `ranker-weights.cjs`, and was never propagated (M6); 3 of 4 migrations issue an unguarded `ROLLBACK` that can mask the real error (M7); `RoomDbBusyError`'s documented retry contract has zero implementations (M8); nothing asserts the Node >=22.16.0 floor at runtime (M9); unguarded `JSON.parse` on graph-sourced data can take down `buildBrainPacket`/`findRecentChanges` on one malformed row (M10); `lib/wiki/graph-links.cjs` interpolates SQL through a hand-rolled escaper outside the CI guard's Cypher-only scan (M11, not exploitable as written, still ungoverned); two competing schema authorities for `nodes`/`edges` depending on which opener touches a room.db first (M12, C2's root cause).

**Positive, for balance (do not lose this in remediation):** zero SQL injection anywhere in the primary review scope; the parameterized cross-room `ATTACH` in `graph-derivation.cjs` is exemplary (a real injection vector, found and closed, with the finding preserved in comments); Phase 236's failure classification (`room-db.cjs:94-227`) is described by the reviewer as "the best-grounded code in the module"; `lazygraph-ops.cjs`'s indexer-ownership allowlist is real data-loss prevention with the reasoning attached; `cross-room-store.cjs` shows what a real property/endpoint fence looks like (the model `edges.cjs` should follow for M2); migrations are sentinel-idempotent and defensively probed; test coverage is real (1184 files, a dedicated Phase 236 suite covering the hard cases).

Cross-references: `specs/mindrianos-plugin_sqlite-graph-layer_code-review.md` (the full report, Critical/Major/Minor + Questions for the author + Positive feedback sections), `specs/mindrianos-plugin_room-graph-memory_reverse_spec.md` (the corroborating spec-mining pass, its own U-1 finding on `room-birth.cjs`'s nested-`BEGIN`), `docs/architecture/SUBSTRATE-BASELINE.md` (stale at 195, needs regenerating per M4), Phase 236 (GRAPHDB-02, the typed-error work this phase's C5 finds under-consumed), the standing WATCH item `feedback_false_success_silent_skip_gates_academy_testers.md` (C1 and C5 are both textbook instances of that exact class).

**Prior-art cross-link (verified, not taken on trust):** `~/MindrianRooms/rethinking-mindrianos/research/2026-07-25-graph-query-time-collapse-sag-paper-sqlite-kg-crate/` and `.planning/seeds/SEED-074-local-graph-read-layer-lacks-salience-and-query-time-joins.md` diagnosed an ANALOGOUS but distinct failure class one month earlier: a langtalks-graph-expert read-time query (`query_relationship`) silently dropped real, existing edges because its BFS node-dump exhausted the token budget before any edge line printed -- the graph was built correctly, the READ path lost the data. Named in the literature as the SAG paper's (arxiv.org/html/2606.15971v1) "systematic decoupling between offline structure and online recall." **Related, not identical, to this phase's findings:** SEED-074's gap is read-time (query traversal degrading under budget/density pressure, no salience/clustering primitive); C1/C2 here are write-time (a write silently discarded, a schema mismatch silently failing). Same family -- a chokepoint that looks correct but data doesn't actually get through -- different mechanism and different fix shape. Worth the same discipline SAG argues for: propagate the fix pattern (typed check + explicit signal), not just patch the one reported symptom. SEED-074 stays gated (unfired -- checked live during this same session via `mcp__langtalks-graph-expert__get_entity`/`query_relationship`, corpus is healthy at 8,543 nodes/19,765 edges but `query_relationship`'s BFS-zero-edges bug reproduced again live on 4 of 5 fresh queries this session, `relationship_path`/`get_entity` remain the reliable point-to-point path per the standing hard rule) -- this cross-link does not fire it, just records the connection for whoever plans 273.

**A second prior-art candidate, verified live this session, DIFFERENT from the two crates SEED-074 already rejected:** `dpapathanasiou/simple-graph` (github.com/dpapathanasiou/simple-graph, MIT, 1,527 stars, updated 2026-08-25, checked via `gh api` -- schema and file contents read directly, not taken on a description). Unlike `sqlite-knowledge-graph` and `sqlite-graph` (both rejected in the 2026-07-25 note for requiring a compiled native SQLite extension per platform), `simple-graph` ships **zero compiled code**: a `sql/schema.sql`, a handful of `.sql` CRUD statements with qmark placeholders, and Jinja2 `.template` files for search/traversal, all pure SQL runnable from any language's stock SQLite binding -- exactly the "no native binaries" constraint that ruled the other two out. No official JS/Node port exists (bindings today: Python, Go, Julia, R, Flutter/Dart, Swift), but the SQL itself is language-agnostic and directly portable to `node:sqlite`.

Two concrete things worth Phase 273 planning time, verified by reading the actual files (`sql/schema.sql`, `sql/traverse.template`, `sql/insert-edge.sql`):

- **Schema:** `nodes(body TEXT, id TEXT GENERATED ALWAYS AS (json_extract(body,'$.id')) VIRTUAL NOT NULL UNIQUE)` -- the id is DERIVED from the JSON body, structurally impossible for id and body to drift apart. Directly relevant to M12 ("two competing schema authorities for nodes/edges, which schema a given room.db has depends on which opener touched it first") as a worked counter-example of a schema designed so there is only one thing to be a schema authority OVER.
- **Traversal:** `sql/traverse.template`'s single recursive CTE handles inbound (`target = x`) and outbound (`source = x`) as separate, explicit `UNION` branches selected by template flag, in one query. Directly relevant to U-2 (`findNearestSubRoomDecisions` silently walks only outgoing edges via `neighborhood.cjs`'s CTE, so a `NESTED_WITHIN` child->parent edge is structurally unreachable) -- this is what "handle both directions on purpose" looks like as real, working SQL, not a description of the gap.

Not a recommendation to adopt the library (no JS binding exists; the SQL would need porting). A reference implementation to plan against when 273 or SEED-074 gets to the schema-unification (M12) or bidirectional-traversal (U-2) fixes -- closer and more load-bearing than the two rejected crates were, because it is a pattern to port, not a dependency to reject.

**ICM fit, checked explicitly (per this repo's own `.claude/includes/architecture.md` Layer 0-4 model), not assumed:** `simple-graph`'s role, if ported, lands entirely inside ICM Layer 4 (Artifacts -- room entries as claims with cross-refs), as a possible re-implementation detail of the storage mechanism that already serves that layer. It does not touch Layers 0-3. Checked against this repo's actual `edges` schema (`lib/core/lazygraph-ops.cjs:177-183`), two things must NOT be ported as-is:

- **The FK constraints are a direct regression, not a neutral simplification.** `simple-graph`'s `edges` table hard-FKs `source`/`target` to `nodes(id)`. MindrianOS's own `edges` table DELIBERATELY carries no such FK, per its own in-code comment: "Phase 169 D-169-11: ... The room-lineage `NESTED_WITHIN` edge (source `room:<child>`, target `room:<parent>`) ... reference[s] ROOM node ids that are not always materialized as `nodes(id)` rows in the same db (a child room node lives in the child's db, not the parent's)." Porting the FK constraint verbatim would re-break the exact cross-room fractal-forest bug Phase 169 already fixed. Any adoption of `simple-graph`'s schema ideas must drop the FK, keep the D-169-11 comment's reasoning, and only enforce `(source, target, type)` uniqueness locally, same as today.
- **`review_status` (and the Phase 109/160/224 provenance/bitemporal columns) must stay real columns, not fold into `properties`.** `simple-graph`'s edges carry only an optional untyped `properties` JSON blob, no status/validity concept at all. ICM Layer 4 is explicitly "claims WITH VALIDITY STATUS", and Canon Part 9 requires a human to confirm a truth-claim node -- that is a first-class column this repo's schema already has and `simple-graph`'s does not. Folding it into `properties` would be a real regression against both the ICM definition and Canon Part 9, not a simplification.
- **What it does NOT inform at all: the cross-room forest.** `simple-graph` is a single-file, single-database graph -- it has no concept of the N-stores-not-one problem (a nested forest of per-room `room.db` files, `rollupSubRooms`'s cross-room `ATTACH`, the aggregation fence at `edges.cjs:45`) that is this repo's actual hardest and most distinguishing local-graph problem, per the 2026-08-27 memory-context-operator research trail's own "Theo analogy: explicitly rejected" section. Useful strictly for the WITHIN-one-room schema/traversal shape (the id-generation column, the bidirectional CTE); contributes nothing to the forest-of-rooms problem, which stays MindrianOS's own architecture to solve.

**Verdict: fits Layer 4 as a within-room storage-pattern reference, with two named modifications required before any porting (drop the FK, keep review_status as a real column) and one explicit non-fit (does not address the cross-room forest).** Not a wholesale schema swap-in.

**SEED-075 registered (2026-08-27), gated hard on this phase landing first:** `.planning/seeds/SEED-075-icm-semantic-substrate-provenance-dependency-graph.md` -- a navigator-proposed provenance/dependency/versioning sidecar (disposable SQLite under ICM's canonical filesystem, never replacing it), directly extending Section 6 of this repo's own already-cited founding paper (Van Clief & McDermott 2026, arXiv 2603.16021, cited in `docs/MWP-SPECIFICATION.md:15,25,532`) -- the paper's own words: "ICM currently provides observability but not traceability." Verified independently before filing (paper fetched and read in full, existing `packet.cjs`/decisions.md mechanisms checked against live code, not assumed). Explicit sequencing: do not start SEED-075 before this phase's 5 Critical bugs are fixed -- a provenance graph built on an unreliable write chokepoint inherits that unreliability invisibly. Full trail: `~/MindrianRooms/rethinking-mindrianos/research/2026-08-27-icm-semantic-substrate/`.

**Sibling SEED-076 registered (2026-08-28):** `.planning/seeds/SEED-076-room-walk-test-and-pattern-confirmation-threshold.md` -- checked `github.com/RinDig/icm-architect` (a community reference implementation of the same paper) against a real room; confirmed MindrianOS's room design already matches the tool's validated "Record library" form and independently validates Phase 271/274's reference-integrity approach and Phase 270's OQ-7 drift finding. One confirmed gap (the walk test fails for a tool-less foreign host), one already-built mechanism that should not be silently re-proposed (`memory_event` IS the durable-event-log pattern), and one open reuse-check (whether an N-occurrence pattern-confirmation gate already exists -- read before building). Not a build mandate; validation and vocabulary, one real open question.

**Sibling SEED-084 registered (2026-08-28):** `.planning/seeds/SEED-084-enlarge-room-schema-layered-icm-structure-plus-notion-gap-close.md` -- three independent sources (a Notion "Problem Worth Solving" template diff captured 2026-04-14 in `PROJECT.md`, this session's live icm-architect audit, and Phase 270's OQ-7) converged on the same structural gaps (no first-class `funding/` section, no self-guiding room, no always-visible per-section statement). Proposes enlarging the room schema by LAYER (icm-architect's L0-L4 hierarchy, which `MindrianRooms/CLAUDE.md` already claims but no room implements past L0/L1) rather than as a flat item list, using SEED-075's Feynman-Minto grounding for the L2 contract's Human-check and the PWS 22-task workbook's task shape as the L2 contract template. Surfaces, does not resolve, an open question: three different stage-taxonomy vocabularies (Brain's `InnovationStage` zones, the 22-task workbook's problem-type ladder, and the ad-hoc `venture_stage` strings actually in use) need reconciling before the L3 reference layer can cite one canonically.
**Requirements**: CHOKE-01, CHOKE-02, CHOKE-03, CHOKE-04, CHOKE-05, CHOKE-06
**Depends on:** none technically. Independent of Phase 272 (different subsystem: 272 is the RS-engine Python-to-CJS port, this is the SQLite write chokepoint) despite being registered the same session -- either can be planned/executed first. Not blocking or blocked by Phase 271.
**Plans:** 5/5 plans complete

Plans:

- [x] 273-01-PLAN.md -- Wave 0 verification harness: tests/run-all-273.sh, C1 + C2 RED tests (completed 2026-08-31)
- [x] 273-02-PLAN.md -- Wave 0 completion: C3 + D-04 + D-05 RED tests
- [x] 273-03-PLAN.md -- C1+C2 fix (writeEdge changes-aware + PRAGMA fallback) plus M2 comment sweep
- [x] 273-04-PLAN.md -- C3 fix (ingestion.cjs inline ALLOWED_EDGE_TYPES allowlist guard)
- [x] 273-05-PLAN.md -- Phase close: substrate baseline reconciliation, full regression, REQUIREMENTS.md registration, dev-research mirror

### Phase 274: Bare `scripts/` Invocation Anchoring (the adjacent class Phase 271 measured and did not fix)

**Goal:** Phase 271 fixed one resolution-mechanism defect (`references/...` citations resolving against session cwd instead of the plugin install dir) and MEASURED a second, adjacent one over the same four surfaces without fixing it: **34 unanchored `bash scripts/<name>` / `node scripts/<name>` invocation sites** that resolve against the user's cwd exactly the same way. Measured live by `node scripts/check-plugin-path-anchoring.cjs --report --include-scripts`, split **30 commands / 3 hand-authored skills / 1 agent / 0 pipelines**, plus **1 deliberate exclusion**. Named evidence, not a vague pointer: three of the 34 sit in `commands/file-meeting.md` at lines 771, 978 and 983 (all `node scripts/wikilink-file.cjs`), which is the proof that the originating RCA's references-only fix did not make even its own file portable. The single exclusion is `commands/status.md:13`, `- Bash(node scripts/mos-status.cjs:*)`, an `allowed-tools` frontmatter permission matcher, which DECLARES a pattern and never resolves a path, so counting it would be a false positive; the gate prints the exclusion count rather than swallowing it, so a future reader can see a suppression happened and how many.

**Why 271 deliberately did not fix this (do not re-litigate as an oversight):** a `Read` citation and a `Bash` invocation fail differently and need different verification. A citation fails silently and quietly degrades the model's output; an invocation fails loudly with a shell error, and some of these invocations are dev-only by design in the same way `/mos:radar` is (see `FOLLOWUP-271-R1` below). Verifying an anchored `Bash` line means actually RUNNING it on all three surfaces (CLI, Desktop, Cowork), which is a different and heavier verification burden than diffing a path prefix. Mixing 34 invocation changes into a 134-site citation sweep would have made the diff unreviewable and put a genuinely different risk profile behind a single green check.

**The generalizable lesson this phase should apply, from `271-AUDIT.md` and the room mirror:** this will be the THIRD pass at the same disease class in this repo. `.planning/debug/resolved/intern-w1-rooms-skill-script-path.md` fixed `bash scripts/<name>` in 11-12 SKILL.md files; `.planning/debug/resolved/file-meeting-missing-reference-files.md` fixed `references/...` in one command; Phase 271 swept `references/...` repo-wide. Every one of them was scoped **by grep pattern rather than by resolution mechanism**, which is precisely why each left the other pattern untouched. Scope this phase by the mechanism it repairs (every unanchored plugin-relative path, whatever token follows), not by the string that happened to surface it, or a fourth pass will be needed.

**Also carries `FOLLOWUP-271-R1`** (registered here by plan 271-05, previously code-only): split `/mos:radar` into a dev-only `--fetch` write path and a user-safe anchored read path. Owner: repo navigator (the human who ruled `option-d`). Residual risk: `commands/radar.md` lines 51, 52, 95 and 99 are pure READS reached by plain `/mos:radar` (Step 2) and `/mos:radar --domain` (Step 4), so a user invoking either from their own Data Room hits exactly the file-meeting failure. It belongs here rather than in a phase of its own because it is the same read/write-path-split question this phase must answer for the dev-only `scripts/` invocations. **The naive fix is `option-b` and `option-b` is worse than doing nothing:** anchoring only the reads splits one file's citations of the SAME file across two resolution bases, so after a `--fetch` the summary a user reads would never be the summary just written. It lives in code at `REGISTERED_FOLLOWUPS` in `scripts/check-plugin-path-anchoring.cjs`, where `validateAllowlist()` throws at module load on a dangling id, so the exception and its owed work cannot be separated.

**Requirements**: ANCHOR-01, ANCHOR-02, ANCHOR-03, ANCHOR-04, ANCHOR-05, ANCHOR-06, ANCHOR-07, ANCHOR-08, ANCHOR-09, ANCHOR-10
**Depends on:** Phase 271, which measured this class and left behind the ready-made measuring instrument: `node scripts/check-plugin-path-anchoring.cjs --report --include-scripts` (the advisory tier NEVER affects the gate's exit code, so this phase must decide whether to promote it to a hard gate as part of its own close-out, the way 271-05 wired the citation tier into `scripts/verify-release` gate 10c). Not blocked by Phase 271's CLOSED-PARTIAL status: the 31 residual `references/` sites are blocked on Phase 267.3 and touch a different token, so this phase can be planned and executed independently. Re-run the instrument at plan time and do NOT assume the 34 above is still live.
**Plans:** 6/6 plans complete

Plans:
**Wave 0**

- [x] 274-01-PLAN.md (wave 0) - Extend check-plugin-path-anchoring.cjs's script tier (widened predicate, anchored/allowlisted/target classification, --check-scripts mode) plus the Wave 0 fixture suite and CLI runtime smoke test (ANCHOR-01, ANCHOR-07, ANCHOR-08)

**Wave 1** *(three parallel plans, zero files_modified overlap)*

- [x] 274-02-PLAN.md (wave 1) - Command sweep batch A: bono, causal, export (incl. the python3 render-pdf site), file-meeting, find-analogies, intel-pipeline, mos-reason (ANCHOR-02)
- [x] 274-03-PLAN.md (wave 1) - Command sweep batch B: mva-brief, new-surface, publish, room, skill, snapshot, vault (ANCHOR-02)
- [x] 274-04-PLAN.md (wave 1) - Hand-authored skills (long fail-closed form) and the 1 agent site (short form), plus SCRIPT_ALLOWLIST entries and FOLLOWUP-274-R1/R2 registration for the status.md matcher drift and the help.md/eureka.md fallback-convention question (ANCHOR-03, ANCHOR-04, ANCHOR-06)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 274-05-PLAN.md (wave 2) - Mirror regeneration (build-skill-mirrors.cjs) and full sweep verification / live count reconciliation (ANCHOR-02, ANCHOR-05)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 274-06-PLAN.md (wave 3) - Gate 10f wiring into scripts/verify-release, REQUIREMENTS.md registration, CHANGELOG/ROADMAP/knowledge-base close-out, and the dev-research compositing trail (ANCHOR-09, ANCHOR-10)

**Outcome:** all 6 plans landed; the full sweep is verified green (`bash tests/run-all-274.sh`
PASS=4 FAIL=0, `scripts/verify-release` clean end to end including the new gate 10f) and the
class is now structurally blocked at release time, not just cleaned up once. Two items were
deliberately measured and registered rather than fixed in this phase:
**FOLLOWUP-274-R1** (the `commands/status.md` `allowed-tools` matcher still reads the pre-274
bare form while the command body underneath it is already anchored -- a pre-existing,
low-severity permission-prompt drift, not a functional failure; owner: repo navigator, since
confirming whether an anchored `${...}`-bearing matcher pattern matches correctly in Claude
Code's own matcher engine could not be done safely without guessing) and
**FOLLOWUP-274-R2** (whether the newer fail-closed `${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?...}}`
form should supersede the older `./scripts/...` cwd-relative fallback convention used in
`commands/help.md` and `commands/eureka.md` -- a design question, not a defect; owner: repo
navigator). Both are registered in code at `REGISTERED_FOLLOWUPS` in
`scripts/check-plugin-path-anchoring.cjs`, where `validateAllowlist()` throws at module load on
a dangling id, so neither can be silently dropped. **D-02's Tri-Polar gap, stated explicitly:**
verification on the CLI surface includes both static path-correctness AND an actual runtime
smoke test (`tests/smoke-274-cli-invocation.sh`); Desktop and Cowork get the SAME static
path-correctness check applied to their invocation sites, but NO automated runtime execution
proof on those two surfaces -- a deliberate, named call per this repo's own Tri-Polar Design
Rule, not a silent omission, since no automation harness exists for either surface today.

### Phase 275: Enlarge Room Schema by ICM Layer (Notion Gap-Close + icm-architect Audit Convergence)

**Goal:** Promote `.planning/seeds/SEED-084-enlarge-room-schema-layered-icm-structure-plus-notion-gap-close.md` (proposed 2026-08-28) to a numbered phase. Three independent sources, four months apart, converged on the same structural gaps in every room this plugin scaffolds: a 2026-04-14 diff against a third-party Notion "Problem Worth Solving" template (`PROJECT.md`'s "Notion Template Gap Close"), the `icm-architect` skill's live audit of `launchpad-02` (SEED-076), and this repo's own Phase 270 OQ-7 (`funding/` has no real identity; `team-execution`'s `SECTION_METADATA` is thin unstructured prose against real Mentor-Profiles usage). Three occurrences of the same class of finding from three different methods is the "pattern, not gripe" bar for promoting a signal, per this repo's own `forms.md` Context-map form.

**The proposal (full detail in SEED-084, do not re-derive here):** enlarge the room schema **by LAYER**, not by flat item list. `MindrianRooms/CLAUDE.md` already claims the icm-architect L0-L4 hierarchy (identity / routing / contracts / reference / artifacts) but no room implements it past L0/L1. This phase builds the claimed layers for real: L1 gets a per-section `STATEMENT` (the one sentence always true, always visible) plus a stable room-root pointer for the self-guiding-room gap; L2 gets the missing per-section `CONTEXT.md` contract (what the section reads/does/writes, populated with SEED-075's Feynman-Minto Human-check, using the PWS 22-task workbook's task shape as template); L3 gets a genuinely new `references/`/`_shared/` folder per room (taxonomy, brand/voice, section schema) that today only exists claimed at the fleet root; L4 gets SEED-076's inline-content drift fixed. The Notion-diff section-set changes (`marketing-sales/` split from `market-analysis/`, `funding/` promoted to first-class, `value-proposition/` as its own top-level section) are the L4/L0 consequence of doing the layering properly, not a separate ask - do them in the same pass.

**Gated, not ready to plan yet.** Two conditions from SEED-084 itself, one now cleared:

1. **RESOLVED 2026-09-02.** The taxonomy open question this seed surfaced but did not resolve:
   three vocabularies coexist for "what stage is this venture" - Brain's `InnovationStage` zones
   (Discovery/Focus/Proof/Creation/Launch), the PWS problem-type ladder (Un-Defined/Ill-Defined/
   Well-Defined + Wicked escalation), and the ad-hoc `venture_stage` strings actually written
   into rooms (`INDEX.md`: "Investment", "Pre-Opportunity", "Discovery", "Validation", "Design",
   "QA"). Ruling: these are three distinct axes, not one taxonomy - problem-type is L1 routing,
   `venture_stage` is L0 identity whose SCHEMA (not its per-room value) belongs at L3, and Brain
   `InnovationStage` has zero runtime consumers in this repo today. Full ruling, grounding, and
   research trail: SEED-084's `## ADDENDUM 2026-09-02` section.

2. **Phase 270's OQ-7 - PARTIALLY RESOLVED 2026-09-04.** OQ-7 has two sub-points; they resolved
   differently:

   - The SCHEMA half is now CLOSED, no navigator sign-off needed to plan against it: SEED-084's
     `## ADDENDUM 2026-09-04` found `SECTION_METADATA`'s `default_methodologies` array
     (`lib/core/room-skeleton-scaffold.cjs:47-55`) is the same kind of L3 fact as
     `stage_relevance` - promote both in the same pass, at both the section grain and the
     `data/room-blueprints.json` family grain. Grounding this also found a real, verified defect
     in scope for this phase's own work: 2 of the 10 `default_methodologies` slugs
     (`domain-explorer`, `scenario-analysis`) match zero command in the live
     `data/command-registry.json` - dead references from an upstream rename never propagated
     (the propagation-gap shape Phase 273/276 already named), fix in the same L3 pass.

   - The SECTION-ADOPTION half - which of the 5 Notion-diff candidate sections (Meetings, Value
     Proposition, Marketing and Sales, Funding Options, Research Documents) actually get added to
     the frozen 8-entry `SECTION_NAMES`, plus the `team-execution` Mentor-Profiles schema
     thickening - is STILL OPEN. This changes what every future room is scaffolded with (a Canon
     Part 3 Tri-Context-Gate-weight call), so it stays a navigator Decision Gate rather than
     something this addendum settles unilaterally. A grounded recommendation is on record
     (favor `funding-options` as the highest-evidence single addition - three independent sources
     converge on it, live-audited as a bare empty shell today; weigh the other four
     individually, not as a bundle).

**MANDATORY (navigator ruling, 2026-08-31): langtalks-graph-expert must be consulted CONTINUOUSLY throughout every stage of this phase's lifecycle** - discuss, research, plan, and execute - not as a one-time check at research time. This phase is memory/context-engineering/agent-architecture work (layered context hierarchy, per-section contracts, a reference/factory layer) squarely inside `langtalks-graph-expert`'s corpus (memory, RAG, knowledge graphs, context engineering, agent protocols). Every plan this phase produces, and every task within those plans that touches the layer design, must show a live `mcp__langtalks-graph-expert__*` consult in its `<read_first>` or task notes, not just a passing citation. This is IN ADDITION TO, not instead of, the existing standing `icm-architect` consult (`feedback_mindrianos_dev_consult_icm_architect.md`) - both apply, langtalks for the memory/context-engineering literature grounding, icm-architect for the concrete room-structure validation (ten invariants, six-forms taxonomy, walk test).

**What NOT to steal / re-propose (Canon Part 7, per SEED-084):** `lib/core/room-skeleton-scaffold.cjs` and `lib/core/section-registry.cjs` already implement schema-driven section scaffolding - this phase EXTENDS their schema, it does not replace the mechanism. `/mos:onboard` and session-start nudges already partially cover the self-guiding-room gap for the CLI/Larry path; the real gap is the foreign-host-without-tools case specifically.

**Requirements**: ICML-01 .. ICML-16 (minted at plan time 2026-09-04; written into `.planning/REQUIREMENTS.md` by plan 275-08, the phase-close plan)
**Depends on:** none remaining - Phase 270's OQ-7 is FULLY RESOLVED 2026-09-04 (both the schema half and the section-adoption half; see SEED-084's `## RULING 2026-09-04`, `## ADDENDUM 2026-09-04g`, and `## ADDENDUM 2026-09-04j`). Navigator decision, all sourced against Brain + Theo + the actual 2026-04-14 Notion primary source: adopt `opportunity-bank`, `funding`, and `strategy` into `SECTION_NAMES` (8 → 11); `value-proposition` stays sub-structure inside `business-model`; `meetings` needs no change (already correctly modeled as a structural dir, not a section); `marketing-sales` and `research-documents` deferred (real intended content per the primary source, just never built - worth re-raising at planning time, not yet evidenced in code). `/gsd-plan-phase 275` is UNBLOCKED and can run.
**Theo forward-compatibility (navigator ruling, 2026-09-02, standing rule -- CLAUDE.md):** the
taxonomy open question this seed surfaces (which "venture stage" vocabulary is canonical) is
exactly the kind of schema-direction question Theo's own graph-rulebook governs for its own
labels -- when this phase becomes actionable, check whether Theo has already settled an
analogous vocabulary question before re-deriving one locally.
**Plans:** 8/8 plans complete
Plans:
**Wave 1**

- [x] 275-01-PLAN.md - the section tables: SECTION_NAMES 8 to 11, three new SECTION_METADATA entries, the L1 statement field, all seven propagation-gap citation corrections, section-registry promotion, blueprint data and CI gate (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 275-02-PLAN.md - the three ICM layer mechanisms in the scaffold: L1 statement render, L2 per-section CONTEXT.md writer, L3 references/ factory directory writer (wave 2)
- [x] 275-03-PLAN.md - de-duplicate the two runtime SECTION_NAMES mirrors (room-birth.cjs, grade-grant.cjs) onto the scaffold export (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 275-04-PLAN.md - reconcile the seven stale count assertions, keeping the single-legitimate-home rule test-270-baseline-schema-driven.cjs names by file and line (wave 3)
- [x] 275-05-PLAN.md - the L2 contracts for the 8 original sections, including the solution-design moat check cross-linked to competitive-analysis (wave 3)
- [x] 275-07-PLAN.md - the two L3 reference documents: SECTION-SCHEMA.md (venture_stage axis, both methodology grains, the precedence rule) and SUB-SCHEMAS.md (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 275-06-PLAN.md - the L2 contracts for the 3 new sections, including the opportunity-bank to funding pipeline in both directions and the dilutive/non-dilutive scope (wave 4)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 275-08-PLAN.md - the idempotent additive migration for existing rooms, the phase assertion suite, run-all-275.sh, and the REQUIREMENTS.md block (wave 5)

### Phase 371: Navigator startup UI - first room and returning workday

**Goal:** Give first-time users a clear, approved path to create a local room and returning navigators a grounded start to their workday, through a focused v5 embedded room UI over the existing MCP startup operations.
**Requirements**: STARTUI371-01 through STARTUI371-08
**Depends on:** Existing room-first/startup foundation (ecde228dc, ec3d56380);
no dependency on the unrelated Phase 370 grading contract. Shared gate/session
and MCP bridge authorities remain unchanged.
**Canon:** Parts 3, 7, 8, 9, 11, 12; external Design Canon v5 for this surface.
**UI contract:** `371-UI-SPEC.md` approved 2026-10-19, all 6 design dimensions pass;
`371-CONTEXT.md` records scope and `371-UI-SPEC-REVIEW.md` records the inline contract review.
**Success Criteria** (what must be TRUE):

1. A clean home shows first-room name/purpose preparation and the exact local destination before explicit F.0 approval; reject/defer and uncertain retries preserve existing creation and durable-receipt semantics.
2. An ongoing room opens only after effective binding and loads saved memory, workday baseline, changes, open questions and pending decisions before F.1.
3. Both journeys meet the v5 room-space, human-gate, copy, type and color contract in narrow/wide hosts with keyboard, zoom, reduced-motion and failure coverage.
4. Missing history, unavailable memory and wrong-room results are distinct; viewing a room never confirms a claim or starts Theo/commands automatically.
5. Local protocol/browser evidence is recorded separately from real ChatGPT host verification, which makes no guarantee about host panel persistence.

**Plans:** 3/3 complete (plan 03 closed by navigator waiver).
**Verification:** passed-with-waiver; 7/8 requirements locally verified, STARTUI371-08 closed by the navigator's waiver of the real ChatGPT host checks on 2026-10-29 (ruling: "371 clear i approve it ."). The real-host resource, CSP, placement and both journeys are UNOBSERVED.

Plans:

- [x] 371-01-PLAN.md - v5 startup composition and local assets
- [x] 371-02-PLAN.md - guarded startup recovery and workday handover
- [x] 371-03-PLAN.md - local acceptance/audits pass; real-host checkpoint WAIVED by the navigator (not observed)

### Phase 372: context_assemble reports what it omitted: _meta.omitted[] (SEED-134 Plan 01, bounded focus deferred)

**Goal:** `context_assemble` returns `_meta.omitted[]`, an additive list naming each omission with its reason and count (or null), and reports a thrown leg as `leg_failed` instead of an empty result (SEED-134 Plan 01).
**Requirements**: OMIT372-01 to OMIT372-07 (372-SPEC.md requirements 1 to 7)
**Depends on:** Phase 371
**Plans:** 2/2 plans complete (verified 2026-10-20, see 372-VERIFICATION.md)

Plans:

- [x] 372-01-PLAN.md - golden snapshot before any code, try/catch audit, omitted[] collector in room-context.cjs
- [x] 372-02-PLAN.md - tool description sentence and wire snapshots, test-372-omitted.cjs, run-all-372.sh, SUMMARY

### Phase 373: Integrate Eureka graph algorithm services with authorized MindrianOS local graph projection

**Goal:** Bring the reviewed adapter wave into the canonical plugin checkout, align it with Eureka's current 66-capability catalog, and make five standalone graph algorithms callable over explicit authorized MindrianOS graph projections.
**Requirements**: EUREKA-HOST-01 through EUREKA-HOST-05.
**Depends on:** Phase 372
**Plans:** 2/2 plans complete

Plans:

- [x] 373-01-PLAN.md - rebase the reviewed adapter wave, reconcile current catalog coverage, and bind the five graph services to the authorized local graph

### Critical path after Phase 372 (SEED-134, ruled 2026-10-20)

372 (done) -> 373 (five graph services MVP) -> 374 (adapter surface completion) -> 375 (evidence gate) -> 376 (bounded focus) -> 377 (outer ring and crosses_boundary) -> 378 (review surface).
Off the path: 379 (split-out RS features). Phases 376 to 378 are conditional on the Phase 375 decision; if it says kill, they are retired.
External gates: the beta.73 cut; the plugin node_modules restored; Eureka job-store lock and a distinct budget status; the authorship and reuse rights of the five graph services.

### Phase 374: Adapter surface completion: remaining Eureka graph tools, capability and job tools, tool-budget decision, job recovery (SEED-134 critical path)

**Goal:** Complete the Eureka adapter surface beyond the Phase 373 services: the remaining dedicated graph tools, the generic capability run and job tools, and the host handoffs, with the tool-budget decision made and job state surviving a host restart. Eureka-side prerequisite: job-store owner lock and terminal-state guard, a distinct budget_exceeded status.
**Requirements**: ADAPT374-01 tool-budget decision (router or re-baseline) with the token figure; ADAPT374-02 job sessions bound to MCP session and room, request size cap, recovery of a lost job by asking Eureka for its status; ADAPT374-03 projection handle or paging above 256 KiB; ADAPT374-04 generic path refuses results without scope and snapshot ids; ADAPT374-05 catalog cached per process; ADAPT374-06 live tests (bridge, job cancel, capability run) pass on an idle host
**Depends on:** Phase 373
Gates: beta.73 cut; plugin node_modules restored; Eureka job-store lock and budget status landed (external, Eureka repo); owner call on the 25-tool surface.
**Plans:** 14/14 plans executed (all 14 have summaries; close commit 0051bc545; open: ADAPT374-02 multi-host proof waits for the Eureka owner lock, ADAPT374-06 live restart proof T12 is owner-run)

Plans:

- [x] 374-01-PLAN.md - refresh the stale 267 wire pins (25 tools of beta.74) and fix the registration-api attribution
- [x] 374-02-PLAN.md - extend the fake engine with the pair-screen routes, job files and a restart switch
- [x] 374-03-PLAN.md - extract one shared approval gate minter (no fourth copy)
- [x] 374-04-PLAN.md - answer gate wrapper for the Phase 374 owner cards, per plan, over 390-gate.cjs
- [x] 374-05-PLAN.md - RED tests for start guards, owner binding, result verifier and catalog cache, and the phase aggregator
- [x] 374-06-PLAN.md - harden the generic job path: size cap, lineage ids, owner binding, catalog cache, pair-screen result verifier
- [x] 374-07-PLAN.md - owner decision cards D1 to D7 with token gates (ends at one NEEDS_HUMAN line)
- [x] 374-08-PLAN.md - pair screen route, plan then approval gate then start, verified result (gated by the cards)
- [x] 374-09-PLAN.md - /mos:eureka screen subcommand (gated)
- [x] 374-10-PLAN.md - plugin job record and recovery of a lost job by asking the engine (gated)
- [x] 374-11-PLAN.md - interim engine_busy guard until the Eureka owner lock lands (gated)
- [x] 374-12-PLAN.md - top_k 200 and paged job results above 256 KiB (gated)
- [x] 374-13-PLAN.md - forget tool, honest job tool descriptions and the final pin moves (gated)
- [x] 374-14-PLAN.md - tool budget decision record with the token figure, engine guide, release suite registration (gated)

### Phase 375: JHTV derive re-measure and baseline A/B with no holonic code: the evidence gate for bounded focus (SEED-134 gate)

**Goal:** Decide with evidence whether bounding helps at all: re-run the graph derive on the JHTV room and re-measure section coverage, write the success criteria first, then run the Eureka scout over the whole room against one section at a time with no holonic code. Output is a signed decision, not a feature.
**Requirements**: GATE375-01 coverage figure before and after derive; GATE375-02 success criteria written and dated before the run (reviewer accept or reject rate, time to a decision; the owner sets any targets); GATE375-03 whole-room versus per-section runs recorded with the lineage ids; GATE375-04 proceed or kill decision recorded against the SEED-134 kill criteria
**Depends on:** Phase 374
Gates: JHTV room bound and derived; the scout tool available (Phase 374) or the Eureka CLI on a prepared bundle; reviewer time. Kill criteria in SEED-134 apply.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 375 to break down)

### Phase 376: Bounded focus by holon in context_assemble: membership source, bounded input, unassigned disclosure (SEED-134 Plan 02, gated)

**Goal:** Only if Phase 375 says proceed: add an opt-in bounded mode to context_assemble that keeps results inside one holon (section or sub-room) plus declared portal neighbors and reports everything else, including nodes with no recorded holon, as omitted.
**Requirements**: BOUND376-01 membership source chosen from the Phase 375 findings (provenance grouping, a reviewed source_section backfill, or neighborhood distance); BOUND376-02 bounded input valid only with focus_node_id; BOUND376-03 unassigned and outside_focus counts in _meta.omitted; BOUND376-04 default behavior byte-identical (golden); BOUND376-05 containment cycle check on the edge write path if NESTED_WITHIN is relied on
**Depends on:** Phase 375
Gate: Phase 375 decision is proceed. If it says kill, this phase and 377 and 378 are retired.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 376 to break down)

### Phase 377: Outer ring and crosses_boundary discovery candidates with evidence class and review (SEED-134, gated)

**Goal:** Only if Phase 376 holds: let discovery propose links that cross a holon boundary through typed bridge nodes with a capped outer ring, each candidate flagged crosses_boundary, carrying an evidence class from the existing verification ladder and staying proposed until a person confirms it.
**Requirements**: RING377-01 outer ring is a visible, approved node list before projection, never a silent widening; RING377-02 crosses_boundary computed at read time from the two endpoints; RING377-03 evidence class uses claim_verify rungs 1 to 5; RING377-04 candidates remain proposed and unevidenced until a gate approval; RING377-05 temporal replay backtest with a negative control before any maturity claim
**Depends on:** Phase 376
Gates: Phase 376 verified; the rights question on the five services cleared if their output feeds user-facing candidates.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 377 to break down)

### Phase 378: Review surface for discovery proposals as an MCP App, approvals through the existing gate (SEED-134, gated)

**Goal:** Give reviewers a visible surface for discovery proposals: a ranked table with source references, snapshot id, partial badge and evidence class, built as an MCP App on the existing MindrianOS server. Approve and reject go through the existing gate, never directly from the page.
**Requirements**: UI378-01 follows the mindrian-mcp-app house rules and the De Stijl design canon, plain-English copy; UI378-02 no write from the page, approvals only through gate_render and gate_answer; UI378-03 text fallback for hosts without UI; UI378-04 its own safety review of the human-review contract before any approval action exists
**Depends on:** Phase 377
Gates: Phase 377 candidates exist; design and safety review; tool-budget impact stated.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 378 to break down)

### Phase 379: Split-out RS features: rs_experts_find, rs_thesis_read and the rs-experts command rewrite (off the critical path)

**Goal:** Move the RS features out of the adapter branch into their own change: rs_experts_find, rs_thesis_read and the /mos:rs-experts command rewrite that deletes 180 lines of the old local-mirror behavior. Off the critical path; can run in parallel after Phase 373.
**Requirements**: RS379-01 behavior change to /mos:rs-experts decided and documented; RS379-02 prior thesis reader and author search keep a bound-room, read-only contract with their own tests; RS379-03 contract-version comment history includes them
**Depends on:** Phase 373 (off the critical path)
Gate: owner decision on replacing the local-mirror behavior of /mos:rs-experts. Not on the critical path.
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 379 to break down)

### Phase 379.1: Graph derive drain and scout runaway CPU: embed once, bound the pairs, cap the workers (beta.73 blocker) (INSERTED)

**Goal:** Stop the graph derive drain and the session-start scout from taking the whole CPU on a large room. Today a room-scope queue entry scores every pair of files (about 2.4 million pairs on a 2,194-file room, per the 2026-10-21 incident report), re-embeds both files on every pair, runs with no time limit, no priority and no thread limit, and restarts at every session start because a killed worker never counts as an attempt. Embed each file once and cache the vector by content hash, bound the work per drain with a cursor, cap the worker (time, priority, ONNX threads in embedding-spine.cjs so every encoder user gets it), count a killed worker as an attempt, and make the lock prove its PID is dead before a reclaim. Apply the same caps to the scout cadence runner. Ship in beta.73.
**Requirements**: CPU379-01 one embedding per artifact per content hash, supplied to scoreMeasured as opts.vectors (D2); CPU379-02 no all-pairs scoring in the background, a bound per drain and a cursor (D1); CPU379-03 the worker has a time limit, low priority and a thread limit set in embedding-spine.cjs (D3); CPU379-04 failures and last_attempt_at are written before the work, the entry clears only on success (D4); CPU379-05 the lock heartbeats and a reclaim checks the PID (D5); CPU379-06 the scout is bounded before buildLsaMatrix: an artifact-count cap that returns the existing degraded envelope, a timeout and killSignal on the runStep execFileSync, and a single-flight lock with a PID liveness check or a throttle stamp written at run start (D6; root cause per the debug session: the cyclic Jacobi SVD in lib/core/numeric/svd.cjs on a 2000 x 2000 Gram matrix, not the encoder); CPU379-10 a declared way to keep generated engine-input directories (for example solution-design/full-catalog-run-2026-10-18, 2119 files written by the Eureka JHTV workflow on 2026-10-18) out of the derive and scout artifact scope, so a workflow output cannot turn a 44-artifact room into a 2163-artifact room silently; CPU379-07 a doctor check for queue entries older than 7 days and locks with a dead PID; CPU379-08 real-room-run.cjs gets a fixture with more than 2,000 artifacts and a CPU-time, clock-time and peak-RSS limit (the worker self-reports process.cpuUsage() and process.memoryUsage().rss, portable to Windows); CPU379-09 all repair is on the plugin side, no change to the mindrian-eureka repo; Canon Part 8 holds, no room content leaves the machine
**Depends on:** nothing (urgent). Inputs: .planning/debug/drain-and-scout-runaway-cpu-wsl-windows.md and 379.1-CONTEXT.md in the phase directory.
**Plans:** 9/9 plans complete
Plans:

**Wave 0**

- [x] 379.1-01: Large-room fixture builder, tests/run-all-379.1.sh, 8 RED scaffolds, 4 probes (k choice, allow_spinning, 272 parity thresholds, TF-IDF density)

**Wave 1** *(blocked on Wave 0)*

- [x] 379.1-02: vector-cache.cjs, artifact-scope.cjs (wildcard-only rejection, overbroad guard), job-lock.cjs (heartbeat, pid_start, 6 h ceiling), embedding-spine thread cap
- [x] 379.1-03: Gated seeded randomized truncated SVD in svd.cjs (272 parity gate; file-copy restore on fail)

**Wave 2** *(blocked on Wave 1)*

- [x] 379.1-04: Drain: attachVectors, buildCandidatePairs top-k pruner with in-loop deadline, cursor, cap, ceiling with disclosed skip, attempt record, lock swap, priority, budget, --report-usage, backfill async reroute
- [x] 379.1-05: Scout: artifact cap before LSA, scope in _walkDir, runStep timeout, scout lock, recordRun at start; doctor check (7-day entries, dead-PID and stale-heartbeat locks, scope summary)

**Wave 3** *(blocked on Wave 2)*

- [x] 379.1-06: Large-room release leg (clock, CPU, RSS bounds; smoke refused), gate verdicts, ENV-TUNING, RULE 10 docs, 6 seeds

**Gap closure** *(plans 07 to 09, added after the first verification; waves 1 to 3 of the gap plans)*

- [x] 379.1-07: Drain RSS probe on the 2,105-artifact fixture: peak RSS 775.1 to 795.3 MB at batch 8, 1,047.7 MB at batch 16, 1,796.5 to 1,813.7 MB at batch 32 (limit 1,024 MB), encoder split out, no fix chosen
- [x] 379.1-08: Drain RSS decision record: the human chose option a-batch with batch 8 after reading the probe table; the choice is validated against the measured numbers and committed
- [x] 379.1-09: Apply the a-batch fix (default embed batch 8, was 32) and prove it live: two full large-room legs returned status ok with a drain peak of 776.9 and 780.2 MB against the 1,024 MB limit

### Phase 379.1.1: Post-beta.73 close-out (CRITICAL): ICM eval refresh via Jev, integrity gate ignores generated files, ledger rebuild in release script, Eureka branch reconcile, STATE and ROADMAP counts, website bump, key-holder notice, Windows bug seed, Layered Context baseline, Windows host checks (INSERTED)

**Goal:** Close the loose ends of the beta.73 cut before Phase 380, so the next cut ships clean. A fresh ICM eval record graded through Jev, with a doctor freshness rule that survives the next-bump. A 366 integrity gate that ignores generated, gitignored require targets. The Jev-scored ledger rebuild as a named release.sh step with a dry-run line. The reconcile of feat/eureka-adapter-rebased with main. Correct STATE counts and the ROADMAP 379.1 plan list. The mindrian-os.com bump to beta.73. The key-holder announcement decision. Two seeds: the Windows room switch bug and the Layered Context Access baseline. The Windows host checks. A real-room receipt signed for the final HEAD. Work items 6, 7, 4, 10 and 11 need a human or a peer and stop at a checkpoint.
**Requirements**: CLOSE379-01 ICM eval re-run through Jev (never plurai) and the freshness rule fixed so it holds through the next cut; CLOSE379-02 the 366 integrity gate skips generated gitignored targets with a test that fails before and passes after; CLOSE379-03 the ledger rebuild is a named release.sh step with a dry-run line and the staleness gate kept; CLOSE379-04 the Eureka adapter branch is reconciled with main by one merge commit that a human and the Codex peer approve; CLOSE379-05 STATE.md counts and the ROADMAP 379.1 plan list lines 07 to 09 are corrected with a diff check; CLOSE379-06 the website FALLBACK_VERSION is bumped to beta.73 without touching the peer's work; CLOSE379-07 the key-holder announcement for beta.73 is decided by a person; CLOSE379-08 the Windows bug report is a seed that follows SEED-117; CLOSE379-09 the Layered Context Access baseline is measured and a seed links SEED-094; CLOSE379-10 the Windows host checks are run by a person or deferred with a date; CLOSE379-11 the real-room receipt is signed by a person for the final HEAD. The R.4 recovery (npm deprecate) is out of scope. Canon Part 8 holds, no user data leaves the machine.
**Depends on:** Phase 379.1
**Plans:** 10 plans (code plans 01, 02 and 05 run in the release tree /home/jsagi/dev/MindrianOS-Plugin-release on main, because the eval stamps the tree version and the cut comes from main)

Plans:

**Wave 1**

- [ ] 379.1.1-01-PLAN.md - integrity gate skips generated gitignored targets (RED test, fix, fresh-clone proof, phase aggregator)
- [ ] 379.1.1-03-PLAN.md - STATE.md counts and ROADMAP 379.1 plan list lines 07 to 09, with a diff check
- [ ] 379.1.1-04-PLAN.md - SEED-142 Windows room switch bug (follows SEED-117) and SEED-143 Layered Context Access baseline linked to SEED-094

**Wave 2** *(blocked on Wave 1)*

- [ ] 379.1.1-02-PLAN.md - named Step 2.3 ledger rebuild in release.sh, --ledger-only mode, dry-run line, staleness gate kept

**Wave 3** *(blocked on Wave 2)*

- [ ] 379.1.1-05-PLAN.md - freshness rule fix (a release is two betas) and the ICM eval re-run through Jev

**Wave 4** *(blocked on Wave 3; each plan stops at a human or peer checkpoint)*

- [ ] 379.1.1-07-PLAN.md - website bump to beta.73 in a temporary worktree (peer gate)
- [ ] 379.1.1-08-PLAN.md - key-holder announcement decision, send or skip (human gate)
- [ ] 379.1.1-09-PLAN.md - Windows host checks sheet and result (human gate)

**Wave 5** *(blocked on Wave 4; runs alone so the merge sees a clean tree)*

- [ ] 379.1.1-06-PLAN.md - reconcile feat/eureka-adapter-rebased with main by one merge (human and Codex peer gate)

**Wave 6** *(blocked on Wave 5)*

- [ ] 379.1.1-10-PLAN.md - ledger current, real-room report for the final HEAD, receipt signed by a person (human gate)

### Phase 380: Ship the M:OS face panel mod inside the plugin (ships in the next cut)

**Goal:** Give every MindrianOS user the /m:os face panel that the owner built as a Claude Code mod: a side panel, a one-line status, prompt-box buttons and the /mos-* commands, so the room state is visible beside the chat without a command. Today the mod lives only in a session-scoped folder and dies with the session; this phase installs it with the plugin and releases it.
**Requirements**: MOD380-01 the mod installs and loads from the plugin with no manual copy; MOD380-02 the 34 engine tests (the earlier figure of 29 was wrong) run in the release gate; MOD380-03 the Theo ask sends handles only and no room content (Canon Part 8); MOD380-04 the packaging answers the TypeScript rules (CLAUDE.md D-17: erasable-only core, TSX only in a walled built package); MOD380-05 the mod adds no hook and no read that can starve a prompt (hook budgets); MOD380-06 the release carries the real-room receipt (RULE 10); MOD380-07 the panel keeps everything the plugin status line shows, plus the room and filing facts, from the same local sources, with a test that fails on a missing field (D-08); MOD380-08 the panel shows one Job line, a labelled local guess in jobs-to-be-done form that sends nothing anywhere (D-09); MOD380-09 the panel draws the 11 canon Theo faces from the byte-exact canon asset with the canon labels, and maps events to states only where a real event exists (D-10)
**Depends on:** Phase 379.1 (the runaway drain and scout CPU fix). Not on Phase 379.
Source: ~/.claude/dev-mods/0edce8e1-1cd3-4a4c-8354-d35eb4d22ffd/mos-face (stable backup ~/dev/mos-face-mod). Handoff: 380-HANDOFF.md in the phase directory.
**Plans:** 20/20 plans complete

MOD380-06 completes only when a person signs the real-room receipt at the cut that carries the panel (RULE 10); until that receipt exists the requirement stays open. Gap plans 380-16 to 380-18 (screenshot findings G1 to G7) are written and run before plan 10; if plan 10 returns PARTIAL, insert a further repair plan with /gsd-plan-phase 380 --gaps and it runs before plan 11.

Plans:

**Wave 1**

- [x] 380-01-PLAN.md - adopt the mod byte for byte as the walled package ui/mos-face with its own lockfile, wall test, 34 tests re-verified, phase aggregator

**Wave 2** *(blocked on Wave 1)*

- [x] 380-02-PLAN.md - repair the type-check inside the walled package (16 errors, raster pins)
- [x] 380-03-PLAN.md - real-terminal capture harness (tmux, scratch config folder, ANSI page, Playwright PNG, reply chip from a synthetic transcript), self-tested

**Wave 3** *(blocked on Wave 2)*

- [x] 380-04-PLAN.md - D-03 egress: search sends handles only, names stripped (known, proper and sentence-initial), honest texts; two flagged proposals (shim-only excerpt, MOS_FACE_WORDS switch) behind one flag each

**Wave 4** *(blocked on Wave 3)*

- [x] 380-05-PLAN.md - hook budgets: no subprocess, slow network clock, read back-off, plugin-matching home and rooms paths

**Wave 5** *(blocked on Wave 4)*

- [x] 380-06-PLAN.md - D-04 and D-07 copy: Theo not Larry in panel-authored text, the reply chip quotes the reply as is, no stack words, commands table generated and checked

**Wave 6** *(blocked on Wave 5)*

- [x] 380-07-PLAN.md - D-02 canon colors, exact book state names, written decisions N2 N4 N5 N6 N7 N9, the book's review in a scratch consumer

**Wave 7** *(blocked on Wave 6)*

- [x] 380-12-PLAN.md - D-10 part one: the canon Theo face asset copied byte for byte, the generator and fixture, the loader, composition and rasterizer, 44 new pins

**Wave 8** *(blocked on Wave 7)*

- [x] 380-13-PLAN.md - D-10 part two: the panel draws the 11 canon faces with canon labels, real events only, no loop, no crew, no invented hex (D-11), the visual change recorded

**Wave 9** *(blocked on Wave 8)*

- [x] 380-14-PLAN.md - D-09: the Job line, a local labelled guess in jobs-to-be-done form, one-action dismiss and fix, /mos-job

**Wave 10** *(blocked on Wave 9)*

- [x] 380-15-PLAN.md - D-08: every status line field mapped to a panel field, the room and filing facts, same local sources, the capture harness session home

**Wave 11** *(blocked on Wave 10)*

- [x] 380-08-PLAN.md - build lib/mos-face/dist (only built assets ship, the face assets included) with a freshness gate

**Wave 12** *(blocked on Wave 11)*

- [x] 380-09-PLAN.md - activate in the plugin, installed-layout proof in the real engine, release suite gate leg, RULE 10 bullet

**Wave 13** *(blocked on Wave 12)*

- [x] 380-16-PLAN.md - screenshot gaps G1, G3, G4: the sent line clears when a call is denied, the sent line says what was left out, the Job hint says what it needs (rule unchanged)

**Wave 14** *(blocked on Wave 13)*

- [x] 380-17-PLAN.md - clutter audit with counts, G5 idle gauge label, G6 dev-run note

**Wave 15** *(blocked on Wave 14)*

- [x] 380-18-PLAN.md - G7 and G2: the room tree is fully reachable, pinned header, fixed window, find, /mos-tree

**Wave 16** *(blocked on Wave 15)*

- [x] 380-10-PLAN.md - real-terminal screenshots (reply chip, status fields, Job line, the 11 faces sheet) inspected by the executor, idle CPU window, opt-out persistence

**Wave 18** *(blocked on Wave 17)*

- [x] 380-19-PLAN.md - gaps 1 to 4, 9, 11 to 13: status fields and Job line above the fold, the book's narrow rule, band under NO_COLOR and at 28 columns, one honest advice line

**Wave 19** *(blocked on Wave 18)*

- [x] 380-20-PLAN.md - gaps 5 to 8: the tree in a short pane, the crumb, balanced pages, /mos-tree list; the final real-terminal gate

**Wave 20** *(blocked on Wave 19; stops at human checkpoints)*

- [ ] 380-11-PLAN.md - book follow-ups A1 to A7 and defaults (one-flag veto of the two proposals, no re-plan), Windows and Desktop checks, real-room receipt at the cut (human gates; MOD380-06 stays open until the receipt is signed)

### Phase 381: Room scan once, render three times: node renderers behind compute-state, compute-team and analyze-room (perf change C, the fork-storm rewrite)

**Goal:** Make the room summary cheap at the root: one node room scan feeds three node renderers behind the unchanged bash entry points compute-state, compute-team and analyze-room, with byte-for-byte stdout parity proven by a diff harness and before/after hook timings measured on the real room (Stop 8.4-13.4 s and SessionStart 24-81 s today).
**Requirements**: PERF381-01, PERF381-02, PERF381-03, PERF381-04, PERF381-05, PERF381-06, PERF381-07, PERF381-08, PERF381-09 (defined in 381-RESEARCH.md "Proposed requirements"; byte parity, no per-file spawn, bounded fan-out scan, bash hash-order emulation, named divergences pinned, cache key covers renderers, measured before/after in CHANGELOG, hook require graph and zero network, legacy removal only after the recorded zero-diff run)
**Depends on:** Phase 380
**Plans:** 9 plans

Plans:

- [x] 381-01-PLAN.md - Parity gate first: OLD oracle from BASE_SHA (git archive), edge, bad-stage and divergence rooms, net guard, parity CLI, tests/run-all-381.sh, harness self-check (OLD vs OLD, OLD vs HEAD, prove-fail)
- [x] 381-02-PLAN.md - Before numbers at the phase base with the phase's own hook bench copy (SessionStart payload) and per-script timing, written to 381-MEASUREMENTS.md
- [x] 381-03-PLAN.md - lib/core/room-scan.cjs: one bounded async room snapshot (fan-out 32) and the bash-semantics helpers (BashAssoc hash order, bash-dialect frontmatter reader, read split, sort, xargs, date, grep word chars), each proven against the live tools
- [x] 381-04-PLAN.md - compute-team renderer and the room-render.cjs router with the Node 22.18 floor; wrapper header; parity on the gate rooms and a real-room copy; divergence and spawn-budget legs
- [x] 381-05-PLAN.md - analyze-room part 1: Gaps, Convergence, Contradictions, Cross-References in process (scripts/analyze-room unchanged)
- [x] 381-06-PLAN.md - analyze-room part 2: Meeting Coverage, Opportunity Bank and funding, Capability; wrapper; session-start-state cache arms for the renderer modules; parity and timing
- [x] 381-07-PLAN.md - compute-state renderer (two-phase read, team in process, meetings script once, predicate and visual-ops in process); wrapper; stop-gate-handler through persistState; parity and timing
- [x] 381-08-PLAN.md - 381-PARITY.md with five zero-diff runs and the full suite; after numbers with the same protocol; CHANGELOG entries with measured numbers only
- [x] 381-09-PLAN.md - Human checkpoint on 381-PARITY.md; remove the legacy bash bodies; re-pin test-363.1 leg D; ENV-TUNING retirement line; research mirror entry; follow-ups

### Phase 383: Beta.77 QA fixes: Windows room birth, skill routing, gate honesty, voice

**Goal:** Fix the ten findings from the owner's beta.77 QA report, worst first, each one reproduced before it is fixed. Every finding is "reported, not yet reproduced" until a wave reproduces it. P0: room creation fails on Windows (bash resolves to the WSL launcher, python3 to the Store stub; bash call sites at lib/core/navigation/room-birth.cjs lines 1439 and 1447, lib/core/room-auto-create.cjs line 240, lib/core/graph-backfill.cjs line 446; open SEED-142). P1: no /mos command fired in 19 turns, and no context_assemble or memory_event. P2: the card shows before the environment check, no card at a real fork, a raw error shown to a beginner. P3: card copy in the third person, one unsourced number, over-long replies, a folder written without a card.
**Requirements**: QA383-01, QA383-02, QA383-03, QA383-04, QA383-05, QA383-06, QA383-07, QA383-08, QA383-09, QA383-10 (defined in 383-PRD.md, one per finding)
**Depends on:** Phase 381
**Numbering:** 383 was chosen by hand. `phase add` would pick 382, and 382 belongs to the speed pass on another branch. Do not renumber, and do not reuse 382 here.
**Plans:** 10/11 plans executed

Planned waves (to be split into plans):

- Wave 1: Windows resolution (QA383-01) and the preview check (QA383-04), so no card is shown for a create that cannot run
- Wave 2: why no skills fired (QA383-02, QA383-03), diagnosis first, fix second
- Wave 3: card, voice and write fixes (QA383-05 to QA383-10)
- Wave 4: retest on the owner's Windows machine (human checkpoint; closes QA383-01 and SEED-142 only on a signed receipt)

Plans:
**Wave 1**

- [x] 383-01-PLAN.md - Wave 0 tests, part A: aggregator, shared helper, resolver, registry, spawn chokepoint, preview check, no-write-before-gate (RED first)
- [x] 383-02-PLAN.md - Wave 0 tests, part B: routing, card fork, plain failure, card copy, sourced number, voice length (RED first)
- [x] 383-03-PLAN.md - resolveRoomRuntime and spawnRoomRegistry in lib/core/platform.cjs; room-registry PY by running and the absolute RPATH fix (QA383-01, QA383-10)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 383-04-PLAN.md - six spawn sites on the helper; environment check before the card, before birthRoom and in room-auto-create; CLI pre-card check (QA383-01, QA383-04)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 383-05-PLAN.md - routing diagnosis with evidence, then Mode 1 text and no-room memory doctrine (QA383-02, QA383-03)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 383-06-PLAN.md - plain three-line failures with the verbatim line kept; Your call rule for prose forks; card copy rule (QA383-05, QA383-06, QA383-07)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 383-07-PLAN.md - third-person card lint and mode card fix; reply length shadow row and declared policy (QA383-07, QA383-09)

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 383-08-PLAN.md - unsourced-number sweep over static Larry lines (QA383-08)

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 383-09-PLAN.md - doctor room-runtime row with the Windows hook shell; D-07 seed (QA383-01, QA383-03)

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 383-10-PLAN.md - doctor doubled-room-trees row and the F.0-gated, digest-bound delete; phase gates (QA383-10)

**Wave 9** *(blocked on Wave 8 completion)*

- [ ] 383-11-PLAN.md - human checkpoint: Windows retest receipt, approved deletion on the real machine, the QA session number (QA383-01, QA383-08)

### Phase 384: Measured plugin speed pass: fix the ranked hook, database, MCP start-up and Stop findings, measure first

**Goal:** Measure first, then fix the top five. PRD Wave 1 (measure; plans 384-01 to 384-09) builds a trusted timing harness, counts the processes each hook event starts, times the prompt and Stop scripts, the MCP start, the room database open and the MCP event loop, measures one quiet real-room copy per room class, and ends in 384-RANKING.md: ten findings (S1 to S10 of 384-PRD.md) with measured medians and p95, a fixed verdict rule, the five proposed, and a stop for the owner. PRD Waves 2 to 4 (fix the top five by measured cost, the rest of the top ten, close with CHANGELOG and the push-gate review) are NOT YET PLANNED; they are planned after the owner reads the ranking.
**Requirements**: PERF384-01, PERF384-02, PERF384-03, PERF384-04, PERF384-05, PERF384-06 (defined in .planning/REQUIREMENTS.md and the plan objectives: harness; process census S1 S2 S4; script costs S5 S6 S9; MCP and database S3 S7 S8 S10; real-room copies; ranking)
**Wave 1 status (2026-11-06):** plans 384-01 to 384-11 are executed and checked (the ranking 384-RANKING.md is written; owner decisions are in 384-OWNER-DECISIONS.md). **Wave 2 (fixes, owner-approved: S1, S8, S7, S4, plus the prewarm timer, the 23ab77410 port, the split doctor gate and the S2 Write path):** plans 384-12 to 384-20 are planned and checked, serial waves 12 to 20, one lock, not executed. Requirements PERF384-F01 to PERF384-F09.
**Depends on:** Phase 383
**Plans:** 20/20 plans complete

Plans run one after the other (one quiet host, one lock); the execution wave number equals the plan number.

Plans:
**Wave 1**

- [x] 384-01-PLAN.md - carry tools/perf onto main, review it as a second reader, fix gates, lock check, failed-run rule and result schemas, add phase-guard (PERF384-01)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 384-02-PLAN.md - harness run mechanics (escaped background work, count pass, restore per target, changed-path proof) and features (4 MiB transcript, SessionStart compact, per-hook results, exports) (PERF384-01)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 384-03-PLAN.md - quiet-room preflight, room picker, merge, README, fixture smoke sets with spread, Wave 1 scope list (PERF384-01)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 384-04-PLAN.md - process census per hook event with a calibrated exec counter, event walls, SessionStart block trace, SubagentStop 1/5/20 files (S1, S2, S4; PERF384-02)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 384-05-PLAN.md - probe preload and script costs: Brain and auto-explore drains, ledger scaling, transcript read and Stop reads (S5, S6, S9; PERF384-03)

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 384-06-PLAN.md - MCP probe: start with a stubbed-npm exec check, CPU profile, watcher scaling at 1/10/58 rooms, opens per tool call, event-loop block (S7, S10, S8, S3 per tool; PERF384-04)

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 384-07-PLAN.md - database open bench: openRoomDb against a bare DatabaseSync, setup-chain statement counts, opens per SessionStart (S3; PERF384-04)

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 384-08-PLAN.md - real-room copies, one quiet room per class (local, mount): the single stop for owner question Q1, census and walls, script costs, MCP and database (PERF384-05)

**Wave 9** *(blocked on Wave 8 completion)*

- [x] 384-09-PLAN.md - frequency counts, doctor --all on main, 384-RANKING.md with a checker, and the owner checkpoint (PERF384-06)

### Phase 385: Behaviour-preserving cleanup: remove what does nothing (auditor Phase A)

**Goal:** Remove what does nothing, with the same outputs: dead modules with a caller proof, the flexsearch dependency, tracked bytecode files, and no-op hook entries. Redundant systems (kuzu, lazygraph, neo4j, pinecone, memgraph, chokidar) and test-only modules get a proof and an owner ruling first; nothing is deleted without it. Eureka is never touched. Source: auditor findings (hypotheses), PRD in this directory.
**Requirements**: CLEAN385-01 to CLEAN385-06
**Depends on:** Phase 384
**Plans:** 12 plans (planned 2026-11-05, checker PASS, not executed)

Plans:

- [ ] 385-01 to 385-12 (waves 1 to 4; plan 12 is an owner decision point). See the PLAN files in this directory.

### Phase 386: Audit bug fixes, Part 8 egress risks first (B1-B16)

**Goal:** Fix the audit bugs B1 to B16, Part 8 egress risks first (wiki BYOAPI proxy, brain_write of room-derived text, the Semantic Scholar path). Each fix: root-cause file first, failing test, fix at the origin, fixture rooms only. Owner decisions are asked as gates. Source: auditor findings (hypotheses; inferred ones are reproduced first), PRD in this directory.
**Requirements**: B1 to B16 and S2 (finding IDs, see 386-PRD.md)
**Depends on:** Phase 385
**Plans:** 47 plans, all executed 2026-11-06 (386-OUTCOMES.md: 36 FIXED, 4 HANDED-OFF or SKIPPED, 1 NOT-MEASURED; doctor --acceptance 25/25 on the final tree). Plan 21 is the close-out. Owner decisions are recorded in 386-PRD.md and the plan RCA files.

Plans:

- [x] 386-01 to 386-47 (see the PLAN files and 386-COMMIT-REVIEW.md in this directory).

### Phase 387: Eureka reachable on a normal install

**Goal:** Make Eureka reachable on a normal install, honestly: adopt an engine checkout the person already has (the NEW mindrian-eureka; never fetch or ship it), check uv, Python, Node, packages and the model with plain messages, one approved packages step, then every engine run offline with no auto-sync, all Eureka tools listed with typed refusals. Owner option A recorded in 387-DECISION-RECORD.md.
**Requirements**: EUR387-01 to EUR387-08
**Depends on:** Phase 386
**Plans:** 11 plans (executed 2026-11-06 except the owner-run live leak test; leak proof stays OPEN)

Plans:

- [x] 387-01 to 387-11 (waves 1 to 8). 387-10 builds the owner-run live leak test; run it per 387-LEAK-RUNBOOK.md.

### Phase 388: Ship less: keep tests and dead weight out of the install

**Goal:** Ship less. Measure what the npm package and the install contain (the auditor's "about 2.5 MB of tests" claim is checked against real numbers), prove by static scan and an installed-layout run what is never read at run time, ask the owner about the exclusion list, then apply it with a before and after size and a fresh-install check. Protected paths (commands, skills, agents, hooks, MCP entries, the eureka_critic baseline) are never candidates.
**Requirements**: SHIP388-01 to SHIP388-05
**Depends on:** Phase 385
**Plans:** 4/4 plans complete

Plans:

- [x] 388-01 measure, 388-02 runtime need, 388-03 decision (owner), 388-04 apply.

### Phase 389: Pyramid: seed and full (replaces the MVA family)

**Goal:** One framework, the Pyramid Principle, at two depths replaces the MVA family. Seed: a person with no room types one venture sentence and gets a one-page pyramid (Situation, Complication, Question, Answer) written by the host model at once; outside evidence comes only after a card, only as short generic phrases through the Part 8 route. Full: with a room, the Phase 363 pyramid engine upgrades the seed. One gate: build a room, keep going, or challenge. The old per-message hook, brief, option router and pipeline core are retired, mva-report becomes session-report, and the surviving modules are renamed, each behind an owner token on one card. Source: 389-PRD.md and 389-RESEARCH.md (the research changes the PRD where they conflict).
**Requirements**: PYR389-01 to PYR389-14
**Depends on:** Phase 388
**Plans:** 14/14 plans executed (planned 2026-11-07; all 14 have summaries; owner tokens D1 to D11 all APPROVE; closeout in 389-CLOSEOUT.md; open carry-overs: Jev rescore not run (389-CLOSEOUT section 6), live measure MOS_389_LIVE not run (389-MEASURE.md NOT-MEASURED), soft-alias stubs removed at v2.0.0-beta.84)

Plans:

- [x] 389-01-PLAN.md - caller proof, test baseline, generator map, stale option-2 text fixed (wave 1)
- [x] 389-02-PLAN.md - owner decision card D1 to D11 with a token gate and a checker; ends at NEEDS_HUMAN (wave 2, not autonomous)
- [x] 389-03-PLAN.md - Seed cells on short generic phrases, card and run commands with a code refusal, Part 8 canary, live measure record (wave 2)
- [x] 389-04-PLAN.md - Full depth on the Phase 363 pyramid engine: one template, one adapter (wave 2)
- [x] 389-05-PLAN.md - Seed record and the --from-brief hand-off without the option router (wave 2)
- [x] 389-06-PLAN.md - Seed and Full wired into /mos:structure-argument, evidence card, Decide gate, hitl_stages, posture D11 (wave 3, gated)
- [x] 389-07-PLAN.md - first-install reward on the Seed (D2), per-message hook removed and Larry offer (D1) (wave 4, gated)
- [x] 389-08-PLAN.md - retire the pipeline skill (D3) and the option command, skill and router (D4) (wave 5, gated)
- [x] 389-09-PLAN.md - old brief command: soft alias or retired (D5, D8) (wave 6, gated)
- [x] 389-10-PLAN.md - remove the old pipeline core and apply the telemetry rule (D6) (wave 7, gated)
- [x] 389-11-PLAN.md - rename mva-report to session-report with an unchanged body (D7, D8) (wave 8, gated)
- [x] 389-12-PLAN.md - share step: opt-in with an exact-text card, or retire the deck and deploy (D10) (wave 9, gated)
- [x] 389-13-PLAN.md - rename the five surviving MVA-named modules, byte-equal behavior (D9) (wave 10, gated)
- [x] 389-14-PLAN.md - final gates against the baseline, release gate registration, changelog, carry-over list (wave 11)

### Phase 390: Recalibrate or cut stale surfaces (keep, recalibrate, cut table first)

**Goal:** Know which stale-looking surfaces are really unused before anything is removed. File one verified keep / recalibrate / cut table (no surface is removed in step 1), correct the rows the code check proved wrong, re-run the Phase 385 no-caller scan, and give the owner one decision card per group of candidates with a one-word answer gate. A group is cut, merged or rewired only after its card is answered, with a caller proof across CLI, Desktop, Cowork, hooks and tests, a failing removal test first, and regenerated Part 11 registries. The grade family, Eureka (including the rs-* set), /mos:radar and the MVA family are never offered for a cut.
**Requirements**: R390-TABLE, R390-FIX, R390-CUT-n
**Depends on:** Phase 389
**Plans:** 5/5 plans executed (Wave 0 complete 2026-11-08; 390-05 ended at the owner decision cards G1 to G6, all PENDING; no cut is executed; later waves are planned after the cards are answered)

Plans:

- [x] 390-01 verified table and five corrections, 390-02 no-caller scan record and caller matrix, 390-03 removal test template and aggregator, 390-04 answer gate tool, 390-05 owner decision cards (owner).

Later waves (NOT planned yet): one plan set per answered group G1 orphan modules, G2 behaviour gaps, G3 skills, G4 agents, G5 command groups, G6 Pinecone files. A group answered KEEP-ALL gets no plan.

### Phase 391: Claude Code compatibility check (2.1.288 to 2.1.318) and radar fetch fix

**Goal:** Check the 27 Claude Code changelog entries newer than the capability ledger against what the plugin ships, record the screen in the ledger, and fix the `/mos:radar --fetch` silent skip (WebFetch read 100000 of 1175667 characters, the prompt asked for 10 entries, nothing compared the oldest version read with the mark, and no deterministic path existed). Fix all four causes, make the doctor ledger organ name a gap and warn on an incomplete fetch, and put the six behavior changes (agent tools lists, onFailure on the web credential hook, a Bash grant for the radar command, the /ultrareview facts, the mcp__brain_* token, the default lag of the doctor ledger organ) on owner cards. Nothing that alters behavior is applied before the owner answers.
**Requirements**: CC391-A to CC391-J (the PRD checks a to i, plus the cheap checks)
**Depends on:** Phase 390
**Plans:** 8/8 plans executed (planned 2026-11-07; all 8 have summaries; owner cards C1 to C6 answered 2026-11-08 and applied by 391-07 and 391-08)

Plans:

- [x] 391-01-PLAN.md - failing slicer test, fixture helper, aggregator, and the pure changelog slicer module (wave 1)
- [x] 391-02-PLAN.md - hook contract test with the no-onFailure pins; agent tools naming test (RED on mcp__brain_*, then an owner-gated pending entry); name checks (wave 1)
- [x] 391-03-PLAN.md - ask-first changelog fetch script with credential check and audit record (Phase 386 rule), provider registration (wave 2)
- [x] 391-04-PLAN.md - checks record, plugin-scoped name probe, guard hook timing, Eureka handshake, card checker, six owner cards, SEED-147; ends at NEEDS_HUMAN (wave 2, not autonomous)
- [x] 391-05-PLAN.md - six dormant ledger rows and ledger_covers.to 2.1.318 in one commit, cache view (wave 2)
- [x] 391-06-PLAN.md - radar command procedure fix and mirror (Part 11), doctor organ names the gap and warns on an incomplete fetch (default lag unchanged), aggregator registration (wave 3)
- [x] 391-07-PLAN.md - owner cards C1 and C5 applied by token: agent tools lists or notes, the mcp__brain_* token (wave 3, gated)
- [x] 391-08-PLAN.md - owner cards C2, C3, C4 and C6 applied by token: web guard onFailure, radar Bash entry, /ultrareview seed, doctor default lag (wave 4, gated)

### Phase 392: alwaysLoad context cost: measure first, then the owner decides split versus re-baseline

**Goal:** Measure, with NO edit to .mcp.json or any tool: (1) the token saving if a small always-loaded hot-loop MCP server (room_bind, room_list, suggest_next, gate_render, gate_answer, stop_gate_check, status_read, plus the 6 Brain tools) is split from a deferred long-tail server; (2) whether deferred loading behaves the same on Claude Code, Desktop and Cowork; (3) the cost of the split (tool-budget gates test-270, the 384 golden, 267 snapshots, hooks and commands that name tools, release lockstep). Then return one choice to the owner: split, or re-baseline the doctor mcp-surface budget (8000, set in Phase 265 plan 23 when mindrian-os measured about 7,062 tokens) to the measured figure. Owner-relayed facts to verify, not trust: .mcp.json sets alwaysLoad true on mindrian-os and mindrian-brain; doctor mcp-surface on this machine reads 75 + 6 = 81 tools, about 21,853 tokens against 8000; data/capability-ledger.json (around line 220) calls alwaysLoad a documented trade paid for in Phase 114 and says do not drop it silently.
**Requirements**: TBD
**Depends on:** Nothing blocking; related to Phases 265, 270 and 384 (S7)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 392 to break down)

### Phase 394: Hook cold path on slow filesystems: early-stopping memory_event reads, a source_section index, memory_event retention, a bound-room cold-start baseline

**Goal:** Make the per-prompt hook path (scripts/intent-classifier.cjs and every chokepoint read it makes) cheap on a room.db that lives on a slow filesystem (WSL2 /mnt/c over 9p, a network share), so a prompt never loses its NAVIGATION DECISION block to the 5 s UserPromptSubmit timeout. The quick fix 261109 removed the dominant cause (29 to 48 repeated full scans per prompt became 2) and added a time guard; what remains is structural and is measured in `.planning/debug/resolved/intent-classifier-hook-timeout.md`: on a /mnt/c room at load 12 the hook still spends 2.4 to 4.8 s in 6 to 8 single sqlite statements at 200 to 1,339 ms each. The structural work: (1) `lib/core/navigation/memory-events.cjs` findRecentChanges stops early instead of scanning every memory_event row and sorting in a temp b-tree (an ORDER BY created_at DESC plan through idx_nodes_created_at with LIMIT, or an expression index on json_extract(properties, '$.event_type') for type = 'memory_event', shipped as a room-db migration in `lib/core/room-db.cjs`); (2) an index on nodes(source_section) for the room-context focus lookup (646 ms today, no index); (3) memory_event retention or roll-up: the hook writes reach_presented and gate_reached on every prompt (7,431 such rows in 6 weeks, 14,082 memory_event rows of 14,749 nodes), so each prompt makes the next scan larger; (4) a bound-room entry (a fixture room with 10,000 memory_event rows) in `tests/fixtures/369/hook-cold-start-baseline.json` through `scripts/measure-hook-cold-start.cjs`, so the baseline measures the path a real session runs, not only the no-room early exit. Canon Part 9 holds: every read stays on the navigation chokepoint; Part 8 is untouched (no Brain wire on this path).
**Success Criteria:** (a) measured target: the intent-classifier hook on a /mnt/c room with the 2026-11-09 shape (17 MB room.db, 14,082 memory_event rows) runs under 1,000 ms per prompt at load average 12, 5 cold runs through hooks/run-hook.cmd, recorded before and after in the phase's verification file with the load next to each run; (b) findRecentChanges with an eventType filter reads at most LIMIT matching rows plus the rows it must skip to reach them (EXPLAIN QUERY PLAN shows no TEMP B-TREE FOR ORDER BY and no full scan of nodes), proven by a test on a 10,000-row fixture; (c) `SELECT id FROM nodes WHERE source_section = ?` uses an index (query plan test); (d) a retention or roll-up rule bounds the memory_event rows the per-prompt path reads, with the rows it keeps and the rows it folds stated, and the 158 and 159 suites still green; (e) the 369 cold-start baseline carries a bound-room entry whose p95_ms is below the 5 s timeout, and tests/test-369-hook-require-graph.cjs arm 3 checks it; (f) hooks/hooks.json keeps the 5 s timeout (owner ruling 2026-11-09); (g) tests/test-261109-intent-classifier-query-count.cjs and tests/test-261109-reach-reader-load-order.cjs stay green.
**Requirements**: derived from the RCA `.planning/debug/resolved/intent-classifier-hook-timeout.md` (Technical Root Cause, Evidence 22:52 and 22:55, Non-Code Follow-ups)
**Depends on:** quick 261109 (branch quick/261109-intent-classifier-timeout, commits 598b62422 and the finding-2 fix) merged
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 394 to break down)

### Phase 395: Selection by job: the user's confirmed job is the first key of what runs next

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 394
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 395 to break down)

### Phase 396: Part 8 problem-shape packet: measure, close the six bypasses, send a closed-vocabulary shape beside the question, fix the composed envelope, session-owned room lexicon

**Goal:** Part 8 changes from filtering the free text sent to the Brain to sending a closed-vocabulary problem shape beside one generic question, never raw room text; the guard stops leaking (six reproduced bypasses) without crippling the context engineering in the graph (37 of 535 legitimate method questions are refused today); the composed envelope says where its problem type came from and orders options by Theo's rank; the room lexicon is session-owned; Eureka calls get their real deadline.
**Renumbered:** built as Phase 392 on branch work/part8-shape-packet (77 commits from v2.0.0-beta.81), merged into main by quick 261118-q35 on 2026-11-18; see the banner in 396-CONTEXT.md
**Baseline:** the installed 2.0.0-beta.81, branch work/part8-shape-packet from tag v2.0.0-beta.81. Owner decisions D-01 to D-09 and verified facts F1 to F11: 392-CONTEXT.md. Research trail: ~/MindrianOS/research/2026-11-08-part8-shape-packet-plan/.
**canon_parts:** 8, 9, 12
**Success Criteria** (what must be TRUE):

  1. A committed replay matrix over the 694-case corpus and the real-call sample records the beta.81 refusal rates before any guard change; after the change, fewer than 37 of the 535 legitimate extended questions are refused, and every must-refuse case still refuses.
  2. Each of the six reproduced bypasses has a test that fails on beta.81 and passes after the fix (Hebrew and CJK tokens, a free-text sibling key, brain_query params, a glued paragraph, every non-brain_* Theo tool name, nested depth past 8); NFKC-normalised and format-character payloads and a 40,000-character email string are classified inside the hook budget.
  3. One vocabulary file holds the closed enums (problem_type, stage Phase0 to Phase5, role, domain_tag, constraint_categories); a drift test pins every other list in the repo to it or retires the list; the packet is built only from the bound room by one builder and validated by exact enum membership; a model-supplied shape is ignored.
  4. The Brain wire carries exactly {question, shape}; the capture server proves no room lexicon word and no credential shape leaves in either a bare or a shaped call; the composed envelope reports problem_type_source signal when the shape decided it, orders options by Theo's rank with a documented confidence blend, and keeps Theo's evidence block.
  5. The lexicon check resolves the room of THIS session: unbound session gives an empty lexicon and allows; bound but unreadable, or a resolver failure, blocks with room_check_unavailable; two sessions bound to different rooms never share a lexicon.
  6. Every Eureka client.callTool carries the plugin deadline as timeout and maxTotalTimeout; a 65-second fake engine ends as engine_timeout, not engine_start_failed.
  7. The three loop tests pass: Theo receives only the question plus the shape; Eureka runs locally to completion; the assembled Larry answer contains room words while the captured request does not. The acceptance script (bare versus shaped, same question) is a Jev leg and the shaped call wins on problem_type_source, grounding order, coverage and ordering.
  8. Canon Part 8, Larry's prompt and every doc line that says zero user-content egress carry the new sentence, landed after the code enforces it and through the Canon Custodian path; READMEs refreshed; tests/test-389-seed-egress.cjs and tests/test-387-eureka-egress.cjs pass on the rebased branch.

**Requirements**: TBD
**Depends on:** Phase 391
**Plans:** 13/16 plans executed (396-14 waits on the owner decision D-06; 396-15 and 396-16 not run)

Plans:

- [x] 396-01-PLAN.md - P0 replay harness, local real-call extraction, committed beta.81 matrix (counts only), run-all-396 (phase wave 0, exec wave 1)
- [x] 396-02-PLAN.md - data/brain-shape-vocabulary.json (D-01, D-02), vocabulary drift test, Theo route matrix gap pin (phase wave 0, exec wave 1)
- [x] 396-03-PLAN.md - bypass 1 Unicode tokenizer, NFKC and format-character strip (phase wave 1, exec wave 2)
- [x] 396-04-PLAN.md - bypass 4 glued paragraph caps 80 and 240, linear email regex with the 40,000 character timing test (phase wave 1, exec wave 2)
- [x] 396-05-PLAN.md - bypasses 2, 3 and 6: every string leaf walked, brain_query params, depth and node caps fail closed (phase wave 1, exec wave 3)
- [x] 396-06-PLAN.md - bypass 5: matcher widened to every Theo route, tool class table and typed arms, pws-brain-mcp retired (D-08) (phase wave 1, exec wave 4)
- [x] 396-07-PLAN.md - L2 Eureka deadline: timeout and maxTotalTimeout on every callTool, engine_timeout while connected, session eviction, 65 s fake engine (phase wave 1, exec wave 1)
- [x] 396-08-PLAN.md - P2 lib/core/brain-shape-packet.cjs builder and validator, synthetic fixture rooms (phase wave 3, exec wave 2)
- [x] 396-09-PLAN.md - P3 typed guard arm for the free-text key plus shape, after-arm matrix below 37 of 535, jsagi-17 notice (D-07); not autonomous (phase wave 3, exec wave 5)
- [x] 396-10-PLAN.md - P4 envelope: problem_type_source signal, Theo rank order with a confidence blend, evidence and coverage kept (D-03, D-04, D-05), test-339 re-pinned (phase wave 3, exec wave 4)
- [x] 396-11-PLAN.md - P5 session-owned lexicon: resolveSessionRoom with ownership, unbound allows, unavailable blocks, telemetry per session (phase wave 3, exec wave 6)
- [x] 396-12-PLAN.md - P4 wire: ask attaches the room-built shape behind a capability probe, shim optional strict shape ignored for the room-built one, router full shape, census (phase wave 3, exec wave 7)
- [x] 396-13-PLAN.md - loop tests L1 and L3, acceptance script as a Jev leg (exit 77; live only after Theo Phase 48 T6) (phase wave 3, exec wave 8)
- [ ] 396-14-PLAN.md - P6 canon Part 8 sentence through the Canon Custodian path (D-06), Appendix D entry, version lockstep, CLAUDE.md; not autonomous (phase wave 5, exec wave 9)
- [ ] 396-15-PLAN.md - P6 prompt and doc wording sweep (runtime-instructions, larry-extended, voice-dna, references/brain, skills, commands) with a wording test (phase wave 5, exec wave 10)
- [ ] 396-16-PLAN.md - README refresh, CHANGELOG lines, docs/THEO-ROUTES-SHAPE-HANDOFF.md wave-4 note (D-08, D-09), OPEN-HANDOFFS entry (phase wave 5, exec wave 10)

### Phase 399: Decision-model advisor keyed on the job to be done: one job vocabulary, job labels on every capability, a provider-neutral decision adapter, a precomputed calibrated shortlist feeding the single next-move selector, two-axis problem type, egress-off-by-default

**Goal:** Decision-model advisor keyed on the job to be done: one job vocabulary, job labels on every capability, a provider-neutral decision adapter (Gemini Decision + Jev-compatible), a precomputed calibrated shortlist table feeding the existing single next-move selector (no live model call on the per-turn path), two-axis problem type (additive), decision endpoint in egress policy OFF by default with a code-enforced labels-only validator, logging of shown-option probabilities and overrules, and a routing benchmark.
**Baseline:** branch work/399-decision-advisor from origin/main 24d5ccb6a. Owner decisions D-01 to D-07, implementation decisions I-01 to I-12, Deferred list and facts F1 to F6: 399-CONTEXT.md. Research trail (private): ~/MindrianOS/research/2026-11-24-decision-advisor-handoff/.
**canon_parts:** 8, 9, 12
**Requirements**: DA-01 one job vocabulary (handoff A1, A2); DA-02 taxonomy and registry disagreements per I-02 (A3); DA-03 26 accepted command labels applied, 2 held and 5 doubtful unchanged (B1-B3, D-07); DA-04 skill and command labels in step, 0.70-0.89 band sample list (B4, B6); DA-05 agent and MCP tool labels per I-03 (B5); DA-06 provider-neutral adapter (C1); DA-07 Gemini provider shape (C2, C4); DA-08 Jev-compatible provider shape (C3); DA-09 egress line off by default plus labels-only validator (H1); DA-10 precomputed calibrated table over run-step capabilities (E1, F1, D-05); DA-11 table feeds composeNextMove and composeWorkflow, job-direct reach, no second authority (D1-D3); DA-12 ranked shortlist with band words and no strong pick (D4); DA-13 logging of shown-option probabilities, CLI accepts, features, overrules, ground-truth column (F2, F3); DA-14 two-axis problem type, additive (G1, G2, D-06); DA-15 routing benchmark with top-3 recall, calibration error and option shuffles (I1)
**Depends on:** Phase 395, Phase 396
**Plans:** 10/10 plans complete. **Phase 399 closed 2026-11-24:** 399-VERIFICATION.md passed (15/15 DA, ffbda598b); 399-REVIEW.md 8 warnings fixed (b37b0f473..ce38e4e6c). Advisor opt-in (MINDRIAN_DECISION_ADVISOR=on, 587e2d646); Gemini path confirmed (ea8d1a7a5). Owner-open: 399-LABEL-REVIEW.md, book inventory as the D-05 source, release-ceremony table check, README refresh, Gemini terms and user access, push review.

Plans:

- [x] 399-01-PLAN.md - one job vocabulary (data/job-vocabulary.json, 20 ids) and the additive two-axis problem type (lib/core/problem-axes.cjs) (wave 1)
- [x] 399-02-PLAN.md - apply the 26 accepted command job labels, keep held and doubtful labels, record the ruling as data, regenerate registry and mirrors (wave 2)
- [x] 399-03-PLAN.md - agent and MCP tool labels under one written rule, labels-only recorded fixture, owner review file 399-LABEL-REVIEW.md (wave 3)
- [x] 399-04-PLAN.md - provider-neutral adapter, labels-only validator, Gemini and Jev provider shapes, no-network fence (wave 4)
- [x] 399-05-PLAN.md - decision_advisor egress line off by default, dev-time transport with a capture-server proof (wave 5)
- [x] 399-06-PLAN.md - run-step capability snapshot, offline isotonic-calibrated v0 table, per-turn shortlist lookup (wave 6)
- [x] 399-07-PLAN.md - the advisor as one key and one source inside composeNextMove, suggest_next carries the banded shortlist (wave 7)
- [x] 399-08-PLAN.md - composeWorkflow ranks a framework's commands by the advisor, framework_run and /mos:act wiring, one-selector fence (wave 8)
- [x] 399-09-PLAN.md - ground-truth column, selection_observations log on CLI closeOffer and MCP gate_answer, overrules (wave 9)
- [x] 399-10-PLAN.md - routing benchmark (top-3 recall, ECE, Brier, option shuffles) and the phase gates (wave 10)

### Phase 400: Job sentences with three stored slots on every capability, a Cynefin cause-and-effect layer with move types beside the job, reworded Well-defined test and a wicked cut-off, label review carry-over, chaining deferred

**Goal:** Every capability carries one job sentence stored as three slots (When, I want, so I can) in its own frontmatter keys; the room gets a navigator-set Cynefin cause-and-effect domain on its own axis beside wickedness, which the existing advisor uses only inside the strong band (unknown domain = exact 399 output, chaotic = honest no strong pick, disorder = label plus slicing note); the reworded Well-defined test ships behind a flag and the wicked answer gets its own fitted cut-off; a host-neutral labels-only Gemini relay (services/decision-relay/, Render blueprint, install-id caps, operator token) is built and tested offline with the decision_advisor line still off for users; the owner gets one review file for every provisional label. Chaining, per-part domains, default-on advisor or egress, PwS-Book or Theo edits, deploy and push are out of scope.
**Baseline:** branch work/400-job-sentences-cynefin-layer at c1e496ae8 (stacked on unpushed Phase 399). Owner rulings O-01 to O-12, findings F-01 to F-09, scope S1 to S5 and the Deferred list: 400-CONTEXT.md. Research: 400-RESEARCH.md. Validation: 400-VALIDATION.md.
**canon_parts:** 7, 8, 9, 12
**Requirements**: JS-01 vocabulary sentences (20, provisional, summary unchanged); JS-02 run-step command sentences in frontmatter, registry and mirrors (73, O-11, O-12); JS-03 other commands, standalone skills and agents (40 + 12 + 17); JS-04 MCP tool sentences in a data file (63); JS-05 framework sentences reused (184 parse); JS-06 slot validator, writer and drift test, descriptions never grow; CY-01 cause_effect axis, additive, cynefin_rating deprecated alias; CY-02 data/cynefin-domains.json with book drift test; CY-03 two-stage navigator gate card, room-level store through navigation, aliases.yml, suggest_next field; CY-04 fits_domains and move_type frontmatter labels on the 73 run-step commands; CY-05 advisor domain key, in-band reorder, chaotic and disorder handling, consumers; CY-06 labels-only catalog gains domain and move type; CY-07 selection log domain column; AX-01 reworded Well-defined test behind a flag; AX-02 wicked cut-off, never raw 0.5; RL-01 relay pipeline with the shared validator; RL-02 install-id callers, caps, operator token, counts-only logs; RL-03 catalog skew detected and refused; RL-04 relay server, health, render.yaml, README, not shipped; RL-05 plugin relay client behind the off line, O-10 operator release run with audit; LR-01 owner review file with drift test; PG-01 run-all-400 aggregator and phase gates
**Depends on:** Phase 399
**Plans:** 15/15 plans complete

Plans:

- [x] 400-01-PLAN.md - job-sentence module, description budget guard, 20 vocabulary sentences, the frontmatter writer, registry job_sentence, tests/run-all-400.sh (wave 1)
- [x] 400-02-PLAN.md - sentences for the 73 run-step commands in frontmatter, registry and mirrors (wave 2)
- [x] 400-03-PLAN.md - sentences for the other 40 commands, the 12 standalone skills and the 17 agents (wave 3)
- [x] 400-04-PLAN.md - sentences for the 63 MCP tools and the drift test over every surface (wave 4)
- [x] 400-05-PLAN.md - cause_effect axis in problem-axes.cjs and data/cynefin-domains.json with the book drift test (wave 5)
- [x] 400-06-PLAN.md - fits_domains and move_type frontmatter labels for the 73 run-step commands from the recorded runs (wave 6)
- [x] 400-07-PLAN.md - labels-only validator gains domain and move type, catalog fingerprint (wave 7)
- [x] 400-08-PLAN.md - two-stage cause_effect_domain gate card, room-level store through navigation, suggest_next field (wave 8)
- [x] 400-09-PLAN.md - advisor domain key, in-band reorder, chaotic and disorder handling in shortlist and present (wave 9)
- [x] 400-10-PLAN.md - next-move and composeWorkflow pass the domain; selection log domain column (wave 10)
- [x] 400-11-PLAN.md - reworded Well-defined test behind a flag and the fitted wicked cut-off (wave 11)
- [x] 400-12-PLAN.md - relay pipeline, O-09 callers and caps, offline tests (wave 12)
- [x] 400-13-PLAN.md - relay server, health endpoint, render.yaml blueprint, operator README, packaging test (wave 13)
- [x] 400-14-PLAN.md - plugin relay client behind the off line, O-10 operator release run with audit, release-run bridge to the table pipeline (wave 14)
- [x] 400-15-PLAN.md - owner review file 400-LABEL-REVIEW.md and the phase gates (wave 15)

### Phase 400.5: Prompt hooks inside the running server (SEED-158 re-scoped, CRITICAL, lands before the next cut): admin gate and install router stay command hooks; the four routable checks run through one mcp_tool hook into the MindrianOS MCP server with the JSON additionalContext contract, a Part 11 EXCLUDED hook tool, a first-prompt fallback and in-server deadlines; supersedes 400.4 plan 13 (INSERTED)

**CRITICAL PATH: must land before the next release cut (owner ruling 2026-11-26).** Order: 400.4 (minus its plan 13) -> 400.5 -> cut.
**Goal:** Prompt-time help (the F.1 card, the statusline cue, the per-turn navigation context) is produced inside the already-running MindrianOS server, so a cold user on a loaded machine gets it every prompt without a cold start or a cross-process lock wait, while the safety checks stay command hooks that nothing can switch off.
**Source:** SEED-158 (promoted), EGM review in `.planning/egm/seed-158/` (zoom_out, comprehension, critic, intermediate zoom out reports), spike `400.4-SPIKE-mcp-tool-hook.md`.
**Requirements**: HR-01 to HR-07 (the seven success criteria; EGM findings S3-S5 carried)
**Depends on:** Phase 400.4 plans 01-12 and 14 (plan 12's run() exports are the shared base); supersedes 400.4 plan 13 (the command dispatcher).
**Canon parts:** 8 (local only, no room content to Theo), 9, 11 (check ids are not invocable surfaces), 7 (reuse SENSOR_REGISTRY id pattern and section-job canon, no second selector)
**Scope (navigator, after EGM Stage 8, 2026-11-26):** the re-scoped transport slice only. Per-nest routing, an applies_when predicate table and a precompiled routing record are OUT (EGM S1, S2, S8). Supersedes 400.4 plan 13.
**Success criteria:**

1. Two adapters over one transport-independent run(input) core (from 400.4 plan 12): the invariant tier (admin-command-gate, first-install-router) stays a command hook and runs first; the routable tier (brain-derivation-drain, auto-explore-drain, jtbd-update, intent-classifier) runs through ONE mcp_tool UserPromptSubmit hook into the MindrianOS MCP server, in today's fixed order.
2. Every mcp_tool result is the JSON hookSpecificOutput.additionalContext shape; a test fails if plain text is ever returned (spike: plain text is silently dropped).
3. The hook tool is declared EXCLUDED with a reason in the connector registry (Part 11), counted in the tool budget, and a direct model call of it is harmless (read-only result or refused).
4. First-prompt behavior is stated and tested for a cold connect (about 3.2 s measured): the routable checks fall back to the command dispatcher, or skip with a typed note shown on the next turn; never a silent loss of the NAV block.
5. Inside the server, each routable check runs under plan 13's per-check deadline with skipped_deadline; no queue or worker; the whole tool answers inside the hook timeout.
6. Output parity: the combined context equals what the six separate hooks produced on the parity cases; a block from admin-command-gate still blocks.
7. Measured on the QA-shaped fixture under load: 20 consecutive prompts with no UserPromptSubmit timeout; p95 hook overhead reported.

**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 400.5 after the EGM Stage 8 verdict is folded into CONTEXT)

### Phase 400.4: Cold-start QA fixes from the 2026-11-26 live run: plain job labels and sentences in goal-job offers and the goal card, a set goal job picks a nest, domain note with the advisor off, advisor shortlist drives the alternatives, framework-name aliases, capped cortex context leg, two-way neighbourhood, honest gap scan with isolated-note check, Eureka file excerpts, cause-and-effect card descriptions (INSERTED)

**Goal:** A cold user on a large, unratified room gets a plain-worded job choice, a ranked next move once a job is set, a context pull inside a stated budget, real neighbours, and an honest gap report (QA source: `400.4-QA-SOURCE.md`, findings F1-F10, root causes verified against installed v2.0.0-beta.91).
**Requirements**: QA-F1 to QA-F12 (see 400.4-QA-SOURCE.md, 400.4-QA-SOURCE-F11-hook-timeouts.md, CONTEXT ADDENDUM 3); advisor default-on is OUT of scope (owner ruling 2026-11-24)
**Depends on:** Phase 400
**Canon parts:** 8 (no new egress; Eureka excerpt stays local), 9 (unratified counts never mixed into ratified lists), 11 (no new surface), 7 (reuse existing data files)
**Success criteria:**

1. `suggest_next` `goal_job.offers` carry id, label and sentence from data/job-vocabulary.json; the strategy_goal card shows the plain job label.
2. With a goal job set and no active nest, `suggest_next` returns a ranked primary (nest picked from data/section-job-canon.json) and says so.
3. With a stored domain and the advisor off, the next move carries a domain note; with the advisor on, alternatives follow the advisor shortlist order.
4. composeWorkflow resolves "Beautiful Question", "beautiful-question" and plural forms; an unknown name returns `unresolved: true` with a reason.
5. context_assemble cortex leg is capped by a budget parameter, reports the cap in `_meta.omitted`, and the estimate matches the real reply size within 5%.
6. Neighbourhood traversal walks edges in both directions; a section focus returns its notes.
7. whitespace_scan reports `unratified_unsupported` and `isolated_artifacts` separately from the ratified unsupported list.
8. Eureka graph projection carries a bounded local file excerpt for artifact nodes without text.
9. Cause-and-effect card options carry one-line descriptions.
10. A cold-start replay on a copy of a large room passes all of the above.
11. UserPromptSubmit hooks that open room.db finish inside their budget while room.db is locked for 10 s, with a typed room_db_busy outcome (part A); each of the six scripts exports run(input, opts) with a recorded golden (plan 12, the base for Phase 400.5, which owns the transport change).
12. The statusline cue, the F.1 card and suggest_next name the same next move for the session's own room and goal job, worded with the move's job phrase (QA-F12).

**Plans:** 13/13 plans complete

Plans:

- [x] 400.4-01 (wave 1; [QA-F5])
- [x] 400.4-02 (wave 2; [QA-F4])
- [x] 400.4-03 (wave 2; [QA-F6])
- [x] 400.4-04 (wave 3; [QA-F7])
- [x] 400.4-05 (wave 2; [QA-F8])
- [x] 400.4-06 (wave 2; [QA-F9])
- [x] 400.4-07 (wave 2; [QA-F10])
- [x] 400.4-08 (wave 3; [QA-F1])
- [x] 400.4-09 (wave 4; [QA-F2, QA-F3])
- [x] 400.4-10 (wave 2; [QA-F11])
- [x] 400.4-11 (wave 6; [QA-F1, QA-F2, QA-F3, QA-F4, QA-F5, QA-F6, QA-F7, QA-F8, QA-F9, QA-F10, QA-F11])
- [x] 400.4-12 (wave 3; [QA-F11])
- [x] 400.4-14 (wave 5; [QA-F12])
- [-] 400.4-13 moved to Phase 400.5 (superseded)

### Phase 400.2: Persona, hats and research bundle: persona builds six hat personas from the room, each hat runs its own research through the existing Bono leg and then does its persona work in isolation, with deep and quick modes, one approval card per researching hat, and Larry as the synthesizer (SEED-149, EGM method, part of the next cut) (INSERTED)

**Goal:** /mos:persona works with the six hats and with research: six hat personas built from the room, each hat with its own approved research through the existing Bono leg, each hat's persona work done in isolation, Larry as the synthesizer, deep and quick modes. Owner-signed scope: 400.2-CONTEXT.md (SEED-149). Design work runs with the EGM method. Part of the next cut with 399 and 400.
**Baseline:** branch work/400.2-persona-hats-research at bb0bfbab3. Owner scope, rulings and the nine jobs: 400.2-CONTEXT.md. Locked owner answers (two cards, 2026-11-25): 400.2-OWNER-ANSWERS.md. Design version 2 and its resolution: 400.2-DESIGN.md, 400.2-RESOLUTION.md. Research: 400.2-RESEARCH.md. Validation: 400.2-VALIDATION.md. Where the design and the second card differ, the card wins (hats search freely, no run sentinel; labelled commands stay in the advisor row).
**canon_parts:** 7, 8, 9, 11
**Requirements**: PJ-01 nine job ids on /mos:persona with validate-idea at position 0, slots through the writer, registry and mirrors rebuilt; PJ-02 statements store and the body section When to use it; PJ-03 owner_direct rulings list with the changed pins; PJ-04 ranker reach for the nine jobs; PJ-05 advisor row keeps labelled commands below rank 12 (owner answer 2); PJ-06 recorded advisor run prepared, live call OWNER-GATED, table reach for the nine jobs; PL-01 room fingerprint and per-hat persona freshness; PL-02 fixed hat disciplines and the reasoned persona writer; PL-03 the door (status, start, write-persona, accept-persona), door-only ledger, step order, private scratch; PL-04 quick mode as code with its notice, MCP path and honest refusal of deep where no shell exists; PL-05 command for triage, brief, produce and acceptance; PR-01 reading schema, per-hat rules, check, counts-only Blue ledger; PR-02 a failed hat is not run, never no objection; PR-03 merge: dissent first, tension map only, nothing added; PR-04 tension rulings, store, settled key, memory event; PR-05 hats search freely under a prompt rule, self-found sources listed and labelled, citation boundary between hats, reader and Blue contracts, web_scope green (owner answer 1); PS-01 handle checks and room identity screen; PS-02 plan-research with frozen providers and the edit path; PS-03 run-research bound to the approved cards, honest research states, evidence packs, White first and shared; PS-04 proposed EvidenceClaim nodes on a real room.db, repeat adds none, self-found never wired; PS-05 command for the handle step and four search cards together, search-approve stage; PS-06 recorded overlap spike, OWNER-GATED; PM-01 quick run record and compare; PM-02 one recorded comparison; PG-01 tests/run-all-4002.sh and phase gates; PG-02 owner review list with drift test and the cost counts for Phase 400.1; PG-03 irreversibility row re-score, OWNER-GATED
**Depends on:** Phase 400
**Plans:** 19/19 plans complete

Plans:

- [x] 400.2-01-PLAN.md - nine job ids, statements store, When to use it, owner_direct rulings, rebuilt registries, ranker reach, tests/run-all-4002.sh (slice 1, wave 1)
- [x] 400.2-02-PLAN.md - advisor table keeps labelled commands below rank 12, row-depth pin, table reach legs (slice 1, wave 2)
- [x] 400.2-03-PLAN.md - room fingerprint, per-hat freshness, fixed hat disciplines, reasoned persona writer (slice 2, wave 3)
- [x] 400.2-04-PLAN.md - quickLook with its notice, route fields for a surface with no shell, MCP analyze-perspectives (slice 2, wave 4)
- [x] 400.2-05-PLAN.md - the door scripts/persona-hats.cjs: status, start, write-persona, accept-persona, run ledger, private scratch (slice 2, wave 5)
- [x] 400.2-06-PLAN.md - command for triage, brief card, builder contract, persona acceptance, quick path; generated files rebuilt (slice 2, wave 6)
- [x] 400.2-07-PLAN.md - reading schema with self-found sources, per-hat rules, citation boundary, check, Blue ledger, not-run states (slice 3, wave 7)
- [x] 400.2-08-PLAN.md - merge: positions, tension call per sub-question, same-position lines, review artifact, run record, session log (slice 3, wave 8)
- [x] 400.2-09-PLAN.md - record-ruling, rulings store, settled tensions, memory event; command for readings, Blue, merge and rulings; web_scope green (slice 3, wave 9)
- [x] 400.2-10-PLAN.md - research tables, handle checks, room identity screen, composed strings (slice 4, wave 10)
- [x] 400.2-11-PLAN.md - plan-research: handles per hat and brief, frozen providers, handles store, card edit path (slice 4, wave 11)
- [x] 400.2-12-PLAN.md - run-research: approval binding, wrapper over the Bono leg, research states, evidence packs, White first (slice 4, wave 12)
- [x] 400.2-13-PLAN.md - real room.db wire legs, hat boundary with door evidence, after-the-fact screen of reported strings (slice 4, wave 13)
- [x] 400.2-14-PLAN.md - command for the handle step and four search cards together, search-approve stage, section-job-canon note; generated files rebuilt (slice 4, wave 14)
- [x] 400.2-15-PLAN.md - overlap spike of the four hats: tools and run sheet by an agent, live fetch OWNER-GATED, decision rule; not autonomous (slice 4, wave 15)
- [x] 400.2-16-PLAN.md - quick run record through merge, compare, one recorded comparison on a fixture room (slice 5, wave 16)
- [x] 400.2-17-PLAN.md - owner review list 400.2-OWNER-REVIEW.md with drift test, cost counts for Phase 400.1, phase gates (wave 17)
- [x] 400.2-18-PLAN.md - recorded advisor run: prepared by an agent, live labels-only call OWNER-GATED, pins after the run; irreversibility re-score OWNER-GATED; not autonomous (wave 18, last)

### Phase 400.2.1: Persona deep-run defects from the first live run (CRITICAL bug fix) (INSERTED)

**Goal:** The first live deep run of /mos:persona (run 20261126-064225-17e6, room riemann-claim-hats, 2026-11-26) works without hand repair. P0: `status` stops counting ICM scaffold files, so room_ok is false on a room with no real artifact; `accept-persona` returns the real file name in persona_files.<hat> that Steps 4 and 6 read. P1: persona domain from the room purpose or brief target, not data-room-state; a relevance floor on door evidence (green pulled black holes and privacy law); a pre-send screen for reader self-searches (names left the machine before the check flagged them); a delegated ruling value for "Larry decides". P2: Kaggle off-site message, Blue per-sub-question coverage, nature-handle guidance, a note on dispatching from outside a git worktree (the worktree path guard blocked all four handle agents). Owner ruling 2026-11-26: "need to put it in gsd as bug fix critical next". Source: .planning/debug/persona-deep-first-live-run-defects.md (kind qa-sweep).
**Requirements**: TBD
**Depends on:** Phase 400.2
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 400.2.1 to break down)

### Phase 400.1: Efficiency research: verify the 2026-11-24 efficiency findings and close the open checks before phases 401-404 are planned (preloaded skills, deferral on Desktop and Cowork, stdout handling, card-fire false blocks, omitClaudeMd on plugin agents, unscoped tool names, Theo step coverage and payload size, recipe pilot design) (INSERTED)

**Goal:** Research only: verify the 2026-11-24 efficiency study and close checks K1 to K9, so 401 to 404 are planned on proven numbers. Written: 400.1-RESEARCH.md (baseline about 31k tokens per session; findings F1 frontmatter split and F2 session-start cap). Open: owner-run items L-CW1 and L-DT1; the separate Cowork leg L-CW1 is superseded by the chat and Cowork merge (docs/CLAUDE-SURFACE-MODEL.md) and both fold into the Phase 405 slice 0 spikes
**Requirements**: TBD
**Depends on:** Phase 400
**Plans:** 0 plans (research written 2026-11; owner items carried by Phase 405 slice 0)

Plans:

- [ ] TBD (run /gsd-plan-phase 400.1 to break down)

### Phase 400.3: Timeouts that lie: hook budgets, room-db contention and filing that never reaches the graph (INSERTED)

**Goal:** Every artifact filed into a room reaches the local graph on every platform, and no hook is killed by its own lock wait or reports success after a failed step. P0: index on MCP filing, room-root detection instead of the /rooms/ path rule, honest partial/busy status, graph-index survives write.lock, the two block-on-timeout guards answer before the host kills them. P1: hook-safe room.db opener and ordered PostToolUse opens, post-write cascade off the foreground, Stop-gate wait inside its budget, room auto-create never deletes a registered room. P2: six smaller kill-state fixes. Plans 01-02 first (PwS Academy Windows filing bug). Source: 400.3-PROPOSAL.md (verified against b0b71ecc5); native Windows timing still unmeasured. Overlaps Phase 402 (card-fire fix, hook consolidation).
**Requirements**: TBD
**Depends on:** Phase 400
**Plans:** 3 plans (01-02b this round; 03-16 of the proposal not yet planned)

Plans:

- [x] 400.3-01-PLAN.md - BASE, shared lock backoff, openGraph busyMs and mustExist, artifact_file indexes the filed artifact with honest graph_index and partial (wave 1)
- [x] 400.3-02-PLAN.md - node as the only room resolver (.room-root plus existing room.db), index-only for newly recognised rooms, pending record, Windows path forms in post-write (wave 2)
- [x] 400.3-02b-PLAN.md - older tests pinned to the new behaviour and the BASE regression after-run; same execute session as 02 (wave 3)

### Phase 400.3.1: Red tests on main: four pins moved by later work (INSERTED)

**Goal:** The four test files red on main pass again with every moved pin traced to the commit that moved it, and no product code changes. Test 12 reads a planning file now force-added; X5 census 65 to 67; 353 L2 band re-pinned for the beta.90 and beta.92 ledger rebuilds (MOVING); vi3 byte pins for the 389-09 venture-family rename and I8c for the beta.66 ledger rebuild. SEED-172 carries the release-time gate, the part-6 cap and a ledger seam.
**Requirements**: none (test-only)
**Depends on:** none
**Plans:** 1 plan

Plans:

- [x] 400.3.1-01-PLAN.md - re-pin the four tests with causes cited; EGM goldfish review resolved (400.3.1-CONTEXT.md)

### Phase 401: Efficiency A: hygiene and cheap context cuts (stale pre-Theo Brain references and mcp-server-brain removal, expired commands, shared includes for repeated blocks, schema and nav-block trims, description cap, size test)

**Goal:** Hygiene and cheap context cuts on proven numbers (inputs: .planning/phases/400.1-efficiency-research-verify-the-2026-11-24-efficiency-finding/400.1-RESEARCH.md section "401"): F1 frontmatter split test and fix first; 115 files with the unscoped mindrian-brain tool name; remove mcp-server-brain/ and its 53 referencing files (R4); strip repeated $schema (4,332 B); shared includes for repeated blocks; description cap; size test
**Requirements**: TBD
**Depends on:** Phase 400.1 (research). Plans that do not touch Phase 405 files may run any time; the overlapping plans (shared includes, description cap, tool description bytes) run after the Phase 405 foundation is merged (OR-9, .planning/phases/405-claude-desktop-chat-and-code/401-405-WORKFLOW.md)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 401 to break down)

### Phase 402: Efficiency B: lighter runtime (hot-18 alwaysLoad with deferral checked on Desktop and Cowork, Eureka tools on enable, preloaded-skill trim, hook process consolidation, card-fire stale-gate fix, opt-in process skills)

**Goal:** Lighter runtime on proven numbers (inputs: .planning/phases/400.1-efficiency-research-verify-the-2026-11-24-efficiency-finding/400.1-RESEARCH.md section "402"): per-tool alwaysLoad for the hot 18 tools with the rest deferred (about 15.5k tokens saved; needs a declared Claude Code floor of 2.1.285), checked on the Desktop Code tab and the merged Desktop chat (the surface model replaced "Desktop and Cowork"); one JSON object per hook output (K3); card-fire stale-gate fix without continue:false (K4); hard cap on session-start output below 10,000 characters (F2); Eureka tools on enable; hook process consolidation; opt-in process skills
**Requirements**: TBD
**Depends on:** Phase 400.1 (research); Phase 405 foundation merged (the alwaysLoad change must agree with the 405 .mcpb manifest, the surface fingerprint and spike SP3) (OR-9, .planning/phases/405-claude-desktop-chat-and-code/401-405-WORKFLOW.md)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 402 to break down)

### Phase 403: Efficiency C: isolated lens agents (omitClaudeMd read-only reviewers, lens-worker evaluator fetcher with modes, generic review loop with synthesizer and convergence rules)

**Goal:** Isolated lens agents (inputs: .planning/phases/400.1-efficiency-research-verify-the-2026-11-24-efficiency-finding/400.1-RESEARCH.md section "403"): run the K5 probe first; omitClaudeMd and tools limits on plugin agents (placed before any "# ---" line, F1); read-only reviewers; one lens-worker with modes (evaluator, fetcher); a generic review loop with a synthesizer and convergence rules. Agents load only in local Claude Code (CLI, local Desktop Code tab), so this phase has no Desktop chat leg
**Requirements**: TBD
**Depends on:** Phase 400.1 (research); Phase 401 plan F1 (frontmatter split). Independent of Phase 405; may run any time (.planning/phases/405-claude-desktop-chat-and-code/401-405-WORKFLOW.md)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 403 to break down)

### Phase 404: Efficiency D: methodology commands as thin Theo recipes (shim step tool, recipe script, labelled local fallback, draft steps shown, pilots challenge-assumptions and root-cause, scenario evals, rollout)

**Goal:** Methodology commands as thin Theo recipes that run in the terminal AND in the Desktop chat (inputs: .planning/phases/400.1-efficiency-research-verify-the-2026-11-24-efficiency-finding/400.1-RESEARCH.md section "404" and K8): a shim step tool that fails closed on any key other than framework; a field whitelist (29 KB to 6.4 KB per call); labelled local fallback for the 8 frameworks without Theo steps (R1); draft notice for the 29 draft frameworks (R2); recipe steps run inside the local room server so they work through the Desktop bridge; pilots challenge-assumptions and root-cause; scenario evals through Jev; rollout
**Requirements**: TBD
**Depends on:** Phase 400.1 (research, K7 and K8); Phase 405 foundation merged (bridge, write receipts, click-proof decisions, Theo cards); the overlapping parts of 401 and 402 (OR-9, .planning/phases/405-claude-desktop-chat-and-code/401-405-WORKFLOW.md)
**Plans:** 0 plans

Plans:

- [ ] TBD (run /gsd-plan-phase 404 to break down)

### Phase 397: The translational-path panel as a mod, version one in the Desktop Code tab

**Goal:** Turn the panel into the product's experience while the terminal stays the runtime. One Vercel json-render catalog (pinned, pre-1.0) drives a mod renderer in the Claude Desktop Code tab pane, built on the Phase 369.26 workspace mod; every F.0-F.9 decision shape renders as a panel component and returns the person's pick to the session. Version one carries the parts the P1 discovery audit ranked first: open-questions tracker, working / waiting / done status, large type, then the job card with intent-sync drift catch, plain options with where-they-lead, the Word and PDF handover shelf, the filing tray, ask-before-web-search, and the record of contribution. The panel shows the eight stations through the Phase 398 mapping.
**Requirements**: from SEED-148 (`.planning/seeds/SEED-148-translational-path-panel-mod.md`): scope, gate H1, feasibility (spike ~/dev/mindrian-panel-spike, 3/3 tests pass), risks, owner decisions D1-D4. TP-00 to TP-16 minted at plan time 2026-11-18 from 397-RESEARCH.md (not registered in REQUIREMENTS.md, the 369.26 precedent): TP-00 369.26 test repair and WS-16 live check; TP-01 walled package; TP-02 catalog and renderer; TP-03 decision relay; TP-04 status; TP-05 open questions; TP-06 PwS look; TP-07 job card and drift; TP-08 plain options; TP-09 Word and PDF handover; TP-10 filing tray; TP-11 ask before web search; TP-12 record of contribution; TP-13 stations through 398; TP-14 public-question mode; TP-15 delivery and Windows check; TP-16 H1 study. Owner decision D5 (2026-11-18): a second walled plugin `mos-path` under ui/.
**canon_parts:** 3, 7, 8, 9, 11, 12
**Depends on:** Phase 369.26 (live render check still human_needed), Phase 380 (mos-face shipped inside the plugin), Phase 398 (station mapping; owner D6: 398 is verified before plan 397-15); related: Phase 395 (selection by job feeds the job card and intent sync)
**Plans:** 21 plans in 15 waves (W1: 01-04; W2: 05-08; W3: 09; W4: 10; W5: 11; W6: 12; W7: 13; W8: 14; W9: 15; W10: 16; W11: 17; W12: 18; W13: 19; W14: 20; W15: 21); plans 04, 05, 06, 07, 20 and 21 are non-autonomous (package checks, live checks, owner decisions, the H1 study)

**Success Criteria** (what must be true):

  1. A json-render catalog of the panel components exists as data, and one mod renderer draws it on the desktop and terminal surfaces, proven by `claude plugin test` on both.
  2. Every F.0-F.9 decision shape the plugin raises can render in the panel and return the person's pick to the session, with the gate ledger and gate_answer path unchanged.
  3. The version-one parts ship in the Desktop Code tab pane in the PwS book product system look, not Canon v5.
  4. Word and PDF export runs through the plugin's MCP server, with no Python or pandoc on the user's machine.
  5. Drift checks run at most once per turn on a small model, and their cost is measured.
  6. The H1 test runs: other translational scientists first, then P1 (owner D1), each unassisted, in public-question mode (D3), and the result is recorded against H1.

Plans:

- [ ] 397-01-PLAN.md -- Wave 0a: repair the 369.26 engine tests on Claude Code 2.1.327 (TP-00)
- [ ] 397-02-PLAN.md -- Wave 0c: engine-fact spike in a scratch plugin, facts E1 to E16, kept proof (TP-02, TP-03, TP-07, TP-11)
- [ ] 397-03-PLAN.md -- server: gate_list wait_ms long-poll and the panel_ask relay, registries and budget (TP-03, TP-11, SC2)
- [ ] 397-04-PLAN.md -- walled Word and PDF writer (docx, pdfmake) bundled for Node, package checkpoint (TP-09, SC4) (non-autonomous)
- [ ] 397-05-PLAN.md -- Wave 0b: 369.26 WS-16 live render check read by a person (TP-00) (non-autonomous)
- [ ] 397-06-PLAN.md -- Wave 0d: live Desktop Code tab probe, facts L1 to L12 and the HOLD_LIVE branch (TP-03, TP-06, TP-15) (non-autonomous)
- [ ] 397-07-PLAN.md -- the second walled plugin mos-path: scaffold, pinned json-render bundle, wall and name guards, aggregator, package checkpoint (TP-01, SC1) (non-autonomous)
- [ ] 397-08-PLAN.md -- server: view_compile handover view (digest, room, record; docx or pdf), contained write (TP-09, SC4)
- [ ] 397-09-PLAN.md -- copy deck, PwS book tokens, copy and source guards (TP-06, SC3)
- [ ] 397-10-PLAN.md -- catalog as data, one renderer on desktop and terminal, the show mod tool (TP-02, SC1)
- [ ] 397-11-PLAN.md -- pane and room view, public-question line, no-room state, Part 8 guard (TP-06, TP-14, SC3)
- [ ] 397-12-PLAN.md -- working / waiting / done status and the open-questions tracker (TP-04, TP-05, SC3)
- [ ] 397-13-PLAN.md -- decision hold through $.mcp.call waits, gate_answer from the pane, DecisionCard frame, plain options (TP-03, TP-08, SC2)
- [ ] 397-14-PLAN.md -- the recorded decision shapes F.0 to F.7 and F.9 and the next-step card (TP-03, TP-08, SC2)
- [ ] 397-15-PLAN.md -- station strip through the Phase 398 contract and the record of contribution (TP-13, TP-12, SC3)
- [ ] 397-16-PLAN.md -- filing tray (F.8, proposed only) and ask before web search (TP-10, TP-11, SC3)
- [ ] 397-17-PLAN.md -- job card and drift check on haiku, at most once per turn, cost ledger (TP-07, SC5)
- [ ] 397-18-PLAN.md -- handover shelf in the pane: Word and PDF, file name and folder on screen (TP-09, SC4)
- [ ] 397-19-PLAN.md -- installed layout, older-server fallbacks, strict guards, tester setup page, READMEs (TP-15, TP-06, SC3)
- [ ] 397-20-PLAN.md -- delivery choice, release by a person, Windows Desktop smoke check (TP-15, SC3) (non-autonomous)
- [ ] 397-21-PLAN.md -- H1 study: demo case (D4), other scientists first then P1 (D1), public-question mode (D3), verdict (TP-16, SC6) (non-autonomous)

### Phase 398: The eight Data Room stations as a mapping layer over today's sections

**Goal:** Give every room the eight translational stations (1 The question, 2 What is known, 3 The idea, 4 Does it hold, 5 Who owns it, 6 Who needs it, 7 The way out, 8 Handover; the opportunity bank as a side shelf) as a mapping onto today's sections, so the panel, new rooms and filing speak in stations while the files that name today's sections keep working (counted 2026-11-18: problem-definition 202, market-analysis 168, business-model 90, financial-model 73, legal-ip 44 files). The full on-disk rename is a later, deliberate phase, opened only if the H1 test shows the stations help.
**Requirements**: owner approval of the eight stations (2026-11-18, gate card); SEED-148; directive memory feedback_uiux_directive_translational_path.md.
**canon_parts:** 7, 9
**Depends on:** None
**Plans:** 5 plans in 5 waves (plan 01 has an owner mapping gate; plan 05 writes the verification file required by Phase 397 plan 15)

**Success Criteria** (what must be true):

  1. One station map (data, not prose) assigns every current section to one station, with "What is known" and "Does it hold" defined for the material that has no section today.
  2. A room reports its current station, and filing a finding names the station it lands in, through the existing chokepoints.
  3. No existing room, command or test breaks; today's section names stay valid on disk.
  4. The panel (Phase 397) reads stations only through this map.

Plans:

- [ ] 398-01-PLAN.md -- owner-approved station map, strict reader, and phase test aggregator (wave 1, owner gate)
- [ ] 398-02-PLAN.md -- navigation station progress and status_read consumer contract (wave 2)
- [ ] 398-03-PLAN.md -- station metadata through legacy filing and room_changes rows (wave 3)
- [ ] 398-04-PLAN.md -- legacy section and Phase 397 contract compatibility proof (wave 4)
- [ ] 398-05-PLAN.md -- final checks and 398-VERIFICATION.md for the Phase 397 plan 15 precondition (wave 5)

### Phase 405: MindrianOS on the Claude Desktop platform: the merged chat (chat plus Cowork, cloud with the device bridge) and the Desktop Code tab, beside the CLI (surface truth, honest no-room refusal, write receipts, click-proof decisions, one-click .mcpb extension, Theo cards)

**Goal:** MindrianOS is first-class in three places (Claude Code CLI, Desktop Code tab, Desktop chat) per docs/CLAUDE-SURFACE-MODEL.md; owner rulings OR-1 to OR-10 in 405-CONTEXT.md. Foundation: surface truth, honest no-room refusal, write receipts, click-proof decisions, the one-click .mcpb extension, Theo cards, release. End slice: /mos commands work in chat (after Phase 404)
**Requirements**: TBD
**Depends on:** Phase 367 plans 11 and 12 on origin/main (PA-1) for the foundation build; slice 0 (spikes) also closes the Phase 400.1 owner items; the end slice depends on Phase 404 (OR-9, .planning/phases/405-claude-desktop-chat-and-code/401-405-WORKFLOW.md)
**Plans:** 0 plans (EGM design in review on branch work/405-desktop; slice 0 spikes are planned first)

Plans:

- [ ] TBD (run /gsd-plan-phase 405 after the EGM round is clean)

### Phase 407: Decision audit v1: the commit door (one commit_decision door for pursue, adopt and recommend, with a fresh-context audit inside it; exports that name a commitment need its licence, every other export runs as before stamped exploration)

**Goal:** One commit door (`commit_decision`, `/mos:commit`) is the only way to record pursue, adopt or recommend. A fresh-context read-only auditor argues against each draft (constraints and known costs, strongest alternative, failure threshold, base and stress case, watch gates; findings triaged body, backup, drop); every body finding is answered on its own card or the navigator overrides knowingly (`no_audit`, recorded). An export that names a commitment (`--commitment <id>`) needs its licence; every other export runs as before, never refused, stamped exploration. No room is ever blocked at its start (R-E). Reviewed design: docs/designs/2026-12-10-decision-audit-from-hire-your-mck.md (revision 5) with plan T1 to T14; review trail docs/designs/2026-12-10-decision-audit-EGM-review.md.
**Requirements**: DA407-01 to DA407-15 (DA407-01 to DA407-14 one per design task T1 to T14; DA407-15 Theo sync, owner addition 2026-12-11, plan 407-12)
**canon_parts:** [3, 8, 9, 11, 12]
**Rollback:** checkpoint decision-audit-v1 (tag rollback/decision-audit-v1-start, docs/rollback/LEDGER.md); close it when the phase ends.
**Depends on:** none (design reviewed through four Goldfish rounds; owner rulings Q1 to Q9, R-A to R-E)
**Plans:** 12/12 plans executed. 12 plans in 6 waves (wave 1: 01, 02; wave 2: 03; wave 3: 04, 05; wave 4: 06, 07; wave 5: 08, 09, 10; wave 6: 12, then 11, which depends on 12). Plans 05 and 07 (kill test) stop at owner gates: Codex freezes the slots; the owner scores blind.

Plans:

- [x] 407-01-PLAN.md - T1 the decision-auditor agent with the frozen record shape and refusal codes; agent count pins 17 to 18; T5 problem-type source verified (DA407-01, DA407-05)
- [x] 407-02-PLAN.md - T2 door event types, T3 reserved dedupe prefixes on memory_event, T4 readDoorEvent (DA407-02 to DA407-04)
- [x] 407-03-PLAN.md - T6 door core lib/core/navigation/decision-audit.cjs (packet, digest, request store, validator, readiness, licence predicate) (DA407-06)
- [x] 407-04-PLAN.md - T7 commit_decision tool with five ops and elicitation-off cards, T8 gate_render guard and override_mode carrier, all tool and wire pins moved (DA407-07, DA407-08)
- [x] 407-05-PLAN.md - T14 kill-test pre-registration, room.db tracking check, retro corpus and blind labels; stops for the Codex freeze (DA407-14)
- [x] 407-06-PLAN.md - T9 CommitRefused at approve and the commit branch outside _softStep (DA407-09)
- [x] 407-07-PLAN.md - T14 arms 1 and 2, blind triage, owner blind scoring gate, verdict per Q9 and Q3 counts (DA407-14) (retro replay NOT RUN, 0 failed and 0 held; owner gate deferred to the prospective replay 2027-06-18)
- [x] 407-08-PLAN.md - T10 --commitment licence in generate-deck, generate-presentation and publish-ops (DA407-10) (X1 to X14 green; DA407-10 closes with 407-09)
- [x] 407-09-PLAN.md - T10 --commitment licence in render-pdf with a read-only sqlite3 check and the PDF footer (DA407-10) (P1 to P8 green; DA407-10 closed with 407-08)
- [x] 407-10-PLAN.md - T11 /mos:commit and its mirror, the four export commands, T12 surface behaviour, command pins and registries (DA407-11, DA407-12) (K1 to K12 green; commands 114)
- [x] 407-11-PLAN.md - T13 Part 8 canary, tests/run-all-407.sh, full run with a differential check against the rollback tag (DA407-13) (Z0 to Z6 green; run-all-407 PASSED=43 FAILED=0 KNOWN=4; 141 test-407 legs pass; 1 regression fixed: test-399-table B2; checkpoint left open)
- [x] 407-12-PLAN.md - Theo sync: named Theo additive keys carried to the envelope, the chain offer, theo-ask and the Theo face; tier words, weakest-step rule; docs/THEO-CONSUMPTION.md; THEO_RECIPE slot (DA407-15) (S1 to S14 green; local probe 5/5 on Theo 60aaf801; deferred: the Theo P2 recipe id, owned by Theo dev)

### Phase 408: Minto opportunity mode of structure-argument (SEED-174): a fenced opportunity block, an isolated reasoner, receipt-bound filing of candidates through the close-loop writer, and the two candidate doors closed

**Goal:** /mos:structure-argument gains a fourth fork value, opportunity: a fenced block runs the owner's Minto pure-logic method (five phases, no answer, an isolated reasoner for the Complication and the categories, every line tagged reasoning or room), shows the pyramid with the decision 18 line, and files the pyramid and the chosen candidates from Claude Code only, through the close-loop writer, behind a gate receipt bound to the exact card text; the general card and the commit door refuse unqualified candidates; zero run-time Theo calls. Owner rulings OR-1 to OR-4 and CTO-1 to CTO-33 in 408-CONTEXT.md. Reviewed design: docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md (revision 4, three Goldfish rounds).
**Requirements**: MOM-01 to MOM-16
**canon_parts:** [3, 7, 8, 9, 11, 12]
**Rollback:** checkpoint minto-opportunity-mode (the orchestrator marks it before wave 1 and closes it after verification).
**Depends on:** Phase 407
**Plans:** 10 plans (9 in 5 waves: wave 1: 01, 02, 03, 04, 05; wave 2: 06; wave 3: 07; wave 4: 08; wave 5: 09; then gap plan 10). Built and verified 2026-12-11, human checks open. Design section 13 had 7 plans in 4 waves; the script and the reference were split by context cost (408-CONTEXT.md section E).

Plans:

- [x] 408-01-PLAN.md - preflight (checkpoint open, marks nothing; guard baseline); writeOpportunityNode epistemic_type; writeCloseLoop candidateOnly (MOM-01, MOM-02)
- [x] 408-02-PLAN.md - door 1 on the general card, door 2 on the commit door, gate_raised: and opportunity_pyramid_filed: reserved, elicitation off for opp-pyramid- cards, confirm call sites pinned (MOM-03 to MOM-05)
- [x] 408-03-PLAN.md - lib/core/opportunity-pyramid.cjs: record schema, 10 checks, agent JSON, identity, cards, answer meaning, renderer (MOM-06, MOM-08)
- [x] 408-04-PLAN.md - agents/opportunity-pyramid-reasoner.md, agent pins 18 to 19, Part 11 data, Theo recipe sidecar and THEO-CONSUMPTION (MOM-07, MOM-08)
- [x] 408-05-PLAN.md - references/methodology/structure-argument-opportunity.md, base reference closing section, prompt routes and planner doors pinned (MOM-08, MOM-09, MOM-12)
- [x] 408-06-PLAN.md - scripts/opportunity-pyramid-run.cjs sources, check, card, render; Part 8 canary; no third writer (MOM-10, MOM-12)
- [x] 408-07-PLAN.md - the file subcommand: all checks first, state-to-refusal map, writes, resume, one transaction with the marker, receipt; views named exports (MOM-11, MOM-12)
- [x] 408-08-PLAN.md - command surface: fork, Setup, fenced opportunity block S0 to S14, 5 HITL stages, OR-4 words, mirror, registry, cross-checks (MOM-12 to MOM-15)
- [x] 408-09-PLAN.md - tests/run-all-408.sh, full sweep with differential check, live end-to-end run on a scratch room (MOM-16)
- [x] 408-10-PLAN.md - gap closure after the first live run: record key thoughts becomes worksheet, worksheet wording in the agent, the reference and the block, both worksheets rendered in full, live rerun 25 of 25 (MOM-07, MOM-08, MOM-16)

### Phase 409: Theo readers: recipes, biases and sourced claims reach Larry (additive readers, bypass, cosmetics)

**Goal:** Theo recipes, biases and sourced claims reach Larry as compact, sourced lines (design 409-DESIGN.md r5)
**Requirements**: 409-DESIGN.md r5 Sections 6 to 23
**Depends on:** Phase 408
**Plans:** waves W0 to W8 (P0, PR, P1 to P8), built from the EGM design; status human_needed (H1 to H4)

Plans:

- [x] P0 to P8 landed on main (3dc86181d .. da16d8858); 267 wire pins c80b51821; owner ruling "no walls of text" b5ee4f639 (see 409-SUMMARY.md)

### Phase 410: Theo recipe card inline in Desktop chat, proactive and dependable (gen-UI M1 slice)

**Goal:** On the offer turn the person sees the Theo recipe as an inline card in Claude Desktop chat without asking; the compact say lines are its text equivalent (see 410-CONTEXT.md)
**Requirements**: owner input 2026-12-13 (dependable initiative), DESIGN-r4 (CognitiveUI v1), acceptance checks in 410-CONTEXT.md
**Depends on:** Phase 409; theo-context Stage 2 pinned and its method_recipe card stage; G0 live inline render
**Plans:** 4 waves designed (410-01 G0, 410-02 pin and adapt, 410-03 working step, 410-04 release evidence); paused 2026-12-13, resume per 410-HANDOFF-2026-12-13.md
**Status:** DEFERRED 2026-12-17 (owner ruling: cut from the 412/414/415 release; G0 live Desktop render not proven). See 410-DEFERRED.md.

Plans:

- [x] Design: 410-CONTEXT.md, 410-DESIGN-ADDENDUM.md (EGM-reviewed, owner decisions taken)
- [ ] 410-01 to 410-04 (wait on theo-context Stage 4, the shared G0 Desktop probe and the card stage)

### Phase 411: Theo meaning search in MindrianOS: read Theo Phase 58 hybrid answers right (meaning and recipe rows, confident pick, choice card, honest fallback, next methods from neighbours, did-you-mean names) and ask in the generic job sentence Part 8 already allows

**Goal:** MindrianOS reads Theo Phase 58 answers right in all three kinds (lexical, hybrid, fallback): a meaning row is a lead, never a named method; one sure pick runs on the person's own ask (off switch MINDRIAN_MEANING_DIRECTIVE=0); unsure leads become one choice card; next methods come from Theo's neighbours; a fallback claims no meaning match; an unknown name gets did-you-mean leads; Larry asks in the generic job sentence Part 8 allows; an answer with no hybrid-only key stays byte-identical (411-DESIGN.md r2, OR-411-1 to OR-411-3)
**Requirements**: MEAN-01 to MEAN-20 (411-DESIGN.md section 15)
**Depends on:** Phase 410
**Plans:** 10/10 plans complete

Plans:

- [x] 411-01-PLAN.md - W1: invented fixtures, 9 base goldens captured at 272d8dbdb, red envelope tests B1 to B6, P1 to P6, M1 to M12 (MEAN-01, 02, 04, 05, 06, 12)
- [x] 411-03-PLAN.md - W1: red tests for did-you-mean (R1 to R7), Part 8 ask pins, Larry text L1 to L3 (MEAN-11, 13, 15, 16, 20)
- [x] 411-02-PLAN.md - W2: red tests for the directive, claims target, source check, shim path S1 to S7 and the live contract replay (MEAN-03, 07 to 10, 14, 17, 18)
- [x] 411-04-PLAN.md - W2: brain-client row projection, hybrid top-level delete, grounding.meaning (MEAN-01, 02, 04, 05, 06, 12)
- [x] 411-06-PLAN.md - W2: canon release did_you_mean leads, never a match (MEAN-11)
- [x] 411-07-PLAN.md - W2: Larry move 4 "named or sure pick", larry-personality line, Brain query references, act mirror, test-359 re-base (MEAN-13, 15, 20)
- [x] 411-05-PLAN.md - W3: named-mention filter, meaning directive with opt-in and off switch, claims target, auto method context, shim opt-in (MEAN-03, 07, 08, 09, 10, 17)
- [x] 411-08-PLAN.md - W4: brain_ask description rules (design 8.2) and the 267 wire pins (MEAN-14, 16)
- [x] 411-09-PLAN.md - W4: live leg against local Theo with THEO_HYBRID_SEARCH=1 and a forced fallback; contract fixtures or a recorded reason (MEAN-18)
- [x] 411-10-PLAN.md - W5: run-all-411 joins RELEASE_GATE_SUITES, CHANGELOG and README bullets, full sweep on the final commit (MEAN-19, 20)

### Phase 412: Use the re-ordered Theo: activate the canon entry 45 job-key channel (job by relevance from chat, ICM nest, room), tag leads, re-pin, English-only and file-a-source

**Goal:** MindrianOS asks the re-ordered Theo properly from start to finish: the person's job (picked per call from the chat turn, the active nest, then the room goal) reaches Theo's two ranked reads as three closed handles minted only by callTool, only from an eligible room and only to an attested hosted build; tag leads, claims, biases, recipes and job-fit come back to Larry as plain sourced lines with no score; the pin matches live Theo (nest_contract, persona enums); the words leg is built and refused while off; the entry 45 job-key channel turns on only after the owner signs the evidence pack (412-DESIGN.md r7, OR-412-1 to OR-412-7, D-01 to D-09)
**Requirements**: JOBK-01 to JOBK-41 (412-DESIGN.md section 9; JOBK-33 and JOBK-34 removed)
**Depends on:** Phase 411; Theo lane commits up to 43fff39d (origin/phase412-ci)
**Plans:** 20/20 plans complete (activation 00201ed8f; job_key_channel true, words_leg false; canon v1.34)

Plans:

- [x] 412-01-PLAN.md - W1: guard activation reader and committed bits (both false), pin enums (D-01 section map, persona enums), exact schemas with fixed codes, recommend_chain shape key, nest_contract row (JOBK-05, 28, 35)
- [x] 412-02-PLAN.md - W1: Theo layer constants and pick-lists, statementTag, tierWords without counts, tag lead anchors, tag_miss, claim evidence projection, confidence check (JOBK-14 to 18, 25, 31)
- [x] 412-03-PLAN.md - W1: file-a-source by flow at file-meeting, vault import and research file, mirrors, Desktop parity (JOBK-20)
- [x] 412-04-PLAN.md - W2: guard raw payload, step R, step 0d, wire-only nest rules step 1e (JOBK-01 to 05, 36, 41)
- [x] 412-05-PLAN.md - W2: roomEligibility with a strict STATE.md parse (clinical rule) and the verified destination with a capped cached theo_health read (JOBK-27, 32)
- [x] 412-06-PLAN.md - W2: method context sourced claim line, bias line parts, next_move_line word for word (JOBK-17, 19, 25)
- [x] 412-07-PLAN.md - W3: guard step 1f and needTextVerdict, words leg inert while words_leg is false (JOBK-22, 23, 39)
- [x] 412-08-PLAN.md - W3: callTool sends the bytes the guard decided (front check, plain snapshot, one guard run, one body), baseline at 0ac2c2c81 (JOBK-08, 36, 37, 39)
- [x] 412-09-PLAN.md - W3: Larry skill rules quoting the 412 constants, pinned by test (JOBK-16, 18)
- [x] 412-10-PLAN.md - W3: doctor live checks: destination_verified, sha drift, section-job-canon-drift (JOBK-13)
- [x] 412-11-PLAN.md - W4: scoped dispatch in callTool: scope decision, minting, shape drop, retry restore, no redirects, onScope (JOBK-05, 06, 08, 27, 28, 32, 38)
- [x] 412-12-PLAN.md - W5: FeyMinto jobScopeFor, scopedWithFallback, nest_provenance and face job lines (JOBK-07, 09, 11, 21, 28, 29)
- [x] 412-13-PLAN.md - W5: canon entry 45 Amendment 1 and entry 48 (both pending), canon v1.31, counsel brief (JOBK-24)
- [x] 412-14-PLAN.md - W6: inert words-leg callers (callTool need_text, needTextCall, ask need_text) and the no-surface proof (JOBK-22, 28, 30, 32, 39, 40)
- [x] 412-15-PLAN.md - W6: suggest_next job by relevance, job_id input, chain offer job_fit_words, census and schema budget (JOBK-09, 10, 16)
- [x] 412-16-PLAN.md - W7: run-all-412 joins RELEASE_GATE_SUITES; full sweep with a differential check (E5, E6)
- [x] 412-17-PLAN.md - W8: Theo go-live gates (green CI, owner Render setting, WRITER-READY, reviewed fast-forward to 43fff39d, deploy after CI, live checks, DEPLOYED to jsagi-e5) (JOBK-26)
- [x] 412-18-PLAN.md - W9: re-pin by refresh --live: nest_contract and persona enums, --check requires them (JOBK-12)
- [x] 412-19-PLAN.md - W10: evidence pack E1 to E11 on the release sha, live capture E8 and E9, owner-read E3 and E4 (JOBK-26)
- [x] 412-20-PLAN.md - W11: owner signs as Canon Custodian; activation commit flips job_key_channel (words_leg stays off); canon v1.32; CHANGELOG and README; real-room run read (JOBK-26)

### Phase 413: Clean up the old Brain calls: one Theo route for the plugin and the face mod, retired matchers and shim-era names removed, rough-name lookups admitted, guard logs and never blocks (owner rulings 2026-12-15)

**Goal:** One Theo route for the plugin and the face mod; retired matchers and shim-era names removed; rough-name lookups admitted; the guard logs and never blocks (413-DESIGN.md r6, owner rulings 2026-12-15)
**Requirements**: see 413-DESIGN.md
**Depends on:** Phase 412
**Plans:** 0/11 plans complete (413-01 partial: faa96e7ce tests and planning only, no shipped file changed)
**Status:** PARKED 2026-12-17 (owner ruling: the release cut ships without 413). Resume per 413-HANDOFF.md (S1 live brain_search fixture first).

Plans:

- [ ] 413-01-PLAN.md - W0 legs, run-all-413 runner, SPANS, re-pin ledger (partial: Tasks 1, 2, 3, 5 in faa96e7ce; S1 live recording open)
- [ ] 413-02 to 413-11 (not started; strictly sequential; resume per 413-HANDOFF.md)

### Phase 414: Hook diet: make MindrianOS light (one process per event, Stop close-out into the server, write dispatcher, merged boot, no fail-closed timeouts, voice reminder once per session), measured against the 2026-12-15 hook census

**Goal:** MindrianOS hooks get lighter by deletion first (414-DESIGN.md r4): fewer hook processes per session (G1), shipped lines deleted greater than added (G2), Part 9 intake on every room Stop on both MINDRIAN_MCP_FIRST values (G3), and no hook in scope refuses a call for slowness, a crash or doubt (G4)
**Requirements**: 414-G1 to 414-G4, 414-T1 to 414-T8 (414-DESIGN.md sections 1 and 5.2), OR-414-1 to OR-414-7 (414-CONTEXT.md)
**Depends on:** Phase 412 (no collision with 412 or 413 files, OR-414-4)
**Plans:** 8/8 plans complete (verification PASS 61a6be989; run-all-414 40/0 known 6 on 777be7bd2)

**Success criteria (all PASS, 414-VERIFICATION.md):**
1. T1: top-level hook processes per session at or below Wave 0 minus 90 (302.5 -> 212.5, idle, n 10)
2. T2: shipped lines deleted greater than added (+499 -502)
3. T3: tests/test-414-stop-intake.cjs green on both flag values
4. T4: Stop wait p50 and child execs at or below the flag-unset Wave 0 values (no room and room)
5. T5: dev-repo file write wait p50 100 ms or less (23.9 ms)
6. T6: room .md write wait p50 at or below Wave 0 (900.4 vs 1986.6 ms); p95 12.5 s or less with a held write.lock (5988.6 ms, 0 timeouts)
7. T7: fail-closed audit green (7 refusal sites, all on the design 3.6 allowlist)
8. T8: reminder tokens per 20-turn session 0 with no room, 300 with a room

Plans:

- [x] 414-01-PLAN.md - W0: weight harness, process counter, write-scope golden, idle baseline at BASE_414 c8332b393
- [x] 414-02-PLAN.md - D1: delete the CLI flag Stop branch (Part 9 intake on every room Stop); D3: on-stop drops 3 node -e calls
- [x] 414-03-PLAN.md - M2 core: PostToolUse write dispatcher, one node process (unwired)
- [x] 414-04-PLAN.md - M4: voice reminder automatic revert (room_bound rows, checkReminderRevert at SessionStart)
- [x] 414-05-PLAN.md - M4: voice reminder cadence (room sessions only, prompts 1, 6, 11, 16 and after a compact)
- [x] 414-06-PLAN.md - full write dispatcher (7 checks export run()) and the T2 dead-code close
- [x] 414-07-PLAN.md - dispatcher wired in hooks.json (7 write entries to 1); M5 write-scope without the bash hop
- [x] 414-08-PLAN.md - M7 fail-closed audit, run-all-414 aggregator, after-measure

### Phase 415: Room AGENTS.md hub and ONTOLOGY.md: generated per-room where-to-look hub and record-kind ontology (claims, facts, assumptions, biases, jobs, decisions first class), five missing edge types declared first

**Goal:** Every room carries a generated AGENTS.md (where an agent looks for each kind of question) and ONTOLOGY.md (what the room's words and record kinds mean), built deterministically from the room's own records with an owner hand block never touched; larry-extended loads the hub first through context_assemble; the five missing edge types land first; biases, assumptions to change and room terms become owner-confirmed room kinds.
**Requirements**: ROOMHUB-01 to ROOMHUB-24 (minted in 415-01-PLAN.md from the design slices S1 to S6)
**Depends on:** Phase 414
**Plans:** 18/18 plans complete

Plans:

- [x] 415-01-PLAN.md - five edge types, BELONGS_TO endpoint rule, Brain ingestion fence, canon entry 50 (wave 1)
- [x] 415-02-PLAN.md - sentinel-block helper, one seal module, CLAUDE.md template (wave 1)
- [x] 415-03-PLAN.md - readers count EVIDENCES, ruling 10 floor pins, glosses and comments (wave 2)
- [x] 415-04-PLAN.md - root-only scaffold rule and rebuildGraph skip for hub files (wave 2)
- [x] 415-05-PLAN.md - deterministic AGENTS.md and ONTOLOGY.md renderer (wave 3)
- [x] 415-06-PLAN.md - writeHubFiles: hand block safe, adopt, skip unchanged, refuse sealed (wave 4)
- [x] 415-07-PLAN.md - ensureRoomHub, per-room CLAUDE.md line, one seal rule wired (wave 5)
- [x] 415-08-PLAN.md - hub on birth, room_bind, openRoom and CLI session start (wave 6)
- [x] 415-09-PLAN.md - room-hub doctor module (wave 6)
- [x] 415-10-PLAN.md - context_assemble hub leg, born wired (wave 7)
- [x] 415-11-PLAN.md - Larry, framework-runner, context-engine, canon Appendix B (wave 8)
- [x] 415-12-PLAN.md - bias node kind, truth-claim move, canon entry 51 (wave 9)
- [x] 415-13-PLAN.md - bias_propose tool, born wired (wave 10)
- [x] 415-14-PLAN.md - bias confirm on a card; AGENTS.md bias pointer (wave 11)
- [x] 415-15-PLAN.md - assumptions to change: states and the keep or replace card (wave 12)
- [x] 415-16-PLAN.md - concept records grown from framework runs (wave 13)
- [x] 415-17-PLAN.md - one server-authored term_batch card per session (wave 14)
- [x] 415-18-PLAN.md - GATE_BASE re-pin, README, roll-up, host check (wave 15, human checkpoint)

### Phase 416: After beta.113: one room truth, honest room guides, warnings that clear, small leaks

**Goal:** Every surface shows the room this session is bound to; the room guides are safe for any agent; a warning clears when its check passes; every F1 to F9 finding of the beta.113 owner QA run is fixed or recorded.
**Depends on:** Phase 415
**Plans:** one design with ten lanes (416-DESIGN.md), all committed. Verification: code complete 2026-12-17; the beta.115 cut waits for the owner (416-VERIFICATION.md). Follow-ups: SEED-177.
