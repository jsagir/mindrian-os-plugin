#!/usr/bin/env node
'use strict';

// Exercise the registered tools, including the real projection, ledger, room writer and replay.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { mkIsolatedHome, birthFixtureRoom } = require('./helpers/isolated-home-36925.cjs');
const iso = mkIsolatedHome('pair-approval');
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_EUREKA_ALLOW_NETWORK;
const A = birthFixtureRoom({ iso, slug: 'review-a' });
const B = birthFixtureRoom({ iso, slug: 'review-b' });
const engine = path.join(iso.home, 'engine');
fs.cpSync(path.join(__dirname, 'fixtures/eureka-fake-engine-387'), engine, { recursive: true });
Object.assign(process.env, {
  MINDRIAN_EUREKA_ROOT: engine,
  UV_PROJECT_ENVIRONMENT: path.join(engine, '.venv'),
  MINDRIAN_EUREKA_DATA_DIR: path.join(iso.home, 'jobs'),
  MINDRIAN_EUREKA_CACHE_DIR: path.join(iso.home, 'cache'),
});
const binding = require('../lib/core/session-binding.cjs');
const nav = require('../lib/core/navigation.cjs');
const ledger = require('../lib/mcp/gate-ledger.cjs');
const jobs = require('../lib/mcp/tools/eureka-capability-jobs.cjs');
const gate = require('../lib/mcp/tools/gate.cjs');
const { Client } = require('@modelcontextprotocol/client');
const sessionId = 'private-session-374';
const id = 'opportunity.run_pair_screen';
const marker = 'private-artifact-374';
const node_ids = [];
const db = nav.openRoomDbForCaller(A.roomDir);
try {
  for (const topic of ['night bus timetables', 'irrigation sensor readings', 'library book lending']) {
    const claim = nav.writeClaimNode(db, { knowledge_type: 'fact', sessionId,
      text: 'A local team recorded changes in ' + topic + ' every week for six months. ' + marker,
      sourceSegment: topic, extraProps: { title: topic } });
    assert.ok(claim.ok);
    node_ids.push(claim.node_id);
  }
} finally { nav.closeRoomDbForCaller(db); }

function bind(room, sid = sessionId) {
  const primary = room ? room.slug : null;
  assert.ok(binding.writeSessionBinding(sid, { primary, bound: primary ? [primary] : [], sticky: true }, { home: iso.roomsHome }).ok);
}
function record(room, gateId) {
  const read = new DatabaseSync(path.join(room.roomDir, '.mindrian', 'room.db'), { readOnly: true });
  try {
    const count = (sql, key) => read.prepare('SELECT count(*) AS n FROM nodes WHERE ' + sql).get(key).n;
    return [count('id = ?', 'decision:gate:' + gateId),
      count("type = 'memory_event' AND json_extract(properties, '$.dedupe_key') = ?", 'gate_answer:' + gateId)];
  } finally { read.close(); }
}
function records(gateId, decisions, events) {
  assert.deepEqual(record(A, gateId), [decisions, events]);
  assert.deepEqual(record(B, gateId), [0, 0]);
}

// Only the outbound engine client is simulated. No test seam on the registered tool.
const starts = [];
let onPlan, onConnect, onStart;
function simulateEngine() {
  Client.prototype.connect = async () => { if (onConnect) onConnect(); };
  Client.prototype.close = async () => {};
  Client.prototype.callTool = async ({ name, arguments: args }) => {
    const r = args.request;
    const reply = structuredContent => ({ structuredContent, content: [] });
    switch (name) {
      case 'scout_run_workflow':
        return reply({ capability_id: args.capability_id, status: 'completed_projection',
          scope_id: r.scope_id, snapshot_id: r.snapshot.meta.snapshot_id,
          artifacts: r.snapshot.nodes.map(n => ({ id: n.id, text: n.text, title: n.name, source_ref: n.source_ref })) });
      case 'scout_capabilities':
        return reply({ capabilities: [{ id, status: 'experimental',
          routes: { mcp: { tool: 'scout_start_pair_screen', plan_tool: 'scout_plan_pair_screen' } } }] });
      case 'scout_capability_contract':
        return reply({ capability: { id }, schemas: { input: {}, output: {} } });
      case 'scout_plan_pair_screen':
        if (onPlan) onPlan();
        return reply({ status: 'ready', capability_id: id, scope_id: r.scope_id, snapshot_id: r.snapshot_id,
          plan_digest: 'a'.repeat(64), counts: { artifacts: 3, text_bytes: 256, records_usable: 3, records_dropped: 0 }, engines: [] });
      case 'scout_start_pair_screen':
        starts.push(args);
        return reply(onStart ? onStart() : { status: 'queued', job_id: 'job-' + starts.length });
      default: throw new Error('Unexpected engine method ' + name);
    }
  };
}

function tools(elicitInput) {
  const handlers = {};
  const server = { registerTool(name, _spec, fn) { handlers[name] = fn; },
    server: { getClientCapabilities: () => elicitInput ? { elicitation: {} } : {}, elicitInput } };
  const ctx = { surface: elicitInput ? 'vscode' : 'cli' };
  jobs.register(server, ctx);
  gate.register(server, ctx);
  return async (name, args, extra = { sessionId }) => {
    const result = await handlers[name](args, extra);
    const body = result.structuredContent;
    const text = JSON.parse(result.content[0].text);
    for (const key of ['ok', 'reason', 'status', 'job_id']) assert.equal(text[key], body[key]);
    assert.equal(!!result.isError, !body.ok);
    for (const secret of [marker, sessionId, iso.home]) assert.ok(!JSON.stringify(result).includes(secret));
    return body;
  };
}
const call = tools();
const plan = (extra, invoke = call) => invoke('eureka_capability_start',
  { capability_id: id, request: { node_ids, objective: 'Find connections between the three examples.' } }, extra);
const answer = (gate_id, extra, verdict = 'approve', chosen = ['approve_run']) =>
  call('gate_answer', { gate_id, chosen, verdict }, extra);
const inline = (choice, change, extra) => plan(extra, tools(async () => {
  if (change) change();
  return choice ? { action: 'accept', content: { choice } } : { action: 'cancel' };
}));
async function check(name, fn) {
  bind(A);
  starts.length = 0;
  onPlan = onConnect = onStart = undefined;
  try {
    await fn();
    console.log('ok - ' + name);
  } finally {
    for (const job of jobs.sessions.keys()) await jobs.closeSession(job);
    ledger._internal._ledger.clear();
  }
}

async function main() {
  simulateEngine();
  await check('mismatches leave both rooms untouched, restoring A allows one committed answer', async () => {
    const pending = await plan();
    assert.equal(pending.status, 'awaiting_approval', pending.reason);
    const key = pending.gate_id;
    const open = () => {
      assert.ok(ledger.peekGate(key, sessionId));
      assert.equal(starts.length, 0);
      records(key, 0, 0);
    };
    for (const extra of [{}, { sessionId: 'other' }]) {
      assert.equal((await answer(key, extra)).reason, 'session_mismatch');
      open();
    }
    for (const room of [B, null]) {
      bind(room);
      assert.equal((await answer(key)).ok, false);
      open();
    }
    bind(A);
    const roomDb = path.join(A.roomDir, '.mindrian', 'room.db');
    fs.renameSync(roomDb, roomDb + '.away');
    try { assert.equal((await answer(key)).ok, false); }
    finally { fs.renameSync(roomDb + '.away', roomDb); }
    open();
    assert.equal((await answer(key, undefined, 'approve', ['stop'])).reason, 'chosen_not_approving');
    open();
    const [first, duplicate] = await Promise.all([answer(key), answer(key)]);
    assert.equal(first.chain_result.executed, true);
    assert.equal(duplicate.replayed, true);
    assert.equal((await answer(key)).replayed, true);
    assert.equal(starts.length, 1);
    assert.equal(ledger.peekGate(key, sessionId), null);
    records(key, 1, 1);
  });
  await check('no session sentinel, fallback or changed plan owner can mint', async () => {
    for (const extra of [{}, { sessionId: ledger.ledgerSessionKey(null) }, { sessionId: ' ' }]) {
      assert.equal((await plan(extra)).ok, false);
    }
    bind(null);
    assert.equal((await plan()).ok, false);
    bind(A);
    onPlan = () => bind(B);
    assert.equal((await plan()).ok, false);
    bind(A);
    const extra = { sessionId };
    onPlan = () => { extra.sessionId = 'changed'; };
    assert.equal((await plan(extra)).ok, false);
    assert.equal(ledger._internal._ledger.size, 0);
    assert.equal(starts.length, 0);
  });
  await check('reject and defer are durable and never start', async () => {
    for (const verdict of ['reject', 'defer']) {
      const { gate_id } = await plan();
      const result = await answer(gate_id, undefined, verdict, ['stop']);
      assert.equal(result.chain_result.executed, false);
      assert.equal(result.chain_result.verdict, verdict);
      assert.equal((await answer(gate_id)).replayed, true);
      records(gate_id, 0, 1);
    }
    assert.equal(starts.length, 0);
  });
  await check('inline scope switch, dismissal, rejection and approval', async () => {
    const refused = await inline('approve_run', () => bind(B));
    assert.equal(refused.ok, false);
    assert.equal(refused.status, 'refused');
    bind(A);
    const extra = { sessionId };
    assert.equal((await inline('approve_run', () => { delete extra.sessionId; }, extra)).ok, false);
    const dismissed = await inline(null);
    assert.equal(dismissed.status, 'awaiting_approval');
    assert.equal((await answer(dismissed.gate_id)).reason, 'card_pending');
    records(dismissed.gate_id, 0, 0);
    const rejected = await inline('stop');
    assert.equal(rejected.status, 'declined');
    assert.equal(rejected.inline_result.executed, false);
    assert.equal(starts.length, 0);
    const approved = await inline('approve_run');
    assert.equal(approved.status, 'queued');
    assert.equal(approved.job_id, approved.inline_result.job_id);
    assert.equal(approved.executed, true);
    assert.equal(approved.persistence, 'eureka_job_store_only');
    assert.equal(starts.length, 1);
    assert.equal(ledger.peekGate(approved.gate_id, sessionId), null);
  });
  await check('dispatch rechecks the answering context after async engine setup', async () => {
    for (const changeRoom of [false, true]) {
      bind(A);
      onConnect = undefined;
      const { gate_id } = await plan();
      const fresh = { sessionId };
      onConnect = () => { if (changeRoom) bind(B); else delete fresh.sessionId; };
      const result = await answer(gate_id, fresh);
      assert.equal(result.chain_result.executed, false);
      assert.equal(starts.length, 0);
      records(gate_id, 1, 1);
      bind(A);
      assert.equal((await answer(gate_id)).replayed, true);
    }
  });
  await check('unknown start is never retried or described as unstarted', async () => {
    onStart = () => { throw new Error(marker); };
    const { gate_id } = await plan();
    const result = await answer(gate_id);
    assert.equal(result.chain_result.status, 'start_unknown');
    assert.equal(result.chain_result.executed, null);
    assert.equal((await answer(gate_id)).replayed, true);
    records(gate_id, 1, 1);
    onStart = () => ({ status: 'queued' });
    const out = await inline('approve_run');
    assert.equal(out.status, 'start_unknown');
    assert.equal(out.inline_result.executed, null);
    assert.doesNotMatch(JSON.stringify(out), /nothing (has |was )?started|plan again/i);
    assert.equal(starts.length, 2);
  });
  await check('an established stdio session is usable', async () => {
    bind(A, binding.registerStdioProcessSession());
    const out = await plan({});
    assert.equal((await answer(out.gate_id, {})).chain_result.executed, true);
    assert.equal(starts.length, 1);
  });
}
main().catch(err => { console.error(err); process.exitCode = 1; }).finally(iso.cleanup);
