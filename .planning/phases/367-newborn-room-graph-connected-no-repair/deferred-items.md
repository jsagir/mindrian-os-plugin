# Phase 367 deferred items (out of scope, found during execution)

## D-367-01 (found in plan 367-01, 2026-11-26): a room root file loses its Artifact type

- Fact (PROVEN on a scratch room): `lazygraph-ops.cjs` `_indexArtifactBody` writes a room root file
  `root-note.md` as node `root-note` type `Artifact`, then upserts the Section node of
  `section = id.split('/')[0]`, which is the same id `root-note`. The Section upsert overwrites the
  node type, so the node reads `type = 'Section'`. Its `BELONGS_TO` edge `root-note -> root-note`
  stays.
- Effect: every room root file has no Artifact-typed node after `rebuildGraph` or `indexArtifact`.
  A doctor count of "room files without an Artifact node" (plan 367-10) and the catch-up runner
  (plan 367-05, it goes through `_indexArtifactBody`) see every root file as not indexed.
- Not fixed here: plan 367-01 does not change `rebuildGraph` or `_indexArtifactBody`. The test
  `tests/test-367-artifact-set.cjs` W1 reads the rebuild Artifact ids from the Artifact nodes plus
  the `BELONGS_TO` sources, so it does not pin this defect.
- Owner of the fix: a planner decision (367-05 or 367-10 read the id set; a `/gsd-quick` can give
  root files a non-colliding section id).

## D-367-02 (base-red, found in plan 367-01): tests/test-233-graph-heal-pipeline.cjs

- FAIL at BASE b0fb5a1ab and after plan 367-01 with the same assertion (G3 CONTROL: "the unguarded
  call ... DOES wipe the edge"). PRE-EXISTING; not touched.

## D-367-03 (found in plan 367-06): data/harness-manifest.json is stale at the phase base

- `node scripts/build-harness-manifest.cjs --check` reports STALE (the decide_engine surface
  lib/core/navigation-engine.cjs digest drifts) at b0fb5a1ab, before any 367 commit (PROVEN on a
  `git archive b0fb5a1ab` export). It makes tests/test-341-session-start-tier.cjs and
  tests/test-341-version-of-record-source-version.cjs (doctor harness-policies point) base-red.
  Not touched.

## D-367-04 (found in plan 367-06): some hook tests run session-start with the real HOME

- During the 367-06 regression run, a test ran the real scripts/session-start without an isolated
  HOME. The new runner spawn then ran once on the owner's registry active room
  (`~/MindrianRooms/riemann-claim-hats`, trigger session_start, files_indexed 0) and wrote its
  status file and cache there (mode 0600). No Artifact was written. This is the designed product
  behaviour, triggered by a test. A follow-up can set MOS_NO_GRAPH_CATCHUP=1 in such tests or
  isolate their HOME.

## D-367-05 (flake, found in plan 367-06): tests/test-36925-injection.cjs J6

- "J6 two sessions reading the same legacy room get byte-identical answers" fails about 2 of 4 runs
  at BASE dadc5fdfd (PROVEN on a `git archive` export, 3 of 3 failures are this arm) and after
  plan 367-06. PRE-EXISTING flake.

## D-367-06 (found in plan 367-08): the files leg creates tables in a legacy room.db

- Leg D18 of tests/test-367-card-ledger.cjs: a room.db with a 3-column nodes table. After one
  runner run, the nodes table is unchanged (no review_status column; the card leg never opens the
  write door), but the file now holds edges, stakeholders, their indexes and the rs_discoveries
  view. The files leg of plan 367-05 (`lazygraph.openGraph(room, {mustExist: true})`) creates them.
  PRE-EXISTING behaviour of the files leg, outside plan 367-08. D18 checks the nodes table only.

## D-367-07 (process, found in plan 367-04): never run a test list with GIT_DIR set

- A BASE run from a `git archive` export with GIT_DIR pointing at this worktree let a test run
  `git init` and `git commit -m init` in the shared repository (stray commit 363898dd0, and
  `core.worktree` written to the shared .git/config for about 5 minutes). Both were repaired (see
  367-04-SUMMARY.md deviation 3). Run BASE lists in the worktree before the edit instead.

## D-367-08 (found in plan 367-13, 2026-11-27): the harness manifest is stale on main from 400.4-14

- Fact (PROVEN): `node scripts/build-harness-manifest.cjs --check` reports the decide_engine surface
  `lib/core/navigation-engine.cjs` digest STALE at the 367-13 BASE 26e65216a. The file changed in
  1a2b08e52 and ae2abc4bf (400.4-14, 2026-11-26); `data/harness-manifest.json` last changed in
  3f32894bd (400.2-09, 2026-11-25). local main and origin/main 1331fdeca carry the same stale manifest.
  This is D-367-03 with its source named.
- Effect on 367-13: the seven prose edits change three manifest sources (larry-extended.md,
  SKILL.md, the data/harness-policies digest). The pre-commit gate refuses the commit until the
  manifest is regenerated, and a regeneration also rewrites the decide_engine digest. Plan 367-13
  Task 2 Step 2 says: when the manifest diff touches any other entry, stop and record it.
- State: the seven edits are in the working tree, unstaged and uncommitted. A copy of the diff is at
  /tmp/claude-1000/-home-jsagi/dbbb9f0f-04fe-42b8-b4cd-340d538a511f/scratchpad/367-13-task1-prose.patch.
  The AC9 test (tests/test-367-prose.cjs, committed in 52c914196) passes on that tree with --no-dist.
- Recommendation: regenerate the full manifest in the prose commit and name the decide_engine entry in
  the commit message (it records committed 400.4-14 code; it changes no behaviour). Owner decision.
