#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 14: the inert plugin half of the words leg (design
 * 412-DESIGN.md sections 4.6, 5.2 "Need text" and "Need-text senders", 5.11;
 * requirements JOBK-22 caller half, JOBK-30, JOBK-39; owner rulings
 * 2026-12-15 "do not block anything").
 *
 * callTool(tool, args, {need_text: true}) runs the room predicate first, then
 * the one guard run with needText true. needTextCall(tool, fields) builds the
 * exact 4.6 arguments for find_bottlenecks, find_whitespace and persona_card.
 * ask(question, {need_text: true}) runs the room predicate, the paste cut and
 * needTextVerdict, then sends {question} only. Every would-be refusal goes
 * through _part8Disposition: by default the call is sent and 1 disclosure line
 * is written; zero requests happen only with RUNTIME_BLOCKS true (test seam).
 *
 * LEGS
 *   WC1  bit off, eligible bound room, committed switch: every need-text call
 *        makes 1 tools/call request and writes a need_text_inactive line
 *        (disposition proceeded); the same with an email in the text
 *   WC1s the switch true (test seam): the same calls return need_text_inactive
 *        with 0 requests
 *   WC2  JOBK-30, words_leg true in the seam: the hook-path classify allows
 *        need_text; the simulated activation-commit shim reaches the wire with
 *        exactly {question}; needTextCall reaches it with the exact 4.6 bodies
 *        (no name, no surname, no shape, no need_text key)
 *   WC3  JOBK-39, bit on: an unmarked find_bottlenecks question with a
 *        room-lexicon term is sent with a room_content line; switch true: 0
 *        requests and egress_class room_content
 *   WC4  need_text from an unbound session: sent with a need_text_room line
 *        and 1 guard run; switch true: need_text_room, 0 requests, 0 guard runs
 *   WC5  need_text with a jobScope: no nest, no onScope call, a
 *        need_text_refused line; needTextCall on recommend_chain sends the
 *        fields unmarked with a need_text_refused line; switch true: both
 *        return need_text_refused with 0 requests
 *   WC6  412-07 carry: needTextCall cuts a pasted span from the need before
 *        the wire, as ask() does
 *
 * Synthetic rooms and invented sentences only. Local capture server only.
 * No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-callers-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_PART8_FORCE_OFF;
delete process.env.MINDRIAN_BRAIN_SHAPE;

const REPO = path.resolve(__dirname, '..');
const GUARD = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const CLIENT = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const DISP = path.join(REPO, 'lib', 'core', 'part8-disposition.cjs');
const F = require('./fixtures/412/guard-fixtures.cjs');
const R = require('./fixtures/412/room-fixtures.cjs');
const scope = require('./fixtures/412/scope-fixtures.cjs');
const HATT = require('./fixtures/412/health-attested.json');
const cap = require('./helpers/brain-capture-server.cjs');
const p8 = require('./helpers/part8-log-only.cjs');

const NEED = 'I need to show investors the market is real';
const EMAIL_NEED = 'I need to ask jane.doe@example.com whether the market is real';
const MISSION = 'Test whether the market is real';
const SHIM_ASK = 'mcp__plugin_mos_mindrian-brain__brain_ask';
const JOB = Object.freeze({ job_id: 'design-solution', job_source: 'chat' });

let g = null;
let bc = null;
let srv = null;
let requestCount = 0;
let ELIG = null; // bound, domain unknown, folder name copper-meadow (the lexicon term)

before(async () => {
  srv = await cap.startCaptureServer();
  srv.server.on('request', () => { requestCount += 1; });
  // Ordering contract of the capture server: the URL is set before the
  // client module loads.
  process.env.MINDRIAN_BRAIN_URL = srv.url;
  process.env.MINDRIAN_BRAIN_KEY = 'test-key-not-real';
  delete require.cache[CLIENT];
  delete require.cache[GUARD];
  bc = require(CLIENT);
  g = require(GUARD);
  ELIG = R.makeRoom(ROOMS, { name: 'copper-meadow', state: R.stateWith(['domain: unknown']) });
});

after(async () => {
  if (g) F.useSeams(g, {});
  delete require.cache[DISP];
  if (bc && typeof bc._resetDestinationForTest === 'function') bc._resetDestinationForTest({});
  if (srv) await cap.stopCaptureServer(srv.server);
  fs.rmSync(TMP, { recursive: true, force: true });
});

let seamCount = 0;
function setBits(bits) {
  seamCount += 1;
  const file = F.writeActivations(path.join(TMP, 'act-' + seamCount), bits);
  F.useSeams(g, { activationsPath: file, pinPath: F.PIN_FIXTURE });
}

function bindRoom(dir) {
  if (dir) process.env.CLAUDE_ACTIVE_ROOM = dir;
  else delete process.env.CLAUDE_ACTIVE_ROOM;
}

// The switch true, in require.cache only (quick 261215-q02 leg H8 technique).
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
async function withSwitchTrue(fn) {
  const prev = require.cache[DISP];
  require.cache[DISP] = switchTrueModule();
  try {
    assert.equal(require(DISP).RUNTIME_BLOCKS, true, 'the seam is installed');
    return await fn();
  } finally {
    if (prev) require.cache[DISP] = prev;
    else delete require.cache[DISP];
  }
}

// Run fn and return {result, sent (tools/call captures), requests (all HTTP
// requests), lines (new disclosure lines)}.
async function run(fn) {
  const c0 = cap.captured.length;
  const r0 = requestCount;
  const out = await p8.newDisclosureLinesAsync(HOME, fn);
  return {
    result: out.result,
    sent: cap.captured.slice(c0),
    requests: requestCount - r0,
    lines: out.lines,
  };
}

// A disclosure line of the given class and disposition (7 fields).
function hasLine(lines, cls, disposition) {
  return lines.some((l) => {
    const f = l.split(' ');
    return f.length === 7 && f[4] === cls && f[6] === (disposition || 'proceeded');
  });
}

function sentTo(r, base) {
  return r.sent.filter((c) => typeof c.name === 'string' && c.name.split('__').at(-1) === base);
}

// The need-text calls of WC1 and WC1s for one text.
function needCalls(text) {
  return [
    ['callTool brain_ask', 'brain_ask', () => bc.callTool('brain_ask', { question: text }, { need_text: true })],
    ['callTool find_bottlenecks', 'find_bottlenecks', () => bc.callTool('find_bottlenecks', { question: text }, { need_text: true })],
    ['callTool find_whitespace', 'find_whitespace', () => bc.callTool('find_whitespace', { question: text, limit: 5 }, { need_text: true })],
    ['callTool persona_card', 'persona_card', () => bc.callTool('persona_card', { hat: 'white', question: text }, { need_text: true })],
    ['needTextCall find_bottlenecks', 'find_bottlenecks', () => bc.needTextCall('find_bottlenecks', { question: text, limit: 10 })],
    ['needTextCall find_whitespace', 'find_whitespace', () => bc.needTextCall('find_whitespace', { question: text })],
    ['needTextCall persona_card', 'persona_card', () => bc.needTextCall('persona_card', { hat: 'white', archetype: 'Founder', question: text, mission: MISSION })],
    ['ask need_text', 'brain_ask', () => bc.ask(text, { need_text: true })],
  ];
}

test('WC1 JOBK-22: bit off, every need-text call is sent and logged need_text_inactive', async () => {
  assert.equal(typeof bc.needTextCall, 'function', 'needTextCall is exported');
  setBits({ job_key_channel: false, words_leg: false });
  bindRoom(ELIG);
  try {
    for (const text of [NEED, EMAIL_NEED]) {
      for (const [label, base, fn] of needCalls(text)) {
        const r = await run(fn);
        const res = r.result;
        assert.equal(sentTo(r, base).length, 1, 'WC1 ' + label + ': 1 tools/call ' + JSON.stringify(r.sent));
        assert.ok(!(res && res.error === 'egress_blocked'), 'WC1 ' + label + ': not refused ' + JSON.stringify(res));
        assert.ok(hasLine(r.lines, 'need_text_inactive'), 'WC1 ' + label + ': a need_text_inactive line ' + JSON.stringify(r.lines));
        for (const c of sentTo(r, base)) {
          assert.equal(Object.prototype.hasOwnProperty.call(c.arguments, 'need_text'), false, 'WC1 ' + label + ': no need_text key on the wire');
          assert.equal(Object.prototype.hasOwnProperty.call(c.arguments, 'shape'), false, 'WC1 ' + label + ': no shape on the wire');
        }
      }
    }
  } finally {
    bindRoom(null);
    F.useSeams(g, {});
  }
});

test('WC1s switch true (test seam only): every need-text call returns need_text_inactive with 0 requests', async () => {
  setBits({ job_key_channel: false, words_leg: false });
  bindRoom(ELIG);
  try {
    await withSwitchTrue(async () => {
      for (const text of [NEED, EMAIL_NEED]) {
        for (const [label, , fn] of needCalls(text)) {
          const r = await run(fn);
          assert.equal(r.result && r.result.error, 'egress_blocked', 'WC1s ' + label + ': refused ' + JSON.stringify(r.result));
          assert.equal(r.result.egress_class, 'need_text_inactive', 'WC1s ' + label + ': class ' + JSON.stringify(r.result));
          assert.equal(r.requests, 0, 'WC1s ' + label + ': 0 requests');
        }
      }
    });
  } finally {
    bindRoom(null);
    F.useSeams(g, {});
  }
  assert.equal(require(DISP).RUNTIME_BLOCKS, false, 'WC1s the committed switch is back');
});

test('WC2 JOBK-30: bit on in the seam, the four tools reach the wire with the exact 4.6 bodies', async () => {
  setBits({ job_key_channel: false, words_leg: true });
  bindRoom(ELIG);
  // The normal ask path would attach a room shape with this override; the
  // need-text path never sends one.
  process.env.MINDRIAN_BRAIN_SHAPE = '1';
  try {
    // The hook path (no wire): step 0d strips the mark, step 1f allows.
    const lex = require('../lib/core/part8-room-lexicon.cjs').loadRoomLexicon(ELIG);
    const v = g.classify({ question: NEED, need_text: true }, { toolName: SHIM_ASK, roomDir: ELIG, roomStatus: 'bound', lexicon: lex, lexiconScope: 'session' });
    assert.equal(v.verdict, 'allow', 'WC2 hook verdict ' + JSON.stringify(v));
    assert.equal(v.class, 'need_text', 'WC2 hook class ' + JSON.stringify(v));

    // The simulated activation-commit shim handler (design 5.11, outside 412):
    // strip need_text and call ask() with no shape.
    const shimHandler = (input) => {
      const { need_text: _mark, ...rest } = input;
      return bc.ask(rest.question, { need_text: true, meaningDirective: true });
    };
    let r = await run(() => shimHandler({ question: NEED, need_text: true }));
    let s = sentTo(r, 'brain_ask');
    assert.equal(s.length, 1, 'WC2 ask: 1 tools/call ' + JSON.stringify(r.sent));
    assert.deepEqual(s[0].arguments, { question: NEED }, 'WC2 ask: exactly {question}');
    assert.equal(r.lines.length, 0, 'WC2 ask: a clean need writes no line ' + JSON.stringify(r.lines));

    r = await run(() => bc.needTextCall('find_bottlenecks', { question: NEED, limit: 10 }));
    s = sentTo(r, 'find_bottlenecks');
    assert.equal(s.length, 1, 'WC2 find_bottlenecks: 1 tools/call');
    assert.deepEqual(Object.keys(s[0].arguments), ['question', 'limit']);
    assert.deepEqual(s[0].arguments, { question: NEED, limit: 10 });

    r = await run(() => bc.needTextCall('find_whitespace', { question: NEED, limit: '10', shape: scope.SHAPE }));
    s = sentTo(r, 'find_whitespace');
    assert.equal(s.length, 1, 'WC2 find_whitespace: 1 tools/call');
    assert.deepEqual(s[0].arguments, { question: NEED }, 'WC2 find_whitespace: a limit that is not an integer and a shape are never copied');

    r = await run(() => bc.needTextCall('persona_card', {
      name: 'x', surname: 'y', mission: MISSION, question: NEED, archetype: 'Founder', hat: 'white', shape: scope.SHAPE, need_text: true,
    }));
    s = sentTo(r, 'persona_card');
    assert.equal(s.length, 1, 'WC2 persona_card: 1 tools/call');
    assert.deepEqual(Object.keys(s[0].arguments), ['hat', 'archetype', 'question', 'mission'], 'WC2 persona_card: the 4.6 key order');
    assert.deepEqual(s[0].arguments, { hat: 'white', archetype: 'Founder', question: NEED, mission: MISSION });
  } finally {
    delete process.env.MINDRIAN_BRAIN_SHAPE;
    bindRoom(null);
    F.useSeams(g, {});
  }
});

test('WC3 JOBK-39: an unmarked find_bottlenecks question with a room term is sent and logged room_content', async () => {
  setBits({ job_key_channel: false, words_leg: true });
  bindRoom(ELIG);
  const Q = 'how do I price copper meadow';
  try {
    const r = await run(() => bc.callTool('find_bottlenecks', { question: Q }));
    assert.equal(sentTo(r, 'find_bottlenecks').length, 1, 'WC3 1 tools/call');
    assert.ok(hasLine(r.lines, 'room_content'), 'WC3 a room_content line ' + JSON.stringify(r.lines));
    await withSwitchTrue(async () => {
      const t = await run(() => bc.callTool('find_bottlenecks', { question: Q }));
      assert.equal(t.result && t.result.egress_class, 'room_content', 'WC3 switch true: ' + JSON.stringify(t.result));
      assert.equal(t.requests, 0, 'WC3 switch true: 0 requests');
    });
  } finally {
    bindRoom(null);
    F.useSeams(g, {});
  }
});

test('WC4 need_text from an unbound session: the room predicate logs need_text_room before the guard', async () => {
  bindRoom(null);
  const orig = g.classify;
  let guardRuns = 0;
  g.classify = function () { guardRuns += 1; return orig.apply(this, arguments); };
  try {
    const r = await run(() => bc.callTool('brain_ask', { question: NEED }, { need_text: true }));
    assert.equal(sentTo(r, 'brain_ask').length, 1, 'WC4 1 tools/call');
    assert.ok(hasLine(r.lines, 'need_text_room'), 'WC4 a need_text_room line ' + JSON.stringify(r.lines));
    assert.equal(guardRuns, 1, 'WC4 1 guard run');
    guardRuns = 0;
    await withSwitchTrue(async () => {
      const t = await run(() => bc.callTool('brain_ask', { question: NEED }, { need_text: true }));
      assert.deepEqual(t.result, { error: 'egress_blocked', tool: 'brain_ask', egress_class: 'need_text_room' }, 'WC4 switch true');
      assert.equal(t.requests, 0, 'WC4 switch true: 0 requests');
      assert.equal(guardRuns, 0, 'WC4 switch true: the guard does not run');
    });
  } finally {
    g.classify = orig;
  }
});

test('WC5 need_text with a jobScope, and needTextCall on another tool: need_text_refused', async () => {
  bindRoom(ELIG);
  try {
    // brain_ask with a jobScope and the mark.
    setBits({ job_key_channel: false, words_leg: false });
    let provs = [];
    let r = await run(() => bc.callTool('brain_ask', { question: NEED }, { need_text: true, jobScope: JOB, onScope: (p) => provs.push(p) }));
    let s = sentTo(r, 'brain_ask');
    assert.equal(s.length, 1, 'WC5 brain_ask: 1 tools/call');
    assert.equal(Object.prototype.hasOwnProperty.call(s[0].arguments, 'nest'), false, 'WC5 brain_ask: no nest');
    assert.equal(provs.length, 0, 'WC5 brain_ask: onScope not called');
    assert.ok(hasLine(r.lines, 'need_text_refused'), 'WC5 brain_ask: a need_text_refused line ' + JSON.stringify(r.lines));

    // A ranked read where the channel would mint a nest: the jobScope is ignored.
    setBits({ job_key_channel: true, words_leg: false });
    cap.setToolReplies({ theo_health: { status: 200, body: scope.sse(HATT) } });
    bc._resetDestinationForTest({ hostedOrigin: srv.url });
    provs = [];
    r = await run(() => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }, { need_text: true, jobScope: JOB, onScope: (p) => provs.push(p) }));
    s = sentTo(r, 'commands_for_problem_type');
    assert.equal(s.length, 1, 'WC5 ranked: 1 tools/call');
    assert.equal(Object.prototype.hasOwnProperty.call(s[0].arguments, 'nest'), false, 'WC5 ranked: no nest');
    assert.equal(provs.length, 0, 'WC5 ranked: onScope not called');
    assert.ok(hasLine(r.lines, 'need_text_refused'), 'WC5 ranked: a need_text_refused line');
    cap.setToolReplies(null);
    bc._resetDestinationForTest({});

    // needTextCall on a tool that takes no need sentence.
    setBits({ job_key_channel: false, words_leg: false });
    r = await run(() => bc.needTextCall('recommend_chain', { problem_type: 'IllDefined' }));
    s = sentTo(r, 'recommend_chain');
    assert.equal(s.length, 1, 'WC5 recommend_chain: 1 tools/call');
    assert.deepEqual(s[0].arguments, { problem_type: 'IllDefined' }, 'WC5 recommend_chain: the fields, unmarked');
    assert.ok(hasLine(r.lines, 'need_text_refused'), 'WC5 recommend_chain: a need_text_refused line ' + JSON.stringify(r.lines));

    await withSwitchTrue(async () => {
      const a = await run(() => bc.callTool('brain_ask', { question: NEED }, { need_text: true, jobScope: JOB }));
      assert.deepEqual(a.result, { error: 'egress_blocked', tool: 'brain_ask', egress_class: 'need_text_refused' }, 'WC5s jobScope');
      assert.equal(a.requests, 0, 'WC5s jobScope: 0 requests');
      const b = await run(() => bc.needTextCall('recommend_chain', { problem_type: 'IllDefined' }));
      assert.deepEqual(b.result, { error: 'egress_blocked', tool: 'recommend_chain', egress_class: 'need_text_refused' }, 'WC5s recommend_chain');
      assert.equal(b.requests, 0, 'WC5s recommend_chain: 0 requests');
    });
  } finally {
    cap.setToolReplies(null);
    bc._resetDestinationForTest({});
    bindRoom(null);
    F.useSeams(g, {});
  }
});

test('WC6 412-07 carry: needTextCall cuts a pasted span before the wire', async () => {
  setBits({ job_key_channel: false, words_leg: true });
  bindRoom(ELIG);
  const PASTE = 'the buyers said this product is the one thing they would keep paying for every month';
  try {
    const r = await run(() => bc.needTextCall('find_bottlenecks', { question: 'I need to test "' + PASTE + '" with buyers' }));
    const s = sentTo(r, 'find_bottlenecks');
    assert.equal(s.length, 1, 'WC6 1 tools/call');
    assert.ok(!s[0].arguments.question.includes(PASTE), 'WC6 the pasted span stays local: ' + s[0].arguments.question);
    assert.ok(s[0].arguments.question.includes('[pasted text kept local]'), 'WC6 the note marks the cut');
  } finally {
    bindRoom(null);
    F.useSeams(g, {});
  }
});
