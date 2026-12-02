'use strict';
// Quick 261202-ijz (navigator addition D2): a born-wired child birth under a held write lock.
//
// STEP 2 of birthRoom opens the CHILD room.db and writes the NESTED_WITHIN lineage edge there. It writes no row in
// the PARENT room.db. So:
//   [d2a] a write lock on the parent room.db changes nothing (proof of no effect)
//   [d2b] a write lock on the child room.db: BEGIN IMMEDIATE retries, then the birth fails closed (room_db_busy),
//         no child folder, no registry entry, no lineage edge
//   [d2c] static: the lineage edge and the Room node sit in one transaction on the child room.db
//   [d2d] a busy open of the child room.db fails closed with room_db_busy and leaves no child folder
//
// Hermetic: scratch HOME and MINDRIAN_ROOMS_HOME. No room directory, no network.
// SKIP 77 if node:sqlite is unavailable or the room runtime is not ready. No em-dashes.

const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

const HERMETIC = fs.mkdtempSync(path.join(os.tmpdir(), 'test-ijz-birth-busy-'));
process.env.HOME = HERMETIC;
process.env.USERPROFILE = HERMETIC;
process.env.MINDRIAN_ROOMS_HOME = path.join(HERMETIC, 'rooms');
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });

let DatabaseSync;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch (_e) {
  process.stdout.write('SKIP test-subroom-birth-busy.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const REPO = path.resolve(__dirname, '..');
try {
  const rt = require(path.join(REPO, 'lib', 'core', 'platform.cjs')).resolveRoomRuntime();
  if (!rt || rt.ok !== true) {
    process.stdout.write('SKIP test-subroom-birth-busy.cjs (room runtime not ready)\n');
    process.exit(77);
  }
} catch (_e) {
  process.stdout.write('SKIP test-subroom-birth-busy.cjs (room runtime check failed)\n');
  process.exit(77);
}

const ROOMS_HOME = process.env.MINDRIAN_ROOMS_HOME;
const BIRTH_SRC = path.join(REPO, 'lib', 'core', 'navigation', 'room-birth.cjs');
const { birthRoom } = require(BIRTH_SRC);
const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));

let BEGIN_MAX_ATTEMPTS = 3;
try {
  BEGIN_MAX_ATTEMPTS = require(path.join(REPO, 'lib', 'core', 'navigation', 'write-unit.cjs')).BEGIN_MAX_ATTEMPTS;
} catch (_e) { /* red phase: the module does not exist yet */ }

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

function registry() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOMS_HOME, '.rooms', 'registry.json'), 'utf8')); } catch (_e) { return null; }
}
function inRegistry(slug) {
  const reg = registry();
  return !!(reg && reg.rooms && reg.rooms[slug]);
}
function dbPathOf(roomDir) { return path.join(roomDir, '.mindrian', 'room.db'); }

// Read through a separate read-only connection (reads do not wait on a WAL write lock).
function count(roomDir, sql, ...args) {
  const h = new DatabaseSync(dbPathOf(roomDir), { readOnly: true });
  try { return h.prepare(sql).get(...args).n; } finally { h.close(); }
}
function parentCounts(roomDir) {
  let log = -1;
  try { log = count(roomDir, 'SELECT COUNT(*) AS n FROM room_change_log'); } catch (_e) { log = -1; }
  return JSON.stringify({
    nodes: count(roomDir, 'SELECT COUNT(*) AS n FROM nodes'),
    edges: count(roomDir, 'SELECT COUNT(*) AS n FROM edges'),
    log: log,
  });
}

function birthParent(slug) {
  const dir = path.join(ROOMS_HOME, slug);
  const r = birthRoom({
    slug: slug, roomDir: dir, sessionId: 's-parent', ventureText: 'Parent venture ' + slug,
    approvedBy: 'test-user', vname: slug, vstage: 'Pre-Opportunity',
  });
  ok(r && r.ok === true, 'parent birth failed: ' + JSON.stringify(r));
  return dir;
}
function childOptions(slug, parentSlug, parentDir, extra) {
  return Object.assign({
    slug: slug, roomDir: path.join(ROOMS_HOME, slug), sessionId: 's-child', ventureText: 'Child venture ' + slug,
    approvedBy: 'test-user', parent: parentSlug, parentRoomDir: parentDir, bornWired: true,
    birthGate: { approved: true, canonical_verb: 'Approve' }, vname: slug,
  }, extra || {});
}
function release(h) {
  if (!h) return;
  try { h.exec('ROLLBACK'); } catch (_e) { /* nothing open */ }
  try { h.close(); } catch (_e) { /* closed */ }
}

console.log('test-subroom-birth-busy');

check('d2a', 'a write lock on the PARENT room.db changes nothing: the birth is ok and writes no parent row', () => {
  const parentDir = birthParent('ijz-parent-a');
  const before = parentCounts(parentDir);
  const holder = new DatabaseSync(dbPathOf(parentDir), { timeout: 50 });
  let r = null;
  try {
    holder.exec('BEGIN IMMEDIATE');
    r = birthRoom(childOptions('ijz-child-a', 'ijz-parent-a', parentDir));
  } finally { release(holder); }
  ok(r && r.ok === true, 'child birth under a parent lock: ' + JSON.stringify(r));
  const childDir = path.join(ROOMS_HOME, 'ijz-child-a');
  const edges = count(childDir,
    "SELECT COUNT(*) AS n FROM edges WHERE source = ? AND target = ? AND type = 'NESTED_WITHIN'", 'room:ijz-child-a', 'room:ijz-parent-a');
  eq(edges, 1, 'NESTED_WITHIN edge in the child room.db');
  eq(parentCounts(parentDir), before, 'parent nodes, edges and room_change_log counts');
});

check('d2b', 'a write lock on the CHILD room.db: retry, then room_db_busy, no folder, no registry entry, no edge', () => {
  if (process.platform === 'win32') {
    console.log('    (skipped on win32: an open file blocks the folder removal there)');
    return;
  }
  const parentDir = birthParent('ijz-parent-b');
  const before = parentCounts(parentDir);
  let holder = null;
  let r = null;
  try {
    r = birthRoom(childOptions('ijz-child-b', 'ijz-parent-b', parentDir, {
      _testAfterStep2Open: function (ctx) {
        ctx.db.exec('PRAGMA busy_timeout = 50');
        holder = new DatabaseSync(ctx.dbPath, { timeout: 50 });
        holder.exec('BEGIN IMMEDIATE');
      },
    }));
  } finally { release(holder); }
  ok(r && r.ok === false, 'birth must fail closed: ' + JSON.stringify(r));
  eq(r.reason, 'room_db_busy', 'reason');
  eq(r.attempts, BEGIN_MAX_ATTEMPTS, 'attempts');
  ok(!fs.existsSync(path.join(ROOMS_HOME, 'ijz-child-b')), 'no child folder may remain');
  ok(!inRegistry('ijz-child-b'), 'no registry entry for the child');
  eq(parentCounts(parentDir), before, 'parent counts');
  const h = new DatabaseSync(dbPathOf(parentDir), { readOnly: true });
  try {
    const n = h.prepare("SELECT COUNT(*) AS n FROM edges WHERE source = 'room:ijz-child-b'").get().n;
    eq(n, 0, 'no edge with the child as source in the parent');
  } finally { h.close(); }
});

check('d2c', 'static: BEGIN IMMEDIATE (bounded retry), Room node, NESTED_WITHIN edge and COMMIT are one transaction on the child db', () => {
  const lines = fs.readFileSync(BIRTH_SRC, 'utf8').split('\n').map((l, i) => ({ n: i + 1, t: l }))
    .filter((l) => { const s = l.t.trim(); return !(s.startsWith('//') || s.startsWith('*') || s.startsWith('/*')); });
  const find = (re, from) => {
    for (let i = from || 0; i < lines.length; i += 1) if (re.test(lines[i].t)) return i;
    return -1;
  };
  const open = find(/beginImmediateWithRetry\(db\)/);
  ok(open >= 0, 'no line with beginImmediateWithRetry(db) in room-birth.cjs');
  const node = find(/roomIdentity\.writeRoomIdentity\(db, ident\)/, open);
  ok(node > open, 'the Room node insert must come after the transaction opens');
  const edge = find(/edge_type: 'NESTED_WITHIN'/, node);
  ok(edge > node, 'the NESTED_WITHIN edge must come after the Room node insert');
  const commit = find(/db\.exec\('COMMIT'\)/, edge);
  ok(commit > edge, 'COMMIT must come after the edge');
  for (let i = open + 1; i < commit; i += 1) {
    ok(!/exec\('BEGIN|exec\('COMMIT|exec\('ROLLBACK|openRoomDb\(/.test(lines[i].t),
      'a transaction or open call between the open and the COMMIT at line ' + lines[i].n + ': ' + lines[i].t.trim());
  }
});

check('d2d', 'a busy open of the child room.db: room_db_busy, no child folder, no registry entry', () => {
  const parentDir = birthParent('ijz-parent-d');
  const childDir = path.join(ROOMS_HOME, 'ijz-child-d');
  const childResolved = path.resolve(childDir);
  const original = roomDbMod.openRoomDb;
  let r = null;
  roomDbMod.openRoomDb = function (dir, opts) {
    if (typeof dir === 'string' && path.resolve(dir) === childResolved) {
      throw new roomDbMod.RoomDbBusyError('room.db is busy: test', {});
    }
    return original.call(roomDbMod, dir, opts);
  };
  try {
    r = birthRoom(childOptions('ijz-child-d', 'ijz-parent-d', parentDir));
  } finally { roomDbMod.openRoomDb = original; }
  ok(r && r.ok === false, 'birth must fail closed: ' + JSON.stringify(r));
  eq(r.reason, 'room_db_busy', 'reason');
  ok(!fs.existsSync(childDir), 'no child folder may remain');
  ok(!inRegistry('ijz-child-d'), 'no registry entry for the child');
});

try { fs.rmSync(HERMETIC, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail > 0 ? 1 : 0);
