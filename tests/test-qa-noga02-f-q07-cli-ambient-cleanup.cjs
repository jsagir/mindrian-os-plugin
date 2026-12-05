#!/usr/bin/env node
'use strict';
/*
 * QA NOGA-02 Q-07 follow-up (Lane F1): the CLI door and the ambient planner
 * discard refused research plans and give the same plain error as the MCP door.
 *
 * The MCP door (lib/mcp/tools/research.cjs op plan and op deep_plan) already
 * removes a refused plan file and returns problems: one plain line per error,
 * from planner.authoringProblems. Before this fix:
 *   - the CLI door (scripts/research-planner.cjs plan) kept every refused
 *     plan.json under .mindrian/research-runs/ and returned only raw codes;
 *   - the ambient planner removed the refused run but returned only a raw
 *     reason (plan_wish) and no plain problem lines.
 *
 * Legs:
 *   A1 CLI plan with no limiter: no run folder is left, plan_discarded true.
 *   A2 CLI plan: problems name question_set.perspective.limiters in plain words,
 *      and next_step is the plain line the MCP door uses.
 *   A3 CLI plan with a ready plan still keeps its file (regression fence).
 *   A4 ambient planner, plan refused: no run folder is left and the outcome
 *      carries the same problems lines.
 *   A5 no dash characters in any problem line.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const TMP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-f-q07-home-'));
process.env.HOME = TMP_HOME;
process.env.USERPROFILE = TMP_HOME;
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-f-q07-roomshome-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const ROOT = path.resolve(__dirname, '..');
const hygiene = require(path.join(__dirname, 'helpers', 'hygiene-355.cjs'));
hygiene.scrubVendorKey();
hygiene.installNetGuard();
const { buildRoom363 } = require(path.join(__dirname, 'helpers', 'fixture-room-363.cjs'));
const QS_DIR = path.join(ROOT, 'tests', 'fixtures', '363-question-sets');
const CLI = path.join(ROOT, 'scripts', 'research-planner.cjs');
const DASH = /[\u2014\u2013]/;

function qsFile(name) { return JSON.parse(fs.readFileSync(path.join(QS_DIR, name + '.json'), 'utf8')); }
function noLimiter() { const qs = qsFile('scientific-roadmapping'); qs.perspective = Object.assign({}, qs.perspective, { limiters: [] }); return qs; }
function runFolders(roomDir) {
  const base = path.join(roomDir, '.mindrian', 'research-runs');
  try { return fs.readdirSync(base).filter((n) => fs.statSync(path.join(base, n)).isDirectory()); } catch (_e) { return []; }
}
function cliPlan(roomDir, qs, mode) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'qa-f-q07-qs-')), 'qs.json');
  fs.writeFileSync(f, JSON.stringify(qs));
  const r = spawnSync(process.execPath, [CLI, 'plan', f, '--room', roomDir, '--mode', mode], { encoding: 'utf8', env: process.env, timeout: 60000 });
  let out = null;
  try { out = JSON.parse(String(r.stdout).trim().split('\n').pop()); } catch (_e) { out = { _raw: String(r.stdout).slice(0, 300), _err: String(r.stderr).slice(0, 300) }; }
  return out;
}

const results = [];
async function leg(name, fn) {
  let res;
  try { res = await fn(); } catch (e) { res = 'threw ' + ((e && e.stack) || e); }
  results.push([name, res === true, res]);
}

(async function main() {
  const room = buildRoom363({ role: 'researcher' });
  const before = runFolders(room.roomDir).length;
  const refused = cliPlan(room.roomDir, noLimiter(), 'deep');

  await leg('A1 CLI plan with no limiter leaves no run folder and says plan_discarded', async function () {
    return (refused && refused.plan_discarded === true && runFolders(room.roomDir).length === before) || JSON.stringify(refused).slice(0, 600);
  });
  await leg('A2 CLI plan problems name perspective.limiters in plain words; next_step is the plain line', async function () {
    const p = Array.isArray(refused && refused.problems) ? refused.problems : [];
    return (p.some((l) => /question_set\.perspective\.limiters/.test(l))
      && typeof refused.next_step === 'string' && /not ready, so it was not kept/.test(refused.next_step)) || JSON.stringify(refused).slice(0, 600);
  });
  await leg('A3 CLI plan with a ready plan keeps its file', async function () {
    const ok = cliPlan(room.roomDir, qsFile('scientific-roadmapping'), 'deep');
    const kept = ok && typeof ok.run_id === 'string' && fs.existsSync(path.join(room.roomDir, '.mindrian', 'research-runs', ok.run_id, 'plan.json'));
    return (kept && ok.plan_discarded === undefined) || JSON.stringify(ok).slice(0, 400);
  });

  // A4: the ambient planner. The whitespace question set is replaced, only for this leg, by a
  // refused deep plan through the same planner module object the ambient planner calls.
  const room2 = buildRoom363({ role: 'researcher' });
  const planner = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'planner.cjs'));
  const ambient = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'ambient.cjs'));
  fs.writeFileSync(path.join(room2.roomDir, '.mindrian', 'whitespace-results.json'),
    JSON.stringify({ metadata: { frozen_for: 'qa-f-q07' }, gaps: [room2.zones.twoSection] }, null, 2), 'utf8');
  const realBuild = planner.buildPlan;
  let amb = null;
  planner.buildPlan = function (roomDir, _qs, _o) { return realBuild(roomDir, noLimiter(), { mode: 'deep' }); };
  try {
    amb = await ambient.maybeQuick(room2.roomDir, { producers: { whitespace: { outcome: 'no_candidate', posture: 'run' } }, tier_counts: {}, card: null, surfaced_via: 'none' },
      { budgetMs: 4 * 60 * 1000, now: Date.parse('2026-09-30T10:00:00Z'), deltaHash: 'b'.repeat(64), deps: {} });
  } finally { planner.buildPlan = realBuild; }
  await leg('A4 ambient planner: a refused plan leaves no run folder and carries the plain problems', async function () {
    const p = amb && Array.isArray(amb.problems) ? amb.problems : [];
    return (amb && amb.outcome === 'error' && /^plan_/.test(amb.reason) && runFolders(room2.roomDir).length === 0
      && p.some((l) => /question_set\.perspective\.limiters/.test(l))) || JSON.stringify(amb).slice(0, 600);
  });
  await leg('A5 no dash characters in any problem line', async function () {
    const all = [].concat((refused && refused.problems) || [], (amb && amb.problems) || []);
    return (all.length > 0 && !all.some((l) => DASH.test(l))) || JSON.stringify(all).slice(0, 300);
  });

  let fails = 0;
  results.forEach(function (r) { console.log((r[1] ? 'PASS: ' : 'FAIL: ') + r[0] + (r[1] ? '' : '\n  ' + String(r[2]).slice(0, 600))); if (!r[1]) fails += 1; });
  console.log('--- test-qa-noga02-f-q07-cli-ambient-cleanup ---');
  console.log('PASS: ' + (results.length - fails) + ' FAIL: ' + fails);
  process.exit(fails === 0 ? 0 : 1);
})();
