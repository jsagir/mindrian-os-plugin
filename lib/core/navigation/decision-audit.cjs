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
const edges = require('./edges.cjs');
const memoryEvents = require('./memory-events.cjs');
const sourceLedger = require('./source-ledger.cjs');
const confirmMod = require('./confirm-node.cjs');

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

// Phase 408 (design 7.2, OR-1): door 2. An opportunity about node must be qualified,
// explored or promoted; the general card holds the same set (gate.cjs
// OPPORTUNITY_CONFIRM_LIFECYCLES). about_node_not_qualified is an input-class refusal,
// not an audit outcome, so REFUSAL_CODES and agents/decision-auditor.md do not change.
// Kept outside CONSTANTS, which the Phase 407 tests pin.
const QUALIFIED_OPPORTUNITY_LIFECYCLES = Object.freeze(['qualified', 'explored', 'promoted']);

/** True when row is an opportunity whose lifecycle is missing, unreadable or not qualified. */
function opportunityNotQualified(row) {
  if (!row || row.type !== 'opportunity') return false;
  const props = isPlainObject(row.properties) ? row.properties : {};
  return QUALIFIED_OPPORTUNITY_LIFECYCLES.indexOf(props.lifecycle) === -1;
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

// ---------------------------------------------------------------------------
// Problem type and the packet (design 4.4; T5 record of plan 407-01)
// ---------------------------------------------------------------------------

/**
 * The room's recorded problem type. First the navigator-ratified jtbd goal rung
 * (<room>/.mindrian/jtbd-state.json goal.rung, accepted only when isTheoRung);
 * else an explicit STATE.md field read by ambient-framing extractExplicitProblemType
 * when definition or complexity is non-null; else null. This is a read of what is
 * recorded, never a derivation.
 */
function readProblemType(roomDir) {
  if (!nonEmptyString(roomDir)) return null;
  try {
    const doc = JSON.parse(fs.readFileSync(path.join(roomDir, '.mindrian', 'jtbd-state.json'), 'utf8'));
    const rung = doc && doc.goal && typeof doc.goal.rung === 'string' ? doc.goal.rung : null;
    const rungVocabulary = require('../strategy/rung-vocabulary.cjs');
    if (rung !== null && rungVocabulary.isTheoRung(rung)) return { value: rung, source: 'jtbd_goal' };
  } catch (_e) { /* no jtbd state, or unreadable: fall through */ }
  try {
    const text = fs.readFileSync(path.join(roomDir, 'STATE.md'), 'utf8');
    const ambientFraming = require('../ambient-framing.cjs');
    const got = ambientFraming.extractExplicitProblemType(text);
    if (got && (got.definition !== null || got.complexity !== null)) {
      return { definition: got.definition, complexity: got.complexity, source: 'state_md' };
    }
  } catch (_e) { /* no STATE.md: fall through */ }
  return null;
}

const PACKET_EDGE_TYPES = Object.freeze(['INFORMS', 'SOURCED_FROM', 'SUPPORTS']);
const LEDGER_NODE_TYPES = new Set(['claim', 'CausalClaim']);

function nodeText(props) {
  for (const k of ['text', 'title', 'name', 'statement']) {
    if (typeof props[k] === 'string' && props[k].length > 0) return props[k];
  }
  return null;
}

function hasSourcedFrom(handle, id) {
  const row = handle.prepare("SELECT 1 AS x FROM edges WHERE source = ? AND type = 'SOURCED_FROM' LIMIT 1").get(id);
  return Boolean(row);
}

/**
 * The audit packet for one about node (design 4.4). Pure read. The packet carries no
 * time value, so a rebuild over an unchanged room hashes the same.
 * Neighbours: depth 1 over INFORMS, SOURCED_FROM and SUPPORTS in both directions,
 * memory_event rows left out, sorted by edge type, then id, then direction, at most
 * NEIGHBOUR_CAP with the rest counted in neighbours_omitted. A claim or CausalClaim
 * neighbour carries its source ledger rows; any other carries has_sourced_from.
 * An edge whose other end has no node row is kept with type null (an edge with a
 * missing endpoint is legal, lib/core/navigation/CONTEXT.md).
 */
function buildAuditPacketFrom(handle, params) {
  const p = params || {};
  const aboutRow = readNodeRow(handle, p.aboutNodeId);
  if (!aboutRow) throw new Error('buildAuditPacketFrom: no about node');
  const marks = PACKET_EDGE_TYPES.map(() => '?').join(',');
  const out = handle.prepare('SELECT type AS edge_type, target AS other FROM edges WHERE source = ? AND type IN (' + marks + ')')
    .all(aboutRow.id, ...PACKET_EDGE_TYPES).map((r) => ({ edge_type: r.edge_type, other: r.other, direction: 'out' }));
  const inn = handle.prepare('SELECT type AS edge_type, source AS other FROM edges WHERE target = ? AND type IN (' + marks + ')')
    .all(aboutRow.id, ...PACKET_EDGE_TYPES).map((r) => ({ edge_type: r.edge_type, other: r.other, direction: 'in' }));
  const all = [];
  for (const e of out.concat(inn)) {
    if (typeof e.other !== 'string' || e.other === aboutRow.id) continue;
    const row = readNodeRow(handle, e.other);
    if (row && row.type === 'memory_event') continue;
    const n = {
      edge_type: e.edge_type,
      direction: e.direction,
      id: e.other,
      type: row ? row.type : null,
      text: row ? nodeText(row.properties) : null,
      review_status: row ? row.review_status : null,
    };
    if (row && LEDGER_NODE_TYPES.has(row.type)) {
      let ledger = null;
      try { ledger = sourceLedger.readClaimSourceLedger(handle, row.id); } catch (_e) { ledger = null; }
      n.source_ledger = ledger && Array.isArray(ledger.sources) ? ledger.sources : [];
    } else {
      n.has_sourced_from = row ? hasSourcedFrom(handle, row.id) : false;
    }
    all.push(n);
  }
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  all.sort((a, b) => cmp(a.edge_type, b.edge_type) || cmp(a.id, b.id) || cmp(a.direction, b.direction));
  const cap = CONSTANTS.NEIGHBOUR_CAP;
  return {
    schema: CONSTANTS.PACKET_SCHEMA,
    statement: typeof p.statement === 'string' ? p.statement : null,
    commit_verb: typeof p.commitVerb === 'string' ? p.commitVerb : null,
    about: {
      id: aboutRow.id,
      type: aboutRow.type,
      text: nodeText(aboutRow.properties),
      review_status: aboutRow.review_status,
      properties: withoutDoorProps(aboutRow.properties),
    },
    neighbours: all.slice(0, cap),
    neighbours_omitted: Math.max(0, all.length - cap),
    problem_type: p.problemType === undefined ? null : p.problemType,
  };
}

/** The packet for a live draft, from the draft's props and the room's problem type. */
function buildAuditPacket(handle, roomDir, commitId) {
  const draft = readDraft(handle, commitId);
  if (!draft) throw new Error('buildAuditPacket: no draft for ' + JSON.stringify(String(commitId).slice(0, 80)));
  return buildAuditPacketFrom(handle, {
    aboutNodeId: draft.properties.about_node_id,
    statement: draft.properties.text,
    commitVerb: draft.properties.commit_verb,
    problemType: readProblemType(roomDir),
  });
}

// ---------------------------------------------------------------------------
// The request store (design 4.3)
// ---------------------------------------------------------------------------

/** Write one decision_audit_requested row through logEvent. Throws when not ok. */
function recordAuditRequest(db, payload) {
  if (!isPlainObject(payload) || !nonEmptyString(payload.run_id)) throw new Error('recordAuditRequest: run_id is required');
  const body = Object.assign({}, payload, { dedupe_key: CONSTANTS.REQUEST_KEY_PREFIX + payload.run_id });
  const res = memoryEvents.logEvent(db, CONSTANTS.EVENT_REQUESTED, body);
  if (!res || res.ok !== true) {
    throw new Error('recordAuditRequest: the request was not written: ' + String((res && res.reason) || 'unknown'));
  }
  return body;
}

/** The stored request of one run, read by event type and key (no time window), or null. */
function readAuditRequest(handle, runId) {
  if (!nonEmptyString(runId)) return null;
  return roomProjection.readDoorEvent(handle, CONSTANTS.EVENT_REQUESTED, CONSTANTS.REQUEST_KEY_PREFIX + runId);
}

/** The newest stored request of one commit, or null. */
function readLatestRequestForCommit(handle, commitId) {
  if (!nonEmptyString(commitId)) return null;
  const row = handle.prepare(
    "SELECT properties FROM nodes WHERE type = 'memory_event' " +
    "AND CASE WHEN json_valid(properties) THEN json_extract(properties, '$.event_type') END = ? " +
    "AND CASE WHEN json_valid(properties) THEN json_extract(properties, '$.commit_id') END = ? " +
    'ORDER BY created_at DESC, rowid DESC LIMIT 1'
  ).get(CONSTANTS.EVENT_REQUESTED, commitId);
  return row ? parseProps(row.properties) : null;
}

// ---------------------------------------------------------------------------
// The record validator (design 4.5)
// ---------------------------------------------------------------------------

function incomplete(detail) {
  return { ok: false, reason: 'audit_incomplete', detail: detail };
}

function scalarFilled(v) {
  return nonEmptyString(v) || (typeof v === 'number' && Number.isFinite(v));
}

// A section in its na form: the key na_reason is present. Returns true (a valid na
// form), false (an invalid na form) or null (not an na form).
function naForm(section) {
  if (!isPlainObject(section) || !Object.prototype.hasOwnProperty.call(section, 'na_reason')) return null;
  return nonEmptyString(section.na_reason);
}

function checkSection(name, section, filledCheck) {
  if (!isPlainObject(section)) return name + ' is missing or not an object';
  const na = naForm(section);
  if (na === true) return null;
  if (na === false) return name + '.na_reason is empty';
  return filledCheck(section);
}

/**
 * Validate one auditor record against its stored request. Check order: no request
 * or another run (audit_run_unknown), another packet hash (audit_packet_mismatch),
 * then the structure (audit_incomplete with a detail naming the first rule broken).
 */
function validateRecord(record, request) {
  if (!isPlainObject(request) || !nonEmptyString(request.run_id)) return { ok: false, reason: 'audit_run_unknown' };
  if (!isPlainObject(record)) return incomplete('record is not an object');
  if (record.run_id !== request.run_id) return { ok: false, reason: 'audit_run_unknown' };
  if (record.packet_hash !== request.packet_hash) return { ok: false, reason: 'audit_packet_mismatch' };

  for (const k of Object.keys(record)) {
    if (CONSTANTS.RECORD_KEYS.indexOf(k) === -1) return incomplete('unknown key ' + k);
  }
  for (const k of CONSTANTS.RECORD_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(record, k)) return incomplete('missing ' + k);
  }
  if (typeof record.fresh_context_claimed !== 'boolean') return incomplete('fresh_context_claimed is not a boolean');

  let bad = checkSection('constraints', record.constraints, (s) => {
    if (!Array.isArray(s.items) || s.items.length === 0) return 'constraints.items is empty';
    for (let i = 0; i < s.items.length; i += 1) {
      const it = s.items[i];
      if (!isPlainObject(it) || !nonEmptyString(it.text)) return 'constraints.items[' + i + '].text is empty';
      if (it.source_node_id !== null && typeof it.source_node_id !== 'string') return 'constraints.items[' + i + '].source_node_id is not a string or null';
      if (it.gap !== null && typeof it.gap !== 'string') return 'constraints.items[' + i + '].gap is not a string or null';
      if (!nonEmptyString(it.source_node_id) && !nonEmptyString(it.gap)) return 'constraints.items[' + i + '] has neither source_node_id nor gap';
    }
    return null;
  });
  if (bad) return incomplete(bad);

  bad = checkSection('headline', record.headline, (s) => {
    for (const k of ['low', 'base', 'high']) {
      if (!scalarFilled(s[k])) return 'headline.' + k + ' is empty';
    }
    return null;
  });
  if (bad) return incomplete(bad);

  bad = checkSection('alternative', record.alternative, (s) => {
    if (!nonEmptyString(s.text)) return 'alternative.text is empty';
    const t = s.tested_on;
    const listOk = Array.isArray(t) && t.length > 0 && t.every(nonEmptyString);
    if (!nonEmptyString(t) && !listOk) return 'alternative.tested_on is empty';
    return null;
  });
  if (bad) return incomplete(bad);

  bad = checkSection('failure', record.failure, (s) => {
    if (Object.prototype.hasOwnProperty.call(s, 'tensions')) {
      if (!Array.isArray(s.tensions) || s.tensions.length === 0 || !s.tensions.every(nonEmptyString)) return 'failure.tensions is empty';
      return null;
    }
    if (!scalarFilled(s.driver)) return 'failure.driver is empty';
    if (!scalarFilled(s.threshold)) return 'failure.threshold is empty';
    return null;
  });
  if (bad) return incomplete(bad);

  const c = record.consistency;
  if (!isPlainObject(c) || typeof c.holds !== 'boolean') return incomplete('consistency.holds is not a boolean');
  if (c.fix !== null && c.fix !== undefined && typeof c.fix !== 'string') return incomplete('consistency.fix is not a string or null');
  if (c.holds === false && !nonEmptyString(c.fix)) return incomplete('consistency.holds is false with no fix');

  const g = record.gates;
  if (!Array.isArray(g) || g.length < 2 || g.length > 5) return incomplete('gates must hold 2 to 5 gates');
  for (let i = 0; i < g.length; i += 1) {
    if (!isPlainObject(g[i])) return incomplete('gates[' + i + '] is not an object');
    for (const k of ['metric', 'threshold', 'when', 'action']) {
      if (!scalarFilled(g[i][k])) return incomplete('gates[' + i + '].' + k + ' is empty');
    }
  }

  const f = record.findings;
  if (!Array.isArray(f)) return incomplete('findings is not an array');
  for (let i = 0; i < f.length; i += 1) {
    const it = f[i];
    if (!isPlainObject(it) || !nonEmptyString(it.text)) return incomplete('findings[' + i + '].text is empty');
    if (it.kind !== 'objection' && it.kind !== 'gap') return incomplete('findings[' + i + '].kind is not objection or gap');
    if (['body', 'backup', 'drop'].indexOf(it.triage) === -1) return incomplete('findings[' + i + '].triage is not body, backup or drop');
    if (['blocker', 'major', 'minor'].indexOf(it.severity) === -1) return incomplete('findings[' + i + '].severity is not blocker, major or minor');
    if (it.reason !== null && it.reason !== undefined && typeof it.reason !== 'string') return incomplete('findings[' + i + '].reason is not a string or null');
    if ((it.triage === 'body' || it.triage === 'drop') && !nonEmptyString(it.reason)) {
      return incomplete('findings[' + i + '] is ' + it.triage + ' with no reason');
    }
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// The audit writer and the open and file composites (design 4.1, 4.5)
// ---------------------------------------------------------------------------

function writeEdgeOrThrow(db, params) {
  const res = edges.writeEdge(db, params);
  if (!res || res.ok !== true) {
    throw new Error('writeDecisionAudit: edge not written: ' + String((res && res.reason) || 'unknown'));
  }
  return res;
}

/**
 * Write one valid record (one transaction): the audit node (system bookkeeping,
 * born confirmed, process facts only, no edge), one finding claim per finding (born
 * proposed, INFORMS the draft with audit_stance objection or gap), one watch
 * assumption per gate (INFORMS the draft with audit_stance watch), and current_run_id
 * on the draft. Nothing is written on the about node.
 */
function writeDecisionAudit(db, params) {
  const p = params || {};
  const record = p.record;
  const commitId = p.commitId;
  const runId = record.run_id;
  const draftId = draftIdOf(commitId);
  return roomChangeLog.withRoomTx(db, () => {
    const auditId = CONSTANTS.AUDIT_PREFIX + runId;
    const counts = { findings: record.findings.length, body: 0, backup: 0, drop: 0, gates: record.gates.length };
    for (const f of record.findings) counts[f.triage] += 1;
    nodeInsert.insertNode(db, auditId, 'audit', JSON.stringify({
      commit_id: commitId,
      run_id: runId,
      packet_hash: record.packet_hash,
      record_hash: packetHash(record),
      record_valid: true,
      fresh_context_claimed: record.fresh_context_claimed,
      counts: counts,
    }), { epistemic_type: 'observation', review_status: 'confirmed', created_by: 'system' });

    const findingIds = [];
    const bodyIds = [];
    record.findings.forEach((f, i) => {
      const fid = CONSTANTS.FINDING_PREFIX + runId + ':' + (i + 1);
      nodeInsert.insertNode(db, fid, 'claim', JSON.stringify({
        text: f.text,
        kind: f.kind,
        triage: f.triage,
        severity: f.severity,
        reason: nonEmptyString(f.reason) ? f.reason : null,
        commit_id: commitId,
        run_id: runId,
        audit_record_id: auditId,
      }), { epistemic_type: 'model_derived_assertion', review_status: 'proposed', created_by: 'system' });
      writeEdgeOrThrow(db, { source_id: fid, target_id: draftId, edge_type: 'INFORMS', properties: { audit_stance: f.kind } });
      findingIds.push(fid);
      if (f.triage === 'body') bodyIds.push(fid);
    });

    const watchIds = [];
    record.gates.forEach((g, i) => {
      const wid = CONSTANTS.WATCH_PREFIX + runId + ':' + (i + 1);
      nodeInsert.insertNode(db, wid, 'assumption', JSON.stringify({
        text: String(g.metric) + ' ' + String(g.threshold) + ' by ' + String(g.when) + ', else ' + String(g.action),
        metric: g.metric,
        threshold: g.threshold,
        when: g.when,
        action: g.action,
        commit_id: commitId,
        run_id: runId,
        audit_record_id: auditId,
      }), { epistemic_type: 'assumption', review_status: 'proposed', created_by: 'system' });
      writeEdgeOrThrow(db, { source_id: wid, target_id: draftId, edge_type: 'INFORMS', properties: { audit_stance: 'watch' } });
      watchIds.push(wid);
    });

    updateDoorProps(db, draftId, { current_run_id: runId });
    return { audit_record_id: auditId, finding_ids: findingIds, body_finding_ids: bodyIds, watch_ids: watchIds };
  });
}

function dispatchFor(runId) {
  return { requires_host_dispatch: true, agent: CONSTANTS.AUDITOR_AGENT, run_id: runId, verdict: null };
}

// Build the packet, read revisions and digests on the same handle, store the request.
// The caller owns the transaction.
function issueRequest(db, roomDir, commitId) {
  const draft = readDraft(db, commitId);
  const aboutId = draft.properties.about_node_id;
  const packet = buildAuditPacket(db, roomDir, commitId);
  const hash = packetHash(packet);
  const runId = newRunId();
  recordAuditRequest(db, {
    run_id: runId,
    commit_id: commitId,
    about_node_id: aboutId,
    subject_revision: { draft: revisionOrNull(db, draft.id), about: revisionOrNull(db, aboutId) },
    subject_digest: { draft: nodeDigest(db, draft.id), about: nodeDigest(db, aboutId) },
    packet_hash: hash,
    requested_at: new Date().toISOString(),
  });
  return { run_id: runId, packet: packet, packet_hash: hash };
}

// A stored request of this commit that has no filed record yet, with its packet
// rebuilt: { request, audit_request, same } or null.
function pendingRequest(db, roomDir, commitId) {
  const draft = readDraft(db, commitId);
  const latest = readLatestRequestForCommit(db, commitId);
  if (!draft || !latest || !nonEmptyString(latest.run_id)) return null;
  if (latest.run_id === draft.properties.current_run_id) return null;
  if (readNodeRow(db, CONSTANTS.AUDIT_PREFIX + latest.run_id)) return null;
  const packet = buildAuditPacket(db, roomDir, commitId);
  const hash = packetHash(packet);
  return {
    request: latest,
    same: hash === latest.packet_hash,
    audit_request: { run_id: latest.run_id, packet: packet, packet_hash: hash },
  };
}

/**
 * Open a draft for an about node and verb (design 4.1, op open). Idempotent: an open
 * draft for the same about node and verb is returned with existing true; its pending
 * request is returned again when the rebuilt packet hashes the same, and no second
 * request row is written. Otherwise audit_request is null and draw_commit
 * (prepareCommitDraw) asks for the next audit. All writes run in one withRoomTx.
 * Door input refusals: bad_verb, bad_statement, about_node_is_draft, about_node_unknown,
 * about_node_not_qualified (Phase 408 door 2: an opportunity not yet qualified).
 */
function openCommitDraft(db, roomDir, params) {
  const p = params || {};
  if (CONSTANTS.COMMIT_VERBS.indexOf(p.commitVerb) === -1) return { ok: false, reason: 'bad_verb' };
  if (!nonEmptyString(p.statement)) return { ok: false, reason: 'bad_statement' };
  if (!nonEmptyString(p.aboutNodeId)) return { ok: false, reason: 'about_node_unknown' };
  if (p.aboutNodeId.startsWith(CONSTANTS.DRAFT_PREFIX)) return { ok: false, reason: 'about_node_is_draft' };
  return roomChangeLog.withRoomTx(db, () => {
    const about = readNodeRow(db, p.aboutNodeId);
    if (!about || about.type === 'memory_event') return { ok: false, reason: 'about_node_unknown' };
    if (opportunityNotQualified(about)) return { ok: false, reason: 'about_node_not_qualified' };
    const open = findOpenDraft(db, p.aboutNodeId, p.commitVerb);
    if (open) {
      const commitId = open.properties.commit_id;
      const pending = pendingRequest(db, roomDir, commitId);
      const reuse = pending && pending.same ? pending.audit_request : null;
      return {
        ok: true,
        existing: true,
        commit_id: commitId,
        draft_id: open.id,
        about_node_id: p.aboutNodeId,
        commit_verb: p.commitVerb,
        audit_request: reuse,
        dispatch: reuse ? dispatchFor(reuse.run_id) : null,
      };
    }
    const commitId = newCommitId();
    const draftId = writeDraft(db, { commitId: commitId, aboutNodeId: p.aboutNodeId, commitVerb: p.commitVerb, statement: p.statement });
    const auditRequest = issueRequest(db, roomDir, commitId);
    return {
      ok: true,
      existing: false,
      commit_id: commitId,
      draft_id: draftId,
      about_node_id: p.aboutNodeId,
      commit_verb: p.commitVerb,
      audit_request: auditRequest,
      dispatch: dispatchFor(auditRequest.run_id),
    };
  });
}

/**
 * File one auditor record (design 4.1, op file_audit). Refusals: audit_run_unknown
 * (no stored request, another run, or not the newest request of its commit),
 * audit_packet_mismatch, audit_incomplete, commit_unknown, commit_confirmed_elsewhere
 * (the draft is confirmed or carries commit_status), audit_already_filed (another
 * record for a run that is already filed). The same record filed again returns ok
 * with replayed true and writes nothing.
 */
function fileAuditRecord(db, params) {
  const p = params || {};
  return roomChangeLog.withRoomTx(db, () => {
    const request = readAuditRequest(db, p.runId);
    if (!request) return { ok: false, reason: 'audit_run_unknown' };
    const v = validateRecord(p.record, request);
    if (!v.ok) return v;
    const commitId = request.commit_id;
    const draft = readDraft(db, commitId);
    if (!draft) return { ok: false, reason: 'commit_unknown' };
    if (draft.review_status === 'confirmed' || Object.prototype.hasOwnProperty.call(draft.properties, 'commit_status')) {
      return { ok: false, reason: 'commit_confirmed_elsewhere' };
    }
    const latest = readLatestRequestForCommit(db, commitId);
    if (!latest || latest.run_id !== p.runId) return { ok: false, reason: 'audit_run_unknown' };
    const auditId = CONSTANTS.AUDIT_PREFIX + p.runId;
    const existing = readNodeRow(db, auditId);
    if (existing) {
      if (existing.properties.record_hash === packetHash(p.record)) {
        return { ok: true, replayed: true, commit_id: commitId, run_id: p.runId, audit_record_id: auditId };
      }
      return { ok: false, reason: 'audit_already_filed' };
    }
    const written = writeDecisionAudit(db, { commitId: commitId, record: p.record });
    return Object.assign({ ok: true, replayed: false, commit_id: commitId, run_id: p.runId }, written);
  });
}

// ---------------------------------------------------------------------------
// Freshness and finding answers (design 4.6)
// ---------------------------------------------------------------------------

function nodeFresh(handle, id, storedRevision, storedDigest) {
  const current = revisionOrNull(handle, id);
  if (typeof storedRevision === 'number' && typeof current === 'number' && current === storedRevision) return true;
  // A risen, lower or unknown revision falls back to the digest.
  const digest = nodeDigest(handle, id);
  return typeof digest === 'string' && digest === storedDigest;
}

/**
 * True when the record of one request still describes the draft and the about node:
 * an unchanged revision is fresh; otherwise the digest decides (equal means a
 * bookkeeping-only change, for example last_seen_at or a door-written prop).
 * Fresh only when both nodes are fresh.
 */
function isRecordFresh(handle, request, draftId, aboutId) {
  if (!isPlainObject(request)) return false;
  const rev = isPlainObject(request.subject_revision) ? request.subject_revision : {};
  const dig = isPlainObject(request.subject_digest) ? request.subject_digest : {};
  return nodeFresh(handle, draftId, rev.draft, dig.draft) && nodeFresh(handle, aboutId, rev.about, dig.about);
}

function bodyFindingsOf(handle, runId) {
  if (!nonEmptyString(runId)) return [];
  const pre = CONSTANTS.FINDING_PREFIX + runId + ':';
  const rows = handle.prepare("SELECT id FROM nodes WHERE type = 'claim' AND substr(id, 1, ?) = ?").all(pre.length, pre);
  const out = [];
  for (const r of rows) {
    const row = readNodeRow(handle, r.id);
    if (!row || row.properties.triage !== 'body') continue;
    const n = Number(r.id.slice(pre.length));
    out.push({ id: r.id, n: Number.isFinite(n) ? n : Number.MAX_SAFE_INTEGER, properties: row.properties });
  }
  out.sort((a, b) => a.n - b.n || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return out;
}

function findingGatesOf(draft) {
  const fg = draft && draft.properties.finding_gates;
  return isPlainObject(fg) ? fg : {};
}

// The finding-card choice of one anchor: approve, reject, defer, a reject reason id
// (the one-card form of design 4.6), or null.
function choiceOf(anchor) {
  const first = Array.isArray(anchor.chosen) && anchor.chosen.length > 0 ? anchor.chosen[0] : null;
  if (first !== null && (CONSTANTS.FINDING_OPTION_IDS.indexOf(first) !== -1 || Object.prototype.hasOwnProperty.call(CONSTANTS.REJECT_REASON_ENUM, first))) {
    return first;
  }
  if (CONSTANTS.FINDING_OPTION_IDS.indexOf(anchor.verdict) !== -1) return anchor.verdict;
  return null;
}

function reasonOf(anchor) {
  const first = Array.isArray(anchor.chosen) && anchor.chosen.length > 0 ? anchor.chosen[0] : null;
  return first !== null && Object.prototype.hasOwnProperty.call(CONSTANTS.REJECT_REASON_ENUM, first)
    ? CONSTANTS.REJECT_REASON_ENUM[first]
    : null;
}

/**
 * The answer state of every body finding of the draft's current run, keyed by
 * finding id: pending (no card, or no answer), approved, deferred, reason_pending
 * (rejected, the reason card not answered) or rejected with reason not_true,
 * not_material or already_answered and the reason answer's decision node id.
 * Answers are read from the durable anchors (readGateAnswerAnchor: the decision node
 * for an approve, the gate_answer row otherwise), so they outlive the card TTL.
 * Backup and drop findings are not listed.
 */
function readFindingAnswers(handle, commitId) {
  const draft = readDraft(handle, commitId);
  if (!draft) return {};
  const runId = draft.properties.current_run_id;
  const fg = findingGatesOf(draft);
  const out = {};
  for (const f of bodyFindingsOf(handle, runId)) {
    const entry = isPlainObject(fg[f.id]) ? fg[f.id] : {};
    const gateId = nonEmptyString(entry.gate_id) ? entry.gate_id : null;
    const reasonGateId = nonEmptyString(entry.reason_gate_id) ? entry.reason_gate_id : null;
    const item = { status: 'pending', gate_id: gateId, reason_gate_id: reasonGateId };
    out[f.id] = item;
    if (!gateId) continue;
    const anchor = roomProjection.readGateAnswerAnchor(handle, gateId);
    if (!anchor || anchor.found !== true) continue;
    const choice = choiceOf(anchor);
    if (choice === 'approve') {
      item.status = 'approved';
    } else if (choice === 'defer') {
      item.status = 'deferred';
    } else if (choice !== null && choice !== 'reject') {
      item.status = 'rejected';
      item.reason = CONSTANTS.REJECT_REASON_ENUM[choice];
      item.reason_decision_node_id = anchor.decision_node_id || null;
    } else if (choice === 'reject') {
      item.status = 'reason_pending';
      if (!reasonGateId) continue;
      const ra = roomProjection.readGateAnswerAnchor(handle, reasonGateId);
      if (!ra || ra.found !== true) continue;
      const reason = reasonOf(ra);
      if (reason === null) continue;
      item.status = 'rejected';
      item.reason = reason;
      item.reason_decision_node_id = ra.decision_node_id || null;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Readiness (design 4.2) and draw planning (design 4.4, 4.6)
// ---------------------------------------------------------------------------

function refuse(reason) {
  return { ok: false, reason: reason };
}

/**
 * Readiness of one draft for its commit card. Checks in this fixed order:
 * commit_confirmed_elsewhere; about_node_not_qualified (Phase 408 door 2, CTO-28: before
 * the override branch, so an override cannot commit to a candidate); override mode (ok); audit_required; audit_run_unknown;
 * audit_packet_mismatch; audit_incomplete; audit_stale or audit_attempts_exhausted;
 * audit_unanswered; ok (audited). A missing draft is the door input refusal
 * commit_unknown. commit_door_only is not a readiness code (design 4.8, gate_render).
 */
function commitReadiness(handle, commitId, opts) {
  const o = opts || {};
  const draft = readDraft(handle, commitId);
  if (!draft) return refuse('commit_unknown');
  const p = draft.properties;
  if (Object.prototype.hasOwnProperty.call(p, 'commit_status') || draft.review_status === 'confirmed') {
    return refuse('commit_confirmed_elsewhere');
  }
  if (opportunityNotQualified(readNodeRow(handle, p.about_node_id))) return refuse('about_node_not_qualified');
  const runId = nonEmptyString(p.current_run_id) ? p.current_run_id : null;
  if (o.overrideMode === true) {
    return { ok: true, mode: 'override', run_id: runId, answers: runId ? readFindingAnswers(handle, commitId) : {} };
  }
  if (!runId) return refuse('audit_required');
  const audit = readNodeRow(handle, CONSTANTS.AUDIT_PREFIX + runId);
  if (!audit) return refuse('audit_required');
  const request = readAuditRequest(handle, runId);
  if (!request || request.commit_id !== commitId) return refuse('audit_run_unknown');
  if (audit.properties.packet_hash !== request.packet_hash) return refuse('audit_packet_mismatch');
  if (audit.properties.record_valid !== true) return refuse('audit_incomplete');
  if (!isRecordFresh(handle, request, draft.id, p.about_node_id)) {
    const attempts = Number(p.audit_attempts) || 0;
    return refuse(attempts >= CONSTANTS.MAX_AUDIT_ATTEMPTS ? 'audit_attempts_exhausted' : 'audit_stale');
  }
  const answers = readFindingAnswers(handle, commitId);
  for (const k of Object.keys(answers)) {
    if (answers[k].status === 'pending' || answers[k].status === 'reason_pending') return refuse('audit_unanswered');
  }
  return { ok: true, mode: 'audited', run_id: runId, answers: answers };
}

/**
 * The cards to draw for the current run: a body finding with no card, or whose card
 * is neither answered nor live, gets role finding; a rejected finding whose reason
 * card is missing, or neither answered nor live, gets role reason. isLive is the
 * caller's function (gate id to boolean), so this module never requires lib/mcp.
 */
function findingsToDraw(handle, commitId, isLive) {
  const live = typeof isLive === 'function' ? isLive : () => false;
  const draft = readDraft(handle, commitId);
  if (!draft) return [];
  const answers = readFindingAnswers(handle, commitId);
  const findings = bodyFindingsOf(handle, draft.properties.current_run_id);
  const answered = (gateId) => {
    const a = roomProjection.readGateAnswerAnchor(handle, gateId);
    return Boolean(a && a.found === true);
  };
  const out = [];
  for (const f of findings) {
    const a = answers[f.id];
    if (!a) continue;
    let role = null;
    if (a.status === 'pending' && (!a.gate_id || (!answered(a.gate_id) && !live(a.gate_id)))) role = 'finding';
    if (a.status === 'reason_pending' && (!a.reason_gate_id || (!answered(a.reason_gate_id) && !live(a.reason_gate_id)))) role = 'reason';
    if (role) {
      out.push({ finding_id: f.id, role: role, text: f.properties.text, kind: f.properties.kind, severity: f.properties.severity });
    }
  }
  return out;
}

/**
 * Merge card entries {finding_id, role: finding or reason, gate_id} into the draft's
 * finding_gates map. Earlier entries are kept. Throws on a bad entry before writing.
 */
function recordFindingGates(db, commitId, entries) {
  if (!Array.isArray(entries)) throw new Error('recordFindingGates: entries must be an array');
  for (const e of entries) {
    if (!isPlainObject(e) || !nonEmptyString(e.finding_id) || !nonEmptyString(e.gate_id) || (e.role !== 'finding' && e.role !== 'reason')) {
      throw new Error('recordFindingGates: bad entry');
    }
  }
  return roomChangeLog.withRoomTx(db, () => {
    const draft = readDraft(db, commitId);
    if (!draft) throw new Error('recordFindingGates: no draft');
    const fg = Object.assign({}, findingGatesOf(draft));
    for (const e of entries) {
      const prev = isPlainObject(fg[e.finding_id]) ? fg[e.finding_id] : { gate_id: null, reason_gate_id: null };
      const next = { gate_id: prev.gate_id || null, reason_gate_id: prev.reason_gate_id || null };
      if (e.role === 'finding') next.gate_id = e.gate_id;
      else next.reason_gate_id = e.gate_id;
      fg[e.finding_id] = next;
    }
    updateDoorProps(db, draft.id, { finding_gates: fg });
    return fg;
  });
}

/**
 * Plan the commit card draw (design 4.1, op draw_commit; 4.4 delta re-audit), in one
 * withRoomTx. Door input refusals: commit_unknown, already_committed. Ready returns
 * {ok, ready, draft_id, about_node_id, run_id, override_mode}. When the audit is
 * missing or stale, a stored request with no filed record and an equal packet hash is
 * returned again (audit_required, no new row). Otherwise a new request costs one
 * attempt: below MAX_AUDIT_ATTEMPTS it is written, audit_attempts rises, and the
 * reason is returned with the new audit_request and the dispatch directive; at the
 * cap the result is audit_attempts_exhausted and nothing is written. Every other
 * refusal is returned as it is.
 */
function prepareCommitDraw(db, roomDir, commitId, opts) {
  const o = opts || {};
  return roomChangeLog.withRoomTx(db, () => {
    const draft = readDraft(db, commitId);
    if (!draft) return refuse('commit_unknown');
    if (draft.properties.commit_status === 'committed') return refuse('already_committed');
    const overrideMode = o.overrideMode === true;
    const ready = commitReadiness(db, commitId, { overrideMode: overrideMode });
    if (ready.ok) {
      return {
        ok: true,
        ready: true,
        draft_id: draft.id,
        about_node_id: draft.properties.about_node_id,
        run_id: ready.run_id,
        override_mode: overrideMode,
      };
    }
    const reason = ready.reason;
    if (reason !== 'audit_required' && reason !== 'audit_stale' && reason !== 'audit_attempts_exhausted') return ready;
    const pending = pendingRequest(db, roomDir, commitId);
    if (pending && pending.same) {
      return { ok: false, reason: 'audit_required', audit_request: pending.audit_request, dispatch: dispatchFor(pending.audit_request.run_id) };
    }
    const attempts = Number(draft.properties.audit_attempts) || 0;
    if (attempts >= CONSTANTS.MAX_AUDIT_ATTEMPTS) return refuse('audit_attempts_exhausted');
    updateDoorProps(db, draft.id, { audit_attempts: attempts + 1 });
    const auditRequest = issueRequest(db, roomDir, commitId);
    return {
      ok: false,
      reason: reason,
      audit_request: auditRequest,
      dispatch: dispatchFor(auditRequest.run_id),
    };
  });
}

// ---------------------------------------------------------------------------
// The commit transition (design 4.2 item 3; 4.6 "What the commit writes")
// ---------------------------------------------------------------------------

const REJECT_REASON_VALUES = new Set(Object.values(CONSTANTS.REJECT_REASON_ENUM));

/**
 * Write the commitment, inside the caller's gate_answer transaction (withRoomTx nests).
 * Throws on any failure, so the caller's whole answer rolls back; nothing here is soft.
 * Order: the draft must be open (missing, not proposed or carrying commit_status is
 * commit_confirmed_elsewhere); readiness again on this handle; confirmNode on the draft
 * (the human approve, through confirm-node.cjs, called through its module object);
 * the revisions and digests of the draft and the about node; the commit props through
 * updateDoorProps (audit_record_id or override, never both, never a null key); one
 * REJECTED_BECAUSE edge per rejected finding to the decision node of its reason answer;
 * for an override one decision_audit_override event keyed per commit (Q3).
 * conditions, open_conditions and the rejection edges come from the audited answers
 * only: an override commitment carries none of them.
 */
function applyCommit(db, roomDir, params) {
  const p = params || {};
  const commitId = p.commitId;
  if (!nonEmptyString(commitId)) throw new Error('applyCommit: commitId is required');
  const overrideMode = p.overrideMode === true;
  return roomChangeLog.withRoomTx(db, () => {
    const draft = readDraft(db, commitId);
    if (!draft || draft.review_status !== 'proposed' || Object.prototype.hasOwnProperty.call(draft.properties, 'commit_status')) {
      throw new Error('commit_confirmed_elsewhere');
    }
    const ready = commitReadiness(db, commitId, { overrideMode: overrideMode });
    if (!ready || ready.ok !== true) {
      throw new Error(String((ready && ready.reason) || 'audit_required'));
    }
    const confirmed = confirmMod.confirmNode(db, draft.id, confirmMod.resolveByUser(roomDir), p.confirmReason);
    if (!confirmed || confirmed.ok !== true) {
      throw new Error('applyCommit: the draft was not confirmed: ' + String((confirmed && confirmed.reason) || 'unknown'));
    }
    const aboutId = draft.properties.about_node_id;
    const revisions = { draft: revisionOrNull(db, draft.id), about: revisionOrNull(db, aboutId) };
    const digests = { draft: nodeDigest(db, draft.id), about: nodeDigest(db, aboutId) };

    const answers = (!overrideMode && isPlainObject(ready.answers)) ? ready.answers : {};
    const conditions = [];
    const openConditions = [];
    const rejected = [];
    for (const fid of Object.keys(answers).sort()) {
      const a = answers[fid];
      if (a.status === 'approved') conditions.push(fid);
      else if (a.status === 'deferred') openConditions.push(fid);
      else if (a.status === 'rejected') rejected.push(fid);
    }

    const patch = {
      commit_status: 'committed',
      subject_revision_at_commit: revisions,
      subject_digest_at_commit: digests,
      conditions: conditions,
      open_conditions: openConditions,
    };
    if (overrideMode) {
      patch.override = CONSTANTS.OVERRIDE_REASON;
    } else {
      if (!nonEmptyString(ready.run_id)) throw new Error('applyCommit: an audited commit has no run id');
      patch.audit_record_id = CONSTANTS.AUDIT_PREFIX + ready.run_id;
    }
    updateDoorProps(db, draft.id, patch);

    for (const fid of rejected) {
      const a = answers[fid];
      if (!nonEmptyString(a.reason_decision_node_id)) {
        throw new Error('applyCommit: the reject reason of ' + fid + ' has no decision node');
      }
      if (!REJECT_REASON_VALUES.has(a.reason)) {
        throw new Error('applyCommit: the reject reason of ' + fid + ' is not in the enum');
      }
      const res = edges.writeEdge(db, {
        source_id: fid,
        target_id: a.reason_decision_node_id,
        edge_type: 'REJECTED_BECAUSE',
        properties: { reason: a.reason },
      });
      if (!res || res.ok !== true) {
        throw new Error('applyCommit: REJECTED_BECAUSE not written: ' + String((res && res.reason) || 'unknown'));
      }
    }

    if (overrideMode) {
      const ev = memoryEvents.logEvent(db, CONSTANTS.EVENT_OVERRIDE, {
        commit_id: commitId,
        commit_verb: draft.properties.commit_verb,
        answered_via: p.answeredVia,
        dedupe_key: CONSTANTS.OVERRIDE_KEY_PREFIX + commitId,
      });
      if (!ev || ev.ok !== true) {
        throw new Error('applyCommit: the override event was not written: ' + String((ev && ev.reason) || 'unknown'));
      }
    }

    return {
      commit_id: commitId,
      draft_id: draft.id,
      mode: overrideMode ? 'override' : 'audited',
      conditions: conditions,
      open_conditions: openConditions,
      rejected: rejected,
    };
  });
}

// ---------------------------------------------------------------------------
// Commitments and the licence (design 4.7)
// ---------------------------------------------------------------------------

function modeOf(props) {
  return props.override === CONSTANTS.OVERRIDE_REASON ? 'override' : 'audited';
}

/**
 * The licence predicate: a door commitment with commit_status committed and, as
 * written at its transition, an audit_record_id under audit:decision: or the
 * override no_audit. review_status is not read. Accepts a readCommitment result or a
 * readNodeRow row.
 */
function isLicensedCommitment(row) {
  if (!isPlainObject(row)) return false;
  const props = isPlainObject(row.properties) ? row.properties : row;
  const id = typeof row.draft_id === 'string' ? row.draft_id : row.id;
  if (typeof id === 'string' && !id.startsWith(CONSTANTS.DRAFT_PREFIX)) return false;
  if (!nonEmptyString(props.commit_id)) return false;
  if (props.commit_status !== 'committed') return false;
  const audited = typeof props.audit_record_id === 'string'
    && props.audit_record_id.startsWith(CONSTANTS.AUDIT_PREFIX)
    && props.audit_record_id.length > CONSTANTS.AUDIT_PREFIX.length;
  return audited || props.override === CONSTANTS.OVERRIDE_REASON;
}

/** One door draft as a commitment view, or null for an unknown id. */
function readCommitment(handle, commitId) {
  const row = readDraft(handle, commitId);
  if (!row) return null;
  const p = row.properties;
  const view = {
    commit_id: nonEmptyString(p.commit_id) ? p.commit_id : commitId,
    draft_id: row.id,
    commit_verb: p.commit_verb || null,
    about_node_id: p.about_node_id || null,
    text: typeof p.text === 'string' ? p.text : null,
    commit_status: p.commit_status || null,
    audit_record_id: p.audit_record_id || null,
    override: p.override || null,
    mode: p.commit_status === 'committed' ? modeOf(p) : null,
  };
  view.licensed = isLicensedCommitment(view);
  return view;
}

function idList(value) {
  return Array.isArray(value) ? value.filter(nonEmptyString) : [];
}

/**
 * The rejected body findings of an audited commitment, read from the record a rejection
 * leaves: one REJECTED_BECAUSE edge from each rejected finding of the committed run
 * (applyCommit writes them in the commit transaction). The ids are sorted as applyCommit
 * sorts them. An override commitment has no run, so it has none. Read only.
 */
function rejectedFindingsOf(handle, auditRecordId) {
  if (!nonEmptyString(auditRecordId) || !auditRecordId.startsWith(CONSTANTS.AUDIT_PREFIX)) return [];
  const runId = auditRecordId.slice(CONSTANTS.AUDIT_PREFIX.length);
  if (!nonEmptyString(runId)) return [];
  const pre = CONSTANTS.FINDING_PREFIX + runId + ':';
  const rows = handle.prepare(
    "SELECT DISTINCT source FROM edges WHERE type = 'REJECTED_BECAUSE' AND substr(source, 1, ?) = ?"
  ).all(pre.length, pre);
  return rows.map((r) => r.source).filter(nonEmptyString).sort();
}

/**
 * The room's commitments: door drafts with commit_status committed. Read only.
 * conditions and open_conditions are the stored commit props (accepted and deferred body
 * findings); rejected is read from the REJECTED_BECAUSE edges of the committed run. An
 * override commitment has three empty lists.
 */
function listCommitments(handle) {
  const pre = CONSTANTS.DRAFT_PREFIX;
  const rows = handle.prepare(
    "SELECT id FROM nodes WHERE type = 'decision' AND substr(id, 1, ?) = ? " +
    "AND CASE WHEN json_valid(properties) THEN json_extract(properties, '$.commit_status') END = 'committed' " +
    'ORDER BY created_at ASC, rowid ASC'
  ).all(pre.length, pre);
  const out = [];
  for (const r of rows) {
    const row = readNodeRow(handle, r.id);
    if (!row) continue;
    const p = row.properties;
    out.push({
      commit_id: nonEmptyString(p.commit_id) ? p.commit_id : commitIdOfDraft(row.id),
      commit_verb: p.commit_verb || null,
      about_node_id: p.about_node_id || null,
      mode: modeOf(p),
      audit_record_id: p.audit_record_id || null,
      conditions: idList(p.conditions),
      open_conditions: idList(p.open_conditions),
      rejected: rejectedFindingsOf(handle, p.audit_record_id),
    });
  }
  return out;
}

module.exports = {
  CONSTANTS,
  QUALIFIED_OPPORTUNITY_LIFECYCLES,
  opportunityNotQualified,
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
  readProblemType,
  buildAuditPacketFrom,
  buildAuditPacket,
  recordAuditRequest,
  readAuditRequest,
  readLatestRequestForCommit,
  validateRecord,
  writeDecisionAudit,
  openCommitDraft,
  fileAuditRecord,
  readFindingAnswers,
  isRecordFresh,
  commitReadiness,
  findingsToDraw,
  recordFindingGates,
  prepareCommitDraw,
  applyCommit,
  listCommitments,
  readCommitment,
  isLicensedCommitment,
};
