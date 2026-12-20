#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 01: the activation reader, the pin enums and the exact
 * schemas on the three job-bearing reads (design 412-DESIGN.md section 5.1,
 * rule 6, D-01, D-02; requirements JOBK-35, JOBK-05 shape legs, JOBK-28
 * reader part).
 *
 * LEGS
 *   A1 to A4  activation(): the committed file, a bad file, FORCE_OFF, no env can set a bit true.
 *   P1, P2    pinnedNestEnums(): the D-01 section map and the persona enums; empty when the pin has no fields.
 *   S1 to S6  exact schemas with fixed codes, valid payloads unchanged, alias outputs on-enum,
 *             the recommend_chain shape key, the nest_contract row, the old prover signature.
 *   T1        trippedBy() names a fitting category for a schema_invalid block.
 *
 * Generic methodology handles only. No room text. No network.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-guard-'));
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
delete process.env.MINDRIAN_PART8_JOB_KEY_CHANNEL;
delete process.env.MINDRIAN_PART8_ACTIVATIONS;

const REPO = path.resolve(__dirname, '..');
const g = require('../lib/core/part8-egress-guard.cjs');
const F = require('./fixtures/412/guard-fixtures.cjs');

const ACT_DIR = path.join(TMP, 'act');
const ENV_KEYS = ['MINDRIAN_PART8_FORCE_OFF', 'MINDRIAN_PART8_JOB_KEY_CHANNEL', 'MINDRIAN_PART8_ACTIVATIONS'];

function resetEnv() {
  ENV_KEYS.forEach((k) => { delete process.env[k]; });
}
function resetSeams() {
  if (typeof g._resetActivationsForTest === 'function') g._resetActivationsForTest();
  g._resetMethodPinForTest();
}

after(() => {
  resetEnv();
  resetSeams();
  fs.rmSync(TMP, { recursive: true, force: true });
});

// The three route prefixes a job-bearing read arrives under: the bare name
// (brain-client callTool), the theo stdio server and a claude.ai connector.
const PREFIXES = ['', 'mcp__theo__', 'mcp__claude_ai_Theo__'];

function v(payload, tool, extra) {
  return g.classify(payload, Object.assign({ toolName: tool, roomDir: null }, extra || {}));
}

function expectBlock(label, payload, tool, code) {
  PREFIXES.forEach((p) => {
    const r = v(payload, p + tool);
    assert.equal(r.verdict, 'block', label + ' [' + p + tool + '] verdict: ' + JSON.stringify(r));
    assert.equal(r.class, 'schema_invalid', label + ' [' + p + tool + '] class: ' + JSON.stringify(r));
    assert.equal(r.code, code, label + ' [' + p + tool + '] code: ' + JSON.stringify(r));
  });
}

function expectAllow(label, payload, tool, cls) {
  PREFIXES.forEach((p) => {
    const r = v(payload, p + tool);
    assert.equal(r.verdict, 'allow', label + ' [' + p + tool + '] verdict: ' + JSON.stringify(r));
    assert.equal(r.class, cls, label + ' [' + p + tool + '] class: ' + JSON.stringify(r));
  });
}

const VALID_SHAPE = Object.freeze({
  schema_version: 1,
  problem_type: 'IllDefined',
  stage: 'Phase1',
  role: 'founder',
  domain_tag: 'unknown',
  constraint_categories: [],
});

// ---------------------------------------------------------------------------
// A: the activation reader
// ---------------------------------------------------------------------------

test('A1 the committed activation file has exactly schema, job_key_channel and words_leg', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(REPO, 'data', 'part8-activations.json'), 'utf8'));
  assert.deepEqual(Object.keys(doc).sort(), ['job_key_channel', 'schema', 'words_leg']);
  assert.equal(doc.schema, 'mos.part8-activations/3');
  assert.equal(typeof doc.job_key_channel, 'boolean');
  assert.equal(doc.words_leg, false);
  // The default reader agrees with the committed words_leg bit.
  resetEnv();
  resetSeams();
  assert.equal(g.activation('words_leg'), false);
  assert.equal(g.activation('job_key_channel'), doc.job_key_channel);
});

test('A2 a malformed or missing activation file gives false for both bits', () => {
  resetEnv();
  const bad = path.join(ACT_DIR, 'bad.json');
  fs.mkdirSync(ACT_DIR, { recursive: true });
  fs.writeFileSync(bad, '{"schema":"mos.part8-activations/3","job_key_channel":true,');
  F.useSeams(g, { activationsPath: bad, pinPath: F.PIN_FIXTURE });
  assert.equal(g.activation('job_key_channel'), false);
  assert.equal(g.activation('words_leg'), false);

  F.useSeams(g, { activationsPath: path.join(ACT_DIR, 'absent.json'), pinPath: F.PIN_FIXTURE });
  assert.equal(g.activation('job_key_channel'), false);
  assert.equal(g.activation('words_leg'), false);

  const wrongSchema = path.join(ACT_DIR, 'wrong-schema.json');
  fs.writeFileSync(wrongSchema, JSON.stringify({ schema: 'mos.part8-activations/2', job_key_channel: true, words_leg: true }));
  F.useSeams(g, { activationsPath: wrongSchema, pinPath: F.PIN_FIXTURE });
  assert.equal(g.activation('job_key_channel'), false);
  assert.equal(g.activation('words_leg'), false);

  const truthy = path.join(ACT_DIR, 'truthy.json');
  fs.writeFileSync(truthy, JSON.stringify({ schema: 'mos.part8-activations/3', job_key_channel: 'true', words_leg: 1 }));
  F.useSeams(g, { activationsPath: truthy, pinPath: F.PIN_FIXTURE });
  assert.equal(g.activation('job_key_channel'), false, 'only the value true turns a bit on');
  assert.equal(g.activation('words_leg'), false, 'only the value true turns a bit on');

  assert.equal(g.activation('no_such_bit'), false);
  resetSeams();
});

test('A3 MINDRIAN_PART8_FORCE_OFF forces the named bits false', () => {
  resetEnv();
  const both = F.writeActivations(path.join(ACT_DIR, 'both'), { job_key_channel: true, words_leg: true });
  F.useSeams(g, { activationsPath: both, pinPath: F.PIN_FIXTURE });
  assert.equal(g.activation('job_key_channel'), true);
  assert.equal(g.activation('words_leg'), true);

  process.env.MINDRIAN_PART8_FORCE_OFF = 'job_key_channel';
  assert.equal(g.activation('job_key_channel'), false);
  assert.equal(g.activation('words_leg'), true);

  process.env.MINDRIAN_PART8_FORCE_OFF = 'job_key_channel, words_leg';
  assert.equal(g.activation('job_key_channel'), false);
  assert.equal(g.activation('words_leg'), false);
  resetEnv();
  resetSeams();
});

test('A4 no environment variable can set a bit true', () => {
  resetEnv();
  const off = F.writeActivations(path.join(ACT_DIR, 'off'), { job_key_channel: false, words_leg: false });
  F.useSeams(g, { activationsPath: off, pinPath: F.PIN_FIXTURE });
  process.env.MINDRIAN_PART8_JOB_KEY_CHANNEL = '1';
  process.env.MINDRIAN_PART8_ACTIVATIONS = 'true';
  process.env.MINDRIAN_PART8_FORCE_OFF = '';
  assert.equal(g.activation('job_key_channel'), false);
  assert.equal(g.activation('words_leg'), false);
  resetEnv();
  resetSeams();
});

test('A5 the guard is the one reader of the activation file in lib and scripts', () => {
  const hits = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === 'node_modules') continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (/\.(c?js|ts|sh)$/.test(ent.name) && fs.readFileSync(p, 'utf8').indexOf('part8-activations.json') !== -1) {
        hits.push(path.relative(REPO, p));
      }
    }
  }
  walk(path.join(REPO, 'lib'));
  walk(path.join(REPO, 'scripts'));
  assert.deepEqual(hits, ['lib/core/part8-egress-guard.cjs']);
});

// ---------------------------------------------------------------------------
// P: the pin enums
// ---------------------------------------------------------------------------

test('P1 the pin fixture gives the D-01 section map, 12 section kinds and the persona enums', () => {
  F.useSeams(g, { pinPath: F.PIN_FIXTURE });
  const e = g.pinnedNestEnums();
  const pin = JSON.parse(fs.readFileSync(F.PIN_FIXTURE, 'utf8'));
  assert.equal(e.section_for_job.get('design-solution'), 'solution-design');
  assert.equal(e.section_for_job.get('understand-market'), 'market-analysis', 'first section in Theo order');
  assert.equal(e.section_for_job.get('plan-execution'), 'team-execution', 'first section in Theo order');
  assert.equal(e.section_for_job.get('prepare-pitch'), 'strategy', 'a job with no section falls back to strategy');
  assert.equal(e.section_for_job.size, 20);
  pin.user_job_ids.forEach((j) => assert.ok(e.section_for_job.has(j), 'section_for_job has ' + j));
  assert.equal(e.user_job_ids.size, 20);
  assert.equal(e.section_kinds.size, 12);
  assert.ok(e.section_kinds.has('personas'));
  assert.ok(e.section_kinds.has('strategy'));
  assert.equal(e.persona_hats.size, 6);
  assert.ok(e.persona_hats.has('white'));
  assert.equal(e.persona_archetypes.size, 7);
  assert.ok(e.persona_archetypes.has('Domain Expert'));
  resetSeams();
});

// Plan 18 (JOBK-12): the committed pin now carries nest_contract and persona_enums (the --live re-pin), so the
// schema-1 pin shape (no nest_contract, no persona_enums) is written here from the contract fixture to keep the
// fail-closed proof.
function writeSchema1Pin() {
  const pin = JSON.parse(fs.readFileSync(F.PIN_FIXTURE, 'utf8'));
  delete pin.nest_contract;
  delete pin.persona_enums;
  fs.mkdirSync(ACT_DIR, { recursive: true });
  const file = path.join(ACT_DIR, 'schema1-pin.json');
  fs.writeFileSync(file, JSON.stringify(pin, null, 2) + '\n');
  return file;
}

test('P2 a pin without nest_contract and persona_enums gives empty sets', () => {
  F.useSeams(g, { pinPath: writeSchema1Pin() });
  const e = g.pinnedNestEnums();
  assert.equal(e.section_kinds.size, 0);
  assert.equal(e.section_for_job.size, 0);
  assert.equal(e.persona_hats.size, 0);
  assert.equal(e.persona_archetypes.size, 0);

  F.useSeams(g, { pinPath: path.join(ACT_DIR, 'absent-pin.json') });
  const none = g.pinnedNestEnums();
  assert.equal(none.user_job_ids.size, 0);
  assert.equal(none.section_for_job.size, 0);
  resetSeams();
});

test('P3 the committed pin (plan 18 --live re-pin) gives the real section map and persona enums (JOBK-12)', () => {
  F.useSeams(g, {});
  const e = g.pinnedNestEnums();
  assert.equal(e.section_kinds.size, 12);
  assert.equal(e.section_for_job.size, 20);
  assert.equal(e.persona_hats.size, 6);
  assert.equal(e.persona_archetypes.size, 7);
  resetSeams();
});

// ---------------------------------------------------------------------------
// S: exact schemas on the job-bearing reads
// ---------------------------------------------------------------------------

test('S1 job-bearing reads block outside their exact schema with one fixed code (JOBK-35)', () => {
  expectBlock('job id as problem_type', { problem_type: 'prepare-pitch', max_steps: 6 }, 'recommend_chain', 'problem_type');
  // Quick 261220-ewe (B4, DEC-7): job_id is part of the recommend_chain schema, proven against the pin.
  expectAllow('job_id key', { problem_type: 'IllDefined', max_steps: 6, job_id: 'prepare-pitch' }, 'recommend_chain', 'known_tool_shape');
  expectBlock('job_id not pinned', { problem_type: 'IllDefined', max_steps: 6, job_id: 'not-a-job' }, 'recommend_chain', 'job_id');
  expectBlock('job_id key', { problem_type: 'IllDefined', job_id: 'prepare-pitch' }, 'commands_for_problem_type', 'extra_key');
  expectBlock('off-enum Trinity', { problem_type: 'Trinity', max_steps: 6 }, 'recommend_chain', 'problem_type');
  expectBlock('max_steps 0', { problem_type: 'IllDefined', max_steps: 0 }, 'recommend_chain', 'max_steps');
  expectBlock('max_steps 7', { problem_type: 'IllDefined', max_steps: 7 }, 'recommend_chain', 'max_steps');
  expectBlock('max_steps missing', { problem_type: 'IllDefined' }, 'recommend_chain', 'max_steps');
  expectBlock('limit 0', { problem_type: 'IllDefined', limit: 0 }, 'commands_for_problem_type', 'limit');
  expectBlock('limit 101', { problem_type: 'IllDefined', limit: 101 }, 'commands_for_problem_type', 'limit');
  expectBlock('limit on find_frameworks', { problem_type: 'IllDefined', limit: 5 }, 'find_frameworks_for_problem_type', 'extra_key');
  ['recommend_chain', 'commands_for_problem_type', 'find_frameworks_for_problem_type'].forEach((t) => {
    expectBlock('empty payload', {}, t, 'problem_type');
  });
  // The first fixed code wins: an extra key is reported before a bad problem_type.
  expectBlock('extra key first', { problem_type: 'Trinity', max_steps: 9, note: 'x' }, 'recommend_chain', 'extra_key');

  // No key name and no value reaches the verdict.
  const secretKey = 'acme_launch_plan';
  // Quick 261220-ewe (B4): on recommend_chain an unpinned job_id blocks with the fixed code job_id; the value
  // never enters the verdict.
  const rcBad = v({ problem_type: 'IllDefined', max_steps: 6, job_id: 'acme-launch-plan' }, 'recommend_chain', { wire: true });
  const rcBadS = JSON.stringify(rcBad);
  assert.equal(rcBad.class, 'schema_invalid', rcBadS);
  assert.equal(rcBad.code, 'job_id', rcBadS);
  assert.ok(rcBadS.indexOf('acme-launch-plan') === -1, 'the verdict holds no value: ' + rcBadS);
  assert.equal(rcBad.token_class, null);
  [
    v({ problem_type: 'IllDefined', job_id: 'prepare-pitch' }, 'commands_for_problem_type'),
    v({ problem_type: 'IllDefined', [secretKey]: 'IllDefined' }, 'find_frameworks_for_problem_type'),
  ].forEach((r) => {
    const s = JSON.stringify(r);
    assert.equal(r.class, 'schema_invalid', s);
    assert.ok(s.indexOf('job_id') === -1, 'the verdict names no key: ' + s);
    assert.ok(s.indexOf('prepare-pitch') === -1, 'the verdict holds no value: ' + s);
    assert.ok(s.indexOf(secretKey) === -1, 'the verdict names no key: ' + s);
    assert.equal(r.token_class, null);
  });
});

test('S2 every valid unscoped payload keeps its verdict', () => {
  ['UnDefined', 'IllDefined', 'WellDefined', 'Wicked', 'Ill-Defined Problem'].forEach((pt) => {
    expectAllow('recommend_chain ' + pt, { problem_type: pt, max_steps: 6 }, 'recommend_chain', 'known_tool_shape');
    expectAllow('commands ' + pt, { problem_type: pt }, 'commands_for_problem_type', 'known_tool_shape');
    expectAllow('commands with limit ' + pt, { problem_type: pt, limit: 50 }, 'commands_for_problem_type', 'known_tool_shape');
    expectAllow('find_frameworks ' + pt, { problem_type: pt }, 'find_frameworks_for_problem_type', 'known_tool_shape');
  });
  const r = v({ problem_type: 'IllDefined', max_steps: 6 }, 'recommend_chain');
  assert.equal(r.reason, 'recommend_chain problem_type enum');
  assert.equal(v({ problem_type: 'IllDefined', max_steps: 1 }, 'recommend_chain').verdict, 'allow');
  assert.equal(v({ problem_type: 'IllDefined', limit: 1 }, 'commands_for_problem_type').verdict, 'allow');
  assert.equal(v({ problem_type: 'IllDefined', limit: 100 }, 'commands_for_problem_type').verdict, 'allow');
});

// The alias tables are not exported; read their values from the source.
function aliasValues(file, constName) {
  const src = fs.readFileSync(path.join(REPO, file), 'utf8');
  const start = src.indexOf('const ' + constName + ' = Object.freeze({');
  assert.ok(start !== -1, constName + ' must be found in ' + file);
  const body = src.slice(start, src.indexOf('})', start));
  const out = {};
  const re = /([A-Za-z_'-]+)\s*:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(body)) !== null) out[m[1].replace(/'/g, '')] = m[2];
  assert.ok(Object.keys(out).length > 0, constName + ' must have entries');
  return out;
}

test('S3 every plugin alias output is on the problem_type enum', () => {
  const theo = aliasValues('lib/core/brain-client.cjs', 'BRAIN_PROBLEM_TYPE_ALIASES_THEO');
  const incumbent = aliasValues('lib/core/brain-client.cjs', 'BRAIN_PROBLEM_TYPE_ALIASES_INCUMBENT');
  const lens = aliasValues('lib/core/feyminto/theo-ask.cjs', 'LENS_TO_THEO_ID');
  // _normalizeBrainProblemType: a lowercase key of the origin's table maps, any other token passes through.
  function normalize(table, raw) {
    const lc = raw.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(table, lc) ? table[lc] : raw.trim();
  }
  const values = [].concat(Object.values(theo), Object.values(incumbent), Object.values(lens));
  [theo, incumbent].forEach((table) => {
    values.forEach((raw) => {
      const n = normalize(table, raw);
      const r = v({ problem_type: n, max_steps: 6 }, 'recommend_chain');
      assert.equal(r.verdict, 'allow', raw + ' -> ' + n + ': ' + JSON.stringify(r));
    });
  });
});

test('S4 the recommend_chain shape key is a proven allow only with an equal problem type (JOBK-05)', () => {
  expectAllow('valid shape', { problem_type: 'IllDefined', max_steps: 6, shape: Object.assign({}, VALID_SHAPE) }, 'recommend_chain', 'known_tool_shape');
  expectBlock('shape of another type',
    { problem_type: 'IllDefined', max_steps: 6, shape: Object.assign({}, VALID_SHAPE, { problem_type: 'WellDefined' }) },
    'recommend_chain', 'shape');
  expectBlock('shape that fails validateShapePacket',
    { problem_type: 'IllDefined', max_steps: 6, shape: Object.assign({}, VALID_SHAPE, { stage: 'Phase9' }) },
    'recommend_chain', 'shape');
  expectBlock('shape not an object', { problem_type: 'IllDefined', max_steps: 6, shape: 'IllDefined' }, 'recommend_chain', 'shape');
  expectBlock('shape on commands', { problem_type: 'IllDefined', shape: Object.assign({}, VALID_SHAPE) }, 'commands_for_problem_type', 'extra_key');
});

test('S5 nest_contract has a handle row and {} allows', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(g.TYPED_READ_TOOLS.nest_contract)), { kind: 'handle', required: [], optional: [], fields: {} });
  PREFIXES.forEach((p) => {
    const r = v({}, p + 'nest_contract');
    assert.equal(r.verdict, 'allow', JSON.stringify(r));
    // nest_contract takes no arguments: a key blocks, never ambiguous.
    const k = v({ note: 'our launch plan is confidential' }, p + 'nest_contract');
    assert.equal(k.verdict, 'block', JSON.stringify(k));
    assert.equal(k.class, 'schema_invalid', JSON.stringify(k));
    assert.equal(k.code, 'extra_key', JSON.stringify(k));
    assert.ok(JSON.stringify(k).indexOf('note') === -1, 'the verdict names no key');
  });
});

test('S6 _proveKnownToolShape keeps its signature; the new prover gives fixed codes', () => {
  const okOld = g._proveKnownToolShape({ problem_type: 'IllDefined', max_steps: 6 }, 'recommend_chain');
  assert.deepEqual(okOld, { class: 'known_tool_shape', reason: 'recommend_chain problem_type enum' });
  assert.equal(g._proveKnownToolShape({ problem_type: 'IllDefined', max_steps: 6, job_id: 'x' }, 'recommend_chain'), null);
  assert.equal(g._proveKnownToolShape({ framework: 'Nope Not A Method' }, 'framework_techniques'), null);

  const okNew = g._proveKnownToolShapeWithReason({ problem_type: 'IllDefined', max_steps: 6 }, 'mcp__theo__recommend_chain');
  assert.deepEqual(okNew, { ok: true, class: 'known_tool_shape', reason: 'recommend_chain problem_type enum' });
  // Quick 261220-ewe (B4): job_id is in the recommend_chain row; 'x' is not a pinned job id.
  assert.deepEqual(g._proveKnownToolShapeWithReason({ problem_type: 'IllDefined', max_steps: 6, job_id: 'x' }, 'recommend_chain'),
    { ok: false, code: 'job_id' });
  assert.deepEqual(g._proveKnownToolShapeWithReason({ framework: 'Nope Not A Method' }, 'framework_techniques'),
    { ok: false, code: 'schema' });
  const h = g._proveKnownToolShapeWithReason({ framework: 'Six Thinking Hats' }, 'framework_techniques');
  assert.equal(h.ok, true);
  assert.equal(h.class, 'known_tool_shape');
});

test('T1 trippedBy names a fitting category for a schema_invalid block', () => {
  const extra = g.trippedBy(v({ problem_type: 'IllDefined', job_id: 'x' }, 'commands_for_problem_type'));
  assert.equal(extra.code, 'unexpected_key');
  const range = g.trippedBy(v({ problem_type: 'IllDefined', max_steps: 9 }, 'recommend_chain'));
  assert.equal(range.code, 'param_out_of_range');
  const shape = g.trippedBy(v({ problem_type: 'IllDefined', max_steps: 6, shape: 'x' }, 'recommend_chain'));
  assert.equal(shape.code, 'shape_invalid');
});

// ---------------------------------------------------------------------------
// Codex review of 9e9400745 (B1, M1, M2, M3): red legs before the fixes.
// ---------------------------------------------------------------------------

test('R1 an own __proto__ key never hides fields from the proof or the scan (B1)', () => {
  const inherited = JSON.parse('{"__proto__":{"problem_type":"IllDefined","max_steps":6}}');
  ['recommend_chain', 'commands_for_problem_type', 'find_frameworks_for_problem_type'].forEach((t) => {
    PREFIXES.forEach((p) => {
      const r = v(inherited, p + t);
      assert.equal(r.verdict, 'block', t + ': ' + JSON.stringify(r));
      assert.equal(r.class, 'schema_invalid', t + ': ' + JSON.stringify(r));
    });
  });
  // A proven payload with an extra own __proto__ key: the key is on the wire, so it is an extra key.
  const extra = JSON.parse('{"problem_type":"IllDefined","max_steps":6,"__proto__":{"note":"generic"}}');
  expectBlock('own __proto__ beside a valid payload', extra, 'recommend_chain', 'extra_key');
  // Every tool: content inside an own __proto__ key is scanned, never an empty payload.
  const hidden = JSON.parse('{"__proto__":{"note":"write to jane@startup.com"}}');
  const r = v(hidden, 'mcp__theo__theo_health');
  assert.notEqual(r.verdict, 'allow', JSON.stringify(r));
  // The prover itself requires own properties.
  const proto = Object.create({ problem_type: 'IllDefined', max_steps: 6 });
  assert.equal(g._proveKnownToolShapeWithReason(proto, 'recommend_chain').ok, false);
  assert.equal(g._proveKnownToolShape(proto, 'recommend_chain'), null);
});

test('R2 a non-object payload on a job-bearing read blocks schema_invalid (M1)', () => {
  [null, 42, 'IllDefined', true].forEach((bad) => {
    ['recommend_chain', 'commands_for_problem_type', 'find_frameworks_for_problem_type'].forEach((t) => {
      const r = v(bad, 'mcp__theo__' + t);
      assert.equal(r.verdict, 'block', t + ' ' + JSON.stringify(bad) + ': ' + JSON.stringify(r));
      assert.equal(r.class, 'schema_invalid');
      assert.equal(r.code, 'problem_type');
    });
  });
  expectBlock('array payload', ['IllDefined'], 'recommend_chain', 'extra_key');
  // Other tools keep today's non-object verdict.
  assert.equal(v(null, 'mcp__theo__theo_health').verdict, 'ambiguous');
});

test('R3 exported closed lists cannot widen the guard (M2)', () => {
  assert.equal(g.RECOMMEND_CHAIN_PROBLEM_TYPES, undefined, 'the problem_type allow-list is not exported');
  F.useSeams(g, { pinPath: F.PIN_FIXTURE });
  const e = g.pinnedNestEnums();
  e.user_job_ids.add('acme-secret-job');
  e.section_kinds.add('acme-secret-section');
  e.section_for_job.set('acme-secret-job', 'strategy');
  e.persona_hats.add('purple');
  const again = g.pinnedNestEnums();
  assert.equal(again.user_job_ids.has('acme-secret-job'), false);
  assert.equal(again.section_kinds.has('acme-secret-section'), false);
  assert.equal(again.section_for_job.has('acme-secret-job'), false);
  assert.equal(again.persona_hats.has('purple'), false);
  resetSeams();
});

test('R4 an activation file with a non-boolean bit gives false for both bits (M3)', () => {
  resetEnv();
  [
    { schema: 'mos.part8-activations/3', job_key_channel: 1, words_leg: true },
    { schema: 'mos.part8-activations/3', job_key_channel: true },
    { schema: 'mos.part8-activations/3', job_key_channel: true, words_leg: true, extra: true },
  ].forEach((doc, i) => {
    const file = path.join(ACT_DIR, 'partial-' + i + '.json');
    fs.mkdirSync(ACT_DIR, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(doc));
    F.useSeams(g, { activationsPath: file, pinPath: F.PIN_FIXTURE });
    assert.equal(g.activation('job_key_channel'), false, JSON.stringify(doc));
    assert.equal(g.activation('words_leg'), false, JSON.stringify(doc));
  });
  resetSeams();
});
