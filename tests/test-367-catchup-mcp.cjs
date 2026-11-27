#!/usr/bin/env node
'use strict';

/*
 * tests/test-367-catchup-mcp.cjs -- Phase 367 plans 10 (doctor) and 12 (the MCP trigger).
 *
 * Group doctor (plan 367-10, design section 7, AC5 doctor clause, AC6): the five per-room
 * fields of lib/core/doctor/room-graph-integrity-module.cjs (room_files_without_artifact_node,
 * card_ledger_pending, card_ledger_oldest_age_s, catchup_state, catchup_age_s). Group warn
 * (plan 367-10 Task 3, owner choice "New small check (Rec.)"): the graph-catchup-health module.
 * Plan 367-12 adds groups ac2 (AC2) and ac8mcp (the MCP legs of AC8): the governed-call wrapper of
 * lib/mcp/graph-catchup-spawn.cjs on the in-process harness (tests/test-36925-an01.cjs seam) and on the
 * real stdio server (scripts/mindrian-mcp-server.cjs through bin/mindrian-mcp-server.cjs).
 *
 * Groups (argv[2]): doctor, warn, ac2, ac8mcp, all.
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

// ---------------------------------------------------------------- plan 367-12 helpers

const SPAWN_MOD = path.join(REPO, 'lib', 'mcp', 'graph-catchup-spawn.cjs');
const SERVER_ENTRY = path.join(REPO, 'bin', 'mindrian-mcp-server.cjs'); // forwards to scripts/mindrian-mcp-server.cjs
const CA_PATH = path.join(REPO, 'lib', 'core', 'content-artifacts.cjs');

function bornRoom(slug) {
  const roomDir = path.join(ROOMS_HOME, slug);
  const b = require(path.join(REPO, 'lib', 'core', 'navigation', 'room-birth.cjs')).birthRoom({
    slug, roomDir, sessionId: 'birth-' + slug, ventureText: 'Fixture venture ' + slug, jtbd: '',
    approvedBy: 'test-367-12', canonicalRole: 'founder', vname: slug, vstage: 'Pre-Opportunity',
  });
  return Object.assign({ roomDir }, b);
}
async function graphArtifactIds(room) {
  const lg = require(LG_PATH);
  const { db } = await lg.openGraph(room, { mustExist: true });
  try { return db.prepare("SELECT id FROM nodes WHERE type = 'Artifact'").all().map((r) => r.id); }
  finally { await lg.closeGraph(db); }
}
function listedIdFor(room, needle) {
  const files = require(CA_PATH).listContentArtifacts(room).files;
  const f = files.find((x) => String(x.id).indexOf(needle) !== -1);
  return f ? f.id : null;
}
function parseTool(res) {
  const text = res && res.content && res.content[0] && res.content[0].text;
  if (!text) return null;
  const marker = text.indexOf('\n\n## Suggested Next');
  try { return JSON.parse(marker === -1 ? text : text.slice(0, marker)); } catch (_e) { return null; }
}
function makeFakeServer() {
  const tools = {};
  return {
    tools,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, _config, handler) { tools[name] = handler; return { name }; },
    server: { getClientVersion() { return { name: 'claude-code', version: '2.1.0' }; }, getClientCapabilities() { return {}; } },
  };
}
// One in-process harness: the wrapper is installed BEFORE registerRouterTools (the server order of design 5.3).
function inProcessServer(opts) {
  const mod = require(SPAWN_MOD);
  const fake = makeFakeServer();
  const ghost = path.join(HOME, 'no-such-boot-room');
  mod.installCatchupWrapper(fake, Object.assign({ roomDir: ghost, surface: 'cli' }, opts || {}));
  require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs')).registerRouterTools(fake, ghost, REPO, { compact: '' }, 'cli');
  return { mod, fake };
}

// ---------------------------------------------------------------- group ac2 (AC2)

async function groupAc2() {
  console.log('\n# ac2 (AC2: the MCP trigger catches the room up, no reminder)');
  let mod = null;
  try { mod = require(SPAWN_MOD); } catch (_e) { mod = null; }
  check('AC2-0 lib/mcp/graph-catchup-spawn.cjs loads', !!mod && typeof mod.installCatchupWrapper === 'function');
  if (!mod) return;
  mod._internal.reset();

  // Session-less leg first (Cowork flag-OFF): no process key exists yet in this process, so the write
  // lands in the registry active room and the wrapper follows it there.
  const sl = bornRoom('ac2-sessionless');
  const h1 = inProcessServer();
  put(sl.roomDir, 'market-analysis/ac2-sl-child.md', '# child\n\nwritten by another process\n');
  const tSl = Date.now();
  const w0 = parseTool(await h1.fake.tools.artifact_file({ section: 'problem-definition', filename: 'ac2-sl', content: '# sl\n\nsession-less write\n' }, {}));
  check('AC2c session-less artifact_file lands in the registry active room', !!w0 && w0.ok === true, JSON.stringify(w0).slice(0, 300));
  const s0 = await pollStatus(sl.roomDir, (x) => x.state !== 'running' && Date.parse(x.started_at) >= tSl, 30000);
  const slId = listedIdFor(sl.roomDir, 'ac2-sl-child');
  check('AC2c the session-less call spawned a run for the registry room (status after the call)',
    !!s0 && s0.state !== 'running' && Date.parse(s0.started_at) >= tSl, JSON.stringify(s0));
  const slIds = await graphArtifactIds(sl.roomDir);
  check('AC2c the file another process wrote is an Artifact node', !!slId && slIds.indexOf(slId) !== -1, JSON.stringify({ slId, n: slIds.length }));

  // Bound leg: a stdio process key (Desktop), room_bind, 2 x artifact_file, one file by another process,
  // then context_assemble; the trailing run after the debounce window catches all 3 up.
  const b = bornRoom('ac2-bound');
  const last = bornRoom('ac2-last'); // born now so the registry active room is not ac2-bound
  require(path.join(REPO, 'lib', 'core', 'session-binding.cjs')).registerStdioProcessSession();
  mod._internal.reset();
  const h2 = inProcessServer();
  const bind = parseTool(await h2.fake.tools.room_bind({ room: 'ac2-bound' }, {}));
  check('AC2a room_bind under the stdio process key is effective', !!bind && bind.ok === true && bind.effective === true, JSON.stringify(bind).slice(0, 300));
  const a1 = parseTool(await h2.fake.tools.artifact_file({ section: 'problem-definition', filename: 'ac2-one', content: '# one\n\nfirst\n' }, {}));
  const a2 = parseTool(await h2.fake.tools.artifact_file({ section: 'solution-design', filename: 'ac2-two', content: '# two\n\nsecond\n' }, {}));
  check('AC2a both artifact_file calls succeed', !!a1 && a1.ok === true && !!a2 && a2.ok === true, JSON.stringify([a1 && a1.reason, a2 && a2.reason]));
  spawnSync(process.execPath, ['-e', "const fs=require('fs');const p=process.argv[1];fs.mkdirSync(require('path').dirname(p),{recursive:true});fs.writeFileSync(p,'# three\\n\\nwritten by another process\\n')",
    path.join(b.roomDir, 'market-analysis', 'ac2-three.md')], { encoding: 'utf8' });
  const tCtx = Date.now();
  await h2.fake.tools.context_assemble({}, {});
  await sleep(11000);
  const s1 = await pollStatus(b.roomDir, (x) => x.state !== 'running' && Date.parse(x.started_at) >= tCtx, 30000);
  check('AC2a a trailing run started after context_assemble and finished', !!s1 && s1.state !== 'running' && Date.parse(s1.started_at) >= tCtx, JSON.stringify(s1));
  const ids1 = await graphArtifactIds(b.roomDir);
  const want1 = ['ac2-one', 'ac2-two', 'ac2-three'].map((n) => listedIdFor(b.roomDir, n));
  check('AC2a all 3 Artifact ids exist (2 filed, 1 written by another process)', want1.every((id) => !!id && ids1.indexOf(id) !== -1), JSON.stringify({ want1, have: ids1.length }));

  // Last-call leg: artifact_file is the LAST call; its trailing run still comes.
  put(last.roomDir, 'market-analysis/ac2-last-child.md', '# lc\n\nchild before the last call\n');
  const bind2 = parseTool(await h2.fake.tools.room_bind({ room: 'ac2-last' }, {}));
  check('AC2b room_bind ac2-last is effective', !!bind2 && bind2.ok === true, JSON.stringify(bind2).slice(0, 200));
  const tLast = Date.now();
  const a3 = parseTool(await h2.fake.tools.artifact_file({ section: 'problem-definition', filename: 'ac2-last-file', content: '# last\n\nthe last call\n' }, {}));
  check('AC2b the last artifact_file succeeds', !!a3 && a3.ok === true, JSON.stringify(a3 && a3.reason));
  await sleep(11000);
  const s2 = await pollStatus(last.roomDir, (x) => x.state !== 'running' && Date.parse(x.started_at) >= tLast, 30000);
  check('AC2b a run started after the last call and finished', !!s2 && s2.state !== 'running' && Date.parse(s2.started_at) >= tLast, JSON.stringify(s2));
  const ids2 = await graphArtifactIds(last.roomDir);
  const lastId = listedIdFor(last.roomDir, 'ac2-last-file');
  const childId = listedIdFor(last.roomDir, 'ac2-last-child');
  check('AC2b the last call id (and the child file) exist after 11 s', !!lastId && ids2.indexOf(lastId) !== -1 && !!childId && ids2.indexOf(childId) !== -1, JSON.stringify({ lastId, childId }));
  mod._internal.reset();
}

// ---------------------------------------------------------------- group ac8mcp (AC8 MCP legs)

// A small stdio driver that keeps the server alive while the test watches the status file.
function startStdioServer(extraEnv) {
  const e = Object.assign({}, process.env, {
    HOME, USERPROFILE: HOME, MINDRIAN_ROOMS_HOME: ROOMS_HOME, MINDRIAN_TRANSPORT: 'stdio',
    MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9',
  }, extraEnv || {});
  for (const k of ['MINDRIAN_BRAIN_KEY', 'MINDRIAN_MCP_FIRST', 'MINDRIAN_MCP_DAEMON', 'CLAUDE_CODE_SESSION_ID', 'MOS_NO_GRAPH_CATCHUP']) delete e[k];
  const child = spawn(process.execPath, [SERVER_ENTRY], { cwd: HOME, env: e, stdio: ['pipe', 'pipe', 'pipe'] });
  const frames = [];
  const bad = [];
  const waiters = new Map();
  let buf = '';
  child.stdout.on('data', (c) => {
    buf += c.toString('utf8');
    let i;
    while ((i = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1);
      if (!line.trim()) continue;
      let j = null;
      try { j = JSON.parse(line); } catch (_e) { bad.push(line); continue; }
      if (!j || j.jsonrpc !== '2.0') { bad.push(line); continue; }
      frames.push(j);
      if (j.id !== undefined && waiters.has(j.id)) { waiters.get(j.id)(j); waiters.delete(j.id); }
    }
  });
  child.stderr.on('data', () => {});
  let nextId = 1;
  function request(method, params, timeoutMs) {
    const id = nextId++;
    return new Promise((resolve) => {
      const t = setTimeout(() => { waiters.delete(id); resolve(null); }, timeoutMs || 30000);
      waiters.set(id, (j) => { clearTimeout(t); resolve(j); });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params: params || {} }) + '\n');
    });
  }
  function notify(method) { child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method }) + '\n'); }
  return { child, frames, bad, request, notify, tail: () => buf };
}

async function groupAc8mcp() {
  console.log('\n# ac8mcp (AC8 MCP legs)');
  let mod = null;
  try { mod = require(SPAWN_MOD); } catch (_e) { mod = null; }
  check('AC8-0 lib/mcp/graph-catchup-spawn.cjs loads', !!mod && typeof mod.installCatchupWrapper === 'function');
  if (!mod) return;
  const serverSrc = fs.readFileSync(path.join(REPO, 'scripts', 'mindrian-mcp-server.cjs'), 'utf8');
  check('AC8-0 the server installs the wrapper and flushes at teardown',
    /installCatchupWrapper\(s,/.test(serverSrc) && /flushPending\(\)/.test(serverSrc));

  // (1) + (2): the real stdio server, the runner held 5 s.
  const r8 = bornRoom('ac8-held');
  const srv = startStdioServer({ MOS_GRAPH_CATCHUP_HOLD_MS: '5000' });
  try {
    const init = await srv.request('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'claude-code', version: '2.1.0' } });
    check('AC8 (1) the stdio server answers initialize', !!init && !!init.result, JSON.stringify(init).slice(0, 200));
    srv.notify('notifications/initialized');
    const tBind = Date.now();
    const bindRes = await srv.request('tools/call', { name: 'room_bind', arguments: { room: 'ac8-held' } });
    const tReply = Date.now();
    const bindBody = bindRes && bindRes.result ? parseTool(bindRes.result) : null;
    check('AC8 (1) room_bind (governed) answers', !!bindBody && bindBody.ok === true, JSON.stringify(bindRes).slice(0, 300));
    const sRun = await pollStatus(r8.roomDir, (x) => x.state === 'running' && Date.parse(x.started_at) >= tBind - 50, 4000);
    check('AC8 (1) the tool returned before the runner ended (status running after the reply)',
      !!sRun && sRun.state === 'running' && Date.now() - tReply < 5000, JSON.stringify(sRun));
    const sDone = await pollStatus(r8.roomDir, (x) => x.state !== 'running', 30000);
    check('AC8 (1) the held run then ends', !!sDone && sDone.state !== 'running', JSON.stringify(sDone));
    const ping = await srv.request('tools/call', { name: 'contract_version', arguments: {} });
    check('AC8 (2) the server still answers after the runner ended', !!ping && !!ping.result);
    check('AC8 (2) every stdout frame parses as JSON-RPC (no runner byte)', srv.bad.length === 0 && srv.tail().trim() === '',
      JSON.stringify(srv.bad.slice(0, 3)));
    // Teardown flush: a governed call inside the debounce window leaves a pending run; stdin EOF runs
    // exitAfterTeardown, whose flushPending starts it before the server exits.
    const tPend = Date.now();
    await srv.request('tools/call', { name: 'context_assemble', arguments: {} });
    await sleep(300);
    srv.child.stdin.end();
    const sFlush = await pollStatus(r8.roomDir, (x) => Date.parse(x.started_at) >= tPend, 8000);
    check('AC8 (flush) stdin EOF starts the pending trailing run before the server exits', !!sFlush && Date.parse(sFlush.started_at) >= tPend, JSON.stringify(sFlush));
    await pollStatus(r8.roomDir, (x) => x.state !== 'running', 30000);
  } finally {
    try { process.kill(srv.child.pid, 'SIGKILL'); } catch (_e) { /* gone */ }
  }

  // (3) the wire snapshots. tests/test-267-mcpv2-zod4-contract.cjs is base-red at the 367-12 BASE (669445c3d):
  // its extras are description and schema drift from other phases (context_assemble: 8012edd44 (400.4-03);
  // whitespace_scan: eaeba3ecb (400.4-05); brain_ask on the Brain shim). The arm runs the same comparison and
  // checks that the wrapper adds no extra beyond that known set; the in-process leg proves every config object
  // is forwarded untouched, so the wire cannot move.
  const BASE_RED_ZOD4_EXTRAS = ['tool:context_assemble:description', 'tool:whitespace_scan:description', 'tool:brain_ask:description', 'tool:brain_ask:inputSchema'];
  const z4 = spawnSync(process.execPath, [path.join(REPO, 'tests', 'test-267-mcpv2-zod4-contract.cjs')], { cwd: REPO, encoding: 'utf8', timeout: 180000 });
  const z4out = z4.stdout || '';
  const exM = z4out.match(/extras=(\[[^\]]*\])/);
  const extras = exM ? JSON.parse(exM[1]) : [];
  const newExtras = extras.filter((x) => BASE_RED_ZOD4_EXTRAS.indexOf(x) === -1);
  const descLine = (z4out.match(/Check \(a\)[^\n]*/) || [''])[0];
  const descNames = (descLine.match(/tool:[a-z_-]+/g) || []).filter((n) => ['tool:context_assemble', 'tool:whitespace_scan', 'tool:brain_ask'].indexOf(n) === -1);
  check('AC8 (3) the 267 zod4 comparison shows no diff beyond the base-red set', /Check \(c\)/.test(z4out) && newExtras.length === 0 && descNames.length === 0,
    JSON.stringify({ newExtras, descNames, status: z4.status }));
  const ra = spawnSync(process.execPath, [path.join(REPO, 'tests', 'test-267-mcpv2-registration-api.cjs')], { cwd: REPO, encoding: 'utf8', timeout: 180000 });
  check('AC8 (3) tests/test-267-mcpv2-registration-api.cjs passes with the wrapper installed', ra.status === 0, (ra.stdout || '').slice(-400));
  const fx = spawnSync('git', ['diff', '--quiet', 'HEAD', '--', 'tests/fixtures/267/wire-snapshot-zod3.json', 'tests/fixtures/267/wire-snapshot-zod4.json'], { cwd: REPO });
  check('AC8 (3) wire-snapshot-zod3.json and zod4.json are byte-unchanged', fx.status === 0);
  {
    const record = (wrap) => {
      const seen = {};
      const fake = makeFakeServer();
      const inner = fake.registerTool;
      fake.registerTool = function (name, config, handler) { seen[name] = config; return inner.call(fake, name, config, handler); };
      const ghost = path.join(HOME, 'no-such-boot-room');
      if (wrap) { mod._internal.reset(); require(SPAWN_MOD).installCatchupWrapper(fake, { roomDir: ghost, surface: 'cli', spawnImpl: () => {} }); }
      require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs')).registerRouterTools(fake, ghost, REPO, { compact: '' }, 'cli');
      return seen;
    };
    const plain = record(false);
    const wrapped = record(true);
    const names = Object.keys(plain).sort();
    const sameNames = JSON.stringify(names) === JSON.stringify(Object.keys(wrapped).sort());
    const ser = (c) => JSON.stringify(c, (k, v) => (v && typeof v === 'object' && typeof v.safeParse === 'function') ? (v.description || '[zod]') + ':' + Object.keys(v.shape || {}).join(',') : v);
    const moved = names.filter((n) => ser(plain[n]) !== ser(wrapped[n]));
    check('AC8 (3) in-process: the same ' + names.length + ' tools register with equal config objects with and without the wrapper', sameNames && moved.length === 0 && names.length > 0, JSON.stringify(moved));
  }

  // (4)-(6) the in-process harness with a spawn counter.
  const bound = bornRoom('ac8-counter');
  const spawns = [];
  mod._internal.reset();
  const h = inProcessServer({ spawnImpl: (room) => { spawns.push(room); } });
  // the harness process already holds a stdio key (group ac2) or not; bind explicitly by session id
  const sid = 'ac8-counter-session';
  const bindC = parseTool(await h.fake.tools.room_bind({ room: 'ac8-counter' }, { sessionId: sid }));
  check('AC8 (4) bind for the counter leg', !!bindC && bindC.ok === true, JSON.stringify(bindC).slice(0, 200));
  await new Promise((r) => setImmediate(r));
  mod._internal.reset();
  spawns.length = 0;
  for (let i = 0; i < 100; i += 1) await h.fake.tools.status_read({}, { sessionId: sid });
  await new Promise((r) => setImmediate(r));
  check('AC8 (4) 100 status_read calls give 0 spawns', spawns.length === 0, 'spawns=' + spawns.length);

  h.fake.registerTool('room_content', {}, () => { throw new Error('sync-throw'); });
  h.fake.registerTool('room_graph', {}, async () => { throw new Error('async-reject'); });
  let e1 = null; let e2 = null;
  try { await h.fake.tools.room_content({}, { sessionId: sid }); } catch (e) { e1 = e; }
  await new Promise((r) => setImmediate(r));
  const afterThrow = spawns.length;
  mod._internal.reset();
  try { await h.fake.tools.room_graph({}, { sessionId: sid }); } catch (e) { e2 = e; }
  await new Promise((r) => setImmediate(r));
  check('AC8 (5) a throwing handler and an async rejection both still spawn',
    !!e1 && /sync-throw/.test(e1.message) && !!e2 && /async-reject/.test(e2.message) && afterThrow === 1 && spawns.length === 2, JSON.stringify({ afterThrow, total: spawns.length }));

  // (6) the wrapper path mints 0 gates, even for a bound room that is not ready (resolveMcpWriteRoom
  // would mint a recovery card there; classifyMcpWriteRoom never does).
  const gateLedger = require(path.join(REPO, 'lib', 'mcp', 'gate-ledger.cjs'));
  ['', '-wal', '-shm'].forEach((x) => { try { fs.rmSync(path.join(bound.roomDir, '.mindrian', 'room.db' + x), { force: true }); } catch (_e) { /* ignore */ } });
  h.fake.registerTool('artifact_file', {}, async () => ({ ok: true }));
  mod._internal.reset();
  spawns.length = 0;
  const before = gateLedger._internal._ledger.size;
  for (let i = 0; i < 3; i += 1) { await h.fake.tools.artifact_file({}, { sessionId: sid }); await new Promise((r) => setImmediate(r)); }
  const after = gateLedger._internal._ledger.size;
  check('AC8 (6) the wrapper path mints 0 gates (ledger size unchanged) and still spawns once', after === before && spawns.length === 1, before + ' -> ' + after + ', spawns=' + spawns.length);
  mod._internal.reset();
}

// ---------------------------------------------------------------- dispatch

const GROUPS = { doctor: groupDoctor, warn: groupWarn, ac2: groupAc2, ac8mcp: groupAc8mcp };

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
