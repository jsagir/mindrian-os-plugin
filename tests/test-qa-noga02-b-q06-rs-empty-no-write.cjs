#!/usr/bin/env node
'use strict';
/*
 * QA noga02 Lane B, Q-06: scripts/rs-discovery-engine.cjs wrote 3 'no_thesis'
 * placeholder nodes when domain analysis found no primary domain.
 *
 * Root cause (two parts):
 *   1. The Output Layer always wrote. With zero breakthroughs it built a stub
 *      envelope (doc_concept 'no_results', thesis 'no_thesis') and handed it to
 *      the writer, which minted a query-concept node, a doc-concept node and a
 *      discovery node: 3 placeholder rows in room.db for an empty result.
 *   2. flattenQueryMatrix read the four buckets at the top level, but
 *      rs-query-matrix returns them under `categories`, so even a good domain
 *      analysis issued zero queries. "No query issued", "blocked" and "nothing
 *      found" all looked the same.
 *
 * Legs:
 *   E1 no primary domain: nothing written to room.db, written.skipped true,
 *      search_state.state 'no_query_issued'.
 *   E2 queries issued, a fetcher reports a network error, zero documents:
 *      state 'blocked', nothing written.
 *   E3 queries issued, every source answers empty: state 'no_results', nothing written.
 *   E4 a pair with no direction (no thesis): the placeholder thesis is not written.
 *   E5 a real thesis is still written (regression fence).
 *   E6 flattenQueryMatrix reads the real `categories` shape.
 *   E7 the rs-fetch transcript names the state and says nothing was written.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const engine = require(path.join(ROOT, 'scripts', 'rs-discovery-engine.cjs'));
const rsFetch = require(path.join(ROOT, 'scripts', 'rs-fetch-command.cjs'));

const TMP = [];
function mkTmp(tag) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-q06-' + tag + '-')); TMP.push(d); return d; }

function rsNodeCount(roomDir) {
  const dbPath = path.join(roomDir, '.mindrian', 'room.db');
  if (!fs.existsSync(dbPath)) return 0;
  const db = new DatabaseSync(dbPath, { readOnly: true });
  try {
    return db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE source_path = 'system:rs-sqlite-mirror'").get().n;
  } catch (_e) {
    return 0;
  } finally { db.close(); }
}

// Mocks for every network phase. The writer is REAL unless a leg says otherwise.
function mocks(o) {
  const opt = o || {};
  const m = {
    chainFeeder: {
      lookupUpstream: async () => ({ state: 'ready' }),
      emitChainMetadata: () => ({ recommended_verb: 'Run Methodology', spawn_skill: null }),
    },
    domainAnalyzer: { analyzeDomain: async () => opt.domain || ({ primary_domain: null, concepts: [], terminology: [], methods: [], breakthroughs: [], boundary_flag: true, adjacent_domains: [] }) },
    fetchCorpus: async () => (opt.papers || []),
    researchCache: { getCached: () => null, putCached: () => true },
    fetcherPatents: { fetchPatents: async () => ({ tier: 'paid', source: 'patents', results: [], patents: [], telemetry: opt.patentTelemetry || [{ source: 'patents', status: 'empty' }] }) },
    fetcherIndustry: { fetchIndustry: async () => ({ tier: 'cache', results: [], signals: [], telemetry: [{ source: 'cache', status: 'empty', tier: 'cache' }] }) },
    fetcherExperts: { mapExperts: () => [] },
    expertMapper: { mapAuthorsToAura: async () => [] },
    mindMap: { renderMindMap: async () => ({ nodes: [], edges: [] }) },
    neo4jWriter: { writeDiscovery: async () => { throw new Error('tier0 forced'); } },
  };
  if (opt.preprocessed) {
    m.preprocessor = { preprocess: () => opt.preprocessed };
    m.differentialScorer = { score: async () => ({ novelty_score: 0.7 }) };
    m.innovationClassifier = { classify: (p) => ({ query_concept: 'anode coating', doc_concept: 'spectroscopy', classification: opt.classification || 'structural_transfer', bridge_concept: 'interface layer' }) };
    m.breakthroughScorer = { scoreBreakthrough: (c) => Object.assign({}, c, { breakthrough: { score: 0.5 } }) };
    m.commercialAssessor = { assess: () => ({ score: 0.5 }) };
  }
  return m;
}

const GOOD_DOMAIN = { primary_domain: 'battery chemistry', adjacent_domains: ['materials'], concepts: ['anode'], terminology: ['lithium'], methods: ['spectroscopy'], breakthroughs: ['solid state'], boundary_flag: false };

const results = [];
async function leg(name, fn) {
  let res;
  try { res = await fn(); } catch (e) { res = 'threw ' + ((e && e.stack) || e); }
  results.push([name, res === true, res]);
}

(async function main() {
  await leg('E1 no primary domain: no write, state no_query_issued', async function () {
    const room = mkTmp('e1');
    const b = await engine.runDiscovery('quantum brain imaging', { tier: 'tier0', room_dir: room, _test_mocks: mocks() });
    if (rsNodeCount(room) !== 0) return 'placeholder nodes written: ' + rsNodeCount(room);
    if (!b.output.written || b.output.written.skipped !== true) return 'written not skipped ' + JSON.stringify(b.output.written);
    if (!b.search_state || b.search_state.state !== 'no_query_issued') return 'search_state ' + JSON.stringify(b.search_state);
    if (b.search_state.queries_issued !== 0) return 'queries_issued ' + b.search_state.queries_issued;
    return true;
  });

  await leg('E2 a network error with zero documents is blocked, not empty', async function () {
    const room = mkTmp('e2');
    const b = await engine.runDiscovery('battery chemistry', { tier: 'tier0', room_dir: room, _test_mocks: mocks({ domain: GOOD_DOMAIN, patentTelemetry: [{ source: 'patents', status: 'network_error' }] }) });
    if (rsNodeCount(room) !== 0) return 'nodes written: ' + rsNodeCount(room);
    if (!b.search_state || b.search_state.state !== 'blocked') return 'search_state ' + JSON.stringify(b.search_state);
    if (!(b.search_state.queries_issued > 0)) return 'no queries were issued: ' + b.search_state.queries_issued;
    if (b.search_state.blocked_sources.indexOf('patents') === -1) return 'blocked source not named ' + JSON.stringify(b.search_state.blocked_sources);
    return true;
  });

  await leg('E3 every source empty is no_results', async function () {
    const room = mkTmp('e3');
    const b = await engine.runDiscovery('battery chemistry', { tier: 'tier0', room_dir: room, _test_mocks: mocks({ domain: GOOD_DOMAIN }) });
    if (rsNodeCount(room) !== 0) return 'nodes written: ' + rsNodeCount(room);
    if (!b.search_state || b.search_state.state !== 'no_results') return 'search_state ' + JSON.stringify(b.search_state);
    return true;
  });

  await leg('E4 a pair with no thesis is not written', async function () {
    const room = mkTmp('e4');
    const b = await engine.runDiscovery('battery chemistry', { tier: 'tier0', room_dir: room, _test_mocks: mocks({ domain: GOOD_DOMAIN, papers: [{ id: 'p1', title: 't', abstract: 'a' }], preprocessed: [{ id: 'p1', methods: ['spectroscopy'], concepts: ['anode coating'] }], classification: 'none' }) });
    if (rsNodeCount(room) !== 0) return 'placeholder thesis written: ' + rsNodeCount(room);
    if (!b.output.written || b.output.written.skipped !== true || b.output.written.reason !== 'no_thesis') return 'written ' + JSON.stringify(b.output.written);
    return true;
  });

  await leg('E5 a real thesis is still written', async function () {
    const room = mkTmp('e5');
    const b = await engine.runDiscovery('battery chemistry', { tier: 'tier0', room_dir: room, _test_mocks: mocks({ domain: GOOD_DOMAIN, papers: [{ id: 'p1', title: 't', abstract: 'a' }], preprocessed: [{ id: 'p1', methods: ['spectroscopy'], concepts: ['anode coating'] }] }) });
    if (b.output.written && b.output.written.skipped) return 'skipped a real thesis ' + JSON.stringify(b.output.written);
    if (rsNodeCount(room) === 0) return 'no node written for a real thesis';
    if (b.search_state.state !== 'ok') return 'state ' + b.search_state.state;
    return true;
  });

  await leg('E6 flattenQueryMatrix reads the categories shape', async function () {
    const qm = require(path.join(ROOT, 'lib/core/rs-query-matrix.cjs')).generateQueryMatrix(GOOD_DOMAIN);
    const flat = engine._test.flattenQueryMatrix(qm);
    if (flat.length !== 60) return 'flat length ' + flat.length;
    const legacy = engine._test.flattenQueryMatrix({ a_intersect_b: ['q1'], adjacent: ['q2'] });
    if (legacy.length !== 2) return 'legacy flat shape broke: ' + legacy.length;
    return true;
  });

  await leg('E7 the transcript names the state and says nothing was written', async function () {
    const room = mkTmp('e7');
    const b = await engine.runDiscovery('quantum brain imaging', { tier: 'tier0', room_dir: room, _test_mocks: mocks() });
    let out = '';
    const orig = process.stdout.write.bind(process.stdout);
    process.stdout.write = function (s) { out += String(s); return true; };
    try { rsFetch.renderTranscript(b); } finally { process.stdout.write = orig; }
    if (!/No search was issued/.test(out)) return 'no-query line missing: ' + out.slice(0, 600);
    if (!/Nothing was written/.test(out)) return 'no-write line missing';
    if (/[\u2013\u2014]/.test(out)) return 'dash character in transcript';
    return true;
  });

  for (const d of TMP) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_e) { /* best effort */ } }
  let failed = 0;
  for (const [name, ok, res] of results) {
    process.stdout.write((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' :: ' + String(res).slice(0, 800)) + '\n');
    if (!ok) failed += 1;
  }
  process.stdout.write('\nqa-noga02 Q-06 rs empty no write: ' + (results.length - failed) + '/' + results.length + ' passed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
