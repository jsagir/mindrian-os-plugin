#!/usr/bin/env node
'use strict';
/*
 * Phase 367 plan 11 (design 5.3, Canon Part 8 and Part 11): the MCP trigger of the catch-up runner.
 *
 * Groups (one argument: classify, wrapper, census or all; default all):
 *   classify  C1-C5: classifyMcpWriteRoom gives the same {ok, dir, slug, source} decision as
 *             resolveMcpWriteRoom, with no stderr byte, no readiness probe and no recovery gate mint.
 *   wrapper   R1-R8: installCatchupWrapper forwards registerTool, wraps only GOVERNED handlers, spawns
 *             after the handler settles, debounces per room, and never throws into a tool result.
 *   census    every tool name the live server lists on each surface (CLI stdio, Desktop stdio, Cowork
 *             HTTP) is in exactly one of GOVERNED and PURE_READ; status_read is PURE_READ.
 *
 * Hermetic: HOME and MINDRIAN_ROOMS_HOME are mkdtemp folders (tests/helpers/isolated-home-36925.cjs); the
 * process cwd moves into the isolated home. No network except the loopback HTTP leg of the census. No
 * em-dashes. CJS.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');

const GROUP = process.argv[2] || 'all';
const GROUPS = ['classify', 'wrapper', 'census', 'all'];
if (GROUPS.indexOf(GROUP) === -1) {
  console.log('usage: node tests/test-367-governed-census.cjs [' + GROUPS.join('|') + ']');
  process.exit(2);
}
const want = (g) => GROUP === 'all' || GROUP === g;

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}
function short(v) { try { return JSON.stringify(v).slice(0, 400); } catch (_e) { return String(v); } }

const iso = H.mkIsolatedHome('367-census');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID', 'MOS_NO_GRAPH_CATCHUP']) SAVED[k] = process.env[k];
const SAVED_CWD = process.cwd();
function restoreEnv() {
  try { process.chdir(SAVED_CWD); } catch (_e) { /* best effort */ }
  for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; }
}
function pointAtIso(roomsHome) {
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  delete process.env.CLAUDE_CODE_SESSION_ID;
  delete process.env.MINDRIAN_ACTIVE_SESSION_ID;
  process.env.HOME = iso.home;
  process.env.USERPROFILE = iso.home;
  process.env.MINDRIAN_ROOMS_HOME = roomsHome || iso.roomsHome;
}

// Capture every process.stderr.write made while fn runs.
function captureStderr(fn) {
  const orig = process.stderr.write;
  let bytes = '';
  process.stderr.write = function (chunk) { bytes += String(chunk); return true; };
  let out;
  try { out = fn(); } finally { process.stderr.write = orig; }
  return { out, bytes };
}
const pick = (r) => ({ ok: r && r.ok, dir: r && r.dir, slug: r && r.slug, source: r && r.source });
const same = (a, b) => JSON.stringify(pick(a)) === JSON.stringify(pick(b));

// ---------------------------------------------------------------------------------------------------------
// Group classify (C1-C5)
// ---------------------------------------------------------------------------------------------------------
function groupClassify() {
  pointAtIso();
  process.chdir(iso.home);
  const sr = require(path.join(ROOT, 'lib', 'mcp', 'session-room.cjs'));
  const binding = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs'));
  const gateLedger = require(path.join(ROOT, 'lib', 'mcp', 'gate-ledger.cjs'));
  const readiness = require(path.join(ROOT, 'lib', 'core', 'room-readiness.cjs'));
  check('classify: session-room exports classifyMcpWriteRoom', typeof sr.classifyMcpWriteRoom === 'function', Object.keys(sr).join(','));
  if (typeof sr.classifyMcpWriteRoom !== 'function') return;
  const classify = sr.classifyMcpWriteRoom;

  const a = H.birthFixtureRoom({ iso, slug: 'cen-a' });
  const b = H.birthFixtureRoom({ iso, slug: 'cen-b' }); // the last birth is the registry active room
  pointAtIso();
  check('classify: fixture rooms born', a.ok === true && b.ok === true, short([a.ok, b.ok]));
  const ghost = path.join(iso.home, 'no-such-boot-room');
  const ctx = { fallbackRoomDir: ghost, surface: 'cli' };

  // C1 bound session
  binding.addSessionRoom('s-c1', 'cen-a');
  const c1c = classify({ sessionId: 's-c1', ctx });
  const c1w = sr.resolveMcpWriteRoom({ sessionId: 's-c1', ctx });
  check('C1 bound session: classify and resolveMcpWriteRoom agree (session.primary, room cen-a)',
    same(c1c, c1w) && c1c.ok === true && c1c.source === 'session.primary' && path.resolve(c1c.dir) === path.resolve(a.roomDir), short([pick(c1c), pick(c1w)]));

  // C2 session id with no binding, registry active room, not operator-pinned
  const c2c = classify({ sessionId: 's-c2', ctx });
  const c2w = sr.resolveMcpWriteRoom({ sessionId: 's-c2', ctx });
  check('C2 unbound session id: both refuse no_bound_room',
    c2c.ok === false && c2w.ok === false && c2c.refusal && c2c.refusal.reason === 'no_bound_room'
      && c2w.refusal && c2w.refusal.reason === 'no_bound_room' && same(c2c, c2w), short([c2c, pick(c2w)]));

  // C3 no session id, registry active room
  const c3c = captureStderr(() => classify({ ctx }));
  const c3w = captureStderr(() => sr.resolveMcpWriteRoom({ ctx }));
  check('C3 no session id: both allow source reg.active', same(c3c.out, c3w.out) && c3c.out.ok === true && c3c.out.source === 'reg.active', short([pick(c3c.out), pick(c3w.out)]));
  check('C3 classify writes 0 stderr bytes', c3c.bytes.length === 0, JSON.stringify(c3c.bytes));
  check('C3 resolveMcpWriteRoom writes its one token', (c3w.bytes.match(/MCP_FIRST_DEPRECATED_ACTIVE_WRITE/g) || []).length === 1, JSON.stringify(c3w.bytes));

  // C4 boot-fallback: an empty rooms home gives no registry hit
  const emptyHome = path.join(iso.home, 'empty-rooms');
  fs.mkdirSync(emptyHome, { recursive: true });
  pointAtIso(emptyHome);
  const c4mc = classify({ ctx: { fallbackRoomDir: ghost, surface: 'desktop' } });
  const c4mw = sr.resolveMcpWriteRoom({ ctx: { fallbackRoomDir: ghost, surface: 'desktop' } });
  check('C4 boot-fallback to a missing folder: both refuse', c4mc.ok === false && c4mw.ok === false && c4mc.source === 'boot-fallback' && same(c4mc, c4mw), short([c4mc, pick(c4mw)]));
  const realBoot = path.join(iso.home, 'boot-room');
  fs.mkdirSync(realBoot, { recursive: true });
  const c4ec = classify({ ctx: { fallbackRoomDir: realBoot, surface: 'desktop' } });
  const c4ew = sr.resolveMcpWriteRoom({ ctx: { fallbackRoomDir: realBoot, surface: 'desktop' } });
  check('C4 boot-fallback to an existing folder: both allow', c4ec.ok === true && c4ew.ok === true && c4ec.source === 'boot-fallback' && same(c4ec, c4ew), short([c4ec, pick(c4ew)]));
  pointAtIso();

  // C5 a not-ready room (room.db missing) with a session id
  const nr = H.birthFixtureRoom({ iso, slug: 'cen-nr' });
  pointAtIso();
  binding.addSessionRoom('s-c5', 'cen-nr');
  ['', '-wal', '-shm'].forEach((s) => { try { fs.rmSync(path.join(nr.roomDir, '.mindrian', 'room.db' + s), { force: true }); } catch (_e) { /* ignore */ } });
  let probes = 0;
  const origReadiness = readiness.readinessFor;
  readiness.readinessFor = function () { probes += 1; return origReadiness.apply(this, arguments); };
  try {
    const ledgerBefore = gateLedger._internal._ledger.size;
    const c5c = captureStderr(() => classify({ sessionId: 's-c5', ctx }));
    const ledgerAfterClassify = gateLedger._internal._ledger.size;
    check('C5 classify allows the bound not-ready room (no readiness question)', c5c.out.ok === true && c5c.out.source === 'session.primary' && path.resolve(c5c.out.dir) === path.resolve(nr.roomDir), short(c5c.out));
    check('C5 classify runs no readiness probe', probes === 0, 'probes=' + probes);
    check('C5 classify mints 0 gates (gate ledger size unchanged)', ledgerAfterClassify === ledgerBefore, ledgerBefore + ' -> ' + ledgerAfterClassify);
    check('C5 classify writes 0 stderr bytes', c5c.bytes.length === 0, JSON.stringify(c5c.bytes));
    const c5w = sr.resolveMcpWriteRoom({ sessionId: 's-c5', ctx });
    check('C5 resolveMcpWriteRoom still probes readiness and refuses room_not_ready',
      probes === 1 && c5w.ok === false && c5w.refusal && c5w.refusal.reason === 'room_not_ready', 'probes=' + probes + ' ' + short(c5w.refusal));
    check('C5 resolveMcpWriteRoom may mint a recovery gate (ledger grows by at most 1)',
      gateLedger._internal._ledger.size - ledgerBefore <= 1, ledgerBefore + ' -> ' + gateLedger._internal._ledger.size);
  } finally {
    readiness.readinessFor = origReadiness;
  }
}

// ---------------------------------------------------------------------------------------------------------
// Group wrapper (R1-R8): a fake server and an injected spawn counter
// ---------------------------------------------------------------------------------------------------------
const tick = () => new Promise((r) => setImmediate(r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function groupWrapper() {
  pointAtIso();
  // The kill switch would hide every spawn of this group; the census and hook suites may run with it set.
  delete process.env.MOS_NO_GRAPH_CATCHUP;
  process.chdir(iso.home);
  let mod = null;
  try { mod = require(path.join(ROOT, 'lib', 'mcp', 'graph-catchup-spawn.cjs')); } catch (e) { mod = null; }
  check('wrapper: lib/mcp/graph-catchup-spawn.cjs loads and exports installCatchupWrapper, flushPending, GOVERNED, PURE_READ',
    !!mod && typeof mod.installCatchupWrapper === 'function' && typeof mod.flushPending === 'function'
      && Array.isArray(mod.GOVERNED) && Array.isArray(mod.PURE_READ), mod ? Object.keys(mod).join(',') : 'module absent');
  if (!mod || typeof mod.installCatchupWrapper !== 'function') return;
  const binding = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs'));
  const w = H.birthFixtureRoom({ iso, slug: 'cen-w' });
  pointAtIso();
  binding.addSessionRoom('s-w', 'cen-w');
  const bound = { sessionId: 's-w' };
  const ghost = path.join(iso.home, 'no-such-boot-room');

  function makeFake() {
    const SENT = { sentinel: true };
    const calls = [];
    return { SENT, calls, registerTool(name, config, handler) { calls.push({ name, config, handler }); return SENT; } };
  }
  function install(opts) {
    const fake = makeFake();
    const spawns = [];
    const o = Object.assign({ roomDir: ghost, surface: 'cli', debounceMs: 200, spawnImpl: (room, sid) => { spawns.push({ room, sid }); } }, opts || {});
    if (mod._internal && typeof mod._internal.reset === 'function') mod._internal.reset();
    mod.installCatchupWrapper(fake, o);
    return { fake, spawns };
  }
  const GOV = 'artifact_file';

  // R1 forwarding
  {
    const { fake } = install();
    const cfg = { description: 'x' };
    const h = async () => ({ ok: true });
    const ret = fake.registerTool(GOV, cfg, h);
    const ret2 = fake.registerTool('status_read', cfg, h);
    const c0 = fake.calls[0];
    const c1 = fake.calls[1];
    check('R1 registerTool reaches the original with the same config object and returns the original value',
      ret === fake.SENT && !!c0 && c0.name === GOV && c0.config === cfg && typeof c0.handler === 'function', short({ same: ret === fake.SENT }));
    check('R1 a governed handler is wrapped; a PURE_READ tool gets the original handler',
      !!c0 && c0.handler !== h && !!c1 && c1.handler === h && ret2 === fake.SENT);
    const before = fake.calls.length;
    mod.installCatchupWrapper(fake, { spawnImpl: () => {} });
    fake.registerTool('room_state', cfg, h);
    check('R1 a second install on the same server is a no-op (one wrap layer)', fake.calls.length === before + 1 && fake.calls[before].handler !== h);
  }

  // R2 order: the spawn starts after the handler settles
  {
    const { fake, spawns } = install();
    fake.registerTool(GOV, {}, async () => { await sleep(50); return { v: 1 }; });
    const r = await fake.calls[0].handler({ a: 1 }, bound);
    const atDelivery = spawns.length;
    await tick();
    check('R2 the handler result is delivered before the spawn (0 at delivery, 1 after setImmediate)',
      r && r.v === 1 && atDelivery === 0 && spawns.length === 1, 'atDelivery=' + atDelivery + ' after=' + spawns.length);
    check('R2 the spawn goes to the bound room with the session id',
      spawns.length === 1 && path.resolve(spawns[0].room) === path.resolve(w.roomDir) && spawns[0].sid === 's-w', short(spawns));
  }

  // R3 a sync throw and an async rejection still spawn
  {
    const { fake, spawns } = install();
    const boom = new Error('boom-sync');
    const rej = new Error('boom-async');
    fake.registerTool(GOV, {}, () => { throw boom; });
    fake.registerTool('room_content', {}, async () => { throw rej; });
    let e1 = null; let e2 = null;
    try { await fake.calls[0].handler({}, bound); } catch (e) { e1 = e; }
    await tick();
    const afterFirst = spawns.length;
    if (mod._internal && typeof mod._internal.reset === 'function') mod._internal.reset();
    try { await fake.calls[1].handler({}, bound); } catch (e) { e2 = e; }
    await tick();
    check('R3 the wrapped call rejects with the same error (sync throw and async rejection)', e1 === boom && e2 === rej, String(e1) + ' ' + String(e2));
    check('R3 both still spawn', afterFirst === 1 && spawns.length === 2, 'first=' + afterFirst + ' total=' + spawns.length);
  }

  // R4 extra is the last argument
  {
    const { fake, spawns } = install();
    let got = null;
    fake.registerTool('room_startup', {}, async (x) => { got = x; return { ok: true }; });
    await fake.calls[0].handler(bound);
    await tick();
    check('R4 a tool with no input schema called with (extra) only resolves its session from extra',
      got === bound && spawns.length === 1 && spawns[0].sid === 's-w', short(spawns));
  }

  // R5 debounce and flushPending
  {
    const { fake, spawns } = install({ debounceMs: 200 });
    fake.registerTool(GOV, {}, async () => ({ ok: true }));
    const call = fake.calls[0].handler;
    for (let i = 0; i < 5; i += 1) { await call({}, bound); await tick(); }
    const immediate = spawns.length;
    await sleep(320);
    const trailing = spawns.length;
    await call({}, bound); await tick();
    const pendingAgain = spawns.length;
    mod.flushPending();
    const flushed = spawns.length;
    await sleep(320);
    check('R5 5 calls within the window give 1 immediate spawn and 1 trailing spawn', immediate === 1 && trailing === 2, 'immediate=' + immediate + ' trailing=' + trailing);
    check('R5 flushPending spawns the pending room at once and clears its timer', pendingAgain === 2 && flushed === 3 && spawns.length === 3, 'pending=' + pendingAgain + ' flushed=' + flushed + ' end=' + spawns.length);
  }

  // R6 no spawn on a refusal or a cwd source
  {
    const { fake, spawns } = install();
    fake.registerTool(GOV, {}, async () => ({ ok: true }));
    await fake.calls[0].handler({}, { sessionId: 's-unbound' });
    await tick();
    const afterRefusal = spawns.length;
    const emptyHome = path.join(iso.home, 'empty-rooms-w');
    fs.mkdirSync(emptyHome, { recursive: true });
    pointAtIso(emptyHome);
    const cw = install({ roomDir: undefined });
    cw.fake.registerTool(GOV, {}, async () => ({ ok: true }));
    await cw.fake.calls[0].handler({}, {});
    await tick();
    pointAtIso();
    check('R6 a refused room (no_bound_room) gives 0 spawns', afterRefusal === 0, 'spawns=' + afterRefusal);
    check('R6 a cwd source gives 0 spawns', cw.spawns.length === 0, 'spawns=' + cw.spawns.length);
  }

  // R7 status_read
  {
    const { fake, spawns } = install();
    fake.registerTool('status_read', {}, async () => ({ ok: true }));
    for (let i = 0; i < 100; i += 1) await fake.calls[0].handler({}, bound);
    await tick();
    check('R7 100 status_read calls give 0 spawns', spawns.length === 0 && mod.PURE_READ.indexOf('status_read') !== -1 && mod.GOVERNED.indexOf('status_read') === -1, 'spawns=' + spawns.length);
  }

  // R8 a throw inside the spawn never reaches the tool result
  {
    const { fake } = install({ spawnImpl: () => { throw new Error('spawn-broke'); } });
    fake.registerTool(GOV, {}, async () => ({ ok: 'result' }));
    const orig = process.stderr.write;
    let err = '';
    process.stderr.write = function (c) { err += String(c); return true; };
    let r = null; let threw = null;
    try {
      r = await fake.calls[0].handler({}, bound);
      await tick();
    } catch (e) { threw = e; } finally { process.stderr.write = orig; }
    const lines = err.split('\n').filter((l) => l.length > 0);
    check('R8 the tool result is untouched when the spawn throws', !threw && r && r.ok === 'result', String(threw));
    check('R8 one stderr line is written', lines.length === 1 && /spawn-broke/.test(lines[0]), JSON.stringify(lines));
  }
  if (mod._internal && typeof mod._internal.reset === 'function') mod._internal.reset();
}

// ---------------------------------------------------------------------------------------------------------
// Group census: the live tool names per surface
// ---------------------------------------------------------------------------------------------------------
const http = require('node:http');
const net = require('node:net');
const cp = require('node:child_process');
const HTTP_PORT = 3847;

function portHeld() {
  return new Promise((resolve) => {
    const s = net.connect({ host: '127.0.0.1', port: HTTP_PORT });
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('error', () => resolve(false));
  });
}
function httpPost(body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({
      host: '127.0.0.1', port: HTTP_PORT, path: '/mcp', method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'Content-Length': Buffer.byteLength(data) },
    }, (res) => {
      let text = '';
      res.on('data', (c) => { text += c.toString('utf8'); });
      res.on('end', () => resolve({ status: res.statusCode, text }));
    });
    req.on('error', reject);
    req.end(data);
  });
}
function parseBody(text) {
  const t = (text || '').trim();
  if (!t) return null;
  if (t.startsWith('{')) return JSON.parse(t);
  for (const line of t.split('\n')) {
    if (line.startsWith('data:')) { const d = line.slice(5).trim(); if (d) return JSON.parse(d); }
  }
  return null;
}

async function httpToolNames(wire) {
  if (await portHeld()) return { gap: 'port ' + HTTP_PORT + ' is held by a process this test did not spawn' };
  const h = wire.hermeticEnv({ MINDRIAN_TRANSPORT: 'http', MOS_NO_GRAPH_CATCHUP: '1' });
  const child = cp.spawn(process.execPath, [path.join(ROOT, 'bin', 'mindrian-mcp-server.cjs')], { cwd: ROOT, env: h.env, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve, reject) => {
      let err = '';
      const t = setTimeout(() => reject(new Error('HTTP server did not start in 30 s: ' + err.slice(-300))), 30000);
      child.stderr.on('data', (c) => { err += c.toString('utf8'); if (err.includes('HTTP on 127.0.0.1:' + HTTP_PORT)) { clearTimeout(t); resolve(); } });
      child.once('exit', (code) => { clearTimeout(t); reject(new Error('HTTP server exited early (' + code + '): ' + err.slice(-300))); });
    });
    await httpPost({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test-367-census', version: '1' } } });
    await httpPost({ jsonrpc: '2.0', method: 'notifications/initialized' });
    const r = await httpPost({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
    const j = parseBody(r.text);
    const tools = j && j.result && Array.isArray(j.result.tools) ? j.result.tools : [];
    return { names: tools.map((t) => t.name) };
  } finally {
    wire.killTree(child.pid);
    await sleep(200);
    h.cleanup();
  }
}

async function groupCensus() {
  let mod = null;
  try { mod = require(path.join(ROOT, 'lib', 'mcp', 'graph-catchup-spawn.cjs')); } catch (_e) { mod = null; }
  check('census: GOVERNED and PURE_READ exist', !!mod && Array.isArray(mod.GOVERNED) && Array.isArray(mod.PURE_READ));
  if (!mod || !Array.isArray(mod.GOVERNED)) return;
  const wire = require('./helpers/mcp-wire-267.cjs');
  const server = path.join(ROOT, 'bin', 'mindrian-mcp-server.cjs');
  const perSurface = {};
  for (const surface of ['cli', 'desktop']) {
    const h = wire.hermeticEnv({ CLAUDE_SURFACE: surface, MOS_NO_GRAPH_CATCHUP: '1' });
    // hermeticEnv forces MINDRIAN_TRANSPORT=stdio, which surface-detect reads as Desktop; the CLI leg removes it.
    if (surface === 'cli') delete h.env.MINDRIAN_TRANSPORT;
    try {
      const snap = await wire.wireSnapshot(server, { env: h.env });
      perSurface[surface] = (snap.tools || []).map((t) => t.name);
    } finally { h.cleanup(); }
    check('census: ' + surface + ' stdio lists tools', perSurface[surface].length > 0, String(perSurface[surface].length));
  }
  const httpRes = await httpToolNames(wire);
  if (httpRes.gap) {
    console.log('SKIP: census cowork HTTP leg (ENV GAP: ' + httpRes.gap + ')');
  } else {
    perSurface.cowork_http = httpRes.names;
    check('census: Cowork HTTP lists tools', httpRes.names.length > 0, String(httpRes.names.length));
  }
  const union = Array.from(new Set([].concat(...Object.values(perSurface)))).sort();
  const gov = new Set(mod.GOVERNED);
  const pure = new Set(mod.PURE_READ);
  const unlisted = union.filter((n) => !gov.has(n) && !pure.has(n));
  const both = union.filter((n) => gov.has(n) && pure.has(n));
  const stale = mod.GOVERNED.concat(mod.PURE_READ).filter((n) => union.indexOf(n) === -1);
  check('census: every live tool name (' + union.length + ', surfaces ' + Object.keys(perSurface).join('+') + ') is in GOVERNED or PURE_READ', unlisted.length === 0, unlisted.join(','));
  check('census: no name is in both lists', both.length === 0, both.join(','));
  check('census: no listed name is missing from the live union', stale.length === 0, stale.join(','));
  check('census: status_read is PURE_READ', pure.has('status_read') && !gov.has('status_read'));
}

async function main() {
  try {
    if (want('classify')) groupClassify();
    if (want('wrapper')) await groupWrapper();
    if (want('census')) await groupCensus();
  } finally {
    restoreEnv();
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (group ' + GROUP + ')');
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { console.log('FAIL: unexpected error :: ' + (e && e.stack || e)); restoreEnv(); process.exit(1); });
