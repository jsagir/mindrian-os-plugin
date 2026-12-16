'use strict';
/*
 * Phase 415 plan 16 - typed-concept: the room TERM writer (owner ruling 8 of
 * 2026-12-16; design 415 slice S6 bullets 1 and 2; rows D-M9, R-M8, Z-M2).
 *
 * A room term is one node of type 'concept' with the props name (the term),
 * aliases, means, kind and from. It links to its home section (MAPS_TO_SECTION),
 * to a broader term (PART_OF {relation:'broader_term'}) and to its first use
 * (SOURCED_FROM {relation:'sourced_from'}), each only when the target node exists.
 *
 * Canon Part 9:
 *   - Writes go through the two chokepoints only: lib/core/node-insert.cjs
 *     insertNode for the node and lib/core/navigation/edges.cjs writeEdge for
 *     every edge. No raw SQL write here.
 *   - A concept is born 'proposed' (no review_status argument, the column
 *     default), created_by 'system', epistemic_type 'observation' (design G3).
 *     A concept is not a truth claim (canon Appendix D entry 51); a person
 *     confirms it only with an answer on the term_batch card (plan 415-17).
 *   - Idempotent: when the node exists the writer returns existed true and
 *     writes nothing, so a later framework run never overwrites an owner edit.
 *
 * Canon Part 8: the name, aliases and means are room content. The Part 8 room
 *   lexicon records the name and each alias as room_term (part8-room-lexicon.cjs),
 *   so the egress guard sees them. This module opens no network path and never
 *   calls the Brain. Edge props are enum only.
 *
 * Takes a caller-owned db handle; never opens room.db. Never throws on caller
 * input; returns {ok:false, reason, detail?}.
 *
 * Hyphens only, no em dash.
 */

const { insertNode } = require('../node-insert.cjs');
const { writeEdge } = require('./edges.cjs');

const CONCEPT_KINDS = Object.freeze(['thing', 'actor-role', 'method', 'measure', 'place', 'event', 'other']);
const CONCEPT_FROM = Object.freeze(['framework_run', 'owner']);
const NAME_MAX = 80;
const ALIAS_MAX = 80;
const ALIASES_MAX = 10;
const MEANS_MAX = 300;

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

// 'concept:' + slug: lowercase; each run of characters outside a to z and 0 to 9
// becomes one hyphen; leading and trailing hyphens are trimmed.
function CONCEPT_NODE_ID(name) {
  const slug = String(name == null ? '' : name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return 'concept:' + slug;
}

function nodeExists(db, id) {
  if (typeof id !== 'string' || id.length === 0) return false;
  try {
    return !!db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(id);
  } catch (_e) {
    return false;
  }
}

function validate(params) {
  if (!isPlainObject(params)) return { reason: 'invalid_params' };
  const name = typeof params.name === 'string' ? params.name.trim() : '';
  if (name.length === 0 || name.length > NAME_MAX) return { reason: 'invalid_name' };
  const rawAliases = params.aliases === undefined || params.aliases === null ? [] : params.aliases;
  if (!Array.isArray(rawAliases) || rawAliases.length > ALIASES_MAX) return { reason: 'invalid_aliases' };
  const aliases = [];
  for (const a of rawAliases) {
    if (typeof a !== 'string') return { reason: 'invalid_aliases' };
    const t = a.trim();
    if (t.length === 0 || t.length > ALIAS_MAX) return { reason: 'invalid_aliases' };
    if (aliases.indexOf(t) === -1) aliases.push(t);
  }
  const means = params.means === undefined || params.means === null ? '' : params.means;
  if (typeof means !== 'string' || means.length > MEANS_MAX) return { reason: 'invalid_means' };
  if (CONCEPT_KINDS.indexOf(params.kind) === -1) return { reason: 'invalid_kind', detail: String(params.kind).slice(0, 40) };
  if (CONCEPT_FROM.indexOf(params.from) === -1) return { reason: 'invalid_from', detail: String(params.from).slice(0, 40) };
  if (CONCEPT_NODE_ID(name) === 'concept:') return { reason: 'invalid_name' };
  return { ok: true, name, aliases, means, kind: params.kind, from: params.from };
}

// writeConceptNode(db, {name, aliases, means, kind, from, homeSectionId, broaderConceptId, sourcedFrom})
// -> {ok:true, node_id, existed, edges_written} | {ok:false, reason, detail?}
function writeConceptNode(db, params) {
  const v = validate(params);
  if (!v.ok) {
    const out = { ok: false, reason: v.reason };
    if (v.detail) out.detail = v.detail;
    return out;
  }
  if (!db || typeof db.prepare !== 'function') return { ok: false, reason: 'invalid_db' };
  const nodeId = CONCEPT_NODE_ID(v.name);
  if (nodeExists(db, nodeId)) return { ok: true, node_id: nodeId, existed: true, edges_written: 0 };
  let propsJson;
  try {
    propsJson = JSON.stringify({ name: v.name, aliases: v.aliases, means: v.means, kind: v.kind, from: v.from });
  } catch (_e) {
    return { ok: false, reason: 'properties_serialize_failed' };
  }
  try {
    insertNode(db, nodeId, 'concept', propsJson, {
      source_path: 'concept:' + v.from,
      created_by: 'system',
      epistemic_type: 'observation',
    });
  } catch (e) {
    return { ok: false, reason: 'concept_write_failed', detail: String((e && e.message) || '').slice(0, 80) };
  }
  let edgesWritten = 0;
  const p = params;
  const links = [
    [p.homeSectionId, 'MAPS_TO_SECTION', { relation: 'home' }],
    [p.broaderConceptId, 'PART_OF', { relation: 'broader_term' }],
    [p.sourcedFrom, 'SOURCED_FROM', { relation: 'sourced_from' }],
  ];
  for (const [target, type, props] of links) {
    if (typeof target !== 'string' || target === nodeId || !nodeExists(db, target)) continue;
    const r = writeEdge(db, { source_id: nodeId, target_id: target, edge_type: type, properties: props });
    if (r && r.ok === true) edgesWritten += 1;
  }
  return { ok: true, node_id: nodeId, existed: false, edges_written: edgesWritten };
}

module.exports = {
  writeConceptNode,
  CONCEPT_KINDS,
  CONCEPT_FROM,
  CONCEPT_NODE_ID,
};
