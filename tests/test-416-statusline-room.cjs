#!/usr/bin/env node
'use strict';
/**
 * tests/test-416-statusline-room.cjs
 *
 * Phase 416 lane L1, design section 3.1 and 3.5: the status line shows the room THIS session is bound to,
 * read through lib/core/session-room-truth.cjs, never registry.active, never a STATE.md in the working folder.
 *
 *   S1  stdin {session_id: A, workspace.current_dir: <room-b dir>} with registry.active room-b and a working
 *       folder STATE.md that says current_room mindrianOS: the line names room-a, not room-b, not mindrianOS.
 *   S2  session C (no binding): the line says "no room" and names no registry room.
 *   S3  scanRatificationNext() with no roomDir returns null, even with registry.active and CLAUDE_ACTIVE_ROOM set.
 *   S4  a bound room shows its slug, never STATE.md venture_name (a new room reads "untitled" there).
 *   S5  collectSignals with no roomName gives room "no room", not "MindrianOS".
 *   S6  /mos:status (mos-status.cjs) with session A names room-a, not the registry.active room-b, also from
 *       the room-b folder; session C gets the no-room words plus the bind hint, and in the room-b folder the
 *       labelled line "Showing room-b, the room of this folder.".
 *   S7  the post-compact restore contributor resolves room-a for session A and nothing for session C.
 *   S8  the first-touch nudge fires for a bound fresh room and stays silent for session C, even when
 *       registry.active names a fresh room.
 *   S9  the session-start coordinator passes the hook session id to its contributors.
 *   R1  the error paths of the renderers say "no room", never the plugin name as a room: renderCockpit({}),
 *       renderStatusline with an empty room, and context-monitor on malformed stdin.
 *   D1  no em or en dash in the changed L1 files and this test.
 *
 * Every room lives in an isolated mkdtemp HOME (tests/helpers/isolated-home-36925.cjs). All text is synthetic.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ISO = require('./helpers/isolated-home-36925.cjs');
const ROOT = path.resolve(__dirname, '..');
const MONITOR = path.join(ROOT, 'scripts', 'context-monitor');
// L1_SCRIPTS_DIR lets the red run point S6 to S9 at a copy of the old scripts; default is the repo.
const SCRIPTS = process.env.L1_SCRIPTS_DIR || path.join(ROOT, 'scripts');

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS: ' + name);
  } catch (e) {
    failed += 1;
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }

const iso = ISO.mkIsolatedHome('416-sl');
process.env.HOME = iso.home;
process.env.USERPROFILE = iso.home;
process.env.MINDRIAN_ROOMS_HOME = iso.roomsHome;
process.env.MOS_SESSION_VERIFY_HOME = path.join(iso.home, 'verify');
delete process.env.MINDRIAN_ROOMS_ROOT;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_ACTIVE_SESSION_ID;
delete process.env.MINDRIAN_HOOK_SESSION_ID;
const HOME = iso.roomsHome;

function regPath() { return path.join(HOME, '.rooms', 'registry.json'); }
function makeRoom(slug) {
  const dir = path.join(HOME, slug);
  fs.mkdirSync(path.join(dir, 'notes'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.room-root'), slug + '\n');
  fs.writeFileSync(path.join(dir, 'notes', 'n1.md'), '# note\n');
  fs.writeFileSync(path.join(dir, 'notes', 'ROOM.md'), '# notes\n');
  fs.mkdirSync(path.dirname(regPath()), { recursive: true });
  const reg = fs.existsSync(regPath()) ? JSON.parse(fs.readFileSync(regPath(), 'utf8')) : { rooms: {} };
  reg.rooms[slug] = { path: slug, name: slug };
  reg.active = 'room-b';
  fs.writeFileSync(regPath(), JSON.stringify(reg, null, 2));
  return dir;
}
function bind(sessionId, slug) {
  const d = path.join(HOME, '.rooms', 'sessions');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, sessionId + '.json'), JSON.stringify({ bound: [slug], primary: slug, sticky: false }));
}

const roomA = makeRoom('room-a');
const roomB = makeRoom('room-b');
const roomV = makeRoom('room-v');
fs.writeFileSync(path.join(roomV, 'STATE.md'), '---\nventure_name: Synthetic Venture Vee\n---\n# State\n');
bind('sess-a', 'room-a');
bind('sess-v', 'room-v');
// The bug fixture: a working folder whose STATE.md names another room.
const work = path.join(iso.home, 'work');
fs.mkdirSync(work, { recursive: true });
fs.writeFileSync(path.join(work, 'STATE.md'), '---\ncurrent_room: mindrianOS\n---\n# State\n');
// The registry home also carries a STATE.md current_room (the old fallback source).
fs.writeFileSync(path.join(roomB, 'STATE.md'), '---\ncurrent_room: room-b\n---\n');

function strip(s) { return String(s || '').replace(/\x1b\[[0-9;]*m/g, ''); }
function runMonitor(payload) {
  const env = Object.assign({}, process.env);
  const r = spawnSync(process.execPath, [MONITOR], { input: JSON.stringify(payload), env: env, encoding: 'utf8', timeout: 15000 });
  return { status: r.status, out: strip(r.stdout), err: r.stderr };
}

leg('S1 session A in the room-b folder shows room-a, not room-b, not mindrianOS', function () {
  const r = runMonitor({ session_id: 'sess-a', workspace: { current_dir: roomB }, model: { display_name: 'M' } });
  check(r.status === 0, 'exit 0 (got ' + r.status + ' ' + r.err + ')');
  check(r.out.indexOf('room-a') !== -1, 'names room-a: ' + JSON.stringify(r.out));
  check(r.out.indexOf('room-b') === -1, 'does not name room-b: ' + JSON.stringify(r.out));
  const r2 = runMonitor({ session_id: 'sess-a', workspace: { current_dir: work }, model: { display_name: 'M' } });
  check(r2.out.indexOf('room-a') !== -1, 'names room-a from the work folder: ' + JSON.stringify(r2.out));
  check(r2.out.indexOf('mindrianOS') === -1, 'does not name mindrianOS: ' + JSON.stringify(r2.out));
});

leg('S2 session C with no binding shows "no room"', function () {
  const r = runMonitor({ session_id: 'sess-c', workspace: { current_dir: work }, model: { display_name: 'M' } });
  check(r.status === 0, 'exit 0');
  check(r.out.indexOf('no room') !== -1, 'says no room: ' + JSON.stringify(r.out));
  check(r.out.indexOf('room-b') === -1 && r.out.indexOf('room-a') === -1, 'names no registry room: ' + JSON.stringify(r.out));
  check(r.out.indexOf('mindrianOS') === -1, 'does not name mindrianOS: ' + JSON.stringify(r.out));
});

leg('S3 scanRatificationNext() with no roomDir returns null with registry.active set', function () {
  fs.mkdirSync(path.join(roomB, 'research', 'e1'), { recursive: true });
  fs.writeFileSync(path.join(roomB, 'research', 'e1', 'e1.md'), '---\nratification_status: proposed\nratification_strength: strong\n---\n');
  const saved = process.env.CLAUDE_ACTIVE_ROOM;
  process.env.CLAUDE_ACTIVE_ROOM = roomB;
  try {
    delete require.cache[require.resolve(path.join(ROOT, 'lib', 'statusline', 'ratification-next.cjs'))];
    const rn = require(path.join(ROOT, 'lib', 'statusline', 'ratification-next.cjs'));
    check(rn.scanRatificationNext() === null, 'no roomDir -> null');
    const withRoom = rn.scanRatificationNext(roomB);
    check(withRoom && withRoom.cue === 'ratify strong (1 open)', 'explicit roomDir still scans: ' + JSON.stringify(withRoom));
  } finally {
    if (saved === undefined) delete process.env.CLAUDE_ACTIVE_ROOM; else process.env.CLAUDE_ACTIVE_ROOM = saved;
  }
});

leg('S4 a bound room shows its slug, not STATE.md venture_name', function () {
  const r = runMonitor({ session_id: 'sess-v', workspace: { current_dir: work }, model: { display_name: 'M' } });
  check(r.out.indexOf('room-v') !== -1 && r.out.indexOf('Synthetic Venture Vee') === -1, 'shows the slug: ' + JSON.stringify(r.out));
});

leg('S5 collectSignals with no roomName gives "no room"', function () {
  const cs = require(path.join(ROOT, 'lib', 'statusline', 'cockpit-signals.cjs'));
  check(cs.collectSignals({}).room === 'no room', 'room is no room, got ' + cs.collectSignals({}).room);
  check(cs.collectSignals({ roomName: 'room-a' }).room === 'room-a', 'a given name is kept');
});

function withEnv(vars, body) {
  const saved = {};
  Object.keys(vars).forEach(function (k) {
    saved[k] = process.env[k];
    if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k];
  });
  try { return body(); } finally {
    Object.keys(saved).forEach(function (k) {
      if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
    });
  }
}
function fresh(p) { delete require.cache[require.resolve(p)]; return require(p); }

leg('S6 /mos:status names the session room, never registry.active', function () {
  function status(sessionId, cwd) {
    const env = Object.assign({}, process.env, { MINDRIAN_HOOK_SESSION_ID: sessionId });
    delete env.CLAUDE_CODE_SESSION_ID;
    const r = spawnSync(process.execPath, [path.join(SCRIPTS, 'mos-status.cjs')], { cwd: cwd || work, env: env, encoding: 'utf8', timeout: 30000 });
    return strip(r.stdout) + strip(r.stderr);
  }
  const a = status('sess-a');
  check(a.indexOf('room: room-a') !== -1, 'session A names room-a: ' + JSON.stringify(a.split('\n')[0]));
  check(a.indexOf('room-b') === -1, 'session A does not name room-b');
  const c = status('sess-c');
  check(c.indexOf('room-b') === -1, 'session C does not name room-b: ' + JSON.stringify(c.split('\n')[0]));
  check(c.split('\n')[0] === 'No room is bound to this session. Your room list has 3 rooms. Run /mos:rooms or call room_bind to choose one.',
    'session C: no-room words plus the bind hint: ' + JSON.stringify(c.split('\n')[0]));
  const cf = status('sess-c', roomB);
  check(cf.split('\n')[0] === 'No room is bound to this session. Showing room-b, the room of this folder.',
    'session C in the room-b folder: a labelled folder room: ' + JSON.stringify(cf.split('\n')[0]));
  const af = status('sess-a', roomB);
  check(af.indexOf('-- room: room-a') !== -1 && af.indexOf('No room is bound') === -1, 'session A in the room-b folder: the binding wins');
});

leg('S7 the post-compact restore resolves only the session room', function () {
  const mod = fresh(path.join(SCRIPTS, 'restore-post-compact-context.cjs'));
  check(typeof mod.resolveContributeRoom === 'function', 'resolveContributeRoom is exported');
  withEnv({ MINDRIAN_HOOK_SESSION_ID: 'sess-a', CLAUDE_CODE_SESSION_ID: undefined }, function () {
    const r = mod.resolveContributeRoom();
    check(r && r.slug === 'room-a' && r.path === roomA, 'session A -> room-a: ' + JSON.stringify(r));
  });
  withEnv({ MINDRIAN_HOOK_SESSION_ID: 'sess-c', CLAUDE_CODE_SESSION_ID: undefined }, function () {
    check(mod.resolveContributeRoom() === null, 'session C -> null');
  });
});

leg('S8 the first-touch nudge follows the session room', function () {
  fs.writeFileSync(path.join(roomA, 'ROOM.md'), '# room-a\n');
  fs.writeFileSync(path.join(roomB, 'ROOM.md'), '# room-b\n');
  const mod = fresh(path.join(SCRIPTS, 'memory-resume-nudge.cjs'));
  withEnv({ MINDRIAN_HOOK_SESSION_ID: 'sess-a', CLAUDE_CODE_SESSION_ID: undefined }, function () {
    const f = mod.contribute();
    check(f && f.id === 'first-touch-jtbd', 'session A gets the first-touch nudge: ' + JSON.stringify(f && f.id));
  });
  withEnv({ MINDRIAN_HOOK_SESSION_ID: 'sess-c', CLAUDE_CODE_SESSION_ID: undefined }, function () {
    const f = mod.contribute();
    check(!f || f.id !== 'first-touch-jtbd', 'session C gets no first-touch nudge: ' + JSON.stringify(f && f.id));
  });
});

leg('S9 the coordinator passes the hook session id to its contributors', function () {
  const src = fs.readFileSync(path.join(SCRIPTS, 'sessionstart-coordinator.cjs'), 'utf8');
  check(/process\.env\.MINDRIAN_HOOK_SESSION_ID\s*=\s*ev\.session_id/.test(src), 'sets MINDRIAN_HOOK_SESSION_ID from the stdin session_id');
});

leg('R1 renderer error paths say "no room", never MindrianOS as a room', function () {
  const cr = fresh(path.join(ROOT, 'lib', 'statusline', 'cockpit-renderer.cjs'));
  const c = strip(cr.renderCockpit({}));
  check(c.indexOf('no room') !== -1 && c.indexOf('MindrianOS') === -1, 'renderCockpit({}): ' + JSON.stringify(c));
  const tr = fresh(path.join(ROOT, 'lib', 'statusline', 'two-row-renderer.cjs'));
  const t = strip(tr.renderStatusline({ current_version: '1.0.0', room: '' }));
  const row2 = t.split('\n').slice(1).join('\n');
  check(row2.indexOf('no room') !== -1 && row2.indexOf('MindrianOS') === -1, 'two-row room segment: ' + JSON.stringify(t));
  const r = spawnSync(process.execPath, [MONITOR], { input: '{not json', env: process.env, encoding: 'utf8', timeout: 30000 });
  const m = strip(r.stdout);
  check(m.indexOf('no room') !== -1 && m.indexOf('MindrianOS') === -1, 'malformed stdin: ' + JSON.stringify(m));
});

leg('D1 no em or en dash in the L1 files of this step', function () {
  const files = [
    MONITOR,
    path.join(ROOT, 'lib', 'statusline', 'cockpit-signals.cjs'),
    path.join(ROOT, 'lib', 'statusline', 'ratification-next.cjs'),
    path.join(ROOT, 'lib', 'statusline', 'cockpit-renderer.cjs'),
    path.join(ROOT, 'lib', 'statusline', 'two-row-renderer.cjs'),
    path.join(ROOT, 'tests', 'test-261108-ekl-status-active-room.cjs'),
    path.join(ROOT, 'tests', 'test-380-status-parity.cjs'),
    path.join(ROOT, 'ui', 'mos-face', 'scripts', 'lib', 'tmux-session.cjs'),
    path.join(ROOT, 'scripts', 'mos-status.cjs'),
    path.join(ROOT, 'scripts', 'sessionstart-coordinator.cjs'),
    path.join(ROOT, 'scripts', 'memory-resume-nudge.cjs'),
    path.join(ROOT, 'scripts', 'restore-post-compact-context.cjs'),
    __filename,
  ];
  const bad = ISO.dashGuard(files);
  check(bad.length === 0, 'dashes in: ' + bad.join(', '));
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
