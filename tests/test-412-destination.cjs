#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 05: the verified Theo destination (design 412-DESIGN.md
 * section 5.2 "Verified destination", section 8 row E9, requirement JOBK-27
 * verdict and cache half; stage 9 resolution B3; D-09).
 *
 * destinationVerdict(health, brainUrl) passes only for the hosted origin,
 * served_as hosted, build_stamp.dirty false, nest_no_forwarding.attested true
 * and nest_no_forwarding.build_sha equal to build_stamp.sha. The first failure
 * wins and has one code. _destinationCheckCached() reads theo_health with
 * retryMax 0, rateLimitRetries 0 and timeoutMs 1500 and caches pass or fail
 * for 60 seconds per process.
 *
 * These are verdicts. No call is refused here. Plan 11 uses the verdict to
 * decide what a call carries (owner rulings 2026-12-15, quick 261215-q02).
 *
 * LEGS (numbered so plans 11 and 14 append D10 and up)
 *   D1   a non-hosted brainUrl -> origin (an env override cannot pass)
 *   D2   served_as stdio -> not_hosted
 *   D3   build_stamp.dirty true -> dirty
 *   D4   nest_no_forwarding.attested false -> not_attested
 *   D5   the recorded 7e28c4ad health -> not_attested (E9 negative half)
 *   D6   nest_no_forwarding.build_sha not equal to build_stamp.sha -> attestation_sha
 *   D7   null, non-object, non-plain health or a transport sentinel -> health_unreachable
 *   D8   the attested fixture and the hosted origin -> ok
 *   D9   the cached check against a local server set as the hosted origin
 *        (a) 2 checks within 60 s make 1 theo_health request
 *        (b) a pass is re-read at exactly 60,000 ms and replaced (pass to fail)
 *        (c) a fail is cached 60 s, then re-read and replaced (fail to pass)
 *        (d) a reply delayed past 1500 ms -> health_unreachable near 1500 ms
 *        (e) a 500 -> health_unreachable after exactly 1 request
 *        (f) the default hosted origin with an overridden brainUrl -> origin, 0 requests
 *        (g) the capped read options are passed to callTool
 *        (h) overlapping checks share 1 read; a stale read does not fill a reset cache
 *        (i) a 403 or a 429 -> health_unreachable after exactly 1 request
 *        (j) a cold session with a slow initialize stops near 1500 ms
 *        (k) a redirected reply -> health_unreachable; the redirect target gets 0 requests
 *        (l) an MCP isError result -> health_unreachable; plain callTool is unchanged
 *
 * No room text. theo_health is a generic health read.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-dest-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_TIMEOUT_MS;
delete process.env.MINDRIAN_BRAIN_RETRY_MAX;

const REPO = path.resolve(__dirname, '..');
const CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const H7E = require('./fixtures/412/health-7e28c4ad.json');
const HATT = require('./fixtures/412/health-attested.json');
const S = require('./helpers/brain-capture-server.cjs');

const HOSTED = 'https://theo-mcp.onrender.com';

function clone(x) { return JSON.parse(JSON.stringify(x)); }

let srv = null;
let b = null;
let clock = 1_000_000;
const now = () => clock;

before(async () => {
  srv = await S.startCaptureServer();
  // BRAIN_URL is read at require time: point it at the local server first.
  process.env.MINDRIAN_BRAIN_URL = srv.url;
  delete require.cache[CLIENT_PATH];
  b = require(CLIENT_PATH);
});

after(async () => {
  if (b && typeof b._resetDestinationForTest === 'function') b._resetDestinationForTest({});
  S.setToolReplies(null);
  S.resetToolScript();
  if (srv) await S.stopCaptureServer(srv.server);
  fs.rmSync(TMP, { recursive: true, force: true });
});

function verdict(h, url) {
  assert.equal(typeof b.destinationVerdict, 'function', 'destinationVerdict is exported');
  return b.destinationVerdict(h, url);
}

function sse(obj) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(obj) }] } }) + '\n';
}

function useLocal(health, extra) {
  S.resetToolScript();
  S.setToolReplies({ theo_health: Object.assign({ status: 200, body: health === undefined ? undefined : sse(health) }, extra || {}) });
  clock = 1_000_000;
  b._resetDestinationForTest({ now: now, hostedOrigin: srv.url });
}

// ---------- D1 to D8: the pure verdict ----------

test('D1 a non-hosted brainUrl fails origin; a trailing slash on the hosted origin passes', () => {
  assert.deepEqual(verdict(clone(HATT), 'http://127.0.0.1:9'), { ok: false, reason: 'origin' });
  assert.deepEqual(verdict(clone(HATT), 'https://theo-mcp.onrender.com.evil.example'), { ok: false, reason: 'origin' });
  assert.deepEqual(verdict(clone(HATT), undefined), { ok: false, reason: 'origin' });
  assert.deepEqual(verdict(clone(HATT), HOSTED + '/'), { ok: true });
  assert.equal(b.HOSTED_THEO_ORIGIN, HOSTED, 'the hosted origin is a module constant');
});

test('D2 served_as stdio fails not_hosted', () => {
  const h = clone(HATT); h.served_as = 'stdio';
  assert.deepEqual(verdict(h, HOSTED), { ok: false, reason: 'not_hosted' });
});

test('D3 build_stamp.dirty true fails dirty; a missing dirty flag fails dirty', () => {
  const h = clone(HATT); h.build_stamp.dirty = true;
  assert.deepEqual(verdict(h, HOSTED), { ok: false, reason: 'dirty' });
  const h2 = clone(HATT); delete h2.build_stamp.dirty;
  assert.deepEqual(verdict(h2, HOSTED), { ok: false, reason: 'dirty' });
  const h3 = clone(HATT); delete h3.build_stamp;
  assert.deepEqual(verdict(h3, HOSTED), { ok: false, reason: 'dirty' });
});

test('D4 nest_no_forwarding.attested false fails not_attested; a truthy non-boolean fails too', () => {
  const h = clone(HATT); h.nest_no_forwarding.attested = false;
  assert.deepEqual(verdict(h, HOSTED), { ok: false, reason: 'not_attested' });
  const h2 = clone(HATT); h2.nest_no_forwarding.attested = 'true';
  assert.deepEqual(verdict(h2, HOSTED), { ok: false, reason: 'not_attested' });
});

test('D5 the recorded 7e28c4ad health fails not_attested', () => {
  assert.ok(String(H7E.build_stamp.sha).startsWith('7e28c4ad'), 'the fixture is the 7e28c4ad build');
  assert.equal(H7E.nest_no_forwarding, undefined, 'the 7e28c4ad build has no attestation');
  assert.deepEqual(verdict(clone(H7E), HOSTED), { ok: false, reason: 'not_attested' });
});

test('D6 an attestation for another build fails attestation_sha', () => {
  const h = clone(HATT); h.nest_no_forwarding.build_sha = '7e28c4ad5f14f1ba16118588abece1d4f1bcb858';
  assert.deepEqual(verdict(h, HOSTED), { ok: false, reason: 'attestation_sha' });
});


test('D7 a null, non-object or non-plain health fails health_unreachable', () => {
  for (const h of [null, undefined, 'ok', 7, [], [HATT]]) {
    assert.deepEqual(verdict(h, HOSTED), { ok: false, reason: 'health_unreachable' }, 'health ' + JSON.stringify(h));
  }
  // Codex round 1 m3: a class instance or an object that inherits the
  // attested fields is not a plain JSON object.
  class Health { constructor() { Object.assign(this, clone(HATT)); } }
  assert.deepEqual(verdict(new Health(), HOSTED), { ok: false, reason: 'health_unreachable' });
  assert.deepEqual(verdict(Object.create(clone(HATT)), HOSTED), { ok: false, reason: 'health_unreachable' });
  const inheritedStamp = clone(HATT);
  inheritedStamp.build_stamp = Object.create({ sha: HATT.build_stamp.sha, dirty: false });
  assert.deepEqual(verdict(inheritedStamp, HOSTED), { ok: false, reason: 'dirty' }, 'an inherited dirty flag does not count');
  // A transport sentinel (callTool error objects) is not a health payload.
  for (const code of ['tier_denied', 'rate_limited', 'egress_blocked']) {
    assert.deepEqual(verdict({ error: code, tool: 'theo_health', message: 'x' }, HOSTED), { ok: false, reason: 'health_unreachable' }, code);
  }
  const withError = clone(HATT); withError.error = 'rate_limited';
  assert.deepEqual(verdict(withError, HOSTED), { ok: false, reason: 'health_unreachable' }, 'an error key marks a sentinel');
});

test('D8 the attested fixture and the hosted origin pass', () => {
  assert.deepEqual(verdict(clone(HATT), HOSTED), { ok: true });
});

// ---------- D9: the capped, cached check ----------

test('D9a 2 checks within 60 s make 1 theo_health request', async () => {
  useLocal(HATT);
  const r1 = await b._destinationCheckCached();
  clock += 59_999;
  const r2 = await b._destinationCheckCached();
  assert.equal(r1.ok, true, 'first check passes: ' + JSON.stringify(r1));
  assert.equal(r2.ok, true);
  assert.equal(S.getToolCallCount(), 1);
});

test('D9b a pass at 60 s is re-read and replaced by the new verdict', async () => {
  useLocal(HATT);
  assert.equal((await b._destinationCheckCached()).ok, true);
  S.setToolReplies({ theo_health: { status: 200, body: sse(H7E) } });
  clock += 59_999;
  assert.equal((await b._destinationCheckCached()).ok, true, 'still the cached pass at 59,999 ms');
  clock += 1;
  const r = await b._destinationCheckCached();
  assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'not_attested' }, 'pass to fail at exactly 60,000 ms');
  assert.equal(S.getToolCallCount(), 2);
});

test('D9c a fail is cached 60 s, then re-read and replaced by the new verdict', async () => {
  useLocal(H7E);
  const r1 = await b._destinationCheckCached();
  assert.equal(r1.ok, false);
  assert.equal(r1.reason, 'not_attested');
  S.setToolReplies({ theo_health: { status: 200, body: sse(HATT) } });
  clock += 59_999;
  const r2 = await b._destinationCheckCached();
  assert.equal(r2.reason, 'not_attested');
  assert.equal(S.getToolCallCount(), 1, 'the fail is cached');
  clock += 1;
  const r3 = await b._destinationCheckCached();
  assert.equal(r3.ok, true, 'fail to pass at exactly 60,000 ms');
  assert.equal(S.getToolCallCount(), 2, 'the fail is re-read after 60 s');
});

test('D9d a reply delayed past 1500 ms gives health_unreachable near 1500 ms', async () => {
  useLocal(HATT, { delayMs: 2600 });
  const t0 = Date.now();
  const r = await b._destinationCheckCached();
  const ms = Date.now() - t0;
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'health_unreachable');
  assert.ok(ms >= 1400 && ms < 2000, 'the read stops near 1500 ms, took ' + ms + ' ms');
  assert.equal(S.getToolCallCount(), 1, 'no retry after the timeout');
});

test('D9e a theo_health 500 gives health_unreachable after exactly 1 request', async () => {
  useLocal(undefined, { status: 500, body: 'internal error' });
  const r = await b._destinationCheckCached();
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'health_unreachable');
  assert.equal(S.getToolCallCount(), 1, 'retryMax 0');
});

test('D9f the default hosted origin with an overridden brainUrl fails origin and reads nothing', async () => {
  S.resetToolScript();
  S.setToolReplies({ theo_health: { status: 200, body: sse(HATT) } });
  clock = 1_000_000;
  b._resetDestinationForTest({ now: now });
  const r = await b._destinationCheckCached();
  assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'origin' });
  assert.equal(S.getToolCallCount(), 0, 'no theo_health read for a non-hosted origin');
});

test('D9g the cached check passes the capped read options to callTool', () => {
  const src = fs.readFileSync(CLIENT_PATH, 'utf8');
  const body = src.slice(src.indexOf('async function _destinationHealthRead('), src.indexOf('async function _destinationCheckCached('));
  assert.ok(body.length > 0, '_destinationHealthRead is defined before _destinationCheckCached');
  assert.match(body, /callTool\('theo_health', \{\}, \{ signal: ac\.signal, retryMax: 0, rateLimitRetries: 0, timeoutMs: 1500, redirect: 'error', toolErrorNull: true \}\)/);
  assert.match(src, /DESTINATION_CACHE_MS = 60000/);
  assert.match(src, /DESTINATION_DEADLINE_MS = 1500/);
});

test('D9h overlapping checks share 1 read and 1 verdict (codex round 1 M2)', async () => {
  useLocal(HATT, { delayMs: 150 });
  const [r1, r2, r3] = await Promise.all([b._destinationCheckCached(), b._destinationCheckCached(), b._destinationCheckCached()]);
  assert.equal(S.getToolCallCount(), 1, 'one theo_health read for overlapping checks');
  assert.equal(r1.ok, true);
  assert.deepEqual(r2, r1);
  assert.deepEqual(r3, r1);
  // A check that started before a seam reset does not write the new cache.
  useLocal(HATT, { delayMs: 150 });
  const stale = b._destinationCheckCached();
  b._resetDestinationForTest({ now: now, hostedOrigin: srv.url });
  S.setToolReplies({ theo_health: { status: 200, body: sse(H7E) } });
  await stale;
  const fresh = await b._destinationCheckCached();
  assert.equal(fresh.reason, 'not_attested', 'the stale in-flight pass did not fill the new cache');
});

test('D9i a 403 or a 429 sentinel gives health_unreachable after exactly 1 request (codex round 1 M3)', async () => {
  useLocal(undefined, { status: 403, body: JSON.stringify({ error: { message: 'denied' } }) });
  let r = await b._destinationCheckCached();
  assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'health_unreachable' }, '403');
  assert.equal(S.getToolCallCount(), 1);
  useLocal(undefined, { status: 429, headers: { 'Retry-After': '1' }, body: 'slow down' });
  r = await b._destinationCheckCached();
  assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'health_unreachable' }, '429');
  assert.equal(S.getToolCallCount(), 1, 'rateLimitRetries 0');
});

test('D9j a cold session whose initialize is slow stops near 1500 ms (codex round 1 M1)', async () => {
  const http = require('node:http');
  const slow = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      let p = {};
      try { p = JSON.parse(body); } catch (_e) { /* not json */ }
      const send = (result) => {
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.end('data: ' + JSON.stringify({ jsonrpc: '2.0', id: p.id, result: result }) + '\n');
      };
      if (p.method === 'initialize') {
        setTimeout(() => send({ protocolVersion: '2024-11-05', capabilities: {} }), 1900);
        return;
      }
      if (p.method === 'tools/call') {
        send({ content: [{ type: 'text', text: JSON.stringify(HATT) }] });
        return;
      }
      res.writeHead(404); res.end();
    });
  });
  await new Promise((r) => slow.listen(0, '127.0.0.1', r));
  const slowUrl = 'http://127.0.0.1:' + slow.address().port;
  const saved = process.env.MINDRIAN_BRAIN_URL;
  process.env.MINDRIAN_BRAIN_URL = slowUrl;
  delete require.cache[CLIENT_PATH];
  const cold = require(CLIENT_PATH);
  process.env.MINDRIAN_BRAIN_URL = saved;
  delete require.cache[CLIENT_PATH];
  try {
    cold._resetDestinationForTest({ hostedOrigin: slowUrl });
    const t0 = Date.now();
    const r = await cold._destinationCheckCached();
    const ms = Date.now() - t0;
    assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'health_unreachable' });
    assert.ok(ms >= 1400 && ms < 1800, 'the whole check stops near 1500 ms, took ' + ms + ' ms');
  } finally {
    cold._resetDestinationForTest({});
    if (typeof slow.closeAllConnections === 'function') slow.closeAllConnections();
    await new Promise((r) => slow.close(() => r()));
  }
});

test('D9k a redirected theo_health reply gives health_unreachable and the other origin gets nothing (codex round 2 M4)', async () => {
  const http = require('node:http');
  let otherHits = 0;
  const other = http.createServer((req, res) => {
    otherHits += 1;
    req.resume();
    req.on('end', () => {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.end(sse(HATT));
    });
  });
  await new Promise((r) => other.listen(0, '127.0.0.1', r));
  const otherUrl = 'http://127.0.0.1:' + other.address().port + '/mcp';
  try {
    useLocal(undefined, { status: 307, headers: { Location: otherUrl }, body: '' });
    const r = await b._destinationCheckCached();
    assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'health_unreachable' });
    assert.equal(S.getToolCallCount(), 1, 'one read, no retry');
    assert.equal(otherHits, 0, 'the redirect target is never contacted');
  } finally {
    if (typeof other.closeAllConnections === 'function') other.closeAllConnections();
    await new Promise((r) => other.close(() => r()));
  }
});

test('D9l an MCP tool error result gives health_unreachable; plain callTool keeps its contract (codex round 2 M3)', async () => {
  const errBody = (content) => 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 1, result: { isError: true, content: [{ type: 'text', text: content }] } }) + '\n';
  useLocal(undefined, { status: 200, body: errBody(JSON.stringify(HATT)) });
  let r = await b._destinationCheckCached();
  assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'health_unreachable' }, 'isError with an attested-shaped body');
  useLocal(undefined, { status: 200, body: errBody('Error: theo_health failed') });
  r = await b._destinationCheckCached();
  assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: false, reason: 'health_unreachable' }, 'isError with a message');
  // Every other caller keeps the old return: the content of an error result.
  useLocal(undefined, { status: 200, body: errBody(JSON.stringify({ served_as: 'hosted' })) });
  const plain = await b.callTool('theo_health', {});
  assert.equal(plain && plain.served_as, 'hosted', 'callTool without the option is unchanged');
});
