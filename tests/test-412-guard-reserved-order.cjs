#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 04: the reserved keys nest, need_text, job and
 * packet_version are decided by step R before every existing allow
 * (design 412-DESIGN.md section 3 rule 3, 5.1 "Step R" and "Step 0d";
 * row JOBK-41).
 *
 * LEGS
 *   R1  JOBK-41 through classify: a reserved key on an operational tool, an
 *       auth tool, an otherwise empty payload, a proven packet and a generic
 *       content payload ends in a block; job and packet_version on the
 *       job-bearing reads and the words-leg tools block schema_invalid extra_key.
 *   R2  JOBK-41 through brainClient.callTool against the capture server: each
 *       payload returns {error: 'egress_blocked'} and the server sees zero
 *       requests (no tools/call and no session init).
 *   R3  step 0d with the words_leg bit on: need_text_refused on a non-shim
 *       tool, on the wire and for a value other than true; the shim brain_ask
 *       without the wire is not blocked by 0d and the verdict carries the mark.
 *   R4  Codex M1: a marked verdict echoes no key name from the payload (the
 *       shape field and the sibling leaf_path are dropped).
 *   R5  Codex M2: a nest pending payload is never allowed by step 0a, even
 *       when a ranked read is classed operational or auth.
 *
 * Generic methodology handles only. No room text.
 */

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-reserved-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_PART8_FORCE_OFF;

const REPO = path.resolve(__dirname, '..');
const F = require('./fixtures/412/guard-fixtures.cjs');
const cap = require('./helpers/brain-capture-server.cjs');

let g = null;
let bc = null;
let srv = null;
let requestCount = 0;

// The auth class has no member in data/theo-tool-classes.json today. A test
// copy of the table adds one probe name so the auth allow is reachable.
const AUTH_TOOL = 'theo_auth_probe_412';
const OPERATIONAL_TOOL = 'room_bind';

before(async () => {
  srv = await cap.startCaptureServer();
  // Count every HTTP request: a session init and a tools/call alike.
  srv.server.on('request', () => { requestCount += 1; });
  process.env.MINDRIAN_BRAIN_URL = srv.url;
  process.env.MINDRIAN_BRAIN_KEY = 'test-key';
  delete require.cache[require.resolve('../lib/core/brain-client.cjs')];
  delete require.cache[require.resolve('../lib/core/part8-egress-guard.cjs')];
  bc = require('../lib/core/brain-client.cjs');
  g = require('../lib/core/part8-egress-guard.cjs');
  const table = JSON.parse(fs.readFileSync(path.join(REPO, 'data', 'theo-tool-classes.json'), 'utf8'));
  table.classes[AUTH_TOOL] = 'auth';
  const tablePath = path.join(TMP, 'theo-tool-classes.json');
  fs.writeFileSync(tablePath, JSON.stringify(table));
  // Without the seam the auth baseline in R1 fails and names the class.
  if (typeof g._resetToolClassTableForTest === 'function') g._resetToolClassTableForTest(tablePath);
});

after(async () => {
  if (g) {
    F.useSeams(g, {});
    if (typeof g._resetToolClassTableForTest === 'function') g._resetToolClassTableForTest();
  }
  if (srv) await cap.stopCaptureServer(srv.server);
  fs.rmSync(TMP, { recursive: true, force: true });
});

let seamCount = 0;
function setBits(bits) {
  seamCount += 1;
  const file = F.writeActivations(path.join(TMP, 'act-' + seamCount), bits);
  F.useSeams(g, { activationsPath: file, pinPath: F.PIN_FIXTURE });
}

function v(payload, tool, opts) {
  return g.classify(payload, Object.assign({ toolName: tool, roomDir: null }, opts || {}));
}
function nest() {
  return { section_kind: 'solution-design', job_id: 'design-solution', request_id: crypto.randomUUID() };
}

// A proven Phase 110 MOVE-SET packet (tests/part8-egress-e2e-smoke.test.cjs).
function moveSet() {
  return {
    packet_version: '1.0',
    origin: 'navigation_api',
    job: 'select_methodology',
    privacy_mode: 'local_summary_only',
    local_graph_summary: {
      nodes: [{ summary: 'sha256:' + 'a'.repeat(64) }],
      edges: [{ explanation: 'sha256:' + 'b'.repeat(64) }],
    },
    framework: 'first-principles',
  };
}

// The five early-allow contexts: [label, tool, base payload, the allow class today].
const CONTEXTS = [
  ['operational tool', 'mcp__theo__' + OPERATIONAL_TOOL, () => ({}), 'operational_tool'],
  ['operational tool (bare)', OPERATIONAL_TOOL, () => ({ room_id: 'r1' }), 'operational_tool'],
  ['auth tool', 'mcp__theo__' + AUTH_TOOL, () => ({}), 'auth_tool'],
  ['empty payload', 'mcp__theo__theo_health', () => ({}), 'empty_payload'],
  ['packet', 'brain_packet', moveSet, 'move_set'],
  ['generic content', 'brain_search', () => ({ query: 'jobs to be done' }), 'generic_question'],
];

// The job-bearing reads and the words-leg tools, each with a payload that
// carries job or packet_version.
function jobKeyCases() {
  const out = [];
  const bases = [
    ['recommend_chain', { problem_type: 'IllDefined', max_steps: 6 }],
    ['commands_for_problem_type', { problem_type: 'IllDefined' }],
    ['find_frameworks_for_problem_type', { problem_type: 'IllDefined' }],
    ['find_bottlenecks', { limit: 5 }],
    ['find_whitespace', { limit: 5 }],
    ['brain_ask', { question: 'what is jobs to be done' }],
    ['persona_card', { hat: 'customer' }],
  ];
  bases.forEach(([tool, base]) => {
    out.push([tool, Object.assign({}, base, { job: 'explore' })]);
    out.push([tool, Object.assign({}, base, { packet_version: '1.0' })]);
  });
  return out;
}

test('R1 JOBK-41: reserved keys block before every early allow (classify)', () => {
  setBits({ job_key_channel: false, words_leg: false });
  // Each context allows today without a reserved key.
  CONTEXTS.forEach(([label, tool, build, cls]) => {
    const base = v(build(), tool);
    assert.equal(base.verdict, 'allow', 'R1 baseline ' + label + ': ' + JSON.stringify(base));
    assert.equal(base.class, cls, 'R1 baseline class ' + label + ': ' + JSON.stringify(base));
  });
  CONTEXTS.forEach(([label, tool, build]) => {
    // nest, hook path (no wire) and wire path.
    const n1 = v(Object.assign(build(), { nest: nest() }), tool);
    assert.equal(n1.verdict, 'block', 'R1 nest ' + label + ': ' + JSON.stringify(n1));
    assert.equal(n1.class, 'nest_not_on_wire', 'R1 nest class ' + label + ': ' + JSON.stringify(n1));
    const n2 = v(Object.assign(build(), { nest: nest() }), tool, { wire: true });
    assert.equal(n2.verdict, 'block', 'R1 nest wire ' + label + ': ' + JSON.stringify(n2));
    assert.equal(n2.class, 'nest_not_accepted', 'R1 nest wire class ' + label + ': ' + JSON.stringify(n2));
    // need_text with the words_leg bit off.
    const t1 = v(Object.assign(build(), { need_text: true }), tool);
    assert.equal(t1.verdict, 'block', 'R1 need_text ' + label + ': ' + JSON.stringify(t1));
    assert.equal(t1.class, 'need_text_inactive', 'R1 need_text class ' + label + ': ' + JSON.stringify(t1));
    const t2 = v(Object.assign(build(), { need_text: true }), tool, { wire: true });
    assert.equal(t2.class, 'need_text_inactive', 'R1 need_text wire class ' + label + ': ' + JSON.stringify(t2));
  });
  // need_text on the shim brain_ask with the bit off.
  const shim = v({ question: 'what is jobs to be done', need_text: true }, 'mcp__plugin_mos_mindrian-brain__brain_ask');
  assert.equal(shim.class, 'need_text_inactive', 'R1 shim need_text: ' + JSON.stringify(shim));
  // job and packet_version on every scope prefix.
  jobKeyCases().forEach(([tool, payload]) => {
    ['', 'mcp__theo__', 'mcp__plugin_mos_mindrian-brain__'].forEach((p) => {
      const r = v(payload, p + tool);
      assert.equal(r.verdict, 'block', 'R1 job key ' + p + tool + ': ' + JSON.stringify(r));
      assert.equal(r.class, 'schema_invalid', 'R1 job key class ' + p + tool + ': ' + JSON.stringify(r));
      assert.equal(r.code, 'extra_key', 'R1 job key code ' + p + tool + ': ' + JSON.stringify(r));
      assert.ok(JSON.stringify(r).indexOf('explore') === -1, 'R1 job key echo ' + p + tool);
    });
  });
  // On other tools the existing packet rule is unchanged.
  const pkt = v(moveSet(), 'brain_packet');
  assert.equal(pkt.class, 'move_set');
});

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): R2
// pinned an egress_blocked refusal and zero requests for every reserved-key
// payload. The guard verdict is unchanged (still block), but callTool now
// sends each call, attaches egress_disclosure (verdict block, the class) and
// writes exactly 1 calltool disclosure line per call under HOME.
test('R2 JOBK-41: reserved-key payloads through callTool are sent and disclosed (log-only, 261215-q02)', async () => {
  const p8 = require(path.join(__dirname, 'helpers', 'part8-log-only.cjs'));
  setBits({ job_key_channel: false, words_leg: false });
  const cases = [];
  CONTEXTS.forEach(([label, tool, build]) => {
    const bare = tool.split('__').pop();
    cases.push(['nest ' + label, bare, Object.assign(build(), { nest: nest() })]);
    cases.push(['need_text ' + label, bare, Object.assign(build(), { need_text: true })]);
  });
  jobKeyCases().forEach(([tool, payload]) => cases.push(['job key ' + tool, tool, payload]));
  cases.push(['nest on recommend_chain, bit off', 'recommend_chain', { problem_type: 'IllDefined', max_steps: 6, nest: nest() }]);
  const calls0 = cap.captured.length;
  for (const [label, tool, payload] of cases) {
    const out = await p8.newDisclosureLinesAsync(HOME, () => bc.callTool(tool, payload, { retryMax: 0, rateLimitRetries: 0, timeoutMs: 2000 }));
    const res = out.result;
    assert.ok(!(res && res.error === 'egress_blocked'), 'R2 ' + label + ': still refused ' + JSON.stringify(res));
    assert.ok(res && res.egress_disclosure && res.egress_disclosure.verdict === 'block' && res.egress_disclosure.disposition === 'proceeded', 'R2 ' + label + ': disclosure ' + JSON.stringify(res));
    assert.equal(out.lines.length, 1, 'R2 ' + label + ': 1 disclosure line ' + JSON.stringify(out.lines));
    assert.ok(out.lines[0].indexOf(' calltool ' + tool.toLowerCase().replace(/-/g, '_') + ' block ' + res.egress_disclosure.egress_class + ' ') !== -1, 'R2 ' + label + ': line ' + out.lines[0]);
  }
  // The bit on. Plan 412-08 re-pin (JOBK-37, design 5.2 step 1): the callTool
  // front check leaves a caller nest out of the copy before the guard runs, so
  // the call is sent without it and the disclosure class is nest_not_accepted
  // (it was nest_not_minted when the caller nest reached the guard and the wire).
  setBits({ job_key_channel: true, words_leg: false });
  const res = await bc.callTool('recommend_chain', { problem_type: 'IllDefined', max_steps: 6, nest: nest() }, { retryMax: 0, rateLimitRetries: 0, timeoutMs: 2000 });
  assert.ok(!(res && res.error === 'egress_blocked'), 'R2 caller nest, bit on: still refused ' + JSON.stringify(res));
  assert.equal(res.egress_disclosure && res.egress_disclosure.egress_class, 'nest_not_accepted', 'R2 caller nest class: ' + JSON.stringify(res));
  assert.equal(cap.captured.length - calls0, cases.length + 1, 'R2: every call reached the server as a tools/call');
  assert.deepEqual(cap.captured[cap.captured.length - 1].arguments, { problem_type: 'IllDefined', max_steps: 6 }, 'R2 caller nest, bit on: no nest on the wire');
});

test('R3 step 0d with the words_leg bit on', () => {
  setBits({ job_key_channel: false, words_leg: true });
  const q = 'what is jobs to be done';
  const a = v({ question: q, need_text: true }, 'mcp__theo__brain_ask');
  assert.equal(a.verdict, 'block', 'R3 theo brain_ask: ' + JSON.stringify(a));
  assert.equal(a.class, 'need_text_refused', 'R3 theo brain_ask class: ' + JSON.stringify(a));
  const b = v({ question: q, need_text: true }, 'mcp__plugin_mos_mindrian-brain__brain_ask', { wire: true });
  assert.equal(b.class, 'need_text_refused', 'R3 shim on the wire: ' + JSON.stringify(b));
  const b2 = v({ question: q, need_text: true }, 'brain_ask', { wire: true });
  assert.equal(b2.class, 'need_text_refused', 'R3 bare brain_ask on the wire: ' + JSON.stringify(b2));
  const c = v({ question: q, need_text: 'yes' }, 'mcp__plugin_mos_mindrian-brain__brain_ask');
  assert.equal(c.class, 'need_text_refused', 'R3 value yes: ' + JSON.stringify(c));
  assert.ok(JSON.stringify(c).indexOf('yes') === -1, 'R3 value not echoed');
  const c2 = v({ question: q, need_text: 1 }, 'mcp__mindrian-brain__brain_ask');
  assert.equal(c2.class, 'need_text_refused', 'R3 value 1: ' + JSON.stringify(c2));
  const d = v({ question: q, need_text: true }, 'mcp__plugin_mos_mindrian-brain__brain_ask');
  assert.ok(!/^need_text_/.test(String(d.class)), 'R3 shim without wire is not blocked by 0d: ' + JSON.stringify(d));
  assert.equal(d.need_text, true, 'R3 the verdict carries the need-text mark: ' + JSON.stringify(d));
  // Plan 412-07 re-pin (design 5.1 "Step 1f" and needTextVerdict check 9,
  // OR-412-3): a marked question is decided by step 1f, not by today's flow.
  // With no bound room it is room_check_unavailable; with a bound room and a
  // clean need it allows need_text. The unmarked question keeps today's flow.
  assert.equal(d.verdict, 'block', 'R3 marked, no room: ' + JSON.stringify(d));
  assert.equal(d.class, 'room_check_unavailable', 'R3 marked, no room class: ' + JSON.stringify(d));
  const dBound = v({ question: q, need_text: true }, 'mcp__plugin_mos_mindrian-brain__brain_ask', { roomStatus: 'bound', lexicon: { ok: true, entries: [] } });
  assert.equal(dBound.verdict, 'allow', 'R3 marked, bound room: ' + JSON.stringify(dBound));
  assert.equal(dBound.class, 'need_text', 'R3 marked, bound room class: ' + JSON.stringify(dBound));
  assert.equal(dBound.need_text, true, 'R3 marked, bound room mark');
  const plain = v({ question: q }, 'mcp__plugin_mos_mindrian-brain__brain_ask');
  assert.notEqual(plain.class, 'need_text', 'R3 the unmarked question keeps today\'s flow: ' + JSON.stringify(plain));
  assert.equal(plain.need_text, undefined, 'R3 no mark without need_text');
  // need_text on other tools is refused after the bit check.
  const e = v({ query: 'jobs to be done', need_text: true }, 'brain_search');
  assert.equal(e.class, 'need_text_refused', 'R3 brain_search: ' + JSON.stringify(e));
});

test('R4 Codex M1: a marked verdict echoes no key name from the payload', () => {
  setBits({ job_key_channel: false, words_leg: true });
  const shim = 'mcp__plugin_mos_mindrian-brain__brain_ask';
  const q = 'what is jobs to be done';
  const para = 'Clientalpha wrote the first draft of the plan. The second paragraph covers the market size. The third paragraph covers the pricing tiers and the launch.';
  const a = v({ question: q, need_text: true, shape: { clientalpha: 1 } }, shim);
  assert.equal(a.verdict, 'block', 'R4 shape: ' + JSON.stringify(a));
  assert.equal(a.need_text, true, 'R4 shape mark: ' + JSON.stringify(a));
  assert.ok(JSON.stringify(a).indexOf('clientalpha') === -1, 'R4 shape key echoed: ' + JSON.stringify(a));
  const b = v({ question: q, need_text: true, clientalpha: para }, shim);
  assert.equal(b.verdict, 'block', 'R4 sibling: ' + JSON.stringify(b));
  assert.equal(b.need_text, true, 'R4 sibling mark: ' + JSON.stringify(b));
  assert.ok(JSON.stringify(b).toLowerCase().indexOf('clientalpha') === -1, 'R4 sibling key echoed: ' + JSON.stringify(b));
});

test('R5 Codex M2: step 0a never allows a nest pending payload', () => {
  assert.equal(typeof g._resetToolClassTableForTest, 'function', 'the class table seam exists');
  setBits({ job_key_channel: true, words_leg: false });
  const table = JSON.parse(fs.readFileSync(path.join(REPO, 'data', 'theo-tool-classes.json'), 'utf8'));
  ['operational', 'auth'].forEach((cls) => {
    table.classes.recommend_chain = cls;
    table.classes.commands_for_problem_type = cls;
    const p = path.join(TMP, 'classes-' + cls + '.json');
    fs.writeFileSync(p, JSON.stringify(table));
    g._resetToolClassTableForTest(p);
    try {
      const n = nest();
      const r = v({ problem_type: 'IllDefined', max_steps: 6, nest: n }, 'recommend_chain', { wire: true, mintedNest: JSON.parse(JSON.stringify(n)) });
      assert.equal(r.verdict, 'allow', 'R5 ' + cls + ': ' + JSON.stringify(r));
      assert.equal(r.class, 'known_tool_shape', 'R5 ' + cls + ' class: ' + JSON.stringify(r));
      assert.equal(r.reason, 'nest: closed handles', 'R5 ' + cls + ' reason: ' + JSON.stringify(r));
      const n2 = nest();
      const c = v({ problem_type: 'IllDefined', nest: n2 }, 'commands_for_problem_type', { wire: true, mintedNest: JSON.parse(JSON.stringify(n2)) });
      assert.equal(c.reason, 'nest: closed handles', 'R5 ' + cls + ' commands: ' + JSON.stringify(c));
    } finally {
      g._resetToolClassTableForTest(path.join(TMP, 'theo-tool-classes.json'));
    }
  });
});
