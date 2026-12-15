#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 05: the room predicate and the clinical rule (design
 * 412-DESIGN.md section 5.2 "The room predicate (clinical rule)", section 8
 * row E7, requirement JOBK-32 predicate half, OR-412-5; stage 9 resolution
 * B4: the strict STATE.md parse and the deriveDomainTag precedence).
 *
 * roomEligibility(roomStatus, roomDir) gives room_unbound, room_no_state,
 * room_state_malformed, clinical_room or ok. It is a verdict. No call is
 * refused here. Plan 11 uses it to decide what a call carries (owner rulings
 * 2026-12-15, quick 261215-q02).
 *
 * LEGS (numbered so plans 11 and 14 append K6 and up)
 *   K1  the committed data/part8-activations.json has words_leg false (E7 a)
 *   K2  status unbound, unavailable, none (and a bound status with no dir) -> room_unbound
 *   K3  no STATE.md, an unreadable STATE.md, a STATE.md with no frontmatter block -> room_no_state
 *   K4  1 line that readFrontmatter would skip -> room_state_malformed; the strict
 *       parse equals readFrontmatter on every well-formed block
 *   K5  domain medicine -> clinical_room; domain "" with industry medicine -> clinical_room (c2);
 *       domain healthcare, biotech, pharma -> ok (d: near-synonyms are not excluded);
 *       domain unknown -> ok (e)
 *
 * Plan 11 (E7 b to e, outbound bytes; channel bit on in the test seam only), against a local
 * capture server set as the hosted origin with an attested health:
 *   K6  domain medicine: recommend_chain and commands_for_problem_type send no nest (clinical_room)
 *   K7  no bound room (room_unbound, no theo_health read), no STATE.md frontmatter (room_no_state),
 *       one malformed line beside domain unknown (room_state_malformed): no nest
 *   K8  domain "" with industry medicine: no nest (clinical_room, c2)
 *   K9  domain healthcare sends the nest block (d: near-synonyms are not excluded)
 *   K10 domain unknown sends the nest block (e: the rule, not a dead path)
 *
 * Plan 14 (E7 b, the marked need; words_leg on in the test seam only):
 *   K11 domain medicine: needTextCall('find_bottlenecks') and ask(q, {need_text: true})
 *       each make 1 request and write a need_text_clinical line (the committed switch,
 *       owner rulings 2026-12-15); with the switch true each returns need_text_clinical
 *       with 0 requests
 *
 * Synthetic rooms only. K1 to K5 make no network call; K6 to K10 call a local server only.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-clin-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const REPO = path.resolve(__dirname, '..');
const sp = require('../lib/core/brain-shape-packet.cjs');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');

after(() => {
  fs.rmSync(TMP, { recursive: true, force: true });
});

function elig(status, dir) {
  assert.equal(typeof sp.roomEligibility, 'function', 'roomEligibility is exported');
  return sp.roomEligibility(status, dir);
}

test('K1 the committed activations file has words_leg false', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(REPO, 'data', 'part8-activations.json'), 'utf8'));
  assert.equal(doc.words_leg, false);
});

test('K2 a room that is not bound gives room_unbound', () => {
  const dir = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  for (const status of ['unbound', 'unavailable', 'none', '', undefined, null]) {
    assert.deepEqual(elig(status, dir), { ok: false, reason: 'room_unbound' }, 'status ' + String(status));
  }
  assert.deepEqual(elig('bound', null), { ok: false, reason: 'room_unbound' });
  assert.deepEqual(elig('bound', undefined), { ok: false, reason: 'room_unbound' });
});

test('K3 no STATE.md, an unreadable STATE.md or no frontmatter block gives room_no_state', () => {
  const none = makeRoom(ROOMS, {});
  assert.deepEqual(elig('bound', none), { ok: false, reason: 'room_no_state' });

  const dirState = makeRoom(ROOMS, {});
  fs.mkdirSync(path.join(dirState, 'STATE.md'));
  assert.deepEqual(elig('bound', dirState), { ok: false, reason: 'room_no_state' }, 'STATE.md is a folder');

  const noBlock = makeRoom(ROOMS, { state: '# State\n\ndomain: medicine\n' });
  assert.deepEqual(elig('bound', noBlock), { ok: false, reason: 'room_no_state' });

  const missingDir = path.join(ROOMS, 'no-such-room');
  assert.deepEqual(elig('bound', missingDir), { ok: false, reason: 'room_no_state' });
});

test('K4 a line that readFrontmatter would skip gives room_state_malformed', () => {
  const skipped = [
    'this line is not key value',
    '  - an item with no open list',
    '- an unindented item',
    '9key: starts with a digit',
    'key with space: value',
  ];
  for (const bad of skipped) {
    const dir = makeRoom(ROOMS, { state: stateWith(['domain: unknown', bad]) });
    assert.deepEqual(elig('bound', dir), { ok: false, reason: 'room_state_malformed' }, 'line ' + JSON.stringify(bad));
  }
  // A malformed block fails closed before the clinical rule.
  const med = makeRoom(ROOMS, { state: stateWith(['domain: medicine', 'stray words']) });
  assert.deepEqual(elig('bound', med), { ok: false, reason: 'room_state_malformed' });

  // The strict parse equals readFrontmatter on well-formed blocks.
  assert.equal(typeof sp.readFrontmatterStrict, 'function', 'readFrontmatterStrict is exported');
  const good = [
    stateWith(['domain: unknown']),
    stateWith(['# a comment', '', 'domain: "medicine"', 'constraints:', '  - budget', '  - time', 'tags: [a, "b c"]']),
    stateWith(['industry: biotech', 'blockers:', '    - regulatory', 'stage: Phase2']),
    '---\r\ndomain: unknown\r\n---\r\n',
  ];
  for (const text of good) {
    const r = sp.readFrontmatterStrict(text);
    assert.equal(r.ok, true, 'well formed: ' + JSON.stringify(text));
    assert.deepEqual(r.fm, sp._test.readFrontmatter(text));
  }
  assert.deepEqual(sp.readFrontmatterStrict('no block'), { ok: false, reason: 'no_block' });
  assert.deepEqual(sp.readFrontmatterStrict(null), { ok: false, reason: 'no_block' });
  assert.equal(sp.readFrontmatterStrict(stateWith(['domain: unknown', 'junk'])).ok, false);
});

test('K5 the clinical rule: medicine only, first non-empty of domain, industry, sector', () => {
  const med = makeRoom(ROOMS, { state: stateWith(['domain: medicine']) });
  assert.deepEqual(elig('bound', med), { ok: false, reason: 'clinical_room' });

  const medCase = makeRoom(ROOMS, { state: stateWith(['domain: Medicine']) });
  assert.deepEqual(elig('bound', medCase), { ok: false, reason: 'clinical_room' }, 'the vocabulary match is case-insensitive');

  // c2: an empty domain falls through to industry (deriveDomainTag precedence).
  const c2 = makeRoom(ROOMS, { state: stateWith(['domain: ""', 'industry: medicine']) });
  assert.deepEqual(elig('bound', c2), { ok: false, reason: 'clinical_room' });

  const sector = makeRoom(ROOMS, { state: stateWith(['sector: medicine']) });
  assert.deepEqual(elig('bound', sector), { ok: false, reason: 'clinical_room' });

  // d: near-synonyms are not excluded. The rule is the vocabulary member medicine only.
  for (const near of ['healthcare', 'biotech', 'pharma']) {
    const dir = makeRoom(ROOMS, { state: stateWith(['domain: ' + near]) });
    assert.deepEqual(elig('bound', dir), { ok: true }, 'near-synonyms are not excluded: domain ' + near + ' is ok');
  }
  // A non-empty domain decides; industry medicine behind it does not count.
  const first = makeRoom(ROOMS, { state: stateWith(['domain: healthcare', 'industry: medicine']) });
  assert.deepEqual(elig('bound', first), { ok: true }, 'first non-empty key decides');

  // e: unknown and no domain key are ok.
  const unk = makeRoom(ROOMS, { state: stateWith(['domain: unknown']) });
  assert.deepEqual(elig('bound', unk), { ok: true });
  const noKey = makeRoom(ROOMS, { state: stateWith(['stage: Phase1']) });
  assert.deepEqual(elig('bound', noKey), { ok: true });
});

// ---------- K6 to K10: outbound bytes with the channel bit on (plan 11) ----------

const { before } = require('node:test');
const capture = require('./helpers/brain-capture-server.cjs');
const { recordFetch } = require('./fixtures/412/capture-baseline.cjs');
const scope = require('./fixtures/412/scope-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const JOB = Object.freeze({ job_id: 'design-solution', job_source: 'chat' });
const RANKED = ['recommend_chain', 'commands_for_problem_type'];

let started = null;
let bc = null;

before(async () => {
  started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-clinical-key';
  delete require.cache[CLIENT_PATH];
  bc = require(CLIENT_PATH);
});

after(async () => {
  if (bc) bc._resetDestinationForTest({});
  if (started) await capture.stopCaptureServer(started.server);
});

// Run the two ranked reads with a job scope from the given room (null: no bound room).
// Returns {bodies: {tool: args}, healthReads, provs}.
async function ranked(roomDir) {
  const guard = require(GUARD_PATH);
  scope.channel(guard, TMP, true);
  if (roomDir) process.env.CLAUDE_ACTIVE_ROOM = roomDir;
  else delete process.env.CLAUDE_ACTIVE_ROOM;
  capture.setToolReplies({ theo_health: { status: 200, body: scope.sse(HATT) } });
  bc._resetDestinationForTest({ hostedOrigin: started.url });
  const provs = [];
  const onScope = (p) => provs.push(p);
  const rec = recordFetch();
  try {
    await bc.recommendChain('IllDefined', 6, { jobScope: JOB, onScope });
    await bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { jobScope: JOB, onScope });
  } finally {
    rec.restore();
    scope.channelReset(guard);
    delete process.env.CLAUDE_ACTIVE_ROOM;
    capture.setToolReplies(null);
    bc._resetDestinationForTest({});
  }
  const bodies = {};
  for (const t of RANKED) {
    const b = scope.bodiesFor(rec.bodies, t);
    assert.equal(b.length, 1, t + ': 1 request');
    bodies[t] = b[0];
  }
  return { bodies, healthReads: scope.bodiesFor(rec.bodies, 'theo_health').length, provs };
}

function assertNoNest(r, reason, label) {
  for (const t of RANKED) {
    assert.ok(!r.bodies[t].includes('"nest"'), label + ': ' + t + ' bytes hold no nest key');
    assert.equal(Object.prototype.hasOwnProperty.call(scope.argsOf(r.bodies[t]), 'nest'), false);
  }
  assert.equal(r.provs.length, 2, label + ': onScope once per ranked read');
  for (const p of r.provs) {
    assert.equal(p.reason, reason, label);
    assert.equal(p.scoped_any_attempt, false, label);
  }
}

function assertNest(r, label) {
  for (const t of RANKED) {
    const a = scope.argsOf(r.bodies[t]);
    assert.ok(a.nest, label + ': ' + t + ' sends the nest block');
    assert.equal(a.nest.section_kind, 'solution-design');
  }
  for (const p of r.provs) {
    assert.equal(p.reason, null, label);
    assert.equal(p.scoped_final, true, label);
  }
}

test('K6 (E7 b) a medicine room sends no nest key on recommend_chain and commands_for_problem_type', async () => {
  const r = await ranked(makeRoom(ROOMS, { state: stateWith(['domain: medicine']) }));
  assertNoNest(r, 'clinical_room', 'medicine');
  assert.equal(r.healthReads, 0, 'the room rule comes before the destination read');
});

test('K7 (E7 c) no bound room, no STATE.md frontmatter, a malformed line: no nest key', async () => {
  let r = await ranked(null);
  assertNoNest(r, 'room_unbound', 'unbound');
  assert.equal(r.healthReads, 0, 'no bound room never triggers a theo_health read');
  r = await ranked(makeRoom(ROOMS, { state: '# State\n\nno frontmatter here\n' }));
  assertNoNest(r, 'room_no_state', 'no frontmatter');
  r = await ranked(makeRoom(ROOMS, { state: stateWith(['domain: unknown', 'stray words']) }));
  assertNoNest(r, 'room_state_malformed', 'malformed');
});

test('K8 (E7 c2) domain "" with industry medicine: no nest key', async () => {
  const r = await ranked(makeRoom(ROOMS, { state: stateWith(['domain: ""', 'industry: medicine']) }));
  assertNoNest(r, 'clinical_room', 'c2');
});

test('K9 (E7 d) domain healthcare sends the nest block: near-synonyms are not excluded', async () => {
  const r = await ranked(makeRoom(ROOMS, { state: stateWith(['domain: healthcare']) }));
  assertNest(r, 'healthcare');
});

test('K10 (E7 e) domain unknown sends the nest block: the rule, not a dead path', async () => {
  const r = await ranked(makeRoom(ROOMS, { state: stateWith(['domain: unknown']) }));
  assertNest(r, 'unknown');
});

// ---------- K11: the marked need from a medicine room (plan 14) ----------

const Module = require('node:module');
const F = require('./fixtures/412/guard-fixtures.cjs');
const p8 = require('./helpers/part8-log-only.cjs');
const DISP = path.join(REPO, 'lib', 'core', 'part8-disposition.cjs');
const NEED = 'I need to show investors the market is real';

function switchTrueModule() {
  const src = fs.readFileSync(DISP, 'utf8');
  assert.ok(src.includes('RUNTIME_BLOCKS = false'), 'the committed switch text is present');
  const m = new Module(DISP, null);
  m.filename = DISP;
  m.paths = Module._nodeModulePaths(path.dirname(DISP));
  m._compile(src.replace('RUNTIME_BLOCKS = false', 'RUNTIME_BLOCKS = true'), DISP);
  m.loaded = true;
  return m;
}

function clinicalLine(lines) {
  return lines.some((l) => {
    const f = l.split(' ');
    return f.length === 7 && f[4] === 'need_text_clinical' && f[6] === 'proceeded';
  });
}

test('K11 (E7 b) a marked need from a medicine room is logged need_text_clinical and sent; switch true: 0 requests', async () => {
  const guard = require(GUARD_PATH);
  const file = F.writeActivations(fs.mkdtempSync(path.join(TMP, 'act-k11-')), { words_leg: true });
  F.useSeams(guard, { activationsPath: file, pinPath: F.PIN_FIXTURE });
  process.env.CLAUDE_ACTIVE_ROOM = makeRoom(ROOMS, { state: stateWith(['domain: medicine']) });
  const calls = [
    ['find_bottlenecks', () => bc.needTextCall('find_bottlenecks', { question: NEED })],
    ['brain_ask', () => bc.ask(NEED, { need_text: true })],
  ];
  try {
    assert.equal(typeof bc.needTextCall, 'function', 'needTextCall is exported');
    for (const [tool, fn] of calls) {
      const rec = recordFetch();
      let out;
      try {
        out = await p8.newDisclosureLinesAsync(HOME, fn);
      } finally {
        rec.restore();
      }
      assert.equal(scope.bodiesFor(rec.bodies, tool).length, 1, 'K11 ' + tool + ': 1 request');
      assert.ok(clinicalLine(out.lines), 'K11 ' + tool + ': a need_text_clinical line ' + JSON.stringify(out.lines));
    }
    const prev = require.cache[DISP];
    require.cache[DISP] = switchTrueModule();
    try {
      for (const [tool, fn] of calls) {
        const rec = recordFetch();
        let res;
        try {
          res = await fn();
        } finally {
          rec.restore();
        }
        assert.equal(res && res.error, 'egress_blocked', 'K11s ' + tool + ': refused ' + JSON.stringify(res));
        assert.equal(res.egress_class, 'need_text_clinical', 'K11s ' + tool + ': ' + JSON.stringify(res));
        assert.equal(rec.bodies.length + rec.inits, 0, 'K11s ' + tool + ': 0 requests');
      }
    } finally {
      if (prev) require.cache[DISP] = prev;
      else delete require.cache[DISP];
    }
  } finally {
    F.useSeams(guard, {});
    delete process.env.CLAUDE_ACTIVE_ROOM;
  }
});
