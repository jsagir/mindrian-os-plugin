#!/usr/bin/env node
'use strict';

/*
 * Spike 012 (Phase 367 S1): the Linux local leg.
 *
 *   node .planning/spikes/012-detached-runner-survival/local-leg.cjs
 *
 * For each mode (runner, stand_in): start probe-server.cjs as a child with
 * stdio pipes, send initialize and tools/call s1_spawn, read the reply, kill
 * the server with SIGKILL at once (the request has ended and the parent is
 * gone), wait 8 s, and read the status file. Pass when the final state is
 * complete and the status file still said running when the server died.
 *
 * Runner mode: S1_PLUGIN_ROOT = this repo root; the fixture room is born first
 * through lib/core/navigation/room-birth.cjs by a temp script written outside
 * the kit folder (under the temp HOME). Stand-in mode: S1_PLUGIN_ROOT unset.
 *
 * Every run uses a temp HOME and MINDRIAN_ROOMS_HOME under the OS temp folder.
 * The real HOME is not written. Temp folders are left in place for inspection.
 * Output: one JSON document {spike, leg, host, events[]} on stdout; events are
 * {ts, label, status, ms, ...}. This script writes no results.json (Task 3 of
 * plan 367-07 records the events). Exit 0 when every check passes.
 * No network, no Brain (Canon Part 8).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const KIT = __dirname;
const REPO = path.resolve(KIT, '..', '..', '..');
const SERVER = path.join(KIT, 'probe-server.cjs');
const WAIT_MS = 8000;

const events = [];
function ev(label, status, t0, extra) {
  events.push(Object.assign({ ts: new Date().toISOString(), label: label, status: status, ms: Date.now() - t0 }, extra || {}));
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_e) { return null; } }
function alive(pid) { try { process.kill(pid, 0); return true; } catch (_e) { return false; } }

function tempEnv(home, extra) {
  const e = Object.assign({}, process.env);
  for (const k of ['CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MOS_NO_GRAPH_CATCHUP', 'MOS_GRAPH_CATCHUP_HOLD_MS', 'S1_PLUGIN_ROOT']) delete e[k];
  e.HOME = home;
  e.USERPROFILE = home;
  e.MINDRIAN_ROOMS_HOME = path.join(home, 'MindrianRooms');
  return Object.assign(e, extra || {});
}

// Birth a fixture room through room-birth.cjs from a temp script outside the kit folder.
function birthFixtureRoom(home) {
  const roomsHome = path.join(home, 'MindrianRooms');
  fs.mkdirSync(path.join(roomsHome, '.rooms'), { recursive: true });
  const roomDir = path.join(roomsHome, 's1-fixture-room');
  const script = path.join(home, 'birth-s1-fixture.cjs');
  fs.writeFileSync(script, [
    "'use strict';",
    'const { birthRoom } = require(' + JSON.stringify(path.join(REPO, 'lib', 'core', 'navigation', 'room-birth.cjs')) + ');',
    'const r = birthRoom({ slug: "s1-fixture-room", roomDir: ' + JSON.stringify(roomDir) + ', sessionId: "s-367-s1", ventureText: "Spike S1 fixture venture", approvedBy: "spike-012-local-leg", vname: "s1-fixture-room", vstage: "Pre-Opportunity" });',
    'process.stdout.write("\\n" + JSON.stringify({ ok: r && r.ok, reason: r && r.reason || null }) + "\\n");',
  ].join('\n') + '\n');
  const r = spawnSync(process.execPath, ['-e', 'require(' + JSON.stringify(script) + ')'], { env: tempEnv(home), encoding: 'utf8', timeout: 60000 });
  let out = null;
  // room-birth.cjs prints its own log lines on stdout; the result is the last line.
  const lines = String(r.stdout || '').split('\n').filter((l) => l.trim().startsWith('{'));
  try { out = JSON.parse(lines[lines.length - 1]); } catch (_e) { out = null; }
  return {
    roomDir: roomDir,
    ok: !!(out && out.ok) && fs.existsSync(path.join(roomDir, '.room-root')) && fs.existsSync(path.join(roomDir, '.mindrian', 'room.db')),
    detail: out ? out : { exit: r.status, stderr: String(r.stderr || '').slice(0, 300) },
  };
}

// Start the probe, call s1_spawn, SIGKILL the probe at once, wait, read the status file.
function runOnce(mode, home, room) {
  return new Promise((resolve) => {
    const extra = mode === 'runner' ? { S1_PLUGIN_ROOT: REPO } : {};
    const srv = spawn(process.execPath, [SERVER], { env: tempEnv(home, extra), stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = '';
    let done = false;
    const timer = setTimeout(() => { if (!done) { done = true; try { srv.kill('SIGKILL'); } catch (_e) { /* ignore */ } resolve({ error: 'no s1_spawn reply within 10 s' }); } }, 10000);
    srv.stdout.on('data', (d) => {
      buf += d;
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
        let msg; try { msg = JSON.parse(line); } catch (_e) { continue; }
        if (msg.id === 2 && !done) {
          done = true;
          clearTimeout(timer);
          const killedAt = Date.now();
          srv.kill('SIGKILL'); // the request has ended; the parent is gone
          let reply = null;
          try { reply = JSON.parse(msg.result.content[0].text); } catch (_e) { reply = null; }
          resolve({ reply: reply, killedAt: killedAt, serverPid: srv.pid });
        }
      }
    });
    const args = mode === 'runner' ? { room: room } : {};
    srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'local-leg', version: '0' } } }) + '\n');
    srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 's1_spawn', arguments: args } }) + '\n');
  });
}

async function leg(mode, home, room) {
  const t0 = Date.now();
  const r = await runOnce(mode, home, room);
  if (r.error || !r.reply) {
    ev('local_' + mode + '_spawn_reply', 'fail', t0, { error: r.error || 'unreadable reply' });
    return;
  }
  ev('local_' + mode + '_spawn_reply', r.reply.mode === mode ? 'pass' : 'fail', t0, { mode: r.reply.mode, child_pid: r.reply.pid, server_pid: r.serverPid, why_stand_in: r.reply.why_stand_in || null });
  await sleep(150);
  const atKill = readJson(r.reply.status_file);
  const childAliveAfterKill = alive(r.reply.pid);
  const t1 = Date.now();
  await sleep(WAIT_MS);
  const final = readJson(r.reply.status_file);
  const startedMs = final && final.started_at ? Date.parse(final.started_at) : NaN;
  const lastMs = final && final.last_run_at ? Date.parse(final.last_run_at) : NaN;
  const ok = !!final && final.state === 'complete'
    && !!atKill && atKill.state === 'running'
    && childAliveAfterKill
    && Number.isFinite(lastMs) && lastMs > r.killedAt;
  ev('local_' + mode + '_survives_server_sigkill', ok ? 'pass' : 'fail', t1, {
    state_at_kill_plus_150ms: atKill ? atKill.state : 'absent',
    child_alive_after_kill: childAliveAfterKill,
    final_state: final ? final.state : 'absent',
    final_reason: final && final.reason !== undefined ? final.reason : null,
    hold_observed_ms: Number.isFinite(lastMs) && Number.isFinite(startedMs) ? lastMs - startedMs : null,
    last_run_after_kill_ms: Number.isFinite(lastMs) ? lastMs - r.killedAt : null,
    status_file: r.reply.status_file.replace(home, '<temp HOME>'),
  });
}

(async () => {
  const tmpRoot = fs.realpathSync(os.tmpdir());

  // Runner mode: the real scripts/graph-catchup.cjs on a fixture room.
  const homeR = fs.mkdtempSync(path.join(tmpRoot, 's1-home-runner-'));
  let t0 = Date.now();
  const born = birthFixtureRoom(homeR);
  ev('local_runner_fixture_room_birth', born.ok ? 'pass' : 'fail', t0, { detail: born.detail });
  if (born.ok) await leg('runner', homeR, born.roomDir);

  // Stand-in mode: S1_PLUGIN_ROOT unset.
  const homeS = fs.mkdtempSync(path.join(tmpRoot, 's1-home-standin-'));
  await leg('stand_in', homeS, null);

  const doc = {
    spike: '012',
    leg: 'local',
    host: { platform: process.platform, release: os.release(), node: process.version },
    temp_homes: [homeR, homeS],
    events: events,
  };
  process.stdout.write(JSON.stringify(doc, null, 2) + '\n');
  process.exit(events.length > 0 && events.every((e) => e.status === 'pass') ? 0 : 1);
})();
