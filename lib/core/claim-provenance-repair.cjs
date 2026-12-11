'use strict';
/*
 * Quick 261211-k2m (handoff item 4, "claims born unconnected", existing rooms): the claim provenance repair.
 *
 * Purpose. Claims filed before quick 261211-j90 (and CLI meeting claims filed before their transcript was
 * indexed) carry no SOURCED_FROM provenance edge. Their stored properties sometimes name the source:
 * properties.meeting_id, properties.source_segment, or a source_path 'artifact:<id>' on a claim:artifact node.
 * This module links a claim to its source only when those stored values name it with certainty.
 *
 *   planRoomRepair(db, roomDir)  read-only. Lists each linkable claim (claim id, target id, via, basis) and each
 *                                claim it cannot resolve, with a typed reason. Never guesses.
 *   applyRoomRepair(db, roomDir) one write unit per room. Plans again under the write lock, writes each link
 *                                through typed-claim.cjs writeProvenanceEdge (the navigation edge chokepoint),
 *                                checks the post-condition, then commits. Any failure writes nothing.
 *   reasonText(reason, item)     one plain ASCII sentence per unresolved reason, with the remedy.
 *
 * Certainty rules (KD-7): a link is written only when stored properties name the source and the target node row
 * exists: the exact id lookups and meeting candidates of resolveClaimSource (the same call the claim writer makes
 * at birth), or exactly one Artifact node whose file frontmatter carries the claim's artifact id. An absent,
 * ambiguous or unreadable source is listed with its reason and never linked. An existing (claim, target,
 * SOURCED_FROM) row is never written again, because the edge writer's conflict branch would replace its
 * properties. A SOURCED_FROM edge to a jtbd: node is a job link, not provenance.
 *
 * Owner SQLite graph mending rule (2026-12-02): fail closed, BEGIN IMMEDIATE with a busy timeout (write-unit.cjs),
 * one atomic unit for the whole room, no json_extract (properties are parsed in JS), tests first
 * (tests/test-261211-k2m-claim-provenance-repair.cjs).
 *
 * Canon Part 8: everything stays in the local room.db. Reports carry ids, reasons and meeting or artifact ids
 * only, never claim text. Edge properties are relation, origin and via only. No network module is required.
 * Canon Part 9: edges only. This module writes no node, passes no review_status and never promotes a claim.
 *
 * No em or en dashes.
 */

const navigation = require('./navigation.cjs');
const writeUnit = require('./navigation/write-unit.cjs');
const eurekaRecall = require('./research-planner/perspectives/eureka-recall.cjs');

const REPAIR_ORIGIN = 'claim_provenance_repair';
const UNIT_NAME = 'claim_provenance_repair';
const ARTIFACT_SOURCE_PATH_RE = /^artifact:([A-Za-z0-9_-]{1,64})$/;
const MAX_DETAIL = 80;

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function parseProps(raw) {
  if (typeof raw !== 'string') return null;
  try {
    const v = JSON.parse(raw);
    return isPlainObject(v) ? v : null;
  } catch (_e) {
    return null;
  }
}

// The nodes table may be legacy (id, type, properties only). Name source_path only when the column exists.
function hasSourcePath(db) {
  return db.prepare('PRAGMA table_info(nodes)').all().some((c) => c && c.name === 'source_path');
}

// artifact id -> [Artifact node id], read from each Artifact file's frontmatter head (fileArtifactId).
function buildArtifactIndex(db, roomDir) {
  const index = new Map();
  const rows = db.prepare("SELECT id FROM nodes WHERE type = 'Artifact' ORDER BY id").all();
  for (const r of rows) {
    const aid = eurekaRecall.fileArtifactId(roomDir, { id: r.id }, {});
    if (typeof aid !== 'string' || aid.length === 0) continue;
    if (!index.has(aid)) index.set(aid, []);
    index.get(aid).push(r.id);
  }
  return index;
}

// One claim -> { target_id, via, basis } or { reason, meeting_id?, artifact_id? }.
function deriveSource(db, row, props, artifactIndex) {
  const m = typeof row.source_path === 'string' ? row.source_path.match(ARTIFACT_SOURCE_PATH_RE) : null;
  if (m) {
    const hits = artifactIndex.get(m[1]) || [];
    if (hits.length === 1 && hits[0] !== row.id) return { target_id: hits[0], via: 'filed_artifact', basis: 'artifact_id' };
    if (hits.length === 0) return { reason: 'artifact_node_not_found', artifact_id: m[1] };
    if (hits.length === 1) return { reason: 'self_source', artifact_id: m[1] };
    return { reason: 'source_ambiguous', artifact_id: m[1] };
  }
  const meetingId = typeof props.meeting_id === 'string' && props.meeting_id.length > 0 ? props.meeting_id : undefined;
  const src = navigation.resolveClaimSource(db, {
    sourceSegment: typeof props.source_segment === 'string' ? props.source_segment : undefined,
    meetingId: meetingId,
    inferSource: true,
    selfId: row.id,
  });
  if (src && src.linked === true) {
    const basis = (src.via === 'meeting_artifact' && meetingId !== undefined) ? 'meeting_id' : 'source_segment';
    return { target_id: src.target_id, via: src.via, basis: basis };
  }
  const out = { reason: (src && typeof src.reason === 'string') ? src.reason : 'no_source_named' };
  if (src && typeof src.meeting_id === 'string') out.meeting_id = src.meeting_id;
  return out;
}

// The source segment prefix of the one claim room birth writes (room-birth.cjs: 'birth:venture:' + slug).
const ROOM_BIRTH_SEGMENT_PREFIX = 'birth:venture:';

// planRoomRepair(db, roomDir) -> { ok:true, claims_checked, linkable, already_linked, other_provenance, unresolved,
// room_birth }
// or { ok:false, reason:'room_db_unreadable' }. Read-only. Never throws.
function planRoomRepair(db, roomDir) {
  try {
    const claimRows = hasSourcePath(db)
      ? db.prepare("SELECT id, source_path, properties FROM nodes WHERE type = 'claim' ORDER BY id").all()
      : db.prepare("SELECT id, NULL AS source_path, properties FROM nodes WHERE type = 'claim' ORDER BY id").all();
    const pairs = db.prepare("SELECT source, target FROM edges WHERE type = 'SOURCED_FROM'").all();
    const targetsBySource = new Map();
    for (const p of pairs) {
      if (!targetsBySource.has(p.source)) targetsBySource.set(p.source, new Set());
      targetsBySource.get(p.source).add(p.target);
    }
    const needIndex = claimRows.some((r) => typeof r.source_path === 'string' && ARTIFACT_SOURCE_PATH_RE.test(r.source_path));
    const artifactIndex = needIndex ? buildArtifactIndex(db, roomDir) : new Map();

    const linkable = [];
    const unresolved = [];
    const roomBirth = [];
    let alreadyLinked = 0;
    let otherProvenance = 0;
    for (const row of claimRows) {
      const existing = targetsBySource.get(row.id) || new Set();
      const props = parseProps(row.properties);
      const d = props === null ? { reason: 'properties_unreadable' } : deriveSource(db, row, props, artifactIndex);
      if (typeof d.target_id === 'string') {
        if (existing.has(d.target_id)) alreadyLinked += 1;
        else linkable.push({ claim_id: row.id, target_id: d.target_id, via: d.via, basis: d.basis });
        continue;
      }
      let other = false;
      for (const t of existing) {
        if (typeof t === 'string' && t.indexOf('jtbd:') !== 0) { other = true; break; }
      }
      if (other) {
        otherProvenance += 1;
        continue;
      }
      // Quick 261211-m7q (D17, PD-7): room birth writes one claim keyed birth:venture:<slug> with no source by
      // design (lib/core/navigation/room-birth.cjs). It is its own class, not a failure to resolve.
      if (d.reason === 'source_segment_unresolved' && props !== null && typeof props.source_segment === 'string'
        && props.source_segment.indexOf(ROOM_BIRTH_SEGMENT_PREFIX) === 0
        && props.source_segment.length > ROOM_BIRTH_SEGMENT_PREFIX.length) {
        roomBirth.push({ claim_id: row.id });
        continue;
      }
      const item = { claim_id: row.id, reason: d.reason };
      if (typeof d.meeting_id === 'string') item.meeting_id = d.meeting_id;
      if (typeof d.artifact_id === 'string') item.artifact_id = d.artifact_id;
      unresolved.push(item);
    }
    return {
      ok: true,
      claims_checked: claimRows.length,
      linkable: linkable,
      already_linked: alreadyLinked,
      other_provenance: otherProvenance,
      unresolved: unresolved,
      room_birth: roomBirth,
    };
  } catch (_e) {
    return { ok: false, reason: 'room_db_unreadable' };
  }
}

function detailOf(e) {
  return String((e && e.message) || e || '').slice(0, MAX_DETAIL);
}

// applyRoomRepair(db, roomDir) -> { ok:true, linked, links, recheck:{ linkable, unresolved } } or
// { ok:false, reason, retryable?, claim_id?, detail? }. One write unit; any failure writes nothing.
function applyRoomRepair(db, roomDir) {
  let unit;
  try {
    unit = writeUnit.openWriteUnit(db, UNIT_NAME);
  } catch (e) {
    if (writeUnit.isBusyError(e)) return { ok: false, reason: 'room_db_busy', retryable: true };
    return { ok: false, reason: 'repair_tx_open_failed', detail: detailOf(e) };
  }
  const links = [];
  try {
    // Never trust an earlier dry run: plan again under the write lock.
    const plan = planRoomRepair(db, roomDir);
    if (!plan.ok) {
      writeUnit.abortWriteUnit(db, unit);
      return { ok: false, reason: 'repair_failed', detail: plan.reason };
    }
    for (const item of plan.linkable) {
      const r = navigation.writeProvenanceEdge(db, item.claim_id, item.target_id, item.via, REPAIR_ORIGIN);
      if (!r || r.ok !== true) {
        writeUnit.abortWriteUnit(db, unit);
        return {
          ok: false, reason: 'repair_edge_write_failed', claim_id: item.claim_id,
          detail: String((r && r.reason) || 'edge_write_failed').slice(0, MAX_DETAIL),
        };
      }
      links.push({ claim_id: item.claim_id, target_id: item.target_id, via: item.via, basis: item.basis });
    }
    // Post-condition: each written pair now has exactly one SOURCED_FROM row.
    const countStmt = db.prepare("SELECT COUNT(*) AS n FROM edges WHERE source = ? AND target = ? AND type = 'SOURCED_FROM'");
    for (const l of links) {
      const n = Number(countStmt.get(l.claim_id, l.target_id).n);
      if (n !== 1) {
        writeUnit.abortWriteUnit(db, unit);
        return { ok: false, reason: 'repair_postcondition_failed', claim_id: l.claim_id, detail: 'rows=' + n };
      }
    }
    writeUnit.commitWriteUnit(db, unit);
  } catch (e) {
    writeUnit.abortWriteUnit(db, unit);
    if (writeUnit.isBusyError(e)) return { ok: false, reason: 'room_db_busy', retryable: true };
    return { ok: false, reason: 'repair_failed', detail: detailOf(e) };
  }
  const again = planRoomRepair(db, roomDir);
  const recheck = again.ok
    ? { linkable: again.linkable.length, unresolved: again.unresolved.length }
    : { linkable: null, unresolved: null };
  return { ok: true, linked: links.length, links: links, recheck: recheck };
}

const SAFE_ID_RE = /^[A-Za-z0-9._:#-]{1,200}$/;
function safeId(v, fallback) {
  return (typeof v === 'string' && SAFE_ID_RE.test(v)) ? v : fallback;
}

// reasonText(reason, item) -> one plain ASCII sentence: why nothing is linked, and the remedy.
function reasonText(reason, item) {
  const it = isPlainObject(item) ? item : {};
  const mid = safeId(it.meeting_id, '<meeting_id>');
  const aid = safeId(it.artifact_id, '<artifact_id>');
  switch (reason) {
    case 'meeting_artifact_not_found':
      return 'No transcript node exists for meeting ' + mid + '. File and index its transcript at meetings/' + mid +
        '/transcript.md, then run the repair again.';
    case 'artifact_node_not_found':
      return 'No indexed file carries artifact id ' + aid + '. Index the filed file, then run the repair again.';
    case 'source_ambiguous':
      return 'More than one source matches (artifact id ' + aid + ' or several artifact ids in the segment), so nothing is linked; a person must name the one source.';
    case 'source_segment_unresolved':
      return 'The stored source segment names no node in this room graph, so nothing is linked.';
    case 'no_source_named':
      return 'The claim stores no source segment, meeting id or artifact id, so nothing is linked.';
    case 'self_source':
      return 'The only source the claim names is the claim itself, so nothing is linked.';
    case 'properties_unreadable':
      return 'The claim properties are not readable JSON, so its source cannot be read and nothing is linked.';
    default:
      return 'The source of this claim cannot be named with certainty, so nothing is linked.';
  }
}

module.exports = { planRoomRepair, applyRoomRepair, reasonText, REPAIR_ORIGIN };
