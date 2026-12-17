#!/usr/bin/env node
'use strict';

/*
 * scripts/graph-catchup.cjs -- Phase 367 design 5.2: the detached catch-up
 * runner (the card leg of plan 367-08, then the files leg of plan 367-05).
 *
 * The graph is a generated index of the room files (design section 2, ICM
 * framing). One run, for every candidate room, diffs the room's content files
 * (lib/core/content-artifacts.cjs listContentArtifacts, the one shared set)
 * against room.db by content hash and indexes what is missing or changed, in
 * bounded batches, and writes an honest status file.
 *
 * Usage:
 *   node scripts/graph-catchup.cjs --cwd <dir> [--session <id>]
 *     --trigger stop|session_start|mcp_call [--room <dir>]...
 *     [--run-seam <n>] [--hold-ms <n>] [--trace-tx <file>]
 *
 * Canon Part 8: local files only. No network, no Brain call.
 * Canon Part 9: an Artifact node is system bookkeeping (epistemic_type
 * observation, written by lazygraph _indexArtifactBody). The card leg (design
 * section 6, owner ruling OR-1) confirms one decision per host-attested card
 * answer through navigation.confirmNode, attributed to the room navigator
 * (resolveByUser); it reads only spool files with a valid mac for this room,
 * never a session log or a path from a tool argument.
 *
 * The runner is born on the Phase 400.3-01 primitives (openGraph mustExist
 * and busyMs, write-lock acquireLockWithBackoff, graph-ops
 * INDEX_LOCK_WAIT_MS and classifyIndexError). Plan 400.3-01 is on main, so
 * the temporary substitutes that design r7 section 4 describes are not built.
 *
 * The heavy modules are required as module objects (writeLock.x, never a
 * destructured copy), so a preload in a test can stub a function.
 *
 * No em-dashes.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const writeLock = require('../lib/core/write-lock.cjs');
const graphOps = require('../lib/core/graph-ops.cjs');
const lazygraph = require('../lib/core/lazygraph-ops.cjs');
const navigation = require('../lib/core/navigation.cjs');
const jobLock = require('../lib/core/job-lock.cjs');
const contentArtifacts = require('../lib/core/content-artifacts.cjs');
const bgWorker = require('../lib/core/bg-worker.cjs');
const roomRoot = require('../lib/core/room-root.cjs');
const activeRoom = require('../lib/core/resolve-active-room.cjs');
const roomKeys = require('../lib/core/room-key.cjs');
const privateKeyFile = require('../lib/core/private-key-file.cjs');

const TRIGGERS = ['stop', 'session_start', 'mcp_call'];
const BACKSTOP_MS = 30000;
const RUN_BUDGET_MS = 15000;
const BATCH_MAX_FILES = 10;
const BATCH_MAX_MS = 250;
const HOLD_CAP_MS = 25000;
// The opener busy timeout: the 5000 ms default of openGraph, written
// explicitly. The runner is a detached child with no hook budget (design
// section 4); no measurement asks for another value.
const OPEN_BUSY_MS = 5000;

const STATE_RANK = { complete: 0, partial: 1, deferred: 2, failed: 3 };

// The card leg (design section 6). A card that matches a gate with no answer
// anchor waits this long after answered_at before it is recorded (the model
// usually calls gate_answer inside that time).
const CARD_GATE_WAIT_MS = 10 * 60 * 1000;
const CARD_TEXT_CAP = 500;
// Spike S0 (367-S0-RESULT.md): the model adds this suffix to the recommended
// option label of a card it draws from a gate; one trailing copy is removed
// before the gate comparison.
const RECOMMENDED_SUFFIX = ' (Recommended)';

// ---------------------------------------------------------------- arguments

/**
 * parseArgs(argv) -> {cwd, session, trigger, rooms, runSeam, holdMs, traceTx, error}
 * A switch-case router; no argument library.
 */
function parseArgs(argv) {
  const out = { cwd: null, session: null, trigger: null, rooms: [], runSeam: null, holdMs: null, traceTx: null, error: null };
  const a = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < a.length; i += 1) {
    const k = a[i];
    switch (k) {
      case '--cwd':
        out.cwd = a[i + 1] || null; i += 1; break;
      case '--session': {
        const v = a[i + 1];
        out.session = typeof v === 'string' && v.length > 0 && !v.startsWith('--') ? v : null;
        if (typeof v === 'string' && !v.startsWith('--')) i += 1;
        break;
      }
      case '--trigger':
        out.trigger = a[i + 1] || null; i += 1; break;
      case '--room':
        if (a[i + 1]) out.rooms.push(a[i + 1]);
        i += 1; break;
      case '--run-seam': {
        const n = Number(a[i + 1]);
        out.runSeam = Number.isInteger(n) && n > 0 ? n : null; i += 1; break;
      }
      case '--hold-ms': {
        const n = Number(a[i + 1]);
        out.holdMs = Number.isFinite(n) && n > 0 ? n : null; i += 1; break;
      }
      case '--trace-tx':
        out.traceTx = a[i + 1] || null; i += 1; break;
      default:
        break; // unknown arguments are ignored
    }
  }
  if (!TRIGGERS.includes(out.trigger)) out.error = 'graph-catchup: --trigger must be one of ' + TRIGGERS.join(', ');
  return out;
}

// ---------------------------------------------------------------- small helpers

function _stderr(line) {
  try { process.stderr.write(line + '\n'); } catch (_e) { /* ignore */ }
}

function _iso(ms) {
  return new Date(ms).toISOString();
}

function _sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function _realpath(p) {
  try { return fs.realpathSync(p); } catch (_e) { return null; }
}

function _hasRoomRoot(dir) {
  try { return fs.statSync(path.join(dir, '.room-root')).isFile(); } catch (_e) { return false; }
}

function _roomDbPath(room) {
  return path.join(room, '.mindrian', 'room.db');
}

// Atomic JSON write: a temp file with mode 0600, then rename.
function _writeJsonAtomic(file, obj) {
  const tmp = file + '.' + process.pid + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj), { mode: 0o600 });
  try { fs.chmodSync(tmp, 0o600); } catch (_e) { /* best effort on win32 */ }
  fs.renameSync(tmp, file);
}

function _worse(a, b) {
  return (STATE_RANK[b] || 0) > (STATE_RANK[a] || 0) ? b : a;
}

// ---------------------------------------------------------------- room set (design 5.2 step 2)

function _roomsHome() {
  const os = require('node:os');
  return process.env.MINDRIAN_ROOMS_HOME
    || path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'MindrianRooms');
}

// The real paths of every registered room that exists.
function _registeredRoomPaths() {
  const out = new Set();
  try {
    const home = _roomsHome();
    // resolve-active-room.cjs does not export readRegistry; this is the same read.
    let reg = null;
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(home, '.rooms', 'registry.json'), 'utf8'));
      reg = parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_e) { reg = null; }
    let slugs = [];
    if (reg && Array.isArray(reg.rooms)) {
      slugs = reg.rooms.map((r) => r && (r.slug || r.name)).filter(Boolean);
    } else if (reg && reg.rooms && typeof reg.rooms === 'object') {
      slugs = Object.keys(reg.rooms);
    }
    for (const slug of slugs) {
      const p = activeRoom.registryRoomPath(home, slug, reg);
      const rp = p ? _realpath(p) : null;
      if (rp) out.add(rp);
    }
  } catch (_e) { /* no registry: no registered rooms */ }
  return out;
}

function _sessionRoom(sessionId) {
  if (!sessionId) return null;
  try {
    const sr = require('../lib/mcp/session-room.cjs');
    const hit = sr.resolveMcpSessionRoom({ sessionId: sessionId, noFloor: true, quiet: true });
    // The resolver falls back to the registry with source reg.active; only a
    // real session binding counts here.
    return hit && hit.source === 'session.primary' && hit.dir ? hit.dir : null;
  } catch (_e) {
    return null;
  }
}

/**
 * The candidate rooms, deduplicated by realpath, in order: the cwd room, the
 * session room, the --room values, the registry active room. A --room value
 * counts when it holds .room-root or is a registered room.
 */
function resolveRoomSet(opts) {
  const ordered = [];
  const cwdRoom = roomRoot.resolveRoomRoot(opts.cwd || process.cwd());
  if (cwdRoom) ordered.push(cwdRoom);
  const sess = _sessionRoom(opts.session);
  if (sess) ordered.push(sess);
  let registered = null;
  for (const r of (opts.rooms || [])) {
    const rp = _realpath(path.resolve(r));
    if (!rp) continue;
    if (_hasRoomRoot(rp)) { ordered.push(rp); continue; }
    if (registered === null) registered = _registeredRoomPaths();
    if (registered.has(rp)) ordered.push(rp);
  }
  let active = null;
  try { active = activeRoom.resolveActiveRoomDir(); } catch (_e) { active = null; }
  if (active) ordered.push(active);
  const seen = new Set();
  const out = [];
  for (const c of ordered) {
    const rp = _realpath(c);
    if (!rp || seen.has(rp)) continue;
    seen.add(rp);
    out.push(rp);
  }
  return out;
}

// ---------------------------------------------------------------- the lock step (design 5.2 step 8)

/**
 * classifyLockError(err) -> 'write_lock_held' | 'lock_io_error'.
 * The design 5.2 step 8 mapping is kept on purpose: 400.3-01 sets code
 * WRITE_LOCK_HELD on the "could not be acquired after retry" throw and
 * graph-ops classifyIndexError maps it to write_lock_held, which would turn a
 * failed room into a deferred one. That message is lock_io_error here.
 */
function classifyLockError(err) {
  const msg = err && typeof err.message === 'string' ? err.message : '';
  if (/could not be acquired after retry/.test(msg)) return 'lock_io_error';
  if (graphOps.classifyIndexError(err) === 'write_lock_held') return 'write_lock_held';
  return 'lock_io_error';
}

/**
 * takeWriteLock(room) -> {ok: true, handle} | {ok: false, reason}. Never throws.
 * The one bounded backoff of 400.3-01, total wait graphOps.INDEX_LOCK_WAIT_MS.
 */
function takeWriteLock(room) {
  try {
    const handle = writeLock.acquireLockWithBackoff(room, { totalMs: graphOps.INDEX_LOCK_WAIT_MS });
    return { ok: true, handle: handle };
  } catch (err) {
    return { ok: false, reason: classifyLockError(err) };
  }
}

function _releaseWriteLock(room, handle) {
  try { writeLock.releaseLock(room, handle); } catch (_e) { /* ignore */ }
}

// ---------------------------------------------------------------- cache

function _cachePath(room) {
  return path.join(room, '.mindrian', 'graph-catchup-cache.json');
}

function _loadCache(room) {
  try {
    const c = JSON.parse(fs.readFileSync(_cachePath(room), 'utf8'));
    if (c && c.schema === 1 && c.entries && typeof c.entries === 'object' && !Array.isArray(c.entries)) {
      return { schema: 1, cursor: typeof c.cursor === 'string' ? c.cursor : null, entries: c.entries };
    }
  } catch (_e) { /* missing or corrupt: an empty cache */ }
  return { schema: 1, cursor: null, entries: {} };
}

function _saveCache(room, cache) {
  try { _writeJsonAtomic(_cachePath(room), cache); } catch (e) { _stderr('graph-catchup: cache_write_failed ' + (e && e.code ? e.code : '')); }
}

// ---------------------------------------------------------------- the files leg (design 5.2 steps 7-9)

function _traceTx(file, items, txMs) {
  if (!file) return;
  try { fs.appendFileSync(file, JSON.stringify({ items: items, tx_ms: txMs }) + '\n'); } catch (_e) { /* ignore */ }
}

/**
 * The files leg of one room. Returns {state, reason, counters, stop}.
 * stop true means the run budget is spent and every later room is skipped.
 */
async function _filesLeg(room, ctx, counters) {
  let conn = null;
  try {
    try {
      ({ conn } = await lazygraph.openGraph(room, { mustExist: true, busyMs: OPEN_BUSY_MS }));
    } catch (err) {
      return { state: 'failed', reason: graphOps.classifyIndexError(err) };
    }
    let canonCtx;
    try { canonCtx = require('../lib/core/verification-stamp.cjs').resolverCtxFor(room); } catch (_e) { canonCtx = undefined; }

    const cache = _loadCache(room);
    const listing = contentArtifacts.listContentArtifacts(room);
    counters.id_collisions = listing.collisions.length;
    const files = listing.files;
    let startIdx = 0;
    if (cache.cursor !== null) {
      startIdx = files.findIndex((f) => f.rel > cache.cursor);
      if (startIdx < 0) startIdx = files.length;
    }
    const hashStmt = conn.prepare("SELECT json_extract(properties,'$.content_hash') AS h FROM nodes WHERE id = ?");

    let batch = [];
    let batchStart = 0;
    let lastExamined = cache.cursor;
    let batchNo = 0;

    const flush = () => {
      if (batch.length === 0) return { ok: true };
      const lock = takeWriteLock(room);
      if (!lock.ok) {
        if (lock.reason === 'write_lock_held') {
          // Deferred: persist the cursor (the last committed point) and the
          // entries refreshed so far; the next trigger resumes from there.
          _saveCache(room, cache);
          return { ok: false, state: 'deferred', reason: lock.reason };
        }
        return { ok: false, state: 'failed', reason: lock.reason };
      }
      let result;
      const t0 = Date.now();
      try {
        const items = batch.map((b) => ({ abs: b.abs, content: b.content }));
        result = navigation.withRoomTx(conn, () => lazygraph.indexArtifactsBatch(conn, room, items, canonCtx));
      } catch (_err) {
        _releaseWriteLock(room, lock.handle);
        return { ok: false, state: 'failed', reason: 'index_failed' };
      }
      _traceTx(ctx.traceTx, batch.length, Date.now() - t0);
      _releaseWriteLock(room, lock.handle);
      const indexed = new Set(result.indexed);
      for (const b of batch) {
        if (indexed.has(b.abs)) {
          cache.entries[b.rel] = [b.st.mtimeMs, b.st.size, b.st.ino, b.hash];
          counters.files_indexed += 1;
        } else {
          delete cache.entries[b.rel];
          counters.files_failed += 1;
        }
      }
      batch = [];
      cache.cursor = lastExamined;
      _saveCache(room, cache);
      batchNo += 1;
      if (ctx.runSeam !== null && batchNo === ctx.runSeam) process.exit(0); // test seam: a killed run
      return { ok: true };
    };

    for (let i = startIdx; i < files.length; i += 1) {
      if (Date.now() >= ctx.deadline) {
        const f = flush();
        if (!f.ok) return { state: f.state, reason: f.reason };
        cache.cursor = lastExamined;
        _saveCache(room, cache);
        counters.remaining = files.filter((x) => lastExamined === null || x.rel > lastExamined).length;
        return { state: 'partial', reason: 'budget_exhausted', stop: true };
      }
      const f = files[i];
      let st;
      try {
        st = fs.statSync(f.abs);
      } catch (_e) {
        counters.files_vanished += 1;
        lastExamined = f.rel;
        continue;
      }
      counters.files_seen += 1;
      lastExamined = f.rel;
      const ent = cache.entries[f.rel];
      if (!(Array.isArray(ent) && ent[0] === st.mtimeMs && ent[1] === st.size && ent[2] === st.ino)) {
        let content;
        try {
          content = lazygraph._readArtifactContent(f.abs);
        } catch (_e) {
          counters.files_failed += 1;
          delete cache.entries[f.rel];
          content = null;
        }
        if (content !== null) {
          const hash = lazygraph.computeHash(content);
          let row = null;
          try { row = hashStmt.get(f.id); } catch (_e) { row = null; }
          if (row && row.h === hash) {
            cache.entries[f.rel] = [st.mtimeMs, st.size, st.ino, hash];
          } else {
            if (batch.length === 0) batchStart = Date.now();
            batch.push({ abs: f.abs, rel: f.rel, content: content, st: st, hash: hash });
          }
        }
      }
      if (batch.length > 0 && (batch.length >= BATCH_MAX_FILES || Date.now() - batchStart >= BATCH_MAX_MS)) {
        const r = flush();
        if (!r.ok) return { state: r.state, reason: r.reason };
      }
    }
    const last = flush();
    if (!last.ok) return { state: last.state, reason: last.reason };

    // A full pass: reset the cursor and prune entries of files not listed.
    const listed = new Set(files.map((x) => x.rel));
    for (const rel of Object.keys(cache.entries)) if (!listed.has(rel)) delete cache.entries[rel];
    cache.cursor = null;
    _saveCache(room, cache);
    counters.remaining = 0;
    return { state: 'complete', reason: null };
  } finally {
    if (conn) { try { await lazygraph.closeGraph(conn); } catch (_e) { /* ignore */ } }
  }
}

// ---------------------------------------------------------------- the card leg (design 5.2 step 6, section 6)

class CardRefused extends Error {}

function _stripRecommended(label) {
  return typeof label === 'string' && label.endsWith(RECOMMENDED_SUFFIX)
    ? label.slice(0, label.length - RECOMMENDED_SUFFIX.length)
    : label;
}

function _spoolFiles(dir) {
  try {
    return fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort();
  } catch (_e) {
    return [];
  }
}

function _macOk(keyHex, record) {
  try {
    if (typeof record.mac !== 'string' || !/^[0-9a-f]{64}$/.test(record.mac)) return false;
    const want = Buffer.from(roomKeys.cardMac(keyHex, record), 'hex');
    const got = Buffer.from(record.mac, 'hex');
    return want.length === got.length && crypto.timingSafeEqual(want, got);
  } catch (_e) {
    return false;
  }
}

function _recordShapeOk(r) {
  return !!r && typeof r === 'object' && r.v === 1
    && typeof r.room_key === 'string' && typeof r.tool_use_id === 'string' && r.tool_use_id.length > 0
    && Number.isInteger(r.q_index) && r.q_index >= 0
    && typeof r.header === 'string' && Array.isArray(r.labels) && r.labels.every((l) => typeof l === 'string')
    && typeof r.question === 'string' && typeof r.chosen === 'string'
    && typeof r.answered_at === 'string' && !Number.isNaN(Date.parse(r.answered_at));
}

function _hasReviewStatus(room) {
  // A read-only probe first: the write door runs the migrations
  // (room-db.cjs), so a legacy 3-column room must never reach it here.
  let ro = null;
  try {
    ro = navigation.openRoomDbReadOnlyForCaller(room);
    if (!ro) return null;
    const cols = ro.prepare('PRAGMA table_info(nodes)').all();
    return cols.some((c) => c && c.name === 'review_status');
  } catch (_e) {
    return null;
  } finally {
    if (ro) { try { navigation.closeRoomDbForCaller(ro); } catch (_e) { /* ignore */ } }
  }
}

function _unlinkQuiet(file) {
  try { fs.unlinkSync(file); } catch (_e) { /* a later run retries; the node id makes it a no-op */ }
}

/**
 * The card leg of one room. Returns {state, reason}; counters are updated in
 * place. Never throws. Every card file that is not recorded, skipped by a
 * gate anchor, or a replay of an existing node stays in the spool.
 */
function _cardLeg(room, counters) {
  const dir = roomKeys.cardSpoolDirFor(room);
  if (!dir) return { state: 'complete', reason: null };
  const names = _spoolFiles(dir);
  if (names.length === 0) return { state: 'complete', reason: null };

  // Drain step 1: legacy rooms keep every file and the write door stays shut.
  const hasStatus = _hasReviewStatus(room);
  if (hasStatus === null) return { state: 'deferred', reason: 'room_db_busy' };
  if (hasStatus === false) return { state: 'deferred', reason: 'legacy_schema' };

  let db = null;
  try {
    db = navigation.openRoomDbForCaller(room);
  } catch (_e) {
    db = null;
  }
  if (!db) return { state: 'deferred', reason: 'room_db_busy' };

  try {
    const keyText = privateKeyFile.readPrivateFileUtf8(roomKeys.cardKeyPath());
    const keyHex = keyText && /^[0-9a-f]{64}$/.test(keyText) ? keyText : null;
    const thisKey = roomKeys.roomKey(room);
    const byUser = navigation.resolveByUser(room);
    const existsStmt = db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?');

    for (const name of names) {
      const file = path.join(dir, name);
      let record = null;
      try { record = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_e) { record = null; }

      // Drain step 2: shape, mac and room key. A failure stays in place.
      if (!keyHex || !_recordShapeOk(record) || !_macOk(keyHex, record) || record.room_key !== thisKey) {
        counters.cards_rejected += 1;
        continue;
      }

      // Drain step 3: a card that may answer a recorded gate.
      const labels = record.labels.map(_stripRecommended);
      const matches = navigation.findRaisedGatesByCard(db, record.header, labels);
      if (matches.length > 0) {
        const allAnchored = matches.every((m) => {
          try { return navigation.readGateAnswerAnchor(db, m.gate_id).found === true; } catch (_e) { return false; }
        });
        if (allAnchored) {
          _unlinkQuiet(file);
          counters.cards_skipped += 1;
          continue;
        }
        if (Date.now() - Date.parse(record.answered_at) < CARD_GATE_WAIT_MS) continue;
      }

      // Drain step 4: one fixed id per tool use and question.
      const nodeId = navigation.REASONING_NODE_ID('decision:card', record.tool_use_id + ':' + record.q_index);
      if (!nodeId) { counters.cards_rejected += 1; continue; }
      if (existsStmt.get(nodeId)) { _unlinkQuiet(file); continue; }

      // Drain step 5: write and confirm in one transaction under write.lock.
      const lock = takeWriteLock(room);
      if (!lock.ok) {
        return lock.reason === 'write_lock_held'
          ? { state: 'deferred', reason: 'write_lock_held' }
          : { state: 'failed', reason: 'lock_io_error' };
      }
      try {
        navigation.withRoomTx(db, () => {
          const w = navigation.writeReasoningNode(db, {
            nodeId: nodeId,
            nodeType: 'decision',
            epistemicType: 'decision',
            text: (record.question + ' -> ' + record.chosen).slice(0, CARD_TEXT_CAP),
            sourcePath: 'card:' + record.tool_use_id,
            origin: 'card_answered',
          });
          if (!w || w.ok !== true) throw new CardRefused('write:' + String((w && w.reason) || 'unknown'));
          const c = navigation.confirmNode(db, nodeId, byUser, 'card_answered:' + record.tool_use_id);
          if (!c || c.ok !== true) throw new CardRefused('confirm:' + String((c && c.reason) || 'unknown'));
        });
      } catch (err) {
        const msg = err && typeof err.message === 'string' ? err.message : '';
        if (err instanceof CardRefused || /^event_log_failed/.test(msg)) {
          counters.cards_failed += 1;
          continue;
        }
        const primary = err && typeof err.errcode === 'number' ? (err.errcode & 255) : -1;
        if (primary === 5 || primary === 6) return { state: 'deferred', reason: 'room_db_busy' };
        return { state: 'failed', reason: 'index_failed' };
      } finally {
        _releaseWriteLock(room, lock.handle);
      }
      // Drain step 6: after the commit. A crash before this line replays the
      // file; step 4 makes the replay a no-op.
      _unlinkQuiet(file);
      counters.cards_recorded += 1;
    }
    return { state: 'complete', reason: null };
  } catch (_e) {
    return { state: 'failed', reason: 'index_failed' };
  } finally {
    try { navigation.closeRoomDbForCaller(db); } catch (_e) { /* ignore */ }
  }
}

// ---------------------------------------------------------------- one room

function _emptyCounters() {
  return {
    files_seen: 0, files_indexed: 0, files_vanished: 0, files_failed: 0, id_collisions: 0,
    cards_recorded: 0, cards_rejected: 0, cards_skipped: 0, cards_failed: 0, remaining: 0,
  };
}

function _statusPath(room) {
  return path.join(room, '.mindrian', 'graph-catchup.json');
}

function _finalStatus(room, base, state, reason, counters) {
  const status = Object.assign({
    schema: 1,
    state: state,
    reason: reason || null,
    run_id: base.run_id,
    trigger: base.trigger,
    started_at: base.started_at,
    last_run_at: _iso(Date.now()),
  }, counters);
  try { _writeJsonAtomic(_statusPath(room), status); } catch (e) { _stderr('graph-catchup: status_write_failed ' + (e && e.code ? e.code : '')); }
  return status;
}

// Phase 416 L4: true only when room is (by realpath) the room this run's session is bound to.
function _hubRoomOf(room, ctx) {
  if (!ctx || (ctx.trigger !== 'session_start' && ctx.trigger !== 'mcp_call' && ctx.trigger !== 'stop')) return false;
  const bound = _sessionRoom(ctx.session);
  if (!bound) return false;
  const a = _realpath(bound);
  const b = _realpath(room);
  return !!a && a === b;
}

// The hub refresh; returns the status word. A hub failure never changes the run state.
function _hubStep(room, trigger) {
  try {
    const hubRes = require('../lib/core/room-hub.cjs').ensureRoomHub(room, { trigger: trigger });
    return (hubRes && hubRes.status) || 'failed';
  } catch (_eHub) {
    return 'failed';
  }
}

async function _runRoom(room, ctx) {
  const lockFile = path.join(room, '.mindrian', 'graph-catchup.lock');
  const lock = jobLock.acquire(lockFile, { job: 'graph-catchup' });
  const base = { run_id: crypto.randomUUID(), trigger: ctx.trigger, started_at: _iso(Date.now()) };
  if (!lock.ok) {
    if (lock.reason === 'held' || lock.reason === 'recovering') {
      return { room: room, skipped: lock.reason }; // the next trigger catches up
    }
    const counters = _emptyCounters();
    const s = _finalStatus(room, base, 'failed', 'lock_io_error', counters);
    return { room: room, state: s.state, reason: s.reason, status: s };
  }
  let stop = false;
  let status = null;
  try {
    try {
      _writeJsonAtomic(_statusPath(room), { schema: 1, state: 'running', run_id: base.run_id, pid: process.pid, started_at: base.started_at });
    } catch (e) {
      _stderr('graph-catchup: status_write_failed ' + (e && e.code ? e.code : ''));
    }
    if (ctx.holdMs > 0) await _sleep(Math.min(ctx.holdMs, HOLD_CAP_MS)); // test seam

    const counters = _emptyCounters();
    let state = 'complete';
    let reason = null;

    // Plan 415-08 (ruling 4, R-m11): a CLI session start backfills the room hub (AGENTS.md, ONTOLOGY.md, CLAUDE.md)
    // inside the room lock and before the card and files legs. ensureRoomHub checks the seal itself. A new CLAUDE.md
    // is read from the next session. The result is the `hub` key of the run status (tests/test-367-catchup-cli.cjs
    // checks that the design fields are present, not an exact key set). A hub failure never changes the run state.
    // Phase 416 L4 (416-DESIGN 6.4, R3): the hub step also runs for mcp_call and stop (after the files leg), and for
    // every trigger ONLY in the room this session is bound to (_hubRoomOf); with no bound session room it never runs
    // and the status carries no hub key.
    const hubHere = _hubRoomOf(room, ctx);
    if (hubHere && ctx.trigger === 'session_start') counters.hub = _hubStep(room, ctx.trigger);

    // Step 6: the card leg (design section 6). Its db handle is closed
    // before the files leg opens its own graph handle; the files leg runs
    // after a deferred card leg, and the worse state wins.
    const cards = _cardLeg(room, counters);
    if (_worse(state, cards.state) !== state) { state = cards.state; reason = cards.reason; }

    const files = await _filesLeg(room, ctx, counters);
    if (_worse(state, files.state) !== state) { state = files.state; reason = files.reason; }
    stop = files.stop === true;

    if (hubHere && (ctx.trigger === 'mcp_call' || ctx.trigger === 'stop')) counters.hub = _hubStep(room, ctx.trigger);

    // Step 10: the final status while the job lock is still held.
    status = _finalStatus(room, base, state, reason, counters);
  } finally {
    try { jobLock.release(lock.handle); } catch (_e) { /* ignore */ }
  }
  return { room: room, state: status.state, reason: status.reason, status: status, stop: stop };
}

// ---------------------------------------------------------------- run

/**
 * run(opts) -> Promise<Array<{room, state?, reason?, skipped?, status?}>>.
 * Require-safe: nothing runs at require time. The backstop timer is cleared
 * before the promise resolves, so an in-process caller is not ended later.
 */
async function run(opts) {
  if (process.env.MOS_NO_GRAPH_CATCHUP === '1') return [];
  const o = opts || {};
  if (o.error) { _stderr(o.error); return []; }
  let holdMs = o.holdMs;
  if (!(holdMs > 0)) {
    const envHold = Number(process.env.MOS_GRAPH_CATCHUP_HOLD_MS);
    holdMs = Number.isFinite(envHold) && envHold > 0 ? envHold : 0;
  }
  const candidates = resolveRoomSet(o);
  const rooms = [];
  for (const c of candidates) {
    if (!fs.existsSync(_roomDbPath(c))) { _stderr('room_db_missing ' + c); continue; } // no write of any kind
    rooms.push(c);
  }
  const results = [];
  if (rooms.length === 0) return results;

  bgWorker.lowerWorkerPriority();
  const backstop = bgWorker.armBackstop(BACKSTOP_MS);
  try {
    const ctx = {
      trigger: o.trigger,
      session: o.session || null,
      holdMs: holdMs,
      runSeam: o.runSeam || null,
      traceTx: o.traceTx || null,
      deadline: Date.now() + RUN_BUDGET_MS,
    };
    for (const room of rooms) {
      const r = await _runRoom(room, ctx);
      results.push(r);
      if (r.stop) break; // the run budget is spent: a room not reached keeps its old status
    }
  } finally {
    clearTimeout(backstop);
  }
  return results;
}

async function main() {
  try {
    if (process.env.MOS_NO_GRAPH_CATCHUP === '1') process.exit(0);
    const opts = parseArgs(process.argv.slice(2));
    if (opts.error) { _stderr(opts.error); process.exit(0); }
    await run(opts);
  } catch (e) {
    _stderr('graph-catchup: ' + (e && e.message ? String(e.message).slice(0, 200) : 'error'));
  }
  process.exit(0);
}

module.exports = {
  run,
  parseArgs,
  // Shared with the card leg of plan 367-08 and the tests.
  takeWriteLock,
  classifyLockError,
  resolveRoomSet,
};

if (require.main === module) {
  main();
}
