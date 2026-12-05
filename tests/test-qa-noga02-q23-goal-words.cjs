#!/usr/bin/env node
'use strict';
/*
 * QA NOGA-02 Q-23: the goal job stored only the nearest listed job id. The person's own words were on the card
 * and nowhere in the room.
 *
 * Contract after the fix (additive, backward compatible):
 *   W1  setGoal keeps opts.words as goal.words; a goal set without words has words null.
 *   W2  a strategy_goal card whose preview carries "words" shows the words back on the card.
 *   W3  gate_answer approve stores the words beside the job id.
 *   W4  suggest_next goal_job carries the words and its how_to shows them.
 *   W5  the how_to tells the host to put the person's words in the preview.
 *   W6  room_startup briefing carries the goal with the job id and the words.
 *   W7  a change of problem type for the same job keeps the words; a new job without words drops them.
 *
 * Fixture room under an isolated home (tests/helpers/isolated-home-36925.cjs). No network. Node built-ins only.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const SESSION = 'qa23-' + Date.now();
const JOB = 'find-bottleneck';
const WORDS = 'Find what we miss when we look only at the overall rate of decline; owners by role; drop a lead when it cannot be tested.';

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}
function fakeServer() {
  const tools = {};
  return {
    tools,
    tool(name, _d, a, b) { tools[name] = typeof b === 'function' ? b : a; },
    registerTool(name, _c, handler) { tools[name] = handler; },
    server: { getClientVersion() { return { name: 'claude-code', version: '2.1.0' }; }, getClientCapabilities() { return {}; } },
  };
}
async function call(handler, args) {
  const res = await handler(args, { sessionId: SESSION });
  const text = res.content[0].text;
  const cut = text.indexOf('\n\n## Suggested Next');
  return JSON.parse(cut === -1 ? text : text.slice(0, cut));
}

async function main() {
  const jtbdState = require(path.join(ROOT, 'lib', 'hmi', 'jtbd-state.cjs'));
  const iso = H.mkIsolatedHome('qa23');
  for (const k of ['MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) delete process.env[k];

  // ---- W1: the store, on a bare directory ----
  const bare = path.join(iso.home, 'bare-room');
  fs.mkdirSync(bare, { recursive: true });
  const g0 = jtbdState.setGoal(bare, { jtbd: JOB });
  check('W1 a goal set without words has words null', !!g0 && g0.words === null, JSON.stringify(g0));
  const g1 = jtbdState.setGoal(bare, { jtbd: JOB, words: '  ' + WORDS + '  ' });
  check('W1 setGoal stores the words beside the job id', !!g1 && g1.jtbd === JOB && g1.words === WORDS, JSON.stringify(g1));
  check('W1 getGoal reads the words back', (jtbdState.getGoal(bare) || {}).words === WORDS);
  check('W1 a non-string words value is refused', jtbdState.setGoal(bare, { jtbd: JOB, words: 42 }) === null);

  // ---- W7: carry rules ----
  const g2 = jtbdState.setGoal(bare, { jtbd: JOB, rung: 'IllDefined' });
  check('W7 a problem type change for the same job keeps the words', !!g2 && g2.words === WORDS, JSON.stringify(g2));
  const g3 = jtbdState.setGoal(bare, { jtbd: 'validate-idea' });
  check('W7 a new job without words drops the old words', !!g3 && g3.words === null, JSON.stringify(g3));

  // ---- the born room for the tool legs ----
  const born = H.birthFixtureRoom({ iso, slug: 'qa23-room', sessionId: 'qa23-birth' });
  check('fixture room born', !!born && born.ok === true, JSON.stringify(born && born.ok));
  const roomDir = fs.realpathSync(born.roomDir);
  const bind = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs'))
    .writeSessionBinding(SESSION, { bound: ['qa23-room'], primary: 'qa23-room', sticky: false }, { home: iso.roomsHome });
  check('session bound', !!bind && bind.ok === true, JSON.stringify(bind));

  const sensors = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'sensors.cjs'));
  const gate = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'gate.cjs'));
  const startup = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'startup.cjs'));
  const S = fakeServer();
  const ctx = { fallbackRoomDir: roomDir };
  sensors.register(S, ctx);
  gate.register(S, ctx);
  startup.register(S, ctx);

  // ---- W5 ----
  const before = await call(S.tools.suggest_next, {});
  const howTo = before && before.goal_job && before.goal_job.how_to;
  check('W5 the how_to asks for the person\'s own words in the preview', typeof howTo === 'string' && /"words"/.test(howTo), howTo);

  // ---- W2 / W3 ----
  const rendered = await call(S.tools.gate_render, {
    header: 'Set the goal job', kind: 'strategy_goal', approving: ['rewrite-jtbd'],
    options: [{ id: 'rewrite-jtbd', label: 'Set this job', preview: JSON.stringify({ jtbd: JOB, words: WORDS }) }, { id: 'defer', label: 'Not now' }],
  });
  check('W2 the goal card renders', !!rendered && rendered.ok === true, JSON.stringify(rendered).slice(0, 300));
  const setOpt = rendered && rendered.card && Array.isArray(rendered.card.options) ? rendered.card.options.find((o) => o.id === 'rewrite-jtbd') : null;
  check('W2 the card shows the person\'s words back', !!setOpt && typeof setOpt.description === 'string' && setOpt.description.indexOf(WORDS) !== -1,
    JSON.stringify(setOpt));
  const answered = await call(S.tools.gate_answer, { gate_id: rendered.gate_id, chosen: ['rewrite-jtbd'], verdict: 'approve' });
  check('W3 gate_answer writes the goal', !!answered && answered.ok === true && answered.strategy_ratification && answered.strategy_ratification.goal_written === true,
    JSON.stringify(answered && answered.strategy_ratification));
  const stored = jtbdState.getGoal(roomDir);
  check('W3 the room stores the words beside the job id', !!stored && stored.jtbd === JOB && stored.words === WORDS, JSON.stringify(stored));

  // ---- W4 ----
  const after = await call(S.tools.suggest_next, {});
  const gj = after && after.goal_job;
  check('W4 suggest_next goal_job carries the words', !!gj && gj.state === 'set' && gj.id === JOB && gj.words === WORDS, JSON.stringify(gj && { state: gj.state, id: gj.id, words: gj.words }));
  check('W4 the how_to shows the words', !!gj && typeof gj.how_to === 'string' && gj.how_to.indexOf(WORDS) !== -1, gj && gj.how_to);

  // ---- W6 ----
  const st = await S.tools.room_startup({}, { sessionId: SESSION });
  const sd = st && st.structuredContent;
  const goal = sd && sd.briefing && sd.briefing.goal;
  check('W6 room_startup briefing carries the goal job and the words', !!goal && goal.job_id === JOB && goal.words === WORDS,
    JSON.stringify(sd && (sd.briefing ? sd.briefing.goal : sd)));

  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}
main().catch((e) => { console.log('FAIL: threw ' + ((e && e.stack) || e)); process.exit(1); });
