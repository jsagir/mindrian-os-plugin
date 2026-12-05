'use strict';
/*
 * tests/test-q20-cross-room-owner-stamp.cjs
 *
 * QA NOGA-02 Q-20 (NOGA-03 QA-8, QA-10, QA-56): one room's navigation block
 * reached other sessions on the same machine.
 *
 * Root cause: the room switch (room_create birth, rooms-open) runs inside the
 * stdio MCP server process. That process has CLAUDE_CODE_SESSION_ID but NOT
 * CLAUDE_PID (checked on a live server). scripts/room-registry stamps
 * active_session with no active_session_pid, so resolveActiveOwnership reads
 * the stamp as 'stale' and every other unbound session inherits the room.
 *
 * The fix stamps a liveness pid for the owning session when the switch runs in
 * a process with no CLAUDE_PID (the MCP server's parent is the session's
 * claude process). This test runs the real room-registry in a child that has
 * the MCP server's env shape, with two rooms, and checks the per-session view.
 *
 * Hermetic: mkdtemp rooms home, LOCAL only, zero network.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.join(__dirname, '..');
const rar = require(path.join(REPO, 'lib', 'core', 'resolve-active-room.cjs'));
const sessionBinding = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));

let failures = 0;
function check(label, cond) {
  console.log((cond ? '  PASS ' : '  FAIL ') + label);
  if (!cond) failures += 1;
}

const SESSION_A = 'aaaaaaaa-0000-4000-8000-0000000000a1'; // created room-a through MCP
const SESSION_B = 'bbbbbbbb-0000-4000-8000-0000000000b2'; // bound to room-b
const SESSION_C = 'cccccccc-0000-4000-8000-0000000000c3'; // unbound, uninvolved

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'q20-home-'));
fs.mkdirSync(path.join(home, 'room-a'), { recursive: true });
fs.mkdirSync(path.join(home, 'room-b'), { recursive: true });

// The env shape of the stdio MCP server: a session id, no CLAUDE_PID, no seams.
function mcpServerEnv(sessionId) {
  const env = Object.assign({}, process.env, { MINDRIAN_ROOMS_HOME: home, CLAUDE_CODE_SESSION_ID: sessionId });
  delete env.CLAUDE_PID;
  delete env.MINDRIAN_ACTIVE_SESSION_ID;
  delete env.MINDRIAN_ACTIVE_SESSION_PID;
  delete env.MINDRIAN_MCP_DAEMON;
  delete env.MINDRIAN_TRANSPORT;
  delete env.CLAUDE_ACTIVE_ROOM;
  return env;
}

function childCode(args, extraOpts) {
  return 'const p=require(' + JSON.stringify(path.join(REPO, 'lib', 'core', 'platform.cjs')) + ');'
    + 'const r=p.spawnRoomRegistry(' + JSON.stringify(args) + ',Object.assign({roomsHome:'
    + JSON.stringify(home) + ',timeout:60000},' + JSON.stringify(extraOpts || {}) + '));'
    + 'process.stdout.write(JSON.stringify({ok:r.ok,stderr:r.stderr||""}));';
}

function registryInChild(env, args, extraOpts) {
  const r = spawnSync(process.execPath, ['-e', childCode(args, extraOpts)], { env: env, encoding: 'utf8', timeout: 90000 });
  try { return JSON.parse(r.stdout); } catch (_e) { return { ok: false, stderr: String(r.stderr || '') }; }
}

function readReg() {
  return JSON.parse(fs.readFileSync(path.join(home, '.rooms', 'registry.json'), 'utf8'));
}

console.log('q20.setup -- two rooms created through the MCP env shape');
const b = registryInChild(mcpServerEnv(SESSION_B), [home, 'create', 'room-b', path.join(home, 'room-b'), 'B', 'Pre-Opportunity']);
check('q20.00 room-b created', b.ok === true);
const a = registryInChild(mcpServerEnv(SESSION_A), [home, 'create', 'room-a', path.join(home, 'room-a'), 'A', 'Pre-Opportunity']);
check('q20.01 room-a created and made active', a.ok === true);

const reg = readReg();
check('q20.02 registry active is room-a', reg.active === 'room-a');
check('q20.03 owner session stamped', reg.active_session === SESSION_A);
check('q20.04 owner liveness pid stamped although CLAUDE_PID was absent',
  Number.isInteger(reg.active_session_pid) && reg.active_session_pid > 1);

sessionBinding.addSessionRoom(SESSION_B, 'room-b', { home: home });

console.log('q20.view -- what each session resolves for its navigation block');
const own = rar.resolveActiveOwnership({ home: home, sessionId: SESSION_C });
check('q20.10 uninvolved session sees a live foreign owner', own.state === 'foreign-live' && own.inheritable === false);

const viewC = rar.resolveSessionRoom({ home: home, sessionId: SESSION_C, requireOwnership: true });
check('q20.11 uninvolved unbound session does not get room-a', viewC === null);

const viewB = rar.resolveSessionRoom({ home: home, sessionId: SESSION_B, requireOwnership: true });
check('q20.12 session bound to room-b keeps room-b', !!viewB && viewB.slug === 'room-b');

const viewA = rar.resolveSessionRoom({ home: home, sessionId: SESSION_A, requireOwnership: true });
check('q20.13 the owning session still gets room-a', !!viewA && viewA.slug === 'room-a');

console.log('q20.daemon -- the shared daemon never stamps its spawner pid for another session');
const envD = mcpServerEnv(SESSION_A);
delete envD.CLAUDE_CODE_SESSION_ID;
envD.MINDRIAN_MCP_DAEMON = '1';
envD.CLAUDE_PID = String(process.pid);
const rd = registryInChild(envD, ['set-active', 'room-b'], { ownerSessionId: SESSION_B });
const reg2 = readReg();
check('q20.20 daemon switch ran', rd.ok === true && reg2.active === 'room-b');
check('q20.21 daemon switch stamps the requesting session', reg2.active_session === SESSION_B);
check('q20.22 daemon switch does not stamp the spawner pid', reg2.active_session_pid === undefined);

try { fs.rmSync(home, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
console.log(failures === 0 ? 'q20: all checks passed' : ('q20: ' + failures + ' check(s) failed'));
process.exit(failures === 0 ? 0 : 1);
