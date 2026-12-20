#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 04: the wire-only nest rules (design 412-DESIGN.md section
 * 4.1, 5.1 "Raw payload", "Step R", "Step 1e"; rows JOBK-01 to JOBK-05,
 * JOBK-36 guard half).
 *
 * LEGS
 *   N1  JOBK-01  a minted nest block on each ranked read allows on the wire, bit on.
 *   N2  JOBK-02  a bad nest block blocks nest_invalid with one fixed code and no value.
 *   N3  JOBK-03  no wire: nest_not_on_wire on every scope; another tool: nest_not_accepted.
 *   N4  JOBK-04  bit off: job_key_inactive; plain payloads keep their verdicts.
 *   N5  JOBK-05  shape beside a nest block: nest_with_shape.
 *   N6  JOBK-36  fullwidth or zero-width job ids block; a rest of {} blocks
 *                schema_invalid problem_type; a snapshot not equal to the
 *                minted block blocks nest_not_minted.
 *   T1           trippedBy() names a fitting category for every new block class.
 *   N7           Codex m1: the nest allow sits after the step 1 scan of the
 *                whole payload in _classifyUnscoped, and no step 0a allow
 *                returns for a nest pending payload (source order).
 *
 * Generic methodology handles only. No room text. No network.
 */

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-nest-'));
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

const g = require('../lib/core/part8-egress-guard.cjs');
const F = require('./fixtures/412/guard-fixtures.cjs');

let seamCount = 0;
// Point the guard at a fresh activations file with the given bits and at the
// pin fixture (nest_contract and the D-01 sections).
function setBits(bits) {
  seamCount += 1;
  const file = F.writeActivations(path.join(TMP, 'act-' + seamCount), bits);
  F.useSeams(g, { activationsPath: file, pinPath: F.PIN_FIXTURE });
}

after(() => {
  F.useSeams(g, {});
  fs.rmSync(TMP, { recursive: true, force: true });
});

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function nestFor(job, section) {
  return { section_kind: section, job_id: job, request_id: crypto.randomUUID() };
}
// Two valid blocks from the pin fixture: design-solution has its own section;
// prepare-pitch has none, so D-01 gives strategy.
function nestA() { return nestFor('design-solution', 'solution-design'); }
function nestB() { return nestFor('prepare-pitch', 'strategy'); }

function rc(nest, extra) { return Object.assign({ problem_type: 'IllDefined', max_steps: 6 }, extra || {}, { nest: nest }); }
function cpt(nest, extra) { return Object.assign({ problem_type: 'IllDefined' }, extra || {}, { nest: nest }); }

function v(payload, tool, opts) {
  return g.classify(payload, Object.assign({ toolName: tool, roomDir: null }, opts || {}));
}
function onWire(payload, tool, minted) {
  const opts = { wire: true };
  if (minted !== undefined) opts.mintedNest = minted;
  return v(payload, tool, opts);
}
function expectBlock(label, r, cls, code) {
  assert.equal(r.verdict, 'block', label + ' verdict: ' + JSON.stringify(r));
  assert.equal(r.class, cls, label + ' class: ' + JSON.stringify(r));
  if (code !== undefined) assert.equal(r.code, code, label + ' code: ' + JSON.stringify(r));
}
// No verdict field carries a value from the payload.
function noEcho(label, r, values) {
  const s = JSON.stringify(r);
  values.forEach((val) => {
    assert.ok(s.indexOf(val) === -1, label + ': the verdict echoes a payload value: ' + s);
  });
}

test('N1 JOBK-01: a minted nest block on each ranked read allows on the wire with the bit on', () => {
  setBits({ job_key_channel: true });
  [nestA(), nestB()].forEach((nest) => {
    const a = onWire(rc(nest), 'recommend_chain', clone(nest));
    assert.equal(a.verdict, 'allow', 'recommend_chain ' + JSON.stringify(a));
    assert.equal(a.class, 'known_tool_shape', 'recommend_chain class ' + JSON.stringify(a));
    assert.equal(a.reason, 'nest: closed handles');
    noEcho('N1 recommend_chain', a, [nest.request_id, nest.job_id]);
    const b = onWire(cpt(nest), 'commands_for_problem_type', clone(nest));
    assert.equal(b.verdict, 'allow', 'commands_for_problem_type ' + JSON.stringify(b));
    assert.equal(b.class, 'known_tool_shape');
    assert.equal(b.reason, 'nest: closed handles');
    const c = onWire(cpt(nest, { limit: 10 }), 'commands_for_problem_type', clone(nest));
    assert.equal(c.verdict, 'allow', 'commands_for_problem_type with limit ' + JSON.stringify(c));
  });
});

test('N2 JOBK-02: a bad nest block blocks nest_invalid with a fixed code and echoes no value', () => {
  setBits({ job_key_channel: true });
  const id = crypto.randomUUID();
  const upper = crypto.randomUUID().toUpperCase();
  const cases = [
    ['unlisted job', { section_kind: 'strategy', job_id: 'not-a-listed-job', request_id: id }, 'job_id', ['not-a-listed-job']],
    ['section not the D-01 derivation', { section_kind: 'strategy', job_id: 'design-solution', request_id: id }, 'section_kind', []],
    ['free-text section acme-pitch', { section_kind: 'acme-pitch', job_id: 'design-solution', request_id: id }, 'section_kind', ['acme-pitch']],
    ['free-text section Dana Levi', { section_kind: 'Dana Levi', job_id: 'design-solution', request_id: id }, 'section_kind', ['Dana Levi']],
    ['free-text section email', { section_kind: 'dana@acme.com', job_id: 'design-solution', request_id: id }, 'section_kind', ['dana@acme.com']],
    ['request_id not a UUID', { section_kind: 'solution-design', job_id: 'design-solution', request_id: 'not-a-uuid-value' }, 'request_id', ['not-a-uuid-value']],
    ['uppercase UUID', { section_kind: 'solution-design', job_id: 'design-solution', request_id: upper }, 'request_id', [upper]],
    ['request_id not a string', { section_kind: 'solution-design', job_id: 'design-solution', request_id: 12345 }, 'request_id', []],
    ['a fourth key', { section_kind: 'solution-design', job_id: 'design-solution', request_id: id, matter: 'acme-deal' }, 'extra_key', ['acme-deal', 'matter']],
    ['missing section_kind', { job_id: 'design-solution', request_id: id }, 'section_kind', []],
    ['missing job_id', { section_kind: 'solution-design', request_id: id }, 'job_id', []],
    ['missing request_id', { section_kind: 'solution-design', job_id: 'design-solution' }, 'request_id', []],
    ['keys out of order', { job_id: 'design-solution', section_kind: 'solution-design', request_id: id }, 'extra_key', []],
    ['nest a string', 'design-solution', 'not_object', []],
    ['nest an array', ['solution-design', 'design-solution', id], 'not_object', []],
    ['nest null', null, 'not_object', []],
  ];
  cases.forEach(([label, bad, code, values]) => {
    ['recommend_chain', 'commands_for_problem_type'].forEach((tool) => {
      const payload = tool === 'recommend_chain' ? rc(bad) : cpt(bad);
      const r = onWire(payload, tool, clone(bad));
      expectBlock('N2 ' + label + ' [' + tool + ']', r, 'nest_invalid', code);
      noEcho('N2 ' + label + ' [' + tool + ']', r, values);
    });
  });
});

test('N3 JOBK-03: no wire blocks nest_not_on_wire on every scope; another tool blocks nest_not_accepted', () => {
  setBits({ job_key_channel: true });
  const names = [
    'mcp__theo__recommend_chain',
    'mcp__plugin_mos_mindrian-brain__recommend_chain',
    'mcp__mindrian-brain__recommend_chain',
    'mcp__claude_ai_Theo-Claude__recommend_chain',
    'recommend_chain',
  ];
  names.forEach((tool) => {
    const nest = nestA();
    expectBlock('N3 no wire ' + tool, v(rc(nest), tool), 'nest_not_on_wire');
    // A minted block does not help without the wire.
    expectBlock('N3 no wire, minted ' + tool, v(rc(nest), tool, { mintedNest: clone(nest) }), 'nest_not_on_wire');
    expectBlock('N3 wire false ' + tool, v(rc(nest), tool, { wire: false, mintedNest: clone(nest) }), 'nest_not_on_wire');
  });
  expectBlock('N3 no wire commands_for_problem_type', v(cpt(nestA()), 'mcp__theo__commands_for_problem_type'), 'nest_not_on_wire');
  const others = [
    ['brain_ask', (n) => ({ question: 'what is jobs to be done', nest: n })],
    ['method_claims', (n) => ({ framework: 'Jobs to be Done', nest: n })],
    ['method_recipe', (n) => ({ recipe_id: 'file-a-source', nest: n })],
    ['find_frameworks_for_problem_type', (n) => ({ problem_type: 'IllDefined', nest: n })],
  ];
  others.forEach(([tool, build]) => {
    const nest = nestA();
    expectBlock('N3 wire ' + tool, onWire(build(nest), tool, clone(nest)), 'nest_not_accepted');
  });
});

test('N4 JOBK-04: bit off blocks job_key_inactive; plain payloads keep their verdicts', () => {
  setBits({ job_key_channel: false });
  const nest = nestA();
  expectBlock('N4 recommend_chain', onWire(rc(nest), 'recommend_chain', clone(nest)), 'job_key_inactive');
  expectBlock('N4 commands_for_problem_type', onWire(cpt(nest), 'commands_for_problem_type', clone(nest)), 'job_key_inactive');
  // The plain payloads of RESEARCH 1.3: the same verdict with the bit off and on.
  const plain = [
    [{ problem_type: 'IllDefined', max_steps: 6 }, 'recommend_chain'],
    [{ problem_type: 'IllDefined', max_steps: 6 }, 'mcp__theo__recommend_chain'],
    [{ problem_type: 'IllDefined' }, 'commands_for_problem_type'],
    [{ problem_type: 'IllDefined', limit: 10 }, 'commands_for_problem_type'],
    [{ problem_type: 'IllDefined' }, 'find_frameworks_for_problem_type'],
    [{ question: 'what is jobs to be done' }, 'mcp__plugin_mos_mindrian-brain__brain_ask'],
    [{}, 'nest_contract'],
  ];
  const off = plain.map(([p, t]) => [v(p, t), onWire(p, t)]);
  setBits({ job_key_channel: true });
  const on = plain.map(([p, t]) => [v(p, t), onWire(p, t)]);
  plain.forEach(([p, t], i) => {
    assert.deepEqual(on[i], off[i], 'N4 plain ' + t + ' ' + JSON.stringify(p));
  });
  const first = off[0][0];
  assert.equal(first.verdict, 'allow');
  assert.equal(first.class, 'known_tool_shape');
  assert.equal(first.reason, 'recommend_chain problem_type enum');
});

test('N5 JOBK-05: a shape beside a nest block blocks nest_with_shape', () => {
  setBits({ job_key_channel: true });
  const nest = nestA();
  const payload = rc(nest, { shape: { problem_type: 'IllDefined' } });
  expectBlock('N5', onWire(payload, 'recommend_chain', clone(nest)), 'nest_with_shape');
});

test('N6 JOBK-36: decisions on the raw payload; minted equality', () => {
  setBits({ job_key_channel: true });
  const id = crypto.randomUUID();
  // A fullwidth letter (U+FF53) and a zero-width space inside a pinned id.
  const variants = [
    'design-ｓolution',
    'design-​solution',
    'design‍-solution',
  ];
  variants.forEach((job) => {
    const bad = { section_kind: 'solution-design', job_id: job, request_id: id };
    expectBlock('N6 job variant', onWire(rc(bad), 'recommend_chain', clone(bad)), 'nest_invalid', 'job_id');
  });
  const badSection = { section_kind: 'solution-ｄesign', job_id: 'design-solution', request_id: id };
  expectBlock('N6 section variant', onWire(rc(badSection), 'recommend_chain', clone(badSection)), 'nest_invalid', 'section_kind');
  // A rest of {} beside a nest block.
  const nest = nestA();
  expectBlock('N6 rest {}', onWire({ nest: nest }, 'recommend_chain', clone(nest)), 'schema_invalid', 'problem_type');
  // A rest with an extra key.
  expectBlock('N6 rest extra key', onWire(rc(nest, { note: 'x' }), 'recommend_chain', clone(nest)), 'schema_invalid', 'extra_key');
  // Quick 261220-ewe (B4): a rest job_id equal to the nest job_id is part of the schema.
  const withJob = onWire(rc(nest, { job_id: 'design-solution' }), 'recommend_chain', clone(nest));
  assert.equal(withJob.verdict, 'allow', 'N6 rest job_id: ' + JSON.stringify(withJob));
  // A rest whose problem_type holds a fullwidth letter.
  expectBlock('N6 rest fullwidth type', onWire({ problem_type: 'IllＤefined', max_steps: 6, nest: nest }, 'recommend_chain', clone(nest)), 'schema_invalid', 'problem_type');
  // The snapshot differs from the minted block in one value.
  const other = clone(nest);
  other.request_id = crypto.randomUUID();
  expectBlock('N6 not minted (request_id)', onWire(rc(nest), 'recommend_chain', other), 'nest_not_minted');
  const otherJob = nestB();
  expectBlock('N6 not minted (job)', onWire(rc(nest), 'recommend_chain', Object.assign({}, otherJob, { request_id: nest.request_id })), 'nest_not_minted');
  // A minted block with an extra key.
  expectBlock('N6 not minted (extra key)', onWire(rc(nest), 'recommend_chain', Object.assign(clone(nest), { x: 1 })), 'nest_not_minted');
  // No minted block at all.
  expectBlock('N6 no minted block', onWire(rc(nest), 'recommend_chain'), 'nest_not_minted');
  expectBlock('N6 minted not an object', onWire(rc(nest), 'recommend_chain', 'minted'), 'nest_not_minted');
});

test('T1 trippedBy names a fitting category for each new block class', () => {
  setBits({ job_key_channel: true });
  const nest = nestA();
  const verdicts = [
    v(rc(nest), 'mcp__theo__recommend_chain'),
    onWire({ question: 'what is jobs to be done', nest: nest }, 'brain_ask', clone(nest)),
    onWire(rc(nest, { shape: { problem_type: 'IllDefined' } }), 'recommend_chain', clone(nest)),
    onWire(rc('x'), 'recommend_chain', 'x'),
    onWire(rc(nest), 'recommend_chain'),
  ];
  setBits({ job_key_channel: false });
  verdicts.push(onWire(rc(nest), 'recommend_chain', clone(nest)));
  verdicts.forEach((r) => {
    assert.equal(r.verdict, 'block', JSON.stringify(r));
    const t = g.trippedBy(r);
    assert.notEqual(t.code, 'private_detail', 'class ' + r.class + ' maps to private_detail');
    assert.equal(typeof t.label, 'string');
  });
});

test('N7 Codex m1: the nest allow comes only after the step 1 scan (source order)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib', 'core', 'part8-egress-guard.cjs'), 'utf8');
  const start = src.indexOf('\nfunction _classifyUnscoped(');
  assert.ok(start !== -1, 'the body exists');
  const end = src.indexOf('\n}\n', start);
  const body = src.slice(start, end);
  const stepR = body.indexOf('_stepReserved(');
  const scan = body.indexOf('scanForContent(payload)');
  const allow = body.indexOf("reason: 'nest: closed handles'");
  const opAllow = body.indexOf("class: 'operational_tool'");
  assert.ok(stepR !== -1 && scan !== -1 && allow !== -1 && opAllow !== -1, 'markers ' + [stepR, scan, allow, opAllow].join(','));
  assert.ok(stepR < opAllow, 'step R runs before the step 0a allows');
  assert.ok(scan < allow, 'the nest allow is after the step 1 scan');
  // Each step 0a allow is guarded by the nest pending mark.
  const opLine = body.slice(body.lastIndexOf('\n', opAllow - 1) - 200, opAllow);
  assert.ok(/nestPending/.test(opLine), 'the operational allow checks nestPending');
  const authAllow = body.indexOf("class: 'auth_tool'");
  const authLine = body.slice(body.lastIndexOf('\n', authAllow - 1) - 200, authAllow);
  assert.ok(/nestPending/.test(authLine), 'the auth allow checks nestPending');
});
