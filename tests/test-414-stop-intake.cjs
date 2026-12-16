#!/usr/bin/env node
'use strict';
/*
 * Phase 414 plan 02: Stop intake on both flag values (T3, design 3.1) and the
 * on-stop clock and session-id legs (D3, design 3.2).
 *
 *   I-cli, I-off  one room Stop writes the 2 user and 2 assistant fragments of
 *                 the transcript into room.db; a second Stop with no new turns
 *                 writes none; a Stop of a second session (new pointer, new
 *                 transcript) writes the turns of its own transcript. I-cli sets
 *                 MINDRIAN_MCP_FIRST=cli, I-off deletes it.
 *   R-cli, R-off  no process with the sandbox path is alive after the runs.
 *   K1            .context/.session-baseline line 1 equals the session id.
 *   K2            session-close.log gains one `on-stop-phase88 elapsed_ms=<n>`
 *                 line per room Stop.
 *   K3            on-stop holds 3 fewer `node -e` lines than the BASE_414 body
 *                 outside the flag branch.
 *   K4            KAIROS_SID="$HOOK_SESSION" and no node Date.now clock call.
 *   F0            on-stop holds no MINDRIAN_MCP_FIRST and no flag-branch marker.
 *
 * Fixture rooms only (Canon Part 8): HOME and the rooms home are temp folders,
 * the Brain URL is an unreachable loopback port. Output: "PASS <ID>: <text>"
 * or "FAIL <ID>: <text> -- <why>"; exit 1 on any FAIL. Hyphens only.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const ON_STOP = path.join(REPO, 'scripts', 'on-stop');
const LIFECYCLE = path.join(REPO, 'scripts', 'memory-lifecycle.cjs');
const WEIGHT_BEFORE = path.join(REPO, 'tests', 'fixtures', '414', 'weight-before.json');
const SID = 'sess-414-02-intake';
const SID2 = 'sess-414-02-second';
const SLUG = 'room-414-02';

let passed = 0;
let failed = 0;
function leg(id, text, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS ' + id + ': ' + text);
  } catch (e) {
    failed += 1;
    const msg = e && e.message ? e.message.split('\n')[0] : String(e);
    console.log('FAIL ' + id + ': ' + text + ' -- ' + msg);
  }
}

const roots = [];

function sandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'si414-'));
  roots.push(root);
  const home = path.join(root, 'home');
  const roomsHome = path.join(root, 'rooms');
  const room = path.join(roomsHome, SLUG);
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(path.join(room, '.context'), { recursive: true });
  fs.mkdirSync(path.join(room, 'problem-definition'), { recursive: true });
  fs.writeFileSync(path.join(room, '.room-root'), '');
  fs.writeFileSync(path.join(room, 'STATE.md'), '# State\nStage: Discovery\n');
  fs.writeFileSync(path.join(room, 'ROOM.md'), '# Room 414-02\n');
  fs.mkdirSync(path.join(roomsHome, '.rooms', 'sessions'), { recursive: true });
  fs.writeFileSync(path.join(roomsHome, '.rooms', 'registry.json'),
    JSON.stringify({ active: SLUG, rooms: { [SLUG]: { path: SLUG } } }, null, 2));
  fs.writeFileSync(path.join(roomsHome, '.rooms', 'sessions', SID + '.json'),
    JSON.stringify({ bound: [SLUG], primary: SLUG, sticky: false, updated: new Date().toISOString() }));
  const transcript = path.join(root, 'transcript.jsonl');
  writeTranscript(transcript, [['user', 'Where should the pilot start?'], ['assistant', 'Start with the smallest test.'],
    ['user', 'Which test is smallest?'], ['assistant', 'The one with one customer.']]);
  return { root, home, roomsHome, room, transcript };
}

function writeTranscript(file, turns) {
  fs.writeFileSync(file, turns.map(([type, text]) => JSON.stringify(type === 'user'
    ? { type, message: { content: text } }
    : { type, message: { content: [{ type: 'text', text }] } })).join('\n') + '\n');
}

function childEnv(sb, flag) {
  const env = Object.assign({}, process.env);
  for (const k of ['MINDRIAN_TRANSCRIPT_PATH', 'MINDRIAN_ROOMS_ROOT', 'TYPESAFE_API_KEY', 'MINDRIAN_BRAIN_KEY']) delete env[k];
  env.HOME = sb.home;
  env.USERPROFILE = sb.home;
  env.MINDRIAN_ROOMS_HOME = sb.roomsHome;
  env.CLAUDE_PLUGIN_ROOT = REPO;
  env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
  env.MINDRIAN_DERIVE_SKIP = '1';
  if (flag) env.MINDRIAN_MCP_FIRST = flag; else delete env.MINDRIAN_MCP_FIRST;
  return env;
}

function sessionStart(sb) {
  const r = spawnSync(process.execPath, [LIFECYCLE, 'session-start', sb.room],
    { cwd: sb.room, env: childEnv(sb, ''), encoding: 'utf8', timeout: 20000 });
  assert.equal(r.status, 0, 'session-start exit ' + r.status + ' ' + (r.stderr || '').slice(0, 200));
  const p = path.join(sb.room, '.mindrian', 'current-session.json');
  const raw = fs.readFileSync(p, 'utf8');
  return { pointerPath: p, pointerRaw: raw, id: JSON.parse(raw).id };
}

function runStop(sb, flag, sid, transcript) {
  const payload = { session_id: sid || SID, transcript_path: transcript || sb.transcript, cwd: sb.room,
    hook_event_name: 'Stop', stop_hook_active: false };
  return spawnSync('bash', [ON_STOP], { cwd: sb.room, env: childEnv(sb, flag),
    input: JSON.stringify(payload), encoding: 'utf8', timeout: 90000 });
}

function convo(sb, sessionId) {
  const roomDb = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
  const db = roomDb.openRoomDb(sb.room);
  try {
    return db.prepare("SELECT content FROM fragments WHERE session_id = ? AND role IN ('user','assistant') ORDER BY rowid").all(sessionId).map((r) => String(r.content));
  } finally {
    try { roomDb.closeRoomDb({ db }); } catch (_e) { /* ignore */ }
  }
}
function countConvo(sb, sessionId) { return convo(sb, sessionId).length; }

function sleep(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

// Pids whose command line or environment holds the sandbox root.
function sandboxPids(root) {
  const out = [];
  let names = [];
  try { names = fs.readdirSync('/proc'); } catch (_e) { return out; }
  for (const n of names) {
    if (!/^\d+$/.test(n)) continue;
    const pid = Number(n);
    if (pid === process.pid) continue;
    let t = '';
    try { t = fs.readFileSync('/proc/' + n + '/cmdline', 'utf8') + fs.readFileSync('/proc/' + n + '/environ', 'utf8'); } catch (_e) { continue; }
    if (t.includes(root)) out.push(pid);
  }
  return out;
}

// Kill the sandbox daemon (pidfile), then every process with the sandbox path.
function reap(sb) {
  const pf = path.join(sb.roomsHome, '.rooms', 'daemon', 'mcp-daemon.json');
  try { const rec = JSON.parse(fs.readFileSync(pf, 'utf8')); if (Number.isInteger(rec.pid)) process.kill(rec.pid, 'SIGKILL'); } catch (_e) { /* no daemon */ }
  for (let i = 0; i < 3; i += 1) {
    for (const pid of sandboxPids(sb.root)) { try { process.kill(pid, 'SIGKILL'); } catch (_e) { /* gone */ } }
    sleep(200);
  }
  return sandboxPids(sb.root);
}

function phase88Lines(sb) {
  try {
    return fs.readFileSync(path.join(sb.room, '.mindrian', 'session-close.log'), 'utf8')
      .split('\n').filter((l) => /on-stop-phase88 elapsed_ms=/.test(l));
  } catch (_e) { return []; }
}

const results = {};

// Session 1: 2 Stops on one transcript. Session 2: a new pointer and a new
// transcript while any daemon of session 1 still runs (design 3.1: a daemon
// keeps the transcript path of the Stop that woke it).
function intakeLeg(id, flag) {
  const sb = sandbox();
  const res = { sb, runs: 0, leftover: null, baseline1: null };
  results[id] = res;
  leg(id, 'flag ' + (flag || 'unset') + ': each room Stop ingests the new turns of its own transcript; a Stop with no new turns ingests none', function () {
    try {
      const s = sessionStart(sb);
      assert.equal(countConvo(sb, s.id), 0, 'fragments before Stop');
      const r1 = runStop(sb, flag);
      res.runs += 1;
      res.out1 = (r1.stdout || '').trim().slice(0, 300);
      assert.equal(r1.status, 0, 'first Stop exit ' + r1.status);
      const after1 = countConvo(sb, s.id);
      assert.equal(after1, 4, 'session 1 fragments after first Stop: ' + after1 + ' (stdout ' + res.out1 + ')');
      if (!fs.existsSync(s.pointerPath)) fs.writeFileSync(s.pointerPath, s.pointerRaw);
      const r2 = runStop(sb, flag);
      res.runs += 1;
      assert.equal(r2.status, 0, 'second Stop exit ' + r2.status);
      assert.equal(countConvo(sb, s.id), 4, 'session 1 fragments after second Stop');
      try { res.baseline1 = fs.readFileSync(path.join(sb.room, '.context', '.session-baseline'), 'utf8').split('\n')[0]; } catch (_e) { res.baseline1 = null; }
      const s2 = sessionStart(sb);
      const t2 = path.join(sb.root, 'transcript-2.jsonl');
      const turns2 = [['user', 'Second session question one.'], ['assistant', 'Second session answer one.'],
        ['user', 'Second session question two.'], ['assistant', 'Second session answer two.']];
      writeTranscript(t2, turns2);
      const r3 = runStop(sb, flag, SID2, t2);
      res.runs += 1;
      res.out3 = (r3.stdout || '').trim().slice(0, 300);
      assert.equal(r3.status, 0, 'session 2 Stop exit ' + r3.status);
      const got = convo(sb, s2.id);
      assert.deepEqual(got, turns2.map((t) => t[1]), 'session 2 fragments ' + JSON.stringify(got) + ' (stdout ' + res.out3 + ')');
    } finally {
      res.leftover = reap(sb);
    }
  });
  leg(id.replace(/^I/, 'R'), 'flag ' + (flag || 'unset') + ': no process with the sandbox path is alive after the runs', function () {
    assert.deepEqual(res.leftover, [], 'live pids ' + JSON.stringify(res.leftover));
  });
}

intakeLeg('I-cli', 'cli');
intakeLeg('I-off', '');

leg('K1', 'after I-off, .context/.session-baseline line 1 equals the session id of each session', function () {
  const r = results['I-off'];
  assert.equal(r.baseline1, SID, 'after session 1');
  const t = fs.readFileSync(path.join(r.sb.room, '.context', '.session-baseline'), 'utf8');
  assert.equal(t.split('\n')[0], SID2, 'after session 2');
});

leg('K2', 'after I-off, session-close.log holds one on-stop-phase88 elapsed_ms=<n> line per room Stop', function () {
  const r = results['I-off'];
  const lines = phase88Lines(r.sb);
  assert.equal(lines.length, r.runs, 'lines ' + lines.length + ' runs ' + r.runs);
  for (const l of lines) assert.ok(/on-stop-phase88 elapsed_ms=[0-9]+$/.test(l), 'bad line: ' + l);
});

function nodeELines(text) { return text.split('\n').filter((l) => l.includes('node -e')).length; }

leg('K3', 'on-stop holds 3 fewer node -e lines than the BASE_414 body outside the flag branch', function () {
  const base = JSON.parse(fs.readFileSync(WEIGHT_BEFORE, 'utf8')).base_commit;
  assert.ok(/^[0-9a-f]{40}$/.test(base), 'no base_commit');
  const g = spawnSync('git', ['show', base + ':scripts/on-stop'], { cwd: REPO, encoding: 'utf8' });
  assert.equal(g.status, 0, 'git show failed: ' + (g.stderr || '').trim());
  const a = g.stdout.indexOf('# BEGIN-MCP-FIRST-STOP-THIN-ADAPTER');
  const b = g.stdout.indexOf('# END-MCP-FIRST-STOP-THIN-ADAPTER');
  assert.ok(a !== -1 && b > a, 'base markers missing');
  const baseLegacy = nodeELines(g.stdout.slice(0, a) + g.stdout.slice(b));
  const now = nodeELines(fs.readFileSync(ON_STOP, 'utf8'));
  assert.equal(now, baseLegacy - 3, 'now ' + now + ', base outside the flag branch ' + baseLegacy);
});

leg('K4', 'KAIROS_SID="$HOOK_SESSION" is set and no node Date.now clock call remains', function () {
  const src = fs.readFileSync(ON_STOP, 'utf8');
  assert.ok(/^\s*KAIROS_SID="\$HOOK_SESSION"\s*$/m.test(src), 'no KAIROS_SID="$HOOK_SESSION" line');
  assert.ok(!src.includes('node -e "process.stdout.write(String(Date.now()))"'), 'node Date.now clock call remains');
});

leg('F0', 'on-stop holds no MINDRIAN_MCP_FIRST and no BEGIN-MCP-FIRST-STOP-THIN-ADAPTER', function () {
  const src = fs.readFileSync(ON_STOP, 'utf8');
  assert.ok(!src.includes('MINDRIAN_MCP_FIRST'), 'MINDRIAN_MCP_FIRST present');
  assert.ok(!src.includes('BEGIN-MCP-FIRST-STOP-THIN-ADAPTER'), 'flag-branch marker present');
});

for (const r of roots) { try { fs.rmSync(r, { recursive: true, force: true }); } catch (_e) { /* best-effort */ } }

console.log('test-414-stop-intake: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
