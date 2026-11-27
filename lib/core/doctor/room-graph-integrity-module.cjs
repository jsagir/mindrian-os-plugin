'use strict';
/*
 * lib/core/doctor/room-graph-integrity-module.cjs -- Phase 343 Plan 02, Task 2.
 *
 * WHAT check() DOES: measures the bound room by default (every registered
 * room plus fleet totals under ctx.flags.cascadeRooms) against the four
 * measurable defect statements plus the unresolved-CONTRADICTS and
 * self-referencing-edge counts this phase ships (see
 * lib/core/navigation/graph-integrity-counts.cjs for every statement's SQL
 * and the two ghosted not-measurable records). Reports raw counts only.
 *
 * Phase 343 Plan 05 (CENSUS-09) extension: each room also carries a
 * `claim_counter_metric` object (lib/core/navigation/claim-counter-metric.cjs,
 * the computation SENS-06's watched_by declaration in
 * lib/core/sensors/sensor-priority.cjs points at), summed into
 * `totals.claim_counter_metric`. The four integer fields are summed; the
 * divergence BOOLEAN is never summed or averaged -- it is reported as three
 * room-counts (`rooms_diverged`, `rooms_not_diverged`, `rooms_not_measurable`)
 * because an average of booleans is the ratio this pair's own contract
 * forbids. See docs/COUNTER-METRIC-DOCTRINE.md for the interpretation.
 *
 * Contract: check(ctx) -> { status:'ok'|'skip', detail, scope, rooms, ... }.
 * `status` is NEVER 'warn', no matter how large a count is. There is NO
 * fix(ctx) and no `fix` export of any kind -- a count is check-only, there
 * is nothing to repair about a measurement, and
 * tests/test-doctor-module-contract-parity.cjs rule 8 fails the suite if a
 * fix_supported:false module (the registry row this plan adds to
 * data/doctor-modules.json) exports one.
 *
 * The nine counts-only rules (five copied verbatim from this file's own
 * sibling Phase 232.1 per-room row-count organ's docblock, four added by
 * this organ's own shape; the test enforces all nine): see the header of
 * lib/core/navigation/graph-integrity-counts.cjs, which states them in full.
 * This file adds nothing to that list; it only assembles the per-room sweep,
 * the scope rule, and the totals.
 *
 * Canon Part 9: room.db is reached ONLY through the navigation chokepoint's
 * READ-ONLY door, openRoomDbReadOnlyForCaller, NEVER
 * openRoomDbForCaller. The mutating door delegates to room-db.cjs::openRoomDb,
 * which mkdirSync's .mindrian/, runs 13 table-creation statements (each an
 * IF-NOT-EXISTS guard) and 5 migrations on EVERY open (232.1-RESEARCH.md
 * Pitfall 1, reproduced empirically with a before/after schema diff). A
 * sweep through it would
 * silently migrate every registered room the first time doctor ran. This
 * module must never mutate what it measures, so it opens read-only and lets
 * SQLite reject writes mechanically.
 *
 * lib/core/doctor/ is NOT on scripts/check-substrate.cjs's
 * ALLOWED_DIRECT_IMPORT list, so this file may never require node:sqlite or
 * room-db.cjs directly. lib/core/navigation/ IS allow-listed by path regex,
 * so the read-only door and the statement home both live there and need zero
 * allow-list edit.
 *
 * WD-3: this organ reuses the shipped ctx.flags.cascadeRooms flag rather than
 * minting a doctor flag of its own (the graph-derive-health-module.cjs
 * precedent). No scripts/doctor.cjs parseArgs edit.
 *
 * Phase 367 plan 10 (design section 7) extension: each room record also
 * carries five catch-up fields from measureCatchup(roomPath, db):
 * room_files_without_artifact_node (an id-set compare of
 * content-artifacts.cjs listContentArtifacts against the room's Artifact
 * nodes, no hashing), card_ledger_pending and card_ledger_oldest_age_s (the
 * card spool folder of lib/core/room-key.cjs), catchup_state (0 complete,
 * 1 partial, 2 deferred, 3 failed, 4 running, 5 run_pid_dead when the status
 * file says running and job-lock read of graph-catchup.lock gives
 * alive === false or pid_start_match === false) and catchup_age_s. They are
 * integers or null: null when unknown (no status file, a legacy schema, no
 * room.db), never 0 for unknown. They are NOT in INTEGER_FIELDS, so they are
 * never summed into totals: a sum of states or ages means nothing. This
 * module still never warns; the design 7 warn rule (catchup_state 3 or 5, or
 * a spool file older than 24 h) lives in graph-catchup-health-module.cjs, by
 * owner choice "New small check (Rec.)" on 2026-11-27
 * (367-OWNER-RULINGS-2026-11-27.md ruling 3). measureCatchup is exported
 * beside check for that module. No string from the status file reaches the
 * payload (T-343-02); the reads are file stats, one JSON parse and one
 * read-only SELECT.
 *
 * Threat register (T-343-01, T-343-02, T-343-04, T-343-10, T-343-23,
 * T-343-24, T-343-11 -- see this plan's own PLAN.md threat_model table for
 * the full disposition and mitigation text):
 *   T-343-01 (tampering, the fleet sweep) -- openRoomDbReadOnlyForCaller
 *     only, which opens file:<path>?mode=ro so SQLite rejects writes
 *     mechanically; pinned by the byte-identical sqlite_master plus mtimeMs
 *     regression in tests/test-343-room-graph-integrity.cjs.
 *   T-343-02 (information disclosure, the payload) -- room NAMES and
 *     integers only. No node id, no filesystem path, no claim text; pinned
 *     by a test that walks every string value in the payload.
 *   T-343-04 (self-DoS) -- the per-room try wraps resolveRoomPath itself, so
 *     a non-string registry path soft-fails that room only; pinned by a
 *     malformed-entry fixture.
 *   T-343-10 (SQL tampering) -- every table/column name in the statement
 *     home is a fixed literal and every window is a bound `?` parameter.
 *   T-343-23 (information disclosure, edge_types_outside_allowlist) -- the
 *     one payload field carrying a string read out of a room database is
 *     shape-filtered and capped in the statement home.
 *   T-343-24 (tampering of meaning) -- the statement home requires
 *     ALLOWED_EDGE_TYPES rather than copying it, so the measurement can
 *     never drift from the rule it measures.
 *   T-343-11 (false clean result) -- a column-dependent statement on a
 *     legacy schema reports null plus schema_variant, never 0.
 */

const fs = require('node:fs');
const path = require('node:path');

const { readRegistry } = require('./shared.cjs');

// The allow-list-safe substrate reach from inside lib/core/doctor/: this
// directory may never require node:sqlite or room-db.cjs. lib/core/navigation/
// is allow-listed and the read-only door lives there. Same reach
// the Phase 232.1 sibling organ and umbilical-module.cjs already make.
const {
  openRoomDbReadOnlyForCaller,
  closeRoomDbForCaller,
} = require('../navigation/spine-events.cjs');

const {
  countGraphIntegrity,
  schemaVariant,
  NOT_MEASURABLE,
  WRITER_NOTE,
} = require('../navigation/graph-integrity-counts.cjs');

// Phase 343 Plan 05 (CENSUS-09): the first counter-metric pair (WD-9), the
// computation SENS-06's own watched_by declaration in
// lib/core/sensors/sensor-priority.cjs points at. Called on the SAME open
// handle inside the same per-room try below, so no room is opened twice.
const { countClaimCounterMetric } = require('../navigation/claim-counter-metric.cjs');

// resolveRoomPath(roomsHome, info) -> absolute room dir path. NOT copied
// verbatim from cascade-rooms-module.cjs:52-56, which reads only `info.path`
// and silently under-counts any room registered with `abs_path` alone --
// that incorrect copy is still live there and is a separate quick task, not
// this phase's job. `abs_path` is the canonical, actively-used registry
// precedence field elsewhere in this codebase (lib/core/resolve-active-room.cjs's
// own doc comment; lib/mcp/tool-router.cjs honors it too). Precedence:
// abs_path (used as-is) -> path (absolute as-is, else joined against
// roomsHome) -> null when neither is present, so callers skip the entry
// identically either way.
function resolveRoomPath(roomsHome, info) {
  if (info && typeof info.abs_path === 'string' && info.abs_path.length > 0) {
    return info.abs_path;
  }
  const relPath = info && info.path;
  if (typeof relPath !== 'string' || relPath.length === 0) return null;
  return path.isAbsolute(relPath) ? relPath : path.join(roomsHome, relPath);
}

// The integer count fields this organ sums into fleet totals. Deliberately a
// fixed literal list (never derived from a room's own keys), so a stray key
// from a future statement never silently rides the totals unreviewed.
const INTEGER_FIELDS = [
  'edge_rows_missing_endpoint',
  'claim_nodes_no_anchor_total',
  'claim_nodes_no_anchor_legacy',
  'claim_nodes_no_anchor_new',
  'claim_nodes_within_grace_window',
  'proposed_nodes_past_window',
  'contradicts_edges',
  'self_referencing_edges',
  'edge_rows_type_outside_allowlist',
  'things_with_canon_handle',
  'things_without_canon_handle',
];

// Phase 367 design 7: catchup_state codes. running is 4 unless the lock
// shows the runner process is gone (5).
const CATCHUP_STATE_CODES = { complete: 0, partial: 1, deferred: 2, failed: 3, running: 4 };
const CATCHUP_STATE_RUN_PID_DEAD = 5;

function _intOrNull(v) {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : null;
}

// _filesWithoutArtifactNode(roomPath, db) -> integer or null. null when there
// is no handle or the nodes table cannot answer.
function _filesWithoutArtifactNode(roomPath, db) {
  if (!db) return null;
  try {
    const listing = require('../content-artifacts.cjs').listContentArtifacts(roomPath);
    const rows = db.prepare("SELECT id FROM nodes WHERE type = 'Artifact'").all();
    const have = new Set(rows.map((r) => r.id));
    let missing = 0;
    for (const f of listing.files) if (!have.has(f.id)) missing += 1;
    return missing;
  } catch (_e) {
    return null;
  }
}

// _cardLedger(roomPath, now) -> { pending, oldestAgeS }.
function _cardLedger(roomPath, now) {
  try {
    const dir = require('../room-key.cjs').cardSpoolDirFor(roomPath);
    if (!dir) return { pending: null, oldestAgeS: null };
    let names;
    try { names = fs.readdirSync(dir); } catch (e) {
      if (e && e.code === 'ENOENT') return { pending: 0, oldestAgeS: null };
      return { pending: null, oldestAgeS: null };
    }
    let pending = 0;
    let oldest = null;
    for (const name of names) {
      if (!name.endsWith('.json')) continue;
      let st;
      try { st = fs.statSync(path.join(dir, name)); } catch (_e) { continue; }
      if (!st.isFile()) continue;
      pending += 1;
      if (oldest === null || st.mtimeMs < oldest) oldest = st.mtimeMs;
    }
    return { pending, oldestAgeS: oldest === null ? null : _intOrNull((now - oldest) / 1000) };
  } catch (_e) {
    return { pending: null, oldestAgeS: null };
  }
}

// _catchup(roomPath, now) -> { state, ageS }.
function _catchup(roomPath, now) {
  let status = null;
  try {
    status = JSON.parse(fs.readFileSync(path.join(roomPath, '.mindrian', 'graph-catchup.json'), 'utf8'));
  } catch (_e) {
    return { state: null, ageS: null };
  }
  if (!status || typeof status !== 'object') return { state: null, ageS: null };
  let state = Object.prototype.hasOwnProperty.call(CATCHUP_STATE_CODES, status.state) ? CATCHUP_STATE_CODES[status.state] : null;
  if (state === CATCHUP_STATE_CODES.running) {
    try {
      const lock = require('../job-lock.cjs').read(path.join(roomPath, '.mindrian', 'graph-catchup.lock'));
      if (lock.alive === false || lock.pid_start_match === false) state = CATCHUP_STATE_RUN_PID_DEAD;
    } catch (_e) { /* keep running: unknown is not dead */ }
  }
  const stamp = typeof status.last_run_at === 'string' ? status.last_run_at
    : (typeof status.started_at === 'string' ? status.started_at : null);
  const t = stamp ? Date.parse(stamp) : NaN;
  return { state, ageS: Number.isFinite(t) ? _intOrNull((now - t) / 1000) : null };
}

/**
 * measureCatchup(roomPath, db) -> the five Phase 367 design 7 fields, each an
 * integer or null. db is a read-only handle or null (no room.db, or a legacy
 * schema the caller already knows about). Pure reads; never throws.
 *
 * @param {string} roomPath
 * @param {object|null} db
 * @param {number} [nowMs]
 */
function measureCatchup(roomPath, db, nowMs) {
  const now = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
  const out = {
    room_files_without_artifact_node: null,
    card_ledger_pending: null,
    card_ledger_oldest_age_s: null,
    catchup_state: null,
    catchup_age_s: null,
  };
  try { out.room_files_without_artifact_node = _filesWithoutArtifactNode(roomPath, db); } catch (_e) { /* null */ }
  try {
    const c = _cardLedger(roomPath, now);
    out.card_ledger_pending = c.pending;
    out.card_ledger_oldest_age_s = c.oldestAgeS;
  } catch (_e) { /* null */ }
  try {
    const k = _catchup(roomPath, now);
    out.catchup_state = k.state;
    out.catchup_age_s = k.ageS;
  } catch (_e) { /* null */ }
  return out;
}

// measureRoom(roomPath) -> the per-room payload, or { has_db:false } when
// <roomPath>/.mindrian/room.db does not exist (Tier 0, the normal cold-start
// case, never an error). Opens read-only; closes in a finally.
function measureRoom(roomPath) {
  let db = null;
  try {
    db = openRoomDbReadOnlyForCaller(roomPath);
    if (!db) {
      return Object.assign({ has_db: false }, measureCatchup(roomPath, null));
    }
    // schemaVariant is read once here (not only inferred from
    // countGraphIntegrity's own schema_variant field) so this organ's
    // per-room record is self-evidently consistent with the statement
    // home's own variant probe.
    const variant = schemaVariant(db);
    const counts = countGraphIntegrity(db);
    const claimCounterMetric = countClaimCounterMetric(db);
    // Phase 367 design 7: a legacy schema has no review_status column; the
    // id-set compare is still meaningful only on a schema the indexer writes,
    // so a legacy room gets null for it (never 0).
    const catchup = measureCatchup(roomPath, (variant === 'migrated' || variant === 'partial') ? db : null);
    return Object.assign(
      { has_db: true, schema_variant: variant },
      counts,
      { claim_counter_metric: claimCounterMetric },
      catchup
    );
  } finally {
    closeRoomDbForCaller(db);
  }
}

// sumField(rooms, field) -> { sum, notMeasurableCount }. A null value for a
// field is EXCLUDED from the sum (never coerced to 0) and increments the
// parallel not-measurable counter, so a schema that cannot answer never
// silently reads as a zero contribution.
function sumField(rooms, field) {
  let sum = 0;
  let notMeasurableCount = 0;
  for (const room of rooms) {
    const v = room[field];
    if (v === null || v === undefined) {
      if (Object.prototype.hasOwnProperty.call(room, field)) notMeasurableCount += 1;
      continue;
    }
    if (typeof v === 'number') sum += v;
  }
  return { sum, notMeasurableCount };
}

// The claim_counter_metric integer fields summed into totals. A fixed
// literal list, mirroring INTEGER_FIELDS above, so a stray key never rides
// the totals unreviewed.
const CLAIM_COUNTER_METRIC_INTEGER_FIELDS = [
  'claims_filed',
  'claims_filed_past_citation_lag',
  'claims_with_contradicts_edge',
  'claims_no_incoming_edge_past_citation_lag',
];

// sumClaimCounterMetricField(rooms, field) -> { sum, notMeasurableCount },
// reading each room's NESTED claim_counter_metric object rather than a
// top-level field. Same null-excluded-from-sum rule as sumField above.
function sumClaimCounterMetricField(rooms, field) {
  let sum = 0;
  let notMeasurableCount = 0;
  for (const room of rooms) {
    const ccm = room.claim_counter_metric;
    if (!ccm || typeof ccm !== 'object') continue;
    const v = ccm[field];
    if (v === null || v === undefined) {
      if (Object.prototype.hasOwnProperty.call(ccm, field)) notMeasurableCount += 1;
      continue;
    }
    if (typeof v === 'number') sum += v;
  }
  return { sum, notMeasurableCount };
}

// buildClaimCounterMetricTotals(rooms) -> the four summed counts plus THREE
// room-counts for the divergence boolean: rooms_diverged, rooms_not_diverged,
// rooms_not_measurable. The boolean itself is NEVER summed or averaged --
// an average of booleans is exactly the ratio this pair's own contract
// (343-05-PLAN.md counts_only_contract) forbids.
function buildClaimCounterMetricTotals(rooms) {
  const totals = {};
  for (const field of CLAIM_COUNTER_METRIC_INTEGER_FIELDS) {
    const { sum, notMeasurableCount } = sumClaimCounterMetricField(rooms, field);
    totals[field] = sum;
    if (notMeasurableCount > 0) totals[field + '_not_measurable_rooms'] = notMeasurableCount;
  }
  let roomsDiverged = 0;
  let roomsNotDiverged = 0;
  let roomsNotMeasurable = 0;
  for (const room of rooms) {
    const ccm = room.claim_counter_metric;
    if (!ccm || typeof ccm !== 'object') continue;
    if (ccm.divergence === true) roomsDiverged += 1;
    else if (ccm.divergence === false) roomsNotDiverged += 1;
    else roomsNotMeasurable += 1;
  }
  totals.rooms_diverged = roomsDiverged;
  totals.rooms_not_diverged = roomsNotDiverged;
  totals.rooms_not_measurable = roomsNotMeasurable;
  return totals;
}

// unionEdgeTypeNames(rooms) -> the deduplicated, sorted, shape-filtered,
// capped union of every room's edge_types_outside_allowlist, re-filtered and
// re-capped after the union (never a per-room concatenation: the same
// offending type present in ten rooms is one name, not ten).
const EDGE_TYPE_NAME_SHAPE = /^[A-Z][A-Z0-9_]*$/;
const EDGE_TYPE_NAME_CAP = 20;

function unionEdgeTypeNames(rooms) {
  const names = new Set();
  let perRoomUnnameable = 0;
  for (const room of rooms) {
    const list = room.edge_types_outside_allowlist;
    if (Array.isArray(list)) {
      for (const n of list) {
        if (typeof n === 'string' && EDGE_TYPE_NAME_SHAPE.test(n)) names.add(n);
      }
    }
    if (typeof room.edge_types_outside_allowlist_unnameable === 'number') {
      perRoomUnnameable += room.edge_types_outside_allowlist_unnameable;
    }
  }
  const sorted = Array.from(names).sort();
  const capped = sorted.slice(0, EDGE_TYPE_NAME_CAP);
  const overflow = Math.max(0, sorted.length - EDGE_TYPE_NAME_CAP);
  return {
    names: capped,
    // The union's own overflow plus every room's already-excluded distinct
    // count (malformed-shape names never entered the union at all).
    unnameable: overflow + perRoomUnnameable,
  };
}

function buildTotals(rooms) {
  const totals = {};
  for (const field of INTEGER_FIELDS) {
    const { sum, notMeasurableCount } = sumField(rooms, field);
    totals[field] = sum;
    if (notMeasurableCount > 0) totals[field + '_not_measurable_rooms'] = notMeasurableCount;
  }
  const edgeTypes = unionEdgeTypeNames(rooms);
  totals.edge_types_outside_allowlist = edgeTypes.names;
  totals.edge_types_outside_allowlist_unnameable = edgeTypes.unnameable;
  totals.claim_counter_metric = buildClaimCounterMetricTotals(rooms);
  return totals;
}

function buildDetail(scope, rooms, totals) {
  const measured = rooms.filter((r) => r.has_db !== false);
  if (measured.length === 0) {
    return scope + ' scope: no room.db measured (Tier 0 or no rooms in scope)';
  }
  const ccm = totals.claim_counter_metric || {};
  return measured.length + ' room(s) measured (' + scope + '): '
    + totals.edge_rows_missing_endpoint + ' edge row(s) with a missing endpoint, '
    + totals.claim_nodes_no_anchor_total + ' claim node(s) with no provenance out-edge, '
    + totals.proposed_nodes_past_window + ' proposed node(s) past the review window, '
    + ccm.claims_filed + ' claim(s) filed, '
    + ccm.claims_with_contradicts_edge + ' claim(s) carrying a CONTRADICTS edge, '
    + totals.things_with_canon_handle + ' thing(s) with a canon handle, '
    + totals.things_without_canon_handle + ' without';
}

/**
 * check(ctx) -- read-only room-graph integrity measurement. NEVER mutates,
 * NEVER returns 'warn'.
 *
 * @param {object} ctx - { flags: { cascadeRooms?: boolean } }
 * @returns {object} { status, detail, scope, rooms, totals, not_measurable, writer_note }
 */
function check(ctx) {
  const c = ctx || {};
  const cascade = !!(c.flags && c.flags.cascadeRooms);
  const scope = cascade ? 'fleet' : 'active-room';

  const reg = readRegistry();
  if (!reg) {
    return {
      status: 'skip',
      detail: 'no registry at ~/MindrianRooms/.rooms/registry.json (or MINDRIAN_ROOMS_HOME)',
      scope,
      rooms: [],
      not_measurable: NOT_MEASURABLE,
      writer_note: WRITER_NOTE,
    };
  }

  const roomsHome = reg.roomsHome;
  const registeredRooms = (reg.registry && reg.registry.rooms) || {};
  const activeName = (reg.registry && reg.registry.active) || null;

  let names;
  if (cascade) {
    names = Object.keys(registeredRooms);
  } else if (activeName && registeredRooms[activeName]) {
    names = [activeName];
  } else {
    return {
      status: 'skip',
      detail: 'no active room in the registry; nothing in scope for room-graph-integrity',
      scope: 'active-room',
      rooms: [],
      not_measurable: NOT_MEASURABLE,
      writer_note: WRITER_NOTE,
    };
  }

  const rooms = [];
  for (const name of names) {
    try {
      // Inside the try on purpose (T-343-04): a malformed registry entry
      // must soft-fail this room, not throw out of the sweep.
      const roomPath = resolveRoomPath(roomsHome, registeredRooms[name]);
      if (!roomPath) continue;
      const measured = measureRoom(roomPath);
      rooms.push(Object.assign({ room: name }, measured));
    } catch (_e) {
      // T-343-04 / T-217-01 self-DoS guard: one bad room never aborts the sweep.
      rooms.push({ room: name, has_db: false, unreadable: true });
    }
  }

  const totals = buildTotals(rooms.filter((r) => r.has_db !== false));
  const detail = buildDetail(scope, rooms, totals);

  return {
    // NEVER 'warn'. The sweep completed; the numbers are the report.
    status: 'ok',
    detail,
    scope,
    rooms,
    totals,
    schema_variants: rooms
      .filter((r) => r.has_db !== false)
      .map((r) => ({ room: r.room, schema_variant: r.schema_variant })),
    not_measurable: NOT_MEASURABLE,
    writer_note: WRITER_NOTE,
  };
}

// measureCatchup and resolveRoomPath are shared with graph-catchup-health-module.cjs (Phase 367
// plan 10), which carries the design 7 warn rule this module never returns.
module.exports = { check, measureCatchup, resolveRoomPath };
