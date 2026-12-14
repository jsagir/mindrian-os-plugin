#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 3 and 9.2: the grounding.meaning block (MEAN-06).
 *
 *   M1  fallback form {search_mode: 'lexical'} for each of the 6 reasons; a lexical answer has no block.
 *   M2  confident pick when rules 1 to 4 of design 3.3 hold; key order; no choices.
 *   M3  not confident: vector rank 2, fulltext null, a draft anchor (each source), an equal vector score,
 *       an equal fulltext score, a NaN score.
 *   M4  a named row: the block is {search_mode: 'hybrid'} only.
 *   M5  a tie of two named rows: same as M4.
 *   M6  no meaning row and no named row: pick null.
 *   M7  choices only when not confident and 2 or more meaning rows; at most 3; the pick is first.
 *   M8  next_methods: FEEDS_INTO out and NEXT_IN_RECIPE out of the pick only; deduplicated; pick removed; at most 5.
 *   M9  recipe pick: recipe_id set; FIRST_STEP out only.
 *   M10 the worst-case block is at most 1,700 bytes.
 *   M11 the block has no key other than the 4 of design 3.2; pick keys are a subset of its 4.
 *   M12 grounding.meaning sits after option_order and before shape_source, on both paths.
 *
 * Fixtures are invented (tests/fixtures/411/fixtures.cjs). node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-block-'));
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
// No wire call is expected: the composer runs with injected deps. A closed local port keeps any stray call local.
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
process.env.MINDRIAN_BRAIN_KEY = 'synthetic-411-block-key';

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const F = require('./fixtures/411/fixtures.cjs');
delete require.cache[BRAIN_CLIENT_PATH];
const bc = require(BRAIN_CLIENT_PATH);

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const compose = (payload, deps, opts) => bc._test._composeTheoAsk(payload, F.QUESTION, deps || F.depsChain2(), opts || { rung: 'IllDefined' });
const blockOf = async (payload, deps, opts) => (await compose(payload, deps, opts)).grounding.meaning;
const nameOf = (tag, len) => ('Fixture ' + tag + ' ').padEnd(len, 'x');

const PICK = 'Fixture Meaning One';

// ---- scenario builders (shared by the cases and by M11) -----------------------

function fallbackScenarios() {
  return F.REASONS.map((reason) => F.fallbackPayload(F.chunkPayload(), reason));
}
function confidentPayload() {
  return F.hybridPayload(F.confidentRows());
}
// M3: one change on the confident rows per variant; each must give pick.confident false.
const M3_VARIANTS = [
  ['vector rank 2', (rows) => { rows[0].match.vector.rank = 2; }],
  ['fulltext null', (rows) => { rows[0].match.fulltext = null; }],
  ['vector anchor draft', (rows) => { rows[0].match.vector.anchor_status = 'draft'; }],
  ['fulltext anchor draft', (rows) => { rows[0].match.fulltext.anchor_status = 'draft'; }],
  ['vector score equal to another row', (rows) => { rows[1].match.vector.score = rows[0].match.vector.score; }],
  ['fulltext score equal to another row', (rows) => { rows[2].match.fulltext.score = rows[0].match.fulltext.score; }],
  ['vector score NaN', (rows) => { rows[0].match.vector.score = NaN; }],
];
function m3Payload(change) {
  const rows = F.confidentRows();
  change(rows);
  return F.hybridPayload(rows);
}
function namedPayload() {
  return F.hybridPayload([F.NAME_ROW_EXACT].concat(F.confidentRows()));
}
function namedTiePayload() {
  const other = { kind: 'framework', name: 'Fixture Method Other', tier: 'corpus', matched_via: 'alias' };
  assert.equal(other.name.length, F.NAME_ROW_EXACT.name.length, 'the tie needs two names of equal length');
  return F.hybridPayload([F.NAME_ROW_EXACT, other].concat(F.confidentRows()));
}
function chunkOnlyHybrid() {
  return F.hybridPayload([F.CHUNK_A, F.CHUNK_B]);
}
function unsureRows(n) {
  const rows = F.confidentRows().concat([F.meaningRow('Fixture Meaning Four', { vRank: 4, vScore: 0.5, fRank: 4, fScore: 5.0 })]).slice(0, n);
  rows[0].match.vector.rank = 2;
  return rows;
}
function neighboursPayload() {
  return F.hybridPayload(F.confidentRows(), {
    neighbours: [
      F.neighbour(PICK, 'FEEDS_INTO', 'out', 'framework', ['Fixture Next A', 'Fixture Next B']),
      F.neighbour(PICK, 'NEXT_IN_RECIPE', 'out', 'framework', ['Fixture Next B', 'Fixture Next C', PICK]),
      F.neighbour(PICK, 'FEEDS_INTO', 'in', 'framework', ['Fixture Prior X']),
      F.neighbour(PICK, 'COMPLEMENTS', 'both', 'framework', ['Fixture Peer Y']),
      F.neighbour(PICK, 'ALIAS_OF', 'in', 'framework', ['Fixture Alias Z']),
      F.neighbour('Fixture Meaning Two', 'FEEDS_INTO', 'out', 'framework', ['Fixture Other W']),
    ],
  });
}
function sevenOutPayload() {
  return F.hybridPayload(F.confidentRows(), {
    neighbours: [
      F.neighbour(PICK, 'FEEDS_INTO', 'out', 'framework', ['Fixture Out 1', 'Fixture Out 2', 'Fixture Out 3']),
      F.neighbour(PICK, 'NEXT_IN_RECIPE', 'out', 'framework', ['Fixture Out 4', 'Fixture Out 5', 'Fixture Out 6', 'Fixture Out 7']),
    ],
  });
}
function recipePayload() {
  const rows = [F.recipeRow('Fixture Recipe One', 'fixture-recipe-one', { vRank: 1, vScore: 0.95, fRank: 1, fScore: 14.0 })].concat(F.confidentRows());
  return F.hybridPayload(rows, {
    neighbours: [
      F.neighbour('Fixture Recipe One', 'FIRST_STEP', 'out', 'framework', ['Fixture Step S1', 'Fixture Step S2']),
      F.neighbour('Fixture Recipe One', 'FEEDS_INTO', 'out', 'framework', ['Fixture Ignored Q']),
    ],
  });
}
function worstCasePayload() {
  const recipeName = nameOf('Recipe Worst', 128);
  const recipeId = ('fixture-recipe-worst-').padEnd(128, 'y');
  const rows = [
    F.recipeRow(recipeName, recipeId, { vRank: 2, vScore: 0.7, fRank: 1, fScore: 9.0 }),
    F.meaningRow(nameOf('Choice Worst Two', 128), { vRank: 1, vScore: 0.8, fRank: 2, fScore: 8.0 }),
    F.meaningRow(nameOf('Choice Worst Three', 128), { vRank: 3, vScore: 0.6, fRank: 3, fScore: 7.0 }),
  ];
  const steps = [1, 2, 3, 4, 5, 6].map((i) => nameOf('Step Worst ' + i, 128));
  return F.hybridPayload(rows, { neighbours: [F.neighbour(recipeName, 'FIRST_STEP', 'out', 'framework', steps)] });
}

// ---- cases ----------------------------------------------------------------------

test('M1: a fallback answer gives {search_mode: lexical} for each reason; a lexical answer gives no block', async () => {
  const payloads = fallbackScenarios();
  for (let i = 0; i < payloads.length; i += 1) {
    assert.deepStrictEqual(await blockOf(payloads[i]), { search_mode: 'lexical' }, F.REASONS[i]);
  }
  const plain = await compose(F.chunkPayload());
  assert.equal(has(plain.grounding, 'meaning'), false, 'a lexical answer has no grounding.meaning');
});

test('M2: rules 1 to 4 hold: a confident framework pick, keys in order, no choices', async () => {
  const m = await blockOf(confidentPayload());
  assert.equal(JSON.stringify(m), JSON.stringify({ search_mode: 'hybrid', pick: { kind: 'framework', name: PICK, confident: true } }));
});

test('M3: each broken rule gives pick.confident false', async () => {
  for (const [label, change] of M3_VARIANTS) {
    const m = await blockOf(m3Payload(change));
    assert.ok(m && m.pick, label + ': a pick exists');
    assert.equal(m.pick.name, PICK, label + ': the pick is row 1');
    assert.equal(m.pick.confident, false, label + ': not confident');
  }
});

test('M4: a named row gives the block {search_mode: hybrid} only', async () => {
  assert.deepStrictEqual(await blockOf(namedPayload()), { search_mode: 'hybrid' });
});

test('M5: a tie of two named rows gives the block {search_mode: hybrid} only', async () => {
  assert.deepStrictEqual(await blockOf(namedTiePayload()), { search_mode: 'hybrid' });
});

test('M6: no meaning row and no named row gives pick null', async () => {
  const m = await blockOf(chunkOnlyHybrid());
  assert.equal(JSON.stringify(m), JSON.stringify({ search_mode: 'hybrid', pick: null }));
});

test('M7: choices only when not confident with 2 or more meaning rows; at most 3; the pick is first', async () => {
  const four = await blockOf(F.hybridPayload(unsureRows(4)));
  assert.ok(four && four.pick, 'a pick exists');
  assert.equal(four.pick.confident, false);
  assert.ok(Array.isArray(four.choices), 'choices exist');
  assert.equal(four.choices.length, 3);
  for (const c of four.choices) assert.deepStrictEqual(Object.keys(c), ['kind', 'name']);
  assert.deepStrictEqual(four.choices[0], { kind: four.pick.kind, name: four.pick.name });
  const one = await blockOf(F.hybridPayload(unsureRows(1)));
  assert.ok(one && one.pick, 'one row: a pick exists');
  assert.equal(one.pick.confident, false);
  assert.equal(has(one, 'choices'), false, 'one meaning row: no choices');
  const sure = await blockOf(confidentPayload());
  assert.ok(sure && sure.pick && sure.pick.confident === true, 'a confident pick');
  assert.equal(has(sure, 'choices'), false, 'a confident pick: no choices');
});

test('M8: next_methods takes FEEDS_INTO out and NEXT_IN_RECIPE out of the pick; deduplicated; pick removed; at most 5', async () => {
  const m = await blockOf(neighboursPayload());
  assert.deepStrictEqual(m && m.next_methods, ['Fixture Next A', 'Fixture Next B', 'Fixture Next C']);
  const seven = await blockOf(sevenOutPayload());
  assert.deepStrictEqual(seven && seven.next_methods, ['Fixture Out 1', 'Fixture Out 2', 'Fixture Out 3', 'Fixture Out 4', 'Fixture Out 5']);
});

test('M9: a recipe pick has recipe_id; next_methods takes FIRST_STEP out of the recipe only', async () => {
  const m = await blockOf(recipePayload());
  assert.ok(m && m.pick, 'a pick exists');
  assert.equal(m.pick.kind, 'recipe');
  assert.equal(m.pick.name, 'Fixture Recipe One');
  assert.equal(m.pick.recipe_id, 'fixture-recipe-one');
  assert.deepStrictEqual(m.next_methods, ['Fixture Step S1', 'Fixture Step S2']);
});

test('M10: the worst-case block is at most 1,700 bytes', async () => {
  const m = await blockOf(worstCasePayload());
  assert.ok(m && m.pick && m.pick.kind === 'recipe' && m.pick.confident === false, 'a recipe pick, not confident');
  assert.equal(m.pick.name.length, 128);
  assert.equal(m.pick.recipe_id.length, 128);
  assert.equal(m.choices.length, 3);
  assert.equal(m.next_methods.length, 5);
  const bytes = Buffer.byteLength(JSON.stringify(m));
  assert.ok(bytes <= 1700, 'block is ' + bytes + ' bytes');
});

test('M11: every block has only the 4 keys of design 3.2; pick keys are a subset of its 4', async () => {
  const BLOCK_KEYS = ['search_mode', 'pick', 'choices', 'next_methods'];
  const PICK_KEYS = ['kind', 'name', 'confident', 'recipe_id'];
  const payloads = []
    .concat(fallbackScenarios())
    .concat([confidentPayload()])
    .concat(M3_VARIANTS.map(([, change]) => m3Payload(change)))
    .concat([namedPayload(), namedTiePayload(), chunkOnlyHybrid()])
    .concat([F.hybridPayload(unsureRows(4)), F.hybridPayload(unsureRows(1))])
    .concat([neighboursPayload(), sevenOutPayload(), recipePayload(), worstCasePayload()]);
  for (let i = 0; i < payloads.length; i += 1) {
    const m = await blockOf(payloads[i]);
    assert.ok(m && typeof m === 'object' && !Array.isArray(m), 'scenario ' + i + ': a block exists');
    for (const k of Object.keys(m)) assert.ok(BLOCK_KEYS.includes(k), 'scenario ' + i + ': block key ' + k);
    if (m.pick) for (const k of Object.keys(m.pick)) assert.ok(PICK_KEYS.includes(k), 'scenario ' + i + ': pick key ' + k);
  }
});

test('M12: grounding.meaning sits after option_order and before shape_source on both paths', async () => {
  const opts = { rung: 'IllDefined', shapeSource: 'room', lexiconScope: 'session' };
  for (const [label, deps] of [['success path', F.depsChain2()], ['catch path', F.depsCatch()]]) {
    const keys = Object.keys((await compose(confidentPayload(), deps, opts)).grounding);
    const at = keys.indexOf('meaning');
    assert.ok(at !== -1, label + ': grounding.meaning exists');
    assert.ok(keys.indexOf('option_order') < at, label + ': after option_order');
    assert.ok(at < keys.indexOf('shape_source'), label + ': before shape_source');
    assert.deepStrictEqual(keys.slice(-2), ['shape_source', 'lexicon_scope'], label + ': the wire facts stay last');
  }
});
