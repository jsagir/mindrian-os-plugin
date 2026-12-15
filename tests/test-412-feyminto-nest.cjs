#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 12: FeyMinto sends the nest job on the two ranked reads only (design 5.3).
 *
 *   F1 (JOBK-29) with a job available, find_frameworks_for_problem_type sends exactly {problem_type};
 *      commands_for_problem_type and recommend_chain carry the minted nest block.
 *   F2 (JOBK-09, FeyMinto half) a scoped answer with nest.status mismatch or refused gets exactly one
 *      unscoped call; nest_provenance holds canon_mismatch:<reason> or theo_refused:<reason>; the face
 *      shows the unscoped chain; no file appears in the temp HOME or the room.
 *   F3 handles_on_wire is a list of strings and holds 'nest' only when an attempt carried the block;
 *      handles_fingerprint and nest_provenance never see a request_id.
 *   F4 nestHandles gives the declared job of a custom section (no CORE_SECTIONS check on the wire path).
 *   F5 scopedWithFallback: the closed reason codes, one unscoped call, no loop.
 *
 * The channel bit is on only through the guard seam (data/ is never written). node:test, CJS.
 * Isolated HOME and rooms home. Fixtures are invented and hold no room text. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-feyminto-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
process.env.MINDRIAN_BRAIN_RETRY_BASE_MS = '1';
process.env.MINDRIAN_BRAIN_RETRY_MAX = '0';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;

const REPO = path.resolve(__dirname, '..');
const THEO_ASK = path.join(REPO, 'lib', 'core', 'feyminto', 'theo-ask.cjs');
const THEO_FACE = path.join(REPO, 'lib', 'core', 'feyminto', 'theo-face.cjs');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const capture = require('./helpers/brain-capture-server.cjs');
const { recordFetch } = require('./fixtures/412/capture-baseline.cjs');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const scope = require('./fixtures/412/scope-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');

const IDENTITY_OK = Object.freeze({ ok: true, room_id: 'room-fixture', repaired: false });
const HANDLES = Object.freeze({ problem_type: 'IllDefined', section_kind: 'solution-design', job_id: 'design-solution', frameworks: Object.freeze([]) });
const NOW = () => '2026-12-16T00:00:00.000Z';
const SCOPED_CHAIN = [{ step: 1, framework: 'Scoped Only Frame' }];
const UNSCOPED_CHAIN = [{ step: 1, framework: 'Four Lenses' }, { step: 2, framework: 'Red Teaming' }];

let started = null;
let bc = null;
let room = null;

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-feyminto-key';
  bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
  bc._test.sessionCache.clear();
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
});

function ask() { return require(THEO_ASK); }

// Bit on (unless bit is false), an eligible bound room, the pin fixture and an attested health.
async function withScope(o, fn) {
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, o.bit !== false);
  room = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  process.env.CLAUDE_ACTIVE_ROOM = room;
  capture.setToolReplies(Object.assign({ theo_health: { status: 200, body: scope.sse(HATT) } }, o.replies || {}));
  bc._resetDestinationForTest({ hostedOrigin: started.url });
  try {
    return await fn();
  } finally {
    scope.channelReset(guard);
    delete process.env.CLAUDE_ACTIVE_ROOM;
    capture.setToolReplies(null);
    capture.resetToolScript();
    bc._resetDestinationForTest({});
  }
}

async function askRecorded(handles, deps) {
  const rec = recordFetch();
  try {
    const r = await ask().askTheoForNest(handles, Object.assign({ now: NOW }, deps || {}));
    return { r, bodies: rec.bodies };
  } finally {
    rec.restore();
  }
}

function hasNest(body) {
  return Object.prototype.hasOwnProperty.call(scope.argsOf(body), 'nest');
}

// Every file under a folder (relative paths, sorted).
function filesUnder(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(path.relative(TMP, p));
    }
  };
  walk(dir);
  return out.sort();
}

test('F1 (JOBK-29): find_frameworks sends exactly {problem_type}; the two ranked reads carry nest', async () => {
  await withScope({}, async () => {
    const { r, bodies } = await askRecorded(HANDLES, { section: 'solution-design' });
    assert.equal(r.asked, true);
    const ff = scope.bodiesFor(bodies, 'find_frameworks_for_problem_type');
    assert.equal(ff.length, 1);
    assert.deepEqual(scope.argsOf(ff[0]), { problem_type: 'IllDefined' }, 'find_frameworks body is exactly {problem_type}');
    for (const tool of ['commands_for_problem_type', 'recommend_chain']) {
      const b = scope.bodiesFor(bodies, tool);
      assert.equal(b.length, 1, tool + ': 1 request');
      const a = scope.argsOf(b[0]);
      assert.deepEqual(a.nest && a.nest.job_id, 'design-solution', tool + ' carries the job');
      assert.equal(a.nest.section_kind, 'solution-design');
    }
    assert.ok(Array.isArray(r.nest_provenance), 'nest_provenance is a list');
    assert.deepEqual(r.nest_provenance.map((p) => p.tool), ['commands_for_problem_type', 'recommend_chain']);
    for (const p of r.nest_provenance) {
      assert.equal(p.scoped_final, true);
      assert.equal(p.reason, null);
      assert.equal(p.job_source, 'nest');
    }
  });
});

function mismatchReplies(status, reason) {
  return {
    recommend_chain: (args) => ({
      status: 200,
      body: scope.sse(Object.prototype.hasOwnProperty.call(args, 'nest')
        ? { chain: SCOPED_CHAIN, nest: { status, reason, job_id: 'design-solution' } }
        : { chain: UNSCOPED_CHAIN }),
    }),
  };
}

for (const [status, reason, code] of [
  ['mismatch', 'job_not_in_canon', 'canon_mismatch:job_not_in_canon'],
  ['refused', 'build_not_attested', 'theo_refused:build_not_attested'],
]) {
  test('F2 (JOBK-09): ' + status + ' ' + reason + ' gives one unscoped call and ' + code, async () => {
    await withScope({ replies: mismatchReplies(status, reason) }, async () => {
      const filesBefore = filesUnder(TMP);
      const { r, bodies } = await askRecorded(HANDLES, { section: 'solution-design' });
      const rc = scope.bodiesFor(bodies, 'recommend_chain');
      assert.equal(rc.length, 2, 'exactly 2 recommend_chain dispatches');
      assert.equal(hasNest(rc[0]), true, 'the first is scoped');
      assert.equal(hasNest(rc[1]), false, 'the second is unscoped');
      assert.deepEqual(scope.argsOf(rc[1]), { problem_type: 'IllDefined', max_steps: 6 }, 'the unscoped bytes');
      assert.equal(scope.bodiesFor(bodies, 'commands_for_problem_type').length, 1, 'the other ranked read is not repeated');
      const route = r.nest_provenance.find((p) => p.tool === 'recommend_chain');
      assert.equal(route.reason, code);
      assert.deepEqual(r.results.route, UNSCOPED_CHAIN, 'the unscoped chain is kept');
      const face = require(THEO_FACE).renderTheoFace({ identity: IDENTITY_OK, section: 'solution-design', ask: r, now: NOW });
      assert.ok(face.body.includes('Four Lenses') && face.body.includes('Red Teaming'), 'the face shows the unscoped chain');
      assert.equal(face.body.includes('Scoped Only Frame'), false, 'the refused scoped chain is not shown');
      assert.equal(face.body.includes('Frameworks: Theo returned none.'), false, 'never an empty chain');
      assert.deepEqual(filesUnder(TMP), filesBefore, 'no file appears in the temp HOME or the room');
    });
  });
}

test('F3: handles_on_wire is strings and holds nest only when scoped; no request_id in the result', async () => {
  const handles = Object.assign({}, HANDLES);
  await withScope({}, async () => {
    const { r } = await askRecorded(handles, { section: 'solution-design' });
    assert.ok(Array.isArray(r.handles_on_wire) && r.handles_on_wire.every((k) => typeof k === 'string'), 'a list of key names');
    assert.ok(r.handles_on_wire.includes('nest'), 'nest is named when the block went out');
    assert.equal(r.handles_fingerprint, ask().handlesFingerprint(handles), 'the fingerprint is over the local handles only');
    assert.equal(JSON.stringify(r).includes('request_id'), false, 'no request_id anywhere in the ask result');
  });
  await withScope({ bit: false }, async () => {
    const { r, bodies } = await askRecorded(handles, { section: 'solution-design' });
    assert.equal(r.handles_on_wire.includes('nest'), false, 'no nest when the channel is off');
    assert.equal(bodies.some(hasNest), false, 'no body carries nest');
    assert.deepEqual(r.nest_provenance.map((p) => p.reason), ['channel_off', 'channel_off']);
  });
  // No job at all: the ranked reads are unscoped and say no_job.
  await withScope({}, async () => {
    const { r, bodies } = await askRecorded({ problem_type: 'IllDefined', frameworks: [] }, {});
    assert.equal(bodies.some(hasNest), false);
    assert.deepEqual(r.nest_provenance.map((p) => p.reason), ['no_job', 'no_job']);
    assert.equal(r.handles_on_wire.includes('nest'), false);
  });
  // A job that is not on the pinned list is never offered to callTool.
  await withScope({}, async () => {
    const { r, bodies } = await askRecorded({ problem_type: 'IllDefined', job_id: 'custom-job', frameworks: [] }, {});
    assert.equal(bodies.some(hasNest), false);
    assert.deepEqual(r.nest_provenance.map((p) => p.reason), ['job_not_pinned', 'job_not_pinned']);
  });
});

test('F4: a custom section with a declared job yields the job; CORE_SECTIONS is not read in nestHandles', () => {
  const dir = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  fs.mkdirSync(path.join(dir, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.mindrian', 'section-jobs.json'), JSON.stringify({
    schema: 'mos.room-section-jobs/1',
    sections: { 'lab-notes': { job_id: 'design-solution', ratified_by: 'navigator', ratified_at: '2026-12-01' } },
  }));
  const h = ask().nestHandles({ section: 'lab-notes', roomDir: dir, identity: IDENTITY_OK, triple: null, roomRung: 'IllDefined', frameworksInPlay: [] });
  assert.equal(h.ok, true);
  assert.equal(h.handles.job_id, 'design-solution', 'the declared job of a custom section');
  assert.equal('section_kind' in h.handles, false, 'a custom slug is never a section_kind handle');
  const src = fs.readFileSync(THEO_ASK, 'utf8');
  const start = src.indexOf('function nestHandles');
  const body = src.slice(start, src.indexOf('\n}\n', start)).split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  assert.equal(body.includes('CORE_SECTIONS'), false, 'nestHandles does not read CORE_SECTIONS');
});

test('F5: scopedWithFallback maps the closed codes and makes one unscoped call, never a loop', async () => {
  const { scopedWithFallback } = ask();
  assert.equal(typeof scopedWithFallback, 'function');
  const cases = [
    ['mismatch', 'unknown_section', 'canon_mismatch:unknown_section'],
    ['mismatch', 'job_not_in_canon', 'canon_mismatch:job_not_in_canon'],
    ['mismatch', 'pair_not_primary', 'canon_mismatch:pair_not_primary'],
    ['mismatch', 'something new', 'canon_mismatch:other'],
    ['refused', 'build_not_attested', 'theo_refused:build_not_attested'],
    ['refused', undefined, 'theo_refused:other'],
  ];
  for (const [status, reason, code] of cases) {
    let scoped = 0;
    let unscoped = 0;
    const out = await scopedWithFallback(async () => { scoped++; return { chain: [], nest: { status, reason } }; }, async () => { unscoped++; return { chain: [1] }; });
    assert.deepEqual(out, { result: { chain: [1] }, fallback: code }, status + ' ' + reason);
    assert.deepEqual([scoped, unscoped], [1, 1]);
  }
  for (const res of [{ chain: [2], nest: { status: 'ok' } }, { chain: [2] }, null, { error: 'egress_blocked' }]) {
    let unscoped = 0;
    const out = await scopedWithFallback(async () => res, async () => { unscoped++; return {}; });
    assert.deepEqual(out, { result: res, fallback: null });
    assert.equal(unscoped, 0, 'no unscoped call for ' + JSON.stringify(res));
  }
  // The unscoped answer is never checked again: one fallback, no loop.
  let calls = 0;
  const loop = await scopedWithFallback(async () => { calls++; return { nest: { status: 'mismatch', reason: 'job_not_in_canon' } }; },
    async () => { calls++; return { nest: { status: 'mismatch', reason: 'job_not_in_canon' } }; });
  assert.equal(calls, 2);
  assert.equal(loop.fallback, 'canon_mismatch:job_not_in_canon');
});
