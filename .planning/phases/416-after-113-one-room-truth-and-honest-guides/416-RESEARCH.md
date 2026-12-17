---
phase: 416
kind: research
role: EGM elephant
date: 2026-12-17
read_at: d4edaea24 (main, beta.114 in progress)
inputs: [416-CONTEXT.md, .planning/debug/POST-113-FIX-PLAN.md, .planning/debug/qa-beta113-owner-run.md, 415-DESIGN.md]
---
# Phase 416 Research: facts with file:line

Marks: PROVEN = read or run by the elephant. GUESS = not tested. LEAD HOLDS / LEAD DOES NOT HOLD = the
fix-plan lead, checked again. Measurements ran on copies in the session scratch folder, never on a live room.

## a. Every reader of "the current room"

### a1. The four surfaces of R1
| # | Surface | File:line | Source it reads | PROVEN |
|---|---|---|---|---|
| S1 | Chat (every MCP tool) | `lib/mcp/session-room.cjs:158-204` resolveMcpSessionRoom -> `lib/core/resolve-active-room.cjs:490-546` resolveSessionRoom | leg A `.rooms/sessions/<id>.json` primary; leg A2 cwd `.room-root` only when `opts.cwd` is given (MCP does not give it); leg B `registry.active` | yes |
| S1b | "bound" contract for chat | `lib/mcp/session-room.cjs:439-483` describeRoomBinding | `bound` is true only for source `session.primary` or `room-root`; else a note "No room is bound to this session" | yes |
| S2 | Panel, tool path | `ui/mos-face/hooks/source.ts:191-225` readViaTools -> `room_state_bound` tool | the MCP server (S1) | yes |
| S2b | Panel, file fallback | `ui/mos-face/hooks/register.tsx:448-457` -> `ui/mos-face/hooks/bind.ts:11-29` boundRoom | `registry.sessions[id].room`, then `registry.active` when `active_session === id`. Never `.rooms/sessions/<id>.json`. LEAD HOLDS | yes |
| S2c | Panel, room shown ("reads") | `ui/mos-face/hooks/probe.ts:101-109`, label `ui/mos-face/hooks/lines.ts:195` | `registry.active` (machine-wide) | yes |
| S3 | Status line | `scripts/context-monitor:550` (dir = stdin cwd), `:661-674` (registry at `<cwd>/.rooms/registry.json`), `:684-690` folder-memory getCurrentRoom, `:695-704` registry active name | STATE.md `current_room` under the cwd (`lib/core/folder-memory.cjs:522-543`), then `registry.active`. stdin `session_id` is read at `:642` but only for the cue. LEAD HOLDS (lead said ~685) | yes |
| S3b | Status line default name | `lib/statusline/cockpit-signals.cjs:287` | empty room -> literal `MindrianOS` (this is the "📂 mindrianOS" seen in QA 1b) | yes |
| S3c | Status line next-move | `lib/statusline/ratification-next.cjs:88` | resolveActiveRoom (machine-wide) | yes |
| S4 | Session start | `scripts/session-start:102` ROOM_DIR = `scripts/resolve-room` (registry active first); `:828-904` inject_active_room_context (registry active); `:631` workspace registry | machine-wide registry. The hook never reads stdin `session_id`; `:1242` reads env `CLAUDE_CODE_SESSION_ID` for one block only | yes |

- `registry.sessions` has no writer in `lib/`, `scripts/` or `bin/` (grep, PROVEN). The live registry holds 19 entries,
  the newest from May. So S2b reads a dead field.
- The panel `$.session.id()` is the same id as the MCP `CLAUDE_CODE_SESSION_ID`: GUESS. QA saw
  `.rooms/sessions/c2247583.json` for session c2247583, which proves the MCP side only.
- The workspace mod (`ui/mindrian-workspace-mod/src/model/live/binding.ts:50`) reads `status_read` room_binding (S1).
  It does not ship: `.claude-plugin/plugin.json` hooks list only `hooks.json` and `mos-face.json`. Not in scope.

### a2. Panel build
- Source: `ui/mos-face/hooks/*.ts(x)`. Output: `lib/mos-face/dist/*.js` plus `manifest.json` (source hash).
- Build: `cd ui/mos-face && npm ci --ignore-scripts`, then `node scripts/build-mos-face.cjs`. Check:
  `node scripts/build-mos-face.cjs --check` (no node_modules needed). Gate: `tests/run-all-380.sh` via
  `tests/test-380-build.cjs` (`scripts/build-mos-face.cjs:14-22`). Output rules forbid `require` and `import()`
  in dist (`:30-34`), so the panel cannot load a CJS reader; it must read the binding file itself.

### a3. Other machine-wide readers (not one of the four surfaces; recorded, not in scope unless listed in the design)
`scripts/mos-status.cjs:172` (/mos:status, user-visible), `scripts/restore-post-compact-context.cjs:275`,
`scripts/memory-resume-nudge.cjs:161`, `scripts/session-verify-probe.cjs:164`, `scripts/graph-catchup.cjs:225`
(only when no --room), `lib/core/room-open.cjs:332`, `lib/core/part8-room-lexicon.cjs:326`, plus local copies in
`scripts/{jtbd-update,jtbd-command,operator-update,operator-command,hmi-compliance-poll,hmi-status-command,
brain-derivation-drain,brain-derive-command,feynman-timeline-refresh-command,dial-memory-refresh-command,
explain-decision-command,memory-lifecycle,gsd-graph-derive-sweep}.cjs`. `scripts/intent-classifier.cjs` already uses
resolveSessionRoom (RCA cross-session bleed).

## b. The session binding record
- Writer: `lib/core/session-binding.cjs:218-293` writeSessionBinding (atomic tmp + fsync + rename). Verbs:
  addSessionRoom `:299` (birth, room_bind, openRoom), unbindSessionRoom `:330`.
- Shape: `{ bound: [slug], primary: slug|null, sticky: bool, updated: ISO }` (`:11`, `:244-249`).
- Key: `resolveEffectiveSessionId` `:176-182`: explicit id, then `extra.sessionId`, then env
  `CLAUDE_CODE_SESSION_ID`, then the stdio key `stdio-<pid>-<hex>`.
- Path: `$MINDRIAN_ROOMS_HOME|$MINDRIAN_ROOMS_ROOT|~/MindrianRooms/.rooms/sessions/<id>.json` (`:33-42`).
- Existing shared readers (reuse before build): `readSessionBinding` `:60-81`; `resolveSessionRoom`
  (`resolve-active-room.cjs:490`), which adds the registry path map (`registryRoomPath` `:123`) and the opt-in
  ownership gate (`requireOwnership`, `:244-300`). Leg B falls back to `registry.active` for an unbound session;
  R1 forbids that for display.
- No cleanup: the live sessions folder holds 117 files (PROVEN, count only).

## c. ensureRoomHub: callers, cost, hook point
- Callers (6 sites, 5 modules; lead said 5, none on write: LEAD HOLDS in substance):
  `lib/core/navigation/room-birth.cjs:1760, :1782` (birth), `lib/mcp/tool-router.cjs:2508` (room_bind effective),
  `lib/core/room-open.cjs:368` (openRoom), `scripts/graph-catchup.cjs:655-663` (trigger `session_start` only),
  `lib/core/doctor/room-hub-module.cjs:215` (doctor --fix). No caller runs after artifact_file, claim_write,
  meeting, graph_write or gate_answer.
- Cost, measured on copies (`node`, MINDRIAN_ROOMS_HOME = a scratch registry):
  | Room copy | Size | Cold process, ensureRoomHub | Warm ensureRoomHub (unchanged) | readHubInputs |
  |---|---|---|---|---|
  | small (beta113-test) | 66 files, room.db 290 KB | 0.12 to 0.21 s | 11 to 24 ms | 4 to 5 ms |
  | large (motj-ecosystem, sub-room big files cut) | 11 sub-room folders, room.db 23.5 MB | 0.14 to 0.18 s | 10 to 12 ms | 6 to 19 ms |
  The cold figure is mostly module load. The write skips when the fingerprint is unchanged (`room-hub.cjs:650-731`).
- Staleness PROVEN on the copy: the live beta113-test AGENTS.md says `FEYNMAN.md` for 3 nests; a fresh render says
  `BRIEF.md` (same room, later state).
- Hook point that does not slow a write: `lib/mcp/graph-catchup-spawn.cjs` already spawns one DETACHED
  `scripts/graph-catchup.cjs --trigger mcp_call` per room after every GOVERNED tool, debounced
  (`DEFAULT_DEBOUNCE_MS = 10000`, `:35`; spawn `:142`). GOVERNED holds artifact_file, claim_write, gate_answer
  (`:76`), gate_render, graph_write, meeting, bias_propose. The CLI Stop hook also runs it (`scripts/on-stop:56`,
  `--trigger stop`). The runner gates the hub step on `session_start` only (`graph-catchup.cjs:655`). Moving the gate
  to all three triggers adds about 10 to 25 ms to a detached run and zero ms to the tool reply.
- Hub block size: the motj generated AGENTS.md block is 3,021 bytes against the cap `HUB_BLOCK_CAP_BYTES = 3072`
  (`room-hub.cjs:54`). 51 bytes free. beta113-test: 2,705 bytes. Any added row breaks the cap on motj unless rows go.

## d. How the hub picks stage, sub-rooms, read-first, and the dead pointers
- Stage: `room-hub.cjs:405` reads STATE.md `venture_stage`. STATE.md is computed (`lib/core/room-render-state.cjs:361-366`
  stage ladder, written `:588`). Every other reader of venture_stage reads STATE.md (opportunity-ops `:369`,
  brain-shape-packet `:318`, scheduled-scanner `:85`, room-chooser `:137`). ROOM.md `venture_stage` is stamped at
  birth and never recomputed (motj copy: ROOM.md `Discovery`, STATE.md `Investment`). Authority: STATE.md (computed).
- Sub-rooms: `room-hub.cjs:304-313` from `room-map.cjs` buildRoomMap kind `sub-room`. Authority rule:
  `lib/core/room-map.cjs:4-11` (the map is the single home; ROOM.md blocks are derived views). On the motj copy the
  map gives 9; disk holds 11 folders; `evz-motj` and `mosaic-motj` have ROOM.md but no `.room-root`; ROOM.md
  frontmatter lists 7 including `motj-guide-ai`, which is not on disk. Registry count 7 (QA).
- Read first: `room-hub.cjs:324-329` faceOf checks existence (BRIEF.md, then FEYNMAN.md, then CONTEXT.md). The job
  table is honest at render time.
- Dead pointers come from the FIXED template, not from faceOf: `templates/room-hub/AGENTS.md.tmpl:14` (`MINTO.md, then
  <nest>/MINTO.md`), `:16` (`<nest>/CONTEXT.md, FEYNMAN.md, BRAIN.md`), `:35` (`each <nest>/CONTEXT.md lists its own`),
  `:44`. No existence check. LEAD HOLDS.
- "none; say so": `AGENTS.md.tmpl:18, :19, :24`. LEAD HOLDS.
- Review states: `ONTOLOGY.md.tmpl:5` lists `validated`, `invalidated`, `stale` without meaning. No glossary section
  in either template. LEAD HOLDS.
- Hand block job table: the motj hand block holds its own "Find your job" table (copy of AGENTS.md hand block) and
  the generated block also renders one (`AGENTS.md.tmpl:26-29`). The template line `:46` says "Do not override the
  owner's routing below; follow it."
- No test pins the template text (grep of tests for the row strings: none). `HUB_GENERATOR_VERSION = 2` (`:53`).

## e. Session start and session verify: where the local records are written and cleared
- `~/.mindrian/install-state.json`: written by `scripts/session-start:217-330` (EARLY block). Its surface loop
  `:285-290` compares `exact-value` surfaces by substring over the whole file and ignores `path_within_file`; the
  settings file stores the command JSON-escaped, so `settings-statusline-command` is always false. LEAD HOLDS.
  The doctor's own check (`lib/core/doctor/deployment-surfaces-module.cjs:170-191`, exported `checkDeploymentSurfaces`
  `:406`) parses the dot path and passes on this machine (run, PROVEN: `healthy []`).
- `~/.mindrian-last-version`: rewritten by session-start EARLY block (`:202-213`, `:691-693`); the record field
  `last_version_file_value` keeps the PREVIOUS value by design (`:212`).
- `~/.mindrian/session-verify/state.json` `local`: written ONLY by `scripts/sessionstart-post-update-preflight.cjs:296-310`
  (mergeVerifyState), and only when `detectVersionChange` says the version changed (`:298`). The probe writes
  wire, theo and insight only (`scripts/session-verify-probe.cjs:217-254`). The doctor reads it only
  (`scripts/doctor.cjs:908`, eureka opt-in). Nothing clears `local`. LEAD HOLDS.
- Live state now (read only): `local.ok false, failed_points ["install-state"]`, while `checkInstallState` today
  returns `healthy []` (run, PROVEN). So the warning names a failure that no longer exists.
- Why it failed once: GUESS. The preflight hook (`hooks/hooks.json:16-26`) runs the session-start doctor tier before
  `session-start` (`:28-38`) rewrites install-state.json; on the first session after an update the record is one
  version old (`install-state-module.cjs:89-95` record-stale finding).
- Status line reads it: `lib/statusline/cockpit-signals.cjs:110-125` and `lib/core/session-verify-state.cjs:221-228`.
- Session binding records: session start never writes or clears `.rooms/sessions/*`.

## f. Tests and pinned files each fix moves
| Fix | Pinned file or test | Moves? |
|---|---|---|
| Any tool description or schema | `tests/test-374-descriptions.cjs:53` GROWTH_MAX 11,555 (90 bytes free); `tests/fixtures/384-s7-tools-list-golden.json`; `tests/fixtures/267/wire-snapshot-zod{3,4}.json` | No. The design changes no description, title or schema. |
| New confirm call site | `tests/test-408-doors.cjs:576-586` PINNED_CONFIRM_CALL_SITES | No. No new confirmNode or promoteNodeStatus call. |
| Status line fields | `tests/test-380-status-parity.cjs` (panel STATUS_FIELDS vs context-monitor rowState) | No, if L1 adds no rowState field (QA-F12 precedent: plain variables). |
| Panel dist | `lib/mos-face/dist/manifest.json`, `tests/test-380-build.cjs`, `tests/test-380-copy.cjs` word list | Yes: rebuild and commit dist. |
| STATE.md colour | `tests/test-363.1-compute-state.cjs`, `tests/test-k1u-session-start-envelope.cjs:375-388` | No (they do not assert colour). STATE.md files under tests/fixtures are inputs, not goldens. |
| Preflight once-per-version | `tests/test-341-session-start-verify-hook.cjs`, `tests/test-341-session-verify-state.cjs`, `tests/test-341-update-collapsed.cjs`, `tests/test-402-hook-stdout-shape.cjs`, `tests/test-261029-qef-hook-timeouts.cjs` | Yes: the re-verify rule changes "once per version". |
| Job order | `tests/test-395-job-orders.cjs`, `tests/test-395-job-real.cjs`, `tests/test-412-suggest-next-job.cjs`, `tests/test-larry-intent-match.cjs`, `tests/test-399-workflow-advisor.cjs`, `tests/test-395-carried.cjs`, `tests/test-395-truth-and-cost.cjs`, `tests/fixtures/409-tripwire/p0-r5-a1-records.json` (holds the "every nest" sentence) | Yes. |
| Restatement check | `tests/test-363-pyramid.cjs`, `tests/test-389-full-pyramid.cjs`, `tests/test-214-darkmatter-gate.cjs` | Maybe (overlap rule kept for siblings). |
| Hub template | `tests/test-415-room-hub-render.cjs`, `tests/test-415-ensure-room-hub.cjs`, `tests/test-415-context-hub-leg.cjs`, `tests/test-415-doctor-hub.cjs` | Yes (new rows); bump HUB_GENERATOR_VERSION to 3. |
| Catch-up hub step | `tests/test-367-catchup-cli.cjs` (status fields present, not exact) | Add a case. |
| Assumption reader | `tests/test-415-assumption-change.cjs` | Add a case. |
| Standing words | `tests/test-365-portrait.cjs` | Maybe. |
| Room truth | `scripts/83-scope-injection.test.cjs`, `tests/test-k1u-session-start-envelope.cjs`, `tests/test-statusline-cockpit-187.cjs`, `tests/test-context-monitor-d02-broadcast.cjs`, `tests/test-statusline-glyph-isolation.cjs` | Yes (fixtures must bind a session). |

## g. Other leads, checked again
- F3 "hub presence for Assumption to change does not use findAssumptionsToChange": LEAD DOES NOT HOLD.
  `room-hub.cjs:145-153` calls it (plan 415-15). The real cause: the reader matches INVALIDATES only with
  `relation:'revise'` (`lib/core/navigation/insights.cjs:737-738`). LEAD HOLDS for that part.
- Term card: no startup draw. `lib/mcp/startup-operations.cjs` holds no term, concept or derivation call (grep,
  PROVEN). The card exists (`lib/core/navigation/term-batch.cjs:25`, `lib/mcp/gate-render.cjs:381`). No producer
  writes concept nodes from note phrases (out of scope per 416-CONTEXT).
- BRIEF Theo line: the face is written `at_birth` (`room-birth.cjs:1676`); refresh runs from
  `scripts/brain-derivation-drain.cjs`, which only `scripts/userprompt-dispatch.cjs:57` calls (a CLI hook). Desktop
  never drains it. LEAD HOLDS.
- F4 job order: `lib/hmi/jtbd-state.cjs:297-302` goal before section. Lead line `sensors.cjs:664` is the call of
  resolveNextMove; the order is applied in `lib/core/feyminto/next-move.cjs:921-922`. Chat intent already wins at
  `:921`. Copy: `lib/mcp/tools/sensors.cjs:96` "ranks the next move in every nest". LEAD HOLDS (lines moved).
- F5: LEAD PARTLY HOLDS. The overlap rule is `lib/core/issue-tree.cjs:111-119` (2 shared tokens; the stop list has
  no question words). It is reused for the stated-question restatement in
  `lib/core/research-planner/pyramid.cjs:314-322`; the warning text is rewritten in
  `lib/core/research-planner/job-lines.cjs:315`. The d00 refusal is `pyramid.cjs:284-292`; its input
  `researchable` is `l.researchable === true` (`pyramid.cjs:372`), so a missing flag fails d00 with a reason about
  restating.
- F6: `lib/core/navigation/verification.cjs:318-322` (standing `none` label "not checked yet") rendered at `:684`
  next to the checking record `:686`. LEAD HOLDS.
- F7: `lib/hmi/voice-style-log.cjs:295-322` computeRates divides violations of any writer by the denominator rows
  of one policy; formatted in `lib/core/doctor/voice-style-log-module.cjs:89-92`. Over 100 percent is possible. LEAD HOLDS.
- F8: `lib/core/room-render-state.cjs:573` `useColor: true`. LEAD HOLDS.
- F9: `references/meeting/filing-protocol.md:8, :20` hold `.planning/` paths and are returned whole by
  `lib/mcp/tool-router.cjs:2025`. Six reference files hold `.planning/` (filing-protocol.md,
  personality/memory-and-findings.md, capability-radar/capabilities-index.md, visual/symbol-system.md,
  visual/palette.json, security/cve-db.json). Only filing-protocol.md is PROVEN to reach a reply; the others: GUESS.
- Item 8: `scripts/real-room-run.cjs:177-187` HEAD on `/works?per-page=1`, and ANY HTTP status counts as reachable
  (a 403 or 429 reads "reachable"). `scripts/release.sh:557` exits the dry run before Step 6.6 (`:895-914`), and the
  pre-flight tier (`:742`) does not hold `icm-ruling-eval-fresh` (`scripts/doctor.cjs:2168-2171`, applies_to
  pre-tag and full). LEAD HOLDS. Receipt accepting zero searches: not traced (UNVERIFIED).
- The "five tasks of the naive-agent review" (416-CONTEXT done criteria) are not in the repo or in
  ~/MindrianOS/research/2026-12-1* (grep, PROVEN absent).
