#!/usr/bin/env node
'use strict';
/**
 * tests/test-416-panel-binding.cjs
 *
 * Phase 416 lane L2, design section 4: the side panel reads the room THIS session is bound to from
 * .rooms/sessions/<id>.json, the same place as lib/core/session-room-truth.cjs (ruling R1).
 *
 *   C1 to C6  the six folder cases of design 4.5 (abs_path, relative path, absolute path field, no entry,
 *             drive path, folder missing). Each case runs through the core registryRoomPath
 *             (lib/core/resolve-active-room.cjs) and through the BUILT panel reader (lib/mos-face/dist/bind.js)
 *             against one real scratch rooms home. The two answers must be the same.
 *   U1        no binding file, primary __no_room__, and an unsafe session id: the panel says NO_ROOM_WORDS.
 *   U2        registry.sessions and registry.active name another room: the panel ignores them.
 *   W1        WSL: a drive path maps to /mnt/<drive>/... in both readers (runs only where /mnt/c/Windows exists).
 *   W2        native Windows: a drive path is kept (core win32 seam; built panel with a drive-letter rooms home).
 *   S1        the built bind.js text: no registry.sessions, no .active, no active_session; it holds
 *             /.rooms/sessions/ and the exact NO_ROOM_WORDS of the L1 export.
 *   D1        no em or en dash in the L2 sources and this test.
 *
 * The fixture table below is the one table of design 4.5; ui/mos-face/tests/truth.test.tsx P1 to P6 copy it.
 * Every room lives in an isolated mkdtemp HOME (tests/helpers/isolated-home-36925.cjs). No live home is read.
 */

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ISO = require('./helpers/isolated-home-36925.cjs');
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'lib', 'mos-face', 'dist');
const { registryRoomPath } = require(path.join(ROOT, 'lib', 'core', 'resolve-active-room.cjs'));
const { NO_ROOM_WORDS } = require(path.join(ROOT, 'lib', 'core', 'session-room-truth.cjs'));

let passed = 0;
let failed = 0;
const failedNames = [];
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('PASS: ' + name);
  } catch (e) {
    failed += 1;
    failedNames.push(name);
    console.log('FAIL: ' + name + ' :: ' + (e && e.message ? e.message : String(e)));
  }
}
function eq(actual, expected, what) {
  if (actual !== expected) throw new Error(what + ': expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
}

// ---- The one table of design 4.5 ({HOME} is the rooms home) -------------------------------------------------
// entry: the registry entry of the room (array form; p2 matches on name), or null for no entry.
// folder: the folder that exists, or null. found: the folder both readers must return, or null.
const CASES = [
  { id: 'P1', label: 'abs_path', slug: 'p1-abs', entry: { slug: 'p1-abs', abs_path: '{HOME}/elsewhere/p1-abs' }, folder: 'elsewhere/p1-abs', found: '{HOME}/elsewhere/p1-abs' },
  { id: 'P2', label: 'relative path', slug: 'p2-rel', entry: { name: 'p2-rel', path: 'nest/p2-rel' }, folder: 'nest/p2-rel', found: '{HOME}/nest/p2-rel' },
  { id: 'P3', label: 'absolute path field', slug: 'p3-absp', entry: { slug: 'p3-absp', path: '{HOME}/abs/p3-absp' }, folder: 'abs/p3-absp', found: '{HOME}/abs/p3-absp' },
  { id: 'P4', label: 'no entry', slug: 'p4-none', entry: null, folder: 'p4-none', found: '{HOME}/p4-none' },
  { id: 'P5', label: 'drive path', slug: 'p5-drive', entry: { slug: 'p5-drive', abs_path: 'Z:\\no-such-416\\p5-drive' }, folder: 'p5-drive', found: null },
  { id: 'P6', label: 'folder missing', slug: 'p6-gone', entry: { slug: 'p6-gone', path: 'p6-gone' }, folder: null, found: null },
];

const fill = (v, home) => (typeof v === 'string' ? v.split('{HOME}').join(home) : v);
function fillEntry(entry, home) {
  if (!entry) return null;
  const out = {};
  for (const k of Object.keys(entry)) out[k] = fill(entry[k], home);
  return out;
}

// Copy the built bind.js and every relative module it imports into a scratch folder as .mjs, so Node can load
// the dist (its imports are extensionless, design of scripts/build-mos-face.cjs IMPORT_REWRITE false).
function stageDist(into) {
  const seen = new Set();
  (function copy(name) {
    if (seen.has(name)) return;
    seen.add(name);
    let text = fs.readFileSync(path.join(DIST, name + '.js'), 'utf8');
    const deps = [];
    text = text.replace(/from '\.\/([A-Za-z0-9_-]+)'/g, (_m, dep) => { deps.push(dep); return "from './" + dep + ".mjs'"; });
    fs.writeFileSync(path.join(into, name + '.mjs'), text);
    deps.forEach(copy);
  })('bind');
  return path.join(into, 'bind.mjs');
}

// The engine calls bind.js makes, answered from the real scratch folders.
function engineFor(roomsHome, sessionId, reads) {
  return {
    session: { id: async () => sessionId },
    env: { get: async (name) => (name === 'MINDRIAN_ROOMS_HOME' ? roomsHome : undefined) },
    fs: {
      read: async (p) => { reads.push(p); return fs.readFileSync(p, 'utf8'); },
      list: async (p) => fs.readdirSync(p, { withFileTypes: true }).map((d) => ({ name: d.name, kind: d.isDirectory() ? 'dir' : 'file', size: 0, mtimeMs: 0, isLink: false })),
    },
  };
}

function writeBinding(home, sessionId, primary) {
  const dir = path.join(home, '.rooms', 'sessions');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, sessionId + '.json'), JSON.stringify({ bound: [primary], primary, sticky: false, updated: '2026-12-17T00:00:00Z' }));
}

async function main() {
  const iso = ISO.mkIsolatedHome('416-panel');
  const home = iso.roomsHome;
  process.env.MINDRIAN_ROOMS_HOME = home;
  const stage = path.join(iso.home, 'stage');
  fs.mkdirSync(stage, { recursive: true });

  const registry = {
    root: '~/MindrianRooms',
    active: 'p4-none',
    active_session: 'sess-other',
    sessions: { 'sess-other': { room: 'p4-none' } },
    rooms: CASES.map((c) => fillEntry(c.entry, home)).filter(Boolean),
  };
  fs.mkdirSync(path.join(home, '.rooms'), { recursive: true });
  fs.writeFileSync(path.join(home, '.rooms', 'registry.json'), JSON.stringify(registry));
  for (const c of CASES) if (c.folder) fs.mkdirSync(path.join(home, c.folder), { recursive: true });

  let mod = null;
  try {
    mod = await import(pathToFileURL(stageDist(stage)).href);
  } catch (e) {
    console.log('FAIL: load the built bind.js :: ' + e.message);
    failed += 1;
    failedNames.push('load');
  }

  for (const c of CASES) {
    await leg(c.id + ' ' + c.label + ': the core reader and the built panel reader give the same folder', async () => {
      const core = registryRoomPath(home, c.slug);
      eq(core, fill(c.found, home), 'core registryRoomPath');
      if (!mod) throw new Error('the built bind.js did not load');
      const sid = 'sess-' + c.id.toLowerCase();
      writeBinding(home, sid, c.slug);
      const got = await mod.boundRoom(engineFor(home, sid, []));
      eq(got.dir, core, 'panel dir');
      eq(got.room, core === null ? null : c.slug, 'panel room');
      eq(got.how, core === null ? NO_ROOM_WORDS : 'bound to this session', 'panel how');
    });
  }

  await leg('U1 no binding, __no_room__ and an unsafe session id all say NO_ROOM_WORDS', async () => {
    if (!mod) throw new Error('the built bind.js did not load');
    const none = await mod.boundRoom(engineFor(home, 'sess-unbound', []));
    eq(none.room, null, 'no binding room');
    eq(none.how, NO_ROOM_WORDS, 'no binding how');
    writeBinding(home, 'sess-noroom', '__no_room__');
    const chose = await mod.boundRoom(engineFor(home, 'sess-noroom', []));
    eq(chose.room, null, '__no_room__ room');
    eq(chose.how, NO_ROOM_WORDS, '__no_room__ how');
    for (const bad of ['../sess-p1', 'a/b', 'a\\b']) {
      const reads = [];
      const r = await mod.boundRoom(engineFor(home, bad, reads));
      eq(r.room, null, 'unsafe id ' + bad + ' room');
      eq(r.how, NO_ROOM_WORDS, 'unsafe id ' + bad + ' how');
      eq(reads.length, 0, 'unsafe id ' + bad + ' file reads');
    }
  });

  await leg('U2 registry.sessions and registry.active naming p4-none do not bind an unbound session', async () => {
    if (!mod) throw new Error('the built bind.js did not load');
    const r = await mod.boundRoom(engineFor(home, 'sess-other', []));
    eq(r.room, null, 'room');
    eq(r.how, NO_ROOM_WORDS, 'how');
  });

  // W1: on Linux or WSL a drive path maps to /mnt/<drive>/... in both readers. It runs against the real
  // /mnt/c/Windows only when this machine has it (WSL); it only lists that folder, it writes nothing.
  if (fs.existsSync('/mnt/c/Windows') && process.platform !== 'win32') {
    await leg('W1 WSL: a C: drive path resolves to /mnt/c/... in the core reader and the built panel reader', async () => {
      if (!mod) throw new Error('the built bind.js did not load');
      const reg2 = JSON.parse(fs.readFileSync(path.join(home, '.rooms', 'registry.json'), 'utf8'));
      reg2.rooms.push({ slug: 'w1-wsl', abs_path: 'C:\\Windows' });
      fs.writeFileSync(path.join(home, '.rooms', 'registry.json'), JSON.stringify(reg2));
      const core = registryRoomPath(home, 'w1-wsl');
      eq(core, '/mnt/c/Windows', 'core registryRoomPath');
      writeBinding(home, 'sess-w1', 'w1-wsl');
      const got = await mod.boundRoom(engineFor(home, 'sess-w1', []));
      eq(got.dir, core, 'panel dir');
    });
  } else {
    console.log('SKIP: W1 WSL drive mapping (no /mnt/c/Windows on this machine)');
  }

  // W2: native Windows. registryRoomPath cannot run as win32 here, so the core rule is checked through its
  // own seam (windowsDrivePathToPosix with platform win32 keeps a drive path as it is), and the built panel
  // with a rooms home that has a drive letter must keep it too, when the folder lists.
  await leg('W2 Windows: a drive path is kept by the core rule and by the built panel reader', async () => {
    if (!mod) throw new Error('the built bind.js did not load');
    const { windowsDrivePathToPosix } = require(path.join(ROOT, 'lib', 'core', 'platform.cjs'));
    eq(windowsDrivePathToPosix('C:\\rooms\\w2-win', { platform: 'win32' }), 'C:\\rooms\\w2-win', 'core win32 rule');
    const WIN = 'C:/Users/t/MindrianRooms';
    const files = {};
    files[WIN + '/.rooms/sessions/sess-w2.json'] = JSON.stringify({ primary: 'w2-win' });
    files[WIN + '/.rooms/registry.json'] = JSON.stringify({ rooms: [{ slug: 'w2-win', abs_path: 'C:\\rooms\\w2-win' }] });
    const fake = (dirs) => ({
      session: { id: async () => 'sess-w2' },
      env: { get: async (n) => (n === 'MINDRIAN_ROOMS_HOME' ? WIN : undefined) },
      fs: {
        read: async (p) => { if (p in files) return files[p]; throw new Error('missing'); },
        list: async (p) => { if (dirs.indexOf(p) !== -1) return []; throw new Error('missing'); },
      },
    });
    const got = await mod.boundRoom(fake(['C:/rooms/w2-win']));
    eq(got.room, 'w2-win', 'panel room');
    eq(got.dir, 'C:/rooms/w2-win', 'panel dir');
    const gone = await mod.boundRoom(fake([]));
    eq(gone.room, null, 'panel room when the folder does not list');
  });

  await leg('S1 the built bind.js reads the session file and never the registry session fields', () => {
    const text = fs.readFileSync(path.join(DIST, 'bind.js'), 'utf8');
    for (const banned of ['registry.sessions', '.sessions?.', '.active', 'active_session']) {
      if (text.indexOf(banned) !== -1) throw new Error('bind.js holds ' + banned);
    }
    if (text.indexOf('/.rooms/sessions/') === -1) throw new Error('bind.js does not read /.rooms/sessions/');
    if (text.indexOf(NO_ROOM_WORDS) === -1) throw new Error('bind.js does not hold the exact NO_ROOM_WORDS');
  });

  await leg('D1 no em or en dash in the L2 files', () => {
    const files = [
      'ui/mos-face/hooks/bind.ts', 'ui/mos-face/hooks/probe.ts', 'ui/mos-face/hooks/lines.ts', 'ui/mos-face/hooks/source.ts',
      'ui/mos-face/tests/support.ts', 'ui/mos-face/tests/truth.test.tsx', 'lib/mos-face/dist/bind.js', 'lib/mos-face/dist/probe.js',
      'lib/mos-face/dist/lines.js', 'lib/mos-face/dist/source.js', 'tests/test-416-panel-binding.cjs',
    ].map((f) => path.join(ROOT, f));
    const bad = ISO.dashGuard(files);
    if (bad.length > 0) throw new Error('dashes in ' + bad.join(', '));
  });

  console.log('');
  console.log('test-416-panel-binding: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) {
    console.log('failed: ' + failedNames.join(', '));
    process.exit(1);
  }
}

main().catch((e) => {
  console.log('FAIL: main :: ' + (e && e.stack ? e.stack : String(e)));
  process.exit(1);
});
