'use strict';
// Phase 109-05 insight query primitives. 6 of the 7; findRecentChanges lives in memory-events.cjs.
//
// Per RESEARCH section 2.5: each query is a single SELECT (with one CTE for findBlockingAssumptions)
// plus templated explanation rendering. ZERO LLM in the loop. Pure SQL on the local room.db.
//
// Per RESEARCH section 11.1 SUPPORTS vs ENABLES: shipped as SEPARATE edge types. findUnsupportedClaims
// uses a single edge-type filter (NOT EXISTS edge of type 'SUPPORTS'); ENABLES does not satisfy it.
// Per RESEARCH section 11.2 CausalClaim subsumption: findUnsupportedClaims accepts BOTH type='claim'
// AND type='CausalClaim' rows via UNION across types (forward-compat with future single-type fold).
//
// Canon Part 5: findUnsupportedClaims surfaces missing SUPPORTS edges; findStaleDecisions surfaces
// decisions older than 30 days; the queries make the evidence bar legible.
// Canon Part 7: lives under lib/core/navigation/ subdirectory; the chokepoint module navigation.cjs
// re-exports.
// Canon Part 8: zero Brain queries; pure SQL on the local room.db.
// Canon Part 9: SELECT supersedes folder scanning; templated explanation renders the typed edge
// labels as the explanation substrate.

const path = require('node:path');
const { getNeighborhood } = require('./neighborhood.cjs');
const { renderExplanation } = require('./explanation.cjs');
// Phase 365-12 (D-19): an unsupported-claim row also says what the claim was
// checked against, in the words of the ONE shared map. Local-only: the Brain
// packet projection (packet.cjs safeUnsupportedProjection) picks its keys
// explicitly and never carries these two fields (Canon Part 8).
const { claimStanding, STANDING_WORDS } = require('./verification.cjs');
const { ALLOWED_EDGE_TYPES } = require('./edges.cjs');
// Phase 348 (SUPER-08 / D-04). The ContradictionEvent label is read LIVE from
// the reified writer's own table, never re-typed as a literal, so a rename
// in reified-claim.cjs cannot silently reopen the guard's hole.
const { REIFIED_EVENT_TYPES } = require('./reified-claim.cjs');

function loadJtbd(roomDir, mocks) {
  if (mocks && mocks.jtbd) return mocks.jtbd;
  try {
    return require(path.resolve(__dirname, '..', '..', 'hmi', 'jtbd-state.cjs'));
  } catch (_) {
    return null;
  }
}

function jaccard(a, b) {
  const setA = new Set(Array.isArray(a) ? a : []);
  const setB = new Set(Array.isArray(b) ? b : []);
  if (setA.size === 0 && setB.size === 0) return 0;
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter++;
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

// Phase 348 (SUPER-04). findContradictions is reshaped to the deliverable-2
// contract: an options bag (the additive-floor idiom, mirrored from
// edges.cjs:812-816 and this file's own findUnsupportedClaims /
// findStaleClaims siblings) and a review_status filter.
//
// includeSuperseded defaults to false, which is a DEFAULT-BEHAVIOR change
// across the five callers enumerated in docs/SUPERSESSION-CONTRACT.md (348-04
// Task 3 declares each one). The measured fleet state at the time of this
// change was zero CONTRADICTS edges across 47 rooms (348-RESEARCH.md Risk
// (b)), so no live read changed on the day it shipped.
//
// The legacy fall-through is vacuous satisfaction, not a silent skip: a
// column that does not exist cannot hold 'superseded', so excluding
// superseded rows is trivially true on a schema with no review_status column
// at all, and the pre-348 query is the correct behavior there. Mirrors the
// PRAGMA table_info(nodes) probe idiom (node-insert.cjs::isMigratedSchema).

// Phase 348 (SUPER-08 / D-04). Superseding an event node is meaningless: the
// reified ContradictionEvent --CONTRADICTS--> rivalClaim shape
// (reified-claim.cjs) is explicitly OUT of scope for this phase (D-03), so a
// reified endpoint is REFUSED rather than projected as "claim A". The label
// is read live above (REIFIED_EVENT_TYPES), never re-typed. The skip reason
// is the single closed token defined below. Honest-refusal precedent:
// lib/core/temporal/supersession.cjs:128-133 (surface the failure with a
// named reason rather than swallowing it).
const CONTRADICTION_EVENT_LABEL = REIFIED_EVENT_TYPES.ContradictionEvent.label;
const REIFIED_SHAPE_SKIP_REASON = 'reified_shape_out_of_scope';

function reviewStatusColumnExists(db) {
  try {
    const cols = db.prepare('PRAGMA table_info(nodes)').all();
    return cols.some((c) => c && c.name === 'review_status');
  } catch (_e) {
    return false;
  }
}

// getNeighborhood's own recursive CTE (neighborhood.cjs) selects
// last_seen_at / confidence / source_section / review_status / created_by --
// the Phase 109/160 provenance columns a bare legacy 3-column nodes table
// (id, type, properties) does not carry. That is a PRE-EXISTING limitation
// of the shared neighborhood walk, not something this phase's reshape
// introduces, but SUPER-04's own legacy-fixture requirement ("neither
// throws") means findContradictions cannot let it propagate. Fall back to a
// schema-agnostic BFS over the edges table alone (source/target/type are the
// one shape every schema variant shares) rather than widening the shared
// neighborhood module's column list, which would be a change well outside
// this task's own file scope.
function legacyReachableIds(db, focusNodeId, maxDepth) {
  const reachable = new Set([focusNodeId]);
  let frontier = [focusNodeId];
  for (let depth = 0; depth < maxDepth && frontier.length > 0; depth++) {
    const placeholders = frontier.map(() => '?').join(',');
    const rows = db.prepare(
      "SELECT source AS s, target AS t FROM edges WHERE source IN (" + placeholders + ") OR target IN (" + placeholders + ")"
    ).all(...frontier, ...frontier);
    const next = [];
    for (const row of rows) {
      if (!reachable.has(row.s)) { reachable.add(row.s); next.push(row.s); }
      if (!reachable.has(row.t)) { reachable.add(row.t); next.push(row.t); }
    }
    frontier = next;
  }
  return reachable;
}

function findContradictions(db, focusNodeId, opts) {
  const options = (opts && typeof opts === 'object' && !Array.isArray(opts)) ? opts : {};
  const includeSuperseded = options.includeSuperseded === true;
  // WD-348-4: an OPTIONAL caller-supplied sink for the D-04 skip reason.
  // Absent bag, absent sink, byte-identical return -- the additive floor
  // forbids changing the return shape, and an honest refusal needs its
  // reason retrievable rather than implied. A non-array value is ignored.
  const skipSink = Array.isArray(options.skipped) ? options.skipped : null;

  const exists = db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(focusNodeId);
  if (!exists) return [];
  // Walk the neighborhood; collect node ids reachable from focus. Falls back
  // to legacyReachableIds when the shared neighborhood walk cannot run
  // against this schema (see legacyReachableIds's own comment).
  let reachable;
  try {
    const neighbors = getNeighborhood(db, focusNodeId, { maxDepth: 2, topK: 200 });
    reachable = new Set([focusNodeId]);
    for (const n of neighbors) reachable.add(n.id);
  } catch (_e) {
    reachable = legacyReachableIds(db, focusNodeId, 2);
  }
  // Find edges of type CONTRADICTS where both endpoints are in the reachable set.
  const ids = Array.from(reachable);
  const placeholders = ids.map(() => '?').join(',');

  const hasReviewStatus = reviewStatusColumnExists(db);
  const statusSelect = hasReviewStatus
    ? ", n_a.review_status AS s_status, n_b.review_status AS t_status "
    : " ";
  // SQLite's null-safe IS NOT: a NULL status (legal on a partially migrated
  // row) is KEPT, not silently dropped. A plain <> would drop every
  // NULL-status row, a second, unannounced behavior change. The literal
  // 'superseded' is a closed-enum constant, not caller input (T-348-18: no
  // caller value reaches the SQL as anything but a controlled branch).
  const supersededFilter = (hasReviewStatus && !includeSuperseded)
    ? " AND n_a.review_status IS NOT 'superseded' AND n_b.review_status IS NOT 'superseded'"
    : "";

  const rows = db.prepare(
    "SELECT e.source AS s, e.target AS t, n_a.type AS s_type, n_b.type AS t_type"
    + statusSelect
    + "FROM edges e "
    + "JOIN nodes n_a ON n_a.id = e.source "
    + "JOIN nodes n_b ON n_b.id = e.target "
    + "WHERE e.type = 'CONTRADICTS' AND e.source IN (" + placeholders + ") AND e.target IN (" + placeholders + ")"
    + supersededFilter
  ).all(...ids, ...ids);

  const result = [];
  for (const row of rows) {
    // D-04 guard: fires on the endpoint's node TYPE, not an id prefix, so a
    // differently-shaped id of the real event type is still caught and a
    // claim-typed node whose id merely resembles an event id is never
    // wrongly skipped. Do NOT walk back to the real claim participant via
    // the event's other role edge here: D-03 puts the reified shape out of
    // scope for this phase, and resolving it that way would implement that
    // out-of-scope shape under a different name. The Phase 350 card carries
    // the reified-shape follow-on.
    if (row.s_type === CONTRADICTION_EVENT_LABEL || row.t_type === CONTRADICTION_EVENT_LABEL) {
      if (skipSink) {
        skipSink.push({ source: row.s, target: row.t, reason: REIFIED_SHAPE_SKIP_REASON });
      }
      continue;
    }
    result.push({
      claimA: { id: row.s, type: row.s_type },
      claimB: { id: row.t, type: row.t_type },
      edgePath: [row.s, row.t],
      explanation: renderExplanation('contradiction', { claimA: row.s, claimB: row.t, depth: 1 }),
    });
  }
  return result;
}

function findUnsupportedClaims(db, roomId) {
  // Per RESEARCH section 11.2 CausalClaim subsumption: UNION across both types.
  // Support filter (owner ruling 9, canon entry 50, R-M1): NOT EXISTS an inbound edge of type SUPPORTS or
  // EVIDENCES, the same pair findUnratifiedUnsupportedClaims reads, so the two gap readers agree.
  const rows = db.prepare(
    "SELECT n.id, n.type, n.source_path, n.review_status, n.last_seen_at "
    + "FROM nodes n "
    + "WHERE n.type IN ('claim','CausalClaim') "
    + "AND n.review_status IN ('confirmed','needs_evidence') "
    + "AND NOT EXISTS (SELECT 1 FROM edges e WHERE e.target = n.id AND e.type IN ('SUPPORTS','EVIDENCES'))"
  ).all();
  return rows.map((r) => {
    const st = claimStanding(db, r.id);
    const words = STANDING_WORDS[st.standing] || STANDING_WORDS.none;
    return {
      claim: { id: r.id, type: r.type, sourcePath: r.source_path, reviewStatus: r.review_status, lastSeenAt: r.last_seen_at },
      missingEvidenceFor: r.id,
      standing: st.standing,
      standing_words: words.label,
      explanation: renderExplanation('unsupported', { claim: r.id, reviewStatus: r.review_status, lastSeenAt: r.last_seen_at }),
    };
  });
}

// Phase 400.4 plan 05 (QA-F8): the honest gap scan. findUnsupportedClaims above lists only RATIFIED claims
// (confirmed, needs_evidence), per Canon Part 9: only a human confirms a truth-claim. An unratified room therefore
// read as clean (gap_count 0 with every claim still proposed). These two readers count the rest APART, so the
// ratified list and gap_count keep their meaning. Pure SQL on the local room.db, fixed literals only (Canon Part 8).
const GAP_ID_CAP = 20;

// Proposed claims with no inbound SUPPORTS or EVIDENCES edge. Returns {count, ids} (ids sorted, at most GAP_ID_CAP).
function findUnratifiedUnsupportedClaims(db, _roomId) {
  const where = "FROM nodes n "
    + "WHERE n.type IN ('claim','CausalClaim') "
    + "AND n.review_status = 'proposed' "
    + "AND NOT EXISTS (SELECT 1 FROM edges e WHERE e.target = n.id AND e.type IN ('SUPPORTS','EVIDENCES'))";
  const count = db.prepare('SELECT COUNT(*) AS c ' + where).get().c;
  const ids = db.prepare('SELECT n.id AS id ' + where + ' ORDER BY n.id LIMIT ' + GAP_ID_CAP).all().map((r) => r.id);
  return { count: Number(count), ids };
}

// Notes with no INFORMS, CONVERGES, SUPPORTS or EVIDENCES edge in either direction. BELONGS_TO (artifact to its
// section) is structure, not a link, so it does not count. Returns {count, ids} (ids sorted, at most GAP_ID_CAP).
function findIsolatedArtifacts(db, _roomId) {
  const where = "FROM nodes n "
    + "WHERE n.type IN ('Artifact','artifact','note') "
    + "AND NOT EXISTS (SELECT 1 FROM edges e WHERE e.source = n.id AND e.type IN ('INFORMS','CONVERGES','SUPPORTS','EVIDENCES')) "
    + "AND NOT EXISTS (SELECT 1 FROM edges e WHERE e.target = n.id AND e.type IN ('INFORMS','CONVERGES','SUPPORTS','EVIDENCES'))";
  const count = db.prepare('SELECT COUNT(*) AS c ' + where).get().c;
  const ids = db.prepare('SELECT n.id AS id ' + where + ' ORDER BY n.id LIMIT ' + GAP_ID_CAP).all().map((r) => r.id);
  return { count: Number(count), ids };
}

function findBlockingAssumptions(db, goalNodeId) {
  const exists = db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(goalNodeId);
  if (!exists) return [];
  // Recursive cascade: walk DEPENDS_ON + ASSUMES edges from goal upstream.
  // Cascade direction: goal node has outgoing DEPENDS_ON / ASSUMES edges to assumptions.
  // Walk source -> target where current cascade member is the source.
  const rows = db.prepare(
    "WITH RECURSIVE cascade(id, depth) AS ( "
    + "SELECT ? AS id, 0 AS depth "
    + "UNION ALL "
    + "SELECT e.target, c.depth + 1 FROM edges e JOIN cascade c ON e.source = c.id "
    + "WHERE e.type IN ('DEPENDS_ON', 'ASSUMES') AND c.depth < 5 "
    + ") "
    + "SELECT DISTINCT n.id, n.type, n.source_path, n.confidence, n.review_status, c.depth "
    + "FROM nodes n JOIN cascade c ON c.id = n.id "
    + "WHERE n.type = 'assumption' AND n.review_status IN ('proposed', 'needs_evidence')"
  ).all(goalNodeId);
  return rows.map((r) => ({
    assumption: { id: r.id, type: r.type, sourcePath: r.source_path, confidence: r.confidence, reviewStatus: r.review_status },
    blocksGoal: { id: goalNodeId },
    cascadePath: [r.id, goalNodeId],
    explanation: renderExplanation('blocking', { assumption: r.id, goal: goalNodeId, cascadePath: [r.id, goalNodeId] }),
  }));
}

// Phase 270-10 (MEMOP-07) -- the transitive closure findUnsupportedClaims (:68-83)
// cannot express: findUnsupportedClaims asks only "is there a DIRECT SUPPORTS
// edge into this claim." This asks "is the claim supported TRANSITIVELY through
// intermediate nodes, or supported only via a different support-ish edge type."
//
// SUPPORT_EDGE_TYPES is the support-ish subset of the frozen ALLOWED_EDGE_TYPES
// (lib/core/navigation/edges.cjs). Each member is a declared member of that Set:
//   - SUPPORTS: the literal evidentiary edge (edges.cjs's own MEM-01 comment).
//   - INSTANTIATES: edges.cjs's own DIKW-04 comment names it "the
//     example-EVIDENCES-abstraction edge": a concrete instance backing an
//     abstract claim is support-ish even though the type is not named SUPPORTS.
//   - EVIDENCES: a declared member since owner ruling 9 (canon Appendix D
//     entry 50, Phase 415). Every gap and support reader in this file counts
//     SUPPORTS and EVIDENCES: findUnsupportedClaims,
//     findUnratifiedUnsupportedClaims, findIsolatedArtifacts and the direct
//     check in findTransitiveSupport.
// The validation loop below makes this a DERIVED list rather than a second
// vocabulary: if a future phase renames or retires one of these edge types,
// this file fails LOUDLY at require time instead of silently returning empty
// results forever. Canon Part 7: additive read of the existing frozen Set.
const SUPPORT_EDGE_TYPES = Object.freeze(['SUPPORTS', 'INSTANTIATES', 'EVIDENCES']);
for (const _supportEdgeType of SUPPORT_EDGE_TYPES) {
  if (!ALLOWED_EDGE_TYPES.has(_supportEdgeType)) {
    throw new Error(
      'lib/core/navigation/insights.cjs SUPPORT_EDGE_TYPES references "' + _supportEdgeType
      + '", which is not a member of ALLOWED_EDGE_TYPES (lib/core/navigation/edges.cjs). '
      + 'SUPPORT_EDGE_TYPES must stay a DERIVED subset of the frozen edge vocabulary.'
    );
  }
}

// The SAME cascade-depth bound findBlockingAssumptions uses (:98, `c.depth < 5`).
// Deliberately the same axis and the same value, inlined there and here rather
// than shared via import, because it is NOT the frozen forest-walk depth cap
// the ICM forest module owns -- that governs a different axis entirely (how
// deep the ICM directory tree is walked), and importing that module here
// would conflate two unrelated bounds into one accidental third depth
// notion. This file imports no forest-walk module for that reason.
const TRANSITIVE_SUPPORT_DEFAULT_MAX_DEPTH = 5;

/**
 * findTransitiveSupport(db, nodeId, opts) -- the genuinely graph-native upgrade
 * to findUnsupportedClaims's single-hop NOT EXISTS check (RESEARCH.md 3.3
 * candidate 2). Walks INCOMING support-ish edges toward `nodeId` via a
 * recursive CTE, modelled line for line on findBlockingAssumptions (:85-108)
 * with ONE deliberate difference: the join direction is the MIRROR of
 * findBlockingAssumptions. findBlockingAssumptions walks OUTGOING edges
 * (`e.source = c.id`) downstream from a goal to its assumptions.
 * findTransitiveSupport walks INCOMING edges (`e.target = s.id`) upstream from
 * a claim to whatever supports it, because "A supports B" is stored as
 * edge(source=A, target=B) (the same direction findUnsupportedClaims's own
 * `e.target = n.id` check already assumes). Getting this backwards would
 * silently walk the wrong side of the graph and return plausible-looking
 * wrong answers -- the mirror is deliberate, not a typo.
 *
 * Returns { nodeId, directlySupported, supporters }. `directlySupported` is
 * computed the same way findUnsupportedClaims computes its own NOT EXISTS (an
 * edge of a support-ish type landing directly on nodeId), so a caller can
 * distinguish three states: supported directly, supported only transitively
 * (a non-empty `supporters` list with no direct edge), or unsupported (both
 * false/empty). That three-way distinction, not a bare ancestor list, is the
 * actual capability upgrade over findUnsupportedClaims.
 *
 * Canon Part 8: pure SQL over the caller-owned room.db handle; zero Brain
 * calls, zero network calls.
 */
function findTransitiveSupport(db, nodeId, opts) {
  const options = (opts && typeof opts === 'object') ? opts : {};
  const exists = db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(nodeId);
  if (!exists) return { nodeId: nodeId, directlySupported: false, supporters: [] };

  const maxDepth = (Number.isInteger(options.maxDepth) && options.maxDepth > 0)
    ? options.maxDepth
    : TRANSITIVE_SUPPORT_DEFAULT_MAX_DEPTH;
  const placeholders = SUPPORT_EDGE_TYPES.map(() => '?').join(',');

  // directlySupported is computed the SAME WAY findUnsupportedClaims computes
  // its own NOT EXISTS: type SUPPORTS or EVIDENCES (owner ruling 9), nothing
  // broader. This is deliberately NARROWER than the recursive walk two blocks
  // below, which follows the full SUPPORT_EDGE_TYPES set (adds INSTANTIATES).
  // That gap is what makes the three-way distinction real: a claim whose only
  // direct edge is INSTANTIATES (support-ish, but not literally SUPPORTS)
  // reports directlySupported:false while still showing up as a depth-1
  // `supporters` entry -- exactly RESEARCH.md 3.3's "supported only via a
  // different edge type" case, alongside the multi-hop case.
  const directRow = db.prepare(
    "SELECT 1 AS x FROM edges e WHERE e.target = ? AND e.type IN ('SUPPORTS','EVIDENCES') LIMIT 1"
  ).get(nodeId);
  const directlySupported = !!directRow;

  const rows = db.prepare(
    "WITH RECURSIVE support(id, depth, via) AS ( "
    + "SELECT ? AS id, 0 AS depth, NULL AS via "
    + "UNION ALL "
    + "SELECT e.source, s.depth + 1, e.type FROM edges e JOIN support s ON e.target = s.id "
    + "WHERE e.type IN (" + placeholders + ") AND s.depth < ? "
    + ") "
    + "SELECT DISTINCT n.id, n.type, n.source_path, n.confidence, n.review_status, sp.depth, sp.via "
    + "FROM nodes n JOIN support sp ON sp.id = n.id "
    + "WHERE sp.depth > 0"
  ).all(nodeId, ...SUPPORT_EDGE_TYPES, maxDepth);

  const supporters = rows.map((r) => {
    const cascadePath = [r.id, nodeId];
    return {
      id: r.id,
      type: r.type,
      sourcePath: r.source_path,
      confidence: r.confidence,
      reviewStatus: r.review_status,
      depth: r.depth,
      viaEdgeType: r.via,
      cascadePath: cascadePath,
      explanation: renderExplanation('transitive_support', {
        claim: nodeId, supporter: r.id, viaEdgeType: r.via, depth: r.depth, cascadePath: cascadePath,
      }),
    };
  });

  return { nodeId: nodeId, directlySupported: directlySupported, supporters: supporters };
}

function findStaleDecisions(db, roomId, opts) {
  // Per RESEARCH section 2.5 simplification: 30 days old AND review_status='confirmed'.
  // The opts.staleAfterSessions parameter is preserved for API compatibility but is
  // interpreted as the 30-day threshold (RESEARCH lines 540 simplification).
  const thresholdMs = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const rows = db.prepare(
    "SELECT n.id, n.type, n.source_path, n.last_seen_at, n.review_status "
    + "FROM nodes n "
    + "WHERE n.type = 'decision' AND n.review_status = 'confirmed' AND n.last_seen_at < ?"
  ).all(thresholdMs);
  return rows.map((r) => ({
    decision: { id: r.id, type: r.type, sourcePath: r.source_path, reviewStatus: r.review_status },
    lastSeenAt: r.last_seen_at,
    explanation: renderExplanation('stale', { decision: r.id, lastSeenAt: r.last_seen_at }),
  }));
}

// Phase 160-05 Task 2 (R10): generalized stale detection beyond decisions.
//
// findStaleClaims generalizes findStaleDecisions (above) to the truth-claim node
// types {claim, assumption, opportunity, decision} with a configurable window
// (opts.windowDays, default 30). It flags settled nodes (review_status in
// {confirmed, validated}) whose last_modified_at -- the Phase 160-04 WRITE-TIME
// stamp, NOT last_seen_at which conflates read + write (threat T-160-14) -- is
// older than the window measured against getReferenceNow() via the opts.now seam
// (the supersession.cjs idiom, so tests inject a fixed reference).
//
// findStaleDecisions stays intact above for back-compat. This is the Part 7 reuse
// of that pattern (the ONLY relative-time computation in the system, insights.cjs
// :110-125), generalized rather than duplicated.
//
// Canon Part 8: pure SQL read of room.db scalars; zero Brain queries, zero egress.
const STALE_NODE_TYPES = ['claim', 'assumption', 'opportunity', 'decision'];
const STALE_SETTLED_STATUSES = ['confirmed', 'validated'];
const DEFAULT_STALE_WINDOW_DAYS = 30;

function findStaleClaims(db, roomId, opts) {
  if (!db || typeof db.prepare !== 'function') return [];
  const options = (opts && typeof opts === 'object') ? opts : {};

  // Reference now via the opts.now seam (getReferenceNow). Mirrors supersession.cjs.
  const nowFn = typeof options.now === 'function' ? options.now : Date.now;
  let referenceNow;
  try { referenceNow = nowFn(); } catch (_e) { referenceNow = Date.now(); }
  if (typeof referenceNow !== 'number' || !Number.isFinite(referenceNow)) {
    referenceNow = Date.now();
  }

  const windowDays = (typeof options.windowDays === 'number' && options.windowDays > 0)
    ? options.windowDays
    : DEFAULT_STALE_WINDOW_DAYS;
  const thresholdMs = referenceNow - windowDays * 24 * 60 * 60 * 1000;

  const typePlaceholders = STALE_NODE_TYPES.map(() => '?').join(',');
  const statusPlaceholders = STALE_SETTLED_STATUSES.map(() => '?').join(',');

  // Key on last_modified_at (write-time, Phase 160-04). A row whose
  // last_modified_at is NULL has never been written-since-migration; treat it as
  // NOT stale (no write-time signal) rather than guessing from read time.
  const rows = db.prepare(
    "SELECT n.id, n.type, n.source_path, n.last_modified_at, n.review_status "
    + "FROM nodes n "
    + "WHERE n.type IN (" + typePlaceholders + ") "
    + "AND n.review_status IN (" + statusPlaceholders + ") "
    + "AND n.last_modified_at IS NOT NULL "
    + "AND n.last_modified_at < ?"
  ).all(...STALE_NODE_TYPES, ...STALE_SETTLED_STATUSES, thresholdMs);

  return rows.map((r) => ({
    node: { id: r.id, type: r.type, sourcePath: r.source_path, reviewStatus: r.review_status },
    lastModifiedAt: r.last_modified_at,
    windowDays,
    explanation: renderExplanation('stale', { decision: r.id, lastSeenAt: r.last_modified_at }),
  }));
}

function findOpenQuestions(db, roomId) {
  const rows = db.prepare(
    "SELECT n.id, n.source_path, n.created_at "
    + "FROM nodes n "
    + "WHERE n.type = 'open_question' "
    + "AND n.review_status IN ('proposed', 'confirmed') "
    + "AND NOT EXISTS (SELECT 1 FROM edges e WHERE e.target = n.id AND e.type IN ('SUPPORTS', 'EVIDENCES'))"
  ).all();
  return rows.map((r) => ({
    question: { id: r.id, sourcePath: r.source_path, createdAt: r.created_at },
    createdAt: r.created_at,
    explanation: renderExplanation('open', { question: r.id, createdAt: r.created_at }),
  }));
}

function hsiBand(score) {
  const s = Number(score) || 0;
  if (s >= 70) return 'high';
  if (s >= 40) return 'medium';
  return 'low';
}

function findRelevantOpportunities(db, focusNodeId, opts) {
  const options = opts || {};
  const topK = Number.isInteger(options.topK) && options.topK > 0 ? options.topK : 5;
  const wHsi = typeof options.weightHsi === 'number' ? options.weightHsi : 0.5;
  const wDist = typeof options.weightDistance === 'number' ? options.weightDistance : 0.3;
  const wJtbd = typeof options.weightJtbd === 'number' ? options.weightJtbd : 0.2;
  const exists = db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(focusNodeId);
  if (!exists) return [];

  const neighbors = getNeighborhood(db, focusNodeId, { maxDepth: 3, topK: 200 });
  const distMap = new Map();
  for (const n of neighbors) {
    if (n.type === 'opportunity') distMap.set(n.id, n.depth);
  }

  // Also include any opportunity nodes room-wide; the Opportunity Bank is "always ambient"
  // per Canon Part 2 so we score every opportunity, not just neighborhood-reachable ones.
  // Distance falls back to a high depth penalty when the opportunity is not in the neighborhood.
  const allOpps = db.prepare(
    "SELECT id, "
    + "json_extract(properties, '$.hsi_score') AS hsi_score, "
    + "json_extract(properties, '$.tags') AS tags_json, "
    + "source_path, review_status "
    + "FROM nodes WHERE type = 'opportunity' AND review_status IN ('proposed','confirmed','validated')"
  ).all();

  // Per Plan 109-02 focus.cjs precedent: jtbd is read via getCurrent and the test mock returns
  // { current: { id, tags } }. The real jtbd-state.cjs requires a roomDir; when no _mocks seam
  // is provided AND no roomDir is configured (the common navigation API call shape), we treat
  // active JTBD as absent (jtbdScore = 0 across the board) rather than crash on path.join(null).
  const roomDir = typeof options.roomDir === 'string' ? options.roomDir : null;
  const jtbdMod = loadJtbd(roomDir, options._mocks);
  let jtbd = null;
  if (jtbdMod && (options._mocks && options._mocks.jtbd || roomDir)) {
    try {
      jtbd = jtbdMod.getCurrent(roomDir);
    } catch (_) {
      jtbd = null;
    }
  }
  const activeTags = jtbd && jtbd.current && Array.isArray(jtbd.current.tags) ? jtbd.current.tags : [];

  const ranked = allOpps.map((row) => {
    const tags = row.tags_json ? JSON.parse(row.tags_json) : [];
    const hsi = (Number(row.hsi_score) || 0) / 100;
    const depth = distMap.has(row.id) ? distMap.get(row.id) : 99;
    const distScore = 1.0 / (1 + depth);
    const jtbdScore = activeTags.length > 0 ? jaccard(activeTags, tags) : 0;
    const composite = wHsi * hsi + wDist * distScore + wJtbd * jtbdScore;
    return {
      opportunityId: row.id,
      hsiScore: Number(row.hsi_score) || 0,
      graphDistance: depth,
      jtbdMatch: jtbdScore,
      compositeScore: Math.round(composite * 1000) / 1000,
      tags,
      sourcePath: row.source_path,
      explanation: renderExplanation('opportunity', { opportunityId: row.id, hsiBand: hsiBand(row.hsi_score), jtbdMatch: jtbdScore, depth }),
    };
  });
  ranked.sort((a, b) => b.compositeScore - a.compositeScore);
  return ranked.slice(0, topK);
}

/**
 * Phase 116-01 Wave 1 -- room-wide tension candidate query joining JSONL decay state.
 *
 * Returns deterministic-id candidates derived from CONTRADICTS edges (priority 1)
 * with fallback to CONVERGES edges (priority 2) per CONTEXT D-03b. Filters out
 * tension_ids whose JSONL state shows surfacing_count >= 3 OR state IN
 * ('resolved','dropped') so a resolved or decayed tension never re-surfaces.
 *
 * Sync. Defensive. Returns [] on empty / missing graph or missing roomSlug.
 * Reads JSONL state via lib/memory/pending-tension-store.cjs (lazy require so a
 * test substituting that module in require.cache wins).
 *
 * Per RESEARCH OQ-1: this function lives ON the closed navigation surface
 * (re-exported by lib/core/navigation.cjs) so the SessionStart hook reads
 * tensions through the Phase 109 D-06 chokepoint, NOT around it.
 *
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {string} roomId  preserved for API symmetry; unused in v1
 * @param {object} opts
 * @param {string}  opts.roomSlug              required for JSONL state filter
 * @param {number}  [opts.limit=10]            max candidates returned
 * @param {boolean} [opts.includeConvergence]  default true (D-03b priority 2)
 * @returns {Array<object>}
 */
function findSurfaceableTensions(db, roomId, opts) {
  const options = (opts && typeof opts === 'object') ? opts : {};
  const roomSlug = (typeof options.roomSlug === 'string' && options.roomSlug.length > 0)
    ? options.roomSlug
    : null;
  const limit = (Number.isInteger(options.limit) && options.limit > 0) ? options.limit : 10;
  const includeConvergence = (options.includeConvergence !== false); // default true

  if (!db || !roomSlug) return [];

  // Lazy require so tests can mock pending-tension-store via require.cache.
  let pendingStore = null;
  try {
    pendingStore = require('../../memory/pending-tension-store.cjs');
  } catch (_e) {
    pendingStore = null;
  }

  // Build excluded-id Set from JSONL state (D-03b filter).
  const excluded = new Set();
  if (pendingStore && typeof pendingStore.readTensions === 'function') {
    try {
      const entries = pendingStore.readTensions(roomSlug);
      for (const e of entries) {
        if (!e || typeof e.tension_id !== 'string') continue;
        if (e.surfacing_count >= 3 || e.state === 'resolved' || e.state === 'dropped') {
          excluded.add(e.tension_id);
        }
      }
    } catch (_e) {
      // graceful: empty exclusion set on JSONL read failure
    }
  }

  // Deterministic id helper (re-uses pending-tension-store.computeTensionId
  // when available; falls back to inline sha256 if module load failed).
  const computeId = (pendingStore && typeof pendingStore.computeTensionId === 'function')
    ? pendingStore.computeTensionId
    : function (s, t, ty) {
        return require('node:crypto')
          .createHash('sha256')
          .update(String(s) + '|' + String(t) + '|' + String(ty))
          .digest('hex')
          .slice(0, 32);
      };

  // SELECT helper: returns rows for a given edge type, sorted by created_at DESC.
  // edges.created_at lives inside properties JSON (lazygraph schema convention);
  // we use json_extract for the ORDER BY and a LEFT JOIN on nodes to fetch
  // section names (source_section / source_path) for the candidate context.
  function selectEdges(edgeType) {
    try {
      return db.prepare(
        "SELECT e.rowid AS edge_id, e.source AS source_node_id, e.target AS target_node_id, " +
        "e.type AS edge_type, " +
        "COALESCE(json_extract(e.properties, '$.created_at'), 0) AS created_at, " +
        "ns.source_path AS source_section, " +
        "nt.source_path AS target_section " +
        "FROM edges e " +
        "LEFT JOIN nodes ns ON ns.id = e.source " +
        "LEFT JOIN nodes nt ON nt.id = e.target " +
        "WHERE e.type = ? " +
        "ORDER BY COALESCE(json_extract(e.properties, '$.created_at'), 0) DESC " +
        "LIMIT ?"
      ).all(edgeType, limit * 3); // overfetch then filter
    } catch (_e) {
      return [];
    }
  }

  function pushCandidates(rows, tensionType, candidates, seen) {
    for (const r of rows) {
      const tid = computeId(r.source_node_id, r.target_node_id, tensionType);
      if (excluded.has(tid) || seen.has(tid)) continue;
      seen.add(tid);
      candidates.push({
        tension_id: tid,
        tension_type: tensionType,
        source_node_id: r.source_node_id,
        target_node_id: r.target_node_id,
        source_section: r.source_section || '',
        target_section: r.target_section || '',
        edge_id: r.edge_id,
        created_at: r.created_at,
      });
      if (candidates.length >= limit) return true;
    }
    return false;
  }

  const candidates = [];
  const seen = new Set();

  // Priority 1: CONTRADICTS edges DESC.
  pushCandidates(selectEdges('CONTRADICTS'), 'contradiction', candidates, seen);

  // Priority 2: CONVERGES edges DESC (only when CONTRADICTS yielded nothing AND
  // includeConvergence is true). Per D-03b, the fallback fires only on empty.
  if (candidates.length === 0 && includeConvergence) {
    pushCandidates(selectEdges('CONVERGES'), 'convergence', candidates, seen);
  }

  return candidates;
}

/**
 * Phase 124-01 Plan: firstCapturedLastTouchedBySection
 * ----------------------------------------------------
 * For a given section slug (the source_section identity for a folder), return
 * { first_captured_ms, last_touched_ms, total_events } across all memory_event
 * rows scoped to that section (source_path === slug OR source_path LIKE slug/%).
 *
 * Used by lib/core/feynman/timeline-renderer.cjs for the D-05 summary line
 * ("first captured {first_iso}, last touched {last_iso}"). Returns nulls + 0
 * count when the section has zero memory_event rows -- the empty-state cue.
 *
 * Canon Part 9: pure SQL read against the local room.db; zero Brain surface;
 * zero filesystem reads. Canon Part 8-safe by construction.
 */
function firstCapturedLastTouchedBySection(db, sectionSlug) {
  if (!db || typeof db.prepare !== 'function' || typeof sectionSlug !== 'string' || sectionSlug.length === 0) {
    return { first_captured_ms: null, last_touched_ms: null, total_events: 0 };
  }
  try {
    const row = db.prepare(
      "SELECT MIN(created_at) AS first_ms, MAX(created_at) AS last_ms, COUNT(*) AS n " +
      "FROM nodes " +
      "WHERE type = 'memory_event' " +
      "AND (source_path = ? OR source_path LIKE ?)"
    ).get(sectionSlug, sectionSlug + '/%');
    const total = (row && Number.isFinite(row.n)) ? row.n : 0;
    return {
      first_captured_ms: total > 0 && Number.isFinite(row.first_ms) ? row.first_ms : null,
      last_touched_ms: total > 0 && Number.isFinite(row.last_ms) ? row.last_ms : null,
      total_events: total,
    };
  } catch (_) {
    return { first_captured_ms: null, last_touched_ms: null, total_events: 0 };
  }
}

// Phase 415 plan 15 (ROOMHUB-21; owner ruling 7, second half; design 415 slice S5
// "Assumption to change"; design section 10). An assumption is marked for change by an
// inbound edge, INVALIDATES {relation:'revise' or no relation} or CONTRADICTS {relation:'challenge'},
// written through writeEdge. No new prop and no new tool. These two readers derive the
// state; they write nothing and return ids, enums and edge properties only.
//
// Section 10 rule: a challenge edge counts as resolved only when its properties hold a
// resolved word ('kept' or 'replaced') AND resolved_by names a node of type decision whose
// source_path starts with 'gate:' (a gate_answer decision node) AND that node has a
// SOURCED_FROM edge to the assumption (reasoning-write.cjs writes it to the card subject).
// A resolved written any other way leaves the edge open. Residual risk, recorded and not
// closed: a graph_write that copies a real decision id from an earlier answer on the same
// assumption passes this check.
const ASSUMPTION_CHANGE_STATES = Object.freeze(['to_change', 'kept', 'replaced', 'replacement_pending']);
const CHALLENGE_RESOLVED_WORDS = Object.freeze(['kept', 'replaced']);
const _JSON_REL = "(CASE WHEN json_valid(e.properties) THEN json_extract(e.properties, '$.relation') END)";
// Phase 416 L5 (7.1): an INVALIDATES edge marks the assumption when its relation is 'revise' or absent; a
// CONTRADICTS edge still needs relation 'challenge'.
const _CHALLENGE_EDGE_SQL = "((e.type = 'INVALIDATES' AND (" + _JSON_REL + " IS NULL OR " + _JSON_REL + " = 'revise')) OR "
  + "(e.type = 'CONTRADICTS' AND " + _JSON_REL + " = 'challenge'))";
const _ASSUMPTION_KIND_SQL = "(n.type = 'assumption' OR (n.type IN ('claim', 'CausalClaim') AND "
  + "(CASE WHEN json_valid(n.properties) THEN json_extract(n.properties, '$.knowledge_type') END) = 'assumption'))";

function _parseEdgeProps(raw) {
  try {
    const v = JSON.parse(raw || '{}');
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  } catch (_e) {
    return {};
  }
}

function _validResolvedBy(db, resolvedBy, assumptionId) {
  if (typeof resolvedBy !== 'string' || resolvedBy.length === 0) return false;
  const node = db.prepare('SELECT type, source_path FROM nodes WHERE id = ?').get(resolvedBy);
  if (!node || node.type !== 'decision') return false;
  if (typeof node.source_path !== 'string' || !node.source_path.startsWith('gate:')) return false;
  const link = db.prepare("SELECT 1 AS x FROM edges WHERE source = ? AND target = ? AND type = 'SOURCED_FROM'").get(resolvedBy, assumptionId);
  return !!link;
}

// listChallengeEdges(db, assumptionId) -> [{source, target, type, properties, open}]
// The inbound INVALIDATES revise and CONTRADICTS challenge edges, sorted by type then source.
function listChallengeEdges(db, assumptionId) {
  if (typeof assumptionId !== 'string' || assumptionId.length === 0) return [];
  const rows = db.prepare(
    'SELECT e.source AS source, e.target AS target, e.type AS type, e.properties AS properties FROM edges e '
    + 'WHERE e.target = ? AND ' + _CHALLENGE_EDGE_SQL + ' ORDER BY e.type, e.source'
  ).all(assumptionId);
  return rows.map((r) => {
    const props = _parseEdgeProps(r.properties);
    const resolvedWord = CHALLENGE_RESOLVED_WORDS.indexOf(props.resolved) !== -1 ? props.resolved : null;
    const closed = resolvedWord !== null && _validResolvedBy(db, props.resolved_by, assumptionId);
    return { source: r.source, target: r.target, type: r.type, properties: props, open: !closed };
  });
}

// findAssumptionsToChange(db) -> [{id, state, rests_on_it}] sorted by id.
// An assumption-kind node is type assumption, or a claim (or CausalClaim) whose
// knowledge_type is assumption. State, first match wins: replaced (review_status
// superseded or rejected and an inbound SUPERSEDES); replacement_pending (an inbound
// SUPERSEDES and review_status needs_evidence); to_change (at least one open challenge
// edge); kept (every challenge edge resolved 'kept' with a valid resolved_by). A node
// with challenge edges that matches none of these stays visible as to_change. A node
// with no challenge edge and no inbound SUPERSEDES is not listed. rests_on_it holds the
// sources of inbound DEPENDS_ON and ASSUMES edges, sorted.
function findAssumptionsToChange(db) {
  const candidates = db.prepare(
    'SELECT n.id AS id, n.review_status AS review_status FROM nodes n WHERE ' + _ASSUMPTION_KIND_SQL + ' AND ('
    + 'EXISTS (SELECT 1 FROM edges e WHERE e.target = n.id AND ' + _CHALLENGE_EDGE_SQL + ') OR '
    + "EXISTS (SELECT 1 FROM edges s WHERE s.target = n.id AND s.type = 'SUPERSEDES')) ORDER BY n.id"
  ).all();
  const supersededStmt = db.prepare("SELECT 1 AS x FROM edges WHERE target = ? AND type = 'SUPERSEDES' LIMIT 1");
  const restsStmt = db.prepare("SELECT DISTINCT source FROM edges WHERE target = ? AND type IN ('DEPENDS_ON', 'ASSUMES') ORDER BY source");
  const out = [];
  for (const c of candidates) {
    const status = c.review_status;
    const hasSupersedes = !!supersededStmt.get(c.id);
    const challenges = listChallengeEdges(db, c.id);
    let state = null;
    if (hasSupersedes && (status === 'superseded' || status === 'rejected')) state = 'replaced';
    else if (hasSupersedes && status === 'needs_evidence') state = 'replacement_pending';
    else if (challenges.some((e) => e.open)) state = 'to_change';
    else if (challenges.length > 0 && challenges.every((e) => e.properties.resolved === 'kept')) state = 'kept';
    else if (challenges.length > 0) state = 'to_change';
    if (state === null) continue;
    out.push({ id: c.id, state: state, rests_on_it: restsStmt.all(c.id).map((r) => r.source) });
  }
  return out;
}

module.exports = {
  findContradictions,
  findUnsupportedClaims,
  findUnratifiedUnsupportedClaims,
  findIsolatedArtifacts,
  GAP_ID_CAP,
  findBlockingAssumptions,
  findTransitiveSupport,
  SUPPORT_EDGE_TYPES,
  findStaleDecisions,
  findStaleClaims,
  findOpenQuestions,
  findRelevantOpportunities,
  findSurfaceableTensions,
  firstCapturedLastTouchedBySection,
  // Phase 415 plan 15: assumptions to change.
  listChallengeEdges,
  findAssumptionsToChange,
  ASSUMPTION_CHANGE_STATES,
};
