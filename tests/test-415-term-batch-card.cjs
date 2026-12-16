#!/usr/bin/env node
'use strict';
/*
 * Phase 415 plan 17 (ROOMHUB-23; owner ruling 8; design 415 slice S6 "Batch card";
 * rows D-M4, D-M5, R-M5, R2-M5, R2-m8, Z-M2, Z-M3; canon Appendix D entry 51).
 *
 * The owner confirms room terms on one server-authored batch card per session:
 * gate_render kind term_batch, select_mode multi, at most 3 terms plus none.
 *
 *   B1  a second term_batch in the same session is refused term_card_already_drawn.
 *   B2  a refused draw (term_batch_mismatch) does not mark the session; the corrected
 *       draw in the same session succeeds.
 *   B3  reject with chosen none writes nothing.
 *   B4  an approve naming only none is refused chosen_not_approving.
 *   B5  an elicitation host takes no inline answer; the gate stays open for gate_answer.
 *   B6  caller ids in another order are refused term_batch_mismatch with expected_option_ids.
 *   B7  caller labels are replaced on the minted card by the concept names.
 *   B8  five proposed concepts give the 3 oldest plus none; approving is the 3 concept ids.
 *   B9  approve choosing 2 of 3 confirms exactly those 2 with the human byUser.
 *   B10 a chosen id that is not a recorded option is dropped by gate_answer (only the card
 *       options are kept; with none left it is refused chosen_not_in_card_options); no node
 *       outside the card is confirmed.
 *   B11 a recorded option confirmed elsewhere before the answer is listed as ignored.
 *   B12 a new session id may draw its own card.
 *   B13 no proposed concept: refused no_proposed_terms.
 *
 * Harness: tests/test-415-assumption-change.cjs (registerRouterTools plus gate.register on a
 * captured server; a scratch room is the boot room). All names are synthetic. Hyphens only.
 */

process.env.MINDRIAN_MCP_FIRST = 'all';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const assert = require('node:assert/strict');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-415-term-batch-card.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const REPO = path.join(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const gateRender = require(path.join(REPO, 'lib', 'mcp', 'gate-render.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const { makeScratchRoom, captureToolServer } = require(path.join(REPO, 'tests', 'helpers', 'fixture-room-354.cjs'));

let passed = 0;
let failed = 0;
const legs = [];
function leg(name, fn) { legs.push({ name, fn }); }
async function runAll() {
  for (const { name, fn } of legs) {
    if (typeof gateRender._resetTermBatchForTest === 'function') gateRender._resetTermBatchForTest();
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
        elicitInput: async () => { state.elicited += 1; return { action: 'accept', content: { choice: 'none' } }; },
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

// Names sort in write order, so the oldest-first order does not depend on a clock tick.
const NAMES = ['alder term', 'birch term', 'cedar term', 'damson term', 'elm term'];
function seedConcepts(roomDir, n) {
  return withDb(roomDir, (db) => NAMES.slice(0, n).map((name) => {
    const r = navigation.writeConceptNode(db, { name: name, kind: 'thing', from: 'framework_run' });
    if (!r || r.ok !== true) throw new Error('writeConceptNode: ' + JSON.stringify(r));
    return r.node_id;
  }));
}
function statusOf(roomDir, id) {
  return withDb(roomDir, (db) => {
    const r = db.prepare('SELECT review_status, confirmed_by FROM nodes WHERE id = ?').get(id);
    return r ? { review_status: r.review_status, confirmed_by: r.confirmed_by } : null;
  });
}
function opts(ids, labelFn) {
  return ids.map((id) => ({ id: id, label: labelFn ? labelFn(id) : 'Option ' + id }));
}
async function render(h, sessionId, ids, extra) {
  const args = Object.assign({ kind: 'term_batch', select_mode: 'multi', options: opts(ids) }, extra || {});
  return jsonOf(await h.handlers.get('gate_render')(args, { sessionId: sessionId }));
}
async function answer(h, sessionId, gateId, chosen, verdict) {
  return jsonOf(await h.handlers.get('gate_answer')({ gate_id: gateId, chosen: chosen, verdict: verdict }, { sessionId: sessionId }));
}
function expected(ids) { return ids.slice(0, 3).concat(['none']); }

console.log('test-415-term-batch-card');

leg('B13 no proposed concept: term_batch is refused no_proposed_terms', async () => {
  const h = harness('415-17-b13');
  try {
    const r = await render(h, 's-b13', ['none']);
    assert.ok(r && r.ok === false && r.reason === 'no_proposed_terms', JSON.stringify(r));
  } finally { h.scratch.cleanup(); }
});

leg('B8 five proposed concepts give the 3 oldest plus none; approving is the 3 concept ids', async () => {
  const h = harness('415-17-b8');
  try {
    const ids = seedConcepts(h.room, 5);
    const r = await render(h, 's-b8', expected(ids));
    assert.ok(r && r.ok === true, JSON.stringify(r));
    assert.deepEqual(r.card.options.map((o) => o.id), expected(ids));
    assert.deepEqual(r.approving, ids.slice(0, 3));
    assert.equal(r.card.options.length, 4);
    assert.equal(r.card.selectMode, 'multi');
    const built = withDb(h.room, (db) => navigation.buildTermBatchOptions(db));
    assert.equal(built.more, true);
    assert.equal(navigation.TERM_BATCH_MAX, 3);
  } finally { h.scratch.cleanup(); }
});

leg('B6 caller ids in another order are refused term_batch_mismatch with expected_option_ids', async () => {
  const h = harness('415-17-b6');
  try {
    const ids = seedConcepts(h.room, 3);
    const r = await render(h, 's-b6', [ids[1], ids[0], ids[2], 'none']);
    assert.ok(r && r.ok === false && r.reason === 'term_batch_mismatch', JSON.stringify(r));
    assert.deepEqual(r.expected_option_ids, expected(ids));
  } finally { h.scratch.cleanup(); }
});

leg('B7 caller labels are replaced by the concept names', async () => {
  const h = harness('415-17-b7');
  try {
    const ids = seedConcepts(h.room, 2);
    const args = { kind: 'term_batch', select_mode: 'single', options: opts(expected(ids), () => 'Totally different') };
    const r = jsonOf(await h.handlers.get('gate_render')(args, { sessionId: 's-b7' }));
    assert.ok(r && r.ok === true, JSON.stringify(r));
    assert.deepEqual(r.card.options.map((o) => o.label), ['alder term', 'birch term', 'None of these']);
    assert.equal(r.card.selectMode, 'multi', 'select_mode forced multi');
  } finally { h.scratch.cleanup(); }
});

leg('B1 a second term_batch in the same session is refused term_card_already_drawn', async () => {
  const h = harness('415-17-b1');
  try {
    const ids = seedConcepts(h.room, 3);
    const first = await render(h, 's-b1', expected(ids));
    assert.ok(first && first.ok === true, JSON.stringify(first));
    const second = await render(h, 's-b1', expected(ids));
    assert.ok(second && second.ok === false && second.reason === 'term_card_already_drawn', JSON.stringify(second));
  } finally { h.scratch.cleanup(); }
});

leg('B2 a refused draw does not use up the session card', async () => {
  const h = harness('415-17-b2');
  try {
    const ids = seedConcepts(h.room, 3);
    const bad = await render(h, 's-b2', ['wrong-id', 'none']);
    assert.ok(bad && bad.ok === false && bad.reason === 'term_batch_mismatch', JSON.stringify(bad));
    const good = await render(h, 's-b2', expected(ids));
    assert.ok(good && good.ok === true, JSON.stringify(good));
  } finally { h.scratch.cleanup(); }
});

leg('B12 a new session may draw its own card', async () => {
  const h = harness('415-17-b12');
  try {
    const ids = seedConcepts(h.room, 3);
    assert.equal((await render(h, 's-b12-a', expected(ids))).ok, true);
    const other = await render(h, 's-b12-b', expected(ids));
    assert.ok(other && other.ok === true, JSON.stringify(other));
  } finally { h.scratch.cleanup(); }
});

leg('B3 reject with chosen none writes nothing', async () => {
  const h = harness('415-17-b3');
  try {
    const ids = seedConcepts(h.room, 3);
    const r = await render(h, 's-b3', expected(ids));
    const a = await answer(h, 's-b3', r.gate_id, ['none'], 'reject');
    assert.ok(a && a.ok === true, JSON.stringify(a));
    for (const id of ids) assert.equal(statusOf(h.room, id).review_status, 'proposed', id);
  } finally { h.scratch.cleanup(); }
});

leg('B4 an approve naming only none is refused chosen_not_approving', async () => {
  const h = harness('415-17-b4');
  try {
    const ids = seedConcepts(h.room, 3);
    const r = await render(h, 's-b4', expected(ids));
    const a = await answer(h, 's-b4', r.gate_id, ['none'], 'approve');
    assert.ok(a && a.ok === false && a.reason === 'chosen_not_approving', JSON.stringify(a));
    for (const id of ids) assert.equal(statusOf(h.room, id).review_status, 'proposed', id);
  } finally { h.scratch.cleanup(); }
});

leg('B9 approve choosing 2 of 3 confirms exactly those 2 with the human byUser', async () => {
  const h = harness('415-17-b9');
  try {
    const ids = seedConcepts(h.room, 3);
    const r = await render(h, 's-b9', expected(ids));
    const a = await answer(h, 's-b9', r.gate_id, [ids[0], ids[2]], 'approve');
    assert.ok(a && a.ok === true, JSON.stringify(a));
    assert.deepEqual(a.term_batch && a.term_batch.confirmed, [ids[0], ids[2]], JSON.stringify(a.term_batch));
    const human = navigation.resolveByUser(h.room);
    assert.deepEqual(statusOf(h.room, ids[0]), { review_status: 'confirmed', confirmed_by: human });
    assert.deepEqual(statusOf(h.room, ids[2]), { review_status: 'confirmed', confirmed_by: human });
    assert.equal(statusOf(h.room, ids[1]).review_status, 'proposed');
  } finally { h.scratch.cleanup(); }
});

leg('B10 a chosen id that is not a recorded option is dropped or refused; nothing outside the card is confirmed', async () => {
  const h = harness('415-17-b10');
  try {
    const ids = seedConcepts(h.room, 4);
    const r = await render(h, 's-b10', expected(ids));
    // Recorded behavior: gate_answer drops a chosen id that is not a card option
    // (validateChosenAgainstCard keeps the valid ones) and refuses
    // chosen_not_in_card_options only when no chosen id is an option.
    const a = await answer(h, 's-b10', r.gate_id, [ids[0], ids[3]], 'approve');
    assert.ok(a && a.ok === true, JSON.stringify(a));
    assert.deepEqual(a.chosen, [ids[0]], 'the off-card id was dropped');
    assert.deepEqual(a.term_batch.confirmed, [ids[0]]);
    for (const id of ids.slice(1)) assert.equal(statusOf(h.room, id).review_status, 'proposed', id);
    const h2 = harness('415-17-b10b');
    try {
      const ids2 = seedConcepts(h2.room, 4);
      const r2 = await render(h2, 's-b10b', expected(ids2));
      const a2 = await answer(h2, 's-b10b', r2.gate_id, [ids2[3]], 'approve');
      assert.ok(a2 && a2.ok === false && a2.reason === 'chosen_not_in_card_options', JSON.stringify(a2));
      for (const id of ids2) assert.equal(statusOf(h2.room, id).review_status, 'proposed', id);
    } finally { h2.scratch.cleanup(); }
  } finally { h.scratch.cleanup(); }
});

leg('B11 an option confirmed elsewhere before the answer is listed as ignored', async () => {
  const h = harness('415-17-b11');
  try {
    const ids = seedConcepts(h.room, 3);
    const r = await render(h, 's-b11', expected(ids));
    withDb(h.room, (db) => {
      const c = navigation.confirmNode(db, ids[1], 'navigator', 'confirmed in another place');
      assert.equal(c.ok, true, JSON.stringify(c));
    });
    const a = await answer(h, 's-b11', r.gate_id, [ids[0], ids[1]], 'approve');
    assert.ok(a && a.ok === true, JSON.stringify(a));
    assert.deepEqual(a.term_batch.confirmed, [ids[0]]);
    assert.deepEqual(a.term_batch.ignored, [ids[1]]);
    assert.equal(statusOf(h.room, ids[1]).confirmed_by, 'navigator', 'not re-confirmed');
  } finally { h.scratch.cleanup(); }
});

leg('B5 an elicitation host takes no inline answer; gate_answer applies later', async () => {
  const h = harness('415-17-b5', { elicitationHost: true, surface: 'http' });
  try {
    const ids = seedConcepts(h.room, 2);
    const r = await render(h, 's-b5', expected(ids));
    assert.ok(r && r.ok === true, JSON.stringify(r));
    assert.notEqual(r.renderer, 'elicitation');
    assert.equal(r.answer, undefined);
    assert.equal(h.state.elicited, 0);
    const a = await answer(h, 's-b5', r.gate_id, [ids[0]], 'approve');
    assert.ok(a && a.ok === true, JSON.stringify(a));
    assert.equal(statusOf(h.room, ids[0]).review_status, 'confirmed');
  } finally { h.scratch.cleanup(); }
});

runAll().then(() => {
  console.log('');
  console.log('test-415-term-batch-card: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed > 0 ? 1 : 0);
});
