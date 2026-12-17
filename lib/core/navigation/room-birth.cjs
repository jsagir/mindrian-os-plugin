'use strict';
/*
 * Phase 155-02 -- lib/core/navigation/room-birth.cjs
 *
 * The birth-transaction keystone: birthRoom(opts) orchestrates the Q1 7-step
 * birth sequence as a single reliable operation with the SQLite transaction as
 * the one genuinely ACID block.
 *
 * Doctrine: Canon Parts 8 + 9; SEED-022 (birth transaction keystone);
 * SEED-001 partial (sub-room creation side-effects).
 *
 * Allow-list rationale:
 *   This module opens room.db via lib/core/room-db.cjs::openRoomDb (the lazy
 *   creator). openRoomDbForCaller is FORBIDDEN here (it refuses to create
 *   room.db). This module is in lib/core/navigation/ so
 *   scripts/check-substrate.cjs accepts it (regex /^lib\/core\/navigation\//).
 *
 * Q1 7-step birth sequence (from RESEARCH, the primary correction):
 *   STEP 1 -- scaffold (idempotent, unregistered)
 *     mkdir + .room-root sentinel + scaffoldRoomSkeleton + feynman-seed-writer
 *     per section + USER.md (MUST happen before confirmNode resolveByUser)
 *   STEP 2 -- SQLite transaction (the ACID block; mirrors writeBreakthrough D-20)
 *     openRoomDb -> BEGIN IMMEDIATE (bounded retry) -> writeClaimNode (venture node) -> setFocus ->
 *     drainBirthGateAnswers -> confirmNode batch -> room_created memory_event ->
 *     COMMIT. ROLLBACK on any error. Post-commit: logOperatorTransition.
 *   STEP 3 -- compute-state (writes STATE.md; NEVER authored)
 *   STEP 4 (COMMIT POINT) -- room-registry create (atomic tmp+mv; flips active
 *     pointer; the last structural step -- registry-first dangles the active
 *     pointer during the structurally-incomplete window)
 *   STEP 5 -- reconcileMemoryArtifacts (cortex + SENS-08 scalars live)
 *   STEP 6 -- migrateToRoom (drains banked opportunities + highlights; gate
 *     answers consumed in STEP 2 via drainBirthGateAnswers are safe)
 *   STEP 7 -- FeyMinto faces (369.25 plan 17): every core section's BRAIN.md is written as the Theo face "not
 *     asked: Theo has not been asked about this section yet" (brain-derivation writeNotAskedFace, synchronous) and every FEYNMAN.md is
 *     stamped with the room id (feyminto/feynman-blocks stampFaceRoomId). Nothing is enqueued here; the old STEP 7 log
 *     line claimed an enqueue while enqueueing nothing (RESEARCH Pitfall 15) and is gone.
 *
 * The scaffold-before-registry order is the primary correction from RESEARCH Q1:
 * registry-first would dangle the active pointer during the structurally-
 * incomplete window when the room has no room.db and no memory files yet.
 *
 * Canon Part 8: zero Brain egress. All writes are LOCAL to the caller's room.db
 *   and the filesystem. gateAnswers.free_text rides REJECTED_BECAUSE edges only;
 *   the reason scalar is a short string, not raw prose egress.
 * Canon Part 9: SQL is the local mind. room.db is created via openRoomDb (the
 *   lazy creator), never openRoomDbForCaller (which refuses creation).
 * Canon Part 9 v1.5 audit-node carve-out: room_created + birth_gate_answered
 *   memory_events are SYSTEM-BOOKKEEPING nodes (created_by=system,
 *   review_status=confirmed); they record what the system DID, not a venture
 *   truth-claim. The venture claim (writeClaimNode) is a TRUTH-CLAIM node that
 *   lands review_status='proposed'; confirmNode promotes it via the human byUser
 *   path. No CHOSE edge is written anywhere (CHOSE is not in ALLOWED_EDGE_TYPES;
 *   RESEARCH Pitfall 7 verified).
 *
 * Phase 369.25 RID-01/RID-02: the owner commits the identity in STEP 2 and reads it back in STEP 4b before ok:true;
 * ROOM.md, .room-root and the registry are projections of it. The seven room.* keys and the Room node are written
 * by room-identity.cjs writeRoomIdentity inside the STEP 2 transaction (no try/catch around it, so a failed identity
 * write rolls the whole birth back); STEP 4b reads them through a different door (a copy opened read-only) and
 * compares all seven values; a mismatch runs the l9o rollback and returns identity_readback_failed. A retry into a
 * pre-existing directory reuses the room_id already in its room.db (RFT-08) and a directory whose room.db names a
 * different slug or path is refused with identity_conflict before any byte is written.
 *
 * T-155-02-02 mitigation: roomDir path traversal in subprocess calls. Validate
 *   roomDir is absolute and reject paths containing '..' before execSync.
 *   Shell args are double-quoted in the execSync command.
 *
 * NO em-dashes anywhere in this file (CLAUDE.md HARD RULE).
 */

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
// Phase 383 (D-03): the one helper that runs scripts/room-registry, and the check that the machine can.
const { resolveRoomRuntime, spawnRoomRegistry, formatTried } = require('../platform.cjs');

const crypto = require('node:crypto');

const roomDbMod = require('../room-db.cjs');
const writeUnit = require('./write-unit.cjs');
const scaffold = require('../room-skeleton-scaffold.cjs');
// Phase 369.25: the one owner of a room's identity in room.db, and the repo version it is stamped with.
const roomIdentity = require('./room-identity.cjs');
const repoVersionMod = require('../repo-version.cjs');
const { isSafeSlug: _isSafeSlug } = require('../session-binding.cjs');
// Phase 353 Plan 01 Task 6: isDeclaredJob validates a birth card's job_id
// answer against the closed vocabulary before any byte is written. No cycle:
// section-registry.cjs has zero deps on navigation/ or room-birth.cjs.
const sectionRegistry = require('../section-registry.cjs');
// feynman-seed-writer is lazy-required inside birthRoom() below to avoid the
// circular dep: feynman-seed-writer -> navigation -> room-birth -> feynman-seed-writer.
// Navigation.cjs now requires room-birth.cjs (the re-export), so a top-level
// require of feynman-seed-writer here would close a require cycle that would
// leave feynman-seed-writer with an incomplete navigation export at load time.
// const feynmanSeedWriter = require('../feynman/feynman-seed-writer.cjs');

// Import navigation submodules DIRECTLY to avoid the circular dependency:
// navigation.cjs requires room-birth.cjs; room-birth.cjs requiring navigation.cjs
// back would create a circular dep where navigation exports are {} on first access.
// As an allow-listed navigation/ submodule, direct submodule imports are legal.
const memoryEvents = require('./memory-events.cjs');
const edges = require('./edges.cjs');
// Phase 162-02 (R11 / D-B): real Section nodes written into room.db at birth.
// node-insert is the NOT-NULL-safe shared upsert helper (HARD-02 chokepoint);
// it takes a caller-owned conn and never opens room.db itself, so it is legal to
// require from this allow-listed navigation/ submodule.
const { insertNode } = require('../node-insert.cjs');
const focusMod = require('./focus.cjs');
const typedClaim = require('./typed-claim.cjs');
const confirmNodeMod = require('./confirm-node.cjs');
const spineEvents = require('./spine-events.cjs');
const scratchpadOps = require('../scratchpad-ops.cjs');
// reconcile-memory-runner requires navigation.cjs; since navigation.cjs now requires
// room-birth.cjs (us), a top-level require would create a circular dep that leaves
// reconcileRunner.reconcileMemoryArtifacts undefined at load time. Lazy-require
// inside birthRoom() at the call site instead.
// const reconcileRunner = require('../memory/reconcile-memory-runner.cjs');
const userMdOps = require('../user-md-ops.cjs');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

// SECTION_NAMES is read live from lib/core/room-skeleton-scaffold.cjs (single
// source of truth there) as of Phase 275 (D-01). A re-copied literal here is
// the exact propagation-gap class Phase 273 and Phase 276 already named -- do
// not reintroduce a hand-typed mirror.
//
// Fail loud, never silent-fallback: if the scaffold's export is missing or
// empty, writeSectionNodes would become a silent no-op that leaves a room
// with zero structural anchors while birthRoom still reports success. That
// false-success shape is the exact disease Phase 276 exists to close, so this
// guard writes to stderr and still uses the scaffold's export as the sole
// source (never a re-typed literal, never an empty-array substitute).
if (!Array.isArray(scaffold.SECTION_NAMES) || scaffold.SECTION_NAMES.length === 0) {
  process.stderr.write(
    '[room-birth] FATAL: scaffold.SECTION_NAMES is missing or empty; ' +
    'birthRoom would silently write zero Section nodes.\n'
  );
}
const SECTION_NAMES = Object.freeze(scaffold.SECTION_NAMES.slice());

// ---------------------------------------------------------------------------
// T-155-02-02: Path safety guard. Rejects paths containing '..' components so
// shell arg injection via a crafted roomDir cannot escape the ROOMS_HOME tree.
// Returns null if the path is safe, or a reason string if not.
// ---------------------------------------------------------------------------
function _pathSafetyReason(p) {
  if (typeof p !== 'string' || p.length === 0) return 'empty_path';
  if (!path.isAbsolute(p)) return 'relative_path';
  const normalized = path.normalize(p);
  // Reject any path that after normalization contains a '..' segment.
  if (normalized.split(path.sep).includes('..')) return 'path_traversal';
  return null;
}

// ---------------------------------------------------------------------------
// drainBirthGateAnswers(db, roomDir, gateAnswers, ventureNodeId)
//
// Called from STEP 2 (inside the SQLite BEGIN...COMMIT block). Fills the
// Plan 01 stub in lib/core/scratchpad-ops.cjs by providing the real body here
// (the stub remains as the export; this internal helper IS the body). For
// each gateAnswers entry:
//   1. logMemoryEvent with event_type='birth_gate_answered'
//   2. writeEdge with the typed cascade edge:
//       Approve / RunMethodology -> FILED_AS_DECISION
//       Defer                    -> DEFERRED
//       Reject                   -> REJECTED_BECAUSE (reason = entry.free_text)
//       <anything else>          -> FILED_AS_DECISION (safe default)
//   NEVER write CHOSE (not in ALLOWED_EDGE_TYPES; RESEARCH Pitfall 7 verified).
//
// ventureNodeId is the claim node minted in STEP 2 (writeClaimNode result).
// Defensive: a writeEdge failure is tolerated; the logMemoryEvent result stands.
// ---------------------------------------------------------------------------
function drainBirthGateAnswers(db, roomDir, gateAnswers, ventureNodeId) {
  const answers = Array.isArray(gateAnswers) ? gateAnswers : [];
  let drained = 0;

  for (const entry of answers) {
    const gate_id = entry.gate_id || 'UNKNOWN';
    const canonical_verb = typeof entry.canonical_verb === 'string' ? entry.canonical_verb : '';
    const option_key = entry.option_key || '';

    // Log the birth_gate_answered memory_event (system-bookkeeping; Part 9 v1.5
    // audit-node carve-out: records WHAT the navigator decided at the gate;
    // created_by=system review_status=confirmed is canon-legal).
    try {
      memoryEvents.logEvent(db, 'birth_gate_answered', {
        gate_id: gate_id,
        canonical_verb: canonical_verb,
        option_key: option_key,
        created_by: 'system',
        source_path: 'birth:' + gate_id,
      });
    } catch (_e) {
      // Tolerate: a log failure never blocks the edge write.
    }

    // Write the typed cascade edge from the venture node to a stable gate anchor.
    // Target: a gate anchor node. The edges table enforces FK(source, target) ->
    // nodes(id), so we must mint a gate anchor node before writing the edge.
    // Gate anchor nodes are SYSTEM-BOOKKEEPING (Part 9 v1.5 audit-node carve-out:
    // records the gate decision, not a venture truth-claim); created_by=system
    // review_status=confirmed is canon-legal. OPEN-Q7: batch attribution of gate
    // answers; revisit for per-answer if navigator decides.
    let edgeType;
    if (canonical_verb === 'Approve' || canonical_verb === 'RunMethodology') {
      edgeType = 'FILED_AS_DECISION';
    } else if (canonical_verb === 'Defer') {
      edgeType = 'DEFERRED';
    } else if (canonical_verb === 'Reject') {
      edgeType = 'REJECTED_BECAUSE';
    } else {
      edgeType = 'FILED_AS_DECISION'; // safe default
    }

    const sourceId = ventureNodeId || ('birth_claim:nosession');
    const targetId = 'birth_gate:' + gate_id + ':' + option_key;

    // Ensure the source stub exists when ventureNodeId was not provided (FK requirement).
    // This path should not be reached in normal birthRoom execution (ventureNodeId is
    // set from writeClaimNode), but guards the standalone-call case.
    if (!ventureNodeId) {
      try {
        const nowMs2 = Date.now();
        db.prepare(
          'INSERT OR IGNORE INTO nodes (id, type, properties, source_path, created_by, ' +
          'confidence, review_status, created_at, last_seen_at) ' +
          "VALUES (?, 'birth_gate_anchor', '{}', 'birth:nosession', 'system', NULL, 'confirmed', ?, ?)"
        ).run(sourceId, nowMs2, nowMs2);
      } catch (_e) {
        // Tolerate.
      }
    }

    // Ensure the gate anchor node exists in the nodes table (FK requirement).
    // INSERT OR IGNORE so idempotent re-runs do not overwrite existing anchors.
    try {
      const nowMs = Date.now();
      const gateAnchorProps = JSON.stringify({
        gate_id: gate_id,
        option_key: option_key,
        canonical_verb: canonical_verb,
        event_type: 'birth_gate_anchor',
      });
      db.prepare(
        'INSERT OR IGNORE INTO nodes (id, type, properties, source_path, created_by, ' +
        'confidence, review_status, created_at, last_seen_at) ' +
        "VALUES (?, 'birth_gate_anchor', ?, ?, 'system', NULL, 'confirmed', ?, ?)"
      ).run(targetId, gateAnchorProps, 'birth:' + gate_id, nowMs, nowMs);
    } catch (_e) {
      // Tolerate: if the anchor insert fails, the edge write will also fail but
      // drainBirthGateAnswers will increment drained and continue.
    }

    const edgeProps = {};
    if (edgeType === 'REJECTED_BECAUSE' && typeof entry.free_text === 'string' && entry.free_text.length > 0) {
      // T-155-02-02 / Canon Part 8: only the reason scalar (short string) rides the edge.
      // The free_text is truncated to 200 chars so no raw prose egress occurs.
      edgeProps.reason = String(entry.free_text).slice(0, 200);
    }
    edgeProps.gate_id = gate_id;

    try {
      edges.writeEdge(db, {
        source_id: sourceId,
        target_id: targetId,
        edge_type: edgeType,
        properties: edgeProps,
      });
    } catch (_e) {
      // Tolerate: writeEdge failure does not block the overall drain.
    }

    drained++;
  }

  return { ok: true, drained: drained };
}

// ---------------------------------------------------------------------------
// writeSectionNodes(db, sectionSlugs) -- Phase 162-02 (R11 / D-B).
//
// Upserts one real Section node per section slug into room.db using the shared
// NOT-NULL-safe insertNode helper, then promotes review_status to 'confirmed'
// (Part 9 v1.5 audit-node carve-out: Section nodes are system-bookkeeping
// structural anchors, not truth-claims, so created_by=system review_status=
// confirmed is canon-legal). Idempotent: insertNode ON CONFLICT(id) upserts, and
// the review_status UPDATE is a no-op on an already-confirmed row.
//
// The caller owns the transaction: birthRoom calls this inside its STEP 2
// BEGIN..COMMIT; the migration calls it inside its own BEGIN..COMMIT. This helper
// NEVER opens room.db itself (it receives the caller-owned db handle), so it adds
// zero direct-open surface (Canon Part 9 chokepoint discipline).
//
// Returns the count of Section slugs written.
// ---------------------------------------------------------------------------
function writeSectionNodes(db, sectionSlugs) {
  const slugs = Array.isArray(sectionSlugs) ? sectionSlugs : [];
  let written = 0;
  for (const slug of slugs) {
    const label = String(slug).replace(/-/g, ' ').toUpperCase();
    const props = JSON.stringify({ section: slug, name: slug, label, created_by: 'system' });
    try {
      insertNode(db, slug, 'Section', props, {
        source_path: 'system:section-anchor',
        created_by: 'system',
        // R17-02: 'observation' -- system-bookkeeping structural anchor.
        epistemic_type: 'observation',
      });
      // Promote to confirmed (system-bookkeeping). On the un-migrated 3-column
      // schema there is no review_status column, so this UPDATE is tolerated.
      // Phase 194-06 Task 1: node-birth bookkeeping. A co-session cannot hold a
      // readVersion of a Section node being born at room creation, so the
      // reconcile-guard CAS token bump (last_modified_at) is intentionally OMITTED;
      // allowlisted in tests/test-194-lastmod-discipline.test.cjs.
      try {
        db.prepare("UPDATE nodes SET review_status = 'confirmed' WHERE id = ? AND type = 'Section'").run(slug);
      } catch (_e) {
        // Un-migrated schema has no review_status column; tolerate.
      }
      written += 1;
    } catch (_e) {
      // Tolerate a single-node insert failure; the rest still write.
    }
  }
  return written;
}

// ===========================================================================
// Phase 195-03 (FCM-04/05/06): born-wired sub-room birth.
//
// A born-wired birth is a PARENT sub-room birth (opts.parent set) explicitly
// requested with opts.bornWired === true. It layers five guarantees on top of
// the shipped 7-step keystone:
//   (1) a HUMAN-APPROVAL gate fires BEFORE mkdir (FCM-06); Reject -> no folder,
//       and the rejection is recorded as graph data in the PARENT room.db.
//   (2) the child->parent NESTED_WITHIN lineage edge is written INSIDE the
//       STEP-2 ACID block, so lineage is atomic with birth (FCM-05 side-effect 3).
//   (3) the full 6-file memory complement is seeded synchronously (BRAIN.md stub
//       at birth) and, when the parent .umbilical marks USER/BRAIN `parent`, the
//       child derives them from the parent (generic enums/handles only; Part 8).
//   (4) SEED-001's SIX side-effects wire atomically or the whole birth unwinds
//       via a compensating reverse-order rollback (clone of room-discard-cascade)
//       -- no half-born orphan (Part 11 R1/R2 fail-closed). Side effect six
//       (Phase 353 Plan 01, R-353-E, helper _rebuildRoomMaps) rebuilds the
//       child's room map then the parent's, LAST, inside the same FINALIZE
//       try; its rollback clause is _bornWiredRollback's own sixth,
//       best-effort step: after fs.rmSync removes the child, the PARENT map
//       is rebuilt again (a rebuild-from-disk is idempotent, so "rebuild it
//       again" is the correct compensating action, not a restored backup).
//   (5) Phase 353 Plan 01 (D-353-5): one F.8 job-declaration card, fired
//       beside the approval card (runJobGate, the runBirthGate twin).
//       hitl_shape: F.8, hitl_why: the card offers the closed job vocabulary
//       (section-registry.cjs::JOB_VOCABULARY) as a paged option set with
//       'custom' as the declared escape hatch. The declaration lives at
//       THIS module seam, not on a command's own frontmatter, because no
//       in-repo surface supplies options.jobGate at HEAD (measured:
//       options.birthGate has zero suppliers outside this file, and
//       lib/mcp/tools/room.cjs registers room_list/room_state_bound/
//       room_search with no birth tool) -- declaring F.8 on a command that
//       does not yet exist would declare a fork Canon Part 11 forbids. The
//       first command or MCP tool that supplies jobGate declares hitl_shape:
//       F.8 in its own frontmatter at that moment, not before.
//
// The non-bornWired path (top-level rooms; the Phase 169 self-heal parent birth)
// is byte-unchanged: every born-wired branch is guarded by `bornWired`.
// ===========================================================================

// runBirthGate(options, ctx) -- resolve the pre-mkdir approval decision (FCM-06).
// options.birthGate may be a function (ctx)->decision (the AskUserQuestion / F.8
// answer supplied by the command layer) OR a decision object. Absent decision =
// Reject (fail-closed: no silent promotion of a section to a sub-room).
function runBirthGate(options, ctx) {
  const g = options.birthGate;
  let decision = null;
  if (typeof g === 'function') {
    try { decision = g(ctx); } catch (_e) { decision = null; }
  } else if (g && typeof g === 'object') {
    decision = g;
  }
  if (!decision || typeof decision !== 'object') {
    return { approved: false, canonical_verb: 'Reject', free_text: 'no_gate_decision' };
  }
  const verb = typeof decision.canonical_verb === 'string' ? decision.canonical_verb : '';
  const approved = decision.approved === true || verb === 'Approve' || verb === 'RunMethodology';
  return {
    approved: approved,
    canonical_verb: approved ? (verb || 'Approve') : (verb || 'Reject'),
    free_text: typeof decision.free_text === 'string' ? decision.free_text : '',
  };
}

// runJobGate(options, ctx) -- Phase 353 Plan 01 Task 6 (D-353-5): resolve the
// ONE F.8 job-declaration card a sub-room birth fires. options.jobGate
// travels the SAME contract shape runBirthGate's options.birthGate already
// does: a function (ctx) -> answer, or a plain decision object (the Tri-Polar
// form: CLI renders the card and hands the function; Desktop/Cowork pass a
// plain object since there is no MCP sub-room birth tool at HEAD to hook).
//
// Deliberate ASYMMETRY with runBirthGate, stated here because it is the one
// place the two twins differ: an unapproved BIRTH is fail-CLOSED (a folder
// that should not exist must never be created), while an UNDECLARED JOB is
// fail-OPEN ({declared:false, job_id:'', option_key:'custom'}) because
// "undeclared" is a legal, named state with a defined resolution (D-353-5's
// parent fallback plus the doctor flag, both Plan 02) -- never a reason to
// block the birth itself.
//
// Validation happens HERE, before any byte is written (T-353-26): an absent
// gate, a throwing gate, a non-object answer, the literal 'custom', and any
// answer whose job_id fails isDeclaredJob (wrong case, out-of-vocabulary,
// non-string, oversized, '__proto__', a forged/replayed value) ALL resolve
// to the same undeclared shape. No gate-supplied string ever reaches
// frontmatter or the map unchecked.
function runJobGate(options, ctx) {
  const undeclared = { declared: false, job_id: '', option_key: 'custom' };
  const g = options.jobGate;
  let answer = null;
  if (typeof g === 'function') {
    try { answer = g(ctx); } catch (_e) { return undeclared; }
  } else if (g && typeof g === 'object') {
    answer = g;
  }
  if (!answer || typeof answer !== 'object') return undeclared;
  const jobId = answer.job_id;
  if (jobId === 'custom') return undeclared;
  if (!sectionRegistry.isDeclaredJob(jobId)) return undeclared;
  return { declared: true, job_id: jobId, option_key: jobId };
}

function _roomsHome() {
  return process.env.MINDRIAN_ROOMS_HOME || path.join(os.homedir(), 'MindrianRooms');
}

function _readRegistry(roomsHome) {
  try {
    const regPath = path.join(roomsHome, '.rooms', 'registry.json');
    if (!fs.existsSync(regPath)) return null;
    return JSON.parse(fs.readFileSync(regPath, 'utf8'));
  } catch (_e) { return null; }
}

function _registryEntry(reg, slug) {
  if (!reg) return null;
  const rooms = reg.rooms;
  if (Array.isArray(rooms)) return rooms.find((r) => r && (r.slug === slug || r.name === slug)) || null;
  if (rooms && typeof rooms === 'object') return rooms[slug] || null;
  return null;
}

// Resolve a registered room's absolute directory from the registry (parent dir
// resolution for the born-wired side-effects). Returns '' on miss.
function _resolveRoomDirFromRegistry(slug, roomsHome) {
  const entry = _registryEntry(_readRegistry(roomsHome), slug);
  if (!entry) return '';
  if (typeof entry.abs_path === 'string' && entry.abs_path.length) return entry.abs_path;
  if (typeof entry.path === 'string' && entry.path.length) {
    return path.isAbsolute(entry.path) ? entry.path : path.join(roomsHome, entry.path);
  }
  return path.join(roomsHome, slug);
}

// depth = parent depth + 1 (root is depth 0). Best-effort; defaults to 1.
function _computeDepth(roomsHome, parentSlug) {
  const entry = _registryEntry(_readRegistry(roomsHome), parentSlug);
  const pd = entry && Number(entry.depth);
  return (Number.isFinite(pd) && pd >= 0) ? pd + 1 : 1;
}

// Phase 369.25 RID-02: a registry depth read for the identity. Unlike the registry-lineage depth helper above it NEVER defaults: a parent
// whose depth is unknown yields null so the identity records the literal 'unknown'.
function _registryDepthPlusOne(roomsHome, parentSlug) {
  const entry = _registryEntry(_readRegistry(roomsHome), parentSlug);
  if (!entry || entry.depth === undefined || entry.depth === null || !/^[0-9]+$/.test(String(entry.depth))) return null;
  return String(Number(entry.depth) + 1);
}

function _isRoomSlug(v) {
  return typeof v === 'string' && v.length > 0 && _isSafeSlug(v) && !/[\\/]/.test(v);
}

// The identity depth of a child: the parent's identity depth + 1, else the parent's registry depth + 1, else
// 'unknown'. Never a default (RID-02; the defaulting helper is not used here).
function _identityDepth(parentSlug, parentRoomDir, roomsHome) {
  try {
    if (parentRoomDir && fs.existsSync(parentRoomDir)) {
      const pid = roomIdentity.readRoomIdentity(parentRoomDir, { checkRegistry: false, roomsHome: roomsHome });
      if (pid && pid.state === 'ready' && /^[0-9]+$/.test(String(pid.depth))) return String(Number(pid.depth) + 1);
    }
  } catch (_e) { /* fall through to the registry */ }
  const viaRegistry = _registryDepthPlusOne(roomsHome, parentSlug);
  return viaRegistry !== null ? viaRegistry : roomIdentity.UNKNOWN;
}

function _samePathForIdentity(a, b) {
  const x = roomIdentity.normalizeRoomPath(a);
  const y = roomIdentity.normalizeRoomPath(b);
  return process.platform === 'win32' ? x.toLowerCase() === y.toLowerCase() : x === y;
}

// Phase 369.25 RFT-08: what a pre-existing room.db already says about this folder. Returns
// { conflict:true, detail } when it names a different slug or canonical path, { room_id } when it holds a room_id for
// THIS room (reuse it), or {} when it holds nothing to reconcile (mint a new one). Writes nothing in roomDir.
function _reconcilePriorIdentity(roomDir, slug, roomsHome) {
  if (!fs.existsSync(path.join(roomDir, '.mindrian', 'room.db'))) return {};
  const prior = roomIdentity.readRoomIdentity(roomDir, { checkRegistry: false, roomsHome: roomsHome });
  const stored = prior.state === 'ready'
    ? { 'room.room_id': prior.room_id, 'room.slug': prior.slug, 'room.canonical_path': prior.canonical_path }
    : (prior.stored || {});
  const storedSlug = stored['room.slug'];
  const storedPath = stored['room.canonical_path'];
  let real = roomDir;
  try { real = fs.realpathSync(roomDir); } catch (_e) { /* keep the given path */ }
  if (typeof storedSlug === 'string' && storedSlug !== slug) {
    return { conflict: true, detail: 'room.db names slug ' + storedSlug + ' but this birth is ' + slug };
  }
  if (typeof storedPath === 'string' && !_samePathForIdentity(storedPath, real)) {
    return { conflict: true, detail: 'room.db names ' + storedPath + ' but this room is at ' + real };
  }
  const id = stored['room.room_id'];
  return (typeof id === 'string' && id.length > 0) ? { room_id: id } : {};
}

// The first of the seven identity values (or the room node) that differs between what STEP 2 committed and what the
// fresh read returned, or null when they agree. Compared as strings; the path through normalizeRoomPath.
function _identityDifference(ident, rb) {
  if (!rb || rb.state !== 'ready') return 'not_ready:' + String((rb && rb.reason) || 'unknown');
  if (rb.room_id !== ident.room_id) return 'room_id';
  if (rb.slug !== ident.slug) return 'slug';
  if (!_samePathForIdentity(rb.canonical_path, ident.canonical_path)) return 'canonical_path';
  if (String(rb.parent) !== String(ident.parent)) return 'parent';
  if (String(rb.depth) !== String(ident.depth)) return 'depth';
  if (rb.created_at !== ident.created_at) return 'created_at';
  if (rb.birth_version !== ident.birth_version) return 'birth_version';
  if (rb.room_node !== true) return 'room_node';
  return null;
}

// Phase 369.25 RID-03: regenerate the projections from the committed identity. A failed projection is reported in
// the returned object (a visible gap), never thrown and never silently skipped. Shape on full success:
// { sentinel:true, registry:true, room_md:true }; detail is added only when something did not project.
function _projectIdentity(roomDir, readback, roomsHome) {
  const out = { sentinel: false, registry: false, room_md: false };
  const detail = {};
  try {
    const pr = roomIdentity.projectRoomIdentity(roomDir, readback, { roomsHome: roomsHome });
    out.sentinel = pr.sentinel === true;
    out.registry = pr.registry === true ? true : pr.registry;
    if (pr.detail && Object.keys(pr.detail).length > 0) detail.project = pr.detail;
  } catch (e) {
    detail.project = String((e && e.message) || e).slice(0, 160);
  }
  try {
    // eslint-disable-next-line global-require
    const roomMap = require('../room-map.cjs');
    const map = roomMap.buildRoomMap(roomDir, { identity: readback });
    const w = roomMap.writeRoomMap(roomDir, map);
    const sb = roomMap.writeSelfBlocks(roomDir, map);
    out.room_md = !!(w && w.ok) && sb.errors.length === 0 && sb.written.indexOf('.') !== -1;
    if (!out.room_md) detail.room_md = { map: w && w.ok, errors: sb.errors };
  } catch (e) {
    detail.room_md = String((e && e.message) || e).slice(0, 160);
  }
  if (Object.keys(detail).length > 0) out.detail = detail;
  return out;
}

// Reverse-order compensating teardown (clone of room-discard-cascade order:
// close db handle -> remove filesystem scaffold -> purge registry key). Leaves
// NO half-born orphan (Part 11 R1/R2 fail-closed).
//
// Phase 353 Plan 01 (R-353-E): a sixth, best-effort step re-runs the PARENT
// map rebuild after the child directory is gone. Reasoning stated once here:
// a rebuild-from-disk is idempotent (D-353-2), so the compensating action for
// "the parent map was rebuilt with a child that no longer exists" is
// "rebuild it again", never "restore a backup" -- there is no backup to
// restore, and there does not need to be one. `parentRoomDir` is optional
// (the pre-353 call sites and the non-bornWired path never had a parent map
// to fix, so passing it is opt-in and its absence is a byte-identical no-op).
function _bornWiredRollback(roomDir, slug, roomsHome, dbHandle, parentSlug, parentRoomDir) {
  try { if (dbHandle) dbHandle.close(); } catch (_e) {}
  try { fs.rmSync(roomDir, { recursive: true, force: true }); } catch (_e) {}
  try { _removeRegistryKey(roomsHome, slug, parentSlug); } catch (_e) {}
  if (parentRoomDir) {
    try {
      // eslint-disable-next-line global-require
      const roomMap = require('../room-map.cjs');
      const parentMap = roomMap.buildRoomMap(parentRoomDir);
      const writeResult = roomMap.writeRoomMap(parentRoomDir, parentMap);
      if (writeResult && writeResult.ok) {
        roomMap.writeSelfBlocks(parentRoomDir, parentMap);
      }
    } catch (_e) {
      // Best-effort: the rollback itself must never throw.
    }
  }
}

// Quick 261005-l9o (ACT-04, SEED-117): STEP 4 used to TOLERATE a failed registry
// flip, so on a machine where room-registry could not run (Python 3.9 before the
// timezone fix, no python3 at all) birthRoom returned ok:true for a room the
// registry never heard of: every later switch and write-scope check saw "no such
// room". A failed registry create is now a failed birth, rolled back.
//
// What "rolled back" means depends on who made the directory. birthRoom's own
// mkdir -> the whole tree goes (the same compensating teardown the born-wired
// path already uses). A directory that EXISTED before this call may hold the
// user's files; recursively deleting it would turn a registry hiccup into data
// loss, so there only the db handle and the registry key are unwound and the
// directory is left exactly as found (reported as rolled_back:'registry_only').
function _rollbackFailedBirth(roomDir, slug, roomsHome, dbHandle, parentSlug, parentRoomDir, dirPreexisted) {
  if (!dirPreexisted) {
    _bornWiredRollback(roomDir, slug, roomsHome, dbHandle, parentSlug, parentRoomDir);
    return 'directory_removed';
  }
  try { if (dbHandle) dbHandle.close(); } catch (_e) {}
  try { _removeRegistryKey(roomsHome, slug, parentSlug); } catch (_e) {}
  return 'registry_only';
}

// The cause line of a registry-child failure: the last non-empty stderr line that
// is not the script's own "exited N; python3 is ..." note. For a Python traceback
// that is the exception line (the first line is just "Traceback ...").
function _registryCauseLine(stderrText) {
  const lines = String(stderrText || '').split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
  const informative = lines.filter((l) => !/^room-registry: exited \d+; python3? is /.test(l));
  const pick = informative.length ? informative[informative.length - 1] : (lines[lines.length - 1] || 'unknown');
  return pick.slice(0, 160);
}

// ACT-04: room readiness is "room.db opens and reads back AND the registry lists
// the slug", verified here rather than assumed from the steps above having run.
// Returns {ok:true} or {ok:false, reason, detail}.
function _verifyRoomReady(roomDir, slug, roomsHome, roomDb) {
  const dbPath = path.join(roomDir, '.mindrian', 'room.db');
  if (!fs.existsSync(dbPath)) return { ok: false, reason: 'room_db_unreadable', detail: 'room.db missing at ' + dbPath };
  let probe = null;
  try {
    // A FRESH connection: the handle STEP 2 holds proves nothing about the file.
    probe = roomDbMod.openRoomDb(roomDir);
    const row = probe.prepare('SELECT count(*) AS c FROM nodes').get();
    if (!row || typeof row.c !== 'number') return { ok: false, reason: 'room_db_unreadable', detail: 'nodes count did not read back' };
  } catch (e) {
    return { ok: false, reason: 'room_db_unreadable', detail: String((e && e.message) || e).slice(0, 160) };
  } finally {
    try { if (probe) probe.close(); } catch (_e) {}
  }
  if (!_registryEntry(_readRegistry(roomsHome), slug)) {
    return { ok: false, reason: 'registry_missing_room', detail: 'registry.json under ' + roomsHome + ' does not list ' + slug };
  }
  return { ok: true };
}

// Remove the child registry key + revert the parent's children entry (rollback).
function _removeRegistryKey(roomsHome, slug, parentSlug) {
  const regPath = path.join(roomsHome, '.rooms', 'registry.json');
  if (!fs.existsSync(regPath)) return false;
  const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  if (!reg || typeof reg.rooms !== 'object' || Array.isArray(reg.rooms)) return false;
  let changed = false;
  if (reg.rooms[slug]) { delete reg.rooms[slug]; changed = true; }
  if (reg.active === slug) { reg.active = ''; changed = true; }
  const parentEntry = parentSlug ? reg.rooms[parentSlug] : null;
  if (parentEntry && Array.isArray(parentEntry.children)) {
    const before = parentEntry.children.length;
    parentEntry.children = parentEntry.children.filter((c) => c !== slug);
    if (parentEntry.children.length !== before) changed = true;
  }
  if (changed) {
    const tmp = regPath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 8);
    fs.writeFileSync(tmp, JSON.stringify(reg, null, 2), 'utf8');
    fs.renameSync(tmp, regPath);
  }
  return true;
}

// SEED-001 side-effect 4: the child registry entry carries parent + depth + path,
// AND the parent's `children: [..., <new-slug>]` is updated. Returns true only
// when BOTH the child and parent entries exist and were patched (fail-closed).
function _patchRegistryLineage(roomsHome, slug, parentSlug, roomDir, depth) {
  const regPath = path.join(roomsHome, '.rooms', 'registry.json');
  if (!fs.existsSync(regPath)) return false;
  const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  if (!reg || typeof reg.rooms !== 'object' || Array.isArray(reg.rooms)) return false;
  const child = reg.rooms[slug];
  const parentEntry = reg.rooms[parentSlug];
  if (!child || !parentEntry) return false; // a real parent MUST be registered
  child.parent = parentSlug;
  child.depth = depth;
  let rel = roomDir;
  try { const r = path.relative(roomsHome, roomDir); if (r && !r.startsWith('..')) rel = r; } catch (_e) {}
  child.path = rel;
  if (!Array.isArray(parentEntry.children)) parentEntry.children = [];
  if (parentEntry.children.indexOf(slug) === -1) parentEntry.children.push(slug);
  const tmp = regPath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 8);
  fs.writeFileSync(tmp, JSON.stringify(reg, null, 2), 'utf8');
  fs.renameSync(tmp, regPath);
  return true;
}

// SEED-001 side-effect 2: the child STATE.md gets `parent: [[<parent>]]` in
// frontmatter + a `## Parent Room` link section in the body. Idempotent.
function _patchChildStateParent(roomDir, parentSlug) {
  const statePath = path.join(roomDir, 'STATE.md');
  let raw = '';
  try { raw = fs.readFileSync(statePath, 'utf8'); } catch (_e) { raw = ''; }
  let fm = '';
  let body = '';
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (m) { fm = m[1]; body = m[2]; } else { body = raw; }
  const parentLink = '[[' + parentSlug + ']]';
  if (!/^parent\s*:/m.test(fm)) {
    fm = (fm.length ? fm + '\n' : '') + 'parent: "' + parentLink + '"';
  } else {
    fm = fm.replace(/^parent\s*:.*$/m, 'parent: "' + parentLink + '"');
  }
  if (body.indexOf('## Parent Room') === -1) {
    body = body.replace(/\s*$/, '') + '\n\n## Parent Room\n\n- ' + parentLink + '\n';
  }
  const content = '---\n' + fm + '\n---\n' + (body.charAt(0) === '\n' ? body : '\n' + body);
  const tmp = statePath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 8);
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, statePath);
  return true;
}

// Phase 353 Plan 01 Task 6 (D-353-5): patch the declared job_id (plus
// job_source:'declared') onto the CHILD's OWN root ROOM.md, cloning
// _patchChildStateParent's atomic tmp+rename idiom above. NOT a side effect
// (see the STEP 1 call site's comment for why); a private, child-local
// scaffold patch that runs once, at birth, on the file scaffoldRoomSkeleton
// just wrote. Reads with gray-matter (never a thirteenth hand-rolled
// parseFrontmatter) and never overwrites a job_id a human -- or an earlier
// call -- already put there. Returns a boolean, never throws.
function _patchChildRoomJob(roomDir, jobId) {
  const roomMdPath = path.join(roomDir, 'ROOM.md');
  try {
    // eslint-disable-next-line global-require
    const matter = require('gray-matter');
    const raw = fs.readFileSync(roomMdPath, 'utf8');
    const parsed = matter(raw);
    const data = Object.assign({}, parsed.data);
    if (typeof data.job_id === 'string' && data.job_id.length > 0) {
      return true; // already authored; never overwrite (Canon Part 9)
    }
    data.job_id = jobId;
    data.job_source = 'declared';
    const newRaw = matter.stringify(parsed.content, data);
    const tmp = roomMdPath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 8);
    fs.writeFileSync(tmp, newRaw, 'utf8');
    fs.renameSync(tmp, roomMdPath);
    return true;
  } catch (_e) {
    return false;
  }
}

// SEED-001 side-effect 1: the parent STATE.md gets a `[[<child>]]` entry under a
// `## Sub-rooms` section (created if missing). Idempotent.
function _patchParentStateSubroom(parentRoomDir, childSlug) {
  const statePath = path.join(parentRoomDir, 'STATE.md');
  let raw = '';
  try { raw = fs.readFileSync(statePath, 'utf8'); } catch (_e) { raw = ''; }
  const childLink = '[[' + childSlug + ']]';
  if (raw.indexOf(childLink) !== -1) return true; // idempotent
  let content;
  if (raw.indexOf('## Sub-rooms') === -1) {
    const base = raw.length ? raw.replace(/\s*$/, '') : '---\nroom: ' + path.basename(parentRoomDir) + '\n---\n\n# STATE.md';
    content = base + '\n\n## Sub-rooms\n\n- ' + childLink + '\n';
  } else {
    content = raw.replace(/(##\s+Sub-rooms[^\n]*\n)/, '$1- ' + childLink + '\n');
    if (content === raw) content = raw.replace(/\s*$/, '') + '\n- ' + childLink + '\n';
  }
  const tmp = statePath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 8);
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, statePath);
  return true;
}

// SEED-001 side-effect 5: invalidate the parent room's wikilink resolver cache.
// On today's spine lib/vault/wikilink-builder.cjs is a STATELESS live-read
// builder (no persistent cache), so rewriting the parent STATE.md (side-effect 1)
// IS the effective bust -- the next render reads the updated file. We also remove
// any materialized cache artifact if one exists (defense-in-depth); absent one
// this is a no-op that succeeds (nothing stale to invalidate). Part 8: local fs.
function _invalidateParentWikilinkCache(parentRoomDir) {
  try {
    const cachePath = path.join(parentRoomDir, '.mindrian', 'wikilink-cache.json');
    if (fs.existsSync(cachePath)) fs.rmSync(cachePath, { force: true });
    return true;
  } catch (_e) { return false; }
}

// SEED-001 side-effect 6 (Phase 353 Plan 01, R-353-E): rebuild the CHILD room
// map first, then the PARENT room map, as the LAST action inside the
// FINALIZE try. lib/core/room-map.cjs is required LAZILY, inside the
// function body, so a map failure can never break module load for an
// unrelated birth path (top-level rooms never call this function at all).
// Never throws; returns a boolean the FINALIZE block folds into `allWired`
// exactly like the other five side effects.
function _rebuildRoomMaps(childRoomDir, parentRoomDir) {
  try {
    // eslint-disable-next-line global-require
    const roomMap = require('../room-map.cjs');

    const childMap = roomMap.buildRoomMap(childRoomDir);
    const childWrite = roomMap.writeRoomMap(childRoomDir, childMap);
    if (!childWrite.ok) return false;
    roomMap.writeSelfBlocks(childRoomDir, childMap);

    const parentMap = roomMap.buildRoomMap(parentRoomDir);
    const parentWrite = roomMap.writeRoomMap(parentRoomDir, parentMap);
    if (!parentWrite.ok) return false;
    roomMap.writeSelfBlocks(parentRoomDir, parentMap);

    return true;
  } catch (_e) {
    return false;
  }
}

// FCM-06 / Part 4 rejection-is-data: a REJECTED sub-room birth is graph data. We
// log a subroom_birth_rejected memory_event into the PARENT room.db (the parent
// exists; the child folder was never created). No folder, no side-effects.
function _recordBirthRejection(parentRoomDir, childSlug, parentSlug, gate) {
  if (!parentRoomDir || !fs.existsSync(parentRoomDir)) return false;
  let pdb = null;
  try {
    pdb = roomDbMod.openRoomDb(parentRoomDir);
    if (!pdb) return false;
    const res = memoryEvents.logEvent(pdb, 'subroom_birth_rejected', {
      rejected_slug: childSlug,
      parent: parentSlug,
      reason: String(gate.free_text || '').slice(0, 200),
      created_by: 'system',
      source_path: 'birth:subroom_rejected:' + childSlug,
    });
    return !!(res && res.ok);
  } catch (_e) {
    return false;
  } finally {
    if (pdb) { try { pdb.close(); } catch (_e2) {} }
  }
}

// Quick task 260917-ild (Codex F4): the BRAIN.md stub body, extracted to a
// module-scope constant using the SAME {{TOKEN}} convention
// templates/room-skeleton/*.tmpl use (lib/core/room-skeleton-scaffold.cjs's
// renderTemplate). BRAIN.md has no on-disk template file (unlike ROOM/STATE/
// MINTO/USER), so lib/core/semantic-index/scaffold-template-index.cjs sources its
// BRAIN kind FROM this exported constant instead -- additive export, no
// behaviour change: _writeBrainStub below now renders from it rather than
// hand-assembling the same string inline.
const BRAIN_STUB_TEMPLATE = '---\nkind: BRAIN\nroom: {{SLUG}}\nderived: false\n---\n\n' +
  '# BRAIN.md\n\n' +
  'Seeded at birth. Phase 90 Brain derivation overwrites this stub with the ' +
  'generic framework handles derived for this room.\n';

// Phase 363.1 D-02: the sentence room birth seeds into every section's
// FEYNMAN.md, held as a constant so the shipped-scaffold template index
// (lib/core/semantic-index/scaffold-template-index.cjs) can register it as a FEYNMAN
// template body. Before this, only feynman-seed-writer's FEYNMAN_DEFAULT_SEED
// was known, so every FEYNMAN.md a fresh room carries read as authored
// content. {{SECTION_SLUG}} is replaced by the section slug at birth; the
// rendered text is byte-identical to the string the birth loop built inline.
const FEYNMAN_BIRTH_SEED_TEMPLATE =
  'Seeded at birth -- replace with your content for the {{SECTION_SLUG}} section of your venture.';

// Write a minimal BRAIN.md stub at birth so the 6-file complement is 6/6
// synchronously (Phase 90 Brain derivation overwrites it later).
// Idempotent (only writes when absent).
function _writeBrainStub(roomDir, slug) {
  const brainPath = path.join(roomDir, 'BRAIN.md');
  if (fs.existsSync(brainPath)) return false;
  const content = BRAIN_STUB_TEMPLATE.replace(/\{\{SLUG\}\}/g, String(slug));
  try {
    const tmp = brainPath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 8);
    fs.writeFileSync(tmp, content, 'utf8');
    fs.renameSync(tmp, brainPath);
    return true;
  } catch (_e) { return false; }
}

// FCM-04: seed the child's USER/BRAIN from the parent when the parent .umbilical
// marks them `parent`. A seed-time ONE-SHOT (not a live link). Part 8: ONLY the
// generic persona enums (extractPersona) + frozen framework handles
// (extractBrainAnchors) cross the cord -- STATE/MINTO/FEYNMAN are never derived
// and no parent prose is ever written into the child files.
function _seedInheritedMemory(roomDir, parentRoomDir) {
  const result = { user_derived: false, brain_derived: false, map: null };
  if (!parentRoomDir) return result;
  let map = null;
  try {
    const resolver = require('../resolve-umbilical-target.cjs');
    map = resolver.parseUmbilicalInheritance(path.join(parentRoomDir, '.umbilical'));
  } catch (_e) { map = null; }
  if (!map) return result;
  result.map = map;

  let reconcile = null;
  try { reconcile = require('../memory/reconcile-memory-runner.cjs'); } catch (_e) { reconcile = null; }

  // USER derives the generic persona enums from the parent's USER.md.
  if (map.USER === 'parent' && reconcile && typeof reconcile.extractPersona === 'function') {
    try {
      const parentUserRaw = fs.readFileSync(path.join(parentRoomDir, 'USER.md'), 'utf8');
      const persona = reconcile.extractPersona(parentUserRaw); // { roleBlend, journeyStage }
      const data = {};
      if (persona.roleBlend) {
        data.canonical_role = persona.roleBlend;
        const rb = {};
        rb[persona.roleBlend] = 1; // single-axis generic handle, never the weight vector
        data.role_blend = rb;
      }
      if (persona.journeyStage) data.journey_stage = persona.journeyStage;
      if (Object.keys(data).length > 0) {
        userMdOps.writeUserMdAtomic(path.join(roomDir, 'USER.md'), data);
        result.user_derived = true;
      }
    } catch (_e) { /* tolerate: baseline USER.md stands */ }
  }

  // BRAIN derives the generic framework handles from the parent's BRAIN.md.
  if (map.BRAIN === 'parent' && reconcile && typeof reconcile.extractBrainAnchors === 'function') {
    try {
      const parentBrainRaw = fs.readFileSync(path.join(parentRoomDir, 'BRAIN.md'), 'utf8');
      const anchors = reconcile.extractBrainAnchors(parentBrainRaw); // [ framework names ]
      const list = anchors.length ? anchors.map((a) => '- ' + a).join('\n') : '- (none)';
      const content = '---\nkind: BRAIN\nderived: inherited\nframework_anchors: [' +
        anchors.join(', ') + ']\n---\n\n# BRAIN.md\n\n' +
        'Framework anchors inherited from the parent room (generic handles only, ' +
        'Part 8; no parent prose crosses the cord):\n\n' + list + '\n';
      const brainPath = path.join(roomDir, 'BRAIN.md');
      const tmp = brainPath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 8);
      fs.writeFileSync(tmp, content, 'utf8');
      fs.renameSync(tmp, brainPath);
      result.brain_derived = true;
    } catch (_e) { /* tolerate: baseline BRAIN stub stands */ }
  }
  return result;
}

// Verify the NESTED_WITHIN lineage edge landed in the child's room.db (the
// side-effect 3 post-write gate for the born-wired verification).
function _verifyNestedWithin(roomDir, slug, parent) {
  let db = null;
  try {
    db = roomDbMod.openRoomDb(roomDir);
    if (!db) return false;
    const row = db.prepare(
      "SELECT 1 FROM edges WHERE source = ? AND target = ? AND type = 'NESTED_WITHIN'"
    ).get('room:' + slug, 'room:' + parent);
    return !!row;
  } catch (_e) {
    return false;
  } finally {
    if (db) { try { db.close(); } catch (_e2) {} }
  }
}

// ---------------------------------------------------------------------------
// birthRoom(opts) -- the public entry point.
//
// opts: {
//   slug          string (room registry name key)
//   roomDir       string (absolute path; MUST already be inside ROOMS_HOME)
//   sessionId     string
//   ventureText   string (user-supplied venture description)
//   jtbd          string (JTBD statement)
//   blueprintFamily string ('venture' default)
//   gateAnswers   Array (B1/B2/U0 gate answers to drain)
//   approvedBy    string (B2 Approve attribution; required)
//   canonicalRole string (USER.md role; default 'navigator')
//   roleBlend     object (USER.md role_blend; default {})
//   journeyStage  string (USER.md journey_stage; default 'Ordinary World')
//   vname         string (venture name for registry; default slug)
//   vstage        string (venture stage for registry; default 'Pre-Opportunity')
//   parent        string (OPTIONAL parent room slug; Phase 169-07 additive
//                 amendment for the D-169-11 fractal joint. When non-empty it is
//                 threaded to BOTH the `.room-root` sentinel JSON (a `parent`
//                 field) AND the registry create (a `set-parent` follow-on), so a
//                 sub-room born via SEED-001 carries the operational lineage joint.
//                 DEFAULT-OMITTED: when absent the sentinel + registry are
//                 byte-unchanged from prior born-room behavior.)
// }
//
// Returns {ok:true, roomDir, slug, db_created:true} on success,
// or {ok:false, reason} on failure (never throws).
// ---------------------------------------------------------------------------
function birthRoom(opts) {
  const options = opts || {};

  // T-155-02-03: Hard guard on opts.approvedBy (gate bypass protection).
  if (!options.approvedBy) {
    return { ok: false, reason: 'no_approval', detail: 'approvedBy is required (B2 Approve gate)' };
  }

  const roomDir = options.roomDir;
  const slug = options.slug;

  // Path safety guard (T-155-02-02).
  const pathErr = _pathSafetyReason(roomDir);
  if (pathErr) {
    return { ok: false, reason: 'invalid_room_dir', detail: pathErr };
  }
  if (typeof slug !== 'string' || slug.length === 0) {
    return { ok: false, reason: 'invalid_slug' };
  }

  // Phase 383 (QA383-04, D-03, SEED-117): ask whether this machine can finish the job BEFORE the
  // first write. A birth that cannot register the room must not leave a half-made room behind.
  const runtime = resolveRoomRuntime();
  if (!runtime.ok) {
    process.stderr.write('[room-birth] environment not ready for ' + slug + ': ' + formatTried(runtime.tried) + '\n');
    return { ok: false, reason: 'environment_not_ready', plain: runtime.plain, tried: runtime.tried, roomDir: roomDir, slug: slug };
  }

  const sessionId = typeof options.sessionId === 'string' ? options.sessionId : 'nosession';
  const ventureText = typeof options.ventureText === 'string' && options.ventureText.length > 0
    ? options.ventureText : 'A new venture';
  const jtbd = typeof options.jtbd === 'string' ? options.jtbd : '';
  const blueprintFamily = typeof options.blueprintFamily === 'string' ? options.blueprintFamily : 'venture';
  // Copy the caller's gateAnswers so the born-wired Approve answer we push below
  // never mutates the caller's array.
  const gateAnswers = Array.isArray(options.gateAnswers) ? options.gateAnswers.slice() : [];
  const vname = typeof options.vname === 'string' && options.vname.length > 0
    ? options.vname : slug;
  const vstage = typeof options.vstage === 'string' && options.vstage.length > 0
    ? options.vstage : 'Pre-Opportunity';
  const canonicalRole = typeof options.canonicalRole === 'string' ? options.canonicalRole : 'navigator';
  const roleBlend = (options.roleBlend && typeof options.roleBlend === 'object') ? options.roleBlend : {};
  const journeyStage = typeof options.journeyStage === 'string' ? options.journeyStage : 'Ordinary World';
  // Phase 169-07 additive amendment: the OPTIONAL parent room slug for the
  // D-169-11 operational lineage joint. Default-omitted so the no-parent case is
  // byte-unchanged.
  const parent = (typeof options.parent === 'string' && options.parent.length > 0) ? options.parent : '';

  // --------------------------------------------------------------------------
  // Phase 195-03 born-wired setup (FCM-05/06). The born-wired path activates
  // ONLY when opts.parent is set AND opts.bornWired === true. Everything below
  // is a no-op for top-level rooms and the Phase 169 self-heal parent birth.
  // --------------------------------------------------------------------------
  const bornWired = options.bornWired === true && parent.length > 0;
  const roomsHomeForBirth = _roomsHome();
  let parentRoomDir = '';
  let bornWiredDepth = 1;
  // Phase 353 Plan 01 Task 6: default undeclared. STEP 1 reads this after
  // scaffoldRoomSkeleton returns to decide whether to patch job_id onto the
  // child ROOM.md; a top-level (non-born-wired) birth never overwrites this
  // default, so no job card fires and no job_id key ever appears for it.
  let jobDeclaration = { declared: false, job_id: '', option_key: 'custom' };
  if (bornWired) {
    parentRoomDir = (typeof options.parentRoomDir === 'string' && options.parentRoomDir.length > 0)
      ? options.parentRoomDir
      : _resolveRoomDirFromRegistry(parent, roomsHomeForBirth);
    // Fail closed BEFORE mkdir if the parent room cannot be resolved: a sub-room
    // has no home without a real registered parent (no orphan promotion).
    if (!parentRoomDir || !fs.existsSync(parentRoomDir)) {
      return { ok: false, reason: 'parent_room_not_found', detail: parent };
    }
    bornWiredDepth = _computeDepth(roomsHomeForBirth, parent);

    // FCM-06: the human-approval gate fires BEFORE fs.mkdirSync. On Reject no
    // folder is created and the rejection is recorded as graph data in the
    // parent room.db (Part 4 rejection-is-data). The approvedBy string-guard
    // above stays as the bypass hard-guard.
    const gate = runBirthGate(options, { slug: slug, parent: parent, parentRoomDir: parentRoomDir });
    if (!gate.approved) {
      const rejectionRecorded = _recordBirthRejection(parentRoomDir, slug, parent, gate);
      return {
        ok: false,
        reason: 'birth_rejected',
        rejection_recorded: rejectionRecorded,
        canonical_verb: gate.canonical_verb,
        slug: slug,
        parent: parent,
      };
    }
    // Approve is data too: push it so STEP 2 drainBirthGateAnswers files a
    // FILED_AS_DECISION edge for the sub-room birth approval.
    gateAnswers.push({
      gate_id: 'SUBROOM_BIRTH',
      canonical_verb: 'Approve',
      option_key: 'approve',
      alias_label: 'Approve sub-room ' + slug + ' under ' + parent,
      ts: Date.now(),
    });

    // Phase 353 Plan 01 Task 6 (D-353-5): the ONE F.8 job-declaration card,
    // fired right beside the approval card so a sub-room birth costs the
    // navigator exactly one card moment. runJobGate validates the answer
    // against the closed vocabulary BEFORE any byte is written (T-353-26).
    // The declared job or 'custom' rides the SAME gateAnswers array STEP 2's
    // existing drainBirthGateAnswers already drains -- no second gate path,
    // no new gate-ledger row, no fourth card-fire recording site.
    jobDeclaration = runJobGate(options, { slug: slug, parent: parent, parentRoomDir: parentRoomDir });
    gateAnswers.push({
      gate_id: 'SUBROOM_JOB',
      canonical_verb: 'Approve',
      option_key: jobDeclaration.option_key,
      alias_label: (jobDeclaration.declared ? ('Job: ' + jobDeclaration.job_id) : 'Job: undeclared (custom)') + ' for sub-room ' + slug,
      ts: Date.now(),
    });
  }

  // --------------------------------------------------------------------------
  // STEP 1: scaffold (idempotent, unregistered)
  //
  // mkdir + .room-root sentinel + scaffoldRoomSkeleton + seedSection per
  // section + USER.md (MUST happen before confirmNode resolveByUser so
  // USER.md exists when resolveByUser reads it; RESEARCH Pitfall 12).
  // --------------------------------------------------------------------------
  // Recorded BEFORE the mkdir: a failed registry flip may only delete a tree this
  // call created (see _rollbackFailedBirth).
  const dirPreexisted = fs.existsSync(roomDir);

  // Phase 369.25 RFT-08 / T-369.25-07-04: reconcile a pre-existing room.db BEFORE any byte is written. A folder whose
  // room.db names a different slug or path is refused; one that already holds this room's room_id keeps it.
  let reuseRoomId = null;
  if (dirPreexisted) {
    const prior = _reconcilePriorIdentity(roomDir, slug, roomsHomeForBirth);
    if (prior.conflict) {
      return { ok: false, reason: 'identity_conflict', detail: prior.detail, roomDir: roomDir, slug: slug };
    }
    if (prior.room_id) reuseRoomId = prior.room_id;
  }

  try {
    fs.mkdirSync(roomDir, { recursive: true });

    // Write .room-root sentinel (used by resolve-umbilical-target.cjs).
    const roomRootPath = path.join(roomDir, '.room-root');
    if (!fs.existsSync(roomRootPath)) {
      // The base sentinel shape is byte-unchanged ({room, active, born}). When
      // opts.parent is provided (Phase 169-07), append a `parent` field ONLY then
      // so the omitted case is byte-identical to prior born-room behavior. A
      // `slug` field is added when parent is set so the rollup walk's
      // _childDirForSlug (graph-derivation.cjs) can match the healed sub-room by
      // slug; the omitted case stays byte-unchanged.
      const sentinelObj = {
        room: slug,
        active: true,
        born: new Date().toISOString(),
      };
      if (parent) {
        sentinelObj.parent = parent;
        sentinelObj.slug = slug;
      }
      const sentinel = JSON.stringify(sentinelObj);
      const tmpRoot = roomRootPath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 10);
      fs.writeFileSync(tmpRoot, sentinel, 'utf8');
      fs.renameSync(tmpRoot, roomRootPath);
    }

    // scaffoldRoomSkeleton: fills the room with the canonical 8-section ICM
    // structure + STATE.md + MINTO.md + USER.md + ROOM.md identity files.
    // Idempotent: never overwrites human-authored content.
    scaffold.scaffoldRoomSkeleton(roomDir, { blueprintFamily: blueprintFamily });

    // Phase 353 Plan 01 Task 6 (D-353-5): patch the declared job_id onto the
    // CHILD's own root ROOM.md right here, immediately after scaffolding
    // writes it, and BEFORE side effect six (FINALIZE) ever builds the
    // child's map -- so the child's FIRST map build already carries job_id,
    // with no second pass. Deliberately NOT a seventh side effect: the six
    // side effects are the PARENT-facing wiring guarantees `allWired` gates,
    // while a declared job is a child-local scaffold fact, and
    // _bornWiredRollback's fs.rmSync already removes the entire child tree
    // on any unwind, so a declared job can never leave a partial child
    // behind. Only fires for a born-wired birth whose card was answered.
    if (bornWired && jobDeclaration.declared) {
      _patchChildRoomJob(roomDir, jobDeclaration.job_id);
    }

    // seedSection per section to close the 4/6 -> 6/6 memory complement gap.
    // scaffold writes ROOM.md / STATE.md / MINTO.md / USER.md; FEYNMAN.md and
    // BRAIN.md have no scaffold templates. feynman-seed-writer closes FEYNMAN.md.
    // (The per-section BRAIN.md is the FeyMinto face STEP 7 writes; brain-derivation overwrites it later.)
    // Lazy-require feynman-seed-writer here (not at file top) to avoid the
    // circular dep: feynman-seed-writer -> navigation -> room-birth -> feynman-seed-writer.
    let feynmanSeedWriter = null;
    try {
      feynmanSeedWriter = require('../feynman/feynman-seed-writer.cjs');
    } catch (_e) {
      // Best-effort: if the seed-writer cannot load, skip seeding.
    }
    if (feynmanSeedWriter && typeof feynmanSeedWriter.seedSection === 'function') {
      for (const sectionSlug of SECTION_NAMES) {
        const seedBody = FEYNMAN_BIRTH_SEED_TEMPLATE.replace(/\{\{SECTION_SLUG\}\}/g, () => sectionSlug);
        try {
          feynmanSeedWriter.seedSection(roomDir, sectionSlug, seedBody, { db: null });
        } catch (_e) {
          // Best-effort: seedSection failure never aborts birth.
        }
      }
    }

    // Write USER.md via writeUserMdAtomic (RESEARCH Pitfall 12: USER.md MUST
    // exist before confirmNode is called in STEP 2 so resolveByUser finds identity).
    // Plan 03 owns the full USER.md schema; here we write the minimum identity.
    const userMdPath = path.join(roomDir, 'USER.md');
    // Only write if not already authored (idempotent).
    try {
      userMdOps.writeUserMdAtomic(userMdPath, {
        canonical_role: canonicalRole,
        role_blend: roleBlend,
        journey_stage: journeyStage,
      });
    } catch (_e) {
      // Tolerate: if USER.md already exists with human content, preserve it.
    }

    // Phase 195-03 born-wired STEP 1 additions (sub-room births only):
    //   - BRAIN.md stub so the 6-file complement is 6/6 synchronously.
    //   - FCM-04 inheritance seed: when the parent .umbilical marks USER/BRAIN
    //     `parent`, derive the child's USER/BRAIN from the parent (generic
    //     enums/handles only; Part 8). Runs BEFORE STEP 3 compute-state (which
    //     only rewrites STATE.md, never USER/BRAIN), so the derived files stand.
    if (bornWired) {
      _writeBrainStub(roomDir, slug);
      _seedInheritedMemory(roomDir, parentRoomDir);
    }
  } catch (e) {
    if (bornWired) { _bornWiredRollback(roomDir, slug, roomsHomeForBirth, null, parent, parentRoomDir); }
    return { ok: false, reason: 'scaffold_failed', detail: String(e.message || '').slice(0, 200) };
  }

  // --------------------------------------------------------------------------
  // STEP 2: SQLite transaction (the ACID block; mirrors writeBreakthrough D-20)
  //
  // openRoomDb (the lazy creator) creates room.db if absent. openRoomDbForCaller
  // is FORBIDDEN here (it refuses creation; RESEARCH Canon note).
  // BEGIN...COMMIT with ROLLBACK on any error.
  // --------------------------------------------------------------------------
  let db;
  let ventureNodeId = null;

  // Phase 369.25 RID-01/RID-02: the identity this birth commits. Never the defaulting helper (it returns 1): a depth
  // the parent cannot give is the literal 'unknown'. created_at is the .room-root born value STEP 1 wrote.
  let ident;
  try {
    let born = '';
    try { born = JSON.parse(fs.readFileSync(path.join(roomDir, '.room-root'), 'utf8')).born; } catch (_e) { born = ''; }
    let version = roomIdentity.UNKNOWN;
    try {
      const v = repoVersionMod.readRepoVersion().version;
      if (typeof v === 'string' && v.length > 0) version = v;
    } catch (_e) { /* a worktree checkout or a missing manifest: unknown, never invented */ }
    let parentValue = roomIdentity.NO_PARENT;
    let depthValue = '0';
    if (parent.length > 0) {
      parentValue = _isRoomSlug(parent) ? parent : roomIdentity.UNKNOWN;
      const pDir = parentRoomDir || (typeof options.parentRoomDir === 'string' ? options.parentRoomDir : '')
        || _resolveRoomDirFromRegistry(parent, roomsHomeForBirth);
      depthValue = _identityDepth(parent, pDir, roomsHomeForBirth);
    }
    ident = {
      room_id: reuseRoomId || crypto.randomUUID(),
      slug: slug,
      canonical_path: fs.realpathSync(roomDir),
      parent: parentValue,
      depth: depthValue,
      created_at: (typeof born === 'string' && born.length > 0) ? born : new Date().toISOString(),
      birth_version: version,
    };
  } catch (e) {
    return { ok: false, reason: 'identity_build_failed', detail: String((e && e.message) || e).slice(0, 200) };
  }

  try {
    db = roomDbMod.openRoomDb(roomDir);
  } catch (e) {
    // Quick 261202-ijz (D2): a born-wired child that cannot open its room.db fails closed and leaves no scaffold.
    // RoomDbBusyError carries no SQLite busy text in its message, so the name is checked as well.
    if (bornWired) { _bornWiredRollback(roomDir, slug, roomsHomeForBirth, null, parent, parentRoomDir); }
    const busy = (e && e.name === 'RoomDbBusyError') || writeUnit.isBusyError(e);
    return { ok: false, reason: busy ? 'room_db_busy' : 'open_room_db_failed', detail: String((e && e.message) || '').slice(0, 200) };
  }

  try {
    // Test-only seam (never set in production, the same status as options._faultInject): lets a test hold the
    // write lock of this child room.db right after the open.
    if (typeof options._testAfterStep2Open === 'function') {
      options._testAfterStep2Open({ dbPath: path.join(roomDir, '.mindrian', 'room.db'), db: db });
    }
    // Quick 261202-ijz (D2): BEGIN IMMEDIATE with a bounded retry. A busy child room.db fails closed (below).
    writeUnit.beginImmediateWithRetry(db);

    // writeClaimNode for the venture node (knowledge_type:'heuristic'; the initial
    // framing of the venture is a heuristic claim at birth).
    const claimResult = typedClaim.writeClaimNode(db, {
      knowledge_type: 'heuristic',
      text: ventureText,
      sessionId: sessionId,
      sourceSegment: 'birth:venture:' + slug,
    });
    if (claimResult && claimResult.ok) {
      ventureNodeId = claimResult.node_id;
    }

    // setFocus on the venture node ('user' is valid; 'auto-from-upload' is NOT --
    // RESEARCH Pitfall 1). Falls back gracefully when ventureNodeId is null.
    if (ventureNodeId) {
      try {
        focusMod.setFocus(db, sessionId, ventureNodeId, 'user');
      } catch (_e) {
        // Tolerate: setFocus failure does not abort the transaction.
      }
    }

    // drainBirthGateAnswers: converts gate answers into memory_events + typed edges.
    // Called inside BEGIN...COMMIT so the gate audit trail is atomic with room birth.
    drainBirthGateAnswers(db, roomDir, gateAnswers, ventureNodeId);

    // confirmNode batch on all proposed truth-claim nodes. Resolves byUser from
    // USER.md (written in STEP 1; RESEARCH Pitfall 12 guard). Uses resolveByUser
    // after USER.md is confirmed written.
    // OPEN-Q7: batch attribution; revisit for per-claim if navigator decides.
    if (ventureNodeId) {
      const byUser = confirmNodeMod.resolveByUser(roomDir);
      try {
        confirmNodeMod.confirmNode(db, ventureNodeId, byUser, 'confirmed at birth');
      } catch (_e) {
        // Tolerate: confirmNode failure does not abort birth.
      }
    }

    // logJtbdTransition -- inside COMMIT sequence by passing the open db directly.
    // The spine-events logJtbdTransition takes a roomDir and opens its own handle;
    // to stay inside our transaction we call logMemoryEvent directly for the
    // jtbd_transitioned event (the same net effect, one handle).
    if (typeof jtbd === 'string' && jtbd.length > 0) {
      try {
        memoryEvents.logEvent(db, 'jtbd_transitioned', {
          to: jtbd,
          kind: 'set',
          sessionId: sessionId,
          created_by: 'system',
          source_path: 'birth:jtbd',
        });
      } catch (_e) {
        // Tolerate.
      }
    }

    // Phase 162-02 (R11 / D-B): write real Section nodes into room.db INSIDE the
    // birth ACID transaction so room.db is genuinely complete (Canon Part 9) and
    // the export-time Section anchors in graph-export.cjs demote to a Tier-0
    // fallback. Section nodes are SYSTEM-BOOKKEEPING structural anchors, NOT
    // truth-claim nodes (Part 9 v1.5 audit-node carve-out: created_by=system,
    // review_status=confirmed is canon-legal -- the same reasoning as focus/audit
    // nodes). One node per canonical section, idempotent via the insertNode
    // ON CONFLICT(id) upsert (re-birth never duplicates a Section id).
    writeSectionNodes(db, SECTION_NAMES);

    // room_created event: the canonical signal that birth succeeded. Emitted ONCE
    // at the end of the STEP 2 transaction. Everything in Phase 155 composes on
    // this event.
    memoryEvents.logEvent(db, 'room_created', {
      slug: slug,
      blueprint_family: blueprintFamily,
      sessionId: sessionId,
      created_by: 'system',
      source_path: 'birth:room_created',
    });

    // Phase 369.25 RID-01 (T-369.25-07-01): the seven room.* identity keys AND the Room node room:<slug> are written
    // here, for every birth, by the one owner. No try/catch: a failed identity write throws, the catch below runs
    // ROLLBACK, and nothing of this birth (venture claim, section nodes, keys) survives. This replaces the
    // born-wired-only Room-node insert whose failure used to be swallowed.
    roomIdentity.writeRoomIdentity(db, ident);
    // Optional MCP startup approval receipt is committed WITH the room identity.
    // A repeat gate_answer can read this anchor without executing birth again.
    if (typeof options.creationGateId === 'string' && options.creationGateId.length > 0) {
      const receipt = memoryEvents.logEvent(db, 'mcp_client_event_logged', {
        label: 'gate_answer', gate_id: options.creationGateId, chosen: ['approve'], verdict: 'approve',
        answered_via: options.creationAnsweredVia === 'browser_nonce' ? 'browser_nonce' : 'mcp_relayed',
        dedupe_key: 'gate_answer:' + options.creationGateId, created_by: 'system',
      });
      if (!receipt || receipt.ok !== true) throw new Error('creation_approval_receipt_failed');
    }
    // Test-only fault seam (never set in production): a throw right after the identity write, inside the transaction.
    if (options._faultInject === 'identity') {
      throw new Error('fault_inject_identity');
    }

    // Phase 195-03 (FCM-05 side-effect 3): the child->parent NESTED_WITHIN
    // lineage edge, written INSIDE this ACID block so lineage is ATOMIC with
    // birth (today the edge is written by the 169 heal path, not birthRoom). The
    // Room node for the sub-room is now inserted by writeRoomIdentity above.
    // Part 8: properties are ENUM/scalar ONLY (relation enum + parent
    // slug handle + depth scalar); never prose. bornWired only; a failed edge
    // write THROWS so the whole transaction ROLLBACKs (born WIRED or fail CLOSED).
    if (bornWired) {
      const nwRes = edges.writeEdge(db, {
        source_id: 'room:' + slug,
        target_id: 'room:' + parent,
        edge_type: 'NESTED_WITHIN',
        properties: { relation: 'nested', parent: parent, depth: bornWiredDepth },
      });
      if (!nwRes || !nwRes.ok) {
        throw new Error('nested_within_write_failed:' + (nwRes ? nwRes.reason : 'no_result'));
      }
      // Test-only fault seam: force a STEP-2 failure to exercise the ACID
      // ROLLBACK + fs cleanup path (no half-born orphan). Never set in prod.
      if (options._faultInject === 'step2') {
        throw new Error('fault_inject_step2');
      }
    }

    db.exec('COMMIT');
  } catch (e) {
    try { db.exec('ROLLBACK'); } catch (_) {}
    try { db.close(); } catch (_) {}
    // Fail-closed: a born-wired STEP-2 failure must leave NO half-born scaffold.
    if (bornWired) { _bornWiredRollback(roomDir, slug, roomsHomeForBirth, null, parent, parentRoomDir); }
    if (writeUnit.isBusyError(e)) {
      const busyResult = { ok: false, reason: 'room_db_busy', detail: String(e.message || '').slice(0, 200) };
      if (typeof e.attempts === 'number') busyResult.attempts = e.attempts;
      return busyResult;
    }
    return { ok: false, reason: 'birth_transaction_failed', detail: String(e.message || '').slice(0, 200) };
  }

  // STEP 2 post-commit: logOperatorTransition safe now that room.db exists.
  try {
    spineEvents.logOperatorTransition(roomDir, {
      to: 'BUILD_ROOM',
      write_transition_edge: true,
      sessionId: sessionId,
    });
  } catch (_e) {
    // Tolerate: post-commit transition failure does not abort birth.
  }

  // --------------------------------------------------------------------------
  // STEP 3: compute-state (writes STATE.md; STATE.md is NEVER authored;
  // RESEARCH Section 3 note).
  //
  // The argv boundary preserves names and paths literally, including shell
  // metacharacters. Only reach here when the path is safe.
  // --------------------------------------------------------------------------
  try {
    const computeStateScript = path.join(REPO_ROOT, 'scripts', 'compute-state');
    execFileSync(process.execPath, [computeStateScript, roomDir],
      { stdio: 'pipe', cwd: REPO_ROOT, windowsHide: true });
  } catch (_e) {
    // Tolerate: compute-state failure does not abort birth (STATE.md may be
    // missing until the next session-start, which calls compute-state again).
  }

  // --------------------------------------------------------------------------
  // STEP 4 (COMMIT POINT): room-registry create.
  //
  // The atomic tmp+mv registry flip is the LAST structural step. Registry-first
  // would dangle the active pointer during the structurally-incomplete window.
  // --------------------------------------------------------------------------
  // 369.25 RFT-03: what the session bind below actually did; reported on the result.
  let sessionBound = 'not_applicable';
  let bindingReason = null;
  try {
    // Determine ROOMS_HOME from the environment (the same source room-registry uses).
    const roomsHome = process.env.MINDRIAN_ROOMS_HOME || path.join(require('node:os').homedir(), 'MindrianRooms');

    // The registry receives literal argv and validates its own inputs.
    // No first-time-user display name is interpolated into a shell.
    // Phase 383 (D-03): spawnRoomRegistry resolves a real bash and Python; a failure becomes an Error
    // that carries stderr and status, so the catch block below runs unchanged.
    const created = spawnRoomRegistry([roomsHome, 'create', slug, roomDir, vname, vstage],
      {
        roomsHome: roomsHome, cwd: REPO_ROOT, timeout: 60000,
        // QA-02 Q-20: the interactive session that births the room owns reg.active.
        ownerSessionId: (typeof sessionId === 'string' && sessionId.length > 0 && sessionId !== 'nosession') ? sessionId : undefined,
      });
    if (!created.ok) {
      const err = new Error(created.stderr || created.reason || 'registry create failed');
      err.stderr = created.stderr;
      err.status = created.status;
      throw err;
    }

    // Phase 169-07 additive amendment: thread opts.parent into the registry as a
    // `parent` field via the existing `update <slug> parent <parent-slug>` verb
    // (Part 7 reuse -- no new registry verb invented). Only runs when parent is
    // provided; the omitted case leaves the registry create byte-unchanged.
    if (parent) {
      const linked = spawnRoomRegistry([roomsHome, 'update', slug, 'parent', parent],
        { roomsHome: roomsHome, cwd: REPO_ROOT, timeout: 60000 });
      if (!linked.ok) {
        const err = new Error(linked.stderr || linked.reason || 'registry update parent failed');
        err.stderr = linked.stderr;
        err.status = linked.status;
        throw err;
      }
    }

    // ------------------------------------------------------------------------
    // Bind the new room into THIS session's write scope (todo slug
    // 2026-06-28-birthroom-active-room-reverts-next-turn).
    //
    // The registry `active` flip above is only ONE of the two write authorities.
    // Phase 194 (PSB) made the per-session bound SET in session-binding.cjs the
    // PRIMARY write authority that scripts/write-scope-check.cjs consults
    // (readSessionBinding -> isRoomInWriteScope). Without ALSO adding the newborn
    // room to this session's bound SET, that set-membership guard BLOCKS every
    // write to the just-created room (the binding still lists only the prior
    // room), so the navigator cannot write into the room birthRoom just made
    // active. Reuse the shipped session-binding writer (Canon Part 7; no new
    // binding writer) and keep the write LOCAL (Canon Part 8; zero Brain egress).
    //
    // Design (navigator-locked): ADD the new slug to the bound SET and make
    // it PRIMARY -- do NOT replace the set (a session may legitimately span
    // rooms). 369.25 RID-10: this is now the same verb room_bind and openRoom use,
    // session-binding.addSessionRoom, which reads the binding back; the result is
    // REPORTED (session_bound, binding_reason) and a failure still never blocks birth.
    // Gate on a REAL interactive session (sessionId present and not the
    // 'nosession' sentinel), which naturally excludes the graph-self-heal /
    // migration / backfill callers that birth rooms with no session. This runs
    // only after the registry create above SUCCEEDED (an execSync throw jumps to
    // the catch below and skips this). Fire-and-forget: readSessionBinding /
    // writeSessionBinding never throw, and the whole block is wrapped so a
    // binding hiccup can NEVER block birth (Larry-never-blocks).
    if (typeof sessionId === 'string' && sessionId.length > 0 && sessionId !== 'nosession') {
      try {
        const sb = require('../session-binding.cjs');
        const bind = sb.addSessionRoom(sessionId, slug, { home: roomsHome });
        sessionBound = bind.ok === true && bind.effective === true;
        if (!sessionBound) bindingReason = bind.reason || 'binding_not_effective';
      } catch (_eBind) {
        // A session-binding failure never blocks birth; it is reported, not hidden.
        sessionBound = false;
        bindingReason = 'binding_write_failed';
      }
    } else {
      // Brief section 4: a non-interactive birth (migration, repair, heal) has no session binding
      // requirement; record that as not applicable, not failed or silently absent.
      sessionBound = 'not_applicable';
    }
  } catch (_e) {
    // RCA test-birth-registry-leak: the registry writer's structural guard refused
    // (scripts/room-registry exit 3, token REGISTRY_GUARD_REFUSED): a room under the
    // OS temp dir was about to be registered in a registry that is NOT under it, so
    // a throwaway fixture would have become the navigator's machine-wide active room.
    // Fail CLOSED with an honest refusal, never a false success. The scaffold above
    // lives in the temp dir, so there is nothing durable to roll back.
    const guardStderr = (_e && _e.stderr) ? String(_e.stderr) : '';
    if (_e && (_e.status === 3 || /REGISTRY_GUARD_REFUSED/.test(guardStderr))) {
      process.stderr.write('[room-birth] registry write REFUSED for ' + slug + ': ' + guardStderr.trim() + '\n');
      return { ok: false, reason: 'registry_guard_refused', plain: require('../room-open.cjs').PLAIN_CREATE_FAILED, detail: guardStderr.trim(), roomDir: roomDir, slug: slug };
    }
    // Quick 261005-l9o (ACT-04, SEED-117): a failed registry flip is NOT tolerated.
    // It used to be ("the user can re-run /mos:register"), which made birthRoom
    // report ok:true for a room the registry never listed. Fail closed: unwind,
    // and return the child's own words so the caller can report them verbatim.
    const regStderr = guardStderr || String((_e && _e.message) || '');
    let tail = regStderr;
    let python = '';
    try {
      const ro = require('../room-open.cjs');
      tail = ro.stderrTail(regStderr);
      python = ro.pythonVersion(process.env);
    } catch (_eTail) { tail = regStderr.slice(-400); }
    const rolledBack = _rollbackFailedBirth(roomDir, slug, roomsHomeForBirth, db, parent, parentRoomDir, dirPreexisted);
    process.stderr.write('[room-birth] registry create FAILED for ' + slug + ' (' + rolledBack + '): ' + _registryCauseLine(regStderr) + '\n');
    let plain = '';
    try {
      const roPlain = require('../room-open.cjs');
      plain = rolledBack === 'registry_only' ? roPlain.PLAIN_CREATE_FAILED_KEPT_FOLDER : roPlain.PLAIN_CREATE_FAILED;
    } catch (_ePlain) { plain = ''; }
    return {
      ok: false,
      reason: 'registry_create_failed:' + _registryCauseLine(regStderr),
      plain: plain,
      stderr: tail,
      python: python,
      status: (_e && typeof _e.status === 'number') ? _e.status : null,
      rolled_back: rolledBack,
      roomDir: roomDir,
      slug: slug,
    };
  }

  // STEP 4b (ACT-04): the registry create exited 0; now PROVE the room is usable
  // before anything below can report ok:true.
  {
    const ready = _verifyRoomReady(roomDir, slug, roomsHomeForBirth, db);
    if (!ready.ok) {
      const rolledBack = _rollbackFailedBirth(roomDir, slug, roomsHomeForBirth, db, parent, parentRoomDir, dirPreexisted);
      return { ok: false, reason: ready.reason, plain: require('../room-open.cjs').PLAIN_ROOM_NOT_CREATED, detail: ready.detail, rolled_back: rolledBack, roomDir: roomDir, slug: slug };
    }
  }

  // STEP 4b, identity (Phase 369.25 RID-02, T-369.25-07-02): ok:true only after a fresh read through a DIFFERENT
  // door (a copy opened read-only, not the handle STEP 2 wrote through) returns the same seven values. A mismatch
  // runs the l9o rollback: a directory this call created is removed, a pre-existing one is kept.
  const identityReadback = options._faultInject === 'identity_readback'
    ? { ok: false, state: 'not_ready', reason: 'fault_inject_identity_readback' }
    : roomIdentity.readRoomIdentity(roomDir, { roomsHome: roomsHomeForBirth });
  {
    const differs = _identityDifference(ident, identityReadback);
    if (differs) {
      const rolledBack = _rollbackFailedBirth(roomDir, slug, roomsHomeForBirth, db, parent, parentRoomDir, dirPreexisted);
      process.stderr.write('[room-birth] identity readback FAILED for ' + slug + ' (' + rolledBack + '): ' + differs + '\n');
      return { ok: false, reason: 'identity_readback_failed', plain: require('../room-open.cjs').PLAIN_ROOM_NOT_CREATED, detail: differs, rolled_back: rolledBack, roomDir: roomDir, slug: slug };
    }
  }
  // The projections, regenerated from the committed identity (never the other way round).
  const projections = _projectIdentity(roomDir, identityReadback, roomsHomeForBirth);

  // --------------------------------------------------------------------------
  // STEP 5: reconcileMemoryArtifacts (cortex + SENS-08 scalars live before
  // next turn). Re-use the open db handle (still open from STEP 2 post-commit).
  // --------------------------------------------------------------------------
  try {
    // Guard: db may have been closed by an error path; reopen if needed.
    let reconDb = db;
    let reopened = false;
    try {
      // A simple probe to check if db is still open.
      reconDb.prepare('SELECT 1').get();
    } catch (_e) {
      try {
        reconDb = roomDbMod.openRoomDb(roomDir);
        reopened = true;
      } catch (_e2) {
        reconDb = null;
      }
    }
    if (reconDb) {
      // Lazy-require to break the circular dep (see top-of-file comment).
      let reconcileRunner = null;
      try {
        reconcileRunner = require('../memory/reconcile-memory-runner.cjs');
      } catch (_e2) {
        // Best-effort: if the runner cannot load, skip reconcile.
      }
      if (reconcileRunner && typeof reconcileRunner.reconcileMemoryArtifacts === 'function') {
        reconcileRunner.reconcileMemoryArtifacts(roomDir, { db: reconDb });
      }
      if (reopened) {
        try { reconDb.close(); } catch (_) {}
      }
    }
  } catch (_e) {
    // Tolerate: reconcile failure does not abort birth.
  }

  // --------------------------------------------------------------------------
  // STEP 6: scratchpadOps.migrateToRoom (drains banked opportunities and
  // highlights). Gate answers were consumed in STEP 2 via drainBirthGateAnswers;
  // migrateToRoom is safe to call now without losing them.
  // --------------------------------------------------------------------------
  try {
    scratchpadOps.migrateToRoom(roomDir);
  } catch (_e) {
    // Tolerate: scratchpad migration failure does not abort birth.
  }

  // --------------------------------------------------------------------------
  // STEP 7: FeyMinto faces (369.25 plan 17, TFACE-06, FEYM-03, RESEARCH Pitfall 15).
  //
  // The room identity was read back above, so the room is ready. For every core section directory present:
  //   - BRAIN.md is written as the FeyMinto Theo face with Theo "not asked: Theo has not been asked about this section yet" (Canon
  //     Part 8: nothing is sent; the face records that nothing was). It is staleness unavailable, so it holds no
  //     tier above tier_0 and never stops the first real derivation.
  //   - FEYNMAN.md gains the room id (the seed was written in STEP 1, before the identity existed).
  // A face that fails to write is REPORTED in result.feyminto and never fails the birth. The old log line that
  // claimed a derivation was enqueued is gone: nothing was enqueued, so it said something false.
  // --------------------------------------------------------------------------
  const feyminto = { faces_written: 0, theo: 'not asked: at birth' };
  try {
    if (identityReadback && identityReadback.ok === true && typeof identityReadback.room_id === 'string') {
      const coreSections = Object.keys(require('../section-registry.cjs').CORE_SECTIONS);
      const brainDerivation = require('../brain-derivation.cjs');
      const faceBlocks = require('../feyminto/feynman-blocks.cjs');
      const failed = [];
      coreSections.forEach(function (sectionName) {
        if (!fs.existsSync(path.join(roomDir, sectionName))) return;
        const w = brainDerivation.writeNotAskedFace(roomDir, sectionName, 'at_birth', identityReadback);
        if (w && w.ok === true) feyminto.faces_written += 1;
        else failed.push({ section: sectionName, face: 'BRAIN.md', reason: (w && w.reason) || 'unknown' });
        const st = faceBlocks.stampFaceRoomId(path.join(roomDir, sectionName, 'FEYNMAN.md'), identityReadback.room_id);
        if (!st || st.ok !== true) failed.push({ section: sectionName, face: 'FEYNMAN.md', reason: (st && st.reason) || 'unknown' });
      });
      if (failed.length > 0) feyminto.failed = failed;
      process.stdout.write('[room-birth] FeyMinto faces written for ' + feyminto.faces_written + ' sections; Theo not asked yet\n');
    } else {
      feyminto.theo = 'not written: the room identity was not ready';
    }
  } catch (eFace) {
    feyminto.failed = [{ section: '*', face: 'all', reason: String((eFace && eFace.message) || eFace).slice(0, 120) }];
  }

  // Close the db handle (if still open from STEP 2).
  try {
    db.prepare('SELECT 1').get(); // probe
    db.close();
  } catch (_e) {
    // Already closed or unavailable; tolerate.
  }

  // --------------------------------------------------------------------------
  // Phase 195-03 born-wired FINALIZE (FCM-05): the remaining SEED-001 side-effects
  // (1 parent STATE.md, 2 child STATE.md, 4 registry lineage, 5 wikilink cache)
  // wire here (STATE.md exists post-STEP-3; registry exists post-STEP-4; the db
  // is closed). Side-effect 3 (NESTED_WITHIN) already landed inside the ACID
  // block and is verified. ANY of the six missing -> compensating rollback so
  // NO half-born orphan remains (Part 11 R1/R2 fail-closed).
  //
  // Phase 353 Plan 01 (R-353-E, D-353-5): side effect six -- the child's and
  // the parent's room maps are rebuilt LAST, after every other side effect,
  // because the map's `children` field and the parent's own self-block must
  // reflect the fully-wired child (registry lineage, STATE.md links) rather
  // than a half-finished one. Rebuilds the CHILD map first, then the PARENT
  // map second (a stub with no children yet gains nothing from being rebuilt
  // before the child it is about to list exists).
  // --------------------------------------------------------------------------
  if (bornWired) {
    const se = { s1: false, s2: false, s3: false, s4: false, s5: false, s6: false };
    se.s3 = _verifyNestedWithin(roomDir, slug, parent);
    try {
      se.s2 = _patchChildStateParent(roomDir, parent);
      se.s4 = _patchRegistryLineage(roomsHomeForBirth, slug, parent, roomDir, bornWiredDepth);
      se.s1 = _patchParentStateSubroom(parentRoomDir, slug);
      se.s5 = _invalidateParentWikilinkCache(parentRoomDir);
      se.s6 = _rebuildRoomMaps(roomDir, parentRoomDir);
      // Test-only fault seam: force one side-effect to read as failed to exercise
      // the compensating rollback. Never set in production.
      if (typeof options._faultInject === 'string' && /^s[1-6]$/.test(options._faultInject)) {
        se[options._faultInject] = false;
      }
    } catch (e) {
      _bornWiredRollback(roomDir, slug, roomsHomeForBirth, null, parent, parentRoomDir);
      return {
        ok: false,
        reason: 'born_wired_side_effect_failed',
        detail: String(e.message || '').slice(0, 120),
        side_effects: se,
      };
    }
    const allWired = se.s1 && se.s2 && se.s3 && se.s4 && se.s5 && se.s6;
    if (!allWired) {
      _bornWiredRollback(roomDir, slug, roomsHomeForBirth, null, parent, parentRoomDir);
      return { ok: false, reason: 'born_wired_incomplete', side_effects: se };
    }
    const bornResult = {
      ok: true,
      roomDir: roomDir,
      slug: slug,
      db_created: true,
      born_wired: true,
      side_effects: se,
      room_id: ident.room_id,
      projections: projections,
      session_bound: sessionBound,
      feyminto: feyminto,
    };
    if (bindingReason) bornResult.binding_reason = bindingReason;
    // Plan 415-08 (D-m2): the hub only after allWired, so a rolled-back child leaves no hub files.
    // Lazy require: room-hub.cjs requires navigation.cjs, which requires this module (a top-level require
    // is a load cycle). Fail-soft: a throw (even a stubbed one) is reported and never changes ok.
    try {
      bornResult.hub = require('../room-hub.cjs').ensureRoomHub(roomDir, { trigger: 'birth', slug: slug });
    } catch (eHub) {
      bornResult.hub = { status: 'failed', trigger: 'birth', ok: false, reason: 'ensure_threw: ' + String((eHub && eHub.message) || eHub).slice(0, 120) };
    }
    return bornResult;
  }

  const result = {
    ok: true,
    roomDir: roomDir,
    slug: slug,
    db_created: true,
    room_id: ident.room_id,
    projections: projections,
    session_bound: sessionBound,
    feyminto: feyminto,
  };
  if (bindingReason) result.binding_reason = bindingReason;
  // Plan 415-08 (ruling 1): a top-level room is born with its hub files.
  // Lazy require: room-hub.cjs requires navigation.cjs, which requires this module (a top-level require
  // is a load cycle). Fail-soft: a throw (even a stubbed one) is reported and never changes ok.
  try {
    result.hub = require('../room-hub.cjs').ensureRoomHub(roomDir, { trigger: 'birth', slug: slug });
  } catch (eHub) {
    result.hub = { status: 'failed', trigger: 'birth', ok: false, reason: 'ensure_threw: ' + String((eHub && eHub.message) || eHub).slice(0, 120) };
  }
  return result;
}

module.exports = {
  birthRoom, drainBirthGateAnswers, writeSectionNodes, SECTION_NAMES,
  // Quick task 260917-ild (Codex F4): additive export, no behaviour change.
  BRAIN_STUB_TEMPLATE,
  // Phase 363.1 D-02: additive export, no behaviour change.
  FEYNMAN_BIRTH_SEED_TEMPLATE,
};
