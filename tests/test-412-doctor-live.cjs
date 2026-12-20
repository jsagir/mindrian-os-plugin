'use strict';
/*
 * tests/test-412-doctor-live.cjs: Phase 412 plan 10 (JOBK-13, design 5.6, E9, D-04, R4, O1).
 *
 * The doctor --brain-smoke live checks:
 *   L1 attested health + matching vocabulary and canon sha: destination_verified pass, theo-method-pin-live ok.
 *   L2 the recorded 7e28c4ad health: destination_verified not_attested.
 *   L3 a vocabulary sha drift: theo-method-pin-live warn naming the vocabulary sha.
 *   L4 a canon sha drift: theo-method-pin-live warn naming the canon sha.
 *   L4b a pin without nest_contract (the committed pin until plan 18): the canon sha is reported as not pinned.
 *   L5 the personas drift (R4, O1): section-job-canon-drift warn naming personas; theo-method-pin-live stays ok.
 *   L6 a rejected and a hung theo_health: destination_verified health_unreachable; the smoke verdict is unchanged.
 *   L7 L1 to L6 open no socket: the file re-runs itself under the net-guard-381 preload and the log stays empty.
 *
 * Every Theo read is a mock (opts.mockTheoHealth, opts.mockVocabularySnapshot). The pin module reads a fixture pin
 * through the pinPath and _refresh seams (opts.pinCheckCtx) with a stubbed validator until plan 18 widens it.
 * No em dash and no en dash (house rule).
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const FIX = path.join(REPO, 'tests', 'fixtures', '412');
const NET_GUARD = path.join(REPO, 'tests', 'helpers', 'net-guard-381.cjs');
const CHILD = process.env.MOS_412_DOCTOR_LIVE_CHILD === '1';

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-412-doctor-live-'));
process.env.HOME = path.join(TMP, 'home');
fs.mkdirSync(process.env.HOME, { recursive: true });
delete process.env.MINDRIAN_BRAIN_URL;

const { checkBrainSmoke } = require(path.join(REPO, 'lib', 'core', 'doctor', 'class-m-brain-smoke.cjs'));
const pinModule = require(path.join(REPO, 'lib', 'core', 'doctor', 'theo-method-pin-module.cjs'));

const HOSTED = 'https://theo-mcp.onrender.com';
const read = (name) => JSON.parse(fs.readFileSync(path.join(FIX, name), 'utf8'));
const HEALTH_ATTESTED = read('health-attested.json');
const HEALTH_7E28 = read('health-7e28c4ad.json');
const PIN_FIXTURE = read('pin-nest-contract.json');

// The fixture pin with the build sha of the attested health, so L1 can match on all three shas.
function writePin(mutate) {
  const pin = JSON.parse(JSON.stringify(PIN_FIXTURE));
  pin.theo_stamp.build_sha = HEALTH_ATTESTED.build_stamp.sha;
  if (mutate) mutate(pin);
  const p = path.join(TMP, 'pin-' + Math.random().toString(16).slice(2) + '.json');
  fs.writeFileSync(p, JSON.stringify(pin, null, 2));
  return { pin, pinPath: p };
}

function stubRefresh(pinPath) {
  return { DEFAULT_PIN_PATH: pinPath, validateMethodPin: () => [], pinDriftErrors: () => [] };
}

function snapshot(sha) {
  return { status: 'ok', data: { vocabulary_sha256: sha }, cached: false };
}

function seams(extra) {
  return Object.assign({
    mockScopedServers: () => [],
    mockBrainUrl: () => HOSTED,
    mockInstallId: () => null,
    mockResolveRoot: () => ({ ok: true, root: '/fake/plugin/root', source: 'test' }),
    mockAvailable: () => true,
    mockSchema: async () => ({ ok: true }),
    mockSpawn: async () => ({ ok: true }),
    mockStats: async () => ({ nodes: 30000 }),
    mockQuery: async () => ({ ok: true }),
  }, extra);
}

function healthy(pinPath, pin, overrides) {
  const o = overrides || {};
  return seams({
    mockTheoHealth: o.health || (async () => JSON.parse(JSON.stringify(HEALTH_ATTESTED))),
    mockVocabularySnapshot: o.snapshot || (async () => snapshot(pin.vocabulary_sha256)),
    pinCheckCtx: { pinPath: pinPath, _refresh: stubRefresh(pinPath) },
    liveReadCapMs: o.cap,
  });
}

function point(result, id) {
  assert.ok(result && result.points && typeof result.points === 'object', 'the result carries points');
  const p = result.points[id];
  assert.ok(p && typeof p === 'object', 'the result carries the point ' + id);
  return p;
}

test('L1: attested health and matching shas give destination_verified pass and theo-method-pin-live ok', async () => {
  const { pin, pinPath } = writePin();
  const r = await checkBrainSmoke(healthy(pinPath, pin));
  assert.strictEqual(r.destination_verified, 'pass');
  assert.strictEqual(r.layers[0].payload.destination_verified, 'pass');
  const live = point(r, 'theo-method-pin-live');
  assert.strictEqual(live.status, 'ok', live.detail);
  assert.match(live.detail, /live build equal/);
});

test('L2: the recorded 7e28c4ad health gives destination_verified not_attested', async () => {
  const { pin, pinPath } = writePin();
  const r = await checkBrainSmoke(healthy(pinPath, pin, { health: async () => JSON.parse(JSON.stringify(HEALTH_7E28)) }));
  assert.strictEqual(r.destination_verified, 'not_attested');
  assert.strictEqual(r.layers[0].payload.destination_verified, 'not_attested');
});

test('L3: a vocabulary sha drift gives theo-method-pin-live warn naming the vocabulary sha', async () => {
  const { pin, pinPath } = writePin();
  const r = await checkBrainSmoke(healthy(pinPath, pin, { snapshot: async () => snapshot('a'.repeat(64)) }));
  const live = point(r, 'theo-method-pin-live');
  assert.strictEqual(live.status, 'warn');
  assert.match(live.detail, /vocabulary sha/);
  assert.doesNotMatch(live.detail, /canon sha/);
});

test('L4: a canon sha drift gives theo-method-pin-live warn naming the canon sha', async () => {
  const { pin, pinPath } = writePin();
  const health = JSON.parse(JSON.stringify(HEALTH_ATTESTED));
  health.nest_contract.canon_sha256 = 'b'.repeat(64);
  const r = await checkBrainSmoke(healthy(pinPath, pin, { health: async () => health }));
  const live = point(r, 'theo-method-pin-live');
  assert.strictEqual(live.status, 'warn');
  assert.match(live.detail, /canon sha/);
  assert.doesNotMatch(live.detail, /vocabulary sha/);
  assert.strictEqual(r.destination_verified, 'pass', 'a canon drift does not change the destination verdict');
});

test('L4b: a pin without nest_contract reports the canon sha as not pinned; every drift reason is listed', async () => {
  assert.strictEqual(typeof pinModule.compareCanonSha, 'function');
  assert.strictEqual(typeof pinModule.compareVocabularySha, 'function');
  const { pinPath } = writePin((p) => { delete p.nest_contract; p.theo_stamp.build_sha = 'c'.repeat(40); });
  const r = pinModule.check({
    pinPath: pinPath,
    _refresh: stubRefresh(pinPath),
    theoBuildSha: HEALTH_ATTESTED.build_stamp.sha,
    theoVocabularySha256: 'd'.repeat(64),
    theoCanonSha256: HEALTH_ATTESTED.nest_contract.canon_sha256,
  });
  assert.strictEqual(r.status, 'warn');
  assert.match(r.detail, /canon sha .*not pinned/);
  assert.match(r.detail, /vocabulary sha/);
  assert.match(r.detail, /live Theo build/);
  assert.strictEqual(pinModule.compareCanonSha({}, undefined), null, 'no live value: not comparable');
  assert.strictEqual(pinModule.compareVocabularySha({ vocabulary_sha256: 'e'.repeat(64) }, 'e'.repeat(64)), null);
});

test('L5: the personas drift is its own point; theo-method-pin-live stays ok', async () => {
  assert.strictEqual(typeof pinModule.checkSectionCanon, 'function');
  const { pin, pinPath } = writePin();
  const r = await checkBrainSmoke(healthy(pinPath, pin));
  const drift = point(r, 'section-job-canon-drift');
  assert.strictEqual(drift.status, 'warn');
  assert.match(drift.detail, /personas/);
  assert.doesNotMatch(drift.detail, /problem-definition/, 'only the sections that differ are named');
  assert.strictEqual(point(r, 'theo-method-pin-live').status, 'ok');

  const none = pinModule.checkSectionCanon({ schema: 'x' });
  assert.strictEqual(none.status, 'ok');
  assert.match(none.detail, /not comparable \(no pinned sections\)/);
});

test('L6: a rejected and a hung theo_health give health_unreachable and never change the smoke verdict', async () => {
  const { pin, pinPath } = writePin();
  const good = await checkBrainSmoke(healthy(pinPath, pin, { cap: 200 }));
  assert.strictEqual(good.ok, true, 'the healthy baseline passes every layer');
  const verdict = (res) => ({ ok: res.ok, layers: res.layers.map((l) => l.id + ':' + l.ok) });

  const rejected = await checkBrainSmoke(healthy(pinPath, pin, { cap: 200, health: async () => { throw new Error('down'); } }));
  assert.strictEqual(rejected.destination_verified, 'health_unreachable');
  assert.deepStrictEqual(verdict(rejected), verdict(good));

  const t0 = performance.now();
  const hung = await checkBrainSmoke(healthy(pinPath, pin, {
    cap: 200,
    health: () => new Promise(() => {}),
    snapshot: () => new Promise(() => {}),
  }));
  assert.ok(performance.now() - t0 < 5000, 'the hung read is cut by the class-m cap');
  assert.strictEqual(hung.destination_verified, 'health_unreachable');
  assert.deepStrictEqual(verdict(hung), verdict(good));
  assert.ok(hung.points && hung.points['theo-method-pin-live'], 'the pin point is still reported');
});

test('L3b: a build sha drift through class-m gives theo-method-pin-live warn naming the live Theo build', async () => {
  const { pin, pinPath } = writePin();
  const health = JSON.parse(JSON.stringify(HEALTH_ATTESTED));
  health.build_stamp.sha = 'f'.repeat(40);
  health.nest_no_forwarding.build_sha = 'f'.repeat(40);
  const r = await checkBrainSmoke(healthy(pinPath, pin, { health: async () => health }));
  assert.strictEqual(r.destination_verified, 'pass');
  const live = point(r, 'theo-method-pin-live');
  assert.strictEqual(live.status, 'warn');
  assert.match(live.detail, /live Theo build ffffffffffff differs/);
});

test('L6b: a failed vocabulary_snapshot is reported as a not-run compare and never changes the verdict', async () => {
  const { pin, pinPath } = writePin();
  const good = await checkBrainSmoke(healthy(pinPath, pin, { cap: 200 }));
  assert.strictEqual(good.ok, true, 'the healthy baseline passes every layer');
  for (const snap of [async () => { throw new Error('down'); }, () => new Promise(() => {}), async () => ({ status: 'theo_timeout', data: null })]) {
    const r = await checkBrainSmoke(healthy(pinPath, pin, { cap: 200, snapshot: snap }));
    assert.strictEqual(r.destination_verified, 'pass');
    assert.strictEqual(r.ok, good.ok);
    const live = point(r, 'theo-method-pin-live');
    assert.strictEqual(live.status, 'warn');
    assert.match(live.detail, /vocabulary sha could not be read/);
  }
});

test('L8: the production read path makes 1 capped theo_health and 1 uncached vocabulary_snapshot call with {}', async () => {
  const { pin, pinPath } = writePin();
  const calls = [];
  const fakeCallTool = async (tool, args, opts) => {
    calls.push({ tool, args, opts });
    if (tool === 'theo_health') return JSON.parse(JSON.stringify(HEALTH_ATTESTED));
    if (tool === 'vocabulary_snapshot') return { vocabulary_sha256: pin.vocabulary_sha256 };
    throw new Error('unexpected tool ' + tool);
  };
  const base = seams({ mockCallTool: fakeCallTool, pinCheckCtx: { pinPath: pinPath, _refresh: stubRefresh(pinPath) }, liveReadCapMs: 300 });
  const r = await checkBrainSmoke(base);
  assert.deepStrictEqual(calls.map((c) => c.tool), ['theo_health', 'vocabulary_snapshot']);
  for (const c of calls) {
    assert.deepStrictEqual(c.args, {}, 'each read sends {}');
    assert.strictEqual(c.opts.retryMax, 0);
    assert.strictEqual(c.opts.rateLimitRetries, 0);
    assert.strictEqual(c.opts.redirect, 'error');
    assert.strictEqual(c.opts.toolErrorNull, true);
    assert.strictEqual(c.opts.timeoutMs, 300);
    assert.ok(c.opts.signal instanceof AbortSignal);
  }
  assert.strictEqual(r.destination_verified, 'pass');
  assert.strictEqual(point(r, 'theo-method-pin-live').status, 'ok');

  await checkBrainSmoke(base);
  assert.strictEqual(calls.filter((c) => c.tool === 'vocabulary_snapshot').length, 2, 'a second run reads the vocabulary again');

  // A tool error result is null through toolErrorNull: health_unreachable, never pass.
  const nullRun = await checkBrainSmoke(seams({ mockCallTool: async () => null, pinCheckCtx: base.pinCheckCtx, liveReadCapMs: 300 }));
  assert.strictEqual(nullRun.destination_verified, 'health_unreachable');

  // A hung call is aborted at the cap.
  const signals = [];
  const t0 = performance.now();
  const hung = await checkBrainSmoke(seams({
    mockCallTool: (tool, args, opts) => { signals.push(opts.signal); return new Promise(() => {}); },
    pinCheckCtx: base.pinCheckCtx,
    liveReadCapMs: 200,
  }));
  assert.ok(performance.now() - t0 < 5000);
  assert.strictEqual(hung.destination_verified, 'health_unreachable');
  assert.strictEqual(signals.length, 1, 'no vocabulary read after an unreachable theo_health');
  assert.strictEqual(signals[0].aborted, true, 'the hung theo_health call is aborted at the cap');
});

test('L9: the pin is read once per run', async () => {
  const { pin, pinPath } = writePin();
  const realRead = fs.readFileSync;
  let reads = 0;
  fs.readFileSync = function (p) {
    if (p === pinPath) reads++;
    return realRead.apply(fs, arguments);
  };
  try {
    await checkBrainSmoke(healthy(pinPath, pin));
  } finally {
    fs.readFileSync = realRead;
  }
  assert.strictEqual(reads, 1);
});

test('L9b: an unreadable pin is read once per run', async () => {
  const pinPath = path.join(TMP, 'broken-pin.json');
  fs.writeFileSync(pinPath, '{ not json');
  const realRead = fs.readFileSync;
  let reads = 0;
  fs.readFileSync = function (p) {
    if (p === pinPath) reads++;
    return realRead.apply(fs, arguments);
  };
  let r;
  try {
    r = await checkBrainSmoke(seams({
      mockTheoHealth: async () => JSON.parse(JSON.stringify(HEALTH_ATTESTED)),
      mockVocabularySnapshot: async () => snapshot(PIN_FIXTURE.vocabulary_sha256),
      pinCheckCtx: { pinPath: pinPath, _refresh: stubRefresh(pinPath) },
    }));
  } finally {
    fs.readFileSync = realRead;
  }
  assert.strictEqual(reads, 1);
  assert.strictEqual(point(r, 'theo-method-pin-live').status, 'warn');
  assert.match(point(r, 'theo-method-pin-live').detail, /cannot be parsed/);
});

test('L10: the real callTool path against a local capture server', { skip: CHILD }, async () => {
  const S = require('./helpers/brain-capture-server.cjs');
  const CLIENT = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
  const srv = await S.startCaptureServer();
  const saved = require.cache[CLIENT];
  const savedUrl = process.env.MINDRIAN_BRAIN_URL;
  delete process.env.CLAUDE_CODE_SESSION_ID;
  process.env.MINDRIAN_BRAIN_URL = srv.url;
  delete require.cache[CLIENT];
  const local = require(CLIENT);
  require.cache[CLIENT] = saved;
  if (savedUrl === undefined) delete process.env.MINDRIAN_BRAIN_URL; else process.env.MINDRIAN_BRAIN_URL = savedUrl;
  const sse = (obj, isError) => 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 1, result: Object.assign(isError ? { isError: true } : {}, { content: [{ type: 'text', text: JSON.stringify(obj) }] }) }) + '\n';
  const { pin, pinPath } = writePin();
  const run = (cap) => checkBrainSmoke(seams({ mockCallTool: local.callTool, pinCheckCtx: { pinPath: pinPath, _refresh: stubRefresh(pinPath) }, liveReadCapMs: cap || 3000 }));
  const reset = (replies) => { S.resetCaptured(); S.resetToolScript(); S.setToolReplies(replies); };
  try {
    reset({ theo_health: { status: 200, body: sse(HEALTH_ATTESTED) }, vocabulary_snapshot: { status: 200, body: sse({ vocabulary_sha256: pin.vocabulary_sha256 }) } });
    let r = await run();
    assert.deepStrictEqual(S.captured.map((c) => c.name), ['theo_health', 'vocabulary_snapshot']);
    assert.deepStrictEqual(S.captured.map((c) => c.arguments), [{}, {}], 'each request carries {}');
    assert.strictEqual(r.destination_verified, 'pass');
    assert.strictEqual(point(r, 'theo-method-pin-live').status, 'ok', point(r, 'theo-method-pin-live').detail);

    reset({ theo_health: { status: 200, body: sse(HEALTH_ATTESTED, true) } });
    r = await run();
    assert.strictEqual(r.destination_verified, 'health_unreachable', 'an isError reply never passes');
    assert.deepStrictEqual(S.captured.map((c) => c.name), ['theo_health'], 'no vocabulary read after an isError health');

    reset({ theo_health: { status: 429, headers: { 'Retry-After': '0' }, body: '' } });
    r = await run();
    assert.strictEqual(r.destination_verified, 'health_unreachable');
    assert.deepStrictEqual(S.captured.map((c) => c.name), ['theo_health'], 'a 429 is read once and no vocabulary read follows');

    reset({ theo_health: { status: 200, body: sse(HEALTH_ATTESTED), delayMs: 3000 } });
    const t0 = performance.now();
    r = await run(300);
    assert.ok(performance.now() - t0 < 2500, 'the slow read ends at the cap');
    assert.strictEqual(r.destination_verified, 'health_unreachable');
    assert.deepStrictEqual(S.captured.map((c) => c.name), ['theo_health']);
  } finally {
    S.setToolReplies(null);
    S.resetToolScript();
    await S.stopCaptureServer(srv.server);
  }
});

test('L11: theo_health without a canon sha reports that the canon compare did not run', async () => {
  const { pin, pinPath } = writePin();
  const health = JSON.parse(JSON.stringify(HEALTH_ATTESTED));
  delete health.nest_contract;
  const r = await checkBrainSmoke(healthy(pinPath, pin, { health: async () => health }));
  assert.strictEqual(r.destination_verified, 'pass');
  const live = point(r, 'theo-method-pin-live');
  assert.strictEqual(live.status, 'warn');
  assert.match(live.detail, /canon sha could not be read/);
});

test('L12: a vocabulary outage alone recommends a retry, not a re-pin', async () => {
  const { pin, pinPath } = writePin();
  const r = await checkBrainSmoke(healthy(pinPath, pin, { snapshot: async () => { throw new Error('down'); } }));
  const live = point(r, 'theo-method-pin-live');
  assert.strictEqual(live.status, 'warn');
  assert.doesNotMatch(live.detail, /canon snapshot refresh/);
  assert.match(live.detail, /again/);
  assert.ok(Array.isArray(live.action_lines) && live.action_lines.length === 1);
  assert.strictEqual(live.action_lines[0], pinModule.RETRY_LINE);
  assert.notStrictEqual(live.action_lines[0], pinModule.FIX_LINE);
});

test('L7: L1 to L6 open no socket under the net-guard-381 preload', { skip: CHILD }, () => {
  const log = path.join(TMP, 'net.log');
  const env = Object.assign({}, process.env, {
    NODE_OPTIONS: '--require ' + NET_GUARD,
    NET_GUARD_381_LOG: log,
    MOS_412_DOCTOR_LIVE_CHILD: '1',
  });
  const r = cp.spawnSync(process.execPath, [__filename], { cwd: REPO, encoding: 'utf8', env: env, timeout: 120000 });
  assert.strictEqual(r.status, 0, 'the child run passes under the net guard; ' + (r.stdout || '').slice(-2000) + (r.stderr || '').slice(-2000));
  const logged = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim() : '';
  assert.strictEqual(logged, '', 'no network call was logged');
});

test.after(() => {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
});
