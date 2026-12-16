#!/usr/bin/env node
'use strict';
/*
 * tests/test-412-pin-nest-contract.cjs: Phase 412 plan 18 (JOBK-12, design 5.6, D-02, D-04).
 *
 * The Theo method pin carries Theo's nest_contract subset and the persona enums, with Theo's names and order.
 * The refresh writes them; --check requires them and fails closed.
 *
 * Legs:
 *   PN1 buildMethodPin with the two live fixtures (hosted Theo b365daea, vocabulary_snapshot version 2 and
 *       nest_contract) gives nest_contract and persona_enums in the design 5.6 shape, schema mos.theo-method-pin/2,
 *       and validateMethodPin of it is [].
 *   PN2 (JOBK-12) runCheck returns code 0 on that pin; code 1 on the old pin shape (schema 1, no nest_contract);
 *       code 1 when nest_contract.user_jobs differs from user_job_ids; code 1 when the sections give fewer than 12
 *       distinct kinds; code 1 when persona_enums.hats or persona_enums.archetypes is empty.
 *   PN3 runLive with an injected callTool: a vocabulary_snapshot without persona_hats, or a null nest_contract,
 *       gives ok false with a typed reason and writes no file; nest_contract is read exactly once per run.
 *   PN4 the built pin's nest_contract and persona_enums deep-equal those of tests/fixtures/412/pin-nest-contract.json
 *       (the plan 01 contract fixture the guard tests read).
 *   PN5 (Codex M1) --live refuses coordinated job drift from JOB_VOCABULARY before any write.
 *   PN6 (Codex m1) --live refuses a nest_contract section row that lacks section_kind, job_id or secondary_job_id.
 *
 * Hermetic: no network (the fixtures are recorded generic methodology answers; callTool is injected). No room data.
 * No em dashes or en dashes. Hyphens only.
 */

for (const k of ['CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID']) delete process.env[k];

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const FIX = path.join(REPO, 'tests', 'fixtures', '412');
const refresh = require(path.join(REPO, 'scripts', 'refresh-framework-names.cjs'));
const PIN = require(path.join(REPO, 'lib', 'core', 'theo-method-pin.cjs'));
const JOB_VOCABULARY = Array.from(require(path.join(REPO, 'lib', 'core', 'section-registry.cjs')).JOB_VOCABULARY);

const SNAPSHOT = JSON.parse(fs.readFileSync(path.join(FIX, 'vocabulary-snapshot-v2.json'), 'utf8'));
const NEST = JSON.parse(fs.readFileSync(path.join(FIX, 'nest-contract.json'), 'utf8'));
const CONTRACT_PIN = JSON.parse(fs.readFileSync(path.join(FIX, 'pin-nest-contract.json'), 'utf8'));
const STAMP = { mapped_by: 'command-registry@9.9.9', plugin_version: '9.9.9', refreshed_at: '2026-12-16T00:00:00.000Z' };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-412-pin-'));
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));

const clone = (v) => JSON.parse(JSON.stringify(v));

// One synthetic method_recipe answer per snapshot recipe (ids and titles only; the pin keeps names and ids).
function recipeAnswer(id) {
  const row = SNAPSHOT.recipes.find((r) => r.id === id) || { id: id, version: 1, status: 'approved', title: id };
  return { refusals: [], recipes: [{ recipe_id: id, version: row.version, status: row.status, title: row.title, user_jobs: [], steps: [] }] };
}
function recipes() {
  return SNAPSHOT.recipes.map((r) => recipeAnswer(r.id).recipes[0]);
}
function builtPin() {
  return PIN.buildMethodPin(clone(SNAPSHOT), recipes(), STAMP, clone(NEST));
}
function writePin(name, pin) {
  const p = path.join(TMP, name);
  fs.writeFileSync(p, JSON.stringify(pin, null, 2));
  return p;
}
function redigest(pin) {
  pin.digest = PIN.pinDigest(pin);
  return pin;
}

test('PN1: buildMethodPin writes nest_contract and persona_enums in the design 5.6 shape (JOBK-12)', () => {
  const pin = builtPin();
  assert.equal(pin.schema, 'mos.theo-method-pin/2');
  assert.deepEqual(Object.keys(pin.nest_contract).sort(), ['section_job_canon', 'user_jobs', 'version']);
  assert.equal(pin.nest_contract.version, NEST.version);
  assert.deepEqual(pin.nest_contract.user_jobs, NEST.user_jobs, 'user_jobs in Theo order');
  const canon = pin.nest_contract.section_job_canon;
  assert.deepEqual(Object.keys(canon).sort(), ['plugin_tag', 'ratified', 'sections', 'sha256']);
  assert.equal(canon.sha256, NEST.section_job_canon.sha256);
  assert.equal(canon.plugin_tag, NEST.section_job_canon.plugin_tag);
  assert.equal(canon.ratified, NEST.section_job_canon.ratified);
  assert.deepEqual(
    canon.sections,
    NEST.section_job_canon.sections.map((s) => ({ section_kind: s.section_kind, job_id: s.job_id, secondary_job_id: s.secondary_job_id })),
    'sections in Theo order, three keys each'
  );
  assert.deepEqual(pin.persona_enums, { hats: SNAPSHOT.persona_hats, archetypes: SNAPSHOT.persona_archetypes });
  assert.equal(pin.vocabulary_sha256, SNAPSHOT.vocabulary_sha256);
  assert.deepEqual(PIN.validateMethodPin(pin), []);
});

test('PN1b: the digest covers nest_contract and persona_enums', () => {
  const pin = builtPin();
  const changed = clone(pin);
  changed.persona_enums.hats = changed.persona_enums.hats.slice(1);
  assert.notEqual(PIN.pinDigest(changed), pin.digest, 'a persona change moves the digest');
  const changed2 = clone(pin);
  changed2.nest_contract.section_job_canon.sha256 = '0'.repeat(64);
  assert.notEqual(PIN.pinDigest(changed2), pin.digest, 'a canon change moves the digest');
});

test('PN2: runCheck passes the new pin and fails each broken case (JOBK-12)', () => {
  const good = builtPin();
  const r0 = refresh.runCheck({ pinPath: writePin('good.json', good) });
  assert.equal(r0.code, 0, r0.message);

  const old = clone(good);
  delete old.nest_contract;
  delete old.persona_enums;
  old.schema = 'mos.theo-method-pin/1';
  redigest(old);
  assert.equal(refresh.runCheck({ pinPath: writePin('old.json', old) }).code, 1, 'the old pin shape fails');

  const cases = [
    ['nest_contract.user_jobs differs from user_job_ids', (p) => { p.nest_contract.user_jobs = p.nest_contract.user_jobs.slice(1); }],
    ['nest_contract.user_jobs carries a job outside user_job_ids', (p) => { p.nest_contract.user_jobs = p.nest_contract.user_jobs.slice(1).concat(['not-a-job']); }],
    ['fewer than 12 distinct section kinds', (p) => { p.nest_contract.section_job_canon.sections.pop(); }],
    ['a repeated section kind', (p) => { const s = p.nest_contract.section_job_canon.sections; s[11] = Object.assign({}, s[11], { section_kind: s[0].section_kind }); }],
    ['a section job outside user_job_ids', (p) => { p.nest_contract.section_job_canon.sections[0].job_id = 'not-a-job'; }],
    ['canon sha256 not 64 hex', (p) => { p.nest_contract.section_job_canon.sha256 = 'abc'; }],
    ['empty persona hats', (p) => { p.persona_enums.hats = []; }],
    ['empty persona archetypes', (p) => { p.persona_enums.archetypes = []; }],
    ['unsorted persona hats', (p) => { p.persona_enums.hats = p.persona_enums.hats.slice().reverse(); }],
    ['an extra nest_contract key', (p) => { p.nest_contract.changelog = []; }],
    ['nest_contract missing', (p) => { delete p.nest_contract; }],
    ['persona_enums missing', (p) => { delete p.persona_enums; }],
  ];
  for (const [label, mutate] of cases) {
    const p = clone(good);
    mutate(p);
    redigest(p);
    const r = refresh.runCheck({ pinPath: writePin('bad.json', p) });
    assert.equal(r.code, 1, 'runCheck fails: ' + label + ' (' + r.message + ')');
  }

  const drift = refresh.runCheck({ pinPath: writePin('good2.json', good), jobVocabulary: JOB_VOCABULARY.concat(['new-job']) });
  assert.equal(drift.code, 1, 'nest_contract.user_jobs must also equal JOB_VOCABULARY');
});

function liveDeps(callTool, writes) {
  const rows = [];
  for (let i = 0; i < refresh.MIN_LIVE_NAMES; i++) rows.push({ name: 'Framework ' + String(i).padStart(4, '0') });
  return {
    askOp: async () => ({ rows }),
    readMappedBy: async () => STAMP.mapped_by,
    readJobRows: async () => ({ ok: true, rows: [], counts: {} }),
    callTool: callTool,
    pluginVersion: '9.9.9',
    prior: { framework_names: [], curated_extras: [] },
    referencedBy: () => null,
    pinPath: path.join(TMP, 'pin-out.json'),
    write: (p, s) => writes.push(['names', p, s]),
    writeJobs: (p, s) => writes.push(['jobs', p, s]),
    writePin: (p, s) => writes.push(['pin', p, s]),
  };
}
function injectedCallTool(overrides) {
  const o = overrides || {};
  const calls = [];
  const fn = async (tool, args) => {
    calls.push([tool, args]);
    if (tool === 'vocabulary_snapshot') return 'vocabulary_snapshot' in o ? o.vocabulary_snapshot : clone(SNAPSHOT);
    if (tool === 'nest_contract') return 'nest_contract' in o ? o.nest_contract : clone(NEST);
    if (tool === 'method_recipe') return recipeAnswer(args.recipe_id);
    return null;
  };
  fn.calls = calls;
  return fn;
}

test('PN3: --live refuses with a typed reason before any write; nest_contract is read once', async () => {
  const noHats = clone(SNAPSHOT);
  delete noHats.persona_hats;
  const noArch = clone(SNAPSHOT);
  noArch.persona_archetypes = [];
  const arms = [
    ['no persona_hats', { vocabulary_snapshot: noHats }, /persona enums/],
    ['empty persona_archetypes', { vocabulary_snapshot: noArch }, /persona enums/],
    ['nest_contract null', { nest_contract: null }, /nest_contract unavailable/],
    ['nest_contract degraded', { nest_contract: { degraded: true } }, /nest_contract unavailable/],
  ];
  for (const [label, override, reason] of arms) {
    const writes = [];
    const ct = injectedCallTool(override);
    const res = await refresh.runLive(liveDeps(ct, writes));
    assert.equal(res.ok, false, label);
    assert.equal(res.code, 4, label + ': exit 4; got ' + res.code);
    assert.match(res.message, reason, label + ': typed reason; got ' + res.message);
    assert.equal(writes.length, 0, label + ': writes no file');
    assert.ok(ct.calls.filter((c) => c[0] === 'nest_contract').length <= 1, label + ': nest_contract read at most once');
  }

  const writes = [];
  const ct = injectedCallTool();
  const res = await refresh.runLive(liveDeps(ct, writes));
  assert.equal(res.code, 0, res.message);
  const nestCalls = ct.calls.filter((c) => c[0] === 'nest_contract');
  assert.equal(nestCalls.length, 1, 'nest_contract read exactly once');
  assert.deepEqual(nestCalls[0][1], {}, 'nest_contract sends an empty object (Part 8)');
  const pinWrite = writes.find((w) => w[0] === 'pin');
  assert.ok(pinWrite, 'the pin is written');
  assert.ok(pinWrite[2].nest_contract && pinWrite[2].persona_enums, 'the written pin carries both fields');
  assert.deepEqual(PIN.validateMethodPin(pinWrite[2]), []);
});

test('PN4: the built pin equals the plan 01 contract fixture on nest_contract and persona_enums', () => {
  const pin = builtPin();
  assert.deepEqual(pin.nest_contract, CONTRACT_PIN.nest_contract);
  assert.deepEqual(pin.persona_enums, CONTRACT_PIN.persona_enums);
});

// Codex review 412-18 M1: --live must refuse to write a pin that --check would reject. Theo serving the same new
// job in both lists passes validateMethodPin (the two Theo lists agree) but drifts from JOB_VOCABULARY.
test('PN5: --live refuses coordinated job drift from JOB_VOCABULARY before any write (JOBK-12, D-04)', async () => {
  const snap = clone(SNAPSHOT);
  const nest = clone(NEST);
  const extra = { id: 'zz-extra-job', label: 'Extra Job' };
  const sample = snap.user_jobs[0];
  snap.user_jobs.push(typeof sample === 'string' ? extra.id : Object.assign({}, sample, extra));
  nest.user_jobs.push(extra.id);
  const writes = [];
  const ct = injectedCallTool({ vocabulary_snapshot: snap, nest_contract: nest });
  const res = await refresh.runLive(liveDeps(ct, writes));
  assert.equal(res.ok, false, 'coordinated drift refused');
  assert.equal(res.code, 4, 'exit 4; got ' + res.code);
  assert.match(res.message, /JOB_VOCABULARY/, 'typed reason names JOB_VOCABULARY; got ' + res.message);
  assert.equal(writes.length, 0, 'writes no file');
});

// Codex review 412-18 m1: a section row that lacks job_id or secondary_job_id must not turn into a valid null.
test('PN6: --live refuses a nest_contract section row without job_id or secondary_job_id', async () => {
  for (const key of ['section_kind', 'job_id', 'secondary_job_id']) {
    const nest = clone(NEST);
    delete nest.section_job_canon.sections[0][key];
    const writes = [];
    const ct = injectedCallTool({ nest_contract: nest });
    const res = await refresh.runLive(liveDeps(ct, writes));
    assert.equal(res.ok, false, key + ': refused');
    assert.equal(res.code, 4, key + ': exit 4; got ' + res.code);
    assert.match(res.message, /nest_contract unavailable/, key + ': typed reason; got ' + res.message);
    assert.equal(writes.length, 0, key + ': writes no file');
  }
});
