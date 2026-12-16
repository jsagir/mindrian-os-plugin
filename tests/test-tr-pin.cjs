#!/usr/bin/env node
'use strict';
/*
 * tests/test-tr-pin.cjs: Phase 409 P1 (Theo readers: pin and drift, design Section 17).
 *
 * Legs:
 *   M1 schema and types: the committed pin and a built fixture pin pass validateMethodPin; broken pins fail.
 *   M2 digest: pinDigest of a fixture equals a digest computed by hand outside JavaScript (Python json.dumps with
 *      sort_keys and compact separators, sha256 of the UTF-8 bytes); canonicalJson sorts keys at every depth.
 *   M3 --check opens no socket: the subprocess runs under the net-guard-381 preload and logs no network call.
 *   M4 a degraded pin read writes nothing and exits 4 (each failure arm).
 *   M5 every recipe sidecar id is in the pin; a pin without one fails pinDriftErrors and runCheck.
 *   M6 the committed pin user_job_ids equal JOB_VOCABULARY (this depends on the live Theo user jobs at the
 *      last --live run; a red M6 on the committed pin is a checkpoint C3 item, not a code fix).
 *   M7 no text field beyond names: a key allowlist on the pin and on every recipe row; text fields of the
 *      fixture Theo replies never reach the pin.
 *   M8 doctor point theo-method-pin: WARN when absent, when --check fails, when user jobs differ from
 *      JOB_VOCABULARY, when the live build differs; ok on a valid pin.
 *
 * Phase 412 plan 18 (JOBK-12): the fixture builder also serves the persona enums and the recorded nest_contract
 * (tests/fixtures/412/nest-contract.json), and M1 pins schema mos.theo-method-pin/2.
 *
 * Hermetic: no network (fixture Theo replies are synthetic, names and ids only). Hyphens only.
 */

for (const k of ['CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID']) delete process.env[k];

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const REFRESH = path.join(REPO, 'scripts', 'refresh-framework-names.cjs');
const NET_GUARD = path.join(REPO, 'tests', 'helpers', 'net-guard-381.cjs');
const PIN_PATH = path.join(REPO, 'data', 'theo-method-pin.json');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-tr-pin-'));

const refresh = require(REFRESH);
const doctorPin = require(path.join(REPO, 'lib', 'core', 'doctor', 'theo-method-pin-module.cjs'));
const JOB_VOCABULARY = Array.from(require(path.join(REPO, 'lib', 'core', 'section-registry.cjs')).JOB_VOCABULARY);
// JOBK-12 (Phase 412 plan 18): the recorded Theo nest_contract answer feeds the fixture builder.
const NEST_FIXTURE = JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'fixtures', '412', 'nest-contract.json'), 'utf8'));

let checks = 0;
function ok(label) {
  checks += 1;
  console.log('  ok - ' + label);
}

// Synthetic Theo replies in the recorded shapes (P0 recordings): a vocabulary_snapshot and method_recipe answers.
// The text fields hold canary strings that must never reach the pin (M7).
const CANARY = 'CANARY-TEXT-409';
function fixtureSnapshot() {
  return {
    snapshot_version: 1,
    build_stamp: { sha: 'f'.repeat(40), builtAt: '2026-12-12T00:00:00.000Z', dirty: false },
    vocabulary_sha256: 'a'.repeat(64),
    frameworks: [{ id: 'alpha-method', name: 'Alpha Method', aliases: [], provenance_tier: 'general' }],
    user_jobs: JOB_VOCABULARY.slice().reverse().map((id) => ({ id: id, label: id })),
    // JOBK-12: vocabulary_snapshot version 2 serves the persona enums as top-level sorted lists.
    persona_hats: ['black', 'blue', 'green', 'red', 'white', 'yellow'],
    persona_archetypes: ['Founder', 'Investor'],
    biases: [
      { id: 'bias:machine:drift', name: 'Drift', family: CANARY, audience: 'machine' },
      { id: 'bias:human:anchoring', name: 'Anchoring', family: CANARY, audience: 'human' },
    ],
    recipes: [
      { id: 'minto-opportunity-pyramid', version: 1, status: 'approved', title: 'Minto opportunity pyramid' },
      { id: 'decision-audit', version: 2, status: 'approved', title: 'Decision audit' },
    ],
  };
}
function fixtureRecipe(id, version, title, jobs, steps) {
  return {
    query: { recipe_id: id, framework: null },
    resolved_framework: null,
    covered: true,
    refusals: [],
    recipes: [
      {
        recipe_id: id,
        version: version,
        title: title,
        status: 'approved',
        purpose: CANARY + ' purpose',
        jtbd: CANARY + ' jtbd',
        user_jobs: jobs,
        never: [CANARY + ' never'],
        chain_complete: true,
        steps: steps.map((fws, i) => ({
          step_index: i,
          step_id: id + '-' + i,
          title: CANARY + ' step title',
          instruction: CANARY + ' instruction',
          expected_output: CANARY,
          bias_countered: CANARY,
          transition: CANARY,
          transition_kind: 'next',
          variants: [],
          frameworks: fws.map((n, j) => ({ name: n, provenance_tier: 'general', position: j + 1 })).reverse(),
        })),
      },
    ],
  };
}
function fixtureCallTool(overrides) {
  const o = overrides || {};
  const replies = {
    vocabulary_snapshot: fixtureSnapshot(),
    nest_contract: JSON.parse(JSON.stringify(NEST_FIXTURE)), // JOBK-12
    'method_recipe:decision-audit': fixtureRecipe('decision-audit', 2, 'Decision audit', ['validate-idea', 'decide-pursue'], [['Assumption Challenging'], ['Devils Advocacy', 'Red Teaming']]),
    'method_recipe:minto-opportunity-pyramid': fixtureRecipe('minto-opportunity-pyramid', 1, 'Minto opportunity pyramid', ['find-problem'], [[], ['The Pyramid Principle']]),
  };
  Object.assign(replies, o);
  const calls = [];
  const fn = async (tool, args) => {
    calls.push([tool, args]);
    const key = tool === 'method_recipe' ? tool + ':' + args.recipe_id : tool;
    const v = replies[key];
    if (v instanceof Error) throw v;
    return v === undefined ? null : v;
  };
  fn.calls = calls;
  return fn;
}
const STAMP = { mapped_by: 'command-registry@9.9.9', plugin_version: '9.9.9', refreshed_at: '2026-12-12T00:00:00.000Z' };

async function builtFixturePin() {
  const r = await refresh.readPinSources(fixtureCallTool());
  assert.strictEqual(r.ok, true, 'fixture read ok: ' + r.reason);
  return refresh.buildMethodPin(r.snapshot, r.recipes, STAMP, r.nestContract); // JOBK-12: nest_contract argument
}

function writeJson(name, obj) {
  const p = path.join(TMP, name);
  fs.writeFileSync(p, typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2));
  return p;
}

async function main() {
  console.log('test-tr-pin:');

  // M1 schema and types.
  {
    const committed = JSON.parse(fs.readFileSync(PIN_PATH, 'utf8'));
    assert.deepStrictEqual(refresh.validateMethodPin(committed), [], 'the committed pin validates');
    const pin = await builtFixturePin();
    assert.deepStrictEqual(refresh.validateMethodPin(pin), [], 'the fixture pin validates');
    assert.strictEqual(pin.schema, 'mos.theo-method-pin/2'); // JOBK-12: schema 2 carries nest_contract and persona_enums
    assert.deepStrictEqual(pin.recipes.map((r) => r.recipe_id), ['decision-audit', 'minto-opportunity-pyramid'], 'recipes sorted by recipe_id');
    assert.deepStrictEqual(pin.recipes[0].step_frameworks, [['Assumption Challenging'], ['Devils Advocacy', 'Red Teaming']], 'step frameworks in Theo position order');
    assert.deepStrictEqual(pin.recipes[1].step_frameworks, [[], ['The Pyramid Principle']], 'a practice step is an empty array');
    assert.deepStrictEqual(pin.recipes[0].user_jobs, ['decide-pursue', 'validate-idea'], 'user_jobs sorted');
    assert.deepStrictEqual(pin.bias_ids, ['bias:human:anchoring', 'bias:machine:drift'], 'bias ids sorted');
    assert.strictEqual(pin.theo_stamp.build_sha, 'f'.repeat(40), 'build_sha from build_stamp.sha');
    assert.deepStrictEqual(pin.claim_types_used, ['anatomy']);

    const bad = [
      ['unsorted user_job_ids', (p) => { p.user_job_ids = p.user_job_ids.slice().reverse(); }],
      ['wrong schema', (p) => { p.schema = 'x'; }],
      ['bad recipe id', (p) => { p.recipes[0].recipe_id = 'Bad Id'; }],
      ['title too long', (p) => { p.recipes[0].title = 'x'.repeat(81); }],
      ['version not an integer', (p) => { p.recipes[0].version = '1'; }],
      ['bad step_frameworks', (p) => { p.recipes[0].step_frameworks = ['Alpha']; }],
      ['missing mapped_by', (p) => { p.theo_stamp.mapped_by = ''; }],
      ['bad refreshed_at', (p) => { p.theo_stamp.refreshed_at = 'yesterday'; }],
      ['bad vocabulary_sha256', (p) => { p.vocabulary_sha256 = 'abc'; }],
      ['claim types', (p) => { p.claim_types_used = ['anatomy', 'FEEDS_INTO']; }],
      ['digest wrong', (p) => { p.digest = '0'.repeat(64); }],
    ];
    for (const [label, mutate] of bad) {
      const p = JSON.parse(JSON.stringify(pin));
      mutate(p);
      assert.ok(refresh.validateMethodPin(p).length > 0, 'M1 rejects: ' + label);
    }
    const noStamp = JSON.parse(JSON.stringify(pin));
    noStamp.theo_stamp.mapped_by = '';
    assert.deepStrictEqual(refresh.validateMethodPin(noStamp, { allowMissingMappedBy: true }), [], 'allowMissingMappedBy accepts an empty mapped_by');
    ok('M1: the committed and the fixture pin pass the schema; ' + bad.length + ' broken pins fail');
  }

  // M2 digest equals a hand-computed fixture digest.
  {
    const fixture = {
      recipes: [
        { recipe_id: 'alpha-recipe', version: 1, status: 'approved', title: 'Alpha recipe', user_jobs: ['build', 'explore'], step_frameworks: [['Alpha Method', 'Beta Method'], []] },
        { recipe_id: 'beta-recipe', version: null, status: null, title: 'Beta recipe', user_jobs: ['explore'], step_frameworks: [] },
      ],
      user_job_ids: ['build', 'explore'],
      bias_ids: ['bias:human:anchoring', 'bias:machine:drift'],
    };
    // Computed by hand with Python 3: json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False),
    // then hashlib.sha256(s.encode()).hexdigest().
    const HAND = '5dba97237ab972d716d0cf5baaa5b46bf8339bc8b15eb2566eb23f0a02115f6f';
    const HAND_TEXT =
      '{"bias_ids":["bias:human:anchoring","bias:machine:drift"],"recipes":[{"recipe_id":"alpha-recipe","status":"approved","step_frameworks":[["Alpha Method","Beta Method"],[]],"title":"Alpha recipe","user_jobs":["build","explore"],"version":1},{"recipe_id":"beta-recipe","status":null,"step_frameworks":[],"title":"Beta recipe","user_jobs":["explore"],"version":null}],"user_job_ids":["build","explore"]}';
    assert.strictEqual(refresh.canonicalJson(fixture), HAND_TEXT, 'canonicalJson equals the hand text');
    assert.strictEqual(refresh.pinDigest(fixture), HAND, 'pinDigest equals the hand digest');
    const extra = Object.assign({ schema: 'x', digest: 'y', theo_stamp: { mapped_by: 'z' } }, fixture);
    // JOBK-12: the digest also covers nest_contract and persona_enums; an absent field leaves the old digest.
    assert.strictEqual(refresh.pinDigest(extra), HAND, 'the digest covers recipes, user_job_ids, bias_ids, nest_contract and persona_enums only');
    const reordered = { user_job_ids: fixture.user_job_ids, bias_ids: fixture.bias_ids, recipes: fixture.recipes };
    assert.strictEqual(refresh.pinDigest(reordered), HAND, 'key order does not change the digest');
    ok('M2: pinDigest equals a digest computed by hand outside JavaScript');
  }

  {
    const pin = await builtFixturePin();
    delete pin.theo_stamp.mapped_by;
    pin.digest = refresh.pinDigest(pin);
    assert.deepEqual(refresh.validateMethodPin(pin, { allowMissingMappedBy: true }), []);
    assert.ok(refresh.validateMethodPin(pin).length > 0);
    pin.digest = '0'.repeat(64);
    assert.ok(refresh.validateMethodPin(pin, { allowMissingMappedBy: true }).some((e) => e.includes('digest')));
    ok('M8b: an absent mapped_by is valid for the gate only and the digest is still checked');
  }

  {
    const pin = JSON.parse(fs.readFileSync(PIN_PATH, 'utf8'));
    pin.recipes[0].status = 'new-status';
    pin.digest = refresh.pinDigest(pin);
    const r = refresh.runCheck({ pinPath: writeJson('status.json', pin) });
    assert.strictEqual(r.code, 0, r.message);
    assert.match(r.message, /WARN.*decision-audit.*new-status.*Section 16/);
    ok('M9: check warns about a new recipe status and names Section 16');
  }

  // M3 --check opens no socket.
  {
    const log = path.join(TMP, 'net.log');
    const env = Object.assign({}, process.env, { NODE_OPTIONS: '--require ' + NET_GUARD, NET_GUARD_381_LOG: log });
    const r = cp.spawnSync(process.execPath, [REFRESH, '--check'], { cwd: REPO, encoding: 'utf8', env: env, timeout: 60000 });
    assert.strictEqual(r.status, 0, '--check exits 0 under the net guard; ' + r.stdout + r.stderr);
    assert.match(r.stdout, /theo-method-pin\.json OK/, '--check names the pin');
    assert.ok(!fs.existsSync(log) || fs.readFileSync(log, 'utf8').trim() === '', 'no network call was logged');
    const before = Object.keys(require.cache).some((k) => k.indexOf(path.join('lib', 'core', 'brain-client.cjs')) !== -1);
    const inProc = refresh.runCheck();
    const after = Object.keys(require.cache).some((k) => k.indexOf(path.join('lib', 'core', 'brain-client.cjs')) !== -1);
    assert.strictEqual(inProc.ok, true, inProc.message);
    assert.strictEqual(before || after, false, 'runCheck never loads brain-client');
    ok('M3: --check passes under the net guard, opens no socket and never loads brain-client');
  }

  // M4 a degraded read writes nothing, exit 4.
  {
    const rows = [];
    for (let i = 0; i < refresh.MIN_LIVE_NAMES; i++) rows.push({ name: 'Framework ' + String(i).padStart(4, '0') });
    const arms = [
      ['vocabulary_snapshot null', { vocabulary_snapshot: null }],
      ['vocabulary_snapshot degraded', { vocabulary_snapshot: { degraded: true } }],
      ['vocabulary_snapshot egress_blocked', { vocabulary_snapshot: { egress_blocked: true } }],
      ['vocabulary_snapshot throws', { vocabulary_snapshot: new Error('down') }],
      ['vocabulary_snapshot without recipes', { vocabulary_snapshot: Object.assign(fixtureSnapshot(), { recipes: [] }) }],
      ['method_recipe null', { 'method_recipe:decision-audit': null }],
      ['method_recipe refusal', { 'method_recipe:decision-audit': Object.assign(fixtureRecipe('decision-audit', 1, 'Decision audit', [], []), { refusals: [{ code: 'x' }] }) }],
      ['method_recipe serves another recipe', { 'method_recipe:decision-audit': fixtureRecipe('other-recipe', 1, 'Other', [], []) }],
    ];
    for (const [label, override] of arms) {
      const writes = [];
      const res = await refresh.runLive({
        askOp: async () => ({ rows }),
        readMappedBy: async () => STAMP.mapped_by,
        readJobRows: async () => ({ ok: true, rows: [], counts: {} }),
        callTool: fixtureCallTool(override),
        pluginVersion: '9.9.9',
        prior: { framework_names: [], curated_extras: [] },
        referencedBy: () => null,
        write: (p, s) => writes.push(['names', p, s]),
        writeJobs: (p, s) => writes.push(['jobs', p, s]),
        writePin: (p, s) => writes.push(['pin', p, s]),
      });
      assert.strictEqual(res.code, 4, 'M4 ' + label + ': exit 4; got ' + res.code + ' ' + res.message);
      assert.strictEqual(writes.length, 0, 'M4 ' + label + ': writes nothing');
    }
    const writes = [];
    const good = await refresh.runLive({
      askOp: async () => ({ rows }),
      readMappedBy: async () => STAMP.mapped_by,
      readJobRows: async () => ({ ok: true, rows: [], counts: {} }),
      callTool: fixtureCallTool(),
      pluginVersion: '9.9.9',
      prior: { framework_names: [], curated_extras: [] },
      referencedBy: () => null,
      pinPath: path.join(TMP, 'pin-out.json'),
      write: (p, s) => writes.push(['names', p, s]),
      writeJobs: (p, s) => writes.push(['jobs', p, s]),
      writePin: (p, s) => writes.push(['pin', p, s]),
    });
    assert.strictEqual(good.code, 0, good.message);
    assert.deepStrictEqual(writes.map((w) => w[0]), ['names', 'jobs', 'pin'], 'a clean read writes the three files');
    const pin = writes[2][2];
    assert.strictEqual(writes[2][1], path.join(TMP, 'pin-out.json'));
    assert.deepStrictEqual(refresh.validateMethodPin(pin), []);
    assert.strictEqual(pin.theo_stamp.mapped_by, STAMP.mapped_by);
    assert.strictEqual(pin.theo_stamp.plugin_version, '9.9.9');
    ok('M4: ' + arms.length + ' degraded pin reads write no file and exit 4; a clean read writes the pin');
  }

  // M5 sidecar ids in the pin.
  {
    const committed = JSON.parse(fs.readFileSync(PIN_PATH, 'utf8'));
    assert.deepStrictEqual(refresh.pinDriftErrors(committed).filter((e) => /sidecar/.test(e)), [], 'every committed sidecar id is in the committed pin');
    for (const p of refresh.DEFAULT_SIDECAR_PATHS) {
      const id = JSON.parse(fs.readFileSync(p, 'utf8')).recipe_id;
      assert.ok(committed.recipes.some((r) => r.recipe_id === id), 'sidecar ' + path.basename(p) + ' id ' + id + ' is pinned');
    }
    const pin = await builtFixturePin();
    const sideMissing = writeJson('sidecar-missing.json', { recipe_id: 'file-a-source' });
    const errs = refresh.pinDriftErrors(pin, { sidecarPaths: [sideMissing], jobVocabulary: JOB_VOCABULARY });
    assert.ok(errs.some((e) => /sidecar-missing\.json/.test(e)), 'a sidecar id outside the pin is named');
    const pinFile = writeJson('pin-m5.json', pin);
    const rc = refresh.runCheck({ pinPath: pinFile, sidecarPaths: [sideMissing] });
    assert.strictEqual(rc.ok, false, 'runCheck fails on a sidecar id outside the pin');
    const rc2 = refresh.runCheck({ pinPath: pinFile, sidecarPaths: [writeJson('sidecar-ok.json', { recipe_id: 'decision-audit' })] });
    assert.strictEqual(rc2.ok, true, rc2.message);
    ok('M5: every recipe sidecar id is in the pin; an id outside it fails --check');
  }

  // M6 the committed pin user_job_ids equal JOB_VOCABULARY.
  {
    const committed = JSON.parse(fs.readFileSync(PIN_PATH, 'utf8'));
    assert.deepStrictEqual(committed.user_job_ids, JOB_VOCABULARY.slice().sort(), 'M6: live Theo user jobs at the last --live run equal JOB_VOCABULARY');
    const pin = await builtFixturePin();
    const errs = refresh.pinDriftErrors(pin, { sidecarPaths: [], jobVocabulary: JOB_VOCABULARY.concat(['new-job']) });
    assert.ok(errs.some((e) => /JOB_VOCABULARY/.test(e) && /new-job/.test(e)), 'a vocabulary difference is named');
    ok('M6: the committed pin user_job_ids equal JOB_VOCABULARY (' + committed.user_job_ids.length + ' jobs)');
  }

  // M7 no text field beyond names.
  {
    const committed = JSON.parse(fs.readFileSync(PIN_PATH, 'utf8'));
    for (const p of [committed, await builtFixturePin()]) {
      assert.deepStrictEqual(Object.keys(p).sort(), refresh.PIN_TOP_KEYS.slice().sort(), 'pin top keys are the allowlist');
      assert.deepStrictEqual(Object.keys(p.theo_stamp).sort(), ['build_sha', 'mapped_by', 'plugin_version', 'refreshed_at']);
      for (const r of p.recipes) assert.deepStrictEqual(Object.keys(r).sort(), refresh.PIN_RECIPE_KEYS.slice().sort(), 'recipe keys are the allowlist');
      const text = JSON.stringify(p);
      for (const word of ['purpose', 'jtbd', 'never', 'instruction', 'expected_output', 'bias_countered', 'transition', 'family', 'label', CANARY]) {
        assert.ok(text.indexOf(word) === -1, 'M7: the pin carries no "' + word + '"');
      }
    }
    const extraKey = await builtFixturePin();
    extraKey.recipes[0].purpose = 'x';
    assert.ok(refresh.validateMethodPin(extraKey).some((e) => /keys must be exactly/.test(e)), 'an extra recipe key fails');
    const extraTop = await builtFixturePin();
    extraTop.note = 'x';
    assert.ok(refresh.validateMethodPin(extraTop).some((e) => /pin keys must be exactly/.test(e)), 'an extra top key fails');
    ok('M7: the pin carries names and ids only (key allowlist; no Theo text field reaches it)');
  }

  // M8 doctor WARN cases.
  {
    const okRes = doctorPin.check({});
    assert.strictEqual(okRes.status, 'ok', 'the committed pin gives ok: ' + okRes.detail);

    const absent = doctorPin.check({ pinPath: path.join(TMP, 'absent.json') });
    assert.strictEqual(absent.status, 'warn');
    assert.match(absent.detail, /absent/);
    assert.match(absent.detail, /canon snapshot refresh with --live/);

    const unparsable = doctorPin.check({ pinPath: writeJson('bad.json', '{ not json') });
    assert.strictEqual(unparsable.status, 'warn');

    const pin = await builtFixturePin();
    const broken = JSON.parse(JSON.stringify(pin));
    broken.digest = '0'.repeat(64);
    const failCheck = doctorPin.check({ pinPath: writeJson('broken.json', broken), sidecarPaths: [], jobVocabulary: JOB_VOCABULARY });
    assert.strictEqual(failCheck.status, 'warn');
    assert.match(failCheck.detail, /fails --check/);

    const vocab = doctorPin.check({ pinPath: writeJson('vocab.json', pin), sidecarPaths: [], jobVocabulary: JOB_VOCABULARY.concat(['new-job']) });
    assert.strictEqual(vocab.status, 'warn');
    assert.match(vocab.detail, /JOB_VOCABULARY/);

    const live = doctorPin.check({ pinPath: writeJson('live.json', pin), sidecarPaths: [], jobVocabulary: JOB_VOCABULARY, theoBuildSha: 'e'.repeat(40) });
    assert.strictEqual(live.status, 'warn');
    assert.match(live.detail, /differs/);

    const same = doctorPin.check({ pinPath: writeJson('same.json', pin), sidecarPaths: [], jobVocabulary: JOB_VOCABULARY, theoBuildSha: 'f'.repeat(40) });
    assert.strictEqual(same.status, 'ok', same.detail);
    assert.strictEqual(typeof doctorPin.fix, 'undefined', 'no fix export (fix_supported false)');

    const registry = JSON.parse(fs.readFileSync(path.join(REPO, 'data', 'doctor-modules.json'), 'utf8'));
    const row = registry.modules.find((m) => m.id === 'theo-method-pin');
    assert.ok(row && row.runner === 'lib/core/doctor/theo-method-pin-module.cjs' && row.cadence === 'always' && row.fix_supported === false && row.flag === null, 'registered in data/doctor-modules.json');
    ok('M8: doctor point theo-method-pin warns on absent, --check failure, vocabulary drift and a newer live build; ok otherwise');
  }

  console.log('');
  console.log(checks + ' checks passed.');
}

main().then(
  () => {
    fs.rmSync(TMP, { recursive: true, force: true });
  },
  (e) => {
    fs.rmSync(TMP, { recursive: true, force: true });
    console.error('FAIL: ' + (e && e.stack ? e.stack : String(e)));
    process.exit(1);
  }
);
