#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L4 (416-DESIGN 6.4, ruling R3): the room guide refreshes after filing (trigger mcp_call and
 * stop), and only for the room the session is bound to.
 *
 *   H1  graph-catchup --trigger mcp_call --session A --room room-a, after a new BRIEF.md in room-a: the
 *       AGENTS.md fingerprint changes and the run status says hub written.
 *   H2  the same run with --room room-b (room-b is not bound to A, and gets a new BRIEF.md too): AGENTS.md of
 *       room-b is byte for byte untouched.
 *   H3  a second run for room-a: AGENTS.md unchanged (same bytes).
 *   H4  --trigger stop with no --session: no hub step runs (AGENTS.md of room-a untouched, no hub key).
 *
 * Every room is born in an isolated mkdtemp HOME; the child gets HOME, MINDRIAN_ROOMS_HOME and
 * MOS_SESSION_VERIFY_HOME under it. Synthetic text only. No em or en dashes in this file.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const RUNNER = path.join(ROOT, 'scripts', 'graph-catchup.cjs');

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try { fn(); passed += 1; console.log('PASS: ' + name); } catch (e) {
    failed += 1;
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }

const iso = H.mkIsolatedHome('416refresh');
const verifyHome = path.join(iso.home, 'verify');
fs.mkdirSync(verifyHome, { recursive: true });
process.env.MOS_SESSION_VERIFY_HOME = verifyHome;
const a = H.birthFixtureRoom({ iso, slug: 'room-a' });
const b = H.birthFixtureRoom({ iso, slug: 'room-b' });
const roomA = fs.realpathSync(a.roomDir);
const roomB = fs.realpathSync(b.roomDir);
const hub = require(path.join(ROOT, 'lib', 'core', 'room-hub.cjs'));
const binding = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs'));
const sb = require(path.join(ROOT, 'lib', 'core', 'sentinel-block.cjs'));

// No BRIEF.md anywhere, then fresh hub files: a new BRIEF.md must change the guide.
for (const room of [roomA, roomB]) {
  for (const e of fs.readdirSync(room, { withFileTypes: true })) {
    if (e.isDirectory()) { try { fs.unlinkSync(path.join(room, e.name, 'BRIEF.md')); } catch (_e) { /* absent */ } }
  }
  hub.writeHubFiles(room);
}
const bound = binding.addSessionRoom('sess-416-a', 'room-a');

function env() {
  const e = Object.assign({}, iso.env, { MOS_SESSION_VERIFY_HOME: verifyHome });
  for (const k of ['CLAUDE_ACTIVE_ROOM', 'MOS_NO_GRAPH_CATCHUP', 'MOS_GRAPH_CATCHUP_HOLD_MS']) delete e[k];
  return e;
}
function runCatchup(args) {
  const r = spawnSync(process.execPath, [RUNNER, '--cwd', iso.home].concat(args), { env: env(), encoding: 'utf8', timeout: 120000 });
  if (r.status !== 0) throw new Error('graph-catchup exit ' + r.status + ': ' + String(r.stderr).slice(0, 400));
  return r;
}
function agents(room) { return fs.readFileSync(path.join(room, 'AGENTS.md'), 'utf8'); }
function fp(room) { const m = sb.readBlock(agents(room), sb.HUB_GENERATED).match(/fp=([0-9a-f]{64})/); return m ? m[1] : null; }
function status(room) { return JSON.parse(fs.readFileSync(path.join(room, '.mindrian', 'graph-catchup.json'), 'utf8')); }
function writeBrief(room) { fs.writeFileSync(path.join(room, 'strategy', 'BRIEF.md'), '# Brief\n\nSynthetic brief.\n', 'utf8'); }

leg('H0 the session binding of A is effective', () => {
  check(bound && bound.effective === true, 'binding: ' + JSON.stringify(bound));
});

leg('H1 mcp_call for the bound room refreshes the guide after a new BRIEF.md', () => {
  const before = fp(roomA);
  writeBrief(roomA);
  runCatchup(['--session', 'sess-416-a', '--trigger', 'mcp_call', '--room', roomA]);
  check(fp(roomA) !== before, 'fingerprint did not change');
  check(status(roomA).hub === 'written', 'status hub: ' + JSON.stringify(status(roomA).hub));
  check(agents(roomA).includes('| The next move in a nest | suggest_next | <nest>/BRIEF.md |'), 'next move row not refreshed');
});

leg('H2 the same run for a room not bound to the session leaves its guide untouched', () => {
  const before = agents(roomB);
  writeBrief(roomB);
  runCatchup(['--session', 'sess-416-a', '--trigger', 'mcp_call', '--room', roomB]);
  check(agents(roomB) === before, 'room-b AGENTS.md changed');
  check(!('hub' in status(roomB)), 'room-b status has a hub key: ' + JSON.stringify(status(roomB)));
});

leg('H3 a second run for the bound room changes nothing', () => {
  const before = agents(roomA);
  runCatchup(['--session', 'sess-416-a', '--trigger', 'mcp_call', '--room', roomA]);
  check(agents(roomA) === before, 'AGENTS.md changed on the second run');
  check(status(roomA).hub === 'unchanged', 'status hub: ' + JSON.stringify(status(roomA).hub));
});

leg('H4 stop without a session runs no hub step', () => {
  fs.unlinkSync(path.join(roomA, 'strategy', 'BRIEF.md'));
  const before = agents(roomA);
  runCatchup(['--trigger', 'stop', '--room', roomA]);
  check(agents(roomA) === before, 'AGENTS.md changed without a session');
  check(!('hub' in status(roomA)), 'status has a hub key: ' + JSON.stringify(status(roomA)));
});

console.log('test-416-hub-refresh: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
