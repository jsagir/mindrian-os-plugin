#!/usr/bin/env node
'use strict';
/*
 * QA noga02 Lane B, Q-07: a deep research plan was refused twice (the second
 * time "wish: no nameable limiter") and both refused plan files stayed in the
 * room under .mindrian/research-runs/.
 *
 * Root cause: planner.buildPlan saves plan.json for every status, including
 * incomplete and wish. op deep_plan (and op plan) then tell the caller to change
 * the questions and send a NEW question set, which mints a NEW run id. Nothing
 * ever reads the refused run again, so each refusal left one orphan plan file.
 * The reply named the status but not, in plain words, what to add.
 *
 * Legs:
 *   P1 deep_plan with a plan that only restates the question: no gate, the plan
 *      file is removed, plan_discarded true.
 *   P2 deep_plan with no limiter (wish): the plan file is removed, problems say
 *      in plain words to add perspective.limiters.
 *   P3 two refusals in a row leave no run folder in the room.
 *   P4 a ready deep plan is still saved and gets its gate (regression fence).
 *   P5 op plan with a plan that is not ready also removes its file.
 *   P6 problems carry no dash characters and no raw error codes only.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-q07-home-'));
process.env.HOME = TMP_HOME;
process.env.USERPROFILE = TMP_HOME;
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-q07-roomshome-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const ROOT = path.resolve(__dirname, '..');
const hygiene = require(path.join(__dirname, 'helpers', 'hygiene-355.cjs'));
hygiene.scrubVendorKey();
hygiene.installNetGuard();

const { buildRoom363 } = require(path.join(__dirname, 'helpers', 'fixture-room-363.cjs'));
const { registerCoreTools } = require(path.join(ROOT, 'lib', 'mcp', 'register-core-tools.cjs'));
const QS_DIR = path.join(ROOT, 'tests', 'fixtures', '363-question-sets');
function qsFile(name) { return JSON.parse(fs.readFileSync(path.join(QS_DIR, name + '.json'), 'utf8')); }

function client(room, sessionId) {
  const captured = new Map();
  const stub = {
    tool: function (name, d, s, handler) { captured.set(name, { handler: handler }); },
    registerTool: function (name, cfg, handler) { captured.set(name, { handler: handler }); },
  };
  registerCoreTools(stub, { fallbackRoomDir: room.roomDir, pluginRoot: ROOT, surface: 'desktop' });
  const reg = captured.get('research_run');
  return {
    call: async function (input) {
      const raw = await reg.handler(input, { sessionId: sessionId });
      const text = raw && raw.content && raw.content[0] && raw.content[0].text;
      try { return JSON.parse(text); } catch (_e) { return { _unparsed: String(text).slice(0, 300) }; }
    },
  };
}
function runsRoot(room) { return path.join(room.roomDir, '.mindrian', 'research-runs'); }
function runFolders(room) {
  try { return fs.readdirSync(runsRoot(room)).filter(function (n) { return /^\d|^r/.test(n) && fs.statSync(path.join(runsRoot(room), n)).isDirectory(); }); } catch (_e) { return []; }
}
function noLimiter() {
  const qs = qsFile('scientific-roadmapping');
  qs.perspective = Object.assign({}, qs.perspective, { limiters: [] });
  return qs;
}

const results = [];
async function leg(name, fn) {
  let res;
  try { res = await fn(); } catch (e) { res = 'threw ' + ((e && e.stack) || e); }
  results.push([name, res === true, res]);
}

(async function main() {
  await leg('P1 a restated-only deep plan leaves no plan file', async function () {
    const room = buildRoom363({ role: 'founder' });
    const c = client(room, 'sess-p1');
    const res = await c.call({ op: 'deep_plan', question_set: qsFile('restated-only') });
    if (res.gate) return 'a gate was minted for a plan that is not ready';
    if (res.plan_discarded !== true) return 'plan_discarded ' + JSON.stringify(res).slice(0, 400);
    if (res.run_id && fs.existsSync(path.join(runsRoot(room), res.run_id, 'plan.json'))) return 'refused plan file stayed';
    return true;
  });

  await leg('P2 a deep plan with no limiter: file removed, plain problem names perspective.limiters', async function () {
    const room = buildRoom363({ role: 'founder' });
    const c = client(room, 'sess-p2');
    const res = await c.call({ op: 'deep_plan', question_set: noLimiter() });
    if (res.status !== 'wish') return 'status ' + res.status + ' ' + JSON.stringify(res).slice(0, 300);
    if (res.plan_discarded !== true) return 'plan_discarded ' + res.plan_discarded;
    if (res.run_id && fs.existsSync(path.join(runsRoot(room), res.run_id))) return 'refused run folder stayed';
    const text = (res.problems || []).join(' ');
    if (!/perspective\.limiters/.test(text)) return 'problems do not say where to add a limiter: ' + text;
    return true;
  });

  await leg('P3 two refusals in a row leave no run folder', async function () {
    const room = buildRoom363({ role: 'founder' });
    const c = client(room, 'sess-p3');
    const before = runFolders(room).length;
    await c.call({ op: 'deep_plan', question_set: qsFile('restated-only') });
    await c.call({ op: 'deep_plan', question_set: noLimiter() });
    const after = runFolders(room).length;
    if (after !== before) return 'run folders before ' + before + ' after ' + after;
    return true;
  });

  await leg('P4 a ready deep plan is still saved with its gate', async function () {
    const room = buildRoom363({ role: 'founder' });
    const c = client(room, 'sess-p4');
    const res = await c.call({ op: 'deep_plan', question_set: qsFile('scientific-roadmapping') });
    if (!res.gate || !res.gate.gate_id) return 'no gate ' + JSON.stringify(res).slice(0, 300);
    if (res.plan_discarded) return 'a ready plan was discarded';
    if (!fs.existsSync(path.join(runsRoot(room), res.run_id, 'plan.json'))) return 'ready plan not saved';
    return true;
  });

  await leg('P5 op plan with a plan that is not ready removes its file', async function () {
    const room = buildRoom363({ role: 'founder' });
    const c = client(room, 'sess-p5');
    const res = await c.call({ op: 'plan', question_set: qsFile('restated-only') });
    if (res.next !== 'revise') return 'next ' + res.next;
    if (res.plan_discarded !== true) return 'plan_discarded ' + res.plan_discarded;
    if (res.run_id && fs.existsSync(path.join(runsRoot(room), res.run_id))) return 'refused run folder stayed';
    return true;
  });

  await leg('P6 problems are plain words with no dash characters', async function () {
    const room = buildRoom363({ role: 'founder' });
    const c = client(room, 'sess-p6');
    const res = await c.call({ op: 'deep_plan', question_set: qsFile('restated-only') });
    const lines = res.problems || [];
    if (lines.length === 0) return 'no problems listed';
    for (const l of lines) {
      if (/[\u2013\u2014]/.test(l)) return 'dash in ' + l;
      if (/^[a-z0-9_]+(:[\w.-]+)?$/.test(l)) return 'raw code as a problem line: ' + l;
    }
    return true;
  });

  let failed = 0;
  for (const [name, ok, res] of results) {
    process.stdout.write((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' :: ' + String(res).slice(0, 600)) + '\n');
    if (!ok) failed += 1;
  }
  process.stdout.write('\nqa-noga02 Q-07 plan cleanup: ' + (results.length - failed) + '/' + results.length + ' passed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
