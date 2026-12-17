#!/usr/bin/env node
'use strict';
/**
 * tests/test-416-room-truth.cjs
 *
 * Phase 416 lane L1, design section 1: lib/core/session-room-truth.cjs, the one reader of the room this
 * session is bound to, and the shared words of design section 0.7.
 *
 *   T1  session A bound to room-a reads room-a (bound, dir, source session.primary).
 *   T2  session B bound to room-b with registry.active room-b; session A still reads room-a.
 *   T3  no binding file: no_binding, words NO_ROOM_WORDS, slug null, dir null.
 *   T4  primary __no_room__: chose_no_room.
 *   T5  primary names a deleted room: room_missing with the slug.
 *   T6  unsafe or missing session id: no_session_id.
 *   T7  bindFolderRoom: inside room-a writes the binding; sealed (GUARDRAIL.md) -> sealed; archived -> archived;
 *       already bound -> bound and the binding does not change; outside a room -> not_in_room;
 *       chose __no_room__ -> chose_no_room; unsafe id -> no_session_id.
 *   W1  the exact words of section 0.7 and the exports list.
 *   H1  bindHint: two usable rooms -> hintMany(2); one usable room -> hintOne(slug); sealed and archived rooms
 *       do not count; an empty registry -> ''.
 *   D1  no em or en dash in the module or this test.
 *
 * Every room lives in an isolated mkdtemp HOME (tests/helpers/isolated-home-36925.cjs). All text is synthetic.
 */

const fs = require('node:fs');
const path = require('node:path');

const ISO = require('./helpers/isolated-home-36925.cjs');
const ROOT = path.resolve(__dirname, '..');
const MOD_PATH = path.join(ROOT, 'lib', 'core', 'session-room-truth.cjs');

let passed = 0;
let failed = 0;
const failedNames = [];
function leg(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS: ' + name);
  } catch (e) {
    failed += 1;
    failedNames.push(name);
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }
function eq(a, b, msg) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x !== y) throw new Error(msg + ' (expected ' + y + ', got ' + x + ')');
}

const iso = ISO.mkIsolatedHome('416-truth');
process.env.HOME = iso.home;
process.env.USERPROFILE = iso.home;
process.env.MINDRIAN_ROOMS_HOME = iso.roomsHome;
process.env.MOS_SESSION_VERIFY_HOME = path.join(iso.home, 'verify');
delete process.env.MINDRIAN_ROOMS_ROOT;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_ACTIVE_SESSION_ID;
const HOME = iso.roomsHome;

function regPath(home) { return path.join(home, '.rooms', 'registry.json'); }
function writeRegistry(home, reg) {
  fs.mkdirSync(path.dirname(regPath(home)), { recursive: true });
  fs.writeFileSync(regPath(home), JSON.stringify(reg, null, 2));
}
function makeRoom(home, slug, entry) {
  const dir = path.join(home, slug);
  fs.mkdirSync(path.join(dir, 'notes'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.room-root'), slug + '\n');
  const p = regPath(home);
  const reg = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : { rooms: {} };
  reg.rooms[slug] = Object.assign({ path: slug }, entry || {});
  writeRegistry(home, reg);
  return dir;
}
function writeBinding(home, sessionId, binding) {
  const d = path.join(home, '.rooms', 'sessions');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, sessionId + '.json'), JSON.stringify(binding));
}
function readBindingFile(home, sessionId) {
  const p = path.join(home, '.rooms', 'sessions', sessionId + '.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
}
function mod() { return require(MOD_PATH); }

const roomA = makeRoom(HOME, 'room-a');
const roomB = makeRoom(HOME, 'room-b');
const roomC = makeRoom(HOME, 'room-c');
fs.writeFileSync(path.join(roomC, 'GUARDRAIL.md'), '# sealed fixture\n');
const roomD = makeRoom(HOME, 'room-d', { status: 'archived' });
(function setActive() {
  const reg = JSON.parse(fs.readFileSync(regPath(HOME), 'utf8'));
  reg.active = 'room-b';
  writeRegistry(HOME, reg);
})();
writeBinding(HOME, 'sess-a', { bound: ['room-a'], primary: 'room-a', sticky: false });
writeBinding(HOME, 'sess-b', { bound: ['room-b'], primary: 'room-b', sticky: false });
writeBinding(HOME, 'sess-none', { bound: ['__no_room__'], primary: '__no_room__', sticky: false });
writeBinding(HOME, 'sess-gone', { bound: ['room-gone'], primary: 'room-gone', sticky: false });

leg('W1 exact words and exports', () => {
  const m = mod();
  eq(m.NO_ROOM_WORDS, 'No room is bound to this session.', 'NO_ROOM_WORDS');
  eq(m.NO_ROOM_SHORT, 'no room', 'NO_ROOM_SHORT');
  eq(m.hintOne('room-a'), 'Your room list has one room: room-a. Run /mos:rooms or call room_bind to bind it.', 'hintOne');
  eq(m.hintMany(3), 'Your room list has 3 rooms. Run /mos:rooms or call room_bind to choose one.', 'hintMany');
  eq(m.fallbackNote('room-b'),
    'No room is bound to this session. Showing room-b from your room list, not a binding. Call room_bind to bind a room.',
    'fallbackNote');
  check(m.fallbackNote('room-b').indexOf(m.NO_ROOM_WORDS) === 0, 'fallbackNote starts with NO_ROOM_WORDS');
  eq(Object.keys(m).sort(), ['NO_ROOM_SHORT', 'NO_ROOM_WORDS', 'bindFolderRoom', 'bindHint', 'fallbackNote',
    'hintMany', 'hintOne', 'readSessionRoomTruth'], 'export list');
});

leg('T1 session A reads room-a', () => {
  const r = mod().readSessionRoomTruth({ sessionId: 'sess-a', home: HOME });
  eq(r, { bound: true, slug: 'room-a', dir: roomA, source: 'session.primary' }, 'T1');
});

leg('T2 session B reads room-b; session A still reads room-a with registry.active room-b', () => {
  const m = mod();
  eq(m.readSessionRoomTruth({ sessionId: 'sess-b', home: HOME }).slug, 'room-b', 'B');
  eq(m.readSessionRoomTruth({ sessionId: 'sess-b', home: HOME }).dir, roomB, 'B dir');
  eq(m.readSessionRoomTruth({ sessionId: 'sess-a', home: HOME }).slug, 'room-a', 'A');
});

leg('T3 no binding file -> no_binding', () => {
  const m = mod();
  const r = m.readSessionRoomTruth({ sessionId: 'sess-unknown', home: HOME });
  eq(r, { bound: false, reason: 'no_binding', slug: null, dir: null, words: m.NO_ROOM_WORDS }, 'T3');
});

leg('T4 __no_room__ -> chose_no_room', () => {
  const m = mod();
  const r = m.readSessionRoomTruth({ sessionId: 'sess-none', home: HOME });
  eq(r, { bound: false, reason: 'chose_no_room', slug: null, dir: null, words: m.NO_ROOM_WORDS }, 'T4');
});

leg('T5 deleted room -> room_missing with the slug', () => {
  const m = mod();
  const r = m.readSessionRoomTruth({ sessionId: 'sess-gone', home: HOME });
  eq(r, { bound: false, reason: 'room_missing', slug: 'room-gone', dir: null, words: m.NO_ROOM_WORDS }, 'T5');
});

leg('T6 unsafe or missing id -> no_session_id; never throws', () => {
  const m = mod();
  for (const id of ['../x', '', null, undefined, 42]) {
    const r = m.readSessionRoomTruth({ sessionId: id, home: HOME });
    eq(r.reason, 'no_session_id', 'id ' + String(id));
    eq(r.bound, false, 'bound ' + String(id));
  }
  eq(m.readSessionRoomTruth().reason, 'no_session_id', 'no argument');
  eq(m.readSessionRoomTruth(null).reason, 'no_session_id', 'null argument');
});

leg('T6b home defaults to MINDRIAN_ROOMS_HOME', () => {
  eq(mod().readSessionRoomTruth({ sessionId: 'sess-a' }).dir, roomA, 'env home');
});

leg('T7b archived is refused when only MINDRIAN_ROOMS_ROOT names the rooms home', () => {
  const saved = { h: process.env.MINDRIAN_ROOMS_HOME, r: process.env.MINDRIAN_ROOMS_ROOT };
  try {
    delete process.env.MINDRIAN_ROOMS_HOME; process.env.MINDRIAN_ROOMS_ROOT = HOME;
    eq(mod().bindFolderRoom({ sessionId: 'sess-root', cwd: roomD }), { written: false, reason: 'archived' }, 'archived by ROOT');
  } finally {
    if (saved.h === undefined) delete process.env.MINDRIAN_ROOMS_HOME; else process.env.MINDRIAN_ROOMS_HOME = saved.h;
    if (saved.r === undefined) delete process.env.MINDRIAN_ROOMS_ROOT; else process.env.MINDRIAN_ROOMS_ROOT = saved.r;
  }
});

leg('T7 bindFolderRoom', () => {
  const m = mod();
  const inA = m.bindFolderRoom({ sessionId: 'sess-new', cwd: path.join(roomA, 'notes'), home: HOME });
  eq(inA, { written: true, slug: 'room-a' }, 'inside room-a');
  const file = readBindingFile(HOME, 'sess-new');
  eq(file.primary, 'room-a', 'binding primary');
  eq(m.readSessionRoomTruth({ sessionId: 'sess-new', home: HOME }).slug, 'room-a', 'reads back');

  eq(m.bindFolderRoom({ sessionId: 'sess-c', cwd: roomC, home: HOME }), { written: false, reason: 'sealed' }, 'sealed');
  eq(readBindingFile(HOME, 'sess-c'), null, 'sealed writes no file');
  eq(m.bindFolderRoom({ sessionId: 'sess-d', cwd: roomD, home: HOME }), { written: false, reason: 'archived' }, 'archived');
  eq(readBindingFile(HOME, 'sess-d'), null, 'archived writes no file');

  const before = fs.readFileSync(path.join(HOME, '.rooms', 'sessions', 'sess-a.json'), 'utf8');
  eq(m.bindFolderRoom({ sessionId: 'sess-a', cwd: roomB, home: HOME }), { written: false, reason: 'bound' }, 'already bound');
  eq(fs.readFileSync(path.join(HOME, '.rooms', 'sessions', 'sess-a.json'), 'utf8'), before, 'binding unchanged');

  eq(m.bindFolderRoom({ sessionId: 'sess-out', cwd: iso.home, home: HOME }), { written: false, reason: 'not_in_room' }, 'outside');
  eq(m.bindFolderRoom({ sessionId: 'sess-none', cwd: roomA, home: HOME }), { written: false, reason: 'chose_no_room' }, 'no room chosen');
  eq(m.bindFolderRoom({ sessionId: '../x', cwd: roomA, home: HOME }), { written: false, reason: 'no_session_id' }, 'unsafe id');
  const stray = path.join(iso.home, 'stray-room');
  fs.mkdirSync(stray, { recursive: true });
  fs.copyFileSync(path.join(roomA, '.room-root'), path.join(stray, '.room-root'));
  eq(m.bindFolderRoom({ sessionId: 'sess-stray', cwd: stray, home: HOME }), { written: false, reason: 'not_registered' }, 'a room folder the room list does not know');
  const inHome = path.join(HOME, 'room-unlisted');
  fs.mkdirSync(inHome, { recursive: true });
  fs.copyFileSync(path.join(roomA, '.room-root'), path.join(inHome, '.room-root'));
  eq(m.bindFolderRoom({ sessionId: 'sess-unlisted', cwd: inHome, home: HOME }), { written: false, reason: 'not_registered' }, 'an unlisted folder under the rooms home');
  eq(m.bindFolderRoom().written, false, 'no argument');
});

leg('H1 bindHint', () => {
  const m = mod();
  eq(m.bindHint({ home: HOME }), m.hintMany(2), 'room-a and room-b usable; room-c sealed, room-d archived');

  const one = ISO.mkIsolatedHome('416-hint-one');
  makeRoom(one.roomsHome, 'solo');
  const sealedTwo = makeRoom(one.roomsHome, 'shut');
  fs.writeFileSync(path.join(sealedTwo, 'GUARDRAIL.md'), '# sealed\n');
  process.env.MINDRIAN_ROOMS_HOME = one.roomsHome;
  try {
    eq(m.bindHint({ home: one.roomsHome }), m.hintOne('solo'), 'one usable room');
  } finally {
    process.env.MINDRIAN_ROOMS_HOME = HOME;
  }

  const empty = ISO.mkIsolatedHome('416-hint-empty');
  eq(m.bindHint({ home: empty.roomsHome }), '', 'no registry');
  writeRegistry(empty.roomsHome, { rooms: {} });
  eq(m.bindHint({ home: empty.roomsHome }), '', 'empty registry');
});

leg('H2 bindHint reads an array registry', () => {
  const m = mod();
  const arr = ISO.mkIsolatedHome('416-hint-array');
  const dir = path.join(arr.roomsHome, 'listed');
  fs.mkdirSync(dir, { recursive: true });
  writeRegistry(arr.roomsHome, { rooms: [{ slug: 'listed', path: 'listed' }] });
  process.env.MINDRIAN_ROOMS_HOME = arr.roomsHome;
  try {
    eq(m.bindHint({ home: arr.roomsHome }), m.hintOne('listed'), 'array registry');
  } finally {
    process.env.MINDRIAN_ROOMS_HOME = HOME;
  }
});

leg('D1 no em or en dash', () => {
  eq(ISO.dashGuard([MOD_PATH, __filename]), [], 'dash guard');
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) {
  console.log('FAILED: ' + failedNames.join(', '));
  process.exit(1);
}
