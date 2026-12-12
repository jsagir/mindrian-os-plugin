#!/usr/bin/env node
'use strict';

/**
 * tests/test-261212-u5k-utility-command-filter.cjs
 *
 * Quick 261212-u5k (owner ruling 2026-12-12, "Filter now, tags next",
 * release 2.0.0-beta.103).
 *
 * WHY THIS TEST EXISTS. When Theo recommends a framework, _composeTheoAsk
 * reads which /mos: commands run it over the Theo edge
 * (c:MindrianCommand)-[:USES_FRAMEWORK]->(f). Theo's graph holds stray edges
 * from its connector-metadata import, for example
 * /mos:dial-memory-refresh -USES_FRAMEWORK-> Reverse Salient Analysis. Before
 * this fix the plugin offered that housekeeping command as a way to run the
 * method. The same edge feeds Theo's commands_for_problem_type, which
 * lib/core/feyminto/theo-ask.cjs reads.
 *
 * The rule pinned here: a command returned for a framework is kept only when
 * the plugin's own command registry (data/command-registry.json) gives it the
 * kind `methodology`. A utility, meta or mechanical command is dropped. A
 * command the registry does not know (graph-only) is dropped. A framework
 * whose commands are all dropped stays an option with commands [].
 *
 * Offline: recommendChain, query and callTool are stubs. No network call to Theo.
 */

const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');

const ROOT = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(ROOT, 'lib', 'core', 'brain-client.cjs');
const THEO_ASK_PATH = path.join(ROOT, 'lib', 'core', 'feyminto', 'theo-ask.cjs');
const RESOLVER_PATH = path.join(ROOT, 'lib', 'workflow', 'command-resolver.cjs');
const REGISTRY = require(path.join(ROOT, 'data', 'command-registry.json'));

function kindOf(cmd) {
  const row = REGISTRY.commands.find((c) => c.command === cmd);
  return row ? row.kind : null;
}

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

async function compose(chain, records) {
  const brainClient = freshBrainClient('test-key-261212-u5k');
  let queryCalls = 0;
  const composed = await brainClient._test._composeTheoAsk(askPayload(), 'which framework', {
    recommendChain: async () => ({ chain: chain, coverage: { matched: 1, total: 4, status: 'partial' } }),
    query: async () => { queryCalls += 1; return { records: records }; },
  }, { rung: 'IllDefined' });
  return { composed, queryCalls };
}

test('U5K-0: the fixture commands carry the registry kinds this test relies on', () => {
  assert.equal(kindOf('/mos:rs-fetch'), 'methodology');
  assert.equal(kindOf('/mos:dial-memory-refresh'), 'utility');
  assert.equal(kindOf('/mos:auto-explore'), 'utility');
  assert.equal(kindOf('/mos:explore-domains'), 'methodology');
  assert.equal(kindOf('/mos:act'), 'meta');
  assert.equal(kindOf('/mos:deck'), 'mechanical');
  assert.equal(kindOf('/mos:pws-brain'), null, '/mos:pws-brain is graph-only (the plugin does not ship it)');
});

test('U5K-1: a utility command is dropped from a framework, a methodology command stays', async () => {
  const { composed, queryCalls } = await compose(
    [{ step: 1, rank: 1, framework: 'Reverse Salient Analysis', degree: 40 }],
    [{ framework: 'Reverse Salient Analysis', commands: ['/mos:rs-fetch', '/mos:dial-memory-refresh'] }]
  );
  assert.equal(queryCalls, 1, 'exactly one command read, as before');
  const opt = composed.next_gate.options[0];
  assert.equal(opt.framework, 'Reverse Salient Analysis');
  assert.ok(opt.commands.includes('rs-fetch'), 'the methodology command stays: ' + JSON.stringify(opt.commands));
  assert.ok(!opt.commands.includes('dial-memory-refresh'), 'the utility command is dropped: ' + JSON.stringify(opt.commands));
  assert.deepEqual(opt.commands, ['rs-fetch']);
  assert.equal(opt.has_command, true);
});

test('U5K-2: a graph-only command (not in the registry) is dropped', async () => {
  const { composed } = await compose(
    [{ step: 1, rank: 1, framework: 'Reverse Salient Analysis', degree: 40 }],
    [{ framework: 'Reverse Salient Analysis', commands: ['/mos:pws-brain', '/mos:rs-fetch', '/mos:mva-option', '/mos:query'] }]
  );
  const opt = composed.next_gate.options[0];
  assert.ok(!opt.commands.includes('pws-brain'), 'graph-only /mos:pws-brain is dropped: ' + JSON.stringify(opt.commands));
  assert.deepEqual(opt.commands, ['rs-fetch']);
});

test('U5K-3: a framework whose only command is filtered out stays an option with commands []', async () => {
  const { composed } = await compose(
    [
      { step: 1, rank: 1, framework: 'Reverse Salient Analysis', degree: 40 },
      { step: 2, rank: 2, framework: 'Domain Selection', degree: 30 },
    ],
    [
      { framework: 'Reverse Salient Analysis', commands: ['/mos:dial-memory-refresh'] },
      { framework: 'Domain Selection', commands: ['/mos:auto-explore', '/mos:act', '/mos:deck'] },
    ]
  );
  const options = composed.next_gate.options;
  assert.deepEqual(options.map((o) => o.framework), ['Reverse Salient Analysis', 'Domain Selection'],
    'both frameworks still appear, in Theo order');
  assert.deepEqual(options[0].commands, []);
  assert.equal(options[0].has_command, false);
  assert.deepEqual(options[1].commands, [], 'utility, meta and mechanical commands are all dropped');
  assert.equal(options[1].has_command, false);
  assert.equal(composed.directive.guided.framework, 'Reverse Salient Analysis', 'the primary framework does not move');
});

test('U5K-4: the shared filter lives on the one registry door (command-resolver)', () => {
  delete require.cache[RESOLVER_PATH];
  const resolver = require(RESOLVER_PATH);
  assert.equal(typeof resolver.filterMethodCommands, 'function');
  assert.equal(typeof resolver.isMethodCommand, 'function');
  assert.deepEqual(Array.from(resolver.METHOD_KINDS), ['methodology']);
  assert.deepEqual(
    resolver.filterMethodCommands(['/mos:rs-fetch', 'dial-memory-refresh', '/mos:pws-brain', 'jtbd', '/mos:deck', '/mos:act', 7, null]),
    ['/mos:rs-fetch', 'jtbd'],
    'keeps input form and order; drops utility, mechanical, meta, unknown and non-strings'
  );
  assert.equal(resolver.isMethodCommand('/mos:auto-explore'), false);
  assert.equal(resolver.isMethodCommand('rs-fetch'), true);
});

test('U5K-5: theo-ask keeps only method-running commands from commands_for_problem_type and neighborhoods', async () => {
  delete require.cache[THEO_ASK_PATH];
  const ask = require(THEO_ASK_PATH);
  const callTool = async (tool) => {
    if (tool === 'find_frameworks_for_problem_type') return { rows: [{ problemType: 'IllDefined', chapters: [], matched: 0, total: 9 }] };
    if (tool === 'commands_for_problem_type') {
      return {
        rows: [
          { command: '/mos:rs-fetch', jtbd: 'j', framework: 'Reverse Salient Analysis' },
          { command: '/mos:dial-memory-refresh', jtbd: 'j', framework: 'Reverse Salient Analysis' },
          { command: '/mos:pws-brain', jtbd: 'j', framework: 'Reverse Salient Analysis' },
        ],
      };
    }
    if (tool === 'recommend_chain') return { chain: [{ step: 1, framework: 'Reverse Salient Analysis' }] };
    if (tool === 'framework_neighborhood') {
      return { name: 'Reverse Salient Analysis', chapters: [], brainRecords: [], commands: ['/mos:rs-fetch', '/mos:dial-memory-refresh'] };
    }
    return null;
  };
  const r = await ask.askTheoForNest(
    { problem_type: 'IllDefined', frameworks: ['Reverse Salient Analysis'] },
    { callTool: callTool, now: () => '2026-12-12T00:00:00.000Z', origin: 'https://theo-mcp.onrender.com' }
  );
  assert.equal(r.asked, true);
  assert.deepEqual(r.results.commands.map((c) => c.command), ['/mos:rs-fetch'],
    'utility and graph-only rows are dropped: ' + JSON.stringify(r.results.commands));
  assert.equal(r.rows_returned.commands, 3, 'the row count still says what Theo returned (provenance)');
  assert.deepEqual(r.results.neighborhoods[0].commands, ['/mos:rs-fetch']);
});
