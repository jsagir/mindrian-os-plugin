'use strict';
/*
 * Quick 261211-n4v (N4 and the N3 read-back): the artifact_file receipt, checked against the graph after the index.
 *
 * Root cause of N4: lib/core/navigation/reasoning-write.cjs computes provenance.target_found inside the write unit
 * that fileArtifact calls, before indexFiledArtifact (lib/mcp/tools/views.cjs) writes the Artifact node. Nothing
 * checked again, so a first filing said target_found false for the node the same call wrote a moment later.
 *
 * afterIndex(roomDir, result) mutates result in place and never throws:
 *   - reasoning_node.provenance (status linked, via filed_artifact): when graph_index.ok is true, target_found is
 *     read again and target_checked is 'after_index'; when the index failed, target_found is kept and
 *     target_checked is 'pending_index'; when the read failed, target_checked is 'not_read'.
 *   - meeting_date_detail (the meetings transcript form only): on_node { has_event_date, valid_at, valid_from } is
 *     read from the indexed node, result.meeting_date follows the node, and plain says in plain words what the node
 *     carries, or why it has no date and the one step that dates it.
 *
 * Read only: one handle through navigation.openRoomDbReadOnlyForCaller, closed in a finally through
 * navigation.closeRoomDbForCaller. No write, properties parsed in JS. Canon Part 8: local only; the output carries
 * ids, ISO dates and typed reasons. ASCII only, no em or en dashes.
 */
const navigation = require('../core/navigation.cjs');

const NO_DATE_STEP = 'To date it, file it again with a frontmatter block that holds meeting_date, the meeting time in ISO '
  + 'with its offset, for example 2026-12-09T10:00:00+02:00. The node then gets has_event_date and valid_at; its '
  + 'valid_from stays this first filing time.';
const REASON_WORDS = {
  no_date_source: 'The transcript has no meeting date: its frontmatter holds no valid_at or meeting_date, and the '
    + 'meeting id does not start with a YYYY-MM-DD date.',
  frontmatter_unreadable: 'The frontmatter block could not be read: it needs LF line ends (not CRLF) and a closing --- line.',
  date_unresolved: 'The meeting date text in the frontmatter could not be read as a date.',
};
const SOURCE_WORDS = { frontmatter: 'the frontmatter', meeting_id: 'the meeting id' };

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function isoOrNull(v) {
  const n = typeof v === 'number' ? v : Number(v);
  return v !== null && v !== undefined && Number.isFinite(n) ? new Date(n).toISOString() : null;
}

function datePlain(detail, nodeId) {
  const on = detail.on_node;
  if (!on) return null;
  if (on.has_event_date === true && on.valid_at) {
    if (on.valid_from === on.valid_at) {
      return 'The meeting node ' + nodeId + ' carries the meeting date ' + on.valid_at + ', taken from '
        + (SOURCE_WORDS[detail.source] || 'an earlier filing') + '.';
    }
    return 'The meeting node carries valid_at ' + on.valid_at + ', but its valid_from stays ' + on.valid_from
      + ', its first filing time: an existing node keeps valid_from.';
  }
  return (REASON_WORDS[detail.reason] || 'The meeting node has no meeting date.') + ' ' + NO_DATE_STEP;
}

function afterIndex(roomDir, result) {
  try {
    if (!isPlainObject(result)) return result;
    const gi = isPlainObject(result.graph_index) ? result.graph_index : null;
    const indexed = !!gi && gi.ok === true;
    const rn = isPlainObject(result.reasoning_node) ? result.reasoning_node : null;
    const prov = rn && isPlainObject(rn.provenance) ? rn.provenance : null;
    const checkProv = !!prov && prov.status === 'linked' && prov.via === 'filed_artifact' && typeof prov.target_id === 'string';
    const detail = isPlainObject(result.meeting_date_detail) ? result.meeting_date_detail : null;

    if (!indexed) {
      if (checkProv) prov.target_checked = 'pending_index';
      if (detail) {
        detail.on_node = null;
        detail.plain = 'The meeting node was not indexed, so its date was not read back.';
      }
      return result;
    }
    if (!checkProv && !detail) return result;

    let db = null;
    try {
      db = navigation.openRoomDbReadOnlyForCaller(roomDir);
      if (!db) throw new Error('room_db_not_opened');
      if (checkProv) {
        prov.target_found = !!db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(prov.target_id);
        prov.target_checked = 'after_index';
      }
      if (detail) {
        const row = typeof gi.node_id === 'string' ? db.prepare('SELECT properties, valid_from FROM nodes WHERE id = ?').get(gi.node_id) : null;
        if (!row) throw new Error('node_not_found');
        let p = {};
        try { p = JSON.parse(row.properties) || {}; } catch (_e) { p = {}; }
        const hasDate = p.has_event_date === true && typeof p.valid_at === 'number' && Number.isFinite(p.valid_at);
        detail.on_node = {
          has_event_date: p.has_event_date === true,
          valid_at: hasDate ? isoOrNull(p.valid_at) : null,
          valid_from: isoOrNull(row.valid_from),
        };
        result.meeting_date = hasDate ? detail.on_node.valid_at : 'none';
        detail.plain = datePlain(detail, gi.node_id);
      }
    } catch (_e) {
      if (checkProv && prov.target_checked !== 'after_index') prov.target_checked = 'not_read';
      if (detail && !detail.plain) {
        detail.on_node = null;
        detail.plain = 'The meeting node date was not read back after the index.';
      }
    } finally {
      if (db) {
        try { navigation.closeRoomDbForCaller(db); } catch (_e) { /* best effort */ }
      }
    }
  } catch (_e) {
    // Never throw into the filing reply.
  }
  return result;
}

module.exports = { afterIndex };
