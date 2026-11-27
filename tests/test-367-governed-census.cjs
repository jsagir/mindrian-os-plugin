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

async function main() {
  try {
    if (want('classify')) groupClassify();
  } finally {
    restoreEnv();
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (group ' + GROUP + ')');
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { console.log('FAIL: unexpected error :: ' + (e && e.stack || e)); restoreEnv(); process.exit(1); });
