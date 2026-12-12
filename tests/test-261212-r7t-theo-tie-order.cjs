#!/usr/bin/env node
'use strict';

/**
 * tests/test-261212-r7t-theo-tie-order.cjs
 *
 * Quick 261212-r7t (owner ruling 2026-12-12, release 2.0.0-beta.102).
 *
 * WHY THIS TEST EXISTS. Theo's recommend_chain orders steps by edge rank, then
 * stored PageRank, then live degree, then name (Theo
 * src/mcp/content/recommend-chain.ts, RECOMMEND_CHAIN_RANKING). The plugin
 * does not receive the PageRank. Before this fix, _composeTheoAsk sorted equal
 * ranks by degree descending, so the plugin overrode Theo's order whenever two
 * or more steps shared a rank. Live example (Theo order): MECE (rank 1,
 * degree 105), The Pyramid Principle (rank 1, degree 101), Root Cause
 * Analysis (rank 1, degree 154); the plugin moved Root Cause Analysis to
 * position 1.
 *
 * The rule pinned here:
 *   - ranked steps with equal rank keep the chain index (Theo's order);
 *   - unranked steps sort last, by degree descending, then chain index;
 *   - confidence is non-increasing along the output order, and the earlier
 *     step in Theo's order never shows a lower confidence than a later one.
 *
 * Offline: recommendChain and query are stubs. No network call to Theo.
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

function askPayload() {
  return {
    answer_mode: 'structured_rows',
    rows: [{ chapterId: 'ch03', section: 'FRAMEWORK', score: 2.1, snippet: 'row one' }],
    search_mode: 'lexical',
    query_terms: ['which', 'framework'],
  };
}

async function compose(chain) {
  const brainClient = freshBrainClient('test-key-261212-r7t');
  return brainClient._test._composeTheoAsk(askPayload(), 'which framework', {
    recommendChain: async () => ({ chain: chain, coverage: { matched: 1, total: 4, status: 'partial' } }),
    query: async () => ({ records: [] }),
  }, { rung: 'IllDefined' });
}

function assertNonIncreasing(confidences) {
  for (let i = 1; i < confidences.length; i++) {
    assert.ok(confidences[i] <= confidences[i - 1],
      'confidence must be non-increasing along the output order: ' + JSON.stringify(confidences));
  }
}

test('R7T-1: the live three-row example keeps Theo order MECE, The Pyramid Principle, Root Cause Analysis', async () => {
  const composed = await compose([
    { step: 1, rank: 1, framework: 'MECE', degree: 105 },
    { step: 2, rank: 1, framework: 'The Pyramid Principle', degree: 101 },
    { step: 3, rank: 1, framework: 'Root Cause Analysis', degree: 154 },
  ]);
  const options = composed.next_gate.options;
  assert.deepEqual(options.map((o) => o.framework), ['MECE', 'The Pyramid Principle', 'Root Cause Analysis']);
  assert.deepEqual(options.map((o) => o.theo_rank), [1, 1, 1]);
  assert.equal(composed.directive.guided.framework, 'MECE');
  const c = options.map((o) => o.confidence);
  assertNonIncreasing(c);
  assert.equal(c[0], 0.9, 'the first step in Theo order reads the top value');
  for (const v of c) assert.ok(v >= 0.86 && v <= 0.9, 'a rank-1 tie stays inside 0.04 of the primary');
});

test('R7T-2: a tie group after a rank-1 step keeps chain order; unranked steps sort last by degree', async () => {
  const composed = await compose([
    { rank: 1, framework: 'Alpha', degree: 50 },
    { rank: 2, framework: 'Beta Low', degree: 100 },
    { framework: 'Unranked Small', degree: 10 },
    { rank: 2, framework: 'Beta High', degree: 400 },
    { framework: 'Unranked Big', degree: 900 },
    { rank: 2, framework: 'Beta Mid', degree: 200 },
  ]);
  const options = composed.next_gate.options;
  assert.deepEqual(options.map((o) => o.framework),
    ['Alpha', 'Beta Low', 'Beta High', 'Beta Mid', 'Unranked Big', 'Unranked Small']);
  const c = options.map((o) => o.confidence);
  assertNonIncreasing(c);
  assert.equal(c[0], 0.9);
  assert.equal(c[1], 0.8, 'the first step of the rank-2 group keeps the rank-2 primary');
  assert.ok(c[1] - c[3] <= 0.04 + 1e-9, 'the tie-break is at most 0.04');
  assert.equal(c[4], 0.5);
  assert.equal(c[5], 0.5);
});
