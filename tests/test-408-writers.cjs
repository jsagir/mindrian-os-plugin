'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 408 plan 01 -- the two writer changes of the Minto opportunity mode.
 * ==========================================================================
 * SECTION A (Task 2, MOM-01, CTO-5, T18): writeOpportunityNode takes an
 *   optional epistemic_type.
 *   W1 'hypothesis' is stored; the node stays proposed at lifecycle candidate.
 *   W2 no epistemic_type stores 'recommendation' (the default is unchanged).
 *   W3 an explicit 'recommendation' stores 'recommendation'.
 *   W4 'conclusion' (allowed by insertNode, not by this writer) refuses
 *      invalid_epistemic_type and writes no row.
 *   W5 a non-string value refuses invalid_epistemic_type and writes no row.
 *
 * SECTION B (Task 3, MOM-02, OR-1, CTO-6, CTO-19, CTO-27, T19, the writer half
 *   of T8 and T9): writeCloseLoop with candidateOnly true.
 *   W6  a mixed payload refuses candidate_only_mixed_payload, per key.
 *   W7  valid items write candidate opportunity nodes (proposed, hypothesis),
 *       no bank .md, no writer-set artifact_id.
 *   W8  DERIVED_FROM and SUPPORTS edges, proposed, scalar properties; an empty
 *       supports list writes the DERIVED_FROM edge only.
 *   W9 to W12 the preflight refuses pyramid_source_missing, room_source_unknown,
 *       candidate_exists and invalid_opportunity, and writes nothing.
 *   W13 an injected SUPPORTS failure makes summary.ok false; a caller that
 *       throws inside withRoomTx rolls every row back.
 *   W14 the default path (bono shape) is unchanged.
 *
 * The writer legs live in this file and not in tests/test-223-close-loop.cjs:
 * an unchanged test-223 file that stays green is the T19 proof that the bono
 * path is unchanged (408-CONTEXT.md section E reason 3).
 *
 * Hermetic: a temp HOME, a temp rooms home, fixture rooms from
 * buildFixtureRoom224. No network, no model download.
 * PASS line + non-zero exit on failure. No em dash and no en dash.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't408w-'));
process.env.HOME = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });

const REPO_ROOT = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO_ROOT, 'lib', 'core', 'navigation.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO_ROOT, 'lib', 'core', 'room-db.cjs'));
const { buildFixtureRoom224 } = require(path.join(REPO_ROOT, 'tests', 'helpers', 'fixture-room-224.cjs'));
const closeLoop = require(path.join(REPO_ROOT, 'lib', 'core', 'close-loop-writer.cjs'));

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; console.log('  ok - ' + name); } else { failed += 1; console.log('  NOT OK - ' + name); }
}

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(TMP, prefix));
}

function selectNode(db, id) {
  return db.prepare('SELECT id, type, properties, review_status FROM nodes WHERE id = ?').get(id);
}

function propsOf(row) {
  try { return JSON.parse((row && row.properties) || '{}'); } catch (_e) { return {}; }
}

function nodeCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM nodes').get().n;
}

function edgeCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM edges').get().n;
}

// ===========================================================================
// SECTION A -- writeOpportunityNode epistemic_type (Task 2).
// ===========================================================================
async function sectionA() {
  console.log('--- Section A: writeOpportunityNode epistemic_type (W1 to W5) ---');
  const fx = await buildFixtureRoom224(mkTmp('a-'), { artifactCount: 3 });
  const db = openRoomDb(fx.roomDir);
  try {
    // W1: hypothesis on request.
    const w1 = navigation.writeOpportunityNode(db, { name: 'W1 candidate', sessionId: 'w1', epistemic_type: 'hypothesis' });
    check('W1a ok true', w1 && w1.ok === true && typeof w1.node_id === 'string');
    const r1 = w1 && w1.node_id ? selectNode(db, w1.node_id) : null;
    const p1 = propsOf(r1);
    check('W1b properties.epistemic_type hypothesis', p1.epistemic_type === 'hypothesis');
    check('W1c review_status proposed', r1 && r1.review_status === 'proposed');
    check('W1d lifecycle candidate', p1.lifecycle === 'candidate');

    // W2: no epistemic_type stores the unchanged default.
    const w2 = navigation.writeOpportunityNode(db, { name: 'W2 candidate', sessionId: 'w2' });
    check('W2a ok true', w2 && w2.ok === true);
    check('W2b default epistemic_type recommendation', propsOf(selectNode(db, w2.node_id)).epistemic_type === 'recommendation');

    // W3: explicit recommendation.
    const w3 = navigation.writeOpportunityNode(db, { name: 'W3 candidate', sessionId: 'w3', epistemic_type: 'recommendation' });
    check('W3a ok true', w3 && w3.ok === true);
    check('W3b explicit recommendation stored', propsOf(selectNode(db, w3.node_id)).epistemic_type === 'recommendation');

    // W4: a type insertNode allows but this writer does not.
    const before4 = nodeCount(db);
    const w4 = navigation.writeOpportunityNode(db, { name: 'W4 candidate', sessionId: 'w4', epistemic_type: 'conclusion' });
    check('W4a refuses invalid_epistemic_type', w4 && w4.ok === false && w4.reason === 'invalid_epistemic_type');
    check('W4b detail names the value', w4 && w4.detail === 'conclusion');
    check('W4c node count unchanged', nodeCount(db) === before4);
    check('W4d no row for the node id', !selectNode(db, navigation.OPPORTUNITY_NODE_ID('w4', 'W4 candidate')));

    // W5: a non-string value.
    const before5 = nodeCount(db);
    const w5 = navigation.writeOpportunityNode(db, { name: 'W5 candidate', sessionId: 'w5', epistemic_type: 7 });
    check('W5a refuses invalid_epistemic_type', w5 && w5.ok === false && w5.reason === 'invalid_epistemic_type');
    check('W5b node count unchanged', nodeCount(db) === before5);
  } finally {
    closeRoomDb(db);
  }
}

// ===========================================================================
// SECTION B -- writeCloseLoop candidateOnly (Task 3).
// ===========================================================================
const PYR_SESSION = 'pyramid-0123456789abcdef';
const MIXED_KEYS = ['claims', 'conclusion', 'knowns', 'unknowns', 'killed', 'relations', 'priorConclusionId'];

function edgesFrom(db, src) {
  return db.prepare('SELECT * FROM edges WHERE source = ?').all(src);
}

function opportunityBankFiles(roomDir) {
  const dir = path.join(roomDir, 'opportunity-bank');
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else out.push(p);
    }
  };
  walk(dir);
  return out;
}

function mkClaim(db, text) {
  const r = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: text, sessionId: 'w408-src' });
  if (!r || r.ok !== true) throw new Error('fixture claim write failed: ' + JSON.stringify(r));
  return r.node_id;
}

function extraPropsFor(cat) {
  return {
    pipeline: 'structure-argument',
    run_id: 'run-w408',
    pyramid_artifact_id: 'artifact:w408',
    record_sha256: 'abc123',
    mece_category: cat,
    evidence_ids: [],
    engine_mode: 'navigator',
    posture: 'hypothesis',
    isolation: 'same-context',
    gate_answered_via: 'mcp_relayed',
  };
}

function item(name, derivedFrom, supports, cat) {
  return {
    name: name,
    problem: name,
    derived_from: derivedFrom,
    supports_node_ids: supports,
    section: 'opportunity-bank',
    extraProps: extraPropsFor(cat || 'Category A'),
  };
}

function hasFailure(summary, reason) {
  return !!(summary && Array.isArray(summary.failures) && summary.failures.some((f) => f && f.reason === reason));
}

async function sectionB() {
  console.log('--- Section B: writeCloseLoop candidateOnly (W6 to W14) ---');
  const fx = await buildFixtureRoom224(mkTmp('b-'), { artifactCount: 3 });
  const roomDir = fx.roomDir;
  const db = openRoomDb(roomDir);
  try {
    const pyramidId = mkClaim(db, 'The pyramid claim stand-in for the W408 legs.');
    const srcA = mkClaim(db, 'Room source A: the clinic waits 40 days for a slot.');
    const srcB = mkClaim(db, 'Room source B: the referral letters arrive by fax.');
    const opts = { surface: 'structure-argument', run_id: 'run-w408', sessionId: PYR_SESSION };

    // W6: mixed payload refused before any write, per key.
    for (const key of MIXED_KEYS) {
      const n0 = nodeCount(db);
      const e0 = edgeCount(db);
      const payload = { opportunities: [item('W6 candidate ' + key, pyramidId, [srcA])] };
      payload[key] = key === 'priorConclusionId' ? 'claim:x' : [];
      const s = closeLoop.writeCloseLoop(db, roomDir, payload, Object.assign({ candidateOnly: true }, opts));
      check('W6 ' + key + ' refuses candidate_only_mixed_payload',
        s && s.ok === false && s.failures.some((f) => f.reason === 'candidate_only_mixed_payload' && f.detail === key));
      check('W6 ' + key + ' writes nothing', nodeCount(db) === n0 && edgeCount(db) === e0);
    }

    // W7 and W8: two valid items.
    let bankCalls = 0;
    const bankSpy = () => { bankCalls += 1; return { banked: true, path: '/nowhere.md' }; };
    const items = [
      item('Turn the 40 day wait into a triage lane', pyramidId, [srcA, srcB], 'Category A'),
      item('Replace fax referrals with a shared queue', pyramidId, [srcA, srcB], 'Category B'),
    ];
    const e7 = edgeCount(db);
    const s7 = closeLoop.writeCloseLoop(db, roomDir, { opportunities: items },
      Object.assign({ candidateOnly: true, bankWriteFn: bankSpy }, opts));
    check('W7a summary.ok true', s7 && s7.ok === true);
    check('W7b two opportunity entries', s7 && s7.opportunity.length === 2);
    check('W7c bank function never called', bankCalls === 0);
    check('W7d no file under opportunity-bank/', opportunityBankFiles(roomDir).length === 0);
    let allNodesOk = true;
    let allEntriesOk = true;
    items.forEach((it, i) => {
      const id = navigation.OPPORTUNITY_NODE_ID(PYR_SESSION, it.name);
      const row = selectNode(db, id);
      const p = propsOf(row);
      const ok = row && row.type === 'opportunity' && row.review_status === 'proposed'
        && p.lifecycle === 'candidate' && p.epistemic_type === 'hypothesis'
        && p.pyramid_artifact_id === 'artifact:w408' && p.mece_category === it.extraProps.mece_category
        && p.posture === 'hypothesis' && p.gate_answered_via === 'mcp_relayed'
        && !Object.prototype.hasOwnProperty.call(p, 'artifact_id')
        && !Object.prototype.hasOwnProperty.call(p, 'lens');
      if (!ok) allNodesOk = false;
      const entry = s7 && s7.opportunity[i];
      if (!entry || entry.node_id !== id || entry.md_path !== null || entry.artifact_id !== null) allEntriesOk = false;
    });
    check('W7e nodes: opportunity, proposed, candidate, hypothesis, extraProps kept, no artifact_id, no lens', allNodesOk);
    check('W7f summary entries: node_id, md_path null, artifact_id null', allEntriesOk);

    // W8: the edges.
    let edgesOk = true;
    items.forEach((it) => {
      const id = navigation.OPPORTUNITY_NODE_ID(PYR_SESSION, it.name);
      const rows = edgesFrom(db, id);
      const der = rows.filter((r) => r.type === 'DERIVED_FROM');
      const sup = rows.filter((r) => r.type === 'SUPPORTS');
      if (der.length !== 1 || der[0].target !== pyramidId) edgesOk = false;
      if (sup.length !== 2 || !sup.some((r) => r.target === srcA) || !sup.some((r) => r.target === srcB)) edgesOk = false;
      for (const r of der.concat(sup)) {
        if (r.review_status !== 'proposed') edgesOk = false;
        const ep = propsOf(r);
        const wantRel = r.type === 'DERIVED_FROM' ? 'derived_from' : 'supports';
        if (ep.relation !== wantRel || ep.opportunity_node !== id) edgesOk = false;
        for (const v of Object.values(ep)) {
          if (v !== null && typeof v === 'object') edgesOk = false;
        }
      }
    });
    check('W8a one DERIVED_FROM and one SUPPORTS per source, proposed, scalar {relation, opportunity_node}', edgesOk);
    check('W8b edges_written equals the edge count', s7 && s7.edges_written === 6 && edgeCount(db) - e7 === 6);

    const emptyItem = item('A candidate with no room source', pyramidId, [], 'Category C');
    const s8 = closeLoop.writeCloseLoop(db, roomDir, { opportunities: [emptyItem] },
      Object.assign({ candidateOnly: true }, opts));
    const id8 = navigation.OPPORTUNITY_NODE_ID(PYR_SESSION, emptyItem.name);
    const rows8 = edgesFrom(db, id8);
    check('W8c supports_node_ids [] is valid', s8 && s8.ok === true && !!selectNode(db, id8));
    check('W8d it writes its DERIVED_FROM edge only',
      rows8.length === 1 && rows8[0].type === 'DERIVED_FROM' && s8.edges_written === 1);

    // A counting seam for the preflight legs: no writer may be called.
    let writerCalls = 0;
    const spyOpts = Object.assign({
      candidateOnly: true,
      nodeWriters: { opportunity: (d, p) => { writerCalls += 1; return navigation.writeOpportunityNode(d, p); } },
      edgeWriter: (d, p) => { writerCalls += 1; return navigation.writeEdge(d, p); },
      bankWriteFn: bankSpy,
    }, opts);

    // W9: item 2 names a missing pyramid source; item 1 is not written.
    {
      const n0 = nodeCount(db); const e0 = edgeCount(db); writerCalls = 0;
      const s = closeLoop.writeCloseLoop(db, roomDir, { opportunities: [
        item('W9 good item', pyramidId, [srcA]),
        item('W9 bad item', 'claim:artifact:does-not-exist', [srcA]),
      ] }, spyOpts);
      check('W9a refuses pyramid_source_missing', s && s.ok === false && hasFailure(s, 'pyramid_source_missing'));
      check('W9b item 1 not written, counts unchanged', nodeCount(db) === n0 && edgeCount(db) === e0 && writerCalls === 0
        && !selectNode(db, navigation.OPPORTUNITY_NODE_ID(PYR_SESSION, 'W9 good item')));
    }

    // W10: a missing room source.
    {
      const n0 = nodeCount(db); const e0 = edgeCount(db); writerCalls = 0;
      const s = closeLoop.writeCloseLoop(db, roomDir, { opportunities: [
        item('W10 good item', pyramidId, [srcA]),
        item('W10 bad item', pyramidId, [srcB, 'claim:no-such-source']),
      ] }, spyOpts);
      check('W10a refuses room_source_unknown', s && s.ok === false && hasFailure(s, 'room_source_unknown'));
      check('W10b nothing written', nodeCount(db) === n0 && edgeCount(db) === e0 && writerCalls === 0);
    }

    // W11: a candidate that already has a row.
    {
      const n0 = nodeCount(db); const e0 = edgeCount(db); writerCalls = 0;
      const s = closeLoop.writeCloseLoop(db, roomDir, { opportunities: [
        item('W11 new item', pyramidId, [srcA]),
        items[0],
      ] }, spyOpts);
      const f = s && s.failures.find((x) => x.reason === 'candidate_exists');
      check('W11a refuses candidate_exists', s && s.ok === false && !!f);
      check('W11b detail holds review_status/lifecycle', !!f && f.detail === 'proposed/candidate');
      check('W11c nothing written', nodeCount(db) === n0 && edgeCount(db) === e0 && writerCalls === 0);
    }

    // W12: invalid items.
    {
      const bads = [
        { name: 'W12 no problem', derived_from: pyramidId, supports_node_ids: [srcA], extraProps: {} },
        Object.assign(item('x', pyramidId, [srcA]), { name: '' }),
        Object.assign(item('W12 no derived', pyramidId, [srcA]), { derived_from: 7 }),
        Object.assign(item('W12 no supports list', pyramidId, [srcA]), { supports_node_ids: 'claim:x' }),
        'not an object',
      ];
      bads.forEach((bad, i) => {
        const n0 = nodeCount(db); const e0 = edgeCount(db); writerCalls = 0;
        const s = closeLoop.writeCloseLoop(db, roomDir, { opportunities: [item('W12 good ' + i, pyramidId, [srcA]), bad] }, spyOpts);
        check('W12.' + i + ' refuses invalid_opportunity and writes nothing',
          s && s.ok === false && hasFailure(s, 'invalid_opportunity')
          && nodeCount(db) === n0 && edgeCount(db) === e0 && writerCalls === 0);
      });
    }

    // W13: an injected SUPPORTS failure is reported, and a caller transaction
    // that throws on summary.ok !== true rolls the whole write back.
    {
      const injOpts = Object.assign({
        candidateOnly: true,
        edgeWriter: (d, p) => (p.edge_type === 'SUPPORTS' ? { ok: false, reason: 'injected' } : navigation.writeEdge(d, p)),
      }, opts);
      const plain = closeLoop.writeCloseLoop(db, roomDir, { opportunities: [item('W13 plain', pyramidId, [srcA])] }, injOpts);
      check('W13a summary.ok false on an injected SUPPORTS failure', plain && plain.ok === false);
      check('W13b the failure row names the edge', plain && plain.failures.some((f) => f.reason === 'injected'
        && /SUPPORTS/.test(String(f.section) + String(f.detail || ''))));

      const n0 = nodeCount(db); const e0 = edgeCount(db);
      let threw = false;
      let inner = null;
      try {
        navigation.withRoomTx(db, () => {
          inner = closeLoop.writeCloseLoop(db, roomDir, { opportunities: [item('W13 tx', pyramidId, [srcA, srcB])] }, injOpts);
          if (!inner || inner.ok !== true) throw new Error('candidate write failed');
          return inner;
        });
      } catch (_e) { threw = true; }
      check('W13c the caller throws inside withRoomTx', threw === true && inner && inner.ok === false);
      check('W13d node and edge counts equal the counts before', nodeCount(db) === n0 && edgeCount(db) === e0
        && !selectNode(db, navigation.OPPORTUNITY_NODE_ID(PYR_SESSION, 'W13 tx')));
    }
  } finally {
    closeRoomDb(db);
  }

  // W14 (T19): the default path on a bono-shaped payload, in its own room.
  const fx14 = await buildFixtureRoom224(mkTmp('b14-'), { artifactCount: 3 });
  const db14 = openRoomDb(fx14.roomDir);
  try {
    const claimId = mkClaim(db14, 'A bono claim the opportunity supports.');
    const s = closeLoop.writeCloseLoop(db14, fx14.roomDir, {
      opportunities: [{ problem: 'Clinics lose referrals', name: 'W14 bono opportunity', supports_claim_ids: [claimId] }],
    }, { surface: 'bono', run_id: 'run-w14', sessionId: 'bono-w14', dateStr: '2026-12-11' });
    const entry = s && s.opportunity[0];
    check('W14a bono path ok', s && s.ok === true && !!entry);
    check('W14b bank .md written', !!entry && typeof entry.md_path === 'string' && fs.existsSync(entry.md_path));
    const row = entry && entry.node_id ? selectNode(db14, entry.node_id) : null;
    const p = propsOf(row);
    check('W14c node carries extraProps.artifact_id', !!entry && typeof entry.artifact_id === 'string' && p.artifact_id === entry.artifact_id);
    check('W14d epistemic_type recommendation', p.epistemic_type === 'recommendation');
  } finally {
    closeRoomDb(db14);
  }
}

(async () => {
  for (const section of [sectionA, sectionB]) {
    try {
      await section();
    } catch (e) {
      failed += 1;
      console.log('  NOT OK - unexpected throw in ' + section.name + ': ' + (e && e.stack ? e.stack : e));
    }
  }
  console.log('test-408-writers: passed=' + passed + ' failed=' + failed);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  process.exit(failed === 0 ? 0 : 1);
})();
