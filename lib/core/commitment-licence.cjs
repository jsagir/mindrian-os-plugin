'use strict';

/**
 * lib/core/commitment-licence.cjs -- the export licence of the commit door.
 *
 * Phase 407, design task T10, design section 4.7 (revision 5).
 *
 * Owner ruling R-E: a room can start from anything. No export is refused for lacking a
 * commitment. Only an export that names a commitment (`--commitment <id>`, repeatable, after
 * the room path) needs the licence. Every other export runs as before and is stamped
 * `exploration: no commitment behind this`.
 *
 * Licence: each named id is a door commitment with commit_status committed and an
 * audit_record_id or an override, as written at its transition (navigation.readCommitment and
 * navigation.isLicensedCommitment, plan 407-03). A later rewrite of the about node does not
 * revoke it. A refused flagged run exits 3 with one stderr line (refusalLine). No override
 * exists at script level; the override lives at the door.
 *
 * Version check: every export prints one stamp line first on stdout. A caller that does not
 * see it treats the run as exploration, because an old script copy ignores the flag.
 *
 * Canon Part 8: local only; nothing here reaches the network or the Brain.
 * Canon Part 9: read only. room.db is opened through the navigation read-only door, and only
 * for a flagged run: navigation (and with it node:sqlite) is required lazily inside
 * checkLicence, so an unflagged export never loads node:sqlite.
 *
 * Q7: the hub and standalone views are exempt and do not use this module.
 * Hyphens only, no em or en dash. CJS.
 */

const path = require('node:path');

const STAMP_PREFIX = 'commitment-licence: ';
const EXPLORATION_LABEL = 'exploration: no commitment behind this';
const REFUSAL_EXIT_CODE = 3;
const COMMIT_ID_RE = /^cmt_[0-9a-f]{16}$/;
const FLAG = '--commitment';

/** The one stderr line of a refused flagged export (design 4.7). */
function refusalLine(id) {
  return 'Commitment ' + String(id) + ' is not a recorded door commitment. Record it with the commit step, or export without --commitment as exploration.';
}

/**
 * Remove every `--commitment <value>` pair from argv. A flag with no value (the last token,
 * or a next token that is itself a `--` flag) yields the id '' so the run refuses.
 * @param {string[]} argv
 * @returns {{ids: string[], rest: string[]}}
 */
function parseCommitmentFlags(argv) {
  const ids = [];
  const rest = [];
  const list = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < list.length; i += 1) {
    const a = list[i];
    if (a === FLAG) {
      const next = list[i + 1];
      if (typeof next === 'string' && !next.startsWith('--')) {
        ids.push(next);
        i += 1;
      } else {
        ids.push('');
      }
    } else {
      rest.push(a);
    }
  }
  return { ids: ids, rest: rest };
}

function uniqueInOrder(ids) {
  const seen = new Set();
  const out = [];
  for (const id of ids || []) {
    const s = String(id);
    if (seen.has(s)) continue;
    seen.add(s);
    out.push(s);
  }
  return out;
}

function isCommitId(id) {
  return typeof id === 'string' && COMMIT_ID_RE.test(id);
}

/** The commitment folder key: unique ids, sorted, joined by '+'. */
function commitmentKey(ids) {
  return uniqueInOrder(ids).sort().join('+');
}

/**
 * `<room>/exports/commitment/<key>`. Every id must have the commit id form, so no id can
 * reach outside the folder; call it after checkLicence.
 */
function commitmentDir(roomDir, ids) {
  const list = uniqueInOrder(ids);
  if (list.length === 0) throw new Error('commitmentDir: at least one commitment id is required');
  for (const id of list) {
    if (!isCommitId(id)) throw new Error('commitmentDir: not a commitment id: ' + JSON.stringify(id));
  }
  return path.join(roomDir, 'exports', 'commitment', commitmentKey(list));
}

/**
 * Check every named id against the door transition props. Read only.
 * A malformed id refuses before any db open. An open failure refuses the first id.
 * @returns {{ok: true, commitments: Array<{commit_id: string, mode: string}>} | {ok: false, refusedId: string}}
 */
function checkLicence(roomDir, ids) {
  const list = uniqueInOrder(ids);
  if (list.length === 0) return { ok: true, commitments: [] };
  for (const id of list) {
    if (!isCommitId(id)) return { ok: false, refusedId: id };
  }
  let navigation = null;
  let handle = null;
  try {
    navigation = require('./navigation.cjs');
    handle = navigation.openRoomDbReadOnlyForCaller(roomDir);
  } catch (_e) {
    handle = null;
  }
  if (!handle) return { ok: false, refusedId: list[0] };
  try {
    const commitments = [];
    for (const id of list) {
      let view = null;
      try {
        view = navigation.readCommitment(handle, id);
      } catch (_e) {
        view = null;
      }
      if (!view || !navigation.isLicensedCommitment(view)) return { ok: false, refusedId: id };
      commitments.push({ commit_id: id, mode: view.mode });
    }
    return { ok: true, commitments: commitments };
  } finally {
    try { navigation.closeRoomDbForCaller(handle); } catch (_e) { /* tolerant */ }
  }
}

/** The first stdout line of every export run. */
function stampLine(ids) {
  const list = uniqueInOrder(ids);
  if (list.length === 0) return STAMP_PREFIX + 'exploration';
  return STAMP_PREFIX + list.join(',');
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FOOTER_STYLE = [
  'position:fixed', 'left:10px', 'bottom:10px', 'z-index:2147483000', 'pointer-events:none',
  'margin:0', 'padding:3px 8px', 'font:11px/1.4 system-ui,-apple-system,sans-serif',
  'color:#1a1a1a', 'background:rgba(250,248,243,0.88)', 'border-left:3px solid #1a1a1a',
].join(';');

/**
 * One footer element. Exploration: the exploration label. Commitment: the ids with their mode.
 * @param {{ids?: string[], modes?: Object<string,string>|string[]}} opts
 */
function footerHtml(opts) {
  const o = opts || {};
  const list = uniqueInOrder(o.ids || []);
  if (list.length === 0) {
    return '<footer data-mos-licence="exploration" style="' + FOOTER_STYLE + '">' + escHtml(EXPLORATION_LABEL) + '</footer>';
  }
  const modes = o.modes || {};
  const parts = list.map((id, i) => {
    const mode = Array.isArray(modes) ? modes[i] : modes[id];
    const label = mode === 'override' ? 'committed by navigator override, no audit' : 'committed after audit';
    return escHtml(id) + ' (' + label + ')';
  });
  return '<footer data-mos-licence="commitment" style="' + FOOTER_STYLE + '">commitment: ' + parts.join('; ') + '</footer>';
}

/** Insert the footer before the last closing body tag, or append it when there is none. */
function injectFooter(html, footer) {
  const text = String(html);
  const idx = text.toLowerCase().lastIndexOf('</body>');
  if (idx === -1) return text + footer;
  return text.slice(0, idx) + footer + '\n' + text.slice(idx);
}

module.exports = {
  STAMP_PREFIX,
  EXPLORATION_LABEL,
  REFUSAL_EXIT_CODE,
  COMMIT_ID_RE,
  refusalLine,
  parseCommitmentFlags,
  commitmentKey,
  commitmentDir,
  checkLicence,
  stampLine,
  footerHtml,
  injectFooter,
};
