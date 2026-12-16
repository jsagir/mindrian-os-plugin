#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 07: the words leg in the guard (design 412-DESIGN.md
 * sections 4.6, 5.1 "Step R" words bullet, "Step 1f", "needTextVerdict" and
 * section 6; rows JOBK-22, JOBK-23, JOBK-39; OR-412-3).
 *
 * Owner rulings 2026-12-15 ("do not block anything"): a guard verdict is a
 * record, not a refusal. The hook and callTool send the call and write 1
 * disclosure line through decide() (lib/core/part8-disposition.cjs). The
 * refusal returns only when RUNTIME_BLOCKS is true (leg G1c, test seam only).
 *
 * LEGS
 *   G1   JOBK-22 guard half, bit false: every need gets need_text_inactive.
 *   G1b  proceed-and-log (the committed switch): callTool and the hook send
 *        the call and write 1 disclosure line.
 *   G1c  switch true (test seam only): callTool returns egress_blocked with 0
 *        requests, and the hook exits 2.
 *   G2   JOBK-23: needTextVerdict, every check in order.
 *   G2b  Codex round 1 B1: normalized variants meet checks 7 to 11.
 *   G2c  Codex round 2 B2: no grammar relaxation when a script row is needed.
 *   G3   NB2: needTextVerdict never calls the object scanner.
 *   G4   bit true: shape, extra key, need_text_refused.
 *   G5   JOBK-39 guard half: the find_bottlenecks, find_whitespace and
 *        persona_card rows.
 *   G6   the committed switch stays false.
 *   G7   trippedBy categories for the new codes.
 *
 * Generic methodology words only. No room text. No em dash and no en dash.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const { spawnSync } = require('node:child_process');
const { test, before, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-words-'));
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

const REPO = path.resolve(__dirname, '..');
const HOOK = path.join(REPO, 'scripts', 'part8-egress-guard-hook.cjs');
const DISP = path.join(REPO, 'lib', 'core', 'part8-disposition.cjs');
const GUARD = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const CLIENT = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const EGRESS = path.join(REPO, 'lib', 'core', 'rs-egress-prompts.cjs');
const F = require('./fixtures/412/guard-fixtures.cjs');
const R = require('./fixtures/412/room-fixtures.cjs');
const cap = require('./helpers/brain-capture-server.cjs');
const p8 = require('./helpers/part8-log-only.cjs');

const ISO = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z';
const NEED = 'I need to show investors the market is real';
const SHIM_ASK = 'mcp__plugin_mos_mindrian-brain__brain_ask';
const CALL_OPTS = { retryMax: 0, rateLimitRetries: 0, timeoutMs: 2000 };

let g = null;
let bc = null;
let srv = null;
let requestCount = 0;
let ROOM = null;
let LEX = null;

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
  // A synthetic bound room: its folder name is the one lexicon entry.
  ROOM = R.makeRoom(ROOMS, { name: 'copper-meadow' });
  LEX = require('../lib/core/part8-room-lexicon.cjs').loadRoomLexicon(ROOM);
});

after(async () => {
  if (g) F.useSeams(g, {});
  if (srv) await cap.stopCaptureServer(srv.server);
  fs.rmSync(TMP, { recursive: true, force: true });
});

let seamCount = 0;
function setBits(bits, pinPath) {
  seamCount += 1;
  const file = F.writeActivations(path.join(TMP, 'act-' + seamCount), bits);
  F.useSeams(g, { activationsPath: file, pinPath: pinPath === undefined ? F.PIN_FIXTURE : pinPath });
}

// The options callTool or the hook passes for a bound room.
function bound(extra) {
  return Object.assign({ roomDir: ROOM, roomStatus: 'bound', lexicon: LEX, lexiconScope: 'session' }, extra || {});
}
function cls(payload, tool, opts) {
  return g.classify(payload, Object.assign({ toolName: tool }, opts || {}));
}
function ntv(text, extra) {
  return g.needTextVerdict(text, Object.assign({ toolName: SHIM_ASK, cap: 240, roomDir: ROOM, roomStatus: 'bound', lexicon: LEX }, extra || {}));
}
function isBlock(v, c, label) {
  assert.ok(v && typeof v === 'object', label + ': a verdict');
  assert.equal(v.verdict, 'block', label + ': ' + JSON.stringify(v));
  assert.equal(v.class, c, label + ' class: ' + JSON.stringify(v));
}
function isAllowNeed(v, label) {
  assert.ok(v && typeof v === 'object', label + ': a verdict');
  assert.equal(v.verdict, 'allow', label + ': ' + JSON.stringify(v));
  assert.equal(v.class, 'need_text', label + ' class: ' + JSON.stringify(v));
}

// ---------------------------------------------------------------------------
// The switch-true seam (revision 2026-12-15; technique of
// tests/test-261215-q02-part8-log-only.cjs H8 and tests/test-400-3-guard-deadline.cjs G10).
// ---------------------------------------------------------------------------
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
function switchTruePreload() {
  const file = path.join(TMP, 'switch-true-preload.cjs');
  fs.writeFileSync(file, [
    "'use strict';",
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "const Module = require('node:module');",
    'const DISP = ' + JSON.stringify(DISP) + ';',
    "const src = fs.readFileSync(DISP, 'utf8').replace('RUNTIME_BLOCKS = false', 'RUNTIME_BLOCKS = true');",
    'const m = new Module(DISP, null);',
    'm.filename = DISP;',
    'm.paths = Module._nodeModulePaths(path.dirname(DISP));',
    'm._compile(src, DISP);',
    'm.loaded = true;',
    'require.cache[DISP] = m;',
    '',
  ].join('\n'));
  return file;
}

function runHook(toolName, toolInput, preArgs) {
  const home = fs.mkdtempSync(path.join(TMP, 'hook-home-'));
  const env = Object.assign({}, process.env, { HOME: home, USERPROFILE: home, MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9', PART8_FORCE_BRAIN_AVAILABLE: '1' });
  for (const k of ['CLAUDE_ACTIVE_ROOM', 'MINDRIAN_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_PART8_FORCE_OFF']) delete env[k];
  const res = spawnSync(process.execPath, (preArgs || []).concat([HOOK]), {
    input: JSON.stringify({ tool_name: toolName, tool_input: toolInput }),
    env: env,
    encoding: 'utf8',
    timeout: 30000,
  });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '', lines: p8.disclosureLines(home) };
}

// ---------------------------------------------------------------------------
// G1 JOBK-22 guard half: bit false.
// ---------------------------------------------------------------------------
test('G1 JOBK-22: with words_leg false every need gets need_text_inactive', () => {
  setBits({ job_key_channel: false, words_leg: false });
  isBlock(cls({ question: NEED, need_text: true }, SHIM_ASK), 'need_text_inactive', 'G1 marked shim brain_ask');
  isBlock(cls({ question: NEED }, 'mcp__theo__find_bottlenecks'), 'need_text_inactive', 'G1 unmarked find_bottlenecks');
  isBlock(cls({ question: 'ask jane.doe@example.com about the market' }, 'mcp__theo__find_bottlenecks'), 'need_text_inactive', 'G1 email (the bit check comes first)');
  isBlock(cls({ hat: 'white', mission: 'x' }, 'mcp__theo__persona_card'), 'need_text_inactive', 'G1 persona_card mission');
  isBlock(cls({ question: NEED }, 'find_whitespace', bound({ wire: true })), 'need_text_inactive', 'G1 find_whitespace on the wire');
  isBlock(cls({ question: NEED, limit: 5 }, 'mcp__plugin_mos_mindrian-brain__find_bottlenecks', bound()), 'need_text_inactive', 'G1 shim find_bottlenecks, bound room');
  // The acceptance probe of Task 3.
  isBlock(cls({ question: 'a@b.co' }, 'mcp__theo__find_bottlenecks'), 'need_text_inactive', 'G1 acceptance probe');
  // callTool's own mark (opts.needText) also meets the bit check first.
  isBlock(cls({ question: NEED }, 'brain_ask', { wire: true, needText: true }), 'need_text_inactive', 'G1 opts.needText');
  // No verdict echoes the text.
  const v = cls({ question: 'ask jane.doe@example.com' }, 'mcp__theo__find_bottlenecks');
  assert.ok(JSON.stringify(v).indexOf('jane') === -1, 'G1 no text echoed: ' + JSON.stringify(v));
});

test('G1b proceed-and-log: callTool and the hook send the call and write 1 line (RUNTIME_BLOCKS false)', async () => {
  setBits({ job_key_channel: false, words_leg: false });
  const calls0 = cap.captured.length;
  const out = await p8.newDisclosureLinesAsync(HOME, () => bc.callTool('find_bottlenecks', { question: NEED }, CALL_OPTS));
  const res = out.result;
  const sent = cap.captured.slice(calls0).filter((c) => c.name === 'find_bottlenecks');
  assert.equal(sent.length, 1, 'G1b 1 tools/call ' + JSON.stringify(cap.captured.slice(calls0)));
  assert.equal(sent[0].arguments && sent[0].arguments.question, NEED, 'G1b the arguments hold the question');
  assert.ok(!(res && res.error === 'egress_blocked'), 'G1b not refused: ' + JSON.stringify(res));
  assert.ok(res && res.egress_disclosure, 'G1b disclosure: ' + JSON.stringify(res));
  assert.equal(res.egress_disclosure.egress_class, 'need_text_inactive');
  assert.equal(res.egress_disclosure.disposition, 'proceeded');
  assert.equal(out.lines.length, 1, 'G1b 1 line ' + JSON.stringify(out.lines));
  assert.match(out.lines[0], new RegExp('^' + ISO + ' calltool find_bottlenecks block need_text_inactive none proceeded$'));

  const h = runHook('mcp__theo__find_bottlenecks', { question: NEED });
  assert.equal(h.status, 0, 'G1b hook exit (stderr: ' + h.stderr.slice(0, 200) + ')');
  assert.ok(!/Canon Part 8/.test(h.stderr), 'G1b hook prints no Part 8 text');
  assert.equal(h.lines.length, 1, 'G1b hook 1 line ' + JSON.stringify(h.lines));
  assert.match(h.lines[0], new RegExp('^' + ISO + ' hook find_bottlenecks block need_text_inactive none proceeded$'));
});

test('G1c switch true (test seam only): callTool refuses with 0 requests and the hook exits 2', async () => {
  setBits({ job_key_channel: false, words_leg: false });
  const prev = require.cache[DISP];
  require.cache[DISP] = switchTrueModule();
  try {
    assert.equal(require(DISP).RUNTIME_BLOCKS, true, 'G1c the seam is installed');
    const before0 = requestCount;
    const res = await bc.callTool('find_bottlenecks', { question: NEED }, CALL_OPTS);
    assert.equal(res && res.error, 'egress_blocked', 'G1c refused: ' + JSON.stringify(res));
    assert.equal(res.egress_class, 'need_text_inactive', 'G1c class: ' + JSON.stringify(res));
    assert.equal(requestCount - before0, 0, 'G1c 0 requests');
  } finally {
    if (prev) require.cache[DISP] = prev;
    else delete require.cache[DISP];
  }
  assert.equal(require(DISP).RUNTIME_BLOCKS, false, 'G1c the committed switch is back');
  const h = runHook('mcp__theo__find_bottlenecks', { question: NEED }, ['--require', switchTruePreload()]);
  assert.equal(h.status, 2, 'G1c hook exits 2 (stderr: ' + h.stderr.slice(0, 200) + ')');
});

// ---------------------------------------------------------------------------
// G2 JOBK-23: needTextVerdict, bit true, bound room fixture.
// ---------------------------------------------------------------------------
const PASTED = 'I need to test "the market is real and buyers will pay" with buyers';
const BODY = 'I need to show investors the market is real. We sold forty units last month. The buyers came back twice. Our churn was low and steady.';
const G2_CASES = [
  ['non-Latin letters', 'I need to show investors השוק', {}, 'need_text_script'],
  ['241 characters', 'a'.repeat(241), {}, 'need_text_over_cap'],
  ['an email', 'ask jane.doe@example.com about the market', {}, 'content_set'],
  ['a place name', 'I need investors in Haifa', {}, 'content_set'],
  ['a credential-shaped token', 'I need to rotate sk-ant-api03-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789', {}, 'content_set'],
  ['an opaque long token', 'I need to check abcdefghijklmnopqrstuvwxyz0123456789', {}, 'content_set'],
  ['a protected word', 'our confidential launch plan', {}, 'need_text_confidential'],
  ['secret', 'secret pricing', {}, 'need_text_confidential'],
  ['an unknown proper name', 'I need to ask Dana Whitfield about the market', {}, 'need_text_name'],
  ['the room is unbound', NEED, { roomStatus: 'unbound', roomDir: null, lexicon: null }, 'room_check_unavailable'],
  ['a room-lexicon term', 'how do I price copper meadow', {}, 'room_content'],
  ['a pasted quote', PASTED, {}, 'sprouts_required'],
  ['a body', BODY, {}, 'sprouts_required'],
];

test('G2 JOBK-23: needTextVerdict runs its checks in order on the bare string', () => {
  setBits({ job_key_channel: false, words_leg: true });
  assert.equal(typeof g.needTextVerdict, 'function', 'needTextVerdict is exported');
  for (const [label, text, extra, want] of G2_CASES) {
    const v = ntv(text, extra);
    isBlock(v, want, 'G2 ' + label);
    assert.ok(typeof v.reason === 'string' && v.reason.indexOf(text) === -1, 'G2 ' + label + ': no text in the reason');
  }
  const lexHit = ntv('how do I price copper meadow');
  assert.ok(g.TOKEN_CLASSES.indexOf(lexHit.token_class) !== -1, 'G2 room_content token_class from TOKEN_CLASSES: ' + JSON.stringify(lexHit));
  assert.equal(ntv(PASTED).token_class, 'pasted_text', 'G2 pasted token_class');
  assert.equal(ntv(BODY).token_class, 'body_shape', 'G2 body token_class');
  isAllowNeed(ntv(NEED), 'G2 the canonical need sentence');
  isAllowNeed(ntv('our market size'), 'G2 our market size');
  // Check 2: not a non-empty string.
  isBlock(ntv(''), 'need_text_empty', 'G2 empty');
  isBlock(ntv(7), 'need_text_empty', 'G2 number');
  // Check 1 comes first: bit off gives need_text_inactive for every input.
  setBits({ job_key_channel: false, words_leg: false });
  for (const [label, text, extra] of G2_CASES) isBlock(ntv(text, extra), 'need_text_inactive', 'G2 bit off ' + label);
  isBlock(ntv(NEED), 'need_text_inactive', 'G2 bit off canonical');
});

// Codex round 1 B1: checks 7 to 11 also see the normalized text (NFKC, format
// characters stripped), the view theoVerdict uses at check 12, so a
// zero-width or fullwidth variant cannot reach the grammar relaxation.
test('G2b Codex B1: a zero-width or fullwidth variant meets checks 7 to 11', () => {
  setBits({ job_key_channel: false, words_leg: true });
  const cases = [
    ['zero-width secret', 'se\u200bcret pricing', 'need_text_confidential'],
    ['fullwidth secret', '\uff53\uff45\uff43\uff52\uff45\uff54 pricing', 'need_text_confidential'],
    ['zero-width confidential', 'our confi\u200bdential launch plan', 'need_text_confidential'],
    ['zero-width name', 'I need to ask Da\u200bna Whit\u200bfield about the market', 'need_text_name'],
    ['fullwidth name', 'I need to ask \uff24\uff41\uff4e\uff41 Whitfield about the market', 'need_text_name'],
    ['zero-width room word', 'how do I price cop\u200bper meadow', 'room_content'],
  ];
  for (const [label, text, want] of cases) {
    isBlock(ntv(text), want, 'G2b ' + label);
    isBlock(cls({ question: text }, 'mcp__theo__find_bottlenecks', bound()), want, 'G2b classify ' + label);
  }
  isAllowNeed(ntv('I need to show investors the market\u200b is real'), 'G2b a zero-width in a clean need');
});

// Codex round 2 B2: the script-proof rows (Latin letters outside ASCII) mix
// protected words and names with grammar, so the grammar relaxation of check
// 12 applies only to a text that needs no script row (D-08: an English need).
test('G2c Codex B2: no grammar relaxation for a text that needs a script row', () => {
  setBits({ job_key_channel: false, words_leg: true });
  const cases = [
    ['a Spanish protected word', 'informaci\u00f3n confidencial'],
    ['an accented proper name', 'How can we ask \u00c1lvaro about the market for a new product and validate demand with buyers next week?'],
  ];
  for (const [label, text] of cases) {
    const v = ntv(text);
    assert.equal(v.verdict, 'block', 'G2c ' + label + ': ' + JSON.stringify(v));
    const c = cls({ question: text }, 'mcp__theo__find_whitespace', bound());
    assert.equal(c.verdict, 'block', 'G2c classify ' + label + ': ' + JSON.stringify(c));
  }
  // The ASCII grammar relaxation is unchanged.
  isAllowNeed(ntv(NEED), 'G2c the canonical need sentence');
  isAllowNeed(ntv('our market size'), 'G2c our market size');
});

test('G3 NB2: needTextVerdict never calls the object scanner', () => {
  setBits({ job_key_channel: false, words_leg: true });
  const egress = require(EGRESS);
  const orig = egress.auditQueryObject;
  let calls = 0;
  egress.auditQueryObject = function () { calls += 1; return orig.apply(this, arguments); };
  try {
    for (const [, text, extra] of G2_CASES) ntv(text, extra);
    ntv(NEED);
    ntv('our market size');
  } finally {
    egress.auditQueryObject = orig;
  }
  assert.equal(calls, 0, 'G3 scanForContent (auditQueryObject) calls: ' + calls);
  const src = fs.readFileSync(GUARD, 'utf8');
  const start = src.indexOf('\nfunction needTextVerdict(');
  assert.ok(start !== -1, 'G3 needTextVerdict is a top-level function');
  const body = src.slice(start, src.indexOf('\n}\n', start));
  assert.ok(body.indexOf('scanForContent(') === -1, 'G3 the body names no scanForContent call');
  assert.ok(body.indexOf('_safeAudit(') !== -1, 'G3 the body scans with _safeAudit');
});

// ---------------------------------------------------------------------------
// G4: bit true, step 1f checks 2 to 4 and step 0d.
// ---------------------------------------------------------------------------
test('G4 bit true: shape, extra key and need_text_refused', () => {
  setBits({ job_key_channel: false, words_leg: true });
  const s = cls({ question: NEED, need_text: true, shape: { problem_type: 'IllDefined' } }, SHIM_ASK, bound());
  isBlock(s, 'need_text_with_shape', 'G4 shape');
  const x = cls({ question: NEED, need_text: true, context: 'more' }, SHIM_ASK, bound());
  isBlock(x, 'schema_invalid', 'G4 extra key');
  assert.equal(x.code, 'extra_key', 'G4 extra key code');
  assert.ok(JSON.stringify(x).indexOf('context') === -1, 'G4 the key name is not echoed');
  isBlock(cls({ question: NEED, need_text: true }, 'mcp__theo__brain_ask', bound()), 'need_text_refused', 'G4 theo brain_ask');
  isBlock(cls({ question: NEED, need_text: true }, SHIM_ASK, bound({ wire: true })), 'need_text_refused', 'G4 wire');
  isBlock(cls({ question: NEED, need_text: 'yes' }, SHIM_ASK, bound()), 'need_text_refused', 'G4 value yes');
  // The marked shim brain_ask with a clean need allows need_text.
  const ok = cls({ question: NEED, need_text: true }, SHIM_ASK, bound());
  isAllowNeed(ok, 'G4 marked shim brain_ask');
  assert.equal(ok.need_text, true, 'G4 the verdict carries the mark');
  // callTool's mark on a tool outside the rows.
  isBlock(cls({ query: 'jobs to be done' }, 'brain_search', bound({ wire: true, needText: true })), 'need_text_refused', 'G4 opts.needText off the rows');
  // A need decided by step 1f never reaches theoVerdict on the whole payload:
  // the room check still runs inside needTextVerdict.
  isBlock(cls({ question: 'how do I price copper meadow', need_text: true }, SHIM_ASK, bound()), 'room_content', 'G4 room word');
});

// ---------------------------------------------------------------------------
// G5 JOBK-39 guard half: the three non-ask rows.
// ---------------------------------------------------------------------------
test('G5 JOBK-39: find_bottlenecks, find_whitespace and persona_card rows', () => {
  setBits({ job_key_channel: false, words_leg: true });
  for (const tool of ['find_bottlenecks', 'find_whitespace']) {
    for (const scope of ['', 'mcp__theo__', 'mcp__plugin_mos_mindrian-brain__']) {
      isAllowNeed(cls({ question: NEED, limit: 10 }, scope + tool, bound()), 'G5 ' + scope + tool + ' limit 10');
      isAllowNeed(cls({ question: NEED }, scope + tool, bound()), 'G5 ' + scope + tool + ' no limit');
    }
    const l51 = cls({ question: NEED, limit: 51 }, tool, bound());
    isBlock(l51, 'schema_invalid', 'G5 ' + tool + ' limit 51');
    assert.equal(l51.code, 'limit', 'G5 ' + tool + ' limit code');
    assert.equal(cls({ question: NEED, limit: 0 }, tool, bound()).code, 'limit', 'G5 ' + tool + ' limit 0');
    assert.equal(cls({ question: NEED, limit: 2.5 }, tool, bound()).code, 'limit', 'G5 ' + tool + ' limit 2.5');
    assert.equal(cls({ question: NEED, limit: '10' }, tool, bound()).code, 'limit', 'G5 ' + tool + ' limit string');
    isBlock(cls({ question: 'ask jane.doe@example.com' }, tool, bound()), 'content_set', 'G5 ' + tool + ' email');
    isBlock(cls({ question: NEED, mission: 'x' }, tool, bound()), 'schema_invalid', 'G5 ' + tool + ' mission is outside the row');
  }
  const P = 'mcp__theo__persona_card';
  isAllowNeed(cls({ hat: 'white', question: NEED, mission: 'Test whether the market is real' }, P, bound()), 'G5 persona_card');
  isAllowNeed(cls({ hat: 'white', archetype: 'Founder', question: NEED }, P, bound()), 'G5 persona_card archetype');
  isAllowNeed(cls({ hat: 'black', mission: 'Test whether the market is real' }, P, bound()), 'G5 persona_card mission only');
  isBlock(cls({ hat: 'white', question: NEED, mission: 'm'.repeat(201) }, P, bound()), 'need_text_over_cap', 'G5 mission 201');
  isBlock(cls({ hat: 'white', question: 'q'.repeat(201) }, P, bound()), 'need_text_over_cap', 'G5 question 201');
  for (const k of ['name', 'surname']) {
    const v = cls(Object.assign({ hat: 'white', question: NEED }, { [k]: 'Ada' }), P, bound());
    isBlock(v, 'schema_invalid', 'G5 ' + k);
    assert.equal(v.code, 'extra_key', 'G5 ' + k + ' code');
  }
  const h = cls({ hat: 'purple', question: NEED }, P, bound());
  isBlock(h, 'schema_invalid', 'G5 hat outside the enum');
  assert.equal(h.code, 'hat', 'G5 hat code');
  assert.equal(cls({ question: NEED }, P, bound()).code, 'hat', 'G5 missing hat');
  assert.equal(cls({ hat: 'white', archetype: 'Wizard', question: NEED }, P, bound()).code, 'archetype', 'G5 archetype outside the enum');
  // persona_card with no text field is not need text and keeps today's flow.
  const noText = cls({ hat: 'white' }, P, bound());
  assert.ok(!/^need_text/.test(String(noText.class)), 'G5 hat only is not need text: ' + JSON.stringify(noText));
  // A pin with no persona enums (schema 1 shape): every hat fails closed.
  const schema1 = JSON.parse(fs.readFileSync(F.PIN_FIXTURE, 'utf8'));
  delete schema1.nest_contract;
  delete schema1.persona_enums;
  const schema1Path = path.join(TMP, 'schema1-pin.json');
  fs.writeFileSync(schema1Path, JSON.stringify(schema1, null, 2) + '\n');
  setBits({ job_key_channel: false, words_leg: true }, schema1Path);
  const noEnums = cls({ hat: 'white', question: NEED }, P, bound());
  isBlock(noEnums, 'schema_invalid', 'G5 pin without persona enums');
  assert.equal(noEnums.code, 'hat', 'G5 pin without persona enums code');
  // Plan 18 (JOBK-12): the committed pin is re-pinned by --live and carries the persona enums.
  setBits({ job_key_channel: false, words_leg: true }, null);
  isAllowNeed(cls({ hat: 'white', question: NEED }, P, bound()), 'G5 committed pin allows an enum hat');
  const committedPurple = cls({ hat: 'purple', question: NEED }, P, bound());
  isBlock(committedPurple, 'schema_invalid', 'G5 committed pin hat outside the enum');
  assert.equal(committedPurple.code, 'hat', 'G5 committed pin hat code');
});

test('G7 trippedBy names a fixed category for every step 1f and needTextVerdict code', () => {
  const t = (v) => g.trippedBy(v).code;
  assert.equal(t({ verdict: 'block', class: 'need_text_with_shape' }), 'unexpected_key');
  assert.equal(t({ verdict: 'block', class: 'need_text_empty' }), 'empty_payload');
  assert.equal(t({ verdict: 'block', class: 'need_text_over_cap' }), 'question_too_long');
  assert.equal(t({ verdict: 'block', class: 'schema_invalid', code: 'hat' }), 'param_out_of_range');
  assert.equal(t({ verdict: 'block', class: 'schema_invalid', code: 'archetype' }), 'param_out_of_range');
  for (const c of ['need_text_script', 'need_text_confidential', 'need_text_name']) {
    assert.ok(Object.prototype.hasOwnProperty.call(g.TRIP_CATEGORIES, t({ verdict: 'block', class: c })), c);
  }
});

test('G6 the switch stays false in the committed module', () => {
  const src = fs.readFileSync(DISP, 'utf8');
  assert.equal((src.match(/^const RUNTIME_BLOCKS = false;$/gm) || []).length, 1);
});
