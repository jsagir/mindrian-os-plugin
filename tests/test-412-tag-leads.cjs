#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 02 (design 412-DESIGN.md r7, section 5.2 "Projections"): tag leads and the tag miss.
 *
 *   T1  (JOBK-14) a tag lead row (matched_via anchor_text) carries anchor_kind and anchor_status from
 *       match.fulltext only when each value is in its enum; never rank, never score.
 *   T2  (JOBK-15) grounding.meaning carries tag_miss true only on a real miss; a lexical answer with only
 *       vector_unavailable stays {search_mode: 'lexical'} (411 byte identity); candidates never reaches grounding.
 *
 * Fixtures are invented (tests/fixtures/411/fixtures.cjs builders). node:test, CJS. No em or en dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-tag-'));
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
process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-tag-key';

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const F = require('./fixtures/411/fixtures.cjs');
delete require.cache[BRAIN_CLIENT_PATH];
const bc = require(BRAIN_CLIENT_PATH);

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const compose = (payload) => bc._test._composeTheoAsk(payload, F.QUESTION, F.depsChain2(), { rung: 'IllDefined' });

// A tag lead row: a meaning-row builder with matched_via anchor_text and the fulltext source only.
function leadRow(name, fulltext) {
  const row = F.meaningRow(name, { fRank: 1, fScore: 3.2 });
  row.matched_via = 'anchor_text';
  row.match = { fulltext };
  return row;
}
function anchorPayload(rows, candidates) {
  const out = { answer_mode: 'structured_rows', rows, search_mode: 'anchor_fulltext' };
  if (candidates !== undefined) out.candidates = candidates;
  out.query_terms = 'q';
  return out;
}

// ---- T1 -------------------------------------------------------------------------------------------------------

test('T1 (JOBK-14): a tag lead carries anchor_kind and anchor_status in their enums, never rank or score', async () => {
  const out = await compose(anchorPayload([leadRow('Fixture Tag One', { anchor_kind: 'job', anchor_status: 'ruled', rank: 1, score: 3.2 })], { fulltext: 1 }));
  const row = out.grounding.rows[0];
  assert.equal(row.matched_via, 'anchor_text');
  assert.equal(row.anchor_kind, 'job');
  assert.equal(row.anchor_status, 'ruled');
  for (const k of ['rank', 'score', 'match', 'contribution']) assert.equal(has(row, k), false, 'row holds ' + k);
  for (const kind of ['name', 'job', 'description']) {
    for (const status of ['ruled', 'draft']) {
      const r = (await compose(anchorPayload([leadRow('Fixture Tag', { anchor_kind: kind, anchor_status: status, rank: 2, score: 1 })]))).grounding.rows[0];
      assert.equal(r.anchor_kind, kind);
      assert.equal(r.anchor_status, status);
    }
  }
});

test('T1b (JOBK-14): an off-enum anchor_kind or anchor_status is dropped; a missing fulltext adds nothing', async () => {
  const off = await compose(anchorPayload([leadRow('Fixture Tag Off', { anchor_kind: 'other', anchor_status: 'final', rank: 1, score: 2 })]));
  const r = off.grounding.rows[0];
  assert.equal(has(r, 'anchor_kind'), false);
  assert.equal(has(r, 'anchor_status'), false);
  const half = (await compose(anchorPayload([leadRow('Fixture Tag Half', { anchor_kind: 'name', anchor_status: 'Ruled' })]))).grounding.rows[0];
  assert.equal(half.anchor_kind, 'name');
  assert.equal(has(half, 'anchor_status'), false);
  for (const ft of [null, undefined, 'job', [{ anchor_kind: 'job' }], { anchor_kind: 7, anchor_status: true }]) {
    const x = (await compose(anchorPayload([leadRow('Fixture Tag None', ft)]))).grounding.rows[0];
    assert.equal(has(x, 'anchor_kind'), false, 'fulltext ' + JSON.stringify(ft));
    assert.equal(has(x, 'anchor_status'), false, 'fulltext ' + JSON.stringify(ft));
  }
});

test('T1c: a vector meaning row and a named row gain no anchor field', async () => {
  const hybrid = await compose(F.hybridPayload(F.confidentRows()));
  for (const r of hybrid.grounding.rows) {
    assert.equal(has(r, 'anchor_kind'), false, r.name);
    assert.equal(has(r, 'anchor_status'), false, r.name);
  }
  const named = await compose(F.namedPayload());
  assert.equal(has(named.grounding.rows[0], 'anchor_kind'), false);
});

// Codex review 412-02 round 1, M2: a recipe tag lead is a tag lead too (JOBK-14 has no framework-only exception).
test('T1d (JOBK-14): a recipe tag lead carries anchor_kind and anchor_status in their enums', async () => {
  const row = F.recipeRow('Fixture Recipe Tag', 'recipe-fx-1', { fRank: 1, fScore: 2 });
  row.matched_via = 'anchor_text';
  row.match = { fulltext: { anchor_kind: 'job', anchor_status: 'draft', rank: 1, score: 2 } };
  const r = (await compose(anchorPayload([row], { fulltext: 1 }))).grounding.rows[0];
  assert.equal(r.kind, 'recipe');
  assert.equal(r.anchor_kind, 'job');
  assert.equal(r.anchor_status, 'draft');
  for (const k of ['rank', 'score', 'match']) assert.equal(has(r, k), false, 'recipe row holds ' + k);
  const off = F.recipeRow('Fixture Recipe Off', 'recipe-fx-2', { fRank: 1, fScore: 2 });
  off.matched_via = 'anchor_text';
  off.match = { fulltext: { anchor_kind: 'other', anchor_status: 'final' } };
  const o = (await compose(anchorPayload([off]))).grounding.rows[0];
  assert.equal(has(o, 'anchor_kind'), false);
  assert.equal(has(o, 'anchor_status'), false);
  const vec = (await compose(F.hybridPayload([F.recipeRow('Fixture Recipe Vec', 'recipe-fx-3', { vRank: 1, vScore: 0.9, fRank: 1, fScore: 2 })]))).grounding.rows[0];
  assert.equal(has(vec, 'anchor_kind'), false, 'a vector recipe lead gained an anchor field');
});

// ---- T2 -------------------------------------------------------------------------------------------------------

test('T2 (JOBK-15): a tag hit and a named row with zero leads have no tag_miss key', async () => {
  const hit = await compose(anchorPayload([leadRow('Fixture Tag Hit', { anchor_kind: 'job', anchor_status: 'ruled', rank: 1, score: 3 })], { fulltext: 1 }));
  assert.equal(has(hit.grounding.meaning, 'tag_miss'), false);
  const named = await compose(anchorPayload([F.NAME_ROW_EXACT], { fulltext: 0 }));
  assert.deepEqual(named.grounding.meaning, { search_mode: 'anchor_fulltext' });
});

test('T2b (JOBK-15): anchor_fulltext with no named row, no lead and candidates.fulltext 0 or absent is a tag miss', async () => {
  for (const cand of [{ fulltext: 0 }, undefined, {}, 0]) {
    const out = await compose(anchorPayload([F.CHUNK_A], cand));
    assert.deepEqual(out.grounding.meaning, { search_mode: 'anchor_fulltext', pick: null, tag_miss: true }, 'candidates ' + JSON.stringify(cand));
    assert.equal(JSON.stringify(out.grounding).includes('candidates'), false, 'candidates reached grounding');
    assert.equal(has(out, 'candidates'), false, 'candidates reached the envelope');
  }
  const none = await compose(anchorPayload([], { fulltext: 0 }));
  assert.equal(none.grounding.meaning.tag_miss, true);
  // Theo counted fulltext candidates but no lead survived: not a miss.
  const counted = await compose(anchorPayload([F.CHUNK_A], { fulltext: 4 }));
  assert.equal(has(counted.grounding.meaning, 'tag_miss'), false);
  assert.equal(JSON.stringify(counted.grounding).includes('candidates'), false);
});

test('T2c (JOBK-15): lexical with anchor_unavailable is a tag miss with its reason; an unknown reason maps to other', async () => {
  for (const reason of ['anchor_index_missing', 'anchor_query_failed', 'anchor_read_timeout']) {
    const out = await compose(Object.assign(F.chunkPayload(), { anchor_unavailable: { reason } }));
    assert.deepEqual(out.grounding.meaning, { search_mode: 'lexical', tag_miss: true, tag_miss_reason: reason });
    assert.equal(has(out, 'anchor_unavailable'), false);
  }
  for (const reason of ['something_new', '', 7, null, undefined]) {
    const out = await compose(Object.assign(F.chunkPayload(), { anchor_unavailable: { reason } }));
    assert.deepEqual(out.grounding.meaning, { search_mode: 'lexical', tag_miss: true, tag_miss_reason: 'other' }, 'reason ' + JSON.stringify(reason));
  }
  // Both fallbacks at once: the anchor miss still shows.
  const both = await compose(Object.assign(F.fallbackPayload(F.chunkPayload(), 'encoder_failed'), { anchor_unavailable: { reason: 'anchor_query_failed' } }));
  assert.deepEqual(both.grounding.meaning, { search_mode: 'lexical', tag_miss: true, tag_miss_reason: 'anchor_query_failed' });
});

test('T2d (JOBK-15, 411 byte identity): lexical with only vector_unavailable stays exactly {search_mode: lexical}', async () => {
  for (const reason of F.REASONS) {
    const out = await compose(F.fallbackPayload(F.chunkPayload(), reason));
    assert.deepEqual(out.grounding.meaning, { search_mode: 'lexical' });
    assert.equal(JSON.stringify(out.grounding.meaning), '{"search_mode":"lexical"}');
  }
  const plain = await compose(F.chunkPayload());
  assert.equal(has(plain.grounding, 'meaning'), false, 'a plain lexical answer gained a meaning block');
});

test('T2e: a hybrid answer never carries tag_miss', async () => {
  const empty = await compose(F.hybridPayload([F.CHUNK_A]));
  assert.equal(has(empty.grounding.meaning, 'tag_miss'), false);
  const full = await compose(F.hybridPayload(F.confidentRows()));
  assert.equal(has(full.grounding.meaning, 'tag_miss'), false);
});

// Codex review 412-02 round 1, M3: a hit is a hit even when its name fails the projection cap; never a false miss.
test('T2f (JOBK-15): a named row or a lead whose name is over the cap is still a hit, not a tag miss', async () => {
  const longNamed = Object.assign({}, F.NAME_ROW_EXACT, { name: 'N'.repeat(129) });
  const a = await compose(anchorPayload([longNamed], { fulltext: 0 }));
  assert.equal(has(a.grounding.meaning, 'tag_miss'), false, 'oversized named row gave tag_miss');
  const longLead = leadRow('L'.repeat(129), { anchor_kind: 'job', anchor_status: 'ruled', rank: 1, score: 1 });
  const b = await compose(anchorPayload([longLead], { fulltext: 0 }));
  assert.equal(has(b.grounding.meaning, 'tag_miss'), false, 'oversized lead gave tag_miss');
});

// Codex review 412-02 round 2, m1: an anchor_text row of an unsupported kind is no lead, so it never hides a miss.
test('T2g (JOBK-15): an anchor_text row of another kind does not suppress the tag miss', async () => {
  const odd = { kind: 'chunk', name: 'Fixture Odd', matched_via: 'anchor_text', match: { fulltext: { rank: 1, score: 1 } } };
  const out = await compose(anchorPayload([odd], { fulltext: 0 }));
  assert.equal(out.grounding.meaning.tag_miss, true);
});
