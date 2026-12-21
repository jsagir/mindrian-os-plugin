'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const recipe = require('./fixtures/409-theo-readers/method_recipe.decision-audit.offer-v2.json');
const biases = require('./fixtures/409-theo-readers/method_biases.Assumption-Challenging.json');

test('suggest_next keeps room recipe offers available until the selected job agrees', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'theo-turn-recipe-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  for (const key of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_DISABLE_AUTO_REGISTER', 'CLAUDE_ACTIVE_ROOM']) {
    const before = process.env[key];
    t.after(() => { if (before === undefined) delete process.env[key]; else process.env[key] = before; });
    if (key === 'CLAUDE_ACTIVE_ROOM') delete process.env[key];
    else process.env[key] = key === 'MINDRIAN_DISABLE_AUTO_REGISTER' ? '1' : home;
  }

  const state = require('../lib/hmi/jtbd-state.cjs');
  const cr = require('../lib/brain/chain-recommender.cjs');
  const reader = require('../lib/brain/method-context-reader.cjs');
  const sensors = require('../lib/mcp/tools/sensors.cjs');
  const goal = 'compare-options';
  const other = 'prepare-pitch';
  const chain = { grounded: true, chain: [{ step: 1, framework: 'Assumption Challenging' }] };
  const noted = [];
  const offers = {
    isOffered: (room, _recipe, id) => noted.some(([dir, , job]) => dir === room && job === id),
    noteOffered: (...args) => noted.push(args),
  };
  let reads, received, chainScope;
  const brainClient = {
    async methodRecipe() { reads++; return { status: 'served', data: recipe }; },
    async methodBiases() { reads++; return { status: 'served', data: biases }; },
  };
  t.mock.method(cr, 'chainOfferForReach', async (_reach, opts) => {
    chainScope = opts.jobScope;
    return chain;
  });
  t.mock.method(cr, 'methodContextForPull', async args => {
    received = args;
    return reader.methodContextForPull({ ...args, deps: { brainClient, offers } });
  });
  t.mock.method(require('../lib/core/intent/job-match.cjs'), 'matchJobs',
    text => ({ ids: text ? [other] : [] }));

  function fixture(withGoal = true) {
    const room = makeRoom(home, { state: stateWith(['domain: unknown']) });
    fs.mkdirSync(path.join(room, '.mindrian'), { recursive: true });
    fs.writeFileSync(path.join(room, '.mindrian', 'auto-explore-412-sn.json'), '{"fired":true}');
    fs.mkdirSync(path.join(room, 'problem-definition'));
    if (withGoal) assert.ok(state.setGoal(room, { jtbd: goal }));
    let handler;
    sensors.register({
      registerTool(name, _cfg, fn) { if (name === 'suggest_next') handler = fn; },
      tool() {}, server: { getClientCapabilities: () => ({}) },
    }, { fallbackRoomDir: room });
    return async (args, jobId, source) => {
      chainScope = undefined;
      reads = 0;
      received = undefined;
      const result = await handler(args, { sessionId: path.basename(room) });
      const reply = JSON.parse(result.content[0].text);
      assert.deepEqual(chainScope, jobId ? { job_id: jobId, job_source: source } : undefined);
      assert.equal(received.roomDir, room);
      assert.equal(received.chainOffer, chain);
      assert.ok(reads > 0 && reads <= 2);
      if (withGoal) {
        assert.equal(reply.goal_job.id, goal);
        assert.equal(state.getGoal(room).jtbd, goal);
      }
      return reply;
    };
  }

  const pull = fixture();
  for (const [input, id, source] of [
    [{ job_id: other, section: 'problem-definition' }, other, 'chat'],
    [{ user_text: 'synthetic intent' }, other, 'chat'],
    [{ section: 'problem-definition' }, 'find-problem', 'nest'],
  ]) {
    const reply = await pull(input, id, source);
    assert.equal(reply.nest_provenance.job_id, id);
    assert.equal(received.goalJob, null);
    assert.equal(reply.method_context.kind, 'framework');
    assert.notEqual(reply.next_move_source, 'theo_recipe_offer');
    assert.deepEqual(noted, []);
  }

  const resumed = await pull({}, goal, 'room');
  assert.equal(resumed.nest_provenance.job_source, 'room');
  assert.equal(resumed.next_move_source, 'theo_recipe_offer');
  assert.ok(resumed.next_move_after);
  assert.deepEqual(noted, [[received.roomDir, 'decision-audit', goal]]);
  assert.notEqual((await pull({}, goal, 'room')).next_move_source, 'theo_recipe_offer');
  assert.equal(noted.length, 1);

  const matching = await fixture()({ job_id: goal, section: 'problem-definition' }, goal, 'chat');
  assert.equal(matching.next_move_source, 'theo_recipe_offer');
  const invalid = await fixture()({ job_id: 'not-a-job' }, goal, 'room');
  assert.equal(invalid.nest_provenance.job_source, 'room');
  assert.equal(invalid.next_move_source, 'theo_recipe_offer');

  const unset = fixture(false);
  assert.equal((await unset({ job_id: other }, other, 'chat')).goal_job.state, 'not_set');
  const empty = await unset({});
  assert.equal(empty.nest_provenance, undefined);
  assert.equal(empty.method_context.kind, 'framework');
  assert.equal(noted.length, 3);
});
