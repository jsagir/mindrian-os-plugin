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
 * Plan 11 appends B3 to B5 (the scoped legs). node:test, CJS. Fixtures are invented. No em-dashes.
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
