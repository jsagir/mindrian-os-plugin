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
 * Quick 261223-65n: a check that got no answer starts 1 read in the background, so one slow read does not
 * remove the job scope for 60 seconds, and no caller waits for the second read.
 *        (m) a late first read, then a good background read: the next check passes with no move of the clock
 *        (n) while the background read is in flight a check returns the failed entry at once, no request
 *        (o) a second failure starts no third read; the fail holds to 59,999 ms and is re-read at 60,000 ms
 *        (p) a completed read that says no, and a wrong origin, start no background read
 *        (q) a seam reset cancels a waiting background read
 *        (r) the delay is 5000 ms and the timer does not hold a one-shot process
 *        (s) end to end: recommend_chain goes unscoped after the failed check, scoped after the re-read
 *
 * Plan 11 (the scoped dispatch, channel bit on in the test seam only; owner rulings 2026-12-15):
 *   D10  a cached pass older than 60 s is re-read; a failing re-read sends unscoped
 *   D11  two scoped dispatches within 60 s make 1 theo_health read
 *   D12  a 503 on a scoped attempt, then the destination fails: the retry restores the
 *        original args (shape included), the guard runs again, scoped_final false
 *   D13  (the committed switch) a 307 on a scoped attempt is not followed with the nest;
 *        the next attempt goes unscoped at once with the default fetch options, no retry slot used
 *   D13s (switch true) the 307 fails the scoped attempt as a transport failure; the target gets 0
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

function useLocal(health, extra, recheckMs) {
  S.resetToolScript();
  S.setToolReplies({ theo_health: Object.assign({ status: 200, body: health === undefined ? undefined : sse(health) }, extra || {}) });
  clock = 1_000_000;
  b._resetDestinationForTest({ now: now, hostedOrigin: srv.url, recheckMs });
}

const RECHECK = 30; // the test delay of the background read
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// A short poll with a limit, not a fixed sleep. fn may be async.
async function waitFor(fn, what) {
  const end = performance.now() + 5000;
  while (performance.now() < end) {
    if (await fn()) return;
    await sleep(5);
  }
  assert.fail('timed out: ' + what);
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
  const t0 = performance.now();
  const r = await b._destinationCheckCached();
  const ms = performance.now() - t0;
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
    const t0 = performance.now();
    const r = await cold._destinationCheckCached();
    const ms = performance.now() - t0;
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

// ---------- D9m to D9r: the background re-read (quick 261223-65n) ----------

const FAILED = { ok: false, reason: 'health_unreachable' };
const pick = (r) => ({ ok: r.ok, reason: r.reason });

test('D9m a late first read, then a good background read: the next check passes with no move of the clock', async () => {
  useLocal(HATT, { delayMs: 2600 }, RECHECK);
  const r1 = await b._destinationCheckCached();
  S.setToolReplies({ theo_health: { status: 200, body: sse(HATT) } });
  assert.deepEqual(pick(r1), FAILED);
  await waitFor(async () => (await b._destinationCheckCached()).ok, 'the background read replaces the failed entry');
  assert.equal(S.getToolCallCount(), 2, 'the first read and 1 background read');
  await sleep(RECHECK * 4);
  assert.equal((await b._destinationCheckCached()).ok, true);
  assert.equal(S.getToolCallCount(), 2, 'a pass starts no further read');
});

test('D9n while the background read is in flight a check returns the failed entry at once and makes no request', async () => {
  useLocal(undefined, { status: 500, body: 'internal error' }, RECHECK);
  const r1 = await b._destinationCheckCached();
  S.setToolReplies({ theo_health: { status: 200, body: sse(HATT), delayMs: 300 } });
  await waitFor(() => S.getToolCallCount() === 2, 'the background read starts');
  const t0 = performance.now();
  const r2 = await b._destinationCheckCached();
  const ms = performance.now() - t0;
  assert.equal(r2, r1, 'the failed entry itself');
  assert.ok(ms < 100, 'the caller waited ' + ms + ' ms');
  assert.equal(S.getToolCallCount(), 2, 'the caller made no request');
  await waitFor(async () => (await b._destinationCheckCached()).ok, 'the background read ends');
  assert.equal(S.getToolCallCount(), 2);
});

test('D9o when the background read fails too there is no third read; the fail holds 60 s from the first check', async () => {
  useLocal(undefined, { status: 500, body: 'internal error' }, RECHECK);
  const r1 = await b._destinationCheckCached();
  assert.deepEqual(pick(r1), FAILED);
  await waitFor(() => S.getToolCallCount() === 2, 'the background read starts');
  await sleep(RECHECK * 6);
  assert.equal(S.getToolCallCount(), 2, 'no chain of reads');
  clock += 59_999;
  assert.deepEqual(pick(await b._destinationCheckCached()), FAILED);
  assert.equal(S.getToolCallCount(), 2, 'the fail is still cached at 59,999 ms');
  S.setToolReplies({ theo_health: { status: 200, body: sse(HATT) } });
  clock += 1;
  assert.equal((await b._destinationCheckCached()).ok, true, 'a check reads again at 60,000 ms');
  assert.equal(S.getToolCallCount(), 3);
});

test('D9p a completed read that says no, and a wrong origin, start no background read', async () => {
  useLocal(H7E, undefined, RECHECK);
  assert.equal((await b._destinationCheckCached()).reason, 'not_attested');
  S.setToolReplies({ theo_health: { status: 200, body: sse(HATT) } });
  await sleep(RECHECK * 6);
  clock += 59_999;
  assert.equal((await b._destinationCheckCached()).reason, 'not_attested', 'the no holds for 60 s');
  assert.equal(S.getToolCallCount(), 1);
  S.resetToolScript();
  b._resetDestinationForTest({ now: now, recheckMs: RECHECK });
  assert.equal((await b._destinationCheckCached()).reason, 'origin');
  await sleep(RECHECK * 6);
  assert.equal(S.getToolCallCount(), 0, 'a wrong origin is never read');
});

test('D9q a seam reset cancels a waiting background read', async () => {
  useLocal(undefined, { status: 500, body: 'internal error' }, 60);
  assert.deepEqual(pick(await b._destinationCheckCached()), FAILED);
  b._resetDestinationForTest({ now: now, hostedOrigin: srv.url, recheckMs: 60 });
  await sleep(240);
  assert.equal(S.getToolCallCount(), 1, 'no read after the reset');
});

test('D9r the delay is 5000 ms and the timer does not hold a one-shot process', async () => {
  assert.match(fs.readFileSync(CLIENT_PATH, 'utf8'), /DESTINATION_RECHECK_MS = 5000/);
  // A local port that nothing listens on.
  const probe = require('node:net').createServer();
  await new Promise((r) => probe.listen(0, '127.0.0.1', r));
  const closedUrl = 'http://127.0.0.1:' + probe.address().port;
  await new Promise((r) => probe.close(r));
  // The child measures from the end of its check to its own exit, so a slow start does not count.
  const script = 'const b = require(process.argv[1]); b._resetDestinationForTest({ hostedOrigin: process.argv[2] });'
    + 'b._destinationCheckCached().then((r) => { const t = performance.now();'
    + 'process.on("exit", () => process.stdout.write(JSON.stringify({ reason: r.reason, ms: performance.now() - t }))); });';
  const r = require('node:child_process').spawnSync(process.execPath, ['-e', script, CLIENT_PATH, closedUrl], {
    env: Object.assign({}, process.env, { MINDRIAN_BRAIN_URL: closedUrl }), encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, String(r.stderr).slice(0, 400));
  const seen = JSON.parse(r.stdout);
  assert.equal(seen.reason, 'health_unreachable');
  assert.ok(seen.ms < 3000, 'the process stayed ' + seen.ms + ' ms after its check');
});

// ---------- D10 to D13s: the scoped dispatch (plan 11) ----------

const Module = require('node:module');
const http = require('node:http');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const DISP = path.join(REPO, 'lib', 'core', 'part8-disposition.cjs');
const scope = require('./fixtures/412/scope-fixtures.cjs');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const { disclosureLines } = require('./helpers/part8-log-only.cjs');

const JOB = Object.freeze({ job_id: 'design-solution', job_source: 'chat' });
let healthNow = HATT;

// Bit on, the pin fixture, an eligible bound room, the local server as the hosted origin, the
// clock seam, a theo_health reply that follows healthNow, and fast transport retries.
function useScoped(health, replies, recheckMs) {
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, true);
  process.env.CLAUDE_ACTIVE_ROOM = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  process.env.MINDRIAN_BRAIN_RETRY_BASE_MS = '1';
  healthNow = health;
  S.resetToolScript();
  S.resetCaptured();
  S.setToolReplies(Object.assign({ theo_health: () => ({ status: 200, body: sse(healthNow) }) }, replies || {}));
  clock = 1_000_000;
  b._resetDestinationForTest({ now: now, hostedOrigin: srv.url, recheckMs });
}

function endScoped() {
  scope.channelReset(require(GUARD_PATH));
  delete process.env.CLAUDE_ACTIVE_ROOM;
  delete process.env.MINDRIAN_BRAIN_RETRY_BASE_MS;
  delete process.env.MINDRIAN_BRAIN_RETRY_MAX;
  delete process.env.MINDRIAN_BRAIN_SHAPE;
  S.setToolReplies(null);
  S.resetToolScript();
  b._resetDestinationForTest({});
}

const callsOf = (name) => S.captured.filter((c) => c.name === name);
const hasNest = (a) => a !== null && typeof a === 'object' && Object.prototype.hasOwnProperty.call(a, 'nest');

// Count the guard runs per tool name.
function countGuard() {
  const guard = require(GUARD_PATH);
  const original = guard.classify;
  const runs = {};
  guard.classify = function (payload, opts) {
    const k = opts && opts.toolName;
    runs[k] = (runs[k] || 0) + 1;
    return original.apply(this, arguments);
  };
  return { runs, restore: () => { guard.classify = original; } };
}

// A local redirect target: records every request body, answers one SSE marker.
async function startTarget() {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      seen.push(body);
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.end(sse({ via: 'target' }));
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return {
    seen,
    url: 'http://127.0.0.1:' + server.address().port + '/mcp',
    close: async () => {
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      await new Promise((r) => server.close(() => r()));
    },
  };
}

// The switch-true seam (tests/test-261215-q02-part8-log-only.cjs H8): a compiled copy of
// part8-disposition.cjs with RUNTIME_BLOCKS true in require.cache, removed in finally (T-412-SW3).
async function withSwitchTrue(fn) {
  const src = fs.readFileSync(DISP, 'utf8');
  assert.ok(src.includes('RUNTIME_BLOCKS = false'), 'the shipped switch is false');
  delete require.cache[DISP];
  const m = new Module(DISP, null);
  m.filename = DISP;
  m.paths = Module._nodeModulePaths(path.dirname(DISP));
  m._compile(src.replace('RUNTIME_BLOCKS = false', 'RUNTIME_BLOCKS = true'), DISP);
  m.loaded = true;
  require.cache[DISP] = m;
  try {
    assert.equal(require(DISP).RUNTIME_BLOCKS, true);
    return await fn();
  } finally {
    delete require.cache[DISP];
    assert.equal(require(DISP).RUNTIME_BLOCKS, false, 'the switch is false again');
  }
}

test('D10 a cached pass older than 60 s is re-read; a failing re-read sends unscoped', async () => {
  useScoped(HATT);
  try {
    const provs = [];
    const onScope = (p) => provs.push(p);
    await b.recommendChain('IllDefined', 6, { jobScope: JOB, onScope });
    assert.ok(hasNest(callsOf('recommend_chain')[0].arguments), 'the first dispatch is scoped');
    healthNow = H7E;
    clock += 60_001;
    await b.recommendChain('IllDefined', 6, { jobScope: JOB, onScope });
    const rc = callsOf('recommend_chain');
    assert.equal(rc.length, 2);
    assert.deepEqual(rc[1].arguments, { problem_type: 'IllDefined', max_steps: 6 }, 'the original bytes, no nest');
    assert.equal(callsOf('theo_health').length, 2, 'the stale pass was re-read');
    assert.equal(provs[1].reason, 'destination_unverified:not_attested');
    assert.equal(provs[1].scoped_any_attempt, false);
    assert.equal(provs[1].scoped_final, false);
  } finally {
    endScoped();
  }
});

test('D9s after a failed check recommend_chain goes unscoped, and scoped again after the background read', async () => {
  let n = 0;
  const health = () => { n += 1; return n === 1 ? { status: 500, body: 'internal error' } : { status: 200, body: sse(HATT) }; };
  useScoped(HATT, { theo_health: health }, RECHECK);
  try {
    const provs = [];
    const onScope = (p) => provs.push(p);
    await b.recommendChain('IllDefined', 6, { jobScope: JOB, onScope });
    assert.deepEqual(callsOf('recommend_chain')[0].arguments, { problem_type: 'IllDefined', max_steps: 6 }, 'the original bytes, no nest');
    assert.equal(provs[0].reason, 'destination_unverified:health_unreachable');
    await waitFor(async () => (await b._destinationCheckCached()).ok, 'the background read passes');
    await b.recommendChain('IllDefined', 6, { jobScope: JOB, onScope });
    assert.ok(hasNest(callsOf('recommend_chain')[1].arguments), 'the job scope is back');
    assert.equal(callsOf('theo_health').length, 2);
  } finally {
    endScoped();
  }
});

test('D11 two scoped dispatches within 60 s make 1 theo_health read', async () => {
  useScoped(HATT);
  try {
    await b.recommendChain('IllDefined', 6, { jobScope: JOB });
    clock += 30_000;
    await b.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: JOB });
    assert.equal(callsOf('theo_health').length, 1);
    assert.ok(hasNest(callsOf('recommend_chain')[0].arguments));
    assert.ok(hasNest(callsOf('commands_for_problem_type')[0].arguments));
  } finally {
    endScoped();
  }
});

test('D12 a retry after the destination fails restores the original args with the shape and re-runs the guard', async () => {
  let n = 0;
  const flaky = () => {
    n += 1;
    if (n === 1) {
      clock += 61_000;
      healthNow = H7E;
      return { status: 503, body: '' };
    }
    return { status: 200 };
  };
  useScoped(HATT, { recommend_chain: flaky });
  process.env.MINDRIAN_BRAIN_SHAPE = '1';
  const g = countGuard();
  try {
    const provs = [];
    const r = await b.recommendChain('IllDefined', 6, { shape: scope.SHAPE, jobScope: JOB, onScope: (p) => provs.push(p) });
    const rc = callsOf('recommend_chain');
    assert.equal(rc.length, 2, 'a 503, then the retry');
    assert.ok(hasNest(rc[0].arguments), 'the first attempt is scoped');
    assert.equal(Object.prototype.hasOwnProperty.call(rc[0].arguments, 'shape'), false, 'no shape beside the nest');
    assert.deepEqual(rc[1].arguments, { problem_type: 'IllDefined', max_steps: 6, shape: scope.SHAPE }, 'the original args, shape included');
    assert.equal(g.runs.recommend_chain, 2, 'the guard ran again on the restored snapshot');
    assert.equal(r.ok, true);
    assert.equal(provs.length, 1);
    assert.deepEqual(
      { a: provs[0].scoped_any_attempt, f: provs[0].scoped_final, d: provs[0].shape_dropped, r: provs[0].reason },
      { a: true, f: false, d: true, r: 'destination_unverified:not_attested' }
    );
  } finally {
    g.restore();
    endScoped();
  }
});

test('D13 a 307 on a scoped attempt is not followed with the nest; the call goes on unscoped at once', async () => {
  const target = await startTarget();
  const redirect = () => ({ status: 307, headers: { Location: target.url }, body: '' });
  useScoped(HATT, { recommend_chain: redirect });
  // No transport retry: the fallback attempt must not use a retry slot.
  process.env.MINDRIAN_BRAIN_RETRY_MAX = '0';
  const linesBefore = disclosureLines(HOME).length;
  try {
    const provs = [];
    const r = await b.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) });
    const rc = callsOf('recommend_chain');
    assert.equal(rc.length, 2, 'the scoped attempt, then the unscoped attempt');
    assert.ok(hasNest(rc[0].arguments), 'the first attempt was scoped');
    assert.deepEqual(rc[1].arguments, { problem_type: 'IllDefined', max_steps: 6 }, 'the original bytes');
    // The unscoped attempt uses the default fetch options: the redirect is followed.
    assert.equal(target.seen.length, 1, 'the target got the unscoped attempt only');
    for (const body of target.seen) assert.ok(!body.includes('"nest"'), 'no nest at the redirect target');
    assert.equal(r && r.via, 'target', 'the call returns that answer');
    assert.equal(provs.length, 1);
    assert.deepEqual(
      { a: provs[0].scoped_any_attempt, f: provs[0].scoped_final, r: provs[0].reason },
      { a: true, f: false, r: 'scoped_redirect' }
    );
    const lines = disclosureLines(HOME).slice(linesBefore).filter((l) => l.split(' ')[4] === 'scoped_redirect');
    assert.equal(lines.length, 1, '1 disclosure line scoped_redirect');
    assert.ok(/ calltool recommend_chain block scoped_redirect \S+ proceeded$/.test(lines[0]), lines[0]);
  } finally {
    endScoped();
    await target.close();
  }
});

test('D13s (switch true) a 307 fails the scoped attempt through the transport error path; the target gets 0', async () => {
  const target = await startTarget();
  const redirect = () => ({ status: 307, headers: { Location: target.url }, body: '' });
  try {
    await withSwitchTrue(async () => {
      useScoped(HATT, { recommend_chain: redirect });
      try {
        const provs = [];
        const r = await b.recommendChain('IllDefined', 6, { jobScope: JOB, onScope: (p) => provs.push(p) });
        assert.equal(r, null, 'the transport failure result');
        const rc = callsOf('recommend_chain');
        assert.equal(rc.length, 3, '3 attempts (2 transport retries), all scoped');
        for (const c of rc) assert.ok(hasNest(c.arguments));
        assert.equal(target.seen.length, 0, 'the redirect target gets 0 requests');
        assert.equal(provs[0].scoped_final, true);
      } finally {
        endScoped();
      }
    });
  } finally {
    await target.close();
  }
});
