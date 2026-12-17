'use strict';
// Phase 416 (design H-4): /clear gives the window a new session id while the chat server keeps the old one in its env.
// Measured on Claude Code 2.1.351: SessionStart source clear, a new session_id, the same CLAUDE_PID.
//   F1  a first start records the origin; nothing is followed yet
//   F2  /clear: the new id gets the room, and a server that knows only the origin id resolves the new id
//   F3  a second /clear follows on; a room bound after it is the one both sides see
//   F4  an in-process /resume follows the resumed id and keeps that session's own room, never the old one
//   F5  "no room" chosen before /clear stays chosen
//   F6  a new process that reuses the pid starts clean; no CLAUDE_PID, a bad id and an explicit id change nothing
//   F7  the session-start hook itself does F2
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');
const cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const isoHelper = require('./helpers/isolated-home-36925.cjs');
const sb = require('../lib/core/session-binding.cjs');

const home = fs.mkdtempSync(path.join(require('node:os').tmpdir(), '416-follow-'));
const H = { home: home };
let pass = 0; let fail = 0;
function check(name, fn) {
  try { fn(); pass += 1; console.log('PASS ' + name); } catch (e) { fail += 1; console.log('FAIL ' + name + ' :: ' + (e && e.message)); }
}
const start = (sessionId, source, hostPid) => sb.linkSessionStart({ sessionId, source, hostPid, home });
const primary = (id) => sb.readSessionBinding(id, H).primary;

check('F1 first start', () => {
  assert.deepEqual(start('s1', 'startup', '100'), { linked: false, carried: false });
  assert.equal(sb.followSessionId('s1', H), 's1');
  sb.addSessionRoom('s1', 'room-a', H);
});
check('F2 clear carries the room and the server follows', () => {
  assert.deepEqual(start('s2', 'clear', '100'), { linked: true, carried: true });
  assert.equal(primary('s2'), 'room-a');
  assert.equal(sb.followSessionId('s1', H), 's2');
});
check('F3 second clear, then a new room', () => {
  start('s3', 'clear', '100');
  assert.equal(sb.followSessionId('s1', H), 's3');
  sb.addSessionRoom(sb.followSessionId('s1', H), 'room-b', H);
  assert.equal(primary('s3'), 'room-b');
  assert.equal(primary('s1'), 'room-a');
});
check('F4 in-process resume keeps the resumed session room', () => {
  sb.addSessionRoom('old-talk', 'room-c', H);
  assert.deepEqual(start('old-talk', 'resume', '100'), { linked: true, carried: false });
  assert.equal(sb.followSessionId('s1', H), 'old-talk');
  assert.equal(primary('old-talk'), 'room-c');
  start('unbound-talk', 'resume', '100');
  assert.equal(primary('unbound-talk'), null);
});
check('F5 no room stays no room', () => {
  start('n1', 'startup', '200');
  sb.writeSessionBinding('n1', { bound: [sb.NO_ROOM_SLUG], primary: sb.NO_ROOM_SLUG, sticky: false }, H);
  start('n2', 'clear', '200');
  assert.equal(primary('n2'), sb.NO_ROOM_SLUG);
});
check('F6 pid reuse, no pid, bad id, explicit id', () => {
  start('fresh', 'startup', '100');
  assert.equal(sb.followSessionId('fresh', H), 'fresh');
  start('fresh2', 'clear', '100');
  assert.equal(primary('fresh2'), null);
  assert.deepEqual(start('x', 'clear', undefined), { linked: false, carried: false });
  assert.deepEqual(start('../x', 'clear', '100'), { linked: false, carried: false });
  assert.equal(sb.followSessionId('never-seen', H), 'never-seen');
  const saved = { id: process.env.CLAUDE_CODE_SESSION_ID, home: process.env.MINDRIAN_ROOMS_HOME };
  try {
    process.env.CLAUDE_CODE_SESSION_ID = 's1'; process.env.MINDRIAN_ROOMS_HOME = home;
    assert.equal(sb.resolveEffectiveSessionId('given', null), 'given');
    assert.equal(sb.resolveEffectiveSessionId(null, { sessionId: 'sdk' }), 'sdk');
    assert.equal(sb.resolveEffectiveSessionId(null, null), 'unbound-talk');
  } finally {
    if (saved.id === undefined) delete process.env.CLAUDE_CODE_SESSION_ID; else process.env.CLAUDE_CODE_SESSION_ID = saved.id;
    if (saved.home === undefined) delete process.env.MINDRIAN_ROOMS_HOME; else process.env.MINDRIAN_ROOMS_HOME = saved.home;
  }
});
check('F7 the hook carries the room over /clear', () => {
  const uhome = path.join(home, 'user'); const rooms = path.join(uhome, 'MindrianRooms'); const room = path.join(rooms, 'room-a');
  fs.mkdirSync(path.join(rooms, '.rooms'), { recursive: true }); fs.mkdirSync(room, { recursive: true });
  fs.writeFileSync(path.join(room, '.room-root'), 'room-a\n'); fs.writeFileSync(path.join(room, 'STATE.md'), '# State\n');
  fs.writeFileSync(path.join(rooms, '.rooms', 'registry.json'), JSON.stringify({ active: '', rooms: { 'room-a': { path: 'room-a', abs_path: room } } }));
  const env = Object.assign({}, process.env, { HOME: uhome, USERPROFILE: uhome, MINDRIAN_ROOMS_HOME: rooms, CLAUDE_PLUGIN_ROOT: ROOT, CLAUDE_PID: '300' });
  delete env.CLAUDE_CODE_SESSION_ID; delete env.MINDRIAN_ROOMS_ROOT; delete env.CLAUDE_ACTIVE_ROOM;
  const hook = (id, source) => cp.spawnSync('bash', [path.join(ROOT, 'scripts', 'session-start')], {
    cwd: uhome, env, input: JSON.stringify({ session_id: id, source: source, cwd: uhome }), encoding: 'utf8', timeout: 180000 });
  hook('w1', 'startup');
  sb.addSessionRoom('w1', 'room-a', { home: rooms });
  const r = hook('w2', 'clear');
  assert.equal(sb.readSessionBinding('w2', { home: rooms }).primary, 'room-a');
  assert.ok(r.stdout.includes('room-a') && !r.stdout.includes('No room is bound'), 'the context must name room-a: ' + r.stdout.slice(0, 200));
});
check('dash guard', () => assert.deepEqual(isoHelper.dashGuard([__filename, path.join(ROOT, 'lib/core/session-binding.cjs')]), []));
fs.rmSync(home, { recursive: true, force: true });
console.log('\ntest-416-session-follow: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
