'use strict';
/**
 * lib/core/theo-recipe-offers.cjs (Phase 409, plan P6a, design r5 Section 6)
 *
 * "Offered once per room and job", across sessions. A suggest_next pull that offers a Theo recipe leaves a
 * `recipe_offer` method_context in the session transcript. At the Stop-time close-out this module reads that
 * transcript, finds each offer for the room, and records one memory event `theo_recipe_offered` per room and job
 * through navigation.logMemoryEvent (Navigator Ruling 2, Phase 355.1: writes only at the close-out). The row keeps
 * the recipe id for provenance. A later pull asks isOffered() through the read-only door.
 * Phase 409 P8 (2026-12-12, owner rule OR-A, literal): the match is on room and JOB. After any recipe was offered
 * for a job, no recipe is offered again for that job, also not a second recipe that matches the same job. Other
 * recipes stay reachable on request (brain_ask method_view) and through the framework view.
 *
 * Exports:
 *   offersFromTranscript(transcriptPath, roomDir, pin) -> Array<{recipe_id, job_id}>
 *   recordOffers(roomDir, offers, opts) -> {written, skipped}
 *   noteOffered(roomDir, recipeId, jobId), takeNoted(roomDir) -> Array<{recipe_id, job_id}>  (process note)
 *   isOffered(roomDir, recipeId, jobId) -> boolean  (true when ANY recipe was offered for the job; recipeId is
 *     kept in the signature for the callers and is not matched)
 *   loadPin() -> the validated method pin or null (lazy, through theo-method-context.cjs)
 *
 * Own 8 MB tail read (design E3): lib/hmi/turn-text.cjs has a fixed 2 MB window and does not change.
 * No Brain module is required here. The payload holds two closed ids, the dedupe key and the source path, no text
 * (Canon Part 8). Every function is best effort and never throws.
 */

const fs = require('node:fs');

const EVENT_TYPE = 'theo_recipe_offered';
const TAIL_BYTES = 8 * 1024 * 1024;
const MAX_RESULT_BYTES = 256 * 1024;
const TOOL_NAME_RE = /^mcp__(?:plugin_mos_)?mindrian-os__suggest_next$/;
const PRECHECK = 'recipe_offer';
const READ_LIMIT = 500;

// ---- the process note (hookless surfaces), the surfaced-offers.cjs pattern: 64 rooms by 16 keys --------------
const MAX_ROOMS = 64;
const MAX_KEYS_PER_ROOM = 16;
let _noted = new Map();

function _isNonEmptyString(v) {
  return typeof v === 'string' && v.length > 0;
}
function _key(recipeId, jobId) {
  return recipeId + '\u0000' + jobId;
}
function _pairOf(key) {
  const i = key.indexOf('\u0000');
  return { recipe_id: key.slice(0, i), job_id: key.slice(i + 1) };
}

function noteOffered(roomDir, recipeId, jobId) {
  try {
    if (!_isNonEmptyString(roomDir) || !_isNonEmptyString(recipeId) || !_isNonEmptyString(jobId)) return;
    if (!_noted.has(roomDir)) {
      while (_noted.size >= MAX_ROOMS) _noted.delete(_noted.keys().next().value);
      _noted.set(roomDir, new Set());
    }
    const set = _noted.get(roomDir);
    const k = _key(recipeId, jobId);
    if (set.has(k) || _notedJob(roomDir, jobId)) return; // one offer per room and job
    while (set.size >= MAX_KEYS_PER_ROOM) set.delete(set.values().next().value);
    set.add(k);
  } catch (_e) { /* never throws */ }
}

// True when the process note of the room holds an offer for the job, for any recipe.
function _notedJob(roomDir, jobId) {
  const set = _noted.get(roomDir);
  if (!set) return false;
  for (const k of set) if (_pairOf(k).job_id === jobId) return true;
  return false;
}

function _peekNoted(roomDir) {
  try {
    const set = _noted.get(roomDir);
    return set ? Array.from(set).map(_pairOf) : [];
  } catch (_e) {
    return [];
  }
}

function takeNoted(roomDir) {
  try {
    if (!_isNonEmptyString(roomDir)) return [];
    const out = _peekNoted(roomDir);
    _noted.delete(roomDir);
    return out;
  } catch (_e) {
    return [];
  }
}

function _resetForTest() {
  _noted = new Map();
}

// ---- the pin ----------------------------------------------------------------------------------------------------
function loadPin() {
  try {
    return require('./theo-method-context.cjs').loadPin();
  } catch (_e) {
    return null;
  }
}

// ---- transcript read: the last TAIL_BYTES (card-before-answer-hook.cjs readTailLines idiom) --------------------
function _readTail(file) {
  let fd = null;
  try {
    const size = fs.statSync(file).size;
    if (size <= TAIL_BYTES) return { raw: fs.readFileSync(file, 'utf8'), truncated: false };
    fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(TAIL_BYTES);
    const n = fs.readSync(fd, buf, 0, TAIL_BYTES, size - TAIL_BYTES);
    return { raw: buf.slice(0, n).toString('utf8'), truncated: true };
  } catch (_e) {
    return null;
  } finally {
    if (fd !== null) { try { fs.closeSync(fd); } catch (_e) { /* tolerant */ } }
  }
}

function _realpath(p) {
  try { return fs.realpathSync(p); } catch (_e) { return null; }
}

function _resultText(block) {
  const c = block && block.content;
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) {
    let s = '';
    for (const part of c) {
      if (part && part.type === 'text' && typeof part.text === 'string') s += part.text;
    }
    return s;
  }
  return null;
}

function _jobVocabulary() {
  try {
    return require('./section-registry.cjs').JOB_VOCABULARY || [];
  } catch (_e) {
    return [];
  }
}

function recipeForOfferTitle(pin, title) {
  const matches = pin.recipes.filter((recipe) => recipe && recipe.title === title);
  return matches.length === 1 ? matches[0] : null;
}

/**
 * offersFromTranscript(transcriptPath, roomDir, pin) -> Array<{recipe_id, job_id}>
 * Keeps only a suggest_next result for this room with goal_job set and a recipe_offer method_context whose recipe
 * title is a pinned recipe, and whose job is in JOB_VOCABULARY and in that recipe's user_jobs. Never throws.
 */
function offersFromTranscript(transcriptPath, roomDir, pin) {
  try {
    if (!_isNonEmptyString(transcriptPath) || !_isNonEmptyString(roomDir)) return [];
    if (!pin || !Array.isArray(pin.recipes) || pin.recipes.length === 0) return [];
    const roomReal = _realpath(roomDir);
    if (!roomReal) return [];
    const tail = _readTail(transcriptPath);
    if (!tail || tail.raw.indexOf(PRECHECK) === -1) return [];
    const lines = tail.raw.split('\n');
    if (tail.truncated) lines.shift();

    const records = [];
    for (const line of lines) {
      if (!line) continue;
      try { records.push(JSON.parse(line)); } catch (_e) { /* a partial or foreign line */ }
    }
    const useIds = new Set();
    for (const rec of records) {
      const content = rec && rec.type === 'assistant' && rec.message && rec.message.content;
      if (!Array.isArray(content)) continue;
      for (const b of content) {
        if (b && b.type === 'tool_use' && typeof b.name === 'string' && TOOL_NAME_RE.test(b.name) && _isNonEmptyString(b.id)) {
          useIds.add(b.id);
        }
      }
    }
    if (useIds.size === 0) return [];

    const vocab = _jobVocabulary();
    const out = [];
    const seen = new Set();
    for (const rec of records) {
      const content = rec && rec.type === 'user' && rec.message && rec.message.content;
      if (!Array.isArray(content)) continue;
      for (const b of content) {
        if (!b || b.type !== 'tool_result' || !useIds.has(b.tool_use_id) || b.is_error === true) continue;
        const text = _resultText(b);
        if (typeof text !== 'string' || text.length === 0) continue;
        if (Buffer.byteLength(text, 'utf8') > MAX_RESULT_BYTES) continue;
        let result;
        try { result = JSON.parse(text); } catch (_e) { continue; }
        if (!result || typeof result !== 'object') continue;
        if (!_isNonEmptyString(result.room_dir) || _realpath(result.room_dir) !== roomReal) continue;
        const goal = result.goal_job;
        if (!goal || goal.state !== 'set' || !_isNonEmptyString(goal.id)) continue;
        const mc = result.method_context;
        if (!mc || mc.kind !== 'recipe_offer' || !mc.recipe || !_isNonEmptyString(mc.recipe.title)) continue;
        const recipe = recipeForOfferTitle(pin, mc.recipe.title);
        if (!recipe || !_isNonEmptyString(recipe.recipe_id)) continue;
        if (vocab.indexOf(goal.id) === -1) continue;
        if (!Array.isArray(recipe.user_jobs) || recipe.user_jobs.indexOf(goal.id) === -1) continue;
        const k = _key(recipe.recipe_id, goal.id);
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ recipe_id: recipe.recipe_id, job_id: goal.id });
      }
    }
    return out;
  } catch (_e) {
    return [];
  }
}

function _navigation() {
  return require('./navigation.cjs');
}

function _rowsOf(db) {
  const nav = _navigation();
  return nav.findRecentChanges(db, 0, { eventType: EVENT_TYPE, limit: READ_LIMIT });
}

// P8 (OR-A, literal): a row for the job, whatever its recipe, counts. recipe_id stays in the row for provenance.
function _hasJobRow(rows, jobId) {
  for (const r of rows) {
    const p = r && r.properties;
    if (p && p.job_id === jobId) return true;
  }
  return false;
}

/**
 * recordOffers(roomDir, offers, opts) -> {written, skipped}
 * opts.via is 'stop-hook' or 'close-out'; opts.busyMs (optional integer) caps the wait of the open. An empty list returns before any door opens. A job already recorded
 * (for any recipe) is neither written nor skipped; of two offers for one job in the list, only the first is written. A refused or busy write counts as skipped. Null db (Tier 0): writes nothing.
 */
function recordOffers(roomDir, offers, opts) {
  const res = { written: 0, skipped: 0 };
  if (!Array.isArray(offers) || offers.length === 0) return res;
  const via = opts && (opts.via === 'stop-hook' || opts.via === 'close-out') ? opts.via : 'close-out';
  let nav = null;
  let db = null;
  try {
    nav = _navigation();
    const sink = [];
    const openOpts = { reasonSink: sink };
    if (opts && Number.isInteger(opts.busyMs)) openOpts.busyMs = opts.busyMs;
    db = nav.openRoomDbForCaller(roomDir, openOpts);
    if (!db) {
      // Tier 0 (no room.db) writes nothing; a busy or failed open skips every pair (a later Stop retries).
      if (sink.length > 0 && sink.indexOf('no_room_db') === -1) res.skipped = offers.length;
      return res;
    }
    let rows = [];
    try { rows = _rowsOf(db); } catch (_e) { rows = []; }
    const done = new Set();
    for (const o of offers) {
      if (!o || !_isNonEmptyString(o.recipe_id) || !_isNonEmptyString(o.job_id)) continue;
      if (done.has(o.job_id) || _hasJobRow(rows, o.job_id)) continue;
      done.add(o.job_id);
      let r = null;
      try {
        r = nav.logMemoryEvent(db, EVENT_TYPE, {
          recipe_id: o.recipe_id,
          job_id: o.job_id,
          dedupe_key: EVENT_TYPE + ':' + o.recipe_id + ':' + o.job_id,
          source_path: 'system:theo-recipe-offers:' + via,
        });
      } catch (_e) {
        r = null;
      }
      if (r && r.ok === true && r.deduped !== true) res.written += 1;
      else if (!(r && r.ok === true)) res.skipped += 1;
    }
    return res;
  } catch (_e) {
    return res;
  } finally {
    if (db && nav) { try { nav.closeRoomDbForCaller(db); } catch (_e) { /* tolerant */ } }
  }
}

/**
 * isOffered(roomDir, recipeId, jobId) -> boolean
 * The process note first, then the read-only door. True when any recipe was offered for the room and job (P8,
 * OR-A); recipeId is not matched. Null db: false. Any fault: true (no repeat offer).
 */
function isOffered(roomDir, recipeId, jobId) {
  try {
    if (_isNonEmptyString(roomDir) && _notedJob(roomDir, jobId)) return true;
  } catch (_e) {
    return true;
  }
  let nav = null;
  let db = null;
  try {
    nav = _navigation();
    db = nav.openRoomDbReadOnlyForCaller(roomDir);
    if (!db) return false;
    return _hasJobRow(_rowsOf(db), jobId);
  } catch (_e) {
    return true;
  } finally {
    if (db && nav) { try { nav.closeRoomDbForCaller(db); } catch (_e) { /* tolerant */ } }
  }
}

module.exports = {
  EVENT_TYPE,
  TAIL_BYTES,
  MAX_RESULT_BYTES,
  TOOL_NAME_RE,
  offersFromTranscript,
  recipeForOfferTitle,
  recordOffers,
  noteOffered,
  takeNoted,
  isOffered,
  loadPin,
  _resetForTest,
};
