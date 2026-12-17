#!/usr/bin/env node
'use strict';
/*
 * Phase 415 plan 15 (ROOMHUB-21; owner ruling 7, second half; design 415 slice S5
 * "Assumption to change"; design section 10; canon Appendix D entry 46).
 *
 * An assumption is marked for change by an inbound edge, INVALIDATES {relation:'revise'}
 * or CONTRADICTS {relation:'challenge'}. navigation.findAssumptionsToChange derives the
 * state of each marked assumption and the ids that rest on it. Only a human answer on a
 * gate_render card of kind assumption_change keeps or replaces it.
 *
 *   A1  INVALIDATES revise into a type assumption node and CONTRADICTS challenge into a
 *       claim with knowledge_type assumption each list the target with state to_change.
 *   A2  rests_on_it lists the sources of inbound DEPENDS_ON and ASSUMES edges.
 *   A3  a challenge edge with resolved 'kept' and no resolved_by, or with resolved_by
 *       naming a claim node, leaves state to_change.
 *   A4  approve keep: every open challenge edge has resolved 'kept' and resolved_by the
 *       decision node id; relation and other properties stay; state kept; reply outcome kept.
 *   A5  a confirmed challenge edge: persistence_failed (challenge_edge_confirmed), no
 *       decision node, edges unchanged, and the same gate can be answered again.
 *   A6  replace, old confirmed, replacement meets the floor: replacement confirmed,
 *       CONTRADICTS and SUPERSEDES replacement to old, old superseded, edges resolved
 *       'replaced', state replaced.
 *   A7  replace, old proposed: old rejected, SUPERSEDES present, edges resolved 'replaced',
 *       state replaced.
 *   A8  replace, old needs_evidence: SUPERSEDES present, old still needs_evidence,
 *       outcome replacement_pending, state replacement_pending.
 *   A9  replace, replacement below the floor: outcome replacement_held; no CONTRADICTS,
 *       no SUPERSEDES, no resolved merge; old unchanged; state to_change.
 *   A10 reject and defer change no edge and no state.
 *   A11 on an elicitation host, kinds assumption_change and term_batch do not elicit; the
 *       gate stays open and a later gate_answer is applied.
 *   A12 the bias_propose and claim_write input schemas have no resolved key.
 *   A13 room-hub kinds.assumption_to_change is yes for an assumption in to_change and
 *       none yet after it is kept.
 *   A14 Phase 416 L5 (7.1): an INVALIDATES edge with no relation marks the assumption to_change;
 *       INVALIDATES with another relation and CONTRADICTS with no relation do not.
 *
 * Harness: tests/test-355-gate-opportunity-promotion.cjs (registerRouterTools plus
 * gate.register on a captured server; a scratch room is the boot room). Every check
 * reopens room.db after the handler returns. Every edge goes through writeEdge; nodes
 * through insertNode or writeClaimNode. All text is synthetic. Hyphens only.
 */

process.env.MINDRIAN_MCP_FIRST = 'all';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const assert = require('node:assert/strict');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-415-assumption-change.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const REPO = path.join(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const nodeInsert = require(path.join(REPO, 'lib', 'core', 'node-insert.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const { makeScratchRoom, captureToolServer } = require(path.join(REPO, 'tests', 'helpers', 'fixture-room-354.cjs'));
const fx365 = require(path.join(REPO, 'tests', 'helpers', 'fixture-room-365.cjs'));

let passed = 0;
let failed = 0;
const legs = [];
function leg(name, fn) { legs.push({ name, fn }); }
async function runAll() {
  for (const { name, fn } of legs) {
    try {
      await fn();
      console.log('  ok - ' + name);
      passed += 1;
    } catch (e) {
      console.log('  FAIL - ' + name + ' :: ' + String((e && e.message) || e).split('\n')[0].slice(0, 400));
      failed += 1;
    }
  }
}

// ---- fixtures ------------------------------------------------------------------------------------------------------

function withDb(roomDir, fn) {
  const db = openRoomDb(roomDir);
  try { return fn(db); } finally { closeRoomDb(db); }
}
function jsonOf(raw) {
  const t = (raw && raw.content && raw.content[0] && raw.content[0].text) || '';
  try { return JSON.parse(t); } catch (_e) { return null; }
}

function harness(label, opts) {
  const o = opts || {};
  const scratch = makeScratchRoom(label);
  const { registerRouterTools } = require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'));
  const gateTool = require(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'));
  let server;
  let handlers;
  const state = { elicited: 0 };
  if (o.elicitationHost) {
    handlers = new Map();
    server = {
      tool(name, _d, _s, handler) { handlers.set(name, handler); },
      registerTool(name, _c, handler) { handlers.set(name, handler); },
      server: {
        getClientCapabilities() { return { elicitation: {} }; },
        elicitInput: async (req) => {
          state.elicited += 1;
          const first = req && req.requestedSchema && req.requestedSchema.properties && req.requestedSchema.properties.choice
            && req.requestedSchema.properties.choice.oneOf && req.requestedSchema.properties.choice.oneOf[0];
          return { action: 'accept', content: { choice: first ? first.const : 'keep' } };
        },
      },
    };
  } else {
    const cap = captureToolServer();
    server = cap.server;
    handlers = cap.handlers;
  }
  registerRouterTools(server, scratch.room, REPO, { full: '' }, o.surface || 'cli');
  gateTool.register(server, { fallbackRoomDir: scratch.room, pluginRoot: REPO, surface: o.surface || 'cli' });
  return { scratch, room: scratch.room, handlers, state };
}

let variantSeq = 0;
function claimNode(db, knowledgeType, text) {
  variantSeq += 1;
  const r = navigation.writeClaimNode(db, {
    knowledge_type: knowledgeType,
    text: text + ' (fixture ' + variantSeq + ')',
    sessionId: 'fixture-415-15-' + variantSeq,
  });
  if (!r || r.ok !== true) throw new Error('writeClaimNode failed: ' + JSON.stringify(r));
  return r.node_id;
}
function assumptionNode(db, id) {
  nodeInsert.insertNode(db, id, 'assumption', JSON.stringify({ text: 'Synthetic assumption body' }), { epistemic_type: 'assumption' });
  return id;
}
function edge(db, source, target, type, props, extra) {
  const r = navigation.writeEdge(db, Object.assign({ source_id: source, target_id: target, edge_type: type, properties: props || {} }, extra || {}));
  if (!r || r.ok !== true) throw new Error('writeEdge failed: ' + JSON.stringify(r));
  return r;
}
function edgeRow(roomDir, source, target, type) {
  return withDb(roomDir, (db) => {
    const row = db.prepare('SELECT properties, review_status FROM edges WHERE source = ? AND target = ? AND type = ?').get(source, target, type);
    return row ? { props: JSON.parse(row.properties || '{}'), review_status: row.review_status } : null;
  });
}
function nodeStatus(roomDir, id) {
  return withDb(roomDir, (db) => {
    const r = db.prepare('SELECT review_status FROM nodes WHERE id = ?').get(id);
    return r ? r.review_status : null;
  });
}
function stateOf(roomDir, id) {
  return withDb(roomDir, (db) => {
    const list = navigation.findAssumptionsToChange(db);
    const hit = list.find((x) => x.id === id);
    return hit || null;
  });
}

const OPTIONS = [
  { id: 'keep', label: 'Keep the assumption' },
  { id: 'replace', label: 'Replace it' },
  { id: 'later', label: 'Not now' },
];
async function render(h, sessionId, kind, subjectId, evidenceIds) {
  const args = {
    kind: kind,
    select_mode: 'single',
    options: OPTIONS,
    approving: ['keep', 'replace'],
    subject_node_id: subjectId,
  };
  if (Array.isArray(evidenceIds)) args.evidence_node_ids = evidenceIds;
  const r = jsonOf(await h.handlers.get('gate_render')(args, { sessionId: sessionId }));
  assert.ok(r && r.gate_id, 'gate_render minted a gate_id: ' + JSON.stringify(r));
  return r;
}
async function answer(h, sessionId, gateId, chosen, verdict) {
  return jsonOf(await h.handlers.get('gate_answer')({ gate_id: gateId, chosen: chosen, verdict: verdict }, { sessionId: sessionId }));
}

// A room with one assumption claim (proposed) and two challenge edges, one of each kind.
function seedMarked(roomDir) {
  return withDb(roomDir, (db) => {
    const a = claimNode(db, 'assumption', 'Clinics will pay for the pilot');
    const x = claimNode(db, 'fact', 'Two clinics declined the paid pilot');
    const y = claimNode(db, 'fact', 'The budget cycle closed in March');
    edge(db, x, a, 'INVALIDATES', { relation: 'revise', note: 'n1' });
    edge(db, y, a, 'CONTRADICTS', { relation: 'challenge' });
    return { a, x, y };
  });
}

console.log('test-415-assumption-change');

// ---- reader legs ---------------------------------------------------------------------------------------------------

leg('A1 a revise edge into an assumption node and a challenge edge into an assumption claim list both as to_change', () => {
  const s = makeScratchRoom('415-15-a1');
  try {
    const ids = withDb(s.room, (db) => {
      const n = assumptionNode(db, 'assumption:a1-node');
      const c = claimNode(db, 'assumption', 'The pilot price holds');
      const x = claimNode(db, 'fact', 'A competitor cut its price');
      const y = claimNode(db, 'fact', 'A clinic asked for a discount');
      const free = claimNode(db, 'assumption', 'No edge on this assumption');
      const other = claimNode(db, 'assumption', 'Another relation only');
      edge(db, x, n, 'INVALIDATES', { relation: 'revise' });
      edge(db, y, c, 'CONTRADICTS', { relation: 'challenge' });
      edge(db, y, other, 'CONTRADICTS', { relation: 'tension' });
      return { n, c, free, other };
    });
    const sn = stateOf(s.room, ids.n);
    const sc = stateOf(s.room, ids.c);
    assert.ok(sn && sn.state === 'to_change', 'node: ' + JSON.stringify(sn));
    assert.ok(sc && sc.state === 'to_change', 'claim: ' + JSON.stringify(sc));
    assert.equal(stateOf(s.room, ids.free), null, 'an unmarked assumption is not listed');
    assert.equal(stateOf(s.room, ids.other), null, 'a CONTRADICTS edge with another relation does not mark');
    const all = withDb(s.room, (db) => navigation.findAssumptionsToChange(db));
    assert.deepEqual(all.map((r) => r.id), all.map((r) => r.id).slice().sort(), 'sorted by id');
    for (const r of all) assert.deepEqual(Object.keys(r).sort(), ['id', 'rests_on_it', 'state'], 'ids only: ' + JSON.stringify(r));
  } finally {
    s.cleanup();
  }
});

leg('A2 rests_on_it lists the sources of inbound DEPENDS_ON and ASSUMES edges', () => {
  const s = makeScratchRoom('415-15-a2');
  try {
    const ids = withDb(s.room, (db) => {
      const n = assumptionNode(db, 'assumption:a2');
      const x = claimNode(db, 'fact', 'A2 challenger');
      const goal = claimNode(db, 'fact', 'A2 goal claim');
      nodeInsert.insertNode(db, 'decision:a2', 'decision', JSON.stringify({ text: 'Synthetic decision' }), { epistemic_type: 'decision' });
      edge(db, x, n, 'INVALIDATES', { relation: 'revise' });
      edge(db, goal, n, 'DEPENDS_ON', {});
      edge(db, 'decision:a2', n, 'ASSUMES', {});
      return { n, goal };
    });
    const st = stateOf(s.room, ids.n);
    assert.ok(st, 'listed');
    assert.deepEqual(st.rests_on_it, ['decision:a2', ids.goal].sort(), JSON.stringify(st));
  } finally {
    s.cleanup();
  }
});

leg('A3 resolved without a valid resolved_by leaves state to_change', () => {
  const s = makeScratchRoom('415-15-a3');
  try {
    const ids = withDb(s.room, (db) => {
      const a = claimNode(db, 'assumption', 'A3 assumption');
      const y = claimNode(db, 'fact', 'A3 challenger');
      const other = claimNode(db, 'fact', 'A3 unrelated claim');
      edge(db, y, a, 'CONTRADICTS', { relation: 'challenge' });
      edge(db, y, a, 'CONTRADICTS', { relation: 'challenge', resolved: 'kept' });
      return { a, y, other };
    });
    assert.equal((stateOf(s.room, ids.a) || {}).state, 'to_change', 'no resolved_by');
    withDb(s.room, (db) => edge(db, ids.y, ids.a, 'CONTRADICTS', { relation: 'challenge', resolved: 'kept', resolved_by: ids.other }));
    assert.equal((stateOf(s.room, ids.a) || {}).state, 'to_change', 'resolved_by names a claim');
    const open = withDb(s.room, (db) => navigation.listChallengeEdges(db, ids.a));
    assert.equal(open.length, 1);
    assert.equal(open[0].open, true, JSON.stringify(open[0]));
  } finally {
    s.cleanup();
  }
});

// ---- answer legs ---------------------------------------------------------------------------------------------------

leg('A4 approve keep resolves every open challenge edge as kept by the decision node', async () => {
  const h = harness('415-15-a4');
  try {
    const ids = seedMarked(h.room);
    const card = await render(h, 's-a4', 'assumption_change', ids.a);
    const ans = await answer(h, 's-a4', card.gate_id, ['keep'], 'approve');
    assert.ok(ans && ans.ok === true, JSON.stringify(ans));
    const decisionId = ans.reasoning_node && ans.reasoning_node.node_id;
    assert.ok(typeof decisionId === 'string' && decisionId.startsWith('decision:gate'), JSON.stringify(ans.reasoning_node));
    assert.ok(ans.assumption_change && ans.assumption_change.outcome === 'kept', JSON.stringify(ans.assumption_change));
    const e1 = edgeRow(h.room, ids.x, ids.a, 'INVALIDATES');
    const e2 = edgeRow(h.room, ids.y, ids.a, 'CONTRADICTS');
    assert.deepEqual(e1.props, { relation: 'revise', note: 'n1', resolved: 'kept', resolved_by: decisionId });
    assert.deepEqual(e2.props, { relation: 'challenge', resolved: 'kept', resolved_by: decisionId });
    assert.equal((stateOf(h.room, ids.a) || {}).state, 'kept');
  } finally {
    h.scratch.cleanup();
  }
});

leg('A5 a confirmed challenge edge rolls the whole answer back; the gate stays answerable', async () => {
  const h = harness('415-15-a5');
  try {
    const ids = withDb(h.room, (db) => {
      const a = claimNode(db, 'assumption', 'A5 assumption');
      const y = claimNode(db, 'fact', 'A5 challenger');
      edge(db, y, a, 'CONTRADICTS', { relation: 'challenge' }, { review_status: 'confirmed', byUser: 'navigator' });
      return { a, y };
    });
    const before = edgeRow(h.room, ids.y, ids.a, 'CONTRADICTS');
    const card = await render(h, 's-a5', 'assumption_change', ids.a);
    const ans = await answer(h, 's-a5', card.gate_id, ['keep'], 'approve');
    assert.ok(ans && ans.ok === false && ans.reason === 'persistence_failed', JSON.stringify(ans));
    assert.ok(String(ans.message || '').includes('challenge_edge_confirmed'), String(ans.message));
    const decisionId = navigation.REASONING_NODE_ID('decision:gate', card.gate_id);
    assert.equal(nodeStatus(h.room, decisionId), null, 'no decision node');
    assert.deepEqual(edgeRow(h.room, ids.y, ids.a, 'CONTRADICTS'), before, 'edge unchanged');
    const again = await answer(h, 's-a5', card.gate_id, ['later'], 'reject');
    assert.ok(again && again.ok === true && again.replayed !== true, JSON.stringify(again));
  } finally {
    h.scratch.cleanup();
  }
});

function seedReplace(roomDir, oldStatus, meetsFloor) {
  return withDb(roomDir, (db) => {
    const old = claimNode(db, 'assumption', 'Old assumption ' + oldStatus);
    const y = claimNode(db, 'fact', 'Challenger for ' + oldStatus);
    edge(db, y, old, 'CONTRADICTS', { relation: 'challenge' });
    if (oldStatus === 'confirmed') {
      const c = navigation.confirmNode(db, old, 'navigator', 'owner confirmed earlier');
      if (!c || c.ok !== true) throw new Error('confirm old: ' + JSON.stringify(c));
    } else if (oldStatus === 'needs_evidence') {
      const hd = navigation.holdForEvidence(db, old, 'navigator', 'held earlier');
      if (!hd || hd.ok !== true) throw new Error('hold old: ' + JSON.stringify(hd));
    }
    const rep = claimNode(db, 'fact', 'Replacement assumption ' + oldStatus);
    if (meetsFloor) fx365.addSourceEdge(db, rep, { url: 'https://example.org/415-15-' + oldStatus, retrieved_at: '2026-12-01', variant: '41515' + oldStatus });
    return { old, y, rep };
  });
}

leg('A6 replace a confirmed assumption: replacement confirmed, old superseded in canon entry 46 order', async () => {
  const h = harness('415-15-a6');
  try {
    const ids = seedReplace(h.room, 'confirmed', true);
    const card = await render(h, 's-a6', 'assumption_change', ids.old, [ids.rep]);
    const ans = await answer(h, 's-a6', card.gate_id, ['replace'], 'approve');
    assert.ok(ans && ans.ok === true, JSON.stringify(ans));
    assert.ok(ans.assumption_change && ans.assumption_change.outcome === 'replaced', JSON.stringify(ans.assumption_change));
    assert.equal(ans.assumption_change.replacement_id, ids.rep);
    assert.equal(nodeStatus(h.room, ids.rep), 'confirmed', 'replacement confirmed');
    assert.equal(nodeStatus(h.room, ids.old), 'superseded', 'old closed');
    assert.ok(edgeRow(h.room, ids.rep, ids.old, 'CONTRADICTS'), 'CONTRADICTS replacement to old');
    assert.ok(edgeRow(h.room, ids.rep, ids.old, 'SUPERSEDES'), 'SUPERSEDES replacement to old');
    const ch = edgeRow(h.room, ids.y, ids.old, 'CONTRADICTS');
    assert.equal(ch.props.resolved, 'replaced', JSON.stringify(ch));
    assert.equal(ch.props.resolved_by, ans.reasoning_node.node_id);
    assert.equal((stateOf(h.room, ids.old) || {}).state, 'replaced');
  } finally {
    h.scratch.cleanup();
  }
});

leg('A7 replace a proposed assumption: old rejected, SUPERSEDES present, state replaced', async () => {
  const h = harness('415-15-a7');
  try {
    const ids = seedReplace(h.room, 'proposed', true);
    const card = await render(h, 's-a7', 'assumption_change', ids.old, [ids.rep]);
    const ans = await answer(h, 's-a7', card.gate_id, ['replace'], 'approve');
    assert.ok(ans && ans.ok === true, JSON.stringify(ans));
    assert.equal((ans.assumption_change || {}).outcome, 'replaced', JSON.stringify(ans.assumption_change));
    assert.equal(nodeStatus(h.room, ids.old), 'rejected');
    assert.equal(nodeStatus(h.room, ids.rep), 'confirmed');
    assert.ok(edgeRow(h.room, ids.rep, ids.old, 'SUPERSEDES'), 'SUPERSEDES');
    assert.equal(edgeRow(h.room, ids.y, ids.old, 'CONTRADICTS').props.resolved, 'replaced');
    assert.equal((stateOf(h.room, ids.old) || {}).state, 'replaced');
  } finally {
    h.scratch.cleanup();
  }
});

leg('A8 replace a needs_evidence assumption: SUPERSEDES only, outcome and state replacement_pending', async () => {
  const h = harness('415-15-a8');
  try {
    const ids = seedReplace(h.room, 'needs_evidence', true);
    const card = await render(h, 's-a8', 'assumption_change', ids.old, [ids.rep]);
    const ans = await answer(h, 's-a8', card.gate_id, ['replace'], 'approve');
    assert.ok(ans && ans.ok === true, JSON.stringify(ans));
    assert.equal((ans.assumption_change || {}).outcome, 'replacement_pending', JSON.stringify(ans.assumption_change));
    assert.equal(nodeStatus(h.room, ids.old), 'needs_evidence');
    assert.ok(edgeRow(h.room, ids.rep, ids.old, 'SUPERSEDES'), 'SUPERSEDES');
    assert.equal((stateOf(h.room, ids.old) || {}).state, 'replacement_pending');
  } finally {
    h.scratch.cleanup();
  }
});

leg('A9 a replacement below the floor is held: nothing else is written', async () => {
  const h = harness('415-15-a9');
  try {
    const ids = seedReplace(h.room, 'confirmed', false);
    const card = await render(h, 's-a9', 'assumption_change', ids.old, [ids.rep]);
    const ans = await answer(h, 's-a9', card.gate_id, ['replace'], 'approve');
    assert.ok(ans && ans.ok === true, JSON.stringify(ans));
    assert.equal((ans.assumption_change || {}).outcome, 'replacement_held', JSON.stringify(ans.assumption_change));
    assert.equal(nodeStatus(h.room, ids.old), 'confirmed', 'old unchanged');
    assert.equal(edgeRow(h.room, ids.rep, ids.old, 'CONTRADICTS'), null, 'no CONTRADICTS');
    assert.equal(edgeRow(h.room, ids.rep, ids.old, 'SUPERSEDES'), null, 'no SUPERSEDES');
    assert.equal(edgeRow(h.room, ids.y, ids.old, 'CONTRADICTS').props.resolved, undefined, 'no resolved merge');
    assert.equal((stateOf(h.room, ids.old) || {}).state, 'to_change');
  } finally {
    h.scratch.cleanup();
  }
});

leg('A10 reject and defer change no edge and no state', async () => {
  for (const verdict of ['reject', 'defer']) {
    const h = harness('415-15-a10-' + verdict);
    try {
      const ids = seedMarked(h.room);
      const e1 = edgeRow(h.room, ids.x, ids.a, 'INVALIDATES');
      const e2 = edgeRow(h.room, ids.y, ids.a, 'CONTRADICTS');
      const card = await render(h, 's-a10-' + verdict, 'assumption_change', ids.a);
      const ans = await answer(h, 's-a10-' + verdict, card.gate_id, ['later'], verdict);
      assert.ok(ans && ans.ok === true, verdict + ' ' + JSON.stringify(ans));
      assert.deepEqual(edgeRow(h.room, ids.x, ids.a, 'INVALIDATES'), e1, verdict + ' INVALIDATES');
      assert.deepEqual(edgeRow(h.room, ids.y, ids.a, 'CONTRADICTS'), e2, verdict + ' CONTRADICTS');
      assert.equal((stateOf(h.room, ids.a) || {}).state, 'to_change', verdict);
      assert.equal(nodeStatus(h.room, ids.a), 'proposed', verdict);
    } finally {
      h.scratch.cleanup();
    }
  }
});

leg('A11 an elicitation host does not take assumption_change or term_batch inline; gate_answer applies later', async () => {
  const h = harness('415-15-a11', { elicitationHost: true, surface: 'http' });
  try {
    const ids = seedMarked(h.room);
    // Control: this host takes a general card inline.
    const g = jsonOf(await h.handlers.get('gate_render')({ kind: 'general', options: [{ id: 'opt-a', label: 'Option A' }, { id: 'opt-b', label: 'Option B' }] }, { sessionId: 's-a11' }));
    assert.equal(g && g.renderer, 'elicitation', JSON.stringify(g));
    assert.equal(h.state.elicited, 1);
    // Plan 415-17: a term_batch card is server-authored from the room's proposed concepts.
    const termId = withDb(h.room, (db) => navigation.writeConceptNode(db, { name: 'a11 term', kind: 'thing', from: 'owner' }).node_id);
    const tb = jsonOf(await h.handlers.get('gate_render')({ kind: 'term_batch', options: [{ id: termId, label: 'Keep it' }, { id: 'none', label: 'Keep none' }] }, { sessionId: 's-a11' }));
    assert.ok(tb && tb.ok !== false && tb.renderer !== 'elicitation', JSON.stringify(tb));
    assert.equal(h.state.elicited, 1, 'term_batch did not elicit');
    const card = await render(h, 's-a11', 'assumption_change', ids.a);
    assert.notEqual(card.renderer, 'elicitation');
    assert.equal(card.answer, undefined);
    assert.equal(h.state.elicited, 1, 'assumption_change did not elicit');
    const ans = await answer(h, 's-a11', card.gate_id, ['keep'], 'approve');
    assert.ok(ans && ans.ok === true, JSON.stringify(ans));
    assert.equal((ans.assumption_change || {}).outcome, 'kept', JSON.stringify(ans.assumption_change));
  } finally {
    h.scratch.cleanup();
  }
});

leg('A12 the bias_propose and claim_write input schemas have no resolved key', () => {
  function shapeOf(modPath, toolName) {
    const mod = require(modPath);
    const tools = new Map();
    const stub = {
      tool: (name, _d, schema) => tools.set(name, schema),
      registerTool: (name, config) => tools.set(name, (config || {}).inputSchema),
    };
    mod.register(stub, { fallbackRoomDir: path.join(REPO, 'no-such-room'), pluginRoot: REPO, surface: 'cli' });
    const schema = tools.get(toolName);
    assert.ok(schema, toolName + ' registered');
    return schema && schema.shape ? schema.shape : schema;
  }
  const bias = shapeOf(path.join(REPO, 'lib', 'mcp', 'tools', 'bias.cjs'), 'bias_propose');
  const claim = shapeOf(path.join(REPO, 'lib', 'mcp', 'tools', 'claim.cjs'), 'claim_write');
  for (const [name, shape] of [['bias_propose', bias], ['claim_write', claim]]) {
    assert.equal(Object.prototype.hasOwnProperty.call(shape, 'resolved'), false, name + ' has resolved');
    assert.equal(Object.prototype.hasOwnProperty.call(shape, 'resolved_by'), false, name + ' has resolved_by');
  }
});

leg('A13 the hub kind assumption to change is yes while to_change and none yet after keep', async () => {
  const roomHub = require(path.join(REPO, 'lib', 'core', 'room-hub.cjs'));
  const h = harness('415-15-a13');
  try {
    const ids = seedMarked(h.room);
    assert.equal(roomHub.readHubInputs(h.room).kinds.assumption_to_change, 'yes', 'to_change');
    const card = await render(h, 's-a13', 'assumption_change', ids.a);
    const ans = await answer(h, 's-a13', card.gate_id, ['keep'], 'approve');
    assert.ok(ans && ans.ok === true, JSON.stringify(ans));
    assert.equal(roomHub.readHubInputs(h.room).kinds.assumption_to_change, 'none yet', 'after keep');
  } finally {
    h.scratch.cleanup();
  }
});

leg('A14 an INVALIDATES edge with no relation marks the assumption; other relations and a bare CONTRADICTS do not', () => {
  const h = harness('416-l5-a14');
  try {
    const ids = withDb(h.room, (db) => {
      const bare = claimNode(db, 'assumption', 'Buyers read the weekly report');
      const other = claimNode(db, 'assumption', 'Buyers renew every year');
      const bareC = claimNode(db, 'assumption', 'Buyers trust the panel');
      const x = claimNode(db, 'fact', 'Half of the buyers never opened the report');
      edge(db, x, bare, 'INVALIDATES', {});
      edge(db, x, other, 'INVALIDATES', { relation: 'note' });
      edge(db, x, bareC, 'CONTRADICTS', {});
      return { bare, other, bareC };
    });
    const s = stateOf(h.room, ids.bare);
    assert.ok(s && s.state === 'to_change', 'bare INVALIDATES lists to_change: ' + JSON.stringify(s));
    assert.equal(stateOf(h.room, ids.other), null, 'INVALIDATES with relation note is not listed');
    assert.equal(stateOf(h.room, ids.bareC), null, 'CONTRADICTS with no relation is not listed');
  } finally {
    h.scratch.cleanup();
  }
});

runAll().then(() => {
  console.log('');
  console.log('test-415-assumption-change: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed > 0 ? 1 : 0);
});
