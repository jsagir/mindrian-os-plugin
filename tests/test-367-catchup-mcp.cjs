#!/usr/bin/env node
'use strict';

/*
 * tests/test-367-catchup-mcp.cjs -- Phase 367 plans 10 (doctor) and 12 (the MCP trigger).
 *
 * Group doctor (plan 367-10, design section 7, AC5 doctor clause, AC6): the five per-room
 * fields of lib/core/doctor/room-graph-integrity-module.cjs (room_files_without_artifact_node,
 * card_ledger_pending, card_ledger_oldest_age_s, catchup_state, catchup_age_s). Group warn
 * (plan 367-10 Task 3, owner choice "New small check (Rec.)"): the graph-catchup-health module.
 * Plan 367-12 adds groups ac2 and ac8mcp.
 *
 * Groups (argv[2]): doctor, warn, all.
 *
 * Canon Part 8: fixture rooms under os.tmpdir() with an isolated HOME and MINDRIAN_ROOMS_HOME
 * (set before any lib module is loaded). No network, no Brain.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync, fork } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const RUNNER = path.join(REPO, 'scripts', 'graph-catchup.cjs');
const LG_PATH = path.join(REPO, 'lib', 'core', 'lazygraph-ops.cjs');
const ROOM_DB_PATH = path.join(REPO, 'lib', 'core', 'room-db.cjs');
const RGI_PATH = path.join(REPO, 'lib', 'core', 'doctor', 'room-graph-integrity-module.cjs');
const GCH_PATH = path.join(REPO, 'lib', 'core', 'doctor', 'graph-catchup-health-module.cjs');
const ROOM_KEY = path.join(REPO, 'lib', 'core', 'room-key.cjs');
const WL_HOLDER = path.join(REPO, 'tests', 'helpers', 'write-lock-holder-354.cjs');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}

const ROOTS = [];
process.on('exit', () => {
  for (const r of ROOTS) { try { fs.rmSync(r, { recursive: true, force: true }); } catch (_e) { /* best effort */ } }
});
function mkTmp(label) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-367-mcp-' + label + '-'));
  ROOTS.push(r);
  return r;
}

const HOME = mkTmp('home');
const ROOMS_HOME = path.join(HOME, 'MindrianRooms');
fs.mkdirSync(path.join(ROOMS_HOME, '.rooms'), { recursive: true });
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS_HOME;
for (const k of ['CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID', 'MOS_NO_GRAPH_CATCHUP', 'MOS_GRAPH_CATCHUP_HOLD_MS']) delete process.env[k];

function env(extra) { return Object.assign({}, process.env, extra || {}); }

function put(room, rel, body) {
  const abs = path.join(room, ...rel.split('/'));
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, body == null ? '# ' + rel + '\n\nbody of ' + rel + '\n' : body);
  return abs;
}

// A fixture room under the rooms home, registered, with a migrated room.db (the schema a born room
// has: room-db.cjs openRoomDb creates it and runs the migrations). The doctor reports
// room_files_without_artifact_node as null on a legacy three-column schema (design 7), so a
// lazygraph-only fixture would not measure it.
async function mkRoom(name, files, opts) {
  const room = path.join(ROOMS_HOME, name);
  fs.mkdirSync(room, { recursive: true });
  fs.writeFileSync(path.join(room, '.room-root'), '');
  for (const rel of (files || [])) put(room, rel);
  if (!opts || opts.db !== false) {
    // tests/ is on the check-substrate allowlist; room-db.cjs openRoomDb creates and migrates (setup only).
    const roomDb = require(ROOM_DB_PATH);
    roomDb.closeRoomDb(roomDb.openRoomDb(room));
    const lg = require(LG_PATH);
    const g = await lg.openGraph(room);
    await lg.closeGraph(g.db || g.conn);
  }
  const regFile = path.join(ROOMS_HOME, '.rooms', 'registry.json');
  let reg = { active: null, rooms: {} };
  try { reg = JSON.parse(fs.readFileSync(regFile, 'utf8')); } catch (_e) { /* new */ }
  reg.rooms[name] = { path: name };
  fs.writeFileSync(regFile, JSON.stringify(reg));
  return room;
}

function runRunner(args, extra) {
  return spawnSync(process.execPath, [RUNNER, ...args], { env: env(extra), encoding: 'utf8', timeout: 60000 });
}

function statusPath(room) { return path.join(room, '.mindrian', 'graph-catchup.json'); }
function readStatus(room) { try { return JSON.parse(fs.readFileSync(statusPath(room), 'utf8')); } catch (_e) { return null; } }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function pollStatus(room, pred, capMs) {
  const end = Date.now() + (capMs || 30000);
  for (;;) {
    const s = readStatus(room);
    if (s && pred(s)) return s;
    if (Date.now() > end) return s;
    await sleep(50);
  }
}

function fleet() {
  delete require.cache[RGI_PATH];
  const mod = require(RGI_PATH);
  return mod.check({ flags: { cascadeRooms: true } });
}
function roomRecord(r, name) { return (r.rooms || []).find((x) => x.room === name) || null; }

function writeSpool(room, name, ageMs) {
  const dir = require(ROOM_KEY).cardSpoolDirFor(room);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const f = path.join(dir, name);
  fs.writeFileSync(f, '{}\n', { mode: 0o600 });
  const t = new Date(Date.now() - ageMs);
  fs.utimesSync(f, t, t);
  return f;
}

// ---------------------------------------------------------------- group doctor

async function groupDoctor() {
  console.log('\n# doctor (AC6a-c, AC5d, P1)');
  delete require.cache[RGI_PATH];
  const mod = require(RGI_PATH);
  check('D0 room-graph-integrity exports measureCatchup', typeof mod.measureCatchup === 'function');
  if (typeof mod.measureCatchup !== 'function') return;

  // AC6a: one unindexed file after a complete run.
  const a = await mkRoom('ac6a', ['problem-definition/one.md', 'problem-definition/two.md']);
  runRunner(['--cwd', a, '--trigger', 'stop']);
  const s0 = readStatus(a);
  let rec = roomRecord(fleet(), 'ac6a');
  check('AC6a after a complete run: 0 files without an Artifact node, catchup_state 0',
    !!rec && rec.room_files_without_artifact_node === 0 && rec.catchup_state === 0 && s0 && s0.state === 'complete',
    JSON.stringify(rec && { f: rec.room_files_without_artifact_node, s: rec.catchup_state }) + ' ' + JSON.stringify(s0 && s0.state));
  put(a, 'problem-definition/three.md');
  rec = roomRecord(fleet(), 'ac6a');
  check('AC6a one unindexed file gives room_files_without_artifact_node 1', !!rec && rec.room_files_without_artifact_node === 1,
    JSON.stringify(rec && rec.room_files_without_artifact_node));
  check('AC6a catchup_age_s is a non-negative integer', !!rec && Number.isInteger(rec.catchup_age_s) && rec.catchup_age_s >= 0,
    JSON.stringify(rec && rec.catchup_age_s));

  // AC6b: a run killed during --hold-ms gives catchup_state 5.
  const b = await mkRoom('ac6b', ['problem-definition/x.md']);
  const child = spawn(process.execPath, [RUNNER, '--cwd', b, '--trigger', 'stop', '--hold-ms', '8000'], { env: env(), stdio: 'ignore' });
  const exited = new Promise((resolve) => child.on('exit', resolve));
  const running = await pollStatus(b, (s) => s.state === 'running', 15000);
  check('AC6b the held run reached running', !!running && running.state === 'running', JSON.stringify(running));
  rec = roomRecord(fleet(), 'ac6b');
  check('AC6b while alive: catchup_state 4', !!rec && rec.catchup_state === 4, JSON.stringify(rec && rec.catchup_state));
  child.kill('SIGKILL');
  await exited;
  rec = roomRecord(fleet(), 'ac6b');
  check('AC6b after SIGKILL: catchup_state 5 (run_pid_dead)', !!rec && rec.catchup_state === 5, JSON.stringify(rec && rec.catchup_state));

  // AC6c: no status file gives null (and no spool folder gives 0 pending, null age).
  const c = await mkRoom('ac6c', ['problem-definition/y.md']);
  rec = roomRecord(fleet(), 'ac6c');
  check('AC6c no status file: catchup_state null, catchup_age_s null',
    !!rec && rec.catchup_state === null && rec.catchup_age_s === null, JSON.stringify(rec && [rec.catchup_state, rec.catchup_age_s]));
  check('AC6c no spool folder: card_ledger_pending 0, card_ledger_oldest_age_s null',
    !!rec && rec.card_ledger_pending === 0 && rec.card_ledger_oldest_age_s === null,
    JSON.stringify(rec && [rec.card_ledger_pending, rec.card_ledger_oldest_age_s]));

  // AC5d: deferred then complete.
  const d = await mkRoom('ac5d', ['problem-definition/n1.md', 'problem-definition/n2.md', 'problem-definition/n3.md']);
  const holder = fork(WL_HOLDER, [d, 'hold', '4000'], { stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  const hExit = new Promise((resolve) => holder.on('exit', resolve));
  const acquired = await new Promise((resolve) => {
    const t = setTimeout(() => resolve(null), 10000);
    holder.on('message', (m) => { if (m && m.acquired) { clearTimeout(t); resolve(m); } });
  });
  check('AC5d the holder holds write.lock', !!acquired && acquired.acquired === true, JSON.stringify(acquired));
  runRunner(['--cwd', d, '--trigger', 'stop']);
  const sd = readStatus(d);
  rec = roomRecord(fleet(), 'ac5d');
  check('AC5d the held run is deferred: catchup_state 2', !!sd && sd.state === 'deferred' && !!rec && rec.catchup_state === 2,
    JSON.stringify(sd && sd.state) + ' ' + JSON.stringify(rec && rec.catchup_state));
  await hExit;
  runRunner(['--cwd', d, '--trigger', 'stop']);
  rec = roomRecord(fleet(), 'ac5d');
  check('AC5d after the release: room_files_without_artifact_node 0, catchup_state 0',
    !!rec && rec.room_files_without_artifact_node === 0 && rec.catchup_state === 0,
    JSON.stringify(rec && [rec.room_files_without_artifact_node, rec.catchup_state]));

  // P1: two spool files 2 h and 30 h old.
  const p = await mkRoom('p1', ['problem-definition/z.md']);
  writeSpool(p, 'toolu_p1a.0.json', 2 * 3600 * 1000);
  writeSpool(p, 'toolu_p1b.0.json', 30 * 3600 * 1000);
  rec = roomRecord(fleet(), 'p1');
  check('P1 card_ledger_pending 2', !!rec && rec.card_ledger_pending === 2, JSON.stringify(rec && rec.card_ledger_pending));
  check('P1 card_ledger_oldest_age_s >= 108000', !!rec && rec.card_ledger_oldest_age_s >= 108000, JSON.stringify(rec && rec.card_ledger_oldest_age_s));

  // The contract stays: status ok, the new fields are not summed, integers or null only.
  const r = fleet();
  check('C1 status stays ok', r.status === 'ok', r.status);
  const NEW = ['room_files_without_artifact_node', 'card_ledger_pending', 'card_ledger_oldest_age_s', 'catchup_state', 'catchup_age_s'];
  check('C1 the new fields are absent from totals', NEW.every((k) => !Object.prototype.hasOwnProperty.call(r.totals || {}, k)
    && !Object.keys(r.totals || {}).some((t) => t.indexOf(k) === 0)));
  check('C1 every new field is an integer or null in every room', (r.rooms || []).every((x) => NEW.every((k) => x[k] === null || Number.isInteger(x[k]))));
}

// ---------------------------------------------------------------- group warn (plan 367-10 Task 3)

async function groupWarn() {
  console.log('\n# warn (W1-W3)');
  if (!fs.existsSync(GCH_PATH)) { check('W0 graph-catchup-health module exists', false); return; }
  const load = () => { delete require.cache[GCH_PATH]; delete require.cache[RGI_PATH]; return require(GCH_PATH); };
  const regFile = path.join(ROOMS_HOME, '.rooms', 'registry.json');
  if (!fs.existsSync(regFile)) fs.writeFileSync(regFile, JSON.stringify({ active: null, rooms: {} }));
  const saved = fs.readFileSync(regFile, 'utf8');
  const only = (name) => {
    const reg = JSON.parse(saved);
    const keep = {}; keep[name] = reg.rooms[name] || { path: name };
    fs.writeFileSync(regFile, JSON.stringify({ active: name, rooms: keep }));
  };
  try {
    // W3 a clean room.
    const clean = await mkRoom('w-clean', ['problem-definition/c.md']);
    runRunner(['--cwd', clean, '--trigger', 'stop']);
    only('w-clean');
    let r = load().check({});
    check('W3 a clean room gives ok', r.status === 'ok', JSON.stringify(r));
    check('W3 the payload holds room names and integers only (no path)', JSON.stringify(r).indexOf(ROOMS_HOME) === -1);

    // W1 a killed run.
    const k = await mkRoom('w-killed', ['problem-definition/k.md']);
    const child = spawn(process.execPath, [RUNNER, '--cwd', k, '--trigger', 'stop', '--hold-ms', '8000'], { env: env(), stdio: 'ignore' });
    const exited = new Promise((resolve) => child.on('exit', resolve));
    await pollStatus(k, (s) => s.state === 'running', 15000);
    child.kill('SIGKILL');
    await exited;
    only('w-killed');
    r = load().check({});
    check('W1 a killed run gives warn', r.status === 'warn', JSON.stringify(r));
    check('W1 the detail is one plain line', typeof r.detail === 'string' && r.detail.indexOf('\n') === -1 && /1 room/.test(r.detail), r.detail);

    // W2 a 30 h spool file.
    const sp = await mkRoom('w-spool', ['problem-definition/s.md']);
    runRunner(['--cwd', sp, '--trigger', 'stop']);
    writeSpool(sp, 'toolu_w2.0.json', 30 * 3600 * 1000);
    only('w-spool');
    r = load().check({});
    check('W2 a 30 h spool file gives warn', r.status === 'warn', JSON.stringify(r));

    // The fleet scope sees both warn rooms.
    fs.writeFileSync(regFile, saved.replace(/"active":[^,}]*/, '"active":null'));
    const reg = JSON.parse(fs.readFileSync(regFile, 'utf8'));
    reg.rooms['w-clean'] = { path: 'w-clean' }; reg.rooms['w-killed'] = { path: 'w-killed' }; reg.rooms['w-spool'] = { path: 'w-spool' };
    fs.writeFileSync(regFile, JSON.stringify(reg));
    r = load().check({ flags: { cascadeRooms: true } });
    check('W1/W2 fleet scope: warn, both counts in the detail', r.status === 'warn' && /1 room/.test(r.detail), r.detail);
  } finally {
    fs.writeFileSync(regFile, saved);
  }
}

// ---------------------------------------------------------------- dispatch

const GROUPS = { doctor: groupDoctor, warn: groupWarn };

async function main() {
  const which = process.argv[2] || 'all';
  const order = which === 'all' ? Object.keys(GROUPS) : [which];
  for (const g of order) {
    if (!GROUPS[g]) { check('unknown group ' + g, false); continue; }
    await GROUPS[g]();
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { console.log('FAIL: harness threw :: ' + (e && e.stack)); process.exit(1); });
