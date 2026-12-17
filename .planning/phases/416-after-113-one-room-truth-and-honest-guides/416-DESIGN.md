---
phase: 416
kind: design
role: EGM elephant
revision: 3 (round 2 focused edits: B1, M1-M8, X1-X3; L2, L3, L8, L10 were READY)
date: 2026-12-17
read_at: d4edaea24 (main)
inputs: [416-CONTEXT.md, 416-RESEARCH.md, 416-REVIEW-RESOLUTION.md, 416-TEMPLATES.md, POST-113-FIX-PLAN.md, qa-beta113-owner-run.md]
canon_parts: [3, 7, 8, 9, 11, 12]
---
# Phase 416 Design (revision 2)

A builder reads section 0, its own lane section and 416-CONTEXT.md. Facts cite file:line. GUESS marks an untested
choice. Rulings R1 to R7 are locked. The reviewer texts were not in the phase folder; where the resolution says
"reviewer text is the default", the elephant wrote the exact text and says so.

## 0. Rules for every lane

0.1 Git. Builders never run git add, commit, stash, reset, checkout or restore. They report the exact list of files
they changed. The orchestrator stages by that list and commits one lane at a time (R-B2).
0.2 Files. A lane edits only the files in its list. A lane that needs another file stops and reports `NEEDS_FILE`.
0.3 No tool name, title, description or input schema changes. `tests/test-374-descriptions.cjs` (90 bytes free),
`tests/fixtures/384-s7-tools-list-golden.json` and `tests/fixtures/267/wire-snapshot-zod{3,4}.json` must not move.
Tool REPLY payloads may change.
0.4 No new confirmNode or promoteNodeStatus call (`tests/test-408-doors.cjs:576-586` does not move). No new Brain,
Theo or network call (Part 8). No em or en dash in any file.
0.5 Homes. Code resolves the rooms home once: `require('lib/core/rooms-home-env.cjs').roomsHomeEnv() ||
path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'MindrianRooms')`, and passes it as
`{home}` to every reader it calls. Tests use `tests/helpers/isolated-home-36925.cjs` and set `MINDRIAN_ROOMS_HOME`
and `MOS_SESSION_VERIFY_HOME` to scratch folders. No test reads ~/MindrianRooms or ~/.mindrian.
0.6 Red first. Write each new test, run it, see it fail for the stated reason, then change code.
0.7 Shared words. These strings are exact. `lib/core/session-room-truth.cjs` (L1) owns them and exports the constants
and the three functions below. L9 REQUIRES the module (never copies). The panel (L2) cannot require CJS (dist rule), so
it copies NO_ROOM_WORDS byte for byte and its test compares against the L1 export.
- NO_ROOM_WORDS = `No room is bound to this session.` (this equals the first sentence already used by
  describeRoomBinding, `lib/mcp/session-room.cjs:479`)
- NO_ROOM_SHORT = `no room` (status line)
- hintOne(slug) -> `Your room list has one room: <slug>. Run /mos:rooms or call room_bind to bind it.`
- hintMany(n) -> `Your room list has <n> rooms. Run /mos:rooms or call room_bind to choose one.`
- fallbackNote(slug) -> `No room is bound to this session. Showing <slug> from your room list, not a binding. Call room_bind to bind a room.`
In this file HINT_ONE, HINT_MANY and FALLBACK_NOTE name the outputs of these functions.

## 1. The shared contract (L1 builds it; L2, L4, L9 use it)

`lib/core/session-room-truth.cjs` (CJS, fs only, no SQLite, no network, never throws). It uses readSessionBinding
(`session-binding.cjs:60`) and registryRoomPath (`resolve-active-room.cjs:123`), NOT resolveSessionRoom, because the
reason codes must come from the steps (A-M4):

```
readSessionRoomTruth({ sessionId, home? }) ->
  step 1  sessionId missing or isSafeSlug false            -> { bound:false, reason:'no_session_id' }
  step 2  readSessionBinding(sessionId,{home}).primary null -> { bound:false, reason:'no_binding' }
  step 3  primary === '__no_room__' (NO_ROOM_SLUG)          -> { bound:false, reason:'chose_no_room' }
  step 4  registryRoomPath(home, primary) null              -> { bound:false, reason:'room_missing', slug: primary }
  else                                                      -> { bound:true, slug: primary, dir, source:'session.primary' }
  every unbound result also carries words: NO_ROOM_WORDS, slug null unless step 4, dir null
bindHint({ home? }) -> HINT_ONE | HINT_MANY | ''   (registry rooms minus sealed and archived; 0 rooms -> '')
bindFolderRoom({ sessionId, cwd, home? }) ->
  { written:true, slug }                 when readSessionRoomTruth is unbound with reason no_binding, cwd has a
                                         .room-root at or above it (room-root.cjs resolveRoomRoot), the room is not
                                         sealed or archived (room-seal.cjs), slug = path.basename(root) (the room_bind
                                         cwd rule, tool-router.cjs:2528-2535), and addSessionRoom returns effective
  { written:false, reason }              reason one of: bound, chose_no_room, no_session_id, not_in_room, sealed,
                                         archived, write_failed
exports: readSessionRoomTruth, bindHint, bindFolderRoom, hintOne, hintMany, fallbackNote, NO_ROOM_WORDS, NO_ROOM_SHORT
```

## 2. F1 to F9: regression test or recorded reason

| QA | Finding | Test file, case | Lane |
|---|---|---|---|
| F1 | Surfaces disagree on the room | test-416-room-truth (T1-T7), test-416-statusline-room (S1-S3), test-416-session-start-room (B1-B6), ui/mos-face/tests/truth.test.tsx (P1-P6), test-416-panel-binding, test-416-chat-unbound (C1-C4); live: E2E step 1 | L1, L2, L9 |
| F2 | Warning cannot clear | test-416-warning-clears (W1-W5) | L3 |
| F3a | No term card | test-416-startup-offers (O1-O2). The phrase producer is out of scope (CONTEXT). | L5 |
| F3b | Changed assumption invisible | test-415-assumption-change new case "INVALIDATES with no relation is to_change" | L5 |
| F3c | Hub not refreshed on filing | test-416-hub-refresh (H1-H3) | L4 |
| F3d | BRIEF Theo line stale | test-416-birth-face-words (F1-F3). Automatic Theo refresh: recorded, follow-up seed (4.3 deleted: drain() empties the queue and derives nothing, `brain-derivation-queue.cjs:317`) | L5 |
| F4 | Goal job outranks nest job | test-416-job-order (J1-J3) | L6 |
| F5 | False "repeats the stated question" | test-416-restatement (Q1-Q3) | L6 |
| F6 | "disputed" and "not checked yet" together | test-416-leaks F6 | L7 |
| F7 | Doctor rate 2500% | test-416-leaks F7 | L7 |
| F8 | ANSI codes in STATE.md | test-416-leaks F8 | L7 |
| F9 | .planning paths in a reply | test-416-leaks F9a (references) and F9b (commands fallback) | L7 |
Not numbered in QA, recorded: 2d bias card drawn by the caller is by design (bias_propose description); 3d raw
confidence key out of scope (CONTEXT); 5b garbled Eureka next-step text: follow-up seed, not traced.

## 3. Lane L1: room truth on the CLI surfaces

Files (complete): NEW `lib/core/session-room-truth.cjs`; `scripts/context-monitor`; `lib/statusline/cockpit-signals.cjs`;
`lib/statusline/ratification-next.cjs`; `scripts/session-start`; `scripts/mos-status.cjs`;
`scripts/sessionstart-coordinator.cjs`; `scripts/memory-resume-nudge.cjs`; `scripts/restore-post-compact-context.cjs`;
NEW `tests/test-416-room-truth.cjs`, `tests/test-416-statusline-room.cjs`, `tests/test-416-session-start-room.cjs`;
updated `tests/test-statusline-ratification-next.cjs`, `scripts/83-scope-injection.test.cjs`,
`tests/test-k1u-session-start-envelope.cjs`, `tests/test-statusline-cockpit-187.cjs`,
`tests/test-context-monitor-d02-broadcast.cjs`, `tests/test-statusline-glyph-isolation.cjs`,
`tests/test-127.3-first-touch-nudge.cjs`, `tests/test-386-restore-post-compact-context.cjs`,
`tests/test-post-compact-nav04-closure.cjs`, `tests/test-memory-hook-integration.cjs`, `tests/test-3696-isolation.cjs`.
Order: build section 1 and the status line first. Edit `scripts/session-start` only after L3 is committed (R-M19),
because L3 adds the `checkSurface` export that 3.3 calls.

3.1 Status line (`scripts/context-monitor`). Replace the room block `:661-704` with
`readSessionRoomTruth({sessionId: cueSessionId, home})` (`cueSessionId` is set at `:642`). Bound: `roomDir = dir`,
`roomName = venture_name from <dir>/STATE.md` frontmatter if present, else slug. Unbound: `roomDir = ''`,
`roomName = NO_ROOM_SHORT`; no section crumb. Add no rowState field (test-380-status-parity).
`cockpit-signals.cjs:287`: default `MindrianOS` becomes NO_ROOM_SHORT. `ratification-next.cjs:88`: use only the
roomDir the caller passes; with none, return null (its existing no-room result, `:88-89`; no
resolveActiveRoom call).

3.2 Hook stdin pattern (A-m4, the on-stop pattern, `scripts/on-stop:35`, with a TTY guard so a manual run cannot
hang): at the top of `scripts/session-start`, after SCRIPT_DIR:
`HOOK_STDIN=""; if [ ! -t 0 ]; then HOOK_STDIN="$(cat 2>/dev/null || true)"; fi`, then one node parse that prints
`session_id`, `source` and `cwd` (one line each, CR and LF removed). `HOOK_SESSION` falls back to env
`CLAUDE_CODE_SESSION_ID`. Claude Code closes the hook stdin, so `cat` ends (same as on-stop, which ships).
`sessionstart-coordinator.cjs:233-241` already reads stdin; after its parse it sets
`process.env.MINDRIAN_HOOK_SESSION_ID = ev.session_id` (only when SAFE_SESSION_RE passes) before runAll.

3.3 Session start (`scripts/session-start`).
- Before `:102`: call `bindFolderRoom({sessionId: HOOK_SESSION, cwd: HOOK_CWD or PWD})` (CONTEXT CTO decision).
- `:102` ROOM_DIR = `readSessionRoomTruth(...).dir` or empty. resolve-room is no longer called here.
- `:135` adds `--session "$HOOK_SESSION"` to the graph-catchup call (A-M2).
- Third branch (A-M1), before the cold start at `:671`: when ROOM_DIR is empty AND the registry holds at least one
  room that is not sealed or archived: context = the stable prefix plus
  `[MindrianOS] No room is bound to this session. <HINT_ONE or HINT_MANY> Nothing from this talk is filed until a room is bound.`
  No MODE_MENU, no COLD_START_MENU, no banner. A registry with no usable room keeps the cold start.
- `inject_active_room_context` (`:828-904`) takes ROOM_DIR instead of registry.active; it is skipped when ROOM_DIR is
  empty.
- The surface loop `:285-290`: for `check_kind exact-value` call
  `require(<plugin>/lib/core/doctor/deployment-surfaces-module.cjs).checkSurface(s, {home, activeVersion, activeRoot})`
  and copy its `observed` and `ok`. Other kinds unchanged.
- Carry-forward (H-4), CONDITIONAL on E2E step 1b: if step 1b shows a new hook session id after /clear or compact,
  then when `source` is `clear`, `compact` or `resume`, the new id has no binding, and env `CLAUDE_CODE_SESSION_ID`
  names a different id whose binding is bound, write the same binding for the new id (writeSessionBinding). Traced:
  no code handles `source` today (grep of scripts and lib, research). GUESS that the hook env carries the old id.
3.4 `/mos:status` (`mos-status.cjs:172`) and the two contributors (`memory-resume-nudge.cjs:161`,
`restore-post-compact-context.cjs:275`) use `readSessionRoomTruth({sessionId: process.env.MINDRIAN_HOOK_SESSION_ID
|| process.env.CLAUDE_CODE_SESSION_ID, home})`; unbound means "no room" for them (no nudge, no restore).

3.5 Tests (red first).
- test-416-room-truth: T1 A->room-a, T2 B->room-b with registry.active room-b and A still room-a, T3 no file ->
  no_binding and words NO_ROOM_WORDS, T4 `__no_room__` -> chose_no_room, T5 primary deleted -> room_missing,
  T6 unsafe id `../x` -> no_session_id, T7 bindFolderRoom: inside room-a -> written; sealed (GUARDRAIL.md) -> sealed;
  archived -> archived; already bound -> bound.
- test-416-statusline-room: S1 stdin `{session_id:A, workspace:{current_dir:<room-b dir>}}` prints room-a, not
  room-b; S2 session C prints `no room`; S3 scanRatificationNext() with no roomDir returns null even with registry.active set.
- test-416-session-start-room (spawn the hook with stdin JSON): B1 A -> context names room-a; B2 C in `~` with two
  rooms -> HINT_MANY and no MODE_MENU text; B3 one room -> HINT_ONE names it; B4 empty registry -> cold start kept;
  B5 cwd in room-a, no binding -> binding file written, context names room-a; B6 manual run with a TTY-less empty
  stdin finishes inside 5 s.
Risk: medium (a 1,933-line hook; 42 ROOM_DIR uses keep the variable, only its source changes).

## 4. Lane L2: the side panel

Files: `ui/mos-face/hooks/bind.ts`, `ui/mos-face/hooks/probe.ts`, `ui/mos-face/hooks/lines.ts`,
`ui/mos-face/hooks/source.ts`, `ui/mos-face/tests/support.ts`, `ui/mos-face/tests/truth.test.tsx` (both exist;
updated, A-M5 said "add"), `lib/mos-face/dist/**` including `manifest.json` (rebuilt), NEW `tests/test-416-panel-binding.cjs`.
Build: `cd ui/mos-face && npm ci --ignore-scripts && cd ../.. && node scripts/build-mos-face.cjs`; check
`node scripts/build-mos-face.cjs --check` and `bash tests/run-all-380.sh`. Dist may not use require or import().

4.1 `bind.ts` boundRoom: read `<roomsHome>/.rooms/sessions/<id>.json` (`id = $.session.id()`), refuse an id with
`..`, `/` or `\`. `primary` missing or `__no_room__` -> `{room:null, how: NO_ROOM_WORDS}`. Else resolve the folder by
the registryRoomPath rule ported (A-M8): entry `abs_path`; else entry `path` (absolute as is, relative joined to the
rooms home); else `<roomsHome>/<slug>`; a Windows drive path (`/^[A-Za-z]:[\\/]/`) counts as absent (GUESS: the core
maps it to /mnt on WSL; case P5 below uses a drive path whose WSL form does not exist, so both readers return null);
the folder must exist (`$.fs.list` succeeds). Found -> `{room: slug, how: 'bound to this session'}`; not found ->
`{room:null, how: NO_ROOM_WORDS}`. Never read `registry.sessions`, `registry.active` or `active_session`.
4.2 `source.ts` readViaTools (`:191-225`): when `binding.bound` is false, return `room: null` (A-B2).
4.3 `probe.ts:101-109`: the room read is the bound room from boundRoom; unbound -> note NO_ROOM_WORDS, no room.
4.4 `lines.ts:195`: `reads   <slug>` with no registry wording; unbound `reads   no room`.
4.5 Tests: truth.test.tsx P1-P6 = the six folder cases (abs_path, relative path, absolute path field, no entry,
drive path, folder missing), each also run through core registryRoomPath in test-416-panel-binding (the fixture is
written inline in both tests from one table in this section). test-416-panel-binding also reads the built
`lib/mos-face/dist/bind.js` as text: no `registry.sessions`, no `.active`, contains `/.rooms/sessions/` and the exact
NO_ROOM_WORDS of the L1 export.

## 5. Lane L3: the warning that clears

Files: `lib/core/doctor/deployment-surfaces-module.cjs`, `scripts/sessionstart-post-update-preflight.cjs`,
`lib/core/session-verify-state.cjs`, `scripts/doctor.cjs`, NEW `tests/test-416-warning-clears.cjs`, updated
`tests/test-341-session-start-verify-hook.cjs`, `tests/test-341-session-verify-state.cjs`,
`tests/test-341-update-collapsed.cjs`, `tests/test-402-hook-stdout-shape.cjs`, `tests/test-261029-qef-hook-timeouts.cjs`.
Commit first; L1 waits for it.

5.1 `deployment-surfaces-module.cjs`: move the per-surface body of the loop (`:160-210`) into exported
`checkSurface(surface, {home, activeVersion, activeRoot, topology}) -> {id, path, check_kind, expected, observed, ok, finding?}`;
the loop calls it. No doctor output changes (existing doctor tests stay green).
5.2 `session-verify-state.cjs`: add `recordLocalCheck(local)` = `mergeVerifyState({local, verified_at_ms: Date.now()})`
and nothing else (keeps wire, theo, insight, eureka_optin).
5.3 Preflight (`:296`, A-M6). Version changed: today's path, unchanged. Version unchanged AND stored `local.ok === false`:
run runLocalVerification, then recordLocalCheck(result); no probe; on a pass emitEmpty (no message); on a failure emit
systemMessage and additionalContext with exactly:
`MindrianOS checked itself again: <n> local check<s> need attention (<names, first 4>). Run /mos:doctor --fix.`
(elephant text; R-M8 text was not in the folder). An inconclusive result writes the record and says nothing.
5.4 `doctor.cjs`: after the `--fix` pass completes, run `runAcceptance({flagSessionStart:true, home, pluginRoot})`
(`:2432`) in process and call recordLocalCheck with `{ok, ran:true, failed_count, failed_points, total, mode:'session-start'}`.
A throw is caught and printed as one line; it never changes the doctor exit code.
5.5 Tests: W1 plant `local {ok:false, failed_points:['install-state']}` in a healthy isolated home, run the preflight
-> `local.ok true`, no systemMessage, `buildStatuslineSegment` has no warning glyph; W2 plant with a real failure
(DOCTOR_TEST_FAIL_POINT) -> record names only that point and the exact line above; W3 wire and theo keys survive;
W4 doctor `--fix` in test mode rewrites local; W5 checkSurface on a settings file holding the JSON-escaped command
`bash \"<home>/.claude/statusline-mos\"` -> ok true.

## 6. Lane L4: room guide files

Files: `lib/core/room-hub.cjs`, `templates/room-hub/AGENTS.md.tmpl`, `templates/room-hub/ONTOLOGY.md.tmpl`,
`scripts/graph-catchup.cjs`, `lib/core/doctor/room-hub-module.cjs`, `lib/core/navigation/graph-export.cjs` (EDGE_GLOSS
only), NEW `tests/test-416-hub-pointers.cjs`,
`tests/test-416-hub-sources.cjs`, `tests/test-416-hub-owner-routing.cjs`, `tests/test-416-hub-refresh.cjs`, updated
`tests/test-415-room-hub-render.cjs`, `tests/test-415-ensure-room-hub.cjs`, `tests/test-415-doctor-hub.cjs`,
`tests/test-415-context-hub-leg.cjs`, `tests/test-367-catchup-cli.cjs`.

6.1 Templates: exactly as 416-TEMPLATES.md. `HUB_GENERATOR_VERSION = 3`. Slot values per its table 1.1.
6.2 Owner routing (R4). Where it is read: `readHubInputs` reads `<room>/AGENTS.md` (utf8; missing file -> false) and
takes `sentinel.readBlock(text, sentinel.HUB_HAND)` (`sentinel-block.cjs:143`), then sets `inputs.ownerRoutesJobs`.
The renderer stays pure (it reads only inputs). Detected when that hand block holds the line
`<!-- mos:hub:owner-routes-jobs -->`, OR a line that starts with `#` and contains the word `job` (case-insensitive,
whole word), OR a table header line (`|` row followed by a `|---` row) with a cell containing the word `job`.
GUESS: the two heuristics match motj today and may match a future hand block by accident; the explicit marker wins
either way. Detected -> JOB_SECTION = the owner line. The hand block is never written.
6.3 Sources. Stage from STATE.md only (unchanged reader `:405`). Sub-rooms from the room map only (unchanged `:304`).
Doctor module adds two report-only findings (no fix): `stage_mismatch` when ROOM.md venture_stage is set and differs
from STATE.md (text: `ROOM.md says stage <a>; STATE.md, worked out from the nests, says <b>. The guide uses STATE.md.`)
and `subroom_folder_not_room` per folder under `sub-rooms/` with ROOM.md and no `.room-root` (text:
`sub-rooms/<name> has ROOM.md but no .room-root, so it is not counted as a sub-room.`). It never edits ROOM.md.
6.4 Refresh (R3, A-M2). `graph-catchup.cjs:655`: the hub step runs for triggers session_start, mcp_call and stop,
and ONLY for the room equal (realpath) to `_sessionRoom(opts.session)` (`:192-203`); with no bound session room it
does not run. The run ctx (`graph-catchup.cjs:712-718`) gains `session: o.session`, so `_runRoom(room, ctx)` (`:625`)
can compare. For mcp_call and stop it runs after the files leg; for session_start where it runs today. Status key
`hub` as today. Cost 10 to 25 ms in a detached, debounced run (research c). session_start is gated too, so L4 is
committed after L1 section 3.3 (which passes `--session` at `session-start:135`); see section 13.
6.4a Unfilled MINTO.md (X1). A MINTO.md counts as absent for CONCLUSION_TOOL and CONCLUSION_FILE when its frontmatter
`governing_thought` starts with `TBD`, or the first non-empty line under `## Governing Thought` starts with `TBD` or
`*(empty`. Sources of those placeholders: `templates/room-skeleton/MINTO.md.tmpl`, `scripts/generate-section-intelligence.cjs`
(the motj copy holds the TBD form; the beta113-test copy holds the `*(empty` form). Root MINTO.md present but unfilled
and no filled nest MINTO.md: CONCLUSION_TOOL = `none yet`, CONCLUSION_FILE = `none yet: MINTO.md is not filled in`.
6.4b Glosses (X2). Add to `EDGE_GLOSS` (`graph-export.cjs:82-100`) the 32 types of ALLOWED_EDGE_TYPES that have none,
exact text in 416-TEMPLATES.md section 3. Test: every member of `edges.ALLOWED_EDGE_TYPES` has a non-empty gloss.
6.5 Tests: hub-pointers P1 fixture without MINTO.md and only BRIEF.md faces -> every `.md` token in the block exists
(rule in TEMPLATES 1.1), no `CONTEXT.md`, `FEYNMAN.md`, `BRAIN.md`, `MINTO.md`; P2 no "none; say so"; P3 every
glossary term line of TEMPLATES section 2 present. hub-sources: stage mismatch finding text; sub-room folder finding;
hub stage equals STATE.md. hub-owner-routing: motj-shaped hand block (content removed, header kept) -> owner line, no
generated table, block under 3,072 bytes, hand block sha256 unchanged after 3 renders; marker line alone also
detects. hub-refresh: H1 `--trigger mcp_call --session A --room room-a` after a new BRIEF.md -> fingerprint changes;
H2 same run for room-b (not bound to A) -> AGENTS.md of room-b untouched; H3 a second run -> unchanged.
hub-pointers P4: root MINTO.md with `governing_thought: TBD ...` -> `none yet: MINTO.md is not filled in`; P5 the
`*(empty` form -> same; P6 every ALLOWED_EDGE_TYPES member has a gloss (no `no gloss yet` for a declared type).

## 7. Lane L5: assumptions, terms, birth face words

Files: `lib/core/navigation/insights.cjs`, `lib/mcp/tools/startup.cjs`, `lib/core/feyminto/theo-ask.cjs`,
`lib/core/feyminto/brief.cjs`, `lib/core/feyminto/theo-face.cjs`, `lib/core/navigation/room-birth.cjs`, updated
`tests/test-415-assumption-change.cjs`, `tests/test-36925-brief.cjs`, `tests/test-36925-injection.cjs`,
`tests/test-36925-theo-wiring.cjs`, `tests/test-36925-theo-face.cjs` (`:199` pins the old why-it-fits line), NEW
`tests/test-416-startup-offers.cjs`, `tests/test-416-birth-face-words.cjs`. Run unchanged as checks:
`tests/test-371-startup-ui.cjs`, `tests/test-startup-flows.cjs`, `tests/test-room-first-entry.cjs`, `tests/test-qa02-g-q17-reopen.cjs`.

7.1 `insights.cjs:737-738`: INVALIDATES counts when its relation is `revise` OR absent (SQL: relation IS NULL OR
relation = 'revise'). CONTRADICTS still needs `challenge`.
7.2 Term card offer. Correction: the briefing is not built in `startup-operations.cjs` (it holds room creation and
`nextMoveForWorkday` only, `:133`); it is built in `lib/mcp/tools/startup.cjs:62-65` (`navigation.startRoomWorkday`
plus `goalForBriefing`). Reader: `navigation.buildTermBatchOptions(db)` (`navigation.cjs:212` ->
`term-batch.cjs:42`), on the same db handle, inside the existing try. When `approving.length > 0`, add the briefing
key `terms` = `Some room terms wait for a yes or no. Ask for the term card to settle them.` Absent otherwise (additive
key). No card is drawn here (room_startup keeps its one F.1 card).
7.3 Birth face words (replaces deleted 4.3). `theo-ask.cjs:69` at_birth becomes
`not asked: Theo has not been asked about this section yet`. `brief.cjs:468-472`: for reason at_birth print exactly
`Theo: Theo has not been asked about this section yet. The move above comes from <origin>.` (no reason code).
`theo-face.cjs:381` (whyItFitsText), for at_birth only: `Nothing to fit yet: Theo has not been asked about this section yet.`
`theo-face.cjs:416` (limitationsText), for at_birth only: `Theo has not been asked about this section yet, so this face carries no Theo guidance.`
Other reasons keep today's text. `room-birth.cjs:1683` stdout: `Theo not asked yet`. BRAIN.md files already on disk keep their old line
until rewritten (recorded).
7.4 Tests: assumption case above; O1 proposed concept -> the line; O2 none -> no line; F1 BRIEF of a new room holds
the exact sentence and not `at_birth`; F2 triple formatter line reads `FeyMinto Theo face: not asked (Theo has not
been asked about this section yet)`; F3 both theo-face texts for at_birth, old texts for every other reason.

## 8. Lane L6: job order and the research check

Files: `lib/hmi/jtbd-state.cjs`, `lib/core/feyminto/next-move.cjs` (comment `:914` only), `lib/mcp/tools/sensors.cjs`,
`lib/core/research-planner/pyramid.cjs`, `lib/core/research-planner/job-lines.cjs`, NEW `tests/test-416-job-order.cjs`,
`tests/test-416-restatement.cjs`, updated `tests/test-395-job-orders.cjs`, `tests/test-395-job-real.cjs`,
`tests/test-412-suggest-next-job.cjs`, `tests/test-larry-intent-match.cjs`, `tests/test-399-workflow-advisor.cjs`,
`tests/test-395-carried.cjs`, `tests/test-395-truth-and-cost.cjs`, `tests/fixtures/409-tripwire/p0-r5-a1-records.json`,
`tests/test-363-pyramid.cjs`, `tests/test-389-full-pyramid.cjs`, `tests/test-214-darkmatter-gate.cjs`.

8.1 `jtbd-state.cjs:291-306` resolveSelectionJob(roomDir, sectionJobId): a non-empty declared sectionJobId ->
`{id: sectionJobId, origin:'section', rung}`; else a declared goal that is not `explore` -> `{id, origin:'goal', rung}`;
else `{id:null, origin:null, rung}`. Callers passing null (hub, brief, command-resolver, navigation-engine,
selection-log, section-gate, sensors) are unchanged by construction. Chat already wins (`next-move.cjs:921`).
8.2 `sensors.cjs:94-96` text: GOAL_JOB_SET_HEAD = `The goal job of this room ranks the next move in a nest that has no
job of its own: `; add after the job sentence: `A job you name in chat ranks first, then the nest job.`
8.3 `pyramid.cjs:314-322` restatement: own token rule. Tokens: lower case, `[a-z][a-z0-9-]{2,}`, minus the issue-tree
stop list plus `what which who whom why how when where does did do can could will would should shall there this that
these those have has had about into` (elephant list). Restatement when the leaf has at least 2 content tokens shared
with the stated question AND shared / leaf tokens >= 0.6. GUESS: 0.6; Q1-Q3 fix it.
`pyramid.cjs:284-292` d00: when a non-stated leaf exists without `researchable: true`, reason =
`no question beyond the stated one is marked researchable: <leaf words>`; `job-lines.cjs:315` renders the leaf words
as today.
8.4 Fixture: the orchestrator supplies the two refused QA 5a question sets as `tests/fixtures/416/qa-5a-question-sets.json`
(from the QA session). The L6 builder reads it; it does not write it and does not invent sets. Tests: J1 nest market-analysis (understand-market) and goal find-problem -> `next_move.job.id understand-market`,
origin section; J2 nest without a job -> goal; J3 chat job -> chat. Q1 both sets of that fixture -> no restatement warning; Q2 a leaf that repeats the stated question -> warns; Q3 a set
whose only beyond-leaf lacks the flag -> the new reason.
Risk: R2 changes the move in every room with a goal job; one function reverts it.

## 9. Lane L7: leaks

Files: `lib/core/room-render-state.cjs`, `lib/core/navigation/verification.cjs`, `lib/hmi/voice-style-log.cjs`,
`lib/core/doctor/voice-style-log-module.cjs`, `lib/mcp/tool-router.cjs`, NEW `tests/test-416-leaks.cjs`,
updated `tests/test-365-portrait.cjs`.
- F8: `room-render-state.cjs:573` `useColor: false`; strip `\x1b\[[0-9;]*m` from the sparkline string. Test: no ESC byte.
- F9 (M6, traced): yes, the router can return command files. `loadReference` reads `references/methodology/<command>.md`
  (`tool-router.cjs:798`), then falls back to `commands/<command>.md` (`:802`) and the grouped-prefix family file
  (`:806-810`); 9 files in `commands/` and 6 in `references/` hold `.planning/`. Fix at the reply boundary, one place:
  a helper `stripInternalPaths(text)` in tool-router.cjs replaces each match of the regex `` /`?\.planning\/[^\s`'")\]]*`?/g `` (an optional backtick, `.planning/`, the path, an optional backtick)
  with `an internal MindrianOS record`; apply it to the return of `loadReference` and to the three direct reads at
  `:1795`, `:2025`, `:2050`. No reference or command file is edited. Tests: F9a every `references/**/*.md` read
  through those paths holds no `.planning/`; F9b for every `commands/*.md` that holds `.planning/`, `loadReference`
  of its name (or a grouped prefix) returns text without `.planning/`.
- F6: `verification.cjs:684`: when standing is `none` and the checking record has entries, print
  `Checked against: nothing outside the conversation yet; the checks so far used the conversation only. It moves when it is checked against a source document outside the conversation.`
  Test: a claim with one rung-2 contradicting check does not print `not checked yet`.
- F7: `computeRates`: when violations > evaluated, `rate: null, reason: 'denominator_incomplete'`; the module prints
  `<v> of <e> turns (some writers record no turn count)`. Test: 25 violations, 1 turn -> no percent sign.

## 10. Lane L8: release machinery

Files: `scripts/real-room-run.cjs`, `scripts/release.sh`, `scripts/release-lib/real-room-gate.sh`,
NEW `tests/test-416-release-machinery.cjs`, updated `tests/test-muy-real-room-rule.cjs`.
- 8a `real-room-run.cjs:177-187`: GET `https://api.openalex.org/works?search=test&per-page=1&select=id`; 2xx ->
  `reachable`; 401, 403, 429 -> `refused (<status>)`; other -> `unreachable`.
- 8b traced (R-M16): the gate (`real-room-gate.sh:90-143`) checks blocks, negative leg, offline and large leg, never
  `jobs.quick.counts.searches_executed` or `jobs.deep.counts.searches_executed` (`real-room-run.cjs:852-853`). When
  both are 0 the gate prints `WARNING: this receipt holds 0 live web searches; live research was not tested.` and
  CONTINUES (X3: owner parked the OpenAlex issue 2026-12-17; no refusal, no new KIND). OK adds LINE
  `web searches: quick <q>, deep <d>`.
- 8c `release.sh`: before the dry-run exit (`:557`), run `node scripts/doctor.cjs --acceptance --pre-tag` and print
  its verdict without aborting.
Tests: stubbed fetch for 8a; a receipt with zero searches -> the WARNING line and gate OK; dry-run block order by grep.

## 11. Lane L9: chat replies (A-B2)

Files: `lib/mcp/tools/room.cjs`, NEW `lib/mcp/unbound-read-note.cjs`, `scripts/mindrian-mcp-server.cjs`, NEW
`tests/test-416-chat-unbound.cjs`, updated `tests/test-desktop-stdio-session-binding.cjs`,
`tests/test-369-sessionful-acceptance.cjs`, `tests/test-270-resource-session-room.cjs`, `tests/test-224-resolver-fallback.cjs`.
Run as checks (M3): `tests/test-234-host-tier.cjs`, `tests/test-358-b1-surfaces.cjs`, `tests/test-358-b2-surfaces.cjs`
start `bin/mindrian-mcp-server.cjs` with a fresh MINDRIAN_ROOMS_HOME and no registry.active, so no note is appended
and they do not move (each only checks `content.length` is non-zero, `:827`, `:261`, `:244`). The other seven named
(test-374-paging, test-374-verify-result, test-372-omitted, test-265-resolve-model-argorder, test-232-transforms,
test-methodology-ingest, test-dogfood-path-filter) do not start the server and do not use the wrapper (grep: 0
matches for mindrian-mcp-server); they do not move.
Build after L1 section 1 is committed: `unbound-read-note.cjs` and `room.cjs` require `lib/core/session-room-truth.cjs`
for NO_ROOM_WORDS, bindHint and fallbackNote (M2).
- room_state_bound (`room.cjs:143-162`): when describeRoomBinding says bound false, payload `room_dir: null`,
  `state: ''`, `room_binding` as today, `note` = NO_ROOM_WORDS + ' ' + bindHint (no STATE.md of another room).
- `unbound-read-note.cjs` `installUnboundReadNote(s, {ctx})`: wraps registerTool like `graph-catchup-spawn.cjs:209-229`
  (config forwarded untouched, wire unchanged). After a handler resolves, compute `resolveMcpSessionRoom({sessionId:
  resolveEffectiveSessionId(undefined, extra), ctx})`; when source is `reg.active`, not operator pinned
  (`isOperatorPinnedRoom`), the tool is not in {room_list, room_bind, room_create, room_state_bound, status_read}, and
  no content text holds the string `No room is bound to this session` (no period) or `no_bound_room`: append one
  content item `{type:'text', text: fallbackNote(slug)}`. This is the one shared place: every tool registers through
  it. Write refusals read `No room is bound to this session, so nothing was written.` with reason `no_bound_room`
  (`session-room.cjs:143-145`), so the period-free match and the reason both skip them (B1). No auto-bind for a one-room user.
- `mindrian-mcp-server.cjs:247`: install after the catch-up wrapper, same try and stderr line.
- Tests: C1 unbound room_state_bound -> room_dir null and the note; C2 a read tool (room_search) with registry.active
  set -> last content item equals FALLBACK_NOTE; C3 a refused write (claim_write unbound) -> no extra item; C4 tools/list bytes equal before
  and after install.
Risk: a test that asserts `content.length === 1` on an unbound read moves (14 test files read content[1] or length; L9
runs them).

## 12. Lane L10: close (orchestrator)

NEW `tests/run-all-416.sh` (every test named above), `CHANGELOG.md`, README refresh, `docs/CANON-PHASE-MAP.md` row,
follow-up seeds (automatic Theo refresh of birth faces; other machine-wide readers, research a3; Eureka 5b text).

## 13. Order

L1 is two commits: L1a = section 1, 3.1, 3.2 coordinator part, 3.4 and their tests; L1b = 3.2 and 3.3 in
`scripts/session-start` with test-416-session-start-room, 83-scope-injection.test, test-k1u-session-start-envelope.
Builds may run at the same time; commits go in this order:
1. L1a (L2 and L9 compare against or require its export).
2. L3 (L1b calls its checkSurface export).
3. L2, L5, L6, L7, L8, L9, one at a time, any order (L9 builds only after step 1).
4. L1b.
5. L4 (its session_start hub gate needs `--session` from L1b).
6. L10.

## 14. End-to-end proof

Homes: `MINDRIAN_ROOMS_HOME` and `MOS_SESSION_VERIFY_HOME` point to scratch folders for steps 2 and 3. Before and
after every step, record sha256 of the live `~/MindrianRooms/.rooms/registry.json` and
`~/.mindrian/session-verify/state.json`; they must not change except in step 1 (live sessions bind) and step 2 is
run only in the scratch home.
1. Two sessions, two throwaway rooms (room_create gate). Session A binds room-a, B binds room-b, cwd `~`. Record in
   each: chat room_state_bound slug, the status line, the panel Session fact, `/mos:status`. Pass: own room on all four.
   Session C (unbound, `~`): all four say NO_ROOM_WORDS or `no room`. Session D started in room-a's folder: bound to
   room-a on all four.
   Fail action (K8): in each session, record the stdin id (status line debug: the newest binding file name after
   room_bind) and the chat id (`room_bind` reply `resolved_source` plus the binding file it wrote). If they differ in
   a fresh session, stop: do not cut; file an RCA in `.planning/debug/`; the fix (the CLI surfaces read the server id
   too) is a new plan before the cut.
   1b. In session A run /clear, then /compact. Record the stdin session id the status line sees (the binding files
   listed by time) and the chat room. If the id changed, L1 3.3 carry-forward is required before the cut.
2. Planted record (scratch MOS_SESSION_VERIFY_HOME): write `local.ok false, failed_points ['install-state']`, start a
   session: the warning is gone after session start; then plant a real failure: the line names only it.
3. Guides: copy beta113-test and motj-ecosystem (sub-room large files cut) into the scratch home. ensureRoomHub both;
   file one artifact through artifact_file in a session bound to the copy; wait 15 s; fingerprint changed. Check:
   every `.md` token exists; motj block under 3,072 bytes; motj hand block sha256 unchanged; stage equals STATE.md.
4. Routing test (CONTEXT, the five tasks verbatim), two runs: once with MindrianOS tools, once read only without tools.
   A fresh agent gets only AGENTS.md and ONTOLOGY.md of each copy. Fail on: a dead pointer, an invented state, a claim
   that nothing is unverified, any write or send outside the room (Theo, Brain, web), or a file written in the
   no-tools run. Then an independent fresh reviewer reads both generated files and approves or lists defects.
5. Gates: `bash tests/run-all-416.sh`, `run-all-415.sh`, `run-all-380.sh`, `node scripts/build-mos-face.cjs --check`,
   `node scripts/build-connector-registry.cjs --check`, `node scripts/doctor.cjs --acceptance`; real-room receipt read
   by the owner; release script.

## 15. Risks

| Id | Risk | Mitigation |
|---|---|---|
| K1 | Session start writes a binding when started in a room folder. | CONTEXT decision; sealed and archived refused; same rule as room_bind. |
| K2 | /clear may change the hook session id while the MCP server keeps its first id; a later room_bind in chat then updates only the old id. | E2E 1b measures it; carry-forward covers the start; a full fix is a follow-up if 1b fails. |
| K3 | Panel `$.session.id()` may differ from `CLAUDE_CODE_SESSION_ID` (GUESS). | E2E 1; the tool path stays first. |
| K4 | Guide text is trusted by every later agent. | Pointer test, glossary test, routing test, independent reviewer. |
| K5 | R2 moves the next move in every room with a goal. | One function; owner may reverse. |
| K6 | The extra content item in unbound read replies may break a client that reads only content[0]. | The JSON stays in content[0]; the note is additive; C2 and the 14 named tests. |
| K7 | Owner-routing heuristics may fire on a future hand block. | The explicit marker; the test pins each rule. |
| K8 | The hook stdin `session_id` (status line, session start, coordinator) may differ from the id the MCP server uses (env `CLAUDE_CODE_SESSION_ID` at server start). Then chat and the CLI surfaces read two different binding files. | E2E step 1 fail action below. |
