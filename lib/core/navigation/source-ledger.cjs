'use strict';
// QA NOGA-02 Q-16: the evidence source ledger. For one claim, the plain list of what stands behind it:
//   outside_source  a node with an address (url) reached through a provenance edge; retrieved_at when recorded
//   room_note       a note or claim in this room reached through a provenance edge (the room's own words)
//   recorded_check  a check recorded with claim_verify (what it was checked against, and the result)
// A claim with none of these has an empty list and says "No source recorded." Job anchors, frameworks and
// sections are links, not sources, and are left out. Read only: nothing here writes (Canon Part 9), nothing
// reaches the network (Part 8). No em-dashes.

// Direction matters. The claim points out to its provenance (claim SOURCED_FROM note); evidence points in to the
// claim it backs (note SUPPORTS claim, the direction findUnsupportedClaims reads). Reading SUPPORTS outbound would
// list the claims this claim backs as its own sources.
const OUTBOUND_EDGE_TYPES = ['SOURCED_FROM', 'DEPENDS_ON', 'ASSUMES'];
const INBOUND_EDGE_TYPES = ['SUPPORTS', 'EVIDENCES'];
const NOT_A_SOURCE_TYPES = new Set(['jtbd', 'jtbd_anchor', 'framework', 'goal', 'section', 'frame', 'governing_thought',
  'memory_event', 'navigator_persona']);
const MAX_SOURCES = 20;

function parse(text) { try { return JSON.parse(text || '{}') || {}; } catch (_e) { return {}; } }
function str(v) { return typeof v === 'string' && v.trim().length > 0 ? v : null; }
function preview(text) { const t = str(text); return t ? (t.length <= 100 ? t : t.slice(0, 97) + '...') : null; }
function hostOf(url) { try { return new URL(url).hostname; } catch (_e) { return url; } }

function readClaimSourceLedger(db, claimId) {
  const sources = [];
  let edges = [];
  try {
    const marks = (types) => types.map(() => '?').join(',');
    edges = db.prepare('SELECT target AS other, type, properties FROM edges WHERE source = ? AND type IN ('
      + marks(OUTBOUND_EDGE_TYPES) + ') UNION ALL SELECT source AS other, type, properties FROM edges WHERE target = ? AND type IN ('
      + marks(INBOUND_EDGE_TYPES) + ')').all(claimId, ...OUTBOUND_EDGE_TYPES, claimId, ...INBOUND_EDGE_TYPES) || [];
  } catch (_e) { edges = []; }
  const seen = new Set();
  for (const edge of edges) {
    if (edge.other === claimId || seen.has(edge.other) || sources.length >= MAX_SOURCES) continue;
    let node = null;
    try { node = db.prepare('SELECT id, type, properties, source_path FROM nodes WHERE id = ?').get(edge.other); } catch (_e) { node = null; }
    if (!node || NOT_A_SOURCE_TYPES.has(node.type) || /^jtbd[:_]/.test(String(node.id))) continue;
    seen.add(edge.other);
    const p = parse(node.properties);
    const ep = parse(edge.properties);
    const url = str(p.url);
    if (url) {
      sources.push({ kind: 'outside_source', node_id: node.id, url, retrieved_at: str(p.retrieved_at),
        locator: str(ep.locator) || str(p.locator), via: edge.type });
    } else {
      sources.push({ kind: 'room_note', node_id: node.id, node_type: node.type,
        text: preview(p.text || p.summary || p.question || p.title), path: str(node.source_path), via: edge.type });
    }
  }
  let claim = null;
  try { claim = db.prepare("SELECT properties FROM nodes WHERE id = ? AND type = 'claim'").get(claimId); } catch (_e) { claim = null; }
  const verification = claim ? parse(claim.properties).verification : null;
  const records = verification && Array.isArray(verification.records) ? verification.records : [];
  for (const r of records) {
    if (!r || typeof r !== 'object' || sources.length >= MAX_SOURCES) continue;
    sources.push({ kind: 'recorded_check', against_id: str(r.against_id), against_kind: str(r.against_kind),
      method: str(r.method), result: str(r.result), checked_at: str(r.checked_at) });
  }
  return { claim_id: claimId, sources, plain: renderLedgerSummary(sources) };
}

function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

// One line for a list view: counts by kind, with the outside sources named by host and date.
function renderLedgerSummary(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return 'No source recorded. This claim rests on the conversation only.';
  const outside = sources.filter(s => s.kind === 'outside_source');
  const notes = sources.filter(s => s.kind === 'room_note');
  const checks = sources.filter(s => s.kind === 'recorded_check');
  const parts = [];
  if (outside.length) {
    parts.push(plural(outside.length, 'outside source', 'outside sources') + ' (' + outside.map(s => hostOf(s.url)
      + (s.retrieved_at ? ', retrieved ' + s.retrieved_at : ', no retrieval date')).join('; ') + ')');
  }
  if (notes.length) parts.push(plural(notes.length, 'note in this room', 'notes in this room'));
  if (checks.length) {
    parts.push(plural(checks.length, 'recorded check', 'recorded checks') + ' (' + checks.map(c => (c.against_kind || 'unknown')
      + ', ' + (c.result || 'no result')).join('; ') + ')');
  }
  return parts.join('; ') + '.';
}

// Lines for a single-claim view: one line per source.
function renderLedgerLines(sources) {
  const lines = ['Sources:'];
  if (!Array.isArray(sources) || sources.length === 0) {
    lines.push('  No source recorded. This claim rests on the conversation only.');
    return lines;
  }
  for (const s of sources) {
    if (s.kind === 'outside_source') {
      lines.push('  - outside source: ' + s.url + ' (' + (s.retrieved_at ? 'retrieved ' + s.retrieved_at : 'no retrieval date') + ')'
        + (s.locator ? ', at ' + s.locator : ''));
    } else if (s.kind === 'room_note') {
      lines.push('  - note in this room: ' + (s.text || s.node_id) + (s.path ? ' (' + s.path + ')' : ''));
    } else {
      lines.push('  - recorded check: ' + (s.against_id || 'unnamed') + ' (' + (s.against_kind || 'unknown') + '), '
        + (s.method || 'no method') + ', ' + (s.result || 'no result'));
    }
  }
  return lines;
}

module.exports = { readClaimSourceLedger, renderLedgerSummary, renderLedgerLines };
