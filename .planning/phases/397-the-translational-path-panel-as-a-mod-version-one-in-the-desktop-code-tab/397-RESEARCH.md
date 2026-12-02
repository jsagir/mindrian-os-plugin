# Phase 397: The translational-path panel as a mod, version one in the Desktop Code tab - Research

**Researched:** 2026-11-18
**Domain:** Claude Code function-hook mods (pane UI on the `desktop` and `terminal` surfaces), json-render catalog validation, MindrianOS gate ledger, MCP server export (Node)
**Confidence:** MEDIUM (engine facts PROVEN in the engine test kit; live Desktop behavior UNVERIFIED)
**Claude Code measured:** 2.1.327 (types read from the 2.1.326 plugin-authoring skill)

<user_constraints>
## User Constraints (from CONTEXT.md)

CONTEXT.md has no `## Decisions` / `## Claude's Discretion` / `## Deferred Ideas` headings. The sections below are copied verbatim from CONTEXT.md under the heading that carries the same authority.

### Locked Decisions

From "What to build (version one)":

> Do first: open-questions tracker; working / waiting / done status; large type, high contrast, no terminal noise.
> Next: job card with intent-sync drift catch (the JTBD lives in the local graph and on Theo; show agreement, turn yellow on drift, ask once); plain options that say where they lead; handover shelf with Word and PDF plus a questions-and-answers digest; filing tray (F.8, proposed only); ask-before-web-search card; record of contribution (for inventorship).
> Every F.0-F.9 decision shape renders as a panel component, never as terminal text.
> Data Room: eight stations (1 The question, 2 What is known, 3 The idea, 4 Does it hold, 5 Who owns it, 6 Who needs it, 7 The way out, 8 Handover); opportunity bank as a side shelf.
> Look: the PwS book product system (theo-context docs/PWS-BOOK-PRODUCT-SYSTEM.md, Clay University reference), not Canon v5.

From "Gate":

> Hypothesis H1: a translational scientist reaches a deliverable she would send, with no one at the keyboard, once the steering is on screen. Test: P1 plus two scientists, one 90-minute session each, founder silent. If no one finishes with a sendable document, the product becomes a guided service and this plan changes.

From "Owner decisions (2026-11-18, gate card)":

> - D1 Who tests first: OTHER translational scientists first, then P1 (protect the the pharma company introduction from a weak first run). Overrides the recommendation.
> - D2 Where it runs: the Claude Desktop Code tab (mod pane).
> - D3 Confidential data: public-question mode, stated on screen.
> - D4 Demo case: TBD (owner left open).

From "Notes" (build order):

> Build order once triggered: run the pending 369.26 render check, then the catalog and mod renderer, then the version-one parts, then the H1 test.

From the RISKS list (binding constraints on method):

> 1. Word / PDF export: a mod has no Node. Route it through the plugin's MCP server (Node) with a pure-JS docx library; do not depend on pandoc or Python on the user's Windows machine (Python broke in the session, 55:09).
> 2. Drift checks cost model calls; she hit 90% of a five-hour limit (2:45:22). Run them on turn completion with a small model, not every keystroke.
> 3. Visuals: a pane cannot host HTML or an iframe. Maps must become Svg (up to 131,072 characters) or open outside via Link.
> 4. Remote Control and phones draw no panes (anthropics/claude-code#105772). Version one is the local Desktop or terminal session only.
> 5. Live session state should use `$.state` / `$.store`, not module variables (a reload resets them). The spike used a module variable.
> 6. The real mods docking width and the Windows Desktop path are not yet seen live (369.26 render check still pending).

Owner rulings passed in by the orchestrator (verified in memory the same day): users are translational scientists and TTO / IP portfolio managers; the terminal is the runtime and the panel is the experience; Canon v5 is NOT the look for this panel; every F.0-F.9 shape renders as a panel component; filing is always offered and lands as proposed only (Canon Part 9); no user content to the Brain (Part 8); plain English on every visible word.

### Claude's Discretion

Not stated in CONTEXT.md. Treated as discretion by this research: the mechanism of each part (how a decision is held and answered, how drift is computed, the export library, the package and delivery layout, the plan breakdown). D4 (demo case) is open and is the owner's, not discretion.

### Deferred Ideas (OUT OF SCOPE)

> Out of version one: portfolio board (hypothesis H6 untested), browser twin, on-prem, discovery engine.

Also out of scope here: the on-disk rename of sections to stations (Phase 398 says it is a later, deliberate phase).
</user_constraints>

<phase_requirements>
## Phase Requirements

No requirement IDs are registered (ROADMAP: "Requirements: from SEED-148"). The planner should mint IDs at plan time, as Phase 369.26 did (WS-01 to WS-17). Proposed set, each mapped to a ROADMAP success criterion (SC):

| Proposed ID | Description | SC | Research support |
|---|---|---|---|
| TP-00 | 369.26 test repair on 2.1.327 and the pending live render check (WS-16) closed | precondition | Finding F3; Wave 0 |
| TP-01 | Walled package, own plugin manifest, wall test, aggregator `tests/run-all-397.sh` | 1 | Pattern 1; 369.26 and 380 precedents |
| TP-02 | json-render catalog as data (pinned `@json-render/core` 0.23.1 + zod 4.3.6, bundled) and one renderer on `terminal` and `desktop` | 1 | Pattern 2; spike |
| TP-03 | Decision relay: every F.0-F.9 shape drawn in the pane; the pick returns to the session; gate ledger and `gate_answer` path unchanged | 2 | Findings F1, F2; Pattern 4 |
| TP-04 | Working / waiting / done status from `turn.start`, `turn.complete`, held decisions | 3 | Pattern 5 |
| TP-05 | Open-questions tracker (`prompt.submit` + `$.state` + `$.store`, per room) | 3 | Pattern 6 |
| TP-06 | Look: PwS book tokens (ink, muted, line, eight part colors), size tokens, one primary button | 3 | Pattern 9 |
| TP-07 | Job card from the confirmed job (Phase 395) and the governing question; drift check once per turn on a small model, cost measured | 5 | Pattern 7; Finding F6 |
| TP-08 | Plain options that say where they lead (option `description` / gate superset descriptions) | 3 | Pattern 4 |
| TP-09 | Handover shelf: Word and PDF through the MCP server, plus a questions-and-answers digest | 4 | Pattern 8; Finding F5 |
| TP-10 | Filing tray (F.8), proposals only, written through existing chokepoints at `proposed` | 3 | Pattern 10 |
| TP-11 | Ask-before-web-search card (`tool.call` on WebSearch / WebFetch) | 3 | Pattern 4 |
| TP-12 | Record of contribution (who proposed, who decided, from the gate ledger and decision nodes) | 3 | Pattern 11 |
| TP-13 | Station strip read only through the Phase 398 map | 3 | Interface 398 section |
| TP-14 | Public-question mode stated on screen (D3) | 3 | Security section |
| TP-15 | Delivery for the H1 sessions: installed-layout proof, Windows Desktop check | 3 | Open Question 1 |
| TP-16 | H1 test run and result recorded (D1 order, D3 mode) | 6 | non-autonomous |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- All dev work runs through GSD; worktree `/home/jsagi/dev/MindrianOS-Plugin-397` only. Executors never push.
- TypeScript and UI packages never enter the root `package.json` (not even devDependencies); walled packages under `ui/*` with their own lockfile; only built assets ship (`tests/test-341-shrinkwrap-no-dev.cjs`, Phase 232 `lib/wiki/editor-src` precedent).
- Hooks and the MCP server stay `.cjs`. Core `.ts` is erasable-only; nothing new may be reached by a hook unless `tests/test-369-hook-require-graph.cjs` stays green.
- No em-dashes anywhere (source guards enforce this in mod folders).
- Canon Part 8: no room content to the Brain. Part 9: writes only through `lib/core/navigation.cjs` chokepoints; only a human confirms a truth claim. Part 11: every new invocable surface (MCP tool, command) is born wired with a `hitl_shape` declaration; generated registries via `node scripts/build-connector-registry.cjs`. Part 7: reuse before build. Part 3: decisions through Shape F (MAX_K=3). Part 12: no grades or praise in UI strings.
- Tri-polar rule: state the CLI / Desktop / Cowork stance for each part. A mod has no Cowork surface (369.26 stated skip).
- Release: never bump versions by hand; `scripts/release.sh`; RULE 10 real-room receipt; README refresh after each phase (owner memory).
- Verification commands: `bash tests/run-all-<phase>.sh`, `node scripts/build-connector-registry.cjs --check`, `node scripts/doctor.cjs --acceptance`.
- `.planning/` files are force-tracked: new phase files need `git add -f`.
- Grounding: Context7 / official docs for library APIs; the mod API authority is the build's own `types/claude-code.d.ts`.

## Summary

The spike's core claim needs one correction before planning. A `tool.call` hook can hold an AskUserQuestion and answer it from a pane button, but only while the hook waits on an engine (`$`) call. The spike waited on a plain Promise. I measured it in the engine test kit: a hold of 12 seconds is released at the 10-second hook budget and the engine runs the native path beneath it (PROVEN, scratch probe). A hook that waits on `$.mcp.call` for 14 seconds keeps the call (PROVEN). So a pane decision card needs a `$`-level wait, and the natural one is a long-poll on the plugin's own MCP server, built on the existing gate ledger. That keeps `gate_answer` as the single write and keeps the ledger path unchanged.

The second correction is about the base. The 369.26 workspace mod still validates on Claude Code 2.1.327, but 21 of its 575 engine tests now fail (band tests; the `AbovePrompt` props gained `isCollapsed`). The pane tests pass. The live render check (WS-16) is still pending. Wave 0 must repair the drift and run the live check before any 397 code lands on top. The `mos` plugin already uses its hooks-module slot and its state namespace for the shipped mos-face panel (Phase 380). For version one, build the panel as its own walled package and its own plugin, and fold it into the `mos` install only after H1 passes.

Export has a clean path. Today's PDF route is `python3 scripts/render-pdf`, which is the exact Windows failure the seed names. The repo already bundles `docx` 9 and `pdfmake` 0.2 in a walled package (the wiki editor, browser side). Version one should bundle the same two pure-JS libraries for Node in a walled package, ship only the built file, and expose it through the existing `view_compile` tool as a `handover` view rather than a new tool. Drift detection should use `$.model.complete` with `model: "haiku"`, because `$.model.classify` returns no token usage and the cost must be measured.

**Primary recommendation:** Run Wave 0 first (repair 369.26 tests, live render check, live Desktop probe of the `$`-wait hold), then build a separate walled plugin whose pane draws a pinned json-render catalog and answers decisions through `gate_answer` plus a gate-ledger long-poll; export runs in the MCP server.

## Key Findings (each marked)

| # | Finding | Status |
|---|---|---|
| F1 | A `tool.call` hook that awaits a plain Promise for 12 s is let go at 10 s; the engine's beneath runs (`beneath=1`). The spike passed only because its test pressed after 50 ms. | PROVEN (scratch probe, `claude plugin test`, 2.1.327) |
| F2 | A `tool.call` hook that awaits two `$.mcp.call` waits of 7 s each (14 s total) keeps the call (`beneath=0`). Docs agree: "its own time: waits on `next` and `$` are free" (HookBudget). `$.clock.sleep` is NOT free. | PROVEN (scratch probe) + CITED (types) |
| F3 | `claude plugin validate ui/mindrian-workspace-mod` passes; `claude plugin test` gives 554 pass, 21 fail (band and two smoke tests); type warnings: `isCollapsed` missing on `AbovePrompt` props. | PROVEN (run today) |
| F4 | The `mos` plugin manifest lists `hooks: ["./hooks/hooks.json", "./hooks/mos-face.json"]` and `types: "./lib/mos-face/dist/types/index.d.ts"`. State is owned by the plugin name (`mos`); only the owner writes. mos-face holds unmatched `session.start`, `prompt.submit`, `turn.start`, `tool.call`, `turn.complete` hooks. | PROVEN (files; 380-09 SUMMARY measurements) |
| F5 | Existing PDF export runs `python3 scripts/render-pdf` (commands/export.md). `lib/wiki/editor-src` bundles `docx ^9.0.0` and `pdfmake ^0.2.20` with esbuild into `lib/wiki/editor-dist` (browser). | PROVEN (files) |
| F6 | `$.model.classify(text, labels, {model})` resolves a label only, no usage; `$.model.complete` resolves `usage` on every arm and counts toward `/cost` with `query_source plugin_model_complete`. | CITED (types 2.1.326) |
| F7 | A pane the plugin opens on its own is placed only from 144 columns (110 once the person asked for that id); an open answering the person's command or press is placed at any width. | CITED (types, `$.ui.open`) |
| F8 | Desktop element table: Box, Text, Button, Input, Select, Svg, Link, Code, Markdown, Progress, Client, Shader. Terminal has no Svg; has Raster and Image. Svg `source` at most 131072 characters, pure vector. | CITED (types `Elements`) |
| F9 | `Text.size`: caption, footnote, body, heading, title (terminal ignores); `weight`: regular to bold. Fonts are the app's. `Box`/`Text` `backgroundColor` and `color` take a theme key or a raw color (hex allowed). `$.theme.set` re-themes the whole desktop session, not one pane. | CITED (types, look.md) |
| F10 | Phase 395 shipped: `suggest_next` replies carry `goal_job { state, id, offers, how_to }`; the ratified goal lives in `<room>/.mindrian/jtbd-state.json` key `goal` (written only at a gate approve); `question_read` returns the governing question. | PROVEN (395 summaries, source) |
| F11 | `gate_answer` ratifies only a gate this server process minted for this session; single use; replay returns `replayed: true`; the mod's answers record `answered_via: mcp_relayed`. The 369.26 mod reaches it as `$.mcp.call('plugin:mos:mindrian-os', 'gate_answer', {gate_id, chosen, verdict})`. | PROVEN (gate.cjs, answer-route.cjs, gate-client.ts) |
| F12 | `$.tool.register` lets a mod register its own tool, listed as `mcp__<plugin>__<name>`, served by a `tool.run` hook. This is the generative-UI entry: the model hands the panel a spec. | CITED (reference.md) |
| F13 | A `Link` on a remote surface draws anything but an `https:` URL as plain text. Whether the Desktop Code tab counts as remote for `file:` links is not known. | CITED + UNVERIFIED |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Pane drawing, catalog validation, buttons | Mod (engine isolate, no Node, no DOM) | Claude Code engine (surface draws) | Only a mod can draw a pane; json-render core is pure JS and bundles into the mod |
| Holding a decision and returning the pick | Mod (`tool.call` hook) | Plugin MCP server (long-poll on the gate ledger) | The hold must wait on a `$` call (F1, F2); the ledger already lives in the server process |
| Gate write (`gate_answer`) | Plugin MCP server (Node, `lib/mcp/tools/gate.cjs`) | `lib/core/navigation.cjs` | Part 9 chokepoint; unchanged |
| Status (working / waiting / done) | Mod (`turn.start`, `turn.complete`) | - | Engine events; no server call |
| Open-questions tracker | Mod (`prompt.submit`, `$.state`, `$.store`) | - | Session data; local; per room key |
| Job card and governing question | Plugin MCP server (`suggest_next`, `question_read`) | Mod (draws) | 395 owns the job; the mod only reads |
| Drift check | Mod (`$.model.complete`, small model) | Anthropic API through the session | Once per main-loop turn; never the Brain |
| Word / PDF export | Plugin MCP server (Node, bundled docx/pdfmake) | Local room `exports/` folder | Mod has no Node; no Python or pandoc |
| Filing tray | Plugin MCP server (existing claim / artifact writers at `proposed`) | Mod (draws, relays a gate) | Part 9: proposed only, human confirms |
| Stations | Plugin data (Phase 398 map) | Mod (reads) | 397 reads stations only through the map |
| Methodology lookup | Brain (not used by 397 v1) | - | Part 8; no Brain call is needed for v1 |

## Standard Stack

### Core
| Library / API | Version | Purpose | Why standard |
|---|---|---|---|
| Claude Code function-hook mod API | 2.1.326 types, run on 2.1.327 | Pane, hooks, `$.state`, `$.store`, `$.mcp.call`, `$.model.complete`, `$.tool.register` | The only way to draw in the Desktop Code tab pane [CITED: plugin-authoring reference.md + types/claude-code.d.ts] |
| `@json-render/core` | 0.23.1 (pin exact; pre-1.0) | `validateSpec` over a flat `{ root, elements }` spec; catalog props as zod schemas | Owner chose the Vercel json-render catalog; spike proved it loads in a mod [VERIFIED: npm registry 0.23.1, created 2026-01-14, Apache-2.0, github.com/vercel-labs/json-render; slopcheck not run -> treat as ASSUMED for the gate] |
| `zod` | 4.3.6 inside the mod bundle (peer of json-render 0.23.1) | Catalog prop schemas | json-render's own dependency; bundled, never in root deps [VERIFIED: npm registry] |
| esbuild | 0.24.0 (the spike's) or current 0.28.2, walled package devDependency only | Bundle json-render + zod into one ESM file with no Node or DOM globals | Precedent: `lib/wiki/editor-src`; esbuild has a postinstall (binary), so it must stay inside the walled package [VERIFIED: npm view, postinstall `node install.js`] |

### Supporting (export, server side)
| Library | Version | Purpose | When to use |
|---|---|---|---|
| `docx` | 9.15.4 (registry latest; repo wiki uses ^9.0.0) | Word document in pure JS | Handover shelf Word output [VERIFIED: npm registry, MIT, created 2016, no postinstall; ASSUMED for the slopcheck gate] |
| `pdfmake` | 0.2.23 (stay on the 0.2 line the wiki uses) | PDF with declarative doc definition, pure JS (pdfkit beneath) | Handover shelf PDF output [VERIFIED: npm registry, MIT, created 2014, no postinstall; ASSUMED for the slopcheck gate] |

Note: `docx` 9.15.4 lists `@types/node` as a runtime dependency, and `pdfmake` 0.3.x is a new major (0.3.14, API changes not researched). Bundling both into one CJS file in a walled package avoids any change to `npm-shrinkwrap.json` and pins exactly what was tested.

### Alternatives Considered
| Instead of | Could use | Tradeoff |
|---|---|---|
| Walled bundle for export | Add `docx` + `pdfmake` to root `dependencies` | Simpler build, but grows the shrinkwrap and the Desktop payload, and pulls `@types/node` and fontkit into every install; registry-drift and Desktop-artifact gates must move |
| pdfmake | pdfkit directly | Lower level; pdfmake reuses the block mapping in `lib/wiki/editor-src/src/exporters.js` (Part 7) |
| `$.model.complete` | `$.model.classify` | classify is simpler but returns no usage, so SC5 "cost measured" cannot be met |
| json-render renderer | Hand-written JSX per shape | Loses the "catalog as data" contract SC1 names |

**Installation (walled packages only, never root):**
```bash
# ui/<panel-package>/ (build-time only)
npm install --save-exact @json-render/core@0.23.1 zod@4.3.6 && npm install --save-dev --save-exact esbuild@0.24.0
# lib/export/handover-src/ (walled, build-time only; built file ships)
npm install --save-exact docx@9.15.4 pdfmake@0.2.23 && npm install --save-dev --save-exact esbuild@0.24.0
```

## Package Legitimacy Audit

slopcheck could not run: the install step was refused in this session. Every package below is therefore tagged `[ASSUMED]` for the gate, and the planner must put a `checkpoint:human-verify` before each install.

| Package | Registry | Age | Downloads | Source repo | slopcheck | Disposition |
|---|---|---|---|---|---|---|
| @json-render/core | npm | about 10 months (created 2026-01-14) | not measured | github.com/vercel-labs/json-render | not run | Approved with checkpoint; already used by the spike |
| zod | npm | many years | not measured | github.com/colinhacks/zod | not run | Approved with checkpoint |
| esbuild | npm | many years | not measured | github.com/evanw/esbuild | not run | Approved with checkpoint; has postinstall (binary fetch), walled devDependency only |
| docx | npm | 10 years (created 2016-03-27) | not measured | github.com/dolanmiu/docx | not run | Approved with checkpoint; no postinstall |
| pdfmake | npm | 12 years (created 2014-03-05) | not measured | github.com/bpampuch/pdfmake | not run | Approved with checkpoint; no postinstall |

**Packages removed due to slopcheck [SLOP] verdict:** none (not run).
**Packages flagged as suspicious [SUS]:** none flagged; all gated because slopcheck was unavailable.

## Architecture Patterns

### System Architecture Diagram

```
 person (Desktop Code tab)                      model turn (terminal is the runtime)
        |                                                  |
        | types /<panel> or presses                        | calls AskUserQuestion / gate_render /
        v                                                  | WebSearch / mcp__<panel>__show
 +-------------------- panel mod (no Node) ------------------------------------+
 | command.run -> $.ui.open(pane)            tool.call{AskUserQuestion|Web*}   |
 |                                              |  pane shown? -- no --> next(e) (native dialog)
 | ui.render{Pane} <- $.state (spec, status,   |  yes                          |
 |   questions, held decision, job, drift)     v                               |
 |   json-render validateSpec + catalog zod    put held card in $.state        |
 |   -> Box/Text/Button tree                   loop: await $.mcp.call(gate_list|
 |                                                 {gate_id, wait_ms}) (free)  |
 | press -> $.mcp.call(gate_answer) ---------->+  answered -> return {questions,|
 |        (route mcp_relayed)                  |     answers} to the model      |
 | turn.complete (main loop) -> $.model.complete(haiku) -> drift label + usage |
 | prompt.submit -> question tracker ($.state now, $.store per room)           |
 +-----------------------------|-----------------------------------------------+
                               | $.mcp.call('plugin:mos:mindrian-os', ...)
                               v
 +---------------- mindrian-os MCP server (Node, .cjs) -------------------------+
 | gate_render / gate_list(+wait) / gate_answer -> in-process gate ledger      |
 | suggest_next(goal_job) / question_read / status_read / room_changes         |
 | view_compile{view:'handover', format:docx|pdf} -> bundled docx/pdfmake      |
 |    -> room/exports/<file> (realpath-contained)                              |
 | station map (Phase 398 data)                                                |
 +-----------------------------|-----------------------------------------------+
                               v
                 room.db + room files (local; Part 9 chokepoints)
                 Brain: NOT reached by the panel (Part 8)
```

### Decision: one mod or two

Facts (F4): the `mos` plugin already ships one hooks module (mos-face) and one types file, and owns the `mos` state namespace. 369.26 measured "one hooks module per plugin" for the `modules` array; whether a third hooks JSON with its own `modules` key is refused is not measured. Merging into the mos-face module means editing a 1,970-line registrar owned by Phase 380 (plan 380-11 still open), sharing rule 8 slots, and cutting a release for every change during H1.

Recommendation: version one is its own walled package and its own plugin (working name `mos-path`; the owner names it). It is delivered to the H1 testers through a marketplace entry or `CLAUDE_CODE_PLUGIN_DIRS`, and folded into the `mos` install in a later phase after H1 passes. Do not evolve `ui/mindrian-workspace-mod` in place: its WS-16 live check is still open, and editing it would void that verification. Copy the reusable modules into the new package with a parity test that records the source file and its hash.

Reuse from 369.26 (copy with parity test):
- `src/pane/review/gate-client.ts`, `answer-machine.ts`, `refusals.ts`, `verdicts.ts`, `expiry.ts` (the never-optimistic answer path)
- `src/pane/kit.ts` (`allowedServer`, `isAssetName`), the `act` / `LiveIo` body kit recipe
- `src/model/mappers.ts` (`parseToolText`, `mapGateList`), `src/model/read.ts`
- `src/copy/deck.ts` + `text.ts` pattern (every visible word is a deck id)
- `scripts/typecheck.cjs`, `lay-types.cjs`, `render-check.cjs` + `scripts/lib/ansi-grid.cjs` (terminal render harness)
- the repo guards as templates: `tests/test-369.26-source-guards.cjs`, `-part8.cjs`, `-wall.cjs`, `-engine-rules.cjs`

Must change: the plugin name (all state literals; 380-09 shows the rename recipe), the theme (369.26 reads Canon palette.json; 397 uses PwS book tokens), the band (terminal-first; Desktop is pane-first), the copy deck (new words, plain English), the source guard rule "only write is gate_answer" (397 adds the export call).

### Recommended Project Structure
```
ui/mos-path/                      # walled package (own package.json + lockfile), dev-loaded
  .claude-plugin/plugin.json      # name, author, "types": "./types/state.d.ts"
  hooks/hooks.json                # { "modules": ["../src/register.tsx"] }
  types/state.d.ts                # every state key, no import (engine rule 3, 9)
  src/register.tsx                # calls each registrar
  src/registrars/                 # every file that touches $ (rules 1, 6, 7, 8, 14)
    pane.tsx  decisions.tsx  turn.tsx  questions.tsx  drift.tsx  show-tool.tsx
  src/catalog/                    # the catalog as data: component name -> zod schema
  src/render/                     # spec -> Box/Text/Button tree (pure, takes the element table)
  src/vendor/jr.js                # esbuild bundle of @json-render/core + zod (built, checked in or built at release)
  src/model/ src/copy/ src/theme/ # pure modules
  tests/*.test.tsx                # claude plugin test, loop over ['terminal','desktop']
lib/export/handover-src/          # walled package: docx + pdfmake + esbuild
lib/export/dist/handover.cjs      # the only shipped export artifact, freshness-checked
tests/test-397-*.cjs              # repo guards
tests/run-all-397.sh              # aggregator (run / run_if / run_known_if)
```

### Pattern 1: Engine rules carry over
**What:** 369.26-ENGINE-RULES.md rules 1 to 14 apply unchanged: `$` never crosses an import; state references are same-file literals; one types file; a render hook never writes; one unmatched hook per event per module; pane id is a same-file literal; tests vary behavior through parameters.
**When to use:** every hook file. Re-measure each rule on 2.1.327 in Wave 0 (the API moved: F3).

### Pattern 2: Catalog as data, one renderer
**What:** The catalog maps a component name to a zod schema of its props (Card, Station, JobCard, Option, DecisionCard, QuestionList, StatusChip, ShelfItem, FilingItem, Contribution). A spec is `{ root, elements: { id: { type, props, children } } }`. The renderer validates with `validateSpec`, then each element with its schema, then draws from `$.ui.resolve(e)`. A refused spec draws a plain refusal, never a partial tree.
**Example (spike, verified in the test kit):**
```tsx
// Source: ~/dev/mindrian-panel-spike/mod/hooks/register.tsx (3 of 3 pass on 2.1.327)
const v = validateSpec(s); if (!v.valid) out.push(...v.issues.map((i: any) => i.message))
for (const [k, el] of Object.entries<any>(s.elements)) {
  const schema = catalog[el.type]
  if (!schema) { out.push(`${k}: ${el.type} is not in the catalog`); continue }
  if (!schema.safeParse(el.props).success) out.push(`${k}: bad props`)
}
```
Where the spec comes from: (a) the mod's own view model (status, tracker, job, shelf) built as a spec, so one renderer draws everything; (b) the model, through a mod tool `mcp__<plugin>__show` registered with `$.tool.register` and served by `tool.run` (F12), which validates and stores the spec in `$.state`. Cap spec size and node count before validation (tree bounds: 20,000 nodes, 32 deep, 100,000 characters serialized).

### Pattern 3: State in `$.state`, persistence in `$.store`
**What:** Every live value (held decision, status, questions, drift, spec) is a `$.state` key declared in `types/state.d.ts`; writes happen in handlers or events, never in `ui.render`. Values that must survive the session (question list, drift cost ledger, contribution log) are also written to `$.store` under a key that includes the room slug (store is per plugin, 4 MiB total).
**Why:** a reload resets module variables (seed risk 5). A held Promise resolver is a function and cannot live in `$.state`; Pattern 4 removes the need for it.

### Pattern 4: Decision relay with a `$`-level wait (recommended), native fallback
**What:**
1. `tool.call{tool:'AskUserQuestion'}`: if the pane is not placed and shown (`$.ui.panes()`), return `next(e)` (native dialog). Otherwise write the card to `$.state` and wait on `$.mcp.call` long-polls until the pane posts an answer; then return `{ result: { questions: e.questions, answers } }`.
2. Two sources of the answer:
   - A card with a `gate_id` (raised through `gate_render` or a chain halt): the pane press calls `gate_answer` (ledger path unchanged, `mcp_relayed`); the held hook long-polls `gate_list { gate_id, wait_ms }` and returns when the gate reads answered. When the model then calls `gate_answer` itself, it gets `replayed: true` and writes nothing.
   - A free AskUserQuestion with no gate: the server keeps a small in-memory "panel ask" record (same process); the press posts to it; the hook long-polls it.
3. Match AskUserQuestion to a gate by the most recent `gate_render` result seen through a `tool.call` hook on the mindrian-os tools (`next(e)` result text carries `gate_id`, shape marker `[AskUserQuestion contract: shape=F.x ...]`, option ids and descriptions), confirmed by equal option labels. No match means a free ask.
4. Interrupt: pass `next.signal`; stop polling on abort; on abort clear the held card.
5. Same mechanism for "ask before web search": `tool.call{tool:'WebSearch'|'WebFetch'}` holds, shows the query in plain words, and answers `next(e)` (go) or `{ deny: '<plain reason>' }` (do not search).
**Why the wait must be `$`:** F1 and F2. A `$.clock.sleep` loop is not free and fails at 10 s.
**Server change needed:** a `wait_ms` option on `gate_list` (bounded, for example 20,000 ms) and a two-call panel-ask record (post and wait) on the same server. Reusing `gate_list` keeps the tool count unchanged for the gate case; the free-ask case needs either a new op on an existing tool or one new tool (Part 11 born-wired; `tests/test-270-tool-schema-budget.cjs` moves).
**Fallback (if Wave 0 live probe fails):** leave the native dialog and decorate it with `ui.render{component:'AskUserQuestion'}` (engine node once, up to 48 rows on desktop, Markdown allowed, no size props), and mirror the card read-only in the pane. Gate cards stay answerable in the pane through `gate_answer` exactly as 369.26 Review does.
**Status:** the mechanism is PROVEN only in the test kit with a mocked MCP beneath. UNVERIFIED: the real MCP client timeout for a long-held call, the desktop app's behavior while a turn is held without a dialog, and Esc handling.

### Pattern 5: Status chip
`turn.start` (main loop: `e.agentId === undefined`) sets `working`; a held decision sets `waiting`; `turn.complete` with `reason: 'answer'` sets `done`, `aborted` / `error` / `refusal` set plain words. Rule 8: one unmatched `turn.start` and `turn.complete` per module; a second needs a one-of matcher (`turn.complete{reason:[...]}`).

### Pattern 6: Open-questions tracker
`prompt.submit` (main loop, `isMeta` not set): split sentences ending in `?` into tracker rows `{ id, text, turnId, status: 'open' }`. Rows close only by the person's press ("Answered" / "Drop"), never by a guess. Add waiting gate cards from `gate_list` as "Larry is waiting on you" rows. The questions-and-answers digest for the handover pairs each closed row with the answer text of the turn it was asked in (`turn.complete.answer`), stored locally.

### Pattern 7: Job card and drift (cost measured)
- Job: `suggest_next` reply `goal_job { state, id, offers, how_to }` (395) and the governing question from `question_read`; draw "When ..., I want ..., so that ..." only from recorded fields; a missing job is shown as missing with the `how_to` action, never guessed (369.26 honesty rule; mos-face `job.ts` labels a guess as a guess).
- Drift: on `turn.complete` (main loop, reason `answer`, a job is set, at most one check per turn, skip when the turn's prompt is under a small length), call `$.model.complete({ model: 'haiku', system, prompt: [job, last prompt, answer excerpt], maxTokens: 5, timeoutMs: 8000 })` with labels `on-job | drifting | unclear`. Write `{ label, turnId }` to `$.state` and add `usage` to a `$.store` cost ledger (`checks`, `input_tokens`, `output_tokens`, `cache_read_input_tokens`). Turn yellow on `drifting`; ask once per drift episode (an F.0 card: "Back to the job" / "Change the job" / "Keep going").
- Part 8: the call goes to the session's own Anthropic client, not the Brain. Put the fixed instruction first with `cache: true` so repeated checks read the cache.

### Pattern 8: Handover export in the MCP server
Add a `handover` view to `view_compile` (Part 7: no new tool) with `format: 'docx' | 'pdf'`. The handler builds a block list from the room (stations through the 398 map, the questions-and-answers digest the mod sends as plain ids or the server reads from its own records), maps blocks to docx / pdfmake the way `lib/wiki/editor-src/src/exporters.js` does, and writes to `room/exports/` with realpath containment (reuse the `safeResolveSection` guard). The mod calls it from a press and shows the result path, a copy button (`$.ui.copy`), and an open action. The export is a deliverable, not a claim: it writes no node except a `memory_event` through `navigation.cjs` if a record is wanted.

### Pattern 9: Look from the PwS book product system
Tokens (theo-context docs/PWS-BOOK-PRODUCT-SYSTEM.md section 3): ink #0B0B0B, muted #6B6760, line #E4DFD6, panel #FFFFFF, ground #F9F8F6, highlight #FFF3BF, part 1 to 8 #0053B5 #C1007E #005F73 #00874A #A3410F #6B2FA0 #D9480F #1F6E5C. Map the eight part colors to the eight stations in order. What a mod can apply: `Box backgroundColor`, `borderStyle`, `Text color/size/weight`, `$.ui.open({ backgroundColor })` for the pane body. What it cannot: Figtree (fonts are the app's), pixel sizes (only the five size tokens), corner radius in px, pictures (Svg only, pure vector). Do not call `$.theme.set` in v1: it re-themes the whole desktop session and would fight the person's theme and the mos-face look. One primary button per view (book rule) maps to `variant="primary"` once per tree.

### Pattern 10: Filing tray (F.8, proposed only)
Show proposals the session raised (F.8 basket cards from `gate_render`, claims at `review_status: proposed` from `room_changes` on `nodes`). A press files through the gate the session minted (`gate_answer`), never through a direct write from the mod. Every item reads "proposed" until a human confirms it elsewhere (Part 9). The tray names the station each item lands in (398).

### Pattern 11: Record of contribution
Read-only list built from the gate ledger and decision nodes (`room_changes` collection `decisions`): who raised a choice (Larry), who decided (the person), when, and the option chosen; plus the person's own questions from the tracker. Label it "a record of who decided what in this room", not a legal inventorship statement.

### Interface 397 needs from Phase 398
- A station map as data (one file, for example `data/station-map.json`): `stations: [{ n: 1..8, id, label, sections: [...] }]` plus `side_shelf: 'opportunity-bank'`.
- Reachable by the mod without Node: either a field on an existing read (`status_read` or `suggest_next` reply: `station: { n, id, label }`, and per-artifact `station` on `room_changes` rows) or a JSON file the mod reads with `$.fs.read` under the plugin root. Prefer the MCP field: the 397 plugin is separate from `mos` in v1, so `$.plugin.root` does not reach `mos` data.
- Filing results name the station (398 SC2). Until 398 lands, 397 plans use a fixture map behind `run_if` and draw "stations not available yet" on a live room.

### Anti-Patterns to Avoid
- **Raw Promise hold in `tool.call`:** released at 10 s (F1). Wait on `$` calls only.
- **Module-level mutable session state:** lost on reload; also fails validate when an atom is imported (rule 2).
- **Opening the pane unasked:** may wait undrawn below 144 columns (F7). Open from the person's command or press; hold a decision only while the pane is shown.
- **`$.theme.set` for the panel look:** session-wide.
- **Calling the Brain or `$.http.fetch` from the mod:** Part 8; the source guard must forbid both nouns.
- **Drawing a guessed job, station or status as fact:** show "not recorded yet".
- **A second unmatched hook on the same event:** fails validate for the whole plugin (rule 8).

## Don't Hand-Roll

| Problem | Don't build | Use instead | Why |
|---|---|---|---|
| Spec validation | a custom JSON walker | `@json-render/core` `validateSpec` + zod schemas | owner-chosen; handles structure issues |
| Word / PDF | HTML-to-PDF, Python, pandoc, Chrome | `docx` + `pdfmake` bundled for Node | pure JS, no runtime on the user's machine |
| Decision persistence | a new decision store | gate ledger + `gate_answer` | single-use, session-bound, replay-safe, Part 9 |
| Answer path in the pane | a new state machine | 369.26 `answer-machine.ts` + `refusals.ts` | never optimistic, measured |
| Job vocabulary | new job ids | `lib/hmi/jtbd-taxonomy.json` via 395 `goal_job` | one vocabulary |
| Governing question | a panel-side copy | `question_read` | one door (frame-provenance) |
| Theme colors (if ever) | hand-written theme keys | `make-colors.js` from the skill | wrong keys paint nothing silently |
| Terminal render proof | screenshots by hand | `render-check.cjs` + `ansi-grid.cjs` (369.26), 380 capture harness | already built |
| Export block mapping | a new mapper | port `lib/wiki/editor-src/src/exporters.js` mapping | same libs, tested |

**Key insight:** every hard part here (ledger, answer path, job, question, render proof) already exists; 397's new code is the catalog, the renderer, the hold, the tracker, drift and the export bundle.

## Common Pitfalls

### Pitfall 1: The 10-second hold
**What goes wrong:** a decision moved into the pane silently falls back to the native dialog after 10 s, and the late press resolves nothing.
**Why:** hook budget counts own time; plain awaits are own time (F1).
**How to avoid:** `$.mcp.call` long-poll (F2). Test with a hold of more than 10 s in the kit and live.
**Warning signs:** a native dialog appears behind an open pane card.

### Pitfall 2: API drift between builds
**What goes wrong:** tests written for 2.1.290 fail on 2.1.327 (F3).
**How to avoid:** state `engines["claude-code"]` in plugin.json (honoured from 2.1.323); run the engine tests in the release gate; re-measure engine rules in Wave 0.

### Pitfall 3: State owner and name
**What goes wrong:** `state.set: denied: X owns that value` when the plugin name differs from the atom literals (380-09).
**How to avoid:** choose the final plugin name before writing atoms; one rename test.

### Pitfall 4: Two panels in one Desktop session
**What goes wrong:** the mos-face pane and the 397 pane both draw; the person sees two panels and two status lines.
**How to avoid:** Wave 0 live probe records what mos-face draws on Desktop; the 397 plugin hooks `ui.render{component:'AbovePromptList'}` or the H1 setup disables one; decide with the owner.

### Pitfall 5: Drift cost runs away
**What goes wrong:** a check per keystroke or per subagent turn burns the five-hour limit.
**How to avoid:** main loop only (`agentId` absent), once per turn, skip short turns, `maxTokens` tiny, cached system block, a hard per-session cap in `$.store`, cost shown in a details line.

### Pitfall 6: Session-bound gates
**What goes wrong:** `session_mismatch` or `unknown_gate` when the pane answers a gate minted by another session or another server process.
**How to avoid:** use the 369.26 foreign-card path (`gate_render` with `mirror_of`), never retry blindly; map refusals to plain words.

### Pitfall 7: Model-made specs draw untrusted content
**What goes wrong:** a spec carries links to non-https targets, huge text, or words that look like system UI.
**How to avoid:** size caps before validation; `Link` only `https:`; every label passes the plain-text check; the spec cannot create buttons that write (buttons map to a closed action list).

### Pitfall 8: Export path escape
**What goes wrong:** a file name with `..` or a symlinked section writes outside the room.
**How to avoid:** reuse the realpath containment guard of `artifact_file`; the mod passes no paths, only a view name and a format.

### Pitfall 9: Windows Desktop
**What goes wrong:** paths with backslashes, a `file:` link drawn as text, an open action that runs nothing.
**How to avoid:** Wave 0 and Wave 5 Windows checks; show the path plus a copy button as the floor.

### Pitfall 10: Tool schema budget and born-wired gates
**What goes wrong:** a new MCP tool or option moves `tests/test-270-tool-schema-budget.cjs` and fails `build-connector-registry --check`.
**How to avoid:** prefer options on existing tools (`gate_list.wait_ms`, `view_compile` `handover`); regenerate registries with the script; update the budget baseline in the same plan.

### Pitfall 11: Load-dependent engine tests
**What goes wrong:** `claude plugin test` times out at 5000 ms per test under machine load (380-09 saw 14 of 16 failures at load 43 to 48).
**How to avoid:** run the gate on a quiet machine; set `timeoutMs` only on the long-hold tests.

### Pitfall 12: Remote Control and phones
Panes do not draw there (seed risk 4). The hold must check that the pane is shown, else fall back to `next(e)`.

## Code Examples

### Hold a decision while the pane is shown (pattern; the `$`-wait part PROVEN in the kit)
```tsx
// in src/registrars/decisions.tsx (the one file that owns $ for this hook)
const PANE = 'mos-path'
on('tool.call', { tool: 'AskUserQuestion' }, async ($, e: any, next) => {
  const panes = await $.ui.panes()
  const shown = panes.some((p: any) => p.id === PANE && p.isPlaced && p.isShown)
  if (!shown) return next(e)                      // native dialog: nothing is lost
  const askId = await registerAsk($, e)           // same-file helper: $.mcp.call post of the card
  await $.state.set({ plugin: 'mos-path', key: 'held' } as const, { askId, questions: e.questions })
  for (;;) {
    if (next.signal.aborted) return next(e)
    const r: any = await $.mcp.call('plugin:mos:mindrian-os', 'gate_list', { gate_id: askId, wait_ms: 20000 })
    const answers = readAnswers(r)                // pure, imported
    if (answers) {
      await $.state.set({ plugin: 'mos-path', key: 'held' } as const, null)
      return { result: { questions: e.questions, answers } }
    }
  }
})
```
Field names `isShown` / `isPlaced` come from `UiPane`; confirm them in the types before use.

### Drift check with measured cost
```ts
// Source: types/claude-code.d.ts ($.model.complete, ModelCompleteResult)
const r = await $.model.complete({ model: 'haiku', system: [{ text: DRIFT_SYSTEM, cache: true }],
  prompt: `Job: ${job}\nPrompt: ${lastPrompt}\nAnswer: ${answerExcerpt}\nLabel:`, maxTokens: 5, timeoutMs: 8000 })
const label = r.isAnswered ? pickLabel(r.text, ['on-job', 'drifting', 'unclear']) : 'unclear'
const ledger = ((await $.store.get('drift-cost')) as Ledger | undefined) ?? EMPTY
await $.store.set('drift-cost', addUsage(ledger, r.usage))   // usage rides every arm
```

### Engine-test loop over both surfaces (369.26 and spike pattern)
```tsx
for (const surface of ['terminal', 'desktop'] as const) {
  const ui = await $.ui.mount({ ...PANE, surface })
  expect((await ui.find({ type: 'Text', text: /The question/ })) != null).toBe(true)
  await ui.unmount()
  // reset every state key the pass moved (engine rule 12)
}
```

## State of the Art

| Old approach | Current approach | When changed | Impact |
|---|---|---|---|
| Decision cards as AskUserQuestion text / native dialog only | `tool.call` hold answered from a pane, waiting on `$` | mods API (2.1.2xx) | the pane can own decisions, with the 10 s rule |
| PDF via `python3 scripts/render-pdf` | pure-JS bundle in the MCP server | this phase | no Python on Windows |
| Canon v5 / De Stijl band (369.26) | PwS book product system for this panel | owner ruling 2026-11-18 | new theme module, no palette.json |
| `AbovePrompt` props without `isCollapsed` | props include `isCollapsed` | between 2.1.291 and 2.1.327 | 369.26 band tests fail |

**Deprecated/outdated:** the spike's module-variable `pending` resolver (reload loss and the 10 s release); `Text bold` (use `weight`).

## Assumptions Log

| # | Claim | Section | Risk if wrong |
|---|---|---|---|
| A1 | A real MCP client keeps a `$.mcp.call` long-poll open for about 20 s without timing out | Pattern 4 | hold falls back; use the decorated native dialog |
| A2 | The Desktop Code tab draws the pane and passes presses back while a turn is held with no dialog | Pattern 4 | decisions stay in the native dialog |
| A3 | A third hooks JSON with its own `modules` in the `mos` manifest is refused (not measured) | Decision: one mod or two | if allowed, merge into `mos` gets cheaper |
| A4 | `pdfmake` 0.2.23 runs server-side in Node 22 from an esbuild CJS bundle with its standard fonts | Pattern 8 | switch to pdfkit or embed fonts |
| A5 | `docx` 9.15.x bundles for Node with no native code | Pattern 8 | pin an older 9.x |
| A6 | All five packages are legitimate (slopcheck not run) | Package audit | human-verify checkpoint before install |
| A7 | `file:` links draw as plain text on the Desktop Code tab | F13 | show path + copy button anyway |
| A8 | Testers can install a second plugin (marketplace entry or `CLAUDE_CODE_PLUGIN_DIRS`) before the founder-silent session | Open Question 1 | fold into `mos` before H1 |
| A9 | Haiku is reachable on the testers' accounts and its cost is small per check | Pattern 7 | drift off by default with a switch |

## Open Questions (RESOLVED)

1. **Delivery for H1: separate plugin or inside `mos`?**
   - Known: `mos` holds the module slot, the types file and the `mos` namespace (F4); a release per H1 fix is slow.
   - Unclear: whether testers can do a second install alone; whether two hooks modules per plugin are allowed (A3).
   - Recommendation: separate plugin for v1; measure A3 in Wave 0; owner names the plugin. `NEEDS_HUMAN: Ship the H1 panel as a second plugin (recommended) or inside the mos install?`
   - RESOLVED: owner decision D5 (second walled plugin, ui/mos-path).
2. **What mos-face draws on the Desktop Code tab.** 380 left it UNVERIFIED. Wave 0 live probe records it; the plan then decides suppression.
   - RESOLVED: measured by the live Desktop probe in plan 397-06.
3. **Free AskUserQuestion answers (no gate).** Needs a small server record (post + wait). Option on an existing tool or one new tool: planner decides with the tool-budget test.
   - RESOLVED: plan 397-03 (panel_ask relay).
4. **D4 demo case.** Owner open; the H1 plan needs a public question per D3 before the sessions.
   - RESOLVED: owner checkpoint in plan 397-21.
5. **Q&A digest source.** Mod-held (`$.store`) or server-read? Recommendation: the mod passes the digest rows as plain data to `view_compile`; nothing leaves the machine.
   - RESOLVED: plan 397-08 (mod passes rows to view_compile).
6. **Contribution record wording for inventorship.** Plain label only; no legal claim. Owner may want counsel wording later.
   - RESOLVED: plan 397-15 (RC02, plain label, no legal claim).

## Environment Availability

| Dependency | Required by | Available | Version | Fallback |
|---|---|---|---|---|
| Claude Code CLI | mods, `plugin validate/test` | yes | 2.1.327 | - |
| Node | MCP server, export bundle, guards | yes | v22.23.1 (floor 22.18.0) | - |
| npm | walled package installs | yes | 10.9.8 | - |
| tmux | terminal render harness | yes | 3.7 | - |
| Claude login in agent shells | live render check | no (369.26 record) | - | human runs the RUNBOOK |
| Claude Desktop (Windows) | D2 live checks | not in agent reach | - | human checkpoint |
| slopcheck | package audit | no (install refused) | - | human-verify checkpoints |
| python3 | NOT required (export must avoid it) | present here | 3.12.3 | - |

**Missing dependencies with no fallback:** a logged-in Desktop Code tab session for the live checks (human).
**Missing with fallback:** slopcheck (human verify).

## Validation Architecture

### Test Framework
| Property | Value |
|---|---|
| Framework | `claude plugin test` (engine test kit, `claude-code/testing`), `claude plugin validate`, `tsc` via `scripts/typecheck.cjs`, repo `.cjs` guards |
| Config file | none yet; Wave 1 creates `ui/<panel>/tsconfig.json`, `tests/run-all-397.sh` |
| Quick run command | `claude plugin test ui/<panel>` |
| Full suite command | `bash tests/run-all-397.sh` |

### Phase Requirements -> Test Map
| Req | Behavior | Type | Automated command | File exists? |
|---|---|---|---|---|
| TP-00 | 369.26 tests green on 2.1.327; WS-16 verdict recorded | engine + human | `claude plugin test ui/mindrian-workspace-mod`; `node ui/mindrian-workspace-mod/scripts/render-check.cjs --final` | repair needed (21 fail) |
| TP-01 | walled package, root package.json untouched | unit | `node tests/test-397-wall.cjs` | Wave 0 gap |
| TP-02 | spec draws on terminal and desktop; bad spec refused; size caps | engine | `claude plugin test ui/<panel>` (`catalog.test.tsx`) | Wave 0 gap |
| TP-03 | hold more than 10 s answers from the pane; pane not shown falls back; gate answered once; model replay is `replayed: true` | engine + node | `catalog`/`decisions.test.tsx` with `timeoutMs: 60000`; `node tests/test-397-gate-wait.cjs` (server `wait_ms`) | Wave 0 gap |
| TP-04 | status words follow turn events, main loop only | engine | `status.test.tsx` | gap |
| TP-05 | tracker rows from `?` sentences; close only by press; persisted per room | engine | `questions.test.tsx` with `mock.store` | gap |
| TP-06 | only token colors; one primary per view; no em-dash; deck ids only | guard | `node tests/test-397-source-guards.cjs` | gap |
| TP-07 | at most one drift call per main-loop turn; cost ledger grows by `usage` | engine | `drift.test.tsx` (count `model.complete` beneath) | gap |
| TP-09 | docx is a valid zip with `word/document.xml`; pdf starts `%PDF-`; no python or pandoc spawned; path contained | node | `node tests/test-397-handover-export.cjs` | gap |
| TP-10 | filing tray writes only through `gate_answer`; items read proposed | engine + guard | `filing.test.tsx`; source guard write allow-list | gap |
| TP-11 | web search held, go and stop both work | engine | `websearch.test.tsx` | gap |
| TP-13 | stations only from the 398 map (fixture until 398) | engine | `stations.test.tsx` | gap |
| Part 8 | no Brain server, no `$.http.fetch`, mcpCall allow-list | guard | `node tests/test-397-part8.cjs` (mutation arms) | gap |
| TP-15 | installed layout loads; Windows Desktop renders | node + human | `node tests/test-397-installed-layout.cjs` | gap |
| TP-16 | H1 sessions recorded against H1 | manual | none (human study) | n/a |

### Sampling Rate
- **Per task commit:** `claude plugin test ui/<panel>` and `claude plugin validate ui/<panel>`
- **Per wave merge:** `bash tests/run-all-397.sh`, `node scripts/build-connector-registry.cjs --check`
- **Phase gate:** full suite green on a quiet machine, live Desktop checklist signed, before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] Repair the 21 failing 369.26 engine tests on 2.1.327 (`isCollapsed` and band changes) before the live render check
- [ ] 369.26 WS-16 live render check (human RUNBOOK)
- [ ] Engine-fact spike for 397 in a scratch plugin: `$`-wait hold over 10 s, `ui.panes()` fields, rule 8 slots, two-modules-per-plugin question (A3), `$.model.complete` usage on haiku, Svg cap, `Link` `file:`
- [ ] Live Desktop Code tab probe (human): pane width and placement, a held decision of 30 s answered in the pane, Esc during a hold, what mos-face draws there, Windows path
- [ ] `tests/run-all-397.sh` with `run_if` legs for every planned test

## Security Domain

### Applicable ASVS Categories
| Category | Applies | Standard control |
|---|---|---|
| V2 Authentication | no | session credentials are the engine's |
| V3 Session Management | yes | gate ledger is session-bound and single-use; do not bypass `session_mismatch` |
| V4 Access Control | yes | mod `mcpCall` allow-list (only `plugin:mos:mindrian-os`); closed action list for spec buttons |
| V5 Input Validation | yes | zod catalog + `validateSpec`; size caps; https-only links; server zod schemas for new options |
| V6 Cryptography | no | none added (answer-route HMAC unchanged) |
| V8 Data Protection | yes | Part 8 (no Brain, no `$.http.fetch`); D3 public-question mode on screen; export stays local |
| V12 Files | yes | realpath containment for exports; the mod passes no paths |

### Known Threat Patterns
| Pattern | STRIDE | Mitigation |
|---|---|---|
| The model claims the person answered | Spoofing | answers come only from a pane press or the native dialog; `answered_via` stays `mcp_relayed`; Part 9 confirm stays human |
| Prompt-injected spec draws a fake decision or link | Tampering | catalog closed set; no free action strings; https links only |
| Double answer or replay | Repudiation / Tampering | ledger single-use; replay returns `replayed: true`, writes nothing |
| Room content to the Brain or the web | Information disclosure | source guard forbids the Brain server and `http`; drift uses the session's model client only |
| Export path traversal | Tampering | contained writer, view name + format only |
| Held turn never released | Denial of service | hold only while the pane is shown; abort on `next.signal`; server wait bounded |

## Recommended Plan Breakdown (waves)

Too big for one phase as written. Split these out or keep them as separate, independently verifiable plans:
- **Split out (recommended):** "fold the panel into the `mos` install" as a later phase after H1 (release lockstep, RULE 10 receipt, rule 8 merge with mos-face).
- **Keep, but isolate:** the export bundle (server side, its own walled package, shrinkwrap and Desktop-artifact gates untouched) as its own plan line that can run in parallel from Wave 1.
- **Keep as the last, non-autonomous plan:** the H1 study. Its result can change the roadmap (guided service), so nothing else should depend on it.
- **Not 397's work:** Phase 398 (station map) and 369.26 close-out are separate phases; 397 only depends on them.

| Wave | Plans | Depends on | Autonomous |
|---|---|---|---|
| 0a | Repair 369.26 engine tests for 2.1.327 (inside 369.26 or a quick) | - | yes |
| 0b | 369.26 WS-16 live render check (RUNBOOK) | 0a | no (human) |
| 0c | 397 engine-fact spike in scratch: `$`-wait hold, panes fields, rule 8, A3, model usage, Svg, Link | - | yes |
| 0d | Live Desktop Code tab probe (hold 30 s, Esc, mos-face, Windows) | 0c | no (human) |
| 1 | Walled package scaffold, manifest, name, wall test, aggregator; catalog as data + renderer + json-render bundle (SC1) | 0a, 0c | yes |
| 1x | Export walled bundle + `view_compile` `handover` view (SC4) | - | yes |
| 2 | Status + tracker + look tokens + deck (SC3 first part); server `gate_list.wait_ms` + free-ask record | 1 | yes |
| 3 | Decision relay for F.0-F.9 + ask-before-web-search (SC2) | 2, 0d | yes |
| 4 | Job card + drift with cost ledger (SC5); plain options; filing tray; contribution record; station strip on 398 interface | 3 (398 for live stations) | yes |
| 5 | Handover shelf in the pane over 1x; installed layout; Windows check; close-out guards and README | 4, 1x | partly (Windows human) |
| 6 | H1 study: other scientists first, then P1, public-question mode, result recorded (SC6) | 5, D4 answered | no (human) |

## Sources

### Primary (HIGH confidence)
- `/tmp/claude-1000/bundled-skills/2.1.326/.../plugin-authoring/reference.md`, `look.md`, `types/claude-code.d.ts`: Elements, HookBudget, `$.ui.open`, `$.ui.ask`, `$.mcp.call`, `$.model.complete/classify`, `$.state`, `$.store`, `ToolCallResult`, `SvgProps`, `TextProps`, `LinkProps`, `$.tool.register`, `CLAUDE_CODE_PLUGIN_DIRS`, Desktop Code tab loading
- Scratch probes run today with `claude plugin test` on 2.1.327: 12 s plain hold released (F1); 14 s `$.mcp.call` hold kept (F2); spike 3 of 3 pass
- Repo: `ui/mindrian-workspace-mod/` (README, gate-client.ts, ids.ts), `369.26-ENGINE-RULES.md`, `369.26-VERIFICATION.md`, `380-09-SUMMARY.md`, `.claude-plugin/plugin.json`, `hooks/mos-face.json`, `lib/mcp/gate-render.cjs`, `lib/mcp/tools/gate.cjs`, `lib/mcp/answer-route.cjs`, `lib/mcp/tools/question.cjs`, `lib/mcp/tools/feed.cjs`, `lib/mcp/tools/views.cjs`, `lib/hmi/selector-dispatcher.cjs`, `lib/hmi/jtbd-state.cjs`, `commands/export.md`, `lib/wiki/editor-src/`, `package.json`, `tests/test-341-shrinkwrap-no-dev.cjs`, 395 summaries
- `/home/jsagi/dev/theo-context/docs/PWS-BOOK-PRODUCT-SYSTEM.md` sections 1 to 5

### Secondary (MEDIUM confidence)
- npm registry (`npm view`): docx 9.15.4, pdfmake 0.3.14 / 0.2.23, pdfkit 0.20.2, @json-render/core 0.23.1, zod 4.6.7, esbuild 0.28.2 (versions, licenses, repos, postinstall)

### Tertiary (LOW confidence)
- Live Desktop behavior (A1, A2, A7): no source; Wave 0 must measure.

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM - registry verified, slopcheck not run, pdfmake server bundle not run.
- Architecture: MEDIUM - hold mechanism proven in the kit only; live Desktop unverified.
- Pitfalls: HIGH - F1, F3 measured today; others from measured 369.26 and 380 records.

**Research date:** 2026-11-18
**Valid until:** 2026-11-25 (the mod API moves between Claude Code builds; re-check the types on each update)
