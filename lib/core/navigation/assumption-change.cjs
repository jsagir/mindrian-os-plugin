'use strict';
// Phase 415 plan 15 (ROOMHUB-21) - the answer of an assumption_change card.
//
// Owner ruling 7, second half: an assumption marked for challenge or revision stays visible
// with its own state, linked to what rests on it, until the owner confirms its replacement or
// keeps it. Design 415 slice S5 "Assumption to change" (rows R-B1, R2-M6, R2-M7). Module shape
// follows lib/core/cause-effect-card.cjs (CARD_KIND, isCard, one answer function).
//
// Only a human answer reaches this module: gate.cjs _applyRatification calls it for an approved
// card of kind assumption_change, inside the gate_answer transaction and outside _softStep, so
// any throw here rolls the whole answer back (persistence_failed) and the gate stays answerable.
//
// keep: merge {resolved:'kept', resolved_by:<decision node id>} into each OPEN challenge edge
//   (read, merge, write the same source, target and type through writeEdge). A confirmed edge
//   is not updated by writeEdge (written false), so this throws challenge_edge_confirmed.
// replace, in canon Appendix D entry 46 order (close a prior confirmed version only after a
//   human confirms its replacement in the same answer):
//   1. the replacement is the first evidence id of type claim; promote it through the caller's
//      promoteClaim (the room verification floor path of gate.cjs).
//   2. not confirmed: outcome replacement_held, nothing else is written.
//   3. old confirmed: CONTRADICTS replacement to old when absent, supersedeOnGateAnswer (its first
//      caller; a refusal throws), SUPERSEDES when absent, merge resolved 'replaced'.
//      old proposed: promoteNodeStatus proposed -> rejected by the human byUser, SUPERSEDES,
//      merge resolved 'replaced'.
//      old needs_evidence: SUPERSEDES only, outcome replacement_pending (no new transition).
// A malformed card does not block the gate: a subject that is not an assumption-kind node gives
// not_an_assumption, replace with no claim in evidence gives no_replacement; both write nothing.
//
// Design section 10: the reader (insights.cjs) counts resolved only when resolved_by names a
// gate decision node with a SOURCED_FROM edge to the assumption. Residual risk, recorded: a
// graph_write that copies a real decision id from an earlier answer on the same assumption.
//
// Writes go only through writeEdge, promoteNodeStatus and supersedeOnGateAnswer (Canon Part 9).
// No Brain, no network (Canon Part 8). Hyphens only.

const { writeEdge } = require('./edges.cjs');
const { promoteNodeStatus } = require('./transitions.cjs');
const { resolveByUser } = require('./confirm-node.cjs');
const { listChallengeEdges } = require('./insights.cjs');

const CARD_KIND_ASSUMPTION_CHANGE = 'assumption_change';

function isAssumptionChangeCard(card) {
  return !!(card && typeof card === 'object' && card.kind === CARD_KIND_ASSUMPTION_CHANGE);
}

function _parse(raw) {
  try {
    const v = JSON.parse(raw || '{}');
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  } catch (_e) {
    return {};
  }
}

function _node(db, id) {
  if (typeof id !== 'string' || id.length === 0) return null;
  return db.prepare('SELECT id, type, review_status, properties FROM nodes WHERE id = ?').get(id) || null;
}

function _isAssumptionKind(row) {
  if (!row) return false;
  if (row.type === 'assumption') return true;
  return (row.type === 'claim' || row.type === 'CausalClaim') && _parse(row.properties).knowledge_type === 'assumption';
}

function _edgeExists(db, source, target, type) {
  return !!db.prepare('SELECT 1 AS x FROM edges WHERE source = ? AND target = ? AND type = ?').get(source, target, type);
}

// The chosen option ids of the card, mapped from labels when a caller sent labels.
function _choice(card, chosen) {
  const list = Array.isArray(chosen) ? chosen : [];
  const opts = (card && Array.isArray(card.options)) ? card.options : [];
  const ids = list.map((c) => {
    const o = opts.find((x) => x && (x.id === c || x.label === c));
    return o && typeof o.id === 'string' ? o.id : c;
  });
  if (ids.indexOf('keep') !== -1) return 'keep';
  if (ids.indexOf('replace') !== -1) return 'replace';
  return null;
}

function _mergeResolved(db, assumptionId, resolved, decisionNodeId) {
  let n = 0;
  for (const e of listChallengeEdges(db, assumptionId)) {
    if (!e.open) continue;
    const props = Object.assign({}, e.properties, { resolved: resolved, resolved_by: decisionNodeId });
    const r = writeEdge(db, { source_id: e.source, target_id: e.target, edge_type: e.type, properties: props });
    if (!r || r.ok !== true) throw new Error('challenge_edge_write_failed: ' + String((r && r.reason) || 'unknown'));
    if (r.written === false) throw new Error('challenge_edge_confirmed');
    n += 1;
  }
  return n;
}

function _ensureSupersedes(db, replacementId, oldId) {
  if (_edgeExists(db, replacementId, oldId, 'SUPERSEDES')) return;
  const r = writeEdge(db, {
    source_id: replacementId, target_id: oldId, edge_type: 'SUPERSEDES',
    properties: { relation: 'supersedes', origin: 'assumption_change' },
  });
  if (!r || r.ok !== true) throw new Error('supersedes_edge_write_failed: ' + String((r && r.reason) || 'unknown'));
  if (r.written === false) throw new Error('supersedes_edge_confirmed');
}

function _result(outcome, assumptionId, replacementId, edgesResolved) {
  return { outcome: outcome, assumption_id: assumptionId, replacement_id: replacementId || null, edges_resolved: edgesResolved || 0 };
}

// applyAssumptionChangeAnswer(db, roomDir, {card, chosen, verdict, decisionNodeId, promoteClaim})
// -> null for a verdict that is not approve, else {outcome, assumption_id, replacement_id, edges_resolved}.
function applyAssumptionChangeAnswer(db, roomDir, params) {
  const p = params && typeof params === 'object' ? params : {};
  if (p.verdict !== 'approve') return null;
  const card = p.card && typeof p.card === 'object' ? p.card : {};
  const assumptionId = typeof card.subjectNodeId === 'string' ? card.subjectNodeId
    : (typeof card.subject_node_id === 'string' ? card.subject_node_id : null);
  const old = _node(db, assumptionId);
  if (!_isAssumptionKind(old)) return _result('not_an_assumption', assumptionId, null, 0);
  if (typeof p.decisionNodeId !== 'string' || p.decisionNodeId.length === 0) {
    throw new Error('assumption_change_no_decision_node');
  }
  const choice = _choice(card, p.chosen);
  if (choice === 'keep') {
    return _result('kept', assumptionId, null, _mergeResolved(db, assumptionId, 'kept', p.decisionNodeId));
  }
  if (choice !== 'replace') return _result('no_choice', assumptionId, null, 0);

  const evidence = Array.isArray(card.evidenceNodeIds) ? card.evidenceNodeIds
    : (Array.isArray(card.evidence_node_ids) ? card.evidence_node_ids : []);
  let rep = null;
  for (const id of evidence) {
    if (id === assumptionId) continue;
    const row = _node(db, id);
    if (row && row.type === 'claim') { rep = row; break; }
  }
  if (!rep) return _result('no_replacement', assumptionId, null, 0);

  // 1. Promote the replacement first (canon entry 46 order).
  if (rep.review_status !== 'confirmed' && typeof p.promoteClaim === 'function'
    && (rep.review_status === 'proposed' || rep.review_status === 'needs_evidence')) {
    p.promoteClaim(rep.id, rep.review_status);
  }
  const repNow = _node(db, rep.id);
  // 2. Not confirmed: hold, write nothing else.
  if (!repNow || repNow.review_status !== 'confirmed') return _result('replacement_held', assumptionId, rep.id, 0);

  // 3. Branch on the old node only now.
  const byUser = resolveByUser(roomDir);
  if (old.review_status === 'confirmed') {
    if (!_edgeExists(db, rep.id, old.id, 'CONTRADICTS') && !_edgeExists(db, old.id, rep.id, 'CONTRADICTS')) {
      const c = writeEdge(db, {
        source_id: rep.id, target_id: old.id, edge_type: 'CONTRADICTS',
        properties: { relation: 'replacement', origin: 'assumption_change' },
      });
      if (!c || c.ok !== true) throw new Error('contradicts_edge_write_failed: ' + String((c && c.reason) || 'unknown'));
    }
    // Lazy: supersession-gate.cjs requires navigation.cjs at load time, and navigation.cjs requires
    // this module, so a top-level require would be a load-time cycle.
    const supersessionGate = require('../temporal/supersession-gate.cjs');
    const s = supersessionGate.supersedeOnGateAnswer(db, { verdict: 'approve', oldNodeId: old.id, newNodeId: rep.id, roomDir: roomDir });
    if (!s || s.ok !== true) throw new Error('supersession_refused: ' + String((s && s.reason) || 'unknown'));
    _ensureSupersedes(db, rep.id, old.id);
    return _result('replaced', assumptionId, rep.id, _mergeResolved(db, assumptionId, 'replaced', p.decisionNodeId));
  }
  if (old.review_status === 'proposed') {
    const t = promoteNodeStatus(db, old.id, 'proposed', 'rejected', byUser, 'gate_answer replace (assumption change)');
    if (!t || t.ok !== true) throw new Error('reject_old_failed: ' + String((t && t.reason) || 'unknown'));
    _ensureSupersedes(db, rep.id, old.id);
    return _result('replaced', assumptionId, rep.id, _mergeResolved(db, assumptionId, 'replaced', p.decisionNodeId));
  }
  if (old.review_status === 'needs_evidence') {
    _ensureSupersedes(db, rep.id, old.id);
    return _result('replacement_pending', assumptionId, rep.id, 0);
  }
  return _result('subject_not_open', assumptionId, rep.id, 0);
}

module.exports = {
  CARD_KIND_ASSUMPTION_CHANGE,
  isAssumptionChangeCard,
  applyAssumptionChangeAnswer,
};
