// 261108-ekl task 1, revised by Phase 416 lane L1 (ruling R1): /mos:status shows the room THIS session is
// bound to. registry.active is never read. An unbound session gets the folder room only as a labelled
// fallback ("No room is bound to this session. Showing <slug>, the room of this folder."), else the no-room
// words plus the bind hint.
//
// Legs:
//   S1  unbound, cwd is not a room, registry active fixture-active: no-room words plus the bind hint; the
//       registry room is never shown as the room.
//   S1b session bound to fixture-active, cwd is not a room: names fixture-active, no no-room words.
//   S2  unbound, legacy room/ layout, registry exists: the folder room "room", labelled.
//   S2b same legacy cwd, no registry: the same labelled folder room.
//   S3  unbound, cwd has a .room-root, registry names another room: marker-room, labelled.
//   S3b session bound to fixture-active, cwd is marker-room: the binding wins, no folder label.
//   S4  no registry, cwd holds sections with ROOM.md: the cwd room, labelled.
//   S5  no registry, empty cwd: the no-room words only, exit 0.
//   S6  S1b with every CLAUDE_* env key removed (the hook session id alone carries the session).
//   S7  source check: requires session-room-truth.cjs, not resolve-active-room.cjs; no registry reader.
// CJS, Node built-ins only. Hermetic: no network. Hyphens only.
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const STATUS = path.join(REPO, 'scripts', 'mos-status.cjs');

let passed = 0;
let failed = 0;
function say(s) { process.stdout.write(s + '\n'); }
function check(cond, msg) {
  if (cond) { passed += 1; say('  ok ' + msg); } else { failed += 1; say('  FAIL ' + msg); }
}

const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'ekl-status-'));
function mk(rel) {
  const p = path.join(SCRATCH, rel);
  fs.mkdirSync(p, { recursive: true });
  return p;
}
function roomMd(dir, name) {
  fs.writeFileSync(path.join(dir, 'ROOM.md'), '---\nname: ' + name + '\n---\n# ' + name + '\n', 'utf8');
}
// A fixture room: root ROOM.md plus one section with ROOM.md.
function mkFixtureRoom(rel) {
  const root = mk(rel);
  roomMd(root, path.basename(root));
  const sec = path.join(root, 'problem-definition');
  fs.mkdirSync(sec, { recursive: true });
  roomMd(sec, 'problem-definition');
  return root;
}
function writeRegistry(roomsHome, slug, absPath) {
  const dir = path.join(roomsHome, '.rooms');
  fs.mkdirSync(dir, { recursive: true });
  const rooms = {};
  rooms[slug] = { path: absPath, status: 'active' };
  fs.writeFileSync(path.join(dir, 'registry.json'),
    JSON.stringify({ version: 1, active: slug, rooms: rooms }), 'utf8');
}

const HOME = mk('home');
const NO_ROOM = 'No room is bound to this session.';
function bindSession(roomsHome, sessionId, slug) {
  const d = path.join(roomsHome, '.rooms', 'sessions');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, sessionId + '.json'), JSON.stringify({ bound: [slug], primary: slug, sticky: false }));
}
function firstLine(r) { return r.out.split('\n')[0]; }
function run(cwd, roomsHome, opts) {
  const o = opts || {};
  let env = Object.assign({}, process.env);
  delete env.CLAUDE_CODE_SESSION_ID;
  env.MINDRIAN_HOOK_SESSION_ID = o.session || '';
  if (o.stripClaude) {
    for (const k of Object.keys(env)) { if (k.indexOf('CLAUDE_') === 0) delete env[k]; }
  } else {
    env.CLAUDE_ACTIVE_ROOM = '';
  }
  env.HOME = HOME;
  env.USERPROFILE = HOME;
  env.MINDRIAN_ROOMS_HOME = roomsHome;
  const r = spawnSync(process.execPath, [STATUS], { cwd: cwd, env: env, encoding: 'utf8', timeout: 8000 });
  return { out: String(r.stdout || ''), code: r.status };
}

try {
  // The registry room and its rooms home.
  const regHome = mk('rooms-home-reg');
  const activeRoom = mkFixtureRoom('fixtures/fixture-active');
  writeRegistry(regHome, 'fixture-active', activeRoom);
  const emptyHome = mk('rooms-home-empty');

  bindSession(regHome, 'sess-ekl', 'fixture-active');

  say('S1 unbound, not a room, registry active');
  const s1 = run(mk('s1-empty'), regHome);
  check(firstLine(s1) === NO_ROOM + ' Your room list has one room: fixture-active. Run /mos:rooms or call room_bind to bind it.',
    'S1 no-room words plus the bind hint (got: ' + firstLine(s1) + ')');
  check(s1.out.indexOf('-- room: fixture-active') === -1, 'S1 never shows the registry room as the room (got: ' + JSON.stringify(s1.out.slice(0, 200)) + ')');

  say('S1b bound session, not a room');
  const s1b = run(mk('s1b-empty'), regHome, { session: 'sess-ekl' });
  check(s1b.out.indexOf('room: fixture-active') !== -1, 'S1b names fixture-active (got: ' + firstLine(s1b) + ')');
  check(s1b.out.indexOf(NO_ROOM) === -1, 'S1b has no no-room words');

  say('S2 unbound, legacy room/ layout, registry exists');
  const s2cwd = mk('s2-legacy');
  const legacy = path.join(s2cwd, 'room', 'market-analysis');
  fs.mkdirSync(legacy, { recursive: true });
  roomMd(legacy, 'market-analysis');
  const s2 = run(s2cwd, regHome);
  check(firstLine(s2) === NO_ROOM + ' Showing room, the room of this folder.', 'S2 labelled folder room (got: ' + firstLine(s2) + ')');
  check(s2.out.indexOf('room: room') !== -1, 'S2 shows the folder room');
  check(s2.out.indexOf('-- room: fixture-active') === -1, 'S2 never shows the registry room');

  say('S2b legacy room/ layout, no registry');
  const s2b = run(s2cwd, emptyHome);
  check(firstLine(s2b) === NO_ROOM + ' Showing room, the room of this folder.', 'S2b labelled folder room (got: ' + firstLine(s2b) + ')');

  say('S3 unbound, explicit .room-root');
  const s3cwd = mkFixtureRoom('fixtures/marker-room');
  fs.writeFileSync(path.join(s3cwd, '.room-root'), '', 'utf8');
  const s3 = run(s3cwd, regHome);
  check(firstLine(s3) === NO_ROOM + ' Showing marker-room, the room of this folder.', 'S3 labelled marker-room (got: ' + firstLine(s3) + ')');
  check(s3.out.indexOf('room: marker-room') !== -1, 'S3 shows marker-room');
  check(s3.out.indexOf('-- room: fixture-active') === -1, 'S3 does not name fixture-active');

  say('S3b bound session in a marker folder: the binding wins');
  const s3b = run(s3cwd, regHome, { session: 'sess-ekl' });
  check(s3b.out.indexOf('room: fixture-active') !== -1 && s3b.out.indexOf(NO_ROOM) === -1, 'S3b names fixture-active, no label (got: ' + firstLine(s3b) + ')');

  say('S4 no registry, fixture cwd layout');
  const s4cwd = mk('s4-fixture');
  const s4sec = path.join(s4cwd, 'market-analysis');
  fs.mkdirSync(s4sec, { recursive: true });
  roomMd(s4sec, 'market-analysis');
  const s4 = run(s4cwd, emptyHome);
  check(firstLine(s4) === NO_ROOM + ' Showing ' + path.basename(s4cwd) + ', the room of this folder.', 'S4 labelled cwd room (got: ' + firstLine(s4) + ')');

  say('S5 no registry, empty cwd');
  const s5 = run(mk('s5-empty'), emptyHome);
  check(firstLine(s5) === NO_ROOM, 'S5 prints only the no-room words (got: ' + firstLine(s5) + ')');
  check(s5.code === 0, 'S5 exits 0');

  say('S6 no CLAUDE_* env var');
  const s6 = run(mk('s6-empty'), regHome, { stripClaude: true, session: 'sess-ekl' });
  check(s6.out.indexOf('room: fixture-active') !== -1, 'S6 names fixture-active (got: ' + firstLine(s6) + ')');

  say('S7 source shape');
  const src = fs.readFileSync(STATUS, 'utf8');
  check(/session-room-truth\.cjs/.test(src), 'S7 requires session-room-truth.cjs');
  check(!/resolve-active-room\.cjs/.test(src), 'S7 does not require resolve-active-room.cjs');
  const code = src.split('\n').filter(function (l) { return !/^\s*(\/\/|\*|\/\*)/.test(l); }).join('\n');
  check(code.indexOf('registry.json') === -1, 'S7 non-comment lines hold no registry.json');
  check(code.indexOf('detectActiveRoom') === -1, 'S7 no navigation.detectActiveRoom fallback');
} finally {
  try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
}

say('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
