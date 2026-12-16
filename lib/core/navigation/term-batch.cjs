'use strict';
// Phase 415 plan 17 (ROOMHUB-23) - the term_batch card: one batch confirmation card per session
// for the room's proposed terms (owner ruling 8; design 415 slice S6 "Batch card"; rows D-M4,
// D-M5, R-M5, R2-m8; canon Appendix D entry 51).
//
// Why the server authors the options (D-M4, R-M5): an agent may ask for the card but must not
// write what the owner sees. buildTermBatchOptions reads the room's own proposed concept records
// and gate.cjs compares the caller's option ids with them, then writes the labels (the concept
// names) and the approving ids from the records.
// Why the cap is 3 (D-M5): 3 terms plus 'none' are 4 options, which is MAX_TOGGLE_N of the F.8
// card (lib/hmi/shape-f8-renderer.cjs). The other proposed terms wait for the next session's card.
//
// Canon Part 9: a concept is not a truth claim (entry 51), but it is confirmed only by a human
// gate answer: applyTermBatchAnswer confirms each chosen recorded option that is still a proposed
// concept through confirmNode with the human byUser of resolveByUser. Unchosen terms stay
// proposed. A reject or defer writes nothing. A failed confirm throws, so gate_answer rolls the
// whole answer back (persistence_failed) and the gate stays answerable.
// Canon Part 8: the card renders locally; the term names are room content guarded by the lexicon.
//
// This module requires confirm-node.cjs directly, never navigation.cjs, so there is no load-time
// cycle. Reads use the caller's handle; there is no raw write here. Hyphens only.

const { confirmNode, resolveByUser } = require('./confirm-node.cjs');

const CARD_KIND_TERM_BATCH = 'term_batch';
const TERM_BATCH_MAX = 3;
const NONE_OPTION = Object.freeze({ id: 'none', label: 'None of these' });

function _parse(raw) {
  try {
    const v = JSON.parse(raw || '{}');
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  } catch (_e) {
    return {};
  }
}

// buildTermBatchOptions(db) -> {options, approving, more}
// The proposed concept records, oldest first (created_at, then id), at most TERM_BATCH_MAX,
// each {id, label: name}, then the none option. A concept replaced by another term (an inbound
// SUPERSEDES edge) is not offered. approving lists the concept ids only.
function buildTermBatchOptions(db) {
  const rows = db.prepare(
    "SELECT n.id AS id, n.properties AS properties FROM nodes n WHERE n.type = 'concept' "
    + "AND n.review_status = 'proposed' "
    + "AND NOT EXISTS (SELECT 1 FROM edges e WHERE e.target = n.id AND e.type = 'SUPERSEDES') "
    + 'ORDER BY n.created_at, n.id LIMIT ' + (TERM_BATCH_MAX + 1)
  ).all();
  const picked = rows.slice(0, TERM_BATCH_MAX);
  const options = picked.map((r) => {
    const p = _parse(r.properties);
    const name = typeof p.name === 'string' && p.name.trim().length > 0 ? p.name.trim() : r.id;
    return { id: r.id, label: name };
  });
  const approving = options.map((o) => o.id);
  if (options.length > 0) options.push({ id: NONE_OPTION.id, label: NONE_OPTION.label });
  return { options: options, approving: approving, more: rows.length > TERM_BATCH_MAX };
}

// applyTermBatchAnswer(db, roomDir, {card, chosen, verdict, answeredVia})
// -> null when the verdict is not approve, else {confirmed: [ids], ignored: [ids]}.
function applyTermBatchAnswer(db, roomDir, params) {
  const p = params && typeof params === 'object' ? params : {};
  if (p.verdict !== 'approve') return null;
  const card = p.card && typeof p.card === 'object' ? p.card : {};
  const cardOptions = Array.isArray(card.options) ? card.options : [];
  const optionIds = cardOptions.map((o) => (o && typeof o.id === 'string' ? o.id : null)).filter(Boolean);
  const chosen = Array.isArray(p.chosen) ? p.chosen : [];
  const confirmed = [];
  const ignored = [];
  const seen = new Set();
  const byUser = resolveByUser(roomDir);
  const via = typeof p.answeredVia === 'string' && p.answeredVia.length > 0 ? ' via ' + p.answeredVia : '';
  for (const c of chosen) {
    const opt = cardOptions.find((o) => o && (o.id === c || o.label === c));
    const id = opt && typeof opt.id === 'string' ? opt.id : c;
    if (typeof id !== 'string' || seen.has(id)) continue;
    seen.add(id);
    if (id === NONE_OPTION.id) continue;
    if (optionIds.indexOf(id) === -1) { ignored.push(id); continue; }
    const row = db.prepare('SELECT type, review_status FROM nodes WHERE id = ?').get(id);
    if (!row || row.type !== 'concept' || row.review_status !== 'proposed') { ignored.push(id); continue; }
    const r = confirmNode(db, id, byUser, 'gate_answer approve (term batch)' + via);
    if (!r || r.ok !== true) {
      throw new Error('term_confirm_failed: ' + id + ': ' + String((r && r.reason) || 'unknown'));
    }
    confirmed.push(id);
  }
  return { confirmed: confirmed, ignored: ignored };
}

module.exports = {
  CARD_KIND_TERM_BATCH,
  TERM_BATCH_MAX,
  buildTermBatchOptions,
  applyTermBatchAnswer,
};
