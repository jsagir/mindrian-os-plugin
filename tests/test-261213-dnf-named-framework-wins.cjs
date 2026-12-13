#!/usr/bin/env node
'use strict';

/**
 * Quick 261213-dnf -- a Framework the person names wins directive.guided.framework.
 *
 * Core Theo (257be5f9) returns the named Framework as row 1 of brain_ask
 * ({kind: 'framework', name, tier, matched_via}), longest match first. The
 * envelope still named the chain's rank-1 step. Rules pinned here:
 *
 *  1. A single longest mention row wins guided.framework. The chain's own
 *     choice stays in guided.chain_framework (only when it differs) and in
 *     next_gate.options, so no data is dropped. guided.framework_source says
 *     'named' or 'chain'.
 *  2. No mention row: guided.framework is the chain choice (today), and the directive carries no source key (old-build shape).
 *  3. An ambiguous mention (two different names tie at the longest length):
 *     the chain choice stays, source 'chain'.
 *  4. The catch path and an empty chain also honour a single named mention.
 *
 * Fixtures are invented (framework names and enum values only). node:test, CJS.
 */

const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');

const BRAIN_CLIENT_PATH = path.resolve(__dirname, '..', 'lib', 'core', 'brain-client.cjs');

function freshBrainClient(key) {
  process.env.MINDRIAN_BRAIN_KEY = key;
  delete require.cache[BRAIN_CLIENT_PATH];
  return require(BRAIN_CLIENT_PATH);
}

const CHUNK = { chapterId: 'ch02', section: 'CONCEPT', score: 2.0, snippet: 'chunk' };

function payload(mentions) {
  return { answer_mode: 'structured_rows', rows: mentions.concat([CHUNK]), search_mode: 'lexical' };
}

function chainReply() {
  return {
    problem_type: 'IllDefined',
    chain: [
      { step: 1, rank: 1, framework: 'Four Lenses', degree: 159 },
      { step: 2, rank: 2, framework: 'Jobs to Be Done (JTBD)', degree: 631 },
    ],
  };
}

const DEPS = {
  recommendChain: async () => chainReply(),
  query: async () => ({ records: [] }),
};

const TTA = { kind: 'framework', name: 'Trending to the Absurd', tier: 'owner', matched_via: 'exact' };

test('named mention wins guided.framework; chain choice kept beside it', async () => {
  const bc = freshBrainClient('k-dnf-1');
  const out = await bc._test._composeTheoAsk(payload([TTA]), 'what is trending to the absurd', DEPS, { rung: 'IllDefined' });
  assert.equal(out.directive.guided.framework, 'Trending to the Absurd');
  assert.equal(out.directive.guided.framework_source, 'named');
  assert.equal(out.directive.guided.chain_framework, 'Four Lenses');
  assert.deepEqual(out.next_gate.options.map((o) => o.framework), ['Four Lenses', 'Jobs to Be Done (JTBD)']);
  assert.equal(out.grounding.rows[0].name, 'Trending to the Absurd');
});

test('an alias match also wins (row carries the canonical name)', async () => {
  const bc = freshBrainClient('k-dnf-2');
  const alias = Object.assign({}, TTA, { matched_via: 'alias' });
  const out = await bc._test._composeTheoAsk(payload([alias]), 'how do I run tta', DEPS, { rung: 'IllDefined' });
  assert.equal(out.directive.guided.framework, 'Trending to the Absurd');
  assert.equal(out.directive.guided.framework_source, 'named');
});

test('first row wins by the longest-match order; a shorter second mention is not a tie', async () => {
  const bc = freshBrainClient('k-dnf-3');
  const shorter = { kind: 'framework', name: 'Absurd', tier: 'corpus', matched_via: 'exact' };
  const out = await bc._test._composeTheoAsk(payload([TTA, shorter]), 'trending to the absurd', DEPS, { rung: 'IllDefined' });
  assert.equal(out.directive.guided.framework, 'Trending to the Absurd');
});

test('named mention equal to the chain choice: no chain_framework key', async () => {
  const bc = freshBrainClient('k-dnf-4');
  const fl = { kind: 'framework', name: 'Four Lenses', tier: 'corpus', matched_via: 'exact' };
  const out = await bc._test._composeTheoAsk(payload([fl]), 'four lenses', DEPS, { rung: 'IllDefined' });
  assert.equal(out.directive.guided.framework, 'Four Lenses');
  assert.equal(out.directive.guided.framework_source, 'named');
  assert.equal(Object.prototype.hasOwnProperty.call(out.directive.guided, 'chain_framework'), false);
});

test('no mention row keeps the chain choice (today)', async () => {
  const bc = freshBrainClient('k-dnf-5');
  const out = await bc._test._composeTheoAsk(payload([]), 'how do I find a problem', DEPS, { rung: 'IllDefined' });
  assert.equal(out.directive.guided.framework, 'Four Lenses');
  assert.equal(Object.prototype.hasOwnProperty.call(out.directive.guided, 'framework_source'), false); // chain path stays byte-identical to the old build (407 fixtures)
  assert.equal(Object.prototype.hasOwnProperty.call(out.directive.guided, 'chain_framework'), false);
});

test('ambiguous mention (two names tie at the longest length) keeps the chain choice', async () => {
  const bc = freshBrainClient('k-dnf-6');
  const a = { kind: 'framework', name: 'Alpha Method', tier: 'corpus', matched_via: 'alias' };
  const b = { kind: 'framework', name: 'Gamma Method', tier: 'corpus', matched_via: 'alias' };
  const out = await bc._test._composeTheoAsk(payload([a, b]), 'alpha gamma method', DEPS, { rung: 'IllDefined' });
  assert.equal(out.directive.guided.framework, 'Four Lenses');
  assert.equal(Object.prototype.hasOwnProperty.call(out.directive.guided, 'framework_source'), false); // chain path stays byte-identical to the old build (407 fixtures)
});

test('empty chain and catch path still honour a single named mention', async () => {
  const bc = freshBrainClient('k-dnf-7');
  const empty = await bc._test._composeTheoAsk(payload([TTA]), 'tta', {
    recommendChain: async () => ({ problem_type: 'IllDefined', chain: [] }),
    query: async () => ({ records: [] }),
  }, { rung: 'IllDefined' });
  assert.equal(empty.directive.guided.framework, 'Trending to the Absurd');
  assert.equal(empty.directive.guided.framework_source, 'named');

  // Force the catch path: a chain step whose framework getter throws.
  const bad = { get framework() { throw new Error('boom'); }, rank: 1 };
  const caught = await bc._test._composeTheoAsk(payload([TTA]), 'tta', {
    recommendChain: async () => ({ problem_type: 'IllDefined', chain: [bad] }),
    query: async () => ({ records: [] }),
  }, { rung: 'IllDefined' });
  assert.equal(caught.directive.guided.framework, 'Trending to the Absurd');
  assert.equal(caught.directive.guided.framework_source, 'named');
});
