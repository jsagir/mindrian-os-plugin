#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 4, 5 and 9.2: the directive, the method claims target and the
 * source check of the local opt-in (MEAN-03, MEAN-07, MEAN-08, MEAN-09, MEAN-10).
 *
 *   D1  a named row wins over a confident meaning pick.
 *   D2  a confident framework pick with meaningDirective true: framework_source 'meaning', chain_framework set.
 *   D3  the same payload without the opt: today's chain shape, no source key.
 *   D4  the opt with MINDRIAN_MEANING_DIRECTIVE=0: today's chain shape, no claims read, grounding.meaning stays.
 *   D5  a pick that is not confident (vector rank 2): today's chain shape.
 *   D6  a recipe pick: today's chain shape.
 *   D7  a named row and a meaning row of the same name length: the named row wins, no tie.
 *   D8  a tie of two named rows with a confident-looking meaning row: today's chain shape.
 *   D9  a pick equal to the chain choice: source 'meaning', no chain_framework.
 *   D10 the catch path follows D1, D2, D3, D5, D6, D7, D8 and D9; the chain choice there is null.
 *   C1  claims are read for the named row.
 *   C2  claims are read for the pick when the directive took it.
 *   C3  a confident pick without the opt: zero claims reads.
 *   C4  a pick that is not confident: zero claims reads.
 *   S0  the string meaningDirective appears only in lib/core/brain-client.cjs and
 *       scripts/mindrian-brain-mcp-client.cjs (scope: lib, scripts, bin, hooks).
 *
 * Fixtures are invented (tests/fixtures/411/fixtures.cjs). No wire call: the composer runs with injected deps and
 * the claims read is a spy. node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-directive-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;
// No wire call is expected. A closed local port keeps any stray call local.
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
process.env.MINDRIAN_BRAIN_KEY = 'synthetic-411-directive-key';

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const F = require('./fixtures/411/fixtures.cjs');
delete require.cache[BRAIN_CLIENT_PATH];
const bc = require(BRAIN_CLIENT_PATH);

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

const OPT = () => ({ rung: 'IllDefined', meaningDirective: true });
const BARE = () => ({ rung: 'IllDefined' });
const PICK = 'Fixture Meaning One';
const CHAIN1 = 'Fixture Lens Alpha';
const NAMED = 'Fixture Method Named';

const compose = (payload, opts, deps) => bc._test._composeTheoAsk(payload, F.QUESTION, deps || F.depsChain2(), opts);

// ---- payload builders -----------------------------------------------------------------------------------------

// D1: a named row before three confident meaning rows.
function d1Payload() {
  return F.hybridPayload([F.NAME_ROW_EXACT].concat(F.confidentRows()));
}
// D2, D3, D4, C2, C3: the confident hybrid answer, no named row.
function d2Payload() {
  return F.hybridPayload(F.confidentRows());
}
// D5, C4: M0 has vector rank 2, so the pick is not confident.
function d5Payload() {
  const rows = F.confidentRows();
  rows[0].match.vector.rank = 2;
  return F.hybridPayload(rows);
}
// D6: a recipe row leads with the highest scores; two framework meaning rows score lower.
function d6Payload() {
  return F.hybridPayload([
    F.recipeRow('Fixture Recipe One', 'fixture-recipe-one', { vRank: 1, vScore: 0.95, fRank: 1, fScore: 14 }),
    F.meaningRow('Fixture Meaning Two', { vRank: 2, vScore: 0.80, fRank: 2, fScore: 9.0 }),
    F.meaningRow('Fixture Meaning Three', { vRank: 3, vScore: 0.70, fRank: 3, fScore: 8.0 }),
  ]);
}
// D7: a named row and a confident meaning row whose name has the same length (20 characters).
const SAME_LENGTH_MEANING = 'Fixture Meaning Zero';
function d7Payload() {
  return F.hybridPayload([
    F.NAME_ROW_EXACT,
    F.meaningRow(SAME_LENGTH_MEANING, { vRank: 1, vScore: 0.91, fRank: 1, fScore: 12.5 }),
  ]);
}
// D8: two named rows of the same name length with different names, then confident meaning rows.
const OTHER_NAMED = 'Fixture Method Other';
function d8Payload() {
  const other = Object.assign(F.NAME_ROW_EXACT, { name: OTHER_NAMED, read_next: { framework: OTHER_NAMED, tools: ['method_claims'] } });
  return F.hybridPayload([F.NAME_ROW_EXACT, other].concat(F.confidentRows()));
}
// D9: the confident pick has the same name as the chain choice.
function d9Payload() {
  const rows = F.confidentRows();
  rows[0].name = CHAIN1;
  rows[0].read_next = { framework: CHAIN1, tools: ['method_claims', 'framework_step'] };
  return F.hybridPayload(rows);
}

// The chain shape of today: no source key.
const chainShape = (chainChoice) => ({ questions: [], framework: chainChoice, stage: 'IllDefined' });

function assertGuided(actual, expected, label) {
  assert.deepEqual(actual, expected, label + ': ' + JSON.stringify(actual));
  assert.deepEqual(Object.keys(actual), Object.keys(expected), label + ': key order');
}

// A claims spy that records every read and answers one served owner claim.
function claimsSpy() {
  const calls = [];
  const fn = async (name) => {
    calls.push(name);
    return {
      status: 'served',
      cached: false,
      data: {
        claims: [{
          reviewStatus: 'proposed',
          basis: 'owner-directed',
          provenance_tier: 'owner',
          anatomy: { claim_text: 'an invented owner claim', knowledge_type: 'heuristic' },
        }],
      },
    };
  };
  return { fn, calls };
}

// ---- directive cases ------------------------------------------------------------------------------------------

test('D1: a named row wins over a confident meaning pick', async () => {
  const out = await compose(d1Payload(), OPT());
  assert.equal(out.directive.guided.framework, NAMED);
  assert.equal(out.directive.guided.framework_source, 'named');
});

test('D2: a confident framework pick with meaningDirective true takes the directive with source meaning', async () => {
  const out = await compose(d2Payload(), OPT());
  assertGuided(out.directive.guided, {
    questions: [],
    framework: PICK,
    stage: 'IllDefined',
    framework_source: 'meaning',
    chain_framework: CHAIN1,
  }, 'D2');
});

test('D3: the same confident payload without the opt keeps the chain shape', async () => {
  const out = await compose(d2Payload(), BARE());
  assertGuided(out.directive.guided, chainShape(CHAIN1), 'D3');
  assert.ok(!has(out.directive.guided, 'framework_source'));
});

test('D4: MINDRIAN_MEANING_DIRECTIVE=0 turns off the directive change and the claims read; grounding.meaning stays', async () => {
  const prior = process.env.MINDRIAN_MEANING_DIRECTIVE;
  process.env.MINDRIAN_MEANING_DIRECTIVE = '0';
  try {
    const out = await compose(d2Payload(), OPT());
    assertGuided(out.directive.guided, chainShape(CHAIN1), 'D4');
    assert.ok(out.grounding.meaning && out.grounding.meaning.pick, 'grounding.meaning.pick is present: ' + JSON.stringify(out.grounding.meaning));
    assert.equal(out.grounding.meaning.pick.confident, true);
    const spy = claimsSpy();
    await bc._test._attachFrameworkClaims(out, { methodClaims: spy.fn });
    assert.deepEqual(spy.calls, [], 'no claims read with the off switch');
  } finally {
    if (prior === undefined) delete process.env.MINDRIAN_MEANING_DIRECTIVE;
    else process.env.MINDRIAN_MEANING_DIRECTIVE = prior;
  }
});

test('D5: a pick that is not confident keeps the chain shape', async () => {
  const out = await compose(d5Payload(), OPT());
  assertGuided(out.directive.guided, chainShape(CHAIN1), 'D5');
});

test('D6: a recipe pick never takes the directive', async () => {
  const out = await compose(d6Payload(), OPT());
  assertGuided(out.directive.guided, chainShape(CHAIN1), 'D6');
});

test('D7: a meaning row of the same name length never makes a tie; the named row wins', async () => {
  assert.equal(SAME_LENGTH_MEANING.length, NAMED.length, 'fixture: same name length');
  const out = await compose(d7Payload(), OPT());
  assert.equal(out.directive.guided.framework, NAMED, JSON.stringify(out.directive.guided));
  assert.equal(out.directive.guided.framework_source, 'named');
});

test('D8: a tie of two named rows keeps the chain shape, even with a confident-looking meaning row', async () => {
  assert.equal(OTHER_NAMED.length, NAMED.length, 'fixture: same name length');
  const out = await compose(d8Payload(), OPT());
  assertGuided(out.directive.guided, chainShape(CHAIN1), 'D8');
});

test('D9: a pick equal to the chain choice has source meaning and no chain_framework', async () => {
  const out = await compose(d9Payload(), OPT());
  assertGuided(out.directive.guided, {
    questions: [],
    framework: CHAIN1,
    stage: 'IllDefined',
    framework_source: 'meaning',
  }, 'D9');
  assert.ok(!has(out.directive.guided, 'chain_framework'));
});

test('D10: the catch path follows the same rules; the chain choice there is null', async () => {
  const cases = [
    ['D1', d1Payload, OPT, { framework: NAMED, framework_source: 'named' }],
    ['D2', d2Payload, OPT, { framework: PICK, framework_source: 'meaning' }],
    ['D3', d2Payload, BARE, null],
    ['D5', d5Payload, OPT, null],
    ['D6', d6Payload, OPT, null],
    ['D7', d7Payload, OPT, { framework: NAMED, framework_source: 'named' }],
    ['D8', d8Payload, OPT, null],
    ['D9', d9Payload, OPT, { framework: CHAIN1, framework_source: 'meaning' }],
  ];
  for (const [id, build, opts, want] of cases) {
    const out = await compose(build(), opts(), F.depsCatch());
    assert.equal(out.grounding.chain_status, 'unreachable', id + ' runs the catch path');
    const g = out.directive.guided;
    assert.ok(!has(g, 'chain_framework'), id + ': no chain_framework on the catch path: ' + JSON.stringify(g));
    if (want === null) {
      assertGuided(g, chainShape(null), id + ' (catch)');
    } else {
      assert.equal(g.framework, want.framework, id + ' (catch): ' + JSON.stringify(g));
      assert.equal(g.framework_source, want.framework_source, id + ' (catch): ' + JSON.stringify(g));
    }
  }
});

// ---- claims cases ---------------------------------------------------------------------------------------------

test('C1: claims are read for the named row and attach to it', async () => {
  const out = await compose(F.namedPayload(), BARE());
  const spy = claimsSpy();
  await bc._test._attachFrameworkClaims(out, { methodClaims: spy.fn });
  assert.deepEqual(spy.calls, [NAMED]);
  const row = out.grounding.rows.find((r) => r && r.name === NAMED);
  assert.ok(row && Array.isArray(row.claims) && row.claims.length === 1, JSON.stringify(row));
});

test('C2: claims are read for the pick when the directive took it', async () => {
  const out = await compose(d2Payload(), OPT());
  const spy = claimsSpy();
  await bc._test._attachFrameworkClaims(out, { methodClaims: spy.fn });
  assert.deepEqual(spy.calls, [PICK]);
  const row = out.grounding.rows.find((r) => r && r.matched_via === 'meaning' && r.name === PICK);
  assert.ok(row && Array.isArray(row.claims) && row.claims.length === 1, JSON.stringify(row));
});

test('C3: a confident pick without the opt gives zero claims reads', async () => {
  const out = await compose(d2Payload(), BARE());
  const spy = claimsSpy();
  await bc._test._attachFrameworkClaims(out, { methodClaims: spy.fn });
  assert.deepEqual(spy.calls, []);
});

test('C4: a pick that is not confident gives zero claims reads', async () => {
  const out = await compose(d5Payload(), OPT());
  const spy = claimsSpy();
  await bc._test._attachFrameworkClaims(out, { methodClaims: spy.fn });
  assert.deepEqual(spy.calls, []);
});

// ---- source check ---------------------------------------------------------------------------------------------

test('S0: meaningDirective appears only in brain-client.cjs and the brain_ask shim (lib, scripts, bin, hooks)', () => {
  const r = cp.spawnSync('git', ['grep', '-l', '-F', 'meaningDirective', '--', 'lib', 'scripts', 'bin', 'hooks'], {
    cwd: REPO,
    encoding: 'utf8',
  });
  assert.ok(r.status === 0 || r.status === 1, 'git grep ran: status ' + r.status + ' ' + r.stderr);
  const files = r.stdout.split('\n').map((s) => s.trim()).filter(Boolean).sort();
  assert.deepEqual(files, ['lib/core/brain-client.cjs', 'scripts/mindrian-brain-mcp-client.cjs']);
});

test('anchor_fulltext suggestions never act as explicit mentions or trigger claims', async () => {
  const rows = F.confidentRows().map(row => ({ ...row, matched_via: 'anchor_text',
    match: { fulltext: row.match.fulltext } }));
  const payload = { search_mode: 'anchor_fulltext', rows };
  const out = await compose(payload, OPT());
  assert.equal(out.directive.guided.framework, CHAIN1);
  assert.equal(out.grounding.meaning.search_mode, 'anchor_fulltext');
  assert.equal(out.grounding.meaning.pick.confident, false);
  assert.equal(out.grounding.meaning.choices.length, 3);
  assert.equal(out.grounding.rows[0].matched_via, 'anchor_text');
  assert.equal(out.grounding.rows[0].match, undefined);
  const spy = claimsSpy();
  await bc._test._attachFrameworkClaims(out, { methodClaims: spy.fn });
  assert.deepEqual(spy.calls, []);
  const named = await compose({ ...payload, rows: [...rows, F.NAME_ROW_EXACT] }, OPT());
  assert.equal(named.directive.guided.framework, NAMED);
  assert.deepEqual(named.grounding.meaning, { search_mode: 'anchor_fulltext' });
  await bc._test._attachFrameworkClaims(named, { methodClaims: spy.fn });
  assert.deepEqual(spy.calls, [NAMED]);
});

test('anchor failure retains the lexical answer and suppresses backend diagnostics', async () => {
  const out = await compose({ search_mode: 'lexical', rows: [F.CHUNK_A],
    anchor_unavailable: { reason: 'anchor_read_timeout' } }, OPT());
  // Phase 412 plan 02 (412-DESIGN.md r7 5.2, JOBK-15): an unreadable tag index is a tag miss with its reason. A
  // vector-only fallback stays {search_mode: 'lexical'} (tests/test-412-tag-leads.cjs T2d).
  assert.deepEqual(out.grounding.meaning, { search_mode: 'lexical', tag_miss: true, tag_miss_reason: 'anchor_read_timeout' });
  assert.equal(out.anchor_unavailable, undefined);
});
