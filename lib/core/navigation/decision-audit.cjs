'use strict';
/*
 * Phase 407 task T6 -- the commit door core (407-DESIGN.md revision 5).
 *
 * One module holds every door rule that reads or writes room.db: ids, canonical
 * JSON, the node digest, the draft writer, the partial-update writer, the packet
 * builder, the request store, the record validator, the audit writer, the finding
 * answers, readiness, the commitment list and the licence predicate. The tool layer
 * in lib/mcp/tools/gate.cjs stays glue; it reaches this module only through the
 * lazy wrappers in lib/core/navigation.cjs. This module never requires lib/mcp.
 *
 * Canon Part 8: nothing here reaches the network or the Brain. It reads and writes
 * the local room.db only, and the room's own files (STATE.md, .mindrian/jtbd-state.json).
 * Canon Part 9: every node write goes through lib/core/node-insert.cjs insertNode and
 * every edge through ./edges.cjs writeEdge; memory_event rows only through
 * ./memory-events.cjs logEvent. Only confirmNode changes review_status; this module
 * never passes a review_status on a re-upsert. The audit node is the one system
 * bookkeeping node born confirmed (the Part 9 audit-node carve-out, design 4.5).
 *
 * Collaborators are called through their module objects at call time (for example
 * nodeInsert.insertNode), so a test can wrap them.
 *
 * Hyphens only, no em or en dash. CJS.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const nodeInsert = require('../node-insert.cjs');
const roomChangeLog = require('./room-change-log.cjs');
const roomProjection = require('./room-projection.cjs');

// ---------------------------------------------------------------------------
// Constants (the contract of 407-03-PLAN.md, interfaces block)
// ---------------------------------------------------------------------------

const CONSTANTS = Object.freeze({
  COMMIT_VERBS: Object.freeze(['pursue', 'adopt', 'recommend']),
  RECORD_KEYS: Object.freeze([
    'run_id', 'packet_hash', 'fresh_context_claimed', 'constraints', 'headline',
    'alternative', 'failure', 'consistency', 'gates', 'findings',
  ]),
  REFUSAL_CODES: Object.freeze([
    'audit_required', 'audit_stale', 'audit_incomplete', 'audit_unanswered',
    'audit_attempts_exhausted', 'audit_run_unknown', 'audit_packet_mismatch',
    'commit_confirmed_elsewhere', 'commit_door_only',
  ]),
  DOOR_PROPS: Object.freeze([
    'commit_status', 'audit_record_id', 'override', 'current_run_id',
    'subject_revision_at_commit', 'subject_digest_at_commit', 'audit_attempts',
    'finding_gates', 'conditions', 'open_conditions',
  ]),
  FINDING_OPTION_IDS: Object.freeze(['approve', 'reject', 'defer']),
  REJECT_REASON_IDS: Object.freeze(['reject_not_true', 'reject_not_material', 'reject_already_answered']),
  REJECT_REASON_ENUM: Object.freeze({
    reject_not_true: 'not_true',
    reject_not_material: 'not_material',
    reject_already_answered: 'already_answered',
  }),
  CARD_KIND_COMMIT: 'commit',
  CARD_KIND_REASON: 'commit_reason',
  MAX_AUDIT_ATTEMPTS: 2,
  OVERRIDE_REASON: 'no_audit',
  DRAFT_PREFIX: 'decision:commit:',
  AUDIT_PREFIX: 'audit:decision:',
  FINDING_PREFIX: 'finding:',
  WATCH_PREFIX: 'watch:',
  EVENT_REQUESTED: 'decision_audit_requested',
  EVENT_OVERRIDE: 'decision_audit_override',
  REQUEST_KEY_PREFIX: 'decision_audit:',
  OVERRIDE_KEY_PREFIX: 'decision_audit_override:',
  AUDITOR_AGENT: 'decision-auditor',
  PACKET_SCHEMA: 'mos.decision-audit-packet/1',
  NEIGHBOUR_CAP: 40,
});

const DOOR_PROP_SET = new Set(CONSTANTS.DOOR_PROPS);

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function nonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

// ---------------------------------------------------------------------------
// Ids, canonical JSON, hashes (design 4.3)
// ---------------------------------------------------------------------------

function newRunId() {
  return 'dar_' + crypto.randomBytes(8).toString('hex');
}

function newCommitId() {
  return 'cmt_' + crypto.randomBytes(8).toString('hex');
}

/**
 * Canonical JSON: object keys sorted by code unit order, recursively; arrays in the
 * given order; undefined and function members dropped from objects (the
 * JSON.stringify rule) and written as null inside arrays; no whitespace.
 */
function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    const s = JSON.stringify(value);
    return s === undefined ? 'null' : s;
  }
  if (Array.isArray(value)) {
    return '[' + value.map((x) => (x === undefined || typeof x === 'function' ? 'null' : canonicalJson(x))).join(',') + ']';
  }
  const keys = Object.keys(value).sort();
  const parts = [];
  for (const k of keys) {
    const v = value[k];
    if (v === undefined || typeof v === 'function') continue;
    parts.push(JSON.stringify(k) + ':' + canonicalJson(v));
  }
  return '{' + parts.join(',') + '}';
}

function sha256Hex(text) {
  return crypto.createHash('sha256').update(Buffer.from(String(text), 'utf8')).digest('hex');
}

function packetHash(packet) {
  return sha256Hex(canonicalJson(packet));
}

// ---------------------------------------------------------------------------
// Node rows, digest, revisions (design 4.6)
// ---------------------------------------------------------------------------

function parseProps(text) {
  try {
    const p = JSON.parse(text || '{}');
    return isPlainObject(p) ? p : {};
  } catch (_e) {
    return {};
  }
}

function readNodeRow(handle, id) {
  if (typeof id !== 'string' || id.length === 0) return null;
  const row = handle.prepare('SELECT id, type, review_status, properties FROM nodes WHERE id = ?').get(id);
  if (!row) return null;
  return { id: row.id, type: row.type, review_status: row.review_status, properties: parseProps(row.properties) };
}

function withoutDoorProps(props) {
  const out = {};
  for (const k of Object.keys(props || {})) {
    if (!DOOR_PROP_SET.has(k)) out[k] = props[k];
  }
  return out;
}

/**
 * SHA-256 over the canonical JSON of {type, review_status, properties minus the
 * door-written props}. confidence, valid_from and last_seen_at are columns and are
 * not read. Null when the row is missing.
 */
function nodeDigest(handle, id) {
  const row = readNodeRow(handle, id);
  if (!row) return null;
  return sha256Hex(canonicalJson({
    type: row.type,
    review_status: row.review_status,
    properties: withoutDoorProps(row.properties),
  }));
}

/**
 * The same rule as gate.cjs _revisionOrNull: null when the room has no change feed
 * (unknown, never read as changed), else the node's latest change_seq.
 */
function revisionOrNull(handle, id) {
  const meta = roomChangeLog.readChangeLogMeta(handle);
  if (!meta || meta.present !== true) return null;
  return roomProjection.readEntityRevision(handle, 'node', id);
}

// ---------------------------------------------------------------------------
// Draft and the partial-update writer (design 4.1, Terms)
// ---------------------------------------------------------------------------

function draftIdOf(commitId) {
  return CONSTANTS.DRAFT_PREFIX + String(commitId);
}

function commitIdOfDraft(nodeId) {
  if (typeof nodeId !== 'string' || !nodeId.startsWith(CONSTANTS.DRAFT_PREFIX)) return null;
  return nodeId.slice(CONSTANTS.DRAFT_PREFIX.length);
}

function readDraft(handle, commitId) {
  if (typeof commitId !== 'string' || commitId.length === 0) return null;
  return readNodeRow(handle, draftIdOf(commitId));
}

/**
 * The newest open draft for one about node and verb: a decision row with the draft
 * prefix, review_status proposed, the same about_node_id and commit_verb, and no
 * commit_status. Each json_extract sits behind json_valid in a CASE (WR-06).
 */
function findOpenDraft(handle, aboutNodeId, commitVerb) {
  if (!nonEmptyString(aboutNodeId) || !nonEmptyString(commitVerb)) return null;
  const pre = CONSTANTS.DRAFT_PREFIX;
  const row = handle.prepare(
    "SELECT id FROM nodes WHERE type = 'decision' AND substr(id, 1, ?) = ? " +
    "AND review_status = 'proposed' " +
    "AND CASE WHEN json_valid(properties) THEN json_extract(properties, '$.about_node_id') END = ? " +
    "AND CASE WHEN json_valid(properties) THEN json_extract(properties, '$.commit_verb') END = ? " +
    "AND CASE WHEN json_valid(properties) THEN json_type(properties, '$.commit_status') END IS NULL " +
    'ORDER BY created_at DESC, rowid DESC LIMIT 1'
  ).get(pre.length, pre, aboutNodeId, commitVerb);
  return row ? readNodeRow(handle, row.id) : null;
}

/** Write a new draft through insertNode. Returns the draft id. */
function writeDraft(db, params) {
  const p = params || {};
  if (!nonEmptyString(p.commitId)) throw new Error('writeDraft: commitId is required');
  if (!nonEmptyString(p.aboutNodeId)) throw new Error('writeDraft: aboutNodeId is required');
  if (CONSTANTS.COMMIT_VERBS.indexOf(p.commitVerb) === -1) throw new Error('writeDraft: bad commit verb');
  if (!nonEmptyString(p.statement)) throw new Error('writeDraft: statement is required');
  const id = draftIdOf(p.commitId);
  const props = {
    text: p.statement,
    commit_id: p.commitId,
    commit_verb: p.commitVerb,
    about_node_id: p.aboutNodeId,
    audit_attempts: 1,
  };
  nodeInsert.insertNode(db, id, 'decision', JSON.stringify(props), {
    epistemic_type: 'recommendation',
    review_status: 'proposed',
    on_conflict: 'nothing',
  });
  return id;
}

/**
 * The partial-update writer. Writes only the door-written props: any other key
 * throws before any read. Re-upserts through insertNode with the same id, type and
 * epistemic_type and no review_status override, so review_status is kept. Runs in
 * withRoomTx, which nests inside a caller's transaction.
 */
function updateDoorProps(db, nodeId, patch) {
  if (!isPlainObject(patch)) throw new Error('updateDoorProps: patch must be an object of door-written props');
  for (const k of Object.keys(patch)) {
    if (!DOOR_PROP_SET.has(k)) {
      throw new Error('updateDoorProps: ' + JSON.stringify(k) + ' is not a door-written prop');
    }
  }
  return roomChangeLog.withRoomTx(db, () => {
    const row = readNodeRow(db, nodeId);
    if (!row) throw new Error('updateDoorProps: no node ' + JSON.stringify(String(nodeId).slice(0, 80)));
    const epistemic = row.properties.epistemic_type;
    if (typeof epistemic !== 'string' || !nodeInsert.ALLOWED_EPISTEMIC_TYPES.has(epistemic)) {
      throw new Error('updateDoorProps: the node has no valid epistemic_type');
    }
    const merged = Object.assign({}, row.properties, patch);
    nodeInsert.insertNode(db, row.id, row.type, JSON.stringify(merged), { epistemic_type: epistemic });
    return merged;
  });
}

module.exports = {
  CONSTANTS,
  newRunId,
  newCommitId,
  canonicalJson,
  sha256Hex,
  packetHash,
  readNodeRow,
  nodeDigest,
  revisionOrNull,
  draftIdOf,
  commitIdOfDraft,
  readDraft,
  findOpenDraft,
  writeDraft,
  updateDoorProps,
};
