'use strict';
// Quick 261202-ijz: the claim version write fails closed, is atomic, and nests.
//
// Pins the SQLite graph mending rule (navigator, 2026-12-02) on writeClaimNode:
//   [a]  a held write lock: bounded retry, then WriteUnitBusyError, zero rows change
//   [a2] BEGIN reports busy while the db is free: same retry, no write outside a transaction
//   [a3] BEGIN fails for a non-busy reason: tried once, ok:false claim_tx_open_failed
//   [b]  a forced error between the two writes rolls both back (own transaction)
//   [b2] same inside a caller transaction (savepoint): both roll back, caller keeps its transaction
//   [b3] a version made inside a caller transaction follows the caller ROLLBACK
//   [c]  every claim family has exactly one row with invalidated_at IS NULL
//   [e]  a malformed properties row elsewhere never lets the writer overwrite a closed ratified row
//   [e2] a failed head read fails closed (claim_head_unresolved)
//
// Hermetic: file-backed scratch rooms under a mkdtemp folder; HOME and
// MINDRIAN_ROOMS_HOME point at scratch. No room directory, no network.
// SKIP 77 if node:sqlite is unavailable. No em-dashes.

const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

const HERMETIC = fs.mkdtempSync(path.join(os.tmpdir(), 'test-ijz-claim-busy-'));
process.env.HOME = HERMETIC;
process.env.USERPROFILE = HERMETIC;
process.env.MINDRIAN_ROOMS_HOME = path.join(HERMETIC, 'rooms');
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

let DatabaseSync;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch (_e) {
  process.stdout.write('SKIP test-claim-version-write-busy.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const REPO = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const { openRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const { insertNode } = require(path.join(REPO, 'lib', 'core', 'node-insert.cjs'));
const { isBusyError } = require(path.join(REPO, 'lib', 'core', 'hook-busy-cap.cjs'));
const { writeClaimNode } = navigation;

// write-unit.cjs does not exist before the fix: fall back to literals so a check fails instead of crashing.
let BEGIN_MAX_ATTEMPTS = 3;
let ERROR_NAME = 'WriteUnitBusyError';
try {
  const wu = require(path.join(REPO, 'lib', 'core', 'navigation', 'write-unit.cjs'));
  BEGIN_MAX_ATTEMPTS = wu.BEGIN_MAX_ATTEMPTS;
  ERROR_NAME = wu.WriteUnitBusyError.name;
} catch (_e) { /* red phase */ }

let pass = 0;
let fail = 0;
function check(id, label, fn) {
  try {
    fn();
    pass += 1;
    console.log('  ok - [' + id + '] ' + label);
  } catch (e) {
    fail += 1;
    console.log('  FAIL - [' + id + '] ' + label);
    console.log('    ' + String(e && e.message ? e.message : e).split('\n').join('\n    '));
  }
}
function eq(actual, expected, msg) {
  if (actual !== expected) throw new Error((msg || 'mismatch') + ': expected ' + JSON.stringify(expected) + ' got ' + JSON.stringify(actual));
}
function ok(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

const roomDirs = []; // every scenario room, for the family check [c]
const handles = [];
let seq = 0;
function newRoom(busyMs) {
  seq += 1;
  const dir = path.join(HERMETIC, 'scn-' + seq);
  fs.mkdirSync(dir, { recursive: true });
  const db = openRoomDb(dir, busyMs === undefined ? undefined : { busyMs: busyMs });
  roomDirs.push(dir);
  handles.push(db);
  return { dir: dir, dbPath: path.join(dir, '.mindrian', 'room.db'), db: db };
}
function closeAll() {
  for (const h of handles) { try { h.close(); } catch (_e) { /* already closed */ } }
}

function confirm(db, id) {
  db.prepare("UPDATE nodes SET review_status = 'confirmed', confirmed_by = 'user', confirmed_at = ? WHERE id = ?")
    .run(Date.now(), id);
}

// One string: every nodes row, the edges count, the room_change_log count.
function snapshot(db) {
  const rows = db.prepare(
    'SELECT id, type, properties, review_status, valid_from, valid_to, invalidated_at, confirmed_by FROM nodes ORDER BY id'
  ).all();
  const edges = db.prepare('SELECT COUNT(*) AS n FROM edges').get().n;
  let log = 'none';
  try { log = String(db.prepare('SELECT COUNT(*) AS n FROM room_change_log').get().n); } catch (_e) { /* table absent */ }
  return JSON.stringify(rows) + '|edges=' + edges + '|log=' + log;
}

const BASE = { knowledge_type: 'fact', text: 'm1 first text', sessionId: 's-ijz', sourceSegment: 'seg-ijz' };

// A confirmed base claim. Returns the base node id.
function confirmedBase(db, segment) {
  const p = Object.assign({}, BASE, segment ? { sourceSegment: segment } : {});
  const r = writeClaimNode(db, p);
  ok(r.ok === true, 'base write failed: ' + JSON.stringify(r));
  confirm(db, r.node_id);
  return { id: r.node_id, params: p };
}

function busyError(code, text) {
  const e = new Error(text);
  e.code = 'ERR_SQLITE_ERROR';
  e.errcode = code;
  return e;
}

// A proxy over a DatabaseSync. beginErr: thrown for every exec('BEGIN...'). prepareErrFor: a substring; prepare()
// of SQL that contains it throws. Everything else is forwarded to the real handle (functions bound to it).
function proxyDb(target, opts) {
  const counters = { begin: 0 };
  const proxy = new Proxy(target, {
    get(t, k) {
      if (k === 'exec' && opts.beginErr) {
        return (sql) => {
          if (/^\s*BEGIN/i.test(String(sql))) { counters.begin += 1; throw opts.beginErr; }
          return t.exec(sql);
        };
      }
      if (k === 'prepare' && opts.prepareErrFor) {
        return (sql) => {
          if (String(sql).indexOf(opts.prepareErrFor) !== -1) throw new Error('forced head read failure');
          return t.prepare(sql);
        };
      }
      const v = t[k];
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
  return { proxy: proxy, counters: counters };
}

function holdLock(dbPath) {
  const h = new DatabaseSync(dbPath, { timeout: 50 });
  h.exec('BEGIN IMMEDIATE');
  return h;
}
function release(h) {
  try { h.exec('ROLLBACK'); } catch (_e) { /* nothing open */ }
  try { h.close(); } catch (_e) { /* closed */ }
}

const TRIGGER_SQL =
  "CREATE TEMP TRIGGER ijz_fail_close BEFORE UPDATE ON nodes " +
  "WHEN NEW.invalidated_at IS NOT NULL AND OLD.invalidated_at IS NULL " +
  "BEGIN SELECT RAISE(ABORT, 'forced close failure'); END";

function headOpenAndConfirmed(db, id, text) {
  const row = db.prepare('SELECT properties, review_status, invalidated_at FROM nodes WHERE id = ?').get(id);
  ok(row, 'old head row missing');
  eq(row.invalidated_at, null, 'old head must stay open');
  eq(row.review_status, 'confirmed', 'old head must stay confirmed');
  eq(JSON.parse(row.properties).text, text, 'old head text must not change');
}
function versionRows(db, baseId) {
  return db.prepare(
    "SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim' AND CASE WHEN json_valid(properties) THEN json_extract(properties, '$.version_of') END = ?"
  ).get(baseId).n;
}

console.log('test-claim-version-write-busy');
console.log('-- S1: fail closed on a busy or locked write lock --');

check('a', 'held write lock: bounded retry then WriteUnitBusyError, zero rows change', () => {
  const room = newRoom(50);
  const base = confirmedBase(room.db);
  const edited = Object.assign({}, base.params, { text: 'm2 SECRET-EDIT-TEXT' });
  const before = snapshot(room.db);
  const holder = holdLock(room.dbPath);
  let thrown = null;
  let result = null;
  try {
    try { result = writeClaimNode(room.db, edited); } catch (e) { thrown = e; }
  } finally { release(holder); }
  ok(thrown !== null, 'writeClaimNode must throw on a held lock, got result ' + JSON.stringify(result));
  eq(thrown.name, ERROR_NAME, 'error name');
  eq(thrown.attempts, BEGIN_MAX_ATTEMPTS, 'attempts');
  ok(isBusyError(thrown), 'isBusyError must be true for the thrown error');
  ok(String(thrown.message).indexOf('SECRET-EDIT-TEXT') === -1, 'message must not carry the claim text');
  eq(room.db.isTransaction, false, 'no transaction left open');
  eq(snapshot(room.db), before, 'snapshot must not change');
});

check('a2', 'BEGIN reports busy on a free db: tried BEGIN_MAX_ATTEMPTS times, throws, zero rows change', () => {
  const room = newRoom();
  const base = confirmedBase(room.db);
  const edited = Object.assign({}, base.params, { text: 'm2 edited' });
  const before = snapshot(room.db);
  const px = proxyDb(room.db, { beginErr: busyError(5, 'database is locked') });
  let thrown = null;
  let result = null;
  try { result = writeClaimNode(px.proxy, edited); } catch (e) { thrown = e; }
  ok(thrown !== null, 'writeClaimNode must throw when BEGIN stays busy, got result ' + JSON.stringify(result));
  eq(px.counters.begin, BEGIN_MAX_ATTEMPTS, 'BEGIN attempts');
  eq(thrown.name, ERROR_NAME, 'error name');
  eq(snapshot(room.db), before, 'snapshot must not change');
});

check('a3', 'non-busy BEGIN failure: tried once, ok:false claim_tx_open_failed, zero rows change', () => {
  const room = newRoom();
  const base = confirmedBase(room.db);
  const edited = Object.assign({}, base.params, { text: 'm2 edited' });
  const before = snapshot(room.db);
  const px = proxyDb(room.db, { beginErr: busyError(1, 'forced begin failure') });
  let result = null;
  let thrown = null;
  try { result = writeClaimNode(px.proxy, edited); } catch (e) { thrown = e; }
  eq(thrown, null, 'a non-busy BEGIN failure must not throw');
  eq(px.counters.begin, 1, 'BEGIN attempts');
  eq(result.ok, false, 'ok flag');
  eq(result.reason, 'claim_tx_open_failed', 'reason');
  eq(snapshot(room.db), before, 'snapshot must not change');
});

console.log('-- S3: one atomic unit, savepoint when a transaction is open --');

check('b', 'forced error on the old-head close rolls back both writes (own transaction)', () => {
  const room = newRoom();
  const base = confirmedBase(room.db);
  const edited = Object.assign({}, base.params, { text: 'm2 edited' });
  const before = snapshot(room.db);
  room.db.exec(TRIGGER_SQL);
  const r = writeClaimNode(room.db, edited);
  eq(r.ok, false, 'ok flag');
  eq(snapshot(room.db), before, 'snapshot must not change');
  eq(room.db.isTransaction, false, 'no transaction left open');
});

check('b2', 'forced error inside a caller transaction rolls back both writes and keeps the caller transaction', () => {
  const room = newRoom();
  const base = confirmedBase(room.db);
  const edited = Object.assign({}, base.params, { text: 'm2 edited' });
  room.db.exec(TRIGGER_SQL);
  room.db.exec('BEGIN IMMEDIATE');
  insertNode(room.db, 'sentinel:b2', 'note', '{}', { epistemic_type: 'observation', source_path: 'test:b2' });
  const r = writeClaimNode(room.db, edited);
  eq(r.ok, false, 'ok flag');
  eq(room.db.isTransaction, true, 'the caller transaction must stay open');
  room.db.exec('COMMIT');
  const s = room.db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE id = 'sentinel:b2'").get().n;
  eq(s, 1, 'the caller sentinel row must commit');
  eq(versionRows(room.db, base.id), 0, 'no row may name the base in version_of');
  headOpenAndConfirmed(room.db, base.id, 'm1 first text');
});

check('b3', 'a version made inside a caller transaction follows the caller ROLLBACK', () => {
  const room = newRoom();
  const base = confirmedBase(room.db);
  const edited = Object.assign({}, base.params, { text: 'm2 edited' });
  room.db.exec('BEGIN IMMEDIATE');
  const r = writeClaimNode(room.db, edited);
  eq(r.ok, true, 'version write: ' + JSON.stringify(r));
  eq(room.db.isTransaction, true, 'the caller transaction must stay open');
  room.db.exec('ROLLBACK');
  eq(versionRows(room.db, base.id), 0, 'no new version after ROLLBACK');
  headOpenAndConfirmed(room.db, base.id, 'm1 first text');
});

console.log('-- S5: a failed or poisoned head read never overwrites a closed ratified row --');

// A confirmed base, then a changed text (base closed, one open proposed version).
function versioned(db) {
  const base = confirmedBase(db);
  const r2 = writeClaimNode(db, Object.assign({}, base.params, { text: 'm2 version text' }));
  ok(r2.ok === true && r2.previous_version === base.id, 'version setup: ' + JSON.stringify(r2));
  return { base: base, versionId: r2.node_id };
}

check('e', 'a malformed properties row elsewhere does not let the writer overwrite the closed base', () => {
  const room = newRoom();
  const v = versioned(room.db);
  const now = Date.now();
  room.db.prepare(
    'INSERT INTO nodes (id, type, properties, source_path, created_by, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run('note:malformed', 'note', 'not json {', 'test:e', 'system', now, now);
  const r3 = writeClaimNode(room.db, Object.assign({}, v.base.params, { text: 'm3 second edit' }));
  eq(r3.ok, true, 'second edit: ' + JSON.stringify(r3));
  const baseRow = room.db.prepare('SELECT properties, review_status FROM nodes WHERE id = ?').get(v.base.id);
  eq(JSON.parse(baseRow.properties).text, 'm1 first text', 'closed base text must not change');
  eq(baseRow.review_status, 'confirmed', 'closed base must stay confirmed');
  const open = room.db.prepare('SELECT properties FROM nodes WHERE id = ?').get(v.versionId);
  eq(JSON.parse(open.properties).text, 'm3 second edit', 'the open version carries the edited text');
  const openCount = room.db.prepare(
    "SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim' AND invalidated_at IS NULL"
  ).get().n;
  eq(openCount, 1, 'the family has one open row');
});

check('e2', 'a failed head read returns claim_head_unresolved and changes nothing', () => {
  const room = newRoom();
  const v = versioned(room.db);
  const before = snapshot(room.db);
  const px = proxyDb(room.db, { prepareErrFor: '$.version_of' });
  const r3 = writeClaimNode(px.proxy, Object.assign({}, v.base.params, { text: 'm3 second edit' }));
  eq(r3.ok, false, 'ok flag');
  eq(r3.reason, 'claim_head_unresolved', 'reason');
  eq(snapshot(room.db), before, 'snapshot must not change');
});

console.log('-- post-condition: exactly one open row per claim family --');

check('c', 'every claim family has exactly one row with invalidated_at IS NULL, in every scenario room', () => {
  closeAll();
  const bad = [];
  for (const dir of roomDirs) {
    const h = new DatabaseSync(path.join(dir, '.mindrian', 'room.db'), { readOnly: true });
    try {
      const rows = h.prepare(
        "SELECT fam FROM (SELECT COALESCE(CASE WHEN json_valid(properties) THEN json_extract(properties, '$.version_of') END, id) AS fam, " +
        "(invalidated_at IS NULL) AS open FROM nodes WHERE type = 'claim') GROUP BY fam HAVING SUM(open) <> 1"
      ).all();
      if (rows.length > 0) bad.push(path.basename(dir) + ':' + rows.length);
    } finally { h.close(); }
  }
  eq(bad.join(','), '', 'rooms with a family that has <> 1 open row');
});

console.log('-- S4 and S2: property storage and connection setup (pins of verified facts, expected green at once) --');

check('d', 'every claim row (bases, versions, closed heads) stores properties as TEXT with json_valid = 1', () => {
  closeAll();
  let seen = 0;
  const bad = [];
  for (const dir of roomDirs) {
    const h = new DatabaseSync(path.join(dir, '.mindrian', 'room.db'), { readOnly: true });
    try {
      for (const r of h.prepare("SELECT id, typeof(properties) AS t, json_valid(properties) AS v FROM nodes WHERE type = 'claim'").all()) {
        seen += 1;
        if (r.t !== 'text' || r.v !== 1) bad.push(path.basename(dir) + ':' + r.id + ':' + r.t + ':' + r.v);
      }
    } finally { h.close(); }
  }
  ok(seen > 0, 'no claim rows were inspected');
  eq(bad.join(','), '', 'claim rows that are not text JSON');
});

check('d-conn', 'an openRoomDb handle has busy_timeout 5000 (busyMs sets it) and foreign_keys ON on one construction', () => {
  const a = newRoom();
  eq(a.db.prepare('PRAGMA busy_timeout').get().timeout, 5000, 'default busy_timeout');
  eq(a.db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1, 'foreign_keys');
  const b = newRoom(80);
  eq(b.db.prepare('PRAGMA busy_timeout').get().timeout, 80, 'busy_timeout with busyMs 80');
  eq(b.db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1, 'foreign_keys with busyMs');
});

closeAll();
try { fs.rmSync(HERMETIC, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail > 0 ? 1 : 0);
