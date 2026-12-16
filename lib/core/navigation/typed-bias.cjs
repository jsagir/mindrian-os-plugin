'use strict';
/*
 * Phase 415 plan 12 - typed-bias: the room BIAS node writer (owner rulings 6
 * and 7 of 2026-12-16; design 415 slice S5 "Bias"; canon Appendix D entry 51).
 *
 * A bias is a way the room's own reasoning may go wrong. The room records it as
 * one node of type 'bias' and links it with CONCERNS {relation:'may_distort'} to
 * each claim, CausalClaim or decision that it may distort.
 *
 * Canon Part 9:
 *   - Writes go through the two chokepoints only: lib/core/node-insert.cjs
 *     insertNode for the node and lib/core/navigation/edges.cjs writeEdge for
 *     every edge. No raw SQL write here.
 *   - A bias is born 'proposed' (no review_status argument, the column default).
 *     'bias' is a TRUTH_CLAIM_TYPES member (transitions.cjs, entry 51), so only a
 *     human byUser confirms or closes it. An agent never confirms a bias.
 *   - epistemic_type 'interpretation' (design G3): a bias is a reading of the
 *     room's reasoning, not an extracted fact.
 *
 * Canon Part 8: the name, text and warning_sign props are room content. The
 *   Part 8 room lexicon records the name as room_term and the text as claim, so
 *   the egress guard sees both. This module opens no network path and never
 *   calls the Brain. Edge props are enum only.
 *
 * Takes a caller-owned db handle (the typed-entity.cjs idiom); never opens
 * room.db and never requires node:sqlite. Never throws on caller input; returns
 * {ok:false, reason, detail?}.
 *
 * Hyphens only, no em dash.
 */

const crypto = require('node:crypto');
const { insertNode } = require('../node-insert.cjs');
const { writeEdge } = require('./edges.cjs');

const BIAS_SOURCES = Object.freeze(['owner', 'framework_run', 'theo_method_bias_seen']);
const CONCERNS_TARGET_TYPES = Object.freeze(new Set(['claim', 'CausalClaim', 'decision']));
const NAME_MAX = 120;
const TEXT_MAX = 300;
const WARNING_MAX = 200;
const CONCERNS_MIN = 1;
const CONCERNS_MAX = 10;

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

// The stable bias id: 'bias:' + the first 16 hex of sha256 of the lowercased
// trimmed name. The same name always names the same node (idempotent re-write).
function BIAS_NODE_ID(name) {
  const key = String(name == null ? '' : name).trim().toLowerCase();
  return 'bias:' + crypto.createHash('sha256').update(key, 'utf8').digest('hex').slice(0, 16);
}

function nodeTypeOf(db, id) {
  try {
    const row = db.prepare('SELECT type FROM nodes WHERE id = ?').get(id);
    return row ? row.type : null;
  } catch (_e) {
    return null;
  }
}

// writeBiasNode(db, params) -> {ok:true, node_id, edges_written} | {ok:false, reason, detail?}
// params = {name, text, warning_sign?, source, concerns: [nodeId], sourced_from?}.
// Every check runs before any write.
function writeBiasNode(db, params) {
  if (!db || typeof db.prepare !== 'function') return { ok: false, reason: 'invalid_db' };
  if (!isPlainObject(params)) return { ok: false, reason: 'invalid_params' };
  const { name, text, warning_sign: warningSign, source, concerns, sourced_from: sourcedFrom } = params;

  if (typeof name !== 'string' || name.trim().length === 0 || name.trim().length > NAME_MAX) {
    return { ok: false, reason: 'invalid_name' };
  }
  if (typeof text !== 'string' || text.trim().length === 0 || text.length > TEXT_MAX || /[\r\n]/.test(text)) {
    return { ok: false, reason: 'invalid_text' };
  }
  if (warningSign !== undefined && warningSign !== null
    && (typeof warningSign !== 'string' || warningSign.length > WARNING_MAX || /[\r\n]/.test(warningSign))) {
    return { ok: false, reason: 'invalid_warning_sign' };
  }
  if (typeof source !== 'string' || BIAS_SOURCES.indexOf(source) === -1) {
    return { ok: false, reason: 'invalid_source', detail: String(source).slice(0, 40) };
  }
  if (!Array.isArray(concerns) || concerns.length < CONCERNS_MIN || concerns.length > CONCERNS_MAX) {
    return { ok: false, reason: 'invalid_concerns' };
  }
  const targets = [];
  for (const id of concerns) {
    if (typeof id !== 'string' || id.length === 0) return { ok: false, reason: 'invalid_concerns' };
    if (targets.indexOf(id) !== -1) continue;
    if (!CONCERNS_TARGET_TYPES.has(nodeTypeOf(db, id))) {
      return { ok: false, reason: 'invalid_concerns_target', detail: id.slice(0, 120) };
    }
    targets.push(id);
  }
  const hasSourcedFrom = typeof sourcedFrom === 'string' && sourcedFrom.length > 0
    && nodeTypeOf(db, sourcedFrom) !== null;

  const cleanName = name.trim();
  const props = { name: cleanName, text: text.trim(), source: source };
  if (typeof warningSign === 'string' && warningSign.trim().length > 0) props.warning_sign = warningSign.trim();
  const nodeId = BIAS_NODE_ID(cleanName);
  try {
    // No review_status argument: the column default 'proposed' applies.
    insertNode(db, nodeId, 'bias', JSON.stringify(props), {
      source_path: nodeId,
      created_by: 'larry',
      epistemic_type: 'interpretation',
    });
  } catch (e) {
    return { ok: false, reason: 'bias_write_failed', detail: String((e && e.message) || '').slice(0, 80) };
  }

  let edgesWritten = 0;
  for (const target of targets) {
    const r = writeEdge(db, {
      source_id: nodeId, target_id: target, edge_type: 'CONCERNS',
      properties: { relation: 'may_distort' },
    });
    if (!r || r.ok !== true) {
      return { ok: false, reason: 'concerns_edge_failed', detail: (r && r.reason) || 'unknown', node_id: nodeId, edges_written: edgesWritten };
    }
    edgesWritten += 1;
  }
  const result = { ok: true, node_id: nodeId, edges_written: edgesWritten };
  if (hasSourcedFrom) {
    const s = writeEdge(db, {
      source_id: nodeId, target_id: sourcedFrom, edge_type: 'SOURCED_FROM',
      properties: { relation: 'sourced_from' },
    });
    result.sourced_from_written = !!(s && s.ok === true);
  }
  return result;
}

module.exports = { writeBiasNode, BIAS_SOURCES, BIAS_NODE_ID, CONCERNS_TARGET_TYPES };
