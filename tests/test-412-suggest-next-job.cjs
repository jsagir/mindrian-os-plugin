#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 15: suggest_next picks the job before the chain offer (OR-412-2, design 5.5 and 5.7).
 *
 *   SN1 (JOBK-10) seams on: one scoped recommend_chain; nest_provenance says where the job came from:
 *       room (goal job), nest (section argument), chat (job_id input, section_kind strategy on the wire),
 *       room (a goal-job-mapped nest, no goal state).
 *   SN2 (JOBK-09, suggest half) a nest mismatch or refusal gives exactly 2 recommend_chain dispatches, the second
 *       unscoped; the fallback code is in nest_provenance; no file is new or changed in the temp HOME or the room.
 *   SN3 both bits false (a seam activations file, never data/): the recommend_chain body is the baseline string for
 *       the problem type, and no theo_health request is made.
 *   SN4 the inputSchema lists the 20 pinned ids; job_id 'not-a-job' passes the schema and the reply equals the reply
 *       with no job_id (jobScopeFor drops it; never a refusal, owner rulings 2026-12-15).
 *   SN5 goalJobFor, matchJobs and readNestSection run before chainOfferForReach, which gets the picked job scope.
 *   SN6 the number of read-only room.db opens per pull is printed; the stated upper bound is 2.
 *
 * node:test, CJS. Isolated HOME and rooms home. The channel bit is on only through the guard seam. Fixtures are
 * invented and hold no room text. No em or en dashes.
 */

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-sn-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
process.env.MINDRIAN_BRAIN_RETRY_BASE_MS = '1';
process.env.MINDRIAN_BRAIN_RETRY_MAX = '0';
process.env.MINDRIAN_DISABLE_AUTO_REGISTER = '1';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;
delete process.env.MINDRIAN_INTENT_MATCH;

const REPO = path.resolve(__dirname, '..');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const SENSORS_PATH = path.join(REPO, 'lib', 'mcp', 'tools', 'sensors.cjs');
const CR_PATH = path.join(REPO, 'lib', 'brain', 'chain-recommender.cjs');
const capture = require('./helpers/brain-capture-server.cjs');
const { recordFetch } = require('./fixtures/412/capture-baseline.cjs');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const { PIN_FIXTURE, writeActivations, useSeams } = require('./fixtures/412/guard-fixtures.cjs');
const scope = require('./fixtures/412/scope-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');
const BASELINE = require('./fixtures/412/baseline-requests.json');

const SCOPED_CHAIN = [{ step: 1, framework: 'Scoped Only Frame' }];
const UNSCOPED_CHAIN = [{ step: 1, framework: 'Four Lenses' }, { step: 2, framework: 'Red Teaming' }];

let started = null;
let bc = null;

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-sn-key';
  bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
  bc._test.sessionCache.clear();
});

after(async () => {
  if (started) await capture.stopCaptureServer(started.server);
  fs.rmSync(TMP, { recursive: true, force: true });
});

// An eligible room with a fired reach that carries the brain_framework_chain companion (an auto-explore marker).
function makeSnRoom(o) {
  const opts = o || {};
  const room = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  fs.mkdirSync(path.join(room, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(room, '.mindrian', 'auto-explore-412-sn.json'), JSON.stringify({ fired: true }));
  for (const s of opts.sections || []) fs.mkdirSync(path.join(room, s), { recursive: true });
  if (typeof opts.goal === 'string') {
    const set = require(path.join(REPO, 'lib', 'hmi', 'jtbd-state.cjs')).setGoal(room, { jtbd: opts.goal });
    assert.ok(set, 'the fixture goal is set');
  }
  return room;
}

function fakeServer() {
  const registered = [];
  return {
    registered,
    server: {
      tool(name, _d, a, b) { registered.push({ name, config: null, handler: typeof b === 'function' ? b : a }); },
      registerTool(name, config, handler) { registered.push({ name, config, handler }); },
      server: { getClientCapabilities() { return {}; } },
    },
  };
}

function suggestNext(room) {
  const fake = fakeServer();
  require(SENSORS_PATH).register(fake.server, { fallbackRoomDir: room });
  const r = fake.registered.find((x) => x.name === 'suggest_next');
  assert.ok(r, 'suggest_next registers');
  return r;
}

async function pull(room, args, sid) {
  const sn = suggestNext(room);
  const res = await sn.handler(args || {}, { sessionId: sid || 's-412-sn' });
  return JSON.parse(res.content[0].text);
}

// Channel on (unless o.bit is false), a pin (the fixture unless o.pin), an attested health and the bound room.
async function withSeams(o, fn) {
  const guard = require(GUARD_PATH);
  const bit = o.bit !== false;
  const act = writeActivations(fs.mkdtempSync(path.join(TMP, 'act-')), { job_key_channel: bit, words_leg: false });
  useSeams(guard, { activationsPath: act, pinPath: o.pin || PIN_FIXTURE });
  process.env.CLAUDE_ACTIVE_ROOM = o.room;
  capture.setToolReplies(Object.assign({ theo_health: { status: 200, body: scope.sse(HATT) } }, o.replies || {}));
  bc._resetDestinationForTest({ hostedOrigin: started.url });
  bc._test.sessionCache.clear();
  try {
    return await fn();
  } finally {
    useSeams(guard, {});
    delete process.env.CLAUDE_ACTIVE_ROOM;
    capture.setToolReplies(null);
    capture.resetToolScript();
    bc._resetDestinationForTest({});
  }
}

async function pullRecorded(room, args, sid) {
  const rec = recordFetch();
  try {
    const p = await pull(room, args, sid);
    return { p, bodies: rec.bodies };
  } finally {
    rec.restore();
  }
}

function hasNest(body) {
  return Object.prototype.hasOwnProperty.call(scope.argsOf(body), 'nest');
}

// A scoped answer echoes a nest block with status ok; an unscoped answer carries no nest.
const OK_REPLIES = {
  recommend_chain: (args) => ({
    status: 200,
    body: scope.sse(Object.prototype.hasOwnProperty.call(args, 'nest')
      ? { tool: 'recommend_chain', grounded: true, chain: SCOPED_CHAIN, nest: { status: 'ok', job_id: args.nest.job_id } }
      : { tool: 'recommend_chain', grounded: true, chain: UNSCOPED_CHAIN }),
  }),
};

function assertOneScoped(bodies) {
  const rc = scope.bodiesFor(bodies, 'recommend_chain');
  assert.equal(rc.length, 1, 'exactly 1 recommend_chain dispatch');
  assert.equal(hasNest(rc[0]), true, 'the dispatch carries the nest block');
  return scope.argsOf(rc[0]);
}

test('SN1 (JOBK-10): room, nest, chat and goal-job-mapped nest sources', async () => {
  // a) a goal job set in the room: job_source room.
  const roomA = makeSnRoom({ goal: 'find-problem' });
  await withSeams({ room: roomA, replies: OK_REPLIES }, async () => {
    const { p, bodies } = await pullRecorded(roomA, {});
    const a = assertOneScoped(bodies);
    assert.equal(a.nest.job_id, 'find-problem');
    assert.ok(p.nest_provenance, 'nest_provenance is in the reply');
    assert.equal(p.nest_provenance.job_source, 'room');
    assert.equal(p.nest_provenance.job_id, 'find-problem');
    assert.equal(p.nest_provenance.prov && p.nest_provenance.prov.scoped_final, true, 'the scoped answer was kept');
  });
  // b) a section whose declared job is pinned: job_source nest (the nest beats the goal job).
  await withSeams({ room: roomA, replies: OK_REPLIES }, async () => {
    const { p, bodies } = await pullRecorded(roomA, { section: 'solution-design' });
    const a = assertOneScoped(bodies);
    assert.equal(a.nest.job_id, 'design-solution');
    assert.equal(p.nest_provenance.job_source, 'nest');
    assert.equal(p.nest_provenance.active_section, 'solution-design');
  });
  // c) the chat job: job_source chat, section_kind strategy on the wire.
  await withSeams({ room: roomA, replies: OK_REPLIES }, async () => {
    const { p, bodies } = await pullRecorded(roomA, { job_id: 'prepare-pitch' });
    const a = assertOneScoped(bodies);
    assert.equal(a.nest.job_id, 'prepare-pitch');
    assert.equal(a.nest.section_kind, 'strategy');
    assert.equal(p.nest_provenance.job_source, 'chat');
  });
  // The chat job changed no stored job: the goal job is the same after the call.
  const sel = require(path.join(REPO, 'lib', 'hmi', 'jtbd-state.cjs')).resolveSelectionJob(roomA, null);
  assert.equal(sel.id, 'find-problem', 'the chat job does not change the goal job');
  // Codex 412-15 m2: the stored nest job is unchanged, and the next turn without job_id falls back to the room job.
  const secJob = require(path.join(REPO, 'lib', 'core', 'section-registry.cjs')).getSectionJob('solution-design', roomA);
  assert.equal(secJob && secJob.job_id, 'design-solution', 'the chat job does not change the stored nest job');
  await withSeams({ room: roomA, replies: OK_REPLIES }, async () => {
    const { p } = await pullRecorded(roomA, {});
    assert.equal(p.nest_provenance.job_source, 'room', 'the next turn without job_id uses the room job');
    assert.equal(p.nest_provenance.job_id, 'find-problem');
  });
  // d) no goal state, a goal-job-mapped nest: the intent job is off the pin (a seam pin without validate-idea), so the
  // job of the mapped nest (competitive-analysis, understand-market) is used with job_source room.
  const pinDoc = JSON.parse(fs.readFileSync(PIN_FIXTURE, 'utf8'));
  pinDoc.user_job_ids = pinDoc.user_job_ids.filter((id) => id !== 'validate-idea');
  const pinPath = path.join(fs.mkdtempSync(path.join(TMP, 'pin-')), 'pin.json');
  fs.writeFileSync(pinPath, JSON.stringify(pinDoc));
  const roomD = makeSnRoom({ sections: ['competitive-analysis'] });
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  try {
    await withSeams({ room: roomD, pin: pinPath, replies: OK_REPLIES }, async () => {
      const { p, bodies } = await pullRecorded(roomD, { user_text: 'test whether people want this' });
      const a = assertOneScoped(bodies);
      assert.equal(a.nest.job_id, 'understand-market');
      assert.equal(p.nest_provenance.job_source, 'room');
      assert.equal(p.nest_provenance.job_id, 'understand-market');
    });
  } finally {
    delete process.env.MINDRIAN_INTENT_MATCH;
  }
});

function mismatchReplies(status, reason) {
  return {
    recommend_chain: (args) => ({
      status: 200,
      body: scope.sse(Object.prototype.hasOwnProperty.call(args, 'nest')
        ? { tool: 'recommend_chain', grounded: true, chain: SCOPED_CHAIN, nest: { status, reason, job_id: args.nest.job_id } }
        : { tool: 'recommend_chain', grounded: true, chain: UNSCOPED_CHAIN }),
    }),
  };
}

// Every file under a folder with a content hash (relative paths, sorted).
function snapshot(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(path.relative(TMP, p) + ' ' + crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'));
    }
  };
  walk(dir);
  return out.sort();
}

for (const [status, reason, code] of [
  ['mismatch', 'job_not_in_canon', 'canon_mismatch:job_not_in_canon'],
  ['refused', 'build_not_attested', 'theo_refused:build_not_attested'],
]) {
  test('SN2 (JOBK-09): ' + status + ' ' + reason + ' gives one unscoped fallback and ' + code + ', with no write', async () => {
    const room = makeSnRoom({ goal: 'find-problem' });
    await withSeams({ room, replies: mismatchReplies(status, reason) }, async () => {
      const homeBefore = snapshot(HOME);
      const roomBefore = snapshot(room);
      const { p, bodies } = await pullRecorded(room, {});
      const rc = scope.bodiesFor(bodies, 'recommend_chain');
      assert.equal(rc.length, 2, 'exactly 2 recommend_chain dispatches');
      assert.equal(hasNest(rc[0]), true, 'the first is scoped');
      assert.equal(hasNest(rc[1]), false, 'the second is unscoped');
      assert.equal(p.nest_provenance.prov.reason, code);
      assert.deepEqual(p.chain_offer.chain, UNSCOPED_CHAIN, 'the unscoped chain is offered');
      assert.equal(Object.prototype.hasOwnProperty.call(p.chain_offer, 'job_fit_words'), false);
      assert.deepEqual(snapshot(HOME), homeBefore, 'no new or changed file in the temp HOME');
      assert.deepEqual(snapshot(room), roomBefore, 'no new or changed file in the room');
    });
  });
}

test('SN3: both bits false: the recommend_chain body is the baseline string and no theo_health request', async () => {
  const room = makeSnRoom({ goal: 'find-problem' });
  await withSeams({ room, bit: false, replies: OK_REPLIES }, async () => {
    const { p, bodies } = await pullRecorded(room, {});
    const rc = scope.bodiesFor(bodies, 'recommend_chain');
    assert.equal(rc.length, 1, 'exactly 1 recommend_chain dispatch');
    const pt = scope.argsOf(rc[0]).problem_type;
    assert.equal(rc[0], BASELINE.recommend_chain.replace('"IllDefined"', JSON.stringify(pt)), 'the baseline bytes for the problem type');
    assert.equal(scope.bodiesFor(bodies, 'theo_health').length, 0, 'no theo_health request');
    assert.equal(p.nest_provenance.prov.reason, 'channel_off');
  });
});

test('SN4: the schema lists the 20 pinned ids; an unpinned job_id is dropped, never refused', async () => {
  const room = makeSnRoom({});
  await withSeams({ room, replies: OK_REPLIES }, async () => {
    const sn = suggestNext(room);
    const shape = sn.config && sn.config.inputSchema && sn.config.inputSchema.shape;
    assert.ok(shape && shape.job_id, 'suggest_next has a job_id input');
    const pinIds = JSON.parse(fs.readFileSync(PIN_FIXTURE, 'utf8')).user_job_ids;
    assert.equal(pinIds.length, 20);
    const inner = shape.job_id.unwrap();
    const enumArm = inner.options.find((x) => Array.isArray(x.options));
    assert.ok(enumArm, 'the schema has an enum arm');
    assert.deepEqual([...enumArm.options].sort(), [...pinIds].sort(), 'the enum arm lists the pinned ids');
    assert.equal(sn.config.inputSchema.safeParse({ job_id: 'not-a-job' }).success, true, 'an unpinned id passes the schema');
    const withBad = await pull(room, { job_id: 'not-a-job' }, 's-412-sn4');
    const without = await pull(room, {}, 's-412-sn4');
    assert.equal(withBad.ok, true);
    assert.deepEqual(withBad, without, 'the reply equals the reply with no job_id');
  });
});

test('SN5 and SN6: the job is picked before the chain offer; read-only room.db opens per pull', async () => {
  const room = makeSnRoom({ goal: 'find-problem' });
  await withSeams({ room, replies: OK_REPLIES }, async () => {
    const log = [];
    const jtbd = require(path.join(REPO, 'lib', 'hmi', 'jtbd-state.cjs'));
    const jm = require(path.join(REPO, 'lib', 'core', 'intent', 'job-match.cjs'));
    const nav = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
    const cr = require(CR_PATH);
    const orig = { rs: jtbd.resolveSelectionJob, mj: jm.matchJobs, open: nav.openRoomDbReadOnlyForCaller, offer: cr.chainOfferForReach };
    let offerOpts = null;
    jtbd.resolveSelectionJob = function (...a) { log.push('goal'); return orig.rs.apply(this, a); };
    jm.matchJobs = function (...a) { log.push('match'); return orig.mj.apply(this, a); };
    // The recipe-offer check (lib/core/theo-recipe-offers.cjs isOffered, Phase 409) opens room.db on its own; those
    // opens are counted apart, so the bound of 2 holds for the job pick and the next-move read.
    nav.openRoomDbReadOnlyForCaller = function (...a) {
      const stack = new Error().stack;
      log.push(stack.includes('theo-recipe-offers.cjs') ? 'open_offer' : 'open');
      return orig.open.apply(this, a);
    };
    cr.chainOfferForReach = async function (reach, opts) { log.push('offer'); offerOpts = opts; return orig.offer.call(this, reach, opts); };
    try {
      await pull(room, { job_id: 'prepare-pitch' });
    } finally {
      jtbd.resolveSelectionJob = orig.rs;
      jm.matchJobs = orig.mj;
      nav.openRoomDbReadOnlyForCaller = orig.open;
      cr.chainOfferForReach = orig.offer;
    }
    const at = log.indexOf('offer');
    assert.ok(at >= 0, 'the chain offer ran');
    const beforeOffer = log.slice(0, at);
    for (const k of ['goal', 'match', 'open']) assert.ok(beforeOffer.includes(k), k + ' ran before the chain offer');
    assert.ok(offerOpts && offerOpts.jobScope, 'the chain offer gets the picked job scope');
    assert.deepEqual(offerOpts.jobScope, { job_id: 'prepare-pitch', job_source: 'chat' });
    assert.equal(typeof offerOpts.onScope, 'function');
    const opens = log.filter((k) => k === 'open').length;
    const offerOpens = log.filter((k) => k === 'open_offer').length;
    console.log('# SN6: read-only room.db opens per pull = ' + opens + ' (stated upper bound 2), plus ' + offerOpens + ' from the recipe-offer check');
    assert.ok(opens <= 2, 'at most 2 read-only room.db opens per pull, saw ' + opens);
  });
});
