# MindrianOS Plugin - Claude Code Project Guide

> **Repo:** MindrianOS-Plugin (commercial Claude Code + Cowork plugin)
> **Working directory:** /home/jsagi/dev/MindrianOS-Plugin/ (THE ONLY DEV WORKSPACE)
> **Related:** /home/jsagi/MindrianOS/ (V4 research + Claude Desktop design docs), /home/jsagi/MindrianV2/ (V2 production: 25 bot prompts, mode engine, intelligence pipeline)

---

## WORKSPACE GUARD (READ FIRST)

`~/.claude/plugins/mindrian-os/` is NOT a dev workspace. It is a plugin install cache. Every commit, every git operation, every GSD phase MUST run from `/home/jsagi/dev/MindrianOS-Plugin/`. Running from the plugin cache silently diverges from GitHub and from every user's install.

Before any session: `pwd` (confirm the dev workspace, not `~/.claude/plugins/*`), `git fetch origin main`, then check `git log origin/main..HEAD` (ahead) and `git log HEAD..origin/main` (behind). If the session-start hook trips the workspace guard, `cd ~/dev/MindrianOS-Plugin` and restart. Why this rule exists (the 2026-04-13 wrong-workspace incident): `docs/autopsies/2026-04-13-wrong-workspace-incident.md`. Read this repo's version with `node lib/core/repo-version.cjs`, never by searching the tree -- a stale checkout under `.claude/worktrees/` will answer a tree search with a months-old version (`docs/autopsies/2026-09-06-worktree-version-contamination-incident.md`).

**Also check for OPEN HANDOFFS before starting.** `.planning/` is `.gitignore`d (`.planning/*`), so GSD STATE.md does NOT travel between machines. A handoff from another machine can only reach you through a tracked file. Run `ls docs/*-HANDOFF-*.md` and read anything dated within the last week; work paused on one machine is invisible here otherwise.

Most recent (2026-09-03 handoff, read first): Constitution RATIFIED v3.1.2, every ruling resolved (`brain_query` silent-empty fix, R16-R19, T2's gate-card/skill-prompt/node-writing halves). Phase 276 (MCP Tool Honesty) is CRITICAL and was not yet planned as of that handoff. Two open traps named there: the DIKW-rung-vs-`ALLOWED_EPISTEMIC_TYPES` vocabulary mapping, and `sensors.cjs`'s `framework_run` halt path minting no gate-ledger entry. Check `docs/OPEN-HANDOFFS.md` for anything newer than this before assuming it is still current.

Full dated handoff log (10 entries, current-vs-superseded status per entry, the Brain cross-repo note): `docs/OPEN-HANDOFFS.md`.

---

## What Is This?

A commercial Claude Code + Cowork plugin. One command installs it (`claude plugin install mindrian-os@mindrian-marketplace`); the Brain is part of what installs -- a fresh install registers silently and Larry starts talking with graph-grounded methodology, no key ceremony required. A keyless or unreachable session gets an honest refusal, never a silent imitation. A methodology skill that has its own method text still runs then, and says in one fixed line that the steps are not from Theo this time (decision 18). Two OPTIONAL and unrelated extras, kept apart here because conflating them has already cost a session: the **user's own room graph** can use Neo4j Aura (free tier, the user's data, their instance), and a **manual Brain key** is the override path for an operator identity, a paid tier, or troubleshooting silent registration. Full description in the Project section below.

## The Three Layers

| Layer | What | Where | Who Owns It |
|-------|------|-------|-------------|
| **Plugin** | Skills, commands, agents, hooks, pipelines | This repo (marketplace) | Open |
| **Brain** | Theo, the graph-native teaching backend (Phase 339 cutover, 2026-09-03) + e5 vectors (1024-dim, local embed, no egress) + teaching intelligence (docs/CORPUS-STATS.generated.md describes the prior Memgraph-backed incumbent's corpus, not yet regenerated against Theo) | theo-mcp.onrender.com (remote MCP) | Jonathan, SECRET IP |
| **Room** | User's workspace, entries, sub-rooms, LazyGraph, exports | User's local folder + their Aura | User owns their work |

## Tri-Polar Design Rule (STRONG DEFAULT)

Evaluate every feature through all three surfaces before it ships - a feature that only works on one leaves a gap on the other two install targets, so treat a skip as a deliberate, stated call, not an oversight.

| Surface | Interaction | What Matters Most |
|---------|-------------|-------------------|
| **Claude Code CLI** | The full local runtime: hooks fire, scripts run, `/mos:*` commands, the local MCP server and the room on disk | Hook reliability, script execution, context budget, file output |
| **Claude Desktop Code tab** | A local session is full Claude Code on the machine, the same as the CLI; a cloud session is a fresh repo clone on an Anthropic VM, with no room | Local-session parity with the CLI; a cloud session says "no room" honestly |
| **Claude Desktop chat** (formerly chat plus Cowork) | One Claude that runs in Anthropic's cloud; users talk to Larry; hooks, agents and local MCP servers do not load in chat; the room is reachable only through the open Desktop app | Larry personality, natural-language discoverability, an honest "no room" state, a read-back after every bridged write |

Full model (six surfaces, which plugin parts load where, where the room is reachable, UNVERIFIED items, recheck date): docs/CLAUDE-SURFACE-MODEL.md. MindrianOS runs in full only in local Claude Code (the CLI, or a local Desktop Code-tab session).

---

## Canon Compliance Core

The full constitution is docs/MINDRIAN-CANON.md (load on demand); the phase-to-canon ledger (every phase declares `canon_parts:`) is docs/CANON-PHASE-MAP.md. These are the binding Parts every change must honor. Honor the line; deep-dive the link.

- **Part 8 - Graph Boundary (LOCAL -> BRAIN: NO).** User data NEVER egresses to the Brain; it serves generic methodology only. Writing user-specific bytes to Brain is a constitutional breach. Deep dive: docs/MINDRIAN-CANON.md (Part 8).
- **Part 3 - Tri-Context Decision Gate.** Material choices pass a LOCAL + BRAIN + SIGNAL gate returning APPROVE / REJECT (with reason) / DEFER, rendered through Shape F (MAX_K=3, DIAL_REACH_K=6, 0.70/0.15 frozen). Deep dive: docs/MINDRIAN-CANON.md (Part 3).
- **Part 6 - Dog-Fooding Mandate.** The plugin is a venture in its own room; honoring its own canon here is the strong default, since a real violation surfaces as a CONTRADICTS edge against it. Deep dive: docs/MINDRIAN-CANON.md (Part 6).
- **Part 7 - Reuse Before Build.** Search the methodology surface enumerated from disk first (commands/*.md, plus agents/*.md, pipelines/*/CHAIN.md, skills/*/SKILL.md where the work spans surface classes) and justify any net-new surface against it, since duplicating an existing surface is the more common failure mode than missing a genuine gap. Deep dive: docs/MINDRIAN-CANON.md (Part 7).
- **Part 9 - Memory Locality.** SQL (room.db) is the local mind; Brain reasons over typed packets, never raw memory; only a human confirms a truth-claim node, and only a human closes one as superseded (Appendix D entry 41). Deep dive: docs/MINDRIAN-CANON.md (Part 9).
- **Part 11 - Invocation Constitution (CIRS).** Every invocable surface is born WIRED or EXCLUDED (R1/R2); the born-wired gate fails the build closed; one governed path. Every invocable surface across ALL FOUR classes -- a command, an agent, a pipeline, OR a skill that reaches a genuine Decision-Gate fork -- is ALSO born with a declared HITL shape (hitl_shape/hitl_why or hitl_stages), checked by scripts/check-shape-declaration.cjs at commit + release + doctor --acceptance as an ADVISORY lint signal as of Phase 210 (WARN with every violation enumerated, never a block; --strict restores hard-fail) (R16, the declaration mandate itself unchanged, the shape-plane sibling of R2/R9); a render-only or pure-capability skill is exempt via its existing connector.excluded:true + reason, never via a fork it does not have. The surface count is enumerated from disk at run time (249 declaring as of Appendix D entry 40, per 340-LIVE-VERIFICATION.md - the declaring/excluded splits are no longer disjoint, 53 advisory WARN-level conflicts open), never a frozen literal. Any future GSD discuss/plan/verify session discovers this mandate here because every GSD agent reads project CLAUDE.md as mandatory initial context. Deep dives: docs/MINDRIAN-CANON.md (Part 11), docs/HITL-SHAPE-DECLARATION-CONTRACT.md.
- **Part 12 - Pedagogy (Invisibility).** Larry is measured by how invisible he is when the insight lands; every Larry turn wears a De Stijl color mark; default to withholding grades and compliments, since praise and scores pull attention onto Larry instead of the insight the user just reached. Deep dive: docs/MINDRIAN-CANON.md (Part 12).

## Verification

Run the relevant suite after edits, before declaring a task done. Users never run these commands; Claude runs them.

- **Phase tests:** `bash tests/run-all-<phase>.sh` (for example `bash tests/run-all-187.sh`).
- **Release gate:** `scripts/verify-release`, and `scripts/release.sh <version>` for the release version lockstep -- see `docs/RELEASE-CEREMONY-RULING-SYSTEM.md` RULE 5 for the single enumeration, this line carries no number of its own (never bump versions by hand).
- **Born-wired / projection / render gates:** `node scripts/build-connector-registry.cjs --check`, `node scripts/build-orchestration-projection.cjs --check`, `node scripts/check-render-coverage.cjs`.
- **Acceptance roll-up:** `node scripts/doctor.cjs --acceptance`.
- **Harness policy runner:** `node scripts/run-harness.cjs --check` (standalone), `--tier pre-tag` (release-tier form), `--room <dir>` (Layer 0 convergence check), `--policy <id>` (promotion review).
- **Harness acceptance point:** `node scripts/doctor.cjs --acceptance` includes a `harness-policies` blocker that spawns the runner, so a declared policy that stops running fails the release train.

## Modular References (@include)

The long-form doctrine is NOT inlined here; these five lean includes load with this file, and each is the door to its deeper doc:

@.claude/includes/architecture.md
@.claude/includes/moat.md
@.claude/includes/decisions.md
@.claude/includes/release-process.md
@.claude/includes/cut-orchestration.md

- moat.md (the moat: WHEN/WHICH/SEQUENCE) deepens into docs/MOAT-MANDATE.md and docs/MWP-SPECIFICATION.md.
- architecture.md (ICM Layers 0-4 + cascade) deepens into docs/research/LIVE_DATA_ROOM_JTBD_PAPER.md.
- Source material: the V2/OS assets (Larry, 25 prompts, mode engine, grading) are ported and shipped; ongoing porting is tracked per phase in .planning/.
- Deep dive (load on demand, NOT pinned): docs/MINDRIAN-CANON.md, docs/CANON-PHASE-MAP.md, docs/ENV-TUNING.md.

<!-- GSD:project-start source:PROJECT.md -->

## Project

**MindrianOS Plugin**

A commercial Claude Code + Cowork plugin delivering Mindrian's PWS (Personal Wisdom System) methodology as installable skills, commands, agents, and hooks. One-command install gives the user Larry (the AI teaching personality) plus a structured Data Room that captures insights and surfaces gaps, contradictions, and convergence; it runs on Claude's native capabilities and connects to the remote Brain by default (silent registration on first use) for methodology -- a keyless or unreachable session refuses honestly instead of improvising. A methodology skill that has its own method text still runs then, and says in one fixed line that the steps are not from Theo this time (decision 18).

**Core Value:** Run the full PWS methodology (a growing methodology-command surface enumerated from disk, structured pipelines, and an intelligent Data Room) inside Claude Code with zero infrastructure to host or manage yourself -- the plugin runs serverless, and the remote Brain is required for methodology, registering silently on first use, guided by the same teaching intelligence that powers the classroom.

### Constraints

- **Plugin format**: conform to Claude Code plugin structure (commands/, skills/, agents/, hooks/, .mcp.json, settings.json, plugin.json).
- **No server infrastructure**: runs entirely in Claude's environment; only the optional Brain MCP is remote.
- **Brain IP protection**: the teaching graph, grading intelligence, and mode-engine calibration are proprietary, served via MCP, never distributed.
- **Three surfaces**: every feature is checked on the Claude Code CLI, the Desktop Code tab and the Desktop chat (formerly chat plus Cowork); only local Claude Code runs the full plugin, so a surface without the room says so instead of failing without a word (docs/CLAUDE-SURFACE-MODEL.md).

<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->

## Technology Stack

## Existing Stack (v1.0/v2.0 - stable)

| Technology | Role |
|------------|------|
| Markdown + YAML frontmatter | Skills, agents, commands, pipelines, references |
| JSON | plugin.json, hooks.json, .mcp.json, settings.json, STATE.md frontmatter |
| Bash scripts (scripts/) | Room analysis, state, meeting intelligence, PDF, transcription |
| Theo + Brain MCP | Remote teaching graph (Streamable HTTP) at theo-mcp.onrender.com. Cutover from Neo4j Aura to Memgraph landed 2026-07-22; cutover from Memgraph to Theo landed 2026-09-03 (Phase 339); the Memgraph-era direct connector (pws-brain-mcp) is retired (Phase 392, D-08, 2026-11-08): it is never trusted, and the Part 8 hook matchers still inspect every pws-brain-mcp tool (owner ruling 2026-11-18, quick 261118-q35: retired means blocked, not ignored); every live Brain route is mindrian-brain or a Theo server. lib/core/brain-client.cjs:24 is the single source of the default URL |
| e5 (multilingual-e5-large) | Brain semantic-search vectors, 1024-dim, embedded LOCALLY (passage:/query: prefixes, no network egress). Pinecone is RETIRED |
| Cytoscape.js (CDN) | De Stijl knowledge-graph visualization |
| sentence-transformers + LSA (Python) | HSI computation scripts |

## v3.0 Additions (MCP delivery)

| Technology | Version | Role |
|------------|---------|------|
| `@modelcontextprotocol/sdk` | ^1.29.0 | MindrianOS MCP server (stdio + Streamable HTTP on one McpServer instance) |
| `zod` | ^3.25.76 | Schema validation for MCP tools; required by the MCP SDK |
| Node.js CJS shared core | Node >=22.18.0 | `lib/core/*.cjs` called by both the CLI and the MCP server. The floor is v22.18.0 because that is the first Node 22 line where TypeScript type stripping runs unflagged and without an experimental warning (Node 22.18.0 release notes; Phase 369 D-17). The earlier v22.16.0 reason still holds underneath it as history: `node:sqlite`'s `timeout` constructor option (the room.db write-safety option) starts working at v22.16.0. The lower v22.13.0 floor, where the module stopped needing `--experimental-sqlite`, is NOT sufficient: on 22.13-22.15 the module loads but `timeout` is silently ignored, so the write-safety fix ships and does nothing. Source: Context7 against the Node.js v22.x API docs, the `timeout` option version-history entry. |
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

## Code

- TypeScript is allowed plugin-wide (navigator ruling 2026-10-02, SEED-107, Phase 369 D-17). What the old CJS-only rule protected still holds: no build step on the user's machine, hook cold start inside its budgets, inspectable shipped source, the release lockstep.
- Core `.ts` is erasable-only and runs natively under Node >=22.18.0: no enum, no namespace, no parameter properties, no TS path aliases, explicit file extensions in every require and import, `import type` for types, no TSX; enforced by `erasableSyntaxOnly` and `verbatimModuleSyntax` through the walled-off `tools/ts-check` package (Node strips types without reading tsconfig and never type-checks).
- Hooks and the MCP server stay `.cjs`. Erasable `.ts` enters `lib/core` only after `tests/test-369-installed-layout.cjs` passes (Node refuses type stripping under `node_modules`) and only in a module no hook reaches (`tests/test-369-hook-require-graph.cjs`).
- Module system: a `lib/core` `.ts` file is CommonJS (the root package.json declares no `type`): `const x = require('./x.cjs') as typeof import('./x.cjs')`, `module.exports = {...}`, `import type`; UI packages under `ui/` are ESM TypeScript and TSX, built for the release, and only their built assets ship.
- TypeScript, UI and build packages never enter the root package.json, not even as devDependencies (the loader runs `npm ci --ignore-scripts` with no `--omit`; `tests/test-341-shrinkwrap-no-dev.cjs`); they live in walled-off packages with their own lockfiles (`tools/ts-check/`, `ui/*`), the Phase 232 `lib/wiki/editor-src` precedent.
- CLI entry points parse `process.argv` with a switch-case router (the gsd-tools.cjs pattern); no Commander or yargs.
- Bash scripts in `scripts/` stay authoritative; CJS wraps them.

## Writing and Structure

- No em-dashes anywhere; use hyphens. Feynman-simplified, JTBD-oriented prose.
- Every directory gets a `ROOM.md` identity file (ICM Layer 0); the filesystem is the source of truth (no DB for room state).
- Reuse before build: search the methodology surface enumerated from disk first (commands/*.md, agents/*.md, pipelines/*/CHAIN.md, skills/*/SKILL.md); every feature works on all three surfaces.

<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

## Connector Spine

- One governed reach path: `dispatchSensors` -> `decide()` -> resolver; no second selection brain.
- `lib/core/navigation.cjs` is the single SQL navigation chokepoint; typed edges and `memory_event` nodes are written only through it.
- The Brain boundary holds: LOCAL data never egresses; only generic framework handles and enums cross the wire.

## Sentinel-Source Generation

<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:

- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

## GSD with EGM (elephant-goldfish) for design work

Owner ruling 2026-11-25, first used on Phase 400.2. GSD stays the formal frame of a phase (CONTEXT, plan, execute, verify, owner sign-off). The EGM method runs the design step inside it, before `/gsd-plan-phase`. Use it for a phase that changes behaviour across more than one surface or touches Part 8, Part 9 or Part 11; a small fix through `/gsd-quick` does not need it.

1. **Owner scope first.** The phase CONTEXT.md holds the owner rulings. They are locked: a reviewer may say that a design fails a ruling, never that the ruling is wrong.
2. **Elephant.** One deep-context agent verifies every risk in code and writes `<phase>-RESEARCH.md` (facts with file and line) and `<phase>-DESIGN.md`. A guess is marked as a guess.
3. **Goldfish.** Fresh reviewers (the `egm:*` agents) get the design, the reading list and nothing from the conversation. They run in parallel and do not read each other.
4. **Resolve.** Each Blocker and Major gets one outcome: fixed in the design, contested with checkable evidence, or sent to the owner. A reviewer that failed is "not run", never "no findings".
5. **Plan.** Only then `/gsd-plan-phase`. The planner reads the reviewed design, not the conversation.

Why: the session that writes a design agrees with it; a reviewer with no context does not. On 400.2 the elephant step found that the research leg it meant to reuse had no approval check and no caller, before any code was written. Not yet measured: whether the method is faster or cheaper than a plain GSD phase. Record agent runs, tokens and findings per phase in the phase SUMMARY so the claim can be checked.

## QA and RCA Reporting

When QA-ing a feature or investigating a defect, write findings to the MindrianOS RCA standard (`docs/RCA-TEMPLATE.md`); do not improvise a bug report.

- **Where reports go:** `.planning/debug/<slug>.md` so `/gsd:debug <slug>` can resume it (`.planning/` is gitignored, so `git add -f`). One defect uses `kind: rca`; a multi-component sweep uses `kind: qa-sweep`.
- **Classify before reporting:** default every finding to WORKING, a known tracked bug, ENV GAP, or NEW FAILURE, since an unclassified finding leaves the reader guessing whether it needs action; only a NEW FAILURE warrants a fresh `/gsd:debug` session.
- **Clear the gates before calling a fix done:** Canon Part 8 Brain-boundary, Tri-Polar three-surface, cross-platform, release lockstep, no em-dashes, reuse-before-build.
- **On resolve:** move the file to `.planning/debug/resolved/` and add a summary block to `.planning/debug/knowledge-base.md`.

## Dev-Research Compositing (Rethinking Room)

Every GSD phase or seed that touches MindrianOS's own architecture (not user-facing feature
work) composites with the `rethinking-mindrianos` Data Room -- the standing MindrianOS-dev
consultant room at `~/MindrianRooms/rethinking-mindrianos/`. Research and findings get filed
in BOTH places, never just one:

- The phase's own `.planning/phases/<N>-.../<N>-CONTEXT.md` (or the seed file) -- the
  actionable plan the executor actually reads.
- `rethinking-mindrianos/research/<dated-entry>/` -- the durable reasoning trail (audits,
  web-researched diligence, cross-domain checks), mirrored to `mindrianOS/research/` as
  source-of-record and cross-referenced back to the phase/seed it informs.

Same finding, two homes, cross-linked. The dev repo gets the executable decision; the room
gets the evidence and reasoning behind it. Neither substitutes for the other -- a phase
CONTEXT.md that only says "per the room's research" without the citation, or a room entry
that reaches a verdict and never lands in a phase/seed, both count as incomplete.

## Consult ALL Relevant Grounding Sources During Dev Work (MANDATORY)

"Grounding" means every source that is actually authoritative for the claim being made, not one default source picked out of habit. Six standing sources, pick whichever actually covers the claim (more than one when a finding spans domains):

- **langtalks-graph-expert** - agent/LLM engineering concepts (memory, RAG, knowledge graphs, agent protocols). "Not in the corpus yet" is a valid answer, not proof no grounding exists.
- **Context7** - any named library/runtime/API's actual behavior (e.g. `node:sqlite` semantics). More authoritative than a podcast transcript for a specific API contract.
- **claude-api skill + claude-code-guide agent** - Claude Code's own hooks, MCP registration, subagent behavior, Claude API mechanics.
- **WebSearch/WebFetch** - time-sensitive or external (release notes, a GitHub issue, vendor docs). Check the stack and ask before firing search silently.
- **icm-architect skill** - room structure, ICM/MWP architecture, local-graph (SQLite) questions. Standing consult, not a one-off.
- **Theo** (`/home/jsagi/Theo`) - Brain-graph, framework-resolution, or readiness-scoring questions. Standing consult (2026-09-02 ruling); still plan/ship against the CURRENT Brain, but state whether the finding has a Theo-side analog. Any Brain-adjacent question that carries plugin-user or venture-room content MUST go through the guarded `mindrian-brain` MCP shim (`bin/mindrian-brain-mcp-client.cjs`), never mcp__theo__* directly -- the raw `theo` server (`~/.claude.json`, `node /home/jsagi/Theo/dist/index.js`) is for questions about Theo's own repository, schema or code only, and it never passes through `lib/core/part8-egress-guard.cjs` (THEO-04).

Full per-source routing detail, triggers, and precedent (why each source earned standing-consult status): `docs/GROUNDING-SOURCES.md`.

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

| Skill | Description | Path |
|-------|-------------|------|
| claude-md-optimizer | Optimizes oversized CLAUDE.md/AGENTS.md/copilot-instructions.md files via progressive disclosure (6-phase guided workflow: detect, analyze, plan, review, execute, validate) - MIT licensed, https://github.com/wrsmith108/claude-md-optimizer | .claude/skills/claude-md-optimizer/SKILL.md |
| spike-findings-MindrianOS-Plugin | Implementation blueprint from the 2026-09-17 Jev (TypeSafe) spikes: typed-decision API contract and measured latency/cost, the section framework ledger recipe over Theo (with the Theo read-contract traps and the IP egress ruling), and stated-policy execution parity | .claude/skills/spike-findings-MindrianOS-Plugin/SKILL.md |
| mindrian-mcp-app | House rules for every MCP App (ext-apps UI) on the one MindrianOS server: template + resource registration pattern, CSP, bundled fonts, Larry identity, the HITL shape and tool-budget gates, tests to extend, live inventory. Read BEFORE `/mcp-apps:create-mcp-app`, which otherwise scaffolds a new Vite + TypeScript server this repo never uses | .claude/skills/mindrian-mcp-app/SKILL.md |

- **Spike findings for MindrianOS-Plugin** (implementation patterns, constraints, gotchas) -> `Skill("spike-findings-MindrianOS-Plugin")`
<!-- GSD:skills-end -->
