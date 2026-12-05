'use strict';
/*
 * tests/test-q24-structure-null-statement.cjs
 *
 * QA NOGA-02 Q-24 (NOGA-03 QA-55, QA-61): the Eureka graph and structure tools
 * returned z values (for example 4.213) with no stated null, on a 24 node,
 * 32 link graph wired by filing in one session. The researcher could not
 * interpret them, and the top pair was circular (linked by the act of filing).
 *
 * Need: node and link counts first, the null stated for each tool, and a
 * warning when the links in the selection were all made in one sitting.
 */

const assert = require('node:assert/strict');
const { TOOLS, runDiscoverySignal } = require('../lib/mcp/tools/eureka-graph-discovery-signals.cjs');
const { analyze } = require('../lib/mcp/tools/eureka-graph-analyze.cjs');
const { textSummary } = require('../lib/mcp/eureka-tool-contract.cjs');

function snapshotWith(nodeCount, edgeDates) {
  const nodes = [];
  for (let i = 0; i < nodeCount; i += 1) nodes.push({ id: 'n' + i });
  const edges = edgeDates.map((d, i) => ({ s: 'n' + (i % nodeCount), t: 'n' + ((i + 1) % nodeCount), type: 'INFORMS',
    ...(d ? { attrs: { created_at: d } } : {}) }));
  return { nodes, edges, meta: { complete: true, omissions: {} } };
}

function hostFor(snapshot) {
  return { ok: true, scope_id: 'room-test', snapshot_id: 'snapshot-test',
    room_binding: { room_id: 'room-test', source: 'session', registry_fallback: false }, snapshot };
}

const engineOk = async (capabilityId) => ({ ok: true, result: { capability_id: capabilityId, scope_id: 'room-test', snapshot_id: 'snapshot-test', summary: { z: 4.213 } } });

// 24 nodes, 32 links, all made within two hours of one afternoon (one filing session).
const oneSitting = [];
for (let i = 0; i < 32; i += 1) oneSitting.push(new Date(Date.UTC(2026, 11, 3, 14, i * 3)).toISOString());
// Links spread over five weeks.
const spread = [];
for (let i = 0; i < 32; i += 1) spread.push(new Date(Date.UTC(2026, 10, 1 + i)).toISOString());

async function main() {
  let checks = 0;
  for (const spec of TOOLS) {
    const r = await runDiscoverySignal(spec, { node_ids: ['n0'] }, {}, {}, { project: () => hostFor(snapshotWith(24, oneSitting)), callEurekaWorkflow: engineOk });
    assert.equal(r.ok, true, spec.capability_id);
    const keys = Object.keys(r);
    assert.ok(keys.indexOf('graph_size') > -1 && keys.indexOf('graph_size') < keys.indexOf('analysis'), spec.capability_id + ': counts come before the analysis');
    assert.deepEqual(r.graph_size, { nodes: 24, links: 32 }, spec.capability_id + ': node and link counts');
    const sr = r.structure_reading;
    assert.ok(sr && typeof sr.null_model === 'string' && sr.null_model.length > 20, spec.capability_id + ': null stated');
    assert.equal(sr.same_session.warning, true, spec.capability_id + ': one-sitting warning');
    assert.match(sr.same_session.text, /one sitting|one session/i);
    assert.equal(sr.same_session.dated_links, 32);
    // The text summary the model reads carries the counts and the null too.
    const ts = textSummary(r, 100);
    const tsKeys = Object.keys(ts);
    assert.ok(tsKeys.indexOf('graph_size') > -1 && tsKeys.indexOf('graph_size') <= 2, spec.capability_id + ': counts first in the text summary');
    assert.ok(ts.structure_reading && ts.structure_reading.null_model, spec.capability_id + ': null in the text summary');
    checks += 1;
  }

  // Per-tool null wording names the real comparison.
  const byCap = {};
  for (const spec of TOOLS) {
    const r = await runDiscoverySignal(spec, { node_ids: ['n0'], rounds: 5, shuffles: 12 }, {}, {}, { project: () => hostFor(snapshotWith(24, spread)), callEurekaWorkflow: engineOk });
    byCap[spec.capability_id] = r.structure_reading;
  }
  assert.match(byCap['graph.find_network_holes'].null_model, /rewired/i);
  assert.match(byCap['graph.find_network_holes'].null_model, /\b5\b/);
  assert.match(byCap['graph.assess_edge_atypicality'].null_model, /rewired/i);
  assert.match(byCap['graph.assess_edge_atypicality'].null_model, /\b12\b/);
  assert.match(byCap['graph.find_structural_gaps'].null_model, /random/i);
  assert.match(byCap['graph.find_bridge_pairs'].null_model, /no null/i);
  assert.match(byCap['graph.find_semantic_gaps'].null_model, /no null/i);
  for (const cap of Object.keys(byCap)) assert.equal(byCap[cap].same_session.warning, false, cap + ': spread links give no warning');

  // Undated links: the tool says it cannot tell, and does not claim a spread.
  const undated = await runDiscoverySignal(TOOLS[0], { node_ids: ['n0'] }, {}, {}, { project: () => hostFor(snapshotWith(5, [null, null, null])), callEurekaWorkflow: engineOk });
  assert.equal(undated.structure_reading.same_session.warning, false);
  assert.equal(undated.structure_reading.same_session.undated_links, 3);
  assert.match(undated.structure_reading.same_session.text, /no date|cannot tell/i);

  // A refusal carries no reading (no analysis ran).
  const refused = await runDiscoverySignal(TOOLS[0], { node_ids: ['n0'] }, {}, {}, { project: () => ({ ok: false, reason: 'no_bound_room' }) });
  assert.equal(refused.structure_reading, undefined);

  // analyze and propose (graph.explore_local_relationships, graph.propose_relationships).
  for (const cap of ['graph.explore_local_relationships', 'graph.propose_relationships']) {
    const r = await analyze({ node_ids: ['n0'], null_rounds: 6 }, {}, {}, {
      capabilityId: cap,
      project: () => hostFor(snapshotWith(24, oneSitting)),
      callEureka: async () => ({ ok: true, result: { capability_id: cap, scope_id: 'room-test', snapshot_id: 'snapshot-test' } }),
    });
    assert.equal(r.ok, true, cap);
    assert.deepEqual(r.graph_size, { nodes: 24, links: 32 });
    assert.match(r.structure_reading.null_model, /rewired/i);
    assert.match(r.structure_reading.null_model, /\b6\b/);
    assert.equal(r.structure_reading.same_session.warning, true);
    checks += 1;
  }
  console.log('PASS q24 (' + checks + ' tools state counts, the null and the one-sitting warning)');
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
