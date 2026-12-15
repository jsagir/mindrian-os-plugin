#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 12: the one job-key picker, jobScopeFor (design 5.3, OR-412-2, D-01).
 *
 *   J1 (JOBK-07) every presence combination of chatJobId, intentJobIds, nestJobId, goalJob and
 *      goalNestJobId: the first valid source wins in the order chat, nest, room; an invalid id
 *      falls through; one return shape {job_id, job_source, active_section}; 'explore' is valid.
 *   J2 (JOBK-11) with the channel bit on (test seam), the pin fixture, an eligible room and an
 *      attested destination, a scoped commands_for_problem_type dispatch carries the D-01
 *      section_kind of the job, whatever the active section is.
 *   J3 (JOBK-28 picker half) jobScopeFor gives the same output with the channel seam on and off,
 *      and its source text does not name the activation reader.
 *
 * node:test, CJS. Isolated HOME and rooms home. Fixtures are invented and hold no room text.
 * No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-jobscope-'));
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
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const capture = require('./helpers/brain-capture-server.cjs');
const { recordFetch } = require('./fixtures/412/capture-baseline.cjs');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const { PIN_FIXTURE } = require('./fixtures/412/guard-fixtures.cjs');
const scope = require('./fixtures/412/scope-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');

const PIN_DOC = JSON.parse(fs.readFileSync(PIN_FIXTURE, 'utf8'));
const PIN = Object.freeze({ user_job_ids: Object.freeze(PIN_DOC.user_job_ids.slice()) });
const PINNED = new Set(PIN.user_job_ids);

let started = null;
let bc = null;

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-jobscope-key';
  bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
  bc._test.sessionCache.clear();
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
});

function picker() {
  const m = require(THEO_ASK);
  assert.equal(typeof m.jobScopeFor, 'function', 'theo-ask exports jobScopeFor');
  return m.jobScopeFor;
}

// The design 5.3 order as a list of candidates; an invalid id falls through to the next one.
function expected(c) {
  const goal = c.goalJob && c.goalJob.state === 'set' ? c.goalJob.id : undefined;
  const intent = Array.isArray(c.intentJobIds) ? c.intentJobIds[0] : undefined;
  const order = [[c.chatJobId, 'chat'], [intent, 'chat'], [c.nestJobId, 'nest'], [goal, 'room'], [c.goalNestJobId, 'room']];
  for (const [id, src] of order) {
    if (typeof id === 'string' && PINNED.has(id)) return { job_id: id, job_source: src };
  }
  return { job_id: null, job_source: null };
}

function combos() {
  const out = [];
  for (const chatJobId of ['design-solution', 'not-a-job', undefined]) {
    for (const intentJobIds of [['understand-market'], ['not-a-job-either'], []]) {
      for (const nestJobId of ['find-problem', 'custom-job', undefined]) {
        for (const goalJob of [{ state: 'set', id: 'prepare-pitch' }, { state: 'set', id: 'bogus-goal' }, { state: 'unset' }, undefined]) {
          for (const goalNestJobId of ['model-business', 'bogus-nest', undefined]) {
            out.push({ chatJobId, intentJobIds, nestJobId, goalJob, goalNestJobId });
          }
        }
      }
    }
  }
  return out;
}

test('J1 (JOBK-07): first valid source wins (chat, nest, room); invalid ids fall through; one shape', () => {
  const jobScopeFor = picker();
  const all = combos();
  assert.ok(all.length > 300, 'combinations: ' + all.length);
  for (const c of all) {
    for (const activeSection of ['solution-design', 'lab-notes', undefined]) {
      const got = jobScopeFor(Object.assign({}, c, { activeSection, pin: PIN }));
      const want = expected(c);
      const label = JSON.stringify(c) + ' section ' + activeSection;
      assert.deepEqual(Object.keys(got), ['job_id', 'job_source', 'active_section'], 'one return shape: ' + label);
      assert.equal(got.job_id, want.job_id, 'job_id: ' + label);
      assert.equal(got.job_source, want.job_source, 'job_source: ' + label);
      assert.equal(got.job_id === null, got.job_source === null, 'both null together: ' + label);
      assert.equal(got.active_section, typeof activeSection === 'string' ? activeSection : null, 'active_section: ' + label);
    }
  }
  // 'explore' is a valid job for Theo.
  assert.deepEqual(jobScopeFor({ nestJobId: 'explore', pin: PIN }), { job_id: 'explore', job_source: 'nest', active_section: null });
  assert.deepEqual(jobScopeFor({ goalJob: { state: 'set', id: 'explore' }, pin: PIN }), { job_id: 'explore', job_source: 'room', active_section: null });
  // No input, a non-object input and a throwing getter all give the empty shape.
  const empty = { job_id: null, job_source: null, active_section: null };
  assert.deepEqual(jobScopeFor(), empty);
  assert.deepEqual(jobScopeFor('design-solution'), empty);
  const hostile = {};
  Object.defineProperty(hostile, 'chatJobId', { enumerable: true, get() { throw new Error('boom'); } });
  assert.deepEqual(jobScopeFor(hostile), empty);
  // Without a pin object, the guard pin reader decides validity (the seam points it at the fixture).
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, false);
  try {
    assert.deepEqual(jobScopeFor({ chatJobId: 'custom-job', nestJobId: 'find-problem' }), { job_id: 'find-problem', job_source: 'nest', active_section: null });
  } finally {
    scope.channelReset(guard);
  }
  // A pin object with a Set works the same as one with an array.
  assert.deepEqual(jobScopeFor({ nestJobId: 'find-problem', pin: { user_job_ids: new Set(['find-problem']) } }).job_id, 'find-problem');
  assert.deepEqual(jobScopeFor({ nestJobId: 'find-problem', pin: { user_job_ids: [] } }).job_id, null);
});

// Bit on, an eligible bound room, the pin fixture and an attested health at the local server.
async function withScope(fn) {
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, true);
  process.env.CLAUDE_ACTIVE_ROOM = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  capture.setToolReplies({ theo_health: { status: 200, body: scope.sse(HATT) } });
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

test('J2 (JOBK-11, D-01): section_kind on the wire follows from job_id alone', async () => {
  const jobScopeFor = picker();
  const cases = [['design-solution', 'solution-design'], ['understand-market', 'market-analysis'], ['prepare-pitch', 'strategy']];
  await withScope(async () => {
    for (const [job, kind] of cases) {
      for (const activeSection of ['personas', 'team-execution', 'solution-design']) {
        const js = jobScopeFor({ nestJobId: job, activeSection, pin: PIN });
        assert.equal(js.job_id, job);
        const rec = recordFetch();
        let res;
        try {
          res = await bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: js });
        } finally {
          rec.restore();
        }
        assert.ok(res, 'an answer comes back');
        const bodies = scope.bodiesFor(rec.bodies, 'commands_for_problem_type');
        assert.equal(bodies.length, 1, job + ' ' + activeSection + ': 1 request');
        const a = scope.argsOf(bodies[0]);
        assert.deepEqual(Object.keys(a), ['problem_type', 'nest'], 'scoped form');
        assert.equal(a.nest.job_id, job);
        assert.equal(a.nest.section_kind, kind, job + ' with active section ' + activeSection);
        if (activeSection !== kind) {
          assert.equal(bodies[0].includes(activeSection), false, 'the active section never reaches the wire: ' + activeSection);
        }
      }
    }
  });
});

test('J3 (JOBK-28 picker half): same output with the channel on and off; no activation read in the picker', () => {
  const jobScopeFor = picker();
  const guard = require(GUARD_PATH);
  const inputs = combos().slice(0, 60).map((c) => Object.assign({}, c, { activeSection: 'strategy', pin: PIN }));
  const run = (on) => {
    scope.channel(guard, TMP, on);
    try {
      return inputs.map((i) => jobScopeFor(i));
    } finally {
      scope.channelReset(guard);
    }
  };
  assert.deepEqual(run(true), run(false), 'the channel bit does not change the pick');
  const src = fs.readFileSync(THEO_ASK, 'utf8');
  const start = src.indexOf('function jobScopeFor');
  assert.ok(start !== -1, 'jobScopeFor is defined in theo-ask.cjs');
  const body = src.slice(start, src.indexOf('\n}\n', start));
  assert.equal(/activation/i.test(body), false, 'jobScopeFor does not name the activation reader');
  assert.equal(/randomUUID|request_id/.test(body), false, 'jobScopeFor mints nothing');
  assert.equal(/writeFile|appendFile|mkdir/.test(body), false, 'jobScopeFor writes nothing');
});
