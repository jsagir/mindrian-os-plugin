#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 2 and 9.2: the row projection of grounding.rows.
 *
 *   P1 a framework meaning row is projected with exactly the 2.2 keys; no match and no long fields (MEAN-01).
 *   P2 a recipe meaning row is projected per 2.3, never {} and never a chunk row; a recipe row with another
 *      matched_via is dropped (MEAN-02).
 *   P3 a meaning row name over 128 chars drops the row; 128 chars is kept.
 *   P4 at most 5 meaning rows are kept, in input order.
 *   P5 a row with an unknown kind is dropped; a row with no kind or kind null keeps the chunk projection
 *      (plan 411-01 ambiguity A3).
 *   P6 the projection of a name row deep-equals today's projection (golden-compose-named).
 *
 * Fixtures are invented (tests/fixtures/411/fixtures.cjs). node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-proj-'));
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
process.env.MINDRIAN_BRAIN_KEY = 'synthetic-411-proj-key';

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const F = require('./fixtures/411/fixtures.cjs');
delete require.cache[BRAIN_CLIENT_PATH];
const bc = require(BRAIN_CLIENT_PATH);

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const compose = (payload) => bc._test._composeTheoAsk(payload, F.QUESTION, F.depsChain2(), { rung: 'IllDefined' });
const rowsOf = async (payload) => (await compose(payload)).grounding.rows;
const named = (rows, name) => rows.filter((r) => r && r.name === name);
const nameOf = (tag, len) => ('Fixture ' + tag + ' ').padEnd(len, 'x');

const SURE = { vRank: 1, vScore: 0.91, fRank: 1, fScore: 12.5 };

test('P1: a framework meaning row has exactly the 2.2 keys; no match', async () => {
  const rows = await rowsOf(F.hybridPayload([F.meaningRow('Fixture Meaning One', SURE), F.CHUNK_A]));
  const hit = named(rows, 'Fixture Meaning One');
  assert.equal(hit.length, 1, 'the meaning row is kept');
  const r = hit[0];
  assert.deepStrictEqual(Object.keys(r), ['kind', 'name', 'tier', 'matched_via', 'definition', 'definition_from', 'job', 'read_next']);
  for (const k of ['match', 'core_principle', 'why', 'how', 'deliverables', 'sources', 'source_chunks']) {
    assert.equal(Object.prototype.hasOwnProperty.call(r, k), false, 'no ' + k);
  }
  assert.equal(r.kind, 'framework');
  assert.equal(r.tier, 'corpus');
  assert.equal(r.matched_via, 'meaning');
  assert.deepStrictEqual(r.read_next, { framework: 'Fixture Meaning One', tools: ['method_claims', 'framework_step'] });
});

test('P2: a recipe meaning row is projected per 2.3, never {} and never a chunk row', async () => {
  const good = F.recipeRow('Fixture Recipe One', 'fixture-recipe-one', SURE);
  good.read_next.tools = ['method_recipe', 'method_claims'];
  const exact = F.recipeRow('Fixture Recipe Exact', 'fixture-recipe-exact', SURE);
  exact.matched_via = 'exact';
  const rows = await rowsOf(F.hybridPayload([good, exact, F.CHUNK_A]));
  assert.equal(rows.length, 2, 'the recipe row with matched_via exact is dropped');
  const r = rows[0];
  assert.notDeepStrictEqual(r, {});
  assert.equal(Object.prototype.hasOwnProperty.call(r, 'chapterId'), false, 'never a chunk row');
  assert.deepStrictEqual(r, {
    kind: 'recipe',
    name: 'Fixture Recipe One',
    matched_via: 'meaning',
    definition: 'An invented recipe purpose.',
    definition_from: 'purpose',
    job: 'An invented recipe job.',
    read_next: { recipe_id: 'fixture-recipe-one', tools: ['method_recipe'] },
  });
  assert.deepStrictEqual(rows[1], F.CHUNK_A);
});

test('P3: a meaning row name over 128 chars drops the row; 128 chars is kept', async () => {
  const n129 = nameOf('Long', 129);
  const n128 = nameOf('Kept', 128);
  assert.equal(n129.length, 129);
  assert.equal(n128.length, 128);
  const rows = await rowsOf(F.hybridPayload([F.meaningRow(n129, SURE), F.meaningRow(n128, SURE), F.CHUNK_A]));
  assert.equal(named(rows, n129).length, 0, 'the 129-char row is dropped');
  assert.equal(named(rows, n128).length, 1, 'the 128-char row is kept');
});

test('P4: at most 5 meaning rows are kept, the first 5 in input order', async () => {
  const names = [1, 2, 3, 4, 5, 6, 7].map((i) => 'Fixture Meaning Cap ' + i);
  const rows = await rowsOf(F.hybridPayload(names.map((n) => F.meaningRow(n, SURE)).concat([F.CHUNK_A])));
  const meaning = rows.filter((r) => r && r.matched_via === 'meaning');
  assert.deepStrictEqual(meaning.map((r) => r.name), names.slice(0, 5));
});

test('P5: an unknown kind is dropped; no kind or kind null keeps the chunk projection', async () => {
  const concept = { kind: 'concept', name: 'Fixture Concept', matched_via: 'meaning', chapterId: 'ch-fx-09', section: 'CONCEPT', score: 1, snippet: 'an invented concept' };
  const nullKind = Object.assign({ kind: null }, F.CHUNK_B);
  const rows = await rowsOf(F.hybridPayload([concept, F.CHUNK_A, nullKind]));
  assert.equal(rows.length, 2, 'the concept row is dropped');
  assert.deepStrictEqual(rows[0], F.CHUNK_A, 'a row with no kind keeps the chunk projection');
  assert.deepStrictEqual(rows[1], F.CHUNK_B, 'a row with kind null keeps the chunk projection');
});

test('P6: the projection of a name row deep-equals today\'s projection (golden-compose-named row 1)', async () => {
  const g = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', '411', 'golden-compose-named.json'), 'utf8'));
  const rows = await rowsOf(F.namedPayload());
  assert.deepStrictEqual(rows[0], g.grounding.rows[0]);
});
