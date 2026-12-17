#!/usr/bin/env node
'use strict';
// Phase 416 lane L6 (ruling R2, finding F4): the owner rule OR-412-2 also ranks the next move.
// Order: the chat turn, then the job of the active nest, then the room goal job.
//   J1. a nest with a job of its own (market-analysis, understand-market) in a room with the goal find-problem:
//       next_move.job is understand-market, origin section.
//   J2. a nest without a job of its own: the goal job ranks the move (origin goal).
//   J3. a job named in chat ranks first, over the nest job and the goal job, with origin chat and its own words.
//   J3b, J3c. the suggest_next job_id input: a known id is a chat job; an unknown id changes nothing.
//   J4. the goal_job.how_to sentence says the order in plain words.
// Plain Node script. Exit 0 when all checks pass, 1 when one fails. Isolated home, no network.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const GOAL = 'find-problem';
const SESSION = 'test-416-job-order-' + Date.now();

let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    console.log('ok: ' + name);
  } catch (e) {
    failed += 1;
    console.log('FAIL: ' + name + ' -- ' + (e && e.message ? e.message : String(e)));
  }
}

function fakeServer(inner) {
  const registered = [];
  return {
    registered,
    server: {
      tool(name, _d, a, b) { registered.push({ name, handler: typeof b === 'function' ? b : a }); },
      registerTool(name, _c, handler) { registered.push({ name, handler }); },
      server: inner,
    },
  };
}

async function main() {
  const iso = H.mkIsolatedHome('416job');
  process.env.MOS_SESSION_VERIFY_HOME = path.join(iso.home, 'verify');
  fs.mkdirSync(process.env.MOS_SESSION_VERIFY_HOME, { recursive: true });
  const born = H.birthFixtureRoom({ iso, slug: 'job-order', vname: 'Quokka Labs', ventureText: 'Quokka Labs onboarding platform' });
  const roomDir = born.roomDir;
  const jtbdState = require(path.join(ROOT, 'lib', 'hmi', 'jtbd-state.cjs'));
  assert.ok(jtbdState.setGoal(roomDir, { jtbd: GOAL }), 'the goal ' + GOAL + ' is stored');

  // A hand-made nest with no job of its own, with a Theo face so the selector has candidates.
  const free = path.join(roomDir, 'field-notes');
  fs.mkdirSync(free);
  fs.writeFileSync(path.join(free, 'ROOM.md'), '---\nstatement: "Notes from the field."\n---\n# Field notes\n', 'utf8');
  fs.writeFileSync(path.join(free, 'BRAIN.md'), '---\nface: feyminto-theo\nasked: true\nsuggested_commands: "root-cause:runnable:runnable,validate:runnable:runnable,explore-domains:runnable:runnable"\n---\n# Theo face\n', 'utf8');

  const sensors = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'sensors.cjs'));
  const fake = fakeServer({ getClientCapabilities() { return {}; } });
  sensors.register(fake.server, { fallbackRoomDir: roomDir });
  const suggestNext = fake.registered.find((r) => r.name === 'suggest_next').handler;
  const call = async (args) => JSON.parse((await suggestNext(args, { sessionId: SESSION })).content[0].text);
  // The move itself is read through the resolver suggest_next uses (local only, no Theo recipe offer on top).
  const move = (section, jobIds) => sensors._internal.resolveNextMove(SESSION, roomDir, section, jobIds ? { jobIds } : {}).next_move;

  await check('J0. the selection read: a declared section job wins over the goal job; null keeps the goal', () => {
    assert.deepStrictEqual(jtbdState.resolveSelectionJob(roomDir, 'understand-market'), { id: 'understand-market', origin: 'section', rung: null });
    assert.deepStrictEqual(jtbdState.resolveSelectionJob(roomDir, null), { id: GOAL, origin: 'goal', rung: null });
    assert.deepStrictEqual(jtbdState.resolveSelectionJob(roomDir, ''), { id: GOAL, origin: 'goal', rung: null });
  });

  await check('J1. nest market-analysis (understand-market) with goal find-problem: the nest job ranks the move', async () => {
    const m = move('market-analysis');
    assert.ok(m, 'a next_move is resolved');
    assert.deepStrictEqual(m.job, { id: 'understand-market', origin: 'section' });
  });

  await check('J2. a nest without a job of its own: the goal job ranks the move', async () => {
    const m = move('field-notes');
    assert.ok(m, 'a next_move is resolved');
    assert.deepStrictEqual(m.job, { id: GOAL, origin: 'goal' });
  });

  await check('J3. a job named in chat ranks first, over the nest job and the goal job', async () => {
    // suggest_next passes the chat jobs (job-match.cjs matchJobs of user_text) as jobIds.
    const m = move('market-analysis', ['compare-options']);
    assert.ok(m, 'a next_move is resolved');
    assert.deepStrictEqual(m.job, { id: 'compare-options', origin: 'chat' });
    const all = [m.primary].concat(m.alternatives || []).filter(Boolean);
    all.forEach((c) => {
      assert.ok(!/serves the nest job/.test(c.why), 'a chat-ranked move never says the nest job: ' + c.why);
      assert.ok(c.sources.indexOf('the nest job') === -1, 'sources: ' + JSON.stringify(c.sources));
    });
    // A chat job that a candidate of market-analysis serves: that move says it serves the job you named.
    const v = move('market-analysis', ['validate-idea']);
    assert.deepStrictEqual(v.job, { id: 'validate-idea', origin: 'chat' });
    const vAll = [v.primary].concat(v.alternatives || []).filter(Boolean);
    assert.ok(vAll.some((c) => /serves the job you named/.test(c.why) && c.sources.indexOf('the job you named (validate-idea)') !== -1),
      'a move says it serves the job you named: ' + JSON.stringify(vAll.map((c) => [c.why, c.sources])));
    vAll.forEach((c) => assert.ok(!/serves the nest job|serves your goal job/.test(c.why), c.why));
  });

  // The suggest_next job_id input is a chat job too (R2, chat first). The move is read from next_move, or from
  // next_move_after when a Theo recipe offer took the next_move slot.
  const moveOf = (r) => (r.next_move_source === 'theo_recipe_offer' ? r.next_move_after.next_move : r.next_move);
  await check('J3b. suggest_next job_id in the vocabulary ranks the move first, over the nest job and the goal job', async () => {
    const r = await call({ section: 'market-analysis', job_id: 'compare-options' });
    assert.deepStrictEqual(moveOf(r).job, { id: 'compare-options', origin: 'chat' });
    const free = await call({ section: 'field-notes', job_id: 'compare-options' });
    assert.deepStrictEqual(moveOf(free).job, { id: 'compare-options', origin: 'chat' });
  });

  await check('J3c. an unknown job_id keeps the order of today: nest job, then goal job', async () => {
    const r = await call({ section: 'market-analysis', job_id: 'not-a-job' });
    assert.deepStrictEqual(moveOf(r).job, { id: 'understand-market', origin: 'section' });
    const free = await call({ section: 'field-notes', job_id: 'not-a-job' });
    assert.deepStrictEqual(moveOf(free).job, { id: GOAL, origin: 'goal' });
  });

  await check('J4. goal_job.how_to says the goal ranks a nest with no job, and that chat then the nest job rank first', async () => {
    const r = await call({ section: 'market-analysis' });
    const how = r.goal_job.how_to;
    assert.strictEqual(how.indexOf('The goal job of this room ranks the next move in a nest that has no job of its own: ' + GOAL
      + '. A job you name in chat ranks first, then the nest job. To change it:'), 0, how.slice(0, 200));
    assert.strictEqual(how.indexOf('in every nest'), -1, 'the old claim is gone');
  });

  await check('J5. no em or en dash in the lane files', () => {
    const files = ['lib/core/research-planner/planner.cjs', 'lib/hmi/jtbd-state.cjs', 'lib/mcp/tools/sensors.cjs', 'lib/core/feyminto/next-move.cjs', 'tests/test-416-job-order.cjs'];
    assert.deepStrictEqual(H.dashGuard(files.map((f) => path.join(ROOT, f))), []);
  });

  console.log(failed === 0 ? 'PASS test-416-job-order' : 'FAIL test-416-job-order: ' + failed + ' check(s) failed');
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { console.log('FAIL: crashed -- ' + (e && e.stack ? e.stack : e)); process.exit(1); });
