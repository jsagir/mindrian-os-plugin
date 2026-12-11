'use strict';
/*
 * Phase 150.8-01 -- typed-claim: the truth-claim node-write chokepoint for the
 * meeting micro-knowledge DIKW ladder. This is the net-new `claim`-type writer
 * the entire DIKW slice stands on (DIKW-01 / DIKW-03): the Claimify-style 4-pass
 * extraction in the /mos:file-meeting path (Plan 03) calls writeClaimNode per
 * ATOMIC claim, so a transcript that decomposes into K segments mints K claim
 * nodes (the GATE-0 segmentation-authority consequence: extraction drives
 * segmentation, the file-level cascade never fans out per segment).
 *
 * This module is an allow-listed navigation submodule (scripts/check-substrate.cjs
 * regex /^lib\/core\/navigation\// covers it). It takes a db handle owned by the
 * caller (via lib/core/room-db.cjs openRoomDb) EXACTLY like
 * lib/core/navigation/evidence-claim.cjs writeEvidenceClaim and edges.cjs
 * writeEdge: it NEVER requires node:sqlite and NEVER opens room.db itself, so it
 * stays inside the navigation allow-list with zero substrate bypass. Hook-level
 * event logging stays with the CALLER via navigation.logMemoryEvent -- this
 * writer mints the node and nothing else.
 *
 * Canon Part 9 role 5 (the human gate): a claim is a TRUTH-CLAIM node in the
 *   closed set {claim, CausalClaim, assumption, decision, opportunity} -- it
 *   asserts something about the venture's world. So it lands review_status
 *   'proposed' and is NEVER auto-confirmed by an agent. Promotion to 'confirmed'
 *   requires a human APPROVE at a Decision Gate (routed through
 *   navigation.confirmNode in Plan 04). This is NOT carved out by the Part 9 v1.5
 *   audit-node carve-out -- it is a real truth claim, not system bookkeeping.
 *
 * Canon Part 8: zero network surface. Pure LOCAL SQLite over a caller-owned
 *   handle. No Brain calls; no transcript content ever leaves the room. Only the
 *   knowledge_type enum handle may ride to Brain downstream; the prose stays local.
 *
 * Schema discipline (the D-10 additive-JSON precedent, mirroring
 *   evidence-claim.cjs:90-100): knowledge_type, text, conditions,
 *   counter_conditions, valid_from, valid_until, source_speaker, source_segment,
 *   and the optional AMB-01 disambiguation marker are ALL additive keys inside the
 *   properties TEXT blob -- NEVER DDL columns. The `text` key is the atomic claim
 *   sentence itself: it is validated as mandatory (invalid_text below) and is
 *   persisted here so the read side (the tri-modal index props.text check) can
 *   extract the claim's content. review_status is the ONLY CHECK-constrained column
 *   (lib/core/migrations/phase-109-nodes-provenance.cjs); knowledge_type stays
 *   OUT of DDL. Zero ALTER TABLE, zero new migration file.
 *
 * Quick 261211-j90 (handoff item 4, "claims born unconnected"): a claim with a
 *   known source now gets ONE SOURCED_FROM provenance edge to that source, in
 *   the same write unit as the claim node. The source is named by the caller
 *   (sourceNodeId) or, only when the caller opts in (inferSource true), found
 *   from the source segment or the meeting id (resolveClaimSource below). An
 *   inferred source must exist as a node row; a named source may be a node not
 *   filed yet (lib/core/navigation/CONTEXT.md, the legal dangling endpoint).
 *   When the edge write fails, the claim node rolls back with it. Every result
 *   carries a provenance field; a claim with no source says provenance none
 *   and why. The edge goes only through edges.writeEdge, with enum properties.
 *
 * NO em-dashes anywhere in this file (CLAUDE.md HARD RULE).
 */

const crypto = require('node:crypto');
const { insertNode, nodeColumns } = require('../node-insert.cjs');
const writeUnit = require('./write-unit.cjs');
const edges = require('./edges.cjs');

// The closed 6-member knowledge-type enum (CONTEXT in-scope item 1; the DIKW
// taxonomy fact|causal|heuristic|anomaly_cue|mental_model|assumption). A claim's
// knowledge_type MUST validate against this Set; writeClaimNode rejects
// invalid_knowledge_type otherwise. Mirrors the EVIDENCE_TIERS frozen-Set idiom
// in evidence-claim.cjs:48.
const KNOWLEDGE_TYPES = Object.freeze(new Set([
  'fact', 'causal', 'heuristic', 'anomaly_cue', 'mental_model', 'assumption',
]));

// Plan 276-12 (TOOLHON-07), OQ-276-1 ANSWER (b+d, .planning/phases/276-*/
// 276-DECISIONS.md, ratified commit 26083bac): "map at the claim writer,
// cap-comparison deferred". This table replaces the pre-276-12 hardcoded
// `epistemic_type: 'extracted_fact'` constant that used to collapse all 6
// KNOWLEDGE_TYPES members onto ONE node-insert.cjs epistemic_type -- see
// writeClaimNode below. Placement here (next to KNOWLEDGE_TYPES, not inside
// node-insert.cjs's generic fail-closed gate) honors node-insert.cjs:110-112's
// own comment that per-writer mapping belongs at the call site.
//
// STATUS: the table's ROW CONTENT is executor-proposed (276-DECISIONS.md
// marks it "PROPOSED, not navigator-ratified" -- only the placement and the
// single-direction scope are ratified). Every value is a member of
// node-insert.cjs's ALLOWED_EPISTEMIC_TYPES; the operator-cap comparison
// against lib/conversation/operator.cjs's EPISTEMIC_LEVELS is a NAMED
// follow-up owned by plan 276-16's close-out, not built here.
const KNOWLEDGE_TYPE_TO_EPISTEMIC_TYPE = Object.freeze({
  fact: 'extracted_fact',
  causal: 'derived_fact',
  heuristic: 'interpretation',
  anomaly_cue: 'observation',
  mental_model: 'model_derived_assertion',
  assumption: 'assumption',
});

// Phase 223-02 (Req 4): the props keys writeClaimNode OWNS. An optional
// extraProps bag (the conclusion marker kind/topic/topic_hash + the G-1
// provenance tag pipeline/run_id) may merge additive keys into the props blob,
// but it may NEVER override these fixed provenance keys -- exactly the
// typed-opportunity.cjs protected-key discipline. knowledge_type + text are the
// validated truth-claim identity; overriding them through a side bag would let a
// caller mislabel a claim. review_status / type are never props keys at all, so
// they can never be reached through extraProps either.
//
// Phase 358-02 (Rome B1, navigator ruling 2026-09-23): 'verification' joined
// this list. The B1 checking record is owned by
// lib/core/navigation/verification.cjs, whose recordClaimVerification is its
// only writer; an extraProps bag can never write, replace or forge it.
const PROTECTED_CLAIM_KEYS = Object.freeze([
  'knowledge_type', 'text', 'conditions', 'counter_conditions',
  'valid_from', 'valid_until', 'source_speaker', 'source_segment', 'disambiguation',
  'verification',
  // Claim-writer integrity fix (2026-12-02, owner decision): the version link
  // is owned by this writer. version_of names the first (base) claim and
  // previous_version names the closed head. An extraProps bag can never forge
  // or move either one.
  'version_of', 'previous_version',
]);

// Phase 358-02 (B1-03, the verification-wipe fix): the props keys a re-file
// must carry forward from the existing row because a DIFFERENT writer owns
// them. An explicit named list, deliberately NOT "preserve every old key",
// so no other writer's semantics change by accident.
const CARRY_FORWARD_CLAIM_KEYS = Object.freeze(['verification']);

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

// CLAIM_NODE_ID(sessionId, segmentKey) -- the idempotent id-minter. Re-filing
// the same segment in the same session is an UPSERT, not a duplicate. Node id
// 'claim:'+sid+':'+hash, where hash is the first 32 hex characters (128 bits)
// of SHA-256 over the full segment key.
//
// Claim-writer integrity fix (2026-12-02): the earlier hash was an unsigned
// 32-bit 31-multiplier polynomial. It collided on short ASCII keys ("Aa" and
// "BB" both gave 0x840), so two different segments in one session shared one
// node id and the second claim overwrote the first. LEGACY_CLAIM_NODE_ID keeps
// the old formula only so writeClaimNode can find a row written before the
// fix (and re-use it only when that row's own segment key matches).
function CLAIM_NODE_ID(sessionId, segmentKey) {
  const sid = typeof sessionId === 'string' && sessionId.length > 0 ? sessionId : 'nosession';
  const key = typeof segmentKey === 'string' && segmentKey.length > 0 ? segmentKey : 'noseg';
  const hash = crypto.createHash('sha256').update(key, 'utf8').digest('hex').slice(0, 32);
  return 'claim:' + sid + ':' + hash;
}

// The pre-fix id formula. Used ONLY to find a row written before the fix.
function LEGACY_CLAIM_NODE_ID(sessionId, segmentKey) {
  const sid = typeof sessionId === 'string' && sessionId.length > 0 ? sessionId : 'nosession';
  const key = typeof segmentKey === 'string' && segmentKey.length > 0 ? segmentKey : 'noseg';
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return 'claim:' + sid + ':' + hash.toString(16);
}

// Review states a human has ratified. A text change on a claim in one of these
// states never overwrites it; the new text becomes a new proposed version.
const RATIFIED_STATUSES = Object.freeze(new Set(['confirmed', 'validated']));

// Event time -> epoch ms. A finite number is taken as epoch ms; a non-empty
// string goes through Date.parse ('2026-11-30' or a full ISO time). Anything
// else gives undefined, and insertNode then uses the filing time.
function toEpochMs(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === 'string' && v.trim().length > 0) {
    const ms = Date.parse(v.trim());
    if (Number.isFinite(ms)) return ms;
  }
  return undefined;
}

function parseProps(raw) {
  try {
    const p = typeof raw === 'string' ? JSON.parse(raw) : null;
    return isPlainObject(p) ? p : null;
  } catch (_e) {
    return null;
  }
}

// The id of the logical claim for this (session, segment key). A row under the
// SHA-256 id wins. Else a pre-fix row under the legacy 32-bit id is re-used
// ONLY when its stored segment key equals this one, so a legacy collision can
// never capture a different segment. Else the SHA-256 id (a new claim).
function resolveBaseId(db, sid, segmentKey, sourceSegment, text) {
  const id = CLAIM_NODE_ID(sid, segmentKey);
  try {
    if (db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(id)) return id;
    const legacyId = LEGACY_CLAIM_NODE_ID(sid, segmentKey);
    const legacy = db.prepare('SELECT properties FROM nodes WHERE id = ?').get(legacyId);
    const lp = legacy ? parseProps(legacy.properties) : null;
    if (lp) {
      const hasSeg = typeof sourceSegment === 'string' && sourceSegment.length > 0;
      const same = hasSeg
        ? lp.source_segment === sourceSegment
        : ((lp.source_segment === '' || lp.source_segment === undefined) && lp.text === text);
      if (same) return legacyId;
    }
  } catch (_e) {
    // A lookup failure falls through to the collision-resistant id.
  }
  return id;
}

// The current version (head) of the logical claim baseId: the base row while
// it is still open, else the newest open row that names it in version_of.
// Returns null when no row exists yet. The SELECT is built from the columns
// the table really has, so a legacy 3-column nodes table still resolves its
// head (and the verification carry-forward keeps working there).
function resolveHead(db, baseId, cols) {
  const want = ['review_status', 'source_path', 'valid_from', 'invalidated_at'].filter((c) => cols.has(c));
  const select = 'SELECT id, properties' + want.map((c) => ', ' + c).join('') + ' FROM nodes ';
  const base = db.prepare(select + 'WHERE id = ?').get(baseId);
  if (!base) return null;
  if (!cols.has('invalidated_at') || base.invalidated_at === undefined || base.invalidated_at === null) return base;
  const next = db.prepare(
    select +
    // Quick 261202-ijz (S5): json_valid guard. One row with malformed properties anywhere in nodes made a bare
    // json_extract throw "malformed JSON" for the whole scan. Properties are stored as TEXT JSON
    // (typeof text, json_valid 1, verified before this change), so the guard skips only a damaged row.
    "WHERE CASE WHEN json_valid(properties) THEN json_extract(properties, '$.version_of') END = ? AND invalidated_at IS NULL " +
    'ORDER BY created_at DESC, rowid DESC LIMIT 1'
  ).get(baseId);
  return next || base;
}

// Quick 261211-j90: the provenance link. Bounds keep every lookup a single
// primary-key read (T-j90-02, T-j90-06).
const MAX_SOURCE_NODE_ID_LENGTH = 300;
const MEETING_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/;
const ARTIFACT_TOKEN_RE = /^[0-9a-f]{12}$/;
const MAX_ARTIFACT_TOKENS = 8;
const ORIGIN_RE = /^[a-z][a-z0-9_]{0,39}$/;
const DEFAULT_PROVENANCE_ORIGIN = 'claim_writer';
const PROVENANCE_VIAS = Object.freeze(new Set([
  'source_node_id', 'source_segment_node', 'meeting_artifact', 'source_segment_artifact',
]));
const PROVENANCE_NONE_REASONS = Object.freeze(new Set([
  'no_source_named', 'source_segment_unresolved', 'meeting_artifact_not_found', 'source_ambiguous', 'self_source',
]));

// The id column only, so a legacy 3-column nodes table also answers.
function nodeExists(db, id) {
  return !!db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(id);
}

// The meeting artifact candidates, in order: the filed transcript, the meeting
// folder node, the summary.
function meetingArtifactCandidates(meetingId) {
  return [
    'meetings/' + meetingId + '/transcript',
    'meetings/' + meetingId,
    'meetings/' + meetingId + '/summary',
  ];
}

// resolveClaimSource(db, { sourceNodeId, sourceSegment, meetingId, inferSource, selfId })
// Read-only over the caller handle. Resolution order (PD-4):
//   (1) sourceNodeId: links even when no node row exists (target_found false);
//       never falls through to inference.
//   (2) inferSource and sourceSegment equal to an existing node id.
//   (3) inferSource and a meeting id (meetingId, else the sourceSegment text
//       before the first '#t'), checked against meetingArtifactCandidates. A
//       parsed meeting id with no candidate row stops here (meeting_artifact_not_found).
//   (4) inferSource and 12-character lowercase hex tokens in sourceSegment
//       (at most MAX_ARTIFACT_TOKENS checked) that match an existing
//       claim:artifact:<token> node; exactly one distinct hit links.
// Returns { linked:true, target_id, via, target_found } or
// { linked:false, reason, meeting_id? }. Never links a claim to itself.
function resolveClaimSource(db, opts) {
  const o = isPlainObject(opts) ? opts : {};
  const selfId = typeof o.selfId === 'string' ? o.selfId : null;
  if (typeof o.sourceNodeId === 'string' && o.sourceNodeId.length > 0) {
    if (o.sourceNodeId === selfId) return { linked: false, reason: 'self_source' };
    return { linked: true, target_id: o.sourceNodeId, via: 'source_node_id', target_found: nodeExists(db, o.sourceNodeId) };
  }
  if (o.inferSource !== true) return { linked: false, reason: 'no_source_named' };
  const seg = (typeof o.sourceSegment === 'string' && o.sourceSegment.length > 0) ? o.sourceSegment : null;
  if (seg !== null && seg.length <= MAX_SOURCE_NODE_ID_LENGTH && nodeExists(db, seg)) {
    if (seg === selfId) return { linked: false, reason: 'self_source' };
    return { linked: true, target_id: seg, via: 'source_segment_node', target_found: true };
  }
  let meetingId = null;
  if (typeof o.meetingId === 'string' && MEETING_ID_RE.test(o.meetingId)) {
    meetingId = o.meetingId;
  } else if (seg !== null) {
    const cut = seg.indexOf('#t');
    if (cut > 0 && MEETING_ID_RE.test(seg.slice(0, cut))) meetingId = seg.slice(0, cut);
  }
  if (meetingId !== null) {
    for (const cand of meetingArtifactCandidates(meetingId)) {
      if (cand !== selfId && nodeExists(db, cand)) {
        return { linked: true, target_id: cand, via: 'meeting_artifact', target_found: true };
      }
    }
    return { linked: false, reason: 'meeting_artifact_not_found', meeting_id: meetingId };
  }
  if (seg === null) return { linked: false, reason: 'no_source_named' };
  const tokens = [];
  for (const t of seg.split(/[^A-Za-z0-9]+/)) {
    if (!ARTIFACT_TOKEN_RE.test(t) || tokens.indexOf(t) !== -1) continue;
    tokens.push(t);
    if (tokens.length >= MAX_ARTIFACT_TOKENS) break;
  }
  const hits = [];
  for (const t of tokens) {
    const id = 'claim:artifact:' + t;
    if (id !== selfId && nodeExists(db, id)) hits.push(id);
  }
  if (hits.length === 1) return { linked: true, target_id: hits[0], via: 'source_segment_artifact', target_found: true };
  if (hits.length > 1) return { linked: false, reason: 'source_ambiguous' };
  return { linked: false, reason: 'source_segment_unresolved' };
}

// A meeting_date value the remedy may echo: date and time characters only, 64 at most (no newline, no backtick).
const SAFE_MEETING_DATE_RE = /^[0-9A-Za-z:+. \/_-]{1,64}$/;
// provenancePlain(provenance, opts) -> one plain ASCII sentence for a provenance none, or for a linked source
// whose node is not in the graph yet; null for a found linked source. claim.cjs and tool-router.cjs share this
// one table. Quick 261211-n4v: opts.meetingDate (the meeting_date of the call, echoed only when it is a safe date
// text) and the meeting_date step change only the meeting_artifact_not_found text.
function provenancePlain(provenance, opts) {
  if (!isPlainObject(provenance)) return null;
  if (provenance.status === 'linked') {
    if (provenance.target_found === false) {
      return 'The provenance link is kept, but its source node is not in the room graph yet. ' +
        'The link is whole once that node is filed or indexed.';
    }
    return null;
  }
  const mid = (typeof provenance.meeting_id === 'string' && MEETING_ID_RE.test(provenance.meeting_id))
    ? provenance.meeting_id : 'this meeting';
  switch (provenance.reason) {
    case 'no_source_named':
      return 'No source was named, so this claim has no provenance link. ' +
        'Name one with source_node_id, for example the reasoning_node.node_id of an artifact_file receipt.';
    case 'source_segment_unresolved':
      return 'The source_segment does not name a node in this room graph, so this claim has no provenance link. ' +
        'Name the source with source_node_id.';
    case 'meeting_artifact_not_found': {
      const md = isPlainObject(opts) && typeof opts.meetingDate === 'string' && SAFE_MEETING_DATE_RE.test(opts.meetingDate)
        ? opts.meetingDate : 'the meeting time in ISO with its offset, for example 2026-12-09T10:00:00+02:00';
      return 'No filed artifact for meeting ' + mid + ' is in the room graph, so this claim has no provenance link. ' +
        'To link it, file the transcript with artifact_file (section meetings, filename ' + (mid === 'this meeting' ? '<meeting_id>' : mid) + '/transcript); start its content with a frontmatter block that holds meeting_date: ' + md + ' (without it, a meeting id that starts with YYYY-MM-DD gives the date only); then file the claim again with the same meeting_id, segment and claim_index; the re-file updates this claim and adds the link.';
    }
    case 'source_ambiguous':
      return 'The source_segment names more than one filed artifact, so no provenance link was written. ' +
        'Name the one source with source_node_id.';
    case 'self_source':
      return 'The named source is this claim itself, so no provenance link was written. ' +
        'Name the node the claim came from.';
    default:
      return 'This claim has no provenance link.';
  }
}

// writeClaimNode(db, params) -- UPSERT a typed truth-claim node.
//
// params = { knowledge_type, text, sessionId, sourceSegment?, sourceSpeaker?,
//   conditions?, counter_conditions?, valid_from?, valid_until?, disambiguation? }.
// type 'claim', created_by 'system', review_status 'proposed' (NEVER confirmed --
// Canon Part 9 role 5). The DO UPDATE SET clause EXCLUDES review_status so a
// human-confirmed claim re-projected by the extraction stays confirmed
// (no-downgrade, copied verbatim from memory-artifacts.cjs writeDecisionNode).
// Phase 358-02 (B1-03): a re-file carries CARRY_FORWARD_CLAIM_KEYS forward
// from the existing row (Phase 358 B1, the verification-wipe fix).
// eventTime (optional, an ISO string or epoch ms; for a meeting, the meeting
// date): it becomes nodes.valid_from on INSERT. Absent: the filing time.
// Version rule (owner decision 2026-12-02): a re-file that CHANGES the text of
// a claim whose head is confirmed or validated never rewrites that row. The
// old row keeps its text, review_status, confirmed_by and confirmed_at and is
// closed in time (valid_to, invalidated_at). The new text is a NEW node at
// review_status proposed that waits for review. The link is in properties
// (version_of = base id, previous_version = closed head id), NOT an edge:
// only supersede() writes supersession (SUPER-01, Canon Part 9). A claim that
// is still proposed updates in place under the same id, as before.
// Quick 261211-j90 (provenance): optional sourceNodeId (string, 1 to 300
// characters), inferSource (boolean, opt-in), meetingId (string) and
// provenanceOrigin (enum string, default 'claim_writer'). Inside the same
// write unit, after the node write, resolveClaimSource runs; a resolved source
// gets one SOURCED_FROM edge through edges.writeEdge. An edge failure rolls
// the node back (reason claim_provenance_write_failed). The result always
// carries provenance: { status:'linked', edge_type, target_id, via,
// target_found } or { status:'none', reason, meeting_id? }. A caller that
// passes none of these keeps its exact edge set (no edge from this writer).
// Defensive: never throws on caller input; returns { ok:false, reason } on failure.
// One exception (quick 261202-ijz): it throws WriteUnitBusyError when the write lock stays busy after the bounded
// retry. That is an environment failure, not a caller mistake, so no caller can mistake a busy room for a
// written claim.
function writeClaimNode(db, params) {
  if (!isPlainObject(params)) {
    return { ok: false, reason: 'invalid_params' };
  }
  const {
    knowledge_type, text, sessionId, sourceSegment, sourceSpeaker,
    conditions, counter_conditions, valid_from, valid_until, disambiguation,
    extraProps, eventTime, sourceNodeId, inferSource, meetingId, provenanceOrigin,
  } = params;
  if (typeof knowledge_type !== 'string' || !KNOWLEDGE_TYPES.has(knowledge_type)) {
    return { ok: false, reason: 'invalid_knowledge_type', detail: String(knowledge_type).slice(0, 40) };
  }
  if (typeof text !== 'string' || text.length === 0) {
    return { ok: false, reason: 'invalid_text' };
  }
  // Quick 261211-j90: a named source is validated before any write.
  if (sourceNodeId !== undefined && sourceNodeId !== null
    && (typeof sourceNodeId !== 'string' || sourceNodeId.length === 0 || sourceNodeId.length > MAX_SOURCE_NODE_ID_LENGTH)) {
    return { ok: false, reason: 'invalid_source_node_id' };
  }
  const provOrigin = (typeof provenanceOrigin === 'string' && ORIGIN_RE.test(provenanceOrigin))
    ? provenanceOrigin : DEFAULT_PROVENANCE_ORIGIN;
  const provMeetingId = (typeof meetingId === 'string' && MEETING_ID_RE.test(meetingId)) ? meetingId : undefined;
  // Additive JSON props ONLY (the D-10 precedent). Every temporal + provenance
  // field defaults to '' so the shape is stable; knowledge_type rides the same
  // blob, never a column.
  const props = {
    knowledge_type: knowledge_type,
    text: text,
    conditions: typeof conditions === 'string' ? conditions : '',
    counter_conditions: typeof counter_conditions === 'string' ? counter_conditions : '',
    // Phase 348 (SUPER-10 / D-06): display-only. Nothing determines a claim's
    // truth-state or closes it based on these two strings. The AUTHORITATIVE
    // validity window is the integer column pair nodes.valid_from /
    // nodes.valid_to (plus nodes.invalidated_at), added by
    // lib/core/migrations/phase-160-nodes-bitemporal.cjs, because those are
    // what the shipped readers actually read: lib/core/temporal/
    // supersession.cjs closes A.valid_to against B.valid_from THE COLUMN, and
    // lib/core/temporal/point-in-time.cjs::queryAsOf answers as-of questions
    // from the same columns. Two mismatches a reader will otherwise trip
    // over, layered on top of each other: the props pair here is named
    // valid_from / valid_UNTIL while the column pair is named valid_from /
    // valid_TO, and these props are STRINGS while the columns are INTEGERS.
    // The consequence, stated plainly rather than left implied: a
    // meeting-stated expiry captured here does NOT close a claim today, and
    // will not until a future phase gives it a consumer -- writing it here
    // is capture, not enforcement.
    //
    // One heuristic exception exists, named here rather than hidden:
    // lib/core/leverage-scan.cjs's Meadows Level-9 ("Delays") signature
    // checks only WHETHER these two keys are non-null
    // (json_extract(properties, '$.valid_from'/'$.valid_until') IS NOT NULL)
    // as a leverage-scoring nudge. It never reads their VALUE and never
    // closes or truth-gates a claim from them, so it does not compete with
    // the columns above as an authority and does not change this ruling.
    //
    // No third representation is added. If a future phase wants a stated
    // expiry to take effect, it PARSES these strings into the existing
    // columns at write time; it does not mint a fifth field name. That
    // reverse path is WD-348-2 in docs/SUPERSESSION-CONTRACT.md.
    valid_from: typeof valid_from === 'string' ? valid_from : '',
    valid_until: typeof valid_until === 'string' ? valid_until : '',
    source_speaker: typeof sourceSpeaker === 'string' ? sourceSpeaker : '',
    source_segment: typeof sourceSegment === 'string' ? sourceSegment : '',
  };
  // AMB-01: the disambiguation marker is a PURELY ADDITIVE optional key consumed
  // by the Plan 03 ambiguous-queue (disambiguation:'ambiguous'). It is NOT a new
  // review_status member (the closed status set has no 'ambiguous'). Set only
  // when the caller supplies a non-empty string, so the shape is byte-identical
  // when absent.
  if (typeof disambiguation === 'string' && disambiguation.length > 0) {
    props.disambiguation = disambiguation;
  }
  // Phase 223-02 (Req 4): the OPTIONAL additive extraProps bag. The protected-key
  // filter runs BEFORE the merge, so an extraProps bag can carry the conclusion
  // marker (kind/topic/topic_hash) and the G-1 provenance tag (pipeline/run_id)
  // WITHOUT overriding knowledge_type / text / any fixed provenance key and
  // WITHOUT a new node type or schema change. A non-plain-object bag is ignored,
  // and when extraProps is ABSENT the props shape is byte-identical to the
  // pre-223 writer -- every existing caller is unaffected.
  if (isPlainObject(extraProps)) {
    for (const k of Object.keys(extraProps)) {
      if (PROTECTED_CLAIM_KEYS.indexOf(k) === -1) props[k] = extraProps[k];
    }
  }
  // Idempotency key off the segment (or the claim text when no segment id is
  // supplied) so re-filing the same atomic claim UPSERTs rather than duplicating.
  // Computed here, ABOVE the properties serialization below, so the
  // carry-forward prior-row read (which needs nodeId) can run before props
  // is turned into JSON.
  const sid = typeof sessionId === 'string' && sessionId.length > 0 ? sessionId : 'nosession';
  const segmentKey = (typeof sourceSegment === 'string' && sourceSegment.length > 0) ? sourceSegment : text;
  let sourcePath = 'meeting:' + sid + ':' + (typeof sourceSegment === 'string' ? sourceSegment : 'inline');
  // Event time (for a meeting: the meeting date). It sets nodes.valid_from on
  // INSERT through insertNode; absent, insertNode uses the filing time.
  const eventMs = toEpochMs(eventTime);

  // Quick 261202-ijz (SQLite graph mending rule, navigator 2026-12-02): the version path is ONE atomic unit that
  // fails closed. node:sqlite's DatabaseSync has no nested-transaction support, so the unit is a SAVEPOINT when
  // the caller already holds a transaction (the caller keeps COMMIT/ROLLBACK, and a failure here rolls back to
  // the mark, never half a version) and BEGIN IMMEDIATE otherwise. A busy or locked BEGIN is retried a bounded
  // number of times, then writeClaimNode throws WriteUnitBusyError. It NEVER runs a write outside a transaction.
  // This replaces the Phase 358-02 CR-01 fallback that set owns = false on a failed BEGIN and wrote anyway,
  // which could leave a claim family with two current rows. See lib/core/navigation/write-unit.cjs.
  let unit;
  try {
    unit = writeUnit.openWriteUnit(db, 'typed_claim_write');
  } catch (e) {
    if (writeUnit.isBusyError(e)) {
      throw writeUnit.asWriteUnitBusyError(e, e && typeof e.attempts === 'number' ? e.attempts : 0);
    }
    return { ok: false, reason: 'claim_tx_open_failed', detail: String((e && e.message) || '').slice(0, 80) };
  }
  let nodeId;
  let closedHead = null;
  let provenance = null;
  try {
    const cols = nodeColumns(db);
    // Claim-writer integrity fix (2026-12-02, owner decision): find the
    // logical claim and its current version (head). When a human has
    // ratified the head and the text changed, the old text is kept as a
    // version: the head keeps its text and status and is closed (valid_to,
    // invalidated_at), and the new text becomes a NEW proposed node that
    // waits for review. A head that is still proposed is updated in place.
    let baseId = resolveBaseId(db, sid, segmentKey, sourceSegment, text);
    // Quick 261211-m7q (D15): a meeting key filed with inferSource names one claim of one meeting in one room,
    // whatever the session. When this session has no row for it, the base row of the same key from any session
    // is the claim (meetingKeyBaseId). New nodes keep this session's prefix; no id is rewritten. A lookup
    // failure never means "no row": it aborts the unit (claim_identity_unresolved).
    if (inferSource === true && isMeetingKeyFor(sourceSegment, meetingId)) {
      try {
        if (!nodeExists(db, baseId)) {
          const shared = meetingKeyBaseId(db, sourceSegment, cols);
          if (shared !== null) baseId = shared;
        }
      } catch (ie) {
        const tagged = new Error('claim_identity_unresolved');
        tagged.claimIdentityUnresolved = true;
        tagged.identityCause = ie;
        throw tagged;
      }
    }
    // A head read that fails never means "no head": the writer would then upsert onto a closed ratified row.
    // The failure rolls the unit back and returns claim_head_unresolved (S5).
    let head = null;
    try {
      head = resolveHead(db, baseId, cols);
    } catch (he) {
      const tagged = new Error('claim_head_unresolved');
      tagged.claimHeadUnresolved = true;
      tagged.headCause = he;
      throw tagged;
    }
    const headProps = head ? parseProps(head.properties) : null;
    const textChanged = !!(headProps && typeof headProps.text === 'string' && headProps.text !== text);
    if (head && textChanged && RATIFIED_STATUSES.has(head.review_status)) {
      closedHead = head;
      // Deterministic per (head, new text): re-filing the same new text
      // finds this node as the head and upserts it, never a third node.
      nodeId = CLAIM_NODE_ID(sid, segmentKey + '\u001fversion\u001f' + head.id + '\u001f' + text);
      props.version_of = baseId;
      props.previous_version = head.id;
      // Both versions share the logical key, so queryAsOf finds either one.
      if (typeof head.source_path === 'string' && head.source_path.length > 0) {
        sourcePath = head.source_path;
      }
      // A new version does NOT carry the old version's verification: the
      // check was made against other text.
    } else {
      nodeId = head ? head.id : baseId;
      if (head && head.id !== baseId) {
        props.version_of = baseId;
        if (headProps && typeof headProps.previous_version === 'string') {
          props.previous_version = headProps.previous_version;
        }
      }
      // Carry the existing row's CARRY_FORWARD_CLAIM_KEYS forward. This runs
      // AFTER the protected extraProps merge above, so the stored record
      // always wins over anything an extraProps bag tried to smuggle in under
      // the same key. A read or parse failure here (T-358-10, a malformed
      // prior properties blob) is swallowed: a carry-forward read never
      // blocks the claim write.
      if (headProps) {
        for (const k of CARRY_FORWARD_CLAIM_KEYS) {
          if (isPlainObject(headProps[k])) props[k] = headProps[k];
        }
      }
    }

    let propsJson;
    try {
      propsJson = JSON.stringify(props);
    } catch (_e) {
      writeUnit.abortWriteUnit(db, unit);
      return { ok: false, reason: 'properties_serialize_failed' };
    }

    // review_status='proposed' on INSERT (TRUTH-CLAIM: never auto-confirmed).
    // insertNode's DO UPDATE clause never touches review_status or confidence,
    // so a human-confirmed claim re-projected by the system stays confirmed
    // (no downgrade). That no-downgrade guarantee now lives inside insertNode.
    insertNode(db, nodeId, 'claim', propsJson, {
      source_path: sourcePath,
      created_by: 'system',
      confidence: 1.0,
      review_status: 'proposed',
      // Plan 276-12 (TOOLHON-07), OQ-276-1: per-knowledge_type mapping via
      // KNOWLEDGE_TYPE_TO_EPISTEMIC_TYPE above, replacing the pre-276-12
      // hardcoded 'extracted_fact' constant (R17-02, Task 4 Decision 4) that
      // collapsed all 6 KNOWLEDGE_TYPES onto one epistemic_type. Always a
      // hit: knowledge_type already validated against KNOWLEDGE_TYPES above,
      // and every KNOWLEDGE_TYPES member has a row in the mapping table.
      epistemic_type: KNOWLEDGE_TYPE_TO_EPISTEMIC_TYPE[knowledge_type],
      valid_from: eventMs,
    });
    if (closedHead && cols.has('valid_to') && cols.has('invalidated_at')) {
      // Close the old version. Its text, review_status, confirmed_by,
      // confirmed_at and properties stay as they are. valid_to is the new
      // version's valid_from when that is later than the old valid_from,
      // else now. A pre-fix NULL valid_from on the old row is healed with
      // its own created_at (the Phase-160 backfill rule).
      const now = Date.now();
      let validTo = now;
      if (cols.has('valid_from')) {
        const nv = db.prepare('SELECT valid_from FROM nodes WHERE id = ?').get(nodeId);
        const newFrom = nv && typeof nv.valid_from === 'number' ? nv.valid_from : null;
        const oldFrom = typeof closedHead.valid_from === 'number' ? closedHead.valid_from : null;
        if (newFrom !== null && (oldFrom === null || newFrom > oldFrom)) validTo = newFrom;
      }
      db.prepare(
        'UPDATE nodes SET valid_to = ?, invalidated_at = ?' +
        (cols.has('valid_from') ? ', valid_from = COALESCE(valid_from, created_at)' : '') +
        ' WHERE id = ? AND invalidated_at IS NULL'
      ).run(validTo, now, closedHead.id);
    }
    // Quick 261211-j90: the provenance edge, inside the same write unit.
    const src = resolveClaimSource(db, {
      sourceNodeId: (typeof sourceNodeId === 'string') ? sourceNodeId : undefined,
      sourceSegment: sourceSegment,
      meetingId: provMeetingId,
      inferSource: inferSource === true,
      selfId: nodeId,
    });
    if (src.linked) {
      // Quick 261211-k2m: the one provenance edge writer (also used by the repair).
      const er = writeProvenanceEdge(db, nodeId, src.target_id, src.via, provOrigin);
      if (!er || er.ok !== true) {
        const tagged = new Error('claim_provenance_write_failed');
        tagged.claimProvenanceFailed = true;
        tagged.edgeReason = String((er && er.reason) || 'edge_write_failed');
        throw tagged;
      }
      provenance = { status: 'linked', edge_type: 'SOURCED_FROM', target_id: src.target_id, via: src.via, target_found: src.target_found };
    } else {
      provenance = { status: 'none', reason: src.reason };
      if (typeof src.meeting_id === 'string') provenance.meeting_id = src.meeting_id;
    }
    writeUnit.commitWriteUnit(db, unit);
  } catch (e) {
    writeUnit.abortWriteUnit(db, unit);
    if (e && e.claimProvenanceFailed === true) {
      return { ok: false, reason: 'claim_provenance_write_failed', detail: e.edgeReason };
    }
    if (e && e.claimIdentityUnresolved === true) {
      if (writeUnit.isBusyError(e.identityCause)) throw writeUnit.asWriteUnitBusyError(e.identityCause, unit.attempts);
      return { ok: false, reason: 'claim_identity_unresolved' };
    }
    if (e && e.claimHeadUnresolved === true) {
      if (writeUnit.isBusyError(e.headCause)) throw writeUnit.asWriteUnitBusyError(e.headCause, unit.attempts);
      return { ok: false, reason: 'claim_head_unresolved' };
    }
    if (writeUnit.isBusyError(e)) throw writeUnit.asWriteUnitBusyError(e, unit.attempts);
    return { ok: false, reason: 'claim_write_failed', detail: String((e && e.message) || '').slice(0, 80) };
  }
  const result = { ok: true, node_id: nodeId, knowledge_type: knowledge_type };
  if (closedHead) result.previous_version = closedHead.id;
  result.provenance = provenance;
  return result;
}

// Quick 261211-k2m: the via values a provenance edge may carry. PROVENANCE_VIAS (the claim writer) plus
// 'filed_artifact' (the artifact_file link, reasoning-write.cjs). No new via value.
const PROVENANCE_EDGE_VIAS = Object.freeze(new Set(Array.from(PROVENANCE_VIAS).concat(['filed_artifact'])));

// writeProvenanceEdge(db, claimId, targetId, via, origin) -> the one SOURCED_FROM provenance edge writer.
// Quick 261211-k2m (KD-8): writeClaimNode and lib/core/claim-provenance-repair.cjs both write through it, so
// every provenance edge carries exactly { relation:'sourced_from', origin, via } (Canon Part 8: enum values,
// never claim text). claimId and targetId are strings of 1 to 300 characters and differ; via is a member of
// PROVENANCE_EDGE_VIAS; an origin that does not match ORIGIN_RE falls back to 'claim_writer'. A bad argument
// returns { ok:false, reason:'invalid_provenance_link' } and writes nothing. Otherwise it returns the
// edges.writeEdge result unchanged. No review_status is passed, so the edge stays NULL (Canon Part 9).
// The caller owns the write unit.
function writeProvenanceEdge(db, claimId, targetId, via, origin) {
  const okId = (v) => typeof v === 'string' && v.length > 0 && v.length <= MAX_SOURCE_NODE_ID_LENGTH;
  if (!okId(claimId) || !okId(targetId) || claimId === targetId
    || typeof via !== 'string' || !PROVENANCE_EDGE_VIAS.has(via)) {
    return { ok: false, reason: 'invalid_provenance_link' };
  }
  const o = (typeof origin === 'string' && ORIGIN_RE.test(origin)) ? origin : DEFAULT_PROVENANCE_ORIGIN;
  return edges.writeEdge(db, {
    source_id: claimId,
    target_id: targetId,
    edge_type: 'SOURCED_FROM',
    properties: { relation: 'sourced_from', origin: o, via: via },
  });
}

// Quick 261211-m7q: the meeting claim key and the one shared param builder. Placed after writeProvenanceEdge so
// the writeClaimNode line cited in CONTEXT.md does not move.

// <meeting_id>#t<4 to 6 digits>[#c<2 to 3 digits>]: one claim of one meeting turn.
const MEETING_KEY_RE = /^([A-Za-z0-9][A-Za-z0-9._-]{0,199})#t(\d{4,6})(?:#c(\d{2,3}))?$/;

// meetingClaimKey(meetingId, segment, claimIndex) -> the meeting key, or undefined unless meetingId is a
// non-empty string and segment an integer. The turn is padded to 4 digits, the claim index to 2 digits and
// added only when it is an integer (claim-writer integrity fix item 4, 2026-12-02: the key is per claim,
// never the whole context, so two claims of one context do not share a node id).
function meetingClaimKey(meetingId, segment, claimIndex) {
  if (typeof meetingId !== 'string' || meetingId.length === 0 || !Number.isInteger(segment)) return undefined;
  let key = meetingId + '#t' + String(segment).padStart(4, '0');
  if (Number.isInteger(claimIndex)) key += '#c' + String(claimIndex).padStart(2, '0');
  return key;
}

// meetingClaimParams(input) -> the writeClaimNode params of one meeting claim. Used by the MCP meeting tool
// (lib/mcp/tool-router.cjs) and the CLI meeting claims command, so the key and the options cannot drift.
// input = { knowledgeType, text, sessionId, meetingId, segment, claimIndex, speaker, meetingDate, conditions,
// counterConditions, validFrom, validUntil, disambiguation }. It validates nothing and never refuses (the
// meeting tool output stays byte-identical); callers validate, and writeClaimNode checks its own inputs.
function meetingClaimParams(input) {
  const i = isPlainObject(input) ? input : {};
  const meetingProps = {};
  if (typeof i.meetingId === 'string' && i.meetingId.length > 0) meetingProps.meeting_id = i.meetingId;
  if (typeof i.meetingDate === 'string' && i.meetingDate.length > 0) meetingProps.meeting_date = i.meetingDate;
  const out = {
    knowledge_type: i.knowledgeType,
    text: i.text,
    sessionId: i.sessionId,
    sourceSegment: meetingClaimKey(i.meetingId, i.segment, i.claimIndex),
    sourceSpeaker: typeof i.speaker === 'string' ? i.speaker : undefined,
    eventTime: i.meetingDate,
    extraProps: meetingProps,
    // Quick 261211-j90: link the claim to the filed meeting artifact (meetings/<id>/transcript,
    // meetings/<id>, meetings/<id>/summary) when one is in the room graph.
    inferSource: true,
    meetingId: i.meetingId,
    provenanceOrigin: 'file_meeting',
  };
  if (typeof i.conditions === 'string') out.conditions = i.conditions;
  if (typeof i.counterConditions === 'string') out.counter_conditions = i.counterConditions;
  if (typeof i.validFrom === 'string') out.valid_from = i.validFrom;
  if (typeof i.validUntil === 'string') out.valid_until = i.validUntil;
  if (typeof i.disambiguation === 'string') out.disambiguation = i.disambiguation;
  return out;
}

// True when sourceSegment has the meeting key shape and, when a meeting id is given, names that meeting.
function isMeetingKeyFor(sourceSegment, meetingId) {
  if (typeof sourceSegment !== 'string') return false;
  const m = MEETING_KEY_RE.exec(sourceSegment);
  if (!m) return false;
  if (typeof meetingId === 'string' && meetingId.length > 0 && m[1] !== meetingId) return false;
  return true;
}

// meetingKeyBaseId(db, sourceSegment, cols) -> the id of the base claim row of this meeting key from any
// session, or null. A base row has the same key hash suffix, properties.source_segment equal to the key
// exactly, and no version_of. The earliest created_at wins (rowid breaks a tie; rowid alone on a legacy
// table without created_at). Properties are parsed in JS (no json_extract). It throws on a read failure:
// the caller fails closed.
function meetingKeyBaseId(db, sourceSegment, cols) {
  const probe = CLAIM_NODE_ID('x', sourceSegment);
  const suffix = probe.slice(probe.lastIndexOf(':'));
  const hasCreated = !!(cols && typeof cols.has === 'function' && cols.has('created_at'));
  const rows = db.prepare(
    'SELECT id, properties FROM nodes ' +
    "WHERE id >= 'claim:' AND id < 'claim;' AND type = 'claim' AND substr(id, -33) = ? " +
    'ORDER BY ' + (hasCreated ? 'created_at ASC, ' : '') + 'rowid ASC'
  ).all(suffix);
  for (const r of rows) {
    const p = parseProps(r.properties);
    if (p && p.source_segment === sourceSegment && p.version_of === undefined) return r.id;
  }
  return null;
}

module.exports = {
  MEETING_ID_RE, MEETING_KEY_RE, meetingClaimKey, meetingClaimParams, meetingArtifactCandidates,
  writeClaimNode, KNOWLEDGE_TYPES, CLAIM_NODE_ID, LEGACY_CLAIM_NODE_ID, PROTECTED_CLAIM_KEYS,
  CARRY_FORWARD_CLAIM_KEYS, KNOWLEDGE_TYPE_TO_EPISTEMIC_TYPE,
  resolveClaimSource, provenancePlain, PROVENANCE_VIAS, PROVENANCE_NONE_REASONS,
  MAX_SOURCE_NODE_ID_LENGTH, writeProvenanceEdge, PROVENANCE_EDGE_VIAS,
};
