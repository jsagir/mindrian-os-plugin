#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 08 (JOBK-08 no-job half, L10): with no job scope and no bound room, the tools/call
 * request bodies of callTool are byte-equal to the baseline strings recorded from commit 0ac2c2c81
 * by tests/fixtures/412/capture-baseline.cjs.
 *
 *   B1 recommendChain('IllDefined', 6), commands_for_problem_type and find_frameworks_for_problem_type.
 *   B2 theo_health, vocabulary_snapshot, method_recipe, brain_ask and normalize_framework_name.
 *
 * Plan 11 (JOBK-08, channel, destination and room legs): with a job scope the three job-bearing
 * reads still send the baseline bytes when
 *   B3 the channel bit is off (channel_off),
 *   B4 the destination is not attested (destination_unverified:not_attested),
 *   B5 the room is not eligible (clinical_room).
 * onScope reports the reason for the two ranked reads and is not called for find_frameworks. node:test, CJS. Fixtures are invented. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-bytes-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const capture = require('./helpers/brain-capture-server.cjs');
const { CALLS, recordFetch } = require('./fixtures/412/capture-baseline.cjs');
const BASELINE = require('./fixtures/412/baseline-requests.json');

const B1 = ['recommend_chain', 'commands_for_problem_type', 'find_frameworks_for_problem_type'];
const B2 = ['theo_health', 'vocabulary_snapshot', 'method_recipe', 'brain_ask', 'normalize_framework_name'];

let started = null;
let bc = null;

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-bytes-key';
  delete require.cache[BRAIN_CLIENT_PATH];
  bc = require(BRAIN_CLIENT_PATH);
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
});

async function bodyOf(key) {
  const call = CALLS.find((c) => c.key === key);
  assert.ok(call, 'a call is listed for ' + key);
  capture.resetCaptured();
  const rec = recordFetch();
  try {
    await call.run(bc);
  } finally {
    rec.restore();
  }
  assert.equal(rec.bodies.length, 1, key + ': exactly 1 tools/call body');
  return rec.bodies[0];
}

test('fixture: the baseline holds _base 0ac2c2c81 and 8 body strings', () => {
  assert.equal(BASELINE._base, '0ac2c2c81');
  const keys = Object.keys(BASELINE).filter((k) => k !== '_base');
  assert.deepEqual(keys.sort(), B1.concat(B2).sort());
  for (const k of keys) assert.equal(typeof BASELINE[k], 'string');
});

test('B1 (JOBK-08): the three job-bearing reads send the baseline bytes', async () => {
  for (const key of B1) {
    assert.equal(await bodyOf(key), BASELINE[key], key);
  }
});

test('B2 (JOBK-08): 5 other tools send the baseline bytes', async () => {
  for (const key of B2) {
    assert.equal(await bodyOf(key), BASELINE[key], key);
  }
});

// ---------- B3 to B5: scoped calls that must stay unscoped (plan 11) ----------

const scope = require('./fixtures/412/scope-fixtures.cjs');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');
const H7E = require('./fixtures/412/health-7e28c4ad.json');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const JOB = Object.freeze({ job_id: 'design-solution', job_source: 'chat' });

const SCOPED_CALLS = [
  ['recommend_chain', (c, o) => c.recommendChain('IllDefined', 6, o)],
  ['commands_for_problem_type', (c, o) => c.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, o)],
  ['find_frameworks_for_problem_type', (c, o) => c.callTool('find_frameworks_for_problem_type', { problem_type: 'IllDefined' }, o)],
];

// Make the three calls with a job scope under the given seam state; return {bodies, provs}.
async function scopedRun(o) {
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, o.bit);
  process.env.CLAUDE_ACTIVE_ROOM = makeRoom(ROOMS, { state: stateWith([o.domain || 'domain: unknown']) });
  capture.setToolReplies({ theo_health: { status: 200, body: scope.sse(o.health || HATT) } });
  bc._resetDestinationForTest({ hostedOrigin: started.url });
  const provs = [];
  const bodies = {};
  try {
    for (const [key, run] of SCOPED_CALLS) {
      const rec = recordFetch();
      try {
        await run(bc, { jobScope: JOB, onScope: (p) => provs.push(p) });
      } finally {
        rec.restore();
      }
      const b = scope.bodiesFor(rec.bodies, key);
      assert.equal(b.length, 1, key + ': 1 request');
      bodies[key] = b[0];
    }
  } finally {
    scope.channelReset(guard);
    delete process.env.CLAUDE_ACTIVE_ROOM;
    capture.setToolReplies(null);
    bc._resetDestinationForTest({});
  }
  return { bodies, provs };
}

function assertBaseline(r, reason) {
  for (const key of B1) assert.equal(r.bodies[key], BASELINE[key], key + ' sends the baseline bytes');
  assert.deepEqual(r.provs.map((p) => p.tool), ['recommend_chain', 'commands_for_problem_type'], 'onScope for the two ranked reads only');
  for (const p of r.provs) assert.equal(p.reason, reason);
}

test('B3 (JOBK-08): with a job scope and the channel bit off, the baseline bytes', async () => {
  assertBaseline(await scopedRun({ bit: false }), 'channel_off');
});

test('B4 (JOBK-08): with a job scope and an unattested destination, the baseline bytes', async () => {
  assertBaseline(await scopedRun({ bit: true, health: H7E }), 'destination_unverified:not_attested');
});

test('B5 (JOBK-08): with a job scope and an ineligible room, the baseline bytes', async () => {
  assertBaseline(await scopedRun({ bit: true, domain: 'domain: medicine' }), 'clinical_room');
});
